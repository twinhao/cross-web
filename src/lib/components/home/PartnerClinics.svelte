<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
  import { Skeleton } from "#lib/components/ui/skeleton/index.ts";
  import { onMount } from "svelte";
  import { clinicsApi } from "#lib/api/clinics.ts";
  import type { Clinic } from "#lib/types/clinic.ts";
  import { Button } from "#lib/components/ui/button/index.ts";
  import ClinicLogo from "#lib/components/clinics/ClinicLogo.svelte";
  import { FACILITY_TYPE_LABELS } from "#lib/constants/clinic-constants.ts";
  let clinics = $state.raw<Clinic[]>([]),
    loading = $state(true),
    failed = $state(false);
  let alive = true;
  async function load() {
    loading = true;
    failed = false;
    try {
      const data = await clinicsApi.getClinics();
      if (alive) clinics = data;
    } catch {
      if (alive) failed = true;
    } finally {
      if (alive) loading = false;
    }
  }
  onMount(() => {
    void load();
    return () => {
      alive = false;
    };
  });
</script>

<section
  class="home-section border-b border-border/60"
  aria-labelledby="partner-title"
>
  <div class="home-container">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="home-eyebrow">{t("從合作院所開始")}</p>
        <h2 id="partner-title" class="home-heading mt-2">
          {t("看看服務，找到適合的安排。")}
        </h2>
      </div>
      <Button href={l("/search?online=1")} variant="outline" class="min-h-11">
        {t("找可線上預約的院所")}
      </Button>
    </div>
    <p class="mt-3 text-sm leading-7 text-muted-foreground">
      {t("每間院所都會標示預約方式。先認識服務與團隊，再選擇線上、電話或現場安排；營業時間不代表仍有可約名額。")}
    </p>
    {#if loading}<div role="status" aria-label={t("正在載入合作院所…")} aria-busy="true" class="mt-6 grid gap-5 md:grid-cols-3"><span class="sr-only">{t("正在載入合作院所…")}</span>{#each [0, 1, 2] as item (item)}<div aria-hidden="true" class="overflow-hidden rounded-2xl border bg-card"><Skeleton class="aspect-[16/9] w-full rounded-none" /><div class="space-y-4 p-5"><div class="flex items-center gap-3"><Skeleton class="size-12 rounded-2xl" /><Skeleton class="h-5 w-2/3" /></div><Skeleton class="h-4 w-3/4" /><Skeleton class="h-4 w-full" /><Skeleton class="h-10 w-full rounded-xl" /></div></div>{/each}</div>
    {:else if failed}<div
        role="alert"
        class="mt-6 flex flex-wrap items-center gap-3 rounded-xl border p-4 text-sm"
      >
        {t("暫時無法取得合作院所。")}<Button variant="outline" onclick={load}>
          {t("重新載入")}
        </Button>
      </div>
    {:else if !clinics.length}<p class="mt-6 text-sm text-muted-foreground">
        {t("合作院所陸續開放中，可前往搜尋頁查看最新資訊。")}
      </p>
    {:else}<ul class="mt-7 grid gap-4 md:grid-cols-3">
        {#each clinics.slice(0, 3) as clinic, i (i)}<li>
            <a
              href={l(`/clinic/${clinic.id}`)}
              class="group flex h-full flex-col overflow-hidden rounded-3xl border bg-card transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-primary"
            >
              {#if clinic.images?.[0]}<img src={clinic.images[0]} alt={t("{0}院所環境", [clinic.clinic_name])} loading="lazy" class="aspect-[16/9] w-full object-cover" />{/if}
              <div class="flex flex-1 flex-col gap-3 p-6">
              <div class="flex items-center justify-between gap-3">
              <ClinicLogo logo={clinic.logo} name={clinic.clinic_name} />
              {#if clinic.facility_type}<span class="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">{t(FACILITY_TYPE_LABELS[clinic.facility_type])}</span>{/if}
              </div>
              <h3 class="font-semibold">{clinic.clinic_name}</h3>
              <p class="text-sm text-muted-foreground">
                {t(clinic.city) || t("地點請見院所資訊")}
              </p>
              {#if clinic.service_names?.length}<p class="text-sm leading-6 text-muted-foreground">{clinic.service_names.slice(0, 3).join("・")}</p>{/if}
              <p class="mt-auto pt-2 text-sm font-medium text-primary">
                {clinic.online_booking_enabled === true
                  ? t("可線上預約")
                  : clinic.phone_booking_enabled
                    ? t("電話／現場預約")
                    : t("查看到訪方式")}
              </p>
              <span class="border-t border-border pt-3 text-sm group-hover:text-primary">{t("認識院所與服務 →")}</span>
              </div>
            </a>
          </li>{/each}
      </ul>{/if}
    <Button href={l("/search")} variant="link" class="mt-3 min-h-11 px-0">
      {t("瀏覽所有合作院所 →")}
    </Button>
  </div>
</section>
