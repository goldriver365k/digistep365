// https://developers.google.com/tag-platform/security/guides/csp
const GTM = 'https://www.googletagmanager.com';
// 네이버 애널리틱스(wcslog.js 는 ssl.pstatic.net 의 보조 모듈도 불러온다)
const NAVER_SCRIPTS = ['https://wcs.pstatic.net', 'https://ssl.pstatic.net'];
const NAVER_PIXEL = ['https://wcs.naver.com'];
const GA = 'https://*.google-analytics.com';
const GOOGLE = 'https://www.google.com';
const ADS_SCRIPT = 'https://www.googleadservices.com';
const ADS_CONVERSION = 'https://googleads.g.doubleclick.net';
const ADS_PIXEL = [ADS_CONVERSION, 'https://*.g.doubleclick.net', 'https://pagead2.googlesyndication.com'];
// Exact regional hosts for the site's language markets. CSP cannot wildcard a TLD.
const REGIONAL_GOOGLE = [
  'ae', 'ca', 'co.id', 'co.in', 'co.jp', 'co.kr', 'co.th', 'co.uk', 'com.au', 'com.bd',
  'com.br', 'com.eg', 'com.hk', 'com.mx', 'com.my', 'com.ph', 'com.sa', 'com.sg',
  'com.tr', 'com.tw', 'com.vn', 'de', 'es', 'fr', 'it', 'pt', 'ru',
].map((suffix) => `https://www.google.${suffix}`);

export function trackingCsp(base, { gtmId, ga4Id }) {
  if (!gtmId && !ga4Id) return base;

  const policy = new Map(base.split(';').filter((part) => part.trim()).map((part) => {
    const [directive, ...sources] = part.trim().split(/\s+/);
    return [directive, sources];
  }));
  const allow = (directive, sources, fallback = 'default-src') => {
    const existing = policy.get(directive) ?? policy.get(fallback) ?? [];
    policy.set(directive, [...new Set([...existing.filter((source) => source !== "'none'"), ...sources])]);
  };

  const adsScripts = gtmId ? [ADS_SCRIPT, GOOGLE, ADS_CONVERSION] : [];
  const adsEndpoints = gtmId ? [ADS_SCRIPT, ...ADS_PIXEL, ...REGIONAL_GOOGLE] : [];
  allow('script-src', [...NAVER_SCRIPTS, GTM, ...adsScripts]);
  allow('script-src-elem', [...NAVER_SCRIPTS, GTM, ...adsScripts], 'script-src');
  allow('img-src', [...NAVER_PIXEL, 'https://wcs.pstatic.net', GTM, GA, ...(gtmId ? [GOOGLE, ...adsEndpoints] : [])]);
  allow('connect-src', [...NAVER_PIXEL, GTM, GA, 'https://analytics.google.com', 'https://*.analytics.google.com', GOOGLE, ...adsEndpoints,
    ...(gtmId ? ['https://ad.doubleclick.net'] : [])]);
  if (gtmId) allow('frame-src', [GTM]);

  return [...policy].map(([directive, sources]) => [directive, ...sources].join(' ')).join('; ');
}
