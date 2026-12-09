import { qs, qsa, on } from '../core/dom.js';
import { CatalogModel } from '../models/CatalogModel.js';

/** Collections page: filters, search and sort on the pre-rendered product cards. */
export class ShopView {
  constructor(root, t, { garage }) {
    Object.assign(this, { root, t, garage });
    this.grid = qs('[data-product-grid]', root);
    this.cards = new Map(qsa('[data-product-card]', this.grid).map((c) => [c.dataset.productCard, c]));
    this.count = qs('[data-count]', root);
    this.empty = qs('[data-empty]', root);
    const params = new URLSearchParams(location.search);
    const set = (name, value) => {
      if (!value) return;
      qsa(`[data-filter="${name}"]`, root).forEach((el) => {
        if (el.type === 'radio') el.checked = el.value === value; else el.value = value;
      });
    };
    ['cat', 'interest', 'status', 'q', 'sort'].forEach((k) => set(k, params.get(k)));
    set('vehicle', params.get('vehicle') || garage.vehicleId || '');
    on(root, 'input', (e) => { if (e.target.matches('[data-filter]')) this.onChange(e.target); });
    on(root, 'change', (e) => { if (e.target.matches('[data-filter]')) this.onChange(e.target); });
    on(qs('[data-filters-clear]', root), 'click', () => {
      qsa('[data-filter]', root).forEach((el) => { if (el.type === 'radio') el.checked = el.value === ''; else if (el.dataset.filter !== 'vehicle' && el.dataset.filter !== 'sort') el.value = ''; });
      this.apply(true);
    });
    this.toggle = qs('[data-filters-toggle]', root);
    this.filters = qs('[data-filters]', root);
    on(this.toggle, 'click', () => {
      const open = this.toggle.getAttribute('aria-expanded') !== 'true';
      this.toggle.setAttribute('aria-expanded', String(open));
      this.filters.classList.toggle('is-open', open);
      if (open) qs('select, input', this.filters)?.focus({ preventScroll: true });
    });
    garage.subscribe(() => { const sel = qs('[data-filter="vehicle"]', root); if (sel && garage.vehicleId) sel.value = garage.vehicleId; });
    this.apply(false);
  }
  updateToggle() {
    const label = qs('[data-filters-label]', this.root);
    if (!label) return;
    const v = this.values();
    const n = ['vehicle', 'cat', 'interest', 'status'].filter((k) => v[k]).length;
    label.textContent = n ? `${this.t('collections.filterBtn')} (${n})` : this.t('collections.filterBtn');
  }
  values() {
    const v = {};
    qsa('[data-filter]', this.root).forEach((el) => {
      if (el.type === 'radio') { if (el.checked) v[el.dataset.filter] = el.value; } else v[el.dataset.filter] = el.value;
    });
    return v;
  }
  onChange(el) {
    if (el.dataset.filter === 'vehicle' && el.value) this.garage.setVehicle(el.value);
    this.apply(true);
  }
  apply(animate) {
    this.updateToggle?.();
    const f = this.values();
    const list = CatalogModel.filter(f, this.t);
    const ids = new Set(list.map((p) => p.id));
    this.cards.forEach((card, id) => card.classList.toggle('is-filtered-out', !ids.has(id)));
    list.forEach((p, i) => {
      const card = this.cards.get(p.id);
      this.grid.appendChild(card);
      if (animate) { card.classList.remove('is-entering'); void card.offsetWidth; card.style.setProperty('--i', i); card.classList.add('is-entering'); }
      card.classList.add('is-visible');
    });
    this.count.textContent = this.t('collections.results', { n: list.length });
    this.empty.hidden = list.length > 0;
    const params = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => { if (v && !(k === 'sort' && v === 'featured') && !(k === 'cat' && v === this.root.dataset.presetCat)) params.set(k, v); });
    history.replaceState(null, '', `${location.pathname}${params.toString() ? `?${params}` : ''}`);
  }
}
