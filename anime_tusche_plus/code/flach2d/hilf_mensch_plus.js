// hilf_mensch_plus.js – gemeinsamer Menschen-Baukasten für Gruppen-/Massenfiguren im „Stil 3 Tusche Plus“ (24.12.2026, Gruppe „wesen“).
// Basis: Skelett, Hand, Auge, Mund und Kopf von figur_shanks_plus.js (dort nichts geändert), hier parametrisiert, damit Marine, Fischpiraten,
// Amazonen und Wano-Volk mit EIGENEM Körperbau (Höhe, Schulterbreite, Taille), eigenen Gesichtszügen je `nr`, eigener Kleidung und eigenen Posen entstehen.
// Schnittstelle wie Ruffy: erstelle…(stil, {x, y, massstab, nr}) → { wurzel, knochen, zustand, drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere }.
// Pixel-Maßstab wie Ruffy: Ruffy 1,74 m = 1479 px (850 px je Meter). Die Figur wird über wurzel.scale = massstab × sk auf ihre echte Höhe gebracht
// (Figur-Koordinaten bleiben die des Shanks-Skeletts: Knöchel 84, Schulter 1322, Kopfscheitel ≈ 1660).
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
export { rohr, kurve, TINTE, locke, ellipse, THREE };
export const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);
export const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

/** Farbsatz aus einem Grundton: h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz */
export const satz = (h, o = {}) => {
  const c = () => new THREE.Color(h), M = (x, t) => c().lerp(new THREE.Color(x), t).getHex();
  return { h, s: o.s ?? c().multiplyScalar(0.5).lerp(new THREE.Color(0x2c2650), 0.08).getHex(), r: o.r ?? c().multiplyScalar(0.8).getHex(),
    l: o.l ?? c().multiplyScalar(0.2).getHex(), g: o.g ?? M(0xffffff, 0.5) };
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 };
export const B = 84;                                                    // Knöchelhöhe über dem Boden

// ---------- Strichschrift (für Kappe MARINE, Steckbrief WANTED …): Glyphen in 0..1 × 0..1 ----------
const GL = {
  C: [[[1, 0.8], [0.6, 1], [0.15, 0.85], [0, 0.5], [0.15, 0.15], [0.6, 0], [1, 0.2]]], G: [[[1, 0.8], [0.6, 1], [0.15, 0.85], [0, 0.5], [0.15, 0.15], [0.6, 0], [1, 0.2], [1, 0.5], [0.55, 0.5]]], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]], V: [[[0, 1], [0.5, 0], [1, 1]]], X: [[[0, 0], [1, 1]], [[0, 1], [1, 0]]], J: [[[0.2, 1], [0.9, 1]], [[0.7, 1], [0.7, 0.2], [0.4, 0], [0.05, 0.2]]], Q: [[[0.5, 0], [0, 0.2], [0, 0.8], [0.5, 1], [1, 0.8], [1, 0.2], [0.5, 0]], [[0.6, 0.3], [1, 0]]],
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.4], [0.8, 0.4]]], B: [[[0, 0], [0, 1], [0.8, 1], [0.9, 0.75], [0.8, 0.52], [0, 0.52]], [[0.8, 0.52], [1, 0.28], [0.85, 0], [0, 0]]],
  D: [[[0, 0], [0, 1], [0.7, 1], [1, 0.7], [1, 0.3], [0.7, 0], [0, 0]]], E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.5], [0.75, 0.5]]],
  F: [[[1, 1], [0, 1], [0, 0]], [[0, 0.5], [0.75, 0.5]]], I: [[[0.5, 0], [0.5, 1]], [[0.15, 1], [0.85, 1]], [[0.15, 0], [0.85, 0]]],
  K: [[[0, 0], [0, 1]], [[1, 1], [0, 0.45]], [[0.3, 0.62], [1, 0]]], L: [[[0, 1], [0, 0], [0.9, 0]]], M: [[[0, 0], [0, 1], [0.5, 0.4], [1, 1], [1, 0]]],
  N: [[[0, 0], [0, 1], [1, 0], [1, 1]]], O: [[[0.5, 0], [0, 0.2], [0, 0.8], [0.5, 1], [1, 0.8], [1, 0.2], [0.5, 0]]], P: [[[0, 0], [0, 1], [0.85, 1], [1, 0.75], [0.85, 0.5], [0, 0.5]]],
  R: [[[0, 0], [0, 1], [0.85, 1], [1, 0.75], [0.85, 0.5], [0, 0.5]], [[0.4, 0.5], [1, 0]]], S: [[[1, 0.9], [0.5, 1], [0, 0.8], [0.2, 0.55], [0.8, 0.45], [1, 0.2], [0.5, 0], [0, 0.1]]],
  T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]], U: [[[0, 1], [0, 0.2], [0.5, 0], [1, 0.2], [1, 1]]], W: [[[0, 1], [0.25, 0], [0.5, 0.6], [0.75, 0], [1, 1]]],
  Y: [[[0, 1], [0.5, 0.5], [1, 1]], [[0.5, 0.5], [0.5, 0]]], Z: [[[0, 1], [1, 1], [0, 0], [1, 0]]], '.': [[[0.45, 0], [0.55, 0.12]]], ' ': [], '-': [[[0.1, 0.5], [0.9, 0.5]]],
  0: [[[0.5, 0], [0, 0.2], [0, 0.8], [0.5, 1], [1, 0.8], [1, 0.2], [0.5, 0]]], 1: [[[0.2, 0.75], [0.55, 1], [0.55, 0]]], 2: [[[0, 0.8], [0.5, 1], [1, 0.8], [0, 0], [1, 0]]],
  3: [[[0, 0.9], [1, 1], [0.4, 0.55], [1, 0.4], [0.9, 0.1], [0, 0]]], 4: [[[0.7, 0], [0.7, 1], [0, 0.3], [1, 0.3]]], 5: [[[1, 1], [0.1, 1], [0, 0.55], [0.8, 0.6], [1, 0.3], [0.8, 0], [0, 0.05]]],
};
/** Schrift als Tuschelinien. M([u, v]) bildet (u, v) im Rahmen [0..1]² auf die Welt ab; Text mittig in [0, 1] horizontal. T = Zeichner. */
export function schrift(T, text, M, { w = 3, farbe = TINTE, ref = 0, abstand = 0.28, breite = 0.7 } = {}) {
  const s = String(text).toUpperCase(), n = s.length, cw = 1 / (n * (1 + abstand) - abstand);
  [...s].forEach((ch, i) => { const x0 = i * cw * (1 + abstand); for (const l of GL[ch] ?? []) T.linie(l.map(([u, v]) => M([x0 + u * cw * breite, v])), w, farbe, { ref, a: 1, e: 1, n: 2 }); });
}

// ---------- Hände (wie Shanks) ----------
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
const FR = [9.4, 9.8, 9.3, 8.1];

const MUND = {
  laecheln: { o: [[-43, 58, 1], [-22, 50], [0, 48], [22, 50], [43, 58, 1]], u: [[33, 40], [17, 32], [0, 30], [-17, 32], [-33, 40]], zahn: 'ganz', falten: 1 },
  lachen: { o: [[-48, 60, 1], [-26, 54], [0, 52], [26, 54], [48, 60, 1]], u: [[42, 30], [24, 4], [0, -2], [-24, 4], [-42, 30]], zahn: 'oben', kiefer: 12, falten: 1 },
  zu: { linie: [[-27, 44], [-9, 41], [10, 41], [27, 45]] }, ernst: { linie: [[-25, 41], [0, 43], [25, 40]] },
  wut: { o: [[-38, 44, 1], [-19, 53], [0, 55], [19, 53], [38, 44, 1]], u: [[41, 25, 1], [19, 20], [0, 19], [-19, 20], [-41, 25, 1]], zahn: 'ganz' },
  hohn: { o: [[-40, 50, 1], [-20, 54], [0, 54], [22, 58], [44, 66, 1]], u: [[36, 40], [16, 30], [-4, 28], [-24, 32], [-38, 42]], zahn: 'ganz', falten: 1 },
  traurig: { linie: [[-25, 37], [-9, 43], [9, 43], [25, 37]] },
  schreck: { o: [[-19, 46], [0, 55], [19, 46]], u: [[22, 24], [0, 9], [-22, 24]], kiefer: 8 },
  klein: { o: [[-21, 46, 1], [0, 47], [21, 46, 1]], u: [[14, 35], [0, 31], [-14, 35]] },
};
export const GES = {
  standard: { mund: 'laecheln', auge: 'normal', offen: 0.74, zorn: 0, hoch: 0.1 }, neutral: { mund: 'zu', auge: 'normal', offen: 0.74, zorn: 0, hoch: 0 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.72, zorn: 0.7, hoch: -0.3 }, wut: { mund: 'wut', auge: 'normal', offen: 0.8, zorn: 1.2, hoch: -0.45 },
  traurig: { mund: 'traurig', auge: 'normal', offen: 0.62, zorn: -1, hoch: 0.25 }, schreck: { mund: 'schreck', auge: 'normal', offen: 1.35, zorn: -0.4, hoch: 1 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 0.74, zorn: 0, hoch: 0.6 }, hohn: { mund: 'hohn', auge: 'normal', offen: 0.6, zorn: 0.8, hoch: -0.2 },
};

// Oberteil-Ränder (rechte Körperhälfte, Figur-Koordinaten): außen von der Halsbasis über die Schulter zur Hüfte
const HALB = [[38, 1410, 1], [92, 1394], [150, 1366], [190, 1326], [190, 1256], [176, 1180], [156, 1090], [134, 1010], [128, 960], [128, 926, 1]];
const BUND = [[-116, 960, 1], [0, 950], [116, 960, 1], [122, 908], [126, 870], [70, 828], [16, 800], [0, 796], [-16, 800], [-70, 828], [-126, 870], [-122, 908]];

/**
 * S = Spezifikation einer Figurenart:
 *  name, sk (Höhe/1,99 m), RB (Schulter-/Rumpfbreite, 1 = Shanks), taille (0..0.2), hg (Handgröße), maennlich, F (Farben: haut …), V(nr) → Gesichts-/Körperwerte,
 *  oberteil ('geschlossen'|'offen'|'trager'|'bauchfrei'|'nackt'), aermel ('lang'|'weit'|'kurz'|'ohne'), hose ('lang'|'hakama'|'knie'|'kurz'|'rock'|'keine'), schuh ('schuh'|'stiefel'|'sandale'|'barfuss'),
 *  C: Farbsätze (haut, top, hose, schuh, haar, …), haarStil, deko: { hinten, nachRumpf, kopfHinten, kopfZusatz, vorArmen, nachAllem }(c), posen.
 */
export function baueMensch(stil, o, S) {
  const { x = 540, y = 230, massstab = 1, nr = 0 } = o, V = S.V(nr), C = S.C(V), F = C.F, RB = (S.RB ?? 1) * (V.rb ?? 1), HG = (S.hg ?? 1.3) * (V.hg ?? 1);
  const wurzel = new THREE.Group(); wurzel.name = S.name; wurzel.position.set(x, y, 0); wurzel.scale.set(massstab * S.sk * (V.breit ?? 1), massstab * S.sk * (V.hoch ?? 1), 1);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => { const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0]; b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p; };
  kn('becken', null, [0, 905]); kn('bauch', 'becken', [0, 1005]); kn('brust', 'bauch', [0, 1140]); kn('hals', 'brust', [0, 1368]); kn('kopf', 'hals', [0, 1418]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', sx = 170 * RB;
    kn('oberarm_' + X, 'brust', [s * sx, 1322]); kn('unterarm_' + X, 'oberarm_' + X, [s * sx, 1072]); kn('hand_' + X, 'unterarm_' + X, [s * sx, 840]);
    kn('oberschenkel_' + X, 'becken', [s * 60 * (S.hb ?? 1), 884]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 60 * (S.hb ?? 1), 478]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 60 * (S.hb ?? 1), 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {
    lid: 1, augeOffen: 0.74, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.1, zorn: 0 }, mund: 'laecheln', auge: 'normal', schaum: 0, waffe: null, hutAb: 0,
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0, ...(S.zustand ?? {}),
  };
  let W = {};
  const fk = () => { W = {}; const lauf = (n, p, a) => { const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z; W[n] = { p: P, a: A }; for (const c of b.children) if (c.isBone) lauf(c.name, P, A); }; lauf('becken', [0, 0], 0); };
  const an = (n, p) => { const w = W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  const rumpf = (p) => {
    const t = Math.min(1, Math.max(0, (p[1] - 940) / 220)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const tl = S.taille ?? 0, bx = (v) => RB * (1 - tl * Math.exp(-(((v - 1010) / 130) ** 2)));
  const R = (l) => l.map(([u, v, e]) => rumpf([u * bx(v), v, e]));
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const entlang = (p, q, s, f = 1) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e]; };
  const wx = (t) => Z.wind * 40 * t * t, wy = (t) => Z.windY * 30 * t * t;
  let P, G, H, si; const KG = (S.kg ?? 1.04) * (V.kg ?? 1);
  const c = {                                                            // Zugriff für Deko-Funktionen
    T, C, F, Z, V, S, K, nr, kurve, ellipse, kapsel, rohr, locke, TINTE, dreh, entlang, sp, R, rumpf, an, wx, wy, satz, schrift, bx, KG, B,
    get W() { return W; }, get P() { return P; }, get G() { return G; }, get H() { return H; }, get si() { return si; },
  };

  // ---------- Bein und Fuß ----------
  const FS = 1.14;
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const fuss = kurve([[-20, 8], [19, 8], [27, -14], [50, -30], [78, -38], [92, -46], [94, -57], [80, -62], [20, -62], [-26, -62], [-33, -50], [-27, -22]].map(fp));
    const nackt = S.schuh === 'barfuss' || S.schuh === 'sandale';
    if (S.schuh === 'sandale') T.form([kurve([[-37, -56], [-20, -60], [30, -59], [96, -56], [101, -64], [94, -72, 1], [-32, -72, 1], [-39, -66]].map(fp))], C.schuh, { d: 6, schraff: false, kontur: 6 });
    const wd = V.bein ?? 1, bn = rohr([h, k, f.p], [[0, 66 * wd], [0.36, 47 * wd], [0.5, 41 * wd], [0.56, 39 * wd], [0.67, 47 * wd], [0.81, 33 * wd], [0.94, 23.5], [1, 25]], 28, 0.2), r = T.form([...bn.polys, fuss], C.haut, { d: 17 });
    if (nackt) {
      for (const [u, v, a, b] of [[84, -49, 13, 11], [70, -45, 8, 8], [59, -41, 7, 7], [49, -37, 6.5, 6.5]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 3, F.hautL, { ref: r });
      T.clip(r, ellipse(...fp([89, -47]).slice(0, 2), 7, 6), F.nagel);
    }
    if (S.schuh === 'sandale') for (const l of [[[60, -34], [44, -46], [18, -60]], [[62, -34], [34, -22], [2, -30], [-26, -52]]]) { T.linie(l.map(fp), 15, TINTE, { ref: r, a: 0.7, e: 0.8 }); T.linie(l.map(fp), 9, C.schuh.h, { ref: r, a: 0.7, e: 0.8 }); }
    const Q = entlang(k, f.p, s, 1.16);
    if (S.hose === 'keine' || S.hose === 'rock' || S.hose === 'kurz' || S.hose === 'knie') {
      T.linie([Q(0.03, -16), Q(0.07, -4), Q(0.05, 14)], 3.4, F.hautL, { ref: r }); T.linie([Q(0.2, 16), Q(0.36, 22), Q(0.52, 14)], 3, F.hautL, { ref: r });
      if (S.maennlich) T.linie([Q(0.2, -20), Q(0.5, -8), Q(0.85, -6)], 2.4, F.hautL, { ref: r });
    }
    if (S.schuh === 'schuh' || S.schuh === 'stiefel' || S.schuh === 'socke') {
      const sc = S.schuh === 'socke' ? C.socke : C.schuh;
      if (S.schuh === 'stiefel') {                                                   // Schaft bis unters Knie
        const a = [k[0] + (f.p[0] - k[0]) * 0.18, k[1] + (f.p[1] - k[1]) * 0.18];
        const sh = rohr([a, f.p], [[0, 46 * wd], [0.5, 36], [1, 30]], 16, 0.2), rs = T.form(sh.polys, sc, { d: 12 });
        T.linie([sh.an(0.08, 1), sh.an(0.08, -1)], 5, sc.g, { ref: rs }); T.linie([sh.an(0.45, -0.9), sh.an(0.5, 0.2)], 3, sc.g, { ref: rs, a: 0.3, e: 0.3 });
      }
      const sr = T.form([kurve([[-30, 14, 1], [22, 14, 1], [36, -8], [70, -24], [100, -36], [108, -54], [100, -72, 1], [-34, -72, 1], [-42, -48]].map(fp))], sc, { d: 8, kontur: 6.5 });
      if (S.schuh !== 'socke') { T.linie([[-30, -66], [50, -66], [104, -64]].map(fp), 5, TINTE, { ref: sr }); T.linie([[38, -14], [62, -30]].map(fp), 3, sc.g, { ref: sr }); }
    }
  }
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', hh = W['oberschenkel_' + X].p, kk = W['unterschenkel_' + X].p, ff = W['fuss_' + X].p, Q = entlang(hh, kk, s, 1.16), w = Z.wind * 6 * s;
    const hs = S.hose, ch = C.hose, wd = V.bein ?? 1;
    if (hs === 'lang' || hs === 'hakama') {
      const weit = hs === 'hakama' ? 1.55 : 1, an2 = [ff[0] + (kk[0] - ff[0]) * 0.06, ff[1] + (kk[1] - ff[1]) * 0.06 + 12];
      const bn = rohr([hh, kk, an2], [[0, 76 * wd * weit], [0.3, 66 * wd * weit], [0.5, 60 * wd * weit], [0.56, 56 * wd * weit], [0.75, 54 * wd * weit], [1, (hs === 'hakama' ? 78 : 47)]], 30, 0.2), r = T.form(bn.polys, ch, { d: 20 });
      for (const [l, b] of [[[bn.an(0.02, 0.5 * s), bn.an(0.14, 0.2 * s), bn.an(0.22, -0.1 * s)], 11], [[bn.an(0.4, 0.8), bn.an(0.46, 0.3), bn.an(0.5, 0)], 9], [[bn.an(0.56, -0.7), bn.an(0.62, -0.2), bn.an(0.7, 0.2)], 9], [[bn.an(0.76, 0.8), bn.an(0.84, 0.3), bn.an(0.9, 0)], 8], [[bn.an(0.3, -0.9), bn.an(0.36, -0.4)], 8]]) T.falte(r, l, b * 1.4, ch);
      T.linie([bn.an(0.02, s * 1), bn.an(0.45, s * 1), bn.an(0.95, s * 1)], 2.2, ch.l, { ref: r, a: 0.8, e: 0.8 });
      if (hs === 'hakama') for (const t of [0.22, 0.4, 0.62]) T.linie([bn.an(t, -1), bn.an(t + 0.02, 0.1), bn.an(t, 1)], 2.2, ch.l, { ref: r, a: 0.2, e: 0.2 });          // Plissee
      else if (S.saum) T.linie([bn.an(0.93, -1), bn.an(0.93, 1)], 3, ch.l, { ref: r });
      return;
    }
    if (hs === 'keine' || hs === 'rock') return;
    const m = hs === 'kurz' ? 0.62 : 0.985;
    const r = T.form([kurve([Q(-0.14, 52, 1), Q(0.05, 63), Q(0.35, 65), Q(0.7 * m, 64 + w), Q(m, 66 + w, 1), Q(m + 0.02, 6), Q(m, -57 + w, 1), Q(0.6 * m, -54), Q(0.3, -51), Q(0.1, -48, 1), Q(-0.14, -40, 1)])], ch, { d: 20 });
    for (const [l, b] of [[[Q(0.16, -44), Q(0.24, -18), Q(0.26, 8)], 4], [[Q(0.46 * m, 60), Q(0.52 * m, 38), Q(0.51 * m, 16)], 3.6], [[Q(0.62 * m, -50), Q(0.7 * m, -28), Q(0.68 * m, 0)], 3.6]]) T.falte(r, l, b * 3, ch);
    T.linie([Q(m - 0.02, -56), Q(m - 0.01, 4), Q(m - 0.02, 64 + w)], 3, ch.l, { ref: r, a: 1, e: 1 });
  }
  const hosenBund = () => { if (S.hose === 'keine' || S.hose === 'rock') return; T.flaeche([kurve(R(BUND))], { farbe: C.hose.h }); };
  const R2 = (l) => l.map(([u, v, e]) => rumpf([u, v, e]));
  function rock() {                                                                                 // Rock: Taille bis über die Knie, hängt in Falten
    const w = wx(0.6), l = S.rockL ?? 560, r = T.form([kurve(R2([[-118, 972, 1], [0, 960], [118, 972, 1], [136 + w, l + 100], [150 + w, l, 1], [76 + w, l - 16], [0 + w, l - 6], [-76 + w, l - 16], [-150 + w, l, 1], [-136 + w, l + 100]]))], C.hose, { d: 18 });
    for (const [u, o2, b] of [[-84, 900, 12], [-30, 880, 11], [34, 890, 11], [90, 900, 12], [4, 700, 9]]) T.falte(r, R2([[u, o2], [u * 1.1 + w * 0.6, (o2 + l) / 2], [u * 1.18 + w, l + 8]]), b, C.hose);
    T.linie(R2([[-148 + w, l + 6], [0 + w, l - 4], [148 + w, l + 6]]), 3, C.hose.l, { ref: r, a: 0.8, e: 0.8 });
    if (S.rockSaum) S.rockSaum(c, r, l);
  }

  // ---------- Hand ----------
  function hand(X, arm) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], cb = Z.handBiegung[X];
    const Pp = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = Pp(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const Hh = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = Hh.f.map((f) => f.map(([a, b], j) => [a + cb * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(Hh.fl.map(Pp))], C.haut, { d: 14 });
    const teil = (pl) => T.form(pl, C.haut, { kontur: 4.6, d: 5.5, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(Pp), r = FR[i] * g * (V.finger ?? 1), [bx0, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (faust) T.linie([[bx0 - 6, by + 5], [bx0, by + 9], [bx0 + 6, by + 5]].map(Pp), 2.6, F.hautL, { ref: fr });
      else { for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(Pp), 2.2, F.hautL, { ref: fr }); T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.nagel); }
      T.clip(ref, el([bx0, by - 4], 10.5, 8), F.haut);
      if (!faust) T.linie([[bx0 - 5, by - 2], [bx0, by + 1], [bx0 + 5, by - 2]].map(Pp), 2.4, F.hautL);
      if (!faust && i) T.linie([[bx0 * 0.55, 22], [bx0 * 0.85, 40]].map(Pp), 2, F.hautL);
    }
    const d = Hh.d.map(Pp), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([Hh.d[0][0] - 5, Hh.d[0][1] + 1], 13), F.haut);
    T.linie([[Hh.d[1][0] - 7, Hh.d[1][1] - 2], [Hh.d[1][0], Hh.d[1][1] + 1], [Hh.d[1][0] + 7, Hh.d[1][1] - 2]].map(Pp), 2.2, F.hautL, { ref: dr });
  }
  // ---------- Arm ----------
  const AERMEL = { lang: [[0, 48], [0.12, 50], [0.3, 45], [0.5, 40], [0.57, 40], [0.72, 42], [0.9, 38], [1, 38]], weit: [[0, 50], [0.35, 52], [0.6, 58], [0.85, 70], [1, 80]],
    nackt: [[0, 38], [0.15, 40], [0.5, 33], [0.57, 32], [0.75, 28], [1, 24]] };
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s), ae = S.aermel;
    const hs = [e[0] + (h[0] - e[0]) * 0.86, e[1] + (h[1] - e[1]) * 0.86], wd = V.arm ?? 1;
    const skin = ae === 'lang' || ae === 'weit' ? [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 24, 23)] : rohr([a, e, hs], AERMEL.nackt.map(([t, r]) => [t, r * wd]), 26, 0.3).polys;
    hand(X, skin);
    if (ae === 'ohne' || ae === 'nackt' || !ae) { if (S.maennlich) { const b = rohr([a, e, hs], AERMEL.nackt, 4, 0.3); T.linie([b.an(0.2, -0.3 * s), b.an(0.3, 0.3 * s), b.an(0.4, 0.1 * s)], 3, F.hautL, { ref: 0 }); } return; }
    const pts = ae === 'kurz' ? [a, [a[0] + (e[0] - a[0]) * 0.78, a[1] + (e[1] - a[1]) * 0.78]] : [a, e, hs];
    const wdt = ae === 'kurz' ? [[0, 50], [0.5, 46], [1, 43]] : AERMEL[ae];
    const b = rohr(pts, wdt, 28, 0.3), r = T.form(b.polys, C.top, { d: 17 });
    const q = (v) => v * s;
    for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 13], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 12], [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 11],
      [[b.an(0.36, q(-0.9)), b.an(0.4, q(-0.4))], 9], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 10]]) T.falte(r, l, w, C.top);
    if (ae === 'lang' && S.buendchen !== false) {
      const bd = T.form([kurve([U(0.8, -41, 1), U(0.8, 41, 1), U(0.875, 38, 1), U(0.875, -38, 1)])], S.buendC ? C[S.buendC] : C.top, { d: 9, kontur: 5.5, schraff: false });
      T.linie([U(0.815, -36), U(0.82, 0), U(0.815, 36)], 2.4, C.top.l, { ref: bd, a: 0.8, e: 0.8 });
    }
    if (ae === 'kurz') T.linie([b.an(0.97, -1), b.an(0.97, 1)], 3, C.top.l, { ref: r });
    if (S.aermelZusatz) S.aermelZusatz(c, X, b, r);
  }
  function achsel(s) {
    if (S.aermel === 'ohne' || S.oberteil === 'nackt' || S.oberteil === 'trager') return;
    const r = T.flaeche([kurve(R([[s * 104, 1366], [s * 150, 1356], [s * 156, 1262], [s * 136, 1236], [s * 108, 1262]]))], { farbe: C.top.h, kontur: 0 });
    T.falte(r, R([[s * 150, 1280], [s * 132, 1262], [s * 118, 1236]]), 9, C.top);
  }

  // ---------- Rumpf ----------
  function koerper() {
    const hb = HALB.map(([u, v, e]) => [u * 0.9, v, e]), hals = [[43, 1442], [45, 1404], [74, 1386], [112, 1374]];
    const h = [...hals, ...hb.slice(2, 4), ...hb.slice(4)];
    const poly = [...h, ...sp(h, -1).reverse()];
    const r = T.form([kurve(R(poly))], C.haut, { d: 20 }), k = W.kopf;
    const ks = kurve([[-80, 60], [-66, 6], [-38, -30], [0, -44], [42, -36], [78, 0], [88, 60]]).map(([u, v]) => { const q = dreh([u * 1.04, v * 1.04], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);
    T.clip(r, ab(0), F.hautS); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), F.hautS);
    const l = (p, w, f = F.hautL) => T.linie(R(p), w, f, { ref: r });
    for (const s of [-1, 1]) {
      l(sp([[14, 1364], [44, 1359], [84, 1370]], s), 4); l(sp([[28, 1426], [20, 1396], [11, 1370]], s), 3);
      if (S.maennlich) { l(sp([[8, 1262], [34, 1246], [62, 1252]], s), 4.2); l(sp([[16, 1060], [40, 1040], [66, 1050]], s), 3); }
      else if (S.oberteil === 'bauchfrei' || S.oberteil === 'nackt') l(sp([[14, 1180], [40, 1158], [64, 1168]], s), 3);
    }
    l([[0, 1354], [1, 1290], [0, 1196]], 3.4); if (S.maennlich) { l([[0, 1100], [0, 1010]], 3); l([[-30, 1330], [-18, 1336], [-6, 1332]], 6, F.hautH); }
    if (S.bauchnabel !== false) { const p = rumpf([0, 986]); T.linie([[p[0] - 5, p[1] + 4], [p[0], p[1] - 4], [p[0] + 5, p[1] + 4]], 2.8, F.hautL, { ref: r }); }
    S.deko?.haut?.(c, r);
  }
  const TOPS = {
    geschlossen: (s) => [[s * 38, 1410, 1], [s * 92, 1394], [s * 150, 1366], [s * 190, 1326], [s * 190, 1256], [s * 176, 1180], [s * 156, 1090], [s * 134, 1010], [s * 128, 960], [s * 128, S.topEnde ?? 900, 1], [-s * 3, S.topEnde ?? 900, 1], [-s * 3, 1300], [s * 10, 1372], [s * 30, 1394]],
    offen: (s) => [[s * 38, 1410, 1], [s * 92, 1394], [s * 150, 1366], [s * 190, 1326], [s * 190, 1256], [s * 176, 1180], [s * 156, 1090], [s * 134, 1010], [s * 128, 960], [s * 128, 926, 1], [-s * 7, 926, 1], [-s * 7, 1128], [s * 5, 1148, 1], [s * 31, 1250], [s * 47, 1340], [s * 41, 1392]],
    trager: (s) => [[s * 38, 1404, 1], [s * 80, 1400], [s * 96, 1336], [s * 128, 1290], [s * 146, 1240], [s * 138, 1160], [s * 128, 1060], [s * 122, 980], [s * 124, S.topEnde ?? 930, 1], [-s * 3, S.topEnde ?? 930, 1], [-s * 3, 1300], [s * 12, 1346], [s * 26, 1380]],
    bauchfrei: (s) => [[s * 36, 1404, 1], [s * 84, 1398], [s * 138, 1360], [s * 170, 1318], [s * 168, 1256], [s * 148, 1176], [s * 128, 1146, 1], [-s * 3, 1138, 1], [-s * 3, 1290], [s * 10, 1344], [s * 24, 1384]],
  };
  function oberteil(s) {
    if (S.oberteil === 'nackt') return;
    const t = TOPS[S.oberteil] ?? TOPS.geschlossen, r = T.form([kurve(R(t(s)))], C.top, { d: 17 });
    const fa = (q, w) => T.falte(r, R(q), w, C.top);
    if (S.oberteil !== 'bauchfrei') { fa([[s * 172, 1240], [s * 140, 1212], [s * 120, 1172]], 13); fa([[s * 152, 1104], [s * 120, 1074], [s * 100, 1034]], 12); fa([[s * 132, 1004], [s * 100, 990], [s * 70, 996]], 11); fa([[s * 40, 1010], [s * 46, 1040], [s * 40, 1076]], 8); }
    else { fa([[s * 140, 1250], [s * 116, 1220], [s * 100, 1180]], 10); T.linie(R([[s * 6, 1150], [s * 80, 1160], [s * 130, 1156]]), 3.4, C.top.l, { ref: r, a: 0.8, e: 0.8 }); }
    if (S.oberteil === 'geschlossen' || S.oberteil === 'trager') T.linie(R([[-s * 3, 1380], [-s * 3, 1100], [-s * 3, 930]]), 2.4, C.top.l, { ref: r, a: 0.9, e: 0.9 });
    S.deko?.oberteil?.(c, s, r);
  }

  // ---------- Kopf ----------
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  const hs = () => V.haarStil ?? S.haarStil ?? 'kurz';
  function kopfHinten() {
    S.deko?.kopfHinten?.(c);
    const st = hs(), h = ([u, v]) => H([u - si * 30, v]);
    if (st === 'glatze' || st === 'flosse') return;
    if (st === 'lang') {
      const L = V.laenge ?? -250, w = Z.wind * 24;
      const r = T.form([kurve([[-86, 200, 1], [-104, 120], [-116, 20], [-112 - w, L * 0.5], [-100 - w, L, 1], [-40 - w, L - 20], [0, L - 26], [40 + w, L - 20], [100 + w, L, 1], [112 + w, L * 0.5], [116, 20], [104, 120], [86, 200, 1], [0, 250]].map(h))], C.haar, { kontur: 6, d: 10, schraff: false });
      for (const u of [-84, -56, -28, 0, 28, 56, 84]) T.linie([[u, 150], [u * 1.25, L * 0.3], [u * 1.2 + w, L + 10]].map(h), 2.8, F.haarL, { ref: r, a: 0.4, e: 0.2 });
      T.linie([[-100, 60], [-108 - w * 0.5, L * 0.3]].map(h), 4.4, F.haarG, { ref: r });
      return;
    }
    if (st === 'knoten') {
      const r = T.form([kurve([[-82, 150, 1], [-94, 96], [-86, 40], [-60, 22], [60, 22], [86, 40], [94, 96], [82, 150, 1], [0, 200]].map(h))], C.haar, { kontur: 6, d: 8, schraff: false });
      T.linie([[-70, 60], [0, 34], [70, 60]].map(h), 3, F.haarL, { ref: r }); return;
    }
    const l = [[[-56, 172], [-116, 108], 46, 0.14], [[-62, 134], [-114, 56], 44, 0.12], [[-60, 102], [-100, 6], 40, 0.1], [[56, 172], [118, 112], 46, -0.14], [[62, 134], [112, 60], 44, -0.12], [[60, 102], [104, 10], 40, -0.1]];
    const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 124, 88, 96).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    for (const [a, b] of [[[-84, 134], [-106, 108]], [[-86, 104], [-100, 60]], [[86, 136], [104, 112]]]) T.linie([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2 + 3], b].map(h), 3.6, F.haarL, { ref: r });
  }
  function kopfVorn() {
    const kb = V.kb ?? 1, jf = V.kiefer ?? 1;
    if (!V.ohrenWeg) for (const s of [-1, 1]) {
      const oo = (q) => q.map(([u, v]) => P([s * u * kb - si * 24, v]));
      const r = T.form([kurve(oo([[72, 132], [87, 142], [98, 132], [96, 108], [85, 90], [74, 92]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(oo([[79, 130], [90, 130], [89, 110], [81, 102]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    const um = [[0, -8 - kf], [20 * jf, -6 - kf * 0.95], [44 * jf, 8 - kf * 0.7], [64 * jf, 34 - kf * 0.3], [76, 70], [83, 112], [84, 150], [78, 196], [48, 226], [0, 233 + (V.stirn ?? 0)]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u * kb + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, oo = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...oo });
    const st = hs();
    if (st !== 'glatze' && st !== 'flosse' && st !== 'knoten') T.clip(r, kurve([[-100, 160, 1], [-56, 178], [0, 172], [56, 180], [100, 166, 1], [100, 250, 1], [-100, 250, 1]].map(H)), F.hautS);
    l([[-74, 96], [-66, 60], [-52, 34]], 5, F.hautS, { a: 0.2, e: 0.2 });
    for (const s of [-1, 1]) auge(s, l);
    // Nase (je Person eigene Größe/Form)
    const ns = V.nase ?? 1, nl = V.nasenForm ?? 0;
    if (!V.keineNase) { T.linie([[-2, 112], [-7 * ns, 96], [-9 * ns, 82 - nl * 4], [-3, 75 - 2 * ns], [7 * ns, 77]].map((p) => G(p, 8)), 4.6, TINTE, { ref: r, a: 0.1, e: 0.3 }); T.linie([[12, 80], [16 * ns, 85], [14, 90]].map((p) => G(p, 8)), 3, F.hautL, { ref: r }); }
    else { l([[-9, 84], [-4, 78]], 3, F.hautL); l([[9, 84], [4, 78]], 3, F.hautL); }
    merkmale(l, r, kf);
    mundZeichnen(l);
    S.deko?.gesicht?.(c, r, l);
    haarVorn(r);
    S.deko?.kopfZusatz?.(c);
  }
  function merkmale(l, r, kf) {
    for (const m of V.merk ?? []) {
      const st = (u, v, s) => { const yy = v - kf * Math.max(0, 1 - v / 50); l([[u, yy + 3.6], [u + s * 1.6, yy - 3.6]], 2.4, F.stoppel ?? F.haarL, { a: 0.6, e: 0.6 }); };
      if (m === 'stoppel') for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) { st(s * (30 + i * 6.2), 4 + i * 6.6 + (i % 2) * 3, s); st(s * (24 + i * 6), 12 + i * 6.4 - (i % 2) * 3, s); } for (let j = 0; j < 4; j++) st(s * (9 + j * 8.5), 65 + (j % 2) * 3.4, s); for (let k = -3; k <= 3; k++) st(k * 6.5, 2 + (Math.abs(k) % 2) * 5, k < 0 ? -1 : 1); }
      else if (m === 'schnurr') { l([[-3, 66], [-24, 70], [-46, 62], [-52, 50]], 7.5, F.bart ?? F.haarL, { a: 0.2, e: 0.9 }); l([[3, 66], [24, 70], [46, 62], [52, 50]], 7.5, F.bart ?? F.haarL, { a: 0.2, e: 0.9 }); }
      else if (m === 'kinnbart') T.flaeche([kurve([[-20, 26, 1], [-26, 6], [-12, -12], [0, -20], [12, -12], [26, 6], [20, 26, 1], [0, 30]].map((p) => G(p, 6)))], { farbe: F.bart ?? F.haarL, kontur: 3.6 });
      else if (m === 'vollbart') { T.flaeche([kurve([[-82, 80, 1], [-74, 30], [-48, -4], [0, -22], [48, -4], [74, 30], [82, 80, 1], [60, 60], [40, 34], [0, 26], [-40, 34], [-60, 60]].map((p) => G(p, 4)))], { farbe: F.bart ?? F.haarL, kontur: 4 }); }
      else if (m === 'narbeWange') { l([[48, 100], [60, 84], [70, 62]], 4, F.narbe ?? 0x9c3a30, { a: 0.5, e: 0.5 }); for (const t of [0, 0.5, 1]) l([[50 + t * 18, 96 - t * 30], [60 + t * 18, 88 - t * 30]], 2.2, F.narbe ?? 0x9c3a30); }
      else if (m === 'narbeBraue') l([[-40, 160], [-34, 134], [-30, 106]], 4.6, F.narbe ?? 0x9c3a30, { a: 0.4, e: 0.4 });
      else if (m === 'sommer') for (const [u, v] of [[-52, 88], [-42, 80], [-58, 76], [-36, 92], [52, 86], [42, 78], [58, 74], [36, 90], [-6, 96], [8, 94]]) l([[u, v], [u + 1.5, v + 1.2]], 3.4, F.hautL, { a: 1, e: 1 });
      else if (m === 'falten') { for (const [a, b] of [[148, 0], [158, 0]]) l([[-34, a], [0, a + 5], [34, a]], 2.6, F.hautL, { a: 0.5, e: 0.5 }); l([[-62, 96], [-70, 88], [-72, 78]], 2.6, F.hautL); l([[62, 96], [70, 88], [72, 78]], 2.6, F.hautL); l([[-22, 66], [-32, 56], [-34, 40]], 2.6, F.hautL, { a: 0.2, e: 0.5 }); l([[22, 66], [32, 56], [34, 40]], 2.6, F.hautL, { a: 0.2, e: 0.5 }); }
      else if (m === 'muttermal') T.clip(r, ellipse(...G([-32, 64]).slice(0, 2), 3.4, 3.4), F.hautL);
      else if (m === 'augenringe') for (const s of [-1, 1]) l([[s * 52, 96], [s * 36, 90], [s * 20, 94]], 4, F.hautS, { a: 0.3, e: 0.3 });
      else if (m === 'brille') for (const s of [-1, 1]) { const q = [-26, -14, 0, 14, 26].map((u, i) => [36 * s + u, 118 + [-8, 12, 16, 12, -8][i] * 1.1]); l([...q, q[0]], 4, TINTE); l([[s * 10, 118], [s * 0, 120]], 3.4, TINTE); }
    }
  }
  function haarVorn(r) {
    const st = hs();
    if (st === 'glatze' || st === 'flosse') { S.deko?.flosse?.(c); return; }
    if (st === 'knoten') return haarKnoten();
    let v;
    if (st === 'kappe') v = [[[-84, 192], [-95, 70], 28, 0.08], [[84, 192], [97, 74], 28, -0.08]];
    else if (st === 'stachel') v = [[[-84, 192], [-110, 120], 36, 0.1], [[84, 192], [110, 124], 36, -0.1], [[-54, 204], [-82, 270], 30, 0.1], [[-20, 210], [-26, 290], 30, 0.1], [[16, 210], [30, 286], 30, -0.1], [[52, 204], [84, 266], 30, -0.12]];
    else if (st === 'lang') v = [[[-86, 200], [-104, 100], 34, 0.08], [[86, 200], [104, 100], 34, -0.08], [[-60, 214], [-96, 160], 40, -0.1], [[-24, 214], [-60, 168], 36, -0.14], [[20, 214], [60, 172], 36, 0.12], [[56, 212], [92, 166], 36, 0.1]];
    else v = [[[-84, 192], [-95, 70], 28, 0.08], [[84, 192], [97, 74], 28, -0.08], [[-54, 204], [-66, 140], 28, 0.1], [[-30, 208], [-37, 152], 26, 0.12], [[-4, 208], [6, 134], 26, 0.1], [[22, 208], [29, 154], 24, -0.1], [[50, 204], [59, 156], 24, -0.1]];
    const versatz = ([q, z], b) => H([q + si * (Math.abs(b[0]) < 60 ? 40 : 10), z]);
    const polys = v.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map((p) => versatz(p, b)));
    if (st !== 'kappe') polys.push(kurve([[-88, 166, 1], [-94, 200], [-76, 236], [-36, 254], [0, 258], [36, 254], [76, 236], [94, 200], [88, 166, 1], [70, 198], [30, 206], [0, 202], [-30, 206], [-70, 198]].map((p) => H([p[0] + si * 14, p[1], p[2]]))));
    if (st === 'stachel') for (const [b, t, wd, k] of [[[-62, 200], [-116, 232], 54, 0.16], [[-44, 222], [-80, 288], 52, 0.12], [[-8, 232], [-26, 300], 54, 0.1], [[30, 228], [54, 292], 50, -0.1], [[60, 204], [112, 244], 54, -0.16]]) polys.push(straehne(b, t, wd, k, 3).map((p) => H([p[0] + si * 14, p[1]])));
    const hr = T.form(polys, C.haar, { kontur: 3.6, d: 7, schraff: false });
    const hl = (q, b, f) => T.linie(q.map(([a, z]) => H([a + si * 14, z])), b, f, { ref: hr });
    if (st === 'lang') {                                                  // Seitenpartie: Haar fällt links und rechts über die Schulter nach vorn
      const L = (V.laenge ?? -250) * 0.62;
      for (const s of [-1, 1]) {
        const w = Z.wind * 14, lock = T.form([kurve([[s * 80, 190, 1], [s * 100, 120], [s * 112, 30], [s * (118 + w), L * 0.5], [s * (96 + w), L, 1], [s * (74 + w), L * 0.5 + 10], [s * 70, 20], [s * 66, 120], [s * 56, 200, 1]].map(H))], C.haar, { kontur: 5, d: 8, schraff: false });
        T.linie([[s * 92, 110], [s * 100, 10], [s * (92 + w), L * 0.9]].map(H), 3, F.haarL, { ref: lock, a: 0.3, e: 0.2 });
      }
    }
    for (const [a, b] of [[[-88, 162], [-93, 110]], [[88, 162], [94, 114]], [[-30, 186], [-34, 160]], [[24, 186], [27, 162]], [[-2, 190], [3, 150]]]) hl([a, b], 3.4, F.haarL);
    hl([[-70, 226], [-40, 242], [-8, 246]], 6, F.haarG); hl([[-82, 200], [-78, 214]], 5, F.haarG);
    for (const [a, b] of [[[-40, 240], [-36, 212]], [[-10, 248], [-8, 214]], [[20, 246], [22, 214]], [[48, 236], [52, 208]]]) hl([a, b], 3, F.haarL);
  }
  function haarKnoten() {                                                 // Samurai-Frisur: Seiten glatt, Knoten oben
    const hr = T.form([kurve([[-90, 150, 1], [-88, 196], [-62, 222], [-30, 214], [-44, 190], [-70, 170, 1]].map(H)), kurve([[90, 150, 1], [88, 196], [62, 222], [30, 214], [44, 190], [70, 170, 1]].map(H))], C.haar, { kontur: 4.6, d: 6, schraff: false });
    T.linie([[-84, 170], [-80, 200], [-60, 216]].map(H), 3, F.haarL, { ref: hr });
    const bn = T.form([kurve([[-18, 226, 1], [-30, 256], [-26, 300], [0, 312], [26, 300], [30, 256], [18, 226, 1]].map(H))], C.haar, { kontur: 5, d: 7, schraff: false });
    for (const u of [-14, 0, 14]) T.linie([[u, 232], [u * 1.2, 290], [u * 0.9, 304]].map(H), 2.4, F.haarL, { ref: bn, a: 0.3, e: 0.3 });
    T.linie([[-6, 304], [-4, 318], [10, 330]].map(H), 7, TINTE, { a: 0.6, e: 0.1 }); T.linie([[-6, 304], [-4, 318], [10, 330]].map(H), 3.4, C.haar.h, { a: 0.6, e: 0.1 });
    const bd = T.form([kurve([[-24, 236, 1], [-26, 248, 1], [26, 248, 1], [24, 236, 1]].map(H))], C.band ?? C.hose, { kontur: 4, d: 4, schraff: false }); void bd;
  }
  function auge(s, l) {
    const cx = s * 36 * (V.augenAbstand ?? 1), cy = 118, ek = 0.8 * (V.augenGr ?? 1), { hoch, zorn } = Z.braue, by = cy + 26 + hoch * 9, zn = zorn * 9, g = (q) => q.map((p) => G(p)), bd = V.brauDick ?? 8.5;
    if (!V.keineBraue) T.linie(g([[cx - s * 25, by - zn - 3 + (V.brauHoch ?? 0)], [cx - s * 5, by + 4 - zn * 0.3 + (V.brauHoch ?? 0)], [cx + s * 26, by - 2 + zn * 0.5 + (V.brauHoch ?? 0)]]), bd, F.braue ?? F.haarL, { a: 0.8, e: 0.15 });
    if (Z.auge === 'bogen') { T.linie(g([[cx - 24, cy - 4], [cx - 13, cy + 7], [cx, cy + 10], [cx + 13, cy + 7], [cx + 24, cy - 4]]), 6.5, TINTE, { a: 0.35, e: 0.35 }); T.linie(g([[cx + s * 26, cy + 4], [cx + s * 34, cy + 8]]), 2.6, F.hautL); return; }
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: V.iris ?? [0x1c1210, 0x4a2f22, 0x8a5e44], haut: C.haut, gr: ek });
    void l;
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.laecheln; const m = Z.mundAuf, strich = !!M.linie, falten = M.falten;
    if (falten && !V.keineFalten) for (const s of [-1, 1]) l([[s * 54, 68], [s * 61, 61], [s * 61, 50]], 4);
    l([[-10, 16 - m * 16], [1, 14 - m * 16], [11, 17 - m * 16]], 3, F.hautL);
    if (strich) { if (m < 0.06) { l(M.linie, 5); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1) * (V.mundBreit ?? 1), b - m * 20, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const oo = o.map(([a, b, e]) => [a * (V.mundBreit ?? 1), b, e]);
    const r = T.flaeche([kurve([...oo, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = oo[Math.floor(oo.length / 2)][1], b = Math.abs(oo[0][0]), cc = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (oo[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.6, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.8]) T.linie([G([t * b, oy + 16]), G([t * b * 0.94, uy - 5])], 2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      cc([[-26, uy - 14], [0, uy + 13 + m * 6], [26, uy - 14], [0, uy - 28]], F.zunge);
      if (M.zahn) cc([...oo.map(([x0, v]) => [x0, v + 14]), [b, oo[0][1] - 9], [b * 0.55, oy - 11], [0, oy - 14], [-b * 0.55, oy - 11], [-b, oo[0][1] - 9]], F.zahn);
      if (V.spitzZaehne) for (const t of [-0.7, -0.4, -0.1, 0.2, 0.5, 0.8]) cc([[t * b - 7, oy - 6], [t * b, oy - 24], [t * b + 7, oy - 6]], F.zahn);
    }
    if (Z.schaum > 0.02) for (const [u0, v0, rr] of [[-24, 0, 11], [-8, 8, 13], [10, 2, 10], [26, 10, 12], [-34, 14, 9], [0, -10, 9]]) T.flaeche([ellipse(...G([u0 * (0.6 + Z.schaum * 0.5), uy + v0 * Z.schaum - 2], 8).slice(0, 2), rr * Z.schaum, rr * Z.schaum)], { farbe: 0xfffaf0, kontur: 3, schatten: 0xd8d2c2, d: 4 });
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (oo) => ['R', 'L'].filter((X) => Z.arm[X] === oo);
    S.deko?.hinten?.(c);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }
    koerper();
    for (const s of [-1, 1]) oberteil(s);
    if (S.hose === 'rock') rock();
    S.deko?.nachRumpf?.(c);
    for (const X of lage('hinter')) { arm(X); achsel(X === 'L' ? 1 : -1); }
    kopfVorn();
    S.deko?.vorArmen?.(c);
    for (const X of lage('vor')) { arm(X); achsel(X === 'L' ? 1 : -1); }
    S.deko?.nachAllem?.(c);
    T.ende();
  }
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: S.name, gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE, nr, V, ctx: c,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(oo) { Z.lid = oo; return fig; }, mund(oo) { if (typeof oo === 'number') Z.mundAuf = oo; else Z.mund = oo; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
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
    pose(n) { null0(Z, K); (S.posen[n] ?? POSEN_BASIS[n])(fig, Z, K); return fig; },
  };
  return fig;
}
function null0(Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 905, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, waffe: null, schaum: 0, handBiegung: { L: 0, R: 0 } });
}
export const sanft = (K, X, g = 1.05) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-g, Math.min(g, r)); };

/** Gemeinsame Posen (Figuren dürfen eigene ergänzen oder überschreiben). Ziele in Figur-Koordinaten. */
export const POSEN_BASIS = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [96, B]).stelle('R', [-96, B]).greife('L', [212, 846], 0.06).greife('R', [-212, 846], -0.06); },
  jubeln(fig, Z, K) {                                                    // beide Fäuste hoch, Mund auf
    K.becken.position.set(0, 896, 0); K.brust.rotation.z = 0.04; K.kopf.rotation.z = -0.06;
    fig.stelle('L', [118, B]).stelle('R', [-118, B]); fig.greife('L', [330, 1720], null, { knick: -1 }); fig.greife('R', [-330, 1700], null, { knick: 1 }); Z.arm.L = 'vor'; Z.arm.R = 'vor'; Z.hand.L = 'faust'; Z.hand.R = 'faust';
  },
  rennen(fig, Z, K) {                                                    // Laufschritt nach rechts: Oberkörper vor, ein Fuß in der Luft
    K.becken.position.set(30, 880, 0); K.bauch.rotation.z = -0.06; K.brust.rotation.z = -0.08; K.kopf.rotation.z = 0.08;
    fig.stelle('L', [220, B + 20], -0.1).stelle('R', [-190, B + 190], 0.5, -1);
    fig.greife('L', [380, 1130]); fig.greife('R', [-330, 1010]); Z.arm.L = 'vor'; Z.hand.L = 'faust'; Z.hand.R = 'faust';   // Arme gegengleich, kreuzen den Rumpf nicht (24.12.)
  },
  umfallen(fig, Z, K) {                                                  // rückwärts umkippend, Arme hochgerissen
    K.becken.position.set(-110, 760, 0); K.becken.rotation.z = 0.7; K.bauch.rotation.z = 0.12; K.brust.rotation.z = 0.12; K.hals.rotation.z = 0.1; K.kopf.rotation.z = 0.2;
    fig.stelle('L', [60, B + 30], 0.3).stelle('R', [-150, B + 6], -0.1);
    fig.greife('L', [150, 1500], null, { knick: -1 }); fig.greife('R', [-420, 1580], null, { knick: 1 }); Z.arm.L = 'vor'; Z.arm.R = 'vor'; Z.hand.L = 'offen'; Z.hand.R = 'offen'; Z.lid = 0.7;
  },
};
