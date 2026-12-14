// DigiStep365 YouTube lesson screens — reconstructions drawn in code (SVG), for teaching only.
// - Layout follows the YouTube app on Android (Galaxy) and iPhone: bottom tabs Home · Shorts · Create (+) · Subscriptions · You,
//   search at the top right, player with settings (gear) and captions (CC), Like/Share/Save actions, bottom sheets, Settings lists.
// - No YouTube or Google logos are drawn: the app name is plain text. Fictional channels, videos, names and numbers only.
// - Every screen carries a small “example screen for learning” strip so it is never mistaken for the real app or a real sign-in page.
// - Every visible word goes through tr() so each language draws its own words (setYtTranslator). Target names stay English.
// renderYouTube(spec, target) → { svg, width, height, targets, target }
const W = 360;
const H = 640;
const C = {
  ink: '#0F0F0F', sub: '#606060', line: '#E5E5E5', bg: '#FFFFFF', chip: '#F2F2F2', red: '#FF0033', dim: 'rgba(0,0,0,.45)',
  blue: '#065FD4', ring: '#E8112D', dark: '#0F0F0F', darkSub: '#AAAAAA', green: '#1E8E3E',
};
const THUMB = ['#F6B26B', '#93C47D', '#76A5AF', '#8E7CC3', '#E06666', '#6FA8DC', '#C27BA0', '#E5B94E'];

let TR = (s) => s;
let TARGET = null; // the target of the step being drawn
let RTL = false;
/** Translate drawn words. dir 'rtl' mirrors the layout (Arabic). */
export function setYtTranslator(fn, { dir = 'ltr' } = {}) { TR = fn ?? ((s) => s); RTL = dir === 'rtl'; }
const tr = (s) => TR(String(s ?? ''));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Width in “Latin letters”: CJK and Hangul count double, Thai combining marks count zero
const cw = (ch) => (/[ัิ-ฺ็-๎]/.test(ch) ? 0 : /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(ch) ? 2 : 1);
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
    /** an overlay covers the screen: what is underneath can no longer be tapped */
    clear() { for (const k of Object.keys(targets)) delete targets[k]; },
    rect(x, y, w, h, fill, r = 0, extra = '') { parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`); },
    circle(x, y, r, fill, extra = '') { parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`); },
    /** text: s is translated unless raw. max = width budget in Latin letters (cut with …) */
    text(x, y, s, { size = 14, fill = C.ink, weight = 500, anchor = 'start', raw = false, max = 0 } = {}) {
      let t = raw ? String(s) : tr(s);
      if (max) t = fitT(t, max);
      const a = RTL ? ({ start: 'end', end: 'start' }[anchor] ?? anchor) : anchor;
      const flip = RTL ? ` transform="matrix(-1 0 0 1 ${2 * x} 0)"` : '';
      parts.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${a}"${flip}>${esc(t)}</text>`);
    },
    /** wrapped text; returns the y after the last line */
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

/* ---------- icons (simple line drawings, 24-unit style) ---------- */
const st = (f, w = 2) => `stroke="${f}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
const I = {
  search: (x, y, f = C.ink) => `<g ${st(f, 2.2)}><circle cx="${x - 2}" cy="${y - 2}" r="7"/><line x1="${x + 3}" y1="${y + 3}" x2="${x + 8}" y2="${y + 8}"/></g>`,
  bell: (x, y, f = C.ink) => `<g ${st(f)}><path d="M${x - 7} ${y + 5} h14 l-2 -3 v-5 a5 5 0 0 0 -10 0 v5z"/><path d="M${x - 2} ${y + 8} a2 2 0 0 0 4 0"/></g>`,
  cast: (x, y, f = C.ink) => `<g ${st(f)}><path d="M${x - 9} ${y - 3} v-4 h18 v14 h-6"/><path d="M${x - 9} ${y + 1} a6 6 0 0 1 6 6"/><path d="M${x - 9} ${y + 4} a3 3 0 0 1 3 3"/></g>`,
  mic: (x, y, f = C.ink) => `<g ${st(f)}><rect x="${x - 3.5}" y="${y - 9}" width="7" height="11" rx="3.5"/><path d="M${x - 7} ${y - 1} a7 7 0 0 0 14 0"/><line x1="${x}" y1="${y + 6}" x2="${x}" y2="${y + 9}"/></g>`,
  back: (x, y, f = C.ink) => `<g ${st(f, 2.2)}><line x1="${x - 8}" y1="${y}" x2="${x + 8}" y2="${y}"/><polyline points="${x - 1},${y - 7} ${x - 8},${y} ${x - 1},${y + 7}"/></g>`,
  close: (x, y, f = C.ink) => `<g ${st(f, 2.2)}><line x1="${x - 7}" y1="${y - 7}" x2="${x + 7}" y2="${y + 7}"/><line x1="${x + 7}" y1="${y - 7}" x2="${x - 7}" y2="${y + 7}"/></g>`,
  dots: (x, y, f = C.ink) => `<g fill="${f}"><circle cx="${x}" cy="${y - 6}" r="1.9"/><circle cx="${x}" cy="${y}" r="1.9"/><circle cx="${x}" cy="${y + 6}" r="1.9"/></g>`,
  tune: (x, y, f = C.ink) => `<g ${st(f)}><line x1="${x - 8}" y1="${y - 5}" x2="${x + 8}" y2="${y - 5}"/><line x1="${x - 8}" y1="${y + 5}" x2="${x + 8}" y2="${y + 5}"/><circle cx="${x + 3}" cy="${y - 5}" r="2.4" fill="#fff"/><circle cx="${x - 3}" cy="${y + 5}" r="2.4" fill="#fff"/></g>`,
  home: (x, y, f = C.ink, on = false) => `<path d="M${x - 9} ${y} l9 -8 l9 8 v9 h-6 v-6 h-6 v6 h-6z" ${on ? `fill="${f}"` : st(f)}/>`,
  shorts: (x, y, f = C.ink, on = false) => `<g><rect x="${x - 7}" y="${y - 10}" width="14" height="20" rx="5" ${on ? `fill="${f}"` : st(f)}/><path d="M${x - 2} ${y - 4} l6 4 l-6 4z" fill="${on ? '#fff' : f}"/></g>`,
  plus: (x, y, f = C.ink) => `<g><circle cx="${x}" cy="${y}" r="13" ${st(f, 1.8)}/><line x1="${x - 6}" y1="${y}" x2="${x + 6}" y2="${y}" ${st(f, 2.2)}/><line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y + 6}" ${st(f, 2.2)}/></g>`,
  subs: (x, y, f = C.ink, on = false) => `<g><rect x="${x - 9}" y="${y - 5}" width="18" height="13" rx="2" ${on ? `fill="${f}"` : st(f)}/><line x1="${x - 7}" y1="${y - 8}" x2="${x + 7}" y2="${y - 8}" ${st(f)}/><path d="M${x - 2} ${y - 2} l5 3 l-5 3z" fill="${on ? '#fff' : f}"/></g>`,
  you: (x, y, f = C.ink) => `<g ${st(f)}><circle cx="${x}" cy="${y - 4}" r="4.5"/><path d="M${x - 8} ${y + 9} a8 7 0 0 1 16 0"/></g>`,
  play: (x, y, f = '#fff', s = 1) => `<path d="M${x - 7 * s} ${y - 10 * s} l${18 * s} ${10 * s} l${-18 * s} ${10 * s}z" fill="${f}"/>`,
  pause: (x, y, f = '#fff') => `<g fill="${f}"><rect x="${x - 9}" y="${y - 11}" width="6" height="22" rx="1"/><rect x="${x + 3}" y="${y - 11}" width="6" height="22" rx="1"/></g>`,
  prev: (x, y, f = '#fff') => `<g fill="${f}"><rect x="${x - 9}" y="${y - 8}" width="3" height="16"/><path d="M${x + 8} ${y - 8} v16 l-12 -8z"/></g>`,
  next: (x, y, f = '#fff') => `<g fill="${f}"><rect x="${x + 6}" y="${y - 8}" width="3" height="16"/><path d="M${x - 8} ${y - 8} v16 l12 -8z"/></g>`,
  gear: (x, y, f = '#fff') => `<g ${st(f, 2)}><circle cx="${x}" cy="${y}" r="3.2"/><path d="M${x} ${y - 9} v3 M${x} ${y + 6} v3 M${x - 9} ${y} h3 M${x + 6} ${y} h3 M${x - 6.4} ${y - 6.4} l2.1 2.1 M${x + 4.3} ${y + 4.3} l2.1 2.1 M${x - 6.4} ${y + 6.4} l2.1 -2.1 M${x + 4.3} ${y - 4.3} l2.1 -2.1"/><circle cx="${x}" cy="${y}" r="6.2"/></g>`,
  cc: (x, y, f = '#fff') => `<g><rect x="${x - 10}" y="${y - 7}" width="20" height="14" rx="2.5" ${st(f, 1.8)}/><text x="${x}" y="${y + 3.6}" font-size="9" font-weight="800" fill="${f}" text-anchor="middle">CC</text></g>`,
  full: (x, y, f = '#fff') => `<g ${st(f, 2)}><path d="M${x - 8} ${y - 3} v-5 h5 M${x + 3} ${y - 8} h5 v5 M${x + 8} ${y + 3} v5 h-5 M${x - 3} ${y + 8} h-5 v-5"/></g>`,
  like: (x, y, f = C.ink) => `<path d="M${x - 8} ${y - 1} h4 v9 h-4z M${x - 4} ${y - 1} l4 -8 a2 2 0 0 1 3 2 l-1 5 h5 a2 2 0 0 1 2 2 l-2 7 a2 2 0 0 1 -2 1 h-9" ${st(f, 1.8)}/>`,
  dislike: (x, y, f = C.ink) => `<g transform="rotate(180 ${x} ${y})"><path d="M${x - 8} ${y - 1} h4 v9 h-4z M${x - 4} ${y - 1} l4 -8 a2 2 0 0 1 3 2 l-1 5 h5 a2 2 0 0 1 2 2 l-2 7 a2 2 0 0 1 -2 1 h-9" ${st(f, 1.8)}/></g>`,
  share: (x, y, f = C.ink) => `<path d="M${x + 1} ${y - 8} l8 7 l-8 7 v-4 c-6 0 -9 2 -11 5 c1 -6 4 -10 11 -11z" ${st(f, 1.8)}/>`,
  save: (x, y, f = C.ink) => `<g ${st(f, 1.9)}><line x1="${x - 8}" y1="${y - 6}" x2="${x + 4}" y2="${y - 6}"/><line x1="${x - 8}" y1="${y - 1}" x2="${x + 4}" y2="${y - 1}"/><line x1="${x - 8}" y1="${y + 4}" x2="${x}" y2="${y + 4}"/><line x1="${x + 6}" y1="${y + 1}" x2="${x + 6}" y2="${y + 9}"/><line x1="${x + 2}" y1="${y + 5}" x2="${x + 10}" y2="${y + 5}"/></g>`,
  download: (x, y, f = C.ink) => `<g ${st(f, 1.9)}><line x1="${x}" y1="${y - 8}" x2="${x}" y2="${y + 3}"/><polyline points="${x - 5},${y - 2} ${x},${y + 3} ${x + 5},${y - 2}"/><line x1="${x - 8}" y1="${y + 8}" x2="${x + 8}" y2="${y + 8}"/></g>`,
  comment: (x, y, f = C.ink) => `<path d="M${x - 9} ${y - 7} h18 v12 h-11 l-5 4 v-4 h-2z" ${st(f, 1.9)}/>`,
  remix: (x, y, f = C.ink) => `<g ${st(f, 1.9)}><circle cx="${x - 4}" cy="${y}" r="5"/><circle cx="${x + 4}" cy="${y}" r="5"/></g>`,
  clock: (x, y, f = C.sub) => `<g ${st(f, 1.8)}><circle cx="${x}" cy="${y}" r="7"/><polyline points="${x},${y - 4} ${x},${y} ${x + 3},${y + 2}"/></g>`,
  arrowUL: (x, y, f = C.sub) => `<g ${st(f, 1.8)}><line x1="${x + 5}" y1="${y + 5}" x2="${x - 5}" y2="${y - 5}"/><polyline points="${x - 5},${y + 1} ${x - 5},${y - 5} ${x + 1},${y - 5}"/></g>`,
  chev: (x, y, f = C.sub) => `<polyline points="${x - 3},${y - 6} ${x + 3},${y} ${x - 3},${y + 6}" ${st(f, 2)}/>`,
  check: (x, y, f = '#fff') => `<polyline points="${x - 5},${y} ${x - 1},${y + 4} ${x + 6},${y - 4}" ${st(f, 2.4)}/>`,
  lock: (x, y, f = C.ink) => `<g ${st(f, 1.9)}><rect x="${x - 7}" y="${y - 2}" width="14" height="11" rx="2"/><path d="M${x - 4} ${y - 2} v-3 a4 4 0 0 1 8 0 v3"/></g>`,
  globe: (x, y, f = C.ink) => `<g ${st(f, 1.7)}><circle cx="${x}" cy="${y}" r="8"/><ellipse cx="${x}" cy="${y}" rx="3.5" ry="8"/><line x1="${x - 8}" y1="${y}" x2="${x + 8}" y2="${y}"/></g>`,
  flag: (x, y, f = C.ink) => `<g ${st(f, 1.8)}><line x1="${x - 6}" y1="${y - 8}" x2="${x - 6}" y2="${y + 9}"/><path d="M${x - 6} ${y - 8} h12 l-3 4 l3 4 h-12"/></g>`,
  tv: (x, y, f = C.ink) => `<g ${st(f, 1.8)}><rect x="${x - 10}" y="${y - 7}" width="20" height="13" rx="2"/><line x1="${x - 5}" y1="${y + 9}" x2="${x + 5}" y2="${y + 9}"/></g>`,
  camera: (x, y, f = '#fff') => `<g ${st(f, 1.9)}><rect x="${x - 10}" y="${y - 6}" width="20" height="14" rx="3"/><circle cx="${x}" cy="${y + 1}" r="4"/><path d="M${x - 4} ${y - 6} l2 -3 h4 l2 3"/></g>`,
  music: (x, y, f = '#fff') => `<g ${st(f, 1.9)}><path d="M${x - 2} ${y + 6} v-13 l9 -2 v12"/><circle cx="${x - 5}" cy="${y + 6}" r="3"/><circle cx="${x + 4}" cy="${y + 4}" r="3"/></g>`,
  text: (x, y, f = '#fff') => `<text x="${x}" y="${y + 6}" font-size="17" font-weight="800" fill="${f}" text-anchor="middle">Aa</text>`,
  flip: (x, y, f = '#fff') => `<g ${st(f, 1.9)}><path d="M${x - 8} ${y - 2} a8 8 0 0 1 14 -4 l2 -3 v6 h-6"/><path d="M${x + 8} ${y + 2} a8 8 0 0 1 -14 4 l-2 3 v-6 h6"/></g>`,
  timer: (x, y, f = '#fff') => `<g ${st(f, 1.9)}><circle cx="${x}" cy="${y + 1}" r="8"/><polyline points="${x},${y - 3} ${x},${y + 1}"/><line x1="${x - 3}" y1="${y - 10}" x2="${x + 3}" y2="${y - 10}"/></g>`,
  cut: (x, y, f = '#fff') => `<g ${st(f, 1.8)}><rect x="${x - 10}" y="${y - 6}" width="20" height="12" rx="2"/><line x1="${x - 3}" y1="${y - 6}" x2="${x - 3}" y2="${y + 6}"/><line x1="${x + 4}" y1="${y - 6}" x2="${x + 4}" y2="${y + 6}"/></g>`,
  user: (x, y, f = C.sub) => `<g ${st(f, 1.8)}><circle cx="${x}" cy="${y - 3}" r="4"/><path d="M${x - 7} ${y + 8} a7 6 0 0 1 14 0"/></g>`,
  history: (x, y, f = C.ink) => `<g ${st(f, 1.8)}><path d="M${x - 8} ${y} a8 8 0 1 0 2.4 -5.7"/><polyline points="${x - 8},${y - 7} ${x - 7},${y - 2} ${x - 2},${y - 3}"/><polyline points="${x},${y - 4} ${x},${y} ${x + 3},${y + 2}"/></g>`,
  list: (x, y, f = C.ink) => `<g ${st(f, 1.9)}><line x1="${x - 8}" y1="${y - 5}" x2="${x + 8}" y2="${y - 5}"/><line x1="${x - 8}" y1="${y}" x2="${x + 8}" y2="${y}"/><line x1="${x - 8}" y1="${y + 5}" x2="${x + 2}" y2="${y + 5}"/></g>`,
  vid: (x, y, f = C.ink) => `<g><rect x="${x - 9}" y="${y - 7}" width="18" height="14" rx="3" ${st(f, 1.8)}/><path d="M${x - 2} ${y - 3} l5 3 l-5 3z" fill="${f}"/></g>`,
  stats: (x, y, f = C.ink) => `<g ${st(f, 1.9)}><line x1="${x - 7}" y1="${y + 7}" x2="${x - 7}" y2="${y}"/><line x1="${x}" y1="${y + 7}" x2="${x}" y2="${y - 7}"/><line x1="${x + 7}" y1="${y + 7}" x2="${x + 7}" y2="${y - 3}"/></g>`,
  dollar: (x, y, f = C.ink) => `<g ${st(f, 1.8)}><circle cx="${x}" cy="${y}" r="8"/><path d="M${x + 3} ${y - 3} a3 2.5 0 0 0 -3 -2 a3 2.5 0 0 0 0 5 a3 2.5 0 0 1 0 5 a3 2.5 0 0 1 -3 -2 M${x} ${y - 7} v14"/></g>`,
};

/* ---------- shared pieces ---------- */
function status(c, dark = false) {
  const f = dark ? '#fff' : C.ink;
  c.rect(0, 0, W, 24, dark ? '#000' : C.bg);
  c.text(16, 17, '9:41', { size: 12, fill: f, weight: 700, raw: true });
  c.add(`<g fill="${f}"><rect x="${W - 46}" y="9" width="3" height="7" rx="1"/><rect x="${W - 41}" y="7" width="3" height="9" rx="1"/><rect x="${W - 36}" y="5" width="3" height="11" rx="1"/><rect x="${W - 28}" y="6" width="16" height="9" rx="2.5" fill="none" stroke="${f}" stroke-width="1.4"/><rect x="${W - 26.5}" y="7.5" width="11" height="6" rx="1"/></g>`);
}
/** the “example screen” strip at the very bottom of every screen */
function example(c, dark = false) {
  c.rect(0, H - 16, W, 16, dark ? '#202020' : '#ECEFF3');
  c.text(W / 2, H - 4.5, 'Example screen for learning', { size: 10, fill: dark ? '#C8C8C8' : '#4A5568', weight: 600, anchor: 'middle' });
}
const NAV = [['Home', 'home'], ['Shorts', 'shorts'], ['Create', 'plus'], ['Subscriptions', 'subs'], ['You', 'you']];
function bottomNav(c, active = 'Home', dark = false) {
  const y = H - 16 - 54;
  c.rect(0, y, W, 54, dark ? C.dark : C.bg);
  if (!dark) c.rect(0, y, W, 1, C.line);
  NAV.forEach(([label, ic], i) => {
    const x = 36 + i * 72; const on = label === active; const f = dark ? '#fff' : C.ink;
    c.add(ic === 'plus' ? I.plus(x, y + 22, f) : I[ic](x, y + 20, f, on));
    if (ic !== 'plus') c.text(x, y + 44, label, { size: 10, fill: f, weight: on ? 700 : 500, anchor: 'middle', max: 13 });
    c.reg(label === 'Create' ? 'Create' : `${label} tab`, x - 30, y + 2, 60, 50);
    if (label === 'Create') c.reg('Create button', x - 18, y + 6, 36, 34);
  });
}
function topBar(c, { title, back = false, icons = ['cast', 'bell', 'search'], dark = false } = {}) {
  const f = dark ? '#fff' : C.ink;
  c.rect(0, 24, W, 48, dark ? C.dark : C.bg);
  if (back) { c.add(I.back(22, 48, f)); c.reg('Back', 4, 30, 40, 36); }
  if (title === undefined) {
    // app name as plain text (no logo)
    c.text(16, 55, 'YouTube', { size: 20, fill: f, weight: 800, raw: true });
  } else if (title) c.text(back ? 48 : 16, 54, title, { size: 18, fill: f, weight: 700, max: 26 });
  const names = { cast: 'Cast', bell: 'Notifications', search: 'Search', dots: 'More', gear: 'Settings', tune: 'Search filters' };
  [...icons].reverse().forEach((ic, i) => {
    const x = W - 22 - i * 40;
    c.add(ic === 'gear' ? I.gear(x, 48, f) : I[ic](x, 48, f));
    c.reg(names[ic], x - 18, 30, 36, 36);
  });
}
/* ---------- pictures inside the screens: simple drawn scenes instead of flat colour blocks ---------- */
// Each scene is drawn on a 160×90 board and scaled to the box (no photos of real people or real videos).
const SCENES = [
  // 0 kimchi stew on a stove
  `<rect width="160" height="90" fill="#F3D9B1"/><rect y="62" width="160" height="28" fill="#8B5A3C"/><rect x="20" y="8" width="44" height="30" rx="3" fill="#FFF4E0" opacity=".7"/><path d="M52 44 h56 l-4 26 a8 8 0 0 1 -8 6 h-32 a8 8 0 0 1 -8 -6z" fill="#C0392B"/><rect x="46" y="40" width="68" height="7" rx="3" fill="#A93226"/><ellipse cx="80" cy="44" rx="30" ry="4" fill="#E67E22"/><circle cx="70" cy="43" r="3" fill="#F5F5DC"/><circle cx="88" cy="44" r="2.5" fill="#2E7D32"/><path d="M66 34 q-4 -8 2 -14 M80 32 q-4 -9 2 -16 M94 34 q-4 -8 2 -14" stroke="#fff" stroke-width="2.5" fill="none" opacity=".85" stroke-linecap="round"/>`,
  // 1 morning walk in the park
  `<rect width="160" height="90" fill="#BFE3F5"/><circle cx="132" cy="18" r="9" fill="#FFE08A"/><path d="M0 52 q40 -16 80 0 t80 0 v38 h-160z" fill="#7CB342"/><path d="M0 64 q50 -10 160 4 v22 h-160z" fill="#689F38"/><path d="M62 90 q10 -22 26 -40 l6 0 q-10 20 -8 40z" fill="#E0C9A6"/><circle cx="26" cy="40" r="12" fill="#2E7D32"/><rect x="24" y="46" width="4" height="14" fill="#5D4037"/><circle cx="128" cy="44" r="10" fill="#388E3C"/><rect x="126" y="50" width="4" height="12" fill="#5D4037"/>`,
  // 2 tomato plant harvest
  `<rect width="160" height="90" fill="#DCEFD8"/><rect y="70" width="160" height="20" fill="#795548"/><path d="M80 72 v-56 M80 50 q-20 -6 -28 -18 M80 40 q18 -6 26 -16 M80 60 q16 -2 24 -10" stroke="#388E3C" stroke-width="3" fill="none"/><ellipse cx="62" cy="34" rx="10" ry="5" fill="#43A047"/><ellipse cx="100" cy="28" rx="10" ry="5" fill="#43A047"/><circle cx="56" cy="42" r="6" fill="#E53935"/><circle cx="66" cy="46" r="5" fill="#EF5350"/><circle cx="104" cy="36" r="6" fill="#E53935"/><circle cx="100" cy="56" r="5" fill="#F4511E"/><rect x="110" y="60" width="30" height="12" rx="3" fill="#A1887F"/><circle cx="118" cy="60" r="4" fill="#E53935"/><circle cx="127" cy="59" r="4" fill="#E53935"/>`,
  // 3 balcony garden
  `<rect width="160" height="90" fill="#FBE9D0"/><rect x="0" y="0" width="160" height="40" fill="#CFE8F7"/><rect y="40" width="160" height="4" fill="#9E9E9E"/><path d="M0 56 h160" stroke="#616161" stroke-width="3"/><path d="M12 56 v34 M36 56 v34 M60 56 v34 M84 56 v34 M108 56 v34 M132 56 v34 M156 56 v34" stroke="#757575" stroke-width="2"/><rect x="22" y="44" width="22" height="16" fill="#D84315"/><circle cx="33" cy="38" r="9" fill="#43A047"/><rect x="70" y="46" width="20" height="14" fill="#BF360C"/><circle cx="80" cy="38" r="10" fill="#2E7D32"/><circle cx="76" cy="36" r="3" fill="#E53935"/><rect x="116" y="44" width="22" height="16" fill="#D84315"/><path d="M127 44 l-8 -14 M127 44 l0 -16 M127 44 l8 -14" stroke="#388E3C" stroke-width="3"/>`,
  // 4 singer on a stage
  `<rect width="160" height="90" fill="#3A2A6B"/><path d="M50 0 l-30 90 h40z M110 0 l30 90 h-40z" fill="#FFF59D" opacity=".18"/><circle cx="80" cy="34" r="10" fill="#F2C29B"/><path d="M70 30 q10 -16 20 0 v-4 q-10 -10 -20 0z" fill="#4E342E"/><path d="M64 74 q4 -26 16 -28 q12 2 16 28z" fill="#E91E63"/><rect x="92" y="38" width="3" height="40" fill="#BDBDBD"/><circle cx="93.5" cy="37" r="4" fill="#424242"/><path d="M28 30 v12 a4 4 0 1 1 -3 -4 v-10 l8 -2 v12 a4 4 0 1 1 -3 -4 v-8z" fill="#FFF"/><path d="M128 20 v12 a4 4 0 1 1 -3 -4 v-10 l8 -2 v12 a4 4 0 1 1 -3 -4 v-8z" fill="#FFF" opacity=".8"/>`,
  // 5 morning stretching
  `<rect width="160" height="90" fill="#E3F2FD"/><rect y="70" width="160" height="20" fill="#90CAF9"/><circle cx="80" cy="22" r="7" fill="#F2C29B"/><path d="M80 30 v24 M80 54 l-12 16 M80 54 l12 16 M80 34 l-18 -16 M80 34 l18 -16" stroke="#1565C0" stroke-width="5" stroke-linecap="round"/><rect x="40" y="70" width="80" height="4" rx="2" fill="#7E57C2"/>`,
  // 6 soft tofu soup bowl
  `<rect width="160" height="90" fill="#FFF3E0"/><ellipse cx="80" cy="74" rx="56" ry="8" fill="#D7CCC8"/><path d="M34 46 h92 a46 30 0 0 1 -92 0z" fill="#37474F"/><ellipse cx="80" cy="46" rx="46" ry="9" fill="#E64A19"/><rect x="62" y="42" width="12" height="7" fill="#FFFDE7"/><rect x="82" y="44" width="10" height="6" fill="#FFFDE7"/><circle cx="96" cy="45" r="3" fill="#FFEB3B"/>`,
  // 7 hills at sunset (banner)
  `<rect width="160" height="90" fill="#FFCC80"/><circle cx="110" cy="44" r="14" fill="#FFF3E0"/><path d="M0 60 l30 -22 l26 18 l30 -26 l34 28 l40 -16 v48 h-160z" fill="#8D6E63"/><path d="M0 74 q60 -14 160 0 v16 h-160z" fill="#6D4C41"/>`,
];
const sceneFor = (title = '', i = 0) => (/kimchi|김치/i.test(title) ? 0 : /walk|산책/i.test(title) ? 1 : /tomato|harvest/i.test(title) ? 2 : /balcony|garden/i.test(title) ? 3 : /song|rain|playlist|hits|audio/i.test(title) ? 4 : /stretch/i.test(title) ? 5 : /tofu/i.test(title) ? 6 : i % SCENES.length);
let SID = 0;
/** a scene scaled into a box with rounded corners */
function scene(c, x, y, w, h, k, r = 10, extra = '') {
  const id = `ytc${SID++}`;
  c.add(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#${id})" ${extra}><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice">${SCENES[k % SCENES.length]}</svg></g>`);
}
/** round profile picture: a simple head-and-shoulders drawing (no real faces) */
const AV = ['#7E57C2', '#26A69A', '#EF6C00', '#5C6BC0', '#EC407A', '#8D6E63', '#29B6F6', '#9CCC65'];
function avatar(c, x, y, r, i = 0, extra = '') {
  const f = AV[i % AV.length]; const id = `yta${SID++}`;
  c.add(`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id})"><circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><circle cx="${x}" cy="${y - r * 0.18}" r="${r * 0.38}" fill="#FCE3CF"/><ellipse cx="${x}" cy="${y + r * 0.85}" rx="${r * 0.72}" ry="${r * 0.55}" fill="#FCE3CF"/></g><circle cx="${x}" cy="${y}" r="${r}" fill="none" ${extra || 'stroke="rgba(0,0,0,.08)" stroke-width="1"'}/>`);
}
function thumb(c, x, y, w, h, i, dur = '', title = '') {
  scene(c, x, y, w, h, sceneFor(title, i));
  if (dur) { c.rect(x + w - 40, y + h - 22, 34, 16, 'rgba(0,0,0,.75)', 4); c.text(x + w - 23, y + h - 10, dur, { size: 10, fill: '#fff', weight: 700, anchor: 'middle', raw: true }); }
}
function videoCard(c, y, v, i) {
  thumb(c, 12, y, W - 24, 150, i, v.dur ?? '8:24', v.title);
  avatar(c, 30, y + 176, 14, sceneFor(v.title, i) + 1);
  c.text(54, y + 172, v.title, { size: 14, weight: 600, max: 36 });
  c.text(54, y + 191, v.meta ?? 'Garden Diary · 12K views · 2 days ago', { size: 11.5, fill: C.sub, max: 42 });
  c.add(I.dots(W - 20, y + 178, C.sub));
  c.reg(v.title, 12, y, W - 24, 200);
  c.reg(`More on ${v.title}`, W - 34, y + 162, 30, 32);
  return y + 210;
}
const DEFAULT_VIDEOS = [{ title: 'Easy kimchi stew at home', meta: 'Mom’s Kitchen · 25K views · 3 days ago', dur: '12:05' }, { title: 'Morning walk in the park', meta: 'Nature Walks · 8K views · 1 week ago', dur: '6:40' }];
function chips(c, y, list = ['All', 'Music', 'News', 'Cooking', 'Live'], on = 'All') {
  let x = 12;
  for (const label of list) {
    const t = tr(label); const w = Math.max(44, width(t) * 7.4 + 22);
    const active = label === on;
    c.rect(x, y, w, 30, active ? C.ink : C.chip, 8);
    c.text(x + w / 2, y + 20, label, { size: 12.5, fill: active ? '#fff' : C.ink, weight: 600, anchor: 'middle' });
    c.reg(`${label} chip`, x, y, w, 30);
    x += w + 8; if (x > W) break;
  }
}
function dimmed(c, dark = false) { c.clear(); c.rect(0, 0, W, H - 16, dark ? 'rgba(0,0,0,.6)' : C.dim); }
/** bottom sheet: rows [{ label, value, icon, checked }] */
function sheet(c, { title, rows, dark = false, note }) {
  const rowH = 52; const head = title ? 50 : 18; const foot = note ? 40 : 10;
  const h = head + rows.length * rowH + foot;
  const y = H - 16 - h;
  const bg = dark ? '#212121' : '#fff'; const f = dark ? '#fff' : C.ink;
  c.rect(0, y, W, h + 16, bg, 16);
  c.rect(W / 2 - 18, y + 8, 36, 4, dark ? '#555' : '#C4C4C4', 2);
  if (title) c.text(20, y + 38, title, { size: 16, fill: f, weight: 700, max: 40 });
  rows.forEach((r, i) => {
    const ry = y + head + i * rowH;
    let tx = 20;
    if (r.icon && I[r.icon]) { c.add(I[r.icon](32, ry + 26, f)); tx = 60; }
    if (r.checkbox !== undefined) {
      c.rect(W - 46, ry + 15, 22, 22, r.checkbox ? C.blue : 'none', 4, r.checkbox ? '' : `stroke="${C.sub}" stroke-width="2"`);
      if (r.checkbox) c.add(I.check(W - 35, ry + 26));
    }
    c.text(tx, ry + 31, r.label, { size: 15, fill: f, weight: 500, max: r.value ? 22 : 34 });
    if (r.value) c.text(W - 20, ry + 31, r.value, { size: 13, fill: dark ? C.darkSub : C.sub, anchor: 'end', max: 18 });
    c.reg(r.label, 0, ry, W, rowH);
  });
  if (note) c.para(20, y + head + rows.length * rowH + 22, note, { size: 11.5, fill: dark ? C.darkSub : C.sub, max: 52, lines: 2 });
}

/* ---------- screens ---------- */
const S = {
  /** phone home screen with app icons. os: 'android' | 'ios' */
  phone(c, s) {
    c.rect(0, 0, W, H, '#5B7FB8');
    c.add(`<defs><linearGradient id="ytwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6C8FCB"/><stop offset="1" stop-color="#3F5E96"/></linearGradient></defs><rect x="0" y="0" width="${W}" height="${H}" fill="url(#ytwall)"/>`);
    c.text(16, 17, '9:41', { size: 12, fill: '#fff', weight: 700, raw: true });
    const apps = s.apps ?? (s.os === 'ios' ? ['App Store', 'YouTube', 'Camera', 'Photos', 'Settings', 'Messages', 'Phone', 'Safari'] : ['Play Store', 'YouTube', 'Camera', 'Gallery', 'Settings', 'Messages', 'Phone', 'Chrome']);
    const col = ['#2E7D32', '#E53935', '#424242', '#FB8C00', '#607D8B', '#43A047', '#1E88E5', '#00ACC1'];
    apps.forEach((a, i) => {
      const x = 30 + (i % 4) * 82; const y = 110 + Math.floor(i / 4) * 100;
      c.rect(x, y, 56, 56, a === 'YouTube' ? '#FFFFFF' : col[i % col.length], 14);
      if (a === 'YouTube') c.add(`<rect x="${x + 14}" y="${y + 16}" width="28" height="24" rx="6" fill="none" stroke="#282828" stroke-width="2.5"/><path d="M${x + 24} ${y + 22} l10 6 l-10 6z" fill="#282828"/>`);
      c.text(x + 28, y + 76, a, { size: 11.5, fill: '#fff', weight: 600, anchor: 'middle', max: 12 });
      c.reg(a, x - 6, y - 4, 68, 88);
    });
    example(c, true);
  },
  /** app store page: os, button ('Install'|'Open'|'Update'|'Get'), installing */
  store(c, s) {
    status(c);
    const ios = s.os === 'ios';
    topBar(c, { title: ios ? 'App Store' : 'Google Play', back: true, icons: ['search'] });
    c.rect(20, 92, 72, 72, '#fff', 16, `stroke="${C.line}" stroke-width="1.5"`);
    c.add(`<rect x="36" y="110" width="40" height="32" rx="8" fill="none" stroke="#282828" stroke-width="3"/><path d="M50 118 l13 8 l-13 8z" fill="#282828"/>`);
    c.text(108, 118, 'YouTube', { size: 20, weight: 700, raw: true });
    c.text(108, 140, 'Google LLC', { size: 13, fill: C.green, weight: 600, raw: true });
    c.reg('Developer name', 104, 126, 120, 22);
    c.text(108, 160, ios ? 'Photo & Video' : 'Contains ads', { size: 11.5, fill: C.sub });
    const label = s.button ?? (ios ? 'Get' : 'Install');
    if (s.installing) {
      c.rect(20, 192, W - 40, 6, C.line, 3); c.rect(20, 192, (W - 40) * 0.45, 6, C.green, 3);
      c.text(20, 222, 'Installing…', { size: 13, fill: C.sub });
    } else {
      c.rect(20, 184, W - 40, 44, ios ? C.blue : '#0B8043', 22);
      c.text(W / 2, 211, label, { size: 15, fill: '#fff', weight: 700, anchor: 'middle' });
      c.reg(label, 20, 184, W - 40, 44);
    }
    c.rect(20, 252, W - 40, 220, '#F1F3F4', 12);
    c.para(36, 282, ios ? 'Get the official YouTube app on iPhone and iPad. See what the world is watching.' : 'Get the official YouTube app on Android phones and tablets. See what the world is watching.', { size: 13, fill: C.sub, max: 44 });
    example(c);
  },
  /** home feed. tab: active bottom tab, chips, videos, menu (three-dot menu rows), banner */
  home(c, s) {
    status(c);
    topBar(c, {});
    chips(c, 78, s.chips, s.chipOn);
    let y = 120;
    (s.videos ?? DEFAULT_VIDEOS).slice(0, 2).forEach((v, i) => { y = videoCard(c, y, v, i); });
    bottomNav(c, s.tab ?? 'Home');
    if (s.menu) { dimmed(c); sheet(c, { rows: s.menu.map((label) => (typeof label === 'string' ? { label } : label)) }); }
    example(c);
  },
  /** search: query, suggest (rows; history rows get a clock), results (videos), filterSheet */
  search(c, s) {
    status(c);
    c.rect(0, 24, W, 52, C.bg);
    c.add(I.back(22, 50)); c.reg('Back', 4, 30, 40, 40);
    c.rect(46, 32, 230, 36, C.chip, 18);
    const q = s.query ?? '';
    if (q) c.text(62, 55, q, { size: 14, weight: 500, max: 26 }); else c.text(62, 55, 'Search YouTube', { size: 14, fill: C.sub, max: 26 });
    c.reg('Search box', 46, 32, 230, 36);
    c.circle(302, 50, 18, C.chip); c.add(I.mic(302, 50)); c.reg('Voice search', 284, 32, 36, 36);
    if (s.results) { c.add(I.tune(338, 50)); c.reg('Search filters', 322, 32, 34, 36); }
    let y = 84;
    if (s.results) {
      if (s.chipsRow) { chips(c, 82, s.chipsRow, s.chipOn); y = 122; }
      s.results.slice(0, 2).forEach((v, i) => { y = videoCard(c, y, v, i + 2); });
    } else {
      (s.suggest ?? []).slice(0, 8).forEach((r) => {
        const row = typeof r === 'string' ? { label: r } : r;
        c.add(row.history ? I.clock(26, y + 22) : I.search(26, y + 22, C.sub));
        c.text(54, y + 27, row.label, { size: 14.5, raw: !!row.raw, max: 34 });
        c.add(I.arrowUL(W - 26, y + 22));
        c.reg(row.label, 0, y, W - 50, 44);
        y += 46;
      });
    }
    if (s.listening) {
      dimmed(c);
      c.rect(0, 300, W, H - 316, '#fff', 16);
      c.text(W / 2, 360, 'Listening…', { size: 18, weight: 600, anchor: 'middle' });
      c.circle(W / 2, 450, 34, C.red); c.add(I.mic(W / 2, 450, '#fff'));
      c.reg('Microphone', W / 2 - 40, 410, 80, 80);
    }
    if (s.filterSheet) { dimmed(c); sheet(c, { title: 'Search filters', rows: s.filterSheet }); }
    if (s.dialog) S.dialogDraw(c, s.dialog);
    example(c);
  },
  /** video page. playing, controls, captions (text shown), subscribed, liked, sheet, comments panel, full (fullscreen) */
  watch(c, s) {
    status(c, true);
    const full = !!s.full;
    const ph = full ? H - 40 : 203; const py = 24;
    c.rect(0, py, W, ph, '#1B1B1B');
    scene(c, 0, py, W, ph, sceneFor(s.title ?? 'kimchi', 0), 0);
    if (s.ad) {
      c.rect(10, py + ph - 34, 64, 22, '#FBC02D', 4); c.text(42, py + ph - 18, 'Ad · 0:05', { size: 11, fill: C.ink, weight: 800, anchor: 'middle', max: 10 });
      c.rect(W - 104, py + ph - 48, 92, 34, 'rgba(0,0,0,.75)', 4); c.text(W - 58, py + ph - 26, 'Skip', { size: 13, fill: '#fff', weight: 700, anchor: 'middle', max: 10 });
      c.reg('Skip', W - 104, py + ph - 48, 92, 34); c.reg('Ad label', 10, py + ph - 34, 64, 22);
    }
    if (s.captions) {
      const cy = py + ph - 52;
      c.rect(60, cy - 16, W - 120, 24, 'rgba(0,0,0,.75)', 3);
      c.text(W / 2, cy + 1, s.captions, { size: 13, fill: '#fff', weight: 600, anchor: 'middle', max: 34 });
    }
    if (s.controls !== false && !s.ad) {
      c.rect(0, py, W, ph, 'rgba(0,0,0,.35)');
      const cy = py + ph / 2;
      c.add(I.prev(W / 2 - 80, cy)); c.reg('Previous', W / 2 - 104, cy - 22, 48, 44);
      c.circle(W / 2, cy, 28, 'rgba(0,0,0,.45)');
      c.add(s.playing ? I.pause(W / 2, cy) : I.play(W / 2 + 2, cy)); c.reg(s.playing ? 'Pause' : 'Play', W / 2 - 30, cy - 30, 60, 60);
      c.add(I.next(W / 2 + 80, cy)); c.reg('Next', W / 2 + 56, cy - 22, 48, 44);
      c.add(I.cast(W - 116, py + 22, '#fff')); c.reg('Cast', W - 134, py + 4, 36, 36);
      c.add(I.cc(W - 76, py + 22)); c.reg('Captions', W - 94, py + 4, 36, 36);
      c.add(I.gear(W - 32, py + 22)); c.reg('Settings', W - 50, py + 4, 36, 36);
      c.text(14, py + ph - 14, s.time ?? '1:05 / 4:30', { size: 11.5, fill: '#fff', weight: 600, raw: true });
      c.add(I.full(W - 22, py + ph - 18)); c.reg('Full screen', W - 42, py + ph - 38, 40, 40);
      c.rect(0, py + ph - 3, W, 3, 'rgba(255,255,255,.35)'); c.rect(0, py + ph - 3, W * 0.24, 3, C.red);
      c.circle(W * 0.24, py + ph - 2, 6, C.red); c.reg('Progress bar', 0, py + ph - 16, W, 20);
      if (s.seek) { c.text(W / 2 - 90, cy + 50, '« 10 seconds', { size: 12, fill: '#fff', weight: 700, anchor: 'middle' }); c.reg('Left side of the video', 0, py + 30, W / 3, ph - 60); c.reg('Right side of the video', W * 2 / 3, py + 30, W / 3, ph - 60); }
    } else { c.reg('Video', 0, py, W, ph); }
    if (full) { example(c, true); return; }
    const top = py + ph;
    c.rect(0, top, W, H - top, C.bg);
    let y = c.para(14, top + 26, s.title ?? 'Easy kimchi stew at home', { size: 16, weight: 700, max: 40, lines: 2 });
    c.text(14, y + 4, s.meta ?? '25K views · 3 days ago', { size: 11.5, fill: C.sub });
    y += 22;
    avatar(c, 30, y + 18, 15, 1);
    c.text(54, y + 15, s.channel ?? 'Mom’s Kitchen', { size: 14, weight: 700, max: 18, raw: !!s.rawChannel });
    c.text(54, y + 32, s.subsCount ?? '182K subscribers', { size: 11, fill: C.sub, max: 22 });
    c.reg('Channel name', 14, y, 160, 36);
    if (s.subscribed) {
      c.rect(W - 132, y + 2, 118, 34, C.chip, 17);
      c.add(I.bell(W - 112, y + 19)); c.text(W - 64, y + 24, 'Subscribed', { size: 12.5, weight: 600, anchor: 'middle', max: 12 });
      c.reg('Subscribed', W - 132, y + 2, 118, 34); c.reg('Notification bell', W - 132, y + 2, 40, 34);
    } else {
      c.rect(W - 110, y + 2, 96, 34, C.ink, 17);
      c.text(W - 62, y + 24, 'Subscribe', { size: 13, fill: '#fff', weight: 700, anchor: 'middle', max: 11 });
      c.reg('Subscribe', W - 110, y + 2, 96, 34);
    }
    y += 48;
    // actions row (the real row scrolls sideways and has more buttons)
    const acts = s.actions ?? [['Like', 'like', s.liked ? '1.3K' : '1.2K'], ['Share', 'share'], ['Download', 'download'], ['Save', 'save']];
    let x = 14;
    // the real row scrolls sideways: when the words are long, leave out the button this step is not about
    const labelOf = ([label, , count]) => (label === 'Like' ? count : tr(label));
    const wOf = (a) => (a[0] === 'Like' ? 96 : Math.max(70, width(labelOf(a)) * 7 + 44));
    const total = (list) => list.reduce((a, x) => a + wOf(x) + 8, 14);
    let row = acts;
    if (!s.actions && total(row) > W) row = acts.filter(([l]) => l !== (TARGET === 'Download' ? 'Save' : 'Download'));
    row.forEach(([label, ic, count]) => {
      const t = labelOf([label, ic, count]);
      const w = wOf([label, ic, count]);
      c.rect(x, y, w, 34, label === 'Like' && s.liked ? '#DDE6F7' : C.chip, 17);
      c.add(I[ic](x + 20, y + 17));
      c.text(x + 34, y + 22, t, { size: 12.5, weight: 600, raw: true, max: 14 });
      if (label === 'Like') { c.rect(x + 66, y + 7, 1, 20, '#CCC'); c.add(I.dislike(x + 82, y + 17)); c.reg('Dislike', x + 66, y, 30, 34); c.reg('Like', x, y, 66, 34); } else c.reg(label, x, y, w, 34);
      x += w + 8;
    });
    y += 50;
    c.rect(14, y, W - 28, 74, C.chip, 12);
    c.text(26, y + 24, s.commentsTitle ?? 'Comments 128', { size: 13.5, weight: 700, max: 24 });
    avatar(c, 36, y + 48, 10, 6);
    c.text(54, y + 53, 'This recipe is so easy. Thank you!', { size: 12, fill: C.ink, max: 40 });
    c.reg('Comments', 14, y, W - 28, 74);
    if (s.sheet) { dimmed(c); sheet(c, s.sheet); }
    if (s.panel) S.panelDraw(c, s.panel);
    if (s.dialog) S.dialogDraw(c, s.dialog);
    example(c);
  },
  /** comments panel drawn over the bottom part of the watch page */
  panelDraw(c, p) {
    const y = 227;
    c.rect(0, y, W, H - y, '#fff');
    c.text(16, y + 32, 'Comments', { size: 17, weight: 700 });
    c.add(I.close(W - 24, y + 26)); c.reg('Close', W - 44, y + 6, 40, 40);
    c.rect(0, y + 48, W, 1, C.line);
    let cy = y + 62;
    (p.comments ?? [{ who: '@sunny_days', text: 'This recipe is so easy. Thank you!' }, { who: '@greenleaf', text: 'I tried it today and my family loved it.' }]).forEach((m, i) => {
      avatar(c, 30, cy + 14, 14, i + 5);
      c.text(54, cy + 10, m.who, { size: 11.5, fill: C.sub, raw: true });
      c.para(54, cy + 28, m.text, { size: 13, max: 38, lines: 2 });
      c.add(I.like(64, cy + 62, C.sub)); c.reg(i === 0 ? 'Like comment' : `Like ${m.who}`, 50, cy + 50, 30, 26);
      c.text(110, cy + 66, 'Reply', { size: 11.5, fill: C.sub, weight: 600 }); if (i === 0) c.reg('Reply', 100, cy + 52, 50, 24);
      if (m.mine) { c.add(I.dots(W - 20, cy + 14, C.sub)); c.reg('More on my comment', W - 36, cy, 32, 32); }
      cy += 92;
    });
    const iy = H - 16 - 58;
    c.rect(0, iy, W, 58, '#fff'); c.rect(0, iy, W, 1, C.line);
    avatar(c, 30, iy + 29, 14, 2);
    c.rect(54, iy + 11, W - 68, 36, C.chip, 18);
    c.text(70, iy + 34, p.typing ?? 'Add a comment…', { size: 13.5, fill: p.typing ? C.ink : C.sub, max: 30 });
    c.reg('Add a comment', 54, iy + 11, W - 68, 36);
    if (p.typing) { c.circle(W - 34, iy + 29, 15, C.blue); c.add(`<path d="M${W - 41} ${iy + 22} l14 7 l-14 7 l2 -7z" fill="#fff"/>`); c.reg('Send', W - 52, iy + 11, 36, 36); }
    if (p.menu) { dimmed(c); sheet(c, { rows: p.menu.map((label) => ({ label })) }); }
  },
  /** full page list (settings etc.): title, rows [{ label, sub, toggle, header, chev }], back, note */
  list(c, s) {
    status(c);
    topBar(c, { title: s.title, back: s.back !== false, icons: s.icons ?? [] });
    c.rect(0, 72, W, 1, C.line);
    let y = 80;
    for (const r of s.rows) {
      if (r.header) { c.text(16, y + 24, r.header, { size: 12.5, fill: C.sub, weight: 700, max: 46 }); y += 34; continue; }
      const h = r.sub ? 64 : 50;
      let tx = 16;
      if (r.icon && I[r.icon]) { c.add(I[r.icon](30, y + h / 2, C.ink)); tx = 58; }
      c.text(tx, y + (r.sub ? 26 : 30), r.label, { size: 15, weight: 500, max: r.toggle !== undefined ? 30 : 40 });
      if (r.sub) c.text(tx, y + 46, r.sub, { size: 12, fill: C.sub, max: r.toggle !== undefined ? 34 : 46 });
      if (r.toggle !== undefined) {
        c.rect(W - 60, y + h / 2 - 11, 40, 22, r.toggle ? C.blue : '#BDBDBD', 11);
        c.circle(r.toggle ? W - 31 : W - 49, y + h / 2, 8.5, '#fff');
      }
      if (r.value) c.text(W - 16, y + 30, r.value, { size: 13, fill: C.sub, anchor: 'end', max: 16 });
      c.reg(r.label, 0, y, W, h);
      y += h;
      if (y > H - 80) break;
    }
    if (s.note) { c.rect(16, H - 16 - 74, W - 32, 62, '#FFF6DC', 10); c.para(28, H - 16 - 50, s.note, { size: 12, fill: '#5A3D00', max: 46, lines: 3 }); }
    if (s.dialog) S.dialogDraw(c, s.dialog);
    if (s.sheet) { dimmed(c); sheet(c, s.sheet); }
    example(c);
  },
  dialogDraw(c, d) {
    dimmed(c);
    const h = 170; const y = (H - h) / 2 - 20;
    c.rect(28, y, W - 56, h, '#fff', 14);
    c.text(48, y + 38, d.title, { size: 16.5, weight: 700, max: 34 });
    c.para(48, y + 66, d.text, { size: 13, fill: C.sub, max: 40, lines: 3 });
    const btns = d.buttons ?? ['Cancel', 'OK'];
    btns.slice().reverse().forEach((b, i) => {
      const t = tr(b); const bw = width(t) * 7.5 + 24; const bx = W - 48 - bw - i * (bw + 16);
      c.text(bx + bw / 2, y + h - 22, b, { size: 14, fill: C.blue, weight: 700, anchor: 'middle' });
      c.reg(b, bx, y + h - 46, bw, 40);
    });
  },
  /** Shorts player (dark). liked, sheet, nav */
  shorts(c, s) {
    status(c, true);
    c.rect(0, 24, W, H - 40, '#111');
    scene(c, 0, 24, W, H - 40, s.tone === 5 ? 5 : 3, 0, 'opacity=".75"');
    c.text(16, 56, 'Shorts', { size: 18, fill: '#fff', weight: 800 });
    c.add(I.search(W - 62, 50, '#fff')); c.reg('Search', W - 80, 32, 36, 36);
    c.add(I.dots(W - 22, 50, '#fff')); c.reg('More', W - 40, 32, 36, 36);
    const col = [['Like', 'like', s.liked ? '5.2K' : '5.1K'], ['Dislike', 'dislike', 'Dislike'], ['Comments', 'comment', '230'], ['Share', 'share', 'Share'], ['Remix', 'remix', 'Remix']];
    col.forEach(([label, ic, txt], i) => {
      const y = 280 + i * 62;
      c.circle(W - 34, y, 21, label === 'Like' && s.liked ? '#3D6DE0' : 'rgba(255,255,255,.18)');
      c.add(I[ic](W - 34, y, '#fff'));
      c.text(W - 34, y + 36, txt, { size: 11, fill: '#fff', weight: 600, anchor: 'middle', raw: /^\d/.test(txt), max: 9 });
      c.reg(label, W - 60, y - 24, 52, 58);
    });
    const by = H - 16 - 54 - 96;
    avatar(c, 30, by, 15, 5);
    c.text(54, by + 5, '@gardenlife', { size: 13.5, fill: '#fff', weight: 700, raw: true });
    c.rect(150, by - 14, 88, 28, s.subscribed ? 'rgba(255,255,255,.25)' : '#fff', 14);
    c.text(194, by + 5, s.subscribed ? 'Subscribed' : 'Subscribe', { size: 12, fill: s.subscribed ? '#fff' : C.ink, weight: 700, anchor: 'middle', max: 11 });
    c.reg('Subscribe', 150, by - 14, 88, 28);
    c.para(16, by + 34, s.caption ?? 'Planting tomatoes on my balcony', { size: 13, fill: '#fff', max: 38, lines: 2 });
    c.reg('Video', 0, 80, W - 70, by - 120);
    if (s.swipe) c.add(`<g stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"><line x1="${W / 2 - 40}" y1="330" x2="${W / 2 - 40}" y2="230"/><polyline points="${W / 2 - 52},242 ${W / 2 - 40},228 ${W / 2 - 28},242"/></g>`);
    bottomNav(c, 'Shorts', true);
    if (s.sheet) { dimmed(c, true); sheet(c, { ...s.sheet, dark: false }); }
    example(c, true);
  },
  /** You page. channel: has a channel, rows */
  you(c, s) {
    status(c);
    topBar(c, { title: '', icons: ['cast', 'search', 'gear'] });
    avatar(c, 48, 112, 30, 6);
    c.text(92, 106, s.name ?? 'Anna Lee', { size: 19, weight: 700, raw: true }); c.reg('Your name', 88, 88, 200, 24);
    if (s.channel) { c.text(92, 126, '@annalee', { size: 12, fill: C.sub, raw: true }); c.text(92, 146, 'View channel ›', { size: 12, fill: C.ink, weight: 600 }); c.reg('View channel', 88, 132, 120, 22); } else { c.text(92, 128, 'Create a channel', { size: 13, fill: C.blue, weight: 700 }); c.reg('Create a channel', 88, 112, 150, 26); }
    let y = 168;
    c.text(16, y + 20, 'History', { size: 16, weight: 700 }); c.text(W - 16, y + 20, 'View all', { size: 12.5, fill: C.ink, weight: 600, anchor: 'end' });
    c.reg('History', 0, y, W - 90, 30); c.reg('View all', W - 90, y, 90, 30);
    thumb(c, 16, y + 34, 150, 84, 0, '12:05', 'kimchi'); thumb(c, 176, y + 34, 150, 84, 1, '6:40', 'walk');
    y += 136;
    c.text(16, y + 20, 'Playlists', { size: 16, weight: 700 }); c.reg('Playlists', 0, y, W, 30);
    scene(c, 16, y + 34, 96, 56, 3, 8); c.text(16, y + 108, 'Watch later', { size: 12.5, weight: 600 }); c.reg('Watch later', 16, y + 34, 100, 84);
    scene(c, 124, y + 34, 96, 56, 4, 8); c.text(124, y + 108, 'Liked videos', { size: 12.5, weight: 600 }); c.reg('Liked videos', 124, y + 34, 100, 84);
    y += 124;
    for (const [label, ic] of (s.rows ?? [['Your videos', 'vid'], ['Downloads', 'download'], ['Get YouTube Premium', 'play'], ['Time watched', 'stats']])) {
      c.add(ic === 'play' ? `<g transform="translate(-4 0)">${I.play(36, y + 22, C.ink, 0.6)}</g>` : I[ic](30, y + 22));
      c.text(58, y + 27, label, { size: 15 }); c.reg(label, 0, y, W, 44); y += 44;
      if (y > H - 130) break;
    }
    bottomNav(c, 'You');
    if (s.sheet) { dimmed(c); sheet(c, s.sheet); }
    example(c);
  },
  /** Subscriptions tab: channels row + feed */
  subs(c, s) {
    status(c);
    topBar(c, {});
    const chans = s.channels ?? ['Mom’s Kitchen', 'Nature Walks', 'Garden Diary', 'Health Tips'];
    chans.forEach((ch, i) => { const x = 40 + i * 66; avatar(c, x, 104, 22, i + 1); c.text(x, 142, ch, { size: 10.5, anchor: 'middle', max: 10 }); c.reg(ch, x - 30, 80, 60, 70); });
    c.text(W - 16, 108, 'All', { size: 13, fill: C.blue, weight: 700, anchor: 'end' }); c.reg('All', W - 50, 88, 46, 32);
    chips(c, 156, s.chips ?? ['All', 'Today', 'Videos', 'Shorts', 'Live'], s.chipOn ?? 'All');
    let y = 198;
    (s.videos ?? DEFAULT_VIDEOS).slice(0, 1).forEach((v, i) => { y = videoCard(c, y, v, i + 4); });
    bottomNav(c, 'Subscriptions');
    if (s.sheet) { dimmed(c); sheet(c, s.sheet); }
    example(c);
  },
  /** create menu over the home feed */
  create(c, s) {
    S.home(c, { tab: 'Home' });
    dimmed(c);
    sheet(c, { title: 'Create', rows: s.rows ?? [{ label: 'Create a Short', icon: 'shorts' }, { label: 'Upload a video', icon: 'vid' }, { label: 'Go live', icon: 'cast' }, { label: 'Create a post', icon: 'pencil' in I ? 'pencil' : 'comment' }] });
    example(c);
  },
  /** form page: title, fields [{ label, value, placeholder, select }], button, thumb, note */
  form(c, s) {
    status(c);
    topBar(c, { title: s.title, back: true, icons: [] });
    if (s.button) {
      const t = tr(s.button); const bw = Math.max(70, width(t) * 7.6 + 26);
      c.rect(W - 14 - bw, 34, bw, 30, C.blue, 15);
      c.text(W - 14 - bw / 2, 54, s.button, { size: 13, fill: '#fff', weight: 700, anchor: 'middle', max: 14 });
      c.reg(s.button, W - 14 - bw, 34, bw, 30);
    }
    let y = 84;
    if (s.thumb) { thumb(c, 16, y, W - 32, 170, 2, '', 'tomato'); c.reg('Video', 16, y, W - 32, 170); y += 186; }
    if (s.photo) { avatar(c, W / 2, y + 44, 40, 6); c.add(I.camera(W / 2 + 28, y + 72, C.ink)); c.reg('Profile picture', W / 2 - 44, y, 88, 90); y += 104; }
    for (const f of s.fields ?? []) {
      c.text(16, y + 16, f.label, { size: 12, fill: C.sub, weight: 600, max: 40 });
      c.rect(16, y + 24, W - 32, f.tall ? 74 : 44, '#fff', 8, `stroke="${f.active ? C.blue : '#BDBDBD'}" stroke-width="${f.active ? 2 : 1.2}"`);
      if (f.value) c.para(28, y + 51, f.value, { size: 14, max: 40, lines: f.tall ? 3 : 1, raw: !!f.raw }); else if (f.placeholder) c.text(28, y + 51, f.placeholder, { size: 14, fill: '#9E9E9E', max: 40 });
      if (f.select) c.add(I.chev(W - 32, y + 46, C.sub));
      c.reg(f.label, 16, y + 24, W - 32, f.tall ? 74 : 44);
      y += (f.tall ? 74 : 44) + 36;
    }
    if (s.note) { c.rect(16, y, W - 32, 58, '#FFF6DC', 10); c.para(28, y + 23, s.note, { size: 12, fill: '#5A3D00', max: 46, lines: 2 }); }
    if (s.sheet) { dimmed(c); sheet(c, s.sheet); }
    example(c);
  },
  /** Shorts camera / editor (dark). mode: 'camera' | 'edit', recording */
  camera(c, s) {
    status(c, true);
    c.rect(0, 24, W, H - 40, '#1A1A1A');
    scene(c, 0, 24, W, H - 40, 3, 0, 'opacity=".6"');
    c.add(I.close(24, 50, '#fff')); c.reg('Close', 4, 30, 40, 40);
    if ((s.mode ?? 'camera') === 'camera') {
      c.rect(W / 2 - 60, 34, 120, 32, 'rgba(0,0,0,.45)', 16); c.add(I.music(W / 2 - 40, 50)); c.text(W / 2 + 8, 55, s.sound ?? 'Add sound', { size: 12.5, fill: '#fff', weight: 600, anchor: 'middle', max: 12 });
      c.reg('Add sound', W / 2 - 60, 34, 120, 32);
      [['Flip', 'flip'], ['Speed', 'cut'], ['Timer', 'timer']].forEach(([label, ic], i) => { const y = 110 + i * 64; c.add(I[ic](W - 32, y)); c.text(W - 32, y + 26, label, { size: 10.5, fill: '#fff', anchor: 'middle', max: 8 }); c.reg(label, W - 58, y - 22, 52, 56); });
      const ry = H - 16 - 110;
      c.circle(W / 2, ry, 36, '#fff'); c.circle(W / 2, ry, 30, s.recording ? C.red : '#fff', s.recording ? '' : `stroke="${C.red}" stroke-width="4"`);
      c.reg('Record', W / 2 - 40, ry - 40, 80, 80);
      scene(c, 28, ry - 22, 44, 44, 2, 8); c.text(50, ry + 40, 'Add', { size: 11, fill: '#fff', anchor: 'middle' }); c.reg('Add from gallery', 22, ry - 28, 56, 80);
      if (s.recording) { c.rect(0, 24, W * 0.4, 4, C.red); c.text(W / 2, ry - 52, '0:09', { size: 13, fill: '#fff', weight: 700, anchor: 'middle', raw: true }); }
      if (s.done) { c.circle(W - 60, ry, 22, C.red); c.add(I.check(W - 60, ry)); c.reg('Done', W - 84, ry - 24, 48, 48); }
    } else {
      [['Sound', 'music'], ['Text', 'text'], ['Timeline', 'cut'], ['Filters', 'flip']].forEach(([label, ic], i) => { const x = 40 + i * 70; const y = H - 16 - 110; c.add(I[ic](x, y)); c.text(x, y + 28, label, { size: 11, fill: '#fff', anchor: 'middle', max: 9 }); c.reg(label, x - 30, y - 22, 60, 60); });
      if (s.textOn) { c.rect(70, 260, W - 140, 40, 'rgba(0,0,0,.55)', 6); c.text(W / 2, 286, s.textOn, { size: 17, fill: '#fff', weight: 800, anchor: 'middle', max: 22 }); }
      const t = tr('Next'); const bw = Math.max(80, width(t) * 8 + 30);
      c.rect(W - 16 - bw, H - 16 - 52, bw, 38, '#fff', 19); c.text(W - 16 - bw / 2, H - 16 - 27, 'Next', { size: 14, fill: C.ink, weight: 700, anchor: 'middle' });
      c.reg('Next', W - 16 - bw, H - 16 - 52, bw, 38);
    }
    if (s.sheet) { dimmed(c, true); sheet(c, s.sheet); }
    example(c, true);
  },
  /** YouTube Studio dashboard */
  studio(c, s) {
    status(c);
    topBar(c, { title: s.title ?? 'Channel dashboard', icons: ['search', 'bell'] });
    let y = 84;
    (s.cards ?? [['Views', '1,240', 'Last 28 days'], ['Subscribers', '86', '+12 in last 28 days'], ['Watch time (hours)', '35.4', 'Last 28 days']]).forEach(([label, num, sub]) => {
      c.rect(16, y, W - 32, 82, '#fff', 12, `stroke="${C.line}" stroke-width="1.5"`);
      c.text(32, y + 26, label, { size: 13, fill: C.sub, weight: 600, max: 40 });
      c.text(32, y + 56, num, { size: 24, weight: 800, raw: true });
      c.text(W - 32, y + 56, sub, { size: 11.5, fill: C.sub, anchor: 'end', max: 22 });
      c.reg(label, 16, y, W - 32, 82);
      y += 94;
    });
    if (s.rows) s.rows.forEach((r) => { c.text(20, y + 26, r, { size: 14.5 }); c.add(I.chev(W - 26, y + 22)); c.reg(r, 0, y, W, 42); y += 44; });
    const ny = H - 16 - 56;
    c.rect(0, ny, W, 56, '#fff'); c.rect(0, ny, W, 1, C.line);
    [['Dashboard', 'home'], ['Content', 'vid'], ['Analytics', 'stats'], ['Comments', 'comment'], ['Earn', 'dollar']].forEach(([label, ic], i) => {
      const x = 36 + i * 72; const on = label === (s.tab ?? 'Dashboard');
      c.add(ic === 'home' ? I.home(x, ny + 20, on ? C.blue : C.ink, on) : I[ic](x, ny + 20, on ? C.blue : C.ink));
      c.text(x, ny + 44, label, { size: 10, fill: on ? C.blue : C.ink, weight: on ? 700 : 500, anchor: 'middle', max: 12 });
      c.reg(label, x - 34, ny + 2, 68, 52);
    });
    if (s.sheet) { dimmed(c); sheet(c, s.sheet); }
    example(c);
  },
  /** channel page (own channel when mine) */
  channel(c, s) {
    status(c);
    topBar(c, { title: '', back: true, icons: ['cast', 'search', 'dots'] });
    scene(c, 0, 72, W, 70, 7, 0);
    avatar(c, 52, 176, 34, s.mine === false ? 0 : 6, 'stroke="#fff" stroke-width="3"');
    c.text(98, 166, s.name ?? 'Anna’s Garden', { size: 19, weight: 800, raw: !!s.rawName, max: 22 });
    c.text(98, 186, s.handle ?? '@annasgarden · 86 subscribers · 12 videos', { size: 11.5, fill: C.sub, raw: true, max: 38 });
    c.reg('Channel name', 98, 150, 220, 22);
    let y = 222;
    if (s.mine !== false) {
      const b = [['Edit channel', 'Customize channel'], ['Manage videos', 'Manage videos']];
      b.forEach(([label], i) => { const x = 16 + i * ((W - 40) / 2 + 8); const w = (W - 40) / 2; c.rect(x, y, w, 36, C.chip, 18); c.text(x + w / 2, y + 23, label, { size: 12.5, weight: 700, anchor: 'middle', max: 16 }); c.reg(label, x, y, w, 36); });
    } else { c.rect(16, y, W - 32, 36, C.ink, 18); c.text(W / 2, y + 23, 'Subscribe', { size: 13, fill: '#fff', weight: 700, anchor: 'middle' }); c.reg('Subscribe', 16, y, W - 32, 36); }
    y += 52;
    ['Home', 'Videos', 'Shorts', 'Playlists'].forEach((t, i) => { const x = 16 + i * 84; c.text(x, y + 20, t, { size: 13.5, weight: t === (s.tabOn ?? 'Home') ? 700 : 500, max: 11 }); if (t === (s.tabOn ?? 'Home')) c.rect(x, y + 30, 50, 3, C.ink); c.reg(`${t} tab on channel`, x - 6, y, 80, 36); });
    c.rect(0, y + 34, W, 1, C.line);
    thumb(c, 16, y + 50, W - 32, 150, 2, '3:12', s.videoTitle ?? 'tomato');
    c.text(16, y + 222, s.videoTitle ?? 'My first tomato harvest', { size: 14, weight: 600, max: 40 });
    if (s.sheet) { dimmed(c); sheet(c, s.sheet); }
    example(c);
  },
  /** example sign-in: an account chooser that clearly says it is an example */
  account(c, s) {
    S.you(c, { channel: false });
    dimmed(c);
    sheet(c, { title: s.title ?? 'Choose an account', rows: s.rows ?? [{ label: 'anna@example.com', icon: 'user' }, { label: 'Add account', icon: 'plus' in I ? 'user' : 'user' }], note: 'Practice picture only. Sign in on your own phone, never on a page someone sends you.' });
    example(c);
  },
  /** cast to a TV */
  tv(c, s) {
    S.watch(c, { playing: true, ...(s.watch ?? {}) });
    dimmed(c);
    sheet(c, { title: 'Select a device', rows: s.rows ?? [{ label: 'Living room TV', icon: 'tv' }, { label: 'Link with TV code', icon: 'cast' }], note: s.note });
    example(c);
  },
  /** share sheet: apps row + rows */
  share(c, s) {
    S.watch(c, { playing: false, ...(s.watch ?? {}) });
    dimmed(c);
    const apps = s.apps ?? ['WhatsApp', 'Messages', 'Email', 'More'];
    const h = 250; const y = H - 16 - h;
    c.rect(0, y, W, h + 16, '#fff', 16);
    c.rect(W / 2 - 18, y + 8, 36, 4, '#C4C4C4', 2);
    c.text(20, y + 40, 'Share', { size: 16, weight: 700 });
    apps.forEach((a, i) => {
      const x = 46 + i * 84;
      const colr = a === 'KakaoTalk' ? '#FEE500' : a === 'WhatsApp' ? '#25D366' : a === 'Messages' ? '#1E88E5' : a === 'Email' ? '#EA4335' : '#9E9E9E';
      c.circle(x, y + 86, 26, colr);
      c.text(x, y + 92, a === 'More' ? '•••' : a.slice(0, 1), { size: 18, fill: a === 'KakaoTalk' ? '#3A1D1D' : '#fff', weight: 800, anchor: 'middle', raw: true });
      c.text(x, y + 132, a, { size: 11.5, anchor: 'middle', max: 11 });
      c.reg(a, x - 34, y + 56, 68, 86);
    });
    c.rect(16, y + 160, W - 32, 46, C.chip, 23);
    c.add(I.list(40, y + 183)); c.text(64, y + 188, 'Copy link', { size: 14, weight: 600 });
    c.reg('Copy link', 16, y + 160, W - 32, 46);
    if (s.toast) { c.rect(40, y - 60, W - 80, 40, '#323232', 8); c.text(W / 2, y - 35, s.toast, { size: 13, fill: '#fff', anchor: 'middle', max: 36 }); }
    example(c);
  },
  /** messenger chat with a pasted / received YouTube link (fictional) */
  chat(c, s) {
    status(c);
    const app = s.app ?? 'WhatsApp';
    c.rect(0, 24, W, 52, app === 'KakaoTalk' ? '#BACEE0' : '#008069');
    c.add(I.back(22, 50, app === 'KakaoTalk' ? C.ink : '#fff'));
    c.text(48, 56, s.name ?? 'Maria', { size: 17, fill: app === 'KakaoTalk' ? C.ink : '#fff', weight: 700, raw: !!s.rawName });
    c.rect(0, 76, W, H - 92, app === 'KakaoTalk' ? '#BACEE0' : '#EFEAE2');
    const by = 140;
    const mine = !!s.mine;
    const bx = mine ? 90 : 14;
    c.rect(bx, by, 256, 200, mine ? (app === 'KakaoTalk' ? '#FEE500' : '#D9FDD3') : '#fff', 12);
    thumb(c, bx + 8, by + 8, 240, 120, 0, '', 'kimchi');
    c.text(bx + 14, by + 148, 'Easy kimchi stew at home', { size: 13.5, weight: 700, max: 30 });
    c.text(bx + 14, by + 168, 'youtu.be/abc123', { size: 12, fill: C.blue, raw: true });
    c.reg('Video link', bx, by, 256, 200);
    const iy = H - 16 - 58;
    c.rect(8, iy + 8, W - 64, 42, '#fff', 21);
    c.text(26, iy + 34, s.typing ?? 'Message', { size: 14, fill: s.typing ? C.ink : C.sub, max: 30, raw: !!s.typing && s.typing.startsWith('http') });
    c.reg('Message box', 8, iy + 8, W - 64, 42);
    c.circle(W - 30, iy + 29, 21, app === 'KakaoTalk' ? '#FEE500' : '#008069');
    c.add(`<path d="M${W - 38} ${iy + 21} l17 8 l-17 8 l3 -8z" fill="${app === 'KakaoTalk' ? C.ink : '#fff'}"/>`);
    c.reg('Send', W - 52, iy + 8, 44, 44);
    if (s.menu) { dimmed(c); sheet(c, { rows: s.menu.map((label) => ({ label })) }); }
    example(c);
  },
  /** text card for explanation steps: title, lines, warn */
  info(c, s) {
    status(c);
    c.rect(0, 24, W, H - 40, '#F8FAFC');
    c.rect(20, 70, W - 40, 420, s.warn ? '#FFF6DC' : '#fff', 16, `stroke="${s.warn ? '#E3B341' : C.line}" stroke-width="1.5"`);
    let y = c.para(40, 112, s.title, { size: 18, weight: 800, max: 30, lines: 3, fill: s.warn ? '#5A3D00' : C.ink });
    y += 10;
    for (const l of s.lines ?? []) { c.circle(46, y + 2, 3.5, s.warn ? '#8A5A00' : C.blue); y = c.para(58, y + 7, l, { size: 14, fill: s.warn ? '#5A3D00' : C.ink, max: 34, lines: 4 }) + 10; }
    example(c);
  },
};

/** red ring around the target (drawn on top) */
function ring(t) {
  const pad = 5;
  return `<rect x="${t.x - pad}" y="${t.y - pad}" width="${t.w + pad * 2}" height="${t.h + pad * 2}" rx="12" fill="none" stroke="${C.ring}" stroke-width="4.5" class="target-ring"/>`;
}

export function renderYouTube(spec, target) {
  TARGET = target ?? null;
  const c = canvas();
  const fn = S[spec?.v] ?? S.info;
  fn(c, spec ?? {});
  const { body, targets } = c.out();
  const t = target ? targets[target] : null;
  const inner = `${body}${t ? ring(t) : ''}`;
  const g = RTL ? `<g transform="matrix(-1 0 0 1 ${W} 0)">${inner}</g>` : inner;
  const svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" font-family="Roboto, 'Noto Sans', 'Noto Sans KR', 'Pretendard Variable', system-ui, sans-serif" style="direction:ltr"><rect x="0" y="0" width="${W}" height="${H}" rx="22" fill="#fff"/><g style="clip-path: inset(0 round 22px)">${g}</g></svg>`;
  return { svg, width: W, height: H, targets, target: t };
}
/** all target names a screen offers (for checks) */
export const targetsOf = (spec) => Object.keys(renderYouTube(spec).targets);
