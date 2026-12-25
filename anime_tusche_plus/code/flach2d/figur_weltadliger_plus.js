// figur_weltadliger_plus.js – Weltadliger (Himmelsdrache, One Piece, Fan-Figur) und Okta (Hatchan, Krakenmensch) im „Stil 3 Tusche Plus“ (24.12.2026).
// Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter). Weltadliger ≈ 1,90 m (HOEHE_PX), Okta 2,20 m (HOEHE_PX_OKTA).
// ACHTUNG: Das Wiki war beim Bau nicht erreichbar (HTTP 402). Aussehen und Farben stammen aus dem Gedächtnis und sind NICHT belegt (Alis Auftragstext + bekanntes Design):
//  Weltadliger: weißer dicker Schutzanzug mit Goldknöpfen und Goldgürtel, große Glaskugel (Helm) mit Metallring am Hals, hochgegelte blonde Tolle, runde Rotznase mit Rotz, Pistole.
//  Okta (Hatchan): rosa Krakenmensch, sechs Arme, Sonnen-Tattoo auf der Stirn, Saugnapf-Flecken, dicke Lippen; Weste/Gürtel/Hose-Farben sind frei gewählt.
// Weltadliger: fig.zustand.kugel 0..1 (0 heil, ~0.3 Risse, 1 geplatzt, Splitter fliegen), .pistole 0/1, .muendung 0/1, .faust 0/1 (fremde Faust im Gesicht).
// Okta: Ganzkörper mit Zustand (augen, mundAuf, wunde); Posen POSEN_OKTA: stehen, am_boden. Schnittstelle: { wurzel, zustand, aktualisiere(), punkte(), pose(), gesicht(), gesichter }.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const HOEHE_PX = 1690 * 0.95 + 20, HOEHE_PX_OKTA = 1870;
const SK = 0.95;                                                         // Weltadliger: Shanks-Skelett (1,99 m) × 0,95 ≈ 1,89 m
export const F = {
  haut: 0xf3cdaa, hautS: 0xcf9470, hautL: 0x8e5a3c, hautH: 0xfde4cc, nagel: 0xfbdcc4,
  anzug: 0xf6f6f8, anzugS: 0xaab2c8, anzugL: 0x727a94, anzugR: 0xd4d8e6, gold: 0xe2b23c, goldS: 0xa8761c, gurt: 0xd8b04a,
  stiefel: 0xe6e0cf, stiefelS: 0xa29c88, stiefelL: 0x5e5a48, sohle: 0x6a5a40,
  ring: 0xc4cad8, ringS: 0x7c8498, ringL: 0x464d62, glas: 0xbfe8f6, glasR: 0xeafaff,
  haar: 0xc8a050, haarS: 0x8c6a2c, haarL: 0x5a4016, haarG: 0xf4dc90, braue: 0x8a6428,
  nase: 0xe8957e, naseS: 0xb6604e, rotz: 0xd4e8a4, rotzS: 0x9cb468, wange: 0xe87a72,
  metall: 0x8d94a4, metallS: 0x4c5262, holz: 0x8a5a30, holzS: 0x56361a, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5,
  // Okta
  okHaut: 0xf08aa6, okHautS: 0xc24e74, okHautL: 0x8a2a4e, okHautH: 0xffc4d4, okLippe: 0xe0527c, okTattoo: 0x2c3c82, okWeste: 0x2f6a7c, okWesteS: 0x1a3c4a, okGurt: 0xe0a83a, okHose: 0xd6cfae, okHoseS: 0x9a937a,
};
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xe2ab86, l: F.hautL, g: F.hautH }, anzug: { h: F.anzug, s: F.anzugS, r: 0xd0d4e4, l: F.anzugL, g: 0xffffff },
  gurt: { h: F.gurt, s: F.goldS, r: 0xc09a3c, l: 0x6e4a10, g: 0xfff0a0 }, stiefel: { h: F.stiefel, s: F.stiefelS, r: 0xc8c2ae, l: F.stiefelL, g: 0xffffff },
  ring: { h: F.ring, s: F.ringS, r: 0xa0a8bc, l: F.ringL, g: 0xffffff }, haar: { h: F.haar, s: F.haarS, r: 0xa8843c, l: F.haarL, g: F.haarG },
  nase: { h: F.nase, s: F.naseS, r: 0xd0806c, l: 0x7a3a2c, g: 0xffc8b8 }, metall: { h: F.metall, s: F.metallS, r: 0x727a8c, l: 0x2a2e3a, g: 0xdfe6f2 },
  holz: { h: F.holz, s: F.holzS, r: 0x70461e, l: 0x3a2210, g: 0xc9955a }, gold: { h: F.gold, s: F.goldS, r: 0xcf9c2c, l: 0x6e4a10, g: 0xfff0a0 },
  ok: { h: F.okHaut, s: F.okHautS, r: 0xd86a8c, l: F.okHautL, g: F.okHautH }, okLippe: { h: F.okLippe, s: 0xa02a54, r: 0xc03c68, l: 0x5a1230, g: 0xff9ab8 },
  okWeste: { h: F.okWeste, s: F.okWesteS, r: 0x25586a, l: 0x0e2430, g: 0x6aaec0 }, okGurt: { h: F.okGurt, s: 0xa8761c, r: 0xcf9c2c, l: 0x6e4a10, g: 0xfff0a0 },
  okHose: { h: F.okHose, s: F.okHoseS, r: 0xbab394, l: 0x6a634a, g: 0xf6f0d6 },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 };
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Handformen (wie Ruffy): Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x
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
const FR = [9.4, 9.8, 9.3, 8.1], HG = 1.3;                                // Fingerradien, Handgröße (kräftige Hände)

const MUND = {
  hohn: { o: [[-34, 50, 1], [-14, 49], [8, 52], [30, 60], [44, 70, 1]], u: [[34, 42], [14, 34], [-8, 32], [-30, 38]], zahn: 'oben', falten: 0 },
  laecheln: { o: [[-43, 58, 1], [-22, 50], [0, 48], [22, 50], [43, 58, 1]], u: [[33, 40], [17, 32], [0, 30], [-17, 32], [-33, 40]], zahn: 'ganz', falten: 0 },
  lachen: { o: [[-48, 60, 1], [-26, 54], [0, 52], [26, 54], [48, 60, 1]], u: [[42, 30], [24, 4], [0, -2], [-24, 4], [-42, 30]], zahn: 'oben', kiefer: 12, falten: 1 },
  zu: { linie: [[-27, 44], [-9, 41], [10, 41], [27, 45]] }, ernst: { linie: [[-25, 41], [0, 43], [25, 40]] },
  wut: { o: [[-38, 44, 1], [-19, 53], [0, 55], [19, 53], [38, 44, 1]], u: [[41, 25, 1], [19, 20], [0, 19], [-19, 20], [-41, 25, 1]], zahn: 'ganz' },
  traurig: { linie: [[-25, 37], [-9, 43], [9, 43], [25, 37]] },
  schreck: { o: [[-19, 46], [0, 55], [19, 46]], u: [[22, 24], [0, 9], [-22, 24]], kiefer: 8 },
  klein: { o: [[-21, 46, 1], [0, 47], [21, 46, 1]], u: [[14, 35], [0, 31], [-14, 35]] },
};
const GES = {
  standard: { mund: 'hohn', auge: 'normal', offen: 0.62, zorn: 0.2, hoch: 0.35 }, neutral: { mund: 'zu', auge: 'normal', offen: 0.7, zorn: 0, hoch: 0 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.66, zorn: 0.7, hoch: -0.3 }, wut: { mund: 'wut', auge: 'normal', offen: 0.8, zorn: 1.2, hoch: -0.45 },
  traurig: { mund: 'traurig', auge: 'normal', offen: 0.6, zorn: -1, hoch: 0.25 }, schreck: { mund: 'schreck', auge: 'normal', offen: 1.35, zorn: -0.4, hoch: 1 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 0.7, zorn: 0, hoch: 0.6 },
};

export function erstelleWeltadliger(stil, { x = 540, y = 230, massstab = 1 } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'weltadliger'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  kn('becken', null, [0, 905]); kn('bauch', 'becken', [0, 1005]); kn('brust', 'bauch', [0, 1140]); kn('hals', 'brust', [0, 1368]); kn('kopf', 'hals', [0, 1418]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 170, 1322]); kn('unterarm_' + X, 'oberarm_' + X, [s * 170, 1072]); kn('hand_' + X, 'unterarm_' + X, [s * 170, 840]);
    kn('oberschenkel_' + X, 'becken', [s * 60, 884]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 60, 478]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 60, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {
    lid: 1, augeOffen: 0.62, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.35, zorn: 0.2 }, mund: 'hohn', auge: 'normal',
    kugel: 0, pistole: 0, muendung: 0, faust: 0, hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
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
    const t = Math.min(1, Math.max(0, (p[1] - 940) / 220)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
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
  const wx = (t) => Z.wind * 40 * t * t, wy = (t) => Z.windY * 30 * t * t;


  // ---------- Bein: dicke weiße Hose, Stulpe, Stiefel ----------
  const FS = 1.14;
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const stiefel = T.form([kurve([[-36, 52, 1], [34, 52, 1], [40, 14], [58, -22], [94, -38], [112, -54], [104, -68, 1], [-34, -68, 1], [-42, -40]].map(fp))], C.stiefel, { d: 14, kontur: 6 });
    T.clip(stiefel, kurve([[-44, -52], [-44, -70], [112, -70], [112, -56]].map(fp)), F.sohle);                              // Sohle
    T.linie([[-40, -52], [60, -50], [106, -52]].map(fp), 2.6, F.stiefelL, { ref: stiefel, a: 0.8, e: 0.8 });
    T.linie([[36, 16], [52, -10], [84, -30]].map(fp), 3, F.stiefelL, { ref: stiefel, a: 0.6, e: 0.6 });                      // Schnürnaht
    const Q = entlang(h, k, s, 1.0), Q2 = entlang(k, f.p, s, 1.0);
    const bn = rohr([h, k, f.p], [[0, 96], [0.3, 84], [0.5, 70], [0.56, 66], [0.7, 62], [0.9, 54], [1, 52]], 28, 0.2);
    const r = T.form(bn.polys, C.anzug, { d: 20 });
    for (const [l, b] of [[[bn.an(0.14, s * 0.9), bn.an(0.2, s * 0.3), bn.an(0.28, s * 0.1)], 15], [[bn.an(0.4, -s * 0.9), bn.an(0.45, -s * 0.3)], 13], [[bn.an(0.58, s * 0.9), bn.an(0.62, s * 0.3), bn.an(0.7, s * 0.05)], 12], [[bn.an(0.76, -s * 0.8), bn.an(0.8, -s * 0.2)], 10]]) T.falte(r, l, b, C.anzug);
    T.linie([bn.an(0.04, s * 0.2), bn.an(0.5, s * 0.1), bn.an(0.92, s * 0.15)], 2.6, F.anzugL, { ref: r, a: 0.6, e: 0.6 });   // Seitennaht
    const sw = Q2(0.84, -62), se = Q2(0.84, 62), sf = Q2(1.04, 50), sg = Q2(1.04, -50);                                        // Stulpe
    const st = T.form([kurve([sw, se, sf, sg])], C.anzug, { d: 7, kontur: 5.5, schraff: false });
    T.linie([Q2(0.9, -52), Q2(0.9, 0), Q2(0.9, 52)], 2.4, F.anzugL, { ref: st, a: 0.8, e: 0.8 });
  }
  // ---------- Arm: Hand in Handschuh-losem Fleisch, dicker Puffärmel mit Bund ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s);
    const hs = [e[0] + (h[0] - e[0]) * 0.86, e[1] + (h[1] - e[1]) * 0.86];
    hand(X, [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 24, 23)]);
    const b = rohr([a, e, hs], [[0, 80], [0.15, 78], [0.35, 70], [0.5, 62], [0.58, 62], [0.75, 60], [0.92, 52], [1, 50]], 28, 0.3), r = T.form(b.polys, C.anzug, { d: 20 });
    const q = (v) => v * s;
    for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 15], [[b.an(0.62, q(-0.95)), b.an(0.58, q(-0.4)), b.an(0.62, q(0.15))], 13],
      [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 12], [[b.an(0.36, q(-0.9)), b.an(0.4, q(-0.4))], 10], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 10]]) T.falte(r, l, w, C.anzug);
    const bd = T.form([kurve([U(0.8, -56, 1), U(0.8, 56, 1), U(0.89, 52, 1), U(0.89, -52, 1)])], C.anzug, { d: 9, kontur: 5.5, schraff: false });   // Bündchen
    T.linie([U(0.815, -50), U(0.82, 0), U(0.815, 50)], 2.4, F.anzugL, { ref: bd, a: 0.8, e: 0.8 });
    const kp = U(0.84, 30); T.flaeche([ellipse(kp[0], kp[1], 6, 6)], { farbe: F.gold, kontur: 2.4 });
  }
  function achsel(s) {
    const r = T.flaeche([kurve(R([[s * 120, 1370], [s * 190, 1352], [s * 214, 1262], [s * 176, 1226], [s * 128, 1262]]))], { farbe: F.anzug, kontur: 0 });
    T.falte(r, R([[s * 190, 1290], [s * 164, 1262], [s * 140, 1232]]), 10, C.anzug);
  }

  // ---------- Rumpf: dicker Schutzanzug ----------
  const TOR = [[-70, 1398, 1], [70, 1398, 1], [170, 1372], [238, 1312], [272, 1200], [296, 1080], [290, 990], [248, 912], [150, 874], [0, 862], [-150, 874], [-248, 912], [-290, 990], [-296, 1080], [-272, 1200], [-238, 1312], [-170, 1372]];
  function koerper() {
    const r = T.form([kurve(R(TOR))], C.anzug, { d: 24 });
    const fa = (q, w) => T.falte(r, R(q), w, C.anzug);
    fa([[-250, 1240], [-196, 1200], [-150, 1150]], 16); fa([[250, 1160], [200, 1120], [160, 1080]], 15); fa([[-236, 1010], [-180, 980], [-120, 984]], 14);
    fa([[200, 960], [140, 940], [90, 946]], 13); fa([[-90, 1210], [-60, 1170], [-70, 1120]], 10); fa([[84, 1250], [66, 1214], [74, 1170]], 10);
    T.linie(R([[0, 1396], [1, 1200], [0, 960]]), 3.6, F.anzugL, { ref: r, a: 0.9, e: 0.9 });                                       // Reißverschluss
    for (const v of [1300, 1230, 1160, 1090]) T.flaeche([ellipse(rumpf([0, v])[0] + 22, rumpf([0, v])[1], 7, 7)], { farbe: F.gold, kontur: 2.6 });   // Goldknöpfe
    T.linie(R([[-150, 1330], [-130, 1250], [-120, 1140]]), 2.4, F.anzugL, { ref: r, a: 0.5, e: 0.5 }); T.linie(R([[150, 1330], [130, 1250], [120, 1140]]), 2.4, F.anzugL, { ref: r, a: 0.5, e: 0.5 });
    T.linie(R([[-262, 1180], [-226, 1250], [-190, 1320]]), 5, F.anzugR, { ref: r, a: 0.2, e: 0.2 });                                // Rücklicht
    const g = T.form([kurve(R([[-276, 968, 1], [0, 950], [276, 968, 1], [278, 906, 1], [0, 888], [-278, 906, 1]]))], C.gurt, { d: 12 });                   // Goldgürtel
    const m = rumpf([0, 928]); T.form([kapsel([m[0] - 40, m[1]], [m[0] + 40, m[1]], 34, 34)], C.gold, { d: 8, kontur: 5, schraff: false });
    T.flaeche([ellipse(m[0], m[1], 14, 14)], { farbe: 0xfff0a0, kontur: 2.4 });
    T.falte(g, R([[-170, 958], [-168, 920]]), 6, C.gurt); T.falte(g, R([[180, 958], [178, 920]]), 6, C.gurt);
  }
  function halsHaut() { T.form([kurve(R([[-50, 1440], [50, 1440], [64, 1372], [-64, 1372]]))], C.haut, { d: 8, schraff: false }); }
  function ringKragen() {
    const r = T.form([kurve(R([[-150, 1396, 1], [-60, 1404], [0, 1406], [60, 1404], [150, 1396, 1], [176, 1350, 1], [90, 1314], [0, 1306], [-90, 1314], [-176, 1350, 1]]))], C.ring, { d: 14, kontur: 6 });
    T.linie(R([[-160, 1392], [-60, 1398], [0, 1400], [60, 1398], [160, 1392]]), 5, F.glasR, { ref: r, a: 0.3, e: 0.3 });
    T.linie(R([[-168, 1350], [-90, 1326], [0, 1320], [90, 1326], [168, 1350]]), 3, F.ringL, { ref: r, a: 0.6, e: 0.6 });
    for (const u of [-132, -76, 76, 132]) { const p = rumpf([u, 1360]); T.flaeche([ellipse(p[0], p[1], 7, 7)], { farbe: F.gold, kontur: 2.4 }); }
  }

  // ---------- Kopf (in der Glaskugel) ----------
  const KG = 1.06;
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  function kopfHinten() {
    const h = ([u, v]) => H([u - si * 30, v]);
    T.form([ellipse(0, 150, 96, 104).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                         // kleine Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[84, 124], [96, 132], [104, 120], [100, 98], [90, 88], [84, 92]]))], C.haut, { d: 6, schraff: false, kontur: 5.5 });
      T.linie(o([[88, 120], [97, 118], [95, 102]]), 2.6, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    // eigene Kopfform: rund und feist, volle Wangen, kleines Doppelkinn
    const um = [[0, -10 - kf], [26, -8 - kf * 0.95], [56, 6 - kf * 0.7], [80, 34 - kf * 0.3], [92, 72], [97, 114], [94, 152], [84, 196], [52, 228], [0, 236]];
    const r = T.form([kurve([...um, ...um.slice(1, -1).map(([u, v]) => [-u, v]).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-100, 164, 1], [-56, 182], [0, 176], [56, 184], [100, 168, 1], [100, 250, 1], [-100, 250, 1]].map(H)), F.hautS);   // Haarschatten
    for (const s of [-1, 1]) {                                                                         // rote Pausbacken
      const c = G([s * 60, 70], 4); T.clip(r, ellipse(c[0], c[1], 26, 20).map((p) => p), F.wange, { alpha: 0.3 });
    }
    l([[-12, 22 - Z.mundAuf * 16], [0, 18 - Z.mundAuf * 16], [14, 24 - Z.mundAuf * 16]], 3.2, F.hautL, { a: 0.4, e: 0.4 });          // Doppelkinn-Falte
    for (const s of [-1, 1]) auge(s);
    nase(r);
    mundZeichnen(l);
    haarVorn();
  }
  /** Runde Knollennase mit zwei laufenden Rotzfahnen */
  function nase(r) {
    const c = [0, 78], n = ellipse(c[0], c[1], 27, 23).map((p) => G(p, 12));
    T.form([kurve(n)], C.nase, { d: 7, kontur: 4.8, schraff: false });
    T.linie([[-12, 88], [-6, 94], [4, 94]].map((p) => G(p, 12)), 5, 0xffc8b8, { a: 0.1, e: 0.1, alpha: 0.9 });                         // Glanz
    for (const s of [-1, 1]) {
      const p = G([s * 11, 66], 12); T.clip(0, ellipse(p[0], p[1], 5, 4).map((q) => q), 0x4a1a14);                                   // Nasenlöcher
      const dr = (s > 0 ? 40 : 28) + Z.mundAuf * 0, t = [[s * 11, 62], [s * 12, 52], [s * 10, 62 - dr], [s * 10, 66 - dr - 2]].map((q) => G(q, 12));
      T.linie(t.slice(0, 3), 10, TINTE, { a: 0.6, e: 1 }); T.linie(t.slice(0, 3), 6.4, F.rotz, { a: 0.6, e: 1 });
      const e = G([s * 10, 62 - dr - 4], 12); T.flaeche([ellipse(e[0], e[1], 8, 10)], { farbe: F.rotz, kontur: 3.4 });                   // Tropfen
      T.linie([[s * 9, 40], [s * 7, 34]].map((q) => G(q, 12)), 2.4, 0xffffff, { alpha: 0.8, a: 0.2, e: 0.2 });
    }
  }
  function haarVorn() {
    // hochgegelte Tolle: Wellenwulst nach vorn, glänzend
    const wulst = kurve([[-92, 176, 1], [-102, 214], [-86, 268], [-44, 318], [18, 340], [74, 330], [112, 296], [118, 250], [96, 214], [88, 176, 1], [62, 200], [24, 214], [-14, 212], [-52, 204], [-80, 194]].map((p) => H([p[0] + si * 14, p[1], p[2]])));
    const hr = T.form([wulst, ...[[[-90, 200], [-108, 148], 36, 0.12], [[90, 200], [108, 150], 36, -0.12]].map(([b, t, w, k]) => locke(b, t, w, k).map((p) => H([p[0] + si * 14, p[1]])))], C.haar, { kontur: 4.4, d: 9, schraff: false });
    const hl = (q, b, f, o = {}) => T.linie(q.map(([a, z]) => H([a + si * 14, z])), b, f, { ref: hr, ...o });
    for (const t of [0, 1, 2, 3]) hl([[-76 + t * 28, 214 + t * 6], [-70 + t * 30, 270 + t * 8], [-46 + t * 34, 316 - t * 3]], 3.6, F.haarL, { a: 0.6, e: 0.2 });   // Gelsträhnen
    hl([[-86, 260], [-50, 304], [4, 326], [56, 322]], 9, F.haarG, { a: 0.2, e: 0.3 });                                                    // Glanzbogen
    hl([[-96, 190], [-100, 166]], 5, F.haarG);
  }
  function auge(s) {
    const cx = s * 34, cy = 120, ek = 0.66, { hoch, zorn } = Z.braue, by = cy + 26 + hoch * 9, zn = zorn * 9, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 22, by - zn - 2], [cx - s * 4, by + 4 - zn * 0.3], [cx + s * 22, by - 2 + zn * 0.6]]), 6.4, F.braue, { a: 0.7, e: 0.15 });
    if (Z.auge === 'bogen') {
      T.linie(g([[cx - 22, cy - 2], [cx - 11, cy + 8], [cx, cy + 10], [cx + 11, cy + 8], [cx + 22, cy - 2]]), 6, TINTE, { a: 0.35, e: 0.35 }); return;
    }
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: [0x1c2a44, 0x3d6a9c, 0x9ec8e8], haut: C.haut, gr: ek });
  }

  // ---------- Hand ----------
  // ---------- Hand ----------
  function hand(X, arm) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X];
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 14 });
    const teil = (pl) => T.form(pl, C.haut, { kontur: 4.6, d: 5.5, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (faust) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.6, F.hautL, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.2, F.hautL, { ref: fr });
        T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.nagel);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), F.haut);                                                // Fingeransatz in den Handrücken einbinden
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, F.hautL);
      if (!faust && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, F.hautL);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), F.haut);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, F.hautL, { ref: dr });
  }

  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.laecheln; const m = Z.mundAuf, strich = !!M.linie, falten = M.falten;
    if (falten) for (const s of [-1, 1]) l([[s * 54, 68], [s * 61, 61], [s * 61, 50]], 4);              // Lachfalten
    l([[-10, 16 - m * 16], [1, 14 - m * 16], [11, 17 - m * 16]], 3, F.hautL);                           // Schatten unter der Lippe
    if (strich) { if (m < 0.06) { l(M.linie, 5); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.6, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.8]) T.linie([G([t * b, oy + 16]), G([t * b * 0.94, uy - 5])], 2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-26, uy - 14], [0, uy + 13 + m * 6], [26, uy - 14], [0, uy - 28]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 9], [b * 0.55, oy - 11], [0, oy - 14], [-b * 0.55, oy - 11], [-b, o[0][1] - 9]], F.zahn);
    }
  }

  // ---------- Glaskugel (Kopfhelm). kugel 0..1: heil → Risse → platzt, Splitter fliegen ----------
  function kugel() {
    const k = Z.kugel, w = W.kopf, c0 = P([0, 150]), R0 = 236 * KG, N = 12, bogen = (cx, cy, r, a0, a1, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const frei = Math.max(0, (k - 0.4) / 0.6);
    if (k < 0.4) T.clip(0, ellipse(c0[0], c0[1], R0, R0), F.glas, { alpha: 0.17 });
    for (let i = 0; i < N; i++) {
      const h = ((i * 37) % 11) / 11, a0 = i * 2 * Math.PI / N + 0.3, a1 = a0 + 2 * Math.PI / N, am = (a0 + a1) / 2, d = frei * (80 + 120 * h);
      if (k > 0.92 && i % 4 === 0) continue;
      const cx = c0[0] + Math.cos(am) * d, cy = c0[1] + Math.sin(am) * d - 40 * frei * frei * (1 + h);
      if (k >= 0.4) T.clip(0, [...bogen(cx, cy, R0, a0, a1), ...bogen(cx, cy, R0 * (0.5 + 0.2 * h), a1, a0)], F.glas, { alpha: 0.2 });
      T.linie(bogen(cx, cy, R0, a0, a1), 13, TINTE, { a: 0.95, e: 0.95, alpha: 0.9 }); T.linie(bogen(cx, cy, R0 - 1, a0, a1), 7, F.glasR, { a: 0.95, e: 0.95, alpha: 0.95 });
      if (k >= 0.4) T.linie([[cx + Math.cos(a0) * R0, cy + Math.sin(a0) * R0], [cx + Math.cos(am) * R0 * (0.5 + 0.2 * h), cy + Math.sin(am) * R0 * (0.5 + 0.2 * h)], [cx + Math.cos(a1) * R0, cy + Math.sin(a1) * R0]], 6, F.glasR, { a: 0.9, e: 0.9, alpha: 0.9 });
    }
    if (k < 0.4) { T.linie(bogen(c0[0], c0[1], R0 * 0.86, 1.95, 2.7), 10, 0xffffff, { alpha: 0.75, a: 0.2, e: 0.2 }); T.linie(bogen(c0[0], c0[1], R0 * 0.86, 3.0, 3.3, 3), 6, 0xffffff, { alpha: 0.7 }); }
    if (k > 0.04 && k < 0.78) {                                                                          // Risse vom Einschlagpunkt
      const imp = [c0[0] + R0 * 0.34, c0[1] - R0 * 0.1], n = Math.ceil(k * 9) + 2;
      for (let i = 0; i < n; i++) {
        const a = 0.3 + i * 2 * Math.PI / n + (i % 2) * 0.2, l = R0 * (0.5 + 0.55 * Math.min(1, k * 1.4 + (i % 3) * 0.12));
        const e = [imp[0] + Math.cos(a) * l, imp[1] + Math.sin(a) * l], m = [imp[0] + Math.cos(a + 0.12) * l * 0.5, imp[1] + Math.sin(a + 0.12) * l * 0.5], m2 = [imp[0] + Math.cos(a - 0.1) * l * 0.8, imp[1] + Math.sin(a - 0.1) * l * 0.8];
        T.linie([imp, m, m2, e], 5, TINTE, { a: 0.9, e: 0.2, alpha: 0.8 }); T.linie([imp, m, m2, e], 2.6, 0xffffff, { a: 0.9, e: 0.2, alpha: 0.95 });
      }
    }
  }
  /** Pistole: steht in der rechten Faust, Lauf nach vorn (Richtung der Finger). */
  function pistole() {
    const w = W.hand_R, g = HG * Z.handGr.R, PP = ([u, v, e]) => { const q = dreh([u * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const gr = T.form([kurve([[-10, 64], [44, 60], [58, 6], [16, 0], [-10, 16]].map(PP))], C.holz, { d: 8, kontur: 5, schraff: false });
    T.linie([[8, 50], [30, 46], [40, 14]].map(PP), 2.4, 0x3a2210, { ref: gr, a: 0.8, e: 0.8 });
    const lauf = T.form([kurve([[-38, 6, 1], [-38, 196, 1], [-24, 214], [-8, 196, 1], [0, 6, 1]].map(PP))], C.metall, { d: 8, kontur: 5.5, schraff: false });
    for (const v of [90, 150]) T.form([kurve([[-42, v - 7, 1], [-42, v + 7, 1], [4, v + 7, 1], [4, v - 7, 1]].map(PP))], C.gold, { d: 4, kontur: 4, schraff: false });
    T.linie([[-30, 30], [-30, 180]].map(PP), 3.4, F.glasR, { ref: lauf, a: 0.3, e: 0.3, alpha: 0.7 });
    T.form([kurve([[-44, 20, 1], [-44, 40, 1], [-34, 40, 1]].map(PP))], C.metall, { d: 3, kontur: 4, schraff: false });                // Hahn
    T.linie([[-14, 2], [-4, -18], [14, -10], [16, 8]].map(PP), 3, F.metallS, { a: 0.5, e: 0.5 });                                     // Abzugsbügel
    if (Z.muendung) {                                                                                    // Mündungsfeuer
      const o = PP([-20, 226]), sp = [];
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + w.a, r = i % 2 ? 40 : 96; sp.push([o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r]); }
      T.flaeche([sp], { farbe: 0xffb02e, kontur: 4 }); T.clip(0, ellipse(o[0], o[1], 28, 28), 0xfff6c4);
    }
  }
  /** Fremde Faust (von links) trifft das Gesicht. */
  function faust() {
    const f0 = P([-92, 112]), kn = (dx, dy) => [f0[0] + dx, f0[1] + dy];
    const unter = rohr([kn(-560, -10), kn(-300, -4), kn(-110, 0)], [[0, 44], [0.6, 46], [1, 52]], 24, 0.3);
    T.form(unter.polys, C.haut, { d: 14 });
    const r = T.form([kurve([kn(-110, 70, 1), kn(0, 74), kn(54, 54), kn(66, -4), kn(54, -62), kn(0, -80), kn(-110, -66, 1)])], C.haut, { d: 12 });
    for (const dy of [-46, -12, 22, 54]) { T.linie([kn(8, dy + 10), kn(46, dy + 6), kn(56, dy - 10)], 3.2, F.hautL, { ref: r, a: 0.5, e: 0.5 }); }
    T.linie([kn(-92, 60), kn(-30, 66), kn(30, 56)], 3, F.hautL, { ref: r }); T.linie([kn(-16, 70), kn(-8, 20), kn(-18, -30)], 3, F.hautL, { ref: r, a: 0.3, e: 0.3 });
    for (const [a, b] of [[[80, 90], [118, 124]], [[96, 30], [140, 36]], [[88, -40], [124, -76]], [[70, 120], [86, 168]]]) T.linie([kn(...a), kn(...b)], 6, TINTE, { a: 0.9, e: 0.1 });   // Wucht-Striche
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);
    koerper();
    for (const X of lage('hinter')) { if (X === 'R' && Z.pistole) pistole(); arm(X); achsel(X === 'L' ? 1 : -1); }
    halsHaut(); kopfHinten(); kopfVorn(); ringKragen(); kugel();
    for (const X of lage('vor')) { if (X === 'R' && Z.pistole) pistole(); arm(X); achsel(X === 'L' ? 1 : -1); }
    if (Z.faust) faust();
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'weltadliger_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.standard; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; },
    /** Hand X zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const a = W['oberarm_' + X].p, [t1, t2] = ik(a, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    /** Fuß X (Knöchel) zum Punkt. */
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, MASSE.oberschenkel, MASSE.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); POSEN[n](fig, Z, K); return fig; },
  };
  return fig;
}

function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 905, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, kugel: 0, pistole: 0, muendung: 0, faust: 0, dreh: 0 });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };
const B = 84;
export const POSEN = {
  stehen(fig, Z, K) {                                                       // Kinn hoch, breite Brust, Hände weit vom Bauch
    K.kopf.rotation.z = 0.04; fig.stelle('L', [110, B]).stelle('R', [-110, B]).greife('L', [300, 880], 0.1).greife('R', [-300, 880], -0.1);
  },
  schiessen(fig, Z, K) {                                                    // rechter Arm gestreckt mit Pistole, linke Faust in der Hüfte
    K.becken.position.set(10, 902, 0); K.brust.rotation.z = 0.04; K.kopf.rotation.z = -0.03; Z.dreh = -0.25;
    fig.stelle('L', [120, B]).stelle('R', [-130, B]);
    fig.greife('R', [-640, 1310]); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.pistole = 1; Z.muendung = 1;
    fig.greife('L', [330, 1010], 0.9); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
  },
  getroffen(fig, Z, K) {                                                    // Faust im Gesicht, Körper kippt nach hinten (+x), Kugel gesprungen
    K.becken.position.set(24, 888, 0); K.becken.rotation.z = -0.05; K.bauch.rotation.z = -0.06; K.brust.rotation.z = -0.1; K.hals.rotation.z = -0.06; K.kopf.rotation.z = -0.18; Z.dreh = 0.45;
    fig.stelle('L', [170, B]).stelle('R', [-70, B]);
    fig.greife('L', [470, 1260], null, { knick: -1 }); Z.hand.L = 'offen'; Z.arm.L = 'vor';
    fig.greife('R', [-330, 1560], null, { knick: -1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
    Z.faust = 1; Z.kugel = 0.3;
  },
};

// =====================================================================================================================
// Okta (Hatchan): eigene Bauweise, kein Menschen-Skelett. Alles in „Steh-Koordinaten“ (Füße y≈12, Scheitel y≈1870), M() kippt für die liegende Pose.
// Sechs Arme: Schulterpunkte S_i, Hände H_i (Steh-Koordinaten), Ellbogen per Zwei-Knochen-IK. Zustand: pose-Daten in Z.arme.
// =====================================================================================================================
const OK_ARME = { L: [[215, 1400], [240, 1290], [225, 1180]], R: [[-215, 1400], [-240, 1290], [-225, 1180]] };
const ikOK = (a, h, L1, L2, knick) => {
  const v = [h[0] - a[0], h[1] - a[1]], d = Math.min(L1 + L2 - 1, Math.max(Math.abs(L1 - L2) + 5, Math.hypot(...v))), u = [v[0] / (Math.hypot(...v) || 1), v[1] / (Math.hypot(...v) || 1)];
  const p = (L1 * L1 - L2 * L2 + d * d) / (2 * d), q = Math.sqrt(Math.max(0, L1 * L1 - p * p));
  return { e: [a[0] + u[0] * p - u[1] * q * knick, a[1] + u[1] * p + u[0] * q * knick], h: [a[0] + u[0] * d, a[1] + u[1] * d] };
};
const OKM = {                                                           // Münder: w = halbe Breite, k = Mundwinkel (+ hoch), auf = Öffnung
  standard: { w: 66, k: 10, auf: 0 }, neutral: { w: 60, k: 0, auf: 0 }, ernst: { w: 58, k: -6, auf: 0 }, wut: { w: 74, k: -14, auf: 0.5, zahn: 1 },
  traurig: { w: 56, k: -22, auf: 0 }, schreck: { w: 46, k: 0, auf: 0.95 }, lachen: { w: 84, k: 26, auf: 0.7, zahn: 1 },
};
const OKG = {
  standard: { mund: 'standard', auge: 'normal', offen: 0.8, zorn: 0, hoch: 0.1 }, neutral: { mund: 'neutral', auge: 'normal', offen: 0.78, zorn: 0, hoch: 0 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.72, zorn: 0.7, hoch: -0.3 }, wut: { mund: 'wut', auge: 'normal', offen: 0.85, zorn: 1.2, hoch: -0.45 },
  traurig: { mund: 'traurig', auge: 'normal', offen: 0.62, zorn: -1, hoch: 0.3 }, schreck: { mund: 'schreck', auge: 'normal', offen: 1.4, zorn: -0.4, hoch: 1 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 0.8, zorn: 0, hoch: 0.5 },
};
const OKH = { L: [[330, 1050], [330, 940], [280, 1010]], R: [[-330, 1050], [-330, 940], [-280, 1010]] };
const DEF_ARME = { L: [[330, 1060], [350, 930], [150, 960]], R: [[-330, 1060], [-350, 930], [-150, 960]] };
export const POSEN_OKTA = {
  stehen(fig, Z) { Object.assign(Z, { lieg: 0, arme: { L: [[370, 1130], [370, 960], [300, 850]], R: [[-370, 1130], [-370, 960], [-300, 850]] }, bein: [[88, 900], [96, 470], [100, 76], [-88, 900], [-96, 470], [-100, 76]], kopfWinkel: 0.03, wunde: 0 }); },
  am_boden(fig, Z) {                                                      // liegt auf dem Rücken, schlaff, untere linke Hand auf dem Einschuss am Bauch (kein Blutbad)
    Object.assign(Z, { lieg: 1, arme: { L: [[500, 1330], [470, 1090], [400, 830]], R: [[-500, 1330], [-450, 1080], [-70, 1040]] }, bein: [[88, 900], [150, 470], [190, 76], [-88, 900], [-120, 470], [-170, 76]], kopfWinkel: 0.12, wunde: 1 });
  },
};

export function erstelleOkta(stil, { x = 540, y = 230, massstab = 1 } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'okta'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  const haut = new THREE.Group(); wurzel.add(haut); const T = new Tusche(stil, haut);
  const Z = { lid: 1, augeOffen: 0.8, mundAuf: 0, blick: [0, 0], braue: { hoch: 0.1, zorn: 0 }, mund: 'standard', auge: 'normal', lieg: 0, arme: null, bein: null, kopfWinkel: 0, wunde: 0 };
  let W = {};
  const M = (p) => (Z.lieg ? [-p[1] + 940 * 1, p[0] + 212, p[2]] : p);          // Steh-Koordinaten → Bild
  const mp = (l) => l.map(M);
  const el = (cx, cy, rx, ry = rx) => mp(ellipse(cx, cy, rx, ry));
  const kap = (a, b, r1, r2) => mp(kapsel(a, b, r1, r2));
  const rotK = ([x0, y0], a, c) => { const q = dreh([x0 - c[0], y0 - c[1]], a); return [c[0] + q[0], c[1] + q[1]]; };

  function fuss(s, kn, an) {
    const fp = ([u, v, e]) => [an[0] + u * s * 1.0, an[1] + v, e];
    T.form([kurve(mp([[-46, 40, 1], [46, 40, 1], [60, 8], [118, -14], [134, -44], [110, -62, 1], [-52, -62, 1], [-62, -20]].map(fp)))], C.ok, { d: 12, kontur: 6 });
    for (const [u, v] of [[84, -30], [64, -34], [44, -38]]) T.linie(mp([[u - 4, v + 18], [u + 2, v], [u - 4, v - 22]].map(fp)), 3, F.okHautL, { a: 0.5, e: 0.5 });
  }
  function bein(s) {
    const i = s > 0 ? 0 : 3, h = Z.bein[i], k = Z.bein[i + 1], f = Z.bein[i + 2];
    fuss(s, k, f);
    const bn = rohr([h, k, f], [[0, 100], [0.3, 82], [0.55, 70], [0.8, 56], [1, 50]], 26, 0.2), r = T.form(bn.polys.map(mp), C.ok, { d: 16 });
    const hs = rohr([h, k, [k[0] + (f[0] - k[0]) * 0.8, k[1] + (f[1] - k[1]) * 0.8]], [[0, 112], [0.3, 100], [0.55, 90], [0.8, 84], [1, 82]], 26, 0.2);
    const hr = T.form(hs.polys.map(mp), C.okHose, { d: 14 });
    for (const [l, w] of [[[hs.an(0.16, -0.9), hs.an(0.22, -0.3), hs.an(0.3, 0)], 14], [[hs.an(0.5, 0.9), hs.an(0.56, 0.2), hs.an(0.64, -0.1)], 12], [[hs.an(0.76, -0.8), hs.an(0.8, -0.2)], 10]]) T.falte(hr, mp(l), w, C.okHose);
    T.linie(mp([hs.an(0.94, -1), hs.an(0.95, 0), hs.an(0.94, 1)]), 3, F.okHoseS, { ref: hr, a: 0.8, e: 0.8 });
    for (const [u, v] of [[10, 0.9], [-14, 0.95]]) { const p = bn.an(0.95, u / 20); T.clip(r, el(p[0], p[1], 7, 7), F.okHautS, { alpha: 0.6 }); }   // Saugnapf-Flecken
  }
  function rumpf() {
    const tor = [[-170, 1476, 1], [170, 1476, 1], [236, 1390], [256, 1220], [226, 1030], [190, 920], [0, 888], [-190, 920], [-226, 1030], [-256, 1220], [-236, 1390]];
    const r = T.form([kurve(mp(tor))], C.ok, { d: 22 });
    for (const [l, w] of [[[[-150, 1250], [-110, 1190], [-70, 1180]], 14], [[[160, 1090], [120, 1060], [84, 1070]], 13], [[[-60, 1380], [-30, 1340], [-40, 1290]], 10]]) T.falte(r, mp(l), w, C.ok);
    for (const [cx, cy] of [[-80, 1420], [70, 1400], [-120, 1300], [110, 1300], [-30, 1100], [40, 1000]]) T.clip(r, el(cx, cy, 14, 14), F.okHautS, { alpha: 0.55 });   // Saugnäpfe auf der Haut
    for (const [cx, cy] of [[-80, 1420], [70, 1400], [-120, 1300], [110, 1300]]) T.clip(r, el(cx - 3, cy + 3, 6, 6), F.okHautL, { alpha: 0.6 });
    for (const s of [-1, 1]) {                                                                           // offene Weste: zwei Hälften
      const v = T.form([kurve(mp([[s * 30, 1470, 1], [s * 190, 1480, 1], [s * 244, 1390], [s * 258, 1230], [s * 232, 1040], [s * 214, 960, 1], [s * 36, 950, 1], [s * 22, 1100], [s * 38, 1260], [s * 22, 1400]]))], C.okWeste, { d: 16 });
      T.falte(v, mp([[s * 200, 1380], [s * 160, 1300], [s * 150, 1220]]), 14, C.okWeste); T.falte(v, mp([[s * 214, 1100], [s * 170, 1050], [s * 140, 1040]]), 12, C.okWeste);
      T.linie(mp([[s * 34, 1460], [s * 24, 1260], [s * 38, 1000]]), 3, 0x0e2430, { ref: v, a: 0.6, e: 0.6 });
    }
    const g = T.form([kurve(mp([[-224, 1000, 1], [0, 982], [224, 1000, 1], [228, 930, 1], [0, 910], [-228, 930, 1]]))], C.okGurt, { d: 12 });
    const m = [0, 956]; T.form([kapsel(M([m[0] - 36, m[1]]), M([m[0] + 36, m[1]]), 32, 32)], C.gold, { d: 8, kontur: 5, schraff: false });
    T.falte(g, mp([[-150, 996], [-146, 940]]), 6, C.okGurt);
  }
  function hand(s, h, ang) {
    const r = T.form([kurve(el(h[0], h[1], 40, 44))], C.ok, { d: 8, kontur: 5, schraff: false });
    for (let i = 0; i < 4; i++) {                                                                        // vier kurze dicke Finger
      const a = ang + (i - 1.5) * 0.36, b0 = [h[0] + Math.cos(a) * 30, h[1] + Math.sin(a) * 30], b1 = [h[0] + Math.cos(a) * (72 - Math.abs(i - 1.5) * 8), h[1] + Math.sin(a) * (72 - Math.abs(i - 1.5) * 8)];
      T.form([kapsel(M(b0), M(b1), 13, 11)], C.ok, { d: 4, kontur: 4.4, schraff: false });
    }
    T.linie(mp([[h[0] - 16, h[1] + 6], [h[0], h[1] - 6], [h[0] + 16, h[1] + 6]]), 2.4, F.okHautL, { ref: r });
  }
  function arme() {
    for (const [X, si] of [['L', 1], ['R', -1]]) for (const j of [0, 1, 2]) {
      const S = OK_ARME[X][j], H0 = Z.arme[X][j], q = ikOK(S, H0, 200, 180, si), ang = Math.atan2(H0[1] - q.e[1], H0[0] - q.e[0]);
      const rr = rohr([S, q.e, q.h], [[0, 52], [0.4, 46], [0.55, 44], [1, 38]], 22, 0.3), a = T.form(rr.polys.map(mp), C.ok, { d: 12 });
      T.falte(a, mp([rr.an(0.5, 0.95), rr.an(0.52, 0.3)]), 9, C.ok); T.clip(a, el(...rr.an(0.8, 0.2), 8, 8), F.okHautS, { alpha: 0.55 });
      hand(si, q.h, ang);
    }
  }
  function kopf() {
    const ka = Z.kopfWinkel, c = [0, 1660], Rt = (p) => { const q = dreh([p[0] - c[0], p[1] - 1480], ka); return [q[0] + c[0], q[1] + 1480, p[2]]; };
    const mq = (l) => l.map((p) => M(Rt(p))), elk = (cx, cy, rx, ry = rx) => mq(ellipse(cx, cy, rx, ry));
    const um = [[0, 1452], [74, 1462], [140, 1500], [182, 1570], [196, 1650], [180, 1740], [130, 1820], [62, 1862], [0, 1874], [-62, 1862], [-130, 1820], [-180, 1740], [-196, 1650], [-182, 1570], [-140, 1500], [-74, 1462]];
    const r = T.form([kurve(mq(um))], C.ok, { d: 20 });
    for (const [cx, cy] of [[-120, 1810], [-60, 1850], [30, 1856], [112, 1816], [150, 1750], [-150, 1750]]) { T.clip(r, elk(cx, cy, 13, 13), F.okHautS, { alpha: 0.55 }); T.clip(r, elk(cx - 3, cy + 3, 5.5, 5.5), F.okHautL, { alpha: 0.6 }); }   // Saugnapf-Narben auf dem Schädel
    T.linie(mq([[-96, 1800], [-40, 1840], [20, 1850]]), 6, F.okHautH, { ref: r, a: 0.2, e: 0.3 });
    T.linie(mq([[-170, 1650], [-176, 1600]]), 4, F.okHautH, { ref: r });
    // Sonnen-Tattoo auf der Stirn (Auftrag): Kreis mit Strahlen
    const t = [0, 1772], ring = elk(t[0], t[1], 30, 30), kern = elk(t[0], t[1], 17, 17);
    T.clip(r, ring, F.okTattoo, { alpha: 0.9 }); T.clip(r, kern, F.okHaut);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; T.linie(mq([[t[0] + Math.cos(a) * 34, t[1] + Math.sin(a) * 34], [t[0] + Math.cos(a) * 54, t[1] + Math.sin(a) * 54]]), 7, F.okTattoo, { ref: r, a: 1, e: 0.2, alpha: 0.9 }); }
    for (const s of [-1, 1]) {                                                                           // Augen
      const cx = s * 84, cy = 1670, { hoch, zorn } = Z.braue, by = cy + 60 + hoch * 12;
      T.linie(mq([[cx - s * 56, by - zorn * 14], [cx, by + 8 - zorn * 3], [cx + s * 56, by - 2 + zorn * 8]]), 16, 0x4a1a30, { ref: r, a: 0.8, e: 0.2 });
      if (Z.auge === 'bogen') { T.linie(mq([[cx - 34, cy], [cx - 16, cy + 12], [cx, cy + 16], [cx + 16, cy + 12], [cx + 34, cy]]), 8, TINTE, { a: 0.4, e: 0.4 }); continue; }
      T.auge(([u, v]) => M(Rt([cx + s * u * 1.5, cy + v * 1.5])), { offen: Z.lid * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: [0x2a1230, 0x6a3a6a, 0xd098c8], haut: C.ok, gr: 1.5 });
    }
    T.linie(mq([[-14, 1600], [0, 1590], [14, 1600]]), 4, F.okHautL, { ref: r }); T.linie(mq([[-20, 1630], [-8, 1580]]), 3, F.okHautL, { ref: r, a: 0.3, e: 0.3 });   // Nase: zwei Kerben
    const mo = OKM[Z.mund] ?? OKM.standard, a = Math.max(mo.auf, Z.mundAuf), w = mo.w, k = mo.k, y0 = 1528, pu = mo.auf * 0 + a;
    const lippe = T.form([kurve(mq([[-w, y0 + k + 4, 1], [-w * 0.5, y0 + 30 + k * 0.1], [0, y0 + 34], [w * 0.5, y0 + 30 + k * 0.1], [w, y0 + k + 4, 1], [w * 0.92, y0 + k - 20 - a * 44], [w * 0.4, y0 - 34 - a * 74], [0, y0 - 38 - a * 82], [-w * 0.4, y0 - 34 - a * 74], [-w * 0.92, y0 + k - 20 - a * 44]]))], C.okLippe, { d: 8, kontur: 5, schraff: false });
    if (a > 0.08) { T.clip(lippe, kurve(mq([[-w * 0.8, y0 + k - 6], [0, y0 + 14], [w * 0.8, y0 + k - 6], [w * 0.7, y0 + k - 16 - a * 40], [0, y0 - 28 - a * 70], [-w * 0.7, y0 + k - 16 - a * 40]])), 0x4a0e26);
      T.clip(lippe, kurve(mq([[-w * 0.4, y0 - 26 - a * 56], [0, y0 - 6 - a * 40], [w * 0.4, y0 - 26 - a * 56], [0, y0 - 34 - a * 68]])), 0xe8607e);
      if (mo.zahn) T.clip(lippe, kurve(mq([[-w * 0.7, y0 + k - 4], [0, y0 + 12], [w * 0.7, y0 + k - 4], [w * 0.6, y0 + k - 20], [0, y0 - 2], [-w * 0.6, y0 + k - 20]])), 0xfbfaf5); }
    else T.linie(mq([[-w * 0.9, y0 + k - 6], [-w * 0.4, y0 - 4], [0, y0 - 6], [w * 0.4, y0 - 4], [w * 0.9, y0 + k - 6]]), 5, 0x5a1230, { ref: lippe, a: 0.3, e: 0.3 });
    T.linie(mq([[-w * 0.6, y0 + 28], [0, y0 + 26], [w * 0.6, y0 + 28]]), 5, 0xff9ab8, { ref: lippe, a: 0.3, e: 0.3, alpha: 0.8 });
  }
  function wunde() {
    const p = [60, 1030]; T.clip(0, el(p[0], p[1], 11, 11), 0x2a0a10); T.clip(0, el(p[0] + 2, p[1] - 14, 5, 7), 0x7a1c24, { alpha: 0.75 });
    T.linie(mp([[p[0] - 28, p[1] + 8], [p[0] - 14, p[1] + 2]]), 3, F.okHautL); T.linie(mp([[p[0] + 14, p[1] + 6], [p[0] + 28, p[1] + 14]]), 3, F.okHautL);
  }
  const zeichne = () => {
    T.beginne(); bein(-1); bein(1); rumpf(); arme(); if (Z.wunde) wunde(); kopf(); T.ende();
    W = { kopf: { p: M([0, 1660]) }, brust: { p: M([0, 1250]) }, becken: { p: M([0, 940]) } };
  };
  const fig = {
    wurzel, zustand: Z, variante: 'okta_plus', gesichter: Object.keys(OKG), farben: F, zeichner: T,
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = OKG[n] ?? OKG.standard; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; },
    punkte: () => W, ort: (n) => W[n],
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { POSEN_OKTA[n](fig, Z); return fig; },
  };
  fig.pose('stehen'); fig.gesicht('standard');
  return fig;
}
