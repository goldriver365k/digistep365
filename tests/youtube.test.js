// 유튜브 사용법(국내·해외 공통): 목차·수업·화면·번역·페이지·검색 설정
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { CHAPTERS, GROUPS, ytCourse, loadLang, YT_KO } from '../scripts/build-youtube.mjs';
import { renderYouTube, setYtTranslator } from '../assets/youtube-screens.js';
import { CATEGORIES } from '../data/categories.js';
import { LANGUAGES } from '../i18n/languages.js';
import { hasCourse } from '../i18n/regions.js';
import { readSitemap } from './_sitemap.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const lessons = CHAPTERS.flatMap((c) => c.lessons);
const GLOBAL = LANGUAGES.map((x) => x.code).filter((c) => c !== 'ko');

test('20개 대분류 · 100개 수업, 네 과정(기초·생활·안전·창작)으로 나뉜다', () => {
  assert.equal(CHAPTERS.length, 20);
  assert.equal(lessons.length, 100);
  CHAPTERS.forEach((ch) => assert.equal(ch.lessons.length, 5, ch.key));
  assert.deepEqual(GROUPS.map(([, a, b]) => b - a + 1), [5, 7, 4, 4]);
  assert.equal(new Set(lessons.map((l) => l.slug)).size, 100);
  for (const l of lessons) { assert.ok(l.ko && l.en, l.slug); assert.ok(l.steps.length >= 1, l.slug); }
});

test('모든 단계의 빨간 표시가 그림 안의 실제 버튼을 가리킨다(갤럭시·아이폰, 카카오톡·WhatsApp)', () => {
  for (const msg of ['KakaoTalk', 'WhatsApp']) for (const l of lessons) for (const [k, arr] of [['a', l.steps], ['i', l.ios ?? []]]) arr.forEach((st, i) => {
    const t = st.t ? st.t.replace('$MSG', msg) : null;
    const r = renderYouTube(JSON.parse(JSON.stringify(st.s).replaceAll('$MSG', msg)), t ?? undefined);
    if (t) assert.ok(r.target, `${l.slug} ${k}${i + 1} “${t}”`);
    assert.match(r.svg, /<svg[^>]+viewBox="0 0 360 640"/);
  });
});

test('그림은 교육용 예시라고 표시되고, 로고·실제 로그인 화면이 아니다', () => {
  const words = [];
  setYtTranslator((x) => { words.push(x); return x; });
  const r = renderYouTube({ v: 'account' }, 'anna@example.com');
  setYtTranslator(null);
  assert.ok(words.includes('Example screen for learning'));
  assert.ok(words.some((w) => /Practice picture only/.test(w)));
  assert.doesNotMatch(r.svg, /password|비밀번호/i);
});

test('갤럭시와 아이폰이 다른 수업은 따로 보여 준다(설치·업데이트·로그인·화면 방향·프리미엄 해지 등)', () => {
  const ios = lessons.filter((l) => l.ios).map((l) => l.slug);
  for (const s of ['install', 'update', 'sign-in', 'sign-out', 'screen-rotation', 'app-language', 'cancel-premium', 'choose-video']) assert.ok(ios.includes(s), s);
});

test('유료(프리미엄) 기능은 표시하고, 나라·기기에 따라 다른 기능은 안내한다', () => {
  const prem = lessons.filter((l) => l.prem).map((l) => l.slug);
  assert.deepEqual(prem.sort(), ['background-play', 'cancel-premium', 'download-offline', 'free-vs-premium', 'premium-signup'].sort());
  assert.ok(lessons.find((l) => l.slug === 'download-offline').note[0].includes('나라'));
  assert.ok(lessons.find((l) => l.slug === 'premium-signup').caution);
});

test('지원하는 모든 언어(20개)에서 100개 수업이 빠짐없이 번역되어 있다', () => {
  for (const code of ['ko', ...GLOBAL]) {
    const c = ytCourse(code);
    assert.ok(c, code);
    assert.equal(c.count, 100, `${code}: ${c.count}`);
    if (code !== 'ko' && code !== 'en') assert.equal(loadLang(code).missing.length, 0, code);
    assert.ok(hasCourse(code, 'youtube'), code);
  }
});

test('공유 수업: 한국어는 카카오톡, 해외는 WhatsApp', () => {
  const step = (code) => ytCourse(code).chapters.find((c) => c.key === 'share').lessons.find((l) => l.slug === 'share-messenger').steps[1];
  assert.match(step('ko').text, /카카오톡/);
  assert.match(step('en').text, /WhatsApp/);
  assert.match(step('es').text, /WhatsApp/);
});

test('한국어 첫 화면 메뉴: 4번째에 “유튜브 사용법” 하나만 추가', () => {
  assert.equal(CATEGORIES[3].id, 'youtube');
  assert.equal(CATEGORIES[3].title, '유튜브 사용법');
  assert.equal(CATEGORIES[3].desc, '음악 듣기, 동영상 보기부터 나만의 유튜브 채널 만들기까지');
  assert.equal(CATEGORIES.filter((c) => c.id === 'youtube').length, 1);
  assert.match(read('assets/app.js'), /youtube: LU\(/);
});

test('검색 설정: 한국어 제목·설명은 지시서 그대로, 수업마다 고유한 제목과 주소', () => {
  assert.equal(YT_KO.seoTitle, '유튜브 사용법 | 초보자를 위한 무료 유튜브 사용설명서 | DigiStep365');
  assert.ok([...YT_KO.seoDesc].length <= 80 && YT_KO.seoDesc.includes('무료 유튜브 사용법'), YT_KO.seoDesc); // 네이버 권장 80자 이내(2026-12-04 요청)
  if (!existsSync(new URL('../learn/youtube/index.html', import.meta.url))) return; // 빌드 전
  const land = read('learn/youtube/index.html');
  assert.match(land, /<title>유튜브 사용법 \| 초보자를 위한 무료 유튜브 사용설명서 \| DigiStep365<\/title>/);
  assert.match(land, /hreflang="en" href="https:\/\/[^"]+\/en\/youtube\/"/);
  const titles = new Set();
  for (const l of lessons) {
    const html = read(`learn/youtube/${l.slug}/index.html`);
    const t = html.match(/<title>([^<]+)<\/title>/)[1];
    assert.ok(!titles.has(t), t); titles.add(t);
    assert.match(html, /<meta name="speech-lang" content="ko-KR">/);
    assert.match(html, /data-stop-label=/);
    assert.match(html, /data-novoice/);
  }
  const sm = readSitemap();
  assert.ok(sm.includes('/learn/youtube/install/'));
  for (const c of GLOBAL) assert.ok(sm.includes(`/${c === 'zh-Hans' ? 'zh-hans' : c === 'zh-Hant' ? 'zh-hant' : c}/youtube/`) || sm.includes(`/${c}/youtube/`), c);
});

test('음성: 단계를 옮기면 읽던 음성을 멈추고, 음성이 없는 기기는 안내한다', () => {
  const js = read('assets/global.js');
  assert.match(js, /function show\(focus\) \{\n\s+stopVoice\(\);/);
  assert.match(js, /data-novoice/);
  assert.match(js, /voiceschanged/);
  assert.match(js, /stopLabel/);
});
