// figur_moria_plus.js – Gecko Moria (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung Thriller Bark („Schattendieb“, Film Abschnitt 102).
// Gleicher Zeichner wie figur_ruffy_plus.js. Moria ist 6,92 m (Wiki) = rund 5880 px bei 850 px/m. Gebaut wird in einem 1760-Einheiten-Raum (Scheitel samt Hörnern),
// die Wurzel wird intern mit SK = 3,34 vergrößert; dadurch ist bei FILM_MASSSTAB (0,30) die Strichstärke genau wie bei Ruffy.
// EMPFOHLENER FILM-MASSSTAB: 0.30 (Figur dann rund 1764 px hoch, Kopf und Ruffy passen zusammen ins Hochformat). Aufruf: erstelleMoria(stil, { x, y, massstab: FILM_MASSSTAB }).
// Merkmale (opwiki „Erscheinung“, aus dem Gedächtnis – Wiki-Seite war per Abruf gesperrt, Farben NICHT belegt!): riesig, birnenförmig (schmale Schultern, gewaltiger Bauch/Hüfte),
// lange Kopfform mit breitem Kiefer, riesiges Grinsen mit spitzen Zähnen, kleine Augen mit dunklen Ringen, zwei gebogene Hörner oben am Kopf, große spitze Ohren, wirres schwarzes Haar,
// dick GENÄHTER Hals (Quernaht mit Stichen), langer dunkler Mantel mit hohem cremefarbenem Rüschenkragen und rotem Futter, gestreiftes Hemd, Hose, Stiefel, Riesenschere.
// FARBEN: siehe F (alle geschätzt). Zustand: fig.zustand.schere (0/1 Schere sichtbar), .schereAuf (0..1 Klingen offen), .sw (Neigung der Schere, rad).
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const HOEHE_PX = 5880, FILM_MASSSTAB = 0.30, SK = 3.34;
export const F = {
  haut: 0xd8cdd9, hautS: 0xa392ad, hautL: 0x5c4870, hautH: 0xf5eef5, nagel: 0x8a6a98, ring: 0x6a4a82,
  mantel: 0x4e2a62, mantelS: 0x2e1440, mantelL: 0x8a5ea0, futter: 0xb02a3a, futterS: 0x6e1422,
  kragen: 0xf1e6c6, kragenS: 0xb9a77c, kragenL: 0x7a6a44, hemd: 0xeee6d4, hemdS: 0xb0a690, hemdL: 0x1e1a26, streifen: 0x2a2434,
  hose: 0xb08c2e, hoseS: 0x76591a, hoseL: 0x453208, hoseH: 0xe0c262, stiefel: 0x3a2822, stiefelS: 0x1c120f, stiefelH: 0x7a5a4c,
  horn: 0xe8dcc0, hornS: 0xa89874, hornL: 0x6a5a3c, hornH: 0xfffaea, haar: 0x1c1a2c, haarS: 0x0e0c18, haarL: 0x06040a, haarG: 0x5a5c8e,
  klinge: 0xaab0bc, klingeS: 0x6c7488, klingeL: 0x3c4254, klingeH: 0xf4f8ff, griff: 0xd9902c, griffS: 0x94601a, griffL: 0x553408, griffH: 0xffd98a,
  naht: 0x2a1530, zahn: 0xfbfaf5, mund: 0x4a0c1a, zunge: 0xc4506a,
};
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xb8a8c4, l: F.hautL, g: F.hautH }, mantel: { h: F.mantel, s: F.mantelS, r: 0x3a1c4c, l: 0x5a3a70, g: F.mantelL },
  futter: { h: F.futter, s: F.futterS, r: 0x8a1c2c, l: 0x4a0c18, g: 0xe86a74 }, kragen: { h: F.kragen, s: F.kragenS, r: 0xd2c49e, l: F.kragenL, g: 0xffffff },
  hemd: { h: F.hemd, s: F.hemdS, r: 0xcec4ae, l: F.hemdL, g: 0xffffff }, hose: { h: F.hose, s: F.hoseS, r: 0x8e6e20, l: F.hoseL, g: F.hoseH },
  stiefel: { h: F.stiefel, s: F.stiefelS, r: 0x2a1a15, l: 0x120a08, g: F.stiefelH }, horn: { h: F.horn, s: F.hornS, r: 0xc6b890, l: F.hornL, g: F.hornH },
  haar: { h: F.haar, s: F.haarS, r: 0x12101e, l: F.haarL, g: F.haarG }, klinge: { h: F.klinge, s: F.klingeS, r: 0x8a92a4, l: F.klingeL, g: F.klingeH },
  griff: { h: F.griff, s: F.griffS, r: 0xb67420, l: F.griffL, g: F.griffH },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 240, unterarm: 220, oberschenkel: 370, unterschenkel: 346, knoechel: 84 };
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Handformen (wie Shanks): Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x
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
const FR = [9.4, 9.8, 9.3, 8.1], HG = 1.5;                                   // Fingerradien, Handgröße (riesige Hände)

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links, zahn 'spitz' = Haifischzähne
const MUND = {
  standard: { o: [[-74, 70, 1], [-38, 54], [0, 50], [38, 54], [74, 70, 1]], u: [[64, 40], [34, 14], [0, 8], [-34, 14], [-64, 40]], zahn: 'spitz', falten: 1 },
  lachen: { o: [[-82, 78, 1], [-42, 60], [0, 56], [42, 60], [82, 78, 1]], u: [[68, 34], [38, -4], [0, -14], [-38, -4], [-68, 34]], zahn: 'spitz', kiefer: 14, falten: 1 },
  hohn: { o: [[-70, 58, 1], [-36, 50], [0, 46], [36, 54], [74, 78, 1]], u: [[60, 44], [32, 24], [0, 18], [-32, 22], [-62, 38]], zahn: 'spitz', falten: 1 },
  zu: { linie: [[-42, 44], [-14, 40], [14, 40], [42, 44]] },
  ernst: { linie: [[-40, 40], [0, 43], [40, 39]] },
  wut: { o: [[-62, 54, 1], [-32, 62], [0, 64], [32, 62], [62, 54, 1]], u: [[60, 30, 1], [30, 16], [0, 12], [-30, 16], [-60, 30, 1]], zahn: 'spitz' },
  traurig: { linie: [[-40, 34], [-14, 42], [14, 42], [40, 34]] },
  schreck: { o: [[-28, 54], [0, 64], [28, 54]], u: [[32, 20], [0, -6], [-32, 20]], kiefer: 12 },
  klein: { o: [[-30, 50, 1], [0, 51], [30, 50, 1]], u: [[20, 38], [0, 32], [-20, 38]] },
};
const GES = {
  standard: { mund: 'standard', auge: 'normal', offen: 0.7, zorn: 0.2, hoch: 0.1 }, neutral: { mund: 'zu', auge: 'normal', offen: 0.7, zorn: 0, hoch: 0 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.62, zorn: 0.8, hoch: -0.3 }, wut: { mund: 'wut', auge: 'normal', offen: 0.78, zorn: 1.3, hoch: -0.5 },
  traurig: { mund: 'traurig', auge: 'normal', offen: 0.55, zorn: -1, hoch: 0.3 }, schreck: { mund: 'schreck', auge: 'normal', offen: 1.35, zorn: -0.4, hoch: 1 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 0.7, zorn: 0, hoch: 0.6 }, hohn: { mund: 'hohn', auge: 'normal', offen: 0.5, zorn: 0.6, hoch: 0.5 },
};

export function erstelleMoria(stil, { x = 540, y = 230, massstab = 1 } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'moria'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  // eigenes Skelett: birnenförmig – schmale Schultern (±150), gewaltige Hüfte, kurze dicke Beine, großer langer Kopf
  kn('becken', null, [0, 820]); kn('bauch', 'becken', [0, 930]); kn('brust', 'bauch', [0, 1090]); kn('hals', 'brust', [0, 1260]); kn('kopf', 'hals', [0, 1360]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 150, 1230]); kn('unterarm_' + X, 'oberarm_' + X, [s * 150, 990]); kn('hand_' + X, 'unterarm_' + X, [s * 150, 770]);
    kn('oberschenkel_' + X, 'becken', [s * 90, 800]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 90, 430]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 90, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {
    lid: 1, augeOffen: 0.7, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.1, zorn: 0.2 }, mund: 'standard', auge: 'normal',
    schere: 0, schereAuf: 0.3, sw: 0,
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'vor', R: 'vor' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
  };
  let W = {};
  const fk = () => {
    W = {};
    const lauf = (n, p, a) => {
      const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z;
      W[n] = { p: P, a: A }; for (const c of b.children) if (c.isBone) lauf(c.name, P, A);
    };
    lauf('becken', [0, 0], 0);
  };
  const an = (n, p) => { const w = W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  const rumpf = (p) => {
    const t = Math.min(1, Math.max(0, (p[1] - 840) / 250)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const entlang = (p, q, s, f = 1) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e];
  };
  const wx = (t) => Z.wind * 40 * t * t;

  // ---------- Bein: Stiefel und Hose ----------
  const FS = 1.28;
  function stiefel(s) {
    const X = s > 0 ? 'L' : 'R', f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const r = T.form([kurve([[-50, 70, 1], [48, 70, 1], [52, 8], [70, -14], [124, -32], [170, -50], [184, -72], [168, -84, 1], [-52, -84, 1], [-60, -30]].map(fp))], C.stiefel, { d: 14 });
    T.linie([[-56, -70], [170, -70]].map(fp), 5, 0x120a08, { ref: r });                               // Sohle
    T.linie([[-60, -58], [-50, -84]].map(fp), 6, 0x120a08, { ref: r });                               // Absatz
    T.linie([[60, -2], [92, -22], [134, -34]].map(fp), 3.2, F.stiefelH, { ref: r, a: 0.6, e: 0.4 });  // Glanz
    T.linie([[34, 30], [100, -16]].map(fp), 2.4, F.stiefelS, { ref: r });                             // Faltenwurf Spann
  }
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X].p, Q = entlang(h, k, s, 1.1), Q2 = entlang(k, f, s, 1.1);
    const b = rohr([h, k, [f[0], f[1] + 30]], [[0, 100], [0.3, 92], [0.5, 80], [0.56, 78], [0.7, 74], [1, 70]], 28, 0.2), r = T.form(b.polys, C.hose, { d: 18 });
    for (const [l, w] of [[[b.an(0.12, 0.9 * s), b.an(0.2, 0.3 * s), b.an(0.3, 0.2 * s)], 14], [[b.an(0.44, -0.9), b.an(0.5, -0.3)], 13], [[b.an(0.64, 0.9 * s), b.an(0.7, 0.35 * s), b.an(0.8, 0.3 * s)], 11], [[b.an(0.86, -0.8), b.an(0.9, -0.2)], 10]]) T.falte(r, l, w, C.hose);
    T.linie([b.an(0.46, 0), b.an(0.5, 0.2), b.an(0.54, 0)], 3, F.hoseL, { ref: r });                // Kniefalte
    const m = T.form([kurve([Q2(0.78, -78, 1), Q2(0.78, 78, 1), Q2(0.96, 76, 1), Q2(0.96, -76, 1)])], C.hose, { d: 8, kontur: 5.5, schraff: false });   // Hosenbündchen
    T.linie([Q2(0.82, -74), Q2(0.86, 0), Q2(0.82, 74)], 2.6, F.hoseL, { ref: m, a: 0.8, e: 0.8 });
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
        T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.nagel);                                       // dunkel lackierte Nägel
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), F.haut);
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, F.hautL);
      if (!faust && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, F.hautL);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), F.haut);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, F.hautL, { ref: dr });
  }

  // ---------- Arm: dicker Mantelärmel mit Rüschenmanschette ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s);
    const hs = [e[0] + (h[0] - e[0]) * 0.84, e[1] + (h[1] - e[1]) * 0.84];
    hand(X, [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 28, 27)]);
    const b = rohr([a, e, hs], [[0, 56], [0.12, 55], [0.3, 50], [0.5, 46], [0.57, 46], [0.72, 48], [0.9, 44], [1, 44]], 28, 0.3), r = T.form(b.polys, C.mantel, { d: 20 });
    const q = (v) => v * s;
    for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 15], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 14],
      [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 13], [[b.an(0.36, q(-0.9)), b.an(0.4, q(-0.4))], 11], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 12]]) T.falte(r, l, w, C.mantel);
    T.linie([b.an(0.04, q(0.1)), b.an(0.3, q(0.5)), b.an(0.5, q(0.7))], 4, F.mantelL, { ref: r, a: 0.2, e: 0.2 });
    // Rüschenmanschette (cremefarben, gezackt)
    const zz = []; for (let i = 0; i <= 10; i++) zz.push(U(0.88 + (i % 2) * 0.03, -44 + i * 8.8, i % 2 ? 0 : 1));
    const bd = T.form([kurve([U(0.74, -50, 1), U(0.74, 50, 1), U(0.84, 48, 1), ...zz.reverse().map((p) => [p[0], p[1], 1]), U(0.84, -48, 1)].map((p) => p))], C.kragen, { d: 8, kontur: 5, schraff: false });
    T.linie([U(0.78, -46), U(0.8, 0), U(0.78, 46)], 2.4, F.kragenL, { ref: bd, a: 0.8, e: 0.8 });
    for (const t of [-28, -10, 10, 28]) T.linie([U(0.76, t), U(0.86, t + 3)], 2.2, F.kragenL, { ref: bd, a: 0.7, e: 0.7 });
  }
  function schulter(X) {                                                                                // Schulterwulst aus Mantelstoff
    const s = X === 'L' ? 1 : -1, p = W['oberarm_' + X].p, r = T.form([ellipse(p[0], p[1] - 10, 66, 60)], C.mantel, { d: 12, kontur: 6 });
    T.falte(r, [[p[0] + s * 30, p[1] + 50], [p[0] + s * 24, p[1] + 10], [p[0] + s * 8, p[1] - 22]], 12, C.mantel);
  }

  // ---------- Mantel, Kragen, Rumpf ----------
  const halb = [[40, 1262], [150, 1246], [200, 1150], [290, 980], [380, 780], [434, 580, 1]];
  function mantelHinten() {
    const w = wx(1), pts = [...halb.map(([u, v, e]) => [u + (e ? w : 0), v, e]), [340 + w, 478], [150, 506], [0, 498], [-150, 506], [-340 - w, 478], ...sp(halb.map(([u, v, e]) => [u + (e ? w : 0), v, e]), -1).reverse()];
    const r = T.form([kurve(R(pts))], C.mantel, { d: 26 });
    for (const [u, o, b] of [[-340, 900, 18], [-240, 840, 16], [-120, 800, 15], [-20, 780, 14], [90, 800, 14], [220, 840, 16], [330, 900, 18]]) T.falte(r, R([[u, o], [u * 1.05, (o + 500) / 2], [u * 1.1 + w, 520]]), b, C.mantel);
    T.linie(R([[-340, 486], [0, 504], [340, 486]]), 3, 0x5a3a70, { ref: r, a: 0.8, e: 0.8 });
  }
  function kragenHinten() {                                                                             // hoher, gezackter Rüschenkragen hinter dem Kopf
    const h = [[30, 1250, 1], [160, 1236, 1], [236, 1300, 1], [250, 1390], [240, 1470, 1], [216, 1446], [200, 1492, 1], [174, 1448], [152, 1484, 1], [122, 1440], [98, 1470, 1], [60, 1436], [0, 1446]];
    const r = T.form([kurve([...h, ...sp(h.slice(0, -1), -1).reverse()].map((p) => an('brust', p)))], C.kragen, { d: 16 });
    for (const u of [-210, -170, -130, -90, 90, 130, 170, 210]) T.linie([[u, 1300], [u * 1.06, 1430]].map((p) => an('brust', p)), 2.4, F.kragenL, { ref: r, a: 0.6, e: 0.4 });
  }
  function koerper() {
    const nk = [[-64, 1400], [64, 1400], [78, 1300], [92, 1236], [-92, 1236], [-78, 1300]];
    const r = T.form([kurve(nk.map((p) => an('hals', p)))], C.haut, { d: 16 }), k = W.kopf;
    const ks = kurve([[-90, 60], [-76, 6], [-44, -30], [0, -44], [48, -36], [88, 0], [100, 60]]).map(([u, v]) => { const q = dreh([u * 1.22, v * 1.22], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    T.clip(r, ks.map(([u, v]) => [u + 2, v]), F.hautS); T.clip(r, ks.map(([u, v]) => [u + 2, v - 22]), F.hautS);
    // dick genähter Hals: Quernaht mit senkrechten Stichen
    const hn = (p) => an('hals', p);
    T.linie([[-80, 1316], [-40, 1310], [0, 1308], [40, 1310], [80, 1316]].map(hn), 6.5, F.naht, { ref: r });
    for (let u = -72; u <= 72; u += 12) T.linie([[u, 1298 + Math.abs(u) * 0.08], [u + 1.5, 1326 + Math.abs(u) * 0.08]].map(hn), 3.4, F.naht, { ref: r });
    T.linie([[-70, 1334], [-30, 1330], [30, 1330], [70, 1334]].map(hn), 2.2, F.hautL, { ref: r, a: 0.5, e: 0.5 });
    T.linie([[-70, 1286], [-30, 1286], [30, 1286], [70, 1290]].map(hn), 2.2, F.hautL, { ref: r, a: 0.5, e: 0.5 });
    // gestreiftes Hemd zwischen den Mantelhälften
    const hm = T.form([kurve(R([[-90, 1196, 1], [90, 1196, 1], [132, 1000], [152, 780], [142, 520, 1], [-142, 520, 1], [-152, 780], [-132, 1000]]))], C.hemd, { d: 16, schraff: false });
    for (let u = -140; u <= 140; u += 26) T.linie(R([[u * 0.6, 1196], [u * 1.0, 1000], [u * 1.06, 780], [u * 1.02, 520]]), 9, F.streifen, { ref: hm, a: 1, e: 1 });
    T.falte(hm, R([[-30, 1000], [-24, 920], [-10, 840]]), 14, C.hemd); T.falte(hm, R([[50, 880], [40, 780], [30, 690]]), 14, C.hemd);
  }
  function mantelVorn(s) {
    const w = wx(0.6);
    const aussen = [[s * 70, 1266, 1], [s * 150, 1250], [s * 200, 1150], [s * 290, 980], [s * 385, 760], [s * 440 + w, 560, 1]], saum = [[s * 344 + w, 474, 1], [s * 170, 498], [s * 116, 502, 1]];
    const innen = [[s * 112, 700], [s * 92, 900], [s * 72, 1080], [s * 58, 1190], [s * 60, 1262, 1]];
    const fut = T.form([kurve(R([[s * 62, 1262, 1], [s * 70, 1190], [s * 90, 1080], [s * 112, 900], [s * 132, 700], [s * 130, 500, 1], [s * 100, 500, 1], [s * 94, 700], [s * 72, 900], [s * 52, 1080], [s * 40, 1190], [s * 38, 1262, 1]]))], C.futter, { d: 8, kontur: 5, schraff: false });
    const r = T.form([kurve(R([...aussen, ...saum, ...innen]))], C.mantel, { d: 24 });
    for (const [u, o, b] of [[250, 1060, 17], [340, 880, 17], [230, 800, 15], [160, 720, 15], [390, 700, 16], [290, 620, 14]]) T.falte(r, R([[s * u, o], [s * (u + 12), (o + 520) / 2], [s * (u + 26) + w, 520]]), b, C.mantel);
    T.linie(R([[s * 124, 506], [s * 120, 700], [s * 96, 900], [s * 76, 1080], [s * 62, 1190]]), 7, F.kragen, { ref: r, a: 0.3, e: 0.3 });   // cremefarbene Kante
    T.linie(R([[s * 70, 1256], [s * 154, 1236], [s * 204, 1146], [s * 290, 980]]), 4.6, F.mantelL, { ref: r, a: 0.3, e: 0.2 });
    T.linie(R([[s * 150, 500], [s * 344 + w, 478]]), 3, 0x5a3a70, { ref: r, a: 0.7, e: 0.7 });
    void fut;
  }
  function kragenVorn(s) {
    const r = T.form([kurve(R([[s * 72, 1290, 1], [s * 96, 1342], [s * 130, 1384, 1], [s * 160, 1346], [s * 188, 1388, 1], [s * 214, 1336], [s * 250, 1286, 1], [s * 196, 1214], [s * 110, 1206], [s * 50, 1240]]))], C.kragen, { d: 12, kontur: 5.5 });
    for (const [a, b] of [[[s * 80, 1250], [s * 100, 1338]], [[s * 120, 1240], [s * 150, 1356]], [[s * 170, 1236], [s * 200, 1330]]]) T.linie(R([a, b]), 2.4, F.kragenL, { ref: r, a: 0.6, e: 0.3 });
    T.linie(R([[s * 60, 1306], [s * 120, 1352], [s * 150, 1344]]), 4, 0xffffff, { ref: r, a: 0.1, e: 0.4 });
  }

  // ---------- Riesenschere ----------
  function schere() {
    const w = W.hand_R, sw = Z.sw, up = [-Math.sin(sw), Math.cos(sw)], O = [w.p[0] + up[0] * 250, w.p[1] + up[1] * 250], auf = 0.03 + Z.schereAuf * 0.3;
    for (const sg of [1, -1]) {
      const a = sw + sg * auf, M = ([u, v, e]) => { const q = dreh([u, v], a); return [O[0] + q[0], O[1] + q[1], e]; };
      // Klinge (hinter dem Drehpunkt kurz, dann lang), Schneide an der Innenseite
      const kl = T.form([kurve([[-34, -40, 1], [-44, 120], [-40, 400], [-20, 640], [0, 760, 1], [34, 620], [50, 400], [52, 120], [40, -40, 1]].map(M))], C.klinge, { d: 10, kontur: 5.5 });
      T.linie([[-14, 60], [-10, 400], [0, 700]].map(M), 4, F.klingeH, { ref: kl, a: 0.3, e: 0.3 });
      T.linie([[-22, 120], [-18, 500]].map(M), 2.2, F.klingeL, { ref: kl });
      // Griff: Stiel zum Ring auf der anderen Seite
      const gr = T.form([kapsel(M([0, -30]), M([-sg * 12, -150]), 17, 15)], C.griff, { d: 6, kontur: 5.5, schraff: false });
      const c = M([-sg * 28, -250]); T.linie(Array.from({ length: 17 }, (_, i) => { const t = i / 16 * Math.PI * 2, q = dreh([Math.cos(t) * 66, Math.sin(t) * 92], a); return [c[0] + q[0], c[1] + q[1]]; }), 26, TINTE, { a: 1, e: 1 });
      T.linie(Array.from({ length: 17 }, (_, i) => { const t = i / 16 * Math.PI * 2, q = dreh([Math.cos(t) * 66, Math.sin(t) * 92], a); return [c[0] + q[0], c[1] + q[1]]; }), 15, F.griff, { a: 1, e: 1 });
      T.linie([[-42, -300], [-60, -250], [-52, -190]].map((p) => M([p[0] - sg * 28, p[1]])), 4, F.griffH, { a: 0.2, e: 0.2 });
      void gr;
    }
    const o = T.form([ellipse(O[0], O[1], 24, 24)], C.klinge, { d: 4, kontur: 5, schraff: false }); void o;                       // Nietkopf
    T.flaeche([ellipse(O[0], O[1], 9, 9)], { farbe: F.klingeL, kontur: 2 });
  }

  // ---------- Kopf ----------
  const KG = 1.22;
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  function kopfHinten() {
    const l = [[[-60, 222], [-140, 150], 50, 0.14], [[-70, 190], [-160, 90], 50, 0.12], [[-76, 150], [-172, 20], 48, 0.1], [[-74, 110], [-164, -50], 46, 0.08], [[-60, 80], [-140, -110], 42, 0.06],
      [[60, 222], [142, 154], 50, -0.14], [[70, 190], [162, 96], 50, -0.12], [[76, 150], [172, 26], 48, -0.1], [[74, 110], [166, -44], 46, -0.08], [[60, 80], [142, -104], 42, -0.06]];
    const h = ([u, v]) => H([u - si * 30, v]);
    const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 150, 92, 108).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    for (const [a, b] of [[[-90, 190], [-140, 120]], [[-96, 140], [-150, 40]], [[-92, 100], [-150, -30]], [[90, 190], [140, 122]], [[96, 140], [152, 46]], [[92, 100], [152, -26]]]) T.linie([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2 + 3], b].map(h), 4, F.haarL, { ref: r });
    for (const s of [-1, 1]) {                                                                          // Hörner: gebogen nach oben, Spitzen leicht nach innen
      const hp = [[s * 54, 214], [s * 94, 250], [s * 108, 296], [s * 92, 338], [s * 66, 358]].map((p) => H([p[0] - si * 10, p[1]]));
      const hr = rohr(hp, [[0, 27], [0.5, 19], [1, 4]], 26, 0.3), hf = T.form(hr.polys, C.horn, { d: 8, kontur: 5.5, schraff: false });
      for (const t of [0.2, 0.38, 0.56, 0.74]) T.linie([hr.an(t, -1), hr.an(t + 0.02, 0), hr.an(t, 1)], 2.4, F.hornL, { ref: hf, a: 0.8, e: 0.8 });
      T.linie([hr.an(0.1, 0.4 * s), hr.an(0.5, 0.3 * s), hr.an(0.9, 0.1 * s)], 3.4, F.hornH, { ref: hf, a: 0.2, e: 0.2 });
    }
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                           // große spitze Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[78, 116], [104, 150], [150, 214], [198, 268], [186, 230], [180, 176], [130, 120], [84, 78]]))], C.haut, { d: 9, schraff: false, kontur: 6 });
      T.linie(o([[100, 150], [140, 202], [172, 244]]), 3.4, F.hautL, { ref: r });
      T.linie(o([[98, 124], [128, 134], [154, 164]]), 2.6, F.hautL, { ref: r, a: 0.5, e: 0.5 });
    }
    const kf = Z.mundAuf * 14 + (MUND[Z.mund]?.kiefer ?? 0);
    // lange Kopfform, breiter kantiger Kiefer
    const um = [[0, -8 - kf], [30, -6 - kf * 0.95], [62, 8 - kf * 0.7], [84, 38 - kf * 0.3], [92, 80], [90, 130], [86, 172], [76, 208], [46, 236], [0, 244]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v, e]) => P([u + si * (v < 70 ? 20 : 8), v, e])))], C.haut, { d: 16 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-100, 176, 1], [-56, 192], [0, 186], [56, 194], [100, 180, 1], [100, 260, 1], [-100, 260, 1]].map(H)), F.hautS);   // Haarschatten
    l([[-82, 98], [-74, 60], [-60, 30]], 5, F.hautS, { a: 0.2, e: 0.2 });
    for (const s of [-1, 1]) auge(s, r);
    // Nase: lang und breit
    T.linie([[-2, 118], [-8, 98], [-12, 78], [-4, 70], [8, 72]].map((p) => G(p, 8)), 4.8, TINTE, { ref: r, a: 0.1, e: 0.3 });
    T.linie([[14, 76], [20, 82], [16, 90]].map((p) => G(p, 8)), 3, F.hautL, { ref: r });
    for (const s of [-1, 1]) l([[s * 62, 88], [s * 74, 62], [s * 74, 36]], 3.4, F.hautL, { a: 0.7, e: 0.4 });  // Wangenfalten
    l([[-40, 190], [-10, 184], [26, 190]], 3, F.hautL, { a: 0.4, e: 0.4 });                                // Stirnfalte
    mundZeichnen(l);
    haarVorn();
  }
  function haarVorn() {
    const kappe = kurve([[-88, 172, 1], [-94, 206], [-64, 240], [0, 254], [64, 240], [94, 206], [88, 172, 1], [64, 196], [30, 208], [0, 203], [-30, 208], [-64, 196]].map((p) => H([p[0] + si * 14, p[1], p[2]])));
    const v = [[[-60, 230], [-86, 270], 34, 0.14], [[-20, 244], [-30, 288], 36, 0.1], [[24, 244], [36, 290], 36, -0.1], [[62, 230], [90, 272], 34, -0.14], [[-92, 190], [-116, 130], 34, 0.1], [[92, 190], [118, 134], 34, -0.1]];
    const polys = [kappe, ...v.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(([a, z]) => H([a + si * 14, z])))];
    const hr = T.form(polys, C.haar, { kontur: 4, d: 7, schraff: false });
    for (const [a, b] of [[[-40, 232], [-44, 210]], [[0, 238], [2, 212]], [[40, 232], [44, 210]], [[-84, 190], [-90, 150]], [[84, 190], [90, 152]]]) T.linie([a, b].map(([q, z]) => H([q + si * 14, z])), 3.2, F.haarL, { ref: hr });
    T.linie([[-60, 238], [-24, 250], [10, 252]].map(([q, z]) => H([q + si * 14, z])), 6, F.haarG, { ref: hr, a: 0.2, e: 0.2 });
  }
  function auge(s, r) {
    const cx = s * 38, cy = 126, ek = 0.64, { hoch, zorn } = Z.braue, by = cy + 34 + hoch * 9, zn = zorn * 10, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 28, by - zn - 3], [cx - s * 6, by + 3 - zn * 0.3], [cx + s * 28, by - 2 + zn * 0.6]]), 7.5, TINTE, { a: 0.8, e: 0.2 });
    T.linie(g([[cx - 24, cy - 16], [cx - 8, cy - 24], [cx + 12, cy - 24], [cx + 28, cy - 14]]), 9, F.ring, { ref: r, a: 0.2, e: 0.2 });    // dunkle Augenringe
    if (Z.auge === 'bogen') {
      T.linie(g([[cx - 22, cy - 3], [cx - 12, cy + 7], [cx, cy + 10], [cx + 12, cy + 7], [cx + 22, cy - 3]]), 6.5, TINTE, { a: 0.35, e: 0.35 }); return;
    }
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: [0x120a1a, 0x3a1f4c, 0x9a6ab8], haut: C.haut, gr: ek });
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.standard; const m = Z.mundAuf, strich = !!M.linie;
    if (M.falten) for (const s of [-1, 1]) l([[s * 82, 78], [s * 90, 70], [s * 88, 56]], 4);
    if (strich) { if (m < 0.06) { l(M.linie, 6); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 24, e]);
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: F.mund, kontur: 4.6 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), bu = Math.abs(u[0][0]);
    const yo = (x0) => oy + (o[0][1] - oy) * (x0 / b) ** 2, yu = (x0) => uy + (u[0][1] - uy) * (x0 / bu) ** 2, c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zunge !== 0 && uy < oy - 20) c([[-30, uy - 12], [0, uy + 16 + m * 6], [30, uy - 12], [0, uy - 30]], F.zunge);
    if (M.zahn) {                                                                                         // Haifischzähne oben und unten
      for (let i = -4; i <= 4; i++) { const x0 = i * (b * 0.2), t = yo(x0); c([[x0 - 11, t + 3], [x0, t - 22], [x0 + 11, t + 3]], F.zahn); }
      for (let i = -3; i <= 3; i++) { const x0 = i * (bu * 0.24), t = yu(x0); c([[x0 - 10, t - 3], [x0, t + 17], [x0 + 10, t - 3]], F.zahn); }
    }
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    mantelHinten(); kragenHinten(); kopfHinten();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { stiefel(s); hosenbein(s); }
    koerper();
    for (const s of [-1, 1]) mantelVorn(s);
    for (const s of [-1, 1]) kragenVorn(s);
    for (const X of lage('hinter')) { arm(X); schulter(X); }
    if (Z.schere) schere();
    for (const X of lage('vor')) { schulter(X); arm(X); }
    kopfVorn();
    T.ende();
  }

  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'moria_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.standard; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; },
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const a = W['oberarm_' + X].p, [t1, t2] = ik(a, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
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
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 820, 0);
  Object.assign(Z, { arm: { L: 'vor', R: 'vor' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, schere: 0, sw: 0, schereAuf: 0.3 });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };
const B = 84;
export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [130, B]).stelle('R', [-130, B]).greife('L', [300, 830], 0.1).greife('R', [-300, 830], -0.1); },
  schere_schnitt(fig, Z, K) {                                              // rechte Hand hebt die Riesenschere, Klingen schnappen auf, linke Hand weist mit offener Hand
    K.becken.position.set(10, 816, 0); K.brust.rotation.z = -0.05; K.kopf.rotation.z = 0.05; K.hals.rotation.z = 0.03;
    fig.stelle('R', [-130, B]).stelle('L', [130, B]);
    fig.greife('R', [-300, 1440], null, { knick: 1 }); Z.hand.R = 'faust'; sanft(K, 'R'); Z.schere = 1; Z.schereAuf = 0.9; Z.sw = -0.2;
    fig.greife('L', [370, 1000], 0.5); sanft(K, 'L'); Z.hand.L = 'offen';
  },
  lachen(fig, Z, K) {                                                      // „Kishishishi“: Kopf in den Nacken, Bauch bebt, Arme breit
    K.becken.position.set(0, 816, 0); K.bauch.rotation.z = 0.04; K.brust.rotation.z = -0.06; K.hals.rotation.z = -0.08; K.kopf.rotation.z = -0.14;
    fig.stelle('L', [130, B]).stelle('R', [-130, B]);
    fig.greife('L', [400, 1040], 0.6); fig.greife('R', [-400, 1040], -0.6); sanft(K, 'L'); sanft(K, 'R'); Z.hand.L = 'offen'; Z.hand.R = 'offen';
  },
};
