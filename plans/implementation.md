# Common Ground execution record

## Authority and sequence

The user authorized end-to-end implementation and Cloudflare release while
keeping `oliverseges/wcag-demo` and `oliverseges/wcag-skill` private. No PR was
requested. Persist to this repository's `main`; publish only visitor assets.

The independent T-9 foundation preceded all journeys/modes/simulations and was
pushed as `e2d1bdaf4dac289e4f0f896a4d294eedba88c676`, then CI as
`41bee2ebc7d910d72d9af36440437ea2805cd8f5`. Foundation CI passed:
https://github.com/oliverseges/wcag-demo/actions/runs/44522228705 .
After the usable-skill handoff, the private skill was installed first at the
supplied immutable commit, then v0.1.0. The final release uses **v0.1.1**, code
`83b9ea3d1883ca0d728284aca418d9da76162d7a`, with pa11y 10.0.0,
axe-core 4.14.1 and Puppeteer 25.18.1.

The installed v0.1.0 adapter exposed a real integration fault: legitimate
`script-src 'self'` blocked inline axe instrumentation. This was reported to
the skill author, not hidden by weakening the site policy. Their v0.1.1 patch
was actually installed and rerun successfully against the CSP-served Worker.
It discloses scanner-only CSP bypass; normal UI/privacy checks remain
non-bypassed. Named skill-loader discovery did not refresh after installation;
the actual installed SKILL/reference files and CLI were read/used directly.

## Implemented architecture

- Framework-free semantic HTML, ECMAScript modules, original local SVG art and
  system fonts. No runtime third-party JavaScript, tracking or remote assets.
- Fixed fictional London venue, Europe/London time zone, GBP and Gregorian
  dates across locale formats. No real venue/access service is represented.
- Strict ten-locale catalogs with whole messages, named placeholders and
  complete cardinal plural categories. All visitor/AT/error/status strings
  are catalogued; no silent English fallback. Language review is pending.
- Ten locales x (intro + five modes x seven task routes) = 360 generated HTML
  routes, plus ten localized 404s. Root/explicit-English/slash paths canonicalize.
  Unknown paths return real 404; non-GET/HEAD methods return 405.
- Shared listing/detail/filter tasks and one bookable workshop. Invented
  booking values, errors, quantity, review/edit and synthetic confirmation live
  only in module memory. No URL/storage submission or real reservation.
- History navigation and stable event IDs preserve compatible mode/locale
  task state. Refresh shows honest recovery if ephemeral values are absent.
- Persistent lab header, right trigger/dialog and source/download links are
  outside the affected demo surface. Native dialog provides Escape/focus return.
  See the bounded architecture/motor decision in `simulation-safety.md`.
- One optional illustration at a time: blur, contrast, documented Machado
  color matrices, demo-only keyboard practice or bounded virtual pointer.
  None claims disability fidelity or changes the real OS pointer.
- Opt-in local-voice narration follows visible DOM blocks without focus theft.
  Start/pause/stop, unsupported/error messages, navigation/reset cancellation,
  and real screen-reader guidance are included.
- S offers 100-200% application text, spacing, quiet decoration, 56px targets,
  localized short summaries and reversible settings. No timeout or lost values.

The editorial X design was frozen before target deltas in commit `f9851cd`.
The original X/A/AA views shared that robust baseline. The user then explicitly
requested realistic lower-level pitfalls because those views were too similar.
Current X deliberately loses programmatic booking-label associations; A fixes
those but retains selected sub-AA supporting-text contrast; AA raises contrast
above 4.5:1 but below AAA 7:1 and retains a 32px standalone reset action.
AAA fixes those selected examples; S adds optional settings and summaries.
See `pitfall-matrix.md` for exact requirements, exceptions and measured values.
Shared bugs found later (form legends/search submit, narrow-grid shrink, heading
wrapping and shell focus overlap) were fixed across modes. The original freeze
remains available as evidence; current X is not claimed byte-identical to it.
No measured usability advantage or conformance follows from those small deltas.

## Actual commands and readiness evidence

`npm run check` passes eleven focused native test groups, including catalog/plural
contracts, 360-route round trips, validation preservation, Worker redirects,
localized 404s and rejection of booking submissions. `npm run build` emits
360 pages. `npm run deploy:dry` succeeds with Wrangler 4.165.0.
GitHub Actions uses pinned official actions, Node 22, read-only permissions and
runs the contracts/tests/build; it has no deployment credential.

The final Worker-shaped browser matrix passes 360 independent route loads,
50 locale x mode complete synthetic journeys and 203 supplemental axe scans,
with 20 expected X label/select-name finding groups and zero unexpected errors
or technical faults. Expected defects remain failures, not passes. HTMLCS
listing/selected-shell scans have zero errors and 508
warnings; those and axe contrast incomplete results remain manual-review items,
not inferred passes. The real installed adapter also detects the X label gaps,
A's contrast gap when assessed at AA, and AA's contrast gap when assessed at
AAA, while A/AA/AAA/S scans at their own targets have no automated errors.
Fifty computed contrast/target cases and 150 non-bypassed
locale/view/viewport boundary cases pass the documented expectations.
Fifteen responsive S combinations
exercise en/ar/de/ja/zh-Hans at 1440/390/320 CSS pixels with 200% app scale,
spacing, quiet mode and measured >=56px targets. Five 320px complete
error/review/edit/confirmation journeys pass without horizontal overflow.

Separate non-bypassed CSP/privacy checks pass six groups: self-script boot,
valid-value settings reset, complete synthetic process without network
submission/storage, full reset/refresh recovery, blocked inline script,
Arabic text spacing/reduced-motion emulation, and disabled no-JS form controls
(related assertions are grouped). Actual keyboard-only English AAA booking
through edit/confirmation was exercised and captured.

Native Chrome 200% zoom plus 200% app text was actually reached/observed.
The complete process at that native combination was NOT assessed. The
original browser zoom/tab state was restored afterward. CSS viewport tests
are not substituted for native zoom, real devices, NVDA/VoiceOver or fluent
language review. See `assessment.md` for pending criterion-level gates.

## Hosting and documentation sources

Authenticated Wrangler is available for account
`e05d227a565c8a288fb8c7c0bdd8c463`, zone
`7471f2de216391b454b8e7d540f923ec` (`oeng.dev`). Credentials were not extracted.
Only `common-ground-wcag` / `wcag.oeng.dev` may be created; recheck conflicts
before writes. Exact release/version/recovery evidence belongs in
`deployment.md`, populated only after actual operations.

Context7 supplied current Node documentation. Official Cloudflare references:

- https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/
- https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/
- https://developers.cloudflare.com/workers/static-assets/direct-upload/
- https://developers.cloudflare.com/workers/configuration/routing/custom-domains/

## Honest remaining gates

No whole-page, shell, complete-process, intro or S conformance claim is made.
X's known 1.3.1/4.1.2 failures are explicit in generated ledgers. Other normative
criterion conclusions and S manual conclusions remain not-tested, with
supplemental evidence and reasons; selected examples do not establish passes.
Real NVDA/VoiceOver, fluent language/plain-language review, full native-zoom
processes and real-device checks remain unfulfilled. The public UI explicitly
labels targets and manual-review status rather than claiming certification.
