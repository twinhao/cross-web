<script lang="ts">
	import { t } from "#lib/i18n.ts";
  import ContentSkeleton from "#lib/components/loading/ContentSkeleton.svelte";
  import ClinicListSkeleton from "#lib/components/clinics/ClinicListSkeleton.svelte";
  import { Skeleton } from "#lib/components/ui/skeleton/index.ts";
  let { title, variant = "list" }: {
    title: string;
    variant?: "list" | "form" | "appointment" | "clinics";
  } = $props();
</script>

<div class="mx-auto min-h-[60vh] w-full {variant === "appointment" ? "max-w-3xl" : "max-w-5xl"} space-y-6 px-4 py-8 sm:px-6 sm:py-12" data-member-loading>
  <div aria-hidden="true"><Skeleton class="h-10 w-44" /></div>
  {#if variant === "clinics"}<div role="status" aria-label={t("正在載入收藏店家…")} aria-busy="true"><span class="sr-only">{t("正在載入收藏店家…")}</span><ClinicListSkeleton count={3} /></div>
  {:else}<ContentSkeleton label={t("正在載入{0}…", [title])} {variant} />{/if}
</div>
