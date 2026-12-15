// DigiStep365 footer: share icons (KakaoTalk, Zalo, Facebook, WhatsApp, copy link, QR code, phone share) and the copyright year.
// Nothing is sent anywhere until the visitor taps a button. No third-party script is loaded
// (KakaoTalk uses the phone's share sheet when available; otherwise the link is copied to paste into KakaoTalk).
(() => {
  const root = document.querySelector('[data-share-root]');
  if (!root) return;
  const url = root.dataset.shareUrl || 'https://digistep365.com/';
  const text = root.dataset.shareText || 'DigiStep365';
  const toastEl = document.querySelector('[data-toast]');
  const dialog = document.querySelector('[data-qr]');

  // ⓒ year always follows the visitor's clock
  document.querySelectorAll('[data-year]').forEach((n) => { n.textContent = String(new Date().getFullYear()); });

  let toastTimer;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.hidden = true; }, 4000);
  };
  const copy = async (msg) => {
    try { await navigator.clipboard.writeText(url); toast(msg); return true; } catch { /* fall back */ }
    const t = document.createElement('textarea');
    t.value = url; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    t.remove();
    toast(ok ? msg : url);
    return ok;
  };
  const open = (href) => {
    // ('noopener' would make window.open return null even when it worked, so cut the link to this page by hand)
    const w = window.open(href, '_blank', 'width=600,height=640');
    if (w) { try { w.opener = null; } catch { /* cross-origin */ } } else location.href = href; // popup blocked: go there in this tab
  };
  const nativeShare = async () => {
    if (!navigator.share) return false;
    try { await navigator.share({ title: 'DigiStep365', text, url }); } catch { /* cancelled */ }
    return true;
  };
  const isMobile = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));

  const actions = {
    kakao: async () => { if (isMobile() && (await nativeShare())) return; copy(root.dataset.msgKakao); },
    // Zalo (Vietnam): phone share sheet (Zalo is listed there) or copy the link to paste into Zalo. No Zalo script is loaded.
    zalo: async () => { if (isMobile() && (await nativeShare())) return; copy(root.dataset.msgZalo || root.dataset.msgCopied); },
    facebook: () => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`),
    whatsapp: () => open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`),
    copy: () => copy(root.dataset.msgCopied),
    qr: () => { if (dialog?.showModal) dialog.showModal(); else open('/assets/qr-digistep365.svg'); },
    more: async () => { if (!(await nativeShare())) copy(root.dataset.msgCopied); },
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-share]');
    if (b && actions[b.dataset.share]) actions[b.dataset.share]();
  });
  dialog?.addEventListener('click', (e) => {
    if (e.target.closest('[data-qr-close]') || e.target === dialog) dialog.close();
  });
})();

// HelloLife365 홈으로 가는 줄: 모든 페이지 맨 위(언어는 <html lang> 기준). 스타일은 hl-bar.css.
(() => {
  if (document.querySelector('.hl-bar')) return;
  const L = {
    ko: '홈으로 가기', en: 'Back to home', 'zh-hant': '回首頁', 'zh-hans': '返回首页', ja: 'ホームへ', de: 'Zur Startseite', es: 'Ir al inicio',
    pt: 'Voltar ao início', fr: "Retour à l'accueil", vi: 'Về trang chủ', id: 'Ke beranda', th: 'กลับหน้าแรก', hi: 'होम पर जाएँ', it: 'Vai alla home',
    ru: 'На главную', tr: 'Ana sayfaya dön', ms: 'Kembali ke laman utama', fil: 'Bumalik sa home', bn: 'হোমে ফিরুন', ar: 'العودة إلى الرئيسية',
  };
  const lang = (document.documentElement.lang || 'ko').toLowerCase();
  const key = lang.startsWith('zh') ? (/hant|tw|hk/.test(lang) ? 'zh-hant' : 'zh-hans') : lang.split('-')[0];
  const rtl = document.documentElement.dir === 'rtl';
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = '/assets/hl-bar.css';
  document.head.appendChild(css);
  css.href = '/assets/hl-bar.css?v=20261215';
  const bar = document.createElement('div');
  bar.className = 'hl-bar';
  const txt = L[key] || L.en;
  // 토끼가 달려가며 글자가 나타난다(고정 문구만 사용, 사용자 입력 없음)
  bar.innerHTML = '<a href="https://hellolife365.com" aria-label="HelloLife365 ' + txt + '"><span class="hl-txt"><span class="hl-t"><span aria-hidden="true">🏠</span><b>HelloLife365</b><span class="hl-sub"></span></span><span class="hl-run" aria-hidden="true"><svg class="hl-rab" viewBox="0 0 56 56" width="44" height="44" aria-hidden="true" focusable="false"><ellipse cx="20" cy="14" rx="5" ry="12" fill="#fff" stroke="#18483F" stroke-width="2.5"/><ellipse cx="36" cy="14" rx="5" ry="12" fill="#fff" stroke="#18483F" stroke-width="2.5"/><ellipse cx="20" cy="15" rx="2" ry="7" fill="#FFB7C3"/><ellipse cx="36" cy="15" rx="2" ry="7" fill="#FFB7C3"/><circle cx="28" cy="35" r="17" fill="#fff" stroke="#18483F" stroke-width="2.5"/><circle cx="22" cy="33" r="2.2" fill="#18483F"/><circle cx="34" cy="33" r="2.2" fill="#18483F"/><path d="M25 40q3 3 6 0" fill="none" stroke="#18483F" stroke-width="2.2" stroke-linecap="round"/><path d="M14 46q14 8 28 0" fill="none" stroke="#F2B100" stroke-width="5" stroke-linecap="round"/></svg></span></span></a>';
  bar.querySelector('.hl-sub').textContent = txt;
  const first = document.body.firstElementChild;
  if (first && first.tagName === 'A' && /sr-only|skip/.test(first.className)) first.after(bar); else document.body.prepend(bar);
})();
