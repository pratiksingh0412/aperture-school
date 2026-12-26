// Builds /search-index.js from the public HTML pages, the project-guide lessons
// (project-guides.js) and the camp catalog (camps-data.js).
// Run from the site root:  bun scripts/build-search.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dir, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const clean = (s) =>
  String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();

const cut = (s, n = 150) => {
  s = clean(s);
  if (s.length <= n) return s;
  const slice = s.slice(0, n - 1);
  const sp = slice.lastIndexOf(' ');
  return (sp > n * 0.6 ? slice.slice(0, sp) : slice).replace(/[,.;:\s]+$/, '') + '…';
};

// Group, search priority (0 = normal, 10 = top suggestion) and extra keywords.
// Pages not listed here still get an entry; they use the rules below.
const PAGES = {
  '/': ['Start', 10, 'home coaching camps pratik aperture'],
  '/find': ['Tool', 10, 'program finder quiz which program fits advisor choose suggestion'],
  '/camps': ['Programs', 10, 'winter camp dates register enroll 35 projects ages 7 17 tuition price $149'],
  '/pricing': ['Programs', 10, 'pricing price cost tuition fee sibling discount $149 $179 $199 payment switch refund'],
  '/book': ['Coaching', 9, 'book call session schedule consultation time coach'],
  '/guides': ['Projects', 10, 'project catalog library all projects lessons guides search tutorials'],
  '/studio': ['Lab', 9, 'code studio scratch blockly python pixelpad editor coding playground'],
  '/internship-prep': ['Coaching', 9, 'internship interview resume bullet portfolio prep $250 $300'],
  '/college-prep': ['Coaching', 9, 'college application essay activities admissions coach $250'],
  '/school-help': ['Coaching', 9, 'tutoring tutor homework math reading writing science social studies'],
  '/pathways': ['Pathways', 9, 'college industry careers google microsoft apple nvidia stanford mit berkeley harvard'],
  '/studios': ['Lab', 9, 'project studios free labs games try build'],
  '/wonders': ['Lab', 8, 'world studio 21 wonders 3d world build city island space'],
  '/robotics': ['Lab', 8, 'skyline robotics robot rover delivery drive 3d'],
  '/engineering': ['Lab', 8, 'rover rescue engineering mission python grid'],
  '/passport': ['Tool', 8, 'technology passport progress skills practice results'],
  '/school-map': ['Tool', 8, 'learning map skill map course requirements progress'],
  '/project-planner': ['Tool', 8, 'project planner plan milestones timeline pace'],
  '/launch-simulator': ['Lab', 8, 'launch simulator deadline budget handoff decision'],
  '/project-management': ['Programs', 8, 'business project planning decision brief cost delay'],
  '/programs': ['Programs', 8, 'team workshop interview clinic group coaching quote'],
  '/partnerships': ['Programs', 8, 'school partnership pilot district sponsor contract research'],
  '/contact': ['Help', 8, 'contact email support question help message'],
  '/school': ['About', 8, 'about school programs framework assessment report'],
  '/schedule': ['Programs', 8, 'schedule payment weekly pacific time dates calendar'],
  '/research': ['About', 7, 'research studies arxiv scheduling verification papers'],
  '/coaching': ['Coaching', 8, 'internship interview coaching resume portfolio practice'],
  '/sponsor': ['Programs', 7, 'sponsor donate fund 10 student projects gift'],
  '/colleges': ['Advance', 7, 'college directory admissions official links research'],
  '/employers': ['Advance', 7, 'employer directory careers internships companies'],
  '/opportunities': ['Advance', 9, 'national opportunity map internships government clubs scholarships'],
  '/kits': ['Programs', 7, 'kits project kits play orbit signals brick span store'],
  '/self-paced': ['Projects', 7, 'self-paced project kits digital kits buy'],
  '/essentials': ['Programs', 6, 'supplies books electronics store shop'],
  '/technology': ['About', 7, 'technology guide scratch minecraft roblox nvidia omniverse tools'],
  '/curriculum': ['Programs', 7, 'courses curriculum kits projects camp coding custom instruction'],
  '/sports': ['Lab', 7, 'sports analytics basketball replay stadium sound game decision'],
  '/basketball': ['Lab', 7, 'nba basketball last shot game free'],
  '/agent-lab': ['Lab', 8, 'ai engineering agent development flows flowise'],
  '/frontier': ['Lab', 7, 'frontier labs physical ai spatial computing digital twins 3d'],
  '/moon-lab': ['Lab', 7, 'moon courier lunar rover robotics lab drift'],
  '/python-lab': ['Lab', 7, 'python game lab skyline relay flight puzzles'],
  '/deep-sea': ['Lab', 7, 'deep-sea rescue underwater signal game'],
  '/orbit-play': ['Lab', 7, 'orbit signals space game'],
  '/span-play': ['Lab', 7, 'brick span bridge build game'],
  '/build': ['Lab', 8, 'world studio build world earth space 3d'],
  '/graph-engine': ['Tool', 7, 'curriculum graph skills courses requirements map'],
  '/projects': ['Projects', 7, 'community project studio library seat finder partner'],
  '/tools': ['Tool', 7, 'project tools evidence timeline staffing github'],
  '/project-prompts': ['Tool', 7, 'project decision room supplier launch stress test'],
  '/operations-pilot': ['Programs', 7, 'operations pilot warehouse costs capacity test'],
  '/camp-studio': ['Lab', 7, 'camp studio six free short camps rover shot change'],
  '/camp-samples': ['Lab', 7, 'project samples student ideas browser light'],
  '/free-kit': ['Projects', 7, 'free scratch music kit eight-beat performance'],
  '/kit-player': ['Tool', 6, 'open kit downloaded aperture kit device'],
  '/reschedule': ['Help', 6, 'reschedule consultation new time appointment'],
  '/coding-robotics': ['Lab', 7, 'coding robotics labs nine free projects'],
  '/internship-lab': ['Lab', 7, 'internship practice assignments work requests starters'],
  '/college-lab': ['Lab', 7, 'college application practice activities description portfolio'],
  '/engineering-city': ['Lab', 8, 'smart city engineering intersection traffic program'],
  '/engineering-satellite': ['Lab', 8, 'satellite engineering photo orbit schedule'],
  '/engineering-vision': ['Lab', 8, 'ai computer vision train washer inspect'],
  '/rover-lab': ['Lab', 7, 'rover simulation lab 3d flat delivery'],
};

const groupFor = (p) => {
  if (PAGES[p]) return PAGES[p][0];
  if (p.startsWith('/pathway-')) return 'Pathway';
  if (/^\/(college|colleges|employers|opportunities)/.test(p)) return 'Advance';
  return 'Page';
};

const items = [];
const seen = new Set();
const add = (title, href, desc, group, keywords, priority = 0) => {
  const key = href + '|' + title;
  if (seen.has(key)) return;
  seen.add(key);
  items.push([clean(title), href, cut(desc, 150), group, clean(keywords).slice(0, 180), priority]);
};

// 1. Static pages.
const htmlFiles = [];
(function walk(dir) {
  for (const name of fs.readdirSync(path.join(ROOT, dir))) {
    if (name.startsWith('.') || name === 'node_modules' || name === 'scripts' || name === 'icons') continue;
    const rel = dir ? dir + '/' + name : name;
    const full = path.join(ROOT, rel);
    if (fs.statSync(full).isDirectory()) walk(rel);
    else if (name === 'index.html' && !rel.startsWith('api/')) htmlFiles.push(rel);
  }
})('');
for (const rel of htmlFiles) {
  const html = read(rel);
  const route = rel === 'index.html' ? '/' : '/' + rel.slice(0, -'/index.html'.length);
  const title = clean((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '')
    .replace(/\s*·\s*Aperture School of Technology$/i, '')
    .replace(/\s*·\s*Aperture$/i, '')
    .replace(/\s*\|\s*Aperture( School of Technology)?$/i, '')
    .trim();
  const desc = clean((html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] || '');
  const h1 = clean((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');
  const meta = PAGES[route] || [groupFor(route), 0, ''];
  const extraTitle = route.startsWith('/pathway-') ? ' pathway career company ' : '';
  add(title || h1 || route, route, desc || h1, meta[0], `${meta[2]} ${h1} ${extraTitle}`, meta[1]);
}

// 2. Project guides from project-guides.js.
{
  const src = read('project-guides.js');
  const start = src.indexOf('const lessons=[') + 'const lessons='.length;
  let depth = 0, i = start, inStr = false, esc = false;
  for (; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === '[') depth++;
    else if (c === ']') { depth--; if (depth === 0) { i++; break; } }
  }
  const lessons = JSON.parse(src.slice(start, i));
  for (const l of lessons) {
    const shortGroup = l.group.replace(/^Project /, '').replace(/ and proof$/, '');
    add(
      l.title,
      '/guides?project=' + encodeURIComponent(l.id),
      l.why,
      'Guide',
      `${l.group} ${shortGroup} ${l.level || ''} ${l.duration || ''} ${l.id.replace(/-/g, ' ')} guide project`,
      0
    );
  }
}

// 3. Camps from camps-data.js.
{
  const src = read('camps-data.js');
  const i = src.indexOf('(()=>{');
  const body = src.slice(i + '(()=>{'.length).replace(/\}\)\(\);\s*$/, '');
  const campSeason = new Function(body + '\nreturn campSeason;')();
  for (const t of campSeason.tracks) {
    add(
      `${t.name} camp`,
      '/camps?project=' + encodeURIComponent(t.image),
      `${t.story} ${t.level} · ${t.theme} · $${t.estimate}`,
      'Camp',
      `${t.theme} ${t.level} camp three day winter project ${t.story} ${t.output} ${t.goal}`,
      2
    );
  }
}

items.sort((a, b) => b[5] - a[5]);

const out =
  '// Generated by tools/build-search.mjs. Do not edit by hand.\n' +
  '// Each row: [title, href, description, group, keywords, priority]\n' +
  'window.apertureSearchIndex=' +
  JSON.stringify(items).replace(/</g, '\\u003c') +
  ';\n';
fs.writeFileSync(path.join(ROOT, 'search-index.js'), out);
console.log('items:', items.length, 'bytes:', out.length);
