import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { allRoutes, routePath } from '../src/routes.mjs';
import { securityHeaders } from '../src/worker.mjs';

const base = process.argv[2];
const label = process.argv[3];
if (!base?.startsWith('https://') || !['preview', 'production'].includes(label)) {
  throw new Error('Provide the authorized HTTPS origin and preview/production evidence label.');
}
const hash = value => createHash('sha256').update(value).digest('hex');
const report = { date: new Date().toISOString(), base, pages: [], checks: [] };
const routes = [...allRoutes()];
async function checkPages() {
  while (routes.length) {
    const path = routePath(routes.shift());
    const response = await fetch(base + path, { redirect: 'manual' });
    assert.equal(response.status, 200, path);
    for (const [name, value] of Object.entries(securityHeaders)) assert.equal(response.headers.get(name), value, `${path}: ${name}`);
    const remote = Buffer.from(await response.arrayBuffer());
    const local = await readFile(`dist${path.replaceAll('/', '\\')}.html`);
    assert.equal(hash(remote), hash(local), `${path}: deployed HTML differs from build`);
    report.pages.push({ path, sha256: hash(remote), status: response.status });
  }
}
try {
  await Promise.all(Array.from({ length: 8 }, () => checkPages()));
  for (const path of ['/unknown-route', '/ar/unknown-route', '/.git/config', '/.agents/skills/wcag-pa11y-audit/SKILL.md', '/package.json', '/plans/implementation.md']) {
    assert.equal((await fetch(base + path, { redirect: 'manual' })).status, 404, path);
  }
  report.checks.push('Unknown and private repository paths return real 404s.');
  for (const [path, destination] of [['/', '/intro'], ['/en/S', '/S'], ['/ar/S/', '/ar/S']]) {
    const response = await fetch(base + path, { redirect: 'manual' });
    assert.equal(response.status, 308, path);
    assert.equal(response.headers.get('location'), destination);
  }
  report.checks.push('Canonical root/English/slash redirects preserve correct paths.');
  for (const path of ['/assets/site.css', '/assets/paper.svg', '/src/app.mjs', '/src/i18n/translations.mjs']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    const local = await readFile(`dist${path.replaceAll('/', '\\')}`);
    assert.equal(hash(Buffer.from(await response.arrayBuffer())), hash(local), path);
  }
  report.checks.push('CSS, artwork, application and locale asset hashes match the local build.');
  assert.equal((await fetch(`${base}/S/book/paper-workshop`, { method: 'POST' })).status, 405);
  report.checks.push('Booking endpoint rejects POST instead of accepting personal data.');
  report.result = 'passed';
} catch (error) {
  report.result = 'technical-error';
  report.error = { message: error.message, cause: error.cause?.code || error.cause?.message };
  throw error;
} finally {
  report.pages.sort((a, b) => a.path.localeCompare(b.path));
  await mkdir('output', { recursive: true });
  await writeFile(`output/${label}-https-evidence.json`, JSON.stringify(report, null, 2));
}
console.log(`${label}: ${report.pages.length} exact-build HTTPS pages and ${report.checks.length} routing/asset/privacy checks passed.`);
