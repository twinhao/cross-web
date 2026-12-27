<script lang="ts">
	import { intl, l, t } from "#lib/i18n.ts";
  import MemberLoading from "#lib/components/member/MemberLoading.svelte";
	import CalendarDays from "@lucide/svelte/icons/calendar-days";
	import ChevronRight from "@lucide/svelte/icons/chevron-right";
	import { untrack } from "svelte";
	import { memberAppointmentApi, type MemberAppointment } from "#lib/api/member-appointment.ts";
	import { requireMember } from "#lib/auth/auth.svelte.ts";

	import { statusEvent } from "#lib/components/admin/workspace/status-tone.ts";
	import { Button } from "#lib/components/ui/button/index.js";
	import { Card } from "#lib/components/ui/card/index.js";
	import { Skeleton } from "#lib/components/ui/skeleton/index.js";
	import { Tabs, TabsContent, TabsList, TabsTrigger } from "#lib/components/ui/tabs/index.js";
	import { APPOINTMENT_STATUS_LABELS, QUEUE_ACTIVE_STATUSES, taipeiToday } from "#lib/constants/appointment.ts";
	import {
		formatMonthDay,
		formatTime,
		formatWeekday,
		groupMemberAppointments,
	} from "#lib/member/appointments.ts";

	// 移植自舊版 app/member/page.tsx
	// 守衛：未登入導向登入頁，後台帳號（管理員 / 院所）導回後台，不渲染民眾端內容
	const guard = requireMember(() => "/member");

	let appointments = $state.raw<MemberAppointment[]>([]);
	let isLoading = $state(true);

	let appointmentsError = $state("");
	let appointmentsLoaded = $state(false);
	let updatedAt = $state("");
	let requestVersion = 0;
	async function fetchData() {
		const version = ++requestVersion;
		isLoading = true;
		try {
			const result = await memberAppointmentApi.list();
			if (version !== requestVersion) return;
			appointments = result;
			appointmentsLoaded = true;
			appointmentsError = "";
			updatedAt = new Intl.DateTimeFormat(intl(), { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit" }).format(new Date());
		} catch {
			if (version === requestVersion) appointmentsError = t("暫時無法取得預約紀錄，請重試確認。");
		} finally {
			if (version === requestVersion) isLoading = false;
		}
	}

	$effect(() => {
		if (!guard.ready) return;
		untrack(fetchData);
		return () => { requestVersion++; };
	});

	const groups = $derived(groupMemberAppointments(appointments));
	// 下一筆：今天以後最早的一筆，放大顯示（過去未更新狀態的紀錄不算）
	const nextId = $derived.by(() => {
		const when = (a: MemberAppointment) => a.appointment_date + a.appointment_time;
		const upcoming = groups.confirmed.filter((a) => a.appointment_date >= taipeiToday());
		return upcoming.sort((a, b) => when(a).localeCompare(when(b)))[0]?.id;
	});

</script>

{#snippet emptyState(text: string, showCta: boolean)}
	<Card class="flex flex-col items-center gap-3 p-10 text-center">
		<span class="text-muted-foreground"><CalendarDays class="size-10" /></span>
		<p class="text-sm text-muted-foreground">{text}</p>
		{#if showCta}<Button href={l("/search")} size="sm">{t("立即預約")}</Button>{/if}
	</Card>
{/snippet}

<!-- 一筆預約＝行事曆上的一格：左邊日期，右邊時段（顏色即狀態） -->
{#snippet appointmentCard(appt: MemberAppointment, next: boolean)}
	{@const active = QUEUE_ACTIVE_STATUSES.includes(appt.status)}
	<li class="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-3 border-t border-border py-2 sm:grid-cols-[6rem_minmax(0,1fr)]">
		<div class={["pt-4 tabular-nums", !active && "text-muted-foreground"]}>
			<p class="text-xl leading-7 font-bold sm:text-2xl">{formatMonthDay(appt.appointment_date)}</p>
			<p class="text-xs sm:text-sm">{formatWeekday(appt.appointment_date)}</p>
		</div>
		<a
			href={l(`/member/appointments/${appt.id}`)}
			class={[
				"group flex min-w-0 items-center gap-3 rounded-2xl py-4 pr-3 pl-5 transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:pr-5 sm:pl-6",
				next && "sm:py-7",
				// 結束的紀錄退成白底，顏色留給還要去的
				active ? statusEvent(appt.status) : "bg-card ring-1 ring-border",
			]}
		>
			<div class="min-w-0 flex-1">
				<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
					<span class={["font-bold tabular-nums", next ? "text-3xl leading-10" : "text-lg"]}>{formatTime(appt.appointment_time)}</span>
					<span class="text-sm font-semibold">{t(APPOINTMENT_STATUS_LABELS[appt.status])}</span>
				</div>
				<p class={["mt-0.5 font-semibold break-words", next && "text-lg"]}>{appt.facility_name}</p>
				{#if appt.staff_name}<p class="mt-0.5 text-sm">{appt.staff_name}</p>{/if}
				<p class="mt-1 text-xs opacity-80">{t("預約編號 {0}", [appt.booking_number])}</p>
			</div>
			{#if next && appt.queue_number != null}
				<div class="shrink-0 text-center"><p class="text-xs">{t("您的號碼")}</p><p class="text-4xl leading-tight font-bold tabular-nums">{appt.queue_number}</p></div>
			{/if}
			<ChevronRight class="size-5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
		</a>
	</li>
{/snippet}

<!-- 依分頁渲染一組預約卡片，空時顯示空狀態 -->
{#snippet appointmentGroup(items: MemberAppointment[], emptyText: string, showEmptyCta = false, highlight = false)}
	{#if items.length === 0}
		{@render emptyState(emptyText, showEmptyCta)}
	{:else}
		<ul class="border-b border-border">
			{#each items as appt, i (`${appt.id}-${i}`)}
				{@render appointmentCard(appt, highlight && appt.id === nextId)}
			{/each}
		</ul>
	{/if}
{/snippet}

{#snippet appointmentSkeleton()}
	<div class="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-3 border-t border-border py-2 sm:grid-cols-[6rem_minmax(0,1fr)]">
		<Skeleton class="mt-4 h-10 w-12" />
		<Skeleton class="h-28 rounded-2xl" />
	</div>
{/snippet}

{#snippet tabCount(count: number)}
	{#if count > 0}<span class="ml-1 hidden text-xs opacity-70 sm:inline">({count})</span>{/if}
{/snippet}

{#if !guard.ready}
	<MemberLoading title={t("我的預約")} variant="list" />
{:else}
	<div class="min-h-[60vh] bg-background pb-12">
		<div class="mx-auto w-full max-w-5xl px-4 sm:px-6 space-y-5 py-8 sm:py-12">
			<!-- 預約紀錄 -->
			<div>
				<div class="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 class="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{t("我的預約")}</h1><p class="mt-2 text-base text-muted-foreground">{t("查看預約時間、狀態與到訪資訊。")}</p></div><Button href={l("/search")} size="lg" class="min-h-11">{t("預約服務")}</Button></div>
                {#if appointmentsError}<div role="alert" class="mb-4 space-y-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-4"><p>{appointmentsError}</p>{#if appointmentsLoaded}<p class="text-sm text-muted-foreground">{t("以下保留上次資料，最後更新 {0}（臺北時間）。", [updatedAt])}</p>{/if}<Button variant="outline" disabled={isLoading} onclick={fetchData}>{t("重新載入預約")}</Button></div>{/if}

				{#if isLoading}
					<div class="space-y-3">
						{@render appointmentSkeleton()}
						{@render appointmentSkeleton()}
					</div>
				{:else if appointmentsLoaded}
					<Tabs value="confirmed">
						<TabsList class="grid h-auto! w-full grid-cols-4 *:min-h-11 *:px-0.5 max-sm:*:text-[13px] max-[359px]:*:text-xs">
							<TabsTrigger value="all">{t("全部")}{@render tabCount(groups.all.length)}</TabsTrigger>
							<TabsTrigger value="confirmed">{t("已預約")}{@render tabCount(groups.confirmed.length)}</TabsTrigger>
							<TabsTrigger value="completed">{t("已完成")}{@render tabCount(groups.completed.length)}</TabsTrigger>
							<TabsTrigger value="cancelled">{t("已取消")}{@render tabCount(groups.cancelled.length)}</TabsTrigger>
						</TabsList>

						<TabsContent value="all" class="mt-4">
							{@render appointmentGroup(groups.all, t("尚無預約紀錄"), true)}
						</TabsContent>
						<TabsContent value="confirmed" class="mt-4">
							{@render appointmentGroup(groups.confirmed, t("目前沒有即將到來的預約"), true, true)}
						</TabsContent>
						<TabsContent value="completed" class="mt-4">
							{@render appointmentGroup(groups.completed, t("尚無已完成的預約"))}
						</TabsContent>
						<TabsContent value="cancelled" class="mt-4">
							{@render appointmentGroup(groups.cancelled, t("尚無已取消的預約"))}
						</TabsContent>
					</Tabs>
				{/if}
			</div>

		</div>

	</div>
{/if}
