<script lang="ts">
	import Languages from "@lucide/svelte/icons/languages";
	import { page } from "$app/state";
	import { Button } from "#lib/components/ui/button/index.js";
	import { locale, localizeHref } from "#lib/i18n.ts";

	// 中英切換：連到同一頁的另一語言網址（保留查詢參數）
	let { class: className = "" }: { class?: string } = $props();
	const en = $derived(locale() === "en");
	const href = $derived(localizeHref(page.url.pathname + page.url.search, en ? "zh-TW" : "en"));
</script>

<Button
	{href}
	variant="ghost"
	size="sm"
	hreflang={en ? "zh-Hant-TW" : "en"}
	lang={en ? "zh-Hant-TW" : "en"}
	aria-label={en ? "切換為中文" : "Switch to English"}
	class={`min-h-11 gap-1.5 px-2.5 ${className}`}
>
	<Languages class="size-4" aria-hidden="true" />
	<span>{en ? "中文" : "EN"}</span>
</Button>
