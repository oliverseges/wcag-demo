import test from 'node:test';
import assert from 'node:assert/strict';
import { toggleEffect } from '../src/lab.mjs';
import { effectiveAim } from '../src/aim.mjs';

test('illustrations combine independently while colour alternatives remain exclusive', () => {
  let active = ['blur', 'motor', 'protan'];
  active = toggleEffect(active, 'contrast', true);
  active = toggleEffect(active, 'deutan', true);
  assert.deepEqual(active, ['blur', 'motor', 'contrast', 'deutan']);
  active = toggleEffect(active, 'none', false);
  assert.deepEqual(active, ['blur', 'motor', 'contrast']);
  assert.deepEqual(toggleEffect(active, 'blur', false), ['motor', 'contrast']);
});

test('effective mouse aim has bounded eight-pixel precision rather than random click rejection', () => {
  assert.deepEqual(effectiveAim(0, 0), { x: 18, y: 10 });
  assert.deepEqual(effectiveAim(3, 3), { x: 18, y: 10 });
  assert.deepEqual(effectiveAim(5, 5), { x: 26, y: 18 });
  for (let value = 0; value < 500; value++) {
    const point = effectiveAim(value, value);
    assert.ok(Math.abs(point.x - value - 18) <= 4);
    assert.ok(Math.abs(point.y - value - 10) <= 4);
  }
});
