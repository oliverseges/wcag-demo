import { translator } from './render.mjs';
import { getLocale } from './i18n/locales.mjs';

export const initialSettings = () => ({ scale: '100', spacing: false, clutter: false, targets: false });
export const colorEffects = ['protan', 'deutan', 'tritan'];
export const effects = ['blur', 'contrast', 'dim', 'field', 'images', 'keyboard', 'motor'];

export function toggleEffect(active, effect, enabled) {
  const next = active.filter(value => value !== effect && !((effect === 'none' || colorEffects.includes(effect)) && colorEffects.includes(value)));
  return enabled && effect !== 'none' ? [...next, effect] : next;
}
export function labControls(route, state) {
  const t = translator(route.locale);
  return `<button type="button" class="lab-trigger" id="open-effects" aria-haspopup="dialog">${t('lab.open')} <span aria-hidden="true">◉</span></button>
    <dialog id="effects-dialog" aria-labelledby="effects-title" aria-describedby="effects-description">
      <div class="dialog-heading"><h2 id="effects-title">${t('lab.title')}</h2><button type="button" id="close-effects">${t('lab.close')} <span aria-hidden="true">×</span></button></div>
      <p id="effects-description">${t('lab.description')}</p>
      <section aria-labelledby="reader-title"><h3 id="reader-title">${t('reader.title')}</h3>
        <p>${t('reader.description')}</p><button type="button" id="reader-start">${t('reader.start')}</button></section>
      <label for="effect">${t('lab.effect')}</label><select id="effect">${['none', ...colorEffects].map(effect =>
        `<option value="${effect}" ${state.effects.includes(effect) || effect === 'none' && !state.effects.some(value => colorEffects.includes(value)) ? 'selected' : ''}>${t(`lab.${effect}`)}</option>`).join('')}</select>
      <fieldset><legend>${t('lab.additionalEffects')}</legend>${effects.map(effect =>
        `<label class="check-row"><input type="checkbox" id="effect-${effect}" ${state.effects.includes(effect) ? 'checked' : ''}>${t(`lab.${effect}`)}</label>`).join('')}</fieldset>
      <p class="small">${t('lab.barrierDetails')}</p><p class="small">${t('lab.motorBody')}</p>
      <button type="button" id="effects-reset">${t('lab.resetEffects')}</button>
      <p class="small">${t('intro.simulations')}</p>
      <section class="narration" aria-labelledby="narration-title"><h3 id="narration-title">${t('lab.narration')}</h3>
        <p>${t('lab.narrationBody')}</p><div class="button-row"><button type="button" id="speech-start">${t('lab.start')}</button>
        <button type="button" id="speech-pause">${t('lab.pause')}</button><button type="button" id="speech-stop">${t('lab.stop')}</button></div>
        <p id="speech-status" role="status"></p>
      </section>
      ${route.mode === 'S' ? `<section aria-labelledby="s-title"><h3 id="s-title">${t('s.title')}</h3><p>${t('s.description')}</p>
        <label for="text-scale">${t('s.scale')}</label><select id="text-scale">${[100, 125, 150, 175, 200].map(scale =>
          `<option value="${scale}" ${state.settings.scale === String(scale) ? 'selected' : ''}>${new Intl.NumberFormat(getLocale(route.locale).format, { style: 'percent' }).format(scale / 100)}</option>`).join('')}</select>
        ${['spacing', 'clutter', 'targets'].map(key => `<label class="check-row"><input type="checkbox" id="s-${key}" ${state.settings[key] ? 'checked' : ''}>${t(`s.${key}`)}</label>`).join('')}
        <button type="button" id="settings-reset">${t('lab.resetSettings')}</button></section>` : ''}
      <p>${t('review.pending')}</p><button type="button" class="button dark" id="reset">${t('lab.reset')}</button>
    </dialog>
    <section id="reader-panel" class="reader-panel" aria-label="${t('reader.title')}" hidden>
      <div class="reader-heading"><h2>${t('reader.title')}</h2><button type="button" data-reader-action="stop">${t('reader.stop')}</button></div>
      <p id="reader-caption" aria-live="off"></p><p id="reader-voice-status" role="status" class="small"></p>
      <div class="reader-controls"><button type="button" id="reader-pad" aria-describedby="reader-keys">${t('reader.pad')}</button>
        <label for="reader-kind">${t('reader.kind')}</label><select id="reader-kind">
          ${['item', 'heading', 'landmark', 'field'].map(kind => `<option value="${kind}">${t(`reader.kind.${kind}`)}</option>`).join('')}</select>
        <button type="button" data-reader-action="previous">${t('reader.previous')}</button>
        <button type="button" data-reader-action="next">${t('reader.next')}</button>
        <label class="check-row"><input type="checkbox" id="reader-audio" checked>${t('reader.audio')}</label></div>
      <p class="small" id="reader-keys">${t('reader.keys')}</p>
      <details><summary>${t('reader.log')}</summary><ol id="reader-log" aria-live="off"></ol></details>
    </section>
    <div id="effect-note" class="effect-note" hidden role="status"><span id="effect-summary"></span><button type="button" id="effects-reset-visible">${t('lab.resetEffects')}</button></div>
    <div id="effective-pointer" class="effective-pointer" hidden aria-hidden="true"><span>${t('lab.motorAim')}</span></div>
    <svg class="filter-definitions" aria-hidden="true" focusable="false" color-interpolation-filters="linearRGB"><defs>
      <filter id="protan"><feColorMatrix type="matrix" values=".152286 1.052583 -.204868 0 0 .114503 .786281 .099216 0 0 -.003882 -.048116 1.051998 0 0 0 0 0 1 0"/></filter>
      <filter id="deutan"><feColorMatrix type="matrix" values=".367322 .860646 -.227968 0 0 .280085 .672501 .047413 0 0 -.011820 .042940 .968881 0 0 0 0 0 1 0"/></filter>
      <filter id="tritan"><feColorMatrix type="matrix" values="1.255528 -.076749 -.178779 0 0 -.078411 .930809 .147602 0 0 .004733 .691367 .303900 0 0 0 0 0 1 0"/></filter>
    </defs></svg>`;
}
