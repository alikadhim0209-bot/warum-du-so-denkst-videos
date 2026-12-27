// figur_sabo_plus.js – Sabo als Erwachsener (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Für den Film „Ruffys Leben der Reihe nach“.
// Skelett und Zeichner wie Ace-Plus/Ruffy-Plus (gleiche Pixelskala; SK = 1,075 → 1,87 m ≈ 1590 px bis zum Scheitel, Hut bis ≈ 2020 px).
// Merkmale (FIGUREN_REFERENZ.md, opwiki): blonde Locken bis zu den Schultern, große Brandnarbe über dem LINKEN Auge (Bild rechts), schwarzer hoher Zylinder
// mit Schutzbrille, langer dunkler offener Mantel mit breitem Kragen und Aufschlägen, blaue Weste mit zwei Knopfreihen, weißes Rüschenjabot, helle blaugraue Hose in
// schwarzen kniehohen Stiefeln, brauner Gürtel, braune Lederhandschuhe, Rohr (Option rohr: nicht eingebaut, siehe sabokind).
// Eigenes Gesicht: schmal und weich, rundere Augen, feine Brauen, kurze gerade Nase, ruhiger Mund. Schalter: hut:false.
// Zustand: Z.feuer (0..1) + Z.feuerHand ('R'|'L'): Feuer an der Faust; Z.fremd ('L'|'R'|null): hält einen fremden Arm (Haltung arm_festhalten).
// FARBEN: siehe F. API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, glied as glied0, kapsel as kapsel0 } from './form2d.js';
import { zettel, schelle, kette, flamme, fs } from './hilf_brueder_plus.js';
const glied = (a, b, ws, k = 16, ti = [1, 1]) => glied0(a, b, ws, k, ti), kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const F = {
  haut: 0xf0c8a0, hautS: 0xc98f68, hautL: 0x8a4a2c, hautH: 0xfde2c4, nagel: 0xf3d2b4,
  hose: 0xa9b6c6, hoseS: 0x7686a0, hoseL: 0x3e4a62, hoseH: 0xdbe4f0,
  mantel: 0x1f1e27, mantelS: 0x0b0a10, mantelL: 0x6a6f92, mantelH: 0x5c6188,
  blau: 0x2f5fb8, blauS: 0x1e3f86, blauL: 0x112656, blauH: 0x6b96e0, hemd: 0xf7f5ee, hemdS: 0xb4bccf, hemdL: 0x77819c,
  glove: 0x7a4a26, gloveS: 0x4f2e14, gloveL: 0x2a160a, gloveH: 0xb07a48,
  hut: 0x1c1c24, hutS: 0x0b0b10, hutU: 0x08080c, hutL: 0x050508, hutH: 0x5a5e78, band: 0x2c2c40, bandS: 0x12121c, glas: 0xe8c458, glasS: 0xa8842a, brille: 0x4a4038,
  haar: 0xf1c84c, haarH: 0xfff0a0, haarS: 0xc79a2a, narbe: 0xc9665a, narbeL: 0x8a3a30,
  gurt: 0x6a4224, gurtS: 0x3e2410, gurtL: 0x1c0e04, gurtH: 0xa8703a, knopf: 0xe3b23a, knopfS: 0xa8761c,
  stiefel: 0x1b1a20, stiefelS: 0x0a0a0e, stiefelH: 0x5a5a6c, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xdea67c, l: F.hautL, g: F.hautH }, hose: { h: F.hose, s: F.hoseS, r: 0x93a2b8, l: F.hoseL, g: F.hoseH },
  mantel: { h: F.mantel, s: F.mantelS, r: 0x3c3e54, l: F.mantelL, g: F.mantelH }, blau: { h: F.blau, s: F.blauS, r: 0x2650a0, l: F.blauL, g: F.blauH },
  hemd: { h: F.hemd, s: F.hemdS, r: 0xd6dbe6, l: F.hemdL, g: 0xffffff }, glove: { h: F.glove, s: F.gloveS, r: 0x6a3e1e, l: F.gloveL, g: F.gloveH },
  hut: { h: F.hut, s: F.hutS, r: 0x2c2c3a, l: F.hutL, g: F.hutH }, band: { h: F.band, s: F.bandS, r: 0x20203a, l: 0x050a1c, g: 0x5a62a0 },
  haar: { h: F.haar, s: F.haarS, r: 0xd8ac38, l: 0x8a6414, g: F.haarH }, stiefel: { h: F.stiefel, s: F.stiefelS, r: 0x2c2b36, l: 0x050508, g: F.stiefelH },
  gurt: { h: F.gurt, s: F.gurtS, r: 0x56341a, l: F.gurtL, g: F.gurtH }, knopf: { h: F.knopf, s: F.knopfS, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 },
  brille: fs(F.brille), glas: fs(F.glas),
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
  standard: { mund: 'laecheln', auge: 'kreis', zorn: 0, hoch: 0.1, pupille: 1 }, neutral: { mund: 'zu', auge: 'kreis', zorn: 0, hoch: 0, pupille: 1 },
  ernst: { mund: 'ernst', auge: 'kreis', zorn: 0.75, hoch: -0.3, pupille: 1 }, wut: { mund: 'wut', auge: 'kreis', zorn: 1.25, hoch: -0.4, pupille: 0.85 },
  traurig: { mund: 'traurig', auge: 'kreis', zorn: -1, hoch: 0.3, pupille: 1.1, traenen: 1 }, schreck: { mund: 'schreck', auge: 'weit', zorn: -0.4, hoch: 1, pupille: 0.55 },
  lachen: { mund: 'lachen', auge: 'bogen', zorn: 0, hoch: 0.7, pupille: 1 }, hohn: { mund: 'grinsen', auge: 'kreis', zorn: 0.6, hoch: 0.15, pupille: 1 },
  laecheln_traenen: { mund: 'laecheln', auge: 'kreis', zorn: -0.8, hoch: 0.55, pupille: 1.15, traenen: 0.5 },
};

/** Maße des Skeletts (Pixel, Figur-Koordinaten vor SK) */
export const MASSE = { oberarm: 220, unterarm: 206, oberschenkel: 364, unterschenkel: 348, knoechel: 70, scheitel: 1480 };
/** Größenfaktor gegenüber Ruffy (1,74 m = ca. 1481 px): Ace 1,85 m */
export const SK = 1.075;
export const FUSS_FREI = [];
export function erstelleSabo(stil, { x = 540, y = 230, massstab = 1, ketten = false, hut: hutOpt = true } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'sabo'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK);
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
    ketten, hutAn: hutOpt && !ketten ? 1 : 0, knien: 0, flammen: 0, flammenT: 0, halt: { L: null, R: null }, feuer: 0, feuerHand: 'R', fremd: null,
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
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    if (Z.knien) return beinKniend(s, h, k);
    const bn = rohr([h, k, f.p], [[0, 62], [0.36, 43], [0.51, 38.5], [0.57, 37], [0.67, 42], [0.81, 31], [0.94, 25], [1, 26]], 28, 0.2), r = T.form(bn.polys, C.hose, { d: 15 });
    const Q = entlang(k, f.p, s), Qo = entlang(h, k, s);
    T.falte(r, [Qo(0.55, -30), Qo(0.8, -12), Qo(0.95, 6)], 9, C.hose); T.falte(r, [Qo(0.3, 34), Qo(0.5, 22), Qo(0.7, 18)], 8, C.hose);
    T.falte(r, [Q(0.04, -28), Q(0.1, -14), Q(0.16, 4)], 8, C.hose); T.falte(r, [Q(0.08, 30), Q(0.14, 14), Q(0.2, 2)], 7, C.hose);
    T.linie([Qo(0.02, 58), Qo(0.5, 40), Qo(1.0, 38)], 2.4, F.hoseL, { ref: r, a: 0.7, e: 0.7 });                    // Seitennaht
    if (s < 0) T.linie([Qo(0.2, -44), Qo(0.45, -36), Qo(0.7, -32)], 6, F.hoseH, { ref: r });
    const sh = T.form([kurve([Q(0.34, -41, 1), Q(0.34, 43, 1), Q(0.7, 38), Q(1.03, 34, 1), Q(1.03, -33, 1), Q(0.7, -36)])], C.stiefel, { d: 9, kontur: 5, schraff: false });   // kniehoher Stiefelschaft
    const rd = T.form([kurve([Q(0.3, -45, 1), Q(0.3, 47, 1), Q(0.37, 45, 1), Q(0.37, -43, 1)])], C.stiefel, { d: 5, kontur: 4.4, schraff: false });                       // umgeschlagener Rand
    T.linie([Q(0.315, -40), Q(0.315, 42)], 3.4, F.stiefelH, { ref: rd, a: 1, e: 1 });
    T.linie([Q(0.45, -29), Q(0.85, -27)], 6, F.stiefelH, { ref: sh, a: 0.6, e: 0.3 });
    const bf = T.form([kurve([[-28, 14], [26, 14], [32, -12], [54, -28], [82, -37], [100, -45], [105, -60], [92, -72, 1], [-34, -72, 1], [-41, -48]].map(fp))], C.stiefel, { d: 8, kontur: 5.5, schraff: false });
    T.linie([[-38, -66], [60, -67], [100, -64]].map(fp), 9, 0x0b0807, { ref: bf, a: 1, e: 1 });
    T.linie([[70, -40], [90, -46], [98, -58]].map(fp), 4.4, F.stiefelH, { ref: bf });
    for (const [a, b] of [[[4, -2], [20, -8]], [[8, -14], [26, -18]]]) T.linie([a, b].map(fp), 2.4, 0x6a6a7c, { ref: bf });
  }
  /** Kniend von vorn: Oberschenkel bis zum Knie am Boden, das Knie rund und breit, die Stiefelspitze liegt dahinter. */
  function beinKniend(s, h, k) {
    const st = T.form([kurve([[k[0] + s * 6, k[1] + 20], [k[0] + s * 52, k[1] + 22], [k[0] + s * 86, k[1] - 6], [k[0] + s * 88, k[1] - 40], [k[0] + s * 60, k[1] - 50, 1], [k[0], k[1] - 50, 1]])], C.stiefel, { d: 8, kontur: 5, schraff: false });
    T.linie([[k[0] + s * 48, k[1] + 12], [k[0] + s * 74, k[1] - 10]], 4.4, F.stiefelH, { ref: st, a: 0.6, e: 0.3 });
    const bn = rohr([h, [k[0], k[1] - 4]], [[0, 62], [0.4, 56], [0.75, 52], [1, 48]], 28, 0.2), r = T.form(bn.polys, C.hose, { d: 15 }), Qo = entlang(h, k, s);
    T.falte(r, [Qo(0.35, 40), Qo(0.6, 26), Qo(0.78, 20)], 9, C.hose); T.falte(r, [Qo(0.72, -40), Qo(0.86, -20), Qo(0.9, 4)], 9, C.hose);
    T.linie([[k[0] - 24, k[1] + 16], [k[0], k[1] + 24], [k[0] + 24, k[1] + 16]], 3, F.hoseL, { ref: r, a: 0.7, e: 0.7 });
    if (s < 0) T.linie([Qo(0.2, -44), Qo(0.45, -38), Qo(0.7, -36)], 6, F.hoseH, { ref: r });
  }
  function hosenbein() {}

  // ---------- Hand ----------
  function hand(X, arm, armLinien) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = 1.12 * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X];
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    if (Z.hand[X] === 'vorn') { const r = T.form(arm, C.glove, { d: 14 }); armLinien(r); faustVorn(P, g); return; }
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.glove, { d: 14 });
    armLinien(ref);
    const teil = (pl) => T.form(pl, C.glove, { kontur: 4.6, d: 5.5, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j), 8)));
      if (faust) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.6, F.gloveL, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.2, F.gloveL, { ref: fr });
        T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.glove);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), F.glove);                                                // Fingeransatz in den Handrücken einbinden
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, F.gloveL);
      if (!faust && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, F.gloveL);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g, 8), kapsel(d[1], d[2], 10.5 * g, 9 * g, 8)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), F.glove);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, F.gloveL, { ref: dr });
  }
  /** Faust von vorn (Schlag zur Kamera): vier Fingerglieder nebeneinander, Daumen quer davor. */
  function faustVorn(P, g) {
    T.form([kurve([[-44, -6], [-50, 24], [-46, 58], [-22, 74], [14, 76], [42, 62], [50, 30], [44, -8], [10, -22], [-20, -20]].map(P))], C.glove, { d: 13 * g });
    const teil = (pl) => T.form(pl, C.glove, { kontur: 4 + g, d: 6 * g, schraff: false });
    [-34, -11, 12, 34].forEach((u, i) => {
      const fr = teil([kapsel(P([u, 50 - Math.abs(i - 1.4) * 3]), P([u, 20]), 12.4 * g, 11.6 * g, 8)]);
      T.linie([[u - 7, 34], [u, 31], [u + 7, 34]].map(P), 2.8 * g, F.gloveL, { ref: fr }); T.linie([[u - 5, 54], [u, 57], [u + 4, 55]].map(P), 3.4 * g, F.hautH, { ref: fr });
    });
    const d = teil([kapsel(P([40, 6]), P([12, -1]), 12.5 * g, 11.5 * g, 8), kapsel(P([12, -1]), P([-14, 3]), 11.5 * g, 10 * g, 8)]), n = P([-16, 4]);
    T.clip(d, ellipse(n[0], n[1], 6 * g, 5 * g), F.glove);
  }

  // ---------- Arm: Handschuh, darüber der lange Mantelärmel mit Aufschlag ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    const hs = [e[0] + (h[0] - e[0]) * 0.84, e[1] + (h[1] - e[1]) * 0.84];
    hand(X, [kapsel([e[0] + (h[0] - e[0]) * 0.72, e[1] + (h[1] - e[1]) * 0.72], h, 22, 21)], () => {});
    const b = rohr([a, e, hs], [[0, 44], [0.12, 46], [0.3, 41], [0.5, 36], [0.57, 36], [0.72, 38], [0.9, 34], [1, 34]], 28, 0.3), r = T.form(b.polys, C.mantel, { d: 13 });
    const q = (v) => v * s;
    for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 11], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 10],
      [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 9], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 8]]) T.falte(r, l, w, C.mantel);
    T.linie([b.an(0.06, q(-0.8)), b.an(0.3, q(-0.85)), b.an(0.5, q(-0.85))], 2, F.mantelL, { ref: r, a: 0.5, e: 0.5 });
    if (s < 0) T.linie([b.an(0.08, q(0.7)), b.an(0.22, q(0.8)), b.an(0.4, q(0.78))], 4.4, F.mantelL, { ref: r, a: 0.6, e: 0.4 });
    const ru = T.form([kurve([U(0.8, -27, 1), U(0.8, 27, 1), U(0.9, 26, 1), U(0.9, -26, 1)])], C.hemd, { d: 5, kontur: 4, schraff: false });   // Hemdrüsche am Handgelenk
    T.linie([U(0.83, -23), U(0.86, 0), U(0.83, 23)], 2, F.hemdL, { ref: ru, a: 0.8, e: 0.8 });
    const bd = T.form([kurve([U(0.64, -42, 1), U(0.64, 42, 1), U(0.82, 38, 1), U(0.82, -38, 1)])], C.mantel, { d: 8, kontur: 5.2, schraff: false });   // breiter Aufschlag
    T.linie([U(0.655, -38), U(0.66, 0), U(0.655, 38)], 2.6, F.mantelL, { ref: bd, a: 0.9, e: 0.9 });
    T.linie([U(0.81, -34), U(0.815, 0), U(0.81, 34)], 2.6, F.mantelL, { ref: bd, a: 0.9, e: 0.9 });
  }

  // ---------- Rumpf: Hemd, Weste, Jabot, Gürtel, Mantel ----------
  /** Umriss des Oberkörpers (für die Schulterschablone) */
  const KP = () => { const h = [[34, 1236], [36, 1206], [66, 1188], [112, 1174], [142, 1150], [140, 1096], [124, 1050], [108, 980], [90, 900], [88, 846], [92, 800]]; return kurve(R([...h, ...sp(h, -1).reverse()])); };
  function koerper() {
    const r = T.form([KP()], C.hemd, { d: 20 }), k = W.kopf;
    const ks = kurve([[-84, 60], [-70, 6], [-40, -30], [0, -44], [44, -36], [82, 0], [92, 60]]).map(([u, v]) => { const q = dreh([u * 1.1, v * 1.1], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const hs = T.form([kurve(R([[-27, 1256], [27, 1256], [32, 1214], [0, 1176], [-32, 1214]]))], C.haut, { d: 8, kontur: 4.6, schraff: false });   // Hals
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);
    T.clip(hs, ab(0), F.hautS); T.clip(hs, ab(12), 0x3a1a18, { muster: 2 }); T.clip(hs, ab(26), F.hautS);
  }
  const BUND = [[-93, 853, 1], [0, 843], [93, 853, 1], [100, 806], [104, 770], [58, 728], [14, 700], [0, 696], [-14, 700], [-58, 728], [-104, 770], [-100, 806]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function weste() {                                                                                    // blaue Weste mit zwei Knopfreihen
    const a = Z.atem * 4;
    const r = T.form([kurve(R([[-34, 1196, 1], [-104, 1160], [-108 - a, 1050], [-98, 920], [-74, 856, 1], [0, 840], [74, 856, 1], [98, 920], [108 + a, 1050], [104, 1160], [34, 1196, 1], [0, 1104]]))], C.blau, { d: 14 });
    T.linie(R([[0, 1104], [1, 980], [0, 850]]), 2.4, F.blauL, { ref: r, a: 0.9, e: 0.9 });
    T.falte(r, R([[-84, 1000], [-62, 960], [-50, 920]]), 10, C.blau); T.falte(r, R([[86, 1060], [66, 1020], [54, 990]]), 10, C.blau); T.falte(r, R([[-70, 1120], [-48, 1090], [-40, 1050]]), 8, C.blau);
    T.linie(R([[-100, 1150], [-102, 1060]]), 5, F.blauH, { ref: r, a: 0.6, e: 0.3 });
    for (const s of [-1, 1]) for (const v of [1070, 1010, 950, 890]) {
      const p = rumpf([s * 28, v]); const kn = T.form([ellipse(p[0], p[1], 7.4, 7.4)], C.knopf, { d: 3, kontur: 3, schraff: false });
      T.clip(kn, ellipse(p[0] - 2, p[1] + 2.4, 2, 2), 0xfff3c0);
    }
  }
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    const l = (q, w, f = F.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[2, 838], [5, 770], [1, 700]], 4.4, TINTE); for (const s of [-1, 1]) { l(sp([[52, 810], [62, 790], [96, 776]], s), 3.4); l(sp([[14, 742], [38, 752], [58, 770]], s), 3); }
    const g = T.form([kurve(R([[-98, 868, 1], [0, 858], [98, 868, 1], [100, 828, 1], [0, 818], [-100, 828, 1]]))], C.gurt, { d: 6, kontur: 5, schraff: false });   // brauner Gürtel
    T.linie(R([[-94, 862], [0, 852], [94, 862]]), 3.6, F.gurtH, { ref: g, a: 0.9, e: 0.9 });
    const b = T.form([kurve(R([[-22, 874, 1], [22, 874, 1], [22, 812, 1], [-22, 812, 1]]))], C.knopf, { d: 5, kontur: 4.4, schraff: false });                  // Schnalle
    T.clip(b, kurve(R([[-12, 862, 1], [12, 862, 1], [12, 824, 1], [-12, 824, 1]])), F.gurtL);
  }
  function jabot() {                                                                                   // weißes Rüschenjabot im Ausschnitt der Weste
    const rf = (cy, rx, ry, n) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, w = i % 2 ? 0.9 : 1.08; pts.push([rx * w * Math.cos(a), cy + ry * w * Math.sin(a), 1]); } return kurve(R(pts)); };
    for (const [cy, rx, ry, n] of [[1128, 40, 30, 7], [1160, 46, 28, 8], [1190, 42, 24, 7]]) {
      const r = T.form([rf(cy, rx, ry, n)], C.hemd, { d: 7, kontur: 4.2, schraff: false });
      T.linie(R([[-rx * 0.5, cy - 8], [0, cy - 14], [rx * 0.5, cy - 8]]), 2.2, F.hemdL, { ref: r, a: 0.8, e: 0.8 });
      T.linie(R([[-rx * 0.62, cy + 6], [-rx * 0.4, cy + 12]]), 2, F.hemdL, { ref: r });
    }
    const t = T.form([kurve(R([[-34, 1236, 1], [34, 1236, 1], [26, 1208], [-26, 1208]]))], C.hemd, { d: 5, kontur: 4, schraff: false });
    T.linie(R([[-24, 1224], [0, 1216], [24, 1224]]), 2, F.hemdL, { ref: t });
  }
  /** Mantel hinten: Rückenbahn zwischen den Beinen und hinter dem Körper */
  /** Kniend: der Mantel staucht sich unterhalb der Hüfte, liegt mit dem Saum am Boden auf und fällt weiter auseinander. */
  const RM = (l) => {
    if (!Z.knien) return R(l);
    const boden = Math.min(W.unterschenkel_L.p[1], W.unterschenkel_R.p[1]) - 52, hoch = an('becken', [0, 800])[1], q = Math.max(0.12, (hoch - boden) / 340);
    return l.map(([u, v, e]) => { if (v >= 800) return rumpf([u, v, e]); const t = Math.min(1, (800 - v) / 340), p = rumpf([u * (1 + 0.16 * t * t), 800, e]); return [p[0], hoch - (800 - v) * q, e]; });
  };
  function mantelHinten() {
    const r = T.form([kurve(RM([[-110, 1214], [0, 1224], [110, 1214], [172, 1150], [206, 900], [226, 640], [240, 470, 1], [120, 452], [0, 448], [-120, 452], [-240, 470, 1], [-226, 640], [-206, 900], [-172, 1150]]))], C.mantel, { d: 22 });
    for (const [u, o, b] of [[-170, 1100, 14], [150, 1040, 14], [-96, 760, 12], [96, 740, 12], [0, 700, 12]]) T.falte(r, RM([[u, o], [u + (u < 0 ? -6 : 6), (o + 470) / 2], [u + (u < 0 ? -12 : 12), 470]]), b, C.mantel);
  }
  /** Mantelvorderteile: offen, fallen links und rechts an der Weste herunter, breiter Kragen */
  function mantelVorn() {
    for (const s of [-1, 1]) {
      const r = T.form([kurve(RM([[s * 52, 1264, 1], [s * 134, 1236], [s * 176, 1170], [s * 190, 980], [s * 204, 720], [s * 214, 480, 1], [s * 130, 462, 1], [s * 106, 480, 1], [s * 108, 700], [s * 100, 960], [s * 92, 1130], [s * 66, 1210, 1]]))], C.mantel, { d: 16 });
      const l = (q, w, f = F.mantelL, o = {}) => T.linie(RM(q), w, f, { ref: r, ...o });
      l([[s * 106, 480], [s * 108, 700], [s * 100, 960], [s * 92, 1130], [s * 66, 1210]], 3.4, F.mantelL, { a: 1, e: 1 });     // Vorderkante, heller Rand
      l([[s * 214, 480], [s * 130, 462], [s * 106, 480]], 3, F.mantelL, { a: 0.8, e: 0.8 });                                  // Saum
      T.falte(r, RM([[s * 180, 1000], [s * 168, 800], [s * 176, 560]]), 12, C.mantel); T.falte(r, RM([[s * 148, 900], [s * 140, 700], [s * 148, 520]]), 9, C.mantel);
      T.falte(r, RM([[s * 120, 1120], [s * 126, 920], [s * 132, 700]]), 8, C.mantel);
      l([[s * 188, 1000], [s * 196, 800], [s * 208, 600]], 5, F.mantelH, { a: 0.5, e: 0.2 });
      const kr = T.form([kurve(RM([[s * 28, 1272, 1], [s * 128, 1248], [s * 170, 1180], [s * 96, 1128], [s * 52, 1170, 1], [s * 30, 1220]]))], C.mantel, { d: 8, kontur: 5.2, schraff: false });   // breiter Kragen
      T.linie(RM([[s * 36, 1262], [s * 120, 1240], [s * 160, 1186]]), 3.2, F.mantelL, { ref: kr, a: 0.8, e: 0.6 });
      T.linie(RM([[s * 60, 1170], [s * 100, 1140], [s * 160, 1178]]), 2.4, F.mantelL, { ref: kr, a: 0.7, e: 0.7 });
    }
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
    const um = [[0, -4 - kf], [22, -kf * 0.95], [46, 14 - kf * 0.6], [66, 48], [78, 96], [80, 142], [76, 196], [48, 232], [0, 242]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    if (Z.hutAn) T.clip(r, kurve([[-110, 158, 1], [-60, 146], [0, 141], [60, 146], [110, 156, 1], [110, 240, 1], [-110, 240, 1]].map(H)), F.hautS);   // Hutschatten
    for (const s of [-1, 1]) auge(s);
    {                                                                                                  // große Brandnarbe über dem linken Auge (Bild rechts)
      const nr = kurve([[18, 156], [42, 166], [68, 146], [82, 112], [76, 72], [58, 50], [44, 62], [48, 88], [30, 100], [16, 126]]).map((p) => G(p));
      T.clip(r, nr, 0xb8453c, { alpha: 0.95 }); T.linie(kurve([[18, 156], [42, 166], [68, 146], [82, 112], [76, 72], [58, 50], [44, 62], [48, 88], [30, 100], [16, 126], [18, 156]]).map((p) => G(p)), 3.2, F.narbeL, { ref: r, a: 0.9, e: 0.9 }); T.clip(r, kurve([[30, 146], [50, 150], [64, 128], [66, 100], [56, 84], [46, 106], [36, 124]]).map((p) => G(p)), 0xe06a5c, { alpha: 0.85 });
      for (const ln of [[[24, 144], [44, 120], [34, 104]], [[52, 156], [70, 128], [62, 96]], [[60, 76], [66, 98]]]) T.linie(ln.map((p) => G(p)), 2.4, F.narbeL, { ref: r, a: 0.9, e: 0.3 });
    }
    T.linie([[0, 104], [-3, 90], [-5, 80], [3, 74], [10, 78]].map((p) => G(p, 8)), 3.8, TINTE, { ref: r, a: 0.1, e: 0.3 });   // kurze gerade Nase
    for (const s of [-1, 1]) l([[s * 22, 86], [s * 36, 83], [s * 50, 87]], 2, F.hautL, { a: 0.3, e: 0.3 });                   // zarte Augenringe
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
    T.linie(g([[cx - s * 20, by - zn - 2], [cx - s * 2, by + 5 - zn * 0.3], [cx + s * 22, by - 3 + zn * 0.5]]), 6.5, F.haar, { a: 0.75, e: 0.1 });
    if (Z.auge === 'bogen' || off < 0.08) {                                                           // lachend zu (Bogen hoch) oder Blinzeln (Bogen runter)
      const k = Z.auge === 'bogen' ? 15 : -9, y0 = Z.auge === 'bogen' ? cy - 4 : cy - 8;
      T.linie(g([[cx - 25, y0], [cx - 14, y0 + k * 0.8], [cx, y0 + k], [cx + 14, y0 + k * 0.8], [cx + 25, y0]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      return;
    }
    const rx = 22, ry = 24 * (Z.auge === 'weit' ? 1.15 : 1), ps = [], oL = Z.auge === 'weit' ? off : Math.min(off, 0.93);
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
  function hut() {                                                                                      // hoher schwarzer Zylinder, Schutzbrille auf dem Hutband
    const N = ([u, v, e]) => { const q = dreh([u, (v - 176) * (v > 240 ? 0.76 : 1)], Z.hutWinkel); return H([q[0], q[1] + 176 + Z.hutHoch, e]); }, n = (q) => q.map(N);
    T.flaeche([kurve(n([[-154, 198, 1], [-84, 178], [0, 172], [84, 178], [154, 198, 1], [112, 212], [0, 220], [-112, 212]]))], { farbe: F.hutU, kontur: 6 });   // Unterseite der Krempe
    const kr = T.form([kurve(n([[-166, 204, 1], [-100, 190], [0, 184], [100, 190], [166, 204, 1], [140, 224], [0, 234], [-140, 224]]))], C.hut, { d: 9, kontur: 5, schraff: false });
    T.linie(n([[-154, 208], [-96, 196], [-40, 192]]), 4, F.hutH, { ref: kr });
    const c = T.form([kurve(n([[-100, 204, 1], [-104, 280], [-100, 440], [-98, 506, 1], [-50, 516], [0, 518], [50, 516], [98, 506, 1], [100, 440], [104, 280], [100, 204, 1], [50, 192], [0, 188], [-50, 192]]))], C.hut, { d: 20 });
    T.falte(c, n([[-78, 500], [-86, 400], [-84, 300]]), 12, C.hut); T.linie(n([[-86, 496], [-90, 400], [-88, 290]]), 7, F.hutH, { ref: c });
    T.clip(c, kurve(n([[-98, 506, 1], [-50, 516], [0, 518], [50, 516], [98, 506, 1], [50, 494], [0, 491], [-50, 494]])), 0x2c2c3a);                                // Oberseite der Krone
    const bd = T.form([kurve(n([[-104, 214, 1], [-52, 204], [0, 201], [52, 204], [104, 214, 1], [105, 262, 1], [52, 252], [0, 249], [-52, 252], [-105, 262, 1]]))], C.band, { d: 8, kontur: 4.6, schraff: false });   // Hutband
    for (const u of [-1, 1]) T.linie(n([[u * 96, 232], [u * 104, 252]]), 3, F.bandS, { ref: bd });
    for (const u of [-1, 1]) {                                                                                                                              // Schutzbrille auf dem Band
      const p = N([u * 50, 260]), rim = T.form([ellipse(p[0], p[1], 39, 39)], C.brille, { d: 5, kontur: 4.6, schraff: false });
      T.clip(rim, ellipse(p[0], p[1], 28, 28), F.glas); T.clip(rim, ellipse(p[0] + 3, p[1] - 4, 21, 20), 0xf6d76a);
      T.linie([[p[0] - 14, p[1] + 12], [p[0] - 6, p[1] + 21]], 4, 0xffffff, { ref: rim }); T.linie([[p[0] - 23, p[1] + 3], [p[0] - 20, p[1] + 10]], 2.6, 0xffffff, { ref: rim });
    }
    T.linie([N([-8, 260]), N([8, 260])], 7, F.brille, { a: 1, e: 1 });
    T.linie(n([[-88, 262], [-104, 254]]), 6, F.brille, { a: 1, e: 1 }); T.linie(n([[88, 262], [104, 254]]), 6, F.brille, { a: 1, e: 1 });
  }

  // ---------- Fremder Arm in der Faust, Feuer ----------
  /** Ein fremder Arm (Haut), den die Faust am Handgelenk fest umschließt: hängt nach unten zur anderen Person (Haltung arm_festhalten) */
  function fremdArm(X) {
    if (Z.fremd !== X) return;
    const w = W['hand_' + X], d = [Math.sin(w.a), -Math.cos(w.a)], p = [w.p[0] + d[0] * 38, w.p[1] + d[1] * 38], dn = [0.28, -0.96];
    const a0 = [p[0] - dn[0] * 60, p[1] - dn[1] * 60], a1 = [p[0] + dn[0] * 300, p[1] + dn[1] * 300];
    const r = T.form([kapsel(a0, a1, 23, 27)], C.haut, { d: 7, kontur: 5, schraff: false });
    T.linie([[a0[0] - 14, a0[1] - 4], [a1[0] - 16, a1[1] + 20]], 5, F.hautH, { ref: r, a: 0.6, e: 0.3 });
    T.form([ellipse(a0[0], a0[1], 29, 30)], C.haut, { d: 7, kontur: 5, schraff: false });                                              // Ellbogen
    T.linie([[a0[0] - 6, a0[1] + 10], [a0[0] + 4, a0[1] + 22]], 3, F.hautL, { a: 1, e: 1 });
    const hp = [a1[0] + dn[0] * 18, a1[1] + dn[1] * 18];                                                                                 // hängende Hand
    T.form([ellipse(hp[0], hp[1], 24, 28, 0.28)], C.haut, { d: 6, kontur: 5, schraff: false });
    for (const [u, l] of [[-15, 54], [-5, 62], [6, 60], [16, 50]]) T.form([kapsel([hp[0] + u, hp[1] - 10], [hp[0] + u + 4, hp[1] - l], 7.6, 6.4)], C.haut, { d: 4, kontur: 4, schraff: false });
  }
  /** Feuer an der Faust (Z.feuer 0..1, Z.feuerHand, Z.flammenT = Zeit) */
  function feuer() {
    const X = Z.feuerHand, w = W['hand_' + X], d = [Math.sin(w.a), -Math.cos(w.a)];
    flamme(T, [w.p[0] + d[0] * 56, w.p[1] + d[1] * 56 + 20], 1.15 * Z.feuer, Z.flammenT, X === 'L' ? 0.25 : -0.25);
    flamme(T, [w.p[0] + d[0] * 40 + 40, w.p[1] + d[1] * 40 - 10], 0.7 * Z.feuer, Z.flammenT + 1.2, 0.3);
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
    T.clip(mk, ellipse(a[0], a[1], 54, 54), F.mantel);
  }
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    mantelHinten();
    for (const X of lage('ganz_hinten')) arm(X);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);                                  // größere Zahl = weiter vorn
    koerper(); weste(); hosenVorn(); jabot();
    mantelVorn();
    for (const X of lage('hinter')) arm(X);
    kopfVorn();
    for (const X of lage('vor')) { fremdArm(X); armVorn(X); }
    if (Z.feuer > 0) feuer();
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'sabo_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE, skala: SK, kopfBreite: 650, fussHoehe: () => MASSE.knoechel,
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
/** Haltungen: Sabo ist ruhig, aufrecht und warm; der lange Mantel hängt offen. */
export const POSEN = {
  stehen(fig, Z, K) {                                                   // aufrecht, Gewicht leicht auf dem linken Bein, Hände locker am Mantel
    K.becken.position.set(4, 798, 0); K.becken.rotation.z = 0.02; K.brust.rotation.z = -0.02; K.kopf.rotation.z = -0.03;
    fig.stelle('L', [84, 70]).stelle('R', [-86, 70]).greife('L', [196, 760], 0.1).greife('R', [-196, 760], -0.1);
  },
  arm_festhalten(fig, Z, K) {                                           // hält mit der rechten Faust (Bild links) jemanden am Handgelenk fest, beugt sich leicht vor, die andere Hand am Hut
    K.becken.position.set(-10, 786, 0); K.becken.rotation.z = -0.04; K.bauch.rotation.z = 0.04; K.brust.rotation.z = 0.08; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.08;
    fig.stelle('R', [-120, 70]).stelle('L', [150, 70]); Z.bein = { L: 0, R: 1 };
    fig.greife('R', [-330, 860], -0.45, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.fremd = 'R';
    fig.greife('L', [200, 780], 0.1);
  },
  umarmen(fig, Z, K) {                                                  // nimmt jemanden in die Arme: beide Arme nach vorn um die Schultern, Kopf geneigt
    K.becken.position.set(0, 796, 0); K.brust.rotation.z = 0.03; K.hals.rotation.z = 0.06; K.kopf.rotation.z = 0.1;
    fig.stelle('L', [96, 70]).stelle('R', [-96, 70]);
    fig.greife('L', [80, 990], 1.75); fig.greife('R', [-80, 990], -1.75); sanft(K, 'L'); sanft(K, 'R');
    Z.hand = { L: 'offen', R: 'offen' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  feuerfaust(fig, Z, K) {                                               // Ausfallschritt, die brennende Faust vorgestreckt
    K.becken.position.set(8, 750, 0); K.becken.rotation.z = -0.05; K.bauch.rotation.z = -0.04; K.brust.rotation.z = -0.06; K.hals.rotation.z = 0.04; K.kopf.rotation.z = 0.05;
    fig.stelle('R', [-210, 70]).stelle('L', [150, 70]); Z.bein = { L: 0, R: 1 };
    fig.greife('R', [-330, 1180], -0.2, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.feuer = 1; Z.feuerHand = 'R';
    fig.greife('L', [170, 880], 0.7); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
  },
};
