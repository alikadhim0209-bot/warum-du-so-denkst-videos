// figur_ruffykindberg_plus.js – Ruffy als Kind am Berg (7–14 Jahre, Dadans Berg, One Piece Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026).
// Grundlage: figur_ruffykind_plus.js (nicht geändert): gleiches Kinder-Skelett (ca. 1,15 m), gleiche Gesichtszüge (Kreis-Augen, Pausbacken, breites Grinsen, Narbe unter dem linken Auge).
// Export: erstelleRuffyKindBerg(stil, { x, y, massstab, narbe = true, hut = true, gefesselt = false }).
// Kleidung (Sätze 32–44): ärmelloses Trägerhemd (hellgrau-weiß, mit Dreckflecken und kleinem Riss), kurze blaue Hose, Sandalen, Strohhut (zu groß). Kein T-Shirt, kein Anker-Aufdruck.
// Blessuren: Pflaster auf der rechten Wange (Bild links) und am linken Knie, Schrammen an Armen und Schienbein, Dreck im Gesicht. KEIN Blut, keine Wunden im Detail.
// gefesselt:true = Handgelenke mit Seil zusammengebunden (Seil dazwischen) und zwei Seilwindungen um Oberkörper und Oberarme (Satz 38: von den Piraten gefesselt).
//   Pose gefesselt: Hände vor dem Bauch zusammengebunden, Kopf gesenkt, trotziger Blick (Gesicht trotzig). Pose tapfer: steht gerade, Fäuste, zusammengebissene Zähne (Gesicht wut oder ernst).
// Posen: stehen, tapfer, gefesselt, trotzig, jubeln, huthalten. Gesichter: grinsen (Standard), lachen, neutral, ernst, wut, schrei, traurig, schreck, weinen, trotzig.
// Schalter: fig.zeige('hut'|'narbe'|'gefesselt', an). Farben wie Ruffy Kind: Haut f3c69c · Haar 17161d · Hemd eeeadc · Hose 3f76c6 · Sandalen 9a6534 · Hut f2cd5e · Seil b58a4c.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const F = {
  haut: 0xf3c69c, hautS: 0xcf8e63, hautL: 0x8a4a2c, hautH: 0xfde2c4, wange: 0xf2ac91,
  shirt: 0xf7f5ee, shirtS: 0xb4bccf, shirtL: 0x77819c, druck: 0x2b5fb8,
  hose: 0x3f76c6, hoseS: 0x264a8c, hoseL: 0x18315f, hoseH: 0x79a6e6,
  hut: 0xf2cd5e, hutS: 0xc48d2e, hutU: 0x8f6220, hutL: 0xa8742a, hutH: 0xfbe9a6, band: 0xc9222b, bandS: 0x861420,
  haar: 0x17161d, haarH: 0x565b78, sand: 0x9a6534, sandS: 0x5f3a1c, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, nagel: 0xfbdcc4,
  tank: 0xeeeadc, tankS: 0xb2b6c4, tankL: 0x7a7f94, schramme: 0xb9604a, dreck: 0x6a523a, seil: 0xb58a4c, seilS: 0x7a5a2a, seilL: 0x4a3414, seilH: 0xe0c284,
  pflaster: 0xf1e3c6, pflasterL: 0xb79a6c, traene: 0xbfe4fb,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xe2aa80, l: F.hautL, g: F.hautH }, shirt: { h: F.shirt, s: F.shirtS, r: 0xd6dbe6, l: F.shirtL, g: 0xffffff },
  hose: { h: F.hose, s: F.hoseS, r: 0x3565b0, l: F.hoseL, g: F.hoseH },
  hut: { h: F.hut, s: F.hutS, r: 0xdcae45, l: 0x6a4412, g: F.hutH }, band: { h: F.band, s: F.bandS, r: 0xa81b25, l: 0x560b12, g: 0xf0726a },
  tank: { h: F.tank, s: F.tankS, r: 0xd2d4df, l: F.tankL, g: 0xffffff }, seil: { h: F.seil, s: F.seilS, r: 0x9a7438, l: F.seilL, g: F.seilH },
  haar: { h: F.haar, s: 0x0b0a0f, r: 0x3a3d58, l: F.haarH, g: F.haarH }, sand: { h: F.sand, s: F.sandS, r: 0x80522a, l: 0x3a220f, g: 0xc08a55 },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
/** Maße des Kinder-Skeletts (Pixel): Knochenlängen und Bodenhöhe des Knöchels */
export const MASSE = { oberarm: 142, unterarm: 132, oberschenkel: 160, unterschenkel: 160, knoechel: 52, scheitel: 980 };
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Handformen (wie Ruffy, kleiner gezeichnet): Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x
const HAND = {
  locker: { fl: [[-19, -8], [-27, 22], [-28, 50], [-12, 62], [14, 62], [27, 46], [25, 14], [18, -8]],
    f: [[[19, 52], [22, 74], [18, 88], [11, 98]], [[6, 57], [7, 81], [3, 96], [-4, 106]], [[-7, 56], [-8, 78], [-12, 92], [-18, 101]], [[-20, 50], [-23, 67], [-26, 78], [-30, 85]]],
    d: [[20, 14], [38, 36], [38, 60]] },
  offen: { fl: [[-19, -8], [-29, 22], [-30, 50], [-12, 62], [14, 62], [29, 46], [26, 14], [18, -8]],
    f: [[[21, 52], [33, 78], [39, 94], [43, 106]], [[7, 58], [11, 87], [13, 104], [14, 117]], [[-8, 57], [-12, 83], [-15, 99], [-18, 111]], [[-22, 50], [-33, 70], [-39, 83], [-44, 93]]],
    d: [[20, 12], [48, 28], [64, 46]] },
  faust: { fl: [[-20, -8], [-31, 16], [-33, 40], [-26, 56], [0, 61], [25, 57], [32, 40], [29, 14], [19, -8]],
    f: [[[21, 44], [22, 58], [21, 64], [20, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-7, 47], [-8, 61], [-8, 67], [-8, 62]], [[-21, 42], [-23, 54], [-23, 60], [-22, 55]]],
    d: [[26, 12], [38, 30], [30, 50]] },
};
const FR = [9.8, 10.2, 9.7, 8.6], HG = 0.74, FS = 0.76;                 // Fingerradien, Handgröße, Fußgröße (Kind)

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links
const MUND = {
  grinsen: { o: [[-60, 64, 1], [-32, 51], [0, 47], [32, 51], [60, 64, 1]], u: [[47, 33], [24, 17], [0, 12], [-24, 17], [-47, 33]], zahn: 'ganz' },
  lachen: { o: [[-56, 62, 1], [-30, 55], [0, 53], [30, 55], [56, 62, 1]], u: [[48, 24], [26, -5], [0, -12], [-26, -5], [-48, 24]], zahn: 'oben', kiefer: 14 },
  zu: { linie: [[-30, 48], [-14, 43], [6, 42], [28, 47]] },
  ernst: { linie: [[-24, 42], [0, 44], [24, 41]] },
  schmoll: { linie: [[-24, 37], [-10, 45], [8, 46], [24, 38]], lippe: [[-10, 31], [0, 28], [10, 31]] },
  wut: { o: [[-40, 45, 1], [-20, 55], [0, 57], [20, 55], [40, 45, 1]], u: [[44, 24, 1], [20, 18], [0, 17], [-20, 18], [-44, 24, 1]], zahn: 'ganz' },
  schrei: { o: [[-36, 50], [-19, 59], [0, 61], [19, 59], [36, 50]], u: [[38, 15], [22, -11], [0, -17], [-22, -11], [-38, 15]], zahn: 'oben', kiefer: 17 },
  heul: { o: [[-38, 45, 1], [-21, 56], [0, 59], [21, 56], [38, 45, 1]], u: [[36, 18], [21, -4], [0, -10], [-21, -4], [-36, 18]], zahn: 'oben', kiefer: 12 },
  traurig: { o: [[-32, 30, 1], [-17, 45], [0, 49], [17, 45], [32, 30, 1]], u: [[19, 27], [0, 31], [-19, 27]], zahn: 'ganz' },
  schreck: { o: [[-19, 44], [0, 53], [19, 44]], u: [[22, 20], [0, 5], [-22, 20]], kiefer: 8 },
  klein: { o: [[-20, 46, 1], [0, 47], [20, 46, 1]], u: [[13, 34], [0, 30], [-13, 34]] },
};
const GES = {
  grinsen: { mund: 'grinsen', auge: 'kreis', zorn: 0, hoch: 0, pupille: 1 }, lachen: { mund: 'lachen', auge: 'bogen', zorn: 0, hoch: 0.7, pupille: 1 },
  neutral: { mund: 'zu', auge: 'kreis', zorn: 0, hoch: 0, pupille: 1 }, ernst: { mund: 'ernst', auge: 'kreis', zorn: 0.7, hoch: -0.3, pupille: 1 },
  wut: { mund: 'wut', auge: 'kreis', zorn: 1.2, hoch: -0.4, pupille: 0.85 }, schrei: { mund: 'schrei', auge: 'kreis', zorn: 1.2, hoch: -0.3, pupille: 0.75 },
  traurig: { mund: 'traurig', auge: 'kreis', zorn: -1, hoch: 0.3, pupille: 1.1, traenen: 0.34 }, schreck: { mund: 'schreck', auge: 'weit', zorn: -0.4, hoch: 1, pupille: 0.55 },
  weinen: { mund: 'heul', auge: 'kneif', zorn: -1.3, hoch: 0.5, pupille: 1, traenen: 1 },
  trotzig: { mund: 'schmoll', auge: 'kreis', zorn: 0.85, hoch: -0.35, pupille: 0.95, backen: 1 },
};

export function erstelleRuffyKindBerg(stil, { x = 540, y = 230, massstab = 1, narbe = true, hut = true, gefesselt = false, verband = false } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'ruffykindberg'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  const K = {}, ruhe = {}, M = MASSE;
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  // eigenes Kinder-Skelett: Rumpf kurz, Beine und Arme kurz, Kopf sitzt fast direkt auf den Schultern
  kn('becken', null, [0, 386]); kn('bauch', 'becken', [0, 470]); kn('brust', 'bauch', [0, 560]); kn('hals', 'brust', [0, 708]); kn('kopf', 'hals', [0, 734]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 80, 686]); kn('unterarm_' + X, 'oberarm_' + X, [s * 80, 686 - M.oberarm]); kn('hand_' + X, 'unterarm_' + X, [s * 80, 686 - M.oberarm - M.unterarm]);
    kn('oberschenkel_' + X, 'becken', [s * 40, 372]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 40, 372 - M.oberschenkel]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 40, M.knoechel]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, hutWinkel: 0.11, hutHoch: 0, braue: { hoch: 0, zorn: 0 }, mund: 'grinsen', auge: 'kreis',
    pupille: 1, traenen: 0, backen: 0, hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0, hut, narbe, verband, gefesselt, gefesseltStart: gefesselt, hutStart: hut,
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
    const t = Math.min(1, Math.max(0, (p[1] - 405) / 150)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  /** Koordinaten an einem Glied: t entlang (0..1), q quer (positiv = Außenseite der Körperhälfte s) */
  const entlang = (p, q, s) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w, p[1] + u[1] * l * t + u[0] * s * w, e];
  };

  // ---------- Bein und Fuß (kurz und rundlich, kleine Füße) ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const fuss = kurve([[-22, 8], [21, 8], [29, -14], [50, -28], [76, -36], [90, -44], [93, -56], [80, -62], [20, -62], [-26, -62], [-34, -50], [-29, -22]].map(fp));
    T.form([kurve([[-37, -56], [-20, -60], [30, -59], [95, -56], [100, -64], [93, -72, 1], [-32, -72, 1], [-39, -66]].map(fp))], C.sand, { d: 5, schraff: false, kontur: 5.5 });
    const bn = rohr([h, k, f.p], [[0, 43], [0.3, 38], [0.48, 32.5], [0.55, 31.5], [0.66, 35], [0.82, 28], [0.94, 21.5], [1, 22.5]], 28, 0.2), r = T.form([...bn.polys, fuss], C.haut, { d: 12 });
    for (const [u, v, a, b] of [[82, -48, 13, 11], [68, -44, 8.5, 8.5], [57, -40, 7.5, 7.5], [47, -36, 7, 7]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 2.8, F.hautL, { ref: r });
    T.clip(r, ellipse(...fp([87, -46]).slice(0, 2), 5.5, 4.5), F.nagel);
    for (const l of [[[60, -33], [44, -45], [18, -60]], [[62, -33], [34, -21], [2, -29], [-27, -52]]]) {   // Sandalenriemen
      T.linie(l.map(fp), 11.5, TINTE, { ref: r, a: 0.7, e: 0.8 }); T.linie(l.map(fp), 6.5, F.sand, { ref: r, a: 0.7, e: 0.8 });
    }
    const Q = entlang(k, f.p, s);
    T.linie([Q(0.02, -13), Q(0.07, -3), Q(0.04, 12)], 3, F.hautL, { ref: r });                         // weiches Knie, keine Muskellinien
    T.linie([Q(0.24, 22), Q(0.4, 26), Q(0.56, 19)], 2.6, F.hautL, { ref: r });                         // runde Wade
    T.linie([Q(0.96, 8), Q(1.0, 14), Q(1.04, 9)], 2.6, F.hautL, { ref: r });                           // Knöchel
    T.linie([Q(0.14, -22), Q(0.3, -24), Q(0.44, -19)], 6, F.hautH, { ref: r });                        // Glanz
    if (s > 0) { const p = T.flaeche([kurve([Q(-0.02, -24, 1), Q(0.15, -24, 1), Q(0.15, 24, 1), Q(-0.02, 24, 1)])], { farbe: F.pflaster, kontur: 3 }); T.clip(p, kurve([Q(0.03, -24, 1), Q(0.1, -24, 1), Q(0.1, 24, 1), Q(0.03, 24, 1)]), 0xfaf3e2); T.linie([Q(0.03, -24), Q(0.03, 24)], 1.8, F.pflasterL, { ref: p, a: 1, e: 1 }); T.linie([Q(0.1, -24), Q(0.1, 24)], 1.8, F.pflasterL, { ref: p, a: 1, e: 1 }); }
    else schrammen(r, Q, [[[0.3, -10], [0.4, -4], [0.5, 2]], [[0.34, 6], [0.44, 10]]]);
    dreckF(r, Q(0.7, 6), 10);
  }
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', Q = entlang(W['oberschenkel_' + X].p, W['unterschenkel_' + X].p, s), w = Z.wind * 5 * s, m = 0.64;
    const r = T.form([kurve([Q(-0.3, 46, 1), Q(0.05, 52), Q(0.34, 55), Q(m, 58 + w, 1), Q(m + 0.045, 6), Q(m, -47 + w, 1), Q(0.34, -45), Q(0.08, -42, 1), Q(-0.3, -36, 1)])], C.hose, { d: 15 });
    for (const [l, b] of [[[Q(0.06, -40), Q(0.16, -18), Q(0.18, 6)], 11], [[Q(0.2, -42), Q(0.3, -24), Q(0.32, -8)], 9], [[Q(0.36, 52), Q(0.42, 32), Q(0.4, 14)], 10], [[Q(0.5, -44), Q(0.55, -26), Q(0.53, -6)], 9]]) T.falte(r, l, b, C.hose);
    T.linie([Q(-0.1, 47), Q(0.3, 49), Q(m - 0.03, 51 + w)], 2.2, F.hoseL, { ref: r, a: 0.8, e: 0.8 });   // Seitennaht
    T.linie([Q(m - 0.055, 60 + w), Q(m - 0.02, 6), Q(m - 0.055, -48 + w)], 2.4, F.hoseL, { ref: r, a: 0.9, e: 0.9 });   // Saumnaht
    for (const q of [-34, -12, 12, 36]) T.linie([Q(m - 0.045, q), Q(m - 0.012, q + 1)], 2, F.hoseL, { ref: r });   // Stiche
    if (s < 0) T.linie([Q(0.1, 36), Q(0.26, 41), Q(0.42, 40)], 5.5, F.hoseH, { ref: r });
  }

  // ---------- Hand (klein, fünf echte Finger) ----------
  function hand(X, arm, armLinien) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X];
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 10 });
    armLinien(ref);
    const teil = (pl) => T.form(pl, C.haut, { kontur: 3.8, d: 4.2, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.05 * j), r * (0.96 - 0.05 * j), 8)));
      if (faust) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.2, F.hautL, { ref: fr });
      else {
        T.linie([[f[1][0] - 5, f[1][1] - 1], [f[1][0], f[1][1] + 1.5], [f[1][0] + 5, f[1][1] - 1]].map(P), 1.9, F.hautL, { ref: fr });
        T.clip(fr, el([f[3][0], f[3][1] + 1], 4.8, 5.6), F.nagel);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), F.haut);                                                // Fingeransatz in den Handrücken einbinden
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2, F.hautL);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.8 * g, 8), kapsel(d[1], d[2], 10.8 * g, 9.4 * g, 8)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), F.haut);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 1.9, F.hautL, { ref: dr });
    if (!faust) for (const u of [-13, 1, 14]) T.clip(ref, el([u, 47], 3.2, 2.6), F.hautS);            // Grübchen statt Knöchel (Kinderhand)
  }

  // ---------- Arm (kurz, weich, ohne Muskeln) und kurzer Ärmel ----------
  const armTeile = (X) => { const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p; return { s, a, e, h: W['hand_' + X].p, O: entlang(a, e, s), U: entlang(e, W['hand_' + X].p, s) }; };
  function arm(X) {
    const { a, e, h, O, U } = armTeile(X);
    hand(X, rohr([a, e, h], [[0, 23], [0.2, 27.5], [0.44, 25], [0.52, 24], [0.62, 26], [0.8, 21.5], [0.94, 17], [1, 17.5]], 28, 0.3).polys, (r) => {
      const l = (p, w, f = F.hautL) => T.linie(p, w, f, { ref: r });
      l([U(0.0, -11), U(0.04, 0), U(0.01, 11)], 2.8);                                                 // Ellbogenfalte
      l([U(0.9, 12), U(0.95, 2), U(0.92, -10)], 2.2);                                                 // Speckfalte am Handgelenk
      l([U(0.16, 19), U(0.36, 21), U(0.56, 15)], 5, F.hautH);
      schrammen(r, U, [[[0.3, -12], [0.38, -6], [0.46, 0]], [[0.34, 4], [0.42, 8]]]); schrammen(r, O, [[[0.52, 14], [0.62, 18], [0.7, 21]], [[0.58, -10], [0.68, -6]]]);
      dreckF(r, U(0.6, 4), 11);
    });
  }
  const aermelForm = (X) => { const { O } = armTeile(X); return kurve([O(-0.21, 0), O(-0.15, 23), O(0.1, 35), O(0.53, 38, 1), O(0.565, 2), O(0.53, -32, 1), O(0.1, -31), O(-0.15, -21)]); };
  function aermelLinien(X, r) {
    const { O, s } = armTeile(X);
    T.linie([O(0.475, 39), O(0.505, 2), O(0.475, -33)], 2.4, F.shirtL, { ref: r, a: 0.9, e: 0.9 });      // Saumnaht
    T.falte(r, [O(0.36, 37), O(0.4, 22), O(0.38, 10)], 7, C.shirt);                                     // nur eine kleine Falte außen, die Brust bleibt glatt
    if (s < 0) T.linie([O(0.08, 24), O(0.22, 29), O(0.36, 29)], 5, 0xffffff, { ref: r });
  }
  /** Schablone ohne Farbe: alles, was danach mit diesem ref gezeichnet wird, bleibt innerhalb der Form. */
  const maskenMat = new Map();
  function maske(poly) {
    const ref = (T.r++ % 250) + 1, m = T._poly(poly, 0xffffff, { ref, schreibt: true });
    if (!maskenMat.has(ref)) { const c = m.material.clone(); c.colorWrite = false; maskenMat.set(ref, c); }
    m.material = maskenMat.get(ref); return ref;
  }
  /** Arm vor dem Körper oder Kopf: Arm, eigener Ärmel, dann die Naht zum Leib ohne Kontur überdecken (nur innerhalb des Leibs):
   *  Ärmel ohne Strich an der Schulter. */
  function armVorn(X) {
    arm(X);
    const { O, a } = armTeile(X), r = T.form([aermelForm(X)], C.shirt, { d: 10 }); aermelLinien(X, r);
    const mk = maske(LEIB());
    T.clip(mk, ellipse(a[0], a[1], 43, 43), F.shirt);
    T.clip(mk, kurve([O(-0.22, 8), O(-0.16, -26), O(0.1, -46), O(0.6, -46, 1), O(0.6, -31.5, 1), O(0.43, -31.5, 1), O(0.43, -22, 1), O(0.1, -16), O(-0.05, 4)]), F.shirt);
  }

  // ---------- Rumpf: Hals, T-Shirt mit Aufdruck, kurze Hose ----------
  const BUND = [[-86, 452, 1], [0, 446], [86, 452, 1], [90, 410], [92, 374], [62, 340], [18, 321], [0, 318], [-18, 321], [-62, 340], [-92, 374], [-90, 410]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    const l = (q, w, f = F.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[1, 430], [3, 380], [0, 320]], 3.6, TINTE); l([[12, 420], [13, 388], [3, 356]], 2.2);           // Schrittnaht
    for (const s of [-1, 1]) { l(sp([[40, 424], [52, 398], [84, 388]], s), 3); l(sp([[12, 352], [34, 362], [52, 378]], s), 2.6); }
  }
  function hals() {
    const r = T.form([kurve(R([[-25, 760], [25, 760], [27, 716], [46, 700], [52, 680], [-52, 680], [-46, 700], [-27, 716]]))], C.haut, { d: 10 }), k = W.kopf;
    const ks = kurve([[-88, 50], [-70, 6], [-40, -26], [0, -38], [44, -30], [84, 4], [94, 60]]).map(([u, v]) => { const q = dreh([u * KG, v * KG], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 2]; });
    T.clip(r, ks, F.hautS); T.clip(r, ks.map(([u, v]) => [u + 2, v + 10]), 0x3a1a18, { muster: 2 }); T.clip(r, ks.map(([u, v]) => [u + 2, v + 20]), F.hautS);   // Kinnschatten
  }
  const LEIB = () => { const b = Z.atem * 3, h = [[36, 718, 1], [60, 714], [86, 707], [86, 650], [80 + b, 606], [84 + b, 530], [88, 476], [89, 431, 1], [46, 425], [0, 423]]; return kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse(), [-18, 700], [0, 695], [18, 700]])); };
  const BUCHSTABEN = {                                                 // Strichschrift, Feld 15 × 24
    A: [[[0, 0], [7.5, 24, 1], [15, 0]], [[3.6, 9], [11.4, 9]]], N: [[[0, 0], [0, 24, 1], [15, 0, 1], [15, 24]]], C: [[[15, 19], [10, 23.5], [4, 22], [0, 14], [1, 6], [6, 0.5], [11, 1], [15, 5]]],
    H: [[[0, 0], [0, 24]], [[15, 0], [15, 24]], [[0, 12], [15, 12]]], O: [[[7.5, 24], [1.5, 20], [0, 12], [1.5, 4], [7.5, 0], [13.5, 4], [15, 12], [13.5, 20], [7.5, 24]]],
    R: [[[0, 0], [0, 24, 1], [9, 24], [14, 20.5], [14, 15.5], [9, 12.5], [0, 12.5]], [[7, 12.5], [15, 0]]],
  };
  /** Haut des Oberkörpers samt Schultern (hinter Armen und Hemd) */
  function rumpfHaut() {
    const r = T.form([LEIB()], C.haut, { d: 14 }), l = (q, w, f = F.hautL) => T.linie(R(q), w, f, { ref: r });
    l([[-38, 704], [-20, 700], [-6, 704]], 2.6); l([[38, 704], [20, 700], [6, 704]], 2.6);                // Schlüsselbeine
    l([[-5, 470], [0, 466], [5, 470]], 2.4);                                                              // Nabel (liegt unter dem Hemd, nur Andeutung)
  }
  const TANKRAND = () => { const b = Z.atem * 3, h = [[30, 716, 1], [54, 717], [64, 700], [70, 664], [74, 634], [80 + b, 606], [84 + b, 530], [88, 476], [89, 431, 1], [46, 425], [0, 423]]; return kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse(), [-26, 696], [-14, 684], [0, 680], [14, 684], [26, 696]])); };
  const dreckF = (ref, p, a, b = a * 0.7, al = 0.3) => T.clip(ref, ellipse(p[0], p[1], a, b), F.dreck, { alpha: al });
  function shirt() {
    const r = T.form([TANKRAND()], C.tank, { d: 14 });
    const l = (q, w, f = F.tankL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o }), voll = { a: 1, e: 1 }, fa = (q, w) => T.falte(r, R(q), w, C.tank);
    l([[-30, 714], [-26, 696], [-14, 684], [0, 680], [14, 684], [26, 696], [30, 714]], 3.2, F.tankL, voll);                            // Ausschnittkante
    l([[30, 714], [54, 715], [62, 700]], 2.4, F.tankL, voll); l([[-30, 714], [-54, 715], [-62, 700]], 2.4, F.tankL, voll);                   // Träger
    for (const s of [-1, 1]) { l(sp([[62, 700], [68, 664], [72, 634], [80, 608]], s), 3, F.tankL, voll); fa(sp([[84, 560], [70, 540], [66, 506]], s), 9); fa(sp([[86, 480], [72, 466], [64, 446]], s), 8); }
    l([[-88, 441], [-44, 435], [0, 433], [44, 435], [88, 441]], 2.6, F.tankL, voll);                                                       // Saumnaht
    fa([[-26, 560], [-8, 548], [12, 552]], 8); fa([[10, 620], [26, 606], [38, 612]], 6);
    for (const [u, v, q] of [[-40, 520, 16], [30, 470, 13], [52, 600, 9], [-14, 620, 10], [-60, 450, 12]]) dreckF(r, rumpf([u, v]), q);        // Dreckflecken
    T.linie(R([[34, 566], [44, 560], [50, 548]]), 2.4, F.tankL, { ref: r, a: 1, e: 1 }); T.linie(R([[38, 570], [47, 568]]), 2, F.tankL, { ref: r });   // kleiner Riss mit Fäden
    l([[-70, 640], [-62, 620]], 5, 0xffffff, { a: 0.1, e: 0.9 });
  }
  /** Seil: zwei Windungen um Oberkörper und Oberarme (nur bei gefesselt) */
  function seilKoerper() {
    for (const y0 of [612, 566]) {
      const pts = [[-94, y0 + 6], [-46, y0 - 4], [0, y0 - 9], [46, y0 - 4], [94, y0 + 6]], q = R(pts);
      T.linie(q, 15, TINTE, { a: 1, e: 1 }); T.linie(q, 10.5, F.seil, { a: 1, e: 1 }); T.linie(q.map(([u, v]) => [u, v - 2.5]), 3, F.seilH, { a: 0.8, e: 0.8 });
      for (let t = -86; t < 90; t += 12) { const p = rumpf([t, y0 - 4 * Math.cos(t / 60) + 2]); T.linie([[p[0] - 2, p[1] - 6], [p[0] + 3, p[1] + 6]], 2, F.seilL, { a: 1, e: 1 }); }   // Zwirn-Strichel
    }
    const k = rumpf([-60, 592]);                                                                          // Knoten mit zwei Enden
    T.form([ellipse(k[0], k[1], 13, 11)], C.seil, { d: 4, kontur: 4, schraff: false });
    T.linie([[k[0] - 4, k[1] - 8], [k[0] - 16, k[1] - 34], [k[0] - 10, k[1] - 56]], 8, TINTE, { a: 1, e: 0.4 }); T.linie([[k[0] - 4, k[1] - 8], [k[0] - 16, k[1] - 34], [k[0] - 10, k[1] - 56]], 5, F.seil, { a: 1, e: 0.4 });
    T.linie([[k[0] + 3, k[1] - 9], [k[0] + 14, k[1] - 30], [k[0] + 22, k[1] - 46]], 8, TINTE, { a: 1, e: 0.4 }); T.linie([[k[0] + 3, k[1] - 9], [k[0] + 14, k[1] - 30], [k[0] + 22, k[1] - 46]], 5, F.seil, { a: 1, e: 0.4 });
  }
  /** Handgelenke: drei Seilwindungen je Hand und ein Seil dazwischen */
  function seilHaende() {
    const bd = (X) => { const e = W['unterarm_' + X].p, h = W['hand_' + X].p, l = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, d = [(h[0] - e[0]) / l, (h[1] - e[1]) / l], n = [-d[1], d[0]]; return { h, d, n }; };
    const pts = [];
    for (const X of ['L', 'R']) {
      const { h, d, n } = bd(X);
      for (const k of [-10, 0, 10]) { const c = [h[0] + d[0] * k - d[0] * 8, h[1] + d[1] * k - d[1] * 8], a = [c[0] - n[0] * 21, c[1] - n[1] * 21], b = [c[0] + n[0] * 21, c[1] + n[1] * 21 + 3]; T.linie([a, [(a[0] + b[0]) / 2 + d[0] * 2, (a[1] + b[1]) / 2 + d[1] * 2], b], 11, TINTE, { a: 1, e: 1 }); T.linie([a, [(a[0] + b[0]) / 2 + d[0] * 2, (a[1] + b[1]) / 2 + d[1] * 2], b], 7, F.seil, { a: 1, e: 1 }); }
      pts.push([h[0] - d[0] * 8, h[1] - d[1] * 8]);
    }
    const a = pts[0], b = pts[1], hg = 26;
    T.linie([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - hg], b], 9, TINTE, { a: 1, e: 1 }); T.linie([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - hg], b], 5.5, F.seil, { a: 1, e: 1 });
  }
  /** Pflaster auf der rechten Wange (Bild links), Schrammen und Dreck im Gesicht */
  function gesichtBlessuren(r, l) {
    const m = ([u, v, e]) => { const q = dreh([u, v], 0.35); return G([-60 + q[0], 64 + q[1], e]); };
    const p = T.flaeche([kurve([[-20, -8, 1], [20, -8, 1], [20, 8, 1], [-20, 8, 1]].map(m))], { farbe: F.pflaster, kontur: 3 });
    T.clip(p, kurve([[-7, -8, 1], [7, -8, 1], [7, 8, 1], [-7, 8, 1]].map(m)), 0xfaf3e2);
    for (const u of [-7, 7]) T.linie([[u, -8], [u, 8]].map(m), 1.8, F.pflasterL, { ref: p, a: 1, e: 1 });
    l([[40, 158], [54, 150], [66, 138]], 2.4, F.schramme, { a: 0.1, e: 0.9 }); l([[44, 164], [58, 158]], 2, F.schramme, { a: 0.1, e: 0.9 }); l([[-30, 172], [-16, 164], [-6, 158]], 2.2, F.schramme, { a: 0.1, e: 0.9 });
    for (const [u, v, a] of [[-20, 40, 12], [58, 36, 10], [14, 160, 13]]) { const q = G([u, v]); T.clip(r, ellipse(q[0], q[1], a, a * 0.65), F.dreck, { alpha: 0.28 }); }
  }
  const schrammen = (r, f, pts) => { for (const q of pts) { T.linie(q.map(([t, w]) => f(t, w)), 2.4, F.schramme, { ref: r, a: 0.1, e: 0.9 }); } };

  // ---------- Kopf (groß und rund, Pausbacken, kleines Kinn) ----------
  const KG = 1.06;                                                                                     // Kopfgröße: Kinn bis Scheitel 246 px = 1/4 der Körperhöhe
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar/Hut
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 106) ** 2)) * 86 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  function kopfHinten() {
    const l = [[[-62, 154], [-140, 140], 46, 0.16], [[-66, 126], [-146, 98], 44, 0.14], [[-64, 98], [-132, 52], 44, 0.12], [[-54, 72], [-104, 16], 42, 0.1], [[-34, 56], [-62, -2], 36, 0.08],
      [[62, 154], [142, 144], 46, -0.16], [[66, 126], [148, 104], 44, -0.14], [[64, 98], [136, 56], 44, -0.12], [[54, 72], [110, 20], 42, -0.1], [[34, 56], [66, 0], 36, -0.08]];
    const h = ([u, v]) => H([u - si * 30, v]);
    const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 126, 94, 100).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    for (const [a, b] of [[[-90, 136], [-120, 128]], [[-92, 108], [-122, 90]], [[-84, 78], [-106, 50]], [[92, 138], [118, 132]], [[94, 110], [118, 96]]]) T.linie([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4], b].map(h), 4.4, F.haarH, { ref: r });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                         // Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[82, 124], [98, 135], [110, 125], [108, 102], [96, 82], [84, 84]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[90, 122], [101, 122], [100, 104], [92, 96]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0), bk = Z.backen * 5;
    const um = [[0, -kf], [30, 3 - kf * 0.95], [60, 17 - kf * 0.6], [84 + bk, 46], [94 + bk, 90], [93, 140], [85, 190], [52, 224], [0, 232]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    if (Z.hut) T.clip(r, kurve([[-116, 166, 1], [-60, 156], [0, 151], [60, 156], [116, 166, 1], [116, 250, 1], [-116, 250, 1]].map(hutN)), F.hautS);   // Hutschatten
    for (const s of [-1, 1]) {                                                                         // Pausbacken: rosa Fläche, Lichtfleck, drei Wangenstriche
      const w = G([s * 67, 66]), g = G([s * 72, 74]);
      T.clip(r, ellipse(w[0], w[1], 19 + bk, 12.5 + bk * 0.6, W.kopf.a), F.wange); T.clip(r, ellipse(g[0] - 4, g[1] + 3, 5, 3.4), F.hautH);
      for (const i of [0, 1, 2]) l([[s * (60 + i * 7) - 2.5, 62 - i], [s * (60 + i * 7) + 2.5, 71 - i]], 2.2, 0xc9694c);
    }
    for (const s of [-1, 1]) auge(s);
    if (Z.verband) pflaster(); else if (Z.narbe) { l([[30, 73], [42, 69], [55, 73]], 3.6); l([[37, 77], [38, 65]], 3); l([[48, 77], [49, 65]], 3); }   // Narbe mit zwei Stichen unter dem linken Auge (Bild rechts)
    T.linie([[-3, 99], [-6, 90], [-2, 85], [5, 87]].map((p) => G(p, 8)), 4, TINTE, { ref: r, a: 0.1, e: 0.3 });   // kleine Stupsnase, linke Bildseite
    mundZeichnen(l); gesichtBlessuren(r, l);
    for (const s of [-1, 1]) traenen(s);
    haareVorn(); if (Z.hut) hutZeichnen();
  }
  function pflaster() {                                                                                // Pflaster schräg unter dem linken Auge
    const m = ([u, v, e]) => { const q = dreh([u, v], -0.22); return G([43 + q[0], 70 + q[1], e]); };
    const r = T.flaeche([kurve([[-21, -8, 1], [21, -8, 1], [21, 8, 1], [-21, 8, 1]].map(m))], { farbe: F.pflaster, kontur: 3 });
    T.clip(r, kurve([[-7, -8, 1], [7, -8, 1], [7, 8, 1], [-7, 8, 1]].map(m)), 0xfaf3e2);
    for (const u of [-7, 7]) T.linie([[u, -8], [u, 8]].map(m), 1.8, F.pflasterL, { ref: r, a: 1, e: 1 });
    for (const [u, v] of [[-15, 3], [-13, -3], [14, 3], [16, -3]]) T.clip(r, ellipse(...m([u, v]).slice(0, 2), 1.3, 1.3), F.pflasterL);
  }
  function auge(s) {
    const cx = s * 39, cy = 110, off = Math.max(0, Math.min(1.15, Z.lid)), { hoch, zorn } = Z.braue, by = 151 + hoch * 11, zn = zorn * 10, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 19, by - zn - 1], [cx - s * 1, by + 5 - zn * 0.3], [cx + s * 21, by - 2 + zn * 0.5]]), 7.5, F.haar, { a: 0.7, e: 0.1 });   // Braue
    if (Z.auge === 'bogen' || Z.auge === 'kneif' || off < 0.08) {                                     // lachend zu (Bogen hoch), zugekniffen beim Weinen oder Blinzeln (Bogen runter)
      const k = Z.auge === 'bogen' ? 16 : Z.auge === 'kneif' ? -13 : -9, y0 = Z.auge === 'bogen' ? cy - 6 : cy + (Z.auge === 'kneif' ? 4 : -8);
      T.linie(g([[cx - 27, y0], [cx - 15, y0 + k * 0.8], [cx, y0 + k], [cx + 15, y0 + k * 0.8], [cx + 27, y0]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      if (Z.auge === 'kneif') for (const d of [0, 1]) T.linie(g([[cx + s * (25 - d * 2), y0 + 2 + d * 7], [cx + s * (36 - d * 3), y0 + 7 + d * 9]]), 3, TINTE, { a: 0.6, e: 0.2 });   // Fältchen am Augenwinkel
      return;
    }
    const rx = 27, ry = 29 * (Z.auge === 'weit' ? 1.1 : 1), ps = [];
    for (let i = 0; i < 40; i++) {                                                                    // Kreis, oben vom Lid beschnitten; Wut zieht das Lid innen herunter
      const a = i / 40 * Math.PI * 2, u = cx + rx * Math.cos(a), innen = (cx - u) * s / rx;           // +1 = Nasenseite
      const lid = cy - ry + 2 * ry * Math.min(1, off) - (zorn > 0 ? zorn * (9 + 11 * innen) : 0) - (zorn < 0 ? -zorn * 9 * Math.max(0, -innen) : 0);
      ps.push([u, Math.min(cy + ry * Math.sin(a), Math.max(cy - ry + 3, off >= 1 && !zorn ? 1e4 : lid))]);
    }
    const r = T.flaeche([g(ps)], { farbe: 0xfffdf8, kontur: 3.6 });
    T.clip(r, kurve(g([[cx - 33, cy + 44, 1], [cx + 33, cy + 44, 1], [cx + 30, cy + 19], [cx, cy + 23], [cx - 30, cy + 19]])), 0xcfd3e4);   // Lidschatten im Weiß
    const px = cx + Z.blick[0] * 14, pr = 9.8 * Z.pupille, lidP = cy - ry + 2 * ry * Math.min(1, off) - (zorn > 0 ? zorn * (9 + 11 * Math.max(0, (cx - px) * s / rx)) : 0), py = Math.min(cy + Z.blick[1] * 14, lidP - pr * 0.45);   // die Pupille rutscht nie unter das Lid (sonst weiße Augen)
    T.clip(r, g(ellipse(px, py, pr, pr * 1.06)), TINTE); T.clip(r, g(ellipse(px - pr * 0.32, py + pr * 0.36, pr * 0.3, pr * 0.3)), 0xffffff);
    if (Z.traenen > 0) T.clip(r, kurve(g([[cx - 30, cy - 34, 1], [cx + 30, cy - 34, 1], [cx + 26, cy - 17], [cx, cy - 13], [cx - 26, cy - 17]])), F.traene);   // Tränen stehen im Auge
    T.linie(g(ps.filter((_, i) => i <= 20 && i % 4 === 0)), 7, TINTE, { a: 0.3, e: 0.3 });             // kräftiger Lidstrich
  }
  function traenen(s) {
    if (!(Z.traenen > 0)) return;
    const zu = Z.auge === 'kneif', cx = s * (zu ? 46 : 39), cy = 110, o = cy - (zu ? 8 : 24), n = o - 64 * Z.traenen, g = (q) => q.map((p) => G(p));
    const t = T.flaeche([kurve(g([[cx - 6, o], [cx + 6, o], [cx + 8, mixe(o, n, 0.65)], [cx + 5.5, n], [cx - 5.5, n], [cx - 8, mixe(o, n, 0.65)]]))], { farbe: F.traene, kontur: 3 });
    T.linie(g([[cx - 2.5, o - 6], [cx - 3.5, mixe(o, n, 0.85)]]), 3, 0xffffff, { ref: t });
    if (Z.traenen > 0.8) { const d = G([s * 80, cy - 26]); T.flaeche([ellipse(d[0], d[1], 5, 7.5)], { farbe: F.traene, kontur: 2.6 }); }   // Tropfen fliegt weg
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.grinsen; const m = Z.mundAuf, strich = !!M.linie;
    if (strich) { if (m < 0.06) { l(M.linie, 5); if (M.lippe) l(M.lippe, 3, F.hautL); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x) => (oy + uy) / 2 + (o[0][1] - oy) * (x / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 3, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.56, -0.29, 0, 0.29, 0.56, 0.8]) T.linie([G([t * b, oy + 20]), G([t * b * 0.94, uy - 6])], 2.2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });   // Milchzähne: etwas breiter als bei Ruffy
    } else {
      c([[-28, uy - 15], [0, uy + 13 + m * 6], [28, uy - 15], [0, uy - 28]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 10], [b * 0.55, oy - 12], [0, oy - 16], [-b * 0.55, oy - 12], [-b, o[0][1] - 10]], F.zahn);
    }
    if (Z.mund === 'grinsen' || Z.mund === 'lachen') for (const s of [-1, 1]) l([[s * 57, 73], [s * 66, 67], [s * 67, 57]], 4);   // Lachfalten
    if (Z.mund !== 'lachen' && Z.mund !== 'schrei' && Z.mund !== 'heul') l([[-8, 4 - m * 18], [2, 2.5 - m * 18], [10, 5 - m * 18]], 2.6, F.hautL);
  }
  function haareVorn() {                                                                               // Haube, Stirnsträhnen und Stacheln als eine Form: kein Strich am Haaransatz
    const v = [[[-88, 192], [-99, 100], 34, 0.08], [[-80, 198], [-76, 142], 26, -0.06], [[-95, 176], [-124, 112], 30, 0.12], [[88, 192], [101, 102], 34, -0.08], [[80, 198], [77, 144], 26, 0.06], [[95, 176], [126, 116], 30, -0.12],
      [[-55, 207], [-61, 158], 35, 0.1], [[-29, 209], [-36, 156], 35, 0.12], [[-2, 209], [-9, 143], 33, 0.12], [[24, 209], [26, 157], 35, -0.1], [[52, 207], [58, 159], 35, -0.1]];
    const oben = Z.hut ? [] : [[[-72, 224], [-110, 250], 46, 0.1], [[-46, 244], [-72, 282], 44, 0.08], [[-14, 254], [-24, 294], 42, 0.06], [[18, 254], [30, 289], 42, -0.06], [[50, 242], [84, 274], 44, -0.08], [[76, 222], [116, 242], 46, -0.1]];
    const haube = kurve([[-95, 152, 1], [-99, 192], [-85, 229], [-47, 255], [0, 262], [47, 255], [85, 229], [99, 192], [95, 152, 1], [82, 200], [42, 204], [0, 205], [-42, 204], [-82, 200]]).map(([q, z]) => H([q + si * 14, z]));
    const lage = ([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(([q, z]) => H([q + si * (Math.abs(b[0]) < 60 ? 40 : 10), z]));
    const hr = T.form([haube, ...v.map(lage), ...oben.map((o, i) => lage(o, i + 20))], C.haar, { kontur: 4.4, d: 6, schraff: false });
    const gl = (q, w) => T.linie(q.map(([a, b]) => H([a + si * 14, b])), w, F.haarH, { ref: hr });
    gl([[-90, 164], [-94, 116]], 4); gl([[90, 164], [95, 120]], 4); gl([[-30, 190], [-33, 170]], 4); gl([[27, 190], [26, 172]], 4);
    gl([[-78, 208], [-58, 236], [-26, 248]], 6); gl([[-64, 204], [-50, 222], [-34, 230]], 3.4);       // Glanzbogen
    if (!Z.hut) { gl([[-58, 250], [-66, 270]], 3.6); gl([[-12, 262], [-19, 282]], 3.6); gl([[26, 260], [29, 278]], 3.6); gl([[66, 246], [78, 262]], 3.6); }
  }
  /** Punkt des Strohhuts (Hut-Koordinaten wie bei Ruffy) → Figur. Der Hut ist dem Kind zu groß: HS > 1, sitzt tief (HT) und schief (hutWinkel). */
  const HS = 1.13, HT = 9;
  const hutN = ([u, v, e]) => { const q = dreh([u * HS, (v - 176) * HS], Z.hutWinkel); return H([q[0], q[1] + 176 + HT + Z.hutHoch, e]); };
  function hutZeichnen() {
    const N = hutN, n = (q) => q.map(N);
    const unten = [[-206, 194], [-150, 170], [-80, 152], [0, 146], [80, 152], [150, 170], [206, 194]], hS = { schraffFarbe: 0x6a4412 };
    T.flaeche([kurve(n([...unten.map(([u, v]) => [u * 0.985, v - 6]), [120, 206], [0, 212], [-120, 206]]))], { farbe: F.hutU, kontur: 6.5 });   // Unterseite der Krempe
    const r = T.form([kurve(n([...unten.map(([u, v]) => [u, v + 5]), [186, 212], [120, 226], [0, 233], [-120, 226], [-186, 212]]))], C.hut, { d: 10, kontur: 5, ...hS });
    const g = (t, k) => N([t * 200 * k, 190 - (1 - t * t) * 34 * k + (1 - k) * 8 + 4]);
    for (const k of [0.94, 0.86, 0.77, 0.68]) T.linie(Array.from({ length: 13 }, (_, i) => g(-1 + i / 6, k)), 2.4, F.hutL, { ref: r, a: 0.7, e: 0.7 });
    for (let i = -15; i <= 15; i++) for (const [a, b] of i % 2 ? [[1, 0.94], [0.86, 0.77]] : [[0.94, 0.86], [0.77, 0.68]]) T.linie([g(i / 15.5, a), g(i / 15.5, b)], 2.2, F.hutL, { ref: r });   // Geflecht
    T.linie(n([[-182, 198], [-130, 180], [-86, 170]]), 6, F.hutH, { ref: r });
    for (const [a, b] of [[[-198, 190], [-220, 184]], [[192, 186], [212, 176]], [[-120, 158], [-128, 146]], [[104, 156], [116, 145]], [[204, 198], [222, 202]]]) T.linie(n([a, b]), 5, TINTE, { a: 0.8, e: 0.1 });   // lose Halme
    const c = T.form([kurve(n([[-101, 184, 1], [-104, 226], [-95, 276], [-62, 314], [0, 328], [62, 314], [95, 276], [104, 226], [101, 184, 1], [54, 170], [0, 165], [-54, 170]]))], C.hut, { d: 20, ...hS });
    [[238, 104, 1], [256, 101, 0.9], [274, 95, 0.8], [291, 83, 0.6], [306, 65, 0.4]].forEach(([y0, b, k], j) => {
      const z = (t, d = 0, q = 1) => N([t * b * q + (d ? 3 : 0), y0 - (1 - t * t) * 13 * k + d]), m = Math.round(b / 9);
      T.linie(Array.from({ length: 9 }, (_, i) => z(-1 + i / 4)), 2.6, F.hutL, { ref: c, a: 0.7, e: 0.7 });
      for (let i = -m; i <= m; i++) { const t = (i + (j % 2) * 0.5) / m; if (Math.abs(t) < 1) T.linie([z(t, 2), z(t, 14, 0.97)], 2, F.hutL, { ref: c }); }
    });
    T.linie(n([[-86, 262], [-72, 292], [-42, 312]]), 9, F.hutH, { ref: c });
    const br = T.form([kurve(n([[-101, 184, 1], [-104, 224, 1], [-56, 212], [0, 207], [56, 212], [104, 224, 1], [101, 184, 1], [54, 170], [0, 165], [-54, 170]]))], C.band, { d: 14, kontur: 5 });
    T.linie(n([[-90, 206], [-50, 196], [-14, 193]]), 5, 0xf0726a, { ref: br }); T.linie(n([[60, 204], [76, 192], [80, 180]]), 3, F.bandS, { ref: br });
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }               // größere Zahl = weiter vorn
    hosenVorn(); hals(); rumpfHaut();
    for (const X of lage('hinter')) arm(X);
    shirt();
    kopfVorn();
    for (const X of lage('vor')) arm(X);
    if (Z.gefesselt) { seilKoerper(); seilHaende(); }
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'ruffykindberg_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: M,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n]; Object.assign(Z, { mund: g.mund, auge: g.auge, braue: { hoch: g.hoch, zorn: g.zorn }, pupille: g.pupille, traenen: g.traenen ?? 0, backen: g.backen ?? 0 }); return fig; },
    /** Schalter: zeige('hut', true), zeige('narbe', false), zeige('verband', true) */
    zeige(n, an = true) { Z[n] = !!an; return fig; },
    /** Hand X zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const [t1, t2] = ik(W['oberarm_' + X].p, ziel, M.oberarm, M.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    /** Fuß X (Knöchel) zum Punkt. */
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, M.oberschenkel, M.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    /** Punkt am Strohhut (Hut-Koordinaten) in Figur-Koordinaten, z. B. Krempe zum Festhalten */
    hutPunkt(p) { fk(); kopfLage(); return hutN(p).slice(0, 2); },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); POSEN[n](fig, Z, K); return fig; },
  };
  return fig;
}

const mixe = (a, b, t) => a + (b - a) * t;
function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 386, 0);
  Object.assign(Z, { gefesselt: Z.gefesseltStart, arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, hutWinkel: 0.11, hutHoch: 0, hut: Z.hutStart });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
const B = MASSE.knoechel;
export const POSEN = {
  stehen(fig) { fig.stelle('L', [50, B]).stelle('R', [-50, B]).greife('L', [131, 424], 0.1).greife('R', [-131, 424], -0.1); },
  jubeln(fig, Z, K) {                                                   // beide Fäuste hoch, Brust raus, leicht auf den Zehenspitzen der Freude
    K.bauch.rotation.z = 0.02; K.brust.rotation.z = -0.03; K.kopf.rotation.z = -0.05;
    fig.stelle('L', [62, B]).stelle('R', [-62, B]);
    fig.greife('L', [196, 898], 2.95, { knick: -1 }).greife('R', [-190, 912], -2.95, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R');
    Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  trotzig(fig, Z, K) {                                                  // Arme verschränkt, Gewicht auf einem Bein, Kopf leicht weggedreht
    K.becken.position.set(-6, 384, 0); K.becken.rotation.z = -0.03; K.brust.rotation.z = 0.04; K.hals.rotation.z = 0.03; K.kopf.rotation.z = 0.07;
    fig.stelle('R', [-52, B]).stelle('L', [66, B]);
    fig.greife('R', [44, 552], 1.6).greife('L', [-46, 594], -1.9); sanft(K, 'L'); sanft(K, 'R');
    Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  tapfer(fig, Z, K) {                                                   // steht gerade, Fäuste an den Seiten, Kinn vor (Gesicht wut/ernst)
    K.brust.rotation.z = 0.02; K.kopf.rotation.z = 0.04; fig.stelle('L', [62, B]).stelle('R', [-62, B]);
    fig.greife('L', [112, 440], 0.2, { knick: 1 }).greife('R', [-112, 440], -0.2, { knick: -1 }); Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  gefesselt(fig, Z, K) {                                                // gefesselt: Hände vor dem Bauch zusammengebunden, Kopf gesenkt (Gesicht trotzig)
    Z.gefesselt = true; K.brust.rotation.z = 0.05; K.kopf.rotation.z = 0.1; K.hals.rotation.z = 0.04; fig.stelle('L', [52, B]).stelle('R', [-52, B]);
    fig.greife('L', [26, 480], 1.1, { knick: 1 }).greife('R', [-26, 486], -1.1, { knick: -1 }); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'locker', R: 'locker' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  huthalten(fig, Z, K) {                                                // hält mit beiden Händen die Krempe des zu großen Huts fest
    K.brust.rotation.z = 0.02; K.kopf.rotation.z = 0.04; Z.hutWinkel = 0.05; Z.hutHoch = -3;
    fig.stelle('L', [54, B]).stelle('R', [-54, B]);
    const l = fig.hutPunkt([150, 150]), r = fig.hutPunkt([-150, 150]);
    fig.greife('L', l, -2.75, { knick: -1 }).greife('R', r, 2.75, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R');
    Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
};
