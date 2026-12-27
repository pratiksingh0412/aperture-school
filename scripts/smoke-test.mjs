// Smoke-tests a deployed Aperture School site. Run: node scripts/smoke-test.mjs [base-url]
// Requires Node 18+ (global fetch). Prints PASS/FAIL per check and exits 1 on any failure.
const rawBase = process.argv[2] || 'https://aperture-technology-group.pages.dev';
let BASE, ORIGIN;
try {
  BASE = new URL(rawBase).href.replace(/\/+$/, '');
  ORIGIN = new URL(BASE).origin;
} catch {
  console.error('Invalid base URL: ' + rawBase);
  process.exit(1);
}
const TIMEOUT_MS = 15000;
let failed = 0;

function report(name, ok, detail) {
  if (!ok) failed++;
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' (' + detail + ')' : ''));
}

async function drain(res) {
  try { await res.body?.cancel(); } catch {}
}

function get(path, init = {}) {
  return fetch(BASE + path, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS), ...init });
}

async function checkPage(path) {
  try {
    let res = await get(path);
    if ([301, 302, 307, 308].includes(res.status)) {
      const location = res.headers.get('location');
      await drain(res);
      if (!location) return report(path, false, 'redirect without location');
      res = await fetch(new URL(location, BASE + path), { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    }
    const status = res.status;
    await drain(res);
    report(path, status === 200, 'status ' + status);
  } catch (err) {
    report(path, false, err.message);
  }
}

async function checkKey() {
  try {
    const res = await get('/api/reschedule-key');
    if (res.status !== 200) {
      await drain(res);
      return report('/api/reschedule-key', false, 'status ' + res.status);
    }
    const data = await res.json().catch(() => null);
    const ok = !!data && typeof data.keyId === 'string' && data.keyId.length > 0;
    report('/api/reschedule-key', ok, ok ? 'keyId present' : 'missing keyId');
  } catch (err) {
    report('/api/reschedule-key', false, err.message);
  }
}

async function checkPassport() {
  try {
    const res = await get('/api/graph/passport.js');
    const status = res.status;
    await drain(res);
    report('/api/graph/passport.js', status === 200, 'status ' + status);
  } catch (err) {
    report('/api/graph/passport.js', false, err.message);
  }
}

async function checkReschedule() {
  try {
    let status = 0;
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = await get('/api/reschedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: ORIGIN, 'Sec-Fetch-Site': 'same-origin' },
        body: '{}',
      });
      status = res.status;
      await drain(res);
      if (status !== 405) break;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    report('POST /api/reschedule', status === 400, 'status ' + status);
  } catch (err) {
    report('POST /api/reschedule', false, err.message);
  }
}

console.log('Smoke testing ' + BASE);
for (const path of ['/', '/pricing/', '/book/', '/privacy/', '/terms/']) await checkPage(path);
await checkKey();
await checkPassport();
await checkReschedule();
console.log(failed ? failed + ' check(s) failed' : 'All checks passed');
process.exit(failed ? 1 : 0);
