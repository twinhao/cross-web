// 語言判斷與翻譯的純函式（不依賴 $app，node --test 可直接載入）；頁面元件用 #lib/i18n.ts 的 t / l。
// 相對路徑 import：node --test 可直接載入本檔。
import EN from "./en.ts";

export type Locale = "zh-TW" | "en";
export type Vars = readonly unknown[] | Record<string, unknown>;
export const EN_PREFIX = "/en";

/** 不加 /en 的路徑：院所後台、API 與靜態檔 */
const UNLOCALIZED = /^\/(admin|api|_app)(\/|$)|\.[a-z0-9]+$/i;

export function localeOf(pathname: string): Locale {
	return pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`) ? "en" : "zh-TW";
}

/** 去掉 /en 前綴後的路徑（給路由比對、選取狀態用） */
export function delocalize(pathname: string): string {
	return localeOf(pathname) === "en" ? pathname.slice(EN_PREFIX.length) || "/" : pathname;
}

/** 站內連結依語言加上 /en；外部連結與後台不變 */
export function localizeHref(href: string, target: Locale): string {
	if (!href.startsWith("/") || href.startsWith("//")) return href;
	const [, path, rest] = href.match(/^([^?#]*)(.*)$/)!;
	const bare = delocalize(path || "/");
	if (target === "zh-TW" || UNLOCALIZED.test(bare)) return bare + rest;
	return (bare === "/" ? EN_PREFIX : EN_PREFIX + bare) + rest;
}

/** 指定語言翻譯；{0}、{name} 依 vars 代入。沒有譯文時照原樣顯示中文 */
export function tl(target: Locale, source: string | null | undefined, vars?: Vars): string {
	if (!source) return source ?? "";
	const text = target === "en" ? (EN[source] ?? source) : source;
	if (!vars) return text;
	return text.replace(/\{(\w+)\}/g, (m, k: string) => {
		const v = (vars as Record<string, unknown>)[k];
		if (v === undefined || v === null) return m;
		// 代入的文字（縣市、方案名稱、分類）有譯文時一併翻譯
		return target === "en" && typeof v === "string" ? (EN[v] ?? v) : String(v);
	});
}

// 純 .ts 模組（格式化、標籤函式）不讀 page，改用根版型每次渲染時設定的目前語言。
// 伺服器端 Svelte 渲染是同步的，同一請求渲染期間不會被其他請求插入，所以模組層級變數安全。
let current: Locale = "zh-TW";
export function setLocale(next: Locale): void {
	current = next;
}
export function currentLocale(): Locale {
	return current;
}
/** 依目前語言翻譯（給沒有 page 可讀的 .ts 模組） */
export function tc(source: string, vars?: Vars): string {
	return tl(current, source, vars);
}

/** Intl 用的語系字串 */
export function intlLocale(target: Locale): string {
	return target === "en" ? "en-US" : "zh-TW";
}
