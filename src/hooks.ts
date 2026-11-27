import type { Reroute } from "@sveltejs/kit/hooks";
import { delocalize } from "#lib/i18n/core.ts";

// 英文版 /en/... 對應回同一路由；頁面依 page.url 判斷語言
export const reroute: Reroute = ({ url }) => delocalize(url.pathname);
