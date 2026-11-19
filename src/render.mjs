import { getLocale, locales, formatDate, formatPrice } from './i18n/locales.mjs';
import { message } from './i18n/messages.mjs';
import { modes, routePath } from './routes.mjs';
import { events, findEvent } from './events.mjs';
import { emptyBooking, validateBooking } from './booking.mjs';

export const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const brand = '<span lang="en">Common Ground</span>';

export function translator(locale) {
  return (key, values) => escapeHtml(message(locale, key, values));
}

function link(href, content, className = '', attributes = '') {
  return `<a data-route href="${escapeHtml(href)}" class="${className}" ${attributes}>${content}</a>`;
}

export function labHeader(route) {
  const t = translator(route.locale);
  return `<a class="skip" href="#main">${t('nav.skip')}</a>
    <header class="lab-header">
      <div class="lab-identity"><span class="lab-mark" aria-hidden="true">◈</span> ${t('lab.label')}</div>
      <nav class="mode-switch" aria-label="${t('lab.mode')}">
        ${modes.map(mode => link(routePath({ ...route, mode, page: route.page === 'intro' || route.page === 'notfound' ? 'listing' : route.page }),
          mode, 'mode-link', route.mode === mode && !['intro', 'notfound'].includes(route.page) ? 'aria-current="page"' : '')).join('')}
      </nav>
      <label class="locale-label"><span class="sr-only">${t('lab.locale')}</span>
        <select id="locale" name="locale" aria-label="${t('lab.locale')}">${locales.map(locale =>
          `<option value="${locale.code}" lang="${locale.code}" ${locale.code === route.locale ? 'selected' : ''}>${escapeHtml(locale.name)}</option>`
        ).join('')}</select>
      </label>
      <p class="target-note">${route.page === 'intro' || route.page === 'notfound' ? t('lab.intro') :
        route.mode === 'X' ? t('lab.baseline') : t('lab.target', { mode: route.mode })}</p>
    </header>`;
}

export function art(event, locale, className = '', mode = 'AAA') {
  return `<img class="art ${className}" src="/assets/${event.art}.svg" ${mode === 'X' ? '' : `alt="${translator(locale)(`event.${event.key}.alt`)}"`} width="640" height="680">`;
}

function venueNav(route) {
  const t = translator(route.locale);
  const listing = routePath({ ...route, page: 'listing' });
  return `<div class="venue-nav">
    ${link(listing, `<span class="wordmark">${brand}<span class="wordmark-dot" aria-hidden="true">®</span></span>`, 'brand-link')}
    <nav aria-label="${t('nav.home')}">${link(listing, t('nav.home'))}${link(routePath({ ...route, page: 'intro' }), t('nav.about'))}<a href="#visit">${t('nav.visit')}</a></nav>
  </div>`;
}

function eventCard(route, event) {
  const t = translator(route.locale);
  return `<article id="event-${event.id}" class="event-card" data-category="${event.category}">
    ${link(routePath({ ...route, page: 'events', id: event.id }), art(event, route.locale, '', route.mode), 'art-link')}
    <div class="card-meta"><span>${t(`filter.${event.category}`)}</span><span>${event.price ? escapeHtml(formatPrice(route.locale, event.price)) : t('event.free')}</span></div>
    <h3 id="event-${event.id}-title">${link(routePath({ ...route, page: 'events', id: event.id }), t(`event.${event.key}.title`))}</h3>
    <p class="date"><time datetime="${event.start}">${escapeHtml(formatDate(route.locale, event.start))}</time></p>
    <p data-narrate>${t(`event.${event.key}.description`)}</p>
    ${route.mode === 'S' ? `<p class="plain-summary"><strong>${t('event.summaryLabel')}</strong> ${t(`event.${event.key}.summary`)}</p>` : ''}
    ${link(routePath({ ...route, page: 'events', id: event.id }), `${t('event.details', { event: message(route.locale, `event.${event.key}.title`) })}<span aria-hidden="true"> ↗</span>`, 'text-link')}
  </article>`;
}

function listing(route, state) {
  const t = translator(route.locale);
  return `<section class="hero" aria-labelledby="main-title">
    <div class="hero-copy"><p class="eyebrow">${t('hero.eyebrow')}</p>
      <h1 id="main-title" tabindex="-1" data-narrate>${t('hero.title')}</h1>
      <p class="hero-description" data-narrate>${t('hero.body')}</p>
      <a class="button dark" href="#experiences">${t('hero.action')} <span aria-hidden="true">↘</span></a>
      <p class="hero-note">${t('hero.note')}</p>
    </div>
    <div class="hero-art">${art(events[0], route.locale, '', route.mode)}<span class="art-caption" aria-hidden="true">COMMON<br>GROUND<br>01 / 27</span><span class="art-sticker" aria-hidden="true">CG</span></div>
  </section>
  <section id="experiences" class="experiences" aria-labelledby="experiences-title">
    <div class="section-heading"><div><p class="eyebrow">${t('nav.home')} / 2027</p><h2 id="experiences-title" data-narrate>${t('listing.title')}</h2></div><p data-narrate>${t('listing.body')}</p></div>
    <form class="filters" id="filters"><fieldset ${state.interactive ? '' : 'disabled'}><legend class="sr-only">${t('filter.label')}</legend><label for="category">${t('filter.label')}</label>
      <select id="category" name="category">${['all', 'exhibition', 'workshop', 'talk'].map(key =>
        `<option value="${key}">${t(`filter.${key}`)}</option>`).join('')}</select>
      <label class="sr-only" for="search">${t('filter.search')}</label><input id="search" name="search" type="search" placeholder="${t('filter.search')}">
      <button type="submit">${t('filter.search')}</button>
      <button type="reset" class="quiet">${route.mode === 'X' ? '<span aria-hidden="true">×</span>' : t('filter.reset')}</button>
    </fieldset></form>
    <p id="filter-status" class="small" role="status">${t('filter.count', { count: events.length })}</p>
    <p id="empty" hidden>${t('filter.empty')}</p>
    <div class="event-grid">${events.map(event => eventCard(route, event)).join('')}</div>
  </section>`;
}

function details(route) {
  const t = translator(route.locale);
  const event = findEvent(route.id);
  return `<section class="detail-grid"><div class="detail-art">${art(event, route.locale, '', route.mode)}</div><div class="detail-copy">
    <p class="eyebrow">${t(`filter.${event.category}`)} / 2027</p>
    <h1 id="main-title" tabindex="-1" data-narrate>${t(`event.${event.key}.title`)}</h1>
    <p id="event-description" class="lead" data-narrate>${t(`event.${event.key}.description`)}</p>
    ${route.mode === 'S' ? `<aside class="plain-summary"><h2>${t('event.summaryLabel')}</h2><p data-narrate>${t(`event.${event.key}.summary`)}</p></aside>` : ''}
    <dl class="facts"><dt>${t('nav.visit')}</dt><dd><time datetime="${event.start}">${escapeHtml(formatDate(route.locale, event.start))}</time></dd>
    <dt>${t(`filter.${event.category}`)}</dt><dd>${event.price ? escapeHtml(formatPrice(route.locale, event.price)) : t('event.free')}</dd></dl>
    <p>${t('event.duration', { minutes: event.minutes })}</p><p>${t('event.location')}</p>
    <p class="language-sample">${t('reader.foreignIntro')} <span data-reader-language="fr" ${route.mode === 'X' ? '' : 'lang="fr"'}>Bienvenue à notre atelier.</span>
      <span data-reader-language="ja" ${route.mode === 'X' ? '' : 'lang="ja"'}>ようこそ、紙のアトリエへ。</span></p>
    ${event.id === 'paper-workshop' ? link(routePath({ ...route, page: 'book' }), t('event.book'), 'button dark') : ''}
    ${link(routePath({ ...route, page: 'listing' }), t('nav.home'), 'text-link')}
  </div></section>`;
}

function intro(route) {
  const t = translator(route.locale);
  return `<section class="intro-hero">
    <p class="eyebrow">${t('intro.eyebrow')}</p><h1 id="main-title" tabindex="-1" data-narrate>${t('intro.title')}</h1>
    <p class="lead" data-narrate>${t('intro.body')}</p>
    ${link(routePath({ ...route, mode: 'X', page: 'listing' }), `${t('intro.start')} <span aria-hidden="true">↗</span>`, 'button dark')}
    <div class="intro-art" aria-hidden="true"><span>X</span><span>A</span><span>AA</span><span>AAA</span><span>S</span></div>
  </section><section class="intro-grid">
    <article class="comparison-guide"><h2 data-narrate>${t('compare.title')}</h2>${modes.map(mode => `<p data-narrate>${t(`compare.${mode}`)}</p>`).join('')}</article>
    <article><h2 data-narrate>${t('intro.targets')}</h2><p data-narrate>${t('intro.targetBody')}</p><p data-narrate>${t('intro.baseline')}</p></article>
    <article><h2 data-narrate>${t('lab.title')}</h2><p data-narrate>${t('intro.simulations')}</p><p data-narrate>${t('lab.narrationBody')}</p></article>
    <article><h2 data-narrate>${t('s.title')}</h2><p data-narrate>${t('s.description')}</p><p data-narrate>${t('review.pending')}</p></article>
    <article><h2 data-narrate>${t('help.title')}</h2><p data-narrate>${t('intro.at')}</p><p data-narrate>${t('intro.privacy')}</p></article>
  </section>`;
}

function bookingPage(route, state) {
  const t = translator(route.locale);
  const booking = state.booking || emptyBooking();
  const errors = state.errors || {};
  const event = findEvent('paper-workshop');
  const title = route.page === 'book' ? 'booking.title' :
    route.page === 'review' ? 'booking.reviewTitle' : 'booking.confirmTitle';
  const summary = `<aside class="plain-summary"><h2>${t('event.summaryLabel')}</h2><p data-narrate>${t('booking.summary')}</p></aside>`;
  const recovery = route.page !== 'book' && (Object.keys(validateBooking(booking)).length ||
    (route.page === 'confirmation' && !state.confirmed));
  if (recovery) return `<section class="booking-layout recovery"><h1 id="main-title" tabindex="-1">${t(title)}</h1>
    <p>${t('booking.recovery')}</p>${link(routePath({ ...route, page: 'book' }), t('booking.restart'), 'button dark')}</section>`;
  const details = `<dl class="review-details">
    <dt>${t('booking.name')}</dt><dd><bdi>${escapeHtml(booking.name)}</bdi></dd>
    <dt>${t('booking.email')}</dt><dd><bdi>${escapeHtml(booking.email)}</bdi></dd>
    <dt>${t('booking.quantity')}</dt><dd>${escapeHtml(new Intl.NumberFormat(getLocale(route.locale).format).format(Number(booking.quantity)))}</dd>
    </dl><p class="total">${t('booking.total', { price: formatPrice(route.locale, event.price * Number(booking.quantity)) })}</p>`;
  const field = (name, labelKey, type, extra = '') => `<div class="field">
    ${route.mode === 'X' ? '' : `<label for="${name}">${t(labelKey)}</label>`}
    ${name === 'email' ? `<p id="email-hint" class="small">${t('booking.emailHint')}</p>` : ''}
    <input id="${name}" name="${name}" type="${type}" value="${escapeHtml(booking[name])}" required
      autocomplete="off" ${extra} ${route.mode === 'X' ? `placeholder="${t(labelKey)}"` : ''}
      ${errors[name] ? `class="has-error" ${route.mode === 'X' ? '' : 'aria-invalid="true"'}` : ''}
      ${name === 'email' || errors[name] ? `aria-describedby="${[name === 'email' ? 'email-hint' : '', errors[name] ? `${name}-error` : ''].filter(Boolean).join(' ')}"` : ''}>
    ${errors[name] ? `<p class="field-error" id="${name}-error" ${route.mode === 'X' ? 'hidden' : ''}>${t(errors[name])}</p>` : ''}
  </div>`;
  return `<section class="booking-layout"><div class="booking-intro">
    <p class="eyebrow">${t('event.paper.title')}</p><h1 id="main-title" tabindex="-1" data-narrate>${t(title)}</h1>
    <p data-narrate>${t(route.page === 'confirmation' ? 'booking.confirmBody' : 'booking.body')}</p>
    ${route.mode === 'S' ? summary : ''}<p><time datetime="${event.start}">${escapeHtml(formatDate(route.locale, event.start))}</time></p>
    <p>${t('event.location')}</p></div><div class="booking-form">
    ${route.page === 'book' ? `${Object.keys(errors).length ? `<div class="error-summary" role="alert" id="errors" tabindex="-1"><h2>${t('booking.errors')}</h2>${route.mode === 'X' ? '' : `<ul>${Object.entries(errors).map(([fieldName, key]) => `<li><a href="#${fieldName}">${t(key)}</a></li>`).join('')}</ul>`}</div>` : ''}
    <form id="booking" novalidate><fieldset ${state.interactive ? '' : 'disabled'}><legend class="sr-only">${t('booking.title')}</legend>
      ${field('name', 'booking.name', 'text', 'maxlength="100"')}
      ${field('email', 'booking.email', 'email', 'maxlength="254" inputmode="email"')}
      <div class="field">${route.mode === 'X' ? '' : `<label for="quantity">${t('booking.quantity')}</label>`}<select id="quantity" name="quantity" required>
      ${[1, 2, 3, 4].map(count => `<option value="${count}" ${String(count) === booking.quantity ? 'selected' : ''}>${new Intl.NumberFormat(getLocale(route.locale).format).format(count)}</option>`).join('')}</select>
      ${errors.quantity ? `<p id="quantity-error" class="field-error">${t(errors.quantity)}</p>` : ''}</div>
      <button class="button dark" type="submit">${t('booking.review')} <span aria-hidden="true">→</span></button>
    </fieldset></form>` : route.page === 'review' ? `${details}<form id="confirm"><button class="button dark" type="submit">${t('booking.confirm')}</button></form>
      ${link(routePath({ ...route, page: 'book' }), t('booking.edit'), 'text-link')}` :
    `<p class="confirmation-mark" aria-hidden="true">✓</p><p data-narrate>${t('booking.reference')}</p>${details}
      <button type="button" class="button dark" id="new-booking">${t('booking.restart')}</button>`}
    </div></section>`;
}

export function renderMain(route, state = {}) {
  const t = translator(route.locale);
  const content = route.page === 'intro' ? intro(route) :
    route.page === 'listing' ? listing(route, state) :
    route.page === 'events' ? details(route) :
    ['book', 'review', 'confirmation'].includes(route.page) ? bookingPage(route, state) :
    `<section class="recovery"><h1 id="main-title" tabindex="-1">${t('notfound.title')}</h1><p>${t('notfound.body')}</p>${link(routePath({ ...route, page: 'intro' }), t('notfound.back'), 'button dark')}</section>`;
  const explanation = ['intro', 'notfound'].includes(route.page) ? '' :
    `<aside class="mode-explanation" lang="${route.locale}" aria-label="${t('compare.title')}"><p>${t(`compare.${route.mode}`)}</p></aside>`;
  return `${venueNav(route)}<main id="main">${explanation}${content}</main><footer id="visit" class="venue-footer">
    <div><p class="eyebrow">${brand}</p><h2 data-narrate>${t('visit.title')}</h2><p data-narrate>${t('visit.body')}</p></div>
    <div><p>${t('footer.note')}</p><p>${t('footer.synthetic')}</p><p>${t('review.pending')}</p></div>
  </footer>`;
}

export function pageTitle(route) {
  const key = route.page === 'intro' ? 'intro.title' : route.page === 'listing' ? 'nav.home' :
    route.page === 'events' ? `event.${findEvent(route.id).key}.title` :
    route.page === 'book' ? 'booking.title' : route.page === 'review' ? 'booking.reviewTitle' :
    route.page === 'confirmation' ? 'booking.confirmTitle' : 'notfound.title';
  return `${message(route.locale, key)} | ${message(route.locale, 'site.title')}`;
}

export function documentHtml(route) {
  const locale = getLocale(route.locale);
  const t = translator(route.locale);
  return `<!doctype html><html lang="${locale.code}" dir="${locale.dir}"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light"><meta name="referrer" content="no-referrer">
    <title>${escapeHtml(pageTitle(route))}</title><link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="/assets/site.css"><script type="module" src="/src/app.mjs"></script>
    </head><body data-mode="${route.mode}">${labHeader(route)}
    <div id="demo-surface" lang="${route.mode === 'X' && !['intro', 'notfound'].includes(route.page) ? 'en' : locale.code}">${renderMain(route)}</div><div id="lab-controls"></div>
    <p class="sr-only" id="lab-status" role="status" aria-live="polite"></p>
    <noscript><p class="noscript">${t('help.js')}</p></noscript>
    <div class="source-links"><a href="https://github.com/oliverseges/wcag-demo" class="source-icon" aria-label="${t('lab.source')}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.61-3.37-1.18-3.37-1.18-.46-1.16-1.12-1.47-1.12-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.99 1.03-2.69-.1-.26-.45-1.28.1-2.66 0 0 .84-.27 2.75 1.03a9.58 9.58 0 0 1 5 0c1.9-1.3 2.74-1.03 2.74-1.03.55 1.38.21 2.4.11 2.66.64.7 1.02 1.6 1.02 2.69 0 3.84-2.33 4.68-4.56 4.93.36.31.68.92.68 1.85v2.6c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg></a>
    <div><a href="https://github.com/oliverseges/wcag-skill/releases/download/v0.1.1/wcag-pa11y-audit-v0.1.1.tar.gz">${t('lab.download')}</a><small>${t('lab.private')}</small></div></div>
    </body></html>`;
}
