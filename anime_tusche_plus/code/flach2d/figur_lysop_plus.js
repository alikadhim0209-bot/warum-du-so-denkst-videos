// figur_lysop_plus.js – Lysop (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_ruffy_plus.js (dort nichts geändert).
// Fassung East Blue, vor dem Zeitsprung. Merkmale (opwiki „Erscheinung“, gelesen 19.12. und 24.12.): 1,76 m, schwarzes lockiges Haar,
// ca. 13 cm lange Nase, ziemlich dicke Lippen, braunes kariertes Kopftuch mit Zielbrille darüber, braune Latzhose (Oberkörper darunter nackt),
// weißes Tuch um die Hüfte, hellbraune Stiefel, Umhängetasche (darin Munition und die Schleuder), blau-weiß gestreiftes Schweißband am LINKEN
// Unterarm (Bild rechts). Nicht im Wiki, nach Wissen: Tasche gelb mit brauner Klappe, Riemen über die rechte Schulter, Brille dunkler Rahmen mit
// grünlichen Gläsern, Schleuder aus Holz mit schwarzem Gummi, drei Wimpern außen am Auge.
// Körperbau: schlank und schlaksig, keine Muskeln, schmale Schultern, lange Arme; Haut dunkler als Ruffy.
// FARBEN: siehe F. Maßstab wie Ruffy (850 Pixel je Meter, Sohle bei y = −2). API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere.
// Dazu fig.zustand: halte.L/R = 'schleuder' (Schleuder fest in der Faust), zug (andere Hand zieht das Gummi), nase (−1 Bild links … +1 Bild rechts), lidX (ein Auge zu).
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2 = r1, n = 12) => kapsel0(a, b, r1, r2, n);

export const F = {
  haut: 0xd6a274, hautS: 0xa86c44, hautL: 0x6e3c22, hautH: 0xf0c79c, lippe: 0xc88e69, lippeS: 0xa06846,
  hose: 0x8b5a33, hoseS: 0x57331a, hoseL: 0x3d220f, hoseH: 0xb5804f, tuch: 0x82663c, tuchS: 0x54401f, tuchK: 0x4a3516, tuchK2: 0xb08f58,
  schaerpe: 0xf4f0e6, schaerpeS: 0xb9b3a4, schaerpeL: 0x7d776a, stiefel: 0xc79a64, stiefelS: 0x8e6238, stiefelL: 0x5e3c1c, stiefelH: 0xe8c592, sohle: 0x6a4526,
  tasche: 0xd9ad3f, tascheS: 0x9b7420, klappe: 0x9a6a34, klappeS: 0x63401a, gurt: 0x74502a, band: 0xf2f4f8, bandB: 0x2f6fd0,
  brille: 0x4a4850, glas: 0x8fd0c4, glasS: 0x5aa79c, haar: 0x17161d, haarH: 0x565b78, knopf: 0xe0b848, holz: 0x9a6a3a, gummi: 0x2a2426, leder: 0x5a3a22,
  zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, nagel: 0xedc7a4,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xc28a5c, l: F.hautL, g: F.hautH }, lippe: { h: F.lippe, s: F.lippeS, r: 0xb47a56, l: 0x6a3420, g: 0xdfaa86 },
  hose: { h: F.hose, s: F.hoseS, r: 0x744a29, l: F.hoseL, g: F.hoseH }, tuch: { h: F.tuch, s: F.tuchS, r: 0x6d552f, l: 0x35260f, g: 0xb08f58 },
  schaerpe: { h: F.schaerpe, s: F.schaerpeS, r: 0xdad4c6, l: F.schaerpeL, g: 0xffffff }, stiefel: { h: F.stiefel, s: F.stiefelS, r: 0xb0844f, l: F.stiefelL, g: F.stiefelH },
  sohle: { h: F.sohle, s: 0x3f2710, r: 0x573819, l: 0x2a1808, g: 0x8a6238 }, tasche: { h: F.tasche, s: F.tascheS, r: 0xc0952f, l: 0x65470f, g: 0xf5d67a },
  klappe: { h: F.klappe, s: F.klappeS, r: 0x825628, l: 0x3e260d, g: 0xc08e52 }, gurt: { h: F.gurt, s: 0x4a3018, r: 0x614022, l: 0x2e1c0c, g: 0x9a7242 },
  band: { h: F.band, s: 0xb4bccb, r: 0xd6dbe6, l: 0x6f7a90, g: 0xffffff }, brille: { h: F.brille, s: 0x26242a, r: 0x3a383e, l: 0x121014, g: 0x8a8894 },
  haar: { h: F.haar, s: 0x0b0a0f, r: 0x3a3d58, l: F.haarH, g: F.haarH }, knopf: { h: F.knopf, s: 0xa07a1e, r: 0xc99e30, l: 0x6e4a10, g: 0xfff0a0 },
  holz: { h: F.holz, s: 0x5f3d1c, r: 0x7e5429, l: 0x3a240e, g: 0xc8975c },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 220, unterarm: 208, oberschenkel: 370, unterschenkel: 350, boden: 70 };   // eigene Knochenlängen (Ruffy: 220, 206, 364, 348)
const mix = (a, b, t) => a + (b - a) * t;
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Handformen: Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x. f: 4 × [Ansatz, Gelenk 1, Gelenk 2, Spitze], Zeigefinger zuerst
const FAUST = { fl: [[-20, -8], [-31, 16], [-33, 40], [-26, 56], [0, 61], [25, 57], [32, 40], [29, 14], [19, -8]],
  f: [[[21, 44], [22, 58], [21, 64], [20, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-7, 47], [-8, 61], [-8, 67], [-8, 62]], [[-21, 42], [-23, 54], [-23, 60], [-22, 55]]] };
const HAND = {
  locker: { fl: [[-19, -8], [-27, 22], [-28, 50], [-12, 62], [14, 62], [27, 46], [25, 14], [18, -8]],
    f: [[[19, 52], [22, 76], [18, 92], [11, 103]], [[6, 57], [7, 84], [3, 101], [-4, 112]], [[-7, 56], [-8, 80], [-12, 96], [-18, 106]], [[-20, 50], [-23, 69], [-26, 81], [-30, 89]]],
    d: [[20, 14], [38, 36], [38, 62]] },
  offen: { fl: [[-19, -8], [-29, 22], [-30, 50], [-12, 62], [14, 62], [29, 46], [26, 14], [18, -8]],
    f: [[[21, 52], [33, 80], [39, 98], [43, 112]], [[7, 58], [11, 90], [13, 109], [14, 124]], [[-8, 57], [-12, 86], [-15, 104], [-18, 118]], [[-22, 50], [-33, 72], [-39, 86], [-44, 97]]],
    d: [[20, 12], [48, 28], [66, 48]] },
  faust: { ...FAUST, d: [[26, 12], [38, 30], [30, 50]] },
  daumen: { ...FAUST, d: [[24, 16], [52, 30], [80, 38]] },                                               // Faust mit gestrecktem Daumen
};
const FR = [9.4, 9.8, 9.3, 8.1];
const ARMW = [[0, 29], [0.11, 30.5], [0.23, 27], [0.33, 26.5], [0.44, 23.5], [0.516, 22.5], [0.63, 25], [0.76, 22], [0.93, 16.5], [1, 17]];   // dünner Arm ohne Muskeln

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links
const MUND = {
  angeber: { o: [[-50, 58, 1], [-28, 48], [0, 46], [30, 51], [56, 70, 1]], u: [[46, 38], [24, 22], [0, 17], [-24, 21], [-40, 33]], zahn: 'ganz' },   // schiefes Angeber-Grinsen
  grinsen: { o: [[-54, 62, 1], [-28, 50], [0, 46], [28, 50], [54, 62, 1]], u: [[42, 34], [22, 20], [0, 16], [-22, 20], [-42, 34]], zahn: 'ganz' },
  lachen: { o: [[-50, 60, 1], [-26, 53], [0, 51], [26, 53], [50, 60, 1]], u: [[44, 24], [24, -6], [0, -13], [-24, -6], [-44, 24]], zahn: 'oben', kiefer: 15 },
  zu: { linie: [[-30, 46], [-12, 41], [8, 40], [30, 45]] },
  ernst: { linie: [[-26, 40], [0, 43], [26, 39]] },
  wut: { o: [[-40, 44, 1], [-20, 53], [0, 55], [20, 53], [40, 44, 1]], u: [[43, 24, 1], [20, 18], [0, 17], [-20, 18], [-43, 24, 1]], zahn: 'ganz' },
  schrei: { o: [[-34, 48], [-18, 58], [0, 60], [18, 58], [34, 48]], u: [[36, 14], [22, -13], [0, -19], [-22, -13], [-36, 14]], zahn: 'oben', kiefer: 20 },
  traurig: { o: [[-30, 30, 1], [-16, 44], [0, 48], [16, 44], [30, 30, 1]], u: [[18, 27], [0, 31], [-18, 27]], zahn: 'ganz' },
  schreck: { o: [[-32, 46], [-17, 59], [0, 62], [17, 59], [32, 46]], u: [[34, 14], [20, -16], [0, -24], [-20, -16], [-34, 14]], zahn: 'oben', kiefer: 24 },
  klein: { o: [[-20, 46, 1], [0, 47], [20, 46, 1]], u: [[13, 34], [0, 30], [-13, 34]] },
};
const GES = {
  angeber: { mund: 'angeber', auge: 'oval', zorn: 0.12, hoch: 0.35, schief: 0.7, pupille: 1 },
  grinsen: { mund: 'grinsen', auge: 'oval', zorn: 0, hoch: 0.2, pupille: 1 }, lachen: { mund: 'lachen', auge: 'bogen', zorn: 0, hoch: 0.7, pupille: 1 },
  neutral: { mund: 'zu', auge: 'oval', zorn: 0, hoch: 0, pupille: 1 }, ernst: { mund: 'ernst', auge: 'oval', zorn: 0.75, hoch: -0.3, pupille: 1 },
  wut: { mund: 'wut', auge: 'oval', zorn: 1.25, hoch: -0.4, pupille: 0.85 }, schrei: { mund: 'schrei', auge: 'oval', zorn: 1.25, hoch: -0.3, pupille: 0.75 },
  traurig: { mund: 'traurig', auge: 'oval', zorn: -1, hoch: 0.3, pupille: 1.1, traenen: 1 },
  schreck: { mund: 'schreck', auge: 'weit', zorn: -0.5, hoch: 1, pupille: 0.5, schweiss: 1 },
};

export function erstelleLysop(stil, { x = 540, y = 230, massstab = 1 } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'lysop'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  // eigenes Skelett: schmalere Schultern (114 statt 134), längere Unterarme und Beine, Kopf 18 höher als bei Ruffy
  kn('becken', null, [0, 808]); kn('bauch', 'becken', [0, 896]); kn('brust', 'bauch', [0, 1012]); kn('hals', 'brust', [0, 1194]); kn('kopf', 'hals', [0, 1244]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 114, 1150]); kn('unterarm_' + X, 'oberarm_' + X, [s * 114, 930]); kn('hand_' + X, 'unterarm_' + X, [s * 114, 722]);
    kn('oberschenkel_' + X, 'becken', [s * 46, 790]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 46, 420]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 46, 70]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, lidX: { L: 1, R: 1 }, mundAuf: 0, blick: [0, 0], dreh: 0, nase: -1, wind: 0, windY: 0, braue: { hoch: 0, zorn: 0, schief: 0 }, mund: 'angeber', auge: 'oval',
    pupille: 1, traenen: 0, schweiss: 0, hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, halte: { L: null, R: null }, zug: false,
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
  };
  let W = {}, rumpfRef = 0, gabel = null;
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
    const t = Math.min(1, Math.max(0, (p[1] - 838) / 184)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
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
  const knopf = (p, r = 8) => {
    const k = T.form([ellipse(p[0], p[1], r, r * 1.04)], C.knopf, { d: r * 0.4, kontur: 3.2, schraff: false });
    T.clip(k, ellipse(p[0] - r * 0.3, p[1] + r * 0.32, r * 0.27, r * 0.27), 0xfff3c0);
  };

  // ---------- Stiefel und Hosenbein ----------
  function stiefel(s) {
    const X = s > 0 ? 'L' : 'R', k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    T.form([kurve([[-40, -57], [-22, -61], [30, -60], [100, -57], [108, -64], [102, -72, 1], [-34, -72, 1], [-42, -66]].map(fp))], C.sohle, { d: 5, schraff: false, kontur: 6 });
    const o = [mix(k[0], f.p[0], 0.5), mix(k[1], f.p[1], 0.5)];
    const fuss = kurve([[-28, 10], [28, 10], [34, -12], [55, -27], [84, -33], [102, -43], [106, -56], [94, -63], [20, -63], [-28, -63], [-36, -50], [-32, -20]].map(fp));
    const r = T.form([...rohr([o, f.p], [[0, 35], [0.5, 32], [0.85, 28], [1, 29]], 10).polys, fuss], C.stiefel, { d: 14 });
    T.linie([[60, -29], [70, -44], [66, -62]].map(fp), 3, F.stiefelL, { ref: r });                     // Zehenkappe
    T.linie([[-33, -36], [-14, -50], [-9, -62]].map(fp), 2.6, F.stiefelL, { ref: r });                 // Fersennaht
    T.falte(r, [[-27, -2], [0, -11], [29, -6]].map(fp), 11, C.stiefel); T.falte(r, [[-26, 18], [2, 9], [27, 16]].map(fp), 9, C.stiefel);   // Knickfalten am Knöchel
    T.linie([[66, -33], [86, -38], [98, -48]].map(fp), 6, F.stiefelH, { ref: r }); T.linie([[-20, 40], [-22, 16]].map(fp), 5, F.stiefelH, { ref: r });
    for (const u of [-10, 20, 50, 80]) T.linie([[u, -66], [u + 2, -71]].map(fp), 2, 0x2a1808);          // Sohlenprofil
  }
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X].p, w = Z.wind * 5;
    const e = [mix(k[0], f[0], 0.8), mix(k[1], f[1], 0.8)];
    const b = rohr([h, k, e], [[0, 58], [0.25, 54], [0.5, 47], [0.58, 46], [0.8, 45], [0.93, 47], [1, 50 + Math.abs(w)]], 28, 0.22), end = b.an(1, 0), vor = b.an(0.98, 0);
    const d = [end[0] - vor[0], end[1] - vor[1]], poly = b.polys[0].filter((p) => (p[0] - end[0]) * d[0] + (p[1] - end[1]) * d[1] < 0.2);   // gerader Saum statt runder Kappe
    const r = T.form([poly], C.hose, { d: 18 }), A = (t, q) => { const p = b.an(t, q); return [p[0] + w * t * t, p[1]]; };
    for (const [l, br] of [[[A(0.16, -0.7), A(0.24, -0.25), A(0.26, 0.2)], 13], [[A(0.25, 0.75), A(0.32, 0.4), A(0.33, 0.1)], 11],
      [[A(0.5, 0.92), A(0.53, 0.4), A(0.51, -0.1)], 14], [[A(0.56, -0.9), A(0.6, -0.4), A(0.58, 0.05)], 12], [[A(0.47, -0.85), A(0.49, -0.5)], 9],   // Knie
      [[A(0.74, 0.9), A(0.79, 0.45), A(0.78, 0.05)], 12], [[A(0.86, -0.9), A(0.9, -0.4), A(0.89, 0.1)], 12], [[A(0.92, 0.9), A(0.95, 0.5)], 9]]) T.falte(r, l, br, C.hose);
    T.linie([0.04, 0.2, 0.4, 0.6, 0.8, 0.96].map((t) => A(t, s * 0.82)), 2.4, F.hoseL, { ref: r, a: 0.8, e: 0.8 });   // Seitennaht außen
    T.linie([A(0.955, 1), A(0.96, 0), A(0.955, -1)], 2.6, F.hoseL, { ref: r, a: 1, e: 1 });             // Saumnaht
    T.linie([A(0.14, -0.62), A(0.28, -0.68), A(0.4, -0.6)], 6, F.hoseH, { ref: r });
    T.linie([A(0.64, -0.62), A(0.74, -0.64), A(0.82, -0.58)], 5, F.hoseH, { ref: r });
  }

  // ---------- Hand, Schleuder ----------
  const handP = (X) => {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = 1.08 * Z.handGr[X], m = -s * Z.daumen[X];
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    return { P, g, w };
  };
  function hand(X, arm, armLinien) {
    const { P, g, w } = handP(X), c = Z.handBiegung[X];
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = H.fl === FAUST.fl, fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 13 });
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
    if (H === HAND.daumen) T.clip(dr, el([H.d[2][0] + 1, H.d[2][1]], 6, 5), F.nagel);
  }
  /** Schleuder: Griff liegt quer in der Faust (wird vor der Hand gezeichnet, die Finger schließen sich darüber), Gabel auf der Daumenseite. */
  function schleuder(X) {
    const { P } = handP(X), q = (p) => P(p).slice(0, 2);
    const r = T.form([kapsel(q([-50, 40]), q([60, 40]), 9, 9), kapsel(q([58, 40]), q([116, 66]), 8.5, 7), kapsel(q([58, 40]), q([118, 16]), 8.5, 7)], C.holz, { d: 5, kontur: 5.5, schraff: false });
    for (const u of [-44, -38]) T.linie([q([u, 32]), q([u + 2, 48])], 2.4, C.holz.l, { ref: r });
    for (const [a, b] of [[[104, 54], [112, 70]], [[108, 12], [112, 28]]]) T.linie([q(a), q(b)], 7, F.gummi, { a: 1, e: 1 });   // Gummi um die Gabelspitzen gewickelt
    T.linie([q([66, 44]), q([92, 55])], 3, C.holz.g, { ref: r });
    gabel = [q([108, 62]), q([110, 20])];
  }
  function gummi(X) {
    if (!gabel) return;
    const voll = { a: 1, e: 1 }, Y = X === 'L' ? 'R' : 'L', m = [(gabel[0][0] + gabel[1][0]) / 2, (gabel[0][1] + gabel[1][1]) / 2];
    const z = Z.zug ? handP(Y).P([0, 44]).slice(0, 2) : [m[0] + (m[0] - W['hand_' + X].p[0]) * 0.1, m[1] - 62];
    const l = Math.hypot(m[0] - z[0], m[1] - z[1]) || 1, v = [(m[0] - z[0]) / l * 26, (m[1] - z[1]) / l * 26], t = [z[0] + v[0], z[1] + v[1]];   // Lederstück schaut vor der Faust heraus
    for (const g of gabel) { T.linie([g, t], 7.5, TINTE, voll); T.linie([g, t], 4, 0x4a4246, voll); }
    T.flaeche([ellipse(t[0] - v[0] * 0.3, t[1] - v[1] * 0.3, 16, 11, Math.atan2(v[1], v[0]))], { farbe: F.leder, kontur: 4 });
    gabel = null;
  }

  // ---------- Arm ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    if (Z.halte[X] === 'schleuder') schleuder(X);
    hand(X, rohr([a, e, h], ARMW, 28, 0.3).polys, (r) => {
      const l = (p, w, f = F.hautL) => T.linie(p, w, f, { ref: r });
      l([U(0.02, -11), U(0.05, 0), U(0.03, 11)], 3); l([O(0.93, 14), O(0.98, 20), U(0.05, 17)], 2.6);    // Ellbogen
      l([O(0.3, -14), O(0.5, -11), O(0.7, -13)], 2.2); l([U(0.2, 12), U(0.45, 9), U(0.6, 3)], 2.4);     // dünner Arm: nur feine Sehnen
      l([U(0.93, 9), U(0.97, 13), U(1.0, 9)], 2.6);                                                    // Handgelenkknöchel
      const z = X === 'R' ? 1 : -0.3; l([O(0.06, 12 * z), O(0.16, 21 * z), O(0.28, 21 * z)], 6, F.hautH);   // Glanz auf der Schulter
    });
    if (X === 'L') {                                                                                    // Schweißband, blau-weiß gestreift, linker Unterarm
      const b = T.form([kurve([U(0.6, -25, 1), U(0.6, 25, 1), U(0.87, 22, 1), U(0.87, -22, 1)])], C.band, { d: 6, kontur: 5, schraff: false });
      for (const t of [0.655, 0.735, 0.815]) T.linie([U(t, -27), U(t, 27)], 10, F.bandB, { ref: b, a: 1, e: 1 });
      T.linie([U(0.6, -25), U(0.735, -26), U(0.87, -22)], 2.4, 0x1c3f7c, { ref: b, a: 1, e: 1 });
    }
    // Schulter: Haut ohne Strich in den Rumpf, feine Achselfalte
    if (rumpfRef) {
      T.clip(rumpfRef, kurve(R([[s * 92, 1198], [s * 134, 1198], [s * 136, 1132], [s * 104, 1124], [s * 90, 1152]])), F.haut);
      T.linie(R([[s * 100, 1176], [s * 103, 1154], [s * 109, 1132]]), 2.6, F.hautL, { a: 0.2, e: 0.2 });
      traeger(s);
    }
    if (Z.halte[X]) gummi(X);
  }

  // ---------- Rumpf, Latzhose, Schärpe, Tasche ----------
  function koerper() {
    const at = Z.atem * 5, h = [[30, 1252], [32, 1214], [58, 1198], [100, 1184], [124, 1160], [122, 1108], [104 + at, 1060], [92 + at * 0.6, 990], [82, 910], [82, 850], [86, 806]];
    const r = rumpfRef = T.form([kurve(R([...h, ...sp(h, -1).reverse()]))], C.haut, { d: 18 }), k = W.kopf;
    const ks = kurve([[-78, 60], [-64, 6], [-36, -30], [0, -44], [40, -36], [74, 0], [84, 60]]).map(([u, v]) => { const q = dreh([u * 1.04, v * 1.04], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);                                             // Kinnschatten auf dem Hals
    T.clip(r, ab(0), F.hautS); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), F.hautS);
    const l = (p, w, f = F.hautL) => T.linie(R(p), w, f, { ref: r });
    for (const s of [-1, 1]) {
      const m = (p, w) => l(sp(p, s), w);
      m([[12, 1176], [40, 1172], [78, 1182], [104, 1178]], 3.6); m([[22, 1236], [15, 1204], [8, 1182]], 2.8);   // Schlüsselbein, Halsmuskel
      m([[66, 1086 - at], [84, 1078 - at], [102, 1090]], 2.6);                                         // flache Brust, keine Muskeln
      for (const i of [0, 1, 2]) m([[96 - i * 4, 1040 - i * 26], [80 - i * 3, 1032 - i * 26]], 2.4);     // Rippen
    }
    l([[0, 1168], [1, 1140], [0, 1118]], 3);
    l([[-60, 1148], [-46, 1153], [-30, 1150]], 6, F.hautH);
  }
  const BUND = [[-90, 902, 1], [0, 896], [90, 902, 1], [97, 840], [102, 790], [60, 742], [14, 712], [0, 708], [-14, 712], [-60, 742], [-102, 790], [-97, 840]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    const l = (q, w, f = F.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[2, 880], [5, 790], [1, 712]], 4.2, TINTE); l([[16, 838], [17, 784], [4, 750]], 2.4);            // Schritt
    for (const s of [-1, 1]) { l(sp([[52, 846], [60, 806], [97, 792]], s), 3.4); l(sp([[56, 846], [65, 812], [98, 800]], s), 2, F.hoseH); l(sp([[14, 752], [38, 762], [58, 780]], s), 3); }   // Taschen, Falten
  }
  function latz() {
    const a = Z.atem * 3;
    const r = T.form([kurve(R([[-58, 1110, 1], [0, 1104], [58, 1110, 1], [62 + a, 1040], [70, 968], [92, 934], [94, 898, 1], [-94, 898, 1], [-92, 934], [-70, 968], [-62 - a, 1040]]))], C.hose, { d: 15 });
    const l = (q, w, f = F.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o }), voll = { a: 1, e: 1 };
    l([[-52, 1100], [0, 1094], [52, 1100]], 2.4, F.hoseL, voll);                                       // Saum oben
    for (const s of [-1, 1]) l(sp([[53, 1100], [56, 1040], [64, 968], [86, 932]], s), 2.2, F.hoseL, voll);
    const t = T.form([kurve(R([[-34, 1060, 1], [34, 1060, 1], [36, 1000], [30, 978], [0, 968], [-30, 978], [-36, 1000]]))], C.hose, { d: 5, kontur: 3.4, schraff: false });   // Brusttasche
    T.linie(R([[-30, 1050], [0, 1047], [30, 1050]]), 2.2, F.hoseL, { ref: t, ...voll });
    T.falte(r, R([[60, 1030], [46, 1008], [42, 984]]), 11, C.hose); T.falte(r, R([[-66, 990], [-50, 968], [-44, 944]]), 11, C.hose); T.falte(r, R([[80, 940], [60, 926], [40, 924]]), 10, C.hose);
    l([[-50, 1090], [-52, 1040], [-56, 1000]], 5.5, F.hoseH);
  }
  /** Träger der Latzhose: vom Latz über die Schulter, Messingknopf am Latz. */
  function traeger(s) {
    const r = T.form([kurve(R([[s * 36, 1096, 1], [s * 62, 1098, 1], [s * 76, 1150], [s * 92, 1196, 1], [s * 66, 1206, 1], [s * 52, 1150]]))], C.hose, { d: 6, kontur: 5.5, schraff: false });
    T.linie(R([[s * 44, 1104], [s * 58, 1150], [s * 72, 1200]]), 2, F.hoseL, { ref: r, a: 1, e: 1 });
    knopf(rumpf([s * 49, 1104]));
  }
  function schaerpe() {
    const w = Z.wind * 14;
    const e = (pts) => T.form([kurve(pts.map(([u, v, c]) => { const p = rumpf([u, Math.max(v, 840)]); return [p[0] + w * ((872 - v) / 110) ** 2, p[1] - Math.max(0, 840 - v), c]; }))], C.schaerpe, { d: 7, kontur: 5.5, schraffFarbe: 0x6a6658 });
    const e1 = e([[-92, 876], [-66, 870], [-56, 800], [-62, 752, 1], [-90, 764, 1], [-96, 820]]), e2 = e([[-104, 874], [-84, 868], [-92, 812], [-112, 776, 1], [-128, 796, 1], [-116, 836]]);   // hängende Enden
    T.falte(e1, [[-78, 860], [-74, 820], [-78, 780]].map(([u, v]) => { const p = rumpf([u, 840]); return [p[0], p[1] - (840 - v)]; }), 9, C.schaerpe);
    const r = T.form([kurve(R([[-96, 910, 1], [0, 902], [96, 910, 1], [100, 852, 1], [0, 842], [-100, 852, 1]]))], C.schaerpe, { d: 12, schraffFarbe: 0x6a6658 });
    const fa = (q, b) => T.falte(r, R(q), b, C.schaerpe);
    fa([[-80, 894], [-30, 884], [30, 886], [86, 896]], 8); fa([[-60, 866], [0, 858], [70, 864]], 7); fa([[40, 904], [60, 880], [90, 870]], 9);
    const k = T.form([kurve(R([[-100, 898], [-78, 904], [-62, 884], [-66, 858], [-90, 850], [-106, 870]]))], C.schaerpe, { d: 6, kontur: 5, schraffFarbe: 0x6a6658 });   // Knoten
    T.linie(R([[-94, 890], [-82, 876], [-74, 862]]), 2.6, F.schaerpeL, { ref: k }); T.linie(R([[-86, 896], [-72, 884]]), 2.4, F.schaerpeL, { ref: k });
    void e2;
  }
  function tasche() {
    const B = (l) => l.map(([u, v, c]) => [...an('becken', [u, v]), c]), frei = Z.halte.L !== 'schleuder' && Z.halte.R !== 'schleuder';
    if (frei) {                                                                                         // Schleuder steckt in der Tasche, Gabel schaut heraus
      const q = (p) => an('becken', p), r = T.form([kapsel(q([104, 850]), q([90, 934]), 8, 6.5), kapsel(q([112, 850]), q([132, 930]), 8, 6.5)], C.holz, { d: 4, kontur: 5, schraff: false });
      for (const [a, b] of [[[86, 916], [98, 920]], [[124, 912], [136, 916]]]) T.linie([q(a), q(b)], 7, F.gummi, { a: 1, e: 1 });
      T.linie([q([92, 918]), q([110, 880]), q([130, 914])], 4, F.gummi, { a: 1, e: 1 }); void r;
    }
    const g = T.form([[...R([[-60, 1206], [-40, 1212]]), ...B([[86, 868], [66, 858]])]], C.gurt, { d: 5, kontur: 5.5, schraff: false });   // Riemen von der rechten Schulter zur linken Hüfte
    T.linie([rumpf([-48, 1200]), rumpf([-14, 1100]), rumpf([30, 980]), an('becken', [74, 866])], 1.8, 0xc9a56a, { ref: g, a: 1, e: 1 });
    const r = T.form([kurve(B([[54, 872, 1], [150, 866, 1], [157, 800], [148, 752], [104, 738], [62, 750], [51, 800]]))], C.tasche, { d: 11 });
    T.linie(B([[60, 760], [104, 748], [144, 760]]), 2.2, C.tasche.l, { ref: r, a: 0.8, e: 0.8 });
    const k = T.form([kurve(B([[54, 874, 1], [150, 868, 1], [154, 822], [104, 796], [55, 824]]))], C.klappe, { d: 8, kontur: 5 });
    T.linie(B([[60, 826], [104, 804], [149, 824]]), 2, C.klappe.g, { ref: k, a: 0.8, e: 0.8 });
    T.linie(B([[64, 864], [100, 860], [130, 858]]), 5, C.klappe.g, { ref: k });
    knopf(an('becken', [104, 812]), 7);
  }

  // ---------- Kopf ----------
  const KG = 1.04;                                                                                     // Kopfgröße
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar/Tuch
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 76 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 14, v, e]);
  }
  function kopfHinten() {                                                                              // lockiges Haar quillt hinten unter dem Kopftuch hervor
    const L = [[78, 152, 24], [97, 124, 26], [106, 92, 27], [104, 58, 27], [92, 26, 26], [72, 2, 24], [48, -14, 21]];
    const alle = [...L.map(([u, v, r], i) => [-u - (i % 2) * 4, v + 3, r + 1, i]), ...L.map(([u, v, r], i) => [u, v, r, i + 3])];
    const h = ([u, v, r, i]) => { const p = H([u - si * 28 + Z.wind * 10 * (1 + 0.3 * Math.sin(i * 2.1)), v + Z.windY * 8]); return [p[0], p[1], r * KG]; };
    const r = T.form([...alle.map((c) => { const [x0, y0, rr] = h(c); return ellipse(x0, y0, rr, rr); }), ellipse(...H([-si * 28, 104]).slice(0, 2), 86 * KG, 100 * KG)], C.haar, { kontur: 6, d: 8, schraff: false });
    for (const c of alle) {                                                                            // Lockenbögen mit Glanz
      const [x0, y0, rr] = h(c), s = Math.sign(c[0]);
      T.linie([[x0 - rr * 0.55, y0 + rr * 0.25], [x0 - rr * 0.2, y0 + rr * 0.62], [x0 + rr * 0.3, y0 + rr * 0.55]], 4.2, F.haarH, { ref: r });
      T.linie([[x0 + s * rr * 0.1, y0 - rr * 0.5], [x0 + s * rr * 0.5, y0 - rr * 0.2], [x0 + s * rr * 0.45, y0 + rr * 0.2], [x0 + s * rr * 0.1, y0 + rr * 0.15]], 2.6, 0x3a3d58, { ref: r });
    }
    const wv = (l) => l.map(([u, v, e]) => H([u - si * 30 + Z.wind * 16 * ((150 - v) / 80), v + Z.windY * 10 * ((150 - v) / 80), e]));   // Zipfel des Kopftuchs (Knoten hinten)
    const z = T.form([kurve(wv([[84, 156], [116, 146], [142, 108, 1], [116, 118], [92, 134]])), kurve(wv([[84, 146], [104, 118], [118, 74, 1], [98, 94], [84, 122]]))], C.tuch, { d: 5, kontur: 5, schraff: false });
    T.linie(wv([[92, 146], [116, 132], [134, 112]]), 2.4, F.tuchK, { ref: z }); T.linie(wv([[90, 132], [102, 108], [112, 84]]), 2.4, F.tuchK, { ref: z });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                         // Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 22, v]));
      const r = T.form([kurve(o([[68, 130], [84, 140], [96, 130], [94, 106], [82, 86], [70, 88]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[76, 128], [87, 128], [86, 108], [78, 100]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 14 + (MUND[Z.mund]?.kiefer ?? 0);
    const um = [[0, -6 - kf], [22, -3 - kf * 0.95], [46, 14 - kf * 0.6], [66, 48], [78, 92], [81, 140], [78, 188], [56, 224], [0, 234]];   // längliches Gesicht, schmales Kinn
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 18 : 7), v])))], C.haut, { d: 14 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-100, 142, 1], [-50, 152], [0, 155], [50, 152], [100, 142, 1], [100, 240, 1], [-100, 240, 1]].map(H)), F.hautS);   // Schatten unter dem Kopftuch
    const nz = nasenLage();
    T.clip(r, kapsel([nz.a[0] + 8, nz.a[1] - 13], [nz.b[0] + 8, nz.b[1] - 13], 13, 12), F.hautS);        // Schlagschatten der Nase auf der Wange
    for (const s of [-1, 1]) auge(s);
    mundZeichnen(l, r);
    nase(nz);
    for (const s of [-1, 1]) {                                                                         // kleine Locken an den Schläfen
      const c = [[81, 152, 10], [85, 136, 8]].map(([u, v, rr]) => { const p = H([s * u, v]); return ellipse(p[0], p[1], rr * KG, rr * KG); });
      const hr = T.form(c, C.haar, { kontur: 3.4, d: 4, schraff: false }), p = H([s * 80 - 4, 154]); T.linie([[p[0] - 5, p[1] - 2], [p[0], p[1] + 4], [p[0] + 6, p[1] + 1]], 3, F.haarH, { ref: hr });
    }
    kopftuch();
    if (Z.schweiss > 0) for (const [u, v, g] of [[70, 150, 1], [84, 112, 0.75], [-76, 132, 0.8]]) {     // Angstschweiß
      const q = (a, b) => G([u + a * g, v + b * g]), t = T.flaeche([kurve([[...q(0, 15), 1], q(7.5, -1), q(0, -9), q(-7.5, -1)])], { farbe: 0xbfe4fb, kontur: 3 });
      T.linie([q(-3, 2), q(-2.5, -4)], 2.6, 0xffffff, { ref: t });
    }
  }
  const nasenLage = () => {                                                                             // lange gerade Nase: ragt zur Seite (Z.nase), dazwischen verkürzt
    const n = Math.max(-1, Math.min(1, Z.nase)), k = Math.abs(n);
    return { a: G([n * 4, 91], 6).slice(0, 2), b: G([n * 106, 91 - 15 * k - 28 * (1 - k)], 6).slice(0, 2), n };
  };
  function nase({ a, b }) {
    const pl = kapsel(a, b, 12.5, 11, 12), r = T.form([pl], C.haut, { kontur: 0, d: 7, schraff: false });
    T.linie([pl[25], ...pl.slice(0, 13), pl[13]], 5.4, TINTE, { a: 0.25, e: 0.25, n: 2 });               // Kontur nur an den Seiten und um die Spitze, Wurzel offen
    const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d) || 1, u = [d[0] / L, d[1] / L], q = (t, w) => [a[0] + u[0] * L * t - u[1] * w * Math.sign(u[0] || -1), a[1] + u[1] * L * t + u[0] * w * Math.sign(u[0] || -1)];
    T.linie([q(0.3, 5), q(0.6, 5.5), q(0.86, 4)], 4, F.hautH, { ref: r });                           // Glanz auf dem Nasenrücken
    T.linie([q(0.82, -7), q(0.9, -4), q(0.94, -7)], 2.4, F.hautL, { ref: r });                             // Nasenloch
  }
  function kopftuch() {
    const hh = (q) => q.map(H);
    const r = T.form([kurve(hh([[-86, 158, 1], [-93, 196], [-84, 232], [-56, 256], [0, 266], [56, 256], [84, 232], [93, 196], [86, 158, 1], [48, 166], [0, 169], [-48, 166]]))], C.tuch, { d: 15, schraffFarbe: 0x35260f });
    const voll = { a: 1, e: 1 }, kl = (q, b, f) => T.linie(hh(q), b, f, { ref: r, ...voll });
    for (let i = -4; i <= 4; i++) { kl([[i * 21 - 3, 156], [i * 24.5 - 3, 212], [i * 20 - 3, 268]], 6, F.tuchK); kl([[i * 21 + 6, 156], [i * 24.5 + 6, 212], [i * 20 + 6, 268]], 1.8, F.tuchK2); }   // Karo längs
    for (const v of [176, 198, 220, 240, 256]) { kl([[-98, v - 8], [0, v + 2], [98, v - 8]], 6, F.tuchK); kl([[-98, v + 1], [0, v + 11], [98, v + 1]], 1.8, F.tuchK2); }   // Karo quer
    kl([[-84, 164], [-46, 171], [0, 174], [46, 171], [84, 164]], 2.4, 0x35260f);                         // Saum an der Stirn
    T.falte(r, hh([[-70, 240], [-78, 214], [-76, 190]]), 9, C.tuch);
    // Zielbrille auf dem Kopftuch: Band, Rahmen, zwei Gläser
    T.clip(r, kurve(hh([[-96, 196, 1], [-60, 206], [0, 210], [60, 206], [96, 196, 1], [96, 214, 1], [60, 224], [0, 228], [-60, 224], [-96, 214, 1]])), 0x2c2a30);
    const b = T.form([kurve(hh([[-64, 198], [-66, 222], [-46, 240], [-14, 238], [0, 230], [14, 238], [46, 240], [66, 222], [64, 198], [42, 184], [12, 189], [0, 197], [-12, 189], [-42, 184]]))], C.brille, { d: 7, kontur: 5.5, schraff: false });
    T.linie(hh([[-56, 228], [-40, 236], [-18, 234]]), 3, C.brille.g, { ref: b });
    for (const s of [-1, 1]) {
      const c = H([s * 34, 212]), g = T.flaeche([ellipse(c[0], c[1], 23 * KG, 19 * KG)], { farbe: F.glas, kontur: 3.4 });
      T.clip(g, ellipse(c[0] + 5, c[1] - 9, 24 * KG, 17 * KG), F.glasS);
      T.linie([[c[0] - 13, c[1] + 2], [c[0] - 4, c[1] + 12]], 5, 0xffffff, { ref: g }); T.linie([[c[0] - 5, c[1] - 3], [c[0] + 1, c[1] + 4]], 2.6, 0xffffff, { ref: g });
    }
  }
  function auge(s) {
    const X = s > 0 ? 'L' : 'R', cx = s * 34, cy = 118, off = Math.max(0, Math.min(1.15, Z.lid * Z.lidX[X])), { zorn } = Z.braue, hoch = Z.braue.hoch + (s > 0 ? Z.braue.schief ?? 0 : 0);
    const by = 149 + hoch * 9, zn = zorn * 10, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 22, by - zn - 5], [cx - s * 3, by + 6 - zn * 0.3], [cx + s * 24, by - 2 + zn * 0.5]]), 12.5, F.haar, { a: 0.6, e: 0.2 });   // dicke, gebogene Braue
    if (Z.auge === 'bogen' || off < 0.08) {                                                           // lachend zu (Bogen hoch) oder Blinzeln (Bogen runter)
      const k = Z.auge === 'bogen' ? 14 : -8, y0 = Z.auge === 'bogen' ? cy - 4 : cy - 8;
      T.linie(g([[cx - 21, y0], [cx - 12, y0 + k * 0.8], [cx, y0 + k], [cx + 12, y0 + k * 0.8], [cx + 21, y0]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      for (const a of [0.45, 0.9]) T.linie(g([[cx + s * 20, y0 + 1], [cx + s * (20 + 9 * Math.cos(a)), y0 + 1 + 9 * Math.sin(a) * Math.sign(k)]]), 3.2, TINTE, { a: 0.9, e: 0.2 });
      return;
    }
    const rx = 19.5, ry = 23.5 * (Z.auge === 'weit' ? 1.14 : 1), ps = [];
    for (let i = 0; i < 40; i++) {                                                                    // Oval, oben vom Lid beschnitten; Wut zieht das Lid innen herunter
      const a = i / 40 * Math.PI * 2, u = cx + rx * Math.cos(a), innen = (cx - u) * s / rx;           // +1 = Nasenseite
      const lid = cy - ry + 2 * ry * Math.min(1, off) - (zorn > 0 ? zorn * (8 + 10 * innen) : 0) - (zorn < 0 ? -zorn * 8 * Math.max(0, -innen) : 0);
      ps.push([u, Math.min(cy + ry * Math.sin(a), Math.max(cy - ry + 3, off >= 1 && !zorn ? 1e4 : lid))]);
    }
    const r = T.flaeche([g(ps)], { farbe: 0xfffdf8, kontur: 3.4 });
    T.clip(r, kurve(g([[cx - 26, cy + 38, 1], [cx + 26, cy + 38, 1], [cx + 23, cy + 15], [cx, cy + 18], [cx - 23, cy + 15]])), 0xcfd3e4);   // Lidschatten im Weiß
    const px = cx + Z.blick[0] * 10, pr = 7.8 * Z.pupille, lidP = cy - ry + 2 * ry * Math.min(1, off) - (zorn > 0 ? zorn * (8 + 10 * Math.max(0, (cx - px) * s / rx)) : 0), py = Math.min(cy + Z.blick[1] * 12, lidP - pr * 0.45);   // die Pupille rutscht nie unter das Lid (sonst weiße Augen)
    T.clip(r, g(ellipse(px, py, pr, pr * 1.08)), TINTE); T.clip(r, g(ellipse(px - pr * 0.32, py + pr * 0.36, pr * 0.27, pr * 0.27)), 0xffffff);
    T.linie(g(ps.filter((_, i) => i <= 20 && i % 4 === 0)), 6.5, TINTE, { a: 0.3, e: 0.3 });           // kräftiger Lidstrich
    for (const a of [0.42, 0.85, 1.25]) {                                                              // drei Wimpern außen oben
      const p0 = [cx + s * rx * Math.cos(a), Math.min(cy + ry * Math.sin(a), ps[10][1] + 2)];
      T.linie(g([p0, [p0[0] + s * 9 * Math.cos(a - 0.15), p0[1] + 9 * Math.sin(a - 0.15)]]), 3.2, TINTE, { a: 0.9, e: 0.15 });
    }
    T.linie(g([[cx - 12, cy - ry - 5], [cx, cy - ry - 8], [cx + 12, cy - ry - 5]]), 2.2, F.hautL);     // Unterlid
    if (Z.traenen > 0) {
      const n = 92 * Z.traenen, t = T.flaeche([kurve(g([[cx - 8, cy - 20], [cx + 8, cy - 20], [cx + 10, cy - n * 0.65], [cx + 6, cy - n], [cx - 6, cy - n], [cx - 10, cy - n * 0.65]]))], { farbe: 0xbfe4fb, kontur: 3 });
      T.linie(g([[cx - 3, cy - 28], [cx - 4, cy - n * 0.85]]), 3.6, 0xffffff, { ref: t });
    }
  }
  function mundZeichnen(l, gr) {
    let M = MUND[Z.mund] ?? MUND.angeber; const m = Z.mundAuf, strich = !!M.linie, ab = ([a, b, e]) => [a, b - 6, e], gm = (q) => q.map((p) => G(p));
    if (strich && m < 0.06) {                                                                          // geschlossener Mund: dicke Lippen um die Mundlinie
      const li = M.linie.map(ab), a = li[0], b = li[li.length - 1], my = (a[1] + b[1]) / 2, mx = (a[0] + b[0]) / 2, in0 = li.slice(1, -1);
      const lp = T.form([kurve(gm([[a[0], a[1], 1], ...in0, [b[0], b[1], 1], [b[0] * 0.6, b[1] - 12], [mx, my - 17], [a[0] * 0.6, a[1] - 12]])),
        kurve(gm([[a[0], a[1], 1], ...in0, [b[0], b[1], 1], [b[0] * 0.5, b[1] + 4.5], [mx, my + 5], [a[0] * 0.5, a[1] + 4.5]]))], C.lippe, { kontur: 3.4, d: 5, schraff: false });
      T.linie(gm(li), 4.6, TINTE, { a: 0.5, e: 0.5 }); T.linie(gm([[mx - 9, my - 10], [mx + 2, my - 11.5]]), 2.6, C.lippe.g, { ref: lp });
      return;
    }
    if (strich) M = MUND.klein;
    const o = M.o.map(ab), u = M.u.map(ab).map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 24, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const lp = T.form([kurve([...o.map(([a, b, e]) => [a * 1.08 + Math.sign(a) * 2, b + 6.5, e]), ...u.map(([a, b, e]) => [a * 1.1, b - 11, e])]).map((p) => G(p))], C.lippe, { kontur: 4.2, d: 5, schraff: false });   // dicke Lippen als Ring
    const uy0 = Math.min(...u.map((p) => p[1])); T.linie(gm([[-14, uy0 - 6], [0, uy0 - 8], [14, uy0 - 6]]), 3, C.lippe.g, { ref: lp });
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 3 });
    const uy = uy0, oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x) => mix(oy, uy, 0.5) + (o[x < 0 ? 0 : o.length - 1][1] - oy) * (x / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.8, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.8]) T.linie([G([t * b, oy + 22]), G([t * b * 0.94, uy - 6])], 2.2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-26, uy - 16], [0, uy + 14 + m * 6], [26, uy - 16], [0, uy - 30]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 10], [b * 0.55, oy - 13], [0, oy - 17], [-b * 0.55, oy - 13], [-b, o[0][1] - 10]], F.zahn);
    }
    if (Z.mund === 'angeber' || Z.mund === 'grinsen' || Z.mund === 'lachen') T.linie(gm([[60, 78], [68, 68], [66, 56]]), 3.8, TINTE, { ref: gr });   // Lachfalte (Bild rechts; links steht die Nase)
    void l;
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne(); gabel = null; rumpfRef = 0;
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o).sort((a, b) => (Z.halte[b] ? 1 : 0) - (Z.halte[a] ? 1 : 0));   // der Arm mit der Schleuder zuerst, die ziehende Hand liegt darüber
    for (const X of lage('ganz_hinten')) arm(X);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { stiefel(s); hosenbein(s); }             // größere Zahl = weiter vorn
    koerper(); hosenVorn(); latz();
    for (const s of [-1, 1]) traeger(s);
    schaerpe(); tasche();
    for (const X of lage('hinter')) arm(X);
    kopfVorn();
    for (const X of lage('vor')) arm(X);
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'lysop_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n]; Object.assign(Z, { mund: g.mund, auge: g.auge, braue: { hoch: g.hoch, zorn: g.zorn, schief: g.schief ?? 0 }, pupille: g.pupille, traenen: g.traenen ?? 0, schweiss: g.schweiss ?? 0 }); return fig; },
    /** Hand X zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const [t1, t2] = ik(W['oberarm_' + X].p, ziel, MASSE.oberarm, MASSE.unterarm, knick);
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
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 808, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 },
    halte: { L: null, R: null }, zug: false, nase: -1, lidX: { L: 1, R: 1 }, dreh: 0, blick: [0, 0] });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
export const POSEN = {
  stehen(fig) { fig.stelle('L', [80, 70]).stelle('R', [-80, 70]).greife('L', [172, 742], 0.12).greife('R', [-172, 742], -0.12); },
  angeber(fig, Z, K) {                                                  // Daumen auf die eigene Brust, andere Faust in der Hüfte, Brust raus
    K.becken.position.set(8, 804, 0); K.becken.rotation.z = 0.04; K.bauch.rotation.z = -0.03; K.brust.rotation.z = -0.05; K.hals.rotation.z = 0.02; K.kopf.rotation.z = -0.07;
    fig.stelle('L', [104, 70]).stelle('R', [-112, 70]);
    fig.greife('R', [-116, 868], -0.9); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor';
    fig.greife('L', [78, 1012], Math.PI); sanft(K, 'L'); Z.hand.L = 'daumen'; Z.daumen.L = -1; Z.arm.L = 'vor';
  },
  zielen(fig, Z, K) {                                                   // zielt schräg nach oben: Schleuder fest in der linken Faust, rechte Hand zieht das Gummi zur Brust
    K.becken.position.set(-130, 796, 0); K.becken.rotation.z = -0.03; K.brust.rotation.z = -0.06; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.08;
    fig.stelle('L', [-16, 70]).stelle('R', [-272, 70]); Z.bein = { L: 1, R: 0 };
    fig.greife('L', [352, 1318], 2.0, { knick: -1 }); Z.hand.L = 'faust'; Z.daumen.L = -1; Z.halte.L = 'schleuder'; Z.arm.L = 'vor';
    fig.greife('R', [-140, 1030], 2.0, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.zug = true;
    Z.dreh = 0.42; Z.nase = 1; Z.blick = [0.7, 0.35]; Z.lidX.R = 0;
  },
  angst(fig, Z, K) {                                                    // Knie zusammen, ein Arm schützend vor der Brust, andere Hand abwehrend erhoben
    K.becken.position.set(0, 793, 0); K.bauch.rotation.z = -0.03; K.brust.rotation.z = -0.05; K.hals.rotation.z = -0.04; K.kopf.rotation.z = -0.08;
    fig.stelle('L', [156, 70], 0, -1).stelle('R', [-156, 70], 0, 1); Z.fuss = { L: -0.7, R: -0.7 };
    fig.greife('R', [6, 1036], -2.6); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor';
    fig.greife('L', [238, 1296], 3.0, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.daumen.L = -1; Z.arm.L = 'vor';
  },
  winken(fig, Z, K) {                                                   // Gewicht auf dem rechten Bein, linke Hand winkt neben dem Kopf
    K.becken.position.set(-10, 804, 0); K.becken.rotation.z = -0.04; K.brust.rotation.z = 0.06; K.kopf.rotation.z = 0.04;
    fig.stelle('R', [-78, 70]).stelle('L', [108, 70]).greife('R', [-184, 746], -0.1);
    fig.greife('L', [350, 1392], 2.9, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.daumen.L = -1; Z.arm.L = 'vor';
  },
};
