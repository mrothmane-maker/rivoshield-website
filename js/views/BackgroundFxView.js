/**
 * Dark theme background, three layers:
 *  1. an animated black → grey gradient: two large grey "clouds" orbit slowly and get pushed
 *     by the swipe of the mouse / finger (spring physics), plus a light that follows the pointer;
 *  2. a 3D wireframe scene on a canvas (own tiny perspective projection, no library):
 *     a dune landscape with a track in the valley that rolls toward you, and a floating
 *     off-road wheel. The camera turns with the pointer (parallax), a swipe or a scroll
 *     pushes the landscape forward / sideways;
 *  3. a fine grain (CSS) so the gradient never bands.
 *
 * Performance: one requestAnimationFrame loop; terrain heights are computed once per row and
 * cached; lines are drawn in ~40 batched strokes; the canvas resolution is capped. Nothing runs
 * in the light theme or in a hidden tab. With "reduce motion" a single still frame is drawn.
 */
const TAU = Math.PI * 2;
const ROWS = 42, COLS = 58, DZ = 1.6, Z0 = 1.6, XS = 1.55;
const ZMAX = Z0 + (ROWS - 1) * DZ;
const LINE = '215,215,215';
const BLUE = '40,140,215';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;

/** Off-road wheel as a list of 3D polylines (local coordinates, axle along x). */
function wheelLines(spin, R) {
  const S = 28, w = R * 0.55, lines = [];
  const ring = (r, x, phase = 0) => {
    const pts = [];
    for (let k = 0; k <= S; k++) { const a = (k / S) * TAU + spin + phase; pts.push([x, Math.cos(a) * r, Math.sin(a) * r]); }
    return pts;
  };
  // sidewalls and tread edges
  lines.push({ pts: ring(R * 0.93, -w / 2) }, { pts: ring(R * 0.93, w / 2) });
  lines.push({ pts: ring(R, -w * 0.38) }, { pts: ring(R, w * 0.38) });
  // tread blocks: alternating lugs across the tyre
  for (let k = 0; k < S; k++) {
    const a = (k / S) * TAU + spin, a2 = ((k + 0.5) / S) * TAU + spin;
    const c = Math.cos(a), s = Math.sin(a), c2 = Math.cos(a2), s2 = Math.sin(a2);
    const off = k % 2 ? 0.12 : -0.12;
    lines.push({ pts: [[-w / 2, c * R * 0.93, s * R * 0.93], [-w * 0.38, c * R, s * R], [w * off, c2 * R * 1.03, s2 * R * 1.03], [w * 0.38, c * R, s * R], [w / 2, c * R * 0.93, s * R * 0.93]] });
  }
  // beadlock rim, hub and spokes (outer face)
  lines.push({ pts: ring(R * 0.64, w * 0.42), blue: true }, { pts: ring(R * 0.56, w * 0.36) }, { pts: ring(R * 0.17, w * 0.3), blue: true });
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + spin, b = a + 0.22;
    lines.push({ pts: [[w * 0.3, Math.cos(a) * R * 0.17, Math.sin(a) * R * 0.17], [w * 0.36, Math.cos(a + 0.12) * R * 0.56, Math.sin(a + 0.12) * R * 0.56], [w * 0.36, Math.cos(b + 0.12) * R * 0.56, Math.sin(b + 0.12) * R * 0.56], [w * 0.3, Math.cos(b) * R * 0.17, Math.sin(b) * R * 0.17]] });
  }
  // inner rim (back side) for depth
  lines.push({ pts: ring(R * 0.6, -w * 0.36) });
  return lines;
}

export class BackgroundFxView {
  constructor(prefs) {
    this.root = document.querySelector('[data-bg-fx]');
    if (!this.root) return;
    this.glow = this.root.querySelector('[data-bg-glow]');
    this.trail = this.root.querySelector('[data-bg-trail]');
    this.blobs = [...this.root.querySelectorAll('[data-bg-blob]')];
    this.canvas = this.root.querySelector('[data-bg-mesh]');
    this.ctx = this.canvas?.getContext('2d');
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const w = window.innerWidth, h = window.innerHeight;
    this.target = { x: w * 0.5, y: h * 0.28 };
    this.pos = { ...this.target };
    this.tpos = { ...this.target };
    this.ptr = { x: 0, y: 0 };          // pointer, -1..1, smoothed into this.look
    this.look = { x: 0, y: 0 };
    this.impulse = { x: 0, y: 0 };      // pointer movement accumulated since the last frame
    this.last = null;
    this.lastInput = 0;
    this.travel = 0; this.boost = 0;    // forward motion of the landscape
    this.side = 0; this.sideV = 0;      // sideways push (spring)
    this.spin = 0;
    this.blobState = this.blobs.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    this.rows = new Map();
    this.frame = 0; this.prev = 0;
    this.scrollY = window.scrollY;

    const onPoint = (x, y) => {
      if (this.last) { this.impulse.x += x - this.last.x; this.impulse.y += y - this.last.y; }
      this.last = { x, y };
      this.target.x = x; this.target.y = y;
      this.ptr.x = (x / window.innerWidth) * 2 - 1; this.ptr.y = (y / window.innerHeight) * 2 - 1;
      this.lastInput = performance.now();
      this.kick();
    };
    window.addEventListener('pointermove', (e) => onPoint(e.clientX, e.clientY), { passive: true });
    window.addEventListener('pointerdown', (e) => { this.last = null; onPoint(e.clientX, e.clientY); }, { passive: true });
    const onTouch = (e) => { const p = e.touches[0]; if (p) onPoint(p.clientX, p.clientY); };
    window.addEventListener('touchstart', (e) => { this.last = null; onTouch(e); }, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('scroll', () => {
      const y = window.scrollY, d = y - this.scrollY; this.scrollY = y;
      this.boost = Math.max(-14, Math.min(22, this.boost + d * 0.02));
      this.kick();
    }, { passive: true });
    window.addEventListener('resize', () => { this.resize(); this.kick(true); }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.kick(); });
    this.reduced.addEventListener?.('change', () => this.kick(true));
    prefs?.subscribe?.(() => this.kick(true));
    this.resize();
    this.place();
    this.kick(true);
  }

  get active() {
    return document.documentElement.dataset.theme !== 'light' && !document.hidden;
  }

  resize() {
    if (!this.canvas) return;
    const W = window.innerWidth, H = Math.max(window.innerHeight, document.documentElement.clientHeight);
    // Phones: ignore the small height changes of the address bar (no flicker while scrolling)
    if (this.W === W && this.H && Math.abs(this.H - H) < 140) return;
    this.W = W; this.H = H;
    this.dpr = Math.min(window.devicePixelRatio || 1, W < 760 ? 1.5 : 1.25);
    this.canvas.width = Math.round(W * this.dpr);
    this.canvas.height = Math.round(H * this.dpr);
    this.canvas.style.height = H + 'px';
  }

  kick(force) {
    if (!this.active) return;
    if (this.reduced.matches) { if (force || !this.frame) this.frame = requestAnimationFrame(() => { this.frame = 0; this.still(); }); return; }
    if (!this.frame) { this.prev = 0; this.frame = requestAnimationFrame((t) => this.tick(t)); }
  }

  /** Reduce motion: one still frame. */
  still() {
    this.pos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.28 };
    this.tpos = { ...this.pos };
    this.place();
    this.draw();
  }

  place() {
    const tf = (x, y) => `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    this.glow.style.transform = tf(this.pos.x, this.pos.y);
    this.trail.style.transform = tf(this.tpos.x, this.tpos.y);
  }

  tick(now) {
    this.frame = 0;
    if (!this.active || this.reduced.matches) return;
    const dt = this.prev ? Math.min(0.05, (now - this.prev) / 1000) : 1 / 60;
    this.prev = now;
    const W = window.innerWidth, H = window.innerHeight, s = now / 1000;

    // ---- pointer light (quick) + trail (slow); slow drift when nobody touches anything
    const idle = now - this.lastInput > 4000;
    if (idle) {
      this.target.x = W * (0.5 + 0.28 * Math.sin(s * 0.17));
      this.target.y = H * (0.38 + 0.22 * Math.sin(s * 0.23 + 1.3));
      this.ptr.x = Math.sin(s * 0.11) * 0.35; this.ptr.y = Math.sin(s * 0.09 + 1) * 0.25;
    }
    const f = 60 * dt;
    const k = 1 - Math.pow(1 - (idle ? 0.02 : 0.12), f), kt = 1 - Math.pow(1 - (idle ? 0.012 : 0.045), f);
    this.pos.x += (this.target.x - this.pos.x) * k; this.pos.y += (this.target.y - this.pos.y) * k;
    this.tpos.x += (this.target.x - this.tpos.x) * kt; this.tpos.y += (this.target.y - this.tpos.y) * kt;
    this.place();

    // ---- swipe → momentum
    const ix = this.impulse.x, iy = this.impulse.y;
    this.impulse.x = this.impulse.y = 0;
    const speed = Math.hypot(ix, iy);
    this.boost = Math.max(-14, Math.min(22, this.boost + speed * 0.012));
    this.boost *= Math.exp(-dt * 1.4);
    this.travel += (0.55 + this.boost) * dt;
    this.sideV += -ix * 0.02 - (this.side * 9 + this.sideV * 4) * dt;
    this.side += this.sideV * dt;
    this.spin += (0.55 + this.boost) * dt / 1.3;
    const lk = 1 - Math.pow(1 - 0.05, f);
    this.look.x += (this.ptr.x - this.look.x) * lk; this.look.y += (this.ptr.y - this.look.y) * lk;

    // ---- animated gradient: grey clouds orbit and are pushed by the swipe (springs)
    const orbits = [
      { cx: 0.22, cy: 0.18, rx: 0.16, ry: 0.12, sp: 0.07, ph: 0, push: 0.9 },
      { cx: 0.8, cy: 0.78, rx: 0.18, ry: 0.14, sp: 0.05, ph: 2.1, push: -0.7 },
    ];
    this.blobs.forEach((el, i) => {
      const o = orbits[i % 2], st = this.blobState[i];
      st.vx += ix * o.push * 3 - (st.x * 12 + st.vx * 7) * dt;
      st.vy += iy * o.push * 3 - (st.y * 12 + st.vy * 7) * dt;
      st.x += st.vx * dt; st.y += st.vy * dt;
      const x = W * (o.cx + o.rx * Math.sin(s * o.sp * TAU * 0.25 + o.ph)) + st.x;
      const y = H * (o.cy + o.ry * Math.cos(s * o.sp * TAU * 0.2 + o.ph)) + st.y;
      const sc = 1 + 0.08 * Math.sin(s * 0.3 + o.ph);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${sc.toFixed(3)})`;
    });

    this.draw();
    this.frame = requestAnimationFrame((t) => this.tick(t));
  }

  /** Heights of one terrain row (cached; the landscape scrolls through rows). */
  row(g) {
    let r = this.rows.get(g);
    if (r) return r;
    r = new Float32Array(COLS);
    for (let c = 0; c < COLS; c++) {
      const x = (c - (COLS - 1) / 2) * XS, z = g * DZ;
      const n = fbm(x * 0.065 + 40, z * 0.065);
      const ridge = 1 - Math.abs(noise(x * 0.03 + 7, z * 0.03) * 2 - 1);
      const side = smooth(2.5, 20, Math.abs(x));                     // flat track in the valley
      r[c] = (n * n * 0.9 + ridge * ridge * 0.6) * (0.35 + 9 * side) + noise(x * 0.5, z * 0.5) * 0.12;
    }
    this.rows.set(g, r);
    if (this.rows.size > ROWS * 3) { for (const key of this.rows.keys()) { if (key < g - ROWS * 2 || key > g + ROWS * 2) this.rows.delete(key); } }
    return r;
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx) return;
    const W = this.W, H = this.H, dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';

    const phone = W < 760;
    const fl = Math.max(W * 0.78, H * 0.72);
    const yaw = this.look.x * 0.16, pitch = 0.11 + this.look.y * 0.05;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const camX = this.look.x * 1.4 + this.side, camY = 2.3 - this.look.y * 0.35;
    const hy = H * (phone ? 0.36 : 0.4);
    const P = (x, y, z, out) => {
      x -= camX; y -= camY;
      const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
      const y2 = y * cp + z1 * sp, z2 = -y * sp + z1 * cp;   // camera tilted down
      if (z2 < 0.2) return false;
      out[0] = W / 2 + (x1 * fl) / z2; out[1] = hy - (y2 * fl) / z2;
      return true;
    };

    // ---- terrain: rows fixed to the camera, heights sampled from the moving landscape
    const t = this.travel / DZ, base = Math.floor(t), frac = t - base;
    const pts = new Float32Array(ROWS * COLS * 2), ok = new Uint8Array(ROWS * COLS), tmp = [0, 0];
    const zs = new Float32Array(ROWS);
    for (let i = 0; i < ROWS; i++) {
      const z = Z0 + (i - frac) * DZ, hr = this.row(base + i);
      zs[i] = z;
      const near = 0.35 + 0.65 * smooth(Z0, 14, z);
      for (let c = 0; c < COLS; c++) {
        const x = (c - (COLS - 1) / 2) * XS;
        const id = i * COLS + c;
        if (P(x, hr[c] * near, z, tmp)) { pts[id * 2] = tmp[0]; pts[id * 2 + 1] = tmp[1]; ok[id] = 1; }
      }
    }
    const amax = phone ? 0.12 : 0.15;
    for (let i = 0; i < ROWS - 1; i++) {
      const z = zs[i];
      const a = amax * smooth(Z0 - DZ * 0.5, Z0 + DZ * 2.5, z) * (1 - smooth(ZMAX * 0.5, ZMAX - DZ, z));
      if (a < 0.004) continue;
      ctx.strokeStyle = `rgba(${LINE},${a.toFixed(3)})`;
      ctx.beginPath();
      for (let c = 0; c < COLS; c++) {
        const id = i * COLS + c, nx = id + COLS;
        if (!ok[id]) continue;
        const x = pts[id * 2], y = pts[id * 2 + 1];
        if (c > 0 && ok[id - 1]) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        if (ok[nx]) { ctx.lineTo(pts[nx * 2], pts[nx * 2 + 1]); ctx.moveTo(x, y); }
      }
      ctx.stroke();
    }
    // horizon line
    ctx.strokeStyle = `rgba(${LINE},0.07)`;
    ctx.beginPath(); ctx.moveTo(0, hy + 0.5); ctx.lineTo(W, hy + 0.5); ctx.stroke();

    // ---- floating off-road wheel, turns with the pointer and rolls with the landscape
    const R = phone ? 0.8 : 1.12, zW = 9;
    const wx = camX + ((W * (phone ? 0.8 : 0.79) - W / 2) / fl) * zW;
    const wy = camY - ((H * (phone ? 0.46 : 0.4) - hy) / fl) * zW + Math.sin(this.travel * 0.4) * 0.12;
    const ry = 1.08 + this.look.x * 0.4, rx = 0.12 - this.look.y * 0.2;   // outer face toward the viewer, turned ~28°
    const cry = Math.cos(ry), sry = Math.sin(ry), crx = Math.cos(rx), srx = Math.sin(rx);
    const strokes = { grey: new Path2D(), blue: new Path2D() };
    for (const ln of wheelLines(this.spin, R)) {
      const path = ln.blue ? strokes.blue : strokes.grey;
      let first = true;
      for (const [lx, ly, lz] of ln.pts) {
        const x1 = lx * cry + lz * sry, z1 = -lx * sry + lz * cry;
        const y2 = ly * crx - z1 * srx, z2 = ly * srx + z1 * crx;
        if (!P(wx + x1, wy + y2, zW + z2, tmp)) { first = true; continue; }
        if (first) path.moveTo(tmp[0], tmp[1]); else path.lineTo(tmp[0], tmp[1]);
        first = false;
      }
    }
    ctx.strokeStyle = `rgba(${LINE},${phone ? 0.13 : 0.17})`;
    ctx.stroke(strokes.grey);
    ctx.strokeStyle = `rgba(${BLUE},${phone ? 0.3 : 0.38})`;
    ctx.stroke(strokes.blue);
  }
}
