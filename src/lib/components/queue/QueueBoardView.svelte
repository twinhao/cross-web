<script lang="ts">
  import { onMount } from "svelte";
  import { flip } from "svelte/animate";
  import { cubicInOut } from "svelte/easing";
  import { prefersReducedMotion } from "svelte/motion";
  import { fade, scale } from "svelte/transition";
  import { intl, t } from "#lib/i18n.ts";
  import type { DisplayAppointment, DisplayBoard } from "#lib/types/clinic.ts";

  /** staleAt：更新失敗時保留舊畫面，並標示資料時間。 */
  let { board, embedded = false, staleAt = "" }: { board: DisplayBoard; embedded?: boolean; staleAt?: string } = $props();

  // 大螢幕不能捲動，其餘人數以文字帶過
  const REST_LIMIT = 8;
  const ms = (value: number) => (prefersReducedMotion.current ? 0 : value);
  // 同一張號碼牌在「接下來 → 下一位 → 目前叫號」之間移動，過號時沿原路插回隊伍。
  // 不用內建 crossfade：它會依長寬分別縮放，移動中號碼會變形並疊影。
  const origins: Record<string, DOMRect | undefined> = {};
  function leave(node: Element, { key }: { key: string }) {
    origins[key] = node.getBoundingClientRect();
    setTimeout(() => { origins[key] = undefined; }, 100);
    return { duration: ms(120), css: (t: number) => `opacity: ${t}` };
  }
  function enter(node: Element, { key }: { key: string }) {
    return () => {
      const from = origins[key], to = node.getBoundingClientRect();
      if (!from || !to.height) return scale(node, { start: 0.9, duration: ms(400) });
      const x = from.x + from.width / 2 - to.x - to.width / 2, y = from.y + from.height / 2 - to.y - to.height / 2;
      const size = Math.min(from.width / to.width, from.height / to.height);
      return {
        duration: ms(900), easing: cubicInOut,
        css: (_: number, u: number) => `z-index: 10; transform: translate(${x * u}px, ${y * u}px) scale(${1 + (size - 1) * u})`,
      };
    };
  }

  /** 以內容當 key，號碼牌換位置時才認得是同一張；重複時加上序號。 */
  function keyed<T>(items: T[], name: (item: T) => string) {
    const seen: Record<string, number> = {};
    return items.map(item => {
      const base = name(item);
      seen[base] = (seen[base] ?? 0) + 1;
      return { key: `${base}#${seen[base]}`, item };
    });
  }
  const groups = $derived(keyed(board.groups, group => group.staff_name ?? "").map(({ key, item }) => {
    const tickets = keyed(item.appointments, a => String(a.queue_number ?? a.masked_name)).map(ticket => ({ ...ticket, key: `${key}/${ticket.key}` }));
    const waiting = tickets.filter(ticket => ticket.item.status !== "in_progress");
    return { ...item, key, serving: tickets.filter(ticket => ticket.item.status === "in_progress"), next: waiting.slice(0, 1), rest: waiting.slice(1, 1 + REST_LIMIT), more: Math.max(0, waiting.length - 1 - REST_LIMIT) };
  }));

  let now = $state<Date | null>(null);
  onMount(() => {
    now = new Date();
    const timer = setInterval(() => { now = new Date(); }, 1000);
    return () => clearInterval(timer);
  });
  const format = (options: Intl.DateTimeFormatOptions) => now ? new Intl.DateTimeFormat(intl(), { timeZone: "Asia/Taipei", ...options }).format(now) : "";
  const time = $derived(format({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }));
  const day = $derived(format({ month: "long", day: "numeric", weekday: "long" }));
</script>

{#snippet passed(item: DisplayAppointment)}
  {#if item.requeued}<span class="rounded-full bg-event-sun px-2.5 py-0.5 text-sm font-medium text-foreground">{t("過號")}</span>{/if}
{/snippet}

{#if !board.enabled}
  <div class={`flex flex-col items-center justify-center gap-3 px-6 text-center ${embedded ? 'min-h-96' : 'min-h-screen'}`}>
    <!-- 後端對不存在的院所回 enabled=false 且 facility_name=null，不應誤導為方案問題 -->
    {#if board.facility_name === null}
      <p class="text-2xl font-semibold">{t("找不到這個院所的看板")}</p>
      <p class="text-muted-foreground">{t("請確認網址，或到院所後台重新複製看板連結。")}</p>
    {:else}
      <p class="text-2xl font-semibold">{t("此院所尚未開通候診看板")}</p>
      <p class="text-muted-foreground">{t("候診室大螢幕為「專業方案」功能，升級後即可啟用。")}</p>
    {/if}
  </div>
{:else}
  <main class={`flex flex-col px-4 py-5 sm:px-8 ${embedded ? 'min-h-[calc(100dvh-var(--demo-header-height))]' : 'min-h-screen'}`}>
    <header class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div class="min-w-0"><h1 class="text-2xl font-bold break-words sm:text-4xl">{board.facility_name ?? t("候診叫號")}</h1><p class="mt-1 text-sm text-muted-foreground sm:text-base">{t("候診叫號看板")}</p></div>
      <div class="flex items-baseline gap-4"><span class="text-sm text-muted-foreground sm:text-lg">{day}</span><span class="text-3xl font-semibold tabular-nums sm:text-5xl">{time}</span></div>
    </header>
    {#if staleAt}<p role="status" class="event-rose mt-4 rounded-xl py-3 pr-4 pl-5 text-base">{t("連線中斷，目前顯示 {0} 的資料，恢復後會自動更新。", [staleAt])}</p>{/if}
    {#if groups.length === 0}
      <p class="flex flex-1 items-center justify-center py-16 text-2xl text-muted-foreground">{t("目前無候診者")}</p>
    {:else}
      <div class={`mt-6 grid flex-1 gap-5 ${groups.length > 1 ? 'lg:grid-cols-2' : ''} ${groups.length > 2 ? 'xl:grid-cols-3' : ''}`}>
        {#each groups as group (group.key)}
          <section aria-label={t("{0}候診名單", [group.staff_name ?? '不指定醫師'])} class="@container flex min-w-0 flex-col rounded-3xl border bg-card">
            <header class="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b px-5 py-4 sm:px-6">
              <h2 class="min-w-0 text-2xl font-bold break-words @4xl:text-4xl">{group.staff_name ?? t("不指定醫師")}</h2>
              <div class="flex gap-4 text-base text-muted-foreground tabular-nums @4xl:text-xl"><span>{t("候診 {0}", [group.waiting_count])}</span>{#if group.estimated_wait_minutes != null && group.waiting_count > 0}<span>{t("約 {0} 分", [group.estimated_wait_minutes])}</span>{/if}</div>
            </header>
            <p class="sr-only" aria-live="polite">{#each group.serving as { key, item } (key)}{t("請 {0} 號 {1} 進入", [item.queue_number ?? "—", item.masked_name])}{/each}</p>

            <div class="grid flex-1 gap-5 p-5 @5xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] sm:p-6">
              <div class="flex min-w-0 flex-col gap-3">
                <h3 class="text-lg font-semibold @4xl:text-2xl">{t("目前叫號")}</h3>
                <div class="grid flex-1">
                  {#each group.serving as { key, item } (key)}
                    <div class="[grid-area:1/1]" in:enter={{ key }} out:leave={{ key }}>
                      <div class="ticket called h-full bg-event-sky">
                        <p aria-label={t("目前叫號 {0}", [item.queue_number ?? '無'])} class="number text-primary">{item.queue_number ?? '—'}</p>
                        <div class="stub"><p class="name">{item.masked_name}</p><p class="text-lg @4xl:text-3xl">{t("請進")}</p></div>
                      </div>
                    </div>
                  {:else}
                    <div class="[grid-area:1/1]" in:fade={{ duration: ms(300), delay: ms(300) }}>
                      <div class="ticket h-full bg-muted">
                        <p aria-label={t("目前叫號 {0}", [group.current_number ?? '無'])} class="number text-muted-foreground">{group.current_number ?? '—'}</p>
                        <div class="stub"><p class="text-lg text-muted-foreground @4xl:text-3xl">{t("準備叫號")}</p></div>
                      </div>
                    </div>
                  {/each}
                </div>
              </div>

              <div class="flex min-w-0 flex-col gap-3">
                <h3 class="text-lg font-semibold @4xl:text-2xl">{t("下一位")}</h3>
                <div class="grid flex-1">
                  {#each group.next as { key, item } (key)}
                    <div class="outlined [grid-area:1/1]" in:enter={{ key }} out:leave={{ key }}>
                      <div class="ticket next h-full bg-card">
                        <p class="number">{item.queue_number ?? '—'}</p>
                        <div class="stub"><p class="name">{item.masked_name}</p>{@render passed(item)}</div>
                      </div>
                    </div>
                  {:else}
                    <p class="flex items-center justify-center rounded-3xl border border-dashed p-6 text-lg text-muted-foreground [grid-area:1/1]">{t("目前無候診者")}</p>
                  {/each}
                </div>
              </div>
            </div>

            {#if group.rest.length}
              <div class="border-t px-5 py-5 sm:px-6">
                <h3 class="text-lg font-semibold @4xl:text-2xl">{t("接下來")}</h3>
                <ol class="mt-3 flex flex-wrap items-stretch gap-3">
                  {#each group.rest as { key, item } (key)}
                    <li class="flex min-w-24 flex-col items-center gap-1 rounded-2xl border bg-card px-4 py-3 text-center @4xl:min-w-36 @4xl:py-4 {item.requeued ? 'requeued' : ''}" animate:flip={{ duration: ms(700), easing: cubicInOut }} in:enter={{ key }} out:leave={{ key }}>
                      <span class="text-4xl leading-none font-bold @4xl:text-6xl">{item.queue_number ?? '—'}</span>
                      <span class="text-base break-all text-muted-foreground @4xl:text-xl">{item.masked_name}</span>
                      {@render passed(item)}
                    </li>
                  {/each}
                  {#if group.more}<li class="flex items-center px-2 text-lg text-muted-foreground @4xl:text-xl">{t("還有 {0} 位", [group.more])}</li>{/if}
                </ol>
              </div>
            {/if}
          </section>
        {/each}
      </div>
    {/if}
  </main>
{/if}

<style>
  /* 號碼牌：左邊號碼、右邊可撕的存根，撕線上下各一個半圓缺口 */
  .ticket {
    --stub: 36%;
    --notch: clamp(0.6rem, 2cqw, 1.25rem);
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--stub);
    align-items: center;
    border-radius: 1.5rem;
    mask:
      radial-gradient(circle var(--notch) at calc(100% - var(--stub)) 0, transparent 97%, #000) intersect,
      radial-gradient(circle var(--notch) at calc(100% - var(--stub)) 100%, transparent 97%, #000);
  }
  .number {
    padding: 1.25rem 0.5rem;
    text-align: center;
    font-size: clamp(4.5rem, 24cqw, 15rem);
    line-height: 1;
    font-weight: 800;
    letter-spacing: -0.03em;
  }
  .stub {
    display: flex;
    height: calc(100% - 2 * var(--notch) - 1rem);
    min-width: 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    border-left: 2px dashed color-mix(in srgb, var(--foreground) 30%, transparent);
    padding-inline: 0.5rem;
    text-align: center;
  }
  .name {
    font-size: clamp(1.25rem, 5cqw, 3rem);
    line-height: 1.2;
    font-weight: 700;
    word-break: break-all;
  }
  /* 沿著缺口描邊；border 會被遮罩切斷 */
  .outlined {
    filter: drop-shadow(1px 0 0 var(--input)) drop-shadow(-1px 0 0 var(--input)) drop-shadow(0 1px 0 var(--input)) drop-shadow(0 -1px 0 var(--input));
  }
  .next .number { font-size: clamp(3.5rem, 16cqw, 10rem); }
  .next .name { font-size: clamp(1.125rem, 4cqw, 2.25rem); }

  @container (min-width: 64rem) {
    .number { font-size: clamp(11rem, 20cqw, 24rem); }
    .name { font-size: clamp(1.5rem, 3.6cqw, 4rem); }
    .next .number { font-size: clamp(4rem, 9cqw, 10rem); }
    .next .name { font-size: clamp(1.125rem, 2cqw, 2.25rem); }
  }

  @media (prefers-reduced-motion: no-preference) {
    .called { animation: called-bg 1.1s ease-in-out 0.7s 4; }
    .called .number { animation: called-number 1.1s ease-in-out 0.7s 4; }
    .requeued { animation: requeued 4s ease-out; }
  }
  @keyframes called-bg {
    50% { background-color: color-mix(in srgb, var(--primary) 24%, var(--event-sky)); }
  }
  @keyframes called-number {
    50% { transform: scale(1.07); }
  }
  /* 插回隊伍時亮起，讓在場的人知道順序為什麼變了 */
  @keyframes requeued {
    0%, 60% { box-shadow: 0 0 0 4px var(--event-sun-bar); background-color: var(--event-sun); }
    100% { box-shadow: 0 0 0 4px transparent; }
  }
</style>
