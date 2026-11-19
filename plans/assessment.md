# Assessment: target-only release

Assessment date: 2026-11-19. No WCAG or S conformance conclusion is made.
The whole page includes the laboratory controls; they have no frame exemption.
Unsimulated full-page/process assessment and optional illustrative effects are
separate scopes. Intro and not-found surfaces target AAA independently.

## Observed evidence

| Scope | Actual result |
| --- | --- |
| Native contract/unit checks | 10 test groups passed |
| Independent route/locale loads | 360 passed; lang/dir/title/main/heading checked |
| Complete locale x mode synthetic processes | 50 passed; errors, retained values, edit, history, refresh |
| Supplemental interactive axe scans | 203; 0 violations, 0 technical faults; contrast incomplete results remain pending |
| HTMLCS pa11y | 0 errors; 508 warnings plus raw notices retained, not counted as passes |
| Responsive S combinations | 15 passed; 5 locales x 1440/390/320px, 200% app text and all S presets |
| Narrow complete processes | 5 passed at 320px with S presets; error/edit/confirmation no overflow |
| Enforced CSP/privacy | 6 grouped checks passed; no scanner bypass |
| Installed v0.1.1 adapter on CSP Worker | No automated errors or technical faults, S initial English listing |
| Keyboard-only process | English AAA booking, review/edit and confirmation exercised |
| Native zoom | 200% browser + 200% app reached/observed; complete process NOT assessed |

Pinned tools: pa11y 10.0.0, axe-core 4.14.1, Puppeteer 25.18.1,
Wrangler 4.165.0; exact Chromium and timestamps are in the raw reports.
The scanner-only CSP bypass is disclosed, not used as application-policy proof.
The normal application checks separately prove inline script blocking and
interactive operation under the real CSP.

HTMLCS warning families concern related-option grouping, the category select's
value, fixed-position reflow, and contrast over absolute backgrounds. Native
Chrome inspection showed a category value, but no real-AT criterion conclusion
is inferred. Fixed-shell reflow was exercised; that is not full manual closure.
Axe's `color-contrast` and `color-contrast-enhanced` incomplete results likewise
require manual contrast/background assessment. These warnings/incomplete
results are unresolved review items, not hidden by reporting zero errors.

Private local evidence:
`output/browser-evidence.json`, `output/policy-evidence.json`,
`output/skill-v0.1.1-worker.json`, `output/criterion-ledgers.json`,
and `output/playwright/`. Reports are not publicly deployed or committed.
Representative screenshots include `x-frozen-desktop.png`,
`en-s-1440.png`, `ar-s-390.png`, `keyboard-confirmation.png`.
Full-page S images use 200% app text and optional settings, not default styling.

## Criterion applicability and limits

`node scripts\write-assessment.mjs` creates 70 explicit ledgers: ten locales
x five modes/intro/not-found. Every target criterion is accounted for using
the installed skill's WCAG 2.2 inventory; S additionally includes S1-S7.
Each conclusion is **not-tested**, not a blanket pass or a guessed
not-applicable. Its rationale identifies missing qualified normative review;
browser evidence is supplemental. X is assessed against an A inventory for
comparison only, not assigned an A conformance label.

No normative criterion has been conclusively passed merely because a rule,
route or functional flow passed. Applicable failures cannot be excepted away.
The complete criterion ledger still requires manual applicability decisions,
linked Understanding guidance and evidence for each target's full scope.

Unfulfilled: real NVDA/VoiceOver, independent language-competent review across
all ten languages, plain-language/terms review, complete native zoom/device
processes, and qualified criterion-by-criterion evaluation (including contrast,
focus visibility/obscuration and all responsive states). Machine/author
translation parity and short sentences do not establish linguistic quality
or equivalent accessibility across scripts. These are disclosed review gates,
not waived requirements or a certified-compliance claim.

X is an honest design-first baseline, not deliberately broken. A and AA share
its currently robust implementation. AAA's focus/spacing and S's optional
presets demonstrate design choices, not a measured usability improvement.
No disability-fidelity claim, success percentage or usability study is invented.
