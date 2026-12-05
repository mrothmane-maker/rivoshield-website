import fr from './fr.js';
import en from './en.js';
import ar from './ar.js';

export const LANGS = { fr, en, ar };
export const DEFAULT_LANG = 'fr';
export const LANG_ORDER = ['fr', 'ar', 'en'];

/** URL prefix of a language: French lives at the root, others in /en/ and /ar/. */
export const langPrefix = (lang) => (lang === DEFAULT_LANG ? '' : `/${lang}`);

/** Build a translator for one language. t('hero.title') or t('fit.fits', { vehicle }) */
export function makeT(lang) {
  const dict = LANGS[lang] || LANGS[DEFAULT_LANG];
  const fallback = LANGS.en;
  const get = (obj, key) => key.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
  const t = (key, vars) => {
    let s = get(dict, key);
    if (s == null) s = get(fallback, key);
    if (s == null) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
    // French typography: no line break before ? ! : ;
    if (t.lang === 'fr' && typeof s === 'string') s = s.replace(/ ([?!:;])/g, '\u202f$1');
    return s;
  };
  t.lang = lang in LANGS ? lang : DEFAULT_LANG;
  t.dir = dict.dir;
  /** Pick a localized field from data: { fr, en, ar } */
  t.pick = (obj) => (obj == null ? '' : typeof obj === 'string' ? obj : obj[t.lang] ?? obj.en ?? obj.fr ?? '');
  t.url = (path) => `${langPrefix(t.lang)}${path}`;
  return t;
}
