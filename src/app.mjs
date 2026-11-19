import { getLocale } from './i18n/locales.mjs';
import { message } from './i18n/messages.mjs';
import { parseRoute, routePath } from './routes.mjs';
import { labHeader, renderMain, pageTitle } from './render.mjs';
import { emptyBooking, validateBooking } from './booking.mjs';
import { labControls, motorExercise, initialSettings } from './lab.mjs';

let route = parseRoute(location.pathname);
const state = {
  interactive: true,
  booking: emptyBooking(), errors: {}, confirmed: false, category: 'all', search: '',
  effect: 'none', settings: initialSettings()
};
let speaking = false;
let speechGeneration = 0;
let motor = { x: 25, y: 50 };
const text = (key, values) => message(route.locale, key, values);
const announce = key => { document.querySelector('#lab-status').textContent = text(key); };

function stopSpeech(announceStop = false) {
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
  const enabled = route.mode === 'S';
  document.body.dataset.targets = String(enabled && state.settings.targets);
  demo.style.setProperty('--scale', enabled ? Number(state.settings.scale) / 100 : 1);
  demo.style.setProperty('--space', enabled && state.settings.spacing ? 1 : 0);
  demo.dataset.clutter = String(enabled && state.settings.clutter);
  demo.dataset.targets = String(enabled && state.settings.targets);
  demo.dataset.effect = state.effect;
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
  const note = document.querySelector('#effect-note');
  note.hidden = state.effect === 'none';
  note.textContent = text(state.effect === 'keyboard' ? 'lab.keyboardHint' : 'lab.effectActive');
  document.querySelector('.motor-exercise')?.remove();
  if (state.effect === 'motor') document.querySelector('#main').insertAdjacentHTML('beforeend', motorExercise(route.locale));
  motor = { x: 25, y: 50 };
}

function render(focus = false) {
  stopSpeech();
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
  if (focus) {
    document.querySelector('#main-title')?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    announce('status.updated');
  }
}

function navigate(path, push = true) {
  const next = parseRoute(path);
  if (next.status === 404) { location.assign(path); return; }
  if (push) history.pushState(null, '', next.canonical);
  route = next;
  state.errors = {};
  render(true);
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

function activateMotor(force = false) {
  const hit = force || Math.hypot(motor.x - 75, motor.y - 50) <= 8;
  document.querySelector('#motor-status').textContent = text(hit ? 'motor.success' : 'motor.retry');
}

function positionMotor() {
  const pointer = document.querySelector('.virtual-pointer');
  pointer.style.left = `${motor.x}%`;
  pointer.style.top = `${motor.y}%`;
}

document.addEventListener('pointermove', event => {
  const area = event.target.closest('#motor-area');
  if (!area) return;
  const rect = area.getBoundingClientRect();
  motor.x = Math.min(95, Math.max(5, Math.round((event.clientX - rect.left) / rect.width * 20) * 5));
  motor.y = Math.min(90, Math.max(10, Math.round((event.clientY - rect.top) / rect.height * 10) * 10));
  positionMotor();
});

for (const name of ['pointerdown', 'click']) {
  document.addEventListener(name, event => {
    if (state.effect === 'keyboard' && event.target.closest('#demo-surface') &&
        (name === 'pointerdown' || event.detail > 0)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      announce('lab.keyboardHint');
    }
  }, true);
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !document.querySelector('#effects-dialog').open && state.effect !== 'none') {
    state.effect = 'none';
    document.querySelector('#effect').value = 'none';
    updateEffect();
    document.querySelector('#open-effects').focus();
  }
  if (event.target.id !== 'motor-area') return;
  const delta = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[event.key];
  if (delta) {
    event.preventDefault();
    motor.x = Math.max(5, Math.min(95, motor.x + delta[0]));
    motor.y = Math.max(10, Math.min(90, motor.y + delta[1]));
    positionMotor();
  } else if ([' ', 'Enter'].includes(event.key)) { event.preventDefault(); activateMotor(); }
});

document.addEventListener('focusin', event => {
  if (!event.target.closest('#demo-surface') || !event.target.matches(':focus-visible')) return;
  const rect = event.target.getBoundingClientRect();
  const shell = ['.lab-header', '.source-links', '.lab-trigger'].map(selector =>
    document.querySelector(selector)?.getBoundingClientRect()).filter(Boolean);
  if (shell.some(box => rect.left < box.right && rect.right > box.left && rect.top < box.bottom && rect.bottom > box.top)) {
    event.target.scrollIntoView({ block: 'center', inline: 'nearest' });
  }
});

document.addEventListener('click', event => {
  const link = event.target.closest('a[data-route]');
  if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) {
    event.preventDefault();
    navigate(new URL(link.href).pathname);
    return;
  }
  const button = event.target.closest('button');
  if (event.target.closest('#motor-area')) { activateMotor(); return; }
  if (!button) return;
  switch (button.id) {
    case 'open-effects': document.querySelector('#effects-dialog').showModal(); break;
    case 'close-effects': closeEffects(); break;
    case 'reset':
      stopSpeech();
      Object.assign(state, { booking: emptyBooking(), errors: {}, confirmed: false, category: 'all', search: '', effect: 'none', settings: initialSettings() });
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
    case 'new-booking':
      state.booking = emptyBooking(); state.confirmed = false;
      navigate(routePath({ ...route, page: 'book' }));
      break;
    case 'speech-start': narrate(); break;
    case 'speech-pause':
      if ('speechSynthesis' in window && speaking) {
        speechSynthesis.paused ? speechSynthesis.resume() : speechSynthesis.pause();
        document.querySelector('#speech-status').textContent = text('lab.speechPaused');
      } else document.querySelector('#speech-status').textContent = text('lab.speechUnavailable');
      break;
    case 'speech-stop': stopSpeech(true); break;
    case 'motor-activate': activateMotor(true); break;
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
  if (id === 'effect') { state.effect = value; updateEffect(); }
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

window.addEventListener('popstate', () => { route = parseRoute(location.pathname); state.errors = {}; render(true); });
window.addEventListener('pagehide', () => stopSpeech());
document.addEventListener('cancel', event => {
  if (event.target.id === 'effects-dialog') {
    event.preventDefault();
    closeEffects();
  }
}, true);
render();
