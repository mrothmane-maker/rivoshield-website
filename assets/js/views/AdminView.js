import { qs, qsa, on } from '../core/dom.js';
import { CONFIG } from '../config.js';
import { BUILT_IN, CATEGORIES, formatDH } from '../data/products.js';

const builtIn = (id) => BUILT_IN.find((p) => p.id === id);
import { PHASES, CANCELLED, PHASE_LABEL, PAYMENTS, orderTotal } from '../data/orders.js';
import { cloudFor, dayKey } from '../services/CloudService.js';
import { phaseSteps } from './OrderPageView.js';
import { icon } from './templates/icons.js';
import { esc } from './templates/layout.js';

/**
 * /admin/ : the owner's tools, in French. Open only to accounts listed in Firestore admins/{uid}
 * (the rules check it too, so hiding this page is not the protection).
 *   Commandes    live list, prices for parts "on quote", phases, message, WhatsApp, PDF
 *   Produits     edit price, status, texts and photos; add a product
 *   Statistiques visitors right now, today, this week, this month, last 30 days
 */
const STATUS_ALL = [...PHASES, CANCELLED];
const fr = (o) => (o == null ? '' : typeof o === 'string' ? o : o.fr ?? o.en ?? '');
const fmt = (d, time = true) => (d ? new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', ...(time ? { hour: '2-digit', minute: '2-digit' } : { year: 'numeric' }) }).format(d) : '');
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);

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
    this.tab = (location.hash.slice(1) || 'orders');
    this.filter = 'active';
    this.orders = [];
    this.live = [];
    user.subscribe(() => this.gate());
    window.addEventListener('hashchange', () => { this.tab = location.hash.slice(1) || 'orders'; this.render(); });
    if (user.ready) this.gate(); else this.root.innerHTML = '<p class="muted" role="status">Chargement…</p>';
  }
  async gate() {
    if (!this.user.ready) return;
    const u = this.user.user;
    if (!u) {
      this.stop();
      this.root.innerHTML = `<div class="notice notice--gate"><strong>Connexion requise</strong><p>Connectez-vous avec le compte administrateur de l’atelier.</p>
        <div class="notice__actions"><button type="button" class="rs-btn rs-btn--blue rs-fasteners" data-gate>Se connecter</button></div></div>`;
      on(qs('[data-gate]', this.root), 'click', () => this.openAuth?.('signIn'));
      return;
    }
    if (this.uid === u.uid && this.admin != null) return;
    this.uid = u.uid;
    this.cloud = cloudFor(this.user);
    this.admin = await this.cloud.isAdmin(u.uid);
    if (!this.admin) {
      this.stop();
      this.root.innerHTML = `<div class="notice notice--error"><strong>Accès réservé</strong><p>Ce compte (${esc(u.email || u.uid)}) n’est pas administrateur.</p>
        <p class="muted">Pour l’ajouter : Firebase console &gt; Firestore &gt; collection <code>admins</code> &gt; document dont l’ID est <code>${esc(u.uid)}</code> (voir docs/ADMIN-SETUP.md).</p>
        <div class="notice__actions"><button type="button" class="rs-btn rs-btn--outline rs-btn--sm rs-fasteners" data-copy-uid>${icon('copy')} Copier l’UID</button></div></div>`;
      // copies the exact UID, with no space before or after (a pasted trailing space makes a different document ID)
      on(qs('[data-copy-uid]', this.root), 'click', async () => {
        try { await navigator.clipboard.writeText(u.uid.trim()); this.toast?.show('UID copié. Collez-le comme ID du document.', 'copy'); }
        catch { this.toast?.show('Copie impossible : sélectionnez l’UID à la main.', 'close'); }
      });
      return;
    }
    this.start();
  }
  start() {
    this.stop();
    const err = (e) => { console.warn(e); this.toast?.show('Erreur de lecture Firestore (règles publiées ?)', 'close'); };
    this.offOrders = this.cloud.watchAllOrders((list) => {
      const before = new Set(this.orders.map((o) => o.id));
      if (this.orders.length && list.some((o) => !before.has(o.id))) this.toast?.show('Nouvelle commande reçue', 'bag');
      this.orders = list; this.render();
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
    const fresh = this.orders.filter((o) => o.status === 'received').length;
    document.title = `${fresh ? `(${fresh}) ` : ''}Administration | RIVOSHIELD`;
    const tabs = [['orders', 'Commandes', fresh], ['products', 'Produits', 0], ['stats', 'Statistiques', 0]];
    this.root.innerHTML = `
      <nav class="admin-tabs" aria-label="Sections">${tabs.map(([k, l, n]) => `<a href="#${k}" class="admin-tab${this.tab === k ? ' is-active' : ''}"${this.tab === k ? ' aria-current="page"' : ''}>${l}${n ? ` <span class="admin-badge" aria-label="${n} nouvelles">${n}</span>` : ''}</a>`).join('')}
        ${this.cloud.cloud ? '' : '<span class="admin-local">Mode local (ce navigateur)</span>'}</nav>
      <div class="admin-body" data-admin-body></div>`;
    const body = qs('[data-admin-body]', this.root);
    if (this.tab === 'products') this.renderProducts(body);
    else if (this.tab === 'stats') this.renderStats(body);
    else this.renderOrders(body);
  }

  /* ---------- orders ---------- */
  renderOrders(body) {
    const filters = [['active', 'En cours'], ['received', 'Nouvelles'], ['all', 'Toutes'], ...STATUS_ALL.filter((s) => s !== 'received').map((s) => [s, fr(PHASE_LABEL[s])])];
    const list = this.orders.filter((o) => this.filter === 'all' || (this.filter === 'active' ? !['delivered', CANCELLED].includes(o.status) : o.status === this.filter));
    const sel = this.orders.find((o) => o.id === this.selected);
    body.innerHTML = `
      <div class="admin-filters" role="group" aria-label="Filtrer">${filters.map(([k, l]) => `<button type="button" class="rs-chip${this.filter === k ? ' is-active' : ''}" data-filter="${k}" aria-pressed="${this.filter === k}">${esc(l)}</button>`).join('')}</div>
      <div class="admin-split">
        <div class="admin-list" role="list">${list.length ? list.map((o) => `
          <button type="button" role="listitem" class="admin-row${o.id === this.selected ? ' is-active' : ''}${o.status === 'received' ? ' is-new' : ''}" data-order="${esc(o.id)}">
            <span class="admin-row__top"><strong><bdi dir="ltr">${esc(o.number)}</bdi></strong><span class="status-pill status-pill--${o.status}">${esc(fr(PHASE_LABEL[o.status]))}</span></span>
            <span>${esc(o.customer?.name)} · ${esc(o.customer?.city || '')}</span>
            <span class="muted">${esc(fmt(o.createdAt))} · ${o.total == null ? (o.priceState === 'quoted' ? 'Devis envoyé' : 'Prix à fixer') : esc(formatDH(o.total))}${o.priceState === 'accepted' ? ' · accepté' : ''}</span>
          </button>`).join('') : '<p class="muted">Aucune commande ici.</p>'}</div>
        <div class="admin-detail">${sel ? this.orderDetail(sel) : '<p class="muted">Choisissez une commande.</p>'}</div>
      </div>`;
    qsa('[data-filter]', body).forEach((b) => on(b, 'click', () => { this.filter = b.dataset.filter; this.render(); }));
    qsa('[data-order]', body).forEach((b) => on(b, 'click', () => { this.selected = b.dataset.order; this.render(); qs('.admin-detail', this.root)?.scrollIntoView({ block: 'nearest' }); }));
    if (sel) this.bindDetail(qs('.admin-detail', body), sel);
  }
  orderDetail(o) {
    const cu = o.customer || {};
    const wa = `https://wa.me/${String(cu.phone || '').replace(/\D/g, '').replace(/^0/, '212')}?text=${encodeURIComponent(`Bonjour ${cu.name || ''}, RIVOSHIELD au sujet de votre commande ${o.number}.`)}`;
    const editable = o.status !== CANCELLED;
    return `<article class="admin-order rs-card" aria-label="Commande ${esc(o.number)}">
      <header class="admin-order__head"><h2><bdi dir="ltr">${esc(o.number)}</bdi></h2><span class="muted">${esc(fmt(o.createdAt))} · ${esc((o.lang || 'fr').toUpperCase())}</span></header>
      ${phaseSteps(this.t, o, { compact: true })}
      <dl class="admin-facts">
        <div><dt>Client</dt><dd>${esc(cu.name)}<br><a href="tel:${esc(cu.phone)}"><bdi dir="ltr">${esc(cu.phone)}</bdi></a>${cu.email ? `<br><a href="mailto:${esc(cu.email)}">${esc(cu.email)}</a>` : ''}${cu.city ? `<br>${esc(cu.city)}` : ''}</dd></div>
        <div><dt>Pick-up</dt><dd>${esc(o.vehicle?.name)}${o.vehicle?.paint ? `<br>${esc(o.vehicle.paint)}` : ''}</dd></div>
        <div><dt>Paiement</dt><dd>${esc(fr(PAYMENTS[o.payment]))}${o.address ? `<br>${esc(o.address)}` : ''}</dd></div>
        ${o.notes ? `<div><dt>Remarques</dt><dd>${esc(o.notes)}</dd></div>` : ''}
      </dl>
      <form class="admin-prices" data-prices>
        <h3>Pièces et prix</h3>
        <table class="order-table"><thead><tr><th scope="col">Pièce</th><th scope="col" class="num">Qté</th><th scope="col" class="num">Prix unitaire (DH)</th></tr></thead><tbody>
        ${(o.items || []).map((i, n) => `<tr><td>${esc(i.name)}</td><td class="num">${i.qty || 1}</td><td class="num"><input class="rs-input rs-input--sm" type="number" min="0" step="10" inputmode="numeric" name="p${n}" value="${i.price ?? ''}" placeholder="à fixer" aria-label="Prix de ${esc(i.name)}"${editable ? '' : ' disabled'}></td></tr>`).join('')}
        </tbody><tfoot><tr><th scope="row" colspan="2">Total</th><td class="num"><strong data-total>${o.total == null ? 'à fixer' : esc(formatDH(o.total))}</strong></td></tr></tfoot></table>
        <p class="muted">État du prix : <strong>${{ fixed: 'prix catalogue', pending: 'à fixer', quoted: 'devis envoyé, en attente du client', accepted: 'accepté par le client' }[o.priceState] || o.priceState}</strong></p>
        ${editable ? '<button type="submit" class="rs-btn rs-btn--sm">Envoyer le devis au client</button>' : ''}
      </form>
      <form class="admin-status" data-status>
        <h3>Étape</h3>
        <div class="form-grid">
          <div class="field"><label class="rs-field-label" for="adm-status">Nouvelle étape</label><select class="rs-input" id="adm-status" name="status">${STATUS_ALL.map((s) => `<option value="${s}"${s === o.status ? ' selected' : ''}>${esc(fr(PHASE_LABEL[s]))}</option>`).join('')}</select></div>
          <div class="field"><label class="rs-field-label" for="adm-note">Message au client (facultatif)</label><input class="rs-input" id="adm-note" name="note" maxlength="300" placeholder="ex. Découpe prévue jeudi"></div>
        </div>
        <button type="submit" class="rs-btn rs-btn--blue rs-fasteners rs-btn--sm">Mettre à jour</button>
      </form>
      <details class="admin-history"><summary>Historique (${(o.history || []).length})</summary><ol>${(o.history || []).map((h) => `<li><strong>${esc(fr(PHASE_LABEL[h.status]) || h.status)}</strong> · ${esc(fmt(h.at))} · ${h.by === 'workshop' ? 'atelier' : 'client'}${h.note ? ` · ${esc(h.note)}` : ''}</li>`).join('')}</ol></details>
      <div class="admin-actions">
        <a class="rs-btn rs-btn--outline rs-btn--sm" href="${esc(wa)}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp client</a>
        <button type="button" class="rs-btn rs-btn--outline rs-btn--sm" data-pdf>${icon('download')} Devis PDF</button>
        <a class="rs-btn rs-btn--outline rs-btn--sm" href="/order.html?id=${encodeURIComponent(o.id)}" target="_blank" rel="noopener">Vue client</a>
        <button type="button" class="link-btn admin-danger" data-delete>Supprimer</button>
      </div>
    </article>`;
  }
  bindDetail(el, o) {
    const prices = qs('[data-prices]', el);
    const readItems = () => (o.items || []).map((i, n) => { const v = prices.elements[`p${n}`]?.value; return { ...i, price: v === '' || v == null ? null : Math.max(0, Math.round(Number(v))) }; });
    qsa('input', prices).forEach((inp) => on(inp, 'input', () => { const tot = orderTotal(readItems()); qs('[data-total]', prices).textContent = tot == null ? 'à fixer' : formatDH(tot); }));
    on(prices, 'submit', async (e) => {
      e.preventDefault();
      const items = readItems();
      const total = orderTotal(items);
      if (total == null) { this.toast?.show('Fixez le prix de chaque pièce avant d’envoyer.', 'close'); return; }
      await this.save(o.id, { items, total, priceState: 'quoted' }, { status: o.status, by: 'workshop', note: `Devis : ${formatDH(total)}` }, 'Devis envoyé au client');
    });
    on(qs('[data-status]', el), 'submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const status = f.status.value, note = f.note.value.trim();
      if (status === o.status && !note) return;
      if (status === 'confirmed' && ['pending', 'quoted'].includes(o.priceState) && !confirm('Le client n’a pas encore accepté le prix. Confirmer quand même ?')) return;
      await this.save(o.id, { status }, { status, by: 'workshop', ...(note ? { note } : {}) }, 'Commande mise à jour');
    });
    on(qs('[data-pdf]', el), 'click', async () => { const { DevisService } = await import('../services/DevisService.js'); DevisService.download(o).catch((e) => { console.warn(e); this.toast?.show('PDF impossible', 'close'); }); });
    on(qs('[data-delete]', el), 'click', async () => {
      if (!confirm(`Supprimer définitivement la commande ${o.number} ?`)) return;
      try { await this.cloud.deleteOrder(o.id); this.selected = null; this.toast?.show('Commande supprimée', 'trash'); } catch (err) { console.warn(err); this.toast?.show('Suppression refusée', 'close'); }
    });
  }
  async save(id, patch, step, msg) {
    try { await this.cloud.updateOrder(id, patch, step); this.toast?.show(msg, 'check'); }
    catch (e) { console.warn(e); this.toast?.show('Enregistrement refusé (règles Firestore ?)', 'close'); }
  }

  /* ---------- products ---------- */
  merged() {
    const cloud = Object.fromEntries((this.cloudProducts || []).map((p) => [p.id, p]));
    const base = BUILT_IN.map((p) => ({ ...p, ...(cloud[p.id] || {}), _builtIn: true, _edited: !!cloud[p.id] }));
    const added = (this.cloudProducts || []).filter((p) => !builtIn(p.id)).map((p) => ({ ...p, _builtIn: false, _edited: true }));
    return [...base, ...added];
  }
  renderProducts(body) {
    if (!this.cloudProducts) { body.innerHTML = '<p class="muted" role="status">Chargement des produits…</p>'; return; }
    const list = this.merged();
    const edit = this.editing === 'new' ? { id: '', cat: 'accessories', status: 'request', name: {}, short: {}, desc: {}, photos: [] } : list.find((p) => p.id === this.editing);
    body.innerHTML = `
      <p class="muted admin-note">Prix, disponibilité et masquage s’appliquent tout de suite aux nouvelles commandes. Les photos, textes et nouveaux produits apparaissent sur les pages du site après la mise à jour automatique du site (toutes les heures).</p>
      <div class="admin-split">
        <div class="admin-list" role="list">
          <button type="button" class="rs-btn rs-btn--sm" data-new>${icon('plus')} Ajouter un produit</button>
          ${list.map((p) => `<button type="button" role="listitem" class="admin-row${p.id === this.editing ? ' is-active' : ''}" data-edit="${esc(p.id)}">
            <span class="admin-row__top"><strong>${esc(fr(p.name))}</strong>${p.hidden ? '<span class="status-pill">masqué</span>' : ''}</span>
            <span class="muted">${esc(fr(CATEGORIES.find((c) => c.id === p.cat)?.name))} · ${p.price ? esc(formatDH(p.price)) : 'sur devis'}${p._edited ? ' · modifié' : ''}${p._builtIn ? '' : ' · ajouté'}</span></button>`).join('')}
        </div>
        <div class="admin-detail">${edit ? this.productForm(edit) : '<p class="muted">Choisissez un produit à modifier.</p>'}</div>
      </div>`;
    on(qs('[data-new]', body), 'click', () => { this.editing = 'new'; this.render(); });
    qsa('[data-edit]', body).forEach((b) => on(b, 'click', () => { this.editing = b.dataset.edit; this.render(); }));
    if (edit) this.bindProductForm(qs('[data-product-form]', body), edit);
  }
  productForm(p) {
    const isNew = !p.id;
    const L = [['fr', 'Français'], ['en', 'English'], ['ar', 'العربية']];
    const field = (k, label, rows = 1) => L.map(([l, ln]) => `<div class="field"><label class="rs-field-label" for="pf-${k}-${l}">${label} (${ln})</label>${rows > 1
      ? `<textarea class="rs-input" id="pf-${k}-${l}" name="${k}_${l}" rows="${rows}"${l === 'ar' ? ' dir="rtl"' : ''}>${esc(p[k]?.[l] || '')}</textarea>`
      : `<input class="rs-input" id="pf-${k}-${l}" name="${k}_${l}" value="${esc(p[k]?.[l] || '')}"${l === 'ar' ? ' dir="rtl"' : ''}${k === 'name' && l === 'fr' ? ' required' : ''}>`}</div>`).join('');
    const photos = p.photos || [];
    return `<form class="admin-product rs-card" data-product-form novalidate>
      <h2>${isNew ? 'Nouveau produit' : esc(fr(p.name))}</h2>
      <div class="form-grid">
        ${isNew ? `<div class="field"><label class="rs-field-label" for="pf-id">Identifiant (adresse de la page)</label><input class="rs-input" id="pf-id" name="id" pattern="[a-z0-9-]{3,48}" placeholder="ex. support-roue-secours" dir="ltr"><p class="field__err" hidden></p></div>` : ''}
        <div class="field"><label class="rs-field-label" for="pf-cat">Gamme</label><select class="rs-input" id="pf-cat" name="cat">${CATEGORIES.map((c) => `<option value="${c.id}"${c.id === p.cat ? ' selected' : ''}>${esc(fr(c.name))}</option>`).join('')}</select></div>
        <div class="field"><label class="rs-field-label" for="pf-status">Disponibilité</label><select class="rs-input" id="pf-status" name="status">${[['available', 'Disponible'], ['soon', 'Bientôt'], ['request', 'Sur demande']].map(([v, l]) => `<option value="${v}"${v === p.status ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="field"><label class="rs-field-label" for="pf-price">Prix en DH (vide = sur devis)</label><input class="rs-input" id="pf-price" name="price" type="number" min="0" step="10" inputmode="numeric" value="${p.price ?? ''}"></div>
      </div>
      <label class="check-row"><input type="checkbox" name="hidden"${p.hidden ? ' checked' : ''}> Masquer ce produit du site</label>
      <fieldset class="admin-fieldset"><legend>Nom</legend><div class="form-grid form-grid--3">${field('name', 'Nom')}</div></fieldset>
      <fieldset class="admin-fieldset"><legend>Phrase courte (cartes)</legend><div class="form-grid form-grid--3">${field('short', 'Résumé', 2)}</div></fieldset>
      <fieldset class="admin-fieldset"><legend>Description</legend><div class="form-grid form-grid--3">${field('desc', 'Description', 5)}</div></fieldset>
      <fieldset class="admin-fieldset"><legend>Photos</legend>
        <div class="admin-photos" data-photos>${photos.map((id, i) => `<figure class="admin-photo" data-photo="${esc(id)}"><img alt="Photo ${i + 1}" data-photo-img="${esc(id)}"><button type="button" class="icon-btn" data-photo-del="${esc(id)}" aria-label="Retirer la photo ${i + 1}">${icon('close')}</button></figure>`).join('')}</div>
        <label class="rs-btn rs-btn--outline rs-btn--sm admin-upload">${icon('plus')} Ajouter des photos<input type="file" accept="image/*" multiple data-upload hidden></label>
        <p class="muted">JPG, PNG ou WebP. Réduites dans le navigateur (WebP, 1600 px max). La première photo est l’image principale.</p>
      </fieldset>
      <div class="admin-actions">
        <button type="submit" class="rs-btn rs-btn--blue rs-fasteners">Enregistrer</button>
        ${!isNew && p._edited ? `<button type="button" class="link-btn" data-reset>${p._builtIn ? 'Revenir à la version d’origine' : 'Supprimer ce produit'}</button>` : ''}
      </div>
    </form>`;
  }
  bindProductForm(f, p) {
    let photos = [...(p.photos || [])];
    const hydrate = () => qsa('[data-photo-img]', f).forEach(async (img) => { if (img.src) return; const ph = await this.cloud.photo(img.dataset.photoImg).catch(() => null); if (ph) img.src = ph.sm || ph.lg; });
    hydrate();
    const drawPhotos = () => {
      qs('[data-photos]', f).innerHTML = photos.map((id, i) => `<figure class="admin-photo"><img alt="Photo ${i + 1}" data-photo-img="${esc(id)}"><button type="button" class="icon-btn" data-photo-del="${esc(id)}" aria-label="Retirer la photo ${i + 1}">${icon('close')}</button></figure>`).join('');
      hydrate(); bindDel();
    };
    const bindDel = () => qsa('[data-photo-del]', f).forEach((b) => on(b, 'click', () => { photos = photos.filter((x) => x !== b.dataset.photoDel); this.cloud.deletePhoto(b.dataset.photoDel).catch(() => {}); drawPhotos(); }));
    bindDel();
    on(qs('[data-upload]', f), 'change', async (e) => {
      const files = [...e.target.files];
      for (const file of files) {
        try { this.toast?.show(`Envoi de ${file.name}…`, 'download'); const enc = await encodePhoto(file); photos.push(await this.cloud.savePhoto(enc)); drawPhotos(); }
        catch (err) { console.warn(err); this.toast?.show(`Photo refusée : ${file.name}`, 'close'); }
      }
      e.target.value = '';
    });
    const reset = qs('[data-reset]', f);
    if (reset) on(reset, 'click', async () => {
      if (!confirm(p._builtIn ? 'Annuler toutes vos modifications sur ce produit ?' : 'Supprimer ce produit du site ?')) return;
      await this.cloud.deleteProduct(p.id); this.editing = null; await this.loadProducts(); this.render();
    });
    on(f, 'submit', async (e) => {
      e.preventDefault();
      const id = p.id || slug(f.id.value || f.name_fr.value);
      if (!id || id.length < 3) { this.toast?.show('Donnez un identifiant ou un nom en français.', 'close'); return; }
      if (!p.id && (builtIn(id) || (this.cloudProducts || []).some((x) => x.id === id))) { this.toast?.show('Cet identifiant existe déjà.', 'close'); return; }
      const tri = (k) => ({ fr: f[`${k}_fr`].value.trim(), en: f[`${k}_en`].value.trim(), ar: f[`${k}_ar`].value.trim() });
      const price = f.price.value === '' ? null : Math.max(0, Math.round(Number(f.price.value)));
      const doc = { id, cat: f.cat.value, status: f.status.value, price, hidden: f.hidden.checked, name: tri('name'), short: tri('short'), desc: tri('desc'), photos };
      if (!doc.name.fr) { this.toast?.show('Le nom en français est obligatoire.', 'close'); return; }
      try { await this.cloud.saveProduct(doc); this.toast?.show('Produit enregistré', 'check'); this.editing = id; await this.loadProducts(); this.render(); }
      catch (err) { console.warn(err); this.toast?.show('Enregistrement refusé (règles Firestore ?)', 'close'); }
    });
  }

  /* ---------- stats ---------- */
  async renderStats(body) {
    body.innerHTML = `
      <div class="admin-kpis">
        <div class="admin-kpi admin-kpi--live"><p class="rs-field-label">En ce moment</p><p class="admin-kpi__n" data-live-n>…</p><p class="muted">visiteurs sur le site (2 dernières minutes)</p></div>
        <div class="admin-kpi"><p class="rs-field-label">Aujourd’hui</p><p class="admin-kpi__n" data-k="today">…</p><p class="muted" data-kv="today"></p></div>
        <div class="admin-kpi"><p class="rs-field-label">Cette semaine</p><p class="admin-kpi__n" data-k="week">…</p><p class="muted" data-kv="week"></p></div>
        <div class="admin-kpi"><p class="rs-field-label">Ce mois-ci</p><p class="admin-kpi__n" data-k="month">…</p><p class="muted" data-kv="month"></p></div>
      </div>
      <div class="admin-live rs-card"><h2>Pages ouvertes</h2><ul data-live-pages></ul></div>
      <div class="admin-chart rs-card"><h2>30 derniers jours</h2><div class="admin-bars" data-bars role="img" aria-label="Visites par jour"></div><p class="muted">Visites = sessions de navigation. Pages vues entre parenthèses. Les robots de test ne sont pas comptés.</p></div>`;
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
    Object.entries(k).forEach(([key, v]) => { const n = qs(`[data-k="${key}"]`, body); if (n) n.textContent = v.visits; const s = qs(`[data-kv="${key}"]`, body); if (s) s.textContent = `visites · ${v.views} pages vues`; });
    const max = Math.max(1, ...days.map((d) => data[d]?.visits || 0));
    const bars = qs('[data-bars]', body);
    if (bars) bars.innerHTML = days.slice(-30).map((d) => { const v = data[d]?.visits || 0; return `<span class="admin-bar${d === today ? ' is-today' : ''}" style="--h:${(v / max) * 100}%" title="${d} : ${v} visites (${data[d]?.views || 0} pages)"><span class="sr-only">${d} : ${v} visites</span></span>`; }).join('');
  }
  renderLive() {
    const n = qs('[data-live-n]', this.root);
    if (!n) return;
    n.textContent = this.live.length;
    const pages = {};
    this.live.forEach((l) => { pages[l.page] = (pages[l.page] || 0) + 1; });
    const ul = qs('[data-live-pages]', this.root);
    if (ul) ul.innerHTML = Object.entries(pages).sort((a, b) => b[1] - a[1]).map(([p, c]) => `<li><code>${esc(p)}</code> <strong>${c}</strong></li>`).join('') || '<li class="muted">Personne en ce moment.</li>';
  }
}
