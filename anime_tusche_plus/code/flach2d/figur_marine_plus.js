// figur_marine_plus.js – Marine-Soldat (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe „wesen“. Film ruffyleben01: Marine-Soldaten 126–127 (Hauptquartier, „hunderttausend“).
// Baukasten: hilf_mensch_plus.js (Skelett wie Shanks, hier 1,80 m = sk 0,905 → rund 1530 px; Ruffy 1,74 m = 1479 px).
// Merkmale (opwiki „Marine“, Erscheinung des einfachen Soldaten): weiße Uniform (Jacke mit langem Arm, weiße Hose), dunkelblauer Matrosenkragen mit zwei weißen Streifen,
// blaues Halstuch, weiße Kappe mit dunkelblauem Band und Schriftzug MARINE (Strichschrift, Möwen-Zeichen darüber), schwarzer Gürtel mit goldener Schnalle,
// schwarze Schuhe, Gewehr mit Bajonett (Holzschaft, dunkler Lauf) und Säbel an der linken Hüfte (Bild rechts). Farben: siehe F.
// nr 0–5: sechs deutlich verschiedene Soldaten (Hautton, Haar, Gesicht, Statur, 3+ Merkmale). Posen: stehen, zielen, rennen, umfallen, salut. Gesichter: standard, neutral, ernst, wut, traurig, schreck, lachen.
// Schnittstelle wie Ruffy: erstelleMarine(stil, { x, y, massstab, nr }) → { wurzel, zustand, pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere }.
// Menge: mengeMarine(stil, { anzahl, breite, tiefe, massstab, x, y }) – viele kleine Marines (Reihen, marschierend/zielend/umfallend), siehe hilf_menge_plus.js.
import { baueMensch, satz, POSEN_BASIS, B, sanft, kapsel, kurve, TINTE, ellipse, schrift } from './hilf_mensch_plus.js';
import { erstelleMenge } from './hilf_menge_plus.js';

export const F0 = {
  weiss: 0xf3f1ea, marineBlau: 0x1d3d78, kragenBlau: 0x23488c, tuchBlau: 0x3d7ad0, schwarz: 0x1b1a20, gold: 0xe2b23c, holz: 0x8a5a30, lauf: 0x34343e, stahl: 0xc4cad6,
};
const TEINT = [0xf1c8a0, 0xe0ad82, 0xc38a5e, 0xa56a44, 0x8a5634, 0xf4d2b4];
const HAARF = [0x5a3a22, 0x15141a, 0x2a1d14, 0x0e0d12, 0xd9b45a, 0x9a9a9e];
const VAR = [
  { haut: 0, haar: 0, kb: 0.98, kiefer: 0.95, nase: 0.9, brauDick: 7, merk: ['sommer', 'muttermal', 'augenringe'], iris: [0x14202a, 0x3c7a4e, 0x9ad0a8], hoch: 1.02, breit: 0.97 },
  { haut: 1, haar: 1, kb: 1.04, kiefer: 1.05, nase: 1.15, brauDick: 11, merk: ['schnurr', 'falten', 'narbeWange'], iris: [0x1c1210, 0x4a2f22, 0x8a5e44], hoch: 1.0, breit: 1.04 },
  { haut: 2, haar: 2, kb: 1.12, kiefer: 1.12, nase: 1.3, nasenForm: 1, brauDick: 10, merk: ['stoppel', 'brille', 'augenringe'], iris: [0x1c1210, 0x4a3a22, 0x9a7a44], hoch: 0.98, breit: 1.1 },
  { haut: 3, haar: 3, kb: 0.9, kiefer: 0.86, nase: 0.95, brauDick: 8, merk: ['kinnbart', 'falten', 'muttermal'], iris: [0x120e0c, 0x2e1c14, 0x70502e], hoch: 1.05, breit: 0.94, keineFalten: false },
  { haut: 5, haar: 4, kb: 1.16, kiefer: 1.14, nase: 1.05, brauDick: 6, merk: ['sommer', 'muttermal', 'falten'], iris: [0x10243c, 0x3a74b0, 0x9ac4ea], hoch: 0.96, breit: 1.12, kg: 1.03 },
  { haut: 4, haar: 5, kb: 0.94, kiefer: 0.92, nase: 1.2, nasenForm: 2, brauDick: 12, merk: ['vollbart', 'falten', 'augenringe'], iris: [0x14181c, 0x56626a, 0x9eaab2], hoch: 1.03, breit: 0.98 },
];
const variante = (nr) => { const v = VAR[((nr % 6) + 6) % 6]; return { ...v, haarStil: 'kappe', _haut: TEINT[v.haut], _haar: HAARF[v.haar] }; };

const MARINE = {
  name: 'marine', sk: 1.8 / 1.99, RB: 0.98, taille: 0.05, hg: 1.3, maennlich: true, oberteil: 'geschlossen', aermel: 'lang', hose: 'lang', schuh: 'schuh', haarStil: 'kappe', buendC: 'weiss', saum: true,
  V: variante,
  C: (V) => {
    const F = { haut: V._haut, hautS: satz(V._haut).s, hautL: satz(V._haut, { l: 0x8a4a2c }).l, hautH: satz(V._haut).g, nagel: 0xfbdcc4, haar: V._haar, haarL: satz(V._haar).l, haarG: satz(V._haar).g, braue: V._haar, bart: V._haar, stoppel: satz(V._haar).h,
      narbe: 0x9c3a30, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5 };
    F.hautL = 0x8a4a2c;
    return { F, haut: satz(V._haut, { s: F.hautS, l: F.hautL, g: F.hautH }), top: satz(F0.weiss, { s: 0xb4b8c8, l: 0x7c8198, r: 0xd8dae4, g: 0xffffff }), hose: satz(F0.weiss, { s: 0xb4b8c8, l: 0x7c8198, r: 0xd8dae4, g: 0xffffff }),
      schuh: satz(F0.schwarz, { s: 0x0a090d, r: 0x2e2d38, l: 0x050507, g: 0x6a6a7c }), haar: satz(V._haar), weiss: satz(F0.weiss, { s: 0xb4b8c8, l: 0x7c8198, r: 0xd8dae4, g: 0xffffff }),
      blau: satz(F0.marineBlau, { s: 0x0e2048, r: 0x2a4f94, l: 0x0a1630, g: 0x5a82c8 }), kragen: satz(F0.kragenBlau, { s: 0x10254e, r: 0x2d5aa8, l: 0x0a1630, g: 0x6a92d8 }), tuch: satz(F0.tuchBlau, { s: 0x234e92, r: 0x4a8ae0, l: 0x142a54, g: 0x9ac0f6 }),
      leder: satz(F0.schwarz, { s: 0x0a090d, r: 0x2e2d38, l: 0x050507, g: 0x6a6a7c }), gold: satz(F0.gold, { s: 0xa8761c, r: 0xcf9c2c, l: 0x6e4a10, g: 0xfff0a0 }), holz: satz(F0.holz, { s: 0x4a2c12, r: 0x74481e, l: 0x2a1608, g: 0xc08a50 }), metall: satz(F0.lauf, { s: 0x18181e, r: 0x4a4a58, l: 0x0c0c10, g: 0x8a90a4 }) };
  },
  deko: {
    nachRumpf(c) {                                                       // Matrosenkragen, Halstuch, Gürtel, Säbel
      const { T, C, R, sp } = c;
      for (const s of [-1, 1]) {
        const r = T.form([kurve(R([[s * 30, 1414, 1], [s * 100, 1398], [s * 126, 1338], [s * 112, 1270], [s * 66, 1196], [s * 8, 1150, 1], [s * 10, 1290], [s * 24, 1372]]))], C.kragen, { d: 12, kontur: 6 });
        for (const k of [0.62, 0.8]) T.linie(R([[s * (30 + 70 * k), 1404 - 12 * k], [s * (40 + 80 * k), 1340], [s * (30 + 36 * k), 1262], [s * (14 + 10 * k), 1192]]).map(([x, y]) => [x, y]), 3.6, 0xf3f1ea, { ref: r, a: 0.6, e: 0.4 });
      }
      const tu = T.form([kurve(R([[-40, 1384, 1], [40, 1384, 1], [14, 1300], [4, 1208, 1], [-4, 1208, 1], [-14, 1300]]))], C.tuch, { d: 9, kontur: 5.5 });
      T.falte(tu, R([[-16, 1356], [-6, 1290], [-2, 1226]]), 7, C.tuch); T.linie(R([[10, 1360], [6, 1300], [3, 1230]]), 2.4, C.tuch.g, { ref: tu, a: 0.3, e: 0.3 });
      const kn = T.form([kurve(R([[-38, 1392, 1], [38, 1392, 1], [30, 1356], [0, 1346], [-30, 1356]]))], C.tuch, { d: 7, kontur: 5, schraff: false });
      T.linie(R([[-30, 1380], [0, 1370], [30, 1380]]), 2.4, C.tuch.l, { ref: kn, a: 0.8, e: 0.8 });
      const g = T.form([kurve(R([[-130, 966, 1], [-60, 960], [0, 958], [60, 960], [130, 966, 1], [130, 912, 1], [60, 908], [0, 906], [-60, 908], [-130, 912, 1]]))], C.leder, { d: 8, kontur: 6, schraff: false });
      T.linie(R([[-120, 954], [0, 950], [120, 954]]), 3, 0x6a6a7c, { ref: g, a: 0.3, e: 0.3 });
      const sc = R([[0, 936]])[0], sch = T.form([kurve([[sc[0] - 28, sc[1] + 28, 1], [sc[0] + 28, sc[1] + 28, 1], [sc[0] + 28, sc[1] - 28, 1], [sc[0] - 28, sc[1] - 28, 1]])], C.gold, { d: 5, kontur: 5, schraff: false });
      T.linie([[sc[0] - 12, sc[1]], [sc[0] + 12, sc[1]]], 5, 0x6e4a10, { ref: sch }); T.linie([[sc[0], sc[1] + 14], [sc[0], sc[1] - 14]], 3.4, 0x6e4a10, { ref: sch });
      // Säbel links an der Hüfte (Bild rechts): Scheide hängt schräg nach unten, Griff steckt oben
      const o = R([[128, 940]])[0], u = [0.16, -0.987], S = (t, q = 0) => [o[0] + u[0] * t - u[1] * q, o[1] + u[1] * t + u[0] * q];
      const sr = T.form([kurve([S(10, -13), S(10, 13), S(700, 11), S(740, 0), S(700, -11)])], C.metall, { d: 7, kontur: 5.5, schraff: false });
      for (const [a, b] of [[10, 70], [610, 660], [690, 740]]) T.clip(sr, [S(a, -20), S(a, 20), S(b, 20), S(b, -20)], C.gold.h);
      T.linie([S(90, -4), S(580, -4)], 3, 0x8a90a4, { ref: sr });
      const gr = T.form([kapsel(S(-4), S(-110), 11, 11)], C.leder, { d: 5, kontur: 5, schraff: false });
      for (let t = -14; t > -100; t -= 15) T.linie([S(t, -9), S(t - 9, 9)], 2.4, 0x6a6a7c, { ref: gr });
      T.form([kurve([S(0, -26), S(0, 26), S(14, 26), S(14, -26)])], C.gold, { d: 4, kontur: 4.6, schraff: false });
      T.form([ellipse(...S(-112), 13, 12)], C.gold, { d: 4, kontur: 4.6, schraff: false });
      void sp;
    },
    kopfZusatz(c) {                                                      // Kappe mit Band, Schirm und Schriftzug MARINE
      const { T, C, H, si } = c, n = (q) => q.map(([u, v, e]) => H([u + si * 6, v, e]));
      const sch = T.form([kurve(n([[-112, 188, 1], [-80, 170], [0, 160], [80, 170], [112, 188, 1], [90, 196, 1], [0, 190], [-90, 196, 1]]))], C.blau, { d: 8, kontur: 6, schraff: false });
      T.linie(n([[-96, 184], [-40, 174], [20, 172]]), 3.4, C.blau.g, { ref: sch, a: 0.3, e: 0.2 });
      const kr = T.form([kurve(n([[-104, 196, 1], [-108, 250], [-82, 306], [-30, 332], [0, 336], [30, 332], [82, 306], [108, 250], [104, 196, 1], [50, 190], [0, 188], [-50, 190]]))], C.weiss, { d: 16, kontur: 6.5 });
      T.falte(kr, n([[-70, 290], [-50, 250], [-36, 222]]), 9, C.weiss); T.falte(kr, n([[56, 296], [44, 258], [34, 228]]), 9, C.weiss); T.linie(n([[-86, 280], [-30, 322], [20, 330]]), 3.6, 0xffffff, { ref: kr, a: 0.3, e: 0.2 });
      const bd = T.form([kurve(n([[-104, 196, 1], [-106, 236, 1], [-50, 230], [0, 228], [50, 230], [106, 236, 1], [104, 196, 1], [50, 190], [0, 188], [-50, 190]]))], C.blau, { d: 9, kontur: 5.5, schraff: false });
      schrift(T, 'MARINE', ([u, v]) => n([[-62 + u * 124, 202 + v * 20]])[0], { w: 2.8, farbe: 0xf3f1ea, ref: bd, abstand: 0.34 });
      const em = n([[0, 296]])[0];                                          // Möwen-Zeichen
      T.linie([[em[0] - 34, em[1] - 6], [em[0] - 16, em[1] + 10], [em[0], em[1]], [em[0] + 16, em[1] + 10], [em[0] + 34, em[1] - 6]], 5, 0x1d3d78, { ref: kr, a: 0.7, e: 0.7 });
      T.linie([[em[0], em[1]], [em[0], em[1] - 20]], 4, 0x1d3d78, { ref: kr, a: 0.9, e: 0.9 });
    },
    gesicht(c, r) {                                                      // Schirmschatten auf der Stirn
      const { T, F, H } = c;
      T.clip(r, kurve([[-100, 190, 1], [-56, 178], [0, 174], [56, 178], [100, 190, 1], [100, 152, 1], [56, 160], [0, 164], [-56, 160], [-100, 152, 1]].map(H)), F.hautS);
    },
    vorArmen(c) {                                                        // Gewehr (liegt hinter den Händen)
      const { Z, W } = c; if (!Z.waffe) return;
      const hl = W.hand_L.p, hr = W.hand_R.p;
      if (Z.waffe === 'zielen') gewehr(c, [hr[0] + (hr[0] - hl[0]) * 0.9, hr[1] + (hr[1] - hl[1]) * 0.9 + 10], [hl[0] + (hl[0] - hr[0]) * 2.0, hl[1] + (hl[1] - hr[1]) * 2.0 - 6]);
      else if (Z.waffe === 'aufrecht') gewehr(c, [hr[0] + 6, 36], [hr[0] - 12, 1090]);
      else if (Z.waffe === 'lauf') gewehr(c, [hr[0] - (hl[0] - hr[0]) * 0.55, hr[1] - (hl[1] - hr[1]) * 0.55], [hl[0] + (hl[0] - hr[0]) * 1.25, hl[1] + (hl[1] - hr[1]) * 1.25]);
      else if (Z.waffe === 'quer') gewehr(c, [hr[0] - 120, hr[1] - 190], [hr[0] + 200, hr[1] + 640]);
    },
  },
  posen: {},
};

/** Gewehr mit Bajonett von der Kolbenkappe p0 zur Mündung p1 (Holzschaft, dunkler Lauf, Kimme, Klinge). */
function gewehr(c, p0, p1) {
  const { T, C } = c, L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u = [(p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L], S = (t, q = 0) => [p0[0] + u[0] * t * L - u[1] * q, p0[1] + u[1] * t * L + u[0] * q];
  const kol = T.form([kurve([S(0, -27), S(0.04, -34), S(0.3, -16), S(0.34, -14), S(0.34, 15), S(0.3, 14), S(0.04, 32), S(0, 26)])], C.holz, { d: 10, kontur: 5.5, schraff: false });
  for (const t of [0.08, 0.14, 0.2]) T.linie([S(t, -22 + t * 40), S(t, 20 - t * 40)], 2.4, 0x2a1608, { ref: kol, a: 0.6, e: 0.6 });
  T.linie([S(0.04, 20), S(0.3, 10)], 3.2, 0xc08a50, { ref: kol, a: 0.3, e: 0.3 });
  T.form([kurve([S(0.3, -14), S(0.46, -13), S(0.46, 12), S(0.3, 13)])], C.metall, { d: 6, kontur: 5, schraff: false });
  T.form([kapsel(S(0.46), S(0.66), 9, 8)], C.holz, { d: 5, kontur: 4.6, schraff: false });
  const la = T.form([kapsel(S(0.4), S(0.92), 8.5, 7)], C.metall, { d: 5, kontur: 5, schraff: false });
  T.linie([S(0.5, -3), S(0.9, -3)], 2.4, C.metall.g, { ref: la });
  T.form([kurve([S(0.9, -9), S(0.9, 9), S(0.93, 9), S(0.93, -9)])], C.metall, { d: 3, kontur: 4, schraff: false });
  T.form([kurve([S(0.92, -5), S(0.92, 5), S(1.0, 0)]), kurve([S(0.93, 3), S(1.1, 1), S(0.93, 7)])], satz(0xc4cad6, { s: 0x7c8298, r: 0xaab0c0, l: 0x3a3e50, g: 0xffffff }), { d: 3, kontur: 4.4, schraff: false });
  T.linie([S(0.0, 0), S(0.01, 0)], 2, TINTE);
}

export const POSEN = {
  stehen(fig, Z, K) {                                                    // Habt-Acht: Gewehr aufrecht an der rechten Seite, linke Hand am Seitengewehr-Ende
    K.kopf.rotation.z = 0.02; fig.stelle('L', [88, B]).stelle('R', [-88, B]);
    fig.greife('R', [-232, 860], -0.05); Z.arm.R = 'vor'; Z.hand.R = 'faust'; fig.greife('L', [206, 846], 0.06); Z.waffe = 'aufrecht';
  },
  zielen(fig, Z, K) {                                                    // Schussstellung: Gewehr im Anschlag nach rechts, breiter Stand
    K.becken.position.set(10, 884, 0); K.becken.rotation.z = 0.02; K.brust.rotation.z = -0.05; K.hals.rotation.z = 0.06; K.kopf.rotation.z = 0.04;
    fig.stelle('L', [180, B]).stelle('R', [-130, B]); fig.greife('R', [30, 1180]); fig.greife('L', [380, 1190]);
    Z.arm.R = 'vor'; Z.arm.L = 'vor'; Z.hand.R = 'faust'; Z.hand.L = 'faust'; Z.waffe = 'zielen'; Z.dreh = -0.08;
  },
  rennen(fig, Z, K) {
    POSEN_BASIS.rennen(fig, Z, K); fig.greife('R', [-150, 1010]); fig.greife('L', [330, 1180]);                // Gewehr schräg vor der Brust, Mündung rechts neben dem Kopf vorbei
    Z.waffe = 'lauf'; Z.arm.L = 'vor'; Z.arm.R = 'vor'; Z.hand.R = 'faust'; Z.hand.L = 'faust';
  },
  umfallen(fig, Z, K) { POSEN_BASIS.umfallen(fig, Z, K); Z.waffe = null; },
  salut(fig, Z, K) {                                                     // Gruß: rechte Hand flach am Schirm, linker Arm am Körper
    K.kopf.rotation.z = -0.02; fig.stelle('L', [76, B]).stelle('R', [-76, B]);
    fig.greife('R', [-196, 1578], null, { knick: 1 }); Z.arm.R = 'vor'; Z.hand.R = 'offen'; fig.greife('L', [200, 850], 0.06);
  },
};
MARINE.posen = POSEN;
export const LUFT = ['rennen', 'umfallen'];

export function erstelleMarine(stil, { x = 540, y = 230, massstab = 1, nr = 0 } = {}) { return baueMensch(stil, { x, y, massstab, nr }, MARINE); }

// ---------- Menge ----------
const MV = (nr) => {
  const v = VAR[nr % 6], haut = TEINT[v.haut], haar = HAARF[v.haar];
  return { haut, haar, top: 0xf3f1ea, hose: 0xe9e7df, schuh: 0x1b1a20, kopf: 'kappe', kopfFarbe: 0xf6f4ee, band: 0x1d3d78, waffe: 'gewehr', guertel: 0x1b1a20, schnalle: 0xe2b23c, top2: 0x3d7ad0, kragen: 0x23488c, ermel: 0xf3f1ea, breit: v.breit, hoehe: v.hoch, kopfGr: v.kb > 1.1 ? 1.06 : 1 };
};
/** Viele kleine Marines in Reihen (marschieren, zielen mit zustand.zeigen = 1, kippen mit zustand.umfall = 0..1). */
export function mengeMarine(stil, o = {}) { return erstelleMenge(stil, o, { name: 'marine', anzahlVarianten: 6, variante: MV }); }
