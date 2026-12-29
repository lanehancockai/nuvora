// The room shell, drawn from myroom.js. Origin is the middle of the floor. N is far, S is near, W is left, E is right.
import * as T from './three.module.min.js';
import { SIZE, WALLS, OPENINGS, POSTS, LOOK } from './myroom.js';

// Every measurement in one flat list, so the app can save it and put a slider on it
const NAMES = { window: 'Window', door: 'Door', closet: 'Closet door', opening: 'Opening' }, nameOf = o => { const same = OPENINGS.filter(q => q.kind === o.kind); return o.name || NAMES[o.kind] + (same.length > 1 ? ' ' + (same.indexOf(o) + 1) : ''); };
export const ROOM = { ...SIZE, colWide: POSTS.left[0], colDeep: POSTS.left[1], pierWide: POSTS.right[0], pierDeep: POSTS.right[1] };
export const ROOM_LABELS = { W: 'Width, far wall', L: 'Length, side walls', H: 'Ceiling height' };
for (const o of OPENINGS) { const n = nameOf(o); ROOM[o.id + 'From'] = o.from; ROOM[o.id + 'Wide'] = o.wide; ROOM[o.id + 'High'] = o.high; Object.assign(ROOM_LABELS, { [o.id + 'From']: `Left corner to ${n.toLowerCase()}`, [o.id + 'Wide']: `${n} width`, [o.id + 'High']: `${n} height` }); if (o.kind === 'window') { ROOM[o.id + 'Sill'] = o.sill; ROOM_LABELS[o.id + 'Sill'] = `Floor to ${n.toLowerCase()} sill`; } }
if (POSTS.left[0]) Object.assign(ROOM_LABELS, { colWide: 'Left post width', colDeep: 'Left post depth' }); if (POSTS.right[0]) Object.assign(ROOM_LABELS, { pierWide: 'Right post width', pierDeep: 'Right post depth' });
const has = k => OPENINGS.find(o => o.kind === k);
export const PARTS = { ...WALLS, floor: 'Floor', ceiling: 'Ceiling and lights', base: 'Baseboards', ...(has('door') ? { door: 'Door' } : {}), ...(has('closet') ? { closet: 'Closet door' } : {}), ...(has('window') ? { window: 'Window' } : {}) };
export const SIDE = { N: 'N', S: 'S', W: 'W', E: 'E', door: has('door')?.wall, closet: has('closet')?.wall, window: has('window')?.wall };
export const TODAY = { N: '#e9e4da', W: '#e9e4da', E: '#e9e4da', Nfin: 'paint', Wfin: 'paint', Efin: 'paint', Nst: '#74452a', Wst: '#74452a', Est: '#74452a', Sst: '#74452a', plank: 'cover', plankColor: '#e9e4da', doorC: '#efeeea', closetC: '#efeeea', trim: '#f4f2ee', floor: 'oak', base: '#f4f2ee', ceiling: '#f5f4f0', smooth: true, lights: 'flat', lightsOn: true, night: false, door: 'closed', ...LOOK };
// The look from the owner's photos and video: stained plywood with strips, deep teal carpet, a glowing ceiling grid
export const WALNUT = { Nfin: 'ply', Efin: 'ply', plank: 'ply', Wfin: 'paint', W: '#ddd3bf', Nst: '#74452a', Est: '#74452a', Sst: '#74452a', Wst: '#74452a', doorC: '#5c3520', closetC: '#5c3520', trim: '#3a2418', base: '#4a2c1b', floor: 'teal', ceiling: '#d3cbbb', smooth: false, lights: 'grid', lightsOn: true };
// From his photo of a studio with brown pin board walls and an oxblood floor
export const CLAY = { Nfin: 'board', Efin: 'board', Wfin: 'board', plank: 'board', Nst: '#84502f', Est: '#84502f', Sst: '#84502f', Wst: '#84502f', doorC: '#d9d2c4', closetC: '#84502f', trim: '#d9d2c4', base: '#5a1a1c', floor: 'oxblood', ceiling: '#3b3a39', smooth: false, lights: 'open', lightsOn: true };
// From his photo of the burgundy and walnut office
export const BURG = { N: '#c9baa2', W: '#c9baa2', E: '#c9baa2', Nfin: 'paint', Efin: 'paint', Wfin: 'paint', plank: 'cover', plankColor: '#c9baa2', doorC: '#3e2115', closetC: '#3e2115', trim: '#efeeea', base: '#e4dccb', floor: 'herring', ceiling: '#d9cfbd', smooth: true, lights: 'none', lightsOn: true };
// From his photos of the red lacquer desk and the black oak desk on a blue rug
export const LACQ = { ...BURG, N: '#a3977f', W: '#a3977f', E: '#a3977f', plankColor: '#a3977f', doorC: '#3f1d12', closetC: '#3f1d12', base: '#b5aa93', floor: 'cream', ceiling: '#b9ae98' };
// From his photo of the red desk in a green room
export const GREEN = { ...BURG, N: '#4c5647', W: '#4c5647', E: '#4c5647', plankColor: '#4c5647', doorC: '#4c5647', closetC: '#4c5647', trim: '#4c5647', base: '#4c5647', floor: 'cream', ceiling: '#3b4238' };
export const LIBR = { ...WALNUT, Nfin: 'walnut', Efin: 'walnut', plank: 'walnut', Wfin: 'paint', W: '#d2c9b8', Nst: '#5c3520', Est: '#5c3520', Sst: '#5c3520', doorC: '#efeeea', trim: '#efeeea', base: '#3b2115', floor: 'herring', ceiling: '#b7b2a7', smooth: true, lights: 'none' };
// From his own color board, laid out the way he laid it out: olive walls, one walnut wall, Chambray Blue underfoot
export const MINE = { ...BURG, N: '#454319', W: '#454319', E: '#454319', plankColor: '#454319', Efin: 'walnut', Est: '#5c2e15', doorC: '#5c2e15', closetC: '#5c2e15', trim: '#5c2e15', base: '#3a1317', floor: 'chambray', ceiling: '#d8cdb9', lights: 'none' };
// From his photo of a 1960s executive office
export const SIXTY = { ...WALNUT, Nfin: 'batten', Efin: 'batten', plank: 'batten', Nst: '#8c5228', Est: '#8c5228', Sst: '#8c5228', Wst: '#8c5228', W: '#c9bfa9', doorC: '#5c3018', closetC: '#5c3018', trim: '#d6ccb8', base: '#2c1a11', floor: 'slate', ceiling: '#c4b9a4', lights: 'none', smooth: true };
// From the seven photos he sent on Dec 27, 2026
const wall = (c, o) => ({ ...BURG, N: c, W: c, E: c, plankColor: c, ...o }), lined = (fin, c, o) => ({ ...WALNUT, Nfin: fin, Efin: fin, Wfin: fin, plank: fin, Nst: c, Est: c, Sst: c, Wst: c, smooth: true, lights: 'none', ...o });
export const OLIVE = lined('grass', '#77693a', { doorC: '#43462a', closetC: '#43462a', trim: '#43462a', base: '#43462a', floor: 'oxblood', ceiling: '#bfa277' });
export const LIBGREEN = wall('#8d7f5c', { doorC: '#566b2c', closetC: '#566b2c', trim: '#566b2c', base: '#566b2c', floor: 'walnut', ceiling: '#8d8468' });
export const TEALST = wall('#a3ad80', { doorC: '#a3ad80', closetC: '#a3ad80', trim: '#c3c9a6', base: '#a3ad80', floor: 'oak', ceiling: '#b9c199' });
export const OAKST = wall('#5e5424', { doorC: '#efeeea', closetC: '#efeeea', trim: '#efeeea', base: '#5e5424', floor: 'herring', ceiling: '#c9c0ae', lights: 'track' });
export const EMER = lined('grass', '#28401c', { doorC: '#48261a', closetC: '#48261a', trim: '#5c3520', base: '#48261a', floor: 'inlay', ceiling: '#3a2418' });
export const TEAK = lined('walnut', '#7e3a1c', { doorC: '#5f2a14', closetC: '#5f2a14', trim: '#4a2012', base: '#3a1a0f', floor: 'carpet', ceiling: '#a79a86' });
export const PANEL = lined('groove', '#5f2814', { doorC: '#4a1d10', closetC: '#4a1d10', trim: '#3a170d', base: '#3a170d', floor: 'cream', ceiling: '#a08a5e' });
export const STAINS = [['Clay brown', '#84502f'], ['Walnut', '#74452a'], ['Walnut', '#5c2e15'], ['Red walnut', '#6d3620'], ['Teak', '#a9662f'], ['Dark walnut', '#5c3520'], ['Rosewood', '#4a2015'], ['Black oak', '#2c2623'], ['Light oak', '#c39a68'], ['Olive', '#77693a'], ['Emerald', '#28401c']];
export const FINISH = { paint: 'Paint', ply: 'Stained plywood with strips', walnut: 'Wood panels in a grid', gloss: 'Dark gloss wood with chrome lines', board: 'Brown pin board', batten: 'Wood panels with light strips, 1960s', groove: 'Narrow wood panels, 1970s', grass: 'Woven grasscloth', lime: 'Limewash plaster', tile: 'Handmade glazed tile', bead: 'Painted tongue and groove' };
export const PAINTS = [['Black', '#17171a'], ['Gray', '#a6a5aa'], ['Charcoal', '#3b3a39'], ['Warm white', '#ece7dc'], ['Bright white', '#f5f4f0'], ['Clay', '#a9765b'], ['Deep brown', '#43342b'], ['Olive', '#5b5d46'], ['Ink blue', '#27343f'], ['Sand', '#c9b99d'], ['Chambray Blue', '#9db0cf'], ['Olive', '#454319'], ['Burgundy', '#3a1317']];
export const FLOORS = { today: 'Weathered planks', oak: 'Light oak', walnut: 'Dark walnut', teal: 'Deep teal carpet', green: 'Forest green carpet', navy: 'Navy carpet', blue: 'Soft blue carpet', cream: 'Cream woven carpet', chambray: 'Chambray Blue carpet', slate: 'Slate gray carpet', carpet: 'Charcoal carpet', herring: 'Oak herringbone', oxblood: 'Glossy oxblood red', inlay: 'Light oak with black lines', terrazzo: 'Terrazzo', concrete: 'Concrete', checker: 'Warm checker stone', stone: 'Travertine tile', clay: 'Terracotta tile', white: 'Pale limed oak' };
const CARPET = { teal: '#1f4a50', green: '#234234', navy: '#1e2a47', blue: '#6f9bb0', cream: '#cfc1a2', chambray: '#9db0cf', slate: '#4a5459', carpet: '#3a3938' };
export const LIGHTS = { tubes: 'Tube lights', grid: 'Glowing ceiling grid', flat: 'Flat panels', track: 'Black track with spots', open: 'Open ceiling with pipes and ducts', none: 'No ceiling lights' };
export const PLANKS = { keep: 'Wood planks', paint: 'Painted planks', cover: 'Smooth painted wall', ply: FINISH.ply, walnut: FINISH.walnut, gloss: FINISH.gloss, board: FINISH.board, batten: FINISH.batten, groove: FINISH.groove, grass: FINISH.grass, lime: FINISH.lime, tile: FINISH.tile, bead: FINISH.bead };

const std = (o) => new T.MeshStandardMaterial({ roughness: .85, shadowSide: T.BackSide, ...o });
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const drawnTex = new Map(); // Drawings are kept so a color change does not redraw every wall
function tex(key, w, h, draw) { if (drawnTex.has(key)) return drawnTex.get(key); if (drawnTex.size > 40) drawnTex.clear(); const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; drawnTex.set(key, t); return t; }

function floorTex(kind, W, L) {
  const P = 90, r = rnd(41);
  return tex(`f${kind}${W}x${L}`, W * P | 0, L * P | 0, (c, w, h) => {
    if (kind === 'terrazzo') {
      c.fillStyle = '#a3a69f'; c.fillRect(0, 0, w, h); for (let i = 0; i < W * L * 70; i++) { c.fillStyle = ['#d9d6cc', '#5f625e', '#8b7a68', '#c4b8a4', '#74807d'][r() * 5 | 0]; const x = r() * w, y = r() * h, s = 1.5 + r() * 6; c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(x + Math.cos(k * 1.26 + r()) * s, y + Math.sin(k * 1.26 + r()) * s); c.fill(); }
      c.strokeStyle = '#4b4d4a66'; c.lineWidth = 1.5; for (let x = 0; x < w; x += P * 2) c.strokeRect(x, -5, P * 2, h + 10); for (let y = 0; y < h; y += P * 2) c.strokeRect(-5, y, w + 10, P * 2); return;
    }
    if (kind === 'inlay') { c.fillStyle = '#c89b62'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const x = r() * w, y = r() * h; c.strokeStyle = r() > .5 ? '#7a4a1c1c' : '#fff0d022'; c.lineWidth = .6 + r() * 1.8; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + r() * 5 - 2, y + 40, x + r() * 5 - 2, y + 90, x + r() * 6 - 3, y + 70 + r() * 160); c.stroke(); } c.fillStyle = '#160f0c'; const a = P * 3, b = P * 6, t = 17; for (let y = 0, k = 0; y < h + a; y += a, k++) { c.fillRect(0, y, w, t); for (let x = k % 2 ? b / 2 : 0; x < w + 1; x += b) c.fillRect(x, y, t, a); } return; }
    if (kind === 'checker') { const q = P * 1.35, nx = Math.max(2, Math.round(w / q)), ny = Math.max(2, Math.round(h / q)), a = w / nx, b = h / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const d = (i + j) % 2; c.fillStyle = d ? ['#a98a68', '#a28362', '#b09170'][r() * 3 | 0] : ['#ece3d2', '#e7ddca', '#f0e8d9'][r() * 3 | 0]; c.fillRect(i * a, j * b, a, b); c.save(); c.beginPath(); c.rect(i * a, j * b, a, b); c.clip(); for (let k = 0; k < 7; k++) { c.strokeStyle = d ? '#6b4d3030' : '#9a826424'; c.lineWidth = .8 + r() * 2.6; const y = (j + r()) * b; c.beginPath(); c.moveTo(i * a, y); c.bezierCurveTo((i + .3) * a, y + r() * 40 - 20, (i + .6) * a, y + r() * 40 - 20, (i + 1) * a, y + r() * 30 - 15); c.stroke(); } c.restore(); c.strokeStyle = '#7a6a5455'; c.lineWidth = 1.2; c.strokeRect(i * a, j * b, a, b); } return; }
    if (kind === 'stone') { const a = P * 2, b = P * 1.32; for (let y = 0, k = 0; y < h; y += b, k++) for (let x = k % 2 ? -a / 2 : 0; x < w; x += a) { c.fillStyle = ['#dcccb0', '#d6c4a6', '#e0d1b7', '#d2bf9f'][r() * 4 | 0]; c.fillRect(x, y, a, b); c.save(); c.beginPath(); c.rect(x, y, a, b); c.clip(); for (let n = 0; n < 12; n++) { const v = y + r() * b; c.strokeStyle = r() > .5 ? '#9a774a22' : '#fff8ea40'; c.lineWidth = 1 + r() * 7; c.beginPath(); c.moveTo(x, v); c.bezierCurveTo(x + a * .3, v + r() * 14 - 7, x + a * .7, v + r() * 14 - 7, x + a, v + r() * 8 - 4); c.stroke(); } for (let n = 0; n < 26; n++) { c.fillStyle = '#7d5f3c40'; c.beginPath(); c.ellipse(x + r() * a, y + r() * b, 1 + r() * 4, .8 + r() * 1.3, 0, 0, 7); c.fill(); } c.restore(); c.strokeStyle = '#8e7a5c88'; c.lineWidth = 1.6; c.strokeRect(x, y, a, b); } return; }
    if (kind === 'clay') { const q = P * .82; for (let y = 0; y < h; y += q) for (let x = 0; x < w; x += q) { c.fillStyle = ['#b0653f', '#a85d39', '#ba7049', '#a15734', '#b46b47'][r() * 5 | 0]; c.fillRect(x, y, q, q); const g = c.createRadialGradient(x + q * r(), y + q * r(), 0, x + q / 2, y + q / 2, q * .8); g.addColorStop(0, '#e6a57a30'); g.addColorStop(1, '#5a241018'); c.fillStyle = g; c.fillRect(x, y, q, q); c.strokeStyle = '#d6c0a2'; c.lineWidth = 4; c.strokeRect(x, y, q, q); } return; }
    if (kind === 'white') { const q = P * .5; for (let y = 0; y < h; y += q) for (let x = -r() * 340; x < w;) { const l = 300 + r() * 260; c.fillStyle = ['#e2d7c5', '#ddd1bd', '#e7ddcd', '#d8cbb5'][r() * 4 | 0]; c.fillRect(x, y, l, q); for (let n = 0; n < 9; n++) { c.strokeStyle = '#8d755524'; c.lineWidth = .7 + r() * 1.4; const v = y + r() * q; c.beginPath(); c.moveTo(x + r() * l * .5, v); c.lineTo(x + l * (.5 + r() * .5), v + r() * 4 - 2); c.stroke(); } c.strokeStyle = '#8a765a70'; c.lineWidth = 1.1; c.strokeRect(x, y, l, q); x += l; } return; }
    if (kind === 'herring') { const a = 26, b = a * 5, set = ['#a5743f', '#98693a', '#ae7d47', '#8f6134']; c.fillStyle = '#6e4a28'; c.fillRect(0, 0, w, h); c.save(); c.rotate(Math.PI / 4); const m = Math.ceil((w + h) / a) + 8; // Boards step along the diagonal, one across and one down
      for (let i = -m; i < m; i++) for (let j = -m; j < m; j++) { const k = ((i - j) % 10 + 10) % 10; if (k !== 0 && k !== 5) continue; const v = k === 5, x = i * a, y = j * a, bw = v ? a : b, bh = v ? b : a, px = v ? x : x, py = v ? y : y; const cx = (px - py) * .707, cy = (px + py) * .707; if (cx < -b * 1.5 || cx > w + b * 1.5 || cy < -b * 1.5 || cy > h + b * 1.5) continue; c.fillStyle = set[r() * 4 | 0]; c.fillRect(px, py, bw, bh); for (let n = 0; n < 5; n++) { c.fillStyle = r() > .5 ? '#3d200c22' : '#ffe9c41a'; const q = r() * a; if (v) c.fillRect(px + q, py, 1.2, bh); else c.fillRect(px, py + q, bw, 1.2); } c.strokeStyle = '#3a200e88'; c.lineWidth = 1.2; c.strokeRect(px, py, bw, bh); } c.restore(); return; }
    if (kind === 'oxblood') { c.fillStyle = '#5e1719'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 40 + r() * 160, g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, r() > .5 ? '#ffffff08' : '#00000012'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(x - s, y - s, 2 * s, 2 * s); } return; }
    if (kind === 'concrete' || CARPET[kind]) {
      c.fillStyle = CARPET[kind] || '#a5a29c'; c.fillRect(0, 0, w, h);
      if (CARPET[kind]) for (let i = 0; i < 90000; i++) { c.fillStyle = r() > .5 ? '#ffffff12' : '#0000001c'; c.fillRect(r() * w, r() * h, 2, 2); }
      else for (let i = 0; i < 500; i++) { const x = r() * w, y = r() * h, s = 30 + r() * 150, g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, r() > .5 ? '#ffffff0e' : '#00000010'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(x - s, y - s, 2 * s, 2 * s); }
      return;
    }
    const set = { today: ['#8a7b6b', '#7a6b5c', '#9a8b79', '#837464', '#918170', '#6f6154'], oak: ['#c6a47a', '#cfae86', '#bd9a70', '#c9a880'], walnut: ['#5a3f2d', '#634632', '#4e3626', '#6b4d38'] }[kind];
    const ph = P * .5;
    for (let y = 0, row = 0; y < h; y += ph, row++) for (let x = -r() * 340; x < w;) {
      const pw = 260 + r() * 130; c.fillStyle = set[r() * set.length | 0]; c.fillRect(x, y, pw, ph);
      c.save(); c.beginPath(); c.rect(x, y, pw, ph); c.clip();
      for (let i = 0; i < 26; i++) { const gy = y + r() * ph, d = r() > .5; c.strokeStyle = kind === 'today' ? (d ? '#3d31263a' : '#d9cbb52e') : (d ? '#2a180c22' : '#fff3dc1c'); c.lineWidth = .6 + r() * 2.2; const gx = x + r() * pw * .7; c.beginPath(); c.moveTo(gx, gy); c.bezierCurveTo(gx + 40, gy + r() * 6 - 3, gx + 90, gy + r() * 6 - 3, gx + 60 + r() * 220, gy + r() * 4 - 2); c.stroke(); }
      c.restore(); c.strokeStyle = '#1c140e80'; c.lineWidth = 1.2; c.strokeRect(x, y, pw, ph); x += pw;
    }
  });
}
const plankTex = (W, H, paint) => tex(`p${paint}${W}x${H}`, W * 100, H * 100, (c, w, h) => {
  const r = rnd(23), set = ['#64524a', '#6d5a50', '#59483f', '#715f55', '#5f4e45', '#67564e'];
  for (let x = 0; x < w;) {
    const b = 58 + r() * 40, cut = r() > .5 ? h * (.25 + r() * .5) : 0; c.fillStyle = paint ? (r() > .5 ? '#fff' : '#f3f3f3') : set[r() * set.length | 0]; c.fillRect(x, 0, b, h);
    c.save(); c.beginPath(); c.rect(x, 0, b, h); c.clip();
    for (let i = 0; i < 34; i++) { const gx = x + r() * b, y0 = r() * h; c.strokeStyle = paint ? '#0000000c' : (r() > .45 ? '#2a1d1738' : '#c2a99a26'); c.lineWidth = .6 + r() * 1.8; c.beginPath(); c.moveTo(gx, y0); c.bezierCurveTo(gx + r() * 14 - 7, y0 + 90, gx + r() * 14 - 7, y0 + 190, gx + r() * 8 - 4, y0 + 120 + r() * 420); c.stroke(); }
    const dark = paint ? '#00000040' : '#1d1512';
    for (let i = 0; i < 2; i++) if (r() > .35) { let gx = x + b * (.3 + r() * .4), y = r() * h; c.strokeStyle = dark; c.lineWidth = 1.6; c.beginPath(); c.moveTo(gx, y); for (let k = 0; k < 9; k++) c.lineTo(gx += r() * 9 - 4.5, y += 12 + r() * 14); c.stroke(); }
    c.fillStyle = dark; for (const y of cut ? [10, cut - 12, cut + 12, h - 10] : [10, h - 10]) for (const k of [10, b - 10]) { c.beginPath(); c.arc(x + k, y, 3, 0, 7); c.fill(); }
    if (cut) c.fillRect(x, cut - 1, b, 2.4); c.fillRect(x, 0, 2.4, h); c.restore(); x += b;
  }
});
// Wood sheets drawn pale, so any stain color can be laid over them
const woodTex = (fin, len, H) => tex(`w${fin}${len.toFixed(2)}x${H}`, len * 80 | 0, H * 80 | 0, (c, w, h) => {
  if (fin === 'board') { const q = rnd(83); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < len * H * 420; i++) { c.fillStyle = q() > .45 ? `rgba(60,25,5,${.05 + q() * .13})` : 'rgba(255,240,215,.16)'; c.fillRect(q() * w, q() * h, 1 + q() * 3, 1 + q() * 1.4); } c.fillStyle = 'rgba(50,20,5,.4)'; for (let x = 320; x < w - 20; x += 320) c.fillRect(x, 0, 1.6, h); return; }
  if (fin === 'lime') { const q = rnd(47); c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, w, h); for (let i = 0; i < len * H * 9; i++) { const x = q() * w, y = q() * h, s = 18 + q() * 95; c.save(); c.translate(x, y); c.rotate(q() * 3.2); c.scale(1, .34 + q() * .3); const k = c.createRadialGradient(0, 0, 0, 0, 0, s); const lt = q() > .5; k.addColorStop(0, lt ? 'rgba(255,255,255,.14)' : 'rgba(110,80,50,.045)'); k.addColorStop(1, lt ? 'rgba(255,255,255,0)' : 'rgba(110,80,50,0)'); c.fillStyle = k; c.fillRect(-s, -s, 2 * s, 2 * s); c.restore(); } return; }
  if (fin === 'tile') { const q = rnd(77), s = 27; c.fillStyle = '#cfc8ba'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { const v = 205 + q() * 50 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x + 1, y + 1, s - 2, s - 2); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x + 2, y + 2, (s - 5) * (.4 + q() * .6), 4 + q() * 9); } return; }
  if (fin === 'bead') { c.fillStyle = '#fbfbfb'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 24) { c.fillStyle = 'rgba(40,28,14,.3)'; c.fillRect(x, 0, 2, h); c.fillStyle = 'rgba(40,28,14,.1)'; c.fillRect(x + 2, 0, 3, h); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x - 3, 0, 2, h); } return; }
  if (fin === 'grass') { const q = rnd(29); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < len * H * 60; i++) { const y = q() * h, x = q() * w - 60, l = 30 + q() * 200; c.strokeStyle = q() > .42 ? `rgba(20,14,0,${.05 + q() * .17})` : `rgba(255,250,225,${.1 + q() * .25})`; c.lineWidth = .6 + q() * 1.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + q() * 2 - 1); c.stroke(); } c.fillStyle = 'rgba(20,14,0,.16)'; for (let x = 240; x < w - 20; x += 240) c.fillRect(x, 0, 1.4, h); return; }
  const r = rnd(61), sheet = (fin === 'groove' ? .62 : fin === 'ply' || fin === 'batten' ? 4 : fin === 'walnut' ? 2 : 1.3) * 80; c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += sheet) { c.save(); c.beginPath(); c.rect(x, 0, sheet, h); c.clip(); c.fillStyle = `rgba(40,15,0,${r() * .16})`; c.fillRect(x, 0, sheet, h);
    for (let i = 0; i < sheet * 1.1; i++) { const gx = x + r() * sheet, y0 = r() * h - 60, d = 80 + r() * 330, b = r() * 8 - 4; c.strokeStyle = `rgba(45,16,0,${.03 + r() * .09})`; c.lineWidth = .5 + r() * 1.5; c.beginPath(); c.moveTo(gx, y0); c.bezierCurveTo(gx + b, y0 + d * .3, gx - b, y0 + d * .6, gx + b * .5, y0 + d); c.stroke(); }
    for (let k = 0; k < sheet / 90; k++) { const cx = x + sheet * (.2 + r() * .6), top = r() * h * .8, n = 5 + r() * 5; for (let i = 1; i < n; i++) { c.strokeStyle = `rgba(45,16,0,${.07 + r() * .07})`; c.lineWidth = 1 + r(); c.beginPath(); c.moveTo(cx - i * 5, top + 260); c.quadraticCurveTo(cx - i * 3, top + 60 - i * 4, cx, top - i * 15); c.quadraticCurveTo(cx + i * 3, top + 60 - i * 4, cx + i * 5, top + 260); c.stroke(); } }
    if (fin === 'ply') for (let i = 0; i < 9; i++) { const bx = x + r() * sheet, y = r() * h, s = 50 + r() * 130, g = c.createRadialGradient(bx, y, 0, bx, y, s); g.addColorStop(0, 'rgba(40,14,0,.15)'); g.addColorStop(1, 'rgba(40,14,0,0)'); c.fillStyle = g; c.fillRect(bx - s, y - s, 2 * s, 2 * s); }
    c.restore(); }
  c.fillStyle = 'rgba(15,5,0,.8)'; if (fin === 'groove') for (let x = sheet; x < w - 4; x += sheet) c.fillRect(x - 1.5, 0, 3, h); if (fin === 'walnut') { for (let x = sheet; x < w - 4; x += sheet) c.fillRect(x - 1, 0, 2.4, h); for (const k of [1, 2]) c.fillRect(0, h * k / 3 - 1, w, 2.4); }
});
const tileTex = (W, L) => tex(`t${W}x${L}`, W * 70 | 0, L * 70 | 0, (c, w, h) => {
  const r = rnd(5); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < W * L * 26; i++) { c.strokeStyle = r() > .5 ? '#00000014' : '#0000000b'; c.lineWidth = 1; c.beginPath(); const a = r() * 6; c.ellipse(r() * w, r() * h, 3 + r() * 8, 3 + r() * 6, a, 0, 2 + r() * 3); c.stroke(); }
  c.strokeStyle = '#00000048'; c.lineWidth = 1.4; for (let x = 0, k = 0; x < w; x += 70, k++) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); for (let y = k % 2 * 35; y < h; y += 70) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70, y); c.stroke(); } }
});
const streetTex = night => tex('s' + night, 1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, 290); if (night) { g.addColorStop(0, '#080a10'); g.addColorStop(1, '#131720'); } else { g.addColorStop(0, '#a9c3d8'); g.addColorStop(1, '#e6ecee'); }
  c.fillStyle = g; c.fillRect(0, 0, w, h); const r = rnd(12);
  c.fillStyle = night ? '#0c0e10' : '#7d8878'; for (let x = 0; x < w; x += 26) { const t = 20 + r() * 34; c.beginPath(); c.arc(x, 285, t, 0, 7); c.fill(); }
  for (const [x, bw, bh, col] of [[90, 210, 58, '#b9b2a6'], [420, 150, 46, '#8f6f5f'], [700, 240, 62, '#a9adb0']]) { c.fillStyle = night ? '#15171b' : col; c.fillRect(x, 290 - bh, bw, bh); c.fillStyle = night ? '#d8c58a' : '#4d565c'; if (night) c.globalAlpha = .55; for (let k = 20; k < bw - 20; k += 46) c.fillRect(x + k, 290 - bh * .62, 18, bh * .32); c.globalAlpha = 1; }
  c.fillStyle = night ? '#11150f' : '#7f9168'; c.fillRect(0, 288, w, 46); c.fillStyle = night ? '#1c1d20' : '#777a7c'; c.fillRect(0, 332, w, 66); c.fillStyle = night ? '#6a5f35' : '#d9c46a'; c.fillRect(0, 363, w, 3);
  c.fillStyle = night ? '#0f130e' : '#8b9c72'; c.fillRect(0, 398, w, 30); c.fillStyle = night ? '#17181a' : '#96989a'; c.fillRect(0, 426, w, 90);
});

const PROUD = { ply: .07, batten: .07, gloss: .03 }; // How far the strips stand off the wall, in feet
export function buildRoom(R, S) {
  const root = new T.Group(), walls = {}, solid = [], keep = [], { W, L, H } = R, base = std({ color: S.base, roughness: .7 }), trim = std({ color: S.trim, roughness: .5 }), black = std({ color: '#1c1c1d', roughness: .5 }), leaf = std({ color: S.doorC, roughness: .5 }), leaf2 = std({ color: new T.Color(S.doorC).multiplyScalar(.88), roughness: .6 });
  let part = ''; const put = (g, w, h, d, u, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.userData.part = part; o.position.set(u, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  // On every wall, u starts at the left corner as you face it from inside. z = 0 is the wall itself and + comes into the room
  const LEN = { N: W, S: W, W: L, E: L }, AT = { N: [-W / 2, -L / 2, 0], E: [W / 2, -L / 2, -Math.PI / 2], S: [W / 2, L / 2, Math.PI], W: [-W / 2, L / 2, Math.PI / 2] }, spotOn = (k, u, out = 0) => ({ N: { x: -W / 2 + u, z: -L / 2 + out }, S: { x: W / 2 - u, z: L / 2 - out }, W: { x: -W / 2 + out, z: L / 2 - u }, E: { x: W / 2 - out, z: -L / 2 + u } })[k];
  const holesOn = k => OPENINGS.filter(o => o.wall === k).map(o => { const a = R[o.id + 'From'], b = Math.min(LEN[k] - .1, a + R[o.id + 'Wide']), y0 = o.kind === 'window' ? R[o.id + 'Sill'] : 0; return { o, a, b, y0, y1: Math.min(H - .1, y0 + R[o.id + 'High']) }; });
  const face = (g, len, m, holes = []) => { // One wall surface, seen only from inside the room, with holes cut for doors and windows
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len, H); s.lineTo(0, H); s.lineTo(0, 0); for (const { a, b, y0, y1 } of holes) { const p = new T.Path(); p.moveTo(a, y0); p.lineTo(a, y1); p.lineTo(b, y1); p.lineTo(b, y0); p.lineTo(a, y0); s.holes.push(p); }
    const geo = new T.ShapeGeometry(s), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / len, uv.getY(i) / H); const o = new T.Mesh(geo, m); o.userData.part = part; o.receiveShadow = o.castShadow = true; g.add(o);
  };
  const skin = (fin, paint, stain, len) => fin === 'paint' ? std({ color: paint }) : std({ color: stain, map: woodTex(fin, len, H), roughness: fin === 'gloss' ? .16 : fin === 'tile' ? .22 : fin === 'lime' ? .98 : fin === 'board' || fin === 'grass' ? 1 : .55 });
  // Thin strips over the seams, or chrome lines, stopping at doors and windows
  const cut = (a, b, gaps) => { let out = [[a, b]]; for (const [p, q] of gaps) out = out.flatMap(([m, n]) => q <= m || p >= n ? [[m, n]] : [[m, p], [q, n]].filter(([e, f]) => f - e > .05)); return out; };
  const strips = (t, fin, stain, len, holes, from = 0, to = len) => {
    if (fin !== 'ply' && fin !== 'gloss' && fin !== 'batten') return; const bat = fin === 'batten', ply = fin === 'ply' || bat, m = ply ? std({ color: bat ? new T.Color(stain).lerp(new T.Color('#e0a860'), .6) : new T.Color(stain).multiplyScalar(.66), roughness: .5 }) : std({ color: '#c9ccce', metalness: 1, roughness: .2 }), wd = ply ? .14 : .04, th = PROUD[fin], us = [];
    for (let u = from; u < to - .3; u += ply ? 4 : 2.6) us.push(u + wd / 2); us.push(to - wd / 2); for (const u of us) for (const [y0, y1] of cut(.34, H, holes.filter(k => u > k[0] - .1 && u < k[1] + .1).map(k => [k[2], k[3]]))) put(t, wd, y1 - y0, th, u, (y0 + y1) / 2, th / 2, m);
    if (ply && !bat) for (const y of [2, H - .07]) for (const [a, b] of cut(from, to, holes.filter(k => y > k[2] && y < k[3]).map(k => [k[0], k[1]]))) put(t, b - a, wd, th, (a + b) / 2, y, th / 2, m);
  };
  const skirting = (t, a, b, z = .035) => { const was = part; part = 'base'; if (b > a) put(t, b - a, .34, .07, (a + b) / 2, .17, z, base); part = was; };

  // Floor and ceiling
  const f = new T.Mesh(new T.PlaneGeometry(W, L), std({ map: floorTex(S.floor, W, L), roughness: CARPET[S.floor] ? 1 : S.floor === 'oxblood' ? .24 : S.floor === 'checker' || S.floor === 'stone' ? .38 : .62 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; f.userData.part = 'floor'; root.add(f);
  const ceil = new T.Mesh(new T.PlaneGeometry(W, L), std({ color: S.lights === 'open' ? '#262524' : S.ceiling, map: S.smooth || S.lights === 'open' ? null : tileTex(W, L), roughness: .95 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; ceil.castShadow = ceil.receiveShadow = true; ceil.userData.part = part = 'ceiling'; root.add(ceil); const up = new T.Group(); root.add(up);

  // The four walls, each with its own doors, windows and openings
  for (const k of ['N', 'W', 'E', 'S']) {
    const g = new T.Group(), t = new T.Group(), [gx, gz, ry] = AT[k], len = LEN[k], holes = holesOn(k), fin = k === 'S' ? (['paint', 'cover', 'keep'].includes(S.plank) ? 'paint' : S.plank) : S[k + 'fin'], paint = k === 'S' ? S.plankColor : S[k], gaps = holes.map(q => [q.a - .22, q.b + .22, q.y0 - (q.y0 ? .1 : 0), q.y1 + .22]); g.position.set(gx, 0, gz); g.rotation.y = ry; g.add(t); g.userData.trim = t; walls[k] = g; root.add(g);
    part = k; face(g, len, k === 'S' && (S.plank === 'keep' || S.plank === 'paint') ? std({ color: S.plank === 'keep' ? '#ffffff' : S.plankColor, map: plankTex(W, H, S.plank === 'paint'), roughness: .8 }) : skin(fin, paint, S[k + 'st'], len), holes.filter(q => q.o.kind !== 'closet'));
    const e0 = k === 'N' ? R.colWide : 0, e1 = k === 'N' ? len - R.pierWide : len; strips(t, fin, S[k + 'st'], len, gaps, e0, e1); let at = e0; for (const q of holes.filter(q => !q.y0).sort((a, b) => a.a - b.a)) { skirting(t, at, q.a - .22); at = q.b + .22; } skirting(t, at, e1);
    if (k === 'N') for (const [wide, deep, a, n] of [[R.colWide, R.colDeep, 0, 'the left post'], [R.pierWide, R.pierDeep, len - R.pierWide, 'the right post']]) if (wide > .05 && deep > .05) { put(t, wide, H, deep, a + wide / 2, H / 2, deep / 2, skin(fin, paint, S.Nst, 1.2)); skirting(t, a, a + wide, deep + .035); solid.push({ name: n, ...spotOn('N', a + wide / 2, deep / 2), w: wide, d: deep }); }
    for (const { o, a, b, y0, y1 } of holes) {
      const w = b - a, mid = (a + b) / 2, D = .5, m = o.kind === 'door' || o.kind === 'closet' ? trim : trim, plane = (pw, ph, u, y, z, rx, r2, mm) => { const q = new T.Mesh(new T.PlaneGeometry(pw, ph), mm); q.userData.part = part; q.position.set(u, y, z); q.rotation.set(rx, r2, 0); q.receiveShadow = true; t.add(q); }; part = o.kind === 'opening' ? k : o.kind;
      if (o.kind === 'window') {
        plane(w, D, mid, y0, -D / 2, -Math.PI / 2, 0, m); plane(w, D, mid, y1, -D / 2, Math.PI / 2, 0, m); plane(D, y1 - y0, a, (y0 + y1) / 2, -D / 2, 0, Math.PI / 2, m); plane(D, y1 - y0, b, (y0 + y1) / 2, -D / 2, 0, -Math.PI / 2, m);
        const n = Math.max(1, Math.round(w / 3.2)); for (const y of [y0 + .06, y1 - .06]) put(t, w, .12, .12, mid, y, -D + .06, m); for (let i = 0; i <= n; i++) put(t, .12, y1 - y0, .12, clamp1(a + w * i / n, a + .06, b - .06), (y0 + y1) / 2, -D + .06, m); put(t, w + .3, .1, .2, mid, y0 - .05, .1, m);
        const glass = new T.Mesh(new T.PlaneGeometry(w, y1 - y0), new T.MeshStandardMaterial({ color: S.night ? '#10141a' : '#dfeaf0', transparent: true, opacity: S.night ? .35 : .1, roughness: .05, metalness: .2 })); glass.position.set(mid, (y0 + y1) / 2, -D + .06); glass.userData.part = 'window'; t.add(glass); continue;
      }
      for (const u of [a - .11, b + .11]) put(t, .22, y1 + .22, .1, u, (y1 + .22) / 2, .05, m); put(t, w, .22, .1, mid, y1 + .11, .05, m);
      if (o.kind === 'closet') { const c = std({ color: S.closetC, roughness: .5 }); put(t, w, y1, .06, mid, y1 / 2, .03, c); put(t, .02, y1, .01, mid, y1 / 2, .064, black); for (const s of [-.25, .25]) { const q = new T.Mesh(new T.SphereGeometry(.07, 16, 12), std({ color: '#b08d45', metalness: .8, roughness: .3 })); q.position.set(mid + s, 3, .14); q.userData.part = part; t.add(q); } }
      else { const hall = new T.Mesh(new T.PlaneGeometry(w + 3, y1 + 1), new T.MeshBasicMaterial({ color: S.night ? '#2b2a2c' : '#8a8680' })), hf = new T.Mesh(new T.PlaneGeometry(w + 3, 2.5), new T.MeshBasicMaterial({ color: S.night ? '#241f1b' : '#6b6055' })); hall.position.set(mid, y1 / 2 + .5, -2.5); g.add(hall); hf.rotation.x = -Math.PI / 2; hf.position.set(mid, 0, -1.25); t.add(hf); }
      if (o.kind === 'door') { const door = new T.Group(); door.position.set(a, 0, .06); door.rotation.y = S.door === 'open' ? -1.75 : 0; t.add(door); put(door, w, y1, .12, w / 2, y1 / 2, 0, leaf); for (const x of [.28, .72]) for (const [y, h] of [[.9, .2], [.62, .3], [.24, .32]]) for (const z of [-.062, .062]) put(door, w * .32, y1 * h * .82, .008, w * x, y1 * y, z, leaf2); for (const z of [-.16, .16]) { const q = new T.Mesh(new T.SphereGeometry(.1, 16, 12), black); q.position.set(w - .24, 3, z); q.userData.part = 'door'; door.add(q); } }
      if (o.kind !== 'opening') keep.push({ name: `the ${nameOf(o).toLowerCase()} swing`, ...spotOn(k, mid, w / 2), w, d: w }); else keep.push({ name: 'the ' + nameOf(o).toLowerCase(), ...spotOn(k, mid, .8), w: k === 'N' || k === 'S' ? w : 1.6, d: k === 'N' || k === 'S' ? 1.6 : w });
    }
  }

  // Ceiling lights
  const lit = S.lightsOn && S.lights !== 'none', em = c => new T.MeshBasicMaterial({ color: S.lightsOn ? c : '#c9c9c4', toneMapped: false });
  const spot = (x, z, tx, tz, c, p, ang, pen, sh) => { const l = new T.SpotLight(c, p, 0, ang, pen, 2); l.position.set(x, H - .35, z); l.target.position.set(tx, 0, tz); root.add(l, l.target); if (sh) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0004; l.shadow.normalBias = .03; l.shadow.radius = 5; l.shadow.camera.near = .4; } };
  part = 'ceiling'; if (S.lights === 'tubes') for (const k of [-1, 1]) { const z = k * 2.02; put(up, 1.25, .25, 4, 0, H - .125, z, std({ color: '#f0f0ee' })); put(up, 1.15, .03, 3.9, 0, H - .26, z, em(k < 0 ? '#fbfff4' : '#f4fbff')).castShadow = false; if (lit) spot(0, z, 0, z, '#fbfaf6', 72, 1.45, .6, 1); }
  part = 'ceiling';
  if (S.lights === 'grid') { const p = put(up, W, .02, L, 0, H - .05, 0, em('#f6e3c3')), bar = std({ color: '#4a2c1b', roughness: .4 }); p.castShadow = false; const nx = Math.round(W / 3), nz = Math.round(L / 2.4); for (let i = 0; i <= nx; i++) put(up, .13, .16, L, -W / 2 + W * i / nx, H - .12, 0, bar).castShadow = false; for (let i = 0; i <= nz; i++) put(up, W, .16, .13, 0, H - .12, -L / 2 + L * i / nz, bar).castShadow = false; if (lit) for (const k of [-1, 1]) spot(0, k * L / 4, 0, k * L / 4, '#ffead0', 74, 1.45, .6, 1); }
  if (S.lights === 'open') { const bar = std({ color: '#cfccc4', roughness: .5 }), duct = std({ color: '#8d9092', metalness: .7, roughness: .4 }); for (let x = -W / 2 + 2; x < W / 2; x += 2) put(up, .07, .05, L, x, H - .62, 0, bar).castShadow = false; for (let z = -L / 2 + 4; z < L / 2; z += 4) put(up, W, .05, .07, 0, H - .62, z, bar).castShadow = false;
    const pipe = (rr, len, x, y, z, along, mm) => { const o = new T.Mesh(new T.CylinderGeometry(rr, rr, len, 18), mm); if (along) o.rotation.x = Math.PI / 2; else o.rotation.z = Math.PI / 2; o.position.set(x, y, z); o.userData.part = part; up.add(o); }; pipe(.24, L, W * .2, H - .28, 0, 1, duct); pipe(.05, L, -W * .22, H - .2, 0, 1, black); pipe(.05, L, -W * .25, H - .2, 0, 1, black); pipe(.07, W, 0, H - .14, L * .2, 0, duct); pipe(.05, W, 0, H - .14, -L * .28, 0, bar);
    for (const x of [-W * .25, W * .25]) for (const z of [-L / 4, L / 4]) { const c = new T.Mesh(new T.CylinderGeometry(.16, .16, .3, 20), black); c.position.set(x, H - .6, z); c.userData.part = part; up.add(c); const e = new T.Mesh(new T.CircleGeometry(.13, 20), em('#ffe3ba')); e.rotation.x = Math.PI / 2; e.position.set(x, H - .755, z); up.add(e); if (lit) { spot(x, z, x, z, '#ffdcb0', 30, 1.35, .7, x < 0 ? z < 0 : z > 0); } } }
  if (S.lights === 'flat') for (const k of [-1, 1]) { const z = k * L / 4; put(up, 2, .08, 4, 0, H - .04, z, em('#fffaf0')).castShadow = false; if (lit) spot(0, z, 0, z, '#fff0dc', 72, 1.45, .6, 1); }
  if (S.lights === 'track') { put(up, .12, .1, L * .7, 0, H - .05, 0, black); for (let i = 0; i < 6; i++) { const z = (i - 2.5) * L * .125, side = i % 2 ? 1 : -1, tx = side * W * .42, tz = z + (i < 3 ? -2 : 2), h = new T.Group(); h.position.set(0, H - .35, z); h.lookAt(new T.Vector3(tx, 2, tz)); const c = new T.Mesh(new T.CylinderGeometry(.13, .13, .45, 18), black); c.rotation.x = Math.PI / 2; c.userData.part = part; h.add(c); const e = new T.Mesh(new T.CircleGeometry(.11, 18), em('#ffe3ba')); e.position.z = .228; h.add(e); up.add(h); if (lit) spot(0, z, tx, tz, '#ffd9a8', 60, .8, .8, i === 1 || i === 4); } }

  // Daylight comes from the side of the first window, and each wall with a window looks out on a street
  const wins = OPENINGS.filter(o => o.kind === 'window'), OUT = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }, first = wins[0], [ox, oz] = OUT[first?.wall || 'W'], big = Math.max(W, L) * .95;
  if (!S.night) { const sun = new T.DirectionalLight('#fff1d8', first ? 1.5 : .5); sun.position.set(ox * 20 + oz * 7, 15, oz * 20 + ox * -7); sun.castShadow = true; const c = sun.shadow.camera; c.left = c.bottom = -big; c.right = c.top = big; c.near = 1; c.far = 70; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .04; root.add(sun); if (first) { const sky = new T.PointLight('#dfe8f0', 14, 0, 2), p = spotOn(first.wall, R[first.id + 'From'] + R[first.id + 'Wide'] / 2, .8); sky.position.set(p.x, H * .55, p.z); root.add(sky); } }
  root.add(new T.HemisphereLight(S.lights === 'grid' && lit ? '#fff4e8' : S.night ? '#cfd3de' : '#ffffff', '#d6d0c8', .6 * (S.night ? .3 : .95) + (lit ? (S.lights === 'track' ? .5 : S.lights === 'grid' ? .6 : S.night ? 1.25 : .85) : 0)));
  const street = new T.Group(); root.add(street); for (const k of new Set(wins.map(o => o.wall))) { const [x, z] = OUT[k], q = new T.Mesh(new T.PlaneGeometry(90, 45), new T.MeshBasicMaterial({ map: streetTex(S.night) })); q.position.set(x * (W / 2 + 24), 1.5, z * (L / 2 + 24)); q.rotation.y = AT[k][2]; street.add(q); }

  // Where somebody walks in, and where blinds and curtains go
  const d = has('door') || has('opening'), p = d ? spotOn(d.wall, R[d.id + 'From'] + R[d.id + 'Wide'] / 2, 1) : { x: W / 2 - 1.5, z: L / 2 - 1 }, start = { x: p.x, z: p.z, yaw: Math.atan2(p.x, p.z) }, win = first && { wall: first.wall, at: ['N', 'S'].includes(first.wall) ? spotOn(first.wall, R[first.id + 'From'] + R[first.id + 'Wide'] / 2).x : spotOn(first.wall, R[first.id + 'From'] + R[first.id + 'Wide'] / 2).z, wide: R[first.id + 'Wide'], sill: R[first.id + 'Sill'] };
  const proud = { N: PROUD[S.Nfin] || 0, W: PROUD[S.Wfin] || 0, E: PROUD[S.Efin] || 0, S: PROUD[S.plank] || 0 }; return { root, walls, up, street, solid, keep, proud, start, win };
}
const clamp1 = (v, a, b) => Math.min(Math.max(v, a), b);
