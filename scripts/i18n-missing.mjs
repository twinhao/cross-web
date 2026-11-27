// 列出民眾端尚未有英文譯文的中文句子（院所後台、示範假資料、寄給業務的信件除外）。
// 用法：node scripts/i18n-missing.mjs [--json 輸出檔]
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import EN from "../src/lib/i18n/en.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const SKIP = /(routes\/(admin|api)\/|components\/admin\/|lib\/admin\/|api\/admin\/|demo\/data\.ts|demo\/reporting\.ts|email-templates\.ts|lib\/server\/|og\/|i18n\/|\.test\.)/;
const CJK = /[一-鿿]/;
// 字串常值（不含註解）；svelte 模板文字以 t("…") 形式出現，同樣會被抓到
const LIT = /(["'`])((?:\\.|(?!\1)[^\\\n])*?)\1/g;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const keys = new Set();
// 模板字串裡的 t("…")／tc("…") 也要抓
const CALL = /\b(?:t|tc|tl\([^,]+,)\(?\s*"((?:\\.|[^"\\])*)"/g;
for (const file of walk(join(ROOT, "src")).filter((f) => /\.(svelte|ts)$/.test(f) && !SKIP.test(f))) {
	const src = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, "").replace(/^\s*\/\/.*$/gm, "");
	for (const m of src.matchAll(CALL)) if (CJK.test(m[1])) keys.add(JSON.parse(`"${m[1]}"`));
	for (const m of src.matchAll(LIT)) {
		const raw = m[2];
		if (!CJK.test(raw) || m[1] === "`" && raw.includes("${")) continue;
		let s;
		try { s = JSON.parse(`"${raw.replace(/\\'/g, "'").replace(/"/g, '\\"').replace(/\\\\"/g, '\\"')}"`); } catch { s = raw; }
		keys.add(s);
	}
}
// 刻意不翻：開發者訊息、比對用字串、單字星期（英文版日期改用 Intl）、語言切換本身
const IGNORE = new Set(["[api] server 端呼叫 {0} 未傳入 SvelteKit 的 fetch", "[sitemap] 無診所資料，僅輸出靜態頁（檢查 BACKEND_URL 與後端）", "getAuth 必須在 root layout 之下使用", "一", "二", "三", "四", "五", "六", "日", "週", "台", "臺", "中文", "切換為中文", "已經是"]);
const missing = [...keys].filter((k) => !(k in EN) && !IGNORE.has(k)).sort();
const out = process.argv.indexOf("--json");
if (out > 0) writeFileSync(process.argv[out + 1], JSON.stringify(missing, null, 1));
else for (const k of missing) console.log(k);
console.error(`共 ${keys.size} 句，缺 ${missing.length} 句`);
