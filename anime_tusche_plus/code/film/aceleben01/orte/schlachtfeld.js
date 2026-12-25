// schlachtfeld.js – Marineford-Hügel: zerborstenes Schlachtfeld, rotgrauer Himmel, Rauchsäulen, Glut, Ruinen, zerbrochene Marineflaggen und Schiffe am Horizont. (ruffygeboren01, T1)
// boden = 400. Anker: mitte [540,400], hang [300,430], kuppe [820,430], flagge [1100,700]. Bewegung: Rauch steigt, Funken/Asche fallen, Flaggenreste flattern, Wolken ziehen.
import { Ort, himmel, wolkenZug, voegel, huegel, rauch, treiben, stein, fahne, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2400, hoehe: 2600, boden: 400 });
  const X0 = ort.x0 - 100, X1 = ort.x1 + 100, DU = 0xb8888a, rz = zufall(71);
  const s0 = ort.schicht(0, 0.08), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 800, 2600, [0xf2a070, 0xd8806a, 0xb4686e, 0x8a5870, 0x5a4660, 0x3a3250]);
  m0.flach(ellipse(380, 1160, 200, 200, 0, 40), 0xffd8a0, { alpha: 0.3 }); m0.flach(ellipse(380, 1160, 110, 110, 0, 40), 0xffe6b8);
  wolkenZug(ort, ort.schicht(3, 0.14), [{ x: -100, y: 1900, b: 600, h: 140, v: 10, seed: 2 }, { x: 900, y: 1600, b: 700, h: 150, v: 14, seed: 5 }, { x: 1700, y: 2060, b: 520, h: 120, v: 9, seed: 7 }], { farbe: 0x6a4a62, schattenFarbe: 0x3a2a48, kontur: 2.5 });
  // Horizont: Meer + Schiffe + Festungsruine
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 2.5, dunst: [DU, 0.4] });
  m1.rechteck(X0, 420, X1 - X0, 480, 0x6a5a78, {});
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = 480 + rz() * 400; m1.linie([[x, y], [x + 30 + rz() * 50, y]], 3, 0x8a6a88); }
  for (const x of [300, 780, 1300, 1900]) { m1.teil([[x - 80, 900], [x + 80, 900], [x + 60, 860], [x - 60, 860]], 0x3a2e40, { kontur: 2.5 }); m1.linie([[x, 900], [x, 1060]], 4, 0x2a2230); m1.teil([[x + 4, 1060], [x + 4, 920], [x + 60, 900]], 0x8a7a88, { kontur: 2 }); }
  m1.teil([[1100, 900], [1100, 1180], [1180, 1230], [1260, 1180], [1260, 1300], [1340, 1300], [1340, 900]], 0x4a3a52, { kontur: 3 });
  // Hügel
  const s2 = ort.schicht(20, 0.6), m2 = s2.maler({ kontur: 3, dunst: [DU, 0.22] });
  huegel(m2, (x) => 640 + 180 * Math.sin(x * 0.0026 + 1) + 40 * Math.sin(x * 0.011), X0, X1, 300, 0x6a5a56);
  for (let i = 0; i < 10; i++) { const x = X0 + 150 + i * 230 + rz() * 80, y = 640 + 180 * Math.sin(x * 0.0026 + 1) + 40 * Math.sin(x * 0.011); m2.rechteck(x - 8, y, 16, 120, 0x3a2e38, { kontur: 2.5 }); m2.teil([[x + 8, y + 120], [x + 8, y + 70], [x + 70, y + 100]], 0xd8d4d0, { kontur: 2 }); }
  rauch(ort, ort.schicht(22, 0.6), 700, 780, { groesse: 1.4, hoehe: 900, drift: 120, dauer: 9, n: 7, farbe: 0x5a4a54 });
  rauch(ort, ort.schicht(22, 0.6), 1500, 760, { groesse: 1.6, hoehe: 1000, drift: -100, dauer: 11, n: 7, farbe: 0x4a3c48 });
  // Boden: Asche, Krater, Geröll, Waffen
  const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 4 });
  const gf = (x) => 436 + 20 * Math.sin(x * 0.005) + 10 * Math.sin(x * 0.017);
  huegel(m3, gf, X0, X1, -500, 0x6e6058, { kontur: 3.5 });
  m3.flach([[X0, gf(X0) - 70], [X1, gf(X1) - 70], [X1, gf(X1) - 28], [X0, gf(X0) - 28]], 0x5a4c46, { art: 2 });
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = -250 + rz() * 560; m3.linie([[x, y], [x + 16 + rz() * 30, y + 2]], 3, 0x8a7a70); }
  for (const [x, y, w] of [[60, 250, 120], [460, 330, 80], [980, 280, 140], [1300, 360, 70], [1620, 300, 110], [2060, 330, 90]]) stein(m3, x, y, w, w * 0.62, 0x867a72, { kontur: 3 });
  for (const [x, a] of [[260, 0.3], [700, -0.4], [1200, 0.2], [1760, -0.25]]) { m3.linie([[x, 380], [x + Math.sin(a) * 260, 380 + Math.cos(a) * 260]], 9, 0xb8b4b0); m3.linie([[x - 24, 400], [x + 24, 400]], 10, 0x7a5a3a); }
  m3.rechteck(1040, 430, 18, 380, 0x4a3a30, { kontur: 3 });
  const s4 = ort.schicht(40, 1), m4 = s4.maler({ kontur: 3 });
  fahne(m4, 1058, 800, 150, 90, 0xdcd6d0, { kontur: 3, amp: 18 }); m4.teil([[1066, 770], [1190, 770], [1190, 800], [1066, 800]], 0x2f4f8a, { kontur: 2 });
  treiben(ort, ort.schicht(88, 1.1), { n: 14, bereich: [ort.x0, 200, ort.x1, 1800], farben: [0xff9a3c, 0xffc860, 0x6a5a58], groesse: 12, v: 60, fall: -30, seed: 5 });
  return ort.fertig({ mitte: [540, 400], hang: [300, 430], kuppe: [820, 430], flagge: [1100, 700] });
}
