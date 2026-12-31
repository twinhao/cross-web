# 連結預覽圖

2026-12-31 更新。貼連結到脆、LINE、Facebook 等平台時顯示的圖，皆為 1200×630，英文頁使用同名加 `-en` 的英文版。

| 頁面 | 圖片 |
|---|---|
| 首頁與一般頁 | `static/social/cross-overview-20261231.png` |
| `/join`、`/demo` | `static/social/cross-clinics-20261231.jpg` |
| 診所頁 | 動態產生，`src/lib/og/clinic-og.ts`；只有開放線上預約的院所才寫「線上預約」 |

- 路徑集中在 `src/lib/seo/social.ts`；`/demo` 不做伺服器渲染，預覽由 `src/hooks.server.ts` 補上。
- 改圖：編輯 `scripts/social/cards.html`，更新 `scripts/generate-social-cards.mjs` 的 `VERSION` 與 `social.ts`，再執行 `node scripts/generate-social-cards.mjs`（需 macOS 與 Chrome）。診所圖改版則遞增 `clinic-detail.ts` 的 `?v=`。
- 照片為 Pexels 授權素材（17640379），屬空間示意，不是合作院所。
- 已發表的貼文與平台快取由各平台管理，換檔名只影響重新抓取的連結。
