import { qs, qsa, trapFocus } from '../core/dom.js';
import { icon } from './templates/icons.js';

/** Horizontal gallery with arrows + a lightbox for full-size images. */
export class GalleryView {
  constructor(root) {
    const track = qs('[data-gallery-track]', root);
    const step = () => (track.firstElementChild?.getBoundingClientRect().width || 300) + 16;
    const dir = document.dir === 'rtl' ? -1 : 1;
    qs('[data-gallery-prev]', root)?.addEventListener('click', () => track.scrollBy({ left: -step() * dir, behavior: 'smooth' }));
    qs('[data-gallery-next]', root)?.addEventListener('click', () => track.scrollBy({ left: step() * dir, behavior: 'smooth' }));
    qsa('[data-lightbox]', root).forEach((b) => b.addEventListener('click', () => GalleryView.open(b.dataset.lightbox, b.getAttribute('aria-label'))));
  }
  static open(src, alt = '') {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = `<img alt=""><button type="button" class="icon-btn" aria-label="${({ fr: 'Fermer', en: 'Close', ar: 'إغلاق' })[document.documentElement.lang] || 'Close'}">${icon('close')}</button>`;
    const im = box.querySelector('img'); im.src = src; im.alt = alt;
    document.body.appendChild(box);
    const close = () => { release(); box.remove(); };
    const release = trapFocus(box, close);
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('button')) close(); });
  }
}
