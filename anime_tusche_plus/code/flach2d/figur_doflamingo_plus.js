// figur_doflamingo_plus.js – Don Quichotte de Flamingo / Doflamingo (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Unterbau: hilf_neuewelt_plus.js.
// 3,05 m, sehr groß und schlaksig (lange Beine, schmale Schultern, langer Hals). Merkmale (opwiki „Don Quichotte de Flamingo“ + FIGUREN_REFERENZ Dressrosa):
// blondes kurzes Haar, spitze Sonnenbrille mit LILA Gläsern, sehr breiter Mund (Grinsen), kleine Ohren, rosa Federmantel (dicke flauschige Federmasse, über den Schultern,
// bis zu den Waden), weißes Hemd mit dünnen roten Streifen, oben weit offen, orange Caprihose (3/4) mit weißen Streifen, schwarze spitze Schuhe.
// FARBEN: siehe F. Entwurf 1870 Einheiten hoch, groesse 1,386 → echte Höhe 2592 px (3,05 m). Empfohlener Film-Maßstab: massstab 0.8 (≈ 2070 px).
// Posen: stehen, sitzen_thron (breitbeinig auf dem Thron, zustand.thron = 1 zeichnet den Thron), faeden (Finger gekrümmt, zustand.faeden 0..1 = Fäden von den Fingerspitzen),
// getroffen (Rückstoß, Brille schief). Gesichter: standard, neutral, ernst, wut, traurig, schreck, lachen, hohn (breites Grinsen).
import { baueFigur, kurve, TINTE, ellipse, kapsel, federn, HAND } from './hilf_neuewelt_plus.js';

export const F = {
  haut: 0xf2c79e, hautS: 0xc98e62, hautL: 0x8a4a2c, hautH: 0xfde2c4, nagel: 0xfbdcc4,
  haar: 0xf2d466, haarS: 0xb8942c, haarL: 0x8a6a14, haarH: 0xfff3b0, brauen: 0xd9b84e,
  feder: 0xf48cb6, federS: 0xc2568a, federL: 0x86305a, federH: 0xffc8de, federR: 0xe276a2,
  hemd: 0xf7f3ec, hemdS: 0xb6b9c9, hemdL: 0x7c8198, streifen: 0xd23a3a,
  hose: 0xf28c1c, hoseS: 0xb25a10, hoseL: 0x6e360a, hoseH: 0xffc368, weiss: 0xfdfaf2,
  schuh: 0x1d1b22, schuhS: 0x0b0a0e, schuhL: 0x55536a, schuhH: 0x8886a0,
  glas: 0x6a36b8, glasS: 0x3c1a78, glasH: 0xd8b8ff, rahmen: 0x16131c, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e,
  thron: 0x8e1c38, thronS: 0x560e22, thronL: 0x2e0610, gold: 0xe2b23c, faden: 0xfff4f8,
};
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xdeaa80, l: F.hautL, g: F.hautH }, haar: { h: F.haar, s: F.haarS, r: 0xd2b248, l: F.haarL, g: F.haarH },
  feder: { h: F.feder, s: F.federS, r: F.federR, l: F.federL, g: F.federH }, hemd: { h: F.hemd, s: F.hemdS, r: 0xd8dae4, l: F.hemdL, g: 0xffffff },
  hose: { h: F.hose, s: F.hoseS, r: 0xd2720f, l: F.hoseL, g: F.hoseH }, schuh: { h: F.schuh, s: F.schuhS, r: 0x34323e, l: F.schuhL, g: F.schuhH },
  glas: { h: F.glas, s: F.glasS, r: 0x4e2490, l: 0x2a1060, g: F.glasH }, thron: { h: F.thron, s: F.thronS, r: 0x6e1228, l: F.thronL, g: 0xd05a78 },
  gold: { h: F.gold, s: 0xa8761c, r: 0xcf9c2c, l: 0x6e4a10, g: 0xfff0a0 },
};
const MUND = {
  standard: { o: [[-60, 64, 1], [-30, 54], [0, 51], [30, 54], [60, 64, 1]], u: [[50, 40], [26, 26], [0, 22], [-26, 26], [-50, 40]], zahn: 'ganz', falten: 1 },
  hohn: { o: [[-84, 76, 1], [-44, 56], [0, 50], [44, 56], [84, 76, 1]], u: [[70, 40], [36, 8], [0, 0], [-36, 8], [-70, 40]], zahn: 'ganz', falten: 1 },
  lachen: { o: [[-78, 72, 1], [-40, 58], [0, 54], [40, 58], [78, 72, 1]], u: [[66, 34], [34, -6], [0, -16], [-34, -6], [-66, 34]], zahn: 'oben', kiefer: 14, falten: 1 },
  neutral: { linie: [[-36, 46], [-12, 42], [14, 42], [38, 47]] },
  ernst: { linie: [[-40, 44], [0, 46], [40, 43]] },
  wut: { o: [[-52, 50, 1], [-26, 60], [0, 62], [26, 60], [52, 50, 1]], u: [[56, 24, 1], [26, 16], [0, 14], [-26, 16], [-56, 24, 1]], zahn: 'ganz' },
  traurig: { linie: [[-34, 36], [-12, 43], [12, 43], [34, 36]] },
  schreck: { o: [[-26, 46], [0, 56], [26, 46]], u: [[30, 20], [0, 4], [-30, 20]], kiefer: 10 },
  klein: { o: [[-26, 46, 1], [0, 47], [26, 46, 1]], u: [[16, 34], [0, 30], [-16, 34]] },
};
const GES = {
  standard: { mund: 'standard', offen: 0.74, zorn: 0.1, hoch: 0.2 }, neutral: { mund: 'neutral', offen: 0.74, zorn: 0, hoch: 0 }, ernst: { mund: 'ernst', offen: 0.7, zorn: 0.7, hoch: -0.3 },
  wut: { mund: 'wut', offen: 0.8, zorn: 1.25, hoch: -0.4 }, traurig: { mund: 'traurig', offen: 0.6, zorn: -1, hoch: 0.4 }, schreck: { mund: 'schreck', offen: 1.3, zorn: -0.5, hoch: 1.1 },
  lachen: { mund: 'lachen', offen: 0.74, zorn: 0, hoch: 0.6 }, hohn: { mund: 'hohn', offen: 0.74, zorn: 0.35, hoch: 0.5 },
};
const FY = 80;
const CFG = {
  name: 'doflamingo', groesse: 1.386, hoehe: 1870, kg: 1.0, fs: 1.0, hg: 1.12, aw: 0.9, bw: 0.86,
  sk: { becken: 1030, bauch: 1130, brust: 1270, hals: 1500, kopf: 1548 }, arm: { x: 150, sy: 1452, ey: 1168, hy: 890 }, bein: { x: 62, hy: 1010, ky: 520, fy: FY }, rumpfT: [1070, 220],
  armW: [[0, 35], [0.11, 37.5], [0.23, 33], [0.33, 34.5], [0.44, 27], [0.516, 25.5], [0.63, 31], [0.76, 27], [0.93, 18.5], [1, 19]],
  beinW: [[0, 58], [0.36, 41], [0.51, 34], [0.57, 32], [0.67, 38], [0.81, 26], [0.94, 18], [1, 20]],
  F, C, ges: GES, zustand: { faeden: 0, thron: 0, schief: 0, faedenW: [0.3, 0.3] }, nullZustand: { faeden: 0, thron: 0, schief: 0, faedenW: [0.3, 0.3] },
};

export function erstelleDoflamingo(stil, o = {}) {
  CFG.posen = POSEN;
  const E = baueFigur(stil, o, CFG), { fig, T, Z, W, kl, R, rumpf, sp, entlang, huelle, armPfad } = E;
  const wx = (t) => Z.wind * 36 * t * t, wy = (t) => Z.windY * 26 * t * t;

  // ---------- Thron ----------
  function thron() {
    const r = T.form([kurve([[-250, 560, 1], [250, 560, 1], [260, 1020, 1], [240, 1700], [150, 1900], [0, 1960], [-150, 1900], [-240, 1700], [-260, 1020, 1]])], C.thron, { d: 24, kontur: 7 });
    for (const s of [-1, 1]) { T.linie([[s * 200, 600], [s * 214, 1100], [s * 196, 1660]], 6, F.gold, { ref: r, a: 0.9, e: 0.6 }); T.linie([[s * 100, 640], [s * 100, 1600]], 3, F.thronL, { ref: r, a: 0.6, e: 0.6 }); }
    T.linie([[-160, 1780], [0, 1840], [160, 1780]], 7, F.gold, { ref: r }); T.form([ellipse(0, 1870, 30, 30)], C.gold, { d: 6, kontur: 5, schraff: false });
    for (const s of [-1, 1]) T.form([kurve([[s * 244, 560, 1], [s * 340, 560, 1], [s * 344, 720, 1], [s * 244, 740, 1]])], C.thron, { d: 12, kontur: 6.5, schraff: false });   // Armlehnen
    T.form([kurve([[-300, 520, 1], [300, 520, 1], [300, 600, 1], [-300, 600, 1]])], C.thron, { d: 12, kontur: 6.5, schraff: false });                                           // Sitz
  }

  // ---------- Federmantel ----------
  function federFlaeche(poly, o2 = {}) {
    const r = T.form([kurve(federn(poly, { sp: o2.sp ?? 46, h: o2.h ?? 30, schief: 0.3, nur: o2.nur }))], C.feder, { d: o2.d ?? 22, kontur: 6.5 });
    return r;
  }
  function striche(r, pts, n, sz = 40) {                                                                // Federstriche: kleine Bögen über die Fläche gestreut
    for (let i = 0; i < n; i++) {
      const [x, y] = pts(i), a = 0.2 * Math.sin(i * 2.3);
      T.linie([[x - sz * 0.35, y + sz * 0.5], [x + a * sz, y], [x + sz * 0.3, y - sz * 0.45]], 3, i % 3 ? F.federS : F.federH, { ref: r, a: 0.2, e: 0.2 });
    }
  }
  function mantelHinten() {
    const a = wx(0.5), w = wx(1), y = wy(1);
    const p = R([[-100, 1540], [0, 1548], [100, 1540], [220, 1500], [310, 1410], [350, 1230], [372 + a, 960], [392 + w, 700], [380 + w, 430 + y], [190 + w, 400 + y], [0 + w, 420 + y], [-190 + w, 400 + y], [-380 + w, 430 + y], [-392 + w, 700], [-372 + a, 960], [-350, 1230], [-310, 1410], [-220, 1500]]);
    const r = federFlaeche(p, { nur: [8, 9, 10, 11, 12, 13, 14, 15], sp: 52, h: 34, d: 26 });
    striche(r, (i) => { const u = (i % 9 - 4) * 78, v = 480 + Math.floor(i / 9) * 70; return R([[u + (i % 2) * 20, v]])[0]; }, 108, 44);
    T.linie(R([[-300, 1300], [-330, 900], [-340, 600]]), 7, F.federH, { ref: r, a: 0.2, e: 0.2 });
  }
  function mantelFront(s) {
    const a = wx(0.5), w = wx(1), y = wy(1);
    const p = R([[s * 140, 1420], [s * 250, 1390], [s * 330, 1300], [s * 346, 1100], [s * (356 + a), 860], [s * (346 + w), 620], [s * (330 + w), 440 + y], [s * (230 + w), 416 + y], [s * (200 + w), 560], [s * (186 + a), 860], [s * 172, 1120], [s * 160, 1300]]);
    const r = federFlaeche(p, { nur: [1, 2, 3, 4, 5, 6, 7, 8], sp: 46, h: 30, d: 20 });
    striche(r, (i) => R([[s * (220 + (i % 3) * 40), 480 + Math.floor(i / 3) * 76]])[0], 36, 40);
    T.linie(R([[s * 176, 1100], [s * 196, 800], [s * 214, 520]]), 5, F.federL, { ref: r, a: 0.3, e: 0.5 });
  }
  function schulterFeder(s) {
    const p = R([[s * 30, 1572], [s * 150, 1566], [s * 270, 1520], [s * 352, 1430], [s * 366, 1330], [s * 300, 1310], [s * 220, 1370], [s * 140, 1420], [s * 60, 1450]]);
    const r = federFlaeche(p, { sp: 40, h: 28, d: 16 });
    striche(r, (i) => R([[s * (80 + (i % 5) * 56), 1400 + Math.floor(i / 5) * 46 + (i % 2) * 12]])[0], 20, 36);
    T.linie(R([[s * 60, 1556], [s * 160, 1548], [s * 270, 1500], [s * 336, 1420]]), 6, F.federH, { ref: r, a: 0.3, e: 0.3 });
  }
  function kragen() {                                                                                    // flauschiger Kragen rund um den Hals (vorn offen)
    for (const s of [-1, 1]) {
      const p = R([[s * 20, 1590], [s * 80, 1580], [s * 124, 1530], [s * 120, 1480], [s * 72, 1510], [s * 22, 1520]]);
      const r = federFlaeche(p, { sp: 30, h: 22, d: 12, nur: [1, 2, 3] });
      T.linie(R([[s * 30, 1582], [s * 80, 1570], [s * 116, 1530]]), 5, F.federH, { ref: r, a: 0.3, e: 0.3 });
    }
  }

  // ---------- Körper ----------
  function koerper() {
    const h = [[40, 1592], [44, 1548], [72, 1522], [120, 1506], [146, 1470], [140, 1396], [124, 1320], [112, 1240], [106, 1160], [108, 1100], [0, 1070]];
    const r = E.rumpfHaut(h, { ohneLetzten: true, d: 20 });
    const l = (p, w, f = F.hautL) => T.linie(R(p), w, f, { ref: r });
    for (const s of [-1, 1]) {
      l(sp([[12, 1496], [40, 1490], [80, 1498]], s), 4); l(sp([[24, 1590], [18, 1550], [10, 1510]], s), 3);
      l(sp([[6, 1396], [36, 1378], [76, 1384], [108, 1412]], s), 4.4);                                                   // Brustmuskel
      l(sp([[10, 1324], [34, 1322]], s), 3); l(sp([[10, 1272], [32, 1270]], s), 3); l(sp([[10, 1220], [30, 1218]], s), 2.8);      // Bauchmuskeln
      l(sp([[78, 1290], [92, 1230], [88, 1170]], s), 2.6);
    }
    l([[0, 1480], [1, 1400], [0, 1340]], 3.4); l([[0, 1330], [1, 1250], [0, 1180]], 3.4); l([[-4, 1160], [0, 1154], [4, 1160]], 3.4);
  }
  function hemd(s) {
    const r = T.form([kurve(R([[s * 52, 1546, 1], [s * 110, 1522], [s * 150, 1478], [s * 146, 1396], [s * 128, 1320], [s * 116, 1240], [s * 112, 1170, 1], [s * 4, 1160, 1], [s * 6, 1230], [s * 22, 1330], [s * 40, 1420], [s * 52, 1490]]))], C.hemd, { d: 14 });
    for (let i = 0; i < 9; i++) T.linie(R([[s * (24 + i * 15), 1530 - i * 4], [s * (20 + i * 13), 1250], [s * (22 + i * 11), 1170]]), 2.2, F.streifen, { ref: r, a: 0.9, e: 0.9 });
    T.falte(r, R([[s * 130, 1420], [s * 110, 1360], [s * 100, 1300]]), 9, C.hemd); T.falte(r, R([[s * 120, 1250], [s * 96, 1220]]), 8, C.hemd);
    T.linie(R([[s * 60, 1540], [s * 44, 1470], [s * 24, 1370], [s * 8, 1240]]), 2.4, F.hemdL, { ref: r, a: 0.5, e: 0.2 });
  }
  const BUND = [[-116, 1100, 1], [0, 1092], [116, 1100, 1], [124, 1040], [128, 1000], [70, 962], [16, 936], [0, 932], [-16, 936], [-70, 962], [-128, 1000], [-124, 1040]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    T.linie(R([[-118, 1096], [0, 1086], [118, 1096]]), 7, TINTE, { ref: r, a: 1, e: 1 });
    for (let i = -3; i <= 3; i++) T.linie(R([[i * 30, 1086], [i * 26, 1010], [i * 12, 940]]), 3, F.weiss, { ref: r, a: 0.9, e: 0.9 });
    T.linie(R([[2, 1086], [4, 1010], [1, 934]]), 4, TINTE, { ref: r });
    const p = rumpf([0, 1060]); T.form([ellipse(p[0], p[1], 7, 7)], { h: 0xf3c93c, s: 0xa8761c, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 }, { d: 3, kontur: 2.6, schraff: false });
  }
  function capri(s) {
    const X = s > 0 ? 'L' : 'R', p = E.beinPfad(s), h = huelle(p, 0, 0.78, [[0, 76], [0.4, 56], [0.8, 46], [1, 44]], C.hose, { d: 18 });
    for (const q of [-0.6, -0.2, 0.2, 0.6]) T.linie([h.an(0.02, q), h.an(0.3, q * 1.05), h.an(0.6, q), h.an(0.98, q * 0.95)], 4, F.weiss, { ref: h.ref, a: 0.9, e: 0.9 });
    T.falte(h.ref, [h.an(0.3, -0.9 * s), h.an(0.4, -0.4 * s), h.an(0.5, -0.5 * s)], 10, C.hose); T.falte(h.ref, [h.an(0.55, 0.9 * s), h.an(0.65, 0.4 * s)], 9, C.hose);
    T.linie([h.an(0.99, -1), h.an(1, 0), h.an(0.99, 1)], 3.4, F.hoseL, { ref: h.ref, a: 1, e: 1 });
  }

  // ---------- Kopf ----------
  function kopfHinten() {
    const { H } = kl, si = kl.si, h = ([u, v]) => H([u - si * 30, v]);
    T.form([kurve([[-82, 170], [-86, 220], [-56, 262], [0, 272], [56, 262], [86, 220], [82, 170], [76, 100], [-76, 100]].map(h))], C.haar, { kontur: 6, d: 8, schraff: false });
  }
  function kopfVorn() {
    const { P, G, H } = kl, si = kl.si, kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    for (const s of [-1, 1]) {                                                                         // kleine Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[70, 130], [82, 140], [90, 130], [88, 110], [80, 96], [72, 98]]))], C.haut, { d: 6, schraff: false, kontur: 6 });
      T.linie(o([[76, 128], [84, 126], [82, 108]]), 2.6, F.hautL, { ref: r });
    }
    // lang gezogener, kantiger Kopf mit spitzem Kinn
    const um = [[0, -10 - kf], [18, -8 - kf], [40, 6 - kf * 0.7], [58, 34 - kf * 0.3], [70, 74], [76, 120], [76, 168], [70, 208], [44, 238], [0, 246]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o2 = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o2 });
    T.clip(r, kurve([[-100, 176, 1], [-56, 188], [0, 192], [56, 188], [100, 176, 1], [100, 262, 1], [-100, 262, 1]].map(H)), F.hautS);
    for (const s of [-1, 1]) { l([[s * 62, 84], [s * 58, 54], [s * 46, 30]], 5, F.hautS, { a: 0.2, e: 0.2 }); l([[s * 52, 54], [s * 62, 44], [s * 70, 38]], 2.6); }   // Wangenknochen
    brille(); nase();
    l([[-5, 16 - Z.mundAuf * 10], [0, 14 - Z.mundAuf * 10], [5, 16 - Z.mundAuf * 10]], 2.6, F.hautL);         // Kinnspalt
    const mr = E.mundZeichnen(l, MUND, { dy: 20, falten: [66, 80], zahnF: F.zahn, mundF: F.mund });
    for (const s of [-1, 1]) l([[s * 64, 40], [s * 56, 28], [s * 50, 14]], 3, F.hautL, { a: 0.4, e: 0.2 });           // Lachfalte unten
    haarVorn();
  }
  function brille() {
    const { G } = kl, cy = 116, tilt = Z.schief * 0.22, zn = Z.braue.zorn, g = (q, dx = 0, dy = 0) => q.map(([u, v]) => G([u + dx + (v - cy) * tilt, v + dy - u * tilt * 0.4]));
    for (const s of [-1, 1]) {
      const cx = s * 36, lens = [[cx - s * 26, cy + 14], [cx + s * 6, cy + 20], [cx + s * 40, cy + 22], [cx + s * 46, cy - 2], [cx + s * 36, cy - 20 - zn * 5 * (s > 0 ? 1 : 1)], [cx - s * 4, cy - 18 + zn * 5], [cx - s * 26, cy - 8 + zn * 6]];
      const r = T.form([kurve(g(lens))], C.glas, { d: 8, kontur: 5.2, schraff: false });
      T.linie(g([[cx - s * 14, cy + 10], [cx + s * 10, cy + 12], [cx + s * 34, cy + 10]]), 5, F.glasH, { ref: r, a: 0.2, e: 0.2, alpha: 0.7 });
      T.linie(g([[cx - s * 16, cy - 4], [cx - s * 2, cy - 12]]), 6, 0xffffff, { ref: r, a: 0.3, e: 0.3, alpha: 0.85 });
      T.linie(g([[cx + s * 46, cy - 2], [cx + s * 66, cy + 2], [cx + s * 78, cy + 6]]), 5, F.rahmen, { a: 0.9, e: 0.9 });                // Bügel
      const by = cy + 40 + Z.braue.hoch * 10;                                                                   // blonde Braue über dem Glas
      T.linie(g([[cx - s * 24, by - zn * 8], [cx, by + 4 - zn * 2], [cx + s * 30, by - 2 + zn * 6]]), 6.5, F.brauen, { a: 0.7, e: 0.2 });
    }
    T.linie(g([[-4, cy + 8], [0, cy + 12], [4, cy + 8]]), 6, F.rahmen, { a: 1, e: 1 });                      // Steg
  }
  function nase() {
    const { G } = kl;
    T.linie([[-2, 110], [-3, 90], [-8, 74], [-3, 66], [8, 68]].map((p) => G(p, 8)), 4.4, TINTE, { a: 0.1, e: 0.3 });
    T.linie([[10, 74], [14, 80], [12, 86]].map((p) => G(p, 8)), 2.8, F.hautL);
  }
  function haarVorn() {
    const { H } = kl, si = kl.si, sh = (p) => H([p[0] + si * 14, p[1]]);
    const v = [[[-76, 196], [-82, 150], 26, 0.08], [[76, 196], [82, 150], 26, -0.08], [[-60, 214], [-82, 290], 34, 0.22], [[-34, 226], [-44, 308], 34, 0.14], [[-6, 230], [-4, 316], 34, 0.06], [[24, 228], [36, 310], 34, -0.1], [[52, 218], [76, 292], 34, -0.2],
      [[-74, 204], [-112, 250], 30, 0.2], [[74, 204], [108, 244], 30, -0.2]];
    const polys = v.map(([b, t, wd, k], i) => E.straehne(b, t, wd, k, i).map(sh));
    polys.push(kurve([[-80, 176, 1], [-84, 214], [-60, 248], [0, 262], [60, 248], [84, 214], [80, 176, 1], [56, 206], [0, 214], [-56, 206]].map(sh)));
    const hr = T.form(polys, C.haar, { kontur: 3.6, d: 7, schraff: false });
    for (const [a, b] of [[[-30, 250], [-34, 290]], [[0, 256], [2, 296]], [[30, 250], [38, 288]], [[-60, 232], [-72, 266]]]) T.linie([a, b].map(sh), 3.4, F.haarL, { ref: hr });
    T.linie([[-50, 244], [-10, 262], [30, 260]].map(sh), 6, F.haarH, { ref: hr });
  }

  // ---------- Fäden ----------
  function faeden(r) {
    if (Z.faeden <= 0 || !r) return;
    const H = HAND[Z.hand[r.X]] ?? HAND.krallen, dir = r.X === 'L' ? 1 : -1, n = Z.faeden;
    H.f.forEach((f, i) => {
      const t = r.P(f[3]), len = (360 + i * 90) * n, a0 = dir * (0.7 + i * 0.16) + Z.faedenW[0], x1 = t[0] + Math.sin(a0) * len * 0.7, y1 = t[1] + Math.cos(a0) * len * 0.8 + 30;
      const pts = [t, [t[0] + (x1 - t[0]) * 0.35, t[1] + (y1 - t[1]) * 0.35 + 28], [x1, y1]];
      T.linie(pts, 5.4, TINTE, { a: 0.9, e: 0.4 }); T.linie(pts, 2.6, F.faden, { a: 0.9, e: 0.4 });
      T.form([ellipse(x1, y1, 5, 5)], { h: 0xffffff, s: 0xe6c8d8, r: 0xf6dce8, l: 0xc890aa, g: 0xffffff }, { d: 2, kontur: 2.6, schraff: false });
    });
  }

  // ---------- Zusammensetzen ----------
  E.setzeZeichne(() => {
    const lage = (o2) => ['R', 'L'].filter((X) => Z.arm[X] === o2);
    if (Z.thron) thron();
    mantelHinten(); kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { E.bein(s, { fuss: 'keine' }); capri(s); E.schuh(s, C.schuh, { typ: 'spitz', kontur: 6.5 }); }
    koerper(); hosenVorn(); for (const s of [-1, 1]) hemd(s);
    for (const s of [-1, 1]) mantelFront(s);
    for (const X of lage('hinter')) { const r = E.arm(X, { aw: 0.9 }); r.X = X; faeden(r); }
    for (const s of [-1, 1]) schulterFeder(s);
    kragen(); kopfVorn();
    for (const X of lage('vor')) { const r = E.arm(X, { aw: 0.9 }); r.X = X; faeden(r); }
  });
  return fig;
}

const B = FY;
const sanft = (K, ...Xs) => { for (const X of Xs) { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); } };
export const POSEN = {
  stehen(fig, Z, K) {                                                  // lässig: Gewicht auf einem Bein, Kopf leicht gekippt
    K.becken.position.set(-10, 1026, 0); K.becken.rotation.z = -0.03; K.brust.rotation.z = 0.04; K.kopf.rotation.z = 0.07;
    fig.stelle('L', [110, B]).stelle('R', [-90, B]).greife('L', [196, 904], 0.1).greife('R', [-206, 900], -0.1);
  },
  sitzen_thron(fig, Z, K) {                                            // breitbeinig auf dem Thron, Arme auf den Lehnen
    K.becken.position.set(0, 700, 0); K.brust.rotation.z = -0.06; K.kopf.rotation.z = 0.1; Z.thron = 1;
    fig.stelle('L', [300, B], 0).stelle('R', [-300, B], 0);
    fig.greife('L', [300, 800], 0.4, { knick: 1 }); fig.greife('R', [-300, 760], -0.4, { knick: -1 }); sanft(K, 'L', 'R'); Z.hand.L = 'faust'; Z.hand.R = 'locker'; Z.arm.L = 'vor'; Z.arm.R = 'vor';
  },
  faeden(fig, Z, K) {                                                  // beide Hände vor den Körper gehoben, Finger gekrümmt: er spinnt Fäden
    K.becken.position.set(0, 1024, 0); K.brust.rotation.z = -0.05; K.kopf.rotation.z = -0.06;
    fig.stelle('L', [120, B]).stelle('R', [-120, B]);
    fig.greife('L', [330, 1480], 2.7, { knick: -1 }); fig.greife('R', [-250, 1230], 2.6, { knick: 1 }); sanft(K, 'L', 'R');
    Z.hand.L = 'krallen'; Z.hand.R = 'krallen'; Z.arm.L = 'vor'; Z.arm.R = 'vor'; Z.faeden = 1;
  },
  getroffen(fig, Z, K) {                                               // vom Schlag zurückgeworfen: Oberkörper nach hinten, Arme fliegen, Brille schief
    K.becken.position.set(40, 1000, 0); K.becken.rotation.z = 0.1; K.bauch.rotation.z = 0.12; K.brust.rotation.z = 0.2; K.hals.rotation.z = 0.1; K.kopf.rotation.z = 0.28;
    fig.stelle('L', [270, B + 40], -0.2).stelle('R', [-60, B + 130], 0.5, -1);
    fig.greife('L', [420, 1500], 2.4, { knick: -1 }); fig.greife('R', [-330, 1560], 2.2, { knick: 1 }); sanft(K, 'L', 'R'); Z.hand.L = 'offen'; Z.hand.R = 'offen'; Z.arm.L = 'vor'; Z.arm.R = 'vor'; Z.schief = 1;
  },
};
POSEN.getroffen.frei = true;
