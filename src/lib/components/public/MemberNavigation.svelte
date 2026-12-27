<script lang="ts">
	import { delocalize, l, t } from "#lib/i18n.ts";
	import Heart from "@lucide/svelte/icons/heart";
	import UserRound from "@lucide/svelte/icons/user-round";
	import Users from "@lucide/svelte/icons/users";
	import { page } from "$app/state";
	import { cn } from "#lib/utils.ts";
	import { ACCOUNT_LINKS } from "#lib/member/navigation.ts";

	const icons = { "/member/profile": UserRound, "/member/patients": Users, "/member/favorites": Heart };

	const pathname = $derived<string>(delocalize(page.url.pathname));
</script>

<div class="border-b border-border bg-card">
	<nav aria-label={t("帳戶設定導覽")} class="mx-auto flex w-full max-w-5xl gap-1 px-2 sm:gap-2 sm:px-3">
		{#each ACCOUNT_LINKS as { href, label } (href)}
			{@const Icon = icons[href]}
			{@const active = pathname === href}
			<a
				href={l(href)}
				aria-current={active ? "page" : undefined}
				class={cn(
					"inline-flex min-h-14 flex-1 items-center justify-center gap-2 border-b-2 px-2 text-center text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:flex-none sm:px-3",
					active ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
				)}><Icon class="hidden size-4 sm:block" aria-hidden="true" />{t(label)}</a
			>
		{/each}
	</nav>
</div>
