// Site-wide search/analytics settings (Korean site + global pages).
// Leave a value empty to keep that service OFF (nothing is added, nothing is loaded).
//
// Two ways to set them (either works):
//   1) Type the values below and commit.
//   2) Netlify → Site configuration → Environment variables:
//        GA4_ID                    e.g. G-XXXXXXXXXX
//        GOOGLE_SITE_VERIFICATION  the content="..." value of Search Console's HTML tag
//        GTM_ID                    e.g. GTM-XXXXXXX (Google Tag Manager container)
//        NAVER_SITE_VERIFICATION   the content="..." value of Naver Search Advisor's HTML tag
//        BING_SITE_VERIFICATION    the content="..." value of Bing Webmaster Tools' msvalidate.01 tag
//      then redeploy. Environment variables win over the values below.
const RAW = {
  // Google Analytics 4 measurement ID, e.g. 'G-XXXXXXXXXX'. Loaded only after the visitor taps "Accept".
  ga4Id: '',
  // Google Tag Manager container ID, e.g. 'GTM-XXXXXXX'. Also loaded only after "Accept".
  // If both are set, GTM is used and the GA4 tag should be set up inside GTM.
  gtmId: 'GTM-KQXTB99T',
  // Second GTM container (added 2026-12-07). Both containers load; set up each tag in only one of them so visits are not counted twice.
  gtmId2: 'GTM-W5KBK825',
  // Google Search Console HTML-tag verification code (the content="..." value only).
  searchConsole: '',
  // Naver Search Advisor (서치어드바이저) HTML-tag verification code. Pasting the whole <meta> tag also works.
  naverVerification: '8b2d92ad32e6f8c8243d9b37802356810afd4e33',
  // A second Naver verification code (another Search Advisor account, 2026-12-04). Both tags are published.
  naverVerification2: '6b950599c0d59b5a56812c7ab93c2b44078dcc4b',
  // Bing Webmaster Tools HTML-tag (msvalidate.01) code. Bing can also import the site from Google Search Console.
  bingVerification: '',
};

const env = (typeof process !== 'undefined' && process.env) || {};
/** Accepts the bare code, or the whole <meta ...> tag pasted from Search Console. */
export function cleanVerification(v) {
  const s = String(v ?? '').trim();
  const m = s.match(/content\s*=\s*["']([^"']+)["']/i);
  const code = (m ? m[1] : s).trim();
  return /^[A-Za-z0-9_-]{10,100}$/.test(code) ? code : '';
}
/** Only a real GA4 measurement ID (G-…) is used; anything else keeps analytics off. */
export function cleanGa4(v) {
  const s = String(v ?? '').trim().toUpperCase();
  return /^G-[A-Z0-9]{4,20}$/.test(s) ? s : '';
}

/** Only a real GTM container ID (GTM-…) is used. Accepts the pasted <script> snippet too. */
export function cleanGtm(v) {
  const m = String(v ?? '').toUpperCase().match(/GTM-[A-Z0-9]{4,12}/);
  return m ? m[0] : '';
}

/** every Naver verification code to publish */
export const naverCodes = (c) => [...new Set([c.naverVerification, c.naverVerification2].filter(Boolean))];
export const SITE_CONFIG = {
  gtmId: cleanGtm(env.GTM_ID || RAW.gtmId),
  gtmId2: cleanGtm(env.GTM_ID_2 || RAW.gtmId2),
  ga4Id: cleanGa4(env.GA4_ID || RAW.ga4Id),
  searchConsole: cleanVerification(env.GOOGLE_SITE_VERIFICATION || RAW.searchConsole),
  naverVerification: cleanVerification(env.NAVER_SITE_VERIFICATION || RAW.naverVerification),
  naverVerification2: cleanVerification(env.NAVER_SITE_VERIFICATION_2 || RAW.naverVerification2),
  bingVerification: cleanVerification(env.BING_SITE_VERIFICATION || RAW.bingVerification),
};
