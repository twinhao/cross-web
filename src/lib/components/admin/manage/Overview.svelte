<script lang="ts">
  import AdminSkeleton from "../layout/AdminSkeleton.svelte";
  import { Building2, ArrowRight } from "@lucide/svelte";
  import * as Avatar from "#lib/components/ui/avatar/index.ts";
  import * as Table from "#lib/components/ui/table/index.ts";
  import * as Empty from "#lib/components/ui/empty/index.ts";
  import { Badge } from "#lib/components/ui/badge/index.ts";
  import * as Card from "#lib/components/ui/card/index.ts";

  import { adminClinicsApi } from "#lib/api/admin/clinics.ts";
  import { apiMessage } from "#lib/admin/scheduling.ts";
  import {
    PLAN_LABELS,
    isExpired,
    daysUntilExpiry,
  } from "#lib/feature-access.ts";
  import { FACILITY_TYPE_LABELS } from "#lib/constants/clinic-constants.ts";
  import { isDemoClinic } from "#lib/clinic-discovery.ts";
  import { Button } from "#lib/components/ui/button/index.ts";
  import Feedback from "./Feedback.svelte";
  import type { MedicalFacility } from "#lib/types/clinic.ts";
  let rows = $state<MedicalFacility[]>([]),
    loading = $state(true),
    error = $state(""),
    revision = $state(0);
  $effect(() => {
    const r = revision;
    void r;
    let live = true;
    loading = true;
    error = "";
    adminClinicsApi
      .list()
      .then((v) => {
        if (live) rows = v.filter((facility) => !isDemoClinic(facility.id));
      })
      .catch((e) => {
        if (live) error = apiMessage(e, "院所概況載入失敗");
      })
      .finally(() => {
        if (live) loading = false;
      });
    return () => {
      live = false;
    };
  });
  const stats = $derived([
    { label: "總院所數", value: rows.length },
    { label: "啟用中院所", value: rows.filter((f) => f.is_active).length },
    {
      label: "有效付費院所",
      value: rows.filter(
        (f) =>
          f.subscription_plan !== "free" &&
          f.subscription_status === "active" &&
          !isExpired(f.subscription_expires_at),
      ).length,
    },
    {
      label: "7 天內到期",
      value: rows.filter((f) => {
        const d = daysUntilExpiry(f.subscription_expires_at);
        return d !== null && d >= 0 && d <= 7;
      }).length,
    },
  ]);
  const distributions = $derived([
    { title: "方案", items: Object.entries(PLAN_LABELS).map(([key, label]) => ({ label, total: rows.filter((f) => f.subscription_plan === key).length })) },
    { title: "院所類型", items: Object.entries(FACILITY_TYPE_LABELS).map(([key, label]) => ({ label, total: rows.filter((f) => f.facility_type === key).length })) },
  ]);
</script>

<div class="space-y-7">
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">總覽</h1>
    </div>
  </div>
  <Feedback {error} />{#if error}<Button
      variant="outline"
      onclick={() => revision++}
    >
      重試總覽
    </Button>{/if}{#if loading}<AdminSkeleton
      label="載入平台概況中…"
      variant="dashboard"
    />{:else if !error}
    <dl class="admin-strip grid-cols-2 lg:grid-cols-4">
      {#each stats as stat (stat.label)}<div class="p-5">
          <dt class="text-sm font-medium">{stat.label}</dt>
          <dd class="mt-2 text-3xl font-bold tabular-nums">{stat.value}</dd>
        </div>{/each}
    </dl>
    <div class="grid gap-5 lg:grid-cols-2">
      {#each distributions as chart (chart.title)}<Card.Root class="gap-5">
          <Card.Header><Card.Title class="text-sm">{chart.title}</Card.Title></Card.Header>
          <Card.Content class="space-y-4">
            {#each chart.items as item (item.label)}<div>
                <div class="mb-2 flex items-center justify-between text-sm">
                  <span>{item.label}</span>
                  <span class="tabular-nums text-muted-foreground">{item.total} 間</span>
                </div>
                <div class="h-2 overflow-hidden rounded-full bg-muted">
                  <div class="h-full rounded-full bg-primary/80" style:width={(item.total / Math.max(1, rows.length)) * 100 + "%"}></div>
                </div>
              </div>{/each}
          </Card.Content>
        </Card.Root>{/each}
    </div>
    <Card.Root class="gap-0 overflow-hidden pb-0">
      <Card.Header class="pb-5">
        <div class="flex items-center justify-between gap-3">
          <div class="space-y-1.5">
            <Card.Title class="text-sm">
              最近加入院所
            </Card.Title>
          </div>
          <Button
            variant="ghost"
            size="sm"
            href="/admin/clinics"
            class="gap-1 text-xs text-muted-foreground"
          >
            查看全部<ArrowRight class="size-3.5" />
          </Button>
        </div>
      </Card.Header>{#if rows.length}<div class="border-t border-border/60">
          <Table.Root>
            <Table.Header class="bg-muted/30">
              <Table.Row>
                <Table.Head class="pl-6">院所</Table.Head><Table.Head
                  class="hidden sm:table-cell"
                >
                  加入日期
                </Table.Head><Table.Head>方案</Table.Head><Table.Head
                  class="pr-6 text-right"
                >
                  狀態
                </Table.Head>
              </Table.Row>
            </Table.Header><Table.Body>
              {#each [...rows]
                .sort((a, b) => b.created_at.localeCompare(a.created_at))
                .slice(0, 5) as f (f.id)}<Table.Row>
                  <Table.Cell class="pl-6">
                    <a
                      href={"/admin/clinics/" + f.id}
                      class="flex items-center gap-3"
                    >
                      <Avatar.Root class="size-10 rounded-2xl">
                        <Avatar.Image
                          src={f.logo_url ?? undefined}
                          alt={f.name}
                          class="object-contain"
                        /><Avatar.Fallback
                          class="rounded-2xl bg-primary/7 text-sm text-primary"
                        >
                          {f.name.slice(0, 1)}
                        </Avatar.Fallback>
                      </Avatar.Root>
                      <span
                        class="max-w-48 truncate text-sm font-semibold hover:text-primary"
                      >
                        {f.name}
                      </span>
                    </a>
                  </Table.Cell><Table.Cell
                    class="hidden text-xs tabular-nums text-muted-foreground sm:table-cell"
                  >
                    {f.created_at.slice(0, 10)}
                  </Table.Cell><Table.Cell>
                    <Badge variant="outline">
                      {PLAN_LABELS[f.subscription_plan]}
                    </Badge>
                  </Table.Cell><Table.Cell class="pr-6 text-right">
                    <Badge variant={f.is_active ? "secondary" : "outline"}>
                      {f.is_active ? "啟用" : "停用"}
                    </Badge>
                  </Table.Cell>
                </Table.Row>{/each}
            </Table.Body>
          </Table.Root>
        </div>{:else}<Empty.Root class="border-t border-border/60 py-12">
          <Empty.Header>
            <Empty.Media variant="icon"><Building2 /></Empty.Media><Empty.Title>
              尚無院所
            </Empty.Title><Empty.Description>
              到「院所管理」新增第一間院所。
            </Empty.Description>
          </Empty.Header>
        </Empty.Root>{/if}
    </Card.Root>{/if}
</div>
