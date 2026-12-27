<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
	import { untrack } from "svelte";
	import { goto } from "$app/navigation";
	import { bookingApi } from "#lib/api/booking.ts";
	import { AvailableSlots } from "#lib/booking/available-slots.svelte.ts";
	import { saveBookingDraft } from "#lib/booking/booking-flow.ts";
	import WeekSlots from "#lib/components/booking/WeekSlots.svelte";
	import { Button } from "#lib/components/ui/button/index.js";
	import { Skeleton } from "#lib/components/ui/skeleton/index.js";
	import { NO_PREFERENCE_DOCTOR } from "#lib/constants/booking-constants.ts";
	import { FACILITY_EVENT_COLORS } from "#lib/constants/clinic-constants.ts";
	import { inDemoContext } from "#lib/demo/context.ts";
	import type { ServiceOption, TimeSlot } from "#lib/types/booking.ts";
	import type { Clinic } from "#lib/types/clinic.ts";
	import WeekHours from "./WeekHours.svelte";

	/** 院所頁最前面的一週行事曆：可線上預約就直接挑時段，否則顯示什麼時候有開。 */
	let { clinic }: { clinic: Clinic } = $props();

	const demoSession = inDemoContext();
	const services = $derived(clinic.online_booking_enabled ? (clinic.services ?? []) : []);
	let chosen = $state<string | null>(null);
	const service = $derived(services.find((s) => s.id === chosen) ?? services[0]);
	const slots = new AvailableSlots();
	let ready = $state(false);

	const load = () => {
		const id = service?.id;
		if (id) slots.load(() => bookingApi.getAvailableSlots(clinic.id, id, null));
		ready = true;
	};
	$effect(() => {
		void clinic.id;
		void service?.id;
		untrack(load);
		return () => slots.cancel();
	});

	const bookingPath = $derived(demoSession ? "/demo?mode=booking" : `/booking/${clinic.id}`);
	function pick(date: string, timeSlot: TimeSlot) {
		if (!service) return;
		// 沿用登入前後的暫存：預約頁會直接到確認步驟，並重新查詢名額
		saveBookingDraft(() => sessionStorage, clinic.id, { service: service as unknown as ServiceOption, doctor: NO_PREFERENCE_DOCTOR, date, timeSlot });
		void goto(l(bookingPath));
	}
</script>

{#if service}
	<section aria-labelledby="week-title" class="home-container pt-8 sm:pt-10">
		<h2 id="week-title" class="text-2xl font-bold tracking-tight sm:text-3xl">{t("挑一個你方便的時間")}</h2>
		<p class="mt-2 text-sm leading-6 text-muted-foreground">{t("點時段就能接著確認資料，送出前都可以修改。")}</p>
		<div class="mt-5 rounded-3xl border bg-card p-4 sm:p-6">
			{#if services.length > 1}<div role="group" aria-label={t("想預約的服務")} class="mb-5 flex gap-2 overflow-x-auto border-b p-1 pb-5">
					{#each services as item, i (i)}<Button variant={item.id === service.id ? "default" : "outline"} class="min-h-11 shrink-0" aria-pressed={item.id === service.id} onclick={() => (chosen = item.id)}>{item.name}</Button>{/each}
				</div>{/if}
			{#if slots.isLoading || !ready}
				<div role="status" aria-label={t("載入可約時段中")} class="grid grid-cols-7 gap-1.5">{#each Array.from({ length: 21 }, (_, i) => i) as i (i)}<Skeleton class="h-14 rounded-xl" />{/each}</div>
			{:else if slots.error}
				<div role="alert" class="space-y-3 py-6 text-center"><p class="text-sm text-muted-foreground">{t("無法載入可預約時段，請稍後再試")}</p><Button variant="outline" class="min-h-11" onclick={load}>{t("重新載入")}</Button></div>
			{:else}
				{#key service.id}<WeekSlots dates={slots.dates} onPick={pick} maxRows={6} />{/key}
				<a href={l(bookingPath)} class="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline">{t("看全部時段，或指定服務人員")}</a>
			{/if}
		</div>
	</section>
{:else if clinic.business_hours?.some((h) => !h.is_closed)}
	<section aria-labelledby="week-title" class="home-container pt-8 sm:pt-10">
		<h2 id="week-title" class="text-2xl font-bold tracking-tight sm:text-3xl">{t("一週什麼時候有開")}</h2>
		<div class="mt-5 rounded-3xl border bg-card p-3 sm:p-6"><WeekHours businessHours={clinic.business_hours} tone={FACILITY_EVENT_COLORS[clinic.facility_type ?? "healthcare"]} /></div>
	</section>
{/if}
