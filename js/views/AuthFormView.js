import { qs, on, trapFocus } from '../core/dom.js';
import { icon } from './templates/icons.js';
import { esc } from './templates/layout.js';

const ERR = { invalid: 'auth.errInvalid', exists: 'auth.errExists', weak: 'auth.errWeak', email: 'auth.errEmail', 'google-unavailable': 'auth.googleUnavailable', generic: 'auth.errGeneric' };

/** Sign in / create account form (Google + email & password). Used in the modal and on the account page. */
export class AuthFormView {
  constructor(container, t, user, { onDone, mode = 'signIn', withClose = false } = {}) {
    Object.assign(this, { container, t, user, onDone, mode, withClose });
    this.render();
  }
  render() {
    const { t, mode } = this;
    const up = mode === 'signUp';
    this.container.innerHTML = `<div class="auth">
      ${this.withClose ? `<button type="button" class="icon-btn modal__close" data-auth-close aria-label="${esc(t('header.close'))}">${icon('close')}</button>` : ''}
      <h2 id="auth-title">${esc(t(up ? 'auth.signUp' : 'auth.signIn'))}</h2>
      <p class="auth__why">${esc(t('auth.why'))}</p>
      <div class="auth__tabs" role="tablist">
        <button type="button" role="tab" data-mode="signIn" aria-selected="${!up}">${esc(t('auth.signIn'))}</button>
        <button type="button" role="tab" data-mode="signUp" aria-selected="${up}">${esc(t('auth.signUp'))}</button>
      </div>
      <button type="button" class="google-btn" data-google>${icon('google')} ${esc(t('auth.google'))}</button>
      <p class="or">${esc(t('auth.or'))}</p>
      <form novalidate>
        ${up ? `<div class="field"><label class="rs-field-label" for="auth-name">${esc(t('auth.name'))}</label><input class="rs-input" id="auth-name" name="name" autocomplete="name" required></div>` : ''}
        <div class="field"><label class="rs-field-label" for="auth-email">${esc(t('auth.email'))}</label><input class="rs-input" id="auth-email" name="email" type="email" autocomplete="email" required dir="ltr"></div>
        <div class="field"><label class="rs-field-label" for="auth-pw">${esc(t('auth.password'))}</label><input class="rs-input" id="auth-pw" name="password" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" minlength="8" required dir="ltr">
          ${up ? `<p class="auth__msg">${esc(t('auth.passwordHint'))}</p>` : ''}</div>
        <p class="auth__msg" data-msg role="alert"></p>
        <button type="submit" class="rs-btn rs-fasteners">${esc(t(up ? 'auth.signUp' : 'auth.signIn'))}</button>
        ${!up && this.user.cloud ? `<button type="button" class="link-arrow" data-reset>${esc(t('auth.forgot'))}</button>` : ''}
      </form>
      ${this.user.cloud ? '' : `<p class="auth__local">${esc(t('auth.localMode'))}</p>`}
    </div>`;
    const root = this.container;
    root.querySelectorAll('[data-mode]').forEach((b) => on(b, 'click', () => { this.mode = b.dataset.mode; this.render(); qs('input', root)?.focus(); }));
    on(qs('[data-google]', root), 'click', () => this.run(() => this.user.google()));
    on(qs('[data-reset]', root), 'click', () => this.reset());
    on(qs('form', root), 'submit', (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      this.run(() => (this.mode === 'signUp' ? this.user.signUp(f.get('name') || '', f.get('email'), f.get('password')) : this.user.signIn(f.get('email'), f.get('password'))));
    });
  }
  msg(text, kind = 'error') {
    const el = qs('[data-msg]', this.container);
    if (!el) return;
    el.textContent = text; el.className = `auth__msg is-${kind}`;
  }
  async run(fn) {
    const btns = this.container.querySelectorAll('button');
    btns.forEach((b) => { b.disabled = true; });
    try {
      const u = await fn();
      this.onDone?.(u);
    } catch (e) {
      if (e.message !== 'cancelled') this.msg(this.t(ERR[e.message] || ERR.generic));
    } finally { btns.forEach((b) => { b.disabled = false; }); }
  }
  async reset() {
    const email = qs('#auth-email', this.container).value;
    try { await this.user.reset(email); this.msg(this.t('auth.resetSent'), 'ok'); } catch (e) { this.msg(this.t(ERR[e.message] || ERR.generic)); }
  }
}

/** The same form inside a modal dialog. */
export class AuthModalView {
  constructor(t, user, { onDone } = {}) {
    Object.assign(this, { t, user, onDone });
    this.root = qs('[data-auth-modal]');
    on(this.root, 'click', (e) => { if (e.target.closest('[data-auth-close]')) this.close(); });
  }
  open(mode = 'signIn') {
    if (!this.root) return;
    this.root.hidden = false;
    new AuthFormView(qs('[data-auth-root]', this.root), this.t, this.user, { mode, withClose: true, onDone: (u) => { this.close(); this.onDone?.(u); } });
    this.release = trapFocus(qs('[data-auth-root]', this.root), () => this.close());
  }
  close() { if (this.root) this.root.hidden = true; this.release?.(); }
}
