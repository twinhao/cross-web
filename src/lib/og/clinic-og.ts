import { Resvg } from "@cf-wasm/resvg";
import { parseCityFromAddress } from "../constants/clinic-constants.ts";

type Fetch = typeof globalThis.fetch;

export const OG_SIZE = { width: 1200, height: 630 };

interface OgClinic {
  id: string;
  name: string;
  address: string | null;
  logo: string | null;
  online_booking_enabled?: boolean;
}

/**
 * 院所清單（後端經 event.fetch 走代理）；找不到或任何錯誤時 clinic 為 null，卡片改用預設名稱。
 * ok=false 表示後端暫時失敗（非 2xx、連線錯誤、回應格式不對），與「院所不在清單」分開，供呼叫端判斷能否長時間快取。
 */
async function getClinic(fetch: Fetch, id: string): Promise<{ clinic: OgClinic | null; ok: boolean }> {
  try {
    const res = await fetch("/api/v1/booking/clinics");
    if (!res.ok) return { clinic: null, ok: false };
    const arr = (await res.json()) as OgClinic[];
    return { clinic: arr.find((c) => c.id === id) ?? null, ok: true };
  } catch {
    return { clinic: null, ok: false };
  }
}

// 從 Google Fonts 取「只含所需字元」的 TC 字型子集（用舊版 UA 強制回傳 ttf，
// 因為 Satori 不支援 woff2）。失敗回 null，由呼叫端退化成 Latin-only。
async function loadTcSubset(fetch: Fetch, text: string): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@700&text=${encodeURIComponent(
      text,
    )}`;
    // 不帶瀏覽器 UA：Google Fonts css2 會回 truetype（Resvg 需使用可載入的 OpenType 字型）
    const response = await fetch(url);
    if (!response.ok) return null;
    const css = await response.text();
    const src = css.match(/src:\s*url\(([^)]+)\)\s*format\(['"]?(?:truetype|opentype)['"]?\)/);
    if (!src) return null;
    const fontUrl = new URL(src[1]);
    if (fontUrl.origin !== "https://fonts.gstatic.com") return null;
    const font = await fetch(fontUrl.href, { redirect: "manual" });
    return font.ok ? await font.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/**
 * logo 轉 data URL；拿不到時 logo 為 null，卡片改用品牌十字記號。
 * ok=false 表示下載暫時失敗（非 2xx、連線錯誤）；沒有 logo 或格式不支援是固定結果，ok 仍為 true。
 */
async function logoDataUrl(fetch: Fetch, logo: string | null): Promise<{ logo: string | null; ok: boolean }> {
  if (!logo) return { logo: null, ok: true };
  try {
    const r = await fetch(logo);
    if (!r.ok) return { logo: null, ok: false };
    const ct = r.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    // Satori 僅可靠支援 PNG / JPEG / GIF；AVIF / WebP / SVG 會在渲染階段拋錯。
    // 診所 logo 目前以 AVIF 提供，故不支援的格式一律退回 null，改用品牌十字記號。
    if (!ct || !/^(image\/(png|jpe?g|gif))$/.test(ct)) return { logo: null, ok: true };
    const buf = Buffer.from(await r.arrayBuffer());
    const valid = ct === "image/png"
      ? buf.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
      : ct === "image/gif"
        ? /^(GIF87a|GIF89a)$/.test(buf.subarray(0, 6).toString("ascii"))
        : buf.subarray(0, 3).toString("hex") === "ffd8ff";
    if (!valid) return { logo: null, ok: false };
    return { logo: `data:${ct};base64,${buf.toString("base64")}`, ok: true };
  } catch {
    return { logo: null, ok: false };
  }
}

// 動態文字僅放在 SVG 文字節點，院所上傳的圖片只允許點陣圖。
function escapeXml(text: string): string {
  return Array.from(text, (character) => {
    const code = character.codePointAt(0) ?? 0;
    if ((code < 32 && code !== 9 && code !== 10 && code !== 13)
       || (code >= 0xd800 && code <= 0xdfff) || code === 0xfffe || code === 0xffff) return "";
    return character;
  }).join("").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function clinicCardSvg(name: string, subtitle: string, logo: string | null): string {
  const characters = Array.from(name);
  const maxPerLine = characters.length <= 12 ? 12 : 13;
  const fontSize = characters.length <= 12 ? 58 : 48;
  const lines = [characters.slice(0, maxPerLine), characters.slice(maxPerLine, maxPerLine * 2)];
  if (characters.length > maxPerLine * 2) lines[1][maxPerLine - 1] = "…";
  const showLogo = logo && /^data:image\/(?:png|jpe?g|gif);base64,[a-z0-9+/=]+$/i.test(logo);
  const heading = lines.filter((line) => line.length).map((line, i) =>
    `<text x="400" y="${lines[1].length ? 235 + i * 62 : 269}" font-size="${fontSize}" fill="#0f172a">${escapeXml(line.join(""))}</text>`,
  ).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${OG_SIZE.width}" height="${OG_SIZE.height}">
    <defs>
      <linearGradient id="ring" x2="1" y2="1"><stop stop-color="#7cc4cf"/><stop offset="1" stop-color="#2f7f92"/></linearGradient>
      <g id="mark"><circle cx="50" cy="50" r="27" fill="none" stroke="url(#ring)" stroke-width="7"/><path d="M50 37v26m-13-13h26" fill="none" stroke="#12324a" stroke-linecap="round" stroke-width="6"/></g>
      <clipPath id="clip"><rect x="84" y="142" width="260" height="260" rx="36"/></clipPath>
    </defs>
    <rect width="1200" height="630" fill="#e3edff"/>
    <rect width="26" height="630" fill="#1d4ed8"/>
    <rect x="84" y="142" width="260" height="260" rx="36" fill="#fff"/>
    ${showLogo ? `<image x="84" y="142" width="260" height="260" clip-path="url(#clip)" xlink:href="${logo}"/>` :
      '<use xlink:href="#mark" transform="translate(84 142) scale(2.6)"/>'}
    <g font-family="sans-serif" font-weight="700">
      ${heading}
      <text x="400" y="${lines[1].length ? 356 : 329}" font-size="38" fill="#334155">${escapeXml(subtitle)}</text>
      <rect x="84" y="524" width="64" height="64" rx="15" fill="#fff"/><use xlink:href="#mark" transform="translate(84 524) scale(.64)"/>
      <text x="166" y="568" font-size="34" fill="#0f172a">Cross</text>
      <text x="284" y="568" font-size="28" fill="#475569">cross.twinhao.com</text>
    </g>
  </svg>`;
}

export interface ClinicOgResult {
  png: ArrayBuffer;
  degraded: boolean;
}

export async function renderClinicOg(
  clinicId: string,
  { backendFetch, externalFetch }: { backendFetch: Fetch; externalFetch: Fetch },
): Promise<ClinicOgResult> {
  try {
    const { clinic, ok: clinicOk } = await getClinic(backendFetch, clinicId);
    const name = clinic?.name ?? "Cross";
    const city = parseCityFromAddress(clinic?.address ?? undefined) ?? "";
    // 沒開放線上預約的院所不寫「線上預約」，避免點進來才發現不能約
    const action = !clinic ? "找診所、醫美與美容院所" : clinic.online_booking_enabled ? "線上預約" : "服務與營業時間";
    const subtitle = `${city ? `${city}・` : ""}${action}`;
    const [fontData, { logo, ok: logoOk }] = await Promise.all([
      loadTcSubset(externalFetch, `${name}${subtitle}… Cross cross.twinhao.com`),
      logoDataUrl(externalFetch, clinic?.logo ?? null),
    ]);
    if (fontData) {
      const renderer = await Resvg.async(clinicCardSvg(name, subtitle, logo), {
        font: { fontBuffers: [new Uint8Array(fontData)], sansSerifFamily: "Noto Sans TC" },
        languages: ["zh-TW"],
      });
      try {
        const image = renderer.render();
        try {
          return { png: Uint8Array.from(image.asPng()).buffer, degraded: !clinicOk || !logoOk };
        } finally {
          image.free();
        }
      } finally {
        renderer.free();
      }
    }
  } catch {
    // 字型、點陣圖或渲染暫時失敗時使用靜態品牌圖。
  }
  const fallback = await backendFetch("/og.png");
  return { png: await fallback.arrayBuffer(), degraded: true };
}
