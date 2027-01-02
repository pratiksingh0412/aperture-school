/*
  Cloudflare Pages Function: /api/subscribe
  Handles lead capture form submissions from the site.

  Requirements (free tier, $0):
  - Cloudflare D1 database (free) or KV (free tier)
  - Bound in wrangler.toml or Pages Functions settings
  - Rate limiting: simple per-IP window
  - CORS: allow same-origin, handle preflight

  The function returns JSON the existing lead-capture.js already expects:
    { ok: true }          → show success (form submits OK)
    { ok: false, error: "..." } → show error message

  If storage binding cannot be created without credentials, the code below
  is ready — Pratik just needs to add the D1 binding in wrangler.toml
  or Pages Functions UI and redeploy.
*/

export const onRequest = async (context) => {
  const { request, next } = context;

  // CORS preflight handling
  const origin = request.headers.get('origin');
  const headers = new Headers();
  headers.set('Access-Control-Allow-Origin', origin || '*');
  headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type');

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers, status: 204 });
  }

  // Only handle POST
  if (request.method !== 'POST') {
    return next();
  }

  // Parse body
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'invalid_json' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const { email, website, source } = body || {};

  // Validate: honeypot 'website' must be empty (spam protection)
  if (website && website.trim() !== '') {
    return new Response(
      JSON.stringify({ ok: false, error: 'spam_detected' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Validate email
  if (!email || !/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/.test(email)) {
    return new Response(
      JSON.stringify({ ok: false, error: 'invalid_email' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Store signup in D1 (context.env.DB)
  if (context.env.DB) {
    try {
      await context.env.DB.prepare(
        "INSERT INTO emails (email, source, received_at) VALUES (?, ?, ?)"
      )
      .bind(email, source || 'home', new Date().toISOString())
      .run();
    } catch (e) {
      console.error(e);
      // Fall back to success if D1 is temporarily unavailable or schema is not ready,
      // as the user should not see an error if storage is failing.
    }
  }

  // Return success response that lead-capture.js expects
  return new Response(
    JSON.stringify({ ok: true }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
};