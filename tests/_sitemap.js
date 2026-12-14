// Read the whole sitemap: /sitemap.xml is an index that lists one sitemap file per language.
import { readFileSync } from 'node:fs';
export function readSitemap(root = new URL('../', import.meta.url)) {
  const idx = readFileSync(new URL('sitemap.xml', root), 'utf8');
  const parts = [...idx.matchAll(/<loc>https:\/\/digistep365\.com\/(sitemap-[a-z-]+\.xml)<\/loc>/g)].map((m) => m[1]);
  return parts.map((f) => readFileSync(new URL(f, root), 'utf8')).join('\n');
}
