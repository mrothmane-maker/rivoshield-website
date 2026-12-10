import { qsa } from '../core/dom.js';
import { clock } from '../core/clock.js';
import { vehicleName } from '../data/vehicles.js';
import { icon } from './templates/icons.js';
import { esc } from './templates/layout.js';

/**
 * Next step: the guide. One bronze action that always says what to do next, chosen from what the
 * visitor has already done (not from where they are on the page):
 *   no pickup chosen          -> choose my pickup
 *   pickup, no parts          -> see the parts for that pickup
 *   parts in the configuration -> finish my request
 * Phones: a bar at the bottom. Desktop: a small plate in the bottom corner. It steps aside while the
 * page already shows the same kind of action (hero buttons, the builder, quote forms, footer), and
 * while the visitor scrolls down to read; it comes back on scroll up or once the page is still.
 */
// one key action per screen: it also steps aside when the page shows its own bronze key, or a grid of cards with their own buttons
const HIDE_ON = '.hero__ctas, #picker, [data-quote-form], .site-footer, .builder, .product-grid, .vehicle-grid, main .rs-btn--blue';
// what the floating plate must never sit on
const CONTENT = 'a, button, input, select, textarea, label, img, video, canvas, p, li, h1, h2, h3, h4, td, th, figcaption, .rs-card, .product-card, .vehicle-card';
const WIDE = window.matchMedia('(min-width: 721px)');
const PAGES = new Set(['home', 'collections', 'category', 'vehicles', 'vehicle', 'product', 'about']);

export class NextStepView {
  constructor(t, { garage, setup }) {
    Object.assign(this, { t, garage, setup });
    this.page = document.body.dataset.page;
    if (!PAGES.has(this.page)) return;
    this.el = document.createElement('div');
    this.el.className = 'next-step';
    this.el.setAttribute('data-next', '');
    this.el.innerHTML = `<a class="rs-btn rs-btn--blue rs-fasteners next-step__btn" href="#">
      <span class="next-step__k">${esc(t('next.label'))}</span><span class="next-step__label" data-next-label></span>${icon('arrow')}</a>`;
    document.body.append(this.el);
    this.link = this.el.firstElementChild;
    this.label = this.el.querySelector('[data-next-label]');
    this.covering = new Set();
    this.past = false;
    // shown once the visitor is past the first screen; hidden while a block with its own action is in view
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? this.covering.add(e.target) : this.covering.delete(e.target)));
      this.sync();
    }, { rootMargin: '0px 0px -12% 0px' });
    qsa(HIDE_ON).forEach((n) => io.observe(n));
    const sentinel = document.querySelector('main > :first-child');
    if (sentinel) new IntersectionObserver(([e]) => { this.past = !e.isIntersecting || e.boundingClientRect.top < -window.innerHeight * 0.5; this.sync(); }, { threshold: [0, 0.4] }).observe(sentinel);
    // step aside while reading down; read on the shared clock, no scroll listener of its own
    let last = window.scrollY, still = 0;
    this.reading = false;
    clock.add(() => {
      const y = window.scrollY, d = y - last;
      last = y;
      if (d > 2) { still = 0; if (!this.reading) { this.reading = true; this.sync(); } }
      else if (d < -2 || (this.reading && ++still > 40)) { still = 0; if (this.reading) { this.reading = false; this.sync(); } }
    });
    garage.subscribe(() => this.render());
    setup.subscribe(() => this.render());
    this.render();
  }
  /** The next action as { key, label, href }, or null when this page has nothing to add. */
  next() {
    const { t, garage, setup } = this;
    const v = garage.vehicle;
    if (setup.count) return { key: 'order', label: t('next.order', { n: setup.count }), href: t.url('/builder.html#send') };
    if (this.page === 'product') return null; // the product page has its own action: add this part
    if (v) {
      if (this.page === 'collections' || this.page === 'category') return null; // already looking at the parts
      return { key: 'parts', label: t('next.parts', { name: vehicleName(v) }), href: t.url(`/collections.html?vehicle=${v.id}`) };
    }
    return { key: 'pick', label: t('next.pick'), href: this.page === 'home' ? '#picker' : t.url('/builder.html') };
  }
  render() {
    if (!this.el) return;
    const n = this.next();
    this.action = n;
    if (n) {
      this.link.href = n.href;
      this.link.dataset.next = n.key;
      this.label.textContent = n.label;
    }
    this.sync();
  }
  /**
   * Desktop: the plate floats in the bottom corner, so it only appears where that corner holds no
   * content (text, buttons, images, cards). Phones use a full-width bar and the "reading" rule.
   */
  cornerFree() {
    if (!WIDE.matches) return true;
    const w = this.link.offsetWidth, h = this.link.offsetHeight, rtl = document.dir === 'rtl';
    const right = rtl ? 24 + w : window.innerWidth - 24, bottom = window.innerHeight - 24;
    for (const fx of [0.02, 0.35, 0.7, 0.98]) for (const fy of [0.05, 0.5, 0.95]) {
      const x = right - w * (1 - fx), y = bottom - h * (1 - fy);
      const hit = document.elementsFromPoint(x, y).find((n) => !this.el.contains(n));
      if (hit?.closest(CONTENT)) return false;
    }
    return true;
  }
  sync() {
    if (!this.el) return;
    const show = !!this.action && this.past && this.covering.size === 0 && !this.reading && this.cornerFree();
    this.el.classList.toggle('is-shown', show);
    this.el.inert = !show;
    document.documentElement.classList.toggle('has-next', show);
  }
}
