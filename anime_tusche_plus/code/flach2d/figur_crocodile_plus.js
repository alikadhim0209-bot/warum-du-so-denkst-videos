// figur_crocodile_plus.js – Crocodile (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung Alabasta/Marineford (Wüstenkönig, Shichibukai).
// Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter, Ruffy 1,74 m = 1479 px). Wiki-Größe 253 cm → HOEHE_PX = 2150 px bis zum Scheitel.
// Bauweise: Skelett wie Shanks-Datei (eigene schlanke Breiten: Schultern ±150, Hüften ±56), das ganze Bild wird mit KS = 1,27 vergrößert (wurzel.scale), damit er 2,53 m groß ist.
// Merkmale (Wiki „Erscheinung“, soweit belegt): zurückgekämmtes schwarzes Haar, hohe Stirn, scharfe Wangenknochen, Narbe quer über die Nase (genäht), goldener Haken statt LINKER Hand
// (Bild rechts), Zigarre im Mund, langer schwarzer Mantel mit hellem Pelzkragen lose über den Schultern, dunkler Anzug mit Weste, Halstuch. Nicht im Wiki belegt (frei gewählt): genaue Farbe von Weste und Halstuch, Schuhform.
// Optionen: erstelleCrocodile(stil, { x, y, massstab, zigarre: true }); Zustand: fig.zustand.sand 0..1 (Körperteile zerfallen zu Sand: rechter Unterarm, Brustloch, Körner), .zigarre 0/1.
// Posen: stehen, haken_heben, getroffen, lachen. Gesichter: standard, neutral, ernst, wut, traurig, schreck, lachen, hohn.
// FARBEN: siehe F.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const KS = 1.27;                                                  // Vergrößerung auf 2,53 m
export const HOEHE_PX = 2150;                                            // Scheitelhöhe bei Maßstab 1
export const F = {
  haut: 0xeec6a2, hautS: 0xc08a64, hautL: 0x84503a, hautH: 0xfde4cc, nagel: 0xf6d8c4,
  mantel: 0x201e27, mantelS: 0x0d0c12, mantelL: 0x6b6a88, mantelR: 0x34344a, pelz: 0xdacdb1, pelzS: 0xa8987a, pelzL: 0x6e6048, pelzH: 0xf6eed8,
  anzug: 0x35343f, anzugS: 0x1b1b23, anzugL: 0x5c5c76, hemd: 0xf3f0e7, hemdS: 0xb9bccb, hemdL: 0x7c8198,
  weste: 0x5c2a3a, westeS: 0x34141f, westeL: 0x2a0e18, westeH: 0x9a5068, tuch: 0xd2a640, tuchS: 0x8f6c1e, tuchH: 0xf2d27c,
  gold: 0xe2b23c, goldS: 0xa8761c, goldH: 0xfff0a0, schuh: 0x1d1d25, schuhS: 0x0a0a0e, schuhH: 0x8890a8,
  haar: 0x1c1a22, haarS: 0x0b0a10, haarL: 0x080710, haarG: 0x6a6c88, braue: 0x0e0c12, narbe: 0x9a4a42, narbeD: 0x5a1e1c,
  zig: 0x7a4a24, zigS: 0x4a2a12, zigBand: 0xb2282e, glut: 0xff8a30, asche: 0xb4b0a8, rauch: 0xc9c9d4,
  sand: 0xdcbc7c, sandS: 0xa8884a, sandL: 0x7a5e2c, sandH: 0xf4e4b0, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, leder: 0x4a3626,
};
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xdea67c, l: F.hautL, g: F.hautH }, mantel: { h: F.mantel, s: F.mantelS, r: F.mantelR, l: 0x4a4e68, g: F.mantelL },
  pelz: { h: F.pelz, s: F.pelzS, r: 0xb8a888, l: F.pelzL, g: F.pelzH }, anzug: { h: F.anzug, s: F.anzugS, r: 0x4a4a5c, l: F.anzugL, g: 0x7a7a98 },
  hemd: { h: F.hemd, s: F.hemdS, r: 0xd8dae4, l: F.hemdL, g: 0xffffff }, weste: { h: F.weste, s: F.westeS, r: 0x7a3a4c, l: F.westeL, g: F.westeH },
  tuch: { h: F.tuch, s: F.tuchS, r: 0xb48a2c, l: 0x5a3e0a, g: F.tuchH }, gold: { h: F.gold, s: F.goldS, r: 0xcf9c2c, l: 0x6e4a10, g: F.goldH },
  schuh: { h: F.schuh, s: F.schuhS, r: 0x34343e, l: 0x4a4a5c, g: F.schuhH }, haar: { h: F.haar, s: F.haarS, r: 0x2a2833, l: F.haarL, g: F.haarG },
  zig: { h: F.zig, s: F.zigS, r: 0x946030, l: 0x2a1608, g: 0xb88050 }, band: { h: F.zigBand, s: 0x861420, r: 0xa81b25, l: 0x560b12, g: 0xf0726a },
  leder: { h: F.leder, s: 0x2a1c12, r: 0x5a4430, l: 0x1a100a, g: 0x8a6a4a },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 };
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// Handformen (Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x); lange, schlanke Finger
const HAND = {
  locker: { fl: [[-18, -8], [-26, 22], [-27, 50], [-12, 62], [13, 62], [26, 46], [24, 14], [17, -8]],
    f: [[[18, 54], [21, 80], [17, 98], [10, 110]], [[6, 59], [7, 90], [3, 108], [-4, 120]], [[-7, 58], [-8, 86], [-12, 104], [-17, 114]], [[-19, 52], [-22, 74], [-25, 87], [-29, 96]]],
    d: [[19, 14], [36, 36], [36, 64]] },
  offen: { fl: [[-18, -8], [-28, 22], [-29, 50], [-12, 62], [13, 62], [28, 46], [25, 14], [17, -8]],
    f: [[[20, 54], [32, 84], [38, 104], [42, 120]], [[7, 60], [11, 96], [13, 116], [14, 132]], [[-8, 59], [-12, 92], [-15, 112], [-18, 126]], [[-21, 52], [-32, 76], [-38, 92], [-43, 104]]],
    d: [[19, 12], [46, 28], [64, 50]] },
  faust: { fl: [[-19, -8], [-30, 16], [-32, 40], [-25, 56], [0, 61], [24, 57], [31, 40], [28, 14], [18, -8]],
    f: [[[20, 44], [21, 58], [20, 64], [19, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-7, 47], [-8, 61], [-8, 67], [-8, 62]], [[-20, 42], [-22, 54], [-22, 60], [-21, 55]]],
    d: [[25, 12], [37, 30], [29, 50]] },
};
const FR = [8.6, 9, 8.6, 7.4];

// Münder (Kopf-Koordinaten, Kinn = 0)
const MUND = {
  standard: { linie: [[-30, 44], [-10, 42], [12, 44], [34, 52], [40, 58]], zig: 1 },
  hohn: { linie: [[-30, 41], [-8, 40], [16, 44], [38, 56], [46, 66]], zig: 1, falten: 1 },
  lachen: { o: [[-50, 62, 1], [-26, 56], [0, 54], [26, 56], [50, 62, 1]], u: [[42, 30], [24, 6], [0, -2], [-24, 6], [-42, 30]], zahn: 'oben', kiefer: 12, falten: 1 },
  zu: { linie: [[-28, 44], [-9, 41], [10, 41], [28, 45]] },
  ernst: { linie: [[-26, 41], [0, 43], [26, 40]] },
  wut: { o: [[-38, 44, 1], [-19, 53], [0, 55], [19, 53], [38, 44, 1]], u: [[41, 25, 1], [19, 20], [0, 19], [-19, 20], [-41, 25, 1]], zahn: 'ganz' },
  traurig: { linie: [[-26, 37], [-9, 43], [9, 43], [26, 37]] },
  schreck: { o: [[-20, 46], [0, 55], [20, 46]], u: [[23, 22], [0, 6], [-23, 22]], kiefer: 9 },
  klein: { o: [[-22, 46, 1], [0, 47], [22, 46, 1]], u: [[14, 35], [0, 31], [-14, 35]] },
};
const GES = {
  standard: { mund: 'standard', offen: 0.5, zorn: 0.25, hoch: -0.1, auge: 'normal' }, neutral: { mund: 'zu', offen: 0.55, zorn: 0, hoch: 0, auge: 'normal' },
  ernst: { mund: 'ernst', offen: 0.5, zorn: 0.85, hoch: -0.3, auge: 'normal' }, wut: { mund: 'wut', offen: 0.7, zorn: 1.3, hoch: -0.5, auge: 'normal' },
  traurig: { mund: 'traurig', offen: 0.45, zorn: -1, hoch: 0.25, auge: 'normal' }, schreck: { mund: 'schreck', offen: 1.3, zorn: -0.4, hoch: 1, auge: 'normal' },
  lachen: { mund: 'lachen', offen: 0.5, zorn: 0.2, hoch: 0.4, auge: 'normal' }, hohn: { mund: 'hohn', offen: 0.42, zorn: 0.55, hoch: -0.2, auge: 'normal' },
};

export function erstelleCrocodile(stil, { x = 540, y = 230, massstab = 1, zigarre = true } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'crocodile'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * KS);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  // eigenes Skelett: schlank, hoch (Schultern ±150, Hüften ±56)
  kn('becken', null, [0, 905]); kn('bauch', 'becken', [0, 1005]); kn('brust', 'bauch', [0, 1140]); kn('hals', 'brust', [0, 1368]); kn('kopf', 'hals', [0, 1418]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 150, 1322]); kn('unterarm_' + X, 'oberarm_' + X, [s * 150, 1072]); kn('hand_' + X, 'unterarm_' + X, [s * 150, 840]);
    kn('oberschenkel_' + X, 'becken', [s * 56, 884]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 56, 478]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 56, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {
    lid: 1, augeOffen: 0.5, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: -0.1, zorn: 0.25 }, mund: 'standard', auge: 'normal',
    zigarre: zigarre ? 1 : 0, sand: 0, hakenWinkel: 0,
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
  /** Zickzack-Rand für Pelz: Pfad wird unterteilt, jeder zweite Punkt nach außen versetzt (Normale nach links des Pfades × vz). */
  const zacken = (pfad, amp, schritt = 15, vz = 1) => {
    const o = [];
    for (let i = 0; i < pfad.length - 1; i++) {
      const a = pfad[i], b = pfad[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(1, Math.round(l / schritt)), nx = -(b[1] - a[1]) / l * vz, ny = (b[0] - a[0]) / l * vz;
      for (let k = 0; k < n; k++) { const t = k / n, q = (k % 2 ? 1 : 0) * amp * (0.7 + 0.5 * hash(i * 9 + k)); o.push([a[0] + (b[0] - a[0]) * t + nx * q, a[1] + (b[1] - a[1]) * t + ny * q]); }
    }
    o.push(pfad[pfad.length - 1]); return o;
  };

  // ---------- Bein: Anzughose bis zum Knöchel, spitzer schwarzer Schuh ----------
  const FS = 1.16;
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const schuh = T.form([kurve([[-34, 12], [26, 12], [40, -12], [66, -30], [98, -38], [122, -50], [124, -62], [106, -66], [20, -66], [-30, -66], [-38, -48], [-34, -22]].map(fp))], C.schuh, { d: 12, kontur: 6.5, schraff: false });
    T.linie([[60, -64], [100, -60], [122, -58]].map(fp), 3, 0x555568, { ref: schuh, a: 0.9, e: 0.9 });                 // Sohlenkante
    T.linie([[-18, -34], [20, -26], [62, -34]].map(fp), 3.4, F.schuhH, { ref: schuh, a: 0.3, e: 0.3 });               // Glanz auf dem Rist
    T.linie([[8, -6], [26, -16], [44, -22]].map(fp), 2.4, 0x555568, { ref: schuh, a: 0.8, e: 0.8 });                  // Schnürung
    const bn = rohr([h, k, [f.p[0], f.p[1] + 8]], [[0, 64], [0.3, 58], [0.5, 52], [0.56, 50], [0.7, 46], [0.9, 40], [1, 42]], 28, 0.2);
    const r = T.form(bn.polys, C.anzug, { d: 18 });
    const Q = entlang(h, k, s, 1);
    T.linie([bn.an(0.02, s * -0.7), bn.an(0.3, s * -0.8), bn.an(0.52, s * -0.7)], 3, 0x7a7a98, { ref: r, a: 0.5, e: 0.5 });  // Bügelfalte
    for (const [l, b] of [[[bn.an(0.22, 0.9), bn.an(0.3, 0.3), bn.an(0.36, 0.1)], 10], [[bn.an(0.58, -0.9), bn.an(0.62, -0.3), bn.an(0.7, -0.1)], 9], [[bn.an(0.76, 0.8), bn.an(0.82, 0.3), bn.an(0.88, 0.2)], 8], [[bn.an(0.4, -0.9), bn.an(0.46, -0.4)], 8]]) T.falte(r, l, b, C.anzug);
    T.linie([bn.an(0.93, -1), bn.an(0.96, 0), bn.an(0.93, 1)], 3, 0x0a0a10, { ref: r, a: 0.7, e: 0.7 });              // Hosensaum
    void Q;
  }

  // ---------- Hand ----------
  function hand(X, arm) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X];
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
        T.clip(fr, el([f[3][0], f[3][1] + 1], 4.4, 6), F.nagel);
      }
      T.clip(ref, el([bx, by - 4], 10, 8), F.haut);
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, F.hautL);
      if (!faust && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, F.hautL);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 11.5 * g, 10 * g), kapsel(d[1], d[2], 10 * g, 8.6 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 12.5), F.haut);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, F.hautL, { ref: dr });
    for (const [a, b] of [[[-8, 24], [-9, 40]], [[6, 20], [7, 36]]]) T.linie([a, b].map(P), 2.2, F.hautL, { ref });         // Sehnen auf dem Handrücken
  }
  /** Goldener Haken statt linker Hand: Manschette am Handgelenk, Schaft, gebogene Spitze. Haken-Koordinaten wie Hand (+y = Verlängerung des Unterarms). */
  function haken(arm) {
    const w = W.hand_L, a = Z.hakenWinkel, P = ([u, v, e]) => { const q = dreh(dreh([-u, -v], a), w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const pts = [[0, -6], [0, 70], [2, 128], [16, 178], [48, 206], [86, 202], [108, 174], [104, 140], [88, 118]].map(P);
    const hk = rohr(pts, [[0, 17], [0.5, 14.5], [0.85, 10], [1, 2.8]], 22, 0.5), r = T.form(hk.polys, C.gold, { d: 7, kontur: 6 });
    T.linie([hk.an(0.1, 0.5), hk.an(0.4, 0.55), hk.an(0.62, 0.5), hk.an(0.8, 0.45)], 3.4, F.goldH, { ref: r, a: 0.5, e: 0.2 });   // Glanzlinie
    T.linie([hk.an(0.2, -0.8), hk.an(0.45, -0.8), hk.an(0.7, -0.7)], 2.4, 0x6e4a10, { ref: r, a: 0.7, e: 0.7 });                 // Rille
    const mt = T.form([...arm, kapsel(P([0, -20]), P([0, 44]), 27, 25)], C.gold, { d: 8, kontur: 5.5, schraff: false });
    for (const v of [4, 20, 36]) T.linie([P([-24, v]), P([24, v])], 2.6, 0x6e4a10, { ref: mt, a: 1, e: 1 });                        // Riemenschnallen
    T.linie([P([-18, -14]), P([-18, 40])], 3, F.goldH, { ref: mt, a: 0.4, e: 0.2 });
    const n = P([14, 44]); T.flaeche([ellipse(n[0], n[1], 4, 4)], { farbe: 0x6e4a10, kontur: 1.6 });
  }

  // ---------- Arm: Anzugärmel mit weißer Manschette, Hand bzw. Haken ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s);
    const hs = [e[0] + (h[0] - e[0]) * 0.86, e[1] + (h[1] - e[1]) * 0.86];
    const handTeil = [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 22, 21)];
    const sandHand = Z.sand > 0.35 && X === 'R';
    if (X === 'L') haken(handTeil); else if (!sandHand) hand(X, handTeil);
    const b = rohr([a, e, hs], [[0, 44], [0.12, 46], [0.3, 41], [0.5, 36], [0.57, 36], [0.72, 37], [0.9, 33], [1, 33]], 28, 0.3), r = T.form(b.polys, C.anzug, { d: 16 });
    const q = (v) => v * s;
    for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 12], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 11],
      [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 10], [[b.an(0.36, q(-0.9)), b.an(0.4, q(-0.4))], 8], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35))], 9]]) T.falte(r, l, w, C.anzug);
    T.linie([b.an(0.02, q(-0.2)), b.an(0.3, q(-0.5)), b.an(0.55, q(-0.4))], 2.4, 0x7a7a98, { ref: r, a: 0.4, e: 0.4 });         // Nadelstreifen-Glanz
    const bd = T.form([kurve([U(0.8, -36, 1), U(0.8, 36, 1), U(0.875, 34, 1), U(0.875, -34, 1)])], C.hemd, { d: 8, kontur: 5.2, schraff: false });   // weiße Manschette
    T.linie([U(0.815, -32), U(0.82, 0), U(0.815, 32)], 2.2, F.hemdL, { ref: bd, a: 0.8, e: 0.8 });
    const kp = U(0.845, 18); T.flaeche([ellipse(kp[0], kp[1], 4.2, 4.2)], { farbe: F.gold, kontur: 2 });
  }
  function achsel(s) {
    const r = T.flaeche([kurve(R([[s * 104, 1366], [s * 142, 1356], [s * 146, 1262], [s * 126, 1236], [s * 104, 1262]]))], { farbe: F.anzug, kontur: 0 });
    T.falte(r, R([[s * 140, 1280], [s * 124, 1262], [s * 112, 1236]]), 8, C.anzug);
  }

  // ---------- Mantel (lang, lose über den Schultern) ----------
  function mantelHinten() {
    const a = wx(0.5), w = wx(1), y = wy(1);
    const r = T.form([kurve(R([[-56, 1408], [0, 1412], [56, 1408], [140, 1384], [204, 1330], [238, 1190], [256 + a, 900], [270 + w, 620], [278 + w, 300 + y, 1], [200 + w, 286 + y], [120 + w, 308 + y], [40 + w, 290 + y],
      [-40 + w, 310 + y], [-120 + w, 288 + y], [-200 + w, 308 + y], [-278 + w, 300 + y, 1], [-270 + w, 620], [-256 + a, 900], [-238, 1190], [-204, 1330], [-140, 1384]]))], C.mantel, { d: 24 });
    for (const [u, o, b] of [[-220, 1150, 17], [-170, 980, 14], [220, 1120, 17], [172, 940, 14], [-120, 840, 13], [120, 820, 13], [-2, 740, 12], [-72, 680, 11], [70, 700, 11]])
      T.falte(r, R([[u, o], [u + (u < 0 ? -8 : 8) + a * 0.5, (o + 340) / 2], [u + (u < 0 ? -16 : 16) + w, 332 + y]]), b, C.mantel);
    for (const u of [-256, 240]) T.linie(R([[u, 1080], [u * 1.05 + a, 800], [u * 1.09 + w, 400 + y]]), 5, F.mantelL, { ref: r });
    const fut = T.flaeche([kurve(R([[-278 + w, 300 + y], [-200 + w, 286 + y], [-120 + w, 288 + y], [-40 + w, 310 + y], [40 + w, 290 + y], [120 + w, 308 + y], [200 + w, 286 + y], [278 + w, 300 + y], [280 + w, 318 + y], [200 + w, 304 + y], [120 + w, 326 + y], [40 + w, 308 + y], [-40 + w, 328 + y], [-120 + w, 306 + y], [-200 + w, 322 + y], [-280 + w, 318 + y]]))], { farbe: 0x5a1a28, kontur: 3 });   // rotes Futter am Saum
    void fut;
  }
  /** Mantel auf der Schulter; lang = Bahn hängt vorn außen herunter. */
  function mantelSchulter(s, lang = false) {
    const a = wx(0.5) * 0.6;
    const p = lang ? [[s * 40, 1414, 1], [s * 100, 1406], [s * 170, 1384], [s * 214, 1334], [s * 232, 1200], [s * 238 + a, 1060], [s * 234 + a, 960, 1], [s * 184 + a, 944], [s * 142 + a, 962, 1], [s * 124, 1060], [s * 108, 1190], [s * 86, 1300], [s * 66, 1366, 1]]
      : [[s * 40, 1414, 1], [s * 100, 1406], [s * 170, 1384], [s * 214, 1334], [s * 224, 1270, 1], [s * 192, 1286], [s * 148, 1320], [s * 100, 1354], [s * 56, 1370, 1]];
    const r = T.form([kurve(R(p))], C.mantel, { d: 13, kontur: 6.5 });
    T.linie(R([[s * 52, 1404], [s * 104, 1396], [s * 166, 1372], [s * 204, 1332]]), 4.4, F.mantelL, { ref: r, a: 0.3, e: 0.2 });
    T.falte(r, R([[s * 150, 1376], [s * 140, 1348], [s * 120, 1342]]), 8, C.mantel);
    if (lang) {
      for (const [u, o, b] of [[206, 1290, 14], [168, 1300, 12], [226, 1180, 11]]) T.falte(r, R([[s * u, o], [s * (u + 8) + a * 0.5, (o + 960) / 2], [s * (u + 4) + a, 964]]), b, C.mantel);
      T.linie(R([[s * 142 + a, 958], [s * 184 + a, 942], [s * 232 + a, 958]]), 2.6, 0x4a4e68, { ref: r, a: 0.8, e: 0.8 });
    }
  }
  /** Heller Pelzkragen: legt sich um den Nacken und fällt vorn als breiter Streifen bis zum Gürtel. */
  function pelz(s) {
    const aussen = [[s * 34, 1448], [s * 100, 1430], [s * 150, 1392], [s * 176, 1340], [s * 168, 1250], [s * 150, 1140], [s * 138, 1030], [s * 132, 960]];
    const innen = [[s * 62, 960], [s * 66, 1040], [s * 62, 1140], [s * 56, 1230], [s * 54, 1310], [s * 50, 1372], [s * 24, 1410]];
    const poly = [...zacken(aussen, 13, 16, s > 0 ? -1 : 1), ...zacken(innen, 9, 15, s > 0 ? -1 : 1)];
    const r = T.form([poly.map((p) => rumpf(p))], C.pelz, { d: 11, kontur: 5, schraff: false });
    for (let i = 0; i < 18; i++) {                                                                       // Haarbüschel im Pelz
      const t = i / 17, y0 = 1420 - t * 430, xa = s * (92 + (1 - t) * 60 - t * 8), xb = s * (60 + (1 - t) * 20);
      T.linie(R([[xa, y0], [(xa + xb) / 2 + s * 3, y0 - 20 - hash(i) * 12], [xb, y0 - 42 - hash(i + 7) * 12]]), 2.4, F.pelzL, { ref: r, a: 0.7, e: 0.2 });
    }
    T.linie(R([[s * 96, 1418], [s * 146, 1384], [s * 166, 1330], [s * 160, 1240]]), 5, F.pelzH, { ref: r, a: 0.2, e: 0.2 });
    T.linie(R([[s * 150, 1120], [s * 140, 1030], [s * 136, 972]]), 4, F.pelzS, { ref: r, a: 0.3, e: 0.3 });
  }

  // ---------- Rumpf: Hals, Hemd, Weste, Halstuch, Gürtel ----------
  function koerper() {
    const h = [[36, 1442], [38, 1404], [62, 1388], [100, 1376], [100, 1300], [56, 1200], [0, 1116]];
    const r = T.form([kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse()]))], C.haut, { d: 20 }), k = W.kopf;
    const ks = kurve([[-70, 60], [-58, 6], [-34, -30], [0, -44], [38, -36], [70, 0], [78, 60]]).map(([u, v]) => { const q = dreh([u * 1.04, v * 1.04], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    T.clip(r, ks.map(([u, v]) => [u + 2, v]), F.hautS); T.clip(r, ks.map(([u, v]) => [u + 2, v - 26]), F.hautS);
    for (const s of [-1, 1]) T.linie(R(sp([[26, 1426], [18, 1396], [10, 1372]], s)), 3, F.hautL, { ref: r });             // Halsmuskel
  }
  function hemdWeste(s) {
    const r = T.form([kurve(R([[s * 36, 1408, 1], [s * 90, 1392], [s * 140, 1362], [s * 160, 1318], [s * 152, 1230], [s * 140, 1130], [s * 128, 1040], [s * 124, 970], [s * 124, 940, 1],
      [s * 8, 940, 1], [s * 8, 1020], [s * 18, 1140], [s * 32, 1250], [s * 44, 1340], [s * 38, 1392]]))], C.weste, { d: 16 });
    T.falte(r, R([[s * 140, 1230], [s * 118, 1190], [s * 106, 1140]]), 11, C.weste); T.falte(r, R([[s * 124, 1060], [s * 98, 1030], [s * 76, 1030]]), 10, C.weste);
    T.linie(R([[s * 40, 1400], [s * 50, 1330], [s * 30, 1240], [s * 18, 1140], [s * 8, 1030]]), 3, F.westeH, { ref: r, a: 0.5, e: 0.3 });   // Revers-Lichtkante
    T.linie(R([[s * 60, 1340], [s * 130, 1340]]), 2, F.westeL, { ref: r, a: 0.5, e: 0.5 });
    if (s > 0) for (const v of [1130, 1070, 1010]) { const p = rumpf([16, v]); T.flaeche([ellipse(p[0], p[1], 6, 6)], { farbe: F.gold, kontur: 2.4 }); T.clip(0, ellipse(p[0] - 1.6, p[1] + 1.6, 1.8, 1.8), F.goldH); }
  }
  function hemd() {                                                                                    // weißes Hemd im V-Ausschnitt der Weste
    const r = T.form([kurve(R([[-40, 1412, 1], [40, 1412, 1], [46, 1340], [34, 1250], [20, 1140], [8, 1030], [0, 1000], [-8, 1030], [-20, 1140], [-34, 1250], [-46, 1340]]))], C.hemd, { d: 10, kontur: 5 });
    T.linie(R([[0, 1380], [1, 1260], [0, 1010]]), 2.2, F.hemdL, { ref: r, a: 0.8, e: 0.8 });
    for (const s of [-1, 1]) T.linie(R([[s * 22, 1410], [s * 44, 1380], [s * 52, 1340]]), 2.4, F.hemdL, { ref: r });  // Kragenkante
  }
  function halstuch() {
    const r = T.form([kurve(R([[-48, 1380, 1], [-30, 1364], [0, 1356], [30, 1364], [48, 1380, 1], [44, 1344, 1], [16, 1326], [0, 1322], [-16, 1326], [-44, 1344, 1]]))], C.tuch, { d: 8, kontur: 5, schraff: false });
    T.linie(R([[-40, 1366], [-14, 1346], [10, 1344]]), 2.4, F.tuchH, { ref: r, a: 0.6, e: 0.2 });
    const z = T.form([kurve(R([[-10, 1326, 1], [10, 1326, 1], [22, 1262], [4, 1216, 1], [-4, 1216, 1], [-20, 1262]]))], C.tuch, { d: 8, kontur: 5, schraff: false });
    T.linie(R([[-6, 1300], [0, 1262], [-2, 1226]]), 2.2, F.tuchS, { ref: z, a: 0.8, e: 0.8 });
  }
  const BUND = [[-112, 970, 1], [0, 962], [112, 970, 1], [118, 908], [122, 870], [66, 828], [14, 800], [0, 796], [-14, 800], [-66, 828], [-122, 870], [-118, 908]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.anzug });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.anzug, kontur: 0 });
    const l = (q, w, f = F.anzugS, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[2, 940], [4, 870], [1, 800]], 3.4, TINTE); l([[18, 916], [19, 876], [5, 842]], 2.4);
    for (const s of [-1, 1]) { l(sp([[54, 916], [66, 890], [108, 878]], s), 3.2); l(sp([[16, 842], [40, 852], [62, 870]], s), 3); }
  }
  function guertel() {
    const r = T.form([kurve(R([[-118, 962, 1], [0, 954], [118, 962, 1], [120, 920, 1], [0, 912], [-120, 920, 1]]))], C.leder, { d: 8, kontur: 5, schraff: false });
    T.linie(R([[-110, 950], [-40, 944], [40, 944], [110, 950]]), 2, 0x2a1c12, { ref: r, a: 0.7, e: 0.7 });
    const b = rumpf([0, 936]); T.form([kurve([[b[0] - 24, b[1] + 20], [b[0] + 24, b[1] + 20], [b[0] + 24, b[1] - 20], [b[0] - 24, b[1] - 20]])], C.gold, { d: 6, kontur: 5, schraff: false });
    T.clip(0, ellipse(b[0], b[1], 8, 9), 0x6e4a10);
  }

  // ---------- Sand: Körperteile zerfallen ----------
  function ragged(cx, cy, rx, ry, seed, n = 18) {
    const o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, j = 0.62 + 0.55 * hash(seed + i * 3.7); o.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); } return o;
  }
  function sandKlecks(flaecken, seed) {
    for (const [cx, cy, rx, ry] of flaecken) {
      const p = ragged(cx, cy, rx, ry, seed + cx * 0.01 + cy * 0.01);
      const r = T.flaeche([p], { farbe: F.sand, kontur: 4.2 });
      T.clip(r, p.map(([a, b]) => [a - rx * 0.12, b + ry * 0.14]).map(([a, b], i) => [a + (i % 2) * 2, b]), F.sandS, { muster: 2 });
      T.clip(r, ellipse(cx - rx * 0.2, cy + ry * 0.2, rx * 0.4, ry * 0.3), F.sandH);
      for (let i = 0; i < 9; i++) T.clip(r, ellipse(cx + (hash(seed + i) - 0.5) * rx * 1.2, cy + (hash(seed + i + 40) - 0.5) * ry * 1.2, 2.2, 2.2), F.sandL);
    }
  }
  function sand() {
    const s = Z.sand; if (s <= 0.02) return;
    const fl = [];
    const e = W.unterarm_R.p, h = W.hand_R.p, a = Math.min(1, s * 1.4);                                      // rechter Unterarm zerfällt von der Hand her
    const nn = Math.round(2 + a * 4); for (let i = 0; i < nn; i++) { const t = 1 - (i + 0.5) / (nn + 1) * a; fl.push([e[0] + (h[0] - e[0]) * t, e[1] + (h[1] - e[1]) * t, 40 + 10 * a, 40 + 10 * a]); }
    if (s > 0.3) { const c = an('brust', [-30, 1180]), q = (s - 0.3) / 0.7; fl.push([c[0], c[1], 40 + q * 56, 52 + q * 62]); fl.push([c[0] + 30 * q, c[1] - 40 * q, 30 * q + 14, 30 * q + 14]); }
    sandKlecks(fl, 7);
    const n = Math.round(46 * s), srcs = [[h[0], h[1]], an('brust', [-30, 1180])];                          // wegwehende Körner
    for (let i = 0; i < n; i++) {
      const q = srcs[i % 2], d = 40 + hash(i) * 190 * s, ang = -0.5 + hash(i + 9) * 1.2 + (i % 2 ? 0.4 : 0), px = q[0] + Math.cos(ang) * d + 30 + Z.wind * 60, py = q[1] - hash(i + 3) * 160 * s - d * 0.25 - 20, rr = 2 + hash(i + 5) * 4;
      T.flaeche([ellipse(px, py, rr, rr * 0.85)], { farbe: [F.sand, F.sandS, F.sandH][i % 3], kontur: 1.4 });
    }
    for (const q of srcs) T.flaeche([kurve(ragged(q[0] + 10, q[1] - 90 * s, 56 * s, 22 * s, 3, 10))], { farbe: F.sandS, kontur: 0 });
  }

  // ---------- Kopf ----------
  const KG = 1.1;
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  function kopfHinten() {
    const h = ([u, v]) => H([u - si * 30, v]);
    T.form([ellipse(0, 132, 76, 112).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    T.form([kurve([[-52, 40], [-40, -14], [0, -26], [40, -14], [52, 40]].map(h))], C.haar, { kontur: 5, d: 6, schraff: false });   // Nackenhaar
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[66, 140], [80, 150], [90, 138], [88, 112], [78, 94], [67, 96]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[72, 138], [82, 138], [81, 116], [73, 106]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    // lange, kantige Kopfform: hohe Stirn, scharfe Wangenknochen, spitzes Kinn
    const um = [[0, -8 - kf], [14, -6 - kf * 0.95], [32, 8 - kf * 0.7], [52, 36 - kf * 0.3], [66, 76], [74, 122], [75, 164], [70, 204], [46, 232], [0, 240]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-90, 186, 1], [-50, 196], [0, 186], [50, 196], [90, 186, 1], [90, 260, 1], [-90, 260, 1]].map(H)), F.hautS);   // Haarschatten
    l([[-64, 100], [-56, 62], [-42, 34]], 5.5, F.hautS, { a: 0.2, e: 0.2 }); l([[64, 100], [56, 62], [42, 34]], 5.5, F.hautS, { a: 0.2, e: 0.2 });   // eingefallene Wangen
    for (const s of [-1, 1]) auge(s);
    l([[-30, 170], [0, 175], [30, 170]], 2.6, F.hautL, { a: 0.1, e: 0.1 }); l([[-24, 182], [0, 186], [24, 182]], 2.2, F.hautL, { a: 0.1, e: 0.1 });   // Stirnfalten
    l([[-2, 120], [-6, 96], [-8, 80], [-2, 72], [10, 74]], 4.6, TINTE, { a: 0.1, e: 0.3 });             // lange gerade Nase
    l([[12, 76], [16, 82], [14, 88]], 3, F.hautL);
    narbe(l);
    l([[-38, 52], [-30, 66], [-24, 80]], 3.2, F.hautL, { a: 0.1, e: 0.1 }); l([[38, 52], [30, 66], [24, 80]], 3.2, F.hautL, { a: 0.1, e: 0.1 });   // Nasolabialfalten
    mundZeichnen(l);
    if (Z.zigarre > 0.5) zigarreZeichnen();
    haarVorn();
  }
  /** Genähte Narbe quer über den Nasenrücken, von Wange zu Wange, mit Stichmarken. */
  function narbe(l) {
    const pts = [[-56, 82], [-32, 86], [-8, 88], [20, 88], [44, 84], [58, 78]];
    l(pts, 6.4, F.narbeD, { a: 0.2, e: 0.2 }); l(pts, 3.6, F.narbe, { a: 0.2, e: 0.2 });
    for (let i = -3; i <= 3; i++) { const u = i * 17 - 1, v = 87 - Math.abs(i) * 1.2; l([[u, v + 7], [u + 2, v - 7]], 2.4, F.narbeD, { a: 0.9, e: 0.9 }); }
  }
  function haarVorn() {
    // zurückgekämmtes Haar: hohe Stirn, Haaransatz mit Geheimratsecken und kleiner Spitze, Strähnen laufen nach oben-hinten
    const ansatz = [[-70, 190, 1], [-62, 204], [-46, 214], [-24, 208], [0, 196], [24, 208], [46, 214], [62, 204], [70, 190, 1]];
    const kappe = [[-74, 180, 1], [-82, 214], [-70, 246], [-38, 266], [0, 272], [38, 266], [70, 246], [82, 214], [74, 180, 1], ...ansatz.slice().reverse()];
    const hr = T.form([kurve(kappe.map((p) => H([p[0] + si * 14, p[1], p[2]])))], C.haar, { kontur: 4, d: 7, schraff: false });
    const hl = (q, b, f, o = {}) => T.linie(q.map(([a, z]) => H([a + si * 14, z])), b, f, { ref: hr, ...o });
    for (let i = -6; i <= 6; i++) { const u = i * 11, v0 = 206 - Math.abs(i) * 1.6 + (Math.abs(i) < 2 ? -8 : 0); hl([[u, v0], [u * 1.06, (v0 + 262) / 2], [u * 0.92, 266]], 2.6, F.haarL, { a: 0.4, e: 0.2 }); }
    hl([[-52, 214], [-30, 250], [-6, 262]], 6, F.haarG, { a: 0.1, e: 0.4 }); hl([[18, 252], [40, 242], [58, 224]], 4.6, F.haarG, { a: 0.4, e: 0.1 });   // Glanzbögen
    hl([[-78, 190], [-80, 164]], 5, F.haarS); hl([[78, 190], [80, 164]], 5, F.haarS);                        // Koteletten
  }
  function auge(s) {
    const cx = s * 33, cy = 126, ek = 0.78, { hoch, zorn } = Z.braue, by = cy + 25 + hoch * 8, zn = zorn * 10, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 24, by - zn - 2], [cx - s * 4, by + 4 - zn * 0.35], [cx + s * 26, by - 4 + zn * 0.5]]), 5.6, F.braue, { a: 0.8, e: 0.1 });   // schmale, scharfe Braue
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen, zorn: zorn + 0.5, blick: [Z.blick[0] * s, Z.blick[1]], iris: [0x120e0c, 0x3a2c20, 0x7a6650], haut: C.haut, gr: ek });
    T.linie(g([[cx - s * 24, cy + 12], [cx, cy + 20], [cx + s * 26, cy + 10]]), 3.4, F.braue, { a: 0.1, e: 0.1 });         // schwere Oberlider
    T.linie(g([[cx - s * 20, cy - 16], [cx, cy - 22], [cx + s * 22, cy - 14]]), 2.6, F.hautL, { a: 0.1, e: 0.1 });         // Augenringe
    T.linie(g([[cx - s * 14, cy - 24], [cx + s * 2, cy - 28], [cx + s * 18, cy - 24]]), 2.2, F.hautL, { a: 0.1, e: 0.1 });
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.standard; const m = Z.mundAuf, strich = !!M.linie, falten = M.falten;
    if (falten) for (const s of [-1, 1]) l([[s * 52, 70], [s * 59, 62], [s * 59, 50]], 3.6);
    l([[-10, 18 - m * 16], [1, 16 - m * 16], [11, 19 - m * 16]], 3, F.hautL);
    l([[-14, 26], [0, 23], [14, 26]], 2, F.hautL, { a: 0.1, e: 0.1 });                                                  // Kinnfurche
    if (strich) { if (m < 0.06) { l(M.linie, 5.2); l([[M.linie[1][0], M.linie[1][1] - 5], [M.linie[2][0], M.linie[2][1] - 5]], 2, F.hautS, { a: 0.1, e: 0.1 }); return; } M = MUND.klein; }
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
  /** Zigarre im linken Mundwinkel (Bild links), schräg nach oben-außen; mit Glut, Bauchbinde und Rauch. */
  function zigarreZeichnen() {
    const M = MUND[Z.mund] ?? MUND.standard, v0 = M.o ? (M.o[0][1] + M.u[0][1]) / 2 + 2 : (M.linie ? M.linie[0][1] : 44), a = Z.mundAuf * 8;
    const A = [-24, v0 - a], B = [-96, v0 + 18], z = (p) => G(p, 14);
    const sh = T.form([kapsel(z(A), z(B), 8.4, 8.8)], C.zig, { d: 5, kontur: 4.6, schraff: false });
    for (const t of [0.25, 0.45, 0.7]) { const p = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; T.linie([z([p[0], p[1] - 8]), z([p[0] - 1, p[1] + 8])], 2, F.zigS, { ref: sh, a: 0.8, e: 0.8 }); }
    const bt = [A[0] + (B[0] - A[0]) * 0.42, A[1] + (B[1] - A[1]) * 0.42], bt2 = [A[0] + (B[0] - A[0]) * 0.56, A[1] + (B[1] - A[1]) * 0.56];
    T.form([kapsel(z(bt), z(bt2), 9.4, 9.6)], C.band, { d: 3, kontur: 3.4, schraff: false });
    T.flaeche([kapsel(z(B), z([B[0] - 6, B[1] + 2]), 8.4, 7.6)], { farbe: F.asche, kontur: 3.6 });
    T.flaeche([ellipse(...z([B[0] - 9, B[1] + 3]).slice(0, 2), 5.4, 7)], { farbe: F.glut, kontur: 2.4 });
    const e0 = z([B[0] - 10, B[1] + 6]);
    for (const [dx, k] of [[0, 1], [14, 0.8]]) T.linie([[e0[0] + dx, e0[1] + 6], [e0[0] - 12 * k + dx, e0[1] + 70 * k], [e0[0] + 14 * k + dx, e0[1] + 130 * k], [e0[0] - 10 * k + dx, e0[1] + 200 * k]], 7, F.rauch, { a: 0.5, e: 0.05 });
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    mantelHinten();
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);
    koerper(); hosenVorn(); hemd();
    for (const s of [-1, 1]) hemdWeste(s);
    halstuch(); guertel();
    for (const X of lage('hinter')) { arm(X); achsel(X === 'L' ? 1 : -1); }
    for (const s of [-1, 1]) { mantelSchulter(s, true); pelz(s); }
    sand();
    kopfVorn();
    for (const X of lage('vor')) { arm(X); achsel(X === 'L' ? 1 : -1); mantelSchulter(X === 'L' ? 1 : -1); }
    T.ende();
  }

  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'crocodile_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE,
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
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, sand: 0, hakenWinkel: 0 });
}
const B = 84;
export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [74, B]).stelle('R', [-74, B]).greife('L', [196, 858], 0.06).greife('R', [-196, 858], -0.06); },
  haken_heben(fig, Z, K) {                                                  // hebt den Haken (Bild rechts) drohend vor die Brust, rechte Hand in der Hosentasche
    K.becken.position.set(6, 902, 0); K.brust.rotation.z = -0.04; K.hals.rotation.z = 0.02; K.kopf.rotation.z = 0.05;
    fig.stelle('R', [-86, B]).stelle('L', [96, B]);
    fig.greife('L', [330, 1330], null, { knick: -1 }); Z.arm.L = 'vor'; Z.hakenWinkel = 0;
    fig.greife('R', [-150, 900], -0.5); Z.arm.R = 'hinter'; Z.hand.R = 'faust';
  },
  getroffen(fig, Z, K) {                                                    // vom Schlag erwischt: Oberkörper kippt, Arme fliegen auseinander, Sand fällt aus Brust und Arm
    K.becken.position.set(-26, 900, 0); K.becken.rotation.z = -0.05; K.bauch.rotation.z = 0.08; K.brust.rotation.z = 0.2; K.hals.rotation.z = 0.06; K.kopf.rotation.z = 0.1;
    fig.stelle('R', [-100, B]).stelle('L', [96, B]);
    fig.greife('L', [330, 1190], 0.9, { knick: 1 }); Z.arm.L = 'vor'; Z.hakenWinkel = 0.4;
    fig.greife('R', [-300, 1110], null, { knick: -1 }); Z.arm.R = 'vor'; Z.hand.R = 'offen'; Z.sand = 0.7;
  },
  lachen(fig, Z, K) {                                                       // Kopf zurück, Brust raus, Haken in der Hüfte, rechte Hand an der Brust
    K.becken.position.set(0, 904, 0); K.brust.rotation.z = -0.05; K.bauch.rotation.z = -0.02; K.hals.rotation.z = -0.04; K.kopf.rotation.z = 0.12;
    fig.stelle('R', [-84, B]).stelle('L', [84, B]);
    fig.greife('L', [176, 1000], null, { knick: 1 }); Z.arm.L = 'vor'; Z.hakenWinkel = 0.15;
    fig.greife('R', [-110, 1190], null, { knick: -1 }); Z.arm.R = 'vor'; Z.hand.R = 'offen';
  },
};
