export const locales = Object.freeze([
  { code: 'en', name: 'English', format: 'en-US', dir: 'ltr' },
  { code: 'zh-Hans', name: '简体中文', format: 'zh-CN', dir: 'ltr' },
  { code: 'es', name: 'Español', format: 'es-ES', dir: 'ltr' },
  { code: 'ar', name: 'العربية', format: 'ar', dir: 'rtl' },
  { code: 'pt', name: 'Português', format: 'pt-BR', dir: 'ltr' },
  { code: 'id', name: 'Bahasa Indonesia', format: 'id-ID', dir: 'ltr' },
  { code: 'fr', name: 'Français', format: 'fr-FR', dir: 'ltr' },
  { code: 'ja', name: '日本語', format: 'ja-JP', dir: 'ltr' },
  { code: 'ru', name: 'Русский', format: 'ru-RU', dir: 'ltr' },
  { code: 'de', name: 'Deutsch', format: 'de-DE', dir: 'ltr' }
].map(locale => Object.freeze({
  ...locale,
  prefix: locale.code === 'en' ? '' : `/${locale.code}`,
  review: 'pending'
})));

export function getLocale(code) {
  const locale = locales.find(candidate => candidate.code === code);
  if (!locale) throw new RangeError(`Unsupported locale: ${code}`);
  return locale;
}

export const venue = Object.freeze({
  id: 'common-ground',
  city: 'London',
  timeZone: 'Europe/London',
  currency: 'GBP',
  fictional: true
});

export function formatDate(code, instant, options = {}) {
  if (typeof instant !== 'string' || !/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(instant)) {
    throw new TypeError('Event dates require an ISO timestamp with an explicit offset');
  }
  const date = new Date(instant);
  if (!Number.isFinite(date.getTime())) throw new RangeError('Invalid event date');
  return new Intl.DateTimeFormat(getLocale(code).format, {
    dateStyle: 'long',
    timeStyle: 'short',
    ...options,
    calendar: 'gregory',
    timeZone: venue.timeZone
  }).format(date);
}

export function formatPrice(code, minorUnits) {
  if (!Number.isSafeInteger(minorUnits) || minorUnits < 0) {
    throw new RangeError('Price must be a non-negative safe integer in pence');
  }
  return new Intl.NumberFormat(getLocale(code).format, {
    style: 'currency',
    currency: venue.currency,
    currencyDisplay: 'code'
  }).format(minorUnits / 100);
}
