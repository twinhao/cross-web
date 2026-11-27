<script lang="ts">
	import { l, t } from "#lib/i18n.ts";
  import ContentSkeleton from "#lib/components/loading/ContentSkeleton.svelte";
	import Building2 from "@lucide/svelte/icons/building-2";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";
	import { getAuth } from "#lib/auth/auth.svelte.ts";
	import { isBookingNext, safeNextUrl } from "#lib/auth/social-login.ts";
	import AppleSignInButton from "#lib/components/auth/AppleSignInButton.svelte";
	import AuthSplitLayout from "#lib/components/auth/AuthSplitLayout.svelte";
	import GoogleSignInButton from "#lib/components/auth/GoogleSignInButton.svelte";
	import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#lib/components/ui/card/index.js";
	import { lumaIconBadge } from "#lib/styles/luma.ts";
	import { cn } from "#lib/utils.ts";

	// 移植自舊版 app/auth/page.tsx：民眾端登入（Google / Apple）。
	// 登入狀態確認期間保留登入版面骨架；?next= 在瀏覽器端才讀。
	const auth = getAuth();
	let error = $state("");
	let isSubmitting = $state(false);

	const nextUrl = $derived(safeNextUrl(page.url.searchParams.get("next")));
	const isBooking = $derived(isBookingNext(nextUrl));

	// 已登入（含剛登入完成）→ 以 replace 回到 next
	$effect(() => {
		if (!auth.isLoading && auth.isAuthenticated) goto(l(nextUrl), { replaceState: true });
	});

	const handleGoogleSuccess = async (idToken: string) => {
		error = "";
		isSubmitting = true;
		try {
			await auth.loginWithGoogle(idToken);
			goto(l(nextUrl));
		} catch (err) {
			error = err instanceof Error ? err.message : t("登入失敗，請稍後再試");
		} finally {
			isSubmitting = false;
		}
	};

	const handleAppleSuccess = async (idToken: string, userName?: string) => {
		error = "";
		isSubmitting = true;
		try {
			await auth.loginWithApple(idToken, userName);
			goto(l(nextUrl));
		} catch (err) {
			error = err instanceof Error ? err.message : t("登入失敗，請稍後再試");
		} finally {
			isSubmitting = false;
		}
	};
</script>

{#if auth.isLoading}
	<AuthSplitLayout variant="consumer"><div class="w-full max-w-md p-6"><ContentSkeleton variant="form" label={t("正在載入登入資訊…")} /></div></AuthSplitLayout>
{:else}
	<AuthSplitLayout variant="consumer">
		<Card class="w-full max-w-md border-none bg-transparent shadow-none">
			<CardHeader class="items-center text-center">
				<div class={cn(lumaIconBadge, "size-14")}>
					<Building2 class="size-6" />
				</div>
				<CardTitle class="mt-3 text-2xl"><h1>{t("登入 Cross")}</h1></CardTitle>
				<CardDescription>
					{isBooking
						? t("登入後回到所選時段，確認看診對象後即可完成預約。")
						: t("登入後即可預約看診、管理看診對象與查看預約紀錄")}
				</CardDescription>
			</CardHeader>
			<CardContent class="space-y-3">
				{#if isBooking}<a
						href={l(nextUrl)}
						class="mb-3 block text-center text-sm text-primary underline underline-offset-4">{t("返回選擇時段")}</a
					>{/if}
				{#if error}
					<div class="rounded-xl bg-destructive/10 p-3 text-sm text-destructive ring-1 ring-destructive/20">
						{error}
					</div>
				{/if}

				<GoogleSignInButton
					onSuccess={handleGoogleSuccess}
					onError={() => (error = t("Google 登入失敗，請重試"))}
					disabled={isSubmitting}
				/>

				<AppleSignInButton
					onSuccess={handleAppleSuccess}
					onError={(msg) => (error = msg ?? t("Apple 登入失敗，請重試"))}
					disabled={isSubmitting}
				/>

				{#if isSubmitting}
					<div class="flex items-center justify-center gap-2 text-sm text-muted-foreground">
						<div class="size-4 animate-spin rounded-full border-2 border-muted border-t-primary"></div>
						{t("登入中...")}
					</div>
				{/if}

				<p class="border-t border-border pt-4 text-center text-sm text-muted-foreground">{t("院所人員？")}<a href={l("/admin/login")} class="ml-1 text-primary underline underline-offset-4">{t("前往院所登入")}</a></p>
				<p class="pt-2 text-center text-xs text-muted-foreground">
					{t("登入即表示同意")} <a href={l("/terms")} class="underline underline-offset-2 hover:text-foreground">{t("服務條款")}</a>
					{t("與")}
					<a href={l("/privacy")} class="underline underline-offset-2 hover:text-foreground">{t("隱私政策")}</a>
				</p>
			</CardContent>
		</Card>
	</AuthSplitLayout>
{/if}
