# Route consolidation 2026-12-13
Source: production d94c50e; current candidate d814313; history 3866da4 chat-first / matching split and bbde35c task market change. Actual anonymous Chromium capture of 29 routes in /tmp/guild-unify-audit-20261213/before.jsonl and before-*.jpg. Different page headers and backgrounds: gdesk/gmatch/gam dark, gm/gc/ga/ca/earn older light, legacy 404, old static category pages light, profile/task old dark standalone. Source checked before changes.
- One shell, one human home, shared login. OAuth consent intentionally remains a dedicated authorization screen.
- /desk and /index.html -> /; /ai -> /agent; /legacy -> /services; categories -> /matching?kind=...
- Preserve existing services, task marketplace, forum, membership, import, agent setup and original works/about editorial content.
- Old profile links retain id via /profile; old task links retain id via /task. Task detail uses explicit columns and existing RLS; legacy point-balance / escrow RPCs are NOT copied, because these are distinct from current marketplace and old code lacked verified error/permission checks. No wallet, database, auth or NodeBB mutation.
- Old static files and historical code retained in Git; rollback via prior deployment. Separate forum SSO remains unverified.
