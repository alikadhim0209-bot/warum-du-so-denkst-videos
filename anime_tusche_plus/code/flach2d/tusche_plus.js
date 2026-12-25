// tusche_plus.js – „Stil 3 Tusche Plus“ (24.12.2026): Weiterentwicklung von tusche2d.js (dort nichts geändert).
// Neu: rohr() = Glieder mit runden Gelenken, form() = Schatten mit Rücklicht, fleck() = Formschatten, wurf() = Schlagschatten,
// falte() = Stofffalte als Schattenkeil, auge() = Auge mit Iris in Stufen, Lidschatten und Wimpernkeil.
import { Tusche, kurve, TINTE } from './tusche2d.js';
import { kapsel, ellipse } from './form2d.js';

const L0 = [-0.80, 0.60];
export { kurve, TINTE, ellipse, kapsel };

/** Glied als Kette kurzer Kapseln entlang einer weichen Mittellinie. w = [[t, Radius], …], t = 0..1 über die ganze Länge.
 *  Rückgabe: polys (für form) und an(t, q) = Punkt am Glied, q quer in Radien (−1..1). */
export function rohr(pts, w, n = 26, rund = 0.34) {
  const c = [];
  pts.forEach((p, i) => {
    const a = pts[i - 1], b = pts[i + 1];
    if (!a || !b) { c.push(p); return; }
    const v = (q) => [p[0] + (q[0] - p[0]) * rund, p[1] + (q[1] - p[1]) * rund], A = v(a), B = v(b);
    for (let k = 0; k <= 8; k++) { const t = k / 8, s = 1 - t; c.push([s * s * A[0] + 2 * s * t * p[0] + t * t * B[0], s * s * A[1] + 2 * s * t * p[1] + t * t * B[1]]); }
  });
  const L = [0]; for (let i = 1; i < c.length; i++) L.push(L[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const ges = L[L.length - 1];
  const ort = (t) => { let i = 1; while (i < c.length - 1 && L[i] < t * ges) i++; const q = (t * ges - L[i - 1]) / (L[i] - L[i - 1] || 1); return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * q, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * q]; };
  const rad = (t) => { let i = 0; while (i < w.length - 2 && t > w[i + 1][0]) i++; const q = Math.min(1, Math.max(0, (t - w[i][0]) / (w[i + 1][0] - w[i][0]))), s = q * q * (3 - 2 * q); return w[i][1] + (w[i + 1][1] - w[i][1]) * s; };
  const an = (t, q = 0) => { const a = ort(Math.max(0, t - 0.01)), b = ort(Math.min(1, t + 0.01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, p = ort(t), r = rad(t) * q; return [p[0] - (b[1] - a[1]) / l * r, p[1] + (b[0] - a[0]) / l * r]; };
  const m = n * 2, mitte = Array.from({ length: m + 1 }, (_, i) => ort(i / m)), seite = (s) => {      // eine glatte Außenlinie; Schlaufen in der Beuge fallen weg
    const r = [];
    for (let i = 0; i <= m; i++) { const p = an(i / m, s), ri = rad(i / m); if (mitte.every((q, j) => Math.hypot(p[0] - q[0], p[1] - q[1]) > Math.min(ri, rad(j / m)) * 0.965)) r.push(p); }
    return r;
  };
  const kappe = (t, vor) => { const c0 = ort(t), l = an(t, vor ? 1 : -1), r = rad(t), a0 = Math.atan2(l[1] - c0[1], l[0] - c0[0]); return Array.from({ length: 13 }, (_, k) => { const a = a0 - Math.PI * (k + 1) / 14; return [c0[0] + Math.cos(a) * r, c0[1] + Math.sin(a) * r]; }); };
  const polys = [[...seite(1), ...kappe(1, true), ...seite(-1).reverse(), ...kappe(0, false)]];
  return { polys, an };
}

export class TuschePlus extends Tusche {
  /** Farbsatz f = { h: Grundton, s: Schatten, r: Rücklicht, l: Innenlinie, g: Glanz } */
  form(polys, f, { kontur = 7, d = 15, schraff = true, saum = 0.24 } = {}) {
    const ref = this.flaeche(polys, { farbe: f.r, kontur });
    const zug = (k, farbe, o = {}) => { for (const p of polys) this._poly(p.map(([x, y]) => [x + L0[0] * d * k, y + L0[1] * d * k]), farbe, { ref, ...o }); };
    zug(saum, f.s);
    if (schraff) { zug(0.66, f.l, { muster: 2 }); zug(0.86, f.s); }
    zug(1, f.h);
    return ref;
  }
  fleck(ref, pts, farbe, o) { return this.clip(ref, kurve(pts), farbe, o); }
  wurf(ref, polys, farbe, dx = 9, dy = -13) { for (const p of polys) this._poly(p.map(([x, y]) => [x + dx, y + dy]), farbe, { ref }); }
  falte(ref, pts, w, f) {
    this.linie(pts, w, f.s, { ref, a: 0.05, e: 0.3 });
    this.linie(pts.map(([x, y]) => [x - w * 0.28, y + w * 0.3]), Math.max(2.4, w * 0.2), f.l, { ref, a: 0.3, e: 0.05 });
  }
  /** Auge um den Ursprung, M bildet Punkte ab (u: − Nasenseite, + außen). iris = [Rand, Grundton, Licht unten] */
  auge(M, { offen = 1, zorn = 0, blick = [0, 0], iris = [0x173a4a, 0x2f8296, 0x8fdcd8], haut, gr = 1 } = {}) {
    const m = (q) => q.map(M);
    if (offen < 0.08) { this.linie(m([[-24, -4], [0, -10], [27, -2]]), 6.5 * gr, TINTE, { a: 0.3, e: 0.5 }); return; }
    const o = 16 * offen, u = 12.5 * (0.4 + 0.6 * offen), z = -Math.max(0, zorn) * 3.5;
    const a = this.flaeche([kurve(m([[-24, -4, 1], [-12, o * 0.8 + z], [4, o], [18, o * 0.72], [29, 3, 1], [17, -u * 0.85], [2, -u], [-13, -u * 0.75]]))], { farbe: 0xfffcf4, kontur: 0 });
    const k = (dx, dy, rx, ry, f) => this.clip(a, m(ellipse(blick[0] * 9 + dx, 1 + blick[1] * 7 + dy, rx, ry)), f);
    k(0, 0, 13.6, 16.4, iris[0]); k(0, 0, 11.6, 14.4, iris[1]); k(0, -5.4, 9.4, 8.2, iris[2]); k(0, 0, 5.4, 7, 0x0c0a10);
    this.clip(a, kurve(m([[-30, 32, 1], [34, 32, 1], [30, o * 0.35], [4, o * 0.62], [-24, o * 0.3]])), 0x2a1c30, { alpha: 0.32 });
    k(-4.6, 6, 4, 4.8, 0xffffff); k(5, -7, 2, 2.4, 0xffffff);
    this._poly(kurve(m([[-26, -6, 1], [-12, o * 0.8 + z + 1], [4, o + 1], [19, o * 0.72 + 1], [39, 9, 1], [29, 1], [18, o * 0.72 - 5.5], [4, o - 5.5], [-12, o * 0.8 + z - 3.5]])), TINTE);
    this.linie(m([[-10, -u * 0.8], [4, -u - 0.5], [20, -u * 0.75]]), 2.8 * gr, haut.l);
    this.linie(m([[-15, o + 6 + z], [4, o + 9], [23, o * 0.8 + 7]]), 2.6 * gr, haut.l);
  }
}
