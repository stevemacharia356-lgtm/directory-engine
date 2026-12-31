import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'fs';
import { join } from 'path';

const SITE = 'https://kedirectory.co.ke';
const DIST_DIR = join(process.cwd(), 'dist');
const MANIFEST_PATH = join(process.cwd(), '.astro', 'ke-seo-manifest.json');
const MAX_FIREBASE_REDIRECTS = 850;

function escXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(raw, fallbackIso) {
  if (!raw) return fallbackIso;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? fallbackIso : d.toISOString();
}

function buildUrlSetXml(entries, fallbackIso) {
  const seen = new Set();
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  ];
  for (const e of entries) {
    const loc = String(e.url || '').trim();
    if (!loc || seen.has(loc)) continue;
    seen.add(loc);
    const lastmod = toIsoDate(e.lastmod, fallbackIso);
    lines.push('  <url>');
    lines.push(`    <loc>${escXml(loc)}</loc>`);
    lines.push(`    <lastmod>${escXml(lastmod)}</lastmod>`);
    lines.push('  </url>');
  }
  lines.push('</urlset>');
  return lines.join('\n') + '\n';
}

function buildSitemapIndexXml(sitemapFiles, lastmodIso) {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  ];
  for (const file of sitemapFiles) {
    lines.push('  <sitemap>');
    lines.push(`    <loc>${SITE}/${file}</loc>`);
    lines.push(`    <lastmod>${escXml(lastmodIso)}</lastmod>`);
    lines.push('  </sitemap>');
  }
  lines.push('</sitemapindex>');
  return lines.join('\n') + '\n';
}

function buildRssXml(rssItems, nowIso) {
  const pubRfc = new Date(nowIso).toUTCString();
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    '    <title>Kedirectory Kenya — Newest Local Products, Prices &amp; Businesses</title>',
    `    <link>${SITE}/marketplace/</link>`,
    '    <description>Latest verified KES prices, local shops, and new business listings across Kenya.</description>',
    '    <language>en-ke</language>',
    `    <lastBuildDate>${escXml(pubRfc)}</lastBuildDate>`
  ];
  for (const it of rssItems) {
    const itemDate = new Date(toIsoDate(it.pubDate, nowIso)).toUTCString();
    lines.push('    <item>');
    lines.push(`      <title>${escXml(it.title)}</title>`);
    lines.push(`      <link>${escXml(it.link)}</link>`);
    lines.push(`      <guid isPermaLink="true">${escXml(it.link)}</guid>`);
    lines.push(`      <pubDate>${escXml(itemDate)}</pubDate>`);
    lines.push(`      <description>${escXml(it.description || '')}</description>`);
    lines.push('    </item>');
  }
  lines.push('  </channel>');
  lines.push('</rss>');
  return lines.join('\n') + '\n';
}

if (!existsSync(DIST_DIR)) {
  console.warn('postbuild-seo: dist/ not found — skipping.');
  process.exit(0);
}

if (!existsSync(MANIFEST_PATH)) {
  console.warn('postbuild-seo: .astro/ke-seo-manifest.json not found — skipping split sitemaps.');
  process.exit(0);
}

const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
const nowIso = manifest.generatedAt || new Date().toISOString();

const hubsXml = buildUrlSetXml(manifest.hubEntries || [], nowIso);
const bizXml = buildUrlSetXml(manifest.businessEntries || [], nowIso);
const itemsXml = buildUrlSetXml(manifest.itemEntries || [], nowIso);

writeFileSync(join(DIST_DIR, 'sitemap-hubs.xml'), hubsXml, 'utf8');
writeFileSync(join(DIST_DIR, 'sitemap-businesses.xml'), bizXml, 'utf8');
writeFileSync(join(DIST_DIR, 'sitemap-items.xml'), itemsXml, 'utf8');

const indexXml = buildSitemapIndexXml(
  ['sitemap-hubs.xml', 'sitemap-businesses.xml', 'sitemap-items.xml'],
  nowIso
);
writeFileSync(join(DIST_DIR, 'sitemap-index.xml'), indexXml, 'utf8');
writeFileSync(join(DIST_DIR, 'sitemap.xml'), indexXml, 'utf8');

// Remove default Astro un-split chunk so only split sitemaps are served
const legacyChunk = join(DIST_DIR, 'sitemap-0.xml');
if (existsSync(legacyChunk)) {
  try { unlinkSync(legacyChunk); } catch {}
}

// RSS feed of newest active items & businesses
const rssXml = buildRssXml(manifest.rssItems || [], nowIso);
writeFileSync(join(DIST_DIR, 'rss-latest.xml'), rssXml, 'utf8');

// Merge Stage-2 Sold (30d+) 301 redirects into firebase.json safely (capped <= 850 total rules)
const stage2 = Array.isArray(manifest.stage2Redirects) ? manifest.stage2Redirects : [];
if (stage2.length > 0) {
  const fbPath = join(process.cwd(), 'firebase.json');
  const fbCfg = JSON.parse(readFileSync(fbPath, 'utf8'));
  const existing = Array.isArray(fbCfg.hosting?.redirects) ? fbCfg.hosting.redirects : [];
  const seen = new Set(existing.map((r) => r.regex || r.source));
  let added = 0;
  for (const r of stage2) {
    if (existing.length >= MAX_FIREBASE_REDIRECTS) break;
    if (!r || !r.regex || !r.destination || seen.has(r.regex)) continue;
    existing.push({ regex: r.regex, destination: r.destination, type: 301 });
    seen.add(r.regex);
    added += 1;
  }
  if (added > 0) {
    fbCfg.hosting.redirects = existing;
    writeFileSync(fbPath, JSON.stringify(fbCfg, null, 2) + '\n', 'utf8');
  }
  console.log(`postbuild-seo: stage2 redirects added=${added}, totalRedirects=${existing.length}/${MAX_FIREBASE_REDIRECTS}`);
}

console.log(
  `postbuild-seo: generated split sitemaps (hubs=${(manifest.hubEntries || []).length}, businesses=${(manifest.businessEntries || []).length}, items=${(manifest.itemEntries || []).length}) + rss-latest.xml`
);