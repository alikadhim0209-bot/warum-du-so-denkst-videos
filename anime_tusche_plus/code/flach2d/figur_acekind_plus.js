// figur_acekind_plus.js – Ace als Kind, 10 Jahre (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Für den Film „Ruffys Leben der Reihe nach“.
// Gleicher Zeichner und Maßstab wie figur_ruffykind_plus.js (Kind-Skelett: Kopf ca. 1/4 der Höhe, kurzer Rumpf, kleine Hände), aber ein eigener Junge:
// 1,15 m × SK 1,15 = rund 1,32 m (Scheitel ≈ 1127 px; Ruffy 1,74 m = 1481 px), schmaleres kantiges Gesicht, kein Pausbacken-Kind.
// Merkmale (FIGUREN_REFERENZ.md, opwiki „Erscheinung“; Kinderkleidung ist im Wiki NICHT belegt → Wissen/Anime): schwarzes welliges Haar mit geteiltem Pony,
// Sommersprossen, böser Blick (schmale Augen, tiefe dicke Brauen), kleine Narbe in der Braue, sandfarbenes Trägerhemd (ausgefranster Saum, Flicken),
// dunkle kurze Hose, einfache Sandalen, Eisenrohr (Option rohr).
// FARBEN (siehe F): Haut f0c090 · Haar 17161d · Hemd e5d6ae · Hose 45405a · Sandalen 5a3a24 · Rohr 727985 · Schale c9222b.
// API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere, ort. Extra: Z.halt {L,R} = 'rohr'|'flasche'|'schale' (in der Hand),
// Z.haltW = Achsenwinkel des Gegenstands, Z.stumpf = Baumstumpf mit drei Schalen rechts daneben, Z.fuell = Sake in der Schale.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
import { rohrEisen, schale, flasche, strahl, stumpf, lokal } from './hilf_brueder_plus.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const F = {
  haut: 0xf0c090, hautS: 0xc98a5e, hautL: 0x8a4a2c, hautH: 0xfde0c0, wange: 0xe8a488, sommer: 0xb06a44,
  shirt: 0xe5d6ae, shirtS: 0xa9996c, shirtL: 0x6e6040, flick: 0x7a8a6a,
  hose: 0x45405a, hoseS: 0x2a2640, hoseL: 0x15122a, hoseH: 0x7a7494,
  haar: 0x17161d, haarH: 0x565b78, sand: 0x5a3a24, sandS: 0x36200f, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, nagel: 0xfbdcc4, traene: 0xbfe4fb, braue: 0x17161d,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xdaa478, l: F.hautL, g: F.hautH }, shirt: { h: F.shirt, s: F.shirtS, r: 0xc4b48a, l: F.shirtL, g: 0xfff6dc },
  hose: { h: F.hose, s: F.hoseS, r: 0x38344e, l: F.hoseL, g: F.hoseH }, haar: { h: F.haar, s: 0x0b0a0f, r: 0x3a3d58, l: F.haarH, g: F.haarH },
  sand: { h: F.sand, s: F.sandS, r: 0x4a2e1a, l: 0x1f1209, g: 0x8a6240 },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
/** Maße des Kinder-Skeletts (Pixel, in Figur-Koordinaten vor SK): Knochenlängen und Bodenhöhe des Knöchels */
export const MASSE = { oberarm: 142, unterarm: 132, oberschenkel: 160, unterschenkel: 160, knoechel: 52, scheitel: 980 };
/** Größenfaktor gegenüber dem 7-jährigen Ruffy: Ace ist 10 */
export const SK = 1.15;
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
  grinsen: { o: [[-50, 62, 1], [-26, 51], [0, 47], [26, 51], [50, 62, 1]], u: [[40, 33], [20, 19], [0, 14], [-20, 19], [-40, 33]], zahn: 'ganz' },
  lachen: { o: [[-50, 60, 1], [-27, 54], [0, 52], [27, 54], [50, 60, 1]], u: [[43, 25], [24, -2], [0, -9], [-24, -2], [-43, 25]], zahn: 'oben', kiefer: 13 },
  zu: { linie: [[-26, 44], [-10, 41], [8, 41], [26, 45]] },
  ernst: { linie: [[-26, 41], [0, 43], [26, 40]] },
  schief: { linie: [[-26, 39], [-10, 41], [8, 43], [24, 50], [33, 57]] },                         // schiefes Grinsen: rechte Mundseite (Bild) hoch
  finsterM: { linie: [[-27, 37], [-11, 44], [10, 44], [27, 37]] },
  wut: { o: [[-40, 45, 1], [-20, 54], [0, 56], [20, 54], [40, 45, 1]], u: [[44, 24, 1], [20, 18], [0, 17], [-20, 18], [-44, 24, 1]], zahn: 'ganz' },
  traurig: { o: [[-30, 30, 1], [-16, 44], [0, 48], [16, 44], [30, 30, 1]], u: [[18, 27], [0, 31], [-18, 27]], zahn: 'ganz' },
  schreck: { o: [[-18, 44], [0, 52], [18, 44]], u: [[21, 20], [0, 5], [-21, 20]], kiefer: 8 },
  klein: { o: [[-20, 46, 1], [0, 47], [20, 46, 1]], u: [[13, 34], [0, 30], [-13, 34]] },
};
const GES = {
  standard: { mund: 'schief', auge: 'normal', offen: 0.68, zorn: 0.55, hoch: -0.25 }, neutral: { mund: 'zu', auge: 'normal', offen: 0.78, zorn: 0.1, hoch: 0 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.72, zorn: 0.85, hoch: -0.35 }, wut: { mund: 'wut', auge: 'normal', offen: 0.88, zorn: 1.3, hoch: -0.5 },
  traurig: { mund: 'traurig', auge: 'normal', offen: 0.7, zorn: -1, hoch: 0.3, traenen: 0.3 }, schreck: { mund: 'schreck', auge: 'normal', offen: 1.35, zorn: -0.4, hoch: 1 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 0.74, zorn: 0, hoch: 0.6 }, finster: { mund: 'finsterM', auge: 'normal', offen: 0.55, zorn: 1.05, hoch: -0.5 },
  grinsen: { mund: 'grinsen', auge: 'normal', offen: 0.7, zorn: 0.45, hoch: -0.15 },
};

export function erstelleAceKind(stil, { x = 540, y = 230, massstab = 1, rohr: rohrOpt = false } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'acekind'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK);
  const K = {}, ruhe = {}, M = MASSE;
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  // eigenes Kinder-Skelett (Maße wie Ruffy Kind), durch SK auf 10 Jahre vergrößert
  kn('becken', null, [0, 386]); kn('bauch', 'becken', [0, 470]); kn('brust', 'bauch', [0, 560]); kn('hals', 'brust', [0, 708]); kn('kopf', 'hals', [0, 734]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 80, 686]); kn('unterarm_' + X, 'oberarm_' + X, [s * 80, 686 - M.oberarm]); kn('hand_' + X, 'unterarm_' + X, [s * 80, 686 - M.oberarm - M.unterarm]);
    kn('oberschenkel_' + X, 'becken', [s * 40, 372]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 40, 372 - M.oberschenkel]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 40, M.knoechel]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, augeOffen: 0.68, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: -0.25, zorn: 0.55 }, mund: 'schief', auge: 'normal',
    traenen: 0, hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
    rohrOpt, halt: { L: null, R: null }, haltW: { L: 0, R: 0 }, haltHinten: false, rohrLang: [430, 270], stumpf: 0, fuell: 0.6, giesst: 0,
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
    });
  }

  const BUND = [[-86, 452, 1], [0, 446], [86, 452, 1], [90, 410], [92, 374], [62, 340], [18, 321], [0, 318], [-18, 321], [-62, 340], [-92, 374], [-90, 410]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    const l = (q, w, f = F.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[1, 430], [3, 380], [0, 320]], 3.6, TINTE); l([[12, 420], [13, 388], [3, 356]], 2.2);           // Schrittnaht
    for (const s of [-1, 1]) { l(sp([[40, 424], [52, 398], [84, 388]], s), 3); l(sp([[12, 352], [34, 362], [52, 378]], s), 2.6); }
  }

  // ---------- Hals, Schultern und Brust (nackte Haut über dem Trägerhemd) ----------
  const HAUT = () => kurve(R([[-25, 762, 1], [25, 762, 1], [27, 724], [60, 716], [96, 694], [98, 640], [70, 650], [0, 640], [-70, 650], [-98, 640], [-96, 694], [-60, 716], [-27, 724]]));
  function halsBrust() {
    const r = T.form([HAUT()], C.haut, { d: 10 }), k = W.kopf;
    const ks = kurve([[-88, 50], [-70, 6], [-40, -26], [0, -38], [44, -30], [84, 4], [94, 60]]).map(([u, v]) => { const q = dreh([u * KG, v * KG], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 2]; });
    T.clip(r, ks, F.hautS); T.clip(r, ks.map(([u, v]) => [u + 2, v + 10]), 0x3a1a18, { muster: 2 }); T.clip(r, ks.map(([u, v]) => [u + 2, v + 20]), F.hautS);   // Kinnschatten
    for (const s of [-1, 1]) { T.linie(R(sp([[16, 712], [44, 708], [76, 712]], s)), 2.6, F.hautL, { ref: r }); T.linie(R(sp([[24, 750], [17, 728], [12, 712]], s)), 2.4, F.hautL, { ref: r }); }   // Schlüsselbein, Halssehne
    T.linie(R([[-30, 705], [-18, 709], [-6, 706]]), 5, F.hautH, { ref: r });
  }
  const maskenMat = new Map();
  /** Schablone ohne Farbe: alles, was danach mit diesem ref gezeichnet wird, bleibt innerhalb der Form. */
  function maske(poly) {
    const ref = (T.r++ % 250) + 1, m = T._poly(poly, 0xffffff, { ref, schreibt: true });
    if (!maskenMat.has(ref)) { const c = m.material.clone(); c.colorWrite = false; maskenMat.set(ref, c); }
    m.material = maskenMat.get(ref); return ref;
  }
  /** Arm vor dem Körper: danach die Schulterhaut über den Armansatz legen, damit keine Kugel an der Schulter sitzt */
  function armVorn(X) {
    arm(X);
    const a = W['oberarm_' + X].p, mk = maske(HAUT());
    T.clip(mk, ellipse(a[0], a[1], 40, 40), F.haut);
  }
  const LEIB = () => {                                                  // Trägerhemd: zwei breite Träger, tiefer runder Ausschnitt, Armlöcher
    const b = Z.atem * 3, h = [[28, 722, 1], [60, 713, 1], [80, 682], [86, 646], [82 + b, 606], [85 + b, 530], [88, 476], [89, 431, 1], [46, 425], [0, 423]];
    return kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse(), [-26, 692], [0, 666], [26, 692]]));
  };
  function shirt() {
    const r = T.form([LEIB()], C.shirt, { d: 14 });
    const l = (q, w, f = F.shirtL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o }), voll = { a: 1, e: 1 }, fa = (q, w) => T.falte(r, R(q), w, C.shirt);
    const saum = []; for (let i = 0; i <= 16; i++) saum.push([-88 + i * 11, 438 + (i % 2 ? -7 : 3)]);
    l(saum, 2.6, F.shirtL, voll);                                                                       // ausgefranster Saum
    for (const i of [2, 5, 8, 11, 14]) l([[saum[i][0], saum[i][1] - 2], [saum[i][0] + 2, saum[i][1] - 14]], 1.8, F.shirtL, { a: 0.6, e: 0.3 });   // kleine Risse
    l([[-27, 694], [-12, 672], [0, 667], [12, 672], [27, 694]], 3, F.shirtL, voll);                       // Ausschnittkante
    for (const s of [-1, 1]) { l(sp([[28, 722], [34, 704], [30, 692]], s), 2.2, F.shirtL, voll); l(sp([[82, 682], [88, 650], [90, 620]], s), 2.6, F.shirtL, { a: 0.9, e: 0.9 }); fa([[s * 86, 520], [s * 68, 506], [s * 62, 486]], 10); l(sp([[78, 600], [80, 530], [84, 470]], s), 2, F.shirtL, { a: 0.6, e: 0.6 }); }
    fa([[-30, 570], [-12, 560], [8, 566]], 8); fa([[-26, 480], [-6, 470], [12, 474]], 8); fa([[34, 640], [44, 610], [40, 580]], 7);
    T.clip(r, kurve(R([[-62, 500, 1], [-22, 502, 1], [-20, 462, 1], [-60, 458, 1]])), F.flick);         // aufgenähter Flicken
    for (const [a, b] of [[[-62, 500], [-22, 502]], [[-22, 502], [-20, 462]], [[-20, 462], [-60, 458]], [[-60, 458], [-62, 500]]]) T.linie(R([a, b]), 1.8, 0x3e4a34, { ref: r, a: 1, e: 1 });
    for (const [u, v, rx, ry] of [[40, 600, 18, 10], [-50, 560, 14, 8], [20, 470, 22, 9]]) { const p = rumpf([u, v]); T.clip(r, ellipse(p[0], p[1], rx, ry), F.shirtS, { alpha: 0.5 }); }   // Dreckflecken
  }

  // ---------- Kopf (kantiger als Ruffy, kein Pausbacken-Kind) ----------
  const KG = 1.02;
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 106) ** 2)) * 86 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  function kopfHinten() {                                                                              // längeres Haar: fällt über Ohren und in den Nacken
    const l = [[[-62, 154], [-146, 128], 46, 0.16], [[-66, 126], [-152, 80], 44, 0.14], [[-64, 98], [-142, 30], 44, 0.12], [[-54, 72], [-116, -12], 42, 0.1], [[-34, 56], [-72, -34], 38, 0.08],
      [[62, 154], [148, 132], 46, -0.16], [[66, 126], [154, 86], 44, -0.14], [[64, 98], [144, 34], 44, -0.12], [[54, 72], [118, -8], 42, -0.1], [[34, 56], [74, -30], 38, -0.08]];
    const h = ([u, v]) => H([u - si * 30, v]);
    const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 126, 94, 100).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    for (const [a, b] of [[[-92, 136], [-126, 124]], [[-94, 108], [-128, 84]], [[-86, 78], [-112, 40]], [[94, 138], [124, 128]], [[96, 110], [126, 90]]]) T.linie([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 4], b].map(h), 4.4, F.haarH, { ref: r });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                         // Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[80, 124], [96, 134], [108, 124], [106, 101], [94, 81], [82, 83]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[88, 121], [99, 121], [98, 103], [90, 95]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    const um = [[0, -kf], [28, 3 - kf * 0.95], [56, 17 - kf * 0.6], [80, 46], [89, 90], [90, 140], [82, 190], [48, 227], [0, 239]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    for (const s of [-1, 1]) {                                                                         // Wangen: Lichtfleck, Kieferschatten, Sommersprossen
      const w = G([s * 66, 62]); T.clip(r, ellipse(w[0], w[1], 17, 10, W.kopf.a), F.wange, { alpha: 0.6 });
      l([[s * 62, 40], [s * 52, 24], [s * 36, 12]], 3, F.hautS, { a: 0.2, e: 0.2 });
      for (const [u, v] of [[24, 86], [36, 80], [48, 88], [58, 78], [30, 70], [44, 66], [54, 62], [18, 96]]) { const p = G([s * u, v]); T.clip(r, ellipse(p[0], p[1], 2.7, 2.5), F.sommer); }
    }
    for (const s of [-1, 1]) auge(s);
    l([[-52, 156], [-48, 130]], 4, 0xa8504a, { a: 0.4, e: 0.3 }); l([[-57, 143], [-43, 145]], 2.2, 0xa8504a);   // kleine Narbe in der rechten Braue (Bild links)
    T.linie([[-2, 98], [-5, 90], [-1, 83], [6, 85]].map((p) => G(p, 8)), 3.8, TINTE, { ref: r, a: 0.1, e: 0.3 });   // schmale gerade Nase
    l([[-14, 78], [0, 75], [14, 78]], 2.4, F.hautS, { a: 0.3, e: 0.3 });
    mundZeichnen(l);
    for (const s of [-1, 1]) traenen(s);
    haareVorn();
  }
  function auge(s) {
    const cx = s * 39, cy = 108, off = Math.max(0, Math.min(1.15, Z.lid)), { hoch, zorn } = Z.braue, by = 140 + hoch * 10, zn = zorn * 11, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 22, by - zn - 3], [cx - s * 2, by + 3 - zn * 0.3], [cx + s * 25, by - 2 + zn * 0.5]]), 10, F.braue, { a: 0.75, e: 0.1 });   // dicke dunkle Braue
    if (Z.auge === 'bogen' || off < 0.08) {
      const k = Z.auge === 'bogen' ? 15 : -8, y0 = Z.auge === 'bogen' ? cy - 5 : cy - 6;
      T.linie(g([[cx - 26, y0], [cx - 14, y0 + k * 0.8], [cx, y0 + k], [cx + 14, y0 + k * 0.8], [cx + 26, y0]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      return;
    }
    const ek = 0.94;
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: off * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: [0x14100e, 0x3a2c22, 0x7a5a46], haut: C.haut, gr: ek });
    T.linie(g([[cx - s * 24, cy - 20], [cx - s * 4, cy - 24], [cx + s * 24, cy - 17]]), 3, F.hautS, { a: 0.2, e: 0.2 });   // Schatten unter der Braue
    T.linie(g([[cx - 22, cy - 15], [cx, cy - 20], [cx + 22, cy - 14]]), 3, 0x9a6a5a, { a: 0.2, e: 0.2, alpha: 0.7 });  // Augenringe: müder, harter Blick
  }
  function traenen(s) {
    if (!(Z.traenen > 0)) return;
    const cx = s * 39, cy = 108, o = cy - 18, n = o - 64 * Z.traenen, g = (q) => q.map((p) => G(p));
    const t = T.flaeche([kurve(g([[cx - 6, o], [cx + 6, o], [cx + 8, mixe(o, n, 0.65)], [cx + 5.5, n], [cx - 5.5, n], [cx - 8, mixe(o, n, 0.65)]]))], { farbe: F.traene, kontur: 3 });
    T.linie(g([[cx - 2.5, o - 6], [cx - 3.5, mixe(o, n, 0.85)]]), 3, 0xffffff, { ref: t });
    if (Z.traenen > 0.8) { const d = G([s * 80, cy - 26]); T.flaeche([ellipse(d[0], d[1], 5, 7.5)], { farbe: F.traene, kontur: 2.6 }); }
  }
  function mundZeichnen(l) {
    let Mu = MUND[Z.mund] ?? MUND.schief; const m = Z.mundAuf, strich = !!Mu.linie;
    if (strich) {
      if (m < 0.06) { l(Mu.linie, 5); if (Z.mund === 'schief') l([[30, 60], [38, 58], [38, 50]], 2.6, F.hautL); if (Z.mund !== 'finsterM') l([[-8, 30], [2, 28.5], [10, 31]], 2.4, F.hautL); return; }
      Mu = MUND.klein;
    }
    const o = Mu.o, u = Mu.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e]), offen = Mu.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: Mu.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (Mu.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 3, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.56, -0.29, 0, 0.29, 0.56, 0.8]) T.linie([G([t * b, oy + 20]), G([t * b * 0.94, uy - 6])], 2.2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-28, uy - 15], [0, uy + 13 + m * 6], [28, uy - 15], [0, uy - 28]], F.zunge);
      if (Mu.zahn) c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 10], [b * 0.55, oy - 12], [0, oy - 16], [-b * 0.55, oy - 12], [-b, o[0][1] - 10]], F.zahn);
    }
    if (Z.mund === 'grinsen' || Z.mund === 'lachen') for (const s of [-1, 1]) l([[s * 57, 71], [s * 64, 66], [s * 65, 56]], 3.6);
  }
  function haareVorn() {                                                                               // Haube, geteilter Pony und wellige Büschel als eine Form
    const v = [[[-88, 192], [-106, 98], 36, 0.1], [[-80, 198], [-90, 128], 28, -0.08], [[88, 192], [106, 102], 36, -0.1], [[80, 198], [88, 132], 28, 0.08],
      [[-58, 208], [-72, 160], 36, 0.16], [[-34, 210], [-30, 150], 34, -0.14], [[-8, 211], [-5, 158], 32, 0.12], [[18, 211], [36, 150], 36, -0.14], [[46, 208], [68, 158], 34, -0.12], [[70, 204], [92, 152], 30, -0.1]];
    const oben = [[[-72, 226], [-122, 244], 52, 0.14], [[-40, 246], [-66, 286], 50, 0.1], [[-6, 254], [-10, 298], 48, 0.04], [[28, 252], [48, 292], 48, -0.08], [[60, 240], [106, 266], 50, -0.12], [[80, 218], [124, 226], 46, -0.12]];
    const haube = kurve([[-95, 152, 1], [-99, 192], [-85, 229], [-47, 255], [0, 262], [47, 255], [85, 229], [99, 192], [95, 152, 1], [82, 200], [42, 204], [0, 205], [-42, 204], [-82, 200]]).map(([q, z]) => H([q + si * 14, z]));
    const lage = ([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(([q, z]) => H([q + si * (Math.abs(b[0]) < 60 ? 40 : 10), z]));
    const hr = T.form([haube, ...v.map(lage), ...oben.map((o, i) => lage(o, i + 20))], C.haar, { kontur: 4.4, d: 6, schraff: false });
    const gl = (q, w) => T.linie(q.map(([a, b]) => H([a + si * 14, b])), w, F.haarH, { ref: hr });
    gl([[-92, 164], [-98, 118]], 4); gl([[92, 164], [99, 122]], 4); gl([[-30, 190], [-33, 170]], 4); gl([[27, 190], [26, 172]], 4);
    gl([[-78, 208], [-58, 236], [-26, 248]], 6); gl([[-64, 204], [-50, 222], [-34, 230]], 3.4);
    gl([[-58, 250], [-70, 272]], 3.6); gl([[-12, 262], [-18, 284]], 3.6); gl([[26, 260], [30, 280]], 3.6); gl([[66, 246], [80, 262]], 3.6);
  }

  // ---------- Gegenstände in der Hand und Baumstumpf mit Schalen ----------
  const STUMPF = { x: 410, h: 300 };
  const stumpfSzene = () => {
    stumpf(T, [STUMPF.x, 0], 130, STUMPF.h);
    [[-70, 0.8], [0, null], [70, 0.8]].forEach(([d, f]) => schale(T, [STUMPF.x + d, STUMPF.h + 36], 44, f ?? Z.fuell, 0));
  };
  function halt(X) {
    const it = Z.halt[X]; if (!it) return;
    const w = W['hand_' + X], g = HG * Z.handGr[X], gp = dreh([0, -34 * g], w.a), p = [w.p[0] + gp[0], w.p[1] + gp[1]], a = Z.haltW[X], Mo = lokal(p, a);
    if (it === 'rohr') rohrEisen(T, Mo([0, -Z.rohrLang[0]]), Mo([0, Z.rohrLang[1]]), 15);
    else if (it === 'flasche') { const m = flasche(T, p, a); if (Z.giesst > 0) strahl(T, m, [STUMPF.x, STUMPF.h + 40], 9); }
    else if (it === 'schale') schale(T, Mo([0, 40]), 56, Z.fuell, a);
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    if (Z.stumpf) stumpfSzene();
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }               // größere Zahl = weiter vorn
    hosenVorn(); halsBrust();
    for (const X of lage('hinter')) arm(X);
    shirt();
    if (Z.haltHinten) for (const X of ['R', 'L']) halt(X);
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
    wurzel, knochen: K, zustand: Z, variante: 'acekind_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: M, skala: SK,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.standard; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn }, traenen: g.traenen ?? 0 }); return fig; },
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
    halt: { L: null, R: null }, haltW: { L: 0, R: 0 }, haltHinten: false, rohrLang: [430, 270], stumpf: 0, giesst: 0, fuell: 0.6 });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
const B = MASSE.knoechel;
export const POSEN = {
  stehen(fig, Z, K) {                                                   // aufrecht, trotzig; mit Option rohr steht das Eisenrohr wie ein Stock neben ihm
    K.kopf.rotation.z = 0.03; fig.stelle('L', [52, B]).stelle('R', [-52, B]).greife('L', [131, 424], 0.1);
    if (Z.rohrOpt) { fig.greife('R', [-150, 452], 0.06); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.halt.R = 'rohr'; Z.haltW.R = 0.05; Z.rohrLang = [458, 242]; }
    else fig.greife('R', [-131, 424], -0.1);
  },
  rohr_schulter(fig, Z, K) {                                            // Rohr auf der rechten Schulter (Bild links), Gewicht auf einem Bein, linke Faust in der Hüfte
    K.becken.position.set(-8, 384, 0); K.becken.rotation.z = -0.04; K.brust.rotation.z = 0.05; K.hals.rotation.z = 0.02; K.kopf.rotation.z = 0.08;
    fig.stelle('R', [-70, B]).stelle('L', [90, B]);
    fig.greife('R', [-108, 470], 0.5); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.halt.R = 'rohr'; Z.haltW.R = 0.31; Z.rohrLang = [230, 520]; Z.haltHinten = true;
    fig.greife('L', [128, 442], 0.9); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
  },
  einschenken(fig, Z, K) {                                              // gießt Sake aus der Flasche in die drei Schalen auf dem Baumstumpf (rechts im Bild)
    K.brust.rotation.z = -0.06; K.hals.rotation.z = -0.03; K.kopf.rotation.z = -0.08;
    fig.stelle('L', [64, B]).stelle('R', [-56, B]);
    fig.greife('L', [300, 560], 1.4, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor'; Z.halt.L = 'flasche'; Z.haltW.L = 2.0; Z.giesst = 1; Z.stumpf = 1; Z.fuell = 0.5;
    fig.greife('R', [-120, 450], -0.5); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.blick = [0.8, -0.6];
  },
  schale_heben(fig, Z, K) {                                             // hebt die rote Schale zum Schwur („Wer zusammen trinkt, ist Bruder“), linke Faust in der Hüfte
    K.brust.rotation.z = 0.03; K.kopf.rotation.z = 0.06;
    fig.stelle('L', [58, B]).stelle('R', [-58, B]);
    fig.greife('R', [-215, 770], 3.0, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'locker'; Z.arm.R = 'vor'; Z.halt.R = 'schale'; Z.haltW.R = 0; Z.fuell = 0.85;
    fig.greife('L', [128, 442], 0.9); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
  },
};
