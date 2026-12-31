# SUD Research & Policy Funnel

Standalone project implementing the **X Monetization & SUD Launch Kit** for
@coreyEG589: one landing page routing visitors into the three revenue tracks.

| Track | Offer | Price |
| --- | --- | --- |
| 01 | SUD Research & Policy Digest (Substack/Beehiiv-style subscription) | Free / $15 mo or $150 yr / $99 mo or $990 yr team |
| 02 | B2B clinical writing & document analysis | $1,500 review · $2,500 teardown · $5,000/mo retainer |
| 03 | Digital toolkit waitlist | $49 checklist pack · $149 trial tracker |

## Structure

```
sud-funnel/
  web/           Vite + React landing page (host port 3000 in the sandbox)
  server/        Express API (port 3001, internal)
  migrations/    Supabase SQL for durable lead tables
```

The web dev server proxies `/api/*` to the API, so everything is one origin.

## API

| Method | Path | Body |
| --- | --- | --- |
| GET | `/api/health` | — |
| POST | `/api/subscribe` | `{ email, plan: free\|individual\|team, hp_leave_blank? }` |
| POST | `/api/inquiries` | `{ name, email, company, service, budget, details, hp_leave_blank? }` |
| POST | `/api/orders` | `{ name, email, product: checklist\|tracker, hp_leave_blank? }` |

`hp_leave_blank` is a honeypot field. If it is filled, the API returns success
and does not save the row.

`GET /api/health` returns `{ ok: true, preview: false, submissions: true|false }`.
When `submissions` is false, POST endpoints return 503 and the page tells the
visitor that nothing was saved.

## Durable storage (Supabase)

Production writes go to Supabase Postgres through the REST API. The browser never
receives the server key.

### Required environment variables

Set these on the Vercel project that serves this funnel (`server`), for
Production and Preview:

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Project URL, for example `https://<project-ref>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service role key. Never expose this in the Vite app or prefix it with `VITE_`. |

`SUPABASE_SECRET_KEY` is accepted as an alias for the newer Supabase secret key
if that is what the project issues. Legacy `service_role` JWTs are sent as both
`apikey` and `Authorization: Bearer`. New `sb_secret_...` keys are sent only as
`apikey`, because they are not JWTs.

Do not set `SUD_FUNNEL_STORE=memory` in production. That flag is only for local
tests.

If either required variable is missing, the API fails closed: health reports
`submissions: false`, POSTs return 503, and the landing page shows a friendly
unavailable message.

### Apply the migration

1. Open the Supabase project that should own these leads.
2. Open **SQL Editor**.
3. Paste the contents of `sud-funnel/migrations/001_sud_funnel_leads.sql`.
4. Run the script.

The migration:

- creates `sud_digest_subscribers`, `sud_inquiries`, and `sud_toolkit_waitlist`
- enables Row Level Security on each table
- creates **no** public policies
- revokes access from `anon`, `authenticated`, and `public`
- grants `service_role` only the privileges the API needs

The service role bypasses RLS, which is why the key must stay on the server.

CLI alternative, from a machine already linked to the project:

```bash
supabase db execute --file sud-funnel/migrations/001_sud_funnel_leads.sql
```

If that command is unavailable in your CLI version, use the SQL Editor path
above.

### Local development

```bash
# Terminal 1 — API. Point at Supabase, or use the in-memory store for UI work.
export SUPABASE_URL=https://<project-ref>.supabase.co
export SUPABASE_SERVICE_ROLE_KEY=...   # server-only; never commit this
# export SUD_FUNNEL_STORE=memory      # local-only fallback, not durable
node sud-funnel/server/index.js

# Terminal 2 — landing page
npm --prefix sud-funnel/web ci
npm --prefix sud-funnel/web run dev
```

From the repository root, `npm run dev` starts both. Without Supabase env vars
the forms stay disabled.

### Tests and round-trip check

```bash
npm --prefix sud-funnel/server test
```

That suite:

- saves a digest signup, inquiry, and toolkit waitlist request in the in-memory
  store and reads them back
- posts an inquiry through a fake Supabase REST server and checks the stored id
- asserts invalid input, honeypot, rate limiting, and fail-closed behavior when
  storage env vars are missing

Manual check against a configured environment:

```bash
curl -sS "$ORIGIN/api/health"
curl -sS -X POST "$ORIGIN/api/subscribe" \
  -H 'Content-Type: application/json' \
  -d '{"email":"roundtrip@example.com","plan":"free"}'
```

Then confirm the row in `public.sud_digest_subscribers`. A 201 without that row
means storage is not actually wired up.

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

`api/index.js` re-exports the same Express app the local server runs, so the
API contract is identical in both places. The router answers under both `/api`
and the bare path, because Vercel's rewrite may hand the function either one.
Site and API share an origin, so there is no CORS configuration.

This app is deployed as the Vercel project **server**
(`https://server-red-five.vercel.app`). Set the Supabase env vars on that
project before merging a change that re-enables capture.

**Do not merge to `main` until the `clarity` Vercel project is disconnected or
otherwise protected.** That project is also Git-linked to this repository and
serves `clarifyceg.com`. A merge to `main` can rebuild `clarity` from this
repo's root `vercel.json`, which currently builds the SUD site.

## Abuse protection

- Server-side validation of emails, enums, and field lengths
- Hidden honeypot field (`hp_leave_blank`)
- Per-IP rate limit: 8 POSTs per 10 minutes (in-memory, per serverless instance).
  The limiter keys off the trusted client address. Caller-supplied
  `X-Forwarded-For` is ignored unless the process is running on Vercel.

## Not wired up yet

- **Payments:** paid digest interest and toolkit demand are captured as waitlist
  rows. No checkout, invoice, or charge is created.
- **Email delivery:** nothing sends mail yet; submissions are stored, not emailed.
