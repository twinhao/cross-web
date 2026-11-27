<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
	import ArrowLeft from "@lucide/svelte/icons/arrow-left";
	import Seo from "#lib/components/Seo.svelte";
	import JoinForm from "#lib/components/join/JoinForm.svelte";
	import SiteFooter from "#lib/components/layout/SiteFooter.svelte";
	import SiteHeader from "#lib/components/layout/SiteHeader.svelte";
	import PageIntro from "#lib/components/public/PageIntro.svelte";

	/**
	 * 申請流程的第一步（填寫資料），移植自舊版 app/join/apply/page.tsx。
	 *
	 * 刻意獨立成一頁而不是塞在 /join 落地頁底部：18 個欄位鋪在行銷內容後面，
	 * 使用者會邊看邊被打斷；而且「申請」是一段有前後關係的流程
	 * （填寫 → 驗證信箱 → 開通），值得有自己的空間。
	 */
	let { data } = $props();
</script>

<Seo {...data.seo} />

<div class="public-page flex min-h-screen flex-col bg-background">
	<SiteHeader />
	<main class="flex-1">
		<PageIntro
			compact
			eyebrow={t("CROSS PARTNERS / 開始申請")}
			title={t("成為 Cross 合作夥伴")}
			description={t("填寫資料並驗證信箱，即可進後台設定並開始 30 天完整功能試用。準備好後自行公開上架，完成排班設定即可開放線上預約。")}
		/>
		<div class="container mx-auto max-w-2xl px-4 py-10 sm:py-14">
			<a
				href={l("/join")}
				class="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
			>
				<ArrowLeft class="size-4" />
				{t("回夥伴加入")}
			</a>
			<div class="mt-6">
				<JoinForm />
			</div>
		</div>
	</main>
	<SiteFooter />
</div>
