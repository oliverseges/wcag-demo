import { readFile, writeFile } from 'node:fs/promises';
import { ledgerFor } from '../.agents/skills/wcag-pa11y-audit/scripts/criteria.mjs';
import { locales } from '../src/i18n/locales.mjs';
import { modes, routePath } from '../src/routes.mjs';

const browser = JSON.parse(await readFile('output/browser-evidence.json', 'utf8'));
if (browser.faults.length || !Array.isArray(browser.unexpectedFindings) || browser.unexpectedFindings.length ||
    browser.pitfalls?.length !== 50) {
  throw new Error('Run the revised full pitfall matrix and resolve unexpected faults/findings first.');
}
const skill = JSON.parse(await readFile('.agents/skills/wcag-pa11y-audit/package.json', 'utf8'));
const date = new Date().toISOString();
const scopes = [];
for (const { code: locale } of locales) {
  for (const mode of [...modes, 'intro', 'notfound']) {
    const level = ['X', 'A'].includes(mode) ? 'A' : ['intro', 'notfound'].includes(mode) ? 'AAA' : mode;
    const scope = {
      locale, mode, kind: mode === 'intro' || mode === 'notfound' ? 'full-page' : 'full-page-and-complete-synthetic-process',
      routes: mode === 'intro' ? [routePath({ locale, page: 'intro' })] :
        mode === 'notfound' ? [`${locale === 'en' ? '' : `/${locale}`}/not-a-page`] :
        browser.routes.filter(route => route.path.startsWith(`${locale === 'en' ? '' : `/${locale}`}/${mode}`) &&
          route.path.split('/')[locale === 'en' ? 1 : 2] === mode).map(route => route.path),
      viewportEvidence: 'output/browser-evidence.json',
      limitations: ['Real screen-reader checks not performed.', 'Human language/reading-level review pending.',
        'Native 200% browser + 200% application zoom reached; complete process at native zoom and real-device verification pending.',
        'Every normative criterion requires qualified manual review.']
    };
    const criteria = ledgerFor(level, scope, locale, date);
    for (const criterion of criteria) {
      criterion.rationale = 'Not assessed conclusively against the complete normative criterion. Browser/automation evidence is supplemental; qualified criterion-level manual review remains pending.';
      criterion.evidence = ['output/browser-evidence.json', 'output/policy-evidence.json', 'plans/simulation-safety.md'];
      criterion.tools = { ...skill.dependencies, browser: browser.browser };
      if (mode === 'X' && ['1.1.1', '1.3.1', '1.4.1', '3.3.1', '4.1.2'].includes(criterion.id)) {
        criterion.status = 'fail';
        criterion.rationale = 'Intentional teaching-v2 X failures: missing image alternatives and reset-button name, placeholder-only fields/unnamed quantity selector, and field errors identified only by colour rather than field-specific text. See the pitfall matrix and DOM/scan evidence. X has no conformance target.';
      }
    }
    const sChecks = mode === 'S' ? Array.from({ length: 7 }, (_, index) => ({
      id: `S${index + 1}`, profile: 'S v1', status: 'not-tested', scope, locale, date,
      rationale: [
        'Application scale/reflow and five 320px complete processes exercised. Actual 200% native browser zoom combined with 200% application scale was reached/observed, but the complete process at that native combination remains unverified.',
        'Display presets exercised; independent complete-content and usability review remains pending.',
        'Reduced-motion CSS implemented; real-device/system preference verification remains pending.',
        'Browser harness measures 56px targets in recorded states; full manual pointer/overlap verification remains pending.',
        'Draft localized summaries provided; competent review in all ten languages remains pending.',
        'Synthetic errors, retained values, review/edit and confirmation exercised; independent manual process review pending.',
        'Reversible settings, reset and focus paths exercised; real screen-reader validation pending.'
      ][index],
      evidence: ['output/browser-evidence.json'], tools: { browser: browser.browser }
    })) : [];
    const teachingEvidence = browser.pitfalls.find(item => item.locale === locale && item.mode === mode);
    scopes.push({ scope, level, conformance: mode === 'X' ? 'not-conformant' : 'not-determined',
      teachingEvidence, readerEvidence: 'output/reader-evidence.json', criteria, sChecks });
  }
}
const result = {
  schemaVersion: 1, date, wcag: '2.2', skill: { repository: 'oliverseges/wcag-skill', tag: 'v0.1.1', ...skill.dependencies },
  policy: 'Targets only. No full-page, shell, complete-process or S conformance claim.',
  automation: { routes: browser.routes.length, journeys: browser.journeys.length,
    scans: browser.scans.length, expectedExampleFindings: browser.expectedFindings.length,
    unexpectedErrors: browser.unexpectedFindings.length, faults: browser.faults.length,
    htmlcsWarnings: browser.scans.flatMap(scan => scan.pa11y?.issues || []).filter(issue => issue.type === 'warning').length,
    axeIncompleteRules: [...new Set(browser.scans.flatMap(scan => scan.axe.incomplete.map(rule => rule.id)))] },
  scopes
};
await writeFile('output/criterion-ledgers.json', JSON.stringify(result, null, 2));
console.log(`Recorded ${scopes.length} explicit target ledgers; no manual criterion is inferred passed from automation.`);
