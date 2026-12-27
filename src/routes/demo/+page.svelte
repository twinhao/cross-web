<script lang="ts">
	import { delocalize, l, locale, t } from "#lib/i18n.ts";
  import { onMount } from "svelte";
  import { beforeNavigate, goto } from "$app/navigation";
  import { page } from "$app/state";
  import { SvelteURLSearchParams } from "svelte/reactivity";
  import { setAuth } from "#lib/auth/auth.svelte.ts";
  import { setDemoContext } from "#lib/demo/context.ts";
  import { DEMO_ID, demoUser, imageCredits } from "#lib/demo/data.ts";
  import { getDemoSession, demoFetch, isDemoPath } from "#lib/demo/session.ts";
  import { loadClinicDetail, buildClinicSeo, type ClinicDetail } from "#lib/clinic-detail.ts";
  import { bookingApi } from "#lib/api/booking.ts";
  import { loadBookingPage, type BookingPageResult } from "#lib/booking/booking-flow.ts";
  import ClinicDetailView from "#lib/components/clinic-detail/ClinicDetailView.svelte";
  import BookingFlow from "#lib/components/booking/BookingFlow.svelte";
  import Workspace from "#lib/components/admin/workspace/Workspace.svelte";
  import DemoBoard from "#lib/components/demo/DemoBoard.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import { Button } from "#lib/components/ui/button/index.ts";
  import { CircleCheck, CircleHelp, RotateCcw, ArrowRight, ArrowLeft } from "@lucide/svelte";
  import * as Dialog from "#lib/components/ui/dialog/index.ts";
  import { resetDemoFavorites } from "#lib/hooks/favorites.svelte.ts";

  setDemoContext();
  const auth = setAuth();
  auth.isLoading = false;
  const session = getDemoSession();
  const view = $derived(["clinic", "booking", "admin", "board", "success"].includes(page.url.searchParams.get("mode") ?? "") ? page.url.searchParams.get("mode")! : "clinic");
  let revision = $state(0), resetOpen = $state(false), helpOpen = $state(false);
  let demoHeader: HTMLElement;
  let headerHeight = $state(128);
  onMount(() => {
    const root = document.documentElement;
    const previousTop = root.style.scrollPaddingTop, previousBottom = root.style.scrollPaddingBottom;
    const observer = new ResizeObserver(() => {
      headerHeight = demoHeader.getBoundingClientRect().height;
      root.style.scrollPaddingTop = `${headerHeight + 80}px`;
      root.style.scrollPaddingBottom = "96px";
    });
    observer.observe(demoHeader);
    return () => {
      observer.disconnect();
      root.style.scrollPaddingTop = previousTop;
      root.style.scrollPaddingBottom = previousBottom;
    };
  });
  let clinicDetail = $state.raw<ClinicDetail | null>(null);
  let bookingResult = $state.raw<BookingPageResult | null>(null);
  let loadError = $state("");
  const receipt = $derived(view === "success" ? session.booking(page.url.searchParams.get("booking") ?? "") : null);
  const tabs = [{ view: "clinic", label: t("院所門面"), short: t("門面"), href: "/demo" }, { view: "booking", label: t("民眾預約"), short: t("預約"), href: "/demo?mode=booking" }, { view: "admin", label: t("院所後台"), short: t("後台"), href: "/demo?mode=admin&tab=today" }, { view: "board", label: t("候診看板"), short: t("看板"), href: "/demo?mode=board" }];
  $effect(() => {
    auth.user = demoUser(session.snapshot().facility, view === "admin");
  });
  auth.refreshUser = async () => { auth.user = demoUser(session.snapshot().facility, view === "admin"); };
  auth.logout = () => { void goto(l("/demo")); };
  $effect(() => {
    void revision;
    const current = view;
    let active = true;
    // 院所資料留著等新資料換上：先清空會讓還沒卸載的門面讀到空值
    bookingResult = null; loadError = "";
    if (current === "clinic") loadClinicDetail(demoFetch, DEMO_ID).then(result => { if (active) clinicDetail = result; }).catch(() => { if (active) loadError = t("示範資料無法讀取，請重置後再試。"); });
    if (current === "booking") loadBookingPage(bookingApi, DEMO_ID).then(result => { if (active) bookingResult = result; });
    return () => { active = false; };
  });
  // 沿用原生後台的內部導航，但所有院所與預約連結保持在示範分頁內。
  beforeNavigate(navigation => {
    const target = navigation.to?.url;
    if (!target || target.origin !== page.url.origin || isDemoPath(target.pathname)) return;
    let destination = "";
    if (target.pathname.startsWith(`/admin/clinics/${DEMO_ID}`) || ["/admin/dashboard", "/admin/subscription", "/admin/analytics"].includes(target.pathname)) {
      const params = new SvelteURLSearchParams(target.search);
      params.set("mode", "admin");
      if (!params.has("tab")) params.set("tab", target.pathname.endsWith("subscription") ? "subscription" : target.pathname.endsWith("analytics") ? "analytics" : "today");
      destination = l(`/demo?${params}`);
    } else if (delocalize(target.pathname) === `/clinic/${DEMO_ID}`) destination = l("/demo");
    else if (delocalize(target.pathname) === `/booking/${DEMO_ID}`) destination = l("/demo?mode=booking");
    else if (delocalize(target.pathname) === `/display/${DEMO_ID}`) destination = l("/demo?mode=board");
    if (destination) { navigation.cancel(); void goto(destination); }
  });
  function reset() { session.reset(); resetDemoFavorites(); revision++; resetOpen = false; void goto(l("/demo")); }
</script>

<Seo title={t("澄光美學診所｜Cross 完整示範")} description={t("虛構院所門面、完整預約體驗與院所後台操作。所有操作只在本分頁示範，不會建立真實預約或發送通知。")} canonical="/demo" noindex />
<div class="demo-shell min-h-dvh bg-background text-foreground" style={`--demo-header-height: ${headerHeight}px`}>
  <header bind:this={demoHeader} class="sticky top-0 z-30 border-b bg-card px-4 py-2 sm:px-6" aria-label={t("示範體驗導覽")}>
    <div class="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-x-2 gap-y-2">
      <div class="flex min-w-0 items-center gap-2"><a href={l("/")} aria-label={t("離開示範，回 Cross 首頁")} class="inline-flex min-h-11 items-center gap-2 font-semibold"><ArrowLeft class="size-4" /><span class="hidden min-[360px]:inline">Cross</span></a><span class="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{t("虛構示範")}</span></div>
      <div class="flex items-center gap-1"><Button variant="ghost" size="icon" class="size-11" aria-label={t("示範說明")} onclick={() => helpOpen = true}><CircleHelp class="size-4" /></Button><ThemeToggle /><Button variant="ghost" size="sm" class="min-h-11 min-w-11 px-2 sm:px-3" aria-label={t("重置")} onclick={() => resetOpen = true}><RotateCcw class="size-4" /><span class="hidden sm:inline">{t("重置")}</span></Button></div>
      <nav aria-label={t("切換示範視角")} class="order-3 grid w-full grid-cols-4 gap-1 rounded-xl bg-muted p-1 sm:order-none sm:w-auto sm:min-w-80">
        {#each tabs as tab (tab.view)}<a href={l(tab.href)} aria-label={t(tab.label)} aria-current={view === tab.view || view === "success" && tab.view === "booking" ? "page" : undefined} class="flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-medium transition-colors aria-[current=page]:bg-card aria-[current=page]:text-primary aria-[current=page]:shadow-sm"><span class="sm:hidden">{tab.short}</span><span class="hidden sm:inline">{t(tab.label)}</span></a>{/each}
      </nav>
    </div>
    <p class="mx-auto mt-1 max-w-screen-2xl text-[11px] leading-5 text-muted-foreground">{t("虛構示範・不收費、不通知，請勿填真實個資。")}</p>
  </header>
  <div class="demo-scroll relative">
    {#key revision}
      {#if view === "admin"}
        <Workspace name="clinic" facilityId={DEMO_ID} />
      {:else if view === "board"}
        <DemoBoard />
      {:else if view === "booking" && bookingResult?.kind === "ok"}
        <main><BookingFlow clinicId={DEMO_ID} clinicConfig={bookingResult.clinicConfig} services={bookingResult.services} doctors={bookingResult.doctors} paymentType={bookingResult.paymentType} /></main>
      {:else if view === "booking" && bookingResult?.kind === "error"}
        <div role="alert" class="home-container py-12"><p>{t("無法載入示範預約，請重置後再試。")}</p></div>
      {:else if view === "success"}
        <main class="home-container max-w-2xl py-10 sm:py-16">
          {#if receipt}
            <CircleCheck class="size-12 text-primary" /><p class="mt-6 text-sm font-medium text-primary">{t("僅供功能展示")}</p><h1 class="mt-2 text-3xl font-semibold">{t("示範預約完成")}</h1>
            <p class="mt-4 text-sm leading-7 text-muted-foreground">{t("這不是實際預約，不會收到通知，也不需要前往院所。切換至院所後台，可查看這筆示範預約並體驗後續管理。")}</p>
            <dl class="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-4 rounded-2xl border bg-card p-5 text-sm"><dt class="text-muted-foreground">{t("示範編號")}</dt><dd class="break-all">{receipt.booking_number}</dd><dt class="text-muted-foreground">{t("服務")}</dt><dd>{receipt.service.name}</dd><dt class="text-muted-foreground">{t("時間")}</dt><dd>{receipt.appointment_datetime.slice(0, 16).replace("T", " ")}</dd><dt class="text-muted-foreground">{t("預約對象")}</dt><dd>{receipt.patient_name}</dd></dl>
            <div class="mt-6 flex flex-wrap gap-3"><Button href={l(`/demo?mode=admin&tab=appointments&start=${receipt.appointment_datetime.slice(0,10)}&end=${receipt.appointment_datetime.slice(0,10)}&view=day`)} class="min-h-11">{t("到後台查看此預約")}<ArrowRight class="size-4" /></Button><Button href={l("/demo?mode=booking")} variant="outline" class="min-h-11">{t("再試一次")}</Button></div>
          {:else}<h1 class="text-2xl font-semibold">{t("這筆示範已重置")}</h1><p class="mt-4 text-muted-foreground">{t("重新整理頁面後會還原初始資料，可以再體驗一次。")}</p><Button href={l("/demo?mode=booking")} class="mt-6 min-h-11">{t("開始示範預約")}</Button>{/if}
        </main>
      {:else if view === "clinic" && clinicDetail?.clinic}
        <main><ClinicDetailView renderSeo={false} data={{ ...clinicDetail, clinic: clinicDetail.clinic, clinicId: DEMO_ID, isDemo: true, seo: buildClinicSeo(clinicDetail.clinic, DEMO_ID, clinicDetail.taxonomy, locale()) }} /></main>
        <section class="home-container pb-32 pt-6 text-xs leading-6 text-muted-foreground" aria-label={t("示範照片來源")}><h2 class="font-semibold text-foreground">{t("空間素材與虛構醫師人像")}</h2><p>{t("空間照片來自 Pexels，醫師人像由 AI 生成，均僅供示範，不代表實際院所、醫師或來源場所參與 Cross。")}</p><div class="mt-2 flex flex-wrap gap-x-4">{#each imageCredits as credit (credit.id)}<a class="inline-flex min-h-11 items-center underline underline-offset-4" href={credit.page} target="_blank" rel="noopener noreferrer">{t("{0} · 照片 {1}", [credit.author, credit.id])}<span class="sr-only">{t("（另開視窗）")}</span></a>{/each}<a class="inline-flex min-h-11 items-center underline underline-offset-4" href="https://www.pexels.com/license/" target="_blank" rel="noopener noreferrer">{t("Pexels 授權")}<span class="sr-only">{t("（另開視窗）")}</span></a></div></section>
      {:else}<main class="home-container py-12"><p role="status">{loadError || t("準備示範院所中…")}</p></main>{/if}
    {/key}
  </div>
</div>
<Dialog.Dialog bind:open={helpOpen}><Dialog.DialogContent><Dialog.DialogHeader><Dialog.DialogTitle>{t("關於這次示範")}</Dialog.DialogTitle><Dialog.DialogDescription>{t("院所、客戶及預約皆為虛構資料；醫師人像由 AI 生成，不提供醫療服務。")}</Dialog.DialogDescription></Dialog.DialogHeader><p class="text-sm leading-7 text-muted-foreground">{t("可以先從民眾預約開始，再到後台查看同一筆預約。操作只留在本分頁，不發送通知、不收費；切換視角保留資料，重新整理或確認重置後還原。請勿輸入真實個資。")}</p><Button class="min-h-11" onclick={() => helpOpen = false}>{t("繼續體驗")}</Button></Dialog.DialogContent></Dialog.Dialog>
<Dialog.Dialog bind:open={resetOpen}><Dialog.DialogContent><Dialog.DialogHeader><Dialog.DialogTitle>{t("重置這次示範？")}</Dialog.DialogTitle><Dialog.DialogDescription>{t("會清除本分頁的示範預約與編輯，回到最初資料；不影響正式資料。")}</Dialog.DialogDescription></Dialog.DialogHeader><div class="flex flex-wrap justify-end gap-3"><Button variant="outline" class="min-h-11" onclick={() => resetOpen = false}>{t("保留示範資料")}</Button><Button class="min-h-11" onclick={reset}>{t("確認重置")}</Button></div></Dialog.DialogContent></Dialog.Dialog>

<style>
  .demo-scroll { min-height: calc(100dvh - var(--demo-header-height)); }
  .demo-scroll :global(.cross-admin),
  .demo-scroll :global(.cross-admin > .flex) { min-height: calc(100dvh - var(--demo-header-height)); }
  .demo-scroll :global(aside[id$="-desktop-sidebar"]) { top: var(--demo-header-height); height: calc(100dvh - var(--demo-header-height)); }
  .demo-scroll :global(.cross-admin > div > div > header),
  .demo-scroll :global([aria-label="預約進度"]) { top: var(--demo-header-height); }
  .demo-scroll :global([aria-label="預約摘要"]),
  .demo-scroll :global([class~="lg:sticky"]) { top: calc(var(--demo-header-height) + 5rem); }
  .demo-scroll :global(.scroll-mt-44),
  .demo-scroll :global(:is(#services, #team, #photos, #contact)) { scroll-margin-top: 1rem; }
</style>
