// Crawls every guides/*.html page and reports missing or short SEO tags:
// titles, meta descriptions, canonicals, Open Graph tags, H1s and JSON-LD.
// Run from the site root:  node scripts/seo-audit.mjs
// Exits non-zero when any issue is found.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GUIDES = path.join(ROOT, 'guides');
const ORIGIN = 'https://aperture-technology-group.pages.dev';

const MIN_TITLE = 20;
const MAX_TITLE = 80;
const MIN_META = 70;
const MAX_META = 155;

function decodeEntities(s) {
  return String(s).replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    const map = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
    return map[e.toLowerCase()] ?? m;
  });
}

function parseAttrs(tag) {
  const attrs = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let m;
  while ((m = re.exec(tag))) attrs[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
  return attrs;
}

function tags(html, name) {
  const list = [];
  const re = new RegExp(`<${name}\\b[^>]*>`, 'gi');
  for (const m of html.matchAll(re)) list.push(parseAttrs(m[0]));
  return list;
}

function textOf(html, name) {
  const m = html.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'));
  return m ? decodeEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim() : '';
}

function jsonLdTypes(html) {
  const types = [];
  const re = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  for (const m of html.matchAll(re)) {
    let data;
    try {
      data = JSON.parse(m[1]);
    } catch {
      types.push({ error: 'invalid JSON-LD' });
      continue;
    }
    const nodes = Array.isArray(data) ? data : Array.isArray(data['@graph']) ? data['@graph'] : [data];
    for (const node of nodes) {
      if (node && typeof node === 'object') types.push({ type: node['@type'], node });
    }
  }
  return types;
}

function auditFile(file) {
  const html = fs.readFileSync(path.join(GUIDES, file), 'utf8');
  const isCatalog = file === 'index.html';
  const slug = file.replace(/\.html$/, '');
  const issues = [];
  const add = (category, message) => issues.push({ category, message });

  const title = textOf(html, 'title');
  if (!title) add('title', 'missing title');
  else if (title.length < MIN_TITLE) add('title', `short title (${title.length} chars): ${title}`);
  else if (title.length > MAX_TITLE) add('title', `long title (${title.length} chars): ${title}`);
  if (!isCatalog && title && !/ coding project for kids · Aperture$/.test(title)) {
    add('title', `title does not match template: ${title}`);
  }

  const metas = tags(html, 'meta');
  const meta = (key, value) => metas.find((a) => (a[key] || '').toLowerCase() === value);
  const desc = (meta('name', 'description') || {}).content || '';
  if (!desc) add('meta', 'missing meta description');
  else if (desc.length < MIN_META) add('meta', `short meta description (${desc.length} chars)`);
  else if (desc.length > MAX_META) add('meta', `meta description too long (${desc.length} chars)`);
  if (!isCatalog && desc) {
    if (!/ages?\s+\d+/i.test(desc)) add('meta', 'meta description missing age range');
    if (!/Beginner|Intermediate|Advanced/i.test(desc)) add('meta', 'meta description missing level');
  }

  const canonical = (tags(html, 'link').find((a) => (a.rel || '').toLowerCase() === 'canonical') || {}).href || '';
  if (!canonical) add('canonical', 'missing canonical');
  else {
    if (!/^https:\/\//i.test(canonical)) add('canonical', `canonical is not absolute: ${canonical}`);
    const expected = isCatalog ? `${ORIGIN}/guides` : `${ORIGIN}/guides/${slug}`;
    if (canonical !== expected) add('canonical', `canonical mismatch: ${canonical} (expected ${expected})`);
  }

  const og = (prop) => (meta('property', prop) || {}).content || '';
  for (const prop of ['og:type', 'og:site_name', 'og:title', 'og:description', 'og:url', 'og:image']) {
    if (!og(prop)) add('og', `missing ${prop}`);
  }
  if (og('og:url') && canonical && og('og:url') !== canonical) add('og', `og:url mismatch: ${og('og:url')}`);

  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
    .map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  if (!h1s.length) add('h1', 'missing h1');
  else if (h1s.length > 1) add('h1', `multiple h1 tags (${h1s.length})`);

  const ld = jsonLdTypes(html);
  for (const item of ld) {
    if (item.error) add('jsonld', item.error);
  }
  if (!isCatalog) {
    const course = ld.find((item) => item.type === 'Course');
    if (!course) add('jsonld', 'missing Course JSON-LD');
    else {
      const n = course.node;
      for (const field of ['name', 'description', 'provider', 'offers']) {
        if (!n[field]) add('jsonld', `Course JSON-LD missing ${field}`);
      }
    }
  } else if (!ld.length) {
    add('jsonld', 'missing JSON-LD');
  }

  return { file, issues };
}

const files = fs
  .readdirSync(GUIDES)
  .filter((f) => f.endsWith('.html'))
  .sort();
const results = files.map(auditFile);

const sitemapPath = path.join(ROOT, 'sitemap.xml');
const sitemapLocs = new Set();
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapLocs.add(m[1].trim());
}
for (const file of files) {
  if (file === 'index.html') continue;
  const slug = file.replace(/\.html$/, '');
  const loc = `${ORIGIN}/guides/${slug}`;
  if (!sitemapLocs.has(loc)) {
    const result = results.find((r) => r.file === file);
    result.issues.push({ category: 'sitemap', message: `missing sitemap entry: ${loc}` });
  }
}

const counts = { title: 0, meta: 0, canonical: 0, og: 0, h1: 0, jsonld: 0, sitemap: 0 };
let total = 0;
for (const r of results) {
  for (const issue of r.issues) {
    counts[issue.category] = (counts[issue.category] || 0) + 1;
    total++;
  }
}

const guides = files.filter((f) => f !== 'index.html').length;
console.log(`SEO audit: ${files.length} files (${guides} guides + catalog)`);
for (const r of results) {
  for (const issue of r.issues) console.log(`  ${r.file}: ${issue.message}`);
}
console.log(`Missing/short titles: ${counts.title}`);
console.log(`Missing/short meta descriptions: ${counts.meta}`);
console.log(`Missing canonicals: ${counts.canonical}`);
console.log(`Missing OG tags: ${counts.og}`);
console.log(`Missing h1s: ${counts.h1}`);
console.log(`Missing/invalid JSON-LD: ${counts.jsonld}`);
console.log(`Missing sitemap entries: ${counts.sitemap}`);
console.log(`Total issues: ${total}`);
process.exit(total ? 1 : 0);
