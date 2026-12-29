// Everything saved on this phone, in the browser's own database. Paths match the Mac's data folder, so files can travel both ways.
// Used by the page (bringing in and saving copies) and by sw.js (which answers the app the way server.py does on the Mac).
self.Nuvora = (() => {
  const SAFE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/, TYPES = { js: 'text/javascript', html: 'text/html; charset=utf-8', css: 'text/css', json: 'application/json', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', mp4: 'video/mp4', mov: 'video/quicktime', qt: 'video/quicktime', webm: 'video/webm', pdf: 'application/pdf' };
  const type = p => TYPES[p.split('.').pop().toLowerCase()] || 'application/octet-stream', under = p => IDBKeyRange.bound(p, p + '\uffff');
  let dbp; const db = () => dbp ||= new Promise((ok, no) => { const q = indexedDB.open('nuvora', 1); q.onupgradeneeded = () => { for (const s of ['files', 'at', 'base']) q.result.createObjectStore(s); }; q.onsuccess = () => { q.result.onclose = () => { dbp = null; }; ok(q.result); }; q.onerror = () => { dbp = null; no(q.error); }; });
  // One all or nothing step. f may only wait on what it asks the database for
  const step = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(['files', 'at', 'base'], mode, mode === 'readwrite' ? { durability: 'strict' } : {}), S = n => t.objectStore(n), ask = r => new Promise((a, b) => { r.onsuccess = () => a(r.result); r.onerror = () => b(r.error); }); let out; t.oncomplete = () => ok(out); t.onabort = () => no(t.error || new Error('Nothing was saved')); Promise.resolve(f({ get: k => ask(S('files').get(k)), keys: p => ask(S('files').getAllKeys(under(p))), all: p => ask(S('files').getAll(under(p))), put: (k, v) => { S('files').put(v, k); S('at').put(Date.now(), k); }, base: k => ask(S('base').get(k)), setBase: (k, v) => v === undefined ? S('base').delete(k) : S('base').put(v, k), drop: k => S('files').delete(k), S, ask })).then(v => { out = v; }, e => { try { t.abort(); } catch { } no(e); }); }); };
  const get = k => step('readonly', t => t.get(k)), pairs = p => step('readonly', async t => { const [k, v] = await Promise.all([t.keys(p), t.all(p)]); return k.map((q, i) => [q, v[i]]); });
  const stamp = o => o?.data?.updated ?? o?.savedAt ?? 0, face = p => JSON.stringify([p.name, !!p.trashed]), same = (a, b) => JSON.stringify(sort(a)) === JSON.stringify(sort(b)), sort = v => Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sort(v[k])])) : v;
  const hash = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { a = (a * 33) ^ s.charCodeAt(i); b = (b * 31) ^ s.charCodeAt(i); } return ((a >>> 0).toString(16) + (b >>> 0).toString(16)).slice(0, 10); };

  /* ---------- ZIP, just enough of it ---------- */
  const TAB = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; }), crc = u => { let c = ~0; for (let i = 0; i < u.length; i++) c = TAB[(c ^ u[i]) & 255] ^ (c >>> 8); return ~c >>> 0; }, enc = new TextEncoder(), dec = new TextDecoder();
  async function unzip(file) {
    const bad = () => new Error('That is not a Nuvora file, or it did not arrive whole. Nothing was changed'), view = async (a, b) => new DataView(await file.slice(a, b).arrayBuffer());
    const from = Math.max(0, file.size - 65557), tail = await view(from, file.size); let e = tail.byteLength - 22; while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw bad();
    const n = tail.getUint16(e + 10, true), at = tail.getUint32(e + 16, true), dir = await view(at, at + tail.getUint32(e + 12, true)), out = new Map(); let p = 0;
    for (let i = 0; i < n; i++) {
      if (p + 46 > dir.byteLength || dir.getUint32(p, true) !== 0x02014b50) throw bad();
      const how = dir.getUint16(p + 10, true), sum = dir.getUint32(p + 16, true), size = dir.getUint32(p + 20, true), nl = dir.getUint16(p + 28, true), off = dir.getUint32(p + 42, true); let name = dec.decode(new Uint8Array(dir.buffer, p + 46, nl)); p += 46 + nl + dir.getUint16(p + 30, true) + dir.getUint16(p + 32, true);
      if (name.endsWith('/') || /(^|\/)(__MACOSX|\.DS_Store)/.test(name)) continue; const h = await view(off, off + 30), s = off + 30 + h.getUint16(26, true) + h.getUint16(28, true); let u = new Uint8Array(await file.slice(s, s + size).arrayBuffer());
      if (how === 8) u = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); else if (how) throw bad(); if (crc(u) !== sum) throw bad(); out.set(name, u);
    }
    const m = [...out.keys()].find(k => /(^|\/)nuvora\.json$/.test(k)); if (!m) throw bad(); const top = m.slice(0, -11); return top ? new Map([...out].map(([k, v]) => [k.startsWith(top) ? k.slice(top.length) : k, v])) : out; // A computer may have unpacked and packed it again inside a folder
  }
  function zip(list) { // [name, bytes]. Nothing is squeezed, pictures already are
    const parts = [], dir = []; let at = 0, dirLen = 0;
    for (const [name, u] of list) { const n = enc.encode(name), c = crc(u), h = new DataView(new ArrayBuffer(30)), d = new DataView(new ArrayBuffer(46)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 2048, true); h.setUint16(12, 33, true); h.setUint32(14, c, true); h.setUint32(18, u.length, true); h.setUint32(22, u.length, true); h.setUint16(26, n.length, true); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 2048, true); d.setUint16(14, 33, true); d.setUint32(16, c, true); d.setUint32(20, u.length, true); d.setUint32(24, u.length, true); d.setUint16(28, n.length, true); d.setUint32(42, at, true); parts.push(h, n, u); dir.push(d, n); at += 30 + n.length + u.length; dirLen += 46 + n.length; }
    const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, list.length, true); e.setUint16(10, list.length, true); e.setUint32(12, dirLen, true); e.setUint32(16, at, true); return new Blob([...parts, ...dir, e], { type: 'application/zip' });
  }

  /* ---------- Bringing a file in ---------- */
  const ROOM = /^rooms\/(gather|office)\/[A-Za-z0-9][\w.-]*$/, DOC = /^data\/((gather|office)|places\/([\w-]+))\/([a-z]+)\/([\w-]+)\.json$/, PLACE = /^data\/places\/([\w-]+)\/place\.json$/, BYTES = /^data\/(thumbs|assets)\/([\w-]+)\/([\w-]+\.\w+)$/;
  /** Reads and checks all of a file and says what it would do. Changes nothing. */
  async function look(file) {
    const z = await unzip(file), J = k => { try { return JSON.parse(dec.decode(z.get(k))); } catch { throw new Error('One of the designs in that file is damaged. Nothing was changed'); } }, m = J('nuvora.json'); if (m.app !== 'nuvora' || m.format !== 1) throw new Error('That file is from a newer Nuvora. Nothing was changed');
    const where = m.from === 'phone' ? 'the saved copy' : 'the Mac', plan = { m, where, put: [], base: [], fresh: [], newer: [], both: [], kept: [], same: 0, code: [] }, have = Object.fromEntries(await pairs('')), bases = await step('readonly', async t => { const s = t.S('base'), [k, v] = await Promise.all([t.ask(s.getAllKeys()), t.ask(s.getAll())]); return Object.fromEntries(k.map((q, i) => [q, v[i]])); });
    const docs = [], places = {}, bytes = [], names = {};
    for (const k of z.keys()) { let q; if (k === 'nuvora.json') continue; if ((q = ROOM.exec(k))) { if (k.endsWith('/room.json')) names[q[1]] = J(k).name; plan.put.push([k, k.endsWith('.json') ? J(k) : { bytes: z.get(k).slice().buffer }]); plan.code.push([k, z.get(k)]); } else if ((q = PLACE.exec(k))) places[q[1]] = J(k); else if ((q = DOC.exec(k))) { const d = J(k); if (!d?.data || typeof d.data !== 'object') throw new Error('One of the designs in that file is damaged. Nothing was changed'); docs.push([k.slice(5), d, q[2] || q[3], q[4], q[5]]); } else if ((q = BYTES.exec(k))) bytes.push([k.slice(5), q[1], q[2], q[3]]); else throw new Error('That file holds something Nuvora does not know. Nothing was changed'); }
    const fromBase = k => m.from === 'phone' ? m.base?.[k] : undefined, pics = new Set(), added = new Set();
    for (const [id, p] of Object.entries(places)) {
      if (!SAFE.test(id) || p.id !== id || !Array.isArray(p.items) || !p.size) throw new Error('One of the places in that file is damaged. Nothing was changed'); const k = `places/${id}/place.json`, mine = have[k], b = m.from === 'phone' ? fromBase(k) : face(p); names[id] = p.name;
      if (!mine) { plan.put.push([k, p]); plan.fresh.push(p.name); added.add(id); pics.add(id + '/today.jpg'); } else if (face(mine) !== face(p)) { if (face(mine) === bases[k]) { plan.put.push([k, p]); plan.newer.push(p.name); } else plan.kept.push(`${mine.name} keeps its name and place on this phone`); }
      if (b !== undefined) plan.base.push([k, b]);
    }
    for (const [k, d, space, coll, id] of docs) {
      const mine = have[k], title = `${space === 'gather' || space === 'office' ? (names[space] || space) + ': ' : ''}${d.data.name || 'settings'}`, b = m.from === 'phone' ? fromBase(k) : stamp(d), named = d.data.name && id !== 'meta' && id !== 'room', gone = d.data.deleted; let note = b;
      if (space !== 'gather' && space !== 'office' && !places[space] && !have[`places/${space}/place.json`]) continue;
      if (!mine) { plan.put.push([k, d]); pics.add(`${space}/${id}.jpg`); if (named && !gone && !added.has(space)) plan.fresh.push(title); }
      else if (same(mine.data, d.data)) plan.same++;
      else if (stamp(mine) === bases[k]) { plan.put.push([k, d, 1]); pics.add(`${space}/${id}.jpg`); if (named) plan.newer.push(title); }
      else if (stamp(d) === bases[k]) plan.same++; // Only this phone changed it
      else if (named && !gone) { const nid = 'both-' + hash(JSON.stringify(sort(d.data))), nk = k.replace(/[^/]+$/, nid + '.json'); if (have[nk]) plan.same++; else { const tag = m.from === 'phone' ? ', saved copy' : ', from the Mac'; plan.put.push([nk, { ...d, data: { ...d.data, name: d.data.name.slice(0, 60 - tag.length) + tag } }]); const t = `thumbs/${space}/${id}.jpg`; if (z.has('data/' + t)) plan.put.push([`thumbs/${space}/${nid}.jpg`, { bytes: z.get('data/' + t).slice().buffer }]); plan.both.push(title); } }
      else if (named) plan.kept.push(`${title} was removed in the file and stays on this phone`); else if (!plan.kept.includes('Room settings stay as they are on this phone')) plan.kept.push('Room settings stay as they are on this phone');
      if (note !== undefined) plan.base.push([k, note]);
    }
    for (const [k, kind, space, f] of bytes) if (!have[k] || (kind === 'thumbs' && pics.has(`${space}/${f}`))) plan.put.push([k, { bytes: z.get('data/' + k).slice().buffer }]);
    plan.rooms = Object.keys(names).filter(r => r === 'gather' || r === 'office').filter(r => !have[`rooms/${r}/index.html`]).map(r => names[r]); return plan;
  }
  /** Puts a plan in place in one step. A design that gets replaced goes to history first. */
  const bring = plan => step('readwrite', async t => { const day = new Date().toISOString().slice(0, 19).replace(/:/g, ''); for (const [k, v, old] of plan.put) { if (old) { const was = await t.get(k); if (was) t.put(`history/${k.replace(/\.json$/, '')}/${day}.json`, was); } t.put(k, v); } for (const [k, v] of plan.base) t.setBase(k, v); });
  /** One file with everything on this phone. */
  async function copy() {
    const L = await pairs(''), base = await step('readonly', async t => { const s = t.S('base'), [k, v] = await Promise.all([t.ask(s.getAllKeys()), t.ask(s.getAll())]); return Object.fromEntries(k.map((q, i) => [q, v[i]])); });
    const out = [['nuvora.json', enc.encode(JSON.stringify({ app: 'nuvora', format: 1, from: 'phone', made: Date.now(), base }))]]; for (const [k, v] of L) if (!/^(drafts|history|note)\//.test(k)) out.push([k.startsWith('rooms/') ? k : 'data/' + k, v.bytes ? new Uint8Array(v.bytes) : enc.encode(JSON.stringify(v, null, 1))]); return zip(out);
  }
  return { SAFE, type, step, get, pairs, stamp, face, look, bring, copy };
})();
