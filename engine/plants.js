// Plants drawn from the three photos the owner sent on Dec 28, 2026. furniture.js hands over its drawing helpers.
export function plantPieces({ T, mat, add, rod, tube, rnd, art, cyl }) {
  const P = Math.PI, UP = new T.Vector3(0, 1, 0), V = (...a) => new T.Vector3(...a), GROUP = 'Plants from your photos';
  // One leaf: starts at the stem, runs out along z, and droops. shape(t) is how wide it is along its length.
  function blade(L, w, shape, { up = .3, droop = 1.2, fold = .25, wave = 0, n = 14 } = {}) {
    const p = [], uv = [], ix = [], m = 4; let y = 0, z = 0;
    for (let k = 0; k <= n; k++) { const t = k / n, a = up - droop * t; if (k) { y += Math.sin(a) * L / n; z += Math.cos(a) * L / n; } for (let j = 0; j <= m; j++) { const u = j / m * 2 - 1, x = u * w / 2 * shape(t); p.push(x, y + Math.abs(x) * fold + Math.sin(t * 9 + u * 2) * wave * Math.abs(u), z); uv.push(j / m, t); } }
    for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) { const a = k * (m + 1) + j, b = a + m + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  // Many copies of one leaf in a single object, each a slightly different green
  function leaves(g, geo, m, L, r, vary = .3) {
    const o = new T.InstancedMesh(geo, m, L.length), q = new T.Matrix4(), c = new T.Color(); L.forEach(([p, rot, s], k) => { q.compose(p, rot, V(s, s, s)); o.setMatrixAt(k, q); const v = 1 - vary / 2 + r() * vary; o.setColorAt(k, c.setRGB(v * (.94 + r() * .16), v, v * .92)); }); o.castShadow = o.receiveShadow = true; g.add(o); return o;
  }
  const aim = (yaw, pitch, roll = 0) => new T.Quaternion().setFromEuler(new T.Euler(-pitch, yaw, roll, 'YXZ'));
  const lathe = (g, pts, m) => { m.side = T.DoubleSide; return add(g, new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 48), m, 0, 0, 0); };
  const soil = (g, r, y, c = '#2a1f18') => cyl(g, r, r, .02, 0, y, 0, mat(c, 1), 36);
  const green = (map, rough = .5, o = {}) => mat('#ffffff', rough, 0, { map, side: T.DoubleSide, ...o });
  // Drawn at its own size, then fitted to the width, depth, and height the owner sets
  const fitted = draw => (g, i, m) => { const s = new T.Group(); draw(s, m); g.add(s); const b = new T.Box3().setFromObject(s, true); s.scale.set(i.w / 2 / Math.max(-b.min.x, b.max.x), i.h / b.max.y, i.d / 2 / Math.max(-b.min.z, b.max.z)); };
  const striped = (base, dark, vein, slant = 26) => art(256, 512, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const r = rnd(12); for (let y = -40; y < h + 40; y += 7) { c.strokeStyle = r() > .5 ? dark : 'rgba(255,255,220,.10)'; c.lineWidth = 1 + r() * 3; for (const q of [0, w]) { c.beginPath(); c.moveTo(w / 2, y + slant); c.lineTo(q, y - slant); c.stroke(); } } c.strokeStyle = vein; c.lineWidth = 9; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); });
  // The glossy oxblood crock with a speckled lip
  function crock(g, m, R, H) {
    m.roughness = .13; m.metalness = .08; m.map = art(512, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); const r = rnd(17); for (let k = 0; k < 240; k++) { c.fillStyle = r() > .4 ? 'rgba(10,0,8,.07)' : 'rgba(255,190,190,.10)'; c.fillRect(r() * w, r() * h, 30 + r() * 160, 1 + r() * 4); } });
    lathe(g, [[.001, .01], [R * .93, .01], [R * .98, H * .05], [R, H * .15], [R, H * .7], [R * .97, H * .8], [R * .86, H * .87], [R * .84, H * .9]], m);
    const lip = mat('#ffffff', .22, .1, { map: art(512, 64, (c, w, h) => { c.fillStyle = '#2b2730'; c.fillRect(0, 0, w, h); const r = rnd(5); for (let k = 0; k < 900; k++) { c.fillStyle = ['#6d7284', '#8f93a0', '#3b1420', '#191720'][r() * 4 | 0]; c.globalAlpha = .5; c.fillRect(r() * w, r() * h, 2 + r() * 9, 1 + r() * 4); } }) });
    lathe(g, [[R * .84, H * .89], [R * .85, H * .92], [R * .93, H * .98], [R * .95, H], [R * .91, H], [R * .82, H * .92], [R * .8, H * .8]], lip);
  }
  // A ring of soft pointed leaves around one stalk, the way an umbrella tree grows
  function whorls(g, geo, m, L, r, n = 8, k = 1) { const out = []; for (const [p, dir] of L) { const base = new T.Quaternion().setFromUnitVectors(UP, V(...dir).normalize()), a0 = r() * 6, s = k * (.8 + r() * .35); for (let j = 0; j < n; j++) out.push([V(...p), base.clone().multiply(aim(a0 + j * 2 * P / n + r() * .2, (r() - .5) * .35)), s * (.82 + r() * .3)]); } leaves(g, geo, m, out, r, .42); }
  const leaflet = t => Math.sin(P * Math.min(1, .06 + t ** 1.35 * .94)) ** .75;
  function heads(g, bark, ends, r, count, R) { // Small stalks around the end of each branch, one ring of leaves on each
    const out = [], stalk = mat('#5f7a3c', .7); for (const [e, k = 1] of ends) for (let j = 0; j < Math.round(count * k); j++) { const a = j * 2.4 + r(), t = r(), h = .9 - t * 1.25, s = Math.sqrt(1 - Math.min(.98, h * h)), d = [Math.cos(a) * s, h, Math.sin(a) * s], q = R * k * (.6 + r() * .55), p = [e[0] + d[0] * q, e[1] + d[1] * q * .8, e[2] + d[2] * q]; rod(g, e, p, .008, stalk); out.push([p, [d[0] * .55, 1, d[2] * .55]]); } return out;
  }

  return {
    paradise: { name: 'Bird of paradise, oxblood pot', group: GROUP, w: 2.9, d: 2.9, h: 4.2, color: '#4a0f1b', colors: [['Oxblood', '#4a0f1b'], ['Black', '#1b1a1c'], ['Olive', '#4d4a22'], ['Deep teal', '#143f45'], ['Cream', '#dcd3c0'], ['Clay', '#8f4a30']], build: fitted((g, m) => {
      const r = rnd(23), st = mat('#5d8a3a', .5), base = mat('#7b6a45', .7); crock(g, m, .56, 1.05); soil(g, .46, .9); const L = [];
      for (let k = 0; k < 11; k++) { const a = k * 2.4 + .4, low = k > 7, h = low ? 1.75 + r() * .5 : 2.5 + r() * 1.05, R = low ? .75 : .3 + r() * .35, b = [Math.cos(a) * .12, .88, Math.sin(a) * .12], e = [Math.cos(a) * R, h, Math.sin(a) * R]; tube(g, [b, [b[0] * 1.3 + e[0] * .12, 1 + (h - 1) * .45, b[2] * 1.3 + e[2] * .12], [e[0] * .62, 1 + (h - 1) * .8, e[2] * .62], e], low ? .02 : .032, k % 4 ? st : base); L.push([V(...e), aim(P / 2 - a + (r() - .5) * .5, .15 + r() * .35, (r() - .5) * .7), low ? .62 : .85 + r() * .35]); }
      leaves(g, blade(1.35, .5, t => Math.sin(P * Math.min(1, .1 + t * .9)) ** .6, { up: .75, droop: 2.1, fold: .34, wave: .02, n: 18 }), green(striped('#47742f', 'rgba(20,50,10,.35)', '#9db866', 34), .38), L, r);
    }) },
    crock: { name: 'Oxblood glazed pot, empty', group: GROUP, w: 1, d: 1, h: .85, on: 'top', color: '#4a0f1b', colors: [['Oxblood', '#4a0f1b'], ['Black', '#1b1a1c'], ['Olive', '#4d4a22'], ['Deep teal', '#143f45'], ['Cream', '#dcd3c0'], ['Clay', '#8f4a30']], build: fitted((g, m) => { crock(g, m, .5, .85); soil(g, .4, .1, '#2a0a10'); }) },
    twistytree: { name: 'Twisting umbrella tree', group: GROUP, w: 3.4, d: 2.8, h: 6.2, color: '#7c6a5e', build: fitted((g, m) => {
      const r = rnd(31), bark = mat('#6a5644', .9), dark = mat('#43382c', .9); m.roughness = .85; lathe(g, [[.001, .01], [.36, .01], [.48, .1], [.62, .36], [.67, .62], [.67, .76], [.62, .76], [.6, .6]], m); soil(g, .61, .64);
      const peb = []; for (let k = 0; k < 170; k++) { const a = r() * 6.3, q = Math.sqrt(r()) * .56; peb.push([V(Math.cos(a) * q, .67 + r() * .03, Math.sin(a) * q), aim(r() * 6, r() * 6), .7 + r() * .7]); } leaves(g, new T.SphereGeometry(.036, 7, 5), mat('#4a3428', .8), peb, r, .5);
      for (const [a, b] of [[.3, .3], [1.6, .26], [3, .34], [4.3, .28], [5.4, .3]]) tube(g, [[0, .98, 0], [Math.cos(a) * b * .6, .86, Math.sin(a) * b * .6], [Math.cos(a) * b, .64, Math.sin(a) * b]], .04, bark); tube(g, [[0, .7, 0], [.02, 1, 0], [.03, 1.2, .02]], .085, bark);
      tube(g, [[0, 1.1, 0], [-.18, 1.9, .06], [-.3, 2.9, .02], [-.2, 3.7, -.1], [.06, 4.5, -.12], [.04, 5, -.05], [-.3, 5.35, .02]], .036, bark); tube(g, [[.03, 1.1, 0], [.42, 1.7, .1], [.72, 2.5, .05], [.8, 3.2, -.05], [1.12, 3.75, -.1], [1.08, 4.35, -.05]], .034, bark);
      tube(g, [[-.02, 1, .03], [-.5, 1.6, .2], [-.62, 2.1, .25], [-.36, 2.6, .24]], .026, dark); tube(g, [[.05, 1.1, .04], [.7, 1.55, .3], [1.16, 2, .32], [1.12, 2.7, .28]], .024, dark); tube(g, [[.8, 3.2, -.05], [.78, 3.6, .1], [.62, 4, .14]], .022, dark); tube(g, [[.05, 4.6, -.12], [.3, 4.8, .1]], .018, dark);
      const L = heads(g, bark, [[[-.32, 5.35, .02], 1.2], [[.32, 4.8, .1], .7], [[1.08, 4.35, -.05], 1.1], [[.62, 4, .14], .7], [[1.12, 2.72, .28], .9], [[.76, 2.75, .05], .7], [[-.36, 2.65, .24], 1], [[-.28, 3, .02], .9], [[-.2, 2.1, .1], .8], [[.25, 1.65, .1], .8], [[-.5, 1.7, .2], .6]], r, 8, .4);
      whorls(g, blade(.31, .125, leaflet, { up: .12, droop: .75, fold: .2, n: 7 }), green(striped('#3f6a2c', 'rgba(10,40,5,.28)', '#7f9f52', 40), .35), L, r, 8);
    }) },
    pinebonsai: { name: 'Little pine bonsai, clay pot', group: GROUP, w: .85, d: .7, h: 1.1, on: 'top', color: '#8a5746', build: fitted((g, m) => {
      const r = rnd(9), bark = mat('#4b382c', .95); m.roughness = .85; lathe(g, [[.001, .005], [.17, .005], [.2, .03], [.225, .13], [.225, .15], [.21, .3], [.185, .42], [.165, .42], [.16, .36]], m); for (let k = 0; k < 26; k++) { const a = k * 2 * P / 26, o = cyl(g, .011, .009, .115, Math.cos(a) * .214, .078, Math.sin(a) * .214, m, 6); o.rotation.set(Math.sin(a) * .16, 0, -Math.cos(a) * .16); } soil(g, .165, .37);
      tube(g, [[.02, .36, 0], [-.015, .46, .01], [.05, .54, 0], [.03, .6, -.01]], .022, bark); const ends = [[-.2, .66, .02], [-.13, .74, -.03], [.05, .74, .02], [.12, .72, -.04], [-.03, .7, .07], [.07, .47, .05]]; for (const e of ends) tube(g, [e[1] < .5 ? [.0, .4, 0] : [.04, .57, 0], [e[0] * .55 + .015, (e[1] + .57) / 2 - .02, e[2] * .5], e], .009, bark);
      const L = []; for (const e of ends) for (let t = 0; t < 4; t++) { const c = V(e[0] + (r() - .5) * .09, e[1] + r() * .05, e[2] + (r() - .5) * .09); for (let k = 0; k < 42; k++) { const a = r() * 6.3, s = .1 + r() * .75; L.push([c, new T.Quaternion().setFromUnitVectors(UP, V(Math.cos(a) * s, 1 - s * .5, Math.sin(a) * s).normalize()), .75 + r() * .5]); } }
      const n = new T.ConeGeometry(.0035, .2, 3, 1, true); n.translate(0, .1, 0); leaves(g, n, mat('#4f7a3a', .7), L, r, .5);
    }) },
    umbrellatree: { name: 'Umbrella tree, white pot', group: GROUP, w: 3.6, d: 3.4, h: 5.8, color: '#e8e2d6', build: fitted((g, m) => {
      const r = rnd(47), bark = mat('#ffffff', .95, 0, { map: art(128, 256, (c, w, h) => { c.fillStyle = '#a58d70'; c.fillRect(0, 0, w, h); const q = rnd(6); for (let k = 0; k < 420; k++) { c.fillStyle = q() > .5 ? 'rgba(60,42,28,.35)' : 'rgba(225,208,180,.4)'; c.fillRect(q() * w, q() * h, 3 + q() * 14, 1 + q() * 3); } }) }), limb = mat('#8a7354', .9);
      m.roughness = .8; lathe(g, [[.001, .01], [.48, .01], [.6, .32], [.63, .5], [.56, 1.3], [.5, 1.3], [.5, 1.1]], m); soil(g, .51, 1.15); tube(g, [[0, 1.1, 0], [.02, 1.8, .01], [-.02, 2.5, 0]], .115, bark);
      const ends = [[[-.75, 4.05, .2], 1.05], [[-.95, 3.55, -.35], .9], [[-.1, 4.75, -.2], 1.2], [[.45, 4.45, .35], 1.05], [[.95, 3.95, -.1], 1], [[.6, 3.3, .55], .9], [[-.25, 3.35, .6], .9], [[.3, 3.8, -.75], .9]]; ends.forEach(([e], k) => tube(g, [[0, 2.35, 0], [e[0] * .32, 2.6 + (e[1] - 2.6) * .4, e[2] * .32], [e[0] * .72, 2.6 + (e[1] - 2.6) * .78, e[2] * .72], e], k % 3 ? .03 : .045, limb));
      whorls(g, blade(.62, .24, leaflet, { up: -.05, droop: 1.15, fold: .28, n: 9 }), green(striped('#35612a', 'rgba(8,32,5,.3)', '#86a35a', 40), .33), heads(g, limb, ends, r, 5, .42), r, 7);
    }) },
    monstera: { name: 'Monstera, concrete pot', group: GROUP, w: 3.2, d: 3, h: 2.9, color: '#7d766d', build: fitted((g, m) => {
      const r = rnd(13), st = mat('#587f3b', .55); m.roughness = .92; lathe(g, [[.001, .01], [.55, .01], [.56, .04], [.56, .24], [.5, .24], [.5, .28], [.56, .3], [.57, .85], [.52, .85], [.51, .7]], m); soil(g, .52, .74);
      const map = art(512, 512, (c, w, h) => { // A heart with deep cuts from the edge and a few holes by the middle
        c.beginPath(); c.moveTo(w / 2, 60); c.bezierCurveTo(330, -30, 520, 40, 505, 210); c.bezierCurveTo(500, 360, 360, 440, w / 2, 510); c.bezierCurveTo(152, 440, 12, 360, 7, 210); c.bezierCurveTo(-8, 40, 182, -30, w / 2, 60); c.fillStyle = '#3c6d2d'; c.fill(); c.globalCompositeOperation = 'source-atop'; c.strokeStyle = 'rgba(190,220,130,.55)'; const ribs = [[95, 50], [165, 165], [250, 275], [340, 380], [420, 455]];
        c.lineWidth = 5; for (const [y, e] of ribs) for (const q of [-1, 1]) { c.beginPath(); c.moveTo(w / 2, y); c.quadraticCurveTo(w / 2 + q * 130, (y + e) / 2 - 6, w / 2 + q * 270, e); c.stroke(); } c.lineWidth = 9; c.beginPath(); c.moveTo(w / 2, 40); c.lineTo(w / 2, 500); c.stroke();
        c.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 4; k++) for (const q of [-1, 1]) { const y = (ribs[k][0] + ribs[k + 1][0]) / 2, e = (ribs[k][1] + ribs[k + 1][1]) / 2; c.beginPath(); c.moveTo(w / 2 + q * 105, y + (e - y) * .35); c.quadraticCurveTo(w / 2 + q * 180, y + (e - y) * .5 - 11, w / 2 + q * 275, e - 12); c.lineTo(w / 2 + q * 275, e + 12); c.quadraticCurveTo(w / 2 + q * 180, y + (e - y) * .5 + 11, w / 2 + q * 105, y + (e - y) * .35); c.fill(); c.beginPath(); c.ellipse(w / 2 + q * 42, y + 6, 15, 6, q * .5, 0, 7); c.fill(); }
      }); map.flipY = false; const L = [];
      for (let k = 0; k < 15; k++) { const a = k * 2.4 + .2, o = k / 15, R = .35 + (1 - o) * .85 + r() * .15, h = 1.15 + o * 1.5 + r() * .25, e = [Math.cos(a) * R, h, Math.sin(a) * R], b = [Math.cos(a) * .15, .72, Math.sin(a) * .15]; tube(g, [b, [b[0] + e[0] * .22, .75 + (h - .75) * .62, b[2] + e[2] * .22], [e[0] * .8, h * .98 + .05, e[2] * .8], e], .022, st); L.push([V(...e), aim(P / 2 - a + (r() - .5) * .5, -.15 - (1 - o) * .3, (r() - .5) * .5), .72 + r() * .4]); }
      leaves(g, blade(1.05, 1.02, () => 1, { up: .35, droop: 1.05, fold: .16, n: 12 }), green(map, .33, { alphaTest: .5 }), L, r);
    }) },
    fernbowl: { name: 'Blue star fern, white bowl', group: GROUP, w: 1.9, d: 1.8, h: 1.15, on: 'top', color: '#f0ebe1', build: fitted((g, m) => {
      const r = rnd(29); m.roughness = .4; lathe(g, [[.001, .005], [.2, .005], [.36, .1], [.45, .28], [.45, .42], [.38, .6], [.35, .6], [.4, .42]], m); soil(g, .38, .5);
      const map = art(256, 512, (c, w, h) => { c.fillStyle = '#54805a'; c.strokeStyle = '#54805a'; c.lineCap = 'round'; for (let k = 0; k < 9; k++) for (const q of [-1, 1]) { const y = 50 + k * 47, l = 108 * Math.sin(P * (.22 + k / 9 * .7)); c.lineWidth = 27; c.beginPath(); c.moveTo(w / 2, y); c.quadraticCurveTo(w / 2 + q * l * .55, y + 12, w / 2 + q * l, y + 44); c.stroke(); } c.lineWidth = 26; c.beginPath(); c.moveTo(w / 2, 40); c.lineTo(w / 2, 490); c.stroke(); c.strokeStyle = '#a9bd7a'; c.lineWidth = 6; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, 490); c.stroke(); }); map.flipY = false; const L = [];
      for (let k = 0; k < 34; k++) { const a = k * 2.4, o = k / 34; L.push([V(Math.cos(a) * .16, .52, Math.sin(a) * .16), aim(P / 2 - a + (r() - .5) * .4, .1 + o * .75 + r() * .2, (r() - .5) * .7), .72 + r() * .35]); }
      leaves(g, blade(.82, .4, () => 1, { up: .6, droop: 1.5, fold: .12, wave: .03, n: 14 }), green(map, .55, { alphaTest: .5 }), L, r);
    }) },
  };
}
