import { qsa, reducedMotion } from '../core/dom.js';

/** Scroll-triggered reveals and number count-ups. */
export class RevealView {
  constructor() {
    document.documentElement.classList.add('js');
    if (!('IntersectionObserver' in window) || reducedMotion()) {
      qsa('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
      return;
    }
    this.io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        qsa('[data-count]', e.target).forEach((n) => this.count(n));
        this.io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    this.observe();
  }
  observe(root = document) {
    if (!this.io) { qsa('[data-reveal]', root).forEach((el) => el.classList.add('is-visible')); return; }
    qsa('[data-reveal]:not(.is-visible)', root).forEach((el, i) => { if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', i % 6); this.io.observe(el); });
  }
  count(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    const start = performance.now();
    const dur = 1300;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}
