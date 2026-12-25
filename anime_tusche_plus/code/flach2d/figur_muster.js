// figur_muster.js – neutrale Musterfigur für „Stil 3 Tusche Plus“ (eigene Figur, 24.12.2026). Vorlage zum Kopieren für neue eigene Figuren.
// Aufbau: 1 Farben · 2 Skelett · 3 Zustand · 4 Körperteile · 5 Kopf · 6 Zeichenreihenfolge · 7 Bedienung (API)
import * as THREE from 'three';
import { TuschePlus, rohr, kurve, ellipse, kapsel, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';

// ---------- 1 Farben: h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz ----------
export const FARBEN = {
  haut: { h: 0xe9b88e, s: 0xc07f58, r: 0xdba27c, l: 0x7f452c, g: 0xfbdcb8 }, haar: { h: 0x7a4632, s: 0x4a2620, r: 0x96604a, l: 0x2c1512, g: 0xb98264 },
  pulli: { h: 0x3d8a72, s: 0x215546, r: 0x55a88d, l: 0x123329, g: 0x86cdb3 }, bund: { h: 0xe8d9b8, s: 0xb39b70, r: 0xd3c096, l: 0x6d5732, g: 0xffffff },
  hose: { h: 0x56607c, s: 0x343a54, r: 0x6f7a98, l: 0x1c2036, g: 0x8f9ab8 }, schuh: { h: 0xd9825a, s: 0x9a4f36, r: 0xe9a27e, l: 0x54241a, g: 0xffc9a8 }, sohle: { h: 0xf2ece0, s: 0xbfb5a4, r: 0xddd3c2, l: 0x6f6658, g: 0xffffff },
};
const AUSDRUCK = {                                                       // alles Zahlen, damit Gefühle weich ineinander übergehen
  ruhig: { braue: 0, zorn: 0, lid: 1, winkel: 0.5, breite: 1, offen: 0 }, froh: { braue: 0.4, zorn: -0.1, lid: 0.9, winkel: 1.3, breite: 1.25, offen: 0.45 },
  wut: { braue: -0.4, zorn: 1.2, lid: 0.75, winkel: -0.9, breite: 1.1, offen: 0.3 }, angst: { braue: 0.9, zorn: -0.8, lid: 1.25, winkel: -0.7, breite: 0.8, offen: 0.35 }, traurig: { braue: 0.3, zorn: -1, lid: 0.65, winkel: -1, breite: 0.85, offen: 0 },
};
// Grenzen je Gelenk in Bogenmaß (gegenüber dem Elternknochen), damit nichts weiter knickt als beim Menschen
export const GRENZEN = { brust: 0.6, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
const D = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

export function erstelleMuster(stil, { x = 540, y = 230, massstab = 1, farben = FARBEN } = {}) {
  const F = farben, wurzel = new THREE.Group(); wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  // ---------- 2 Skelett: Ruhepunkte in Figur-Koordinaten, Boden = 0 ----------
  const K = {}, ruhe = {}, kn = (n, e, p) => { const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0]; b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p; };
  kn('becken', null, [0, 800]); kn('brust', 'becken', [0, 960]); kn('hals', 'brust', [0, 1180]); kn('kopf', 'hals', [0, 1222]);
  for (const s of [-1, 1]) { const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 112, 1130]); kn('unterarm_' + X, 'oberarm_' + X, [s * 112, 920]); kn('hand_' + X, 'unterarm_' + X, [s * 112, 718]);
    kn('oberschenkel_' + X, 'becken', [s * 46, 782]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 46, 424]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 46, 80]); }
  const gr = new THREE.Group(); wurzel.add(gr); const T = new TuschePlus(stil, gr);
  // ---------- 3 Zustand: alles stufenlos ----------
  const Z = { ...AUSDRUCK.ruhig, blick: [0, 0], dreh: 0.18, hand: { L: 1, R: 1 }, finger: { L: 0.15, R: 0.15 }, wind: 0, atem: 0, blinzeln: 0 };
  let W = {};
  const fk = () => { W = {}; const lauf = (n, p, a) => { const b = K[n], q = D([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z; W[n] = { p: P, a: A }; for (const c of b.children) if (c.isBone) lauf(c.name, P, A); }; lauf('becken', [0, 0], 0); };
  const an = (n, p) => { const w = W[n], q = D([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  const ru = (p) => { const t = Math.min(1, Math.max(0, (p[1] - 820) / 200)), a = an('becken', p), b = an('brust', p); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, p[2]]; };
  const R = (l) => l.map(ru), C = (l) => kurve(R(l));

  // ---------- 4 Körperteile ----------
  function bein(X) {
    const s = X === 'L' ? 1 : -1, f = W['fuss_' + X], b = rohr([W['oberschenkel_' + X].p, W['unterschenkel_' + X].p, f.p], [[0, 66], [0.3, 58], [0.5, 47], [0.75, 44], [1, 40]], 28, 0.24), A = b.an;
    const S = ([u, v, e]) => { const q = D([u * s, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const sch = T.form([kurve([[-34, 26, 1], [34, 26, 1], [50, -12], [90, -30], [108, -56, 1], [-40, -56, 1], [-42, -20]].map(S))], F.schuh, { d: 14 });
    T.linie([[44, 0], [58, -20]].map(S), 7, F.sohle.h, { ref: sch, a: 0.8, e: 0.8 }); T.linie([[58, -8], [72, -26]].map(S), 7, F.sohle.h, { ref: sch, a: 0.8, e: 0.8 });
    T.form([kurve([[-44, -52, 1], [108, -52, 1], [114, -78, 1], [-46, -78, 1]].map(S))], F.sohle, { d: 6, kontur: 6, schraff: false });
    const r = T.form(b.polys, F.hose, { d: 20 });
    T.fleck(r, [A(0, 1.1), A(0, -1.1), A(0.1, -1), A(0.17, 0), A(0.12, 1.1)], F.hose.s);                                         // Schatten unter dem Pulli
    for (const [t, q, z, w] of [[0.46, 0.95, 0, 12], [0.5, -0.95, -0.1, 12], [0.56, 0.95, 0.2, 10], [0.92, -0.95, 0.1, 10], [0.95, 0.95, 0.1, 9]]) T.falte(r, [A(t, q), A(t + 0.015, (q + z) / 2), A(t + 0.005, z)], w, F.hose);
    T.linie([A(0.24, -0.6), A(0.34, -0.62), A(0.42, -0.58)], 6, F.hose.g, { ref: r });
  }
  function rumpf() {
    const a = Z.atem * 5, r = T.form([C([[-46, 1206], [46, 1206], [104, 1176], [122 + a, 1090], [106 + a, 980], [104, 850], [106, 772, 1], [0, 756], [-106, 772, 1], [-104, 850], [-106 - a, 980], [-122 - a, 1090], [-104, 1176]])], F.pulli, { d: 22 });
    T.fleck(r, R([[130, 1100], [84, 1060], [80, 960], [92, 860], [130, 840]]), F.pulli.s);                                      // Formschatten an der Seite
    for (const [p, w] of [[[[-104, 1060], [-70, 1030], [-40, 1026]], 13], [[[104, 1030], [66, 1004], [30, 1004]], 13], [[[-100, 860], [-60, 838], [-10, 836]], 12], [[[98, 880], [60, 858], [24, 858]], 11]]) T.falte(r, R(p), w, F.pulli);
    T.linie(R([[-82, 1140], [-92, 1100], [-90, 1050]]), 8, F.pulli.g, { ref: r });
    const ta = T.form([C([[-62, 930, 1], [62, 930, 1], [80, 860, 1], [70, 806, 1], [-70, 806, 1], [-80, 860, 1]])], F.pulli, { d: 10, kontur: 4.5 }); T.linie(R([[-54, 922], [54, 922]]), 3, F.pulli.l, { ref: ta, a: 0.8, e: 0.8 });   // Bauchtasche
    const b = T.form([C([[-108, 790, 1], [0, 774], [108, 790, 1], [106, 752, 1], [0, 736], [-106, 752, 1]])], F.bund, { d: 9, kontur: 6, schraff: false }); for (let u = -90; u <= 90; u += 20) T.linie(R([[u, 784], [u, 746]]), 2.6, F.bund.l, { ref: b, a: 0.7, e: 0.7 });
  }
  const FINGER = [[[-24, 54], [-34, 84], [-34, 106], [-28, 120], 8.8], [[-8, 60], [-12, 94], [-11, 118], [-5, 132], 9.6], [[9, 59], [10, 93], [11, 116], [15, 128], 9.6], [[24, 52], [29, 80], [31, 100], [32, 111], 9]];
  function arm(X) {
    const hz = Z.hand[X], hf = Math.abs(hz) < 0.3 ? (hz < 0 ? -0.3 : 0.3) : hz;   // 1 = Handrücken, -1 = Handfläche vorn
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X], P = ([u, v, x]) => { const q = D([u * -s * hf, -v], h.a); return [h.p[0] + q[0], h.p[1] + q[1], x]; };
    const fl = [[-19, -30], [-21, -6], [-29, 20], [-33, 46], [-26, 60], [0, 66], [27, 58], [31, 40], [25, 12], [20, -8], [18, -30]];
    const cu = 1 - 0.6 * Z.finger[X], kr = ([x, y]) => [x * (0.85 + 0.15 * cu), 54 + (y - 54) * cu];   // Finger krümmen = verkürzt sehen
    const f = FINGER.map(([p, q0, u0, v0, r]) => [p, kr(q0), kr(u0), kr(v0), r]).map(([p, q, u, v, r]) => rohr([[p[0] * 0.8, p[1] - 14], q, u, v].map(P), [[0, r + 1.4], [0.5, r], [1, r - 1.8]], 14)), d = rohr([[12, 6], [42, 32], [48, 62]].map(P), [[0, 16], [0.5, 11.6], [1, 8.6]], 14);
    const r = T.form([kurve(fl.map(P)), ...f.flatMap((q) => q.polys), ...d.polys], F.haut, { d: 11 });                           // Hand als EINE Form
    for (const q of f) for (const t of [0.3, 0.56, 0.8]) T.linie([q.an(t, 0.66), q.an(t + 0.02, 0), q.an(t, -0.66)], 2.6, F.haut.l, { ref: r }); if (hf < 0) for (const l of [[[-24, 38], [-4, 30], [24, 40]], [[-26, 22], [-4, 16], [16, 26]], [[8, 34], [0, 8], [4, -14]]]) T.linie(l.map(P), 2.8, F.haut.l, { ref: r });   // Handlinien
    else for (const [u, v] of [[-17, 40], [0, 44], [17, 40]]) T.linie([[u * 0.7, v - 22], [u, v + 2]].map(P), 2.4, F.haut.l, { ref: r });
    const v = 0.85, ende = [e[0] + (h.p[0] - e[0]) * v, e[1] + (h.p[1] - e[1]) * v], b = rohr([a, e, ende], [[0, 50], [0.24, 49], [0.5, 40], [0.62, 42], [0.92, 37], [1, 31]], 28, 0.36), A = b.an, k = T.form(b.polys, F.pulli, { d: 18 });
    for (const [t, q, z, w] of [[0.42, 0.95 * s, 0, 12], [0.5, 0.95 * s, 0.1 * s, 12], [0.57, 0.95 * s, -0.1 * s, 11], [0.47, -0.95 * s, -0.3 * s, 10], [0.86, 0.95 * s, 0, 10], [0.16, 0.95 * s, 0.1 * s, 10]]) T.falte(k, [A(t, q), A(t + 0.02, (q + z) / 2), A(t + 0.008, z)], w, F.pulli);
    T.linie([A(0.08, -0.5), A(0.2, -0.6), A(0.34, -0.55)], 7, F.pulli.g, { ref: k });
    T._poly(kurve([[44, 1150], [80, 1167], [112, 1166], [128, 1130], [104, 1082], [66, 1066], [42, 1100]].map(([u, w]) => an('brust', [s * u, w]))), F.pulli.h);   // Ärmel geht ohne Strich in die Schulter über
    T.falte(k, [[58, 1070], [76, 1092], [84, 1122]].map(([u, w]) => an('brust', [s * u, w])), 9, F.pulli);
    const l = Math.hypot(ende[0] - e[0], ende[1] - e[1]) || 1, c = ([q, w, x]) => [ende[0] + (ende[0] - e[0]) / l * w - (ende[1] - e[1]) / l * q, ende[1] + (ende[1] - e[1]) / l * w + (ende[0] - e[0]) / l * q, x];
    const bu = T.form([kurve([[-37, -8, 1], [0, -4], [37, -8, 1], [34, 33, 1], [0, 38], [-34, 33, 1]].map(c))], F.bund, { d: 8, kontur: 5.5, schraff: false }); for (const q of [-20, -5, 10, 24]) T.linie([[q, 2], [q, 28]].map(c), 2.4, F.bund.l, { ref: bu, a: 0.7, e: 0.7 });
  }
  // ---------- 5 Kopf ----------
  let P, G, si;                                                          // P fest am Kopf, G auf der Gesichtskugel (dreht mit Z.dreh)
  function kopfLage() { const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh); P = ([u, v, e]) => { const q = D([u, v], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; }; G = ([u, v, e]) => P([u * co + Math.sqrt(Math.max(0, 1 - (u / 95) ** 2)) * 74 * si, v, e]); }
  const lk = (b, t, w, k) => locke(b, [t[0] + Z.wind * 12, t[1]], w, k, 12).map(P);
  function hals() { const r = T.form([kapsel(W.hals.p, W.kopf.p, 36, 34, 12)], F.haut, { d: 12 }); T.fleck(r, [[-60, 30], [0, 4], [60, 30], [50, -24], [0, -40], [-50, -24]].map(P), F.haut.s); }
  function kragen() {                                                      // Rundhals: Haut im Ausschnitt, darüber ein schmaler Rippbund
    T._poly(R([[-48, 1212], [48, 1212], [34, 1184], [0, 1170], [-34, 1184]]), F.haut.s);
    const r = T.form([C([[-62, 1204, 1], [-40, 1168], [0, 1152], [40, 1168], [62, 1204, 1], [47, 1213, 1], [29, 1186], [0, 1175], [-29, 1186], [-47, 1213, 1]])], F.bund, { d: 6, kontur: 5, schraff: false });
    for (const [u, v, x, y] of [[-46, 1186, -36, 1194], [-26, 1166, -20, 1180], [0, 1156, 0, 1174], [26, 1166, 20, 1180], [46, 1186, 36, 1194]]) T.linie(R([[u, v], [x, y]]), 2.4, F.bund.l, { ref: r, a: 0.7, e: 0.7 });
  }
  function haarHinten() { T.form([ellipse(...P([-si * 12, 128]).slice(0, 2), 92, 98, W.kopf.a), lk([-70, 90], [-92, 30], 44, 0.12), lk([70, 90], [86, 34], 40, -0.12)], F.haar, { d: 12 }); }
  function kopf() {
    const kf = Z.offen * 14;
    for (const s of [-1, 1]) { const o = (q) => q.map(([u, v]) => P([s * u - si * 26, v])), r = T.form([kurve(o([[74, 118], [90, 130], [101, 122], [98, 98], [86, 76], [75, 80]]))], F.haut, { d: 7, kontur: 6, schraff: false }); T.linie(o([[82, 116], [92, 116], [90, 98]]), 3, F.haut.l, { ref: r }); }
    const um = [[0, -2 - kf], [22, 2 - kf], [52, 28 - kf * 0.6], [73, 64], [82, 108], [80, 160], [54, 206], [0, 220]], r = T.form([kurve([...um, ...um.slice(1, -1).map(([u, v]) => [-u, v]).reverse()].map(([u, v]) => P([u + si * (v < 60 ? 22 : 8), v])))], F.haut, { d: 14 });
    T.fleck(r, [[-90, 160], [-40, 150], [10, 158], [60, 146], [94, 152], [90, 230], [-90, 230]].map(P), F.haut.s); T.fleck(r, [[78, 96], [58, 64], [42, 26], [72, 4], [104, 60]].map(G), F.haut.s);     // Haarschatten, Wangenschatten
    for (const s of [-1, 1]) {
      const M = ([u, v, e]) => G([s * (37 + u), 98 + v, e]), by = 31 + Z.braue * 9, z = Z.zorn;
      T._poly(kurve([[-22, by - 6 - z * 9, 1], [-2, by + 4 - z * 2], [18, by + 6], [32, by - 5, 1], [14, by - 1], [-6, by - 4 - z * 3], [-20, by - 15 - z * 9]].map(M)), F.haar.s);
      T.auge(M, { offen: Z.lid * (1 - Z.blinzeln), zorn: z, blick: [s * Z.blick[0], Z.blick[1]], haut: F.haut });
    }
    T.fleck(r, [[4, 92], [13, 68], [8, 58], [-2, 62]].map(G), F.haut.s); T.linie([[-3, 61], [4, 55], [11, 58]].map(G), 3.6, F.haut.l, { ref: r });     // Nase: Schatten plus kurze Linie
    const o = Z.offen, b = 25 * Z.breite, w = Z.winkel * 7;
    if (o < 0.06) { T.linie([[-b, 32 + w], [0, 32 - w * 0.5], [b, 32 + w]].map(G), 4.8, TINTE, { a: 0.3, e: 0.3 }); T.linie([[-7, 17], [7, 17]].map(G), 3, F.haut.l, { ref: r }); }
    else { const t = 5 + o * 30, m = T.flaeche([kurve([[-b, 34 + w, 1], [0, 34 + o * 3], [b, 34 + w, 1], [b * 0.62, 32 - t * 0.75], [0, 32 - t], [-b * 0.62, 32 - t * 0.75]].map(G))], { farbe: 0x56141c, kontur: 3.8 });
      T.clip(m, kurve([[-b * 0.5, 24 - t], [0, 32 - t * 0.55], [b * 0.5, 24 - t]].map(G)), 0xd9645e); T.clip(m, kurve([[-b, 46 + w, 1], [b, 46 + w, 1], [b * 0.85, 30 + w * 0.6], [0, 28 - o * 2], [-b * 0.85, 30 + w * 0.6]].map(G)), 0xfffaf0); }
    // Haare vorn: Haube + große Strähnen als EINE Form, Seitenscheitel
    const h = T.form([kurve([[-86, 150], [-88, 196], [-54, 232], [6, 242], [62, 226], [90, 188], [86, 146], [50, 176], [0, 184], [-50, 172]].map(P)), lk([-66, 190], [-84, 104], 38, 0.1), lk([-38, 204], [-66, 138], 46, 0.16), lk([-10, 206], [-34, 142], 46, 0.18), lk([22, 204], [2, 146], 42, 0.16), lk([48, 200], [74, 134], 46, -0.16), lk([64, 180], [84, 104], 32, -0.1)], F.haar, { d: 12, kontur: 6 });
    T.fleck(h, [[-62, 206], [-30, 224], [8, 226], [30, 220], [4, 214], [-34, 208], [-56, 194]].map(P), F.haar.g);
    for (const l of [[[-52, 200], [-68, 170], [-72, 140]], [[-20, 204], [-38, 176], [-42, 156]], [[12, 206], [0, 180], [0, 160]], [[54, 204], [68, 176], [74, 150]], [[34, 232], [20, 216], [30, 198]]]) T.linie(l.map(P), 3.4, F.haar.l, { ref: h });
  }
  // ---------- 6 Zeichenreihenfolge: hinten nach vorn ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() { begrenze(); fk(); T.beginne(); kopfLage(); haarHinten(); bein('R'); bein('L'); hals(); rumpf(); arm('R'); arm('L'); kragen(); kopf(); T.ende(); }

  // ---------- 7 Bedienung ----------
  const ik = (a, z, A, B, k) => { const v = [z[0] - a[0], z[1] - a[1]], d = Math.min(A + B - 0.5, Math.max(Math.abs(A - B) + 10, Math.hypot(...v))), t = Math.atan2(v[0], -v[1]) + k * Math.acos(Math.max(-1, Math.min(1, (A * A + d * d - B * B) / (2 * A * d)))); return [t, Math.atan2(z[0] - a[0] - A * Math.sin(t), -(z[1] - a[1] + A * Math.cos(t)))]; };
  const fig = {
    wurzel, knochen: K, punkte: () => { fk(); return W; }, zustand: Z, zeichner: T, gesichter: Object.keys(AUSDRUCK),
    drehe(n, r) { K[n].rotation.z = r; return fig; }, lider(o) { Z.blinzeln = 1 - o; return fig; }, mund(o) { Z.offen = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n, m = n, t = 1) { for (const k in AUSDRUCK[n]) Z[k] = AUSDRUCK[n][k] + (AUSDRUCK[m][k] - AUSDRUCK[n][k]) * t; return fig; },
    greife(X, ziel, winkel = null, knick = X === 'L' ? 1 : -1) { fk(); const [a, b] = ik(W['oberarm_' + X].p, ziel, 210, 202, knick); K['oberarm_' + X].rotation.z = a - W.brust.a; K['unterarm_' + X].rotation.z = b - a; K['hand_' + X].rotation.z = winkel === null ? 0 : winkel - b; return fig; },
    stelle(X, ziel, winkel = 0, knick = X === 'L' ? 1 : -1) { fk(); const [a, b] = ik(W['oberschenkel_' + X].p, ziel, 358, 344, knick); K['oberschenkel_' + X].rotation.z = a - W.becken.a; K['unterschenkel_' + X].rotation.z = b - a; K['fuss_' + X].rotation.z = winkel - b; return fig; },
    pose(n) {
      for (const k in K) K[k].rotation.z = 0; Z.hand = { L: n === 'winken' ? -1 : 1, R: 1 };
      K.becken.position.set(-8, 796, 0); K.becken.rotation.z = -0.04; K.brust.rotation.z = 0.06; K.kopf.rotation.z = 0.03; fig.stelle('R', [-78, 80]).stelle('L', [96, 80]).greife('R', [-150, 738], -0.08);
      if (n === 'winken') fig.greife('L', [318, 1330], 2.95, -1); else fig.greife('L', [150, 738], 0.08);
      return fig;
    },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
  };
  return fig;
}
