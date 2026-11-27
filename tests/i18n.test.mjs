import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { delocalize, localeOf, localizeHref, tl } from "../src/lib/i18n/core.ts";

test("英文版網址：/en 前綴判斷與去除", () => {
  assert.equal(localeOf("/en"), "en");
  assert.equal(localeOf("/en/pricing"), "en");
  assert.equal(localeOf("/english"), "zh-TW");
  assert.equal(localeOf("/pricing"), "zh-TW");
  assert.equal(delocalize("/en"), "/");
  assert.equal(delocalize("/en/clinic/x"), "/clinic/x");
  assert.equal(delocalize("/clinic/x"), "/clinic/x");
});

test("站內連結依語言加 /en，後台、API、外部連結不變", () => {
  assert.equal(localizeHref("/", "en"), "/en");
  assert.equal(localizeHref("/search?online=1", "en"), "/en/search?online=1");
  assert.equal(localizeHref("/join#product-preview", "en"), "/en/join#product-preview");
  assert.equal(localizeHref("/en/pricing", "en"), "/en/pricing", "已加前綴不重複加");
  assert.equal(localizeHref("/en/pricing", "zh-TW"), "/pricing");
  assert.equal(localizeHref("/admin/login", "en"), "/admin/login");
  assert.equal(localizeHref("/api/v1/clinics", "en"), "/api/v1/clinics");
  assert.equal(localizeHref("/og.png", "en"), "/og.png");
  assert.equal(localizeHref("https://example.com/a", "en"), "https://example.com/a");
  assert.equal(localizeHref("tel:0912", "en"), "tel:0912");
});

test("翻譯：有譯文用英文、沒有照原樣，佔位與代入文字一併翻譯", () => {
  assert.equal(tl("en", "找不到頁面"), "Page not found");
  assert.equal(tl("zh-TW", "找不到頁面"), "找不到頁面");
  assert.equal(tl("en", "沒有這句譯文的中文"), "沒有這句譯文的中文");
  assert.equal(tl("en", "候診 {0}", [3]), "Waiting 3");
  assert.equal(tl("en", "{0}版", ["標準"]), "Standard", "代入的方案名稱也翻譯");
  assert.equal(tl("en", null), "");
});

test("民眾端每句中文都有英文譯文（scripts/i18n-missing.mjs）", () => {
  const out = execFileSync(process.execPath, ["scripts/i18n-missing.mjs"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  assert.equal(out.trim(), "", `缺少譯文：\n${out}`);
});
