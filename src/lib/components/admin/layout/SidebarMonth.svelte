<script lang="ts">
  import { ChevronLeft, ChevronRight } from "@lucide/svelte";
  import { taipeiToday } from "#lib/constants/appointment.ts";

  /** 側欄小月曆：點日期直接打開那天的預約。純日期計算，不另外讀取資料。 */
  let { selected = "", hrefFor }: { selected?: string; hrefFor: (day: string) => string } = $props();
  const today = taipeiToday();
  let month = $derived((selected || today).slice(0, 7));
  const days = $derived.by(() => {
    const first = new Date(month + "-01T12:00:00Z");
    // 固定六週，換月時高度不跳動
    return Array.from({ length: 42 }, (_, i) =>
      new Date(first.getTime() + (i - first.getUTCDay()) * 86_400_000).toISOString().slice(0, 10));
  });
  function move(step: number) {
    const total = Number(month.slice(0, 4)) * 12 + Number(month.slice(5)) - 1 + step;
    month = `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
  }
</script>

<section aria-label="依日期查看預約" class="px-1.5">
  <div class="flex items-center justify-between pl-1.5">
    <p class="text-[13px] font-semibold text-foreground tabular-nums" aria-live="polite">{Number(month.slice(0, 4))} 年 {Number(month.slice(5))} 月</p>
    <div class="flex text-muted-foreground">
      <button type="button" class="grid size-8 place-items-center rounded-full hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring" aria-label="月曆上個月" onclick={() => move(-1)}><ChevronLeft class="size-4" aria-hidden="true" /></button>
      <button type="button" class="grid size-8 place-items-center rounded-full hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-sidebar-ring" aria-label="月曆下個月" onclick={() => move(1)}><ChevronRight class="size-4" aria-hidden="true" /></button>
    </div>
  </div>
  <div class="mt-1 grid grid-cols-7 text-center">
    {#each ["日", "一", "二", "三", "四", "五", "六"] as name (name)}<span aria-hidden="true" class="py-1 text-[11px] text-muted-foreground">{name}</span>{/each}
    {#each days as day (day)}
      <a
        href={hrefFor(day)}
        aria-label={`查看 ${Number(day.slice(5, 7))} 月 ${Number(day.slice(8))} 日的預約`}
        aria-current={day === today ? "date" : undefined}
        class="group grid h-7 place-items-center text-xs tabular-nums focus-visible:outline-none {day.slice(0, 7) === month ? 'text-foreground' : 'text-muted-foreground/60'}"
      ><span class="grid size-7 place-items-center rounded-full group-hover:bg-sidebar-accent group-focus-visible:outline-2 group-focus-visible:outline-sidebar-ring {day === today ? 'bg-primary font-semibold text-primary-foreground group-hover:bg-primary!' : day === selected ? 'bg-foreground font-semibold text-background group-hover:bg-foreground!' : ''}">{Number(day.slice(8))}</span></a>
    {/each}
  </div>
</section>
