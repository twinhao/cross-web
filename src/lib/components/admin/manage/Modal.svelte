<script lang="ts">
  import type { Snippet } from "svelte";
  import * as Dialog from "#lib/components/ui/dialog/index.ts";
  let {
    open = $bindable(false),
    title,
    description = "",
    busy = false,
    children,
  }: {
    open?: boolean;
    title: string;
    description?: string;
    busy?: boolean;
    children: Snippet;
  } = $props();
</script>

<Dialog.Root bind:open>
  <Dialog.Content
    class="admin-dialog flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
    showCloseButton={!busy}
    onInteractOutside={(e) => {
      if (busy) e.preventDefault();
    }}
    onEscapeKeydown={(e) => {
      if (busy) e.preventDefault();
    }}
  >
    <Dialog.Header
      class="shrink-0 gap-1.5 px-6 pt-6 pb-2 text-left"
    >
      <Dialog.Title class="text-xl font-semibold tracking-tight">
        {title}
      </Dialog.Title>{#if description}<Dialog.Description class="pr-5 text-sm leading-6">
        {description}
      </Dialog.Description>{/if}
    </Dialog.Header>
    <div class="admin-form min-h-0 overflow-y-auto px-6 pt-4 pb-6">
      {@render children()}
    </div>
  </Dialog.Content>
</Dialog.Root>
