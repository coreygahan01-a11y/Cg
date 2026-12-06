# CG Agent Control Center — offline prototype

Open index.html locally. This is deliberately outside the Vite output directory and has no deployment or external API calls. It is not an authenticated admin application. Do not publish it as a production control center.

## Audit findings
The main branch contains a Vercel SUD funnel and devcontainer features, not the expected Base44 source. The root package has no build script; Vercel explicitly builds sud-funnel/web. Existing CI workflows test devcontainer features, not the funnel. Base44 builder failure cause remains unknown.

## Integration requirements
Confirm the correct Base44 source and import strategy before merging. Implement server-side administrator authentication, Netlify read-only credentials, Neura Registry agent and capability registration, verified Relay receipts bound to exact actions, durable audit storage, and explicit production approval. Fail closed on missing or invalid receipts. Never put tokens in frontend code or this public repository. No live action execution is implemented.
