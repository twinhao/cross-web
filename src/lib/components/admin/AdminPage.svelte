<script lang="ts">
  import AdminLoading from "./layout/AdminLoading.svelte";
  import { page } from "$app/state";
  import { goto } from "$app/navigation";
  import { getAuth } from "#lib/auth/auth.svelte.ts";
  import {
    getAdminHomePath,
    isFacilityUser,
    isSystemAdmin,
  } from "#lib/auth/roles.ts";
  import { adminAccess } from "#lib/admin/policy.ts";
  import type { AdminPage } from "#lib/admin/types.ts";
  import Workspace from "./workspace/Workspace.svelte";
  import Login from "./manage/Login.svelte";
  import System from "./manage/System.svelte";
  let { name }: { name: AdminPage } = $props();
  const auth = getAuth();
  const access = $derived(
    adminAccess(name, auth.user, auth.isLoading, page.params.id),
  );
  const native = $derived(
    name === "clinic" ||
      (isFacilityUser(auth.user) &&
        ["dashboard", "analytics", "subscription"].includes(name)),
  );
  $effect(() => {
    if (access.state === "redirect") void goto(access.href, { replace: true });
    else if (access.state === "allow" && name === "index")
      void goto(getAdminHomePath(auth.user), { replace: true });
    else if (
      access.state === "allow" &&
      (name === "subscription" || name === "analytics") &&
      isSystemAdmin(auth.user)
    )
      void goto("/admin/clinics", { replace: true });
  });
</script>

{#if access.state !== "allow"}<AdminLoading
    variant={name === "dashboard" || name === "index" ? "dashboard" : name === "login" ? "form" : "list"}
  />{:else if access.state === "allow"}{#if name === "login"}<Login
    />{:else if native}<Workspace
      {name}
      facilityId={name === "clinic" ? page.params.id! : auth.user!.facility_id!}
    />{:else if name !== "index" && name !== "subscription" && name !== "analytics"}<System
      {name}
    />{/if}{/if}
