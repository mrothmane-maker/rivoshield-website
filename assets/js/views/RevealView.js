import { qsa, reducedMotion } from '../core/dom.js';

/**
 * Motion boot. Content is never hidden before this runs: the page is complete as static HTML.
 * With motion allowed, the motion module (GSAP + ScrollTrigger + Lenis, assets/js/motion/) is
 * loaded as a separate dynamic import. If it fails to load or throws, <html> gets "js-off",
 * nothing is left hidden, and the site works as it is.
 */
export class RevealView {
  constructor(app) {
    const html = document.documentElement;
    html.classList.add('js');
    this.app = app;
    if (reducedMotion()) { html.classList.add('is-still'); return; }
    // any uncaught error after start-up releases whatever is still waiting to be revealed
    window.addEventListener('error', () => html.classList.remove('motion-alive'));
    this.ready = import('../motion/motion.js')
      .then((m) => { this.motion = m.start(app); return this.motion; })
      .catch((err) => {
        html.classList.remove('motion-alive');
        html.classList.add('js-off');
        qsa('.rs-pending').forEach((el) => el.classList.remove('rs-pending'));
        console.warn('[rivoshield] motion off:', err?.message || err);
      });
  }
  /** Called after a view renders new content (cards, builder steps). */
  observe(root = document) { this.motion?.observe(root); }
}
