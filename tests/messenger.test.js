// 나라별 메신저 교육(LINE·Zalo·Messenger·WeChat): 수업 구성, 번역 완성, 화면 표시, 페이지·검색 설정, 첫 화면 카드
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { MESSENGERS, PRIMARY, primaryOf, msgCourse, hellocardUrl } from '../scripts/build-messenger.mjs';
import { chaptersFor } from '../data/messenger/lessons.mjs';
import { renderMessenger, setMsgApp } from '../assets/messenger-screens.js';
import { readSitemap } from './_sitemap.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const seg = (c) => c.toLowerCase();
const APPS = Object.keys(MESSENGERS);

test('국가별 기본 메신저: 한국 카카오톡, 일본·대만·태국 LINE, 베트남 Zalo, 중국 WeChat, 필리핀 Messenger, 그 밖 WhatsApp', () => {
  assert.equal(primaryOf('ko'), 'kakaotalk');
  for (const c of ['ja', 'zh-Hant', 'th']) assert.equal(primaryOf(c), 'line');
  assert.equal(primaryOf('vi'), 'zalo');
  assert.equal(primaryOf('zh-Hans'), 'wechat');
  assert.equal(primaryOf('fil'), 'messenger');
  for (const c of ['id', 'ms', 'hi', 'en', 'es']) assert.equal(primaryOf(c), 'whatsapp');
  for (const [lang, app] of Object.entries(PRIMARY)) if (app !== 'kakaotalk') assert.ok(MESSENGERS[app].langs.includes(lang), `${app} ${lang}`);
});

test('같은 24개 수업 목차를 쓰고, 앱에 없는 기능(Messenger QR 친구 추가)은 만들지 않는다', () => {
  for (const app of APPS) {
    const ls = chaptersFor(app).flatMap((c) => c.lessons);
    assert.equal(ls.length, app === 'messenger' ? 23 : 24, app);
    assert.equal(new Set(ls.map((l) => l.slug)).size, ls.length, `${app} slugs unique`);
    assert.equal(ls.some((l) => l.slug === 'qr-code'), app !== 'messenger');
    assert.ok(ls.at(-1).slug === 'greeting-card' && ls.at(-1).card);
    for (const l of ls) for (const st of [...l.steps, ...(l.ios ?? [])]) {
      if (!st.t) continue;
      setMsgApp(app);
      assert.ok(renderMessenger(st.s, st.t).target, `${app}/${l.slug}: “${st.t}” is drawn on its screen`);
    }
  }
});

test('모든 언어판이 빠짐없이 번역되어 전 수업이 공개된다', async () => {
  for (const app of APPS) for (const lang of MESSENGERS[app].langs) {
    const c = await msgCourse(app, lang);
    assert.ok(c, `${app} ${lang}`);
    assert.equal(c.count, c.total, `${app} ${lang}: ${c.missing.slice(0, 5).join(' / ')}`);
  }
});

test('언어별 고유 주소·제목·설명, canonical·hreflang, NOINDEX 없음, 사이트맵에 모두 등록', async () => {
  const sm = readSitemap();
  const titles = new Set();
  for (const app of APPS) for (const lang of MESSENGERS[app].langs) {
    const c = await msgCourse(app, lang);
    for (const slug of ['', ...c.chapters.flatMap((ch) => ch.lessons.map((l) => l.slug))]) {
      const path = `/${seg(lang)}/${app}/${slug ? `${slug}/` : ''}`;
      const f = `${path.slice(1)}index.html`;
      assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
      const h = read(f);
      assert.doesNotMatch(h, /noindex/i, f);
      assert.match(h, new RegExp(`<link rel="canonical" href="https://digistep365.com${path}">`));
      for (const other of MESSENGERS[app].langs) assert.match(h, new RegExp(`hreflang="${other}" href="https://digistep365.com/${seg(other)}/${app}/${slug ? `${slug}/` : ''}"`), `${f} → ${other}`);
      const title = h.match(/<title>([^<]+)<\/title>/)[1];
      assert.ok(!titles.has(title), `duplicate title ${title}`); titles.add(title);
      const desc = h.match(/<meta name="description" content="([^"]*)"/)[1];
      assert.ok(desc.length >= 40 && desc.length <= 160, `${f} desc ${desc.length}`);
      assert.ok(sm.includes(`<loc>https://digistep365.com${path}</loc>`), `sitemap ${path}`);
    }
  }
  // 만들지 않은 빈 페이지는 사이트맵에 없다
  assert.ok(!sm.includes('/messenger/qr-code/'));
  assert.ok(!sm.includes('/ko/line/') && !sm.includes('/de/line/'));
});

test('검색어: 일본 “LINEの使い方 初心者”, 대만 “LINE 教學 長輩”, 태국 “วิธีใช้ LINE สำหรับผู้สูงอายุ”, 베트남 “Cách sử dụng Zalo cho người cao tuổi”', () => {
  assert.match(read('ja/line/index.html'), /<title>LINEの使い方 初心者/);
  assert.match(read('zh-hant/line/index.html'), /<title>LINE 教學 長輩/);
  assert.match(read('th/line/index.html'), /<title>วิธีใช้ LINE สำหรับผู้สูงอายุ/);
  assert.match(read('vi/zalo/index.html'), /<title>Cách sử dụng Zalo cho người cao tuổi/);
  assert.match(read('zh-hans/wechat/index.html'), /<title>微信使用教程 老年人/);
});

test('첫 화면: 나라 메신저 카드(3번째) + 다른 메신저 바로가기, WhatsApp·유튜브 카드는 그대로', () => {
  const cards = (lang) => [...read(`${seg(lang)}/index.html`).matchAll(/<a class="gc ([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
  for (const [lang, app] of [['ja', 'line'], ['zh-Hant', 'line'], ['th', 'line'], ['vi', 'zalo'], ['zh-Hans', 'wechat'], ['fil', 'messenger']]) {
    const c = cards(lang);
    assert.equal(c[2][1], `/${seg(lang)}/${app}/`, lang);
    assert.match(c[2][0], new RegExp(`gc--${app}`));
    assert.equal(c[3][1], `/${seg(lang)}/youtube/`);
    assert.match(read(`${seg(lang)}/index.html`), new RegExp(`class="msg-chip msg-chip--whatsapp" data-msg="whatsapp" href="/${seg(lang)}/whatsapp/"`));
  }
  for (const lang of ['en', 'id', 'ms', 'hi', 'de']) assert.equal(cards(lang)[2][1], `/${seg(lang)}/whatsapp/`, lang);
  assert.match(read('en/index.html'), /data-msg="messenger" href="\/en\/messenger\/"/);
  assert.match(read('en/index.html'), /data-msg-region="[^"]*PH[^"]*messenger/);
  assert.doesNotMatch(read('index.html'), /\/line\/|\/zalo\//, 'Korean home keeps KakaoTalk');
});

test('사진 보내기·인사카드 수업 끝에 HelloCard365 실습(해당 언어 페이지)', () => {
  assert.match(read('ja/line/greeting-card/index.html'), /href="https:\/\/hellocard365\.com\/ja\/"/);
  assert.match(read('vi/zalo/send-photo/index.html'), /href="https:\/\/hellocard365\.com\/vi\/"/);
  assert.match(read('th/line/greeting-card/index.html'), /href="https:\/\/hellocard365\.com\/en\/"/);
  assert.equal(hellocardUrl('xx'), 'https://hellocard365.com/en/');
});

test('Android·iPhone 화면이 다른 수업은 둘로 나눠 보여 준다', () => {
  const h = read('ja/line/install/index.html');
  assert.match(h, /data-os-list="android"/);
  assert.match(h, /data-os-list="ios"/);
  assert.match(h, /App Store/);
});
