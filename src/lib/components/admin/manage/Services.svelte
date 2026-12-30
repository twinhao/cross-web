<script lang="ts">
  import Hint from "#lib/components/ui/hint/Hint.svelte";
  import { getAuth } from "#lib/auth/auth.svelte.ts";
  import { canManageFacility } from "#lib/auth/roles.ts";
  import AdminEmpty from "../layout/AdminEmpty.svelte";
  import AdminSkeleton from "../layout/AdminSkeleton.svelte";
  import * as Dialog from "#lib/components/ui/dialog/index.ts";
  import * as Field from "#lib/components/ui/field/index.ts";
  import { Input } from "#lib/components/ui/input/index.ts";
  import { Textarea } from "#lib/components/ui/textarea/index.ts";
  import { Checkbox } from "#lib/components/ui/checkbox/index.ts";
  const formId = $props.id();

  import Modal from "./Modal.svelte";
  import Feedback from "./Feedback.svelte";
  import { Button } from "#lib/components/ui/button/index.ts";
  import { adminClinicsApi } from "#lib/api/admin/clinics.ts";
  import { apiMessage } from "#lib/admin/scheduling.ts";
  import { clinicHref } from "#lib/admin/workspace.ts";
  import type { ApiService } from "#lib/types/clinic.ts";
  import { Badge } from "#lib/components/ui/badge/index.ts";
  let { facilityId }: { facilityId: string } = $props();
  let rows = $state<ApiService[]>([]),
    loading = $state(true),
    error = $state(""),
    formError = $state(""),
    message = $state(""),
    revision = $state(0),
    editor = $state(false),
    selected = $state<ApiService | null>(null),
    remove = $state(false),
    busy = $state(false),
    name = $state(""),
    description = $state(""),
    price = $state<number | undefined>(0),
    showPrice = $state(true),
    duration = $state<number | undefined>(30),
    active = $state(true),
    needs = $state<string[]>([]),
    buffer = $state<number | undefined>(0),
    // 可選的診間／設備分類（只列啟用中的）；載入失敗不影響服務設定
    categories = $state<string[]>([]);
  $effect(() => {
    void revision;
    adminClinicsApi.resources
      .list(facilityId)
      .then((v) => (categories = [...new Set(v.filter((r) => r.is_active).map((r) => r.category))]))
      .catch(() => (categories = []));
  });
  const needLabel = (s: ApiService) =>
    s.resource_categories?.length
      ? `需要 ${s.resource_categories.join("、")}${s.buffer_minutes ? `，結束後清潔 ${s.buffer_minutes} 分鐘` : ""}`
      : "";
  $effect(() => {
    const id = facilityId,
      r = revision;
    void r;
    let live = true;
    loading = true;
    error = "";
    adminClinicsApi.services
      .list(id)
      .then((v) => {
        if (live) rows = v;
      })
      .catch((e) => {
        if (live) error = apiMessage(e, "無法載入服務");
      })
      .finally(() => {
        if (live) loading = false;
      });
    return () => {
      live = false;
    };
  });
  function edit(s: ApiService | null) {
    selected = s;
    name = s?.service_name ?? "";
    description = s?.description ?? "";
    price = s?.price ?? 0;
    showPrice = s?.show_price ?? true;
    duration = s?.duration_minutes ?? 30;
    active = s?.is_active ?? true;
    needs = [...(s?.resource_categories ?? [])];
    buffer = s?.buffer_minutes ?? 0;
    formError = "";
    editor = true;
  }
  async function save(e: SubmitEvent) {
    e.preventDefault();
    busy = true;
    formError = "";
    try {
      const data = {
        service_name: name.trim(),
        description: description.trim(),
        price: price ?? 0,
        show_price: showPrice,
        duration_minutes: duration ?? 30,
        resource_categories: needs,
        buffer_minutes: needs.length ? (buffer ?? 0) : 0,
      };
      if (selected)
        await adminClinicsApi.services.update(facilityId, selected.id, {
          ...data,
          is_active: active,
        });
      else await adminClinicsApi.services.create(facilityId, data);
      editor = false;
      revision++;
      message = "服務已儲存";
    } catch (e) {
      formError = apiMessage(e, "服務儲存失敗");
    } finally {
      busy = false;
    }
  }
  async function del() {
    if (!selected) return;
    busy = true;
    formError = "";
    try {
      await adminClinicsApi.services.delete(facilityId, selected.id);
      remove = false;
      revision++;
      message = "服務已刪除";
    } catch (e) {
      formError = apiMessage(e, "服務刪除失敗");
    } finally {
      busy = false;
    }
  }
  const auth = getAuth();
  const canManage = $derived(canManageFacility(auth.user, facilityId));
</script>

<div class="space-y-4">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex items-center gap-2"><h2 class="font-semibold">服務項目</h2><Hint label="怎麼開放預約" text="先到「人員服務對應」指定誰能做這項服務，再排班，客人就能預約。" /></div>
    {#if canManage}<div class="flex flex-wrap gap-2"><Button variant="outline" href={clinicHref(facilityId, "personnel")}>人員服務對應</Button><Button onclick={() => edit(null)}>新增服務</Button></div>{/if}
  </div>
  {#if !canManage}<p class="text-sm text-muted-foreground">服務資料為唯讀，修改請洽院所管理員。</p>{/if}
  <Feedback {error} {message} />{#if error}<Button
      variant="outline"
      onclick={() => revision++}
    >
      重試服務列表
    </Button>{/if}{#if loading}<AdminSkeleton
      label="載入服務中…"
      variant="list"
    />{:else if !error}<ul class="divide-y rounded-2xl border bg-card">
      {#each rows as s (s.id)}<li
          class="flex flex-wrap items-center justify-between gap-4 p-5"
        >
          <div>
            <h3 class="font-semibold">
              {s.service_name}{s.is_active ? "" : "（停用）"}
            </h3>
            <p class="mt-1 text-sm text-muted-foreground">
              {s.duration_minutes} 分鐘 · {s.show_price === false
                ? "不公開價格"
                : `NT$ ${Number(s.price).toLocaleString("zh-TW")}`}
            </p>
            {#if needLabel(s)}<Badge variant="secondary" class="mt-2">{needLabel(s)}</Badge>{/if}
            <p class="mt-2 whitespace-pre-wrap text-sm">{s.description}</p>
          </div>
          {#if canManage}<div class="flex gap-2">
            <Button variant="outline" onclick={() => edit(s)}>
              編輯服務
            </Button><Button
              variant="ghost"
              onclick={() => {
                selected = s;
                formError = "";
                remove = true;
              }}
            >
              刪除
            </Button>
          </div>{/if}
        </li>{:else}<li>
          <AdminEmpty
            title="尚無服務項目"
            description="先建立諮詢或療程，設定時長及是否公開價格，再到人員設定指派服務。"
          >
            {#if canManage}<Button onclick={() => edit(null)}>建立第一個服務</Button>{/if}
          </AdminEmpty>
        </li>{/each}
    </ul>{/if}
</div>
<Modal bind:open={editor} title={selected ? "編輯服務" : "新增服務"} {busy}>
  <form onsubmit={save} class="space-y-4">
    <Feedback error={formError} /><Field.Set disabled={busy} class="gap-5">
      <Field.Field class="gap-2">
        <Field.Label
          for={[formId, "field-1"].join("-")}
          class="text-sm font-medium"
        >
          服務名稱
        </Field.Label><Input
          bind:value={name}
          required
          id={[formId, "field-1"].join("-")}
        />
      </Field.Field><Field.Field class="gap-2">
        <Field.Label
          for={[formId, "field-2"].join("-")}
          class="text-sm font-medium"
        >
          服務說明
        </Field.Label><Textarea
          bind:value={description}
          id={[formId, "field-2"].join("-")}
        ></Textarea>
      </Field.Field>
      <Field.Field
        orientation="horizontal"
        class="items-center justify-between gap-4 rounded-xl border border-border p-4"
      >
        <div class="space-y-1.5">
          <Field.Label
            for={`${formId}-show-price`}
            class="cursor-pointer text-sm font-medium"
          >
            對客戶顯示價格
          </Field.Label>
          <p
            id={`${formId}-price-hint`}
            class="text-xs leading-6 text-muted-foreground"
          >
            關閉後客人看不到金額，後台仍會保留。
          </p>
        </div>
        <Checkbox
          id={`${formId}-show-price`}
          bind:checked={showPrice}
          aria-describedby={`${formId}-price-hint`}
        />
      </Field.Field>
      <div class="grid grid-cols-2 gap-4">
        <Field.Field class="gap-2">
          <Field.Label
            for={[formId, "field-3"].join("-")}
            class="text-sm font-medium"
          >
            價格（元）
          </Field.Label><Input
            type="number"
            min="0"
            step="1"
            bind:value={price}
            required={showPrice}
            id={[formId, "field-3"].join("-")}
          />
        </Field.Field><Field.Field class="gap-2">
          <Field.Label
            for={[formId, "field-4"].join("-")}
            class="text-sm font-medium"
          >
            服務時長（分鐘）
          </Field.Label><Input
            type="number"
            min="1"
            max="1440"
            step="1"
            bind:value={duration}
            required
            id={[formId, "field-4"].join("-")}
          />
        </Field.Field>
      </div>
      <Field.Set class="gap-3 rounded-xl border border-border p-4">
        <Field.Legend variant="label" class="text-sm font-medium">需要的診間或設備</Field.Legend>
        {#if categories.length}
          <div class="flex flex-wrap gap-x-5 gap-y-2.5">
            {#each [...new Set([...categories, ...needs])] as c, i (c)}
              <Field.Field orientation="horizontal" class="w-auto items-center gap-2">
                <Checkbox
                  id={`${formId}-need-${i}`}
                  checked={needs.includes(c)}
                  onCheckedChange={(on) => (needs = on ? [...needs, c] : needs.filter((x) => x !== c))}
                /><Field.Label for={`${formId}-need-${i}`} class="cursor-pointer text-sm font-normal">{c}{categories.includes(c) ? "" : "（已無可用）"}</Field.Label>
              </Field.Field>
            {/each}
          </div>
          {#if needs.length}<Field.Field class="gap-2">
            <Field.Label for={`${formId}-buffer`} class="text-sm font-medium">結束後清潔準備（分鐘）</Field.Label>
            <Input id={`${formId}-buffer`} type="number" min="0" max="240" step="5" bind:value={buffer} aria-describedby={`${formId}-buffer-hint`} />
            <p id={`${formId}-buffer-hint`} class="text-xs leading-6 text-muted-foreground">只占診間或設備，不占人員時間。</p>
          </Field.Field>{/if}
        {:else}
          <p class="text-xs leading-6 text-muted-foreground">需要固定診間或儀器才設定，先到「<a class="underline underline-offset-4" href={clinicHref(facilityId, "resources")}>診間與設備</a>」建立。</p>
        {/if}
      </Field.Set>
      {#if selected}<Field.Field
          orientation="horizontal"
          class="items-center gap-2.5"
        >
          <Checkbox
            bind:checked={active}
            id={[formId, "field-5"].join("-")}
          /><Field.Label
            for={[formId, "field-5"].join("-")}
            class="cursor-pointer text-sm font-normal"
          >
            啟用服務
          </Field.Label>
        </Field.Field>{/if}
    </Field.Set>
    <Dialog.Footer class="admin-dialog-footer">
      <Button
        variant="outline"
        disabled={busy}
        onclick={() => (editor = false)}
      >
        取消
      </Button><Button type="submit" disabled={busy}>儲存服務</Button>
    </Dialog.Footer>
  </form>
</Modal>
<Modal
  bind:open={remove}
  title="刪除服務"
  description={"確認刪除「" + (selected?.service_name ?? "") + "」？"}
  {busy}
>
  <Feedback error={formError} />
  <div class="mt-4 flex justify-end gap-2">
    <Button variant="outline" disabled={busy} onclick={() => (remove = false)}>
      取消
    </Button><Button variant="destructive" disabled={busy} onclick={del}>
      確認刪除
    </Button>
  </div>
</Modal>
