import { qs, qsa, on } from '../core/dom.js';
import { WhatsAppService } from '../services/WhatsAppService.js';
import { esc } from './templates/layout.js';

/** Quote form: pre-filled from the garage and setup, sent as a WhatsApp message. */
export class QuoteFormView {
  constructor(form, t, { garage, setup, user, userData, toast }) {
    Object.assign(this, { form, t, garage, setup, user, userData, toast });
    this.prefill();
    garage.subscribe(() => this.prefill(['truck']));
    setup.subscribe(() => this.prefill(['parts']));
    user.subscribe(() => this.prefill(['name']));
    on(form, 'submit', (e) => { e.preventDefault(); this.submit(); });
    qsa('input, select, textarea', form).forEach((el) => on(el, 'input', () => this.clearError(el)));
  }
  prefill(only = ['truck', 'parts', 'name']) {
    const f = this.form;
    if (only.includes('truck') && this.garage.vehicleId) f.truck.value = this.garage.vehicleId;
    if (only.includes('parts')) qsa('input[name="parts"]', f).forEach((c) => { c.checked = this.setup.has(c.value); });
    if (only.includes('name') && this.user.user?.name && !f.name.value) f.name.value = this.user.user.name;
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
  submit() {
    const { t, form: f } = this;
    let ok = true;
    if (!f.name.value.trim()) { this.error(f.name, t('quote.required')); ok = false; }
    if ((f.phone.value.match(/\d/g) || []).length < 8) { this.error(f.phone, t('quote.phoneInvalid')); ok = false; }
    if (!ok) { qs('[aria-invalid]', f)?.focus(); return; }
    const parts = qsa('input[name="parts"]:checked', f).map((c) => c.value);
    const data = { name: f.name.value.trim(), phone: f.phone.value.trim(), city: f.city?.value.trim() || '', truckId: f.truck.value, paint: f.truck.value === this.garage.vehicleId ? this.garage.currentPaint : '', parts, notes: f.notes.value.trim() };
    if (data.truckId !== 'other') this.garage.setVehicle(data.truckId, { silent: data.truckId === this.garage.vehicleId });
    const url = WhatsAppService.url(WhatsAppService.quoteMessage(t, data));
    this.userData.addQuote({ truckId: data.truckId, parts, city: data.city });
    const fb = qs('[data-quote-feedback]', f);
    fb.innerHTML = `<div class="notice"><strong>${esc(t('quote.opening'))}</strong><br><a href="${esc(url)}" target="_blank" rel="noopener">${esc(t('quote.fallback'))}</a></div>`;
    WhatsAppService.open(url);
  }
}
