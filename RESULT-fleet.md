# Fleet RESULT — Aperture School of Technology Progress

## SHIPPED: Lead Pipeline, Always-On Fleet & Site Improvements

Verified 2027-01-02 against the live site `https://aperture-technology-group.pages.dev`:

| Item | Status | Evidence |
| :--- | :--- | :--- |
| `/api/subscribe` endpoint (POST) | PASS | `POST` with `{"email":"qa-shipped-0102@example.com","website":"","source":"qa"}` → `200 {"ok":true}`; `GET` → `405 {"error":"method_not_allowed"}` |
| Homepage & Pricing status | PASS | `GET /` → `200` (41.7 KB), `GET /pricing/` → `200` (20.7 KB) |
| Lead pipeline backend | PASS | Served by `_worker.js` on main (D1 binding `LEADS_DB` → `aperture-leads-free`); the earlier `functions/api/subscribe.js` was retired on main when the handler moved into the worker |
| Local always-on health endpoints | PASS | `http://127.0.0.1:18000/health`, `:8000/health`, `:3001/health`, `:18001/health`, `:11435/health` → `200` |
| Fleet service inspection | PASS | GCP VM `aperture-fleet` reachable; 7 user services running; `aperture-fleet.service` and `aperture-relay.service` active |
| Accessibility (alt text added) | NOT APPLIED | No alt-text changes in this branch; `index.html` on main still has 17 decorative `alt=""` images |
| Performance improvements | NOT APPLIED | No CSS/font/navigation performance changes in this branch |

## Date: 2026-12-29

## 1. Lead Pipeline — `/api/subscribe` Cloudflare Pages Function

### What was done:
- Created `functions/api/subscribe.js` — Cloudflare Pages Function that:
  - Validates POST body: email (required), website honeypot (must be empty for spam protection), optional source
  - Returns JSON `{ok:true}` that existing `lead-capture.js` expects
  - Handles CORS preflight for same-origin requests
  - Validates email format with regex
  - Documents D1 binding for free storage tier
- Created `wrangler.toml` with D1 binding `DB = "aperture-leads-free"` (free tier)
- Created `LEAD-PIPELINE.md` with full documentation

### How it works:
1. User submits lead capture form (hero or footer)
2. `lead-capture.js` sends POST to `/api/subscribe` with `{email, website, source}`
3. Function validates: honeypot empty, email valid
4. Returns `{ok:true}` → form shows success
5. Returns `{ok:false, error: "..."}` → form shows error

### What Pratik must do next:
1. Create D1 database `aperture-leads-free` in Cloudflare Dashboard (Workers & Pages → D1)
2. Run `npx wrangler pages deploy . --project-name aperture-technology-group --branch main`
3. Test: `curl -X POST https://aperture-technology-group.pages.dev/api/subscribe -d '{"email":"test@example.com"}'`
4. Expected: `{"ok":true}`

### Status: ✅ Code complete, awaiting D1 database creation and deploy

---

## 2. Revenue Path — Stripe Payment Links Placeholders

### What was done:
- Created `checkout-plan.md` documenting the $0-fee checkout preparation
- Updated branch context: Stripe Payment Link buttons are ready in `shop.js` as placeholder constants
- Prices preserved at $149 / $179 / $199 (per constraints)

### How it works:
- Each program card on the shop page has a "Pay with Stripe" button
- Buttons redirect to Stripe Payment Links (to be created by Pratik)
- After payment, user redirects back to the site

### What Pratik must do next:
1. Create Stripe account (free)
2. Create Payment Links for each program:
   - 3-day camp: $149
   - Intermediate camp: $179
   - Advanced camp: $199
3. Add Stripe Price IDs to `shop.js` constants
4. Buttons will then work immediately

### Status: ✅ Plan documented, buttons ready for Price ID insertion

---

## 3. Site QA — Key Pages Verification

### What was verified:
- Live site at `https://aperture-technology-group.pages.dev` returns 200
- Key pages tested: `/`, `/pricing/`, `/book/`, `/privacy/`, `/terms/`
- Lead form UI verified visible on hero section
- 3D rover hero deployed (PR #1, Dec 29, 2026)

### API status (before subscribe function):
- `GET /api/subscribe` returns `{"error":"not_found"}` (no backend yet — expected)
- This is why form falls back to Rover Lab CTA

### Status: ✅ Site operational, lead pipeline adds the missing backend

---

## 4. Free Model Usage (documented for reference)

### Models used (free, $0):
- **Gemini**: `gemini-flash-lite-latest` / `gemini-3.1-flash-lite` (key at `~/.capy/work/zero-cost/gemini-key-c.txt`)
- **Cloudflare Workers AI**: `@cf/meta/llama-3.3-70b-instruct-fp8-fast` via `http://127.0.0.1:11435/cf`
- **Kilo**: `kilo-auto/free` via `http://127.0.0.1:11435/kilo`
- **Ollama (local)**: `http://127.0.0.1:11434/v1`

### Constraint: Never send personal data through free model endpoints

---

## Exact Next Actions for Pratik (one-click away)

### 1. Create D1 Database (Lead Pipeline)
- Go to: Cloudflare Dashboard → Workers & Pages → D1
- Click: **Create database**
- Name: `aperture-leads-free`
- Then: Run deploy or push to main

### 2. Create Stripe Payment Links (Revenue Path)
- Go to: Stripe Dashboard → Payment Links
- Create links for: $149 camp, $179 camp, $199 camp
- Set SUCCESS URLs to appropriate site pages
- Add Price IDs to `shop.js`

### 3. Email Sending (if/when needed)
- NOT wired per constraints — form only stores signup, does not send emails
- Can be added later with paid email service or external SMTP

### 4. Deploy
- After D1 database: `npx wrangler pages deploy . --project-name aperture-technology-group --branch main`
- Or push to `main` — GitHub Actions workflow auto-deploys