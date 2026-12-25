// figur_shanks_plus.js – Shanks (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung „vor 12 Jahren im Windmühlendorf“.
// Gleicher Zeichner und gleicher Pixel-Maßstab wie figur_ruffy_plus.js (Ruffy 1,74 m = 1479 px → Shanks 1,99 m = rund 1690 px bis zum Scheitel).
// Merkmale (FIGUREN_REFERENZ.md „Shanks“ + „ABGENOMMEN von Ali“, opwiki „Erscheinung“): zerzaustes tiefrotes Haar bis zum Kiefer mit Stirnsträhnen,
// Stoppelbart, drei fast senkrechte Narben über dem LINKEN Auge (Bild rechts), weißes Hemd mit offenen oberen Knöpfen, schwarzer Umhang lose über den
// Schultern (fällt hinter dem Körper bis zu den Waden), rote Schärpe, braune knielange Hose mit grün/gelbgrünem Muster am Saum, braune Sandalen,
// Säbel an der RECHTEN Hüfte (Bild links), kräftiger Körperbau. Säbelfarben (dunkle Scheide, Goldbeschläge) sind NICHT im Wiki belegt.
// Schalter: hut (Standard an: Strohhut wie bei Ruffy, gelb mit rotem Band), einarm (Standard aus; an = linker Arm fehlt, Umhang verdeckt die Schulter).
// Auch je Bild: fig.zustand.hut = 0/1, fig.zustand.einarm = 0/1. FARBEN: siehe F.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const F = {
  haut: 0xf0c296, hautS: 0xc88a60, hautL: 0x8a4a2c, hautH: 0xfde0c0, nagel: 0xfbdcc4,
  hemd: 0xf5f2ea, hemdS: 0xb6b9c9, hemdL: 0x7c8198, umhang: 0x25242d, umhangS: 0x111016, umhangL: 0x6a7090,
  rot: 0xc9242a, rotS: 0x84141e, rotH: 0xee6a60, hose: 0x9a6a3c, hoseS: 0x6b4424, hoseL: 0x452a14, hoseH: 0xc4935e, gruen: 0x4c8a3c, gelbgruen: 0xb9d24e,
  haar: 0xa8141c, haarS: 0x680a13, haarL: 0x47060d, haarG: 0xe45a52, braue: 0x74101a, narbe: 0x7c2a22, stoppel: 0x8a4a3a,
  sand: 0x8a5a30, sandS: 0x553418, hut: 0xf2cd5e, hutS: 0xc48d2e, hutU: 0x8f6220, hutL: 0xa8742a, hutH: 0xfbe9a6, band: 0xc9222b, bandS: 0x861420,
  scheide: 0x2c2a34, gold: 0xe2b23c, griff: 0x3d2c26, holz: 0xb07a40, metall: 0xaab0bc, schaum: 0xfffaf0, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xdea67c, l: F.hautL, g: F.hautH }, hemd: { h: F.hemd, s: F.hemdS, r: 0xd8dae4, l: F.hemdL, g: 0xffffff },
  umhang: { h: F.umhang, s: F.umhangS, r: 0x3c3e54, l: 0x4a4e68, g: F.umhangL }, rot: { h: F.rot, s: F.rotS, r: 0xa81c26, l: 0x560b12, g: F.rotH },
  hose: { h: F.hose, s: F.hoseS, r: 0x865a30, l: F.hoseL, g: F.hoseH }, haar: { h: F.haar, s: F.haarS, r: 0x8c1219, l: F.haarL, g: F.haarG },
  sand: { h: F.sand, s: F.sandS, r: 0x744a26, l: 0x35200e, g: 0xb8834e }, hut: { h: F.hut, s: F.hutS, r: 0xdcae45, l: 0x6a4412, g: F.hutH },
  band: { h: F.band, s: F.bandS, r: 0xa81b25, l: 0x560b12, g: 0xf0726a }, scheide: { h: F.scheide, s: 0x15141a, r: 0x45465c, l: 0x5a5e78, g: 0x7a80a0 },
  gold: { h: F.gold, s: 0xa8761c, r: 0xcf9c2c, l: 0x6e4a10, g: 0xfff0a0 }, griff: { h: F.griff, s: 0x1e1512, r: 0x55413a, l: 0x130c0a, g: 0x7a6258 },
  holz: { h: F.holz, s: 0x754a22, r: 0x996632, l: 0x4a2c12, g: 0xd9a868 },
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

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links
const MUND = {
  laecheln: { o: [[-43, 58, 1], [-22, 50], [0, 48], [22, 50], [43, 58, 1]], u: [[33, 40], [17, 32], [0, 30], [-17, 32], [-33, 40]], zahn: 'ganz', falten: 1 },
  lachen: { o: [[-48, 60, 1], [-26, 54], [0, 52], [26, 54], [48, 60, 1]], u: [[42, 30], [24, 4], [0, -2], [-24, 4], [-42, 30]], zahn: 'oben', kiefer: 12, falten: 1 },
  zu: { linie: [[-27, 44], [-9, 41], [10, 41], [27, 45]] },
  ernst: { linie: [[-25, 41], [0, 43], [25, 40]] },
  wut: { o: [[-38, 44, 1], [-19, 53], [0, 55], [19, 53], [38, 44, 1]], u: [[41, 25, 1], [19, 20], [0, 19], [-19, 20], [-41, 25, 1]], zahn: 'ganz' },
  traurig: { linie: [[-25, 37], [-9, 43], [9, 43], [25, 37]] },
  schreck: { o: [[-19, 46], [0, 55], [19, 46]], u: [[22, 24], [0, 9], [-22, 24]], kiefer: 8 },
  klein: { o: [[-21, 46, 1], [0, 47], [21, 46, 1]], u: [[14, 35], [0, 31], [-14, 35]] },
};
const GES = {
  laecheln: { mund: 'laecheln', auge: 'normal', offen: 0.74, zorn: 0, hoch: 0.15 }, lachen: { mund: 'lachen', auge: 'bogen', offen: 0.74, zorn: 0, hoch: 0.6 },
  neutral: { mund: 'zu', auge: 'normal', offen: 0.74, zorn: 0, hoch: 0 }, ernst: { mund: 'ernst', auge: 'normal', offen: 0.72, zorn: 0.7, hoch: -0.3 },
  wut: { mund: 'wut', auge: 'normal', offen: 0.8, zorn: 1.2, hoch: -0.45 }, traurig: { mund: 'traurig', auge: 'normal', offen: 0.62, zorn: -1, hoch: 0.25 },
  schreck: { mund: 'schreck', auge: 'normal', offen: 1.35, zorn: -0.4, hoch: 1 },
};

export function erstelleShanks(stil, { x = 540, y = 230, massstab = 1, hut = true, einarm = false } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'shanks'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  // eigenes Skelett: 1,99 m, breite Schultern, lange Beine, Kopf rund 1/7 der Höhe
  kn('becken', null, [0, 905]); kn('bauch', 'becken', [0, 1005]); kn('brust', 'bauch', [0, 1140]); kn('hals', 'brust', [0, 1368]); kn('kopf', 'hals', [0, 1418]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 170, 1322]); kn('unterarm_' + X, 'oberarm_' + X, [s * 170, 1072]); kn('hand_' + X, 'unterarm_' + X, [s * 170, 840]);
    kn('oberschenkel_' + X, 'becken', [s * 60, 884]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 60, 478]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 60, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, augeOffen: 0.74, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, hutWinkel: 0, hutHoch: 0, braue: { hoch: 0.15, zorn: 0 }, mund: 'laecheln', auge: 'normal',
    hut: hut ? 1 : 0, einarm: einarm ? 1 : 0, hutHand: 0, krug: 0,
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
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
  const hutAufKopf = () => Z.hut > 0.5 && !Z.hutHand;

  // ---------- Bein und Fuß ----------
  const FS = 1.14;
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const fuss = kurve([[-20, 8], [19, 8], [27, -14], [50, -30], [78, -38], [92, -46], [94, -57], [80, -62], [20, -62], [-26, -62], [-33, -50], [-27, -22]].map(fp));
    T.form([kurve([[-37, -56], [-20, -60], [30, -59], [96, -56], [101, -64], [94, -72, 1], [-32, -72, 1], [-39, -66]].map(fp))], C.sand, { d: 6, schraff: false, kontur: 6 });
    const bn = rohr([h, k, f.p], [[0, 66], [0.36, 47], [0.5, 41], [0.56, 39], [0.67, 47], [0.81, 33], [0.94, 23.5], [1, 25]], 28, 0.2), r = T.form([...bn.polys, fuss], C.haut, { d: 17 });
    for (const [u, v, a, b] of [[84, -49, 13, 11], [70, -45, 8, 8], [59, -41, 7, 7], [49, -37, 6.5, 6.5]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 3, F.hautL, { ref: r });
    T.clip(r, ellipse(...fp([89, -47]).slice(0, 2), 7, 6), F.nagel);
    for (const l of [[[60, -34], [44, -46], [18, -60]], [[62, -34], [34, -22], [2, -30], [-26, -52]]]) {     // Sandalenriemen
      T.linie(l.map(fp), 15, TINTE, { ref: r, a: 0.7, e: 0.8 }); T.linie(l.map(fp), 9, F.sand, { ref: r, a: 0.7, e: 0.8 });
    }
    const Q = entlang(k, f.p, s, 1.16);
    T.linie([Q(0.03, -16), Q(0.07, -4), Q(0.05, 14)], 3.4, F.hautL, { ref: r });                      // Knie
    T.linie([Q(0.2, 16), Q(0.36, 22), Q(0.52, 14)], 3, F.hautL, { ref: r });                          // Wade
    T.linie([Q(0.2, -20), Q(0.5, -8), Q(0.85, -6)], 2.4, F.hautL, { ref: r });                        // Schienbein
    T.linie([Q(0.97, 6), Q(1.0, 13), Q(1.03, 8)], 2.8, F.hautL, { ref: r });                          // Knöchel
    for (const [t, q] of [[0.3, -4], [0.36, 6], [0.44, -10], [0.5, 2], [0.58, -6], [0.66, 4], [0.72, -8]]) T.linie([Q(t, q), Q(t + 0.022, q + 3)], 2, F.hautL, { ref: r, a: 0.5, e: 0.5 });   // Beinhaare
  }
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', Q = entlang(W['oberschenkel_' + X].p, W['unterschenkel_' + X].p, s, 1.16), w = Z.wind * 6 * s, m = 0.985;
    const r = T.form([kurve([Q(-0.14, 52, 1), Q(0.05, 63), Q(0.35, 65), Q(0.7, 64 + w), Q(m, 66 + w, 1), Q(m + 0.02, 6), Q(m, -57 + w, 1), Q(0.6, -54), Q(0.3, -51), Q(0.1, -48, 1), Q(-0.14, -40, 1)])], C.hose, { d: 20 });
    // Muster am Saum: grünes Band mit gelbgrünem Zickzack
    T.clip(r, [Q(m - 0.115, -90), Q(m - 0.115, 90), Q(m + 0.06, 90), Q(m + 0.06, -90)], F.gruen);
    T.clip(r, [Q(m - 0.115, -90), Q(m - 0.115, -30), Q(m + 0.06, -22), Q(m + 0.06, -90)].map(([a, b]) => [a + 4, b]), 0x35662c);    // Schattenseite innen
    const zz = []; for (let i = 0; i <= 12; i++) zz.push(Q(m - (i % 2 ? 0.092 : 0.022), -60 + i * 10.5 + w));
    for (let i = 0; i < 12; i++) T.linie([zz[i], zz[i + 1]], 4.6, F.gelbgruen, { ref: r, a: 0.8, e: 0.8 });
    T.linie([Q(m - 0.115, -58), Q(m - 0.118, 4), Q(m - 0.115, 66 + w)], 3.4, 0x2c5424, { ref: r, a: 1, e: 1 });
    T.linie([Q(m - 0.006, -56), Q(m + 0.008, 4), Q(m - 0.006, 64 + w)], 3, 0x2c5424, { ref: r, a: 1, e: 1 });
    for (const [l, b] of [[[Q(0.16, -44), Q(0.24, -18), Q(0.26, 8)], 4], [[Q(0.24, -46), Q(0.34, -26), Q(0.37, -8)], 3.4], [[Q(0.46, 60), Q(0.52, 38), Q(0.51, 16)], 3.6],
      [[Q(0.62, -50), Q(0.7, -28), Q(0.68, 0)], 3.6], [[Q(0.72, 58), Q(0.75, 40), Q(0.72, 24)], 3]]) T.falte(r, l, b * 3, C.hose);
    T.linie([Q(0.02, 54), Q(0.4, 56), Q(0.8, 56 + w)], 2.4, F.hoseL, { ref: r, a: 0.8, e: 0.8 });      // Seitennaht
    if (s < 0) T.linie([Q(0.22, 40), Q(0.4, 44), Q(0.56, 42)], 6, F.hoseH, { ref: r });
  }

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

  // ---------- Arm: Hand, darüber der lange weite Hemdärmel mit Bündchen ----------
  function arm(X) {
    if (X === 'L' && Z.einarm > 0.5) return;
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s);
    const hs = [e[0] + (h[0] - e[0]) * 0.86, e[1] + (h[1] - e[1]) * 0.86];
    hand(X, [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 24, 23)]);
    const b = rohr([a, e, hs], [[0, 48], [0.12, 50], [0.3, 45], [0.5, 40], [0.57, 40], [0.72, 42], [0.9, 38], [1, 38]], 28, 0.3), r = T.form(b.polys, C.hemd, { d: 17 });
    const q = (v) => v * s;                                                                           // quer: + = Außenseite
    for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 13], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 12],
      [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 11], [[b.an(0.36, q(-0.9)), b.an(0.4, q(-0.4))], 9], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 10],
      [[b.an(0.92, q(-0.9)), b.an(0.88, q(-0.3))], 8]]) T.falte(r, l, w, C.hemd);
    const bd = T.form([kurve([U(0.8, -41, 1), U(0.8, 41, 1), U(0.875, 38, 1), U(0.875, -38, 1)])], C.hemd, { d: 9, kontur: 5.5, schraff: false });   // Bündchen
    T.linie([U(0.815, -36), U(0.82, 0), U(0.815, 36)], 2.4, F.hemdL, { ref: bd, a: 0.8, e: 0.8 });
    const kp = U(0.84, 22); T.flaeche([ellipse(kp[0], kp[1], 4.6, 4.6)], { farbe: 0xd9dbe4, kontur: 2.2 });
  }
  /** Naht Ärmel–Rumpf ohne Strich: helle Fläche ohne Kontur über der Achsel, darauf eine kleine Falte. */
  function achsel(s) {
    if (s > 0 && Z.einarm > 0.5) return;
    const r = T.flaeche([kurve(R([[s * 104, 1366], [s * 150, 1356], [s * 156, 1262], [s * 136, 1236], [s * 108, 1262]]))], { farbe: F.hemd, kontur: 0 });
    T.falte(r, R([[s * 150, 1280], [s * 132, 1262], [s * 118, 1236]]), 9, C.hemd);
  }

  // ---------- Umhang ----------
  function umhangHinten() {
    const a = wx(0.5), w = wx(1), y = wy(1);
    const r = T.form([kurve(R([[-60, 1404], [0, 1410], [60, 1404], [150, 1374], [224, 1318], [264, 1180], [286 + a, 900], [308 + w, 620], [320 + w, 330 + y, 1], [236 + w, 310 + y], [150 + w, 334 + y], [60 + w, 314 + y],
      [-30 + w, 336 + y], [-120 + w, 312 + y], [-210 + w, 334 + y], [-320 + w, 324 + y, 1], [-308 + w, 620], [-286 + a, 900], [-264, 1180], [-224, 1318], [-150, 1374]]))], C.umhang, { d: 24 });
    for (const [u, o, b] of [[-250, 1150, 18], [-196, 1000, 15], [248, 1120, 18], [190, 960, 15], [-150, 860, 14], [150, 840, 14], [-4, 760, 13], [-90, 700, 12], [84, 720, 12]])
      T.falte(r, R([[u, o], [u + (u < 0 ? -8 : 8) + a * 0.5, (o + 380) / 2], [u + (u < 0 ? -18 : 18) + w, 372 + y]]), b, C.umhang);
    for (const u of [-286, 268]) T.linie(R([[u, 1080], [u * 1.06 + a, 800], [u * 1.11 + w, 420 + y]]), 5, F.umhangL, { ref: r });      // Glanzkante
    T.linie(R([[-314 + w, 352 + y], [-120 + w, 340 + y], [60 + w, 342 + y], [314 + w, 356 + y]]), 2.6, 0x4a4e68, { ref: r, a: 0.8, e: 0.8 });   // Saumnaht
  }
  /** Umhang liegt auf der Schulter. lang = Bahn hängt vorn herunter und verdeckt die Schulter ohne Arm. */
  function umhangSchulter(s, lang = false) {
    const a = wx(0.5) * 0.6;
    const p = lang ? [[s * 40, 1412, 1], [s * 100, 1404], [s * 176, 1378], [s * 232, 1324], [s * 256, 1200], [s * 264 + a, 1050], [s * 258 + a, 930, 1], [s * 206 + a, 912], [s * 150 + a, 934, 1], [s * 124, 1050], [s * 100, 1190], [s * 74, 1300], [s * 56, 1366, 1]]
      : [[s * 40, 1412, 1], [s * 100, 1404], [s * 176, 1378], [s * 230, 1324], [s * 240, 1262, 1], [s * 208, 1278], [s * 162, 1314], [s * 106, 1350], [s * 56, 1368, 1]];
    const r = T.form([kurve(R(p))], C.umhang, { d: 13, kontur: 6.5 });
    T.linie(R([[s * 52, 1402], [s * 104, 1392], [s * 170, 1364], [s * 214, 1320]]), 4.6, F.umhangL, { ref: r, a: 0.3, e: 0.2 });        // Lichtkante auf der Schulter
    T.falte(r, R([[s * 150, 1372], [s * 140, 1344], [s * 120, 1340]]), 9, C.umhang);
    if (lang) {
      for (const [u, o, b] of [[214, 1290, 15], [170, 1300, 13], [236, 1180, 12]]) T.falte(r, R([[s * u, o], [s * (u + 10) + a * 0.5, (o + 940) / 2], [s * (u + 4) + a, 950]]), b, C.umhang);
      T.linie(R([[s * 150 + a, 944], [s * 206 + a, 924], [s * 254 + a, 942]]), 2.6, 0x4a4e68, { ref: r, a: 0.8, e: 0.8 });
    }
  }

  // ---------- Rumpf: Hals und Brust (Haut), Hemd, Hose, Schärpe, Säbel ----------
  function koerper() {
    const h = [[43, 1442], [45, 1404], [74, 1386], [112, 1374], [112, 1300], [62, 1200], [0, 1116]];
    const r = T.form([kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse()]))], C.haut, { d: 20 }), k = W.kopf;
    const ks = kurve([[-80, 60], [-66, 6], [-38, -30], [0, -44], [42, -36], [78, 0], [88, 60]]).map(([u, v]) => { const q = dreh([u * 1.04, v * 1.04], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);                                             // Kinnschatten auf dem Hals
    T.clip(r, ab(0), F.hautS); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), F.hautS);
    const l = (p, w, f = F.hautL) => T.linie(R(p), w, f, { ref: r });
    for (const s of [-1, 1]) {
      l(sp([[14, 1364], [44, 1359], [84, 1370]], s), 4); l(sp([[28, 1426], [20, 1396], [11, 1370]], s), 3);   // Schlüsselbein, Halsmuskel
      l(sp([[8, 1262], [34, 1246], [62, 1252]], s), 4.2);                                              // Brustmuskel
    }
    l([[0, 1354], [1, 1290], [0, 1196]], 3.4); l([[-30, 1330], [-18, 1336], [-6, 1332]], 6, F.hautH);
  }
  function hemd(s) {
    const a = Z.atem * 4;
    const r = T.form([kurve(R([[s * 38, 1410, 1], [s * 92, 1394], [s * 150, 1366], [s * 190, 1326], [s * (190 + a), 1256], [s * (176 + a), 1180], [s * 156, 1090], [s * 134, 1010], [s * 128, 960], [s * 128, 926, 1],
      [-s * 7, 926, 1], [-s * 7, 1128], [s * 5, 1148, 1], [s * 31, 1250], [s * 47, 1340], [s * 41, 1392]]))], C.hemd, { d: 17 });
    const fa = (q, w) => T.falte(r, R(q), w, C.hemd);
    fa([[s * 172, 1240], [s * 140, 1212], [s * 120, 1172]], 13); fa([[s * 152, 1104], [s * 120, 1074], [s * 100, 1034]], 12); fa([[s * 132, 1004], [s * 100, 990], [s * 70, 996]], 11);
    fa([[s * 40, 1010], [s * 46, 1040], [s * 40, 1076]], 8); fa([[s * 86, 1006], [s * 92, 1046]], 7);
    T.linie(R([[s * 18, 1146], [s * 20, 1040], [s * 19, 996]]), 2.4, F.hemdL, { ref: r, a: 0.9, e: 0.9 });   // Knopfleiste
    T.linie(R([[s * 62, 1400], [s * 58, 1340], [s * 44, 1250], [s * 20, 1160]]), 2.2, F.hemdL, { ref: r, a: 0.6, e: 0.2 });   // Umschlagkante am offenen Ausschnitt
    if (s > 0) for (const v of [1100, 1046]) { const p = rumpf([6, v]); T.flaeche([ellipse(p[0], p[1], 5.2, 5.2)], { farbe: 0xd9dbe4, kontur: 2.4 }); T.clip(0, ellipse(p[0], p[1], 1.4, 1.4), F.hemdL); }
  }
  function kragen(s) {
    const r = T.form([kurve(R([[s * 37, 1418, 1], [s * 88, 1398], [s * 80, 1334, 1], [s * 44, 1362]]))], C.hemd, { d: 8, kontur: 5.5, schraff: false });
    T.linie(R([[s * 46, 1404], [s * 60, 1366], [s * 76, 1344]]), 2.2, F.hemdL, { ref: r });
  }
  const BUND = [[-116, 960, 1], [0, 950], [116, 960, 1], [122, 908], [126, 870], [70, 828], [16, 800], [0, 796], [-16, 800], [-70, 828], [-126, 870], [-122, 908]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    const l = (q, w, f = F.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[2, 940], [5, 870], [1, 800]], 4.4, TINTE); l([[18, 916], [19, 876], [5, 842]], 2.4);
    for (const s of [-1, 1]) { l(sp([[58, 916], [70, 890], [112, 878]], s), 3.4); l(sp([[16, 842], [42, 852], [66, 870]], s), 3); }
  }
  function schaerpe() {
    const w = wx(0.4);
    const t = T.form([kurve(R([[-70, 952, 1], [-44, 950, 1], [-30 + w, 868], [-32 + w, 786, 1], [-64 + w, 800, 1], [-74 + w, 872]])), kurve(R([[-52, 950, 1], [-30, 946, 1], [0 + w, 880], [14 + w, 812, 1], [-14 + w, 800, 1], [-34 + w, 878]]))], C.rot, { d: 10, kontur: 5.5 });
    T.falte(t, R([[-58, 930], [-50 + w, 870], [-48 + w, 810]]), 8, C.rot); T.falte(t, R([[-36, 928], [-12 + w, 870], [0 + w, 824]]), 8, C.rot);
    const r = T.form([kurve(R([[-132, 996, 1], [-60, 988], [0, 986], [60, 988], [132, 996, 1], [134, 928, 1], [60, 920], [0, 918], [-60, 920], [-134, 928, 1]]))], C.rot, { d: 14 });
    const l = (q, b, f = F.rotS) => T.linie(R(q), b, f, { ref: r, a: 0.6, e: 0.3 });
    l([[-126, 974], [-40, 966], [50, 966], [128, 976]], 2.8); l([[-128, 948], [-70, 942], [10, 942]], 2.8); l([[30, 944], [80, 946], [128, 952]], 2.4);
    T.falte(r, R([[20, 984], [34, 956], [28, 926]]), 9, C.rot); T.falte(r, R([[96, 990], [104, 962]]), 8, C.rot);
    l([[-110, 984], [-60, 978], [-20, 978]], 5, F.rotH);
    const k = rumpf([-52, 956]), kr = T.form([ellipse(k[0], k[1], 25, 23)], C.rot, { d: 8, kontur: 5.5 });                             // Knoten
    T.linie([[k[0] - 12, k[1] + 12], [k[0] - 2, k[1]], [k[0] - 8, k[1] - 14]], 2.6, F.rotS, { ref: kr }); T.linie([[k[0] + 8, k[1] + 14], [k[0] + 12, k[1] - 2]], 2.6, F.rotS, { ref: kr });
  }
  /** Säbel in der Scheide, steckt in der Schärpe an der rechten Hüfte (Bild links), Griff nach vorn oben. */
  function schwert() {
    const o = [-102, 1136], u = [-0.268, -0.9634], S = (t, q = 0, e) => { const p = an('becken', [o[0] + u[0] * t - u[1] * q, o[1] + u[1] * t + u[0] * q]); return [p[0], p[1], e]; };
    const sr = T.form([kurve([S(150, -15, 1), S(150, 15, 1), S(770, 13), S(806, 0), S(770, -13)])], C.scheide, { d: 9, kontur: 6 });
    for (const [a, b] of [[150, 178], [470, 492], [752, 810]]) T.clip(sr, [S(a, -22), S(a, 22), S(b, 22), S(b, -22)], F.gold);
    for (const a of [178, 470, 492, 752]) T.linie([S(a, -15), S(a, 15)], 2.4, 0x6e4a10, { ref: sr, a: 1, e: 1 });
    T.linie([S(196, -7), S(440, -7)], 3.4, 0x7a80a0, { ref: sr }); T.linie([S(510, -6), S(730, -5)], 3, 0x7a80a0, { ref: sr });
    T.linie([S(138, 24), S(78, 50), S(14, 30), S(2, 8)], 13, TINTE, { a: 0.9, e: 0.9 }); T.linie([S(138, 24), S(78, 50), S(14, 30), S(2, 8)], 6.5, F.gold, { a: 0.9, e: 0.9 });   // Bügel
    const gr = T.form([kapsel(S(6), S(128), 12, 12)], C.griff, { d: 6, kontur: 5.5, schraff: false });
    for (let t = 20; t < 124; t += 17) T.linie([S(t, -13), S(t + 12, 13)], 2.6, 0x7a6258, { ref: gr, a: 1, e: 1 });                       // Wicklung
    T.form([kurve([S(126, -30), S(126, 30), S(148, 30), S(148, -30)])], C.gold, { d: 5, kontur: 5, schraff: false });                    // Stichblatt
    const kn0 = S(0); T.form([ellipse(kn0[0], kn0[1], 15, 14)], C.gold, { d: 5, kontur: 5, schraff: false });                            // Knauf
  }

  // ---------- Kopf ----------
  const KG = 1.04, HK = 1.05, HV = 14;                                                                 // Kopfgröße; Hut: Größe und Sitzhöhe
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar/Hut
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  function kopfHinten() {
    const l = [[[-56, 172], [-122, 100], 46, 0.14], [[-62, 134], [-120, 44], 44, 0.12], [[-60, 102], [-108, -2], 42, 0.1], [[-48, 78], [-86, -22], 38, 0.08],
      [[56, 172], [124, 106], 46, -0.14], [[62, 134], [118, 50], 44, -0.12], [[60, 102], [110, 4], 42, -0.1], [[48, 78], [84, -18], 38, -0.08]];
    const h = ([u, v]) => H([u - si * 30, v]);
    const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 124, 88, 96).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    for (const [a, b] of [[[-84, 134], [-110, 108]], [[-86, 104], [-106, 60]], [[-74, 72], [-90, 24]], [[86, 136], [108, 112]], [[88, 106], [104, 66]]]) T.linie([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2 + 3], b].map(h), 3.6, F.haarL, { ref: r });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                         // Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[72, 132], [87, 142], [98, 132], [96, 108], [85, 90], [74, 92]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[79, 130], [90, 130], [89, 110], [81, 102]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    // eigene Kopfform: länger und kantiger als Ruffy, Kiefer läuft V-förmig zum kräftigen Kinn
    const um = [[0, -8 - kf], [20, -6 - kf * 0.95], [44, 8 - kf * 0.7], [64, 34 - kf * 0.3], [76, 70], [83, 112], [84, 150], [78, 196], [48, 226], [0, 233]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    if (hutAufKopf()) T.clip(r, kurve([[-110, 158 + HV, 1], [-60, 146 + HV], [0, 141 + HV], [60, 146 + HV], [110, 156 + HV, 1], [110, 250, 1], [-110, 250, 1]].map(H)), F.hautS);   // Hutschatten
    else T.clip(r, kurve([[-100, 160, 1], [-56, 178], [0, 172], [56, 180], [100, 166, 1], [100, 250, 1], [-100, 250, 1]].map(H)), F.hautS);                                      // Haarschatten
    l([[-74, 96], [-66, 60], [-52, 34]], 5, F.hautS, { a: 0.2, e: 0.2 });                              // Wangenknochen-Schatten
    for (const s of [-1, 1]) auge(s);
    [22, 35, 48].forEach((u, i) => l([[u - 3, 172 - i * 3], [u - 1, 132], [u + 2, 88 + i * 4]], 5.6, F.narbe, { a: 0.4, e: 0.3 }));   // drei Narben über dem linken Auge (Bild rechts)
    T.linie([[-2, 112], [-7, 96], [-9, 82], [-3, 75], [7, 77]].map((p) => G(p, 8)), 4.6, TINTE, { ref: r, a: 0.1, e: 0.3 });           // Nase: kräftiger Rücken, linke Bildseite
    T.linie([[12, 80], [16, 85], [14, 90]].map((p) => G(p, 8)), 3, F.hautL, { ref: r });
    stoppeln(l, kf);
    mundZeichnen(l);
    haarVorn();
    if (hutAufKopf()) hutZeichnen(([u, v, e]) => { const q = dreh([u * HK, (v - 165) * HK], Z.hutWinkel); return H([q[0], q[1] + 165 + HV + Z.hutHoch, e]); });
  }
  function stoppeln(l, kf) {
    const st = (u, v, s) => { const y = v - kf * Math.max(0, 1 - v / 50); l([[u, y + 3.6], [u + s * 1.6, y - 3.6]], 2.4, F.stoppel, { a: 0.6, e: 0.6 }); };
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) { st(s * (30 + i * 6.2), 4 + i * 6.6 + (i % 2) * 3, s); st(s * (24 + i * 6), 12 + i * 6.4 - (i % 2) * 3, s); }   // Kiefer
      for (let j = 0; j < 4; j++) st(s * (9 + j * 8.5), 65 + (j % 2) * 3.4, s);                        // Oberlippe
      for (let j = 0; j < 3; j++) st(s * (38 + j * 7), 34 + j * 8, s);
    }
    for (let k = -3; k <= 3; k++) { st(k * 6.5, 2 + (Math.abs(k) % 2) * 5, k < 0 ? -1 : 1); if (Math.abs(k) < 3) st(k * 6.5 + 3, 13 - (Math.abs(k) % 2) * 3, 1); }   // Kinn
  }
  function haarVorn() {
    const v = [[[-84, 192], [-95, 70], 34, 0.08], [[-76, 188], [-75, 104], 26, -0.06], [[-90, 174], [-114, 30], 32, 0.12], [[84, 192], [97, 74], 34, -0.08], [[76, 188], [76, 108], 26, 0.06], [[90, 174], [116, 36], 32, -0.12],
      [[-54, 204], [-66, 136], 28, 0.1], [[-30, 208], [-37, 148], 28, 0.12], [[-4, 208], [6, 126], 28, 0.1], [[22, 208], [29, 150], 26, -0.1], [[50, 204], [59, 152], 26, -0.1]];
    const versatz = ([q, z], b) => H([q + si * (Math.abs(b[0]) < 60 ? 40 : 10), z]);
    const polys = v.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map((p) => versatz(p, b)));
    if (!hutAufKopf()) polys.push(kurve([[-88, 166, 1], [-94, 200], [-76, 236], [-36, 254], [0, 258], [36, 254], [76, 236], [94, 200], [88, 166, 1], [70, 198], [30, 206], [0, 202], [-30, 206], [-70, 198]].map((p) => H([p[0] + si * 14, p[1], p[2]]))));
    if (!hutAufKopf()) for (const [b, t, wd, k] of [[[-62, 200], [-116, 222], 54, 0.16], [[-44, 222], [-80, 268], 52, 0.12], [[-8, 232], [-26, 280], 54, 0.1], [[30, 228], [54, 272], 50, -0.1], [[60, 204], [112, 238], 54, -0.16]])
      polys.push(straehne(b, t, wd, k, 3).map((p) => H([p[0] + si * 14, p[1]])));                      // zerzauste Büschel oben, mit der Haube verschmolzen
    const hr = T.form(polys, C.haar, { kontur: 3.6, d: 7, schraff: false });
    const hl = (q, b, f) => T.linie(q.map(([a, z]) => H([a + si * 14, z])), b, f, { ref: hr });
    for (const [a, b] of [[[-88, 162], [-93, 110]], [[88, 162], [94, 114]], [[-30, 186], [-34, 160]], [[24, 186], [27, 162]], [[-2, 190], [3, 150]], [[-58, 186], [-63, 152]]]) hl([a, b], 3.4, F.haarL);
    if (!hutAufKopf()) {
      hl([[-70, 226], [-40, 242], [-8, 246]], 6, F.haarG); hl([[-82, 200], [-78, 214]], 5, F.haarG);                                    // Glanzbogen
      for (const [a, b] of [[[-40, 240], [-36, 212]], [[-10, 248], [-8, 214]], [[20, 246], [22, 214]], [[48, 236], [52, 208]], [[-66, 224], [-62, 204]]]) hl([a, b], 3, F.haarL);
    }
    hl([[-96, 150], [-99, 120]], 4.4, F.haarG);
  }
  function auge(s) {
    const cx = s * 36, cy = 118, ek = 0.8, { hoch, zorn } = Z.braue, by = cy + 26 + hoch * 9, zn = zorn * 9, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 25, by - zn - 3], [cx - s * 5, by + 4 - zn * 0.3], [cx + s * 26, by - 2 + zn * 0.5]]), 8.5, F.braue, { a: 0.8, e: 0.15 });   // Braue: dunkelrot, kräftig
    if (Z.auge === 'bogen') {                                                                         // lachend zu
      T.linie(g([[cx - 24, cy - 4], [cx - 13, cy + 7], [cx, cy + 10], [cx + 13, cy + 7], [cx + 24, cy - 4]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      T.linie(g([[cx + s * 26, cy + 4], [cx + s * 34, cy + 8]]), 2.6, F.hautL); return;
    }
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: [0x1c1210, 0x4a2f22, 0x8a5e44], haut: C.haut, gr: ek });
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
  /** Strohhut wie bei Ruffy (gelb, rotes Band). N bildet Hut-Koordinaten ab (Unterkante der Krone mittig = [0, 165]). */
  function hutZeichnen(N) {
    const n = (q) => q.map(N);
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
  /** Hut in der rechten Hand: die Hand greift die Krone von oben, der Hut hängt darunter. */
  function hutInHand() {
    const w = W.hand_R, o = [w.p[0] - 4, w.p[1] - 236], k = HK * KG, a = 0.12;
    hutZeichnen(([u, v, e]) => { const q = dreh([u * k, (v - 165) * k], a); return [o[0] + q[0], o[1] + q[1], e]; });
  }
  /** Bierkrug aus Holz in der rechten Faust: Henkel läuft durch die Faust, Krug steht aufrecht daneben. */
  function krug() {
    const w = W.hand_R, q0 = dreh([0, -30 * HG], w.a), A = [w.p[0] + q0[0], w.p[1] + q0[1]], M = ([u, v, e]) => { const q = dreh([u, v], 0.1); return [A[0] + q[0], A[1] + q[1], e]; };
    const hk = [[-44, 64], [12, 74], [34, 6], [12, -60], [-44, -52]].map(M);
    T.linie(hk, 24, TINTE, { a: 1, e: 1 }); T.linie(hk, 13, F.holz, { a: 1, e: 1 });                    // Henkel
    const r = T.form([kurve([[-156, -80, 1], [-42, -80, 1], [-38, 76, 1], [-160, 76, 1]].map(M))], C.holz, { d: 16 });
    for (const u of [-132, -104, -76]) T.linie([[u, -78], [u - 1, 74]].map(M), 2.6, 0x4a2c12, { ref: r, a: 0.9, e: 0.9 });               // Dauben
    for (const [a, b] of [[-64, -48], [40, 56]]) { T.clip(r, [[-170, a], [-30, a], [-30, b], [-170, b]].map(M), F.metall); for (const v of [a, b]) T.linie([[-160, v], [-38, v]].map(M), 2.6, 0x4c5260, { ref: r, a: 1, e: 1 }); }
    T.linie([[-146, -40], [-147, 30]].map(M), 6, 0xd9a868, { ref: r });
    const sc = T.flaeche([kurve([[-166, 70], [-158, 98], [-132, 104], [-112, 118], [-84, 108], [-56, 106], [-32, 86], [-34, 66], [-70, 60], [-98, 56], [-134, 62]].map(M))], { farbe: F.schaum, kontur: 5.5 });
    T.clip(sc, kurve([[-60, 104], [-36, 92], [-30, 62], [-80, 58], [-70, 76]].map(M)), 0xd8d2c2);
    T.flaeche([kurve([[-150, 66], [-136, 62], [-134, 30], [-142, 20], [-150, 30]].map(M))], { farbe: F.schaum, kontur: 4 });           // Schaum läuft über
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o), ohne = Z.einarm > 0.5;
    umhangHinten();
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }               // größere Zahl = weiter vorn
    koerper(); hosenVorn();
    for (const s of [-1, 1]) hemd(s);
    for (const s of [-1, 1]) kragen(s);
    schwert(); schaerpe();
    for (const X of lage('hinter')) { arm(X); achsel(X === 'L' ? 1 : -1); }
    for (const s of [-1, 1]) umhangSchulter(s, s > 0 && ohne);
    kopfVorn();
    for (const X of lage('vor')) {
      if (X === 'L' && ohne) continue;
      if (X === 'R' && Z.krug) krug();
      if (X === 'R' && Z.hutHand) hutInHand();
      arm(X); achsel(X === 'L' ? 1 : -1); umhangSchulter(X === 'L' ? 1 : -1);
    }
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'shanks_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.laecheln; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; },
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
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, hutHand: 0, krug: 0 });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
const B = 84;                                                             // Knöchelhöhe über dem Boden
export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [96, B]).stelle('R', [-96, B]).greife('L', [212, 846], 0.06).greife('R', [-212, 846], -0.06); },
  krug(fig, Z, K) {                                                       // rechte Hand hebt den Bierkrug zum Prost, linke Faust in der Hüfte
    K.becken.position.set(8, 901, 0); K.becken.rotation.z = 0.03; K.brust.rotation.z = -0.05; K.hals.rotation.z = 0.02; K.kopf.rotation.z = 0.06;
    fig.stelle('R', [-92, B]).stelle('L', [128, B]);
    fig.greife('R', [-372, 1392], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.krug = 1;
    fig.greife('L', [160, 966], 0.9); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
  },
  hutReichen(fig, Z, K) {                                                 // Hut abgenommen, die rechte Hand hält ihn an der Krone nach vorn unten hin
    K.becken.position.set(-6, 899, 0); K.bauch.rotation.z = 0.03; K.brust.rotation.z = 0.05; K.hals.rotation.z = 0.03; K.kopf.rotation.z = 0.08;
    fig.stelle('R', [-110, B]).stelle('L', [100, B]);
    fig.greife('R', [-316, 946], 0.03); Z.arm.R = 'vor'; Z.hutHand = 1;
    fig.greife('L', [214, 848], 0.06);
  },
  schuetzen(fig, Z, K) {                                                  // breiter Stand, rechte Hand schützend zur Seite ausgestreckt
    K.becken.position.set(14, 884, 0); K.becken.rotation.z = -0.02; K.brust.rotation.z = 0.05; K.kopf.rotation.z = 0.03;
    fig.stelle('R', [-150, B]).stelle('L', [160, B]);
    fig.greife('R', [-468, 1104], null, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
    fig.greife('L', [258, 876], 0.2);
  },
};
