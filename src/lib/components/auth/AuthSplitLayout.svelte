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

	const DAY = [
		{ hour: "10:00", slots: [{ service: "看診", tone: "bg-[#bfdcff]" }, null] },
		{ hour: "11:00", slots: [null, { service: "已報到", tone: "bg-[#ffe27a]" }] },
		{ hour: "13:00", slots: [{ service: "醫美", tone: "bg-[#ffc9cd]" }, null] },
		{ hour: "14:00", slots: [null, { service: "已完成", tone: "bg-[#bdeed3]" }] },
	];
	const year = new Date().getFullYear();
</script>

{#if variant === "consumer"}
	<div class="public-page grid min-h-screen bg-background lg:grid-cols-[1.05fr_1fr]">
		<aside
			class="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#102647] p-12 text-white lg:flex"
		>
			<!-- 舊版 next/image fill + priority 的輸出 -->
			<img
				src="/images/cross-care-hero.webp"
				alt=""
				fetchpriority="high"
				decoding="async"
				class="object-cover"
				style="position:absolute;height:100%;width:100%;left:0;top:0;right:0;bottom:0;color:transparent"
			/>
			<div class="absolute inset-0 bg-gradient-to-t from-[#102647] via-[#102647]/15 to-[#102647]/35"></div>
			<a href={l("/")} class="relative flex w-fit items-center gap-3 text-xl font-semibold"
				><img
					src={BRAND_ICON}
					alt=""
					width="36"
					height="36"
					loading="lazy"
					decoding="async"
					class="rounded-xl"
				/>Cross</a
			>
			<div class="relative max-w-md pb-3">
				<p class="text-xs font-medium tracking-[0.16em] text-blue-100">YOUR EVERYDAY CARE</p>
				<h2 class="mt-4 text-4xl font-semibold leading-snug tracking-tight">{t("留點時間，")}<br />{t("好好照顧自己。")}</h2>
				<p class="mt-5 text-base leading-8 text-blue-100">{t("從找到服務到管理預約，")}<br />{t("每一次安排，都更從容。")}</p>
			</div>
		</aside>
		<main class="relative flex min-h-screen flex-col items-center justify-center px-5 py-20 sm:px-10">
			<a
				href={l("/")}
				class="absolute top-7 left-6 inline-flex min-h-10 items-center gap-2 text-sm text-muted-foreground hover:text-primary"
				>{t("← 返回 Cross 首頁")}</a
			>
			{@render children()}
			<p class="mt-7 text-xs text-muted-foreground">{t("Cross · 你的健康日常")}</p>
		</main>
	</div>
{:else}
	<div class="grid min-h-screen lg:grid-cols-2">
		<!-- 左：以一天的行事曆呈現後台用途（固定示意，非真實預約） -->
		<aside class="hidden flex-col justify-between bg-[#1d4ed8] p-12 text-white lg:flex">
			<a href={l("/")} class="inline-flex w-fit items-center gap-3 text-xl font-semibold" aria-label={t("返回首頁")}>
				<img src={BRAND_ICON} alt="" width="36" height="36" fetchpriority="high" decoding="async" />Cross
			</a>
			<div class="max-w-xl">
				<h2 class="text-4xl leading-tight font-bold tracking-tight xl:text-5xl">今天的預約，<br />一眼看完。</h2>
				<div aria-hidden="true" class="mt-10 grid grid-cols-[3.5rem_1fr_1fr] gap-x-2 border-t border-white/25 text-sm">
					{#each DAY as row (row.hour)}
						<span class="border-b border-white/25 py-3 text-white/80 tabular-nums">{row.hour}</span>
						{#each row.slots as slot, i (i)}
							<span class="h-16 border-b border-white/25 py-1">
								{#if slot}<span class="flex h-full items-center rounded-xl px-4 font-semibold text-[#12263f] {slot.tone}">{slot.service}</span>{/if}
							</span>
						{/each}
					{/each}
				</div>
			</div>
			<p class="text-xs text-white/80">&copy; {year} Cross Healthcare by Twinhao</p>
		</aside>

		<!-- 右：表單 -->
		<main class="flex items-center justify-center bg-background p-4 sm:p-8">
			{@render children()}
		</main>
	</div>
{/if}
