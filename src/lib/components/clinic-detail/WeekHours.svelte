<script lang="ts">
	import { t } from "#lib/i18n.ts";
	import { openingPeriods, taipeiWeekday } from "#lib/business-hours.ts";
	import type { BusinessHours } from "#lib/types/clinic.ts";

	/** 一週營業時間：把每天的開門時段畫成行事曆色塊，今天最明顯。 */
	let { businessHours, tone }: { businessHours: BusinessHours[]; tone: string } = $props();

	const today = taipeiWeekday();
	const toMinutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
	const days = $derived(
		["週一", "週二", "週三", "週四", "週五", "週六", "週日"].map((day) => {
			const hours = businessHours.find((h) => h.day === day);
			const periods = (hours ? openingPeriods(hours) : []).map((p) => {
				const start = toMinutes(p.start), end = toMinutes(p.end);
				// 跨日營業畫到當天結束，文字仍為實際時間
				return { ...p, from: start, to: end > start ? end : 1440 };
			});
			return { day, periods };
		}),
	);
	const all = $derived(days.flatMap((d) => d.periods));
	const first = $derived(Math.floor(Math.min(...all.map((p) => p.from)) / 60) * 60);
	const last = $derived(Math.ceil(Math.max(...all.map((p) => p.to)) / 60) * 60);
	const percent = (minutes: number) => (minutes / (last - first)) * 100;
</script>

{#if all.length}
	<ul class="grid grid-cols-7 gap-1 sm:gap-2">
		{#each days as { day, periods } (day)}
			<li class="min-w-0" aria-current={day === today ? "date" : undefined}>
				<p class={["mb-2 truncate rounded-lg py-1.5 text-center text-xs sm:text-sm", day === today ? "bg-primary font-semibold text-primary-foreground" : "text-muted-foreground"]}>
					{t(day)}{#if day === today}<span class="sr-only">{t("（今日）")}</span>{/if}
				</p>
				<div class="relative h-52 rounded-xl bg-muted/50">
					{#each periods as p (p.start)}
						<p
							class={["absolute inset-x-0 flex min-h-11 flex-col rounded-xl px-1 py-2 text-center text-[11px] leading-4 font-semibold tabular-nums sm:px-3 sm:text-left sm:text-sm sm:leading-5", tone, day !== today && "opacity-75"]}
							style:top={`${percent(p.from - first)}%`}
							style:height={`${percent(p.to - p.from)}%`}
						>
							<span>{p.start}</span><span class="sr-only">{t("至")}</span><span class="mt-auto">{p.end}</span>
						</p>
					{:else}
						<p class="flex h-full items-center justify-center text-xs text-muted-foreground">{t("休息")}</p>
					{/each}
				</div>
			</li>
		{/each}
	</ul>
{/if}
