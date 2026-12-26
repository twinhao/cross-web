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
  // 與首屏行事曆相同的服務色
  const COLORS: Record<string, string> = { healthcare: "bg-event-mint", aesthetic: "bg-event-rose", beauty: "bg-event-sun", other: "bg-event-sky" };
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
  class="home-section"
  aria-labelledby="partner-title"
>
  <div class="home-container">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id="partner-title" class="text-[clamp(1.75rem,3.7vw,3.1rem)] leading-[1.28] font-bold tracking-tight text-balance">{t("現在可以認識的院所")}</h2>
        <p class="mt-2 text-base leading-7 text-muted-foreground">{t("每間都標示了線上、電話或現場的預約方式。")}</p>
      </div>
      <Button href={l("/search")} variant="outline" size="lg">{t("瀏覽所有院所")}</Button>
    </div>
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
              class="group flex h-full flex-col overflow-hidden rounded-3xl transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring {COLORS[clinic.facility_type ?? ""] ?? "bg-muted"}"
            >
              {#if clinic.images?.[0]}<img src={clinic.images[0]} alt={t("{0}院所環境", [clinic.clinic_name])} loading="lazy" class="aspect-[16/9] w-full object-cover" />{/if}
              <div class="flex flex-1 flex-col gap-3 p-6">
              <div class="flex items-center justify-between gap-3">
              <ClinicLogo logo={clinic.logo} name={clinic.clinic_name} />
              {#if clinic.facility_type}<span class="rounded-full bg-card px-3 py-1 text-xs">{t(FACILITY_TYPE_LABELS[clinic.facility_type])}</span>{/if}
              </div>
              <h3 class="text-xl font-semibold">{clinic.clinic_name}</h3>
              <p class="text-sm">
                {t(clinic.city) || t("地點請見院所資訊")}
              </p>
              {#if clinic.service_names?.length}<p class="text-sm leading-6">{clinic.service_names.slice(0, 3).join("・")}</p>{/if}
              <p class="mt-auto pt-2 text-sm font-semibold">
                {clinic.online_booking_enabled === true
                  ? t("可線上預約")
                  : clinic.phone_booking_enabled
                    ? t("電話／現場預約")
                    : t("查看到訪方式")}
              </p>
              <span class="border-t border-foreground/15 pt-3 text-sm group-hover:underline">{t("認識院所與服務")}</span>
              </div>
            </a>
          </li>{/each}
        <!-- 不滿一排時，空位直接邀請院所加入 -->
        {#if clinics.length < 3}<li>
            <a
              href={l("/join")}
              class="flex h-full min-h-44 flex-col justify-end rounded-3xl border-2 border-dashed border-primary/50 p-6 transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span class="text-xl font-semibold">{t("你的院所，也可以在這裡。")}</span>
              <span class="mt-1.5 text-sm leading-6 text-muted-foreground">{t("建立院所頁不用等審核，開通後自己決定何時公開。")}</span>
              <span class="mt-4 text-sm font-medium text-primary">{t("了解院所加入方式")}</span>
            </a>
          </li>{/if}
      </ul>{/if}
  </div>
</section>
