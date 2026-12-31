<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
	import Seo from "#lib/components/Seo.svelte";
	import LandingClinicGrid from "#lib/components/seo/LandingClinicGrid.svelte";
	import { bookableCount } from "#lib/seo/landing-data.ts";

	// 移植自舊 Next 的 app/area/[city]/page.tsx。
	// 行內元素與文字彼此緊貼書寫：舊版 JSX 換行不產生空白，Svelte 換行會變成一個空格。
	let { data } = $props();
	const bookable = $derived(bookableCount(data.clinics));
</script>

<!-- metadata 與 JSON-LD 由 Seo 放進 <head>；舊版 JSON-LD 在 body，爬蟲讀到的內容相同 -->
<Seo {...data.seo} />

<div class="home-container py-10 sm:py-14">
	<!-- 麵包屑 -->
	<nav class="mb-4 text-sm text-muted-foreground" aria-label={t("麵包屑")}>
		<a href={l("/")} class="hover:text-primary">{t("首頁")}</a><span class="mx-1.5">/</span><a
			href={l("/area")}
			class="hover:text-primary">{t("地區")}</a
		><span class="mx-1.5">/</span><span class="text-foreground">{t(data.city)}</span>
	</nav>

	<header class="mb-8 rounded-3xl bg-[#eff4fa] p-6 dark:bg-[#142238] sm:p-10">
		<h1 class="text-3xl font-semibold leading-snug tracking-tight text-foreground sm:text-4xl">{t("{0}診所推薦", [data.city])}</h1>
		<p class="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
			{t("{0}共有", [data.city])} <strong class="text-foreground">{data.clinics.length}</strong> {t("家診所，可查看各科別的門診時間、醫師團隊與服務項目。")}{#if bookable}{t("其中 {0} 家可線上預約。", [bookable])}{/if}
		</p>
	</header>

	<!-- 此地區科別快捷（內部連結到科別落地頁） -->
	{#if data.cityCategories.length > 0}
		<div class="mb-8 flex flex-wrap gap-2">
			{#each data.cityCategories as c (c.code)}
				<a
					href={l(`/specialty/${encodeURIComponent(c.code)}`)}
					class="rounded-full bg-secondary/70 px-3 py-1.5 text-sm text-foreground ring-1 ring-border/60 transition hover:ring-primary/40"
					>{t(c.label)}<span class="ml-1 text-xs text-muted-foreground tabular-nums">{c.count}</span></a
				>
			{/each}
		</div>
	{/if}

	<LandingClinicGrid clinics={data.clinics} taxonomy={data.taxonomy} />
</div>
