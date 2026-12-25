// figur_sabokind_plus.js – Sabo als Kind, ca. 10 Jahre (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Für den Film „Ruffys Leben der Reihe nach“.
// Kind-Skelett wie Ruffy Kind (Kopf ca. 1/4 der Höhe, kurzer Rumpf, kleine Hände), durch SK auf 10 Jahre vergrößert: Scheitel ≈ 1127 px (ohne Hut).
// Ein eigener Junge, nicht Ruffy: rundes freundliches Gesicht, große Augen, Zahnlücke im Oberkiefer (opwiki: „im Oberkiefer fehlte ihm ein Zahn“), blonde
// zerzauste Strähnen mit Seitenscheitel, Sommersprossen nur auf der Nase.
// Kleidung (Auftrag Ali: blauer Zylinder + blaue Jacke; opwiki: übergroßer Zylinder mit Brille, Tuch um den Hals, helle Hose, schwarze Schuhe, Rohr):
// blauer Zylinder zu groß, sitzt schief, davor die Brille (gelbe Gläser) auf dem Hutband; blaue Jacke mit langen Ärmeln über weißem Hemd; helles Halstuch;
// helle knielange Hose mit Umschlag; schwarze Schuhe; Eisenrohr (Option rohr). Hutfarbe laut Wiki „schwarz“ – hier laut Auftrag blau (Anime).
// FARBEN (siehe F): Haut f4cfa8 · Haar f0c648 · Hut 2f5aa8 · Jacke 3b6cc0 · Hemd f7f5ee · Tuch f0e7d0 · Hose d9d2bc · Schuhe 1b1a20 · Brille Glas e8c458 · Rohr 727985.
// API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere, ort. Optionen: rohr (Standard aus), hut (Standard an).
// Zustand: Z.halt {L,R} = 'rohr', Z.haltW = Achsenwinkel, Z.boot = 1 (kleines Boot mit Mast und schwarzer Flagge um die Füße, Z.bootY = Standhöhe im Boot).
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
import { rohrEisen, boot, flagge, lokal, fs } from './hilf_brueder_plus.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const F = {
  haut: 0xf4cfa8, hautS: 0xd09a70, hautL: 0x8a4a2c, hautH: 0xfeeacf, wange: 0xf2b09a, sommer: 0xc08a60,
  jacke: 0x3b6cc0, jackeS: 0x24468a, jackeL: 0x12285a, jackeH: 0x7aa4e6, hemd: 0xf7f5ee, hemdS: 0xb4bccf, hemdL: 0x77819c, tuch: 0xf0e7d0, tuchS: 0xb7a98a, tuchL: 0x7a6c4e,
  hose: 0xd9d2bc, hoseS: 0xa39b82, hoseL: 0x5f5842, hoseH: 0xf7f2e2, schuh: 0x1b1a20,
  hut: 0x2f5aa8, hutS: 0x1c3a78, hutL: 0x0e1f4a, hutH: 0x6f98dc, band: 0x14224a, glas: 0xe8c458, glasS: 0xa8842a, brille: 0x4a4038,
  haar: 0xf0c648, haarS: 0xc79a2a, haarL: 0x8a6414, haarH: 0xfff0a0, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, nagel: 0xfbdcc4, traene: 0xbfe4fb, braue: 0xb08a2a,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xe4b088, l: F.hautL, g: F.hautH }, jacke: { h: F.jacke, s: F.jackeS, r: 0x3059a8, l: F.jackeL, g: F.jackeH },
  hemd: { h: F.hemd, s: F.hemdS, r: 0xd6dbe6, l: F.hemdL, g: 0xffffff }, tuch: { h: F.tuch, s: F.tuchS, r: 0xd4c8aa, l: F.tuchL, g: 0xffffff },
  hose: { h: F.hose, s: F.hoseS, r: 0xc2baa0, l: F.hoseL, g: F.hoseH }, schuh: { h: F.schuh, s: 0x0a0a0e, r: 0x2c2b36, l: 0x050508, g: 0x5a5a6c },
  hut: { h: F.hut, s: F.hutS, r: 0x2a4f98, l: F.hutL, g: F.hutH }, band: { h: F.band, s: 0x0a1230, r: 0x1c2e5e, l: 0x050a1c, g: 0x4a62a0 },
  haar: { h: F.haar, s: F.haarS, r: 0xd8ac38, l: F.haarL, g: F.haarH }, glas: { h: F.glas, s: F.glasS, r: 0xd4b040, l: 0x6a4e10, g: 0xfff3b0 }, brille: fs(F.brille),
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
/** Maße des Kinder-Skeletts (Pixel, Figur-Koordinaten vor SK) */
export const MASSE = { oberarm: 142, unterarm: 132, oberschenkel: 160, unterschenkel: 160, knoechel: 52, scheitel: 980 };
/** Größenfaktor gegenüber dem 7-jährigen Ruffy */
export const SK = 1.15;
export const FUSS_FREI = ['im_boot'];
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
  grinsen: { o: [[-56, 64, 1], [-30, 52], [0, 48], [30, 52], [56, 64, 1]], u: [[44, 32], [22, 15], [0, 10], [-22, 15], [-44, 32]], zahn: 'ganz' },
  lachen: { o: [[-54, 62, 1], [-29, 55], [0, 53], [29, 55], [54, 62, 1]], u: [[46, 24], [25, -5], [0, -12], [-25, -5], [-46, 24]], zahn: 'oben', kiefer: 14 },
  zu: { linie: [[-28, 47], [-12, 42], [6, 41], [28, 46]] },
  ernst: { linie: [[-24, 42], [0, 44], [24, 41]] },
  wut: { o: [[-38, 45, 1], [-19, 54], [0, 56], [19, 54], [38, 45, 1]], u: [[42, 24, 1], [19, 18], [0, 17], [-19, 18], [-42, 24, 1]], zahn: 'ganz' },
  traurig: { o: [[-30, 30, 1], [-16, 44], [0, 48], [16, 44], [30, 30, 1]], u: [[18, 27], [0, 31], [-18, 27]], zahn: 'ganz' },
  schreck: { o: [[-18, 44], [0, 53], [18, 44]], u: [[21, 20], [0, 5], [-21, 20]], kiefer: 8 },
  klein: { o: [[-20, 46, 1], [0, 47], [20, 46, 1]], u: [[13, 34], [0, 30], [-13, 34]] },
};
const GES = {
  standard: { mund: 'grinsen', auge: 'normal', offen: 0.98, zorn: 0, hoch: 0.2 }, neutral: { mund: 'zu', auge: 'normal', offen: 1, zorn: 0, hoch: 0 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.92, zorn: 0.75, hoch: -0.3 }, wut: { mund: 'wut', auge: 'normal', offen: 0.95, zorn: 1.25, hoch: -0.45 },
  traurig: { mund: 'traurig', auge: 'normal', offen: 0.9, zorn: -1, hoch: 0.3, traenen: 0.3 }, schreck: { mund: 'schreck', auge: 'normal', offen: 1.3, zorn: -0.4, hoch: 1 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 1, zorn: 0, hoch: 0.7 },
};

export function erstelleSaboKind(stil, { x = 540, y = 230, massstab = 1, rohr: rohrOpt = false, hut = true } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'sabokind'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK);
  const K = {}, ruhe = {}, M = MASSE;
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  kn('becken', null, [0, 386]); kn('bauch', 'becken', [0, 470]); kn('brust', 'bauch', [0, 560]); kn('hals', 'brust', [0, 708]); kn('kopf', 'hals', [0, 734]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 80, 686]); kn('unterarm_' + X, 'oberarm_' + X, [s * 80, 686 - M.oberarm]); kn('hand_' + X, 'unterarm_' + X, [s * 80, 686 - M.oberarm - M.unterarm]);
    kn('oberschenkel_' + X, 'becken', [s * 40, 372]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 40, 372 - M.oberschenkel]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 40, M.knoechel]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {
    lid: 1, augeOffen: 0.98, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.2, zorn: 0 }, mund: 'grinsen', auge: 'normal',
    traenen: 0, hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
    hut: hut ? 1 : 0, hutWinkel: 0.1, hutHoch: 0, rohrOpt, halt: { L: null, R: null }, haltW: { L: 0, R: 0 }, haltHinten: false, rohrLang: [430, 270], boot: 0, bootY: 0, wehen: 0,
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

  // ---------- Bein mit schwarzem Schuh, helle knielange Hose mit Umschlag ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const bn = rohr([h, k, f.p], [[0, 43], [0.3, 38], [0.48, 32.5], [0.55, 31.5], [0.66, 35], [0.82, 28], [0.94, 21.5], [1, 22.5]], 28, 0.2), r = T.form(bn.polys, C.haut, { d: 12 });
    const Q = entlang(k, f.p, s);
    T.linie([Q(0.02, -13), Q(0.07, -3), Q(0.04, 12)], 3, F.hautL, { ref: r });
    T.linie([Q(0.24, 22), Q(0.4, 26), Q(0.56, 19)], 2.6, F.hautL, { ref: r });
    T.linie([Q(0.14, -22), Q(0.3, -24), Q(0.44, -19)], 6, F.hautH, { ref: r });
    const sh = T.form([kurve([[-27, 16], [25, 16], [31, -14], [56, -28], [86, -36], [100, -46], [102, -62], [88, -73, 1], [-30, -73, 1], [-37, -48]].map(fp))], C.schuh, { d: 7, kontur: 5.5, schraff: false });
    T.linie([[-33, -62], [60, -64], [98, -62]].map(fp), 5, 0x4a4a5a, { ref: sh, a: 0.9, e: 0.9 });                // helle Sohle
    T.linie([[78, -40], [92, -46], [97, -58]].map(fp), 3.4, F.schuh === 0 ? 0 : 0x6a6a7e, { ref: sh });          // Kappe glänzt
    for (const [a, b] of [[[6, 6], [20, 12]], [[10, -8], [26, -2]], [[16, -20], [32, -14]]]) T.linie([a, b].map(fp), 2.4, 0x8a8a9a, { ref: sh });   // Schnürung
    T.linie([[-20, 10], [-22, -40]].map(fp), 3, 0x3a3a46, { ref: sh });
  }
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', Q = entlang(W['oberschenkel_' + X].p, W['unterschenkel_' + X].p, s), w = Z.wind * 5 * s, m = 1.02;
    const r = T.form([kurve([Q(-0.3, 46, 1), Q(0.05, 52), Q(0.34, 55), Q(0.7, 57 + w), Q(m, 58 + w, 1), Q(m + 0.045, 6), Q(m, -47 + w, 1), Q(0.7, -46), Q(0.34, -45), Q(0.08, -42, 1), Q(-0.3, -36, 1)])], C.hose, { d: 15 });
    for (const [l, b] of [[[Q(0.06, -40), Q(0.16, -18), Q(0.18, 6)], 11], [[Q(0.2, -42), Q(0.3, -24), Q(0.32, -8)], 9], [[Q(0.36, 52), Q(0.42, 32), Q(0.4, 14)], 10], [[Q(0.58, -44), Q(0.63, -26), Q(0.6, -6)], 9]]) T.falte(r, l, b, C.hose);
    T.linie([Q(-0.1, 47), Q(0.3, 49), Q(0.7, 52 + w)], 2.2, F.hoseL, { ref: r, a: 0.8, e: 0.8 });
    const c = T.form([kurve([Q(m - 0.2, 60 + w, 1), Q(m + 0.075, 62 + w, 1), Q(m + 0.08, 6), Q(m + 0.075, -52 + w, 1), Q(m - 0.2, -50 + w, 1), Q(m - 0.22, 6)])], C.hose, { d: 8, kontur: 4.6, schraff: false });   // Umschlag
    T.linie([Q(m - 0.1, 58), Q(m - 0.09, 6), Q(m - 0.1, -48)], 2.2, F.hoseL, { ref: c, a: 0.9, e: 0.9 });
    for (const q of [-30, -8, 16, 38]) T.linie([Q(m - 0.17, q), Q(m - 0.12, q + 1)], 2, F.hoseL, { ref: c });
    if (s < 0) T.linie([Q(0.1, 36), Q(0.26, 41), Q(0.42, 40)], 5.5, F.hoseH, { ref: r });
  }
  const BUND = [[-86, 452, 1], [0, 446], [86, 452, 1], [90, 410], [92, 374], [62, 340], [18, 321], [0, 318], [-18, 321], [-62, 340], [-92, 374], [-90, 410]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    const l = (q, w, f = F.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[1, 430], [3, 380], [0, 320]], 3.6, TINTE); l([[12, 420], [13, 388], [3, 356]], 2.2);           // Schrittnaht
    for (const s of [-1, 1]) { l(sp([[40, 424], [52, 398], [84, 388]], s), 3); l(sp([[12, 352], [34, 362], [52, 378]], s), 2.6); }
  }

  // ---------- Arm: Hand, darüber der lange Jackenärmel mit Aufschlag ----------
  function arm(X) {
    const { s, a, e, h, U } = armTeile(X), hs = [e[0] + (h[0] - e[0]) * 0.84, e[1] + (h[1] - e[1]) * 0.84];
    hand(X, [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 19, 18)], () => {});
    const b = rohr([a, e, hs], [[0, 32], [0.2, 33], [0.44, 28.5], [0.52, 27.5], [0.66, 29], [0.86, 26], [1, 26]], 28, 0.3), r = T.form(b.polys, C.jacke, { d: 11 });
    const q = (v) => v * s;
    for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 9], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 8], [[b.an(0.2, q(0.95)), b.an(0.26, q(0.45)), b.an(0.32, q(0.25))], 8],
      [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 7]]) T.falte(r, l, w, C.jacke);
    T.linie([b.an(0.1, q(-0.7)), b.an(0.3, q(-0.8)), b.an(0.5, q(-0.8))], 2, F.jackeL, { ref: r, a: 0.5, e: 0.5 });
    if (s < 0) T.linie([b.an(0.08, q(0.7)), b.an(0.22, q(0.8)), b.an(0.4, q(0.78))], 4, F.jackeH, { ref: r });
    const bd = T.form([kurve([U(0.78, -29, 1), U(0.78, 29, 1), U(0.87, 27, 1), U(0.87, -27, 1)])], C.jacke, { d: 7, kontur: 4.8, schraff: false });   // Aufschlag
    T.linie([U(0.795, -25), U(0.8, 0), U(0.795, 25)], 2, F.jackeL, { ref: bd, a: 0.8, e: 0.8 });
    const kp = U(0.83, 17); T.flaeche([ellipse(kp[0], kp[1], 3.8, 3.8)], { farbe: 0xd0d4dc, kontur: 2 });
  }

  // ---------- Hals, Hemd, Jacke, Halstuch ----------
  const JACKE = () => { const h = [[24, 718, 1], [62, 712, 1], [92, 700], [94, 640], [94, 560], [95, 476], [96, 432, 1], [48, 426], [0, 424]]; return kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse()])); };
  const maskenMat = new Map();
  /** Schablone ohne Farbe: alles, was danach mit diesem ref gezeichnet wird, bleibt innerhalb der Form. */
  function maske(poly) {
    const ref = (T.r++ % 250) + 1, m = T._poly(poly, 0xffffff, { ref, schreibt: true });
    if (!maskenMat.has(ref)) { const c = m.material.clone(); c.colorWrite = false; maskenMat.set(ref, c); }
    m.material = maskenMat.get(ref); return ref;
  }
  /** Arm vor dem Körper: der Ärmel wächst ohne Naht aus der Jacke (Jackenfarbe über der Schulter, nur innerhalb des Rumpfs) */
  function armVorn(X) {
    arm(X);
    const a = W['oberarm_' + X].p, mk = maske(JACKE());
    T.clip(mk, ellipse(a[0], a[1], 45, 45), F.jacke);
  }
  function jacke() {
    const b = Z.atem * 3;
    const hm = T.form([kurve(R([[-30, 718, 1], [30, 718, 1], [34, 600], [31, 436, 1], [-31, 436, 1], [-34, 600]]))], C.hemd, { d: 8 });
    T.linie(R([[0, 690], [1, 560], [0, 440]]), 2, F.hemdL, { ref: hm, a: 1, e: 1 });
    for (const v of [650, 590, 530, 470]) { const p = rumpf([0, v]); T.flaeche([ellipse(p[0], p[1], 4.4, 4.4)], { farbe: 0xe2e4ee, kontur: 2 }); }
    for (const s of [-1, 1]) {
      const r = T.form([kurve(R([[s * 22, 718, 1], [s * 62, 712, 1], [s * 92, 700], [s * 94, 640], [s * (94 + b), 560], [s * 95, 476], [s * 96, 432, 1], [s * 50, 426], [s * 12, 424, 1], [s * 13, 520], [s * 17, 600], [s * 10, 662], [s * 7, 690, 1]]))], C.jacke, { d: 13 });
      const l = (q, w, f = F.jackeL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o }), fa = (q, w) => T.falte(r, R(q), w, C.jacke);
      l([[s * 12, 424], [s * 13, 520], [s * 17, 600], [s * 10, 662], [s * 7, 690]], 3, F.jackeL, { a: 1, e: 1 });                  // Vorderkante
      l([[s * 96, 436], [s * 50, 430], [s * 12, 428]], 2.6, F.jackeL, { a: 1, e: 1 });                                            // Saum
      l([[s * 88, 640], [s * 90, 560], [s * 92, 480]], 2.2, F.jackeL, { a: 0.6, e: 0.6 });                                        // Seitennaht
      fa([[s * 90, 530], [s * 70, 512], [s * 62, 490]], 10); fa([[s * 40, 600], [s * 34, 570], [s * 26, 540]], 8); fa([[s * 70, 650], [s * 56, 626], [s * 54, 600]], 8);
      const kr = T.form([kurve(R([[s * 22, 719, 1], [s * 62, 713, 1], [s * 54, 686], [s * 14, 674], [s * 6, 692, 1]]))], C.jacke, { d: 6, kontur: 4.6, schraff: false });          // Kragen
      T.linie(R([[s * 28, 714], [s * 44, 702], [s * 50, 690]]), 2, F.jackeL, { ref: kr, a: 0.6, e: 0.6 });
      if (s > 0) {                                                                                                                  // Brusttasche mit Klappe, Knöpfe
        const t = T.form([kurve(R([[56, 596, 1], [90, 592, 1], [90, 566, 1], [56, 570, 1]]))], C.jacke, { d: 5, kontur: 4, schraff: false });
        T.linie(R([[58, 574], [88, 570]]), 2, F.jackeL, { ref: t, a: 1, e: 1 });
        for (const v of [650, 590, 530, 470]) { const p = rumpf([22, v]); T.flaeche([ellipse(p[0], p[1], 6, 6)], { farbe: 0xd0d4dc, kontur: 2.6 }); T.clip(0, ellipse(p[0], p[1], 1.2, 1.2), F.jackeL); }
      } else for (const v of [650, 590, 530, 470]) { const p = rumpf([-22, v]); T.linie([[p[0] - 7, p[1]], [p[0] + 7, p[1]]], 3, F.jackeL); }
    }
  }
  function tuch() {                                                                                                                  // Halstuch, Knoten rechts im Bild, ein Zipfel hängt vorn herunter
    const r = T.form([kurve(R([[-56, 730, 1], [-30, 744], [0, 747], [30, 744], [56, 730, 1], [62, 702], [40, 676], [0, 669], [-40, 676], [-62, 702]]))], C.tuch, { d: 9 });
    T.falte(r, R([[-44, 732], [-34, 704], [-30, 684]]), 8, C.tuch); T.falte(r, R([[10, 738], [16, 706], [10, 680]]), 7, C.tuch); T.falte(r, R([[44, 726], [50, 704], [42, 688]]), 7, C.tuch);
    T.linie(R([[-50, 690], [0, 678], [50, 690]]), 2.2, F.tuchL, { ref: r, a: 0.8, e: 0.8 });
    const zip = T.form([kurve(R([[22, 690, 1], [56, 684, 1], [62, 620], [58, 566], [44, 556, 1], [32, 590], [24, 640]]))], C.tuch, { d: 8, kontur: 5 });
    T.falte(zip, R([[44, 676], [48, 630], [46, 588]]), 7, C.tuch);
    for (const v of [610, 590]) T.linie(R([[38, v], [58, v - 3]]), 2, F.tuchL, { ref: zip, a: 0.7, e: 0.7 });
    const k = rumpf([32, 692]); T.form([ellipse(k[0], k[1], 20, 17)], C.tuch, { d: 5, kontur: 5, schraff: false });
    T.linie([[k[0] - 10, k[1] + 5], [k[0], k[1] - 3], [k[0] + 8, k[1] - 10]], 2.4, F.tuchL);
  }
  function hals() {
    const r = T.form([kurve(R([[-25, 760], [25, 760], [27, 716], [46, 700], [52, 680], [-52, 680], [-46, 700], [-27, 716]]))], C.haut, { d: 10 }), k = W.kopf;
    const ks = kurve([[-88, 50], [-70, 6], [-40, -26], [0, -38], [44, -30], [84, 4], [94, 60]]).map(([u, v]) => { const q = dreh([u * KG, v * KG], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 2]; });
    T.clip(r, ks, F.hautS); T.clip(r, ks.map(([u, v]) => [u + 2, v + 10]), 0x3a1a18, { muster: 2 }); T.clip(r, ks.map(([u, v]) => [u + 2, v + 20]), F.hautS);
  }

  // ---------- Kopf (rund, freundlich, große Augen, Zahnlücke) ----------
  const KG = 1.04;
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar/Hut
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 106) ** 2)) * 86 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  function kopfHinten() {                                                                              // blondes Haar fällt zerzaust über die Ohren in den Nacken
    const l = [[[-62, 154], [-138, 142], 46, 0.16], [[-66, 126], [-142, 92], 44, 0.14], [[-64, 98], [-128, 46], 44, 0.12], [[-54, 72], [-104, 10], 42, 0.1],
      [[62, 154], [140, 146], 46, -0.16], [[66, 126], [146, 98], 44, -0.14], [[64, 98], [134, 50], 44, -0.12], [[54, 72], [108, 12], 42, -0.1]];
    const h = ([u, v]) => H([u - si * 30, v]);
    const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 126, 94, 100).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    for (const [a, b] of [[[-90, 136], [-120, 128]], [[-92, 108], [-122, 90]], [[92, 138], [118, 132]], [[94, 110], [118, 96]]]) T.linie([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4], b].map(h), 4.4, F.haarH, { ref: r });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                         // Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[82, 124], [98, 135], [110, 125], [108, 102], [96, 82], [84, 84]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[90, 122], [101, 122], [100, 104], [92, 96]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    const um = [[0, -kf], [30, 3 - kf * 0.95], [60, 17 - kf * 0.6], [84, 46], [94, 90], [93, 140], [85, 190], [52, 224], [0, 232]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    if (Z.hut) T.clip(r, kurve([[-116, 170, 1], [-60, 160], [0, 155], [60, 160], [116, 170, 1], [116, 250, 1], [-116, 250, 1]].map(hutN)), F.hautS);   // Hutschatten
    for (const s of [-1, 1]) {                                                                         // rosige Wangen, Lichtfleck
      const w = G([s * 67, 62]), g = G([s * 72, 70]);
      T.clip(r, ellipse(w[0], w[1], 19, 12.5, W.kopf.a), F.wange, { alpha: 0.75 }); T.clip(r, ellipse(g[0] - 4, g[1] + 3, 5, 3.4), F.hautH);
      for (const [u, v] of [[9, 88], [16, 84], [13, 94]]) { const p = G([s * u, v]); T.clip(r, ellipse(p[0], p[1], 2.5, 2.3), F.sommer); }   // Sommersprossen nur auf der Nase
    }
    for (const s of [-1, 1]) auge(s);
    T.linie([[-3, 98], [-5, 90], [0, 85], [6, 87]].map((p) => G(p, 8)), 3.8, TINTE, { ref: r, a: 0.1, e: 0.3 });   // Knubbelnase
    l([[-12, 79], [0, 76], [12, 79]], 2.4, F.hautS, { a: 0.3, e: 0.3 });
    mundZeichnen(l);
    for (const s of [-1, 1]) traenen(s);
    haareVorn(); if (Z.hut) hutZeichnen();
  }
  function auge(s) {
    const cx = s * 39, cy = 110, off = Math.max(0, Math.min(1.15, Z.lid)), { hoch, zorn } = Z.braue, by = 150 + hoch * 11, zn = zorn * 10, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 20, by - zn - 1], [cx - s * 2, by + 5 - zn * 0.3], [cx + s * 22, by - 3 + zn * 0.5]]), 7, F.braue, { a: 0.7, e: 0.1 });
    if (Z.auge === 'bogen' || off < 0.08) {
      const k = Z.auge === 'bogen' ? 15 : -8, y0 = Z.auge === 'bogen' ? cy - 5 : cy - 7;
      T.linie(g([[cx - 27, y0], [cx - 15, y0 + k * 0.8], [cx, y0 + k], [cx + 15, y0 + k * 0.8], [cx + 27, y0]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      return;
    }
    const ek = 1.04;
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: off * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: [0x1c120e, 0x4a2e22, 0x9a6a48], haut: C.haut, gr: ek });
  }
  function traenen(s) {
    if (!(Z.traenen > 0)) return;
    const cx = s * 39, cy = 110, o = cy - 20, n = o - 64 * Z.traenen, g = (q) => q.map((p) => G(p));
    const t = T.flaeche([kurve(g([[cx - 6, o], [cx + 6, o], [cx + 8, mixe(o, n, 0.65)], [cx + 5.5, n], [cx - 5.5, n], [cx - 8, mixe(o, n, 0.65)]]))], { farbe: F.traene, kontur: 3 });
    T.linie(g([[cx - 2.5, o - 6], [cx - 3.5, mixe(o, n, 0.85)]]), 3, 0xffffff, { ref: t });
  }
  function mundZeichnen(l) {
    let Mu = MUND[Z.mund] ?? MUND.grinsen; const m = Z.mundAuf, strich = !!Mu.linie;
    if (strich) { if (m < 0.06) { l(Mu.linie, 5); return; } Mu = MUND.klein; }
    const o = Mu.o, u = Mu.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e]), offen = Mu.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: Mu.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (Mu.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 3, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.56, -0.29, 0, 0.29, 0.56, 0.8]) T.linie([G([t * b, oy + 20]), G([t * b * 0.94, uy - 6])], 2.2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
      c([[-0.44 * b, mi(-0.4 * b) + 1], [-0.12 * b, mi(-0.1 * b) + 1], [-0.12 * b, oy + 22], [-0.44 * b, oy + 22]], F.mund);          // Zahnlücke: ein oberer Zahn fehlt
    } else {
      c([[-28, uy - 15], [0, uy + 13 + m * 6], [28, uy - 15], [0, uy - 28]], F.zunge);
      if (Mu.zahn) { c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 10], [b * 0.55, oy - 12], [0, oy - 16], [-b * 0.55, oy - 12], [-b, o[0][1] - 10]], F.zahn); c([[-30, oy + 8], [-8, oy + 8], [-8, oy - 14], [-30, oy - 14]], F.mund); }   // Lücke
    }
    if (Z.mund === 'grinsen' || Z.mund === 'lachen') for (const s of [-1, 1]) l([[s * 59, 73], [s * 68, 67], [s * 69, 57]], 3.8);
  }
  function haareVorn() {                                                                               // zerzauste blonde Strähnen mit Seitenscheitel (Bild rechts)
    const v = [[[-88, 190], [-100, 100], 34, 0.08], [[-80, 196], [-80, 140], 26, -0.06], [[88, 190], [102, 104], 34, -0.08], [[80, 196], [80, 144], 26, 0.06],
      [[-58, 206], [-52, 150], 34, 0.1], [[-30, 208], [-14, 148], 34, 0.14], [[0, 209], [26, 142], 34, 0.16], [[28, 209], [62, 150], 36, 0.12], [[56, 206], [86, 158], 34, 0.1]];
    const oben = Z.hut ? [] : [[[-72, 224], [-112, 252], 46, 0.1], [[-46, 244], [-70, 284], 44, 0.08], [[-14, 254], [-20, 296], 42, 0.06], [[18, 254], [40, 292], 42, -0.06], [[50, 242], [90, 270], 44, -0.08], [[76, 222], [118, 242], 46, -0.1]];
    const haube = kurve([[-95, 152, 1], [-99, 192], [-85, 229], [-47, 255], [0, 262], [47, 255], [85, 229], [99, 192], [95, 152, 1], [82, 200], [42, 204], [0, 205], [-42, 204], [-82, 200]]).map(([q, z]) => H([q + si * 14, z]));
    const lage = ([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(([q, z]) => H([q + si * (Math.abs(b[0]) < 60 ? 40 : 10), z]));
    const hr = T.form([haube, ...v.map(lage), ...oben.map((o, i) => lage(o, i + 20))], C.haar, { kontur: 4.4, d: 6, schraff: false });
    const gl = (q, w) => T.linie(q.map(([a, b]) => H([a + si * 14, b])), w, F.haarH, { ref: hr });
    gl([[-90, 164], [-94, 120]], 4); gl([[90, 164], [95, 124]], 4); gl([[-30, 190], [-22, 166]], 4); gl([[27, 190], [40, 168]], 4);
    if (!Z.hut) { gl([[-78, 208], [-58, 236], [-26, 248]], 6); gl([[-58, 250], [-66, 270]], 3.6); gl([[26, 260], [29, 278]], 3.6); }
  }
  /** Zylinder (Hut-Koordinaten): Krempe um y 200, Krone bis 410; zu groß, sitzt tief und leicht schief; davor die Brille auf dem Band */
  const HS = 1.08, HT = 6;
  const hutN = ([u, v, e]) => { const q = dreh([u * HS, (v - 190) * HS], Z.hutWinkel); return H([q[0], q[1] + 190 + HT + Z.hutHoch, e]); };
  function hutZeichnen() {
    const n = (q) => q.map(hutN);
    T.flaeche([kurve(n([[-160, 200, 1], [-100, 188], [0, 183], [100, 188], [160, 200, 1], [120, 216], [0, 226], [-120, 216]]))], { farbe: F.hutL, kontur: 6 });   // Unterseite der Krempe
    const kr = T.form([kurve(n([[-170, 204, 1], [-110, 192], [0, 186], [110, 192], [170, 204, 1], [150, 222], [0, 232], [-150, 222]]))], C.hut, { d: 9, kontur: 5, schraff: false });
    T.linie(n([[-160, 206], [-100, 194], [-40, 190]]), 4, F.hutH, { ref: kr });
    const c = T.form([kurve(n([[-100, 206, 1], [-104, 240], [-100, 330], [-97, 408, 1], [-50, 418], [0, 420], [50, 418], [97, 408, 1], [100, 330], [104, 240], [100, 206, 1], [50, 196], [0, 193], [-50, 196]]))], C.hut, { d: 17 });
    T.falte(c, n([[-76, 400], [-84, 330], [-82, 270]]), 12, C.hut); T.linie(n([[-84, 396], [-88, 330], [-86, 262]]), 7, F.hutH, { ref: c });
    T.clip(c, kurve(n([[-97, 408, 1], [-50, 418], [0, 420], [50, 418], [97, 408, 1], [50, 398], [0, 395], [-50, 398]])), 0x2a4f98);               // Oberseite der Krone
    const bd = T.form([kurve(n([[-102, 212, 1], [-50, 202], [0, 199], [50, 202], [102, 212, 1], [103, 252, 1], [50, 244], [0, 241], [-50, 244], [-103, 252, 1]]))], C.band, { d: 8, kontur: 4.6, schraff: false });   // Hutband
    for (const u of [-90, 90]) T.linie(n([[u, 214], [u, 250]]), 6, 0x6a5a40, { ref: bd });                                                          // Brillenriemen
    for (const u of [-1, 1]) {                                                                                                                         // Brille: zwei große Gläser auf der Krone, darunter das Band
      const p = hutN([u * 44, 296]), rim = T.form([ellipse(p[0], p[1], 40 * HS, 40 * HS)], C.brille, { d: 5, kontur: 4.6, schraff: false });
      T.clip(rim, ellipse(p[0], p[1], 29 * HS, 29 * HS), F.glas); T.clip(rim, ellipse(p[0] + 3, p[1] - 4, 22 * HS, 21 * HS), 0xf6d76a);
      T.linie([[p[0] - 15, p[1] + 12], [p[0] - 7, p[1] + 21]], 4, 0xffffff, { ref: rim }); T.linie([[p[0] - 24, p[1] + 3], [p[0] - 21, p[1] + 10]], 2.6, 0xffffff, { ref: rim });
    }
    T.linie([hutN([-6, 296]), hutN([6, 296])], 7, F.brille, { a: 1, e: 1 });                                                                           // Steg
    T.linie(n([[-84, 270], [-100, 262]]), 6, F.brille, { a: 1, e: 1 }); T.linie(n([[84, 270], [100, 262]]), 6, F.brille, { a: 1, e: 1 });
  }

  // ---------- Gegenstände in der Hand, Boot und Mast ----------
  const MAST = -150;
  function halt(X) {
    const it = Z.halt[X]; if (!it) return;
    const w = W['hand_' + X], g = HG * Z.handGr[X], gp = dreh([0, -34 * g], w.a), p = [w.p[0] + gp[0], w.p[1] + gp[1]], Mo = lokal(p, Z.haltW[X]);
    if (it === 'rohr') rohrEisen(T, Mo([0, -Z.rohrLang[0]]), Mo([0, Z.rohrLang[1]]), 15);
  }
  function mast() {
    const a = [MAST, 40], b = [MAST, 930];
    T.form([kapsel(a, b, 11, 8)], fs(0x8a5a30), { d: 5, kontur: 4.6, schraff: false });
    T.linie([[MAST - 4, 80], [MAST - 3, 900]], 3, 0xd2a066, { a: 1, e: 1 });
    flagge(T, [MAST + 6, 928], 1, Z.wehen);
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    if (Z.boot) boot(T, [0, Z.bootY], 'hinten');
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }               // größere Zahl = weiter vorn
    hosenVorn();
    if (Z.boot) boot(T, [0, Z.bootY], 'vorn');
    hals();
    for (const X of lage('hinter')) arm(X);
    jacke(); tuch();
    if (Z.haltHinten) for (const X of ['R', 'L']) halt(X);
    if (Z.boot) mast();
    kopfVorn();
    for (const X of lage('vor')) { if (!Z.haltHinten) halt(X); armVorn(X); }
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'sabokind_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: M, skala: SK, kopfBreite: 620,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.standard; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn }, traenen: g.traenen ?? 0 }); return fig; },
    /** Schalter: zeige('hut', true) */
    zeige(n, an = true) { Z[n] = an ? 1 : 0; return fig; },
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
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); POSEN[n](fig, Z, K); return fig; },
  };
  return fig;
}

const mixe = (a, b, t) => a + (b - a) * t;
function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 386, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 },
    halt: { L: null, R: null }, haltW: { L: 0, R: 0 }, haltHinten: false, rohrLang: [430, 270], boot: 0, bootY: 0, hutWinkel: 0.1, hutHoch: 0 });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
const B = MASSE.knoechel;
export const POSEN = {
  stehen(fig, Z, K) {                                                   // offen und frech; mit Option rohr stützt er das Rohr wie einen Stock auf
    K.kopf.rotation.z = -0.03; fig.stelle('L', [54, B]).stelle('R', [-54, B]).greife('L', [131, 424], 0.1);
    if (Z.rohrOpt) { fig.greife('R', [-150, 452], 0.06); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.halt.R = 'rohr'; Z.haltW.R = 0.05; Z.rohrLang = [458, 242]; }
    else fig.greife('R', [-131, 424], -0.1);
  },
  winken(fig, Z, K) {                                                   // winkt mit der rechten Hand (Bild links), die linke Faust steckt in der Hüfte
    K.becken.position.set(-8, 384, 0); K.becken.rotation.z = -0.03; K.brust.rotation.z = 0.05; K.kopf.rotation.z = 0.07;
    fig.stelle('R', [-66, B]).stelle('L', [78, B]);
    fig.greife('R', [-190, 930], 3.0, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen'; Z.arm.R = 'vor';
    fig.greife('L', [128, 442], 0.9); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
  },
  im_boot(fig, Z, K) {                                                  // steht im kleinen Boot mit schwarzer Flagge, hält mit der rechten Hand den Mast, blickt nach vorn aufs Meer
    K.brust.rotation.z = 0.05; K.kopf.rotation.z = 0.04; Z.boot = 1; Z.bootY = 0; Z.wehen = 1;
    fig.stelle('L', [76, B]).stelle('R', [-76, B]);
    fig.greife('R', [-150, 560], 0.2, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor';
    fig.greife('L', [150, 470], 0.2); Z.hand.L = 'faust'; Z.arm.L = 'vor';
  },
};
