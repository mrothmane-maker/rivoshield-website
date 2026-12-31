import { qs, qsa, on } from '../core/dom.js';
import { storage } from '../core/storage.js';
import { VEHICLES, PAINTS, vehicleName } from '../data/vehicles.js';
import { productById } from '../data/products.js';
import { orderNumber, orderTotal } from '../data/orders.js';
import { cloudFor, livePrices } from '../services/CloudService.js';
import { esc } from './templates/layout.js';

const DRAFT = 'rs-order-draft';

/**
 * Order form: pre-filled from the garage, the setup and the account, sent as an order to the
 * workshop (cloud), then the visitor lands on the order page (confirmation + tracking).
 * Ordering needs an account: a guest who presses Order is asked to sign in; what they typed is
 * kept, so it is still there after signing in (also after a full-page social sign-in).
 */
export class QuoteFormView {
  constructor(form, t, { garage, setup, user, userData, toast, openAuth }) {
    Object.assign(this, { form, t, garage, setup, user, userData, toast, openAuth });
    this.restoreDraft();
    this.prefill();
    garage.subscribe(() => this.prefill(['truck']));
    setup.subscribe(() => this.prefill(['parts']));
    user.subscribe(() => { this.prefill(['name']); if (this.waitingForSignIn && user.signedIn) this.signedInNotice(); });
    on(form, 'submit', (e) => { e.preventDefault(); this.submit(); });
    qsa('input, select, textarea', form).forEach((el) => on(el, 'input', () => { this.clearError(el); this.saveDraft(); }));
    qsa('input[name="payment"]', form).forEach((r) => on(r, 'change', () => this.syncAddress()));
    this.syncAddress();
  }
  prefill(only = ['truck', 'parts', 'name']) {
    const f = this.form;
    if (only.includes('truck') && this.garage.vehicleId) f.truck.value = this.garage.vehicleId;
    if (only.includes('parts')) qsa('input[name="parts"]', f).forEach((c) => { c.checked = this.setup.has(c.value) || (this.draft?.parts || []).includes(c.value); });
    if (only.includes('name') && this.user.user?.name && !f.name.value) f.name.value = this.user.user.name;
  }
  syncAddress() {
    const box = qs('[data-address]', this.form);
    if (box) box.hidden = this.form.payment?.value !== 'delivery';
  }
  /* what the visitor typed survives a sign-in */
  saveDraft() {
    const f = this.form;
    storage.set(DRAFT, { name: f.name.value, phone: f.phone.value, city: f.city?.value || '', address: f.address?.value || '', notes: f.notes.value, payment: f.payment?.value, parts: qsa('input[name="parts"]:checked', f).map((c) => c.value) });
  }
  restoreDraft() {
    const d = (this.draft = storage.get(DRAFT, null));
    if (!d) return;
    const f = this.form;
    ['name', 'phone', 'city', 'address', 'notes'].forEach((k) => { if (f[k] && d[k]) f[k].value = d[k]; });
    if (d.payment && f.payment) qsa('input[name="payment"]', f).forEach((r) => { r.checked = r.value === d.payment; });
  }
  error(el, msg) {
    const field = el.closest('.field');
    field.classList.add('has-error');
    const p = qs('.field__err', field);
    if (p) { p.textContent = msg; p.hidden = false; }
    el.setAttribute('aria-invalid', 'true');
  }
  clearError(el) {
    const field = el.closest('.field');
    if (!field) return;
    field.classList.remove('has-error');
    const p = qs('.field__err', field); if (p) p.hidden = true;
    el.removeAttribute('aria-invalid');
  }
  feedback(html) { qs('[data-quote-feedback]', this.form).innerHTML = html; }
  signInNotice() {
    const { t } = this;
    this.waitingForSignIn = true;
    this.feedback(`<div class="notice notice--gate" role="status"><strong>${esc(t('order.signInT'))}</strong><p>${esc(t('order.signInP'))}</p>
      <div class="notice__actions"><button type="button" class="rs-btn rs-btn--sm" data-gate="signIn">${esc(t('order.signIn'))}</button><button type="button" class="rs-btn rs-btn--outline rs-btn--sm" data-gate="signUp">${esc(t('order.signUp'))}</button></div></div>`);
    qsa('[data-gate]', this.form).forEach((b) => on(b, 'click', () => this.openAuth?.(b.dataset.gate)));
    qs('[data-gate]', this.form)?.focus();
  }
  signedInNotice() {
    this.waitingForSignIn = false;
    this.feedback(`<div class="notice" role="status">${esc(this.t('order.signedIn'))}</div>`);
  }
  busy(on) {
    const b = qs('[data-order-submit]', this.form);
    if (!b) return;
    b.disabled = on;
    b.setAttribute('aria-busy', String(on));
    qs('[data-order-label]', b).textContent = this.t(on ? 'order.sending' : 'order.send');
  }
  async submit() {
    const { t, form: f } = this;
    let ok = true;
    if (!f.name.value.trim()) { this.error(f.name, t('quote.required')); ok = false; }
    if ((f.phone.value.match(/\d/g) || []).length < 8) { this.error(f.phone, t('quote.phoneInvalid')); ok = false; }
    const payment = f.payment?.value || 'workshop';
    if (payment === 'delivery' && f.address && !f.address.value.trim()) { this.error(f.address, t('quote.required')); ok = false; }
    const parts = qsa('input[name="parts"]:checked', f).map((c) => c.value);
    if (!parts.length) { this.feedback(`<div class="notice notice--error" role="alert">${esc(t('order.noParts'))}</div>`); ok = false; }
    if (!ok) { qs('[aria-invalid]', f)?.focus(); return; }
    this.saveDraft();
    if (!this.user.ready || !this.user.signedIn) { this.signInNotice(); return; }

    const u = this.user.user;
    const truckId = f.truck.value;
    const v = VEHICLES.find((x) => x.id === truckId);
    const paint = truckId === this.garage.vehicleId ? this.garage.currentPaint : '';
    this.busy(true);
    const live = await livePrices(parts);
    const gone = parts.filter((id) => live[id]?.off);
    if (gone.length) { // hidden in /admin/ since this page was built
      qsa('input[name="parts"]', f).forEach((c) => { if (gone.includes(c.value)) c.checked = false; });
      this.busy(false);
      this.feedback(`<div class="notice notice--error" role="alert">${esc(t('order.gone', { names: gone.map((id) => t.pick(productById(id)?.name)).join(', ') }))}</div>`);
      return;
    }
    const items = parts.map((id) => { const p = productById(id); return { id, name: t.pick(p?.name), price: id in live ? live[id].price : (p?.price ?? null), qty: 1 }; });
    const total = orderTotal(items);
    const order = {
      uid: u.uid, number: orderNumber(), lang: t.lang, status: 'received',
      priceState: total == null ? 'pending' : 'fixed', total,
      customer: { name: f.name.value.trim(), phone: f.phone.value.trim(), city: f.city?.value.trim() || '', email: u.email || '' },
      vehicle: { id: truckId, name: v ? `${vehicleName(v)} (${v.years})` : t('quote.other'), paint: paint && PAINTS[paint] ? t.pick(PAINTS[paint].label) : '' },
      items, payment, address: payment === 'delivery' ? f.address.value.trim() : '', notes: f.notes.value.trim(),
      history: [{ status: 'received', at: new Date().toISOString(), by: 'customer' }],
    };
    if (truckId !== 'other') this.garage.setVehicle(truckId, { silent: truckId === this.garage.vehicleId });
    try {
      const id = await cloudFor(this.user).createOrder(order);
      storage.remove(DRAFT);
      this.userData.addQuote({ truckId, parts, city: order.customer.city, order: id, number: order.number });
      this.setup.clear();
      location.href = `${t.url('/order.html')}?id=${encodeURIComponent(id)}&new=1`;
    } catch (e) {
      console.warn('order', e);
      this.busy(false);
      this.feedback(`<div class="notice notice--error" role="alert">${esc(t('order.failed'))}</div>`);
    }
  }
}
