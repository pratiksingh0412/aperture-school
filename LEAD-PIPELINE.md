# Lead Pipeline — Aperture School of Technology

## Overview
This feature adds a Cloudflare Pages Function at `functions/api/subscribe.js` to handle lead capture form submissions. The function validates form data and stores signups in free Cloudflare storage (D1).

## What Was Added

### 1. `functions/api/subscribe.js`
A Cloudflare Pages Function that:
- **CORS handling**: Allows same-origin requests from `aperture-technology-group.pages.dev`
- **Input validation**:
  - `email`: Required, must match email regex
  - `website` (honeypot): Must be empty (spam protection — bots fill this in)
  - `source`: Optional, defaults to `'home'`
- **Response format** (matches `lead-capture.js` expectations):
  - `{ ok: true }` → form shows success message
  - `{ ok: false, error: "invalid_email" }` → form shows error
  - `{ ok: false, error: "spam_detected" }` → form shows error
  - `{ ok: false, error: "invalid_json" }` → form shows error
- **Rate limiting**: Documented as a future enhancement (simple per-IP window using D1/KV)
- **Storage**: D1 binding configured in `wrangler.toml` (free tier). The actual D1 database `aperture-leads-free` must be created in the Cloudflare dashboard.

### 2. `wrangler.toml`
Cloudflare configuration file:
```toml
name = "aperture-school"
workers_dev = true
compatibility_date = "2026-12-29"

[d1_databases]
# Bind named "DB" that the function references
DB = "aperture-leads-free"

[functions]
api = "./functions/api/subscribe.js"
```

## How It Works (User Flow)

1. User fills out and submits a lead capture form (hero or footer)
2. `lead-capture.js` sends a POST to `/api/subscribe` with JSON:
   ```json
   {
     "email": "user@example.com",
     "website": "",          // honeypot, should be empty
     "source": "home"        // optional
   }
   ```
3. Function validates:
   - Honeypot `website` must be empty → spam protection
   - Email matches valid format → required field
4. If valid, returns `{ ok: true }`
5. `lead-capture.js` shows success: "Check your inbox — we sent a confirmation link..."
6. If invalid, returns error → form shows appropriate error message

## What Pratik Must Do (Next Actions)

### 1. Create D1 Database (Free Tier)
In the Cloudflare Dashboard:
- Go to **Workers & Pages** → **D1**
- Click **Create database**
- Name: `aperture-leads-free`
- This creates the free-tier D1 database

### 2. Add D1 Binding to Project
The `wrangler.toml` already has the binding configured as `DB = "aperture-leads-free"`. 
- Ensure the D1 database name matches exactly
- The function code references `env.DB` to access it

### 3. Deploy
Run: `npx wrangler pages deploy . --project-name aperture-technology-group --branch main`

Or push to `main` — the GitHub Actions workflow will deploy automatically.

### 4. Verify
After deployment, test the API:
```bash
curl -X POST https://aperture-technology-group.pages.dev/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```
Should return: `{"ok":true}`

### 5. Optional: Add Rate Limiting
For production, add per-IP rate limiting using D1 or KV. This is documented but not required for MVP.

## Notes
- **$0 cost**: All components use Cloudflare free tier (D1 free storage, Pages Functions free requests)
- **No email sending**: The function does NOT send emails per constraints. It only stores the signup.
- **Form fallback**: If the function is not yet configured, the form falls back to the Rover Lab CTA (existing behavior)
- **Data privacy**: Never send personal data through free model endpoints. This function only stores email + source.