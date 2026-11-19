import { mkdir, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { allRoutes, routePath } from '../src/routes.mjs';
import { documentHtml } from '../src/render.mjs';
import { locales } from '../src/i18n/locales.mjs';

const baseline = process.argv.includes('--baseline');
const routes = baseline ? allRoutes().filter(route => route.locale === 'en' &&
  (route.page === 'intro' || (route.mode === 'X' && ['listing', 'events'].includes(route.page)))) : allRoutes();
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
await cp('src', join('dist', 'src'), { recursive: true, filter: path => !path.endsWith('worker.mjs') });
await writeFile(join('dist', 'assets', 'site.css'), await readFile(join('src', 'site.css')));
for (const route of routes) {
  const path = join('dist', `${routePath(route)}.html`);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, documentHtml(route));
}
for (const locale of baseline ? [locales[0]] : locales) {
  const path = join('dist', locale.prefix, '404.html');
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, documentHtml({ locale: locale.code, mode: 'AAA', page: 'notfound' }));
}
console.log(`Generated ${routes.length} pages${baseline ? ' (baseline only)' : ''}.`);
