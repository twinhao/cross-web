import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import { startPreview, buildProblem, CHROME } from "./support/built-app.mjs";
import { setupComplete, facilityId } from "./support/admin-complete.mjs";
import { FALLBACK_TAXONOMY } from "../src/lib/api/service-categories.ts";
import {
  searchFiltersQuery,
  parseSearchFilters,
} from "../src/lib/clinic-search.ts";
const external = process.env.CUSTOMER_JOURNEY_ORIGIN;
const dir =
  process.env.CUSTOMER_JOURNEY_EVIDENCE_DIR ??
  "/private/tmp/cross-journey-local-20261024";
let browser, preview;
const clinics = [
  {
    id: "clinic-phone",
    name: "虛構除毛院所",
    address: "臺北市信義區測試路1號",
    phone: "0200000000",
    facility_type: "aesthetic",
    departments: [],
    service_names: ["elysion冰氛除毛"],
    online_booking_enabled: false,
    phone_booking_enabled: true,
  },
  {
    id: "clinic-online",
    name: "虛構諮詢院所",
    address: "高雄市三民區測試路1號",
    phone: null,
    facility_type: "aesthetic",
    departments: [],
    service_names: ["肌膚諮詢"],
    online_booking_enabled: true,
  },
];
before(async () => {
  if (!external) assert.equal(buildProblem(), null);
  preview = external
    ? { origin: external, stop() {} }
    : await startPreview(4405);
  browser = await chromium.launch({ executablePath: CHROME });
  await mkdir(dir, { recursive: true });
});
after(async () => {
  await browser?.close();
  preview?.stop();
});
async function guest(width = 390, dark = false, member = false) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    colorScheme: dark ? "dark" : "light",
  });
  const errors = [],
    writes = [];
  const state = { failMember: true };
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => errors.push(e.message));
  if (member)
    await page.addInitScript(() =>
      localStorage.setItem("access_token", "journey-fixture"),
    );
  await page.route("**/api/**", (route) => {
    const req = route.request(),
      path = new URL(req.url()).pathname;
    if (!["GET", "HEAD"].includes(req.method()))
      writes.push({ path, body: req.postDataJSON() });
    const user = {
      id: "fixture-member",
      display_name: "虛構會員",
      email: "fixture@example.invalid",
      roles: ["patient"],
      facility_id: null,
      is_active: true,
    };
    let body =
      path === "/api/v1/booking/clinics"
        ? clinics
        : path === "/api/v1/service-categories"
          ? FALLBACK_TAXONOMY
          : path === "/api/v1/auth/me"
            ? user
            : [];
    let status = 200;
    if (path === "/api/join") body = { ok: true };
    if (path === "/api/v1/member/appointments") {
      status = state.failMember ? 500 : 200;
      body = state.failMember
        ? { detail: "虛構讀取失敗" }
        : [
            {
              id: "appointment-fixture",
              facility_name: "虛構預約院所",
              staff_name: "虛構專業人員",
              appointment_date: "2026-12-01",
              appointment_time: "09:00:00",
              status: "confirmed",
              booking_number: "FIXTURE-001",
            },
          ];
    }
    if (path === "/api/v1/member/patients" && state.failMember) {
      status = 500;
      body = { detail: "虛構讀取失敗" };
    }
    return route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
  return { page, errors, writes, state };
}
async function fits(page) {
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
  );
}

test("公開篩選可序列化並還原療程、地區、分類、預約方式與排序", () => {
  const qs =
    "q=elysion&city=臺北市&type=aesthetic&cat=aes_laser&online=1&sort=name";
  const filters = parseSearchFilters(new URLSearchParams(qs));
  const round = new URLSearchParams(searchFiltersQuery(filters, "name"));
  assert.deepEqual(parseSearchFilters(round), filters);
  assert.equal(round.get("sort"), "name");
});

test("手機及桌面兩端入口、登入轉向與院所示意可操作，亮暗色無溢出", async () => {
  for (const width of [320, 551, 1440])
    for (const dark of [false, true]) {
      const { page, errors, writes } = await guest(width, dark);
      try {
        await page.goto(preview.origin + "/");
        await page
          .getByRole("button", { name: /^(院所專區|更多選單)$/, exact: true })
          .click();
        const nav = page.getByRole("navigation", { name: "院所專區導覽" });
        await nav
          .getByRole("link", { name: "院所登入", exact: true })
          .waitFor();
        await fits(page);
        if (!dark)
          await page.screenshot({
            path: `${dir}/entry-${width}.png`,
            animations: "disabled",
          });
        await nav.getByRole("link", { name: "院所登入", exact: true }).click();
        await page.waitForURL("**/admin/login");
        await page
          .getByRole("link", { name: "前往會員登入", exact: true })
          .click();
        await page.waitForURL("**/auth");
        await page
          .getByRole("link", { name: "前往院所登入", exact: true })
          .waitFor();
        await page.goto(preview.origin + "/join#product-preview");
        await page
          .getByRole("button", { name: /客戶 D，.*已預約/ })
          .click();
        await page
          .getByRole("button", { name: /客戶 D，.*已報到/ })
          .waitFor();
        await fits(page);
        if (width !== 551)
          await page
            .locator("#product-preview")
            .screenshot({
              path: `${dir}/showcase-${width}-${dark}.png`,
              animations: "disabled",
            });
        assert.deepEqual(errors, []);
        assert.deepEqual(writes, []);
      } finally {
        await page.close();
      }
    }
});

test("療程搜尋、電話與線上預約的快速檢視、重新整理與返回一致", async () => {
  const { page, errors, writes } = await guest();
  try {
    await page.goto(preview.origin + "/search");
    const sorting = page.getByRole("combobox", { name: "排序方式", exact: true });
    assert((await sorting.boundingBox()).height >= 44, "手機排序入口保留足夠點擊範圍");
    await sorting.click();
    await page.locator('[data-slot="select-content"]').evaluate((content) =>
      Promise.all(content.getAnimations().map((animation) => animation.finished)));
    assert((await page.getByRole("option", { name: "預設排序", exact: true }).boundingBox()).height >= 44);
    await page.keyboard.press("Escape");
    const input = page.getByRole("textbox", {
      name: "搜尋院所、療程、專業人員或地址",
    });
    await input.fill("elysion");
    await page.getByText("虛構除毛院所", { exact: true }).waitFor();
    await page.waitForURL((url) => url.searchParams.get("q") === "elysion");
    assert.equal(
      await page.getByText("虛構諮詢院所", { exact: true }).count(),
      0,
    );
    await page.getByRole("button", { name: "快速檢視", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("link", { name: "電話預約", exact: true }).waitFor();
    assert.equal(
      await dialog
        .getByRole("link", { name: "查看可約時段", exact: true })
        .count(),
      0,
    );
    await page.keyboard.press("Escape");
    await input.fill("");
    await page
      .getByRole("button", { name: "只看可線上預約", exact: true })
      .click();
    await page.waitForURL((url) => url.searchParams.get("online") === "1");
    await page.reload();
    await page.getByText("虛構諮詢院所", { exact: true }).waitFor();
    assert.equal(
      await page.getByText("虛構除毛院所", { exact: true }).count(),
      0,
    );
    const saved = page.url();
    await page.goto(preview.origin + "/auth");
    await page.goBack();
    await page.getByText("虛構諮詢院所", { exact: true }).waitFor();
    assert.equal(page.url(), saved);
    await page.getByRole("button", { name: "快速檢視", exact: true }).click();
    await dialog
      .getByRole("link", { name: "查看可約時段", exact: true })
      .waitFor();
    await fits(page);
    await page.screenshot({
      path: `${dir}/search-online.png`,
      animations: "disabled",
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
  } finally {
    await page.close();
  }
});

test("選擇方案延續到申請與通知內容，所有送出均為虛構 API", async () => {
  const { page, errors, writes } = await guest();
  try {
    await page.goto(preview.origin + "/pricing");
    await page
      .getByRole("link", { name: "申請院所導入 （專業版）", exact: true })
      .click();
    await page.waitForURL("**/join/apply?plan=pro");
    await page
      .getByText("目前想了解：專業版，可在服務資訊步驟調整。", { exact: true })
      .waitFor();
    await page.getByRole("button", { name: "下一步", exact: true }).click();
    await page.getByLabel("商家名稱").fill("虛構測試診所");
    await page.getByLabel("聯絡人姓名").fill("虛構負責人");
    await page.getByLabel("聯絡電話").fill("0900000000");
    await page
      .getByLabel("Email", { exact: false })
      .fill("fixture@example.invalid");
    await page.getByRole("combobox", { name: "縣市" }).click();
    await page.getByRole("option", { name: "臺北市", exact: true }).click();
    await page.getByRole("button", { name: "下一步", exact: true }).click();
    await page.getByRole("combobox", { name: "想了解的方案" }).click();
    await page
      .getByRole("option", { name: "標準版 NT$3,000／月", exact: true })
      .click();
    await page.getByLabel("備註 / 想了解的服務").fill("虛構需求");
    await page.screenshot({
      path: `${dir}/plan-interest.png`,
      animations: "disabled",
    });
    await page
      .getByRole("button", { name: "送出加入申請", exact: true })
      .click();
    await page
      .getByRole("heading", { name: "輸入驗證碼，立即開通後台", exact: true })
      .waitFor();
    assert.equal(writes.length, 1);
    assert.match(writes[0].body.message, /方案意向：標準版（待確認，非訂購）/);
    assert.match(writes[0].body.message, /虛構需求/);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test("會員讀取失敗不偽裝空預約，重試後預約可讀且帳戶資料獨立", async () => {
  const { page, errors, state } = await guest(390, false, true);
  try {
    await page.goto(preview.origin + "/member");
    await page
      .getByRole("button", { name: "重新載入預約", exact: true })
      .waitFor();
    assert.equal(
      await page.getByText("目前沒有即將到來的預約", { exact: true }).count(),
      0,
    );
    assert.equal(await page.locator('[data-slot="tabs-list"]').count(), 0);
    await page.screenshot({
      path: `${dir}/member-error.png`,
      animations: "disabled",
    });
    state.failMember = false;
    await page
      .getByRole("button", { name: "重新載入預約", exact: true })
      .click();
    await page.locator('[role="tabpanel"]:visible').getByText("虛構預約院所", { exact: true }).waitFor();
    const appointment = await page
      .locator('[role="tabpanel"]:visible')
      .getByText("虛構預約院所", { exact: true })
      .boundingBox();
    assert.equal(await page.getByRole("heading", { name: "虛構會員", exact: true }).count(),0);
    assert.equal(await page.getByRole("button", { name: "刪除帳號", exact: true }).count(),0);
    assert(appointment.y < 900);
    await fits(page);
    await page.screenshot({
      path: `${dir}/member-ready.png`,
      animations: "disabled",
    });
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test("院所上線清單區分方案與時段，僅查詢 API 且失敗可重試", async () => {
  const { page, state, requests, errors } = await setupComplete(
    browser,
    preview.origin,
    { role: "facility_admin", width: 390, free: true },
  );
  let failSlots = false;
  await page.route("**/api/v1/booking/clinics/*/slots*", (route) =>
    route.fulfill({
      status: failSlots ? 500 : 200,
      contentType: "application/json",
      body: JSON.stringify(
        failSlots
          ? { detail: "虛構錯誤" }
          : [
              {
                date: "2026-12-01",
                slots: [{ id: "slot", time: "09:00", isAvailable: true }],
              },
            ],
      ),
    }),
  );
  try {
    await page.goto(preview.origin + `/admin/clinics/${facilityId}?tab=info`);
    const panel = page
      .locator("details")
      .filter({
        has: page.locator("summary", { hasText: "院所門面與預約上線檢查" }),
      });
    await panel.waitFor();
    await page.waitForFunction(
      () =>
        document.querySelector("details ul")?.getAttribute("aria-busy") ===
        "false",
    );
    assert.match(await panel.innerText(), /免費版可展示門面/);
    assert.equal(
      requests.filter((r) => r.path.endsWith("/start-trial")).length,
      0,
    );
    await panel.screenshot({
      path: `${dir}/readiness-free.png`,
      animations: "disabled",
    });
    state.clinic.subscription_plan = "standard";
    await page.reload();
    await page.waitForFunction(() =>
      document
        .querySelector("#clinic-readiness [role=status]")
        ?.textContent.includes("已找到可線上預約的時段"),
    );
    failSlots = true;
    await page.getByRole("region", { name: "院所上線準備", exact: true })
      .getByRole("button", { name: "重新檢查設定", exact: true })
      .click();
    await panel
      .getByText("時段讀取失敗，請重新檢查。", { exact: true })
      .waitFor();
    failSlots = false;
    await page.getByRole("region", { name: "院所上線準備", exact: true })
      .getByRole("button", { name: "重新檢查設定", exact: true })
      .click();
    await page.locator("#clinic-readiness").getByRole("status").getByText("已找到可線上預約的時段", { exact: true }).waitFor();
    await fits(page);
    await panel.screenshot({
      path: `${dir}/readiness-paid.png`,
      animations: "disabled",
    });
    assert.deepEqual(errors, []);
    assert.equal(requests.filter((r) => r.method !== "GET").length, 0);
  } finally {
    await page.close();
  }
});

test("慢速載入互動程式時先停用操作，就緒後首次操作可完成", async () => {
  for (const path of ["/", "/search", "/join", "/join/apply"]) {
    const { page, errors } = await guest(390);
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    await page.route("**/_app/immutable/**/*.js", async (route) => { await gate; await route.continue(); });
    try {
      await page.goto(preview.origin + path, { waitUntil: "commit" });
      const control = path === "/" ? page.getByRole("button", { name: /^(院所專區|更多選單)$/, exact: true }) : path === "/search" ? page.getByRole("textbox", { name: "搜尋院所、療程、專業人員或地址" }) : path === "/join" ? page.getByRole("button", { name: /客戶 D，/ }) : page.getByRole("button", { name: "下一步", exact: true });
      await control.waitFor({ state: "visible" });
      assert.equal(await control.isDisabled(), true, path);
      release();
      if (path === "/search") { await control.fill("elysion"); await page.waitForURL((url) => url.searchParams.get("q") === "elysion"); }
      else { await control.click();
        if (path === "/") await page.getByRole("navigation", { name: "院所專區導覽" }).waitFor();
        if (path === "/join") await page.getByRole("button", { name: /客戶 D，.*已報到/ }).waitFor();
        if (path === "/join/apply") await page.getByRole("heading", { name: "基本資料", exact: true }).waitFor();
      }
      assert.deepEqual(errors, []);
    } finally { release(); await page.close(); }
  }
});

test("已啟用但尚未完成服務的院所會自動展開清單，下一步直接連到服務設定", async () => {
  for (const width of [320, 1440]) {
    const { page, state, requests, errors } = await setupComplete(browser, preview.origin, { role: "facility_admin", width });
    state.clinic.description = "虛構院所介紹";
    state.clinic.logo_url = "/cross-icon.png";
    state.services = [];
    try {
      await page.goto(preview.origin + `/admin/clinics/${facilityId}?tab=info`);
      const readiness = page.getByRole("region", { name: "院所上線準備", exact: true });
      const next = readiness.getByRole("group", { name: "下一步設定", exact: true });
      await next.getByText("下一步：啟用服務項目", { exact: true }).waitFor();
      assert.equal(await readiness.locator("details").evaluate((element) => element.open), true);
      assert.ok((await readiness.getByRole("status").boundingBox()).width >= 200, "狀態說明不可被公開頁按鈕擠成窄欄");
      const action = next.getByRole("link", { name: "設定服務項目", exact: true });
      assert.equal(await action.getAttribute("href"), `/admin/clinics/${facilityId}?tab=services`);
      await fits(page);
      await readiness.screenshot({ path: `${dir}/readiness-next-${width}.png`, animations: "disabled" });
      await readiness.locator("summary").click();
      await page.reload();
      await next.getByText("下一步：啟用服務項目", { exact: true }).waitFor();
      assert.equal(await readiness.locator("details").evaluate((element) => element.open), false, "保留使用者收合偏好，下一步仍可直接操作");
      await action.click();
      await page.waitForURL(`**/admin/clinics/${facilityId}?tab=services`);
      assert.deepEqual(errors, []);
      assert.equal(requests.filter((request) => request.method !== "GET").length, 0);
    } finally { await page.close(); }
  }
});

test("設定齊全可收起清單，之後沒有可約時段時再次展開並指向班表", async () => {
  const { page, state, requests, errors } = await setupComplete(browser, preview.origin, { role: "facility_admin", width: 390 });
  state.clinic.description = "虛構院所介紹";
  state.clinic.logo_url = "/cross-icon.png";
  let available = true;
  await page.route("**/api/v1/medical-facilities/*/schedules*", (route) => route.fulfill({ contentType: "application/json", body: JSON.stringify([{ id: "future", staff_id: "staff-1", schedule_date: "2030-01-01", start_time: "09:00", end_time: "12:00" }]) }));
  await page.route("**/api/v1/booking/clinics/*/slots*", (route) => route.fulfill({ contentType: "application/json", body: JSON.stringify(available ? [{ date: "2030-01-01", slots: [{ id: "slot", time: "09:00", isAvailable: true }] }] : []) }));
  try {
    await page.goto(preview.origin + `/admin/clinics/${facilityId}?tab=info`);
    const readiness = page.getByRole("region", { name: "院所上線準備", exact: true });
    await page.waitForFunction(() => document.querySelector('[aria-label="上線設定已確認項目"]')?.getAttribute("aria-valuenow") === "7");
    assert.equal(await readiness.locator("details").evaluate((element) => element.open), false);
    assert.equal(await readiness.getByRole("group", { name: "下一步設定", exact: true }).count(), 0);
    available = false;
    await page.reload();
    const next = readiness.getByRole("group", { name: "下一步設定", exact: true });
    await next.getByText("下一步：實際可預約時段", { exact: true }).waitFor();
    assert.equal(await readiness.locator("details").evaluate((element) => element.open), true);
    assert.equal(await next.getByRole("link", { name: "檢查班表與限制", exact: true }).getAttribute("href"), `/admin/clinics/${facilityId}?tab=schedule`);
    assert.deepEqual(errors, []);
    assert.equal(requests.filter((request) => request.method !== "GET").length, 0);
  } finally { await page.close(); }
});
