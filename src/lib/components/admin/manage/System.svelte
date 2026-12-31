<script lang="ts">
  import Clinics from "./Clinics.svelte";
  import Users from "./Users.svelte";
  import Applications from "./Applications.svelte";
  import Categories from "./Categories.svelte";
  import Overview from "./Overview.svelte";
  let { name }: { name: string } = $props();
  const links = [
    ["dashboard", "總覽"],
    ["clinics", "院所管理"],
    ["users", "使用者管理"],
    ["applications", "新加入院所"],
    ["settings", "服務類別"],
  ];
  import AdminFrame from "../layout/AdminFrame.svelte";
</script>

<div class="cross-admin min-h-dvh">
  <AdminFrame
    heading={links.find(([key]) => key === name)?.[1] ?? "平台管理"}
    system
    activeKey={name}
    groups={[
      {
        label: "平台管理",
        items: links.map(([key, label]) => ({ key, label, href: "/admin/" + key })),
      },
    ]}
  >
    <div data-native-admin="true" class="space-y-7">
      {#if name === "dashboard"}<Overview
        />{:else if name === "clinics"}<Clinics
        />{:else if name === "users"}<Users
        />{:else if name === "applications"}<Applications
        />{:else if name === "settings"}<Categories
        />{/if}
    </div>
  </AdminFrame>
</div>
