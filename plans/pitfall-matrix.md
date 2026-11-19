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
| X | Three visible booking labels lack their `for` associations. Supporting text is faint; reset is small. | Missing programmatic names/relationships fail A 1.3.1 and 4.1.2. X has no target. Keyboard tab/submit/error recovery still work; no trap is manufactured. |
| A | Labels are associated. Supporting text is `#8a8e82` on `#f4f2e9`, about 2.985:1. Standalone filter reset is 32 CSS pixels high. | A does not require AA 1.4.3 contrast. This common muted-copy choice can be hard to read despite satisfying the selected A label requirements. Non-color cues remain. |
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

Lab header/dialog/source/download and independently targeted intro/not-found
are excluded from pitfall selectors, not from full-page assessment. Their
target remains AAA. Explanations in every visitor locale state the criterion
IDs, practical impact and target boundary. No translation is called human-reviewed.

## Regression policy and evidence

`test/routes.test.mjs` verifies only X loses associations, while every target
retains them and lab labels remain intact. `verify-browser.mjs` measures all
50 locale/view contrast/target cases, verifies DOM label relationships, checks
shell colors/filter isolation, completes all journeys and captures scans.
Only `label` / `select-name` findings on the three X booking fields are
allowlisted as **expected, still recorded failures**. Any other target-level
error fails the run. Expected defects are not silently ignored or relabelled
passes. Higher-level gaps are additionally documented/measured rather than
misreported as failures of A or AA's own floor.

Installed v0.1.1 adapter checks include X booking against A (expected findings),
A against A (floor), A against AA (expected contrast findings), AA against AA,
and AAA/S against their targets. Native 200% zoom complete-process, real
screen-reader, fluent-language and comprehensive criterion manual review
remain pending. Known X failures are recorded as failures; no whole criterion
is passed merely from a narrow selected example.

## Primary sources inspected

- [1.3.1 Info and Relationships, A](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)
- [4.1.2 Name, Role, Value, A](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)
- [1.4.3 Contrast Minimum, AA](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [1.4.6 Contrast Enhanced, AAA](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html)
- [2.5.8 Target Size Minimum, AA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [2.5.5 Target Size Enhanced, AAA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)
