// germa_hof.js – Trainingshof auf dem Schneckenschiff direkt vor der Germa-Burg: Steinpflaster (mit Gold-Ring im Boden),
// hohe Burgmauer mit großem Tor (zwei Flügel, Eisenbänder, Ringgriffe), „66“-Wappen über dem Tor, Türme dahinter,
// Fackeln links und rechts vom Tor, Bannerständer mit „66“, Trainingspuppen, Waffenständer, Feuerschale,
// rechts Zinnenbrüstung mit Blick aufs Meer und auf zwei ferne Schneckenschiffe. Kühl und etwas bedrohlich, Fackel-Orange als Gegenfarbe.
// Optionen: keine.   Empfohlener Figuren-Maßstab: 0.5 (Erwachsener 800 px; Tor ≈ 1,2 × Figur), boden = 430.
// Anker: p1 … p5 (fünf Stehplätze nebeneinander, links → rechts), mitte, tor (Schwelle), tor_mitte, bruestung (Platz an der Brüstung),
//        puppe (Fuß der Trainingspuppe), feuerschale, banner
// Vor Figuren liegt nur Ebene 84 (dunkle Zinnen ganz unten in den Ecken, y < 250). Alles andere Ebene ≤ 40.
// Bewegt: Fackel- und Feuerschalen-Flammen flackern, Lichthöfe pulsieren, Rauch steigt, Banner und Turmfahnen wehen,
//         Wolken ziehen, Möwen fliegen, Wellen wogen, ferne Schneckenschiffe schaukeln (Fühler, Fahnen, Rauch).
import { Ort, himmel, wolkenZug, voegel, wellen, rauch, fahne, fass, kiste, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { schneckenschiff, z66, zinnen, steine, turm, NAVY, GOLD, LICHTF } from './germa_flotte.js';

const FL = chaikin([[-0.3, 0], [-0.34, 0.3], [-0.12, 0.55], [-0.16, 0.8], [0.04, 1.0], [0.06, 0.7], [0.22, 0.5], [0.3, 0.25], [0.26, 0]], 2);
/** Feuer: Lichthof + 3 flackernde Flammen. (x, y) = Fuß der Flamme, g = Höhe. */
function feuer(ort, s, x, y, g, ph = 0, hofR = 3.4) {
  const hof = s.maler({ kontur: 0 });
  hof.flach(ellipse(0, 0, 1, 1, 0, 30), 0xffb050, { alpha: 0.13 }); hof.flach(ellipse(0, 0, 0.6, 0.6, 0, 26), 0xffd070, { alpha: 0.18 });
  hof.mesh.position.set(x, y + g * 0.5, 0);
  const fl = [-0.3, 0.26, 0].map((dx, i) => {
    const m = s.maler({ kontur: 0 }), k = i === 2 ? 1 : 0.7;
    for (const [sc, hex] of [[1.16, 0x7a2410], [1, 0xf08a2c], [0.66, 0xffd35a], [0.36, 0xfff3c0]]) m.flach(FL.map(([a, b]) => [a * sc, b * sc]), hex);
    m.mesh.position.set(x + dx * g * 0.6, y, 0);
    return { m, k, i };
  });
  ort.jeBild((t) => {
    const p = g * hofR * (1 + 0.1 * Math.sin(t * 9 + ph) + 0.06 * Math.sin(t * 21 + ph * 2)); hof.mesh.scale.set(p, p, 1);
    for (const { m, k, i } of fl) { const a = i * 2.1 + ph; m.mesh.scale.set(g * k * (1 + 0.16 * Math.sin(t * 13 + a)), g * k * (1 + 0.2 * Math.sin(t * 9.3 + a * 0.8) + 0.1 * Math.sin(t * 23 + a)), 1); m.mesh.rotation.z = 0.14 * Math.sin(t * 6.1 + a * 1.6); }
  });
}

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2200, hoehe: 2900, boden: 430 });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, HY = 1100, rz = zufall(166);
  const W = 0x8493b2, WD = 0x64749a, FU = 0x4a587c, STEIN_H = 0xb2bdd2, HOLZ = 0x6a4a36, EISEN = 0x343c52;
  // Himmel: dunkleres Stahlblau, schwere Wolken
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, HY - 200, 2700, [0xdfe7ee, 0xbccce0, 0x94acce, 0x7190bc, 0x5674a6, 0x435c90]);
  wolkenZug(ort, ort.schicht(3, 0.1), [{ x: 500, y: 1500, b: 560, h: 130, v: 14, seed: 2 }, { x: 1250, y: 1330, b: 420, h: 96, v: 19, seed: 5 }, { x: 900, y: 1820, b: 620, h: 150, v: 11, seed: 7 }, { x: -200, y: 1960, b: 520, h: 120, v: 16, seed: 9 }, { x: 1600, y: 1700, b: 480, h: 110, v: 13, seed: 11 }, { x: 200, y: 2250, b: 600, h: 140, v: 12, seed: 4 }, { x: 1100, y: 2400, b: 520, h: 120, v: 15, seed: 13 }],
    { kontur: 2.5, farbe: 0xe6ecf3, schattenFarbe: 0x8a9cbc });
  voegel(ort, ort.schicht(6, 0.2), { n: 6, y0: 1250, y1: 1750, groesse: 24, v: 70, kontur: 2, seed: 18 });
  // Meer rechts hinter der Brüstung, ferne Schneckenschiffe
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 2.5 });
  m1.rechteck(X0, 300, X1 - X0, HY - 300, 0x6a94bc, { kontur: 2.5 });
  m1.wiege((x) => [16, 0, x * 0.03, 1.7]);
  for (let i = 0; i < 70; i++) { const y = HY - 12 - rz() * rz() * 240, x = X0 + rz() * (X1 - X0), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : 0x47709f); }
  m1.wiege(null);
  schneckenschiff(ort, s1, 965, HY - 62, 0.2, { dunst: [0xc9d8e8, 0.32], kontur: 2.5, rauchN: 5 });
  schneckenschiff(ort, s1, 1420, HY - 40, 0.13, { dunst: [0xc9d8e8, 0.42], kontur: 2, rauchN: 4 });
  schneckenschiff(ort, s1, 1790, HY - 62, 0.22, { dunst: [0xc9d8e8, 0.32], kontur: 2.5, rauchN: 5 });
  wellen(s1.maler({ kontur: 3 }), X0, X1, HY - 76, 0x47709f, { amp: 12, len: 170, yU: 300, freq: 1.3, phase: 1, seed: 3 });

  // Türme der Burg hinter der Mauer
  const s2 = ort.schicht(20, 0.92), m2 = s2.maler({ kontur: 4.5, dunst: [0xa8bcd8, 0.14] });
  const bt = turm(m2, 330, 1400, 460, 720, 520, { wand: W, fenster: [0.62] });
  turm(m2, -40, 1300, 250, 640, 420, { wand: W, fenster: [0.7, 0.9] }); turm(m2, 640, 1300, 220, 560, 380, { wand: W, fenster: [0.7, 0.9] }); turm(m2, -520, 1200, 300, 800, 460, { wand: W, fenster: [0.6, 0.85] });
  for (const [x, y] of [[-40, 2420], [640, 2300]]) { m2.rechteck(x - 6, y - 20, 12, 150, EISEN, { kontur: 3 }); const fw = fahne(m2, x + 6, y + 126, 150, 80, NAVY, { kontur: 3.5, phase: x }); m2.wiege(fw); z66(m2, x + 81, y + 62, 46, GOLD, 8); m2.wiege(null); }

  // ---- Burgmauer mit Tor, Boden ----
  const s3 = ort.schicht(30, 1), m = s3.maler({ kontur: 5 }), ME = 720, MT = 1640, GX = 330, GB = 180, GY = 1250, GS = 1460;
  m.rechteck(X0, 520, ME - X0, MT - 520, W, {});
  for (let i = 0; i < 46; i++) { const x = X0 + Math.floor(rz() * 14) * 190 + (i % 2) * 95, y = 580 + Math.floor(rz() * 12) * 88; if (x + 190 < ME) m.flach(R(x, y, x + 190, y + 88), i % 3 ? heller(W, 0.1) : dunkler(W, 0.12)); }
  steine(m, X0, 580, ME - X0, MT - 580, 190, 88, FU, 3.5, 4);
  m.flach(R(X0, MT - 150, ME, MT), dunkler(W, 0.2), { alpha: 0.55 }); m.flach(R(X0, MT - 230, ME, MT - 150), dunkler(W, 0.3), { art: 2 });
  m.flach(R(ME - 70, 520, ME, MT), dunkler(W, 0.3), { art: 2 });
  for (let y = 580, i = 0; y < MT - 40; y += 88, i++) m.rechteck(ME - (i % 2 ? 110 : 70), y, i % 2 ? 110 : 70, 88, STEIN_H, { kontur: 3 });     // Eckquader
  m.rechteck(X0, MT, ME - X0 + 14, 34, STEIN_H, { schatten: 6, gleich: true, schraffur: false }); m.linie([[X0, MT + 10], [ME + 14, MT + 10]], 7, GOLD);
  zinnen(m, ME - 2440, ME + 14, MT + 34, 110, 84, W, { kontur: 5 });
  m.rechteck(X0, 520, ME - X0 + 10, 62, WD, { schatten: 6, gleich: true, schraffur: false }); m.linie([[X0, 572], [ME + 10, 572]], 6, GOLD);     // Sockel
  // Schießscharten mit Licht
  for (const x of [-700, -420, 80, 580]) { m.teil([[x - 16, 1500], [x + 16, 1500], [x + 16, 1590], [x, 1610], [x - 16, 1590]], FU, { kontur: 3.5 }); m.flach([[x - 9, 1506], [x + 9, 1506], [x + 9, 1586], [x, 1600], [x - 9, 1586]], LICHTF); }
  // Tor: Steinbogen, zwei Holzflügel mit Eisenbändern, Nieten, Ringgriffe
  const bogen = (hb, y0, ys, n = 20) => { const p = [[GX - hb, 520]]; for (let i = 0; i <= n; i++) { const a = Math.PI - (Math.PI * i) / n; p.push([GX + Math.cos(a) * hb, y0 + Math.sin(a) * (ys - y0)]); } p.push([GX + hb, 520]); return p; };
  m.teil(bogen(GB + 48, GY, GS + 50), STEIN_H, { schatten: 9, schraffur: false });
  for (let i = 0; i <= 12; i++) { const a = Math.PI - (Math.PI * i) / 12; m.linie([[GX + Math.cos(a) * (GB + 4), GY + Math.sin(a) * (GS - GY + 4)], [GX + Math.cos(a) * (GB + 46), GY + Math.sin(a) * (GS + 48 - GY)]], 3.5, FU); }
  for (let y = 600; y < GY; y += 90) for (const sx of [-1, 1]) m.linie([[GX + sx * (GB + 4), y], [GX + sx * (GB + 46), y]], 3.5, FU);
  m.teil(bogen(GB, GY, GS), HOLZ, { kontur: 5 });
  for (let i = -3; i <= 3; i++) if (i) m.linie([[GX + i * 51, 524], [GX + i * 51, GY + (GS - GY) * Math.sqrt(Math.max(0, 1 - ((i * 51) / GB) ** 2)) - 4]], 3.5, dunkler(HOLZ, 0.4));
  m.flach([[GX + 60, 520], [GX + GB, 520], [GX + GB, GY], [GX + 140, GY + 130], [GX + 60, GY + 190]], dunkler(HOLZ, 0.3), { art: 2 });
  for (const y of [640, 900, 1160]) { m.rechteck(GX - GB, y, 2 * GB, 40, EISEN, { kontur: 3.5 }); for (let x = GX - GB + 24; x < GX + GB; x += 48) m.kreis(x, y + 20, 7, 0x8a94ac, { kontur: 0, n: 8 }); }
  m.linie([[GX, 520], [GX, GS]], 9, 0x1c1a24);
  for (const sx of [-1, 1]) { m.kreis(GX + sx * 44, 950, 20, GOLD, { n: 14, kontur: 3.5 }); m.linie([...ellipse(GX + sx * 44, 898, 30, 36, 0, 20), [GX + sx * 44 + 30, 898]], 16, 0x1c1a24); m.linie([...ellipse(GX + sx * 44, 898, 30, 36, 0, 20), [GX + sx * 44 + 30, 898]], 8, GOLD); }
  m.teil([[GX - 34, 760], [GX + 34, 760], [GX + 34, 840], [GX - 34, 840]], EISEN, { kontur: 3.5 }); m.kreis(GX, 810, 9, 0x12121a, { kontur: 0, n: 10 }); m.flach(R(GX - 4, 776, GX + 4, 808), 0x12121a);      // Schloss
  // Wappen „66“ über dem Tor
  m.teil([[GX - 84, MT - 20], [GX + 84, MT - 20], [GX + 84, MT - 96], [GX, MT - 120], [GX - 84, MT - 96]], NAVY, { schatten: 6, schraffur: false });
  m.linie([[GX - 72, MT - 31], [GX + 72, MT - 31], [GX + 72, MT - 92], [GX, MT - 108], [GX - 72, MT - 92], [GX - 72, MT - 31]], 5, GOLD); z66(m, GX, MT - 90, 50, GOLD, 9);
  // Fackelhalter an der Wand
  const FA = [GX - GB - 96, GX + GB + 96];
  for (const x of FA) { m.rechteck(x - 26, 1010, 52, 70, EISEN, { kontur: 4 }); m.kreis(x, 1045, 9, GOLD, { kontur: 0, n: 8 }); m.teil([[x - 13, 1040], [x + 13, 1040], [x + 20, 1150], [x - 20, 1150]], HOLZ, { kontur: 4 }); m.rechteck(x - 26, 1140, 52, 20, EISEN, { kontur: 4 }); }
  // Brüstung mit Zinnen (Blick aufs Meer)
  m.rechteck(ME + 10, 520, X1 - ME, 270, heller(W, 0.06), { schatten: 8, gleich: true, schraffur: false });
  steine(m, ME + 10, 520, X1 - ME, 270, 170, 68, FU, 3.5, 6);
  m.rechteck(ME + 10, 520, X1 - ME, 50, WD, { kontur: 4 }); m.linie([[ME + 10, 562], [X1, 562]], 6, GOLD);
  for (let x = ME + 84; x < X1; x += 215) { m.rechteck(x, 790, 130, 96, heller(W, 0.14), { schatten: 8, gleich: true, schraffur: 22 }); m.linie([[x + 12, 838], [x + 100, 838]], 3, FU); m.rechteck(x - 8, 880, 146, 16, STEIN_H, { kontur: 4 }); }
  m.rechteck(ME + 10, 776, X1 - ME, 18, STEIN_H, { kontur: 4 });
  // Boden: Steinpflaster in Perspektive
  const VX = 540, VY = 1150, reihen = [520, 480, 428, 362, 278, 170, 30, -150, -390, -900];
  const px = (x0, y) => VX + (x0 - VX) * (VY - y) / (VY - 520);
  m.rechteck(X0 - 400, -900, X1 - X0 + 800, 1420, 0x8a97b2, { kontur: 5 });
  for (let r = 0; r < reihen.length - 1; r++) for (let c = -16; c < 22; c++) { if ((r + c) % 2) continue; const a = c * 170, y0 = reihen[r], y1 = reihen[r + 1]; m.flach([[px(a, y0), y0], [px(a + 170, y0), y0], [px(a + 170, y1), y1], [px(a, y1), y1]], 0x7a88a6); }
  for (const y of reihen) m.linie([[X0 - 400, y], [X1 + 400, y]], 3.5, 0x55627e);
  for (let c = -16; c < 23; c++) m.linie([[px(c * 170, 520), 520], [px(c * 170, -900), -900]], 3.5, 0x55627e);
  m.flach(R(X0, 478, ME + 10, 520), 0x3a4666, { alpha: 0.32 }); m.flach(R(ME + 10, 494, X1, 520), 0x3a4666, { alpha: 0.28 });                       // Schatten am Mauerfuß
  const ring = (rx, ry, w, hex) => m.linie([...ellipse(540, 330, rx, ry, 0, 60), [540 + rx, 330]], w, hex);
  ring(470, 112, 22, NAVY); ring(470, 112, 8, GOLD); ring(380, 90, 6, GOLD);
  for (const x of FA) m.flach(ellipse(x, 474, 170, 34, 0, 28), 0xffb050, { alpha: 0.2 });                                                       // Fackelschein am Boden
  for (const x of FA) feuer(ort, s3, x, 1158, 120, x * 0.01, 1.5);

  // ---- Dinge im Hof (hinter den Figuren) ----
  const s4 = ort.schicht(40, 1), q = s4.maler({ kontur: 4.5 });
  // Bannerständer mit „66“ (Tuch weht)
  const banner = (x) => {
    q.flach(ellipse(x, 512, 70, 13, 0, 20), 0x2a3450, { alpha: 0.3 });
    q.teil([[x - 46, 506], [x + 46, 506], [x + 22, 540], [x - 22, 540]], EISEN, {}); q.rechteck(x - 8, 530, 16, 960, EISEN, {}); q.kreis(x, 1506, 18, GOLD, { n: 14 });
    q.rechteck(x - 82, 1452, 164, 16, GOLD, { kontur: 4 });
    q.wiege((xx, yy) => { const k = (1452 - yy) / 440; return k > 0 ? [16 * k * k, 0, x * 0.01 + yy * 0.004, 1.3] : null; });
    q.teil([[x - 68, 1452], [x + 68, 1452], [x + 68, 1090], [x, 1026], [x - 68, 1090]], NAVY, { schatten: 8, schraffur: false });
    q.linie([[x - 55, 1438], [x + 55, 1438], [x + 55, 1098], [x, 1046], [x - 55, 1098], [x - 55, 1438]], 5, GOLD);
    z66(q, x, 1224, 58, GOLD, 10);
    q.wiege(null);
  };
  banner(760); banner(-330);
  // Trainingspuppe: Pfosten, Querholz, Strohsack-Rumpf mit Zielscheibe, Kopf mit Helm
  const puppe = (x, y, h) => {
    q.flach(ellipse(x, y + 4, h * 0.2, h * 0.026, 0, 20), 0x2a3450, { alpha: 0.3 });
    q.teil([[x - h * 0.17, y - 4], [x + h * 0.17, y - 4], [x + h * 0.05, y + h * 0.07], [x - h * 0.05, y + h * 0.07]], HOLZ, {});
    q.rechteck(x - h * 0.022, y + h * 0.04, h * 0.044, h * 0.5, 0x8a6444, { schatten: 3, gleich: true, schraffur: false });
    q.rechteck(x - h * 0.27, y + h * 0.69, h * 0.54, h * 0.045, 0x8a6444, { schatten: 3, gleich: true, schraffur: false });
    for (const sx of [-1, 1]) { q.teil([[x + sx * h * 0.23, y + h * 0.66], [x + sx * h * 0.31, y + h * 0.64], [x + sx * h * 0.33, y + h * 0.72], [x + sx * h * 0.31, y + h * 0.78], [x + sx * h * 0.23, y + h * 0.76]], 0xd8b45a, { kontur: 3.5 }); q.linie([[x + sx * h * 0.24, y + h * 0.66], [x + sx * h * 0.24, y + h * 0.76]], 5, 0x8a5a30); }
    q.teil([[x - h * 0.13, y + h * 0.4], [x + h * 0.13, y + h * 0.4], [x + h * 0.17, y + h * 0.6], [x + h * 0.15, y + h * 0.8], [x - h * 0.15, y + h * 0.8], [x - h * 0.17, y + h * 0.6]], 0xd9c592, { glatt: 2, schatten: h * 0.018 });
    for (const v of [0.46, 0.76]) q.linie([[x - h * 0.14, y + h * v], [x + h * 0.14, y + h * v]], 5, 0x8a5a30);
    q.kreis(x, y + h * 0.61, h * 0.088, 0xf4f0e6, { n: 22, kontur: 3 }); q.kreis(x, y + h * 0.61, h * 0.058, 0xc23a34, { n: 18, kontur: 0 }); q.kreis(x, y + h * 0.61, h * 0.026, 0xf4f0e6, { n: 12, kontur: 0 });
    q.linien([[[x - h * 0.11, y + h * 0.74], [x - h * 0.03, y + h * 0.69]], [[x + h * 0.04, y + h * 0.5], [x + h * 0.12, y + h * 0.45]], [[x + h * 0.06, y + h * 0.53], [x + h * 0.13, y + h * 0.49]]], 3.5, 0x6a5030);
    q.kreis(x, y + h * 0.89, h * 0.085, 0xd9c592, { n: 20, schatten: h * 0.012, schraffur: false });
    q.linien([[[x - h * 0.045, y + h * 0.9], [x - h * 0.015, y + h * 0.87]], [[x - h * 0.045, y + h * 0.87], [x - h * 0.015, y + h * 0.9]], [[x + h * 0.02, y + h * 0.9], [x + h * 0.05, y + h * 0.87]], [[x + h * 0.02, y + h * 0.87], [x + h * 0.05, y + h * 0.9]]], 4, 0x2a2420);
    q.teil([[x - h * 0.1, y + h * 0.92], [x - h * 0.09, y + h * 0.975], [x, y + h * 1.01], [x + h * 0.09, y + h * 0.975], [x + h * 0.1, y + h * 0.92]], 0x7f8ba6, { glatt: 1, schatten: h * 0.012, schraffur: false });
    q.linie([[x - h * 0.1, y + h * 0.925], [x + h * 0.1, y + h * 0.925]], h * 0.016, GOLD);
    q.linie([[x - h * 0.07, y + h * 0.82], [x + h * 0.07, y + h * 0.82]], h * 0.03, 0xb0402e);                                  // Halstuch
  };
  puppe(1040, 500, 500); puppe(1760, 500, 560); puppe(-110, 500, 560);
  // Waffenständer: Gestell, Speere, Schwerter, Schild
  const staender = (x, y) => {
    q.flach(ellipse(x, y + 2, 190, 16, 0, 20), 0x2a3450, { alpha: 0.3 });
    for (const dx of [-150, 150]) { q.rechteck(x + dx - 12, y, 24, 420, HOLZ, { schatten: 4, gleich: true, schraffur: false }); q.teil([[x + dx - 40, y - 4], [x + dx + 40, y - 4], [x + dx + 14, y + 26], [x + dx - 14, y + 26]], HOLZ, {}); }
    for (let i = 0; i < 4; i++) { const sx = x - 100 + i * 46, top = y + 560 + (i % 2) * 40; q.linie([[sx, y + 8], [sx + 10, top]], 16, 0x15121a); q.linie([[sx, y + 8], [sx + 10, top]], 8, 0x9a7450); q.teil([[sx - 4, top - 6], [sx + 26, top - 6], [sx + 12, top + 84]], 0xc6ccd8, { kontur: 3.5 }); q.rechteck(sx - 2, top - 20, 26, 14, GOLD, { kontur: 3 }); }
    q.rechteck(x - 170, y + 130, 340, 24, 0x8a6444, {}); q.rechteck(x - 170, y + 380, 340, 24, 0x8a6444, {});
    for (const dx of [70, 116]) { q.teil([[x + dx - 9, y + 60], [x + dx, y + 36], [x + dx + 9, y + 60], [x + dx + 9, y + 330], [x + dx - 9, y + 330]], 0xc6ccd8, { kontur: 3.5 }); q.linie([[x + dx, y + 60], [x + dx, y + 326]], 3, 0x8a94ac); q.rechteck(x + dx - 30, y + 330, 60, 14, GOLD, { kontur: 3.5 }); q.rechteck(x + dx - 8, y + 344, 16, 60, 0x3a2c30, { kontur: 3.5 }); q.kreis(x + dx, y + 410, 11, GOLD, { n: 10, kontur: 3 }); }
    q.kreis(x - 40, y + 250, 84, NAVY, { n: 30, schatten: 8, schraffur: false }); q.linie([...ellipse(x - 40, y + 250, 68, 68, 0, 30), [x + 28, y + 250]], 6, GOLD); z66(q, x - 40, y + 224, 52, GOLD, 9);
  };
  staender(1500, 500); staender(-620, 500);
  // Feuerschale auf Dreibein, Fässer, Kisten
  const FSX = 1240;
  q.flach(ellipse(FSX, 500, 80, 12, 0, 20), 0x2a3450, { alpha: 0.3 });
  for (const dx of [-56, 0, 56]) q.linie([[FSX + dx, 498], [FSX + dx * 0.3, 700]], 12, EISEN);
  q.teil([[FSX - 90, 760], [FSX + 90, 760], [FSX + 58, 690], [FSX - 58, 690]], EISEN, { glatt: 1, schatten: 5, schraffur: false }); q.rechteck(FSX - 98, 754, 196, 16, 0x4a546c, {});
  for (let i = 0; i < 7; i++) q.kreis(FSX - 66 + i * 22, 772 + (i % 2) * 6, 13, i % 2 ? 0xe86a2c : 0x8a2a1c, { n: 10, kontur: 2.5 });
  fass(q, 1960, 496, 150, 210, { holz: 0x8a6444 }); kiste(q, 2100, 496, 150, 130, {}); fass(q, -460, 496, 150, 210, {}); kiste(q, -850, 496, 170, 150, { holz: 0xa07850 });
  q.flach(ellipse(FSX, 470, 200, 36, 0, 28), 0xffb050, { alpha: 0.2 });
  feuer(ort, s4, FSX, 772, 150, 2, 1.4);
  rauch(ort, s4, FSX, 930, { groesse: 0.8, hoehe: 520, drift: 120, dauer: 6, n: 6, farbe: 0xb8bfd0 });

  // ---- Vordergrund: dunkle Zinnen unten in den Ecken ----
  const s5 = ort.schicht(84, 1.15), v = s5.maler({ kontur: 6 }), VD = 0x3f4b6c;
  v.rechteck(X0 - 300, -1200, X1 - X0 + 600, 1290, VD, {}); steine(v, X0 - 300, -1200, X1 - X0 + 600, 1290, 260, 100, 0x2c3654, 4, 8);
  for (const x of [-560, -150, 960, 1370, 1780, -970]) { v.rechteck(x, 90, 250, 150, VD, { schatten: 10, gleich: true, schraffur: 30 }); v.linie([[x + 20, 160], [x + 190, 160]], 4, 0x2c3654); v.rechteck(x - 12, 232, 274, 22, 0x56648a, {}); }
  v.linie([[X0 - 300, 80], [X1 + 300, 80]], 8, GOLD);

  const P = (x) => [x, 430];
  return ort.fertig({ p1: P(150), p2: P(345), p3: P(540), p4: P(735), p5: P(930), mitte: P(540), tor: [GX, 520], tor_mitte: [GX, 950], bruestung: [920, 520], puppe: [1040, 500], feuerschale: [FSX, 500], banner: [760, 1224], burgturm: bt });
}
