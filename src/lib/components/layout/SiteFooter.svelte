<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
	import { BRAND_ICON } from "#lib/brand.ts";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import { getAuth } from "#lib/auth/auth.svelte.ts";
	import { canAccessAdmin, getAdminHomePath } from "#lib/auth/roles.ts";
	const auth = getAuth();
	const isAdmin = $derived(canAccessAdmin(auth.user));
	import Heart from "@lucide/svelte/icons/heart";

	type FooterLink = {
		label: string;
		href: string;
		external?: boolean;
	};

	const LINK_GROUPS: { title: string; links: FooterLink[] }[] = [
		{
			title: t("預約服務"),
			links: [
				{ label: t("找診所"), href: "/search" },
				{ label: t("各縣市診所"), href: "/area" },
				{ label: t("各科別診所"), href: "/specialty" },
				{ label: t("我的預約"), href: "/member" },
			],
		},
		{
			title: t("醫療院所"),
			links: [
				{ label: t("診所登入"), href: "/admin" },
				{ label: t("院所導入"), href: "/join" },
				{ label: t("方案與定價"), href: "/pricing" },
				{ label: t("申請加入"), href: "/join/apply" },
			],
		},
		{
			title: t("關於 Cross"),
			links: [
				{ label: t("隱私權政策"), href: "/privacy" },
				{ label: t("服務條款"), href: "/terms" },
				{ label: t("退款政策"), href: "/refund" },
				{ label: t("客服與支援"), href: "/support" },
			],
		},
	];

	let { home = true }: { home?: boolean } = $props();

	const year = new Date().getFullYear();
	const linkClass = $derived(
		`group inline-flex min-h-8 items-center gap-1 transition-colors ${home ? "text-blue-100/75 hover:text-white" : "text-muted-foreground hover:text-primary"}`,
	);
</script>

<footer
	class={`relative overflow-hidden border-t ${home ? "border-transparent bg-[#102647] text-white" : "border-border bg-white dark:bg-card"}`}
>
	<!-- 頂部品牌色漸層細線，呼應 Cross 視覺語言 -->
	<div
		class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
	></div>

	<div class={`${home ? "home-container" : "container mx-auto px-4"} py-14`}>
		<div class="grid gap-10 lg:grid-cols-[1.4fr_2fr] lg:gap-16">
			<!-- 品牌欄 -->
			<div class="space-y-5">
				<a href={l("/")} class="inline-flex items-center gap-2.5">
					<img
						src={BRAND_ICON}
						alt="Cross"
						width="36"
						height="36"
						loading="lazy"
						class="h-9 w-9 rounded-lg"
					/>
					<span
						class={`font-semibold tracking-tight ${home ? "text-3xl text-white" : "text-lg text-foreground"}`}
					>
						Cross
					</span>
				</a>
				<p
					class={`max-w-xs text-sm leading-7 ${home ? "text-blue-100/75" : "text-muted-foreground"}`}
				>
					{t("從線上預約到院所日常管理，讓每一次安排更清楚，把時間留給照顧。")}
				</p>
			</div>

			<!-- 連結欄 -->
			<nav aria-label={t("頁尾導覽")} class="grid grid-cols-2 gap-8 sm:grid-cols-3">
				{#each LINK_GROUPS as group (group.title)}
					<div class="space-y-3.5">
						<h4
							class={`text-xs font-semibold uppercase tracking-wider ${home ? "text-white" : "text-foreground"}`}
						>
							{t(group.title)}
						</h4>
						<ul class="space-y-2.5 text-sm">
							{#each group.links as link (link.label)}
								<li>
									{#if link.external}
										<a href={l(link.href)} target="_blank" rel="noopener noreferrer" class={linkClass}>
											{t(link.label)}
											<ArrowUpRight
												class="h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0"
											/>
										</a>
									{:else}
										<a href={l(link.href === "/member" && isAdmin ? getAdminHomePath(auth.user) : link.href)} class={linkClass}>
											{link.href === "/member" && isAdmin ? t("管理後台") : link.href === "/search" ? t("找院所與服務") : link.label}
										</a>
									{/if}
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</nav>
		</div>

		<!-- 底部列 -->
		<div
			class={`mt-12 flex flex-col items-center gap-3 border-t pt-6 sm:flex-row sm:justify-between ${home ? "border-white/15" : "border-border"}`}
		>
			<p class={`text-xs ${home ? "text-blue-100/65" : "text-muted-foreground"}`}>
				&copy; {year} Cross Healthcare by Twinhao. All rights reserved.
			</p>
			<p
				class={`inline-flex items-center gap-1.5 text-xs ${home ? "text-blue-100/65" : "text-muted-foreground"}`}
			>
				Made with
				<Heart class="h-3.5 w-3.5 fill-primary/80 text-primary" />
				in Taiwan
			</p>
		</div>
	</div>
</footer>
