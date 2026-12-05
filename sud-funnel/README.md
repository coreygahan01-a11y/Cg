# SUD Research & Policy Funnel

Standalone project implementing the **X Monetization & SUD Launch Kit** for
@coreyEG589: one landing page routing visitors into the three revenue tracks.

| Track | Offer | Price |
| --- | --- | --- |
| 01 | SUD Research & Policy Digest (Substack/Beehiiv-style subscription) | Free / $15 mo or $150 yr / $99 mo or $990 yr team |
| 02 | B2B clinical writing & document analysis | $1,500 review · $2,500 teardown · $5,000/mo retainer |
| 03 | Digital toolkit | $49 checklist pack · $149 trial tracker |

## Structure

```
sud-funnel/
  web/      Vite + React landing page (host port 3000 in the sandbox)
  server/   Express API storing submissions as JSON (port 3001, internal)
```

The web dev server proxies `/api/*` to the API, so everything is one origin.

## API

| Method | Path | Body |
| --- | --- | --- |
| GET | `/api/health` | — |
| POST | `/api/subscribe` | `{ email, plan: free\|individual\|team }` |
| POST | `/api/inquiries` | `{ name, email, company, service, budget, details }` |
| POST | `/api/orders` | `{ name, email, product: checklist\|tracker }` |

Submissions are appended to `/data/funnel.json` inside the `funnel-data` volume.

## Deploying to Vercel

The repository root is the Vercel project (leave **Root Directory** at the
repository root — no dashboard build settings are needed, `vercel.json` carries
them):

| Setting | Value |
| --- | --- |
| Install command | `npm install` (installs `express` for the function) |
| Build command | `npm --prefix sud-funnel/web ci && npm --prefix sud-funnel/web run build` |
| Output directory | `sud-funnel/web/dist` |
| Function | `api/index.js` → `sud-funnel/server/app.js`, served under `/api/*` |

`api/index.js` re-exports the same Express app the compose stack runs, so the
API contract is identical in both places. The router answers under both `/api`
and the bare path, because Vercel's rewrite may hand the function either one.
Site and API share an origin, so there is no CORS configuration.

Deploy with `vercel` (CLI) or by connecting the repository in the Vercel
dashboard; both read `vercel.json`.

**Storage caveat:** serverless functions can only write to `/tmp`, which is
ephemeral and per-instance. On Vercel, `DATA_DIR` therefore defaults to
`/tmp/sud-funnel`, and submissions are lost between invocations. Connect a real
store (Postgres, Supabase, Upstash) in `sud-funnel/server/app.js` before sending
paid traffic there.

## Not wired up yet

- **Payments:** paid digest subscriptions and toolkit orders are captured as
  reservations and the UI promises a Stripe invoice within one business day.
  Swap the "reserve" step for a real checkout (Stripe Payment Links or Checkout)
  before sending paid traffic.
- **Email delivery:** nothing sends mail yet; reservations are stored, not emailed.
- **Persistent storage in production:** see the Vercel caveat above.
