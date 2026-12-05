/**
 * Interactive background, light and dark theme, three layers:
 *  1. an animated gradient: a grey and a blue "cloud" orbit slowly and get pushed by the swipe
 *     of the mouse / finger (spring physics), plus a light that follows the pointer;
 *  2. a 3D wireframe scene on a canvas (own tiny perspective projection, no library):
 *     a mountain range (faint green summits) and a winding road along the valley: asphalt, blue edges,
 *     shoulder lines and a dashed centre line that rolls toward you; the camera follows its curves, and floating RIVOSHIELD
 *     objects (off-road wheel, luggage rack, hex bolt + nut, laser-cut plate). The camera and the
 *     objects turn with the pointer (parallax); a swipe or a scroll pushes the landscape;
 *  3. a fine grain (CSS) so the gradient never bands.
 *
 * Performance: one requestAnimationFrame loop; terrain heights are computed once per row and
 * cached; lines are drawn in batched strokes; the canvas resolution is capped. Nothing runs in a
 * hidden tab. With "reduce motion" a single still frame is drawn.
 */
const TAU = Math.PI * 2;
const ROWS = 42, COLS = 58, DZ = 1.6, Z0 = 1.6, XS = 1.55;
const ZMAX = Z0 + (ROWS - 1) * DZ;
const BLUE = '0,112,187';          // RIVOSHIELD blue #0070BB
const PALETTE = {
  dark: { line: '215,215,215', a: 1, blue: 1.15, green: '74,214,120', ga: 1.25, asphalt: '6,7,9', asA: 0.55, dash: '240,240,240' },
  light: { line: '52,44,38', a: 0.9, blue: 0.95, green: '22,140,70', ga: 1.1, asphalt: '120,112,104', asA: 0.16, dash: '255,255,255' },
};
const RW = 2.3;                   // road half width (two lanes)
/** Road centre (world x) at a world row: long, gentle curves through the valley. */
const roadX = (g) => 2.4 * Math.sin(g * DZ * 0.03) + 1.6 * Math.sin(g * DZ * 0.012 + 1.3);
const PEAK = 4.3;                 // height above which the wireframe turns green (summits)

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** Ridged noise: sharp crests like a mountain chain. */
const ridged = (x, y) => {
  let sum = 0, amp = 0.6, f = 1, w = 1;
  for (let o = 0; o < 4; o++) {
    let n = 1 - Math.abs(noise(x * f, y * f) * 2 - 1);
    n = n * n * w; w = Math.min(1, n * 1.6);
    sum += n * amp; amp *= 0.5; f *= 2.05;
  }
  return sum;
};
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


/** Luggage rack: tube frame, top cross bars and perforated side panels (centred on the origin). */
function rackLines() {
  const L = 1.25, D = 0.7, B = -0.45, T = 0.45, out = [];
  const loop = (y, blue) => out.push({ pts: [[-L, y, -D], [L, y, -D], [L, y, D], [-L, y, D], [-L, y, -D]], blue });
  loop(B); loop(T, true);
  for (const x of [-L, 0, L]) for (const z of [-D, D]) out.push({ pts: [[x, B, z], [x, T, z]] });
  for (const x of [-L, -L / 3, L / 3, L]) out.push({ pts: [[x, T, -D], [x, T, D]] });
  // cab-side hoop, a bit taller (light bar mount)
  out.push({ pts: [[L, T, -D], [L + 0.12, T + 0.22, -D * 0.9], [L + 0.12, T + 0.22, D * 0.9], [L, T, D]], blue: true });
  for (const z of [-D, D]) {
    out.push({ pts: [[-L, -0.22, z], [L, -0.22, z], [L, 0.18, z], [-L, 0.18, z], [-L, -0.22, z]] });
    for (let x = -L + 0.18; x < L; x += 0.18) out.push({ pts: [[x, -0.22, z], [x, 0.18, z]] });
    out.push({ pts: [[-L, -0.02, z], [L, -0.02, z]] });
  }
  return out;
}

const ring = (r, y, n = 20, phase = 0) => {
  const pts = [];
  for (let k = 0; k <= n; k++) { const a = (k / n) * TAU + phase; pts.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  return pts;
};
/** Hex bolt with washer, threaded shank (helix) and nut. */
function boltLines() {
  const out = [], hex = (y) => ring(0.42, y, 6, Math.PI / 6);
  const prism = (y1, y2) => {
    out.push({ pts: hex(y1) }, { pts: hex(y2) });
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + Math.PI / 6; out.push({ pts: [[Math.cos(a) * 0.42, y1, Math.sin(a) * 0.42], [Math.cos(a) * 0.42, y2, Math.sin(a) * 0.42]] }); }
  };
  prism(0.95, 0.68);
  out.push({ pts: ring(0.55, 0.66, 24) }, { pts: ring(0.55, 0.62, 24) });
  out.push({ pts: ring(0.22, 0.62, 16) }, { pts: ring(0.22, -1.05, 16) });
  for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU; out.push({ pts: [[Math.cos(a) * 0.22, 0.62, Math.sin(a) * 0.22], [Math.cos(a) * 0.22, -1.05, Math.sin(a) * 0.22]] }); }
  const helix = [];
  for (let k = 0; k <= 7 * 20; k++) { const a = (k / 20) * TAU, y = 0.4 - (k / (7 * 20)) * 1.42; helix.push([Math.cos(a) * 0.25, y, Math.sin(a) * 0.25]); }
  out.push({ pts: helix, blue: true });
  prism(-0.3, -0.56);
  out.push({ pts: ring(0.26, -0.3, 16), blue: true });
  return out;
}

/** Laser-cut steel plate: chamfered outline, thickness, four bolt holes and a slot. */
function plateLines() {
  const w = 0.95, h = 0.6, c = 0.18, t = 0.045, out = [];
  const outline = [[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c], [-w + c, -h]];
  for (const z of [-t, t]) out.push({ pts: outline.map(([x, y]) => [x, y, z]) });
  for (const [x, y] of outline.slice(0, 8)) out.push({ pts: [[x, y, -t], [x, y, t]] });
  for (const [x, y] of [[-0.72, -0.37], [0.72, -0.37], [-0.72, 0.37], [0.72, 0.37]]) {
    const pts = [];
    for (let k = 0; k <= 14; k++) { const a = (k / 14) * TAU; pts.push([x + Math.cos(a) * 0.08, y + Math.sin(a) * 0.08, -t]); }
    out.push({ pts, blue: true });
  }
  const slot = [];
  for (let k = 0; k <= 12; k++) { const a = -Math.PI / 2 + (k / 12) * Math.PI; slot.push([0.38 + Math.cos(a) * 0.1, Math.sin(a) * 0.1, -t]); }
  for (let k = 0; k <= 12; k++) { const a = Math.PI / 2 + (k / 12) * Math.PI; slot.push([-0.38 + Math.cos(a) * 0.1, Math.sin(a) * 0.1, -t]); }
  slot.push(slot[0]);
  out.push({ pts: slot });
  // bend line (folded flange)
  out.push({ pts: [[-w + c, h - 0.16, -t], [w - c, h - 0.16, -t]] });
  return out;
}
const RACK = rackLines(), BOLT = boltLines(), PLATE = plateLines();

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
    return !document.hidden;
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
    this.pal = PALETTE[document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'];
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
    this.time = s;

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
      const x = (c - (COLS - 1) / 2) * XS, z = g * DZ, d = Math.abs(x - roadX(g));
      const m = ridged(x * 0.045 + 40, z * 0.045);                   // mountain chains
      const mass = 0.55 + 0.45 * fbm(x * 0.02 + 9, z * 0.02);          // big massifs and passes
      const side = smooth(RW + 0.8, 16, d);                          // flat valley floor along the road
      r[c] = Math.pow(m, 1.7) * mass * 8 * side + side * 0.6 + noise(x * 0.5, z * 0.5) * 0.12 * smooth(RW, RW + 1.5, d);
    }
    this.rows.set(g, r);
    if (this.rows.size > ROWS * 3) { for (const key of this.rows.keys()) { if (key < g - ROWS * 2 || key > g + ROWS * 2) this.rows.delete(key); } }
    return r;
  }

  /**
   * The road, sampled 3x finer than the terrain rows so the curves stay smooth:
   * asphalt surface, blue edge lines, faint shoulders, dashed centre line (dashes are fixed to the
   * road, so they roll toward you as the landscape moves).
   */
  drawRoad(P, zs, base, frac, amax, pal, phone) {
    const ctx = this.ctx, SUB = 3, N = (ROWS - 1) * SUB;
    const L = [], R = [], SL = [], SR = [], C = [], alpha = [], dashOn = [];
    const tmp = [0, 0], ok = (arr, x, y, z) => { if (!P(x, y, z, tmp)) { arr.push(null); return; } arr.push([tmp[0], tmp[1]]); };
    for (let k = 0; k <= N; k++) {
      const gi = k / SUB;                                  // fractional row index
      const g = base + gi, z = Z0 + (gi - frac) * DZ, cx = roadX(g);
      const y = 0.02;
      ok(L, cx - RW, y, z); ok(R, cx + RW, y, z);
      ok(SL, cx - RW - 0.55, y, z); ok(SR, cx + RW + 0.55, y, z);
      ok(C, cx, y + 0.01, z);
      alpha.push(amax * smooth(Z0 - DZ * 0.5, Z0 + DZ * 2.5, z) * (1 - smooth(ZMAX * 0.45, ZMAX - DZ, z)));
      dashOn.push(Math.floor(g * 1.5) % 2 === 0);          // ~1 m dash, ~1 m gap
    }
    // asphalt: one filled band per slice, darker near you
    for (let k = 0; k < N; k++) {
      if (!L[k] || !R[k] || !L[k + 1] || !R[k + 1] || alpha[k] < 0.004) continue;
      ctx.fillStyle = `rgba(${pal.asphalt},${(pal.asA * Math.min(1, alpha[k] / amax)).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(L[k][0], L[k][1]); ctx.lineTo(R[k][0], R[k][1]); ctx.lineTo(R[k + 1][0], R[k + 1][1]); ctx.lineTo(L[k + 1][0], L[k + 1][1]); ctx.closePath(); ctx.fill();
    }
    const strokeLine = (pts, color, mul, cap, width = 1, filter = null) => {
      for (let k = 0; k < N; k++) {
        if (!pts[k] || !pts[k + 1] || (filter && !filter(k))) continue;
        const a = Math.min(cap, alpha[k] * mul);
        if (a < 0.004) continue;
        ctx.strokeStyle = `rgba(${color},${a.toFixed(3)})`; ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(pts[k][0], pts[k][1]); ctx.lineTo(pts[k + 1][0], pts[k + 1][1]); ctx.stroke();
      }
    };
    strokeLine(SL, pal.line, 1.1, 0.16); strokeLine(SR, pal.line, 1.1, 0.16);
    const edge = phone ? 0.4 : 0.55;
    strokeLine(L, BLUE, 3.6 * pal.blue, edge, 1.5); strokeLine(R, BLUE, 3.6 * pal.blue, edge, 1.5);
    strokeLine(C, pal.dash, 3.2 * pal.a, phone ? 0.38 : 0.5, 1.5, (k) => dashOn[k]);
    ctx.lineWidth = 1;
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
    const tRow = this.travel / DZ;
    const camX = (roadX(tRow + 1) * 0.4 + roadX(tRow + 5) * 0.6) + this.look.x * 1.4 + this.side, camY = 2.3 - this.look.y * 0.35;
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
    const pts = new Float32Array(ROWS * COLS * 2), ok = new Uint8Array(ROWS * COLS), hs = new Float32Array(ROWS * COLS), tmp = [0, 0];
    const zs = new Float32Array(ROWS), onRoad = new Uint8Array(ROWS * COLS);
    for (let i = 0; i < ROWS; i++) {
      const z = Z0 + (i - frac) * DZ, hr = this.row(base + i), rx = roadX(base + i);
      zs[i] = z;
      for (let c = 0; c < COLS; c++) onRoad[i * COLS + c] = Math.abs((c - (COLS - 1) / 2) * XS - rx) < RW + 0.4 ? 1 : 0;
      const near = 0.26 + 0.74 * smooth(Z0, 30, z);         // low ground near you, peaks rise in the distance
      for (let c = 0; c < COLS; c++) {
        const x = (c - (COLS - 1) / 2) * XS;
        const id = i * COLS + c;
        hs[id] = hr[c] * near;
        if (P(x, hr[c] * near, z, tmp)) { pts[id * 2] = tmp[0]; pts[id * 2 + 1] = tmp[1]; ok[id] = 1; }
      }
    }
    const pal = this.pal || PALETTE.dark, LINE = pal.line;
    const amax = (phone ? 0.12 : 0.15) * pal.a;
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
        // the grid stops at the road: the asphalt stays clean
        if (c > 0 && ok[id - 1] && !(onRoad[id] && onRoad[id - 1])) { ctx.moveTo(pts[(id - 1) * 2], pts[(id - 1) * 2 + 1]); ctx.lineTo(x, y); }
        if (ok[nx] && !(onRoad[id] && onRoad[nx])) { ctx.moveTo(x, y); ctx.lineTo(pts[nx * 2], pts[nx * 2 + 1]); }
      }
      ctx.stroke();
      // green: the summits (every segment whose both ends are above PEAK), brighter near the top
      ctx.strokeStyle = `rgba(${pal.green},${Math.min(0.3, a * 1.6 * pal.ga).toFixed(3)})`;
      ctx.beginPath();
      for (let c = 0; c < COLS; c++) {
        const id = i * COLS + c, nx = id + COLS;
        if (!ok[id] || hs[id] < PEAK) continue;
        if (c > 0 && ok[id - 1] && hs[id - 1] >= PEAK) { ctx.moveTo(pts[(id - 1) * 2], pts[(id - 1) * 2 + 1]); ctx.lineTo(pts[id * 2], pts[id * 2 + 1]); }
        if (ok[nx] && hs[nx] >= PEAK) { ctx.moveTo(pts[id * 2], pts[id * 2 + 1]); ctx.lineTo(pts[nx * 2], pts[nx * 2 + 1]); }
      }
      ctx.stroke();
      // blue: every 7th contour line rolls toward you (stops at the road)
      if ((base + i) % 7 === 0) {
        ctx.strokeStyle = `rgba(${BLUE},${Math.min(phone ? 0.2 : 0.3, a * (phone ? 1.2 : 1.8) * pal.blue).toFixed(3)})`;
        ctx.beginPath();
        for (let c = 1; c < COLS; c++) {
          const id = i * COLS + c;
          if (ok[id] && ok[id - 1] && !(onRoad[id] || onRoad[id - 1])) { ctx.moveTo(pts[(id - 1) * 2], pts[(id - 1) * 2 + 1]); ctx.lineTo(pts[id * 2], pts[id * 2 + 1]); }
        }
        ctx.stroke();
      }
    }
    this.drawRoad(P, zs, base, frac, amax, pal, phone);
    // horizon line
    ctx.strokeStyle = `rgba(${LINE},${(0.07 * pal.a).toFixed(3)})`;
    ctx.beginPath(); ctx.moveTo(0, hy + 0.5); ctx.lineTo(W, hy + 0.5); ctx.stroke();

    // ---- floating RIVOSHIELD objects: each one turns with the pointer (parallax) and on its own
    const s = this.time || 0, lx = this.look.x, ly = this.look.y;
    const place = (fx, fy, z) => [camX + ((W * fx - W / 2) / fl) * z, camY - ((H * fy - hy) / fl) * z];
    const objects = [
      // off-road wheel, rolls with the landscape
      { lines: wheelLines(this.spin, 1), at: phone ? [0.8, 0.46] : [0.79, 0.4], z: 9, k: phone ? 0.8 : 1.12,
        ry: 1.08 + lx * 0.4, rx: 0.12 - ly * 0.2, rz: 0, bob: 0.4, alpha: phone ? 0.12 : 0.17 },
      // luggage rack
      { lines: RACK, at: phone ? [0.24, 0.86] : [0.12, 0.8], z: 10, k: phone ? 0.6 : 1,
        ry: 0.6 + s * 0.12 + lx * 0.5, rx: 0.32 + ly * 0.15, rz: 0, bob: 0.3, alpha: 0.15 },
      // hex bolt + nut
      { lines: BOLT, at: phone ? [0.9, 0.9] : [0.94, 0.8], z: 9, k: phone ? 0.5 : 0.8,
        ry: s * 0.5, rx: 0.25 + ly * 0.2, rz: 0.35 + lx * 0.3, bob: 0.5, alpha: 0.16 },
    ];
    if (!phone) objects.push(
      // laser-cut plate with bolt holes
      { lines: PLATE, at: [0.58, 0.2], z: 11, k: 0.8,
        ry: 0.5 * Math.sin(s * 0.25) + lx * 0.6, rx: 0.25 + ly * 0.3 + 0.2 * Math.sin(s * 0.17), rz: 0.1, bob: 0.35, alpha: 0.15 });
    for (const o of objects) {
      const [ox, oy0] = place(o.at[0], o.at[1], o.z);
      const oy = oy0 + Math.sin(s * o.bob + o.z) * 0.12;
      const cyy = Math.cos(o.ry), syy = Math.sin(o.ry), cxx = Math.cos(o.rx), sxx = Math.sin(o.rx), czz = Math.cos(o.rz), szz = Math.sin(o.rz);
      const path = new Path2D(), bpath = new Path2D();
      for (const ln of o.lines) {
        const target = ln.blue ? bpath : path;
        let first = true;
        for (const [px, py, pz] of ln.pts) {
          const x0 = (px * czz - py * szz) * o.k, y0 = (px * szz + py * czz) * o.k, z0 = pz * o.k;
          const x1 = x0 * cyy + z0 * syy, z1 = -x0 * syy + z0 * cyy;
          const y2 = y0 * cxx - z1 * sxx, z2 = y0 * sxx + z1 * cxx;
          if (!P(ox + x1, oy + y2, o.z + z2, tmp)) { first = true; continue; }
          if (first) target.moveTo(tmp[0], tmp[1]); else target.lineTo(tmp[0], tmp[1]);
          first = false;
        }
      }
      ctx.strokeStyle = `rgba(${LINE},${(o.alpha * (phone ? 0.8 : 1) * pal.a).toFixed(3)})`;
      ctx.stroke(path);
      ctx.strokeStyle = `rgba(${BLUE},${((phone ? 0.26 : 0.45) * pal.blue).toFixed(3)})`;
      ctx.stroke(bpath);
    }
  }
}
