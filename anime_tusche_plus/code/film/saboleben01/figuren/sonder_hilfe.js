// sonder_hilfe.js – kleine Helfer für die Sonderfiguren und Requisiten (kuma, drache, affe, steinriese, tiere,
// schwerter, requisiten). Baut nur auf flach2d (Bau2D, form2d, stile) auf. Alles deterministisch (kein Zufall, keine Uhr).
import * as THREE from 'three';
import { Bau2D } from '../flach2d/bau2d.js';
import { material } from '../flach2d/stile.js';
import { gegenUhr, versatz } from '../flach2d/form2d.js';

export { Bau2D };
export const zuf = (i, seed = 1) => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
export const mische = (a, b, k) => a + (b - a) * k;
export const klemme = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const weich = (k) => { k = klemme(k); return k * k * (3 - 2 * k); };
export const anteil = (t, a, b) => klemme((t - a) / (b - a));
export const rechteck = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const dreheP = (pts, w, c = [0, 0]) => { const co = Math.cos(w), si = Math.sin(w); return pts.map(([x, y]) => [c[0] + (x - c[0]) * co - (y - c[1]) * si, c[1] + (x - c[0]) * si + (y - c[1]) * co]); };
export const schiebe = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export const skaliere = (pts, sx, sy = sx, c = [0, 0]) => pts.map(([x, y]) => [c[0] + (x - c[0]) * sx, c[1] + (y - c[1]) * sy]);
export const spiegelX = (pts, cx = 0) => pts.map(([x, y]) => [2 * cx - x, y]).reverse();

/** Kreisbogen als offene Linie (Winkel in rad, gegen den Uhrzeigersinn). */
export function bogen(cx, cy, r, a0, a1, n = 16, ry = r) {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + r * Math.cos(a), cy + ry * Math.sin(a)]); }
  return p;
}

/** Offene Linie weich durch alle Punkte (Catmull-Rom), n Zwischenpunkte je Stück. */
export function glatt(pl, n = 6) {
  const r = [], g = (i) => pl[Math.max(0, Math.min(pl.length - 1, i))];
  for (let i = 0; i < pl.length - 1; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      r.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  r.push(pl[pl.length - 1]);
  return r;
}

/** Fell-Rand: geschlossenes Polygon bekommt Zacken nach außen (amp = Höhe, schritt = Abstand). */
export function fell(p0, amp = 10, schritt = 26, seed = 1, schraeg = 0.5) {
  const p = gegenUhr(p0), out = [], n = p.length;
  let acc = 0, k = 0;
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    if (l < 1e-6) continue;
    const ux = dx / l, uy = dy / l, nx = uy, ny = -ux;
    let d = acc;
    while (d < l) {
      const h = k % 2 === 1 ? amp * (0.55 + 0.9 * zuf(k, seed)) : 0;
      out.push([a[0] + ux * d + nx * h + ux * h * schraeg, a[1] + uy * d + ny * h + uy * h * schraeg]);
      k++; d += schritt * 0.5;
    }
    acc = d - l;
  }
  return out;
}

/** Polygon an einer Geraden (Punkt p, Normale n) teilen: liefert den Teil auf der Seite, in die n zeigt. */
export function schneide(pts, p, n) {
  const out = [], s = (q) => (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], sa = s(a), sb = s(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) { const k = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  }
  return out;
}

/** Halb durchsichtig, aber in der normalen (undurchsichtigen) Zeichenreihenfolge: bleibt so in seiner Ebene. */
export function halb(mat) {
  mat.transparent = false; mat.blending = THREE.CustomBlending; mat.blendEquation = THREE.AddEquation;
  mat.blendSrc = THREE.SrcAlphaFactor; mat.blendDst = THREE.OneMinusSrcAlphaFactor;
  return mat;
}

const form = (pts) => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))));

/** Fläche, deren Umriss sich jedes Bild ändert (Flamme, Blase, Staub). pts in Koordinaten von eltern. */
export function dyn(b, eltern, farbe, L, opt = {}) {
  const mat = material(farbe, b.stil, { alpha: opt.alpha ?? 1, muster: opt.muster ?? 0 });
  if ((opt.alpha ?? 1) < 1) halb(mat);
  const m = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  m.renderOrder = L * 10000 + (b.n++) * 10 + 3; m.frustumCulled = false;
  eltern.add(m);
  return { mesh: m, setze(pts) { m.geometry.dispose(); m.geometry = form(pts); return this; } };
}

/** Feste Fläche ohne Kontur, auch halb durchsichtig (bleibt in der Ebene). Koordinaten in Ruhe-Pixeln wie Bau2D. */
export function flaeche(b, knochen, pts, farbe, L, opt = {}) {
  const m = b.flach(knochen, pts, farbe, L, opt);
  if ((opt.alpha ?? 1) < 1) halb(m.material);
  return m;
}

/** Nur der Umriss als Ring (für halb durchsichtige Flächen: Bau2D legt die Kontur sonst als volle Fläche darunter). */
export function ring(b, knochen, pts, breite, farbe, L) {
  const r = knochen.userData.rest, v = ([x, y]) => new THREE.Vector2(x - r[0], y - r[1]);
  const sh = new THREE.Shape(versatz(pts, breite / 2).map(v)); sh.holes.push(new THREE.Path(versatz(pts, -breite / 2).map(v)));
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), material(farbe, b.stil, { muster: 0 }));
  m.renderOrder = L * 10000 + (b.n++) * 10 + 3; m.frustumCulled = false; knochen.add(m);
  return m;
}

/** Halb durchsichtige Fläche mit Kontur-Ring (Glas, Blase). Liefert ref wie Bau2D.teil (für clip). */
export function glasTeil(b, knochen, pts, farbe, L, alpha, opt = {}) {
  const ref = b.teil(knochen, pts, { farbe, L, kontur: 0.01 });
  ref.fill.material.uniforms.alpha.value = alpha; halb(ref.fill.material);
  ring(b, knochen, pts, (b.stil.kontur ?? 6) * (opt.kontur ?? 0.8), opt.konturFarbe ?? b.stil.konturFarbe, L + 0.005);
  return ref;
}

/** Bild aus einer 2D-Zeichenfläche (scharfe Schrift). kasten = [x0,y0,x1,y1] in Ruhe-Pixeln, male(g, breite, hoehe) mit y nach unten. */
export function bildFlaeche(b, knochen, [x0, y0, x1, y1], L, male, opt = {}) {
  const f = opt.schaerfe ?? 4, w = x1 - x0, h = y1 - y0;
  const c = document.createElement('canvas');
  c.width = Math.round(w * f); c.height = Math.round(h * f);
  const g = c.getContext('2d');
  g.scale(f, f); male(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
  const mat = new THREE.MeshBasicMaterial({ map: tex, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  if (opt.durchsichtig) halb(mat);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  const r = knochen.userData.rest;
  m.position.set((x0 + x1) / 2 - r[0], (y0 + y1) / 2 - r[1], 0);
  m.renderOrder = L * 10000 + (b.n++) * 10 + 3; m.frustumCulled = false;
  knochen.add(m);
  return m;
}

/** Lage der ganzen Figur. */
export function lage(wurzel, { x = 0, y = 0, massstab = 1, dreh = 0 } = {}) {
  wurzel.position.set(x, y, 0); wurzel.scale.set(massstab, massstab, 1); wurzel.rotation.z = dreh;
}

/** Einheitliche Rückgabe: { wurzel, knochen, drehe, aktualisiere, zeichne, … }. */
export function objekt(b, extra = {}) {
  const o = {
    wurzel: b.wurzel, knochen: b.K, bau: b,
    drehe(name, w) { b.K[name].rotation.z = w; return o; },
    aktualisiere() { b.aktualisiere(); return o; },
    zeichne() { return o; },
  };
  Object.assign(o, extra);
  return o;
}

/** Posen als Tabellen { knochen: winkel }. pose(name, staerke) mischt weich von der Grundpose zur Pose (nie Sprung). */
export function posen(b, tabellen, grund = 'stehen') {
  const G = tabellen[grund] ?? {};
  const namen = new Set(); for (const t of Object.values(tabellen)) for (const k of Object.keys(t)) namen.add(k);
  const stand = {}; for (const k of namen) stand[k] = G[k] ?? 0;
  return {
    stand,
    /** setzt stand = Mischung; mehrere Posen nacheinander mischbar (erste mit neu = true beginnt bei der Grundpose) */
    setze(name, s = 1, neu = true) {
      const T = tabellen[name] ?? G;
      for (const k of namen) { const von = neu ? (G[k] ?? 0) : stand[k]; stand[k] = mische(von, T[k] ?? (G[k] ?? 0), s); }
      return stand;
    },
    wende(zusatz = {}) { for (const k of namen) if (b.K[k]) b.K[k].rotation.z = stand[k] + (zusatz[k] ?? 0); },
  };
}

/** Blinzeln aus t: 1 = offen, 0 = zu (alle ca. 3,4 s, 0,16 s lang), versetzt je Figur. */
export function blinzel(t, versatz = 0) {
  const p = ((t + versatz) % 3.4 + 3.4) % 3.4;
  return p < 0.08 ? 1 - p / 0.08 : p < 0.16 ? (p - 0.08) / 0.08 : 1;
}
