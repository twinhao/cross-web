<script lang="ts">
	import { t } from "#lib/i18n.ts";
  import Check from "@lucide/svelte/icons/check";
  import { Button } from "#lib/components/ui/button/index.js";
  import { inkOn } from "#lib/color-contrast.ts";
  import { getServicePriceBadge } from "#lib/service-price.ts";
  import type { ServiceOption } from "#lib/types/booking.ts";
  import type { PaymentType } from "#lib/types/clinic.ts";
  let { service, isSelected, onSelect, primaryColor = "#1d4ed8", paymentType }: {
    service: ServiceOption; isSelected: boolean; onSelect: (service: ServiceOption) => void; primaryColor?: string; paymentType?: PaymentType;
  } = $props();
  const priceBadge = $derived(getServicePriceBadge(service.price, paymentType, service.show_price));
</script>
<Button type="button" variant="outline" aria-pressed={isSelected} onclick={() => onSelect(service)} class="h-auto min-h-24 w-full items-start justify-start gap-4 rounded-2xl bg-card p-4 text-left sm:gap-5 sm:p-5 whitespace-normal shadow-none transition-colors hover:bg-muted/40" style={isSelected ? `border-color:${primaryColor};background-color:color-mix(in srgb, ${primaryColor} 14%, var(--card))` : undefined}>
  <span class="flex w-16 shrink-0 flex-col items-center rounded-xl py-2.5 text-xs font-normal" style:background-color={`color-mix(in srgb, ${primaryColor} var(--slot-mix), var(--card))`}><strong class="text-2xl leading-7 font-bold tabular-nums">{service.duration_minutes}</strong>{t("分鐘")}</span>
  <div class="min-w-0 flex-1">
    <h3 class="text-lg font-semibold leading-6 break-words">{service.name}</h3>
    {#if service.description}<p class="mt-1.5 text-sm leading-6 font-normal text-muted-foreground">{t(service.description)}</p>{/if}
    {#if priceBadge}<p class="mt-2 text-base font-semibold tabular-nums">{t(priceBadge.label)}</p>{/if}
  </div>
  <span class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border" style:background-color={isSelected ? primaryColor : undefined} style:border-color={isSelected ? primaryColor : undefined} style:color={isSelected ? inkOn(primaryColor) : undefined}>{#if isSelected}<Check class="size-3"/>{/if}</span>
</Button>
