// YouTube course (Korean site + every global language site) — 20 chapters, 100 lessons.
// - Lesson text: data/youtube/lessons-a.mjs + lessons-b.mjs (Korean and English written together).
// - Screens: assets/youtube-screens.js draws example screens in code (no logos, “example screen for learning” on every picture).
// - Other languages: data/youtube/i18n/<lang>.txt, "N|text" with the numbers of en.txt (made by `node scripts/build-youtube.mjs strings`).
//   Korean uses only the screen words and page words from ko.txt; its sentences are written in the lesson files.
// - Galaxy (Android) and iPhone: a lesson with `ios` steps shows both, with a switch; otherwise it says the steps are the same.
// - '$MSG' in a lesson = the messenger of the site: KakaoTalk (Korean site), WhatsApp (global sites).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { CHAPTERS_A } from '../data/youtube/lessons-a.mjs';
import { CHAPTERS_B } from '../data/youtube/lessons-b.mjs';
import { renderYouTube, setYtTranslator } from '../assets/youtube-screens.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const two = (n) => String(n).padStart(2, '0');
const fmt = (t, o) => String(t).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
export const CHECKED = '2026-11-29';
export const SOURCES = [
  { label: 'YouTube 고객센터 (YouTube Help)', url: 'https://support.google.com/youtube/' },
  { label: 'YouTube Studio 고객센터', url: 'https://support.google.com/youtube/topic/9257498' },
];
export const CHAPTERS = [...CHAPTERS_A, ...CHAPTERS_B].map((ch, i) => ({ ...ch, num: i + 1 }));
/** chapter groups (as in the course plan): basics 1–5, everyday 6–12, safety 13–16, creating 17–20 */
export const GROUPS = [['basic', 1, 5], ['life', 6, 12], ['safety', 13, 16], ['create', 17, 20]];
const msgOf = (lang) => (lang === 'ko' ? 'KakaoTalk' : 'WhatsApp');
const sub = (x, lang) => (x == null ? x : JSON.parse(JSON.stringify(x).replaceAll('$MSG', msgOf(lang))));

/* ---------- page words (English base; Korean below; other languages from <lang>.txt @ui.*) ---------- */
export const YT_EN = {
  title: 'How to Use YouTube', sub: 'From music and videos to your own YouTube channel',
  seoTitle: 'How to Use YouTube | Free YouTube Tutorial for Beginners & Seniors | DigiStep365',
  seoDesc: 'Free YouTube user guide for beginners and seniors: install the app, watch videos, listen to music, subscribe, captions, Shorts and your own channel.',
  disclaimer: 'DigiStep365 is an independent educational website and is not affiliated with, sponsored, or endorsed by YouTube or Google. YouTube is a trademark of Google LLC.',
  picNote: 'The pictures are example screens drawn for learning, not the real app. Menu names and positions may differ slightly by phone, country and app version.',
  galaxy: 'Galaxy (Android)', iphone: 'iPhone', osPick: 'Choose your phone', same: 'The steps are the same on Galaxy and iPhone.',
  premium: 'YouTube Premium (paid)', stop: 'Stop', noVoice: 'This device has no voice for this language. Please read the text instead.',
  lessons: '{n} lessons', steps: '{n} steps', count: '{c} chapters · {n} lessons', toc: 'All lessons',
  basic: 'Basics', life: 'Everyday use', safety: 'Safety and settings', create: 'Creating videos',
  intro: 'Start from the first lesson, or pick any lesson you need. Each lesson shows one action per step.',
  card: 'From music and videos to your own YouTube channel',
  alt: 'Example YouTube screen: {x}',
};
export const YT_KO = {
  title: '유튜브 사용법', sub: '음악 듣기, 동영상 보기부터 나만의 유튜브 채널 만들기까지',
  seoTitle: '유튜브 사용법 | 초보자를 위한 무료 유튜브 사용설명서 | DigiStep365',
  seoDesc: '유튜브 설치, 동영상 검색, 음악 듣기, 구독, 자막, 쇼츠부터 채널 만들기까지 그림과 음성으로 배우는 무료 유튜브 사용법.',
  disclaimer: 'DigiStep365는 독립적인 무료 교육 홈페이지이며 YouTube·Google과 제휴하거나 후원·보증을 받지 않습니다. YouTube는 Google LLC의 상표입니다.',
  picNote: '그림은 배우기 위해 그린 예시 화면이며 실제 앱 화면이 아니에요. 휴대전화·나라·앱 버전에 따라 메뉴 이름과 위치가 조금 다를 수 있어요.',
  galaxy: '갤럭시(안드로이드)', iphone: '아이폰', osPick: '내 휴대전화 고르기', same: '갤럭시와 아이폰에서 방법이 같아요.',
  premium: '유튜브 프리미엄(유료)', stop: '멈추기', noVoice: '이 기기에는 한국어 음성이 없어 소리로 들을 수 없어요. 글을 읽어 주세요.',
  lessons: '{n}개', steps: '{n}단계', count: '{c}개 목차 · {n}개 수업', toc: '전체 목차',
  basic: '기초 과정', life: '생활 활용 과정', safety: '안전 및 관리 과정', create: '유튜브 창작 과정',
  intro: '첫 수업부터 차례로 배우거나, 필요한 수업만 골라 보세요. 한 단계에 한 가지 동작만 알려 드려요.',
  card: '음악 듣기, 동영상 보기부터 나만의 유튜브 채널 만들기까지',
  alt: '유튜브 예시 화면: {x}',
};
const FIXED = { tap: 'Tap “{x}”.', on: 'Turn on “{x}”.', pick: 'Choose “{x}”.' };

/* ---------- translations ---------- */
const I18N = new URL('../data/youtube/i18n/', import.meta.url);
/** names, numbers and handles drawn as they are */
const PASS_KEEP = new Set(['YouTube', 'YouTube Studio', 'Google Play', 'App Store', 'Play Store', 'Chrome', 'Safari', 'WhatsApp', 'Mina Song', 'Maria', 'John', 'Anna Lee', 'Anna’s Garden', 'anna@example.com', 'Spam Account 77', '한국어', 'English', 'Español']);
export const isPass = (s) => PASS_KEEP.has(s) || /^[\d\s:.,+·%()x/-]+$/.test(s) || /^@[\w.]+$/.test(s);

/** every English string of the course, in a stable order: [key, text] */
export function collect() {
  const rows = [];
  const seen = new Set();
  const add = (k, v) => { if (!v) return; const id = k.startsWith('@') ? k : `${k}|${v}`; if (seen.has(id)) return; seen.add(id); rows.push([k, v]); };
  for (const [k, v] of Object.entries(FIXED)) add(`@${k}`, v);
  for (const [k, v] of Object.entries(YT_EN)) add(`@ui.${k}`, v);
  for (const ch of CHAPTERS) add(`#ch:${ch.key}`, ch.en);
  for (const ch of CHAPTERS) for (const l of ch.lessons) add(`#t:${l.slug}`, l.en);
  const words = new Set();
  setYtTranslator((x) => { words.add(x); return x; });
  for (const ch of CHAPTERS) for (const l of ch.lessons) {
    for (const st of [...l.steps, ...(l.ios ?? [])]) {
      if (!st.tpl) add('#s', st.en);
      if (st.hen) add('#h', st.hen);
      for (const lang of ['ko', 'en']) { renderYouTube(sub(st.s, lang)); if (st.word) words.add(st.word.replace('$MSG', msgOf(lang))); }
    }
    if (l.note) add('#n', l.note[1]);
    if (l.caution) add('#c', l.caution[1]);
  }
  setYtTranslator(null);
  for (const w of words) if (/\p{L}/u.test(w) && !isPass(w)) add('#w', w);
  return rows;
}

const DICT = new Map();
/** one language: { ui, ch, t, s, h, n, c, w, fixed, missing, total } or null */
export function loadLang(lang) {
  if (DICT.has(lang)) return DICT.get(lang);
  const f = new URL(`${lang}.txt`, I18N);
  if (!existsSync(f)) { DICT.set(lang, null); return null; }
  const keys = readFileSync(new URL('keys.txt', I18N), 'utf8').trim().split('\n').map((x) => x.split('|')[1]);
  const en = readFileSync(new URL('en.txt', I18N), 'utf8').trim().split('\n').map((x) => x.slice(x.indexOf('|') + 1));
  const tr = new Map(readFileSync(f, 'utf8').split('\n').filter((x) => x.includes('|')).map((x) => { const i = x.indexOf('|'); return [Number(x.slice(0, i)), x.slice(i + 1).trim()]; }).filter(([n, v]) => n && v));
  const d = { ui: {}, fixed: {}, ch: {}, t: {}, s: {}, h: {}, n: {}, c: {}, w: {}, missing: [], total: keys.length };
  keys.forEach((k, i) => {
    const v = tr.get(i + 1);
    if (!v) { d.missing.push(i + 1); return; }
    if (k.startsWith('@ui.')) d.ui[k.slice(4)] = v;
    else if (k.startsWith('@')) d.fixed[k.slice(1)] = v;
    else if (k.startsWith('#ch:')) d.ch[k.slice(4)] = v;
    else if (k.startsWith('#t:')) d.t[k.slice(3)] = v;
    else d[k[1]][en[i]] = v;
  });
  DICT.set(lang, d);
  return d;
}
/** screen-word translator for one language (null = English) */
export const wordTr = (lang) => { if (lang === 'en') return null; const d = loadLang(lang); return d ? (x) => d.w[x] ?? x : null; };
export const ytLangs = () => ['en', ...readdirLangs()];
function readdirLangs() {
  try { return readFileSync(new URL('langs.txt', I18N), 'utf8').trim().split(/\s+/).filter(Boolean); } catch { return []; }
}

/* ---------- Korean particles ---------- */
const josa = (w, a, b) => {
  const ch = String(w).trim().slice(-1);
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 ? a : b;
  if (/[0-9]/.test(ch)) return '을(를)';
  return /[aeiouysxz]/i.test(ch) ? b : a;
};
const KO_TPL = { tap: (w) => `“${w}”${josa(w, '을', '를')} 누르세요.`, on: (w) => `“${w}”${josa(w, '을', '를')} 켜세요.`, pick: (w) => `“${w}”${josa(w, '을', '를')} 고르세요.` };

/** text of one step in one language (null when a translation is missing) */
function stepText(st, lang, d) {
  const word = st.word?.replace('$MSG', msgOf(lang));
  if (lang === 'ko') {
    if (st.tpl) return { text: KO_TPL[st.tpl](d?.w[word] ?? word), hint: st.hko ?? '' };
    return { text: st.ko, hint: st.hko ?? '' };
  }
  if (lang === 'en') return { text: st.tpl ? fmt(FIXED[st.tpl], { x: word }) : st.en, hint: st.hen ?? '' };
  const text = st.tpl ? (d.fixed[st.tpl] ? fmt(d.fixed[st.tpl], { x: isPass(word) ? word : d.w[word] }) : null) : d.s[st.en];
  if (!text || (st.tpl && !isPass(word) && !d.w[word])) return null;
  if (st.hen && !d.h[st.hen]) return null;
  return { text, hint: st.hen ? d.h[st.hen] : '' };
}

/** the course in one language: chapters with lessons whose text exists in that language */
export function ytCourse(lang) {
  const d = lang === 'en' ? null : loadLang(lang);
  if (lang !== 'en' && !d) return null;
  const ui = lang === 'ko' ? YT_KO : lang === 'en' ? YT_EN : { ...YT_EN, ...d.ui };
  const chapters = CHAPTERS.map((ch) => {
    const title = lang === 'ko' ? ch.ko : lang === 'en' ? ch.en : d.ch[ch.key];
    const lessons = ch.lessons.map((l) => {
      const tt = lang === 'ko' ? l.ko : lang === 'en' ? l.en : d.t[l.slug];
      const view = (arr) => arr.map((st) => { const t = stepText(st, lang, d); return t && { ...t, screen: sub(st.s, lang), target: st.t ? st.t.replace('$MSG', msgOf(lang)) : null }; });
      const steps = view(l.steps); const ios = l.ios ? view(l.ios) : null;
      const note = l.note ? (lang === 'ko' ? l.note[0] : lang === 'en' ? l.note[1] : d.n[l.note[1]]) : '';
      const caution = l.caution ? (lang === 'ko' ? l.caution[0] : lang === 'en' ? l.caution[1] : d.c[l.caution[1]]) : '';
      const ok = tt && steps.every(Boolean) && (!ios || ios.every(Boolean)) && (!l.note || note) && (!l.caution || caution);
      return { slug: l.slug, title: tt ?? l.en, steps, ios, note, caution, prem: !!l.prem, open: !!ok };
    });
    return { key: ch.key, num: ch.num, title: title ?? ch.en, lessons };
  });
  const all = chapters.flatMap((c) => c.lessons);
  const open = all.filter((l) => l.open);
  return { lang, ui, chapters, total: all.length, count: open.length, steps: open.reduce((a, l) => a + l.steps.length + (l.ios?.length ?? 0), 0), tr: lang === 'en' ? null : (x) => d?.w[x] ?? x };
}

/* ---------- pages ---------- */
/** table of contents (course landing) */
export function ytLandingMain(course, { href, crumbs, head }) {
  const u = course.ui;
  const groups = GROUPS.map(([g, a, b]) => ({ g, chapters: course.chapters.filter((c) => c.num >= a && c.num <= b) }));
  return `<div class="page-head">
${crumbs}
<h1>${esc(u.title)}</h1>
<p class="lead">${esc(u.sub)}</p>
${head ?? ''}
</div>
<p class="yt-count">${esc(fmt(u.count, { c: course.chapters.length, n: course.count }))}</p>
<p>${esc(u.intro)}</p>
<p class="step__note">${esc(u.picNote)}</p>
${groups.map(({ g, chapters }) => `<section class="yt-group" aria-labelledby="g-${g}"><h2 id="g-${g}" class="yt-group__h">${esc(u[g])}</h2>
<div class="cats">
${chapters.map((ch) => `<section class="cat" id="c${two(ch.num)}"><h3><span class="num">${two(ch.num)}</span> ${esc(ch.title)} <small>${esc(fmt(u.lessons, { n: ch.lessons.filter((l) => l.open).length }))}</small></h3>
<ul class="lessons">${ch.lessons.filter((l) => l.open).map((l) => `<li><a href="${href(l)}">${esc(l.title)}<span>${l.prem ? `<em class="yt-paid">${esc(u.premium)}</em> ` : ''}${esc(fmt(u.steps, { n: l.steps.length }))}</span></a></li>`).join('')}</ul></section>`).join('\n')}
</div></section>`).join('\n')}`;
}

const drawing = (st, lang, dir) => {
  setYtTranslator(lang === 'en' ? null : wordTr(lang), { dir });
  const r = renderYouTube(st.screen, st.target ?? undefined);
  setYtTranslator(null);
  return r.svg.replace('aria-hidden="true"', 'aria-hidden="true" class="pic__svg"');
};
/** one lesson page body */
export function ytLessonMain(course, item, { crumbs, ui, next, related, alt, dir = 'ltr' }) {
  const u = course.ui; const lang = course.lang;
  const card = (st, i, n) => `<li class="step" id="step-${i + 1}">
  <p class="step__no">${ui.stepOf(i + 1, n)}</p>
  <h2 class="step__text">${esc(st.text)}</h2>
  ${st.hint ? `<p class="step__hint">${esc(st.hint)}</p>` : ''}
  <figure class="pic" role="img" aria-label="${esc(fmt(alt, { x: st.text }))}">${drawing(st, lang, dir)}</figure>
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
  return `${crumbs}
<h1>${esc(item.title)}</h1>
${item.prem ? `<p class="yt-paid yt-paid--box">${esc(u.premium)}</p>` : ''}
${item.note ? `<p class="step__note">${esc(item.note)}</p>` : ''}
${body}
<div class="tools" hidden>
  <button type="button" class="btn" data-restart>${ui.restart}</button>
  <button type="button" class="btn" data-all aria-pressed="false">${ui.all}</button>
</div>
<p class="step__note" data-novoice hidden role="status">${esc(u.noVoice)}</p>
${item.caution ? `<p class="step__note step__note--warn">${esc(item.caution)}</p>` : ''}
<p class="finish" data-finish hidden>${ui.finished}${next ? ` ${ui.nextLesson} <a href="${next.href}">${esc(next.title)}</a>` : ''}</p>
<p class="pic-note">${esc(u.picNote)}</p>
<details class="meta"><summary>${ui.sources}</summary>
  <p>${ui.reviewed}: ${CHECKED}</p>
  <ul>${SOURCES.map((x) => `<li><a href="${esc(x.url)}" rel="noopener" target="_blank">${esc(x.label)}</a></li>`).join('')}</ul>
</details>
${related && related.items.length ? `<section class="popular"><h2>${esc(related.title)}</h2><ul class="lessons">${related.items.map((x) => `<li><a href="${x.href}">${esc(x.title)}</a></li>`).join('')}</ul></section>` : ''}
</main>
<nav class="bar" aria-label="${ui.stepsNav}" hidden>
  <button type="button" class="btn" data-prev>${ui.prev}</button>
  <button type="button" class="btn" data-listen data-stop-label="${esc(u.stop)}">${ui.listen}</button>
  <button type="button" class="btn btn--primary" data-next data-next-label="${ui.next}" data-done-label="${ui.done}">${ui.next}</button>
</nav>`;
}
/** landing description for search: ≤ 160 characters; long translations keep their first clause */
export const ytSeoDesc = (course) => {
  let d = course.ui.seoDesc;
  if (d.length <= 160) return d;
  d = d.split(/ — |——|—/)[0].trim();
  if (d.length <= 160) return d;
  const cut = d.slice(0, 157); const i = Math.max(cut.lastIndexOf(','), cut.lastIndexOf('،'), cut.lastIndexOf('、'), cut.lastIndexOf('，'));
  return `${(i > 60 ? cut.slice(0, i) : cut).trim()}…`;
};
/** search description, ≤ 158 characters after HTML escaping */
const fitDesc = (d) => { let o = d.replace(/\s+/g, ' ').trim().slice(0, 155); while (esc(o).length > 158) o = o.slice(0, -1); return o; };
export const ytLessonDesc = (course, item) => fitDesc(`${item.title} — ${course.ui.title}. ${item.steps.map((s) => s.text).join(' ')}`);
/** search title for a lesson: the course name is added when the lesson title does not already say YouTube */
export const ytLessonTitle = (course, item) => (/YouTube|유튜브|ユーチューブ|ютуб/i.test(item.title) ? item.title : `${item.title} — ${course.ui.title}`);

/* ---------- CLI: node scripts/build-youtube.mjs strings | stats ---------- */
if (import.meta.url === `file://${process.argv[1]}`) {
  const cmd = process.argv[2];
  if (cmd === 'strings') {
    const fresh = collect();
    let rows = fresh;
    const enF = new URL('en.txt', I18N); const kF = new URL('keys.txt', I18N);
    if (existsSync(enF)) {
      const en = readFileSync(enF, 'utf8').trim().split('\n').map((x) => x.slice(x.indexOf('|') + 1));
      const keys = readFileSync(kF, 'utf8').trim().split('\n').map((x) => x.split('|')[1]);
      const old = keys.map((k, i) => [k, en[i]]);
      const id = ([k, v]) => (k.startsWith('@') ? k : `${k}|${v}`);
      const have = new Set(old.map(id));
      const freshMap = new Map(fresh.filter(([k]) => k.startsWith('@')).map(([k, v]) => [k, v]));
      rows = [...old.map(([k, v]) => [k, freshMap.get(k) ?? v]), ...fresh.filter((r) => !have.has(id(r)))];
    }
    writeFileSync(enF, `${rows.map(([, v], i) => `${i + 1}|${v}`).join('\n')}\n`);
    writeFileSync(kF, `${rows.map(([k], i) => `${i + 1}|${k}`).join('\n')}\n`);
    console.log('strings', rows.length, 'by kind', Object.entries(rows.reduce((a, [k]) => { const t = k.startsWith('@') ? '@' : k.split(/[:|]/)[0]; a[t] = (a[t] ?? 0) + 1; return a; }, {})).map(([k, v]) => `${k}=${v}`).join(' '));
  } else {
    for (const lang of ['ko', 'en', ...readdirLangs()]) { const c = ytCourse(lang); console.log(lang, c ? `${c.count}/${c.total} lessons, ${c.steps} steps` : 'no file', lang !== 'en' && loadLang(lang) ? `missing ${loadLang(lang).missing.length}` : ''); }
  }
}
