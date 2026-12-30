<script lang="ts">
  import { BRAND_ICON } from "#lib/brand.ts";
  import { onMount, type Snippet } from "svelte";
  import { afterNavigate } from "$app/navigation";
  import {
    LayoutDashboard,
    CalendarDays,
    ListOrdered,
    Users,
    CalendarClock,
    ChartNoAxesCombined,
    Settings2,
    CreditCard,
    Building2,
    ClipboardCheck,
    Tags,
    MoreHorizontal,
    LogOut,
    KeyRound,
    ArrowUpRight,
    PanelLeftClose,
    PanelLeftOpen,
    ChevronDown,
  } from "@lucide/svelte";
  import * as Sheet from "#lib/components/ui/sheet/index.ts";

  import { Menu, X } from "@lucide/svelte";

  import * as Avatar from "#lib/components/ui/avatar/index.ts";
  import { Button } from "#lib/components/ui/button/index.ts";
  import { getAuth } from "#lib/auth/auth.svelte.ts";
  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import Password from "../manage/Password.svelte";
  import SidebarLink from "./SidebarLink.svelte";
  import SidebarAccount from "./SidebarAccount.svelte";
  import SidebarMonth from "./SidebarMonth.svelte";
  import { Tooltip } from "bits-ui";
  type Item = { key: string; label: string; href: string; children?: {key: string; label: string; href: string}[] };
  let {
    heading,
    facilityName = "",
    system = false,
    activeKey,
    groups,
    children,
    actions,
    mobile = [],
    dayHref,
    selectedDay = "",
  }: {
    heading: string;
    facilityName?: string;
    system?: boolean;
    activeKey: string;
    groups: { label: string; items: Item[] }[];
    children: Snippet;
    actions?: Snippet;
    mobile?: Item[];
    /** 有提供時，展開的側欄會顯示小月曆。 */
    dayHref?: (day: string) => string;
    selectedDay?: string;
  } = $props();
  const auth = getAuth();
  let menuOpen = $state(false);
  let accountOpen = $state(false);
  let collapsed = $state(false);
  let manualSidebar = false;
  let branchOverrides = $state<Record<string, boolean>>({});
  const sidebarId = $props.id();
  const clinicWorkspace = $derived(
    groups.some((group) => group.items.some((item) => item.key === "today")),
  );
  const homeHref = $derived(
    groups
      .flatMap((group) => group.items)
      .find((item) => item.key === "today" || item.key === "dashboard")?.href ??
      "/admin/dashboard",
  );
  const otherMobilePage = $derived(
    !mobile.slice(0, 3).some((item) => item.key === activeKey),
  );
  onMount(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const desktop = window.matchMedia("(min-width: 768px)");
    try {
      const saved = localStorage.getItem("cross_admin_sidebar_collapsed");
      manualSidebar = saved === "true" || saved === "false";
      collapsed = manualSidebar ? saved === "true" : !wide.matches;
    } catch {
      collapsed = !wide.matches;
    }
    const resize = () => {
      if (!manualSidebar) collapsed = !wide.matches;
      if (desktop.matches) menuOpen = false;
      else accountOpen = false;
    };
    wide.addEventListener("change", resize);
    desktop.addEventListener("change", resize);
    return () => {
      wide.removeEventListener("change", resize);
      desktop.removeEventListener("change", resize);
    };
  });
  afterNavigate(() => {
    menuOpen = false;
    accountOpen = false;
    branchOverrides = {};
  });
  function toggleSidebar() {
    accountOpen = false;
    manualSidebar = true;
    collapsed = !collapsed;
    try {
      localStorage.setItem("cross_admin_sidebar_collapsed", String(collapsed));
    } catch {
      /* 儲存受限時仍可在本頁收合。 */
    }
  }
  const icons: Record<string, typeof LayoutDashboard> = {
    today: LayoutDashboard,
    dashboard: LayoutDashboard,
    appointments: CalendarDays,
    queue: ListOrdered,
    patients: Users,
    schedule: CalendarClock,
    analytics: ChartNoAxesCombined,
    info: Settings2,
    subscription: CreditCard,
    clinics: Building2,
    users: Users,
    applications: ClipboardCheck,
    settings: Tags,
  };
  let password = $state(false);
  const userName = $derived(
    auth.user?.display_name || auth.user?.email || "管理員",
  );
  const role = $derived(
    system
      ? "平台管理員"
      : auth.user?.roles.includes("facility_admin")
        ? "院所管理員"
        : auth.user?.roles.includes("facility_receptionist") ? "櫃檯人員" : "院所員工",
  );
</script>

{#snippet navigation(compact: boolean, surface: "desktop" | "mobile")}
  <div
    class="flex h-full min-h-0 w-full flex-col text-sidebar-foreground {surface === 'desktop' ? 'admin-sidebar-panel' : 'bg-sidebar'} {compact ? 'px-1 py-3' : 'px-2.5 py-3'}"
    data-sidebar-compact={compact}
  >
    <header class={compact ? "shrink-0 pb-3" : "shrink-0 pb-3"}>
      <a
        href={homeHref}
        aria-label={clinicWorkspace ? "Cross · 今日工作台" : "Cross · 平台總覽"}
        title={facilityName ? facilityName + " · Cross 工作台" : compact ? "Cross · 工作台" : undefined}
        onclick={() => (menuOpen = false)}
        class={compact
          ? "mx-auto flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-sidebar-ring"
          : "flex min-h-13 items-center gap-3 rounded-xl px-2 pr-10 focus-visible:outline-2 focus-visible:outline-sidebar-ring md:pr-2"}
      >
        <img src={BRAND_ICON} class="size-9 shrink-0" width="36" height="36" alt="" />
        <span class={compact ? "sr-only" : "min-w-0"}>
          <strong class="block truncate text-[15px] leading-5 font-semibold tracking-tight text-foreground">{facilityName || "Cross"}</strong>
          <span class="block text-xs leading-4 text-muted-foreground">{clinicWorkspace ? "Cross 院所後台" : "平台營運管理"}</span>
        </span>
      </a>
    </header>
    <nav
      class="min-h-0 flex-1 overflow-y-auto overscroll-contain {compact ? 'admin-rail-scroll [scrollbar-width:none]' : '[scrollbar-width:thin]'}"
      aria-label={system && !clinicWorkspace ? "平台管理導覽" : "後台主要導覽"}
    >
      {#each groups as group (group.label)}
        <section class={compact ? "mb-2 last:mb-0" : "mb-3.5"}>
          <p
            class={compact
              ? "sr-only"
              : "mb-1 px-3 text-xs text-muted-foreground"}
          >
            {group.label}
          </p>
          <div class="space-y-0.5">
            {#each group.items as item (item.key)}
              {@const selectedChild = item.children?.find(child => child.key === activeKey)}
              {@const selected = activeKey === item.key || !!selectedChild}
              {@const open = branchOverrides[item.key] ?? selected}
              {@const branchId = `${sidebarId}-${surface}-${item.key}`}
              <div>
                <div class={item.children?.length && !compact ? "grid grid-cols-[minmax(0,1fr)_2.5rem] items-center" : ""}>
                  <SidebarLink href={compact && selectedChild ? selectedChild.href : item.href} label={item.label} icon={icons[item.key] ?? Settings2} active={selected && (compact || !item.children?.length)} highlighted={selected} {compact} onNavigate={() => (menuOpen = false)} />
                  {#if item.children?.length && !compact}
                    <Button variant="ghost" size="icon" class="size-11 justify-self-end text-muted-foreground md:pointer-fine:size-9" aria-label={(open ? "收合" : "展開") + item.label} aria-expanded={open} aria-controls={branchId} onclick={() => { branchOverrides[item.key] = !open; }}>
                      <ChevronDown class="size-4 transition-transform motion-reduce:transition-none {open ? 'rotate-180' : ''}" aria-hidden="true" />
                    </Button>
                  {/if}
                </div>
                {#if item.children?.length && !compact && open}
                  <ul id={branchId} aria-label={item.label + "子選單"} class="mt-0.5 space-y-0.5 pl-[1.875rem]">
                    {#each item.children as child (child.key)}
                      <li><SidebarLink href={child.href} label={child.label} active={activeKey === child.key} nested onNavigate={() => (menuOpen = false)} /></li>
                    {/each}
                  </ul>
                {/if}
              </div>
            {/each}
          </div>
        </section>
      {/each}
      {#if system && clinicWorkspace}<Button
          href="/admin/clinics"
          variant="outline"
          size={compact ? "icon" : "default"}
          class={compact ? "mx-auto flex size-11" : "min-h-11 w-full text-xs"}
          aria-label="返回平台院所管理"
          title={compact ? "返回平台院所管理" : undefined}
        >
          <ArrowUpRight class="size-4" aria-hidden="true" />
          <span class={compact ? "sr-only" : ""}>返回平台院所管理</span>
        </Button>{/if}
    </nav>
    {#if dayHref && !compact && surface === "desktop"}<div data-branch-open={groups.some((group) => group.items.some((item) => item.children?.length && (branchOverrides[item.key] ?? (activeKey === item.key || item.children.some((child) => child.key === activeKey)))))} class="admin-sidebar-month mt-2 shrink-0 border-t border-sidebar-border pt-2"><SidebarMonth selected={selectedDay} hrefFor={dayHref} /></div>{/if}
    <footer class={compact ? "mt-3 shrink-0 pt-2" : "mt-2 shrink-0 border-t border-sidebar-border pt-2"}>
      {#if compact}
        <SidebarAccount bind:open={accountOpen} name={userName} {role} onPassword={() => { password = true; }} onLogout={() => auth.logout("/admin/login")} />
      {:else}
        <div class="flex min-w-0 items-center gap-2.5 pl-2" title={userName + " · " + role}>
          <Avatar.Root class="size-8 shrink-0"><Avatar.Fallback class="bg-sidebar-accent text-xs font-semibold text-foreground">{userName.slice(0, 1).toUpperCase()}</Avatar.Fallback></Avatar.Root>
          <div class="min-w-0 flex-1">
            <p class="truncate text-[13px] leading-4 font-semibold text-foreground">{userName}</p>
            <p class="mt-0.5 truncate text-xs leading-4 text-muted-foreground">{role}</p>
          </div>
          <div class="flex shrink-0 text-muted-foreground">
            <Button variant="ghost" size="icon" class="size-11 md:size-9" aria-label="修改密碼" title="修改密碼" onclick={() => { menuOpen = false; password = true; }}><KeyRound class="size-4" aria-hidden="true" /></Button>
            <Button variant="ghost" size="icon" class="size-11 hover:bg-destructive/10 hover:text-destructive md:size-9" aria-label="登出" title="登出" onclick={() => auth.logout("/admin/login")}><LogOut class="size-4" aria-hidden="true" /></Button>
          </div>
        </div>
      {/if}
    </footer>
  </div>
{/snippet}
<Tooltip.Provider delayDuration={150}>
<div class="flex min-h-dvh">
  <aside
    id={`${sidebarId}-desktop-sidebar`}
    aria-label={clinicWorkspace ? "院所側邊欄" : "平台側邊欄"}
    data-collapsed={collapsed}
    class="sticky top-0 hidden h-dvh shrink-0 py-2.5 pl-2.5 transition-[width] duration-200 motion-reduce:transition-none md:block {collapsed
      ? 'w-[4.5rem]'
      : 'w-[16.75rem]'}"
  >
    {@render navigation(collapsed, "desktop")}
  </aside>
  <div class="flex min-w-0 flex-1 flex-col">
    <header
      class="sticky top-0 z-30 flex admin-topbar h-14 shrink-0 items-center justify-between gap-3 px-4 md:px-6"
    >
      <div class="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          class="md:hidden"
          aria-label={system && !clinicWorkspace
            ? "開啟平台選單"
            : "開啟後台選單"}
          aria-expanded={menuOpen}
          onclick={() => (menuOpen = true)}
        >
          <Menu class="size-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          class="hidden size-11 md:inline-flex"
          aria-label={collapsed ? "展開側邊欄" : "收合側邊欄"}
          title={collapsed ? "展開側邊欄" : "收合側邊欄"}
          aria-expanded={!collapsed}
          aria-controls={`${sidebarId}-desktop-sidebar`}
          onclick={toggleSidebar}
        >
          {#if collapsed}<PanelLeftOpen
              class="size-5"
              aria-hidden="true"
            />{:else}<PanelLeftClose class="size-5" aria-hidden="true" />{/if}
        </Button>
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold md:hidden">{heading}</p>
        </div>
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <ThemeToggle />{#if actions}{@render actions()}{:else}<Button
            href="/"
            aria-label="查看網站"
            variant="outline"
            size="sm"
          >
            <ArrowUpRight class="size-4" />
            <span class="hidden sm:inline">查看網站</span>
          </Button>{/if}
      </div>
    </header>
    <main
      class="admin-canvas mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 pt-4 pb-28 sm:px-6 md:px-8 md:pt-3 md:pb-12 lg:px-10"
    >
      {@render children()}
    </main>
  </div>
</div>
<Sheet.Root bind:open={menuOpen}>
  <Sheet.Content
    side="left"
    class="fixed inset-y-0 left-0 h-dvh max-h-dvh w-[18rem] max-w-[calc(100%-3rem)] gap-0 rounded-none p-0"
    showCloseButton={false}
  >
    <Sheet.Title class="sr-only">
      {system && !clinicWorkspace ? "平台管理選單" : "院所管理選單"}
    </Sheet.Title><Sheet.Description class="sr-only">
      選擇要操作的功能
    </Sheet.Description><Button
      class="absolute top-4 right-3 z-10 size-11"
      variant="ghost"
      size="icon-sm"
      aria-label="關閉選單"
      onclick={() => (menuOpen = false)}
    >
      <X class="size-4" />
    </Button>{@render navigation(false, "mobile")}
  </Sheet.Content>
</Sheet.Root>
{#if mobile.length}<div
    class="fixed inset-x-0 bottom-0 z-40 admin-topbar border-t border-border px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
    role="navigation"
    aria-label="手機後台主要導覽"
  >
    <div class="grid grid-cols-4 gap-1">
      {#each mobile.slice(0, 3) as item (item.key)}{@const Icon =
          icons[item.key] ?? CalendarDays}
        <a
          href={item.href}
          aria-current={activeKey === item.key ? "page" : undefined}
          class="flex flex-col items-center gap-1 rounded-xl my-1.5 py-2 text-[11px] font-medium {activeKey ===
          item.key
            ? 'font-semibold text-primary'
            : 'text-muted-foreground'}"
        >
          <Icon class="size-5" />{item.label}
        </a>{/each}
      <button
        class="flex flex-col items-center gap-1 rounded-xl my-1.5 py-2 text-[11px] font-medium {otherMobilePage
          ? 'font-semibold text-primary'
          : 'text-muted-foreground'}"
        aria-expanded={menuOpen}
        onclick={() => (menuOpen = true)}
      >
        <MoreHorizontal class="size-5" />更多
      </button>
    </div>
  </div>{/if}
{#if password}<Password bind:open={password} />{/if}
</Tooltip.Provider>

<style>
  .admin-rail-scroll::-webkit-scrollbar { display: none; }
</style>
