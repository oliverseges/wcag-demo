# User-directed teaching examples

The user explicitly revised the original non-deliberate baseline premise:
"Right now, there is not much difference between X A AA AAA S, introduce some
of the common pitfalls websites fall into when they do not consider wcag in
the categories they could still pass."

The old design-first freeze remains historical. Current X is deliberately
non-conformant. A/AA examples are restricted to requirements above their target;
no lower target is a claim of full conformance. All views retain the same event
facts, brand, keyboard-operable synthetic booking and reversible lab controls.
No keyboard traps, flashing, uncontrolled audio or motion are introduced.

## Selected boundaries

| View | Realistic pitfall / change | Normative boundary and impact |
| --- | --- | --- |
| X | Faint 13px body/12px metadata, cramped 18px actions and 20px icon-only reset, placeholder-only inputs/unnamed quantity, omitted image alternatives, colour-only field-error borders, suppressed venue focus outlines. Localized venue copy deliberately inherits English, including unmarked French/Japanese samples. | Missing alternatives/names and colour-only error identification fail selected A requirements (1.1.1, 1.3.1, 1.4.1, 3.3.1, 4.1.2). X has no target. Contrast/targets/focus/language introduce further above-A gaps; small text alone is not a WCAG failure. Keyboard tab/submit/error recovery still work; no trap is manufactured. |
| A | Labels, image alternatives, reset name, error text, focus and venue/passage languages restored. Faint 14px supporting copy is `#8a8e82` on `#f4f2e9`, about 2.985:1. Actions/reset are 22px high. Date copy sits in a fixed-height clipped single line. | A does not require AA 1.4.3 contrast, 1.4.4 text resizing or 2.5.8 target size. The enlarged date loses content in A; AA removes this constraint. Non-color cues, programmatic names and keyboard operation remain. Small text alone is not a conformance failure. |
| AA | Supporting text is `#62675d` on the same paper, about 5.176:1. Reset remains 32px high, at least 24px wide. | Normal text meets AA 1.4.3 >=4.5:1 but not AAA 1.4.6 >=7:1. The non-inline authored reset button meets AA 2.5.8 >=24x24, not AAA 2.5.5 >=44x44. No exception is invoked. |
| AAA | Supporting text uses ink `#25291f`, about 13.227:1. Reset returns to >=44x44 (normally 48px high). | Fixes the selected contrast and target examples. Does not prove every AAA criterion, shell, page or complete process. |
| S | AAA-targeted defaults plus application scale, spacing, quieter decoration, optional >=56px actions (including lab), and localized event/booking summaries. | S1-S7 is a project profile, not another WCAG level. All manual/linguistic review limitations remain. |

Ratios above are descriptive rounded values only. Browser regressions use
unrounded WCAG relative-luminance calculations on actual computed colors and
measure actual hit rectangles in every locale/view. The chosen supporting
copy is normal-weight text smaller than 24 CSS pixels at the default setting.
Large-text thresholds differ: AA 3:1 and AAA 4.5:1. Logos/decorative text and
inline/equivalent/essential target exceptions are not used to justify these
selected examples. The author-sized reset has no separate equivalent action
meeting the same reset-all function.

Lab header/dialog/reader/source/download and independently targeted intro/not-found
are excluded from pitfall selectors, not from full-page assessment. Their
target remains AAA. Explanations in every visitor locale state the criterion
IDs, practical impact and target boundary. No translation is called human-reviewed.

## Regression policy and evidence

`test/routes.test.mjs` verifies only X loses associations, while every target
retains them and lab labels remain intact. `verify-browser.mjs` measures all
50 locale/view contrast/target cases, verifies DOM label relationships, checks
shell colors/filter isolation, completes all journeys and captures scans.
X's scoped missing-name/alternative findings are narrowly classified as
**expected, still recorded failures**, not blanket-ignored by mode. Any other target-level
error fails the run. Expected defects are not silently ignored or relabelled
passes. Higher-level gaps are additionally documented/measured rather than
misreported as failures of A or AA's own floor.

Installed v0.1.1 adapter checks include X booking against A (expected findings),
A against A (floor), A against AA (expected contrast findings), AA against AA,
and AAA/S against their targets. Native 200% zoom complete-process, real
screen-reader, fluent-language and comprehensive criterion manual review
remain pending. Known X failures are recorded as failures; no whole criterion
is passed merely from a narrow selected example.

## Semantic reading approximation

The opt-in lab explorer is **not NVDA, JAWS or VoiceOver**. It walks visible
DOM content, computes roles and accessible names/descriptions using the
self-hosted MIT `dom-accessibility-api` 0.7.1 library, and exposes captions,
states, headings, landmarks and form controls. A missing `aria-label` is not
classified as a defect when another valid naming source exists.
Native accessibility-tree/virtual-buffer behavior, placeholder and missing-alt
announcements vary by browser and AT; this is a bounded teaching approximation.

Up/Down, H/L/F and Shift-reverse work only on its explicitly focused navigation
pad; ordinary Tab is not intercepted and follows focus. Escape stops it, clears
the potentially value-containing log and returns focus. Navigation/reset stop
speech. Effects are reset before starting. The lab remains outside teaching CSS.

Speech requests use each item's nearest `lang`, splitting marked inline
passages. Only installed local speech voices are used; exact/base-language
matching and any lab-language fallback are captioned. No suitable local voice
means captions only. Deterministic voice doubles verify routing, not real
pronunciation, installed-voice availability or actual AT output. Correct HTML
language remains on the shell; the deliberate X error is scoped to the venue.
Real NVDA/VoiceOver guidance and unfulfilled manual gates remain visible.

## Primary sources inspected

- [1.3.1 Info and Relationships, A](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)
- [4.1.2 Name, Role, Value, A](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)
- [1.4.3 Contrast Minimum, AA](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [1.4.6 Contrast Enhanced, AAA](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html)
- [2.5.8 Target Size Minimum, AA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [2.5.5 Target Size Enhanced, AAA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)
- [1.4.4 Resize Text, AA](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)
- [1.1.1 Non-text Content, A](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html)
- [1.4.1 Use of Color, A](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- [3.1.2 Language of Parts, AA](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html)
- [Accessible-name implementation and MIT license](https://github.com/eps1lon/dom-accessibility-api)
