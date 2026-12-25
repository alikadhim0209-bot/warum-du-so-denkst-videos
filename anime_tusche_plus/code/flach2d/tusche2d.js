// tusche2d.js – Zeichner „Stil 3 Tusche“ (Weiterentwicklung von Stil 3 Comic, 23.12.2026): weiche Kurven, lebendige Linienbreite,
// Formen verschmelzen ohne Fugen (erst alle Konturen, dann alle Flächen), warme Schattenstufe + Schraffur nur im Kernschatten.
// Die Figur wird je Bild aus dem Skelett neu gezeichnet (Punkte in Figur-Koordinaten, y nach oben), Licht immer von links oben.
import * as THREE from 'three';
import { material } from './stile.js';
import { gegenUhr } from './form2d.js';

const L0 = [-0.80, 0.60];                                         // Richtung zum Licht
export const TINTE = 0x0d0b10;

/** Weiche Kurve durch Punkte. Punkt [x, y, 1] = harte Ecke. zu = geschlossen. */
export function kurve(p, zu = true, n = 9) {
  const N = p.length, r = [], S = zu ? N : N - 1;
  const at = (i) => p[zu ? (i + N) % N : Math.max(0, Math.min(N - 1, i))];
  const richt = (i, seg) => {
    const c = at(i);
    if (c[2] || (!zu && (i === 0 || i === N - 1))) { const a = at(seg), b = at(seg + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
    const a = at(i - 1), b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  for (let i = 0; i < S; i++) {
    const a = at(i), b = at(i + 1), len = Math.hypot(b[0] - a[0], b[1] - a[1]), d1 = richt(i, i), d2 = richt(i + 1, i);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = 1 - h1, h4 = t3 - t2;
      r.push([h1 * a[0] + h2 * d1[0] * len + h3 * b[0] + h4 * d2[0] * len, h1 * a[1] + h2 * d1[1] * len + h3 * b[1] + h4 * d2[1] * len]);
    }
  }
  if (!zu) r.push([p[N - 1][0], p[N - 1][1]]);
  return r;
}

/** Tuschestrich: Breite läuft zu den Enden aus. a/e = Restbreite am Anfang/Ende (0..1). */
export function tuschestrich(pl, w, a = 0.12, e = 0.12) {
  const n = pl.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p = pl[Math.max(0, i - 1)], q = pl[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = i / (n - 1);
    const f = Math.min(1, t < 0.5 ? a + (1 - a) * Math.sin(Math.PI * t) ** 0.7 : e + (1 - e) * Math.sin(Math.PI * t) ** 0.7), h = Math.max(0.35, w * f / 2);
    const m = [-(q[1] - p[1]) / l * h, (q[0] - p[0]) / l * h];
    L.push([pl[i][0] + m[0], pl[i][1] + m[1]]); R.push([pl[i][0] - m[0], pl[i][1] - m[1]]);
  }
  return [...L, ...R.reverse()];
}

/** Spitze Haarsträhne von b nach t, Breite w, Biegung k (Anteil der Länge). */
export function locke(b, t, w, k = 0.12, n = 9) {
  const dx = t[0] - b[0], dy = t[1] - b[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const m = [b[0] + dx * 0.5 + nx * k * l, b[1] + dy * 0.5 + ny * k * l], A = [], B = [];
  const q = (p0, p1, p2, s) => [(1 - s) ** 2 * p0[0] + 2 * s * (1 - s) * p1[0] + s * s * p2[0], (1 - s) ** 2 * p0[1] + 2 * s * (1 - s) * p1[1] + s * s * p2[1]];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    A.push(q([b[0] + nx * w / 2, b[1] + ny * w / 2], [m[0] + nx * w * 0.42, m[1] + ny * w * 0.42], t, s));
    if (i < n) B.push(q([b[0] - nx * w / 2, b[1] - ny * w / 2], [m[0] - nx * w * 0.42, m[1] - ny * w * 0.42], t, s));
  }
  return [...A, ...B.reverse()];
}

/** Kontur mit lebendiger Breite: zum Licht dünn, auf der Schattenseite dick. */
function konturRing(p0, w) {
  const p = gegenUhr(p0).filter((q, i, a) => { const v = a[(i + 1) % a.length]; return Math.hypot(q[0] - v[0], q[1] - v[1]) > 0.05; });
  const n = p.length, r = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const n1 = [(b[1] - a[1]) / l1, -(b[0] - a[0]) / l1], n2 = [(c[1] - b[1]) / l2, -(c[0] - b[0]) / l2];
    let m = [n1[0] + n2[0], n1[1] + n2[1]]; const lm = Math.hypot(...m) || 1; m = [m[0] / lm, m[1] / lm];
    const cos = Math.max(0.45, m[0] * n1[0] + m[1] * n1[1]);
    const ww = w * (1 - 0.34 * (m[0] * L0[0] + m[1] * L0[1])) / cos;
    r.push([b[0] + m[0] * ww, b[1] + m[1] * ww]);
  }
  return r;
}

export class Tusche {
  constructor(stil, gruppe) { this.stil = stil; this.g = gruppe; this.pool = []; this.mat = new Map(); this.basis = 0; this.i = 0; this.r = 0; }
  beginne() { this.i = 0; this.r = 0; }
  ende() { for (let k = this.i; k < this.pool.length; k++) this.pool[k].visible = false; }
  _mat(farbe, muster, alpha, ref, schreibt) {
    const key = `${farbe}|${muster}|${alpha}|${ref}|${schreibt}`;
    let m = this.mat.get(key);
    if (!m) {
      m = material(farbe, this.stil, { muster, alpha });
      if (ref) Object.assign(m, { stencilWrite: true, stencilRef: ref, stencilFunc: schreibt ? THREE.AlwaysStencilFunc : THREE.EqualStencilFunc,
        stencilZPass: schreibt ? THREE.ReplaceStencilOp : THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp });
      this.mat.set(key, m);
    }
    return m;
  }
  _poly(pts, farbe, { muster = 0, alpha = 1, ref = 0, schreibt = false } = {}) {
    const v = pts.map(([x, y]) => new THREE.Vector2(x, y)), tri = THREE.ShapeUtils.triangulateShape(v, []);
    const pos = new Float32Array(v.length * 3); v.forEach((q, k) => { pos[3 * k] = q.x; pos[3 * k + 1] = q.y; });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(tri.flat());
    let m = this.pool[this.i];
    if (!m) { m = new THREE.Mesh(geo); m.frustumCulled = false; this.pool.push(m); this.g.add(m); } else { m.geometry.dispose(); m.geometry = geo; }
    m.material = this._mat(farbe, muster, alpha, ref, schreibt); m.visible = true; m.renderOrder = this.basis + this.i * 0.01; this.i++;
    return m;
  }
  /** Verschmolzene Fläche aus mehreren Polygonen. opt: farbe, schatten (Farbe), kontur, d (Schattenbreite), schraff, konturPolys */
  flaeche(polys, opt) {
    const ref = (this.r++ % 250) + 1, k = opt.kontur ?? 7, zeig = (p, v) => p.map(([x, y]) => [x + v[0], y + v[1]]);
    if (k > 0) for (const p of opt.konturPolys ?? polys) this._poly(konturRing(p, k), opt.konturFarbe ?? TINTE);
    const s = opt.schatten, d = opt.d ?? 15, v = (f) => [L0[0] * d * f, L0[1] * d * f];
    for (const p of polys) this._poly(p, s ?? opt.farbe, { ref, schreibt: true });
    if (s != null) {
      if (opt.schraff !== false) { for (const p of polys) this._poly(p, opt.schraffFarbe ?? 0x3a1a18, { ref, muster: 2 }); for (const p of polys) this._poly(zeig(p, v(0.5)), s, { ref }); }
      for (const p of polys) this._poly(zeig(p, v(1)), opt.farbe, { ref });
    }
    return ref;
  }
  clip(ref, pts, farbe, opt = {}) { return this._poly(pts, farbe, { ref, ...opt }); }
  /** Tuschelinie durch Punkte (weich). */
  linie(pts, w, farbe = TINTE, { ref = 0, a = 0.12, e = 0.12, n = 7, alpha = 1 } = {}) { return this._poly(tuschestrich(kurve(pts, false, n), w, a, e), farbe, { ref, alpha }); }
}
