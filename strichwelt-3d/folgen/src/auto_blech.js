// Blechwerkstatt fuer fahrzeuge.js: Dreiecksnetze, die sich an beliebigen Kurven f(x,y,z,u,v)=0 zerschneiden lassen.
// Damit entstehen Tueren, Hauben, Fenster, Radlaeufe, Folien und Fugen alle aus ein und derselben glatten Aussenhaut.
import * as THREE from 'three';
export const mix = (a, b, t) => a + (b - a) * t, klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), stufe = (a, b, x) => { const t = klemme((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smax = (a, b, k = 0.05) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
const S = 8; // x y z  nx ny nz  u v
export class Netz {
  constructor(d = []) { this.d = d; }
  get dreiecke() { return this.d.length / (3 * S); }
  dazu(...n) { for (const q of n) for (let i = 0; i < q.d.length; i++) this.d.push(q.d[i]); return this; }
  kopie() { return new Netz(this.d.slice()); }
  // jeden Eckpunkt veraendern: fn(v) mit v=[x,y,z,nx,ny,nz,u,v]
  forme(fn) { const d = this.d; for (let i = 0; i < d.length; i += S) { const v = d.slice(i, i + S); fn(v); for (let k = 0; k < S; k++) d[i + k] = v[k]; } return this; }
  versatz(a) { return this.kopie().forme((v) => { v[0] += v[3] * a; v[1] += v[4] * a; v[2] += v[5] * a; }); }
  gewendet() { const o = [], d = this.d; for (let i = 0; i < d.length; i += 3 * S) for (const k of [0, 2, 1]) { const v = d.slice(i + k * S, i + (k + 1) * S); v[3] *= -1; v[4] *= -1; v[5] *= -1; o.push(...v); } return new Netz(o); }
  // Texturkoordinaten neu: aus dem Umschliessenden in (x,y) bzw. (z,y)
  uvKasten(ax = 0, ay = 1, kasten) { let [a, b, c, e] = kasten || [1e9, -1e9, 1e9, -1e9]; const d = this.d; if (!kasten) for (let i = 0; i < d.length; i += S) { a = Math.min(a, d[i + ax]); b = Math.max(b, d[i + ax]); c = Math.min(c, d[i + ay]); e = Math.max(e, d[i + ay]); } this.kasten = [a, b, c, e]; for (let i = 0; i < d.length; i += S) { d[i + 6] = (d[i + ax] - a) / (b - a || 1); d[i + 7] = (d[i + ay] - c) / (e - c || 1); } return this; }
  mitte() { const m = [0, 0, 0], d = this.d, n = d.length / S || 1; for (let i = 0; i < d.length; i += S) for (let k = 0; k < 3; k++) m[k] += d[i + k] / n; return m; }
  geo(dreh = [0, 0, 0]) {
    const d = this.d, nv = d.length / S, P = [], N = [], U = [], O = [], I = [], F = [2e4, 2e4, 2e4, 50, 50, 50, 1e3, 1e3]; let gr = 16; while (gr < nv * 2) gr *= 2; const tab = new Int32Array(gr).fill(-1), Q = new Int32Array(nv * S), w = new Int32Array(S); let n = 0;
    for (let i = 0; i < d.length; i += S) {
      let h = 17; for (let k = 0; k < S; k++) { w[k] = Math.round(d[i + k] * F[k]); h = Math.imul(h ^ w[k], 0x9e3779b1); h ^= h >>> 15; }
      let p = (h >>> 0) & (gr - 1), j = -1; for (;;) { const c = tab[p]; if (c < 0) break; let g = true; for (let k = 0; k < S; k++) if (Q[c * S + k] !== w[k]) { g = false; break; } if (g) { j = c; break; } p = (p + 1) & (gr - 1); }
      if (j < 0) { j = n++; tab[p] = j; Q.set(w, j * S); P.push(d[i] - dreh[0], d[i + 1] - dreh[1], d[i + 2] - dreh[2]); O.push(d[i], d[i + 1], d[i + 2]); N.push(d[i + 3], d[i + 4], d[i + 5]); U.push(d[i + 6], d[i + 7]); }
      I.push(j);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('ort', new THREE.Float32BufferAttribute(O, 3)); g.setIndex(I);
    return g;
  }
  static von(geo, m4) { // aus three-Geometrie (in Wagenkoordinaten gebracht)
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m4) g.applyMatrix4(m4); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, d = [];
    for (let i = 0; i < p.count; i++) d.push(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), u ? u.getX(i) : 0, u ? u.getY(i) : 0); return new Netz(d);
  }
}
// Gitterflaeche aus fn(u,v)->[x,y,z]; aussen(p)->Vektor, zu dem die Normale zeigen soll
export function gitter(fn, U, V, aussen, uv) {
  const n = U.length, m = V.length, P = U.map((u) => V.map((v) => fn(u, v))), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = (a) => Math.hypot(...a);
  const N = P.map((r, i) => r.map((p, j) => {
    for (const w of [1, 2, 3]) { const a = sub(P[Math.min(n - 1, i + w)][j], P[Math.max(0, i - w)][j]), b = sub(P[i][Math.min(m - 1, j + w)], P[i][Math.max(0, j - w)]), k = kreuz(a, b), q = l(k); if (q > 1e-9) { const o = aussen(p), s = k[0] * o[0] + k[1] * o[1] + k[2] * o[2] < 0 ? -1 / q : 1 / q; return [k[0] * s, k[1] * s, k[2] * s]; } }
    const o = aussen(p), q = l(o) || 1; return o.map((x) => x / q);
  }));
  const o = [], v = (i, j) => { const p = P[i][j], q = N[i][j], t = uv ? uv(U[i], V[j], p) : [U[i], V[j]]; return [p[0], p[1], p[2], q[0], q[1], q[2], t[0], t[1]]; };
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) {
    const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1);
    for (const t of [[a, b, c], [a, c, d]]) { const k = kreuz(sub(t[1], t[0]), sub(t[2], t[0])); if (l(k) < 1e-10) continue; const s = [0, 1, 2].reduce((s, q) => s + k[q] * (t[0][3 + q] + t[1][3 + q] + t[2][3 + q]), 0); o.push(...t[0], ...(s >= 0 ? t[1] : t[2]), ...(s >= 0 ? t[2] : t[1])); }
  }
  return new Netz(o);
}
const schnitt = (a, b, t) => { const o = new Array(S); for (let k = 0; k < S; k++) o[k] = a[k] + (b[k] - a[k]) * t; const l = Math.hypot(o[3], o[4], o[5]) || 1; o[3] /= l; o[4] /= l; o[5] /= l; return o; };
const ecken = (d, i) => [d.slice(i, i + S), d.slice(i + S, i + 2 * S), d.slice(i + 2 * S, i + 3 * S)];
// Dreiecke nahe der Schnittkurve vierteln (Mittelpunkte liegen genau auf den alten Kanten, also keine Risse)
export function feiner(netz, f, stufen = 2) {
  let d = netz.d; const fest = new Set(), key = (p) => punktZahl(p[0], p[1], p[2]), kk = (a, b) => { const x = key(a), y = key(b); return x < y ? x + '|' + y : y + '|' + x; };
  for (const [a, b] of raender(d)) fest.add(kk(d.slice(a, a + 3), d.slice(b, b + 3))); // freie Raender nie teilen: sonst Haarrisse zum Nachbarblech
  const halb = (a, b) => a.map((x, k) => (x + b[k]) / 2), ab = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let r = 0; r < stufen; r++) { const o = []; for (let i = 0; i < d.length; i += 3 * S) {
    const T = ecken(d, i), w = T.map((v) => Math.abs(f(v[0], v[1], v[2], v[6], v[7]))), g = (a, b) => { const L = ab(T[a], T[b]); return L > 0.012 && Math.min(w[a], w[b]) < L * 1.1 && !fest.has(kk(T[a], T[b])); }, K = [g(0, 1), g(1, 2), g(2, 0)], n = K[0] + K[1] + K[2];
    if (!n) { for (let k = 0; k < 3 * S; k++) o.push(d[i + k]); continue; }
    const [a, b, c] = T, x = halb(a, b), y = halb(b, c), z = halb(c, a);
    if (n === 3) o.push(...a, ...x, ...z, ...x, ...b, ...y, ...z, ...y, ...c, ...x, ...y, ...z);
    else { const q = n === 1 ? K.indexOf(true) : (K.indexOf(false) + 1) % 3, [A, B, C] = [T[q], T[(q + 1) % 3], T[(q + 2) % 3]], M = [x, y, z], m1 = M[q], m2 = M[(q + 1) % 3]; if (n === 1) o.push(...A, ...m1, ...C, ...m1, ...B, ...C); else o.push(...m1, ...B, ...m2, ...A, ...m1, ...m2, ...A, ...m2, ...C); }
  } d = o; } return new Netz(d);
}
// Netz an f=0 teilen: [innen (f<0), aussen]
export function teile(netz, f) {
  const I = [], A = [], d = netz.d;
  for (let i = 0; i < d.length; i += 3 * S) {
    const w = [0, 1, 2].map((k) => { const q = i + k * S; const x = f(d[q], d[q + 1], d[q + 2], d[q + 6], d[q + 7]); return Math.abs(x) < 1e-7 ? 1e-7 : x; });
    const neg = (w[0] < 0) + (w[1] < 0) + (w[2] < 0);
    if (neg === 3 || neg === 0) { const o = neg ? I : A; for (let k = 0; k < 3 * S; k++) o.push(d[i + k]); continue; }
    const T = ecken(d, i), e = neg === 1 ? w.findIndex((x) => x < 0) : w.findIndex((x) => x >= 0), a = T[e], b = T[(e + 1) % 3], c = T[(e + 2) % 3], wa = w[e], wb = w[(e + 1) % 3], wc = w[(e + 2) % 3];
    const p = schnitt(a, b, wa / (wa - wb)), q = schnitt(a, c, wa / (wa - wc)), [E, R] = neg === 1 ? [I, A] : [A, I];
    E.push(...a, ...p, ...q); R.push(...p, ...b, ...c, ...p, ...c, ...q);
  }
  return [new Netz(I), new Netz(A)];
}
// Ort auf 0,2 mm gerundet als eine Zahl (Wagen bis +-13 m: 3 x 17 Bit)
const punktZahl = (x, y, z) => (Math.round(x * 5e3) + 65536) * 17179869184 + (Math.round(y * 5e3) + 65536) * 131072 + Math.round(z * 5e3) + 65536;
// Freie Raender (Kanten, die nur ein Dreieck hat): [indexA, indexB]
function raender(d) {
  const nv = d.length / S, E = new Int32Array(nv), M = new Map(), T = new Map(); let n = 0;
  for (let i = 0; i < nv; i++) { const q = i * S, k = punktZahl(d[q], d[q + 1], d[q + 2]); let j = T.get(k); if (j === undefined) T.set(k, (j = n++)); E[i] = j; }
  for (let i = 0; i < nv; i += 3) for (let e = 0; e < 3; e++) { const x = i + e, y = i + ((e + 1) % 3), a = E[x], b = E[y]; if (a === b) continue; const s = a < b ? a * n + b : b * n + a; if (M.has(s)) M.set(s, null); else M.set(s, [x * S, y * S]); }
  return [...M.values()].filter(Boolean);
}
// Band laengs der Kurve f=w0 (Fugen, Dichtungen, Zierleisten). Bereits geschnittene Netze: das Band folgt dem Schnittrand.
export function kontur(netz, f, breite = 0.008, ab = 0.0015, w0 = 0) {
  const o = [], d = netz.d, h = breite / 2, W = new Float64Array(d.length / S); let quer = false;
  for (let i = 0; i < W.length; i++) { const q = i * S, x = f(d[q], d[q + 1], d[q + 2], d[q + 6], d[q + 7]) - w0; W[i] = Math.abs(x) < 1e-7 ? 1e-7 : x; }
  for (let i = 0; i < W.length && !quer; i += 3) quer = Math.min(W[i], W[i + 1], W[i + 2]) < -5e-3 && Math.max(W[i], W[i + 1], W[i + 2]) > 5e-3;
  const band = (p, q) => {
    const D = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...D); if (L < 1e-6) return;
    const t = D.map((x) => x / L), n = [p[3], p[4], p[5]], s = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]], v = Math.min(h * 0.5, 0.006);
    const e4 = (r, sg, z) => [r[0] + s[0] * h * sg + t[0] * v * z + r[3] * ab, r[1] + s[1] * h * sg + t[1] * v * z + r[4] * ab, r[2] + s[2] * h * sg + t[2] * v * z + r[5] * ab, r[3], r[4], r[5], r[6], r[7]];
    const A = e4(p, 1, -1), B = e4(q, 1, 1), C = e4(q, -1, 1), E = e4(p, -1, -1); // s = t x n; (A,E,C) hat Normale +n
    const k = [E[0] - A[0], E[1] - A[1], E[2] - A[2]], m = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], g = (k[1] * m[2] - k[2] * m[1]) * n[0] + (k[2] * m[0] - k[0] * m[2]) * n[1] + (k[0] * m[1] - k[1] * m[0]) * n[2];
    if (g > 0) o.push(...A, ...E, ...C, ...A, ...C, ...B); else o.push(...A, ...C, ...E, ...A, ...B, ...C);
  };
  if (!quer && w0 === 0) { for (const [a, b] of raender(d)) if (Math.abs(W[a / S]) < 1e-2 && Math.abs(W[b / S]) < 1e-2) band(d.slice(a, a + S), d.slice(b, b + S)); return new Netz(o); }
  for (let i = 0; i < d.length; i += 3 * S) {
    const w = [W[i / S], W[i / S + 1], W[i / S + 2]], neg = (w[0] < 0) + (w[1] < 0) + (w[2] < 0); if (neg === 0 || neg === 3) continue;
    const T = ecken(d, i), e = neg === 1 ? w.findIndex((x) => x < 0) : w.findIndex((x) => x >= 0), a = T[e], b = T[(e + 1) % 3], c = T[(e + 2) % 3], wa = w[e]; band(schnitt(a, b, wa / (wa - w[(e + 1) % 3])), schnitt(a, c, wa / (wa - w[(e + 2) % 3])));
  }
  return new Netz(o);
}
// Blechkante: Wand entlang der offenen Raender nach innen (Tiefe t); nur(x,y,z,u,v) waehlt Kanten aus
export function saum(netz, t = 0.03, nur) {
  const d = netz.d, o = [];
  for (const w of raender(d)) {
    const a = d.slice(w[0], w[0] + S), b = d.slice(w[1], w[1] + S); if (nur && !(nur(...a.slice(0, 3), a[6], a[7]) && nur(...b.slice(0, 3), b[6], b[7]))) continue;
    const D = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = [a[3], a[4], a[5]], q = [D[1] * n[2] - D[2] * n[1], D[2] * n[0] - D[0] * n[2], D[0] * n[1] - D[1] * n[0]], L = Math.hypot(...q) || 1, N = q.map((x) => x / L);
    const V = (r, z) => [r[0] - r[3] * z, r[1] - r[4] * z, r[2] - r[5] * z, ...N, r[6], r[7]]; const A = V(a, 0), A2 = V(a, t), B = V(b, 0), B2 = V(b, t); o.push(...A, ...A2, ...B2, ...A, ...B2, ...B);
  }
  return new Netz(o);
}
// Linienzug mit gerundeten Ecken: Punkte [x,y,radius]; Rueckgabe dicht abgetastet
export function runde(p, dicht = 0.05, n = 8) {
  const o = [[p[0][0], p[0][1]]];
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i - 1], b = p[i], c = p[i + 1], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(b[2] ?? 0.1, la * 0.48, lc * 0.48), A = [b[0] + ((a[0] - b[0]) / la) * r, b[1] + ((a[1] - b[1]) / la) * r], C = [b[0] + ((c[0] - b[0]) / lc) * r, b[1] + ((c[1] - b[1]) / lc) * r];
    for (let k = 0; k <= n; k++) { const t = k / n; o.push([(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * b[0] + t * t * C[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * b[1] + t * t * C[1]]); }
  }
  const e = p[p.length - 1]; o.push([e[0], e[1]]);
  const q = [];
  for (let i = 0; i < o.length - 1; i++) { const l = Math.hypot(o[i + 1][0] - o[i][0], o[i + 1][1] - o[i][1]); if (l < 1e-6) continue; const m = Math.max(1, Math.ceil(l / dicht)); for (let k = 0; k < m; k++) q.push([mix(o[i][0], o[i + 1][0], k / m), mix(o[i][1], o[i + 1][1], k / m)]); }
  q.push(o[o.length - 1]); return q;
}
// Aussenhaut: Grundriss (halb, von der Mitte vorn ueber die Seite zur Mitte hinten) mal Hoehenprofil
export class Haut {
  constructor({ plan, unten, oben, einzug, kante = 0.04, schritt = 0.045 }) {
    const q = runde(plan, 0.02, 10); this.P = q; this.w = [0]; for (let i = 1; i < q.length; i++) this.w.push(this.w[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    this.S = this.w[this.w.length - 1]; Object.assign(this, { unten, oben, einzug, kante, schritt });
  }
  roh(s) { let a = Math.abs(s); a = Math.min(a, this.S); let l = 0, r = this.w.length - 1; while (r - l > 1) { const m = (l + r) >> 1; if (this.w[m] <= a) l = m; else r = m; } const t = (a - this.w[l]) / (this.w[r] - this.w[l] || 1); return [mix(this.P[l][0], this.P[r][0], t), mix(this.P[l][1], this.P[r][1], t)]; }
  plan(s) { const e = 0.03, z = (q) => { const g = Math.abs(q) > this.S ? 2 * this.S - Math.abs(q) : Math.abs(q), p = this.roh(g); return [p[0], p[1] * (Math.abs(q) > this.S ? -1 : 1) * (q < 0 ? -1 : 1)]; }, a = z(s - e), b = z(s + e), p = z(s), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return { x: p[0], z: p[1], nx: dz / l, nz: -dx / l }; }
  // Punkt auf der Haut: s = Weg ab Mitte vorn (+ = rechte Seite, z>0), y = Hoehe; ab = Abstand nach aussen
  punkt(s, y, ab = 0) { const q = this.plan(s), u = this.unten(q.x, q.nx), o = this.oben(q.x) - this.kante, v = klemme((y - u) / (o - u)), i = this.einzug(v, q, y) - ab; return [q.x - q.nx * i, y, q.z - q.nz * i]; }
  rand(s) { const q = this.plan(s), i = this.einzug(1, q, this.oben(q.x)) + this.kante; return [q.x - q.nx * i, this.oben(q.x), q.z - q.nz * i]; }
  sBeiX(x) { let a = 0, b = this.S; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (this.roh(m)[0] > x) a = m; else b = m; } return (a + b) / 2; }
  sBeiZ(z, vorn = true) { let a = vorn ? 0 : this.S, b = vorn ? this.sBeiX(1) : this.sBeiX(-1); for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (this.roh(m)[1] < z) a = m; else b = m; } return (a + b) / 2; }
  netz(reihen = 20, extra = []) {
    const n = Math.ceil((2 * this.S) / this.schritt), U = Array.from({ length: n + 1 }, (_, i) => -this.S + (2 * this.S * i) / n), V = Array.from({ length: reihen + 1 }, (_, i) => i / reihen).concat(extra).sort((a, b) => a - b), r = this.kante;
    for (let k = 1; k <= 5; k++) V.push(1 + k / 5); V.push(2.2); // Lippe unter dem Deckelblech, schliesst Haarspalten
    return gitter((s, v) => { const q = this.plan(s), u = this.unten(q.x, q.nx), o = this.oben(q.x) - r; if (v <= 1) return this.punkt(s, mix(u, o, v)); const a = (Math.min(v - 1, 1) * Math.PI) / 2, l = Math.max(0, v - 2) * 0.12, i = this.einzug(1, q, o) + r * (1 - Math.cos(a)) + l; return [q.x - q.nx * i, o + r * Math.sin(a) - l * 0.08, q.z - q.nz * i]; }, U, V, (p) => [Math.abs(p[0]) > 1.6 ? p[0] * 0.4 : 0, 0.3, p[2]], (s, v, p) => [s, p[1]]);
  }
  // Haube/Deckel zwischen der Kante x=xk und der Front (vorn=true) bzw. dem Heck: Coons-Flaeche, uv=(-1..1 quer, 0..1 laengs)
  deckel(xk, vorn, { bogen = 0.08, woelb = 0.03, sicke = 0, dichte = 1 } = {}) {
    const S0 = this.S, se = this.sBeiX(xk), sg = vorn ? 1 : -1; let sc = vorn ? 0 : S0; for (let k = 0; k < 400; k++) { const q = this.plan(sc); if (Math.abs(q.nz) >= Math.abs(q.nx)) break; sc += sg * 0.01; }
    const E = (u) => (vorn ? this.rand(u * sc) : this.rand(u >= 0 ? S0 - u * (S0 - sc) : -(S0 + u * (S0 - sc)))), R = (t) => this.rand(mix(se, sc, t)), a = R(0);
    const C = (u) => [xk + sg * bogen * (1 - u * u), this.oben(xk) + woelb * (1 - u * u), u * a[2]], L = (t) => { const r = R(t); return [r[0], r[1], -r[2]]; };
    const c = [C(-1), C(1), E(-1), E(1)], U = Array.from({ length: 41 }, (_, i) => i / 20 - 1), nt = Math.max(8, Math.round((26 * Math.abs(xk - this.roh(vorn ? 0 : S0)[0])) / 1.3)), V = Array.from({ length: nt + 1 }, (_, i) => i / nt);
    return gitter((u, t) => { const w = (u + 1) / 2, A = C(u), B = E(u), D = L(t), F = R(t), p = [0, 1, 2].map((k) => (1 - t) * A[k] + t * B[k] + (1 - w) * D[k] + w * F[k] - ((1 - w) * (1 - t) * c[0][k] + w * (1 - t) * c[1][k] + (1 - w) * t * c[2][k] + w * t * c[3][k])); p[1] += woelb * (1 - u * u) * (1 - t ** 3) * t * 1.2 + sicke * Math.exp(-(((Math.abs(u) - 0.62 + 0.12 * t) / 0.07) ** 2)) * (1 - t ** 4) * Math.min(1, t * 6); return p; }, U, V, () => [0, 1, 0]);
  }
  // Flachdach fuer Kastenwagen
  dach(woelb = 0.06) { const n = Math.ceil((2 * this.S) / 0.08), U = Array.from({ length: n + 1 }, (_, i) => -this.S + (2 * this.S * i) / n), V = Array.from({ length: 9 }, (_, i) => i / 8); return gitter((s, t) => { const p = this.rand(s); return [p[0], p[1] + woelb * (1 - (1 - t) ** 2), p[2] * (1 - t)]; }, U, V, () => [0, 1, 0], (s, t, p) => [p[0], p[2]]); }
  // Stueck Haut als eigenes Netz (fuer Lichtbaender, Leisten): s0..s1, y0(s)..y1(s)
  streifen(s0, s1, y0, y1, ab = 0.005, n = 24, m = 3) { const Y = (f, t) => (typeof f === 'function' ? f(t) : f); return gitter((u, v) => this.punkt(mix(s0, s1, u), mix(Y(y0, u), Y(y1, u), v), ab), Array.from({ length: n + 1 }, (_, i) => i / n), Array.from({ length: m + 1 }, (_, i) => i / m), (p) => [p[0] * 0.4, 0.05, p[2]], (u, v) => [u, v]); }
}
