// npm run audit:responsive — screenshots at 6 sizes + horizontal scroll, clipped text, small tap targets, small text.
import { VIEWPORTS, PAGES, args, withBase, browser, open, report } from './lib.mjs';
import { mkdirSync } from 'node:fs';

const { base, label, only, vp } = args();
const OUT = new URL(`./reports/${label}/`, import.meta.url).pathname;
const rows = [];
await withBase(base, async (root) => {
  const b = await browser();
  for (const v of VIEWPORTS.filter((x) => !vp || vp.includes(x.name))) {
    const ctx = await b.newContext({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: 1 });
    for (const p of PAGES.filter((x) => !only || only.includes(x.id))) {
      const page = await ctx.newPage();
      try { await open(page, root + p.path); } catch (e) { rows.push({ page: p.id, viewport: v.name, error: String(e.message).split('\n')[0] }); await page.close(); continue; }
      const m = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
        const textEls = [...document.querySelectorAll('body *')].filter((el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
        const small = textEls.filter((el) => parseFloat(getComputedStyle(el).fontSize) < 16 && !el.closest('svg'));
        const overflow = [...document.querySelectorAll('body *')].filter((el) => visible(el) && !el.closest('svg') && el.getBoundingClientRect().right > vw + 1).slice(0, 5).map((el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''));
        const taps = [...document.querySelectorAll('a, button, select, input, summary')].filter(visible);
        const smallTaps = taps.filter((el) => { const r = el.getBoundingClientRect(); return r.height < 44 && !el.closest('p, li > p, .crumbs, footer') ; });
        const main = document.querySelector('main') ?? document.body;
        const body = [...document.querySelectorAll('main p')].filter(visible)[0];
        return {
          hScroll: document.documentElement.scrollWidth > vw + 1,
          scrollWidth: document.documentElement.scrollWidth,
          mainWidth: Math.round(main.getBoundingClientRect().width),
          bodyFont: body ? parseFloat(getComputedStyle(body).fontSize) : null,
          h1Font: document.querySelector('h1') ? parseFloat(getComputedStyle(document.querySelector('h1')).fontSize) : null,
          smallText: small.length,
          smallTextSamples: [...new Set(small.slice(0, 40).map((el) => `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : ''} ${getComputedStyle(el).fontSize}`))].slice(0, 6),
          overflow,
          smallTaps: smallTaps.length,
          smallTapSamples: [...new Set(smallTaps.slice(0, 20).map((el) => `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : ''} ${Math.round(el.getBoundingClientRect().height)}px`))].slice(0, 5),
        };
      });
      mkdirSync(`${OUT}shots`, { recursive: true });
      await page.screenshot({ path: `${OUT}shots/${p.id}__${v.name}.png`, fullPage: true, timeout: 120000, caret: 'hide' }).catch((e) => { m.shotError = String(e.message).split('\n')[0]; });
      rows.push({ page: p.id, viewport: v.name, ...m });
      await page.close();
    }
    await ctx.close();
  }
  await b.close();
});
const bad = rows.filter((r) => r.hScroll);
const md = `# Responsive audit (${label})\n\nErrors: ${rows.filter((r) => r.error).map((r) => `${r.page}@${r.viewport}`).join(', ') || 'none'}\n\nScreens: ${rows.length} · horizontal scroll: ${bad.length}\n\n| page | viewport | h-scroll | main px | body px | h1 px | text<16px | taps<44px |\n|---|---|---|---|---|---|---|---|\n${rows.filter((r) => !r.error).map((r) => `| ${r.page} | ${r.viewport} | ${r.hScroll ? 'YES ' + r.overflow.join(' ') : 'no'} | ${r.mainWidth} | ${r.bodyFont ?? '-'} | ${r.h1Font ?? '-'} | ${r.smallText} ${r.smallTextSamples.join(', ')} | ${r.smallTaps} ${r.smallTapSamples.join(', ')} |`).join('\n')}\n`;
report(OUT, 'responsive', rows, md);
process.exitCode = bad.length ? 1 : 0;
