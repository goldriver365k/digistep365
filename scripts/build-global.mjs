// Builds the global (DigiStep365) static pages for every language in LOCALES:
//   /<lang>/, /<lang>/galaxy/, /<lang>/galaxy/<slug>/, /<lang>/privacy/  +  /admin/, sitemap.xml, robots.txt
// Real URLs per page (not hash routes), hreflang links between languages that have the same lesson.
// Run: node scripts/build-global.mjs   (output is committed; Netlify keeps deploying the folder as is)
import { mkdirSync, writeFileSync, rmSync, readFileSync, readdirSync } from 'node:fs';
import { CHAPTERS } from '../data/galaxy/index.js';
import { metaOf } from '../data/galaxy/meta.js';
import { BASE } from '../data/galaxy/helpers.js';
import { SITE_URL, LANGUAGES, BRAND_TAGLINE } from '../i18n/languages.js';
import { SITE_CONFIG, naverCodes } from '../i18n/site-config.js';
import { renderScreen, setTranslator } from '../assets/screens.js';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { siteFooter, FOOTER, CONTACT_EMAIL, TERMS_DATE, PRIVACY_DATE } from '../i18n/footer.js';
import { buildKakaotalk } from './build-kakaotalk.mjs';
import { buildWhatsapp, waCourse, loadCatalog as loadWaCatalog } from './build-whatsapp.mjs';
import { renderWhatsApp, setWaTranslator } from '../assets/whatsapp-screens.js';
import { iphoneCourse, landingMain, lessonMain, lessonDesc, buildIphone, IP_TEXT } from './build-iphone.mjs';
import { MESSENGERS, msgCourse, msgLandingMain, msgLessonMain, msgDisclaimer, msgSeoDesc, msgLessonDesc, msgLessonTitle, primaryOf, REGION_MESSENGER } from './build-messenger.mjs';
import { ytCourse, ytLandingMain, ytLessonMain, ytLessonDesc, ytLessonTitle, ytSeoDesc } from './build-youtube.mjs';
import { hasCourse } from '../i18n/regions.js';
import { deviceSection } from '../i18n/device-strings.js';
import { applyEdits } from '../i18n/edits.js';
import { UI_EXTRA, SEO } from '../i18n/ui-extra.js';
import { buildKo, koLessonPath } from './build-ko.mjs';
import { trackingCsp } from './tracking-csp.mjs';
import { HOME_SEO as GLOBAL_HOME_SEO } from '../i18n/global-seo.js';
import { heroInner, heroNum, homeCards, HOME_CARDS } from '../i18n/home-hero.js';

/** Languages built here: every language in i18n/languages.js (except ko) that has a folder i18n/<code>/ with ui.js. en is x-default. */
const CODES = LANGUAGES.map((l) => l.code).filter((c) => c !== 'ko' && existsSync(new URL(`../i18n/${c}/ui.js`, import.meta.url)));
export const LOCALES = Object.fromEntries(await Promise.all(CODES.map(async (code) => {
  const imp = (f) => import(`../i18n/${code}/${f}.js`);
  const [ui, G, rv, terms] = await Promise.all([imp('ui'), imp('galaxy'), imp('review'), imp('screen-terms')]);
  const meta = LANGUAGES.find((l) => l.code === code);
  // 관리자 화면에서 고친 내용(i18n/<code>/edits.json)을 덮어쓴다
  const editsFile = new URL(`../i18n/${code}/edits.json`, import.meta.url);
  const raw = existsSync(editsFile) ? JSON.parse(readFileSync(editsFile, 'utf8')) : {};
  const ed = applyEdits(G, rv.REVIEWED, raw);
  return [code, { code, name: meta.name, og: meta.og, speech: meta.speech, dir: meta.dir, wrap: meta.wrap, UI: { ...ui.UI, ...(UI_EXTRA[code] ?? {}) }, G: ed.G, REVIEWED: ed.REVIEWED, REPO_REVIEWED: rv.REVIEWED, EDITED: new Set(ed.edited), tr: terms.tr }];
})));
const enG = LOCALES.en.G;
const DEFAULT = 'en';

const HANGUL = /[가-힣ㄱ-ㆎ]/;
const VERSION = readFileSync(new URL('../assets/version.js', import.meta.url), 'utf8').match(/'([\d.]+)'/)[1];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const two = (n) => String(n).padStart(2, '0');
const GA = SITE_CONFIG.ga4Id;
const GTM = SITE_CONFIG.gtmId;
const AN = Boolean(GA || GTM); // 방문 통계(GA4 또는 GTM) 켜짐

/** Lessons of the global site: Korean lessons minus Korea-only ones, plus global-only lessons (English master list). */
function masterLessons() {
  const extra = enG.EXTRA ?? [];
  return CHAPTERS.map((ch) => ({
    ch,
    lessons: [
      ...ch.lessons.filter((l) => metaOf(l.id).region !== 'KR'),
      ...extra.filter((x) => x.chapter === ch.num).map((x) => ({ id: x.id, cards: x.cards ?? [], src: x.src, extra: true })),
    ],
  }));
}

/** For one language: every global lesson with its title [slug, title] and steps (if translated). */
export function globalLessons(lang = DEFAULT) {
  const { G } = LOCALES[lang];
  return masterLessons().map(({ ch, lessons }) => ({
    ch,
    lessons: lessons.map((l) => ({ l, t: G.TITLES[l.id], en: G.LESSONS[l.id] })),
  }));
}

/** Paths of a lesson in every language that has it (for hreflang). */
const KO_GALAXY = new Set(CHAPTERS.flatMap((c) => c.lessons.map((l) => l.id)));
function lessonAlternates(id) {
  const out = KO_GALAXY.has(id) ? { ko: koLessonPath('galaxy', id) } : {};
  for (const [code, L] of Object.entries(LOCALES)) if (L.G.LESSONS[id] && L.G.TITLES[id]) out[code] = `/${seg(code)}/galaxy/${L.G.TITLES[id][0]}/`;
  return out;
}
const KO_EQUIV = { '': '/', 'galaxy/': '/learn/galaxy/', 'privacy/': '/privacy/', 'terms/': '/terms/' };
/** 주소에 쓰는 언어 폴더 이름: 넷리파이는 대문자 주소를 소문자로 301 이동시키므로 처음부터 소문자(zh-Hans → zh-hans). hreflang 값은 그대로 */
export const seg = (code) => code.toLowerCase();
/** 첫 화면을 검색에 노출하는 언어: 공개 아이폰·WhatsApp 수업이 있을 때 */
const homeIndexable = (c) => Boolean(IP_ALL?.[c]?.count || WA_ALL?.[c]?.count);
const allLangs = (suffix) => ({ ...(KO_EQUIV[suffix] ? { ko: KO_EQUIV[suffix] } : {}), ...Object.fromEntries(Object.keys(LOCALES).map((c) => [c, `/${seg(c)}/${suffix}`])) });

/* ---------- page parts (use the current language L) ---------- */
let L = LOCALES[DEFAULT];
const stats = {};

/** 단계 문장에 따옴표로 적힌 이름이 하나뿐이면 그것(예: ‘Connect’, 「設定」, «الإعدادات»)을 돌려준다 */
// ’ 뒤에 글자가 이어지면 따옴표가 아니라 아포스트로피(l’écran, dell’app)다
const QUOTED = /‘(.{1,60}?)’(?!\p{L})|«\s?([^»]{1,60}?)\s?»|「([^」]{1,60})」|“([^”]{1,60})”/gu;
export function quotedName(text) {
  const all = [...String(text ?? '').matchAll(QUOTED)].map((m) => (m[1] ?? m[2] ?? m[3] ?? m[4]).trim());
  return all.length === 1 ? all[0] : null;
}
const KEEP_SHORT = new Set(['5초']); // 선택지 모양(2s·5s·10s)을 그대로 둔다
const normName = (s) => s.toLocaleLowerCase().replace(/[‘’“”«»「」『』"'()（）.。,…]/g, '').replace(/\s+/g, ' ').trim();

/** 연습 그림. stepText를 주면, 그림 속 누를 곳 이름이 단계 문장의 따옴표 이름과 다를 때 문장 쪽에 맞춘다
 *  (한국어 한 낱말이 여러 뜻일 때: 연결 = Connections/Connect, 알림 = Notifications/Reminder 등) */
function picture(card, stepText) {
  const st = stats[L.code];
  st.steps++;
  if (!card || card.photo) return '';
  let label = card.target ? L.tr(card.target) : '';
  const q = quotedName(stepText);
  if (card.target && q && !/^[0-9０-９২-৯٠-٩]+$/.test(q) && normName(q) !== normName(label) && !KEEP_SHORT.has(card.target)) {
    label = q;
    st.aligned = (st.aligned ?? 0) + 1;
    if (process.env.ALIGN_LOG) console.error(`ALIGN ${L.code} ${card.target} | ${L.tr(card.target)} → ${q}`);
    setTranslator((ko) => (ko === card.target ? q : L.tr(ko)), { locale: L.code, ...(L.wrap ?? {}) });
  }
  const pic = renderScreen(card.screen, card.target, card.action);
  setTranslator(L.tr, { locale: L.code, ...(L.wrap ?? {}) });
  const texts = [...pic.svg.matchAll(/>([^<>]+)</g)].map((m) => m[1]);
  if (texts.some((t) => HANGUL.test(t))) return ''; // never show a half-translated picture
  st.pictures++;
  const t = pic.target;
  const name = label && !HANGUL.test(label) ? label : '';
  const alt = L.UI.pictureAlt(Boolean(t), name);
  let svg = pic.svg;
  if (t && card.done === 'practice') {
    svg = svg.replace('</svg>', `<rect class="hit" data-hit x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="transparent"/></svg>`);
  }
  return `<figure class="pic${card.done === 'practice' && t ? ' pic--practice' : ''}" role="img" aria-label="${esc(alt)}">${svg.replace('aria-hidden="true"', 'aria-hidden="true" class="pic__svg"')}</figure>`;
}

function head({ title, desc, path, index, crumbs, alternates, ld: extra }) {
  const { UI } = L;
  const url = `${SITE_URL}${path}`;
  const crumbLd = crumbs && { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE_URL}${p}` })) };
  const nodes = [crumbLd, ...[].concat(extra ?? [])].filter(Boolean);
  const ld = nodes.length ? { '@context': 'https://schema.org', '@graph': nodes } : null;
  const alts = alternates ?? { [L.code]: path };
  const xdef = alts[DEFAULT] ?? path;
  return `<!doctype html>
<html lang="${L.code}" dir="${LANGUAGES.find((x) => x.code === L.code)?.dir ?? 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="speech-lang" content="${L.speech ?? L.code}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${trackingCsp("default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'", SITE_CONFIG)}">
${GTM ? `<meta name="gtm-id" content="${esc(GTM)}">\n${SITE_CONFIG.gtmId2 && SITE_CONFIG.gtmId2 !== GTM ? `<meta name="gtm-id-2" content="${esc(SITE_CONFIG.gtmId2)}">\n` : ''}` : GA ? `<meta name="ga4-id" content="${esc(GA)}">\n` : ''}${SITE_CONFIG.searchConsole ? `<meta name="google-site-verification" content="${esc(SITE_CONFIG.searchConsole)}">\n` : ''}${naverCodes(SITE_CONFIG).map((v) => `<meta name="naver-site-verification" content="${esc(v)}">\n`).join('')}${SITE_CONFIG.bingVerification ? `<meta name="msvalidate.01" content="${esc(SITE_CONFIG.bingVerification)}">\n` : ''}<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${index ? '' : '<meta name="robots" content="noindex, follow">\n'}<link rel="canonical" href="${url}">
${Object.entries(alts).map(([c, p]) => `<link rel="alternate" hreflang="${c}" href="${SITE_URL}${p}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE_URL}${xdef}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${UI.brand}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}/assets/og-image-en.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="DigiStep365 — The digital world, made easy for everyone">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE_URL}/assets/og-image-en.png">
<meta property="og:locale" content="${L.og}">
<link rel="icon" href="/assets/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/tokens.css?v=${VERSION}">
<link rel="stylesheet" href="/assets/global.css?v=${VERSION}">
<link rel="stylesheet" href="/assets/hero.css?v=${VERSION}">
<link rel="stylesheet" href="/assets/footer.css?v=${VERSION}">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` : ''}<script src="/assets/global.js?v=${VERSION}" defer></script>
<script src="/assets/share.js?v=${VERSION}" defer></script>${AN ? `\n<script src="/assets/analytics.js?v=${VERSION}" defer></script>` : ''}
${UI.devicePicker ? `<script type="module" src="/assets/global-device.js?v=${VERSION}"></script>\n` : ''}</head>`;
}

function header() {
  const { UI } = L;
  return `<header class="top">
  <a class="brand" href="/${seg(L.code)}/"><img src="/assets/logo-mark.png" alt="" width="40" height="43"><span><b>Digi<i>Step</i>365</b><small lang="en">${BRAND_TAGLINE}</small></span></a>
  <div class="size" role="group" aria-label="${UI.textSize}">${Object.entries(UI.sizes).map(([k, v]) => `<button type="button" class="size--${k}" data-size="${k}" aria-pressed="${k === 'normal'}" aria-label="${esc(v)}" title="${esc(v)}"><span aria-hidden="true">A</span></button>`).join('')}</div>
</header>`;
}

function footer(draft, alternates = {}, note = '') {
  const { UI } = L;
  const langs = LANGUAGES.filter((x) => x.code !== 'ko').map((x) => {
    if (x.code === L.code) return `<b>${esc(x.name)}</b>`;
    const p = alternates[x.code];
    return p ? `<a href="${p}" hreflang="${x.code}" lang="${x.code}">${esc(x.name)}</a>` : `<span lang="${x.code}">${esc(x.name)}</span>`;
  });
  return `${siteFooter({
    lang: L.code,
    privacyHref: `/${seg(L.code)}/privacy/`,
    termsHref: `/${seg(L.code)}/terms/`,
    shareUrl: `${SITE_URL}/${seg(L.code)}/`,
    languagesLabel: UI.languages,
    langLinks: `${langs.join(' · ')} · <a href="${alternates.ko ?? '/'}" hreflang="ko" lang="ko">한국어</a>`,
    extra: `${note ? `<p class="draft brand-note">${esc(note)}</p>` : ''}`,
  })}
${AN ? `<div class="consent" data-consent hidden role="region" aria-label="${UI.consentLabel}"><p>${UI.consent}</p><div><button type="button" class="btn btn--primary" data-consent-yes>${UI.consentYes}</button><button type="button" class="btn" data-consent-no>${UI.consentNo}</button></div></div>` : ''}`;
}

const crumbNav = (crumbs) => `<nav class="crumbs" aria-label="${L.UI.breadcrumb}"><ol>${crumbs.map(([n, p], i) => i === crumbs.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${p}">${esc(n)}</a></li>`).join('')}</ol></nav>`;

function sourceLinks(lesson) {
  const { UI } = L;
  return lesson.src.map((s) => {
    const page = s.url.match(/#page=(\d+)/)?.[1];
    const host = new URL(s.url).host;
    const label = page ? UI.manualSrc(page) : host.includes('samsung') ? UI.supportSrc(host) : UI.otherSrc(host);
    return `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(label)}</a></li>`;
  }).join('');
}

const status = (id) => (L.REVIEWED[id] ? 'reviewed' : 'draft');

function lessonPage(ch, l, t, en, all) {
  const { UI, G } = L;
  const base = `/${seg(L.code)}/galaxy/`;
  const path = `${base}${t[0]}/`;
  const crumbs = [[UI.home, `/${seg(L.code)}/`], [UI.galaxy, base], [G.CATEGORIES[ch.num][0], `${base}#c${two(ch.num)}`], [t[1], path]];
  const n = en.steps.length;
  const sibling = all.filter((x) => x.en);
  const nextLesson = sibling[sibling.findIndex((x) => x.l.id === l.id) + 1];
  const alternates = lessonAlternates(l.id);
  const seo = SEO[L.code];
  const seoTitle = seo ? (l.id.startsWith('g22-') ? seo.help(t[1]) : seo.how(t[1])) : UI.lessonTitle(t[1]);
  // description = the lesson summary, then (while it fits in ~155 characters) its first step and the free-guide line, so short CJK summaries are not thin
  const joiner = seo?.join ?? ' ';
  let seoDesc = en.desc;
  for (const part of [en.steps[0]?.[0], seo?.tail]) if (part && seoDesc.length + joiner.length + part.length <= 155) seoDesc += joiner + part;
  const ld = { '@type': 'LearningResource', name: t[1], description: seoDesc, url: `${SITE_URL}${path}`, inLanguage: L.code, isAccessibleForFree: true, learningResourceType: 'Step-by-step guide', teaches: 'Samsung Galaxy', provider: { '@type': 'Organization', name: 'DigiStep365', url: `${SITE_URL}/` } };
  return `${head({ title: `${seoTitle} | ${UI.brand}`, desc: seoDesc, path, index: true, crumbs, alternates, ld })}
<body>
${header()}
<main class="page" id="main" data-lesson="${l.id}">
${crumbNav(crumbs)}
<h1>${esc(t[1])}</h1>
<p class="lead">${esc(en.desc)}</p>
${UI.devicePicker ? '<p class="support" data-support hidden></p>' : ''}
<ol class="steps" data-steps>
${en.steps.map(([text, hint, note], i) => `<li class="step" id="step-${i + 1}">
  <p class="step__no">${UI.stepOf(i + 1, n)}</p>
  <h2 class="step__text">${esc(text)}</h2>
  ${hint ? `<p class="step__hint">${esc(hint)}</p>` : ''}
  ${note ? `<p class="step__note"><strong>${UI.goodToKnow}</strong> ${esc(note)}</p>` : ''}
  ${picture(l.cards[i], text)}
</li>`).join('\n')}
</ol>
<div class="tools" hidden>
  <button type="button" class="btn" data-restart>${UI.restart}</button>
  <button type="button" class="btn" data-all aria-pressed="false">${UI.all}</button>
</div>
<p class="based">${UI.basedOn}</p>
${en.check ? `<p class="step__note">${esc(en.check)}</p>` : ''}
<p class="finish" data-finish hidden>${UI.finished}${nextLesson ? ` ${UI.nextLesson} <a href="${base}${nextLesson.t[0]}/">${esc(nextLesson.t[1])}</a>` : ''}</p>
<details class="meta"><summary>${UI.sources}</summary>
  <p>${UI.refModel}: ${l.extra ? '—' : `Galaxy S26 (SM-S942N) · ${esc(BASE.software)}`} · ${UI.reviewed}: ${esc(en.checked ?? BASE.checked)}</p>
  <ul>${sourceLinks(l)}</ul>
</details>
</main>
<nav class="bar" aria-label="${UI.stepsNav}" hidden>
  <button type="button" class="btn" data-prev>${UI.prev}</button>
  <button type="button" class="btn" data-listen>${UI.listen}</button>
  <button type="button" class="btn btn--primary" data-next data-next-label="${UI.next}" data-done-label="${UI.done}">${UI.next}</button>
</nav>
${footer(false, alternates)}
</body>
</html>
`;
}


function galaxyIndex(groups) {
  const { UI, G } = L;
  const base = `/${seg(L.code)}/galaxy/`;
  const crumbs = [[UI.home, `/${seg(L.code)}/`], [UI.galaxy, base]];
  const ready = groups.reduce((a, g) => a + g.lessons.filter((x) => x.en && x.t).length, 0);
  const total = groups.reduce((a, g) => a + g.lessons.length, 0);
  const alternates = allLangs('galaxy/');
  const desc = UI.indexDesc.length <= 160 ? UI.indexDesc : UI.indexDesc.replace(/\s*[^.。!?]+[.。!?]\s*$/, '');
  return `${head({ title: `${UI.indexTitle} | ${UI.brand}`, desc, path: base, index: true, crumbs, alternates })}
<body>
${header()}
<main class="page" id="main">
<div class="page-head">
${crumbNav(crumbs)}
<h1>${UI.indexH1}</h1>
<p class="lead">${ready === total && UI.indexLeadAll ? UI.indexLeadAll : UI.indexLead(ready, total)}</p>
</div>
${UI.devicePicker ? deviceSection(L.code, G.TITLES['g18-version'] && G.LESSONS['g18-version'] ? `${base}${G.TITLES['g18-version'][0]}/` : null, UI.choosePhone) : ''}
${Object.entries(G.GROUPS).map(([gid, gname]) => `<section class="group fam-${gid}"><h2>${gname}</h2>
${groups.filter((g) => g.ch.group === gid).map(({ ch, lessons }) => {
    const shown = lessons.filter((x) => x.t && (x.en || G.LIST_UNTRANSLATED));
    const hidden = lessons.length - shown.length;
    return `<section class="cat" id="c${two(ch.num)}">
  <h3><span class="num">${two(ch.num)}</span> ${esc(G.CATEGORIES[ch.num][0])}</h3>
  <p class="cat__desc">${esc(G.CATEGORIES[ch.num][1])}</p>
  <ul class="lessons">${shown.map(({ l, t, en }) => en ? `<li><a href="${base}${t[0]}/" data-id="${l.id}">${esc(t[1])}<span>${UI.steps(en.steps.length)}</span></a></li>` : `<li class="soon">${esc(t[1])}<span>${UI.soon}</span></li>`).join('')}${hidden ? `<li class="soon">${UI.moreSoon(hidden)}</li>` : ''}${lessons.length ? '' : `<li class="soon">${UI.soon}</li>`}</ul>
</section>`;
  }).join('\n')}
</section>`).join('\n')}
</main>
${footer(true, alternates)}
</body>
</html>
`;
}

function homePage() {
  const { UI } = L;
  const alternates = allLangs('');
  // 언어별 첫 화면: 검수된 아이폰·WhatsApp 수업이 있으면 검색에 노출(그 수업들로 가는 입구)
  const S = GLOBAL_HOME_SEO[L.code];
  const homeItems = [
    { url: `/${seg(L.code)}/galaxy/`, name: HOME_CARDS[L.code]?.galaxy[0] ?? UI.indexH1 },
    ...(IP ? [{ url: ipPath(L.code), name: IP.text.title }] : []),
    ...msgChoices(L.code).map((x) => ({ url: x.href, name: x.title })),
    ...(YT && YT.count ? [{ url: ytPath(L.code), name: YT.ui.title }] : []),
  ];
  // the messenger card shows the country's messenger; the others are one tap away (and assets/global.js may switch by browser region)
  const choices = msgChoices(L.code); const mc = choices[0];
  const msgCard = mc ? [{ key: mc.key === 'whatsapp' ? 'wa' : 'msg', fam: mc.key === 'whatsapp' ? 'life' : `life gc--${mc.key}`, href: mc.href, title: mc.title, desc: mc.desc, attrs: choices.length > 1 ? ` data-msg-card="${mc.key}" data-msg-opts="${esc(JSON.stringify(Object.fromEntries(choices.map((x) => [x.key, { href: x.href, title: x.title, desc: x.desc }]))))}" data-msg-region="${esc(JSON.stringify(REGION_MESSENGER))}"` : '' }] : [];
  const ld = [
    { '@type': 'WebSite', '@id': `${SITE_URL}/${seg(L.code)}/#website`, name: 'DigiStep365', url: `${SITE_URL}/${seg(L.code)}/`, inLanguage: L.code, description: S?.desc ?? UI.homeDesc, publisher: { '@id': `${SITE_URL}/#org` } },
    { '@type': 'ItemList', name: S?.title?.split(' | ')[0] ?? UI.homeH1, itemListElement: homeItems.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${x.url}`, name: x.name })) },
  ];
  return `${head({ title: S?.title ?? `${UI.homeH1} | ${UI.brand}`, desc: S?.desc ?? UI.homeDesc, path: `/${seg(L.code)}/`, index: homeIndexable(L.code), crumbs: null, alternates, ld })}
<body>
${header()}
<main class="page" id="main">
<div class="page-head page-head--hero">
${heroNum(L.code)}
<div class="page-head__body">
${heroInner(L.code)}
</div>
</div>
${homeCards(L.code, [
  { key: 'galaxy', fam: 'basic', href: `/${seg(L.code)}/galaxy/`, title: HOME_CARDS[L.code]?.galaxy[0] ?? UI.indexH1, desc: HOME_CARDS[L.code]?.galaxy[1] ?? '' },
  ...(IP ? [{ key: 'iphone', fam: 'basic', href: ipPath(L.code), title: IP.text.title, desc: HOME_CARDS[L.code]?.iphone ?? IP.text.sub }] : []),
  ...msgCard,
  ...(YT && YT.count ? [{ key: 'yt', fam: 'life', href: ytPath(L.code), title: YT.ui.title, desc: YT.ui.card }] : []),
])}
${mc ? msgOthers(L.code, mc.key) : ''}
</main>
${footer(false, alternates)}
</body>
</html>
`;
}

/* ---------- iPhone (all regions; languages with lesson text; published lessons only) ---------- */
let IP = null; let IP_ALL = {};
const ipPath = (code, slug = '') => `/${seg(code)}/iphone/${slug ? `${slug}/` : ''}`;
const ipAlts = (slug = '') => Object.fromEntries([...(IP_KO_OPEN(slug) ? [['ko', `/learn/iphone/${slug ? `${slug}/` : ''}`]] : []), ...Object.keys(IP_ALL).filter((c) => (slug ? IP_ALL[c].chapters.some((ch) => ch.lessons.some((l) => l.slug === slug && l.open)) : IP_ALL[c].count)).map((c) => [c, ipPath(c, slug)])]);
let IP_KO_OPEN = () => false;
function ipIndexPage() {
  const { UI } = L;
  const base = ipPath(L.code);
  const alternates = IP.count ? ipAlts() : {};
  const crumbs = [[UI.home, `/${seg(L.code)}/`], [IP.text.title, base]];
  const desc = `${IP.text.title}: ${IP.text.sub}. ${IP.chapters.map((ch) => ch.title).join(', ')}.`.slice(0, 158);
  const ld = { '@type': 'Course', name: IP.text.title, description: desc, url: `${SITE_URL}${base}`, inLanguage: L.code, isAccessibleForFree: true, numberOfLessons: IP.count, provider: { '@type': 'Organization', name: 'DigiStep365', url: `${SITE_URL}/` }, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free' }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT10M' } };
  return `${head({ title: `${IP.text.title} — ${IP.text.sub} | ${UI.brand}`, desc, path: base, index: IP.count > 0, crumbs, alternates, ld })}
<body>
${header()}
<main class="page" id="main">
${landingMain(IP, { href: (l) => ipPath(L.code, l.slug), crumbs: crumbNav(crumbs) })}
</main>
${footer(false, alternates, IP.text.disclaimer)}
</body>
</html>
`;
}
function ipLessonPage(ch, item) {
  const { UI } = L;
  const base = ipPath(L.code); const path = ipPath(L.code, item.slug);
  const alternates = ipAlts(item.slug);
  const crumbs = [[UI.home, `/${seg(L.code)}/`], [IP.text.title, base], [ch.title, `${base}#c${two(ch.num)}`], [item.title, path]];
  const open = ch.lessons.filter((x) => x.open); const nx = open[open.findIndex((x) => x.id === item.id) + 1];
  const desc = lessonDesc(IP, item);
  const ld = { '@type': 'LearningResource', name: item.title, description: desc, url: `${SITE_URL}${path}`, inLanguage: L.code, isAccessibleForFree: true, learningResourceType: 'Step-by-step guide', teaches: IP.text.title, provider: { '@type': 'Organization', name: 'DigiStep365', url: `${SITE_URL}/` } };
  return `${head({ title: `${item.title} — ${IP.text.title} | ${UI.brand}`, desc, path, index: true, crumbs, alternates, ld })}
<body>
${header()}
<main class="page" id="main">
${lessonMain(IP, item, { crumbs: crumbNav(crumbs), ui: UI, next: nx ? { href: ipPath(L.code, nx.slug), title: nx.title } : null, related: { title: ch.title, items: open.filter((x) => x.id !== item.id).map((x) => ({ href: ipPath(L.code, x.slug), title: x.title })) } })}
${footer(false, alternates, IP.text.disclaimer)}
</body>
</html>
`;
}

/* ---------- YouTube (Korean site + every global language with lesson text) ---------- */
let YT = null; let YT_ALL = {};
const ytPath = (code, slug = '') => `/${seg(code)}/youtube/${slug ? `${slug}/` : ''}`;
const ytOpen = (c, slug) => (slug ? c.chapters.some((ch) => ch.lessons.some((l) => l.slug === slug && l.open)) : c.count > 0);
let YT_KO = null;
const ytAlts = (slug = '') => Object.fromEntries([...(YT_KO && ytOpen(YT_KO, slug) ? [['ko', `/learn/youtube/${slug ? `${slug}/` : ''}`]] : []), ...Object.keys(YT_ALL).filter((c) => ytOpen(YT_ALL[c], slug)).map((c) => [c, ytPath(c, slug)])]);
function ytIndexPage() {
  const { UI } = L;
  const base = ytPath(L.code);
  const alternates = ytAlts();
  const crumbs = [[UI.home, `/${seg(L.code)}/`], [YT.ui.title, base]];
  const ld = { '@type': 'Course', name: YT.ui.title, description: ytSeoDesc(YT), url: `${SITE_URL}${base}`, inLanguage: L.code, isAccessibleForFree: true, numberOfLessons: YT.count, provider: { '@type': 'Organization', name: 'DigiStep365', url: `${SITE_URL}/` }, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free' }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT10M' } };
  return `${head({ title: YT.ui.seoTitle, desc: ytSeoDesc(YT), path: base, index: true, crumbs, alternates, ld })}
<body>
${header()}
<main class="page" id="main">
${ytLandingMain(YT, { href: (l) => ytPath(L.code, l.slug), crumbs: crumbNav(crumbs) })}
</main>
${footer(false, alternates, YT.ui.disclaimer)}
</body>
</html>
`;
}
function ytLessonPage(ch, item) {
  const { UI } = L;
  const base = ytPath(L.code); const path = ytPath(L.code, item.slug);
  const alternates = ytAlts(item.slug);
  const crumbs = [[UI.home, `/${seg(L.code)}/`], [YT.ui.title, base], [ch.title, `${base}#c${two(ch.num)}`], [item.title, path]];
  const open = ch.lessons.filter((x) => x.open);
  const flat = YT.chapters.flatMap((c) => c.lessons.filter((x) => x.open));
  const nx = flat[flat.findIndex((x) => x.slug === item.slug) + 1];
  const desc = ytLessonDesc(YT, item);
  const name = ytLessonTitle(YT, item);
  const ld = { '@type': 'LearningResource', name, description: desc, url: `${SITE_URL}${path}`, inLanguage: L.code, isAccessibleForFree: true, learningResourceType: 'Step-by-step guide', teaches: YT.ui.title, provider: { '@type': 'Organization', name: 'DigiStep365', url: `${SITE_URL}/` } };
  return `${head({ title: `${name} | ${UI.brand}`, desc, path, index: true, crumbs, alternates, ld })}
<body>
${header()}
<main class="page" id="main">
${ytLessonMain(YT, item, { crumbs: crumbNav(crumbs), ui: UI, alt: YT.ui.alt, dir: LANGUAGES.find((x) => x.code === L.code)?.dir ?? 'ltr', next: nx ? { href: ytPath(L.code, nx.slug), title: nx.title } : null, related: { title: ch.title, items: open.filter((x) => x.slug !== item.slug).map((x) => ({ href: ytPath(L.code, x.slug), title: x.title })) } })}
${footer(false, alternates, YT.ui.disclaimer)}
</body>
</html>
`;
}

/* ---------- country messengers: LINE · Zalo · Messenger · WeChat (scripts/build-messenger.mjs) ---------- */
let MSG_ALL = {}; // lang → { app → course }
const MSG_PRE = Object.fromEntries(await Promise.all(Object.entries(MESSENGERS).flatMap(([app, M]) => M.langs.map(async (c) => [`${app}|${c}`, await msgCourse(app, c)]))));
const msgPath = (code, app, slug = '') => `/${seg(code)}/${app}/${slug ? `${slug}/` : ''}`;
const msgOpen = (c, slug) => (slug ? c.chapters.some((ch) => ch.lessons.some((l) => l.slug === slug && l.open)) : c.count > 0);
const msgAlts = (app, slug = '') => Object.fromEntries(Object.keys(MSG_ALL).filter((c) => MSG_ALL[c][app] && msgOpen(MSG_ALL[c][app], slug)).map((c) => [c, msgPath(c, app, slug)]));
/** messenger courses offered on one language site: [{ key, href, title, desc }] (primary first) */
function msgChoices(code) {
  const out = [];
  if (WA_ALL[code]?.count) out.push({ key: 'whatsapp', href: `/${seg(code)}/whatsapp/`, title: WA_ALL[code].text[0], desc: HOME_CARDS[code]?.wa ?? WA_ALL[code].text[1] });
  for (const [app, c] of Object.entries(MSG_ALL[code] ?? {})) if (c.count) out.push({ key: app, href: msgPath(code, app), title: c.ui.title, desc: c.ui.card });
  const p = primaryOf(code);
  return out.sort((a, b) => (a.key === p ? -1 : b.key === p ? 1 : 0));
}
function msgOthers(code, current) {
  const list = msgChoices(code).filter((x) => x.key !== current);
  if (!list.length) return '';
  const u = Object.values(MSG_ALL[code] ?? {})[0]?.ui;
  return `<nav class="msg-other" aria-label="${esc(u?.other ?? 'Other messengers')}"><span>${esc(u?.otherLead ?? 'Learn another messenger:')}</span> ${list.map((x) => `<a class="msg-chip msg-chip--${x.key}" data-msg="${x.key}" href="${x.href}">${esc(x.title)}</a>`).join(' ')}</nav>`;
}
function msgIndexPage(app) {
  const { UI } = L; const C = MSG_ALL[L.code][app];
  const base = msgPath(L.code, app); const alternates = msgAlts(app);
  const crumbs = [[UI.home, `/${seg(L.code)}/`], [C.ui.title, base]];
  const ld = { '@type': 'Course', name: C.ui.title, description: msgSeoDesc(C), url: `${SITE_URL}${base}`, inLanguage: L.code, isAccessibleForFree: true, numberOfLessons: C.count, provider: { '@type': 'Organization', name: 'DigiStep365', url: `${SITE_URL}/` }, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free' }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT10M' } };
  return `${head({ title: C.ui.seoTitle, desc: msgSeoDesc(C), path: base, index: true, crumbs, alternates, ld })}
<body>
${header()}
<main class="page" id="main">
${msgLandingMain(C, { href: (l) => msgPath(L.code, app, l.slug), crumbs: crumbNav(crumbs), others: msgOthers(L.code, app) })}
</main>
${footer(false, alternates, msgDisclaimer(C))}
</body>
</html>
`;
}
function msgLessonPage(app, ch, item) {
  const { UI } = L; const C = MSG_ALL[L.code][app];
  const base = msgPath(L.code, app); const path = msgPath(L.code, app, item.slug);
  const alternates = msgAlts(app, item.slug);
  const crumbs = [[UI.home, `/${seg(L.code)}/`], [C.ui.title, base], [ch.title, `${base}#c${two(ch.num)}`], [item.title, path]];
  const flat = C.chapters.flatMap((c) => c.lessons.filter((x) => x.open));
  const nx = flat[flat.findIndex((x) => x.slug === item.slug) + 1];
  const desc = msgLessonDesc(C, item); const name = msgLessonTitle(C, item);
  const ld = { '@type': 'LearningResource', name, description: desc, url: `${SITE_URL}${path}`, inLanguage: L.code, isAccessibleForFree: true, learningResourceType: 'Step-by-step guide', teaches: C.ui.title, provider: { '@type': 'Organization', name: 'DigiStep365', url: `${SITE_URL}/` } };
  return `${head({ title: `${name} | ${UI.brand}`, desc, path, index: true, crumbs, alternates, ld })}
<body>
${header()}
<main class="page" id="main">
${msgLessonMain(C, item, { crumbs: crumbNav(crumbs), ui: UI, dir: LANGUAGES.find((x) => x.code === L.code)?.dir ?? 'ltr', next: nx ? { href: msgPath(L.code, app, nx.slug), title: nx.title } : null, related: { title: ch.title, items: ch.lessons.filter((x) => x.open && x.slug !== item.slug).map((x) => ({ href: msgPath(L.code, app, x.slug), title: x.title })) } })}
${footer(false, alternates, msgDisclaimer(C))}
</body>
</html>
`;
}

/* ---------- WhatsApp (global sites only; published lessons only) ---------- */
let WA = null;
const waPath = (code, slug = '') => `/${seg(code)}/whatsapp/${slug ? `${slug}/` : ''}`;
function waAlternates(id) {
  const out = {};
  for (const code of Object.keys(LOCALES)) { const l = WA_ALL[code]?.byId.get(id); if (l) out[code] = waPath(code, l.slug); }
  return out;
}
let WA_ALL = {};
function waIndexPage() {
  const { UI } = L;
  const base = waPath(L.code);
  const alternates = Object.fromEntries(Object.keys(LOCALES).filter((c) => WA_ALL[c]?.count).map((c) => [c, waPath(c)]));
  const [title, sub, note] = WA.text;
  const desc = `${title}: ${sub}. ${WA.chapters.map((ch) => ch.title).join(', ')}.`.slice(0, 158);
  const ld = { '@type': 'Course', name: title, description: desc, url: `${SITE_URL}${base}`, inLanguage: L.code, isAccessibleForFree: true, numberOfLessons: WA.count, provider: { '@type': 'Organization', name: 'DigiStep365', url: `${SITE_URL}/` }, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free' }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT10M' } };
  return `${head({ title: `${title} — ${sub} | ${UI.brand}`, desc, path: base, index: true, crumbs: [[UI.home, `/${seg(L.code)}/`], [title, base]], alternates, ld })}
<body>
${header()}
<main class="page" id="main">
<div class="page-head">
${crumbNav([[UI.home, `/${seg(L.code)}/`], [title, base]])}
<h1>${esc(title)}</h1>
<p class="lead">${esc(sub)}</p>
</div>
${WA.chapters.some((ch) => ch.lessons.some((l) => l.note)) ? `<p class="step__note">${esc(WA.chapters.flatMap((ch) => ch.lessons).find((l) => l.note).note)}</p>` : ''}
<div class="cats">
${WA.chapters.map((ch) => `<section class="cat" id="c${two(ch.num)}"><h3><span class="num">${two(ch.num)}</span> ${esc(ch.title)}</h3>
<ul class="lessons">${ch.lessons.map((l) => `<li><a href="${waPath(L.code, l.slug)}">${esc(l.title)}<span>${UI.steps ? UI.steps(l.steps.length) : l.steps.length}</span></a></li>`).join('')}</ul></section>`).join('\n')}
</div>
</main>
${footer(false, alternates, note)}
</body>
</html>
`;
}
function waLessonPage(ch, l) {
  const { UI } = L;
  const [title, , note] = WA.text;
  const base = waPath(L.code);
  const path = waPath(L.code, l.slug);
  const alternates = waAlternates(l.id);
  const crumbs = [[UI.home, `/${seg(L.code)}/`], [title, base], [ch.title, `${base}#c${two(ch.num)}`], [l.title, path]];
  const n = l.steps.length;
  const all = ch.lessons; const next = all[all.findIndex((x) => x.id === l.id) + 1];
  const desc = `${l.title} — ${title}. ${l.steps.map((x) => x.text).join(' ')}`.replace(/\s+/g, ' ').slice(0, 155);
  const ld = { '@type': 'LearningResource', name: l.title, description: desc, url: `${SITE_URL}${path}`, inLanguage: L.code, isAccessibleForFree: true, educationalLevel: l.level, learningResourceType: 'Step-by-step guide', teaches: title, provider: { '@type': 'Organization', name: 'DigiStep365', url: `${SITE_URL}/` } };
  return `${head({ title: `${l.title} — ${title} | ${UI.brand}`, desc, path, index: true, crumbs, alternates, ld })}
<body>
${header()}
<main class="page" id="main">
${crumbNav(crumbs)}
<h1>${esc(l.title)}</h1>
${l.note ? `<p class="step__note">${esc(l.note)}</p>` : ''}
<ol class="steps" data-steps>
${l.steps.map((st, i) => `<li class="step" id="step-${i + 1}">
  <p class="step__no">${UI.stepOf(i + 1, n)}</p>
  <h2 class="step__text">${esc(st.text)}</h2>
  ${st.hint ? `<p class="step__hint">${esc(st.hint)}</p>` : ''}
  <figure class="pic" role="img" aria-label="${esc(st.alt)}">${renderWhatsApp(st.screen, st.target ?? undefined, 'tap').svg.replace('aria-hidden="true"', 'aria-hidden="true" class="pic__svg"')}</figure>
</li>`).join('\n')}
</ol>
<div class="tools" hidden>
  <button type="button" class="btn" data-restart>${UI.restart}</button>
  <button type="button" class="btn" data-all aria-pressed="false">${UI.all}</button>
</div>
${l.caution ? `<p class="step__note">${esc(l.caution)}</p>` : ''}
<p class="finish" data-finish hidden>${UI.finished}${next ? ` ${UI.nextLesson} <a href="${waPath(L.code, next.slug)}">${esc(next.title)}</a>` : ''}</p>
<details class="meta"><summary>${UI.sources}</summary>
  <p>WhatsApp (Android) · ${UI.reviewed}: ${esc(l.checked)}</p>
  <ul>${(l.sources ?? []).map((x) => `<li><a href="${esc(x.url)}" rel="noopener" target="_blank">${esc(x.label)}</a></li>`).join('')}</ul>
</details>
</main>
<nav class="bar" aria-label="${UI.stepsNav}" hidden>
  <button type="button" class="btn" data-prev>${UI.prev}</button>
  <button type="button" class="btn" data-listen>${UI.listen}</button>
  <button type="button" class="btn btn--primary" data-next data-next-label="${UI.next}" data-done-label="${UI.done}">${UI.next}</button>
</nav>
${footer(false, alternates, note)}
</body>
</html>
`;
}

// 네이버 애널리틱스 안내(통계 동의 시에만 로드되는 도구). 방문 통계 동의 설정이 있는 사이트에서만 개인정보처리방침에 붙인다.
const NAVER_NOTE = {
  "en": "We also use Naver Analytics (NAVER Corp.) to count visits. It is loaded only if you accept analytics cookies in the notice, and it collects usage information such as pages visited, visit time, device and browser type and approximate region through cookies. Nothing is loaded if you decline.",
  "es": "También usamos Naver Analytics (NAVER Corp.) para contar visitas. Solo se carga si aceptas las cookies de estadísticas en el aviso y recopila mediante cookies información de uso como las páginas visitadas, la hora, el tipo de dispositivo y navegador y la región aproximada. Si lo rechazas, no se carga nada.",
  "pt": "Também usamos o Naver Analytics (NAVER Corp.) para contar visitas. Ele só é carregado se você aceitar os cookies de estatísticas no aviso e coleta, por cookies, informações de uso como páginas visitadas, horário, tipo de dispositivo e navegador e região aproximada. Se você recusar, nada é carregado.",
  "de": "Außerdem nutzen wir Naver Analytics (NAVER Corp.), um Besuche zu zählen. Es wird nur geladen, wenn Sie im Hinweis Statistik-Cookies akzeptieren, und erfasst per Cookie Nutzungsdaten wie besuchte Seiten, Besuchszeit, Geräte- und Browsertyp sowie ungefähre Region. Bei Ablehnung wird nichts geladen.",
  "fr": "Nous utilisons aussi Naver Analytics (NAVER Corp.) pour compter les visites. Il n'est chargé que si vous acceptez les cookies de statistiques dans l'avis et collecte par cookies des informations d'usage comme les pages visitées, l'heure, le type d'appareil et de navigateur et la région approximative. Si vous refusez, rien n'est chargé.",
  "hi": "हम विज़िट गिनने के लिए Naver Analytics (NAVER Corp.) का भी उपयोग करते हैं। यह तभी लोड होता है जब आप सूचना में आँकड़ा कुकी स्वीकार करते हैं, और कुकी के ज़रिए देखे गए पेज, समय, डिवाइस और ब्राउज़र का प्रकार तथा अनुमानित क्षेत्र जैसी उपयोग जानकारी एकत्र करता है। मना करने पर कुछ भी लोड नहीं होता।",
  "id": "Kami juga memakai Naver Analytics (NAVER Corp.) untuk menghitung kunjungan. Layanan ini dimuat hanya jika Anda menerima cookie statistik pada pemberitahuan, dan mengumpulkan informasi penggunaan seperti halaman yang dikunjungi, waktu, jenis perangkat dan browser, serta perkiraan wilayah melalui cookie. Jika Anda menolak, tidak ada yang dimuat.",
  "vi": "Chúng tôi cũng dùng Naver Analytics (NAVER Corp.) để đếm lượt truy cập. Công cụ này chỉ được tải nếu bạn đồng ý cookie thống kê trong thông báo, và thu thập qua cookie các thông tin sử dụng như trang đã xem, thời gian, loại thiết bị và trình duyệt, khu vực gần đúng. Nếu bạn từ chối, sẽ không tải gì cả.",
  "th": "เรายังใช้ Naver Analytics (NAVER Corp.) เพื่อนับการเข้าชม โดยจะโหลดก็ต่อเมื่อคุณยอมรับคุกกี้สถิติในประกาศ และเก็บข้อมูลการใช้งาน เช่น หน้าที่เข้าชม เวลา ประเภทอุปกรณ์และเบราว์เซอร์ และพื้นที่โดยประมาณ ผ่านคุกกี้ หากคุณปฏิเสธ จะไม่มีการโหลดสิ่งใดเลย",
  "ja": "訪問数の集計に NAVER アナリティクス(Naver Analytics、NAVER Corp.)も使います。お知らせで統計用クッキーに同意した場合のみ読み込まれ、閲覧したページ、時刻、端末・ブラウザの種類、おおよその地域などの利用情報をクッキーで収集します。同意しない場合は何も読み込まれません。",
  "zh-Hans": "我们还使用 Naver Analytics(NAVER Corp.)统计访问量。只有在您于提示中接受统计 Cookie 时才会加载,并通过 Cookie 收集访问的页面、时间、设备和浏览器类型、大致地区等使用信息。如果您拒绝,则不会加载任何内容。",
  "zh-Hant": "我們也使用 Naver Analytics(NAVER Corp.)統計造訪量。只有在您於提示中接受統計 Cookie 時才會載入,並透過 Cookie 蒐集造訪的頁面、時間、裝置與瀏覽器類型、大致地區等使用資訊。若您拒絕,則不會載入任何內容。",
  "it": "Usiamo anche Naver Analytics (NAVER Corp.) per contare le visite. Viene caricato solo se accetti i cookie statistici nell'avviso e raccoglie tramite cookie informazioni d'uso come pagine visitate, orario, tipo di dispositivo e browser e area approssimativa. Se rifiuti, non viene caricato nulla.",
  "ar": "نستخدم أيضًا Naver Analytics (NAVER Corp.) لحساب الزيارات. لا يُحمَّل إلا إذا قبلت ملفات تعريف الارتباط الإحصائية في الإشعار، ويجمع عبر ملفات تعريف الارتباط معلومات الاستخدام مثل الصفحات التي زرتها والوقت ونوع الجهاز والمتصفح والمنطقة التقريبية. وإذا رفضت فلن يُحمَّل شيء.",
  "ru": "Мы также используем Naver Analytics (NAVER Corp.) для подсчёта посещений. Он загружается только если вы приняли статистические cookie в уведомлении, и собирает с помощью cookie сведения об использовании: посещённые страницы, время, тип устройства и браузера, примерный регион. Если вы откажетесь, ничего не загружается.",
  "tr": "Ziyaretleri saymak için ayrıca Naver Analytics (NAVER Corp.) kullanıyoruz. Yalnızca bildirimde istatistik çerezlerini kabul ederseniz yüklenir ve çerezler aracılığıyla ziyaret edilen sayfalar, zaman, cihaz ve tarayıcı türü ile yaklaşık bölge gibi kullanım bilgilerini toplar. Reddederseniz hiçbir şey yüklenmez.",
  "ms": "Kami juga menggunakan Naver Analytics (NAVER Corp.) untuk mengira lawatan. Ia dimuatkan hanya jika anda menerima kuki statistik dalam notis, dan mengumpul maklumat penggunaan seperti halaman yang dilawati, masa, jenis peranti dan pelayar serta kawasan anggaran melalui kuki. Jika anda menolak, tiada apa yang dimuatkan.",
  "fil": "Gumagamit din kami ng Naver Analytics (NAVER Corp.) para bilangin ang mga pagbisita. Nilo-load lamang ito kung tatanggapin mo ang statistics cookies sa abiso, at kinokolekta nito sa pamamagitan ng cookies ang impormasyon sa paggamit gaya ng mga binisitang pahina, oras, uri ng device at browser, at tinatayang rehiyon. Kapag tumanggi ka, walang ilo-load.",
  "bn": "আমরা ভিজিট গণনার জন্য Naver Analytics (NAVER Corp.)-ও ব্যবহার করি। বিজ্ঞপ্তিতে পরিসংখ্যান কুকি গ্রহণ করলেই এটি লোড হয় এবং কুকির মাধ্যমে দেখা পেজ, সময়, ডিভাইস ও ব্রাউজারের ধরন এবং আনুমানিক অঞ্চলের মতো ব্যবহারের তথ্য সংগ্রহ করে। প্রত্যাখ্যান করলে কিছুই লোড হয় না।"
};

function privacyPage() {
  const { UI } = L;
  const alternates = allLangs('privacy/');
  const path = `/${seg(L.code)}/privacy/`;
  const F = { ...FOOTER.en, ...FOOTER[L.code] };
  return `${head({ title: `${F.privacy} | ${UI.brand}`, desc: UI.privacyDesc, path, index: true, crumbs: [[UI.home, `/${seg(L.code)}/`], [F.privacy, path]], alternates })}
<body>
${header()}
<main class="page" id="main">
<h1>${F.privacy}</h1>
<p class="lead">${UI.privacyLead}</p>
<h2>${UI.privacySavedH}</h2>
<p>${UI.privacySaved}</p>
<h2>${UI.privacyAnalyticsH}</h2>
<p>${AN ? UI.privacyAnalyticsOn : UI.privacyAnalyticsOff}</p>
${AN ? `<p>${NAVER_NOTE[L.code] ?? NAVER_NOTE.en}</p>` : ''}
${AN ? `<p><button type="button" class="btn" data-consent-reset>${UI.privacyReset}</button></p>` : ''}
<h2>${F.privacyShareH}</h2>
<p>${F.privacyShare}</p>
<h2>${UI.privacyLinksH}</h2>
<p>${UI.privacyLinks}</p>
<h2>${F.privacyContactH}</h2>
<p>${F.privacyContact} <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
<p class="based">${F.effective}: ${PRIVACY_DATE}</p>
</main>
${footer(false, alternates)}
</body>
</html>
`;
}

function termsPage() {
  const { UI } = L;
  const alternates = allLangs('terms/');
  const path = `/${seg(L.code)}/terms/`;
  const F = { ...FOOTER.en, ...FOOTER[L.code] };
  return `${head({ title: `${F.terms} | ${UI.brand}`, desc: F.termsDesc, path, index: true, crumbs: [[UI.home, `/${seg(L.code)}/`], [F.terms, path]], alternates })}
<body>
${header()}
<main class="page" id="main">
<h1>${F.terms}</h1>
${F.termsItems.map(([h, p], i) => `<h2>${i + 1}. ${esc(h)}</h2>\n<p>${esc(p)}${i === F.termsItems.length - 1 ? ` <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>` : ''}</p>`).join('\n')}
<p class="based">${F.effective}: ${TERMS_DATE}</p>
</main>
${footer(false, alternates)}
</body>
</html>
`;
}

function adminPage(rows) {
  const codes = Object.keys(LOCALES);
  const total = rows.length;
  const count = (c, f) => rows.filter((r) => f(r.langs[c])).length;
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self'; script-src 'none'">
<title>콘텐츠 현황 | DigiStep365 관리</title><link rel="stylesheet" href="/assets/tokens.css?v=${VERSION}">
<link rel="stylesheet" href="/assets/global.css?v=${VERSION}"></head>
<body><main class="page admin">
<a class="brand admin__brand" href="/admin/"><img src="/assets/logo-mark.png" alt="" width="40" height="43"><span><b>Digi<i>Step</i>365</b><small lang="en">${BRAND_TAGLINE}</small></span></a>
<h1>콘텐츠 현황</h1>
<p class="lead">빌드할 때 자동으로 만들어지는 현황표입니다. 검색엔진에는 노출되지 않습니다.</p>
<p><a class="btn btn--primary" href="/admin/edit/">수업 편집·검수하기</a> <a class="btn" href="/admin/kakaotalk/">카카오톡 수업 관리(국내 전용)</a> <a class="btn" href="/admin/whatsapp/">WhatsApp 수업 관리(해외 전용)</a> <a class="btn" href="/admin/iphone/">아이폰 수업 관리(국내·해외)</a></p>
<table class="sum"><thead><tr><th>항목</th>${codes.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>
<tr><th>해외용 갤럭시 수업(한국 전용 제외)</th>${codes.map(() => `<td>${total}</td>`).join('')}</tr>
<tr><th>단계 작성</th>${codes.map((c) => `<td>${count(c, (x) => x)} / ${total}</td>`).join('')}</tr>
<tr><th>검수 완료(검색 노출)</th>${codes.map((c) => `<td>${count(c, (x) => x?.status === 'reviewed')}</td>`).join('')}</tr>
<tr><th>관리자 화면에서 고친 수업</th>${codes.map((c) => `<td>${LOCALES[c].EDITED.size}</td>`).join('')}</tr>
<tr><th>연습 그림</th>${codes.map((c) => `<td>${stats[c].pictures} / ${stats[c].steps}</td>`).join('')}</tr>
</tbody></table>
<p>기준: ${esc(BASE.model)} · ${esc(BASE.software)} · 확인 ${esc(BASE.checked)}</p>
<h2>언어</h2>
<table><thead><tr><th>코드</th><th>언어</th><th>상태</th></tr></thead><tbody>
${LANGUAGES.map((x) => `<tr><td>${x.code}</td><td lang="${x.code}"${x.dir ? ` dir="${x.dir}"` : ''}>${esc(x.name)}</td><td>${x.status === 'live' ? '운영' : x.status === 'draft' ? '공개(사람 검수 전)' : '예정'}</td></tr>`).join('')}
</tbody></table>
<h2>수업별 상태</h2>
<table class="rows"><thead><tr><th>분류</th><th>수업</th>${codes.map((c) => `<th>${c}</th>`).join('')}<th>층·지원 조건</th></tr></thead><tbody>
${rows.map((r) => `<tr><td>${two(r.ch)}</td><td>${esc(r.title)}<br><small>${r.id}${r.extra ? ' · 해외용 새 수업' : ''}</small></td>${codes.map((c) => {
    const x = r.langs[c];
    if (!x) return '<td>미작성</td>';
    const rv = LOCALES[c].REVIEWED[r.id];
    return `<td><a href="${x.path}">${x.status === 'reviewed' ? '검수 완료' : '초안'}</a>${rv ? `<br><small>${esc(rv.by)} · ${esc(rv.date)}</small>` : ''}<br><small>그림 ${x.pics}/${x.steps}</small></td>`;
  }).join('')}<td>${esc(r.layer)}${r.support ? ` · ${esc(r.support)}` : ''}</td></tr>`).join('')}
</tbody></table>
</main></body></html>
`;
}

/** 관리자 편집 화면(정적 껍데기). 내용은 /admin/data/<언어>.json을 읽어 assets/admin-edit.js가 그린다. */
function editPage() {
  const langs = Object.values(LOCALES).map((x) => `<option value="${x.code}">${esc(x.name)} (${x.code})</option>`).join('');
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self' https://api.github.com; img-src 'self' data:">
<title>수업 편집 | DigiStep365 관리</title><link rel="stylesheet" href="/assets/tokens.css?v=${VERSION}">
<link rel="stylesheet" href="/assets/global.css?v=${VERSION}"></head>
<body><main class="page admin edit" data-editor>
<a class="brand admin__brand" href="/admin/"><img src="/assets/logo-mark.png" alt="" width="40" height="43"><span><b>Digi<i>Step</i>365</b><small lang="en">${BRAND_TAGLINE}</small></span></a>
<p><a href="/admin/">← 콘텐츠 현황</a></p>
<h1>수업 편집·검수</h1>
<p class="lead">해외용 수업의 제목·설명·단계 문장을 고치고, 원어민 검수를 기록합니다. 고친 내용은 이 브라우저에 임시 저장되며, <b>GitHub에 저장</b>하면 사이트가 다시 만들어져 1~3분 뒤 반영됩니다.</p>
<details class="edit__help"><summary>사용 방법과 주의</summary>
<ol>
<li>언어와 수업을 고릅니다. 한국어 원문과 영어 기준 문장을 보면서 그 언어 문장을 고칩니다.</li>
<li>한 단계에는 한 문장만 씁니다. 단계 수와 주소는 바꿀 수 없습니다(연습 그림·링크와 짝이 맞아야 함).</li>
<li>실제 그 언어로 설정한 갤럭시에서 모든 단계를 확인했다면 <b>검수 완료</b>를 체크하고 검수자·날짜·기기를 적습니다. 검수 완료된 수업만 검색에 노출됩니다(<a href="/docs/review-checklist-en.md" target="_blank">검수 기준</a>).</li>
<li><b>GitHub에 저장</b>: 저장소 쓰기 권한이 있는 개인 액세스 토큰이 필요합니다(Contents: Read and write). 토큰은 이 탭에만 기억되고 다른 곳으로 보내지 않습니다.</li>
<li>토큰이 없으면 <b>파일 내려받기</b>로 <code>edits.json</code>을 받아 저장소의 <code>i18n/&lt;언어&gt;/edits.json</code>에 넣으면 됩니다.</li>
</ol></details>
<noscript><p class="step__note">이 화면은 자바스크립트가 필요합니다.</p></noscript>
<div class="edit__bar">
  <label>언어 <select data-lang>${langs}</select></label>
  <label>보기 <select data-filter><option value="all">전체</option><option value="draft">초안</option><option value="reviewed">검수 완료</option><option value="edited">고친 수업</option><option value="pending">저장 안 한 변경</option></select></label>
  <label>찾기 <input type="search" data-search placeholder="제목·id"></label>
</div>
<div class="edit__grid">
  <nav class="edit__list" aria-label="수업 목록"><p data-count></p><ul data-list></ul></nav>
  <section class="edit__form" data-form aria-live="polite"><p>목록에서 수업을 고르세요.</p></section>
</div>
<section class="edit__save">
  <h2>저장</h2>
  <p data-pending>저장 안 한 변경이 없습니다.</p>
  <div class="edit__actions">
    <button type="button" class="btn" data-download>파일 내려받기(edits.json)</button>
    <button type="button" class="btn" data-discard>이 언어의 변경 버리기</button>
  </div>
  <fieldset class="edit__gh"><legend>GitHub에 저장</legend>
    <label>저장소 <input data-repo value="goldriver365k/dojeon365" autocomplete="off"></label>
    <label>배포 브랜치 <input data-branch value="claude/wizardly-dirac-fd5679" autocomplete="off"></label>
    <label>개인 액세스 토큰 <input type="password" data-token autocomplete="off" placeholder="github_pat_…"></label>
    <button type="button" class="btn btn--primary" data-commit>GitHub에 저장</button>
  </fieldset>
  <p class="edit__msg" data-msg role="status"></p>
</section>
</main>
<script type="module" src="/assets/admin-edit.js?v=${VERSION}"></script>
</body></html>
`;
}

/** 편집 화면이 읽는 언어별 자료: 지금 반영된 제목·설명·단계, 한국어 원문, 영어 기준, 검수 상태. */
function editData(code) {
  const X = LOCALES[code];
  const lessons = [];
  for (const { ch, lessons: ls } of masterLessons()) {
    for (const l of ls) {
      const t = X.G.TITLES[l.id];
      const e = X.G.LESSONS[l.id];
      if (!t || !e) continue;
      lessons.push({
        id: l.id, ch: ch.num, cat: X.G.CATEGORIES[ch.num][0], slug: t[0], path: `/${seg(code)}/galaxy/${t[0]}/`,
        title: t[1], desc: e.desc, steps: e.steps.map((s) => [s[0] ?? '', s[1] ?? '', s[2] ?? '']),
        ko: l.cards.map((c) => c.text ?? ''), en: code === 'en' ? null : (enG.LESSONS[l.id]?.steps ?? []).map((s) => s[0]),
        reviewed: X.REVIEWED[l.id] ?? null, inRepo: Boolean(X.REPO_REVIEWED[l.id]), edited: X.EDITED.has(l.id), extra: Boolean(l.extra),
      });
    }
  }
  return { code, name: X.name, dir: X.dir ?? 'ltr', file: `i18n/${code}/edits.json`, version: VERSION, lessons };
}

/**
 * 사이트맵 lastmod: 페이지 내용이 실제로 바뀐 날만 기록한다(버전 번호만 바뀐 것은 무시).
 * data/seo-lastmod.json에 주소별 {h: 내용 지문, d: 날짜}를 둔다.
 */
function lastmodFor(paths) {
  const file = new URL('../data/seo-lastmod.json', import.meta.url);
  let old = {};
  try { old = JSON.parse(readFileSync(file, 'utf8')); } catch { old = {}; }
  const today = new Date().toISOString().slice(0, 10);
  const next = {};
  const out = {};
  for (const path of paths) {
    let html;
    try { html = readFileSync(new URL(`..${path}index.html`, import.meta.url), 'utf8'); } catch { continue; }
    // 본문·제목·설명만 본다(버전 번호, 검색 등록·분석 태그처럼 배포 설정에 따라 달라지는 부분은 빼고)
    const body = [/<title>[\s\S]*?<\/title>/, /<meta name="description"[^>]*>/, /<main[\s\S]*?<\/main>|<div id="app">[\s\S]*?<\/div>\s*<p class="site-links">/]
      .map((re) => html.match(re)?.[0] ?? '').join('\n').replace(/\?v=[\d.]+/g, '');
    const h = createHash('sha1').update(body).digest('hex').slice(0, 12);
    next[path] = old[path]?.h === h ? old[path] : { h, d: today };
    out[path] = next[path].d;
  }
  writeFileSync(file, `${JSON.stringify(next, null, 0).replace(/\},"/g, '},\n"')}\n`);
  return out;
}

export function build() {
  const out = (p, html) => { const f = new URL(`..${p}index.html`, import.meta.url); mkdirSync(new URL('.', f), { recursive: true }); writeFileSync(f, html); };
  const rowsById = new Map();
  const sitemap = [];
  const waSitemap = [];
  const result = {};
  const whatsapp = buildWhatsapp({ version: VERSION, brandTagline: BRAND_TAGLINE });
  const iphone = buildIphone({ version: VERSION, brandTagline: BRAND_TAGLINE });
  IP_ALL = Object.fromEntries(Object.keys(LOCALES).filter((c) => hasCourse(c, 'iphone') && IP_TEXT[c]).map((c) => [c, { ...iphoneCourse(c), version: VERSION }]));
  { const ko = iphoneCourse('ko'); IP_KO_OPEN = (slug) => (slug ? ko.chapters.some((ch) => ch.lessons.some((l) => l.slug === slug && l.open)) : ko.count > 0); }
  YT_KO = ytCourse('ko');
  YT_ALL = Object.fromEntries(Object.keys(LOCALES).filter((c) => hasCourse(c, 'youtube')).map((c) => [c, ytCourse(c)]).filter(([, c]) => c && c.count));
  const waCatalog = loadWaCatalog();
  WA_ALL = Object.fromEntries(Object.keys(LOCALES).filter((c) => hasCourse(c, 'whatsapp')).map((c) => { const w = waCourse(c, waCatalog); return [c, { ...w, byId: new Map(w.chapters.flatMap((ch) => ch.lessons).map((l) => [l.id, l])) }]; }));
  MSG_ALL = {};
  for (const [app, M] of Object.entries(MESSENGERS)) for (const c of M.langs) if (LOCALES[c] && hasCourse(c, 'messenger')) { const course = MSG_PRE[`${app}|${c}`]; if (course?.count) (MSG_ALL[c] ??= {})[app] = course; }
  for (const code of Object.keys(LOCALES)) {
    WA = WA_ALL[code] ?? null;
    IP = IP_ALL[code] ?? null;
    YT = YT_ALL[code] ?? null;
    // WhatsApp screens drawn in this language (Arabic right-to-left)
    setWaTranslator(WA?.tr ?? null, { dir: LANGUAGES.find((x) => x.code === code)?.dir ?? 'ltr' });
    L = LOCALES[code];
    stats[code] = { pictures: 0, steps: 0 };
    setTranslator(L.tr, { locale: code, ...(L.wrap ?? {}) });
    rmSync(new URL(`../${code}/`, import.meta.url), { recursive: true, force: true });
    rmSync(new URL(`../${seg(code)}/`, import.meta.url), { recursive: true, force: true });
    const groups = globalLessons(code);
    out(`/${seg(code)}/`, homePage());
    if (homeIndexable(code)) waSitemap.push({ path: `/${seg(code)}/`, alts: { ko: '/', ...Object.fromEntries(Object.keys(LOCALES).filter(homeIndexable).map((c) => [c, `/${seg(c)}/`])) } });
    out(`/${seg(code)}/galaxy/`, galaxyIndex(groups));
    out(`/${seg(code)}/privacy/`, privacyPage());
    out(`/${seg(code)}/terms/`, termsPage());
    for (const sub of ['galaxy/', 'privacy/', 'terms/']) waSitemap.push({ path: `/${seg(code)}/${sub}`, alts: allLangs(sub) });
    if (IP) {
      out(ipPath(code), ipIndexPage());
      if (IP.count) waSitemap.push({ path: ipPath(code), alts: ipAlts() });
      for (const ch of IP.chapters) for (const item of ch.lessons) if (item.open) { out(ipPath(code, item.slug), ipLessonPage(ch, item)); waSitemap.push({ path: ipPath(code, item.slug), alts: ipAlts(item.slug) }); }
    }
    if (YT) {
      out(ytPath(code), ytIndexPage());
      waSitemap.push({ path: ytPath(code), alts: ytAlts() });
      for (const ch of YT.chapters) for (const item of ch.lessons) if (item.open) { out(ytPath(code, item.slug), ytLessonPage(ch, item)); waSitemap.push({ path: ytPath(code, item.slug), alts: ytAlts(item.slug) }); }
    }
    for (const [app, C] of Object.entries(MSG_ALL[code] ?? {})) {
      out(msgPath(code, app), msgIndexPage(app));
      waSitemap.push({ path: msgPath(code, app), alts: msgAlts(app) });
      for (const ch of C.chapters) for (const item of ch.lessons) if (item.open) { out(msgPath(code, app, item.slug), msgLessonPage(app, ch, item)); waSitemap.push({ path: msgPath(code, app, item.slug), alts: msgAlts(app, item.slug) }); }
    }
    if (WA?.count) {
      out(waPath(code), waIndexPage());
      waSitemap.push({ path: waPath(code), alts: Object.fromEntries(Object.keys(WA_ALL).filter((c) => WA_ALL[c].count).map((c) => [c, waPath(c)])) });
      for (const ch of WA.chapters) for (const l of ch.lessons) { out(waPath(code, l.slug), waLessonPage(ch, l)); waSitemap.push({ path: waPath(code, l.slug), alts: waAlternates(l.id) }); }
    }
    let pages = 0;
    for (const { ch, lessons } of groups) {
      for (const x of lessons) {
        const m = metaOf(x.l.id);
        if (!rowsById.has(x.l.id)) {
          rowsById.set(x.l.id, { ch: ch.num, id: x.l.id, extra: x.l.extra, title: enG.TITLES[x.l.id]?.[1] ?? x.l.id, layer: x.l.extra ? 'A' : m.layer ?? 'A', support: m.support ? JSON.stringify({ minOneUI: m.support.minOneUI, only: m.support.only?.join(',') }).replace(/"/g, '') : '', langs: {} });
        }
        if (!x.en || !x.t) continue;
        const before = stats[code].pictures;
        const beforeSteps = stats[code].steps;
        const path = `/${seg(code)}/galaxy/${x.t[0]}/`;
        out(path, lessonPage(ch, x.l, x.t, x.en, lessons));
        pages++;
        rowsById.get(x.l.id).langs[code] = { path, status: status(x.l.id), pics: stats[code].pictures - before, steps: stats[code].steps - beforeSteps };
        sitemap.push({ path, id: x.l.id });
      }
    }
    result[code] = { pages, ...stats[code] };
  }
  setTranslator(null);
  WA = null; YT = null; setWaTranslator(null);
  const kakaotalk = buildKakaotalk({ version: VERSION, brandTagline: BRAND_TAGLINE });
  const koPages = buildKo({ version: VERSION, alternatesFor: (id) => { const a = lessonAlternates(id); delete a.ko; return a; }, ytAlts, ipAlts });
  const lastmod = lastmodFor(['/', ...koPages.map((x) => x.path), ...sitemap.map((x) => x.path), ...waSitemap.map((x) => x.path)]);
  const lm = (path) => (lastmod[path] ? `<lastmod>${lastmod[path]}</lastmod>` : '');
  // every built lesson is a complete translation: all language versions are listed (the review log is kept for the admin page only)
  const reviewedAlt = (id) => Object.entries(lessonAlternates(id));
  const altXml = (alts) => (alts.length > 1 ? alts.map(([c, p]) => `<xhtml:link rel="alternate" hreflang="${c}" href="${SITE_URL}${p}"/>`).join('') : '');
  const entries = [
    { path: '/', xml: `  <url><loc>${SITE_URL}/</loc>${lm('/')}</url>` },
    ...koPages.map(({ path, alts: kAlts }) => {
      const id = path.match(/^\/learn\/galaxy\/([^/]+)\/$/)?.[1];
      const alts = id ? reviewedAlt(id) : /^\/learn\/(youtube|iphone)\//.test(path) ? Object.entries(kAlts ?? {}) : [];
      return { path, xml: `  <url><loc>${SITE_URL}${path}</loc>${lm(path)}${altXml(alts)}</url>` };
    }),
    ...sitemap.map(({ path, id }) => ({ path, xml: `  <url><loc>${SITE_URL}${path}</loc>${lm(path)}${altXml(reviewedAlt(id))}</url>` })),
    ...waSitemap.map(({ path, alts }) => ({ path, xml: `  <url><loc>${SITE_URL}${path}</loc>${lm(path)}${altXml(Object.entries(alts))}</url>` })),
  ];
  // one sitemap per language (Korean site = "ko") + a sitemap index at /sitemap.xml (the address in robots.txt and Search Console)
  const partOf = (path) => { const first = path.split('/')[1]; return Object.keys(LOCALES).some((c) => seg(c) === first) ? first : 'ko'; };
  const parts = new Map();
  for (const e of entries) { const k = partOf(e.path); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(e); }
  for (const f of readdirSync(new URL('../', import.meta.url))) if (/^sitemap-[a-z-]+\.xml$/.test(f)) rmSync(new URL(`../${f}`, import.meta.url));
  const newest = (list) => list.map((e) => lastmod[e.path]).filter(Boolean).sort().at(-1);
  for (const [k, list] of parts) writeFileSync(new URL(`../sitemap-${k}.xml`, import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${list.map((e) => e.xml).join('\n')}
</urlset>
`);
  writeFileSync(new URL('../sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>
<!-- Sitemap index: Korean site + each language site (published pages with hreflang alternates). Admin pages stay out. -->
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...parts.keys()].map((k) => `  <sitemap><loc>${SITE_URL}/sitemap-${k}.xml</loc>${newest(parts.get(k)) ? `<lastmod>${newest(parts.get(k))}</lastmod>` : ''}</sitemap>`).join('\n')}
</sitemapindex>
`);
  // /rss.xml: Korean pages as an RSS 2.0 feed (Naver Search Advisor "RSS 제출"). Newest first, title/description read from the built pages.
  {
    const x = (s) => String(s).replace(/&(?!(?:amp|lt|gt|quot|#\d+);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const items = [];
    for (const { path } of parts.get('ko') ?? []) {
      const file = new URL(`..${path}index.html`, import.meta.url);
      if (!existsSync(file)) continue;
      const html = readFileSync(file, 'utf8');
      if (/name="robots" content="noindex/.test(html)) continue;
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
      const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
      if (!title) continue;
      items.push({ path, title: unesc(title), desc: unesc(desc), date: lastmod[path] ?? '2026-01-01' });
    }
    items.sort((a, b) => b.date.localeCompare(a.date) || a.path.localeCompare(b.path));
    const rfc = (d) => new Date(`${d}T09:00:00+09:00`).toUTCString();
    writeFileSync(new URL('../rss.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>DigiStep365 – 휴대폰 사용법 무료 교육</title>
<link>${SITE_URL}/</link>
<description>갤럭시·아이폰·카카오톡·유튜브 사용법과 생활 디지털 교육을 그림과 음성으로 한 단계씩 배우는 무료 수업</description>
<language>ko</language>
<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${items[0] ? `<lastBuildDate>${rfc(items[0].date)}</lastBuildDate>\n` : ''}${items.map((i) => `<item>
<title>${x(i.title)}</title>
<link>${SITE_URL}${i.path}</link>
<guid isPermaLink="true">${SITE_URL}${i.path}</guid>
<description>${x(i.desc)}</description>
<pubDate>${rfc(i.date)}</pubDate>
</item>`).join('\n')}
</channel>
</rss>
`);
  }
  // /llms.txt: short site guide for AI search tools (built from the same data, so the numbers stay right)
  {
    const ko = [['갤럭시 사용법', '/learn/galaxy/'], ['아이폰 사용법', '/learn/iphone/'], ['카카오톡 사용법', '/learn/kakaotalk/'], ['유튜브 사용법', '/learn/youtube/'], ['전화 사기 예방 교실', '/learn/scam/'], ['생활 디지털 연습장(키오스크·교통·병원·은행 앱)', '/learn/digital/'], ['시니어 AI 교실(ChatGPT·Gemini)', '/learn/ai/'], ['시니어 창작교실', '/learn/creative/'], ['시니어 재취업·창업교실', '/learn/career/']];
    const langs = Object.keys(LOCALES).map((c) => `- ${LANGUAGES.find((x) => x.code === c)?.name ?? c} (${c}): ${SITE_URL}/${seg(c)}/ — Galaxy ${SITE_URL}/${seg(c)}/galaxy/ · iPhone ${SITE_URL}/${seg(c)}/iphone/ · WhatsApp ${SITE_URL}/${seg(c)}/whatsapp/ · YouTube ${SITE_URL}/${seg(c)}/youtube/`);
    writeFileSync(new URL('../llms.txt', import.meta.url), `# DigiStep365

> Free, sign-up-free digital lessons for seniors and smartphone beginners: how to use Samsung Galaxy, iPhone, KakaoTalk (Korea) / WhatsApp (other countries) and YouTube, step by step with pictures and voice. Korean site at ${SITE_URL}/ and ${Object.keys(LOCALES).length} more language sites. ${entries.length.toLocaleString('en-US')} pages in the sitemap.

Each lesson shows one action per step with a drawn example screen and a red circle on the button to press. Pictures are drawings for learning, not screenshots of the real apps; menu names may differ slightly by phone, country and app version. DigiStep365 is independent and not affiliated with Samsung, Apple, Kakao, Meta or Google.

## 한국어 (Korean site)
- 전체 수업: ${SITE_URL}/learn/
${ko.map(([t, p]) => `- ${t}: ${SITE_URL}${p}`).join('\n')}

## Other languages
${langs.join('\n')}

## More
- Sitemap: ${SITE_URL}/sitemap.xml
- Privacy: ${SITE_URL}/privacy/ · Terms: ${SITE_URL}/terms/
`);
  }
  out('/admin/', adminPage([...rowsById.values()]));
  out('/admin/edit/', editPage());
  mkdirSync(new URL('../admin/data/', import.meta.url), { recursive: true });
  for (const code of Object.keys(LOCALES)) writeFileSync(new URL(`../admin/data/${code}.json`, import.meta.url), JSON.stringify(editData(code)));
  writeFileSync(new URL('../robots.txt', import.meta.url), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  return { ...result, indexed: sitemap.length, total: rowsById.size, koPages: koPages.length, kakaotalk, whatsapp, iphone, youtube: { langs: ['ko', ...Object.keys(YT_ALL)], lessons: YT_KO?.count, steps: YT_KO?.steps } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(build());
