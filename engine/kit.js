// Shared drawing tools. All sizes are in feet. y is up, x runs along the TV wall, z runs from the big window to the TV.
import * as T from './three.module.min.js';
export { T };

export const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const rad = d => d * Math.PI / 180;

/* ---------- Pictures drawn in code, used as surfaces ---------- */
const drawn = new Map();
export function art(key, w, h, draw) {
  if (drawn.has(key)) return drawn.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; drawn.set(key, t); return t;
}
// Pale grain, so the color of the piece shows through
const grain = () => art('grain', 512, 512, (c, w, h) => {
  const r = rnd(19); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 620; k++) { const y = r() * h, x = r() * w - 100; c.strokeStyle = `rgba(50,20,0,${.05 + r() * .13})`; c.lineWidth = .5 + r() * 1.6; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 80, y + r() * 5 - 2, x + 170, y + r() * 5 - 2, x + 120 + r() * 300, y + r() * 4 - 2); c.stroke(); }
});
const fuzz = () => art('fuzz', 256, 256, (c, w, h) => { const r = rnd(7); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = r() > .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.4)'; c.fillRect(r() * w, r() * h, 2, 2); } });
const weave = () => art('weave', 128, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? 'rgba(60,35,10,.34)' : 'rgba(60,35,10,.1)'; c.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); } });
const cane = () => art('cane', 128, 128, (c, w, h) => { c.fillStyle = '#d9b36c'; c.fillRect(0, 0, w, h); c.fillStyle = '#6d4a1f'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.beginPath(); c.arc(x * 16 + 8, y * 16 + 8, 4.6, 0, 7); c.fill(); } });
const holes = () => art('holes', 128, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#777'; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.beginPath(); c.arc(x * 8 + 4, y * 8 + 4, 2.2, 0, 7); c.fill(); } });
const knit = () => art('knit', 128, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.fillStyle = (x + y) % 2 ? 'rgba(50,25,5,.2)' : 'rgba(50,25,5,.05)'; c.fillRect(x * 8, y * 8, 7, 7); } });
const MAPS = { grain, fuzz, weave, cane, holes, knit };

/* ---------- Materials, shared between pieces ---------- */
const mats = new Map(), glows = [], shiny = []; let env = null, envK = 2;
// Metals mirror the room more strongly than everything else
export function setEnv(tex, k) { env = tex; envK = k; for (const m of shiny) { if (m.envMap !== tex) { m.envMap = tex; m.needsUpdate = true; } m.envMapIntensity = k; } }
// tile is how many feet one repeat of the picture covers
export function M(color, rough = .75, metal = 0, o = {}) {
  const key = `${color}|${rough}|${metal}|${o.map || ''}|${o.tile || ''}|${o.op ?? ''}|${o.two || ''}|${o.em || ''}`;
  if (mats.has(key)) return mats.get(key);
  const m = new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  if (o.map) { m.map = MAPS[o.map](); m.userData.tile = o.tile || 1; }
  if (o.op !== undefined) { m.transparent = true; m.opacity = o.op; m.depthWrite = false; }
  if (o.two) m.side = T.DoubleSide; if (o.em) { m.emissive = new T.Color(o.em); m.emissiveIntensity = o.ei ?? .5; }
  if (metal > .3) { shiny.push(m); m.envMap = env; m.envMapIntensity = envK; } mats.set(key, m); return m;
}
export const wood = (c, tile = 2.2, rough = .55) => M(c, rough, 0, { map: 'grain', tile });
export const cloth = (c, tile = 1) => M(c, .95, 0, { map: 'fuzz', tile });
export const pic = (key, w, h, draw, rough = .85) => { const k = 'pic' + key + rough; if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ map: art(key, w, h, draw), roughness: rough })); return mats.get(k); };
// A surface that glows. kind is 'lamp', 'can' or 'screen'. off is its color when the light is out.
export function G(on, kind = 'lamp', off = '#e9dfcb', power = 1) {
  const key = `g${on}${kind}${off}${power}`; if (mats.has(key)) return mats.get(key);
  const m = new T.MeshStandardMaterial({ color: off, roughness: .8, emissive: on, emissiveIntensity: 0, side: T.DoubleSide }); m.userData = { kind, power, glow: true }; glows.push(m); mats.set(key, m); return m;
}
const solo = new Set(); let lastLevel = {};
export function setGlow(level) { lastLevel = level; for (const L of [glows, solo]) for (const m of L) m.emissiveIntensity = (level[m.userData.kind] ?? 0) * m.userData.power * (m.userData.mul ?? 1); }
// Give one lamp its own brightness and color, apart from every other lamp of its kind
export function dim(g, mul, color) { g.children.forEach(o => { const m = o.material; if (!m?.userData.glow || !['lamp', 'ball'].includes(m.userData.kind)) return; const c = m.clone(); c.userData = { ...m.userData, mul, solo: true }; if (color) { c.emissive.set(color); if (mul) c.color.set(color); } c.emissiveIntensity = (lastLevel[c.userData.kind] ?? 0) * c.userData.power * mul; solo.add(c); o.material = c; }); }
export const BLACK = M('#18181a', .5, .2), CHROME = M('#d4d6d8', .18, 1), STEEL = M('#a9adb0', .34, .85), BRASS = M('#c39a45', .24, .95), GLASS = M('#dfeaea', .06, 0, { op: .28, two: 1 }), WHITE = M('#efece5', .55);

/* ---------- The builder. Every shape lands in one mesh per material, so big rooms stay quick ---------- */
const V = new T.Vector3(), N3 = new T.Matrix3(), UP = new T.Vector3(0, 1, 0);
export class B {
  constructor() { this.m = new T.Matrix4(); this.st = []; this.bk = new Map(); this.lamps = []; this.aims = []; }
  // Draw fn inside a moved and turned frame
  at(x, y, z, fn, ry = 0, rx = 0, rz = 0, s = 1) {
    this.st.push(this.m.clone()); this.m.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s))); fn(); this.m = this.st.pop(); return this;
  }
  add(geo, mat, mx) {
    let k = this.bk.get(mat); if (!k) this.bk.set(mat, k = { p: [], n: [], u: [], i: [] });
    const P = geo.attributes.position, Q = geo.attributes.normal, U = geo.attributes.uv, tile = mat.userData.tile, base = k.p.length / 3, M4 = mx ? this.m.clone().multiply(mx) : this.m; N3.getNormalMatrix(M4);
    let long = 0; if (tile) { geo.computeBoundingBox(); const b = geo.boundingBox, d = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z]; long = d.indexOf(Math.max(...d)); }
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = Q.getX(i), ny = Q.getY(i), nz = Q.getZ(i);
      if (tile) { // Lay the picture by real size, with grain along the longest side
        const c = [x, y, z], a = [Math.abs(nx), Math.abs(ny), Math.abs(nz)], f = a.indexOf(Math.max(...a)), r = [0, 1, 2].filter(q => q !== f), u = r.includes(long) ? long : r[0], v = r.find(q => q !== u); k.u.push(c[u] / tile, c[v] / tile);
      } else k.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
      V.set(x, y, z).applyMatrix4(M4); k.p.push(V.x, V.y, V.z); V.set(nx, ny, nz).applyMatrix3(N3).normalize(); k.n.push(V.x, V.y, V.z);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) k.i.push(base + geo.index.getX(i)); else for (let i = 0; i < P.count; i++) k.i.push(base + i);
    geo.dispose(); return this;
  }
  put(geo, mat, x, y, z) { geo.translate(x, y, z); return this.add(geo, mat); }
  // Boxes and cylinders stand on y
  box(w, h, d, x, y, z, m) { return this.put(new T.BoxGeometry(w, h, d), m, x, y + h / 2, z); }
  cyl(r1, r2, h, x, y, z, m, seg = 20) { return this.put(new T.CylinderGeometry(r1, r2, h, seg), m, x, y + h / 2, z); }
  ball(r, x, y, z, m, sx = 1, sy = 1, sz = 1, seg = 18) { const g = new T.SphereGeometry(r, seg, Math.ceil(seg * .7)); g.scale(sx, sy, sz); return this.put(g, m, x, y, z); }
  disc(r, x, y, z, m, seg = 32) { const g = new T.CircleGeometry(r, seg); g.rotateX(-Math.PI / 2); return this.put(g, m, x, y, z); }
  // A picture lying flat, or standing and facing +z
  flat(w, d, x, y, z, m) { const g = new T.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); return this.put(g, m, x, y, z); }
  card(w, h, x, y, z, m) { return this.put(new T.PlaneGeometry(w, h), m, x, y + h / 2, z); }
  // A box with round edges, for cushions and molded parts
  soft(w, h, d, x, y, z, m, r = .1, n = 2) {
    r = Math.min(r, w / 2.02, h / 2.02, d / 2.02); const s = 2 * n + 1, g = new T.BoxGeometry(1, 1, 1, s, s, s), P = g.attributes.position, Q = g.attributes.normal, H = [w / 2, h / 2, d / 2], v = [0, 0, 0], q = [0, 0, 0];
    for (let i = 0; i < P.count; i++) {
      for (let a = 0; a < 3; a++) { const j = Math.round((P.getComponent(i, a) + .5) * s); v[a] = j <= n ? -H[a] + r * j / n : H[a] - r * (s - j) / n; q[a] = Math.min(Math.max(v[a], -H[a] + r), H[a] - r); }
      const e = v.map((c, a) => c - q[a]), l = Math.hypot(...e) || 1; P.setXYZ(i, q[0] + e[0] / l * r, q[1] + e[1] / l * r, q[2] + e[2] / l * r); Q.setXYZ(i, e[0] / l, e[1] / l, e[2] / l);
    }
    return this.put(g, m, x, y + h / 2, z);
  }
  // A plump square pillow standing on y
  pillow(w, h, d, x, y, z, m) {
    const g = new T.SphereGeometry(1, 28, 20), P = g.attributes.position, U = g.attributes.uv, pw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
    for (let i = 0; i < P.count; i++) { let a = P.getX(i), b = P.getY(i), c = P.getZ(i); const X = pw(a, .55), Y = pw(b, .55), k = 1 - Math.min(1, Math.max(Math.abs(X), Math.abs(Y))) ** 3 * .9; P.setXYZ(i, X * w / 2, Y * h / 2, c * d / 2 * (.35 + .65 * k)); U.setXY(i, X / 2 + .5, Y / 2 + .5); }
    g.computeVertexNormals(); return this.put(g, m, x, y + h / 2, z);
  }
  rod(a, b, r, m, r2 = r, seg = 10) {
    const p = new T.Vector3(...a), q = new T.Vector3(...b), l = p.distanceTo(q), g = new T.CylinderGeometry(r2, r, l, seg); return this.add(g, m, new T.Matrix4().compose(p.clone().lerp(q, .5), new T.Quaternion().setFromUnitVectors(UP, q.sub(p).normalize()), new T.Vector3(1, 1, 1)));
  }
  tube(pts, r, m, closed = false, seg = 8, per = 8, tension = .5) { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed, 'catmullrom', tension); return this.add(new T.TubeGeometry(c, pts.length * per, r, seg, closed), m); }
  // pts are [radius, height] pairs from the bottom up
  lathe(pts, m, x = 0, y = 0, z = 0, seg = 32) { return this.put(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg), m, x, y, z); }
  // A flat outline in x and y, given depth along z
  slab(pts, d, m, x = 0, y = 0, z = 0, curve = 8) { const s = pts instanceof T.Shape ? pts : new T.Shape(pts.map(p => new T.Vector2(...p))); return this.put(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: curve }), m, x, y, z - d / 2); }
  torus(R, r, x, y, z, m, seg = 28, rx = 0) { const g = new T.TorusGeometry(R, r, 8, seg); g.rotateX(rx); return this.put(g, m, x, y, z); }
  // Where light comes from when lamps are on
  lamp(x, y, z, color = '#ffc27a', power = 1, halo = 1, shaped = 0) { const p = new T.Vector3(x, y, z).applyMatrix4(this.m); this.lamps.push({ x: p.x, y: p.y, z: p.z, color, power, halo, shaped }); return this; }
  // A light that throws a beam from here toward there
  aim(a, b, o = {}) { const p = new T.Vector3(...a).applyMatrix4(this.m), q = new T.Vector3(...b).applyMatrix4(this.m); this.aims.push({ p, q, color: '#fff', power: 1, angle: .5, pen: .6, ...o }); return this; }
  done() {
    const g = new T.Group();
    for (const [mat, k] of this.bk) {
      const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(k.p, 3)); e.setAttribute('normal', new T.Float32BufferAttribute(k.n, 3)); e.setAttribute('uv', new T.Float32BufferAttribute(k.u, 2)); e.setIndex(k.i);
      const o = new T.Mesh(e, mat); o.castShadow = (!mat.transparent && !mat.userData.glow && !mat.userData.clear) || !!mat.userData.shade; o.receiveShadow = !mat.userData.glow; g.add(o);
    }
    g.userData.lamps = this.lamps; g.userData.aims = this.aims; return g;
  }
}
// Shapes are owned by a piece, colors are shared, so only shapes are thrown away
export function free(g) { g.traverse(o => { o.geometry?.dispose(); if (o.material?.userData.solo) { solo.delete(o.material); o.material.dispose(); } }); g.removeFromParent(); }

/* ---------- Bits that many pieces share ---------- */
export const SPINES = ['#3b2f2a', '#7a2f26', '#2b3a46', '#cfc4ad', '#1e1e20', '#5a5a3c', '#8b6b45', '#e2ddd0', '#a33a36', '#3f5f73'];
// A row of upright books from x = 0 to the right, backs at z
export function books(b, w, h, d, seed, set = SPINES, lean = 0) {
  const r = rnd(seed); let u = 0; for (; ;) { const t = .07 + r() * .075, H = h * (.8 + r() * .2); if (u + t > w) break; b.at(u + t / 2 - w / 2, 0, 0, () => { const c = M(set[r() * set.length | 0], .8); b.box(t - .008, H, d * (.82 + r() * .16), 0, 0, 0, c); if (r() > .45) b.box(t * .6, H * .16, .004, 0, H * (.55 + r() * .2), d / 2 + .001, M(r() > .5 ? '#e8dcc0' : '#c39a45', .7)); }, 0, 0, u > w - t * 2.4 ? lean : 0); u += t; }
}
export function stack(b, list, w, d, seed = 3) { const r = rnd(seed); let y = 0; for (const c of list) { const h = .07 + r() * .05; b.at(0, y, 0, () => { b.box(w, h, d, 0, 0, 0, M(c, .75)); b.box(w - .02, h - .025, .01, 0, .012, d / 2 - .004, M('#efe9da', .9)); }, (r() - .5) * .3); y += h; } return y; }
const leafGeo = (curl = .3, wide = .45) => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(wide, .4, 0, 1); s.quadraticCurveTo(-wide, .4, 0, 0); const g = new T.ShapeGeometry(s, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -curl * p.getY(i) ** 2 + .2 * Math.abs(p.getX(i))); g.computeVertexNormals(); return g; };
export function leaf(b, x, y, z, ry, rx, s, m, wide = .45, curl = .3) { const g = leafGeo(curl, wide); b.at(x, y, z, () => b.add(g, m), ry, rx, 0, s); }
// Pine sprigs packed into a shape. f gives a place and a direction for each one
export function pine(b, n, seed, f, len = .32, dark = '#22402c', light = '#355b3c') {
  const r = rnd(seed), a = M(dark, .9, 0, { two: 1 }), c = M(light, .9, 0, { two: 1 });
  for (let k = 0; k < n; k++) { const q = f(r, k), g = new T.ConeGeometry(len * .3, len, 4, 1, true); b.at(q.x, q.y, q.z, () => { g.translate(0, len / 2, 0); b.add(g, r() > .45 ? a : c); }, q.a, q.t, 0, .7 + r() * .6); }
}
export const lips = (w, h, r) => { const s = new T.Shape(), a = w / 2, k = Math.min(r, a, h / 2); s.moveTo(-a + k, 0); s.lineTo(a - k, 0); s.quadraticCurveTo(a, 0, a, k); s.lineTo(a, h - k); s.quadraticCurveTo(a, h, a - k, h); s.lineTo(-a + k, h); s.quadraticCurveTo(-a, h, -a, h - k); s.lineTo(-a, k); s.quadraticCurveTo(-a, 0, -a + k, 0); return s; };
