// figur_kuma_plus.js – Bartholomäus Kuma (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung „Tyrann/Shichibukai vor dem Zeitsprung“.
// Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter). Kuma ist laut Wiki 6,89 m groß = 5860 px bis zur Mützenspitze (HOEHE_PX).
// RIESE: Die Figur ist in lokalen Koordinaten wie ein kräftiger Mann (Skelett wie Shanks) gebaut und mit RIESE = 3,37 hochskaliert (wurzel.scale = massstab × RIESE).
// Empfohlener FILM-MASSSTAB: 0,28 (→ Kuma ca. 1640 px hoch, Ruffy 1479 px: Kopf und Ruffy passen zusammen ins Hochformat; Konturen werden dabei so dick wie bei Ruffy).
// Aussehen (Wiki „Erscheinung“ aus dem Gedächtnis, Wiki-Seiten waren nicht abrufbar; Ali-Vorgabe): Bärenohren-Mütze (hellbraun, runde Ohren), runde Brille, kräftiger Kiefer mit
// dunklem Bartschatten, volle Lippen, große Nase, schwarzes Haar seitlich unter der Mütze, langer dunkler Mantel mit Zielkreis-Muster (Ringe), Pelz-/Wulstkragen, helle Manschetten,
// dunkle Weste/Hemd, Gürtel mit Schnalle, graue weite Hose, schwere Stiefel, Bibel (braun, goldenes Kreuz), Pfotenballen an den Handflächen (rosa-braun), Handschuhe (dunkles Leder).
// Schalter (fig.zustand): baer = Mütze (1), bibel = Bibel in der Hand L (0/1), handschuh.{L,R} = 1 Handschuh an / 0 nackte Hand, pfoten.{L,R} = Pfotenballen auf der Handfläche (nur bei hand 'offen' ohne Handschuh).
// FARBEN: siehe F.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const RIESE = 3.37, HOEHE_PX = 5860, FILM_MASSSTAB = 0.28;
export const F = {
  haut: 0xe6b88c, hautS: 0xbc8058, hautL: 0x7e4a30, hautH: 0xf7d9b6, nagel: 0xf3d2b8,
  mantel: 0x3a2f2e, mantelS: 0x1c1514, mantelL: 0x6a5a58, ring: 0x5c4a46, hemd: 0x4a5560, hemdS: 0x2a323a, hemdL: 0x8a98a4,
  hose: 0x6a6c74, hoseS: 0x40424a, hoseL: 0x24262c, hoseH: 0x9a9ca6, stiefel: 0x2e2420, stiefelS: 0x14100e, stiefelH: 0x6a5a52,
  haar: 0x1b1a20, haarS: 0x0a090e, haarL: 0x050407, haarG: 0x56566e, braue: 0x15131a, bart: 0x2a2024,
  muetze: 0xb48e62, muetzeS: 0x80603a, muetzeL: 0x5a3e20, muetzeH: 0xe0c796, ohrInnen: 0x7a5636, manschette: 0xc2b08e, pelz: 0x8c7a62,
  handschuh: 0x2c2420, handschuhS: 0x14100e, handschuhH: 0x6a5a52, ballen: 0xc4727c, ballenS: 0x8a4452, ballenH: 0xe7a6ae,
  leder: 0x4a3226, gold: 0xe2b23c, buch: 0x6a3a22, buchS: 0x3e2012, seiten: 0xf1e8d0, glas: 0xdff2f4, rahmen: 0x2c2a30,
  zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, lippe: 0xb8705e,
};
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xcf9a70, l: F.hautL, g: F.hautH }, mantel: { h: F.mantel, s: F.mantelS, r: 0x2a2020, l: 0x4a3c3a, g: F.mantelL },
  hemd: { h: F.hemd, s: F.hemdS, r: 0x38424c, l: 0x1c242c, g: F.hemdL }, hose: { h: F.hose, s: F.hoseS, r: 0x52545c, l: F.hoseL, g: F.hoseH },
  stiefel: { h: F.stiefel, s: F.stiefelS, r: 0x201814, l: 0x0c0806, g: F.stiefelH }, haar: { h: F.haar, s: F.haarS, r: 0x121118, l: F.haarL, g: F.haarG },
  muetze: { h: F.muetze, s: F.muetzeS, r: 0x9a7448, l: F.muetzeL, g: F.muetzeH }, ohr: { h: F.ohrInnen, s: 0x4a2f1c, r: 0x66462a, l: 0x2a180c, g: 0xa4784a },
  manschette: { h: F.manschette, s: 0x8e7e60, r: 0xa8967a, l: 0x5e5038, g: 0xefe2c0 }, pelz: { h: F.pelz, s: 0x5e4e3a, r: 0x78664e, l: 0x3a2e20, g: 0xc4b294 },
  handschuh: { h: F.handschuh, s: F.handschuhS, r: 0x201a16, l: 0x0c0806, g: F.handschuhH }, leder: { h: F.leder, s: 0x2a1a12, r: 0x3a261a, l: 0x180e08, g: 0x8a6448 },
  buch: { h: F.buch, s: F.buchS, r: 0x562e1a, l: 0x24100a, g: 0xa86a44 }, gold: { h: F.gold, s: 0xa8761c, r: 0xcf9c2c, l: 0x6e4a10, g: 0xfff0a0 },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 };
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Handformen (Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x)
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
const FR = [9.6, 10, 9.5, 8.3], HG = 1.5;                                  // Fingerradien, Handgröße (riesige Pranken)

// Münder (Kopf-Koordinaten, Kinn = 0)
const MUND = {
  zu: { linie: [[-31, 44], [-10, 41], [10, 41], [31, 45]] },
  ernst: { linie: [[-29, 41], [0, 43], [29, 40]] },
  leicht: { o: [[-38, 52, 1], [-18, 48], [0, 46], [18, 48], [38, 52, 1]], u: [[30, 38], [14, 32], [0, 30], [-14, 32], [-30, 38]], zahn: 'ganz', falten: 1 },
  lachen: { o: [[-46, 58, 1], [-24, 52], [0, 50], [24, 52], [46, 58, 1]], u: [[40, 32], [22, 6], [0, 0], [-22, 6], [-40, 32]], zahn: 'oben', kiefer: 12, falten: 1 },
  wut: { o: [[-38, 44, 1], [-19, 53], [0, 55], [19, 53], [38, 44, 1]], u: [[41, 25, 1], [19, 20], [0, 19], [-19, 20], [-41, 25, 1]], zahn: 'ganz' },
  traurig: { linie: [[-28, 36], [-10, 43], [10, 43], [28, 36]] },
  schreck: { o: [[-21, 46], [0, 55], [21, 46]], u: [[24, 24], [0, 8], [-24, 24]], kiefer: 8 },
  klein: { o: [[-23, 46, 1], [0, 47], [23, 46, 1]], u: [[15, 35], [0, 31], [-15, 35]] },
};
const GES = {                                                              // Kuma: ruhig, kaum Regung; Brauen dick, Augen klein
  standard: { mund: 'zu', auge: 'normal', offen: 0.62, zorn: 0.1, hoch: 0 }, neutral: { mund: 'zu', auge: 'normal', offen: 0.68, zorn: 0, hoch: 0.05 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.6, zorn: 0.7, hoch: -0.3 }, wut: { mund: 'wut', auge: 'normal', offen: 0.78, zorn: 1.2, hoch: -0.45 },
  traurig: { mund: 'traurig', auge: 'normal', offen: 0.55, zorn: -1, hoch: 0.25 }, schreck: { mund: 'schreck', auge: 'normal', offen: 1.3, zorn: -0.4, hoch: 1 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 0.7, zorn: 0, hoch: 0.5 },
};

export function erstelleKuma(stil, { x = 540, y = 230, massstab = 1 } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'kuma'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * RIESE);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  // eigenes Skelett: breite Schultern, kräftiger Hals, lange Beine (Riese)
  kn('becken', null, [0, 905]); kn('bauch', 'becken', [0, 1005]); kn('brust', 'bauch', [0, 1140]); kn('hals', 'brust', [0, 1368]); kn('kopf', 'hals', [0, 1418]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 180, 1322]); kn('unterarm_' + X, 'oberarm_' + X, [s * 180, 1072]); kn('hand_' + X, 'unterarm_' + X, [s * 180, 840]);
    kn('oberschenkel_' + X, 'becken', [s * 64, 884]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 64, 478]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 64, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {
    lid: 1, augeOffen: 0.62, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0, zorn: 0.1 }, mund: 'zu', auge: 'normal', baer: 1, bibel: 0,
    handschuh: { L: 1, R: 1 }, pfoten: { L: 0, R: 0 },
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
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
    const t = Math.min(1, Math.max(0, (p[1] - 940) / 220)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const entlang = (p, q, s, f = 1) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e];
  };
  const wx = (t) => Z.wind * 40 * t * t, wy = (t) => Z.windY * 30 * t * t;
  const ring = (cx, cy, rx, ry) => { const p = ellipse(cx, cy, rx, ry, 0, 28); return [...p, p[0]]; };

  // ---------- Bein: Stiefel und weite Hose ----------
  const FS = 1.18;
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const r = T.form([kurve([[-42, 70], [34, 70], [46, 12], [74, -22], [106, -36], [118, -54], [108, -72], [-34, -72], [-44, -36]].map(fp))], C.stiefel, { d: 16 });
    T.clip(r, [[-38, -58], [112, -58], [112, -76], [-38, -76]].map(fp), 0x0e0a08);                       // Sohle
    T.linie([[-36, -58], [60, -58], [110, -56]].map(fp), 3, F.stiefelH, { ref: r, a: 0.8, e: 0.8 });
    T.linie([[40, 12], [60, -10], [96, -30]].map(fp), 3, F.stiefelH, { ref: r, a: 0.3, e: 0.3 });      // Kappennaht
    for (const [u, v] of [[-14, 30], [8, 22]]) T.linie([[u - 10, v], [u + 4, v - 8]].map(fp), 3, 0x0c0806, { ref: r });   // Falten am Spann
  }
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', hp = W['oberschenkel_' + X].p, kp = W['unterschenkel_' + X].p, fp0 = W['fuss_' + X].p, w = Z.wind * 5 * s;
    const Q = entlang(hp, kp, s, 1.0), Q2 = entlang(kp, fp0, s, 1.0), m = 0.99;
    const seg = (q, t0, t1, r0, r1, rm) => kurve([q(t0, r0, 1), q((t0 + t1) / 2, rm), q(t1, r1, 1), q(t1, -r1, 1), q((t0 + t1) / 2, -rm), q(t0, -r0, 1)]);
    const unten = T.form([seg(Q2, -0.12, m, 68, 62 + w, 66)], C.hose, { d: 18 });                       // Unterschenkel bis zum Knöchel
    T.clip(unten, [Q2(m - 0.12, -90), Q2(m - 0.12, 90), Q2(m + 0.06, 90), Q2(m + 0.06, -90)], 0x585a62);   // Aufschlag
    T.linie([Q2(m - 0.12, -64), Q2(m - 0.122, 0), Q2(m - 0.12, 64 + w)], 3.4, F.hoseL, { ref: unten, a: 1, e: 1 });
    for (const [l, b] of [[[Q2(0.2, -50), Q2(0.3, -26), Q2(0.32, 0)], 3.6], [[Q2(0.4, 56), Q2(0.46, 36), Q2(0.46, 12)], 3.4], [[Q2(0.62, -52), Q2(0.68, -30), Q2(0.66, -6)], 3.4]]) T.falte(unten, l, b * 3, C.hose);
    const r = T.form([seg(Q, -0.14, 1.04, 66, 70, 76)], C.hose, { d: 20 });                             // Oberschenkel bis über das Knie
    for (const [l, b] of [[[Q(0.16, -50), Q(0.24, -22), Q(0.26, 8)], 4], [[Q(0.24, -52), Q(0.34, -30), Q(0.37, -8)], 3.4], [[Q(0.46, 64), Q(0.52, 42), Q(0.51, 16)], 3.6],
      [[Q(0.62, -56), Q(0.7, -32), Q(0.68, 0)], 3.6], [[Q(0.72, 62), Q(0.75, 44), Q(0.72, 24)], 3], [[Q(0.9, 40), Q(0.95, 20), Q(0.94, 0)], 3]]) T.falte(r, l, b * 3, C.hose);
    T.linie([Q(0.02, 62), Q(0.4, 66), Q(0.8, 64 + w)], 2.4, F.hoseL, { ref: r, a: 0.8, e: 0.8 });
    if (s < 0) T.linie([Q(0.22, 44), Q(0.4, 48), Q(0.56, 46)], 6, F.hoseH, { ref: r });
  }

  // ---------- Hand (Handschuh oder nackte Hand, optional Pfotenballen) ----------
  function hand(X, arm) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X], hs = Z.handschuh[X] > 0.5;
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const FC = hs ? C.handschuh : C.haut, LC = hs ? 0x0c0806 : F.hautL, GC = hs ? F.handschuh : F.haut;
    const ref = T.form([...arm, kurve(H.fl.map(P))], FC, { d: 14 });
    const teil = (pl) => T.form(pl, FC, { kontur: 4.6, d: 5.5, schraff: false });
    const pfote = !hs && Z.pfoten[X] > 0.5 && Z.hand[X] === 'offen';
    if (pfote) {                                                                                        // Pfotenballen: großer Ballen + vier Zehenballen, mit Schatten und Glanz
      const b0 = T.flaeche([kurve(el([0, 28], 25, 21))], { farbe: F.ballen, kontur: 3.6 });
      T.clip(b0, el([-3, 19], 17, 10), F.ballenS); T.clip(b0, el([-7, 38], 9, 5), F.ballenH);
      T.clip(b0, [[-16, 16], [-8, 22], [2, 14], [10, 20], [14, 12], [4, 6], [-8, 8]].map(P), F.ballen);
    }
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (pfote) { const z = T.flaeche([kurve(el([(f[0][0] + f[1][0]) / 2, (f[0][1] + f[1][1]) / 2 + 2], 7.6, 10))], { farbe: F.ballen, kontur: 3 }); T.clip(z, el([(f[0][0] + f[1][0]) / 2 - 1.5, (f[0][1] + f[1][1]) / 2 + 6], 3.2, 2.6), F.ballenH); }
      if (faust) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.6, LC, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.2, LC, { ref: fr });
        if (!hs && !pfote) T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.nagel);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), GC);
      if (!faust && !pfote) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, LC);
      if (!faust && i && !pfote) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, LC);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), GC);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, LC, { ref: dr });
    if (pfote) T.flaeche([kurve(el([H.d[1][0] + 2, H.d[1][1] + 4], 8, 9))], { farbe: F.ballen, kontur: 3 });
    if (hs) {                                                                                           // Handschuh: Stulpe am Handgelenk und Knöchelnaht
      T.linie([[-24, 6], [0, 10], [24, 6]].map(P), 3, F.handschuhH, { ref, a: 0.8, e: 0.8 });
      T.linie([[-14, 40], [0, 44], [14, 40]].map(P), 2.4, F.handschuhH, { ref, a: 0.6, e: 0.6 });
    }
  }

  // ---------- Arm: langer Mantelärmel mit heller Manschette ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s);
    const hs = [e[0] + (h[0] - e[0]) * 0.86, e[1] + (h[1] - e[1]) * 0.86];
    hand(X, [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 26, 25)]);
    const b = rohr([a, e, hs], [[0, 56], [0.12, 58], [0.3, 52], [0.5, 46], [0.57, 46], [0.72, 48], [0.9, 44], [1, 44]], 28, 0.3), r = T.form(b.polys, C.mantel, { d: 17 });
    const q = (v) => v * s;
    for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 13], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 12],
      [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 11], [[b.an(0.36, q(-0.9)), b.an(0.4, q(-0.4))], 9], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 10]]) T.falte(r, l, w, C.mantel);
    for (const [t, rr] of [[0.2, 30], [0.42, 28], [0.66, 24]]) {                                         // Zielkreise auf dem Ärmel
      const c0 = b.an(t, 0), rx = rr * 0.9; for (const k of [1, 0.62, 0.26]) T.linie(ring(c0[0], c0[1], rx * k, rx * k), 2.6, F.ring, { ref: r, a: 0.9, e: 0.9 });
    }
    const bd = T.form([kurve([U(0.8, -50, 1), U(0.8, 50, 1), U(0.88, 47, 1), U(0.88, -47, 1)])], C.manschette, { d: 9, kontur: 5.5, schraff: false });
    T.linie([U(0.815, -44), U(0.82, 0), U(0.815, 44)], 2.4, 0x5e5038, { ref: bd, a: 0.8, e: 0.8 });
    for (let i = -3; i <= 3; i++) T.linie([U(0.81, i * 12 + 2), U(0.87, i * 12 - 2)], 1.8, 0x8e7e60, { ref: bd, a: 0.6, e: 0.6 });   // Faltung der Manschette
  }
  function achsel(s) {
    const r = T.flaeche([kurve(R([[s * 108, 1366], [s * 160, 1356], [s * 168, 1262], [s * 146, 1236], [s * 112, 1262]]))], { farbe: F.mantel, kontur: 0 });
    T.falte(r, R([[s * 160, 1280], [s * 140, 1262], [s * 124, 1236]]), 9, C.mantel);
  }

  // ---------- langer Mantel: Rücken (hinter den Beinen) und Vorderbahnen ----------
  function mantelHinten() {
    const a = wx(0.5), w = wx(1), yy = wy(1);
    const r = T.form([kurve(R([[-60, 1404], [0, 1410], [60, 1404], [160, 1374], [226, 1318], [250, 1180], [262 + a, 900], [270 + w, 620], [286 + w, 470 + yy, 1], [190 + w, 452 + yy], [96 + w, 470 + yy], [0 + w, 454 + yy],
      [-96 + w, 470 + yy], [-190 + w, 452 + yy], [-286 + w, 470 + yy, 1], [-270 + w, 620], [-262 + a, 900], [-250, 1180], [-226, 1318], [-160, 1374]]))], C.mantel, { d: 24 });
    for (const [u, o, b] of [[-220, 1150, 18], [-170, 980, 15], [214, 1120, 18], [166, 960, 15], [-110, 860, 14], [110, 840, 14], [-4, 760, 13], [-60, 700, 12], [60, 720, 12]])
      T.falte(r, R([[u, o], [u + (u < 0 ? -8 : 8) + a * 0.5, (o + 480) / 2], [u + (u < 0 ? -14 : 14) + w, 482 + yy]]), b, C.mantel);
    T.linie(R([[-282 + w, 482 + yy], [-96 + w, 472 + yy], [0 + w, 474 + yy], [96 + w, 472 + yy], [282 + w, 482 + yy]]), 3, 0x5a4a46, { ref: r, a: 0.8, e: 0.8 });   // Saumnaht
  }
  function mantelVorn(s) {
    const a = Z.atem * 4, w = wx(0.7);
    const r = T.form([kurve(R([[s * 42, 1412, 1], [s * 96, 1396], [s * 156, 1366], [s * 198, 1326], [s * (200 + a), 1256], [s * (186 + a), 1180], [s * 176, 1090], [s * 180, 900], [s * 196 + w, 700], [s * 214 + w, 520, 1],
      [s * 120 + w, 506], [s * 58 + w, 514], [s * 40 + w, 700], [s * 22, 900], [s * 14, 1000], [s * 14, 1128], [s * 26, 1160, 1], [s * 46, 1250], [s * 56, 1340], [s * 44, 1392]]))], C.mantel, { d: 17 });
    const fa = (q, ww) => T.falte(r, R(q), ww, C.mantel);
    fa([[s * 180, 1240], [s * 148, 1212], [s * 128, 1172]], 13); fa([[s * 164, 1104], [s * 130, 1074], [s * 110, 1034]], 12); fa([[s * 150, 960], [s * 110, 930], [s * 76, 940]], 11);
    fa([[s * 160, 820], [s * 150, 700], [s * 156, 580]], 14); fa([[s * 100, 780], [s * 96, 680], [s * 100, 560]], 12); fa([[s * 54, 1010], [s * 60, 1040], [s * 52, 1076]], 8);
    for (const [cx, cy, rr] of [[96, 1150, 36], [80, 880, 34], [118, 700, 30], [96, 1040, 22]]) {                         // Zielkreise (Ringe) auf der Vorderbahn
      const p0 = rumpf([s * cx, cy]); for (const k of [1, 0.64, 0.3]) T.linie(R(ring(s * cx, cy, rr * k, rr * k)), 2.8, F.ring, { ref: r, a: 0.9, e: 0.9 });
      T.clip(0, ellipse(p0[0], p0[1], 3, 3), F.ring);
    }
    T.linie(R([[s * 17, 1126], [s * 18, 1000], [s * 24, 900], [s * 40, 700], [s * 56, 520]]), 3.2, 0x5a4a46, { ref: r, a: 0.5, e: 0.9 });   // Kante
  }
  function hemdKoerper() {
    T.form([kurve(R([[-64, 1392, 1], [64, 1392, 1], [120, 1300], [126, 1100], [128, 930, 1], [-128, 930, 1], [-126, 1100], [-120, 1300]]))], C.hemd, { d: 14, schraff: false });
    for (const v of [1330, 1260, 1190, 1120, 1050]) { const p = rumpf([0, v]); T.flaeche([ellipse(p[0], p[1], 5.2, 5.2)], { farbe: 0xaab4be, kontur: 2.4 }); }
  }
  function koerper() {
    const h = [[43, 1442], [45, 1404], [74, 1386], [112, 1374], [112, 1300], [62, 1200], [0, 1116]];
    const r = T.form([kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse()]))], C.haut, { d: 20 }), k = W.kopf;
    const ks = kurve([[-80, 60], [-66, 6], [-38, -30], [0, -44], [42, -36], [78, 0], [88, 60]]).map(([u, v]) => { const q = dreh([u * 1.08, v * 1.08], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);
    T.clip(r, ab(0), F.hautS); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), F.hautS);
    for (const s of [-1, 1]) T.linie(R(sp([[28, 1426], [20, 1396], [11, 1370]], s)), 3, F.hautL, { ref: r });
  }
  function kragen(s) {                                                                                  // hoher Wulstkragen mit Pelzsaum
    const r = T.form([kurve(R([[s * 30, 1436, 1], [s * 98, 1420], [s * 120, 1352, 1], [s * 66, 1330], [s * 36, 1368]]))], C.mantel, { d: 8, kontur: 5.5, schraff: false });
    T.linie(R([[s * 36, 1424], [s * 100, 1408], [s * 114, 1356]]), 7, F.pelz, { ref: r, a: 0.3, e: 0.3 });
    for (let i = 0; i < 6; i++) T.linie(R([[s * (40 + i * 11), 1428 - i * 4], [s * (44 + i * 11), 1414 - i * 4]]), 2, F.mantelL, { ref: r });
  }
  const BUND = [[-126, 960, 1], [0, 950], [126, 960, 1], [132, 908], [136, 870], [70, 828], [16, 800], [0, 796], [-16, 800], [-70, 828], [-136, 870], [-132, 908]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    for (const s of [-1, 1]) T.linie(R(sp([[18, 842], [42, 852], [66, 870]], s)), 3, F.hoseL, { ref: r });
    T.linie(R([[2, 940], [5, 870], [1, 800]]), 4.4, TINTE, { ref: r });
  }
  function guertel() {
    const r = T.form([kurve(R([[-136, 996, 1], [-60, 988], [0, 986], [60, 988], [136, 996, 1], [138, 940, 1], [60, 932], [0, 930], [-60, 932], [-138, 940, 1]]))], C.leder, { d: 12 });
    T.linie(R([[-130, 984], [-40, 978], [50, 978], [130, 986]]), 3.4, 0x8a6448, { ref: r, a: 0.7, e: 0.7 });
    const k = rumpf([0, 960]), sc = T.form([kurve([[k[0] - 30, k[1] + 24], [k[0] + 30, k[1] + 24], [k[0] + 30, k[1] - 24], [k[0] - 30, k[1] - 24]])], C.gold, { d: 6, kontur: 5, schraff: false });
    T.linie([[k[0] - 14, k[1] + 10], [k[0] + 14, k[1] + 10], [k[0] + 14, k[1] - 10], [k[0] - 14, k[1] - 10], [k[0] - 14, k[1] + 10]], 3, 0x6e4a10, { ref: sc });
  }

  // ---------- Bibel (in der Hand L, Griff an der Unterkante) ----------
  function bibel() {
    const w = W.hand_L, o = [w.p[0] + 4, w.p[1] + 74], a = -0.08, M = ([u, v, e]) => { const q = dreh([u, v], a); return [o[0] + q[0], o[1] + q[1], e]; };
    const r = T.form([kurve([[-62, -66, 1], [62, -66, 1], [62, 84, 1], [-62, 84, 1]].map(M))], C.buch, { d: 10, kontur: 6 });
    T.clip(r, [[52, -62], [62, -62], [62, 82], [52, 82]].map(M), F.seiten);                                // Seitenschnitt rechts
    for (let i = 0; i < 5; i++) T.linie([[54, -56 + i * 30], [61, -56 + i * 30]].map(M), 1.6, 0xb8a888, { ref: r });
    T.linie([[-52, -58], [-52, 78]].map(M), 4, 0x24100a, { ref: r, a: 0.8, e: 0.8 });                  // Rücken
    T.linie([[-42, 70], [40, 70], [40, -56], [-42, -56], [-42, 70]].map(M), 2.6, F.gold, { ref: r, a: 0.9, e: 0.9 });  // Zierrahmen
    T.form([kurve([[-6, 52], [6, 52], [6, 14], [26, 14], [26, 2], [6, 2], [6, -36], [-6, -36], [-6, 2], [-26, 2], [-26, 14], [-6, 14]].map(M))], C.gold, { d: 5, kontur: 3.6, schraff: false });   // Kreuz
    T.linie([[-56, 74], [-24, 80]].map(M), 6, F.buchH ?? 0xa86a44, { ref: r });
  }

  // ---------- Kopf ----------
  const KG = 1.04;
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  function kopfHinten() {
    const l = [[[-60, 172], [-128, 100], 46, 0.14], [[-66, 134], [-126, 44], 44, 0.12], [[-62, 102], [-112, -2], 42, 0.1], [[-50, 78], [-90, -22], 38, 0.08],
      [[60, 172], [130, 106], 46, -0.14], [[66, 134], [124, 50], 44, -0.12], [[62, 102], [114, 4], 42, -0.1], [[50, 78], [88, -18], 38, -0.08]];
    const h = ([u, v]) => H([u - si * 30, v]);
    const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 124, 94, 100).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    for (const [a, b] of [[[-90, 134], [-116, 108]], [[-92, 104], [-112, 60]], [[-80, 72], [-96, 24]], [[92, 136], [114, 112]], [[94, 106], [110, 66]]]) T.linie([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2 + 3], b].map(h), 3.6, F.haarL, { ref: r });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[78, 132], [94, 142], [106, 132], [104, 108], [92, 90], [80, 92]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[85, 130], [97, 130], [96, 110], [87, 102]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    // eigene Kopfform: breit und kantig, sehr kräftiger Kiefer, breites Kinn
    const um = [[0, -10 - kf], [24, -8 - kf * 0.95], [52, 6 - kf * 0.7], [72, 34 - kf * 0.3], [86, 72], [92, 114], [92, 152], [84, 198], [50, 228], [0, 235]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-100, 176, 1], [-56, 190], [0, 184], [56, 192], [100, 178, 1], [100, 250, 1], [-100, 250, 1]].map(H)), F.hautS);   // Mützenschatten
    l([[-82, 96], [-72, 60], [-56, 34]], 5, F.hautS, { a: 0.2, e: 0.2 });
    for (const s of [-1, 1]) auge(s);
    // große, breite Nase, Nasenflügel
    T.linie([[-3, 118], [-8, 98], [-12, 82], [-4, 72], [10, 74]].map((p) => G(p, 8)), 4.8, TINTE, { ref: r, a: 0.1, e: 0.3 });
    T.linie([[-22, 76], [-16, 70], [-8, 72]].map((p) => G(p, 8)), 3.4, F.hautL, { ref: r }); T.linie([[14, 76], [20, 70], [26, 76]].map((p) => G(p, 8)), 3.4, F.hautL, { ref: r });
    for (const nx of [-12, 14]) T.flaeche([ellipse(...G([nx, 70], 8).slice(0, 2), 4.4, 3)], { farbe: 0x3a1a18, kontur: 0 });
    bart(l, kf);
    mundZeichnen(l);
    haarVorn();
    if (Z.baer > 0.5) muetze();
  }
  function bart(l, kf) {
    const st = (u, v, s) => { const y = v - kf * Math.max(0, 1 - v / 50); l([[u, y + 3.6], [u + s * 1.6, y - 3.6]], 2.6, F.bart, { a: 0.6, e: 0.6 }); };
    for (const s of [-1, 1]) {
      for (let i = 0; i < 8; i++) { st(s * (30 + i * 6.8), 4 + i * 7 + (i % 2) * 3, s); st(s * (24 + i * 6.6), 12 + i * 6.8 - (i % 2) * 3, s); st(s * (34 + i * 6.4), 18 + i * 6.4, s); }
      for (let j = 0; j < 4; j++) st(s * (9 + j * 8.5), 66 + (j % 2) * 3.4, s);
    }
    for (let k = -3; k <= 3; k++) { st(k * 6.5, 2 + (Math.abs(k) % 2) * 5, k < 0 ? -1 : 1); st(k * 6.5 + 3, 13 - (Math.abs(k) % 2) * 3, 1); st(k * 6, 22, 1); }
    l([[-52, 76], [-30, 84], [-12, 80]], 3.2, F.bart, { a: 0.3, e: 0.3 }); l([[52, 76], [30, 84], [12, 80]], 3.2, F.bart, { a: 0.3, e: 0.3 });   // Schnurrbart
  }
  function haarVorn() {                                                                                 // nur Koteletten und Strähnen seitlich der Mütze
    const v = [[[-90, 196], [-100, 70], 34, 0.08], [[-80, 190], [-82, 104], 26, -0.06], [[-94, 176], [-118, 30], 32, 0.12], [[90, 196], [102, 74], 34, -0.08], [[80, 190], [82, 108], 26, 0.06], [[94, 176], [120, 36], 32, -0.12]];
    const polys = v.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(([q, z]) => H([q + si * 10, z])));
    const hr = T.form(polys, C.haar, { kontur: 3.6, d: 7, schraff: false });
    for (const [a, b] of [[[-94, 162], [-99, 110]], [[94, 162], [100, 114]]]) T.linie([a, b].map(([q, z]) => H([q + si * 14, z])), 3.4, F.haarL, { ref: hr });
    T.linie([[-100, 150], [-103, 118]].map(([q, z]) => H([q + si * 14, z])), 4.4, F.haarG, { ref: hr });
  }
  function auge(s) {
    const cx = s * 40, cy = 116, ek = 0.74, { hoch, zorn } = Z.braue, by = cy + 28 + hoch * 9, zn = zorn * 9, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 30, by - zn - 3], [cx - s * 6, by + 5 - zn * 0.3], [cx + s * 30, by - 2 + zn * 0.5]]), 11, F.braue, { a: 0.8, e: 0.15 });   // dicke dunkle Braue
    if (Z.auge === 'bogen') {
      T.linie(g([[cx - 22, cy - 3], [cx - 11, cy + 6], [cx, cy + 9], [cx + 11, cy + 6], [cx + 22, cy - 3]]), 6, TINTE, { a: 0.35, e: 0.35 });
    } else {
      T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: [0x120c0a, 0x2e1c14, 0x5e4030], haut: C.haut, gr: ek });
    }
    // runde Brille
    const lens = ring(cx, cy - 1, 36, 34).map((p) => G(p));
    T.linie(lens, 5.2, F.rahmen, { a: 1, e: 1 });
    T.linie(g([[cx - s * 12, cy + 24], [cx - s * 24, cy + 30]]), 3.4, 0xffffff, { a: 0.4, e: 0.4, alpha: 0.7 });                       // Glanz im Glas
    if (s > 0) T.linie(g([[cx - 36, cy + 4], [cx - 54, cy + 2], [cx - 68, cy + 6]]), 4.4, F.rahmen, { a: 1, e: 1 });                       // Steg über der Nase
    if (s < 0) T.linie(g([[cx + 36, cy + 4], [cx + 54, cy + 2], [cx + 68, cy + 6]]), 4.4, F.rahmen, { a: 1, e: 1 });
    T.linie(g([[cx + s * 35, cy + 8], [cx + s * 52, cy + 12], [cx + s * 76, cy + 20]]), 3.6, F.rahmen, { a: 1, e: 1 });                   // Bügel zum Ohr
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.zu; const m = Z.mundAuf, strich = !!M.linie, falten = M.falten;
    if (falten) for (const s of [-1, 1]) l([[s * 58, 68], [s * 66, 61], [s * 66, 50]], 4);
    l([[-14, 18 - m * 16], [1, 15 - m * 16], [15, 19 - m * 16]], 3.6, F.hautL);                          // Schatten unter der vollen Unterlippe
    if (strich) {
      if (m < 0.06) {
        l(M.linie, 7, F.lippe); l(M.linie.map(([a, b]) => [a * 0.8, b - 7]), 9, F.lippe, { a: 0.4, e: 0.4, alpha: 0.9 }); l(M.linie, 4, 0x5c1018, { a: 0.1, e: 0.1 });   // volle Lippen
        l([[-12, 31], [0, 29], [12, 31]], 4, F.hautH, { a: 0.4, e: 0.4, alpha: 0.7 }); return;
      }
      M = MUND.klein;
    }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.6 });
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
  /** Bärenohren-Mütze: Kuppe, gefalteter Rand über der Stirn, zwei runde Ohren oben. */
  function muetze() {
    const N = ([u, v, e]) => H([u, v, e]), n = (q) => q.map(N);
    for (const s of [-1, 1]) {                                                                         // Ohren (hinter der Kuppe)
      const c0 = [s * 82, 300];
      const o = T.form([ellipse(c0[0], c0[1], 50, 48).map(N)], C.muetze, { d: 10, kontur: 6 });
      T.flaeche([ellipse(c0[0] - s * 2, c0[1] - 2, 30, 29).map(N)], { farbe: F.ohrInnen, kontur: 3.6 });
      T.linie(n([[c0[0] - 18, c0[1] + 4], [c0[0] - 6, c0[1] - 12], [c0[0] + 10, c0[1] - 14]]), 3, 0x4a2f1c);
      T.linie(n([[c0[0] + s * 26, c0[1] + 30], [c0[0] + s * 38, c0[1] + 10]]), 4, F.muetzeH, { ref: o, a: 0.3, e: 0.3 });
    }
    const k = T.form([kurve(n([[-104, 184, 1], [-110, 236], [-100, 290], [-68, 330], [0, 346], [68, 330], [100, 290], [110, 236], [104, 184, 1], [54, 174], [0, 170], [-54, 174]]))], C.muetze, { d: 18, kontur: 6.5 });
    for (let i = 0; i < 14; i++) T.linie(n([[-92 + i * 14, 240 + (i % 3) * 18], [-90 + i * 14, 252 + (i % 3) * 18]]), 2.6, F.muetzeL, { ref: k, a: 0.6, e: 0.6 });   // Fellstruktur
    for (let i = 0; i < 10; i++) T.linie(n([[-70 + i * 15, 296 + (i % 2) * 14], [-67 + i * 15, 308 + (i % 2) * 14]]), 2.6, F.muetzeL, { ref: k, a: 0.6, e: 0.6 });
    T.linie(n([[-70, 316], [-30, 330], [8, 332]]), 7, F.muetzeH, { ref: k });                          // Glanz
    const rd = T.form([kurve(n([[-108, 178, 1], [-114, 214, 1], [-56, 224], [0, 229], [56, 224], [114, 214, 1], [108, 178, 1], [56, 164], [0, 160], [-56, 164]]))], C.pelz, { d: 12, kontur: 5.5 });   // aufgeschlagener Rand
    for (let i = -7; i <= 7; i++) T.linie(n([[i * 14, 168 + Math.abs(i) * 0.6], [i * 14 + 2, 218]]), 2, 0x5e4e3a, { ref: rd, a: 0.6, e: 0.6 });
    T.linie(n([[-92, 214], [-40, 224], [10, 226]]), 5, 0xc4b294, { ref: rd });
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    mantelHinten();
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }
    koerper(); hosenVorn(); hemdKoerper();
    guertel();
    for (const s of [-1, 1]) mantelVorn(s);
    for (const s of [-1, 1]) kragen(s);
    for (const X of lage('hinter')) { arm(X); achsel(X === 'L' ? 1 : -1); }
    kopfVorn();
    for (const X of lage('vor')) {
      if (X === 'L' && Z.bibel) bibel();
      arm(X); achsel(X === 'L' ? 1 : -1);
    }
    T.ende();
  }

  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'kuma_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE,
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
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 905, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 },
    bibel: 0, handschuh: { L: 1, R: 1 }, pfoten: { L: 0, R: 0 } });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };
const B = 84;
export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.01; fig.stelle('L', [104, B]).stelle('R', [-104, B]).greife('L', [226, 846], 0.05).greife('R', [-226, 846], -0.05); },
  handschuh_ausziehen(fig, Z, K) {                                        // linke Hand vor der Brust, die rechte zieht den Handschuh an den Fingerspitzen ab
    K.brust.rotation.z = 0.03; K.kopf.rotation.z = 0.05; fig.stelle('L', [104, B]).stelle('R', [-104, B]);
    fig.greife('L', [70, 1170], null, { knick: 1 }); Z.arm.L = 'vor'; Z.hand.L = 'locker';
    const w = fig.ort('hand_L'), d = dreh2([0, -112 * 1.5], w.a), ziel = [w.p[0] + d[0] + 20, w.p[1] + d[1] + 8];
    fig.greife('R', ziel, null, { knick: -1 }); Z.arm.R = 'vor'; Z.hand.R = 'faust'; Z.handschuh.R = 0;
  },
  handflaeche(fig, Z, K) {                                                // rechte Hand streckt die offene Handfläche mit den Pfotenballen zum Berühren nach vorn
    K.becken.position.set(-6, 902, 0); K.brust.rotation.z = -0.04; K.kopf.rotation.z = 0.02;
    fig.stelle('L', [108, B]).stelle('R', [-108, B]);
    fig.greife('R', [-440, 1190], 0.0, { knick: 1 }); Z.arm.R = 'vor'; Z.hand.R = 'offen'; Z.handschuh.R = 0; Z.pfoten.R = 1; sanft(K, 'R');
    fig.greife('L', [230, 846], 0.05);
  },
  bibel(fig, Z, K) {                                                      // Bibel in der linken Hand vor der Brust, rechte Hand ruht
    K.kopf.rotation.z = -0.03; fig.stelle('L', [104, B]).stelle('R', [-104, B]);
    fig.greife('L', [116, 1050], null, { knick: 1 }); Z.arm.L = 'vor'; Z.bibel = 1;
    fig.greife('R', [-226, 846], -0.05);
  },
};
const dreh2 = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
