import { getLocale, locales } from './i18n/locales.mjs';

export const modes = ['X', 'A', 'AA', 'AAA', 'S'];
export const eventIds = ['paper-workshop', 'common-threads', 'after-hours'];
export const taskPages = ['book', 'review', 'confirmation'];

export function routePath({ locale = 'en', mode = 'X', page = 'listing', id }) {
  const prefix = getLocale(locale).prefix;
  if (page === 'intro') return `${prefix}/intro`;
  if (!modes.includes(mode)) throw new RangeError('Unknown mode');
  if (page === 'listing') return `${prefix}/${mode}`;
  if (page === 'events' && eventIds.includes(id)) return `${prefix}/${mode}/events/${id}`;
  if (taskPages.includes(page) && id === 'paper-workshop') return `${prefix}/${mode}/${page}/${id}`;
  throw new RangeError('Unknown page or event');
}

export function parseRoute(pathname) {
  const segments = pathname.split('/').filter(Boolean);
  let locale = 'en';
  let redirect = false;
  if (segments[0] === 'en') {
    segments.shift();
    redirect = true;
  } else if (locales.some(candidate => candidate.code === segments[0])) {
    locale = segments.shift();
  }
  const prefix = getLocale(locale).prefix;
  if (segments.length === 0 || (segments[0] === 'intro' && segments.length === 1)) {
    const route = { locale, mode: 'AAA', page: 'intro' };
    const canonical = `${prefix}/intro`;
    return { ...route, status: 200, canonical, redirect: redirect || pathname !== canonical };
  }
  const [mode, page, id] = segments;
  const valid = modes.includes(mode) && (
    segments.length === 1 ||
    (segments.length === 3 && page === 'events' && eventIds.includes(id)) ||
    (segments.length === 3 && taskPages.includes(page) && id === 'paper-workshop')
  );
  if (!valid) return { locale, mode: 'AAA', page: 'notfound', status: 404 };
  const route = { locale, mode, page: page || 'listing', ...(id ? { id } : {}) };
  const canonical = routePath(route);
  return { ...route, canonical, status: 200, redirect: redirect || pathname !== canonical };
}

export function allRoutes() {
  return locales.flatMap(({ code: locale }) => [
    { locale, mode: 'AAA', page: 'intro' },
    ...modes.flatMap(mode => [
      { locale, mode, page: 'listing' },
      ...eventIds.map(id => ({ locale, mode, page: 'events', id })),
      ...taskPages.map(page => ({ locale, mode, page, id: 'paper-workshop' }))
    ])
  ]);
}
