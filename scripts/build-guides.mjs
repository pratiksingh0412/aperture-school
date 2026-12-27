// Generates static SEO pages for the 35 Guided camp project guides.
// Each page gets a unique title, meta description with age + level, canonical,
// Open Graph tags, a visible H1 and Course JSON-LD, and is added to sitemap.xml.
// Run from the site root:  node scripts/build-guides.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://aperture-technology-group.pages.dev';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function extractJson(src, marker, open, close) {
  const start = src.indexOf(marker);
  if (start < 0) throw new Error('Missing ' + marker);
  let i = start + marker.length;
  if (src[i] !== open) throw new Error('Expected ' + open + ' after ' + marker);
  let depth = 0, inStr = false, esc = false;
  for (; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return JSON.parse(src.slice(start + marker.length, i + 1));
    }
  }
  throw new Error('Unterminated ' + marker);
}

function loadCamps() {
  const src = read('camps-data.js');
  const i = src.indexOf('(()=>{');
  const body = src.slice(i + '(()=>{'.length).replace(/\}\)\(\);\s*$/, '');
  return new Function(body + '\nreturn campSeason;')();
}

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

function clip(s, n) {
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,.;:–-]+$/, '') + '…';
}

function metaDescription(g, camp) {
  const [lo, hi] = camp.ages;
  const base = `${g.title}: ${g.level} coding project for kids ages ${lo}–${hi}. ${g.why}`;
  const full = base.length < 70 ? `${base} Guided camp with setup, steps and assessment.` : base;
  return clip(full, 155);
}

function guideUrl(id, staticIds) {
  return staticIds.has(id) ? `/guides/${id}` : `/guides?project=${encodeURIComponent(id)}`;
}

const lessons = extractJson(read('project-guides.js'), 'const lessons=', '[', ']');
const alignment = extractJson(read('project-guides.js'), 'alignment=', '{', '}');
const camps = loadCamps();
const campById = new Map(camps.tracks.map((t) => [t.image, t]));
const byId = new Map(lessons.map((l) => [l.id, l]));

const guided = lessons.filter((l) => l.group === 'Guided camps');
if (guided.length !== 35) throw new Error(`Expected 35 Guided camps, found ${guided.length}`);
const staticIds = new Set(guided.map((g) => g.id));

const shell = read('guides/index.html');
const bodyOpen = shell.slice(shell.indexOf('<body'), shell.indexOf('<main'));
let tail = shell.slice(shell.indexOf('</main>'));
tail = tail.replace(/<script defer src="\/project-guides\.js[^"]*"><\/script>/, '');
tail = tail.replace(/<link rel="stylesheet" href="\/catalog-filter\.css[^"]*">/, '');

const headAssets =
  '<link rel="icon" href="/images/aperture.svg">' +
  '<link rel="preload" href="/dm-sans.woff2" as="font" type="font/woff2" crossorigin>' +
  '<link rel="stylesheet" href="/academics.css?v=06c494835086">' +
  '<link rel="stylesheet" href="/skill-map.css?v=7179dbb87641">' +
  '<script defer src="/api/graph/passport.js?v=school-80d17b6e484253"></script>' +
  '<script defer src="/skill-map.js?v=school2"></script>' +
  '<link rel="stylesheet" href="/program-calendar.css?v=e5a7f432003f">' +
  '<link rel="stylesheet" href="/journey.css">' +
  '<script defer src="/journey.js"></script>' +
  '<script defer src="/unique-links.js"></script>';

const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Aperture School of Technology',
  url: ORIGIN + '/',
  logo: ORIGIN + '/images/aperture.svg',
};

function list(items) {
  return items.map((s) => `<li>${esc(s)}</li>`).join('');
}

function renderGuide(g) {
  const camp = campById.get(g.id);
  if (!camp) throw new Error('No camp data for ' + g.id);
  const [lo, hi] = camp.ages;
  const title = `${g.title} coding project for kids · Aperture`;
  const description = metaDescription(g, camp);
  const canonical = `${ORIGIN}/guides/${g.id}`;
  const image = `${ORIGIN}/${camp.art}.webp`;
  const a = alignment[g.id] || {};
  const courseLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: `${g.title} coding project for kids`,
    description,
    url: canonical,
    inLanguage: 'en-US',
    educationalLevel: g.level,
    audience: {
      '@type': 'EducationalAudience',
      educationalRole: 'student',
      audienceType: `Ages ${lo}–${hi}`,
    },
    provider: {
      '@type': 'Organization',
      name: 'Aperture School of Technology',
      url: ORIGIN + '/',
    },
    offers: {
      '@type': 'Offer',
      price: String(camp.estimate),
      priceCurrency: 'USD',
      url: `${ORIGIN}/camps?project=${encodeURIComponent(g.id)}`,
      availability: 'https://schema.org/InStock',
      category: 'Live online camp',
    },
  };
  const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

  const steps = g.steps
    .map(
      (s) =>
        `<li><h3>${esc(s.title)}</h3><p>${esc(s.do)}</p>` +
        (s.code ? `<pre><code>${esc(s.code)}</code></pre>` : '') +
        `<div class="ac-check"><strong>Check your result</strong> ${esc(s.see)}</div></li>`,
    )
    .join('');

  const improve = [
    ['coding', 'Technical skills'],
    ['planning', 'Project management'],
    ['evidence', 'Showing their work'],
  ]
    .map(([key, label]) => `<div><dt>${label}</dt><dd>${esc(g.improve[key])}</dd></div>`)
    .join('');

  const related = (g.next || [])
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map((n) => `<a href="${guideUrl(n.id, staticIds)}">${esc(n.title)} →</a>`)
    .join('');

  const campLink = `<a class="ac-button" href="/camps?project=${encodeURIComponent(g.id)}">View guided camp · $${camp.estimate} →</a>`;

  const main = `<main id="main" tabindex="-1"><div id="ac-reader">
<div class="ac-crumb"><a href="/guides">← Project catalog</a><span>Guided camps</span></div>
<article class="ac-handout">
<header><span class="ac-eyebrow">Aperture · ${esc(g.level)} · ${esc(g.duration)}</span>
<h1>${esc(g.title)}</h1><p>${esc(g.intro)}</p>
<div class="ac-actions">${campLink}<a href="#method">Go to instructions ↓</a></div></header>
<div class="ac-columns"><div class="ac-main">
<section><h2>Before you begin</h2><p>${esc(g.why)}</p><ul>${list(g.setup)}</ul></section>
<section id="method"><h2>Workshop steps</h2><ol class="ac-steps">${steps}</ol></section>
<section><h2>What to submit</h2><p>${esc(g.proof)}</p><h3>Reflection</h3><p>${esc(g.reflect)}</p></section>
<section><h2>Extend the project</h2><ul>${list(g.extensions)}</ul></section>
</div>
<aside>
<div class="ac-aside ac-goals"><details class="as-goals" open><summary>What your student will improve</summary><dl>${improve}</dl></details></div>
<div class="ac-aside"><span class="ac-eyebrow">Progression</span><h2>Skill map</h2><p><a href="/school-map?course=${encodeURIComponent(g.id)}">See the skill map for ${esc(g.title)} →</a></p></div>
<section class="ac-aside"><span class="ac-eyebrow">National frameworks</span><h2>Assessment</h2>
<h3>NAEP technology practice</h3><p>${esc(a.tel || '')}</p>
<h3>Employability skill</h3><p>${esc(a.employ || '')}</p>
<h3>Instructor review</h3><p>${esc(a.review || '')}</p>
<a href="/school#standards">Sources and assessment rubric →</a></section>
<section class="ac-aside ac-next"><h2>Continue learning</h2>${related}<a href="/?section=coach-review">Prepare a coach review →</a></section>
</aside></div></article></div></main>`;

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#183b2e"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Aperture School of Technology">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:alt" content="${esc(g.title)}">
<meta name="twitter:card" content="summary_large_image">
${ld(orgLd)}
${ld(courseLd)}
${headAssets}
</head>
${bodyOpen}${main}${tail}`;
}

let written = 0;
for (const g of guided) {
  const html = renderGuide(g);
  fs.writeFileSync(path.join(ROOT, 'guides', `${g.id}.html`), html);
  written++;
}

// Keep sitemap.xml in sync: one entry per static guide, grouped after /guides.
const sitemapPath = path.join(ROOT, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');
const locs = guided.map((g) => `${ORIGIN}/guides/${g.id}`);
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const loc of locs) {
  sitemap = sitemap.replace(new RegExp(`\\s*<url><loc>${escapeRe(loc)}</loc></url>`, 'g'), '');
}
const anchor = `  <url><loc>${ORIGIN}/guides</loc></url>`;
if (!sitemap.includes(anchor)) throw new Error('sitemap.xml is missing the /guides entry');
const block = locs.map((loc) => `  <url><loc>${loc}</loc></url>`).join('\n');
sitemap = sitemap.replace(anchor, `${anchor}\n${block}`);
fs.writeFileSync(sitemapPath, sitemap);

console.log(`guides written: ${written}`);
console.log(`sitemap entries added: ${locs.length}`);
