/** Small DOM helpers shared by the views. */
export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];
export const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);
/** Event delegation: on(document, 'click', '[data-add]', handler) */
export function delegate(root, ev, sel, fn) {
  root.addEventListener(ev, (e) => {
    const target = e.target.closest(sel);
    if (target && root.contains(target)) fn(e, target);
  });
}
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Focus trap + Escape for dialogs. Returns a release function. */
export function trapFocus(container, onEscape) {
  const prev = document.activeElement;
  const sel = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
  const handler = (e) => {
    if (e.key === 'Escape') { onEscape?.(); return; }
    if (e.key !== 'Tab') return;
    const items = qsa(sel, container).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', handler);
  setTimeout(() => qsa(sel, container).find((el) => el.offsetParent !== null)?.focus(), 30);
  return (keepFocus) => { document.removeEventListener('keydown', handler); if (!keepFocus) prev?.focus?.(); };
}
