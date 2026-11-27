<script lang="ts">
	import { delocalize, l, t } from "#lib/i18n.ts";
  import { afterNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import LayoutDashboard from "@lucide/svelte/icons/layout-dashboard";
  import LogIn from "@lucide/svelte/icons/log-in";
  import LogOut from "@lucide/svelte/icons/log-out";
  import UserIcon from "@lucide/svelte/icons/user";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import { Button } from "#lib/components/ui/button/index.js";
  import { Skeleton } from "#lib/components/ui/skeleton/index.ts";
  import * as Popover from "#lib/components/ui/popover/index.ts";
  import { getAuth } from "#lib/auth/auth.svelte.ts";
  import { canAccessAdmin, getAdminHomePath } from "#lib/auth/roles.ts";
  import { ACCOUNT_LINKS, isAccountPage } from "#lib/member/navigation.ts";
  let { next, path }: {next?:string; path?:string}=$props();
  const pathname=$derived(delocalize(path ?? page.url.pathname));
  const auth=getAuth();
  const isAdmin=$derived(canAccessAdmin(auth.user));
  const accountActive=$derived(isAccountPage(pathname));
  const displayName=$derived(auth.user?.display_name || auth.user?.email.split("@")[0] || t("我的帳戶"));
  let open=$state(false);
  afterNavigate(()=>open=false);
</script>
{#if auth.isLoading}
  <div role="status" aria-label={t("正在確認登入狀態")} aria-busy="true"><Skeleton class="h-9 w-11 rounded-xl sm:w-24" aria-hidden="true" /></div>
{:else if auth.isAuthenticated && auth.user}
  {#if isAdmin}
    <Button href={l(getAdminHomePath(auth.user))} variant="ghost" size="sm" class="min-h-11 gap-1.5"><LayoutDashboard class="size-4"/>{t("管理後台")}</Button>
  {:else}
    <Popover.Root bind:open>
      <Popover.Trigger>{#snippet child({props})}<Button {...props} variant={accountActive ? "secondary" : "ghost"} size="sm" aria-label={t("帳戶選單")} class="min-h-11 min-w-11 gap-1.5 rounded-xl px-2"><UserIcon class="size-4"/><span class="hidden max-w-28 truncate sm:inline">{displayName}</span><ChevronDown class="hidden size-3 sm:block"/></Button>{/snippet}</Popover.Trigger>
      <Popover.Content align="end" class="w-64 max-w-[calc(100vw-2rem)] rounded-2xl p-2">
        <p class="truncate px-3 pt-3 pb-1 text-sm font-semibold">{auth.user.display_name || t("我的帳戶")}</p>
        <p class="truncate px-3 pb-3 text-xs text-muted-foreground">{auth.user.email}</p>
        <nav aria-label={t("帳戶功能")} class="grid border-t pt-1">
          {#each ACCOUNT_LINKS as link (link.href)}<Button href={l(link.href)} aria-current={pathname === link.href ? "page" : undefined} variant="ghost" class="min-h-11 justify-start rounded-lg" onclick={()=>open=false}>{t(link.label)}</Button>{/each}
          <Button href={l("/join")} variant="ghost" class="min-h-11 justify-start rounded-lg md:hidden" onclick={()=>open=false}>{t("院所導入")}</Button>
          <Button variant="ghost" class="min-h-11 justify-start rounded-lg border-t" onclick={()=>{open=false;auth.logout(l("/"));}}><LogOut/>{t("登出")}</Button>
        </nav>
        <div class="mt-1 flex items-center justify-between border-t px-3 pt-1 md:hidden"><span class="text-sm text-muted-foreground">{t("外觀主題")}</span><ThemeToggle class="size-11" /></div>
      </Popover.Content>
    </Popover.Root>
  {/if}
{:else}<Button href={l(next ? `/auth?next=${encodeURIComponent(next)}` : "/auth")} size="sm" class="gap-1.5"><LogIn class="size-4"/>{t("登入")}</Button>{/if}
