import { qsa } from '../core/dom.js';
import { cutFrame } from './templates/components.js';

/** Plates that carry "the cut": a laser outline drawn on entry and on hover (motion module). */
export const CUT_TARGETS = '[data-cut], .product-card, .vehicle-card, .value, .quote-form, .spec-table, .proof, .preview';

/**
 * Lays the cut outline over every plate and keeps its path matched to the plate's size and
 * chamfer (ResizeObserver, no scroll or frame work). Runs without the motion module: then the
 * outlines simply stay hidden (they are drawn only by an animation).
 */
export class CutView {
  constructor() {
    this.ro = 'ResizeObserver' in window ? new ResizeObserver((entries) => entries.forEach((e) => this.shape(e.target))) : null;
    this.observe(document);
  }
  observe(root = document) {
    const list = root.matches?.(CUT_TARGETS) ? [root] : [];
    qsa(CUT_TARGETS, root).forEach((el) => list.push(el));
    list.forEach((el) => {
      if (el.closest('[hidden]') && !el.hasAttribute('hidden')) return;
      let svg = el.querySelector(':scope > .cut-frame');
      if (!svg) { el.insertAdjacentHTML('beforeend', cutFrame()); svg = el.lastElementChild; }
      if (el.dataset.cutReady) return;
      el.dataset.cutReady = '1';
      this.shape(el);
      this.ro?.observe(el);
    });
    return list;
  }
  /** Chamfered outline (45° corners) as a path, 1 px inside the plate's clip. */
  shape(el) {
    const svg = el.querySelector(':scope > .cut-frame');
    const path = svg?.firstElementChild;
    if (!path) return;
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    const cs = getComputedStyle(el);
    const c = parseFloat(cs.getPropertyValue('--c')) || parseFloat(cs.getPropertyValue('--chamfer-lg')) || 18;
    const i = 1, k = Math.min(c, w / 2, h / 2);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', w); svg.setAttribute('height', h);
    path.setAttribute('d', `M${k},${i} H${w - k} L${w - i},${k} V${h - k} L${w - k},${h - i} H${k} L${i},${h - k} V${k} Z`);
    const len = 2 * (w - 2 * k) + 2 * (h - 2 * k) + 4 * Math.SQRT2 * (k - i);
    path.style.setProperty('--len', len.toFixed(1));
    el.dispatchEvent(new CustomEvent('cut:shape', { detail: len }));
  }
}
