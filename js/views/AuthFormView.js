import { qs, on, trapFocus } from '../core/dom.js';
import { icon } from './templates/icons.js';
import { esc } from './templates/layout.js';
import { CONFIG } from '../config.js';

const ERR = {
  invalid: 'auth.errInvalid', exists: 'auth.errExists', weak: 'auth.errWeak', email: 'auth.errEmail',
  'other-provider': 'auth.errOther', 'provider-off': 'auth.errProviderOff', domain: 'auth.errDomain',
  network: 'auth.errNetwork', 'too-many': 'auth.errTooMany', unavailable: 'auth.localMode', generic: 'auth.errGeneric',
};
const SOCIAL_ICON = { google: 'google', microsoft: 'microsoft', facebook: 'facebookColor', apple: 'apple' };

/**
 * Sign in / create account form: social providers (Google, Microsoft, Facebook...), email + password,
 * passwordless email link and password reset. Used in the modal and on the account page.
 * Social buttons and the email link only appear once Firebase is configured (cloud mode).
 */
export class AuthFormView {
  constructor(container, t, user, { onDone, mode = 'signIn', withClose = false } = {}) {
    Object.assign(this, { container, t, user, onDone, mode, withClose });
    this.render();
  }
  render() {
    const { t, mode } = this;
    if (mode === 'reset') return this.renderReset();
    const up = mode === 'signUp';
    this.container.innerHTML = `<div class="auth">
      ${this.withClose ? `<button type="button" class="icon-btn modal__close" data-auth-close aria-label="${esc(t('header.close'))}">${icon('close')}</button>` : ''}
      <h2 id="auth-title">${esc(t(up ? 'auth.signUp' : 'auth.signIn'))}</h2>
      <p class="auth__why">${esc(t('auth.why'))}</p>
      <div class="auth__tabs" role="tablist">
        <button type="button" role="tab" data-mode="signIn" aria-selected="${!up}">${esc(t('auth.signIn'))}</button>
        <button type="button" role="tab" data-mode="signUp" aria-selected="${up}">${esc(t('auth.signUp'))}</button>
      </div>
      ${this.user.cloud && CONFIG.authProviders?.length ? `<div class="auth__social">${CONFIG.authProviders.map((id) => `<button type="button" class="google-btn social-btn social-btn--${id}" data-provider="${id}">${icon(SOCIAL_ICON[id] || 'user')} ${esc(t(`auth.${id}`))}</button>`).join('')}</div>
      <p class="or">${esc(t('auth.or'))}</p>` : ''}
      <form novalidate>
        ${up ? `<div class="field"><label class="rs-field-label" for="auth-name">${esc(t('auth.name'))}</label><input class="rs-input" id="auth-name" name="name" autocomplete="name" required></div>` : ''}
        <div class="field"><label class="rs-field-label" for="auth-email">${esc(t('auth.email'))}</label><input class="rs-input" id="auth-email" name="email" type="email" autocomplete="email" required dir="ltr"></div>
        <div class="field"><label class="rs-field-label" for="auth-pw">${esc(t('auth.password'))}</label><input class="rs-input" id="auth-pw" name="password" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" minlength="8" required dir="ltr">
          ${up ? `<p class="auth__msg">${esc(t('auth.passwordHint'))}</p>` : ''}</div>
        <p class="auth__msg" data-msg role="alert"></p>
        <button type="submit" class="rs-btn rs-fasteners">${esc(t(up ? 'auth.signUp' : 'auth.signIn'))}</button>
        ${!up && this.user.cloud ? `<div class="auth__links">
          <button type="button" class="link-arrow" data-reset>${esc(t('auth.forgot'))}</button>
          ${CONFIG.authEmailLink ? `<button type="button" class="link-arrow" data-email-link>${esc(t('auth.emailLink'))}</button>` : ''}</div>` : ''}
      </form>
      ${this.user.cloud ? '' : `<p class="auth__local">${esc(t('auth.localMode'))}</p>`}
    </div>`;
    const root = this.container;
    root.querySelectorAll('[data-mode]').forEach((b) => on(b, 'click', () => { this.mode = b.dataset.mode; this.render(); qs('input', root)?.focus(); }));
    root.querySelectorAll('[data-provider]').forEach((b) => on(b, 'click', () => this.run(() => this.user.social(b.dataset.provider))));
    on(qs('[data-reset]', root), 'click', () => { this.prefill = qs('#auth-email', root).value; this.mode = 'reset'; this.render(); qs('#auth-email', root)?.focus(); });
    on(qs('[data-email-link]', root), 'click', () => this.emailLink());
    on(qs('form', root), 'submit', (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      this.run(() => (this.mode === 'signUp' ? this.user.signUp(f.get('name') || '', f.get('email'), f.get('password')) : this.user.signIn(f.get('email'), f.get('password'))));
    });
    // an error left by a redirect sign-in or an expired email link
    const pending = this.user.takeError?.();
    if (pending) this.msg(this.t(ERR[pending.message] || ERR.generic));
  }
  /** "Forgot password?": ask for the email, send Firebase's reset link, then go back to sign in. */
  renderReset() {
    const { t } = this;
    this.container.innerHTML = `<div class="auth">
      ${this.withClose ? `<button type="button" class="icon-btn modal__close" data-auth-close aria-label="${esc(t('header.close'))}">${icon('close')}</button>` : ''}
      <h2 id="auth-title">${esc(t('auth.resetTitle'))}</h2>
      <p class="auth__why">${esc(t('auth.resetIntro'))}</p>
      <form novalidate class="auth__reset">
        <div class="field"><label class="rs-field-label" for="auth-email">${esc(t('auth.email'))}</label><input class="rs-input" id="auth-email" name="email" type="email" autocomplete="email" required dir="ltr" value="${esc(this.prefill || '')}"></div>
        <p class="auth__msg" data-msg role="alert"></p>
        <button type="submit" class="rs-btn rs-fasteners">${esc(t('auth.resetSend'))}</button>
        <button type="button" class="link-arrow auth__back" data-back>← ${esc(t('auth.resetBack'))}</button>
      </form>
    </div>`;
    const root = this.container;
    on(qs('[data-back]', root), 'click', () => { this.mode = 'signIn'; this.render(); });
    on(qs('form', root), 'submit', (e) => { e.preventDefault(); this.reset(); });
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
      if (this.mode === 'signUp' && this.user.cloud) this.msg(this.t('auth.verifySent'), 'ok');
      this.onDone?.(u);
    } catch (e) {
      if (e.message !== 'cancelled') this.msg(this.t(ERR[e.message] || ERR.generic));
    } finally { btns.forEach((b) => { b.disabled = false; }); }
  }
  async reset() {
    const email = qs('#auth-email', this.container).value;
    const b = qs('button[type="submit"]', this.container);
    if (b) b.disabled = true;
    try { await this.user.reset(email); this.msg(this.t('auth.resetSent', { email }), 'ok'); } catch (e) { this.msg(this.t(ERR[e.message] || ERR.generic)); }
    finally { if (b) b.disabled = false; }
  }
  async emailLink() {
    const email = qs('#auth-email', this.container).value;
    try { await this.user.emailLink(email); this.msg(this.t('auth.emailLinkSent'), 'ok'); } catch (e) { this.msg(this.t(ERR[e.message] || ERR.generic)); }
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
