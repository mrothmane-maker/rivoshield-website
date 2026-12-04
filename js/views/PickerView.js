import { qs, qsa, on } from '../core/dom.js';
import { mountTruck } from './TruckStage.js';
import { vehicleName } from '../data/vehicles.js';
import { productById } from '../data/products.js';
import { icon } from './templates/icons.js';
import { esc, btn } from './templates/layout.js';
import { paintSwatches, partsFor } from './templates/components.js';

const QUICK_PARTS = ['luggage-rack', 'hard-top-canopy', 'front-bumper', 'rear-bumper', 'rock-sliders', 'light-bar-mount'];

/** Home step 1: tap a truck, see it drive in, then try parts on it. */
export class PickerView {
  constructor(root, t, { garage, setup }) {
    Object.assign(this, { root, t, garage, setup });
    this.preview = qs('[data-picker-preview]', root);
    qsa('[data-vehicle-card]', root).forEach((b) => on(b, 'click', () => {
      garage.setVehicle(b.dataset.vehicleCard);
      setTimeout(() => this.preview.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    }));
    on(this.preview, 'click', (e) => {
      const sw = e.target.closest('[data-paint]');
      if (sw) garage.setPaint(sw.dataset.paint);
      const part = e.target.closest('[data-toggle-part]');
      if (part) this.onTogglePart?.(part.dataset.togglePart);
      if (e.target.closest('[data-picker-change]')) root.querySelector('[data-vehicle-grid]').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    garage.subscribe((_, d) => this.render(d?.type === 'vehicle'));
    setup.subscribe(() => this.updateParts());
    this.render(true);
  }
  render(drive) {
    const { t, garage } = this;
    const v = garage.vehicle;
    qsa('[data-vehicle-card]', this.root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vehicleCard === v?.id)));
    if (!v) { this.preview.hidden = true; return; }
    const bed = v.bed;
    const firstRender = this.preview.hidden || !qs('[data-preview-truck]', this.preview);
    if (firstRender || drive) {
      this.preview.hidden = false;
      this.preview.innerHTML = `
        <div class="stage"><div class="stage__truck" data-preview-truck></div><div class="stage__ground"></div></div>
        <div>
          <p class="rs-label">${esc(t('picker.selected'))}</p>
          <h3 class="preview__title">${esc(vehicleName(v))} <small class="muted">${esc(v.years)}</small></h3>
          <p class="fit-status fit-status--${v.fit}">${icon(v.fit === 'confirmed' ? 'check' : 'cad')} ${esc(t(v.fit === 'confirmed' ? 'picker.confirmed' : 'picker.check'))}</p>
          <dl class="bed-specs">${['length', 'width', 'depth'].map((k) => `<div><dt>${esc(t(`picker.${k}`))}</dt><dd>${bed ? `${esc(bed[k])} <small>mm</small>` : esc(t('specs.toConfirm'))}</dd></div>`).join('')}</dl>
          <p class="rs-field-label">${esc(t('picker.color'))}</p>
          <div data-preview-swatches></div>
          <p class="rs-field-label" style="margin-top:var(--space-4)">${esc(t('picker.tryParts'))}</p>
          <div class="preview__parts" data-preview-parts></div>
          <div class="preview__ctas">
            ${btn(t('picker.openBuilder'), t.url('/builder.html#parts'), { ico: 'arrow' })}
            <button type="button" class="link-arrow" data-picker-change>${esc(t('picker.change'))}</button>
          </div>
        </div>`;
    }
    qs('[data-preview-swatches]', this.preview).innerHTML = paintSwatches(t, garage.currentPaint);
    this.updateParts(drive || firstRender);
  }
  updateParts(drive = false) {
    const v = this.garage.vehicle;
    if (!v || this.preview.hidden) return;
    const { t, setup } = this;
    const partsEl = qs('[data-preview-parts]', this.preview);
    partsEl.innerHTML = QUICK_PARTS.map((id) => {
      const p = productById(id);
      return `<button type="button" class="part-toggle" data-toggle-part="${id}" aria-pressed="${setup.has(id)}">${icon(setup.has(id) ? 'check' : 'plus')}${esc(t.pick(p.name))}</button>`;
    }).join('');
    mountTruck(qs('[data-preview-truck]', this.preview), { vehicle: v, paint: this.garage.currentPaint, parts: partsFor(setup.items), uid: 'pv', drive: drive ? true : 'auto', label: vehicleName(v) });
  }
}
