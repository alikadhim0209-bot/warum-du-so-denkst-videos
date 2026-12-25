// figur_law_plus.js – Trafalgar D. Water Law (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Unterbau: hilf_neuewelt_plus.js.
// 1,91 m, schlank-sehnig. Merkmale (opwiki „Trafalgar D. Water Law“, Erscheinung): kurzes schwarzes Haar, Koteletten bis Mundhöhe, kleiner Kinnbart, zwei Ohrringe je Ohr,
// WEISSE Fellmütze mit braunen Flecken (am Rand dicker), tiefe Augenringe, langer SCHWARZER Mantel mit gelbem Muster (nach dem Zeitsprung), BLAUE Hose mit den Flecken
// der Mütze im oberen Bereich, schwarze Schuhe, Tattoos: Herz aus Tribal-Linien mit Jolly Roger auf der Brust, Herzen auf den Schultern, auf der linken Hand D-E-A-T-H,
// langes verziertes Nodachi (so groß wie er) – Kikoku: dunkle Scheide, goldene Beschläge (Farben der Scheide im Wiki nicht belegt, daher dunkel + Gold).
// FARBEN: siehe F. Entwurf 1700 Einheiten, groesse 0,955 → echte Höhe 1623 px (1,91 m). Film-Maßstab: 1.0 (normal).
// Posen: stehen (Schwert locker in der Linken, Spitze am Boden), schwert_schulter (Nodachi auf der Schulter), room (rechte Hand nach vorn, offene Handfläche; zustand.room = 1 zeichnet den Ring).
// Gesichter: standard, neutral, ernst, wut, traurig, schreck, lachen (Law-Grinsen). Zustand: schwert 0/1, sHand 'L'|'R', sWinkel, sVorn.
import { baueFigur, kurve, TINTE, ellipse, kapsel, federn, kurvig } from './hilf_neuewelt_plus.js';

export const F = {
  haut: 0xe9bf98, hautS: 0xbd8460, hautL: 0x7e4630, hautH: 0xf9dcc0, nagel: 0xf4d4bc, tattoo: 0x1d1d28,
  haar: 0x1a1a24, haarS: 0x0a0a10, haarH: 0x4a4e70, bart: 0x22222c,
  muetze: 0xf6f2e8, muetzeS: 0xbdb7ac, muetzeL: 0x7c766c, fleck: 0x7a4a2a,
  mantel: 0x24222c, mantelS: 0x0e0d12, mantelL: 0x55536c, mantelH: 0x75738e, gelb: 0xf2c93c, gelbS: 0xb08a14,
  hose: 0x3a66bc, hoseS: 0x253f80, hoseL: 0x15264e, hoseH: 0x7ba2e6, schuh: 0x1b1922, ring: 0xe2b23c,
  scheide: 0x2a2832, scheideS: 0x131219, scheideH: 0x6a7090, gold: 0xe2b23c, griff: 0x20202a, wickel: 0x8a8aa4, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, room: 0x4fb8e8,
};
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xd1a07a, l: F.hautL, g: F.hautH }, haar: { h: F.haar, s: F.haarS, r: 0x2c2c3c, l: F.haarH, g: F.haarH },
  muetze: { h: F.muetze, s: F.muetzeS, r: 0xdcd6ca, l: F.muetzeL, g: 0xffffff }, mantel: { h: F.mantel, s: F.mantelS, r: 0x3a384a, l: F.mantelL, g: F.mantelH },
  gelb: { h: F.gelb, s: F.gelbS, r: 0xd4a824, l: 0x6e5410, g: 0xfff3a8 }, hose: { h: F.hose, s: F.hoseS, r: 0x2f5199, l: F.hoseL, g: F.hoseH },
  schuh: { h: F.schuh, s: 0x0a090e, r: 0x34323e, l: 0x55536a, g: 0x8886a0 }, scheide: { h: F.scheide, s: F.scheideS, r: 0x3c3a48, l: 0x55536a, g: F.scheideH },
  gold: { h: F.gold, s: 0xa8761c, r: 0xcf9c2c, l: 0x6e4a10, g: 0xfff0a0 }, griff: { h: F.griff, s: 0x0c0c12, r: 0x34343e, l: 0x14141a, g: 0x5a5a70 },
};
const MUND = {
  standard: { linie: [[-30, 42], [-8, 38], [16, 40], [36, 50]] },
  lachen: { o: [[-52, 58, 1], [-28, 52], [0, 50], [28, 54], [56, 68, 1]], u: [[44, 34], [22, 12], [0, 8], [-24, 14], [-44, 34]], zahn: 'ganz', falten: 1 },
  neutral: { linie: [[-28, 41], [-8, 39], [12, 39], [30, 42]] },
  ernst: { linie: [[-30, 40], [0, 42], [30, 39]] },
  wut: { o: [[-40, 46, 1], [-20, 54], [0, 56], [20, 54], [40, 46, 1]], u: [[42, 24, 1], [18, 18], [0, 17], [-18, 18], [-42, 24, 1]], zahn: 'ganz' },
  traurig: { linie: [[-28, 34], [-10, 41], [10, 41], [28, 34]] },
  schreck: { o: [[-20, 46], [0, 55], [20, 46]], u: [[24, 22], [0, 7], [-24, 22]], kiefer: 8 },
  klein: { o: [[-21, 46, 1], [0, 47], [21, 46, 1]], u: [[14, 35], [0, 31], [-14, 35]] },
};
const GES = {
  standard: { mund: 'standard', offen: 0.66, zorn: 0.35, hoch: -0.1 }, neutral: { mund: 'neutral', offen: 0.66, zorn: 0.1, hoch: 0 }, ernst: { mund: 'ernst', offen: 0.62, zorn: 0.8, hoch: -0.3 },
  wut: { mund: 'wut', offen: 0.78, zorn: 1.3, hoch: -0.5 }, traurig: { mund: 'traurig', offen: 0.56, zorn: -1, hoch: 0.3 }, schreck: { mund: 'schreck', offen: 1.3, zorn: -0.4, hoch: 1 },
  lachen: { mund: 'lachen', offen: 0.7, zorn: 0.3, hoch: 0.2 },
};
const FY = 80;
const CFG = {
  name: 'law', groesse: 0.955, hoehe: 1700, kg: 1.0, fs: 1.0, hg: 1.08, aw: 0.9, bw: 0.86,
  sk: { becken: 890, bauch: 990, brust: 1120, hals: 1346, kopf: 1394 }, arm: { x: 158, sy: 1300, ey: 1052, hy: 822 }, bein: { x: 58, hy: 872, ky: 476, fy: FY }, rumpfT: [930, 210],
  armW: [[0, 35], [0.11, 37.5], [0.23, 33], [0.33, 34.5], [0.44, 27], [0.516, 25.5], [0.63, 31], [0.76, 27], [0.93, 18.5], [1, 19]],
  beinW: [[0, 58], [0.36, 41], [0.51, 34], [0.57, 32], [0.67, 38], [0.81, 26], [0.94, 18], [1, 20]],
  F, C, ges: GES, zustand: { schwert: 0, sHand: 'L', sWinkel: 0, sVorn: 1, room: 0, sLen: 1 }, nullZustand: { schwert: 0, sHand: 'L', sWinkel: 0, sVorn: 1, room: 0, sLen: 1 },
};
let T0 = null;
// Tattoo D-E-A-T-H: fünf kleine Buchstabenstriche auf den Fingerrücken der linken Hand (4 Finger + Daumen)
CFG.handDeko = ({ P, fi, ref, faust, X, H }) => {
  if (X !== 'L') return;
  const T = T0, tl = (a, w = 2.2) => T.linie(a.map(P), w, F.tattoo, { ref, a: 1, e: 1 });
  [0, 1, 2, 3].forEach((i) => { const f = fi[i], x = f[0][0], y = f[0][1] + (faust ? 6 : 16); tl([[x - 3, y], [x + 3, y], [x + 3, y + 8], [x - 3, y + 8]], 2); tl([[x - 3, y + 4], [x + 3, y + 4]], 1.8); });
};

export function erstelleLaw(stil, o = {}) {
  CFG.posen = POSEN;
  const E = baueFigur(stil, o, CFG), { fig, T, Z, W, kl, R, rumpf, sp, entlang, huelle, armPfad } = E; T0 = T;
  const wx = (t) => Z.wind * 36 * t * t, wy = (t) => Z.windY * 26 * t * t;

  // ---------- Nodachi ----------
  function schwert() {
    if (!Z.schwert) return;
    const h = W['hand_' + Z.sHand].p, th = Z.sWinkel, u = [-Math.sin(th), Math.cos(th)], nv = [u[1], -u[0]];
    const k = Z.sLen ?? 1, S = (t0, q = 0, e) => { const t = t0 < 0 ? t0 * k : t0; return [h[0] + u[0] * t + nv[0] * q, h[1] + u[1] * t + nv[1] * q, e]; };
    const sr = T.form([kurve([S(-4, -17, 1), S(-4, 17, 1), S(-1300, 16), S(-1340, 0), S(-1300, -16)])], C.scheide, { d: 9, kontur: 6.5 });
    T.linie([S(-40, -4), S(-1250, -4)], 5, F.scheideH, { ref: sr, a: 0.3, e: 0.3 });
    for (const [a, b] of [[-30, -90], [-420, -450], [-860, -890], [-1250, -1346]]) { T.clip(sr, [S(a, -22), S(a, 22), S(b, 22), S(b, -22)], F.gold); T.linie([S(a, -17), S(a, 17)], 2.4, 0x6e4a10, { ref: sr, a: 1, e: 1 }); }
    for (let t = -140; t > -400; t -= 40) T.linie([S(t, -14), S(t - 18, 14)], 2, F.gold, { ref: sr, a: 1, e: 1, alpha: 0.7 });                 // Zierband
    const g = T.form([kurve([S(8, -14, 1), S(8, 14, 1), S(420, 13), S(436, 0), S(420, -13)])], C.griff, { d: 6, kontur: 6, schraff: false });
    for (let t = 24; t < 410; t += 30) { T.linie([S(t, -13), S(t + 18, 0), S(t, 13)], 3, F.wickel, { ref: g, a: 1, e: 1 }); T.linie([S(t, 13), S(t + 18, 0), S(t, -13)], 2, F.wickel, { ref: g, a: 1, e: 1, alpha: 0.6 }); }
    T.form([kurve([S(-4, -30), S(-4, 30), S(16, 30), S(16, -30)])], C.gold, { d: 4, kontur: 5, schraff: false });                                  // Stichblatt
    const kn = S(436, 0); T.form([ellipse(kn[0], kn[1], 15, 14)], C.gold, { d: 4, kontur: 5, schraff: false });
    T.linie([S(100, -15), S(100, 15)], 3, F.gold, { ref: g });
  }

  // ---------- Mantel ----------
  function mantelHinten() {
    const a = wx(0.5), w = wx(1), y = wy(1);
    const r = T.form([kurve(R([[-76, 1390], [0, 1396], [76, 1390], [190, 1350], [250, 1280], [268, 1060], [284 + a, 760], [300 + w, 470], [290 + w, 320 + y, 1], [150 + w, 300 + y], [0 + w, 316 + y], [-150 + w, 300 + y], [-290 + w, 320 + y, 1], [-300 + w, 470], [-284 + a, 760], [-268, 1060], [-250, 1280], [-190, 1350]]))], C.mantel, { d: 22 });
    for (const [u, v, b] of [[-220, 1100, 15], [-140, 800, 14], [200, 1000, 15], [120, 720, 13], [0, 600, 12], [-60, 460, 12]]) T.falte(r, R([[u, v], [u + (u < 0 ? -6 : 6) + a * 0.5, (v + 330) / 2], [u + (u < 0 ? -12 : 12) + w, 340 + y]]), b, C.mantel);
    T.clip(r, R([[-300 + w, 400 + y], [300 + w, 400 + y], [300 + w, 320 + y, 1], [-300 + w, 320 + y, 1]]), F.gelb);                         // gelbes Muster am Saum
    for (let i = -7; i <= 7; i++) T.linie(R([[i * 40 + w, 322 + y], [i * 40 + 18 + w, 398 + y]]), 6, F.mantel, { ref: r, a: 1, e: 1 });
    T.linie(R([[-296 + w, 400 + y], [0 + w, 404 + y], [296 + w, 400 + y]]), 4, F.gelbS, { ref: r, a: 1, e: 1 });
    // Jolly Roger auf dem Rücken ist von vorn nicht sichtbar; gelbes Muster an den Seiten
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) T.linie(R([[s * (262 + i * 5) + a, 1000 - i * 140], [s * (276 + i * 4) + a, 940 - i * 140]]), 5, F.gelb, { ref: r, a: 0.7, e: 0.7 });
  }
  function mantelVorn(s) {
    const a = wx(0.5), w = wx(1), y = wy(1);
    const r = T.form([kurve(R([[s * 62, 1398, 1], [s * 140, 1376], [s * 214, 1334], [s * 236, 1260], [s * 250, 1080], [s * 266 + a * s, 760], [s * (286) + w * s, 470], [s * 280 + w, 320 + y, 1], [s * 190 + w, 304 + y], [s * 172 + w, 480], [s * 166, 760], [s * 150, 1060], [s * 128, 1230], [s * 96, 1330, 1]]))], C.mantel, { d: 16 });
    const lv = (q, wd) => T.falte(r, R(q), wd, C.mantel); lv([[s * 224, 1180], [s * 214, 900], [s * 224, 640]], 14); lv([[s * 200, 1000], [s * 192, 740]], 11); lv([[s * 238, 800], [s * 250, 560]], 12);
    T.clip(r, R([[s * 172, 400 + y], [s * 290, 400 + y], [s * 280 + w, 320 + y, 1], [s * 190 + w, 304 + y]]), F.gelb);
    for (let i = 0; i < 3; i++) T.linie(R([[s * (190 + i * 40) + w, 308 + y], [s * (200 + i * 40) + w, 398 + y]]), 6, F.mantel, { ref: r, a: 1, e: 1 });
    T.linie(R([[s * 170, 1100], [s * 174, 760], [s * 180, 460 + y]]), 9, F.gelb, { ref: r, a: 0.9, e: 0.9 });                                           // gelbe Zierkante innen
    T.linie(R([[s * 170, 1100], [s * 174, 760], [s * 180, 460 + y]]), 2.4, F.gelbS, { ref: r, a: 0.9, e: 0.9 });
    T.linie(R([[s * 70, 1388], [s * 130, 1366], [s * 206, 1326]]), 5, F.mantelH, { ref: r, a: 0.3, e: 0.2 });
    // Kragen
    const k = T.form([kurve(R([[s * 60, 1410, 1], [s * 130, 1384], [s * 120, 1330], [s * 96, 1330], [s * 74, 1360, 1]]))], C.mantel, { d: 8, kontur: 5.5, schraff: false });
    T.linie(R([[s * 74, 1400], [s * 120, 1376]]), 3, F.gelb, { ref: k, a: 1, e: 1 });
  }

  // ---------- Körper mit Tattoos ----------
  function koerper() {
    const h = [[40, 1424], [44, 1384], [70, 1360], [112, 1346], [150, 1330], [162, 1270], [156, 1190], [140, 1110], [128, 1030], [124, 960], [0, 930]];
    const r = E.rumpfHaut(h, { ohneLetzten: true, d: 20 });
    const l = (p, w, f = F.hautL) => T.linie(R(p), w, f, { ref: r }), tt = (p, w = 3.4) => T.linie(R(p), w, F.tattoo, { ref: r, a: 1, e: 1 });
    for (const s of [-1, 1]) {
      l(sp([[14, 1318], [44, 1312], [84, 1322]], s), 4); l(sp([[26, 1420], [18, 1388], [10, 1332]], s), 3);
      l(sp([[8, 1210], [34, 1190], [76, 1196], [116, 1222]], s), 4.6);
      l(sp([[12, 1130], [32, 1128]], s), 3); l(sp([[12, 1080], [30, 1078]], s), 3); l(sp([[10, 1030], [28, 1028]], s), 2.8); l(sp([[66, 1160], [80, 1100], [74, 1040]], s), 2.6);
      // kleines Herz auf jeder Schulter
      const hz = (cx, cy, k) => tt([[cx, cy - 16 * k], [cx - 20 * k, cy + 4 * k], [cx - 14 * k, cy + 18 * k], [cx, cy + 8 * k], [cx + 14 * k, cy + 18 * k], [cx + 20 * k, cy + 4 * k], [cx, cy - 16 * k]], 3.2);
      hz(s * 150, 1300, 0.9);
    }
    l([[0, 1316], [1, 1240], [0, 1160]], 3.4); l([[-5, 1008], [0, 1000], [5, 1008]], 3.6);
    // großes Herz aus Tribal-Linien mit grinsendem Jolly Roger (Smiley) in der Mitte
    const hc = [0, 1160];
    tt([[hc[0], hc[1] - 90], [hc[0] - 80, hc[1] - 10], [hc[0] - 98, hc[1] + 56], [hc[0] - 50, hc[1] + 96], [hc[0], hc[1] + 50], [hc[0] + 50, hc[1] + 96], [hc[0] + 98, hc[1] + 56], [hc[0] + 80, hc[1] - 10], [hc[0], hc[1] - 90]], 6.5);
    for (const s of [-1, 1]) { tt([[s * 98, hc[1] + 56], [s * 124, hc[1] + 76], [s * 112, hc[1] + 34]], 4); tt([[s * 84, hc[1] + 14], [s * 112, hc[1] + 4]], 3.4); tt([[s * 44, hc[1] - 44], [s * 60, hc[1] - 70]], 3.4); tt([[s * 20, hc[1] - 74], [s * 24, hc[1] - 96], [s * 8, hc[1] - 86]], 3.4); }
    const sm = rumpf([0, hc[1] + 20]); T.clip(r, ellipse(sm[0], sm[1], 26, 24), F.tattoo, { alpha: 0.9 });
    for (const s of [-1, 1]) T.clip(r, ellipse(sm[0] + s * 10, sm[1] + 6, 5.4, 6), F.haut);
    T.linie([[sm[0] - 13, sm[1] - 12], [sm[0] - 5, sm[1] - 7], [sm[0] + 5, sm[1] - 7], [sm[0] + 13, sm[1] - 12]], 3, F.haut, { ref: r, a: 1, e: 1 });
    T.clip(r, [[sm[0] - 9, sm[1] - 22], [sm[0] + 9, sm[1] - 22], [sm[0] + 9, sm[1] - 14], [sm[0] - 9, sm[1] - 14]], F.tattoo);
  }
  const BUND = [[-112, 976, 1], [0, 968], [112, 976, 1], [118, 920], [122, 884], [68, 846], [16, 820], [0, 816], [-16, 820], [-68, 846], [-122, 884], [-118, 920]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    T.linie(R([[-114, 972], [0, 962], [114, 972]]), 7, TINTE, { ref: r, a: 1, e: 1 }); T.linie(R([[2, 962], [5, 890], [1, 820]]), 4.4, TINTE, { ref: r });
    for (const [u, v] of [[-90, 930], [-60, 900], [-30, 940], [20, 930], [50, 900], [86, 934], [-76, 870], [-40, 850], [30, 862], [70, 864], [0, 900]]) {
      const p = rumpf([u, v]); T.clip(r, ellipse(p[0], p[1], 9, 7), F.fleck);
    }
    const gs = rumpf([0, 950]); T.form([kurve([[gs[0] - 22, gs[1] + 8], [gs[0] + 22, gs[1] + 8], [gs[0] + 22, gs[1] - 10], [gs[0] - 22, gs[1] - 10]])], C.gold, { d: 4, kontur: 4, schraff: false });
  }
  function hosenbein(s) {
    const p = E.beinPfad(s), h = huelle(p, 0, 0.985, [[0, 72], [0.3, 56], [0.5, 49], [0.7, 48], [1, 38]], C.hose, { d: 18 });
    T.falte(h.ref, [h.an(0.2, -0.9 * s), h.an(0.3, -0.4 * s), h.an(0.36, -0.5 * s)], 11, C.hose); T.falte(h.ref, [h.an(0.5, 0.9 * s), h.an(0.58, 0.4 * s)], 10, C.hose);
    T.falte(h.ref, [h.an(0.78, -0.8 * s), h.an(0.86, -0.3 * s)], 9, C.hose);
    for (const [t, q] of [[0.06, 0.2], [0.14, -0.4], [0.2, 0.5], [0.28, -0.1], [0.12, 0.8], [0.34, 0.6], [0.22, -0.8]]) { const c = h.an(t, q); T.clip(h.ref, ellipse(c[0], c[1], 9, 7), F.fleck); }   // Flecken oben
    T.linie([h.an(0.98, -1), h.an(0.99, 0), h.an(0.98, 1)], 3, F.hoseL, { ref: h.ref, a: 1, e: 1 });
  }

  // ---------- Kopf ----------
  function kopfHinten() {
    const { H } = kl, si = kl.si, h = ([u, v]) => H([u - si * 30, v]);
    T.form([kurve([[-80, 160], [-84, 190], [-60, 226], [0, 238], [60, 226], [84, 190], [80, 160], [70, 96], [-70, 96]].map(h))], C.haar, { kontur: 6, d: 8, schraff: false });
  }
  function kopfVorn() {
    const { P, G, H } = kl, si = kl.si, kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    for (const s of [-1, 1]) {                                                                         // Ohren mit je zwei Ohrringen
      const o2 = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o2([[72, 130], [88, 140], [98, 130], [95, 106], [84, 90], [74, 92]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o2([[79, 128], [90, 128], [88, 108]]), 2.8, F.hautL, { ref: r });
      for (const [u, v] of [[86, 92], [84, 112]]) { const p = P([s * u - si * 24, v]); T.form([ellipse(p[0], p[1] - 6, 6, 8)], C.gold, { d: 2, kontur: 3, schraff: false }); }
    }
    // schmaler, kantiger Kopf, hohe Wangenknochen, spitzes Kinn
    const um = [[0, -8 - kf], [20, -6 - kf], [44, 8 - kf * 0.7], [62, 34 - kf * 0.3], [74, 72], [80, 114], [80, 158], [74, 202], [48, 232], [0, 240]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o2 = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o2 });
    T.clip(r, kurve([[-100, 150, 1], [-56, 160], [0, 164], [56, 160], [100, 150, 1], [100, 260, 1], [-100, 260, 1]].map(H)), F.hautS);   // Mützenschatten
    for (const s of [-1, 1]) { l([[s * 64, 90], [s * 58, 56], [s * 44, 30]], 5, F.hautS, { a: 0.2, e: 0.2 }); l([[s * 54, 52], [s * 64, 42]], 2.6); }
    // Koteletten (bis auf Mundhöhe), Kinnbart
    for (const s of [-1, 1]) T.flaeche([kurve([[s * 74, 150], [s * 62, 150], [s * 58, 100], [s * 56, 50], [s * 64, 40], [s * 76, 70]].map((p) => G(p)))], { farbe: F.haar, kontur: 3.4 });
    T.flaeche([kurve([[-16, 36 - kf], [16, 36 - kf], [18, 12 - kf], [8, -6 - kf], [-8, -6 - kf], [-18, 12 - kf]].map((p) => G(p)))], { farbe: F.bart, kontur: 3.4 });
    for (const t of [-8, 0, 8]) l([[t, 28 - kf], [t, 6 - kf]], 2, F.haarH, { a: 0.6, e: 0.6 });
    for (const s of [-1, 1]) augeL(s);
    nase();
    E.mundZeichnen(l, MUND, { dy: 20, falten: [56, 70], zahnF: F.zahn, mundF: F.mund, strichD: 5 });
    haarUndMuetze();
  }
  function augeL(s) {
    const { G } = kl, cx = s * 36, cy = 114;
    E.augePaar(s, { cx: 36, cy: 114, ek: 0.8, braueF: F.haar, braueD: 9.5, braueY: 26, iris: [0x15191f, 0x4d545c, 0x9aa4ac], offenF: 0.92 });
    T.linie([[cx - s * 26, cy - 22], [cx - s * 4, cy - 28], [cx + s * 24, cy - 22]].map((p) => G(p)), 5, 0x6a5878, { a: 0.3, e: 0.3, alpha: 0.7 });       // Augenringe unten
    T.linie([[cx - s * 22, cy - 18], [cx, cy - 24], [cx + s * 26, cy - 16]].map((p) => G(p)), 2.6, F.hautL, { a: 0.2, e: 0.4 });
  }
  function nase() {
    const { G } = kl;
    T.linie([[-2, 112], [-6, 92], [-8, 78], [-2, 70], [8, 72]].map((p) => G(p, 8)), 4.4, TINTE, { a: 0.1, e: 0.3 }); T.linie([[11, 76], [14, 82]].map((p) => G(p, 8)), 2.8, F.hautL);
  }
  function haarUndMuetze() {
    const { H } = kl, si = kl.si, N = ([u, v, e]) => H([u, v, e]), n = (q) => q.map(N);
    // kurze Haarfransen unter der Mütze
    T.flaeche([kurve(n([[-84, 150, 1], [-86, 120], [-76, 150], [-60, 168], [0, 176], [60, 168], [76, 150], [86, 120], [84, 150, 1]]))], { farbe: F.haar, kontur: 3.2 });
    // Mütze: Fellband mit Flecken, darüber hohe Krone mit Felltuft-Rand
    const band = T.form([kurve(n(federn([[-108, 156], [-112, 206], [-100, 232], [100, 232], [112, 206], [108, 156], [60, 148], [0, 146], [-60, 148]], { sp: 40, h: 12, nur: [0, 1, 4, 5, 6, 7, 8] })))], C.muetze, { d: 12, kontur: 6, schraff: false });
    for (const [u, v, a, b] of [[-86, 186, 10, 8], [-56, 208, 9, 7], [-30, 180, 11, 8], [0, 206, 9, 7], [28, 184, 10, 8], [58, 208, 9, 8], [86, 188, 11, 8], [-70, 164, 7, 6], [44, 162, 8, 6], [-8, 160, 7, 6]]) T.clip(band, ellipse(...N([u, v]).slice(0, 2), a, b), F.fleck);
    const kr = T.form([kurve(n(federn([[-92, 224, 1], [-96, 300], [-82, 344], [0, 360], [82, 344], [96, 300], [92, 224, 1]], { sp: 32, h: 14, nur: [1, 2, 3, 4, 5] })))], C.muetze, { d: 14, kontur: 6, schraff: false });
    for (let i = 0; i < 14; i++) T.linie(n([[-70 + (i % 7) * 24, 250 + Math.floor(i / 7) * 56], [-62 + (i % 7) * 24, 270 + Math.floor(i / 7) * 56]]), 2.8, F.muetzeL, { ref: kr, a: 0.5, e: 0.5 });
    T.linie(n([[-80, 300], [-50, 336], [-10, 348]]), 8, 0xffffff, { ref: kr });
    T.linie(n([[-100, 228], [0, 236], [100, 228]]), 3, F.muetzeL, { ref: band, a: 0.8, e: 0.8 });
    for (const [u, v, a, b] of [[-60, 270, 9, 8], [30, 292, 8, 8], [66, 262, 9, 7]]) T.clip(kr, ellipse(...N([u, v]).slice(0, 2), a, b), F.fleck);
  }

  // ---------- Room ----------
  function room() {
    if (!Z.room) return;
    const h = W.hand_R.p, c = [h[0] - 70, h[1] - 30], r1 = 380, kr = (r, n = 48) => Array.from({ length: n + 1 }, (_, i) => [c[0] + Math.cos(i / n * 6.2832) * r, c[1] + Math.sin(i / n * 6.2832) * r]);
    T.clip(0, ellipse(c[0], c[1], r1, r1), F.room, { alpha: 0.2 });                                         // durchscheinende Kuppel
    T.linie(kr(r1), 16, F.room, { a: 1, e: 1, alpha: 0.9 });                                               // dicker blauer Hauptring
    T.linie(kr(r1 - 34), 5, 0xe6f8ff, { a: 1, e: 1, alpha: 0.95 });                                         // heller Innenring
    T.linie(kr(r1 + 26), 4, F.room, { a: 1, e: 1, alpha: 0.7 });                                           // Außenring
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, d = [Math.cos(a), Math.sin(a)]; T.linie([[c[0] + d[0] * (r1 - 70), c[1] + d[1] * (r1 - 70)], [c[0] + d[0] * (r1 - 40), c[1] + d[1] * (r1 - 40)]], 5, 0xe6f8ff, { a: 1, e: 1, alpha: 0.8 }); }   // Kreisskala
    T.linie(kr(r1 * 0.55, 40), 4, F.room, { a: 1, e: 1, alpha: 0.55 });
  }

  // ---------- Zusammensetzen ----------
  const aermel = (X) => () => {
    const p = armPfad(X), h = huelle(p, 0, 0.9, [[0, 58], [0.5, 48], [1, 52]], C.mantel, { d: 13 }), s = X === 'L' ? 1 : -1;
    T.clip(h.ref, [h.an(0.78, -1.2), h.an(0.78, 1.2), h.an(1, 1.2), h.an(1, -1.2)], F.gelb);
    for (let i = 0; i < 4; i++) T.linie([h.an(0.8 + i * 0.05, -1), h.an(0.82 + i * 0.05, 1)], 4, F.mantel, { ref: h.ref, a: 1, e: 1 });
    T.linie([h.an(0.78, -1), h.an(0.78, 1)], 3, F.gelbS, { ref: h.ref, a: 1, e: 1 });
    T.falte(h.ref, [h.an(0.2, 0.9 * s), h.an(0.3, 0.3 * s), h.an(0.44, 0.3 * s)], 11, C.mantel); T.falte(h.ref, [h.an(0.55, -0.9 * s), h.an(0.62, -0.3 * s)], 10, C.mantel);
  };
  E.setzeZeichne(() => {
    const lage = (o2) => ['R', 'L'].filter((X) => Z.arm[X] === o2);
    room(); mantelHinten(); kopfHinten(); hosenBund(); if (!Z.sVorn) schwert();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { E.bein(s, { fuss: 'keine' }); hosenbein(s); E.schuh(s, C.schuh, { typ: 'halb', kontur: 6.5 }); }
    koerper(); hosenVorn(); for (const s of [-1, 1]) mantelVorn(s);
    for (const X of lage('hinter')) E.arm(X, { deko: aermel(X), muskel: false });
    kopfVorn();
    if (Z.sVorn) schwert();
    for (const X of lage('vor')) E.arm(X, { deko: aermel(X), muskel: false });
  });
  return fig;
}

const B = FY;
const sanft = (K, ...Xs) => { for (const X of Xs) { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); } };
export const POSEN = {
  stehen(fig, Z, K) {                                                  // Nodachi in der Linken, Spitze nach unten neben dem Fuß; müder, kühler Stand
    K.becken.position.set(-6, 886, 0); K.becken.rotation.z = -0.02; K.brust.rotation.z = 0.03; K.kopf.rotation.z = 0.04;
    fig.stelle('L', [104, B]).stelle('R', [-100, B]);
    fig.greife('L', [232, 840], 0.02); Z.hand.L = 'faust'; Z.schwert = 1; Z.sHand = 'L'; Z.sWinkel = 0.04; Z.sVorn = 1; Z.sLen = 0.58;
    fig.greife('R', [-206, 836], -0.1);
  },
  schwert_schulter(fig, Z, K) {                                        // Nodachi liegt auf der rechten Schulter (Bild links), die Hand hält die Scheide vorn
    K.becken.position.set(8, 884, 0); K.becken.rotation.z = 0.02; K.brust.rotation.z = -0.05; K.kopf.rotation.z = 0.08;
    fig.stelle('L', [128, B]).stelle('R', [-80, B]);
    fig.greife('R', [-290, 1150], -0.2, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.schwert = 1; Z.sHand = 'R'; Z.sWinkel = 3.55; Z.sVorn = 0; Z.sLen = 0.8;
    fig.greife('L', [210, 900], 0.1, { knick: 1 });
  },
  room(fig, Z, K) {                                                    // rechte Hand nach vorn, Handfläche offen; die Linke hält das Nodachi an der Hüfte
    K.becken.position.set(10, 880, 0); K.becken.rotation.z = -0.03; K.bauch.rotation.z = -0.04; K.brust.rotation.z = -0.08; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.06;
    fig.stelle('L', [160, B]).stelle('R', [-110, B]);
    fig.greife('R', [-370, 1180], -0.9, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen'; Z.arm.R = 'vor'; Z.room = 1;
    fig.greife('L', [200, 1010], 0.5, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor'; Z.schwert = 1; Z.sHand = 'L'; Z.sWinkel = 1.2; Z.sVorn = 1; Z.sLen = 0.62;
  },
};
