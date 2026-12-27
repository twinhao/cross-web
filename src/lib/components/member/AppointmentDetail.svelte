<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
  import ContentSkeleton from "#lib/components/loading/ContentSkeleton.svelte";
  import MemberLoading from "#lib/components/member/MemberLoading.svelte";
	import ArrowLeft from "@lucide/svelte/icons/arrow-left";
	import CalendarDays from "@lucide/svelte/icons/calendar-days";
	import CheckCircle2 from "@lucide/svelte/icons/circle-check";
	import Clock from "@lucide/svelte/icons/clock";
	import Hash from "@lucide/svelte/icons/hash";
	import MapPin from "@lucide/svelte/icons/map-pin";
	import Stethoscope from "@lucide/svelte/icons/stethoscope";
	import Ticket from "@lucide/svelte/icons/ticket";
	import XCircle from "@lucide/svelte/icons/circle-x";
	import { untrack, type Component } from "svelte";
	import {
		memberAppointmentApi,
		type MemberAppointment,
		type MemberQueueStatus,
	} from "#lib/api/member-appointment.ts";
	import { requireMember } from "#lib/auth/auth.svelte.ts";
	import QueueProgressCard from "#lib/components/member/QueueProgressCard.svelte";
	import {
		AlertDialog,
		AlertDialogAction,
		AlertDialogCancel,
		AlertDialogContent,
		AlertDialogDescription,
		AlertDialogFooter,
		AlertDialogHeader,
		AlertDialogTitle,
	} from "#lib/components/ui/alert-dialog/index.js";
	import { statusEvent } from "#lib/components/admin/workspace/status-tone.ts";
	import { Button } from "#lib/components/ui/button/index.js";
	import { Card } from "#lib/components/ui/card/index.js";
	import { APPOINTMENT_STATUS_LABELS, QUEUE_ACTIVE_STATUSES } from "#lib/constants/appointment.ts";
	import { pollOnVisible } from "#lib/hooks/poll-on-visible.svelte.ts";
	import {
		applyQueueStatus,
		formatFullDate,
		formatMonthDay,
		formatTime,
		formatWeekday,
		queueFlags,
	} from "#lib/member/appointments.ts";

	// 移植自舊版 app/member/appointments/[id]/page.tsx（路由頁以 {#key id} 掛載，換 id 時整頁重建，同 Next）
	let { id }: { id: string } = $props();

	const guard = requireMember(() => `/member/appointments/${id}`);

	let appt = $state.raw<MemberAppointment | null>(null);
	let isLoading = $state(true);
	let notFound = $state(false);

	// 叫號進度（院所方案不足時 enabled=false → 隱藏進度卡）
	let queueStatus = $state.raw<MemberQueueStatus | null>(null);

	let cancelOpen = $state(false);
	let isCancelling = $state(false);
	let cancelError = $state<string | null>(null);

	async function fetchAppt() {
		isLoading = true;
		try {
			// 帶最大回溯天數（365），避免超過預設 90 天的舊預約查不到詳情
			const list = await memberAppointmentApi.list(undefined, 365);
			const found = list.find((a) => a.id === id) ?? null;
			appt = found;
			notFound = found === null;
		} catch (err) {
			console.error("Failed to load appointment:", err);
			notFound = true;
		} finally {
			isLoading = false;
		}
	}

	$effect(() => {
		if (!guard.ready) return;
		untrack(fetchAppt);
	});

	// 拉取叫號進度，並把較新的狀態（已報到 / 看診中…）回寫到預約本體，hero 即時更新
	const fetchQueueStatus = async () => {
		try {
			const qs = await memberAppointmentApi.getQueueStatus(id);
			queueStatus = qs;
			appt = applyQueueStatus(appt, qs);
		} catch {
			// 進度查詢非關鍵資訊，失敗安靜略過（卡片維持上次狀態或不顯示）
		}
	};

	// 進行中的預約載入後先抓一次進度（狀態改變時再抓，同舊版 useEffect [apptStatus]）
	const apptStatus = $derived(appt?.status ?? null);
	$effect(() => {
		if (!apptStatus || !QUEUE_ACTIVE_STATUSES.includes(apptStatus)) return;
		untrack(() => void fetchQueueStatus());
	});

	const flags = $derived(queueFlags(appt, queueStatus));

	// 15 秒輪詢（頁籤可見才打；切回可見立即更新；離開頁面清掉 timer）
	pollOnVisible(() => void fetchQueueStatus(), 15_000, () => flags.shouldPollQueue);

	const handleCancel = async () => {
		if (!appt) return;
		const target = appt;
		isCancelling = true;
		cancelError = null;
		try {
			await memberAppointmentApi.cancel(target.id);
			appt = { ...target, status: "cancelled" };
			cancelOpen = false;
		} catch (err) {
			cancelError = err instanceof Error ? err.message : t("取消失敗，請稍後再試");
		} finally {
			isCancelling = false;
		}
	};
</script>

{#snippet infoRow(Icon: Component<{ class?: string }>, label: string, value: string)}
	<div class="flex items-center gap-3 px-5 py-3.5">
		<span class="text-muted-foreground"><Icon class="size-4" /></span>
		<span class="w-20 shrink-0 text-sm text-muted-foreground">{label}</span>
		<span class="min-w-0 flex-1 text-right text-sm font-medium text-foreground">{value}</span>
	</div>
{/snippet}

{#if !guard.ready}
	<MemberLoading title={t("預約詳情")} variant="appointment" />
{:else}
	<div class="min-h-[60vh] bg-background pb-12">
		<div class="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:px-6 sm:py-10">
			<div>
				<a href={l("/member")} class="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
					<ArrowLeft class="size-4" aria-hidden="true" />{t("返回我的預約")}
				</a>
				<h1 class="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{t("預約詳情")}</h1>
			</div>
			{#if isLoading}
				<ContentSkeleton variant="appointment" label={t("正在載入預約詳情…")} />
			{:else if notFound || !appt}
				<Card class="flex flex-col items-center gap-3 p-12 text-center shadow-none ring-0">
					<XCircle class="size-10 text-muted-foreground" />
					<p class="text-sm text-muted-foreground">{t("找不到這筆預約")}</p>
					<Button href={l("/member")} class="min-h-11">{t("返回我的預約")}</Button>
				</Card>
			{:else}
				<!-- 這筆預約在行事曆上的那一格，顏色即狀態 -->
				<div class={["flex gap-4 rounded-3xl py-6 pr-5 pl-6 sm:gap-8 sm:py-8 sm:pr-8 sm:pl-9", statusEvent(appt.status)]}>
					<div class="shrink-0 tabular-nums">
						<p class="text-3xl leading-tight font-bold sm:text-5xl sm:leading-tight">{formatMonthDay(appt.appointment_date)}</p>
						<p class="text-sm font-medium">{formatWeekday(appt.appointment_date)}</p>
					</div>
					<div class="min-w-0">
						<p class="flex flex-wrap items-center gap-x-3 text-3xl leading-tight font-bold tabular-nums sm:text-5xl sm:leading-tight">
							{formatTime(appt.appointment_time)}<span class="text-base font-semibold">{t(APPOINTMENT_STATUS_LABELS[appt.status])}</span>
						</p>
						<h2 class="mt-1 text-lg font-semibold break-words sm:text-xl">{appt.facility_name}</h2>
					</div>
				</div>

				<!-- 叫號進度（今日且進行中、院所有開通叫號功能才顯示） -->
				{#if flags.showQueueCard && queueStatus}
					<QueueProgressCard status={queueStatus} />
				{/if}

				<!-- 詳細資訊 -->
				<Card class="gap-0 divide-y divide-border p-0 shadow-none ring-0">
					{@render infoRow(Hash, t("預約編號"), appt.booking_number)}
					{#if (appt.queue_number ?? queueStatus?.queue_number) != null}
						{@render infoRow(Ticket, t("您的看診號"), t("{0} 號", [appt.queue_number ?? queueStatus?.queue_number]))}
					{/if}
					{@render infoRow(MapPin, t("診所"), appt.facility_name)}
					{@render infoRow(CalendarDays, t("預約日期"), formatFullDate(appt.appointment_date))}
					{@render infoRow(Clock, t("預約時間"), formatTime(appt.appointment_time))}
					{@render infoRow(Stethoscope, t("醫師"), appt.staff_name ?? t("未指定"))}
					{@render infoRow(CheckCircle2, t("狀態"), t(APPOINTMENT_STATUS_LABELS[appt.status]))}
				</Card>

				<!-- 取消預約（僅 confirmed） -->
				{#if appt.status === "confirmed"}
					<div class="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
						<p class="text-sm text-muted-foreground">{t("如需更改時間，請先取消此預約再重新預約。")}</p>
						<Button
							variant="destructive"
							class="min-h-11"
							onclick={() => {
								cancelError = null;
								cancelOpen = true;
							}}
						>
							<XCircle class="mr-1.5 size-4" />
							{t("取消預約")}
						</Button>
					</div>
				{/if}
			{/if}
		</div>

		<!-- 取消確認（Bits 的 Action 不會自動關閉，成功後才由 handleCancel 關閉；同舊版 preventDefault） -->
		<AlertDialog bind:open={cancelOpen}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>{t("確認取消預約")}</AlertDialogTitle>
					<AlertDialogDescription>
						{t("取消後此時段將釋出，若仍需就診請重新預約。確定要取消嗎？")}
					</AlertDialogDescription>
				</AlertDialogHeader>
				{#if cancelError}
					<div class="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive ring-1 ring-destructive/20">
						{cancelError}
					</div>
				{/if}
				<AlertDialogFooter class="gap-2 sm:gap-3">
					<AlertDialogCancel disabled={isCancelling}>{t("先不要")}</AlertDialogCancel>
					<AlertDialogAction
						type="button"
						onclick={(e) => {
							e.preventDefault();
							handleCancel();
						}}
						disabled={isCancelling}
						class="bg-destructive text-white hover:bg-destructive/90"
					>
						{isCancelling ? t("取消中...") : t("確認取消")}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	</div>
{/if}
