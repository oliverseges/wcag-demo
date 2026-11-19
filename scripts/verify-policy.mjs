import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';

const require = createRequire(new URL('../.agents/skills/wcag-pa11y-audit/package.json', import.meta.url));
const { default: puppeteer } = await import(pathToFileURL(require.resolve('puppeteer')).href);
const base = process.argv[2] || 'http://127.0.0.1:4174';
const label = process.argv[3] || 'local';
if (!['local', 'preview', 'production'].includes(label)) throw new Error('Use local, preview or production evidence label.');
const out = label === 'local' ? 'output/policy-evidence.json' : `output/policy-${label}-evidence.json`;
const browser = await puppeteer.launch({ headless: true });
const report = { date: new Date().toISOString(), base, browser: await browser.version(), cspBypass: false, checks: [] };
try {
  const page = await browser.newPage();
  await page.setBypassCSP(false);
  const response = await page.goto(`${base}/S/book/paper-workshop`);
  assert.match(response.headers()['content-security-policy'], /script-src 'self';/);
  await page.waitForSelector('#booking fieldset:not([disabled])');
  await page.type('#name', 'Example Guest');
  await page.type('#email', 'guest@example.com');
  await page.select('#quantity', '2');
  await page.click('#open-effects');
  await page.select('#text-scale', '200');
  await page.click('#s-spacing');
  await page.click('#s-clutter');
  await page.click('#s-targets');
  await page.click('#settings-reset');
  await page.click('#close-effects');
  assert.equal(await page.$eval('#name', element => element.value), 'Example Guest');
  assert.equal(await page.$eval('#quantity', element => element.value), '2');
  report.checks.push('Enforced-CSP interactive boot and settings reset retain valid booking values.');

  const posts = [];
  page.on('request', request => { if (request.method() !== 'GET') posts.push(request.url()); });
  await page.click('#booking button[type=submit]');
  await page.waitForSelector('#confirm');
  await page.click('#confirm button');
  assert.ok(page.url().endsWith('/confirmation/paper-workshop'));
  assert.equal(new URL(page.url()).search, '');
  assert.deepEqual(posts, []);
  assert.deepEqual(await page.evaluate(() => [Object.keys(localStorage), Object.keys(sessionStorage)]), [[], []]);
  report.checks.push('Complete synthetic process under enforced CSP: no submission request, personal-data URL or browser storage.');

  await page.click('#open-effects');
  await page.click('#reset');
  assert.equal(await page.$('#confirm'), null);
  await page.goto(`${base}/S/book/paper-workshop`);
  await page.waitForSelector('#booking fieldset:not([disabled])');
  assert.equal(await page.$eval('#name', element => element.value), '');
  report.checks.push('Reset and fresh deep link cannot fabricate or restore entered values.');

  await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.inlinePolicyProbe = true';
    document.head.append(script);
  });
  assert.equal(await page.evaluate(() => window.inlinePolicyProbe), undefined);
  report.checks.push('Production script-src blocks an untrusted inline script; CSP was not bypassed.');

  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(`${base}/ar/S`);
  await page.waitForSelector('#open-effects');
  assert.equal(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
  assert.equal(await page.$eval('html', element => getComputedStyle(element).scrollBehavior), 'auto');
  await page.addStyleTag({ content: '#demo-surface * { line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important } #demo-surface p { margin-block-end:2em!important }' });
  await page.setViewport({ width: 320, height: 900 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  report.checks.push('Arabic 320px reflow with user text spacing and emulated reduced-motion preference.');

  const noJs = await browser.newPage();
  await noJs.setJavaScriptEnabled(false);
  await noJs.goto(`${base}/S/book/paper-workshop`);
  assert.ok(await noJs.$('#booking fieldset[disabled]'));
  report.checks.push('No-JavaScript booking controls disabled: no native GET form leakage.');
  report.result = 'passed';
} catch (error) {
  report.result = 'technical-error';
  report.error = error.message;
  throw error;
} finally {
  await browser.close();
  await mkdir('output', { recursive: true });
  await writeFile(out, JSON.stringify(report, null, 2));
}
console.log(`${report.checks.length} enforced-policy/privacy checks passed.`);
