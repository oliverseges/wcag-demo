import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import { locales } from '../src/i18n/locales.mjs';
import { effectiveAim } from '../src/aim.mjs';

const require = createRequire(new URL('../.agents/skills/wcag-pa11y-audit/package.json', import.meta.url));
const { default: puppeteer } = await import(pathToFileURL(require.resolve('puppeteer')).href);
const base = process.argv[2] || 'http://127.0.0.1:4174';
const report = { date: new Date().toISOString(), base, cspBypass: false, anchors: [], combinations: [], aiming: [] };
const browser = await puppeteer.launch({ headless: true });
await mkdir('output/playwright', { recursive: true });
try {
  const page = await browser.newPage();
  await page.setBypassCSP(false);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  async function open(path) {
    assert.equal((await page.goto(base + path)).status(), 200);
    await page.waitForSelector('#reader-start');
  }
  const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  report.topPosition = [];
  for (const width of [1280, 390]) {
    await page.setViewport({ width, height: 720 });
    await open('/X');
    for (const mode of ['AAA', 'X']) {
      await page.click(`.mode-switch a[href="/${mode}"]`);
      await settle();
      const top = await page.evaluate(() => scrollY);
      assert.equal(top, 0);
      report.topPosition.push({ width, mode, scrollY: top });
    }
    await page.evaluate(() => window.scrollTo(0, 16));
    await page.click('.mode-switch a[href="/AAA"]');
    await settle();
    assert.equal(await page.evaluate(() => scrollY), 0);
  }
  for (const locale of ['en', 'ar']) {
    const prefix = locale === 'en' ? '' : `/${locale}`;
    for (const width of [1440, 390]) {
      await page.setViewport({ width, height: 500 });
      for (const [path, selector] of [['', '#event-paper-workshop-title'],
        ['/events/paper-workshop', '#event-description'], ['/book/paper-workshop', '#email']]) {
        await open(`${prefix}/AAA${path}`);
        if (path.includes('/book/')) await page.type('#name', 'Example Guest');
        await page.$eval(selector, element => {
          const header = document.querySelector('.lab-header');
          const line = Math.max(24, document.querySelector('.mode-switch').getBoundingClientRect().bottom + 24,
            getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().bottom + 24 : 0);
          window.scrollTo(0, element.getBoundingClientRect().top + scrollY - line);
        });
        for (const mode of ['X', 'AAA']) {
          const before = await page.$eval(selector, element => element.getBoundingClientRect().top);
          const beforeY = await page.evaluate(() => scrollY);
          await page.click(`.mode-switch a[href="${prefix}/${mode}${path}"]`);
          await settle();
          const after = await page.$eval(selector, element => element.getBoundingClientRect().top);
          const focus = await page.$eval('.mode-switch [aria-current]', element => element === document.activeElement);
          report.anchors.push({ locale, width, path, mode, beforeY, before, after, focus });
          assert.ok(Math.abs(after - before) <= 3, JSON.stringify(report.anchors.at(-1)));
          assert.equal(focus, true);
          if (path.includes('/book/')) assert.equal(await page.$eval('#name', element => element.value), 'Example Guest');
        }
      }
    }
  }
  await page.setViewport({ width: 1440, height: 900 });
  for (const mode of ['X', 'AAA', 'S']) {
    await open(`/${mode}`);
    await page.select('#category', 'workshop');
    await page.click('#open-effects');
    await page.click('#effect-motor');
    await page.click('#close-effects');
    await page.$eval('#filters button[type="reset"]', element => element.scrollIntoView({ block: 'center' }));
    const rect = await page.$eval('#filters button[type="reset"]', element => {
      const box = element.getBoundingClientRect();
      return { x: box.x, y: box.y, width: box.width, height: box.height };
    });
    const physical = { x: Math.round((rect.x + rect.width / 2) / 8) * 8,
      y: Math.round((rect.y + rect.height / 2) / 8) * 8 };
    const effective = effectiveAim(physical.x, physical.y);
    assert.equal(effective.x - physical.x, 18);
    assert.equal(effective.y - physical.y, 10);
    await page.mouse.move(physical.x, physical.y);
    await page.screenshot({ path: `output/playwright/aim-${mode}.png`, fullPage: false });
    await page.mouse.click(physical.x, physical.y);
    const count = await page.$$eval('.event-card:not([hidden])', elements => elements.length);
    assert.equal(count, mode === 'X' ? 1 : 3);
    // Every tested target remains reachable despite the coarse grid.
    const compensated = { x: Math.ceil((rect.x + 2 - 18) / 8) * 8,
      y: Math.ceil((rect.y + 2 - 10) / 8) * 8 };
    await page.mouse.click(compensated.x, compensated.y);
    assert.equal(await page.$$eval('.event-card:not([hidden])', elements => elements.length), 3);
    await page.select('#category', 'workshop');
    await page.focus('#filters button[type="reset"]');
    await page.keyboard.press('Enter');
    assert.equal(await page.$$eval('.event-card:not([hidden])', elements => elements.length), 3);
    await page.mouse.move(10, 10);
    assert.equal(await page.$eval('#effective-pointer', element => element.hidden), true);
    await page.click('#open-effects');
    assert.equal(await page.$eval('#effects-dialog', element => element.open), true);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    assert.equal(await page.$eval('#demo-surface', element => element.dataset.effects), '');
    report.aiming.push({ mode, rect, physical, effective, compensated, count,
      keyboard: 'passed', overlay: 'passed', escape: 'passed' });
  }
  await page.setViewport({ width: 390, height: 900, hasTouch: true });
  await open('/X');
  await page.select('#category', 'workshop');
  await page.click('#open-effects');
  await page.click('#effect-motor');
  await page.click('#close-effects');
  await page.$eval('#filters button[type="reset"]', element => element.scrollIntoView({ block: 'center' }));
  const touch = await page.$eval('#filters button[type="reset"]', element => {
    const rect = element.getBoundingClientRect(); return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
  await page.touchscreen.tap(touch.x, touch.y);
  assert.equal(await page.$$eval('.event-card:not([hidden])', elements => elements.length), 3);
  report.touch = 'Native touch activation unaffected by mouse-only model.';
  await page.setViewport({ width: 390, height: 900, hasTouch: false });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  report.unavailableImages = [];
  for (const mode of ['X', 'AAA']) {
    await open(`/ar/${mode}`);
    await page.click('#open-effects');
    await page.click('#effect-images');
    await page.click('#close-effects');
    const images = await page.$eval('#demo-surface', element => ({
      originals: [...element.querySelectorAll('img')].map(image => ({ hidden: image.hidden, alternative: image.getAttribute('alt') })),
      replacements: [...element.querySelectorAll('.image-fallback')].map(item => ({ text: item.textContent, lang: item.lang }))
    }));
    assert.ok(images.originals.length > 0);
    assert.ok(images.originals.every(image => image.hidden && (mode === 'X' ? image.alternative === null : image.alternative.length > 0)));
    assert.equal(images.originals.length, images.replacements.length);
    assert.ok(images.replacements.every(item => item.lang === 'ar' && item.text.length > 0));
    await page.click('#effects-reset-visible');
    assert.equal(await page.$$eval('#demo-surface img', elements => elements.every(element => !element.hidden)), true);
    report.unavailableImages.push({ mode, ...images });
  }
  for (const locale of locales) {
    const prefix = locale.code === 'en' ? '' : `/${locale.code}`;
    await open(`${prefix}/AAA/book/paper-workshop`);
    await page.type('#name', 'Example Guest');
    await page.click('#open-effects');
    await page.select('#effect', 'protan');
    await page.select('#effect', 'deutan');
    for (const effect of ['blur', 'contrast', 'dim', 'field', 'images', 'motor']) await page.click(`#effect-${effect}`);
    await page.click('#effect-blur');
    assert.equal(await page.$eval('#demo-surface', element => element.dataset.effects.includes('blur')), false);
    assert.equal(await page.$eval('#demo-surface', element => element.dataset.effects.split(' ').length), 6);
    await page.click('#effect-blur');
    await page.click('#close-effects');
    const combined = await page.$eval('#demo-surface', element => ({
      effects: element.dataset.effects.split(' '), filter: getComputedStyle(element).filter,
      mask: getComputedStyle(element).maskImage,
      imagesHidden: [...element.querySelectorAll('img')].every(image => image.hidden),
      alternatives: element.querySelectorAll('.image-fallback').length
    }));
    assert.deepEqual([...combined.effects].sort(), ['deutan', 'blur', 'contrast', 'dim', 'field', 'images', 'motor'].sort());
    assert.ok(combined.filter.includes('blur(1.7px)') && combined.filter.includes('contrast(0.55)'));
    assert.notEqual(combined.mask, 'none');
    assert.equal(await page.$eval('.lab-header', element => getComputedStyle(element).filter), 'none');
    await page.click('#open-effects');
    await page.click('#reader-start');
    assert.equal(await page.$eval('#demo-surface', element => element.dataset.effects.split(' ').length), 7);
    await page.keyboard.press('f');
    assert.ok(await page.$eval('#reader-caption', element => element.textContent.length > 0));
    await page.keyboard.press('Escape');
    assert.equal(await page.$eval('#demo-surface', element => element.dataset.effects), '');
    await page.click('#open-effects');
    await page.click('#effect-blur');
    await page.click('#effect-keyboard');
    await page.click('#effect-motor');
    await page.click('#close-effects');
    const before = page.url();
    await page.click('.brand-link');
    assert.equal(page.url(), before);
    await page.click('#effects-reset-visible');
    assert.equal(await page.$eval('#demo-surface', element => element.dataset.effects), '');
    assert.equal(await page.$eval('#name', element => element.value), 'Example Guest');
    assert.equal(await page.$eval('#effective-pointer', element => element.hidden), true);
    report.combinations.push({ locale: locale.code, ...combined, reader: 'passed', keyboardPrecedence: 'passed',
      oneClickReset: 'passed', validValueRetained: true, reducedMotion: true });
  }
  assert.deepEqual(errors, []);
  report.result = 'passed';
} catch (error) {
  report.result = 'failed'; report.error = error.message; throw error;
} finally {
  await browser.close();
  await writeFile('output/interactions-evidence.json', JSON.stringify(report, null, 2));
}
console.log(`${report.anchors.length} logical-position switches, ${report.combinations.length} localized combinations, and actual small/large pointer targets passed.`);
