import { currentLocale, intlLocale, localizeHref, tl, type Locale, type Vars } from "./i18n/core.ts";

// 英文版：網址加 /en 前綴（src/hooks.ts 的 reroute 對應回同一路由），院所後台維持中文。
// 以中文原句當 key：t("預約管理") 在英文頁回傳 i18n/en.ts 的譯文，沒有譯文時照原樣顯示中文。
// 目前語言由根版型依網址設定（setLocale），換語言時整個頁面重建，所以這裡不需要讀 $app/state，
// 元件也能在沒有 SvelteKit 的單元測試中編譯。
// ponytail: 自製小模組取代 i18n 套件；只有中英兩語，需要更多語言或複數規則時再換 Paraglide。
export * from "./i18n/core.ts";

/** 目前頁面語言 */
export const locale = (): Locale => currentLocale();

/** 翻譯成目前頁面語言 */
export const t = (source: string | null | undefined, vars?: Vars): string => tl(currentLocale(), source, vars);

/** 目前語言的站內連結 */
export const l = (href: string): string => localizeHref(href, currentLocale());

/** 目前語言的 Intl 語系 */
export const intl = (): string => intlLocale(currentLocale());
