// t3_rusukaina.js – Insel Rusukaina (T3): roter Himmel, rauchender Vulkan mit Lava-Glut, Dschungel, Felsboden, Glutfunken. boden = 400.
// opt.nacht (0..1) dunkelt nicht ab; Anker: mitte, links [200,400], rechts [1500,400]. ort.zeichne(t) pro Bild.
import { Ort, himmel, wolkenZug, huegel, baum, stein, bueschel, treiben, rauch, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2400, hoehe: 2600, boden: 400 }), rz = zufall(11);
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150;
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, 500, 2600, [0xf09a5c, 0xd9704e, 0xa8505a, 0x6c3a5c, 0x3c2a52]);
  m0.flach(ellipse(300, 1500, 150, 150, 0, 40), 0xffe6a8, { kontur: 0, alpha: 0.9 });
  wolkenZug(ort, ort.schicht(3, 0.1), [{ x: 100, y: 1700, b: 520, h: 60, v: 14, seed: 2 }, { x: 1300, y: 1500, b: 600, h: 70, v: 11, seed: 6 }], { farbe: 0x8a5068, schattenFarbe: 0x5c3a58, kontur: 2.5 });
  // Vulkan (fern): Kegel mit Krater, Lava-Streifen, Rauch
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 3, dunst: [0x6a3a52, 0.35] });
  m1.teil([[600, 380], [1000, 1250], [1130, 1330], [1260, 1250], [1700, 380]], 0x4a3640, { schatten: 30 });
  m1.flach([[1000, 1250], [1130, 1330], [1260, 1250], [1200, 1200], [1060, 1200]], 0xff7a2a, {});
  for (const [x0, x1] of [[1090, 1010], [1150, 1260], [1130, 1130]]) m1.linie([[x0 - (x0 - 1130) * 0.1, 1270], [x1, 700 + 80 * (x1 % 3)], [x1 + (x1 - 1130) * 0.4, 420]], 9, 0xff6a1c);
  const rs = ort.schicht(11, 0.3); rauch(ort, rs, 1130, 1340, { n: 7, groesse: 3, farbe: 0x5a4650, hoehe: 900, dauer: 9 });
  // Dschungel-Hügel mittig
  const s2 = ort.schicht(20, 0.6), m2 = s2.maler({ kontur: 3, dunst: [0x6a3a52, 0.2] });
  huegel(m2, (x) => 470 + 90 * Math.sin(x * 0.004) + 40 * Math.sin(x * 0.011), X0, X1, 380, 0x2c4a3a, { kontur: 3 });
  for (let i = 0; i < 9; i++) baum(m2, X0 + 200 + i * 300 + rz() * 80, 420, 620 + rz() * 260, 0x2a5a3c, { seed: i + 3, kontur: 3, stamm: 0x4a3426, amp: 8 });
  // Boden: Felsplatte
  const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 3.5 });
  m3.teil([[X0, -800], [X0, 400], [X1, 400], [X1, -800]], 0x6a5048, { schatten: 20 });
  for (let i = 0; i < 40; i++) m3.linie([[X0 + i * 80, 280 + (i % 4) * 50], [X0 + i * 80 + 50, 280 + (i % 4) * 50]], 3, 0x4a3430);
  for (let i = 0; i < 8; i++) stein(m3, X0 + rz() * (X1 - X0), 380 - rz() * 70, 50 + rz() * 70, 36 + rz() * 40, 0x5a4a50, { kontur: 3 });
  // Lava-Risse im Boden (glühend)
  const lv = ort.schicht(31, 1), ml = lv.maler({ kontur: 0 });
  for (let i = 0; i < 6; i++) { const x = X0 + 150 + i * 420; ml.linie([[x, 60], [x + 60, 120], [x + 20, 200], [x + 90, 260]], 8, 0xff6a1c); }
  const s4 = ort.schicht(84, 1.1), m4 = s4.maler({ kontur: 4 });
  for (let i = 0; i < 10; i++) bueschel(m4, X0 + rz() * (X1 - X0), -70 + rz() * 100, 80 + rz() * 60, 0x24503a, { n: 4, kontur: 3, amp: 12 });
  treiben(ort, s4, { n: 22, bereich: [ort.x0, 200, ort.x1, 1500], farben: [0xff9a3a, 0xffd070], groesse: 9, v: 30, fall: 60, seed: 5 });
  ort.jeBild((t) => { lv.gruppe.children.forEach((c) => { void c; }); });
  return ort.fertig({ mitte: [540, 400], links: [200, 400], rechts: [1500, 400] });
}
