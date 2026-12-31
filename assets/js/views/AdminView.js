import { qs, qsa, on } from '../core/dom.js';
import { CONFIG } from '../config.js';
import { BUILT_IN, CATEGORIES, formatDH, imgUrl } from '../data/products.js';

const builtIn = (id) => BUILT_IN.find((p) => p.id === id);
import { PHASES, CANCELLED, PHASE_LABEL, PAYMENTS, orderTotal } from '../data/orders.js';
import { cloudFor, dayKey } from '../services/CloudService.js';
import { phaseSteps } from './OrderPageView.js';
import { icon } from './templates/icons.js';
import { esc } from './templates/layout.js';
import { adminText } from '../i18n/admin.js';

/**
 * /admin/ (also /en/admin/, /ar/admin/): the owner's tools, in the page's language (texts in i18n/admin.js). Open only to accounts listed in Firestore admins/{uid}
 * (the rules check it too, so hiding this page is not the protection).
 *   Commandes    live list, prices for parts "on quote", phases, message, WhatsApp, PDF
 *   Produits     edit price, status, texts and photos; add a product
 *   Statistiques visitors right now, today, this week, this month, last 30 days
 */
const STATUS_ALL = [...PHASES, CANCELLED];
// set once by the constructor from the page's language
let LANG = 'fr';
let a = adminText('fr');
const LOCALE = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-MA' };
const pick = (o) => (o == null ? '' : typeof o === 'string' ? o : o[LANG] || o.fr || o.en || o.ar || '');
const dh = (n) => formatDH(n, LANG);
const fmt = (d, time = true) => (d ? new Intl.DateTimeFormat(LOCALE[LANG] || 'fr-FR', { day: '2-digit', month: 'short', ...(time ? { hour: '2-digit', minute: '2-digit' } : { year: 'numeric' }) }).format(d) : '');
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
/** Page address of a new product: the typed ID, else the French or English name, else (Arabic only) range + 4 characters. */
const newId = (typed, name, cat) => (typed.trim() ? slug(typed) : [name.fr, name.en].map(slug).find((s) => s.length >= 3) || `${cat}-${crypto.randomUUID().slice(0, 4)}`);

/** Photo for Firestore (1 MiB per document): three WebP sizes made in the browser. */
async function encodePhoto(file) {
  const bmp = await createImageBitmap(file);
  const size = (w, q) => {
    const s = Math.min(1, w / bmp.width);
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', q);
  };
  let q = 0.82, lg;
  do { lg = size(1600, q); q -= 0.1; } while (lg.length > 560_000 && q > 0.4);
  return { lg, md: size(1080, 0.78), sm: size(640, 0.75), w: Math.min(1600, bmp.width), h: Math.round(Math.min(1600, bmp.width) * bmp.height / bmp.width) };
}

export class AdminView {
  constructor(root, t, { user, toast, openAuth }) {
    Object.assign(this, { root, t, user, toast, openAuth });
    LANG = t.lang || 'fr'; a = adminText(LANG);
    this.tab = (location.hash.slice(1) || 'orders');
    this.filter = 'active';
    this.orders = [];
    this.live = [];
    user.subscribe(() => this.gate());
    window.addEventListener('hashchange', () => { this.tab = location.hash.slice(1) || 'orders'; this.render(); });
    if (user.ready) this.gate(); else this.root.innerHTML = `<p class="muted" role="status">${esc(a('loading'))}</p>`;
  }
  async gate() {
    if (!this.user.ready) return;
    const u = this.user.user;
    if (!u) {
      this.stop();
      this.root.innerHTML = `<div class="notice notice--gate"><strong>${esc(a('signInT'))}</strong><p>${esc(a('signInP'))}</p>
        <div class="notice__actions"><button type="button" class="rs-btn rs-btn--blue rs-fasteners" data-gate>${esc(a('signIn'))}</button></div></div>`;
      on(qs('[data-gate]', this.root), 'click', () => this.openAuth?.('signIn'));
      return;
    }
    if (this.uid === u.uid && this.admin != null) return;
    this.uid = u.uid;
    this.cloud = cloudFor(this.user);
    this.admin = await this.cloud.isAdmin(u.uid);
    if (!this.admin) {
      this.stop();
      this.root.innerHTML = `<div class="notice notice--error"><strong>${esc(a('deniedT'))}</strong><p>${esc(a('deniedP', { who: u.email || u.uid }))}</p>
        <p class="muted">${a('deniedHow', { uid: esc(u.uid) })}</p>
        <div class="notice__actions"><button type="button" class="rs-btn rs-btn--outline rs-btn--sm rs-fasteners" data-copy-uid>${icon('copy')} ${esc(a('copyUid'))}</button></div></div>`;
      // copies the exact UID, with no space before or after (a pasted trailing space makes a different document ID)
      on(qs('[data-copy-uid]', this.root), 'click', async () => {
        try { await navigator.clipboard.writeText(u.uid.trim()); this.toast?.show(a('uidCopied'), 'copy'); }
        catch { this.toast?.show(a('copyFail'), 'close'); }
      });
      return;
    }
    this.start();
  }
  start() {
    this.stop();
    const err = (e) => { console.warn(e); this.toast?.show(a('readErr'), 'close'); };
    this.offOrders = this.cloud.watchAllOrders((list) => {
      const before = new Set(this.orders.map((o) => o.id));
      if (this.orders.length && list.some((o) => !before.has(o.id))) this.toast?.show(a('newOrder'), 'bag');
      this.orders = list;
      // on the other tabs only the badge changes: redrawing the page would wipe a product being edited
      if (this.tab === 'orders' || !qs('[data-admin-body]', this.root)) this.render(); else this.renderTabs();
    }, err);
    this.offLive = this.cloud.watchLive((l) => { this.live = l; if (this.tab === 'stats') this.renderLive(); }, err);
    this.cloud.cleanLive().catch(() => {});
    this.loadProducts();
    this.render();
  }
  stop() { this.offOrders?.(); this.offLive?.(); this.offOrders = this.offLive = null; }
  async loadProducts() { try { this.cloudProducts = await this.cloud.products(); } catch (e) { console.warn(e); this.cloudProducts = []; } if (this.tab === 'products') this.render(); }

  /* ---------- shell ---------- */
  render() {
    if (!this.admin) return;
    this.root.innerHTML = `<nav class="admin-tabs" aria-label="${esc(a('sections'))}" data-admin-tabs></nav><div class="admin-body" data-admin-body></div>`;
    this.renderTabs();
    const body = qs('[data-admin-body]', this.root);
    if (this.tab === 'products') this.renderProducts(body);
    else if (this.tab === 'stats') this.renderStats(body);
    else this.renderOrders(body);
  }
  renderTabs() {
    const fresh = this.orders.filter((o) => o.status === 'received').length;
    document.title = `${fresh ? `(${fresh}) ` : ''}${a('pageTitle')} | RIVOSHIELD`;
    const tabs = [['orders', a('tabOrders'), fresh], ['products', a('tabProducts'), 0], ['stats', a('tabStats'), 0]];
    qs('[data-admin-tabs]', this.root).innerHTML = `${tabs.map(([k, l, n]) => `<a href="#${k}" class="admin-tab${this.tab === k ? ' is-active' : ''}"${this.tab === k ? ' aria-current="page"' : ''}>${esc(l)}${n ? ` <span class="admin-badge" aria-label="${esc(a('newCount', { n }))}">${n}</span>` : ''}</a>`).join('')}
        ${this.cloud.cloud ? '' : `<span class="admin-local">${esc(a('localMode'))}</span>`}`;
  }

  /* ---------- orders ---------- */
  renderOrders(body) {
    const filters = [['active', a('fActive')], ['received', a('fNew')], ['all', a('fAll')], ...STATUS_ALL.filter((s) => s !== 'received').map((s) => [s, pick(PHASE_LABEL[s])])];
    const list = this.orders.filter((o) => this.filter === 'all' || (this.filter === 'active' ? !['delivered', CANCELLED].includes(o.status) : o.status === this.filter));
    const sel = this.orders.find((o) => o.id === this.selected);
    body.innerHTML = `
      <div class="admin-filters" role="group" aria-label="${esc(a('filter'))}">${filters.map(([k, l]) => `<button type="button" class="rs-chip${this.filter === k ? ' is-active' : ''}" data-filter="${k}" aria-pressed="${this.filter === k}">${esc(l)}</button>`).join('')}</div>
      <div class="admin-split">
        <div class="admin-list" role="list">${list.length ? list.map((o) => `
          <button type="button" role="listitem" class="admin-row${o.id === this.selected ? ' is-active' : ''}${o.status === 'received' ? ' is-new' : ''}" data-order="${esc(o.id)}">
            <span class="admin-row__top"><strong><bdi dir="ltr">${esc(o.number)}</bdi></strong><span class="status-pill status-pill--${o.status}">${esc(pick(PHASE_LABEL[o.status]))}</span></span>
            <span>${esc(o.customer?.name)} · ${esc(o.customer?.city || '')}</span>
            <span class="muted">${esc(fmt(o.createdAt))} · ${esc(o.total == null ? (o.priceState === 'quoted' ? a('quoteSent') : a('priceToSet')) : dh(o.total))}${o.priceState === 'accepted' ? ` · ${esc(a('accepted'))}` : ''}</span>
          </button>`).join('') : `<p class="muted">${esc(a('noOrders'))}</p>`}</div>
        <div class="admin-detail">${sel ? this.orderDetail(sel) : `<p class="muted">${esc(a('pickOrder'))}</p>`}</div>
      </div>`;
    qsa('[data-filter]', body).forEach((b) => on(b, 'click', () => { this.filter = b.dataset.filter; this.render(); }));
    qsa('[data-order]', body).forEach((b) => on(b, 'click', () => { this.selected = b.dataset.order; this.render(); qs('.admin-detail', this.root)?.scrollIntoView({ block: 'nearest' }); }));
    if (sel) this.bindDetail(qs('.admin-detail', body), sel);
  }
  orderDetail(o) {
    const cu = o.customer || {};
    const wa = `https://wa.me/${String(cu.phone || '').replace(/\D/g, '').replace(/^0/, '212')}?text=${encodeURIComponent(adminText(o.lang || 'fr')('waHello', { name: cu.name || '', n: o.number }))}`;
    // the customer's own language for the message and the tracking page
    const orderUrl = `${o.lang === 'en' || o.lang === 'ar' ? `/${o.lang}` : ''}/order.html?id=${encodeURIComponent(o.id)}`;
    const editable = o.status !== CANCELLED;
    return `<article class="admin-order rs-card" aria-label="${esc(a('order', { n: o.number }))}">
      <header class="admin-order__head"><h2><bdi dir="ltr">${esc(o.number)}</bdi></h2><span class="muted">${esc(fmt(o.createdAt))} · ${esc((o.lang || 'fr').toUpperCase())}</span></header>
      ${phaseSteps(this.t, o, { compact: true })}
      <dl class="admin-facts">
        <div><dt>${esc(a('customer'))}</dt><dd>${esc(cu.name)}<br><a href="tel:${esc(cu.phone)}"><bdi dir="ltr">${esc(cu.phone)}</bdi></a>${cu.email ? `<br><a href="mailto:${esc(cu.email)}">${esc(cu.email)}</a>` : ''}${cu.city ? `<br>${esc(cu.city)}` : ''}</dd></div>
        <div><dt>${esc(a('truck'))}</dt><dd>${esc(o.vehicle?.name)}${o.vehicle?.paint ? `<br>${esc(o.vehicle.paint)}` : ''}</dd></div>
        <div><dt>${esc(a('payment'))}</dt><dd>${esc(pick(PAYMENTS[o.payment]))}${o.address ? `<br>${esc(o.address)}` : ''}</dd></div>
        ${o.notes ? `<div><dt>${esc(a('notes'))}</dt><dd>${esc(o.notes)}</dd></div>` : ''}
      </dl>
      <form class="admin-prices" data-prices>
        <h3>${esc(a('partsPrices'))}</h3>
        <table class="order-table"><thead><tr><th scope="col">${esc(a('part'))}</th><th scope="col" class="num">${esc(a('qty'))}</th><th scope="col" class="num">${esc(a('unitPrice'))}</th></tr></thead><tbody>
        ${(o.items || []).map((i, n) => `<tr><td>${esc(i.name)}</td><td class="num">${i.qty || 1}</td><td class="num"><input class="rs-input rs-input--sm" type="number" min="0" step="10" inputmode="numeric" name="p${n}" value="${i.price ?? ''}" placeholder="${esc(a('toSet'))}" aria-label="${esc(a('priceOf', { name: i.name }))}"${editable ? '' : ' disabled'}></td></tr>`).join('')}
        </tbody><tfoot><tr><th scope="row" colspan="2">${esc(a('total'))}</th><td class="num"><strong data-total>${esc(o.total == null ? a('toSet') : dh(o.total))}</strong></td></tr></tfoot></table>
        <p class="muted">${esc(a('priceState'))} <strong>${esc(['fixed', 'pending', 'quoted', 'accepted'].includes(o.priceState) ? a(`ps_${o.priceState}`) : o.priceState)}</strong></p>
        ${editable ? `<button type="submit" class="rs-btn rs-btn--sm">${esc(a('sendQuote'))}</button>` : ''}
      </form>
      <form class="admin-status" data-status>
        <h3>${esc(a('step'))}</h3>
        <div class="form-grid">
          <div class="field"><label class="rs-field-label" for="adm-status">${esc(a('newStep'))}</label><select class="rs-input" id="adm-status" name="status">${STATUS_ALL.map((s) => `<option value="${s}"${s === o.status ? ' selected' : ''}>${esc(pick(PHASE_LABEL[s]))}</option>`).join('')}</select></div>
          <div class="field"><label class="rs-field-label" for="adm-note">${esc(a('noteLabel'))}</label><input class="rs-input" id="adm-note" name="note" maxlength="300" placeholder="${esc(a('notePh'))}"></div>
        </div>
        <button type="submit" class="rs-btn rs-btn--blue rs-fasteners rs-btn--sm">${esc(a('update'))}</button>
      </form>
      <details class="admin-history"><summary>${esc(a('history', { n: (o.history || []).length }))}</summary><ol>${(o.history || []).map((h) => `<li><strong>${esc(pick(PHASE_LABEL[h.status]) || h.status)}</strong> · ${esc(fmt(h.at))} · ${esc(h.by === 'workshop' ? a('byWorkshop') : a('byCustomer'))}${h.note ? ` · ${esc(h.note)}` : ''}</li>`).join('')}</ol></details>
      <div class="admin-actions">
        <a class="rs-btn rs-btn--outline rs-btn--sm" href="${esc(wa)}" target="_blank" rel="noopener">${icon('whatsapp')} ${esc(a('waCustomer'))}</a>
        <button type="button" class="rs-btn rs-btn--outline rs-btn--sm" data-pdf>${icon('download')} ${esc(a('pdf'))}</button>
        <a class="rs-btn rs-btn--outline rs-btn--sm" href="${esc(orderUrl)}" target="_blank" rel="noopener">${esc(a('customerView'))}</a>
        <button type="button" class="link-btn admin-danger" data-delete>${esc(a('delete'))}</button>
      </div>
    </article>`;
  }
  bindDetail(el, o) {
    const prices = qs('[data-prices]', el);
    const readItems = () => (o.items || []).map((i, n) => { const v = prices.elements[`p${n}`]?.value; return { ...i, price: v === '' || v == null ? null : Math.max(0, Math.round(Number(v))) }; });
    qsa('input', prices).forEach((inp) => on(inp, 'input', () => { const tot = orderTotal(readItems()); qs('[data-total]', prices).textContent = tot == null ? a('toSet') : dh(tot); }));
    on(prices, 'submit', async (e) => {
      e.preventDefault();
      const items = readItems();
      const total = orderTotal(items);
      if (total == null) { this.toast?.show(a('setAllPrices'), 'close'); return; }
      await this.save(o.id, { items, total, priceState: 'quoted' }, { status: o.status, by: 'workshop', note: adminText(o.lang || 'fr')('quoteNote', { total: formatDH(total, o.lang || 'fr') }) }, a('quoteDone'));
    });
    on(qs('[data-status]', el), 'submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const status = f.status.value, note = f.note.value.trim();
      if (status === o.status && !note) return;
      if (status === 'confirmed' && ['pending', 'quoted'].includes(o.priceState) && !confirm(a('confirmUnaccepted'))) return;
      await this.save(o.id, { status }, { status, by: 'workshop', ...(note ? { note } : {}) }, a('orderUpdated'));
    });
    on(qs('[data-pdf]', el), 'click', async () => { const { DevisService } = await import('../services/DevisService.js'); DevisService.download(o).catch((e) => { console.warn(e); this.toast?.show(a('pdfFail'), 'close'); }); });
    on(qs('[data-delete]', el), 'click', async () => {
      if (!confirm(a('confirmDelete', { n: o.number }))) return;
      try { await this.cloud.deleteOrder(o.id); this.selected = null; this.toast?.show(a('deleted'), 'trash'); } catch (err) { console.warn(err); this.toast?.show(a('deleteFail'), 'close'); }
    });
  }
  async save(id, patch, step, msg) {
    try { await this.cloud.updateOrder(id, patch, step); this.toast?.show(msg, 'check'); }
    catch (e) { console.warn(e); this.toast?.show(a('saveErr'), 'close'); }
  }

  /* ---------- products ---------- */
  merged() {
    const cloud = Object.fromEntries((this.cloudProducts || []).map((p) => [p.id, p]));
    const base = BUILT_IN.map((p) => ({ ...p, ...(cloud[p.id] || {}), _builtIn: true, _edited: !!cloud[p.id] }));
    const added = (this.cloudProducts || []).filter((p) => !builtIn(p.id)).map((p) => ({ ...p, _builtIn: false, _edited: true }));
    return [...base, ...added];
  }
  renderProducts(body) {
    if (!this.cloudProducts) { body.innerHTML = `<p class="muted" role="status">${esc(a('loadingProducts'))}</p>`; return; }
    const all = this.merged();
    const list = all.filter((p) => !p.deleted), gone = all.filter((p) => p.deleted);
    const edit = this.editing === 'new' ? { id: '', cat: 'accessories', status: 'request', name: {}, short: {}, desc: {}, photos: [] } : list.find((p) => p.id === this.editing);
    body.innerHTML = `
      <p class="muted admin-note">${esc(a('productsNote'))}</p>
      <div class="admin-split">
        <div class="admin-list" role="list">
          <button type="button" class="rs-btn rs-btn--sm" data-new>${icon('plus')} ${esc(a('addProduct'))}</button>
          ${list.map((p) => `<button type="button" role="listitem" class="admin-row${p.id === this.editing ? ' is-active' : ''}" data-edit="${esc(p.id)}">
            <span class="admin-row__top"><strong>${esc(pick(p.name))}</strong>${p.hidden ? `<span class="status-pill">${esc(a('hiddenTag'))}</span>` : ''}</span>
            <span class="muted">${esc(pick(CATEGORIES.find((c) => c.id === p.cat)?.name))} · ${esc(p.price ? dh(p.price) : a('onQuote'))}${p._edited ? ` · ${esc(a('edited'))}` : ''}${p._builtIn ? '' : ` · ${esc(a('added'))}`}</span></button>`).join('')}
          ${gone.length ? `<details class="admin-deleted"><summary>${esc(a('deletedList', { n: gone.length }))}</summary><ul>${gone.map((p) => `<li><span>${esc(pick(p.name))}</span><button type="button" class="link-btn" data-restore="${esc(p.id)}">${esc(a('restore'))}</button></li>`).join('')}</ul></details>` : ''}
        </div>
        <div class="admin-detail">${edit ? this.productForm(edit) : `<p class="muted">${esc(a('pickProduct'))}</p>`}</div>
      </div>`;
    on(qs('[data-new]', body), 'click', () => { this.editing = 'new'; this.render(); });
    qsa('[data-edit]', body).forEach((b) => on(b, 'click', () => { this.editing = b.dataset.edit; this.render(); }));
    qsa('[data-restore]', body).forEach((b) => on(b, 'click', async () => {
      const { deleted, ...doc } = this.cloudProducts.find((x) => x.id === b.dataset.restore);
      try {
        // edited before it was deleted: keep those edits; otherwise back to the built-in version
        if (doc.name) await this.cloud.saveProduct({ ...doc, hidden: false }); else await this.cloud.deleteProduct(doc.id);
        this.editing = doc.id; await this.loadProducts(); this.render();
      } catch (err) { console.warn(err); this.toast?.show(a('saveErr'), 'close'); }
    }));
    if (edit) this.bindProductForm(qs('[data-product-form]', body), edit);
  }
  productForm(p) {
    const isNew = !p.id;
    const L = [['fr', 'Français'], ['en', 'English'], ['ar', 'العربية']];
    const field = (k, label, rows = 1) => L.map(([l, ln]) => `<div class="field"><label class="rs-field-label" for="pf-${k}-${l}">${label} (${ln})</label>${rows > 1
      ? `<textarea class="rs-input" id="pf-${k}-${l}" name="${k}_${l}" rows="${rows}"${l === 'ar' ? ' dir="rtl"' : ''}>${esc(p[k]?.[l] || '')}</textarea>`
      : `<input class="rs-input" id="pf-${k}-${l}" name="${k}_${l}" value="${esc(p[k]?.[l] || '')}"${l === 'ar' ? ' dir="rtl"' : ''}>`}</div>`).join('');
    return `<form class="admin-product rs-card" data-product-form novalidate>
      <h2>${esc(isNew ? a('newProduct') : pick(p.name))}</h2>
      <div class="form-grid">
        ${isNew ? `<div class="field"><label class="rs-field-label" for="pf-id">${esc(a('idLabel'))}</label><input class="rs-input" id="pf-id" name="id" pattern="[a-z0-9-]{3,48}" placeholder="${esc(a('idPh'))}" dir="ltr"><p class="field__err" hidden></p></div>` : ''}
        <div class="field"><label class="rs-field-label" for="pf-cat">${esc(a('range'))}</label><select class="rs-input" id="pf-cat" name="cat">${CATEGORIES.map((c) => `<option value="${c.id}"${c.id === p.cat ? ' selected' : ''}>${esc(pick(c.name))}</option>`).join('')}</select></div>
        <div class="field"><label class="rs-field-label" for="pf-status">${esc(a('availability'))}</label><select class="rs-input" id="pf-status" name="status">${['available', 'soon', 'request'].map((v) => `<option value="${v}"${v === p.status ? ' selected' : ''}>${esc(a(`st_${v}`))}</option>`).join('')}</select></div>
        <div class="field"><label class="rs-field-label" for="pf-price">${esc(a('priceLabel'))}</label><input class="rs-input" id="pf-price" name="price" type="number" min="0" step="10" inputmode="numeric" value="${p.price ?? ''}"></div>
      </div>
      <label class="check-row"><input type="checkbox" name="hidden"${p.hidden ? ' checked' : ''}> ${esc(a('hideProduct'))}</label>
      <fieldset class="admin-fieldset"><legend>${esc(a('name'))}</legend><div class="form-grid form-grid--3">${field('name', esc(a('name')))}</div><p class="muted">${esc(a('nameHint'))}</p></fieldset>
      <fieldset class="admin-fieldset"><legend>${esc(a('shortLegend'))}</legend><div class="form-grid form-grid--3">${field('short', esc(a('summary')), 2)}</div></fieldset>
      <fieldset class="admin-fieldset"><legend>${esc(a('description'))}</legend><div class="form-grid form-grid--3">${field('desc', esc(a('description')), 5)}</div></fieldset>
      <fieldset class="admin-fieldset"><legend>${esc(a('photos'))}</legend>
        <div class="admin-photos" data-photos></div>
        <label class="rs-btn rs-btn--outline rs-btn--sm admin-upload">${icon('plus')} ${esc(a('addPhotos'))}<input type="file" accept="image/*" multiple data-upload hidden></label>
        <p class="muted">${esc(a('photosHint'))}</p>
      </fieldset>
      <div class="admin-actions">
        <button type="submit" class="rs-btn rs-btn--blue rs-fasteners">${esc(a('save'))}</button>
        ${p._builtIn && p._edited ? `<button type="button" class="link-btn" data-reset>${esc(a('revert'))}</button>` : ''}
        ${isNew ? '' : `<button type="button" class="link-btn admin-danger" data-del-product>${esc(a('deleteProduct'))}</button>`}
      </div>
    </form>`;
  }
  /** The product's whole gallery, in order: ids of uploaded photos, and 'site:<name>' for those that ship with the site. */
  galleryOf(p) { return p.gallery ? [...(p.photos || [])] : [...(p.photos || []), ...(builtIn(p.id)?.images || []).map((n) => `site:${n}`)]; }
  photoFigures(photos) {
    return photos.map((id, i) => `<figure class="admin-photo"><img alt="${esc(a('photo', { n: i + 1 }))}" data-photo-img="${esc(id)}"${id.startsWith('site:') ? ` src="${esc(imgUrl(id.slice(5), 'sm'))}"` : ''}>
      ${i ? `<button type="button" class="admin-photo__main" data-photo-main="${esc(id)}" aria-label="${esc(a('makeMainN', { n: i + 1 }))}">${esc(a('makeMain'))}</button>` : `<span class="admin-photo__main">${esc(a('mainPhoto'))}</span>`}
      <button type="button" class="icon-btn" data-photo-del="${esc(id)}" aria-label="${esc(a('removePhoto', { n: i + 1 }))}">${icon('close')}</button></figure>`).join('');
  }
  bindProductForm(f, p) {
    let photos = this.galleryOf(p);
    const removed = []; // uploaded photos taken out: deleted from the cloud only once the product is saved without them
    const box = qs('[data-photos]', f);
    const drawPhotos = () => {
      box.innerHTML = this.photoFigures(photos);
      qsa('[data-photo-img]:not([src])', box).forEach(async (img) => { const ph = await this.cloud.photo(img.dataset.photoImg).catch(() => null); if (ph) img.src = ph.sm || ph.lg; });
    };
    drawPhotos();
    on(box, 'click', (e) => {
      const del = e.target.closest('[data-photo-del]')?.dataset.photoDel, main = e.target.closest('[data-photo-main]')?.dataset.photoMain;
      if (del) { photos = photos.filter((x) => x !== del); if (!del.startsWith('site:')) removed.push(del); }
      if (main) photos = [main, ...photos.filter((x) => x !== main)];
      if (del || main) { drawPhotos(); this.toast?.show(a('photoPending'), 'check'); }
    });
    on(qs('[data-upload]', f), 'change', async (e) => {
      const files = [...e.target.files];
      for (const file of files) {
        try { this.toast?.show(a('uploading', { name: file.name }), 'download'); const enc = await encodePhoto(file); photos.push(await this.cloud.savePhoto(enc)); drawPhotos(); }
        catch (err) { console.warn(err); this.toast?.show(a('photoFail', { name: file.name }), 'close'); }
      }
      e.target.value = '';
    });
    const change = async (question, action, done) => {
      if (!confirm(question)) return;
      try { await action(); this.editing = null; this.toast?.show(done, 'check'); await this.loadProducts(); this.render(); }
      catch (err) { console.warn(err); this.toast?.show(a('saveErr'), 'close'); }
    };
    const dropPhotos = (ids) => Promise.all(ids.filter((id) => !id.startsWith('site:')).map((id) => this.cloud.deletePhoto(id).catch(() => {})));
    on(qs('[data-reset]', f), 'click', () => change(a('confirmRevert'), async () => { await this.cloud.deleteProduct(p.id); await dropPhotos(p.photos || []); }, a('productSaved')));
    // A product that ships with the site is marked deleted (it can be restored); one added here is erased with its photos
    on(qs('[data-del-product]', f), 'click', () => change(a(p._builtIn ? 'confirmDeleteBuiltIn' : 'confirmDeleteProduct', { name: pick(p.name) }), async () => {
      if (p._builtIn) { const { _builtIn, _edited, ...own } = (this.cloudProducts || []).find((x) => x.id === p.id) || {}; await this.cloud.saveProduct({ ...own, id: p.id, price: p.price ?? null, hidden: true, deleted: true }); }
      else { await this.cloud.deleteProduct(p.id); await dropPhotos(p.photos || []); }
    }, a('productDeleted')));
    on(f, 'submit', async (e) => {
      e.preventDefault();
      const tri = (k) => ({ fr: f[`${k}_fr`].value.trim(), en: f[`${k}_en`].value.trim(), ar: f[`${k}_ar`].value.trim() });
      const name = tri('name');
      if (!name.fr && !name.en && !name.ar) { this.toast?.show(a('needName'), 'close'); return; }
      const id = p.id || newId(f.id.value, name, f.cat.value);
      if (id.length < 3) { this.toast?.show(a('needId'), 'close'); return; }
      if (!p.id && (builtIn(id) || (this.cloudProducts || []).some((x) => x.id === id))) { this.toast?.show(a('idTaken'), 'close'); return; }
      const price = f.price.value === '' ? null : Math.max(0, Math.round(Number(f.price.value)));
      const doc = { id, cat: f.cat.value, status: f.status.value, price, hidden: f.hidden.checked, name, short: tri('short'), desc: tri('desc'), photos, gallery: true };
      try { await this.cloud.saveProduct(doc); await dropPhotos(removed); this.toast?.show(a('productSaved'), 'check'); this.editing = id; await this.loadProducts(); this.render(); }
      catch (err) { console.warn(err); this.toast?.show(a('saveErr'), 'close'); }
    });
  }

  /* ---------- stats ---------- */
  async renderStats(body) {
    body.innerHTML = `
      <div class="admin-kpis">
        <div class="admin-kpi admin-kpi--live"><p class="rs-field-label">${esc(a('now'))}</p><p class="admin-kpi__n" data-live-n>…</p><p class="muted">${esc(a('nowHint'))}</p></div>
        <div class="admin-kpi"><p class="rs-field-label">${esc(a('today'))}</p><p class="admin-kpi__n" data-k="today">…</p><p class="muted" data-kv="today"></p></div>
        <div class="admin-kpi"><p class="rs-field-label">${esc(a('week'))}</p><p class="admin-kpi__n" data-k="week">…</p><p class="muted" data-kv="week"></p></div>
        <div class="admin-kpi"><p class="rs-field-label">${esc(a('month'))}</p><p class="admin-kpi__n" data-k="month">…</p><p class="muted" data-kv="month"></p></div>
      </div>
      <div class="admin-live rs-card"><h2>${esc(a('openPages'))}</h2><ul data-live-pages></ul></div>
      <div class="admin-chart rs-card"><h2>${esc(a('last30'))}</h2><div class="admin-bars" data-bars role="img" aria-label="${esc(a('perDay'))}"></div><p class="muted">${esc(a('statsHint'))}</p></div>`;
    this.renderLive();
    // days: last 31 in Morocco time; week starts Monday
    const now = new Date();
    const days = [...Array(31)].map((_, i) => dayKey(new Date(now.getTime() - (30 - i) * 86_400_000)));
    let data = {};
    try { data = await this.cloud.statsDays(days); } catch (e) { console.warn(e); }
    const today = dayKey(now);
    const dow = (new Date(`${today}T12:00:00`).getDay() + 6) % 7;
    const weekStart = days[days.length - 1 - dow];
    const month = today.slice(0, 7);
    const sum = (pred) => days.filter(pred).reduce((a, d) => ({ visits: a.visits + (data[d]?.visits || 0), views: a.views + (data[d]?.views || 0) }), { visits: 0, views: 0 });
    const k = { today: sum((d) => d === today), week: sum((d) => d >= weekStart), month: sum((d) => d.startsWith(month)) };
    Object.entries(k).forEach(([key, v]) => { const n = qs(`[data-k="${key}"]`, body); if (n) n.textContent = v.visits; const s = qs(`[data-kv="${key}"]`, body); if (s) s.textContent = a('visitsViews', { n: v.views }); });
    const max = Math.max(1, ...days.map((d) => data[d]?.visits || 0));
    const bars = qs('[data-bars]', body);
    if (bars) bars.innerHTML = days.slice(-30).map((d) => { const v = data[d]?.visits || 0; return `<span class="admin-bar${d === today ? ' is-today' : ''}" style="--h:${(v / max) * 100}%" title="${esc(a('dayBar', { d, v, p: data[d]?.views || 0 }))}"><span class="sr-only">${esc(a('daySr', { d, v }))}</span></span>`; }).join('');
  }
  renderLive() {
    const n = qs('[data-live-n]', this.root);
    if (!n) return;
    n.textContent = this.live.length;
    const pages = {};
    this.live.forEach((l) => { pages[l.page] = (pages[l.page] || 0) + 1; });
    const ul = qs('[data-live-pages]', this.root);
    if (ul) ul.innerHTML = Object.entries(pages).sort((a, b) => b[1] - a[1]).map(([p, c]) => `<li><code>${esc(p)}</code> <strong>${c}</strong></li>`).join('') || `<li class="muted">${esc(a('nobody'))}</li>`;
  }
}
