import { qs, on } from '../core/dom.js';
import { CONFIG } from '../config.js';
import { PHASES, CANCELLED, PHASE_LABEL, PHASE_HINT, PAYMENTS } from '../data/orders.js';
import { formatDH } from '../data/products.js';
import { cloudFor } from '../services/CloudService.js';
import { icon } from './templates/icons.js';
import { esc } from './templates/layout.js';

const fmtDate = (d, lang, time = false) => (d ? new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}) }).format(d) : '');

/** Phase stepper, shared with the account's order list and the admin. */
export function phaseSteps(t, order, { compact = false } = {}) {
  if (order.status === CANCELLED) return `<p class="order-cancelled">${icon('close')} ${esc(t.pick(PHASE_LABEL.cancelled))}</p>`;
  const at = PHASES.indexOf(order.status);
  const when = Object.fromEntries((order.history || []).map((h) => [h.status, h.at]));
  return `<ol class="phases${compact ? ' phases--compact' : ''}" style="--at:${at}" aria-label="${esc(t('order.track'))}">
    ${PHASES.map((p, i) => `<li class="phase${i < at ? ' is-done' : ''}${i === at ? ' is-current' : ''}"${i === at ? ' aria-current="step"' : ''}>
      <span class="phase__dot" aria-hidden="true">${i < at ? icon('check') : ''}</span>
      <span class="phase__name">${esc(t.pick(PHASE_LABEL[p]))}</span>
      ${!compact && when[p] ? `<span class="phase__when">${esc(fmtDate(when[p], t.lang))}</span>` : ''}
    </li>`).join('')}
  </ol>`;
}

/**
 * /order.html?id=…  Confirmation right after ordering (&new=1: check animation and next steps),
 * then the tracking view: phases, quote to accept, parts, PDF quote, WhatsApp, cancel.
 */
export class OrderPageView {
  constructor(root, t, { user, toast, openAuth }) {
    Object.assign(this, { root, t, user, toast, openAuth });
    const q = new URLSearchParams(location.search);
    this.id = q.get('id');
    this.isNew = q.get('new') === '1';
    this.state = 'loading';
    user.subscribe(() => this.start());
    if (user.ready) this.start(); else this.render();
  }
  start() {
    if (!this.user.ready) return;
    if (!this.id) { this.state = 'notFound'; return this.render(); }
    if (!this.user.signedIn) { this.off?.(); this.off = null; this.state = 'signIn'; return this.render(); }
    if (this.off) return;
    this.off = cloudFor(this.user).watchOrder(this.id, (o) => {
      this.order = o; this.state = o ? 'ok' : 'notFound'; this.render();
    }, () => { this.state = 'notFound'; this.render(); });
  }
  render() {
    const { t } = this;
    if (this.state === 'loading') { this.root.innerHTML = `<p class="muted" role="status">…</p>`; return; }
    if (this.state === 'signIn') {
      this.root.innerHTML = `<div class="notice notice--gate"><strong>${esc(t('order.signInT'))}</strong><p>${esc(t('order.needSignIn'))}</p>
        <div class="notice__actions"><button type="button" class="rs-btn rs-btn--blue rs-fasteners" data-gate>${esc(t('order.signIn'))}</button></div></div>`;
      on(qs('[data-gate]', this.root), 'click', () => this.openAuth?.('signIn'));
      return;
    }
    if (this.state === 'notFound') { this.root.innerHTML = `<div class="notice notice--error">${esc(t('order.notFound'))}</div><p><a class="link-arrow" href="${t.url('/account.html#orders')}">${esc(t('order.all'))}</a></p>`; return; }
    const o = this.order;
    const cu = o.customer || {};
    const pending = o.priceState === 'pending';
    const quoted = o.priceState === 'quoted' && o.status !== CANCELLED;
    const ping = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t('order.pingMsg', { number: o.number }))}`;
    const lastNote = [...(o.history || [])].reverse().find((h) => h.note && h.by === 'workshop');
    qs('[data-order-title]')?.replaceChildren(document.createTextNode(this.isNew ? t('order.doneT') : t('order.track')));
    this.root.innerHTML = `
      ${this.isNew ? `<div class="order-done" role="status">
        <svg class="order-done__check" viewBox="0 0 80 80" aria-hidden="true"><path class="order-done__plate" d="M18 4h44l14 14v44L62 76H18L4 62V18z"/><path class="order-done__tick" d="M24 41l11 11 22-24"/></svg>
        <div><p class="order-done__lead">${esc(t('order.doneP', { name: cu.name?.split(' ')[0] || '', number: o.number, phone: cu.phone || '', quote: pending ? t('order.doneQuote') : '' }))}</p>
        <p class="muted">${esc(t('order.doneNext'))}</p></div>
      </div>` : ''}
      <div class="order-grid">
        <div class="order-main">
          <div class="order-card rs-card">
            <div class="order-card__head"><div><p class="rs-field-label">${esc(t('order.number'))}</p><p class="order-number"><bdi dir="ltr">${esc(o.number)}</bdi></p></div>
              <div class="order-card__date"><p class="rs-field-label">${esc(t('order.date'))}</p><p>${esc(fmtDate(o.createdAt, t.lang))}</p></div></div>
            ${phaseSteps(t, o)}
            <p class="order-hint">${esc(t.pick(PHASE_HINT[o.status]))}</p>
            ${lastNote ? `<div class="order-note"><p class="rs-field-label">${esc(t('order.fromWorkshop'))}</p><p>${esc(lastNote.note)}</p></div>` : ''}
          </div>
          ${quoted ? `<div class="order-quote rs-card"><div><strong>${esc(t('order.quotedT'))}</strong><p>${esc(t('order.quotedP'))}</p></div>
            <button type="button" class="rs-btn rs-btn--blue rs-fasteners" data-accept>${esc(t('order.accept'))} ${icon('arrow')}</button></div>` : ''}
          <div class="order-items rs-card">
            <h2 class="order-h">${esc(t('order.items'))}</h2>
            <table class="order-table">
              <thead><tr><th scope="col">${esc(t('order.items'))}</th><th scope="col" class="num">${esc(t('order.qty'))}</th><th scope="col" class="num">${esc(t('order.line'))}</th></tr></thead>
              <tbody>${(o.items || []).map((i) => `<tr><td>${esc(i.name)}</td><td class="num">${i.qty || 1}</td><td class="num">${i.price == null ? `<span class="price">${esc(t('order.onQuote'))}</span>` : esc(formatDH(i.price * (i.qty || 1), t.lang))}</td></tr>`).join('')}</tbody>
              <tfoot><tr><th scope="row" colspan="2">${esc(o.total == null ? t('order.totalPending') : t('order.total'))}</th><td class="num"><strong>${o.total == null ? esc(t('price.onQuote')) : esc(formatDH(o.total, t.lang))}</strong></td></tr></tfoot>
            </table>
            ${pending ? `<p class="muted order-small">${esc(t('order.pendingP'))}</p>` : ''}
          </div>
        </div>
        <aside class="order-side">
          <div class="order-actions">
            <button type="button" class="rs-btn rs-btn--blue rs-fasteners" data-pdf>${icon('download')} <span data-pdf-label>${esc(t('order.pdf'))}</span></button>
            <a class="rs-btn rs-btn--outline" href="${esc(ping)}" target="_blank" rel="noopener">${icon('whatsapp')} ${esc(t('order.ping'))}</a>
          </div>
          <dl class="order-facts rs-card">
            <div><dt>${esc(t('order.customer'))}</dt><dd>${esc(cu.name)}<br><bdi dir="ltr">${esc(cu.phone)}</bdi>${cu.city ? `<br>${esc(cu.city)}` : ''}</dd></div>
            <div><dt>${esc(t('order.vehicle'))}</dt><dd>${esc(o.vehicle?.name)}${o.vehicle?.paint ? `<br>${esc(o.vehicle.paint)}` : ''}</dd></div>
            <div><dt>${esc(t('order.pay'))}</dt><dd>${esc(t.pick(PAYMENTS[o.payment]))}${o.address ? `<br>${esc(o.address)}` : ''}</dd></div>
            ${o.notes ? `<div><dt>${esc(t('order.notes'))}</dt><dd>${esc(o.notes)}</dd></div>` : ''}
            ${o.updatedAt ? `<div><dt class="sr-only">${esc(t('order.updated', { date: '' }))}</dt><dd class="muted">${esc(t('order.updated', { date: fmtDate(o.updatedAt, t.lang, true) }))}</dd></div>` : ''}
          </dl>
          ${o.status === 'received' ? `<button type="button" class="link-btn" data-cancel>${esc(t('order.cancel'))}</button>` : ''}
          <p><a class="link-arrow" href="${t.url('/account.html#orders')}">${esc(t('order.all'))}</a></p>
        </aside>
      </div>`;
    on(qs('[data-pdf]', this.root), 'click', () => this.pdf());
    const acc = qs('[data-accept]', this.root);
    if (acc) on(acc, 'click', () => this.accept());
    const can = qs('[data-cancel]', this.root);
    if (can) on(can, 'click', () => this.cancel());
    if (this.isNew && !this.focused) { this.focused = true; qs('.order-done', this.root)?.setAttribute('tabindex', '-1'); qs('.order-done', this.root)?.focus({ preventScroll: true }); }
  }
  async pdf() {
    const b = qs('[data-pdf]', this.root), l = qs('[data-pdf-label]', b);
    b.disabled = true; l.textContent = this.t('order.pdfBusy');
    try { const { DevisService } = await import('../services/DevisService.js'); await DevisService.download(this.order); }
    catch (e) { console.warn('pdf', e); this.toast?.show(this.t('order.failed'), 'close'); }
    finally { b.disabled = false; l.textContent = this.t('order.pdf'); }
  }
  async accept() {
    try {
      await cloudFor(this.user).updateOrder(this.id, { priceState: 'accepted' }, { status: this.order.status, by: 'customer', note: 'quote accepted' });
      this.toast?.show(this.t('order.accepted'), 'check');
    } catch (e) { console.warn(e); this.toast?.show(this.t('order.failed'), 'close'); }
  }
  async cancel() {
    if (!confirm(this.t('order.cancelQ'))) return;
    try {
      await cloudFor(this.user).updateOrder(this.id, { status: CANCELLED }, { status: CANCELLED, by: 'customer' });
      this.toast?.show(this.t('order.cancelledToast'), 'check');
    } catch (e) { console.warn(e); this.toast?.show(this.t('order.failed'), 'close'); }
  }
}
