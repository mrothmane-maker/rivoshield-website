/**
 * One clock for the whole site. Views subscribe with clock.add(fn); fn(nowMs, dtSeconds) runs once per frame.
 * Before the motion module loads it runs on a single requestAnimationFrame loop; once GSAP is
 * there, clock.adopt(gsap.ticker) moves every subscriber onto GSAP's ticker (Lenis + ScrollTrigger
 * run on the same one), so the page never has two frame loops.
 */
const subs = new Set();
let raf = 0, ticker = null, prev = 0;
const run = () => {
  const now = performance.now();
  const dt = prev ? Math.min(0.05, (now - prev) / 1000) : 1 / 60;
  prev = now;
  subs.forEach((fn) => fn(now, dt));
};
const loop = () => { raf = 0; run(); if (subs.size && !ticker) raf = requestAnimationFrame(loop); };
const start = () => {
  if (ticker) return;
  if (!raf && subs.size) { prev = 0; raf = requestAnimationFrame(loop); }
};
export const clock = {
  add(fn) { subs.add(fn); start(); },
  remove(fn) { subs.delete(fn); if (!subs.size) prev = 0; },
  has(fn) { return subs.has(fn); },
  adopt(gsapTicker) {
    if (ticker) return;
    ticker = gsapTicker;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    ticker.add(run);
  },
};
