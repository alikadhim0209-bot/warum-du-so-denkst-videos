// t2_werk.js – Hilfen für die neuen Figuren von Teil 2 (ruffygeboren01, Agent T2): Zusatzteile wie in zusatz.js bauen
// (schaltbar, T/F/S/C/CS) – hier kopiert, weil zusatz.js sie nicht ausführt. Nur Code, keine Bilder.
import * as THREE from 'three';
import { strich } from '../flach2d/form2d.js';

export const SCH = [[0, 0], [1, 0], [1, 1]], DL = 0x0b0a0c;
export const misch = (a, c, t) => new THREE.Color(a).lerp(new THREE.Color(c), t);

export function werk(fig) {
  const b = fig.bau, K = fig.knochen, kp = (n, pts) => pts.map((q) => fig.karte(n, q));
  return {
    b, K, kp,
    T: (kn, pts, o = {}) => b.teil(K[kn], kp(kn, pts), { schatten: SCH, ...o }),
    F: (kn, pts, farbe, L) => b.flach(K[kn], kp(kn, pts), farbe, L),
    S: (kn, pl, w, farbe, L) => b.flach(K[kn], strich(kp(kn, pl), w), farbe, L),
    C: (ref, kn, pts, farbe, o) => b.clip(ref, kp(kn, pts), farbe, o),
    CS: (ref, kn, pl, w, farbe) => b.clip(ref, strich(kp(kn, pl), w), farbe),
  };
}
/** Alles, was fn baut, unter einem Namen schaltbar machen (fig.zeige(name, an)). */
export function schaltbar(fig, name, fn) {
  const vor = new Map(); fig.wurzel.traverse((o) => vor.set(o, o.children.length));
  fn(werk(fig));
  const neu = []; fig.wurzel.traverse((o) => { const n0 = vor.get(o); if (n0 != null) neu.push(...o.children.slice(n0)); });
  if (!fig._zusatz) { fig._zusatz = {}; const z0 = fig.zeige; fig.zeige = (n, an = true) => { if (fig._zusatz[n]) { for (const m of fig._zusatz[n]) m.visible = !!an; return fig; } return z0(n, an); }; }
  fig._zusatz[name] = (fig._zusatz[name] ?? []).concat(neu);
  if (!fig.zubehoer.includes(name)) fig.zubehoer.push(name);
  fig.aktualisiere();
  return fig;
}
/** Kreis-Punkte (Polygon) um (cx, cy). */
export const kreis = (cx, cy, rx, ry = rx, n = 28) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
