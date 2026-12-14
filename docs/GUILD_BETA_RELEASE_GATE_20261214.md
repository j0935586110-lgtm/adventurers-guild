# Adventurers Guild beta release gate — 2026-12-14

Scope: closed beta for free task matching, service listings and user-reviewed exchange drafts. No payment custody, live auction, or crypto. Preserve one canonical human homepage and one shared shell. User approved charcoal/warm-gold four-entry design.

## Candidate evidence
- Base `7ad8847`; committed exchange branch `d9638c7` merged with eight conflicts resolved in favor of canonical route shell, existing import and auth behavior, and explicit draft handoff. Other dirty worktrees were not merged; storefront/delivery code requires separate review.
- Homepage links: `/earn`, `/matching?intent=post`, `/exchange`, `/matching`, `/agent`. Exchange remains draft-only and cannot publish or accept transactions automatically. Public agent discovery documents preserve existing limitations.
- `node --test tests/*.mjs`: 44 passed, 0 failed. Node 26.14.0 `npm ci` + `npm run build`: PASS with existing large-bundle warning. `tsc --noEmit`: 18 pre-existing errors on both base and candidate, zero new diagnostics (normalized comparison). No lockfile change.
- Isolated Chromium local preview: 1280, 390, 320px homepage no horizontal overflow; five links present; all six route loads incl `/desk` passed. Not authenticated or production E2E. Evidence `/tmp/guild-beta-20261214-{alltests,build,tsc,tsc-baseline,browser}.log`, browser screenshots `/tmp/guild-beta-20261214-{390,1280}.png` on j-baa0. Screenshots are ephemeral; archive on approved preview deployment.

## Before inviting external beta testers
1. Review/merge independently useful storefront/delivery changes only if they improve the beta closure; do not expose unverified state transitions. Resolve pre-existing 18 TypeScript diagnostics, and test lockfile install on supported Node LTS.
2. Deploy an isolated HTTPS preview with exact Google OAuth callback allowlist. Verify fresh login, expiry, revoke, logout, user-to-user negative tests; NodeBB SSO must use stable issuer+subject and explicit account linking, not email matching. If not ready, retain separate forum login and clearly disclose it.
3. Use two consenting test members to exercise publish → browse → reply → accept collaboration → deliver → acknowledge; run RLS negative tests (anonymous/other account cannot read private chat or mutate other user's task), explicit confirmation on all agent writes, and test failure/retry/idempotency. Test at least one real remote MCP client and one public HTTP discovery fallback; Muse/Dot remain unverified.
4. Publish truthful terms, privacy and moderation/report/block workflow; confirm admin operations, restore test, rate limits, rollback and support contact. Verify applicable Taiwan legal requirements with qualified reviewer before charging or enabling regulated features.
5. Invite 10 seed testers only after above gates, with real founder-posted tasks; measure first completed task and external payment evidence only with consent. Do not claim a completed transaction from mock data.

Production main, DNS, auth configuration, databases and other working trees unchanged. No public deployment or real member mutations in this round.
