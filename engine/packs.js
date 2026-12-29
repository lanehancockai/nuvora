// Instruments, stools, Persian rugs, candles and people, drawn with the kit.js builder and wrapped so they work like every other piece.
// Names get a g_ in front, so nothing here can take the place of a piece that already exists.
import { T, B, setGlow } from './kit.js';
import { GEAR } from './gear.js';
import { STOOLS } from './stools.js';
import { PEOPLE } from './people.js';

const TYPE = { 'Persian rugs': 'rugs', 'Lights and candles': 'lamps', Seats: 'chairs', Stools: 'chairs', 'Tables and touches': 'decor', 'People and cameras': 'film' }, SKIP = new Set(['fx30', 'tripodcam']);
export const PACK = {}, PACKTYPE = {}, PACKCATS = { music: 'Music', people: 'People' };
function wrap(t, k, type) {
  const id = 'g_' + t; PACKTYPE[id] = type; PACK[id] = { name: k.name, group: k.folk ? 'People' : k.group || 'Stools', w: k.w, d: k.d, h: k.h, ...(k.on ? { on: k.on } : {}), ...(k.y !== undefined ? { y: k.y } : {}), ...(k.color ? { color: k.color } : {}), ...(k.cols ? { colors: k.cols.map((c, n) => ['Color ' + (n + 1), c]) } : {}), ...(k.surf && !k.on ? { surface: 1 } : {}), ...(k.seats ? { kind: 'seat' } : {}), ...(k.folk ? { folk: 1 } : {}),
    build(g, i) { const b = new B(); k.build(b, { ...i, t }, i.color || k.color); const q = b.done(), l = b.lamps[0], sx = i.w / k.w, sy = i.h / k.h, sz = i.d / k.d; q.scale.set(sx, sy, sz); g.add(q); if (l) g.userData.lamp = { y: l.y * sy, z: l.z * sz, color: l.color, power: Math.min(26, 9 * l.power) }; g.traverse(o => { if (o.material) o.material = o.material.clone(); }); } };
}
for (const [t, k] of Object.entries(GEAR)) if (!k.cam && !SKIP.has(t)) wrap(t, k, TYPE[k.group] || 'music');
for (const [t, k] of Object.entries(STOOLS)) wrap(t, k, 'chairs');
for (const [t, k] of Object.entries(PEOPLE)) if (k.pe.b !== 'sit') wrap(t, k, 'people'); // Sitting people need to know the seat height. The gather app has that
setGlow({ lamp: .9, can: 1, screen: 1, film: 1, ball: .9 });
