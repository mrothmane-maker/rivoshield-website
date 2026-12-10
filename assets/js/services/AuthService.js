/**
 * Authentication service.
 * - Firebase Authentication when CONFIG.firebase.apiKey is set: email + password (with email
 *   verification and password reset), passwordless email link, and the social providers listed
 *   in CONFIG.authProviders (Google, Microsoft, Facebook, Apple). Popup first, full-page
 *   redirect when the browser blocks popups (common on phones).
 * - Otherwise a local fallback: accounts saved on this device only (PBKDF2-hashed passwords),
 *   so the site keeps working before Firebase is configured. Social sign-in needs Firebase.
 * Errors are thrown as Error(code) with code in: invalid | exists | weak | email | cancelled |
 * other-provider | provider-off | domain | network | too-many | unavailable | generic.
 * Account settings: updateName, sendVerification, deleteAccount (asks the user to confirm who they
 * are first: password, or the same Google / Microsoft / Facebook popup).
 */
import { CONFIG, localDev } from '../config.js';
import { storage } from '../core/storage.js';

const FIREBASE_VERSION = '10.12.2';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LINK_KEY = 'rs-email-link';

function fail(code) { return new Error(code); }
function checkInput(email, password) {
  if (!EMAIL_RE.test(email || '')) throw fail('email');
  if ((password || '').length < 8) throw fail('weak');
}

/** Sign-in providers: id -> Firebase provider factory. */
const PROVIDER_ID = { 'google.com': 'google', 'microsoft.com': 'microsoft', 'facebook.com': 'facebook', 'apple.com': 'apple' };
const PROVIDERS = {
  google: (fb) => { const p = new fb.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; },
  microsoft: (fb) => { const p = new fb.OAuthProvider('microsoft.com'); p.setCustomParameters({ prompt: 'select_account' }); return p; },
  facebook: (fb) => { const p = new fb.FacebookAuthProvider(); p.addScope('email'); return p; },
  apple: (fb) => { const p = new fb.OAuthProvider('apple.com'); p.addScope('email'); p.addScope('name'); return p; },
};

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
    // back from a full-page redirect (popup was blocked): surface its error, if any
    this.redirectError = await auth.getRedirectResult(this.auth).then(() => null, (e) => this.#map(e));
    await this.#finishEmailLink();
  }
  /** Opened from the "sign-in link" email: finish signing in, then clean the address bar. */
  async #finishEmailLink() {
    if (!this.fb.isSignInWithEmailLink(this.auth, location.href)) return;
    let email = storage.get(LINK_KEY);
    if (!email) {
      const ask = { fr: 'Confirmez votre e-mail pour terminer la connexion', ar: 'أكد بريدك الإلكتروني لإتمام تسجيل الدخول' }[document.documentElement.lang] || 'Confirm your email to finish signing in';
      email = window.prompt(ask) || '';
    }
    try {
      if (email) await this.fb.signInWithEmailLink(this.auth, email.trim(), location.href);
      storage.remove(LINK_KEY);
    } catch (e) { this.redirectError = this.#map(e); }
    history.replaceState(null, '', location.pathname + location.hash);
  }
  #map(e) {
    const c = e?.code || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-login|invalid-action-code|expired-action-code/.test(c)) return fail('invalid');
    if (/email-already-in-use/.test(c)) return fail('exists');
    if (/account-exists-with-different-credential|credential-already-in-use/.test(c)) return fail('other-provider');
    if (/weak-password/.test(c)) return fail('weak');
    if (/invalid-email|missing-email/.test(c)) return fail('email');
    if (/popup-closed|cancelled-popup|user-cancelled/.test(c)) return fail('cancelled');
    if (/operation-not-allowed|configuration-not-found|invalid-api-key|api-key-not-valid/.test(c)) return fail('provider-off');
    if (/unauthorized-domain|unauthorized-continue-uri/.test(c)) return fail('domain');
    if (/network-request-failed/.test(c)) return fail('network');
    if (/too-many-requests|quota-exceeded/.test(c)) return fail('too-many');
    console.warn('auth', c || e);
    return fail('generic');
  }
  #user(u) {
    return u && { uid: u.uid, name: u.displayName || (u.email || '').split('@')[0], email: u.email, photo: u.photoURL, provider: u.providerData?.[0]?.providerId || 'password', verified: u.emailVerified, created: u.metadata?.creationTime, local: false };
  }
  async onChange(cb) { await this.ready; this.cb = cb; this.fb.onAuthStateChanged(this.auth, (u) => cb(this.#user(u))); }
  #refresh() { this.cb?.(this.#user(this.auth.currentUser)); }
  /** Error left by a redirect or an email link, shown once by the form. */
  takeError() { const e = this.redirectError; this.redirectError = null; return e; }
  async signIn(email, password) {
    await this.ready; checkInput(email, password);
    try { return this.#user((await this.fb.signInWithEmailAndPassword(this.auth, email, password)).user); } catch (e) { throw this.#map(e); }
  }
  async signUp(name, email, password) {
    await this.ready; checkInput(email, password);
    try {
      const { user } = await this.fb.createUserWithEmailAndPassword(this.auth, email, password);
      if (name) await this.fb.updateProfile(user, { displayName: name });
      this.fb.sendEmailVerification(user).catch(() => {});
      return this.#user({ ...user, displayName: name || user.displayName, uid: user.uid, email: user.email, metadata: user.metadata, providerData: user.providerData });
    } catch (e) { throw this.#map(e); }
  }
  async social(id) {
    await this.ready;
    if (!PROVIDERS[id]) throw fail('unavailable');
    const provider = PROVIDERS[id](this.fb);
    try { return this.#user((await this.fb.signInWithPopup(this.auth, provider)).user); } catch (e) {
      if (/popup-blocked|operation-not-supported-in-this-environment|web-storage-unsupported/.test(e?.code || '')) {
        await this.fb.signInWithRedirect(this.auth, provider);   // leaves the page; we come back signed in
        return new Promise(() => {});
      }
      throw this.#map(e);
    }
  }
  async emailLink(email) {
    await this.ready;
    if (!EMAIL_RE.test(email || '')) throw fail('email');
    try {
      await this.fb.sendSignInLinkToEmail(this.auth, email, { url: location.origin + location.pathname, handleCodeInApp: true });
      storage.set(LINK_KEY, email);
    } catch (e) { throw this.#map(e); }
  }
  async reset(email) {
    await this.ready;
    if (!EMAIL_RE.test(email || '')) throw fail('email');
    try { await this.fb.sendPasswordResetEmail(this.auth, email); } catch (e) { throw this.#map(e); }
  }
  async signOut() { await this.ready; await this.fb.signOut(this.auth); }
  async updateName(name) {
    await this.ready;
    try { await this.fb.updateProfile(this.auth.currentUser, { displayName: name }); this.#refresh(); } catch (e) { throw this.#map(e); }
  }
  async sendVerification() {
    await this.ready;
    try { await this.fb.sendEmailVerification(this.auth.currentUser); } catch (e) { throw this.#map(e); }
  }
  /** Deletes the account for good. Firebase wants a fresh sign-in first, so we confirm who it is. */
  async deleteAccount(password) {
    await this.ready;
    const u = this.auth.currentUser;
    if (!u) throw fail('generic');
    const pid = u.providerData?.[0]?.providerId || 'password';
    try {
      if (pid === 'password') {
        if (!password) throw fail('invalid');
        await this.fb.reauthenticateWithCredential(u, this.fb.EmailAuthProvider.credential(u.email, password));
      } else if (PROVIDERS[PROVIDER_ID[pid]]) {
        await this.fb.reauthenticateWithPopup(u, PROVIDERS[PROVIDER_ID[pid]](this.fb));
      }
      await this.fb.deleteUser(u);
    } catch (e) { throw e.code ? this.#map(e) : e; }
  }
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
  takeError() { return null; }
  async updateName(name) {
    const users = this.#users(); const u = Object.values(users).find((x) => x.uid === storage.get('rs-local-session'));
    if (!u) throw fail('generic');
    u.name = name; storage.set('rs-local-users', users); this.#notify();
  }
  async sendVerification() { throw fail('unavailable'); }
  async deleteAccount(password) {
    const users = this.#users(); const u = Object.values(users).find((x) => x.uid === storage.get('rs-local-session'));
    if (!u || (await hash(password || '', u.salt)) !== u.hash) throw fail('invalid');
    delete users[u.email]; storage.set('rs-local-users', users); storage.remove('rs-local-session'); this.#notify();
  }
  async social() { throw fail('unavailable'); }
  async emailLink() { throw fail('unavailable'); }
  async reset() { throw fail('unavailable'); }
  async signOut() { storage.remove('rs-local-session'); this.#notify(); }
}

export function createAuthService() {
  if (CONFIG.firebase?.apiKey && !localDev()) {
    try { return new FirebaseAuth(); } catch (e) { console.warn('Firebase unavailable, local accounts used', e); }
  }
  return new LocalAuth();
}
