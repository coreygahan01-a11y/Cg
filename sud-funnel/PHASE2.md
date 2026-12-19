# Phase 2: isolated checkout and durable test storage

This branch is preview-only. Public submissions remain disabled. No real customers, charges, emails, or fulfillment. Deployment fails closed without all required settings.

## Configuration (not provisioned by this patch)
Use a dedicated preview D1 database under the existing Cloudflare account; apply phase2-schema.sql once using an authorized database console. An isolated free database must be confirmed before creating one. Set only branch-scoped preview variables:
- CG_PHASE2_ENABLED=true
- CG_TEST_ACCESS_TOKEN: strong random secret, at least 32 characters; never commit or send it
- CG_D1_ACCOUNT_ID, CG_D1_DATABASE_ID, CG_D1_TOKEN: database identifier and minimally scoped D1 API token
- CG_STRIPE_TEST_SECRET: sandbox-only sk_test_ secret; live keys rejected
- CG_TEST_ORIGIN: exact https origin only for non-Vercel tests; Vercel uses its platform-provided VERCEL_URL
Do not use live credentials. No public app access token or production variables are required. Use Vercel authentication for preview access. The test panel accepts only synthetic example.com contacts and requires token authentication for every write/read. Payment status is determined by server retrieval from Stripe and matching session ID, order ID, amount and currency; no automatic fulfillment or webhook is implemented. A future production integration requires verified webhook fulfillment, abuse controls, data retention, privacy review, and release approval.

## Test
npm ci; npm test; npm run build. Test uses temporary SQLite file for restart persistence and mocks Stripe and Cloudflare HTTP calls; it does not create any real Stripe/D1 objects. Tests cover disabled production, live key rejection, access gate, synthetic data, durable insert/read after restart, fixed amount, unpaid/expired states, tamper mismatch, test session requirement and replay. Real sandbox and D1 integration tests require the credentials above.
