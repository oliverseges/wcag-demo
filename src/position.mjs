function selectorFor(element, root) {
  const parts = [];
  for (let node = element; node && node !== root; node = node.parentElement) {
    if (node.id) { parts.unshift(`#${CSS.escape(node.id)}`); return parts.join(' > '); }
    const siblings = [...node.parentElement.children].filter(sibling => sibling.tagName === node.tagName);
    parts.unshift(`${node.tagName.toLowerCase()}:nth-of-type(${siblings.indexOf(node) + 1})`);
  }
  return `#demo-surface > ${parts.join(' > ')}`;
}

export function capturePosition(root) {
  if (scrollY <= 32) return { top: true, anchors: [], ratio: 0 };
  const bar = document.querySelector('.mode-switch').getBoundingClientRect();
  const header = document.querySelector('.lab-header');
  const readingLine = Math.max(24, bar.bottom + 24,
    getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().bottom + 24 : 0);
  const candidates = [...root.querySelectorAll('h1,h2,h3,p,label,input,select,button,img')]
    .filter(element => !element.closest('.mode-explanation') && element.getClientRects().length)
    .map(element => ({ element, rect: element.getBoundingClientRect() }))
    .filter(({ rect }) => rect.bottom > readingLine && rect.top < innerHeight - 80)
    .sort((a, b) => Math.abs(a.rect.top - readingLine) - Math.abs(b.rect.top - readingLine));
  const anchors = [];
  for (let node = candidates[0]?.element; node && node !== root; node = node.parentElement) {
    anchors.push({ selector: selectorFor(node, root), offset: node.getBoundingClientRect().top });
  }
  return { anchors, ratio: scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) };
}

export function restorePosition(snapshot, root) {
  if (snapshot.top) { window.scrollTo(0, 0); return; }
  for (const anchor of snapshot.anchors) {
    const element = root.querySelector(anchor.selector);
    if (!element || !element.getClientRects().length) continue;
    window.scrollBy(0, element.getBoundingClientRect().top - anchor.offset);
    return;
  }
  window.scrollTo(0, snapshot.ratio * Math.max(0, document.documentElement.scrollHeight - innerHeight));
}
