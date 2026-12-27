// mutter_zimmer.js – Krankenzimmer der Mutter in der Germa-Burg: großes Bett von vorn (Kopfteil und Kissen hinter der Figur,
// Bettdecke und Fußteil davor), Betthimmel, hohes Bogenfenster mit Regen und Gewitterhimmel, Vorhänge, Nachttisch mit
// brennender Öllampe, Blumenvase, Arznei, Hocker, ovaler Teppich, Bilder an der Wand (eins davon das Markenzeichen
// „ani.verse / 22“), rechts außen Tür und Kommode. Farbidee: warmes Lampenlicht (Gold/Rosé) gegen kaltes blaues Regenfenster.
// Optionen: keine.   Empfohlener Figuren-Maßstab: 0.6 (Erwachsener 960 px), boden = 330.
// Ebenen: 8 Blick aus dem Fenster · 12 Wand/Boden · 13 Markenzeichen · 44 Kopfteil, Kissen, Nachttisch, Hocker (HINTER Figuren)
//         · 72 Bettdecke + Fußteil (VOR der Figur im Bett; Figur im Bett also Ebene 50–71, Besucher vor dem Bett ab 73) · 84 Vordergrund.
// Anker: bett_sitz (Hüfte der sitzenden Figur an der Deckenkante), bett_fuss (Fußpunkt einer Figur im Maßstab 0.6, damit die Hüfte
//        an der Deckenkante liegt – Beine verdeckt die Decke), bett_kopf (Kopf auf dem Kissen beim Liegen), steh (Stehplatz links
//        neben dem Bett vor dem Fenster), steh_rechts (rechts vor dem Nachttisch), vor_bett (vor dem Fußteil, Ebene ≥ 73),
//        hocker (Sitzfläche), lampe, vase, fenster, rahmen (Markenzeichen), tuer
// Bewegt: Regen fällt, Wolken ziehen, Tropfen laufen an der Scheibe, Vorhänge wehen sacht, Lampenflamme flackert,
//         Lichthof pulsiert, Blumen nicken, Staub schwebt im Lampenlicht.
import { Zeichnung, Schwarm, schicht, wolke, flammenForm, flacker, ellipse, chaikin, rechteck, kapsel, zuf, dunkel, hell, mixHex, bruch, klemme, XA, XB, YA, YB } from './bau_ort2.js';
import { rahmen } from '../motor/markenzeichen2d.js';

export function baue(b, opt = {}) {
  const kf = 0x24182a, WAND = 0xa87690, WANDS = 0x966480, PANEEL = 0xead2bc, HOLZ = 0x6e4036, HOLZD = 0x4a2a28, GOLD = 0xdcae4e, CREME = 0xf6eedd, ROT = 0xb4465c, ROTD = 0x8a2c48;
  const FX = 30, FW = 290, FY = 900, FS = 1600, FT = 1790, FM = FX + FW / 2;
  // ---- Blick aus dem Fenster: Gewitterhimmel, Meer, ferner Turm, Regen
  const sA = schicht(8, 0.9), za = new Zeichnung({ k: 3, kf: 0x1c2444 });
  za.fre(-300, 600, 1000, 1500, 0x7f9cc4, { hex2: 0x2a3a68, v0: 1000, v1: 1900 });
  za.fre(-300, 600, 1000, 420, 0x3a5488, { hex2: 0x4f6ea0, v0: 700, v1: 1020 });
  for (let i = 0; i < 9; i++) za.fre(-200 + zuf(i, 4) * 700, 700 + zuf(i, 5) * 290, 40 + zuf(i, 6) * 60, 4, 0x9ab8dc);
  za.k_([[330, 1010], [330, 1180], [318, 1180], [318, 1216], [340, 1216], [340, 1200], [356, 1200], [356, 1216], [378, 1216], [378, 1200], [394, 1200], [394, 1216], [416, 1216], [416, 1180], [404, 1180], [404, 1010]], 0x2c3a62, { k: 3 });
  za.fre(354, 1110, 22, 34, 0xffd978);
  sA.plus(za);
  const wolken = [[60, 1500, 420, 150, 0x4a5e8c, 14], [330, 1340, 340, 110, 0x5a709e, 22], [120, 1700, 460, 150, 0x3c4e7c, 10]].map(([x, y, w, h, hex, v], i) => { const q = new Zeichnung({ k: 3, kf: 0x1c2444 }); wolke(q, 0, 0, w, h, hex, 3 + i, { sf: dunkel(hex, 0.8) }); const m = sA.plus(q); return { m, x, y, v }; });
  const regen = new Schwarm(new Zeichnung({ k: 0 }).f([[-1.6, 0], [1.6, 0], [1.6, 54], [-1.6, 54]], 0xd4e4f8, { a: 0.75 }), 60); sA.plus(regen);

  // ---- Wand mit Fensteröffnung
  const sW = schicht(12, 1), z = new Zeichnung({ k: 5, kf });
  const bog = []; for (let a = Math.PI; a >= -0.001; a -= Math.PI / 18) bog.push([FM + Math.cos(a) * FW / 2, FS + Math.max(0, Math.sin(a)) ** 0.8 * (FT - FS)]);
  const wv = { hex2: mixHex(WAND, 0x4a2c50, 0.45), v0: 1500, v1: 2700 };
  z.fre(XA, 560, FX - XA, YB, WAND, wv); z.fre(FX + FW, 560, XB, YB, WAND, wv); z.fre(FX, 560, FW, FY - 560, WAND, wv); z.f([...bog, [FX + FW, YB], [FX, YB]], WAND, wv);
  for (let x = XA + 30, i = 0; x < XB; x += 92, i++) {                                              // Tapetenstreifen und Goldrauten
    if (x > FX - 40 && x < FX + FW + 34) { z.fre(x, FT + 40, 7, YB, WANDS); continue; }
    z.fre(x, 884, 7, YB, WANDS);
    for (let y = 960 + (i % 2) * 80; y < 2500; y += 160) z.f([[x + 46, y - 11], [x + 54, y], [x + 46, y + 11], [x + 38, y]], mixHex(GOLD, WAND, 0.35));
  }
  // Glas: leichter Blauton, Spiegelstreifen
  z.f([[FX, FY], ...bog, [FX + FW, FY]], 0xa8c4ee, { a: 0.14 });
  for (const [x, w] of [[FX + 40, 26], [FX + 90, 12], [FX + 230, 20]]) z.f([[x, FY + 60], [x + w, FY + 60], [x + w + 130, FY + 520], [x + 130, FY + 520]], 0xffffff, { a: 0.1 });
  sW.plus(z);
  const tropfF = new Zeichnung({ k: 0 }); tropfF.f([[-2, 4], [2, 4], [1, 46], [-1, 46]], 0xe6f0ff, { a: 0.35 }); tropfF.f(ellipse(0, 0, 5.5, 8, 0, 12), 0xeaf2ff, { a: 0.9 }); tropfF.f(ellipse(-1.5, 2, 1.8, 2.6, 0, 8), 0xffffff);
  const tropfen = new Schwarm(tropfF, 18); sW.plus(tropfen);

  const w = new Zeichnung({ k: 5, kf });
  // Fensterrahmen, Sprossen, Fensterbank, Griff
  const RAHM = 0xf2e6d2;
  w.linie([[FX, FY], ...bog, [FX + FW, FY]], 40, kf); w.linie([[FX, FY], ...bog, [FX + FW, FY]], 30, RAHM); w.linie([[FX + 9, FY], ...bog.map(([x, y]) => [FM + (x - FM) * 0.955, y - (y - FS > 0 ? (y - FS) * 0.05 : 0)]), [FX + FW - 9, FY]], 4, dunkel(RAHM, 0.8));
  w.fre(FM - 9, FY, 18, FT - FY - 10, kf); w.fre(FM - 5, FY, 10, FT - FY - 12, RAHM);
  for (const y of [1130, 1365, FS]) { w.fre(FX + 12, y - 8, FW - 24, 16, kf); w.fre(FX + 12, y - 4, FW - 24, 8, RAHM); }
  w.re(FM - 14, 1210, 28, 70, GOLD, { k: 3 }); w.re(FM - 6, 1180, 12, 40, GOLD, { k: 3 });
  w.re(FX - 46, FY - 34, FW + 92, 36, RAHM, { s: 6 }); w.re(FX - 30, FY - 56, FW + 60, 22, dunkel(RAHM, 0.86), { k: 4 });
  // Paneel unten, Leisten
  w.fre(XA, 560, XB - XA, 300, PANEEL, { hex2: dunkel(PANEEL, 0.9), v0: 860, v1: 560 });
  for (let x = XA + 40; x < XB; x += 250) { w.re(x, 630, 210, 190, dunkel(PANEEL, 0.93), { k: 3, kf: 0xb89a84 }); w.f(rechteck(x + 14, 644, 182, 162), PANEEL); w.linie([[x + 14, 644], [x + 196, 644], [x + 196, 806]], 3, 0xc8ac94); }
  w.re(XA, 856, XB - XA, 30, 0xb98850, { k: 4, s: 5, ohneS: true }); w.fre(XA, 872, XB - XA, 5, GOLD);
  w.re(XA, 560, XB - XA, 44, HOLZ, { k: 4 }); w.fre(XA, 596, XB - XA, 4, GOLD);
  // Boden: Dielen in Perspektive
  const VX = 540, VY = 1100, reihen = [560, 518, 464, 396, 310, 200, 60, -120, -400];
  const px = (x0, y) => VX + (x0 - VX) * (VY - y) / (VY - 560);
  w.fre(XA, YA, XB - XA, 560 - YA, 0xa9714e, { hex2: 0x8a5438, v0: 560, v1: -200 });
  for (let r = 0; r < reihen.length - 1; r++) for (let c = -14; c < 22; c++) { if ((r * 3 + c) % 4) continue; const a = c * 150 + (r % 2) * 75, y0 = reihen[r], y1 = reihen[r + 1]; w.f([[px(a, y0), y0], [px(a + 300, y0), y0], [px(a + 300, y1), y1], [px(a, y1), y1]], 0x9a6444, { a: 0.6 }); }
  for (const y of reihen) w.fre(XA, y - 1.5, XB - XA, 3, 0x6a3c2a);
  for (let r = 0; r < reihen.length - 1; r++) for (let c = -14; c < 22; c++) { const a = c * 300 + (r % 2) * 150 + zuf(r * 31 + c, 2) * 60, y0 = reihen[r], y1 = reihen[r + 1]; w.f([[px(a, y0) - 1.5, y0], [px(a, y0) + 1.5, y0], [px(a, y1) + 1.5, y1], [px(a, y1) - 1.5, y1]], 0x6a3c2a); }
  // ovaler Teppich
  w.kreis(600, 300, 700, 170, ROTD, { n: 60, k: 5 }); w.f(ellipse(600, 300, 664, 152, 0, 60), GOLD); w.f(ellipse(600, 300, 640, 142, 0, 60), 0xa83a56);
  w.f(ellipse(600, 300, 520, 112, 0, 60), 0xf0d8c0); w.f(ellipse(600, 300, 500, 104, 0, 60), 0xc05a70);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; w.f(ellipse(600 + Math.cos(a) * 580, 300 + Math.sin(a) * 127, 16, 7, 0, 10), 0xf0d8c0); }
  w.f([[40, 560], [330, 560], [560, 60], [120, 60]], 0xa8c8ff, { a: 0.24, a2: 0.05, v0: 560, v1: 60 });              // kaltes Fensterlicht über Boden und Teppich
  // Betthimmel: Krone an der Wand, Stoffbahnen links und rechts hinter dem Kopfteil
  const BX = 640, BS = 0.885, BT = 575 - BX * BS, BM = 575;                 // Bett ist um BM gebaut: alles mit BX wird über bei(BT, 0, { sx: BS }) gesetzt
  w.bei(BT, 0, { sx: BS }, () => {
  for (const sx of [-1, 1]) {
    const p = (dx, y) => [BX + sx * dx, y];
    w.k_(chaikin([p(30, 1716), p(190, 1560), p(320, 1300), p(352, 700), p(296, 690), p(270, 1280), p(150, 1500), p(0, 1640)], 2), 0xf0dcc6, { s: 9, ohneS: true });
    w.f(chaikin([p(120, 1560), p(270, 1280), p(296, 690), p(312, 700), p(292, 1290), p(170, 1540)], 1), 0xd9a8b0);
    w.linie([p(250, 1380), p(322, 1100), p(330, 760)], 4, 0xc9b4a2);
  }
  w.k_(chaikin([[BX - 120, 1690], [BX + 120, 1690], [BX + 136, 1740], [BX + 96, 1800], [BX + 50, 1760], [BX, 1830], [BX - 50, 1760], [BX - 96, 1800], [BX - 136, 1740]], 1), GOLD, { s: 6, ohneS: true });
  w.re(BX - 130, 1674, 260, 26, dunkel(GOLD, 0.85), { k: 4 }); for (const dx of [-80, 0, 80]) w.kreis(BX + dx, 1732, 11, 11, 0xc04a66, { k: 3, n: 12 });
  });
  // Bilder: Landschaft (links außen), ovales Blumenbild über dem Nachttisch, Wandleuchter
  const bild = (x, y, bw, bh) => { w.f(rechteck(x - bw / 2 + 10, y - bh / 2 - 10, bw, bh), 0x3a2038, { a: 0.25 }); w.re(x - bw / 2, y - bh / 2, bw, bh, GOLD, { s: 7, ohneS: true }); w.re(x - bw / 2 + 18, y - bh / 2 + 18, bw - 36, bh - 36, 0xbfe0ee, { k: 3 }); };
  bild(-250, 1340, 380, 290);
  w.f([[-422, 1213], [-422, 1300], [-360, 1360], [-300, 1300], [-230, 1340], [-160, 1290], [-78, 1330], [-78, 1213]], 0x7fa878); w.fre(-422, 1213, 344, 50, 0x5f9ac0); w.kreis(-150, 1420, 24, 24, 0xfff0c0, { k: 0, n: 16 });
  bild(1640, 1380, 300, 360); w.kreis(1640, 1400, 70, 84, 0xe8c4a8, { k: 3, n: 24 }); w.k_(chaikin([[1560, 1220], [1720, 1220], [1700, 1320], [1580, 1320]], 1), ROT, { k: 3 });
  const OX = 965, OY = 1200;
  w.f(ellipse(OX + 8, OY - 10, 84, 104, 0, 30), 0x3a2038, { a: 0.25 }); w.kreis(OX, OY, 84, 104, GOLD, { n: 34, s: 6, ohneS: true }); w.kreis(OX, OY, 64, 84, 0xdfeef0, { n: 30, k: 3 });
  w.k_(chaikin([[OX - 22, OY - 70], [OX + 22, OY - 70], [OX + 28, OY - 30], [OX - 28, OY - 30]], 1), 0x5a9aa2, { k: 2.5 });
  for (const [dx, dy, hex] of [[-24, 8, 0xe86a8a], [20, 14, 0xf4f0e6], [0, 40, 0xf2c84a], [-8, -8, 0xf4f0e6], [26, -12, 0xe86a8a]]) { w.linie([[OX, OY - 30], [OX + dx, OY + dy]], 3, 0x4f8a4a); w.kreis(OX + dx, OY + dy, 13, 13, hex, { k: 2.5, n: 12 }); }
  // Tür und Kommode rechts außen
  const TX = 1290;
  w.re(TX - 30, 560, 360, 1240, HOLZD, { s: 8, ohneS: true }); w.re(TX, 560, 300, 1200, HOLZ, { k: 4 });
  for (const [y, h] of [[640, 440], [1130, 560]]) { w.re(TX + 36, y, 228, h, dunkel(HOLZ, 0.82), { k: 3 }); w.linie([[TX + 50, y + 14], [TX + 250, y + 14], [TX + 250, y + h - 14]], 3, hell(HOLZ, 0.2)); }
  w.kreis(TX + 262, 1090, 16, 16, GOLD, { k: 3.5, n: 14 }); w.re(TX + 240, 1050, 44, 84, dunkel(GOLD, 0.8), { k: 3 }); w.kreis(TX + 262, 1096, 13, 13, GOLD, { k: 3, n: 14 }); w.fre(TX + 259, 1060, 6, 16, kf);
  for (const y of [760, 1500]) w.re(TX - 8, y, 20, 70, GOLD, { k: 3 });
  const KX = 1790;
  w.re(KX - 150, 540, 300, 330, HOLZ, { s: 9 }); w.re(KX - 162, 866, 324, 24, HOLZD, { k: 4 }); for (const y of [570, 670, 770]) { w.re(KX - 130, y, 260, 84, dunkel(HOLZ, 0.86), { k: 3 }); for (const dx of [-60, 60]) w.kreis(KX + dx, y + 42, 9, 9, GOLD, { k: 3, n: 10 }); }
  w.kreis(KX, 1130, 110, 150, GOLD, { n: 34, s: 6, ohneS: true }); w.kreis(KX, 1130, 90, 130, 0xbcd4e6, { n: 30, k: 3 }); w.f([[KX - 50, 1050], [KX - 30, 1050], [KX + 30, 1220], [KX + 10, 1220]], 0xffffff, { a: 0.4 });
  // Vorhangstange mit Schabracke
  w.linie([[-120, 1880], [420, 1880]], 22, kf); w.linie([[-120, 1880], [420, 1880]], 12, GOLD); for (const x of [-128, 428]) w.kreis(x, 1880, 20, 20, GOLD, { k: 4, n: 16 });
  sW.plus(w);
  // Vorhänge (wehen sacht) – Ursprung an der Stange
  const vorhang = [[-14, 1], [364, -1]].map(([x, sx]) => {
    const q = new Zeichnung({ k: 5, kf }), p = (dx, y) => [sx * dx, y];
    q.k_(chaikin([p(-100, 0), p(70, 0), p(74, -360), p(20, -700), p(-18, -760), p(30, -830), p(64, -1250), p(-110, -1270), p(-104, -700)], 2), ROTD, { s: 9, ohneS: true });
    for (const [a, c] of [[-70, -86], [-30, -60], [14, -24], [48, 8]]) q.linie([p(a, -10), p(a * 0.5 - 20, -700), p(c, -1250)], 5, mixHex(ROTD, 0x2a1030, 0.4));
    for (const a of [-50, -8, 32]) q.linie([p(a, -14), p(a * 0.5 - 26, -690)], 4, 0xb04466);
    q.re(-112, -1282, 180, 16, GOLD, { k: 3 });
    q.k_(chaikin([p(-34, -748), p(42, -730), p(40, -776), p(-36, -794)], 1), GOLD, { k: 3.5 }); q.linie([p(34, -770), p(52, -850)], 7, GOLD); q.k_([p(42, -850), p(62, -850), p(68, -900), p(36, -900)], GOLD, { k: 3 });
    const m = sW.plus(q); m.position.set(x, 1876, 0); return m;
  });
  const wz = new Zeichnung({ k: 5, kf });
  { const p = [[-110, 1916]]; for (let i = 0; i <= 5; i++) { const x = -110 + i * 86; p.push([x, 1800], [x + 43, 1756]); } p.push([406, 1800], [408, 1916]); wz.k_(p, ROT, { s: 7, ohneS: true }); for (let i = 0; i <= 5; i++) wz.kreis(-110 + i * 86 + 43, 1750, 9, 9, GOLD, { k: 3, n: 10 }); wz.fre(-110, 1898, 518, 8, GOLD); }
  sW.plus(wz);

  // ---- Markenzeichen als gerahmtes Bild (eigene Schicht direkt über der Wand)
  const sR = schicht(13, 1), RA = [965, 1510];
  sR.gruppe.add(rahmen(b, { x: RA[0], y: RA[1], breite: 200, ordnung: 0 }));

  // ---- Kopfteil, Laken, Kissen, Nachttisch, Hocker (hinter den Figuren)
  const sB = schicht(44, 1), zb = new Zeichnung({ k: 5.5, kf });
  const HB = 300;
  zb.bei(BT, 0, { sx: BS }, () => {
  for (const sx of [-1, 1]) { zb.re(BX + sx * HB - 26, 520, 52, 800, HOLZD, { s: 6, ohneS: true }); zb.kreis(BX + sx * HB, 1350, 34, 34, GOLD, { n: 18, k: 4 }); zb.re(BX + sx * HB - 32, 1296, 64, 22, GOLD, { k: 3.5 }); }
  zb.k_(chaikin([[BX - HB + 20, 540], [BX + HB - 20, 540], [BX + HB - 20, 1220], [BX + 200, 1250], [BX + 110, 1330], [BX, 1372], [BX - 110, 1330], [BX - 200, 1250], [BX - HB + 20, 1220]], 1), HOLZ, { s: 10 });
  zb.k_(chaikin([[BX - HB + 62, 600], [BX + HB - 62, 600], [BX + HB - 62, 1190], [BX + 170, 1214], [BX + 90, 1280], [BX, 1310], [BX - 90, 1280], [BX - 170, 1214], [BX - HB + 62, 1190]], 1), 0xdc9cac, { k: 3.5, s: 7, ohneS: true });
  for (let r = 0; r < 6; r++) for (let c = -2; c <= 2; c++) { const x = BX + c * 92 + (r % 2) * 46 - 23, y = 800 + r * 76; if (y < 1200 - Math.abs(x - BX) * 0.15) { zb.kreis(x, y, 7, 7, ROTD, { k: 0, n: 10 }); zb.linie([[x - 40, y + 34], [x, y], [x + 40, y + 34]], 2.5, 0xc4808e); } }
  zb.k_(chaikin([[BX - 56, 1336], [BX, 1410], [BX + 56, 1336], [BX, 1352]], 1), GOLD, { k: 3.5 }); zb.kreis(BX, 1352, 13, 13, 0xc04a66, { k: 3, n: 12 });
  zb.re(BX - HB + 30, 560, 2 * HB - 60, 150, CREME, { k: 4 });                                                         // Matratze/Laken am Kopfende
  zb.fre(BX - HB + 32, 690, 2 * HB - 64, 18, dunkel(CREME, 0.88));
  const kissen = (x, y, kw, kh, hex, r = 0) => zb.bei(x, y, { r }, (q) => { q.k_(chaikin([[-kw / 2, -kh / 2 + 8], [0, -kh / 2], [kw / 2, -kh / 2 + 8], [kw / 2 + 8, 0], [kw / 2, kh / 2 - 8], [0, kh / 2], [-kw / 2, kh / 2 - 8], [-kw / 2 - 8, 0]], 2), hex, { s: 9, sf: dunkel(hex, 0.82), ohneS: true }); q.linie([[-kw * 0.36, kh * 0.3], [-kw * 0.2, 0], [-kw * 0.3, -kh * 0.3]], 3, dunkel(hex, 0.8)); q.linie([[kw * 0.34, kh * 0.32], [kw * 0.24, 0.04 * kh]], 3, dunkel(hex, 0.8)); });
  kissen(BX - 132, 850, 280, 250, 0xfbf7ee, 0.06); kissen(BX + 132, 850, 280, 250, 0xfbf7ee, -0.06); kissen(BX, 800, 250, 190, 0xf2c8cf, 0);
  });
  // Nachttisch
  const NX = 962, NT = 712;
  zb.f(ellipse(NX, 522, 110, 14, 0, 20), 0x3a2038, { a: 0.3 });
  for (const dx of [-78, 62]) zb.k_([[NX + dx, 520], [NX + dx + 16, 520], [NX + dx + 20, 600], [NX + dx - 4, 600]], HOLZD, { k: 4 });
  zb.re(NX - 86, 588, 172, 104, HOLZ, { s: 8 }); zb.re(NX - 70, 604, 140, 70, dunkel(HOLZ, 0.84), { k: 3 }); zb.kreis(NX, 640, 10, 10, GOLD, { k: 3, n: 12 }); zb.linie([[NX - 58, 664], [NX + 58, 664]], 3, hell(HOLZ, 0.2));
  zb.re(NX - 100, 690, 200, 22, HOLZD, { k: 4 }); zb.fre(NX - 98, 706, 196, 4, GOLD);
  zb.k_([[NX - 92, NT], [NX + 92, NT], [NX + 80, NT - 2], [NX + 86, NT - 40], [NX + 70, NT - 22], [NX + 56, NT - 44], [NX + 40, NT - 22], [NX - 60, NT - 22], [NX - 74, NT - 44], [NX - 88, NT - 22]], 0xf6eedd, { k: 3 });   // Spitzendeckchen
  // Arzneiflasche mit Löffel, Wasserglas
  zb.re(NX - 12, NT, 30, 52, 0x8a5a3a, { k: 3 }); zb.re(NX - 4, NT + 52, 14, 14, 0x6a3e2a, { k: 3 }); zb.re(NX - 8, NT + 64, 22, 10, 0xd8c8a8, { k: 3 }); zb.re(NX - 8, NT + 12, 22, 24, CREME, { k: 2 });
  zb.linie([[NX + 26, NT + 4], [NX + 44, NT + 8]], 7, kf); zb.linie([[NX + 26, NT + 4], [NX + 44, NT + 8]], 3, 0xcfd6de);
  // Blumenvase (Blumen nicken als eigenes Teil)
  const VAX = NX + 58;
  zb.k_(chaikin([[VAX - 16, NT], [VAX + 16, NT], [VAX + 30, NT + 44], [VAX + 14, NT + 92], [VAX + 20, NT + 112], [VAX - 20, NT + 112], [VAX - 14, NT + 92], [VAX - 30, NT + 44]], 2), 0x5aa4ac, { s: 5, ohneS: true }); zb.linie([[VAX - 24, NT + 50], [VAX + 24, NT + 50]], 5, 0xf2eee0); zb.linie([[VAX - 18, NT + 108], [VAX + 18, NT + 108]], 4, GOLD);
  // Öllampe: Fuß, Ölbehälter, Brenner (Glaszylinder + Flamme kommen als eigene Teile darüber)
  const LX = NX - 56, LF = NT + 108;
  zb.kreis(LX, NT + 6, 36, 8, dunkel(GOLD, 0.8), { k: 3.5, n: 18 }); zb.re(LX - 7, NT + 8, 14, 36, GOLD, { k: 3.5 }); zb.kreis(LX, NT + 66, 34, 26, GOLD, { n: 20, s: 5, ohneS: true }); zb.f(ellipse(LX - 12, NT + 74, 8, 12, 0.4, 10), 0xfff0c0);
  zb.re(LX - 16, NT + 90, 32, 16, dunkel(GOLD, 0.75), { k: 3.5 }); zb.kreis(LX + 30, NT + 96, 8, 8, GOLD, { k: 3, n: 10 });
  // Hocker links neben dem Bett
  const HX = 150;
  zb.f(ellipse(HX, 362, 96, 13, 0, 20), 0x3a2038, { a: 0.3 });
  for (const dx of [-62, 62]) zb.k_([[HX + dx - 9, 362], [HX + dx + 9, 362], [HX + dx * 0.86 + 11, 510], [HX + dx * 0.86 - 11, 510]], HOLZD, { k: 4 });
  zb.linie([[HX - 56, 420], [HX + 56, 420]], 12, kf); zb.linie([[HX - 56, 420], [HX + 56, 420]], 6, HOLZ);
  zb.re(HX - 84, 500, 168, 22, HOLZ, { k: 4 }); zb.k_(chaikin([[HX - 80, 520], [HX + 80, 520], [HX + 74, 556], [HX, 566], [HX - 74, 556]], 2), ROT, { s: 6, ohneS: true }); for (const dx of [-40, 0, 40]) zb.kreis(HX + dx, 540, 5, 5, GOLD, { k: 0, n: 8 });
  sB.plus(zb);
  // Lichthof, Flamme, Glaszylinder, Blumen, Staub
  const hz = new Zeichnung({ k: 0 }); hz.kreis(0, 0, 340, 340, 0xffb860, { k: 0, a: 0.2, n: 40 }); hz.kreis(0, 0, 215, 215, 0xffd080, { k: 0, a: 0.22, n: 36 }); hz.kreis(0, 0, 105, 105, 0xffe6a8, { k: 0, a: 0.26, n: 28 });
  const hof = sW.plus(hz);                                                  // Lichthof liegt an der Wand (hinter Bett und Nachttisch)
  const hz2 = new Zeichnung({ k: 0 }); hz2.kreis(0, 0, 64, 64, 0xffe6a8, { k: 0, a: 0.22, n: 24 }); const hof2 = sB.plus(hz2); hof2.position.set(962 - 56, 712 + 150, 0); hof.position.set(LX, LF + 40, 0);
  const flamme = new Schwarm(flammenForm(), 1); sB.plus(flamme);
  const zg = new Zeichnung({ k: 3.5, kf });
  zg.f(chaikin([[LX - 15, LF], [LX + 15, LF], [LX + 30, LF + 40], [LX + 16, LF + 96], [LX + 13, LF + 150], [LX - 13, LF + 150], [LX - 16, LF + 96], [LX - 30, LF + 40]], 2), 0xfff4d8, { a: 0.22 });
  zg.linie([...chaikin([[LX - 15, LF], [LX + 15, LF], [LX + 30, LF + 40], [LX + 16, LF + 96], [LX + 13, LF + 150], [LX - 13, LF + 150], [LX - 16, LF + 96], [LX - 30, LF + 40]], 2), [LX - 15, LF]], 3.5, kf); zg.linie([[LX - 17, LF + 30], [LX - 9, LF + 80]], 4, 0xffffff, { a: 0.7 });
  sB.plus(zg);
  const zbl = new Zeichnung({ k: 3, kf });
  for (const [dx, h, hex, n] of [[-46, 170, 0xf08aa4, 6], [4, 215, 0xfbf7ee, 6], [50, 160, 0xf2c84a, 5], [-16, 120, 0xe86a8a, 5], [30, 110, 0xfbf7ee, 5]]) {
    zbl.linie([[0, 0], [dx * 0.4, h * 0.5], [dx, h]], 9, kf); zbl.linie([[0, 0], [dx * 0.4, h * 0.5], [dx, h]], 4, 0x4f8a4a);
    zbl.k_(chaikin([[dx * 0.4, h * 0.5], [dx * 0.4 + 26, h * 0.5 + 14], [dx * 0.4 + 44, h * 0.5 + 4], [dx * 0.4 + 22, h * 0.5 - 6]], 1), 0x5f9a55, { k: 2.5 });
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + dx; zbl.kreis(dx + Math.cos(a) * 15, h + Math.sin(a) * 15, 12, 12, hex, { k: 2.5, n: 10 }); }
    zbl.kreis(dx, h, 9, 9, hex === 0xf2c84a ? 0xb8662a : 0xf2c84a, { k: 2, n: 10 });
  }
  const blumen = sB.plus(zbl); blumen.position.set(VAX, NT + 108, 0);
  const staub = new Schwarm(new Zeichnung({ k: 0 }).kreis(0, 0, 3.2, 3.2, 0xffe8b8, { k: 0, n: 8 }), 14); sB.plus(staub);

  // ---- Bettdecke und Fußteil (VOR der Figur im Bett)
  const sD = schicht(72, 1), zd = new Zeichnung({ k: 5.5, kf }), DK = 696;
  zd.bei(BT, 0, { sx: BS }, () => {
  zd.f(ellipse(BX, 232, 360, 26, 0, 30), 0x3a2038, { a: 0.35 });
  zd.k_(chaikin([[BX - 258, DK - 4], [BX - 120, DK + 8], [BX, DK - 2], [BX + 130, DK + 10], [BX + 258, DK - 2], [BX + 292, 490], [BX - 292, 490]], 1), ROT, { s: 10, ohneS: true });
  for (let i = -3; i <= 3; i++) { zd.linie([[BX + i * 80 - 26, DK - 46], [BX + i * 92 + 34, 496]], 3, mixHex(ROT, GOLD, 0.6)); zd.linie([[BX + i * 80 + 26, DK - 46], [BX + i * 92 - 34, 496]], 3, mixHex(ROT, GOLD, 0.6)); }
  zd.f(chaikin([[BX + 40, DK - 50], [BX + 120, DK - 40], [BX + 170, 510], [BX + 60, 510]], 1), 0xc65a70); zd.f(chaikin([[BX - 150, DK - 50], [BX - 70, DK - 44], [BX - 60, 510], [BX - 180, 510]], 1), 0xc65a70);   // Beine zeichnen sich ab
  zd.k_(chaikin([[BX - 262, DK], [BX - 120, DK + 12], [BX, DK + 2], [BX + 130, DK + 14], [BX + 262, DK + 2], [BX + 268, DK - 44], [BX + 130, DK - 34], [BX, DK - 46], [BX - 120, DK - 36], [BX - 268, DK - 46]], 1), CREME, { k: 4, s: 5, ohneS: true });   // umgeschlagenes Laken
  // Fußteil mit Pfosten, Polsterfeld, Bettschürze bis zum Boden
  zd.re(BX - 296, 226, 592, 60, ROTD, { k: 4 }); for (let x = BX - 280; x < BX + 290; x += 46) zd.linie([[x, 230], [x + 6, 284]], 4, mixHex(ROTD, 0x2a1030, 0.4)); zd.fre(BX - 296, 228, 592, 6, GOLD);
  zd.k_(chaikin([[BX - 300, 280], [BX + 300, 280], [BX + 300, 500], [BX + 160, 530], [BX, 572], [BX - 160, 530], [BX - 300, 500]], 1), HOLZ, { s: 10 });
  zd.k_(chaikin([[BX - 250, 330], [BX + 250, 330], [BX + 250, 468], [BX + 140, 490], [BX, 522], [BX - 140, 490], [BX - 250, 468]], 1), 0xdc9cac, { k: 3.5, s: 7, ohneS: true });
  for (let r = 0; r < 2; r++) for (let c = -2; c <= 2; c++) { const x = BX + c * 96 + (r % 2) * 48 - 24, y = 372 + r * 62; zd.kreis(x, y, 7, 7, ROTD, { k: 0, n: 10 }); zd.linie([[x - 40, y + 30], [x, y], [x + 40, y + 30]], 2.5, 0xc4808e); }
  zd.fre(BX - 286, 292, 572, 6, GOLD);
  for (const sx of [-1, 1]) { zd.re(BX + sx * 308 - 28, 216, 56, 366, HOLZD, { s: 6, ohneS: true }); zd.re(BX + sx * 308 - 34, 560, 68, 22, GOLD, { k: 3.5 }); zd.kreis(BX + sx * 308, 612, 34, 34, GOLD, { n: 18, k: 4 }); zd.f(ellipse(BX + sx * 308 - 10, 622, 9, 12, 0.4, 10), 0xfff0c0); zd.re(BX + sx * 308 - 34, 210, 68, 26, HOLZD, { k: 4 }); }
  });
  sD.plus(zd);

  // ---- Vordergrund: Farnwedel im Topf unten rechts, dunkler Vorhangrand links außen
  const sV = schicht(84, 1.15), zv = new Zeichnung({ k: 6, kf });
  zv.k_(chaikin([[-520, YB], [-250, YB], [-230, 1300], [-300, 500], [-250, YA], [-520, YA]], 2), 0x5a1c36, { s: 12, ohneS: true }); for (const x of [-430, -350]) zv.linie([[x, 2800], [x - 10, 1200], [x + 14, -300]], 6, 0x3a1026);
  const PX = 1120;
  for (let i = 0; i < 9; i++) { const a = -1.25 + i * 0.31, l = 300 + 80 * zuf(i, 3), ex = PX + Math.sin(a) * l, ey = 60 + Math.cos(a) * l * 0.9; zv.k_(chaikin([[PX, 60], [PX + Math.sin(a - 0.22) * l * 0.55, 60 + Math.cos(a - 0.22) * l * 0.5], [ex, ey], [PX + Math.sin(a + 0.22) * l * 0.55, 60 + Math.cos(a + 0.22) * l * 0.5]], 2), i % 2 ? 0x2f6a52 : 0x3f8262, { k: 4 }); zv.linie([[PX, 60], [ex, ey]], 3, 0x1f4a3a); }
  zv.k_(chaikin([[PX - 120, 70], [PX + 120, 70], [PX + 90, -260], [PX - 90, -260]], 1), 0x9a4a3a, { s: 10 }); zv.re(PX - 134, 50, 268, 40, 0xb05a44, { k: 5 });
  sV.plus(zv);

  return {
    schichten: [sA, sW, sR, sB, sD, sV], boden: 330, breite: 1900, hoehe: 2600,
    anker: { bett_sitz: [BM, DK], bett_fuss: [BM, 250], bett_kopf: [BM, 860], steh: [150, 330], steh_rechts: [985, 330], vor_bett: [BM, 200], hocker: [HX, 562], lampe: [LX, LF + 40], vase: [VAX, NT + 108], nachttisch: [NX, NT], fenster: [FM, 1300], rahmen: RA, tuer: [TX + 150, 560] },
    zeichne(t) {
      regen.setze((i) => { const u = bruch(t * (1.5 + 0.5 * zuf(i, 1)) + zuf(i, 2)), x = -80 + zuf(i, 3) * 620, y = 1880 - u * 1050; return { x: x - (1880 - y) * 0.16, y, r: -0.16, sy: 0.7 + 0.6 * zuf(i, 4) }; });
      for (const c of wolken) c.m.position.set(-420 + ((c.x + 420 + t * c.v) % 1100), c.y, 0);
      tropfen.setze((i) => {
        const u = bruch(t * (0.035 + 0.05 * zuf(i, 1)) + zuf(i, 2)), v = klemme(u + 0.035 * Math.sin(u * 46 + i * 3)), y0 = FS + 40;
        return { x: FX + 24 + zuf(i, 3) * (FW - 48) + 5 * Math.sin(u * 17 + i), y: y0 - v * (y0 - FY - 14), s: (0.7 + 0.6 * zuf(i, 5)) * Math.min(1, u * 14, (1 - u) * 14) };
      });
      vorhang.forEach((m, i) => { m.rotation.z = 0.014 * Math.sin(t * 0.9 + i * 1.7) + 0.005 * Math.sin(t * 2.3 + i); m.scale.x = 1 + 0.035 * Math.sin(t * 1.25 + i * 2.1); });
      const fl = 1 + 0.07 * Math.sin(t * 8.3) * Math.sin(t * 3.1) + 0.04 * Math.sin(t * 19);
      hof.scale.set(fl, fl, 1); hof2.scale.set(fl, fl, 1); hof.material.uniforms.alpha.value = 0.9 + 0.1 * Math.sin(t * 11);
      flamme.setze((i) => flacker(t * 0.8, i + 4, LX, LF + 2, 62));
      blumen.rotation.z = 0.025 * Math.sin(t * 0.8) + 0.01 * Math.sin(t * 2.1);
      staub.setze((i) => { const u = bruch(t * (0.025 + 0.03 * zuf(i, 1)) + zuf(i, 2)); return { x: LX - 240 + 480 * zuf(i, 3) + 16 * Math.sin(t * 0.7 + i), y: LF - 120 + u * 420, s: (0.6 + zuf(i, 5)) * Math.sin(u * Math.PI) }; });
    },
  };
}
