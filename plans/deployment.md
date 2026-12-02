# Deployment and recovery

The visitor website and `oliverseges/wcag-demo` source repository are public.
`oliverseges/wcag-skill`, its release archive and raw reports remain private.
No Cloudflare/GitHub credentials are shipped or committed.
The release is target-only with the assessment limitations in `assessment.md`.

## Reproducible procedure

1. Use authorized GitHub/Cloudflare sessions; confirm the demo repository is
   public and the skill repository private without changing either visibility.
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

For subsequent revisions, stage the immutable Worker/assets version first:
`npx wrangler versions upload --tag TAG --message MESSAGE`. Verify the exact
returned version-preview URL with the HTTPS/policy scripts before promoting it
using `npx wrangler versions deploy VERSION_ID@100% --yes`. Then verify the
normal production hostname. Keep its valid managed DNS/domain attachment;
do not remove/recreate it just to publish a code revision.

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
the skill's private source; do not change repository visibility to repair
download access.

## Actual release record

Initial isolated preview: `https://common-ground-wcag.oliver-e05.workers.dev`,
version `ee67b8d7-729b-496c-94e3-3c3622544471` (2026-11-19T13:16:17Z).
All 360 HTTPS page hashes matched the local build, deep/private paths had
correct status, and a normal CSP-enforcing synthetic process passed before
the production hostname was attached.

The original production attachment was created at 13:18:01Z after both exact
DNS/custom-domain conflict checks returned empty:

- Account: `e05d227a565c8a288fb8c7c0bdd8c463`
- Zone: `7471f2de216391b454b8e7d540f923ec`
- Worker: `common-ground-wcag`
- Host: `wcag.oeng.dev`
- Domain attachment: `65f03b67f2d571619e90646ab8425626438e1423`
- Cloudflare-managed proxied AAAA record: `f8d9479ef80e69647fe831c31261e70f`
- Active certificate pack: `8438533a-c2ce-4909-ae4a-139f8eafc658`

Initial domain version: `44cd9ada-f125-4f52-a35a-9ccf7aeddbd5`.
Whole-page optional S targets followed as
`7aab0151-b8a8-446f-bf1d-c50708689b13`, source commit
`68f050b` (main). No unrelated resource was replaced.

Ordinary negative DNS caching initially prevented local production checks.
After the 30-minute interval, normal `https://wcag.oeng.dev/intro` returned
200 at 13:48Z, independently confirmed by the coordinator. No resolver,
security-policy bypass or managed-record mutation was used.

The subsequent user-directed pitfall revision has its exact staged/promoted
version and final normal-hostname evidence:

- Visitor-code commit: `8e610d96cfc2c665e938f22117e74381e945bf7e`
- Passing code CI: https://github.com/oliverseges/wcag-demo/actions/runs/44537739690
- Staged version/tag: `a895a70e-c679-4f4f-bdaf-52e30d1a76ca`, `teaching-v1`
- Actual version preview:
  https://a895a70e-common-ground-wcag.oliver-e05.workers.dev
- Preview checks: all 360 exact HTML hashes, routing/private-path/asset checks,
  six enforced-CSP/privacy groups and all 150 responsive teaching cases passed.
- Promoted using
  `npx wrangler versions deploy a895a70e-c679-4f4f-bdaf-52e30d1a76ca@100% --yes`.
  The existing domain/DNS attachment was not changed.
- Canonical production: https://wcag.oeng.dev
- Final normal-hostname verification: 2026-11-19T13:56:21Z; all 360 exact-build
  HTML hashes, assets, canonical redirects, real 404s/private paths and POST
  rejection passed (`output/production-https-evidence.json`).
- Six normal-browser CSP/privacy groups passed at 13:56:25Z
  (`output/policy-production-evidence.json`).
- Actual installed v0.1.1 S adapter passed with no automated errors or technical
  faults at 13:56:37Z (`output/revision-production-s.json`).
- Real production screenshots: `output/playwright/production-X-desktop.png`,
  `production-AAA-desktop.png`, `production-ar-AA-mobile.png`.

Immediately after promotion one HTML request still matched the old version;
the full verification correctly failed. A fresh body inspection then matched,
and the complete 360-page verification was rerun successfully after propagation,
not waived. Exact response-body hashes remain in the private evidence file.

Prior known functional version for rollback:
`7aab0151-b8a8-446f-bf1d-c50708689b13` (before the teaching revision).
Rollback restores the earlier comparison premise as well as assets; verify
and disclose that product change. No repository visibility change is needed.

## Teaching v2: combined illustrations and semantic reader

The user-directed revision was promoted on 2026-11-19. X now intentionally
illustrates documented failures; the original pristine freeze remains history.
The reader is an in-page approximation, not NVDA, JAWS or VoiceOver.
Mode-only changes preserve logical reading position and synthetic booking
values. Illustrations combine independently, including a visible coarse-grid
mouse aim with real coordinate hit testing confined to venue content.

- Visitor-code commit: `35233266ad4a29213bab9649e638fba8c5cb0cab`.
- Passing code CI:
  https://github.com/oliverseges/wcag-demo/actions/runs/44560361849
- Initial accepted immutable preview: version
  `2c9072ce-88bf-493c-8868-8d75eb67db27`,
  https://2c9072ce-common-ground-wcag.oliver-e05.workers.dev .
  The coordinator independently confirmed obvious X/AAA differences and
  fresh X-to-AAA top retention at 1280x720, with focus retained on AAA.
- Final preview added a lab-only safeguard: captions retain the actual
  passage language even when X deliberately requests the wrong speech
  language. Correct captions must not impair real AT in the lab.
- Final staged/promoted version: `d83bed42-aa13-4c50-85c7-4e42ef04572a`,
  tag `teaching-v2-final`.
- Final immutable preview:
  https://d83bed42-common-ground-wcag.oliver-e05.workers.dev
- This exact final preview passed 360 HTML hashes/routing/assets, six
  normal-CSP/privacy groups, 20 reader cases, 30 reader layouts, 24
  below-fold mode switches plus initial/near-top regressions, ten localized
  combinations, and actual small/large/compensated mouse aiming.
- Promoted at `2026-11-19T15:58:29.478Z` using
  `npx wrangler versions deploy d83bed42-aa13-4c50-85c7-4e42ef04572a@100% --yes`.
  Wrangler confirmed this version receives 100% of production traffic.
  Existing custom-domain, managed DNS and certificate settings were unchanged.

Final canonical verification used normal `https://wcag.oeng.dev` resolution,
without resolver/security bypass:

| Evidence | Actual result |
| --- | --- |
| `production-https-evidence.json`, 15:59:57Z | 360 exact-build HTML bodies plus routing/assets/privacy; real 404s, redirects and POST rejection |
| `policy-production-evidence.json`, 16:00:01Z | Six enforced-CSP/privacy groups; no scanner bypass |
| `reader-evidence.json`, 15:59:58Z | 20 locale/mode semantics and 30 layouts; names/states, voice routing, correct lab caption language, Tab/pad/Escape |
| `interactions-evidence.json`, 15:58:59Z | 24 below-fold switches, exact/near-top switches, ten combinations, image alternatives and real mouse/touch/keyboard/reset |
| `pitfall-responsive-evidence.json`, 16:00:38Z | 150 locale/mode/viewport cases; ten resize examples and five real production screenshots |
| `teaching-v2-production-s.json`, 15:59:22Z | Installed private v0.1.1 S adapter: no automated errors or technical faults; warnings and two axe incomplete groups retained |

These are private files under `output\`; timestamps are UTC report-start
times. Immediately after promotion the first hash/reader runs encountered
the prior edge version and correctly failed. After ordinary propagation,
the complete 360-page hash verification and reader/layout checks were
rerun successfully, not waived. No DNS changes or cache/security bypass
were used to force the result.

Production computed AA supporting text is `rgb(98,103,93)` with
5.175986502866313:1 contrast, and its actual reset height is 32px, not the
previous 48px/stale supporting-colour observation. X/A reset heights are
20/22px; AAA/S are 48px, with optional S >=56px targets. See the criterion
matrix for boundaries, exceptions and intentionally lower-target gaps.

Real canonical screenshots, visually inspected after capture:
`output\playwright\teaching-v2-X-desktop.png`,
`teaching-v2-A-desktop.png`, `teaching-v2-AA-desktop.png`,
`teaching-v2-AAA-desktop.png`, `teaching-v2-S-desktop.png`.
Arabic mobile: `output\playwright\revision-ar-AA-mobile.png`.
Reader and actual-aim evidence: `reader-X-language.png`,
`reader-AAA-language.png`, `aim-X.png`, `aim-AAA.png`, `aim-S.png`
in the same screenshot directory.

Full production-shaped local coverage also passed 50 complete synthetic
journeys, 205 supplemental scan states (80 expected X finding groups,
zero unexpected findings/faults), and 15 native test groups. The final
caption-only safeguard has separate canonical reader coverage.
These results do not establish conformance: real AT, installed-voice
pronunciation, competent language/plain-language review, complete native
zoom/device journeys and criterion-level manual conclusions remain
unfulfilled as recorded in `assessment.md` and the private ledgers.

At the time of this promotion both repositories were rechecked private; no PR
was opened. On 2026-12-02 the demo repository was made public; the skill
repository remains private. This copy update does not change repository
visibility or deploy the website.
Known functional pre-v2 rollback version:
`a895a70e-c679-4f4f-bdaf-52e30d1a76ca` (`teaching-v1`).
Use the version-deployment procedure above to restore it at 100%, then
rerun canonical hashes against that version's matching build plus policy
and complete-process checks. Rollback also removes the new teaching
features; disclose that change rather than claiming the revision remains live.
