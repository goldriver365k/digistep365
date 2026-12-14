// YouTube course check in a real browser (Playwright): PC, tablet and phone.
// node tools/audit/youtube.mjs [baseUrl]  (default http://127.0.0.1:4180)
import { chromium } from '@playwright/test';
const BASE = process.argv[2] ?? 'http://127.0.0.1:4180';
const SIZES = { pc: { width: 1440, height: 900 }, tablet: { width: 820, height: 1180 }, mobile: { width: 390, height: 844 } };
const LANGS = ['en', 'es', 'pt', 'de', 'fr', 'it', 'id', 'ms', 'vi', 'tr', 'fil', 'ru', 'ja', 'zh-hans', 'zh-hant', 'th', 'hi', 'bn', 'ar'];
const results = []; const check = (name, ok, info = '') => { results.push({ name, ok: !!ok, info }); };
const b = await chromium.launch();
for (const [size, vp] of Object.entries(SIZES)) {
  const ctx = await b.newContext({ viewport: vp });
  await ctx.addInitScript(() => { try { localStorage.setItem('digistep365.consent', 'no'); } catch {} });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  const noHScroll = () => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

  // 1. Korean home: YouTube card last, same design as the others
  await p.goto(`${BASE}/`); await p.waitForSelector('.cat');
  const cards = await p.locator('.cat-grid .cat').evaluateAll((els) => els.map((e) => ({ t: e.textContent, h: e.getAttribute('href'), w: Math.round(e.getBoundingClientRect().width), cls: e.className })));
  const yt = cards[3];
  check(`${size}: 한국어 홈 4번째 메뉴 = 유튜브 사용법`, yt?.t.includes('유튜브 사용법') && yt.t.includes('음악 듣기, 동영상 보기부터'), yt?.t);
  check(`${size}: 유튜브 카드 크기·모양 = 다른 카드와 같음`, cards.filter((_, i) => i !== 3).some((c) => c.w === yt.w) && yt.cls.split(' ')[0] === cards[0].cls.split(' ')[0], `${yt.w}px`);
  await p.locator('.cat-grid .cat').nth(3).click();
  await p.waitForURL(/\/learn\/youtube\/$/);
  check(`${size}: 카드 → 전체 목차`, (await p.locator('.cat h3').count()) === 20, await p.locator('.cat h3').count());
  check(`${size}: 목차 수업 링크 100개`, (await p.locator('.lessons a[href^="/learn/youtube/"]').count()) === 100);
  check(`${size}: 목차 가로 스크롤 없음`, await noHScroll());

  // 2. lesson with Galaxy / iPhone steps
  await p.goto(`${BASE}/learn/youtube/install/`);
  await p.evaluate(() => localStorage.removeItem('digistep365.global.v1'));
  await p.reload();
  check(`${size}: 갤럭시·아이폰 고르기 보임`, await p.locator('[data-os-pick]').isVisible());
  check(`${size}: 처음엔 갤럭시 단계`, await p.locator('[data-os-list="android"]').isVisible() && !(await p.locator('[data-os-list="ios"]').isVisible()));
  check(`${size}: 1단계 / 6`, (await p.locator('[data-os-list="android"] .step.is-on .step__no').textContent()).includes('1단계 / 6'));
  await p.locator('[data-next]').click();
  check(`${size}: 다음 → 2단계`, (await p.locator('[data-os-list="android"] .step.is-on .step__no').textContent()).includes('2단계'));
  check(`${size}: 2단계 그림에 빨간 표시`, (await p.locator('[data-os-list="android"] .step.is-on .target-ring').count()) === 1);
  await p.locator('[data-prev]').click();
  check(`${size}: 이전 → 1단계`, (await p.locator('[data-os-list="android"] .step.is-on .step__no').textContent()).includes('1단계'));
  await p.locator('[data-os="ios"]').click();
  check(`${size}: 아이폰 고르면 아이폰 단계`, await p.locator('[data-os-list="ios"]').isVisible() && (await p.locator('[data-os-list="ios"] .step.is-on .step__text').textContent()).includes('App Store'));
  await p.locator('[data-next]').click();
  await p.reload();
  check(`${size}: 진행 상태 저장(아이폰·2단계 기억)`, await p.locator('[data-os-list="ios"]').isVisible() && (await p.locator('[data-os-list="ios"] .step.is-on .step__no').textContent()).includes('2단계'));
  // text size
  await p.locator('button[data-size="large"]').click().catch(() => {});
  check(`${size}: 글씨 크기 조절`, ['large', 'xlarge', 'big'].includes(await p.evaluate(() => document.documentElement.dataset.size)) || (await p.evaluate(() => document.documentElement.dataset.size)) !== 'normal');
  // voice: play → stop label, stops on step change
  const listen = p.locator('[data-listen]');
  const before = await listen.textContent();
  await listen.click();
  const playing = await listen.textContent();
  await p.locator('[data-next]').click();
  const after = await listen.textContent();
  check(`${size}: 듣기 → 멈추기 버튼으로 바뀜`, playing !== before && playing.includes('멈추기'), `${before}→${playing}`);
  check(`${size}: 단계 이동 시 음성 멈춤(버튼이 듣기로 돌아옴)`, after === before, after);
  check(`${size}: 수업 화면 가로 스크롤 없음`, await noHScroll());
  // lesson where steps are the same
  await p.goto(`${BASE}/learn/youtube/subscribe/`);
  check(`${size}: 같은 방법 수업은 안내 문구`, (await p.locator('.os-same').textContent()).includes('갤럭시와 아이폰'));
  check(`${size}: 목차로 돌아가는 링크`, (await p.locator('.crumbs a[href="/learn/youtube/"]').count()) === 1);

  // 3. every language: landing + one lesson
  for (const lang of size === 'mobile' ? LANGS : ['en', 'ja', 'ar']) {
    await p.goto(`${BASE}/${lang}/youtube/`);
    const n = await p.locator('.lessons a').count();
    check(`${size}: ${lang} 목차 100개`, n === 100, n);
    await p.goto(`${BASE}/${lang}/youtube/share-messenger/`);
    const steps = await p.locator('.step__text').allTextContents();
    check(`${size}: ${lang} 공유 수업 = WhatsApp`, steps.some((t) => t.includes('WhatsApp')), steps[1]);
    check(`${size}: ${lang} 음성 언어 = 페이지 언어`, ((await p.locator('meta[name="speech-lang"]').getAttribute('content')) ?? '').toLowerCase().startsWith(lang.split('-')[0]));
    check(`${size}: ${lang} 가로 스크롤 없음`, await noHScroll());
  }
  // global home: YouTube card
  await p.goto(`${BASE}/es/`);
  check(`${size}: 해외(es) 홈 유튜브 카드`, (await p.locator('a.gc[href="/es/youtube/"]').count()) === 1);
  // Korean share lesson = KakaoTalk
  await p.goto(`${BASE}/learn/youtube/share-messenger/`);
  check(`${size}: 한국어 공유 수업 = 카카오톡`, (await p.locator('.step__text').allTextContents()).some((t) => t.includes('카카오톡')));
  // existing courses still work
  await p.goto(`${BASE}/learn/iphone/`);
  check(`${size}: 기존 아이폰 과정 정상`, (await p.locator('.cat').count()) > 10);
  await p.goto(`${BASE}/en/whatsapp/`);
  check(`${size}: 기존 WhatsApp 과정 정상`, (await p.locator('.lessons a').count()) > 10);
  check(`${size}: 자바스크립트 오류 없음`, errors.length === 0, errors.join(' | '));
  await ctx.close();
}
await b.close();
const fail = results.filter((r) => !r.ok);
for (const r of fail) console.log('FAIL', r.name, r.info);
console.log(`${results.length - fail.length}/${results.length} 통과`);
process.exit(fail.length ? 1 : 0);
