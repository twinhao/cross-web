<script lang="ts" module>
  export interface TrialBooking {
    service: string;
    time: string;
    number: number;
  }
</script>

<script lang="ts">
  import { onMount } from "svelte";
  import { l, t } from "#lib/i18n.ts";
  import { Button } from "#lib/components/ui/button/index.ts";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";

  /** 首頁互動示範：挑服務與時段，換到一張號碼牌並看叫號前進。全部在瀏覽器內，不呼叫 API、不建立預約。 */
  let { booking = $bindable(null) }: { booking?: TrialBooking | null } = $props();

  const services = [
    { name: t("初次諮詢"), length: t("30 分鐘") },
    { name: t("療程諮詢"), length: t("45 分鐘") },
  ];
  const slots = [
    { time: "10:00", number: 4 },
    { time: "11:30", number: 0 }, // 0：示範已額滿的時段
    { time: "14:00", number: 9 },
    { time: "16:30", number: 14 },
  ];
  const AHEAD = [3, 1, 0];

  let ready = $state(false);
  let service = $state(services[0].name);
  let stage = $state(0);
  let result = $state<HTMLElement>();
  let firstSlot = $state<HTMLElement>();
  onMount(() => { ready = true; });

  const ahead = $derived(AHEAD[stage]);

  // 叫號只在使用者選了時段後前進，走完三步就停
  $effect(() => {
    if (!booking || stage >= AHEAD.length - 1) return;
    const timer = setTimeout(() => { stage += 1; }, 2600);
    return () => clearTimeout(timer);
  });

  function pick(slot: (typeof slots)[number]) {
    stage = 0;
    booking = { service, time: slot.time, number: slot.number };
    // 時段按鈕會被號碼牌取代，把焦點接過去，鍵盤與讀屏才不會掉回頁首
    requestAnimationFrame(() => result?.focus({ preventScroll: true }));
  }
  function restart() {
    booking = null;
    stage = 0; // 首屏空格也能直接帶入預約，叫號要從頭開始
    requestAnimationFrame(() => firstSlot?.querySelector("button")?.focus({ preventScroll: true }));
  }
</script>

<section
  id="try-booking"
  aria-labelledby="try-booking-title"
  class="scroll-mt-28 rounded-3xl bg-card p-5 text-card-foreground sm:p-6"
>
  <div class="flex items-center justify-between gap-3">
    <h2 id="try-booking-title" class="text-base font-semibold">{booking ? t("這是你的號碼牌") : t("試約一次，看看怎麼運作")}</h2>
    <span class="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{t("示範")}</span>
  </div>

  <div class="mt-4 min-h-[13.5rem]">
    {#if booking}
      <div bind:this={result} tabindex="-1" class="outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95">
        <div class="flex items-stretch rounded-2xl bg-accent/60">
          <div class="flex w-28 shrink-0 flex-col items-center justify-center py-4 sm:w-32">
            <p class="text-xs text-muted-foreground">{t("你的號碼")}</p>
            <p class="mt-1 text-5xl leading-none font-semibold tabular-nums text-primary">{booking.number}</p>
          </div>
          <!-- 撕線：號碼牌的存根 -->
          <div aria-hidden="true" class="relative w-0 border-l-2 border-dashed border-card">
            <span class="absolute -top-2 -left-[9px] size-4 rounded-full bg-card"></span>
            <span class="absolute -bottom-2 -left-[9px] size-4 rounded-full bg-card"></span>
          </div>
          <div class="min-w-0 flex-1 py-4 pl-5">
            <p class="text-sm font-medium">{t("今天 {0}", [booking.time])}</p>
            <p class="mt-0.5 text-sm text-muted-foreground">{booking.service}</p>
            <p class="mt-3 text-xs text-muted-foreground">{t("目前叫號")} <span class="ml-1 text-xl font-semibold tabular-nums text-foreground">{booking.number - ahead}</span></p>
          </div>
        </div>
        <p role="status" class="mt-4 text-base font-medium">
          {ahead === 3 ? t("前面還有 3 位，先忙你的事。") : ahead === 1 ? t("快到你了，可以準備出門。") : t("輪到你了，直接進去就好。")}
        </p>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <Button href={l("/demo?mode=booking")} class="min-h-11">{t("走一次完整預約")} <ArrowRight aria-hidden="true" /></Button>
          <Button variant="ghost" class="min-h-11" onclick={restart}><RotateCcw aria-hidden="true" />{t("重選時段")}</Button>
        </div>
      </div>
    {:else}
      <fieldset disabled={!ready}>
        <legend class="text-sm text-muted-foreground">{t("服務")}</legend>
        <div class="mt-2 grid grid-cols-2 gap-2">
          {#each services as item (item.name)}
            <label class="flex min-h-14 cursor-pointer flex-col justify-center rounded-2xl border border-border px-4 py-2 transition-colors hover:border-primary/40 has-checked:border-primary has-checked:bg-accent/60 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
              <input type="radio" name="trial-service" value={item.name} bind:group={service} class="sr-only" />
              <span class="text-sm font-medium">{item.name}</span>
              <span class="text-xs text-muted-foreground">{item.length}</span>
            </label>
          {/each}
        </div>
      </fieldset>
      <p id="trial-slots" class="mt-4 text-sm text-muted-foreground">{t("今天的時段，點一個就約好")}</p>
      <div bind:this={firstSlot} role="group" aria-labelledby="trial-slots" class="mt-2 grid grid-cols-4 gap-2">
        {#each slots as slot (slot.time)}
          <button
            type="button"
            disabled={!ready || !slot.number}
            onclick={() => pick(slot)}
            aria-label={slot.number ? undefined : t("{0} 已額滿", [slot.time])}
            class="min-h-12 rounded-2xl border text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring {slot.number ? 'border-primary/30 text-primary hover:border-primary hover:bg-primary hover:text-primary-foreground' : 'border-transparent bg-muted text-muted-foreground line-through'}"
          >{slot.time}</button>
        {/each}
      </div>
    {/if}
  </div>
  <p class="mt-3 text-xs leading-5 text-muted-foreground">{t("虛構資料，不會建立預約。叫號進度由有開通的院所提供。")}</p>
</section>
