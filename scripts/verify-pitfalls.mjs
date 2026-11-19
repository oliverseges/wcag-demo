import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import { locales } from '../src/i18n/locales.mjs';
import { modes, routePath } from '../src/routes.mjs';

const require = createRequire(new URL('../.agents/skills/wcag-pa11y-audit/package.json', import.meta.url));
const { default: puppeteer } = await import(pathToFileURL(require.resolve('puppeteer')).href);
const base = process.argv[2] || 'http://127.0.0.1:4174';
await mkdir('output/playwright', { recursive: true });
const browser = await puppeteer.launch({ headless: true });
const report = { date: new Date().toISOString(), base, cspBypass: false, cases: [] };
try {
  const page = await browser.newPage();
  await page.setBypassCSP(false);
  for (const locale of locales) {
    for (const mode of modes) {
      for (const width of [1440, 390, 320]) {
        await page.setViewport({ width, height: 900 });
        const path = routePath({ locale: locale.code, mode, page: 'listing' });
        assert.equal((await page.goto(base + path)).status(), 200);
        await page.waitForSelector('#open-effects');
        const observed = await page.evaluate(() => {
          const button = document.querySelector('#filters button[type="reset"]').getBoundingClientRect();
          const modes = [...document.querySelectorAll('.mode-link')].map(element => element.getBoundingClientRect());
          return {
            overflow: document.documentElement.scrollWidth > innerWidth,
            reset: { width: button.width, height: button.height },
            shellTargets: modes.map(rect => ({ width: rect.width, height: rect.height })),
            description: document.querySelector('.mode-explanation').textContent,
            shellColor: getComputedStyle(document.querySelector('.lab-header')).color,
            copyColor: getComputedStyle(document.querySelector('.hero-description')).color
          };
        });
        assert.equal(observed.overflow, false, `${path}/${width}`);
        const minimum = ['AAA', 'S'].includes(mode) ? 44 : 24;
        assert.ok(observed.reset.width >= minimum && observed.reset.height >= minimum);
        if (minimum === 24) assert.ok(observed.reset.height < 44);
        assert.ok(observed.shellTargets.every(rect => rect.width >= 44 && rect.height >= 44));
        assert.equal(observed.shellColor, 'rgb(37, 41, 31)');
        assert.ok(observed.description.includes(mode));
        if (locale.code === 'en' && width === 1440 && ['X', 'A', 'AA', 'AAA', 'S'].includes(mode)) {
          await page.screenshot({ path: `output/playwright/revision-${mode}-desktop.png`, fullPage: true });
        }
        if (locale.code === 'ar' && width === 390 && mode === 'AA') {
          await page.screenshot({ path: 'output/playwright/revision-ar-AA-mobile.png', fullPage: true });
        }
        await page.goto(base + routePath({ locale: locale.code, mode, page: 'book', id: 'paper-workshop' }));
        await page.waitForSelector('#booking fieldset:not([disabled])');
        const labels = await page.$$eval('#booking input, #booking select', fields => fields.map(field => ({
          id: field.id, count: field.labels.length
        })));
        assert.ok(labels.every(field => field.count === (mode === 'X' ? 0 : 1)));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        report.cases.push({ locale: locale.code, mode, width, ...observed, labels });
      }
    }
  }
  report.result = 'passed';
} catch (error) {
  report.result = 'failed';
  report.error = error.message;
  throw error;
} finally {
  await browser.close();
  await mkdir('output', { recursive: true });
  await writeFile('output/pitfall-responsive-evidence.json', JSON.stringify(report, null, 2));
}
console.log(`${report.cases.length} non-bypassed locale/view/viewport boundary cases passed.`);
