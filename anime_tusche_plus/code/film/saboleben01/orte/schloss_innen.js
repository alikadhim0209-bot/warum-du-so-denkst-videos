// schloss_innen.js – hoher Saal im Schloss: langer Tisch, Kerzenleuchter, hohes Fenster mit Nebelblick, Kamin, Bilderrahmen
// (Markenzeichen), Steinboden mit Läufer.
// Ebenen: Stühle 46 (hinter Figuren), Tisch 70 (vor sitzenden Figuren, Ebene 50–69), kniende Figur davor ab Ebene 71.
// Bewegt: Nebel + Krähen vor dem Fenster, Kaminfeuer + Funken + Glutschein, alle Kerzen flackern mit Lichthof,
// Wandbehänge wehen, Kronleuchter pendelt, Staub im Fensterlicht.
import { Zeichnung, Schwarm, schicht, himmel, nebelBand, flammenForm, flacker, fugen, ellipse, chaikin, rechteck, kapsel, zuf, dunkel, hell, mixHex, bruch, klemme, XA, XB, YA, YB } from './bau_ort2.js';

export function baue(b, opt = {}) {
  const kf = 0x1f1a26, wand = 0x8f889c, wandD = 0x6e687e, holz = 0x6a4838, holzD = 0x4a3028, gold = 0xc9a24a;
  const kerzen = [];                                                  // [x, y, größe, schicht-index]
  // ---- Blick durchs Fenster
  const sF = schicht(8, 0.8), zF = new Zeichnung({ k: 3, kf: 0x5a3a48 });
  zF.fre(-100, 700, 700, 1400, 0xf0b890, { hex2: 0xa84a5a, v0: 900, v1: 1900 });
  zF.k_(chaikin([[-100, 700], [-100, 1060], [60, 1180], [200, 1100], [330, 1240], [470, 1120], [600, 1160], [600, 700]], 1), 0x7a5468, { s: 6 });
  for (const [x, h] of [[150, 260], [300, 180], [420, 300]]) { zF.re(x, 1000, 34, h, 0x5a3e54, { k: 3 }); zF.k_([[x - 8, 1000 + h], [x + 42, 1000 + h], [x + 17, 1000 + h + 60]], 0x3f2a40, { k: 3 }); }
  sF.plus(zF);
  const kr = new Zeichnung({ k: 0 }); kr.f(chaikin([[0, 4], [12, 10], [34, 12], [46, 0], [30, 2], [14, -4], [0, -6], [-14, -4], [-30, 2], [-46, 0], [-34, 12], [-12, 10]], 1), 0x2a1a26);
  const kraehen = new Schwarm(kr, 4); sF.plus(kraehen);
  const nebelF = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 1080 + i * 300, 110, 0xfbe4d0, 0.6, 3 + i, 900); return sF.plus(z); });

  // ---- Wand mit Fensteröffnung, Boden
  const sW = schicht(12, 1), z = new Zeichnung({ k: 5, kf });
  const FX = 110, FW = 300, FY = 820, FS = 1560, FT = 1900;            // Fenster: x, Breite, unten, Bogenansatz, Scheitel
  const bog = []; for (let a = Math.PI; a >= -0.001; a -= Math.PI / 16) bog.push([FX + FW / 2 + Math.cos(a) * FW / 2, FS + Math.max(0, Math.sin(a)) ** 0.8 * (FT - FS)]);
  const wv = { hex2: mixHex(wand, 0x3a3448, 0.5), v0: 1200, v1: 2600 };
  z.fre(XA, 560, FX - XA, YB, wand, wv); z.fre(FX + FW, 560, XB, YB, wand, wv); z.fre(FX, 560, FW, FY - 560, wand, wv); z.f([...bog, [FX + FW, YB], [FX, YB]], wand, wv);
  // Mauerfugen (um das Fenster herum)
  for (let r = 0, y = 560; y < 2500; y += 86, r++) {
    if (y < FY - 4 || y > FT + 10) z.fre(XA, y, XB - XA, 3.5, wandD); else { z.fre(XA, y, FX - XA - 30, 3.5, wandD); z.fre(FX + FW + 30, y, XB, 3.5, wandD); }
    for (let x = XA + (r % 2) * 95; x < XB; x += 190) if (!(x > FX - 34 && x < FX + FW + 34 && y + 86 > FY && y < FT + 10)) z.fre(x, y, 3.5, 86, wandD);
  }
  // Fenstergewände, Sprossen, Maßwerk
  z.linie([[FX, FY], ...bog, [FX + FW, FY]], 34, kf); z.linie([[FX, FY], ...bog, [FX + FW, FY]], 24, 0xa8a0b4);
  z.re(FX - 40, FY - 34, FW + 80, 34, 0xa8a0b4, { s: 6 });
  z.fre(FX + FW / 2 - 6, FY, 12, FT - FY - 20, kf); for (const y of [1060, 1310, FS]) z.fre(FX + 10, y - 5, FW - 20, 10, kf);
  z.linie([[FX + 12, FS], [FX + FW / 2, FS + 200], [FX + FW - 12, FS]], 9, kf); z.linie([...ellipse(FX + FW / 2, FS + 60, 44, 44, 0, 20), [FX + FW / 2 + 44, FS + 60]], 8, kf);
  // Boden: Steinplatten in Perspektive + roter Läufer
  const VX = 540, VY = 1000, reihen = [560, 500, 425, 330, 210, 60, -140, -420];
  const px = (x0, y) => VX + (x0 - VX) * (VY - y) / (VY - 560);
  z.fre(XA, YA, XB - XA, 560 - YA, 0x9a94a8);
  for (let r = 0; r < reihen.length - 1; r++) for (let c = -14; c < 22; c++) { if ((r + c) % 2) continue; const a = c * 150, y0 = reihen[r], y1 = reihen[r + 1]; z.f([[px(a, y0), y0], [px(a + 150, y0), y0], [px(a + 150, y1), y1], [px(a, y1), y1]], 0x807a92); }
  for (const y of reihen) z.fre(XA, y - 1.5, XB - XA, 3, 0x625c74);
  for (let c = -14; c < 22; c++) z.f([[px(c * 150, 560) - 1.5, 560], [px(c * 150, 560) + 1.5, 560], [px(c * 150, -420) + 3, -420], [px(c * 150, -420) - 3, -420]], 0x625c74);
  z.k_([[px(410, 560), 560], [px(670, 560), 560], [px(670, -420), -420], [px(410, -420), -420]], 0x8a2c38, { k: 4 });
  for (const [a, bq] of [[424, 436], [644, 656]]) z.f([[px(a, 560), 560], [px(bq, 560), 560], [px(bq, -420), -420], [px(a, -420), -420]], gold);
  z.f([[px(-60, 560), 540], [px(300, 560), 540], [px(820, 250), 250], [px(360, 250), 250]].map(([x, y]) => [x, y]), 0xffe0c0, { a: 0.16 });   // Fensterlicht am Boden
  z.re(XA, 560, XB - XA, 34, wandD, { k: 4 });                                                                                        // Sockelleiste
  // Bilderrahmen (Markenzeichen)
  const RA = [750, 1370], RG = [240, 320];
  z.f(rechteck(RA[0] - 170 + 14, RA[1] - 210 - 14, 340, 420), 0x2a2434, { a: 0.3 });
  z.re(RA[0] - 170, RA[1] - 210, 340, 420, gold, { s: 9 }); z.re(RA[0] - 144, RA[1] - 184, 288, 368, 0x8a6a2a, { k: 3.5 }); z.re(RA[0] - RG[0] / 2, RA[1] - RG[1] / 2, RG[0], RG[1], 0xe8dec8, { k: 3.5 });
  { // gemaltes Landschaftsbild (See, Berge, Abendsonne, Baum) – liegt genau in rahmen_groesse
    const x0 = RA[0] - RG[0] / 2 + 4, x1 = RA[0] + RG[0] / 2 - 4, y0 = RA[1] - RG[1] / 2 + 4, y1 = RA[1] + RG[1] / 2 - 4, bw = x1 - x0;
    z.fre(x0, y0, bw, y1 - y0, 0xf2c890, { hex2: 0x7aa6c8, v0: y0 + 150, v1: y1 });
    z.kreis(x0 + bw * 0.66, y0 + 196, 24, 24, 0xfff0c0, { k: 0, n: 20 });
    z.f([[x0, y0 + 120], [x0, y0 + 190], [x0 + 50, y0 + 236], [x0 + 96, y0 + 180], [x0 + 140, y0 + 214], [x1, y0 + 150], [x1, y0 + 120]], 0x8a7a9c);
    z.f([[x0 + 36, y0 + 222], [x0 + 50, y0 + 236], [x0 + 64, y0 + 220], [x0 + 52, y0 + 224]], 0xf4f0f4);
    z.f([[x0, y0 + 120], [x0, y0 + 150], [x0 + 70, y0 + 160], [x0 + 150, y0 + 136], [x1, y0 + 146], [x1, y0 + 120]], 0x5a7a5a);
    z.fre(x0, y0 + 60, bw, 62, 0x7ab0c8); for (const [lx, ly, lw] of [[30, 100, 60], [110, 84, 80], [60, 70, 50]]) z.fre(x0 + lx, y0 + ly, lw, 3, 0xcfe6ee);
    z.f([[x0, y0], [x0, y0 + 66], [x0 + 80, y0 + 58], [x0 + 170, y0 + 66], [x1, y0 + 56], [x1, y0]], 0x6a8a4e);
    z.fre(x0 + 40, y0 + 50, 10, 90, 0x4a3426); z.union([ellipse(x0 + 45, y0 + 150, 34, 28, 0, 14), ellipse(x0 + 24, y0 + 128, 22, 18, 0, 12), ellipse(x0 + 68, y0 + 130, 22, 18, 0, 12)], 0x3f6a3e, { k: 2 });
    z.re(x0 + 150, y0 + 60, 34, 22, 0xe8dcc0, { k: 2 }); z.k_([[x0 + 144, y0 + 82], [x0 + 190, y0 + 82], [x0 + 167, y0 + 102]], 0xa8483a, { k: 2 });
  }
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) z.kreis(RA[0] + sx * 157, RA[1] + sy * 197, 12, 12, 0xe0c070, { k: 3 });
  z.linie([[RA[0] - 60, RA[1] + 210], [RA[0], RA[1] + 290], [RA[0] + 60, RA[1] + 210]], 3, kf); z.kreis(RA[0], RA[1] + 292, 7, 7, 0x4a4050, { k: 0 });
  // Wandleuchter links/rechts vom Rahmen
  for (const x of [520, 980]) { z.re(x - 8, 1230, 16, 70, 0x4a4050, { k: 3.5 }); z.linie([[x, 1240], [x + (x < 750 ? -44 : 44), 1236], [x + (x < 750 ? -44 : 44), 1270]], 8, 0x4a4050); z.kreis(x + (x < 750 ? -44 : 44), 1274, 20, 7, 0x4a4050, { k: 3 }); z.re(x + (x < 750 ? -51 : 37), 1278, 14, 46, 0xf2ead8, { k: 3 }); kerzen.push([x + (x < 750 ? -44 : 44), 1326, 40, 0]); }
  // Kamin
  const KX = 1320;
  z.k_([[KX - 150, 1180], [KX + 150, 1180], [KX + 110, 2600], [KX - 110, 2600]], 0x857e94, { s: 12 }); fugen(z, KX - 140, 1190, 280, 1300, 96, 70, wandD, 3);
  z.re(KX - 210, 560, 420, 560, 0x9a93a8, { s: 12 }); fugen(z, KX - 204, 566, 408, 540, 102, 62, wandD, 3);
  z.re(KX - 240, 1120, 480, 64, 0xa8a0b4, { s: 8 }); z.re(KX - 222, 1090, 444, 30, 0x857e94, { k: 4 });
  z.k_(chaikin([[KX - 130, 566], [KX - 130, 900], [KX - 80, 980], [KX, 1010], [KX + 80, 980], [KX + 130, 900], [KX + 130, 566]], 2), 0x2a2030, { k: 6 });
  z.f(chaikin([[KX - 110, 566], [KX - 110, 800], [KX, 900], [KX + 110, 800], [KX + 110, 566]], 2), 0x5a2a24);
  for (const [x, r] of [[-50, 0.12], [40, -0.1]]) z.bei(KX + x, 600, { r }, (q) => { q.k_(kapsel([-80, 0], [80, 0], 20, 18), 0x4a3028, { k: 4 }); q.kreis(82, 0, 10, 17, 0x8a6a50, { k: 3 }); });
  for (const sx of [-1, 1]) { z.re(KX + sx * 96 - 6, 566, 12, 90, 0x3a3440, { k: 3 }); z.kreis(KX + sx * 96, 664, 11, 11, gold, { k: 3 }); }
  for (const x of [KX - 170, KX + 170]) { z.re(x - 14, 1184, 28, 12, gold, { k: 3 }); z.re(x - 5, 1196, 10, 46, gold, { k: 3 }); z.kreis(x, 1246, 16, 6, gold, { k: 3 }); z.re(x - 6, 1250, 12, 50, 0xf2ead8, { k: 3 }); kerzen.push([x, 1302, 36, 0]); }
  // gekreuzte Schwerter + Schild über dem Kamin
  for (const r of [0.6, -0.6]) z.bei(KX, 1480, { r }, (q) => { q.k_([[-7, -150], [7, -150], [7, 130], [0, 150], [-7, 130]], 0xc0bcc8, { k: 3.5 }); q.re(-34, -160, 68, 12, 0x4a4050, { k: 3 }); q.re(-6, -210, 12, 50, 0x3a2c30, { k: 3 }); });
  z.k_(chaikin([[KX - 70, 1560], [KX + 70, 1560], [KX + 70, 1450], [KX, 1380], [KX - 70, 1450]], 1), 0x6a2a38, { s: 7 }); z.fre(KX - 5, 1400, 10, 150, gold); z.fre(KX - 56, 1490, 112, 10, gold);
  sW.plus(z);
  // Kaminfeuer, Glutschein, Funken
  const zg = new Zeichnung({ k: 0 }); zg.kreis(0, 0, 330, 260, 0xffa050, { k: 0, a: 0.16, n: 30 }); zg.kreis(0, 0, 200, 160, 0xffc070, { k: 0, a: 0.14, n: 30 });
  const schein = sW.plus(zg); schein.position.set(KX, 700, 0);
  const feuer = new Schwarm(flammenForm(), 6); sW.plus(feuer);
  const funken = new Schwarm(new Zeichnung({ k: 0 }).f([[-4, 0], [0, 6], [4, 0], [0, -6]], 0xffd070), 12); sW.plus(funken);
  const zk = new Zeichnung({ k: 6, kf }); zk.re(KX - 150, 566, 300, 30, 0x3a3440, { k: 4 }); for (let x = KX - 130; x < KX + 140; x += 36) zk.fre(x, 596, 8, 50, 0x3a3440); sW.plus(zk);   // Feuergitter
  // Wandbehänge (wehen)
  const behang = [470, 1040].map((x, i) => { const q = new Zeichnung({ k: 5, kf }); q.re(-70, -8, 140, 18, gold, { k: 3.5 }); q.k_([[-58, -8], [58, -8], [58, -560], [0, -640], [-58, -560]], 0x6a2434, { s: 8 }); q.k_([[-40, -60], [40, -60], [40, -530], [0, -584], [-40, -530]], 0x8a3042, { k: 0 }); q.kreis(0, -280, 30, 30, gold, { k: 3.5 }); q.k_([[0, -250], [10, -280], [0, -310], [-10, -280]], 0x6a2434, { k: 0 }); const m = sW.plus(q); m.position.set(x, 2380, 0); return m; });
  const staub = new Schwarm(new Zeichnung({ k: 0 }).kreis(0, 0, 3.5, 3.5, 0xffeedd, { k: 0, n: 8 }), 20); sW.plus(staub);
  // Kronleuchter (pendelt)
  const zl = new Zeichnung({ k: 5, kf }); zl.fre(-3, 0, 6, 420, 0x3a3440); zl.k_(kapsel([-190, 0], [190, 0], 13), 0x4a4050); for (let i = -2; i <= 2; i++) { zl.re(i * 90 - 7, 10, 14, 50, 0xf2ead8, { k: 3 }); zl.linie([[i * 90, 0], [i * 60, 70], [0, 110]], 5, 0x3a3440); }
  const leuchter = sW.plus(zl); leuchter.position.set(760, 2120, 0);
  const lFlammen = new Schwarm(flammenForm(), 5); sW.plus(lFlammen);
  const wandFl = new Schwarm(flammenForm(), kerzen.length); sW.plus(wandFl);
  const hofZ = new Zeichnung({ k: 0 }); hofZ.kreis(0, 0, 1, 1, 0xffd890, { k: 0, a: 0.2, n: 24 }); hofZ.kreis(0, 0, 0.55, 0.55, 0xffe8b0, { k: 0, a: 0.2, n: 20 });
  const hoefe = new Schwarm(hofZ, kerzen.length); sW.plus(hoefe);

  // ---- Stühle (hinter den Figuren)
  const sSt = schicht(46, 1), zs = new Zeichnung({ k: 5.5, kf });
  const stuhlX = [300, 540, 780, 1020, 1260];
  for (const x of stuhlX) { zs.re(x - 62, 400, 16, 130, holzD); zs.re(x + 46, 400, 16, 130, holzD); zs.k_(chaikin([[x - 70, 520], [x + 70, 520], [x + 74, 900], [x + 40, 960], [x, 980], [x - 40, 960], [x - 74, 900]], 1), holz, { s: 8 }); zs.k_(chaikin([[x - 46, 600], [x + 46, 600], [x + 48, 880], [x, 930], [x - 48, 880]], 1), 0x7a2c3a, { k: 3.5 }); zs.re(x - 80, 500, 160, 30, holz, { s: 5 }); }
  sSt.plus(zs);
  // ---- Tisch (vor sitzenden Figuren)
  const sT = schicht(70, 1), zt = new Zeichnung({ k: 6, kf });
  const TX0 = 130, TX1 = 1380, TY = 640;
  zt.f(ellipse((TX0 + TX1) / 2, 396, 640, 30), 0x2a2434, { a: 0.3 });
  for (const x of [TX0 + 50, TX1 - 50, TX0 + 420, TX1 - 420]) { zt.k_(chaikin([[x - 22, 400], [x + 22, 400], [x + 16, 460], [x + 30, 520], [x + 18, 580], [x - 18, 580], [x - 30, 520], [x - 16, 460]], 1), holzD, { s: 5 }); zt.re(x - 30, 392, 60, 16, holzD, { k: 4 }); }
  zt.re(TX0 + 14, 570, TX1 - TX0 - 28, 50, holzD, { s: 6 }); zt.k_([[TX0, 610], [TX1, 610], [TX1 - 26, TY + 30], [TX0 + 26, TY + 30]], holz); zt.re(TX0, 596, TX1 - TX0, 22, 0x7a5644, { s: 5 });
  zt.f([[TX0 + 60, 624], [TX1 - 300, 624], [TX1 - 316, 634], [TX0 + 70, 634]], 0x8a6450);
  // Gedecke, Obstschale, Flasche, Kerzenleuchter
  for (const x of [300, 780, 1020, 1260]) { zt.kreis(x, 648, 52, 11, 0xe8e2d4, { k: 3.5 }); zt.kreis(x, 650, 34, 6, 0xcfc8b8, { k: 0 }); }
  zt.k_(chaikin([[610, 650], [600, 690], [640, 700], [700, 700], [740, 690], [730, 650]], 1), 0x9a8a5a, { s: 5 }); for (const [x, y, hx] of [[640, 706, 0xb8392e], [672, 714, 0xd8a040], [704, 706, 0x7a9a4a], [690, 728, 0xb8392e]]) zt.kreis(x, y, 18, 17, hx, { k: 3.5 });
  zt.k_(chaikin([[1120, 648], [1120, 730], [1132, 760], [1132, 800], [1148, 800], [1148, 760], [1160, 730], [1160, 648]], 1), 0x2f4a3a, { s: 4 }); zt.re(1124, 680, 32, 30, 0xe8e2d4, { k: 2.5 });
  const LX = 900; zt.kreis(LX, 650, 36, 9, gold, { k: 3.5 }); zt.re(LX - 6, 654, 12, 110, gold, { k: 3.5 }); zt.k_(kapsel([LX - 70, 764], [LX + 70, 764], 7), gold, { k: 3.5 });
  for (const dx of [-70, 0, 70]) { zt.kreis(LX + dx, 772, 15, 5, gold, { k: 3 }); zt.re(LX + dx - 6, 776, 12, 46 + (dx ? 0 : 20), 0xf2ead8, { k: 3 }); kerzen.push([LX + dx, 824 + (dx ? 0 : 20), 38, 1]); }
  sT.plus(zt);
  const tFl = new Schwarm(flammenForm(), 3); sT.plus(tFl); const tHof = new Schwarm(hofZ, 3); sT.plus(tHof);
  // ---- Vordergrund: Säule links
  const sV = schicht(84, 1.2), zv = new Zeichnung({ k: 7, kf }); zv.re(-330, YA, 230, YB, 0x6a6478, { s: 14 }); zv.re(-350, 120, 270, 70, 0x7a7488, { s: 8 }); fugen(zv, -326, 190, 222, 2600, 222, 160, 0x4a4458, 4); sV.plus(zv);

  const wandK = kerzen.filter((k) => k[3] === 0), tischK = kerzen.filter((k) => k[3] === 1);
  return {
    schichten: [sF, sW, sSt, sT, sV], boden: 330, breite: 1700, hoehe: 2500,
    anker: { boden_mitte: [540, 300], tisch: [540, TY + 8], tisch_links: [TX0, TY], tisch_rechts: [TX1, TY], stuhl: [540, 530], stuhl_2: [780, 530], rahmen: RA, rahmen_groesse: RG, kamin: [KX, 566], fenster: [FX + FW / 2, 1300], leuchter_tisch: [LX, 650], kronleuchter: [760, 2120] },
    zeichne(t) {
      kraehen.setze((i) => { const u = bruch(t * (0.07 + 0.02 * i) + i * 0.3); return { x: 640 - u * 800, y: 1300 + i * 110 + 40 * Math.sin(u * 10 + i), s: 0.7, sy: 0.3 + Math.abs(Math.sin(t * 8 + i * 2)) }; });
      nebelF.forEach((m, i) => { m.position.x = -bruch(t * (0.05 + i * 0.03)) * 900; m.position.y = 20 * Math.sin(t * 0.6 + i * 2); });
      const fl = 1 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + 0.12 * Math.sin(t * 17);
      schein.scale.set(fl, fl, 1); schein.material.uniforms.alpha.value = 0.8 + 0.2 * Math.sin(t * 11);
      feuer.setze((i) => flacker(t * 1.2, i, KX - 90 + i * 36, 610 + (i % 2) * 14, 150 + 60 * zuf(i, 2)));
      funken.setze((i) => { const u = bruch(t * (0.5 + 0.3 * zuf(i, 1)) + zuf(i, 2)); return { x: KX - 80 + 160 * zuf(i, 3) + 30 * Math.sin(u * 9 + i), y: 660 + u * 320, a: 1 - u, s: 0.6 + zuf(i, 5) }; });
      behang.forEach((m, i) => { m.rotation.z = 0.035 * Math.sin(t * 1.1 + i * 1.6) + 0.012 * Math.sin(t * 3.3 + i); m.scale.x = 1 + 0.03 * Math.sin(t * 1.7 + i); });
      staub.setze((i) => { const u = bruch(t * (0.03 + 0.03 * zuf(i, 1)) + zuf(i, 2)), y = 1500 - u * 1150; return { x: 140 + 260 * zuf(i, 3) + (1560 - y) * 0.42 + 14 * Math.sin(t + i), y, s: 0.6 + zuf(i, 5), a: 0.7 * Math.sin(u * Math.PI) }; });
      const pw = 0.05 * Math.sin(t * 1.2); leuchter.rotation.z = pw;
      lFlammen.setze((i) => { const lx = (i - 2) * 90, ly = 62; return flacker(t, i + 20, 760 + lx * Math.cos(pw) - ly * Math.sin(pw), 2120 + lx * Math.sin(pw) + ly * Math.cos(pw), 40); });
      wandFl.setze((i) => flacker(t, i, wandK[i][0], wandK[i][1], wandK[i][2])); hoefe.setze((i) => ({ x: wandK[i][0], y: wandK[i][1] + 20, s: 120 * (1 + 0.14 * Math.sin(t * 9 + i * 2) + 0.08 * Math.sin(t * 21 + i)) }));
      tFl.setze((i) => flacker(t, i + 9, tischK[i][0], tischK[i][1], tischK[i][2])); tHof.setze((i) => ({ x: tischK[i][0], y: tischK[i][1] + 20, s: 110 * (1 + 0.14 * Math.sin(t * 10 + i * 2) + 0.08 * Math.sin(t * 23 + i)) }));
    },
  };
}
