# Instant checkout on the Aperture graph — decision and build spec

Date: 2026-12-26. Status: decided, not yet built.

## Decision

**Option B — Stripe Checkout Sessions created by a Pages Function.** One generic
`POST /api/checkout` endpoint validates a sellable node id against the graph
catalog, prices it server-side, and creates a hosted Stripe Checkout Session.
The buyer pays on `checkout.stripe.com`. A webhook writes one row per session
into the existing D1 booking database. Parry confirms dates and grants access
manually, exactly as today — payment becomes instant; confirmation does not.

Rejected:

- **A — Payment Links per sellable node** is what coaching slots use today
  (`launch-settings.js` slots each carry a hand-made `buy.stripe.com` URL). It
  cannot be the long-term answer: every new sellable node requires creating a
  link in the Stripe Dashboard and pasting the URL into the repo, the catalog
  and the price live in two places (graph + Dashboard) and drift, links cannot
  express node + slot bundles, and a link stays payable after its slot has
  passed or been taken — the client-side validation in `book.js` cannot reach
  into Stripe. Option B deletes this entire manual step: adding a slot to
  `launch-settings.js` becomes the only input needed.
- **C — Stripe Embed** needs the same server-side session creation as B, so it
  is B plus a client SDK. It costs more for nothing here: Stripe.js from a CDN
  and `frame-src checkout.stripe.com` weaken the site's hardened CSP
  (`default-src 'none'`, `form-action 'none'`, no third-party script), and the
  embedded frame still hands SCA, Apple Pay and tax to Stripe. B gets all of
  that from a plain redirect navigation, which no CSP change can break.

Why B wins on each constraint in the brief:

- **No backend state.** The Function holds no sessions, no cache, no memory of
  a checkout. The catalog is read from the graph the site already serves, slot
  rules are read from the static `launch-settings.js` asset through the
  existing `ASSETS` binding, and Checkout Sessions live entirely inside
  Stripe. The only row persisted anywhere is one `orders` record per session,
  written idempotently by the webhook into the D1 database the site already
  binds. That row is not "backend state" in the sense the site avoids — it is
  the ledger that makes webhook retries safe and gives Parry a confirmation
  queue instead of an inbox search.
- **graph.json as catalog.** The sellable catalog is a block in the graph
  schema (`aperture.school/1`), so a node is sellable if and only if the graph
  says so, with the price living beside the curriculum. The Function refuses
  to price anything not in the catalog; the browser never sees an amount or a
  payment URL. This preserves the existing invariant ("the catalog never
  receives Stripe URLs") in a stronger form: the client submits a node id, not
  a destination.
- **SCA and taxes.** Hosted Checkout performs 3-D Secure / SCA challenges
  itself with no site code. `automatic_tax: enabled` plus
  `tax_behavior: inclusive` on every line item matches the existing
  `taxMode: "inclusive"` posture: quoted price is the final price, tax is
  computed and itemized by Stripe Tax on the hosted page. Requires Stripe Tax
  to be activated once in the Dashboard with the sales-tax registration.
- **Apple Pay.** On `checkout.stripe.com`, Apple Pay, Google Pay and Link are
  offered automatically — no domain registration, no JS. (If checkout ever
  moves onto the custom domain, register that domain for Apple Pay once in
  the Dashboard; nothing in this spec changes.)
- **Parry confirms dates manually.** Checkout never reserves a slot and never
  grants access. A successful payment writes
  `status = 'paid'`, `confirmed_at = NULL`. Parry confirms from the queue;
  only her confirmation (or a refund) completes fulfillment. This is exactly
  today's "Consent verified… This time is not reserved" posture, minus the
  email round-trip for the money.

## Architecture

```
browser                     Pages worker (_worker.js)              Stripe            D1
  |  POST /api/checkout        |                                     |                |
  |---------------------------->| validate node vs sellable catalog   |                |
  |                             | validate slot vs launch-settings    |                |
  |                             | 409 if a live paid order exists     |                |
  |                             |-- POST /v1/checkout/sessions ------>|                |
  |<----------------------------| {url}                               |                |
  |  location.href = url  -->   hosted page: SCA, Apple Pay, tax     |                |
  |<-- redirect /book/?paid&session=cs_...                           |                |
  |                                                                   |  webhook POST  |
  |-------------------------------------------------------------------|--------------->|
  |                             |<-- verify signature, upsert order --|   orders row   |
  |  GET /api/checkout/status?session=cs_...  -> {status}  (poll from success page)    |
  |                             |                                     |                |
  | Parry: POST /api/checkout/confirm {id}  (Bearer ADMIN_TOKEN)  -> confirmed_at set   |
```

There are no Stripe Price or Product objects: each session carries inline
`price_data`, so the Dashboard holds no catalog to drift. Sessions expire on
their own (`expires_at` = slot start minus the 24 h lead time for slot-bound
nodes, otherwise 24 h after creation).

### Files

All paths are inside the `aperture-school` Pages project
(`aperture-technology-group`).

| File | Change |
| --- | --- |
| `graph.json` | Add the `sellable` block to the `aperture.school/1` schema (definition below). Flows through the same generation path that today inlines `SCHOOL_SCHEMA` into `_worker.js`; `GRAPH_VERSION` bumps on every catalog change. |
| `checkout-lib.js` | New pure module, no Workers globals: `parseCheckoutRequest(body)`, `sellableFor(schema, nodeId)`, `slotFor(launch, slotId, now)` (reuses the calendar rules from `book.js` server-side), `sessionParams(sellable, slot, origin, now)`, `verifyStripeSignature(payload, header, secret, now)`, `orderRow(session)`. Everything unit-testable with `node:test`, no network. |
| `_worker.js` | Wire four routes to `checkout-lib.js`: `POST /api/checkout`, `GET /api/checkout/status`, `POST /api/webhooks/stripe`, `POST /api/checkout/confirm`. Reuse the existing `reply`/`fail` helpers, same-origin and size-limit gates verbatim. The Stripe call is a plain `fetch` to `https://api.stripe.com/v1/checkout/sessions` with form-encoded body — no SDK dependency. |
| `book.js` | Replace the final "open Payment Link" step with `POST /api/checkout` then `location.href = url`. `scheduled()` drops the `buy.stripe.com` URL check; slot entries lose their `url` field. Keep every existing calendar/overlap/duplicate rule — they now guard the server request too, via `slotFor`. |
| `launch-settings.js` | Slots keep `{id, start, minutes}` and lose `url`. `taxMode: "inclusive"` stays as the human-readable statement of `tax_behavior`. |
| `migrations/0001_orders.sql` | The `orders` table below, applied with `wrangler d1 execute`. |
| `test/checkout.test.ts` | Pure-function tests: request validation (unknown node, missing slot, past slot, oversized body), price lookup, session params (amount, metadata, expiry, success/cancel URLs), signature verification (valid, stale timestamp, tampered payload), order-row mapping including idempotent upsert semantics. |

### Endpoints

All under the existing advanced-mode worker, so they inherit the current
hardening: HTTPS-only, exact `Content-Type: application/json`, 4 KB body cap,
same-origin (`origin === url.origin` and `sec-fetch-site`) checks, structured
fail codes, no request logging.

**`POST /api/checkout`** — body is exactly `{"node": string, "slot"?: string}`.

1. `node` must be a key of `sellable` in the graph catalog, else `404 unknown_node`.
2. If `sellable.slot_required`, `slot` must be present, must exist in
   `launch-settings.js` (fetched once per request via `env.ASSETS.fetch('/launch-settings.js')`),
   must pass the same calendar window and 24 h lead-time rules `book.js`
   applies, and no other non-expired `paid` order may exist for that slot
   (one indexed `SELECT`; a paid-but-unconfirmed slot is taken) — else
   `409 slot_taken` / `422 invalid_slot`.
3. Create the session:

```
mode=payment
line_items[0][quantity]=1
line_items[0][price_data][currency]=usd
line_items[0][price_data][unit_amount]=<sellable.amount>          // minor units
line_items[0][price_data][product_data][name]=<sellable.title>
line_items[0][price_data][product_data][description]=<node id + slot start, if any>
line_items[0][price_data][tax_behavior]=inclusive
automatic_tax[enabled]=true
metadata[node]=<node id>
metadata[slot]=<slot id or empty>
metadata[graph_version]=<GRAPH_VERSION>
client_reference_id=<node id>
expires_at=<slot start - 24h, else now + 24h>
success_url=<origin>/book/?paid=1&session={CHECKOUT_SESSION_ID}
cancel_url=<origin>/book/?canceled=1
```

No `payment_method_types` (Stripe offers cards, Apple Pay, Google Pay, Link
automatically). No coupons, no shipping. Response `201 {"url": "https://checkout.stripe.com/c/pay/…"}`.

4. Rate limit like `/api/reschedule`: 12 sessions per minute, 120 per day,
   counted in D1 the same way; `429 {"error":"intake_busy"}` with `Retry-After`.

**`POST /api/webhooks/stripe`** — raw body, no same-origin gate (Stripe calls
it), but the path requires the signature. Verify `Stripe-Signature`
(`t` + `v1`) as HMAC-SHA256 over `"<t>.<body>"` with
`crypto.subtle.verify("HMAC")` (constant-time by construction), reject if
`t` differs from now by more than 5 minutes. Handle:

- `checkout.session.completed`, `checkout.session.async_payment_succeeded` →
  upsert `status='paid'`
- `checkout.session.expired`, `checkout.session.async_payment_failed` →
  upsert `status='expired'` (never overwrite an existing `paid`)

Always return `2xx` after verification so Stripe stops retrying; unexpected
event types are acknowledged and ignored. Idempotency: the insert uses the
`ON CONFLICT(id) DO NOTHING` pattern already proven in `reschedule_requests`,
then a single `UPDATE` of status.

**`GET /api/checkout/status?session=<cs_...>`** — same-origin, returns
`{"status": "pending"|"paid"|"expired"}` read from D1. The success page polls
this at most ~6 times over 30 s while the webhook lands, then shows the
standing copy: payment received, Parry confirms the date by email.

**`POST /api/checkout/confirm`** — `Authorization: Bearer ADMIN_TOKEN`, body
exactly `{"id": "<cs_...>"}`. Sets `confirmed_at = unixepoch()` when
`status='paid'`. This is Parry's one-click confirm instead of a D1 query;
without it she can equally run a `wrangler d1 execute` UPDATE.

### D1 table (in the existing `BOOKING_DB`)

```sql
CREATE TABLE IF NOT EXISTS orders (
  id            TEXT PRIMARY KEY,   -- Stripe checkout session id (cs_...)
  node          TEXT NOT NULL,      -- sellable node id from graph.json
  slot          TEXT,               -- launch-settings slot id, when slot_required
  graph_version TEXT NOT NULL,
  amount        INTEGER NOT NULL,   -- minor units charged
  currency      TEXT NOT NULL,
  status        TEXT NOT NULL,      -- pending | paid | expired
  received_at   INTEGER NOT NULL,   -- unixepoch() seconds
  confirmed_at  INTEGER             -- NULL until Parry confirms
);
CREATE INDEX IF NOT EXISTS orders_slot ON orders(slot, status);
```

No names, emails or card data are stored — Stripe holds contact data and the
worker never logs identifiers (existing posture).

### graph.json sellable schema

Extension to `aperture.school/1`. Keys are sellable node ids; values carry
everything checkout needs. Nothing here is a URL or a secret.

```json
"sellable": {
  "interview/story": {
    "title": "Project interview prep",
    "kind": "coaching",
    "amount": 25000,
    "currency": "usd",
    "minutes": 60,
    "slot_required": true,
    "tax_behavior": "inclusive",
    "active": true
  },
  "interview/mock": {
    "title": "Project prep and mock interview",
    "kind": "coaching",
    "amount": 30000,
    "currency": "usd",
    "minutes": 90,
    "slot_required": true,
    "tax_behavior": "inclusive",
    "active": true
  }
}
```

Field rules (enforced by a catalog validator in `checkout-lib.js` and by the
graph exporter):

- Key: `kind/slug`, slug matches the existing `^[a-z][a-z0-9-]*$` rule, and
  for `kind: "course"` the id must name an existing course node in the graph
  (a sellable course is a graph node; coaching offers and camps are catalog
  entries that hang off the graph, matching how `interviews.offers` already
  lives in the schema).
- `title` ≤ 100 chars, non-empty; becomes the Stripe line-item name.
- `amount`: integer minor units, 100..1,000,000 ($1–$10,000).
- `currency`: `"usd"` only for now.
- `minutes`: required for `coaching`, must be 60 or 90 (the two durations the
  calendar already accepts).
- `slot_required`: `true` for `coaching` and `camp`, `false` for `course`.
- `tax_behavior`: `"inclusive"` (the only supported value, matching
  `taxMode`).
- `active: false` hides a node from checkout without deleting history; the
  status endpoint keeps reporting paid orders either way.
- Adding a sellable is a one-line catalog change plus a version bump — that is
  the operational payoff over Option A.

### Secrets and bindings

| Name | Kind | Purpose |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | Pages secret (`wrangler pages secret put`) | Restricted key: `Checkout Sessions Write`, `Webhook Read` only. |
| `STRIPE_WEBHOOK_SECRET` | Pages secret | `whsec_…` for signature verification. |
| `ADMIN_TOKEN` | Pages secret | Bearer token for `/api/checkout/confirm`. |
| `GRAPH_DB`, `BOOKING_DB`, `ASSETS` | Existing bindings | Reused as-is; no new binding. |

Webhook endpoint to register in Stripe: `https://aperture-technology-group.pages.dev/api/webhooks/stripe`, events
`checkout.session.completed`, `checkout.session.async_payment_succeeded`,
`checkout.session.async_payment_failed`, `checkout.session.expired`.

### Verification and rollout

1. Pure-function tests (`node:test`, no runtime): request parsing, catalog
   lookup, session params, signature verify, order mapping. New tests fail
   without the change; `npm test` gates every step.
2. Local: `wrangler pages dev` with test keys, `stripe listen --forward-to`
   against the local webhook, one test-mode payment through the hosted page
   (card `4242…`, and one 3-DS test card to see SCA), confirm the D1 row and
   the status poll.
3. Cutover: deploy, create one real slot without a Payment Link, pay it in
   test mode end-to-end, then remove the `buy.stripe.com` URLs from
   `launch-settings.js`. Payment Links already published stay valid until
   their slots pass (they are just URLs), so there is no flag day.
4. Then: Phase 2 adds camp nodes to `sellable` and switches the camp request
   flow to checkout (same endpoint, `slot_required` with a date range);
   Phase 3 considers self-paced courses, where "confirmation" becomes access
   granting and deserves its own decision.

Tracked metric: `IMPROVEMENTS.md` gains a dated entry; the count of
hand-maintained Payment Links in `launch-settings.js` drops to 0 and must not
come back without a written justification.
