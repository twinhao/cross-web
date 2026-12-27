<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
	import { imageCredits } from "#lib/demo/data.ts";
	import { Button } from "#lib/components/ui/button/index.ts";

	const services = [
		{ title: t("初次諮詢"), minutes: 30, color: "event-sky" },
		{ title: t("療程諮詢"), minutes: 45, color: "event-rose" },
		{ title: t("保養追蹤諮詢"), minutes: 30, color: "event-mint" },
	];
</script>

<section id="product-preview" class="home-container scroll-mt-20 py-14 sm:scroll-mt-24 sm:py-20" aria-labelledby="preview-title">
	<div class="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
		<img src={`/demo/interior-${imageCredits[0].id}.jpg`} alt={t("澄光示範院所的素材空間照片")} width="600" height="400" loading="lazy" class="aspect-[4/3] w-full rounded-3xl object-cover" />
		<div class="min-w-0">
			<h2 id="preview-title" class="text-3xl leading-snug font-bold tracking-tight break-keep sm:text-4xl sm:leading-snug">{t("客人先看懂服務，再挑時間。")}</h2>
			<p class="mt-4 text-base leading-8 text-muted-foreground">
				{t("把院所頁的連結放到 LINE、社群或 Google 商家。環境照片、團隊、服務時長都在同一頁，價格要不要公開由你決定。")}
			</p>
			<ul class="mt-6 grid gap-2">
				{#each services as service (service.title)}
					<li class={["flex items-center justify-between gap-4 rounded-xl px-6 py-4 text-base font-semibold", service.color]}>
						{service.title}<span class="shrink-0 text-sm font-normal tabular-nums">{t("{0} 分鐘", [service.minutes])}</span>
					</li>
				{/each}
			</ul>
			<Button href={l("/demo")} variant="outline" size="lg" class="mt-6 h-12 px-6">{t("體驗示範門面")}</Button>
			<p class="mt-3 text-xs leading-5 text-muted-foreground">{t("示範院所僅供體驗，不建立實際預約。")}</p>
		</div>
	</div>
</section>
