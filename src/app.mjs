import { getLocale } from './i18n/locales.mjs';
import { message } from './i18n/messages.mjs';
import { parseRoute, routePath } from './routes.mjs';
import { labHeader, renderMain, pageTitle } from './render.mjs';
import { emptyBooking, validateBooking } from './booking.mjs';
import { labControls, initialSettings, toggleEffect } from './lab.mjs';
import { createReader } from './reader.mjs';
import { createAim } from './aim.mjs';
import { capturePosition, restorePosition } from './position.mjs';

let route = parseRoute(location.pathname);
const state = {
  interactive: true,
  booking: emptyBooking(), errors: {}, confirmed: false, category: 'all', search: '',
  effects: [], settings: initialSettings()
};
let speaking = false;
let speechGeneration = 0;
let reader = null;
const text = (key, values) => message(route.locale, key, values);
const announce = key => { document.querySelector('#lab-status').textContent = text(key); };
const aim = createAim({ root: document.querySelector('#demo-surface'),
  enabled: () => state.effects.includes('motor') && !state.effects.includes('keyboard'),
  onMiss: () => announce('lab.motorMiss'), onHit: () => { document.querySelector('#lab-status').textContent = ''; },
  onPicker: () => announce('lab.motorPicker') });

function stopSpeech(announceStop = false) {
  reader?.stop();
  speechGeneration++;
  speaking = false;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  document.querySelectorAll('.narrating').forEach(element => element.classList.remove('narrating'));
  if (announceStop) {
    const status = document.querySelector('#speech-status');
    if (status) status.textContent = text('lab.speechStopped');
  }
}

function applySettings() {
  const demo = document.querySelector('#demo-surface');
  demo.lang = route.mode === 'X' && !['intro', 'notfound'].includes(route.page) ? 'en' : route.locale;
  const enabled = route.mode === 'S';
  document.body.dataset.targets = String(enabled && state.settings.targets);
  demo.style.setProperty('--scale', enabled ? Number(state.settings.scale) / 100 : 1);
  demo.style.setProperty('--space', enabled && state.settings.spacing ? 1 : 0);
  demo.dataset.clutter = String(enabled && state.settings.clutter);
  demo.dataset.targets = String(enabled && state.settings.targets);
  demo.dataset.effects = state.effects.join(' ');
}

function applyFilter() {
  let count = 0;
  document.querySelectorAll('.event-card').forEach(card => {
    card.hidden = (state.category !== 'all' && card.dataset.category !== state.category) ||
      !card.textContent.toLocaleLowerCase(route.locale).includes(state.search.toLocaleLowerCase(route.locale));
    if (!card.hidden) count++;
  });
  const select = document.querySelector('#category');
  if (select) {
    select.value = state.category;
    document.querySelector('#search').value = state.search;
    document.querySelector('#filter-status').textContent = text('filter.count', { count });
    document.querySelector('#empty').hidden = count !== 0;
  }
}

function updateEffect() {
  stopSpeech();
  applySettings();
  aim.reset();
  const note = document.querySelector('#effect-note');
  note.hidden = state.effects.length === 0;
  const names = new Intl.ListFormat(route.locale, { style: 'long', type: 'conjunction' })
    .format(state.effects.map(effect => text(`lab.${effect}`)));
  document.querySelector('#effect-summary').textContent = names ? text('lab.effectActive', { effects: names }) : '';
  document.querySelectorAll('#demo-surface .image-fallback').forEach(element => element.remove());
  document.querySelectorAll('#demo-surface img').forEach(image => {
    image.hidden = false;
    if (!state.effects.includes('images')) return;
    const fallback = document.createElement('div');
    fallback.className = 'image-fallback';
    fallback.lang = route.locale;
    fallback.textContent = image.getAttribute('alt') ? text('lab.imageAlternative', { alternative: image.alt }) : text('lab.noAlternative');
    image.before(fallback);
    image.hidden = true;
  });
}

function render(focus = false) {
  stopSpeech();
  reader?.destroy();
  const locale = getLocale(route.locale);
  document.documentElement.lang = locale.code;
  document.documentElement.dir = locale.dir;
  document.body.dataset.mode = route.mode;
  document.title = pageTitle(route);
  document.querySelector('.lab-header').remove();
  document.querySelector('.skip').remove();
  document.body.insertAdjacentHTML('afterbegin', labHeader(route));
  document.querySelector('#demo-surface').innerHTML = renderMain(route, state);
  document.querySelector('#lab-controls').innerHTML = labControls(route, state);
  document.querySelector('.source-icon').setAttribute('aria-label', text('lab.source'));
  document.querySelector('.source-links div a').textContent = text('lab.download');
  document.querySelector('.source-links small').textContent = text('lab.private');
  applyFilter();
  updateEffect();
  reader = createReader({ root: document.querySelector('#demo-surface'), panel: document.querySelector('#reader-panel'),
    translate: text, locale: route.locale, beforeStart: () => {
      stopSpeech();
      closeEffects();
    } });
  if (focus) {
    document.querySelector('#main-title')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    announce('status.updated');
  }
}

function navigate(path, push = true, preservePosition = false) {
  const next = parseRoute(path);
  if (next.status === 404) { location.assign(path); return; }
  const sameContent = next.locale === route.locale && next.page === route.page && next.id === route.id;
  const position = preservePosition && sameContent ? capturePosition(document.querySelector('#demo-surface')) : null;
  if (push) history.pushState(null, '', next.canonical);
  route = next;
  if (!position) state.errors = {};
  render(!position);
  if (position) {
    document.querySelector('.mode-switch [aria-current]')?.focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => restorePosition(position, document.querySelector('#demo-surface'))));
  }
}

function closeEffects() {
  const dialog = document.querySelector('#effects-dialog');
  dialog.close();
  document.querySelector('#open-effects').focus();
}

function narrate() {
  stopSpeech();
  const status = document.querySelector('#speech-status');
  if (!('speechSynthesis' in window)) { status.textContent = text('lab.speechUnavailable'); return; }
  const requested = route.locale.toLowerCase();
  const voices = speechSynthesis.getVoices().filter(voice => voice.localService);
  const voice = voices.find(voice => voice.lang.toLowerCase() === requested) ||
    voices.find(voice => voice.lang.toLowerCase().split('-')[0] === requested.split('-')[0]);
  if (!voice) { status.textContent = text('lab.speechUnavailable'); return; }
  const blocks = [...document.querySelectorAll('#main [data-narrate]')].filter(block =>
    block.getClientRects().length && block.textContent.trim());
  const generation = speechGeneration;
  let index = 0;
  speaking = true;
  status.textContent = text('lab.speechStarted');
  // Close the dialog so the highlighted content is visible, without moving focus into it.
  closeEffects();
  const next = () => {
    document.querySelectorAll('.narrating').forEach(element => element.classList.remove('narrating'));
    if (!speaking || generation !== speechGeneration || index >= blocks.length) { speaking = false; return; }
    const block = blocks[index++];
    const utterance = new SpeechSynthesisUtterance(block.textContent);
    utterance.lang = voice.lang;
    utterance.voice = voice;
    utterance.onstart = () => { if (generation === speechGeneration) block.classList.add('narrating'); };
    utterance.onend = () => { if (generation === speechGeneration) next(); };
    utterance.onerror = event => {
      if (generation !== speechGeneration || ['canceled', 'interrupted'].includes(event.error)) return;
      stopSpeech();
      document.querySelector('#speech-status').textContent = text('lab.speechError');
      document.querySelector('#lab-status').textContent = text('lab.speechError');
    };
    speechSynthesis.speak(utterance);
  };
  next();
}

for (const name of ['pointerdown', 'click']) {
  document.addEventListener(name, event => {
    if (state.effects.includes('keyboard') && event.target.closest('#demo-surface') &&
        (name === 'pointerdown' || event.detail > 0)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      announce('lab.keyboardHint');
    }
  }, true);
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !document.querySelector('#effects-dialog').open && state.effects.length) {
    state.effects = [];
    document.querySelector('#effect').value = 'none';
    document.querySelectorAll('[id^="effect-"]').forEach(input => { if (input.type === 'checkbox') input.checked = false; });
    updateEffect();
    document.querySelector('#open-effects').focus();
  }
});

document.addEventListener('focusin', event => {
  if (!event.target.closest('#demo-surface') || !event.target.matches(':focus-visible')) return;
  const rect = event.target.getBoundingClientRect();
  const shell = ['.lab-header', '.mode-switch', '.source-links', '.lab-trigger', '#effect-note:not([hidden])', '#reader-panel:not([hidden])'].map(selector =>
    document.querySelector(selector)?.getBoundingClientRect()).filter(Boolean);
  if (shell.some(box => rect.left < box.right && rect.right > box.left && rect.top < box.bottom && rect.bottom > box.top)) {
    event.target.scrollIntoView({ block: 'center', inline: 'nearest' });
  }
});

document.addEventListener('click', event => {
  const link = event.target.closest('a[data-route]');
  if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) {
    event.preventDefault();
    navigate(new URL(link.href).pathname, true, Boolean(link.closest('.mode-switch')));
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  switch (button.id) {
    case 'open-effects': reader?.stop(); document.querySelector('#effects-dialog').showModal(); break;
    case 'close-effects': closeEffects(); break;
    case 'reset':
      stopSpeech();
      Object.assign(state, { booking: emptyBooking(), errors: {}, confirmed: false, category: 'all', search: '', effects: [], settings: initialSettings() });
      render();
      document.querySelector('#open-effects').focus();
      announce('lab.resetDone');
      break;
    case 'settings-reset':
      state.settings = initialSettings();
      render();
      document.querySelector('#effects-dialog').showModal();
      document.querySelector('#settings-reset').focus();
      announce('lab.settingsDone');
      break;
    case 'effects-reset':
    case 'effects-reset-visible':
      state.effects = [];
      render();
      document.querySelector('#open-effects').focus();
      break;
    case 'new-booking':
      state.booking = emptyBooking(); state.confirmed = false;
      navigate(routePath({ ...route, page: 'book' }));
      break;
    case 'speech-start': narrate(); break;
    case 'reader-start': reader.start(); break;
    case 'speech-pause':
      if ('speechSynthesis' in window && speaking) {
        speechSynthesis.paused ? speechSynthesis.resume() : speechSynthesis.pause();
        document.querySelector('#speech-status').textContent = text('lab.speechPaused');
      } else document.querySelector('#speech-status').textContent = text('lab.speechUnavailable');
      break;
    case 'speech-stop': stopSpeech(true); break;
  }
});

document.addEventListener('input', event => {
  if (event.target.id === 'search') { state.search = event.target.value; stopSpeech(); applyFilter(); }
  if (event.target.closest('#booking') && Object.hasOwn(state.booking, event.target.name)) {
    state.booking[event.target.name] = event.target.value;
    state.confirmed = false;
  }
});

document.addEventListener('change', event => {
  const { id, value, checked } = event.target;
  if (id === 'locale') navigate(routePath({ ...route, locale: value }));
  if (id === 'category') { state.category = value; stopSpeech(); applyFilter(); }
  if (id === 'effect') { state.effects = toggleEffect(state.effects, value, value !== 'none'); updateEffect(); }
  if (id.startsWith('effect-') && event.target.type === 'checkbox') {
    state.effects = toggleEffect(state.effects, id.slice(7), checked);
    updateEffect();
  }
  if (id === 'text-scale') { state.settings.scale = value; applySettings(); }
  if (id.startsWith('s-')) { state.settings[id.slice(2)] = checked; applySettings(); }
});

document.addEventListener('reset', event => {
  if (event.target.id === 'filters') {
    event.preventDefault(); state.category = 'all'; state.search = ''; stopSpeech(); applyFilter();
  }
});

document.addEventListener('submit', event => {
  if (event.target.id === 'booking') {
    event.preventDefault();
    state.errors = validateBooking(state.booking);
    if (Object.keys(state.errors).length) {
      render();
      document.querySelector('#errors').focus();
    } else navigate(routePath({ ...route, page: 'review' }));
  } else if (event.target.id === 'confirm') {
    event.preventDefault();
    if (Object.keys(validateBooking(state.booking)).length) {
      navigate(routePath({ ...route, page: 'book' }));
    } else {
      state.confirmed = true;
      navigate(routePath({ ...route, page: 'confirmation' }));
    }
  } else if (event.target.id === 'filters') event.preventDefault();
});

window.addEventListener('popstate', () => {
  const next = parseRoute(location.pathname);
  navigate(location.pathname, false, next.mode !== route.mode);
});
window.addEventListener('pagehide', () => stopSpeech());
document.addEventListener('cancel', event => {
  if (event.target.id === 'effects-dialog') {
    event.preventDefault();
    closeEffects();
  }
}, true);
render();
