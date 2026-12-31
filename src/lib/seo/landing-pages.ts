// 在地落地頁（/area、/specialty 及其子頁）的資料整理、metadata 與 JSON-LD，
// 移植自舊 Next 的 app/area/**、app/specialty/** 的 metadata / generateMetadata 與頁面內 jsonLd。
// 純 TS 模組：node --test 直接 import，內部一律相對路徑。
import { categoryLabel, serviceCategoriesApi, type ServiceTaxonomy } from "../api/service-categories.ts";
import type { SeoProps } from "../components/Seo.svelte";
import { bookableCount, getAllClinics, sortForListing, type LandingClinic } from "./landing-data.ts";
import { localizeHref, tl, type Locale } from "../i18n/core.ts";

type Fetch = typeof globalThis.fetch;

const SITE_URL = "https://cross.twinhao.com";

const areaPath = (city: string) => `/area/${encodeURIComponent(city)}`;
const specialtyPath = (code: string) => `/specialty/${encodeURIComponent(code)}`;

/** /area、/specialty 總覽頁的 metadata；沒有院所開放線上預約時不提「線上預約」 */
export function buildIndexSeo(kind: "area" | "specialty", clinics: LandingClinic[]): SeoProps {
  const bookable = bookableCount(clinics) > 0;
  const title =
    kind === "area"
      ? bookable ? "各縣市診所一覽｜線上預約掛號" : "各縣市診所一覽"
      : bookable ? "各科別診所一覽｜線上預約掛號" : "各科別診所一覽";
  return {
    title,
    description:
      kind === "area"
        ? "依縣市查找台灣各地的診所，查看各科別門診時間、醫師團隊與服務項目。"
        : "依科別查找診所：內科、皮膚科、牙科、中醫、醫美、美容等。比較各科別診所的門診時間與服務。",
    canonical: `/${kind}`,
    openGraph: { type: "website", siteName: "Cross", url: `${SITE_URL}/${kind}`, title: `${title} | Cross` },
  };
}

/** 平行取得所有公開診所（已排除示範院所）與服務分類字彙（同舊版頁面的 Promise.all） */
export async function loadLandingData(
  fetch: Fetch,
): Promise<{ clinics: LandingClinic[]; taxonomy: ServiceTaxonomy }> {
  const [clinics, taxonomy] = await Promise.all([getAllClinics({ fetch }), serviceCategoriesApi.get({ fetch })]);
  return { clinics, taxonomy };
}

/** 科別 code 清單加上中文名（列表與快捷 chip 顯示用） */
export function withLabels(
  categories: { code: string; count: number }[],
  taxonomy: ServiceTaxonomy,
  lang: Locale = "zh-TW",
): { code: string; count: number; label: string }[] {
  return categories.map((c) => ({ ...c, label: categoryLabel(taxonomy, c.code, lang) }));
}

/** 落地頁共用的 JSON-LD：CollectionPage + ItemList（前 50 家）+ 麵包屑（同舊版頁面內的 jsonLd） */
function collectionJsonLd(opts: {
  url: string;
  name: string;
  description: string;
  crumb: { name: string; item: string };
  current: string;
  clinics: LandingClinic[];
}): object {
  const { url, name, description, crumb, current, clinics } = opts;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name,
        description,
      },
      {
        "@type": "ItemList",
        numberOfItems: clinics.length,
        itemListElement: clinics.slice(0, 50).map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}/clinic/${c.id}`,
          name: c.name,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首頁", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: crumb.name, item: crumb.item },
          { "@type": "ListItem", position: 3, name: current, item: url },
        ],
      },
    ],
  };
}

/** 某縣市的院所（精選優先、名稱排序）；縣市比對用網址參數原值（SvelteKit 已解碼一次） */
export function cityClinics(all: LandingClinic[], city: string): LandingClinic[] {
  return sortForListing(all.filter((c) => c.city === city));
}

/** 某服務子類別的院所（精選優先、名稱排序） */
export function specialtyClinics(all: LandingClinic[], code: string): LandingClinic[] {
  return sortForListing(all.filter((c) => c.departments.includes(code)));
}

/** 舊版 app/area/[city]/page.tsx 的 generateMetadata + 頁面 jsonLd（只在有院所時呼叫） */
export function buildAreaSeo(city: string, clinics: LandingClinic[], lang: Locale = "zh-TW"): SeoProps {
  const en = lang === "en";
  const place = tl(lang, city);
  const bookable = bookableCount(clinics);
  const title = en ? `Clinics in ${place}${bookable ? " | Online booking" : ""}` : `${city}診所推薦${bookable ? "｜線上預約掛號" : ""}`;
  const description = en
    ? `${clinics.length} clinics in ${place}${bookable ? `, ${bookable} with online booking` : ""}. ` +
      `Compare opening hours, care teams and services.`
    : `${city}共 ${clinics.length} 家診所${bookable ? `，其中 ${bookable} 家可線上預約` : ""}。` +
      `查詢${city}各科別門診時間、醫師團隊與服務項目。`;
  const path = areaPath(city);
  const url = `${SITE_URL}${localizeHref(path, lang)}`;

  return {
    title,
    description,
    keywords: en
      ? [`${place} clinics`, ...(bookable ? [`${place} online booking`] : []), "clinic appointment"].join(", ")
      : [`${city}診所`, `${city}門診`, ...(bookable ? [`${city}線上預約`] : []), "掛號"].join("、"),
    canonical: path,
    openGraph: {
      type: "website",
      siteName: "Cross",
      url,
      title: `${title} | Cross`,
      description,
    },
    jsonLd: collectionJsonLd({
      url,
      name: en ? `Clinics in ${place}` : `${city}診所推薦`,
      description: en ? `List of clinics in ${place}` : `${city}診所清單`,
      crumb: { name: tl(lang, "地區"), item: `${SITE_URL}${localizeHref("/area", lang)}` },
      current: place,
      clinics,
    }),
  };
}

/** 舊版 app/specialty/[code]/page.tsx 的 generateMetadata + buildJsonLd（只在有院所時呼叫） */
export function buildSpecialtySeo(code: string, label: string, clinics: LandingClinic[], lang: Locale = "zh-TW"): SeoProps {
  const en = lang === "en";
  const name = tl(lang, label);
  const bookable = bookableCount(clinics);
  const title = en ? `${name} clinics${bookable ? " | Online booking" : ""}` : `${label}診所推薦${bookable ? "｜線上預約掛號" : ""}`;
  const description = en
    ? `${clinics.length} ${name} clinics${bookable ? `, ${bookable} with online booking` : ""}. ` +
      `Compare opening hours, care teams and services.`
    : `共 ${clinics.length} 家${label}診所${bookable ? `，其中 ${bookable} 家可線上預約` : ""}。` +
      `比較各${label}診所的門診時間、醫師團隊與服務項目。`;
  const path = specialtyPath(code);
  const url = `${SITE_URL}${localizeHref(path, lang)}`;

  return {
    title,
    description,
    keywords: en
      ? [`${name} clinics`, ...(bookable ? [`${name} online booking`] : []), "clinic appointment"].join(", ")
      : [`${label}診所`, `${label}推薦`, ...(bookable ? [`${label}線上預約`] : []), "掛號"].join("、"),
    canonical: path,
    openGraph: {
      type: "website",
      siteName: "Cross",
      url,
      title: `${title} | Cross`,
      description,
    },
    jsonLd: collectionJsonLd({
      url,
      name: en ? `${name} clinics` : `${label}診所推薦`,
      description: en ? `List of ${name} clinics` : `${label}診所清單`,
      crumb: { name: tl(lang, "科別"), item: `${SITE_URL}${localizeHref("/specialty", lang)}` },
      current: name,
      clinics,
    }),
  };
}
