import test from 'node:test';
import assert from 'node:assert/strict';
import { locales, getLocale, venue, formatDate, formatPrice } from '../src/i18n/locales.mjs';
import { catalogs } from '../src/i18n/catalogs.mjs';
import { message, validateCatalogs } from '../src/i18n/messages.mjs';

test('all supported catalogs have matching keys and placeholders', () => {
  assert.deepEqual(validateCatalogs(catalogs), []);
  for (const { code } of locales) {
    assert.ok(message(code, 'foundation.greeting', { venue: 'Common Ground' }).includes('Common Ground'));
  }
});

test('missing, extra, malformed and empty translations fail instead of falling back', () => {
  const input = structuredClone(catalogs);
  delete input.ar['language.label'];
  input.de.extra = 'Unexpected';
  input.fr['foundation.greeting'] = 'Bonjour {name}.';
  input.ja['review.pending'] = ' ';
  input.id['foundation.greeting'] = 'Welcome {venue';
  input.xx = {};
  const errors = validateCatalogs(input);
  assert.ok(errors.some(error => error.includes('ar: missing key language.label')));
  assert.ok(errors.some(error => error.includes('de: unexpected key extra')));
  assert.ok(errors.some(error => error.includes('fr: placeholder')));
  assert.ok(errors.some(error => error.includes('ja: review.pending')));
  assert.ok(errors.some(error => error.includes('id: foundation.greeting')));
  assert.ok(errors.some(error => error.includes('Unexpected locale: xx')));
  assert.throws(() => message('ar', 'language.label', {}, input), /Missing translation/);
  assert.throws(() => message('xx', 'language.label'), /Unsupported locale/);
  assert.throws(() => message('en', 'foundation.greeting'), /Expected arguments/);
});

test('plural messages require every locale category and render Arabic and Russian counts', () => {
  const input = structuredClone(catalogs);
  for (const locale of locales) {
    const categories = new Intl.PluralRules(locale.format).resolvedOptions().pluralCategories;
    input[locale.code].count = {
      type: 'plural',
      argument: 'count',
      forms: Object.fromEntries(categories.map(category => [category, `${category}: {count}`]))
    };
  }
  assert.deepEqual(validateCatalogs(input), []);
  assert.equal(message('ru', 'count', { count: 2 }, input), 'few: 2');
  assert.equal(message('ar', 'count', { count: 0 }, input),
    `zero: ${new Intl.NumberFormat('ar').format(0)}`);
  assert.throws(() => message('ar', 'count', { count: -1 }, input), /Plural counts/);
  delete input.ar.count.forms.few;
  assert.ok(validateCatalogs(input).some(error => error.includes('ar: count: Plural forms')));
});

test('venue time zone, currency and Gregorian dates do not change with language', () => {
  for (const locale of locales) {
    const options = { dateStyle: 'full', timeStyle: 'short' };
    const expected = new Intl.DateTimeFormat(locale.format, {
      ...options, calendar: 'gregory', timeZone: venue.timeZone
    }).format(new Date('2027-06-12T13:00:00Z'));
    assert.equal(formatDate(locale.code, '2027-06-12T13:00:00Z', options), expected);
    assert.ok(formatPrice(locale.code, 1800).includes('GBP'));
  }
  assert.equal(getLocale('ar').dir, 'rtl');
  assert.throws(() => formatDate('en', '2027-06-12T13:00'), /explicit offset/);
  assert.throws(() => formatPrice('en', -1), /pence/);
});
