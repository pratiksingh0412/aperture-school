// Stage a clean publish folder (dist/) for Freebuff Sites.
// Copies the public site files only. Leaves out tooling, hidden files,
// the Sites manifest and worker, and Cloudflare Pages config files.
// Run: "$FREEBUFF_BUN" scripts/build-sites.mjs

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { finalizeDist, SITE_ORIGIN } from './finalize-site.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');

const SKIP_DIRS = new Set(['.freebuff', '.git', '.wrangler', 'scripts', 'dist', 'functions', 'node_modules']);
const SKIP_FILES = new Set(['freebuff-site.json', 'sites-worker.js', '_headers', '_redirects', '.DS_Store', 'package.json', 'bun.lock', 'bun.lockb']);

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

const fin = finalizeDist(out);
console.log(`dist ready: ${files} files, ${(bytes / 1048576).toFixed(1)} MB`);
console.log(`finalize: ${fin.filesRewritten} text files rewritten for ${SITE_ORIGIN}; HTML pages checked ${fin.pagesChecked}, updated ${fin.pagesUpdated}`);
for (const w of fin.warnings) console.warn('finalize warning:', w);
console.log(`sample: ${relative(root, join(out, 'find', 'index.html'))} ${existsSync(join(out, 'find', 'index.html')) ? 'ok' : 'MISSING'}`);
