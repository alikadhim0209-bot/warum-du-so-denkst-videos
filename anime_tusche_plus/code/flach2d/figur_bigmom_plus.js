// figur_bigmom_plus.js – Charlotte Linlin / Big Mom (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Baut auf hilf_dorf_plus.js auf.
// erstelleBigMom(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
// GRÖSSE: echt 8,80 m = rund 7480 px (Ruffy 1,74 m = 1479 px). EMPFOHLENER FILM-MASSSTAB 0.27 (dann rund 2020 px).
// Merkmale (FIGUREN_REFERENZ: „Wiki nicht gelesen“ → nach bestem Wissen, UNGEPRÜFT): riesige, schwere Frau, lange rosa Locken (bis zu den Hüften, stark gelockt), breiter Piratenhut (dunkel) mit
// weißem Totenkopf, sehr dicke rote Lippen, blauer Lidschatten, breites Grinsen, rosa Kleid mit weißen Punkten, weißer Umhang um die Schultern, goldene Ohrringe, Stiefel.
// Posen: stehen (Fäuste in den Hüften), rennen_wuetend (stürmt vorwärts, Fäuste vor, frei = Füße nicht am Boden), lachen („Mama Mama Mama“, Kopf in den Nacken). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
import { baueMensch, satz, kopfUm, haarVornZeichnen, haarHintenZeichnen, grund, sanft, kurve, ellipse, TINTE } from './hilf_dorf_plus.js';

export const F = {
  haut: 0xf2c4a8, hautS: 0xc48a6c, hautL: 0x7e4630, hautH: 0xfce0cc, nagel: 0xf8d0c0, kleid: 0xf48fb8, kleidS: 0xc4608c, punkt: 0xfff6fa, umhang: 0xf6f4f8, hut: 0x3a2a4e, hutH: 0x8a7aa8, schaedel: 0xf4f0e8,
  haar: 0xf6a0c6, haarS: 0xc86a96, haarL: 0x8a3a64, haarG: 0xffd8ea, braue: 0x8a3a64, lid: 0x5a7ad8, lippe: 0xd22a44, gold: 0xe2b23c, schuh: 0x3a1c2c, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5,
};
const SATZ = (f) => ({
  haut: { h: f.haut, s: f.hautS, r: 0xe0a488, l: f.hautL, g: f.hautH }, hemd: satz(f.kleid, { s: f.kleidS, g: 0xffd0e4 }), kleid: satz(f.kleid, { s: f.kleidS, r: 0xe070a0, l: 0x8a3a60, g: 0xffd0e4 }), hose: satz(f.kleid, { s: f.kleidS }),
  umhang: satz(f.umhang, { s: 0xb4b2c8, r: 0xd8d6e6, l: 0x7c7a98, g: 0xffffff }), hut: satz(f.hut, { s: 0x20163a, g: f.hutH }), schuh: satz(f.schuh, { g: 0x7a5a6a }), gold: satz(f.gold, { g: 0xfff0a0 }),
  haar: { h: f.haar, s: f.haarS, r: 0xe080aa, l: f.haarL, g: f.haarG },
});
const S = {
  name: 'bigmom', hoehe: 8.8, sk: { schulter: 1.95, rumpf: 1.0, bein: 0.78, hueft: 1.7, arm: 0.92 }, breit: 1.45, bauch: 0.25, dick: 1.55, kopfG: 1.8, hg: 1.6, fingerDick: 1.35,
  profil: (y) => (y < 900 ? 1.0 : y < 1200 ? 1.0 + 0.1 * (y - 900) / 300 : 1.1),
  kopfUmriss: kopfUm({ breit: 116, kief: 1.34, wange: 1.2, kinn: 2, lang: 208 }),
  farben: () => F, satz: (f) => SATZ(f), schuh: { art: 'stiefel' }, fuss: 1.15, hoseLang: true, hemW: 60, thighW: 70, hweit: 2, hemdUnten: 900,
  aermel: { art: 'kurz', satz: 'kleid', bund: false, dick: 1.14 },
  augen: { cx: 46, ek: 1.12, bw: 13, by: 30, braue: F.braue, iris: [0x1a1218, 0x4a2a3a, 0x9a5a70], offen: 1.45 },
  nase: { rueck: [[-3, 112], [-10, 96], [-14, 82], [-4, 70], [14, 74]], fl: [[18, 74], [28, 82], [24, 92]], w: 6 },
  zustandNull: {}, lippe: 17, lippeFarbe: F.lippe, lippeDick: 15,
  munde: {
    laecheln: { o: [[-84, 64, 1], [-46, 50], [0, 45], [46, 50], [84, 64, 1]], u: [[72, 34], [38, 2], [0, -10], [-38, 2], [-72, 34]], zahn: 'ganz', falten: 1, kiefer: 6 },
    lachen: { o: [[-90, 66, 1], [-48, 52], [0, 46], [48, 52], [90, 66, 1]], u: [[76, 26], [42, -22], [0, -40], [-42, -22], [-76, 26]], zahn: 'oben', kiefer: 22, falten: 1 },
    wut: { o: [[-70, 44, 1], [-36, 58], [0, 60], [36, 58], [70, 44, 1]], u: [[72, 20, 1], [36, 8], [0, 4], [-36, 8], [-72, 20, 1]], zahn: 'ganz' },
    hohn: { o: [[-70, 42, 1], [-30, 46], [10, 52], [46, 62], [86, 80, 1]], u: [[74, 52], [44, 26], [0, 10], [-34, 16], [-62, 30]], zahn: 'ganz', falten: 1 },
    schreck: { o: [[-34, 52], [0, 62], [34, 52]], u: [[40, 20], [0, -8], [-40, 20]], kiefer: 12 },
    zu: { linie: [[-56, 44], [-20, 40], [20, 40], [56, 44]] }, ernst: { linie: [[-54, 40], [0, 44], [54, 40]] }, traurig: { linie: [[-50, 32], [-20, 42], [20, 42], [50, 32]] },
  },
  hinten(c) {                                                             // weißer Umhang hinter dem Körper
    const { T, C, R, wx, wy } = c, a = wx(0.5), w = wx(1), y = wy(1);
    const r = T.form([kurve(R([[-80, 1410], [0, 1416], [80, 1410], [190, 1380], [250, 1330], [300, 1200], [330 + a, 1000], [360 + w, 780], [370 + w, 540], [350 + w, 400 + y, 1], [200 + w, 384 + y], [0 + w, 410 + y], [-200 + w, 400 + y], [-350 + w, 400 + y, 1], [-370 + w, 540], [-360 + w, 780], [-330 + a, 1000], [-300, 1200], [-250, 1330], [-190, 1380]]))], C.umhang, { d: 22 });
    for (const [u, o, b] of [[-260, 1100, 16], [250, 1060, 16], [-170, 800, 14], [170, 780, 14], [0, 700, 13]]) T.falte(r, R([[u, o], [u * 1.05, (o + 420) / 2], [u * 1.1, 430 + y]]), b, C.umhang);
  },
  /** weites rosa Kleid mit weißen Punkten, Goldborte */
  rumpf(c) {
    const { T, C, R, rumpf } = c;
    for (const s of [-1, 1]) {
      const r = T.form([kurve(R([[s * 40, 1408, 1], [s * 100, 1392], [s * 160, 1366], [s * 204, 1326], [s * 221, 1240], [s * 247, 1150], [s * 265, 1020], [s * 288, 900], [s * 321, 700], [s * 312, 500], [s * 296, 380, 1], [0, 370, 1], [0, 1130], [s * 8, 1180], [s * 36, 1250], [s * 52, 1330], [s * 46, 1392]]))], C.kleid, { d: 22 });
      for (const [u, o, b] of [[170, 1100, 14], [240, 860, 16], [290, 640, 16], [130, 760, 14], [70, 540, 13]]) T.falte(r, R([[s * u, o], [s * (u + 10), o - 200], [s * (u + 24), o - 380]]), b, C.kleid);
      for (let i = 0; i < 26; i++) { const v = 1300 - (i % 9) * 100 - (i > 17 ? 0 : 0), u = (i % 2 ? 60 : 110) + (i * 37) % 180 * (1 + (1300 - v) / 1400); const p = rumpf([s * u, v - Math.floor(i / 9) * 30]); T.clip(r, ellipse(p[0], p[1], 12, 12), 0xfff6fa); }
      T.linie(R([[s * 290, 392], [s * 200, 382], [s * 70, 392], [s * 8, 382]]), 16, 0xe2b23c, { ref: r, a: 1, e: 1 });
      T.linie(R([[s * 60, 1392], [s * 30, 1320], [s * 8, 1210]]), 7, 0xf6f4f8, { ref: r, a: 1, e: 1 });
    }
    const g = T.form([kurve(R([[-268, 1066, 1], [0, 1056], [268, 1066, 1], [268, 1006, 1], [0, 996], [-268, 1006, 1]]))], satz(0xe2b23c, { g: 0xfff0a0 }), { d: 6, kontur: 5, schraff: false }); void g;
  },
  hosenbein() {}, hosenVorn() {},
  schulter(c, s) {                                                        // Umhang über den Schultern
    const { T, C, R } = c, r = T.form([kurve(R([[s * 40, 1420, 1], [s * 90, 1410], [s * 160, 1386], [s * 206, 1330], [s * 220, 1270, 1], [s * 186, 1286], [s * 140, 1320], [s * 96, 1354], [s * 58, 1374, 1]]))], C.umhang, { d: 13, kontur: 6.5 });
    T.linie(R([[s * 52, 1412], [s * 100, 1402], [s * 160, 1376], [s * 200, 1328]]), 4.6, 0xffffff, { ref: r, a: 0.3, e: 0.2 });
  },
  vorn(c) {                                                               // Perlen-/Goldkette
    const { T, C, rumpf } = c;
    for (let i = 0; i <= 8; i++) { const t = i / 8, p = rumpf([-100 + 200 * t, 1340 - Math.sin(Math.PI * t) * 110]); T.form([ellipse(p[0], p[1], 14, 14)], C.gold, { d: 3, kontur: 3.6, schraff: false }); }
  },
  kopfLinien(c, l, kf, r0) {
    const { T, F, G } = c;
    for (const s of [-1, 1]) { T.clip(r0, ellipse(...G([s * 46, 132]).slice(0, 2), 56, 30), F.lid, { alpha: 0.6 }); l([[s * 10, 96], [s * 40, 88], [s * 80, 96]], 3.4, F.hautL, { a: 0.2, e: 0.2 }); l([[s * 40, 86], [s * 56, 62], [s * 60, 40]], 3.4, F.hautL, { a: 0.1, e: 0.3 }); }
    void kf;
  },
  vorKopf(c) {                                                            // goldene Ohrringe
    const { T, C, P, UM } = c, ow = UM[6][0] - 2;
    for (const s of [-1, 1]) { const p = P([s * (ow + 12), 76]); T.form([ellipse(p[0], p[1], 17, 17)], C.gold, { d: 3, kontur: 3.6, schraff: false }); }
  },
  kopfOben(c) {                                                           // großer dunkler Dreispitz mit weißem Totenkopf und Gold-Borte
    const { T, C, H } = c;
    T.form([kurve([[-250, 190, 1], [-160, 232], [0, 244], [160, 232], [250, 190, 1], [260, 240], [170, 284], [0, 298], [-170, 284], [-260, 240]].map(H))], C.hut, { d: 10, kontur: 6.5 });
    const kr = T.form([kurve([[-150, 236, 1], [-166, 320], [-140, 410], [-60, 450], [60, 450], [140, 410], [166, 320], [150, 236, 1], [70, 256], [0, 262], [-70, 256]].map(H))], C.hut, { d: 16, kontur: 6.5 });
    T.flaeche([ellipse(...H([0, 352]).slice(0, 2), 56, 54)], { farbe: F.schaedel, kontur: 4.5 }); T.flaeche([ellipse(...H([0, 304]).slice(0, 2), 36, 18)], { farbe: F.schaedel, kontur: 0 });
    for (const s of [-1, 1]) T.flaeche([ellipse(...H([s * 21, 360]).slice(0, 2), 12, 15)], { farbe: 0x2a1a38, kontur: 0 });
    T.flaeche([kurve([[-7, 330], [0, 342], [7, 330]].map(H))], { farbe: 0x2a1a38, kontur: 0 });
    for (const x of [-20, -7, 7, 20]) T.linie([[x, 312], [x, 296]].map(H), 3.4, 0x2a1a38, { a: 1, e: 1 });
    T.linie([[-160, 250], [0, 264], [160, 250]].map(H), 12, 0xe2b23c, { ref: kr, a: 1, e: 1 });
  },
  haarHinten(c) {                                                         // lange, wellige rosa Haare bis zu den Hüften
    haarHintenZeichnen(c, { locken: [[[-80, 190], [-200, 60], 74, 0.2], [[-84, 140], [-230, -90], 78, 0.16], [[-80, 90], [-240, -250], 80, 0.12], [[-70, 40], [-210, -400], 76, 0.1], [[80, 190], [200, 64], 74, -0.2], [[84, 140], [232, -86], 78, -0.16], [[80, 90], [242, -246], 80, -0.12], [[70, 40], [212, -396], 76, -0.1]],
      kappe: [124, 120], h0: 130, kringel: [[-200, 50, 44, 44], [-226, -100, 44, 44], [-236, -250, 44, 44], [-210, -400, 42, 42], [202, 54, 44, 44], [228, -96, 44, 44], [238, -246, 44, 44], [212, -396, 42, 42], [-150, -330, 36, 36], [150, -326, 36, 36]] });
  },
  haarVorn(c) {
    haarVornZeichnen(c, {
      locken: [[[-132, 190], [-190, -120], 54, 0.16], [[132, 190], [192, -116], 54, -0.16], [[-150, 120], [-214, -300], 44, 0.1], [[150, 120], [216, -296], 44, -0.1], [[-118, 200], [-142, 60], 50, 0.12], [[118, 200], [144, 64], 50, -0.12], [[-70, 222], [-92, 150], 36, 0.12], [[-26, 228], [-44, 156], 36, 0.12], [[18, 228], [6, 150], 34, 0.1], [[60, 222], [78, 156], 34, -0.1]],
      haube: [[-122, 170, 1], [-130, 214], [-110, 250], [-56, 270], [0, 274], [56, 270], [110, 250], [130, 214], [122, 170, 1], [92, 204], [42, 214], [0, 208], [-42, 214], [-92, 204]],
      kringel: [[-156, 140, 34, 34], [158, 144, 34, 34], [-150, 80, 32, 32], [152, 84, 32, 32], [-146, 20, 30, 30], [148, 24, 30, 30]], linien: [[[-120, 172], [-128, 110]], [[120, 172], [128, 114]]], glanz: [[[-96, 240], [-52, 258], [-8, 262]]],
    });
  },
  posen: {
    stehen(fig, Z, K) {                                                   // Fäuste in den Hüften
      K.kopf.rotation.z = 0.02; K.becken.position.set(0, fig.hipY + 10, 0); fig.stelle('L', [190, fig.B]).stelle('R', [-190, fig.B]);
      const sx = fig.ctx.sk.schulter * 170;
      fig.greife('L', [sx + 250, fig.hipY + 210], 1.0, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      fig.greife('R', [-(sx + 250), fig.hipY + 210], -1.0, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor';
    },
    rennen_wuetend(fig, Z, K) {                                           // stürmt nach links: Oberkörper vor, ein Bein vorn in der Luft, Fäuste angewinkelt
      K.becken.position.set(0, fig.hipY - 4, 0); K.bauch.rotation.z = 0.12; K.brust.rotation.z = 0.2; K.kopf.rotation.z = -0.08;
      fig.stelle('L', [260, fig.B]).stelle('R', [-230, fig.B + 220], 0.2);
      const sx = fig.ctx.sk.schulter * 170;
      fig.greife('R', [-sx - 260, fig.schY - 20], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor';
      fig.greife('L', [sx + 200, fig.schY - 300], null, { knick: -1 }); Z.hand.L = 'faust'; Z.arm.L = 'vor';
    },
    lachen(fig, Z, K) {
      K.becken.position.set(0, fig.hipY + 10, 0); K.bauch.rotation.z = -0.03; K.brust.rotation.z = 0.06; K.hals.rotation.z = -0.1; K.kopf.rotation.z = -0.16;
      fig.stelle('L', [190, fig.B]).stelle('R', [-190, fig.B]); const sx = fig.ctx.sk.schulter * 170;
      fig.greife('L', [sx + 250, fig.hipY + 270], 1.0, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      fig.greife('R', [-(sx + 250), fig.hipY + 270], -1.0, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor';
    },
  },
};
S.posen.rennen_wuetend.frei = true;
export const POSEN = S.posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleBigMom(stil, o = {}) { return baueMensch(stil, S, o); }
