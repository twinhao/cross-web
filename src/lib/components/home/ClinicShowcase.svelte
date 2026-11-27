<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
  import { onMount } from "svelte";
  import { imageCredits } from "#lib/demo/data.ts";
  let interactive = $state(false);
  onMount(() => { interactive = true; });
  import { Card, CardContent } from "#lib/components/ui/card/index.ts";
  import { Button } from "#lib/components/ui/button/index.ts";
  import * as Tabs from "#lib/components/ui/tabs/index.ts";
  import { CalendarDays, CircleCheck } from "@lucide/svelte";
</script>

<section
  id="product-preview"
  class="home-container scroll-mt-20 py-8 sm:scroll-mt-24 sm:py-20"
  aria-labelledby="preview-title"
>
  <p class="home-eyebrow">{t("院所門面與日常管理")}</p>
  <h2 id="preview-title" class="home-heading mt-3">
    {t("客人容易預約，團隊清楚安排。")}
  </h2>
  <p class="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:mt-4">
    {t("對外介紹服務與專業團隊，對內集中處理預約、排班與客戶資料。下方使用虛構資料示意，不是實際院所或預約。")}
  </p>
  <Tabs.Root value="storefront" class="mt-5 sm:mt-7">
    <Tabs.List class="grid h-auto w-full grid-cols-2 sm:w-fit">
      <Tabs.Trigger disabled={!interactive} value="storefront" aria-label={t("客人看到的門面")} class="min-h-11">
        <span class="sm:hidden">{t("院所門面")}</span><span class="hidden sm:inline">{t("客人看到的門面")}</span>
      </Tabs.Trigger><Tabs.Trigger disabled={!interactive} value="workspace" aria-label={t("團隊使用的工作台")} class="min-h-11">
        <span class="sm:hidden">{t("管理工作台")}</span><span class="hidden sm:inline">{t("團隊使用的工作台")}</span>
      </Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="storefront" class="mt-5">
      <Card class="gap-0 py-0">
        <CardContent class="grid gap-5 p-4 sm:gap-7 sm:p-9 lg:grid-cols-2">
          <div>
            <span
              class="inline-flex rounded-full bg-accent px-3 py-1 text-xs text-primary"
            >
              {t("虛構門面示意")}
            </span>
            <img src={`/demo/interior-${imageCredits[0].id}.jpg`} alt={t("澄光示範院所的素材空間照片")} width="600" height="400" loading="lazy" class="mt-4 aspect-[3/2] w-full rounded-xl object-cover sm:mt-6" />
            <h3 class="mt-3 text-xl font-semibold sm:mt-4 sm:text-2xl">{t("澄光美學診所｜示範")}</h3>
            <p class="mt-3 text-sm leading-7 text-muted-foreground">
              {t("院所介紹、品牌 Logo、專業團隊、服務與交通資訊，整合成專屬公開頁。價格可依服務設定是否公開。")}
            </p>
            <Button
              href={l("/demo")}
              variant="outline"
              class="mt-5 min-h-11"
            >
              {t("體驗示範門面")}
            </Button>
            <p class="mt-2 text-xs text-muted-foreground">
              {t("示範院所僅供體驗，不建立實際預約。")}
            </p>
          </div>
          <!-- self-start：右欄依內容高度，不被左欄照片撐出大片空白 -->
          <div class="space-y-3 self-start rounded-2xl bg-muted/50 p-3 sm:p-5">
            <p class="text-sm font-semibold">{t("服務與預約方式")}</p>
            {#each [{ title: t("初次諮詢"), time: t("30 分鐘") }, { title: t("療程諮詢"), time: t("45 分鐘") }, { title: t("保養追蹤諮詢"), time: t("30 分鐘") }] as service (service.title)}<div
                class="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card p-3 sm:p-4"
              >
                <div>
                  <p class="text-sm font-medium">{t(service.title)}</p>
                  <p class="mt-1 text-xs text-muted-foreground">
                    {t("{0} · 示意服務", [service.time])}
                  </p>
                </div>
                <CalendarDays class="size-5 text-primary" />
              </div>{/each}
            <div class="flex flex-wrap gap-2 pt-1">
              {#each [t("線上預約"), t("電話預約"), t("現場預約")] as method (method)}
                <span class="inline-flex items-center gap-1 rounded-full border bg-card px-3 py-1 text-xs"><CircleCheck class="size-3.5 text-primary" aria-hidden="true" />{method}</span>
              {/each}
            </div>
            <p class="text-sm leading-7 text-muted-foreground">
              {t("實際頁面依方案顯示線上預約，或院所允許的電話／現場預約。")}
            </p>
          </div>
        </CardContent>
      </Card>
    </Tabs.Content>
    <Tabs.Content value="workspace" class="mt-5">
      <Card class="gap-0 py-0">
        <CardContent class="grid gap-5 p-4 sm:gap-7 sm:p-9 lg:grid-cols-2">
          <div>
            <span
              class="inline-flex rounded-full bg-accent px-3 py-1 text-xs text-primary"
            >
              {t("虛構工作台示意")}
            </span>
            <h3 class="mt-4 text-xl font-semibold sm:mt-6 sm:text-2xl">{t("從今日預約開始工作。")}</h3>
            <p class="mt-3 text-sm leading-7 text-muted-foreground">
              {t("查看預約與處理狀態、安排人員班表；需要更新門面時，從院所設定編輯，直接查看公開頁與分享。")}
            </p>
            <ul class="mt-4 space-y-3 text-sm sm:mt-5">
              {#each [t("今日預約與客戶資訊"), t("人員、服務對應與排班"), t("院所介紹、服務與價格公開設定")] as text (text)}<li
                  class="flex gap-2"
                >
                  <CircleCheck class="size-4 shrink-0 text-primary" />{text}
                </li>{/each}
            </ul>
            <Button href={l("/demo?mode=admin&tab=today")} variant="outline" class="mt-5 min-h-11">{t("親自操作示範後台")}</Button>
          </div>
          <div class="space-y-3 rounded-2xl bg-muted/50 p-3 sm:p-5">
            <p class="text-sm font-semibold">{t("今日工作台 · 示意資料")}</p>
            {#each [{ time: "10:00", name: t("示範客戶 A"), service: t("初次諮詢") }, { time: "14:30", name: t("示範客戶 B"), service: t("療程諮詢") }] as appointment (appointment.time)}<div
                class="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3 sm:p-4"
              >
                <div>
                  <p class="text-sm font-semibold">
                    {appointment.time} · {appointment.name}
                  </p>
                  <p class="mt-1 text-xs text-muted-foreground">
                    {appointment.service}
                  </p>
                </div>
                <span
                  class="rounded-full bg-accent px-3 py-1 text-xs text-primary"
                >
                  {t("已預約")}
                </span>
              </div>{/each}
            <p class="text-xs leading-6 text-muted-foreground">
              {t("可用管理功能依院所方案與角色提供。")}
            </p>
          </div>
        </CardContent>
      </Card>
    </Tabs.Content>
  </Tabs.Root>
</section>
