<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import MessageCircle from "@lucide/svelte/icons/message-circle";
  import Check from "@lucide/svelte/icons/check";
  import Minus from "@lucide/svelte/icons/minus";
  import Seo from "#lib/components/Seo.svelte";
  import SiteFooter from "#lib/components/layout/SiteFooter.svelte";
  import SiteHeader from "#lib/components/layout/SiteHeader.svelte";
  import { Button } from "#lib/components/ui/button/index.js";
  import { clinicLineContact } from "#lib/contact.ts";
  import { PRICING_PLANS, TRIAL_DAYS } from "#lib/constants/pricing-constants.ts";
  import { PLAN_LABELS } from "#lib/feature-access.ts";
  import * as Table from "#lib/components/ui/table/index.ts";
  import * as Accordion from "#lib/components/ui/accordion/index.ts";

  let { data } = $props();
  // from：從第幾個方案開始提供（0 免費、1 標準、2 專業）
  const comparison = [
    { label: t("院所門面、服務與團隊介紹"), from: 0 },
    { label: t("現場與電話代訂"), from: 0 },
    { label: t("客人自行線上選時段"), from: 1 },
    { label: t("App 預約提醒、叫號與報到"), from: 1 },
    { label: t("客戶分析與未到統計"), from: 2 },
    { label: t("進階叫號與公開看板"), from: 2 },
  ];
  const questions = [
    { question: t("還沒準備開放線上預約，可以先使用嗎？"), answer: t("可以。免費版可先建立院所門面、介紹服務，並管理現場與電話代訂。準備好服務時長與人員班表後，再確認線上預約的開通安排。") },
    { question: t("標準版和專業版應該怎麼選？"), answer: t("想先讓客人自行選時段、集中處理預約，可從標準版評估。若團隊還需要客戶分析、未到統計及進階候診管理，再評估專業版。導入前可先透過 LINE 討論實際流程。") },
    { question: t("客人需要下載 App 才能預約或收到提醒嗎？"), answer: t("客人可使用網頁完成登入、選擇預約對象與預約。App 預約提醒需有效方案、會員對象綁定及已啟用通知的裝置；目前不包含 Email、簡訊或瀏覽器推播，電話與現場代訂也不保證收到 App 提醒。") },
    { question: t("醫美服務一定要公開價格嗎？"), answer: t("不需要。各項服務可獨立設定是否對客人顯示價格，內部金額仍保留。諮詢與療程也可以分別設定服務內容與預約時長。") },
    { question: t("客人可以從我們原本的 LINE 或社群進來嗎？"), answer: t("可以。院所公開頁有分享連結，可放在 LINE、社群或 Google 商家，讓原有客人認識服務；實際預約方式依院所方案與開通設定提供。") },
  ];
</script>

<Seo {...data.seo} />

<div class="flex min-h-screen flex-col bg-background">
  <SiteHeader />
  <main class="flex-1">
    <div class="home-container py-10 sm:py-16">
      <h1 class="max-w-4xl text-[clamp(2rem,5vw,4rem)] leading-[1.22] font-bold tracking-tight text-balance">
        {t("先免費用 {0} 天，再決定要哪一種。", [TRIAL_DAYS])}
      </h1>

      <!-- 試用期以日曆格表示；數字只是示意，意思在下方文字 -->
      <div class="mt-8 sm:mt-10">
        <div aria-hidden="true" class="grid grid-cols-10 gap-1 lg:grid-cols-[repeat(30,minmax(0,1fr))]">
          {#each Array.from({ length: TRIAL_DAYS }, (_, i) => i + 1) as day (day)}
            <span class={["flex h-10 items-center justify-center rounded-lg text-xs tabular-nums sm:h-12", day === 1 ? "bg-primary font-semibold text-primary-foreground" : "bg-event-sky"]}>{day}</span>
          {/each}
        </div>
        <dl class="mt-4 grid gap-x-10 gap-y-3 text-sm leading-7 sm:grid-cols-3 sm:text-base">
          <div><dt class="font-semibold">{t("開通當天")}</dt><dd class="text-muted-foreground">{t("不需綁定付款方式，馬上可以用完整功能。")}</dd></div>
          <div><dt class="font-semibold">{t("試用這 {0} 天", [TRIAL_DAYS])}</dt><dd class="text-muted-foreground">{t("專業版的功能都能試，包含線上預約和叫號。")}</dd></div>
          <div><dt class="font-semibold">{t("到期之後")}</dt><dd class="text-muted-foreground">{t("自動轉為免費版，院所資料都會保留。")}</dd></div>
        </dl>
      </div>

      <div class="mt-12 grid gap-4 lg:grid-cols-3">
        {#each PRICING_PLANS as plan (plan.id)}
          {@const featured = plan.id === "standard"}
          <article class={["flex flex-col rounded-3xl bg-card p-6 sm:p-8", featured ? "ring-2 ring-primary" : "ring-1 ring-border"]}>
            <div class="flex min-h-8 flex-wrap items-center justify-between gap-2">
              <h2 class="text-2xl font-bold">{t("{0}版", [PLAN_LABELS[plan.id]])}</h2>
              {#if featured}<span class="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">{t("線上預約首選")}</span>{/if}
            </div>
            <p class="mt-5 text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
              {#if plan.monthlyPrice === 0}{t("免費")}{:else}NT${plan.monthlyPrice.toLocaleString("zh-TW")}<span class="ml-1 text-base font-normal tracking-normal">{t("／月")}</span>{/if}
            </p>
            <p class="mt-4 text-sm leading-7 text-muted-foreground lg:min-h-21">{t(plan.audience)}</p>
            <ul class="mt-5 mb-8 flex-1 space-y-3">
              {#each plan.features as feature (feature)}
                <li class="flex items-start gap-2 text-sm leading-6"><Check class="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />{t(feature)}</li>
              {/each}
            </ul>
            <Button href={l(`/join/apply?plan=${plan.id}`)} size="lg" variant={featured ? "default" : "outline"} class="h-12 w-full">
              {t("申請院所導入")}
              <span class="sr-only">{t("（{0}版）", [PLAN_LABELS[plan.id]])}</span>
            </Button>
          </article>
        {/each}
      </div>
      <p class="mt-5 text-sm leading-7 text-muted-foreground">{t("客人自行選時段的線上預約，由標準版起提供。付費方案按月計費，開通前會先確認方案與上線安排。")}</p>

      <section aria-labelledby="plan-comparison-title" class="mt-16 sm:mt-20">
        <h2 id="plan-comparison-title" class="text-3xl leading-snug font-bold tracking-tight sm:text-4xl">{t("三個方案差在哪裡")}</h2>
        <div class="mt-6 overflow-hidden rounded-3xl border bg-card">
          <Table.Root>
            <Table.Caption class="px-4 pb-4 text-left">{t("各項功能仍依院所開通設定提供；本表為三個方案的主要差異。")}</Table.Caption>
            <Table.Header><Table.Row><Table.Head class="w-[43%] px-4 whitespace-normal sm:px-6">{t("需要處理的工作")}</Table.Head>{#each PRICING_PLANS as plan (plan.id)}<Table.Head class="h-14 text-center font-semibold text-foreground">{t("{0}版", [PLAN_LABELS[plan.id]])}</Table.Head>{/each}</Table.Row></Table.Header>
            <Table.Body>{#each comparison as row (row.label)}<Table.Row><Table.Head scope="row" class="h-auto px-4 py-4 whitespace-normal text-foreground sm:px-6">{row.label}</Table.Head>{#each PRICING_PLANS as plan, i (plan.id)}<Table.Cell class="text-center">{#if i >= row.from}<span class="inline-flex size-8 items-center justify-center text-primary"><Check class="size-5" aria-hidden="true" /><span class="sr-only">{t("提供")}</span></span>{:else}<Minus class="mx-auto size-4 text-muted-foreground" aria-hidden="true" /><span class="sr-only">{t("未提供")}</span>{/if}</Table.Cell>{/each}</Table.Row>{/each}</Table.Body>
          </Table.Root>
        </div>
      </section>

      <section aria-labelledby="pricing-questions-title" class="mt-16 grid gap-x-16 gap-y-5 sm:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2 id="pricing-questions-title" class="text-3xl leading-snug font-bold tracking-tight break-keep sm:text-4xl sm:leading-snug">{t("導入前，你可能想知道。")}</h2>
        <Accordion.Root type="single">{#each questions as item (item.question)}<Accordion.Item value={t(item.question)}><Accordion.Trigger class="min-h-14 text-left leading-7">{t(item.question)}</Accordion.Trigger><Accordion.Content class="text-sm leading-7 text-muted-foreground">{t(item.answer)}</Accordion.Content></Accordion.Item>{/each}</Accordion.Root>
      </section>
      <div class="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-5 text-sm">
        <p class="text-muted-foreground">{t("不確定哪個方案適合院所？")}</p>
        <a href={clinicLineContact} target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-1.5 font-medium text-[#007a35] underline-offset-4 hover:underline dark:text-emerald-400"><MessageCircle class="size-4" aria-hidden="true" />{t("LINE 導入諮詢")} <ArrowUpRight class="size-4" aria-hidden="true" /><span class="sr-only">{t("（另開視窗）")}</span></a>
      </div>
      <p class="mt-8 text-sm text-muted-foreground">
        {t("既有訂閱的取消與退款，請參閱")}
        <a
          href={l("/refund")}
          class="ml-1 text-primary underline underline-offset-4"
        >
          {t("退款政策")}
        </a>
        {t("。")}
      </p>
    </div>
  </main>
  <SiteFooter />
</div>
