import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { parseRoute } from '../src/routes.mjs';
import { getLocale } from '../src/i18n/locales.mjs';

const root = resolve('dist');
const types = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    let path;
    let status = 200;
    if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/src/')) {
      path = resolve(root, `.${url.pathname.replaceAll('/', sep)}`);
      if (!path.startsWith(root + sep)) { response.writeHead(404).end(); return; }
    } else {
      const route = parseRoute(url.pathname);
      if (route.redirect) { response.writeHead(308, { Location: route.canonical }).end(); return; }
      status = route.status;
      path = route.status === 404 ? resolve(root, `.${getLocale(route.locale).prefix.replaceAll('/', sep)}${sep}404.html`) :
        resolve(root, `.${route.canonical.replaceAll('/', sep)}.html`);
    }
    const body = await readFile(path);
    response.writeHead(status, { 'Content-Type': types[extname(path)] || 'application/octet-stream',
      'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }).end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    if (error.code === 'ENOENT') { response.writeHead(404).end('Not found'); return; }
    console.error(error);
    response.writeHead(500).end('Server error');
  }
});
server.listen(4173, '127.0.0.1', () => console.log('Common Ground preview: http://127.0.0.1:4173'));
