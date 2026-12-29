// Stage a clean publish folder (dist/) for Freebuff Sites.
// Copies the public site files only. Leaves out tooling, hidden files,
// the Sites manifest and worker, and Cloudflare Pages config files.
// Run: "$FREEBUFF_BUN" scripts/build-sites.mjs

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { finalizeDist, SITE_ORIGIN } from './finalize-site.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');

const SKIP_DIRS = new Set(['.freebuff', '.git', '.wrangler', 'scripts', 'dist', 'functions', 'node_modules']);
const SKIP_FILES = new Set([
  'freebuff-site.json', 'sites-worker.js', '_headers', '_redirects', '.DS_Store',
  'package.json', 'bun.lock', 'bun.lockb',
  'GEMINI.md', 'AGENTS.md', 'CLAUDE.md', 'README.md', 'LEAD-CAPTURE.md',
]);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

let files = 0;
let bytes = 0;

function copyDir(from, to) {
  for (const name of readdirSync(from)) {
    if (name.startsWith('.')) continue;
    const src = join(from, name);
    const dst = join(to, name);
    const st = statSync(src);
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(name)) continue;
      mkdirSync(dst, { recursive: true });
      copyDir(src, dst);
    } else if (st.isFile()) {
      if (name.toLowerCase().endsWith('.md')) continue;
      if (from === root && SKIP_FILES.has(name)) continue;
      cpSync(src, dst);
      files += 1;
      bytes += st.size;
    }
  }
}

copyDir(root, out);

if (!existsSync(join(out, 'index.html'))) {
  console.error('dist/index.html is missing. Build failed.');
  process.exit(1);
}

// Verify no private development documents (including GEMINI.md or any *.md) leaked into dist/.
function assertNoPrivateDocs(dir) {
  const leaked = [];
  (function walk(current) {
    for (const name of readdirSync(current)) {
      const full = join(current, name);
      const st = statSync(full);
      if (st.isDirectory()) walk(full);
      else if (name.toLowerCase().endsWith('.md') || SKIP_FILES.has(name)) {
        leaked.push(relative(dir, full));
      }
    }
  })(dir);
  if (leaked.length) {
    console.error(`Private development files found in dist/: ${leaked.join(', ')}. Build failed.`);
    process.exit(1);
  }
}

// Freebuff Sites builds exclude functions/, so /api/subscribe is not present.
// Switch the staged homepage lead-capture sections to direct /rover-lab CTAs
// with accurate copy while leaving source index.html double-opt-in forms intact.
function applyStaticSignupFallback(indexPath) {
  const html = readFileSync(indexPath, 'utf8');
  let converted = 0;
  const next = html.replace(
    /<section class="lead-capture([^"]*)"([^>]*)data-lead-capture([^>]*)>[\s\S]*?<\/section>/g,
    (block) => {
      if (!block.includes('data-lc-form') || !block.includes('data-lc-fallback')) return block;
      converted += 1;
      return block
        .replace('data-lead-capture', 'data-lead-capture="static"')
        .replace('aria-label="Free project challenge signup in footer"', 'aria-label="Free project challenge in footer"')
        .replace('aria-label="Free project challenge signup"', 'aria-label="Free project challenge"')
        .replace(/>Get the free project challenge<\/h2>/, '>Try the free Rover Lab challenge</h2>')
        .replace(
          /<p class="lc-dek"([^>]*)data-lc-dek>[\s\S]*?<\/p>/,
          '<p class="lc-dek"$1data-lc-dek>Fix a missed second turn across ten simulated rover routes. Test one timing change, replay in 2D or 3D and compare the landings — free in your browser.</p>',
        )
        .replace(/<form class="lc-form"[\s\S]*?<\/form>\s*/, '')
        .replace('<div class="lc-fallback" data-lc-fallback hidden>', '<div class="lc-fallback" data-lc-fallback>');
    },
  );
  const remainingForms = (next.match(/<form\b[^>]*(?:action=["']\/api\/subscribe["']|data-lc-form)/g) || []).length;
  const hiddenFallbacks = (next.match(/<div\b[^>]*data-lc-fallback[^>]*\bhidden\b/g) || []).length;
  const visibleFallbackLinks = (next.match(/<a\b[^>]*class="lc-button lc-fallback-cta"[^>]*href="\/rover-lab"[^>]*>/g) || []).length;
  if (converted !== 2 || remainingForms !== 0 || hiddenFallbacks !== 0 || visibleFallbackLinks !== 2) {
    console.error(
      `Static signup fallback assertion failed in dist/index.html: converted=${converted}, remainingForms=${remainingForms}, hiddenFallbacks=${hiddenFallbacks}, visibleFallbackLinks=${visibleFallbackLinks}.`,
    );
    process.exit(1);
  }
  writeFileSync(indexPath, next);
}

assertNoPrivateDocs(out);
applyStaticSignupFallback(join(out, 'index.html'));

const fin = finalizeDist(out);
console.log(`dist ready: ${files} files, ${(bytes / 1048576).toFixed(1)} MB`);
console.log(`finalize: ${fin.filesRewritten} text files rewritten for ${SITE_ORIGIN}; HTML pages checked ${fin.pagesChecked}, updated ${fin.pagesUpdated}`);
for (const w of fin.warnings) console.warn('finalize warning:', w);
console.log(`sample: ${relative(root, join(out, 'find', 'index.html'))} ${existsSync(join(out, 'find', 'index.html')) ? 'ok' : 'MISSING'}`);
