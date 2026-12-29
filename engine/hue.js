// Every lamp takes a smart bulb: warm to cool white, any color, dimming and ready made settings
const HI = 2.5, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const COOL = 6500, WARM = 2200;
export function white(K) { // The color of a white bulb, softened the way eyes settle into a room
  const t = 2100 * (8200 / 2100) ** (Math.log(K / WARM) / Math.log(COOL / WARM)) / 100, r = t <= 66 ? 255 : 329.7 * (t - 60) ** -.1332, g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -.0755, b = t >= 66 ? 255 : 138.52 * Math.log(t - 10) - 305.04;
  return hex([r, g, b].map(v => v + (255 - clamp(v, 0, 255)) * .32));
}
const STEPS = Array.from({ length: (COOL - WARM) / 50 + 1 }, (_, k) => WARM + k * 50), byHex = new Map(STEPS.map(K => [white(K), K]));
export const kelvinOf = lc => lc ? byHex.get(lc) ?? null : 2700;
const words = K => K < 2500 ? 'Candle warm' : K < 3100 ? 'Warm' : K < 3900 ? 'Soft white' : K < 5200 ? 'Bright white' : 'Daylight';
const hsv = c => { const [r, g, b] = [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16) / 255), m = Math.max(r, g, b), d = m - Math.min(r, g, b); return [d ? 60 * (m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, m ? d / m : 0]; };
const rgb = (h, s) => hex([5, 3, 1].map(n => { const k = (n + h / 60) % 6; return 255 * (1 - s * clamp(Math.min(k, 4 - k), 0, 1)); }));
export const SCENES1 = [['Relax', 57, 2250], ['Read', 100, 2900], ['Concentrate', 100, 4300], ['Energize', 100, 6400], ['Bright', 100, 2750], ['Dimmed', 30, 2750], ['Nightlight', 5, '#ff8a2e'], ['Amber glow', 24, '#ff9a3c']];
const PICK = [['Amber', '#ff9a3c'], ['Red', '#ff3b3b'], ['Rose', '#ff7d8f'], ['Purple', '#a368ff'], ['Blue', '#5b8dff'], ['Teal', '#3fd0bd']];
const pct = i => clamp(Math.round((i.lv || 1) / HI * 100), 4, 100), colorOf = v => typeof v === 'number' ? white(v) : v;
export function hueBox(i) {
  const K = kelvinOf(i.lc), track = [2200, 2700, 3300, 4200, 5200, 6500].map(k => `${white(k)} ${(k - WARM) / (COOL - WARM) * 100}%`).join(',');
  return `<div class="box pad"><div class="row" style="border:0;margin-top:-6px"><button data-hp>Lamp on</button><button class="sws" role="switch" aria-label="Lamp on" aria-checked="${!i.off}" data-hp></button></div>
  <label><span>Brightness<output id="hbo">${i.off ? 'Off' : pct(i) + '%'}</output></span><input type="range" id="hb" min="4" max="100" value="${pct(i)}"></label>
  <label><span>Warm to cool<output id="hko">${K ? words(K) : 'Color'}</output></span><input type="range" class="grad" id="hk" min="${WARM}" max="${COOL}" step="50" value="${K || 2700}" style="--g:linear-gradient(90deg,${track})"></label>
  </div><h3>Ready made</h3><div class="hsc">${SCENES1.map(([n, b, c], k) => `<button data-hs="${k}" aria-pressed="${!i.off && Math.abs(pct(i) - b) < 2 && i.lc === colorOf(c)}"><i style="background:${colorOf(c)};opacity:${.45 + b / 180}"></i>${n}</button>`).join('')}</div>
  <h3>Any color</h3><div class="hwr"><div id="hw" aria-hidden="true"><i></i></div><div class="sw">${PICK.map(([n, c]) => `<button data-hc="${c}" aria-label="${n}" title="${n}" style="background:${c}" aria-pressed="${c === i.lc}"></button>`).join('')}</div></div>`;
}
export function bindHue(P, i, { begin, end, show, done, flip }) { // show redraws while you slide, done saves it
  const q = s => P.querySelector(s), w = q('#hw'), dot = w.firstElementChild, spot = () => { const [h, s] = hsv(i.lc || white(2700)), a = h * Math.PI / 180; dot.style.left = 50 + Math.sin(a) * s * 50 + '%'; dot.style.top = 50 - Math.cos(a) * s * 50 + '%'; dot.style.background = i.lc || white(2700); };
  const now = () => { const K = kelvinOf(i.lc); q('#hbo').textContent = pct(i) + '%'; q('#hko').textContent = K ? words(K) : 'Color'; if (K) q('#hk').value = K; q('.sws[data-hp]').setAttribute('aria-checked', !i.off); P.querySelectorAll('[data-hc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.hc === i.lc)); P.querySelectorAll('[data-hs]').forEach(b => { const [, l, c] = SCENES1[+b.dataset.hs]; b.setAttribute('aria-pressed', !i.off && Math.abs(pct(i) - l) < 2 && i.lc === colorOf(c)); }); spot(); }; spot();
  const live = f => { begin(); f(); delete i.off; show(); now(); }, tap = f => { live(f); done(); };
  P.querySelectorAll('[data-hp]').forEach(b => { b.onclick = flip; });
  const hb = q('#hb'), hk = q('#hk'); hb.oninput = () => live(() => { i.lv = Math.round(hb.value / 100 * HI * 1000) / 1000; }); hk.oninput = () => live(() => { i.lc = white(+hk.value); }); hb.onchange = hk.onchange = done;
  P.querySelectorAll('[data-hs]').forEach(b => { b.onclick = () => tap(() => { const [, l, c] = SCENES1[+b.dataset.hs]; i.lv = Math.round(l / 100 * HI * 1000) / 1000; i.lc = colorOf(c); hb.value = l; }); }); P.querySelectorAll('[data-hc]').forEach(b => { b.onclick = () => tap(() => { i.lc = b.dataset.hc; }); });
  const pick = e => { const r = w.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; live(() => { i.lc = rgb((Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, Math.min(1, Math.hypot(x, y))); }); };
  w.onpointerdown = e => { w.setPointerCapture(e.pointerId); pick(e); w.onpointermove = pick; }; w.onpointerup = w.onpointercancel = () => { w.onpointermove = null; done(); };
}
