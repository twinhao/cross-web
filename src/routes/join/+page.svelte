<script lang="ts">
  import { l, t } from "#lib/i18n.ts";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import MessageCircle from "@lucide/svelte/icons/message-circle";
  import Seo from "#lib/components/Seo.svelte";
  import ClinicShowcase from "#lib/components/home/ClinicShowcase.svelte";
  import DayDemo from "#lib/components/join/DayDemo.svelte";
  import PublicFrame from "#lib/components/public/PublicFrame.svelte";
  import { Button } from "#lib/components/ui/button/index.ts";
  import { clinicLineContact } from "#lib/contact.ts";
  import { PRICING_PLANS, TRIAL_DAYS } from "#lib/constants/pricing-constants.ts";
  import { PLAN_LABELS } from "#lib/feature-access.ts";

  let { data } = $props();
  const highlights = [t("免費試用 {0} 天", [TRIAL_DAYS]), t("不需綁定付款方式"), t("申請後立即開通")];
  const steps = [
    { when: t("今天"), title: t("建立院所帳號"), text: t("填寫院所與聯絡資料，驗證信箱後就能進後台。只需要一個聯絡信箱。") },
    { when: t("這幾天"), title: t("整理門面與服務"), text: t("加入 Logo、照片、團隊和服務時長。準備好了再自己公開上架。") },
    { when: t("準備好後"), title: t("開放適合的預約方式"), text: t("先管理現場和電話代訂也可以。要讓客人自己選時段，再選方案並排好班表。") },
  ];
</script>

<Seo {...data.seo} />
<PublicFrame>
  <section class="home-container pt-4 sm:pt-6" aria-labelledby="join-title">
    <div>
      <div class="grid gap-6 pt-6 pb-8 sm:pt-12 sm:pb-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-14">
        <h1 id="join-title" class="text-[clamp(2rem,5vw,4rem)] leading-[1.22] font-bold tracking-tight text-balance">{t("今天誰會來，")}<br />{t("打開就知道。")}</h1>
        <div>
          <p class="text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">{t("線上預約、電話代訂和現場報到，都在同一張時間表上。櫃檯不用再翻本子、對訊息。")}</p>
          <div class="mt-5 flex flex-wrap gap-3">
            <Button href={l("/join/apply")} size="lg" class="h-12 px-6">{t("免費開通院所後台")}</Button>
            <Button href={l("/demo?mode=admin&tab=today")} size="lg" variant="outline" class="h-12 px-6">{t("先試用示範後台")}</Button>
          </div>
          <ul class="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {#each highlights as item (item)}<li class="inline-flex items-center gap-1.5"><CircleCheck class="size-4" aria-hidden="true" />{item}</li>{/each}
          </ul>
        </div>
      </div>
      <DayDemo />
    </div>
  </section>

  <ClinicShowcase />

  <section class="home-container pb-14 sm:pb-20" aria-labelledby="onboarding-title">
    <h2 id="onboarding-title" class="text-3xl leading-snug font-bold tracking-tight sm:text-4xl sm:leading-snug">{t("今天開通，資料慢慢補。")}</h2>
    <ol class="mt-7 border-b border-border sm:mt-9">
      {#each steps as step (step.title)}
        <li class="grid gap-x-3 border-t border-border py-5 sm:grid-cols-[9rem_minmax(0,1fr)]">
          <span class="text-base font-semibold text-primary sm:text-lg">{step.when}</span>
          <div class="grid gap-x-10 gap-y-1 lg:grid-cols-[14rem_minmax(0,1fr)]">
            <h3 class="text-lg font-semibold sm:text-xl">{step.title}</h3>
            <p class="text-sm leading-7 text-muted-foreground sm:text-base">{step.text}</p>
          </div>
        </li>
      {/each}
    </ol>
  </section>

  <section class="border-t border-border bg-card py-14 sm:py-20" aria-labelledby="join-start-title">
    <div class="home-container grid items-center gap-9 lg:grid-cols-2 lg:gap-16">
      <div>
        <h2 id="join-start-title" class="text-3xl leading-snug font-bold tracking-tight text-balance sm:text-4xl sm:leading-snug">{t("先免費用，用得順再付費。")}</h2>
        <p class="mt-4 max-w-lg text-base leading-8">{t("前 {0} 天可以使用完整功能，到期自動轉為免費版，院所資料都會保留。", [TRIAL_DAYS])}</p>
        <Button href={l("/join/apply")} size="lg" class="mt-6 h-12 px-6">{t("免費開通院所後台")}</Button>
        <p class="mt-4 flex flex-wrap items-center gap-x-2 text-sm">
          <span>{t("不確定怎麼開始？")}</span>
          <a href={clinicLineContact} target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-1.5 font-medium underline underline-offset-4"><MessageCircle class="size-4" aria-hidden="true" />{t("LINE 導入諮詢")} <ArrowUpRight class="size-4" aria-hidden="true" /><span class="sr-only">{t("（另開視窗）")}</span></a>
        </p>
      </div>
      <div class="min-w-0">
        <ul class="divide-y divide-border border-y border-border">
          {#each PRICING_PLANS as plan (plan.id)}
            <li class="flex flex-wrap items-baseline justify-between gap-x-4 py-5">
              <span class="text-lg font-semibold">{t("{0}版", [PLAN_LABELS[plan.id]])}</span>
              <span class="text-lg font-semibold tabular-nums">{#if plan.monthlyPrice}NT${plan.monthlyPrice.toLocaleString("zh-TW")}<span class="text-sm font-normal">{t("／月")}</span>{:else}{t("免費")}{/if}</span>
            </li>
          {/each}
        </ul>
        <a href={l("/pricing")} class="mt-3 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4">{t("比較免費、標準與專業版")}</a>
      </div>
    </div>
  </section>
</PublicFrame>
