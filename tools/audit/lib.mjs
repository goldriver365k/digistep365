// Shared helpers for the DigiStep365 audits (dev only).
// Base URL: --base=https://digistep365.com (live) or default = local server on a free port serving the repo.
import { chromium } from '@playwright/test';
import { createServer } from '../../scripts/serve.js';
import { mkdirSync, writeFileSync } from 'node:fs';

export const VIEWPORTS = [
  { name: 'pc-1920', width: 1920, height: 1080 },
  { name: 'laptop-1366', width: 1366, height: 768 },
  { name: 'laptop-1440', width: 1440, height: 900 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-360', width: 360, height: 800 },
];

/** Representative screens: practice app (#/ routes) + static search pages + global pages */
export const PAGES = [
  { id: 'home', path: '/' },
  { id: 'app-galaxy', path: '/#/galaxy' },
  { id: 'app-galaxy-chapter', path: '/#/galaxy/1' },
  { id: 'app-lesson', path: '/#/lesson/g01-buttons/1' },
  { id: 'app-kakaotalk', path: '/#/kakaotalk' },
  { id: 'app-digital', path: '/#/digital' },
  { id: 'learn-hub', path: '/learn/' },
  { id: 'learn-galaxy', path: '/learn/galaxy/' },
  { id: 'learn-galaxy-lesson', path: '/learn/galaxy/g01-buttons/' },
  { id: 'learn-iphone', path: '/learn/iphone/' },
  { id: 'learn-iphone-lesson', path: '/learn/iphone/power-on/' },
  { id: 'learn-kakaotalk', path: '/learn/kakaotalk/' },
  { id: 'en-home', path: '/en/' },
  { id: 'en-iphone', path: '/en/iphone/' },
  { id: 'en-whatsapp', path: '/en/whatsapp/' },
  { id: 'ar-iphone-lesson', path: '/ar/iphone/power-on/' },
  { id: 'learn-youtube', path: '/learn/youtube/' },
  { id: 'learn-youtube-lesson', path: '/learn/youtube/install/' },
  { id: 'en-youtube-lesson', path: '/en/youtube/caption-settings/' },
  { id: 'ar-youtube-lesson', path: '/ar/youtube/subscribe/' },
];

export function args() {
  const a = Object.fromEntries(process.argv.slice(2).filter((x) => x.startsWith('--')).map((x) => { const [k, v = 'true'] = x.slice(2).split('='); return [k, v]; }));
  return { base: a.base ?? null, label: a.label ?? (a.base ? 'live' : 'local'), only: a.only ? a.only.split(',') : null, vp: a.vp ? a.vp.split(',') : null };
}

/** Start the local server unless --base is given */
export async function withBase(base, fn) {
  if (base) return fn(base.replace(/\/$/, ''));
  const srv = createServer();
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  try { return await fn(`http://127.0.0.1:${srv.address().port}`); } finally { srv.close(); }
}

export async function browser() {
  return chromium.launch();
}

/** Page ready: fonts loaded, consent banner hidden so it does not cover content in screenshots */
export async function open(page, url) {
  await page.addInitScript(() => { try { localStorage.setItem('digistep365.consent', 'no'); } catch {} });
  // 'load' can hang on third-party tags (GTM) behind proxies: wait for DOM, then fonts (max 5 s)
  for (let i = 0; ; i++) {
    try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); break; } catch (e) { if (i >= 2) throw e; }
  }
  await page.waitForLoadState('load', { timeout: 8000 }).catch(() => {});
  await Promise.race([page.evaluate(() => document.fonts?.ready), page.waitForTimeout(5000)]);
  await page.waitForTimeout(600);
}

export function report(dir, name, data, md) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/${name}.json`, JSON.stringify(data, null, 2));
  if (md) writeFileSync(`${dir}/${name}.md`, md);
  console.log(`report: ${dir}/${name}.md`);
}
