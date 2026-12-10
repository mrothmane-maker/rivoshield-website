/**
 * Cloud data: orders, products set by the owner, product photos, visitor stats.
 * - Firestore (free Spark plan) in the same Firebase project as sign-in. Rules: firestore.rules,
 *   setup steps: docs/ADMIN-SETUP.md.
 * - Local mode (this browser only) when Firebase is not configured, or on localhost with
 *   ?cloud=local: used for testing; everyone is admin there.
 *
 * Collections
 *   orders/{id}    one order (see data/orders.js for phases and price states)
 *   admins/{uid}   exists = this account can open /admin/ (created by hand in the console)
 *   products/{id}  a product added or edited in /admin/ (overrides the built-in catalogue)
 *   photos/{id}    { data: 'data:image/webp;base64,…', w, h } (Cloud Storage is not on the free plan)
 *   stats/{day}    { views, visits } for one day (YYYY-MM-DD, Morocco time)
 *   live/{sid}     { at, page } heartbeat of an open tab, for "visitors right now"
 */
import { CONFIG, localDev } from '../config.js';
import { storage } from '../core/storage.js';

const FIREBASE_VERSION = '10.12.2';
const LIVE_EVERY = 45_000; // heartbeat while the tab is visible
export const LIVE_WINDOW = 120_000; // "right now" = a heartbeat in the last 2 minutes

/** YYYY-MM-DD in Morocco time (the workshop's day). */
export function dayKey(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
const toDate = (v) => (v == null ? null : v instanceof Date ? v : typeof v.toDate === 'function' ? v.toDate() : new Date(v));
const sid = () => { try { let s = sessionStorage.getItem('rs-sid'); if (!s) { s = crypto.randomUUID(); sessionStorage.setItem('rs-sid', s); } return s; } catch { return crypto.randomUUID(); } };

/* ---------------- Firestore ---------------- */
class FirestoreCloud {
  constructor(user) {
    this.user = user;
    this.cloud = true;
  }
  /** The Firestore SDK is downloaded on first real use (orders, admin), never for stats. */
  get ready() { return (this._ready ||= this.#init()); }
  async #init() {
    await user$(this.user).ready;
    const app = user$(this.user).app;
    const fs = await import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-firestore.js`);
    this.fs = fs;
    this.db = fs.getFirestore(app);
  }
  #norm(snap) { const d = snap.data(); return d && { id: snap.id, ...d, createdAt: toDate(d.createdAt), updatedAt: toDate(d.updatedAt), history: (d.history || []).map((h) => ({ ...h, at: toDate(h.at) })) }; }

  /* orders */
  async createOrder(order) {
    await this.ready;
    const { fs, db } = this;
    const ref = fs.doc(fs.collection(db, 'orders'));
    await fs.setDoc(ref, { ...order, createdAt: fs.serverTimestamp(), updatedAt: fs.serverTimestamp() });
    return ref.id;
  }
  watchOrder(id, cb, onError) {
    let off = () => {};
    this.ready.then(() => { off = this.fs.onSnapshot(this.fs.doc(this.db, 'orders', id), (s) => cb(s.exists() ? this.#norm(s) : null), (e) => onError?.(e)); });
    return () => off();
  }
  watchMyOrders(uid, cb, onError) {
    let off = () => {};
    this.ready.then(() => {
      const { fs, db } = this;
      // no orderBy: avoids a composite index; sorted here
      off = fs.onSnapshot(fs.query(fs.collection(db, 'orders'), fs.where('uid', '==', uid)), (q) => cb(q.docs.map((d) => this.#norm(d)).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))), (e) => onError?.(e));
    });
    return () => off();
  }
  watchAllOrders(cb, onError) {
    let off = () => {};
    this.ready.then(() => {
      const { fs, db } = this;
      off = fs.onSnapshot(fs.query(fs.collection(db, 'orders'), fs.orderBy('createdAt', 'desc'), fs.limit(300)), (q) => cb(q.docs.map((d) => this.#norm(d))), (e) => onError?.(e));
    });
    return () => off();
  }
  /** patch: fields to change; step: a history line { status, note, by } appended with the time. */
  async updateOrder(id, patch, step) {
    await this.ready;
    const { fs, db } = this;
    const data = { ...patch, updatedAt: fs.serverTimestamp() };
    if (step) data.history = fs.arrayUnion({ ...step, at: fs.Timestamp.now() });
    await fs.updateDoc(fs.doc(db, 'orders', id), data);
  }
  async deleteOrder(id) { await this.ready; await this.fs.deleteDoc(this.fs.doc(this.db, 'orders', id)); }

  /* admin */
  async isAdmin(uid) {
    if (!uid) return false;
    await this.ready;
    try { return (await this.fs.getDoc(this.fs.doc(this.db, 'admins', uid))).exists(); } catch { return false; }
  }

  /* products and photos */
  async products() {
    await this.ready;
    const q = await this.fs.getDocs(this.fs.collection(this.db, 'products'));
    return q.docs.map((d) => ({ ...d.data(), id: d.id }));
  }
  async saveProduct(p) { await this.ready; const { fs, db } = this; await fs.setDoc(fs.doc(db, 'products', p.id), { ...p, updatedAt: fs.serverTimestamp() }); }
  async deleteProduct(id) { await this.ready; await this.fs.deleteDoc(this.fs.doc(this.db, 'products', id)); }
  async savePhoto(photo) { await this.ready; const { fs, db } = this; const ref = fs.doc(fs.collection(db, 'photos')); await fs.setDoc(ref, photo); return ref.id; }
  async photo(id) { await this.ready; const s = await this.fs.getDoc(this.fs.doc(this.db, 'photos', id)); return s.exists() ? s.data() : null; }
  async deletePhoto(id) { await this.ready; await this.fs.deleteDoc(this.fs.doc(this.db, 'photos', id)); }

  /* stats */
  async hit({ visit }) {
    await this.ready;
    const { fs, db } = this;
    await fs.setDoc(fs.doc(db, 'stats', dayKey()), { views: fs.increment(1), visits: fs.increment(visit ? 1 : 0) }, { merge: true });
  }
  async beat(page) {
    await this.ready;
    const { fs, db } = this;
    await fs.setDoc(fs.doc(db, 'live', sid()), { at: fs.Timestamp.now(), page });
  }
  async leave() { await this.ready; await this.fs.deleteDoc(this.fs.doc(this.db, 'live', sid())).catch(() => {}); }
  async statsDays(days) {
    await this.ready;
    const { fs, db } = this;
    const q = await fs.getDocs(fs.query(fs.collection(db, 'stats'), fs.where(fs.documentId(), '>=', days[0]), fs.where(fs.documentId(), '<=', days[days.length - 1])));
    return Object.fromEntries(q.docs.map((d) => [d.id, d.data()]));
  }
  watchLive(cb, onError) {
    let off = () => {}, timer = 0;
    this.ready.then(() => {
      const { fs, db } = this;
      const listen = () => {
        off();
        off = fs.onSnapshot(fs.query(fs.collection(db, 'live'), fs.where('at', '>', fs.Timestamp.fromMillis(Date.now() - LIVE_WINDOW))), (q) => {
          const now = Date.now();
          cb(q.docs.map((d) => ({ id: d.id, ...d.data(), at: toDate(d.data().at) })).filter((x) => now - x.at < LIVE_WINDOW));
        }, (e) => onError?.(e));
      };
      listen();
      timer = setInterval(listen, 30_000); // move the 2-minute window forward
    });
    return () => { off(); clearInterval(timer); };
  }
  /** Old heartbeats (tabs that closed without saying goodbye): cleaned from /admin/. */
  async cleanLive() {
    await this.ready;
    const { fs, db } = this;
    const q = await fs.getDocs(fs.query(fs.collection(db, 'live'), fs.where('at', '<', fs.Timestamp.fromMillis(Date.now() - 3_600_000)), fs.limit(100)));
    await Promise.all(q.docs.map((d) => fs.deleteDoc(d.ref).catch(() => {})));
  }
}
const user$ = (userModel) => userModel.service; // the auth service holds the Firebase app

/* ---------------- local (this browser only) ---------------- */
class LocalCloud {
  constructor() { this.cloud = false; this.ready = Promise.resolve(); this.subs = new Set(); }
  #all(k) { return storage.get(`rs-cloud-${k}`, {}) || {}; }
  #put(k, v) { storage.set(`rs-cloud-${k}`, v); this.subs.forEach((f) => f()); }
  #watch(fn) { const f = () => fn(); this.subs.add(f); queueMicrotask(f); const s = (e) => { if (e.key?.startsWith('rs-cloud-')) f(); }; window.addEventListener('storage', s); return () => { this.subs.delete(f); window.removeEventListener('storage', s); }; }
  #norm(o) { return o && { ...o, createdAt: toDate(o.createdAt), updatedAt: toDate(o.updatedAt), history: (o.history || []).map((h) => ({ ...h, at: toDate(h.at) })) }; }
  async createOrder(order) { const all = this.#all('orders'); const id = crypto.randomUUID().slice(0, 20); const now = new Date().toISOString(); all[id] = { ...order, id, createdAt: now, updatedAt: now }; this.#put('orders', all); return id; }
  watchOrder(id, cb) { return this.#watch(() => cb(this.#norm(this.#all('orders')[id]) || null)); }
  watchMyOrders(uid, cb) { return this.#watch(() => cb(Object.values(this.#all('orders')).filter((o) => o.uid === uid).map((o) => this.#norm(o)).sort((a, b) => b.createdAt - a.createdAt))); }
  watchAllOrders(cb) { return this.#watch(() => cb(Object.values(this.#all('orders')).map((o) => this.#norm(o)).sort((a, b) => b.createdAt - a.createdAt))); }
  async updateOrder(id, patch, step) {
    const all = this.#all('orders'); const o = all[id]; if (!o) throw new Error('not-found');
    all[id] = { ...o, ...patch, updatedAt: new Date().toISOString(), history: step ? [...(o.history || []), { ...step, at: new Date().toISOString() }] : o.history };
    this.#put('orders', all);
  }
  async deleteOrder(id) { const all = this.#all('orders'); delete all[id]; this.#put('orders', all); }
  async isAdmin(uid) { return !!uid; }
  async products() { return Object.values(this.#all('products')); }
  async saveProduct(p) { const all = this.#all('products'); all[p.id] = p; this.#put('products', all); }
  async deleteProduct(id) { const all = this.#all('products'); delete all[id]; this.#put('products', all); }
  async savePhoto(photo) { const all = this.#all('photos'); const id = crypto.randomUUID().slice(0, 20); all[id] = photo; this.#put('photos', all); return id; }
  async photo(id) { return this.#all('photos')[id] || null; }
  async deletePhoto(id) { const all = this.#all('photos'); delete all[id]; this.#put('photos', all); }
  async hit({ visit }) { const all = this.#all('stats'); const d = dayKey(); const s = all[d] || { views: 0, visits: 0 }; all[d] = { views: s.views + 1, visits: s.visits + (visit ? 1 : 0) }; storage.set('rs-cloud-stats', all); }
  async beat(page) { const all = this.#all('live'); all[sid()] = { at: new Date().toISOString(), page }; storage.set('rs-cloud-live', all); }
  async leave() { const all = this.#all('live'); delete all[sid()]; storage.set('rs-cloud-live', all); }
  async statsDays(days) { const all = this.#all('stats'); return Object.fromEntries(days.filter((d) => all[d]).map((d) => [d, all[d]])); }
  watchLive(cb) {
    const run = () => { const now = Date.now(); cb(Object.entries(this.#all('live')).map(([id, v]) => ({ id, ...v, at: new Date(v.at) })).filter((x) => now - x.at < LIVE_WINDOW)); };
    run(); const t = setInterval(run, 10_000); return () => clearInterval(t);
  }
  async cleanLive() {}
}

let instance = null;
/** One cloud for the page, created on first use (Firestore code is only downloaded then). */
export function cloudFor(userModel) {
  if (instance) return instance;
  const local = !CONFIG.firebase?.apiKey || localDev();
  instance = local ? new LocalCloud() : new FirestoreCloud(userModel);
  return instance;
}

/**
 * Visitor counter, light: plain HTTPS calls to the Firestore REST API (no SDK download on public
 * pages). One page view per load, one visit per browser session, plus a heartbeat while the tab is
 * visible for "visitors right now". Nothing personal is stored: a random id for the tab session
 * and the page path.
 */
const REST = () => `https://firestore.googleapis.com/v1/projects/${CONFIG.firebase.projectId}/databases/(default)/documents`;
const restStats = {
  hit({ visit }) {
    const name = `projects/${CONFIG.firebase.projectId}/databases/(default)/documents/stats/${dayKey()}`;
    const fieldTransforms = [{ fieldPath: 'views', increment: { integerValue: '1' } }, { fieldPath: 'visits', increment: { integerValue: visit ? '1' : '0' } }];
    return fetch(`${REST()}:commit?key=${CONFIG.firebase.apiKey}`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ writes: [{ transform: { document: name, fieldTransforms } }] }) });
  },
  beat(page) {
    return fetch(`${REST()}/live/${sid()}?key=${CONFIG.firebase.apiKey}`, { method: 'PATCH', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { at: { timestampValue: new Date().toISOString() }, page: { stringValue: page.slice(0, 120) } } }) });
  },
  leave() { return fetch(`${REST()}/live/${sid()}?key=${CONFIG.firebase.apiKey}`, { method: 'DELETE', keepalive: true }); },
};

/**
 * Latest prices the owner set in /admin/, read straight from Firestore at order time, so an
 * order never waits for the hourly site rebuild. Returns { id: price|null } for the ids found;
 * on any error or after 2.5 s it returns {} and the prices built into the page are used.
 */
export async function livePrices(ids) {
  if (!CONFIG.firebase?.apiKey || localDev() || !ids.length) return {};
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 2500);
  try {
    const db = `projects/${CONFIG.firebase.projectId}/databases/(default)/documents`;
    const r = await fetch(`https://firestore.googleapis.com/v1/${db}:batchGet?key=${CONFIG.firebase.apiKey}`, {
      method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documents: ids.map((id) => `${db}/products/${id}`), mask: { fieldPaths: ['price', 'hidden'] } }),
    });
    if (!r.ok) return {};
    const out = {};
    for (const row of await r.json()) {
      const f = row.found?.fields; if (!f) continue;
      const id = row.found.name.split('/').pop();
      const n = Number(f.price?.integerValue ?? f.price?.doubleValue);
      out[id] = Number.isFinite(n) && n > 0 ? Math.round(n) : null;
    }
    return out;
  } catch { return {}; } finally { clearTimeout(timer); }
}

export function startStats(userModel) {
  if (CONFIG.stats === false) return; // counter turned off in config.js
  if (navigator.webdriver && !/[?&]stats=1/.test(location.search)) return; // not counted: test robots
  const page = document.body.dataset.page || '';
  if (page === 'admin') return;
  const run = () => {
    const local = cloudFor(userModel);
    const api = local.cloud ? restStats : local;
    let first = false;
    try { first = !sessionStorage.getItem('rs-visit'); sessionStorage.setItem('rs-visit', '1'); } catch { /* ignore */ }
    Promise.resolve(api.hit({ visit: first })).catch(() => {});
    let timer = 0;
    const beat = () => { if (document.visibilityState === 'visible') Promise.resolve(api.beat(location.pathname)).catch(() => {}); };
    const startBeat = () => { clearInterval(timer); beat(); timer = setInterval(beat, LIVE_EVERY); };
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') startBeat(); else { clearInterval(timer); Promise.resolve(api.leave()).catch(() => {}); } });
    window.addEventListener('pagehide', () => Promise.resolve(api.leave()).catch(() => {}));
    startBeat();
  };
  // after the page has settled, so the counter never costs the first paint
  ('requestIdleCallback' in window ? requestIdleCallback : (f) => setTimeout(f, 1500))(run, { timeout: 4000 });
}
