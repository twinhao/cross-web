<script lang="ts">
  import AdminEmpty from "../layout/AdminEmpty.svelte";
  import AdminSkeleton from "../layout/AdminSkeleton.svelte";
  import * as Dialog from "#lib/components/ui/dialog/index.ts";
  import * as Field from "#lib/components/ui/field/index.ts";
  import { Checkbox } from "#lib/components/ui/checkbox/index.ts";
  const formId = $props.id();

  import { adminUsersApi } from "#lib/api/admin/users.ts";
  import { adminClinicsApi } from "#lib/api/admin/clinics.ts";
  import { isStaffRole, requiresFacility } from "#lib/auth/roles.ts";
  import { apiMessage } from "#lib/admin/scheduling.ts";
  import { Button } from "#lib/components/ui/button/index.ts";
  import * as Popover from "#lib/components/ui/popover/index.ts";
  import * as Tabs from "#lib/components/ui/tabs/index.ts";
  import { Input } from "#lib/components/ui/input/index.ts";
  import Modal from "./Modal.svelte";
  import Feedback from "./Feedback.svelte";
  import Subscription from "./Subscription.svelte";
  import UserEditor from "./UserEditor.svelte";
  import type { AdminUser, Role } from "#lib/types/user.ts";
  import type { MedicalFacility } from "#lib/types/clinic.ts";
  let users = $state<AdminUser[]>([]),
    roles = $state<Role[]>([]),
    facilities = $state<MedicalFacility[]>([]),
    loading = $state(true),
    error = $state(""),
    message = $state(""),
    revision = $state(0),
    search = $state(""),
    tab = $state("staff"),
    menu = $state(""),
    editor = $state(false),
    selected = $state<AdminUser | null>(null),
    action = $state<"roles" | "reset" | "delete" | null>(null),
    actionOpen = $state(false),
    roleIds = $state<string[]>([]),
    newPassword = $state(""),
    confirmPassword = $state(""),
    formError = $state(""),
    busy = $state(false),
    subscription = $state<MedicalFacility | null>(null),
    subscriptionOpen = $state(false);
  $effect(() => {
    const r = revision;
    void r;
    let live = true;
    loading = true;
    error = "";
    Promise.all([
      adminUsersApi.list(),
      adminUsersApi.getRoles(),
      adminClinicsApi.list(),
    ])
      .then(([u, r, f]) => {
        if (live) {
          users = u;
          roles = r;
          facilities = f;
        }
      })
      .catch((e) => {
        if (live) error = apiMessage(e, "帳號與參考資料載入失敗");
      })
      .finally(() => {
        if (live) loading = false;
      });
    return () => {
      live = false;
    };
  });
  const filtered = $derived(
    users.filter(
      (u) =>
        u.roles.some(isStaffRole) === (tab === "staff") &&
        u.email.toLowerCase().includes(search.trim().toLowerCase()),
    ),
  );
  const staffRoles = $derived(
    roles.filter((r) => r.is_active !== false && isStaffRole(r.name)),
  );
  function start(u: AdminUser, a: "roles" | "reset" | "delete") {
    menu = "";
    selected = u;
    action = a;
    roleIds = roles.filter((r) => u.roles.includes(r.name)).map((r) => r.id);
    newPassword = "";
    confirmPassword = "";
    formError = "";
    actionOpen = true;
  }
  async function perform(e?: SubmitEvent) {
    e?.preventDefault();
    if (!selected) return;
    formError = "";
    if (
      action === "roles" &&
      roles.some((r) => roleIds.includes(r.id) && requiresFacility(r.name)) &&
      !selected.facility_id
    ) {
      formError = "院所角色必須先綁定院所，請先編輯帳號。";
      return;
    }
    if (action === "reset" && newPassword !== confirmPassword) {
      formError = "兩次新密碼不一致";
      return;
    }
    busy = true;
    try {
      if (action === "roles")
        await adminUsersApi.setUserRoles(selected.id, roleIds);
      else if (action === "reset")
        await adminUsersApi.resetPassword(selected.id, newPassword);
      else if (action === "delete") await adminUsersApi.delete(selected.id);
      actionOpen = false;
      message = action === "reset" ? "密碼已重設" : "帳號設定已更新";
      revision++;
    } catch (e) {
      formError = apiMessage(e, "帳號操作失敗");
    } finally {
      busy = false;
    }
  }
</script>

<div class="space-y-5">
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">使用者管理</h1>
    </div>
    {#if tab === "staff"}<Button
        disabled={loading || !!error}
        onclick={() => {
          selected = null;
          editor = true;
        }}
      >
        新增員工帳號
      </Button>{/if}
  </div>
  <Tabs.Root bind:value={tab} class="gap-5">
  <div class="flex flex-wrap items-center gap-3">
    <Tabs.List aria-label="帳號類型">
      <Tabs.Trigger value="staff">後台員工（{users.filter((u) => u.roles.some(isStaffRole)).length}）</Tabs.Trigger>
      <Tabs.Trigger value="patient">民眾會員（{users.filter((u) => !u.roles.some(isStaffRole)).length}）</Tabs.Trigger>
    </Tabs.List>
    <Input class="min-w-0 flex-1 basis-60" aria-label="搜尋帳號" placeholder="搜尋電子郵件" bind:value={search} />
  </div>
  <Tabs.Content value={tab} class="space-y-5 outline-none">
  <Feedback {error} {message} />{#if error}<Button
      variant="outline"
      onclick={() => revision++}
    >
      重試使用者列表
    </Button>{/if}{#if loading}<AdminSkeleton
      label="載入使用者中…"
      variant="table"
    />{:else if !error}<ul class="divide-y rounded-2xl border bg-card">
      {#each filtered as u (u.id)}<li class="space-y-3 p-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="break-all font-semibold">{u.email}</h2>
              <p class="mt-1 text-sm text-muted-foreground">
                {u.is_active ? "啟用" : "停用"} · {u.phone_number || "電話未填"}
                · {u.facility_id
                  ? (facilities.find((f) => f.id === u.facility_id)?.name ??
                    "未知院所")
                  : "未綁定院所"}
              </p>
              <p class="mt-1 text-xs text-muted-foreground">
                {u.roles
                  .map(
                    (r) => roles.find((x) => x.name === r)?.display_name ?? r,
                  )
                  .join("、") || "無角色"} · 最近登入 {u.last_login
                  ? new Date(u.last_login).toLocaleString("zh-TW", {
                      timeZone: "Asia/Taipei",
                    })
                  : "尚未登入"} · 就診人 {u.member_patients_count ?? 0} 位
              </p>
            </div>
            <div class="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onclick={() => {
                  selected = u;
                  editor = true;
                }}
              >
                編輯帳號
              </Button><Popover.Root open={menu === u.id} onOpenChange={(open) => (menu = open ? u.id : "")}>
                <Popover.Trigger>{#snippet child({ props })}<Button {...props} data-slot="button" size="sm" variant="outline" aria-label="更多帳號操作">更多</Button>{/snippet}</Popover.Trigger>
                <Popover.Content align="end" collisionPadding={16} class="grid w-44 gap-1 rounded-2xl p-2" onCloseAutoFocus={(e) => { if (actionOpen || subscriptionOpen) e.preventDefault(); }}>
                  {#if tab === "staff"}<Button variant="ghost" class="justify-start" onclick={() => start(u, "roles")}>管理角色</Button>{/if}
                  <Button variant="ghost" class="justify-start" onclick={() => start(u, "reset")}>重設密碼</Button>
                  {#if u.facility_id}<Button
                      variant="ghost"
                      class="justify-start"
                      onclick={() => {
                        menu = "";
                        subscription = facilities.find((f) => f.id === u.facility_id) ?? null;
                        subscriptionOpen = !!subscription;
                      }}>院所訂閱／續約</Button>{/if}
                  <Button variant="ghost" class="justify-start text-destructive" onclick={() => start(u, "delete")}>刪除帳號</Button>
                </Popover.Content>
              </Popover.Root>
            </div>
          </div>
        </li>{:else}<li>
          <AdminEmpty
            title={search
              ? "沒有符合的帳號"
              : tab === "staff"
                ? "尚無後台員工"
                : "尚無民眾會員"}
            description={search
              ? "調整搜尋文字，或清除搜尋以查看目前分類的帳號。"
              : tab === "staff"
                ? "建立員工帳號，並指派角色與所屬院所。"
                : "民眾註冊會員後，帳號會顯示於此。"}
            search={!!search}
          >
            {#if search}<Button variant="outline" onclick={() => (search = "")}>
                清除帳號搜尋
              </Button>{:else if tab === "staff"}<Button
                onclick={() => {
                  selected = null;
                  editor = true;
                }}
              >
                建立第一個員工帳號
              </Button>{/if}
          </AdminEmpty>
        </li>{/each}
    </ul>{/if}
  </Tabs.Content>
  </Tabs.Root>
</div>
{#if editor}<UserEditor
    bind:open={editor}
    user={selected}
    roles={staffRoles}
    {facilities}
    onSaved={() => {
      revision++;
      message = "帳號已儲存";
    }}
  />{/if}
<Modal
  bind:open={actionOpen}
  title={action === "roles"
    ? "管理角色"
    : action === "reset"
      ? "重設密碼"
      : "刪除帳號"}
  description={(selected?.email ?? "") +
    (action === "delete" ? "・刪除後無法復原。" : "")}
  {busy}
>
  <form onsubmit={perform} class="space-y-4">
    <Feedback error={formError} />{#if action === "roles"}<Field.Set
        disabled={busy}
        class="gap-5"
      >
        {#each staffRoles as r (r.id)}<Field.Field
            orientation="horizontal"
            class="items-center gap-2.5"
          >
            <Checkbox
              id={[formId, "field-1", String(r.id)].join("-")}
              checked={roleIds.includes(r.id)}
              onCheckedChange={(checked) =>
                (roleIds = checked
                  ? [...roleIds, r.id]
                  : roleIds.filter((item) => item !== r.id))}
            /><Field.Label
              for={[formId, "field-1", String(r.id)].join("-")}
              class="cursor-pointer text-sm font-normal"
            >
              {r.display_name}
            </Field.Label>
          </Field.Field>{/each}
      </Field.Set>{:else if action === "reset"}<Field.Set
        disabled={busy}
        class="gap-5"
      >
        <Field.Field class="gap-2">
          <Field.Label
            for={[formId, "field-2"].join("-")}
            class="text-sm font-medium"
          >
            新密碼
          </Field.Label><Input
            type="password"
            bind:value={newPassword}
            minlength={8}
            autocomplete="new-password"
            required
            id={[formId, "field-2"].join("-")}
          />
        </Field.Field><Field.Field class="gap-2">
          <Field.Label
            for={[formId, "field-3"].join("-")}
            class="text-sm font-medium"
          >
            確認新密碼
          </Field.Label><Input
            type="password"
            bind:value={confirmPassword}
            minlength={8}
            autocomplete="new-password"
            required
            id={[formId, "field-3"].join("-")}
          />
        </Field.Field>
      </Field.Set>{/if}
    <Dialog.Footer class="admin-dialog-footer">
      <Button
        variant="outline"
        disabled={busy}
        onclick={() => (actionOpen = false)}
      >
        取消
      </Button><Button
        type="submit"
        variant={action === "delete" ? "destructive" : "default"}
        disabled={busy}
      >
        {action === "delete"
          ? "確認刪除帳號"
          : action === "reset"
            ? "確認重設密碼"
            : "儲存角色"}
      </Button>
    </Dialog.Footer>
  </form>
</Modal>
{#if subscription}<Modal
    bind:open={subscriptionOpen}
    title="院所訂閱與續約"
    description={subscription.name}
  >
    <Subscription
      facility={subscription}
      onUpdated={(f) => {
        subscription = f;
        facilities = facilities.map((x) => (x.id === f.id ? f : x));
      }}
    />
  </Modal>{/if}
