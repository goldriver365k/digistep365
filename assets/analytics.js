// DigiStep365 optional analytics (Korean site + global pages).
// Added to a page only when a GTM container or GA4 ID is configured, and loaded only after the visitor taps "Accept".
(() => {
  const gtm = document.querySelector('meta[name="gtm-id"]')?.content;
  const id = document.querySelector('meta[name="ga4-id"]')?.content;
  if (!gtm && !id) return;
  const KEY = 'digistep365.consent';
  const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const set = (v) => { try { localStorage.setItem(KEY, v); } catch { /* ignore */ } };
  let loaded = false;
  // 네이버 애널리틱스(서비스 ID는 공개되는 값): 방문 통계 동의 후에만 불러온다. 한국어 앱의 #/ 화면 전환도 페이지뷰로 센다.
  const loadNaver = () => {
    window.wcs_add = window.wcs_add || {}; window.wcs_add['wa'] = '20350cc00da7d00';
    const n = document.createElement('script');
    n.async = true; n.src = 'https://wcs.pstatic.net/wcslog.js';
    n.onload = () => { if (window.wcs && window.wcs_do) window.wcs_do(); };
    document.head.appendChild(n);
    window.addEventListener('hashchange', () => { if (window.wcs && window.wcs_do) window.wcs_do(); });
  };
  const load = () => {
    if (loaded) return; loaded = true;
    loadNaver();
    if (window.__dsGtmHead) {
      // GTM is already on the page (Consent Mode): just allow analytics cookies.
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    window.dataLayer = window.dataLayer || [];
    if (gtm) {
      // Google Tag Manager: set up the GA4 tag (and others) inside the GTM container.
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      // Korean practice app uses #/ addresses: GTM's "History change" trigger sees these; this event is a fallback.
      window.addEventListener('hashchange', () => window.dataLayer.push({ event: 'virtual_page_view', page_location: location.href, page_title: document.title }));
      // every configured container (gtm-id, gtm-id-2)
      for (const c of [gtm, document.querySelector('meta[name="gtm-id-2"]')?.content].filter(Boolean)) {
        const g = document.createElement('script');
        g.async = true; g.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(c)}`;
        document.head.appendChild(g);
      }
      return;
    }
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { anonymize_ip: true });
    // Korean practice app uses #/ addresses: count each screen as a page view.
    window.addEventListener('hashchange', () => window.gtag('event', 'page_view', { page_location: location.href, page_title: document.title }));
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
  };
  const banner = document.querySelector('[data-consent]');
  const choice = get();
  if (window.__dsGtmHead) window.addEventListener('hashchange', () => window.dataLayer.push({ event: 'virtual_page_view', page_location: location.href, page_title: document.title }));
  if (choice === 'yes') load();
  else if (!choice && banner) banner.hidden = false;
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-consent-yes]')) { set('yes'); banner.hidden = true; load(); }
    if (e.target.closest('[data-consent-no]')) { set('no'); banner.hidden = true; }
    if (e.target.closest('[data-consent-reset]')) { try { localStorage.removeItem(KEY); } catch { /* ignore */ } location.reload(); }
  });
})();
