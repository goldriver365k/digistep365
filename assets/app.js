/**
 * DigiStep365 시니어 교육 플랫폼 — 화면 코드
 *
 * 주소(해시)
 *   #/                         홈(카테고리 5개)
 *   #/galaxy                   갤럭시 휴대폰 사용방법: 22개 목차, 이어서 하기, 검색
 *   #/galaxy/01                목차 01의 세부 수업 목록
 *   #/lesson/<수업id>/start    실제 휴대폰 실습 안내(필요한 수업만)
 *   #/lesson/<수업id>/<n>      카드 n번째(1부터)
 *   #/lesson/<수업id>/done     완료 화면
 *   #/soon/<카테고리id>        준비 중 카테고리
 *
 * 진행 상황과 글씨 크기는 이 기기의 localStorage 에만 저장한다(서버로 보내지 않음).
 */
import { CATEGORIES } from '../data/categories.js?v=20261214.0730';
import { CHAPTERS, GROUPS, findLesson as findGalaxyLesson, allLessons } from '../data/galaxy/index.js?v=20261214.0730';
import * as DIGITAL from '../data/digital/index.js?v=20261214.0730';
import * as AI from '../data/ai/index.js?v=20261214.0730';
import * as SCAM from '../data/scam/index.js?v=20261214.0730';
import * as CREATIVE from '../data/creative/index.js?v=20261214.0730';
import * as CAREER from '../data/career/index.js?v=20261214.0730';
/** 목차형 과정(생활 디지털 연습장·시니어 AI 교실): 주소 #/<키> */
import * as KAKAO from '../data/kakaotalk/public.js?v=20261214.0730';
// 카카오톡 사용법: 국내 전용. 공개된(실제 화면·검수 완료) 수업만 카드가 있고 나머지는 ‘수업 준비 중’
const COURSES = { kakaotalk: KAKAO, digital: DIGITAL, ai: AI, scam: SCAM, creative: CREATIVE, career: CAREER };
import { BASE } from '../data/galaxy/helpers.js?v=20261214.0730';
import { renderScreen } from './screens.js?v=20261214.0730';
import { renderKakao } from './kakao-screens.js?v=20261214.0730';
import { appInfo, appIconStandalone } from './apps.js?v=20261214.0730';
import { speechText, stepWords, pickVoice, koreanVoices, voiceLabel, SPEECH } from './speech.js?v=20261214.0730';
import { VERSION } from './version.js?v=20261214.0730';
import { SERIES, MODELS, ONEUI, BASE_ONEUI, modelOf, seriesOf, deviceLabel, supportFor, SUPPORT_LABEL } from '../data/devices.js?v=20261214.0730';
import { heroInner } from '../i18n/home-hero.js?v=20261214.0730';
import { metaOf } from '../data/galaxy/meta.js?v=20261214.0730';

const STORE_KEY = 'dojeon365.galaxy.v1';
// 목차 구분별 분야 색(디자인 시스템): 기초 파랑, 생활 초록, 응용 보라, 고급 및 문제 해결 남색
const GROUP_CAT = { basic: 'cat-1', life: 'cat-3', apply: 'cat-2', adv: 'cat-4' };
const HOME_CAT = { galaxy: 'cat-1', iphone: 'cat-1', kakaotalk: 'cat-5', scam: 'cat-4', 'digital-life': 'cat-3', ai: 'cat-2', creative: 'cat-3', career: 'cat-1', youtube: 'cat-3' };
// 과정 아이콘(Lucide, ISC 라이선스): 24 격자·선 굵기 2로 통일
const LU = (d) => `<svg class="cat__ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CAT_ICON = {
  galaxy: LU('<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>'),
  iphone: LU('<rect width="14" height="20" x="5" y="2" rx="3" ry="3"/><path d="M10 5h4"/>'),
  kakaotalk: LU('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
  scam: LU('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'),
  'digital-life': LU('<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>'),
  ai: LU('<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>'),
  creative: LU('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>'),
  career: LU('<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>'),
  youtube: LU('<circle cx="12" cy="12" r="10"/><path d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"/>'),
};
// 카테고리별 ‘수업 준비 중’ 표시: 카카오톡은 공개 수업이 하나도 없을 때만
const isPreparing = (c) => (c.id === 'kakaotalk' ? KAKAO.PUBLIC_COUNT === 0 || KAKAO.PUBLIC_COUNT < KAKAO.allLessons().length : c.preparing);
const app = document.getElementById('app');

/* ---------- 저장 ---------- */

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}');
    return { lessons: {}, current: null, font: 'normal', mode: {}, device: null, ...v };
  } catch {
    return { lessons: {}, current: null, font: 'normal', mode: {}, device: null };
  }
}
let store = load();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* 저장할 수 없는 환경에서도 수업은 진행된다 */ }
}

/* ---------- 도구 ---------- */

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const two = (n) => String(n).padStart(2, '0');
const norm = (s) => String(s ?? '').toLowerCase().replace(/[\s·‘’'".,!?~()/-]+/g, '');

const ICON = {
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  done: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  speak: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  chev: '<svg viewBox="0 0 24 24" aria-hidden="true" class="chev"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>',
};

/* ---------- 글씨 크기 ---------- */

const FONT_LABEL = { normal: '보통', large: '크게', xlarge: '아주 크게' };
function applyFont() { document.documentElement.dataset.font = store.font in FONT_LABEL ? store.font : 'normal'; }
function fontControl() {
  return `<div class="font-ctl" role="group" aria-label="글씨 크기">
    <span class="font-ctl__label" aria-hidden="true">글씨</span>
    ${Object.entries(FONT_LABEL).map(([k, v]) => `<button type="button" class="font-ctl__btn" data-font="${k}" aria-pressed="${store.font === k}">${v}</button>`).join('')}
  </div>`;
}

function topbar({ back, backLabel = '뒤로', title = '' } = {}) {
  return `<header class="topbar">
    ${back ? `<a class="topbar__back" href="${back}">${ICON.prev}<span>${esc(backLabel)}</span></a>` : `<a class="topbar__brand" href="#/"><img class="logo-mark" src="assets/logo-mark.png" alt="" width="45" height="48"><span class="logo-text"><span class="logo-name">Digi<b>Step</b>365</span><small class="logo-sub" lang="en">Easy Digital Lesson</small></span><span class="sr-only"> — 홈으로</span></a>`}
    ${title ? `<span class="topbar__title">${esc(title)}</span>` : ''}
    ${fontControl()}
  </header>`;
}

/* ---------- 화면: 홈 ---------- */

function viewHome() {
  document.title = '휴대폰 사용법 | 갤럭시·아이폰·카카오톡 사용법 | DigiStep365';
  return `${topbar()}
  <section class="band home-band">
    <div class="band__in home-hero">
      <p class="numblock numblock--hero" aria-hidden="true"><small>한 번에</small><b>1</b><small>동작씩</small></p>
      <div class="home-hero__body">${heroInner('ko')}</div>
    </div>
  </section>
  <main class="page page--wide" id="main">
    <h2 class="section-h">배우고 싶은 교육을 고르세요</h2>
    <ul class="cat-list cat-grid">
      ${CATEGORIES.map((c, i) => `<li>
        <a class="cat ${HOME_CAT[c.id] ?? 'cat-1'} ${c.ready ? '' : 'cat--soon'}" href="${!c.ready ? `#/soon/${c.id}` : c.href.startsWith('#/') ? `/learn/${c.href.slice(2)}/` : c.href}"${c.ready && c.href.startsWith('#/') ? ` data-spa="${c.href}"` : ''}>
          <span class="cat__tile" aria-hidden="true">${CAT_ICON[c.id] ?? ''}<span class="cat__num">${i + 1}</span></span>
          <span class="cat__body"><span class="cat__title">${esc(c.title)}</span><span class="cat__desc">${esc(c.desc)}</span>${!c.ready ? '<span class="badge badge--soon">준비 중</span>' : isPreparing(c) ? `<span class="badge badge--doing">${c.id === 'kakaotalk' && KAKAO.PUBLIC_COUNT ? `수업 ${KAKAO.PUBLIC_COUNT}개 공개 · 나머지 준비 중` : '목차 공개 · 수업 준비 중'}</span>` : ''}</span>
          ${ICON.chev}
        </a></li>`).join('')}
    </ul>
    <p class="home-about">DigiStep365는 갤럭시, 아이폰, 카카오톡 등 스마트폰 사용법을 누구나 쉽게 배울 수 있는 무료 디지털 교육 플랫폼입니다. 휴대폰 기초 사용법부터 사진 보내기, 인터넷 검색, 생활 앱, 인공지능 활용까지 단계별로 배울 수 있습니다.</p>
    <p class="version">버전 ${esc(VERSION)} · 화면이 예전과 같으면 새로고침해 주세요.</p>
  </main>`;
}

function viewSoon(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  document.title = `${c?.title ?? '준비 중'} | DigiStep365`;
  return `${topbar({ back: '#/', backLabel: '홈으로' })}
  <main class="page" id="main">
    <h1 class="page__title">${esc(c?.title ?? '준비 중')}</h1>
    <p class="lead">이 교실은 준비하고 있어요. 먼저 ‘갤럭시 휴대폰 사용방법’을 배워 보세요.</p>
    <a class="btn btn--primary btn--block" href="#/galaxy">갤럭시 휴대폰 사용방법 열기 ${ICON.next}</a>
  </main>`;
}

/* ---------- 화면: 22개 목차 ---------- */

/** 두 과정(갤럭시·생활 디지털)에서 수업 찾기 */
function findLesson(id) {
  const g = findGalaxyLesson(id);
  if (g) return g;
  for (const [key, mod] of Object.entries(COURSES)) {
    const d = mod.allLessons().find((e) => e.lesson.id === id);
    if (d) return { ...d, chapter: { ...d.chapter, course: key } };
  }
  return null;
}
const chapterHref = (chapter) => `#/${chapter.course && COURSES[chapter.course] ? chapter.course : 'galaxy'}/${two(chapter.num)}`;

function lessonState(id) { return store.lessons[id] ?? { card: 0, done: false }; }

function resumeBox(course = 'galaxy') {
  const cur = store.current;
  if (!cur) return '';
  const found = findLesson(cur.id);
  if (!found || (found.chapter.course ?? 'galaxy') !== course) return '';
  const { lesson, chapter } = found;
  const n = Math.min(cur.card, lesson.cards.length - 1) + 1;
  return `<section class="resume" aria-labelledby="resume-h">
    <h2 id="resume-h" class="resume__h">이어서 하기</h2>
    <a class="resume__link" href="#/lesson/${lesson.id}/${n}">
      <span class="resume__chapter">${two(chapter.num)}. ${esc(chapter.title)}</span>
      <span class="resume__title">${esc(lesson.title)}</span>
      <span class="resume__step">${lesson.cards.length}단계 중 ${n}단계부터</span>
      ${ICON.chev}
    </a>
  </section>`;
}

const EXAMPLES = ['글씨가 작아요', '소리가 안 나요', '사진 보내기', '전화 걸기', '와이파이'];
const KAKAO_EXAMPLES = ['카톡 사진 보내기', '카카오톡 친구 추가', '카톡 글씨 크게', '카톡 영상통화', '카톡 알림 끄기'];
/** 갤럭시·카카오톡 통합 검색 상자 */
function searchBox(examples, placeholder) {
  return `<section class="search" aria-labelledby="search-h">
      <h2 id="search-h" class="search__h">무엇이 궁금하세요?</h2>
      <form class="search__form" role="search" data-search>
        <label class="sr-only" for="q">찾고 싶은 내용</label>
        <input id="q" name="q" type="search" class="search__input" placeholder="${esc(placeholder)}" autocomplete="off" enterkeyhint="search">
        <button type="submit" class="btn btn--primary search__btn">${ICON.search}<span>찾기</span></button>
      </form>
      <div class="chips" aria-label="자주 찾는 말">${examples.map((e) => `<button type="button" class="chip" data-example="${esc(e)}">${esc(e)}</button>`).join('')}</div>
      <div class="search__results" id="results" aria-live="polite"></div>
    </section>`;
}

function viewGalaxy() {
  document.title = '갤럭시 휴대폰 사용방법 | DigiStep365';
  const done = (ch) => ch.lessons.filter((l) => lessonState(l.id).done).length;
  return `${topbar({ back: '#/', backLabel: '홈으로' })}
  <main class="page" id="main">
    <h1 class="page__title">갤럭시 휴대폰 사용방법</h1>
    <p class="lead">22개 목차 중 배우고 싶은 것을 누르세요.</p>
    ${deviceBox()}
    ${resumeBox()}
    ${searchBox(EXAMPLES, '예: 글씨가 작아요')}
    ${GROUPS.map((g) => `<section class="toc-group ${GROUP_CAT[g.id]}" aria-labelledby="g-${g.id}">
      <h2 class="toc-group__h" id="g-${g.id}">${esc(g.title)}</h2>
      <ol class="toc">
        ${CHAPTERS.filter((ch) => ch.group === g.id).map((ch) => `<li>
          <a class="toc__row" href="#/galaxy/${two(ch.num)}">
            <span class="toc__num">${two(ch.num)}</span>
            <span class="toc__body"><span class="toc__title">${esc(ch.title)}</span>
              <span class="toc__meta">수업 ${ch.lessons.length}개${done(ch) ? ` · ${done(ch)}개 마침` : ''}</span></span>
            ${ICON.chev}
          </a></li>`).join('')}
      </ol>
    </section>`).join('')}
  </main>`;
}

/* ---------- 내 휴대폰(기종·One UI 버전) ---------- */
// 고르지 않아도 모든 수업을 볼 수 있다(공통 사용법). 고른 값은 이 기기 브라우저에만 저장.

function deviceBox() {
  const label = deviceLabel(store.device);
  return `<section class="device-box" aria-labelledby="dev-h">
    <h2 class="device-box__h" id="dev-h">내 휴대폰</h2>
    <p class="device-box__now">${label ? esc(label) : '고르지 않음 · 공통 사용법으로 보는 중'}</p>
    <p class="device-box__help">${label ? '수업마다 이 휴대폰에서 되는지 표시해 드려요.' : '기종과 One UI 버전을 고르면 수업마다 되는지 알려 드려요. 고르지 않아도 됩니다.'}</p>
    <a class="btn btn--block" href="#/device">${label ? '내 휴대폰 바꾸기' : '내 휴대폰 고르기'}</a>
  </section>`;
}

function supportBadge(lesson) {
  const s = supportFor(metaOf(lesson.id), store.device);
  return s ? `<span class="badge badge--sup-${s.level}" title="${esc(s.text)}">${esc(SUPPORT_LABEL[s.level])}</span>` : '';
}

function supportNotice(lesson) {
  const s = supportFor(metaOf(lesson.id), store.device);
  if (!s || s.level === 'ok') return '';
  return `<p class="sup-note sup-note--${s.level}"><strong>${esc(SUPPORT_LABEL[s.level])}</strong> ${esc(deviceLabel(store.device))}: ${esc(s.text)}. 이 수업은 ${esc(BASE.model)} · ${esc(BASE.software)} 화면 기준이에요.</p>`;
}

function optRow(dev, val, title, desc, pressed = false) {
  return `<li><button type="button" class="opt" data-dev="${dev}" data-val="${esc(val)}" aria-pressed="${pressed}">
    <span class="opt__body"><span class="opt__title">${esc(title)}</span>${desc ? `<span class="opt__desc">${esc(desc)}</span>` : ''}</span>${ICON.chev}</button></li>`;
}

function viewDevice(step) {
  const d = store.device ?? {};
  const help = `<a class="btn btn--block" href="#/lesson/g18-version/1">기종·버전 확인하는 방법 보기</a>`;
  document.title = '내 휴대폰 고르기 | DigiStep365';
  if (step === 'oneui') {
    const m = modelOf(d.model);
    return `${topbar({ back: d.series && d.series !== 'etc' ? `#/device/${d.series}` : '#/device', backLabel: '이전' })}
    <main class="page" id="main">
      <h1 class="page__title">One UI 버전을 고르세요</h1>
      <p class="lead">${m ? esc(m.name) : '기종 모름'} · 설정 → 폰 정보 → 소프트웨어 정보 → ‘One UI 버전’에서 볼 수 있어요.</p>
      <ul class="opt-list">${ONEUI.map((o) => optRow('oneui', o.v, `One UI ${o.v}`, `Android ${o.android}${o.v === BASE_ONEUI ? ' · 이 사이트 수업의 기준 버전' : ''}`, d.oneui === o.v)).join('')}
        ${optRow('oneui', '', 'One UI 버전을 모르겠습니다', '버전과 상관없는 공통 설명으로 볼게요', d.model !== undefined && !d.oneui)}</ul>
      ${help}
    </main>`;
  }
  const series = seriesOf(step);
  if (series) {
    const list = MODELS.filter((m) => m.series === series.id);
    return `${topbar({ back: '#/device', backLabel: '이전' })}
    <main class="page" id="main">
      <h1 class="page__title">${esc(series.name)}</h1>
      <p class="lead">내 휴대폰 이름을 누르세요.</p>
      <ul class="opt-list">${list.map((m) => optRow('model', m.id, m.name, m.code ? `모델 번호 ${m.code}…` : '', d.model === m.id)).join('')}
        ${optRow('model', `?${series.id}`, '이 중에서 내 기종을 모르겠습니다', '시리즈만 기억할게요', d.series === series.id && !d.model)}</ul>
      ${help}
    </main>`;
  }
  return `${topbar({ back: '#/galaxy', backLabel: '목차로' })}
  <main class="page" id="main">
    <h1 class="page__title">내 휴대폰 고르기</h1>
    <p class="lead">고르지 않아도 모든 수업을 볼 수 있어요. 고르면 수업마다 내 휴대폰에서 되는지 알려 드려요.</p>
    ${deviceLabel(d) ? `<p class="device-box__now">지금: ${esc(deviceLabel(d))}</p>` : ''}
    <h2 class="sub-h choice-h">1. 공통 사용법으로 시작하기</h2>
    <ul class="opt-list">
      ${optRow('reset', '', '공통 사용법으로 시작하기', '기종을 고르지 않고 모든 수업을 봐요', !deviceLabel(d))}
    </ul>
    <h2 class="sub-h choice-h">2. 내 휴대폰 선택하기</h2>
    <section class="howto" aria-labelledby="howto-h">
      <h3 class="howto__h" id="howto-h">먼저 내 휴대폰 정보를 확인하세요</h3>
      <p class="howto__lead">휴대폰에서 아래 순서대로 누르면 기종 이름과 소프트웨어(One UI) 버전이 나와요.</p>
      <ol class="howto__steps">
        <li><b>설정</b> 앱을 누르세요.</li>
        <li>맨 아래쪽 <b>폰 정보</b>를 누르세요.</li>
        <li>맨 위에 나온 <b>기종 이름</b>(예: Galaxy S26)과 <b>모델명</b>(예: SM-S942N)을 확인하세요.</li>
        <li><b>소프트웨어 정보</b>를 누르세요.</li>
        <li><b>One UI 버전</b>(예: 9.0)을 확인하세요.</li>
      </ol>
      <p class="howto__note">메뉴 이름은 기종에 따라 ‘휴대전화 정보’나 ‘디바이스 정보’로 보일 수 있어요. 설정 맨 위 검색(돋보기)에 ‘폰 정보’를 적어도 찾을 수 있어요.</p>
      <a class="btn btn--primary btn--block" href="#/lesson/g18-version/1">연습 화면으로 따라 해 보기</a>
    </section>
    <h3 class="sub-h">확인했으면 시리즈를 고르세요</h3>
    <ul class="opt-list">${SERIES.map((s) => `<li><a class="opt" href="#/device/${s.id}" aria-current="${d.series === s.id}"><span class="opt__body"><span class="opt__title">${esc(s.name)}</span></span>${ICON.chev}</a></li>`).join('')}
      ${optRow('model', '?', '내 휴대폰 기종을 모르겠습니다', '다음 화면에서 One UI 버전만 고를 수 있어요')}</ul>
    <p class="hint">휴대폰 정보는 이 기기의 브라우저에만 저장하고 어디에도 보내지 않아요. 저희가 기종을 짐작해서 정하지 않아요.</p>
  </main>`;
}

function chooseDevice(kind, val) {
  const d = { ...(store.device ?? {}) };
  if (kind === 'reset') { store.device = null; save(); location.hash = '#/galaxy'; return; }
  if (kind === 'model') {
    if (val.startsWith('?')) { d.model = null; d.series = val.slice(1) || null; }
    else { d.model = val; d.series = modelOf(val)?.series ?? null; }
    store.device = d; save(); location.hash = '#/device/oneui'; return;
  }
  if (kind === 'oneui') { d.oneui = val || null; if (d.model === undefined) d.model = null; store.device = d; save(); location.hash = '#/galaxy'; }
}

/* ---------- 검색 ---------- */

let INDEX = null;
function searchIndex() {
  if (INDEX) return INDEX;
  // 국내 통합 검색: 갤럭시 + 카카오톡(준비 중인 카카오톡 수업도 목차로 안내)
  const kakao = KAKAO.allLessons().map(({ lesson, chapter }) => ({ lesson, chapter: { ...chapter, course: 'kakaotalk' } }));
  INDEX = [...allLessons(), ...kakao].map(({ lesson, chapter }) => ({
    lesson, chapter,
    title: norm(lesson.title),
    keys: lesson.q.map(norm),
    chapterTitle: norm(chapter.title),
    all: norm([lesson.title, chapter.title, ...lesson.q, ...lesson.cards.map((c) => c.text)].join(' ')),
  }));
  return INDEX;
}

/** 생활 속 표현으로 수업 찾기. 점수 높은 순서로 돌려준다. */
export function search(query) {
  const q = norm(query);
  if (!q) return [];
  const tokens = String(query).split(/\s+/).map(norm).filter((t) => t.length >= 2);
  const scored = [];
  for (const e of searchIndex()) {
    let s = 0;
    if (e.title.includes(q)) s += 10;
    if (e.keys.some((k) => k.includes(q) || (q.length >= 3 && q.includes(k) && k.length >= 3))) s += 8;
    if (e.chapterTitle.includes(q)) s += 4;
    if (!s && e.all.includes(q)) s += 2;
    if (!s && tokens.length > 1 && tokens.every((t) => e.all.includes(t))) s += 2;
    if (s) scored.push({ ...e, s });
  }
  return scored.sort((a, b) => b.s - a.s || a.chapter.num - b.chapter.num).slice(0, 12);
}

/** 검색 결과 한 줄: 카드가 없는(준비 중) 카카오톡 수업은 목차로 안내 */
function searchRow(lesson, chapter) {
  if (lesson.cards.length) return lessonRow(lesson, chapter, true);
  return `<li><a class="lesson-row lesson-row--soon cat-5" href="#/${chapter.course}/${two(chapter.num)}">
    <span class="lesson-row__body"><span class="lesson-row__chapter">카카오톡 · ${two(chapter.num)}. ${esc(chapter.title)}</span>
      <span class="lesson-row__title">${esc(lesson.title)}</span>
      <span class="lesson-row__meta"><span class="badge badge--soon">수업 준비 중</span></span></span>${ICON.chev}</a></li>`;
}

let searchTimer;
function showResults(query) {
  const box = document.getElementById('results');
  if (!box) return;
  const list = search(query);
  clearTimeout(searchTimer);
  if (query.trim()) searchTimer = setTimeout(() => track('ds_search', { search_term: query.trim().slice(0, 40), results: list.length, kakaotalk_results: list.filter((x) => x.chapter.course === 'kakaotalk').length }), 1500);
  if (!query.trim()) { box.innerHTML = ''; return; }
  box.innerHTML = list.length
    ? `<p class="search__count">‘${esc(query)}’ 수업 ${list.length}개</p><ul class="lesson-list">${list.map(({ lesson, chapter }) => searchRow(lesson, chapter)).join('')}</ul>`
    : `<p class="search__count">‘${esc(query)}’에 맞는 수업을 찾지 못했어요. 다른 말로 찾아보거나 아래 목차를 눌러 보세요.</p>`;
}

/* ---------- 화면: 세부 수업 목록 ---------- */

function lessonHref(lesson) {
  return lesson.intro ? `#/lesson/${lesson.id}/start` : `#/lesson/${lesson.id}/1`;
}

function lessonRow(lesson, chapter, withChapter = false) {
  const st = lessonState(lesson.id);
  const status = st.done ? '<span class="badge badge--done">마침</span>' : store.current?.id === lesson.id ? '<span class="badge badge--doing">하던 중</span>' : '';
  const cat = GROUP_CAT[chapter.group] ?? (COURSES[chapter.course]?.GROUPS ?? []).find((g) => g.id === chapter.group)?.cat ?? '';
  return `<li><a class="lesson-row ${cat}" href="${lessonHref(lesson)}">
    <span class="lesson-row__body">
      ${withChapter ? `<span class="lesson-row__chapter">${two(chapter.num)}. ${esc(chapter.title)}</span>` : ''}
      <span class="lesson-row__title">${esc(lesson.title)}</span>
      <span class="lesson-row__meta">${lesson.cards.length}단계${lesson.models ? ` · <span class="badge badge--model">${esc(lesson.models)}</span>` : ''} ${status} ${chapter.course ? '' : supportBadge(lesson)}</span>
    </span>${ICON.chev}</a></li>`;
}

function viewChapter(num) {
  const ch = CHAPTERS.find((c) => c.num === Number(num));
  if (!ch) return viewNotFound();
  document.title = `${two(ch.num)}. ${ch.title} | 갤럭시 휴대폰 사용방법 | DigiStep365`;
  const group = GROUPS.find((g) => g.id === ch.group);
  return `${topbar({ back: '#/galaxy', backLabel: '목차로' })}
  <main class="page ${GROUP_CAT[ch.group] ?? ''}" id="main">
    <h1 class="page__title">${two(ch.num)}. ${esc(ch.title)}</h1>
    <p class="lead">${esc(group?.title ?? '')} · 배울 수업을 누르세요. 첫 단계부터 시작해요.</p>
    <ul class="lesson-list">${ch.lessons.map((l) => lessonRow(l, ch)).join('')}</ul>
  </main>`;
}

/* ---------- 화면: 실제 휴대폰 실습 안내 ---------- */

function viewIntro(lesson, chapter) {
  const i = lesson.intro;
  document.title = `${lesson.title} | 시작하기 전에`;
  const pic = renderScreen(i.screen, i.target);
  return `${topbar({ back: `${chapterHref(chapter)}`, backLabel: '수업 목록' })}
  <main class="page" id="main">
    <h1 class="page__title">${esc(lesson.title)}</h1>
    <section class="intro">
      <h2 class="intro__h" tabindex="-1" id="instr">${esc(i.title)}</h2>
      <p class="intro__text">${esc(i.text)}</p>
      <figure class="stage stage--small stage--object"><div class="stage__frame"><div class="stage__pic" role="img" aria-label="${esc(i.alt)}">${pic.svg}</div></div></figure>
      <p class="intro__text">${esc(i.after)}</p>
    </section>
    <div class="intro__choices">
      <a class="btn btn--primary btn--block" href="#/lesson/${lesson.id}/1" data-mode="real">실제 휴대폰으로 따라 하기 ${ICON.next}</a>
      <a class="btn btn--block" href="#/lesson/${lesson.id}/1" data-mode="practice">연습 화면으로만 배우기 ${ICON.next}</a>
    </div>
  </main>`;
}

/* ---------- 화면: 카드 ---------- */

let speaking = false;
function stopSpeak() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  speaking = false;
}

function cardFigure(card) {
  if (card.photo) {
    const t = card.photo.target;
    // 세로로 긴 실제 화면 캡처: 한 화면 안에 빨간 원까지 보이게 높이를 줄인다(비율 그대로라 원 위치는 정확)
    const tall = card.photo.w && card.photo.h > card.photo.w * 1.3 ? ` stage__frame--tall" style="--ar:${card.photo.w / card.photo.h}` : '';
    return `<div class="stage__frame${tall}"><div class="stage__pic stage__pic--photo" role="img" aria-label="${esc(card.photo.alt ?? card.alt)}">
      <img src="${esc(card.photo.src)}" alt="" />
      ${t ? `<span class="photo-ring${card.photo.src.startsWith('/images/kakaotalk/') ? ' photo-ring--circle' : ''}" style="left:${t.x}%;top:${t.y}%;width:${t.w}%;height:${t.h}%"></span>` : ''}
    </div>${t && card.action !== 'self' ? `<button type="button" class="hit" style="left:${t.x}%;top:${t.y}%;width:${t.w}%;height:${t.h}%" aria-label="연습: ${esc(card.target)} 누르기"></button>` : ''}</div>`;
  }
  const pic = card.k ? renderKakao(card.k, card.target, card.action) : renderScreen(card.screen, card.target, card.action);
  const t = pic.target;
  const pct = (v, total) => `${(v / total) * 100}%`;
  const practice = card.done === 'practice' && t;
  const verb = card.action === 'hold' ? '길게 누르기' : card.action.startsWith('swipe') ? '밀기' : '누르기';
  return `<div class="stage__frame"><div class="stage__pic" role="img" aria-label="${esc(card.alt)}">${pic.svg}</div>
    ${practice ? `<button type="button" class="hit hit--${card.action}" style="left:${pct(t.x, pic.width)};top:${pct(t.y, pic.height)};width:${pct(t.w, pic.width)};height:${pct(t.h, pic.height)}" aria-label="연습: ${esc(card.target)} ${verb}"></button>` : ''}</div>`;
}

/** 앱을 다루는 카드: 실제 앱 아이콘 모양과 화면에 보이는 이름·공식 이름 */
function appTag(card) {
  const info = card.app ? appInfo(card.app) : null;
  if (!info) return '';
  return `<p class="app-tag">${appIconStandalone(info.label, 48)}<span class="app-tag__body"><span class="app-tag__label">화면에 보이는 이름</span><strong class="app-tag__name">${esc(info.label)}</strong>${info.full !== info.label ? `<span class="app-tag__full">공식 이름: ${esc(info.full)}</span>` : ''}</span></p>`;
}

function practiceHint(card) {
  if (card.done !== 'practice') return '실제 휴대폰에서 직접 해 보고 ‘다음’을 누르세요.';
  if (card.action === 'hold') return '연습: 빨간 테두리 안을 손가락으로 길게 눌러 보세요.';
  if (card.action.startsWith('swipe')) return '연습: 화살표 방향으로 그림을 밀어 보세요.';
  return '연습: 그림에서 빨간 테두리 안을 눌러 보세요.';
}

function viewCard(lesson, chapter, idx) {
  const cards = lesson.cards;
  const card = cards[idx];
  const total = cards.length;
  const isLast = idx === total - 1;
  const real = store.mode[lesson.id] === 'real';
  const doneLabel = (real && card.realDoneLabel) || card.doneLabel || '완료';
  document.title = `${idx + 1}/${total} ${lesson.title} | ${COURSES[chapter.course]?.COURSE?.title ?? '갤럭시 휴대폰 사용방법'}`;
  return `<div class="lesson">
  <header class="lesson__top">
    <a class="lesson__close" href="${chapterHref(chapter)}">${ICON.close}<span>닫기</span></a>
    <span class="lesson__chapter">${two(chapter.num)}. ${esc(chapter.title)}</span>
    ${fontControl()}
  </header>
  <main class="lesson__main" id="main">
    <h1 class="lesson__title">${esc(lesson.title)}</h1>
    ${lesson.models ? `<p class="badge badge--model">${esc(lesson.models)}</p>` : ''}
    ${chapter.course ? '' : supportNotice(lesson)}
    ${chapter.course === 'kakaotalk' && lesson.check ? `<p class="badge badge--model">${esc(lesson.check)}</p>` : ''}
    <p class="step" aria-hidden="true"><span class="step__text">${total}단계 중 <strong>${idx + 1}단계</strong></span>
      <span class="step__bar"><span style="width:${((idx + 1) / total) * 100}%"></span></span></p>
    <h2 class="instr" id="instr" tabindex="-1"><span class="sr-only">${stepWords(idx, total)}, 모두 ${total}단계. </span>${esc(card.text)}</h2>
    ${appTag(card)}
    ${card.hint ? `<p class="hint">${esc(card.hint)}</p>` : ''}
    ${card.note ? `<p class="note"><strong>알아두세요</strong> ${esc(card.note)}</p>` : ''}
    <figure class="stage${card.photo || ['side', 'info', 'kiosk', 'receipt', 'selfcheckout'].includes(card.screen?.kind) ? ' stage--object' : ''}" data-action="${esc(card.action)}">
      ${cardFigure(card)}
      <figcaption class="stage__cap">${esc(practiceHint(card))}</figcaption>
    </figure>
    <p class="feedback" id="feedback" role="status" aria-live="polite"></p>
    <button type="button" class="btn btn--speak" data-speak>${ICON.speak}<span>음성으로 듣기</span></button>
    <details class="voice" data-voice-box hidden>
      <summary>목소리 바꾸기</summary>
      <p class="voice__help">마음에 드는 목소리를 누르면 바로 들려 드려요. 고른 목소리를 기억해요.</p>
      <div class="voice__list" role="radiogroup" aria-label="목소리" data-voice-list></div>
    </details>
    <details class="meta">
      <summary>이 수업의 기준과 출처</summary>
      <dl>
        <dt>기준 기종</dt><dd>${esc(lesson.model ?? BASE.model)}</dd>
        <dt>확인한 소프트웨어</dt><dd>${esc(lesson.software ?? BASE.software)}</dd>
        <dt>확인한 날짜</dt><dd>${esc(lesson.checked ?? BASE.checked)}</dd>
        ${lesson.models ? `<dt>지원 기종</dt><dd>${esc(lesson.models)}</dd>` : ''}
        ${!chapter.course && deviceLabel(store.device) ? `<dt>내 휴대폰</dt><dd>${esc(deviceLabel(store.device))} — ${esc(supportFor(metaOf(lesson.id), store.device).text)}</dd>` : ''}
        ${lesson.check ? `<dt>확인 상태</dt><dd>${esc(lesson.check)}</dd>` : ''}
      </dl>
      <ul class="meta__src">${lesson.src.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul>
    </details>
    ${chapter.course ? brandNote(chapter.course) : ''}
  </main>
  <nav class="navbar" aria-label="단계 이동">
    ${idx === 0
      ? `<a class="btn btn--nav" href="${chapterHref(chapter)}">${ICON.prev}<span>목록</span></a>`
      : `<a class="btn btn--nav" href="#/lesson/${lesson.id}/${idx}" data-nav="prev">${ICON.prev}<span>이전</span></a>
    <a class="btn btn--nav btn--toc" href="${chapterHref(chapter)}">${ICON.list}<span>목록</span></a>`}
    ${isLast
      ? `<a class="btn btn--nav btn--primary" href="#/lesson/${lesson.id}/done" data-nav="done">${ICON.done}<span>${esc(doneLabel)}</span></a>`
      : `<a class="btn btn--nav btn--primary" href="#/lesson/${lesson.id}/${idx + 2}" data-nav="next"><span>다음</span>${ICON.next}</a>`}
  </nav>
  </div>`;
}

function viewDone(lesson, chapter) {
  document.title = `수업을 마쳤어요 | ${lesson.title}`;
  const list = chapter.lessons;
  const nextLesson = list[list.findIndex((l) => l.id === lesson.id) + 1];
  return `${topbar({ back: `${chapterHref(chapter)}`, backLabel: '수업 목록' })}
  <main class="page page--done" id="main">
    <div class="done-mark" aria-hidden="true">${ICON.done}</div>
    <h1 class="page__title" tabindex="-1" id="instr">수업을 마쳤어요</h1>
    <p class="lead">‘${esc(lesson.title)}’ ${lesson.cards.length}단계를 모두 따라 했어요.</p>
    <div class="done-actions">
      <a class="btn btn--block" href="${lessonHref(lesson)}" data-again>다시 배우기</a>
      <a class="btn btn--primary btn--block" href="${chapterHref(chapter)}">수업 목록으로</a>
      ${nextLesson ? `<a class="btn btn--block btn--ghost" href="${lessonHref(nextLesson)}">다음 수업: ${esc(nextLesson.title)} ${ICON.next}</a>` : ''}
    </div>
  </main>`;
}

/* ---------- 목차형 과정(생활 디지털 연습장·시니어 AI 교실) ---------- */

function courseLessonRow(lesson, chapter, key) {
  if (lesson.cards.length > 0) return lessonRow(lesson, { ...chapter, course: key });
  return `<li><div class="lesson-row lesson-row--soon" aria-disabled="true">
    <span class="lesson-row__body"><span class="lesson-row__title">${esc(lesson.title)}</span>
      <span class="lesson-row__meta"><span class="badge badge--soon">수업 준비 중</span></span></span></div></li>`;
}

/** 카카오톡 페이지 아래 독립 교육 안내 */
const brandNote = (key) => (COURSES[key]?.COURSE?.disclaimer ? `<p class="notice notice--brand">${esc(COURSES[key].COURSE.disclaimer)}</p>` : '');

function viewCourse(key) {
  const { COURSE, GROUPS: DG, CHAPTERS: DC, allLessons: all } = COURSES[key];
  document.title = `${COURSE.title} | DigiStep365`;
  return `${topbar({ back: '#/', backLabel: '홈으로' })}
  <main class="page" id="main">
    <h1 class="page__title">${esc(COURSE.title)}</h1>
    <p class="lead">${esc(COURSE.lead)} 목차 ${DC.length}개, 수업 ${all().length}개예요.${key === 'kakaotalk' ? ' 카카오톡 화면은 그림으로 만들어 실제 앱과 조금 다를 수 있어요.' : ''}</p>
    <p class="notice">${esc(COURSE.safety)}</p>
    ${resumeBox(key)}
    ${key === 'kakaotalk' ? searchBox(KAKAO_EXAMPLES, '예: 카톡 사진 보내기') : ''}
    ${DG.map((g) => `<section class="toc-group ${g.cat}" aria-labelledby="dg-${g.id}">
      <h2 class="toc-group__h" id="dg-${g.id}">${esc(g.title)}</h2>
      <ol class="toc">
        ${DC.filter((ch) => ch.group === g.id).map((ch) => `<li>
          <a class="toc__row" href="#/${key}/${two(ch.num)}">
            <span class="toc__num">${two(ch.num)}</span>
            <span class="toc__body"><span class="toc__title">${esc(ch.title)}</span>
              <span class="toc__meta">${esc(ch.desc)} · 수업 ${ch.lessons.length}개</span></span>
            ${ICON.chev}
          </a></li>`).join('')}
      </ol>
    </section>`).join('')}
    ${brandNote(key)}
  </main>`;
}

function viewCourseChapter(key, num) {
  const { CHAPTERS: DC, GROUPS: DG, COURSE } = COURSES[key];
  const ch = DC.find((c) => c.num === Number(num));
  if (!ch) return viewNotFound();
  const g = DG.find((x) => x.id === ch.group);
  document.title = `${two(ch.num)}. ${ch.title} | ${COURSE.title}`;
  return `${topbar({ back: `#/${key}`, backLabel: '목차로' })}
  <main class="page ${g?.cat ?? ''}" id="main">
    <h1 class="page__title">${two(ch.num)}. ${esc(ch.title)}</h1>
    <p class="lead">${key === 'kakaotalk' ? `사용법 ${ch.lessons.length}가지. 배울 수업을 누르세요.` : `${esc(ch.desc)}. 배울 수업을 누르세요. 모두 연습 화면이에요.`}</p>
    <ul class="lesson-list">${ch.lessons.map((l) => courseLessonRow(l, ch, key)).join('')}</ul>
    ${brandNote(key)}
  </main>`;
}

function viewNotFound() {
  document.title = '찾을 수 없어요';
  return `${topbar({ back: '#/galaxy', backLabel: '목차로' })}<main class="page" id="main"><h1 class="page__title">화면을 찾을 수 없어요</h1><a class="btn btn--primary btn--block" href="#/galaxy">목차로 가기</a></main>`;
}

/* ---------- 진행 기록 ---------- */

function enterCard(lesson, idx) {
  const card = lesson.cards[idx];
  // 카드에 resumeAt 이 있으면 다시 들어올 때 그 카드부터(예: 전원을 끄기 직전 → 다시 켠 뒤 확인 카드)
  const resume = Number.isInteger(card.resumeAt) ? card.resumeAt : idx;
  store.lessons[lesson.id] = { ...lessonState(lesson.id), card: resume, done: false };
  store.current = { id: lesson.id, card: resume };
  save();
}

/* ---------- 방문 통계 이벤트(기존 GTM/GA4 재사용, 개인정보 없음) ---------- */
// dataLayer가 있을 때만(구글 태그 관리자가 켜진 국내 페이지). 쿠키 동의는 동의 모드가 따로 처리한다.
function track(event, data) {
  if (!Array.isArray(window.dataLayer)) return;
  window.dataLayer.push({ event, ...data });
}
const courseOf = (chapter) => chapter?.course ?? 'galaxy';

function finishLesson(lesson) {
  const f = findLesson(lesson.id);
  track('ds_lesson_complete', { course: courseOf(f?.chapter), lesson_id: lesson.id, lesson_title: lesson.title, steps: lesson.cards.length });
  store.lessons[lesson.id] = { card: 0, done: true, at: new Date().toISOString().slice(0, 10) };
  if (store.current?.id === lesson.id) store.current = null;
  save();
}

/* ---------- 라우터 ---------- */

let currentCard = null;

function route() {
  stopSpeak();
  clearTimeout(advanceTimer);
  currentCard = null;
  const h = location.hash.replace(/^#/, '') || '/';
  const parts = h.split('/').filter(Boolean);
  let html;
  let focusInstr = false;
  if (parts.length === 0) html = viewHome();
  else if (parts[0] === 'soon') html = viewSoon(parts[1]);
  else if (parts[0] === 'device') html = viewDevice(parts[1]);
  else if (parts[0] === 'galaxy' && !parts[1]) html = viewGalaxy();
  else if (parts[0] === 'galaxy') html = viewChapter(parts[1]);
  else if (COURSES[parts[0]] && !parts[1]) html = viewCourse(parts[0]);
  else if (COURSES[parts[0]]) html = viewCourseChapter(parts[0], parts[1]);
  else if (parts[0] === 'lesson') {
    const found = findLesson(parts[1]);
    if (!found) html = viewNotFound();
    else {
      const { lesson, chapter } = found;
      if (parts[2] === 'start' && lesson.intro) { html = viewIntro(lesson, chapter); focusInstr = true; }
      else if (parts[2] === 'done') { finishLesson(lesson); html = viewDone(lesson, chapter); focusInstr = true; }
      else {
        const idx = Math.min(Math.max(Number(parts[2]) || 1, 1), lesson.cards.length) - 1;
        enterCard(lesson, idx);
        currentCard = { lesson, chapter, idx, card: lesson.cards[idx] };
        if (idx === 0) track('ds_lesson_start', { course: courseOf(chapter), lesson_id: lesson.id, lesson_title: lesson.title, steps: lesson.cards.length });
        track('ds_step_view', { course: courseOf(chapter), lesson_id: lesson.id, step: idx + 1, steps: lesson.cards.length });
        html = viewCard(lesson, chapter, idx);
        focusInstr = true;
      }
    }
  } else html = viewNotFound();
  app.innerHTML = html;
  document.body.dataset.route = location.hash || '#/';
  renderVoiceList();
  window.scrollTo(0, 0);
  const target = focusInstr ? document.getElementById('instr') : null;
  if (target) target.focus({ preventScroll: true });
  else if (route.started) {
    const h1 = document.querySelector('#main h1');
    if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  }
  route.started = true;
}

/* ---------- 연습 화면 동작 ---------- */

let advanceTimer = 0;
function feedback(msg, kind) {
  const el = document.getElementById('feedback');
  if (!el) return;
  el.textContent = msg;
  el.className = `feedback feedback--${kind}`;
}

function practiceSuccess() {
  if (!currentCard) return;
  const { lesson, idx } = currentCard;
  const stage = document.querySelector('.stage');
  stage?.classList.add('stage--ok');
  const isLast = idx === lesson.cards.length - 1;
  feedback(isLast ? '잘하셨어요! 아래 ‘완료’를 누르세요.' : '잘하셨어요! 다음 단계로 넘어가요.', 'ok');
  if (!isLast) advanceTimer = setTimeout(() => { location.hash = `#/lesson/${lesson.id}/${idx + 2}`; }, 1100);
  else document.querySelector('[data-nav="done"]')?.classList.add('btn--pulse');
}

function practiceMiss(msg) {
  const stage = document.querySelector('.stage');
  if (!stage) return;
  stage.classList.remove('stage--miss');
  void stage.offsetWidth; // 애니메이션 다시 시작
  stage.classList.add('stage--miss');
  feedback(msg, 'miss');
}

const dirOf = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
let pointerStart = null;
let holdTimer = 0;

function onPointerDown(e) {
  if (!currentCard) return;
  const stage = e.target.closest('.stage');
  if (!stage || currentCard.card.done !== 'practice') return;
  const action = currentCard.card.action;
  pointerStart = { x: e.clientX, y: e.clientY, onHit: Boolean(e.target.closest('.hit')), t: Date.now() };
  if (action === 'hold' && pointerStart.onHit) {
    e.target.closest('.hit').classList.add('hit--holding');
    holdTimer = setTimeout(() => { pointerStart = null; practiceSuccess(); }, 1000);
  }
  if (action.startsWith('swipe')) e.preventDefault();
}

function onPointerUp(e) {
  if (!currentCard || !pointerStart) return;
  const { card } = currentCard;
  clearTimeout(holdTimer);
  document.querySelector('.hit--holding')?.classList.remove('hit--holding');
  const dx = e.clientX - pointerStart.x;
  const dy = e.clientY - pointerStart.y;
  const moved = Math.hypot(dx, dy);
  const start = pointerStart;
  pointerStart = null;
  if (card.action.startsWith('swipe')) {
    const want = card.action.slice(6);
    if (moved >= 40 && dirOf(dx, dy) === want) practiceSuccess();
    else if (moved >= 40) practiceMiss('방향이 달라요. 빨간 화살표 방향으로 밀어 보세요.');
    else practiceMiss('손가락을 댄 채로 화살표 방향으로 쭉 밀어 보세요.');
    return;
  }
  if (card.action === 'hold') {
    if (start.onHit) practiceMiss('조금 더 길게, 1초 정도 누르고 있어 보세요.');
    else practiceMiss('그곳이 아니에요. 빨간 테두리 안을 길게 눌러 보세요.');
    return;
  }
  if (moved < 30) {
    if (start.onHit) practiceSuccess();
    else practiceMiss('그곳이 아니에요. 빨간 테두리 안을 눌러 보세요.');
  }
}

/* ---------- 이벤트 ---------- */

/* ---------- 음성 ---------- */

let voices = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  voices = window.speechSynthesis.getVoices() ?? [];
  renderVoiceList();
}

/** ‘목소리 바꾸기’: 한국어 목소리가 둘 이상일 때만 보인다 */
function renderVoiceList() {
  const box = document.querySelector('[data-voice-box]');
  const list = document.querySelector('[data-voice-list]');
  if (!box || !list) return;
  const ko = koreanVoices(voices);
  box.hidden = ko.length < 2;
  if (ko.length < 2) return;
  const current = pickVoice(voices, store.voice);
  list.innerHTML = ko.slice(0, 8).map((v, i) => `<label class="voice__opt">
      <input type="radio" name="voice" value="${esc(v.voiceURI)}" ${v === current ? 'checked' : ''} data-voice>
      <span>${esc(voiceLabel(v))}${i === 0 ? ' <em>가장 선명</em>' : ''}</span></label>`).join('');
}

function speak(text, btn) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  u.rate = SPEECH.rate;
  u.pitch = SPEECH.pitch;
  const v = pickVoice(voices.length ? voices : window.speechSynthesis.getVoices(), store.voice);
  if (v) u.voice = v;
  u.onend = () => { speaking = false; if (btn) btn.querySelector('span').textContent = '음성으로 듣기'; };
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
  speaking = true;
  if (btn) btn.querySelector('span').textContent = '듣기 멈추기';
}

function speakCurrent(btn) {
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    feedback('이 기기에서는 음성 듣기를 쓸 수 없어요.', 'miss');
    return;
  }
  if (speaking) { stopSpeak(); btn.querySelector('span').textContent = '음성으로 듣기'; return; }
  if (!currentCard) return;
  const { card, idx, lesson } = currentCard;
  speak(speechText({ text: card.say ?? card.text, hint: card.hint, idx, total: lesson.cards.length }), btn);
}

app.addEventListener('click', (e) => {
  // 홈 카드: 주소는 검색용 정적 페이지(/learn/…/), 누르면 지금처럼 연습 화면(#/…)으로 연다
  const spa = e.target.closest('a[data-spa]');
  if (spa && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); location.hash = spa.dataset.spa; return; }
  const fontBtn = e.target.closest('.font-ctl__btn');
  if (fontBtn) {
    store.font = fontBtn.dataset.font;
    save();
    applyFont();
    document.querySelectorAll('.font-ctl__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.font === store.font)));
    return;
  }
  const dev = e.target.closest('[data-dev]');
  if (dev) { e.preventDefault(); chooseDevice(dev.dataset.dev, dev.dataset.val); return; }
  const speakBtn = e.target.closest('[data-speak]');
  if (speakBtn) { speakCurrent(speakBtn); return; }
  const ex = e.target.closest('[data-example]');
  if (ex) {
    const input = document.getElementById('q');
    input.value = ex.dataset.example;
    showResults(input.value);
    return;
  }
  const mode = e.target.closest('[data-mode]');
  if (mode) {
    const id = location.hash.split('/')[2];
    store.mode[id] = mode.dataset.mode;
    save();
  }
  // 키보드로 연습 대상(버튼)을 누른 경우: 밀기·길게 누르기도 성공으로 처리
  const hit = e.target.closest('.hit');
  if (hit && e.detail === 0 && currentCard) practiceSuccess();
});

app.addEventListener('change', (e) => {
  if (!e.target.matches('[data-voice]')) return;
  store.voice = e.target.value;
  save();
  speak('안녕하세요. 이 목소리로 읽어 드릴게요.', document.querySelector('[data-speak]'));
});

app.addEventListener('submit', (e) => {
  if (!e.target.matches('[data-search]')) return;
  e.preventDefault();
  showResults(e.target.q.value);
});
app.addEventListener('input', (e) => { if (e.target.id === 'q' && !e.target.value) showResults(''); });
app.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', () => { pointerStart = null; clearTimeout(holdTimer); });
window.addEventListener('hashchange', route);
document.addEventListener('keydown', (e) => {
  if (!currentCard || e.target.matches('input, textarea')) return;
  if (e.key === 'ArrowRight') document.querySelector('[data-nav="next"], [data-nav="done"]')?.click();
  if (e.key === 'ArrowLeft') document.querySelector('[data-nav="prev"]')?.click();
});

applyFont();
if ('speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}
route();
