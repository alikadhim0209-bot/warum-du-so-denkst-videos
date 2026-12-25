// figur_jinbe_plus.js – Jinbe (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Unterbau: hilf_neuewelt_plus.js.
// Walhai-Fischmensch, 3,01 m (opwiki „Jinbei“/Fandom: „ziemlich großer Fischmensch“). Merkmale (opwiki, Erscheinung): BLAUE Haut, schwarzes lockiges Haar zu einem Zopf/Knoten
// gebunden, blonde gelockte Brauen und Koteletten, blitzförmige Narbe über dem LINKEN Auge (Bild rechts), große Nase, große Zähne (Hauer) ragen aus dem Maul,
// kleiner schwarzer Bart, Kiemen daneben, Sonnen-Piratenbande-Zeichen auf der Brust tätowiert; Kleidung: Kimono-Oberteil kurzärmelig ORANGE mit schwarz-weißen Karos,
// lila Stoffgürtel (Obi), roter Umhang über dem Oberteil, Holzsandalen (Geta); Schwimmhäute an Händen und Füßen (Auftrag).
// FARBEN: siehe F. Größe: Entwurf 1700 Einheiten hoch, groesse 1,5 → echte Höhe 2559 px (3,01 m bei 850 px/m). Empfohlener Film-Maßstab: massstab 0.8 (≈ 2050 px).
// Posen: stehen, tragen (trägt jemanden in den Armen), packen (am Kragen packen, eindringlich), steuern (am Steuerrad; Rad = zustand.rad).
// Gesichter: standard, neutral, ernst, wut, traurig, schreck, lachen. API wie Ruffy/Shanks: pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere.
import { baueFigur, kurve, TINTE, ellipse, kapsel, locke } from './hilf_neuewelt_plus.js';

export const F = {
  haut: 0x4f86c9, hautS: 0x2d5a9c, hautL: 0x1b3a72, hautH: 0xa6cbf0, hautR: 0x3c6fb4, nagel: 0xcfe0f4,
  haar: 0x17141c, haarS: 0x08070c, haarH: 0x5a5470, brauen: 0xe8c04a, brauenS: 0xa8842a, zahn: 0xfbfaf0, mund: 0x4a1020, zunge: 0xd9605e,
  kimono: 0xf08a22, kimonoS: 0xb25a12, kimonoL: 0x6e360a, kimonoH: 0xffc06a, karo: 0x1c1a20, karoW: 0xf6f0e0,
  obi: 0x7a3f9c, obiS: 0x4a2266, obiL: 0x2b1240, obiH: 0xb58ad0, umhang: 0xc9262c, umhangS: 0x7e1219, umhangL: 0x4a0a10, umhangH: 0xf27368,
  holz: 0xb07a40, holzS: 0x754a22, holzL: 0x3c2410, holzH: 0xd9a868, schnur: 0x2a2630, metall: 0xb7bcc8, sonne: 0x1d3a72,
};
const C = {
  haut: { h: F.haut, s: F.hautS, r: F.hautR, l: F.hautL, g: F.hautH }, kimono: { h: F.kimono, s: F.kimonoS, r: 0xd2731a, l: F.kimonoL, g: F.kimonoH },
  obi: { h: F.obi, s: F.obiS, r: 0x633482, l: F.obiL, g: F.obiH }, umhang: { h: F.umhang, s: F.umhangS, r: 0xa81c24, l: F.umhangL, g: F.umhangH },
  holz: { h: F.holz, s: F.holzS, r: 0x946030, l: F.holzL, g: F.holzH }, haar: { h: F.haar, s: F.haarS, r: 0x2c2838, l: F.haarH, g: F.haarH },
  brauen: { h: F.brauen, s: F.brauenS, r: 0xcca63a, l: 0x6e5416, g: 0xfff0a8 },
};
const MUND = {
  standard: { o: [[-52, 58, 1], [-28, 50], [0, 47], [28, 50], [52, 58, 1]], u: [[40, 34], [20, 26], [0, 23], [-20, 26], [-40, 34]], zahn: 'oben', falten: 1 },
  lachen: { o: [[-58, 62, 1], [-30, 56], [0, 54], [30, 56], [58, 62, 1]], u: [[50, 30], [28, 0], [0, -8], [-28, 0], [-50, 30]], zahn: 'oben', kiefer: 14, falten: 1 },
  neutral: { linie: [[-34, 42], [-12, 38], [12, 38], [34, 42]] },
  ernst: { linie: [[-36, 40], [0, 43], [36, 39]] },
  wut: { o: [[-42, 48, 1], [-20, 56], [0, 58], [20, 56], [42, 48, 1]], u: [[46, 26, 1], [20, 20], [0, 19], [-20, 20], [-46, 26, 1]], zahn: 'ganz' },
  traurig: { linie: [[-34, 34], [-12, 41], [12, 41], [34, 34]] },
  schreck: { o: [[-24, 46], [0, 56], [24, 46]], u: [[28, 22], [0, 6], [-28, 22]], kiefer: 10 },
  klein: { o: [[-24, 46, 1], [0, 47], [24, 46, 1]], u: [[16, 34], [0, 30], [-16, 34]] },
};
const GES = {
  standard: { mund: 'standard', offen: 0.72, zorn: 0.1, hoch: 0 }, neutral: { mund: 'neutral', offen: 0.74, zorn: 0, hoch: 0 }, ernst: { mund: 'ernst', offen: 0.7, zorn: 0.8, hoch: -0.3 },
  wut: { mund: 'wut', offen: 0.82, zorn: 1.25, hoch: -0.45 }, traurig: { mund: 'traurig', offen: 0.6, zorn: -1, hoch: 0.4 }, schreck: { mund: 'schreck', offen: 1.35, zorn: -0.4, hoch: 1 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 0.74, zorn: 0, hoch: 0.6 },
};
const SX = 252, FS = 1.25, FY = 88 * FS;        // Schulterbreite, Fußgröße, Knöchelhöhe (Geta-Dicke eingerechnet)
export const MASSE_B = FY;
const CFG = {
  name: 'jinbe', groesse: 1.5, hoehe: 1740, kg: 1.3, fs: FS, hg: 1.55, aw: 1.75, bw: 1.62,
  sk: { becken: 890, bauch: 980, brust: 1110, hals: 1330, kopf: 1368 }, arm: { x: SX, sy: 1274, ey: 1016, hy: 790 }, bein: { x: 92, hy: 862, ky: 486, fy: FY }, rumpfT: [930, 210],
  armW: [[0, 35], [0.11, 37.5], [0.23, 33], [0.33, 34.5], [0.44, 27], [0.516, 25.5], [0.63, 31], [0.76, 27], [0.93, 18.5], [1, 19]],
  beinW: [[0, 58], [0.36, 41], [0.51, 36], [0.57, 34.5], [0.67, 40], [0.81, 29], [0.94, 20], [1, 22]],
  F, C, ges: GES, zustand: { rad: 0 }, nullZustand: { rad: 0 },
};
// Schwimmhaut: hellere, leicht transparente Fläche zwischen zwei Fingern bis zum zweiten Gelenk (wird in handDeko über den Fingern gezeichnet, dünn)
CFG.handDeko = ({ P, fi, ref, faust }) => { if (faust) return; for (let i = 0; i < 3; i++) { const a = fi[i], b = fi[i + 1]; T0.clip(ref, kurve([a[0], a[1], mid(a[1], b[1]), b[1], b[0]].map(P)), F.hautH, { alpha: 0.28 }); T0.linie([a[1], mid(a[1], b[1]), b[1]].map(P), 2, F.hautL, { ref, a: 0.5, e: 0.5 }); } };
const mid = (a, b) => [(a[0] + b[0]) / 2 - 1, (a[1] + b[1]) / 2 - 7];
let T0 = null;

export function erstelleJinbe(stil, o = {}) {
  CFG.posen = POSEN;
  const E = baueFigur(stil, o, CFG), { fig, T, Z, W, kl, R, rumpf, sp, entlang, huelle, armPfad, beinPfad } = E; T0 = T;
  const BR = 1.16, RW = (l) => R(l.map(([u, v, e]) => [u * BR, v, e])), rw = ([u, v, e]) => rumpf([u * BR, v, e]);
  const wx = (t) => Z.wind * 40 * t * t, wy = (t) => Z.windY * 30 * t * t;
  const seite = (X) => (X === 'L' ? 1 : -1);

  // ---------- Umhang (rot) ----------
  function umhangHinten() {
    const a = wx(0.5), w = wx(1), y = wy(1);
    const r = T.form([kurve(RW([[-70, 1360], [0, 1366], [70, 1360], [170, 1336], [250, 1290], [292, 1160], [304 + a, 1000], [310 + w, 860], [300 + w, 700 + y, 1], [200 + w, 684 + y], [100 + w, 702 + y], [0 + w, 686 + y], [-100 + w, 702 + y], [-200 + w, 684 + y], [-300 + w, 700 + y, 1], [-310 + w, 860], [-304 + a, 1000], [-292, 1160], [-250, 1290], [-170, 1336]]))], C.umhang, { d: 24 });
    for (const [u, v, b] of [[-262, 1180, 17], [-200, 1060, 15], [262, 1160, 17], [196, 1040, 15], [-120, 960, 13], [130, 950, 13], [0, 920, 12]]) T.falte(r, RW([[u, v], [u + (u < 0 ? -6 : 6) + a * 0.5, (v + 700) / 2], [u + (u < 0 ? -12 : 12) + w, 706 + y]]), b, C.umhang);
    T.linie(RW([[-300 + w, 706 + y], [-100 + w, 710 + y], [100 + w, 708 + y], [300 + w, 706 + y]]), 2.6, F.umhangL, { ref: r, a: 0.8, e: 0.8 });
  }
  function umhangSchulter(s) {
    const r = T.form([kurve(RW([[s * 50, 1368, 1], [s * 120, 1352], [s * 200, 1320], [s * 262, 1272], [s * 292, 1200], [s * 270, 1186, 1], [s * 230, 1240], [s * 170, 1288], [s * 110, 1316], [s * 60, 1332, 1]]))], C.umhang, { d: 13, kontur: 6.5 });
    T.linie(RW([[s * 62, 1362], [s * 130, 1348], [s * 210, 1316], [s * 262, 1264]]), 4.6, F.umhangH, { ref: r, a: 0.3, e: 0.2 });
    T.falte(r, RW([[s * 190, 1318], [s * 180, 1286], [s * 150, 1290]]), 9, C.umhang);
  }
  function umhangSchnur() {                                                                      // Schließe: zwei Schnüre mit Quaste vor der Brust
    const a = rw([-60, 1318]), b = rw([60, 1318]);
    T.linie([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 16], b], 7, TINTE, { a: 1, e: 1 }); T.linie([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 16], b], 3.4, 0xf0c64a, { a: 1, e: 1 });
    for (const p of [a, b]) T.form([ellipse(p[0], p[1], 12, 12)], { h: 0xf0c64a, s: 0xa8761c, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 }, { d: 4, kontur: 3.6, schraff: false });
  }

  // ---------- Rumpf ----------
  function koerper() {
    const h = [[70, 1388], [76, 1350], [118, 1326], [196, 1306], [250, 1282], [268, 1210], [262, 1120], [250, 1040], [240, 970], [224, 912], [196, 870], [0, 850]];
    const r = E.rumpfHaut(h.map(([u, v, e]) => [u * BR, v, e]), { ohneLetzten: true, d: 22 });
    const l = (p, w, f = F.hautL) => T.linie(RW(p), w, f, { ref: r });
    for (const s of [-1, 1]) {
      l(sp([[18, 1300], [60, 1296], [120, 1306]], s), 4.4); l(sp([[34, 1380], [24, 1340], [12, 1310]], s), 3);              // Schlüsselbein, Halsmuskel
      l(sp([[10, 1200], [60, 1176], [130, 1186], [196, 1226]], s), 5);                                                 // Brustmuskel
      l(sp([[110, 1060], [140, 1000], [150, 930]], s), 3);                                                             // Bauchrundung
    }
    l([[0, 1306], [2, 1230], [0, 1130]], 3.4); l([[-6, 1060], [0, 1050], [6, 1060]], 3.6);
    // Sonnen-Tattoo (Sonnen-Piratenbande) mittig auf der Brust: Kreis mit Strahlen
    const c = rw([0, 1204]);
    T.flaeche([ellipse(c[0], c[1], 22, 22)], { farbe: F.sonne, kontur: 0 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; T.linie([[c[0] + Math.cos(a) * 28, c[1] + Math.sin(a) * 28], [c[0] + Math.cos(a) * 42, c[1] + Math.sin(a) * 42]], 6, F.sonne, { a: 0.9, e: 0.3 }); }
    T.clip(0, ellipse(c[0] - 6, c[1] + 6, 6, 5), 0x6f9bd0, { alpha: 0.5 });
    // Kiemen am Hals (links und rechts je drei Schlitze)
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) l(sp([[70 + i * 5, 1346 - i * 12], [92 + i * 5, 1340 - i * 12]], s), 3, F.hautL);
  }
  function kimono(s) {
    const a = Z.atem * 4;
    const r = T.form([kurve(RW([[s * 70, 1372, 1], [s * 142, 1352], [s * 240, 1318], [s * 286, 1262], [s * (284 + a), 1170], [s * (262 + a), 1070], [s * 248, 990], [s * 240, 930, 1], [s * 4, 930, 1], [s * 4, 1010], [s * 14, 1080], [s * 40, 1170], [s * 64, 1270], [s * 70, 1340, 1]]))], C.kimono, { d: 18 });
    // schwarz-weißes Karomuster: schwarze Felder im Schachbrett, weiße Nähte dazwischen
    const c = 34; let cellen = 0;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) if ((i + j) % 2 === 0) {
      const u = i * c, v = 930 + j * c; T.clip(r, kurve(RW([[s * u, v, 1], [s * (u + c), v, 1], [s * (u + c), v + c, 1], [s * u, v + c, 1]]), true, 2), F.karo); cellen++;
    }
    for (let j = 0; j <= 14; j++) T.linie(RW([[s * 0, 930 + j * c], [s * 9 * c, 930 + j * c]]), 2, F.karoW, { ref: r, a: 1, e: 1, alpha: 0.55 });
    for (let i = 0; i <= 9; i++) T.linie(RW([[s * i * c, 930], [s * i * c, 1410]]), 2, F.karoW, { ref: r, a: 1, e: 1, alpha: 0.55 });
    const fa = (q, w) => T.falte(r, R(q), w, C.kimono);
    fa([[s * 250, 1230], [s * 214, 1190], [s * 190, 1130]], 14); fa([[s * 236, 1050], [s * 200, 1020], [s * 170, 1030]], 12); fa([[s * 140, 1100], [s * 100, 1040], [s * 86, 990]], 11);
    T.linie(RW([[s * 70, 1366], [s * 50, 1290], [s * 22, 1180], [s * 6, 1090], [s * 2, 1000]]), 3, F.kimonoL, { ref: r, a: 0.9, e: 0.9 });
    // Kragenband
    const k = T.form([kurve(RW([[s * 62, 1380, 1], [s * 96, 1366], [s * 70, 1296], [s * 36, 1180], [s * 14, 1084, 1], [s * 4, 1088, 1], [s * 22, 1190], [s * 52, 1300]]))], C.kimono, { d: 6, kontur: 5, schraff: false });
    T.linie(RW([[s * 80, 1366], [s * 56, 1290], [s * 28, 1190]]), 2.2, F.kimonoL, { ref: k, a: 0.9, e: 0.9 });
  }
  function obi() {
    const wo = wx(0.4), r = T.form([kurve(RW([[-244, 960, 1], [-120, 952], [0, 948], [120, 952], [244, 960, 1], [248, 880, 1], [120, 872], [0, 868], [-120, 872], [-248, 880, 1]]))], C.obi, { d: 14 });
    T.linie(RW([[-236, 936], [-100, 928], [60, 930], [236, 938]]), 2.8, F.obiL, { ref: r, a: 0.7, e: 0.7 }); T.linie(RW([[-240, 900], [-100, 894], [100, 896], [240, 902]]), 2.4, F.obiL, { ref: r, a: 0.7, e: 0.7 });
    T.falte(r, RW([[100, 956], [118, 926], [104, 880]]), 10, C.obi); T.falte(r, RW([[-120, 956], [-136, 920], [-124, 880]]), 10, C.obi);
    T.linie(RW([[-220, 952], [-120, 946], [-20, 944]]), 6, F.obiH, { ref: r });
    const k = rw([-150, 916]);                                                                       // Knoten seitlich mit zwei Enden
    const kn = T.form([kurve([[k[0] - 40, k[1] + 30], [k[0] + 30, k[1] + 30], [k[0] + 42, k[1] - 20], [k[0] + 6, k[1] - 36], [k[0] - 38, k[1] - 16]])], C.obi, { d: 8, kontur: 5.5 });
    T.linie([[k[0] - 20, k[1] + 24], [k[0] - 6, k[1] - 6], [k[0] - 24, k[1] - 22]], 2.6, F.obiL, { ref: kn });
    for (const [u, v, dx] of [[-30, -34, -26], [10, -34, 34]]) T.form([kurve([[k[0] + u, k[1] + v], [k[0] + u + dx, k[1] + v - 70 + wy(0.5) * 0.4], [k[0] + u + dx * 1.2 + 14, k[1] + v - 66], [k[0] + u + 24, k[1] + v + 4]])], C.obi, { d: 6, kontur: 5, schraff: false });
  }
  function shorts(s) {                                                                                   // kurze Jinbei-Hose, gleiches Karomuster, bis über das Knie
    const X = s > 0 ? 'L' : 'R', Q = entlang(W['oberschenkel_' + X].p, W['unterschenkel_' + X].p, s, 1.55), w = Z.wind * 6 * s, m = 0.62;
    const r = T.form([kurve([Q(-0.16, 76, 1), Q(0.05, 92), Q(0.3, 94), Q(m, 90 + w, 1), Q(m + 0.02, 6), Q(m, -84 + w, 1), Q(0.3, -76), Q(0.08, -70, 1), Q(-0.16, -52, 1)])], C.kimono, { d: 20 });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) {
      const t0 = -0.16 + i * 0.14, t1 = t0 + 0.14, q0 = -90 + j * 46, q1 = q0 + 46; T.clip(r, [Q(t0, q0), Q(t1, q0), Q(t1, q1), Q(t0, q1)], F.karo);
    }
    for (const [l, b] of [[[Q(0.16, -62), Q(0.26, -30), Q(0.28, 10)], 4], [[Q(0.34, 80), Q(0.4, 54), Q(0.38, 26)], 3.4]]) T.falte(r, l, b * 3, C.kimono);
    T.linie([Q(m - 0.04, -86), Q(m - 0.04, 6), Q(m - 0.04, 90 + w)], 3, F.kimonoL, { ref: r, a: 1, e: 1 });                             // Saum
  }
  /** Geta: Holzbrett mit zwei Zähnen unter dem Fuß, Zehensteg. */
  function geta(s) {
    const X = s > 0 ? 'L' : 'R', fp = E.fussP(s, X);
    const brett = [[-52, -62], [110, -62], [116, -78, 1], [-56, -78, 1]], r = T.form([kurve(brett.map(fp))], C.holz, { d: 7, kontur: 6, schraff: false });
    for (const [a, b] of [[-36, 10], [62, 104]]) T.form([kurve([[a, -78, 1], [b, -78, 1], [b - 4, -96, 1], [a + 4, -96, 1]].map(fp))], C.holz, { d: 5, kontur: 5.5, schraff: false });
    T.linie([[-40, -70], [20, -69], [100, -70]].map(fp), 2.2, F.holzL, { ref: r, a: 0.8, e: 0.8 });
    return fp;
  }
  function hanao(s) {                                                                                       // Zehensteg (Schnur) über dem Fußrücken
    const X = s > 0 ? 'L' : 'R', fp = E.fussP(s, X), l = [[40, -62], [58, -48], [74, -44]];
    T.linie(l.map(fp), 13, TINTE, { a: 0.7, e: 0.8 }); T.linie(l.map(fp), 7, F.schnur, { a: 0.7, e: 0.8 });
    T.linie([[24, -40], [58, -50]].map(fp), 3, 0x8a8497, { a: 0.4, e: 0.4 });
  }

  // ---------- Kopf ----------
  const kurvig = (cx, cy, rx, ry, n = 11, b = 0.12, ph = 0) => Array.from({ length: n * 6 }, (_, i) => { const a = i / (n * 6) * Math.PI * 2, f = 1 + b * Math.abs(Math.sin(a * n / 2 + ph)); return [cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]; });
  function kopfHinten() {
    const { H } = kl, si = kl.si, h = ([u, v]) => H([u - si * 30, v]);
    // Haarknoten (Zopf) hoch oben: Kugel mit Band, dahinter Haarmasse
    const kn = T.form([kurvig(0, 300, 46, 42, 9, 0.1, 0.3).map(h)], C.haar, { kontur: 6, d: 9, schraff: false });
    T.linie([[-38, 276], [-22, 298], [-4, 306]].map(h), 4.4, F.haarH, { ref: kn });
    T.form([kurve([[-42, 252, 1], [42, 252, 1], [38, 270, 1], [-38, 270, 1]].map(h))], { h: 0xf2efe4, s: 0xb6b4c0, r: 0xd6d4de, l: 0x7c7a90, g: 0xffffff }, { kontur: 5, d: 5, schraff: false });
    T.form([kurvig(0, 150, 112, 136, 13, 0.07).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
  }
  function kopfVorn() {
    const { P, G, H } = kl, si = kl.si;
    const kf = Z.mundAuf * 14 + (MUND[Z.mund]?.kiefer ?? 0);
    for (const s of [-1, 1]) {                                                                         // Ohren mit Flossenansatz
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[84, 132], [106, 148], [124, 126], [112, 98], [94, 84], [84, 90]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[92, 130], [108, 128], [104, 104]]), 3, F.hautL, { ref: r });
    }
    // breiter, schwerer Kopf mit mächtigem Kiefer
    const um = [[0, -10 - kf], [28, -8 - kf * 0.95], [58, 8 - kf * 0.6], [82, 36 - kf * 0.25], [96, 78], [102, 122], [101, 166], [92, 210], [60, 238], [0, 246]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 16 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-112, 172, 1], [-60, 188], [0, 194], [60, 188], [112, 172, 1], [112, 260, 1], [-112, 260, 1]].map(H)), F.hautS);   // Haarschatten
    l([[-86, 100], [-80, 62], [-62, 34]], 5, F.hautS, { a: 0.2, e: 0.2 });
    // Kiemen an beiden Kieferseiten
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) l([[s * (78 + i * 5), 52 + i * 12 - 10], [s * (92 + i * 3), 58 + i * 12 - 10]], 3.2, F.hautL);
    // Koteletten (blond, gelockt)
    for (const s of [-1, 1]) {
      const bl = T.form([kurvig(s * 92, 118, 10, 52, 7, 0.2, s).map((p) => G(p))], C.brauen, { kontur: 4.5, d: 5, schraff: false });
      T.linie([[s * 90, 160], [s * 92, 110], [s * 88, 70]].map((p) => G(p)), 3, F.brauenS, { ref: bl, a: 0.4, e: 0.4 });
    }
    for (const s of [-1, 1]) augeJ(s);
    // Blitznarbe über dem linken Auge (Bild rechts): Zickzack von der Stirn durch die Braue bis zur Wange
    l([[52, 176], [28, 146], [46, 128], [22, 98], [42, 84], [26, 54]], 5.4, 0x2a3e86, { a: 0.5, e: 0.5 }); l([[52, 176], [28, 146], [46, 128], [22, 98], [42, 84], [26, 54]], 2.4, 0x9eb8e8, { a: 0.5, e: 0.5 });
    nase(); mundZeichnen(l);
    haarVorn();
  }
  function augeJ(s) {
    E.augePaar(s, { cx: 40, cy: 116, ek: 0.78, braueF: F.brauen, braueD: 15, braueY: 30, iris: [0x10131a, 0x2a2420, 0x6a5a48], braueForm: (cx, b) => [[cx - s * 28, b - 2 - Z.braue.zorn * 7], [cx - s * 8, b + 7 - Z.braue.zorn * 2], [cx + s * 28, b - 1 + Z.braue.zorn * 5]] });
    const { G } = kl, cx = s * 40, by = 146 + Z.braue.hoch * 9;
    for (const q of [-1, 1]) { const x = cx + s * q * 28; T.linie([[x, by - q * 2], [x + s * q * 8, by + 4 - q], [x + s * q * 4, by + 12 - q]].map((p) => G(p)), 5, F.brauenS, { a: 0.7, e: 0.2 }); }   // Brauenlocken
    T.linie([[cx - s * 30, 96], [cx, 84], [cx + s * 30, 92]].map((p) => G(p)), 4, F.hautS, { a: 0.3, e: 0.3 });             // Augenring
  }
  function nase() {
    const { G } = kl;
    const r = T.form([kurve([[-14, 118], [14, 118], [30, 92], [38, 70], [24, 54], [0, 58], [-24, 54], [-38, 70], [-30, 92]].map((p) => G(p, 8)))], C.haut, { d: 8, kontur: 4.6, schraff: false });
    for (const s of [-1, 1]) T.clip(r, kurve(ellipse(s * 16, 62, 9, 6).map((p) => G(p, 8))), 0x16254a);
    T.linie([[-6, 112], [-8, 90], [-14, 76]].map((p) => G(p, 8)), 3, F.hautL, { ref: r, a: 0.2, e: 0.5 }); T.linie([[-8, 112], [-10, 96]].map((p) => G(p, 8)), 5, F.hautH, { ref: r });
  }
  function mundZeichnen(l) {
    const m = Z.mundAuf, kf = m * 14, dy = Z.mund === 'lachen' ? 0 : 0;
    // kleiner schwarzer Bart unter dem Mund
    const { G } = kl;
    T.flaeche([kurve([[-26, 36 - kf], [26, 36 - kf], [30, 10 - kf], [10, -6 - kf], [-10, -6 - kf], [-30, 10 - kf]].map((p) => G(p)))], { farbe: F.haar, kontur: 3.4 });
    for (const t of [-18, -6, 6, 18]) l([[t, 28 - kf], [t + 2, 8 - kf]], 2.2, F.haarH, { a: 0.6, e: 0.6 });
    E.mundZeichnen(l, MUND, { dy: 20, falten: [58, 74], mundF: F.mund, zahnF: F.zahn });
    // Hauer: zwei große Zähne wachsen vom Unterkiefer neben dem Mund nach oben und ragen über die Oberlippe
    for (const s of [-1, 1]) {
      const b = 22 - kf * 0.8, t = T.flaeche([kurve([[s * 22, b, 1], [s * 38, b, 1], [s * 37, b + 20], [s * 34, b + 38], [s * 30, b + 42, 1], [s * 25, b + 22]].map((p) => G(p, 4)))], { farbe: F.zahn, kontur: 4.6 });
      T.linie([[s * 33, b + 6], [s * 32, b + 30]].map((p) => G(p, 4)), 3.4, 0xb9b8c8, { ref: t, a: 0.3, e: 0.3 });
    }
  }
  function haarVorn() {
    const { H } = kl, si = kl.si, sh = (p) => H([p[0] + si * 14, p[1]]);
    const kappe = kurvig(0, 190, 108, 70, 14, 0.12, 0.6).filter(([, y]) => y > 150).map(sh);
    const hr = T.form([[...kappe, ...[[100, 170], [-100, 170]].map(sh)].length ? kurve([[-106, 160, 1], [-110, 196], [-92, 236], [-56, 258], [0, 264], [56, 258], [92, 236], [110, 196], [106, 160, 1], [84, 192], [48, 204], [14, 196], [-14, 204], [-48, 204], [-84, 192]].map(sh)) : []], C.haar, { kontur: 3.8, d: 7, schraff: false });
    for (const [a, b] of [[[-90, 190], [-96, 164]], [[-46, 220], [-50, 200]], [[0, 232], [0, 206]], [[48, 220], [50, 198]], [[92, 190], [98, 164]]]) T.linie([a, b].map(sh), 3.4, F.haarH, { ref: hr });
    T.linie([[-70, 240], [-30, 256], [10, 258]].map(sh), 6, F.haarH, { ref: hr });
    for (const s of [-1, 1]) for (const [u, v] of [[60, 242], [90, 214], [38, 256]]) { const k = T.form([kurvig(s * u, v, 14, 12, 6, 0.22).map(sh)], C.haar, { kontur: 3.4, d: 4, schraff: false }); k; }
  }

  // ---------- Steuerrad ----------
  function rad() {
    const c = [0, 1010], Rr = 250, r = Math.PI / 8 * (Z.rad - 1) * 0.5;
    T.form([ellipse(c[0], c[1], Rr, Rr)], C.holz, { d: 10, kontur: 6.5, schraff: false });
    T.flaeche([ellipse(c[0], c[1], Rr - 38, Rr - 38)], { farbe: 0xe9e2d0, kontur: 5 });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + r, d = [Math.cos(a), Math.sin(a)];
      T.linie([[c[0] + d[0] * 20, c[1] + d[1] * 20], [c[0] + d[0] * (Rr + 62), c[1] + d[1] * (Rr + 62)]], 20, TINTE, { a: 1, e: 0.8 }); T.linie([[c[0] + d[0] * 20, c[1] + d[1] * 20], [c[0] + d[0] * (Rr + 62), c[1] + d[1] * (Rr + 62)]], 11, F.holz, { a: 1, e: 0.8 });
      T.form([ellipse(c[0] + d[0] * (Rr + 62), c[1] + d[1] * (Rr + 62), 17, 17)], C.holz, { d: 4, kontur: 4.4, schraff: false });
    }
    T.form([ellipse(c[0], c[1], 44, 44)], { h: 0xc9a23a, s: 0x8a6a1c, r: 0xa8842a, l: 0x4a3a0c, g: 0xfff0a0 }, { d: 6, kontur: 5, schraff: false });
  }

  // ---------- Zusammensetzen ----------
  E.setzeZeichne(() => {
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    umhangHinten(); kopfHinten();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { geta(s); E.bein(s, { fuss: 'schwimm', haut2: F.hautH }); hanao(s); shorts(s); }
    koerper(); for (const s of [-1, 1]) kimono(s); obi();
    umhangSchnur();
    for (const X of lage('hinter')) E.arm(X, { deko: aermel(X) });
    for (const s of [-1, 1]) umhangSchulter(s);
    kopfVorn();
    if (Z.rad) rad();
    for (const X of lage('vor')) E.arm(X, { deko: aermel(X) });
  });
  /** kurzer Kimono-Ärmel bis über den Ellbogen */
  function aermel(X) {
    return () => {
      const p = armPfad(X), s = seite(X), h = huelle(p, 0, 0.42, [[0, 60], [0.5, 54], [1, 50]], C.kimono, { d: 13 });
      const c = 30; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) {
        const t0 = i / 6, t1 = (i + 1) / 6; T.clip(h.ref, [h.an(t0, -1 + j * 0.667), h.an(t1, -1 + j * 0.667), h.an(t1, -0.333 + j * 0.667), h.an(t0, -0.333 + j * 0.667)], F.karo);
      }
      T.linie([h.an(0.98, -0.95), h.an(1, 0), h.an(0.98, 0.95)], 3.4, F.kimonoL, { ref: h.ref, a: 1, e: 1 });
      T.falte(h.ref, [h.an(0.3, 0.9 * s), h.an(0.55, 0.3 * s), h.an(0.8, 0.2 * s)], 10, C.kimono);
    };
  }
  return fig;
}

const B = FY;
const sanft = (K, ...Xs) => { for (const X of Xs) { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); } };   // Handgelenk bleibt unter der Gelenkgrenze
export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [112, B]).stelle('R', [-112, B]).greife('L', [262, 800], 0.08).greife('R', [-262, 800], -0.08); },
  tragen(fig, Z, K) {                                                  // trägt jemanden quer in beiden Armen: Unterarme waagerecht vor dem Bauch, Hände offen darunter
    K.becken.position.set(0, 880, 0); K.bauch.rotation.z = 0.03; K.brust.rotation.z = -0.04; K.hals.rotation.z = 0.04; K.kopf.rotation.z = 0.1;
    fig.stelle('L', [126, B]).stelle('R', [-126, B]);
    fig.greife('L', [170, 990], 2.7, { knick: 1 }); fig.greife('R', [-170, 1030], 2.7, { knick: -1 });
    sanft(K, 'L', 'R'); Z.hand.L = 'offen'; Z.hand.R = 'offen'; Z.arm.L = 'vor'; Z.arm.R = 'vor';
  },
  packen(fig, Z, K) {                                                  // packt jemanden am Kragen: Faust auf Kopfhöhe nach vorn, Oberkörper zieht nach vorn
    K.becken.position.set(12, 880, 0); K.becken.rotation.z = -0.03; K.bauch.rotation.z = -0.06; K.brust.rotation.z = -0.1; K.hals.rotation.z = 0.06; K.kopf.rotation.z = 0.08;
    fig.stelle('L', [190, B]).stelle('R', [-150, B]);
    fig.greife('R', [-410, 1380], -1.2, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.daumen.R = 1;
    fig.greife('L', [270, 960], 0.3, { knick: 1 }); sanft(K, 'L', 'R'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
  },
  steuern(fig, Z, K) {                                                 // beide Hände greifen die Speichen des Steuerrads (zustand.rad = 1 zeichnet das Rad)
    K.becken.position.set(0, 890, 0); K.brust.rotation.z = 0.02; K.kopf.rotation.z = -0.04;
    fig.stelle('L', [130, B]).stelle('R', [-130, B]);
    fig.greife('L', [312, 1010], 0.5, { knick: 1 }); fig.greife('R', [-312, 1010], -0.5, { knick: -1 }); sanft(K, 'L', 'R');
    Z.hand.L = 'faust'; Z.hand.R = 'faust'; Z.arm.L = 'vor'; Z.arm.R = 'vor'; Z.rad = 1;
  },
};
