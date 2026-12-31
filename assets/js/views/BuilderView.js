import { qs, qsa, on } from '../core/dom.js';
import { mountTruck } from './TruckStage.js';
import { VEHICLES, vehicleName, PAINTS } from '../data/vehicles.js';
import { PRODUCTS, CATEGORIES, productById, canOrder, formatPrice } from '../data/products.js';
import { icon } from './templates/icons.js';
import { esc, btn } from './templates/layout.js';
import { paintSwatches, partsFor, quoteForm, builderStep1 } from './templates/components.js';
import { vehicleVisual } from './templates/vehicleVisual.js';

const NARROW = window.matchMedia('(max-width: 1024px)');
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Three-step builder: truck → parts → send. The truck on the left follows every choice. */
export class BuilderView {
  constructor(root, t, { garage, setup }) {
    Object.assign(this, { root, t, garage, setup });
    this.panel = qs('[data-builder-panel]', root);
    this.stageTruck = qs('[data-stage-truck]', root);
    this.stepBtns = qsa('[data-step-btn]');
    this.step = location.hash === '#send' ? 3 : location.hash === '#parts' ? 2 : 1;
    if (this.step > 1 && !garage.vehicle) this.step = 1;
    this.stepBtns.forEach((b) => on(b, 'click', () => this.go(Number(b.dataset.stepBtn))));
    on(this.panel, 'click', (e) => this.onClick(e));
    garage.subscribe((_, d) => { this.renderStage(); this.renderTrace(); if (this.step === 1) this.syncStep1(); if (d?.type === 'vehicle' && d.changed && this.step === 1) this.renderStepButtons(); });
    setup.subscribe(() => { this.renderStage(); this.renderTrace(); if (this.step === 2) this.syncStep2(); });
    this.renderStage(true);
    this.renderStep();
  }
  go(n) {
    if (n > 1 && !this.garage.vehicle) { this.onNeedTruck?.(); n = 1; }
    this.step = n;
    history.replaceState(null, '', `${location.pathname}${location.search}${n === 3 ? '#send' : n === 2 ? '#parts' : ''}`);
    this.renderStep();
    // the step content is replaced: move focus to its heading so keyboard and screen-reader users land on it
    qs('.builder__step > h2', this.panel)?.focus({ preventScroll: true });
    const top = this.root.closest('section').getBoundingClientRect().top + window.scrollY - 120;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
  }
  onClick(e) {
    const vc = e.target.closest('[data-vehicle-card]');
    if (vc) {
      this.showAll = false;
      this.garage.setVehicle(vc.dataset.vehicleCard);
      // phones and tablets: the grid folds to the chosen truck, so colour and "next" come right after it
      if (NARROW.matches) requestAnimationFrame(() => vc.scrollIntoView({ block: 'start', behavior: REDUCED.matches ? 'auto' : 'smooth' }));
      return;
    }
    if (e.target.closest('[data-change-truck]')) { this.showAll = true; this.syncStep1(); return; }
    const sw = e.target.closest('[data-paint]');
    if (sw) { this.garage.setPaint(sw.dataset.paint); return; }
    const part = e.target.closest('[data-part-row]');
    if (part) { this.onTogglePart?.(part.dataset.partRow); return; }
    const nav = e.target.closest('[data-go]');
    if (nav) { this.go(Number(nav.dataset.go)); return; }
    if (e.target.closest('[data-share]')) this.onShare?.(this.shareUrl());
    if (e.target.closest('[data-reset]')) { this.setup.clear(); this.go(2); }
  }
  shareUrl() {
    const v = this.garage.vehicle;
    const u = new URL(location.origin + location.pathname);
    if (v) u.searchParams.set('vehicle', v.id);
    if (this.garage.paint) u.searchParams.set('paint', this.garage.paint);
    if (this.setup.count) u.searchParams.set('parts', this.setup.items.join(','));
    return u.toString();
  }
  renderStage(drive = false) {
    const v = this.garage.vehicle;
    const { t } = this;
    mountTruck(this.stageTruck, { vehicle: v || VEHICLES[0], paint: this.garage.currentPaint, parts: v ? partsFor(this.setup.items) : [], ghost: !v, uid: 'bs', drive: drive && !!v ? true : 'auto', label: v ? vehicleName(v) : '' });
    const stage = qs('[data-stage]', this.root);
    stage?.classList.toggle('has-vehicle', !!v);
    const photo = qs('[data-stage-photo]', this.root);
    if (photo && photo.dataset.v !== (v?.id || '')) { photo.dataset.v = v?.id || ''; photo.innerHTML = v ? vehicleVisual(v, { size: 'sm', lazy: false, withBrand: true }) : ''; }
    qs('[data-stage-name]', this.root).textContent = v ? `${vehicleName(v)} · ${t.pick(PAINTS[this.garage.currentPaint]?.label)}` : t('builder.pickFirst');
    qs('[data-stage-count]', this.root).textContent = v ? t('rail.parts_n', { n: this.setup.count }) : '';
  }
  /** The cut line under the steps: it runs at constant speed to where the visitor is (truck, parts, order). */
  renderTrace() {
    const v = !!this.garage.vehicle, n = this.setup.count;
    const p = this.step === 3 ? 1 : this.step === 2 ? (n ? 0.75 : 0.5) : (v ? 0.25 : 0.04);
    qs('[data-stepper]')?.style.setProperty('--trace', p);
  }
  renderStepButtons() {
    this.stepBtns.forEach((b) => {
      const n = Number(b.dataset.stepBtn);
      if (n === this.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.classList.toggle('is-done', n < this.step || (n === 1 && !!this.garage.vehicle) || (n === 2 && this.setup.count > 0 && this.step > 2));
    });
  }
  renderStep() {
    const { t } = this;
    this.renderStepButtons();
    this.renderTrace();
    let html = '';
    if (this.step === 1) {
      // the page already holds step 1 from the build: keep those nodes (no second paint of the photos)
      if (!this.rendered && qs('.builder__step', this.panel)) { this.rendered = true; this.syncStep1(); return; }
      html = builderStep1(t);
    } else if (this.step === 2) {
      html = `<div class="builder__step"><h2 tabindex="-1">${esc(t('builder.s2t'))}</h2>
        ${CATEGORIES.filter((c) => c.id !== 'custom' && PRODUCTS.some((p) => p.cat === c.id && canOrder(p))).map((c) => `<div class="builder__group"><h3>${esc(t.pick(c.name))}</h3>
          ${PRODUCTS.filter((p) => p.cat === c.id && canOrder(p)).map((p) => `<button type="button" class="part-row" data-part-row="${p.id}" aria-pressed="false">
            <span><strong>${esc(t.pick(p.name))}</strong><small>${esc(t(`status.${p.status}`))} · ${esc(t.pick(p.short))}</small></span>
            <span class="part-row__check rs-chamfer">${icon('check')}</span></button>`).join('')}</div>`).join('')}
        <div class="builder__nav">${btn(t('btn.back'), '', { variant: 'outline', size: 'sm', attrs: 'data-go="1"' })}${btn(t('btn.next'), '', { ico: 'arrow', attrs: 'data-go="3"' })}</div>
      </div>`;
    } else {
      const v = this.garage.vehicle;
      html = `<div class="builder__step"><h2 tabindex="-1">${esc(t('builder.ready'))}</h2>
        <div class="rs-card rs-fasteners" style="padding:var(--space-4)">
          <p class="rs-label">${esc(t('builder.summary'))}</p>
          <ul class="summary">
            <li><span>${esc(t('quote.truck'))}</span><span>${esc(v ? `${vehicleName(v)} (${v.years})` : '')}</span></li>
            <li><span>${esc(t('picker.color'))}</span><span>${esc(t.pick(PAINTS[this.garage.currentPaint]?.label))}</span></li>
            ${this.setup.products.map((p) => `<li><span>${esc(t.pick(p.name))}</span><span>${esc(formatPrice(p, t.lang) || t('price.onQuote'))}</span></li>`).join('') || `<li><span class="muted">${esc(t('builder.empty'))}</span></li>`}
          </ul>
          <div class="builder__nav" style="margin-top:0">
            <button type="button" class="link-arrow" data-share>${icon('copy')} ${esc(t('btn.share'))}</button>
            <button type="button" class="link-arrow" data-reset>${esc(t('builder.reset'))}</button>
          </div>
        </div>
        <div style="margin-top:var(--space-4)">${quoteForm(t, { id: 'builder' })}</div>
        <div class="builder__nav">${btn(t('btn.back'), '', { variant: 'outline', size: 'sm', attrs: 'data-go="2"' })}<span></span></div>
      </div>`;
    }
    this.rendered = true;
    this.panel.innerHTML = html;
    if (this.step === 1) this.syncStep1();
    if (this.step === 2) this.syncStep2();
    if (this.step === 3) this.onQuoteForm?.(qs('[data-quote-form]', this.panel));
  }
  syncStep1() {
    const v = this.garage.vehicle;
    qsa('[data-vehicle-card]', this.panel).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vehicleCard === v?.id)));
    const sw = qs('[data-builder-swatches]', this.panel);
    if (sw) sw.innerHTML = paintSwatches(this.t, this.garage.currentPaint);
    qsa('[data-vehicle-card]', this.panel).forEach((b) => b.classList.add('is-visible'));
    qs('[data-builder-vehicles]', this.panel)?.classList.toggle('is-picked', !!v && !this.showAll);
  }
  syncStep2() {
    qsa('[data-part-row]', this.panel).forEach((b) => b.setAttribute('aria-pressed', String(this.setup.has(b.dataset.partRow))));
  }
}

/** Reads ?vehicle=&parts=&paint=&add= (shared builder links) into the models. */
export function applyBuilderParams({ garage, setup }) {
  const p = new URLSearchParams(location.search);
  const v = p.get('vehicle');
  if (v && VEHICLES.some((x) => x.id === v)) garage.setVehicle(v);
  const paint = p.get('paint');
  if (paint && PAINTS[paint]) garage.setPaint(paint);
  const parts = (p.get('parts') || '').split(',').filter((id) => productById(id));
  if (parts.length) { setup.clear(); parts.forEach((id) => setup.add(id)); }
  // "Commander" on a product page: add that part to the current setup, keep the rest
  const add = p.get('add');
  if (add && productById(add) && !setup.has(add)) setup.add(add);
}
