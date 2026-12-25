// figur_kaido_plus.js – Kaido (Mensch-Form, One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Baut auf hilf_dorf_plus.js auf.
// erstelleKaido(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
// GRÖSSE: echt 7,10 m = rund 6035 px (Ruffy 1,74 m = 1479 px). EMPFOHLENER FILM-MASSSTAB 0.36 (dann rund 2170 px).
// Merkmale (FIGUREN_REFERENZ [W]): riesig, extrem muskulös, zwei lange Hörner, sehr langes schwarzes Haar, sehr langer schwarzer Schnurrbart, gezackter Kinnbart, viele Narben (große Narbe an der linken
// Körperseite), Schuppen-Tattoo am linken Arm mit Totenkopf, Stachelarmbänder an beiden Armen, Hose mit breitem Gürtel und Ketten, dunkelblaue Haut-Töne nicht belegt; dazu laut Auftrag ein lila Mantel
// über den Schultern (offen, Brust frei). Keule „Hassaikai“ (Stachelkeule). Posen: stehen, keule_ausholen (Keule hoch hinter den Kopf), keule_schlag (Keule schlägt nach unten-links), getroffen (Rückstoß),
// stuerzen (kippt nach hinten; getroffen und stuerzen: frei = Füße nicht am Boden-Test). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
import { baueMensch, satz, kopfUm, haarVornZeichnen, haarHintenZeichnen, grund, sanft, kurve, ellipse, TINTE } from './hilf_dorf_plus.js';

export const F = {
  haut: 0xdcae88, hautS: 0xa87a58, hautL: 0x5e3624, hautH: 0xf2cfae, nagel: 0xe8c6aa, narbe: 0x8a3a34, tattoo: 0x24303c,
  mantel: 0x6a3a98, mantelS: 0x42226a, mantelL: 0x22103a, mantelH: 0xb890e0, hose: 0x2c2c38, hoseL: 0x101018, gurt: 0x5a3a24, kette: 0xb4b8c4, gold: 0xe2b23c, schuh: 0x1e1a1c, stachel: 0x9a9eaa,
  haar: 0x15131a, haarS: 0x08070b, haarL: 0x050407, haarG: 0x55546a, horn: 0xeae2d0, hornS: 0xa89c84, braue: 0x08070b, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5,
};
const SATZ = (f) => ({
  haut: { h: f.haut, s: f.hautS, r: 0xc49670, l: f.hautL, g: f.hautH }, hemd: satz(f.mantel), mantel: satz(f.mantel, { s: f.mantelS, r: 0x5a2e84, l: f.mantelL, g: f.mantelH }),
  hose: satz(f.hose, { s: 0x1c1c26, r: 0x3c3c48, l: f.hoseL, g: 0x6a6a82 }), schuh: satz(f.schuh, { g: 0x5a505a }), haar: { h: f.haar, s: f.haarS, r: 0x201c28, l: f.haarL, g: f.haarG },
  horn: satz(f.horn, { s: f.hornS, r: 0xd0c6b0, l: 0x6a5c44, g: 0xffffff }), gurt: satz(f.gurt, { g: 0xa0764c }),
});
const feder = (c, x, y, len, w, dx, farbe) => { const { T, R } = c; T.form([kurve(R([[x - w, y, 1], [x + w, y, 1], [x + w * 0.9 + dx * 0.5, y - len * 0.6], [x + dx, y - len], [x - w * 0.9 + dx * 0.5, y - len * 0.6]]))], farbe, { d: 3, kontur: 4, schraff: false }); };
const S = {
  name: 'kaido', hoehe: 7.1, sk: { schulter: 1.85, rumpf: 1.0, bein: 0.82, hueft: 1.25, arm: 1.1 }, breit: 1.5, bauch: 0.3, dick: 1.55, kopfG: 0.78, hg: 1.5, fingerDick: 1.3,
  profil: (y) => (y < 900 ? 0.9 : y < 1200 ? 0.9 + 0.3 * (y - 900) / 300 : 1.2),
  kopfUmriss: kopfUm({ breit: 92, kief: 1.26, wange: 1.08, kinn: 4, lang: 236 }),
  farben: () => F, satz: (f) => SATZ(f), schuh: { art: 'stiefel' }, fuss: 1.1, hoseLang: true, hemW: 60, thighW: 76, hweit: 6, hemdUnten: 900, keineBrust: false,
  aermel: { art: 'nackt', dick: 1.12 },
  augen: { cx: 38, ek: 0.74, bw: 14, by: 22, braue: F.braue, iris: [0x1a1210, 0x4a2a1c, 0x8a5a38], offen: 0.9 },
  nase: { rueck: [[-3, 116], [-9, 96], [-12, 80], [-4, 70], [12, 73]], fl: [[16, 74], [22, 80], [20, 88]], w: 5.6 },
  zustandNull: {}, armHaar: true,
  hinten(c) {                                                             // lila Mantel hinter dem Körper
    const { T, C, R, wx, wy } = c, a = wx(0.5), w = wx(1), y = wy(1);
    const r = T.form([kurve(R([[-80, 1410], [0, 1416], [80, 1410], [180, 1384], [250, 1326], [262, 1160], [270 + a, 880], [290 + w, 620], [310 + w, 400 + y, 1], [180 + w, 380 + y], [0 + w, 392 + y], [-180 + w, 380 + y], [-310 + w, 400 + y, 1], [-290 + w, 620], [-270 + a, 880], [-262, 1160], [-250, 1326], [-180, 1384]]))], C.mantel, { d: 24 });
    for (const [u, o, b] of [[-290, 1100, 18], [280, 1060, 18], [-190, 780, 15], [190, 760, 15], [0, 700, 14]]) T.falte(r, R([[u, o], [u * 1.05, (o + 410) / 2], [u * 1.1, 420 + y]]), b, C.mantel);
    for (let x = -300; x <= 300; x += 50) feder(c, x + w, 420 + y, 70, 30, (x > 0 ? 8 : -8), satz(x % 100 ? 0x5a2e84 : 0x7a4aa8, { s: 0x34185a, l: 0x1a0c30, g: 0xc8a8f0 }));
    // dicker Seilgürtel (Shimenawa) hinten: gedrehtes Seil quer über dem Rücken, seitlich als Schlaufen mit weißen Papierzickzacks
    const sc = 0xd9c79a, sl = 0x8a7448;
    for (const q of [[[-250, 1060], [-100, 1000], [0, 996], [100, 1000], [250, 1060]], [[-250, 1006], [-100, 950], [0, 946], [100, 950], [250, 1006]]]) { T.linie(R(q), 24, TINTE, { a: 1, e: 1 }); T.linie(R(q), 17, sc, { a: 1, e: 1 }); }
    for (let x = -240; x <= 240; x += 30) T.linie(R([[x, 1044 - Math.abs(x) * 0.12], [x + 16, 990 - Math.abs(x) * 0.12]]), 3, sl, { a: 1, e: 1 });
    for (const sg of [-1, 1]) { const q = [[sg * 250, 1034], [sg * 300, 990], [sg * 296, 900], [sg * 256, 910], [sg * 250, 960]]; T.linie(R(q), 20, TINTE, { a: 1, e: 1 }); T.linie(R(q), 13, sc, { a: 1, e: 1 });
      for (let i = 0; i < 2; i++) T.form([kurve(R([[sg * (280 + i * 6), 900 - i * 70, 1], [sg * (312 + i * 6), 862 - i * 70], [sg * (292 + i * 6), 836 - i * 70], [sg * (318 + i * 6), 800 - i * 70], [sg * (280 + i * 6), 806 - i * 70, 1]]))], satz(0xf8f4ea, { s: 0xb8b4c4 }), { d: 3, kontur: 3.6, schraff: false }); }
  },
  schulter(c, s) {                                                        // Mantel hängt über den Schultern
    const { T, C, R } = c, r = T.form([kurve(R([[s * 60, 1424, 1], [s * 130, 1414], [s * 220, 1390], [s * 290, 1330], [s * 310, 1260, 1], [s * 260, 1276], [s * 190, 1310], [s * 120, 1346], [s * 70, 1366, 1]]))], C.mantel, { d: 14, kontur: 6.5 });
    T.linie(R([[s * 70, 1414], [s * 130, 1404], [s * 220, 1376], [s * 280, 1326]]), 5, F.mantelH, { ref: r, a: 0.3, e: 0.2 });
    for (let i = 0; i < 7; i++) feder(c, s * (96 + i * 30), 1390 - i * 12, 52, 15, s * 6, satz(i % 2 ? 0x5a2e84 : 0x8a58b8, { s: 0x34185a, l: 0x1a0c30, g: 0xc8a8f0 }));
  },
  /** nackte Brust: Hose mit Gürtel und Ketten kommt von den Hosen-Hooks; hier Narbe, Tattoo-Teile und Mantel-Vorderkanten */
  rumpf(c) {
    const { T, C, R, rumpf } = c;
    for (const s of [-1, 1]) {
      const r = T.form([kurve(R([[s * 236, 1326, 1], [s * 262, 1280], [s * 280, 1180], [s * 292, 1040], [s * 300, 840], [s * 310, 600], [s * 316, 420, 1], [s * 262, 410], [s * 238, 560], [s * 232, 780], [s * 226, 1000], [s * 222, 1170], [s * 224, 1280]]))], C.mantel, { d: 16 });
      T.falte(r, R([[s * 280, 1000], [s * 276, 780], [s * 290, 560]]), 14, C.mantel);
    }
    const tr = T.form([kurve(R([[-190, 1380, 1], [-150, 1420], [-60, 1440], [0, 1440], [60, 1440], [150, 1420], [190, 1380, 1], [200, 1250], [176, 1120], [150, 1050, 1], [-150, 1050, 1], [-176, 1120], [-200, 1250]]))], C.haut, { d: 14 });
    for (const s of [-1, 1]) { T.linie(R([[s * 20, 1366], [s * 70, 1350], [s * 130, 1364]]), 4.4, F.hautL, { ref: tr }); for (const v of [1260, 1180, 1100]) T.linie(R([[s * 14, v], [s * 62, v - 4]]), 3.4, F.hautL, { ref: tr }); T.linie(R([[s * 120, 1240], [s * 134, 1170], [s * 126, 1100]]), 2.8, F.hautL, { ref: tr, a: 0.5, e: 0.3 }); }
    T.linie(R([[0, 1380], [0, 1080]]), 3.6, F.hautL, { ref: tr, a: 0.6, e: 0.4 });
    // große Kreuznarbe rechts am Bauch (Bild links) und Schuppen-Tattoo links an Brust (Bild rechts)
    for (const q of [[[-146, 1196], [-124, 1150], [-92, 1096]], [[-150, 1100], [-122, 1148], [-84, 1190]]]) { T.linie(R(q), 11, F.narbe, { ref: tr, a: 0.4, e: 0.4 }); T.linie(R(q), 4, 0xc46a60, { ref: tr, a: 0.4, e: 0.4 }); }
    for (const [x, y, a] of [[-136, 1180, 0.7], [-112, 1160, 0.7], [-96, 1112, 0.7], [-138, 1110, -0.7], [-110, 1128, -0.7], [-92, 1176, -0.7]]) T.linie(R([[x - 9, y - 9 * a], [x + 9, y + 9 * a]]), 3, F.narbe, { ref: tr });
    for (let rw = 0; rw < 6; rw++) for (let cl = 0; cl < 5; cl++) { const x = 70 + cl * 26 + (rw % 2) * 13, y = 1340 - rw * 36; T.linie(R([[x - 11, y + 4], [x, y - 8], [x + 11, y + 4]]), 3.2, F.tattoo, { ref: tr, a: 1, e: 1 }); }
    const hb = T.form([kurve(R([[-136, 1060, 1], [0, 1050], [136, 1060, 1], [140, 960, 1], [0, 940], [-140, 960, 1]]))], C.hose, { d: 8, kontur: 5.5, schraff: false }); void hb;
    const g = T.form([kurve(R([[-140, 1040, 1], [0, 1030], [140, 1040, 1], [142, 980, 1], [0, 968], [-142, 980, 1]]))], C.gurt, { d: 7, kontur: 6, schraff: false });
    for (let u = -120; u <= 120; u += 30) T.linie(R([[u, 1034], [u, 974]]), 2.6, 0x2c1a0c, { ref: g, a: 0.7, e: 0.7 });
    const p = rumpf([0, 1006]); T.form([ellipse(p[0], p[1], 34, 30)], satz(0xe2b23c, { g: 0xfff0a0 }), { d: 4, kontur: 5, schraff: false });
    for (const s of [-1, 1]) { const q = R([[s * 150, 1000], [s * 190, 900], [s * 170, 780], [s * 200, 700]]); T.linie(q, 8, TINTE, { a: 1, e: 1 }); T.linie(q, 4, 0xb4b8c4, { a: 1, e: 1 }); for (let i = 1; i < q.length; i++) { const pp = q[i]; T.flaeche([ellipse(pp[0], pp[1], 10, 12)], { farbe: 0xb4b8c4, kontur: 2.6 }); } }
  },
  koerperExtra(c, r, l) {                                                 // Narbe an der linken Körperseite (Bild rechts), Bauchmuskeln
    const { T, F, sp } = c;
    for (const s of [-1, 1]) for (const v of [1210, 1130, 1050]) l(sp([[10, v], [44, v - 4]], s), 3.2);
    l([[0, 1250], [0, 1000]], 3.4);
  },
  kopfLinien(c, l, kf, r0) {                                              // Narben, Stirnfalten, Schnurrbart (im Gesicht)
    const { T, C, F, G } = c, b = (q) => q.map((p) => G(p));
    for (const v of [184, 170]) l([[-48, v], [0, v + 3], [48, v]], 2.8, F.hautL, { a: 0.1, e: 0.1 });
    for (const s of [-1, 1]) { l([[s * 30, 94], [s * 42, 66], [s * 40, 46]], 3.6, F.hautL, { a: 0.1, e: 0.3 }); l([[s * 64, 104], [s * 80, 102]], 2.4, F.hautL); }
    l([[44, 170], [58, 140], [54, 110]], 6, F.narbe, { a: 0.3, e: 0.2 }); l([[48, 148], [60, 148]], 3, F.narbe); l([[-56, 70], [-44, 56], [-34, 44]], 5, F.narbe, { a: 0.3, e: 0.2 });
    // langer Schnurrbart: hängt links und rechts vom Mund nach unten
    for (const s of [-1, 1]) T.clip(r0, kurve(b([[s * 4, 70], [s * 40, 66], [s * 70, 50], [s * 84, 10], [s * 80, -30 - kf], [s * 68, 6], [s * 44, 34], [s * 6, 50]])), C.haar.h);
    T.clip(r0, kurve(b([[-8, 56], [0, 50], [8, 56], [10, 70], [-10, 70]])), C.haar.h);
  },
  unterGesicht(c, kf) {                                                   // gezackter Kinnbart + Schnurrbartenden unter dem Kinn
    const { T, C } = c, b = (q) => q.map((p) => c.G(p));
    T.form([kurve(b([[-34, 12, 1], [-36, -20 - kf], [-24, -50 - kf], [-14, -30 - kf], [-8, -70 - kf], [0, -34 - kf], [8, -78 - kf], [14, -30 - kf], [24, -56 - kf], [36, -20 - kf], [34, 12, 1]]))], C.haar, { d: 6, kontur: 5.5, schraff: false });
  },
  haarHinten(c) {                                                         // sehr lange, wilde schwarze Mähne bis zum Rücken
    haarHintenZeichnen(c, { locken: [[[-62, 176], [-150, 40], 56, 0.1], [[-66, 130], [-176, -80], 60, 0.08], [[-60, 90], [-180, -200], 62, 0.06], [[-50, 40], [-150, -320], 56, 0.05], [[62, 176], [152, 44], 56, -0.1], [[66, 130], [178, -76], 60, -0.08], [[60, 90], [182, -196], 62, -0.06], [[50, 40], [152, -316], 56, -0.05], [[-30, 190], [-60, 110], 50, 0.1], [[30, 190], [60, 112], 50, -0.1]], kappe: [100, 108], h0: 136 });
  },
  haarVorn(c) {
    haarVornZeichnen(c, {
      locken: [[[-90, 196], [-110, 60], 36, 0.08], [[90, 196], [112, 64], 36, -0.08], [[-56, 214], [-76, 150], 30, 0.1], [[-22, 220], [-36, 156], 30, 0.1], [[14, 220], [6, 150], 28, 0.08], [[48, 216], [62, 156], 28, -0.08]],
      haube: [[-96, 170, 1], [-102, 212], [-84, 248], [-44, 266], [0, 270], [44, 266], [84, 248], [102, 212], [96, 170, 1], [72, 200], [34, 208], [0, 204], [-34, 208], [-72, 200]],
      linien: [[[-94, 172], [-100, 120]], [[94, 172], [100, 124]], [[-30, 200], [-34, 176]], [[26, 200], [30, 178]]], glanz: [[[-72, 236], [-40, 254], [-8, 258]]],
    });
  },
  vorKopf(c) {                                                            // langer, hängender Fu-Manchu-Schnurrbart + schwere finstere Brauen
    const { T, C, G, F } = c, b = (q) => q.map((p) => G(p));
    for (const s of [-1, 1]) {
      const m = T.form([kurve(b([[s * 6, 70, 1], [s * 44, 70], [s * 86, 54], [s * 112, 20], [s * 124, -60], [s * 130, -160], [s * 118, -250, 1], [s * 104, -170], [s * 96, -80], [s * 84, -4], [s * 56, 36], [s * 6, 52, 1]]))], C.haar, { d: 6, kontur: 5.5, schraff: false });
      T.linie(b([[s * 50, 60], [s * 96, 30], [s * 114, -60], [s * 116, -170]]), 3.2, C.haar.g, { ref: m, a: 0.2, e: 0.3 }); T.linie(b([[s * 40, 56], [s * 84, 12], [s * 100, -80]]), 2.6, C.haar.l, { ref: m, a: 0.3, e: 0.3 });
    }
    for (const s of [-1, 1]) { T.linie(b([[s * 8, 138], [s * 44, 142], [s * 84, 166]]), 17, C.haar.h, { a: 0.5, e: 0.2 }); T.linie(b([[s * 20, 98], [s * 52, 92], [s * 76, 100]]), 6, F.hautS, { a: 0.3, e: 0.3 }); }
  },
  kopfOben(c) {                                                           // zwei lange Hörner: erst seitlich nach außen, dann nach oben gebogen
    const { T, C, H } = c;
    for (const s of [-1, 1]) {
      const r = T.form([kurve([[s * 56, 232, 1], [s * 100, 252], [s * 156, 290], [s * 204, 346], [s * 234, 420], [s * 244, 510], [s * 230, 590], [s * 206, 660, 1], [s * 196, 590], [s * 196, 520], [s * 180, 450], [s * 146, 396], [s * 100, 344], [s * 56, 300], [s * 30, 262, 1]].map(H))], C.horn, { d: 12, kontur: 6.5 });
      for (const [x, y] of [[84, 276], [122, 308], [160, 346], [190, 396], [204, 452], [208, 512], [206, 570]]) T.linie([[s * (x - 18), y - 10], [s * (x + 18), y + 8]].map(H), 3, F.hornS, { ref: r, a: 1, e: 1 });
      T.linie([[s * 70, 290], [s * 150, 330], [s * 212, 420], [s * 226, 540]].map(H), 5, 0xffffff, { ref: r, a: 0.3, e: 0.2 });
    }
  },
  armNach(c, X, b, r, sg) {                                               // Schuppen-Tattoo am linken Arm (Bild rechts)
    if (X !== 'L') return; const { T, F } = c;
    for (let rw = 0; rw < 9; rw++) for (let k = 0; k < 3; k++) { const t = 0.16 + rw * 0.075, u = (k - 1) * 0.52 + (rw % 2) * 0.26; T.linie([b.an(t + 0.02, u - 0.2), b.an(t - 0.02, u), b.an(t + 0.02, u + 0.2)], 3, F.tattoo, { ref: r, a: 1, e: 1 }); }
  },
  armZeichnen: undefined,
  posen: {
    stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; grund(fig, { fuss: 110, armX: 80 }); },
    keule_ausholen(fig, Z, K) {                                           // Keule über den Kopf nach hinten geholt (beide Hände nacheinander: Rechte am Griff)
      const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(10, fig.hipY - 6, 0); K.bauch.rotation.z = -0.08; K.brust.rotation.z = -0.18; K.kopf.rotation.z = -0.06;
      fig.stelle('L', [230, fig.B]).stelle('R', [-230, fig.B]);
      fig.greife('R', [-sx - 60, fig.schY + 420], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'kanabo'; Z.propW.R = -0.9;
      fig.greife('L', [sx + 460, fig.schY - 200], 0.4); Z.hand.L = 'faust'; Z.arm.L = 'vor';
    },
    keule_schlag(fig, Z, K) {                                             // Keule saust nach unten-links, Körper dreht mit
      const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(-14, fig.hipY - 14, 0); K.bauch.rotation.z = 0.14; K.brust.rotation.z = 0.28; K.kopf.rotation.z = 0.08;
      fig.stelle('L', [250, fig.B]).stelle('R', [-250, fig.B]);
      fig.greife('R', [-sx - 380, fig.schY - 120], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'kanabo'; Z.propW.R = 1.9;
      fig.greife('L', [sx + 200, fig.schY - 260], 0.5); Z.hand.L = 'faust'; Z.arm.L = 'vor';
    },
    getroffen(fig, Z, K) {                                                // Rückstoß nach rechts, Kopf zurück, Arme fliegen hoch
      const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(50, fig.hipY - 4, 0); K.bauch.rotation.z = -0.18; K.brust.rotation.z = -0.3; K.hals.rotation.z = -0.1; K.kopf.rotation.z = -0.22;
      fig.stelle('L', [260, fig.B + 60], 0.1).stelle('R', [-190, fig.B]);
      fig.greife('R', [-sx - 300, fig.schY + 240], null, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
      fig.greife('L', [sx + 260, fig.schY + 120], null, { knick: -1 }); Z.hand.L = 'offen'; Z.arm.L = 'vor';
    },
    stuerzen(fig, Z, K) {                                                 // kippt nach hinten (rechts), Beine heben ab, Arme rudern
      const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(80, fig.hipY + 80, 0); K.becken.rotation.z = -0.55; K.bauch.rotation.z = -0.12; K.brust.rotation.z = -0.12; K.hals.rotation.z = -0.1; K.kopf.rotation.z = -0.15;
      K.oberschenkel_L.rotation.z = 0.5; K.unterschenkel_L.rotation.z = -0.5; K.oberschenkel_R.rotation.z = 0.9; K.unterschenkel_R.rotation.z = 0.4;
      fig.greife('R', [-sx - 360, fig.schY + 300], null, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
      fig.greife('L', [sx + 300, fig.schY + 20], null, { knick: -1 }); Z.hand.L = 'offen'; Z.arm.L = 'vor';
    },
  },
};
S.posen.getroffen.frei = true; S.posen.stuerzen.frei = true;
export const POSEN = S.posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleKaido(stil, o = {}) { return baueMensch(stil, S, o); }
