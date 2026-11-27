<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
  import PartnerClinics from "./PartnerClinics.svelte";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import CalendarDays from "@lucide/svelte/icons/calendar-days";
  import ClipboardList from "@lucide/svelte/icons/clipboard-list";
  import Flower2 from "@lucide/svelte/icons/flower-2";
  import Search from "@lucide/svelte/icons/search";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import Stethoscope from "@lucide/svelte/icons/stethoscope";
  import Users from "@lucide/svelte/icons/users";
  import { getAuth } from "#lib/auth/auth.svelte.ts";
  import { canAccessAdmin, getAdminHomePath } from "#lib/auth/roles.ts";
  const auth = getAuth();
  const isAdmin = $derived(canAccessAdmin(auth.user));
  import { Button } from "#lib/components/ui/button/index.ts";
  import { Card, CardContent } from "#lib/components/ui/card/index.ts";

  const categories = [
    { label: t("看診諮詢"), type: "healthcare", icon: Stethoscope },
    { label: t("醫美療程"), type: "aesthetic", icon: Sparkles },
    { label: t("美容美業"), type: "beauty", icon: Flower2 },
    { label: t("其他服務"), type: "other", icon: CalendarDays },
  ];
  const steps = [
    {
      icon: Search,
      title: t("找到合適的院所"),
      text: t("搜尋地區、院所或服務，先了解服務內容與專業團隊。"),
    },
    {
      icon: CalendarDays,
      title: t("確認預約方式"),
      text: t("可線上預約的院所直接選時段；其他院所依電話或現場方式安排。"),
    },
    {
      icon: ClipboardList,
      title: t("確認你的預約"),
      text: t("線上送出後，到「我的預約」查看；電話與現場預約請向院所確認。"),
    },
  ];
  const clinicBenefits = [
    {
      icon: CalendarDays,
      title: t("把院所連結，變成預約入口"),
      text: t("從 LINE、社群或 Google 商家帶客人認識服務，再安排預約。"),
    },
    {
      icon: Users,
      title: t("諮詢與療程，分別安排"),
      text: t("依服務設定時長，配合人員班表開放時段。"),
    },
    {
      icon: ClipboardList,
      title: t("集中管理預約"),
      text: t("線上預約、電話代訂與現場安排，在同一個後台處理。"),
    },
  ];
</script>

<section
  aria-labelledby="home-title"
  class="overflow-hidden border-b border-border/60"
>
  <div
    class="home-container grid items-center gap-8 py-9 sm:gap-10 sm:py-14 lg:grid-cols-[1.08fr_1fr] lg:gap-14 lg:py-16"
  >
    <div class="min-w-0">
      <p class="home-eyebrow">{t("認識院所・了解服務・安排預約")}</p>
      <h1
        id="home-title"
        class="mt-4 text-[clamp(2.1rem,4.2vw,3.75rem)] font-semibold leading-[1.35] tracking-tight"
      >
        {t("預約好時間，")}
        <br />
        <span class="text-primary">{t("好好照顧自己。")}</span>
      </h1>
      <p class="mt-5 max-w-md text-base leading-8 text-muted-foreground">
        {t("從服務、團隊到到訪資訊，先了解再選擇。")}
        <br class="hidden sm:block" />
        {t("找到適合的院所，依開放方式安排看診、諮詢或療程。")}
      </p>

      <form
        action="/search"
        method="GET"
        role="search"
        aria-label={t("搜尋預約院所")}
        class="mt-7"
      >
        <label for="home-clinic-search" class="mb-2 block text-sm font-medium">
          {t("想找哪間院所或哪種服務？")}
        </label>
        <div
          class="flex flex-col gap-2 rounded-3xl border border-border bg-card p-2 shadow-sm transition focus-within:border-primary/60 focus-within:ring-3 focus-within:ring-primary/10 sm:flex-row sm:items-center"
        >
          <div class="flex min-w-0 flex-1 items-center gap-2 px-3">
            <Search
              class="size-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="home-clinic-search"
              name="q"
              type="search"
              enterkeyhint="search"
              placeholder={t("輸入院所、地區或服務")}
              class="h-12 min-w-0 w-full rounded-lg bg-transparent px-1 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <Button type="submit" size="lg" class="h-12 shrink-0 px-6">
            {t("搜尋院所")} <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </form>

      <nav
        aria-label={t("依服務類型找院所")}
        class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {#each categories as category (category.type)}
          <a
            href={l(`/search?type=${category.type}`)}
            class="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-transparent bg-muted/70 px-2 text-sm font-medium transition-colors hover:border-primary/25 hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <category.icon
              class="size-4 shrink-0 text-primary"
              aria-hidden="true"
            />{t(category.label)}
          </a>
        {/each}
      </nav>
      <a href={l("/search?online=1")} class="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline">{t("只找可線上預約的院所")} <ArrowRight class="size-4" aria-hidden="true" /></a>
      <div class="mt-4 flex flex-wrap items-center gap-x-3 text-sm">
        <span class="text-muted-foreground">{isAdmin ? t("回到院所日常管理") : t("已經有預約？")}</span>
        <Button href={l(isAdmin ? getAdminHomePath(auth.user) : "/member")} variant="link" class="min-h-11 px-0">
          {isAdmin ? t("管理後台") : t("查看我的預約")} <ArrowRight aria-hidden="true" />
        </Button>
      </div>
      <a href={l("/join")} class="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-primary">{t("我是院所，了解門面與預約管理")} <ArrowRight class="size-4" aria-hidden="true" /></a>
    </div>

    <div
      class="relative min-w-0 overflow-hidden rounded-[2rem] bg-muted lg:rounded-[2.5rem]"
    >
      <img
        src="/images/cross-care-hero.webp"
        alt={t("在明亮的院所外，使用手機安排下一次預約")}
        width="1200"
        height="1200"
        fetchpriority="high"
        class="aspect-[3/2] w-full object-cover object-[center_44%] sm:aspect-[4/3] lg:aspect-[1/1.08]"
      />
      <div
        class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#102647]/85 to-transparent px-6 pt-16 pb-6 text-white sm:px-8 sm:pb-8"
      >
        <p class="text-xs font-medium tracking-[0.16em] text-white/85">
          {t("CROSS / 線上預約")}
        </p>
        <p class="mt-2 text-xl font-medium tracking-wide sm:text-2xl">
          {t("留一點時間，給自己。")}
        </p>
      </div>
    </div>
  </div>
</section>

<PartnerClinics />

<section
  id="how-it-works"
  aria-labelledby="booking-steps-title"
  class="home-section scroll-mt-24 bg-card"
>
  <div class="home-container">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="home-eyebrow">{t("如何預約")}</p>
        <h2 id="booking-steps-title" class="home-heading mt-2">
          {t("三步驟，安排下一次到訪。")}
        </h2>
      </div>
      <Button href={l("/search")} variant="link" class="min-h-11 px-0">
        {t("瀏覽所有院所")} <ArrowRight aria-hidden="true" />
      </Button>
    </div>
    <ol class="mt-8 grid gap-6 md:grid-cols-3 md:gap-8">
      {#each steps as step, index (step.title)}
        <li class="flex items-start gap-4 border-t border-border pt-6">
          <span
            class="relative inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary"
          >
            <step.icon class="size-5" aria-hidden="true" />
            <span
              class="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground"
            >
              {index + 1}
            </span>
          </span>
          <div class="min-w-0">
            <h3 class="text-base font-semibold">{t(step.title)}</h3>
            <p class="mt-2 text-sm leading-7 text-muted-foreground">
              {t(step.text)}
            </p>
          </div>
        </li>
      {/each}
    </ol>
    <p class="mt-6 text-xs leading-6 text-muted-foreground">
      {t("服務項目、可預約時段與預約規則，依各院所公告為準。")}
    </p>
  </div>
</section>

<section
  id="for-clinics"
  aria-labelledby="clinic-intro-title"
  class="home-section scroll-mt-24 border-t border-border/60"
>
  <div class="home-container">
    <Card
      class="gap-0 rounded-[2rem] border border-border bg-card py-0 shadow-none ring-0"
    >
      <CardContent
        class="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:p-12"
      >
        <div>
          <p class="home-eyebrow">{t("給院所與服務團隊")}</p>
          <h2 id="clinic-intro-title" class="home-heading mt-3">
            {t("你的院所門面，")}
            <br />
            {t("也是團隊的預約工作台。")}
          </h2>
          <p class="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
            {t("從你現有的客群開始：用專屬院所頁介紹品牌、團隊與服務，再把諮詢、療程和櫃檯日常安排接起來。")}
          </p>
          <div class="mt-6 flex flex-wrap gap-3">
            <Button href={l("/join")} size="lg">
              {t("了解院所導入")} <ArrowRight aria-hidden="true" />
            </Button>
            <Button href={l("/pricing")} variant="outline" size="lg">
              {t("查看方案與費用")}
            </Button>
            <Button href={l("/admin/login")} variant="ghost" size="lg">{t("已有帳號？院所登入")}</Button>
          </div>
          <a href={l("/demo")} class="mt-4 inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4">{t("體驗示範診所與管理後台 →")}</a>
          <p class="mt-4 text-xs leading-6 text-muted-foreground">
            {t("實際開通功能依院所方案與設定提供。")}
          </p>
        </div>
        <ul
          class="grid content-center gap-6 lg:border-l lg:border-border lg:pl-10"
        >
          {#each clinicBenefits as benefit (benefit.title)}
            <li class="flex items-start gap-4">
              <span
                class="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
              >
                <benefit.icon class="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3
                  class="inline-flex items-center gap-2 text-sm font-semibold"
                >
                  {t(benefit.title)}
                </h3>
                <p class="mt-1 text-sm leading-6 text-muted-foreground">
                  {t(benefit.text)}
                </p>
              </div>
            </li>
          {/each}
        </ul>
      </CardContent>
    </Card>
  </div>
</section>
