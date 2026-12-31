import { CONFIG } from '../config.js';
import { qs, reducedMotion } from '../core/dom.js';
import { icon } from './templates/icons.js';

/**
 * Hero background: local clips (CONFIG.heroClips) played in a new random order on every visit,
 * crossfading between two <video> layers; or the YouTube clip, muted and looping.
 * Loaded after the page so the first paint stays fast; skipped on data-saver / reduced motion.
 */
export class HeroView {
  constructor(root) {
    this.root = root;
    this.media = qs('[data-hero-media]', root);
    this.pauseBtn = qs('[data-hero-pause]', root);
    this.playing = true;
    if (!this.media) return;
    const saveData = navigator.connection?.saveData;
    if (reducedMotion() || saveData) { this.pauseBtn?.remove(); return; }
    const start = () => (CONFIG.heroClips ? this.local() : this.youtube());
    // Phones: the photo stays until the first touch, scroll or key. A full-screen clip would
    // otherwise become the page's largest paint seconds after the text, and it saves data.
    const phone = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
    const later = () => setTimeout(start, 300);
    if (phone) {
      const evs = ['pointerdown', 'touchstart', 'scroll', 'keydown', 'wheel'];
      const once = () => { evs.forEach((e) => window.removeEventListener(e, once, true)); start(); };
      evs.forEach((e) => window.addEventListener(e, once, { capture: true, passive: true }));
    } else if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
    this.pauseBtn?.addEventListener('click', () => this.toggle());
    // parallax while scrolling the hero lives in the motion module (ScrollTrigger)
  }
  local() {
    const n = CONFIG.heroClips;
    const sfx = window.matchMedia('(max-width: 760px)').matches ? '-sm' : '';
    const url = (i) => `/assets/video/clips/${String(i + 1).padStart(2, '0')}${sfx}.mp4`;
    // Fisher-Yates shuffle: other clips, in another order, on every visit.
    const shuffle = () => {
      const a = [...Array(n).keys()];
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    };
    const PER_VISIT = 5; // clips downloaded per visit; then they loop from the browser's cache
    this.queue = shuffle();
    // the cover photo (picked in the page, before it appears) is the first frame of this clip: start with it
    const first0 = window.__rsHeroFirst;
    if (Number.isInteger(first0) && first0 < n) this.queue = [first0, ...this.queue.filter((x) => x !== first0)];
    const picked = this.queue.slice(0, PER_VISIT);
    this.queue = [...picked];
    this.next = () => { if (!this.queue.length) this.queue = [...picked]; return this.queue.shift(); };
    const make = () => {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, playsInline: true, preload: 'none' });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      this.media.appendChild(v);
      return v;
    };
    this.layers = [make(), make()];
    this.front = 0;
    const load = (v) => { const i = this.next(); v.dataset.clip = i; v.src = url(i); v.load(); };
    const swap = () => {
      if (this.swapping) return;
      this.swapping = true;
      const cur = this.layers[this.front], nxt = this.layers[1 - this.front];
      const go = () => {
        nxt.play().catch(() => {});
        nxt.classList.add('is-front'); cur.classList.remove('is-front');
        this.front = 1 - this.front; this.video = nxt; this.current = +nxt.dataset.clip;
        setTimeout(() => { cur.pause(); this.waiting = cur; this.swapping = false; }, 1100);
      };
      if (nxt.readyState >= 3) go(); else nxt.addEventListener('canplay', go, { once: true });
    };
    // The next clip is fetched once the current one is fully downloaded (never two at a time), or
    // 3 s before its end on a slow line.
    const fetchNext = (v) => {
      if (!this.waiting || v !== this.video || !v.duration) return;
      const b = v.buffered, got = b.length ? b.end(b.length - 1) : 0;
      if (got < v.duration - 0.3 && v.currentTime < v.duration - 3) return;
      const w = this.waiting; this.waiting = null;
      w.preload = 'auto'; load(w);
    };
    this.layers.forEach((v) => {
      v.addEventListener('timeupdate', () => fetchNext(v));
      // start the crossfade ~0.8 s before the end of the clip
      v.addEventListener('timeupdate', () => { if (v === this.video && this.playing && v.duration && v.currentTime > v.duration - 0.8) swap(); });
      v.addEventListener('ended', () => { if (v === this.video) swap(); });
    });
    const first = this.layers[0];
    first.preload = 'auto';
    load(first);
    this.waiting = this.layers[1];
    first.classList.add('is-front');
    this.video = first; this.current = +first.dataset.clip;
    first.poster = qs('[data-hero-poster]', this.root)?.currentSrc || CONFIG.heroPoster;
    first.addEventListener('playing', () => this.media.classList.add('is-playing'), { once: true });
    first.play().catch(() => {});
    // off screen the clip stops (no decoding nobody sees); it resumes when the hero comes back
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => {
      if (!this.video || !this.playing) return;
      if (e.isIntersecting) this.video.play().catch(() => {}); else this.video.pause();
    }).observe(this.root);
  }
  youtube() {
    const id = CONFIG.youtubeId;
    if (!id) return;
    const params = new URLSearchParams({ autoplay: 1, mute: 1, loop: 1, playlist: id, controls: 0, modestbranding: 1, playsinline: 1, rel: 0, iv_load_policy: 3, disablekb: 1, enablejsapi: 1, start: CONFIG.youtubeStart || 0 });
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?${params}`;
    f.title = 'RIVOSHIELD';
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.tabIndex = -1;
    f.setAttribute('aria-hidden', 'true');
    // Reveal the video only once YouTube reports "playing" (state 1); if the clip cannot be
    // embedded, the poster image simply stays.
    const onMsg = (e) => {
      if (!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname)) return;
      let data; try { data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      const state = data?.info?.playerState ?? (data?.event === 'onStateChange' ? data.info : undefined);
      if (state === 1) { this.media.classList.add('is-playing'); window.removeEventListener('message', onMsg); }
    };
    window.addEventListener('message', onMsg);
    f.addEventListener('load', () => {
      f.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'rs-hero', channel: 'widget' }), '*');
      f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'], id: 'rs-hero', channel: 'widget' }), '*');
    }, { once: true });
    this.media.appendChild(f);
    this.iframe = f;
  }
  toggle() {
    this.playing = !this.playing;
    if (this.video) this.playing ? this.video.play() : this.video.pause();
    if (this.iframe) this.iframe.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: this.playing ? 'playVideo' : 'pauseVideo', args: [] }), '*');
    this.pauseBtn.innerHTML = icon(this.playing ? 'pause' : 'play');
    this.pauseBtn.setAttribute('aria-label', this.playing ? this.pauseBtn.dataset.labelPause : this.pauseBtn.dataset.labelPlay);
  }
}
