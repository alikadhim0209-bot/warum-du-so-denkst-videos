// geisterschiff.js – Thriller Bark: Geisterschiff-Insel im Nebel, schiefe Türme, kaputter Mast mit zerfetztem Segel,
// Friedhofskreuze, Trümmer, grün-lila Nacht, Fledermäuse.  opt.truemmer: Schlachtfeld nach dem Kampf (Krater, Trümmer, Rauch, Morgendämmerung).
// opt.zeit: nacht (Standard) | morgengrauen | morgen (warmer Himmel, helle Nebel, Sonnenstrahlen, kein Mond, weniger Fledermäuse).
// opt.fest: Festtisch (Türblatt auf Fässern, Laternen, Krüge, Teller) auf dem Deck/Boden; Anker fest, tisch.
// Bewegt: Nebel in 3 Tiefen, Segelfetzen + Wimpel flattern, Fledermäuse, Fensterlichter gehen an/aus, Geister schweben,
// Grablaternen flackern, Mondhof pulsiert; bei truemmer zusätzlich Rauchsäulen und Glutfunken.
import { Zeichnung, Schwarm, schicht, himmel, gelaende, nebelBand, kahlerBaum, kreuz, fels, sterne, flammenForm, flacker, fugen, ellipse, chaikin, rechteck, kapsel, zuf, wuerfel, dunkel, hell, mixHex, bruch, klemme, XA, XB, YA } from './bau_ort2.js';

export function baue(b, opt = {}) {
  const T = !!opt.truemmer, zeit = opt.zeit ?? (T ? 'morgengrauen' : 'nacht'), tag = zeit === 'morgen', frueh = zeit === 'morgengrauen' && !T;
  const dunst = tag ? 0xcfe0cc : frueh ? 0xb8a6a8 : T ? 0x9fb9a6 : 0x6f9486, stein = 0x77748f, steinD = 0x55526e, dach = 0x45395f, kf = 0x1c1828, licht = 0xe4ea96;
  // ---- Himmel, Mond
  const sH = schicht(0, 0), zH = new Zeichnung({ k: 0 });
  himmel(zH, tag ? [[480, 0xfbe6b8], [900, 0xf2d0a8], [1400, 0xb8cce0], [1920, 0x8ab8e0]] : frueh ? [[480, 0xf6c9a0], [900, 0xe0a8a0], [1400, 0x8a80a8], [1920, 0x4a4a80]] : T ? [[500, 0xc9d9a8], [900, 0x8fb39c], [1400, 0x5f7590], [1920, 0x454a78]] : [[480, 0x8fbf98], [900, 0x5e8a86], [1400, 0x454f7c], [1920, 0x332d5c]]);
  if (!tag) sterne(zH, 70, 1100, 1920, 4, frueh ? 0xf4e8d8 : 0xdfe8d8); sH.plus(zH);
  const sM = schicht(2, 0.05), zM = new Zeichnung({ k: 0 });
  if (tag) { zM.kreis(1500, 1700, 210, 210, 0xfff4cc, { k: 0, a: 0.25, n: 48 }); zM.kreis(1500, 1700, 100, 100, 0xfffbe6, { k: 0, n: 40 }); }
  else zM.kreis(290, 1490, 165, 165, 0xe6efc0, { k: 0, n: 48 }); if (!tag) for (const [x, y, r] of [[240, 1540, 34], [330, 1430, 22], [350, 1550, 16], [230, 1430, 14]]) zM.kreis(x, y, r, r, 0xcfdcaa, { k: 0 });
  sM.plus(zM);
  const hof = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); z.kreis(0, 0, 215 + i * 70, 215 + i * 70, 0xe6efc0, { k: 0, a: tag ? 0 : 0.16 - i * 0.06, n: 48 }); const m = sM.plus(z); m.position.set(290, 1490, 0); return m; });
  const wolkM = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 1380 + i * 230, 60, 0x3d3a66, 0.6, 3 + i, 1300, { unten: 0.7 }); return sM.plus(z); });

  // ---- Fern: Mast + schiefe Türme
  const sF = schicht(10, 0.2), zF = new Zeichnung({ k: 3.5, kf: mixHex(kf, dunst, 0.35), dunst, dk: 0.4 });
  const fenster = [];
  const turm = (z, x, y, w, h, r, o = {}) => {
    const c = Math.cos(r), s = Math.sin(r), welt = (px, py) => [x + px * c - py * s, y + px * s + py * c];
    z.bei(x, y, { r }, (q) => {
      q.k_([[-w / 2, -60], [w / 2, -60], [w * 0.44, h], [-w * 0.44, h]], stein); q.f([[w * 0.16, -60], [w / 2, -60], [w * 0.44, h], [w * 0.14, h]], steinD); q.f([[w * 0.02, -60], [w * 0.16, -60], [w * 0.14, h], [w * 0.02, h]], steinD, { m: 1 });
      if (o.kaputt) q.k_([[-w * 0.44, h - 4], [w * 0.44, h - 4], [w * 0.44, h + 40], [w * 0.2, h + 10], [w * 0.05, h + 70], [-w * 0.15, h + 20], [-w * 0.3, h + 90], [-w * 0.44, h + 50]], stein);
      else { q.re(-w * 0.56, h, w * 1.12, w * 0.18, stein, { s: 4 }); q.k_(chaikin([[-w * 0.62, h + w * 0.18], [w * 0.62, h + w * 0.18], [w * 0.2, h + w * 0.9], [w * 0.08, h + w * 1.9], [w * 0.08, h + w * 1.9], [-w * 0.12, h + w * 0.9]], 1), dach, { s: w * 0.07 }); }
      const n = Math.floor(h / (w * 1.1));
      for (let i = 0; i < n; i++) { const fy = h * 0.12 + i * (h * 0.8 / n), fx = (i % 2 ? -1 : 1) * w * 0.14 - w * 0.1; q.k_(chaikin([[fx, fy], [fx, fy + w * 0.3], [fx + w * 0.1, fy + w * 0.42], [fx + w * 0.2, fy + w * 0.3], [fx + w * 0.2, fy]], 1), 0x2c2a44, { k: z.k * 0.7 }); fenster.push({ p: welt(fx + w * 0.1, fy + w * 0.2), s: w, schicht: z }); }
      for (let i = 0; i < 4; i++) { const fy = h * (0.15 + 0.2 * i); q.linie([[-w * 0.42, fy], [-w * 0.3, fy - 16], [-w * 0.34, fy - 36]], z.k * 0.5, steinD); }
    });
  };
  zF.k_(chaikin([[XA, 560], [100, 640], [500, 700], [900, 660], [1300, 720], [1700, 640], [XB, 600], [XB, 200], [XA, 200]], 2), 0x5f6a80, { s: 8 });
  turm(zF, 150, 640, 150, 760, -0.07); turm(zF, 420, 690, 120, 520, 0.05); turm(zF, 1010, 680, 170, 900, 0.09); turm(zF, 1330, 700, 130, 600, -0.05); turm(zF, 1620, 650, 150, 760, 0.04, { kaputt: true });
  // Hauptmast (riesig), Rahen, Krähennest, Wanten
  const MX = 820;
  zF.k_([[MX - 34, 640], [MX + 34, 640], [MX + 20, 2380], [MX - 20, 2380]], 0x6a5c66); zF.f([[MX + 8, 640], [MX + 34, 640], [MX + 20, 2380], [MX + 6, 2380]], 0x4c4252);
  for (let y = 760; y < 2300; y += 190) zF.re(MX - 38, y, 76, 16, 0x4c4252, { k: 2.5 });
  for (const [y, w] of [[1790, 560], [1260, 760]]) { zF.k_(kapsel([MX - w / 2, y], [MX + w / 2, y + 26], 13, 11), 0x6a5c66); }
  zF.k_([[MX - 70, 2120], [MX + 70, 2120], [MX + 84, 2200], [MX - 84, 2200]], 0x6a5c66, { s: 5 });
  for (const sx of [-1, 1]) { for (let i = 0; i < 4; i++) zF.linie([[MX + sx * 30, 2120], [MX + sx * (160 + i * 60), 700]], 3, 0x4c4252); for (let y = 800; y < 2000; y += 130) { const k = (2120 - y) / 1420; zF.linie([[MX + sx * (30 + 130 * k), y], [MX + sx * (30 + 310 * k), y]], 2.5, 0x4c4252); } }
  if (T) zF.k_([[MX - 20, 2380], [MX + 20, 2380], [MX + 14, 2440], [MX, 2400], [MX - 10, 2470]], 0x6a5c66);
  sF.plus(zF);
  // Segel (zerfetzt) + Fetzen + Wimpel
  const segelZ = new Zeichnung({ k: 3.5, kf: mixHex(kf, dunst, 0.35), dunst, dk: 0.35 });
  const sw = 340, sh = 600, tuch = 0xb4b2c4;
  segelZ.k_(chaikin([[-sw, 0], [sw, 14], [sw - 30, -200], [sw - 60, -sh + 110], [sw - 150, -sh + 40], [sw - 200, -sh + 130], [120, -sh + 20], [60, -sh + 150], [-40, -sh + 40], [-130, -sh + 120], [-220, -sh + 10], [-sw + 50, -sh + 90], [-sw + 20, -260]], 1), tuch, { s: 10 });
  for (const [x, y, r] of [[-200, -150, 0.3], [210, -330, -0.2], [-80, -470, 0.1]]) segelZ.f(chaikin([[x - 30, y], [x, y + 50], [x + 24, y + 10], [x + 10, y - 60]], 1), mixHex(0x4d5a78, dunst, 0.3));   // Löcher
  segelZ.kreis(0, -230, 105, 105, 0x35304e, { k: 0 }); segelZ.k_(chaikin([[-62, -300], [-50, -372], [50, -372], [62, -300]], 1), 0x35304e, { k: 0 });
  for (const sx of [-1, 1]) { segelZ.kreis(sx * 40, -226, 26, 30, tuch, { k: 0 }); segelZ.linie([[sx * 150, -110], [-sx * 150, -380]], 22, 0x35304e); }
  segelZ.f([[-12, -272], [0, -296], [12, -272]], tuch); for (let i = -2; i <= 2; i++) segelZ.fre(i * 20 - 2, -372, 4, 40, tuch);
  const segel = sF.plus(segelZ); segel.position.set(MX, 1790, 0); const SG = 0.6;
  const fetzen = new Schwarm(new Zeichnung({ k: 3, kf: mixHex(kf, dunst, 0.35), dunst, dk: 0.35 }).k_(chaikin([[-22, 0], [22, 0], [30, -70], [8, -150], [-6, -90], [-26, -60]], 1), tuch), 9); sF.plus(fetzen);
  const wimpel = new Schwarm(new Zeichnung({ k: 3, kf: mixHex(kf, dunst, 0.35), dunst, dk: 0.3 }).k_(chaikin([[0, 14], [70, 10], [150, 22], [90, 0], [160, -18], [60, -8], [0, -14]], 1), 0x5a3a68), 2); sF.plus(wimpel);
  const lichtF = new Schwarm(new Zeichnung({ k: 0 }).f(chaikin([[-0.1, -0.2], [-0.1, 0.1], [0, 0.22], [0.1, 0.1], [0.1, -0.2]], 1), licht), fenster.length); sF.plus(lichtF);
  const nebel1 = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 780 + i * 300, 80, T ? 0xdfe8cf : 0xb9d6bf, 0.3, 9 + i, 1500); return sF.plus(z); });

  // ---- Mittelgrund: Friedhofshügel
  const sG = schicht(24, 0.5), zG = new Zeichnung({ k: 4.5, kf: mixHex(kf, dunst, 0.15), dunst, dk: 0.2 });
  const fnG = (x) => 540 + 70 * Math.sin(x * 0.004 + 1) + 30 * Math.sin(x * 0.011);
  const W = wuerfel(21);
  for (let i = 0; i < 4; i++) kahlerBaum(zG, [-40, 520, 1230, 1800][i], fnG([-40, 520, 1230, 1800][i]) - 6, [520, 380, 600, 450][i], 30 + i, 0x3f3a55);
  for (let x = 610; x < 1160; x += 46) { zG.re(x, fnG(x) - 10, 9, 150, 0x34304a, { k: 2.5 }); zG.f([[x - 5, fnG(x) + 140], [x + 14, fnG(x) + 140], [x + 4.5, fnG(x) + 172]], 0x34304a); }
  for (const dy of [50, 110]) { const l = []; for (let x = 610; x <= 1160; x += 46) l.push([x + 4, fnG(x) + dy]); zG.linie(l, 7, 0x34304a); }
  zG.k_(gelaende(XA, XB, YA, fnG, 40), 0x626a80, { k: 4.5 });
  for (let i = 0; i < 16; i++) { const x = -200 + i * 135 + W(-40, 40), y = fnG(x) - W(20, 120), h = W(90, 170); if (i % 3 === 2) { zG.k_(chaikin([[x - h * 0.3, y], [x - h * 0.3, y + h * 0.6], [x, y + h * 0.85], [x + h * 0.3, y + h * 0.6], [x + h * 0.3, y]], 2), 0x8a88a0, { s: 5 }); zG.fre(x - h * 0.14, y + h * 0.45, h * 0.28, 4, steinD); zG.fre(x - h * 0.1, y + h * 0.32, h * 0.2, 4, steinD); } else kreuz(zG, x, y, h, 0x8a88a0, W(-0.16, 0.16)); zG.f(ellipse(x + h * 0.25, y + 2, h * 0.45, 9), 0x3f3a55, { m: 1 }); }
  sG.plus(zG);
  const laternen = new Schwarm(flammenForm({ f1: 0x9ad06a, f2: 0xd6f09a, f3: 0xf4ffd8, kf: 0x3f6a3a }), 3); sG.plus(laternen);
  const geistZ = new Zeichnung({ k: 3.5, kf: 0x5a6a80 });
  geistZ.k_(chaikin([[-38, -60], [-44, 20], [-24, 62], [0, 72], [24, 62], [44, 20], [38, -60], [22, -42], [8, -64], [-8, -42], [-24, -64]], 2), 0xeef4f0, { a: 0.82 }); geistZ.kreis(-14, 22, 6, 9, 0x2c2a44, { k: 0 }); geistZ.kreis(14, 22, 6, 9, 0x2c2a44, { k: 0 }); geistZ.kreis(0, 0, 8, 11, 0x2c2a44, { k: 0 });
  const geister = new Schwarm(geistZ, 3); sG.plus(geister);
  const sFl = schicht(28, 0.6);
  const fmZ = new Zeichnung({ k: 0 }); fmZ.f(chaikin([[0, 6], [16, 16], [46, 22], [62, 4], [44, 2], [34, -8], [22, 0], [10, -10], [0, -4], [-10, -10], [-22, 0], [-34, -8], [-44, 2], [-62, 4], [-46, 22], [-16, 16]], 1), 0x231f36); fmZ.f([[-7, 8], [-9, 22], [-3, 14], [3, 14], [9, 22], [7, 8]], 0x231f36);
  const fleder = new Schwarm(fmZ, tag ? 2 : 11); sFl.plus(fleder);
  const nebel2 = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 520 + i * 230, 60, T ? 0xe6eed6 : 0xc4dcc6, 0.34, 14 + i, 1600); return sFl.plus(z); });

  // ---- Nah: großer Baum links, Ruinenmauer rechts
  const sN = schicht(36, 0.85), zN = new Zeichnung({ k: 5.5, kf, dunst, dk: 0.06 });
  kahlerBaum(zN, 40, 430, 1150, 5, 0x34304a, { neig: 0.1 });
  zN.k_([[1240, 380], [1760, 380], [1760, 900], [1700, 960], [1640, 900], [1600, 1040], [1500, 1000], [1440, 1150], [1380, 1060], [1300, 1120], [1240, 980]], stein, { s: 12 });
  fugen(zN, 1250, 390, 500, 500, 110, 60, steinD, 3.5);
  zN.k_(chaikin([[1420, 380], [1420, 660], [1500, 760], [1580, 660], [1580, 380]], 2), mixHex(0x5e8a86, 0x454f7c, 0.4), { k: 5 }); zN.fre(1496, 380, 8, 360, kf); zN.fre(1420, 560, 160, 8, kf);
  if (T) { fels(zN, 1100, 400, 260, 150, 3, stein); fels(zN, 820, 396, 180, 90, 8, steinD); }
  sN.plus(zN);

  // ---- Boden
  const sB = schicht(40, 1), zB = new Zeichnung({ k: 6, kf });
  const fnB = (x) => 432 + 10 * Math.sin(x * 0.01) + 6 * Math.sin(x * 0.037);
  const bo = 0x8a88a4, boD = 0x64627e;
  zB.k_(gelaende(XA, XB, YA, fnB, 30), bo);
  zB.fre(XA, YA, XB - XA, 140 - YA, bo, { hex2: boD, v0: 140, v1: -200 });
  for (let i = 0; i < 26; i++) { const x = XA + i * 110 + 50 * zuf(i, 3), y = 60 + 320 * zuf(i, 5); zB.linie([[x, y], [x + 40, y - 14], [x + 70, y + 6], [x + 120, y - 8]], 3, boD); if (i % 3 === 0) zB.linie([[x + 40, y - 14], [x + 52, y - 50]], 3, boD); }
  const anker = { fest: [900, 430], tisch: [900, 512], boden_mitte: [540, 380], mast: [MX, 1790], mond: [290, 1490], friedhof: [880, 560], baum: [40, 430], mauer: [1500, 380] };
  if (T) {
    const krater = (x, y, rx, ry) => { zB.k_(ellipse(x, y, rx, ry), boD, { k: 5 }); zB.f(ellipse(x + rx * 0.06, y - ry * 0.1, rx * 0.86, ry * 0.74), 0x45425c); zB.f(ellipse(x + rx * 0.06, y - ry * 0.1, rx * 0.86, ry * 0.74), 0x2c2a44, { m: 1 }); zB.f(ellipse(x - rx * 0.1, y - ry * 0.3, rx * 0.55, ry * 0.4), 0x55526e); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2; zB.linie([[x + Math.cos(a) * rx, y + Math.sin(a) * ry], [x + Math.cos(a) * rx * 1.35, y + Math.sin(a) * ry * 1.5]], 3.5, boD); } };
    krater(600, 300, 330, 78); krater(1340, 210, 220, 50); krater(120, 170, 180, 40);
    const Wt = wuerfel(8);
    for (let i = 0; i < 22; i++) { const x = XA + 200 + i * 105 + Wt(-30, 30), y = Wt(40, 410), s = Wt(24, 70); if (Math.abs(x - 600) < 300 && Math.abs(y - 300) < 90) continue; zB.f(ellipse(x + s * 0.4, y - s * 0.3, s * 0.9, s * 0.22), 0x45425c, { m: 1 }); zB.bei(x, y, { r: Wt(-0.5, 0.5) }, (q) => q.k_([[-s, -s * 0.5], [s * 0.8, -s * 0.6], [s, s * 0.3], [s * 0.2, s * 0.6], [-s * 0.8, s * 0.4]], i % 2 ? stein : 0x9a98b0, { s: 5 })); }
    zB.bei(980, 120, { r: 0.12 }, (q) => { q.k_(kapsel([-420, 0], [420, 0], 34, 28), 0x6a5c66, { s: 8 }); for (let x = -340; x < 400; x += 150) q.re(x, -36, 18, 70, 0x4c4252, { k: 3 }); q.k_([[420, -28], [470, -10], [440, 6], [480, 24], [420, 28]], 0x6a5c66); });
    anker.krater = [600, 300]; anker.krater_klein = [1340, 210];
  } else {
    fels(zB, 150, 420, 200, 100, 2, stein); fels(zB, 1010, 424, 150, 70, 6, stein); fels(zB, 1500, 418, 240, 120, 11, steinD);
    zB.bei(880, 250, { r: -0.2 }, (q) => { q.re(-80, -20, 160, 40, stein, { s: 5 }); q.re(-10, -60, 60, 40, steinD, { s: 4 }); });
    zB.kreis(300, 250, 26, 22, 0xd9d6c8, { k: 4 }); zB.kreis(292, 252, 5, 6, kf, { k: 0 }); zB.kreis(308, 252, 5, 6, kf, { k: 0 }); zB.re(288, 226, 24, 10, 0xd9d6c8, { k: 3 }); zB.linie([[340, 232], [410, 246]], 9, kf); zB.linie([[340, 232], [410, 246]], 4, 0xd9d6c8);
  }
  const sV = schicht(82, 1.15);
  const fx = 900, fy = 430;
  if (opt.fest) {
    for (const dx of [-250, 0, 250]) { zB.re(fx + dx - 30, fy - 8, 60, 90, 0x7a5a3c, { k: 4, s: 6 }); zB.fre(fx + dx - 30, fy + 40, 60, 4, 0x4c3a28); }
    zB.re(fx - 340, fy + 78, 680, 26, 0xb48a5a, { k: 4.5, s: 6 }); zB.fre(fx - 340, fy + 90, 680, 3, 0x7a5a3c);
    for (let i = 0; i < 7; i++) { const x = fx - 290 + i * 96; zB.kreis(x, fy + 116, 26, 8, 0xefe9d8, { k: 3 }); zB.re(x + 34, fy + 104, 20, 30, i % 2 ? 0xc89a5a : 0x9aa8b8, { k: 3 }); }
    zB.re(fx - 80, fy + 104, 70, 24, 0xc86a3a, { k: 3 }); zB.kreis(fx + 60, fy + 120, 40, 10, 0xe8c080, { k: 3 });
  }
  sB.plus(zB);
  const festLicht = opt.fest ? new Schwarm(flammenForm({ f1: 0xe8902a, f2: 0xffc850, f3: 0xfff0b0, kf: 0x6a3a18 }), 3) : null; if (festLicht) sB.plus(festLicht);
  const strahlen = tag ? (() => { const z = new Zeichnung({ k: 0 }); for (const [a, c, d] of [[100, 400, 700], [700, 960, 1500], [1200, 1450, 2100]]) z.f([[a, 2500], [c, 2500], [d + 200, 380], [d - 100, 380]], 0xfff2c0, { a: 0.1 }); return sV.plus(z); })() : null;
  const rauch = T ? new Schwarm(new Zeichnung({ k: 0 }).kreis(0, 0, 70, 60, 0x55536c, { k: 0, a: 0.26, n: 26 }), 30) : null; if (rauch) sB.plus(rauch);
  const glut = T ? new Schwarm(new Zeichnung({ k: 0 }).f([[-4, 0], [0, 5], [4, 0], [0, -5]], 0xffb060), 18) : null; if (glut) sB.plus(glut);
  // ---- Vordergrund-Nebel
  const nebel3 = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 60 + i * 170, 60, T ? 0xeef2e0 : 0xd2e6d2, 0.26, 22 + i, 1700, { unten: 1 }); return sV.plus(z); });

  const lichtAn = (i, t) => klemme(Math.sin(t * (0.5 + 0.35 * zuf(i, 4)) + zuf(i, 9) * 6.28) * 4 + 0.6);
  return {
    schichten: [sH, sM, sF, sG, sFl, sN, sB, sV], boden: 380, breite: 1700, hoehe: 2500, anker,
    zeichne(t) {
      hof.forEach((m, i) => { const s = 1 + 0.05 * Math.sin(t * 1.1 + i * 2); m.scale.set(s, s, 1); });
      wolkM.forEach((m, i) => { m.position.x = -bruch(t * (0.012 + i * 0.008)) * 1300; });
      segel.rotation.z = 0.025 * Math.sin(t * 1.3); segel.scale.set(SG * (1 + 0.03 * Math.sin(t * 2.1)), SG * (1 + 0.025 * Math.sin(t * 1.7 + 1)), 1);
      fetzen.setze((i) => ({ x: MX - 180 + i * 45 + 12 * Math.sin(t * 1.3), y: 1790 - 300 - 36 * zuf(i, 2), r: 0.35 * Math.sin(t * 2.6 + i * 1.3) + 0.12 * Math.sin(t * 6 + i), s: 0.5 + 0.3 * zuf(i, 5) }));
      wimpel.setze((i) => ({ x: i ? MX + 16 : MX - 320, y: i ? 2420 : 1275, s: 1, sx: (i ? 1 : -0.8) * (1 + 0.15 * Math.sin(t * 5 + i)), sy: i ? 1 : 0.8, r: 0.22 * Math.sin(t * 3.4 + i * 2) }));
      lichtF.setze((i) => { const a = (i % 3 === 0 ? 1 : lichtAn(i, t)) * (0.85 + 0.15 * Math.sin(t * 9 + i)); return a > 0.02 ? { x: fenster[i].p[0], y: fenster[i].p[1], s: fenster[i].s * 0.95, a } : null; });
      nebel1.forEach((m, i) => { m.position.x = -bruch(t * (0.02 + i * 0.012)) * 1500; m.position.y = 16 * Math.sin(t * 0.5 + i); });
      nebel2.forEach((m, i) => { m.position.x = -1600 + bruch(t * (0.03 + i * 0.015)) * 1600; m.position.y = 14 * Math.sin(t * 0.6 + i * 2); });
      nebel3.forEach((m, i) => { m.position.x = -bruch(t * (0.045 + i * 0.02)) * 1700; m.position.y = 18 * Math.sin(t * 0.7 + i * 2); });
      laternen.setze((i) => flacker(t, i, [640, 1130, 300][i], fnG([640, 1130, 300][i]) + [170, 170, 40][i], 46));
      geister.setze((i) => { const u = t * (0.14 + i * 0.05) + i * 2; return { x: 420 + i * 430 + 190 * Math.sin(u), y: 800 + i * 120 + 70 * Math.sin(u * 1.7 + i), r: 0.18 * Math.sin(u * 2.1), sy: 1 + 0.08 * Math.sin(t * 3 + i), s: 0.6 + i * 0.15 }; });
      fleder.setze((i) => { const u = bruch(t * (0.07 + 0.05 * zuf(i, 1)) + zuf(i, 2)), ri = i % 2 ? 1 : -1, x = ri > 0 ? -200 + u * 2100 : 1900 - u * 2100; return { x, y: 900 + 800 * zuf(i, 3) + 80 * Math.sin(u * 14 + i), s: 0.5 + 0.9 * zuf(i, 4), sy: 0.25 + 1.0 * Math.abs(Math.sin(t * 9 + i * 1.9)), r: 0.15 * Math.sin(u * 14 + i) * ri }; });
      if (festLicht) festLicht.setze((i) => flacker(t, i, [fx - 250, fx, fx + 250][i], fy + 130, 40));
      if (strahlen) strahlen.position.x = 30 * Math.sin(t * 0.3);
      if (rauch) rauch.setze((i) => { const sa = i % 3, u = bruch(t * 0.09 + i / 30 * 3.7), x0 = [600, 1340, 120][sa], y0 = [330, 230, 190][sa]; return { x: x0 + 150 * u * u + 40 * Math.sin(u * 8 + i), y: y0 + u * 1100, s: 0.5 + 2.2 * u, a: (1 - u) * klemme(u * 6) }; });
      if (glut) glut.setze((i) => { const u = bruch(t * (0.2 + 0.1 * zuf(i, 1)) + zuf(i, 2)); return { x: 420 + 400 * zuf(i, 3) + 50 * Math.sin(u * 9 + i), y: 300 + u * 600, a: 1 - u, s: 0.6 + zuf(i, 6) }; });
    },
  };
}
