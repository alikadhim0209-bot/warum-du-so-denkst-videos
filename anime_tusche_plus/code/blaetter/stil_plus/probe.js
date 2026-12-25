// probe.js – Stil 3 Tusche (links) gegen Tusche Plus (rechts) an neutralen Teilen: Arm, Hand, Stoff, Augen. Keine Figur.
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { glied } from '/flach2d/form2d.js';
import { Tusche } from '/flach2d/tusche2d.js';
import { TuschePlus, rohr, kurve, ellipse, kapsel, TINTE } from '/flach2d/tusche_plus.js';
import { ausgabe } from './ausgabe2x.js';
const B = 1080, H = 1920, stil = { ...STILE[3], _ss: 2 }, male = ausgabe(B, H), sz = new THREE.Scene();
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const fl = (x, y, w, h, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; sz.add(m); };
fl(270, 960, 540, H, 0xe6e0d2, -3); fl(810, 960, 540, H, 0xf1ebdc, -3);
const gr = new THREE.Group(); sz.add(gr);
const HAUT = { h: 0xe9b88e, s: 0xc07f58, r: 0xdba27c, l: 0x7f452c, g: 0xfbdcb8 }, STOFF = { h: 0x3d8a72, s: 0x215546, r: 0x55a88d, l: 0x123329, g: 0x86cdb3 };
const T0 = new Tusche(stil, gr), T = new TuschePlus(stil, gr); T.basis = 100;
const HANDP = [[[-25, 56], [-42, 86], [-46, 108], [-40, 124], 8.6], [[-9, 62], [-16, 98], [-16, 124], [-9, 142], 9.6], [[9, 61], [12, 98], [14, 122], [19, 138], 9.6], [[24, 54], [37, 82], [42, 104], [44, 118], 9.2]];
const FLAECHE = [[-18, -40], [-20, -10], [-30, 18], [-35, 48], [-28, 64], [0, 70], [28, 60], [32, 40], [26, 12], [20, -10], [18, -40]];

function arm(neu, x) {                                                  // gebeugter Arm, Beuge zeigt nach rechts
  const a = [x - 40, 1800], e = [x - 90, 1600], h = [x + 110, 1470];
  if (!neu) {
    const r = T0.flaeche([glied(a, e, [[0, 36, 36], [0.4, 40, 36], [1, 26, 26]], 16), glied(e, h, [[0, 26, 26], [0.3, 33, 30], [1, 19, 19]], 16)], { farbe: HAUT.h, schatten: HAUT.s, d: 14 });
    T0.linie([[x - 86, 1720], [x - 84, 1670], [x - 90, 1640]], 3, HAUT.l, { ref: r }); return;
  }
  const g = rohr([a, e, h], [[0, 38], [0.22, 42], [0.42, 31], [0.52, 31], [0.66, 35], [0.86, 22], [1, 19]], 30), A = g.an, r = T.form(g.polys, HAUT, { d: 16 });
  T.fleck(r, [A(0.38, 1), A(0.44, 0.4), A(0.5, 0.35), A(0.56, 0.5), A(0.6, 1), A(0.5, 1.4)], HAUT.s);                 // Beuge
  T.fleck(r, [A(0.1, 0.2), A(0.24, 0.55), A(0.36, 0.4), A(0.38, 0.75), A(0.24, 0.95), A(0.1, 0.7)], HAUT.s);          // Unterseite Bizeps als Halbmond
  T.linie([A(0.06, -0.1), A(0.2, 0.32), A(0.35, 0.25)], 3.4, HAUT.l, { ref: r }); T.linie([A(0.56, -0.2), A(0.7, 0), A(0.86, 0.1)], 3, HAUT.l, { ref: r });
  T.linie([A(0.47, -0.75), A(0.5, -0.5), A(0.53, -0.7)], 3, HAUT.l, { ref: r }); T.linie([A(0.08, -0.6), A(0.18, -0.66), A(0.3, -0.6)], 8, HAUT.g, { ref: r }); T.linie([A(0.6, -0.55), A(0.68, -0.6), A(0.76, -0.55)], 6, HAUT.g, { ref: r });
}
function hand(neu, x, y, g = 1.75) {
  const P = ([u, v, e]) => [x + u * g, y + v * g, e], D = [[20, 14], [50, 34], [62, 66]];
  if (!neu) {
    T0.flaeche([kurve(FLAECHE.map(P))], { farbe: HAUT.h, schatten: HAUT.s, d: 14 });
    for (const [a, b, c, d, r] of HANDP) { const q = [a, b, c, d].map(P); T0.flaeche([0, 1, 2].map((j) => kapsel(q[j], q[j + 1], r * g, r * g * 0.94, 8)), { farbe: HAUT.h, schatten: HAUT.s, d: 6, kontur: 5, schraff: false }); }
    const q = D.map(P); T0.flaeche([kapsel(q[0], q[1], 13 * g, 11 * g, 8), kapsel(q[1], q[2], 11 * g, 9 * g, 8)], { farbe: HAUT.h, schatten: HAUT.s, d: 6, kontur: 5, schraff: false }); return;
  }
  const f = HANDP.map(([a, b, c, d, r]) => rohr([[a[0] * 0.8, a[1] - 14], b, c, d].map(P), [[0, (r + 1.5) * g], [0.3, r * g], [0.5, (r + 0.5) * g], [0.75, (r - 0.4) * g], [1, (r - 2) * g]], 18));
  const z = rohr([[10, 6], ...D.slice(1)].map(P), [[0, 17 * g], [0.45, 12 * g], [0.7, 11.4 * g], [1, 8.4 * g]], 18);
  const r = T.form([kurve(FLAECHE.map(P)), ...f.flatMap((q) => q.polys), ...z.polys], HAUT, { d: 13 });               // Handfläche und Finger als EINE Form
  T.fleck(r, [[-32, 46], [-20, 40], [-6, 26], [-8, 0], [-22, -4], [-40, 20]].map(P), HAUT.s); T.fleck(r, [[14, 6], [24, 22], [34, 34], [22, 34], [10, 22], [6, 6]].map(P), HAUT.s);
  for (const l of [[[22, 44], [2, 40], [-18, 28]], [[-30, 50], [-8, 48], [12, 58]], [[16, 40], [4, 24], [4, -2]]]) T.linie(l.map(P), 4, HAUT.l, { ref: r });
  for (const q of f) for (const t of [0.24, 0.52, 0.77]) T.linie([q.an(t, 0.66), q.an(t + 0.015, 0), q.an(t, -0.66)], 3, HAUT.l, { ref: r });
  T.linie([z.an(0.66, 0.6), z.an(0.69, 0), z.an(0.66, -0.6)], 3, HAUT.l, { ref: r });
  for (const q of f) T.linie([q.an(0.84, 0.35), q.an(0.93, 0.3)], 5, HAUT.g, { ref: r });
}
function stoff(neu, x, y) {                                             // Ärmel mit Umschlag
  const a = [x - 110, y + 150], e = [x - 60, y - 40], h = [x + 130, y - 80];
  if (!neu) {
    const r = T0.flaeche([glied(a, e, [[0, 60, 60], [1, 50, 50]], 14), glied(e, h, [[0, 50, 50], [1, 48, 48]], 14)], { farbe: STOFF.h, schatten: STOFF.s, d: 17 });
    for (const l of [[[x - 130, y + 40], [x - 100, y + 30], [x - 74, y + 40]], [[x - 20, y - 20], [x - 10, y - 50], [x - 16, y - 80]]]) T0.linie(l, 3.6, STOFF.l, { ref: r }); return;
  }
  const g = rohr([a, e, h], [[0, 62], [0.3, 60], [0.5, 50], [0.62, 55], [1, 50]], 30, 0.4), A = g.an, r = T.form(g.polys, STOFF, { d: 20 });
  T.fleck(r, [A(0.42, 1.1), A(0.47, 0.35), A(0.53, 0.1), A(0.57, 0.4), A(0.62, 1.1)], STOFF.s);
  for (const [t, q, m, z, w] of [[0.4, 0.95, 0.4, -0.2, 14], [0.6, 0.95, 0.45, -0.1, 14], [0.46, -0.98, -0.6, -0.15, 12], [0.55, -0.95, -0.55, 0, 13], [0.22, 0.95, 0.4, 0, 11], [0.76, 0.95, 0.5, 0.2, 11]]) T.falte(r, [A(t, q), A(t + 0.025, m), A(t + 0.01, z)], w, STOFF);
  T.linie([A(0.06, -0.62), A(0.2, -0.68), A(0.34, -0.6)], 8, STOFF.g, { ref: r }); T.linie([A(0.66, -0.6), A(0.76, -0.62), A(0.84, -0.6)], 6, STOFF.g, { ref: r });
  const c = [[...A(0.88, 1.1), 1], [...A(1, 1.14), 1], A(1, 0), [...A(1, -1.14), 1], [...A(0.88, -1.1), 1], A(0.88, 0)]; T.wurf(r, [kurve(c)], STOFF.s, -12, -6);
  const k = T.form([kurve(c)], { h: 0xe8d9b8, s: 0xb39b70, r: 0xd3c096, l: 0x6d5732, g: 0xffffff }, { d: 13, kontur: 6 }); T.linie([A(0.975, 0.95), A(0.98, 0), A(0.975, -0.95)], 2.6, 0x6d5732, { ref: k, a: 0.8, e: 0.8 });
}
function augen(neu, x, y, o, z, b) {
  for (const s of [-1, 1]) {
    const M = ([u, v, e]) => [x + s * (74 + u * 1.9), y + v * 1.9, e];
    if (neu) { T.linie([[-26, 27 - z * 9], [2, 38 - z * 2], [34, 31]].map(M), 15, 0x3a2a26, { a: 0.7, e: 0.08 }); T.auge((p) => { const q = M(p); return q; }, { offen: o, zorn: z, blick: [s * b[0], b[1]], haut: HAUT, gr: 1.5 }); continue; }
    T0.linie([[-22, 27 - z * 9], [0, 34], [24, 30]].map(M), 12, 0x3a2a26, { a: 0.7, e: 0.1 });
    const r = T0.flaeche([ellipse(0, 0, 24, 24 * Math.max(0.1, o)).map(M)], { farbe: 0xfffdf8, kontur: 5 }); T0.clip(r, ellipse(s * b[0] * 9, b[1] * 9, 8, 8).map(M), TINTE);
  }
}
window.zeichneBild = async (n) => {
  T0.beginne(); T.beginne();
  for (const [neu, x] of [[false, 270], [true, 810]]) { arm(neu, x); hand(neu, x, 1090); stoff(neu, x, 830); }
  for (const [neu, x] of [[false, 270], [true, 810]]) { augen(neu, x, 560, 1, 0.2, [0, 0]); augen(neu, x, 380, 0.75, 1.3, [0.5, 0]); augen(neu, x, 200, n % 2 ? 0 : 1.15, -0.7, [-0.4, 0.3]); }
  T0.ende(); T.ende(); male([[sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' }; window.bereit = true;
