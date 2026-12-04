import { CONFIG } from '../config.js';
import { qs, reducedMotion } from '../core/dom.js';
import { icon } from './templates/icons.js';

/**
 * Hero background: local video (CONFIG.heroVideo) or the YouTube clip, muted and looping.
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
    const start = () => (CONFIG.heroVideo ? this.local() : this.youtube());
    if (document.readyState === 'complete') setTimeout(start, 300); else window.addEventListener('load', () => setTimeout(start, 300), { once: true });
    this.pauseBtn?.addEventListener('click', () => this.toggle());
    // Parallax on the poster/video while scrolling the hero
    window.addEventListener('scroll', () => {
      const y = Math.min(window.scrollY, 900);
      this.media.style.transform = `translateY(${y * 0.25}px)`;
    }, { passive: true });
  }
  local() {
    const v = document.createElement('video');
    Object.assign(v, { muted: true, autoplay: true, loop: true, playsInline: true, poster: CONFIG.heroPoster });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    const small = CONFIG.heroVideoSmall && window.matchMedia('(max-width: 760px)').matches;
    v.src = small ? CONFIG.heroVideoSmall : CONFIG.heroVideo;
    v.addEventListener('playing', () => this.media.classList.add('is-playing'), { once: true });
    this.media.appendChild(v);
    this.video = v;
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
    this.pauseBtn.setAttribute('aria-label', this.playing ? 'Pause video' : 'Play video');
  }
}
