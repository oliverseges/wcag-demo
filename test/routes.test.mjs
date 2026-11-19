import test from 'node:test';
import assert from 'node:assert/strict';
import { allRoutes, parseRoute, routePath } from '../src/routes.mjs';
import { emptyBooking, validateBooking } from '../src/booking.mjs';
import { renderMain, labHeader } from '../src/render.mjs';

test('all locale, mode and task routes round-trip with stable event IDs', () => {
  const routes = allRoutes();
  assert.equal(routes.length, 360);
  for (const route of routes) {
    const parsed = parseRoute(routePath(route));
    for (const key of ['locale', 'mode', 'page', 'id']) assert.equal(parsed[key], route[key]);
    assert.equal(parsed.status, 200);
    assert.equal(parsed.redirect, false);
  }
});

test('unknown paths are true not-found while explicit English and slash variants canonicalize', () => {
  for (const path of ['/NO', '/ar/AA/unknown', '/fr/AA/events/no', '/AA/book/after-hours', '/AA/extra/path/no', '/xx/AA']) {
    assert.equal(parseRoute(path).status, 404, path);
  }
  assert.equal(parseRoute('/').canonical, '/intro');
  assert.equal(parseRoute('/en/AA').canonical, '/AA');
  assert.equal(parseRoute('/ar/AA/').canonical, '/ar/AA');
  assert.equal(parseRoute('/ar/no').locale, 'ar');
});

test('synthetic validation identifies fields without destroying valid values', () => {
  assert.deepEqual(Object.keys(validateBooking(emptyBooking())), ['name', 'email']);
  const booking = { name: 'Example Guest', email: 'bad', quantity: '2' };
  assert.deepEqual(validateBooking(booking), { email: 'booking.invalidEmail' });
  assert.equal(booking.name, 'Example Guest');
  assert.equal(booking.quantity, '2');
  assert.deepEqual(validateBooking({ ...booking, email: 'guest@example.com' }), {});
  assert.equal(validateBooking({ ...booking, quantity: '5' }).quantity, 'booking.invalidQuantity');
});

test('only the explicitly non-target X example omits booking label associations', () => {
  for (const mode of ['X', 'A', 'AA', 'AAA', 'S']) {
    const route = parseRoute(`/${mode}/book/paper-workshop`);
    const html = renderMain(route, { interactive: true, booking: emptyBooking() });
    for (const field of ['name', 'email', 'quantity']) {
      assert.equal(html.includes(`<label for="${field}">`), mode !== 'X', `${mode}/${field}`);
      assert.ok(html.includes(`id="${field}" name="${field}"`));
    }
    assert.ok(labHeader(route).includes('aria-label="Comparison mode"'));
    assert.ok(labHeader(route).includes('aria-label="Choose language"'));
    assert.ok(html.includes('mode-explanation'));
  }
});
