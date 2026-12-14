// npm run audit:accessibility — axe-core (WCAG 2.1 A/AA) on every audited page, PC + mobile.
import AxeBuilder from '@axe-core/playwright';
import { PAGES, args, withBase, browser, open, report } from './lib.mjs';

const { base, label, only } = args();
const OUT = new URL(`./reports/${label}/`, import.meta.url).pathname;
const SIZES = [{ name: 'laptop-1366', width: 1366, height: 768 }, { name: 'mobile-390', width: 390, height: 844 }];
const rows = [];
await withBase(base, async (root) => {
  const b = await browser();
  for (const v of SIZES) {
    const ctx = await b.newContext({ viewport: { width: v.width, height: v.height } });
    for (const p of PAGES.filter((x) => !only || only.includes(x.id))) {
      const page = await ctx.newPage();
      try {
        await open(page, root + p.path);
        const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        rows.push({ page: p.id, viewport: v.name, violations: r.violations.map((x) => ({ id: x.id, impact: x.impact, help: x.help, nodes: x.nodes.length, sample: x.nodes.slice(0, 3).map((n) => n.target.join(' ')) })), passes: r.passes.length });
      } catch (e) { rows.push({ page: p.id, viewport: v.name, error: String(e.message).split('\n')[0] }); }
      await page.close();
    }
    await ctx.close();
  }
  await b.close();
});
const total = rows.reduce((a, r) => a + (r.violations?.reduce((x, v) => x + v.nodes, 0) ?? 0), 0);
const md = `# Accessibility audit — axe-core WCAG 2.1 AA (${label})\n\nScreens: ${rows.length} · violating elements: ${total}\n\n| page | viewport | violations |\n|---|---|---|\n${rows.map((r) => `| ${r.page} | ${r.viewport} | ${r.error ? `ERROR ${r.error}` : r.violations.length ? r.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes}) ${v.sample.join(' ; ')}`).join('<br>') : 'none'} |`).join('\n')}\n`;
report(OUT, 'accessibility', rows, md);
process.exitCode = total ? 1 : 0;
