import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import { startPreview, buildProblem, CHROME } from "./support/built-app.mjs";
import { demoDay } from "../src/lib/demo/data.ts";

let browser, preview;
const dir = process.env.DEMO_EVIDENCE_DIR ?? "/private/tmp/cross-demo-evidence-20261028";
before(async () => {
  assert.equal(buildProblem(), null);
  preview = process.env.DEMO_ORIGIN ? { origin: process.env.DEMO_ORIGIN, stop() {} } : await startPreview(4496);
  browser = await chromium.launch({ executablePath: CHROME }); await mkdir(dir, { recursive: true });
});
after(async () => { await browser?.close(); preview?.stop(); });
async function open(width = 1440, dark = false) {
  const page = await browser.newPage({ viewport: { width, height: 1000 }, colorScheme: dark ? "dark" : "light" }), errors = [], network = [];
  page.setDefaultTimeout(15000);
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(({ dark }) => { localStorage.setItem("access_token", "do-not-change-real-token"); localStorage.setItem("refresh_token", "do-not-change-real-refresh"); localStorage.setItem("theme", dark ? "dark" : "light"); }, { dark });
  await page.route("**/api/**", route => { network.push({ url: route.request().url(), method: route.request().method() }); return route.abort(); });
  return { page, errors, network };
}
async function intact(page, errors, network) {
  assert.deepEqual(errors, []); assert.deepEqual(network, [], "示範不應發送任何 API 請求");
  assert.equal(await page.evaluate(() => localStorage.getItem("access_token")), "do-not-change-real-token");
  assert.equal(await page.evaluate(() => localStorage.getItem("refresh_token")), "do-not-change-real-refresh");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.querySelector(".demo-scroll").scrollWidth > innerWidth), false);
}

test("示範門面與視角在手機、平板、桌面亮暗色可操作，照片正常且清楚標註", async () => {
  for (const width of [320, 390, 768, 1440]) for (const dark of [false, true]) {
    const { page, errors, network } = await open(width, dark);
    try {
      const response = await page.goto(preview.origin + "/demo");
      assert.match(response.headers()["x-robots-tag"], /noindex/);
      await page.getByRole("heading", { name: "澄光美學診所｜示範", exact: true }).waitFor();
      await page.getByRole("img", { name: "澄光美學診所｜示範 logo", exact: true }).evaluate(image => image.decode());
      assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
      await page.locator('[aria-label="院所環境照片"] img').first().evaluate(image => image.decode());
      await page.getByRole("button", { name: "放大澄光美學診所｜示範環境照片", exact: true }).click();
      for (let photo = 0; photo < 3; photo++) {
        await page.getByRole("dialog").locator("figure img").evaluate(image => image.decode());
        if (photo < 2) await page.getByRole("button", { name: "下一張", exact: true }).click();
      }
      await page.getByRole("button", { name: "關閉相簿", exact: true }).click();
      await page.getByRole("dialog").waitFor({ state: "hidden" });
      const doctor = page.getByRole("button", { name: "查看 林醫師（示範） 詳細資料", exact: true });
      await doctor.scrollIntoViewIfNeeded();
      await doctor.locator("img").evaluate(image => image.decode());
      await doctor.click();
      await page.getByRole("dialog").getByRole("img", { name: "林醫師（示範）", exact: true }).evaluate(image => image.decode());
      await page.getByRole("dialog").getByText("照片為 AI 生成的虛構人像，非真實醫師", { exact: true }).waitFor();
      await page.screenshot({ path: `${dir}/doctor-${width}-${dark}.png`, animations: "disabled" });
      await page.keyboard.press("Escape");
      await page.getByRole("dialog").waitFor({ state: "hidden" });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.screenshot({ path: `${dir}/clinic-${width}-${dark}.png`, animations: "disabled" });
      await intact(page, errors, network);
      await page.getByRole("navigation", { name: "切換示範視角" }).getByRole("link", { name: "院所後台", exact: true }).click();
      await page.locator(".cross-admin h1").getByText("今日工作台", { exact: true }).waitFor();
      await page.getByRole("region", { name: "院所上線準備", exact: true }).getByRole("status").getByText("已找到可線上預約的時段", { exact: true }).waitFor();
      await page.screenshot({ path: `${dir}/admin-${width}-${dark}.png`, animations: "disabled" });
      await intact(page, errors, network);
      await page.getByRole("navigation", { name: "切換示範視角" }).getByRole("link", { name: "候診看板", exact: true }).click();
      await page.getByText("候診叫號看板", { exact: true }).waitFor();
      await page.getByText("王＊安", { exact: true }).waitFor();
      assert.equal(await page.getByText("王小安（示範）", { exact: true }).count(), 0);
      const compact = await page.getByLabel("示範體驗導覽", { exact: true }).boundingBox();
      assert.ok(compact.height < (width < 640 ? 160 : 100));
      await page.screenshot({ path: `${dir}/board-${width}-${dark}.png`, animations: "disabled", fullPage: true });
      await intact(page, errors, network);
    } finally { await page.close(); }
  }
});

test("示範報到、過號與返回同步候診看板，保留原號且不打斷目前服務", async () => {
  for (const width of [390, 1440]) {
    const { page, errors, network } = await open(width);
    const tabs = page.getByRole("navigation", { name: "切換示範視角" });
    const board = async () => { await tabs.getByRole("link", { name: "候診看板", exact: true }).click(); await page.getByText("候診叫號看板", { exact: true }).waitFor(); };
    const doctor = () => page.getByRole("region", { name: "林醫師（示範）候診名單", exact: true });
    const reception = async () => { await page.getByRole("link", { name: "回到叫號與報到", exact: true }).click(); await page.getByRole("heading", { name: "叫號與報到", exact: true }).waitFor(); };
    try {
      await page.goto(preview.origin + "/demo?mode=admin&tab=queue&queue_view=arrivals", { waitUntil: "domcontentloaded" });
      await page.getByRole("button", { name: "為陳小晴（示範）報到", exact: true }).click();
      await page.getByRole("tab", { name: "候診與服務", exact: true }).click();
      await page.getByRole("button", { name: "將王小安（示範）標記過號", exact: true }).click();
      await page.getByRole("radio", { name: "先暫停", exact: true }).click();
      await page.getByRole("button", { name: "確認過號", exact: true }).click();
      await page.getByRole("button", { name: "叫陳小晴（示範）開始服務", exact: true }).click();
      await page.getByRole("button", { name: "完成陳小晴（示範）的服務", exact: true }).waitFor();
      await board();
      await doctor().getByLabel("目前叫號 1", { exact: true }).waitFor();
      await doctor().getByText("陳＊晴", { exact: true }).waitFor();
      assert.equal(await doctor().getByText("王＊安", { exact: true }).count(), 0);
      await doctor().getByText("候診 0", { exact: true }).waitFor();
      await reception();
      await page.getByRole("button", { name: "確認王小安（示範）已返回", exact: true }).click();
      await page.getByText("王小安（示範） 已返回候診，保留原號碼；目前服務不受影響。", { exact: true }).waitFor();
      assert.ok(await page.getByRole("button", { name: "叫王小安（示範）開始服務", exact: true }).isDisabled());
      await board();
      await doctor().getByLabel("目前叫號 1", { exact: true }).waitFor();
      await doctor().getByText("王＊安", { exact: true }).waitFor();
      await doctor().getByText("候診 1", { exact: true }).waitFor();
      await page.screenshot({ path: `${dir}/board-returned-${width}.png`, fullPage: true, animations: "disabled" });
      await intact(page, errors, network);
      await page.getByRole("button", { name: "重置", exact: true }).click();
      await page.getByRole("button", { name: "確認重置", exact: true }).click();
      await page.getByRole("heading", { name: "澄光美學診所｜示範", exact: true }).waitFor();
      await board();
      await doctor().getByLabel("目前叫號 3", { exact: true }).waitFor();
      assert.equal(await doctor().getByText("陳＊晴", { exact: true }).count(), 0);
      await intact(page, errors, network);
    } finally { await page.close(); }
  }
});

test("示範未到操作會反映於營運分析，日期範圍與看診統計可切換", async () => {
  const { page, errors, network } = await open();
  const metric = name => page.getByRole("heading", { name, exact: true }).locator("..").locator("p");
  try {
    await page.goto(preview.origin + "/demo?mode=admin&tab=appointments&view=list", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "查看陳小晴（示範）的預約", exact: true }).filter({ visible: true }).first().click();
    await page.getByRole("button", { name: "標記未到診", exact: true }).click();
    await page.getByRole("button", { name: "確認標記未到診", exact: true }).click();
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    await page.getByRole("link", { name: "營運分析", exact: true }).filter({ visible: true }).first().click();
    await page.getByRole("button", { name: "近 7 天", exact: true }).click();
    await metric("總預約").getByText("8", { exact: true }).waitFor();
    await metric("未到").getByText("2", { exact: true }).waitFor();
    await metric("未到率").getByText("33.3%", { exact: true }).waitFor();
    await metric("回訪率").getByText("66.7%", { exact: true }).waitFor();
    await page.getByRole("button", { name: "近 90 天", exact: true }).click();
    await metric("總預約").getByText("16", { exact: true }).waitFor();
    await metric("未到").getByText("3", { exact: true }).waitFor();
    await page.screenshot({ path: `${dir}/analytics-updated.png`, fullPage: true, animations: "disabled" });
    await page.getByRole("navigation", { name: "分析分類" }).getByRole("link", { name: "看診統計", exact: true }).click();
    await page.getByText(/平均看診 \d+(\.\d+)? 分鐘/).first().waitFor();
    await page.getByRole("button", { name: "近 7 天", exact: true }).click();
    await page.getByRole("article").filter({ has: page.getByRole("heading", { name: "林醫師（示範）", exact: true }) }).getByText("平均看診 20 分鐘", { exact: true }).waitFor();
    await page.screenshot({ path: `${dir}/durations-updated.png`, fullPage: true, animations: "disabled" });
    await intact(page, errors, network);
  } finally { await page.close(); }
});

test("示範使用頁面捲動，篩選不跳回頂端；報到、搜尋與常用時段可完整操作", async () => {
  for (const width of [390, 1440]) {
    const { page, errors, network } = await open(width);
    try {
      await page.goto(preview.origin + "/demo?mode=admin&tab=appointments");
      const first = page.locator("button").filter({ hasText: "詳情／改期" }).filter({ visible: true }).first();
      await first.waitFor();
      const header = await page.getByLabel("示範體驗導覽", { exact: true }).boundingBox();
      assert.ok(header.height < (width < 640 ? 160 : 100), "示範導覽應保持精簡");
      assert.equal(await page.locator(".demo-scroll").evaluate(element => getComputedStyle(element).overflowY), "visible");
      if (width < 768) {
        const bottom = await page.getByRole("navigation", { name: "手機後台主要導覽", exact: true }).boundingBox();
        assert.ok(bottom.height < 100, "手機導覽不應撐滿內容區或遮住操作");
      }
      await page.getByRole("link", { name: "前往為陳小晴（示範）報到", exact: true }).filter({ visible: true }).first().click();
      await page.getByRole("button", { name: "為陳小晴（示範）報到", exact: true }).click();
      await page.getByText("陳小晴（示範） 已報到，請至「候診與服務」查看。", { exact: true }).waitFor();
      await page.getByRole("link", { name: "預約與紀錄", exact: true }).click();
      await page.getByRole("heading", { name: "預約管理", exact: true }).waitFor();
      await page.setViewportSize({ width, height: 700 }); // 確保內容比視窗高，才測得到捲動位置
      await page.evaluate(() => window.scrollTo({ top: 100, behavior: "instant" }));
      assert.ok(await page.evaluate(() => scrollY) > 50);
      await page.getByRole("button", { name: "未來七天", exact: true }).click();
      await page.waitForURL(url => url.searchParams.get("view") === "week");
      assert.ok(await page.evaluate(() => scrollY) > 50, "切換預約篩選不應強制回頂端");
      await page.getByRole("button", { name: "示範說明", exact: true }).click();
      await page.getByRole("heading", { name: "關於這次示範", exact: true }).waitFor();
      await page.getByRole("button", { name: "繼續體驗", exact: true }).click();
      await page.goto(preview.origin + "/demo?mode=admin&tab=patients");
      await page.getByPlaceholder("搜尋既有客戶", { exact: true }).fill("陳小晴");
      await page.getByText("本頁 1 位", { exact: true }).waitFor();
      await page.goto(preview.origin + "/demo?mode=admin&tab=schedule");
      await page.getByRole("button", { name: "設定常用時段", exact: true }).click();
      await page.getByLabel("開始時間", { exact: true }).first().fill("09:30");
      await page.getByRole("button", { name: "儲存常用時段", exact: true }).click();
      await page.getByRole("dialog").waitFor({ state: "hidden" });
      await page.getByRole("button", { name: "設定常用時段", exact: true }).click();
      assert.equal(await page.getByLabel("開始時間", { exact: true }).first().inputValue(), "09:30");
      await page.keyboard.press("Escape");
      await page.getByRole("navigation", { name: "切換示範視角" }).getByRole("link", { name: "院所門面", exact: true }).click();
      await page.getByRole("navigation", { name: "店家內容", exact: true }).getByRole("link", { name: "服務項目", exact: true }).click();
      await page.waitForURL(url => url.hash === "#services");
      await page.waitForFunction(() => {
        const section = document.querySelector("#services").getBoundingClientRect();
        const header = document.querySelector('[aria-label="示範體驗導覽"]').getBoundingClientRect();
        return section.top >= header.bottom - 1 && section.top < innerHeight;
      });
      await page.screenshot({ path: `${dir}/smooth-clinic-${width}.png`, animations: "disabled" });
      await intact(page, errors, network);
    } finally { await page.close(); }
  }
});

test("完成示範預約後能在後台找到同一筆資料；重置需確認，不動真實登入", async () => {
  for (const width of [390, 1440]) {
    const { page, errors, network } = await open(width);
    try {
      await page.goto(preview.origin + "/demo?mode=booking");
      await page.getByRole("button", { name: /初次肌膚諮詢/ }).click();
      await page.getByRole("button", { name: "選擇預約時間", exact: true }).click();
      await page.getByRole("button", { name: /林醫師（示範）/ }).locator("img").evaluate(image => image.decode());
      await page.screenshot({ path: `${dir}/booking-doctor-${width}.png`, animations: "disabled" });
      await page.getByRole("button", { name: /不指定人員|不指定/ }).first().click();
      // 桌面直接點該日的空格；手機先選日期再選時段
      if (width < 768) await page.locator(`button[data-date="${demoDay(1)}"]`).click();
      await (width < 768 ? page : page.locator(`[role="group"][data-date="${demoDay(1)}"]`)).getByRole("button", { name: "09:00", exact: true }).click();
      await page.getByRole("button", { name: "確認預約資料", exact: true }).click();
      await page.getByText("陳小晴（示範）", { exact: true }).waitFor();
      await page.locator("#privacy").click();
      await page.getByRole("button", { name: "完成示範預約", exact: true }).click();
      await page.getByRole("heading", { name: "示範預約完成", exact: true }).waitFor();
      await page.screenshot({ path: `${dir}/success-${width}.png` });
      await page.getByRole("link", { name: "到後台查看此預約", exact: true }).click();
      await page.waitForURL(url => url.searchParams.get("mode") === "admin" && url.searchParams.get("start") === demoDay(1));
      await page.locator(".cross-admin").getByText("陳小晴（示範）", { exact: false }).filter({ visible: true }).first().waitFor();
      assert.equal(new URL(page.url()).searchParams.get("start"), demoDay(1));
      await page.getByRole("tab", { name: width < 768 ? "七日清單" : "週行程", exact: true }).click();
      await page.waitForURL(url => url.searchParams.get("mode") === "admin" && url.searchParams.get("view") === "week");
      await intact(page, errors, network);
      await page.getByRole("button", { name: "重置", exact: true }).click();
      await page.getByRole("button", { name: "保留示範資料", exact: true }).click();
      assert.match(page.url(), /mode=admin/);
      await page.getByRole("button", { name: "重置", exact: true }).click();
      await page.getByRole("button", { name: "確認重置", exact: true }).click();
      await page.getByRole("heading", { name: "澄光美學診所｜示範", exact: true }).waitFor();
      await intact(page, errors, network);
    } finally { await page.close(); }
  }
});

test("院所後台各功能可載入，新增服務會反映到示範門面，重新整理還原", async () => {
  const { page, errors, network } = await open();
  try {
    for (const tab of ["appointments", "queue", "patients", "schedule", "analytics", "stats", "info", "personnel", "services", "announcements", "subscription"]) {
      await page.goto(preview.origin + `/demo?mode=admin&tab=${tab}`);
      await page.locator(".cross-admin h1").waitFor();
      await page.waitForFunction(() => !document.querySelector('.cross-admin [aria-label="載入後台中…"]'));
      if (tab === "analytics") await page.getByRole("heading", { name: "預約來源", exact: true }).waitFor();
      if (tab === "stats") await page.getByText(/平均看診 \d+(\.\d+)? 分鐘/).first().waitFor();
      if (tab === "queue") await page.getByRole("heading", { name: "林醫師（示範）", exact: true }).waitFor();
      if (tab === "patients") await page.getByRole("button", { name: "查看陳小晴（示範）的客戶檔案", exact: true }).first().waitFor();
      if (tab === "services") await page.getByText("初次肌膚諮詢", { exact: true }).waitFor();
      if (tab === "personnel") await page.getByRole("img", { name: "林醫師（示範）", exact: true }).evaluate(image => image.decode());
      if (tab === "announcements") await page.getByText("歡迎體驗完整預約流程", { exact: false }).first().waitFor();
      if (tab === "subscription") await page.getByRole("heading", { name: "訂閱與付款狀態", exact: true }).waitFor();
      assert.doesNotMatch(await page.locator(".cross-admin").innerText(), /此操作不提供示範|無法載入|載入失敗|發生錯誤/);
      await intact(page, errors, network);
    }
    await page.goto(preview.origin + "/demo?mode=admin&tab=services");
    await page.getByRole("button", { name: "新增服務", exact: true }).click();
    await page.getByLabel("服務名稱", { exact: true }).fill("新增示範服務");
    await page.getByRole("button", { name: "儲存服務", exact: true }).click();
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    await page.getByText("新增示範服務", { exact: true }).waitFor();
    await page.getByRole("navigation", { name: "切換示範視角" }).getByRole("link", { name: "院所門面", exact: true }).click();
    await page.waitForURL(preview.origin + "/demo");
    await page.locator("#services").getByText("新增示範服務", { exact: true }).waitFor();
    await page.reload(); await page.getByRole("heading", { name: "澄光美學診所｜示範", exact: true }).waitFor();
    assert.equal(await page.getByText("新增示範服務", { exact: true }).count(), 0);
    await intact(page, errors, network);
  } finally { await page.close(); }
});

test("院所頁的一週行事曆點時段後，直接帶著日期與時間到確認步驟", async () => {
  for (const width of [390, 1440]) {
    const { page, errors, network } = await open(width);
    try {
      await page.goto(preview.origin + "/demo");
      assert.equal(await page.locator("main").getByRole("link", { name: "查看可約時段", exact: true }).first().getAttribute("href"), "/demo?mode=booking");
      const week = page.getByRole("region", { name: "挑一個你方便的時間", exact: true });
      if (width < 768) await week.locator(`button[data-date="${demoDay(1)}"]`).click();
      await (width < 768 ? week : week.locator(`[role="group"][data-date="${demoDay(1)}"]`)).getByRole("button", { name: "09:30", exact: true }).click();
      await page.getByRole("heading", { name: "確認預約資料", exact: true }).waitFor();
      await page.getByRole("button", { name: "返回", exact: true }).click();
      const picked = width < 768 ? page : page.locator(`[role="group"][data-date="${demoDay(1)}"]`);
      assert.equal(await picked.getByRole("button", { name: "09:30", exact: true }).getAttribute("aria-pressed"), "true");
      await intact(page, errors, network);
    } finally { await page.close(); }
  }
});
