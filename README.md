# aperture-school

Aperture School of Technology — Build. Test. Defend. Official site.

Static site (HTML, CSS, JS, media) built for Cloudflare Pages.

## Layout

- `<route>/index.html` — one folder per page (`pricing/`, `book/`, `camps/`, `privacy/`, `guides/`, …).
- Root `*.js` / `*.css` — shared bundles (`aperture-app.js`, `enroll.js`, `book.js`, `reschedule.js`, `launch-settings.js`, …).
- `api/` — static endpoints served as files (`api/graph/passport.js`, `api/reschedule-key/`).
- `_headers`, `_redirects` — Cloudflare Pages configuration.
- `scripts/` — maintenance scripts (`build-search.mjs`, `inject-head.mjs`).
- `launch-settings.js` — runtime configuration: booking host, Stripe payment links per coaching slot, camp checkout settings.

## Deploy

Cloudflare Pages, project `aperture-technology-group` (live at https://aperture-technology-group.pages.dev).

```sh
npx wrangler pages deploy . --project-name aperture-technology-group
```

Requires `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the environment.

## Server-side endpoints

The request form posts to `/api/reschedule`, and `/api/graph` reads the curriculum graph. Those are Cloudflare Pages Functions backed by D1 bindings on the Pages project; they are not part of this static tree.
