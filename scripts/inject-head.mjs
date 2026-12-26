// Adds the PWA manifest, theme color and touch icon to every public HTML page.
// Also allows the manifest in pages that use a Content-Security-Policy.
// Safe to run more than once.  Run from the site root:  bun scripts/inject-head.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dir, '..');
const files = [];
(function walk(dir) {
  for (const name of fs.readdirSync(path.join(ROOT, dir))) {
    if (name.startsWith('.') || name === 'node_modules' || name === 'scripts' || name === 'icons') continue;
    const rel = dir ? dir + '/' + name : name;
    const full = path.join(ROOT, rel);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(rel);
    else if (name === 'index.html' && !rel.startsWith('api/')) files.push(rel);
  }
})('');
if (fs.existsSync(path.join(ROOT, '404.html'))) files.push('404.html');

let changed = 0;
for (const rel of files) {
  const full = path.join(ROOT, rel);
  let s = fs.readFileSync(full, 'utf8');
  let next = s;

  // Allow the manifest and same-origin fonts under an existing CSP.
  next = next.replace(/(<meta http-equiv="Content-Security-Policy" content=")([^"]+)(")/, (m, a, csp, b) => {
    let c = csp;
    if (!c.includes('manifest-src')) c = c.replace("base-uri 'none'", "manifest-src 'self'; base-uri 'none'");
    if (!c.includes('font-src') && c.includes("manifest-src 'self'; ")) c = c.replace("manifest-src 'self'; ", "font-src 'self'; manifest-src 'self'; ");
    return a + c + b;
  });

  const tags = [];
  if (!next.includes('rel="manifest"')) tags.push('<link rel="manifest" href="/manifest.webmanifest">');
  if (!/name="theme-color"/.test(next)) tags.push('<meta name="theme-color" content="#183b2e">');
  if (!next.includes('rel="apple-touch-icon"')) tags.push('<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">');
  if (tags.length) {
    const i = next.indexOf('</title>');
    if (i < 0) throw new Error('No </title> in ' + rel);
    next = next.slice(0, i + 8) + tags.join('') + next.slice(i + 8);
  }
  if (next !== s) {
    fs.writeFileSync(full, next);
    changed++;
  }
}
console.log('pages checked:', files.length, 'updated:', changed);
