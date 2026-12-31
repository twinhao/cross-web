// 產生連結預覽圖（1200×630）：node scripts/generate-social-cards.mjs（需 macOS 字型與系統 Chrome）
// 版面與文字在 scripts/social/cards.html；改圖後請換 VERSION 並同步 src/lib/seo/social.ts，社群平台才會重抓。
import { copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const VERSION = "20261231";
const out = fileURLToPath(new URL("../static/social/", import.meta.url));
const browser = await chromium.launch({ channel: "chrome" });
await Promise.all(["overview-zh", "overview-en", "clinics-zh", "clinics-en"].map(async (id) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${new URL("social/cards.html", import.meta.url)}#${id}`, { waitUntil: "networkidle" });
  const photo = id.startsWith("clinics");
  await page.screenshot({ path: `${out}cross-${id.replace("-zh", "")}-${VERSION}.${photo ? "jpg" : "png"}`, ...(photo && { type: "jpeg", quality: 86 }) });
}));
await browser.close();
// 舊圖片入口 /og.png 維持可用
await copyFile(`${out}cross-overview-${VERSION}.png`, fileURLToPath(new URL("../static/og.png", import.meta.url)));
