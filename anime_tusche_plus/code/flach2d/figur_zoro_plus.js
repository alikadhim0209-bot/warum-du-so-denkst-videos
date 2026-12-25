// figur_zoro_plus.js – Zoro (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_ruffy_plus.js (Alis Vorbild).
// Fassung East Blue, vor dem Zeitsprung: 1,78 m (Ruffy 1,74 m, gleicher Pixel-Maßstab), muskulös mit V-Form, kurze grüne Stachelhaare,
// beide Augen offen (keine Augennarbe), drei goldene Tropfen-Ohrringe am LINKEN Ohr (Bild rechts) mit Ring durchs Ohrläppchen,
// weißes kurzärmliges Hemd mit drei Knöpfen am Kragen, grüner Haramaki, schwarze Hose in schwarzen Stiefeln, schwarzes Kopftuch am
// LINKEN Oberarm (Bild rechts), drei Schwerter an der RECHTEN Hüfte (Bild links): Wado Ichimonji (weißer Griff, weiße Scheide) + zwei schwarze.
// Gesicht nach Alis Zoro final_v1 (nur Merkmale): kantiger V-Kiefer, schmale Augen mit kräftigem Lidstrich, dünne schwarze Brauen, schiefes Grinsen.
// FARBEN: Haut f0c29a · Haar 5fbf72 (Schatten 2f8a48, Glanz a9e8b4) · Hemd f4f1ea · Haramaki 3d8a46 · Hose 26272f · Stiefel 1d1d22 ·
//   Tuch 1b1b1f · Gold e3b23c · Scheide weiß f2f2f0 / schwarz 24242b · Griffband weiß f8f6ef / schwarz 1a1a20 · Klinge e4eaf2. Siehe F.
// API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere. Dazu zustand.halten (Schwert in der Hand),
// zustand.gezogen (Wado-Scheide leer), zustand.armReihe (Zeichenfolge der vorderen Arme), fig.griff(i, d) = Punkt auf dem Griff von Schwert i.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0, tropfen } from './form2d.js';
const kapsel = (a, b, r1, r2 = r1) => kapsel0(a, b, r1, r2, 12);

export const F = {
  haut: 0xf0c29a, hautS: 0xc98a60, hautL: 0x8a4a2c, hautH: 0xfde0c2, hemd: 0xf4f1ea, hemdS: 0xb7b4c6, hemdL: 0x8f8ca2,
  hara: 0x3d8a46, haraS: 0x245c30, haraL: 0x1a4524, haraH: 0x74bd7c, hose: 0x26272f, hoseS: 0x101016, hoseL: 0x6b6e84, hoseH: 0x8185a0,
  stiefel: 0x1d1d22, haar: 0x5fbf72, haarS: 0x2f8a48, haarL: 0x236b38, haarH: 0xa9e8b4, tuch: 0x1b1b1f, tuchL: 0x6b6e84,
  gold: 0xe3b23c, goldS: 0xa87a1c, scheideW: 0xf2f2f0, scheideS: 0x24242b, itoW: 0xf8f6ef, itoS: 0x1a1a20, dmetall: 0x4a4038, klinge: 0xe4eaf2, klingeL: 0x7b8798,
  zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, nagel: 0xfbdcc4, knopf: 0xe6e2d8,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xdfa67c, l: F.hautL, g: F.hautH }, hemd: { h: F.hemd, s: F.hemdS, r: 0xd6d3dc, l: F.hemdL, g: 0xffffff },
  hara: { h: F.hara, s: F.haraS, r: 0x317a3c, l: F.haraL, g: F.haraH }, hose: { h: F.hose, s: F.hoseS, r: 0x4d5062, l: F.hoseL, g: F.hoseH },
  stiefel: { h: F.stiefel, s: 0x0c0c10, r: 0x50536a, l: F.hoseL, g: F.hoseH }, sohle: { h: 0x3a3a44, s: 0x15151a, r: 0x5a5d70, l: 0x80849a, g: 0x9a9eb4 },
  haar: { h: F.haar, s: F.haarS, r: 0x49a660, l: F.haarL, g: F.haarH }, tuch: { h: F.tuch, s: 0x0b0b0e, r: 0x4d5062, l: F.tuchL, g: 0x8185a0 },
  gold: { h: F.gold, s: F.goldS, r: 0xc9962c, l: 0x6e4a10, g: 0xfff0a0 }, dmetall: { h: F.dmetall, s: 0x2a221c, r: 0x6a5e52, l: 0x1a1410, g: 0x9a8a78 },
  scheideW: { h: F.scheideW, s: 0xb4b4c2, r: 0xd6d6de, l: 0x8d8a9c, g: 0xffffff }, scheideS: { h: F.scheideS, s: 0x0e0e13, r: 0x565868, l: 0x6b6e84, g: 0x8a8ea6 },
  griffW: { h: 0xcfc9b6, s: 0x9a9486, r: 0xb8b2a0, l: 0x7a7466, g: 0xffffff }, griffS: { h: 0xe8e0c8, s: 0xa89f86, r: 0xcdc5ac, l: 0x7a7260, g: 0xffffff },
  klinge: { h: F.klinge, s: 0x9aa6b8, r: 0xc4cedc, l: F.klingeL, g: 0xffffff }, knopf: { h: F.knopf, s: 0xa9a6b4, r: 0xcfccd4, l: 0x7c798c, g: 0xffffff },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 228, unterarm: 212, oberschenkel: 372, unterschenkel: 356 };            // Knochenlängen (Zoro 1,78 m)
const OA = MASSE.oberarm, UA = MASSE.unterarm, OS = MASSE.oberschenkel, US = MASSE.unterschenkel, HG = 1.2;   // HG = Handgröße
const mix = (a, b, t) => a + (b - a) * t;
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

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
const FR = [9.4, 9.8, 9.3, 8.1];

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links
const MUND = {
  grinsen: { o: [[-34, 48, 1], [-14, 45], [8, 47], [30, 54], [46, 65, 1]], u: [[36, 49], [12, 35], [-12, 33], [-28, 39]], zahn: 'ganz' },   // schief: rechter Winkel hoch
  lachen: { o: [[-46, 60, 1], [-24, 54], [0, 52], [24, 54], [46, 60, 1]], u: [[40, 28], [22, 6], [0, 0], [-22, 6], [-40, 28]], zahn: 'oben', kiefer: 12 },
  zu: { linie: [[-26, 46], [-8, 43], [10, 43], [26, 46]] },
  ernst: { linie: [[-24, 43], [0, 45], [24, 42]] },
  wut: { o: [[-36, 44, 1], [-18, 54], [0, 56], [18, 54], [36, 44, 1]], u: [[38, 26, 1], [18, 22], [0, 21], [-18, 22], [-38, 26, 1]], zahn: 'ganz' },
  schrei: { o: [[-32, 50], [-16, 60], [0, 62], [16, 60], [32, 50]], u: [[34, 16], [20, -8], [0, -14], [-20, -8], [-34, 16]], zahn: 'oben', kiefer: 18 },
  traurig: { linie: [[-24, 37], [-8, 44], [8, 44], [24, 37]] },
  schreck: { o: [[-18, 46], [0, 54], [18, 46]], u: [[20, 24], [0, 10], [-20, 24]], kiefer: 8 },
  klein: { o: [[-20, 46, 1], [0, 47], [20, 46, 1]], u: [[13, 35], [0, 31], [-13, 35]] },
};
const GES = {
  grinsen: { mund: 'grinsen', auge: 'normal', offen: 0.62, zorn: 0.5, hoch: 0 }, neutral: { mund: 'zu', auge: 'normal', offen: 0.66, zorn: 0.2, hoch: 0 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.55, zorn: 0.85, hoch: -0.2 }, wut: { mund: 'wut', auge: 'normal', offen: 0.6, zorn: 1.3, hoch: -0.4 },
  schrei: { mund: 'schrei', auge: 'normal', offen: 0.7, zorn: 1.3, hoch: -0.3 }, traurig: { mund: 'traurig', auge: 'normal', offen: 0.46, zorn: -0.9, hoch: 0.2 },
  schreck: { mund: 'schreck', auge: 'normal', offen: 1.2, zorn: -0.3, hoch: 1 }, lachen: { mund: 'lachen', auge: 'bogen', offen: 0.6, zorn: 0, hoch: 0.6 },
};
// Schwerter an der rechten Hüfte (Bild links): [Stichblatt, Ende der Scheide] in Ruhe-Koordinaten, hängen am Becken. 2 = Wado Ichimonji (vorn)
const SW = [[[-160, 886], [-300, 404]], [[-141, 876], [-266, 380]], [[-121, 866], [-230, 356]]];

export function erstelleZoro(stil, { x = 540, y = 230, massstab = 1 } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'zoro'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  kn('becken', null, [0, 816]); kn('bauch', 'becken', [0, 908]); kn('brust', 'bauch', [0, 1030]); kn('hals', 'brust', [0, 1212]); kn('kopf', 'hals', [0, 1262]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 156, 1172]); kn('unterarm_' + X, 'oberarm_' + X, [s * 156, 1172 - OA]); kn('hand_' + X, 'unterarm_' + X, [s * 156, 1172 - OA - UA]);
    kn('oberschenkel_' + X, 'becken', [s * 56, 798]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 56, 798 - OS]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 56, 798 - OS - US]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0, zorn: 0.5 }, mund: 'grinsen', auge: 'normal', augeOffen: 0.62, traenen: 0,
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, arm: { L: 'hinter', R: 'hinter' }, armReihe: ['R', 'L'],
    bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0, halten: { L: false, R: false }, gezogen: false,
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
    const t = Math.min(1, Math.max(0, (p[1] - 846) / 195)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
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

  // ---------- Bein: schwarze Hose, in den Stiefel gesteckt ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const bn = rohr([h, k, f.p], [[0, 70], [0.3, 57], [0.5, 48], [0.56, 50], [0.62, 40], [0.8, 30], [1, 24]], 28, 0.2), r = T.form(bn.polys, C.hose, { d: 17 });
    const O = entlang(h, k, s), Q = entlang(k, f.p, s), li = -s;                                       // li: Seite zum Licht (Bild links)
    for (const [l, b] of [[[O(0.16, -46), O(0.25, -18), O(0.27, 10)], 12], [[O(0.3, -44), O(0.4, -22), O(0.42, -4)], 10], [[O(0.56, 48), O(0.62, 26), O(0.6, 6)], 11],
      [[O(0.8, -40), O(0.86, -16), O(0.84, 8)], 10], [[O(0.92, 42), O(0.96, 20), O(0.94, 2)], 9]]) T.falte(r, l, b, C.hose);
    T.linie([O(0.14, li * 40), O(0.4, li * 36), O(0.7, li * 30)], 5.5, F.hoseH, { ref: r });               // Glanz auf dem Oberschenkel
    T.linie([O(0.94, -18), O(0.99, -2), O(0.96, 16)], 2.6, F.hoseL, { ref: r });                          // Knie
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    T.form([kurve([[-41, -58], [-20, -62], [30, -61], [104, -58], [109, -66], [102, -75, 1], [-36, -75, 1], [-43, -68]].map(fp))], C.sohle, { d: 5, schraff: false, kontur: 6 });   // Sohle mit Absatz
    const schaft = kurve([Q(0.13, 50, 1), Q(0.3, 48), Q(0.6, 38), Q(0.88, 31), Q(1.0, 31), Q(1.0, -30), Q(0.88, -29), Q(0.6, -35), Q(0.3, -44), Q(0.13, -47, 1), Q(0.16, 0)]);
    const fuss = kurve([[-30, 14], [30, 14], [38, -12], [60, -28], [86, -38], [102, -48], [105, -60], [92, -66], [20, -66], [-34, -66], [-40, -52], [-34, -20]].map(fp));
    const b = T.form([schaft, fuss], C.stiefel, { d: 13 });
    T.linie([Q(0.19, 47), Q(0.215, 0), Q(0.19, -44)], 3, F.hoseL, { ref: b, a: 0.8, e: 0.8 });           // Stulpe
    T.linie([Q(0.25, li * 34), Q(0.5, li * 29), Q(0.8, li * 23)], 5, F.hoseH, { ref: b });               // Glanz am Schaft
    T.linie([Q(0.86, -24), Q(0.9, -2), Q(0.87, 22)], 2.6, F.hoseL, { ref: b }); T.linie([Q(0.94, -22), Q(0.975, 2), Q(0.95, 22)], 2.4, F.hoseL, { ref: b });   // Knöchelfalten
    T.linie([[56, -26], [70, -46], [69, -64]].map(fp), 2.6, F.hoseL, { ref: b }); T.linie([[74, -40], [92, -47]].map(fp), 5, F.hoseH, { ref: b });   // Zehenkappe, Glanz
    T.linie([[-36, -55], [20, -57], [100, -54]].map(fp), 2.2, F.hoseL, { ref: b, a: 0.8, e: 0.8 });
  }

  // ---------- Katana: ts = Stichblatt, u = Richtung zur Klinge/Scheide ----------
  function katana(ts, u, i, { scheide = true, griff = true, klinge = false, L = 500 } = {}) {
    const n = [-u[1], u[0]], P = (d, q = 0, e) => [ts[0] + u[0] * d + n[0] * q, ts[1] + u[1] * d + n[1] * q, e], rot = Math.atan2(n[1], n[0]), wado = i === 2;
    const li = n[0] * -0.8 + n[1] * 0.6 > 0 ? 1 : -1;                                                  // Seite zum Licht
    if (scheide) {
      const r = T.form([kapsel(P(6), P(L), 13, 11.5)], wado ? C.scheideW : C.scheideS, { d: 7, kontur: 5.5, schraff: false });
      T.clip(r, [P(3, -18), P(20, -18), P(20, 18), P(3, 18)], wado ? 0x2a2a2e : F.dmetall);            // Koiguchi (Mundstück)
      for (const d of [66, 86]) T.linie([P(d, -16), P(d, 16)], 3.6, F.gold, { ref: r, a: 1, e: 1 });
      T.linie([P(30, li * 6), P(L * 0.5, li * 6.5), P(L - 46, li * 6)], 3, wado ? 0xffffff : 0x8a8ea6, { ref: r });   // Glanzkante
      T.clip(r, [P(L - 30, -18), P(L + 16, -18), P(L + 16, 18), P(L - 30, 18)], F.dmetall);            // Kojiri (Endkappe)
      T.linie([P(L - 30, -15), P(L - 30, 15)], 2.6, 0x9a8a78, { ref: r, a: 1, e: 1 });
      const k = P(76, -15); T.form([ellipse(k[0], k[1], 7.5, 6, rot)], C.gold, { d: 2, kontur: 3, schraff: false });   // Kurikata
      if (!griff) { const o = P(3); T.flaeche([ellipse(o[0], o[1], 13.5, 5.5, rot)], { farbe: 0x0c0c10, kontur: 3 }); }   // leere Scheide: Öffnung
    }
    if (klinge) {
      const B = 540, r = T.form([kurve([P(2, -9, 1), P(B * 0.5, -15), P(B - 60, -12), P(B, -8, 1), P(B - 46, 5), P(B * 0.5, 4.5), P(2, 9, 1)])], C.klinge, { d: 4, kontur: 5, schraff: false });
      T.linie([P(14, -3), P(B * 0.5, -8.5), P(B - 44, -6)], 2.2, F.klingeL, { ref: r, a: 0.9, e: 0.3 });  // Grat
      T.linie([P(16, 5), P(B * 0.3, 2.5), P(B * 0.6, 1), P(B - 54, 1.5)], 2, 0xffffff, { ref: r });        // Härtelinie
      T.form([kapsel(P(3), P(14), 11, 11)], C.gold, { d: 2, kontur: 3, schraff: false });                // Habaki (Klingenzwinge)
    }
    if (griff) {
      const r = T.form([kapsel(P(-8), P(-182), 12.5, 11.5)], wado ? C.griffW : C.griffS, { d: 5, kontur: 5.5, schraff: false });
      for (let d = -14; d > -172; d -= 19) for (const q of [1, -1]) T.linie([P(d, -14 * q), P(d - 19, 14 * q)], 6.5, wado ? F.itoW : F.itoS, { ref: r, a: 1, e: 1 });   // Wicklung → Rauten
      T.form([kapsel(P(-3), P(-13), 13.5, 13.5)], C.gold, { d: 3, kontur: 3.6, schraff: false });      // Fuchi
      T.form([kapsel(P(-177), P(-189), 13, 11)], wado ? C.gold : C.dmetall, { d: 3, kontur: 3.6, schraff: false });   // Kashira (Knauf)
      const t = P(0), tr = T.form([ellipse(t[0], t[1], 28, 9, rot)], wado ? C.gold : C.dmetall, { d: 4, kontur: 5, schraff: false });   // Tsuba
      T.clip(tr, ellipse(t[0], t[1], 21.5, 5.6, rot), wado ? F.goldS : 0x7a6e62); T.clip(tr, ellipse(t[0], t[1], 18, 3.8, rot), wado ? F.gold : F.dmetall);
      for (const q of [-13, -4.5, 4.5, 13]) { const z = P(0, q); T.clip(tr, ellipse(z[0], z[1], 2.4, 1.5, rot), wado ? 0x7a5412 : F.gold); }
    }
  }
  const schwertLage = (i) => { const ts = an('becken', SW[i][0]), en = an('becken', SW[i][1]), l = Math.hypot(en[0] - ts[0], en[1] - ts[1]); return { ts, u: [(en[0] - ts[0]) / l, (en[1] - ts[1]) / l], l }; };
  function schwerter() { for (const i of [0, 1, 2]) { const { ts, u, l } = schwertLage(i); katana(ts, u, i, { L: l, griff: !(i === 2 && Z.gezogen) }); } }

  // ---------- Hand ----------
  const handP = (X) => { const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X]; return ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; }; };
  function hand(X, arm, armLinien) {
    const w = W['hand_' + X], g = HG * Z.handGr[X], c = Z.handBiegung[X], P = handP(X);
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    if (Z.hand[X] === 'weg') { armLinien(T.form(arm, C.haut, { d: 14 })); return; }                     // Hand steckt unter dem anderen Arm
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 14 });
    armLinien(ref);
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
  /** Gezogenes Schwert: liegt quer durch die Faust (hinter der Hand gezeichnet, Griff ganz umschlossen), Klinge an der Daumenseite. */
  function schwertInHand(X) {
    const P = handP(X), c = P([0, 30]), d = P([10, 30]), l = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1, u = [(d[0] - c[0]) / l, (d[1] - c[1]) / l];
    katana([c[0] + u[0] * 62, c[1] + u[1] * 62], u, 2, { scheide: false, klinge: true });
  }

  // ---------- Arm: Haut, kurzer Hemdärmel, Tuch am linken Oberarm ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    if (Z.halten[X]) schwertInHand(X);
    hand(X, rohr([a, e, h], [[0, 40], [0.1, 49], [0.25, 47], [0.36, 49], [0.46, 37], [0.518, 34], [0.62, 42], [0.76, 34], [0.93, 23.5], [1, 24]], 28, 0.3).polys, (r) => {
      const l = (p, w, f = F.hautL) => T.linie(p, w, f, { ref: r });
      l([O(0.56, -31), O(0.74, -19), O(0.88, -25)], 3.4); l([O(0.58, 30), O(0.72, 23), O(0.88, 23)], 2.8);   // Bizeps, Trizeps (rund)
      l([U(0.02, -15), U(0.05, 0), U(0.03, 15)], 3);                                                    // Ellbogen
      l([U(0.08, 19), U(0.3, 17), U(0.56, 4)], 3); l([U(0.62, -5), U(0.8, -4), U(0.92, -5)], 2.2); l([U(0.66, 6), U(0.8, 5), U(0.9, 6)], 2);   // Unterarm, Sehnen
      const z = X === 'R' ? 1 : -0.7; l([U(0.14, 24 * z), U(0.3, 27 * z), U(0.46, 22 * z)], 6.5, F.hautH); l([O(0.6, 30 * z), O(0.74, 32 * z)], 6, F.hautH);   // Glanz
    });
    const r = T.form([kurve([O(-0.14, 0), O(-0.11, 26), O(-0.03, 42), O(0.06, 51), O(0.15, 56), O(0.25, 58), O(0.4, 59), O(0.5, 61, 1), O(0.525, 20), O(0.52, -30), O(0.49, -56, 1), O(0.3, -52), O(0.12, -49), O(-0.04, -44), O(-0.13, -28)])], C.hemd, { d: 14 });
    T.linie([O(0.455, 60), O(0.48, 10), O(0.45, -55)], 2.6, F.hemdL, { ref: r, a: 0.8, e: 0.8 });       // Saum
    T.falte(r, [O(0.1, -42), O(0.2, -16), O(0.23, 12)], 11, C.hemd); T.falte(r, [O(0.3, 58), O(0.37, 38), O(0.37, 18)], 9, C.hemd); T.falte(r, [O(0.34, -50), O(0.4, -30), O(0.4, -12)], 8, C.hemd);
    if (X === 'L') {                                                                                    // schwarzes Kopftuch, außen geknotet
      const kp = O(0.69, 54), w = Z.wind * 14, k = T.form([locke(kp, [kp[0] + 30 + w, kp[1] - 66], 24, 0.14), locke(kp, [kp[0] + 54 + w, kp[1] - 36], 22, -0.1)], C.tuch, { d: 5, kontur: 5, schraff: false });
      T.linie([[kp[0] + 8, kp[1] - 14], [kp[0] + 20 + w * 0.5, kp[1] - 40]], 2.2, F.tuchL, { ref: k });
      const t = T.form([kurve([O(0.6, 53, 1), O(0.69, 56), O(0.78, 53, 1), O(0.79, 0), O(0.78, -51, 1), O(0.69, -54), O(0.6, -52, 1), O(0.59, 0)])], C.tuch, { d: 9, kontur: 5.5 });
      T.linie([O(0.655, 48), O(0.675, 0), O(0.655, -46)], 2.4, F.tuchL, { ref: t }); T.linie([O(0.73, 46), O(0.745, 4), O(0.73, -40)], 2.2, F.tuchL, { ref: t });
      T.form([ellipse(kp[0] + 3, kp[1] - 2, 14, 13)], C.tuch, { d: 4, kontur: 5, schraff: false });     // Knoten
    }
  }

  // ---------- Rumpf: Hals, Hemd, Haramaki, Hose ----------
  function koerper() {
    const at = Z.atem * 5, k = W.kopf;
    const hr = T.form([kurve(R([[-54, 1272], [54, 1272], [56, 1234], [90, 1212], [34, 1144], [0, 1128], [-34, 1144], [-90, 1212], [-56, 1234]]))], C.haut, { d: 16 });   // Hals und Brustansatz
    const ks = kurve([[-80, 60], [-66, 6], [-40, -30], [0, -44], [44, -36], [78, 0], [88, 60]]).map(([u, v]) => { const q = dreh([u * KG, v * KG], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);                                             // Kinnschatten auf dem Hals
    T.clip(hr, ab(0), F.hautS); T.clip(hr, ab(12), 0x3a1a18, { muster: 2 }); T.clip(hr, ab(26), F.hautS);
    for (const s of [-1, 1]) { T.linie(R(sp([[34, 1262], [22, 1224], [8, 1194]], s)), 3, F.hautL, { ref: hr }); T.linie(R(sp([[8, 1180], [24, 1186], [40, 1194]], s)), 3.4, F.hautL, { ref: hr }); }   // Halsmuskel, Schlüsselbein
    T.linie(R([[0, 1176], [1, 1156], [0, 1142]]), 3, F.hautL, { ref: hr });
    const h = [[0, 1140, 1], [24, 1184], [54, 1232, 1], [98, 1222], [148, 1214], [188, 1196], [207, 1164], [205, 1124], [186, 1090], [166 + at, 1062], [138 + at * 0.6, 992], [114, 922], [110, 866], [114, 832, 1]];
    const r = T.form([kurve(R([...h, ...sp(h.slice(1), -1).reverse()]))], C.hemd, { d: 20 });
    const l = (p, w, f = F.hemdL, o = {}) => T.linie(R(p), w, f, { ref: r, ...o }), fa = (p, w) => T.falte(r, R(p), w, C.hemd);
    for (const s of [-1, 1]) {
      l(sp([[13, 1136], [38, 1180], [67, 1224]], s), 2.6, F.hemdL, { a: 0.9, e: 0.9 });               // Kragenblende
      fa(sp([[8, 1094], [40, 1076 - at], [86, 1080 - at], [124, 1106]], s), 9);                        // Brustmuskel zeichnet sich ab
      fa(sp([[160, 1094], [142, 1068], [134, 1038]], s), 11); fa(sp([[128, 1004], [106, 980], [98, 952]], s), 10);
      l(sp([[14, 1012], [36, 1009]], s), 2.6); l(sp([[46, 1046], [50, 1000], [46, 966]], s), 2.6);     // Bauchmuskeln unter dem Stoff
    }
    fa([[-112, 1000], [-92, 984]], 8); fa([[66, 1180], [100, 1150], [108, 1126]], 9);
    l([[0, 1060], [2, 1010], [0, 964]], 2.8);
    l([[-13, 1132], [-13, 1066], [13, 1066], [13, 1132]], 2.4, F.hemdL, { a: 0.9, e: 0.9, n: 1 });     // Knopfleiste
    for (const v of [1120, 1098, 1076]) {                                                              // drei Knöpfe am Kragen
      const p = rumpf([0, v]), kf = T.form([ellipse(p[0], p[1], 6.5, 6.5)], C.knopf, { d: 2.4, kontur: 2.8, schraff: false });
      for (const q of [-1.8, 1.8]) T.clip(kf, ellipse(p[0] + q, p[1], 1, 1), 0x6a6878);
    }
  }
  /** Schulterstück des Hemds: liegt über dem Ärmelansatz, damit zwischen Brust und Schulter kein Konturstrich steht. */
  function schulterStueck(s) {
    const X = s > 0 ? 'L' : 'R', haengt = Math.abs(W['oberarm_' + X].a - W.brust.a) < 0.45;      // nur beim hängenden Arm läuft die Kontur über den Deltamuskel weiter
    T.flaeche([kurve(R([[s * 100, 1218], [s * 148, 1211], [s * 186, 1193], [s * 203, 1164], [s * 201, 1126], [s * 176, 1100], [s * 140, 1110], [s * 112, 1150]]))], { farbe: F.hemd, kontur: 0 });
    T.linie(R(haengt ? [[s * 60, 1231], [s * 98, 1224], [s * 148, 1216], [s * 188, 1198], [s * 208, 1168], [s * 213, 1138]] : [[s * 60, 1231], [s * 98, 1224], [s * 148, 1216], [s * 186, 1200]]), 7, TINTE, { a: 1, e: 0.35 });
  }
  function haramaki() {
    const r = T.form([kurve(R([[-118, 964, 1], [-60, 957], [0, 955], [60, 957], [118, 964, 1], [123, 910], [120, 850, 1], [60, 841], [0, 839], [-60, 841], [-120, 850, 1], [-123, 910]]))], C.hara, { d: 17 });
    for (const v of [946, 929, 912, 895, 878, 862]) T.linie(R([[-124, v + 6], [-60, v], [0, v - 2], [60, v], [124, v + 6]]), 2.4, F.haraL, { ref: r, a: 0.9, e: 0.9 });   // Strickrippen
    T.linie(R([[-104, 950], [-56, 944], [-14, 942]]), 5, F.haraH, { ref: r }); T.linie(R([[-108, 900], [-106, 872]]), 5, F.haraH, { ref: r });
    T.falte(r, R([[104, 952], [86, 924], [90, 884]]), 10, C.hara); T.falte(r, R([[-40, 956], [-30, 930], [-34, 904]]), 8, C.hara);
  }
  const BUND = [[-112, 868, 1], [0, 860], [112, 868, 1], [121, 826], [125, 790], [70, 744], [18, 716], [0, 712], [-18, 716], [-70, 744], [-125, 790], [-121, 826]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    const l = (q, w, f = F.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[2, 846], [5, 780], [1, 714]], 3.4, F.hoseS); l([[9, 846], [11, 786], [6, 740]], 2.2);           // Hosenschlitz
    for (const s of [-1, 1]) { l(sp([[60, 836], [72, 806], [108, 792]], s), 3); l(sp([[16, 756], [42, 766], [64, 784]], s), 2.6); }
    l([[-104, 832], [-98, 800], [-84, 776]], 5, F.hoseH);
  }

  // ---------- Kopf ----------
  const KG = 1.06;                                                                                     // Kopfgröße
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 9 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 9], wd, k);
  function kopfHinten() {                                                                              // kurze Stacheln hinter den Ohren und am Hinterkopf
    const l = [[[-62, 190], [-116, 186], 40, 0.12], [[-66, 164], [-112, 146], 36, 0.1], [[-66, 140], [-100, 110], 30, 0.08],
      [[62, 190], [118, 190], 40, -0.12], [[66, 164], [114, 150], 36, -0.1], [[66, 140], [102, 114], 30, -0.08]];
    const h = ([u, v]) => H([u - si * 30, v]);
    T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 160, 82, 90).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
  }
  const SPITZEN = [[-1.72, 6], [-1.42, -8], [-1.14, 12], [-0.86, -2], [-0.58, 18], [-0.3, 2], [-0.03, 22], [0.25, 4], [0.53, 16], [0.82, -6], [1.1, 12], [1.4, -8], [1.7, 6]];   // [Winkel von oben, Zusatzlänge]
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                         // Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[70, 134], [86, 144], [98, 134], [97, 110], [87, 90], [74, 92]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[79, 132], [90, 132], [89, 112], [81, 104]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 14 + (MUND[Z.mund]?.kiefer ?? 0);                                           // kantiger Kiefer, V-förmig zum schmalen Kinn
    const um = [[0, -4 - kf], [15, -3 - kf], [35, 6 - kf * 0.8], [57, 31 - kf * 0.4], [70, 58], [78, 100], [81, 145], [78, 192], [50, 228], [0, 236]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    for (const s of [-1, 1]) l([[s * 68, 70], [s * 62, 56], [s * 52, 44]], 2.8, F.hautL);              // Wangenknochen
    for (const s of [-1, 1]) auge(s);
    T.clip(r, kurve([[3, 76], [13, 86], [19, 72], [9, 67]].map((p) => G(p, 8))), F.hautS);             // Nasenschatten
    T.linie([[3, 118], [8, 100], [13, 85], [4, 76], [-6, 79]].map((p) => G(p, 8)), 4.4, TINTE, { ref: r, a: 0.1, e: 0.3 });   // gerade, kantige Nase
    mundZeichnen(l, r);
    const fr = [[[-64, 198], [-73, 156], 28, 0.1], [[-43, 202], [-47, 168], 26, -0.08], [[-20, 204], [-27, 172], 26, 0.1], [[4, 204], [1, 162], 28, 0.08], [[28, 204], [33, 174], 26, -0.1],
      [[50, 202], [57, 164], 26, -0.1], [[68, 196], [78, 154], 26, -0.1], [[-78, 190], [-80, 134], 20, 0.05], [[78, 190], [81, 134], 20, -0.05]];   // Stirnsträhnen und Koteletten
    const ob = SPITZEN.map(([w, z], i) => [[Math.sin(w) * 60, 196 + Math.cos(w) * 36], [Math.sin(w) * (106 + z), 198 + Math.cos(w) * (74 + z)], 46, i % 2 ? 0.1 : -0.1]);
    const hp = ([q, z], b) => H([q + si * (Math.abs(b[0]) < 60 ? 40 : 10), z]);
    const masse = kurve([[-83, 178], [-89, 208], [-74, 240], [-40, 257], [0, 262], [40, 257], [74, 240], [89, 208], [83, 178], [60, 192], [30, 198], [0, 199], [-30, 198], [-60, 192]]).map((p) => H([p[0] + si * 24, p[1]]));
    const hr = T.form([...[...ob, ...fr].map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map((p) => hp(p, b))), masse], C.haar, { kontur: 4.6, d: 9, schraff: false });
    SPITZEN.forEach(([w, z], i) => { if (i % 2) T.linie([[Math.sin(w + 0.12) * 44, 200 + Math.cos(w + 0.12) * 26], [Math.sin(w + 0.1) * (88 + z), 198 + Math.cos(w + 0.1) * (60 + z)]].map((p) => H([p[0] + si * 24, p[1]])), 3.2, F.haarL, { ref: hr }); });
    for (const [a, b] of [[[-34, 200], [-37, 184]], [[16, 202], [15, 182]], [[60, 198], [64, 180]]]) T.linie([a, b].map((p) => H([p[0] + si * 30, p[1]])), 2.8, F.haarL, { ref: hr });
    T.linie([[-70, 226], [-50, 246], [-20, 256]].map((p) => H([p[0] + si * 24, p[1]])), 7, F.haarH, { ref: hr }); T.linie([[-84, 200], [-80, 214]].map((p) => H([p[0] + si * 24, p[1]])), 5, F.haarH, { ref: hr });   // Glanzbogen
    ohrringe();
  }
  function ohrringe() {                                                                                // drei goldene Tropfen am linken Ohr (Bild rechts), Ring durchs Ohrläppchen
    const o = ([u, v]) => P([u - si * 24, v]), sw = Z.wind * 5;
    [[78, 96, 44], [87, 93, 49], [96, 96, 44]].forEach(([u, v, len], i) => {
      const ring = T.flaeche([ellipse(u, v + 1, 5.2, 6).map(o)], { farbe: F.gold, kontur: 2.6 }); T.clip(ring, ellipse(u, v + 1, 2.2, 3).map(o), F.haut);
      const t = T.form([tropfen(u, v - 3, len, 6.6).map(([a, b]) => o([a + (i - 1) * 2.5 * (v - 3 - b) / len + sw * (v - 3 - b) / len, b]))], C.gold, { d: 3, kontur: 3.2, schraff: false });
      T.clip(t, ellipse(u - 2 + (i - 1) * 2, v - len + 8, 1.6, 3).map(o), 0xffffff);
    });
  }
  function auge(s) {
    const cx = s * 37, cy = 120, { hoch, zorn } = Z.braue, by = 151 + hoch * 10, zn = zorn * 9, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 28, by - 8 - zn], [cx - s * 5, by + 2 - zn * 0.3], [cx + s * 19, by + 5 + zn * 0.3], [cx + s * 33, by - 3 + zn * 0.5]]), 6.5, TINTE, { a: 0.9, e: 0.15 });   // dünne, kantige Braue
    if (Z.auge === 'bogen') { T.linie(g([[cx - 24, cy - 4], [cx - 13, cy + 7], [cx, cy + 10], [cx + 13, cy + 7], [cx + 24, cy - 4]]), 6.5, TINTE, { a: 0.35, e: 0.35 }); return; }   // lachend zu
    const of = Z.lid * Z.augeOffen, M = ([u, v, e]) => G([cx + s * u * 0.92, cy + v * 0.92, e]), m = (q) => q.map(M);   // schmales, hartes Auge (u: − Nase, + außen)
    if (of < 0.08) { T.linie(m([[-24, -2], [0, -7], [26, -1]]), 6, TINTE, { a: 0.3, e: 0.5 }); return; }
    const o = 20 * of, un = 7 + 3 * of, z = Math.max(0, zorn) * 4, ir = of > 1 ? 8.5 : 10.5, px = Z.blick[0] * s * 8, py = Z.blick[1] * 6 + 1;
    const a = T.flaeche([kurve(m([[-25, -3, 1], [-10, o * 0.75 - z], [8, o], [22, o * 0.7], [30, 2, 1], [16, -un], [-4, -un * 0.9]]))], { farbe: 0xfffcf4, kontur: 0 });
    const k = (dx, dy, rx, ry, f) => T.clip(a, m(ellipse(px + dx, py + dy, rx, ry)), f);
    k(0, 0, ir, ir * 1.08, 0x101310); k(0, 0, ir - 2, ir * 1.08 - 2, 0x33443c); k(0, -ir * 0.3, ir - 3.4, ir * 0.6, 0x6b8076); k(0, 0, ir * 0.42, ir * 0.46, 0x08080a);
    T.clip(a, kurve(m([[-30, 30, 1], [34, 30, 1], [30, o * 0.45], [6, o * 0.68], [-24, o * 0.3]])), 0x2a1c30, { alpha: 0.3 });   // Lidschatten
    k(-3.4 * s, 4, 2.6, 3, 0xffffff);
    T.linie(m([[-27, -4], [-10, o * 0.75 - z + 1.5], [8, o + 1.5], [23, o * 0.7 + 1.5], [33, 0]]), 7, TINTE, { a: 0.45, e: 0.35 });   // kräftiger Lidstrich
    T.linie(m([[31, 1], [18, -un], [4, -un - 1]]), 3, TINTE, { a: 0.9, e: 0.1 });
    T.linie(m([[-14, o + 7 - z], [6, o + 10], [24, o * 0.8 + 7]]), 2.4, F.hautL);
  }
  function mundZeichnen(l, kr) {
    let M = MUND[Z.mund] ?? MUND.grinsen; const m = Z.mundAuf, strich = !!M.linie;
    if (Z.mund !== 'lachen' && Z.mund !== 'schrei') l([[-9, 22 - m * 20], [2, 20 - m * 20], [11, 23 - m * 20]], 3, F.hautL);   // Kinnfalte
    if (strich) { if (m < 0.06) { l(M.linie, 5); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 24, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], x0 = o[0][0], x1 = o[o.length - 1][0], c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      T.linie([[x0 + 3, o[0][1] - 2], [mix(x0, x1, 0.35), mix(oy, uy, 0.5)], [mix(x0, x1, 0.7), mix(oy, uy, 0.4) + (o[o.length - 1][1] - o[0][1]) * 0.25], [x1 - 3, o[o.length - 1][1] - 2]].map((p) => G(p)), 2.8, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [0.16, 0.3, 0.44, 0.58, 0.72, 0.86]) T.linie([G([mix(x0, x1, t), oy + 22]), G([mix(x0, x1, t) * 0.96, uy - 6])], 2.2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-24, uy - 14], [0, uy + 12 + m * 6], [24, uy - 14], [0, uy - 26]], F.zunge);
      if (M.zahn) c([...o.map(([a, v]) => [a, v + 14]), [x1, o[0][1] - 9], [x1 * 0.55, oy - 12], [0, oy - 15], [x0 * 0.55, oy - 12], [x0, o[0][1] - 9]], F.zahn);
    }
    if (Z.mund === 'grinsen') l([[51, 73], [57, 64], [54, 55]], 3.8);                                  // Falte am hochgezogenen Mundwinkel
    if (Z.mund === 'lachen') for (const s of [-1, 1]) l([[s * 50, 70], [s * 57, 62], [s * 56, 52]], 3.8);
    if (Z.mund === 'wut' || Z.mund === 'schrei') for (const s of [-1, 1]) T.linie([[s * 9, 146], [s * 5, 138], [s * 10, 131]].map((p) => G(p)), 2.6, F.hautL, { ref: kr });   // Zornfalten
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => Z.armReihe.filter((X) => Z.arm[X] === o);
    for (const X of lage('ganz_hinten')) arm(X);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);                                 // größere Zahl = weiter vorn
    koerper(); hosenVorn(); haramaki();
    for (const X of lage('hinter')) arm(X);
    for (const s of [-1, 1]) schulterStueck(s);
    schwerter();
    kopfVorn();
    for (const X of lage('vor')) { arm(X); schulterStueck(X === 'L' ? 1 : -1); }
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'zoro_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n]; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; },
    /** Hand X (Handgelenk) zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const [t1, t2] = ik(W['oberarm_' + X].p, ziel, OA, UA, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    /** Fuß X (Knöchel) zum Punkt. */
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, OS, US, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    /** Punkt auf dem Griff von Schwert i (0, 1 schwarz, 2 Wado), d Pixel vom Stichblatt; h = Richtung zum Griffende. */
    griff(i, d) { fk(); const { ts, u } = schwertLage(i); return { p: [ts[0] - u[0] * d, ts[1] - u[1] * d], h: [-u[0], -u[1]] }; },
    /** Handgelenk-Ziel, damit die Faustmitte von Hand X bei Handwinkel a auf Punkt p liegt. */
    faustAuf(X, p, a) { const g = HG * Z.handGr[X] * 30; return [p[0] - g * Math.sin(a), p[1] + g * Math.cos(a)]; },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); POSEN[n](fig, Z, K); return fig; },
  };
  return fig;
}

function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 816, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, armReihe: ['R', 'L'], handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, halten: { L: false, R: false }, gezogen: false });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
export const POSEN = {
  stehen(fig) { fig.stelle('L', [92, 70]).stelle('R', [-92, 70]).greife('L', [216, 762], 0.1).greife('R', [-240, 774], -0.16); },
  griff(fig, Z, K) {                                                    // rechte Hand umschließt den Griff des Wado Ichimonji an der Hüfte
    K.becken.position.set(8, 812, 0); K.becken.rotation.z = 0.03; K.brust.rotation.z = -0.04; K.kopf.rotation.z = -0.05;
    fig.stelle('L', [122, 70]).stelle('R', [-84, 70]).greife('L', [214, 766], 0.1);
    const g = fig.griff(2, 98), a = Math.atan2(g.h[1], g.h[0]);
    fig.greife('R', fig.faustAuf('R', g.p, a), a); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor';
  },
  gezogen(fig, Z, K) {                                                  // Wado Ichimonji gezogen: linke Hand hält es aufrecht, Scheide an der Hüfte ist leer
    K.becken.position.set(-6, 806, 0); K.brust.rotation.z = 0.05; K.kopf.rotation.z = 0.04;
    fig.stelle('L', [150, 70]).stelle('R', [-110, 70]).greife('R', [-252, 792], -0.2);
    fig.greife('L', [340, 1010], 1.47, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.daumen.L = -1; Z.arm.L = 'vor'; Z.halten.L = true; Z.gezogen = true;
  },
  verschraenkt(fig, Z, K) {                                             // Arme verschränkt: linke Hand steckt unter dem rechten Unterarm, rechte Hand liegt auf dem linken Oberarm
    K.brust.rotation.z = 0.02; K.kopf.rotation.z = -0.04;
    fig.stelle('L', [104, 70]).stelle('R', [-104, 70]);
    fig.greife('L', [-80, 975]); Z.hand.L = 'weg'; fig.greife('R', [70, 1050], 1.62); sanft(K, 'R'); Z.hand.R = 'locker';
    Z.arm = { L: 'vor', R: 'vor' }; Z.armReihe = ['L', 'R'];
  },
};
