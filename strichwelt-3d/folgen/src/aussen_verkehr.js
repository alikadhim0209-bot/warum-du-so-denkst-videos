// Fernverkehr: einfache, stilgleiche Wagen (instanziert) fuer Gegenfahrbahn, Hintergrund und Parkreihen.
import * as THREE from 'three';
import { newId, rng, clamp } from './engine.js';
import { Bau, vielfach, tusche } from './aussen_bau.js';
import { scheine } from './aussen_wetter.js';

// Seitenumriss je Art: Rumpf (untere Kante, Haube, Heck) und Kabine; Laenge entlang x, vorn +x
const ART = {
  limo: { L: 4.6, W: 1.84, r: 0.35, rumpf: [[-2.3, 0.34], [2.26, 0.34], [2.3, 0.62], [1.95, 0.84], [0.95, 0.95], [-1.45, 1.02], [-2.2, 1.0], [-2.3, 0.78]], kab: [[1.0, 0.93], [0.15, 1.42], [-0.95, 1.44], [-1.75, 1.0]] },
  gelaende: { L: 4.7, W: 1.95, r: 0.39, rumpf: [[-2.32, 0.42], [2.3, 0.42], [2.35, 0.8], [2.2, 1.04], [1.1, 1.12], [-2.25, 1.14], [-2.35, 0.8]], kab: [[1.12, 1.1], [0.5, 1.74], [-1.95, 1.78], [-2.28, 1.12]] },
  kombi: { L: 4.7, W: 1.84, r: 0.35, rumpf: [[-2.33, 0.36], [2.28, 0.36], [2.33, 0.66], [2.1, 0.88], [1.0, 0.96], [-2.3, 0.98], [-2.35, 0.7]], kab: [[1.0, 0.94], [0.4, 1.44], [-1.95, 1.46], [-2.26, 0.98]] },
  pritsche: { L: 5.4, W: 2.0, r: 0.42, rumpf: [[-2.7, 0.5], [2.66, 0.5], [2.72, 0.9], [2.55, 1.12], [1.35, 1.18], [-0.45, 1.2], [-0.45, 1.16], [-2.7, 1.16]], kab: [[1.35, 1.16], [0.75, 1.82], [-0.35, 1.84], [-0.5, 1.18]] },
  laster: { L: 8.2, W: 2.4, r: 0.5, rumpf: [[2.0, 0.55], [4.1, 0.55], [4.1, 1.7], [3.9, 1.9], [2.0, 1.9]], kab: [[3.95, 1.85], [3.6, 2.75], [2.0, 2.8], [2.0, 1.85]], koffer: [-4.1, 1.85, 0.75, 3.35] },
};
const verjuengt = (g, y0, y1, k) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = clamp((P.getY(i) - y0) / (y1 - y0)); P.setZ(i, P.getZ(i) * (1 - k * u)); } g.computeVertexNormals(); return g; };
const umriss = (pts, w, b) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -(w - 2 * b) / 2);
// Lack in 'glanz' (Farbe je Exemplar), alles andere mit festen Farben
export function wagenBau(W, art, { licht = false, brems = false } = {}) {
  const A = ART[art], B = new Bau(W), id = newId(); B.geo('glanz', umriss(A.rumpf, A.W, 0.07), { id });
  const y0 = Math.min(...A.kab.map((p) => p[1])), y1 = Math.max(...A.kab.map((p) => p[1])), k = 0.2; B.geo('glanz', verjuengt(umriss(A.kab, A.W * 0.96, 0.05), y0, y1, k), { id: newId() });
  if (A.koffer) { const [a, b, c, d] = A.koffer; B.kasten('farbe', [b - a, d - c, 2.44], [(a + b) / 2, (c + d) / 2, 0], { c: 0xf0f0ee }); B.kasten('farbe', [b - a + 1.9, 0.2, 1.1], [(a + b) / 2 + 0.9, 0.65, 0], { c: 0x24242a }); }
  // Fenster: Seiten, Front, Heck
  const mitte = [A.kab.reduce((s, p) => s + p[0], 0) / A.kab.length, (y0 + y1) / 2], sch = A.kab.map(([x, y]) => [mitte[0] + (x - mitte[0]) * 0.86, mitte[1] + (y - mitte[1]) * 0.7]);
  for (const s of [-1, 1]) { const g = new THREE.ShapeGeometry(new THREE.Shape(sch.map((p) => new THREE.Vector2(...p)))), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = clamp((P.getY(i) - y0) / (y1 - y0)); P.setZ(i, s * (A.W * 0.48 * (1 - k * u) + 0.012)); } if (s < 0) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; } g.computeVertexNormals(); B.geo('glas', g, { c: 0x27324a }); B.kasten('farbe', [0.05, (y1 - y0) * 0.72, 0.02], [mitte[0] - 0.05, mitte[1], s * (A.W * 0.44 + 0.02)], { c: 0x15161c, r: [-s * k * 0.55, 0, 0] }); }
  const quer = (p, q, c) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]), w = Math.atan2(q[1] - p[1], q[0] - p[0]); B.kasten('glas', [l * 0.84, 0.02, A.W * 0.76], [m[0] + Math.sin(-w) * -0.055 * Math.sign(1), m[1] + Math.cos(w) * 0.055 * (q[0] < p[0] ? -1 : 1) * -1, 0], { c, r: [0, 0, w] }); };
  { const [a, b] = [A.kab[0], A.kab[1]], w = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = Math.sin(w), ny = -Math.cos(w); B.kasten('glas', [l * 0.84, 0.03, A.W * 0.78], [(a[0] + b[0]) / 2 + nx * 0.05, (a[1] + b[1]) / 2 + ny * 0.05, 0], { c: 0x2a3752, r: [0, 0, w] }); }
  { const [a, b] = [A.kab[3], A.kab[2]], w = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -Math.sin(w), ny = Math.cos(w); if (!A.koffer) B.kasten('glas', [l * 0.8, 0.03, A.W * 0.76], [(a[0] + b[0]) / 2 + nx * 0.05, (a[1] + b[1]) / 2 + ny * 0.05, 0], { c: 0x222c42, r: [0, 0, w] }); }
  // Raeder, Schweller, Leuchten, Kennzeichen
  const vx = A.koffer ? 3.05 : A.L * 0.3, hx = A.koffer ? -2.6 : -A.L * 0.29; for (const x of [vx, hx]) for (const s of [-1, 1]) { B.rohr('farbe', A.r, A.r, 0.24, [x, A.r, s * (A.W / 2 - 0.1)], { c: 0x141418, r: [Math.PI / 2, 0, 0], n: 18 }); B.rohr('metall', A.r * 0.62, A.r * 0.62, 0.02, [x, A.r, s * (A.W / 2 + 0.025)], { c: 0xb8bec8, r: [Math.PI / 2, 0, 0], n: 10 }); B.rohr('farbe', A.r * 1.16, A.r * 1.16, 0.02, [x, A.r + 0.03, s * (A.W / 2 - 0.0)], { c: 0x101014, r: [Math.PI / 2, 0, 0], n: 18 }); }
  const f = A.rumpf.reduce((m, p) => (p[0] > m[0] ? p : m)), fx = f[0] + 0.05, fy = A.koffer ? 1.05 : f[1] + 0.02, bx = -A.L / 2 - 0.05, by = A.koffer ? 0.95 : 0.84;
  for (const s of [-1, 1]) { B.kasten('leucht', [0.05, 0.15, 0.42], [fx, fy, s * A.W * 0.33], { c: 0xfff6e2, l: licht ? 5 : 1 }); B.kasten('leucht', [0.05, 0.13, 0.4], [bx, by, s * A.W * 0.33], { c: 0xff2a1c, l: brems ? 3 : licht ? 1.5 : 0.62 }); }
  B.kasten('farbe', [0.05, 0.13, A.W * 0.42], [fx, fy, 0], { c: 0x17181e }); B.kasten('farbe', [0.06, 0.16, A.W * 0.86], [fx - 0.02, A.r + 0.06, 0], { c: 0x1d1e24 }); B.kasten('farbe', [0.04, 0.13, 0.32], [bx - 0.01, by - 0.18, 0], { c: 0xf2f2ee });
  B.hoehe = fy; B.vorn = fx; return B;
}
export const LACK = [0xf2f2f0, 0x2f66b8, 0x23c4a0, 0xe03a2e, 0x1d1f28, 0xb9bfc8, 0xf0b428, 0x3a7a4c, 0x7a3fa0, 0xe87a2c];
// Verkehrsfluss: spuren = [{z, v (m/s, Vorzeichen = Richtung), n, art?, abstand?}]
// v relativ zur Welt; Wagen laufen in einem Fenster von +-weit um die Kamera um. frei: Mindestabstand zur Kamera auf eigenen Spuren.
export class Verkehr {
  constructor(O, spuren, { weit = 330, seed = 7, licht = O.dunkel || O.nass, y = 0 } = {}) {
    this.weit = weit; this.g = new THREE.Group(); const R = rng(seed), N = Object.keys(ART), G = Object.fromEntries(N.map((a) => [a, []])); this.y = y;
    for (const s of spuren) for (let i = 0; i < s.n; i++) { const a = s.art || N[R() < 0.36 ? 0 : R() < 0.45 ? 1 : R() < 0.4 ? 2 : R() < 0.55 ? 3 : 4]; G[a].push({ s, x: ((i + 0.15 + R() * 0.7) / s.n) * 2 * weit, c: LACK[(R() * LACK.length) | 0], z: s.z + (R() - 0.5) * 0.3, dreh: s.v < 0 ? Math.PI : s.dreh ?? 0 }); }
    this.A = N.filter((a) => G[a].length).map((a) => { const B = wagenBau(O.W, a, { licht }), h = B.hoehe, v = B.vorn, g = vielfach(B, G[a].map((q) => ({ p: [0, -50, 0] }))); g.children.forEach((I) => { if (I.material.name === 'glanz') G[a].forEach((q, i) => I.setColorAt(i, new THREE.Color(q.c))); }); this.g.add(g); return { g, L: G[a], h, v }; });
    if (licht) { this.S = O.nachts(scheine(this.A.flatMap((a) => a.L.flatMap(() => [[0, -50, 0, 1.1], [0, -50, 0, 1.1]])), { farbe: 0xfff0d8, k: O.nacht ? 0.8 : 0.55 })); this.g.add(this.S); }
    this.M = new THREE.Matrix4(); this.M2 = new THREE.Matrix4(); this.aus = [];
  }
  zeige(t, cx) {
    const W2 = 2 * this.weit; let k = 0;
    for (const a of this.A) a.L.forEach((q, i) => {
      const x = cx + ((((q.x + q.s.v * t - cx + this.weit) % W2) + W2) % W2) - this.weit, d = Math.abs(x - cx), weg = (q.s.frei && d < q.s.frei) || this.aus.some((f) => x > f[0] && x < f[1]);
      this.M.makeRotationY(q.dreh).setPosition(x, weg ? -50 : this.y, q.z); a.g.userData.setze(i, this.M);
      if (this.S) { const f = q.dreh ? -1 : 1; for (const s of [-1, 1]) { this.S.setMatrixAt(k++, this.M2.makeScale(1.0, 1.0, 1.0).setPosition(x + f * (a.v + 0.1), weg ? -50 : this.y + a.h, q.z + s * 0.62)); } }
    });
    if (this.S) this.S.instanceMatrix.needsUpdate = true;
  }
}
// Reihe parkender Wagen. L: [{x,z,r,c,art}]; liefert Gruppe
export function parkende(W, L) { const g = new THREE.Group(); for (const a of Object.keys(ART)) { const T = L.filter((q) => (q.art || 'limo') === a); if (!T.length) continue; const v = vielfach(wagenBau(W, a), T.map((q) => ({ p: [q.x, q.y || 0, q.z], r: [0, q.r || 0, 0] }))); v.children.forEach((I) => { if (I.material.name === 'glanz') T.forEach((q, i) => I.setColorAt(i, new THREE.Color(q.c))); }); g.add(v); } return g; }
