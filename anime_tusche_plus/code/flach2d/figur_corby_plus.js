// figur_corby_plus.js – Corby (Koby) und Alvida (One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (24.12.2026). Baut auf hilf_dorf_plus.js auf.
// erstelleCorby(stil, {x, y, massstab}) und erstelleAlvida(stil, {x, y, massstab}) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
// CORBY: Kind, 1,28 m = rund 1090 px (Ruffy 1,74 m = 1479 px): ROSA Haare (Topfschnitt mit Pony), große runde Brille, kleiner schmaler Körper, großer Kopf, ängstliche Augen, weites gestreiftes
//   Hemd (blau-weiß), Strickgürtel, dunkle kurze Hose, barfuß. Posen: stehen, zittern (Knie zusammen, Hände vor der Brust, Zitterstriche, Z.zittern = 1), salutieren (rechte Hand an die Stirn).
// ALVIDA: sehr dicke große Piratin, 2,70 m = rund 2300 px, EMPFOHLENER FILM-MASSSTAB 0.65: schwarze lange Locken, Sommersprossen, kräftiges Kinn, dicke rote Lippen, blauer Lidschatten,
//   großer Hut mit langer roter Feder, goldene Ohrringe und Kette, weites violettes Kleid mit Goldborte bis zu den Waden, Stiefel, EISENKEULE (Keule mit Nieten).
//   Posen: stehen (Keule locker in der rechten Hand, Kopf des Eisens auf dem Boden-Abstand), keule_schwingen (Keule hoch über dem Kopf). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
// Hinweis: Wiki-Seiten waren beim Bauen nicht abrufbar (HTTP 402); Kleidung von Corby und Alvida ist nach Erinnerung/Anime-Eindruck gewählt, Maße nur grob (siehe Bericht).
import { baueMensch, satz, kopfUm, haarVornZeichnen, haarHintenZeichnen, grund, sanft, kurve, ellipse, TINTE } from './hilf_dorf_plus.js';

// ====================== CORBY ======================
export const FC = {
  haut: 0xf6d2b4, hautS: 0xd6a080, hautL: 0x8a4a34, hautH: 0xfff0dc, nagel: 0xfbdcc8, hemd: 0x6a9ad4, streifen: 0xf6f4ee, hose: 0x4a3c34, hoseL: 0x1e1814, seil: 0xc8a468,
  haar: 0xf08cae, haarS: 0xc4547a, haarL: 0x8a2a50, haarG: 0xffc8dc, braue: 0xb4547a, rahmen: 0x3a2c28, glas: 0xe4f4fc, mund: 0x6a1c24, zunge: 0xd9605e, zahn: 0xfbfaf5,
};
const SC = {
  name: 'corby', hoehe: 1.28, sk: { schulter: 0.74, rumpf: 0.86, bein: 0.7, hueft: 0.7, arm: 0.78 }, breit: 0.86, dick: 0.74, kopfG: 1.42, hg: 1.1, fingerDick: 0.9,
  kopfUmriss: kopfUm({ breit: 86, kief: 0.9, wange: 1.04, kinn: -4, lang: 226 }),
  farben: () => FC,
  satz: (f) => ({ haut: { h: f.haut, s: f.hautS, r: 0xe6b490, l: f.hautL, g: f.hautH }, hemd: satz(f.hemd, { s: 0x4a6aa4, g: 0xb4d0f0 }), hose: satz(f.hose), schuh: satz(0x3a2a1c), haar: { h: f.haar, s: f.haarS, r: 0xd86a90, l: f.haarL, g: f.haarG }, seil: satz(f.seil) }),
  schuh: { art: 'barfuss' }, fuss: 0.95, hoseLang: false, hl: 0.98, hweit: 2, hemdUnten: 880,
  aermel: { art: 'lang', satz: 'hemd', bund: false, dick: 1.3 }, keineBrust: true,
  augen: { cx: 40, ek: 0.98, bw: 7, by: 28, braue: FC.braue, iris: [0x2a2a50, 0x4a5a98, 0x9ab0e8], offen: 1.06 },
  nase: { rueck: [[-1, 108], [-5, 96], [-6, 84], [-1, 78], [6, 80]], fl: [[8, 80], [11, 85]], w: 3.6 },
  zustandNull: {},
  hemdMuster(c, r, s) { for (let y = 1390; y > 880; y -= 56) c.T.linie(c.R([[s * 6, y], [s * 210, y - 8]]), 22, FC.streifen, { ref: r, a: 1, e: 1 }); },
  hosenVorn(c) { const { T, R, F } = c, B = [[-120, 960, 1], [0, 950], [120, 960, 1], [126, 870], [70, 828], [0, 796], [-70, 828], [-126, 870]]; const r = T.flaeche([kurve(R(B))], { farbe: F.hose, kontur: 0 }); T.linie(R([[2, 940], [5, 870], [1, 800]]), 4, TINTE, { ref: r }); },
  vorn(c) {                                                               // Strickgürtel mit Knoten
    const { T, R, rumpf } = c, g = T.form([kurve(R([[-136, 940, 1], [0, 930], [136, 940, 1], [138, 896, 1], [0, 886], [-138, 896, 1]]))], satz(FC.seil), { d: 6, kontur: 4.6, schraff: false });
    for (let x = -120; x < 130; x += 22) T.linie(R([[x, 934], [x + 12, 892]]), 2.4, 0x8a6a3a, { ref: g, a: 1, e: 1 });
    const k = rumpf([40, 912]); T.linie([k, [k[0] + 16, k[1] - 110], [k[0] + 4, k[1] - 150]], 9, TINTE, { a: 1, e: 1 }); T.linie([k, [k[0] + 16, k[1] - 110], [k[0] + 4, k[1] - 150]], 5, FC.seil, { a: 1, e: 1 });
  },
  kopfLinien(c, l) {
    const { F } = c; for (const s of [-1, 1]) { l([[s * 56, 70], [s * 64, 74]], 2.6, 0xe0907a, { a: 0.3, e: 0.3 }); }
    l([[-30, 190], [-8, 196], [14, 192]], 2, F.hautL, { a: 0.1, e: 0.1, alpha: 0 });
  },
  haarHinten(c) { haarHintenZeichnen(c, { locken: [[[-58, 176], [-100, 100], 40, 0.1], [[58, 176], [102, 104], 40, -0.1]], kappe: [92, 106], h0: 132 }); },
  haarVorn(c) {                                                           // Topfschnitt mit geradem Pony
    haarVornZeichnen(c, {
      locken: [[[-86, 190], [-96, 96], 38, 0.06], [[86, 190], [98, 98], 38, -0.06], [[-60, 206], [-62, 150], 30, 0.04], [[-30, 212], [-30, 154], 30, 0.04], [[0, 214], [2, 152], 30, 0.0], [[30, 212], [32, 154], 30, -0.04], [[60, 206], [62, 150], 30, -0.04]],
      haube: [[-92, 150, 1], [-100, 204], [-80, 244], [-40, 262], [0, 268], [40, 262], [80, 244], [100, 204], [92, 150, 1], [70, 152], [36, 158], [0, 156], [-36, 158], [-70, 152]],
      linien: [[[-90, 156], [-94, 110]], [[90, 156], [94, 112]], [[-48, 190], [-50, 160]], [[0, 192], [1, 160]], [[48, 190], [50, 160]]], glanz: [[[-70, 236], [-38, 254], [-6, 258]], [[-96, 190], [-92, 214]]],
    });
  },
  vorKopf(c) {                                                            // große runde Brille mit dünnem Rahmen
    const { T, F, G } = c;
    for (const s of [-1, 1]) { const p = G([s * 40, 118]); T.flaeche([ellipse(p[0], p[1], 44, 42)], { farbe: F.glas, kontur: 0 }); }
    for (const s of [-1, 1]) { const p = G([s * 40, 118]), e = ellipse(p[0], p[1], 44, 42); T.linie([...e, e[0]], 4.6, F.rahmen, { a: 1, e: 1, n: 3 }); T.linie([[p[0] - 18, p[1] + 20], [p[0] + 14, p[1] + 30]], 3, 0xffffff, { a: 0.3, e: 0.3 }); }
    T.linie([G([-6, 122]), G([0, 128]), G([6, 122])], 4.4, F.rahmen, { a: 1, e: 1 }); for (const s of [-1, 1]) T.linie([G([s * 82, 126]), G([s * 100, 128])], 4, F.rahmen, { a: 1, e: 1 });
  },
  posen: {
    stehen(fig, Z, K) { K.kopf.rotation.z = 0.03; grund(fig, { fuss: 70, armX: 30 }); },
    zittern(fig, Z, K) {                                                  // Knie zusammen, Schultern hoch, Hände fest vor der Brust, Zitterstriche
      K.becken.position.set(0, fig.hipY + 17, 0); K.bauch.rotation.z = 0.03; K.brust.rotation.z = 0.04; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.06;
      fig.stelle('L', [40, fig.B]).stelle('R', [-40, fig.B]); const sx = fig.ctx.sk.schulter * 170;
      fig.greife('R', [-36, fig.schY - 170], 0.4, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor';
      fig.greife('L', [36, fig.schY - 190], -0.4, { knick: -1 }); Z.hand.L = 'faust'; Z.arm.L = 'vor'; Z.zittern = 1; void sx;
    },
    salutieren(fig, Z, K) {                                               // gerade Haltung, rechte Hand an die Stirn, linker Arm steif am Körper
      K.kopf.rotation.z = -0.03; K.brust.rotation.z = -0.02; fig.stelle('L', [60, fig.B]).stelle('R', [-60, fig.B]);
      fig.greife('R', [-170, fig.schY + 120], null, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
      fig.greife('L', [fig.ctx.sk.schulter * 170 + 24, fig.schY - 330], 0.04); Z.hand.L = 'faust';
    },
  },
};
// ====================== ALVIDA ======================
export const FA = {
  haut: 0xf0c4a0, hautS: 0xc88a68, hautL: 0x7e4a30, hautH: 0xfce0c4, nagel: 0xf8d4c0, kleid: 0x7a3aa8, borte: 0xe2b23c, rot: 0xc4262c, hut: 0x2a2f78, feder: 0xd62b2b, gold: 0xe2b23c, schuh: 0x2a1c18, schuhH: 0x6a5040, hose: 0x7a3aa8, hoseL: 0x3a1858,
  haar: 0x1a1620, haarS: 0x0a080e, haarL: 0x0a080e, haarG: 0x6a6a90, braue: 0x0e0c12, lid: 0x4a6ad0, mund: 0x7a1020, lippe: 0xc4262c, zunge: 0xd9605e, zahn: 0xfbfaf5, sommer: 0xb86a48,
};
const SA = {
  name: 'alvida', hoehe: 2.7, sk: { schulter: 1.28, rumpf: 1.04, bein: 0.74, hueft: 1.5, arm: 0.9 }, breit: 1.5, bauch: 0.55, dick: 1.5, kopfG: 1.2, hg: 1.5, fingerDick: 1.2,
  profil: (y) => (y < 900 ? 1.0 : y < 1200 ? 1.0 + 0.1 * (y - 900) / 300 : 1.1),
  kopfUmriss: kopfUm({ breit: 94, kief: 1.18, wange: 1.1, kinn: 4, lang: 232 }),
  farben: () => FA,
  satz: (f) => ({ haut: { h: f.haut, s: f.hautS, r: 0xe0a47c, l: f.hautL, g: f.hautH }, hemd: satz(f.kleid, { s: 0x4a1a78, g: 0xc090e0 }), kleid: satz(f.kleid, { s: 0x4a1a78, g: 0xc090e0 }), hose: satz(f.hose, { g: 0xc090e0 }), schuh: satz(f.schuh, { g: 0x6a5040 }),
    haar: { h: f.haar, s: f.haarS, r: 0x2a2640, l: 0x6a6a90, g: f.haarG }, gold: satz(f.gold, { g: 0xfff0a0 }), hut: satz(f.hut, { g: 0x6a78d8 }), feder: satz(f.feder, { g: 0xff8a7a }), borte: satz(f.borte, { g: 0xfff0a0 }) }),
  schuh: { art: 'stiefel' }, fuss: 1.1, hoseLang: true, hemW: 60, thighW: 70, hweit: 2, hemdUnten: 900,
  aermel: { art: 'kurz', satz: 'kleid', bund: false, dick: 1.12 },
  augen: { cx: 40, ek: 0.8, bw: 11, by: 25, braue: FA.braue, iris: [0x1a1210, 0x3a2418, 0x7a5030], offen: 0.9 },
  nase: { rueck: [[-3, 112], [-9, 96], [-12, 82], [-4, 72], [12, 76]], fl: [[16, 76], [24, 84], [22, 92]], w: 5.2 },
  zustandNull: {},
  /** weites Kleid: Oberteil mit Goldborte und Rock bis zu den Waden (verdeckt die Oberschenkel) */
  rumpf(c) {
    const { T, C, R, rumpf } = c;
    for (const s of [-1, 1]) {
      const r = T.form([kurve(R([[s * 40, 1408, 1], [s * 96, 1392], [s * 150, 1366], [s * 190, 1326], [s * 198, 1240], [s * 184, 1150], [s * 170, 1050], [s * 186, 940], [s * 240, 760], [s * 290, 540], [s * 330, 340, 1], [0, 330, 1], [0, 1130], [s * 8, 1180], [s * 34, 1250], [s * 50, 1330], [s * 44, 1390]]))], C.kleid, { d: 22 });
      for (const [u, o, b] of [[150, 1100, 14], [210, 860, 16], [260, 640, 16], [120, 760, 14], [60, 540, 13]]) T.falte(r, R([[s * u, o], [s * (u + 10), o - 200], [s * (u + 24), o - 380]]), b, C.kleid);
      T.linie(R([[s * 326, 352], [s * 200, 340], [s * 70, 350], [s * 8, 340]]), 14, 0xe2b23c, { ref: r, a: 1, e: 1 }); T.linie(R([[s * 326, 384], [s * 200, 374], [s * 70, 384]]), 4, 0x8a5a14, { ref: r, a: 1, e: 1 });
      T.linie(R([[s * 60, 1388], [s * 30, 1310], [s * 8, 1200]]), 7, 0xe2b23c, { ref: r, a: 1, e: 1 });
    }
    T.linie(R([[0, 1190], [0, 340]]), 3, 0x3a1858, { a: 0.5, e: 0.5 }); void rumpf;
    const g = T.form([kurve(R([[-176, 1030, 1], [0, 1016], [176, 1030, 1], [176, 976, 1], [0, 962], [-176, 976, 1]]))], satz(0xe2b23c, { g: 0xfff0a0 }), { d: 6, kontur: 5, schraff: false }); void g;
  },
  hosenbein() {},
  hosenVorn() {},
  vorn(c) {                                                               // dicke Goldkette
    const { T, C, rumpf } = c;
    for (let i = 0; i <= 9; i++) { const t = i / 9, p = rumpf([-70 + 140 * t, 1340 - Math.sin(Math.PI * t) * 90]); T.form([ellipse(p[0], p[1], 12, 12)], C.gold, { d: 3, kontur: 3.6, schraff: false }); }
  },
  kopfLinien(c, l, kf, r0) {
    const { T, F, G } = c;
    for (const s of [-1, 1]) { T.clip(r0, ellipse(...G([s * 40, 128]).slice(0, 2), 42, 20), F.lid, { alpha: 0.5 }); l([[s * 14, 96], [s * 36, 90], [s * 62, 96]], 3, F.hautL, { a: 0.2, e: 0.2 });
      for (const [u, v] of [[22, 78], [34, 70], [46, 76], [30, 62], [42, 60], [54, 68], [18, 66]]) T.clip(r0, ellipse(...G([s * u, v]).slice(0, 2), 3.6, 3.6), F.sommer); }                          // Sommersprossen
    l([[-40, 50], [-20, 44], [0, 44], [20, 44], [40, 50]], 12, F.lippe, { a: 0.5, e: 0.5 }); void kf;
  },
  vorKopf(c) {
    const { T, C, P, UM } = c, ow = UM[6][0] - 2;
    for (const s of [-1, 1]) { const p = P([s * (ow + 12), 82]); T.form([ellipse(p[0], p[1], 12, 12)], C.gold, { d: 3, kontur: 3.6, schraff: false }); T.clip(0, ellipse(p[0], p[1], 6, 6), 0xe9e2d0); }
  },
  haarHinten(c) {
    haarHintenZeichnen(c, { locken: [[[-58, 176], [-148, 80], 54, 0.16], [[-64, 130], [-160, 10], 56, 0.12], [[-58, 90], [-140, -56], 54, 0.1], [[58, 176], [150, 84], 54, -0.16], [[64, 130], [162, 14], 56, -0.12], [[58, 90], [142, -52], 54, -0.1]],
      kappe: [100, 108], h0: 134, kringel: [[-132, 20, 32, 32], [-150, 78, 30, 30], [-124, -40, 28, 28], [134, 22, 32, 32], [152, 82, 30, 30], [126, -36, 28, 28]] });
  },
  haarVorn(c) {
    haarVornZeichnen(c, {
      locken: [[[-90, 196], [-102, 80], 38, 0.1], [[90, 196], [104, 84], 38, -0.1], [[-58, 214], [-72, 150], 30, 0.12], [[-24, 220], [-38, 156], 30, 0.12], [[12, 220], [4, 150], 28, 0.1], [[44, 216], [58, 156], 28, -0.1]],
      haube: [[-94, 166, 1], [-102, 210], [-84, 248], [-44, 266], [0, 270], [44, 266], [84, 248], [102, 210], [94, 166, 1], [72, 200], [34, 208], [0, 204], [-34, 208], [-72, 200]],
      kringel: [[-118, 150, 24, 24], [120, 154, 24, 24], [-110, 100, 22, 22], [112, 104, 22, 22]], linien: [[[-92, 168], [-98, 116]], [[92, 168], [98, 120]]], glanz: [[[-72, 238], [-40, 256], [-8, 260]]],
    });
  },
  kopfOben(c) {                                                           // großer Piratenhut mit roter Feder
    const { T, C, H } = c;
    const rd = T.form([kurve([[-190, 200, 1], [-120, 232], [0, 244], [120, 232], [190, 200, 1], [200, 226], [130, 270], [0, 282], [-130, 270], [-200, 226]].map(H))], C.hut, { d: 10, kontur: 6 });
    T.linie([[-176, 214], [-100, 240], [-30, 250]].map(H), 5, 0x6a78d8, { ref: rd, a: 0.3, e: 0.3 });
    const kr = T.form([kurve([[-96, 232, 1], [-104, 300], [-86, 372], [-30, 400], [30, 400], [86, 372], [104, 300], [96, 232, 1], [50, 250], [0, 254], [-50, 250]].map(H))], C.hut, { d: 16, kontur: 6 });
    const bd = T.form([kurve([[-98, 244, 1], [-100, 276, 1], [0, 290], [100, 276, 1], [98, 244, 1], [0, 256]].map(H))], C.gold, { d: 5, kontur: 4.6, schraff: false }); void bd;
    T.falte(kr, [[-70, 330], [-50, 380], [-10, 392]].map(H), 12, C.hut);
    const fe = T.form([kurve([[70, 330, 1], [150, 470], [250, 540], [320, 520], [270, 470], [220, 400], [150, 330], [100, 300, 1]].map(H))], C.feder, { d: 10, kontur: 5 });
    T.linie([[80, 320], [170, 440], [280, 520]].map(H), 4, 0x7a1018, { ref: fe, a: 1, e: 1 }); for (let i = 0; i < 6; i++) T.linie([[120 + i * 24, 390 + i * 22], [150 + i * 26, 420 + i * 18]].map(H), 3, 0xff8a7a, { ref: fe, a: 0.6, e: 0.6 });
  },
  posen: {
    stehen(fig, Z, K) {                                                   // Keule locker in der rechten Hand, Spitze zeigt nach oben seitlich
      K.kopf.rotation.z = 0.02; grund(fig, { fuss: 130, armX: 140 });
      const sx = fig.ctx.sk.schulter * 170; fig.greife('R', [-sx - 150, fig.schY - 330], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'keule'; Z.propW.R = 0.45;
    },
    keule_schwingen(fig, Z, K) {                                          // Keule mit beiden Händen? – rechter Arm reißt sie hoch über den Kopf, Oberkörper zurück, linke Faust in die Hüfte
      K.becken.position.set(6, fig.hipY + 3, 0); K.brust.rotation.z = 0.12; K.hals.rotation.z = -0.06; K.kopf.rotation.z = -0.08; fig.stelle('L', [190, fig.B]).stelle('R', [-190, fig.B]);
      const sx = fig.ctx.sk.schulter * 170; fig.greife('R', [-sx - 200, fig.schY + 330], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'keule'; Z.propW.R = -0.9;
      fig.greife('L', [sx + 140, fig.hipY + 150], 0.9, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
    },
  },
};
export const POSEN = SC.posen;
export const POSEN_ALVIDA = SA.posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleCorby(stil, o = {}) { return baueMensch(stil, SC, o); }
export function erstelleAlvida(stil, o = {}) { return baueMensch(stil, SA, o); }
