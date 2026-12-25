// figur_namix_plus.js – Nami, weitere Fassungen (Kopie von figur_nami_plus.js, dort nichts geändert; Gesicht und Kopf-Design bleiben gleich). Stil „Tusche Plus“ (24.12.2026).
// erstelleNamiX(stil, { x, y, massstab, fassung }) – fassung:
//   'arlong' – Arlong Park: ärmelloses blau gestreiftes Top, oranger Minirock, Tattoo (blaues Windrad + Orange) deutlich sichtbar am LINKEN Oberarm/Schulter (Bild rechts).
//   'nach2'  – nach dem Zeitsprung: lange orange Haare (bis zur Mitte des Rückens, zwei Strähnen vorn über den Schultern), blau-weiß gestreiftes Bikini-Oberteil, Jeans mit Gürtel, Tattoo.
//              (Wiki war nicht abrufbar, 402: Outfit nach Wissen – Farben bitte bei Bedarf prüfen.)
// Posen: stehen, huefte, zeigen, jubel, stechen (hält ein Messer an die eigene linke Schulter, zurückhaltend: keine Wunde), knien_weinen (kniet, Hände vor der Brust, weint),
//        hut_auf (trägt Ruffys Strohhut, weint, Hand am Hutrand), naehen (kniet, hält den Hut vor sich und näht ihn mit Nadel und Faden).
// Gesichter wie Nami plus „weinen“ (Mund offen, Tränen). Knien: nur die Oberschenkel sind sichtbar (Unterschenkel liegen hinter den Knien).
// FARBEN zusätzlich: Jeans 3d6fb0 (S 234a86) · Gürtel 5a3a22 · Hut f2cd5e (Band c9222b, wie Ruffy) · Messer Klinge dfe6ee, Griff 5a3a22 · Faden e8e8e0.
// figur_nami_plus.js – Nami (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_ruffy_plus.js (gleicher Zeichner,
// gleicher Pixel-Maßstab: Ruffy 1,74 m = 1479 → Nami 1,70 m = 1445 bis zum Scheitel). Eigenes Skelett: schmale Schultern, Taille, Hüfte, schlanke Glieder.
// Fassung East Blue, vor dem Zeitsprung (opwiki „Erscheinung“ + FIGUREN_REFERENZ.md): oranges kurzes Haar (kinnlang), längere Strähne vor dem
// LINKEN Ohr (Bild rechts), große braune Augen mit Wimpern, weißes kurzärmliges Shirt mit blauen Querstreifen, oranger Minirock mit je einem
// weißen Ring an den Seiten, braune Sandalen mit kleinem Absatz, goldener Armreif am LINKEN Handgelenk (Bild rechts).
// Tattoo am linken Oberarm: Parameter tattoo (Standard aus; an = blaues Windrad + Orange). Standard-Gesicht: freches Lächeln.
// FARBEN: Haut 0xf7d0ac · Haar 0xee7a22 · Auge (Iris) 0x9a5426 · Shirt 0xfbfbf6 · Streifen 0x2f6fc4 · Rock 0xf39a1f · Ringe 0xfdfdf8 ·
//         Sandalen 0x8a5230 · Armreif 0xf3c93c · Tattoo 0x2b5fae. Alle Töne mit Schatten/Rücklicht/Linie/Glanz in F und C.
// API wie Ruffy: pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere, drehe; fig.zustand stufenlos.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const F = {
  haut: 0xf7d0ac, hautS: 0xd69a72, hautL: 0x9a5636, hautH: 0xffe8d0, nagel: 0xfde0d0, wange: 0xe8907a,
  haar: 0xee7a22, haarS: 0xb5501a, haarL: 0x7a300c, haarH: 0xffb760, braue: 0x9c4514,
  shirt: 0xfbfbf6, shirtS: 0xb9c3d6, shirtL: 0x6c7a96, streif: 0x2f6fc4, streifS: 0x1e4788,
  rock: 0xf39a1f, rockS: 0xb86414, rockL: 0x7a3c0a, rockH: 0xffc35e, ring: 0xfdfdf8, ringS: 0xb9c0cc,
  sand: 0x8a5230, sandS: 0x55301a, gold: 0xf3c93c, goldS: 0xa8761c, tattoo: 0x2b5fae,
  iris: [0x4a2410, 0x9a5426, 0xd9955a], zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, traene: 0xbfe4fb,
  jeans: 0x3d6fb0, jeansS: 0x234a86, jeansL: 0x14305c, jeansH: 0x7aa6e0, leder: 0x5a3a22, lederS: 0x33200f, lederH: 0x9a6a3a, stahl: 0xdfe6ee, stahlL: 0x7b8798,
  hut: 0xf2cd5e, hutS: 0xc48d2e, hutU: 0x8f6220, hutL: 0xa8742a, hutH: 0xfbe9a6, band: 0xc9222b, bandS: 0x861420, faden: 0xe8e8e0,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xe8b48c, l: F.hautL, g: F.hautH }, haar: { h: F.haar, s: F.haarS, r: 0xd5661e, l: F.haarL, g: F.haarH },
  shirt: { h: F.shirt, s: F.shirtS, r: 0xdde3ee, l: F.shirtL, g: 0xffffff }, rock: { h: F.rock, s: F.rockS, r: 0xd9801a, l: F.rockL, g: F.rockH },
  ring: { h: F.ring, s: F.ringS, r: 0xdfe3ea, l: 0x70788a, g: 0xffffff }, sand: { h: F.sand, s: F.sandS, r: 0x734326, l: 0x331a0c, g: 0xb98052 },
  gold: { h: F.gold, s: F.goldS, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 },
  jeans: { h: F.jeans, s: F.jeansS, r: 0x2f5c9c, l: F.jeansL, g: F.jeansH }, leder: { h: F.leder, s: F.lederS, r: 0x47301a, l: 0x1c1007, g: F.lederH },
  hut: { h: F.hut, s: F.hutS, r: 0xdcae45, l: 0x6a4412, g: F.hutH }, band: { h: F.band, s: F.bandS, r: 0xa81b25, l: 0x560b12, g: 0xf0726a }, stahl: { h: F.stahl, s: 0x9aa6b8, r: 0xc4cedc, l: F.stahlL, g: 0xffffff },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 205, unterarm: 192, oberschenkel: 360, unterschenkel: 350 };   // Knochenlängen (auch für pruef_skelett)
const L0 = [-0.8, 0.6];                                               // Richtung zum Licht
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Handformen: Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x. f: 4 × [Ansatz, Gelenk 1, Gelenk 2, Spitze], Zeigefinger zuerst
const HAND = {
  locker: { fl: [[-17, -8], [-25, 22], [-26, 50], [-11, 62], [13, 62], [25, 46], [23, 14], [16, -8]],
    f: [[[18, 52], [21, 77], [17, 94], [10, 106]], [[6, 57], [7, 86], [3, 104], [-4, 116]], [[-6, 56], [-7, 82], [-11, 99], [-17, 110]], [[-18, 50], [-21, 70], [-24, 83], [-28, 92]]],
    d: [[18, 14], [35, 37], [35, 63]] },
  offen: { fl: [[-17, -8], [-27, 22], [-28, 50], [-11, 62], [13, 62], [27, 46], [24, 14], [16, -8]],
    f: [[[20, 52], [32, 82], [38, 101], [42, 116]], [[7, 58], [11, 92], [13, 112], [14, 128]], [[-7, 57], [-11, 88], [-14, 107], [-17, 122]], [[-20, 50], [-31, 73], [-37, 88], [-42, 100]]],
    d: [[18, 12], [45, 28], [62, 48]] },
  faust: { fl: [[-18, -8], [-29, 16], [-31, 40], [-24, 56], [0, 61], [23, 57], [30, 40], [27, 14], [17, -8]],
    f: [[[20, 44], [21, 58], [20, 64], [19, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-6, 47], [-7, 61], [-7, 67], [-7, 62]], [[-19, 42], [-21, 54], [-21, 60], [-20, 55]]],
    d: [[24, 12], [35, 30], [28, 50]], krumm: [1, 1, 1, 1] },
  zeigen: { fl: [[-18, -8], [-29, 16], [-31, 40], [-24, 56], [0, 61], [23, 57], [30, 40], [27, 14], [17, -8]],   // Zeigefinger gestreckt, Rest Faust, Daumen liegt quer
    f: [[[20, 48], [22, 80], [23, 102], [23, 119]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-6, 47], [-7, 61], [-7, 67], [-7, 62]], [[-19, 42], [-21, 54], [-21, 60], [-20, 55]]],
    d: [[24, 12], [33, 32], [14, 44]], krumm: [0, 1, 1, 1] },
};
const FR = [8.3, 8.7, 8.2, 7.1];

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links; linie = geschlossener Mund
const MUND = {
  frech: { linie: [[-25, 33], [-9, 28], [9, 29], [29, 41]], winkel: [[25, 37], [31, 42], [33, 48]] },   // ein Mundwinkel zieht hoch
  lachen: { o: [[-31, 44, 1], [-15, 40], [0, 39], [15, 40], [31, 44, 1]], u: [[27, 27], [15, 10], [0, 4], [-15, 10], [-27, 27]], zahn: 'oben', kiefer: 8 },
  zu: { linie: [[-18, 33], [0, 30], [18, 33]] },
  ernst: { linie: [[-17, 31], [0, 33], [17, 30]] },
  wut: { o: [[-27, 31, 1], [-13, 40], [0, 41], [13, 40], [27, 31, 1]], u: [[29, 15, 1], [13, 12], [0, 11], [-13, 12], [-29, 15, 1]], zahn: 'ganz' },
  traurig: { linie: [[-17, 27], [-6, 32], [6, 32], [17, 27]] },
  schreck: { o: [[-14, 40], [0, 46], [14, 40]], u: [[16, 23], [0, 10], [-16, 23]], kiefer: 6 },
  genervt: { linie: [[-21, 29], [-7, 32], [7, 29], [21, 33]] },
  weinen: { o: [[-22, 31, 1], [-8, 38], [8, 38], [22, 31, 1]], u: [[20, 21], [8, 10], [-8, 10], [-20, 21]], kiefer: 6 },
  klein: { o: [[-16, 36, 1], [0, 37], [16, 36, 1]], u: [[11, 27], [0, 24], [-11, 27]] },
};
const GES = {
  frech: { mund: 'frech', auge: 'offen', offen: 0.94, zorn: 0.3, hoch: 0.15, asym: 0.7, pupille: 1 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 1, zorn: 0, hoch: 0.7, asym: 0, pupille: 1 },
  neutral: { mund: 'zu', auge: 'offen', offen: 1, zorn: 0, hoch: 0, asym: 0, pupille: 1 },
  ernst: { mund: 'ernst', auge: 'offen', offen: 0.88, zorn: 0.75, hoch: -0.3, asym: 0, pupille: 1 },
  wut: { mund: 'wut', auge: 'offen', offen: 0.95, zorn: 1.25, hoch: -0.45, asym: 0, pupille: 0.85 },
  traurig: { mund: 'traurig', auge: 'offen', offen: 0.8, zorn: -1, hoch: 0.35, asym: 0, pupille: 1.05, traenen: 1 },
  schreck: { mund: 'schreck', auge: 'offen', offen: 1.28, zorn: -0.35, hoch: 1, asym: 0, pupille: 0.6 },
  weinen: { mund: 'weinen', auge: 'offen', offen: 0.66, zorn: -1, hoch: 0.45, asym: 0, pupille: 1.05, traenen: 1 },
  genervt: { mund: 'genervt', auge: 'offen', offen: 0.52, zorn: 0.5, hoch: -0.25, asym: -0.8, pupille: 0.95, blick: [-0.75, 0.1] },
};
const BEINW = [[0, 55], [0.18, 52], [0.38, 41], [0.5, 31.5], [0.56, 30.5], [0.66, 35], [0.8, 25], [0.94, 16.5], [1, 18]];
const ARMW = [[0, 27], [0.15, 27], [0.35, 23], [0.5, 20.5], [0.6, 22.5], [0.76, 19.5], [0.93, 14.5], [1, 15]];
const FUSS = [[-15, 8], [15, 8], [21, -14], [40, -30], [64, -40], [77, -48], [79, -58], [68, -63], [17, -61], [-21, -57], [-27, -47], [-22, -20]];
const SOHLE = [[-31, -53], [-17, -58], [26, -61], [82, -59], [86, -65], [81, -72, 1], [42, -72, 1], [24, -67], [4, -65], [-3, -72, 1], [-29, -72, 1], [-33, -63]];   // kleiner Absatz hinten
const SEITE = [[1140, 124], [1104, 120], [1068, 103], [1040, 101], [1000, 91], [942, 71], [900, 72], [846, 86]];   // halbe Shirtbreite je Höhe
const breite = (y) => { let i = 0; while (i < SEITE.length - 2 && y < SEITE[i + 1][0]) i++; const a = SEITE[i], b = SEITE[i + 1], t = Math.min(1, Math.max(0, (a[0] - y) / (a[0] - b[0]))); return a[1] + (b[1] - a[1]) * t; };

export function erstelleNamiX(stil, { x = 540, y = 230, massstab = 1, tattoo = true, fassung = 'arlong' } = {}) {
  const FAS = fassung, ARL = FAS === 'arlong', NACH = FAS === 'nach2', mix = (a, b, t) => a + (b - a) * t;
  const wurzel = new THREE.Group(); wurzel.name = 'namix'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  kn('becken', null, [0, 798]); kn('bauch', 'becken', [0, 886]); kn('brust', 'bauch', [0, 1000]); kn('hals', 'brust', [0, 1166]); kn('kopf', 'hals', [0, 1198]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 104, 1134]); kn('unterarm_' + X, 'oberarm_' + X, [s * 104, 1134 - MASSE.oberarm]); kn('hand_' + X, 'unterarm_' + X, [s * 104, 1134 - MASSE.oberarm - MASSE.unterarm]);
    kn('oberschenkel_' + X, 'becken', [s * 46, 780]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 46, 420]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 46, 70]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, mundAuf: 0, blick: [0, 0], blickG: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.15, zorn: 0.3, asym: 0.7 }, mund: 'frech', auge: 'offen', offen: 0.94,
    pupille: 1, traenen: 0, hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0, tattoo, hut: false, hutWinkel: 0, hutHoch: 0, knien: false, messer: { L: false, R: false }, hutHalten: false, nadel: false, fassung: FAS,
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
    const t = Math.min(1, Math.max(0, (p[1] - 828) / 186)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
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
  /** Streifen über eine Form: erst ganz im Schattenton, dann der beleuchtete Teil (endet vor der Schattenkante). ue = Überstand der Enden. */
  const streifen = (ref, pts, w, d, ue = 4) => {
    T.linie(pts, w, F.streifS, { ref, a: 1, e: 1 });
    const A = pts[0], B = pts[pts.length - 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l, c = ux * L0[0] + uy * L0[1], k = d * Math.abs(c) + ue;
    const q = pts.slice(); if (c > 0) q[0] = [A[0] + ux * k, A[1] + uy * k]; else q[q.length - 1] = [B[0] - ux * k, B[1] - uy * k];
    T.linie(q, w, F.streif, { ref, a: 1, e: 1 });
  };

  // ---------- Bein, Fuß, Sandale ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    if (Z.knien) {                                                                                      // kniend: nur Oberschenkel und Knie sichtbar, Unterschenkel liegen hinter den Knien
      const bn = rohr([h, k], [[0, 55], [0.35, 47], [0.75, 38], [1, 34]], 28, 0.2), r = T.form(bn.polys, C.haut, { d: 14 }), O = entlang(h, k, s);
      T.linie([O(0.9, -12), O(0.95, 0), O(0.9, 12)], 2.6, F.hautL, { ref: r }); T.linie([O(0.2, -s * 40), O(0.5, -s * 32), O(0.8, -s * 26)], 5, F.hautH, { ref: r }); return;
    }
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const so = T.form([kurve(SOHLE.map(fp))], C.sand, { d: 5, schraff: false, kontur: 5.5 });
    T.linie([[-28, -60], [-3, -61]].map(fp), 2.4, C.sand.g, { ref: so });
    const bn = rohr([h, k, f.p], BEINW, 28, 0.2), r = T.form([...bn.polys, kurve(FUSS.map(fp))], C.haut, { d: 14 });
    for (const [u, v, a, b] of [[70, -51, 10, 9], [59, -47, 6.5, 6.5], [50, -43, 5.8, 5.8], [42, -39, 5.2, 5.2]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 2.6, F.hautL, { ref: r });
    T.clip(r, ellipse(...fp([74, -50]).slice(0, 2), 5, 4.2), F.nagel);
    for (const l of [[[53, -33], [38, -46], [15, -60]], [[-21, -5], [0, -10], [21, -6]], [[13, -9], [29, -24], [41, -35]], [[-19, -8], [-27, -30], [-26, -55]]]) {   // Zehenriemen, Knöchelriemen, Steg, Fersenriemen
      T.linie(l.map(fp), 11, TINTE, { ref: r, a: 0.7, e: 0.8 }); T.linie(l.map(fp), 6, F.sand, { ref: r, a: 0.7, e: 0.8 });
    }
    const p = fp([17, -9]); T.form([ellipse(p[0], p[1], 4.5, 4.5)], C.gold, { d: 2, kontur: 2.4, schraff: false });   // kleine Schnalle
    const O = entlang(h, k, s), Q = entlang(k, f.p, s);
    T.clip(r, kurve([O(0.34, -80, 1), O(0.34, 80, 1), O(0.455, 80), O(0.48, 0), O(0.455, -80)]), F.hautS);   // Schatten des Rocks auf dem Oberschenkel
    T.linie([Q(0.02, -12), Q(0.055, -2), Q(0.04, 11)], 3, F.hautL, { ref: r }); T.linie([Q(-0.06, 13), Q(-0.02, 17), Q(0.02, 14)], 2.4, F.hautL, { ref: r });   // Knie
    T.linie([Q(0.22, 15), Q(0.38, 19), Q(0.54, 11)], 2.6, F.hautL, { ref: r });                        // Wade
    T.linie([Q(0.97, 5), Q(1.0, 11), Q(1.03, 7)], 2.6, F.hautL, { ref: r });                           // Knöchel
    T.linie([Q(0.16, -s * 17), Q(0.36, -s * 19), Q(0.56, -s * 13)], 5, F.hautH, { ref: r });           // Glanz auf dem Schienbein (Lichtseite)
    T.linie([O(0.56, -s * 26), O(0.72, -s * 22), O(0.86, -s * 17)], 5, F.hautH, { ref: r });
  }

  // ---------- Rock: oranger Minirock, folgt den Oberschenkeln, je ein weißer Ring an der Seite ----------
  function rock() {
    const QL = entlang(W.oberschenkel_L.p, W.unterschenkel_L.p, 1), QR = entlang(W.oberschenkel_R.p, W.unterschenkel_R.p, -1), w = Z.wind * 8;
    const a = QL(0.43, -50), b = QR(0.43, -50), mi = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const r = T.form([kurve([...R([[-83, 853, 1], [0, 849], [83, 853, 1], [100, 826], [107, 792]]), QL(0.22, 65), QL(0.405, 73 + w, 1), QL(0.44, 28), mi, QR(0.44, 28), QR(0.405, 73 - w, 1), QR(0.22, 65), ...R([[-107, 792], [-101, 826]])])], C.rock, { d: 16 });
    const fa = (p, b0) => T.falte(r, p, b0, C.rock);
    fa([QL(0.42, 46), QL(0.32, 40), QL(0.2, 44)], 11); fa([QL(0.43, 4), QL(0.34, -4), QL(0.26, -2)], 10); fa([QR(0.43, 8), QR(0.33, 2), QR(0.24, 6)], 10); fa([QR(0.42, 50), QR(0.3, 46)], 9);
    fa([mi, [mi[0] + 3, mi[1] + 40], [mi[0], mi[1] + 74]], 12);
    T.linie([QL(0.385, 72 + w), QL(0.418, 28), [mi[0], mi[1] + 10], QR(0.418, 28), QR(0.385, 72 - w)], 2.6, F.rockL, { ref: r, a: 0.8, e: 0.8 });   // Saumnaht
        T.linie([...R([[-84, 832], [-92, 800]]), QR(0.16, 52)], 6.5, F.rockH, { ref: r });
    for (const s of [-1, 1]) {                                                                         // Ringe verbinden Vorder- und Rückteil: Haut scheint durch
      const p = rumpf([s * 108, 806]), ri = T.form([ellipse(p[0], p[1], 14, 20)], C.ring, { d: 5, kontur: 4.6, schraff: false });
      T.flaeche([ellipse(p[0], p[1], 6.5, 12)], { farbe: F.hautS, kontur: 3 }); T.linie([[p[0] - 9, p[1] + 10], [p[0] - 10, p[1] - 2]], 3, 0xffffff, { ref: ri });
    }
  }

  /** Nach dem Zeitsprung: Jeansbein bis zum Knöchel (kniend: nur Oberschenkel). */
  function jeans(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X].p, O = entlang(h, k, s), Q = entlang(k, f, s);
    const e = Z.knien ? k : [mix(k[0], f[0], 0.9), mix(k[1], f[1], 0.9)];
    const bn = Z.knien ? rohr([h, k], [[0, 64], [0.4, 54], [0.8, 46], [1, 43]], 28, 0.2) : rohr([h, k, e], [[0, 64], [0.18, 60], [0.38, 49], [0.5, 41], [0.56, 40], [0.66, 43], [0.8, 34], [0.94, 31], [1, 33]], 28, 0.2);
    const r = T.form(bn.polys, C.jeans, { d: 16 });
    T.falte(r, [O(0.82, -40), O(0.92, -16), O(0.96, 8)], 11, C.jeans); T.falte(r, [O(0.2, 44), O(0.3, 22), O(0.3, 4)], 9, C.jeans);
    T.linie([O(0.05, s * 62), O(0.5, s * 44), O(0.96, s * 38)], 2.2, F.jeansL, { ref: r, a: 0.7, e: 0.7 });       // Außennaht
    T.linie([O(0.14, -s * 50), O(0.4, -s * 40), O(0.7, -s * 34)], 5.5, F.jeansH, { ref: r });
    if (!Z.knien) {
      T.falte(r, [Q(0.04, 30), Q(0.1, 10), Q(0.08, -10)], 10, C.jeans); T.falte(r, [Q(0.6, -28), Q(0.7, -10), Q(0.7, 8)], 9, C.jeans);
      T.linie([Q(0.9, 33), Q(0.9, 0), Q(0.9, -33)], 3, F.jeansL, { ref: r, a: 1, e: 1 }); T.linie([Q(0.86, 31), Q(0.86, -31)], 2, F.jeansH, { ref: r, a: 1, e: 1 });    // Saum
    }
  }
  /** Jeans an der Hüfte mit Gürtel und Schnalle. */
  function jeansHuefte() {
    const r = T.form([kurve(R([[-106, 886, 1], [0, 882], [106, 886, 1], [114, 836], [118, 790], [64, 742], [14, 716], [0, 712], [-14, 716], [-64, 742], [-118, 790], [-114, 836]]))], C.jeans, { d: 15 });
    T.linie(R([[2, 880], [5, 790], [1, 716]]), 3.2, F.jeansL, { ref: r }); T.linie(R([[10, 840], [28, 800], [34, 770]]), 2.4, F.jeansL, { ref: r });
    for (const sg of [-1, 1]) { T.linie(R(sp([[60, 860], [76, 830], [104, 820]], sg)), 2.6, F.jeansL, { ref: r }); T.falte(r, R(sp([[70, 780], [46, 770], [24, 760]], sg)), 9, C.jeans); }
    T.linie(R([[-100, 840], [-96, 800], [-86, 774]]), 5, F.jeansH, { ref: r });
    const g = T.form([kurve(R([[-108, 904, 1], [0, 900], [108, 904, 1], [110, 870, 1], [0, 866], [-110, 870, 1]]))], C.leder, { d: 5, kontur: 4.6, schraff: false });
    T.linie(R([[-100, 900], [0, 896], [100, 900]]), 3.4, C.leder.g, { ref: g });
    const p = rumpf([0, 884]), sc = T.form([kurve([[p[0] - 17, p[1] + 19], [p[0] + 17, p[1] + 19], [p[0] + 17, p[1] - 19], [p[0] - 17, p[1] - 19]])], C.gold, { d: 3, kontur: 3.6, schraff: false });
    T.clip(sc, ellipse(p[0], p[1], 9, 11), F.leder);
  }
  /** Nackter Oberkörper mit blau-weiß gestreiftem Bikini-Oberteil (nach dem Zeitsprung). */
  function torsoNackt() {
    const at = Z.atem * 4, h = [...SH, [103 + at, 1068], [101 + at, 1040], [91, 1000], [71, 942], [72, 900], [86, 846, 1], [0, 840]];
    const r = T.form([kurve(R([...h, ...sp(h.slice(1, -1), -1).reverse()]))], C.haut, { d: 17 });
    T.linie(R([[0, 990], [1, 940], [0, 900]]), 2.4, F.hautL, { ref: r }); T.linie(R([[0, 1018], [0, 1000]]), 2, F.hautL, { ref: r });
    for (const sg of [-1, 1]) { T.linie(R(sp([[60, 1000], [40, 988], [28, 986]], sg)), 2.2, F.hautL, { ref: r }); T.linie(R(sp([[50, 944], [36, 936]], sg)), 2, F.hautL, { ref: r }); T.linie(R(sp([[20, 1176], [50, 1180], [90, 1166]], sg)), 2.6, F.hautL, { ref: r }); }
    const n = rumpf([0, 905]); T.linie([[n[0] - 5, n[1] + 3], [n[0], n[1] - 4], [n[0] + 5, n[1] + 3]], 2.6, F.hautL, { ref: r });
    T.linie(R([[-96, 1130], [-90, 1070], [-80, 1000]]), 5, F.hautH, { ref: r });
    const bk = [];
    for (const sg of [-1, 1]) {
      const c = T.form([kurve(R(sp([[4, 1116, 1], [34, 1126], [74, 1112], [90, 1070, 1], [60, 1036], [22, 1040], [4, 1060]], sg)))], C.shirt, { d: 8, kontur: 4.6 });
      for (const y of [1104, 1086, 1068, 1050]) T.linie(R(sp([[4, y + 6], [50, y + 4], [96, y + 2]], sg)), 7, F.streifS, { ref: c, a: 1, e: 1 });
      T.linie(R(sp([[30, 1076], [24, 1060]], sg)), 3, F.shirtL, { ref: c, a: 0.5, e: 0.5 }); bk.push(c);
    }
    T.linie(R([[-76, 1124], [-44, 1160], [-22, 1186]]), 3.4, F.streif, {}); T.linie(R([[76, 1124], [44, 1160], [22, 1186]]), 3.4, F.streif, {});          // Nackenbänder
    T.linie(R([[-6, 1086], [0, 1076], [6, 1086]]), 5, F.streif, {});                                                                                          // Steg zwischen den Cups
  }
  // ---------- Hals, Shirt, Kragen ----------
  const KG = 1.06;                                                                                     // Kopfgröße
  function hals() {
    const k = W.kopf, r = T.form([kapsel(an('brust', [0, 1146]), [k.p[0], k.p[1] + 18], 27, 24)], C.haut, { d: 11 });
    const ks = kurve([[-72, 56], [-58, 8], [-34, -24], [0, -37], [36, -28], [68, 2], [80, 56]]).map(([u, v]) => { const q = dreh([u * KG, v * KG], k.a); return [k.p[0] + q[0] + 2, k.p[1] + q[1] + 4]; });
    T.clip(r, ks, F.hautS);                                                                            // Kinnschatten
  }
  let shirtRef = 0, fleckRef = [];
  const SH = [[0, 1164], [20, 1172], [34, 1194, 1], [66, 1184], [100, 1166], [124, 1140], [120, 1104]];
  const SH2 = [[0, 1164], [20, 1172], [34, 1194, 1], [58, 1186], [80, 1150], [88, 1112]];     // ärmelloses Top: schmale Träger
  function shirt() {
    const at = Z.atem * 4, h = [...(ARL ? SH2 : SH), [103 + at, 1068], [101 + at, 1040], [91, 1000], [71, 942], [72, 900], [86, 846, 1], [0, 840]];
    shirtRef = T.form([kurve(R([...h, ...sp(h.slice(1, -1), -1).reverse()]))], C.shirt, { d: 17 });
    fleckRef = [-1, 1].map((s) => T.flaeche([kurve(R(sp([[24, 1042 - at], [42, 1035 - at], [68, 1035 - at], [88, 1046], [66, 1030 - at], [42, 1029 - at]], s)))], { farbe: F.shirtS, kontur: 0 }));   // Schatten unter der Brust
    for (const s of [-1, 1]) {                                                                         // Falten liegen zwischen den Streifen
      T.falte(shirtRef, R(sp([[73, 936], [50, 931], [32, 934]], s)), 8, C.shirt); T.falte(shirtRef, R(sp([[76, 896], [56, 899], [42, 897]], s)), 7, C.shirt);
      T.falte(shirtRef, R(sp([[108, 1090], [92, 1087], [80, 1090]], s)), 7, C.shirt);
    }
    T.linie(R([[-84, 855], [0, 849], [84, 855]]), 2.4, F.shirtL, { ref: shirtRef, a: 0.8, e: 0.8 });   // Saumnaht
  }
  function shirtStreifen() {                                                                           // darf mehrfach gezeichnet werden (nach einem Arm vor dem Körper)
    for (const y of [1146, 1108, 1070, 1032, 994, 956, 918, 880]) {
      const b = breite(y) + 6, l = R([[-b, y + 2], [-b * 0.5, y - 3], [0, y - 5], [b * 0.5, y - 3], [b, y + 2]]);
      streifen(shirtRef, l, 13, 17, 6); for (const f of fleckRef) T.linie(l, 13, F.streifS, { ref: f, a: 1, e: 1 });
    }
  }
  function kragen() {
    const r = T.form([kurve(R([[-37, 1197, 1], [-22, 1173], [0, 1161], [22, 1173], [37, 1197, 1], [27, 1202, 1], [16, 1182], [0, 1172], [-16, 1182], [-27, 1202, 1]]))], C.shirt, { d: 5, kontur: 4.6, schraff: false });
    for (const [u, v, x0, y0] of [[-26, 1180, -20, 1188], [-13, 1167, -10, 1178], [0, 1163, 0, 1173], [13, 1167, 10, 1178], [26, 1180, 20, 1188]]) T.linie(R([[u, v], [x0, y0]]), 2.2, F.shirtL, { ref: r, a: 0.7, e: 0.7 });
  }

  // ---------- Hand ----------
  function hand(X, arm, armLinien) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = 0.95 * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X], innen = Z.daumen[X] < 0;
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = HAND[Z.hand[X]] ?? HAND.locker, krumm = H.krumm ?? [0, 0, 0, 0], fi = H.f.map((f, i) => f.map(([a, b], j) => [a + (krumm[i] ? 0 : c * j * j * 2.2), b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 11 });
    armLinien(ref);
    const teil = (pl) => T.form(pl, C.haut, { kontur: 4.2, d: 4.6, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0], kr = krumm[i];
      const fr = teil([0, 1, 2].slice(0, kr ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (kr) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.4, F.hautL, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 4.5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 4.5, f[j][1] - 1]].map(P), 2, F.hautL, { ref: fr });
        if (!innen) T.clip(fr, el([f[3][0], f[3][1] + 1], 4.2, 5.8), F.nagel);
      }
      T.clip(ref, el([bx, by - 4], 9.6, 7.6), F.haut);                                                 // Fingeransatz in den Handrücken einbinden
      if (!kr) T.linie([[bx - 4.5, by - 2], [bx, by + 1], [bx + 4.5, by - 2]].map(P), 2.2, F.hautL);
      if (!kr && i && !innen) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 1.8, F.hautL);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 10.6 * g, 9.4 * g), kapsel(d[1], d[2], 9.4 * g, 8 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 11.6), F.haut);
    T.linie([[H.d[1][0] - 6, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 6, H.d[1][1] - 2]].map(P), 2, F.hautL, { ref: dr });
    if (innen) for (const l of [[[-21, 40], [-3, 32], [21, 42]], [[-22, 24], [-3, 18], [14, 27]], [[8, 36], [1, 12], [4, -8]]]) T.linie(l.map(P), 2.4, F.hautL, { ref });   // Handlinien (Handfläche)
  }

  // ---------- Arm, Armreif, Ärmel ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    if (Z.messer[X]) messer(X);
    hand(X, rohr([a, e, h], ARMW, 28, 0.3).polys, (r) => {
      const l = (p, w, f = F.hautL) => T.linie(p, w, f, { ref: r });
      l([U(0.02, -9), U(0.05, 0), U(0.03, 9)], 2.6); l([U(0.1, 12), U(0.3, 11), U(0.5, 4)], 2.4); l([U(0.9, 6), U(0.95, 10), U(0.99, 7)], 2.2);   // Ellbogen, Unterarm, Handknöchel
      l([O(0.56, -s * 15), O(0.72, -s * 14), O(0.86, -s * 12)], 4.5, F.hautH);
      if (Z.tattoo && X === 'L') {                                                                     // blaues Tattoo: Windrad + Orange
        const tc = ARL || NACH ? 0.24 : 0.65, t = (p, w = 3) => T.linie(p, w, F.tattoo, { ref: r, a: 0.9, e: 0.9 });
        const pol = (rho, th, dt = 0) => O(tc + dt + rho * Math.cos(th) / 205, rho * Math.sin(th));
        for (let k = 0; k < 4; k++) t(Array.from({ length: 9 }, (_, i) => { const u = i / 8; return pol(21 * Math.pow(u, 0.75), k * 1.5708 + u * 1.7); }), 3.4);      // Windrad: vier gekrümmte Flügel
        t(Array.from({ length: 13 }, (_, i) => pol(10, i / 12 * 6.283, 0.17)), 2.8); t([pol(10, 1.2, 0.17), pol(18, 1.0, 0.17), pol(22, 0.5, 0.17)], 2.4);   // Mandarine mit Stiel
      }
    });
    if (X === 'L') {                                                                                   // goldener Armreif am linken Handgelenk
      const r = T.form([kurve([U(0.855, 18, 1), U(0.872, 0), U(0.855, -18, 1), U(0.935, -17.5, 1), U(0.952, 0), U(0.935, 17.5, 1)])], C.gold, { d: 5, kontur: 4.6, schraff: false });
      T.linie([U(0.885, -11), U(0.895, -4)], 3.4, C.gold.g, { ref: r }); T.linie([U(0.925, -15), U(0.94, 0), U(0.925, 15)], 2, C.gold.l, { ref: r, a: 0.8, e: 0.8 });
    }
    if (Z.nadel && X === 'R') nadel(X);
    if (!ARL && !NACH) {
    const r = T.form([kurve([O(-0.1, 25), O(0.06, 30), O(0.26, 32), O(0.42, 35, 1), O(0.452, 0), O(0.42, -34, 1), O(0.26, -30), O(0.06, -28), O(-0.1, -24), O(-0.14, 0)])], C.shirt, { d: 11 });
    T._poly(kurve([[75, 1163], [90, 1155], [105, 1150], [114, 1140], [107, 1119], [92, 1110], [79, 1125]].map(([u, v]) => an('brust', [s * u, v]))), F.shirt);   // Ärmel geht ohne Strich in die Schulter über
    for (const t of [-0.06, 0.127, 0.312]) streifen(r, [O(t, -38), O(t + 0.018, 0), O(t, 39)], 12, 11, 5);
    T.linie([O(0.392, -34), O(0.418, 0), O(0.392, 35)], 2.4, F.shirtL, { ref: r, a: 0.8, e: 0.8 });   // Ärmelsaum
    T.falte(r, [O(0.36, 34), O(0.37, 18), O(0.352, 6)], 6, C.shirt);
    }
  }

  // ---------- Kopf ----------
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 92) ** 2)) * 74 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 14, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 12], wd, k, 12);
  function haarHinten() {                                                                              // Bob: Hinterkopf bis Kinnhöhe, Spitzen leicht nach außen
    if (NACH) {                                                                                        // lange Mähne hinter dem Rücken bis zur Mitte des Rückens
      const lg = [[-84, 130], [-108, 40], [-126, -120], [-130, -280], [-118, -400, 1], [-84, -436], [-44, -418], [-14, -444], [18, -420], [52, -440], [92, -428], [120, -396, 1], [132, -280], [128, -120], [108, 40], [84, 130]];
      const rr = T.form([kurve(lg.map(([u, v, e]) => H([u - si * 28, v, e])))], C.haar, { kontur: 6.5, d: 12 });
      for (const [a, b] of [[-96, -330], [-52, -360], [-8, -380], [40, -366], [90, -340]]) T.linie([[a, 100], [a * 1.06, -120], [b < 0 ? a * 1.1 : a * 1.1, b]].map(([u, v]) => H([u - si * 28, v])), 3.2, F.haarL, { ref: rr });
      T.linie([[-100, 20], [-108, -150], [-108, -300]].map(([u, v]) => H([u - si * 28, v])), 6, F.haarH, { ref: rr });
    }
    const l = [[[-66, 120], [-108, 34], 52, 0.1], [[-58, 90], [-98, 8], 46, 0.12], [[-36, 76], [-70, 4], 40, 0.08], [[-14, 70], [-38, 14], 34, 0.06],
      [[66, 120], [110, 38], 52, -0.1], [[58, 90], [102, 12], 46, -0.12], [[36, 76], [72, 6], 40, -0.08], [[14, 70], [36, 14], 34, -0.06]];
    const h = ([u, v]) => H([u - si * 28, v]);
    const r = T.form([ellipse(0, 128, 97, 110).map(h), ...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h))], C.haar, { kontur: 6.5, d: 12 });
    for (const [a, b] of [[[-84, 96], [-100, 52]], [[-62, 70], [-80, 30]], [[86, 100], [102, 58]], [[64, 72], [82, 34]]]) T.linie([a, [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2], b].map(h), 3.4, F.haarL, { ref: r });
  }
  function auge(s) {
    const AG = 1.27, M = ([u, v, e]) => G([s * (37.5 + u * AG), 102 + v * AG, e]), m = (q) => q.map(M);
    const { hoch, zorn: z, asym } = Z.braue, by = 33 + (hoch + s * asym * 0.5) * 8, ab = Math.max(0, -z);
    T.linie(m([[-21, by - 3 - z * 8], [-4, by + 3 - z * 3], [14, by + 4 - ab * 2], [30, by - 3 - ab * 6]]), 5.6, F.braue, { a: 0.6, e: 0.12 });   // feine geschwungene Braue
    const offen = Z.offen * Math.max(0, Math.min(1, Z.lid));
    if (Z.auge === 'bogen') {                                                                          // lachend zu
      T.linie(m([[-24, -4], [-11, 8], [4, 12], [18, 8], [30, -5]]), 6.5, TINTE, { a: 0.35, e: 0.4 });
      T.linie(m([[25, 1], [35, 0], [42, 4]]), 3.4, TINTE, { a: 0.9, e: 0.1 }); return;
    }
    if (offen < 0.1) { T.linie(m([[-24, 3], [-10, -6], [4, -9], [18, -6], [31, 4]]), 6, TINTE, { a: 0.3, e: 0.5 }); T.linie(m([[26, 0], [36, -3], [42, 0]]), 3.2, TINTE, { a: 0.9, e: 0.1 }); return; }
    const o = 17 * offen, u = 13 * (0.45 + 0.55 * offen), zz = -Math.max(0, z) * 4.5, tr = ab * 4;
    const a = T.flaeche([kurve(m([[-24, -3, 1], [-12, o * 0.8 + zz], [4, o + zz * 0.3], [18, o * 0.74 - tr], [29, 3 - tr * 0.4, 1], [17, -u * 0.85], [2, -u], [-13, -u * 0.75]]))], { farbe: 0xfffcf6, kontur: 0 });
    T.clip(a, kurve(m([[-32, o + 12, 1], [36, o + 12, 1], [31, o * 0.42 - tr], [4, o * 0.66], [-25, o * 0.38 + zz]])), 0xd6d2e2);   // Lidschatten im Weiß
    const p = Z.pupille, bx = s * (Z.blick[0] + Z.blickG[0]) * 8, bz = 1 + (Z.blick[1] + Z.blickG[1]) * 6;
    const k = (dx, dy, rx, ry, f) => T.clip(a, m(ellipse(bx + dx * p, bz + dy * p, rx * p, ry * p)), f);
    k(0, 0, 13.8, 16.6, F.iris[0]); k(0, 0, 11.8, 14.6, F.iris[1]); k(0, -5.2, 9.4, 8.4, F.iris[2]); k(0, 0.5, 5.6, 7.2, 0x0c0a10);
    k(-s * 4.8, 6.2, 4.2, 5, 0xffffff); k(s * 5, -7, 2, 2.4, 0xffffff);                               // zwei Lichter, Licht von links oben
    T._poly(kurve(m([[-26, -5, 1], [-12, o * 0.8 + zz + 1], [4, o + zz * 0.3 + 1.5], [19, o * 0.74 - tr + 1], [40, 10 - tr, 1], [30, 1 - tr * 0.4], [18, o * 0.74 - tr - 5.5], [4, o + zz * 0.3 - 5], [-12, o * 0.8 + zz - 3.5]])), TINTE);   // Wimpernkeil
    T.linie(m([[26, 3 - tr * 0.4], [36, 1 - tr], [44, 4 - tr]]), 3.4, TINTE, { a: 0.9, e: 0.1 }); T.linie(m([[21, o * 0.6 - tr], [32, o * 0.75 - tr], [38, o * 0.95 + 3 - tr]]), 3, TINTE, { a: 0.9, e: 0.1 });   // Wimpern außen
    T.linie(m([[-9, -u * 0.8], [4, -u - 0.5], [20, -u * 0.75]]), 2.6, F.hautL); T.linie(m([[19, -u * 0.78], [27, -u * 0.3]]), 2.8, TINTE, { a: 0.15, e: 0.9 });
    T.linie(m([[-15, o + 6 + zz], [4, o + 9 + zz * 0.3], [23, o * 0.8 + 7 - tr]]), 2.2, F.hautL);     // Lidfalte
    if (Z.traenen > 0) {                                                                               // Träne im äußeren Augenwinkel
      const n = Z.traenen, t = T.flaeche([kurve(m([[15, -u - 1], [21, -u - 8 * n], [23, -u - 19 * n], [17, -u - 25 * n], [11, -u - 19 * n], [11, -u - 8 * n]]))], { farbe: F.traene, kontur: 2.6 });
      T.linie(m([[15, -u - 8 * n], [15, -u - 17 * n]]), 2.6, 0xffffff, { ref: t }); T.linie(m([[-10, -u + 1.5], [4, -u + 0.5], [15, -u + 2]]), 3, F.traene, { ref: a, a: 0.6, e: 0.6 });
    }
  }
  function mundZeichnen(l, r) {
    let M = MUND[Z.mund] ?? MUND.frech; const m = Z.mundAuf, strich = !!M.linie;
    if (strich) {
      if (m < 0.06) { l(M.linie, 4.6); if (M.winkel) l(M.winkel, 3.2); l([[-8, 19], [1, 17], [9, 19]], 2.6, F.hautL); return; }
      M = MUND.klein;
    }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 18, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const f = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 3.8 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, fa) => T.clip(f, kurve(p).map((q) => G(q)), fa);
    if (M.zahn === 'ganz' && !offen) {                                                                 // zusammengebissene Zähne
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.5, 0, 0.5, 1].map((t) => G([t * b, mi(t * b)])), 2.6, 0x8d8a96, { ref: f, a: 0.7, e: 0.7 });
      for (const t of [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72]) T.linie([G([t * b, oy + 12]), G([t * b * 0.94, uy - 4])], 2, 0xaaa7b2, { ref: f, a: 0.8, e: 0.8 });
    } else {
      c([[-16, uy - 9], [0, uy + 9 + m * 4], [16, uy - 9], [0, uy - 18]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 9]), [b, o[0][1] - 6], [b * 0.55, oy - 8], [0, oy - 10], [-b * 0.55, oy - 8], [-b, o[0][1] - 6]], F.zahn);
    }
    if (Z.mund === 'lachen') for (const s of [-1, 1]) l([[s * 34, 50], [s * 39, 45], [s * 39, 38]], 3);   // Lachfalten
  }
  function kopfVorn() {
    const kf = Z.mundAuf * 10 + (MUND[Z.mund]?.kiefer ?? 0);
    const um = [[0, -3 - kf], [18, 0 - kf * 0.95], [42, 20 - kf * 0.6], [62, 54], [75, 98], [79, 146], [75, 192], [48, 224], [0, 232]];   // weiches Gesicht, schmales Kinn
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 18 : 7), v])))], C.haut, { d: 13 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-110, 172, 1], [-60, 160], [0, 156], [60, 160], [110, 170, 1], [110, 250, 1], [-110, 250, 1]].map(H)), F.hautS);   // Haarschatten auf der Stirn
    for (const s of [-1, 1]) for (const i of [0, 1]) l([[s * (55 + i * 8) - 3, 66 - i], [s * (55 + i * 8) + 3, 75 - i]], 2.4, F.wange);   // Wangenstriche
    for (const s of [-1, 1]) auge(s);
    T.clip(r, kurve([[3, 76], [9, 64], [5, 57], [-1, 61]].map((p) => G(p, 6))), F.hautS);             // kleine Nase: Schatten plus kurzer Haken
    T.linie([[-4, 62], [1, 56], [8, 58]].map((p) => G(p, 6)), 3.2, F.hautL, { ref: r, a: 0.2, e: 0.3 });
    mundZeichnen(l, r);
    // Haare vorn: Haube + Pony + Seitensträhnen als EINE Form. Bild rechts (ihr linkes Ohr) hängt die längere Strähne bis unters Kinn.
    const v = [[[-72, 198], [-82, 146], 36, 0.1], [[-50, 206], [-60, 157], 40, 0.14], [[-24, 210], [-38, 160], 40, 0.16], [[2, 210], [-13, 166], 36, 0.14], [[24, 208], [31, 162], 36, -0.12], [[48, 204], [62, 155], 40, -0.14], [[70, 196], [81, 146], 34, -0.1],
      [[-83, 178], [-90, 70], 38, 0.06], [[-76, 150], [-73, 92], 24, -0.05], [[84, 178], [89, -14], 36, -0.05], [[92, 162], [104, 56], 30, -0.1]];
    const hp = (i) => ([q, z]) => H([q + si * (i < 7 ? 34 : 8), z]);
    const hr = T.form([kurve([[-88, 150], [-94, 196], [-62, 235], [0, 246], [62, 235], [94, 196], [88, 150], [56, 184], [0, 192], [-52, 182]].map(H)), ...v.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(hp(i)))], C.haar, { kontur: 5.5, d: 11 });
    T.clip(hr, kurve([[-64, 210], [-30, 228], [10, 230], [38, 222], [8, 218], [-34, 212], [-58, 198]].map(H)), F.haarH);   // Glanzband
    T.linie([[52, 226], [70, 212], [80, 194]].map(H), 5, F.haarH, { ref: hr });
    if (NACH) for (const s of [-1, 1]) {                                                                // zwei lange Strähnen vorn über die Schultern
      const lk = T.form([straehne([s * 92, 96], [s * 112, -250], 34, -s * 0.06, s + 3).map(H)], C.haar, { kontur: 5, d: 9, schraff: false });
      T.linie([[s * 84, 110], [s * 100, -60], [s * 108, -200]].map(H), 5, F.haarH, { ref: lk }); T.linie([[s * 74, 60], [s * 90, -100], [s * 98, -220]].map(H), 2.8, F.haarL, { ref: lk });
    }
    for (const q of [[[-56, 204], [-66, 176], [-68, 152]], [[-28, 208], [-40, 182], [-42, 164]], [[4, 208], [-6, 184], [-9, 168]], [[36, 206], [42, 182], [46, 162]], [[62, 200], [72, 176], [76, 152]],
      [[-84, 150], [-89, 112], [-89, 88]], [[86, 150], [89, 80], [89, 14]], [[96, 140], [101, 104], [103, 78]], [[30, 234], [18, 220], [26, 204]]]) T.linie(q.map(([a, b]) => H([a + si * 10, b])), 3.2, F.haarL, { ref: hr });
    if (Z.hut) hutZeichnen(([u, v, e]) => { const q = dreh([u, v - 176], Z.hutWinkel); return H([q[0], q[1] + 176 + Z.hutHoch - 60, e]); }, 1);
  }
  /** Strohhut (wie bei Ruffy): N bildet Hut-Koordinaten auf die Bildfläche ab. */
  function hutZeichnen(N, gr) {
    const n = (q) => q.map(N), hS = { schraffFarbe: 0x6a4412 }, unten = [[-206, 194], [-150, 170], [-80, 152], [0, 146], [80, 152], [150, 170], [206, 194]], k = Math.max(0.6, gr);
    T.flaeche([kurve(n([...unten.map(([u, v]) => [u * 0.985, v - 6]), [120, 206], [0, 212], [-120, 206]]))], { farbe: F.hutU, kontur: 6.5 * k });
    const r = T.form([kurve(n([...unten.map(([u, v]) => [u, v + 5]), [186, 212], [120, 226], [0, 233], [-120, 226], [-186, 212]]))], C.hut, { d: 10, kontur: 5 * k, ...hS });
    const g = (t, kk) => N([t * 200 * kk, 190 - (1 - t * t) * 34 * kk + (1 - kk) * 8 + 4]);
    for (const kk of [0.94, 0.86, 0.77, 0.68]) T.linie(Array.from({ length: 13 }, (_, i) => g(-1 + i / 6, kk)), 2.4 * k, F.hutL, { ref: r, a: 0.7, e: 0.7 });
    for (let i = -15; i <= 15; i++) for (const [a, b] of i % 2 ? [[1, 0.94], [0.86, 0.77]] : [[0.94, 0.86], [0.77, 0.68]]) T.linie([g(i / 15.5, a), g(i / 15.5, b)], 2.2 * k, F.hutL, { ref: r });
    T.linie(n([[-182, 198], [-130, 180], [-86, 170]]), 6 * k, F.hutH, { ref: r });
    const c = T.form([kurve(n([[-101, 184, 1], [-104, 226], [-95, 276], [-62, 314], [0, 328], [62, 314], [95, 276], [104, 226], [101, 184, 1], [54, 170], [0, 165], [-54, 170]]))], C.hut, { d: 20 * k, ...hS });
    [[238, 104, 1], [256, 101, 0.9], [274, 95, 0.8], [291, 83, 0.6], [306, 65, 0.4]].forEach(([y0, b, kk], j) => {
      const z = (t, d = 0, q = 1) => N([t * b * q + (d ? 3 : 0), y0 - (1 - t * t) * 13 * kk + d]), m = Math.round(b / 9);
      T.linie(Array.from({ length: 9 }, (_, i) => z(-1 + i / 4)), 2.6 * k, F.hutL, { ref: c, a: 0.7, e: 0.7 });
      for (let i = -m; i <= m; i++) { const t = (i + (j % 2) * 0.5) / m; if (Math.abs(t) < 1) T.linie([z(t, 2), z(t, 14, 0.97)], 2 * k, F.hutL, { ref: c }); }
    });
    T.linie(n([[-86, 262], [-72, 292], [-42, 312]]), 9 * k, F.hutH, { ref: c });
    const br = T.form([kurve(n([[-101, 184, 1], [-104, 224, 1], [-56, 212], [0, 207], [56, 212], [104, 224, 1], [101, 184, 1], [54, 170], [0, 165], [-54, 170]]))], C.band, { d: 14 * k, kontur: 5 * k });
    T.linie(n([[-90, 206], [-50, 196], [-14, 193]]), 5 * k, 0xf0726a, { ref: br });
  }
  /** Gehaltener Hut vor der Brust (kleiner), für „naehen“. */
  function hutHand() { const sc = 0.5, cx = Z.hutHalten[0], cy = Z.hutHalten[1]; hutZeichnen(([u, v, e]) => [cx + u * sc, cy + (v - 176) * sc, e], sc); }
  /** Messer in der Faust (vor der Hand gezeichnet, Finger schließen sich darüber), Klinge zur Daumenseite. */
  function messer(X) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = 0.95 * Z.handGr[X], m = -s * Z.daumen[X], P = ([u, v]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
    const kl = T.form([kurve([P([30, 40]), P([90, 46]), P([150, 38]), P([176, 30]), P([150, 22]), P([90, 24]), P([30, 26])])], C.stahl, { d: 3, kontur: 4.2, schraff: false });
    T.linie([P([40, 34]), P([110, 34]), P([160, 31])], 2, F.stahlL, { ref: kl, a: 0.8, e: 0.4 }); T.linie([P([44, 42]), P([100, 44])], 3, 0xffffff, { ref: kl });
    T.form([kapsel(P([-36, 33]), P([30, 33]), 10, 10)], C.leder, { d: 3, kontur: 4.4, schraff: false });
    T.form([kapsel(P([30, 18]), P([30, 50]), 6, 6)], C.gold, { d: 2, kontur: 3.4, schraff: false });
  }
  /** Nadel mit Faden in der Hand. */
  function nadel(X) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = 0.95, m = -s * Z.daumen[X], P = ([u, v]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
    T.linie([P([20, 60]), P([-10, 100]), P([-40, 140])], 3.2, F.stahl, { a: 1, e: 1 }); T.linie([P([-40, 140]), P([-90, 100]), P([-60, 40]), P([-100, 0])], 2, F.faden, { a: 1, e: 1 });
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    for (const X of lage('ganz_hinten')) arm(X);
    haarHinten();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);                                 // größere Zahl = weiter vorn
    if (NACH) { for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) jeans(s); hals(); torsoNackt(); jeansHuefte(); }
    else { rock(); hals(); shirt(); kragen(); }
    for (const X of lage('hinter')) arm(X);
    if (!NACH) shirtStreifen();
    if (Z.hutHalten) hutHand();
    kopfVorn();
    for (const X of lage('vor')) { arm(X); if (!NACH) shirtStreifen(); }
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'namix_plus', fassung: FAS, gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.frech; Object.assign(Z, { mund: g.mund, auge: g.auge, offen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn, asym: g.asym }, pupille: g.pupille, traenen: g.traenen ?? 0, blickG: g.blick ?? [0, 0] }); return fig; },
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
    pose(n) { null0(fig, Z, K); (POSEN[n] ?? POSEN.stehen)(fig, Z, K); return fig; },
  };
  return fig;
}

function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 796, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 },
    hut: false, hutWinkel: 0, hutHoch: 0, knien: false, messer: { L: false, R: false }, hutHalten: false, nadel: false });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
const knie = (K, Z) => { Z.knien = true; K.becken.position.set(0, 452, 0); K.oberschenkel_L.rotation.z = 0.12; K.oberschenkel_R.rotation.z = -0.12; K.unterschenkel_L.rotation.z = 0; K.unterschenkel_R.rotation.z = 0; };
export const POSEN_LUFT = ['knien_weinen', 'naehen'];                          // kniend: Füße verdeckt
export const POSEN = {
  stechen(fig, Z, K) {                                                  // Messer in der rechten Faust, Klinge zur eigenen linken Schulter (Tattoo) – nur angesetzt, keine Wunde
    K.becken.position.set(0, 796, 0); K.brust.rotation.z = -0.03; K.hals.rotation.z = 0.04; K.kopf.rotation.z = 0.1;
    fig.stelle('L', [70, 70]).stelle('R', [-70, 70]); fig.greife('L', [130, 750], 0.1);
    fig.greife('R', [-6, 1010], 0.12, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.messer.R = true;
  },
  knien_weinen(fig, Z, K) {                                             // kniet, Kopf gesenkt, beide Fäuste vor der Brust
    knie(K, Z); K.bauch.rotation.z = 0.05; K.brust.rotation.z = 0.06; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.12;
    fig.greife('L', [40, 1022], 0.4, { knick: -1 }).greife('R', [-40, 1022], -0.4, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  hut_auf(fig, Z, K) {                                                  // trägt den Strohhut, eine Hand hält den Hutrand, weint
    K.brust.rotation.z = 0.03; K.kopf.rotation.z = -0.06; Z.hut = true; Z.hutWinkel = 0.08;
    fig.stelle('L', [64, 70]).stelle('R', [-64, 70]); fig.greife('R', [-148, 744], -0.1);
    fig.greife('L', [214, 1330], 2.6, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
  },
  naehen(fig, Z, K) {                                                   // kniet, hält den Hut vor der Brust, näht mit Nadel und Faden
    knie(K, Z); K.bauch.rotation.z = 0.04; K.brust.rotation.z = 0.05; K.kopf.rotation.z = 0.14; Z.hutHalten = [0, 1010]; Z.nadel = true;
    fig.greife('L', [96, 990], 0.3, { knick: -1 }); fig.greife('R', [-70, 1040], -0.3, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [64, 70]).stelle('R', [-64, 70]).greife('L', [148, 744], 0.1).greife('R', [-148, 744], -0.1); },
  huefte(fig, Z, K) {                                                   // linke Hand als Faust in der Hüfte, Gewicht auf dem rechten Bein
    K.becken.position.set(-12, 793, 0); K.becken.rotation.z = -0.06; K.bauch.rotation.z = 0.04; K.brust.rotation.z = 0.07; K.hals.rotation.z = -0.02; K.kopf.rotation.z = 0.07;
    fig.stelle('R', [-60, 70]).stelle('L', [116, 70]);
    fig.greife('L', [104, 862], 0.9); sanft(K, 'L'); Z.hand.L = 'faust';
    fig.greife('R', [-158, 748], -0.1);
  },
  zeigen(fig, Z, K) {                                                   // linker Arm zeigt mit gestrecktem Zeigefinger schräg nach oben, rechte Faust in der Hüfte
    K.becken.position.set(8, 794, 0); K.becken.rotation.z = 0.04; K.brust.rotation.z = -0.05; K.hals.rotation.z = 0.03; K.kopf.rotation.z = -0.05;
    fig.stelle('R', [-104, 70]).stelle('L', [74, 70]);
    fig.greife('L', [392, 1376], null, { knick: -1 }); Z.hand.L = 'zeigen'; Z.arm.L = 'vor';
    fig.greife('R', [-100, 862], -0.9); sanft(K, 'R'); Z.hand.R = 'faust';
  },
  jubel(fig, Z, K) {                                                    // beide Arme hoch vor Freude, Handflächen nach vorn
    K.brust.rotation.z = 0.02; K.kopf.rotation.z = 0.06;
    fig.stelle('L', [84, 70]).stelle('R', [-84, 70]);
    fig.greife('L', [250, 1496], 2.8, { knick: -1 }).greife('R', [-250, 1496], -2.8, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R');
    Z.hand = { L: 'offen', R: 'offen' }; Z.daumen = { L: -1, R: -1 }; Z.arm = { L: 'vor', R: 'vor' };
  },
};
