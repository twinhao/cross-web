<script lang="ts" module>
	import type { MemberRole } from "#lib/types/clinic.ts";

	const ROLE_GROUPS: { key: "all" | MemberRole; label: string; roles: MemberRole[] }[] = [
		{ key: "all", label: "全部", roles: [] },
		{ key: "doctor", label: "醫師", roles: ["doctor", "therapist"] },
		{ key: "nurse", label: "護理", roles: ["nurse"] },
		{ key: "beautician", label: "美容", roles: ["beautician"] },
		{ key: "admin", label: "行政", roles: ["receptionist", "admin"] },
	];
</script>

<script lang="ts">
	import { t } from "#lib/i18n.ts";
	import User from "@lucide/svelte/icons/user";
	import Users from "@lucide/svelte/icons/users";
	import { MEMBER_ROLES } from "#lib/constants/clinic-constants.ts";
	import type { ClinicDoctorDetail, Member } from "#lib/types/clinic.ts";
	import { cn } from "#lib/utils.ts";
	import DoctorDetailDialog from "./DoctorDetailDialog.svelte";
	import SectionCard from "./SectionCard.svelte";

	let {
		members,
		details,
		class: className,
	}: {
		members: Member[];
		details?: ClinicDoctorDetail[];
		class?: string;
	} = $props();

	let activeTab = $state<string>("all");
	let selected = $state<Member | null>(null);
	let dialogOpen = $state(false);

	// id → 完整詳情（學歷/經歷/科別…），點擊卡片時帶入
	const detailMap = $derived(new Map((details ?? []).map((d) => [d.id, d] as const)));

	function openDetail(member: Member) {
		selected = member;
		dialogOpen = true;
	}

	const availableTabs = $derived(
		ROLE_GROUPS.filter((group) => {
			if (group.key === "all") return true;
			return members.some((m) => group.roles.includes(m.role));
		}),
	);

	const filteredMembers = $derived.by(() => {
		if (activeTab === "all") return members;
		const group = ROLE_GROUPS.find((g) => g.key === activeTab);
		if (!group) return members;
		return members.filter((m) => group.roles.includes(m.role));
	});
</script>

{#if members.length > 0}
	<SectionCard icon={Users} title={t("團隊成員")} class={className}>
		{#snippet action()}
			<span class="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
				{t("{0} 人", [members.length])}
			</span>
		{/snippet}
		<p class="mb-5 text-sm leading-7 text-muted-foreground">{t("認識服務團隊，點選成員查看完整介紹。")}</p>

		{#if availableTabs.length > 2}
			<div class="mb-4 flex flex-wrap gap-1.5">
				{#each availableTabs as tab (tab.key)}
					{@const isActive = activeTab === tab.key}
					<button
						type="button"
						onclick={() => (activeTab = tab.key)}
						aria-pressed={isActive}
						class={cn(
							"rounded-full px-3.5 py-1.5 text-xs font-medium transition-all",
							isActive
								? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
								: "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground",
						)}
					>
						{t(tab.label)}
					</button>
				{/each}
			</div>
		{/if}

		<div class="grid gap-3 sm:grid-cols-2">
			<!-- 後端資料可能有重複 id：以索引為 key（同舊版 React 只警告、照樣渲染） -->
			{#each filteredMembers as member, i (i)}
				{@const detail = detailMap.get(member.id)}
				{@const avatar = member.avatar || detail?.avatar}
				{@const specialties = member.specialties?.length ? member.specialties : detail?.specialties}
				<button
					type="button"
					onclick={() => openDetail(member)}
					aria-label={t("查看 {0} 詳細資料", [member.name])}
					class="flex min-w-0 cursor-pointer items-start gap-4 rounded-2xl border border-border/70 bg-background/50 p-5 text-left transition-colors hover:border-primary/40 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
				>
					<div class="relative size-14 shrink-0 overflow-hidden rounded-2xl ring-1 ring-border">
						{#if avatar}
							<img src={avatar} alt={member.name} loading="lazy" class="size-full object-cover" />
						{:else}
							<div
								class="flex size-full items-center justify-center bg-gradient-to-br from-primary/15 to-sky-200/50"
							>
								<User class="size-7 text-primary" />
							</div>
						{/if}
					</div>
					<div class="min-w-0 flex-1">
					<p class="break-words text-base font-semibold text-foreground">
						{member.name}
					</p>
					<p class="mt-1 text-xs text-primary">
						{t(member.title || MEMBER_ROLES[member.role])}
					</p>
					{#if specialties?.length}
						<p class="mt-3 text-sm leading-6 text-muted-foreground">
							{specialties.slice(0, 3).join(t("、"))}
						</p>
					{/if}
					<span class="mt-3 inline-block text-xs font-medium text-primary">{t("查看介紹 →")}</span>
					</div>
				</button>
			{/each}
		</div>

		<DoctorDetailDialog
			bind:open={dialogOpen}
			member={selected}
			detail={selected ? detailMap.get(selected.id) : undefined}
		/>
	</SectionCard>
{/if}
