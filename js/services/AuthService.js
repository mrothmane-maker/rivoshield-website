/**
 * Authentication service.
 * - Firebase Authentication (Google + email/password) when CONFIG.firebase.apiKey is set.
 * - Otherwise a local fallback: accounts saved on this device only (PBKDF2-hashed passwords),
 *   so the site keeps working before Firebase is configured. Google needs Firebase.
 * Errors are thrown as Error(code) with code in: invalid | exists | weak | email | google-unavailable | generic.
 */
import { CONFIG } from '../config.js';
import { storage } from '../core/storage.js';

const FIREBASE_VERSION = '10.12.2';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function fail(code) { return new Error(code); }
function checkInput(email, password) {
  if (!EMAIL_RE.test(email || '')) throw fail('email');
  if ((password || '').length < 8) throw fail('weak');
}

/* ---------------- Firebase ---------------- */
class FirebaseAuth {
  constructor() { this.cloud = true; this.ready = this.#init(); }
  async #init() {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;
    const [{ initializeApp }, auth] = await Promise.all([import(`${base}/firebase-app.js`), import(`${base}/firebase-auth.js`)]);
    this.fb = auth;
    this.app = initializeApp(CONFIG.firebase);
    this.auth = auth.getAuth(this.app);
    this.auth.languageCode = document.documentElement.lang || 'fr';
  }
  #map(e) {
    const c = e?.code || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return fail('invalid');
    if (/email-already-in-use/.test(c)) return fail('exists');
    if (/weak-password/.test(c)) return fail('weak');
    if (/invalid-email/.test(c)) return fail('email');
    if (/popup-closed|cancelled-popup/.test(c)) return fail('cancelled');
    return fail('generic');
  }
  #user(u) {
    return u && { uid: u.uid, name: u.displayName || (u.email || '').split('@')[0], email: u.email, photo: u.photoURL, provider: u.providerData?.[0]?.providerId || 'password', created: u.metadata?.creationTime, local: false };
  }
  async onChange(cb) { await this.ready; this.fb.onAuthStateChanged(this.auth, (u) => cb(this.#user(u))); }
  async signIn(email, password) {
    await this.ready; checkInput(email, password);
    try { return this.#user((await this.fb.signInWithEmailAndPassword(this.auth, email, password)).user); } catch (e) { throw this.#map(e); }
  }
  async signUp(name, email, password) {
    await this.ready; checkInput(email, password);
    try {
      const { user } = await this.fb.createUserWithEmailAndPassword(this.auth, email, password);
      if (name) await this.fb.updateProfile(user, { displayName: name });
      return this.#user({ ...user, displayName: name || user.displayName, uid: user.uid, email: user.email, metadata: user.metadata, providerData: user.providerData });
    } catch (e) { throw this.#map(e); }
  }
  async google() {
    await this.ready;
    try {
      const provider = new this.fb.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      return this.#user((await this.fb.signInWithPopup(this.auth, provider)).user);
    } catch (e) { throw this.#map(e); }
  }
  async reset(email) {
    await this.ready;
    if (!EMAIL_RE.test(email || '')) throw fail('email');
    try { await this.fb.sendPasswordResetEmail(this.auth, email); } catch (e) { throw this.#map(e); }
  }
  async signOut() { await this.ready; await this.fb.signOut(this.auth); }
}

/* ---------------- Local (device only) ---------------- */
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function hash(password, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 120000, hash: 'SHA-256' }, key, 256));
}

class LocalAuth {
  constructor() { this.cloud = false; this.listeners = new Set(); }
  #users() { return storage.get('rs-local-users', {}) || {}; }
  #current() {
    const uid = storage.get('rs-local-session');
    const u = Object.values(this.#users()).find((x) => x.uid === uid);
    return u ? { uid: u.uid, name: u.name, email: u.email, photo: null, provider: 'password', created: u.created, local: true } : null;
  }
  #notify() { const u = this.#current(); this.listeners.forEach((cb) => cb(u)); return u; }
  async onChange(cb) {
    this.listeners.add(cb); cb(this.#current());
    window.addEventListener('storage', (e) => { if (e.key === 'rs-local-session') cb(this.#current()); });
  }
  async signIn(email, password) {
    checkInput(email, password);
    const u = this.#users()[email.toLowerCase()];
    if (!u || (await hash(password, u.salt)) !== u.hash) throw fail('invalid');
    storage.set('rs-local-session', u.uid);
    return this.#notify();
  }
  async signUp(name, email, password) {
    checkInput(email, password);
    const users = this.#users();
    const k = email.toLowerCase();
    if (users[k]) throw fail('exists');
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    users[k] = { uid: `local-${hex(crypto.getRandomValues(new Uint8Array(8)))}`, name: name || k.split('@')[0], email: k, salt, hash: await hash(password, salt), created: new Date().toISOString() };
    storage.set('rs-local-users', users);
    storage.set('rs-local-session', users[k].uid);
    return this.#notify();
  }
  async google() { throw fail('google-unavailable'); }
  async reset() { throw fail('google-unavailable'); }
  async signOut() { storage.remove('rs-local-session'); this.#notify(); }
}

export function createAuthService() {
  if (CONFIG.firebase?.apiKey) {
    try { return new FirebaseAuth(); } catch (e) { console.warn('Firebase unavailable, local accounts used', e); }
  }
  return new LocalAuth();
}
