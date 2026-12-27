// hilf_blut_ace.js – Blut im Zeichenstil (Alis Regel vom 26.12.2026: Wird jemand erschossen, erstochen oder schwer getroffen, sieht man Blut).
// Dunkelrot mit Kontur, Fleck an der Figur, Lache am Boden. Keine offene Wunde, keine Organe, nie an einem Kind.
//   const l = lache(b, { ebene, seed });            l.zeichne([x, y], breite, k)      Lache am Boden, k = 0…1 wächst
//   const f = blutFleck(b, { ebene, seed, laeufe }); f.zeichne([x, y], winkel, groesse, k) Fleck auf der Kleidung/Haut, k = 0…1 breitet sich aus, Tropfen laufen nach unten
//   const s = spritzer(b, { ebene, seed, n });      s.zeichne([x, y], weite, k)       einzelne Tropfen am Boden
import * as THREE from 'three';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { klemme, easeAus, zufall } from '../motor/zeit.js';
import { gruppe } from './hilf_plus.js';

export const BLUT = 0x9c1418, BLUT_DUNKEL = 0x6e0c12, BLUT_HELL = 0xd2484a;
/** Unregelmäßiger runder Umriss, Radius um 1. */
const klecks = (seed, n = 14, zack = 0.28) => chaikin(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 1 - zack * zufall(seed, i); return [Math.cos(a) * r, Math.sin(a) * r]; }), 2);
const mal = (p, x, y = x, dx = 0, dy = 0) => p.map(([a, c]) => [a * x + dx, c * y + dy]);

export function lache(b, { ebene = 58, seed = 1 } = {}) {
  const g = gruppe(b, ebene), k0 = klecks(seed, 16, 0.3);
  g.add(form(b.stil, mal(k0, 100, 17), BLUT, { kontur: 0.7, ordnung: 0 }));
  g.add(flaeche(b.stil, mal(k0, 74, 10, 6, -2), BLUT_DUNKEL, { ordnung: 1 }));
  g.add(flaeche(b.stil, ellipse(-34, 6, 22, 2.4, 0.03, 20), BLUT_HELL, { ordnung: 2 }));
  return { gruppe: g, zeichne(p, breite, k) { g.visible = k > 0.01; const q = breite / 200 * Math.max(0.01, k); g.position.set(p[0], p[1], 0); g.scale.set(q, q, 1); } };
}
export function spritzer(b, { ebene = 58, seed = 1, n = 9 } = {}) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) { const r = 5 + 9 * zufall(seed, i), o = form(b.stil, ellipse(0, 0, r * 1.5, r * 0.5, 0, 16), BLUT, { kontur: 0.4, ordnung: i * 0.01 }), a = zufall(seed + 1, i) * Math.PI * 2, w = 0.35 + 0.65 * zufall(seed + 2, i); g.add(o); ms.push({ o, x: Math.cos(a) * w, y: Math.sin(a) * w * 0.2 }); }
  return { gruppe: g, zeichne(p, weite, k) { g.visible = k > 0.01; g.position.set(p[0], p[1], 0); ms.forEach((m, i) => { const q = klemme(k * 1.6 - i / n * 0.6); m.o.position.set(m.x * weite, m.y * weite, 0); m.o.scale.setScalar(Math.max(0.01, q)); }); } };
}
export function blutFleck(b, { ebene = 66, seed = 1, laeufe = 3 } = {}) {
  const g = gruppe(b, ebene), k0 = klecks(seed, 13, 0.34), kern = new THREE.Object3D(), L = [];   // Object3D, nicht Group: eine innere Group hätte eine eigene Ebene (0) und läge unsichtbar hinter allem
  kern.add(form(b.stil, mal(k0, 50, 44), BLUT, { kontur: 0.6, ordnung: 1 }));
  kern.add(flaeche(b.stil, mal(k0, 28, 24, 2, 2), BLUT_DUNKEL, { ordnung: 2 }));
  for (let i = 0; i < laeufe; i++) {
    const w = 2.6 + 2.2 * zufall(seed + 5, i), o = new THREE.Object3D();
    o.add(form(b.stil, [[-w * 0.8, 6], [w * 0.8, 6], [w * 0.7, -80], [w, -92], [0, -102], [-w, -92], [-w * 0.7, -80]], BLUT, { kontur: 0.5, ordnung: 0 }));
    o.position.set((i - (laeufe - 1) / 2) * 21 + 12 * zufall(seed + 6, i), -22, 0); g.add(o); L.push({ o, l: 0.4 + 0.75 * zufall(seed + 7, i), v: 0.25 * i / laeufe });
  }
  g.add(kern);
  return { gruppe: g, zeichne(p, winkel, groesse, k) {
    g.visible = k > 0.01; g.position.set(p[0], p[1], 0); g.rotation.z = winkel; g.scale.setScalar(groesse);
    kern.scale.setScalar(Math.max(0.01, 0.35 + 0.65 * easeAus(klemme(k * 1.4))));
    for (const q of L) { const u = klemme(k * 1.3 - 0.25 - q.v); q.o.visible = u > 0.01; q.o.scale.set(1, Math.max(0.01, u * q.l), 1); }
  } };
}
