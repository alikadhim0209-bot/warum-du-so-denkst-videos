// schwertladen.js – Loguetown: Holzregale voller Schwerter, Tresen mit Händler, Fass mit billigen Schwertern, Fenster, Preisschilder.
// Bewegt: Wolken + Möwe + Passant vor dem Fenster, Staub im Lichtstrahl, Händler poliert eine Klinge, Winkekatze, Öllampe,
// Türvorhang (Noren), Papierlaterne, Preisschild am Fass pendelt.
// Ebenen: Tresen = 36 (hinter den Figuren). opt.haendler === false lässt den Händler weg.
import { statist } from './bau_ort2.js';
import { Zeichnung, Schwarm, Laeufer, schicht, himmel, wolke, flammenForm, flacker, ziffern, ellipse, chaikin, rechteck, kapsel, zuf, dunkel, hell, mixHex, bruch, XA, XB, YA, YB } from './bau_ort2.js';

const KF = 0x2a1e1a;
/** Katana in der Scheide, waagrecht, Mitte (0,0), Länge len; Griff rechts. */
function katana(z, x, y, len, r, hex, o = {}) {
  z.bei(x, y, { r }, (q) => {
    const pl = []; for (let u = 0; u <= 1.001; u += 0.1) pl.push([(u - 0.5) * len, -len * 0.09 * (1 - (2 * u - 1) ** 2) + len * 0.045]);
    q.linie(pl, 15, KF); q.linie(pl, 9, hex);
    const g = pl.slice(7), a = pl[7];
    q.linie(g, 16, KF); q.linie(g, 10, o.griff ?? 0x2c2a33);
    for (let i = 0; i < 3; i++) { const u = 0.74 + i * 0.08, p = [(u - 0.5) * len, -len * 0.09 * (1 - (2 * u - 1) ** 2) + len * 0.045]; q.f([[p[0] - 5, p[1]], [p[0], p[1] + 4], [p[0] + 5, p[1]], [p[0], p[1] - 4]], 0xe9dfc6); }
    q.re(a[0] - 4, a[1] - 13, 8, 26, o.tsuba ?? 0xc9a24a, { k: 3 });
    q.fre(pl[2][0], pl[2][1] - 1, len * 0.16, 2.5, hell(hex, 0.45));
  });
}
function preis(z, x, y, text) { z.linie([[x, y + 24], [x + 6, y + 12]], 2, 0x6a5a4a); z.re(x - 4, y - 14, 15 + text.length * 9, 26, 0xf3ecd8, { k: 2.5 }); ziffern(z, text, x + 2, y - 8, 14, 0x8a2f25, 2.4); }

export function baue(b, opt = {}) {
  const wand = 0xcfb388, wandD = 0xb4946a, holz = 0x8f6a45, holzD = 0x6f5036, bodenF = 0xb08f64;
  // ---- Blick aus dem Fenster (hinter der Wand)
  const sF = schicht(8, 0.85), zF = new Zeichnung({ k: 3, kf: 0x6a6470 });
  zF.fre(-80, 780, 640, 900, 0xbfe0ea, { hex2: 0x8cc6e0, v0: 900, v1: 1500 });
  sF.plus(zF);
  const wolken = [0, 1].map((i) => { const z = new Zeichnung({ k: 3, kf: 0x9ab0c0 }); wolke(z, 0, 0, 230, 90, 0xffffff, 3 + i); const m = sF.plus(z); m.position.y = 1340 - i * 110; return m; });
  const moewe = new Schwarm(new Zeichnung({ k: 0 }).linie([[-18, 7], [-7, 0], [0, -4]], 4, 0x4a4a55).linie([[18, 7], [7, 0], [0, -4]], 4, 0x4a4a55), 2); sF.plus(moewe);
  const zF2 = new Zeichnung({ k: 3.5, kf: 0x5a5058, dunst: 0xbfe0ea, dk: 0.25 });
  for (const [x, w, h, d] of [[-40, 150, 240, 0xc9694a], [110, 130, 180, 0xb85a48], [240, 170, 270, 0xd07a50], [410, 140, 200, 0xc9694a]]) {
    zF2.re(x, 800, w, h, 0xf1e6cf, { s: 6 }); zF2.k_([[x - 12, 800 + h], [x + w + 12, 800 + h], [x + w / 2, 800 + h + 70]], d, { s: 5 });
    zF2.re(x + w * 0.3, 800 + h * 0.5, w * 0.24, h * 0.22, 0x7fa6b8, { k: 2.5 }); zF2.re(x + w * 0.62, 800 + h * 0.2, w * 0.2, h * 0.2, 0x7fa6b8, { k: 2.5 });
  }
  sF.plus(zF2);
  const passant = statist(b.stil, 'dorf_b', { massstab: 0.3, ebene: 9, parallaxe: 0.85, seed: 3 });


  // ---- Wand, Boden, Fenster, Tür, Regal
  const sW = schicht(12, 1), z = new Zeichnung({ k: 5, kf: KF });
  const FX = 70, FW = 330, FY = 900, FH = 580;
  for (const [x, y, w, h] of [[XA, 520, FX - XA, YB], [FX + FW, 520, XB, YB], [FX, 520, FW, FY - 520], [FX, FY + FH, FW, YB]]) z.fre(x, y, w, h, wand, { hex2: mixHex(wand, 0x8a7a70, 0.35), v0: 1300, v1: 2500 });
  for (let x = XA + 30; x < XB; x += 118) { if (x > FX - 4 && x < FX + FW + 4) { z.fre(x, 520, 3.5, FY - 520, wandD); z.fre(x, FY + FH, 3.5, 1500, wandD); } else z.fre(x, 520, 3.5, 2600, wandD); }
  z.fre(XA, 520, XB - XA, 190, wandD); z.re(XA, 700, XB - XA, 22, holz, { k: 4 }); z.re(XA, 520, XB - XA, 30, holzD, { k: 4 });     // Sockel + Leisten
  // Boden (Dielen in Perspektive)
  z.fre(XA, YA, XB - XA, 520 - YA, bodenF, { hex2: dunkel(bodenF, 0.82), v0: 520, v1: 0 });
  for (let i = 1; i < 9; i++) { const y = 520 - 520 * (i / 8) ** 1.7; z.fre(XA, y, XB - XA, 2.5 + i * 0.5, dunkel(bodenF, 0.7)); for (let j = 0; j < 12; j++) { const x = XA + 80 + j * 260 + (i % 2) * 130 + 60 * zuf(i * 13 + j, 2), y2 = 520 - 520 * ((i + 1) / 8) ** 1.7; z.fre(x, y2, 3, y - y2, dunkel(bodenF, 0.7)); } }
  // Lichtfleck vom Fenster auf dem Boden
  z.f([[330, 470], [660, 470], [840, 250], [430, 250]], 0xfff0c8, { a: 0.26 }); z.f([[486, 470], [500, 470], [630, 250], [612, 250]], bodenF, { a: 0.5 }); z.f([[380, 365], [750, 365], [762, 350], [392, 350]], bodenF, { a: 0.5 });
  // Fensterrahmen
  z.re(FX - 26, FY - 30, FW + 52, 30, holz, { s: 5 }); z.re(FX - 40, FY - 52, FW + 80, 24, holz, { s: 4 });                          // Fensterbank
  z.re(FX - 26, FY, 26, FH, holz); z.re(FX + FW, FY, 26, FH, holz, { s: 5 }); z.re(FX - 26, FY + FH, FW + 52, 28, holz, { s: 5 });
  z.re(FX + FW / 2 - 8, FY, 16, FH, holz, { k: 4 }); z.re(FX, FY + FH * 0.55, FW, 14, holz, { k: 4 });
  z.f([[FX, FY + FH * 0.55 + 14], [FX + 60, FY + FH], [FX + 100, FY + FH], [FX, FY + FH * 0.7]], 0xffffff, { a: 0.3 });           // Glasglanz
  // Tür rechts mit Rahmen, Klinke, Riegel
  z.re(1372, 520, 290, 770, holzD, { s: 8 }); z.re(1396, 520, 242, 730, 0xa27a50);
  for (let x = 1396 + 60; x < 1630; x += 60) z.fre(x, 524, 3, 722, holzD);
  z.re(1396, 800, 242, 20, holz, { k: 3 }); z.re(1396, 1120, 242, 20, holz, { k: 3 });
  z.kreis(1424, 880, 13, 13, 0xc9a24a, { k: 3.5 }); z.re(1416, 835, 16, 22, 0x4a4038, { k: 3 });
  // Regal
  const RX = 520, RW = 780, RY = 640, fach = [640, 880, 1110, 1340, 1560];
  z.re(RX, 520, RW, 120, holz, { s: 7 }); for (let i = 0; i < 4; i++) { const x = RX + 14 + i * 190; z.re(x, 536, 176, 88, 0x9c7650, { k: 3.5 }); z.kreis(x + 88, 580, 9, 9, 0xc9a24a, { k: 3 }); }
  z.re(RX, RY, RW, 920, dunkel(holzD, 0.86));
  const farben = [0x2c2a33, 0x8a2f2a, 0xeee6d6, 0x2f4660, 0x3d6b52, 0x5a3a68, 0x9a6a30, 0x23232b];
  for (let f = 0; f < 4; f++) {
    const y0 = fach[f], y1 = fach[f + 1];
    z.f(rechteck(RX + 18, y1 - 70, RW - 36, 50), 0x000000, { a: 0.22 });                                                             // Schatten unter dem Brett
    for (let s = 0; s < 3; s++) {
      const cx = RX + 140 + s * 250, n = f === 3 ? 2 : 3;
      for (const dx of [-88, 88]) { z.re(cx + dx - 7, y0 + 18, 14, (n - 1) * 58 + 46, holz, { k: 3 }); for (let i = 0; i < n; i++) z.re(cx + dx - 7, y0 + 46 + i * 58, 22, 9, holz, { k: 2.5 }); }
      for (let i = 0; i < n; i++) katana(z, cx, y0 + 68 + i * 58, 220, 0, farben[(f * 5 + s * 3 + i * 2) % 8], { griff: farben[(f + s + i * 3 + 1) % 8] === 0xeee6d6 ? 0x7a3028 : 0x2c2a33 });
      preis(z, cx + 40, y0 + 30, ['80', '120', '300', '95', '1.000', '250'][(f * 3 + s) % 6]);
    }
  }
  for (const y of fach) z.re(RX - 12, y - 12, RW + 24, 26, holz, { s: 5 });
  z.re(RX - 12, RY, 26, 934, holz, { s: 6 }); z.re(RX + RW - 14, RY, 26, 934, holz, { s: 6 });
  // langes Schwert auf Wandhaken über dem Regal + Deckenbalken
  for (const x of [700, 1120]) z.re(x, 1668, 14, 40, 0x4a4038, { k: 3 });
  katana(z, 910, 1700, 620, 0, 0x23232b, { tsuba: 0xc9a24a });
  z.re(XA, 2020, XB - XA, 70, holzD, { s: 8 }); for (let x = XA + 100; x < XB; x += 420) z.re(x, 1960, 60, 130, holzD, { s: 6 });
  // Schwerter an der Wand links über dem Fenster (gekreuzt)
  katana(z, 235, 1640, 330, 0.5, 0x8a2f2a); katana(z, 235, 1640, 330, Math.PI - 0.5, 0x2f4660);
  // Ständer mit stehenden Schwertern zwischen Fenster und Regal
  z.re(418, 520, 84, 150, holz, { s: 5 }); for (let i = 0; i < 3; i++) katana(z, 438 + i * 22, 760, 360, Math.PI / 2 + (i - 1) * 0.04, farben[i * 3 + 1]);
  z.re(410, 660, 100, 18, holz, { k: 3.5 });
  sW.plus(z);
  // Laterne links oben (pendelt) + Türvorhang
  const zl = new Zeichnung({ k: 4, kf: KF }); zl.fre(-1.5, 0, 3, 150, KF); zl.k_(chaikin([[-34, 0], [-44, -50], [-34, -100], [34, -100], [44, -50], [34, 0]], 2), 0xf2d9a0, { s: 6 }); zl.re(-26, -6, 52, 12, 0x3a2c28, { k: 3 }); zl.re(-26, -106, 52, 12, 0x3a2c28, { k: 3 }); for (const y of [-28, -52, -76]) zl.fre(-40, y, 80, 2, 0xc9a870);
  const laterne = sW.plus(zl); laterne.position.set(470, 1960, 0);
  const noren = [0, 1, 2].map((i) => { const q = new Zeichnung({ k: 4, kf: KF }); q.k_([[-38, 0], [38, 0], [36, -150], [-36, -150]], 0x3d5a7a, { s: 5 }); q.kreis(0, -80, 16, 16, 0xe9dfc6, { k: 0 }); const m = sW.plus(q); m.position.set(1438 + i * 79, 1262, 0); return m; });
  const zn = new Zeichnung({ k: 4, kf: KF }); zn.re(1380, 1256, 274, 16, holz); sW.plus(zn);
  // Lichtstrahl + Staub
  const zs = new Zeichnung({ k: 0 }); zs.f([[FX, FY + FH], [FX + FW, FY + FH], [840, 250], [430, 250]], 0xfff3cf, { a: 0.0, a2: 0.2, v0: 250, v1: 1480 });
  sW.plus(zs);
  const staub = new Schwarm(new Zeichnung({ k: 0 }).kreis(0, 0, 3.5, 3.5, 0xfff8e0, { k: 0, n: 8 }), 26); sW.plus(staub);

  // ---- Händler (hinter dem Tresen)
  const sHa = schicht(30, 1); let haendler = null;
  if (opt.haendler !== false) {
    const q = new Zeichnung({ k: 5, kf: KF });
    q.k_(chaikin([[-95, 0], [-105, 200], [-60, 250], [60, 250], [105, 200], [95, 0]], 2), 0x6a7a5a, { s: 8 }); q.f([[-22, 250], [0, 200], [22, 250]], 0xe9dfc6);
    q.re(-80, 0, 160, 120, 0x4a4038, { k: 4 });
    q.k_(chaikin([[-52, 250], [-56, 330], [-40, 372], [40, 372], [56, 330], [52, 250], [20, 236], [-20, 236]], 2), 0xe2b48c, { s: 6 });
    q.k_(chaikin([[-58, 330], [-50, 384], [0, 398], [50, 384], [58, 330], [40, 362], [-40, 362]], 2), 0x8a8a90);
    q.linie([[-30, 318], [-12, 322]], 5, KF); q.linie([[12, 322], [30, 318]], 5, KF); q.kreis(-20, 306, 4, 5, KF, { k: 0 }); q.kreis(20, 306, 4, 5, KF, { k: 0 });
    q.linie([[-16, 270], [0, 264], [16, 270]], 4, KF); q.k_(chaikin([[-30, 284], [0, 276], [30, 284], [22, 292], [-22, 292]], 1), 0x8a8a90, { k: 3 });
    const koerper = sHa.plus(q); koerper.position.set(985, 640, 0);
    const kl = new Zeichnung({ k: 4, kf: KF }); kl.k_([[-150, -6], [120, -8], [150, 0], [120, 8], [-150, 6]], 0xdfe6ea); kl.re(-190, -9, 44, 18, 0x2c2a33, { k: 3.5 }); kl.re(-150, -16, 8, 32, 0xc9a24a, { k: 3 });
    const klinge = sHa.plus(kl); klinge.position.set(980, 745, 0);
    const ar = new Zeichnung({ k: 5, kf: KF }); ar.k_(kapsel([0, 0], [-70, -120], 30, 24), 0x6a7a5a); ar.kreis(-74, -130, 22, 20, 0xe2b48c, { k: 5 }); ar.re(-104, -152, 60, 22, 0xf3ecd8, { k: 3 });
    const arm = sHa.plus(ar); const ar2 = new Zeichnung({ k: 5, kf: KF }); ar2.k_(kapsel([0, 0], [-40, -130], 30, 24), 0x6a7a5a); ar2.kreis(-42, -140, 22, 20, 0xe2b48c, { k: 5 });
    const arm2 = sHa.plus(ar2); arm2.position.set(905, 870, 0);
    haendler = { koerper, klinge, arm, arm2 };
  }
  // ---- Tresen
  const sT = schicht(36, 1), zt = new Zeichnung({ k: 6, kf: KF });
  zt.f(ellipse(1010, 404, 360, 26), 0x3a2a20, { a: 0.3 });
  zt.re(720, 410, 570, 280, holz, { s: 10 }); for (let x = 720 + 95; x < 1280; x += 95) zt.fre(x, 414, 4, 272, holzD);
  zt.re(740, 440, 530, 30, holzD, { k: 3.5 }); zt.re(700, 690, 610, 34, 0xa57c52, { s: 6 });
  // auf dem Tresen: Kasse, Winkekatze (Körper), Öllampe
  zt.re(1180, 724, 96, 60, 0x5a4a40, { s: 5 }); zt.re(1190, 784, 76, 14, 0x3a2c28, { k: 3 }); zt.kreis(1228, 754, 9, 9, 0xc9a24a, { k: 3 });
  zt.k_(chaikin([[760, 724], [752, 790], [772, 836], [800, 846], [828, 836], [848, 790], [840, 724]], 2), 0xf3ecd8, { s: 5 }); zt.k_([[770, 826], [766, 860], [788, 842]], 0xf3ecd8, { k: 3.5 }); zt.k_([[830, 826], [834, 860], [812, 842]], 0xf3ecd8, { k: 3.5 });
  zt.kreis(788, 812, 4, 5, KF, { k: 0 }); zt.kreis(812, 812, 4, 5, KF, { k: 0 }); zt.linie([[794, 800], [800, 796], [806, 800]], 3, KF); zt.re(778, 770, 44, 10, 0xb8392e, { k: 2.5 }); zt.kreis(800, 762, 8, 8, 0xc9a24a, { k: 2.5 });
  zt.k_(chaikin([[900, 724], [894, 744], [912, 760], [940, 760], [958, 744], [952, 724]], 1), 0xc9a24a, { s: 4 }); zt.re(920, 760, 12, 14, 0x8a6a30, { k: 3 });
  sT.plus(zt);
  const pf = new Zeichnung({ k: 4, kf: KF }); pf.k_(kapsel([0, 0], [0, 46], 11, 13), 0xf3ecd8);
  const pfote = sT.plus(pf); pfote.position.set(842, 800, 0);
  const lampe = new Schwarm(flammenForm({ kf: 0x8a3a18 }), 1); sT.plus(lampe);
  // ---- Fass mit billigen Schwertern
  const sFa = schicht(38, 1), zf = new Zeichnung({ k: 6, kf: KF });
  const fx = 250, fy = 425;
  zf.f(ellipse(fx + 20, fy - 2, 150, 22), 0x3a2a20, { a: 0.32 });
  const griffe = [[-62, 0.34, 0x8a2f2a], [-38, 0.16, 0x2c2a33], [-12, -0.05, 0x3d6b52], [14, 0.1, 0x9a6a30], [40, -0.2, 0x2f4660], [64, -0.36, 0x5a3a68], [-24, 0.5, 0x23232b]];
  zf.k_(ellipse(fx, fy + 262, 97, 17), 0x4a3828, { k: 5 });
  for (const [dx, r, hex] of griffe) katana(zf, fx + dx - Math.sin(r) * 120, fy + 255 + Math.cos(r) * 120, 330, Math.PI / 2 + r, hex, { griff: 0x3a3440, tsuba: 0x8a8070 });
  zf.k_(chaikin([[fx - 92, fy], [fx - 112, fy + 130], [fx - 96, fy + 262], [fx + 96, fy + 262], [fx + 112, fy + 130], [fx + 92, fy]], 2), 0x9a7248, { s: 12 });
  zf.linie(ellipse(fx, fy + 262, 97, 17).slice(21, 40), 5, KF);
  for (const dx of [-56, -18, 20, 58]) zf.linie([[fx + dx * 0.86, fy + 4], [fx + dx, fy + 130], [fx + dx * 0.88, fy + 258]], 3, holzD);
  for (const [y, w] of [[fy + 50, 104], [fy + 205, 104]]) zf.re(fx - w, y, w * 2, 20, 0x6a6a72, { s: 4, k: 4 });
  sFa.plus(zf);
  const zsch = new Zeichnung({ k: 4, kf: KF }); zsch.linie([[0, 0], [0, -30]], 3, 0x6a5a4a); zsch.re(-62, -92, 124, 62, 0xf3ecd8, { s: 4 }); ziffern(zsch, '50.000', -50, -82, 24, 0x8a2f25, 4); zsch.linie([[-50, -86], [50, -86]], 2.5, 0x8a2f25);
  const fassSchild = sFa.plus(zsch); fassSchild.position.set(fx + 86, fy + 236, 0);
  // ---- Vordergrund: Pfosten links
  const sV = schicht(84, 1.2), zv = new Zeichnung({ k: 7, kf: KF }); zv.re(-140, YA, 176, YB, dunkel(holzD, 0.8), { s: 12 }); katana(zv, -26, 1050, 520, Math.PI / 2 - 0.08, 0x23232b); sV.plus(zv);

  return {
    schichten: [sF, passant.schicht, sW, sHa, sT, sFa, sV], boden: 330, breite: 1700, hoehe: 2500,
    anker: { boden_mitte: [540, 300], fass: [250, 687], fass_griff: [238, 790], tresen: [1000, 724], haendler: [985, 640], fenster: [235, 1190], tuer: [1517, 520], regal: [910, 1100] },
    zeichne(t) {
      wolken.forEach((m, i) => { m.position.x = -200 + bruch(t * (0.035 + i * 0.02) + i * 0.45) * 900; });
      moewe.setze((i) => { const u = bruch(t * 0.11 + i * 0.5); return { x: 620 - u * 800, y: 1250 + i * 90 + 30 * Math.sin(u * 9), sy: 0.3 + Math.abs(Math.sin(t * 6 + i)) }; });
      const u1 = bruch(t * 0.085), u2 = bruch(t * 0.06 + 0.55);
      passant.pendel(t, { x0: -320, x1: 800, y: 560, pause: 1.2 });
      laterne.rotation.z = 0.07 * Math.sin(t * 1.4);
      noren.forEach((m, i) => { m.rotation.z = 0.06 * Math.sin(t * 1.7 + i * 0.9) + 0.02 * Math.sin(t * 4.1 + i); });
      staub.setze((i) => { const u = bruch(t * (0.03 + 0.03 * zuf(i, 1)) + zuf(i, 2)), k = zuf(i, 3), y = 1420 - u * 1100; return { x: 110 + k * 300 + (1480 - y) * 0.36 + 16 * Math.sin(t * 0.9 + i), y, s: 0.6 + zuf(i, 5), a: 0.75 * Math.sin(u * Math.PI) * (0.6 + 0.4 * Math.sin(t * 2 + i)) }; });
      if (haendler) {
        const w = Math.sin(t * 3.1), at = 3 * Math.sin(t * 1.2);
        haendler.koerper.position.y = 640 + at; haendler.klinge.rotation.z = 0.02 * Math.sin(t * 1.2);
        haendler.arm.position.set(1075 + 70 * w, 872 + at, 0); haendler.arm.rotation.z = 0.2 - 0.25 * w; haendler.arm2.position.y = 870 + at;
      }
      pfote.rotation.z = -0.5 + 0.45 * Math.sin(t * 2.6);
      lampe.setze((i) => flacker(t, i, 926, 772, 34));
      fassSchild.rotation.z = 0.09 * Math.sin(t * 1.9);
    },
  };
}
