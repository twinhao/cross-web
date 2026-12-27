<script lang="ts" module>
	import Flower2 from "@lucide/svelte/icons/flower-2";
	import Sparkles from "@lucide/svelte/icons/sparkles";
	import Stethoscope from "@lucide/svelte/icons/stethoscope";
	import Store from "@lucide/svelte/icons/store";
	import type { FacilityType } from "#lib/types/clinic.ts";


	const FACILITY_TYPE_ICONS: Record<FacilityType, typeof Stethoscope> = {
		healthcare: Stethoscope,
		aesthetic: Sparkles,
		beauty: Flower2,
		other: Store,
	};
</script>

<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import Clock from "@lucide/svelte/icons/clock";
	import Crown from "@lucide/svelte/icons/crown";
	import MapPin from "@lucide/svelte/icons/map-pin";
	import Star from "@lucide/svelte/icons/star";
	import { Badge } from "#lib/components/ui/badge/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import {
		Card,
		CardContent,
		CardDescription,
		CardHeader,
		CardTitle,
	} from "#lib/components/ui/card/index.js";
	import { categoryLabel } from "#lib/api/service-categories.ts";
	import {
		FACILITY_EVENT_COLORS,
		FACILITY_TYPE_LABELS,
		HOSPITAL_LEVELS,
		PAYMENT_TYPES,
		parseAreaFromAddress,
	} from "#lib/constants/clinic-constants.ts";
	import { useServiceTaxonomy } from "#lib/hooks/service-taxonomy.svelte.ts";
	import type { Clinic } from "#lib/types/clinic.ts";
	import { cn } from "#lib/utils.ts";
	import { formatBusinessHours, openingPeriods, taipeiWeekday } from "#lib/business-hours.ts";
	import FavoriteButton from "./FavoriteButton.svelte";
	import ClinicLogo from "./ClinicLogo.svelte";

	let {
		clinic,
		class: className,
		onClick,
	}: {
		clinic: Clinic;
		class?: string;
		onClick?: () => void;
	} = $props();

	const tax = useServiceTaxonomy();

	const maxDisplayDepartments = 3;
	const displayDepartments = $derived(clinic.departments.slice(0, maxDisplayDepartments));
	const remainingCount = $derived(clinic.departments.length - maxDisplayDepartments);

	const TypeIcon = $derived(clinic.facility_type ? FACILITY_TYPE_ICONS[clinic.facility_type] : null);

	// 醫療分級僅在健保（或舊資料無 facility_type）顯示，其餘大類不分級
	const showHospitalLevel = $derived(!clinic.facility_type || clinic.facility_type === "healthcare");

	// 「縣市 行政區」；完整地址留給詳情頁
	const area = $derived(parseAreaFromAddress(clinic.address) ?? clinic.city);

	// 今日營業時間。business_hours 只收錄有營業的日子，查不到即今日休息。
	// 註：這不等於「最近可預約時段」—— 後端列表端點目前不提供可約時段，
	// 要做需新增依診所查 availability 的端點。
	const todayHours = $derived.by(() => {
		const today = clinic.business_hours?.find((h) => h.day === taipeiWeekday());
		return clinic.business_hours?.length
			? today && !today.is_closed
				? t("今日 {0}", [formatBusinessHours(today)])
				: t("今日休息")
			: undefined;
	});
	const weekToday = taipeiWeekday();
	const WEEK = ["週一", "週二", "週三", "週四", "週五", "週六", "週日"];
	const openOn = (day: string) => !!clinic.business_hours?.some((h) => h.day === day && openingPeriods(h).length);
</script>

<Card
	class={cn(
		"relative h-full gap-0 overflow-hidden rounded-3xl border border-border/80 py-0 shadow-none ring-0 transition-colors",
		"hover:border-foreground/30",
		className,
	)}
>
	<CardHeader class={cn("p-5", clinic.facility_type ? FACILITY_EVENT_COLORS[clinic.facility_type] : "bg-muted")}>
		<ClinicLogo logo={clinic.logo} name={clinic.clinic_name} class="mb-3" />
		<div class="flex items-start justify-between gap-3">
			<div class="min-w-0 flex-1 space-y-2">
				<!-- 服務類型 / 醫療分級 badges（圖示與文字間不留空白，與舊版 JSX 輸出相同） -->
				<div class="flex flex-wrap items-center gap-1.5">
					<!-- 精選置頂（付費曝光）：金色 badge 置於最前，視覺優先 -->
					{#if clinic.is_featured}
						<Badge class="gap-1 border-0 bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 shadow-sm"
							><Crown class="size-3.5" />{t("精選")}</Badge
						>
					{/if}
					{#if clinic.facility_type && TypeIcon}
						<Badge class="gap-1 border-0 bg-card text-foreground"
							><TypeIcon />{t(FACILITY_TYPE_LABELS[clinic.facility_type])}</Badge
						>
					{/if}
					<!-- 付款方式（健保 / 自費 / 健保+自費），取代舊 self_pay 大類語意 -->
					{#if clinic.payment_type}
						<Badge variant="outline" class="border-foreground/30">
							{t(PAYMENT_TYPES[clinic.payment_type])}
						</Badge>
					{/if}
					{#if showHospitalLevel}
						<Badge variant="secondary" class="bg-card">
							{t(HOSPITAL_LEVELS[clinic.hospital_level])}
						</Badge>
					{/if}
				</div>

				<!-- 診所名稱 -->
				<CardTitle class="text-xl leading-tight font-bold">
					{#if onClick}<a href={l(`/clinic/${clinic.id}`)} class="text-left leading-6 hover:underline"
							>{clinic.clinic_name}</a
						>{:else}{clinic.clinic_name}{/if}
				</CardTitle>

				<!-- 評分（改放描述位置，而不是右上角） -->
				{#if clinic.rating !== undefined && clinic.rating !== null}
					<CardDescription class="flex items-center gap-1.5">
						<span
							class="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-amber-600 dark:bg-amber-900/20 dark:text-amber-300"
						>
							<Star class="size-3.5 fill-current" />
							<span class="text-xs font-semibold">{clinic.rating.toFixed(1)}</span>
						</span>
						<!-- 舊版 JSX 為 {review_count && …}：0 時 React 會輸出文字「0」，照舊 -->
						{#if clinic.review_count}
							<span class="text-xs text-muted-foreground">{t("{0} 則評論", [clinic.review_count])}</span>
						{:else if clinic.review_count === 0}0{/if}
					</CardDescription>
				{/if}
			</div>

			<!-- 收藏操作獨立於院所資訊與快速檢視。 -->
			<FavoriteButton clinicId={clinic.id} nextPath={`/clinic/${clinic.id}`} class="shrink-0" />
		</div>
	</CardHeader>

	<CardContent class="flex flex-1 flex-col gap-4 p-5">
		<!-- 服務子類別標籤（看診 / 醫美 / 美容 / 其他皆顯示，label 取自 taxonomy） -->
		{#if displayDepartments.length > 0}
			<div class="flex flex-wrap gap-1.5">
				{#each displayDepartments as dept, i (i)}
					<Badge variant="outline" class="text-muted-foreground">
						{categoryLabel(tax.current, dept)}
					</Badge>
				{/each}
				{#if remainingCount > 0}
					<Badge variant="outline" class="text-muted-foreground">
						+{remainingCount}
					</Badge>
				{/if}
			</div>
		{/if}

		<!-- 決策資訊：在哪裡、今天開不開。
		     完整地址與電話留到詳情頁 —— 卡片階段使用者只需要判斷「近不近、今天能不能去」，
		     而在一個主打「不用再打電話」的平台上，把電話放在卡片最顯眼的底部是矛盾的。 -->
		<div class="space-y-2 text-sm text-muted-foreground">
			{#if area}
				<div class="flex items-center gap-2">
					<MapPin class="h-4 w-4 shrink-0" />
					<span class="truncate">{area?.split(" ").map((part) => t(part)).join(" ")}</span>
				</div>
			{/if}
			{#if todayHours}
				<div class="flex items-center gap-2">
					<Clock class="h-4 w-4 shrink-0" />
					<span>{todayHours}</span>
				</div>
				<!-- 一週哪幾天有開；文字版本在上一行與院所頁 -->
				<div aria-hidden="true" class="grid grid-cols-7 gap-1 pt-1 text-center text-xs">
					{#each WEEK as day (day)}<span class={cn("rounded-lg py-1.5", openOn(day) ? "bg-event-sky font-medium text-foreground" : "bg-muted/60 text-muted-foreground", day === weekToday && "ring-2 ring-foreground")}>{t(day).replace("週", "").slice(0, 3)}</span>{/each}
				</div>
			{/if}
		</div>
		<p class="text-sm font-semibold">{clinic.online_booking_enabled === true ? t("可線上預約") : clinic.online_booking_enabled === false ? (clinic.phone_booking_enabled ? t("電話／現場預約") : t("現場預約")) : t("查看預約方式")}</p>
		<div class="mt-auto flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
			{#if onClick}
				<Button href={l(`/clinic/${clinic.id}`)} variant="outline" class="min-h-11 min-w-0 flex-1 basis-32 justify-between gap-2 rounded-xl px-3 text-primary hover:text-primary">{t("查看院所資訊")} <ArrowUpRight class="size-4" /></Button>
				<Button onclick={onClick} variant="ghost" size="sm" class="min-h-11 shrink-0 rounded-xl px-3 text-muted-foreground">{t("快速檢視")}</Button>
			{:else}
				<span class="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary">
					{t("查看店家資訊")} <ArrowUpRight class="size-4" />
				</span>
			{/if}
		</div>
	</CardContent>
</Card>
