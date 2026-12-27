<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
	import ArrowLeft from "@lucide/svelte/icons/arrow-left";
	import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
	import MessageCircle from "@lucide/svelte/icons/message-circle";
	import { clinicLineContact } from "#lib/contact.ts";
	import { TRIAL_DAYS } from "#lib/constants/pricing-constants.ts";
	import Seo from "#lib/components/Seo.svelte";
	import JoinForm from "#lib/components/join/JoinForm.svelte";
	import SiteFooter from "#lib/components/layout/SiteFooter.svelte";
	import SiteHeader from "#lib/components/layout/SiteHeader.svelte";

	/**
	 * 申請流程的第一步（填寫資料），移植自舊版 app/join/apply/page.tsx。
	 *
	 * 刻意獨立成一頁而不是塞在 /join 落地頁底部：18 個欄位鋪在行銷內容後面，
	 * 使用者會邊看邊被打斷；而且「申請」是一段有前後關係的流程
	 * （填寫 → 驗證信箱 → 開通），值得有自己的空間。
	 */
	let { data } = $props();
	// 側欄：申請送出後會發生什麼，降低「填完會怎樣」的不確定感
	const afterApply = [
		{ when: t("送出後"), title: t("收到 6 位數驗證碼"), text: t("輸入寄到信箱的驗證碼，並設定後台密碼。") },
		{ when: t("驗證完"), title: t("後台立即開通"), text: t("免費試用完整功能 {0} 天，不需綁定付款方式。", [TRIAL_DAYS]) },
		{ when: t("準備好後"), title: t("準備好再公開上架"), text: t("整理門面與服務，完成排班後即可開放線上預約。") },
	];
</script>

<Seo {...data.seo} />

<div class="public-page flex min-h-screen flex-col bg-background">
	<SiteHeader />
	<main class="flex-1">
		<div class="home-container py-6 pb-16 sm:py-10">
			<a
				href={l("/join")}
				class="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
			>
				<ArrowLeft class="size-4" />
				{t("回夥伴加入")}
			</a>
			<h1 class="mt-2 text-3xl leading-tight font-bold tracking-tight sm:text-5xl sm:leading-tight">{t("成為 Cross 合作夥伴")}</h1>
			<p class="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{t("填三個步驟、驗證信箱，就能進後台開始試用。")}</p>
			<div class="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-8">
				<JoinForm />
				<aside aria-labelledby="after-apply-title" class="lg:sticky lg:top-28">
					<h2 id="after-apply-title" class="text-xl font-bold tracking-tight">{t("申請後會發生什麼")}</h2>
					<ol class="mt-4 border-b border-border">
						{#each afterApply as item (item.title)}
							<li class="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-2 border-t border-border py-4">
								<span class="pt-0.5 text-sm font-semibold text-primary">{item.when}</span>
								<div><p class="text-base font-semibold">{item.title}</p><p class="mt-1 text-sm leading-6 text-muted-foreground">{item.text}</p></div>
							</li>
						{/each}
					</ol>
					<div class="mt-4 grid gap-1 text-sm">
						<a href={l("/admin/login")} class="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline">{t("已有帳號？院所登入")}</a>
						<a href={clinicLineContact} target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-1.5 font-medium text-[#007a35] underline-offset-4 hover:underline dark:text-emerald-400"><MessageCircle class="size-4" aria-hidden="true" />{t("LINE 導入諮詢")}<ArrowUpRight class="size-4" aria-hidden="true" /><span class="sr-only">{t("（另開視窗）")}</span></a>
					</div>
				</aside>
			</div>
		</div>
	</main>
	<SiteFooter />
</div>
