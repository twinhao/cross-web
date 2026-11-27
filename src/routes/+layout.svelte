<script lang="ts">
	import "../app.css";
	import { onDestroy } from "svelte";
	import { ModeWatcher } from "mode-watcher";
	import { browser } from "$app/env";
	import { beforeNavigate, afterNavigate } from "$app/navigation";
	import { page } from "$app/state";
	import { NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } from "$app/env/public";
	import { setAuth } from "#lib/auth/auth.svelte.ts";
	import SessionExpiredDialog from "#lib/components/auth/SessionExpiredDialog.svelte";
	import NavigationSkeleton from "#lib/components/loading/NavigationSkeleton.svelte";
	import Seo, { SITE_NAME, SITE_URL } from "#lib/components/Seo.svelte";
	import { resetFavoritesOnUserChange } from "#lib/hooks/favorites.svelte.ts";
	import { createSmoothScrollPause } from "#lib/navigation/smooth-scroll.ts";
	import { jsonLdScript } from "#lib/seo/serialize-json-ld.ts";
	import { BRAND_ICON, BRAND_FAVICON, BRAND_APPLE_ICON } from "#lib/brand.ts";
	import { localeOf, setLocale } from "#lib/i18n.ts";

	let { children } = $props();

	// 每次渲染先設定語言，讓純 .ts 模組的 tc() 取得目前語言
	$effect(() => {
		document.documentElement.lang = lang === "en" ? "en" : "zh-Hant-TW";
	});
	// 伺服器渲染不會讀 {#key} 的值，所以初始化時先設定一次（每個請求的渲染都會執行）
	setLocale(localeOf(page.url.pathname));
	const lang = $derived.by(() => {
		const next = localeOf(page.url.pathname);
		setLocale(next);
		return next;
	});

	const auth = setAuth();
	// 示範頁使用獨立 context；不讀取或改動真實帳號，離開後才初始化真實登入狀態。
	let authStarted = false;
	let cleanupAuth: (() => void) | undefined;
	afterNavigate(() => {
		if (!authStarted && !/^(\/en)?\/demo\/?$/.test(page.url.pathname)) {
			authStarted = true;
			cleanupAuth = auth.init();
		}
	});
	onDestroy(() => cleanupAuth?.());

	// 使用者身分變動（登入 / 登出 / 換帳號）即重置模組級收藏快取，
	// 避免上一位使用者的收藏狀態殘留到下一位（跨帳號資料外洩）。對應舊版 AuthProvider 的 useEffect [user?.id]。
	resetFavoritesOnUserChange(() => auth.user?.id);

	// 對應舊版 <html data-scroll-behavior="smooth">：除了同 path + search 的純 hash 導航外，換頁期間暫停 CSS 平滑捲動，
	// 新頁面直接回到頂端，不會從上一頁的位置慢慢滑上去；navigation.complete settle 時還原（含被取消或中止），
	// 從 bfcache 還原（pageshow persisted）時重置。SSR 期間沒有 window，不註冊 pageshow（beforeNavigate 也只在瀏覽器端觸發）。
	beforeNavigate(createSmoothScrollPause(() => document.documentElement, browser ? window : undefined));

	// 全站結構化資料：Organization + WebSite（@id 互相連結）
	const SITE_JSONLD = {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Organization",
				"@id": `${SITE_URL}/#organization`,
				name: SITE_NAME,
				url: SITE_URL,
			},
			{
				"@type": "WebSite",
				"@id": `${SITE_URL}/#website`,
				name: SITE_NAME,
				url: SITE_URL,
				inLanguage: "zh-Hant-TW",
				publisher: { "@id": `${SITE_URL}/#organization` },
			},
		],
	};
</script>

<svelte:head>
	<meta name="application-name" content={SITE_NAME} />
	<!-- keywords 由 Seo 輸出（頁面可覆寫，預設為全站值） -->
	<!-- 在 Vercel 設環境變數 NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION 後自動填入 GSC 驗證碼 -->
	{#if NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION}
		<meta name="google-site-verification" content={NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION} />
	{/if}
	<link rel="icon" href={BRAND_FAVICON} sizes="16x16 32x32 48x48 64x64" type="image/x-icon" />
	<link rel="icon" href={BRAND_ICON} sizes="512x512" type="image/png" />
	<link rel="apple-touch-icon" href={BRAND_APPLE_ICON} sizes="180x180" type="image/png" />
	<!-- 頁面 load 丟出的錯誤（如找不到院所的 404）不輸出：舊版 notFound() 回應的伺服器 HTML 沒有這段；
	     找不到路由（route.id 為 null）的 404 舊版有輸出，照舊 -->
	{#if !page.error || page.route.id === null}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html jsonLdScript(SITE_JSONLD)}
	{/if}
</svelte:head>

<!-- 主題：亮 / 暗 / 跟隨系統，以 <html class="dark"> 套用；首屏初始化腳本在 app.html，這裡不重複注入 -->
<ModeWatcher modeStorageKey="theme" defaultMode="system" disableTransitions disableHeadScriptInjection />


<!-- 語言依網址（/en 為英文）。換語言時整個頁面重建，元件初始化時取的文字也會更新 -->
{#key lang}
	<!-- 頁面沒有提供 seo（例如需登入的頁面）時輸出全站預設 metadata -->
	{#if !page.data.seo && !page.error}
		<Seo canonical="/" />
	{/if}
	<NavigationSkeleton>{@render children()}</NavigationSkeleton>
{/key}

<SessionExpiredDialog open={auth.showSessionExpiredDialog} onConfirm={auth.confirmSessionExpired} />
