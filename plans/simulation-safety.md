# Laboratory boundary and illustrative models

## Bounded architecture decision

The shared-DOM versus isolated-document decision was investigated during the
2026-11-19 implementation, within the two-hour bound. The selected shared-DOM
boundary keeps the lab header, right trigger/dialog, status and source/download
links as siblings of `#demo-surface`. Only that surface receives CSS filters and
demo-only pointer interception. No global pointer interception or keyboard
capture is used. There is no frame transition to explain or navigate.

An isolated document is not selected: isolation would not itself establish
conformance, and would introduce an additional document/focus transition without
being needed for these scoped CSS effects. The actual browser checks inspect
the sibling boundary, focus return, Escape and pointer/keyboard behavior rather
than treating a DOM boundary alone as proof. Real NVDA/VoiceOver verification
remains unperformed; neither architecture is declared assistive-technology
verified. The whole page/process remains target-only, including its lab.

Native modal `dialog.showModal()` contains focus while open. Escape closes it
and returns focus to the right trigger. Outside the dialog, Escape turns off an
active illustration and returns focus to that trigger. All settings are local
to the current tab and reversible. Full reset also clears invented booking
details; display-settings reset explicitly retains them.

## Effects

One illustration is active at a time; unsupported effect combinations are not
exposed. Effects are approximate, task-specific illustrations, not faithful
models of lived disability.

- Blur: a 1.7 CSS-pixel blur of the venue surface only.
- Contrast loss: a CSS contrast multiplier of 0.55 on the venue only. It is not
  a clinical contrast-sensitivity model.
- Protan, deutan and tritan: severity-1.0 matrices published with Machado,
  Oliveira and Fernandes, *A Physiologically-based Model for Simulation of Color
  Vision Deficiency* (2009), applied through SVG `feColorMatrix` in linear RGB.
  Coefficients and reference/erratum:
  https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html
  Browser rendering, gamut clipping, displays and individual perception limit
  the illustration. It does not predict an individual's experience.
- Keyboard practice: cancels pointer activation only within the venue surface.
  Keyboard-generated activation remains available. The lab remains pointer
  operable. Escape and Reset provide unaffected exits.
- Motor precision: a virtual pointer in a bounded exercise box moves in fixed
  steps; arrow keys and Space, plus a large activation button, are equivalent
  alternatives. It never moves the OS pointer, never confines the real pointer,
  and does not interfere with the workshop journey. There is no unpausable
  animation or assertion that this represents a motor disability.

## Narration boundary

Opt-in narration reads explicitly marked visible content blocks in their DOM
order. It highlights a block without focusing or automatically scrolling to it.
There are no invented jumps or promised word-boundary events. Only a matching
local-service voice is selected; no cross-language or remote-voice fallback is
used. Missing support/voice and errors show localized explicit messages while
retaining text access. Start/Pause-or-resume/Stop are native buttons. Mode,
locale, navigation, filter changes and reset stop narration.

This is not a screen reader. It does not supply an accessibility tree, announce
all widget semantics, or stand in for real assistive technology. The intro
provides actual NVDA/VoiceOver guidance and states their unverified status.

## Evidence and limits

The reviewed browser harness is `scripts/verify-browser.mjs`; its local
`output/browser-evidence.json` records actual outcomes and faults. Do not equate
test implementation with a passing run. Screenshots are saved under
`output/playwright/`. No independent human user study, real screen-reader,
native-language or native browser-zoom assessment has been completed merely by
implementing these controls.
