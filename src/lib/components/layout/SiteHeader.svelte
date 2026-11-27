<script lang="ts">
	import { delocalize, l, locale, t } from "#lib/i18n.ts";
	import { Button } from "#lib/components/ui/button/index.js";
	import ThemeToggle from "#lib/components/ThemeToggle.svelte";
	import AuthButton from "./AuthButton.svelte";
	import ClinicEntry from "./ClinicEntry.svelte";
	import { getAuth } from "#lib/auth/auth.svelte.ts";
	import { page } from "$app/state";
	import { canAccessAdmin } from "#lib/auth/roles.ts";
	import { isAppointmentPage } from "#lib/member/navigation.ts";
	import { BRAND_ICON } from "#lib/brand.ts";
	import LanguageSwitch from "./LanguageSwitch.svelte";

	// path：換頁骨架以目標網址呈現選取狀態，預設為目前網址
	let { home = false, compact = false, path }: { home?: boolean; compact?: boolean; path?: string } = $props();
	const pathname = $derived(delocalize(path ?? page.url.pathname));
	const auth = getAuth();
	const isAdmin = $derived(canAccessAdmin(auth.user));
</script>

<header class="glass-bar sticky top-0 z-50 border-b border-border/70">
	<div
		class="home-container @container flex h-16 flex-nowrap items-center justify-between gap-2 sm:h-20"
	>
		<a href={l("/")} class="flex shrink-0 items-center gap-2.5" aria-label={t("Cross 首頁")}>
			<img src={BRAND_ICON} alt="" width="32" height="32" class="size-8 rounded-lg" />
			<!-- 英文導覽字較長，窄螢幕先收起品牌字，避免頁首橫向溢出 -->
			<span class={isAdmin || locale() === "en" ? "hidden text-lg font-semibold tracking-tight @min-[28rem]:inline" : "hidden text-lg font-semibold tracking-tight @min-[20rem]:inline"}>Cross</span>
		</a>
		<nav aria-label={t("主要導覽")} class="flex items-center gap-1 sm:gap-2">
			{#if !compact}
			<Button
				href={l(`${home ? "" : "/"}#how-it-works`)}
				variant="ghost"
				size="sm"
				class="hidden lg:inline-flex"
			>
				{t("如何預約")}
			</Button>
			<Button href={l("/search")} aria-label={t("線上預約")} size="sm" class={isAdmin ? "min-h-11 @max-[18rem]:hidden" : "min-h-11"}><span class="@max-[18rem]:hidden">{t("線上預約")}</span><span class="hidden @max-[18rem]:inline">{t("找院所")}</span></Button>
			{#if !auth.isLoading && !isAdmin}
				<Button href={l("/member")} aria-label={t("我的預約")} aria-current={isAppointmentPage(pathname) ? "page" : undefined} variant={isAppointmentPage(pathname) ? "secondary" : "ghost"} size="sm" class="min-h-11"><span class="@max-[18rem]:hidden">{t("我的預約")}</span><span class="hidden @max-[18rem]:inline">{t("預約")}</span></Button>
			{/if}
			{#if !isAdmin}<span class={auth.isAuthenticated ? "hidden md:inline-flex" : "inline-flex"}><ClinicEntry /></span>{/if}
			{/if}
			<LanguageSwitch class="hidden sm:inline-flex" />
			<span class={isAdmin ? "inline-flex" : "hidden md:inline-flex"}>
				<ThemeToggle class={home || isAdmin ? "size-11" : undefined} />
			</span>
			<span class={compact ? (auth.isAuthenticated ? "inline-flex" : "hidden") : (auth.isAuthenticated ? "inline-flex" : "hidden md:inline-flex")}>
				<AuthButton next={compact ? pathname : undefined} {path}/>
			</span>
		</nav>
	</div>
</header>
