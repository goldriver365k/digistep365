// DigiStep365 messenger lesson screens (LINE · Zalo · Messenger · WeChat) — example screens drawn in code (SVG), for teaching only.
// - One renderer for every messenger: the app (setMsgApp) sets the brand colour, the bottom tabs and the bubble colours.
// - No app logos are drawn: the app name is plain text on a square in the app's colour. Fictional names, photos and numbers only.
// - Every screen carries a small “example screen for learning” strip so it is never mistaken for the real app.
// - Every visible word goes through tr() so each language draws its own words (setMsgTranslator). Target names stay English.
// renderMessenger(spec, target) → { svg, width, height, targets, target }
const W = 360;
const H = 640;
const C = { ink: '#111827', sub: '#6B7280', line: '#E5E7EB', bg: '#FFFFFF', chip: '#F3F4F6', ring: '#E8112D', dim: 'rgba(0,0,0,.45)', warn: '#FFF6DC', warnLine: '#E3B341', warnInk: '#5A3D00' };

/** app themes: colour, ink on the colour, bubbles, chat background, bottom tabs ([label, icon]) */
export const APPS = {
  line: { name: 'LINE', color: '#06C755', on: '#fff', mine: '#86D97B', theirs: '#FFFFFF', chatBg: '#8CABD8', head: '#FFFFFF', headInk: '#111827', tabs: [['Home', 'home'], ['Chats', 'chat'], ['VOOM', 'play'], ['News', 'news'], ['Wallet', 'wallet']], dev: 'LY Corporation' },
  zalo: { name: 'Zalo', color: '#0068FF', on: '#fff', mine: '#D6E9FF', theirs: '#FFFFFF', chatBg: '#E2E9F1', head: '#0068FF', headInk: '#FFFFFF', tabs: [['Messages', 'chat'], ['Contacts', 'book'], ['Discover', 'grid'], ['Timeline', 'clock'], ['Me', 'user']], dev: 'Zalo Group' },
  messenger: { name: 'Messenger', color: '#0866FF', on: '#fff', mine: '#0866FF', mineInk: '#FFFFFF', theirs: '#F0F0F0', chatBg: '#FFFFFF', head: '#FFFFFF', headInk: '#111827', tabs: [['Chats', 'chat'], ['Stories', 'play'], ['Menu', 'menu']], dev: 'Meta Platforms, Inc.' },
  wechat: { name: 'WeChat', color: '#07C160', on: '#fff', mine: '#95EC69', theirs: '#FFFFFF', chatBg: '#EDEDED', head: '#EDEDED', headInk: '#111827', tabs: [['Chats', 'chat'], ['Contacts', 'book'], ['Discover', 'compass'], ['Me', 'user']], dev: 'Tencent' },
  whatsapp: { name: 'WhatsApp', color: '#25D366', on: '#fff' },
  kakaotalk: { name: 'KakaoTalk', color: '#FEE500', on: '#3A1D1D' },
};
let A = APPS.line;
let TR = (s) => s;
let RTL = false;
/** choose the messenger drawn */
export function setMsgApp(key) { A = APPS[key] ?? APPS.line; }
/** translate drawn words */
export function setMsgTranslator(fn, { dir = 'ltr' } = {}) { TR = fn ?? ((s) => s); RTL = dir === 'rtl'; }
const tr = (s) => TR(String(s ?? ''));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// width in Latin letters: CJK count double, Thai combining marks count zero
const cw = (ch) => (/[ัิ-ฺ็-๎]/.test(ch) ? 0 : /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(ch) ? 2 : 1);
const width = (t) => [...t].reduce((a, ch) => a + cw(ch), 0);
const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'word' }) : null;
const pieces = (t) => (SEG ? [...SEG.segment(t)].map((x) => x.segment) : t.split(/(\s+)/));
const fitT = (t, n) => { if (width(t) <= n) return t; let o = ''; for (const ch of t) { if (width(o + ch) > n - 1) break; o += ch; } return `${o}…`; };
function wrapT(t, max) {
  const out = []; let line = '';
  for (const p of pieces(t)) {
    if (width(line + p) > max && line.trim()) { out.push(line.trim()); line = p.trimStart(); } else line += p;
    while (width(line) > max) { let a = ''; for (const ch of line) { if (width(a + ch) > max) break; a += ch; } out.push(a); line = line.slice(a.length); }
  }
  if (line.trim()) out.push(line.trim());
  return out;
}

function canvas() {
  const parts = []; const targets = {};
  const api = {
    add(s) { parts.push(s); },
    reg(n, x, y, w, h) { if (n && !targets[n]) targets[n] = { x, y, w, h }; },
    clear() { for (const k of Object.keys(targets)) delete targets[k]; },
    rect(x, y, w, h, fill, r = 0, extra = '') { parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`); },
    circle(x, y, r, fill, extra = '') { parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`); },
    text(x, y, s, { size = 14, fill = C.ink, weight = 500, anchor = 'start', raw = false, max = 0 } = {}) {
      let t = raw ? String(s) : tr(s);
      if (max) t = fitT(t, max);
      const a = RTL ? ({ start: 'end', end: 'start' }[anchor] ?? anchor) : anchor;
      const flip = RTL ? ` transform="matrix(-1 0 0 1 ${2 * x} 0)"` : '';
      parts.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${a}"${flip}>${esc(t)}</text>`);
    },
    para(x, y, s, { size = 14, fill = C.ink, weight = 500, max = 40, lh = 1.4, raw = false, lines = 9 } = {}) {
      const t = raw ? String(s) : tr(s);
      const ls = wrapT(t, max).slice(0, lines);
      ls.forEach((l, i) => api.text(x, y + i * size * lh, l, { size, fill, weight, raw: true }));
      return y + ls.length * size * lh;
    },
    out() { return { body: parts.join(''), targets }; },
  };
  return api;
}

/* ---------- icons ---------- */
const st = (f, w = 2) => `stroke="${f}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
const I = {
  home: (x, y, f, on) => `<path d="M${x - 9} ${y} l9 -8 l9 8 v9 h-6 v-6 h-6 v6 h-6z" ${on ? `fill="${f}"` : st(f)}/>`,
  chat: (x, y, f, on) => `<path d="M${x - 9} ${y - 7} h18 v12 h-11 l-5 4 v-4 h-2z" ${on ? `fill="${f}"` : st(f, 1.9)}/>`,
  play: (x, y, f, on) => `<g><rect x="${x - 9}" y="${y - 8}" width="18" height="16" rx="4" ${on ? `fill="${f}"` : st(f, 1.8)}/><path d="M${x - 2} ${y - 4} l6 4 l-6 4z" fill="${on ? '#fff' : f}"/></g>`,
  news: (x, y, f) => `<g ${st(f, 1.8)}><rect x="${x - 9}" y="${y - 8}" width="18" height="16" rx="2"/><line x1="${x - 5}" y1="${y - 3}" x2="${x + 5}" y2="${y - 3}"/><line x1="${x - 5}" y1="${y + 2}" x2="${x + 5}" y2="${y + 2}"/></g>`,
  wallet: (x, y, f) => `<g ${st(f, 1.8)}><rect x="${x - 9}" y="${y - 7}" width="18" height="14" rx="3"/><circle cx="${x + 4}" cy="${y}" r="1.6"/></g>`,
  book: (x, y, f) => `<g ${st(f, 1.8)}><rect x="${x - 7}" y="${y - 9}" width="15" height="18" rx="2"/><circle cx="${x + 0.5}" cy="${y - 2}" r="3"/><path d="M${x - 4} ${y + 6} a4.5 4 0 0 1 9 0"/></g>`,
  grid: (x, y, f) => `<g ${st(f, 1.8)}><rect x="${x - 8}" y="${y - 8}" width="7" height="7" rx="1.5"/><rect x="${x + 1}" y="${y - 8}" width="7" height="7" rx="1.5"/><rect x="${x - 8}" y="${y + 1}" width="7" height="7" rx="1.5"/><rect x="${x + 1}" y="${y + 1}" width="7" height="7" rx="1.5"/></g>`,
  clock: (x, y, f) => `<g ${st(f, 1.8)}><circle cx="${x}" cy="${y}" r="8"/><polyline points="${x},${y - 4} ${x},${y} ${x + 3},${y + 2}"/></g>`,
  compass: (x, y, f) => `<g ${st(f, 1.8)}><circle cx="${x}" cy="${y}" r="8.5"/><path d="M${x + 4} ${y - 4} l-2 6 l-6 2 l2 -6z"/></g>`,
  user: (x, y, f) => `<g ${st(f, 1.8)}><circle cx="${x}" cy="${y - 3}" r="4.2"/><path d="M${x - 7.5} ${y + 8} a7.5 6.5 0 0 1 15 0"/></g>`,
  addUser: (x, y, f) => `<g ${st(f, 1.9)}><circle cx="${x - 3}" cy="${y - 3}" r="4.2"/><path d="M${x - 10} ${y + 8} a7 6.5 0 0 1 14 0"/><line x1="${x + 7}" y1="${y - 5}" x2="${x + 7}" y2="${y + 3}"/><line x1="${x + 3}" y1="${y - 1}" x2="${x + 11}" y2="${y - 1}"/></g>`,
  menu: (x, y, f) => `<g ${st(f, 2)}><line x1="${x - 8}" y1="${y - 6}" x2="${x + 8}" y2="${y - 6}"/><line x1="${x - 8}" y1="${y}" x2="${x + 8}" y2="${y}"/><line x1="${x - 8}" y1="${y + 6}" x2="${x + 8}" y2="${y + 6}"/></g>`,
  gear: (x, y, f) => `<g ${st(f, 2)}><circle cx="${x}" cy="${y}" r="3.2"/><path d="M${x} ${y - 9} v3 M${x} ${y + 6} v3 M${x - 9} ${y} h3 M${x + 6} ${y} h3 M${x - 6.4} ${y - 6.4} l2.1 2.1 M${x + 4.3} ${y + 4.3} l2.1 2.1 M${x - 6.4} ${y + 6.4} l2.1 -2.1 M${x + 4.3} ${y - 4.3} l2.1 -2.1"/><circle cx="${x}" cy="${y}" r="6.2"/></g>`,
  search: (x, y, f) => `<g ${st(f, 2.2)}><circle cx="${x - 2}" cy="${y - 2}" r="7"/><line x1="${x + 3}" y1="${y + 3}" x2="${x + 8}" y2="${y + 8}"/></g>`,
  plusC: (x, y, f) => `<g ${st(f, 1.9)}><circle cx="${x}" cy="${y}" r="9"/><line x1="${x - 4.5}" y1="${y}" x2="${x + 4.5}" y2="${y}"/><line x1="${x}" y1="${y - 4.5}" x2="${x}" y2="${y + 4.5}"/></g>`,
  plus: (x, y, f) => `<g ${st(f, 2.2)}><line x1="${x - 8}" y1="${y}" x2="${x + 8}" y2="${y}"/><line x1="${x}" y1="${y - 8}" x2="${x}" y2="${y + 8}"/></g>`,
  pencil: (x, y, f) => `<g ${st(f, 1.9)}><path d="M${x - 7} ${y + 7} l2 -6 l9 -9 l4 4 l-9 9z"/><line x1="${x + 1}" y1="${y - 5}" x2="${x + 5}" y2="${y - 1}"/></g>`,
  newChat: (x, y, f) => `<g ${st(f, 1.9)}><path d="M${x - 9} ${y - 7} h12 M${x - 9} ${y - 7} v14 h14 v-7"/><path d="M${x - 2} ${y + 2} l1 -4 l8 -8 l3 3 l-8 8z"/></g>`,
  qr: (x, y, f) => `<g ${st(f, 1.8)}><rect x="${x - 9}" y="${y - 9}" width="7" height="7"/><rect x="${x + 2}" y="${y - 9}" width="7" height="7"/><rect x="${x - 9}" y="${y + 2}" width="7" height="7"/><path d="M${x + 2} ${y + 2} h3 v3 M${x + 9} ${y + 2} v7 h-4"/></g>`,
  back: (x, y, f) => `<g ${st(f, 2.2)}><polyline points="${x + 3},${y - 8} ${x - 5},${y} ${x + 3},${y + 8}"/></g>`,
  close: (x, y, f) => `<g ${st(f, 2.2)}><line x1="${x - 7}" y1="${y - 7}" x2="${x + 7}" y2="${y + 7}"/><line x1="${x + 7}" y1="${y - 7}" x2="${x - 7}" y2="${y + 7}"/></g>`,
  dots: (x, y, f) => `<g fill="${f}"><circle cx="${x - 6}" cy="${y}" r="1.9"/><circle cx="${x}" cy="${y}" r="1.9"/><circle cx="${x + 6}" cy="${y}" r="1.9"/></g>`,
  phone: (x, y, f) => `<path d="M${x - 8} ${y - 8} l4 -1 l3 6 l-3 2 a10 10 0 0 0 6 6 l2 -3 l6 3 l-1 4 a3 3 0 0 1 -3 2 a16 16 0 0 1 -16 -16 a3 3 0 0 1 2 -3z" ${st(f, 1.8)}/>`,
  video: (x, y, f) => `<g ${st(f, 1.8)}><rect x="${x - 10}" y="${y - 6}" width="13" height="12" rx="2.5"/><path d="M${x + 3} ${y - 2} l7 -4 v12 l-7 -4z"/></g>`,
  image: (x, y, f) => `<g ${st(f, 1.8)}><rect x="${x - 9}" y="${y - 8}" width="18" height="16" rx="2.5"/><circle cx="${x - 3.5}" cy="${y - 2.5}" r="2"/><path d="M${x - 9} ${y + 6} l6 -6 l4 4 l3 -3 l5 5"/></g>`,
  camera: (x, y, f) => `<g ${st(f, 1.8)}><rect x="${x - 10}" y="${y - 6}" width="20" height="14" rx="3"/><circle cx="${x}" cy="${y + 1}" r="4"/><path d="M${x - 4} ${y - 6} l2 -3 h4 l2 3"/></g>`,
  mic: (x, y, f) => `<g ${st(f, 1.9)}><rect x="${x - 3.5}" y="${y - 9}" width="7" height="12" rx="3.5"/><path d="M${x - 7} ${y - 1} a7 7 0 0 0 14 0"/><line x1="${x}" y1="${y + 6}" x2="${x}" y2="${y + 9}"/></g>`,
  smile: (x, y, f) => `<g ${st(f, 1.8)}><circle cx="${x}" cy="${y}" r="9"/><path d="M${x - 4.5} ${y + 2.5} a5 4 0 0 0 9 0"/><circle cx="${x - 3}" cy="${y - 2.5}" r=".8" fill="${f}"/><circle cx="${x + 3}" cy="${y - 2.5}" r=".8" fill="${f}"/></g>`,
  send: (x, y, f) => `<path d="M${x - 8} ${y - 8} l17 8 l-17 8 l3 -8z" fill="${f}"/>`,
  download: (x, y, f) => `<g ${st(f, 1.9)}><line x1="${x}" y1="${y - 8}" x2="${x}" y2="${y + 3}"/><polyline points="${x - 5},${y - 2} ${x},${y + 3} ${x + 5},${y - 2}"/><line x1="${x - 8}" y1="${y + 8}" x2="${x + 8}" y2="${y + 8}"/></g>`,
  share: (x, y, f) => `<path d="M${x + 1} ${y - 8} l8 7 l-8 7 v-4 c-6 0 -9 2 -11 5 c1 -6 4 -10 11 -11z" ${st(f, 1.8)}/>`,
  bell: (x, y, f) => `<g ${st(f, 1.9)}><path d="M${x - 7} ${y + 5} h14 l-2 -3 v-5 a5 5 0 0 0 -10 0 v5z"/><path d="M${x - 2} ${y + 8} a2 2 0 0 0 4 0"/></g>`,
  lock: (x, y, f) => `<g ${st(f, 1.9)}><rect x="${x - 7}" y="${y - 2}" width="14" height="11" rx="2"/><path d="M${x - 4} ${y - 2} v-3 a4 4 0 0 1 8 0 v3"/></g>`,
  font: (x, y, f) => `<text x="${x}" y="${y + 6}" font-size="17" font-weight="800" fill="${f}" text-anchor="middle">Aa</text>`,
  cloud: (x, y, f) => `<path d="M${x - 7} ${y + 6} a5 5 0 0 1 0 -10 a7 7 0 0 1 13 -1 a5 5 0 0 1 2 11z" ${st(f, 1.8)}/>`,
  block: (x, y, f) => `<g ${st(f, 1.9)}><circle cx="${x}" cy="${y}" r="8"/><line x1="${x - 5.5}" y1="${y - 5.5}" x2="${x + 5.5}" y2="${y + 5.5}"/></g>`,
  undo: (x, y, f) => `<g ${st(f, 1.9)}><path d="M${x - 7} ${y - 2} h9 a5 5 0 0 1 0 10 h-5"/><polyline points="${x - 3},${y - 6} ${x - 7},${y - 2} ${x - 3},${y + 2}"/></g>`,
  trash: (x, y, f) => `<g ${st(f, 1.8)}><path d="M${x - 6} ${y - 4} v12 h12 v-12"/><line x1="${x - 8}" y1="${y - 5}" x2="${x + 8}" y2="${y - 5}"/><path d="M${x - 3} ${y - 5} v-3 h6 v3"/></g>`,
  forward: (x, y, f) => `<path d="M${x + 1} ${y - 8} l8 7 l-8 7 v-4 c-6 0 -9 2 -11 5 c1 -6 4 -10 11 -11z" ${st(f, 1.8)}/>`,
  copy: (x, y, f) => `<g ${st(f, 1.8)}><rect x="${x - 4}" y="${y - 5}" width="11" height="13" rx="2"/><path d="M${x - 7} ${y + 4} v-12 h10"/></g>`,
  check: (x, y, f = '#fff') => `<polyline points="${x - 5},${y} ${x - 1},${y + 4} ${x + 6},${y - 4}" ${st(f, 2.4)}/>`,
  chev: (x, y, f = C.sub) => `<polyline points="${x - 3},${y - 6} ${x + 3},${y} ${x - 3},${y + 6}" ${st(f, 2)}/>`,
  endCall: (x, y, f = '#fff') => `<path d="M${x - 12} ${y + 2} a17 10 0 0 1 24 0 l-1 4 l-5 -1 v-3 a10 6 0 0 0 -12 0 v3 l-5 1z" fill="${f}"/>`,
  speaker: (x, y, f) => `<g ${st(f, 1.8)}><path d="M${x - 8} ${y - 3} h4 l5 -5 v16 l-5 -5 h-4z"/><path d="M${x + 4} ${y - 4} a6 6 0 0 1 0 8"/></g>`,
};

/* ---------- shared pieces ---------- */
function status(c, dark = false) {
  const f = dark ? '#fff' : C.ink;
  c.text(16, 17, '9:41', { size: 12, fill: f, weight: 700, raw: true });
  c.add(`<g fill="${f}"><rect x="${W - 46}" y="9" width="3" height="7" rx="1"/><rect x="${W - 41}" y="7" width="3" height="9" rx="1"/><rect x="${W - 36}" y="5" width="3" height="11" rx="1"/><rect x="${W - 28}" y="6" width="16" height="9" rx="2.5" fill="none" stroke="${f}" stroke-width="1.4"/><rect x="${W - 26.5}" y="7.5" width="11" height="6" rx="1"/></g>`);
}
function example(c, dark = false) {
  c.rect(0, H - 16, W, 16, dark ? '#202020' : '#ECEFF3');
  c.text(W / 2, H - 4.5, 'Example screen for learning', { size: 10, fill: dark ? '#C8C8C8' : '#4A5568', weight: 600, anchor: 'middle' });
}
/** app icon: a rounded square in the app colour with its name as plain text (no logo) */
function appIcon(c, x, y, s, key, label = true, fill = '#fff') {
  const a = APPS[key] ?? A;
  c.rect(x, y, s, s, a.color, s * 0.24);
  c.text(x + s / 2, y + s / 2 + s * 0.1, a.name.length > 6 ? a.name.slice(0, 1) : a.name, { size: a.name.length > 6 ? s * 0.42 : s * 0.24, fill: a.on, weight: 800, anchor: 'middle', raw: true });
  if (label) c.text(x + s / 2, y + s + 20, a.name, { size: 11.5, fill, weight: 600, anchor: 'middle', raw: true });
}
const AV = ['#7E57C2', '#26A69A', '#EF6C00', '#5C6BC0', '#EC407A', '#8D6E63', '#29B6F6', '#9CCC65'];
let SID = 0;
function avatar(c, x, y, r, i = 0) {
  const id = `msa${SID++}`;
  c.add(`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id})"><circle cx="${x}" cy="${y}" r="${r}" fill="${AV[i % AV.length]}"/><circle cx="${x}" cy="${y - r * 0.18}" r="${r * 0.38}" fill="#FCE3CF"/><ellipse cx="${x}" cy="${y + r * 0.85}" rx="${r * 0.72}" ry="${r * 0.55}" fill="#FCE3CF"/></g>`);
}
const SCENES = [
  `<rect width="160" height="120" fill="#BFE3F5"/><circle cx="130" cy="24" r="11" fill="#FFE08A"/><path d="M0 70 q40 -18 80 0 t80 0 v50 h-160z" fill="#7CB342"/><circle cx="30" cy="56" r="14" fill="#2E7D32"/><rect x="28" y="64" width="4" height="16" fill="#5D4037"/>`,
  `<rect width="160" height="120" fill="#FCE4EC"/><circle cx="80" cy="60" r="34" fill="#F48FB1"/><circle cx="66" cy="50" r="10" fill="#F8BBD0"/><circle cx="94" cy="52" r="12" fill="#EC407A"/><circle cx="80" cy="74" r="11" fill="#F06292"/><path d="M80 94 v24" stroke="#388E3C" stroke-width="4"/>`,
  `<rect width="160" height="120" fill="#FFF3E0"/><rect x="40" y="40" width="80" height="56" rx="6" fill="#FFB74D"/><rect x="40" y="56" width="80" height="8" fill="#E53935"/><rect x="76" y="40" width="8" height="56" fill="#E53935"/><path d="M80 40 q-16 -18 -22 -2 q8 6 22 2 q14 4 22 -2 q-6 -16 -22 2" fill="#E53935"/>`,
  `<rect width="160" height="120" fill="#E3F2FD"/><rect y="88" width="160" height="32" fill="#90CAF9"/><circle cx="60" cy="44" r="11" fill="#FCE3CF"/><path d="M44 96 q2 -34 16 -36 q14 2 16 36z" fill="#5C6BC0"/><circle cx="100" cy="48" r="10" fill="#FCE3CF"/><path d="M86 96 q2 -30 14 -32 q12 2 14 32z" fill="#EF6C00"/>`,
];
function photo(c, x, y, w, h, k = 0, r = 10) {
  const id = `msp${SID++}`;
  c.add(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#${id})"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice">${SCENES[k % SCENES.length]}</svg></g>`);
}
function dimmed(c) { c.clear(); c.rect(0, 0, W, H - 16, C.dim); }
/** bottom sheet: rows [{ label, icon, value, toggle }] */
function sheet(c, { title, rows }) {
  const rowH = 52; const head = title ? 50 : 18;
  const h = head + rows.length * rowH + 12; const y = H - 16 - h;
  c.rect(0, y, W, h + 16, '#fff', 16);
  c.rect(W / 2 - 18, y + 8, 36, 4, '#C4C4C4', 2);
  if (title) c.text(20, y + 38, title, { size: 16, weight: 700, max: 40 });
  rows.forEach((r, i) => {
    const ry = y + head + i * rowH; let tx = 20;
    if (r.icon && I[r.icon]) { c.add(I[r.icon](34, ry + 26, r.danger ? '#D93025' : C.ink)); tx = 62; }
    c.text(tx, ry + 31, r.label, { size: 15, fill: r.danger ? '#D93025' : C.ink, max: 34 });
    c.reg(r.label, 0, ry, W, rowH);
  });
}
/** a small pop-up dialog with buttons */
function dialog(c, { title, text, buttons }) {
  dimmed(c);
  const y = 200; const h = 210;
  c.rect(30, y, W - 60, h, '#fff', 16);
  let ty = c.para(52, y + 40, title, { size: 17, weight: 800, max: 28, lines: 2 });
  if (text) c.para(52, ty + 8, text, { size: 13.5, fill: C.sub, max: 34, lines: 4 });
  const bw = (W - 60 - 40) / buttons.length;
  buttons.forEach((b, i) => {
    const x = 50 + i * bw; const main = i === buttons.length - 1;
    c.rect(x + 4, y + h - 62, bw - 8, 44, main ? A.color : C.chip, 22);
    c.text(x + bw / 2, y + h - 34, b, { size: 14.5, fill: main ? A.on : C.ink, weight: 700, anchor: 'middle', max: 16 });
    c.reg(b, x + 4, y + h - 62, bw - 8, 44);
  });
}
function toggle(c, x, y, on) {
  c.rect(x, y, 44, 26, on ? A.color : '#C9CDD2', 13);
  c.circle(on ? x + 31 : x + 13, y + 13, 10, '#fff');
}
/** app header bar */
function header(c, { title, back = false, icons = [], big = false }) {
  const bg = A.head; const f = A.headInk;
  c.rect(0, 0, W, 76, bg);
  status(c, f === '#FFFFFF');
  if (back) { c.add(I.back(20, 50, f)); c.reg('Back', 2, 30, 40, 40); }
  if (title) c.text(back ? 42 : 16, 57, title, { size: big ? 22 : 18, fill: f, weight: 800, max: big ? 18 : 22 });
  [...icons].reverse().forEach(([name, ic], i) => {
    const x = W - 24 - i * 42;
    c.add(I[ic](x, 50, f));
    c.reg(name, x - 19, 31, 38, 38);
  });
  if (bg === '#FFFFFF') c.rect(0, 75, W, 1, C.line);
}
function tabs(c, active) {
  const y = H - 16 - 56;
  c.rect(0, y, W, 56, '#fff'); c.rect(0, y, W, 1, C.line);
  const n = A.tabs.length; const w = W / n;
  A.tabs.forEach(([label, ic], i) => {
    const x = w * i + w / 2; const on = label === active; const f = on ? (A.name === 'LINE' ? C.ink : A.color) : C.sub;
    c.add(I[ic](x, y + 20, f, on));
    c.text(x, y + 45, label, { size: 10.5, fill: f, weight: on ? 800 : 500, anchor: 'middle', max: 14 });
    c.reg(`${label} tab`, x - w / 2 + 2, y + 2, w - 4, 52);
  });
}
function rowItem(c, y, { label, sub, i = 0, avatarOn = true, check, right }) {
  if (avatarOn) avatar(c, 40, y + 30, 22, i);
  const x = avatarOn ? 74 : 20;
  c.text(x, sub ? y + 26 : y + 35, label, { size: 15.5, weight: 700, max: 24, raw: /^[A-Z][a-z]+( [A-Z][a-z]+)?$/.test(label) && NAMES.has(label) });
  if (sub) c.text(x, y + 46, sub, { size: 12.5, fill: C.sub, max: 30 });
  if (check !== undefined) { c.circle(W - 34, y + 30, 11, check ? A.color : '#fff', check ? '' : `stroke="${C.sub}" stroke-width="2"`); if (check) c.add(I.check(W - 34, y + 30)); }
  if (right) c.text(W - 16, y + 26, right, { size: 11.5, fill: C.sub, anchor: 'end', raw: true });
  c.reg(label, 0, y, W, 60);
}
/** fictional people (names drawn as they are) */
const NAMES = new Set(['Maria', 'Anna', 'Ken', 'Lan', 'Mei', 'Tom', 'Family', 'Rosa']);
const FRIENDS = [['Maria', 'See you tomorrow!'], ['Ken', 'Thank you!'], ['Family', 'Photo'], ['Lan', 'Good morning']];

/* ---------- screens ---------- */
const S = {
  /** phone home screen. os, app (highlighted messenger), apps */
  phone(c, s) {
    c.add(`<defs><linearGradient id="mswall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6C8FCB"/><stop offset="1" stop-color="#3F5E96"/></linearGradient></defs><rect x="0" y="0" width="${W}" height="${H}" fill="url(#mswall)"/>`);
    status(c, true);
    const store = s.os === 'ios' ? 'App Store' : 'Play Store';
    const apps = s.apps ?? [store, s.installed === false ? 'Camera' : A.name, 'Phone', 'Messages', s.os === 'ios' ? 'Photos' : 'Gallery', 'Settings', s.os === 'ios' ? 'Safari' : 'Chrome', 'Clock'];
    const col = ['#2E7D32', '#43A047', '#1E88E5', '#00ACC1', '#FB8C00', '#607D8B', '#5C6BC0', '#424242'];
    apps.forEach((a, i) => {
      const x = 30 + (i % 4) * 82; const y = 110 + Math.floor(i / 4) * 100;
      const key = Object.keys(APPS).find((k) => APPS[k].name === a);
      if (key) appIcon(c, x, y, 56, key);
      else { c.rect(x, y, 56, 56, col[i % col.length], 14); c.text(x + 28, y + 76, a, { size: 11.5, fill: '#fff', weight: 600, anchor: 'middle', max: 12 }); }
      c.reg(a, x - 6, y - 4, 68, 88);
    });
    example(c, true);
  },
  /** app store page: os, button */
  store(c, s) {
    const ios = s.os === 'ios';
    c.rect(0, 0, W, H, '#fff'); status(c);
    c.add(I.back(20, 50, C.ink)); c.text(42, 56, ios ? 'App Store' : 'Google Play', { size: 17, weight: 700, raw: true });
    appIcon(c, 20, 92, 72, null, false);
    c.text(108, 118, A.name, { size: 20, weight: 800, raw: true });
    c.text(108, 140, A.dev, { size: 13, fill: '#1E8E3E', weight: 600, raw: true });
    c.reg('Developer name', 104, 126, 200, 22);
    const label = s.button ?? (ios ? 'Get' : 'Install');
    c.rect(20, 184, W - 40, 44, ios ? '#0A84FF' : '#0B8043', 22);
    c.text(W / 2, 211, label, { size: 15, fill: '#fff', weight: 700, anchor: 'middle' });
    c.reg(label, 20, 184, W - 40, 44);
    c.rect(20, 252, W - 40, 200, '#F1F3F4', 12);
    c.para(36, 282, 'Free messages, voice calls and video calls with family and friends.', { size: 13.5, fill: C.sub, max: 42 });
    example(c);
  },
  /** sign-up / log-in form: title, fields [{label, value}], button, text, links */
  form(c, s) {
    c.rect(0, 0, W, H, '#fff'); status(c);
    if (s.back !== false) { c.add(I.back(20, 50, C.ink)); c.reg('Back', 2, 30, 40, 40); }
    if (s.brand) { appIcon(c, W / 2 - 40, 96, 80, null, false); }
    let y = s.brand ? 220 : 110;
    y = c.para(24, y, s.title, { size: 21, weight: 800, max: 26, lines: 3 }) + 6;
    if (s.text) y = c.para(24, y, s.text, { size: 13.5, fill: C.sub, max: 42, lines: 4 }) + 10;
    for (const f of s.fields ?? []) {
      c.text(24, y + 14, f.label, { size: 12, fill: C.sub, weight: 600 });
      c.rect(24, y + 22, W - 48, 46, C.chip, 10);
      c.text(38, y + 51, f.value ?? '', { size: 15, fill: f.value ? C.ink : C.sub, raw: !!f.raw });
      c.reg(f.label, 24, y + 22, W - 48, 46);
      y += 82;
    }
    for (const l of s.links ?? []) { c.text(24, y + 20, l, { size: 14, fill: A.color === '#06C755' ? '#1A7F3C' : A.color, weight: 700 }); c.reg(l, 16, y, W - 32, 30); y += 40; }
    if (s.button) {
      const by = H - 16 - 80;
      c.rect(24, by, W - 48, 50, A.color, 25);
      c.text(W / 2, by + 31, s.button, { size: 16, fill: A.on, weight: 800, anchor: 'middle' });
      c.reg(s.button, 24, by, W - 48, 50);
    }
    if (s.buttons) s.buttons.forEach((b, i) => {
      const by = H - 16 - 80 - (s.buttons.length - 1 - i) * 62;
      c.rect(24, by, W - 48, 50, i === 0 ? A.color : C.chip, 25);
      c.text(W / 2, by + 31, b, { size: 16, fill: i === 0 ? A.on : C.ink, weight: 800, anchor: 'middle' });
      c.reg(b, 24, by, W - 48, 50);
    });
    example(c);
  },
  /** main screen of the app: tab, top icons, list of chats or friends, menu (pop-up list from a top icon) */
  main(c, s) {
    c.rect(0, 0, W, H, '#fff');
    header(c, { title: s.title ?? A.name, icons: s.icons ?? [], big: true });
    let y = 80;
    if (s.searchBar) { c.rect(14, y + 6, W - 28, 36, C.chip, 18); c.add(I.search(36, y + 25, C.sub)); c.text(52, y + 29, 'Search', { size: 13.5, fill: C.sub }); c.reg('Search', 14, y + 6, W - 28, 36); y += 50; }
    if (s.me) { avatar(c, 44, y + 36, 28, 4); c.text(84, y + 34, s.me, { size: 17, weight: 800, max: 20 }); c.text(84, y + 54, s.meSub ?? '', { size: 12, fill: C.sub, max: 28 }); c.reg('Profile', 0, y, W, 72); c.reg('Profile photo', 14, y + 6, 60, 60); y += 80; c.rect(0, y - 4, W, 8, C.chip); y += 8; }
    if (s.section) { c.text(16, y + 20, s.section, { size: 13, fill: C.sub, weight: 700 }); y += 30; }
    (s.rows ?? FRIENDS.map(([n, m], i) => ({ label: n, sub: m, i, right: `${9 + i}:0${i}` }))).slice(0, 6).forEach((r) => { rowItem(c, y, r); y += 62; });
    if (s.tab !== false) tabs(c, s.tab ?? A.tabs[0][0]);
    if (s.menu) {
      c.clear();
      c.rect(0, 0, W, H - 16, 'rgba(0,0,0,.18)');
      const mw = 210; const mx = W - mw - 10; const my = 72;
      c.rect(mx, my, mw, s.menu.length * 50 + 12, '#fff', 12, 'stroke="#ddd" stroke-width="1"');
      s.menu.forEach((m, i) => { const r = typeof m === 'string' ? { label: m } : m; if (r.icon) c.add(I[r.icon](mx + 26, my + 31 + i * 50, C.ink)); c.text(mx + (r.icon ? 50 : 18), my + 36 + i * 50, r.label, { size: 14.5, max: 20 }); c.reg(r.label, mx, my + 6 + i * 50, mw, 50); });
    }
    example(c);
  },
  /** add-friend screen: options [[label, icon]], search box */
  addFriend(c, s) {
    c.rect(0, 0, W, H, '#fff');
    header(c, { title: s.title ?? 'Add friends', back: true });
    const opts = s.options ?? [];
    const w = (W - 32) / Math.max(1, opts.length);
    opts.forEach(([label, ic], i) => {
      const x = 16 + w * i + w / 2;
      c.circle(x, 124, 28, C.chip); c.add(I[ic](x, 124, C.ink));
      c.text(x, 172, label, { size: 12.5, weight: 600, anchor: 'middle', max: 14 });
      c.reg(label, x - w / 2 + 4, 92, w - 8, 92);
    });
    let y = opts.length ? 200 : 96;
    if (s.input) {
      c.rect(16, y, W - 32, 46, C.chip, 10);
      c.text(30, y + 29, s.value ?? s.input, { size: 14.5, fill: s.value ? C.ink : C.sub, raw: !!s.value });
      c.reg(s.input, 16, y, W - 32, 46); y += 60;
    }
    if (s.found) { rowItem(c, y + 6, { label: s.found, sub: s.foundSub, i: 1 }); y += 76; c.rect(16, y, W - 32, 46, A.color, 23); c.text(W / 2, y + 29, s.addLabel ?? 'Add', { size: 15, fill: A.on, weight: 800, anchor: 'middle' }); c.reg(s.addLabel ?? 'Add', 16, y, W - 32, 46); }
    example(c);
  },
  /** QR code: mode 'scan' (camera) or 'mine' (my code) */
  qr(c, s) {
    if (s.mode === 'mine') {
      c.rect(0, 0, W, H, '#fff'); header(c, { title: s.title ?? 'My QR code', back: true });
      c.rect(60, 120, 240, 280, C.chip, 16);
      avatar(c, W / 2, 152, 22, 4); c.text(W / 2, 194, s.name ?? 'Anna', { size: 15, weight: 700, anchor: 'middle', raw: true });
      qrArt(c, 110, 210, 140);
      c.para(40, 440, s.note ?? 'Show this code to a friend so they can scan it.', { size: 13.5, fill: C.sub, max: 44 });
      example(c); return;
    }
    c.rect(0, 0, W, H, '#1F2937'); status(c, true);
    c.add(I.close(24, 50, '#fff')); c.reg('Close', 4, 30, 40, 40);
    c.text(W / 2, 56, s.title ?? 'QR code reader', { size: 16, fill: '#fff', weight: 700, anchor: 'middle' });
    c.rect(70, 170, 220, 220, 'none', 18, 'stroke="#fff" stroke-width="3" stroke-dasharray="40 140"');
    c.rect(95, 195, 170, 170, '#fff', 6); qrArt(c, 110, 210, 140);
    c.para(40, 430, s.note ?? 'Point the camera at your friend’s QR code.', { size: 14, fill: '#fff', max: 42 });
    if (s.mine) { c.rect(90, 500, 180, 44, 'rgba(255,255,255,.18)', 22); c.text(W / 2, 527, s.mine, { size: 14, fill: '#fff', weight: 700, anchor: 'middle', max: 22 }); c.reg(s.mine, 90, 500, 180, 44); }
    example(c, true);
  },
  /** chat room: name, msgs [{me, text, photo, video, voice, sticker, card}], composer, panel ('stickers'|'more'), menu (long-press list), dialog, recording */
  chat(c, s) {
    c.rect(0, 0, W, H, A.chatBg);
    const icons = s.icons ?? defaultChatIcons();
    header(c, { title: s.name ?? 'Maria', back: true, icons });
    let y = 96;
    const msgs = s.msgs ?? [{ text: 'Hello! How are you?' }];
    msgs.forEach((m, i) => { y = bubble(c, y, m, i === (s.pick ?? -1)) + 10; });
    composer(c, s);
    if (s.menu) longMenu(c, s.menu, s.menuY ?? 150);
    if (s.sheet) { dimmed(c); sheet(c, { title: s.sheetTitle, rows: s.sheet.map((r) => (typeof r === 'string' ? { label: r } : r)) }); }
    if (s.dialog) dialog(c, s.dialog);
    example(c);
  },
  /** photo picker: n photos, picked [indexes], button */
  gallery(c, s) {
    c.rect(0, 0, W, H, '#fff');
    header(c, { title: s.title ?? 'Photos', back: true });
    const size = (W - 8) / 3;
    for (let i = 0; i < 9; i++) {
      const x = 2 + (i % 3) * (size + 2); const y = 80 + Math.floor(i / 3) * (size + 2);
      photo(c, x, y, size, size, i, 0);
      if (s.video && i === 1) { c.rect(x + 6, y + size - 24, 40, 18, 'rgba(0,0,0,.6)', 4); c.text(x + 26, y + size - 11, '0:15', { size: 10.5, fill: '#fff', anchor: 'middle', raw: true }); }
      const on = (s.picked ?? []).includes(i);
      c.circle(x + size - 16, y + 16, 11, on ? A.color : 'rgba(255,255,255,.6)', 'stroke="#fff" stroke-width="2"');
      if (on) c.text(x + size - 16, y + 20.5, String((s.picked ?? []).indexOf(i) + 1), { size: 12, fill: '#fff', weight: 800, anchor: 'middle', raw: true });
      c.reg(i === 0 ? 'First photo' : i === 1 ? (s.video ? 'Video' : 'Second photo') : `Photo ${i + 1}`, x, y, size, size);
    }
    if (s.option) { c.text(20, H - 16 - 70, s.option, { size: 13.5, weight: 600 }); c.reg(s.option, 12, H - 16 - 92, 160, 34); }
    const label = s.button ?? 'Send';
    c.rect(W - 130, H - 16 - 64, 114, 46, A.color, 23);
    c.text(W - 73, H - 16 - 35, label, { size: 15, fill: A.on, weight: 800, anchor: 'middle', max: 12 });
    c.reg(label, W - 130, H - 16 - 64, 114, 46);
    example(c);
  },
  /** one photo open full screen: actions [[label, icon]] */
  photoView(c, s) {
    c.rect(0, 0, W, H, '#000'); status(c, true);
    c.add(I.back(20, 50, '#fff')); c.reg('Back', 2, 30, 40, 40);
    photo(c, 0, 150, W, 270, s.k ?? 1, 0);
    const acts = s.actions ?? [['Save', 'download'], ['Share', 'share']];
    const w = W / acts.length;
    acts.forEach(([label, ic], i) => { const x = w * i + w / 2; c.add(I[ic](x, H - 16 - 60, '#fff')); c.text(x, H - 16 - 30, label, { size: 12, fill: '#fff', anchor: 'middle', max: 14 }); c.reg(label, x - w / 2 + 6, H - 16 - 84, w - 12, 70); });
    if (s.toast) { c.rect(60, 460, W - 120, 40, 'rgba(255,255,255,.9)', 20); c.text(W / 2, 485, s.toast, { size: 13.5, anchor: 'middle', max: 30 }); }
    example(c, true);
  },
  /** call: kind 'voice'|'video', state */
  call(c, s) {
    const video = s.kind === 'video';
    c.rect(0, 0, W, H, video ? '#263238' : '#1F2937');
    if (video) { photo(c, 0, 0, W, H - 16, 3, 0); c.rect(0, 0, W, 120, 'rgba(0,0,0,.45)'); c.rect(W - 112, 90, 92, 130, '#455A64', 12, 'stroke="#fff" stroke-width="2"'); avatar(c, W - 66, 150, 26, 4); }
    status(c, true);
    if (!video) { avatar(c, W / 2, 200, 56, 0); }
    c.text(W / 2, video ? 70 : 296, s.name ?? 'Maria', { size: 24, fill: '#fff', weight: 800, anchor: 'middle', raw: true });
    c.text(W / 2, video ? 94 : 324, s.state ?? '00:12', { size: 14, fill: '#E5E7EB', anchor: 'middle', raw: /^[\d:]+$/.test(s.state ?? '00:12') });
    const y = H - 16 - 110;
    [['Mute', 'mic'], ['Speaker', 'speaker'], [video ? 'Camera' : 'Video', 'video']].forEach(([label, ic], i) => { const x = 70 + i * 110; c.circle(x, y - 30, 26, 'rgba(255,255,255,.18)'); c.add(I[ic](x, y - 30, '#fff')); c.text(x, y + 12, label, { size: 11.5, fill: '#fff', anchor: 'middle', max: 12 }); c.reg(label, x - 30, y - 60, 60, 80); });
    c.circle(W / 2, y + 62, 30, '#E53935'); c.add(I.endCall(W / 2, y + 60)); c.reg('End call', W / 2 - 34, y + 28, 68, 68);
    example(c, true);
  },
  /** settings list: title, rows [{label, icon, value, toggle, sub}], dialog, sheet */
  list(c, s) {
    c.rect(0, 0, W, H, '#F5F6F8');
    header(c, { title: s.title, back: s.back !== false });
    let y = 88;
    if (s.text) { y = c.para(18, y + 14, s.text, { size: 13, fill: C.sub, max: 46, lines: 4 }) + 6; }
    c.rect(0, y, W, (s.rows ?? []).length * 56, '#fff');
    (s.rows ?? []).forEach((r0) => {
      const r = typeof r0 === 'string' ? { label: r0 } : r0;
      let tx = 18;
      if (r.icon) { c.add(I[r.icon](32, y + 28, C.ink)); tx = 58; }
      if (r.sub) { c.text(tx, y + 24, r.label, { size: 15, max: 26 }); c.text(tx, y + 43, r.sub, { size: 11.5, fill: C.sub, max: 34 }); } else c.text(tx, y + 33, r.label, { size: 15, max: r.value ? 22 : 30, fill: r.danger ? '#D93025' : C.ink });
      if (r.toggle !== undefined) toggle(c, W - 62, y + 15, r.toggle);
      else if (r.value) c.text(W - 34, y + 33, r.value, { size: 13, fill: C.sub, anchor: 'end', max: 14 });
      else if (r.radio !== undefined) { c.circle(W - 32, y + 28, 10, r.radio ? A.color : '#fff', r.radio ? '' : `stroke="${C.sub}" stroke-width="2"`); if (r.radio) c.circle(W - 32, y + 28, 4, '#fff'); }
      if (r.toggle === undefined && r.radio === undefined) c.add(I.chev(W - 18, y + 28));
      c.rect(tx, y + 55, W - tx, 1, C.line);
      c.reg(r.label, 0, y, W, 56);
      y += 56;
    });
    if (s.preview) { y += 16; c.rect(16, y, W - 32, 74, A.chatBg === '#FFFFFF' ? C.chip : A.chatBg, 12); c.rect(30, y + 14, 210, 46, A.theirs ?? '#fff', 16); c.text(44, y + 43, 'Hello! How are you?', { size: s.preview, max: 22 }); }
    if (s.button) { const by = H - 16 - 80; c.rect(24, by, W - 48, 50, A.color, 25); c.text(W / 2, by + 31, s.button, { size: 16, fill: A.on, weight: 800, anchor: 'middle' }); c.reg(s.button, 24, by, W - 48, 50); }
    if (s.sheet) { dimmed(c); sheet(c, { title: s.sheetTitle, rows: s.sheet.map((r) => (typeof r === 'string' ? { label: r } : r)) }); }
    if (s.dialog) dialog(c, s.dialog);
    example(c);
  },
  /** friend profile: name, actions [[label, icon]], more (top right) */
  profile(c, s) {
    c.rect(0, 0, W, H, '#fff');
    photo(c, 0, 0, W, 250, 0, 0);
    status(c, true);
    c.add(I.back(20, 50, '#fff')); c.reg('Back', 2, 30, 40, 40);
    if (s.more !== false) { c.add(I.dots(W - 24, 50, '#fff')); c.reg('More', W - 44, 30, 40, 40); }
    c.circle(W / 2, 250, 52, '#fff'); avatar(c, W / 2, 250, 48, s.i ?? 0);
    if (s.edit) { c.circle(W / 2 + 36, 286, 15, '#fff', 'stroke="#ddd"'); c.add(I.camera(W / 2 + 36, 285, C.ink)); c.reg('Camera', W / 2 + 18, 268, 36, 36); c.reg('Profile photo', W / 2 - 50, 200, 100, 100); }
    c.text(W / 2, 330, s.name ?? 'Maria', { size: 22, weight: 800, anchor: 'middle', raw: NAMES.has(s.name ?? 'Maria') });
    const acts = s.actions ?? [];
    const w = (W - 40) / Math.max(1, acts.length);
    acts.forEach(([label, ic], i) => { const x = 20 + w * i + w / 2; c.circle(x, 400, 24, C.chip); c.add(I[ic](x, 400, C.ink)); c.text(x, 442, label, { size: 12, anchor: 'middle', max: 12 }); c.reg(label, x - w / 2 + 4, 370, w - 8, 84); });
    if (s.sheet) { dimmed(c); sheet(c, { title: s.sheetTitle, rows: s.sheet.map((r) => (typeof r === 'string' ? { label: r } : r)) }); }
    if (s.dialog) dialog(c, s.dialog);
    example(c);
  },
  /** choose people: rows [{label, check}], button, title, nameField */
  pick(c, s) {
    c.rect(0, 0, W, H, '#fff');
    header(c, { title: s.title ?? 'Select friends', back: true });
    let y = 80;
    if (s.nameField) {
      c.rect(16, y + 10, W - 32, 46, C.chip, 10); c.text(30, y + 39, s.nameValue ?? s.nameField, { size: 15, fill: s.nameValue ? C.ink : C.sub, raw: !!s.nameValue }); c.reg(s.nameField, 16, y + 10, W - 32, 46); y += 70;
    }
    (s.rows ?? []).forEach((r, i) => { rowItem(c, y, { label: r.label, i, check: r.check }); y += 62; });
    const label = s.button ?? 'Next';
    const by = H - 16 - 74;
    c.rect(24, by, W - 48, 50, A.color, 25);
    c.text(W / 2, by + 31, label, { size: 16, fill: A.on, weight: 800, anchor: 'middle' });
    c.reg(label, 24, by, W - 48, 50);
    example(c);
  },
  /** phone settings (font size outside the app) */
  phoneSettings(c, s) {
    c.rect(0, 0, W, H, '#F2F2F7'); status(c);
    if (s.back !== false) { c.add(I.back(20, 50, C.ink)); c.reg('Back', 2, 30, 40, 40); }
    c.text(s.back !== false ? 42 : 16, 58, s.title ?? 'Settings', { size: 21, weight: 800, max: 24 });
    let y = 88;
    c.rect(12, y, W - 24, (s.rows ?? []).length * 54, '#fff', 12);
    (s.rows ?? []).forEach((r) => { c.text(28, y + 33, r, { size: 15, max: 32 }); c.add(I.chev(W - 30, y + 27)); c.reg(r, 12, y, W - 24, 54); y += 54; });
    if (s.slider) {
      y += 24; c.rect(12, y, W - 24, 120, '#fff', 12);
      c.text(30, y + 36, 'A', { size: 13, weight: 700, raw: true }); c.text(W - 36, y + 40, 'A', { size: 24, weight: 700, raw: true });
      c.rect(56, y + 30, W - 112, 4, '#C7C7CC', 2); c.rect(56, y + 30, (W - 112) * 0.75, 4, '#0A84FF', 2); c.circle(56 + (W - 112) * 0.75, y + 32, 12, '#fff', 'stroke="#C7C7CC"');
      c.reg('Slider', 50, y + 14, W - 100, 36);
      c.text(30, y + 90, 'Hello! How are you?', { size: 21, weight: 600 });
    }
    example(c);
  },
  /** greeting-card website (HelloCard365) */
  web(c, s) {
    c.rect(0, 0, W, H, '#fff'); status(c);
    c.rect(12, 30, W - 24, 36, C.chip, 18); c.add(I.lock(32, 48, C.sub)); c.text(48, 53, 'hellocard365.com', { size: 13.5, fill: C.ink, raw: true });
    c.text(18, 98, 'HelloCard365', { size: 19, weight: 800, raw: true });
    if (s.card) {
      photo(c, 30, 116, W - 60, 300, s.k ?? 1, 14);
      c.text(W / 2, 290, s.cardText ?? 'Good morning!', { size: 24, fill: '#fff', weight: 800, anchor: 'middle' });
      const acts = s.actions ?? [['Share', 'share'], ['Save', 'download']];
      acts.forEach(([label, ic], i) => { const x = 30 + i * ((W - 60) / acts.length); const w = (W - 60) / acts.length - 10; c.rect(x, 440, w, 50, i === 0 ? '#E8590C' : C.chip, 25); c.add(I[ic](x + 34, 465, i === 0 ? '#fff' : C.ink)); c.text(x + w / 2 + 12, 470, label, { size: 15, fill: i === 0 ? '#fff' : C.ink, weight: 800, anchor: 'middle', max: 12 }); c.reg(label, x, 440, w, 50); });
    } else {
      c.text(18, 126, 'Free greeting cards', { size: 13.5, fill: C.sub });
      for (let i = 0; i < 4; i++) { const x = 18 + (i % 2) * 166; const y = 146 + Math.floor(i / 2) * 210; photo(c, x, y, 156, 156, i, 12); c.text(x + 78, y + 182, ['Good morning', 'Thank you', 'Happy birthday', 'Have a nice day'][i], { size: 13, weight: 700, anchor: 'middle', max: 20 }); c.reg(i === 0 ? 'Card' : `Card ${i + 1}`, x, y, 156, 190); }
    }
    if (s.share) {
      dimmed(c);
      const y = H - 16 - 230; c.rect(0, y, W, 246, '#fff', 16); c.rect(W / 2 - 18, y + 8, 36, 4, '#C4C4C4', 2);
      c.text(20, y + 40, 'Share', { size: 16, weight: 700 });
      const apps = s.share;
      apps.forEach((k, i) => { const x = 24 + i * 82; appIcon(c, x, y + 62, 54, k, false); c.text(x + 27, y + 138, APPS[k]?.name ?? k, { size: 11.5, anchor: 'middle', raw: true }); c.reg(APPS[k]?.name ?? k, x - 8, y + 54, 70, 96); });
    }
    example(c);
  },
  /** text card: title, lines, warn */
  info(c, s) {
    c.rect(0, 0, W, H, '#F8FAFC'); status(c);
    c.rect(20, 60, W - 40, 450, s.warn ? C.warn : '#fff', 16, `stroke="${s.warn ? C.warnLine : C.line}" stroke-width="1.5"`);
    if (s.app !== false) appIcon(c, 40, 82, 44, null, false);
    let y = c.para(40, s.app !== false ? 160 : 104, s.title, { size: 18, weight: 800, max: 30, lines: 3, fill: s.warn ? C.warnInk : C.ink }) + 10;
    for (const l of s.lines ?? []) { c.circle(46, y + 2, 3.5, s.warn ? '#8A5A00' : A.color); y = c.para(58, y + 7, l, { size: 14, fill: s.warn ? C.warnInk : C.ink, max: 34, lines: 4 }) + 10; }
    example(c);
  },
};

function qrArt(c, x, y, s) {
  const n = 11; const u = s / n; let out = '';
  const corner = (cx, cy) => `<rect x="${cx}" y="${cy}" width="${u * 3}" height="${u * 3}" fill="none" stroke="#111" stroke-width="${u * 0.8}"/><rect x="${cx + u}" y="${cy + u}" width="${u}" height="${u}" fill="#111"/>`;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if ((i < 4 && j < 4) || (i > 6 && j < 4) || (i < 4 && j > 6)) continue; if ((i * 7 + j * 3 + i * j) % 3 === 0) out += `<rect x="${x + i * u}" y="${y + j * u}" width="${u}" height="${u}" fill="#111"/>`; }
  c.add(`${out}${corner(x, y)}${corner(x + u * 8, y)}${corner(x, y + u * 8)}`);
}
const defaultChatIcons = () => (A.name === 'WeChat' ? [['Chat info', 'dots']] : A.name === 'Messenger' ? [['Audio call', 'phone'], ['Video call', 'video']] : A.name === 'Zalo' ? [['Voice call', 'phone'], ['Video call', 'video'], ['Options', 'menu']] : [['Call', 'phone'], ['Menu', 'menu']]);
function bubble(c, y, m, picked) {
  const me = !!m.me; const w = m.photo || m.video || m.card ? 200 : m.voice ? 150 : m.sticker ? 110 : Math.min(250, 34 + width(tr(m.text ?? '')) * 7.6);
  const x = me ? W - 14 - w : 54;
  if (!me) avatar(c, 30, y + 16, 16, 0);
  let h;
  if (m.photo || m.video || m.card) { h = 150; photo(c, x, y, w, h, m.card ? 1 : 2, 12); if (m.video) { c.circle(x + w / 2, y + h / 2, 20, 'rgba(0,0,0,.5)'); c.add(`<path d="M${x + w / 2 - 6} ${y + h / 2 - 9} l15 9 l-15 9z" fill="#fff"/>`); } if (m.card) c.text(x + w / 2, y + 80, 'Good morning!', { size: 18, fill: '#fff', weight: 800, anchor: 'middle' }); }
  else if (m.sticker) { h = 100; c.circle(x + 55, y + 50, 44, '#FFD54F'); c.circle(x + 40, y + 42, 5, C.ink); c.circle(x + 70, y + 42, 5, C.ink); c.add(`<path d="M${x + 34} ${y + 60} q21 18 42 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`); }
  else if (m.voice) { h = 42; c.rect(x, y, w, h, me ? A.mine : A.theirs, 18); c.add(`<path d="M${x + 16} ${y + 13} l12 8 l-12 8z" fill="${me && A.mineInk ? A.mineInk : C.ink}"/>`); for (let i = 0; i < 12; i++) c.rect(x + 38 + i * 6, y + 21 - (i % 4) * 2.5 - 3, 3, 6 + (i % 4) * 5, me && A.mineInk ? A.mineInk : C.sub, 1.5); c.text(x + w - 12, y + 26, '0:05', { size: 11, fill: me && A.mineInk ? A.mineInk : C.sub, anchor: 'end', raw: true }); }
  else { const ls = wrapT(tr(m.text ?? ''), 28); h = 20 + ls.length * 20; c.rect(x, y, w, h, m.warn ? '#FFF1F0' : me ? A.mine : A.theirs, 16, m.warn ? 'stroke="#E53935" stroke-width="1.5"' : ''); ls.forEach((l, i) => c.text(x + 14, y + 25 + i * 20, l, { size: 14, fill: me && A.mineInk ? A.mineInk : C.ink, raw: true })); }
  if (picked) c.rect(x - 3, y - 3, w + 6, h + 6, 'none', 16, `stroke="${A.color}" stroke-width="2" stroke-dasharray="5 4"`);
  const name = m.photo ? 'Photo' : m.video ? 'Video' : m.card ? 'Card' : m.voice ? 'Voice message' : m.sticker ? 'Sticker' : 'Message';
  c.reg(me ? `My ${name.toLowerCase()}` : name, x, y, w, h);
  if (me && m.read) c.text(x - 6, y + h - 4, m.read, { size: 10.5, fill: C.sub, anchor: 'end' });
  return y + h;
}
function composer(c, s) {
  const y = H - 16 - 58 - (s.panel ? 200 : 0);
  c.rect(0, y, W, 58 + (s.panel ? 200 : 0), '#fff'); c.rect(0, y, W, 1, C.line);
  const k = A.name;
  // icon rows differ by app (simplified): left icons, text box, right icons
  const left = k === 'WeChat' ? [['Voice', 'mic']] : k === 'Messenger' ? [['More', 'plusC'], ['Camera', 'camera'], ['Photos', 'image'], ['Voice message', 'mic']] : k === 'Zalo' ? [['Stickers', 'smile']] : [['More', 'plus'], ['Camera', 'camera'], ['Photos', 'image']];
  const right = k === 'WeChat' ? [['Stickers', 'smile'], ['More', 'plusC']] : k === 'Messenger' ? [] : k === 'Zalo' ? [['More', 'dots'], ['Voice message', 'mic'], ['Photos', 'image']] : [['Voice message', 'mic']];
  let x = 22;
  left.forEach(([n, ic]) => { c.add(I[ic](x, y + 29, A.name === 'Messenger' ? A.color : C.ink)); c.reg(n, x - 17, y + 10, 34, 38); x += 36; });
  const bw = W - x - right.length * 36 - 12 - (s.text ? 30 : 0);
  if (s.hold) { c.rect(x - 8, y + 10, bw, 38, C.chip, 8); c.text(x - 8 + bw / 2, y + 34, s.hold, { size: 14, weight: 700, anchor: 'middle', max: 18 }); c.reg(s.hold, x - 8, y + 10, bw, 38); }
  else {
    c.rect(x - 8, y + 10, bw, 38, C.chip, 19);
    c.text(x + 6, y + 34, s.text ?? (k === 'LINE' ? 'Aa' : 'Message'), { size: 14, fill: s.text ? C.ink : C.sub, max: Math.floor(bw / 8), raw: k === 'LINE' && !s.text });
    if (k === 'LINE' || k === 'Messenger') { c.add(I.smile(x - 8 + bw - 18, y + 29, A.name === 'Messenger' ? A.color : C.sub)); c.reg('Stickers', x - 8 + bw - 36, y + 10, 36, 38); }
    c.reg('Message box', x - 8, y + 10, bw - (k === 'LINE' || k === 'Messenger' ? 36 : 0), 38);
  }
  x = x - 8 + bw + 22;
  right.forEach(([n, ic]) => { c.add(I[ic](x, y + 29, C.ink)); c.reg(n, x - 17, y + 10, 34, 38); x += 36; });
  if (s.text) { c.circle(W - 26, y + 29, 18, A.color); c.add(I.send(W - 25, y + 29, A.on)); c.reg('Send', W - 46, y + 9, 40, 40); }
  if (s.recording) { c.rect(0, y - 70, W, 70, 'rgba(255,255,255,.96)'); c.circle(40, y - 35, 8, '#E53935'); c.text(58, y - 30, s.recording, { size: 14, weight: 700, max: 36 }); }
  if (s.panel === 'stickers') {
    const py = y + 58;
    for (let i = 0; i < 8; i++) { const px = 30 + (i % 4) * 82; const pyy = py + 20 + Math.floor(i / 4) * 86; c.circle(px + 20, pyy + 30, 30, ['#FFD54F', '#FFAB91', '#A5D6A7', '#90CAF9'][i % 4]); c.circle(px + 10, pyy + 24, 3.5, C.ink); c.circle(px + 30, pyy + 24, 3.5, C.ink); c.add(`<path d="M${px + 6} ${pyy + 38} q14 12 28 0" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`); c.reg(i === 0 ? 'First sticker' : `Sticker ${i + 1}`, px - 12, pyy - 2, 64, 64); }
  }
  if (s.panel === 'more') {
    const py = y + 58; const items = s.more ?? [];
    items.forEach(([label, ic], i) => { const px = 46 + (i % 4) * 89; const pyy = py + 24 + Math.floor(i / 4) * 92; c.rect(px - 28, pyy, 56, 56, C.chip, 14); c.add(I[ic](px, pyy + 28, C.ink)); c.text(px, pyy + 76, label, { size: 11.5, anchor: 'middle', max: 12 }); c.reg(label, px - 36, pyy - 4, 72, 90); });
  }
}
function longMenu(c, items, y0) {
  c.clear();
  c.rect(0, 0, W, H - 16, 'rgba(0,0,0,.28)');
  const cols = Math.min(4, items.length); const rows = Math.ceil(items.length / cols);
  const w = W - 40; const cw0 = w / cols;
  const y = Math.min(y0, H - 16 - rows * 76 - 20);
  c.rect(20, y, w, rows * 76 + 8, '#2E3440', 14);
  items.forEach((it, i) => {
    const [label, ic] = Array.isArray(it) ? it : [it, 'dots'];
    const x = 20 + (i % cols) * cw0 + cw0 / 2; const yy = y + 10 + Math.floor(i / cols) * 76;
    c.add(I[ic](x, yy + 22, '#fff'));
    c.text(x, yy + 54, label, { size: 12, fill: '#fff', anchor: 'middle', max: 11 });
    c.reg(label, x - cw0 / 2 + 2, yy, cw0 - 4, 70);
  });
}

/** red ring around the target */
function ring(t) {
  const pad = 5;
  return `<rect x="${t.x - pad}" y="${t.y - pad}" width="${t.w + pad * 2}" height="${t.h + pad * 2}" rx="12" fill="none" stroke="${C.ring}" stroke-width="4.5" class="target-ring"/>`;
}

export function renderMessenger(spec, target) {
  const c = canvas();
  const fn = S[spec?.v] ?? S.info;
  fn(c, spec ?? {});
  const { body, targets } = c.out();
  const t = target ? targets[target] : null;
  const inner = `${body}${t ? ring(t) : ''}`;
  const g = RTL ? `<g transform="matrix(-1 0 0 1 ${W} 0)">${inner}</g>` : inner;
  const svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" font-family="Roboto, 'Noto Sans', 'Noto Sans JP', 'Noto Sans TC', 'Noto Sans SC', 'Noto Sans Thai', system-ui, sans-serif" style="direction:ltr"><rect x="0" y="0" width="${W}" height="${H}" rx="22" fill="#fff"/><g style="clip-path: inset(0 round 22px)">${g}</g></svg>`;
  return { svg, width: W, height: H, targets, target: t };
}
/** all target names a screen offers (for checks) */
export const msgTargetsOf = (spec) => Object.keys(renderMessenger(spec).targets);
