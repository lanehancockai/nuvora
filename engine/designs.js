// Ready made layouts. The first one is the room as it stands today, from myroom.js
import { KINDS } from './furniture.js';
import { WALNUT, SIXTY, OLIVE, LIBGREEN, TEALST, EMER, TEAK, CLAY, GREEN, BURG } from './room.js';
import { ITEMS, SIZE } from './myroom.js';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), rad = d => d * Math.PI / 180;
export const it = (type, x, z, r = 0, more) => ({ id: uid(), type, x, z, r, ...more });
export const mk = o => { const k = KINDS[o.type]; if (!k) throw new Error(`There is no piece called ${o.type}. Check designs.js and myroom.js`); return { w: k.w, d: k.d, h: k.h, y: k.y || 0, status: 'idea', ...o }; };
export const gear = (x, z, r = 180) => { const a = rad(r), at = (s, f) => [x + Math.cos(a) * s + Math.sin(a) * f, z - Math.sin(a) * s + Math.cos(a) * f]; return [it('studio', ...at(0, -.45), r), it('lofkeys', ...at(0, .7), r), it('lofmouse', ...at(.85, .7), r)]; };
const hx = SIZE.W / 2, hz = SIZE.L / 2; // Half the room, so layouts can hug the walls in any size
export const starters = () => ({
  today: { name: 'The room today', items: ITEMS.filter(q => KINDS[q[0]]).map(q => it(...q)) },
  empty: { name: 'Empty room', items: [] },
  desk: { name: 'Desk facing the door', items: [it('rug', 0, -hz + 3.2, 0, { w: 8, d: 6 }), it('exec', 0, -hz + 4.2, 180), it('tuftchair', 0, -hz + 1.9), it('studio', 0, -hz + 4.7, 180), it('lofkeys', 0, -hz + 3.6, 180), it('mushroom', 2.3, -hz + 4.4), it('bookcase', -hx + 2.2, -hz + .6), it('bookcase', hx - 2.2, -hz + .6), it('cant', -1.4, -hz + 7, 165), it('cant', 1.4, -hz + 7, 195), it('plant', -hx + 1.3, hz - 1.6)] },
  worship: { name: 'Small worship night', surf: { night: true, lightsOn: false }, items: [it('g_rruby', 0, 0, 90), it('g_keyboard', -2.2, -1.2, 40), it('g_acoustic', 2.3, -1.2, -30), it('g_cajon', .2, -2.2), it('floorlamp', -hx + 1, -hz + 1.2), it('caramellamp', hx - 1, -hz + 1.2)] },
});
// Looks for the whole room at once: walls, floor, doors and ceiling
export const READYLOOKS = { walnut: ['Walnut', WALNUT], sixties: ['Sixties', SIXTY], burgundy: ['Warm and classic', BURG], clay: ['Clay', CLAY], green: ['Green', GREEN], olive: ['Olive grasscloth', OLIVE], library: ['Library green', LIBGREEN], teal: ['Soft teal', TEALST], emerald: ['Emerald', EMER], teak: ['Teak', TEAK] };
