import { Observable } from '../core/Observable.js';
import { createAuthService } from '../services/AuthService.js';

/** Signed-in user state, backed by the auth service. */
export class UserModel extends Observable {
  constructor() {
    super();
    this.user = null;
    this.ready = false;
    // a hint kept by this site only: was someone signed in on this browser last time?
    try { this.maybeSignedIn = localStorage.getItem('rs-signed-in') === '1'; } catch { this.maybeSignedIn = false; }
    this.service = createAuthService();
    this.cloud = this.service.cloud;
    Promise.resolve(this.service.onChange((u) => { const prev = this.user; this.user = u; this.ready = true; try { if (u) localStorage.setItem('rs-signed-in', '1'); else localStorage.removeItem('rs-signed-in'); } catch { /* ignore */ } this.emit({ prev }); }))
      .catch((e) => { console.warn(e); this.ready = true; this.emit({}); });
  }
  get signedIn() { return !!this.user; }
  signIn(email, pw) { return this.service.signIn(email.trim(), pw); }
  signUp(name, email, pw) { return this.service.signUp(name.trim(), email.trim(), pw); }
  social(id) { return this.service.social(id); }
  emailLink(email) { return this.service.emailLink(email.trim()); }
  takeError() { return this.service.takeError?.(); }
  reset(email) { return this.service.reset(email.trim()); }
  signOut() { return this.service.signOut(); }
  updateName(name) { return this.service.updateName(name.trim()); }
  sendVerification() { return this.service.sendVerification(); }
  async deleteAccount(password) {
    const uid = this.user?.uid;
    await this.service.deleteAccount(password);
    if (uid) { try { localStorage.removeItem(`rs-user-${uid}`); } catch { /* ignore */ } }
  }
}
