// wiese_nacht.js – Hügelwiese bei Nacht: großer Mond, Sterne, hohes Gras, Glühwürmchen, fernes Dojo mit einem Licht.
// Anker: mitte, links, rechts, mond, dojo
// Bewegung: Wolkenschleier ziehen am Mond vorbei, Sterne funkeln, Glühwürmchen schweben und pulsieren, hohes Gras und
// Büschel wiegen deutlich, Baum wiegt, Dojo-Licht flackert, Rauch steigt vom Dojo, Pusteblumen-Samen treiben, Nachtvogel fliegt.
import { Ort, himmel, wolkenZug, voegel, huegel, grasKante, bueschel, baum, dojoHaus, rauch, treiben, gluehwuermchen, sterne, blume, dunkler, heller, mische, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 400 });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, NACHT = 0x1a2850, rz = zufall(9);
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, 600, 2600, [0x34508a, 0x2a4078, 0x223466, 0x1b2a54, 0x152044]);
  sterne(m0, X0, 1000, X1, 2400, 110, { seed: 6 });
  const MO = [770, 1540], MR = 215;
  for (const [f, a] of [[1.9, 0.07], [1.55, 0.1], [1.25, 0.16]]) m0.flach(ellipse(MO[0], MO[1], MR * f, MR * f, 0, 56), 0xcfe0ff, { alpha: a });
  m0.teil(ellipse(MO[0], MO[1], MR, MR, 0, 64), 0xfdf6d4, { kontur: 3.5, konturFarbe: 0x1a2040, schatten: 16, schraffur: 60, schattenFarbe: 0xd8cc9c });
  for (const [dx, dy, r] of [[-70, 60, 38], [40, 90, 22], [80, -30, 46], [-40, -80, 28], [-110, -20, 18], [20, 10, 14], [110, 70, 16]]) { m0.flach(ellipse(MO[0] + dx, MO[1] + dy, r, r * 0.9, 0, 20), 0xe2d8ac); m0.flach(ellipse(MO[0] + dx - r * 0.12, MO[1] + dy + r * 0.12, r * 0.82, r * 0.74, 0, 20), 0xeee6c0); }
  wolkenZug(ort, ort.schicht(3, 0.1), [{ x: 300, y: 1500, b: 520, h: 60, v: 22, seed: 3 }, { x: 1100, y: 1700, b: 420, h: 50, v: 17, seed: 5 }, { x: -200, y: 1900, b: 480, h: 64, v: 26, seed: 8 }, { x: 1500, y: 1350, b: 380, h: 44, v: 20, seed: 2 }],
    { farbe: 0x5a70a8, schattenFarbe: 0x3a4c80, kontur: 2.5 });
  voegel(ort, ort.schicht(5, 0.2), { n: 2, y0: 1250, y1: 1750, groesse: 16, v: 75, farbe: 0x1c2444, spitze: 0x1c2444, schnabel: 0x1c2444, kontur: 0, seed: 4 });

  // ferne Hügel mit Dojo
  const s2 = ort.schicht(10, 0.3), m2 = s2.maler({ kontur: 2.5, dunst: [NACHT, 0.55] });
  const hf = (x) => 900 + 200 * Math.exp(-(((x - 180) / 420) ** 2)) + 40 * Math.sin(x * 0.004);
  huegel(m2, hf, X0, X1, 400, 0x5f8a7a);
  const DJ = [180, hf(180) - 8];
  baum(m2, 20, hf(20) - 5, 190, 0x4f7a6a, { seed: 3, kontur: 2.5, amp: 4 });
  baum(m2, 370, hf(370) - 5, 160, 0x4f7a6a, { seed: 5, kontur: 2.5, amp: 4 });
  dojoHaus(m2, DJ[0], DJ[1], 230, 92, { kontur: 2.2, licht: 0x8a94a8, wand: 0xa8aab4, holz: 0x6a5a56, dach: 0x4a5a78 });
  const ml = s2.maler({ kontur: 2 }), LX = DJ[0] + 230 * 0.17, LY = DJ[1] + 92 * 0.3 + 92 * 0.22;
  ml.flach(ellipse(LX, LY, 70, 70, 0, 24), 0xffd870, { alpha: 0.14 }); ml.flach(ellipse(LX, LY, 42, 42, 0, 20), 0xffd870, { alpha: 0.22 });
  const mf = s2.maler({ kontur: 1.5 }); mf.rechteck(-16, -20, 32, 40, 0xffdc78, { konturFarbe: 0x3a2e28 }); mf.linie([[0, -20], [0, 20]], 2, 0x6a4a34); mf.linie([[-16, 0], [16, 0]], 2, 0x6a4a34);
  mf.mesh.position.set(LX, LY, 0);
  ort.jeBild((t) => { const p = 1 + 0.12 * Math.sin(t * 7.3) * Math.sin(t * 2.9) + 0.05 * Math.sin(t * 13); ml.mesh.position.set(LX * (1 - p), LY * (1 - p), 0); ml.mesh.scale.set(p, p, 1); });
  rauch(ort, s2, DJ[0] - 40, DJ[1] + 235, { groesse: 0.5, hoehe: 260, drift: 110, dauer: 9, n: 6, farbe: 0x7a8ab4, kontur: 2 });
  // mittlerer Hügel
  const s3 = ort.schicht(20, 0.6), m3 = s3.maler({ kontur: 3, dunst: [NACHT, 0.3] });
  const mf3 = (x) => 760 + 90 * Math.sin(x * 0.0032 + 2.2) + 20 * Math.sin(x * 0.011);
  huegel(m3, mf3, X0, X1, 300, 0x3f7a62);
  grasKante(m3, mf3, X0, X1, 0x3f7a62, { h: 46, schritt: 16, tief: 16, kontur: 1.4, amp: 14, konturFarbe: 0x1c3c3a });
  baum(m3, 1180, mf3(1180) - 10, 520, 0x386e5c, { seed: 7, kontur: 3, stamm: 0x4a3e3c, amp: 9 });
  for (let i = 0; i < 30; i++) { const x = X0 + rz() * (X1 - X0), y = mf3(x) - 30 - rz() * 180; bueschel(m3, x, y, 30 + rz() * 20, 0x4a8a6c, { n: 3, kontur: 1.8 }); }
  gluehwuermchen(ort, s3, { n: 9, bereich: [ort.x0, 620, ort.x1, 950], seed: 3 });
  // Wiese vorn
  const s4 = ort.schicht(30, 1), m4 = s4.maler({ kontur: 3.5 });
  const gf = (x) => 560 + 50 * Math.sin(x * 0.003 + 0.6) + 14 * Math.sin(x * 0.012);
  huegel(m4, gf, X0, X1, -500, 0x2f6a56);
  grasKante(m4, gf, X0, X1, 0x2f6a56, { h: 70, schritt: 18, tief: 20, kontur: 2, amp: 22, konturFarbe: 0x12302c });
  for (let i = 0; i < 12; i++) { const y = 480 - i * 62, pl = []; for (let x = X0; x <= X1; x += 80) pl.push([x, y + 30 * Math.sin(x * 0.003 + 0.6 + i * 0.4) + rz() * 6]); m4.linie(pl, 3, i % 2 ? 0x3a7a62 : 0x285c4c, { art: i % 3 === 0 ? 2 : 0 }); }
  for (let i = 0; i < 70; i++) { const x = X0 + rz() * (X1 - X0), y = -250 + rz() * 760; bueschel(m4, x, y, 40 + rz() * 40 + (480 - y) * 0.05, rz() > 0.5 ? 0x3f8468 : 0x276050, { n: 4, kontur: 2.4, amp: 16 }); }
  for (let i = 0; i < 14; i++) { const x = X0 + rz() * (X1 - X0), y = -100 + rz() * 560; blume(m4, x, y, 34, 0xe8eefc, { mitte: 0xf2e08a }); }
  gluehwuermchen(ort, ort.schicht(45, 1), { n: 8, bereich: [ort.x0, 380, ort.x1, 1000], seed: 7 });
  // ganz vorn: hohes Gras
  const s5 = ort.schicht(84, 1.12), m5 = s5.maler({ kontur: 4.5 });
  const vf = (x) => 90 + 40 * Math.sin(x * 0.007) + (Math.abs(x - 540) < 300 ? -120 : Math.min(160, (Math.abs(x - 540) - 300) * 0.5));
  grasKante(m5, vf, X0 - 200, X1 + 200, 0x1c443c, { h: 200, schritt: 30, tief: 700, amp: 40, kontur: 4, freq: 1.2 });
  grasKante(m5, (x) => vf(x) - 90, X0 - 200, X1 + 200, 0x16382f, { h: 150, schritt: 36, tief: 700, amp: 34, kontur: 4, seed: 3, phase: 1.5 });
  gluehwuermchen(ort, s5, { n: 8, bereich: [ort.x0, 150, ort.x1, 900], seed: 11 });
  treiben(ort, s5, { n: 6, bereich: [ort.x0, 300, ort.x1, 1500], farben: [0xdfe8f8, 0xc8d6f0], groesse: 14, v: 70, fall: -12, seed: 6 });
  return ort.fertig({ mitte: [540, 400], links: [260, 400], rechts: [820, 400], mond: MO, dojo: DJ });
}
