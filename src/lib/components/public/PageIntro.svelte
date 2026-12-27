<script lang="ts">
	import { delocalize, l, t } from "#lib/i18n.ts";
	import { page } from "$app/state";

	/** 客服與政策頁共用頁首：四頁互相切換的分頁，加上大標題 */
	let { title }: { title: string } = $props();

	const PAGES = [
		{ href: "/support", label: "客服與支援" },
		{ href: "/privacy", label: "隱私權政策" },
		{ href: "/terms", label: "服務條款" },
		{ href: "/refund", label: "退款政策" },
	];
	const pathname = $derived<string>(delocalize(page.url.pathname));
</script>

<div class="border-b border-border bg-card">
	<nav aria-label={t("客服與政策")} class="mx-auto grid w-full max-w-3xl grid-cols-4 sm:flex sm:gap-2 sm:px-3">
		{#each PAGES as { href, label } (href)}
			{@const active = pathname === href}
			<a
				href={l(href)}
				aria-current={active ? "page" : undefined}
				class={[
					"flex min-h-14 items-center justify-center border-b-2 px-1 text-center text-[13px] leading-snug font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-3 sm:text-sm",
					active ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
				]}>{t(label)}</a
			>
		{/each}
	</nav>
</div>
<div class="mx-auto w-full max-w-3xl px-4 pt-8 sm:px-6 sm:pt-12">
	<h1 class="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{title}</h1>
</div>
