import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.mjs';

const env = { ASSETS: { async fetch(request) {
  const path = new URL(request.url).pathname;
  return new Response(path, { status: path.endsWith('missing.svg') ? 404 : 200,
    headers: { 'Content-Type': path.endsWith('.html') ? 'text/html' : 'image/svg+xml' } });
} } };

test('Worker canonicalizes English/root routes without retaining query values', async () => {
  for (const [path, destination] of [['/?name=secret', '/intro'], ['/en/AA', '/AA'], ['/ar/S/', '/ar/S']]) {
    const response = await worker.fetch(new Request(`https://example.test${path}`), env);
    assert.equal(response.status, 308);
    assert.equal(response.headers.get('Location'), destination);
  }
});

test('Worker resolves deep pages and returns localized real 404s', async () => {
  const detail = await worker.fetch(new Request('https://example.test/ar/AA/book/paper-workshop'), env);
  assert.equal(detail.status, 200);
  assert.equal(await detail.text(), '/ar/AA/book/paper-workshop.html');
  const missing = await worker.fetch(new Request('https://example.test/ar/not-a-page'), env);
  assert.equal(missing.status, 404);
  assert.equal(await missing.text(), '/ar/404.html');
  assert.ok(missing.headers.get('Content-Security-Policy').includes("form-action 'none'"));
  const asset = await worker.fetch(new Request('https://example.test/assets/missing.svg'), env);
  assert.equal(asset.status, 404);
});

test('Worker does not accept submitted booking data', async () => {
  const response = await worker.fetch(new Request('https://example.test/AA/book/paper-workshop', { method: 'POST', body: 'name=example' }), env);
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('Allow'), 'GET, HEAD');
});
