# Lead capture — "Get the free project challenge"

Double opt-in email capture for the Aperture home page. A visitor enters an email,
Resend sends a confirmation link, and clicking the link sends the free project
challenge email.

## Files

| File | Purpose |
| --- | --- |
| `functions/api/subscribe.js` | Cloudflare Pages Function for `POST /api/subscribe` (subscribe) and `GET /api/subscribe?token=...` (confirm). |
| `lead-capture.css` | Component styles (hero band, footer card, confirmation page). |
| `lead-capture.js` | Form submit, success/error states, honeypot, no-JS fallback. |
| `index.html` | Component markup after the hero (`#enroll`) and in the footer (`.pl-foot`), plus CSS/JS links. |
| `scripts/test-subscribe.sh` | Curl checks for the endpoint and assets. |
| `scripts/build-sites.mjs` | Skips `functions/` when staging `dist/` for Freebuff Sites. |

## Pages secrets and variables

Set these in the Cloudflare Pages project (`aperture-technology-group`) under
**Settings → Variables and Secrets**, or with `wrangler pages secret put`:

```sh
npx wrangler pages secret put RESEND_API_KEY --project-name aperture-technology-group
```

| Name | Required | Notes |
| --- | --- | --- |
| `RESEND_API_KEY` | yes | Resend API key (free tier: 3,000 emails/month, 100/day). |
| `SUBSCRIBE_SECRET` | no | HMAC key for confirmation tokens. Falls back to `RESEND_API_KEY`. |
| `RESEND_FROM` | no | Verified sender, e.g. `Aperture <hello@yourdomain>`. Defaults to `Aperture School of Technology <onboarding@resend.dev>` (Resend test sender, delivers to the account owner only). |
| `RESEND_REPLY_TO` | no | Defaults to `aperturelearning@proton.me`. |
| `RESEND_AUDIENCE_ID` | no | Adds confirmed contacts to this Resend audience. |
| `SITE_ORIGIN` | no | Public origin for email links. Defaults to the request origin. |
| `RESEND_API_BASE` | no | Override for local tests. Defaults to `https://api.resend.com`. |

Never commit a key. The endpoint fails closed with `503 email_unavailable` when
`RESEND_API_KEY` is missing.

## Local verification

```sh
# 1. Start a mock Resend (or point RESEND_API_BASE at a local stub)
node ~/.capy/work/p3-lead-capture/mock-resend.mjs

# 2. Run the Pages project with local bindings
npx wrangler pages dev . --ip 127.0.0.1 --port 8788 \
  --binding RESEND_API_KEY=re_test_local \
  --binding RESEND_API_BASE=http://127.0.0.1:8799 \
  --binding SUBSCRIBE_SECRET=local_test_secret \
  --binding SITE_ORIGIN=http://127.0.0.1:8788

# 3. Run the curl checks
RESEND_LOG=~/.capy/work/p3-lead-capture/resend-log.jsonl \
  scripts/test-subscribe.sh http://127.0.0.1:8788
```

## Curl examples

```sh
# Subscribe (double opt-in step 1)
curl -sS -X POST http://127.0.0.1:8788/api/subscribe \
  -H 'Content-Type: application/json' -H 'Origin: http://127.0.0.1:8788' \
  -d '{"email":"parent@example.com","website":""}'
# -> {"ok":true,"status":"pending"}

# Confirm (double opt-in step 2) — token from the confirmation email
curl -sS 'http://127.0.0.1:8788/api/subscribe?token=<token>'
# -> 200 HTML "You're confirmed — check your inbox"

# Guards
curl -sS -X POST http://127.0.0.1:8788/api/subscribe \
  -H 'Content-Type: application/json' -d '{"email":"not-an-email"}'          # 400 invalid_email
curl -sS -X POST http://127.0.0.1:8788/api/subscribe \
  -H 'Content-Type: application/json' -d '{"email":"a@b.co","website":"x"}'  # 200 pending, no email sent
curl -sS -X PUT http://127.0.0.1:8788/api/subscribe                          # 405 method_not_allowed
```

## Deployment note

This folder uses Cloudflare Pages Functions (`functions/api/subscribe.js` →
`/api/subscribe`), which is what `wrangler pages dev` runs. If the same code is
deployed from the `aperture-school` GitHub repo, that repo has an advanced-mode
`_worker.js`, and Cloudflare Pages ignores `functions/` whenever `_worker.js`
exists. In that case route `/api/subscribe` from `_worker.js` (or deploy this
folder directly). The Freebuff Sites worker (`sites-worker.js` + `dist/`) also
does not run Pages Functions; it needs the same route wired if that origin is
used for production.

## Behaviour

- **Honeypot:** a hidden `website` field. If filled, the endpoint returns
  `200 pending` and sends nothing.
- **Consent + privacy:** the form shows a consent line and a privacy line linking
  to `/privacy`.
- **Double opt-in:** `POST /api/subscribe` sends a confirmation email with a
  signed, 24-hour token. `GET /api/subscribe?token=...` verifies the token, sends
  the challenge email and shows a confirmation page.
- **States:** success ("Check your inbox — we sent a confirmation link…") and
  inline errors for invalid email, rate limit, unavailable email and network
  failures. The form also falls back to a native POST and redirects back with
  `?subscribe=pending|error`.
- **Guards:** JSON or form-encoded only, 4 KB body cap, same-origin check,
  best-effort per-IP rate limit (10 requests / 10 minutes), no PII logging.
- **Resend:** `POST /emails` for both emails; optional audience contact on
  confirmation; `List-Unsubscribe` header on the challenge email.
