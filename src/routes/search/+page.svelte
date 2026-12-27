<script lang="ts">
	import { t } from "#lib/i18n.ts";
	import ClinicSearchView from "#lib/components/clinics/ClinicSearchView.svelte";
	import SiteFooter from "#lib/components/layout/SiteFooter.svelte";
	import SiteHeader from "#lib/components/layout/SiteHeader.svelte";
	import Seo from "#lib/components/Seo.svelte";

	let { data } = $props();
</script>

<Seo {...data.seo} />

<div class="public-page min-h-screen bg-background flex flex-col">
	<SiteHeader />

	<main class="flex-1">
		<div class="home-container pt-8 sm:pt-12">
			<h1 class="text-3xl leading-tight font-bold tracking-tight sm:text-5xl">{t("找院所與服務")}</h1>
			<p class="mt-3 text-base leading-7 text-muted-foreground">{t("先選類型，再看哪天有開、怎麼預約。")}</p>
		</div>

		<div class="home-container py-5 pb-16 sm:py-7 sm:pb-24">
			<ClinicSearchView />
		</div>
	</main>

	<SiteFooter />
</div>
