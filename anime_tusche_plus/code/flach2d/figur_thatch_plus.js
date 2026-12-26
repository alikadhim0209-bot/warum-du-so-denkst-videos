// figur_thatch_plus.js – Thatch (One Piece, Fan-Figur), Aces Freund auf Whitebeards Schiff, im „Stil 3 Tusche Plus“ (25.12.2026). Für den Film „aceleben01“.
// Aufruf: erstelleThatch(stil, { x, y, massstab, stiefel }). Gleiche Bedienung wie Ruffy/Ace/Shanks
//   (POSEN, GRENZEN, MASSE, pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere).
// BAUWEISE: Baukasten hilf_mensch_plus.js (baueMensch: Skelett, Beine, Kopf, Gesicht wie Shanks). Eigen in dieser Datei: Kopfwerte, Haartolle,
//   Kinnbart, Narbe, Kochjacke, Halstuch, Stiefel, Arme und Hände (damit der ferne Arm beim Gehen hinter dem Körper liegt und das Fass
//   zwischen Bauch und Händen sitzt – der Baukasten kann beides nicht), Posen, Gesichter.
// MASSSTAB: Skelett mit Shanks-Maßen (Oberarm 250, Unterarm 232, Oberschenkel 406, Unterschenkel 394, Knöchel 84), das Wurzel-Objekt wird
//   um SK = 1,95 / 1,99 = 0,98 verkleinert. Echt 1,95 m (angenommen) = HOEHE_PX 1658 px (850 px je Meter). Im Bild: Scheitel rund 1627 px,
//   mit Haartolle rund 1750 px (im Probebild gemessen). Film-Maßstab 1 (wie Ace). Ace daneben: Hutspitze im selben Bild rund 1707 px.
// MERKMALE (das Wiki war beim Bau nicht erreichbar → alles nach dem Steckbrief anime-aceleben01/figuren_neu.md Abschnitt 7 und aus dem
//   Gedächtnis; als „angenommen“ zu lesen): breiter, freundlicher Kopf mit kräftigem Kinn. Große braune Haartolle: eine dicke Rolle, die nach vorn über der Stirn
//   steht (von vorn sieht man ihr rundes Ende mit Wirbel; dreht sich der Kopf, wandert sie zur Seite), die Seiten sind glatt nach hinten gekämmt. Kleiner dunkler Kinnbart. Kurze genähte Narbe am linken Auge
//   (Bild rechts). Runde braune Iris-Augen, breites Lächeln. Normal kräftig, leichte Rundung am Bauch. Weiße Kochjacke (zweireihig,
//   acht Knöpfe, Klappe nach Bild rechts), weiße Hose, gelbes Halstuch mit Knoten und zwei Zipfeln, dunkelbraune Stiefel
//   (angenommen: die Hose steckt in den Stiefeln; mit stiefel: 'kurz' liegt die Hose darüber).
// OPTION: stiefel: 'hoch' (Standard, Schaft über der Hose) | 'kurz' (Hose über dem Stiefel, nur der Schuh ist zu sehen).
// GESICHTER: standard (breites Lächeln), laecheln (dasselbe, damit gefuehl(fig, 'froh') das Lächeln nimmt), lachen (Augen als Bögen,
//   Mund weit auf), neutral, ernst, wut, traurig, schreck.
// POSEN: stehen (locker, Arme nicht spiegelgleich), frucht_hoch (die rechte Hand = Bild links hält etwas neben dem Kopf hoch, Ellbogen
//   außen, die linke Faust in der Hüfte, Blick zur Hand), fass_tragen (ein Fass fest in beiden Händen vor dem Bauch, Z.fass = 1).
// ZUSTAND (je Bild NACH der Grundhaltung setzen): Z.fass 0 | 1 (die Figur zeichnet das Fass selbst, zwischen Jacke und Händen),
//   Z.hand.L/R = 'locker' | 'offen' | 'faust' | 'halten' (Hand von hinten gesehen, Finger leicht gekrümmt um etwas Rundes),
//   Z.arm.L/R = 'hinter' | 'vor' | 'ganz_hinten', Z.wind / Z.windY (Tolle, Tuchzipfel), dazu wie überall lid, mundAuf, blick, dreh, braue, bein, fuss.
// IM FILM: fig.trageFass() nach gehen()/ruhe() aufrufen (legt beide Hände ans Fass und schaltet Z.fass ein).
//   fig.hebeFrucht(k) nach ruhe() aufrufen, k = 0 … 1 (0 = Arm hängt, 1 = wie die Pose frucht_hoch). Die Hand geht außen am Körper hoch.
//   NICHT posenFolge von 'stehen' nach 'frucht_hoch' nehmen: Dabei wandert die Hand vor den Bauch (geprüft, sieht falsch aus).
//   Die dunkle Frucht ist ein eigenes Ding auf einer Ebene UNTER der Figur:
//   halten(fig, 'R', d.halter, { faust: false, versatz: [0, 98], winkel: -fig.punkte().hand_R.a - 0.1 })  → die Frucht bleibt aufrecht,
//   die Hand greift sie von unten, die Finger liegen vorn auf der Frucht (Frucht rund 190 bis 200 Figur-Pixel breit).
// RÜCKSICHT (Steckbrief 7.11): Mit dieser Figur wird kein Sturz und kein Liegen gezeigt. Es gibt hier keine Pose dafür.
// FARBEN: siehe C (je Material 5 Töne: h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz).
import { baueMensch, B, sanft, kurve, ellipse, rohr, kapsel, TINTE, GRENZEN as GRENZEN0, MASSE as MASSE0 } from './hilf_mensch_plus.js';

export const SK = 1.95 / 1.99, HOEHE_PX = 1658, FILM_MASSSTAB = 1;
/** Maße des Skeletts im Bauraum (vor SK): scheitel = Schädel oben, tolle = höchster Punkt der Haare */
export const MASSE = { ...MASSE0, scheitel: 1660, tolle: 1786 };
export const GRENZEN = { ...GRENZEN0 };

// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
export const C = {
  haut: { h: 0xf0c49c, s: 0xcc8d62, r: 0xdea97f, l: 0x8a4a2c, g: 0xfde0c4 },
  haar: { h: 0x7a4a26, s: 0x482d1d, r: 0x643d1f, l: 0x2a1a14, g: 0xc9a070 },
  weiss: { h: 0xf8f6f0, s: 0xbac2d4, r: 0xdde2ec, l: 0x74809a, g: 0xffffff },
  tuch: { h: 0xe8c23c, s: 0xb08a26, r: 0xcfa832, l: 0x5c4a16, g: 0xf8e8a8 },
  stiefel: { h: 0x3a2a22, s: 0x1c1410, r: 0x6a5a52, l: 0x85756c, g: 0xa09088 },
  holz: { h: 0x9a6a38, s: 0x5e3c1c, r: 0x7e5428, l: 0x3c2410, g: 0xcfa468 },
  eisen: { h: 0x474c56, s: 0x25282f, r: 0x5c626e, l: 0x15171c, g: 0x98a0ae },
};
export const F = {
  haut: C.haut.h, hautS: C.haut.s, hautL: C.haut.l, hautH: C.haut.g, nagel: 0xfbdcc4, haar: C.haar.h, haarL: C.haar.l, haarG: C.haar.g,
  braue: 0x4a2c1a, bart: 0x2a1a14, bartG: 0x5a3c26, stoppel: 0x482d1d, narbe: 0x9a3a30, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e,
};

// Gesichter: wie im Baukasten, dazu 'laecheln' (gleich standard). offen = Lidöffnung, zorn/hoch = Brauen
export const GES = {
  standard: { mund: 'laecheln', auge: 'normal', offen: 0.8, zorn: 0, hoch: 0.2 }, laecheln: { mund: 'laecheln', auge: 'normal', offen: 0.8, zorn: 0, hoch: 0.2 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 0.8, zorn: 0, hoch: 0.7 }, neutral: { mund: 'zu', auge: 'normal', offen: 0.78, zorn: 0, hoch: 0 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.74, zorn: 0.7, hoch: -0.3 }, wut: { mund: 'wut', auge: 'normal', offen: 0.82, zorn: 1.2, hoch: -0.45 },
  traurig: { mund: 'traurig', auge: 'normal', offen: 0.64, zorn: -1, hoch: 0.25 }, schreck: { mund: 'schreck', auge: 'normal', offen: 1.3, zorn: -0.4, hoch: 1 },
};
// Unterkante des Munds und Kieferweg je Mundform im Baukasten (für den Kinnbart, der unter dem Mund sitzt und mit dem Kinn mitgeht)
const MUND_U = { laecheln: 30, lachen: -2, wut: 19, hohn: 28, schreck: 9, klein: 31 }, KIEFER = { lachen: 12, schreck: 8 }, STRICH = ['zu', 'ernst', 'traurig'];

// ---------- Hände (Formen wie Shanks; 'halten' ist neu: Finger leicht gekrümmt, Daumen abgespreizt) ----------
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
  halten: { fl: [[-19, -8], [-30, 20], [-32, 48], [-14, 62], [14, 62], [30, 46], [27, 14], [18, -8]],
    f: [[[22, 52], [31, 72], [34, 87], [32, 98]], [[8, 58], [12, 81], [12, 96], [8, 106]], [[-8, 57], [-13, 79], [-14, 94], [-11, 104]], [[-23, 50], [-32, 67], [-35, 80], [-33, 90]]],
    d: [[21, 12], [45, 28], [57, 48]] },
};
const FR = [9.4, 9.8, 9.3, 8.1], HG = 1.3;
const AERMEL = [[0, 48], [0.12, 51], [0.3, 47], [0.5, 42], [0.57, 42], [0.72, 44], [0.9, 41], [1, 41]];

function hand(c, X, arm) {
  const { T, C: K, F: f0, W, Z, dreh } = c, s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], cb = Z.handBiegung[X];
  const Pp = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
  const el = (p, a, b = a) => { const q = Pp(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
  const Hh = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = Hh.f.map((f) => f.map(([a, b], j) => [a + cb * j * j * 2.2, b]));
  const ref = T.form([...arm, kurve(Hh.fl.map(Pp))], K.haut, { d: 14 });
  const teil = (pl) => T.form(pl, K.haut, { kontur: 4.6, d: 5.5, schraff: false });
  for (const i of [3, 2, 1, 0]) {
    const f = fi[i], q = f.map(Pp), r = FR[i] * g, [bx0, by] = f[0];
    const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
    if (faust) T.linie([[bx0 - 6, by + 5], [bx0, by + 9], [bx0 + 6, by + 5]].map(Pp), 2.6, f0.hautL, { ref: fr });
    else { for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(Pp), 2.2, f0.hautL, { ref: fr }); T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), f0.nagel); }
    T.clip(ref, el([bx0, by - 4], 10.5, 8), f0.haut);
    if (!faust) T.linie([[bx0 - 5, by - 2], [bx0, by + 1], [bx0 + 5, by - 2]].map(Pp), 2.4, f0.hautL);
    if (!faust && i) T.linie([[bx0 * 0.55, 22], [bx0 * 0.85, 40]].map(Pp), 2, f0.hautL);
  }
  const d = Hh.d.map(Pp), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
  T.clip(ref, el([Hh.d[0][0] - 5, Hh.d[0][1] + 1], 13), f0.haut);
  T.linie([[Hh.d[1][0] - 7, Hh.d[1][1] - 2], [Hh.d[1][0], Hh.d[1][1] + 1], [Hh.d[1][0] + 7, Hh.d[1][1] - 2]].map(Pp), 2.2, f0.hautL, { ref: dr });
}
/** Arm mit Jackenärmel, Manschette mit Knopf und Hand. naht = Fläche ohne Kontur an der Ärmelnaht (nur, wenn der Arm vor der Jacke liegt). */
function arm(c, X, naht = true) {
  const { T, C: K, W, R, entlang } = c, s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s);
  const hs = [e[0] + (h[0] - e[0]) * 0.86, e[1] + (h[1] - e[1]) * 0.86];
  hand(c, X, [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 24, 23)]);
  const b = rohr([a, e, hs], AERMEL, 28, 0.3), r = T.form(b.polys, K.weiss, { d: 17 }), q = (v) => v * s;
  for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 13], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 12], [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 11],
    [[b.an(0.36, q(-0.9)), b.an(0.4, q(-0.4))], 9], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 10]]) T.falte(r, l, w, K.weiss);
  const bd = T.form([kurve([U(0.79, -45, 1), U(0.79, 45, 1), U(0.875, 42, 1), U(0.875, -42, 1)])], K.weiss, { d: 9, kontur: 5.5, schraff: false });
  T.linie([U(0.806, -40), U(0.81, 0), U(0.806, 40)], 2.4, K.weiss.l, { ref: bd, a: 0.8, e: 0.8 });
  T.form([ellipse(...U(0.836, 26).slice(0, 2), 7, 7)], K.weiss, { d: 2, kontur: 3.2, schraff: false });
  if (!naht) return;
  const n = T.flaeche([kurve(R([[s * 104, 1366], [s * 150, 1356], [s * 156, 1262], [s * 136, 1236], [s * 108, 1262]]))], { farbe: K.weiss.h, kontur: 0 });
  T.falte(n, R([[s * 150, 1280], [s * 132, 1262], [s * 118, 1236]]), 9, K.weiss);
}

// ---------- Stiefel über der Hose (Schaft bis zur Mitte des Unterschenkels) ----------
function stiefel(c) {
  const { T, C: K, W, Z, dreh } = c;
  for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) {
    const X = s > 0 ? 'L' : 'R', k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * 1.14, v * 1.14], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const a = [k[0] + (f.p[0] - k[0]) * 0.5, k[1] + (f.p[1] - k[1]) * 0.5];
    const sh = rohr([a, f.p], [[0, 63], [0.14, 59], [0.6, 51], [1, 48]], 16, 0.2);
    const schuh = kurve([[-32, 16, 1], [24, 16, 1], [38, -8], [72, -24], [102, -36], [110, -54], [102, -72, 1], [-36, -72, 1], [-44, -48]].map(fp));
    const rs = T.form([...sh.polys, schuh], K.stiefel, { d: 12 });
    T.form([kurve([sh.an(0, -1.06), sh.an(0, 1.06), sh.an(0.15, 1.04), sh.an(0.15, -1.04)].map(([x, y]) => [x, y, 1]))], K.stiefel, { d: 6, kontur: 5.5, schraff: false });     // umgeschlagener Rand
    T.linie([sh.an(0.2, -0.6), sh.an(0.5, -0.5), sh.an(0.8, -0.35)], 4, K.stiefel.g, { ref: rs, a: 0.3, e: 0.3 });
    T.linie([sh.an(0.62, 0.9), sh.an(0.66, 0.3), sh.an(0.64, -0.2)], 3, K.stiefel.l, { ref: rs });
    T.linie([sh.an(0.78, -0.9), sh.an(0.81, -0.3), sh.an(0.8, 0.2)], 3, K.stiefel.l, { ref: rs });
    T.linie([[-34, -64], [50, -64], [106, -62]].map(fp), 5, TINTE, { ref: rs }); T.linie([[40, -14], [64, -30]].map(fp), 3.4, K.stiefel.g, { ref: rs });
  }
}

// ---------- Kochjacke, Halstuch, Fass ----------
const ENDE = 842;
const AUSSEN = [[40, 1410, 1], [92, 1394], [150, 1366], [190, 1326], [190, 1256], [179, 1180], [165, 1090], [152, 1010], [148, 930], [152, ENDE, 1]];
function jacke(c) {
  const { T, C: K, R, sp } = c;
  const r = T.form([kurve(R([...AUSSEN, [70, ENDE - 6], [-70, ENDE - 6], ...sp(AUSSEN, -1).reverse(), [-32, 1394], [-14, 1364], [0, 1326, 1], [14, 1364], [32, 1394]]))], K.weiss, { d: 17 });
  const fa = (q, w) => T.falte(r, R(q), w, K.weiss);
  for (const s of [-1, 1]) { fa([[s * 174, 1240], [s * 146, 1214], [s * 128, 1176]], 13); fa([[s * 160, 1100], [s * 132, 1072], [s * 114, 1034]], 12); fa([[s * 146, 976], [s * 118, 962], [s * 92, 968]], 11); }
  fa([[-96, 900], [-84, 880], [-88, 856]], 8); fa([[104, 906], [96, 884], [100, 858]], 8);
  T.linie(R([[46, 1396], [64, 1330], [70, 1180], [72, 1010], [72, ENDE + 6]]), 3.6, K.weiss.l, { ref: r, a: 0.6, e: 0.9 });                // Kante der Klappe (zweireihig)
  T.linie(R([[-146, ENDE + 22], [-70, ENDE + 14], [70, ENDE + 14], [146, ENDE + 22]]), 2.6, K.weiss.l, { ref: r, a: 0.7, e: 0.7 });         // Saumnaht
  T.linie(R([[-150, 1300], [-158, 1200], [-146, 1090]]), 5, K.weiss.g, { ref: r, a: 0.2, e: 0.2 });
  for (const v of [1196, 1118, 1040, 962]) for (const u of [-36, 36]) {
    const p = R([[u, v]])[0], kn = T.form([ellipse(p[0], p[1], 13.5, 13.5)], K.weiss, { d: 4, kontur: 4.4, schraff: false });
    T.linie([[p[0] - 5, p[1] - 1], [p[0] + 5, p[1] + 1]], 2.2, K.weiss.l, { ref: kn, a: 1, e: 1 });
  }
}
function halstuch(c) {
  const { T, C: K, R, wx } = c, w = wx(0.8) * 0.5;
  for (const [s, l] of [[-1, 1250], [1, 1236]]) {                                                 // zwei Zipfel, verschieden lang
    const z = T.form([kurve(R([[s * 4, 1344, 1], [s * 22, 1310], [s * (52 + s * w), l + 22], [s * (46 + s * w), l, 1], [s * (22 + s * w), l + 10], [-s * 4, 1318, 1]]))], K.tuch, { d: 8, kontur: 5.5 });
    T.falte(z, R([[s * 12, 1326], [s * 26, 1290], [s * (36 + s * w), l + 22]]), 7, K.tuch);
  }
  const bd = T.form([kurve(R([[-48, 1416, 1], [48, 1416, 1], [56, 1384], [34, 1354], [0, 1342], [-34, 1354], [-56, 1384]]))], K.tuch, { d: 10, kontur: 6 });
  T.falte(bd, R([[-44, 1392], [-22, 1368], [-6, 1352]]), 8, K.tuch); T.falte(bd, R([[46, 1396], [26, 1372], [8, 1354]]), 7, K.tuch);
  T.linie(R([[-40, 1404], [-10, 1392], [22, 1396]]), 4, K.tuch.g, { ref: bd, a: 0.3, e: 0.3 });
  const kn = T.form([kurve(R([[-20, 1352], [-16, 1330], [0, 1322], [16, 1330], [20, 1352], [0, 1360]]))], K.tuch, { d: 5, kontur: 5, schraff: false });
  T.linie(R([[-8, 1352], [-2, 1340], [-6, 1328]]), 2.6, K.tuch.l, { ref: kn });
}
/** Mitte, Halbbreite und Halbhöhe des Fasses vor dem Bauch (Figur-Koordinaten im Stand; es folgt dem Rumpf) */
export const FASS = { mitte: [0, 1034], b: 184, h: 182, griff: 1006 };
function fass(c) {
  const { T, C: K, W, rumpf, dreh } = c, m = rumpf(FASS.mitte), a = W.bauch.a, h = FASS.h, b = FASS.b;
  const P = ([u, v, e]) => { const q = dreh([u, v], a); return [m[0] + q[0], m[1] + q[1], e]; };
  const r = T.form([kurve([[-b * 0.8, -h, 1], [b * 0.8, -h, 1], [b * 0.97, -h * 0.5], [b, 0], [b * 0.97, h * 0.5], [b * 0.8, h, 1], [-b * 0.8, h, 1], [-b * 0.97, h * 0.5], [-b, 0], [-b * 0.97, -h * 0.5]].map(P))], K.holz, { d: 15 });
  for (let i = -2; i <= 2; i++) T.linie([[i * b * 0.3, -h + 4], [i * b * 0.37, 0], [i * b * 0.3, h - 4]].map(P), 2.8, K.holz.l, { ref: r, a: 0.5, e: 0.5 });
  T.linie([[-b * 0.74, h * 0.7], [-b * 0.86, 0], [-b * 0.74, -h * 0.6]].map(P), 6, K.holz.g, { ref: r, a: 0.2, e: 0.2 });
  for (const v of [-h * 0.66, h * 0.6]) {
    const br = b * (0.8 + 0.2 * Math.cos((v / h) * Math.PI / 2)) + 5;
    T.form([kurve([[-br, v - 17, 1], [br, v - 17, 1], [br + 2, v + 17, 1], [-br - 2, v + 17, 1]].map(P))], K.eisen, { d: 4, kontur: 4.6, schraff: false });
  }
  const o = T.form([ellipse(...P([0, h]).slice(0, 2), b * 0.8, 26, a)], { ...K.holz, h: 0xc49a62, r: 0xa98250 }, { d: 5, kontur: 6, schraff: false });   // Deckel, Blick leicht von oben
  for (let i = -1; i <= 1; i++) T.linie([[i * b * 0.36, h - 20], [i * b * 0.38, h + 20]].map(P), 2.4, K.holz.l, { ref: o, a: 1, e: 1 });
}

// ---------- Haare ----------
function haarHinten(c) {
  const { T, C: K, H, si } = c;
  T.form([kurve([[-88, 104, 1], [-99, 150], [-97, 206], [-72, 246], [0, 258], [72, 246], [97, 206], [99, 150], [88, 104, 1], [0, 96]].map(([u, v, e]) => H([u - si * 30, v, e])))], K.haar, { kontur: 6, d: 8, schraff: false });
}
// Die Tolle steht als dicke Rolle nach vorn über die Stirn. Von vorn sieht man ihr rundes Ende: eine breite Scheibe mit Wirbel.
// Dreht sich der Kopf (Z.dreh), wandert die Scheibe zur Seite, der Ansatz dahinter bleibt am Kopf.
const ROLLE = [[-114, -26], [-103, -62], [-62, -84], [0, -89], [62, -84], [103, -62], [114, -26], [112, 20], [90, 62], [48, 86], [0, 92], [-48, 86], [-90, 62], [-112, 20]];
const tolleMitte = (c) => [c.si * 88 + c.Z.wind * 9, 262 + c.Z.windY * 6];
function tolle(c) {
  const { T, C: K, F: f0, H, si } = c, m = tolleMitte(c), q = ([u, v, e]) => H([m[0] + u, m[1] + v, e]);
  const schlaefen = [-1, 1].map((s) => kurve([[s * 80, 200, 1], [s * 91, 182], [s * 93, 158], [s * 88, 138, 1], [s * 83, 150], [s * 80, 172]].map(([u, v, e]) => H([u + si * 8, v, e]))));
  const sl = T.form(schlaefen, K.haar, { kontur: 4.4, d: 4, schraff: false });
  for (const s of [-1, 1]) T.linie([[s * 84, 190], [s * 88, 168], [s * 86, 148]].map(([u, v]) => H([u + si * 8, v])), 2.4, f0.haarL, { ref: sl, a: 0.4, e: 0.3 });
  const ansatz = kurve([[-88, 182, 1], [-97, 214], [-93, 262], [-64, 316], [0, 336], [64, 316], [93, 262], [97, 214], [88, 182, 1], [40, 190], [-40, 190]].map(([u, v, e]) => H([u + si * 20, v, e])));
  const hr = T.form([ansatz, kurve(ROLLE.map(q))], K.haar, { kontur: 5, d: 14, schraff: false });
  const hl = (pts, b, f, o) => T.linie(pts.map(q), b, f, { ref: hr, ...o });
  const bogen = (r, a0, a1, n = 9) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; return [Math.cos(a) * r * 1.24 + 4, Math.sin(a) * r - 2]; });
  hl(Array.from({ length: 30 }, (_, i) => { const t = i / 29, a = 0.6 + t * 1.7 * 2 * Math.PI, r = 7 + 62 * t; return [Math.cos(a) * r * 1.24 + 4, Math.sin(a) * r - 2]; }), 3.6, f0.haarL, { a: 0.5, e: 0.2, n: 3 });   // Wirbel am Ende der Rolle
  hl(bogen(78, 20, 100), 3, f0.haarL, { a: 0.3, e: 0.3 }); hl(bogen(80, 196, 262), 3, f0.haarL, { a: 0.3, e: 0.3 }); hl(bogen(52, 250, 330), 2.6, f0.haarL, { a: 0.3, e: 0.3 });
  hl(bogen(71, 112, 168), 11, f0.haarG, { a: 0.15, e: 0.15 }); hl(bogen(73, 176, 188, 4), 7, f0.haarG);
}

// ---------- Gesicht: Schatten der Tolle, Narbe, Kinnbart ----------
function gesichtZusatz(c, r, l) {
  const { T, F: f0, G, H, Z } = c;
  const tm = tolleMitte(c)[0] * 0.5;                                                                          // Schatten der Rolle auf der Stirn
  T.clip(r, kurve([[-100, 204, 1], [-58, 196], [0, 194], [58, 196], [100, 204, 1], [100, 176, 1], [58 + tm, 170], [tm, 164], [-58 + tm, 170], [-100, 176, 1]].map(H)), f0.hautS);
  l([[60, 142], [69, 120], [64, 98]], 4.6, f0.narbe, { a: 0.5, e: 0.5 });                                    // Narbe am linken Auge (Bild rechts), drei Stiche
  for (const [u, v, n] of [[62, 134, 2], [67, 119, 0], [64, 105, -2]]) l([[u - 7, v - n], [u + 7, v + n]], 2.6, f0.narbe, { a: 0.9, e: 0.9 });
  const m = Z.mundAuf, strich = STRICH.includes(Z.mund), unten = strich ? (m < 0.06 ? 38 : 31 - m * 20) : (MUND_U[Z.mund] ?? 30) - m * 20;
  const kinn = -8 - m * 12 - (KIEFER[Z.mund] ?? 0), o = Math.min(24, unten - 7), u = Math.min(o - 26, kinn - 9);
  const b = T.flaeche([kurve([[-19, o, 1], [-23, o - 13], [-13, u + 7], [0, u], [13, u + 7], [23, o - 13], [19, o, 1], [0, o + 3]].map((p) => G(p, 6)))], { farbe: f0.bart, kontur: 3.6 });
  T.linie([[-8, o - 4], [-9, (o + u) / 2], [-4, u + 8]].map((p) => G(p, 6)), 2.4, f0.bartG, { ref: b, a: 0.3, e: 0.3 });
  T.linie([[7, o - 4], [9, (o + u) / 2], [5, u + 9]].map((p) => G(p, 6)), 2.4, f0.bartG, { ref: b, a: 0.3, e: 0.3 });
}

const FARBEN = { F, haut: C.haut, top: C.weiss, hose: C.weiss, schuh: C.stiefel, haar: C.haar, weiss: C.weiss, tuch: C.tuch, stiefel: C.stiefel, holz: C.holz, eisen: C.eisen };

export const POSEN = {
  stehen(fig, Z, K) {                                                    // locker, Gewicht leicht auf dem linken Bein (Bild rechts), Arme nicht spiegelgleich
    K.kopf.rotation.z = 0.02; Z.fass = 0;
    fig.stelle('L', [98, B]).stelle('R', [-94, B]).greife('L', [222, 852], 0.09).greife('R', [-210, 844], -0.05);
  },
  frucht_hoch(fig, Z, K) {                                               // rechte Hand (Bild links) hält die Frucht neben dem Kopf hoch, linke Faust in der Hüfte
    Z.fass = 0; K.becken.position.set(8, 902, 0); K.becken.rotation.z = 0.025;
    fig.stelle('R', [-94, B]).stelle('L', [126, B]);
    fig.greife('R', [-210, 844], -0.05).greife('L', [222, 852], 0.09); fig.hebeFrucht(1);
  },
  fass_tragen(fig, Z, K) {                                               // Fass vor dem Bauch, beide Hände außen am Fass, leicht zurückgelehnt
    K.becken.position.set(0, 899, 0); K.bauch.rotation.z = 0.01; K.brust.rotation.z = 0.02; K.kopf.rotation.z = 0.03;
    fig.stelle('L', [112, B]).stelle('R', [-108, B]);
    fig.trageFass();
  },
};
/** Posen, in denen die Figur den Boden verlässt (keine) */
export const LUFT = [];

export function erstelleThatch(stil, { x = 540, y = 230, massstab = 1, stiefel: stf = 'hoch' } = {}) {
  let ARM = { L: 'hinter', R: 'hinter' };                                 // echte Lage der Arme während des Zeichnens (der Baukasten zeichnet keine Arme)
  const lage = (o) => ['R', 'L'].filter((X) => ARM[X] === o);
  const THATCH = {
    name: 'thatch', sk: SK, RB: 1.03, taille: -0.05, hg: HG, maennlich: true, oberteil: 'nackt', aermel: 'lang', hose: 'lang', schuh: 'schuh', haarStil: 'glatze', saum: true, kg: 1.04,
    zustand: { fass: 0 },
    V: () => ({ kb: 1.05, kiefer: 1.16, stirn: 0, nase: 1.12, nasenForm: 0, brauDick: 9.5, brauHoch: 1, augenGr: 0.92, augenAbstand: 1.03, mundBreit: 1.08, bein: 1.05, iris: [0x1c1210, 0x5a3a22, 0x9c6e48], merk: [] }),
    C: () => FARBEN,
    deko: {
      hinten(c) { for (const X of lage('ganz_hinten')) arm(c, X, false); },
      kopfHinten: haarHinten,
      haut(c) { if (stf !== 'kurz') stiefel(c); },
      nachRumpf(c) { jacke(c); halstuch(c); if (c.Z.fass > 0.5) fass(c); for (const X of lage('hinter')) arm(c, X); },
      gesicht: gesichtZusatz,
      kopfZusatz: tolle,
      nachAllem(c) { for (const X of lage('vor')) arm(c, X); },
    },
    posen: POSEN,
  };
  const fig = baueMensch(stil, { x, y, massstab, nr: 0 }, THATCH), Z = fig.zustand, K = fig.knochen, zeichneBaukasten = fig.aktualisiere;
  fig.aktualisiere = () => { ARM = { ...Z.arm }; Z.arm = { L: 'kein', R: 'kein' }; try { zeichneBaukasten(); } finally { Z.arm = ARM; } return fig; };
  fig.gesichter = Object.keys(GES);
  fig.gesicht = (n) => { const g = GES[n] ?? GES.standard; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; };
  /** Beide Hände außen ans Fass vor dem Bauch (nach der Grundhaltung aufrufen). k < 0.5 = aus. Ellbogen außen, Hände auf ihrer Seite. */
  // Frucht heben, k = 0 … 1: Die rechte Hand (Bild links) geht von da, wo sie gerade ist, in einem Bogen AUSSEN am Körper hoch bis neben den Kopf.
  // Der Ellbogen bleibt erst unten am Körper und geht dann nach außen. Die linke Hand geht als Faust in die Hüfte. Nach ruhe()/gehen() aufrufen.
  fig.hebeFrucht = (k = 1) => {
    const q = Math.min(1, Math.max(0, k)), e = q * q * (3 - 2 * q), m = (a, b) => a + (b - a) * e, nw = (w) => Math.atan2(Math.sin(w), Math.cos(w)); if (e <= 0) return fig;
    K.brust.rotation.z -= 0.045 * e; K.hals.rotation.z -= 0.03 * e; K.kopf.rotation.z -= 0.07 * e;
    const W = fig.punkte(), sR = [...W.oberarm_R.p], sL = [...W.oberarm_L.p], aR = [...W.hand_R.p], aL = [...W.hand_L.p], wL = W.hand_L.a, hR = K.hand_R.rotation.z;
    const cR = [sR[0] - 345, sR[1] - 362], zR = [sR[0] - 197, sR[1] + 114], zL = [sL[0] - 15, sL[1] - 347], u = 1 - e;
    fig.greife('R', [u * u * aR[0] + 2 * u * e * cR[0] + e * e * zR[0], u * u * aR[1] + 2 * u * e * cR[1] + e * e * zR[1]], null, { knick: 1 });
    K.unterarm_R.rotation.z = nw(K.unterarm_R.rotation.z); K.oberarm_R.rotation.z = nw(K.oberarm_R.rotation.z); K.hand_R.rotation.z = m(hR, -0.02);
    fig.greife('L', [m(aL[0], zL[0]), m(aL[1], zL[1])], m(wL, 0.9)); sanft(K, 'L');
    Z.hand.R = 'halten'; Z.blick = [m(Z.blick[0], -0.85), m(Z.blick[1], 0.12)]; Z.dreh = m(Z.dreh, -0.14);
    if (e > 0.5) { Z.arm.R = 'vor'; Z.arm.L = 'vor'; Z.hand.L = 'faust'; }
    return fig;
  };
  fig.trageFass = (k = 1) => {
    Z.fass = k > 0.5 ? 1 : 0; if (!Z.fass) return fig;
    const W = fig.punkte(), a = W.bauch.a, m = W.bauch.p, d = (u, v) => [m[0] + u * Math.cos(a) - v * Math.sin(a), m[1] + u * Math.sin(a) + v * Math.cos(a)];
    fig.greife('L', d(FASS.b + 12, FASS.griff - 1005), a - 0.42, { knick: 1 }); sanft(K, 'L'); fig.greife('R', d(-FASS.b - 12, FASS.griff - 1005 - 14), a + 0.36, { knick: -1 }); sanft(K, 'R');
    Z.hand.L = 'offen'; Z.hand.R = 'offen'; Z.arm.L = 'hinter'; Z.arm.R = 'hinter';
    return fig;
  };
  Object.assign(fig, { variante: 'thatch', grenzen: GRENZEN, masse: MASSE, kopfMass: { h: 392, b: 290 }, hoehePx: HOEHE_PX * massstab, farben: F });
  fig.pose('stehen').gesicht('standard');
  return fig;
}
