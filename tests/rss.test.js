// rss.xml: 네이버 서치어드바이저 RSS 제출용 한국어 피드
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const rss = readFileSync(new URL('rss.xml', root), 'utf8');
const sitemapKo = readFileSync(new URL('sitemap-ko.xml', root), 'utf8');

test('rss.xml은 RSS 2.0 형식이고 한국어 사이트맵 주소를 모두 담는다', () => {
  assert.match(rss, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/);
  assert.match(rss, /<language>ko<\/language>/);
  const items = [...rss.matchAll(/<item>\n<title>([^<]+)<\/title>\n<link>([^<]+)<\/link>/g)];
  const locs = [...sitemapKo.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(items.length, locs.length);
  assert.deepEqual(new Set(items.map((m) => m[2])), new Set(locs));
  for (const m of items) assert.ok(m[1].trim().length > 3, m[2]);
  assert.doesNotMatch(rss, /&(?!(?:amp|lt|gt|quot|#\d+);)/, '이스케이프되지 않은 & 없음');
  assert.doesNotMatch(rss, /\/admin\//);
});

test('한국어 페이지 <head>에 RSS 주소가 들어 있다', () => {
  for (const p of ['index.html', 'learn/index.html', 'learn/galaxy/index.html']) {
    assert.match(readFileSync(new URL(p, root), 'utf8'), /<link rel="alternate" type="application\/rss\+xml"[^>]+href="https:\/\/digistep365\.com\/rss\.xml">/, p);
  }
});
