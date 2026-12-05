import { qs, on, trapFocus } from '../core/dom.js';
import { mountTruck } from './TruckStage.js';
import { categoryById, formatPrice } from '../data/products.js';
import { vehicleName } from '../data/vehicles.js';
import { icon } from './templates/icons.js';
import { esc } from './templates/layout.js';
import { partsFor } from './templates/components.js';

/** Side drawer listing the setup, with the truck drawn on top. */
export class SetupDrawerView {
  constructor(t, { garage, setup }) {
    Object.assign(this, { t, garage, setup });
    this.root = qs('[data-setup-drawer]');
    if (!this.root) return;
    document.querySelectorAll('[data-setup-open]').forEach((b) => on(b, 'click', () => this.open()));
    on(this.root, 'click', (e) => {
      if (e.target.closest('[data-drawer-close]')) this.close();
      const rm = e.target.closest('[data-remove]');
      if (rm) this.onRemove?.(rm.dataset.remove);
    });
    setup.subscribe(() => !this.root.hidden && this.render());
    garage.subscribe(() => !this.root.hidden && this.render());
  }
  open() { this.root.hidden = false; this.root.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; this.render(true); this.release = trapFocus(qs('.drawer__panel', this.root), () => this.close()); }
  close() { this.root.hidden = true; this.root.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; this.release?.(); }
  render(drive = false) {
    const { t, garage, setup } = this;
    const v = garage.vehicle;
    mountTruck(qs('[data-drawer-truck]', this.root), { vehicle: v || undefined, paint: garage.currentPaint, parts: partsFor(setup.items), ghost: !v, uid: 'drawer', drive: drive && !!v, label: v ? vehicleName(v) : '' });
    const body = qs('[data-drawer-body]', this.root);
    const head = `<p class="rs-label">${esc(v ? vehicleName(v) : t('header.chooseTruck'))}</p>`;
    if (!setup.count) { body.innerHTML = `${head}<p class="empty-state">${esc(t('builder.empty'))}</p>`; return; }
    body.innerHTML = head + setup.products.map((p, i) => `<div class="setup-line" style="animation-delay:${i * 50}ms">
      <span class="setup-line__thumb">${p.images?.[0] ? `<img src="/assets/img/products/${p.images[0]}-sm.jpg" alt="">` : icon(categoryById(p.cat).icon)}</span>
      <span><strong>${esc(t.pick(p.name))}</strong><small>${esc(t(`status.${p.status}`))} · ${esc(formatPrice(p, t.lang) || t('price.onQuote'))}</small></span>
      <button type="button" class="icon-btn icon-btn--sm" data-remove="${p.id}" aria-label="${esc(t('btn.remove'))}">${icon('close')}</button></div>`).join('');
  }
}
