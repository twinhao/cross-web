<script lang="ts">
	import { intl, t } from "#lib/i18n.ts";
	import ArrowLeft from "@lucide/svelte/icons/arrow-left";
	import ArrowRight from "@lucide/svelte/icons/arrow-right";
	import CalendarX2 from "@lucide/svelte/icons/calendar-x-2";
	import { Button } from "#lib/components/ui/button/index.js";
	import { inkOn } from "#lib/color-contrast.ts";
	import type { BookableDate, TimeSlot } from "#lib/types/booking.ts";
	import DatePicker from "./DatePicker.svelte";
	import TimeSlotGrid from "./TimeSlotGrid.svelte";

	/**
	 * 一週時段格：桌面七天並排、同一時刻對齊，點空格即選好日期與時段；
	 * 手機先選日期再選時段。預約流程與院所頁共用。
	 */
	let {
		dates,
		selectedDate = null,
		selectedTime = null,
		onPick,
		primaryColor = "#1d4ed8",
		maxRows,
	}: {
		dates: BookableDate[];
		selectedDate?: string | null;
		selectedTime?: string | null;
		onPick: (date: string, slot: TimeSlot) => void;
		primaryColor?: string;
		/** 桌面最多顯示幾列時刻（院所頁預覽用）；不給就全部顯示 */
		maxRows?: number;
	} = $props();

	const weeks = $derived(Array.from({ length: Math.ceil(dates.length / 7) }, (_, i) => dates.slice(i * 7, i * 7 + 7)));
	const weekOf = (date: string | null) => weeks.findIndex((week) => week.some((d) => d.date === date));
	const open = (d: BookableDate) => (d.isAvailable ? d.slots.filter((slot) => slot.isAvailable) : []);
	const firstOpen = $derived(dates.find((d) => open(d).length)?.date ?? null);

	let turned = $state<number | null>(null);
	let tapped = $state<string | null>(null);
	const page = $derived(Math.min(Math.max(turned ?? weekOf(selectedDate ?? firstOpen), 0), Math.max(weeks.length - 1, 0)));
	const week = $derived(weeks[page] ?? []);
	const inWeek = (date: string | null) => week.some((d) => d.date === date);
	const day = $derived(
		week.find((d) => d.date === (inWeek(tapped) ? tapped : inWeek(selectedDate) ? selectedDate : null)) ??
			week.find((d) => open(d).length) ??
			week[0],
	);
	const allTimes = $derived([...new Set(week.flatMap((d) => open(d).map((slot) => slot.time)))].sort());
	const times = $derived(maxRows ? allTimes.slice(0, maxRows) : allTimes);

	const format = (date: string, options: Intl.DateTimeFormatOptions) =>
		new Intl.DateTimeFormat(intl(), { ...options, timeZone: "Asia/Taipei" }).format(new Date(`${date}T12:00:00+08:00`));
	const full = (date: string) => format(date, { month: "long", day: "numeric", weekday: "short" });
	const isSelected = (date: string, time: string) => date === selectedDate && time === selectedTime;

	function turn(step: number) {
		turned = page + step;
		tapped = null;
	}
	function jump(date: string) {
		turned = weekOf(date);
		tapped = date;
	}
</script>

{#if !firstOpen}
	<div class="rounded-2xl bg-muted/50 px-4 py-10 text-center">
		<CalendarX2 class="mx-auto mb-3 size-6 text-muted-foreground" />
		<p class="text-sm font-medium">{t("暫無可預約日期")}</p>
		<p class="mt-2 text-xs leading-5 text-muted-foreground">{t("可以更換服務人員，或聯絡院所確認其他時間。")}</p>
	</div>
{:else}
	<div class="min-w-0" style={`--slot:${primaryColor};--slot-ink:${inkOn(primaryColor)}`}>
		<div class="mb-4 flex items-center justify-between gap-3">
			<p class="text-base font-semibold tabular-nums" aria-live="polite">
				{full(week[0].date)} – {full(week[week.length - 1].date)}
			</p>
			{#if weeks.length > 1}<div class="flex shrink-0 gap-2">
					<Button variant="outline" size="icon" class="size-11" aria-label={t("前一週")} disabled={page === 0} onclick={() => turn(-1)}><ArrowLeft /></Button>
					<Button variant="outline" size="icon" class="size-11" aria-label={t("下一週")} disabled={page === weeks.length - 1} onclick={() => turn(1)}><ArrowRight /></Button>
				</div>{/if}
		</div>

		<!-- 桌面：七天並排 -->
		<div class="hidden grid-cols-[3.25rem_repeat(7,minmax(0,1fr))] gap-1.5 md:grid">
			<div aria-hidden="true" class="flex flex-col gap-1.5 pt-[4.375rem]">
				{#each times as time (time)}<span class="flex h-11 items-center text-xs text-muted-foreground tabular-nums">{time}</span>{/each}
			</div>
			{#each week as d (d.date)}
				{@const slots = open(d)}
				<div role="group" aria-label={full(d.date)} data-date={d.date} class="flex min-w-0 flex-col gap-1.5">
					<div class={["flex h-16 flex-col items-center justify-center rounded-xl", d.isToday && "bg-muted", !slots.length && "text-muted-foreground"]}>
						<span class="text-xs">{format(d.date, { weekday: "short" })}</span>
						<span class="text-xl leading-7 font-semibold tabular-nums">{d.dayNumber}</span>
					</div>
					{#if !slots.length}
						<span class="flex min-h-11 flex-1 items-start justify-center rounded-xl bg-muted/50 pt-3 text-xs text-muted-foreground">{t("無空位")}</span>
					{:else}
						{#each times as time (time)}
							{@const slot = slots.find((s) => s.time === time)}
							{#if slot}<button
									type="button"
									aria-pressed={isSelected(d.date, time)}
									onclick={() => onPick(d.date, slot)}
									class="slot h-11 rounded-xl text-sm font-semibold tabular-nums">{time}</button
								>{:else}<span aria-hidden="true" class="h-11 rounded-xl bg-muted/40"></span>{/if}
						{/each}
					{/if}
				</div>
			{/each}
		</div>

		<!-- 手機：先選日期，再選時段 -->
		<div class="md:hidden">
			<div role="group" aria-label={t("選擇日期")} class="grid grid-cols-7 gap-1">
				{#each week as d (d.date)}
					{@const count = open(d).length}
					<button
						type="button"
						data-date={d.date}
						aria-pressed={d.date === day.date}
						aria-label={`${full(d.date)}${count ? t("，{0} 個可預約時段", [count]) : t("，無空位")}`}
						disabled={!count}
						onclick={() => (tapped = d.date)}
						class={["day flex min-h-16 min-w-0 flex-col items-center justify-center rounded-xl", count ? "slot" : "text-muted-foreground opacity-60"]}
					>
						<span class="max-w-full truncate text-[11px]">{format(d.date, { weekday: "short" })}</span>
						<span class="text-lg leading-6 font-semibold tabular-nums">{d.dayNumber}</span>
					</button>
				{/each}
			</div>
			<div class="mt-5 @container">
				{#if open(day).length}
					<TimeSlotGrid slots={day.slots} selectedSlot={day.date === selectedDate ? (day.slots.find((s) => s.time === selectedTime) ?? null) : null} onSelectSlot={(slot) => onPick(day.date, slot)} {primaryColor} />
				{:else}<p class="rounded-2xl bg-muted/50 px-4 py-6 text-center text-sm text-muted-foreground">{t("這週沒有空位，可以看下一週。")}</p>{/if}
			</div>
		</div>

		{#if !allTimes.length}<p class="mt-4 hidden text-sm text-muted-foreground md:block">{t("這週沒有空位，可以看下一週。")}</p>{/if}

		{#if !maxRows && weeks.length > 1}
			<details class="mt-5 border-t pt-2">
				<summary class="flex min-h-11 w-fit cursor-pointer items-center text-sm font-medium text-primary">{t("用月曆找其他日期")}</summary>
				<div class="pt-3"><DatePicker {dates} selectedDate={day.date} onSelectDate={jump} {primaryColor} /></div>
			</details>
		{/if}
	</div>
{/if}

<style>
	.slot {
		/* 跟著院所品牌色的淡底，與選取後的實色同一家族 */
		background: color-mix(in srgb, var(--slot) var(--slot-mix), var(--card));
		transition: filter 0.15s;
	}
	.slot:hover {
		filter: brightness(0.95);
	}
	.slot:focus-visible {
		outline: 2px solid var(--ring);
		outline-offset: 2px;
	}
	.slot[aria-pressed="true"] {
		background: var(--slot);
		color: var(--slot-ink);
	}
</style>
