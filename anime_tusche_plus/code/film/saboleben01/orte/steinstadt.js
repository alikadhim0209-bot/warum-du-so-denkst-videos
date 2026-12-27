// steinstadt.js – Dressrosa: mediterrane Stadt mit hellen Häusern, Kolosseum fern, Hochplateau, blauer Himmel.
// In der Bildmitte/oben bleibt Platz für den berggroßen Steinriesen (anker `riese` = Fußpunkt; Riese zwischen Ebene 12 und 24 einhängen).
// Bewegt: Wolken, Fahnen am Kolosseum und an Türmen, Wäscheleinen, Schornsteinrauch, Tauben, Leute auf dem Platz,
// Markisen, Brunnenwasser, treibende Blütenblätter, Windmühle.
import { statist } from './bau_ort2.js';
import { Zeichnung, Schwarm, Laeufer, schicht, himmel, gelaende, wolke, ellipse, chaikin, rechteck, kapsel, zuf, wuerfel, dunkel, hell, mixHex, bruch, klemme, TAU, XA, XB, YA } from './bau_ort2.js';

const DACH = [0xc8724e, 0xb8604a, 0xd0845a], WAND = [0xf4ead4, 0xf0dcc0, 0xf6f0e2, 0xeed2b0], LADEN = [0x5a8a7a, 0x4a7a9a, 0xa85a48, 0x6a7a4a];
/** Haus mit Tür (Klinke), Fenstern (Läden, Blumenkasten), Dach, Schornstein. Liefert Schornstein-Spitze. */
function haus(z, x, y, w, h, i, o = {}) {
  const wd = WAND[i % 4], dk = DACH[i % 3], ld = LADEN[i % 4], m = o.m ?? 1;
  z.re(x, y, w, h, wd); z.fre(x + w * 0.8, y, w * 0.2, h, dunkel(wd, 0.84)); z.fre(x + w * 0.72, y, w * 0.08, h, dunkel(wd, 0.84), { m: 1 });
  const ueb = w * 0.07;
  let kamin = null;
  if (o.kamin !== false) { const cx = x + w * (i % 2 ? 0.7 : 0.25); z.re(cx, y + h + w * 0.1, w * 0.1, w * 0.3, wd, { k: z.k * 0.8 }); z.re(cx - w * 0.015, y + h + w * 0.4, w * 0.13, w * 0.05, dk, { k: z.k * 0.7 }); kamin = [cx + w * 0.05, y + h + w * 0.46]; }
  if (i % 3 === 0) z.k_([[x - ueb, y + h], [x + w + ueb, y + h], [x + w / 2, y + h + w * 0.42]], dk, { s: 5 * m });
  else { z.k_([[x - ueb, y + h], [x + w + ueb, y + h], [x + w * 0.9, y + h + w * 0.26], [x + w * 0.1, y + h + w * 0.26]], dk, { s: 5 * m }); for (let k = 1; k < 3; k++) z.fre(x - ueb * (1 - k / 3) + w * 0.03, y + h + w * 0.26 * k / 3, w * (1 + 0.14 - 0.3 * k / 3) - w * 0.06, 2.5 * m, dunkel(dk, 0.75)); }
  const st = Math.max(1, Math.round(h / (130 * m))), sp = Math.max(2, Math.round(w / (95 * m)));
  for (let r = 0; r < st; r++) for (let c = 0; c < sp; c++) {
    const fw = w / sp * 0.4, fh = h / st * 0.48, fx = x + w / sp * (c + 0.5) - fw / 2, fy = y + h / st * (r + 0.32);
    if (r === 0 && c === (i % sp)) {                                     // Tür mit Bogen, Klinke, Stufe
      z.k_(chaikin([[fx - fw * 0.1, y], [fx - fw * 0.1, y + h / st * 0.6], [fx + fw / 2, y + h / st * 0.78], [fx + fw * 1.1, y + h / st * 0.6], [fx + fw * 1.1, y]], 1), 0x7a5a44, { k: z.k * 0.7 }); z.kreis(fx + fw * 0.85, y + h / st * 0.32, 3 * m, 3 * m, 0xe0c060, { k: 0, n: 8 }); z.re(fx - fw * 0.3, y - 4 * m, fw * 1.6, 8 * m, 0xd8c8b0, { k: z.k * 0.6 });
      continue;
    }
    z.re(fx, fy, fw, fh, 0x8ab4c8, { k: z.k * 0.7 }); z.fre(fx + fw / 2 - 1.2 * m, fy, 2.4 * m, fh, wd); z.fre(fx, fy + fh * 0.5, fw, 2.4 * m, wd);
    z.re(fx - fw * 0.42, fy, fw * 0.36, fh, ld, { k: z.k * 0.6 }); z.re(fx + fw * 1.06, fy, fw * 0.36, fh, ld, { k: z.k * 0.6 });
    if ((r + c + i) % 2 === 0) { z.re(fx - fw * 0.1, fy - 10 * m, fw * 1.2, 10 * m, 0x9a6a4a, { k: z.k * 0.6 }); for (let k = 0; k < 4; k++) z.kreis(fx + fw * (0.1 + k * 0.27), fy + 3 * m, 5 * m, 5 * m, [0xe0584a, 0xf2c14e, 0xf08aa0][(k + i) % 3], { k: 0, n: 8 }); }
  }
  return kamin;
}

export function baue(b, opt = {}) {
  const dunst = 0xcfe8f0, kf = 0x2a2430;
  const sH = schicht(0, 0), zH = new Zeichnung({ k: 0 }); himmel(zH, [[520, 0xe4f4f2], [1000, 0xa9d9ee], [1920, 0x5aaee0]]); sH.plus(zH);
  const sW = schicht(2, 0.08);
  const wolken = [0, 1, 2, 3].map((i) => { const z = new Zeichnung({ k: 3.5, kf: 0x8fb4cc }); wolke(z, 0, 0, 460 - i * 70, 170 - i * 26, 0xffffff, 11 + i, { sf: 0xd8e8f2, n: 7 }); const m = sW.plus(z); m.position.y = 1700 - i * 210 + (i % 2) * 60; return m; });

  // ---- Fern: Meer, Hügel, Hochplateau mit Palast, Kolosseum
  const sF = schicht(10, 0.2), zF = new Zeichnung({ k: 3.5, kf: mixHex(kf, dunst, 0.45), dunst, dk: 0.42 });
  zF.fre(XA, 560, XB - XA, 150, 0x6ab0d8, { hex2: 0x9fd0e6, v0: 560, v1: 710 }); for (let i = 0; i < 14; i++) zF.fre(XA + i * 210 + 80 * zuf(i, 2), 590 + 100 * zuf(i, 4), 90, 3, 0xe8f8ff);
  zF.k_(chaikin([[XA, 700], [-100, 780], [200, 760], [480, 820], [760, 770], [XB, 700], [XB, 300], [XA, 300]], 2), 0x9cc48a, { s: 8 });
  zF.k_(chaikin([[880, 640], [900, 1000], [960, 1130], [1020, 1160], [1480, 1160], [1560, 1100], [1600, 900], [1680, 640]], 1), 0xcdb89a, { s: 16 });       // Hochplateau
  for (const x of [960, 1100, 1260, 1420]) zF.linie([[x, 1150], [x + 16, 900], [x - 8, 700]], 3, 0xa8926e);
  zF.re(1100, 1160, 300, 80, 0xf2e8d2, { s: 6 }); for (const x of [1100, 1250, 1400]) { zF.re(x - 22, 1160, 44, 130, 0xf2e8d2, { s: 4 }); zF.k_([[x - 30, 1290], [x + 30, 1290], [x, 1360]], DACH[0], { k: 3 }); }
  for (let x = 1130; x < 1390; x += 44) zF.fre(x, 1180, 16, 30, 0x7a8a9a);
  // Kolosseum auf dem Hügel links
  const KX = 300, KY = 930, KW = 230;
  zF.k_(chaikin([[-260, 700], [-60, 880], [140, 940], [460, 940], [640, 860], [820, 700]], 2), 0xa8cc92, { s: 8 });
  zF.k_(chaikin([[KX - KW, KY], [KX - KW, KY + 210], [KX - KW * 0.6, KY + 250], [KX + KW * 0.6, KY + 250], [KX + KW, KY + 210], [KX + KW, KY]], 2), 0xe8d8b8, { s: 12 });
  zF.f(ellipse(KX, KY + 232, KW * 0.86, 24), 0xa8926e);
  for (let r = 0; r < 3; r++) for (let c = -5; c <= 5; c++) { const cx = KX + Math.sin(c * 0.27) * KW * 0.98, wq = 26 * Math.cos(c * 0.27), y = KY + 16 + r * 68; zF.f(chaikin([[cx - wq / 2, y], [cx - wq / 2, y + 30], [cx, y + 46], [cx + wq / 2, y + 30], [cx + wq / 2, y]], 1), 0x8a7458); }
  for (let r = 1; r < 3; r++) zF.linie([[KX - KW, KY + r * 68], [KX, KY + r * 68 - 8], [KX + KW, KY + r * 68]], 3, 0xb8a480);
  sF.plus(zF);
  const fahnenPos = [[KX - 200, KY + 236], [KX - 70, KY + 252], [KX + 70, KY + 252], [KX + 200, KY + 236], [1100, 1360], [1250, 1360], [1400, 1360]];
  const fahnen = new Schwarm(new Zeichnung({ k: 2.2, kf: mixHex(kf, dunst, 0.45), dunst, dk: 0.3 }).fre(-1.5, 0, 3, 62, 0x6a5a50).k_([[1, 60], [46, 52], [1, 40]], 0xd8483c), fahnenPos.length); sF.plus(fahnen);

  // ---- Mittelgrund: Stadt am Hang (Mitte niedrig → Platz für den Riesen)
  const sM = schicht(24, 0.5), zM = new Zeichnung({ k: 4, kf: mixHex(kf, dunst, 0.18), dunst, dk: 0.2 });
  const hang = (x) => 560 + 190 * ((x - 620) / 700) ** 2;
  const kamine = [], W = wuerfel(4);
  for (let r = 2; r >= 0; r--) for (let i = 0; i < 15; i++) {
    const x = -420 + i * 160 + r * 55 + W(-12, 12), w = W(130, 180), yb = hang(x + w / 2) - 60 + r * 105 - Math.abs(x - 620) * 0.02, h = W(150, 250) * (0.8 + Math.abs(x + w / 2 - 620) / 1400);
    if (r === 2 && Math.abs(x + w / 2 - 640) < 330) continue;            // hinterste Reihe in der Mitte offen
    const k = haus(zM, x, yb, w, h, i + r * 5, { m: 0.8 }); if (k && (i + r) % 3 === 0) kamine.push(k);
  }
  // Glockenturm + Windmühle
  zM.re(120, hang(140) + 60, 90, 520, WAND[2], { s: 8 }); zM.k_(chaikin([[150, hang(140) + 470], [150, hang(140) + 530], [165, hang(140) + 548], [180, hang(140) + 530], [180, hang(140) + 470]], 1), 0x5a5460, { k: 3 }); zM.k_([[104, hang(140) + 580], [226, hang(140) + 580], [165, hang(140) + 700]], DACH[1], { s: 6 }); zM.kreis(165, hang(140) + 400, 24, 24, 0xfff8e8, { k: 3.5 }); zM.linie([[165, hang(140) + 400], [165, hang(140) + 418]], 3); zM.linie([[165, hang(140) + 400], [177, hang(140) + 400]], 3);
  const MW = [1230, hang(1230) + 420];
  zM.k_([[MW[0] - 70, hang(1230) + 80], [MW[0] + 70, hang(1230) + 80], [MW[0] + 46, MW[1] + 10], [MW[0] - 46, MW[1] + 10]], WAND[0], { s: 8 }); zM.k_([[MW[0] - 56, MW[1] + 10], [MW[0] + 56, MW[1] + 10], [MW[0], MW[1] + 90]], DACH[0], { s: 5 }); zM.re(MW[0] - 16, hang(1230) + 80, 32, 60, 0x7a5a44, { k: 3 });
  zM.k_(gelaende(XA, XB, YA, (x) => hang(x) - 60 + 6 * Math.sin(x * 0.02), 40), 0xd8c8a8);
  sM.plus(zM);
  const mzf = new Zeichnung({ k: 3.5, kf: mixHex(kf, dunst, 0.18), dunst, dk: 0.2 }); for (let i = 0; i < 4; i++) mzf.bei(0, 0, { r: i * Math.PI / 2 }, (q) => { q.fre(-3, 0, 6, 150, 0x6a5a50); q.re(6, 34, 40, 112, 0xf4ead4, { k: 2.5 }); for (let y = 50; y < 140; y += 22) q.fre(6, y, 40, 2, 0xb8a888); }); mzf.kreis(0, 0, 10, 10, 0x6a5a50, { k: 3 });
  const muehle = sM.plus(mzf); muehle.position.set(MW[0], MW[1] - 20, 0);
  const rauch = new Schwarm(new Zeichnung({ k: 2.5, kf: 0x9aa6b4 }).union([ellipse(0, 0, 20, 15, 0, 14), ellipse(15, 9, 14, 11, 0, 12), ellipse(-14, 8, 13, 10, 0, 12), ellipse(2, 17, 12, 9, 0, 12)], 0xf2f2f4).f(ellipse(4, -4, 14, 6, 0, 10), 0xd4dae2), kamine.length * 3); sM.plus(rauch);
  const tauben = new Schwarm(new Zeichnung({ k: 0 }).f(chaikin([[0, 4], [10, 9], [28, 10], [38, 0], [24, 2], [10, -4], [0, -5], [-10, -4], [-24, 2], [-38, 0], [-28, 10], [-10, 9]], 1), 0xf6f6fa).f(chaikin([[0, 4], [10, 9], [28, 10], [38, 0], [24, 2], [10, -4]], 1), 0xc8ccd8), 9); sM.plus(tauben);

  // ---- Nah: große Häuser links und rechts, Brunnen, Leute
  const sN = schicht(36, 0.85), zN = new Zeichnung({ k: 5.5, kf, dunst, dk: 0.04 });
  const k1 = haus(zN, -260, 430, 480, 900, 3, { m: 1.7 }); const k2 = haus(zN, 1240, 430, 520, 1040, 7, { m: 1.8 }); haus(zN, 1010, 430, 240, 420, 5, { m: 1.3 });
  // Balkon links
  zN.re(-40, 860, 240, 16, 0xd8c8b0, { s: 4 }); for (let x = -30; x < 200; x += 28) zN.fre(x, 876, 6, 70, 0x4a4450); zN.re(-40, 944, 240, 10, 0x4a4450, { k: 3 });
  // Brunnen in der Mitte des Platzes
  const BR = [640, 452];
  zN.k_(ellipse(BR[0], BR[1] + 10, 150, 30), 0xcfc4b0); zN.k_([[BR[0] - 150, BR[1] + 10], [BR[0] + 150, BR[1] + 10], [BR[0] + 136, BR[1] + 70], [BR[0] - 136, BR[1] + 70]], 0xdcd2be, { s: 8 }); zN.k_(ellipse(BR[0], BR[1] + 70, 136, 22), 0x8ec8e0);
  zN.re(BR[0] - 14, BR[1] + 70, 28, 110, 0xdcd2be, { s: 4 }); zN.k_(ellipse(BR[0], BR[1] + 184, 62, 13), 0xdcd2be, { s: 4 }); zN.re(BR[0] - 7, BR[1] + 190, 14, 44, 0xdcd2be, { k: 3.5 });
  // Wäscheleine zwischen den nahen Häusern
  const leine = (u) => [220 + u * 790, 1050 - 150 * Math.sin(u * Math.PI) * 0.5 + u * 60];
  const lp = []; for (let u = 0; u <= 1.001; u += 0.05) lp.push(leine(u)); zN.linie(lp, 3, 0x6a6470);
  sN.plus(zN);
  const waescheZ = [0xf4f4f8, 0xe0584a, 0x6aa0d0, 0xf2c14e, 0xf4f4f8, 0x8ac08a].map((hex, i) => new Zeichnung({ k: 3.5, kf }).k_(i % 2 ? [[-24, 0], [24, 0], [28, -70], [-28, -70]] : [[-30, 0], [30, 0], [42, -14], [28, -24], [24, -64], [-24, -64], [-28, -24], [-42, -14]], hex, { s: 4 }));
  const waesche = waescheZ.map((z, i) => { const m = sN.plus(z), p = leine(0.12 + i * 0.15); m.position.set(p[0], p[1], 0); return m; });
  const wasser = new Schwarm(new Zeichnung({ k: 0 }).f(chaikin([[-5, 0], [5, 0], [8, -30], [0, -44], [-8, -30]], 1), 0xcfeeff, { a: 0.9 }), 16); sN.plus(wasser);
  const markisen = [[-150, 600, 0xd8483c], [1380, 620, 0x4a7a9a]].map(([x, y, hex]) => { const z = new Zeichnung({ k: 5, kf }); z.k_([[-120, 0], [120, 0], [150, -70], [-150, -70]], hex, { s: 6 }); for (let i = -2; i <= 2; i += 2) z.f([[i * 48 - 24, 0], [i * 48 + 24, 0], [i * 60 + 30, -70], [i * 60 - 30, -70]], 0xf4ead4); for (let i = -3; i < 3; i++) z.k_([[i * 50, -70], [i * 50 + 50, -70], [i * 50 + 25, -92]], i % 2 ? hex : 0xf4ead4, { k: 3 }); const m = sN.plus(z); m.position.set(x + 120, y + 70, 0); return m; });
  const leute = [
    statist(b.stil, 'dorf_a', { massstab: 0.15, ebene: 37, parallaxe: 0.85, seed: 5, aendern: { hut: { art: 'strohhut', farbe: 0xe8d8a0, band: 0x9a4a3a }, oben: { art: 'hemd', farbe: 0xe8e2d0, knoepfe: 0x6a4a2c, aermel: 'kurz' }, unten: { art: 'lang', farbe: 0x4a6a8a } } }),
    statist(b.stil, 'dorf_b', { massstab: 0.15, ebene: 38, parallaxe: 0.85, seed: 6, aendern: { oben: { art: 'kleid', farbe: 0xd0584a, kragen: 0xe8e2d0, saum: 0xe8e2d0, rock: { bis: 330, weit: 204, farbe: 0xd0584a, schuerze: 0xe8e2d0 } }, unten: { art: 'rock', farbe: 0xd0584a, bis: 330, weit: 204, schuerze: 0xe8e2d0 } } }),
    statist(b.stil, 'schueler_c', { massstab: 0.15, ebene: 39, parallaxe: 0.85, seed: 7, aendern: { oben: { art: 'tshirt', farbe: 0xf2c14e, kragen: 0xc99a2e, bis: 836 }, guertel: null, unten: { art: 'lang', farbe: 0x4a4450 }, zubehoer: [] } }),
  ];

  // ---- Boden: Pflasterplatz
  const sB = schicht(40, 1), zB = new Zeichnung({ k: 6, kf });
  const pf = 0xd9c9aa, pfD = 0xb8a584;
  zB.k_(gelaende(XA, XB, YA, () => 440, 200), pf); zB.fre(XA, YA, XB - XA, 150 - YA, pf, { hex2: pfD, v0: 150, v1: -250 });
  for (let r = 0; r < 9; r++) { const y = 440 - 440 * ((r + 1) / 9) ** 1.6, y0 = 440 - 440 * (r / 9) ** 1.6; zB.fre(XA, y, XB - XA, 2.5 + r * 0.4, pfD); for (let c = 0; c < 40; c++) { const x = XA + c * (60 + r * 16) + (r % 2) * (30 + r * 8); zB.fre(x, y, 2.5 + r * 0.3, y0 - y, pfD); } }
  for (const [x, y, s] of [[90, 400, 1], [1010, 410, 0.9], [1500, 380, 1.1]]) { zB.f(ellipse(x + 24, y - 4, 60 * s, 10), pfD, { m: 1 }); zB.k_([[x - 34 * s, y], [x + 34 * s, y], [x + 44 * s, y + 66 * s], [x - 44 * s, y + 66 * s]], 0xc8724e, { s: 5 }); zB.union([ellipse(x - 24 * s, y + 92 * s, 30 * s, 26 * s), ellipse(x + 22 * s, y + 96 * s, 32 * s, 28 * s), ellipse(x, y + 120 * s, 30 * s, 26 * s)], 0x6a9a5a); for (let k = 0; k < 6; k++) zB.kreis(x + (zuf(k, x) - 0.5) * 80 * s, y + (86 + 46 * zuf(k, x + 1)) * s, 8 * s, 8 * s, [0xe0584a, 0xf2c14e, 0xf08aa0][k % 3], { k: 2.5, n: 10 }); }
  // Laterne
  zB.f(ellipse(880, 430, 50, 8), pfD, { m: 1 }); zB.re(848, 428, 24, 20, 0x3a3440, { k: 4 }); zB.re(855, 448, 10, 380, 0x3a3440, { k: 4 }); zB.k_([[840, 828], [880, 828], [888, 890], [832, 890]], 0xfff0b8, { k: 4 }); zB.k_([[826, 890], [894, 890], [860, 924]], 0x3a3440, { k: 4 });
  sB.plus(zB);
  const blueten = new Schwarm(new Zeichnung({ k: 0 }).f(chaikin([[-9, 0], [0, 6], [9, 0], [0, -6]], 1), 0xe85a6a), 28); sB.plus(blueten);

  return {
    schichten: [sH, sW, sF, sM, sN, ...leute.map((l) => l.schicht), sB], boden: 380, breite: 1700, hoehe: 2500,
    anker: { boden_mitte: [540, 380], riese: [640, 700], riese_kopf: [640, 1750], kolosseum: [KX, KY], plateau: [1250, 1160], brunnen: BR, laterne: [860, 428], balkon: [80, 876] },
    zeichne(t) {
      wolken.forEach((m, i) => { m.position.x = -350 + bruch(t * (0.014 + i * 0.005) + i * 0.29) * 2500; });
      fahnen.setze((i) => ({ x: fahnenPos[i][0], y: fahnenPos[i][1], sx: 1 + 0.25 * Math.sin(t * 7 + i * 2), r: 0.1 * Math.sin(t * 5 + i) }));
      muehle.rotation.z = -t * 0.7;
      rauch.setze((j) => { const k = kamine[Math.floor(j / 3)], u = bruch(t * 0.16 + (j % 3) / 3 + zuf(j, 3) * 0.08); return { x: k[0] + 70 * u * u + 8 * Math.sin(u * 7 + j), y: k[1] + 8 + u * 200, s: 0.45 + 1.1 * u, r: 0.3 * Math.sin(u * 3 + j), a: klemme((1 - u) * 2.5) * klemme(u * 8) }; });
      tauben.setze((i) => { const g = i < 5, u = bruch(t * (g ? 0.06 : 0.045) + (g ? 0 : 0.5)), x = g ? -200 + u * 2100 : 1900 - u * 2100; return { x: x + (zuf(i, 1) - 0.5) * 260, y: (g ? 1250 : 1500) + (zuf(i, 2) - 0.5) * 160 + 70 * Math.sin(u * 8 + i), s: 0.55 + 0.3 * zuf(i, 3), sy: 0.3 + Math.abs(Math.sin(t * 10 + i * 2)), sx: g ? -1 : 1 }; });
      waesche.forEach((m, i) => { m.rotation.z = 0.16 * Math.sin(t * 2.1 + i * 1.1) + 0.05 * Math.sin(t * 5.3 + i); m.scale.x = 1 + 0.06 * Math.sin(t * 3 + i); });
      wasser.setze((i) => { const u = bruch(t * 0.9 + i / 16), a = (i % 8) / 8 * TAU, r = 70 * u; return { x: BR[0] + Math.cos(a) * r, y: BR[1] + 236 - 150 * u * u + 30 * u, r: Math.cos(a) * u * 1.2, s: 0.6 + 0.6 * u, a: 1 - u * 0.6 }; });
      markisen.forEach((m, i) => { m.scale.y = 1 + 0.05 * Math.sin(t * 2.3 + i * 2); m.rotation.z = 0.012 * Math.sin(t * 1.7 + i); });
      leute[0].pendel(t, { x0: -80, x1: 470, y: 448, pause: 2.6, pose: 'zeigen' }); leute[1].pendel(t, { x0: 1260, x1: 800, y: 456, pause: 3, phase: 0.2 }); leute[2].pendel(t, { x0: 980, x1: 1480, y: 464, pause: 2, phase: 0.55, pose: 'arme_verschraenkt' });
      blueten.setze((i) => { const u = bruch(t * (0.05 + 0.04 * zuf(i, 1)) + zuf(i, 2)); return { x: -300 + 2200 * zuf(i, 3) + u * 500 + 40 * Math.sin(u * 9 + i), y: 1700 * zuf(i, 4) + 300 - u * 320 + 40 * Math.sin(u * 6 + i * 2), r: u * 14 + i, sy: 0.3 + 0.7 * Math.abs(Math.sin(u * 25 + i)), s: 0.7 + 0.8 * zuf(i, 5), a: Math.sin(u * Math.PI) }; });
    },
  };
}
