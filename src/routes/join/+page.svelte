<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
  import ClinicShowcase from "#lib/components/home/ClinicShowcase.svelte";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import MessageCircle from "@lucide/svelte/icons/message-circle";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import { imageCredits } from "#lib/demo/data.ts";
  import Seo from "#lib/components/Seo.svelte";
  import PublicFrame from "#lib/components/public/PublicFrame.svelte";
  import { Button } from "#lib/components/ui/button/index.ts";
  import { clinicLineContact } from "#lib/contact.ts";
  import { TRIAL_DAYS } from "#lib/constants/pricing-constants.ts";

  let { data } = $props();
  // 首屏重點：讓院所一眼看到「免費、免綁卡、立即開通」，不必讀完小字
  const highlights = [t("免費試用 {0} 天", [TRIAL_DAYS]), t("不需綁定付款方式"), t("申請後立即開通")];
  // 右側示意卡：虛構資料的今日工作台數字
  const todayStats = [
    { label: t("已預約"), value: 4 },
    { label: t("已報到"), value: 1 },
    { label: t("候診中"), value: 1 },
  ];
  const steps = [
    {
      title: t("建立院所帳號"),
      text: t("填寫院所與聯絡資料，驗證信箱後進入後台。"),
      preparation: t("先準備：聯絡信箱與院所基本資料。"),
    },
    {
      title: t("整理門面與服務"),
      text: t("加入照片、團隊與服務介紹，準備好後自行公開上架。"),
      preparation: t("接著準備：Logo、服務內容與預約時長；價格可選擇不公開。"),
    },
    {
      title: t("開放適合的預約方式"),
      text: t("免費版先管理現場與電話代訂；需要線上預約時，再選方案並完成排班。"),
      preparation: t("上線前確認：方案、人員班表與客人實際可選的時段。"),
    },
  ];
</script>

<Seo {...data.seo} />
<PublicFrame>
  <section class="border-b border-border bg-card" aria-labelledby="join-title">
    <div class="home-container grid items-center gap-8 py-8 sm:py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
      <div class="max-w-3xl">
        <p class="home-eyebrow">{t("給診所與醫美團隊")}</p>
        <h1 id="join-title" class="mt-4 text-[2rem] leading-[1.35] font-semibold tracking-tight sm:text-5xl">
          {t("讓預約更有條理，")}<br /><span class="text-primary">{t("從院所門面開始。")}</span>
        </h1>
        <p class="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:mt-5 sm:leading-8">
          {t("把 LINE、社群上的客人，帶到專屬院所頁認識服務、安排預約；團隊在同一個後台接續處理。")}
        </p>
        <div class="mt-5 grid grid-cols-2 gap-2 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
          <Button href={l("/join/apply")} size="lg" class="min-h-11 w-full gap-1.5 px-3 sm:w-auto sm:px-6 [&_svg]:size-4">{t("申請院所導入")} <ArrowRight aria-hidden="true" /></Button>
          <Button href={l("/demo?mode=booking")} size="lg" variant="outline" class="min-h-11 w-full gap-1.5 px-3 sm:w-auto sm:px-6 [&_svg]:size-4">{t("體驗示範預約")} <ArrowRight aria-hidden="true" /></Button>
        </div>
        <ul class="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-foreground">
          {#each highlights as item (item)}
            <li class="inline-flex items-center gap-1.5"><CircleCheck class="size-4 text-primary" aria-hidden="true" />{item}</li>
          {/each}
        </ul>
        <div class="mt-3 flex flex-wrap items-center gap-x-4 text-sm">
          <a href={l("/pricing")} class="inline-flex min-h-11 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline">{t("查看方案與費用")} <ArrowRight class="size-4" aria-hidden="true" /></a>
          <span class="text-xs text-muted-foreground">{t("示範院所僅供體驗，不建立實際預約。")}</span>
        </div>
      </div>
      <!-- 示意圖：門面照片＋浮動的今日工作台卡，讓首屏右側不再空白（虛構資料，裝飾用） -->
      <div class="relative hidden sm:block" aria-hidden="true">
        <img src={`/demo/interior-${imageCredits[1].id}.jpg`} alt="" width="640" height="480" class="aspect-[4/3] w-full rounded-3xl object-cover shadow-sm ring-1 ring-foreground/5" />
        <div class="absolute -bottom-5 left-4 w-60 rounded-2xl border bg-card/95 p-4 shadow-lg backdrop-blur sm:left-6 lg:-left-8">
          <p class="text-xs font-medium text-muted-foreground">{t("今日概況・示意資料")}</p>
          <dl class="mt-3 grid grid-cols-3 gap-2 text-center">
            {#each todayStats as stat (stat.label)}
              <div class="rounded-xl bg-muted/60 px-1 py-2"><dt class="text-[11px] text-muted-foreground">{stat.label}</dt><dd class="mt-0.5 text-lg font-semibold tabular-nums">{stat.value}</dd></div>
            {/each}
          </dl>
        </div>
      </div>
    </div>
  </section>

  <ClinicShowcase />

  <section class="border-y border-border bg-card" aria-labelledby="onboarding-title">
    <div class="home-container py-8 sm:py-14">
      <p class="home-eyebrow">{t("從申請到上線")}</p>
      <h2 id="onboarding-title" class="home-heading mt-3">{t("三步開始，資料可以逐步補齊。")}</h2>
      <ol class="mt-6 grid gap-5 sm:mt-8 md:grid-cols-3 md:gap-8">
        {#each steps as step, index (step.title)}
          <li class="grid min-w-0 grid-cols-[2rem_minmax(0,1fr)] gap-3 border-t border-border pt-4 md:block md:pt-5">
            <span class="pt-1 font-mono text-sm font-medium text-primary">0{index + 1}</span>
            <div><h3 class="text-base font-semibold md:mt-3 md:text-lg">{t(step.title)}</h3>
            <p class="mt-2 text-sm leading-7 text-muted-foreground md:mt-3">{t(step.text)}</p>
            <p class="mt-2 text-xs leading-6 text-muted-foreground md:mt-3">{t(step.preparation)}</p></div>
          </li>
        {/each}
      </ol>
    </div>
  </section>

  <section class="home-container py-8 sm:py-14" aria-labelledby="join-start-title">
    <div class="rounded-3xl border border-primary/10 bg-accent/25 p-5 sm:p-9">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div class="max-w-xl">
          <h2 id="join-start-title" class="text-xl leading-snug font-semibold tracking-tight sm:text-2xl">{t("先建立門面，再依需要開通線上預約。")}</h2>
          <p class="mt-3 text-sm leading-7 text-muted-foreground">{t("從免費版開始整理院所資料；各方案的功能與月費，集中在方案頁比較。")}</p>
          <a href={l("/pricing")} class="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline">{t("比較免費、標準與專業版")} <ArrowRight class="size-4" aria-hidden="true" /></a>
        </div>
        <Button href={l("/join/apply")} size="lg" class="min-h-11 w-full shrink-0 self-start sm:w-auto">{t("申請院所導入")} <ArrowRight aria-hidden="true" /></Button>
      </div>
      <p class="mt-6 flex flex-wrap items-center gap-x-2 border-t border-border/80 pt-4 text-sm text-muted-foreground">
        <span>{t("不確定怎麼開始？")}</span>
        <a href={clinicLineContact} target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-1.5 font-medium text-[#007a35] underline-offset-4 hover:underline dark:text-emerald-400"><MessageCircle class="size-4" aria-hidden="true" />{t("LINE 導入諮詢")} <ArrowUpRight class="size-4" aria-hidden="true" /><span class="sr-only">{t("（另開視窗）")}</span></a>
      </p>
    </div>
  </section>
</PublicFrame>
