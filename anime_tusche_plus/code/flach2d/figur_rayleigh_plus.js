// figur_rayleigh_plus.js – Silvers Rayleigh (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Baut auf hilf_dorf_plus.js auf.
// erstelleRayleigh(stil, { x, y, massstab, nass }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
// nass:true = alle Stoffe und Haare dunkler und schwer, Tropfen laufen herunter (für „schwimmt zur Insel“). Z.wasser = Wasserstand in Figur-Pixeln (0 = aus), z. B. 330 = Knie,
// dann zeichnet die Figur eine durchscheinende Wasserfläche vor die Beine (Pose schwimmen_ankommen setzt 330).
// GRÖSSE: 1,88 m (FIGUREN_REFERENZ „Rayleigh“) = rund 1600 px bis zum Scheitel (Ruffy 1,74 m = 1479 px). Film-Maßstab 1.
// Merkmale: alter Mann, runde dünne Brille, lange weiße (gealterte graue) Haare, weißer Kinnbart als Büschel, NARBE auf der RECHTEN Gesichtshälfte (Bild links) von der Stirn
// über das Auge bis zur Wange, ORANGES langärmliges Hemd mit schwarzen Knöpfen, kurze OLIVGRÜNE Hose mit schwarzen Punkten, langer WEISSER offener Mantel (bis zum Hosenende), Sandalen.
// Posen: stehen, schwimmen_ankommen (watet aus dem Wasser, stützt sich nach vorn), lehren (Zeigefinger hoch, Mantel offen). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
import { baueMensch, satz, kopfUm, haarVornZeichnen, haarHintenZeichnen, grund, sanft, kurve, ellipse, TINTE } from './hilf_dorf_plus.js';

export const F = {
  haut: 0xe9bc94, hautS: 0xc08660, hautL: 0x7e4a2e, hautH: 0xfad8b8, nagel: 0xf4d0b8, narbe: 0xa04a3c,
  hemd: 0xf08a22, knopf: 0x1c1a20, hose: 0x7a8a3e, hoseL: 0x3a4418, punkt: 0x1c1a20, mantel: 0xfafaf6, schuh: 0x9a6534, schuhH: 0xc08a55,
  haar: 0xe8e8ee, haarS: 0xa4a6b8, haarL: 0x707490, haarG: 0xffffff, braue: 0xc8c8d4, bart: 0xf0f0f4, rahmen: 0x2a2630, glas: 0xd8ecf8, mund: 0x6a1c24, zunge: 0xd9605e, zahn: 0xfbfaf5,
};
const SATZ = (f) => ({
  haut: { h: f.haut, s: f.hautS, r: 0xd89c72, l: f.hautL, g: f.hautH }, hemd: satz(f.hemd, { s: 0xb4521a, g: 0xffc070 }), hose: satz(f.hose, { g: 0xc0cc78 }), schuh: satz(f.schuh, { g: f.schuhH }),
  mantel: satz(f.mantel, { s: 0xa9abc0, r: 0xd0d2e0, l: 0x7a7e98, g: 0xffffff }), haar: { h: f.haar, s: f.haarS, r: 0xc0c2d4, l: f.haarL, g: f.haarG }, bart: { h: f.bart, s: f.haarS, r: 0xc8cad8, l: f.haarL, g: 0xffffff },
});
const S = {
  name: 'rayleigh', hoehe: 1.88, sk: { schulter: 1.06, rumpf: 1.0, bein: 1.0, hueft: 1.0, arm: 1.0 }, breit: 1.0, dick: 0.98, kopfG: 1.02, hg: 1.3, fingerDick: 0.92,
  kopfUmriss: kopfUm({ breit: 80, kief: 0.98, kinn: 3, lang: 236 }),
  farben: (o) => F, satz: (f) => SATZ(f), schuh: { art: 'sandale', c: undefined }, fuss: 1.0, hoseLang: false, hl: 0.97, hweit: 6, hemdV: 0.6, hemdUnten: 900,
  aermel: { art: 'lang', satz: 'hemd', bund: true, dick: 0.98 },
  augen: { cx: 37, ek: 0.76, bw: 9, by: 25, braue: F.braue, iris: [0x1a2a3a, 0x3a5a78, 0x8ab0c8], offen: 0.9 },
  nase: { rueck: [[-2, 114], [-7, 96], [-9, 80], [-3, 72], [8, 75]], fl: [[12, 76], [17, 82], [15, 90]], w: 4.6 },
  zustandNull: { wasser: 0 },
  hoseMuster(c, r, Q) { const { T, F } = c; for (let i = 0; i < 18; i++) { const t = 0.05 + (i % 6) * 0.17, q = (i % 3 - 1) * 34 + ((i / 6) | 0) * 7; T.flaeche([ellipse(...Q(t, q).slice(0, 2), 6.5, 6.5)], { farbe: F.punkt, kontur: 0 }); } },
  hemdMuster(c, r, s) { const { T, C, rumpf } = c; for (const v of [1330, 1260, 1190, 1120, 1050, 980]) if (s > 0) { const p = rumpf([8, v]); T.flaeche([ellipse(p[0], p[1], 6, 6)], { farbe: c.F.knopf, kontur: 0 }); T.clip(0, ellipse(p[0] - 2, p[1] + 2, 1.6, 1.6), 0x8a8a9a); } void r; void C; },
  hinten(c) {
    const { T, C, R, wx, wy } = c, a = wx(0.5), w = wx(1), y = wy(1);
    const r = T.form([kurve(R([[-60, 1404], [0, 1410], [60, 1404], [150, 1374], [212, 1318], [244, 1180], [268 + a, 900], [290 + w, 700], [304 + w, 470 + y, 1], [190 + w, 450 + y], [90 + w, 476 + y], [0 + w, 456 + y], [-90 + w, 476 + y], [-190 + w, 450 + y], [-304 + w, 470 + y, 1], [-290 + w, 700], [-268 + a, 900], [-244, 1180], [-212, 1318], [-150, 1374]]))], C.mantel, { d: 24 });
    for (const [u, o, b] of [[-220, 1100, 16], [208, 1040, 16], [-130, 800, 14], [130, 780, 14], [-4, 700, 12]]) T.falte(r, R([[u, o], [u * 1.04 + a * 0.5, (o + 470) / 2], [u * 1.1 + w, 480 + y]]), b, C.mantel);
  },
  rumpf(c) {
    const { T, C, R } = c; c.standardRumpf();
    for (const s of [-1, 1]) {                                            // offener weißer Mantel: Bahn vor dem Körper bis zum Hosenende
      const r = T.form([kurve(R([[s * 44, 1410, 1], [s * 100, 1396], [s * 168, 1368], [s * 204, 1326], [s * 218, 1230], [s * 212, 1100], [s * 214, 900], [s * 226, 700], [s * 236, 520], [s * 240, 450, 1], [s * 146, 436], [s * 96, 462, 1], [s * 82, 700], [s * 76, 900], [s * 60, 1060], [s * 66, 1180], [s * 70, 1290], [s * 56, 1370]]))], C.mantel, { d: 18 });
      for (const [u, o, b] of [[196, 1180, 14], [208, 940, 14], [218, 720, 13], [120, 600, 11]]) T.falte(r, R([[s * u, o], [s * (u - 6), o - 170], [s * (u - 2), o - 340]]), b, C.mantel);
      T.linie(R([[s * 62, 1394], [s * 90, 1320], [s * 72, 1190], [s * 80, 900], [s * 92, 500]]), 3, 0x7a7e98, { ref: r }); T.linie(R([[s * 232, 470], [s * 150, 456], [s * 100, 476]]), 3, 0x7a7e98, { ref: r, a: 0.7, e: 0.7 });
    }
  },
  schulter(c, s) {
    const { T, C, R } = c, r = T.form([kurve(R([[s * 40, 1416, 1], [s * 100, 1408], [s * 180, 1384], [s * 232, 1330], [s * 246, 1272, 1], [s * 208, 1288], [s * 160, 1320], [s * 106, 1352], [s * 56, 1372, 1]]))], C.mantel, { d: 13, kontur: 6.5 });
    T.linie(R([[s * 52, 1406], [s * 104, 1396], [s * 172, 1370], [s * 216, 1326]]), 4.6, 0xffffff, { ref: r, a: 0.3, e: 0.2 });
  },
  kopfLinien(c, l, kf, r0) {
    const { T, C, F } = c, g = (q) => q.map((p) => c.G(p));
    for (const v of [184, 170, 156]) l([[-46, v], [0, v + 3], [46, v]], 2.4, F.hautL, { a: 0.1, e: 0.1 });
    for (const s of [-1, 1]) { l([[s * 64, 112], [s * 78, 120]], 2.4, F.hautL); l([[s * 64, 102], [s * 80, 100]], 2.4, F.hautL); l([[s * 26, 94], [s * 40, 64], [s * 38, 42]], 3.2, F.hautL, { a: 0.1, e: 0.3 }); l([[s * 28, 84], [s * 42, 80], [s * 52, 86]], 2.4, F.hautL, { a: 0.2, e: 0.2 }); }
    l([[-34, 190], [-46, 150], [-48, 110], [-52, 78], [-56, 54]], 6.4, F.narbe, { a: 0.3, e: 0.2 }); l([[-30, 150], [-44, 146]], 3, F.narbe); l([[-44, 100], [-58, 96]], 3, F.narbe); l([[-48, 68], [-60, 64]], 3, F.narbe);   // Narbe rechts (Bild links)
    T.clip(r0, kurve(g([[-22, 20], [-14, 8], [0, 4], [14, 8], [22, 20], [14, -6 - kf], [0, -14 - kf], [-14, -6 - kf]])), C.bart.h);                    // Kinnbart-Büschel (im Gesicht)
    for (let i = 0; i < 5; i++) l([[-12 + i * 6, 16], [-12 + i * 6, -4 - kf]], 2.2, F.haarL, { a: 0.4, e: 0.4 });
  },
  unterGesicht(c, kf) { const { T, C } = c, b = (q) => q.map((p) => c.G(p)); T.form([kurve(b([[-24, 14, 1], [-20, -14 - kf], [-8, -44 - kf], [0, -64 - kf], [8, -44 - kf], [20, -14 - kf], [24, 14, 1]]))], C.bart, { d: 6, kontur: 5.5, schraff: false }); },
  haarHinten(c) {
    haarHintenZeichnen(c, { locken: [[[-54, 176], [-112, 96], 42, 0.14], [[-58, 130], [-118, 20], 42, 0.12], [[-52, 90], [-100, -30], 38, 0.1], [[54, 176], [114, 100], 42, -0.14], [[58, 130], [120, 24], 42, -0.12], [[52, 90], [102, -26], 38, -0.1]], kappe: [82, 100], h0: 130 });
  },
  haarVorn(c) {
    haarVornZeichnen(c, {
      locken: [[[-82, 196], [-94, 60], 32, 0.08], [[82, 196], [96, 64], 32, -0.08], [[-52, 214], [-74, 150], 28, 0.12], [[-24, 220], [-48, 156], 28, 0.12], [[6, 220], [-6, 150], 26, 0.1], [[34, 216], [52, 156], 26, -0.1], [[58, 212], [78, 150], 26, -0.1]],
      haube: [[-84, 170, 1], [-90, 206], [-72, 240], [-34, 256], [0, 260], [34, 256], [72, 240], [90, 206], [84, 170, 1], [64, 200], [28, 210], [0, 206], [-28, 210], [-64, 200]],
      linien: [[[-82, 172], [-88, 120]], [[82, 172], [88, 124]], [[-24, 198], [-30, 170]], [[24, 196], [28, 172]]], glanz: [[[-64, 232], [-36, 250], [-6, 254]]],
    });
  },
  vorKopf(c) {                                                            // runde dünne Brille
    const { T, F, G, Z } = c;
    for (const s of [-1, 1]) { const p = G([s * 36, 118]), q = [p[0], p[1]]; T.flaeche([ellipse(q[0], q[1], 36, 34)], { farbe: F.glas, kontur: 0 }); }
    for (const s of [-1, 1]) { const p = G([s * 36, 118]); T.linie(ellipse(p[0], p[1], 36, 34).concat([ellipse(p[0], p[1], 36, 34)[0]]), 4.6, F.rahmen, { a: 1, e: 1, n: 3 }); T.linie([[p[0] - 14, p[1] + 16], [p[0] + 12, p[1] + 22]], 3, 0xffffff, { a: 0.3, e: 0.3 }); }
    T.linie([G([-8, 122]), G([0, 128]), G([8, 122])], 4.4, F.rahmen, { a: 1, e: 1 }); for (const s of [-1, 1]) T.linie([G([s * 70, 128]), G([s * 94, 130])], 4, F.rahmen, { a: 1, e: 1 });
    void Z;
  },
  nachArm(c) {
    const { T, Z, W } = c; if (!(Z.wasser > 0)) return;
    const y = Z.wasser, wave = (x0, d) => Array.from({ length: 21 }, (_, i) => [-560 + i * 56, y + d + Math.sin(i * 1.3 + x0) * 10]);
    const top = wave(0, 0);
    T._poly([...top, [560, -80], [-560, -80]], 0x5aa8d8, { alpha: 0.6 }); T._poly([...top, ...wave(3, -50).reverse()], 0x9ad4f0, { alpha: 0.45 }); void W;
    T.linie(wave(2, -4), 7, 0xe8f6ff, { a: 0.4, e: 0.4 }); T.linie(wave(5, -40), 4, 0xb8e0f4, { a: 0.4, e: 0.4 }); T.linie(wave(1, -90), 4, 0x3a7ab0, { a: 0.4, e: 0.4 });
  },
  posen: {
    stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; grund(fig, { armX: 50 }); },
    schwimmen_ankommen(fig, Z, K) {                                        // watet aus dem Wasser: Oberkörper nach vorn, rechtes Knie hoch, rechter Arm greift voraus, linker Arm stützt auf dem Oberschenkel
      K.becken.position.set(-6, fig.hipY - 4, 0); K.bauch.rotation.z = 0.1; K.brust.rotation.z = 0.14; K.hals.rotation.z = 0.06; K.kopf.rotation.z = 0.05;
      fig.stelle('L', [150, fig.B]).stelle('R', [-190, fig.B + 140], 0.25);
      fig.greife('R', [-440, fig.schY - 130], null, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
      fig.greife('L', [160, fig.hipY - 120], 0.2, { knick: -1 }); Z.hand.L = 'locker'; Z.arm.L = 'vor'; Z.wasser = 330;
    },
    lehren(fig, Z, K) {                                                    // erhobener Zeigefinger der rechten Hand, linke Hand ruhig am Mantel
      K.becken.position.set(4, fig.hipY + 8, 0); K.brust.rotation.z = -0.04; K.kopf.rotation.z = 0.05; fig.stelle('L', [130, fig.B]).stelle('R', [-146, fig.B]);
      fig.greife('R', [-330, fig.schY + 130], null, { knick: 1 }); Z.hand.R = 'zeigen'; Z.arm.R = 'vor';
      fig.greife('L', [250, fig.hipY + 230], 0.4, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'locker'; Z.arm.L = 'vor';
    },
  },
};
export const POSEN = S.posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleRayleigh(stil, o = {}) { return baueMensch(stil, S, o); }
