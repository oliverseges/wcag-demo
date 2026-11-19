import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import { locales } from '../src/i18n/locales.mjs';

const require = createRequire(new URL('../.agents/skills/wcag-pa11y-audit/package.json', import.meta.url));
const { default: puppeteer } = await import(pathToFileURL(require.resolve('puppeteer')).href);
const base = process.argv[2] || 'http://127.0.0.1:4174';
const browser = await puppeteer.launch({ headless: true });
const report = { date: new Date().toISOString(), base, cspBypass: false, cases: [],
  limitation: 'Voice routing uses deterministic local-voice test doubles; this is not evidence of installed voice quality or real AT.' };
await mkdir('output/playwright', { recursive: true });
try {
  const page = await browser.newPage();
  await page.setBypassCSP(false);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.evaluateOnNewDocument(() => {
    window.__spoken = [];
    window.__voices = [
      { lang: 'en-US', name: 'Test English', localService: true },
      { lang: 'fr-FR', name: 'Test French', localService: true },
      { lang: 'ja-JP', name: 'Test Japanese', localService: true },
      { lang: 'ar-SA', name: 'Test Arabic', localService: true }
    ];
    let token = 0;
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => window.__voices,
      cancel: () => { token++; },
      speak: utterance => { const current = token; window.__spoken.push({ text: utterance.text, lang: utterance.lang });
        setTimeout(() => { if (current === token) utterance.onend?.(); }, 0); }
    } });
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  });
  for (const locale of locales) {
    for (const mode of ['X', 'AAA']) {
      const prefix = locale.code === 'en' ? '' : `/${locale.code}`;
      await page.goto(`${base}${prefix}/${mode}/book/paper-workshop`);
      await page.waitForSelector('#reader-start');
      const observed = await page.evaluate(async () => {
        const api = await import('/src/reader.mjs');
        const fields = [...document.querySelectorAll('#booking input,#booking select')].map(element => {
          const item = api.describeElement(element);
          return { id: element.id, name: item.name, language: item.language, states: item.states };
        });
        return { fields, htmlLang: document.documentElement.lang };
      });
      assert.equal(observed.htmlLang, locale.code);
      assert.ok(observed.fields.every(field => field.name.length === 0) === (mode === 'X'));
      assert.ok(observed.fields.every(field => field.language === (mode === 'X' ? 'en' : locale.code)));
      await page.click('#open-effects');
      await page.click('#reader-start');
      assert.equal(await page.$eval('#reader-pad', element => element === document.activeElement), true);
      await page.keyboard.press('f');
      assert.ok(await page.$eval('#reader-caption', element => element.textContent.length > 0));
      await page.keyboard.down('Shift');
      await page.keyboard.press('f');
      await page.keyboard.up('Shift');
      await page.keyboard.press('h');
      await page.waitForFunction(() => document.querySelector('.reader-highlight')?.matches('h1,h2,h3'));
      await page.keyboard.press('l');
      await page.focus('#name');
      await page.waitForFunction(() => document.querySelector('#name').classList.contains('reader-highlight'));
      const following = await page.$eval('#reader-panel', element => element.dataset.language);
      assert.equal(following, mode === 'X' ? 'en' : locale.code);
      await page.keyboard.press('Tab');
      await page.waitForFunction(() => document.activeElement?.id === 'email' &&
        document.querySelector('#email').classList.contains('reader-highlight'));
      await page.keyboard.press('Escape');
      assert.equal(await page.$eval('#reader-panel', element => element.hidden), true);
      assert.equal(await page.$eval('#open-effects', element => element === document.activeElement), true);
      assert.equal(await page.$$eval('.reader-highlight', elements => elements.length), 0);
      assert.equal(await page.$eval('#reader-log', element => element.children.length), 0);
      report.cases.push({ locale: locale.code, mode, ...observed, focusedLanguage: following });
    }
  }
  report.layouts = [];
  for (const locale of ['en', 'ar']) {
    for (const mode of ['X', 'A', 'AA', 'AAA', 'S']) {
      for (const width of [1440, 390, 320]) {
        await page.setViewport({ width, height: 900 });
        await page.goto(`${base}${locale === 'en' ? '' : `/${locale}`}/${mode}/book/paper-workshop`);
        await page.waitForSelector('#reader-start');
        await page.click('#open-effects');
        if (mode === 'S') await page.click('#s-targets');
        await page.click('#reader-start');
        await page.focus('#name');
        const layout = await page.evaluate(() => {
          const panel = document.querySelector('#reader-panel').getBoundingClientRect();
          const overlaps = element => {
            const rect = element.getBoundingClientRect();
            return rect.left < panel.right && rect.right > panel.left && rect.top < panel.bottom && rect.bottom > panel.top;
          };
          const field = document.querySelector('#name').getBoundingClientRect();
          return {
            overflow: document.documentElement.scrollWidth > innerWidth,
            shellOverlap: [...document.querySelectorAll('.source-links,.lab-trigger')].some(overlaps),
            fieldAbovePanel: field.bottom < panel.top,
            fieldBottom: field.bottom, panelTop: panel.top, scrollY,
            targets: [...document.querySelectorAll('#reader-panel button,#reader-panel select,#reader-panel input')]
              .map(element => { const rect = element.getBoundingClientRect(); return { width: rect.width, height: rect.height }; })
          };
        });
        report.layouts.push({ locale, mode, width, ...layout });
        assert.equal(layout.overflow, false);
        assert.equal(layout.shellOverlap, false);
        assert.equal(layout.fieldAbovePanel, true, JSON.stringify({ locale, mode, width, ...layout }));
        assert.ok(layout.targets.every(rect => rect.width >= (mode === 'S' ? 56 : 24) && rect.height >= (mode === 'S' ? 56 : 24)));
        await page.keyboard.press('Escape');
      }
    }
  }
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${base}/ar/AAA/events/paper-workshop`);
  await page.waitForSelector('#reader-start');
  const languageOrder = await page.evaluate(async () => {
    const api = await import('/src/reader.mjs');
    const items = api.collectReaderItems(document.querySelector('#demo-surface'));
    return items.filter(item => /Bienvenue|ようこそ/.test(item.name)).map(item => ({ name: item.name, language: item.language }));
  });
  assert.deepEqual(languageOrder.map(item => item.language), ['fr', 'ja']);
  await page.click('#open-effects');
  await page.click('#reader-start');
  // Focus the fixed sample through actual reader next actions until it is reached.
  for (let index = 0; index < 140; index++) {
    if ((await page.$eval('#reader-caption', element => element.textContent)).includes('Bienvenue')) break;
    await page.click('[data-reader-action="next"]');
  }
  await page.waitForFunction(() => window.__spoken.some(item => item.text.includes('Bienvenue') && item.lang === 'fr-FR'));
  await page.click('[data-reader-action="next"]');
  await page.waitForFunction(() => window.__spoken.some(item => item.text.includes('ようこそ') && item.lang === 'ja-JP'));
  await page.screenshot({ path: 'output/playwright/reader-AAA-language.png', fullPage: true });
  await page.keyboard.press('Escape');
  await page.goto(`${base}/ar/X/events/paper-workshop`);
  await page.waitForSelector('#reader-start');
  const wrongLanguage = await page.evaluate(async () => {
    const api = await import('/src/reader.mjs');
    return api.collectReaderItems(document.querySelector('#demo-surface')).filter(item =>
      /Bienvenue|ようこそ/.test(item.name)).map(item => ({ name: item.name, language: item.language }));
  });
  assert.deepEqual(wrongLanguage.map(item => item.language), ['en', 'en']);
  await page.click('#open-effects');
  await page.click('#reader-start');
  for (let index = 0; index < 140; index++) {
    if ((await page.$eval('#reader-caption', element => element.textContent)).includes('Bienvenue')) break;
    await page.click('[data-reader-action="next"]');
  }
  await page.waitForFunction(() => window.__spoken.some(item => item.text.includes('Bienvenue') && item.lang === 'en-US'));
  assert.equal(await page.$eval('#reader-caption', element =>
    [...element.querySelectorAll('span')].find(span => span.textContent.includes('Bienvenue')).lang), 'fr');
  await page.evaluate(() => { window.__voices = []; });
  await page.click('[data-reader-action="next"]');
  assert.ok(await page.$eval('#reader-voice-status', element => element.textContent.length > 0));
  assert.equal(await page.$eval('#reader-panel', element => element.dataset.voiceLanguage), '');
  await page.screenshot({ path: 'output/playwright/reader-X-language.png', fullPage: true });
  await page.keyboard.press('Escape');
  await page.goto(`${base}/AAA`);
  await page.waitForSelector('#reader-start');
  const nameCases = await page.evaluate(async () => {
    const { describeElement } = await import('/src/reader.mjs');
    const fixture = document.createElement('section');
    fixture.innerHTML = '<span id="test-label">Labelled name</span><button aria-labelledby="test-label">Visual</button>' +
      '<button aria-label="ARIA name">Visual</button><label for="fixture-input">Native label</label><input id="fixture-input">' +
      '<img src="/assets/paper.svg" alt="Image name"><button title="Title name"></button><button></button>';
    document.querySelector('#main').append(fixture);
    const output = [...fixture.querySelectorAll('button,input,img')].map(element => {
      const item = describeElement(element); return { name: item.name, role: item.role };
    });
    fixture.remove();
    return output;
  });
  assert.deepEqual(nameCases.map(item => item.name),
    ['Labelled name', 'ARIA name', 'Native label', 'Image name', 'Title name', '']);
  const states = await page.evaluate(async () => {
    const { describeElement } = await import('/src/reader.mjs');
    const fixture = document.createElement('section');
    fixture.innerHTML = '<button aria-expanded="true" aria-pressed="false" disabled>Toggle</button>' +
      '<input type="checkbox" checked required aria-invalid="true"><a href="/" aria-current="page">Current</a>';
    document.querySelector('#main').append(fixture);
    const output = [...fixture.children].map(element => describeElement(element).states);
    fixture.remove();
    return output;
  });
  assert.deepEqual(states, [['expanded', 'not-pressed', 'disabled'], ['required', 'invalid', 'checked'], ['current']]);
  report.states = states;
  report.foreignPassages = { correct: languageOrder, xWrong: wrongLanguage };
  report.namePrecedence = nameCases;
  assert.deepEqual(errors, []);
  report.result = 'passed';
} catch (error) {
  report.result = 'failed'; report.error = error.message; throw error;
} finally {
  await browser.close();
  await writeFile('output/reader-evidence.json', JSON.stringify(report, null, 2));
}
console.log(`${report.cases.length} locale/view semantic-reader cases plus name, voice, escape and language regressions passed.`);
