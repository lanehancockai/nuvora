// A small sculpting tool. A shape is a function that says how far a point is from its surface, so parts can melt into each other like clay.
import { T } from './kit.js';

export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
export function cone(a, b, ra, rb = ra) { const [ax, ay, az] = a, dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, L = dx * dx + dy * dy + dz * dz || 1e-9; return (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az; let t = (px * dx + py * dy + pz * dz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ey = py - dy * t, ez = pz - dz * t; return Math.sqrt(ex * ex + ey * ey + ez * ez) - (ra + (rb - ra) * t); }; }
export function ell(c, r) { const [cx, cy, cz] = c, [rx, ry, rz] = r; return (x, y, z) => { const a = (x - cx) / rx, b = (y - cy) / ry, d = (z - cz) / rz, k0 = Math.sqrt(a * a + b * b + d * d), k1 = Math.sqrt((a / rx) ** 2 + (b / ry) ** 2 + (d / rz) ** 2); return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; }; }
export function stack(R) { // Ovals piled up: height, half width, half depth, how far forward
  const n = R.length, y0 = R[0][0], y1 = R[n - 1][0]; return (x, y, z) => { let k = 0; const q = y < y0 ? y0 : y > y1 ? y1 : y; while (k < n - 2 && R[k + 1][0] < q) k++; const a = R[k], b = R[k + 1], t = (q - a[0]) / (b[0] - a[0]), w = a[1] + (b[1] - a[1]) * t, d = a[2] + (b[2] - a[2]) * t, f = (a[3] || 0) + ((b[3] || 0) - (a[3] || 0)) * t, u = x / w, v = (z - f) / d, e = (Math.sqrt(u * u + v * v) - 1) * Math.min(w, d), g = Math.max(y0 - y, y - y1); return e < 0 && g < 0 ? Math.max(e, g) : Math.sqrt(Math.max(e, 0) ** 2 + Math.max(g, 0) ** 2); };
}
export const chain = (P, k = .05) => { const L = P.slice(1).map((p, i) => cone(P[i], p, P[i][3], p[3])); return (x, y, z) => { let d = L[0](x, y, z); for (let i = 1; i < L.length; i++) d = smin(d, L[i](x, y, z), k); return d; }; };

export function skin(f, lo, hi, h) { // Wraps a smooth surface around the shape
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 2, ny = Math.ceil((hi[1] - lo[1]) / h) + 2, nz = Math.ceil((hi[2] - lo[2]) / h) + 2, nxy = nx * ny, F = new Float32Array(nxy * nz), S = 4, far = h * S * 1.55;
  for (let k = 0; k < nz; k += S) for (let j = 0; j < ny; j += S) for (let i = 0; i < nx; i += S) {
    const d = f(lo[0] + (i + 1.5) * h, lo[1] + (j + 1.5) * h, lo[2] + (k + 1.5) * h), skip = Math.abs(d) > far; for (let c = k; c < Math.min(nz, k + S); c++) for (let b = j; b < Math.min(ny, j + S); b++) for (let a = i; a < Math.min(nx, i + S); a++) F[a + b * nx + c * nxy] = skip ? d : f(lo[0] + a * h, lo[1] + b * h, lo[2] + c * h);
  }
  const id = new Int32Array(nxy * nz).fill(-1), P = [], ix = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * nx + k * nxy; let m = 0; for (let c = 0; c < 8; c++) { v[c] = F[o + (c & 1) + (c >> 1 & 1) * nx + (c >> 2) * nxy]; if (v[c] < 0) m |= 1 << c; } if (!m || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; } id[o] = P.length / 3; P.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? ix.push(a, c, b, a, d, c) : ix.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = i + j * nx + k * nxy, s = F[o] < 0; if (s !== F[o + 1] < 0) quad(id[o - nx - nxy], id[o - nxy], id[o], id[o - nx], !s); if (s !== F[o + nx] < 0) quad(id[o - 1 - nxy], id[o - 1], id[o], id[o - nxy], !s); if (s !== F[o + nxy] < 0) quad(id[o - 1 - nx], id[o - nx], id[o], id[o - 1], !s); }
  const n = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(n * 3), e = h * .4; const G = [0, 0, 0], grad = (x, y, z) => { G[0] = f(x + e, y, z) - f(x - e, y, z); G[1] = f(x, y + e, z) - f(x, y - e, z); G[2] = f(x, y, z + e) - f(x, y, z - e); const l = Math.sqrt(G[0] ** 2 + G[1] ** 2 + G[2] ** 2) || 1; return l / (2 * e); };
  for (let i = 0; i < n; i++) { let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], g = grad(x, y, z), l = g * 2 * e, d = Math.max(-h * .7, Math.min(h * .7, f(x, y, z) / Math.max(g, .3))); x -= G[0] / l * d; y -= G[1] / l * d; z -= G[2] / l * d; l = grad(x, y, z) * 2 * e; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; nor[i * 3] = G[0] / l; nor[i * 3 + 1] = G[1] / l; nor[i * 3 + 2] = G[2] / l; }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(pos, 3)); q.setAttribute('normal', new T.BufferAttribute(nor, 3)); q.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); q.setIndex(ix); return q;
}
const kept = new Map(); // Finished shapes are kept, so twenty people in the same pose cost about as much as one
export function made(key, fn) { let g = kept.get(key); if (g) { kept.delete(key); kept.set(key, g); return g; } g = fn(); kept.set(key, g); if (kept.size > 260) kept.delete(kept.keys().next().value); return g; }
export const mapUV = (g, f) => { const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const [u, v] = f(P.getX(i), P.getY(i), P.getZ(i)); U.setXY(i, u, v); } return g; };
