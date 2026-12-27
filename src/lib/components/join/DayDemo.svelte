<script lang="ts">
	import { onMount } from "svelte";
	import { t } from "#lib/i18n.ts";
	import { statusEvent, statusTone } from "#lib/components/admin/workspace/status-tone.ts";
	import type { AppointmentStatus } from "#lib/types/clinic.ts";

	/** 可操作的今日時間軸（虛構資料、不呼叫 API）：點預約就往下一個狀態走，配色與真實後台相同。 */
	const FLOW = ["confirmed", "checked_in", "in_progress", "completed"] as const satisfies readonly AppointmentStatus[];
	const LABELS = { confirmed: t("已預約"), checked_in: t("已報到"), in_progress: t("服務中"), completed: t("已完成") };
	const people = [t("王醫師"), t("李醫師"), t("陳醫師")];
	const hours = ["09:00", "10:00", "11:00", "12:00"];

	// start／span 以 30 分鐘為一格，09:00 起算
	let bookings = $state([
		{ id: "A", person: 0, start: 0, span: 2, service: t("初次諮詢"), source: t("線上預約"), step: 3 },
		{ id: "B", person: 1, start: 1, span: 3, service: t("療程諮詢"), source: t("電話預約"), step: 2 },
		{ id: "C", person: 2, start: 2, span: 2, service: t("初次諮詢"), source: t("現場預約"), step: 1 },
		{ id: "D", person: 0, start: 3, span: 3, service: t("療程諮詢"), source: t("線上預約"), step: 0 },
		{ id: "E", person: 2, start: 5, span: 2, service: t("療程諮詢"), source: t("線上預約"), step: 0 },
		{ id: "F", person: 1, start: 6, span: 2, service: t("初次諮詢"), source: t("電話預約"), step: 0 },
	]);
	let interactive = $state(false);
	let message = $state("");
	onMount(() => { interactive = true; });

	const clock = (slot: number) => `${String(9 + Math.floor(slot / 2)).padStart(2, "0")}:${slot % 2 ? "30" : "00"}`;
	const customer = (id: string) => t("客戶 {0}", [id]);
	const count = (step: number) => bookings.filter((b) => b.step === step).length;
	function advance(index: number) {
		const booking = bookings[index];
		// 走完一輪回到已預約，方便重複試
		booking.step = (booking.step + 1) % FLOW.length;
		message = `${customer(booking.id)}：${LABELS[FLOW[booking.step]]}`;
	}
</script>

<section aria-labelledby="day-demo-title" class="min-w-0 rounded-3xl bg-card p-3 text-card-foreground shadow-[0_24px_60px_-32px_rgb(15_23_42/0.35)] ring-1 ring-border sm:p-6">
	<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
		<div>
			<h2 id="day-demo-title" class="text-base font-semibold sm:text-lg">{t("點一筆預約，看它怎麼往下走")}</h2>
			<p class="text-xs leading-5 text-muted-foreground">{t("虛構資料示意")}</p>
		</div>
		<dl class="flex flex-wrap gap-1.5 text-xs sm:text-sm">
			{#each FLOW as status, step (status)}<div class={["flex items-center gap-1.5 rounded-full px-3 py-1", statusTone(status)]}><dt>{LABELS[status]}</dt><dd class="font-semibold tabular-nums">{count(step)}</dd></div>{/each}
		</dl>
	</div>
	<div class="board mt-4">
		{#each people as name, i (name)}<span class="person" style:--p={i}>{name}</span>{/each}
		{#each hours as hour, i (hour)}<span aria-hidden="true" class="hour" style:--s={i * 2}>{hour}</span>{/each}
		{#each bookings as booking, i (booking.id)}
			{@const status = FLOW[booking.step]}
			<button
				type="button"
				disabled={!interactive}
				onclick={() => advance(i)}
				aria-label={`${clock(booking.start)} ${customer(booking.id)}，${booking.service}，${people[booking.person]}，${LABELS[status]}`}
				class={["booking", statusEvent(status)]}
				style:--p={booking.person}
				style:--s={booking.start}
				style:--n={booking.span}
			>
				<span class="font-semibold tabular-nums">{clock(booking.start)}</span>
				<span class="max-w-full truncate">{customer(booking.id)}</span>
				<span class="hidden max-w-full truncate lg:block">{booking.service}</span>
				<span class="mt-auto max-w-full font-semibold max-lg:text-[11px] max-lg:tracking-tight">{LABELS[status]}</span>
				<span class="hidden max-w-full truncate lg:block">{booking.source}</span>
			</button>
		{/each}
	</div>
	<p role="status" class="sr-only">{message}</p>
</section>

<style>
	/* 窄螢幕：人員為欄、時間往下；寬螢幕：人員為列、時間往右，與真實後台相同 */
	.board {
		display: grid;
		grid-template-columns: 2.75rem repeat(3, minmax(0, 1fr));
		grid-template-rows: 2.25rem repeat(8, 2.75rem);
		border-bottom: 1px solid var(--border);
	}
	.person { grid-area: 1 / calc(var(--p) + 2); padding: 0.25rem 0.375rem; font-size: 0.8125rem; font-weight: 600; }
	.hour {
		grid-area: calc(var(--s) + 2) / 1 / auto / -1;
		padding-top: 0.25rem;
		border-top: 1px solid var(--border);
		font-size: 0.75rem;
		font-variant-numeric: tabular-nums;
		color: var(--muted-foreground);
	}
	.booking {
		z-index: 1;
		grid-column: calc(var(--p) + 2);
		grid-row: calc(var(--s) + 2) / span var(--n);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		margin: 3px;
		padding: 0.375rem 0.25rem 0.375rem 0.75rem;
		border-radius: 0.75rem;
		font-size: 0.75rem;
		line-height: 1.35;
		text-align: left;
		transition: filter 0.15s;
	}
	.booking:enabled:hover { filter: brightness(0.95); }
	.booking:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
	@media (min-width: 1024px) {
		.board { grid-template-columns: 6rem repeat(8, minmax(0, 1fr)); grid-template-rows: 2.25rem repeat(3, 7.5rem); }
		.person { grid-area: calc(var(--p) + 2) / 1 / auto / -1; display: flex; align-items: center; border-top: 1px solid var(--border); font-size: 0.875rem; }
		.hour { grid-area: 1 / calc(var(--s) + 2) / -1 / span 2; border-top: 0; border-left: 1px solid var(--border); padding-left: 0.5rem; }
		.booking { grid-row: calc(var(--p) + 2); grid-column: calc(var(--s) + 2) / span var(--n); padding: 0.625rem 0.75rem 0.625rem 1rem; font-size: 0.8125rem; line-height: 1.45; }
	}
</style>
