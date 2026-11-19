# Deployment and recovery

Only the visitor website is public. Repositories, skill archive and raw reports
remain private. No Cloudflare/GitHub credentials are shipped or committed.
The release is target-only with the assessment limitations in `assessment.md`.

## Reproducible procedure

1. Use authorized GitHub/Cloudflare sessions; confirm both repos remain private.
   Read the current Worker/custom-domain/DNS state. Never overwrite an unrelated
   `common-ground-wcag` or `wcag.oeng.dev` resource.
2. `npm ci`; `npm run check`; install private skill v0.1.1 and its locked
   dependencies as in README. Run the Worker preview and both browser scripts.
   Run the actual installed adapter against the CSP-served app and generate
   the criterion ledgers. Missing manual gates remain visible, never passed.
3. `npm run build`; `npm run deploy:dry`; inspect `dist` for visitor-only files.
   `npx wrangler deploy` initially creates only the named Worker/static assets,
   without a custom-domain route. Verify its returned workers.dev URL using
   `node scripts\verify-deployment.mjs HTTPS_PREVIEW preview` and a normal
   enforced-CSP browser process.
4. Recheck exact target DNS/domain absence. Add only the custom-domain route
   `{ "pattern": "wcag.oeng.dev", "custom_domain": true }` to `wrangler.jsonc`
   and deploy. Cloudflare owns the resulting managed DNS/certificate.
5. Verify production with
   `node scripts\verify-deployment.mjs https://wcag.oeng.dev production`,
   `node scripts\verify-policy.mjs https://wcag.oeng.dev production`, and the installed
   audit adapter. Record returned Worker version and actual HTTPS evidence.
6. Commit/push the complete code and release record to `main`, without a PR;
   verify GitHub CI and remote SHA. Raw reports remain private local artifacts.

## Recovery

Use the authenticated Cloudflare account, not extracted tokens. Inspect
`npx wrangler deployments list` and `npx wrangler versions list`, then use
`npx wrangler rollback VERSION_ID` to a recorded known-good version. Recheck
HTTPS/deep routes/CSP/404 after rollback. For an asset change, rebuild from the
chosen committed revision in an isolated worktree and redeploy; never mix a
Worker revision with an unrelated asset build. Do not remove or alter other
Workers, routes or DNS records.

For first-release withdrawal, disable/remove only this Worker's custom-domain
attachment through the Cloudflare dashboard, after verifying the exact
hostname/service. No prior unrelated record was replaced. Preserve history and
private source; do not make a repository public to repair download access.

## Actual release record

Release operation/evidence will be recorded after preview and production
verification; this procedure alone does not assert a deployment occurred.
