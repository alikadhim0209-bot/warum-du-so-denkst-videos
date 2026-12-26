// figur_ruffygear5_plus.js – Ruffy Gear 5 (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Zusatzdatei, Ruffy 17/19 unverändert.
// Export: erstelleRuffyGear5(stil, { x, y, massstab, hut = false, dampf = 1, zustandKoerper = null }).
// Aussehen (Wiki „Gear Fifth“, Wano): weißes, nach oben wehendes Haar, weiße Kleidung (Kimono-Look aus Wano, Obi, Hose, Kragen alles weiß mit blaugrauen Schatten),
//   Dampfwolke wie ein Schal um Hals und Schultern, riesiges lachendes Gesicht mit Kringel-Augen (Spiralen), Gummi-Körper. X-Narbe bleibt (Brustausschnitt). hut false: Hut hängt im Nacken / ist abgelegt.
// Dampf: fig.zustand.dampf (0..1 Stärke der Wolke) und fig.zustand.dampfT (Zeit; die Wolke wabert und zieht in Wind-Richtung) → aktualisiere() zeichnet neu.
// fig.zustand.faust (Standard 1) = Größe der „vorn“-Faust: riesenfaust-Pose setzt 3; bis ca. 6 nutzbar (Faust wird stufenlos größer, Arm bleibt am Körper).
// Posen: stehen (locker, Kopf leicht im Nacken), lachen (steht, Kopf zurück, Hände am Bauch), lachen_liegt (liegt auf dem Rücken und lacht), springen (Sprung, Arme hoch),
//   riesenfaust (Ausfallschritt, linker Arm streckt die riesige Faust zur Kamera), dazu kampf, pistole, schrei, winken, am_boden, knien_halten, zaehlen.
// Gesichter: lachen (Kringel-Augen + großes Lachen, Standard), grinsen (Kringel + Grinsen), lachen_zu (Bogen-Augen), neutral, ernst, wut, schrei, traurig, schreck.
// FARBEN: Haar f5f5fb (Schatten bcc4de) · Kleidung f6f6f8 (Schatten bcc2d4, Linie 7e849c) · Haut f3c69c · Dampf ffffff (Schatten c9d0e6).
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, glied as glied0, kapsel as kapsel0 } from './form2d.js';
const glied = (a, b, ws, k = 16, ti = [1, 1]) => glied0(a, b, ws, k, ti), kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const F = {
  haut: 0xf3c69c, hautS: 0xcf8e63, hautL: 0x8a4a2c, hautH: 0xfde2c4, weste: 0xd62b2b, westeS: 0x8d1520, westeI: 0x6e0f1a, westeH: 0xf0645a,
  hose: 0x3f76c6, hoseS: 0x264a8c, hoseL: 0x18315f, hoseH: 0x79a6e6, um: 0xe3ecf6, umS: 0xa5bad6, umL: 0x6d83a8,
  hut: 0xf2cd5e, hutS: 0xc48d2e, hutU: 0x8f6220, hutL: 0xa8742a, hutH: 0xfbe9a6, band: 0xc9222b, bandS: 0x861420,
  schaerpe: 0xf2c63a, schaerpeS: 0xb98a1e, schaerpeL: 0x6e4e0c, schaerpeH: 0xfff0a0, narbe: 0xd98f78, narbeS: 0x9a4a3a, eisen: 0x7e8492,
  haar: 0x17161d, haarH: 0x565b78, knopf: 0xf3c93c, knopfS: 0xa8761c, sand: 0x9a6534, sandS: 0x5f3a1c, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, nagel: 0xfbdcc4,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
const mkC = (FW, FH) => ({
  haut: { h: F.haut, s: F.hautS, r: 0xe2aa80, l: F.hautL, g: F.hautH }, weste: { h: FW.weste, s: FW.westeS, r: FW.westeR, l: FW.westeL, g: FW.westeH },
  hose: { h: FH.hose, s: FH.hoseS, r: FH.hoseR, l: FH.hoseL, g: FH.hoseH }, um: { h: FH.um, s: FH.umS, r: FH.umR, l: FH.umL, g: 0xffffff },
  hut: { h: F.hut, s: F.hutS, r: 0xdcae45, l: 0x6a4412, g: F.hutH }, band: { h: F.band, s: F.bandS, r: 0xa81b25, l: 0x560b12, g: 0xf0726a },
  haar: { h: 0xf5f5fb, s: 0xbcc4de, r: 0xdfe3f2, l: 0x8a94b8, g: 0xffffff }, sand: { h: F.sand, s: F.sandS, r: 0x80522a, l: 0x3a220f, g: 0xc08a55 }, knopf: { h: F.knopf, s: F.knopfS, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 },
  schaerpe: { h: F.schaerpe, s: F.schaerpeS, r: 0xd9a92c, l: F.schaerpeL, g: F.schaerpeH }, obi: { h: 0xf4f4f8, s: 0xc0c6da, r: 0xdde0ee, l: 0x7d84a0, g: 0xffffff },
  eisen: { h: 0x7e8492, s: 0x4a4f5b, r: 0x636a78, l: 0x2b2e38, g: 0xd0d5df }, kragen: { h: 0xf3efe3, s: 0xb8b4a8, r: 0xddd9cc, l: 0x7a766a, g: 0xffffff },
});
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
const HR = { haar: 0xf2f2f8, haarH: 0x9aa4c8 };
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
HAND.zeig = { fl: HAND.faust.fl, f: [[[21, 50], [23, 80], [22, 104], [21, 124]], HAND.faust.f[1], HAND.faust.f[2], HAND.faust.f[3]], d: HAND.faust.d };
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
const GES = {
  grinsen: { mund: 'grinsen', auge: 'kringel', zorn: 0, hoch: 0.2, pupille: 1 }, lachen: { mund: 'lachen', auge: 'kringel', zorn: 0, hoch: 0.7, pupille: 1 }, lachen_zu: { mund: 'lachen', auge: 'bogen', zorn: 0, hoch: 0.7, pupille: 1 },
  neutral: { mund: 'zu', auge: 'kreis', zorn: 0, hoch: 0, pupille: 1 }, ernst: { mund: 'ernst', auge: 'kreis', zorn: 0.75, hoch: -0.3, pupille: 1 },
  wut: { mund: 'wut', auge: 'kreis', zorn: 1.25, hoch: -0.4, pupille: 0.85 }, schrei: { mund: 'schrei', auge: 'kreis', zorn: 1.25, hoch: -0.3, pupille: 0.75 },
  traurig: { mund: 'traurig', auge: 'kreis', zorn: -1, hoch: 0.3, pupille: 1.1, traenen: 1 }, schreck: { mund: 'schreck', auge: 'weit', zorn: -0.4, hoch: 1, pupille: 0.55 },
};

export function erstelleRuffyGear5(stil, { x = 540, y = 230, massstab = 1, hut: hutAn = false, dampf: dampfAn = 1, zustandKoerper = null } = {}) {
  const outfit = 'wano', kettenAn = false, verbandAn = false;
  const wurzel = new THREE.Group(); wurzel.name = 'ruffygear5'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * 1.04);
  const WANO = outfit === 'wano';
  const FW = WANO ? { weste: 0xf6f6f8, westeS: 0xbcc2d4, westeI: 0x8b91a6, westeH: 0xffffff, westeR: 0xdcdfea, westeL: 0x7e849c }
    : { weste: F.weste, westeS: F.westeS, westeI: F.westeI, westeH: F.westeH, westeR: 0xb8232a, westeL: 0x5a0c14 };
  const FH = WANO ? { hose: 0xf1f1f4, hoseS: 0xb8bdd0, hoseL: 0x7c819a, hoseH: 0xffffff, hoseR: 0xd8dbe8, um: 0xe2e5f0, umS: 0xaab0c8, umL: 0x7a809a, umR: 0xcdd1e2 }
    : { hose: F.hose, hoseS: F.hoseS, hoseL: F.hoseL, hoseH: F.hoseH, hoseR: 0x3565b0, um: F.um, umS: F.umS, umL: F.umL, umR: 0xc8d5e8 };
  const C = mkC(FW, FH);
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
    hutStart: hutAn, hut: hutAn, dampf: dampfAn, dampfT: 0, faust: 1, ketten: kettenAn, kettenStart: kettenAn, verband: verbandAn, nacken: 0, regen: 0, nass: 0, ...(zustandKoerper || {}),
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

  // ---------- Verband (nur bei Z.verband) ----------
  const BANDF = 0xf1e8d2, BANDL = 0xb7a98a;
  /** Verbandswickel um ein Glied: f(t, q) liefert Punkte (entlang/quer), wird innerhalb der Gliedform ref beschnitten. */
  function wickel(ref, f, t0, t1, w = 70, n = 6) {
    T.clip(ref, [f(t0, -w), f(t1, -w), f(t1, w), f(t0, w)], BANDF);
    for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; T.linie([f(t, -w), f(t + (t1 - t0) / n * 0.7, w)], 2.4, BANDL, { ref, a: 0.9, e: 0.9 }); }
    T.linie([f(t0, -w), f(t0, w)], 3.4, BANDL, { ref, a: 1, e: 1 }); T.linie([f(t1, -w), f(t1, w)], 3.4, BANDL, { ref, a: 1, e: 1 });
    T.linie([f(t0 + (t1 - t0) * 0.5, -w), f(t0 + (t1 - t0) * 0.5, w)], 5, 0xffffff, { ref, a: 0.9, e: 0.9, alpha: 0.35 });   // Lichtstreifen
  }
  const dreck = (ref, p, a, b = a, f = 0x4a3426, al = 0.4) => T.clip(ref, ellipse(p[0], p[1], a, b), f, { alpha: al });

  // ---------- Bein und Fuß ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const seite = (l) => prof(s > 0 ? l : l.map(([t, a, b]) => [t, b, a]));
    const uP = glied(k, f.p, seite([[0, 34, 33], [0.12, 33, 32], [0.32, 40, 38], [0.62, 28, 27], [0.88, 19, 19], [1, 21, 21]]), 16, [1, 0.8]);
    const oP = glied(h, k, seite([[0, 60, 56], [0.7, 40, 38], [1, 35, 34]]));
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const fuss = kurve([[-20, 8], [19, 8], [27, -14], [50, -30], [78, -38], [92, -46], [94, -57], [80, -62], [20, -62], [-26, -62], [-33, -50], [-27, -22]].map(fp));
    T.form([kurve([[-37, -56], [-20, -60], [30, -59], [96, -56], [101, -64], [94, -72, 1], [-32, -72, 1], [-39, -66]].map(fp))], C.sand, { d: 6, schraff: false, kontur: 6 });
    const bn = rohr([h, k, f.p], [[0, 58], [0.36, 39], [0.51, 34.5], [0.57, 33], [0.67, 39], [0.81, 27.5], [0.94, 19], [1, 21]], 28, 0.2), r = T.form([...bn.polys, fuss], C.haut, { d: 15 });
    for (const [u, v, a, b] of [[84, -49, 13, 11], [70, -45, 8, 8], [59, -41, 7, 7], [49, -37, 6.5, 6.5]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 3, F.hautL, { ref: r });
    T.clip(r, ellipse(...fp([89, -47]).slice(0, 2), 6, 5), F.nagel);
    for (const l of [[[60, -34], [44, -46], [18, -60]], [[62, -34], [34, -22], [2, -30], [-26, -52]]]) {
      T.linie(l.map(fp), 13, TINTE, { ref: r, a: 0.7, e: 0.8 }); T.linie(l.map(fp), 7.5, F.sand, { ref: r, a: 0.7, e: 0.8 });
    }
    const Q = entlang(k, f.p, s);
    T.linie([Q(0.03, -16), Q(0.07, -4), Q(0.05, 14)], 3.4, F.hautL, { ref: r });                      // Knie
    T.linie([Q(0.1, -20), Q(0.13, -8)], 2.6, F.hautL, { ref: r });
    T.linie([Q(0.2, 16), Q(0.36, 22), Q(0.52, 14)], 3, F.hautL, { ref: r });                          // Wade
    T.linie([Q(0.2, -20), Q(0.5, -8), Q(0.85, -6)], 2.4, F.hautL, { ref: r });                        // Schienbein
    T.linie([Q(0.97, 6), Q(1.0, 13), Q(1.03, 8)], 2.8, F.hautL, { ref: r });                          // Knöchel
    if (Z.verband) { if (s < 0) wickel(r, Q, 0.2, 0.55, 60); else { T.linie([Q(0.3, -6), Q(0.4, 4), Q(0.5, -2)], 3, 0x9a4a3a, { ref: r }); dreck(r, Q(0.7, 4), 14, 9); } dreck(r, Q(0.08, -6), 10, 8, 0x4a3426, 0.35); }
  }
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', Q = entlang(W['oberschenkel_' + X].p, W['unterschenkel_' + X].p, s, WANO ? 1.18 : 1), w = Z.wind * 6 * s, m = 0.87;
    const r = T.form([kurve([Q(-0.14, 50, 1), Q(0.05, 62), Q(0.35, 65), Q(0.7, 66 + w), Q(m + 0.05, 70 + w, 1), Q(m + 0.085, 10), Q(m + 0.05, -58 + w, 1), Q(0.6, -54), Q(0.3, -50), Q(0.1, -47, 1), Q(-0.14, -40, 1)])], C.hose, { d: 19 });
    for (const [l, b] of [[[Q(0.16, -44), Q(0.24, -18), Q(0.26, 8)], 4], [[Q(0.24, -46), Q(0.34, -26), Q(0.37, -8)], 3.4], [[Q(0.5, 60), Q(0.56, 38), Q(0.55, 16)], 3.6],
      [[Q(0.66, -50), Q(0.74, -28), Q(0.72, 0)], 3.6], [[Q(0.78, 58), Q(0.8, 40), Q(0.77, 24)], 3]]) T.falte(r, l, b * 3, C.hose);
    T.linie([Q(0.02, 53), Q(0.4, 56), Q(0.8, 57 + w)], 2.4, FH.hoseL, { ref: r, a: 0.8, e: 0.8 });      // Seitennaht
    if (s < 0) T.linie([Q(0.22, 40), Q(0.4, 44), Q(0.56, 42)], 6, FH.hoseH, { ref: r });
    const c = T.form([kurve([Q(m - 0.045, 73 + w, 1), Q(m + 0.075, 77 + w, 1), Q(m + 0.115, 40), Q(m + 0.122, 6), Q(m + 0.112, -34), Q(m + 0.075, -65 + w, 1), Q(m - 0.045, -61 + w, 1), Q(m - 0.008, 6)])], C.um, { d: 12, schraffFarbe: 0x4a5a80 });
    T.linie([Q(m + 0.055, 74), Q(m + 0.095, 6), Q(m + 0.055, -62)], 2.2, FH.umL, { ref: c, a: 0.8, e: 0.8 });
    for (const q of [-40, 30, 54]) T.linie([Q(m - 0.02, q), Q(m + 0.03, q + 5)], 3, FH.umL, { ref: c });
  }

  // ---------- Hand ----------
  function hand(X, arm, armLinien) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = 1.12 * Z.handGr[X] * (Z.hand[X] === 'vorn' ? Z.faust : 1), m = -s * Z.daumen[X], c = Z.handBiegung[X];
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    if (Z.hand[X] === 'vorn') { const r = T.form(arm, C.haut, { d: 14 }); armLinien(r); faustVorn(P, g); return; }
    const H = HAND[Z.hand[X]] ?? HAND.locker, faustAll = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 14 });
    armLinien(ref);
    const teil = (pl) => T.form(pl, C.haut, { kontur: 4.6, d: 5.5, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0], faust = faustAll || (Z.hand[X] === 'zeig' && i > 0);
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
      if (Z.verband) { if (X === 'L') wickel(r, U, 0.12, 0.72, 60); else { wickel(r, O, 0.5, 0.88, 60, 5); l([U(0.3, -8), U(0.45, 2), U(0.6, -4)], 3, 0x9a4a3a); } dreck(r, U(0.85, 4), 12, 9); }
    });
    if (!lang) aermel(X);
  }

  // ---------- Rumpf, Hose, Weste ----------
  const wx = (t) => Z.wind * 26 * t * t, wy = (t) => Z.windY * 30 * t * t;
  function rueckenWeste() {
    T.flaeche([kurve(R([[-60, 1216], [0, 1226], [60, 1216], [122, 1176], [126, 1050], [128 + wx(1), 792 + wy(1), 1], [wx(1), 784], [-128 + wx(1), 792 + wy(1), 1], [-126, 1050], [-122, 1176]]))], { farbe: FW.westeI });
  }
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
    if (!Z.verband) narbeX(r);
    if (Z.verband) {                                                                                   // Verband um den Bauch, Dreck und Schrammen
      const f = (t, q) => rumpf([q, 880 + t * 120]);
      wickel(r, (t, q) => f(t, q * 2), 0, 1, 62, 7);
      T.linie(R([[-90, 1060], [-60, 1030], [-28, 1010]]), 3, 0x9a4a3a, { ref: r, a: 0.1, e: 0.9 });
      for (const [u, v, a] of [[-70, 1120, 20], [60, 1080, 15], [20, 1040, 12]]) dreck(r, rumpf([u, v]), a, a * 0.7);
    }
  }
  const BUND = [[-93, 853, 1], [0, 843], [93, 853, 1], [100, 806], [104, 770], [58, 728], [14, 700], [0, 696], [-14, 700], [-58, 728], [-104, 770], [-100, 806]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: FH.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: FH.hose, kontur: 0 });
    const l = (q, w, f = FH.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[-94, 850], [0, 840], [94, 850]], 7, TINTE, { a: 1, e: 1 }); l([[-95, 828], [0, 817], [95, 828]], 2.6, FH.hoseL, { a: 1, e: 1 });
    l([[2, 838], [5, 770], [1, 700]], 4.4, TINTE); l([[17, 816], [18, 776], [4, 742]], 2.4);
    for (const s of [-1, 1]) { l(sp([[52, 822], [62, 794], [96, 780]], s), 3.4); l(sp([[14, 742], [38, 752], [58, 770]], s), 3); }
    const p = rumpf([1, 829]); T.form([ellipse(p[0], p[1], 6.5, 6.5)], C.knopf, { d: 3, kontur: 2.6, schraff: false });
  }
  function weste(s) {
    const x = (u, t) => s * u + wx(t), a = Z.atem * 4;
    const r = T.form([kurve(R([[s * 50, 1214, 1], [s * 60, 1160], [s * 68, 1080], [x(72, 0.5), 980 + wy(0.5)], [x(80, 0.85), 900 + wy(0.85)], [x(86, 1), 862 + wy(1), 1], [x(114, 1), 858 + wy(1)], [x(140, 1), 866 + wy(1), 1],
      [x(128 + a, 0.6), 960], [s * (133 + a), 1040], [s * 142, 1092, 1], [s * 122, 1116], [s * 112, 1150], [s * 114, 1186, 1], [s * 84, 1200]]))], C.weste, { d: 13 });
    const l = (q, w, f = FW.westeS, o = {}) => T.linie(R(q), w, f, { ref: r, ...o }), voll = { a: 1, e: 1 };
    l([[s * 61, 1206], [s * 71, 1150], [s * 80, 1080], [x(85, 0.5), 980 + wy(0.5)], [x(93, 0.85), 900 + wy(0.85)], [x(99, 1), 858 + wy(1)]], 3, FW.westeS, voll);   // Knopfleiste
    l([[x(84, 1), 876 + wy(1)], [x(112, 1), 871 + wy(1)], [x(140, 1), 879 + wy(1)]], 2.8, FW.westeS, voll);   // Saum
    const fa = (q, w) => T.falte(r, R(q), w, C.weste); fa([[s * 126, 1090], [s * 106, 1064], [s * 96, 1030]], 12); fa([[s * 128, 1060], [s * 112, 1036]], 9); fa([[x(126, 0.6), 960], [x(108, 0.6), 940], [x(102, 0.7), 912]], 11);
    l(s < 0 ? [[-104, 1100], [-103, 1050], [-108, 1000]] : [[92, 1160], [99, 1100]], 5.5, FW.westeH);
    if (Z.verband) { for (const [u, v, a] of [[s * 100, 1000, 18], [s * 90, 930, 14], [s * 110, 1120, 12]]) dreck(r, rumpf([u, v]), a, a * 0.8, 0x2a1c18, 0.4); T.linie(R([[x(100, 1), 868 + wy(1)], [x(104, 1) + 6, 846 + wy(1)], [x(110, 1), 868 + wy(1)], [x(118, 1) + 4, 840 + wy(1)], [x(124, 1), 870 + wy(1)]]), 3, FW.westeI, { ref: r, a: 1, e: 1 }); }
    for (const [u, v, t] of [[72, 1120, 0.1], [81, 1020, 0.4], [91, 920, 0.8]]) {
      const p = rumpf([x(u, t), v + wy(t)]);
      if (s < 0) { T.linie([[p[0] - 7, p[1]], [p[0] + 7, p[1]]], 4, FW.westeI, { ref: r }); continue; }   // Knopfloch
      const k = T.form([ellipse(p[0], p[1], 9.5, 10)], C.knopf, { d: 4, kontur: 3.6, schraff: false });
      T.clip(k, ellipse(p[0] - 3, p[1] + 3, 2.6, 2.6), 0xfff3c0); for (const q of [-2, 3]) T.clip(k, ellipse(p[0] + q, p[1] - 1, 1.3, 1.3), 0x6a4410);
    }
  }
  /** Schulterstück der Weste: liegt über dem Armansatz, damit die Schulter nie wie eine aufgesetzte Kugel wirkt. */
  function schulterStueck(s) {
    const r = T.flaeche([kurve(R([[s * 84, 1201, 1], [s * 115, 1187, 1], [s * 113, 1150], [s * 122, 1116], [s * 108, 1110, 1], [s * 94, 1150]]))], { farbe: FW.weste, kontur: 0 });
    T.linie(R([[s * 82, 1203], [s * 116, 1188]]), 7, TINTE, { a: 1, e: 1 });
    T.linie(R([[s * 115, 1190], [s * 112, 1150], [s * 122, 1114], [s * 143, 1090]]), 6.5, TINTE, { a: 0.9, e: 0.3 });
    T.linie(R([[s * 104, 1186], [s * 102, 1150], [s * 109, 1118]]), 2.6, FW.westeS, { ref: r, a: 0.9, e: 0.9 });
  }

  // ---------- Cardigan / Kimono, Schärpe, Ärmel, Ketten (Ruffy 19) ----------
  const ik0 = (n) => (n > 0 ? 1 : -1);
  /** Vordere Jackenhälfte s (+1 = Bildrechts). Cardigan: offen, bis zur Hüfte. Kimono: gekreuzt, links über rechts. */
  function jacke(s) {
    const x = (u, t) => s * u + wx(t), a = Z.atem * 4;
    let pts, innen;
    if (WANO) {
      const dx = s > 0 ? -84 : 62, ix = (u) => s * 46 + dx * u, iy = (u) => 1216 - 426 * u;
      innen = [0, 0.33, 0.66, 1].map((u) => [ix(u), iy(u)]);
      pts = [[ix(0), 1216, 1], [ix(0.33), iy(0.33)], [ix(0.66), iy(0.66)], [ix(1), 790, 1], [x(118, 1), 774 + wy(1)], [x(150, 1), 786 + wy(1), 1], [x(142 + a, 0.6), 930], [s * 144, 1040], [s * 146, 1100, 1], [s * 128, 1170], [s * 100, 1204]];
    } else {
      innen = [[s * 54, 1212], [s * 64, 1150], [s * 72, 1060], [x(78, 0.5), 950], [x(84, 0.85), 870], [x(88, 1), 800]];
      pts = [[s * 46, 1216, 1], [s * 58, 1160], [s * 66, 1080], [x(72, 0.5), 980], [x(78, 0.85), 890], [x(84, 1), 806, 1], [x(112, 1), 794 + wy(1)], [x(140, 1), 804 + wy(1), 1], [x(138 + a, 0.6), 930], [s * 142, 1040], [s * 146, 1100, 1], [s * 128, 1170], [s * 100, 1204]];
    }
    const r = T.form([kurve(R(pts))], C.weste, { d: 13 });
    const l = (q, w, f = FW.westeS, o = {}) => T.linie(R(q), w, f, { ref: r, ...o }), voll = { a: 1, e: 1 };
    if (WANO) { l(innen.map(([u, v]) => [u + s * 3, v]), 13, 0xf3efe3, voll); l(innen.map(([u, v]) => [u + s * 8, v]), 2.4, 0xb8b4a8, voll); }       // weißer Kragen
    else { l(innen, 7, FW.westeS, voll); l(innen.map(([u, v]) => [u + s * 6, v]), 2.4, FW.westeL, voll); }                                              // Rippenkante
    l([[x(84, 1), 812 + wy(1)], [x(112, 1), 802 + wy(1)], [x(142, 1), 812 + wy(1)]], 6, FW.westeS, voll);                                              // Saum-Bündchen
    for (let u = 90; u < 142; u += 8) l([[x(u, 1), 816 + wy(1)], [x(u + 1, 1), 799 + wy(1)]], 2, FW.westeL, { a: 1, e: 1, alpha: 0.7 });               // Rippen
    const fa = (q, w) => T.falte(r, R(q), w, C.weste); fa([[s * 130, 1090], [s * 110, 1064], [s * 100, 1030]], 13); fa([[s * 134, 1050], [s * 116, 1020]], 10);
    fa([[x(128, 0.6), 950], [x(108, 0.6), 920], [x(100, 0.7), 880]], 12); fa([[x(124, 0.9), 860], [x(112, 0.95), 832]], 9);
    l(s < 0 ? [[-108, 1110], [-107, 1060], [-112, 1010]] : [[96, 1168], [104, 1110]], 5.5, FW.westeH);
    if (Z.verband) for (const [u, v, q] of [[s * 100, 1000, 18], [s * 90, 930, 14]]) dreck(r, rumpf([u, v]), q, q * 0.8, 0x2a1c18, 0.4);
  }
  /** Gürtelband: Schärpe (gelb, Cardigan) oder Obi (schwarz, Wano); Knoten links, zwei Enden hängen über die Hose. */
  function gurt() {
    const f = WANO ? C.obi : C.schaerpe, w = Z.wind * 14;
    const band = T.form([kurve(R([[-108, 898, 1], [0, 890], [108, 898, 1], [112, 836, 1], [0, 828], [-112, 836, 1]]))], f, { d: 10 });
    const l = (q, wd, c, o = {}) => T.linie(R(q), wd, c, { ref: band, ...o });
    l([[-106, 880], [0, 872], [106, 880]], 2.6, f.l, { a: 0.8, e: 0.8 }); l([[-106, 852], [0, 846], [106, 852]], 2.6, f.l, { a: 0.8, e: 0.8 });
    T.falte(band, R([[60, 896], [72, 868], [64, 836]]), 14, f); T.falte(band, R([[-30, 894], [-20, 866], [-26, 834]]), 11, f);
    l([[-90, 888], [-40, 884]], 6, f.g, { a: 0.1, e: 0.9 });
    for (const [pts, k] of [[[[-92, 860], [-72 - w, 790], [-86 - w * 1.4, 706], [-118 - w * 1.4, 700], [-112, 786], [-112, 856]], 0], [[[-70, 856], [-40 - w, 786], [-30 - w * 1.4, 722], [-62 - w * 1.4, 718], [-66, 790], [-84, 850]], 1]]) {
      const t = T.form([kurve(R(pts))], f, { d: 8, schraff: false });
      T.falte(t, R([[-90 + k * 22, 840], [-86 + k * 30, 780], [-92 + k * 34, 730]]), 9, f); T.linie(R([[-96 + k * 30, 716], [-84 + k * 34, 716]]), 2.4, f.l, { ref: t });
    }
    const kn = rumpf([-82, 862]), k = T.form([ellipse(kn[0], kn[1], 26, 24)], f, { d: 6, kontur: 5 });
    T.falte(k, [[kn[0] - 14, kn[1] + 14], [kn[0] + 2, kn[1]], [kn[0] + 14, kn[1] - 12]], 9, f); T.linie([[kn[0] - 12, kn[1] - 10], [kn[0] + 12, kn[1] + 10]], 2.4, f.l, { ref: k });
  }
  /** X-Narbe auf der Brust (zwei Linien mit Nähten); zwischen den Jackenhälften sichtbar. */
  function narbeX(r) {
    const A = [[-46, 1136], [-12, 1108], [24, 1066], [50, 1030]], Bq = [[48, 1138], [14, 1104], [-20, 1068], [-48, 1032]];
    for (const q of [A, Bq]) {
      T.linie(R(q), 12, F.narbeS, { ref: r, a: 0.2, e: 0.2 }); T.linie(R(q), 8.4, F.narbe, { ref: r, a: 0.2, e: 0.2 }); T.linie(R(q.map(([u, v]) => [u - 1.5, v + 2.5])), 2.6, 0xf3b9a4, { ref: r, a: 0.3, e: 0.3 });
      for (let i = 0.12; i < 0.95; i += 0.17) { const p = [q[0][0] + (q[3][0] - q[0][0]) * i, q[0][1] + (q[3][1] - q[0][1]) * i]; T.linie(R([[p[0] - 7, p[1] - 5], [p[0] + 7, p[1] + 5]].map(([u, v], j) => (q === A ? [u, v] : [u, v]))), 2.2, F.narbeS, { ref: r, a: 1, e: 1 }); }   // Nähte
    }
  }
  /** Lange (Cardigan) bzw. weite kurze (Kimono) Ärmel über dem Arm; endet am Handgelenk bzw. unter dem Ellbogen. */
  function aermel(X) {
    const a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, s = X === 'L' ? 1 : -1;
    const u1 = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, a2 = [a[0] - (e[0] - a[0]) / u1 * 20, a[1] - (e[1] - a[1]) / u1 * 20];
    const pw = (t) => [e[0] + (h[0] - e[0]) * t, e[1] + (h[1] - e[1]) * t];
    let sl, r;
    if (!WANO) {
      sl = rohr([a2, e, pw(0.93)], [[0, 46], [0.16, 49], [0.5, 42], [0.56, 41], [0.76, 36.5], [0.95, 32.5], [1, 32]], 28, 0.3);
      r = T.form(sl.polys, C.weste, { d: 12 });
      T.falte(r, [sl.an(0.52, -0.7), sl.an(0.55, 0.1), sl.an(0.52, 0.9)], 10, C.weste); T.falte(r, [sl.an(0.3, 0.9), sl.an(0.4, 0.6), sl.an(0.46, 0.8)], 8, C.weste);
      T.falte(r, [sl.an(0.66, -0.9), sl.an(0.72, -0.5), sl.an(0.78, -0.7)], 7, C.weste);
      for (const t of [0.87, 0.9, 0.93, 0.96]) T.linie([sl.an(t, -1.05), sl.an(t, 1.05)], 2.2, FW.westeL, { ref: r, a: 1, e: 1, alpha: 0.8 });
      T.linie([sl.an(0.84, -1.05), sl.an(0.84, 1.05)], 5, FW.westeS, { ref: r, a: 1, e: 1 });
      T.linie([sl.an(0.1, s * 0.5), sl.an(0.28, s * 0.6), sl.an(0.44, s * 0.45)], 6, FW.westeH, { ref: r });
    } else {
      sl = rohr([a2, e, pw(0.42)], [[0, 44], [0.4, 50], [0.7, 56], [1, 64]], 28, 0.25);
      r = T.form(sl.polys, C.weste, { d: 14 });
      T.falte(r, [sl.an(0.6, -0.8), sl.an(0.72, -0.2), sl.an(0.82, -0.7)], 12, C.weste); T.falte(r, [sl.an(0.4, 0.8), sl.an(0.55, 0.5), sl.an(0.7, 0.7)], 10, C.weste);
      T.linie([sl.an(0.95, -1.05), sl.an(0.95, 1.05)], 9, 0xf3efe3, { ref: r, a: 1, e: 1 });
      T.linie([sl.an(0.84, -1.05), sl.an(0.84, 1.05)], 2.4, 0xb8b4a8, { ref: r, a: 1, e: 1 });
      T.linie([sl.an(0.1, s * 0.5), sl.an(0.3, s * 0.6), sl.an(0.5, s * 0.5)], 6, FW.westeH, { ref: r });
    }
    if (Z.verband) dreck(r, sl.an(0.5, 0.2), 14, 10, 0x2a1c18, 0.4);
  }
  const EIS = C.eisen;
  /** Eisenring um ein Glied bei Punkt p, quer zur Richtung dir */
  function schelle(p, dir, br = 30, dick = 11) {
    const n = [-dir[1], dir[0]], a = [p[0] - n[0] * br, p[1] - n[1] * br], b = [p[0] + n[0] * br, p[1] + n[1] * br];
    const r = T.form([kapsel(a, b, dick, dick, 10)], EIS, { d: 5, kontur: 4.4, schraff: false });
    T.linie([[a[0] + n[0] * 8, a[1] + n[1] * 8], [b[0] - n[0] * 8, b[1] - n[1] * 8]].map(([u, v]) => [u + dir[0] * 4, v + dir[1] * 4]), 3, EIS.g, { ref: r, a: 0.5, e: 0.5 });
    const o = [p[0] - dir[0] * (dick + 1), p[1] - dir[1] * (dick + 1)];
    T.form([ellipse(o[0], o[1], 9, 9)], EIS, { d: 3, kontur: 3.6, schraff: false });                                         // Öse
    return o;
  }
  /** Kette zwischen zwei Punkten mit Durchhang (Glieder wechseln flach und hochkant) */
  function kette(p, q, hang) {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(4, Math.round(d / 17));
    const pt = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(Math.PI * t) * hang];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, c = pt(t), a = pt(Math.max(0, t - 0.01)), b = pt(Math.min(1, t + 0.01)), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      T.form([ellipse(c[0], c[1], 11, i % 2 ? 4.6 : 7.4, ang)], EIS, { d: 3, kontur: 3.4, schraff: false });
    }
  }
  function ketten() {
    const dl = (X) => { const e = W['unterarm_' + X].p, h = W['hand_' + X].p, l = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1; return [(h[0] - e[0]) / l, (h[1] - e[1]) / l]; };
    const ol = schelle(W.hand_L.p, dl('L'), 24, 10), or = schelle(W.hand_R.p, dl('R'), 24, 10);
    kette(ol, or, Math.max(40, Math.hypot(ol[0] - or[0], ol[1] - or[1]) * 0.35 + 30));
    const fl = W.fuss_L.p, fr = W.fuss_R.p;
    for (const [f, X] of [[fl, 'L'], [fr, 'R']]) { const k = W['unterschenkel_' + X].p, l = Math.hypot(f[0] - k[0], f[1] - k[1]) || 1; schelle([f[0] + (k[0] - f[0]) / l * 14, f[1] + (k[1] - f[1]) / l * 14], [(f[0] - k[0]) / l, (f[1] - k[1]) / l], 24, 9); }
    kette([fl[0] - 6, fl[1] + 8], [fr[0] + 6, fr[1] + 8], -26);
  }

  // ---------- Kopf ----------
  const KG = 1.1;                                                                                      // Kopfgröße
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar/Hut
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const nk = Z.nacken;                                                                              // Kopf im Nacken: Gesichtszüge rücken nach oben, Kinn und Hals werden frei
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v + nk * (28 + v * 0.16), e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  function kopfHinten() {
    const l = [[[-58, 160], [-150, 190], 50, -0.22], [[58, 160], [152, 194], 50, 0.22], [[-58, 150], [-136, 134], 46, 0.16], [[-62, 122], [-140, 92], 44, 0.14], [[-60, 96], [-126, 46], 44, 0.12], [[-50, 70], [-98, 10], 42, 0.1], [[-32, 56], [-60, -10], 38, 0.08],
      [[58, 150], [138, 138], 46, -0.16], [[62, 122], [142, 98], 44, -0.14], [[60, 96], [130, 50], 44, -0.12], [[50, 70], [104, 14], 42, -0.1], [[32, 56], [64, -8], 38, -0.08]];
    const h = ([u, v]) => H([u - si * 30, v]);
    const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 118, 88, 92).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    for (const [a, b] of [[[-84, 132], [-116, 124]], [[-86, 104], [-116, 86]], [[-78, 74], [-102, 44]], [[86, 134], [112, 128]], [[88, 106], [112, 92]]]) T.linie([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4], b].map(h), 4.4, HR.haarH, { ref: r });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                         // Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[76, 128], [92, 138], [104, 128], [102, 104], [90, 84], [78, 86]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[84, 126], [95, 126], [94, 106], [86, 98]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 14 + (MUND[Z.mund]?.kiefer ?? 0);
    const um = [[0, -4 - kf], [26, -kf * 0.95], [54, 20 - kf * 0.6], [77, 54], [88, 96], [89, 140], [82, 190], [50, 222], [0, 230]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    if (Z.hut) T.clip(r, kurve([[-110, 158, 1], [-60, 146], [0, 141], [60, 146], [110, 156, 1], [110, 240, 1], [-110, 240, 1]].map(H)), F.hautS);   // Hutschatten
    for (const s of [-1, 1]) for (const i of [0, 1, 2]) l([[s * (58 + i * 8) - 3, 72 - i], [s * (58 + i * 8) + 3, 82 - i]], 2.6, 0xc9694c);   // Wangenstriche
    for (const s of [-1, 1]) auge(s);
    l([[28, 74], [42, 69], [58, 74]], 3.8); l([[36, 79], [38, 64]], 3.4); l([[49, 78], [50, 64]], 3.4);   // Narbe unter dem linken Auge (Bild rechts)
    T.linie([[-3, 108], [-7, 92], [-8, 80], [-2, 74], [7, 76]].map((p) => G(p, 8)), 4.6, TINTE, { ref: r, a: 0.1, e: 0.3 });   // Nasenlinie, linke Bildseite
    mundZeichnen(l);
    if (Z.verband) gesichtVerband(r, l);
    const v = [[[-84, 186], [-94, 78], 34, 0.08], [[-76, 186], [-72, 104], 26, -0.06], [[-92, 170], [-118, 104], 30, 0.12], [[84, 186], [96, 80], 34, -0.08], [[76, 186], [73, 106], 26, 0.06], [[92, 170], [120, 108], 30, -0.12],
      [[-50, 190], [-55, 128], 26, 0.1], [[-24, 192], [-30, 122], 26, 0.12], [[2, 192], [-7, 116], 24, 0.12], [[26, 192], [27, 126], 25, -0.1], [[52, 190], [57, 130], 26, -0.1]];
    const lage = ([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(([q, z]) => H([q + si * (Math.abs(b[0]) < 60 ? 40 : 10), z]));
    const oben = [[[-80, 210], [-156, 296], 52, 0.3], [[-60, 226], [-112, 350], 50, -0.26], [[-34, 238], [-52, 396], 48, 0.26], [[-6, 246], [14, 420], 46, -0.28], [[24, 244], [76, 392], 48, 0.26], [[54, 232], [128, 346], 50, -0.24], [[80, 212], [166, 292], 52, 0.3], [[-92, 190], [-176, 226], 44, 0.2], [[92, 190], [178, 230], 44, -0.2]];
    const haube = kurve([[-90, 150, 1], [-92, 190], [-80, 224], [-44, 250], [0, 257], [44, 250], [80, 224], [92, 190], [90, 150, 1], [76, 196], [40, 200], [0, 201], [-40, 200], [-76, 196]]).map(([q, z]) => H([q + si * 14, z]));
    const nassY = Z.nass * 34;                                                                         // nasse Haare hängen in die Stirn
    const hr = T.form(Z.hut ? v.map(lage) : [haube, ...v.map((a, i) => lage([a[0], [a[1][0], Math.max(a[1][1], Math.abs(a[0][0]) < 60 ? 152 : 100) - nassY], a[2], a[3]], i)), ...oben.map((o, i) => lage([o[0], [o[1][0] * (1 - Z.nass * 0.3), o[1][1] - nassY * 2.2], o[2], o[3]], i + 20))], C.haar, { kontur: 3.4, d: 6, schraff: false });
    if (!Z.hut) { const gl = (q, w) => T.linie(q.map(([a, b]) => H([a + si * 14, b])), w, HR.haarH, { ref: hr }); gl([[-70, 206], [-52, 232], [-22, 244]], 6); gl([[-58, 202], [-44, 218], [-30, 226]], 3.4); gl([[-52, 246], [-58, 264]], 3.6); gl([[-10, 256], [-16, 276]], 3.6); gl([[28, 254], [32, 272]], 3.6); gl([[66, 240], [76, 256]], 3.6); }
    for (const [a, b] of [[[-88, 160], [-92, 112]], [[88, 160], [93, 116]], [[-28, 156], [-29, 136]], [[28, 156], [27, 138]]]) T.linie([a, b].map(([q, z]) => H([q + si * 14, z])), 4, HR.haarH, { ref: hr });
    if (Z.hut) hut();
  }
  /** Pflaster auf der rechten Wange (Bild links), Schrammen, Dreck: nur bei verband */
  function gesichtVerband(r, l) {
    const m = ([u, v, e]) => { const q = dreh([u, v], 0.3); return G([-52 + q[0], 70 + q[1], e]); };
    const p = T.flaeche([kurve([[-24, -10, 1], [24, -10, 1], [24, 10, 1], [-24, 10, 1]].map(m))], { farbe: F.pflaster ?? 0xf1e3c6, kontur: 3 });
    T.clip(p, kurve([[-8, -10, 1], [8, -10, 1], [8, 10, 1], [-8, 10, 1]].map(m)), 0xfaf3e2);
    for (const u of [-8, 8]) T.linie([[u, -10], [u, 10]].map(m), 1.8, 0xb79a6c, { ref: p, a: 1, e: 1 });
    l([[40, 122], [58, 112], [70, 100]], 2.4, 0x9a4a3a, { a: 0.1, e: 0.9 }); l([[-30, 150], [-18, 164], [-6, 172]], 2.4, 0x9a4a3a, { a: 0.1, e: 0.9 }); l([[48, 150], [60, 160]], 2.2, 0x9a4a3a, { a: 0.1, e: 0.9 });
    for (const [u, v, a] of [[-20, 60, 12], [64, 100, 10], [4, 168, 14]]) { const q = G([u, v]); T.clip(r, ellipse(q[0], q[1], a, a * 0.7), 0x4a3426, { alpha: 0.28 }); }
  }
  function auge(s) {
    const cx = s * 37, cy = 110, off = Math.max(0, Math.min(1.15, Z.lid)), { hoch, zorn } = Z.braue, by = 148 + hoch * 12, zn = zorn * 11, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 20, by - zn - 2], [cx - s * 2, by + 5 - zn * 0.3], [cx + s * 22, by - 3 + zn * 0.5]]), 9, HR.haar, { a: 0.75, e: 0.1 });
    if (Z.auge === 'bogen' || off < 0.08) {                                                           // lachend zu (Bogen hoch) oder Blinzeln (Bogen runter)
      const k = Z.auge === 'bogen' ? 15 : -9, y0 = Z.auge === 'bogen' ? cy - 4 : cy - 8;
      T.linie(g([[cx - 25, y0], [cx - 14, y0 + k * 0.8], [cx, y0 + k], [cx + 14, y0 + k * 0.8], [cx + 25, y0]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      return;
    }
    if (Z.auge === 'kringel') {                                                                       // Gear 5: runde Augen mit Spirale
      const rr = 25.5 * (1 + (Z.braue.hoch > 0.5 ? 0.04 : 0)), kr = [];
      for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; kr.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
      const rf = T.flaeche([g(kr)], { farbe: 0xfffdf8, kontur: 3.6 }), sp2 = [];
      for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 4.2 + 0.6, rad = 3 + i / 60 * 17.5; sp2.push([cx + Z.blick[0] * 3 + rad * Math.cos(a), cy + Z.blick[1] * 3 + rad * Math.sin(a)]); }
      T.linie(g(sp2), 4.2, TINTE, { ref: rf, a: 0.9, e: 0.9 });
      T.clip(rf, g(ellipse(cx - 8, cy + 9, 2.8, 2.8)), 0xffffff);
      return;
    }
    const rx = 24.5, ry = 26 * (Z.auge === 'weit' ? 1.12 : 1), ps = [];
    for (let i = 0; i < 40; i++) {                                                                    // Kreis, oben vom Lid beschnitten; Wut zieht das Lid innen herunter
      const a = i / 40 * Math.PI * 2, u = cx + rx * Math.cos(a), innen = (cx - u) * s / rx;           // +1 = Nasenseite
      const lid = cy - ry + 2 * ry * Math.min(1, off) - (zorn > 0 ? zorn * (9 + 11 * innen) : 0) - (zorn < 0 ? -zorn * 9 * Math.max(0, -innen) : 0);
      ps.push([u, Math.min(cy + ry * Math.sin(a), Math.max(cy - ry + 3, off >= 1 && !zorn ? 1e4 : lid))]);
    }
    const r = T.flaeche([g(ps)], { farbe: 0xfffdf8, kontur: 3.6 });
    T.clip(r, kurve(g([[cx - 30, cy + 40, 1], [cx + 30, cy + 40, 1], [cx + 27, cy + 17], [cx, cy + 20], [cx - 27, cy + 17]])), 0xcfd3e4);   // Lidschatten im Weiß
    const px = cx + Z.blick[0] * 13, pr = 8.6 * Z.pupille, lidP = cy - ry + 2 * ry * Math.min(1, off) - (zorn > 0 ? zorn * (9 + 11 * Math.max(0, (cx - px) * s / rx)) : 0), py = Math.min(cy + Z.blick[1] * 13, lidP - pr * 0.45);   // die Pupille rutscht nie unter das Lid (sonst weiße Augen)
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
  function hut() {
    const N = ([u, v, e]) => { const q = dreh([u, v - 176], Z.hutWinkel); return H([q[0], q[1] + 176 + Z.hutHoch, e]); }, n = (q) => q.map(N);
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

  /** Regenstriche über der Figur (zeichnet nur, wenn Z.regen > 0) */
  function regen() {
    const n = Math.round(46 * Z.regen);
    for (let i = 0; i < n; i++) { const u = ((i * 137.5) % 900) - 450, v = 40 + ((i * 331.7) % 1500), len = 70 + (i % 5) * 18; T.linie([[u, v], [u - 16, v - len]], 3, 0xaed2ee, { a: 0.1, e: 0.8, alpha: 0.7 }); }
  }


  /** Dampf: weiche Wolken (Ellipsen mit Rand) – Gear 4 steigt von Schultern/Armen/Hüften auf, Gear 5 liegt als Schal um Hals und Schultern. Zeit über Z.dampfT. */
  const WOLKE = { h: 0xffffff, s: 0xc9d0e6, r: 0xeef1fa, l: 0x8e98bc, g: 0xffffff };
  function puff(c, rx, ry, al = 1, rand = true) {
    if (rand) T.form([ellipse(c[0], c[1], rx, ry)], WOLKE, { d: rx * 0.22, kontur: 3.4, schraff: false });
    else T.clip(0, ellipse(c[0], c[1], rx, ry), 0xf6f8fc, { alpha: al });
  }
  function dampf() {                                                                                   // große weiche Wolke wie ein dicker Schal um Hals und Schultern, Zipfel wehen hoch und nach unten
    const t = Z.dampfT, k = Z.dampf, c = W.hals.p, wd = Z.wind * 60;
    for (let i = 0; i < 9; i++) {                                                                     // weicher Schein hinter dem Schal (ohne Rand)
      const th = Math.PI * (0.02 + 0.96 * i / 8), w = Math.sin(i * 1.3 + t * 3);
      puff([c[0] + Math.cos(th) * 210 * (0.8 + 0.2 * k), c[1] + 6 - Math.sin(th) * 60 + w * 8], (96 + (i % 3) * 14) * (0.5 + 0.5 * k), (72 + (i % 2) * 12) * (0.5 + 0.5 * k), 0.7 * k, false);
    }
    for (let i = 0; i < 13; i++) {                                                                    // dicker Wulst mit Rand: von Schulter über den Nacken bis zur anderen Schulter
      const th = Math.PI * (0.03 + 0.94 * i / 12), w = Math.sin(i * 1.7 + t * 4), r = (58 + (i % 3) * 12 + w * 6) * (0.55 + 0.45 * k);
      puff([c[0] + Math.cos(th) * 196 * (0.85 + 0.15 * k) * (i % 2 ? 1 : 0.95), c[1] - 14 - Math.sin(th) * 52 + w * 7 - 12 * k], r, r * 0.84, 1, true);
    }
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {                                           // Schal-Enden hängen auf die Brust und wabern
      const w = Math.sin(i * 2.3 + t * 3 + sd);
      puff([c[0] + sd * (92 - i * 26) + w * 8, c[1] - 90 - i * 44], (54 - i * 8) * (0.55 + 0.45 * k), (46 - i * 7) * (0.55 + 0.45 * k), 1, true);
    }
    for (let i = 0; i < 12; i++) {                                                                    // aufsteigende Schwaden, groß und weich
      const ph = (t * 0.8 + i * 0.21) % 1, side = i % 2 ? 1 : -1, b = [c[0] + side * (70 + (i % 5) * 30), c[1] + 10];
      puff([b[0] + side * ph * 50 + Math.sin(i + t * 4) * 14 + wd * ph, b[1] + ph * 240], (40 + (i % 3) * 12) * (0.5 + ph * 0.7) * k, (34 + (i % 3) * 10) * (0.5 + ph * 0.7) * k, (1 - ph) * 0.85 * k, false);
    }
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    rueckenWeste();
    for (const X of lage('ganz_hinten')) arm(X);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }               // größere Zahl = weiter vorn
    koerper(); hosenVorn();
    for (const s of [-1, 1]) jacke(s);
    gurt();
    for (const X of lage('hinter')) arm(X);
    if (Z.dampf > 0) dampf();
    for (const s of [-1, 1]) schulterStueck(s);
    kopfVorn();
    for (const X of lage('vor')) { arm(X); if (W['unterarm_' + X].p[1] < W['oberarm_' + X].p[1] - 40) schulterStueck(X === 'L' ? 1 : -1); }
    if (Z.regen > 0) regen();
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'ruffygear5_plus', gesichter: Object.keys(GES), farben: F, zeichner: T,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    /** Schalter: zeige('hut', false), zeige('verband', true) */
    zeige(n, an = true) { Z[n] = !!an; return fig; },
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
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 800, 0); for (const X of ['L', 'R']) { K['unterschenkel_' + X].position.y = -364; K['fuss_' + X].position.y = -348; }
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, nacken: 0, faust: 1, hut: Z.hutStart, ketten: Z.kettenStart });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
export const POSEN = {
  stehen(fig) { fig.stelle('L', [84, 70]).stelle('R', [-84, 70]).greife('L', [196, 744], 0.12).greife('R', [-196, 744], -0.12); },
  stolz(fig, Z, K) {                                                    // eine Hand am Hut, Faust in der Hüfte, Gewicht auf einem Bein
    K.becken.position.set(-14, 794, 0); K.becken.rotation.z = -0.06; K.bauch.rotation.z = 0.05; K.brust.rotation.z = 0.07; K.hals.rotation.z = -0.02; K.kopf.rotation.z = 0.06;
    fig.stelle('R', [-74, 70]).stelle('L', [150, 70]);
    fig.greife('L', [128, 858], 0.9); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
    fig.greife('R', [-142, 1500], 2.5, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen'; Z.arm.R = 'vor';
  },
  pistole(fig, Z, K) {                                                  // Gum-Gum-Pistole: Ausfallschritt, Gummiarm schräg zur Kamera
    K.becken.position.set(10, 700, 0); K.becken.rotation.z = -0.1; K.bauch.rotation.z = -0.08; K.brust.rotation.z = -0.08; K.hals.rotation.z = 0.1; K.kopf.rotation.z = 0.1;
    fig.stelle('L', [250, 70]).stelle('R', [-270, 70]); Z.bein = { L: 1, R: 0 };
    fig.greife('L', [330, 640], 0.6, { dehnbar: true }); Z.hand.L = 'vorn'; Z.handGr.L = 2.2; Z.arm.L = 'vor';
    fig.greife('R', [-250, 1010], -0.4); Z.hand.R = 'faust';
  },
  lachen(fig, Z, K) {
    K.brust.rotation.z = 0.04; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.1;
    fig.stelle('L', [100, 70]).stelle('R', [-100, 70]).greife('L', [122, 862], 0.9).greife('R', [-122, 862], -0.9); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  schrei(fig, Z, K) {                                                   // Kopf im Nacken, Fäuste an den Seiten, breiter Stand (gesicht('schrei') + mund(1))
    Z.nacken = 1; K.kopf.rotation.z = 0.1; K.hals.rotation.z = 0.06; K.brust.rotation.z = -0.04; K.becken.position.set(0, 792, 0);
    fig.stelle('L', [150, 70]).stelle('R', [-150, 70]);
    fig.greife('L', [214, 900], 0.5, { knick: 1 }).greife('R', [-214, 900], -0.5, { knick: -1 }); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  am_boden(fig, Z, K) {                                                 // erschöpft auf dem Rücken, Kopf links; Hut liegt neben ihm (nicht gezeichnet), Fuß nicht bei y = 70
    Z.hut = false; K.becken.position.set(40, 186, 0); K.becken.rotation.z = Math.PI / 2; K.kopf.rotation.z = -0.1; K.hals.rotation.z = -0.06;
    K.oberschenkel_L.rotation.z = -0.1; K.unterschenkel_L.rotation.z = 0.12; K.oberschenkel_R.rotation.z = 0.06; K.unterschenkel_R.rotation.z = 0.08;
    fig.greife('R', [120, 66], -1.5 + Math.PI, { knick: 1 }); fig.greife('L', [-20, 200], Math.PI / 2 + 0.2, { knick: -1 }); sanft(K, 'L'); sanft(K, 'R');
    Z.hand = { L: 'locker', R: 'offen' }; Z.arm = { L: 'vor', R: 'hinter' };
  },
  knien_halten(fig, Z, K) {                                             // kniet auf dem rechten Knie, hält jemanden in beiden Armen (Wiege links vor der Brust), Blick nach unten
    K.becken.position.set(0, 482, 0); K.brust.rotation.z = 0.06; K.kopf.rotation.z = 0.16; Z.nacken = -0.55; K.hals.rotation.z = 0.04;
    K.oberschenkel_R.rotation.z = -0.17; K.unterschenkel_R.rotation.z = -1.3; K.fuss_R.rotation.z = 0.8; fig.stelle('L', [200, 70]);
    fig.greife('L', [-70, 612], -1.57, { knick: 1 }).greife('R', [-340, 604], -1.57, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'locker', R: 'locker' }; Z.arm = { L: 'vor', R: 'vor' }; Z.dreh = -0.3;
  },
  sitzen_regen(fig, Z, K) {                                             // sitzt auf dem Boden, Beine zur Kamera gewinkelt (verkürzt gezeichnet), Hände auf den Knien, Kopf gesenkt; regen/nass
    K.becken.position.set(0, 170, 0); K.brust.rotation.z = 0.05; K.kopf.rotation.z = 0.12; Z.nacken = -0.7; Z.regen = 1; Z.nass = 1;
    for (const [X, v] of [['L', 1], ['R', -1]]) {
      K['unterschenkel_' + X].position.y = -150; K['fuss_' + X].position.y = -120;                                  // Vorverkürzung: Oberschenkel und Schienbein zeigen zum Betrachter
      K['oberschenkel_' + X].rotation.z = v * 0.75; K['unterschenkel_' + X].rotation.z = v * 0.5; K['fuss_' + X].rotation.z = -v * 0.85;
    }
    const kl = fig.ort('unterschenkel_L').p, kr = fig.ort('unterschenkel_R').p;
    fig.greife('L', [kl[0] - 10, kl[1] + 40], 0.5, { knick: -1 }).greife('R', [kr[0] + 10, kr[1] + 40], -0.5, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'locker', R: 'locker' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  zaehlen(fig, Z, K) {                                                  // zählt an den Fingern: linke Hand offen vor der Brust, rechter Zeigefinger tippt auf die Finger
    K.brust.rotation.z = 0.03; K.kopf.rotation.z = 0.08; Z.nacken = -0.25;
    fig.stelle('L', [96, 70]).stelle('R', [-96, 70]);
    fig.greife('L', [200, 1000], 3.0, { knick: -1 }).greife('R', [100, 930], 1.45, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'offen', R: 'zeig' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  kampf(fig, Z, K) {                                                    // Ausfallschritt, Faust vor, andere Faust an der Hüfte
    K.becken.position.set(10, 716, 0); K.becken.rotation.z = -0.08; K.bauch.rotation.z = -0.06; K.brust.rotation.z = -0.06; K.kopf.rotation.z = 0.08;
    fig.stelle('L', [260, 70]).stelle('R', [-250, 70]); Z.bein = { L: 1, R: 0 };
    fig.greife('L', [330, 960], 1.2, { knick: -1 }); Z.hand.L = 'faust'; Z.arm.L = 'vor';
    fig.greife('R', [-170, 900], -0.5, { knick: -1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; sanft(K, 'L'); sanft(K, 'R');
  },
  kniet_ketten(fig, Z, K) {                                             // kniet in Ketten, Kopf gesenkt, Hände vor dem Bauch zusammengekettet (Ketten an)
    Z.ketten = true; K.becken.position.set(0, 482, 0); K.brust.rotation.z = 0.08; K.kopf.rotation.z = 0.1; Z.nacken = -0.7; K.hals.rotation.z = 0.05;
    K.oberschenkel_R.rotation.z = -0.17; K.unterschenkel_R.rotation.z = -1.3; K.fuss_R.rotation.z = 0.8; fig.stelle('L', [200, 70]);
    fig.greife('L', [60, 620], 1.6, { knick: 1 }).greife('R', [-60, 600], -1.6, { knick: -1 }); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'locker', R: 'locker' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  stehen(fig, Z, K) {                                                   // locker, Kopf leicht im Nacken, Hände offen an den Seiten
    Z.nacken = 0.25; K.kopf.rotation.z = 0.05; fig.stelle('L', [96, 70]).stelle('R', [-96, 70]);
    fig.greife('L', [200, 800], 0.3, { knick: 1 }).greife('R', [-200, 800], -0.3, { knick: -1 }); Z.hand = { L: 'offen', R: 'offen' }; Z.arm = { L: 'vor', R: 'vor' }; sanft(K, 'L'); sanft(K, 'R');
  },
  lachen(fig, Z, K) {                                                   // steht, Kopf weit zurück, Hände am Bauch, lacht aus vollem Hals
    Z.nacken = 0.9; K.kopf.rotation.z = 0.14; K.hals.rotation.z = 0.06; K.brust.rotation.z = -0.05; fig.stelle('L', [96, 70]).stelle('R', [-96, 70]);
    fig.greife('L', [150, 850], 1.2).greife('R', [-150, 850], -1.2); Z.hand = { L: 'locker', R: 'locker' }; Z.arm = { L: 'vor', R: 'vor' }; sanft(K, 'L'); sanft(K, 'R');
  },
  lachen_liegt(fig, Z, K) {                                             // liegt auf dem Rücken, Kopf links, Arme ausgebreitet, lacht (Fuß nicht bei y = 70)
    Z.hut = false; Z.nacken = 0.5; K.becken.position.set(40, 186, 0); K.becken.rotation.z = Math.PI / 2; K.kopf.rotation.z = -0.1;
    K.oberschenkel_L.rotation.z = -0.25; K.unterschenkel_L.rotation.z = 0.3; K.oberschenkel_R.rotation.z = 0.15; K.unterschenkel_R.rotation.z = 0.1;
    fig.greife('R', [200, 70], Math.PI / 2 - 0.4, { knick: 1 }); fig.greife('L', [-20, 200], Math.PI / 2 + 0.2, { knick: -1 }); sanft(K, 'L'); sanft(K, 'R');
    Z.hand = { L: 'offen', R: 'offen' }; Z.arm = { L: 'vor', R: 'hinter' };
  },
  springen(fig, Z, K) {                                                 // Sprung: Beine angezogen, Arme hoch, Füße in der Luft (Fuß nicht bei y = 70)
    K.becken.position.set(0, 1060, 0); K.brust.rotation.z = -0.05; K.kopf.rotation.z = 0.1; Z.nacken = 0.4;
    fig.stelle('L', [150, 560], 0.2, 1).stelle('R', [-190, 640], 0, -1); K.fuss_R.rotation.z = Math.max(-0.88, Math.min(0.88, K.fuss_R.rotation.z)); K.fuss_L.rotation.z = Math.max(-0.88, Math.min(0.88, K.fuss_L.rotation.z));
    fig.greife('L', [300, 1640], 2.8).greife('R', [-250, 1600], -2.8); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'offen', R: 'offen' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  riesenfaust(fig, Z, K) {                                              // Ausfallschritt, linker Arm streckt die riesige Faust zur Kamera (zustand.faust = Größe), rechter Arm zurück
    K.becken.position.set(20, 690, 0); K.becken.rotation.z = -0.1; K.bauch.rotation.z = -0.08; K.brust.rotation.z = -0.1; K.hals.rotation.z = 0.08; K.kopf.rotation.z = 0.1;
    fig.stelle('L', [300, 70]).stelle('R', [-280, 70]); Z.bein = { L: 1, R: 0 }; Z.faust = 3;
    fig.greife('L', [330, 1000], 0.6, { knick: -1 }); Z.hand.L = 'vorn'; Z.arm.L = 'vor';
    fig.greife('R', [-300, 1000], -0.7, { knick: -1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; sanft(K, 'L'); sanft(K, 'R');
  },
  winken(fig, Z, K) {                                                   // Gewicht auf dem rechten Bein, linke Hand winkt neben dem Hut
    K.becken.position.set(-10, 796, 0); K.becken.rotation.z = -0.04; K.brust.rotation.z = 0.06; K.kopf.rotation.z = 0.04;
    fig.stelle('R', [-80, 70]).stelle('L', [112, 70]).greife('R', [-190, 744], -0.1);
    fig.greife('L', [372, 1392], 2.9, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.arm.L = 'vor';
  },
};
