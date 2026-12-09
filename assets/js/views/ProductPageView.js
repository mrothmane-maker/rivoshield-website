import { qs, qsa, on } from '../core/dom.js';
import { mountTruck } from './TruckStage.js';
import { CatalogModel } from '../models/CatalogModel.js';
import { VEHICLES, vehicleName } from '../data/vehicles.js';
import { productById } from '../data/products.js';
import { GalleryView } from './GalleryView.js';

/** Product page: photo gallery, live truck illustration and the "does it fit my truck" box. */
export class ProductPageView {
  constructor(root, t, { garage }) {
    Object.assign(this, { root, t, garage });
    this.product = productById(root.dataset.productPage);
    // Gallery thumbs
    const main = qs('.pgallery__main img', root);
    qsa('[data-pgallery-thumb]', root).forEach((b) => on(b, 'click', () => {
      { const n = b.dataset.pgalleryThumb; main.srcset = `/assets/img/products/${n}-sm.jpg 640w, /assets/img/products/${n}-md.jpg 1080w, /assets/img/products/${n}.jpg 1600w`; main.src = `/assets/img/products/${n}.jpg`; }
      main.style.animation = 'none'; void main.offsetWidth; main.style.animation = '';
      qsa('[data-pgallery-thumb]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    on(main, 'click', () => GalleryView.open(main.src, main.alt));
    if (main) main.style.cursor = 'zoom-in';
    // Stage paint
    this.stage = qs('[data-pstage]', root);
    on(this.stage, 'click', (e) => { const s = e.target.closest('[data-paint]'); if (s) { garage.vehicleId ? garage.setPaint(s.dataset.paint) : (this.paint = s.dataset.paint, this.renderStage()); } });
    // Fit box
    this.select = qs('[data-fit-select]', root);
    on(this.select, 'change', () => { if (this.select.value) garage.setVehicle(this.select.value); else this.renderFit(); });
    garage.subscribe(() => { this.renderFit(); this.renderStage(); });
    this.renderFit(); this.renderStage();
  }
  get vehicle() { return this.garage.vehicle || VEHICLES[0]; }
  renderStage() {
    if (!this.stage) return;
    const v = this.vehicle;
    const paint = this.garage.vehicleId ? this.garage.currentPaint : (this.paint || v.color);
    mountTruck(qs('[data-pstage-truck]', this.stage), { vehicle: v, paint, parts: this.stage.dataset.parts.split(' '), highlight: this.stage.dataset.acc, uid: 'ps', label: vehicleName(v) });
    qs('[data-pstage-cap]', this.stage).textContent = this.t('product.illustration', { vehicle: vehicleName(v) });
    qsa('[data-paint]', this.stage).forEach((s) => s.setAttribute('aria-checked', String(s.dataset.paint === paint)));
  }
  renderFit() {
    const v = this.garage.vehicle;
    const out = qs('[data-fit-result]', this.root);
    if (!this.select || !out) return;
    this.select.value = v?.id || '';
    const fit = CatalogModel.fitFor(this.product, v);
    out.className = `fit-box__result${fit ? ` is-${fit}` : ''}`;
    out.textContent = !v ? (out.dataset.default || '') : this.t(fit === 'ok' ? 'fit.fits' : 'fit.check', { vehicle: vehicleName(v) });
    const specFit = qs('[data-spec-fit]', this.root);
    if (specFit && v) specFit.textContent = `${vehicleName(v)} (${v.years})`;
  }
}
