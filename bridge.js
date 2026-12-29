// Stands in for the claude.ai services the rooms were written for, so their own save code works on this computer.
// db goes to data/<space>/ as plain files, downloads go to the browser, assets go to data/assets/<space>/.
(() => {
  const me = document.currentScript, space = me.dataset.space, draft = !!me.dataset.draft, root = new URL('.', me.src).pathname, base = root + 'api/db/' + space + '/', head = { 'X-Studio': '1' };
  const ok = async r => { if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'The local app did not answer'); return r.json(); };
  const doc = (id, data) => ({ id, exists: true, data: () => JSON.parse(JSON.stringify(data)) });
  const db = {
    doc: path => ({ set: data => fetch(base + path.split('/').map(encodeURIComponent).join('/'), { method: 'PUT', headers: { ...head, 'Content-Type': 'application/json' }, body: JSON.stringify(data), keepalive: JSON.stringify(data).length < 60000 }).then(ok) }),
    collection: name => ({ onSnapshot(next, fail) { // Asks now, then again when the window comes back and every few seconds, so two windows agree
      let last = null, off = false, busy = false; const ask = async () => { if (off || busy) return; busy = true; try { const r = await fetch(base + name), t = await r.text(); if (!r.ok) throw new Error(t); if (t !== last) { const all = JSON.parse(t), was = last; last = t; next({ docs: Object.entries(all).map(([id, d]) => doc(id, d)), metadata: { fromCache: false }, first: was === null }); if (was === null) (window.__fed ||= new Set()).add(name); } } catch (e) { if (last === null) { off = true; fail?.(e); } } busy = false; };
      ask(); const t = setInterval(() => { if (!document.hidden) ask(); }, 5000); addEventListener('focus', ask); return () => { off = true; clearInterval(t); removeEventListener('focus', ask); };
    } }),
  };
  const downloads = { save: async ({ filename, data }) => { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), a = document.createElement('a'); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); } };
  const assets = { upload: b => fetch(root + 'api/asset/' + space, { method: 'POST', headers: { ...head, 'Content-Type': b.type }, body: b }).then(ok).then(r => ({ id: r.id, url: root + 'asset/' + space + '/' + r.id })), delete: async () => { } }; // The file stays in data/assets, so nothing is lost by a wrong tap
  window.claude = { use: async n => draft ? null : ({ db, downloads, assets })[n] || null };
  if (draft) { const s = document.createElement('style'); s.textContent = 'body{grid-template:minmax(0,1fr)/minmax(0,1fr)!important}header,#side,#tools,#hint,#bar,#pad,#views,#labels{display:none!important}'; document.documentElement.append(s); const L = {}; try { Object.defineProperty(window, 'localStorage', { value: { getItem: k => L[k] ?? null, setItem: (k, v) => { L[k] = String(v); }, removeItem: k => { delete L[k]; } } }); } catch { } }
})();
