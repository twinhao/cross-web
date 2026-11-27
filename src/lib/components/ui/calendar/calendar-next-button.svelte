<script lang="ts">
	import { t } from "#lib/i18n.ts";
  import { Calendar as CalendarPrimitive } from "bits-ui";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import {
    buttonVariants,
    type ButtonVariant,
  } from "#lib/components/ui/button/index.js";
  import { cn } from "#lib/utils.js";

  let {
    ref = $bindable(null),
    class: className,
    children,
    variant = "ghost",
    ...restProps
  }: CalendarPrimitive.NextButtonProps & {
    variant?: ButtonVariant;
  } = $props();
</script>

{#snippet Fallback()}
  <ChevronRightIcon class={cn("cn-rtl-flip size-4", className)} />
{/snippet}

<CalendarPrimitive.NextButton
  bind:ref
  class={cn(
    buttonVariants({ variant }),
    "pointer-events-auto size-(--cell-size) bg-transparent p-0 select-none disabled:opacity-50",
    "rtl:rotate-180",
    className,
  )}
  {...restProps}
>
  {#snippet child({ props })}
    <button {...props} aria-label={restProps["aria-label"] ?? t("下個月")}>
      {#if children}{@render children?.()}{:else}{@render Fallback()}{/if}
    </button>
  {/snippet}
</CalendarPrimitive.NextButton>
