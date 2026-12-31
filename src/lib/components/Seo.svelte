<script lang="ts" module>
	export const SITE_URL = "https://cross.twinhao.com";
	export const SITE_NAME = "Cross";
	export const SITE_TITLE = "Cross | 線上預約與院所管理平台";
	export const SITE_DESC =
		"線上預約看診、醫美諮詢與療程，查詢院所服務及可預約時段。Cross 協助院所集中管理預約、人員排班與候診叫號。";
	export const EN_KEYWORDS =
		"online booking,clinic appointment,doctor appointment,aesthetic clinic,medical aesthetics,treatment booking,clinic management,staff scheduling,queue management,Taiwan clinics,Cross";
	export const SITE_KEYWORDS =
		"線上預約,線上掛號,看診預約,診所預約,醫美諮詢,療程預約,院所管理,排班管理,台灣診所,Cross";

	/** 分享圖：字串只輸出網址；物件可附 alt / type / 尺寸（對應舊版 opengraph-image 檔的 alt、contentType、size） */
	export type SeoImage =
		| string
		| { url: string; alt?: string; type?: string; width?: number; height?: number };

	export interface SeoProps {
		/** 頁面標題，套用 "%s | Cross" 模板；未給則用全站預設標題 */
		title?: string;
		description?: string;
		/** 站內路徑（如 "/pricing"）或完整網址 */
		canonical: string;
		/**
		 * 頁面專屬分享圖（對應舊版該路由的 opengraph-image 檔），og:image 與 twitter:image 共用。
		 * 未給時：沒覆寫 openGraph 用全站預設分享圖；有覆寫 openGraph 則不輸出分享圖（同舊版）。
		 */
		image?: SeoImage;
		/** 頁面專屬結構化資料（全站 Organization/WebSite 由 root layout 輸出） */
		jsonLd?: unknown;
		noindex?: boolean;
		/** 覆寫全站 keywords（舊版頁面 metadata.keywords，字串原樣輸出） */
		keywords?: string;
		/**
		 * 對應舊版頁面 metadata.openGraph。給了就「整組取代」全站 og（Next 的合併語意）：
		 * 只輸出有給的欄位，全站的 og:image / site_name / locale / type 都不沿用；
		 * title、description 沒給時退回頁面標題、描述；url 可給站內路徑。
		 */
		openGraph?: {
			title?: string;
			description?: string;
			url?: string;
			type?: string;
			siteName?: string;
			locale?: string;
		};
		/** 對應舊版頁面 metadata.twitter：給了就整組取代全站 twitter；card 預設 summary_large_image，title、description 退回 og 的值 */
		twitter?: { card?: string; title?: string; description?: string };
	}
</script>

<script lang="ts">
	import { jsonLdScript } from "#lib/seo/serialize-json-ld.ts";
	import { SITE_SHARE_IMAGE, localizeShareImage } from "#lib/seo/social.ts";
	import { l, locale, localizeHref, t } from "#lib/i18n.ts";

	/**
	 * 每頁可覆寫的 <head> 標籤（對應舊 Next metadata 合併後的輸出）。
	 * 公開頁在 load 回傳 `seo` 並放 <Seo {...data.seo} />；沒有 `seo` 的頁面由 root layout 輸出預設值，
	 * 所以同一頁只會有一組 title / description / keywords / canonical / robots / og / twitter。
	 *
	 * 沒給 openGraph / twitter 時，og、twitter 的 title / description / url 沿用全站值（不是頁面標題），
	 * 與舊版頁面只設 title、description 時相同。
	 */
	let {
		title,
		description,
		canonical,
		image,
		jsonLd,
		noindex = false,
		keywords = SITE_KEYWORDS,
		openGraph,
		twitter,
	}: SeoProps = $props();

	// 英文版：文字經 t() 翻譯、站內網址加 /en，並輸出中英 hreflang
	const en = $derived(locale() === "en");
	const toAbs = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);
	// 本站網址（含完整網址）依語言加 /en；外站網址不變
	const absolute = (url: string) => {
		const path = url.startsWith(SITE_URL) ? url.slice(SITE_URL.length) || "/" : url;
		return /^https?:\/\//.test(path) ? path : toAbs(l(path));
	};
	const sitePath = $derived(canonical.startsWith(SITE_URL) ? canonical.slice(SITE_URL.length) || "/" : canonical);
	const pageTitle = $derived(title ? `${t(title)} | ${SITE_NAME}` : t(SITE_TITLE));
	const pageDesc = $derived(t(description ?? SITE_DESC));

	// og 群組：沒覆寫用全站值；有覆寫只取頁面給的欄位
	const og = $derived(
		openGraph
			? {
					...openGraph,
					title: openGraph.title ? t(openGraph.title) : pageTitle,
					description: openGraph.description ? t(openGraph.description) : pageDesc,
					url: openGraph.url && absolute(openGraph.url),
				}
			: {
					title: t(SITE_TITLE),
					description: t(SITE_DESC),
					url: absolute("/"),
					siteName: SITE_NAME,
					locale: en ? "en_US" : "zh_TW",
					type: "website",
				},
	);
	const tw = $derived({
		card: twitter?.card ?? "summary_large_image",
		title: twitter?.title ? t(twitter.title) : twitter ? og.title : t(SITE_TITLE),
		description: twitter?.description ? t(twitter.description) : twitter ? og.description : t(SITE_DESC),
	});
	// 預設分享圖一律用正式網域的絕對網址（舊版 metadataBase = SITE_URL，preview 與本機也一樣），不隨請求來源變
	const shareImage = $derived(
		typeof image === "string"
			? { url: image }
			: (image ??
					(openGraph
						? undefined
						: {
								url: `${SITE_URL}${SITE_SHARE_IMAGE}`,
								alt: t("Cross — 線上預約與院所管理"),
								type: "image/png",
								width: 1200,
								height: 630,
							})),
	);
	const img = $derived(shareImage && { ...shareImage, url: localizeShareImage(shareImage.url, en), alt: shareImage.alt && t(shareImage.alt) });
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={pageDesc} />
	<meta name="keywords" content={en ? EN_KEYWORDS : keywords} />
	{#if noindex}
		<meta name="robots" content="noindex, nofollow" />
	{:else}
		<meta name="robots" content="index, follow" />
		<meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1" />
	{/if}
	<link rel="canonical" href={absolute(canonical)} />
	{#if !noindex && sitePath.startsWith("/")}
		<link rel="alternate" hreflang="zh-Hant-TW" href={toAbs(localizeHref(sitePath, "zh-TW"))} />
		<link rel="alternate" hreflang="en" href={toAbs(localizeHref(sitePath, "en"))} />
		<link rel="alternate" hreflang="x-default" href={toAbs(localizeHref(sitePath, "zh-TW"))} />
	{/if}
	<meta property="og:title" content={t(og.title)} />
	<meta property="og:description" content={t(og.description)} />
	{#if og.url}<meta property="og:url" content={og.url} />{/if}
	{#if og.siteName}<meta property="og:site_name" content={og.siteName} />{/if}
	{#if og.locale}<meta property="og:locale" content={og.locale} />{/if}
	{#if img}
		<meta property="og:image" content={img.url} />
		{#if img.type}<meta property="og:image:type" content={img.type} />{/if}
		{#if img.width}<meta property="og:image:width" content={String(img.width)} />{/if}
		{#if img.height}<meta property="og:image:height" content={String(img.height)} />{/if}
		{#if img.alt}<meta property="og:image:alt" content={img.alt} />{/if}
	{/if}
	{#if og.type}<meta property="og:type" content={og.type} />{/if}
	<meta name="twitter:card" content={tw.card} />
	<meta name="twitter:title" content={t(tw.title)} />
	<meta name="twitter:description" content={t(tw.description)} />
	{#if img}
		<!-- 舊版 twitter 圖一律沿用 og 圖（Next 自動帶入） -->
		<meta name="twitter:image" content={img.url} />
		{#if img.alt}<meta name="twitter:image:alt" content={img.alt} />{/if}
		{#if img.type}<meta name="twitter:image:type" content={img.type} />{/if}
		{#if img.width}<meta name="twitter:image:width" content={String(img.width)} />{/if}
		{#if img.height}<meta name="twitter:image:height" content={String(img.height)} />{/if}
	{/if}
	{#if jsonLd}
		<!-- serializeJsonLd 會跳脫 <，資料中的 </script> 無法提前結束標籤 -->
		<!-- eslint-disable-next-line svelte/no-at-html-tags -->
		{@html jsonLdScript(jsonLd as object)}
	{/if}
</svelte:head>
