import { writeFileSync, mkdirSync } from 'node:fs';
const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });

const RED = '#DB0011', RED_D = '#A8000B', T1 = '#F28A93', T2 = '#F7C5CA', T3 = '#FCE8EA', INK = '#2B2B2B';
const W = 600, H = 300;
const svg = (body, bg = '#FBF8F8', defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>${defs}</defs>
<rect width="${W}" height="${H}" fill="${bg}"/>
${body}
</svg>`;

/* ---------- isometric helpers (px space) ---------- */
let X0 = 0, Y0 = 0;
const C = 0.866;
const P = (x, y, z) => [X0 + (x - y) * C, Y0 + (x + y) * 0.5 - z];
const pts = a => a.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
const poly = (a, fill, extra = '') => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;
function box(x, y, z, w, d, h, top, left, right, extra = '') {
  const t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const r = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
  const l = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  return poly(l, left, extra) + poly(r, right, extra) + poly(t, top, extra);
}
// local 2D drawing on iso planes
const topPlane = (x, y, z, inner) => { const [a, b] = P(x, y, z); return `<g transform="matrix(${C},0.5,${-C},0.5,${a.toFixed(1)},${b.toFixed(1)})">${inner}</g>`; };
const xzPlane = (x, y, z, inner) => { const [a, b] = P(x, y, z); return `<g transform="matrix(${C},0.5,0,1,${a.toFixed(1)},${b.toFixed(1)})">${inner}</g>`; };
const yzPlane = (x, y, z, inner) => { const [a, b] = P(x, y, z); return `<g transform="matrix(${-C},0.5,0,1,${a.toFixed(1)},${b.toFixed(1)})">${inner}</g>`; };

// small iso-scene person (screen coords, feet at X,Y)
function person(X, Y, shirt = '#B9B9B9', pants = '#4A4A4A', hair = INK, flip = false, pose = 'stand') {
  const s = flip ? -1 : 1;
  const arm = pose === 'point'
    ? `<path d="M${X + 2 * s},${Y - 30} L${X + 14 * s},${Y - 40}" stroke="${shirt}" stroke-width="3.2" stroke-linecap="round"/>`
    : `<path d="M${X + 3 * s},${Y - 30} L${X + 6 * s},${Y - 19}" stroke="${shirt}" stroke-width="3.2" stroke-linecap="round" filter="brightness(.9)"/>`;
  return `<g>
  <ellipse cx="${X}" cy="${Y}" rx="7" ry="2.4" fill="#000" opacity=".08"/>
  <path d="M${X - 3.6},${Y - 17} L${X - 3.2},${Y - 0.5} M${X + 1.6},${Y - 17} L${X + 2.4},${Y - 0.5}" stroke="${pants}" stroke-width="3.4" stroke-linecap="round"/>
  <rect x="${X - 5.5}" y="${Y - 33}" width="11" height="17" rx="4" fill="${shirt}"/>
  ${arm}
  <circle cx="${X}" cy="${Y - 38}" r="4.4" fill="#E8C9C3"/>
  <path d="M${X - 4.6},${Y - 38.5} a4.6,4.6 0 0 1 9.2,0 l-1,-0.4 a3.8,3 0 0 0 -7.2,0 z" fill="${hair}"/>
</g>`;
}

/* =========================================================
   H1 — Apex platform (isometric scene, 4 plinths = 4 sections)
   ========================================================= */
function h1() {
  X0 = 360; Y0 = 38;
  const defs = `
  <linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${RED}"/><stop offset="1" stop-color="${RED_D}"/></linearGradient>
  <linearGradient id="glow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${T1}" stop-opacity=".55"/><stop offset="1" stop-color="${T2}" stop-opacity="0"/></linearGradient>`;
  let b = '';
  // base slab
  b += box(0, 0, 0, 240, 240, 8, '#FFFFFF', '#ECE8E8', '#DCD6D6');
  // subtle grid on base
  let grid = '';
  for (let i = 20; i < 240; i += 20) grid += `<path d="M${i},0V240M0,${i}H240" stroke="#F1ECEC" stroke-width="1"/>`;
  b += topPlane(0, 0, 8, grid);
  // dotted data paths
  const path = a => `<polyline points="${pts(a)}" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 8"/>`;
  b += path([P(95, 60, 8), P(140, 60, 8)]);
  b += path([P(60, 95, 8), P(60, 140, 8)]);
  b += path([P(175, 95, 8), P(175, 140, 8)]);
  b += path([P(95, 175, 8), P(112, 175, 8)]);

  // A — Metrics plinth + screen
  b += box(25, 25, 8, 70, 70, 34, '#FFFFFF', '#E9E5E5', '#D8D2D2');
  b += box(55, 52, 42, 8, 8, 6, '#CFC8C8', '#BDB5B5', '#ADA5A5');
  let bars = `<rect width="70" height="54" rx="2" fill="url(#scr)"/>`;
  [14, 22, 18, 30, 26, 38, 34].forEach((h, i) => bars += `<rect x="${7 + i * 8.6}" y="${46 - h}" width="5.4" height="${h}" fill="#fff" opacity="${i === 5 ? 1 : 0.45}"/>`);
  bars += `<rect x="7" y="6" width="22" height="3" fill="#fff" opacity=".9"/>`;
  b += xzPlane(26, 58, 100, bars);
  // B — Voice of Customer plinth + 2 people + bubbles
  b += box(140, 25, 8, 70, 70, 26, '#FFFFFF', '#E9E5E5', '#D8D2D2');
  {
    const [ax, ay] = P(165, 70, 34), [bx, by] = P(188, 50, 34);
    b += person(bx, by, '#9C9C9C', '#3A3A3A', INK, true);
    b += person(ax, ay, T1, '#4A4A4A', '#6B0008', false);
    b += `<g transform="translate(${ax - 34},${ay - 84})"><rect width="38" height="24" rx="4" fill="${RED}"/><path d="M26,24 l4,7 l1,-7z" fill="${RED}"/><text x="19" y="21" font-family="Georgia,serif" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">“</text></g>`;
    b += `<g transform="translate(${bx + 2},${by - 80})"><rect width="40" height="22" rx="4" fill="#fff" stroke="#E3DADA"/><path d="M8,22 l-3,6 l8,-6z" fill="#fff"/><rect x="7" y="7" width="26" height="2.6" rx="1.3" fill="#D6CFCF"/><rect x="7" y="13" width="17" height="2.6" rx="1.3" fill="${T1}"/></g>`;
  }
  // C — Endorsement plinth + person + floating play cube
  b += box(25, 140, 8, 70, 70, 26, '#FFFFFF', '#E9E5E5', '#D8D2D2');
  {
    const g = [P(45, 160, 34), P(85, 160, 34), P(85, 200, 34), P(45, 200, 34)];
    b += topPlane(45, 160, 34, `<rect width="40" height="40" fill="${T3}"/>`);
    const [cx0] = P(65, 180, 0);
    b += `<polygon points="${pts([P(48, 165, 34), P(82, 165, 34), P(82, 196, 34), P(48, 196, 34)])}" fill="url(#glow)" opacity="0"/>`;
    // glow column
    const gl = [P(48, 196, 34), P(82, 196, 34), P(82, 196, 110), P(48, 196, 110)];
    b += poly([P(46, 160, 34), P(46, 200, 34), P(46, 200, 120), P(46, 160, 120)], 'url(#glow)');
    b += poly([P(46, 200, 34), P(86, 200, 34), P(86, 200, 120), P(46, 200, 120)], 'url(#glow)');
    b += box(52, 166, 84, 28, 28, 28, T1, RED, RED_D);
    b += xzPlane(52, 194, 112, `<path d="M10,8 L10,21 L20,14.5z" fill="#fff"/>`);
    const [px, py] = P(70, 190, 34);
    b += person(px + 10, py + 4, '#BDBDBD', '#3A3A3A', INK, true, 'point');
  }
  // D — Hot news conveyor with shipping cubes and gate
  {
    b += box(112, 152, 8, 120, 40, 12, '#F4F0F0', '#E1DBDB', '#CFC8C8');
    let belt = '';
    for (let i = 6; i < 120; i += 12) belt += `<path d="M${i},4V36" stroke="#E1DBDB" stroke-width="1"/>`;
    b += topPlane(112, 152, 20, belt);
    const cube = (x, top, l, r) => box(x, 162, 20, 18, 18, 18, top, l, r);
    b += cube(118, '#E6E6E6', '#C9C9C9', '#B3B3B3');
    b += cube(140, '#E6E6E6', '#C9C9C9', '#B3B3B3');
    // gate
    b += box(162, 146, 20, 26, 8, 40, '#FFFFFF', '#E9E5E5', '#D8D2D2');
    b += box(162, 146, 54, 26, 52, 8, '#FFFFFF', '#E9E5E5', '#D8D2D2');
    b += poly([P(166, 152, 62), P(184, 152, 62), P(184, 192, 62), P(166, 192, 62)], T3);
    b += poly([P(166, 192, 62), P(184, 192, 62), P(184, 192, 120), P(166, 192, 120)], 'url(#glow)');
    b += poly([P(184, 152, 62), P(184, 192, 62), P(184, 192, 120), P(184, 152, 120)], 'url(#glow)');
    b += box(162, 190, 20, 26, 8, 40, '#FFFFFF', '#E9E5E5', '#D8D2D2');
    b += cube(194, T2, T1, '#E46A75');
    b += cube(214, T1, RED, RED_D);
  }
  // section number tags
  const tag = (X, Y, n) => `<g transform="translate(${X.toFixed(0)},${Y.toFixed(0)})"><rect width="22" height="16" fill="${INK}"/><text x="11" y="11.6" font-family="Helvetica,Arial,sans-serif" font-size="9" font-weight="700" fill="#fff" text-anchor="middle">${n}</text></g>`;
  let [x, y] = P(26, 58, 100); b += tag(x - 32, y + 4, '01');
  [x, y] = P(210, 25, 34); b += tag(x + 6, y - 10, '02');
  [x, y] = P(25, 210, 34); b += tag(x - 30, y - 8, '03');
  [x, y] = P(232, 152, 20); b += tag(x + 6, y - 6, '04');
  // floating accents
  b += box(250, 30, 70, 10, 10, 10, T2, T1, '#E46A75');
  b += box(-30, 60, 110, 8, 8, 8, '#fff', '#EDE7E7', '#DED7D7');
  return svg(`<g transform="translate(66,40) scale(.82)">${b}</g>`, '#FBF8F8', defs);
}

/* =========================================================
   H2 — Voices network (portrait tiles on hexagon fans)
   ========================================================= */
function portrait(x, y, t, o) {
  const { bg, skin = T3, hair = INK, shirt = RED, style = 'short', side = false, badge } = o;
  const cx = x + t / 2, hy = y + t * 0.44, hr = t * 0.15;
  let hairEl = '';
  if (style === 'short') hairEl = `<path d="M${cx - hr * 1.05},${hy} a${hr * 1.05},${hr * 1.1} 0 0 1 ${hr * 2.1},0 q-${hr},-${hr * 0.5} -${hr * 2.1},0z" fill="${hair}"/>`;
  if (style === 'bob') hairEl = `<path d="M${cx - hr * 1.35},${hy + hr * 1.3} V${hy - hr * 0.2} a${hr * 1.35},${hr * 1.35} 0 0 1 ${hr * 2.7},0 V${hy + hr * 1.3} h-${hr * 0.6} V${hy - hr * 0.1} q-${hr * 0.8},-${hr * 0.8} -${hr * 1.6},-${hr * 0.6} V${hy + hr * 1.3}z" fill="${hair}"/>`;
  if (style === 'long') hairEl = `<path d="M${cx - hr * 1.3},${y + t * 0.86} V${hy - hr * 0.2} a${hr * 1.3},${hr * 1.3} 0 0 1 ${hr * 2.6},0 V${y + t * 0.86}z" fill="${hair}"/>`;
  if (style === 'bun') hairEl = `<circle cx="${cx}" cy="${hy - hr * 1.25}" r="${hr * 0.55}" fill="${hair}"/><path d="M${cx - hr * 1.05},${hy - hr * 0.1} a${hr * 1.05},${hr * 1.05} 0 0 1 ${hr * 2.1},0z" fill="${hair}"/>`;
  const beard = o.beard ? `<path d="M${cx - hr},${hy + hr * 0.1} q${hr},${hr * 1.9} ${hr * 2},0 v${hr * 0.3} q-${hr},${hr * 1.4} -${hr * 2},0z" fill="${hair}"/>` : '';
  let head;
  if (side) head = `<path d="M${cx - hr},${hy - hr} a${hr * 1.1},${hr * 1.15} 0 1 1 ${hr * 0.3},${hr * 2.2} l${hr * 0.9},${hr * 0.2} l0,-${hr * 0.5} l${hr * 0.35},-${hr * 0.5} l-${hr * 0.3},-${hr * 0.3}z" fill="${skin}"/>`;
  else head = `<ellipse cx="${cx}" cy="${hy}" rx="${hr}" ry="${hr * 1.15}" fill="${skin}"/>`;
  let s = `<g>
  <rect x="${x}" y="${y}" width="${t}" height="${t}" rx="${t * 0.06}" fill="${bg}"/>
  <clipPath id="c${x | 0}${y | 0}"><rect x="${x}" y="${y}" width="${t}" height="${t}" rx="${t * 0.06}"/></clipPath>
  <g clip-path="url(#c${x | 0}${y | 0})">
    ${style === 'long' ? hairEl : ''}
    <rect x="${cx - hr * 0.42}" y="${hy + hr * 0.6}" width="${hr * 0.84}" height="${hr * 1.2}" fill="${skin}" opacity=".85"/>
    <path d="M${x + t * 0.12},${y + t} Q${x + t * 0.16},${y + t * 0.7} ${cx},${y + t * 0.7} Q${x + t * 0.84},${y + t * 0.7} ${x + t * 0.88},${y + t}z" fill="${shirt}"/>
    ${head}${beard}${style !== 'long' ? hairEl : ''}
  </g></g>`;
  if (badge) {
    const bx = x + t - 10, by = y - 10;
    if (badge === 'check') s += `<rect x="${bx}" y="${by}" width="22" height="22" rx="2" fill="#fff" stroke="${RED}" stroke-width="1.5"/><path d="M${bx + 5.5},${by + 11.5} l4,4 l7,-8" fill="none" stroke="${RED}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (badge === 'quote') s += `<rect x="${bx}" y="${by}" width="22" height="22" rx="2" fill="${RED}"/><text x="${bx + 11}" y="${by + 21}" font-family="Georgia,serif" font-size="22" font-weight="700" fill="#fff" text-anchor="middle">“</text>`;
    if (badge === 'heart') s += `<rect x="${bx}" y="${by}" width="22" height="22" rx="2" fill="${T2}"/><path d="M${bx + 11},${by + 16} l-5,-5 a2.6,2.6 0 0 1 5,-3 a2.6,2.6 0 0 1 5,3z" fill="${RED}"/>`;
  }
  return s;
}
function h2() {
  const R = 80, cy = 118, lc = 320, rc = lc + 2 * R;
  const hex = (cx, fill) => {
    const v = [0, 60, 120, 180, 240, 300].map(a => [cx + R * Math.cos(a * Math.PI / 180), cy + R * Math.sin(a * Math.PI / 180)]);
    let spokes = v.map(p => `<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="#fff" stroke-width="1.2"/>`).join('');
    return { el: `<polygon points="${pts(v)}" fill="${fill}"/>${spokes}`, v };
  };
  const L = hex(lc, T3), Rr = hex(rc, '#EFEDED');
  let b = L.el + Rr.el;
  // connector
  b += `<rect x="${lc + R - 4}" y="${cy - 2}" width="34" height="4" fill="${T1}"/>`;
  const t = 56;
  const at = (p, o) => portrait(p[0] - t / 2, p[1] - t / 2, t, o);
  b += at(L.v[4], { bg: RED, shirt: INK, style: 'bun', hair: INK, badge: 'heart' });
  b += at(L.v[3], { bg: INK, shirt: RED, style: 'short' });
  b += at(L.v[2], { bg: RED_D, shirt: T2, style: 'long', hair: INK, badge: 'check' });
  b += at(Rr.v[5], { bg: INK, shirt: T1, style: 'bob', hair: '#111' });
  b += at(Rr.v[0], { bg: RED, shirt: INK, hair: '#5A0007', style: 'long' });
  // tile: chart (metrics)
  {
    const [x, y] = [Rr.v[1][0] - t / 2, Rr.v[1][1] - t / 2];
    b += `<rect x="${x}" y="${y}" width="${t}" height="${t}" rx="3.4" fill="#fff" stroke="#E3DADA"/>`;
    [14, 22, 18, 30].forEach((h, i) => b += `<rect x="${x + 11 + i * 9.5}" y="${y + 44 - h}" width="6" height="${h}" fill="${i === 3 ? RED : T2}"/>`);
  }
  // centre tile (endorsement)
  const ct = 96;
  b += portrait(lc + R - ct / 2 + 2, cy - ct / 2, ct, { bg: INK, shirt: RED, style: 'bob', hair: '#F3F3F3', skin: T2, badge: 'quote' });
  // small floating squares
  b += `<rect x="${lc - 150}" y="40" width="10" height="10" fill="${T2}"/><rect x="${rc + 120}" y="220" width="14" height="14" fill="${T1}"/><rect x="${rc + 105}" y="40" width="8" height="8" fill="${RED}"/>`;
  return svg(b, '#FFFFFF');
}

/* =========================================================
   H3 — Layered dashboard (isometric exploded UI)
   ========================================================= */
function h3() {
  X0 = 340; Y0 = 128;
  const defs = `
  <linearGradient id="scr3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${RED}"/><stop offset="1" stop-color="${RED_D}"/></linearGradient>`;
  let b = '';
  // soft floor tiles
  b += topPlane(-60, -70, 0, `<rect width="60" height="40" fill="${T3}" opacity=".7"/>`);
  // connectors
  const dline = a => `<polyline points="${pts(a)}" fill="none" stroke="${T1}" stroke-width="1.3"/>`;
  b += dline([P(180, 70, 0), P(215, 70, 0), P(215, 30, 0), P(232, 30, 0)]);
  b += dline([P(120, 0, 0), P(120, -40, 0), P(160, -40, 0)]);
  b += `<circle cx="${P(180, 70, 0)[0]}" cy="${P(180, 70, 0)[1]}" r="2.4" fill="${T1}"/>`;
  // icon tiles
  b += box(232, 18, 0, 26, 26, 7, RED, RED_D, '#8A0009');
  b += topPlane(232, 18, 7, `<path d="M6,18 l5,-6 l5,4 l5,-8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`);
  b += box(160, -52, 0, 24, 24, 7, '#fff', '#ECE6E6', '#DCD5D5');
  b += topPlane(160, -52, 7, `<circle cx="12" cy="12" r="6" fill="none" stroke="${RED}" stroke-width="2.4"/>`);
  // tablet
  b += box(0, 0, 0, 180, 120, 8, '#FFFFFF', '#E6E1E1', '#D2CBCB');
  let screen = `<rect width="164" height="104" rx="3" fill="url(#scr3)"/>`;
  for (let i = 0; i < 6; i++) screen += `<rect x="10" y="${12 + i * 14}" width="${[80, 120, 96, 130, 70, 110][i]}" height="3" rx="1.5" fill="#fff" opacity=".28"/>`;
  b += topPlane(8, 8, 8, screen);
  // floating panels
  const panel = (z, w, h, x, y, inner, op = 0.82) => {
    let s = '';
    // shadow
    s += topPlane(x + 6, y + 6, 8, `<rect width="${w}" height="${h}" rx="3" fill="#000" opacity=".05"/>`);
    s += box(x, y, z, w, h, 2, '#fff', '#F0EBEB', '#E4DEDE', `opacity="${op}"`);
    s += topPlane(x, y, z + 2, inner);
    return s;
  };
  // panel 1: table rows
  let p1 = '';
  for (let i = 0; i < 5; i++) p1 += `<rect x="10" y="${12 + i * 15}" width="70" height="4" rx="2" fill="#DCD4D4"/><rect x="92" y="${12 + i * 15}" width="${[30, 18, 40, 24, 34][i]}" height="4" rx="2" fill="${i === 2 ? RED : T2}"/>`;
  b += panel(42, 150, 90, 15, 15, p1, 0.78);
  // panel 2: KPI cards + donut
  let p2 = '';
  [0, 1, 2].forEach(i => p2 += `<rect x="${8 + i * 38}" y="8" width="32" height="24" rx="2" fill="${i === 0 ? RED : T3}"/><rect x="${13 + i * 38}" y="14" width="${i === 0 ? 14 : 18}" height="3" fill="${i === 0 ? '#fff' : T1}"/>`);
  p2 += `<circle cx="34" cy="62" r="17" fill="none" stroke="${T3}" stroke-width="8"/><circle cx="34" cy="62" r="17" fill="none" stroke="${RED}" stroke-width="8" stroke-dasharray="75 107" transform="rotate(-90 34 62)"/>`;
  p2 += `<rect x="64" y="52" width="50" height="4" rx="2" fill="#DCD4D4"/><rect x="64" y="62" width="36" height="4" rx="2" fill="#DCD4D4"/><rect x="64" y="72" width="44" height="4" rx="2" fill="${T2}"/>`;
  b += panel(82, 126, 90, 30, 18, p2, 0.9);
  // panel 3: bar chart
  let p3 = '';
  [16, 26, 20, 34, 28, 44].forEach((h, i) => p3 += `<rect x="${10 + i * 12}" y="${54 - h}" width="8" height="${h}" fill="${i === 5 ? RED : T2}"/>`);
  p3 += `<rect x="8" y="56" width="74" height="1.4" fill="#DCD4D4"/>`;
  b += panel(122, 92, 66, 60, 26, p3, 0.95);
  // floating glass squares
  b += box(-60, 30, 60, 22, 22, 2, T3, T2, T1, 'opacity=".9"');
  b += box(200, -20, 100, 18, 18, 2, '#fff', '#F0EBEB', '#E4DEDE');
  b += box(-20, -60, 140, 12, 12, 2, T2, T1, RED);
  return svg(b, '#FBF8F8', defs);
}

/* =========================================================
   H4 — Walking together (gradient figures on HSBC red)
   ========================================================= */
function h4() {
  const G = 218;
  const defs = `
  <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F9B9BF"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
  <linearGradient id="fg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F28A93"/><stop offset="1" stop-color="#FCE1E4"/></linearGradient>
  <linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const p = (a, f = 'url(#fg)') => `<polygon points="${a.map(q => q.join(',')).join(' ')}" fill="${f}"/>`;
  const ground = (x, w) => `<rect x="${x - w / 2}" y="${G + 1}" width="${w}" height="1.6" fill="url(#gl)"/>`;
  const standing = x => `
    ${p([[x - 12, G - 50], [x - 1, G - 50], [x - 1, G - 2], [x - 12, G - 2]])}
    ${p([[x + 1, G - 50], [x + 12, G - 50], [x + 12, G - 2], [x + 1, G - 2]])}
    <rect x="${x - 14}" y="${G}" width="13" height="2" fill="#fff"/><rect x="${x + 1}" y="${G}" width="13" height="2" fill="#fff"/>
    <rect x="${x - 21}" y="${G - 90}" width="7" height="36" rx="3" fill="url(#fg2)"/><rect x="${x + 14}" y="${G - 90}" width="7" height="36" rx="3" fill="url(#fg2)"/>
    <path d="M${x - 15},${G - 48} V${G - 86} q0,-6 6,-6 h18 q6,0 6,6 V${G - 48}z" fill="url(#fg)"/>
    <ellipse cx="${x}" cy="${G - 103}" rx="7.5" ry="9" fill="url(#fg)"/>`;
  const walker = x => `
    ${p([[x - 8, G - 52], [x + 1, G - 52], [x - 12, G - 3], [x - 19, G - 3]], 'url(#fg2)')}
    ${p([[x - 21, G - 3], [x - 10, G - 3], [x - 10, G], [x - 23, G]], '#fff')}
    ${p([[x - 2, G - 52], [x + 7, G - 52], [x + 18, G - 3], [x + 11, G - 3]])}
    ${p([[x + 11, G - 3], [x + 23, G - 3], [x + 23, G], [x + 11, G]], '#fff')}
    ${p([[x - 8, G - 94], [x + 7, G - 94], [x + 8, G - 50], [x - 8, G - 50]])}
    ${p([[x - 4, G - 90], [x + 3, G - 90], [x + 2, G - 62], [x - 3, G - 60]], 'url(#fg2)')}
    <circle cx="${x + 1}" cy="${G - 103}" r="7.5" fill="url(#fg)"/>
    <path d="M${x - 7},${G - 107} q8,-9 16,-1 l5,1.5 l-21,1z" fill="#fff"/>`;
  const woman = x => `
    ${p([[x - 6, G - 34], [x - 1, G - 34], [x - 10, G - 3], [x - 15, G - 3]], 'url(#fg2)')}
    ${p([[x - 17, G - 3], [x - 8, G - 3], [x - 8, G], [x - 17, G]], '#fff')}
    ${p([[x + 2, G - 34], [x + 7, G - 34], [x + 15, G - 3], [x + 10, G - 3]])}
    ${p([[x + 10, G - 3], [x + 19, G - 3], [x + 19, G], [x + 10, G]], '#fff')}
    ${p([[x - 7, G - 66], [x + 7, G - 66], [x + 13, G - 32], [x - 12, G - 32]])}
    ${p([[x - 6, G - 95], [x + 6, G - 95], [x + 7, G - 64], [x - 7, G - 64]])}
    <path d="M${x - 2},${G - 93} L${x - 11},${G - 64}" stroke="#fff" stroke-width="1.4"/>
    <rect x="${x - 18}" y="${G - 66}" width="13" height="10" rx="2" fill="none" stroke="#fff" stroke-width="1.6"/>
    ${p([[x - 3, G - 92], [x + 2, G - 92], [x - 2, G - 68], [x - 6, G - 69]], 'url(#fg2)')}
    <circle cx="${x + 1}" cy="${G - 103}" r="7" fill="url(#fg)"/>
    <circle cx="${x - 6}" cy="${G - 108}" r="3.6" fill="url(#fg)"/>`;
  let b = '';
  b += ground(250, 120) + walker(250);
  b += ground(380, 150) + standing(346) + standing(414) + standing(380);
  b += ground(520, 110) + woman(520);
  // sparkle squares
  b += `<rect x="455" y="70" width="8" height="8" fill="#fff" opacity=".85"/><rect x="300" y="52" width="5" height="5" fill="#fff" opacity=".6"/><rect x="560" y="130" width="6" height="6" fill="#fff" opacity=".5"/>`;
  return svg(b, RED, defs);
}

const files = { 'h1-platform.svg': h1(), 'h2-voices.svg': h2(), 'h3-dashboard.svg': h3(), 'h4-figures.svg': h4() };
for (const [n, c] of Object.entries(files)) writeFileSync(`${OUT}/${n}`, c);
console.log('wrote', Object.keys(files).join(', '));
