import { computeAccessibleName, computeAccessibleDescription, getRole, isInaccessible } from 'dom-accessibility-api';

const interactive = new Set(['button', 'link', 'textbox', 'searchbox', 'combobox', 'listbox',
  'checkbox', 'radio', 'spinbutton', 'slider', 'switch']);
const landmarks = new Set(['banner', 'navigation', 'main', 'complementary', 'contentinfo', 'region', 'form', 'search']);
const normalized = value => String(value || '').replace(/\s+/g, ' ').trim();

export function effectiveLanguage(element) {
  return element.closest('[lang]')?.getAttribute('lang') || '';
}

export function selectVoice(voices, language, fallbackLanguage) {
  const local = voices.filter(voice => voice.localService);
  const match = requested => {
    if (!requested) return null;
    const tag = requested.toLowerCase();
    return local.find(voice => voice.lang.toLowerCase() === tag) ||
      local.find(voice => voice.lang.toLowerCase().split('-')[0] === tag.split('-')[0]) || null;
  };
  const voice = match(language);
  return { voice: voice || match(fallbackLanguage), fallback: !voice };
}

export function describeElement(element) {
  const role = getRole(element) || (element.tagName === 'IMG' ? 'img' : 'text');
  const name = computeAccessibleName(element, { computedStyleSupportsPseudoElements: false });
  const states = [];
  for (const [attribute, state] of [['aria-expanded', 'expanded'], ['aria-pressed', 'pressed'], ['aria-checked', 'checked']]) {
    if (element.hasAttribute(attribute)) states.push(element.getAttribute(attribute) === 'true' ? state : `not-${state}`);
  }
  if (element.matches(':disabled,[aria-disabled="true"]')) states.push('disabled');
  if (element.matches(':required,[aria-required="true"]')) states.push('required');
  if (element.getAttribute('aria-invalid') === 'true') states.push('invalid');
  if (element.matches('input[type="checkbox"],input[type="radio"]')) states.push(element.checked ? 'checked' : 'not-checked');
  if (element.hasAttribute('aria-current') && element.getAttribute('aria-current') !== 'false') states.push('current');
  let filename = '';
  if (element.tagName === 'IMG' && !element.hasAttribute('alt') && !name) {
    filename = (element.getAttribute('src') || '').split('/').pop()?.split(/[?#]/)[0] || '';
  }
  return { element, role, name, filename, language: effectiveLanguage(element),
    value: element.tagName === 'SELECT' ? element.selectedOptions[0]?.textContent : element.matches('input:not([type="password"]),textarea') ? element.value : '',
    description: computeAccessibleDescription(element, { computedStyleSupportsPseudoElements: false }),
    level: role === 'heading' ? Number(element.getAttribute('aria-level') || element.tagName.slice(1)) : null,
    states: [...new Set(states)], kind: interactive.has(role) ? 'field' : landmarks.has(role) ? 'landmark' :
      role === 'heading' ? 'heading' : 'item' };
}

export function collectReaderItems(root) {
  const items = [];
  function visit(node) {
    if (node.nodeType === 3) {
      const name = normalized(node.textContent);
      if (name) items.push({ element: node.parentElement, role: 'text', name, states: [],
        language: effectiveLanguage(node.parentElement), kind: 'item' });
      return;
    }
    if (node.nodeType !== 1 || node.matches('script,style,svg,[data-reader-ignore]') ||
        isInaccessible(node) || !node.getClientRects().length) return;
    const item = describeElement(node);
    if (interactive.has(item.role) || item.role === 'heading' || item.role === 'img') {
      items.push(item);
      return;
    }
    if (landmarks.has(item.role)) items.push(item);
    for (const child of node.childNodes) visit(child);
  }
  visit(root);
  return items;
}

export function createReader({ root, panel, translate, locale, beforeStart, onStop }) {
  let active = false;
  let index = -1;
  let items = [];
  let generation = 0;
  let highlighted = null;
  const t = translate;
  const log = panel.querySelector('#reader-log');
  const caption = panel.querySelector('#reader-caption');
  const voiceStatus = panel.querySelector('#reader-voice-status');
  const speechEnabled = panel.querySelector('#reader-audio');
  function positionPanel() {
    const bottomSpace = [...document.querySelectorAll(matchMedia('(max-width:650px)').matches ? '.lab-trigger,#effect-note:not([hidden])' : '.source-links,#effect-note:not([hidden])')]
      .filter(element => getComputedStyle(element).position === 'fixed')
      .map(element => innerHeight - element.getBoundingClientRect().top);
    panel.style.setProperty('--reader-bottom-space', `${Math.max(0, ...bottomSpace)}px`);
  }
  function cancel() {
    generation++;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  function clearHighlight() {
    highlighted?.classList.remove('reader-highlight');
    highlighted = null;
  }
  function stop(returnFocus = false) {
    active = false;
    cancel();
    clearHighlight();
    panel.hidden = true;
    document.body.classList.remove('reader-active');
    // The caption log may contain invented field values: do not retain it after stopping.
    log.replaceChildren();
    caption.textContent = '';
    onStop?.();
    if (returnFocus) document.querySelector('#open-effects')?.focus();
  }
  function say(item) {
    cancel();
    clearHighlight();
    highlighted = item.element;
    highlighted.classList.add('reader-highlight');
    const heading = item.role === 'heading' ? t('reader.heading', { level: item.level }) :
      t(`reader.role.${item.role in roleKeys ? roleKeys[item.role] : 'text'}`);
    const name = [item.name || item.filename || '', item.value].filter(Boolean).join(', ');
    const states = item.states.map(state => t(`reader.state.${state}`)).join(', ');
    const captionLanguage = item.element.closest('[data-reader-language]')?.dataset.readerLanguage || locale;
    const chunks = [
      { value: heading, language: locale }, { value: name, language: item.language, captionLanguage },
      { value: states, language: locale }, { value: item.description, language: item.language, captionLanguage: locale }
    ].filter(chunk => chunk.value);
    function announcement(element) {
      element.replaceChildren();
      for (const [index, chunk] of chunks.entries()) {
        if (index) element.append('. ');
        const span = document.createElement('span');
        span.lang = chunk.captionLanguage || chunk.language || locale;
        span.textContent = chunk.value;
        element.append(span);
      }
    }
    const entry = document.createElement('li');
    const description = document.createElement('span');
    announcement(description);
    entry.append(description);
    const meta = document.createElement('small');
    const voices = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
    const selected = selectVoice(voices, item.language, locale);
    meta.textContent = selected.voice ? t(selected.fallback ? 'reader.fallback' : 'reader.voice', {
      language: item.language || t('reader.unknownLanguage'), voice: selected.voice.name
    }) : t('reader.noVoice', { language: item.language || t('reader.unknownLanguage') });
    entry.append(meta);
    log.append(entry);
    while (log.children.length > 12) log.firstElementChild.remove();
    announcement(caption);
    voiceStatus.textContent = meta.textContent;
    panel.dataset.language = item.language;
    panel.dataset.voiceLanguage = selected.voice?.lang || '';
    item.element.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const top = Math.max(12, ...[...document.querySelectorAll('.lab-header,.mode-switch,.source-links')]
      .filter(element => ['fixed', 'sticky'].includes(getComputedStyle(element).position) &&
        element.getBoundingClientRect().top < innerHeight * .4)
      .map(element => element.getBoundingClientRect().bottom + 12));
    const bottom = panel.getBoundingClientRect().top - 12;
    const rect = item.element.getBoundingClientRect();
    if (bottom > top) window.scrollBy(0, (rect.top + rect.bottom) / 2 - (top + bottom) / 2);
    if (!speechEnabled.checked || !selected.voice || !('SpeechSynthesisUtterance' in window)) return;
    const token = generation;
    // Interface roles use the lab locale; the actual accessible name/content uses its effective lang.
    let cursor = 0;
    const speakNext = () => {
      if (!active || token !== generation || cursor >= chunks.length) return;
      const chunk = chunks[cursor++];
      const choice = selectVoice(voices, chunk.language, locale);
      if (!choice.voice) {
        voiceStatus.textContent = t('reader.noVoice', { language: chunk.language });
        speakNext();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(chunk.value);
      utterance.voice = choice.voice;
      utterance.lang = choice.voice.lang;
      utterance.onend = speakNext;
      utterance.onerror = event => {
        if (token === generation && !['canceled', 'interrupted'].includes(event.error)) {
          voiceStatus.textContent = t('lab.speechError');
        }
      };
      speechSynthesis.speak(utterance);
    };
    speakNext();
  }
  function move(direction = 1, kind = 'item') {
    if (!active) return;
    items = collectReaderItems(root);
    const current = highlighted ? items.findIndex(item => item.element === highlighted && item.name === caption.dataset.name) : index;
    index = current >= 0 ? current : index;
    let next = index + direction;
    while (next >= 0 && next < items.length && kind !== 'item' && items[next].kind !== kind) next += direction;
    if (next < 0 || next >= items.length) { voiceStatus.textContent = t('reader.boundary'); return; }
    index = next;
    caption.dataset.name = items[index].name;
    say(items[index]);
  }
  function start() {
    beforeStart?.();
    active = true;
    index = -1;
    panel.hidden = false;
    document.body.classList.add('reader-active');
    positionPanel();
    panel.querySelector('#reader-pad').focus({ preventScroll: true });
    move();
  }
  panel.addEventListener('click', event => {
    const action = event.target.closest('[data-reader-action]')?.dataset.readerAction;
    if (action === 'stop') stop(true);
    else if (action === 'next' || action === 'previous') move(action === 'next' ? 1 : -1,
      panel.querySelector('#reader-kind').value);
  });
  panel.querySelector('#reader-pad').addEventListener('keydown', event => {
    const kind = { h: 'heading', l: 'landmark', f: 'field' }[event.key.toLowerCase()];
    if (!kind && !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    move(event.key === 'ArrowUp' || event.shiftKey ? -1 : 1, kind || 'item');
  });
  speechEnabled.addEventListener('change', () => { if (!speechEnabled.checked) cancel(); });
  function keydown(event) { if (active && event.key === 'Escape') { stop(true); event.preventDefault(); } }
  function focusin(event) {
    if (active && !root.contains(event.target) && !panel.contains(event.target)) { stop(); return; }
    if (active && root.contains(event.target) && !event.target.matches('#reader-pad')) {
      items = collectReaderItems(root);
      const found = items.findIndex(item => item.element === event.target);
      if (found >= 0) { index = found; caption.dataset.name = items[index].name; say(items[index]); }
    }
  }
  document.addEventListener('keydown', keydown);
  document.addEventListener('focusin', focusin);
  window.addEventListener('resize', positionPanel);
  return { start, stop, destroy() { stop(); document.removeEventListener('keydown', keydown);
    document.removeEventListener('focusin', focusin); window.removeEventListener('resize', positionPanel); } };
}

const roleKeys = {
  button: 'button', link: 'link', textbox: 'textbox', searchbox: 'searchbox', combobox: 'combobox',
  listbox: 'combobox', checkbox: 'checkbox', radio: 'radio', spinbutton: 'textbox', slider: 'slider',
  switch: 'checkbox', img: 'img', navigation: 'navigation', main: 'main', banner: 'banner',
  contentinfo: 'contentinfo', complementary: 'complementary', region: 'region', form: 'form', search: 'search'
};
