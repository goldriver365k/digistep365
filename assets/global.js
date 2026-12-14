// DigiStep365 global pages: text size, one step at a time, start over, show all steps, listen.
// Without JavaScript every step is visible, so the page works and can be indexed as plain text.
// Lessons with separate Galaxy (Android) and iPhone steps have two step lists and a switch ([data-os-pick]).
(() => {
  const KEY = 'digistep365.global.v1';
  let st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { st = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* private mode */ } };
  const root = document.documentElement;
  const setSize = (s) => {
    root.dataset.size = s;
    document.querySelectorAll('button[data-size]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.size === s)));
  };
  setSize(st.size || 'normal');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-size]');
    if (b) { st.size = b.dataset.size; save(); setSize(st.size); }
  });

  // Country messenger card (home page): the page shows the main messenger of the site's country.
  // A messenger the visitor picked before wins; otherwise the browser region (en-PH → Messenger, ja-JP → LINE …) may switch the card,
  // but only to a messenger that has a course in this language. The other messengers stay one tap away (.msg-other).
  const card = document.querySelector('[data-msg-card]');
  if (card) {
    let opts = {}; let regions = {};
    try { opts = JSON.parse(card.dataset.msgOpts || '{}'); regions = JSON.parse(card.dataset.msgRegion || '{}'); } catch { /* keep the built card */ }
    const region = (navigator.languages || [navigator.language || '']).map((l) => (String(l).split('-')[1] || '').toUpperCase()).find(Boolean);
    const want = [st.msg, regions[region]].find((k) => k && opts[k]);
    const show = (k) => {
      const o = opts[k]; if (!o || k === card.dataset.msgCard) return;
      card.href = o.href;
      card.querySelector('.gc__title').textContent = o.title;
      card.querySelector('.gc__desc').textContent = o.desc;
      card.className = card.className.replace(/\bgc--(line|zalo|messenger|wechat)\b/g, '').trim() + (k === 'whatsapp' ? '' : ` gc--${k}`);
      card.dataset.msgCard = k;
      document.querySelectorAll('.msg-other [data-msg]').forEach((a) => { a.hidden = a.dataset.msg === k; });
    };
    // the first (built) messenger must stay reachable from the chip row after a switch
    const row = document.querySelector('.msg-other');
    if (row && !row.querySelector(`[data-msg="${card.dataset.msgCard}"]`) && opts[card.dataset.msgCard]) {
      const a = document.createElement('a'); const o = opts[card.dataset.msgCard];
      a.className = `msg-chip msg-chip--${card.dataset.msgCard}`; a.dataset.msg = card.dataset.msgCard; a.href = o.href; a.textContent = o.title; a.hidden = true;
      row.append(a);
    }
    if (want) show(want);
    document.addEventListener('click', (e) => { const a = e.target.closest('.msg-other [data-msg], [data-msg-card]'); if (a) { st.msg = a.dataset.msg || a.dataset.msgCard; save(); } });
  }

  if (!document.querySelector('[data-steps]')) return;
  const bar = document.querySelector('.bar');
  const tools = document.querySelector('.tools');
  const prev = bar.querySelector('[data-prev]');
  const next = bar.querySelector('[data-next]');
  const listen = bar.querySelector('[data-listen]');
  const finish = document.querySelector('[data-finish]');
  const allBtn = tools.querySelector('[data-all]');
  const noVoice = document.querySelector('[data-novoice]');
  const listenLabel = listen.textContent;
  const osPick = document.querySelector('[data-os-pick]');
  st.pos = st.pos || {};
  let list; let steps; let id; let i = 0;
  let all = false;
  bar.hidden = false; tools.hidden = false;
  document.body.classList.add('js-one');

  /* ---------- voice ---------- */
  const speechLang = document.querySelector('meta[name="speech-lang"]')?.content || root.lang;
  const hasSpeech = 'speechSynthesis' in window;
  let speaking = false;
  const setListen = (on) => { speaking = on; if (listen.dataset.stopLabel) listen.textContent = on ? listen.dataset.stopLabel : listenLabel; listen.setAttribute('aria-pressed', String(on)); };
  const stopVoice = () => { if (hasSpeech) speechSynthesis.cancel(); setListen(false); };
  /** is there a voice for this page's language? (unknown while the voice list is still loading) */
  const voiceFor = () => {
    if (!hasSpeech) return false;
    const vs = speechSynthesis.getVoices();
    if (!vs.length) return null;
    const base = speechLang.toLowerCase().split('-')[0];
    return vs.some((v) => v.lang.toLowerCase().replace('_', '-').split('-')[0] === base);
  };
  const checkVoice = () => { if (noVoice) noVoice.hidden = voiceFor() !== false; };
  if (noVoice) {
    if (!hasSpeech) noVoice.hidden = false;
    else { checkVoice(); speechSynthesis.addEventListener?.('voiceschanged', checkVoice); }
  }
  listen.addEventListener('click', () => {
    if (!hasSpeech) { if (noVoice) noVoice.hidden = false; return; }
    if (speaking) { stopVoice(); return; }
    speechSynthesis.cancel();
    if (voiceFor() === false && noVoice) { noVoice.hidden = false; return; }
    const s = steps[i];
    const text = [s.querySelector('.step__no'), s.querySelector('h2'), s.querySelector('.step__hint')].filter(Boolean).map((n) => n.textContent).join('. ');
    const u = new SpeechSynthesisUtterance(text);
    u.lang = speechLang; u.rate = 0.85;
    u.onend = () => setListen(false); u.onerror = () => setListen(false);
    setListen(true);
    speechSynthesis.speak(u);
  });

  /* ---------- steps ---------- */
  function use(l) {
    list = l; steps = [...list.children];
    id = location.pathname + (osPick ? `#${st.os || 'android'}` : '');
    i = Math.min(st.pos[id] || 0, steps.length - 1);
  }
  function show(focus) {
    stopVoice();
    steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
    prev.disabled = i === 0;
    const last = i === steps.length - 1;
    next.textContent = last ? next.dataset.doneLabel : next.dataset.nextLabel;
    st.pos[id] = i; save();
    if (focus) { const h = steps[i].querySelector('h2'); h.tabIndex = -1; h.focus(); }
  }
  function pickOs(os, focus) {
    st.os = os; save();
    osPick.querySelectorAll('[data-os]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.os === os)));
    document.querySelectorAll('[data-os-list]').forEach((sec) => { sec.hidden = sec.dataset.osList !== os; });
    use(document.querySelector(`[data-os-list="${os}"] [data-steps]`));
    finish.hidden = true;
    show(focus);
  }
  prev.addEventListener('click', () => { if (i > 0) { i--; finish.hidden = true; show(true); } });
  next.addEventListener('click', () => {
    if (i < steps.length - 1) { i++; show(true); return; }
    stopVoice();
    finish.hidden = false; st.pos[id] = 0; save(); finish.tabIndex = -1; finish.focus();
  });
  tools.querySelector('[data-restart]').addEventListener('click', () => { i = 0; finish.hidden = true; if (all) allBtn.click(); show(true); });
  allBtn.addEventListener('click', () => {
    all = !all;
    allBtn.setAttribute('aria-pressed', String(all));
    document.body.classList.toggle('js-one', !all);
    bar.hidden = all;
    if (all) stopVoice();
  });
  document.addEventListener('click', (e) => {
    if (!list || !e.target.closest('[data-hit]') || all) return;
    const s = e.target.closest('.step');
    if (!s || !list.contains(s) || !s.classList.contains('is-on')) return;
    next.click();
  });
  document.addEventListener('keydown', (e) => {
    if (all) return;
    if (e.key === 'ArrowRight') next.click();
    if (e.key === 'ArrowLeft') prev.click();
  });
  window.addEventListener('pagehide', stopVoice);

  if (osPick) {
    osPick.hidden = false;
    osPick.addEventListener('click', (e) => { const b = e.target.closest('[data-os]'); if (b) pickOs(b.dataset.os, false); });
    document.querySelectorAll('.os-list__h').forEach((h) => h.classList.add('sr-only'));
    const os = st.os === 'ios' ? 'ios' : 'android';
    pickOs(os, false);
  } else {
    use(document.querySelector('[data-steps]'));
    show(false);
  }
})();
