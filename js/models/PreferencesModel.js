import { Observable } from '../core/Observable.js';

/** Theme (dark Workshop / light Desert) and language preference. */
export class PreferencesModel extends Observable {
  constructor() {
    super();
    this.theme = document.documentElement.dataset.theme || 'dark';
    this.lang = document.documentElement.lang || 'fr';
  }
  toggleTheme() { this.setTheme(this.theme === 'light' ? 'dark' : 'light'); }
  setTheme(theme) {
    this.theme = theme;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('rs-theme', theme); } catch { /* ignore */ }
    this.emit({ theme });
  }
  rememberLang(lang) { try { localStorage.setItem('rs-lang', lang); } catch { /* ignore */ } }
}
