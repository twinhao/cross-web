<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
	import type { Snippet } from "svelte";
	import { BRAND_ICON } from "#lib/brand.ts";

	/**
	 * 登入頁共用 split-screen 版型（移植自舊版 components/auth/auth-split-layout.tsx）
	 * - 桌機（lg+）：左品牌側欄 + 右表單
	 * - 手機：僅置中表單（品牌側欄隱藏）
	 * consumer：民眾端 /auth；console：院所後台登入
	 */
	let { variant, children }: { variant: "consumer" | "console"; children: Snippet } = $props();

	const DAY: { hour: string; slots: ({ service: string; tone: string } | null)[] }[] = [
		{ hour: "10:00", slots: [{ service: "看診", tone: "event-sky" }, null] },
		{ hour: "11:00", slots: [null, { service: "已報到", tone: "event-sun" }] },
		{ hour: "13:00", slots: [{ service: "醫美", tone: "event-rose" }, null] },
		{ hour: "14:00", slots: [null, { service: "已完成", tone: "event-mint" }] },
	];
	// 民眾看到的是自己約好的那天
	const MY_DAY = [
		{ hour: "13:20", text: t("還差 3 位，先忙你的事"), tone: "event-sky" },
		{ hour: "13:50", text: t("快到號了，出門"), tone: "event-sun" },
		{ hour: "14:00", text: t("輪到您了！請前往診間"), tone: "bg-primary text-primary-foreground" },
	];
	const year = new Date().getFullYear();
</script>

{#if variant === "consumer"}
	<div class="public-page grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
		<aside class="hidden min-h-screen flex-col justify-between border-r border-border bg-card p-12 lg:flex">
			<a href={l("/")} class="inline-flex w-fit items-center gap-3 text-xl font-semibold" aria-label={t("Cross 首頁")}>
				<img src={BRAND_ICON} alt="" width="36" height="36" decoding="async" class="rounded-xl" />Cross
			</a>
			<div class="max-w-xl">
				<h2 class="text-4xl leading-tight font-bold tracking-tight xl:text-5xl xl:leading-tight">{t("先約好時間，")}<br />{t("快到號再出門。")}</h2>
				<ol class="mt-10 border-t border-border">
					{#each MY_DAY as item (item.hour)}
						<li class="grid grid-cols-[4rem_minmax(0,1fr)] items-center border-b border-border py-1.5">
							<span class="text-sm text-muted-foreground tabular-nums">{item.hour}</span>
							<span class={["rounded-xl py-4 pr-4 pl-5 font-semibold", item.tone]}>{item.text}</span>
						</li>
					{/each}
				</ol>
				<p class="mt-4 text-sm leading-6 text-muted-foreground">{t("在「我的預約」看你的號碼和目前叫號，適用已開通叫號的院所。")}</p>
			</div>
			<p class="text-xs text-muted-foreground">&copy; {year} Cross Healthcare by Twinhao</p>
		</aside>
		<main class="relative flex min-h-screen flex-col items-center justify-center px-5 py-20 sm:px-10">
			<a
				href={l("/")}
				class="absolute top-7 left-6 inline-flex min-h-10 items-center gap-2 text-sm text-muted-foreground hover:text-primary lg:hidden"
				>{t("← 返回 Cross 首頁")}</a
			>
			{@render children()}
		</main>
	</div>
{:else}
	<div class="grid min-h-screen lg:grid-cols-2">
		<!-- 左：以一天的行事曆呈現後台用途（固定示意，非真實預約） -->
		<aside class="hidden flex-col justify-between border-r border-border bg-card p-12 lg:flex">
			<a href={l("/")} class="inline-flex w-fit items-center gap-3 text-xl font-semibold" aria-label={t("返回首頁")}>
				<img src={BRAND_ICON} alt="" width="36" height="36" fetchpriority="high" decoding="async" />Cross
			</a>
			<div class="max-w-xl">
				<h2 class="text-4xl leading-tight font-bold tracking-tight xl:text-5xl">今天的預約，<br />一眼看完。</h2>
				<div aria-hidden="true" class="mt-10 grid grid-cols-[3.5rem_1fr_1fr] gap-x-2 border-t border-border text-sm">
					{#each DAY as row (row.hour)}
						<span class="border-b border-border py-3 text-muted-foreground tabular-nums">{row.hour}</span>
						{#each row.slots as slot, i (i)}
							<span class="h-16 border-b border-border py-1">
								{#if slot}<span class="flex h-full items-center rounded-xl px-5 font-semibold {slot.tone}">{slot.service}</span>{/if}
							</span>
						{/each}
					{/each}
				</div>
			</div>
			<p class="text-xs text-muted-foreground">&copy; {year} Cross Healthcare by Twinhao</p>
		</aside>

		<!-- 右：表單 -->
		<main class="flex items-center justify-center bg-background p-4 sm:p-8">
			{@render children()}
		</main>
	</div>
{/if}
