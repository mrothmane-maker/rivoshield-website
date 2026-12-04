import { icon } from './templates/icons.js';

export class ToastView {
  constructor(root) { this.root = root; }
  show(message, ico = 'check') {
    if (!this.root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `${icon(ico)}<span></span>`;
    el.querySelector('span').textContent = message;
    this.root.appendChild(el);
    setTimeout(() => { el.classList.add('is-leaving'); setTimeout(() => el.remove(), 320); }, 2800);
  }
}
