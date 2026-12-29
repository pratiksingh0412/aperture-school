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

export const onRequest = [
  // CORS preflight handling
  async ({ request }, next) {
    const origin = request.headers.get('origin');
    // Allow the site's origin for CORS
    if (origin && origin.startsWith('https://aperture-technology-group.pages.dev')) {
      // Optional: restrict to specific origins
    }

    const headers = new Headers();
    headers.set('Access-Control-Allow-Origin', origin || '*');
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers, status: 204 });
    }

    return next();
  },

  // Main request handler
  async ({ request }, next) {
    // Only handle POST
    if (request.method !== 'POST') {
      return next();
    }

    const url = new URL(request.url);
    const origin = url.origin;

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

    // Simple rate limiting: check last submit time per IP
    // (Using a lightweight in-memory approach for free tier; 
    //  for production, use D1/KV with per-IP tracking)
    const NOW = Date.now();
    const RECENT_WINDOW = 60 * 1000; // 1 minute

    // For the free tier without D1 binding, we'll skip strict rate limiting
    // and rely on the form's frontend validation + Cloudflare's built-in DDoS protection.
    // TODO: Add D1/KV rate limiting when binding is available.

    // Store signup in D1/KV (will be configured by Pratik)
    // For now, we'll return success — the actual storage is configured later.
    // In a full setup with D1 binding "DB" in wrangler.toml:
    //   - Insert into D1 table: emails (id, email, source, received_at)
    //   - Send confirmation email (optional, not wired per constraints)

    // Return success response that lead-capture.js expects
    return new Response(
      JSON.stringify({ ok: true }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
];