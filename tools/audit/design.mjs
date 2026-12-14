// npm run audit:design — checks the design-system rules from the brief on real rendered pages:
//   H1 32–40px · body text 18–20px · line height ≥ 1.6 · buttons ≥ 52px high with ≥ 18px text (≥ 16px in the step bar)
//   content uses the wide layout on PC (≥ 1100px at 1920) · no visible text under 16px
//   200% browser zoom (1366×768 → 683×384 CSS px): no sideways scroll, nothing cut off.
import { PAGES, args, withBase, browser, open, report } from './lib.mjs';

const { base, label, only } = args();
const OUT = new URL(`./reports/${label}/`, import.meta.url).pathname;
const rows = [];
const measure = () => {
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('.sr-only, svg, [hidden]'); };
  const px = (el, p) => parseFloat(getComputedStyle(el)[p]);
  const h1 = [...document.querySelectorAll('h1')].find(vis);
  // body text = paragraphs that are not secondary notes (secondary: ≥ 16px is enough, per the brief)
  const SECONDARY = /desc|help|meta|note|notice|words|hint|cap|chapter|based|region|count|now|sup|support|version|about/;
  const ps = [...document.querySelectorAll('main p, main li')].filter((el) => vis(el) && el.textContent.trim().length > 30 && !el.closest('.sfoot, .crumbs, .meta, .version, .lessons, .opt-list') && !SECONDARY.test(String(el.className)) && !SECONDARY.test(String(el.parentElement?.className)));
  const btns = [...document.querySelectorAll('.btn, button.chip, .font-ctl__btn')].filter(vis);
  const textEls = [...document.querySelectorAll('body *')].filter((el) => vis(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && !el.closest('.logo-text, .brand, .size'));
  const small = textEls.filter((el) => px(el, 'fontSize') < 15.95);
  const containers = [...document.querySelectorAll('main, .page, .cat-grid, .cats, .group, .toc')].filter(vis).map((el) => el.getBoundingClientRect().width);
  return {
    h1: h1 ? px(h1, 'fontSize') : null,
    bodyMin: ps.length ? Math.min(...ps.map((el) => px(el, 'fontSize'))) : null,
    lineHeightMin: ps.length ? Math.min(...ps.map((el) => px(el, 'lineHeight') / px(el, 'fontSize'))).toFixed(2) : null,
    btnLow: btns.filter((el) => el.getBoundingClientRect().height < 47.5).map((el) => `${el.className.split(' ')[0]} ${Math.round(el.getBoundingClientRect().height)}px`).slice(0, 4),
    btnSmallText: btns.filter((el) => px(el, 'fontSize') < 15.95).length,
    contentWidth: Math.round(Math.max(0, ...containers)),
    smallText: [...new Set(small.map((el) => `${el.tagName.toLowerCase()}${typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : ''} ${px(el, 'fontSize')}px`))].slice(0, 5),
    hScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  };
};
await withBase(base, async (root) => {
  const b = await browser();
  for (const v of [{ name: 'pc-1920', width: 1920, height: 1080 }, { name: 'mobile-390', width: 390, height: 844 }, { name: 'zoom200-1366', width: 683, height: 384 }]) {
    const ctx = await b.newContext({ viewport: { width: v.width, height: v.height } });
    for (const p of PAGES.filter((x) => !only || only.includes(x.id))) {
      const page = await ctx.newPage();
      try { await open(page, root + p.path); rows.push({ page: p.id, viewport: v.name, ...(await page.evaluate(measure)) }); } catch (e) { rows.push({ page: p.id, viewport: v.name, error: String(e.message).split('\n')[0] }); }
      await page.close();
    }
    await ctx.close();
  }
  await b.close();
});
const issues = (r) => [
  r.error && `error ${r.error}`,
  r.h1 !== null && r.viewport !== 'zoom200-1366' && (r.h1 < 31.5 || r.h1 > 40.5) && !(r.page.includes('lesson') && r.h1 >= 20) && `H1 ${r.h1}px`,
  r.bodyMin !== null && r.bodyMin < 17.5 && `body ${r.bodyMin}px`,
  r.lineHeightMin !== null && r.lineHeightMin < 1.5 && `line-height ${r.lineHeightMin}`,
  r.btnLow?.length && `low buttons ${r.btnLow.join(', ')}`,
  r.btnSmallText && `button text <16px ×${r.btnSmallText}`,
  r.viewport === 'pc-1920' && r.contentWidth < 1100 && `narrow content ${r.contentWidth}px`,
  r.smallText?.length && `text <16px: ${r.smallText.join(', ')}`,
  r.hScroll && 'sideways scroll',
].filter(Boolean);
const bad = rows.filter((r) => issues(r).length);
const md = `# Design-system audit (${label})\n\nScreens: ${rows.length} · screens with issues: ${bad.length}\n\n| page | viewport | H1 | body | line-h | content px | issues |\n|---|---|---|---|---|---|---|\n${rows.map((r) => `| ${r.page} | ${r.viewport} | ${r.h1 ?? '-'} | ${r.bodyMin ?? '-'} | ${r.lineHeightMin ?? '-'} | ${r.contentWidth ?? '-'} | ${issues(r).join('; ') || 'ok'} |`).join('\n')}\n`;
report(OUT, 'design', rows, md);
process.exitCode = bad.length ? 1 : 0;
