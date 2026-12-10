/**
 * Motion module, loaded on demand by RevealView (dynamic import, so a failure here never breaks
 * the page). One clock: GSAP's ticker drives Lenis, ScrollTrigger and every other frame job
 * (core/clock.js). ScrollTrigger is the only scroll listener.
 *
 * Motion verb: "cut, then settle". A laser line traces a plate's chamfered outline, the plate
 * settles in, then its fastener dots snap on.
 */
import { gsap, ScrollTrigger, Lenis } from '../vendor/motion-libs.js';
import { clock } from '../core/clock.js';
import { qs, qsa } from '../core/dom.js';
import { CUT_TARGETS } from '../views/CutView.js';

const EASE_CUT = 'power3.inOut';
const EASE_SETTLE = 'expo.out';

export function start(app) {
  const html = document.documentElement;
  html.classList.add('motion-alive');
  gsap.ticker.lagSmoothing(0);
  clock.adopt(gsap.ticker);

  // Smooth wheel scrolling on desktop only (touch keeps native scrolling)
  let lenis = null;
  if (matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ autoRaf: false, anchors: { offset: -80 }, lerp: 0.14, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    // dialogs, drawers and menus lock the page: stop Lenis while one is open
    new MutationObserver(() => (document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start()))
      .observe(document.body, { attributes: true, attributeFilter: ['style'] });
    app.lenis = lenis;
  }

  const trace = (el, { dur = 0.9, keep = false, delay = 0 } = {}) => {
    const path = el.querySelector(':scope > .cut-frame > path');
    if (!path) return null;
    const len = parseFloat(path.style.getPropertyValue('--len')) || 1000;
    gsap.killTweensOf(path);
    const tl = gsap.timeline({ delay });
    tl.fromTo(path, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len, opacity: 1 },
      { strokeDashoffset: 0, duration: dur, ease: EASE_CUT });
    if (!keep) tl.to(path, { opacity: 0, duration: 0.5, ease: 'power1.out' }, '+=0.15');
    return tl;
  };

  const fold = () => window.innerHeight * 0.94;
  const hero = qs('[data-hero]');

  /** Reveal + cut for everything below the fold; plates already on screen just get the trace. */
  const observe = (root = document) => {
    app.cuts?.observe(root);
    const plates = new Set(qsa(CUT_TARGETS, root).filter((el) => !el.closest('[data-hero]')));
    if (root !== document && root.matches?.(CUT_TARGETS)) plates.add(root);
    const items = new Set([...qsa('[data-reveal]', root), ...plates]);
    let onScreen = 0;
    items.forEach((el) => {
      if (el.dataset.motion) return;
      el.dataset.motion = '1';
      const plate = plates.has(el) && el.querySelector(':scope > .cut-frame');
      const below = el.getBoundingClientRect().top > fold();
      if (plate && matchMedia('(hover: hover)').matches) {
        el.addEventListener('pointerenter', () => { if (!gsap.isTweening(el.querySelector(':scope > .cut-frame > path'))) trace(el, { dur: 0.55 }); });
      }
      if (!below) {
        if (plate) trace(el, { delay: 0.15 + Math.min(onScreen++, 6) * 0.06 });
        return;
      }
      const clipped = plate || el.matches('.rs-card, .rs-chamfer, .vehicle-card') || getComputedStyle(el).clipPath !== 'none';
      el.classList.add('rs-pending', clipped ? 'rs-rise' : 'rs-wipe');
      ScrollTrigger.create({
        trigger: el, start: 'top 92%', once: true,
        onEnter: () => {
          el.classList.add('rs-in');
          el.classList.remove('rs-pending');
          if (plate) trace(el, { delay: 0.05 });
          qsa('[data-count]', el).forEach(countUp);
        },
      });
    });
  };

  const countUp = (n) => {
    const target = parseFloat(n.dataset.count);
    const decimals = (n.dataset.count.split('.')[1] || '').length;
    const o = { v: 0 };
    gsap.to(o, { v: target, duration: 1.2, ease: EASE_SETTLE, onUpdate: () => { n.textContent = o.v.toFixed(decimals); } });
  };

  // ---- Hero: the plate around the headline is cut first, then the fasteners snap on
  if (hero) {
    const plate = qs('[data-cut="hero"]', hero);
    if (plate) {
      plate.classList.add('is-cutting');
      const tl = trace(plate, { dur: 1.3, keep: true, delay: 0.25 });
      tl?.add(() => { plate.classList.remove('is-cutting'); plate.classList.add('is-fastened'); });
    }
    const media = qs('[data-hero-media]', hero);
    if (media) gsap.to(media, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  }

  // ---- Signature: du plan à la tôle (one driver: scroll progress through the five steps)
  qsa('[data-cutline]').forEach((root) => {
    const cut = qs('.cutline__cut', root), head = qs('.cutline__head', root), pct = qs('[data-cutline-pct]', root);
    const steps = qsa('[data-step]', root), holes = qs('.cutline__holes', root), guide = qs('.cutline__guide', root);
    const outline = guide;
    const total = outline.getTotalLength();
    root.classList.add('is-driven');
    const render = (p) => {
      cut.style.strokeDashoffset = String(1 - p);
      const pt = outline.getPointAtLength(total * Math.min(p, 0.9999));
      head.setAttribute('cx', pt.x.toFixed(1)); head.setAttribute('cy', pt.y.toFixed(1));
      head.style.opacity = p > 0.001 && p < 0.999 ? '1' : '0';
      holes.style.opacity = String(gsap.utils.clamp(0, 1, (p - 0.3) / 0.15));
      pct.textContent = Math.round(p * 100);
      steps.forEach((s, i) => s.classList.toggle('is-active', p >= i / steps.length - 0.001));
    };
    // a cut cannot be undone: the plate keeps the furthest progress reached
    let best = 0;
    render(0);
    ScrollTrigger.create({
      trigger: qs('.process', root), start: 'top 75%', end: 'bottom 55%', scrub: 0.6, invalidateOnRefresh: true,
      onUpdate: (self) => { if (self.progress > best) { best = self.progress; render(best); } },
    });
  });


  // ---- Guide: one bronze line follows the page and stops at each section's action ("le tracé").
  // The action it reaches lights up once. Desktop draws the rail; every device gets the lit stops.
  const stops = qsa('[data-guide-stop]');
  if (stops.length) {
    const reach = (el) => el.classList.add('is-reached');
    let rail = null, fill = null, ticks = [];
    if (matchMedia('(min-width: 1100px)').matches) {
      rail = document.createElement('div');
      rail.className = 'guide-rail';
      rail.setAttribute('aria-hidden', 'true');
      rail.innerHTML = '<span class="guide-rail__fill"></span>' + stops.map(() => '<span class="guide-rail__tick"></span>').join('');
      document.body.append(rail);
      fill = rail.firstElementChild;
      ticks = [...rail.querySelectorAll('.guide-rail__tick')];
      const place = () => {
        const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        stops.forEach((el, i) => {
          const y = el.getBoundingClientRect().top + scrollY - innerHeight * 0.7;
          ticks[i].style.top = `${gsap.utils.clamp(0, 100, (y / max) * 100)}%`;
        });
      };
      place();
      ScrollTrigger.addEventListener('refresh', place);
      // the line never goes back past a stop it has reached
      let best = 0;
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => { if (self.progress > best) { best = self.progress; fill.style.transform = `scaleY(${best.toFixed(4)})`; } } });
    }
    stops.forEach((el, i) => ScrollTrigger.create({
      trigger: el, start: 'top 70%', once: true,
      onEnter: () => { reach(el); ticks[i]?.classList.add('is-reached'); },
    }));
  }

  observe(document);
  // fonts and late images change heights: measure again once everything is in
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });

  return { observe, lenis, trace };
}
