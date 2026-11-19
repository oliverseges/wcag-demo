export function effectiveAim(x, y) {
  return { x: Math.round(x / 8) * 8 + 18, y: Math.round(y / 8) * 8 + 10 };
}

export function createAim({ root, enabled, onMiss, onHit, onPicker }) {
  let pointerType = '';
  const marker = () => document.querySelector('#effective-pointer');
  const hide = () => { const element = marker(); if (element) element.hidden = true; };
  function point(event) {
    const aim = effectiveAim(event.clientX, event.clientY);
    const hit = document.elementFromPoint(aim.x, aim.y);
    const inside = hit && root.contains(hit);
    const element = marker();
    element.hidden = !inside;
    element.style.left = `${aim.x}px`;
    element.style.top = `${aim.y}px`;
    return { aim, hit: inside ? hit : null };
  }
  root.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !enabled()) { hide(); return; }
    point(event);
  });
  root.addEventListener('pointerleave', hide);
  root.addEventListener('pointerdown', event => {
    pointerType = event.pointerType;
    if (!enabled() || pointerType !== 'mouse' || event.button !== 0) return;
    point(event);
    // Cancel physical-target focus/pickers; activation is resolved once at the displayed aim.
    event.preventDefault();
  }, true);
  root.addEventListener('click', event => {
    if (!enabled() || !event.isTrusted || !event.detail || event.button !== 0 ||
        (event.pointerType || pointerType) !== 'mouse') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const { aim, hit } = point(event);
    const target = hit?.closest('a[href],button,input,select,textarea,summary');
    if (!target || !root.contains(target) || target.matches(':disabled,[aria-disabled="true"]')) { onMiss(); return; }
    onHit();
    if (target.tagName === 'SELECT') {
      target.focus({ preventScroll: true });
      if (typeof target.showPicker !== 'function') { onPicker(); return; }
      try { target.showPicker(); }
      catch (error) {
        if (!(error instanceof DOMException) || !['NotAllowedError', 'NotSupportedError'].includes(error.name)) throw error;
        onPicker();
      }
      return;
    }
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1,
      clientX: aim.x, clientY: aim.y, button: 0, ctrlKey: event.ctrlKey, metaKey: event.metaKey,
      shiftKey: event.shiftKey, altKey: event.altKey }));
    if (target.isConnected) target.focus({ preventScroll: true });
  }, true);
  return { reset: hide };
}
