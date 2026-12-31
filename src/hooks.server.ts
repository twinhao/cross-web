import type { Handle } from "@sveltejs/kit/hooks";
import { localeOf, tl } from "#lib/i18n/core.ts";
import { CLINIC_SHARE_IMAGE, localizeShareImage } from "#lib/seo/social.ts";
import { SECURITY_HEADERS } from "#lib/security-headers.ts";

const demoShareTags = (en: boolean) => {
  const lang = en ? "en" : "zh-TW";
  const image = `https://cross.twinhao.com${localizeShareImage(CLINIC_SHARE_IMAGE, en)}`;
  const title = tl(lang, "試用 Cross｜示範診所");
  const description = tl(lang, "用虛構資料試試預約流程與院所後台，不會建立真實預約。");
  return Object.entries({ "og:title": title, "og:description": description, "og:image": image, "og:image:width": "1200", "og:image:height": "630", "og:type": "website", "og:site_name": "Cross" })
    .map(([property, content]) => `<meta property="${property}" content="${content}" />`)
    .join("") + '<meta name="twitter:card" content="summary_large_image" />';
};

export const handle: Handle = async ({ event, resolve }) => {
  const en = localeOf(event.url.pathname) === "en";
  const demo = /^(\/en)?\/demo\/?$/.test(event.url.pathname);
  const response = await resolve(event, {
    transformPageChunk: ({ html }) => {
      // 英文版（/en/...）的 <html lang>；app.html 預設為繁體中文
      if (en) html = html.replace('<html lang="zh-Hant-TW"', '<html lang="en"');
      // 示範頁不做伺服器渲染，社群平台只看得到空殼，連結預覽在這裡補
      return demo ? html.replace("</head>", `${demoShareTags(en)}</head>`) : html;
    },
  });
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (name === "content-security-policy" && headers.has(name)) continue;
    headers.set(name, value);
  }
  if (demo) {
    // 示範使用 SPA，伺服器的空殼 HTML 也必須明確禁止索引與快取。
    headers.set("x-robots-tag", "noindex, nofollow");
    headers.set("cache-control", "private, no-store");
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
};
