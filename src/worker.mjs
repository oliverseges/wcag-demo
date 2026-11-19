import { parseRoute } from './routes.mjs';
import { getLocale } from './i18n/locales.mjs';

export const securityHeaders = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'none'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, { status: 405, headers: { ...securityHeaders, Allow: 'GET, HEAD' } });
    }
    let response;
    let status;
    if (url.pathname.startsWith('/assets/') || (url.pathname.startsWith('/src/') && url.pathname.endsWith('.mjs'))) {
      response = await env.ASSETS.fetch(request);
    } else {
      const route = parseRoute(url.pathname);
      if (route.redirect) return new Response(null, { status: 308, headers: { ...securityHeaders, Location: route.canonical } });
      status = route.status;
      url.pathname = route.status === 404 ? `${getLocale(route.locale).prefix}/404.html` : `${route.canonical}.html`;
      url.search = '';
      response = await env.ASSETS.fetch(new Request(url, { method: request.method }));
    }
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
    headers.set('Cache-Control', 'no-store');
    return new Response(response.body, { status: status === 404 ? 404 : response.status, headers });
  }
};
