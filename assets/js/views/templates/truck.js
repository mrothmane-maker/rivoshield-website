/**
 * Truck view: draws a side-profile double-cab pickup as an SVG string,
 * with RIVOSHIELD parts on it. Pure function: used by the browser views
 * and by tools/build.mjs to pre-render pages.
 *
 * renderTruck({ vehicle, paint, parts: ['rack','canopy',...], highlight, ghost, uid, label })
 */
import { PAINTS, vehicleName } from '../../data/vehicles.js';

const STEEL = '#26231f';
const STEEL_2 = '#3a3530';
const BROWN = '#b08c55'; // bronze detail (recovery points, straps, boards)

const n = (v) => Math.round(v * 10) / 10;

/** Darken / lighten a hex colour by amount (-1..1). */
function shade(hex, amt) {
  const h = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const out = c.map((v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))));
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function truckGeometry(shape = {}) {
  const g = {
    groundY: 240, rearX: 172, frontX: 484,
    wr: 38, bedRear: 40, bedTop: 128, cabBack: 268,
    roofY: 62, wsX: 470, hoodY: 124, noseX: 592, nose: 'round',
    ...shape,
  };
  // Off-road proportions: shorter overhangs, slightly shorter wheelbase and bed, bigger tyres.
  const cx = 330, k = 0.95;
  const rearOH = (g.rearX - g.bedRear) * 0.78, frontOH = (g.noseX - g.frontX) * 0.8;
  for (const key of ['rearX', 'frontX', 'cabBack', 'wsX']) g[key] = Math.round(cx + (g[key] - cx) * k);
  g.bedRear = Math.round(g.rearX - rearOH);
  g.noseX = Math.round(g.frontX + frontOH);
  g.wr = Math.min(g.wr + 6, 46);   // off-road tyres: taller sidewall than stock (capped on full-size trucks)
  g.axleY = g.groundY - g.wr;
  g.bottom = g.axleY - 6;          // sill line (lifted stance)
  g.arch = g.wr + 7;               // wheel arch radius
  // The arch must stay well below the bed rail / shoulder line: on big-wheel trucks lift the body.
  const lift = Math.max(0, (g.bedTop + 16) - (g.bottom - g.arch));
  if (lift) { g.bedTop -= lift; g.roofY -= lift; g.hoodY -= lift; }
  g.beltY = g.bedTop - 4;          // window bottom / shoulder line
  g.cabMid = Math.round((g.cabBack + g.wsX) / 2) - 8;
  g.roofRear = g.cabBack + 14;
  g.roofFront = g.wsX - 60;
  g.cowlY = g.hoodY - 9;           // base of the windshield
  return g;
}

/** Side profile, front to the right: bed + tailgate, crew cab, sloped screen, long hood, rounded nose. */
function bodyPath(g) {
  const r = g.nose === 'round' ? 18 : 9;
  return [
    `M${g.bedRear} ${g.bedTop + 4}`,
    `Q${g.bedRear} ${g.bedTop} ${g.bedRear + 5} ${g.bedTop}`,
    `L${g.cabBack - 1} ${g.bedTop}`,
    `L${g.cabBack + 3} ${g.roofY + 16}`,
    `Q${g.cabBack + 5} ${g.roofY} ${g.cabBack + 22} ${g.roofY}`,
    `L${g.roofFront - 6} ${g.roofY}`,
    `Q${g.roofFront + 8} ${g.roofY} ${g.roofFront + 15} ${g.roofY + 7}`,
    `L${g.wsX - 4} ${g.cowlY + 1}`,
    `Q${g.wsX + 2} ${g.cowlY - 1} ${g.wsX + 12} ${g.cowlY}`,
    `L${g.noseX - r} ${g.hoodY - 1}`,
    `Q${g.noseX} ${g.hoodY} ${g.noseX + 1} ${g.hoodY + r}`,
    `L${g.noseX + 3} ${g.bottom - 16}`,
    `L${g.noseX + 3} ${g.bottom - 4}`,
    `Q${g.noseX + 2} ${g.bottom + 4} ${g.noseX - 8} ${g.bottom + 4}`,
    `L${g.frontX + g.arch + 4} ${g.bottom + 2}`,
    `L${g.frontX + g.arch} ${g.bottom}`,
    `A${g.arch} ${g.arch} 0 0 0 ${g.frontX - g.arch} ${g.bottom}`,
    `L${g.rearX + g.arch} ${g.bottom}`,
    `A${g.arch} ${g.arch} 0 0 0 ${g.rearX - g.arch} ${g.bottom}`,
    `L${g.bedRear + 8} ${g.bottom}`,
    `Q${g.bedRear} ${g.bottom} ${g.bedRear} ${g.bottom - 8}`,
    'Z',
  ].join(' ');
}

/** Off-road tyre: knobby tread blocks, deep sidewall, beadlock ring and an 8-hole wheel. */
function wheel(cx, cy, r, cls = 'rs-wheel') {
  const rim = r * 0.55;
  let lugs = '';
  const N = 18;
  for (let i = 0; i < N; i++) {
    const deg = (360 / N) * i;
    lugs += `<rect x="${n(cx - 4.5)}" y="${n(cy - r - 1.5)}" width="9" height="${n(r * 0.2)}" rx="1.2" transform="rotate(${deg} ${cx} ${cy})"/>`;
    lugs += `<rect x="${n(cx - 2)}" y="${n(cy - r + r * 0.12)}" width="4" height="${n(r * 0.14)}" transform="rotate(${n(deg + 180 / N)} ${cx} ${cy})" fill="#0c0b0b"/>`;
  }
  let holes = '';
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i + Math.PI / 8;
    holes += `<circle cx="${n(cx + Math.cos(a) * rim * 0.62)}" cy="${n(cy + Math.sin(a) * rim * 0.62)}" r="${n(rim * 0.13)}"/>`;
  }
  let bolts = '';
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI / 8) * i;
    bolts += `<circle cx="${n(cx + Math.cos(a) * (rim - 2.6))}" cy="${n(cy + Math.sin(a) * (rim - 2.6))}" r="1.1"/>`;
  }
  let nuts = '';
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    nuts += `<circle cx="${n(cx + Math.cos(a) * rim * 0.24)}" cy="${n(cy + Math.sin(a) * rim * 0.24)}" r="1.3"/>`;
  }
  return `<g class="${cls}" style="transform-origin:${cx}px ${cy}px">
    <g fill="#141312">${lugs}</g>
    <circle cx="${cx}" cy="${cy}" r="${n(r - 2)}" fill="#1a1918"/>
    <circle cx="${cx}" cy="${cy}" r="${n(r - 6)}" fill="none" stroke="#252321" stroke-width="5" stroke-dasharray="5 3.5"/>
    <circle cx="${cx}" cy="${cy}" r="${n(rim + 3)}" fill="#0f0e0e"/>
    <circle cx="${cx}" cy="${cy}" r="${n(rim)}" fill="#4d4a46" stroke="#2b2927" stroke-width="3.2"/>
    <g fill="#8a857f">${bolts}</g>
    <circle cx="${cx}" cy="${cy}" r="${n(rim * 0.8)}" fill="#5d5954"/>
    <g fill="#24221f">${holes}</g>
    <circle cx="${cx}" cy="${cy}" r="${n(rim * 0.36)}" fill="#3a3733"/>
    <g fill="#a39d96">${nuts}</g>
    <circle cx="${cx}" cy="${cy}" r="${n(rim * 0.11)}" fill="#24221f"/>
  </g>`;
}

/* ---------- RIVOSHIELD parts ---------- */
const PARTS = {
  rack(g, uid) {
    const top = g.roofY + 2;
    const xs = [g.bedRear + 6, Math.round((g.bedRear + g.cabBack) / 2), g.cabBack - 12];
    const posts = xs.map((x) => `<rect x="${x}" y="${top}" width="8" height="${g.bedTop - top}" fill="${STEEL}"/>`).join('');
    const panelY = g.bedTop - 44;
    return `<defs><pattern id="perf-${uid}" width="12" height="10" patternUnits="userSpaceOnUse">
        <rect width="12" height="10" fill="${STEEL_2}"/><rect x="3" y="2.5" width="6" height="5" fill="#8f8a84"/></pattern></defs>
      <g>${posts}
      <rect x="${g.bedRear}" y="${top - 6}" width="${g.cabBack - g.bedRear + 22}" height="8" fill="${STEEL}"/>
      <rect x="${g.bedRear + 4}" y="${top + 4}" width="${g.cabBack - g.bedRear - 8}" height="4" fill="${STEEL_2}"/>
      <rect x="${xs[0] + 8}" y="${panelY}" width="${xs[2] - xs[0] - 8}" height="30" fill="url(#perf-${uid})" stroke="${STEEL}" stroke-width="3"/>
      <path d="M${xs[1] + 4} ${top + 2} L${xs[1] - 26} ${panelY}" stroke="${STEEL}" stroke-width="4"/>
      </g>`;
  },
  canopy(g, uid, paint) {
    const top = g.roofY + 3;
    const body = shade(paint, -0.08);
    return `<g>
      <path d="M${g.bedRear - 1} ${g.bedTop} L${g.bedRear + 4} ${top + 6} Q${g.bedRear + 6} ${top} ${g.bedRear + 14} ${top} L${g.cabBack - 2} ${top} L${g.cabBack + 1} ${g.bedTop} Z" fill="${body}" stroke="${shade(paint, -0.35)}" stroke-width="1.5"/>
      <path d="M${g.bedRear + 18} ${top + 10} L${g.cabBack - 14} ${top + 10} L${g.cabBack - 14} ${g.bedTop - 14} L${g.bedRear + 16} ${g.bedTop - 14} Z" fill="#1d2023" opacity=".92"/>
      <line x1="${Math.round((g.bedRear + g.cabBack) / 2)}" y1="${top + 10}" x2="${Math.round((g.bedRear + g.cabBack) / 2)}" y2="${g.bedTop - 14}" stroke="${body}" stroke-width="4"/>
      <rect x="${g.bedRear + 10}" y="${top - 6}" width="${g.cabBack - g.bedRear - 20}" height="5" fill="${STEEL}"/>
    </g>`;
  },
  frontBumper(g) {
    const x = g.noseX, b = g.bottom;
    return `<g>
      <path d="M${x - 46} ${b - 34} L${x + 10} ${b - 34} L${x + 16} ${b - 22} L${x + 14} ${b + 4} L${x - 4} ${b + 10} L${x - 40} ${b + 10} Z" fill="${STEEL}"/>
      <path d="M${x - 40} ${b - 22} L${x + 6} ${b - 22}" stroke="#4b4540" stroke-width="2"/>
      <path d="M${x + 2} ${b - 34} L${x + 8} ${g.hoodY + 4} L${x - 26} ${g.hoodY - 6}" fill="none" stroke="${STEEL}" stroke-width="6" stroke-linejoin="bevel"/>
      <rect x="${x - 18}" y="${b - 30}" width="22" height="14" fill="#141312"/>
      <circle cx="${x + 9}" cy="${b + 2}" r="5" fill="none" stroke="${BROWN}" stroke-width="3"/>
      <rect x="${x - 2}" y="${g.hoodY - 4}" width="12" height="5" fill="#f4eadc"/>
    </g>`;
  },
  rearBumper(g) {
    const x = g.bedRear, b = g.bottom;
    return `<g>
      <path d="M${x - 16} ${b - 26} L${x + 44} ${b - 26} L${x + 44} ${b + 8} L${x - 6} ${b + 8} L${x - 16} ${b - 4} Z" fill="${STEEL}"/>
      <rect x="${x - 16}" y="${b - 30}" width="40" height="5" fill="#5a544e"/>
      <circle cx="${x - 8}" cy="${b + 4}" r="5" fill="none" stroke="${BROWN}" stroke-width="3"/>
    </g>`;
  },
  lightbar(g) {
    const top = g.roofY - 4, x = g.cabBack - 20;
    let leds = '';
    for (let i = 0; i < 6; i++) leds += `<rect x="${x + 4 + i * 9}" y="${top - 9}" width="6" height="5" fill="#f4eadc"/>`;
    return `<g><rect x="${x}" y="${top - 12}" width="60" height="11" fill="${STEEL}"/>${leds}
      <rect x="${x + 10}" y="${top - 2}" width="4" height="6" fill="${STEEL}"/><rect x="${x + 46}" y="${top - 2}" width="4" height="6" fill="${STEEL}"/></g>`;
  },
  tent(g) {
    const top = g.roofY - 4;
    return `<g><rect x="${g.bedRear + 8}" y="${top - 26}" width="${g.cabBack - g.bedRear - 6}" height="24" fill="#3b3631"/>
      <rect x="${g.bedRear + 8}" y="${top - 26}" width="${g.cabBack - g.bedRear - 6}" height="5" fill="${STEEL}"/>
      <line x1="${g.bedRear + 60}" y1="${top - 21}" x2="${g.bedRear + 60}" y2="${top - 2}" stroke="${BROWN}" stroke-width="3"/>
      <line x1="${g.cabBack - 50}" y1="${top - 21}" x2="${g.cabBack - 50}" y2="${top - 2}" stroke="${BROWN}" stroke-width="3"/></g>`;
  },
  jerrycan(g) {
    const x = g.bedRear + 20, y = g.bedTop - 50;
    return `<g><rect x="${x}" y="${y}" width="26" height="36" fill="#55503f" stroke="${STEEL}" stroke-width="2"/>
      <path d="M${x + 4} ${y + 6} L${x + 22} ${y + 30} M${x + 22} ${y + 6} L${x + 4} ${y + 30}" stroke="#3e3a2e" stroke-width="3"/>
      <rect x="${x + 6}" y="${y - 6}" width="8" height="6" fill="${STEEL}"/></g>`;
  },
  boards(g) {
    const x = g.bedRear + 54, y = g.bedTop - 48, w = g.cabBack - g.bedRear - 84;
    let rungs = '';
    for (let i = 8; i < w; i += 14) rungs += `<rect x="${x + i}" y="${y + 6}" width="7" height="12" fill="${shade(BROWN, -0.3)}"/>`;
    return `<g><rect x="${x}" y="${y}" width="${w}" height="24" fill="${BROWN}"/>${rungs}</g>`;
  },
  awning(g) {
    const top = g.roofY - 2;
    return `<g><rect x="${g.bedRear + 12}" y="${top + 6}" width="${g.cabBack - g.bedRear - 16}" height="11" fill="#4a453f"/>
      <rect x="${g.bedRear + 12}" y="${top + 6}" width="10" height="11" fill="${STEEL}"/><rect x="${g.cabBack - 14}" y="${top + 6}" width="10" height="11" fill="${STEEL}"/></g>`;
  },
  sliders(g) {
    const y = g.bottom - 6;
    return `<g><rect x="${g.rearX + g.arch + 6}" y="${y}" width="${g.frontX - g.rearX - g.arch * 2 - 12}" height="12" fill="${STEEL}"/>
      <rect x="${g.rearX + g.arch + 6}" y="${y}" width="${g.frontX - g.rearX - g.arch * 2 - 12}" height="3" fill="#5a544e"/></g>`;
  },
};

/** Part keys in drawing order (back to front). */
export const PART_ORDER = ['canopy', 'rack', 'tent', 'awning', 'lightbar', 'boards', 'jerrycan', 'sliders', 'rearBumper', 'frontBumper'];

export function renderTruck({ vehicle, paint, parts = [], highlight = null, ghost = false, uid = 't', label = '', className = '' } = {}) {
  const g = truckGeometry(vehicle?.shape);
  const color = ghost ? '#6f655d' : (PAINTS[paint]?.hex || PAINTS[vehicle?.color]?.hex || PAINTS.white.hex);
  const lum = (() => { const h = color.replace('#', ''); const [r, g2, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return (0.299 * r + 0.587 * g2 + 0.114 * b) / 255; })();
  const dark = lum < 0.2 ? shade(color, 0.28) : shade(color, -0.32);
  const lower = shade(color, -0.14);
  const glass = '#1c2227';
  const has = new Set(parts);
  const hasFront = has.has('frontBumper');
  const hasRear = has.has('rearBumper');

  const partsSvg = PART_ORDER.filter((k) => has.has(k) && PARTS[k]).map((k) => {
    const hl = highlight === k ? ' is-highlight' : '';
    return `<g class="rs-part rs-part--${k}${hl}" data-part="${k}">${PARTS[k](g, uid, color)}</g>`;
  });
  const behind = partsSvg.filter((s) => /rs-part--(canopy|rack|tent|awning|lightbar|boards|jerrycan)/.test(s) && !/rs-part--(boards|jerrycan)/.test(s)).join('');
  const front = partsSvg.filter((s) => !/rs-part--(canopy|rack|tent|awning|lightbar)\b/.test(s)).join('');

  const bPillar = g.cabMid;
  const topW = g.roofY + 8;
  const rearWin = `M${g.cabBack + 16} ${topW + 3} Q${g.cabBack + 18} ${topW} ${g.cabBack + 26} ${topW} L${bPillar - 3} ${topW} L${bPillar - 3} ${g.beltY - 2} L${g.cabBack + 11} ${g.beltY - 2} Z`;
  const frontWin = `M${bPillar + 4} ${topW} L${g.roofFront - 2} ${topW} Q${g.roofFront + 7} ${topW} ${g.roofFront + 11} ${topW + 5} L${g.wsX - 16} ${g.beltY - 5} L${g.wsX - 22} ${g.beltY - 2} L${bPillar + 4} ${g.beltY - 2} Z`;
  const flare = (x) => `M${x - g.arch - 7} ${g.bottom + 3} L${x - g.arch - 4} ${g.bottom - 3} A${g.arch + 4} ${g.arch + 4} 0 0 1 ${x + g.arch + 4} ${g.bottom - 3} L${x + g.arch + 7} ${g.bottom + 3} L${x + g.arch} ${g.bottom + 3} L${x + g.arch} ${g.bottom} A${g.arch} ${g.arch} 0 0 0 ${x - g.arch} ${g.bottom} L${x - g.arch} ${g.bottom + 3} Z`;

  return `<svg class="rs-truck ${className}" viewBox="0 0 640 260" role="img" aria-label="${label || vehicleName(vehicle) || 'Pick-up'}" xmlns="http://www.w3.org/2000/svg">
  <ellipse class="rs-truck__shadow" cx="318" cy="${g.groundY + 2}" rx="296" ry="9" fill="#000" opacity=".28"/>
  <g class="rs-truck__body${ghost ? ' is-ghost' : ''}">
    ${behind}
    <path d="${bodyPath(g)}" fill="${color}" stroke="${dark}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M${g.bedRear + 1} ${g.bottom - 15} L${g.noseX + 2} ${g.bottom - 15} L${g.noseX + 3} ${g.bottom - 4} Q${g.noseX + 2} ${g.bottom + 4} ${g.noseX - 8} ${g.bottom + 4} L${g.frontX + g.arch + 4} ${g.bottom + 2} L${g.frontX + g.arch} ${g.bottom} A${g.arch} ${g.arch} 0 0 0 ${g.frontX - g.arch} ${g.bottom} L${g.rearX + g.arch} ${g.bottom} A${g.arch} ${g.arch} 0 0 0 ${g.rearX - g.arch} ${g.bottom} L${g.bedRear + 8} ${g.bottom} Q${g.bedRear} ${g.bottom} ${g.bedRear + 1} ${g.bottom - 8} Z" fill="${lower}" opacity=".6"/>
    <path d="M${g.bedRear + 4} ${g.bedTop + 7} L${g.cabBack - 4} ${g.bedTop + 7}" stroke="${dark}" stroke-width="1" opacity=".55"/>
    <path d="M${g.bedRear + 3} ${g.beltY + 24} L${g.noseX - 6} ${g.beltY + 20}" stroke="${dark}" stroke-width="1.2" opacity=".5"/>
    <path d="${rearWin}" fill="${glass}"/><path d="${frontWin}" fill="${glass}"/>
    <rect x="${bPillar - 3}" y="${topW}" width="7" height="${g.beltY - topW - 2}" fill="${shade(glass, 0.08)}"/>
    <path d="M${g.cabBack + 4} ${g.bedTop + 2} L${g.cabBack + 4} ${g.bottom - 6}
             M${bPillar + 1} ${g.beltY} L${bPillar + 1} ${g.bottom - 6}
             M${g.wsX - 22} ${g.beltY} Q${g.wsX - 8} ${g.beltY + 30} ${g.frontX - g.arch - 8} ${g.bottom - 8}" stroke="${dark}" stroke-width="1.4" fill="none"/>
    <path d="M${g.cabBack + 6} ${g.bottom - 6} L${g.frontX - g.arch - 8} ${g.bottom - 6}" stroke="${dark}" stroke-width="1.2" opacity=".7"/>
    <rect x="${bPillar - 30}" y="${g.beltY + 11}" width="15" height="3.5" rx="1.5" fill="${dark}"/><rect x="${g.wsX - 58}" y="${g.beltY + 11}" width="15" height="3.5" rx="1.5" fill="${dark}"/>
    <path d="M${g.wsX - 24} ${g.beltY - 8} q2 -5 10 -5 l4 1 l-1 9 l-13 1 z" fill="${dark}"/>
    <path d="M${g.bedRear - 1} ${g.bedTop + 6} L${g.bedRear + 6} ${g.bedTop + 6} L${g.bedRear + 6} ${g.bedTop + 30} L${g.bedRear - 1} ${g.bedTop + 30} Z" fill="#a3302a"/>
    <path d="M${g.bedRear + 3} ${g.bedTop + 36} L${g.bedRear + 3} ${g.bottom - 18}" stroke="${dark}" stroke-width="1" opacity=".6"/>
    <path d="M${g.noseX - 38} ${g.hoodY + 4} L${g.noseX - 6} ${g.hoodY + 3} Q${g.noseX} ${g.hoodY + 4} ${g.noseX + 1} ${g.hoodY + 12} L${g.noseX - 4} ${g.hoodY + 15} L${g.noseX - 30} ${g.hoodY + 13} Z" fill="#f1ece4" stroke="${dark}" stroke-width="1"/>
    <path d="M${g.noseX - 30} ${g.hoodY + 10} L${g.noseX - 6} ${g.hoodY + 10}" stroke="#c9c0b4" stroke-width="1.4"/>
    <rect x="${g.noseX - 1}" y="${g.hoodY + 18}" width="4" height="${g.bottom - g.hoodY - 36}" fill="${shade(dark, -0.3)}"/>
    ${hasFront ? '' : `<path d="M${g.noseX - 34} ${g.bottom - 18} L${g.noseX + 4} ${g.bottom - 18} L${g.noseX + 4} ${g.bottom - 4} Q${g.noseX + 3} ${g.bottom + 5} ${g.noseX - 8} ${g.bottom + 5} L${g.noseX - 34} ${g.bottom + 5} Z" fill="#33312f"/><rect x="${g.noseX - 22}" y="${g.bottom - 10}" width="12" height="5" fill="#d9d2c7"/>`}
    ${hasRear ? '' : `<rect x="${g.bedRear - 5}" y="${g.bottom - 12}" width="36" height="11" fill="#4a4743"/><rect x="${g.bedRear - 5}" y="${g.bottom - 12}" width="36" height="3" fill="#8d8a86"/>`}
    <path d="M${g.rearX - g.arch + 1} ${g.bottom + 1} A${g.arch - 1} ${g.arch - 1} 0 0 1 ${g.rearX + g.arch - 1} ${g.bottom + 1} Z M${g.frontX - g.arch + 1} ${g.bottom + 1} A${g.arch - 1} ${g.arch - 1} 0 0 1 ${g.frontX + g.arch - 1} ${g.bottom + 1} Z" fill="#1d1b19"/>
    <path d="${flare(g.rearX)}" fill="#2a2724"/><path d="${flare(g.frontX)}" fill="#2a2724"/>
    ${wheel(g.rearX, g.axleY, g.wr)}${wheel(g.frontX, g.axleY, g.wr)}
    ${front}
  </g>
</svg>`;
}
