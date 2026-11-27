import type { Handle } from "@sveltejs/kit/hooks";
import { localeOf } from "#lib/i18n/core.ts";
import { SECURITY_HEADERS } from "#lib/security-headers.ts";

export const handle: Handle = async ({ event, resolve }) => {
  // 英文版（/en/...）的 <html lang>；app.html 預設為繁體中文
  const response =
    localeOf(event.url.pathname) === "en"
      ? await resolve(event, { transformPageChunk: ({ html }) => html.replace('<html lang="zh-Hant-TW"', '<html lang="en"') })
      : await resolve(event);
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (name === "content-security-policy" && headers.has(name)) continue;
    headers.set(name, value);
  }
  if (/^(\/en)?\/demo\/?$/.test(event.url.pathname)) {
    // 示範使用 SPA，伺服器的空殼 HTML 也必須明確禁止索引與快取。
    headers.set("x-robots-tag", "noindex, nofollow");
    headers.set("cache-control", "private, no-store");
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
};
