// Cloudflare Pages Function: /api/subscribe
//
// POST /api/subscribe            { email, website }  -> sends a double opt-in email
// GET  /api/subscribe?token=...                      -> confirms the address and sends the challenge
//
// Resend HTTPS API only (no SDK). Secrets live in Pages project settings:
//   RESEND_API_KEY      required. Resend API key (free tier: 3,000 emails/month).
//   SUBSCRIBE_SECRET    optional. HMAC key for confirmation tokens; falls back to RESEND_API_KEY.
//   RESEND_FROM         optional. Verified sender, e.g. "Aperture <hello@yourdomain>".
//   RESEND_REPLY_TO     optional. Defaults to aperturelearning@proton.me.
//   RESEND_AUDIENCE_ID  optional. Adds confirmed contacts to this Resend audience.
//   SITE_ORIGIN         optional. Public origin for links; defaults to the request origin.
//   RESEND_API_BASE     optional. Override for local tests (default https://api.resend.com).
//
// Never log an email address, token, IP or request body. Only fixed event names.

const LIMIT = 4096;
const EMAIL_MAX = 254;
const TOKEN_TTL = 60 * 60 * 24;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 10;
const buckets = new Map();

const EMAIL_RE = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'Strict-Transport-Security': 'max-age=31536000',
  'Content-Security-Policy': "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

const HTML_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'Strict-Transport-Security': 'max-age=31536000',
  'Content-Security-Policy': "default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

function reply(status, value, headers = {}) {
  return new Response(JSON.stringify(value), { status, headers: { ...JSON_HEADERS, ...headers } });
}

function fail(status, error, headers = {}) {
  if (status === 503 || status === 403 || status === 413 || status === 429) {
    console.warn(JSON.stringify({
      event: 'subscribe',
      status,
      outcome: status === 503 ? 'unavailable' : status === 403 ? 'denied' : status === 413 ? 'oversize' : 'rate_limited',
    }));
  }
  return reply(status, { ok: false, error }, headers);
}

const unavailable = () => fail(503, 'email_unavailable');

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function normalizeEmail(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim();
  if (email.length < 6 || email.length > EMAIL_MAX) return null;
  if (/[\r\n\0]/.test(email)) return null;
  const at = email.lastIndexOf('@');
  if (at < 1 || at > 64) return null;
  if (!EMAIL_RE.test(email)) return null;
  return email;
}

function siteOrigin(env, url) {
  const configured = typeof env?.SITE_ORIGIN === 'string' ? env.SITE_ORIGIN.trim().replace(/\/+$/, '') : '';
  return configured || url.origin;
}

function rateLimited(request) {
  const ip = request.headers.get('cf-connecting-ip')
    || (request.headers.get('x-forwarded-for') || '').split(',')[0].trim()
    || 'local';
  const now = Date.now();
  const list = (buckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (list.length >= RATE_MAX) {
    buckets.set(ip, list);
    return true;
  }
  list.push(now);
  buckets.set(ip, list);
  if (buckets.size > 1000) {
    for (const [key, times] of buckets) {
      if (!times.some((t) => now - t < RATE_WINDOW_MS)) buckets.delete(key);
    }
  }
  return false;
}

async function readBody(request) {
  const type = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const isJson = type === 'application/json';
  const isForm = type === 'application/x-www-form-urlencoded';
  if (!isJson && !isForm) return { error: fail(415, 'json_required') };
  const length = request.headers.get('content-length');
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > LIMIT)) return { error: fail(413, 'too_large') };
  if (!request.body) return { error: fail(400, 'invalid_request') };
  const reader = request.body.getReader();
  const buffer = new Uint8Array(LIMIT);
  let offset = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (offset + value.byteLength > LIMIT) {
        reader.cancel().catch(() => {});
        return { error: fail(413, 'too_large') };
      }
      buffer.set(value, offset);
      offset += value.byteLength;
    }
    const raw = new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, offset));
    if (isForm) {
      const params = new URLSearchParams(raw);
      return { form: true, email: params.get('email'), website: params.get('website'), source: params.get('source') };
    }
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { error: fail(400, 'invalid_request') };
    return { form: false, email: data.email, website: data.website, source: data.source };
  } catch {
    return { error: fail(400, 'invalid_request') };
  } finally {
    reader.releaseLock();
  }
}

const encoder = new TextEncoder();

function b64url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
  try {
    const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

async function sign(secret, text) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(text)));
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function createToken(email, secret, now = Math.floor(Date.now() / 1000)) {
  const payload = `${b64url(encoder.encode(email))}.${now + TOKEN_TTL}`;
  const signature = b64url(await sign(secret, payload));
  return `${payload}.${signature}`;
}

async function verifyToken(token, secret, now = Math.floor(Date.now() / 1000)) {
  if (typeof token !== 'string' || token.length > 1024) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [emailPart, expPart, sigPart] = parts;
  if (!/^\d{1,12}$/.test(expPart)) return null;
  const exp = Number(expPart);
  if (!Number.isSafeInteger(exp) || exp <= now || exp > now + TOKEN_TTL + 300) return null;
  const payload = `${emailPart}.${expPart}`;
  const expected = await sign(secret, payload);
  const actual = b64urlDecode(sigPart);
  if (!actual || !safeEqual(expected, actual)) return null;
  const bytes = b64urlDecode(emailPart);
  if (!bytes) return null;
  try {
    return normalizeEmail(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return null;
  }
}

async function resend(env, path, payload) {
  const base = String(env.RESEND_API_BASE || 'https://api.resend.com').replace(/\/+$/, '');
  try {
    const res = await fetch(base + path, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      console.warn(JSON.stringify({ event: 'subscribe', status: res.status, outcome: 'resend_failed' }));
      return false;
    }
    return true;
  } catch {
    console.warn(JSON.stringify({ event: 'subscribe', status: 0, outcome: 'resend_unreachable' }));
    return false;
  }
}

function sender(env) {
  return env.RESEND_FROM || 'Aperture School of Technology <onboarding@resend.dev>';
}

function replyTo(env) {
  return env.RESEND_REPLY_TO || 'aperturelearning@proton.me';
}

function emailShell(origin, heading, bodyHtml) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(heading)}</title></head>
<body style="margin:0;padding:24px;background:#eef1f1;color:#121b1a;font:16px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #d6d1bd;border-radius:18px;padding:30px">
<p style="margin:0 0 6px;color:#183b2e;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">Aperture School of Technology</p>
<h1 style="margin:0 0 14px;color:#183b2e;font-size:28px;line-height:1.12;letter-spacing:-.02em">${escapeHtml(heading)}</h1>
${bodyHtml}
<p style="margin:22px 0 0;padding-top:16px;border-top:1px solid #e3e0d2;color:#5a6a63;font-size:13px">Aperture School of Technology · <a href="${escapeHtml(origin)}/privacy" style="color:#0b5c45">Privacy and service terms</a></p>
</div></body></html>`;
}

async function sendConfirmation(env, email, confirmUrl, origin) {
  const safeUrl = escapeHtml(confirmUrl);
  const html = emailShell(origin, 'Confirm your email to get the free project challenge', `
<p style="margin:0 0 14px">One click and the free project challenge is on its way. This link works for 24 hours.</p>
<p style="margin:0 0 20px"><a href="${safeUrl}" style="display:inline-block;padding:13px 22px;border-radius:999px;background:#183b2e;color:#ffffff;font-weight:700;text-decoration:none">Confirm my email →</a></p>
<p style="margin:0 0 14px;color:#4a5a53;font-size:14px">If the button does not work, paste this link into your browser:<br><a href="${safeUrl}" style="color:#0b5c45;word-break:break-all">${safeUrl}</a></p>
<p style="margin:0;color:#4a5a53;font-size:14px">You are receiving this because someone entered this address on the Aperture site. If that was not you, ignore this email and nothing else happens.</p>`);
  const text = [
    'Confirm your email to get the free project challenge from Aperture School of Technology.',
    '',
    'Open this link within 24 hours:',
    confirmUrl,
    '',
    'If you did not request this, ignore this email and nothing else happens.',
    `Privacy: ${origin}/privacy`,
  ].join('\n');
  return resend(env, '/emails', {
    from: sender(env),
    to: [email],
    reply_to: replyTo(env),
    subject: 'Confirm your email — get the free project challenge',
    html,
    text,
  });
}

async function sendChallenge(env, email, origin) {
  const rover = `${origin}/rover-lab`;
  const guides = `${origin}/guides`;
  const html = emailShell(origin, 'Your free project challenge: The Rover’s Second Turn', `
<p style="margin:0 0 14px">Here is your challenge. It takes about 45 minutes and works in any browser — no kit needed.</p>
<ol style="margin:0 0 18px;padding-left:20px">
<li style="margin-bottom:10px"><strong>Map the route.</strong> Draw the start, both turns and the delivery zone. Save one first run.</li>
<li style="margin-bottom:10px"><strong>Test one change.</strong> Move the second turn two ticks earlier. Record where ten deliveries land.</li>
<li style="margin-bottom:10px"><strong>Show the evidence.</strong> Demo the route and explain what you would change after the next miss.</li>
</ol>
<p style="margin:0 0 20px"><a href="${escapeHtml(rover)}" style="display:inline-block;padding:13px 22px;border-radius:999px;background:#183b2e;color:#ffffff;font-weight:700;text-decoration:none">Open the rover simulator →</a></p>
<p style="margin:0 0 14px">Want a different project? <a href="${escapeHtml(guides)}" style="color:#0b5c45">Browse all 35 projects</a>.</p>
<p style="margin:0;color:#4a5a53;font-size:14px">You confirmed this address on the Aperture site. To stop receiving these emails, reply with “unsubscribe”.</p>`);
  const text = [
    'Your free project challenge: The Rover’s Second Turn',
    '',
    '1. Map the route. Draw the start, both turns and the delivery zone. Save one first run.',
    '2. Test one change. Move the second turn two ticks earlier. Record where ten deliveries land.',
    '3. Show the evidence. Demo the route and explain what you would change after the next miss.',
    '',
    `Open the rover simulator: ${rover}`,
    `Browse all 35 projects: ${guides}`,
    '',
    'You confirmed this address on the Aperture site. To stop receiving these emails, reply with "unsubscribe".',
    `Privacy: ${origin}/privacy`,
  ].join('\n');
  return resend(env, '/emails', {
    from: sender(env),
    to: [email],
    reply_to: replyTo(env),
    subject: 'Your free project challenge: The Rover’s Second Turn',
    html,
    text,
    headers: { 'List-Unsubscribe': `<mailto:${replyTo(env)}?subject=unsubscribe>` },
  });
}

async function addContact(env, email) {
  const audience = typeof env.RESEND_AUDIENCE_ID === 'string' ? env.RESEND_AUDIENCE_ID.trim() : '';
  if (!audience) return;
  const ok = await resend(env, `/audiences/${encodeURIComponent(audience)}/contacts`, { email, unsubscribed: false });
  if (!ok) console.warn(JSON.stringify({ event: 'subscribe', status: 0, outcome: 'audience_failed' }));
}

function redirectTo(url, path) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: new URL(path, url).toString(),
      'Cache-Control': 'private, no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function htmlPage(status, title, heading, body) {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>${escapeHtml(title)} · Aperture School of Technology</title><link rel="stylesheet" href="/lead-capture.css"></head>
<body class="lc-confirm"><main class="lc-confirm-card"><span class="lc-confirm-mark" data-state="${status === 200 ? 'success' : 'error'}" aria-hidden="true">${status === 200 ? '✓' : '!'}</span><h1>${escapeHtml(heading)}</h1>${body}<p><a href="/">Back to Aperture →</a></p></main></body></html>`;
  return new Response(html, { status, headers: HTML_HEADERS });
}

async function subscribe(request, env, url) {
  const origin = request.headers.get('origin');
  const site = request.headers.get('sec-fetch-site');
  if ((origin !== null && origin !== url.origin) || (site && site !== 'same-origin' && site !== 'none')) {
    return fail(403, 'same_origin_required');
  }
  if (url.search || url.hash) return fail(400, 'invalid_request');
  const secret = env.SUBSCRIBE_SECRET || env.RESEND_API_KEY;
  if (!env.RESEND_API_KEY || !secret) return unavailable();

  const body = await readBody(request);
  if (body.error) return body.error;

  // Honeypot: a filled "website" field is a bot. Pretend success and send nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return body.form ? redirectTo(url, '/?subscribe=pending#lead-capture') : reply(200, { ok: true, status: 'pending' });
  }

  const email = normalizeEmail(body.email);
  if (!email) {
    return body.form ? redirectTo(url, '/?subscribe=error#lead-capture') : fail(400, 'invalid_email');
  }
  if (rateLimited(request)) {
    return body.form ? redirectTo(url, '/?subscribe=error#lead-capture') : fail(429, 'rate_limited', { 'Retry-After': '600' });
  }

  const token = await createToken(email, secret);
  const confirmUrl = `${siteOrigin(env, url)}/api/subscribe?token=${encodeURIComponent(token)}`;
  const sent = await sendConfirmation(env, email, confirmUrl, siteOrigin(env, url));
  if (!sent) {
    return body.form ? redirectTo(url, '/?subscribe=error#lead-capture') : unavailable();
  }
  return body.form ? redirectTo(url, '/?subscribe=pending#lead-capture') : reply(200, { ok: true, status: 'pending' });
}

async function confirm(request, env, url) {
  const keys = [...url.searchParams.keys()];
  const token = url.searchParams.get('token');
  if (!token || keys.some((key) => key !== 'token')) {
    return htmlPage(400, 'Invalid link', 'This link is missing a token', '<p>Open the confirmation link from your email, or request a new one on the home page.</p>');
  }
  const secret = env.SUBSCRIBE_SECRET || env.RESEND_API_KEY;
  if (!env.RESEND_API_KEY || !secret) {
    return htmlPage(503, 'Temporarily unavailable', 'Email is temporarily unavailable', '<p>Please try the link again in a minute.</p>');
  }
  const email = await verifyToken(token, secret);
  if (!email) {
    return htmlPage(400, 'Link expired', 'This link is invalid or expired', '<p>Confirmation links last 24 hours. Enter your email on the home page to get a new one.</p>');
  }
  const origin = siteOrigin(env, url);
  const sent = await sendChallenge(env, email, origin);
  if (!sent) {
    return htmlPage(503, 'Temporarily unavailable', 'We could not send the challenge', '<p>Your email is confirmed, but the challenge email did not go out. Please open this link again in a minute.</p>');
  }
  await addContact(env, email);
  return htmlPage(200, 'Confirmed', 'You’re confirmed — check your inbox', '<p>We just sent the free project challenge to your email. It includes the rover route, the three steps and a link to the simulator.</p><p>Didn’t get it? Check spam, or wait a minute and open the confirmation link again.</p>');
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  try {
    if (request.method === 'POST') return await subscribe(request, env, url);
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (url.searchParams.has('token')) return await confirm(request, env, url);
      return reply(400, { ok: false, error: 'missing_token' });
    }
    return reply(405, { ok: false, error: 'method_not_allowed' }, { Allow: 'GET, POST' });
  } catch {
    return unavailable();
  }
}
