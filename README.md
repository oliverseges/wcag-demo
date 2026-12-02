# Common Ground

A fictional London arts venue and multilingual accessibility comparison lab.
Five views share the same identity, event facts and synthetic booking task:
intentional common-pitfall X, cumulative WCAG 2.2 targets A/AA/AAA, and project-defined S.
**Targets only: no page, shell, complete process or S conformance is claimed.**
Real assistive-technology, fluent translation and criterion-level manual review
remain pending. There are no real reservations, accounts, payments or analytics.

The public visitor website is at `https://wcag.oeng.dev`, and this demo source
repository is public. The separately maintained `oliverseges/wcag-skill`
repository and its release archive remain **private**. The source link is
public; downloading the skill requires GitHub sign-in **and access to that
private repository**. There is no credential proxy or public mirror of the
private skill.

## Run and verify

Requires Node.js 22.13+ and npm. There is no application framework.
The build self-hosts `dom-accessibility-api` 0.7.1 using esbuild 0.28.2;
its MIT license ships with the visitor assets. No remote script is loaded.
Wrangler is also a locked development dependency.

```powershell
npm ci
npm run check
npm run build
npm run dev
# http://127.0.0.1:4173
npx wrangler dev --ip 127.0.0.1 --port 4174 --local
# Production-shaped routing, CSP and real 404s at port 4174.
```

Install the independently authored private audit skill with an authorized
GitHub account, then restore its pinned pa11y/axe/browser dependencies:

```powershell
gh skill install oliverseges/wcag-skill wcag-pa11y-audit --pin v0.1.1 --agent github-copilot --scope project
npm ci --prefix .agents\skills\wcag-pa11y-audit
node .agents\skills\wcag-pa11y-audit\scripts\audit.mjs --url http://127.0.0.1:4174/S --level S --locale en --out output\skill-worker.json --authorized
node scripts\verify-browser.mjs
node scripts\verify-policy.mjs
node scripts\verify-pitfalls.mjs
node scripts\verify-reader.mjs
node scripts\verify-interactions.mjs
node scripts\write-assessment.mjs
npm run deploy:dry
```

The installed adapter and interactive scanner bypass CSP **only on disposable
scanner pages**. `verify-policy.mjs` deliberately does not bypass CSP and checks
the normal application, privacy and no-JavaScript behavior. Neither scanner
success nor a generated criterion ledger establishes WCAG conformance.
Raw reports/screenshots are private local `output\` artifacts, not deployed.

The [v0.1.1 release](https://github.com/oliverseges/wcag-skill/releases/tag/v0.1.1)
and [complete archive](https://github.com/oliverseges/wcag-skill/releases/download/v0.1.1/wcag-pa11y-audit-v0.1.1.tar.gz)
require the same private repository access.
The [S v1 contract](https://github.com/oliverseges/wcag-skill/blob/v0.1.1/skills/wcag-pa11y-audit/references/s-profile.md)
is project-defined, not an official WCAG level.

## Structure and behavior

`src\render.mjs` generates semantic HTML and is reused by the small browser
controller. `scripts\build.mjs` emits 360 explicit routes, localized 404s and
local original SVG assets. `src\worker.mjs` maps canonical routes to assets;
there is no successful blank SPA fallback. Booking values exist only in tab
memory. Refresh/reset clears them; deep-linked review/confirmation pages show
truthful recovery instead of fabricated bookings.

English routes are unprefixed. Other approved coverage languages are
`zh-Hans`, `es`, `ar`, `pt`, `id`, `fr`, `ja`, `ru`, `de`; this is not a measured
top-ten ranking. Arabic is RTL, with the lab trigger physically right as
requested. Catalog keys, placeholders and locale-specific plural branches are
validated without English fallback. All translations remain review-pending.

The [level-specific pitfall matrix](plans/pitfall-matrix.md) documents exactly
which lower-view gaps are intentional and why a target can permit them.
Checks distinguish those examples from unexpected errors; zero findings in
every view is no longer the goal. The original pristine X freeze is historical.
`verify-pitfalls.mjs` measures all ten locales and five views at desktop and two
mobile widths without bypassing CSP. The main harness records expected X
missing-name/alternative failures separately and fails on unexpected target-level findings.

The opt-in **screen-reader approximation is not real assistive technology**.
It computes names/roles, follows DOM order and focused controls, highlights the
current item, and captions local-voice language selection/fallbacks. Missing
`aria-label` alone is not a defect if another valid naming source exists.
Announcements/pronunciation vary across real AT and installed voices; real
NVDA/VoiceOver assessment remains pending.

Mode-only changes retain the current logical DOM item and viewport offset,
not an unreliable raw scroll percentage; genuine page navigation is unchanged.
Illustrations can combine, with one colour-vision alternative at a time.
The lab/reader controls remain outside their boundary. Mouse precision practice
uses visible 8px coarse aiming plus a nominal 18px-right/10px-down offset and
actual hit testing, never OS-pointer movement or random click rejection.
Keyboard, touch and scrolling remain native. Escape and one-click illustration
reset are unaffected; see the safety record for tested combinations and limits.

See the [execution record](plans/implementation.md),
[assessment and limits](plans/assessment.md),
[frozen X baseline](plans/baseline.md),
[simulation safety/model provenance](plans/simulation-safety.md), and
[release/recovery procedure](plans/deployment.md).
