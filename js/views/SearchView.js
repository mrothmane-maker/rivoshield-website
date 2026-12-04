import { qs, on, trapFocus } from '../core/dom.js';
import { CatalogModel } from '../models/CatalogModel.js';
import { vehicleName } from '../data/vehicles.js';
import { categoryById } from '../data/products.js';
import { vehicleVisual } from './templates/vehicleVisual.js';
import { icon } from './templates/icons.js';
import { esc } from './templates/layout.js';

/** Command-palette search (Ctrl/Cmd + K or "/"). */
export class SearchView {
  constructor(t) {
    this.t = t;
    this.root = qs('[data-search]');
    if (!this.root) return;
    this.input = qs('[data-search-input]', this.root);
    this.list = qs('[data-search-results]', this.root);
    this.active = 0;
    document.querySelectorAll('[data-search-open]').forEach((b) => on(b, 'click', () => this.open()));
    on(document, 'keydown', (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); this.open(); }
    });
    on(this.root, 'click', (e) => { if (e.target.closest('[data-search-close]')) this.close(); });
    on(this.input, 'input', () => { this.active = 0; this.render(); });
    on(this.input, 'keydown', (e) => {
      const links = [...this.list.querySelectorAll('a')];
      if (e.key === 'ArrowDown') { e.preventDefault(); this.active = Math.min(links.length - 1, this.active + 1); this.highlight(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); this.active = Math.max(0, this.active - 1); this.highlight(); }
      if (e.key === 'Enter' && links[this.active]) { e.preventDefault(); links[this.active].click(); }
    });
  }
  open() { this.root.hidden = false; this.input.value = ''; this.render(); this.release = trapFocus(this.root, () => this.close()); setTimeout(() => this.input.focus(), 40); }
  close() { this.root.hidden = true; this.release?.(); }
  highlight() { [...this.list.querySelectorAll('a')].forEach((a, i) => a.classList.toggle('is-active', i === this.active)); }
  render() {
    const t = this.t;
    const results = CatalogModel.search(this.input.value, t);
    if (!results.length) { this.list.innerHTML = `<li class="empty-state">${esc(t('header.noResults'))}</li>`; return; }
    this.list.innerHTML = results.map(({ type, item }, i) => {
      if (type === 'vehicle') return `<li><a href="${t.url(`/vehicles/${item.id}.html`)}" role="option"><span class="thumb">${vehicleVisual(item, { withBrand: false, uid: `s${i}` })}</span><span>${esc(vehicleName(item))}</span><small>${esc(t('nav.vehicles'))}</small></a></li>`;
      if (type === 'category') return `<li><a href="${t.url(`/${item.slug}.html`)}" role="option"><span class="thumb">${icon(item.icon)}</span><span>${esc(t.pick(item.name))}</span><small>${esc(t('collections.category'))}</small></a></li>`;
      const thumb = item.images?.[0] ? `<img src="/assets/img/products/${item.images[0]}-sm.jpg" alt="">` : icon(categoryById(item.cat).icon);
      return `<li><a href="${t.url(`/products/${item.id}.html`)}" role="option"><span class="thumb">${thumb}</span><span>${esc(t.pick(item.name))}</span><small>${esc(t(`status.${item.status}`))}</small></a></li>`;
    }).join('');
    this.highlight();
  }
}
