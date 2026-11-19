# Common Ground execution record

## Authority and current boundary

The user authorized end-to-end implementation and Cloudflare deployment on
2026-11-19, with both `oliverseges/wcag-demo` and `oliverseges/wcag-skill`
remaining private. No pull request was requested. Work is persisted to `main`.
Private repository visibility does not prevent publishing the visitor website,
but private code and the skill archive must not be mirrored publicly.

The reusable skill must be usable and installed before website modes, journeys,
or simulations are implemented. The current stage is **T-9 foundation only**.
There is no website, assessment, preview, or deployment yet.

## Implemented foundation

- Framework-free ECMAScript modules, Node.js built-in tests, no dependencies.
- Ten explicit locales: `en`, `zh-Hans`, `es`, `ar`, `pt`, `id`, `fr`, `ja`,
  `ru`, `de`. This is the approved coverage set, not a measured ranking.
- Native language names are intended to be rendered with their own `lang`.
  Arabic has RTL direction; English has no path prefix.
- Fictional venue decision: London, `Europe/London`, `GBP`. Locale changes
  formatting, not venue geography, time zone or currency. Dates use the
  Gregorian calendar, including Arabic. This decision is reversible.
- Flat message IDs, complete sentences, explicit named placeholders, optional
  locale-complete cardinal plural branches, no silent English fallback.
- Every visitor string introduced later must join all ten catalogs before the
  completeness check passes. The four foundation keys are not the full site.
- Translation review is pending in every locale. Structural parity cannot
  establish linguistic correctness, plain language, or accessible rendering.
- Message output is plain text: use text nodes or escape it in an HTML renderer.
  Proper names in another language need language-of-parts markup at render time.

Actual commands: `npm run check:translations`, `npm test`, `npm run check`.
Node.js 22.23.5 and npm 11.4.2 are available. No package install is required.
The same `npm run check` command runs on GitHub Actions for every push and manual
dispatch. Official checkout/setup-node actions are pinned to resolved v4 commit
IDs; the job has read-only repository permissions and no deployment authority.

Foundation verification on 2026-11-19: `npm run check` passed catalog parity for
all ten locales and all four test groups (missing/extra/malformed messages,
placeholder parity, plural branches and invariant venue formatting included).
`git diff --check` passed. These checks cover contracts only, not rendered
journeys, translation quality, assistive technology or WCAG conformance.

## Remaining sequence after the usable skill handoff

1. Install the pinned private skill by its tested handoff instructions, read it,
   record version and S v1 contract, and establish the full assessment inventory.
2. Bound the shared DOM versus isolated demo document safety spike to two hours.
   Record keyboard, focus, zoom, reset and real-AT availability honestly.
3. Build the editorial Common Ground identity and freeze the honest X baseline
   before accessibility deltas. Do not manufacture failures to distinguish modes.
4. Implement intro plus five mode routes, listing/detail/workshop booking,
   validation, review/edit and synthetic confirmation with in-memory values.
   Preserve compatible task state by stable IDs across mode and locale switches;
   never put personal data in URLs or storage. Reset clears it.
5. Add the independently targeted lab shell, right-side simulation sheet,
   source and private skill download links. Simulation effects never affect
   shell controls. Build safe reversible illustrative color/blur/contrast,
   demo-only keyboard practice and confined virtual pointer, with bounded motor
   feasibility investigation and an explicit blocker if safety is unproven.
6. Add opt-in block-level narration with Start/Pause/Stop and explicit localized
   unsupported/voice/error states. Do not call it a real screen reader.
7. Complete all visitor strings, Arabic/layout/glyph checks, localized summaries
   and S settings. Exercise every locale/mode/journey state.
8. Use the skill's pinned pa11y and supplemental direct axe adapter. Record every
   WCAG criterion's applicability/status, full-page/process limits and manual
   checks. Missing real NVDA/VoiceOver or language review remains a disclosed
   gate; never infer conformance from automated success.
9. Verify actual preview, then production HTTPS routes, status codes, assets,
   refresh, navigation, responsive/zoom/error/reset states and saved screenshots.
   Only deploy under the agreed readiness policy; do not claim readiness early.

## Route contract (not yet implemented)

`/` and `/intro` are English intro. Modes are `/X`, `/A`, `/AA`, `/AAA`, `/S`.
Other locales prefix these paths, for example `/ar/intro` and `/zh-Hans/AA`.
Stable event IDs identify nested listing/detail/booking/confirmation states.
Locale and mode are independent. Direct URLs determine locale. Explicit English
prefixes redirect to canonical unprefixed URLs. Unknown routes must return a
real 404, with a localized recovery surface where the locale is recognized.
Refresh cannot restore entered personal data; it must show a truthful recovery
state rather than fabricate a completed booking.

## Hosting inspection (read-only, 2026-11-19)

GitHub CLI confirmed both repositories private. Cloudflare MCP is available in
this session and read-only recheck confirmed active `oeng.dev`, no DNS record or
Worker custom domain for `wcag.oeng.dev`, and no `wcag`-named Worker. Recheck
immediately before any write; never replace an unrelated resource.

No globally available `wrangler` executable was found. This is not an
authentication failure. The authenticated Cloudflare MCP can inspect/deploy
through documented APIs; prefer Wrangler only if an approved authenticated CLI
path is actually available. Never extract session credentials for another tool.

Current official documentation inspected:

- https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/
- https://developers.cloudflare.com/workers/static-assets/direct-upload/
- https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/
- https://developers.cloudflare.com/workers/configuration/routing/custom-domains/

Prefer explicit generated HTML and Workers static assets with a real 404;
do not use `single-page-application` fallback, which hides unknown routes behind
200 responses. Exact build and deployment commands, artifact hashes, resource
names, preview/version evidence and recovery steps must be recorded when they
exist, not invented during foundation work.

Context7 tools are available. No framework/library has been selected or used at
this stage; official Cloudflare documentation and its API schema were inspected.

## Current gates

- Await coordinator's usable skill tag, canonical private archive and verified
  install command; no modes/journeys/simulations before that handoff.
- No real assistive-technology, native-language review or conformance claim has
  been completed.
- No resources were created or modified on Cloudflare.
