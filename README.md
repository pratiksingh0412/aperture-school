# aperture-school

Aperture School of Technology — Build. Test. Defend. Official site.

Static site (HTML, CSS, JS, media) built for Cloudflare Pages.

## Layout

- `<route>/index.html` — one folder per page (`pricing/`, `book/`, `camps/`, `privacy/`, `guides/`, …).
- Root `*.js` / `*.css` — shared bundles (`aperture-app.js`, `enroll.js`, `book.js`, `reschedule.js`, `launch-settings.js`, …).
- `api/` — static endpoints served as files (`api/graph/passport.js`, `api/reschedule-key/`).
- `_headers`, `_redirects` — Cloudflare Pages configuration.
- `scripts/` — maintenance scripts (`build-search.mjs`, `inject-head.mjs`, `smoke-test.mjs`).
- `launch-settings.js` — runtime configuration: booking host, Stripe payment links per coaching slot, camp checkout settings.

## Security headers

`_headers` sets HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and a site-wide `Content-Security-Policy` (self plus the Cloudflare Web Analytics beacon at `static.cloudflareinsights.com` / `cloudflareinsights.com`). Pages that also carry a `<meta http-equiv="Content-Security-Policy">` intersect with the header policy, so any meta CSP must allow the beacon too or analytics stays blocked on that page.

## Deploy & smoke test

Cloudflare Pages, project `aperture-technology-group` (live at https://aperture-technology-group.pages.dev).

```sh
npx wrangler pages deploy . --project-name aperture-technology-group
```

Requires `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the environment. The GitHub Action in `.github/workflows/deploy.yml` deploys on push to `main` using those repository secrets, then runs the smoke test.

After deploying, verify the live site with Node 18+ (global `fetch`):

```sh
node scripts/smoke-test.mjs
node scripts/smoke-test.mjs https://aperture-technology-group.pages.dev
```

Checks `/`, `/pricing/`, `/book/`, `/privacy/`, `/terms/`, `/api/reschedule-key` (JSON includes `keyId`), `/api/graph/passport.js`, and that `POST /api/reschedule` with `{}` returns 400. Prints PASS/FAIL per check and exits 1 on any failure.

## Server-side endpoints

The request form posts to `/api/reschedule`, and `/api/graph` reads the curriculum graph. Those are Cloudflare Pages Functions backed by D1 bindings on the Pages project; they are not part of this static tree.
