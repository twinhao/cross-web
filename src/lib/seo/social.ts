// 使用有版本的圖片網址，讓重新抓取頁面的社群平台辨識新圖；舊貼文的快取仍由平台管理。
export const SITE_SHARE_IMAGE = "/social/cross-overview-20261231.png";
export const CLINIC_SHARE_IMAGE = "/social/cross-clinics-20261231.jpg";

/** 站內分享圖的英文版（同名加 -en）；院所自己的圖不變 */
export const localizeShareImage = (url: string, en: boolean) =>
	en ? url.replace(/(\/social\/cross-[a-z]+)-(?=\d)/, "$1-en-") : url;
