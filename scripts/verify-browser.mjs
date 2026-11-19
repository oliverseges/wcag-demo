import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { allRoutes, modes, routePath } from '../src/routes.mjs';
import { locales } from '../src/i18n/locales.mjs';
import { tagsFor } from '../.agents/skills/wcag-pa11y-audit/scripts/criteria.mjs';
import { message } from '../src/i18n/messages.mjs';

const skillRequire = createRequire(new URL('../.agents/skills/wcag-pa11y-audit/package.json', import.meta.url));
const { default: puppeteer } = await import(pathToFileURL(skillRequire.resolve('puppeteer')).href);
const { default: axe } = await import(pathToFileURL(skillRequire.resolve('axe-core')).href);
const { default: pa11y } = await import(pathToFileURL(skillRequire.resolve('pa11y')).href);

const base = process.argv.slice(2).find(argument => !argument.startsWith('--')) || 'http://127.0.0.1:4174';
const layoutOnly = process.argv.includes('--layout-only');
const out = layoutOnly ? 'output/layout-evidence.json' : 'output/browser-evidence.json';
const report = { date: new Date().toISOString(), base, routes: [], journeys: [], scans: [], responsive: [], pitfalls: [],
  limits: ['Real screen-reader and competent language review not performed.', 'Automated rule results are not criterion conclusions.'],
  faults: [] };
await mkdir('output/playwright', { recursive: true });
const browser = await puppeteer.launch({ headless: true });
report.browser = await browser.version();
const page = await browser.newPage();
// Scanner injection only: the deployed policy stays intact and is checked separately.
await page.setBypassCSP(true);
report.scannerCspBypass = true;
const consoleErrors = [];
page.on('pageerror', error => consoleErrors.push(error.message));

async function open(path, status = 200) {
  const response = await page.goto(base + path, { waitUntil: 'load' });
  assert.equal(response.status(), status, path);
  await page.waitForSelector('#open-effects');
}

async function scan(scope, level, includePa11y = false) {
  await page.addScriptTag({ content: axe.source });
  const results = await page.evaluate(async tags => window.axe.run(document, {
    runOnly: { type: 'tag', values: tags }
  }), tagsFor(level));
  const item = { scope, level, url: page.url(), axe: results, pa11y: null };
  if (includePa11y) {
    item.pa11y = await pa11y(page.url(), { browser, page, ignoreUrl: true,
      standard: `WCAG2${level === 'S' ? 'AAA' : level}`, runners: ['htmlcs'],
      includeWarnings: true, includeNotices: true, timeout: 30000 });
  }
  report.scans.push(item);
}

async function click(selector) {
  await page.click(selector);
  await new Promise(resolve => setTimeout(resolve, 25));
}

async function field(selector, value) {
  await page.$eval(selector, (element, value) => {
    element.value = value;
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

function contrast(foreground, background) {
  const luminance = color => color.match(/[\d.]+/g).slice(0, 3).map(Number).map(value => value / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + .05) / (values[1] + .05);
}

try {
  await page.setViewport({ width: 1440, height: 1000 });
  if (!layoutOnly) {
  // Every generated route is loaded independently, not inferred from one locale.
  for (const route of allRoutes()) {
    const path = routePath(route);
    await open(path);
    const observed = await page.evaluate(() => ({
      lang: document.documentElement.lang, dir: document.documentElement.dir,
      headings: document.querySelectorAll('h1').length, main: document.querySelectorAll('main').length,
      overflow: document.documentElement.scrollWidth > innerWidth,
      title: document.title, replacement: document.body.textContent.includes('\uFFFD')
    }));
    assert.equal(observed.lang, route.locale);
    assert.equal(observed.dir, route.locale === 'ar' ? 'rtl' : 'ltr');
    assert.equal(observed.headings, 1);
    assert.equal(observed.main, 1);
    assert.equal(observed.replacement, false);
    assert.equal(observed.overflow, false, `Desktop overflow: ${path}`);
    report.routes.push({ path, ...observed });
  }
  console.log(`Independent route loads passed: ${report.routes.length}`);
  for (const locale of locales) {
    for (const mode of modes) {
      const route = { locale: locale.code, mode, page: 'listing' };
      await open(routePath(route));
      const observedPitfalls = await page.evaluate(() => {
        const copy = getComputedStyle(document.querySelector('.hero-description'));
        const target = document.querySelector('#filters button[type="reset"]').getBoundingClientRect();
        return { foreground: copy.color, background: getComputedStyle(document.body).backgroundColor,
          fontSize: parseFloat(copy.fontSize), fontWeight: copy.fontWeight,
          target: { width: target.width, height: target.height },
          shellColor: getComputedStyle(document.querySelector('.lab-header')).color,
          shellFilter: getComputedStyle(document.querySelector('.lab-header')).filter };
      });
      const ratio = contrast(observedPitfalls.foreground, observedPitfalls.background);
      assert.ok(observedPitfalls.fontSize < 24 && Number(observedPitfalls.fontWeight) < 700);
      if (['X', 'A'].includes(mode)) assert.ok(ratio < 4.5);
      else if (mode === 'AA') assert.ok(ratio >= 4.5 && ratio < 7);
      else assert.ok(ratio >= 7);
      if (['X', 'A'].includes(mode)) assert.ok(observedPitfalls.target.height < 24 && observedPitfalls.target.width >= 18);
      else assert.ok(observedPitfalls.target.width >= 24 && observedPitfalls.target.height >= 24);
      if (mode === 'AA') assert.ok(observedPitfalls.target.height < 44);
      else if (['AAA', 'S'].includes(mode)) assert.ok(observedPitfalls.target.width >= 44 && observedPitfalls.target.height >= 44);
      assert.equal(observedPitfalls.shellColor, 'rgb(37, 41, 31)');
      assert.equal(observedPitfalls.shellFilter, 'none');
      report.pitfalls.push({ locale: locale.code, mode, ratio, ...observedPitfalls });
      await page.select('#category', 'workshop');
      assert.equal(await page.$$eval('.event-card:not([hidden])', cards => cards.length), 1);
      await field('#search', 'no-matching-experience-xyz');
      assert.equal(await page.$eval('#empty', element => element.hidden), false);
      await click('#filters button[type="reset"]');
      assert.equal(await page.$$eval('.event-card:not([hidden])', cards => cards.length), 3);
      await scan(`${locale.code}/${mode}:listing`, mode === 'X' ? 'A' : mode, true);
      await click('.event-card h3 a');
      await click('.detail-copy .button');
      assert.equal(new URL(page.url()).pathname, routePath({ ...route, page: 'book', id: 'paper-workshop' }));
      const labels = await page.$$eval('#booking input, #booking select', fields => fields.map(field => ({
        id: field.id, labels: field.labels.length
      })));
      assert.ok(labels.every(field => field.labels === (mode === 'X' ? 0 : 1)), JSON.stringify(labels));
      await click('#booking button[type="submit"]');
      assert.equal(await page.$eval('#errors', element => element === document.activeElement), true);
      await scan(`${locale.code}/${mode}:errors`, mode === 'X' ? 'A' : mode);
      await field('#name', 'Example Guest');
      await field('#email', 'invalid');
      await field('#quantity', '2');
      await click('#booking button[type="submit"]');
      assert.equal(await page.$eval('#name', element => element.value), 'Example Guest');
      assert.equal(await page.$eval('#quantity', element => element.value), '2');
      await field('#email', 'guest@example.com');
      await click('#booking button[type="submit"]');
      assert.ok(page.url().includes('/review/'));
      await scan(`${locale.code}/${mode}:review`, mode === 'X' ? 'A' : mode);
      await click('.booking-form a[data-route]');
      assert.equal(await page.$eval('#email', element => element.value), 'guest@example.com');
      await click('#booking button[type="submit"]');
      await click('#confirm button');
      assert.ok(page.url().includes('/confirmation/'));
      assert.ok(!page.url().includes('guest') && !page.url().includes('?'));
      await scan(`${locale.code}/${mode}:confirmation`, mode === 'X' ? 'A' : mode);
      await page.goBack();
      await page.waitForSelector('#confirm');
      await page.goForward();
      await page.waitForSelector('#new-booking');
      await page.reload({ waitUntil: 'networkidle0' });
      assert.equal(await page.$('#new-booking'), null, 'Refresh must not invent a confirmation');
      report.journeys.push({ locale: locale.code, mode, result: 'passed' });
      console.log(`Journey passed: ${locale.code}/${mode}`);
    }
  }

  // Stable task state across locale/mode changes.
  await open('/AA/book/paper-workshop');
  await field('#name', 'Example Guest');
  await field('#email', 'guest@example.com');
  await page.select('#locale', 'ar');
  await click('.mode-switch a[href="/ar/S/book/paper-workshop"]');
  assert.equal(await page.$eval('#email', element => element.value), 'guest@example.com');
  await click('#booking button[type="submit"]');
  await page.goBack();
  await page.waitForSelector('#booking');
  assert.equal(await page.$eval('#name', element => element.value), 'Example Guest');

  // All individual illustrations, shell isolation, native dialog return and Escape.
  for (const effect of ['blur', 'contrast', 'dim', 'field', 'images', 'protan', 'deutan', 'tritan', 'keyboard', 'motor']) {
    await click('#open-effects');
    if (['protan', 'deutan', 'tritan'].includes(effect)) await page.select('#effect', effect);
    else await click(`#effect-${effect}`);
    await click('#close-effects');
    assert.equal(await page.$eval('#open-effects', element => element === document.activeElement), true);
    assert.equal(await page.$eval('.lab-header', element => getComputedStyle(element).filter), 'none');
    await page.keyboard.press('Escape');
    assert.equal(await page.$eval('#demo-surface', element => element.dataset.effects), '');
  }
  await click('#open-effects');
  await click('#effect-keyboard');
  await click('#close-effects');
  const before = page.url();
  await click('.brand-link');
  assert.equal(page.url(), before, 'Demo pointer must be blocked in keyboard practice');
  await page.focus('.brand-link');
  await page.keyboard.press('Enter');
  assert.ok(page.url().endsWith('/ar/S'), 'Keyboard links must remain usable');
  await page.keyboard.press('Escape');

  // Explicit speech-unavailable path, without pretending to test a real screen reader.
  await page.evaluate(() => { speechSynthesis.getVoices = () => []; });
  await click('#open-effects');
  await click('#speech-start');
  assert.ok(await page.$eval('#speech-status', element => element.textContent.length > 0));
  await page.keyboard.press('Escape');
  assert.equal(await page.$eval('#open-effects', element => element === document.activeElement), true);
  }

  for (const code of ['en', 'ar', 'de', 'ja', 'zh-Hans']) {
    for (const width of [1440, 390, 320]) {
      await page.setViewport({ width, height: 900 });
      await open(routePath({ locale: code, mode: 'S', page: 'listing' }));
      await click('#open-effects');
      await page.select('#text-scale', '200');
      await click('#s-spacing');
      await click('#s-clutter');
      await click('#s-targets');
      await click('#close-effects');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      if (overflow) console.log(await page.evaluate(() => [...document.querySelectorAll('body *')].filter(element => {
        const rect = element.getBoundingClientRect();
        return rect.width && (rect.right > innerWidth + 1 || rect.left < -1);
      }).map(element => ({ tag: element.tagName, class: element.className, width: element.getBoundingClientRect().width })).slice(0, 20)));
      assert.equal(overflow, false, `Responsive overflow: ${code}/${width}`);
      const targets = await page.$$eval('a,button,input,select',
        elements => elements.filter(element => element.getClientRects().length).map(element => ({
          tag: element.tagName, width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height
        })));
      assert.ok(targets.every(target => target.width >= 55.9 && target.height >= 55.9), JSON.stringify(targets));
      const responsive = { locale: code, width, applicationScale: 200, spacing: true, clutter: true, targets };
      report.responsive.push(responsive);
      if (width === 390 || (code === 'en' && width === 1440)) {
        await page.screenshot({ path: `output/playwright/${code}-s-${width}.png`, fullPage: true });
      }
      if (width === 320) {
        await click('.event-card h3 a');
        await click('.detail-copy .button');
        await click('#booking button[type="submit"]');
        assert.ok(await page.$('#errors'));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${code}:mobile errors`);
        await field('#name', 'Example Guest');
        await field('#email', 'guest@example.com');
        await click('#booking button[type="submit"]');
        await click('.booking-form a[data-route]');
        assert.equal(await page.$eval('#name', element => element.value), 'Example Guest');
        await click('#booking button[type="submit"]');
        await click('#confirm button');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${code}:mobile confirmation`);
        responsive.completeJourney = 'passed';
      }
    }
  }
  await page.setViewport({ width: 390, height: 844 });
  await open('/ar/intro');
  await page.screenshot({ path: 'output/playwright/ar-intro-mobile.png', fullPage: true });
  await page.setViewport({ width: 1440, height: 1000 });
  await open('/intro');
  await page.screenshot({ path: 'output/playwright/intro-desktop.png', fullPage: true });
  await scan('en:intro', 'AAA', true);
  await open('/S');
  await page.screenshot({ path: 'output/playwright/s-desktop.png', fullPage: true });
  await click('#open-effects');
  await scan('en:S-dialog', 'S', true);
  await page.screenshot({ path: 'output/playwright/effects-dialog.png', fullPage: true });
  await click('#s-targets');
  await click('#reader-start');
  await click('#reader-panel summary');
  await scan('en:S-reader', 'S', true);
  await page.keyboard.press('Escape');
  await open('/ar/AAA/book/paper-workshop');
  await click('#open-effects');
  await click('#reader-start');
  await page.focus('#name');
  await scan('ar:AAA-reader', 'AAA', true);
  await open('/ar/not-a-page', 404);
  await scan('ar:notfound', 'AAA', true);
  assert.deepEqual(consoleErrors, []);
} catch (error) {
  report.faults.push({ name: error.name, message: error.message, url: page.url(), stack: error.stack });
  console.error(error);
  process.exitCode = 1;
} finally {
  report.completedAt = new Date().toISOString();
  report.consoleErrors = consoleErrors;
  report.automatedFindings = report.scans.flatMap(scan => [
    ...scan.axe.violations.map(violation => ({
      scope: scan.scope, engine: 'axe', id: violation.id, nodes: violation.nodes.length,
      expected: scan.scope.includes('/X:') &&
        ['label', 'select-name', 'image-alt', 'link-name', 'button-name'].includes(violation.id) &&
        violation.nodes.every(node => /id="(?:name|email|quantity)"|<img |class="art-link"|type="reset"/.test(node.html))
    })),
    ...(scan.pa11y?.issues || []).filter(issue => issue.type === 'error').map(issue => ({
      scope: scan.scope, engine: 'pa11y', code: issue.code, selector: issue.selector,
      expected: scan.scope.endsWith('/X:listing') &&
        /(?:H37|F65|H30|H91\.Button\.Name|H91\.Input[^.]*\.Name)/.test(issue.code) &&
        /#filters|#main|#experiences|^#event-(?:paper-workshop|common-threads|after-hours) > a:nth-child\(1\)$/.test(issue.selector)
    }))
  ]);
  report.expectedFindings = report.automatedFindings.filter(finding => finding.expected);
  report.unexpectedFindings = report.automatedFindings.filter(finding => !finding.expected);
  if (report.unexpectedFindings.length) process.exitCode = 1;
  await writeFile(out, JSON.stringify(report, null, 2));
  await browser.close();
  console.log(`Evidence: ${out}; routes=${report.routes.length}; journeys=${report.journeys.length}; scans=${report.scans.length}; expected=${report.expectedFindings.length}; unexpected=${report.unexpectedFindings.length}; faults=${report.faults.length}`);
}
