// figur_dadan_plus.js – Curly Dadan (One Piece, Fan-Figur), Chefin der Bergräuber, im „Stil 3 Tusche Plus“ (24.12.2026). Baut auf hilf_dorf_plus.js auf.
// erstelleDadan(stil, {x, y, massstab}) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
// GRÖSSE: 2,21 m (Wiki laut FIGUREN_REFERENZ.md) = rund 1880 px bis zum Scheitel (Ruffy 1,74 m = 1479 px). Film-Maßstab 1 passt ins Hochformat.
// Merkmale (FIGUREN_REFERENZ „Nachtrag 1“): massig, lockiges langes ORANGES Haar, helle Haut, grimmiger Blick, raucht immer (Zigarette im Mundwinkel), WEISSE Bluse,
// KARIERTE Hose (kein Rock), dicker schwarzer Gürtel mit Schnalle, Perlenkette, zwei Ohrringe, schwarze Stiefel. Dazu eigene Gesichtszüge: breite Kiefer, kräftige Nase,
// dicke Lippen, Tränensäcke, Nasolabialfalten, Stirnfalte.
// Posen: stehen, arme_verschraenkt, schimpfen (rechte Faust hoch, linke Hand in der Hüfte, Mund auf). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
import { baueMensch, satz, kopfUm, haarVornZeichnen, haarHintenZeichnen, grund, sanft, kurve, ellipse, TINTE } from './hilf_dorf_plus.js';

export const F = {
  haut: 0xf7d3b4, hautS: 0xd49c78, hautL: 0x8a4a34, hautH: 0xfff0dc, nagel: 0xfbdcc8, bluse: 0xf6f4ee, hose: 0x6b5a3e, hoseL: 0x2e2216, karo: 0x2f3b2a, karo2: 0xb08a4a, gurt: 0x1c1a20, gold: 0xe2b23c, perle: 0xf5f0e6,
  schuh: 0x1d1b22, schuhH: 0x5a5060, haar: 0xe9772a, haarS: 0xa84a14, haarL: 0x7a3010, haarG: 0xffb878, braue: 0x7a3010, mund: 0x7a1c24, zunge: 0xd9605e, zahn: 0xfbfaf5,
};
const SATZ = (f) => ({
  haut: { h: f.haut, s: f.hautS, r: 0xe6b490, l: f.hautL, g: f.hautH }, hemd: satz(f.bluse, { s: 0xb4b6c8, r: 0xd8dae6, l: 0x7a7e98, g: 0xffffff }), hose: satz(f.hose, { g: 0xa08a60 }),
  schuh: satz(f.schuh, { g: 0x5a5060 }), haar: { h: f.haar, s: f.haarS, r: 0xc85a1c, l: f.haarL, g: f.haarG }, gurt: satz(f.gurt, { g: 0x5a5a72 }), gold: satz(f.gold, { g: 0xfff0a0 }), perle: satz(f.perle, { s: 0xbcb6b0 }),
});
/** Karomuster auf einer Hosenfläche (ref = Fläche), Q/Q2 = Gliedkoordinaten */
const karo = (c, r, Q, Q2, s) => {
  const { T, F } = c;
  for (const q of [-54, -27, 0, 27, 54]) { T.linie([Q(0, q), Q(1, q * 0.95)], 4.4, F.karo, { ref: r, a: 0.9, e: 0.9, alpha: 0.75 }); T.linie([Q2(0, q * 0.8), Q2(1, q * 0.72)], 4.4, F.karo, { ref: r, a: 0.9, e: 0.9, alpha: 0.75 }); }
  for (const t of [0.05, 0.22, 0.39, 0.56, 0.73, 0.9]) { T.linie([Q(t, -90), Q(t, 90)], 4.4, F.karo, { ref: r, a: 0.9, e: 0.9, alpha: 0.75 }); T.linie([Q2(t, -80), Q2(t, 80)], 4.4, F.karo, { ref: r, a: 0.9, e: 0.9, alpha: 0.75 }); }
  for (const t of [0.14, 0.48, 0.82]) T.linie([Q(t, -90), Q(t, 90)], 2.2, F.karo2, { ref: r, a: 0.9, e: 0.9 });
};
const S = {
  name: 'dadan', hoehe: 2.21, sk: { schulter: 1.15, rumpf: 1.0, bein: 0.95, hueft: 1.12, arm: 0.98 }, breit: 1.12, bauch: 0.32, dick: 1.18, kopfG: 1.1, hg: 1.4, zig: true,
  kopfUmriss: kopfUm({ breit: 90, kief: 1.12, wange: 1.1, kinn: 2 }),
  farben: () => F, satz: (f) => SATZ(f), schuh: { art: 'stiefel' }, fuss: 1.06, hoseLang: true, hweit: 6, hemW: 54, hemdV: 0.5, keineBrust: false,
  aermel: { art: 'lang', satz: 'hemd', bund: true, dick: 1.04 },
  augen: { cx: 37, ek: 0.74, bw: 11, by: 22, braue: F.braue, iris: [0x2a1a10, 0x6a4020, 0xb08050], offen: 0.9 },
  nase: { rueck: [[-2, 112], [-8, 94], [-12, 80], [-4, 70], [11, 73]], fl: [[14, 76], [22, 82], [20, 90]], w: 5.2 },
  hoseMuster: karo,
  hosenVorn(c) {
    const { T, C, R, F } = c, BUND = [[-116, 960, 1], [0, 950], [116, 960, 1], [126, 908], [130, 870], [74, 828], [16, 800], [0, 796], [-16, 800], [-74, 828], [-130, 870], [-126, 908]];
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    for (let x = -120; x <= 120; x += 30) T.linie(R([[x, 960], [x, 796]]), 4, F.karo, { ref: r, a: 0.9, e: 0.9, alpha: 0.75 });
    for (let y = 800; y <= 950; y += 30) T.linie(R([[-130, y], [130, y]]), 4, F.karo, { ref: r, a: 0.9, e: 0.9, alpha: 0.75 });
    T.linie(R([[2, 940], [5, 870], [1, 796]]), 4.4, TINTE, { ref: r }); void C;
  },
  /** dicker schwarzer Gürtel mit goldener Schnalle, Perlenkette */
  vorn(c) {
    const { T, C, R, F, rumpf } = c;
    const g = T.form([kurve(R([[-134, 976, 1], [-60, 970], [0, 968], [60, 970], [134, 976, 1], [136, 918, 1], [60, 912], [0, 910], [-60, 912], [-136, 918, 1]]))], C.gurt, { d: 10, kontur: 5.5, schraff: false });
    T.linie(R([[-120, 962], [-40, 958], [30, 958], [124, 964]]), 3.4, 0x5a5a72, { ref: g, a: 0.5, e: 0.5 });
    const b = rumpf([0, 944]), sc = T.form([kurve([[b[0] - 36, b[1] + 36, 1], [b[0] + 36, b[1] + 36, 1], [b[0] + 36, b[1] - 36, 1], [b[0] - 36, b[1] - 36, 1]])], C.gold, { d: 6, kontur: 5, schraff: false });
    T.form([kurve([[b[0] - 20, b[1] + 20, 1], [b[0] + 20, b[1] + 20, 1], [b[0] + 20, b[1] - 20, 1], [b[0] - 20, b[1] - 20, 1]])], C.gurt, { d: 3, kontur: 3.4, schraff: false }); T.linie([[b[0] - 36, b[1]], [b[0] - 20, b[1]]], 3, TINTE, { ref: sc });
    const kette = []; for (let i = 0; i <= 10; i++) { const t = i / 10; kette.push([-62 + 124 * t, 1318 - Math.sin(Math.PI * t) * 64 + (t - 0.5) ** 2 * 0 - 0]); }
    for (const [x, y] of kette) { const p = rumpf([x, y]); T.form([ellipse(p[0], p[1], 10.5, 10.5)], C.perle, { d: 3, kontur: 3.6, schraff: false }); T.clip(0, ellipse(p[0] - 3, p[1] + 3, 3, 3), 0xffffff); }
    void F;
  },
  kopfLinien(c, l, kf) {
    const { F } = c;
    for (const v of [180, 166]) l([[-44, v], [0, v + 2], [44, v]], 2.6, F.hautL, { a: 0.1, e: 0.1 });
    for (const s of [-1, 1]) {
      l([[s * 24, 96], [s * 36, 88], [s * 50, 94]], 3, F.hautL, { a: 0.2, e: 0.2 }); l([[s * 24, 90], [s * 38, 82], [s * 52, 88]], 2.4, F.hautL, { a: 0.2, e: 0.2 });     // Tränensäcke
      l([[s * 30, 94], [s * 42, 66], [s * 40, 44]], 3.6, F.hautL, { a: 0.1, e: 0.3 }); l([[s * 66, 110], [s * 78, 116]], 2.4, F.hautL);                                        // Nasolabialfalte, Krähenfüße
    }
    l([[-46, 52], [-30, 46], [-14, 44]], 6, 0xc86a6a, { a: 0.5, e: 0.5 }); void kf;                                                                                          // volle Oberlippe, kräftiger Ton
  },
  vorKopf(c) {                                                            // zwei goldene Ohrringe an jedem Ohr
    const { T, C, P, UM } = c, ow = UM[6][0] - 2;
    for (const s of [-1, 1]) for (const [dy, rr] of [[84, 11], [62, 8]]) { const p = P([s * (ow + 12), dy]); T.form([ellipse(p[0], p[1], rr, rr * 1.2)], C.gold, { d: 3, kontur: 3.6, schraff: false }); T.clip(0, ellipse(p[0], p[1], rr * 0.5, rr * 0.7), 0xe9e2d0); }
  },
  haarHinten(c) {
    haarHintenZeichnen(c, {
      locken: [[[-60, 176], [-150, 90], 60, 0.18], [[-66, 130], [-160, 20], 62, 0.14], [[-60, 90], [-140, -40], 58, 0.12], [[60, 176], [152, 94], 60, -0.18], [[66, 130], [162, 24], 62, -0.14], [[60, 90], [142, -36], 58, -0.12]],
      kappe: [100, 108], h0: 134, kringel: [[-132, 30, 34, 34], [-150, 84, 30, 30], [-126, -22, 30, 30], [134, 30, 34, 34], [152, 84, 30, 30], [128, -20, 30, 30]],
    });
  },
  haarVorn(c) {
    haarVornZeichnen(c, {
      locken: [[[-92, 200], [-104, 90], 40, 0.1], [[-80, 196], [-82, 118], 30, -0.06], [[92, 200], [106, 94], 40, -0.1], [[80, 196], [82, 120], 30, 0.06],
        [[-58, 218], [-72, 150], 32, 0.12], [[-30, 222], [-44, 158], 32, 0.14], [[0, 222], [10, 150], 32, 0.1], [[28, 222], [38, 162], 30, -0.12], [[56, 218], [68, 164], 30, -0.12]],
      haube: [[-96, 172, 1], [-104, 214], [-86, 250], [-44, 270], [0, 276], [44, 270], [86, 250], [104, 214], [96, 172, 1], [74, 204], [32, 214], [0, 210], [-32, 214], [-74, 204]],
      bueschel: [[[-70, 220], [-128, 244], 58, 0.18], [[-42, 244], [-90, 290], 56, 0.14], [[-6, 252], [-30, 304], 56, 0.12], [[32, 248], [66, 298], 54, -0.12], [[64, 224], [124, 258], 58, -0.18]],
      kringel: [[-112, 244, 34, 30], [-84, 292, 32, 28], [-30, 308, 32, 28], [70, 302, 32, 28], [124, 258, 34, 30], [-124, 130, 22, 22], [126, 134, 22, 22]],
      linien: [[[-92, 170], [-97, 120]], [[92, 170], [98, 122]], [[-30, 196], [-34, 168]], [[24, 196], [28, 170]]],
      glanz: [[[-76, 238], [-44, 258], [-8, 262]], [[-96, 206], [-90, 224]], [[60, 250], [86, 236]]],
    });
  },
  posen: {
    stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; grund(fig, { armX: 78 }); },
    arme_verschraenkt(fig, Z, K) {                                        // Arme vor der Brust gekreuzt, Hände greifen die Oberarme, Kopf leicht gehoben (grimmig)
      K.becken.position.set(0, fig.hipY + 14, 0); K.kopf.rotation.z = -0.04; K.brust.rotation.z = 0.02; fig.stelle('L', [130, fig.B]).stelle('R', [-130, fig.B]);
      const y = fig.schY - 200;
      fig.greife('R', [150, y - 20], 0.6, { knick: -1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor';
      fig.greife('L', [-150, y + 30], -0.6, { knick: 1 }); Z.hand.L = 'faust'; Z.arm.L = 'vor';
    },
    schimpfen(fig, Z, K) {                                                // rechte Faust droht, linke Hand in der Hüfte, Oberkörper vor, Mund auf
      K.becken.position.set(8, fig.hipY + 12, 0); K.bauch.rotation.z = 0.06; K.brust.rotation.z = -0.1; K.kopf.rotation.z = 0.08;
      fig.stelle('L', [150, fig.B]).stelle('R', [-170, fig.B]);
      fig.greife('R', [-420, fig.schY + 260], null, { knick: 1 }); Z.hand.R = 'zeigen'; Z.arm.R = 'vor';
      fig.greife('L', [290, fig.hipY + 130], 1.0, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor'; Z.mundAuf = 0.8;
    },
  },
};
export const POSEN = S.posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleDadan(stil, o = {}) { return baueMensch(stil, S, o); }
