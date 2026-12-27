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

## Hero A/B test (`ab.js`)

The homepage enroll hero (`#enroll .en-story h2`) runs a three-way headline
test with zero external services: no network calls, no cookies, no
third-party scripts. Assignment and events live in `localStorage` on the
visitor's browser.

### Variants

| Variant   | Hero headline |
| --------- | ------------- |
| `current` | Build it. Test it. Show how it works. |
| `outcome` | Your child ships a working project in 3 days. |
| `proof`   | Live camps from $149 — taught by a former coding-school director. |

### Assignment

1. On first visit `ab.js` creates a visitor id with `crypto.randomUUID()` and
   stores it in `localStorage` under `aperture_ab_id_v1`.
2. The id is hashed with FNV-1a (32-bit) and `hash % 3` picks the variant
   (`current`, `outcome`, or `proof`). UUIDs are uniform, so the split is
   ~33% per variant.
3. The chosen variant is stored under `aperture_ab_variant_v1` and reused on
   every later visit, so a visitor always sees the same headline across
   reloads and return visits.
4. The active variant is exposed as `window.__apertureVariant` (and
   `window.__apertureAB.variant`); `<html data-ab-variant="…">` and
   `#enroll[data-ab-variant="…"]` are set for styling and QA.
5. If `localStorage` is unavailable (private mode, blocked storage) the test
   still runs for the page view, but the assignment cannot persist.

### Events

`ab.js` appends JSON events to `localStorage` under `aperture_ab_events_v1`
(capped at the most recent 500 events). Each event also fires a `document`
`CustomEvent('aperture:ab', { detail })` and is logged with
`console.info('[aperture-ab]', event)`.

| `type`      | When | Extra fields |
| ----------- | ---- | ------------ |
| `assign`    | Every homepage load | `new` (`true` on the visitor's first assignment) |
| `cta_click` | Click on a hero CTA (`[data-ab-cta]`) | `cta` (`choose-camp` or `see-projects`), `href` |

Every event carries `type`, `variant`, `id` (visitor UUID), `ts` (epoch ms)
and `path`.

### Aggregating results

All aggregation is client-side and zero-service. In the browser console on
the homepage:

```js
window.__apertureAB.report()
```

returns:

```js
{
  variant: "outcome",          // this visitor's variant
  id: "…",                     // this visitor's UUID
  events: 3,                   // events stored in this browser
  variants: {
    current: { impressions: 1, visitors: 1, clicks: 0, ctr: 0, ctas: {} },
    outcome: { impressions: 1, visitors: 1, clicks: 1, ctr: 1, ctas: { "choose-camp": 1 } },
    proof:   { impressions: 0, visitors: 0, clicks: 0, ctr: 0, ctas: {} }
  }
}
```

- `impressions` — `assign` events (one per homepage load).
- `visitors` — unique visitor ids with an `assign` event.
- `clicks` — `cta_click` events; `ctas` splits them by CTA label.
- `ctr` — `clicks / impressions` (per page view). For unique-visitor CTR use
  `clicks / visitors`.

To pool results across many visitors without a backend, collect the raw
events from each browser (for example a support snippet that copies
`localStorage.getItem('aperture_ab_events_v1')`) and merge the JSON arrays
before counting. Because events are append-only and carry `variant`, `id`,
`type` and `ts`, the same counts can be recomputed in a spreadsheet or
script:

```js
const events = JSON.parse(localStorage.getItem('aperture_ab_events_v1') || '[]');
const byVariant = {};
for (const e of events) {
  const row = (byVariant[e.variant] ||= { impressions: 0, clicks: 0 });
  if (e.type === 'assign') row.impressions++;
  if (e.type === 'cta_click') row.clicks++;
}
for (const [variant, row] of Object.entries(byVariant)) {
  console.log(variant, row.impressions, row.clicks, (row.clicks / row.impressions).toFixed(3));
}
```

To reset a browser's assignment during QA:

```js
localStorage.removeItem('aperture_ab_id_v1');
localStorage.removeItem('aperture_ab_variant_v1');
localStorage.removeItem('aperture_ab_events_v1');
location.reload();
```

### Wiring

`index.html` marks the hero headline with `data-ab-headline`, the two hero
CTAs with `data-ab-cta="choose-camp"` and `data-ab-cta="see-projects"`, and
loads `/ab.js?v=1` right after the hero markup (synchronous, so the headline
swaps before first paint).
