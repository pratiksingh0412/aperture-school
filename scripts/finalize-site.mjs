// Finalize the staged publish folder (dist/) for the Freebuff Sites origin.
// 1. Rewrites the old Pages host to the new origin in every text file.
//    Preview guards (location.hostname.endsWith('.old-host')) stay on the old
//    host, so the new live site never enters "preview" mode.
// 2. Adds the missing canonical, Open Graph, Twitter and JSON-LD head tags to
//    every public HTML page (pages with robots noindex are left alone).
// Safe to run more than once.
// Run via scripts/build-sites.mjs, or: "$FREEBUFF_BUN" scripts/finalize-site.mjs [distDir]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const SITE_ORIGIN = 'https://aperture-school-of-technology-igsb8v.freebuff.site';
export const OLD_HOST = 'aperture-technology-group.pages.dev';
const NEW_HOST = new URL(SITE_ORIGIN).host;

const TEXT_EXT = new Set(['.html', '.htm', '.js', '.mjs', '.css', '.xml', '.txt', '.json', '.webmanifest']);
const GUARD_MARK = '@@OLD_PREVIEW_HOST@@';
const GUARD_RE = /(endsWith\(\s*['"]\.?)aperture-technology-group\.pages\.dev(['"]\s*\))/g;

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

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function clip(s, n = 200) {
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,.;:]+$/, '') + '…';
}

function parseAttrs(tag) {
  const attrs = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let m;
  while ((m = re.exec(tag))) attrs[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
  return attrs;
}

function metas(html) {
  const list = [];
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) list.push(parseAttrs(m[0]));
  return list;
}

function hasMeta(list, key, value) {
  return list.some((a) => (a[key] || '').toLowerCase() === value);
}

function routeFor(rel) {
  const norm = rel.split(path.sep).join('/');
  if (norm === 'index.html') return '/';
  if (norm.endsWith('/index.html')) return '/' + norm.slice(0, -'/index.html'.length);
  return '/' + norm.replace(/\.html?$/i, '');
}

function rewriteText(text) {
  const guarded = text.replace(GUARD_RE, `$1${GUARD_MARK}$2`);
  const next = guarded.split(OLD_HOST).join(NEW_HOST).split(GUARD_MARK).join(OLD_HOST);
  return next;
}

function pickImage(distDir) {
  for (const name of ['robotcamp-intro.jpg', 'sessions-intro.jpg', 'future-intro.jpg', 'images/aperture.svg']) {
    if (fs.existsSync(path.join(distDir, name))) return SITE_ORIGIN + '/' + name;
  }
  return SITE_ORIGIN + '/images/aperture.svg';
}

export function finalizeDist(distDir) {
  const result = { filesChecked: 0, filesRewritten: 0, pagesChecked: 0, pagesUpdated: 0, warnings: [] };
  if (!fs.existsSync(distDir)) throw new Error('finalizeDist: folder not found: ' + distDir);
  const image = pickImage(distDir);
  const org = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Aperture School of Technology',
    url: SITE_ORIGIN + '/',
    logo: SITE_ORIGIN + '/images/aperture.svg',
  };
  const jsonLd = JSON.stringify(org).replace(/</g, '\\u003c');

  const files = [];
  (function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      const st = fs.statSync(full);
      if (st.isDirectory()) walk(full);
      else if (TEXT_EXT.has(path.extname(name).toLowerCase())) files.push(full);
    }
  })(distDir);

  for (const full of files) {
    const rel = path.relative(distDir, full);
    const ext = path.extname(full).toLowerCase();
    result.filesChecked++;
    let text = fs.readFileSync(full, 'utf8');
    const before = text;
    text = rewriteText(text);

    // API payloads are stored as index.html files that hold JSON, not HTML.
    const isHtmlFile = (ext === '.html' || ext === '.htm') && /^\s*</.test(text) && /<title[^>]*>[\s\S]*?<\/title\s*>/i.test(text);
    if (isHtmlFile) {
      result.pagesChecked++;
      const noindex = /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(text);
      if (!noindex) {
        const route = routeFor(rel);
        const url = SITE_ORIGIN + route;
        const titleRaw = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
        const title = decodeEntities(titleRaw).replace(/\s+/g, ' ').trim() || 'Aperture School of Technology';
        const list = metas(text);
        const descMeta = list.find((a) => (a.name || '').toLowerCase() === 'description');
        const desc = (descMeta?.content || title).replace(/\s+/g, ' ').trim();
        const shortDesc = clip(desc, 200);
        const eTitle = escapeAttr(title);
        const eDesc = escapeAttr(desc);
        const eShort = escapeAttr(shortDesc);
        const eUrl = escapeAttr(url);
        const eImage = escapeAttr(image);

        const add = [];
        const hasCanonical = /<link\b[^>]*rel=["']canonical["'][^>]*>/i.test(text);
        if (!hasCanonical) add.push(`<link rel="canonical" href="${eUrl}">`);
        if (!hasMeta(list, 'property', 'og:type')) add.push('<meta property="og:type" content="website">');
        if (!hasMeta(list, 'property', 'og:site_name')) add.push('<meta property="og:site_name" content="Aperture School of Technology">');
        if (!hasMeta(list, 'property', 'og:title')) add.push(`<meta property="og:title" content="${eTitle}">`);
        if (!hasMeta(list, 'property', 'og:description')) add.push(`<meta property="og:description" content="${eShort}">`);
        if (!hasMeta(list, 'property', 'og:url')) add.push(`<meta property="og:url" content="${eUrl}">`);
        if (!hasMeta(list, 'property', 'og:image')) add.push(`<meta property="og:image" content="${eImage}">`);
        if (!hasMeta(list, 'name', 'twitter:card')) add.push('<meta name="twitter:card" content="summary_large_image">');
        if (!hasMeta(list, 'name', 'twitter:title')) add.push(`<meta name="twitter:title" content="${eTitle}">`);
        if (!hasMeta(list, 'name', 'twitter:description')) add.push(`<meta name="twitter:description" content="${eShort}">`);
        if (!/application\/ld\+json/i.test(text)) add.push(`<script type="application/ld+json">${jsonLd}</script>`);

        if (add.length) {
          const block = add.join('\n') + '\n';
          const idx = text.toLowerCase().lastIndexOf('</head>');
          if (idx >= 0) {
            text = text.slice(0, idx) + block + text.slice(idx);
          } else {
            // Some pages omit <head>/</head>; the title sits in the implicit head,
            // so tags added right after it stay in the head region.
            const tm = /<title[^>]*>[\s\S]*?<\/title\s*>/i.exec(text);
            if (tm) {
              const at = tm.index + tm[0].length;
              text = text.slice(0, at) + '\n' + block + text.slice(at);
            } else {
              result.warnings.push('no </head> or <title> in ' + rel);
            }
          }
        }
      }
    }

    if (text !== before) {
      fs.writeFileSync(full, text);
      result.filesRewritten++;
      if (isHtmlFile) result.pagesUpdated++;
    }
  }

  return result;
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dir = path.resolve(process.argv[2] || path.join(root, 'dist'));
  const r = finalizeDist(dir);
  console.log(`finalize: checked ${r.filesChecked} text files, rewrote ${r.filesRewritten}; HTML pages checked ${r.pagesChecked}, updated ${r.pagesUpdated}`);
  for (const w of r.warnings) console.warn('warning:', w);
}
