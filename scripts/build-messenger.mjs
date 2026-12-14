// Messenger courses by country (common module): LINE (Japan, Taiwan, Thailand), Zalo (Vietnam), Messenger (Philippines), WeChat (China).
// KakaoTalk (Korean site) and WhatsApp (other global sites) keep their own modules; this module adds the other messengers.
// - Lessons: data/messenger/lessons.mjs (one plan, 24 lessons, per-app menus). Screens: assets/messenger-screens.js.
// - Text: English base here; data/messenger/i18n/<lang>.mjs → { tap, ui, apps, t } (t: English sentence/word → translation).
//   A lesson is published in a language only when every one of its sentences and screen words is translated.
// - Adding a messenger or a language: add it to MESSENGERS (and PRIMARY), write its lessons branch, add the language file.
import { existsSync } from 'node:fs';
import { chaptersFor } from '../data/messenger/lessons.mjs';
import { renderMessenger, setMsgApp, setMsgTranslator } from '../assets/messenger-screens.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const two = (n) => String(n).padStart(2, '0');
const fmt = (t, o) => String(t).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
export const CHECKED = '2026-12-08';

/** messengers built here, with the languages of their courses */
export const MESSENGERS = {
  line: { name: 'LINE', owner: 'LY Corporation', color: '#06C755', langs: ['ja', 'zh-Hant', 'th', 'en'], help: [{ label: 'LINE Help Center', url: 'https://help.line.me/' }] },
  zalo: { name: 'Zalo', owner: 'VNG Corporation', color: '#0068FF', langs: ['vi', 'en'], help: [{ label: 'Zalo Help (Hỗ trợ Zalo)', url: 'https://zalo.me/zalo-faq/' }] },
  messenger: { name: 'Messenger', owner: 'Meta Platforms, Inc.', color: '#0866FF', langs: ['fil', 'en'], help: [{ label: 'Messenger Help Center', url: 'https://www.facebook.com/help/messenger-app/' }] },
  wechat: { name: 'WeChat', owner: 'Tencent', color: '#07C160', langs: ['zh-Hans', 'en'], help: [{ label: 'WeChat Help Center (微信帮助中心)', url: 'https://help.wechat.com/' }] },
};
/**
 * main messenger of each language site (country first; the site language stands for the country).
 * ko → KakaoTalk, ja/zh-Hant/th → LINE, vi → Zalo, zh-Hans → WeChat, fil → Messenger, everything else → WhatsApp.
 * Browser region (navigator.language) may switch the card on the page: see REGION_MESSENGER (assets/app.js reads it from the page).
 */
export const PRIMARY = { ko: 'kakaotalk', ja: 'line', 'zh-Hant': 'line', th: 'line', vi: 'zalo', 'zh-Hans': 'wechat', fil: 'messenger' };
export const primaryOf = (lang) => PRIMARY[lang] ?? 'whatsapp';
/** country (from the browser's region) → messenger; used only when that messenger has a course in the page language */
export const REGION_MESSENGER = { KR: 'kakaotalk', JP: 'line', TW: 'line', TH: 'line', VN: 'zalo', CN: 'wechat', PH: 'messenger', MN: 'messenger', ID: 'whatsapp', MY: 'whatsapp', IN: 'whatsapp' };
/** HelloCard365 pages checked to exist (other languages go to the English page) */
const HELLOCARD = { ja: 'https://hellocard365.com/ja/', vi: 'https://hellocard365.com/vi/', en: 'https://hellocard365.com/en/' };
export const hellocardUrl = (lang) => HELLOCARD[lang] ?? HELLOCARD.en;

/* ---------- English base ---------- */
const TAP_EN = 'Tap “{x}”.';
export const UI_EN = {
  galaxy: 'Galaxy (Android)', iphone: 'iPhone', osPick: 'Choose your phone', same: 'The steps are the same on Galaxy and iPhone.',
  stop: 'Stop', noVoice: 'This device has no voice for this language. Please read the text instead.',
  lessons: '{n} lessons', steps: '{n} steps', count: '{c} chapters · {n} lessons',
  intro: 'Start from the first lesson, or pick any lesson you need. Each step shows one action.',
  picNote: 'The pictures are example screens drawn for learning, not the real app. Menu names and positions may differ slightly by phone, country and app version.',
  disclaimer: 'DigiStep365 is an independent educational website and is not affiliated with, sponsored, or endorsed by {owner}. {app} is a trademark of {owner}.',
  alt: 'Example {app} screen: {x}',
  practiceH: 'Practice: send a free greeting card', practice: 'Open HelloCard365, choose a free greeting card and send it to your family with {app}.', practiceBtn: 'Open HelloCard365',
  other: 'Other messengers', otherLead: 'Learn another messenger:',
};
export const APPS_EN = {
  line: { title: 'How to Use LINE', sub: 'Messages, photos, free calls and stickers — step by step', card: 'Messages, photos, free calls and stickers', seoTitle: 'How to Use LINE | Free LINE Guide for Beginners and Seniors | DigiStep365', seoDesc: 'Free LINE guide for beginners and seniors: install, add friends, send messages and photos, free calls, groups, bigger text, backup and scam safety.' },
  zalo: { title: 'How to Use Zalo', sub: 'Messages, photos, free calls and groups — step by step', card: 'Messages, photos, free calls and groups', seoTitle: 'How to Use Zalo | Free Zalo Guide for Beginners and Seniors | DigiStep365', seoDesc: 'Free Zalo guide for beginners and seniors: install, add friends, send messages and photos, free calls, groups, backup and scam safety.' },
  messenger: { title: 'How to Use Messenger', sub: 'Facebook Messenger messages, photos and free calls — step by step', card: 'Messages, photos, free calls and groups', seoTitle: 'How to Use Facebook Messenger | Free Guide for Beginners and Seniors | DigiStep365', seoDesc: 'Free Facebook Messenger guide for beginners and seniors: log in, find people, send messages and photos, free calls, groups, blocking and scam safety.' },
  wechat: { title: 'How to Use WeChat', sub: 'Messages, photos, free calls and groups — step by step', card: 'Messages, photos, free calls and groups', seoTitle: 'How to Use WeChat | Free WeChat Guide for Beginners and Seniors | DigiStep365', seoDesc: 'Free WeChat guide for beginners and seniors: sign up, add contacts, send messages and photos, free calls, groups, bigger text, backup and scam safety.' },
};

/* ---------- translations ---------- */
const DICT = new Map();
async function loadLang(lang) {
  if (DICT.has(lang)) return DICT.get(lang);
  const f = new URL(`../data/messenger/i18n/${lang}.mjs`, import.meta.url);
  const d = existsSync(f) ? (await import(f.href)).default : null;
  DICT.set(lang, d);
  return d;
}
/** names, numbers and handles drawn as they are */
const KEEP = new Set(['LINE', 'Zalo', 'Messenger', 'WeChat', 'WhatsApp', 'KakaoTalk', 'VOOM', 'OpenChat', 'Play Store', 'App Store', 'Google Play', 'Google Drive', 'iCloud', 'Face ID', 'Wi-Fi', 'HelloCard365', 'Maria', 'Anna', 'Ken', 'Tom', 'Rosa', 'QR', 'Aa']);
const isKeep = (s) => KEEP.has(s) || /^[a-z]+_\d+$/.test(s) || /^[\d\s:.,+·%()x/@…-]+$/.test(s) || /@/.test(s) || /^[•]+$/.test(s);

/** every English string of one app's course: { sentences, words } */
export function collect(app) {
  const chapters = chaptersFor(app);
  const sentences = new Set(); const words = new Set();
  const add = (s) => { if (s) sentences.add(s); };
  for (const ch of chapters) {
    add(ch.en);
    for (const l of ch.lessons) {
      add(l.en); add(l.note); add(l.caution);
      for (const st of [...l.steps, ...(l.ios ?? [])]) {
        if (st.tpl) words.add(st.word); else add(st.en);
        add(st.hen);
        setMsgApp(app);
        setMsgTranslator((x) => { words.add(x); return x; });
        renderMessenger(st.s);
        setMsgTranslator(null);
      }
    }
  }
  for (const w of [...words]) if (!/\p{L}/u.test(w) || isKeep(w) || sentences.has(w)) words.delete(w);
  return { sentences: [...sentences], words: [...words] };
}

/** the course of one app in one language (lessons whose text exists) or null */
export async function msgCourse(app, lang) {
  const M = MESSENGERS[app];
  if (!M || !M.langs.includes(lang)) return null;
  const d = lang === 'en' ? null : await loadLang(lang);
  if (lang !== 'en' && !d) return null;
  const T = (s) => (s == null || s === '' ? s : lang === 'en' ? s : d.t[s] ?? (isKeep(s) ? s : null));
  const W = (s) => (lang === 'en' ? s : d.t[s] ?? s);
  const missing = new Set();
  const need = (s) => { const v = T(s); if (s && v == null) missing.add(s); return v; };
  const ui = { ...UI_EN, ...(d?.ui ?? {}), ...APPS_EN[app], ...(d?.apps?.[app] ?? {}) };
  const tapT = d?.tap ?? TAP_EN;
  const chapters = chaptersFor(app).map((ch, ci) => {
    const lessons = ch.lessons.map((l) => {
      const before = missing.size;
      const view = (arr) => arr.map((st) => {
        // screen words must be translated too
        setMsgApp(app); setMsgTranslator((x) => { if (/\p{L}/u.test(x) && !isKeep(x) && lang !== 'en' && !d.keepWords && d.t[x] == null) missing.add(x); return x; });
        renderMessenger(st.s); setMsgTranslator(null);
        const text = st.tpl ? fmt(tapT, { x: W(st.word) }) : need(st.en);
        if (st.tpl && lang !== 'en' && !d.keepWords && !isKeep(st.word) && d.t[st.word] == null) missing.add(st.word);
        return { text, hint: st.hen ? need(st.hen) ?? '' : '', screen: st.s, target: st.t };
      });
      const steps = view(l.steps); const ios = l.ios ? view(l.ios) : null;
      const title = need(l.en); const note = l.note ? need(l.note) : ''; const caution = l.caution ? need(l.caution) : '';
      return { slug: l.slug, title: title ?? l.en, steps, ios, note, caution, card: !!l.card, open: missing.size === before };
    });
    return { key: ch.key, num: ci + 1, title: T(ch.en) ?? ch.en, lessons };
  });
  const all = chapters.flatMap((c) => c.lessons); const open = all.filter((l) => l.open);
  return { app, lang, name: M.name, owner: M.owner, color: M.color, help: M.help, ui, chapters, total: all.length, count: open.length, steps: open.reduce((a, l) => a + l.steps.length + (l.ios?.length ?? 0), 0), missing: [...missing], tr: lang === 'en' ? null : W };
}

/* ---------- pages ---------- */
export function msgLandingMain(course, { href, crumbs, others = '' }) {
  const u = course.ui;
  return `<div class="page-head">
${crumbs}
<h1>${esc(u.title)}</h1>
<p class="lead">${esc(u.sub)}</p>
</div>
<p class="yt-count">${esc(fmt(u.count, { c: course.chapters.filter((c) => c.lessons.some((l) => l.open)).length, n: course.count }))}</p>
<p>${esc(u.intro)}</p>
<p class="step__note">${esc(u.picNote)}</p>
<div class="cats">
${course.chapters.filter((ch) => ch.lessons.some((l) => l.open)).map((ch) => `<section class="cat" id="c${two(ch.num)}"><h2 class="cat__h"><span class="num">${two(ch.num)}</span> ${esc(ch.title)} <small>${esc(fmt(u.lessons, { n: ch.lessons.filter((l) => l.open).length }))}</small></h2>
<ul class="lessons">${ch.lessons.filter((l) => l.open).map((l) => `<li><a href="${href(l)}">${esc(l.title)}<span>${esc(fmt(u.steps, { n: l.steps.length }))}</span></a></li>`).join('')}</ul></section>`).join('\n')}
</div>
${others}`;
}

const drawing = (course, st, dir) => {
  setMsgApp(course.app); setMsgTranslator(course.tr, { dir });
  const r = renderMessenger(st.screen, st.target ?? undefined);
  setMsgTranslator(null);
  return r.svg.replace('aria-hidden="true"', 'aria-hidden="true" class="pic__svg"');
};
export function msgLessonMain(course, item, { crumbs, ui, next, related, dir = 'ltr' }) {
  const u = course.ui;
  const card = (st, i, n) => `<li class="step" id="step-${i + 1}">
  <p class="step__no">${ui.stepOf(i + 1, n)}</p>
  <h2 class="step__text">${esc(st.text)}</h2>
  ${st.hint ? `<p class="step__hint">${esc(st.hint)}</p>` : ''}
  <figure class="pic" role="img" aria-label="${esc(fmt(u.alt, { app: course.name, x: st.text }))}">${drawing(course, st, dir)}</figure>
</li>`;
  const ol = (steps) => `<ol class="steps" data-steps>\n${steps.map((st, i) => card(st, i, steps.length)).join('\n')}\n</ol>`;
  const body = item.ios
    ? `<div class="os-pick" role="group" aria-label="${esc(u.osPick)}" data-os-pick hidden><span class="os-pick__label">${esc(u.osPick)}</span><button type="button" class="btn" data-os="android" aria-pressed="true">${esc(u.galaxy)}</button><button type="button" class="btn" data-os="ios" aria-pressed="false">${esc(u.iphone)}</button></div>
<section class="os-list" data-os-list="android"><h2 class="os-list__h">${esc(u.galaxy)}</h2>
${ol(item.steps)}
</section>
<section class="os-list" data-os-list="ios"><h2 class="os-list__h">${esc(u.iphone)}</h2>
${ol(item.ios)}
</section>`
    : `<p class="os-same">${esc(u.same)}</p>\n${ol(item.steps)}`;
  const practice = item.card ? `<section class="hc-practice"><h2>${esc(u.practiceH)}</h2><p>${esc(fmt(u.practice, { app: course.name }))}</p><p><a class="btn btn--primary" href="${hellocardUrl(course.lang)}" rel="noopener" target="_blank">${esc(u.practiceBtn)}</a></p></section>` : '';
  return `${crumbs}
<h1>${esc(item.title)}</h1>
${item.note ? `<p class="step__note">${esc(item.note)}</p>` : ''}
${body}
<div class="tools" hidden>
  <button type="button" class="btn" data-restart>${ui.restart}</button>
  <button type="button" class="btn" data-all aria-pressed="false">${ui.all}</button>
</div>
<p class="step__note" data-novoice hidden role="status">${esc(u.noVoice)}</p>
${item.caution ? `<p class="step__note step__note--warn">${esc(item.caution)}</p>` : ''}
${practice}
<p class="finish" data-finish hidden>${ui.finished}${next ? ` ${ui.nextLesson} <a href="${next.href}">${esc(next.title)}</a>` : ''}</p>
<p class="pic-note">${esc(u.picNote)}</p>
<details class="meta"><summary>${ui.sources}</summary>
  <p>${ui.reviewed}: ${CHECKED}</p>
  <ul>${course.help.map((x) => `<li><a href="${esc(x.url)}" rel="noopener" target="_blank">${esc(x.label)}</a></li>`).join('')}</ul>
</details>
${related && related.items.length ? `<section class="popular"><h2>${esc(related.title)}</h2><ul class="lessons">${related.items.map((x) => `<li><a href="${x.href}">${esc(x.title)}</a></li>`).join('')}</ul></section>` : ''}
</main>
<nav class="bar" aria-label="${ui.stepsNav}" hidden>
  <button type="button" class="btn" data-prev>${ui.prev}</button>
  <button type="button" class="btn" data-listen data-stop-label="${esc(u.stop)}">${ui.listen}</button>
  <button type="button" class="btn btn--primary" data-next data-next-label="${ui.next}" data-done-label="${ui.done}">${ui.next}</button>
</nav>`;
}
export const msgDisclaimer = (course) => fmt(course.ui.disclaimer, { app: course.name, owner: course.owner });
const fitDesc = (d) => { let o = d.replace(/\s+/g, ' ').trim().slice(0, 155); while (esc(o).length > 158) o = o.slice(0, -1); return o; };
export const msgSeoDesc = (course) => fitDesc(course.ui.seoDesc);
export const msgLessonDesc = (course, item) => fitDesc(`${item.title} — ${course.ui.title}. ${item.steps.map((s) => s.text).join(' ')}`);
export const msgLessonTitle = (course, item) => (item.title.includes(course.name) || (course.lang === 'zh-Hans' && item.title.includes('微信')) ? item.title : `${item.title} — ${course.ui.title}`);

/* ---------- CLI: node scripts/build-messenger.mjs strings <app> | stats ---------- */
if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, app] = process.argv.slice(2);
  if (cmd === 'strings') {
    const { sentences, words } = collect(app);
    console.log(JSON.stringify({ sentences, words }, null, 1));
  } else {
    for (const a of Object.keys(MESSENGERS)) for (const lang of MESSENGERS[a].langs) {
      const c = await msgCourse(a, lang);
      console.log(a, lang, c ? `${c.count}/${c.total} lessons, ${c.steps} steps, missing ${c.missing.length}` : 'no file');
      if (c && process.argv.includes('-v')) console.log(c.missing.join('\n'));
    }
  }
}
