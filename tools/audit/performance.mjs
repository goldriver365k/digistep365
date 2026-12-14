// npm run audit:performance — Lighthouse (performance, accessibility, best practices, SEO), mobile + desktop.
// Uses the Chromium that ships with Playwright. Local runs have no gzip/CDN, so the live site (--base=https://digistep365.com) scores higher on performance.
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { chromium } from '@playwright/test';
import { args, withBase, report } from './lib.mjs';

const { base, label, only } = args();
const OUT = new URL(`./reports/${label}/`, import.meta.url).pathname;
const PAGES = [
  { id: 'home', path: '/' },
  { id: 'learn-hub', path: '/learn/' },
  { id: 'learn-galaxy', path: '/learn/galaxy/' },
  { id: 'learn-galaxy-lesson', path: '/learn/galaxy/g01-buttons/' },
  { id: 'learn-iphone-lesson', path: '/learn/iphone/power-on/' },
  { id: 'en-home', path: '/en/' },
].filter((p) => !only || only.includes(p.id));
const rows = [];
await withBase(base, async (root) => {
  const chrome = await chromeLauncher.launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
  try {
    for (const form of ['mobile', 'desktop']) {
      for (const p of PAGES) {
        const config = form === 'desktop' ? { extends: 'lighthouse:default', settings: { formFactor: 'desktop', screenEmulation: { mobile: false, width: 1366, height: 768, deviceScaleFactor: 1, disabled: false }, throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 } } } : undefined;
        const r = await lighthouse(root + p.path, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] }, config);
        const c = r.lhr.categories;
        const a = r.lhr.audits;
        rows.push({ page: p.id, form, performance: Math.round(c.performance.score * 100), accessibility: Math.round(c.accessibility.score * 100), bestPractices: Math.round(c['best-practices'].score * 100), seo: Math.round(c.seo.score * 100),
          lcp: a['largest-contentful-paint']?.displayValue, cls: a['cumulative-layout-shift']?.displayValue, tbt: a['total-blocking-time']?.displayValue,
          failed: Object.values(c).flatMap((cat) => cat.auditRefs.filter((x) => x.weight > 0 && a[x.id].score !== null && a[x.id].score < 0.9).map((x) => x.id)).slice(0, 8) });
      }
    }
  } finally { await chrome.kill(); }
});
const md = `# Lighthouse (${label}${base ? ` · ${base}` : ' · local server, no gzip'})\n\nTargets: performance ≥ 90 · accessibility ≥ 95 · SEO ≥ 95\n\n| page | form | perf | a11y | best | SEO | LCP | CLS | TBT | below 0.9 |\n|---|---|---|---|---|---|---|---|---|---|\n${rows.map((r) => `| ${r.page} | ${r.form} | ${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.seo} | ${r.lcp} | ${r.cls} | ${r.tbt} | ${r.failed.join(', ')} |`).join('\n')}\n`;
report(OUT, 'lighthouse', rows, md);
process.exitCode = rows.some((r) => r.performance < 90 || r.accessibility < 95 || r.seo < 95) ? 1 : 0;
