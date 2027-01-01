// Folge "bushund": Hunde aus einem Guss (weich verschmolzene Koerper, Oberflaeche per Gitternetz), eigenes Skelett mit 17 Knochen.
//   const k = new Hund('kalle'); scene.add(k.g); k.zeige({ x, y, z, r, gang, weg, sitz, lieg, kopf, dreh, neig, ablage, wedel, ohrs, bein }, cam, t, { lid, blick, laune, ... }, { pendel, quer })
//   Blick nach +x, links = -z, Masse in Metern bei s = 1.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, newId, canvasTex } from './engine.js';
const V = THREE.Vector3, M4 = THREE.Matrix4, { sin, cos, PI, min, max, hypot, atan2, acos } = Math;
const RU = 0, BR = 1, HA = 2, KO = 3, KI = 4, OL = 5, OR = 6, SW = 7, SP = 8, B0 = 9; // 9..16 Beine: vl, vr, hl, hr je oben/unten
const kl = (v, a = 0, b = 1) => min(b, max(a, v)), ss = (a, b, x) => { const u = kl((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- Rassen ----------
const GRUND = { bein: 0.27, lang: 1, dick: 1, kopf: 1, schn: 1, schnb: 1, ohr: 'schlapp', rute: 'hoch', c: ['#cf8a42', '#f8e6c6', '#7a4324', '#5d3019'], fleck: 1, hals: 0, auge: 1, iris: '#5b2f16', band: '#d92b2b', pfote: 1, saat: 1, s: 1 };
export const RASSEN = {
  kalle: { lang: 0.92, dick: 1.1 },
  lulatsch: { bein: 0.47, lang: 1.06, dick: 0.8, kopf: 0.86, schn: 1.35, schnb: 0.78, ohr: 'spitz', c: ['#8f9bb0', '#eef1f6', '#5d6a82', '#4b566c'], fleck: 0, hals: 0.1, iris: '#3f7fa8', band: '#2f6fd0', rute: 'hoch', saat: 2 },
  wolke: { bein: 0.17, lang: 0.72, dick: 1.12, kopf: 1.06, schn: 0.62, schnb: 0.9, ohr: 'puschel', c: ['#fdf8f0', '#ffffff', '#f3e6d6', '#f0dcc8'], fleck: 0, rau: 0.02, iris: '#2b1a14', band: '#f05a9a', rute: 'ringel', saat: 3, s: 0.84 },
  wurst: { bein: 0.13, lang: 1.55, dick: 0.82, kopf: 0.84, schn: 1.3, schnb: 0.82, ohr: 'schlapp', c: ['#33262a', '#d98a3c', '#241a1e', '#2a1d20'], fleck: 2, iris: '#6a3a1a', band: '#38a24a', rute: 'lang', saat: 4 },
  schwarz: { bein: 0.36, lang: 1.05, dick: 0.94, kopf: 0.94, schn: 1.1, schnb: 0.95, ohr: 'schlapp', c: ['#2d2b36', '#3d3a47', '#232129', '#1f1d25'], fleck: 0, iris: '#8a5426', band: '#e0a020', rute: 'lang', saat: 5 },
};
// Gelenke je Rasse
function gelenke(F) {
  const L = F.lang, b = F.bein, by = b + 0.065, hx = 0.16 * L, rx = -0.19 * L, kx = hx + 0.13 + F.hals * 0.5, ky = by + 0.27 + F.hals;
  return { by, brust: [hx * 0.5, by, 0], hals: [hx + 0.03, by + 0.05, 0], kopf: [kx - 0.07, ky - 0.12, 0], K: [kx, ky, 0], hx, rx,
    BEIN: [0, 1, 2, 3].map((i) => { const hi = i > 1, s = i % 2 ? 1 : -1, x = hi ? rx : hx; return { hi, s, z: s * 0.083 * (0.5 + 0.5 * F.dick), h: [x, b + 0.01], k: hi ? [x - 0.05 * min(1, b / 0.25), b * 0.5] : [x + 0.004, b * 0.52], f: [hi ? x - 0.012 : x + 0.01, 0] }; }) };
}
// ---------- Koerper als verschmolzene Kugeln und Keulen ----------
const ell = (c, r, k, f, kn = 0.04) => ({ c, r, k, f, kn, d(x, y, z) { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], e = (z - c[2]) / r[2], l = hypot(a, b, e); if (l < 1e-6) return -min(...r); return (l * (l - 1)) / hypot(a / r[0], b / r[1], e / r[2]); } });
const keule = (a, b, r0, r1, k, f, kn = 0.03) => { const D = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = D[0] ** 2 + D[1] ** 2 + D[2] ** 2; return { k, f, kn, d(x, y, z) { const u = kl(((x - a[0]) * D[0] + (y - a[1]) * D[1] + (z - a[2]) * D[2]) / q); return hypot(x - a[0] - D[0] * u, y - a[1] - D[1] * u, z - a[2] - D[2] * u) - (r0 + (r1 - r0) * u); } }; };
function bauplan(F, G) {
  const P = [], d = F.dick, { by, hx, rx, K } = G, k = F.kopf, sl = F.schn, sb = F.schnb;
  P.push(ell([rx + 0.01, by - 0.002, 0], [0.13, 0.128 * d, 0.122 * d], RU, 0, 0.06), ell([(hx + rx) / 2 - 0.02, by - 0.006, 0], [(hx - rx) * 0.62, 0.128 * d, 0.124 * d], RU, 0, 0.06), ell([hx - 0.01, by + 0.012, 0], [0.128, 0.142 * d, 0.128 * d], BR, 0, 0.06));
  P.push(ell([(hx + rx) / 2, by - 0.05 * d, 0], [(hx - rx) * 0.55, 0.094 * d, 0.1 * d], RU, 1, 0.03), ell([hx + 0.055, by - 0.008, 0], [0.078, 0.11 * d, 0.082 * d], BR, 1, 0.03));
  P.push(keule([hx + 0.02, by + 0.04, 0], [K[0] - 0.035, K[1] - 0.09, 0], 0.104 * d, 0.1 * k, HA, 0, 0.05));
  const q = (x, y, z) => [K[0] + x * k, K[1] + y * k, z * k], r = (a, b, c) => [a * k, b * k, c * k];
  P.push(ell(q(0, 0.03, 0), r(0.158, 0.15, 0.162), KO, 0, 0.05)); for (const s of [-1, 1]) P.push(ell(q(0.05, -0.035, s * 0.068), r(0.1, 0.086, 0.08), KO, 0, 0.05));
  P.push(ell(q(0.13 + 0.035 * sl, -0.038, 0), r(0.085 * sl + 0.012, 0.064 * sb, 0.086 * sb), KO, 1, 0.045)); for (const s of [-1, 1]) P.push(ell(q(0.15 + 0.068 * sl, -0.045, s * 0.032 * sb), r(0.046, 0.045 * sb, 0.045 * sb), KO, 1, 0.022));
  if (F.fleck === 1) P.push(ell(q(0.118, 0.075, 0), r(0.05, 0.085, 0.022), KO, 1, 0.01));
  if (F.fleck === 2) for (const s of [-1, 1]) P.push(ell(q(0.126, 0.098, s * 0.058), r(0.03, 0.018, 0.022), KO, 1, 0.008));
  if (F.fleck === 1) P.push(ell(q(0.1, 0.036, 0.085), r(0.062, 0.072, 0.062), KO, 2, 0.01));
  for (const [i, b] of G.BEIN.entries()) { const o = B0 + 2 * i, t = F.bein / 0.27, dk = 0.55 + 0.45 * d, w = b.hi ? [0.088, 0.046, 0.037] : [0.062, 0.046, 0.039];
    P.push(keule([b.h[0], b.h[1] + 0.02, b.z * 0.92], [b.k[0], b.k[1], b.z], w[0] * dk, w[1] * dk, o, 0, 0.03)); P.push(keule([b.k[0], b.k[1], b.z], [b.f[0], 0.05, b.z], w[1] * dk, w[2] * dk, o + 1, F.fleck === 0 ? 0 : 1, 0.022));
    const p = F.pfote * min(1.06, 0.84 + 0.16 * t); P.push(ell([b.f[0] + 0.018, 0.032, b.z], [0.056 * p, 0.034, 0.046 * p], o + 1, 1, 0.02)); for (const e of [-1, 0, 1]) P.push(ell([b.f[0] + 0.058 * p - 0.006 * e * e, 0.024, b.z + e * 0.026 * p], [0.022, 0.022, 0.0165], o + 1, 1, 0.005)); }
  const sy = by + 0.06, sx = rx - 0.1, R = { hoch: [[0, 0, 0.034], [-0.075, 0.075, 0.033], [-0.1, 0.17, 0.027], [-0.075, 0.245, 0.018]], lang: [[0, 0, 0.032], [-0.1, 0.03, 0.028], [-0.2, 0.1, 0.024], [-0.27, 0.19, 0.016]], ringel: [[0, 0.02, 0.05], [-0.05, 0.1, 0.056], [0.01, 0.16, 0.052], [0.06, 0.13, 0.04]] }[F.rute];
  for (let i = 1; i < 4; i++) P.push(keule([sx + R[i - 1][0], sy + R[i - 1][1], 0], [sx + R[i][0], sy + R[i][1], 0], R[i - 1][2], R[i][2], i === 1 ? SW : SP, i === 3 && F.fleck !== 2 ? 1 : 0, 0.02));
  G.sw = [sx + 0.02, sy]; G.sp = [sx + R[1][0], sy + R[1][1]]; return P;
}
const glatt = (a, b, k) => { const h = max(k - Math.abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
function feld(P, rau = 0, Z = null) { return (x, y, z) => { let d = 1e3; for (const p of P) d = glatt(d, p.d(x, y, z), p.kn); if (rau) d -= rau * (0.5 + 0.5 * sin(x * 62 + 1.3 * sin(z * 50)) * sin(y * 58 + 2 * sin(x * 30)) * sin(z * 64 + 1)); return d; }; }
// Oberflaeche: je Gitterzelle mit Vorzeichenwechsel ein Punkt, dazwischen Vierecke
function haut(fn, lo, hi, h) {
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / h) + 1), id = (i, j, k) => i + n[0] * (j + n[1] * k), D = new Float32Array(n[0] * n[1] * n[2]);
  // grob vorab: weit weg vom Koerper nicht rechnen
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; ) { const d = fn(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); D[id(i, j, k)] = d; const w = d > 0.12 ? Math.floor((d * 0.5) / h) : 1; for (let m = 1; m < w && i + m < n[0]; m++) D[id(i + m, j, k)] = d; i += max(1, w); }
  const Q = new Int32Array(D.length).fill(-1), pos = [], I = [], E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => D[id(i + (m & 1), j + ((m >> 1) & 1), k + (m >> 2))]), neg = c.filter((v) => v < 0).length; if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, a = 0; for (const [p, q] of E) if (c[p] < 0 !== c[q] < 0) { const u = c[p] / (c[p] - c[q]); x += (p & 1) + u * ((q & 1) - (p & 1)); y += ((p >> 1) & 1) + u * (((q >> 1) & 1) - ((p >> 1) & 1)); z += (p >> 2) + u * ((q >> 2) - (p >> 2)); a++; }
    Q[id(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / a) * h, lo[1] + (j + y / a) * h, lo[2] + (k + z / a) * h);
  }
  const vier = (a, b, c, d, um) => { if (min(a, b, c, d) < 0) return; um ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const s = D[id(i, j, k)] < 0;
    if (s !== D[id(i + 1, j, k)] < 0) vier(Q[id(i, j - 1, k - 1)], Q[id(i, j, k - 1)], Q[id(i, j, k)], Q[id(i, j - 1, k)], !s);
    if (s !== D[id(i, j + 1, k)] < 0) vier(Q[id(i - 1, j, k - 1)], Q[id(i - 1, j, k)], Q[id(i, j, k)], Q[id(i, j, k - 1)], !s);
    if (s !== D[id(i, j, k + 1)] < 0) vier(Q[id(i - 1, j - 1, k)], Q[id(i, j - 1, k)], Q[id(i, j, k)], Q[id(i - 1, j, k)], !s); }
  return { pos, I };
}
const pack = (pos, N, K, W, F, T, I) => { const g = new THREE.BufferGeometry(), a = (n, d, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(d, s)); a('position', pos, 3); a('bk', K, 2); a('bw', W, 1); a('fa', F, 3); a('teil', T, 1); g.setIndex(I); if (N) a('normal', N, 3); else g.computeVertexNormals(); return g; };
// Schlauch durch Ringe [x, y, z, hoch, breit] (Ohren, Kiefer)
function schlauch(P, n, kn, farbe, teil) {
  const pos = [], K = [], W = [], I = [], m = P.length;
  P.forEach((p, i) => { const a = P[max(0, i - 1)], b = P[min(m - 1, i + 1)], d = new V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = new V(0, 0, 1), h = new V().crossVectors(s, d).normalize(), q = new V().crossVectors(d, h).normalize(), [ka, kb, w] = kn(i, p);
    for (let j = 0; j < n; j++) { const c = (j / n) * 2 * PI, x = cos(c) * p[3], y = sin(c) * p[4]; pos.push(p[0] + h.x * x + q.x * y, p[1] + h.y * x + q.y * y, p[2] + h.z * x + q.z * y); K.push(ka, kb); W.push(w); }
    if (i) for (let j = 0; j < n; j++) { const u = (i - 1) * n + j, v = (i - 1) * n + ((j + 1) % n); I.push(u, v, u + n, v, v + n, u + n); } });
  for (const e of [0, m - 1]) { const p = P[e], o = pos.length / 3, [ka, kb, w] = kn(e, p); pos.push(p[0], p[1], p[2]); K.push(ka, kb); W.push(w); for (let j = 0; j < n; j++) { const u = e * n + j, v = e * n + ((j + 1) % n); e ? I.push(u, v, o) : I.push(v, u, o); } }
  const c = new THREE.Color(farbe), N = pos.length / 3; return pack(pos, null, K, W, Array(N).fill([c.r, c.g, c.b]).flat(), Array(N).fill(teil), I);
}
const fest = (g, k, farbe, teil) => { const n = g.attributes.position.count, c = new THREE.Color(farbe); return pack([...g.attributes.position.array], [...g.attributes.normal.array], Array(n).fill([k, k]).flat(), Array(n).fill(1), Array(n).fill([c.r, c.g, c.b]).flat(), Array(n).fill(teil), g.index ? [...g.index.array] : [...Array(n).keys()]); };
const glattring = (P, n = 14) => { const C = new THREE.CatmullRomCurve3(P.map((p) => new V(p[0], p[1], p[2]))), A = new THREE.CatmullRomCurve3(P.map((p) => new V(p[3], p[4], 0))), L = []; for (let i = 0; i <= n; i++) { const p = C.getPoint(i / n), q = A.getPoint(i / n); L.push([p.x, p.y, p.z, max(0.002, q.x), max(0.002, q.y)]); } return L; };
const speicher = new Map();
function hundGeo(art) {
  if (speicher.has(art)) return speicher.get(art);
  const F = { ...GRUND, ...RASSEN[art] }, G = gelenke(F), P = bauplan(F, G), fn = feld(P, F.rau || 0), C = F.c.map((c) => new THREE.Color(c)), k = F.kopf, K = G.K;
  const lo = [G.rx - 0.44, -0.03, -0.24], hi = [K[0] + 0.34 * max(1, k * F.schn), K[1] + 0.24, 0.24], { pos, I } = haut(fn, lo, hi, 0.0105), n = pos.length / 3, N = [], BK = [], BW = [], FA = [], e = 0.003;
  for (let i = 0; i < n; i++) {
    const x = pos[3 * i], y = pos[3 * i + 1], z = pos[3 * i + 2], g = new V(fn(x + e, y, z) - fn(x - e, y, z), fn(x, y + e, z) - fn(x, y - e, z), fn(x, y, z + e) - fn(x, y, z - e)).normalize(); N.push(g.x, g.y, g.z);
    const w = new Float32Array(17), f = [0, 0, 0]; let fs = 0; for (const p of P) { const d = p.d(x, y, z); w[p.k] += Math.exp(-max(0, d + 0.01) / 0.017); const q = Math.exp(-(d + 0.02) / 0.0045); if (d < 0.05) { f[p.f] += q; fs += q; } }
    // Ruecken bleibt dunkel, Bauch und Brust hell: Anteil nach Hoehe
    let a = 0; for (let j = 1; j < 17; j++) if (w[j] > w[a]) a = j; let b = a ? 0 : 1; for (let j = 0; j < 17; j++) if (j !== a && w[j] > w[b]) b = j; BK.push(a, b); BW.push(w[a] / (w[a] + w[b]));
    const c = new THREE.Color(0, 0, 0); for (let j = 0; j < 3; j++) { const q = f[j] / (fs || 1); c.r += C[j].r * q; c.g += C[j].g * q; c.b += C[j].b * q; } FA.push(c.r, c.g, c.b);
  }
  const L = [pack(pos, N, BK, BW, FA, Array(n).fill(0), I)], q = (x, y, z, a, b) => [K[0] + x * k, K[1] + y * k, z * k, a * k, b * k], oh = F.c[3];
  for (const s of [-1, 1]) { const o = s < 0 ? OL : OR, R = { schlapp: [[-0.005, 0.135, s * 0.085, 0.02, 0.018], [-0.01, 0.145, s * 0.135, 0.046, 0.021], [0.0, 0.09, s * 0.176, 0.068, 0.019], [0.01, 0.0, s * 0.192, 0.08, 0.018], [0.016, -0.085, s * 0.19, 0.074, 0.017], [0.02, -0.15, s * 0.182, 0.045, 0.014], [0.021, -0.172, s * 0.178, 0.006, 0.005]], spitz: [[0.0, 0.1, s * 0.082, 0.05, 0.02], [-0.006, 0.165, s * 0.1, 0.052, 0.017], [-0.012, 0.24, s * 0.115, 0.036, 0.013], [-0.016, 0.305, s * 0.122, 0.014, 0.008], [-0.017, 0.325, s * 0.124, 0.003, 0.003]], puschel: [[0.0, 0.13, s * 0.09, 0.03, 0.03], [0.0, 0.12, s * 0.16, 0.06, 0.05], [0.005, 0.04, s * 0.2, 0.074, 0.054], [0.01, -0.04, s * 0.196, 0.05, 0.04], [0.01, -0.07, s * 0.19, 0.006, 0.006]] }[F.ohr].map((p) => q(...p));
    L.push(schlauch(glattring(R), 16, (i, p) => [o, KO, ss(0, 0.22, i / 14) * 0.96 + 0.04], oh, 1)); }
  const nx = 0.15 + 0.11 * F.schn; L.push(fest(new THREE.SphereGeometry(0.036 * k, 18, 14).scale(0.72, 0.74, 1.12).translate(K[0] + nx * k, K[1] + (-0.006) * k, 0), KO, '#1a1215', 3));
  L.push(schlauch(glattring([q(0.07, -0.078, 0, 0.012, 0.03), q(0.12, -0.09, 0, 0.02, 0.056), q(0.12 + 0.07 * F.schn, -0.088, 0, 0.019, 0.05 * F.schnb), q(0.135 + 0.095 * F.schn, -0.078, 0, 0.006, 0.02)], 8), 14, () => [KI, KI, 1], F.c[1], 2));
  // Halsband
  const hb = new THREE.TorusGeometry(0.108 * (F.dick * 0.5 + k * 0.5), 0.0155, 10, 36), ax = new V(K[0] - 0.035 - G.hx - 0.02, K[1] - 0.09 - G.by - 0.04, 0).normalize(), hp = [G.hx + 0.02 + (K[0] - 0.055 - G.hx) * 0.5, G.by + 0.04 + (K[1] - 0.13 - G.by) * 0.55];
  hb.scale(1, 1, 1.5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 0, 1), ax)).translate(hp[0], hp[1], 0); L.push(fest(hb, HA, F.band, 4));
  G.band = [hp[0] + ax.y * 0.118 * (F.dick * 0.5 + k * 0.5), hp[1] - ax.x * 0.118 * (F.dick * 0.5 + k * 0.5)];
  // Oberflaeche des Kopfes von vorn abtasten (Mundlinie, Augensitz)
  const vorn = (y, z, ab = 0) => { let x = K[0] + 0.5; for (let i = 0; i < 60; i++) { const d = fn(x, y, z); if (d < 0.0015) break; x -= max(0.002, d * 0.8); } return x + ab; };
  const aus = { F, G, geo: mergeGeometries(L), vorn, K, k }; speicher.set(art, aus); return aus;
}
// ---------- Werkstoff ----------
const SKIN = `attribute vec2 bk; attribute float bw; attribute float teil; attribute vec3 fa; uniform sampler2D kn;
mat4 kno(float b){ int p=int(b+.5)*3; vec4 a=texelFetch(kn,ivec2(p,0),0), c=texelFetch(kn,ivec2(p+1,0),0), d=texelFetch(kn,ivec2(p+2,0),0); return transpose(mat4(a,c,d,vec4(0.,0.,0.,1.))); }
mat4 haut(){ return kno(bk.x)*bw+kno(bk.y)*(1.-bw); }`;
function stoff(kn) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, envMapIntensity: 0.5 });
  m.onBeforeCompile = (s) => { s.uniforms.kn = kn;
    s.vertexShader = s.vertexShader.replace('void main() {', SKIN + ' varying vec3 vR,vF; varying float vT; void main() { mat4 HM=haut(); vR=position; vF=fa; vT=teil;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=mat3(HM)*normal;').replace('#include <begin_vertex>', 'vec3 transformed=(HM*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vR,vF; varying float vT; float hz(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
      float rz(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z); } void main() {`)
      .replace('#include <color_fragment>', 'vec3 fc=vF; if(vT<1.5) fc*=.9+.2*rz(vec3(vR.x*46.+vR.y*20.,vR.y*34.,vR.z*60.)); diffuseColor.rgb=fc;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vT>2.5&&vT<3.5?.25:roughness;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*.16*vec3(1.05,.97,.9);'); };
  m.customProgramCacheKey = () => 'bushund'; return m;
}
export const KONTUR = { a: 0.0045, b: 0.0019 };
const tuscheStoff = (kn) => { const m = new THREE.MeshBasicMaterial({ color: 0x1d1017, side: THREE.BackSide }); m.onBeforeCompile = (s) => { if (kn) s.uniforms.kn = kn;
  s.vertexShader = s.vertexShader.replace('void main() {', (kn ? SKIN : '') + ' void main() { ' + (kn ? 'mat4 HM=haut(); vec3 kn3=mat3(HM)*normal;' : 'vec3 kn3=normal;')).replace('#include <begin_vertex>', kn ? 'vec3 transformed=(HM*vec4(position,1.)).xyz;' : 'vec3 transformed=position;').replace('#include <project_vertex>', `vec4 kmv=modelViewMatrix*vec4(transformed,1.); kmv.xyz+=normalize(normalMatrix*kn3)*(${KONTUR.a}+${KONTUR.b}*-kmv.z); vec4 mvPosition=kmv; gl_Position=projectionMatrix*mvPosition;`); }; m.customProgramCacheKey = () => 'bushundkontur' + !!kn; return m; };
let um0; const umriss = (g) => { const m = new THREE.Mesh(g, (um0 ??= tuscheStoff(null))); m.userData.kind = 'noink'; m.castShadow = false; return m; };
const tiefe = (kn) => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = (s) => { s.uniforms.kn = kn; s.vertexShader = s.vertexShader.replace('void main() {', SKIN + ' void main() { mat4 HM=haut();').replace('#include <begin_vertex>', 'vec3 transformed=(HM*vec4(position,1.)).xyz;'); }; m.customProgramCacheKey = () => 'bushundtiefe'; return m; };
const kennung = (kn, id) => new THREE.ShaderMaterial({ uniforms: { kn, id: { value: id } }, vertexShader: SKIN + ' uniform float id; varying vec3 vN; varying float vZ; flat varying float vK; void main(){ mat4 HM=haut(); vK=id+(teil>1.5&&teil<2.5?0.:teil)+(teil>.5&&teil<1.5&&position.z>0.?8.:0.); vec4 mv=modelViewMatrix*(HM*vec4(position,1.)); vN=normalize(normalMatrix*(mat3(HM)*normal)); vZ=-mv.z; gl_Position=projectionMatrix*mv; }', fragmentShader: 'varying vec3 vN; varying float vZ; flat varying float vK; void main(){ vec3 n=normalize(vN); gl_FragColor=vec4(n.xy*.45,vK,vZ); }' });
// ---------- Skelett rechnen ----------
const DZ = (x, y, a) => { const c = cos(a), s = sin(a); return new M4().set(c, -s, 0, x - c * x + s * y, s, c, 0, y - s * x - c * y, 0, 0, 1, 0, 0, 0, 0, 1); };
const DY = (x, z, a) => { const c = cos(a), s = sin(a); return new M4().set(c, 0, s, x - c * x - s * z, 0, 1, 0, 0, -s, 0, c, z + s * x - c * z, 0, 0, 0, 1); };
const DX = (y, z, a) => { const c = cos(a), s = sin(a); return new M4().set(1, 0, 0, 0, 0, c, -s, y - c * y + s * z, 0, s, c, z - s * y - c * z, 0, 0, 0, 1); };
const SCH = (x, y, z) => new M4().makeTranslation(x, y, z);
// Gangarten, Beinfolge (vl, vr, hl, hr); lang und hub in Beinlaengen
export const GANG = { geht: { auf: 0.64, ph: [0.25, 0.75, 0, 0.5], hub: 0.26, lang: 1.55 }, trabt: { auf: 0.48, ph: [0, 0.5, 0.5, 0], hub: 0.34, lang: 2.3 } };
const ein = (a) => a - Math.floor(a);
export function kartenbild(name = 'KALLE', farbe = '#d92b2b', art = 'kalle') { return (c, w, h) => {
  c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = farbe; c.fillRect(0, 0, w, h * 0.3); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 ${h * 0.165}px "Libre Franklin"`; c.fillText('MONATSKARTE', w / 2, h * 0.165, w * 0.92);
  const F = { ...GRUND, ...RASSEN[art] }, x = w * 0.22, y = h * 0.65, r = h * 0.2; c.fillStyle = '#bfe0f0'; c.fillRect(w * 0.05, h * 0.37, w * 0.34, h * 0.55); const k = (X, Y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(X, Y, a, b, 0, 0, 7); c.fill(); };
  k(x, y, r, r, F.c[0]); for (const s of [-1, 1]) k(x + s * r * 1.02, y + r * 0.15, r * 0.3, r * 0.75, F.c[3]); k(x, y + r * 0.42, r * 0.5, r * 0.4, F.c[1]); for (const s of [-1, 1]) { k(x + s * r * 0.4, y - r * 0.2, r * 0.2, r * 0.24, '#fff'); k(x + s * r * 0.4, y - r * 0.18, r * 0.13, r * 0.16, '#1a1215'); } k(x, y + r * 0.2, r * 0.17, r * 0.12, '#1a1215');
  c.fillStyle = '#1d1a26'; c.font = `900 ${h * 0.2}px "Libre Franklin"`; c.fillText(name, w * 0.69, h * 0.52, w * 0.54); c.fillStyle = '#5b6070'; for (const [a, b] of [[0.45, 0.48], [0.45, 0.36]]) { const yy = a === 0.45 && b === 0.48 ? 0.68 : 0.8; c.fillRect(w * 0.46, h * yy, w * b, h * 0.06); }
  c.strokeStyle = '#1d1017'; c.lineWidth = h * 0.045; c.strokeRect(0, 0, w, h);
}; }

export class Hund {
  constructor(art = 'kalle', { karte = true, name } = {}) {
    const A = (this.A0 = hundGeo(art)), { F, G, geo, K, k, vorn } = A; this.art = art; this.F = F; this.G = G; this.s = F.s; this.g = new THREE.Group(); this.L = [];
    const D = (this.D = new Float32Array(17 * 3 * 4)), tx = (this.tx = new THREE.DataTexture(D, 51, 1, THREE.RGBAFormat, THREE.FloatType)), kn = { value: tx }, I = new THREE.Mesh(geo, stoff(kn)), U = new THREE.Mesh(geo, tuscheStoff(kn));
    I.frustumCulled = U.frustumCulled = false; I.castShadow = I.receiveShadow = true; I.customDepthMaterial = tiefe(kn); I.userData.kind = 'figure'; I.userData.idm = kennung(kn, 26000 + 40 * newId()); U.userData.kind = 'noink'; this.g.add(I, U); this.haut = I;
    const H = (this.kg = new THREE.Group()); H.matrixAutoUpdate = false; this.g.add(H); const S = THREE.MeshStandardMaterial, E = (c, e = 0.25, r = 0.3) => new S({ color: c, roughness: r, emissive: new THREE.Color(c).multiplyScalar(e) }), weiss = E('#ffffff', 0.42), dunkel = E('#140d10', 0.05, 0.2), iris = E(F.iris, 0.3), fell = E(F.fleck === 1 ? F.c[0] : F.c[0], 0.16, 0.92), fell2 = E(F.fleck === 1 ? F.c[2] : F.c[0], 0.16, 0.92), rosa = E('#f0707e', 0.25, 0.6), tusche = new S({ color: 0x1d1017, roughness: 1 }), schlund = new THREE.MeshBasicMaterial({ color: 0x4a1420 }), blitz = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const N = (g, m, o = {}) => { const q = new THREE.Mesh(g, m); q.castShadow = false; q.receiveShadow = false; q.userData.oid = o.id ?? newId(); if (o.still) q.userData.kind = 'noink'; if (o.rand) q.add(umriss(g)); return q; };
    const R = (this.R = 0.05 * F.auge * k), ey = K[1] + 0.052 * k, ez = 0.06 * k, kappe = (r, w) => new THREE.SphereGeometry(r, 26, 12, 0, 2 * PI, 0, w).rotateZ(-PI / 2);
    this.augen = [-1, 1].map((s) => { const au = new THREE.Group(), x = vorn(ey, s * ez); au.position.set(x - R * 0.5, ey, s * ez); au.rotation.y = s * -0.3; const kopf = N(new THREE.SphereGeometry(R, 26, 20), weiss, { rand: true }), ir = N(kappe(R * 1.012, 0.86), iris, { still: true }), pu = N(kappe(R * 1.03, 0.56), dunkel, { still: true }), g1 = N(new THREE.SphereGeometry(R * 0.2, 12, 10), blitz, { still: true }), g2 = N(new THREE.SphereGeometry(R * 0.1, 10, 8), blitz, { still: true }), rand = N(new THREE.TorusGeometry(R * 0.76, R * 0.05, 8, 30).rotateY(PI / 2).translate(R * 0.66, 0, 0), dunkel, { still: true });
      const f = s > 0 ? fell2 : fell, li = N(new THREE.SphereGeometry(R * 1.1, 26, 12, 0, 2 * PI, 0, PI / 2), f), lu = N(new THREE.SphereGeometry(R * 1.09, 26, 12, 0, 2 * PI, 0, PI / 2).rotateX(PI), f), br = N(new THREE.CapsuleGeometry(R * 0.17, R * 0.85, 6, 12).rotateX(PI / 2), E(F.fleck === 2 ? F.c[1] : F.c[3], 0.1, 0.9)); au.add(kopf, ir, rand, pu, g1, g2, li, lu, br); H.add(au); return { s, au, ir, pu, rand, g1, g2, li, lu, br }; });
    this.strich = N(new THREE.BufferGeometry(), tusche, { still: true }); H.add(this.strich); const nx = K[0] + (0.15 + 0.11 * F.schn) * k; this.nl = N(new THREE.SphereGeometry(0.009 * k, 10, 8).scale(1, 0.6, 1.5).translate(nx + 0.016 * k, K[1] + 0.012 * k, -0.008 * k), blitz, { still: true }); H.add(this.nl); this.mund = [K[1] - 0.066 * k, 0.07 * k * F.schnb]; this.vorn = vorn;
    this.kiefer = new THREE.Group(); this.kiefer.matrixAutoUpdate = false; this.g.add(this.kiefer); this.zunge = N(new THREE.SphereGeometry(1, 18, 14), rosa); this.zlinie = N(new THREE.CapsuleGeometry(0.0025, 0.03 * k, 4, 8).rotateZ(PI / 2), E('#b8404e', 0.2), { still: true }); this.kiefer.add(this.zunge); this.maulloch = N(new THREE.SphereGeometry(1, 16, 12), schlund, { still: true }); H.add(this.maulloch);
    this.karte = new THREE.Group(); this.karte.visible = karte; this.g.add(this.karte); const kw = 0.168, kh = 0.112, kt = canvasTex(504, 336, kartenbild(name ?? { kalle: 'KALLE', lulatsch: 'LULU', wolke: 'FLOCKE', wurst: 'WURST', schwarz: '' }[art], F.band, art)), kid = newId(), blatt = new THREE.Mesh(new THREE.BoxGeometry(0.005, kh, kw), [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshBasicMaterial(i < 2 ? { map: kt, color: 0xf0eeee } : { color: 0x1d1017 }))); blatt.position.y = -0.02 - kh / 2; blatt.userData.kind = 'noink'; blatt.castShadow = true; this.kartenstoff = blatt.material;
    this.karte.add(blatt, N(new THREE.TorusGeometry(0.014, 0.0035, 8, 18).rotateY(PI / 2).translate(0, -0.01, 0), E('#c9ced8', 0.2, 0.3), { id: kid }));
  }
  // Pose -> 17 Matrizen (Weltlage steckt darin)
  knochen(p, t) {
    const { G, F } = this, s = this.s * (p.s ?? 1), b = F.bein, ga = GANG[p.gang], W = SCH(p.x || 0, p.y || 0, p.z || 0).multiply(new M4().makeRotationY(p.r || 0)).multiply(new M4().makeScale(s, s, s)), sd = F.saat, si = p.sitz || 0, li = p.lieg || 0, ab = p.ablage || 0;
    let ph = 0, hub = 0, nick = p.nick || 0, roll = p.roll || 0; if (ga) { ph = ein((p.weg || 0) / (ga.lang * b * s)); hub = 0.05 * b * cos(ph * 4 * PI); nick += 0.02 * sin(ph * 4 * PI + 1); roll += 0.035 * sin(ph * 2 * PI); }
    const atem = 0.0035 * sin(t * (p.hechel ? 11 : 2.2) + sd * 5), by = G.by, px = G.rx, py = b + 0.02, senk = hub + atem + (p.senk || 0) - si * (b - 0.085) - li * (b - 0.07);
    const na = nick + 0.66 * si * min(1.25, 0.27 / b + 0.25) * (1 - li), R = SCH(0, senk, 0).multiply(DZ(px, py, na)).multiply(DX(by, 0, roll)), Br = R.clone().multiply(DZ(G.brust[0], G.brust[1], (p.brust || 0) - 0.1 * li)), L = Array(17); L[RU] = R.multiply(DY(0, 0, p.hueft || 0)); L[BR] = Br;
    const gn = ga ? 0.07 * sin(ph * 4 * PI + 0.6) : 0, kopf = p.kopf || 0, d = p.dreh || 0, hw = -0.42 * na * (1 - 0.3 * si) + kopf * 0.35 + gn - 1.05 * ab + 0.012 * sin(t * 1.1 + sd * 3), kw = -0.5 * na * (1 - 0.1 * si) + kopf * 0.65 - gn * 0.8 + 0.85 * ab;
    const Ha = Br.clone().multiply(DZ(G.hals[0], G.hals[1], hw)).multiply(DY(G.hals[0], 0, d * 0.35)), Ko = Ha.clone().multiply(DZ(G.kopf[0], G.kopf[1], kw)).multiply(DY(G.kopf[0], 0, d * 0.65)).multiply(DX(G.kopf[1] + 0.06, 0, p.neig || 0)); L[HA] = Ha; L[KO] = Ko;
    const mo = p.maul || 0, K = this.A0.K, k = F.kopf; L[KI] = Ko.clone().multiply(DZ(K[0] + 0.07 * k, K[1] - 0.06 * k, -0.3 * mo));
    // Ohren: haengen nach unten (Schwerkraft), schwingen nach (ohrs = Nachschwingen vor/zurueck, ohrq = seitlich), heben (ohr)
    const zuck = (q) => 0.35 * max(0, sin(t * 0.9 + sd * 9 + q)) ** 30 * sin(t * 26), ho = F.ohr === 'spitz' ? 0.25 : 1, oh = p.ohr || 0, kn = kopf + na * 0.1 - ab * 0.2, ox = K[0], oy = K[1] + 0.13 * k, oz = 0.1 * k;
    [OL, OR].forEach((o, i) => { const q = i ? 1 : -1; L[o] = Ko.clone().multiply(DX(oy, q * oz, q * -(oh * 0.55 + (p.ohrq || 0) * q * 0.5 + gn * 1.4 + 0.03) * ho - (p.neig || 0) * 0.55 * ho + zuck(i * 2))).multiply(DZ(ox, oy, ((p.ohrs || 0) - kn * 0.75 - gn * 2) * ho)); });
    const we = (p.wedel ?? 0.4) * sin(t * (p.takt ?? 13) + sd * 2); L[SW] = L[RU].clone().multiply(DY(G.sw[0], 0, we * 0.7)).multiply(DZ(G.sw[0], G.sw[1], (p.rute || 0) - 0.5 * si + 0.7 * li)); L[SP] = L[SW].clone().multiply(DY(G.sp[0], 0, (p.wedel ?? 0.4) * 0.75 * sin(t * (p.takt ?? 13) + sd * 2 - 0.9))).multiply(DZ(G.sp[0], G.sp[1], -0.25 * li));
    G.BEIN.forEach((e, i) => {
      const Bm = e.hi ? L[RU] : Br; let fx = e.f[0], fy = 0, fl = 0, fz = 0;
      if (ga) { const q = ein(ph + ga.ph[i]), l = ga.lang * b; if (q < ga.auf) fx += l * (ga.auf / 2 - q); else { const u = (q - ga.auf) / (1 - ga.auf), w = u * u * (3 - 2 * u); fx += -(l * ga.auf) / 2 + l * ga.auf * w; fy = ga.hub * b * sin(PI * u) * (1 - 0.25 * u); fl = sin(PI * u) * -0.8; } }
      if (si) { const h = new V(e.h[0], e.h[1], 0).applyMatrix4(Bm); fx += ((e.hi ? G.rx + 0.15 : h.x + 0.02) - fx) * si; if (e.hi) fz = e.s * 0.035 * si; }
      if (li) fx += ((e.hi ? G.rx + 0.16 : e.h[0] + 0.19) - fx) * li;
      if (p.bein?.[i]) { const q = p.bein[i]; fx = e.f[0] + q[0]; fy = q[1]; fl = q[2] || 0; }
      const M = Bm.clone().invert(), f = new V(fx, fy, 0).applyMatrix4(M), [hx, hy] = e.h, [kx, ky] = e.k, l1 = hypot(kx - hx, ky - hy), l2 = hypot(e.f[0] - kx, -ky), dx = f.x - hx, dy = f.y - hy, D = min((l1 + l2) * 0.998, max(Math.abs(l1 - l2) + 0.01, hypot(dx, dy))), a = acos(kl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)), w1 = atan2(dy, dx) + (e.hi ? -a : a) * (e.hi && si > 0.5 ? 1 : 1), x1 = hx + cos(w1) * l1, y1 = hy + sin(w1) * l1, n = hypot(dx, dy) || 1, zx = hx + (dx / n) * D, zy = hy + (dy / n) * D, w2 = atan2(zy - y1, zx - x1);
      L[B0 + 2 * i] = Bm.clone().multiply(SCH(0, 0, fz * 0.6)).multiply(DZ(hx, hy, w1 - atan2(ky - hy, kx - hx))); L[B0 + 2 * i + 1] = Bm.clone().multiply(SCH(x1 - kx, y1 - ky, fz)).multiply(DZ(kx, ky, w2 - atan2(-ky, e.f[0] - kx) + fl * 0.4));
    });
    return L.map((m) => W.clone().multiply(m));
  }
  // g: { lid 0..1 zu, unten, brau -1 traurig..1 streng, hoch 0..1 | [l, r], blick [seitlich, hoch], laune -1..1, zunge 0..1, weit } ; k: { pendel (rad vor/zurueck), quer (rad seitlich), dreh }
  zeige(p, cam, t, { lid = 0.06, unten = 0, brau = -0.15, hoch = 0.25, blick = [0, 0], laune = 0.5, zunge = 0, weit = 0, blinzeln = true, glanz = 1 } = {}, ka = {}) {
    this.g.visible = true; const L = (this.L = this.knochen(p, t)), D = this.D; L.forEach((m, k) => { const e = m.elements, o = k * 12; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) D[o + r * 4 + c] = e[c * 4 + r]; }); this.tx.needsUpdate = true;
    this.kg.matrix.copy(L[KO]); this.kg.matrixWorldNeedsUpdate = true; this.kiefer.matrix.copy(L[KI]); this.kiefer.matrixWorldNeedsUpdate = true;
    const R = this.R, bl = blinzeln ? max(0, sin(t * 1.55 + this.F.saat * 2.1)) ** 90 : 0;
    for (const a of this.augen) { const q = min(1, lid + bl * (1 - lid)), y = kl(blick[0] - a.s * 0.12, -0.6, 0.6), h = kl(blick[1], -0.5, 0.5), hh = Array.isArray(hoch) ? hoch[a.s > 0 ? 1 : 0] : hoch, W = (o) => o.rotation.set(0, y, h, 'YZX'); W(a.ir); W(a.pu); W(a.rand); a.pu.scale.setScalar(1 + 0.14 * weit); const d = (y0, h0, r) => new V(cos(h0) * cos(y0), sin(h0), -sin(y0) * cos(h0)).multiplyScalar(r);
      a.g1.position.copy(d(y + 0.26, h + 0.34, R * 0.97)); a.g2.position.copy(d(y - 0.24, h - 0.3, R * 0.99)); a.g1.visible = a.g2.visible = q < 0.75 && glanz > 0; a.g1.scale.setScalar(glanz);
      a.li.rotation.set(a.s * brau * 0.3, 0, 0.95 - q * 1.2); a.lu.rotation.z = -0.98 + unten * 0.7 + q * 0.38; a.br.position.set(R * (0.72 - 0.16 * hh), R * (1.12 + 0.34 * hh - 0.14 * brau), a.s * R * 0.05); a.br.rotation.set(a.s * (-0.42 * brau), 0, 0); }
    const la = Math.round(kl(laune, -1, 1) * 20) / 20; if (la !== this.la) { this.la = la; const P = [], [my, mb] = this.mund, k = this.F.kopf; for (let i = -8; i <= 8; i++) { const u = i / 8, y = my + 0.012 * k * Math.abs(u) ** 0.5 * 0 + 0.034 * k * la * u * u - 0.009 * k * (1 - (1 - Math.abs(u) * 2) ** 2) * (Math.abs(u) < 0.5 ? 1 : Math.max(0, 1)); P.push(new V(this.vorn(y, u * mb, 0.001), y, u * mb)); } const Q = []; for (let i = 0; i <= 5; i++) { const y = my + 0.045 * k * (1 - i / 5); Q.push(new V(this.vorn(y, 0, 0.001), y, 0)); } this.strich.geometry.dispose(); this.strich.geometry = mergeGeometries([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, 0.0048 * k, 8), new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), 12, 0.0044 * k, 8)]); }
    const K = this.A0.K, k = this.F.kopf, sl = this.F.schn, mo = p.maul || 0; this.maulloch.visible = mo > 0.05; this.maulloch.position.set(K[0] + (0.1 + 0.055 * sl) * k, K[1] - 0.084 * k, 0); this.maulloch.scale.set(0.055 * k * sl, (0.012 + 0.03 * mo) * k, 0.05 * k * this.F.schnb); this.zunge.visible = mo > 0.15 || zunge > 0.05; const z = max(zunge, 0.15); this.zunge.position.set(K[0] + (0.1 + (0.085 + 0.03 * z) * sl) * k, K[1] - (0.072 + 0.02 * z) * k, 0); this.zunge.scale.set((0.03 + 0.022 * z) * k, 0.0095 * k, 0.032 * k); this.zunge.rotation.z = -0.55 * z;
    // Karte haengt am Halsband senkrecht, schwingt als Pendel
    if (this.karte.visible) { const s = this.s * (p.s ?? 1), q = new V(this.G.band[0], this.G.band[1], 0).applyMatrix4(L[HA]); const B = new V(this.G.hx + 0.14, this.G.by, 0).applyMatrix4(L[BR]), w = (p.r || 0), vx = cos(w), vz = -sin(w), vf = (B.x - q.x) * vx + (B.z - q.z) * vz + 0.02 * s, tf = max(0.05 * s, q.y - B.y), an = kl(atan2(vf, tf), 0.05, 0.75); q.x += vx * 0.012 * s; q.z += vz * 0.012 * s; this.karte.position.copy(q); this.karte.rotation.order = 'YZX'; this.karte.rotation.set(ka.quer || 0, (p.r || 0) + (ka.dreh || 0) + (p.dreh || 0) * 0.35, max(ka.lehn ?? an, 0) + Math.abs(ka.pendel || 0) * 0.8); this.karte.scale.setScalar(s * (ka.gross ?? 1.15)); this.karte.userData.q = q; }
    return this;
  }
  // Weltpunkt aus Ruhekoordinaten am Knochen: 3 Kopf, 0 Rumpf, 1 Brust ...
  punkt(q, k = KO) { return new V(...q).applyMatrix4(this.L[k]); }
  get kopfmitte() { return this.punkt(this.A0.K); }
  dunkler(f) { this.kartenstoff[0].color.setScalar(f); this.kartenstoff[1].color.setScalar(f); }
}
