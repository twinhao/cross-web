<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
  import { onMount } from "svelte";
  import { api } from "#lib/api/client.ts";
  import { boardTour } from "#lib/demo/board-tour.ts";
  import { DEMO_ID } from "#lib/demo/data.ts";
  import { pollOnVisible } from "#lib/hooks/poll-on-visible.svelte.ts";
  import type { DisplayBoard } from "#lib/types/clinic.ts";
  import QueueBoardView from "#lib/components/queue/QueueBoardView.svelte";
  import ContentSkeleton from "#lib/components/loading/ContentSkeleton.svelte";
  import { Button } from "#lib/components/ui/button/index.ts";

  let board = $state<DisplayBoard | null>(null), failed = $state(false);
  let generation = 0;
  // 播放固定的示範畫面，結束後回到示範院所目前的看板
  let tour = $state<DisplayBoard | null>(null), timer: ReturnType<typeof setTimeout> | undefined;
  function play() {
    const frames = boardTour(board?.facility_name ?? null);
    const step = (index: number) => { tour = frames[index] ?? null; if (tour) timer = setTimeout(() => step(index + 1), index ? 4200 : 1800); };
    clearTimeout(timer); step(0);
  }
  function stop() { clearTimeout(timer); tour = null; }
  async function load() {
    const current = ++generation;
    try {
      const result = await api.get<DisplayBoard>(`/api/v1/booking/clinics/${DEMO_ID}/queue-board`);
      if (current === generation) { board = result; failed = false; }
    } catch { if (current === generation) failed = true; }
  }
  onMount(() => { void load(); return () => { generation++; clearTimeout(timer); }; });
  pollOnVisible(() => { void load(); }, 10_000, () => true);
</script>

<div class="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-4 py-3 text-sm sm:px-10">
  <p class="text-muted-foreground">{t("在後台報到、叫號或處理過號後，切回這裡查看結果。")}</p>
  <div class="flex flex-wrap gap-2">
    <Button variant="outline" class="min-h-11" disabled={!board?.enabled} onclick={tour ? stop : play}>{tour ? t("停止播放") : t("播放叫號動畫")}</Button>
    <Button href={l("/demo?mode=admin&tab=queue&queue_view=service")} variant="outline" class="min-h-11">{t("回到叫號與報到")}</Button>
  </div>
</div>
{#if failed}
  <div role="alert" class="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-10"><p>{t("看板更新失敗，請重新讀取。")}</p><Button variant="outline" onclick={load}>{t("重新讀取看板")}</Button></div>
{/if}
{#if board}<QueueBoardView board={tour ?? board} embedded />
{:else if !failed}<div class="px-4 py-5 sm:px-10"><ContentSkeleton variant="board" label={t("載入看板中…")} /></div>{/if}
