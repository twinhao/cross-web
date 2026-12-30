<script lang="ts">
  import { Popover } from "bits-ui";
  import { t } from "#lib/i18n.ts";
  import * as PopoverUi from "../popover/index.ts";

  /** 次要說明收在這裡：點一下才展開。會造成後果或容易弄錯的事，請直接寫在畫面上。 */
  let { label, text, id = undefined }: { label: string; text: string; id?: string } = $props();
</script>

{#snippet buddy(size: string)}
  <!-- 驚嘆號小精靈：一撇是身體，圓點是腳 -->
  <svg viewBox="0 0 24 24" class={size} aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="var(--event-sun)" />
    <rect x="8" y="3.4" width="8" height="12" rx="4" fill="var(--event-sun-bar)" />
    <circle cx="12" cy="19" r="2" fill="var(--event-sun-bar)" />
    <circle cx="10.4" cy="7.6" r="1" fill="#fff" /><circle cx="13.6" cy="7.6" r="1" fill="#fff" />
    <path d="M10.6 10.6q1.4 1.5 2.8 0" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" />
  </svg>
{/snippet}

{#if id}<span {id} class="sr-only">{text}</span>{/if}
<PopoverUi.Root>
  <Popover.Trigger
    type="button"
    data-slot="hint"
    aria-label={t("說明：{0}", [label])}
    class="hint-buddy relative inline-grid size-6 shrink-0 place-items-center rounded-full align-middle after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
  >{@render buddy("size-6")}</Popover.Trigger>
  <PopoverUi.Content side="bottom" align="start" collisionPadding={16} aria-label={label} class="w-[min(20rem,calc(100vw-2rem))]">
    <div class="flex items-start gap-3">
      {@render buddy("size-9 shrink-0")}
      <div class="min-w-0"><p class="font-semibold">{label}</p><p class="mt-1 leading-6 text-muted-foreground">{text}</p></div>
    </div>
  </PopoverUi.Content>
</PopoverUi.Root>
