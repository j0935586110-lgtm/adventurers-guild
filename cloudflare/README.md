# Cloudflare Workers release

The existing Vite application is served as Workers Static Assets, and the Fetch adapter reuses the six read-only API handlers plus the anonymous public MCP. The protected member MCP and Supabase OAuth issuer remain unchanged. No member token or cookie is forwarded to the public MCP.

## Reproducible build
Use Node 22+ and the committed lockfile.
- `npm ci`
- `npm run typecheck`
- `npm test`
- `npm run build:cloudflare`

For the existing Vercel fallback, `npm run build` still builds the regular Vite app without the Cloudflare plugin.

## Deployment
Use the Cloudflare Workers GitHub integration for this repository only. The Worker name is adventurers-guild; production branch should be main after acceptance. Build command: `npm run typecheck && npm test && npm run build:cloudflare`. Deploy command: `npx cf deploy --prebuilt`. Alternatively, run those commands with an authenticated, scoped cf CLI session. Do not commit tokens.

Before changing the production URL or DNS: verify the Worker deployment/version and live homepage, hashed assets, /profile, /agent, /agent-market.json, /api/market (valid and invalid input), /mcp initialize and list tools, legacy redirects, OAuth consent headers and authenticated Google login on the new origin. Add the new approved origin to the existing OAuth redirect allowlist as necessary. Update canonical/SEO links only after the origin is chosen and accepted.

Keep the previous Vercel site and Supabase database unchanged for rollback. No live Cloudflare deployment or OAuth verification is claimed by a local build.
