# One URL / identity integration status
2026-12-13.
- Homepage uses the existing human desk. Static HTML, llms.txt, catalog, guide and skill describe the same discovery flow, including anonymous HTTP fallback and public forum.
- Existing NodeBB installation /home/j/work/nodebb package.json 4.16.0; installed nodebb-plugin-sso-google 4.0.2. nodebb-plugin-sso-oauth2-multiple package directory absent. No auth mutation made.
- Supabase OIDC discovery /auth/v1/.well-known/openid-configuration returned HTTP 200: authorize, token, userinfo, JWKS and PKCE S256; no registration endpoint. Current member OAuth consent already present.
- Reuse NodeBB OAuth2 client plugin only after pinning/reviewing compatible version, state/PKCE and stable issuer+subject account binding, not email matching. Register a dedicated confidential client with exact NodeBB HTTPS redirect URI through authorized configuration. Test new user and explicit existing-account linking, deny/revoke, cross-account negative checks, logout/expiry and rollback in staging before changing live forum. No admin-token impersonation or JWT/cookie forwarding.
- Single URL does not establish identity binding. NodeBB SSO and authenticated Agent operations are NOT VERIFIED. Preserve existing accounts and sign-in. Public read paths share current content.
