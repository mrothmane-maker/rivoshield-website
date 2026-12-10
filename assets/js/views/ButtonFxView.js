/**
 * Press effect for every .rs-btn: two diamonds open from the point that was pressed
 * (mouse, finger or keyboard). The cuts and corner brackets move in CSS.
 * One delegated listener for the whole page; nothing runs with "reduce motion".
 */
export class ButtonFxView {
  constructor() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ripple = (btn, x, y) => {
      if (reduced.matches) return;
      const r = btn.getBoundingClientRect();
      const span = document.createElement('span');
      span.className = 'rs-ripple';
      span.setAttribute('aria-hidden', 'true');
      const px = x ?? r.left + r.width / 2, py = y ?? r.top + r.height / 2;
      span.style.left = `${px - r.left}px`;
      span.style.top = `${py - r.top}px`;
      // big enough to cover the farthest corner (the diamond is 12px wide)
      const far = Math.hypot(Math.max(px - r.left, r.right - px), Math.max(py - r.top, r.bottom - py));
      span.style.setProperty('--rs', (far * 2.4 / 12).toFixed(1));
      const twin = span.cloneNode();
      btn.append(span, twin);
      twin.addEventListener('animationend', () => { span.remove(); twin.remove(); }, { once: true });
    };
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest?.('.rs-btn');
      if (btn && !btn.disabled) ripple(btn, e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('rs-btn')) ripple(e.target);
    });
  }
}
