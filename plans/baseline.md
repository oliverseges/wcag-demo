# Frozen design-first reference

**Historical snapshot, not the current X behavior.** The user subsequently
requested realistic lower-level pitfalls because the views were too similar.
Current X intentionally omits booking label associations and shares selected
higher-level gaps; see `pitfall-matrix.md`. Commit `f9851cd` remains the original
non-deliberately-degraded reference. The following describes that checkpoint.

On 2026-11-19, before applying mode deltas or simulations, the English X listing
and event-detail baseline was rendered by the native Node generator and viewed
in real Chrome through Playwright CLI at 1440 by 1000 CSS pixels.

The original illustration assets were created for this project. Typography uses
system fonts; there are no external font/image/analytics requests.

- Screenshot: `output/playwright/x-frozen-desktop.png` (local/private evidence).
- Baseline `src/site.css` Git blob: `59b167751ee0baf73322496c56c9ec99d4da1e25`.
- Baseline `src/render.mjs` Git blob: `acb02b93f81067272cdb0ab0fb1e09ba10c79f91`.
- Baseline generation: `node scripts\build.mjs --baseline`.
- Local preview: `npm run dev`, `http://127.0.0.1:4173/X`.

No barriers were added to force differences. The design already has semantic
headings, native links/selects, alternatives, visible focus and strong ink/paper
contrast. This was the original comparison policy, superseded by the explicit
user-directed teaching revision. A frozen aesthetic reference is not an immutable
bug: shared defects discovered during assessment must be fixed in every mode
and recorded honestly, rather than left behind to exaggerate the comparison.

No usability percentage or WCAG conformance is inferred from this image.
Only the English listing/detail visual baseline exists at this checkpoint.
Full journeys, locale renders, laboratory safety and accessibility assessment
are separate subsequent work.
