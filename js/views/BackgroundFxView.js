/**
 * Dark theme background: a black → grey gradient with a soft grey light that follows
 * the mouse (desktop) or the finger (phone).
 *
 * How it stays smooth:
 * - the light is one fixed, composited layer moved with transform (no repaint of the gradient);
 * - input only stores a target; a single requestAnimationFrame loop eases toward it (lerp)
 *   and stops as soon as the light has settled;
 * - listeners are passive, so scrolling on a phone is never blocked (touchmove keeps
 *   firing while the page scrolls, pointermove does not);
 * - after a few seconds without input the light drifts slowly on its own;
 * - nothing runs in the light theme, in a hidden tab, or with "reduce motion"
 *   (the light then stays still in the upper middle of the screen).
 */
export class BackgroundFxView {
  constructor(prefs) {
    this.root = document.querySelector('[data-bg-fx]');
    if (!this.root) return;
    this.glow = this.root.querySelector('[data-bg-glow]');
    this.trail = this.root.querySelector('[data-bg-trail]');
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const w = window.innerWidth, h = window.innerHeight;
    this.target = { x: w * 0.5, y: h * 0.28 };
    this.pos = { ...this.target };
    this.tpos = { ...this.target };
    this.lastInput = 0;
    this.frame = 0;
    this.prefs = prefs;

    const onPoint = (x, y) => { this.target.x = x; this.target.y = y; this.lastInput = performance.now(); this.kick(); };
    window.addEventListener('pointermove', (e) => onPoint(e.clientX, e.clientY), { passive: true });
    window.addEventListener('pointerdown', (e) => onPoint(e.clientX, e.clientY), { passive: true });
    const onTouch = (e) => { const p = e.touches[0]; if (p) onPoint(p.clientX, p.clientY); };
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('resize', () => this.kick(), { passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.kick(); });
    this.reduced.addEventListener?.('change', () => this.kick());
    prefs?.subscribe?.(() => this.kick());
    this.place(this.pos.x, this.pos.y, this.tpos.x, this.tpos.y);
    this.kick();
  }

  get active() {
    return document.documentElement.dataset.theme !== 'light' && !document.hidden;
  }

  kick() {
    if (!this.frame && this.active) this.frame = requestAnimationFrame((t) => this.tick(t));
  }

  place(x, y, tx, ty) {
    this.glow.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    this.trail.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) translate(-50%, -50%)`;
  }

  tick(now) {
    this.frame = 0;
    if (!this.active) return;
    if (this.reduced.matches) {
      // No motion: keep the light still, upper middle of the screen
      const x = window.innerWidth * 0.5, y = window.innerHeight * 0.28;
      this.pos = { x, y }; this.tpos = { x, y }; this.place(x, y, x, y);
      return;
    }
    const idle = now - this.lastInput > 4000;
    if (idle) {
      // Ambient drift when nobody touches the screen (slow Lissajous path)
      const s = now / 1000, w = window.innerWidth, h = window.innerHeight;
      this.target.x = w * (0.5 + 0.28 * Math.sin(s * 0.17));
      this.target.y = h * (0.38 + 0.22 * Math.sin(s * 0.23 + 1.3));
    }
    const k = idle ? 0.02 : 0.12;     // main light: quick follow
    const kt = idle ? 0.012 : 0.045;  // second, larger light: lags behind for depth
    this.pos.x += (this.target.x - this.pos.x) * k;
    this.pos.y += (this.target.y - this.pos.y) * k;
    this.tpos.x += (this.target.x - this.tpos.x) * kt;
    this.tpos.y += (this.target.y - this.tpos.y) * kt;
    this.place(this.pos.x, this.pos.y, this.tpos.x, this.tpos.y);
    const settled = Math.abs(this.target.x - this.tpos.x) + Math.abs(this.target.y - this.tpos.y) < 0.5;
    if (!settled || idle) { this.frame = requestAnimationFrame((t) => this.tick(t)); return; }
    // Settled after input: wake up again when the idle drift should start
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.kick(), Math.max(0, 4050 - (now - this.lastInput)));
  }
}
