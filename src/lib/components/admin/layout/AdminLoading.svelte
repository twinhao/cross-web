<script lang="ts">
  import { Skeleton } from "#lib/components/ui/skeleton/index.ts";
  import AdminSkeleton from "./AdminSkeleton.svelte";
  let { variant = "dashboard" }: { variant?: "dashboard" | "list" | "form" } = $props();
</script>

<div class="cross-admin flex min-h-screen" data-admin-loading>
  <aside aria-hidden="true" class="admin-sidebar-panel my-2.5 ml-2.5 hidden w-[62px] shrink-0 flex-col gap-6 p-3 md:flex lg:w-[16.125rem] lg:p-5">
    <Skeleton class="size-10 shrink-0 rounded-2xl" />
    {#each [0, 1, 2, 3, 4, 5] as item (item)}<div class="flex items-center gap-3"><Skeleton class="size-9 shrink-0 rounded-xl" /><Skeleton class="hidden h-4 w-24 lg:block" /></div>{/each}
  </aside>
  <div class="min-w-0 flex-1">
    <div aria-hidden="true" class="flex h-14 items-center justify-between gap-4 px-4 md:px-8"><Skeleton class="h-6 w-36" /><Skeleton class="size-9 rounded-full" /></div>
    <div class="mx-auto w-full max-w-[1440px] space-y-6 px-4 pt-4 sm:px-6 md:px-8 md:pt-3 lg:px-10">
      <div aria-hidden="true" class="space-y-3"><Skeleton class="h-7 w-40" /><Skeleton class="h-4 w-2/3 max-w-80" /></div>
      <AdminSkeleton label="載入後台中…" {variant} />
    </div>
  </div>
</div>
