<script lang="ts">
  import { l, t } from "#lib/i18n.ts";
  import PartnerClinics from "./PartnerClinics.svelte";
  import TryBooking, { type TrialBooking } from "./TryBooking.svelte";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import Search from "@lucide/svelte/icons/search";
  import { getAuth } from "#lib/auth/auth.svelte.ts";
  import { canAccessAdmin, getAdminHomePath } from "#lib/auth/roles.ts";
  import { TRIAL_DAYS } from "#lib/constants/pricing-constants.ts";
  import { Button } from "#lib/components/ui/button/index.ts";

  const auth = getAuth();
  const isAdmin = $derived(canAccessAdmin(auth.user));

  const weekdays = [t("週一"), t("週二"), t("週三"), t("週四"), t("週五"), t("週六")];
  const hours = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00"];
  // 首屏行事曆上的服務時段；顏色與下方院所卡片的服務類型一致
  const categories = [
    { label: t("看診諮詢"), hint: t("家醫、皮膚、牙科"), type: "healthcare", color: "bg-event-mint" },
    { label: t("醫美療程"), hint: t("雷射、微整、拉提"), type: "aesthetic", color: "bg-event-rose" },
    { label: t("美容美業"), hint: t("做臉、美睫、美甲"), type: "beauty", color: "bg-event-sun" },
    { label: t("其他服務"), hint: t("整復推拿"), type: "other", color: "bg-event-sky" },
  ];
  const day = [
    { when: t("前幾天"), title: t("先看清楚，再挑時間"), text: t("服務、團隊和環境都在院所頁。開放線上預約的院所直接選時段，其他照頁面上的電話或現場方式安排。"), color: "bg-event-sky" },
    { when: "13:20", title: t("還差 3 位，先忙你的事"), text: t("在「我的預約」看你的號碼和目前叫號，適用已開通叫號的院所。"), color: "bg-event-mint" },
    { when: "13:50", title: t("快到號了，出門"), text: t("到了向櫃檯報到，不用在現場久坐。"), color: "bg-event-sun" },
  ];

  // 試約結果同時出現在首屏空格、號碼牌與院所工作台
  let trial = $state<TrialBooking | null>(null);
  const bookEmptySlot = () => { trial ??= { service: t("初次諮詢"), time: "14:00", number: 9 }; };
  const trialTerms = [t("免費試用 {0} 天", [TRIAL_DAYS]), t("不需綁定付款方式"), t("申請後立即開通")];
</script>

<section aria-labelledby="home-title">
  <div class="home-container pb-10 sm:pb-14">
    <div class="week">
      {#each weekdays as name, i (name)}<span aria-hidden="true" class="weekday" class:wide-only={i > 2} style:grid-column={i + 2}>{name}</span>{/each}
      {#each hours as hour, i (hour)}<span aria-hidden="true" class="hour" style:grid-row={i + 2}>{hour}</span>{/each}

      <div class="hero flex flex-col justify-between gap-7 rounded-3xl bg-[#1d4ed8] p-5 text-white sm:p-9">
        <h1 id="home-title" class="text-[clamp(1.85rem,5vw,4.25rem)] leading-[1.22] font-bold tracking-tight text-balance">
          {t("先約好時間，")}<br />{t("快到號再出門。")}
        </h1>
        <div>
          <p class="max-w-lg text-base leading-7 sm:text-lg sm:leading-8">
            {t("找診所、醫美和美容院所，看清楚服務再預約，當天用手機看叫號進度。")}
          </p>
          <form action="/search" method="GET" role="search" aria-label={t("搜尋預約院所")} class="mt-5">
            <label for="home-clinic-search" class="mb-2 block text-sm font-medium">{t("想找哪間院所或哪種服務？")}</label>
            <div class="flex flex-col gap-2 rounded-2xl bg-card p-2 text-card-foreground has-[input:focus]:outline-2 has-[input:focus]:outline-offset-2 has-[input:focus]:outline-[#ffe27a] sm:flex-row sm:items-center">
              <div class="flex min-w-0 flex-1 items-center gap-2 px-2 sm:px-3">
                <Search class="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  id="home-clinic-search"
                  name="q"
                  type="search"
                  enterkeyhint="search"
                  placeholder={t("輸入院所、地區或服務")}
                  class="h-12 min-w-0 w-full rounded-lg bg-transparent px-1 text-base outline-none"
                />
              </div>
              <Button type="submit" size="lg" class="h-12 shrink-0 rounded-xl bg-[#ffe27a] px-6 font-semibold text-[#12263f] hover:bg-[#ffd84d]">{t("搜尋院所")}</Button>
            </div>
          </form>
        </div>
      </div>

      <nav aria-label={t("依服務類型找院所")} class="contents">
        {#each categories as category (category.type)}
          <a href={l(`/search?type=${category.type}`)} class="event {category.type} {category.color} text-foreground">
            <span class="font-semibold">{category.label}</span>
            <span class="text-xs leading-5 sm:text-sm">{category.hint}</span>
          </a>
        {/each}
      </nav>

      <a href={l(isAdmin ? getAdminHomePath(auth.user) : "/member")} class="event mine bg-muted font-medium">{isAdmin ? t("管理後台") : t("查看我的預約")}</a>
      <a href="#try-booking" onclick={bookEmptySlot} class="event empty {trial ? 'bg-[#1d4ed8] text-white' : 'border-2 border-dashed border-primary bg-background text-primary'}">
        <span class="font-semibold">{trial ? `${trial.time} ${trial.service}` : t("這格還空著，試約一次")}</span>
        {#if trial}<span class="text-xs sm:text-sm">{t("你（剛剛的試約）")}</span>{/if}
      </a>
    </div>
  </div>
</section>

<section id="how-it-works" aria-labelledby="booking-day-title" class="home-section scroll-mt-16">
  <div class="home-container">
    <h2 id="booking-day-title" class="display">{t("約好的那天，")}<br />{t("大概會是這樣。")}</h2>
    <div class="mt-8 grid items-stretch gap-8 sm:mt-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
      <ol class="border-b border-border">
        {#each day as item (item.when)}
          <li class="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 border-t border-border py-2 sm:grid-cols-[6.5rem_minmax(0,1fr)]">
            <span class="pt-5 text-base font-semibold tabular-nums sm:text-xl">{item.when}</span>
            <div class="rounded-2xl p-5 sm:px-7 {item.color}">
              <h3 class="text-lg font-semibold sm:text-xl">{item.title}</h3>
              <p class="mt-1 text-sm leading-7 sm:text-base">{item.text}</p>
            </div>
          </li>
        {/each}
      </ol>
      <div class="flex min-w-0 items-center rounded-3xl bg-event-mint p-4 sm:p-8">
        <div class="w-full min-w-0"><TryBooking bind:booking={trial} /></div>
      </div>
    </div>
    <p class="mt-5 text-sm leading-7 text-muted-foreground">{t("服務項目、可預約時段與預約規則，依各院所公告為準。")}</p>
  </div>
</section>

<PartnerClinics />

<section id="for-clinics" aria-labelledby="clinic-intro-title" class="home-section scroll-mt-16 bg-event-sun dark:bg-card">
  <div class="home-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
    <div>
      <h2 id="clinic-intro-title" class="display">{t("客人自己選好時間，櫃檯少接一通電話。")}</h2>
      <p class="mt-4 max-w-lg text-base leading-8">
        {t("給診所與醫美團隊：把院所連結放到 LINE、社群或 Google 商家，線上預約、電話代訂和現場報到都進同一個後台。")}
      </p>
      <ul class="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
        {#each trialTerms as term (term)}
          <li class="inline-flex items-center gap-1.5"><CircleCheck class="size-4" aria-hidden="true" />{term}</li>
        {/each}
      </ul>
      <div class="mt-7 flex flex-wrap gap-3">
        <Button href={l("/join/apply")} size="lg" class="h-12 bg-foreground px-6 text-background hover:bg-foreground/85">{t("免費開通院所後台")}</Button>
        <Button href={l("/demo?mode=admin&tab=today")} variant="outline" size="lg" class="h-12 border-transparent bg-card px-6 dark:border-border dark:bg-background">{t("先試用示範後台")}</Button>
      </div>
      <div class="mt-3 flex flex-wrap gap-x-6">
        <Button href={l("/join")} variant="link" class="min-h-11 px-0 text-foreground underline">{t("了解院所導入")}</Button>
        <Button href={l("/pricing")} variant="link" class="min-h-11 px-0 text-foreground underline">{t("查看方案與費用")}</Button>
        <Button href={l("/admin/login")} variant="link" class="min-h-11 px-0 text-foreground underline">{t("已有帳號？院所登入")}</Button>
      </div>
    </div>

    <div class="min-w-0 rounded-3xl bg-card p-4 text-card-foreground sm:p-7 dark:bg-background">
      <div class="flex items-baseline justify-between gap-3">
        <h3 class="text-base font-semibold">{t("院所看到的今天")}</h3>
        <span class="text-xs text-muted-foreground">{t("虛構資料示意")}</span>
      </div>
      <ul class="desk mt-5">
        <li class="bg-event-sky" style:grid-area="1 / 1 / 3"><span>09:00</span>{t("初次諮詢")}</li>
        <li class="bg-event-mint" style:grid-area="1 / 2"><span>09:00</span>{t("療程諮詢")}</li>
        <li class="bg-muted" style:grid-area="1 / 3 / 4"><span>09:30</span>{t("診間清潔")}</li>
        <li class="bg-event-rose" style:grid-area="2 / 2 / 4"><span>10:00</span>{t("療程諮詢")}</li>
        {#if trial}
          <li class="bg-[#1d4ed8] text-white" style:grid-area="3 / 1 / 5"><span>{trial.time}</span>{trial.service}<small>{t("你（剛剛的試約）")}</small></li>
        {:else}
          <li class="!p-0" style:grid-area="3 / 1 / 5"><a href="#try-booking" class="flex h-full items-center rounded-xl border-2 border-dashed border-primary p-3 text-primary hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">{t("試約一次，會出現在這裡")}</a></li>
        {/if}
        <li class="bg-event-sky" style:grid-area="4 / 2 / 5 / 4"><span>17:30</span>{t("初次諮詢")}</li>
      </ul>
      <p class="mt-4 text-xs leading-5 text-muted-foreground">{t("實際開通功能依院所方案與設定提供。")}</p>
    </div>
  </div>
</section>

<style>
  .display {
    font-size: clamp(1.75rem, 3.7vw, 3.1rem);
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.28;
    text-wrap: balance;
  }
  /* 週曆：格線是裝飾，內容格子可隨文字放大往下撐高 */
  .week {
    display: grid;
    grid-template-columns: 2.75rem repeat(3, minmax(0, 1fr));
    grid-template-rows: 2.25rem repeat(6, minmax(4.25rem, auto));
    grid-auto-rows: minmax(4.75rem, auto);
  }
  .weekday {
    grid-row: 1;
    display: flex;
    align-items: center;
    padding-left: 0.75rem;
    border-left: 1px solid var(--border);
    font-size: 0.875rem;
    color: var(--muted-foreground);
  }
  /* 窄螢幕只排三天；多出的欄位會把首屏擠窄 */
  @media (max-width: 1023.98px) { .weekday.wide-only { display: none; } }
  .hour {
    grid-column: 1 / -1;
    padding-top: 0.375rem;
    border-top: 1px solid var(--border);
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    color: var(--muted-foreground);
  }
  .hero { z-index: 1; grid-area: 2 / 2 / 8 / 5; margin: 4px; }
  .event {
    z-index: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    margin: 4px;
    padding: 0.75rem 0.875rem;
    border-radius: 1rem;
    line-height: 1.5;
    transition: filter 0.15s;
  }
  .event:hover { filter: brightness(0.95); }
  .event:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
  .healthcare { grid-area: 8 / 1 / 9 / 3; }
  .aesthetic { grid-area: 8 / 3 / 9 / 5; }
  .beauty { grid-area: 9 / 1 / 10 / 3; }
  .other { grid-area: 9 / 3 / 10 / 5; }
  .mine { grid-area: 10 / 1 / 11 / 3; }
  .empty { grid-area: 10 / 3 / 11 / 5; }

  @media (min-width: 1024px) {
    .week {
      grid-template-columns: 4rem repeat(6, minmax(0, 1fr));
      grid-template-rows: 2.75rem repeat(6, minmax(6.25rem, auto));
    }
    .hero { grid-area: 2 / 2 / 7 / 6; }
    .healthcare { grid-area: 2 / 6 / 4 / 7; }
    .aesthetic { grid-area: 3 / 7 / 5 / 8; }
    .beauty { grid-area: 5 / 6 / 7 / 7; }
    .other { grid-area: 5 / 7 / 6 / 8; }
    .mine { grid-area: 7 / 2 / 8 / 4; }
    .empty { grid-area: 7 / 4 / 8 / 6; }
  }
  .desk {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-rows: repeat(4, minmax(3.75rem, auto));
    gap: 0.5rem;
  }
  .desk li { border-radius: 0.75rem; padding: 0.625rem 0.75rem; font-size: 0.875rem; font-weight: 500; line-height: 1.5; }
  .desk li span { display: block; font-variant-numeric: tabular-nums; }
  .desk li small { display: block; font-size: 0.75rem; font-weight: 400; }
</style>
