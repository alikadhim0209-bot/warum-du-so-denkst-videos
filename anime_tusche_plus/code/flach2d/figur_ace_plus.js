// figur_ace_plus.js – Ace als Erwachsener, ca. 20 Jahre (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Für den Film „Ruffys Leben der Reihe nach“.
// Skelett und Maße wie Ruffy-Plus (gleiche Pixelskala; durch SK auf 1,85 m vergrößert: Scheitel ≈ 1570 px, Hut bis ≈ 1900 px).
// Merkmale (opwiki): orangefarbener Cowboyhut mit einem grinsenden und einem traurigen Smiley und roter Perlenkette, Kinnriemen mit Rinderschädel,
// rote Perlenkette um den Hals, kein Oberteil, schwarze knielange Shorts mit blauem Band am linken Bein, oranger Gürtel mit „A“-Schnalle und Dolch,
// Log Port am linken Handgelenk, Tattoo „ASCE“ (S durchgestrichen) am linken Oberarm, Sommersprossen. Stiefel schwarz (im Wiki nicht beschrieben, angenommen).
// Das Rückentattoo (Whitebeard-Zeichen) ist von vorn nicht zu sehen und fehlt. Eigenes Gesicht: schmal, gerade Nase, schwere Lider, Sommersprossen, Kinngrübchen.
// FARBEN: siehe F. API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere.
// Optionen: ketten (kniet in Seestein-Schellen, ohne Hut), hut:false. Zustand: Z.flammen (0..1, Feuer an Schultern und Fäusten), Z.flammenT (Zeit), Z.halt.L/R = 'zettel'.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, glied as glied0, kapsel as kapsel0 } from './form2d.js';
import { zettel, schelle, kette, flamme, fs } from './hilf_brueder_plus.js';
const glied = (a, b, ws, k = 16, ti = [1, 1]) => glied0(a, b, ws, k, ti), kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const F = {
  haut: 0xe8b787, hautS: 0xc08052, hautL: 0x7a3f24, hautH: 0xf7d9b8,
  hose: 0x2c2b33, hoseS: 0x17161c, hoseL: 0x08080b, hoseH: 0x5d5d6c, blau: 0x3a6fcf, blauS: 0x234a96, blauL: 0x142a5c, blauH: 0x7ba6ea,
  hut: 0xf0892b, hutS: 0xb85f14, hutU: 0x7a410d, hutL: 0xa85a14, hutH: 0xfcc47a, band: 0x7a1a16, bandS: 0x4a0e0c,
  haar: 0x15141b, haarH: 0x4e5272, knopf: 0xe3b23a, knopfS: 0xa8761c, gurt: 0xe8721c, gurtS: 0xa84a0c, gurtL: 0x5e2606, gurtH: 0xffb070,
  stiefel: 0x2a2321, stiefelS: 0x120e0d, stiefelH: 0x6a5a54, perle: 0xc9222b, perleS: 0x7a1018, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, nagel: 0xfbdcc4,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xd89c70, l: F.hautL, g: F.hautH }, hose: { h: F.hose, s: F.hoseS, r: 0x232229, l: F.hoseL, g: F.hoseH },
  blau: { h: F.blau, s: F.blauS, r: 0x3059a8, l: F.blauL, g: F.blauH }, hut: { h: F.hut, s: F.hutS, r: 0xd67a22, l: 0x6a3a0c, g: F.hutH },
  band: { h: F.band, s: F.bandS, r: 0x601410, l: 0x300808, g: 0xc9524a }, haar: { h: F.haar, s: 0x0b0a0f, r: 0x3a3d58, l: F.haarH, g: F.haarH },
  stiefel: { h: F.stiefel, s: F.stiefelS, r: 0x3a302c, l: 0x050303, g: F.stiefelH }, gurt: { h: F.gurt, s: F.gurtS, r: 0xc85e14, l: F.gurtL, g: F.gurtH },
  knopf: { h: F.knopf, s: F.knopfS, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 }, perle: { h: F.perle, s: F.perleS, r: 0xa81b25, l: 0x560b12, g: 0xf0726a },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
const mix = (a, b, t) => a + (b - a) * t;
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
/** weiches Breitenprofil für glied() */
const prof = (l) => Array.from({ length: 25 }, (_, k) => {
  const t = k / 24; let i = 0; while (i < l.length - 2 && t > l[i + 1][0]) i++;
  const a = l[i], b = l[i + 1], q = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))), w = q * q * (3 - 2 * q);
  return [t, mix(a[1], b[1], w), mix(a[2], b[2], w)];
});

// Handformen: Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x. f: 4 × [Ansatz, Gelenk 1, Gelenk 2, Spitze], Zeigefinger zuerst
const HAND = {
  locker: { fl: [[-19, -8], [-27, 22], [-28, 50], [-12, 62], [14, 62], [27, 46], [25, 14], [18, -8]],
    f: [[[19, 52], [22, 76], [18, 92], [11, 103]], [[6, 57], [7, 84], [3, 101], [-4, 112]], [[-7, 56], [-8, 80], [-12, 96], [-18, 106]], [[-20, 50], [-23, 69], [-26, 81], [-30, 89]]],
    d: [[20, 14], [38, 36], [38, 62]] },
  offen: { fl: [[-19, -8], [-29, 22], [-30, 50], [-12, 62], [14, 62], [29, 46], [26, 14], [18, -8]],
    f: [[[21, 52], [33, 80], [39, 98], [43, 112]], [[7, 58], [11, 90], [13, 109], [14, 124]], [[-8, 57], [-12, 86], [-15, 104], [-18, 118]], [[-22, 50], [-33, 72], [-39, 86], [-44, 97]]],
    d: [[20, 12], [48, 28], [66, 48]] },
  faust: { fl: [[-20, -8], [-31, 16], [-33, 40], [-26, 56], [0, 61], [25, 57], [32, 40], [29, 14], [19, -8]],
    f: [[[21, 44], [22, 58], [21, 64], [20, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-7, 47], [-8, 61], [-8, 67], [-8, 62]], [[-21, 42], [-23, 54], [-23, 60], [-22, 55]]],
    d: [[26, 12], [38, 30], [30, 50]] },
};
const FR = [9.4, 9.8, 9.3, 8.1];

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links
const MUND = {
  grinsen: { o: [[-64, 66, 1], [-34, 52], [0, 48], [34, 52], [64, 66, 1]], u: [[50, 34], [26, 17], [0, 12], [-26, 17], [-50, 34]], zahn: 'ganz' },
  lachen: { o: [[-60, 64, 1], [-32, 56], [0, 54], [32, 56], [60, 64, 1]], u: [[52, 24], [28, -8], [0, -15], [-28, -8], [-52, 24]], zahn: 'oben', kiefer: 16 },
  zu: { linie: [[-34, 50], [-16, 44], [6, 43], [30, 48]] },
  ernst: { linie: [[-28, 42], [0, 45], [28, 41]] },
  wut: { o: [[-44, 46, 1], [-22, 56], [0, 58], [22, 56], [44, 46, 1]], u: [[48, 24, 1], [22, 18], [0, 17], [-22, 18], [-48, 24, 1]], zahn: 'ganz' },
  schrei: { o: [[-38, 50], [-20, 60], [0, 62], [20, 60], [38, 50]], u: [[40, 14], [24, -14], [0, -20], [-24, -14], [-40, 14]], zahn: 'oben', kiefer: 20 },
  traurig: { o: [[-34, 30, 1], [-18, 46], [0, 50], [18, 46], [34, 30, 1]], u: [[20, 27], [0, 31], [-20, 27]], zahn: 'ganz' },
  schreck: { o: [[-20, 44], [0, 54], [20, 44]], u: [[24, 20], [0, 4], [-24, 20]], kiefer: 8 },
  klein: { o: [[-22, 46, 1], [0, 47], [22, 46, 1]], u: [[14, 34], [0, 30], [-14, 34]] },
};
// Ace lächelt ruhig und frech, sein Mund ist schmaler als bei Ruffy
MUND.laecheln = { linie: [[-34, 52], [-16, 44], [6, 42], [28, 47], [40, 56]] };
for (const m of Object.values(MUND)) for (const k of ['o', 'u', 'linie']) if (m[k]) m[k] = m[k].map(([a, b, e]) => [a * 0.88, b, e]);
const GES = {
  standard: { mund: 'laecheln', auge: 'kreis', zorn: 0.25, hoch: 0, pupille: 1 }, neutral: { mund: 'zu', auge: 'kreis', zorn: 0, hoch: 0, pupille: 1 },
  ernst: { mund: 'ernst', auge: 'kreis', zorn: 0.35, hoch: -0.1, pupille: 1 }, wut: { mund: 'wut', auge: 'kreis', zorn: 1.25, hoch: -0.4, pupille: 0.85 },
  traurig: { mund: 'traurig', auge: 'kreis', zorn: -1, hoch: 0.3, pupille: 1.1, traenen: 1 }, schreck: { mund: 'schreck', auge: 'weit', zorn: -0.4, hoch: 1, pupille: 0.55 },
  lachen: { mund: 'lachen', auge: 'bogen', zorn: 0, hoch: 0.7, pupille: 1 }, hohn: { mund: 'grinsen', auge: 'kreis', zorn: 0.6, hoch: 0.15, pupille: 1 },
  laecheln_traenen: { mund: 'laecheln', auge: 'kreis', zorn: -0.8, hoch: 0.55, pupille: 1.15, traenen: 0.5 },
};

/** Maße des Skeletts (Pixel, Figur-Koordinaten vor SK) */
export const MASSE = { oberarm: 220, unterarm: 206, oberschenkel: 364, unterschenkel: 348, knoechel: 70, scheitel: 1480 };
/** Größenfaktor gegenüber Ruffy (1,74 m = ca. 1481 px): Ace 1,85 m */
export const SK = 1.063;
export const FUSS_FREI = ['knien_ketten'];
export function erstelleAce(stil, { x = 540, y = 230, massstab = 1, ketten = false, hut: hutOpt = true } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'ace'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  kn('becken', null, [0, 800]); kn('bauch', 'becken', [0, 890]); kn('brust', 'bauch', [0, 1010]); kn('hals', 'brust', [0, 1180]); kn('kopf', 'hals', [0, 1226]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 134, 1142]); kn('unterarm_' + X, 'oberarm_' + X, [s * 134, 922]); kn('hand_' + X, 'unterarm_' + X, [s * 134, 716]);
    kn('oberschenkel_' + X, 'becken', [s * 50, 782]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 50, 418]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 50, 70]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, hutWinkel: 0, hutHoch: 0, braue: { hoch: 0, zorn: 0 }, mund: 'grinsen', auge: 'kreis',
    pupille: 1, traenen: 0, hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
    ketten, hutAn: hutOpt && !ketten ? 1 : 0, knien: 0, flammen: 0, flammenT: 0, halt: { L: null, R: null },
  };
  let W = {};
  const fk = () => {                                                  // Vorwärtskinematik in Figur-Koordinaten
    W = {};
    const lauf = (n, p, a) => {
      const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z;
      W[n] = { p: P, a: A }; for (const c of b.children) if (c.isBone) lauf(c.name, P, A);
    };
    lauf('becken', [0, 0], 0);
  };
  const an = (n, p) => { const w = W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  const rumpf = (p) => {                                              // Rumpf-Haut: weich zwischen Becken, Bauch und Brust
    const t = Math.min(1, Math.max(0, (p[1] - 830) / 190)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  /** Koordinaten an einem Glied: t entlang (0..1), q quer (positiv = Außenseite der Körperhälfte s) */
  const entlang = (p, q, s, f = 1) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e];
  };

  // ---------- Bein und Fuß ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const seite = (l) => prof(s > 0 ? l : l.map(([t, a, b]) => [t, b, a]));
    if (Z.knien) {                                                  // kniend: Unterschenkel liegen nach hinten, von vorn nicht zu sehen
      const Qo = entlang(h, k, s), r = T.form([glied(h, k, seite([[0, 60, 56], [0.7, 42, 40], [1, 38, 38]])), ellipse(k[0], k[1], 38, 36)], C.haut, { d: 15 });
      T.linie([Qo(0.9, -18), Qo(0.97, -4), Qo(0.93, 12)], 3.2, F.hautL, { ref: r });
      const kx = k[0] + s * 6, ky = k[1];                                                    // Unterschenkel nach hinten verkürzt: Stiefelschaft unterm Knie, dahinter die Sohlen
      const sc = T.form([kurve([[kx - 36, ky - 14, 1], [kx + 36, ky - 14, 1], [kx + 31, ky - 78], [kx + 28, ky - 118, 1], [kx - 28, ky - 118, 1], [kx - 31, ky - 78]])], C.stiefel, { d: 8, kontur: 5, schraff: false });
      T.linie([[kx - 30, ky - 30], [kx + 30, ky - 30]], 4.4, F.stiefelH, { ref: sc, a: 0.9, e: 0.9 });
      T.form([ellipse(kx + s * 4, ky - 128, 33, 15)], { h: 0x0b0807, s: 0x0b0807, r: 0x1a1210, l: 0x000000, g: 0x3a2a24 }, { d: 3, kontur: 4.4, schraff: false });   // Sohle
      T.linie([[kx - 22, ky - 100], [kx + 22, ky - 100]], 2.6, 0x6a5a54, { ref: sc });
      return;
    }
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const bn = rohr([h, k, f.p], [[0, 58], [0.36, 39], [0.51, 34.5], [0.57, 33], [0.67, 39], [0.81, 27.5], [0.94, 19], [1, 21]], 28, 0.2), r = T.form(bn.polys, C.haut, { d: 15 });
    const Q = entlang(k, f.p, s);
    T.linie([Q(0.03, -16), Q(0.07, -4), Q(0.05, 14)], 3.4, F.hautL, { ref: r });                      // Knie
    T.linie([Q(0.1, -20), Q(0.13, -8)], 2.6, F.hautL, { ref: r });
    T.linie([Q(0.2, 16), Q(0.36, 22), Q(0.52, 14)], 3, F.hautL, { ref: r });                          // Wade
    const sh = T.form([kurve([Q(0.32, -37, 1), Q(0.32, 39, 1), Q(0.7, 34), Q(1.03, 30, 1), Q(1.03, -30, 1), Q(0.7, -33)])], C.stiefel, { d: 9, kontur: 5, schraff: false });   // Stiefelschaft
    T.linie([Q(0.33, -33), Q(0.33, 35)], 4.4, F.stiefelH, { ref: sh, a: 0.9, e: 0.9 });               // Stiefelkante
    T.linie([Q(0.45, -26), Q(0.8, -24)], 6, F.stiefelH, { ref: sh, a: 0.6, e: 0.3 });
    const bf = T.form([kurve([[-28, 14], [26, 14], [32, -12], [54, -28], [82, -37], [100, -45], [105, -60], [92, -72, 1], [-34, -72, 1], [-41, -48]].map(fp))], C.stiefel, { d: 8, kontur: 5.5, schraff: false });
    T.linie([[-38, -66], [60, -67], [100, -64]].map(fp), 9, 0x0b0807, { ref: bf, a: 1, e: 1 });          // Sohle
    T.linie([[70, -40], [90, -46], [98, -58]].map(fp), 4.4, F.stiefelH, { ref: bf });                    // Kappe glänzt
    for (const [a, b] of [[[4, -2], [20, -8]], [[8, -14], [26, -18]]]) T.linie([a, b].map(fp), 2.4, 0x6a5a54, { ref: bf });
  }
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', Q = entlang(W['oberschenkel_' + X].p, W['unterschenkel_' + X].p, s), w = Z.wind * 6 * s, m = 0.98;
    const r = T.form([kurve([Q(-0.14, 50, 1), Q(0.05, 62), Q(0.35, 65), Q(0.7, 66 + w), Q(m + 0.05, 70 + w, 1), Q(m + 0.085, 10), Q(m + 0.05, -58 + w, 1), Q(0.6, -54), Q(0.3, -50), Q(0.1, -47, 1), Q(-0.14, -40, 1)])], C.hose, { d: 19 });
    for (const [l, b] of [[[Q(0.16, -44), Q(0.24, -18), Q(0.26, 8)], 4], [[Q(0.24, -46), Q(0.34, -26), Q(0.37, -8)], 3.4], [[Q(0.5, 60), Q(0.56, 38), Q(0.55, 16)], 3.6],
      [[Q(0.66, -50), Q(0.74, -28), Q(0.72, 0)], 3.6], [[Q(0.78, 58), Q(0.8, 40), Q(0.77, 24)], 3]]) T.falte(r, l, b * 3, C.hose);
    T.linie([Q(0.02, 53), Q(0.4, 56), Q(0.8, 57 + w)], 2.4, F.hoseL, { ref: r, a: 0.8, e: 0.8 });      // Seitennaht
    if (s < 0) T.linie([Q(0.22, 40), Q(0.4, 44), Q(0.56, 42)], 6, F.hoseH, { ref: r });
    const c = T.form([kurve([Q(m - 0.045, 73 + w, 1), Q(m + 0.075, 77 + w, 1), Q(m + 0.115, 40), Q(m + 0.122, 6), Q(m + 0.112, -34), Q(m + 0.075, -65 + w, 1), Q(m - 0.045, -61 + w, 1), Q(m - 0.008, 6)])], (s > 0 ? C.blau : C.hose), { d: 12 });
    T.linie([Q(m + 0.055, 74), Q(m + 0.095, 6), Q(m + 0.055, -62)], 2.2, (s > 0 ? F.blauL : F.hoseL), { ref: c, a: 0.8, e: 0.8 });
    for (const q of [-40, 30, 54]) T.linie([Q(m - 0.02, q), Q(m + 0.03, q + 5)], 3, (s > 0 ? F.blauL : F.hoseL), { ref: c });
  }

  // ---------- Hand ----------
  function hand(X, arm, armLinien) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = 1.12 * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X];
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    if (Z.hand[X] === 'vorn') { const r = T.form(arm, C.haut, { d: 14 }); armLinien(r); faustVorn(P, g); return; }
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 14 });
    armLinien(ref);
    const teil = (pl) => T.form(pl, C.haut, { kontur: 4.6, d: 5.5, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j), 8)));
      if (faust) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.6, F.hautL, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.2, F.hautL, { ref: fr });
        T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.nagel);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), F.haut);                                                // Fingeransatz in den Handrücken einbinden
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, F.hautL);
      if (!faust && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, F.hautL);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g, 8), kapsel(d[1], d[2], 10.5 * g, 9 * g, 8)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), F.haut);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, F.hautL, { ref: dr });
  }
  /** Faust von vorn (Schlag zur Kamera): vier Fingerglieder nebeneinander, Daumen quer davor. */
  function faustVorn(P, g) {
    T.form([kurve([[-44, -6], [-50, 24], [-46, 58], [-22, 74], [14, 76], [42, 62], [50, 30], [44, -8], [10, -22], [-20, -20]].map(P))], C.haut, { d: 13 * g });
    const teil = (pl) => T.form(pl, C.haut, { kontur: 4 + g, d: 6 * g, schraff: false });
    [-34, -11, 12, 34].forEach((u, i) => {
      const fr = teil([kapsel(P([u, 50 - Math.abs(i - 1.4) * 3]), P([u, 20]), 12.4 * g, 11.6 * g, 8)]);
      T.linie([[u - 7, 34], [u, 31], [u + 7, 34]].map(P), 2.8 * g, F.hautL, { ref: fr }); T.linie([[u - 5, 54], [u, 57], [u + 4, 55]].map(P), 3.4 * g, F.hautH, { ref: fr });
    });
    const d = teil([kapsel(P([40, 6]), P([12, -1]), 12.5 * g, 11.5 * g, 8), kapsel(P([12, -1]), P([-14, 3]), 11.5 * g, 10 * g, 8)]), n = P([-16, 4]);
    T.clip(d, ellipse(n[0], n[1], 6 * g, 5 * g), F.nagel);
  }

  // ---------- Arm ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, lang = Z.dehn[X] > 1.3;
    const seite = (l) => prof(s > 0 ? l : l.map(([t, p, q]) => [t, q, p])), O = entlang(a, e, s), U = entlang(e, h, s);
    const o = glied(a, e, seite([[0, 36, 34], [0.22, 41, 34], [0.44, 33, 33], [0.64, 33, 36], [0.86, 26, 27], [1, 25, 25]]));
    const u = lang ? glied(e, h, prof([[0, 25, 25], [0.12, 21, 21], [0.88, 18, 18], [1, 22, 22]]))
      : glied(e, h, seite([[0, 25, 25], [0.24, 33, 29], [0.5, 28, 26], [0.85, 19, 18], [1, 19, 19]]));
    hand(X, lang ? [o, u] : rohr([a, e, h], [[0, 35], [0.11, 37.5], [0.23, 33], [0.33, 34.5], [0.44, 27], [0.516, 25.5], [0.63, 31], [0.76, 27], [0.93, 18.5], [1, 19]], 28, 0.3).polys, (r) => {
      const l = (p, w, f = F.hautL) => T.linie(p, w, f, { ref: r });
      l([O(0.1, 22), O(0.3, 22), O(0.47, 8)], 3.6); l([O(0.47, 8), O(0.4, -6), O(0.26, -16)], 3);     // Delta läuft keilförmig aus
      l([O(0.56, -26), O(0.74, -15), O(0.86, -20)], 3.4); l([O(0.58, 22), O(0.72, 17), O(0.86, 18)], 2.8);   // Bizeps, Trizeps
      l([U(0.02, -12), U(0.05, 0), U(0.03, 12)], 3);
      if (lang) { for (let t = 0.1; t < 0.95; t += 0.12) l([U(t, -13), U(t + 0.03, 0), U(t, 13)], 2.6); return; }   // Gummi-Ringe
      l([U(0.08, 14), U(0.3, 12), U(0.56, 2)], 3); l([U(0.62, -4), U(0.8, -3), U(0.92, -4)], 2.2);
      const z = X === 'R' ? 1 : -0.3; l([O(0.06, 14 * z), O(0.16, 26 * z), O(0.28, 27 * z)], 7, F.hautH);   // Glanz auf der Schulter
    });
    if (X === 'L') {                                                                                       // linker Arm: Tattoo „ASCE“ (das S durchgestrichen) und Log Port am Handgelenk
      const GL = { A: [[[-6, 8], [0, -8], [6, 8]], [[-3.6, 2], [3.6, 2]]], S: [[[5, -6], [-1, -9], [-5, -4], [-3, 0], [4, 3], [5, 7], [0, 9], [-5, 6]]], C: [[[5, -6], [0, -9], [-5, -4], [-5, 4], [0, 9], [5, 6]]], E: [[[5, -8], [-5, -8], [-5, 8], [5, 8]], [[-5, 0], [3, 0]]] };
      'ASCE'.split('').forEach((ch, i) => { for (const ln of GL[ch]) T.linie(ln.map(([u, v]) => O(0.17 + i * 0.105 + v / 220, u)), 2.6, 0x2b2b44, { a: 1, e: 1 }); });
      T.linie([[-10, -10], [10, 10]].map(([u, v]) => O(0.275 + v / 220, u)), 3, 0x2b2b44, { a: 1, e: 1 });
      const lp = T.form([kurve([U(0.76, -26, 1), U(0.76, 26, 1), U(0.93, 24, 1), U(0.93, -24, 1)])], C.stiefel, { d: 5, kontur: 4.4, schraff: false }), m = U(0.845, 0);
      const dial = T.form([ellipse(m[0], m[1], 12, 12)], fs(0xdfe4ea), { d: 3, kontur: 3, schraff: false });
      T.linie([m, [m[0] + 5, m[1] + 9]], 2.4, 0xc9222b, { ref: dial });
    }
  }

  // ---------- Rumpf, Hose, Gürtel ----------
  function koerper() {
    const at = Z.atem * 5, h = [[34, 1236], [36, 1206], [66, 1188], [112, 1174], [142, 1150], [140, 1096], [124 + at, 1050], [108 + at * 0.6, 980], [90, 900], [88, 846], [92, 800]];
    const r = T.form([kurve(R([...h, ...sp(h, -1).reverse()]))], C.haut, { d: 20 }), k = W.kopf;
    const ks = kurve([[-84, 60], [-70, 6], [-40, -30], [0, -44], [44, -36], [82, 0], [92, 60]]).map(([u, v]) => { const q = dreh([u * 1.1, v * 1.1], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);                                             // Kinnschatten auf dem Hals
    T.clip(r, ab(0), F.hautS); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), F.hautS);
    const l = (p, w, f = F.hautL) => T.linie(R(p), w, f, { ref: r });
    for (const s of [-1, 1]) {
      const m = (p, w) => l(sp(p, s), w);
      m([[14, 1172], [44, 1168], [84, 1180], [112, 1176]], 4); m([[24, 1230], [16, 1200], [9, 1178]], 3);   // Schlüsselbein, Halsmuskel
      m([[6, 1078], [34, 1062 - at], [74, 1066 - at], [106, 1092]], 4.6);                              // Brustmuskel
      m([[13, 1010], [36, 1007]], 3); m([[13, 962], [34, 960]], 3); m([[11, 916], [30, 914]], 2.8);     // Bauchmuskeln
      m([[42, 1040], [46, 980], [40, 920], [44, 880]], 3); m([[84, 876], [66, 852], [46, 838]], 3.4);
      for (const i of [0, 1, 2]) m([[78 - i * 3, 1030 - i * 24], [60 - i * 3, 1020 - i * 24]], 2.6);
    }
    l([[0, 1164], [1, 1110], [0, 1080]], 3.4); l([[0, 1052], [2, 980], [0, 906]], 3.4); l([[-5, 888], [0, 880], [5, 888]], 3.6);
    l([[-66, 1140], [-52, 1146], [-34, 1142]], 7, F.hautH); l([[30, 1140], [46, 1144]], 6, F.hautH);
  }
  /** Umriss des Oberkörpers (für die Schulterschablone) */
  const KP = () => { const at = Z.atem * 5, h = [[34, 1236], [36, 1206], [66, 1188], [112, 1174], [142, 1150], [140, 1096], [124 + at, 1050], [108 + at * 0.6, 980], [90, 900], [88, 846], [92, 800]]; return kurve(R([...h, ...sp(h, -1).reverse()])); };
  const BUND = [[-93, 853, 1], [0, 843], [93, 853, 1], [100, 806], [104, 770], [58, 728], [14, 700], [0, 696], [-14, 700], [-58, 728], [-104, 770], [-100, 806]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    const l = (q, w, f = F.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[2, 838], [5, 770], [1, 700]], 4.4, TINTE); for (const s of [-1, 1]) { l(sp([[52, 810], [62, 790], [96, 776]], s), 3.4); l(sp([[14, 742], [38, 752], [58, 770]], s), 3); }
    const dolch = T.form([kurve(R([[-86, 834, 1], [-56, 834, 1], [-46, 760], [-60, 736], [-78, 760]]))], fs(0x4a3020), { d: 4, kontur: 4, schraff: false });            // Dolch im Futteral
    T.linie(R([[-76, 800], [-64, 760]]), 3, 0x8a5a38, { ref: dolch });
    const g = T.form([kurve(R([[-98, 872, 1], [0, 862], [98, 872, 1], [100, 826, 1], [0, 816], [-100, 826, 1]]))], C.gurt, { d: 7, kontur: 5, schraff: false });  // orangefarbener Gürtel
    T.linie(R([[-94, 866], [0, 856], [94, 866]]), 4, F.gurtH, { ref: g, a: 0.9, e: 0.9 });
    for (const u of [-80, -62, 62, 80]) { const p = rumpf([u, 842]); T.clip(g, ellipse(p[0], p[1], 2.8, 2.8), F.gurtL); }
    const gr = T.form([kurve(R([[-82, 888, 1], [-62, 888, 1], [-60, 832, 1], [-84, 832, 1]]))], fs(0xd9a64a), { d: 3, kontur: 3.6, schraff: false });                  // Dolchgriff
    T.linie(R([[-72, 884], [-72, 838]]), 2.4, 0x6e4a1a, { ref: gr });
    const b = T.form([kurve(R([[-26, 876, 1], [26, 876, 1], [26, 810, 1], [-26, 810, 1]]))], C.knopf, { d: 5, kontur: 4.4, schraff: false });                          // Schnalle mit „A“
    T.linie(R([[-12, 822], [0, 864], [12, 822]]), 4.6, F.gurtL, { ref: b, a: 1, e: 1 }); T.linie(R([[-7, 836], [7, 836]]), 3.4, F.gurtL, { ref: b, a: 1, e: 1 });
  }

  // ---------- Kopf ----------
  const KG = 1.1;                                                                                      // Kopfgröße
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar/Hut
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  function kopfHinten() {
    const l = [[[-58, 150], [-136, 134], 46, 0.16], [[-62, 122], [-140, 92], 44, 0.14], [[-60, 96], [-126, 46], 44, 0.12], [[-50, 70], [-98, 10], 42, 0.1], [[-32, 56], [-60, -10], 38, 0.08],
      [[58, 150], [138, 138], 46, -0.16], [[62, 122], [142, 98], 44, -0.14], [[60, 96], [130, 50], 44, -0.12], [[50, 70], [104, 14], 42, -0.1], [[32, 56], [64, -8], 38, -0.08]];
    const h = ([u, v]) => H([u - si * 30, v]);
    const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 118, 88, 92).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    for (const [a, b] of [[[-84, 132], [-116, 124]], [[-86, 104], [-116, 86]], [[-78, 74], [-102, 44]], [[86, 134], [112, 128]], [[88, 106], [112, 92]]]) T.linie([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4], b].map(h), 4.4, F.haarH, { ref: r });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                         // Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[76, 128], [92, 138], [104, 128], [102, 104], [90, 84], [78, 86]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[84, 126], [95, 126], [94, 106], [86, 98]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 14 + (MUND[Z.mund]?.kiefer ?? 0);
    const um = [[0, -4 - kf], [24, -kf * 0.95], [50, 16 - kf * 0.6], [72, 50], [84, 96], [86, 142], [80, 196], [50, 230], [0, 240]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    if (Z.hutAn) T.clip(r, kurve([[-110, 158, 1], [-60, 146], [0, 141], [60, 146], [110, 156, 1], [110, 240, 1], [-110, 240, 1]].map(H)), F.hautS);   // Hutschatten
    for (const s of [-1, 1]) auge(s);
    for (const s of [-1, 1]) for (const [u, v] of [[44, 78], [54, 88], [64, 76], [58, 66], [72, 88], [50, 98], [66, 98], [78, 78], [12, 100], [20, 96]]) {   // Sommersprossen
      const p = G([s * u, v]); T.clip(r, ellipse(p[0], p[1], 3.3, 2.9), 0xa4603a);
    }
    T.linie([[5, 108], [9, 94], [9, 82], [2, 75], [-8, 78]].map((p) => G(p, 8)), 4.2, TINTE, { ref: r, a: 0.1, e: 0.3 });   // gerade Nase, rechte Bildseite
    l([[-7, 18], [0, 14], [7, 18]], 2.6, F.hautL);                                                                        // Kinngrübchen
    for (const s of [-1, 1]) l([[s * 20, 86], [s * 34, 82], [s * 50, 86]], 2.4, F.hautL, { a: 0.3, e: 0.3 });               // Augenringe
    mundZeichnen(l);
    const v = [[[-84, 186], [-94, 78], 34, 0.08], [[-76, 186], [-72, 104], 26, -0.06], [[-92, 170], [-118, 104], 30, 0.12], [[84, 186], [96, 80], 34, -0.08], [[76, 186], [73, 106], 26, 0.06], [[92, 170], [120, 108], 30, -0.12],
      [[-50, 190], [-55, 128], 26, 0.1], [[-24, 192], [-30, 122], 26, 0.12], [[2, 192], [-7, 116], 24, 0.12], [[26, 192], [27, 126], 25, -0.1], [[52, 190], [57, 130], 26, -0.1]];
    const TOP = [[[-80, 196], [-102, 266], 40, 0.1], [[-46, 208], [-62, 292], 40, 0.08], [[-10, 212], [-14, 304], 40, 0.05], [[26, 212], [46, 298], 40, -0.06], [[62, 202], [98, 266], 40, -0.1]];
    const dom = Z.hutAn ? [] : [ellipse(0, 190, 94, 76).map(([q, z]) => H([q + si * 14, z]))];
    const hr = T.form([...dom, ...(Z.hutAn ? v : v.concat(TOP)).map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(([q, z]) => H([q + si * (Math.abs(b[0]) < 60 ? 40 : 10), z])))], C.haar, { kontur: 3.4, d: 6, schraff: false });
    for (const [a, b] of [[[-88, 160], [-92, 112]], [[88, 160], [93, 116]], [[-28, 156], [-29, 136]], [[28, 156], [27, 138]]]) T.linie([a, b].map(([q, z]) => H([q + si * 14, z])), 4, F.haarH, { ref: hr });
    if (Z.hutAn) hut();
  }
  function auge(s) {
    const cx = s * 37, cy = 110, off = Math.max(0, Math.min(1.15, Z.lid)), { hoch, zorn } = Z.braue, by = 148 + hoch * 12, zn = zorn * 11, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 20, by - zn - 2], [cx - s * 2, by + 5 - zn * 0.3], [cx + s * 22, by - 3 + zn * 0.5]]), 9, F.haar, { a: 0.75, e: 0.1 });
    if (Z.auge === 'bogen' || off < 0.08) {                                                           // lachend zu (Bogen hoch) oder Blinzeln (Bogen runter)
      const k = Z.auge === 'bogen' ? 15 : -9, y0 = Z.auge === 'bogen' ? cy - 4 : cy - 8;
      T.linie(g([[cx - 25, y0], [cx - 14, y0 + k * 0.8], [cx, y0 + k], [cx + 14, y0 + k * 0.8], [cx + 25, y0]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      return;
    }
    const rx = 23.5, ry = 21.5 * (Z.auge === 'weit' ? 1.15 : 1), ps = [], oL = Z.auge === 'weit' ? off : Math.min(off, 0.7);
    for (let i = 0; i < 40; i++) {                                                                    // Kreis, oben vom Lid beschnitten; Wut zieht das Lid innen herunter
      const a = i / 40 * Math.PI * 2, u = cx + rx * Math.cos(a), innen = (cx - u) * s / rx;           // +1 = Nasenseite
      const lid = cy - ry + 2 * ry * Math.min(1, oL) - (zorn > 0 ? zorn * (7 + 9 * innen) : 0) - (zorn < 0 ? -zorn * 8 * Math.max(0, -innen) : 0);
      ps.push([u, Math.min(cy + ry * Math.sin(a), Math.max(cy - ry + 3, lid))]);
    }
    const r = T.flaeche([g(ps)], { farbe: 0xfffdf8, kontur: 3.6 });
    T.clip(r, kurve(g([[cx - 30, cy + 40, 1], [cx + 30, cy + 40, 1], [cx + 27, cy + 17], [cx, cy + 20], [cx - 27, cy + 17]])), 0xcfd3e4);   // Lidschatten im Weiß
    const px = cx + Z.blick[0] * 13, pr = 8.6 * Z.pupille, lidP = cy - ry + 2 * ry * Math.min(1, oL) - (zorn > 0 ? zorn * (7 + 9 * Math.max(0, (cx - px) * s / rx)) : 0), py = Math.min(cy + Z.blick[1] * 13, lidP - pr * 0.45);   // die Pupille rutscht nie unter das Lid (sonst weiße Augen)
    T.clip(r, g(ellipse(px, py, pr, pr * 1.06)), TINTE); T.clip(r, g(ellipse(px - pr * 0.32, py + pr * 0.36, pr * 0.27, pr * 0.27)), 0xffffff);
    T.linie(g(ps.filter((_, i) => i <= 20 && i % 4 === 0)), 7, TINTE, { a: 0.3, e: 0.3 });             // kräftiger Lidstrich
    if (Z.traenen > 0) {
      const n = 92 * Z.traenen, t = T.flaeche([kurve(g([[cx - 9, cy - 22], [cx + 9, cy - 22], [cx + 11, cy - n * 0.65], [cx + 7, cy - n], [cx - 7, cy - n], [cx - 11, cy - n * 0.65]]))], { farbe: 0xbfe4fb, kontur: 3 });
      T.linie(g([[cx - 4, cy - 30], [cx - 5, cy - n * 0.85]]), 4, 0xffffff, { ref: t });
    }
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.grinsen; const m = Z.mundAuf, strich = !!M.linie;
    if (strich) { if (m < 0.06) { l(M.linie, 5); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 24, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x) => mix(oy, uy, 0.5) + (o[0][1] - oy) * (x / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 3, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.82, -0.62, -0.42, -0.21, 0, 0.21, 0.42, 0.62, 0.82]) T.linie([G([t * b, oy + 20]), G([t * b * 0.94, uy - 6])], 2.2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-30, uy - 16], [0, uy + 14 + m * 6], [30, uy - 16], [0, uy - 30]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 10], [b * 0.55, oy - 13], [0, oy - 17], [-b * 0.55, oy - 13], [-b, o[0][1] - 10]], F.zahn);
    }
    if (Z.mund === 'grinsen' || Z.mund === 'lachen') for (const s of [-1, 1]) l([[s * 60, 74], [s * 69, 68], [s * 70, 58]], 4.2);   // Lachfalten
    if (Z.mund !== 'lachen' && Z.mund !== 'schrei') l([[-9, 5 - m * 20], [2, 3 - m * 20], [11, 6 - m * 20]], 3, F.hautL);
  }
  function hut() {                                                                                      // oranger Cowboyhut: zwei Smileys, rote Perlenkette, Kinnriemen mit Rinderschädel
    const N = ([u, v, e]) => { const q = dreh([u, v - 176], Z.hutWinkel); return H([q[0], q[1] + 176 + Z.hutHoch, e]); }, n = (q) => q.map(N);
    const unten = [[-206, 218], [-150, 176], [-78, 154], [0, 148], [78, 154], [150, 176], [206, 218]];
    T.flaeche([kurve(n([...unten.map(([u, v]) => [u * 0.985, v - 6]), [124, 204], [0, 210], [-124, 204]]))], { farbe: F.hutU, kontur: 6.5 });   // Unterseite der Krempe
    const r = T.form([kurve(n([...unten.map(([u, v]) => [u, v + 5]), [190, 234], [124, 226], [0, 236], [-124, 226], [-190, 234]]))], C.hut, { d: 10, kontur: 5 });
    T.linie(n([[-190, 214], [-134, 184], [-80, 168]]), 6, F.hutH, { ref: r });
    for (const [a, b] of [[[-110, 180], [-150, 196]], [[110, 180], [150, 196]]]) T.linie(n([a, b]), 2.4, F.hutL, { ref: r, a: 0.8, e: 0.8 });                // Krempennaht
    const c = T.form([kurve(n([[-100, 186, 1], [-104, 240], [-97, 300], [-72, 340], [-34, 330], [0, 314], [34, 330], [72, 340], [97, 300], [104, 240], [100, 186, 1], [54, 172], [0, 167], [-54, 172]]))], C.hut, { d: 20 });
    T.linie(n([[-34, 332], [0, 316], [34, 332]]), 3.4, F.hutL, { ref: c });                                                                                // Delle in der Krone
    T.linie(n([[-72, 338], [-60, 300], [-62, 250]]), 8, F.hutH, { ref: c });
    for (const u of [-1, 1]) T.linie(n([[u * 62, 336], [u * 66, 290], [u * 70, 220]]), 2.4, F.hutL, { ref: c, a: 0.7, e: 0.7 });
    const br = T.form([kurve(n([[-101, 186, 1], [-104, 226, 1], [-56, 214], [0, 209], [56, 214], [104, 226, 1], [101, 186, 1], [54, 172], [0, 167], [-54, 172]]))], C.band, { d: 14, kontur: 5 });
    T.linie(n([[-90, 208], [-50, 198], [-14, 195]]), 5, 0xc9524a, { ref: br });
    for (let i = 0; i <= 10; i++) {                                                                                                                         // rote Perlenkette um den Hut
      const t = -0.94 + 1.88 * i / 10, p = N([t * 100, 220 - (1 - t * t) * 12]);
      T.form([ellipse(p[0], p[1], 6.6, 6.6)], C.perle, { d: 2, kontur: 2.4, schraff: false }); T.clip(0, ellipse(p[0] - 2, p[1] + 2, 1.8, 1.8), 0xffb0a8);
    }
    for (const [cx, trauer] of [[-44, false], [46, true]]) {                                                                                                // zwei Smileys auf der Krone
      const m = N([cx, 268]), sm = T.form([ellipse(m[0], m[1], 22, 22)], fs(0xffe08a), { d: 3, kontur: 3.4, schraff: false });
      for (const e of [-8, 8]) { const q = N([cx + e, 276]); T.clip(sm, ellipse(q[0], q[1], 2.9, 3.6), TINTE); }
      T.linie(n(trauer ? [[cx - 11, 253], [cx, 262], [cx + 11, 253]] : [[cx - 11, 260], [cx, 251], [cx + 11, 260]]), 2.8, TINTE, { ref: sm });
      if (trauer) { const q = N([cx - 9, 266]); T.clip(sm, ellipse(q[0], q[1] - 9, 2.2, 4.4), 0x6cc0f0); }
    }
    const rs = [[-95, 152], [-84, 70], [-34, -14], [0, -18], [34, -14], [84, 70], [95, 152]].map((p) => P(p));                                              // Kinnriemen
    T.linie(rs, 4.6, 0x4a2c18, { a: 0.9, e: 0.9 });
    const sk = P([0, -30]), ss = T.form([kapsel([sk[0], sk[1] + 2], [sk[0], sk[1] - 8], 13, 10), ellipse(sk[0], sk[1] + 10, 15, 12)], fs(0xeae3d0), { d: 3, kontur: 3, schraff: false });
    for (const e of [-6, 6]) T.clip(ss, ellipse(sk[0] + e, sk[1] + 8, 3.6, 4.6), TINTE);
    for (const e of [-1, 1]) T.linie([[sk[0] + e * 12, sk[1] + 14], [sk[0] + e * 26, sk[1] + 20], [sk[0] + e * 30, sk[1] + 30]], 3, 0xeae3d0, { a: 1, e: 0.6 });
  }

  // ---------- Gegenstände, Fesseln, Feuer ----------
  /** Papierfetzen in der Hand (Faust hält die Kante, der Rest ragt zu den Fingerspitzen hin heraus) */
  function halt(X) {
    if (Z.halt[X] !== 'zettel') return;
    const w = W['hand_' + X], d = [Math.sin(w.a), -Math.cos(w.a)];
    zettel(T, [w.p[0] + d[0] * 120, w.p[1] + d[1] * 120], 150, w.a + 0.2);
  }
  /** Seestein-Schellen an beiden Handgelenken, Ketten laufen nach außen und oben zum Gerüst */
  function fesseln() {
    for (const X of ['L', 'R']) {
      const s = X === 'L' ? 1 : -1, w = W['hand_' + X], u = W['unterarm_' + X], d = [Math.sin(u.a), -Math.cos(u.a)], p = [w.p[0] - d[0] * 8, w.p[1] - d[1] * 8];
      kette(T, p, [s * 520, 800], 70); schelle(T, p, -u.a, 24);
    }
  }
  /** Feuer an Schultern und Fäusten (Z.flammen 0..1, Z.flammenT = Zeit) */
  function feuer() {
    const f = Z.flammen;
    for (const X of ['L', 'R']) {
      const w = W['hand_' + X], d = [Math.sin(w.a), -Math.cos(w.a)], s = X === 'L' ? 1 : -1, sch = W['oberarm_' + X].p;
      flamme(T, [w.p[0] + d[0] * 56, w.p[1] + d[1] * 56 + 30], 0.8 * f, Z.flammenT + (s > 0 ? 0 : 1.3), s * 0.2);
      flamme(T, [sch[0] + s * 18, sch[1] + 18], 0.5 * f, Z.flammenT + 0.7 + (s > 0 ? 0 : 1.1), s * 0.3);
    }
  }
  /** Perlenkette (rot) um den Hals, fällt auf die Brust */
  function perlen() {
    const n = 15;
    for (let i = 0; i <= n; i++) {
      const t = -1 + 2 * i / n, p = rumpf([t * 66, 1166 - (1 - t * t) * 100 - 20 * t * t]);
      T.form([ellipse(p[0], p[1], 9.5, 9.5)], C.perle, { d: 3, kontur: 2.8, schraff: false });
      T.clip(0, ellipse(p[0] - 3, p[1] + 3, 2.6, 2.6), 0xffb0a8);
    }
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  const maskenMat = new Map();
  /** Schablone ohne Farbe: alles, was danach mit diesem ref gezeichnet wird, bleibt innerhalb der Form. */
  function maske(poly) {
    const ref = (T.r++ % 250) + 1, m = T._poly(poly, 0xffffff, { ref, schreibt: true });
    if (!maskenMat.has(ref)) { const c = m.material.clone(); c.colorWrite = false; maskenMat.set(ref, c); }
    m.material = maskenMat.get(ref); return ref;
  }
  /** Arm vor dem Körper: die nackte Schulter wächst ohne Naht aus dem Rumpf (Hautfarbe über dem Armansatz, nur innerhalb des Rumpfs) */
  function armVorn(X) {
    arm(X);
    const a = W['oberarm_' + X].p, mk = maske(KP());
    T.clip(mk, ellipse(a[0], a[1], 50, 50), F.haut);
  }
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    for (const X of lage('ganz_hinten')) arm(X);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }               // größere Zahl = weiter vorn
    koerper(); hosenVorn(); perlen();
    for (const X of lage('hinter')) arm(X);
    kopfVorn();
    for (const X of lage('vor')) { halt(X); armVorn(X); }
    if (Z.ketten) fesseln();
    if (Z.flammen > 0) feuer();
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'ace_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE, skala: SK, kopfBreite: 640, fussHoehe: () => MASSE.knoechel,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n]; Object.assign(Z, { mund: g.mund, auge: g.auge, braue: { hoch: g.hoch, zorn: g.zorn }, pupille: g.pupille, traenen: g.traenen ?? 0 }); return fig; },
    /** Hand X zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite, dehnbar: Gummiarm wächst bis zum Ziel. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1, dehnbar = false } = {}) {
      fk(); const a = W['oberarm_' + X].p, D = Math.hypot(ziel[0] - a[0], ziel[1] - a[1]), L2 = dehnbar && D > 420 ? D - 214 : 206;
      Z.dehn[X] = L2 / 206; K['hand_' + X].position.y = -L2;
      const [t1, t2] = ik(a, ziel, 220, L2, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    /** Fuß X (Knöchel) zum Punkt. */
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, 364, 348, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); POSEN[n](fig, Z, K); return fig; },
  };
  return fig;
}

function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 800, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 },
    knien: 0, halt: { L: null, R: null }, hutWinkel: 0, hutHoch: 0, lid: 1 });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
/** Haltungen: Ace ist 20, lässig, breit in den Schultern; das Gewicht liegt meist auf einem Bein. */
export const POSEN = {
  stehen(fig, Z, K) {                                                   // lässig, leichter Stand, Hände locker
    K.becken.position.set(-6, 797, 0); K.becken.rotation.z = -0.025; K.brust.rotation.z = 0.03; K.kopf.rotation.z = 0.04;
    fig.stelle('L', [92, 70]).stelle('R', [-80, 70]).greife('L', [190, 750], 0.1).greife('R', [-186, 752], -0.1);
  },
  hut_tippen(fig, Z, K) {                                               // tippt mit zwei Fingern an die Hutkrempe, die andere Hand hakt im Gürtel
    K.becken.position.set(-12, 794, 0); K.becken.rotation.z = -0.05; K.brust.rotation.z = 0.07; K.kopf.rotation.z = 0.07; Z.hutWinkel = -0.05;
    fig.stelle('R', [-78, 70]).stelle('L', [130, 70]);
    fig.greife('L', [140, 842], 0.9); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
    fig.greife('R', [-206, 1478], 2.55, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen'; Z.arm.R = 'vor';
  },
  zettel_geben(fig, Z, K) {                                             // streckt den Arm vor und hält einen Papierfetzen hin; die andere Hand lässig am Gürtel
    K.becken.position.set(-8, 796, 0); K.becken.rotation.z = -0.03; K.brust.rotation.z = -0.06; K.hals.rotation.z = -0.04; K.kopf.rotation.z = 0.08;
    fig.stelle('R', [-70, 70]).stelle('L', [118, 70]);
    fig.greife('R', [-350, 950], -0.55, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.halt.R = 'zettel';
    fig.greife('L', [150, 850], 0.85); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
  },
  knien_ketten(fig, Z, K) {                                             // kniet auf dem Gerüst, Kopf gesenkt, Arme in Seestein-Schellen nach außen gezogen; Unterschenkel liegen nach hinten
    Z.knien = 1; K.becken.position.set(0, 420, 0); K.bauch.rotation.z = 0.02; K.brust.rotation.z = 0.04; K.hals.rotation.z = 0.12; K.kopf.rotation.z = 0.2;
    K.oberschenkel_L.rotation.z = 0.1; K.oberschenkel_R.rotation.z = -0.1; K.unterschenkel_L.rotation.z = -0.1; K.unterschenkel_R.rotation.z = 0.1;
    fig.greife('L', [330, 520], 0.5); fig.greife('R', [-330, 520], -0.5); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  dazwischen(fig, Z, K) {                                               // wirft sich mit weit ausgebreiteten Armen schützend dazwischen: breiter Ausfallschritt, Brust vor
    K.becken.position.set(0, 726, 0); K.becken.rotation.z = -0.03; K.bauch.rotation.z = 0.04; K.brust.rotation.z = 0.06; K.hals.rotation.z = -0.05; K.kopf.rotation.z = 0.04;
    fig.stelle('L', [215, 70]).stelle('R', [-200, 70]); Z.bein = { L: 1, R: 0 };
    fig.greife('L', [590, 1120], 1.5, { knick: -1 }); fig.greife('R', [-590, 1120], -1.5, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R');
    Z.hand = { L: 'offen', R: 'offen' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  sinken(fig, Z, K) {                                                   // sackt nach vorn zusammen: Knie geben nach, Oberkörper und Kopf sinken, Arme hängen schwer
    K.becken.position.set(0, 742, 0); K.bauch.rotation.z = 0.1; K.brust.rotation.z = 0.12; K.hals.rotation.z = 0.2; K.kopf.rotation.z = 0.34; Z.lid = 0.12;
    fig.stelle('L', [96, 70]).stelle('R', [-96, 70]);
    fig.greife('L', [226, 600], 0.18); fig.greife('R', [-200, 590], -0.3); Z.hand = { L: 'locker', R: 'locker' }; Z.arm = { L: 'vor', R: 'vor' };
  },
};
