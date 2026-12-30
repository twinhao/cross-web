import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import { startPreview, buildProblem, CHROME } from "./support/built-app.mjs";
import { setupComplete, facilityId } from "./support/admin-complete.mjs";
let preview, browser;
const origin = process.env.ADMIN_SIDEBAR_ORIGIN;
const dir =
  process.env.ADMIN_SIDEBAR_EVIDENCE_DIR ??
  "/private/tmp/cross-admin-sidebar-local-20261024";
const path = (tab) => `/admin/clinics/${facilityId}?tab=${tab}`;
before(async () => {
  if (!origin) assert.equal(buildProblem(), null);
  preview = origin ? { origin, stop() {} } : await startPreview(4403);
  browser = await chromium.launch({ executablePath: CHROME });
  await mkdir(dir, { recursive: true });
});
after(async () => {
  await browser?.close();
  preview?.stop();
});
async function ready(page, collapsed) {
  await page.waitForFunction(
    (value) =>
      document.querySelector("aside")?.getAttribute("data-collapsed") ===
      String(value),
    collapsed,
  );
}
async function noOverflow(page) {
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
  );
}

test("桌面側欄可收合並記住偏好，鍵盤換頁及重新整理保留選取與院所", async () => {
  const { page, errors } = await setupComplete(browser, preview.origin, {
    role: "facility_admin",
  });
  try {
    await page.goto(preview.origin + path("appointments"));
    await ready(page, false);
    const nav = page.getByRole("navigation", {
      name: "後台主要導覽",
      exact: true,
    });
    assert.deepEqual(await nav.locator("section>p").allTextContents(), [
      "日常作業",
      "客戶與營運",
      "設定與帳務",
    ]);
    await page.getByRole("button", { name: "收合側邊欄", exact: true }).click();
    await ready(page, true);
    assert.equal(
      await page.evaluate(() =>
        localStorage.getItem("cross_admin_sidebar_collapsed"),
      ),
      "true",
    );
    await page.waitForFunction(
      () =>
        Math.round(
          document.querySelector("aside").getBoundingClientRect().width,
        ) === 72,
    );
    const link = nav.getByRole("link", { name: "排班管理", exact: true });
    await link.focus();
    await page.keyboard.press("Enter");
    await page.waitForURL("**tab=schedule**");
    assert.equal(
      await nav
        .getByRole("link", { name: "排班管理", exact: true })
        .getAttribute("aria-current"),
      "page",
    );
    assert(new URL(page.url()).pathname.includes(facilityId));
    await page.reload();
    await ready(page, true);
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: dir + "/desktop-collapsed.png",
      animations: "disabled",
    });
    await page.getByRole("button", { name: "開啟帳戶選單", exact: true }).click();
    await page.getByRole("dialog", {name:"帳戶選單",exact:true}).getByRole("button", { name: "修改密碼", exact: true }).click();
    await page
      .getByRole("dialog")
      .getByRole("heading", { name: "修改密碼", exact: true })
      .waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "展開側邊欄", exact: true }).click();
    await ready(page, false);
    await page.reload();
    await ready(page, false);
    assert.equal(
      await page.evaluate(() =>
        localStorage.getItem("cross_admin_sidebar_collapsed"),
      ),
      "false",
    );
    await noOverflow(page);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test("平板預設窄版，手機完整選單可關閉、換頁與旋轉，長院所名稱及亮暗色無溢出", async () => {
  for (const width of [360, 768, 1440])
    for (const color of ["light", "dark"]) {
      const { page, state, errors } = await setupComplete(
        browser,
        preview.origin,
        { width, role: "facility_admin" },
      );
      state.clinic.name =
        "虛構醫美院所・很長的分院名稱與服務中心・僅供側欄版面測試";
      try {
        await page.addInitScript(
          (mode) => localStorage.setItem("theme", mode),
          color,
        );
        await page.goto(preview.origin + path("patients"));
        await page
          .getByRole("heading", { name: "客戶管理", exact: true })
          .waitFor();
        await ready(page, width < 1024);
        if (width === 360) {
          const more = page
            .getByRole("navigation", { name: "手機後台主要導覽" })
            .getByRole("button", { name: "更多", exact: true });
          await more.click();
          const sheet = page.getByRole("dialog");
          await sheet.waitFor();
          assert.equal(
            await sheet
              .locator("[data-sidebar-compact]")
              .getAttribute("data-sidebar-compact"),
            "false",
          );
          await sheet
            .getByRole("link", { name: "排班管理", exact: true })
            .waitFor();
          await page.waitForLoadState("networkidle");
          await page.screenshot({
            path: `${dir}/${width}-${color}.png`,
            animations: "disabled",
          });
          await page.keyboard.press("Escape");
          await sheet.waitFor({ state: "hidden" });
          await page
            .getByRole("button", { name: "開啟後台選單", exact: true })
            .click();
          await sheet
            .getByRole("link", { name: "排班管理", exact: true })
            .click();
          await sheet.waitFor({ state: "hidden" });
          await page.waitForURL("**tab=schedule**");
          await page
            .getByRole("button", { name: "開啟後台選單", exact: true })
            .click();
          await sheet.waitFor();
          await page.setViewportSize({ width: 1024, height: 600 });
          await sheet.waitFor({ state: "hidden" });
          await page
            .locator("aside")
            .getByRole("link", { name: "預約管理", exact: true })
            .click();
          await page.waitForURL("**tab=appointments**");
        } else {
          const nav = page.locator("aside nav"),
            active = nav.getByRole("link", { name: "客戶管理", exact: true });
          assert.equal(await active.getAttribute("aria-current"), "page");
          assert.notEqual(
            await active.evaluate((e) => getComputedStyle(e).backgroundColor),
            "rgba(0, 0, 0, 0)",
          );
          await page.waitForLoadState("networkidle");
          await page.screenshot({
            path: `${dir}/${width}-${color}.png`,
            animations: "disabled",
          });
        }
        await noOverflow(page);
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    }
});

test("平台與院所側欄清楚區分，品牌返回保留所選院所，短視窗仍可操作帳戶按鈕", async () => {
  const { page, state, errors } = await setupComplete(browser, preview.origin, {
    width: 1440,
  });
  try {
    await page.goto(preview.origin + path("info"));
    await page
      .locator("aside")
      .getByRole("link", { name: "Cross · 今日工作台", exact: true })
      .click();
    await page.waitForURL("**tab=today**");
    assert(new URL(page.url()).pathname.includes(facilityId));
    await page
      .locator("aside")
      .getByRole("link", { name: "返回平台院所管理", exact: true })
      .click();
    await page.waitForURL("**/admin/clinics");
    await page
      .getByRole("navigation", { name: "平台管理導覽", exact: true })
      .getByRole("link", { name: "院所管理", exact: true })
      .waitFor();
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: dir + "/platform.png",
      animations: "disabled",
    });
    state.clinic.name = "虛構短視窗測試院所";
    await page.goto(preview.origin + path("subscription"));
    await page.setViewportSize({ width: 1024, height: 480 });
    for (const name of ["修改密碼", "登出"]) {
      const box = await page
        .locator("aside")
        .getByRole("button", { name, exact: true })
        .boundingBox();
      assert(box.y >= 0 && box.y + box.height <= 480);
    }
    await noOverflow(page);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test("側欄只留一個院所設定，子頁由頁內分頁切換；收合圖示支援提示與鍵盤", async () => {
  const {page,errors}=await setupComplete(browser,preview.origin,{role:"facility_admin"});
  try {
    await page.goto(preview.origin+path("appointments"));await ready(page,false);
    const nav=page.getByRole("navigation",{name:"後台主要導覽",exact:true});
    const settings=nav.getByRole("link",{name:"院所設定",exact:true});
    await settings.click();await page.waitForURL("**tab=info**");
    assert.deepEqual((await page.getByRole("tablist",{name:"院所設定分類",exact:true}).getByRole("tab").allTextContents()).map(text=>text.trim()),["院所設定","人員設定","服務項目","診間與設備","公告"]);
    await page.getByRole("tab",{name:"人員設定",exact:true}).click();await page.waitForURL("**tab=personnel**");
    assert.equal(await settings.getAttribute("aria-current"),"page");
    assert.equal(await nav.locator('[aria-current="page"]').count(),1);
    await page.getByRole("button",{name:"收合側邊欄",exact:true}).click();await ready(page,true);
    assert.equal(await settings.getAttribute("aria-current"),"page");
    await settings.focus();await page.getByRole("tooltip").getByText("院所設定",{exact:true}).waitFor();
    await page.keyboard.press("Escape");await page.getByRole("tooltip").waitFor({state:"hidden"});
    const schedule=nav.getByRole("link",{name:"排班管理",exact:true});await schedule.hover();
    await page.getByRole("tooltip").getByText("排班管理",{exact:true}).waitFor();
    const tip=await page.getByRole("tooltip").boundingBox();assert(tip.x>=72&&tip.x+tip.width<=1440);
    await schedule.focus();await page.keyboard.press("Enter");await page.waitForURL("**tab=schedule**");
    await noOverflow(page);assert.deepEqual(errors,[]);
  }finally{await page.close();}
});

test("展開側欄的小月曆可換月，點日期直接打開當天預約", async () => {
  const {page,errors}=await setupComplete(browser,preview.origin,{role:"facility_admin"});
  try{
    await page.setViewportSize({width:1440,height:1000});await page.goto(preview.origin+path("patients"));await ready(page,false);
    const calendar=page.locator("aside").getByRole("region",{name:"依日期查看預約",exact:true});
    const before=await calendar.locator("p").textContent();
    await calendar.getByRole("button",{name:"月曆下個月",exact:true}).click();assert.notEqual(await calendar.locator("p").textContent(),before);
    await calendar.getByRole("link",{name:/月 15 日的預約/}).click();
    await page.waitForURL(url=>url.searchParams.get("tab")==="appointments"&&/-15$/.test(url.searchParams.get("start"))&&url.searchParams.get("start")===url.searchParams.get("end"));
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
});

test("手機選單可進院所設定；員工只看到可用的選單及客戶快捷入口", async () => {
  for(const role of ["facility_admin","facility_staff"]){
    const {page,errors,requests}=await setupComplete(browser,preview.origin,{role,width:390});
    try{
      await page.goto(preview.origin+path("personnel"));await ready(page,true);
      const mobile=page.getByRole("navigation",{name:"手機後台主要導覽",exact:true});
      assert.equal(await mobile.getByRole("link",{name:role==="facility_admin"?"叫號":"客戶",exact:true}).count(),1);
      await page.getByRole("tab",{name:"服務項目",exact:true}).waitFor();
      assert.equal(await page.getByRole("tab",{name:"公告",exact:true}).count(),role==="facility_admin"?1:0);
      await mobile.getByRole("button",{name:"更多",exact:true}).click();
      const sheet=page.getByRole("dialog"),settings=sheet.getByRole("link",{name:"院所設定",exact:true});
      assert.equal(await settings.getAttribute("aria-current"),"page");
      assert.equal(await sheet.getByRole("link",{name:"叫號與報到",exact:true}).count(),role==="facility_admin"?1:0);
      await settings.click();await sheet.waitFor({state:"hidden"});await page.waitForURL("**tab=info**");
      await noOverflow(page);assert.deepEqual(errors,[]);assert.equal(requests.filter(r=>r.method!=="GET").length,0);
    }finally{await page.close();}
  }
});

test("收合窄欄在一般高度無需捲動，短視窗仍能用鍵盤抵達最後功能及帳戶", async () => {
  const {page,errors,requests}=await setupComplete(browser,preview.origin,{role:"facility_admin",width:1024});
  try{
    await page.addInitScript(()=>localStorage.setItem("cross_admin_sidebar_collapsed","true"));
    await page.setViewportSize({width:1024,height:733});await page.goto(preview.origin+path("appointments"));await ready(page,true);
    const aside=page.locator("aside"),nav=aside.getByRole("navigation",{name:"後台主要導覽",exact:true});
    assert.equal(await nav.evaluate(e=>e.scrollHeight<=e.clientHeight),true);
    assert.match(await aside.getByRole("link",{name:"Cross · 今日工作台",exact:true}).getAttribute("title"),/虛構醫美操作測試院所/);
    assert.equal(await aside.getByRole("button",{name:"修改密碼",exact:true}).count(),0);
    await page.screenshot({path:dir+"/rail-733.png",animations:"disabled"});
    const account=aside.getByRole("button",{name:"開啟帳戶選單",exact:true});
    await account.click();const popup=page.getByRole("dialog",{name:"帳戶選單",exact:true});await popup.waitFor();
    await page.keyboard.press("Escape");await popup.waitFor({state:"hidden"});
    assert.equal(await account.evaluate(e=>e===document.activeElement),true);
    await page.setViewportSize({width:1024,height:420});
    const subscription=nav.getByRole("link",{name:"我的訂閱",exact:true});await subscription.focus();
    assert(await nav.evaluate(e=>e.scrollTop)>0);
    const linkBox=await subscription.boundingBox(),accountBox=await account.boundingBox();assert(linkBox.y+linkBox.height<=accountBox.y);assert(accountBox.y+accountBox.height<=420);
    await page.keyboard.press("Enter");await page.getByRole("heading",{name:"我的訂閱",exact:true}).waitFor();
    await page.screenshot({path:dir+"/rail-short.png",animations:"disabled"});
    await account.click();await page.getByRole("dialog",{name:"帳戶選單",exact:true}).getByRole("button",{name:"登出",exact:true}).click();
    await page.waitForURL("**/admin/login");assert.equal(await page.evaluate(()=>localStorage.getItem("access_token")),null);
    assert.equal(requests.filter(r=>r.method!=="GET").length,0);assert.deepEqual(errors,[]);
  }finally{await page.close();}
});

test("示範頁開關帳戶選單保留捲動位置，焦點正確且不連正式 API",async()=>{
  const page=await browser.newPage({viewport:{width:1200,height:826}}),errors=[],api=[];
  await page.addInitScript(()=>localStorage.setItem("cross_admin_sidebar_collapsed","true"));
  page.on("pageerror",e=>errors.push(e.message));await page.route("**/api/**",r=>{api.push(r.request().url());return r.abort();});
  try{
    await page.goto(preview.origin+"/demo?mode=admin&tab=appointments");await ready(page,true);await page.getByText("共 4 筆",{exact:true}).waitFor();
    await page.evaluate(()=>window.scrollTo({top:100,behavior:"instant"}));const scroll=await page.evaluate(()=>scrollY);
    const account=page.getByRole("button",{name:"開啟帳戶選單",exact:true});const box=await account.boundingBox();assert(box.y>=0&&box.y+box.height<=826);await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
    const popup=page.getByRole("dialog",{name:"帳戶選單",exact:true});await popup.waitFor();assert.equal(await page.evaluate(()=>scrollY),scroll);
    assert.equal(await popup.getByRole("button",{name:"修改密碼",exact:true}).evaluate(e=>e===document.activeElement),true);
    await page.keyboard.press("Escape");await popup.waitFor({state:"hidden"});assert.equal(await page.evaluate(()=>scrollY),scroll);assert.equal(await account.evaluate(e=>e===document.activeElement),true);
    assert.deepEqual(api,[]);assert.deepEqual(errors,[]);
  }finally{await page.close();}
});
