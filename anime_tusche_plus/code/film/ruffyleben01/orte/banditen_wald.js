// banditen_wald.js – Wald am Berg Corvo mit Banditen-Hütte (Dadan-Hütte): dichte Bäume in 3 Tiefen, Hütte mit Tür, Lagerfeuer, Stroh, Nebel. (ruffygeboren01, T1)
// boden = 400. Anker: huette_tuer [1250,400], feuer [600,400], mitte [540,400], hang [-200,400]. Bewegung: Laub wiegt, Feuer flackert, Funken, Nebel treibt, Vögel, Blätter.
import { Ort, himmel, wolkenZug, voegel, huegel, grasKante, bueschel, baum, hausJP, rauch, treiben, stein, fass, kiste, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2400, hoehe: 2600, boden: 400 });
  const X0 = ort.x0 - 100, X1 = ort.x1 + 100, DU = 0xc8dccc, rz = zufall(53);
  const s0 = ort.schicht(0, 0.08), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, 900, 2600, [0xe6f0e0, 0xcfe6d6, 0xb4dcd8, 0x9acdd8, 0x86bed4]);
  wolkenZug(ort, ort.schicht(3, 0.14), [{ x: -100, y: 2000, b: 420, h: 100, v: 12, seed: 2 }, { x: 900, y: 1800, b: 480, h: 120, v: 16, seed: 5 }, { x: 1700, y: 2100, b: 380, h: 90, v: 11, seed: 7 }], { kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.2), { n: 5, y0: 1500, y1: 1900, groesse: 22, v: 55, kontur: 2, seed: 12 });
  // ferne Berge und Hänge
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 2.5, dunst: [DU, 0.45] });
  huegel(m1, (x) => 1100 + 260 * Math.sin(x * 0.0021 + 1) + 100 * Math.sin(x * 0.006), X0, X1, 400, 0x7ea890);
  const s2 = ort.schicht(14, 0.5), m2 = s2.maler({ kontur: 3, dunst: [DU, 0.25] });
  huegel(m2, (x) => 760 + 160 * Math.sin(x * 0.003 + 4) + 60 * Math.sin(x * 0.009), X0, X1, 300, 0x5f9a6a);
  for (let i = 0; i < 16; i++) { const x = X0 + 80 + i * 160 + rz() * 60; baum(m2, x, 700 + 150 * Math.sin(x * 0.003 + 4) - 30, 300 + 100 * rz(), i % 2 ? 0x4f8a5a : 0x5a9a60, { seed: i + 3, kontur: 3 }); }
  // Hütte (Mittelgrund rechts)
  const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 4 });
  const BO = 400, gf = (x) => BO + 24 * Math.sin(x * 0.004) + 10 * Math.sin(x * 0.013);
  huegel(m3, gf, X0, X1, -500, 0x7ab062, { kontur: 3.5 });
  m3.flach(ellipse(1300, BO - 6, 400, 24, 0, 24), 0x5c9248);
  const hut = hausJP(m3, 1300, BO + 10, 520, 330, { tuer: 0.0, fenster: [-0.6, 0.6], wand: 0xb68a58, holz: 0x6a4628, dach: 0x6a4a3a, dachH: 220, kontur: 3.5, licht: 0xffdc78 });
  m3.rechteck(1180, BO + 330, 12, 90, 0x6a4628, { kontur: 3 });
  // Lagerfeuer
  const FX = 600, fm = s3.maler({ kontur: 3 });
  for (const [a, b2] of [[-50, 0.3], [50, -0.3]]) fm.linie([[FX + a, BO + 2], [FX + a * 0.1, BO + 30]], 14, 0x6a4628);
  stein(fm, FX - 74, BO, 40, 28, 0x8a867c, { kontur: 3 }); stein(fm, FX + 74, BO, 40, 28, 0x8a867c, { kontur: 3 });
  const f1 = s3.maler({ kontur: 3 }), f2 = s3.maler({ kontur: 0 });
  f1.teil([[-40, 0], [40, 0], [28, 70], [10, 120], [-4, 60], [-18, 100], [-34, 50]], 0xe85a1c, { kontur: 3, glatt: 1 });
  f2.flach([[-24, 0], [24, 0], [14, 56], [0, 84], [-12, 40]], 0xf6c23a);
  const fk = s3.knoten(); fk.position.set(FX, BO + 4, 0); f1.mesh.parent?.remove(f1.mesh); f2.mesh.parent?.remove(f2.mesh); fk.add(f1.mesh); fk.add(f2.mesh);
  ort.jeBild((t) => { const s = 1 + 0.1 * Math.sin(t * 13) + 0.05 * Math.sin(t * 7.3); fk.scale.set(1 + 0.04 * Math.sin(t * 9), s, 1); });
  rauch(ort, s3, FX + 10, BO + 120, { groesse: 0.5, hoehe: 380, drift: 60, dauer: 5, n: 5, farbe: 0xd8d4cc });
  for (const [x, y, w] of [[200, BO - 40, 70], [900, BO - 70, 50]]) stein(m3, x, y, w, w * 0.6, 0x8a867c, { kontur: 3 });
  fass(m3, 1620, BO + 6, 80, 96, { kontur: 3 }); kiste(m3, 1740, BO + 6, 90, 70, { kontur: 3 });
  // Vordergrund: Stämme, Büsche, Blätter
  const s5 = ort.schicht(84, 1.15), m5 = s5.maler({ kontur: 5 });
  for (const [x, w] of [[-260, 140], [2300, 160]]) { m5.teil([[x - w, -400], [x + w, -400], [x + w * 0.7, 2200], [x - w * 0.7, 2200]], 0x6a4a30, { kontur: 5, schatten: 14 }); for (let k = 0; k < 6; k++) m5.linie([[x - w * 0.5 + k * w / 4, -300], [x - w * 0.4 + k * w / 4, 2100]], 3, dunkler(0x6a4a30, 0.4)); }
  grasKante(m5, (x) => -20 + 26 * Math.sin(x * 0.009), X0, X1, 0x5f9a50, { h: 130, schritt: 36, tief: 500, amp: 24, kontur: 4 });
  treiben(ort, ort.schicht(86, 1.1), { n: 8, bereich: [ort.x0, 200, ort.x1, 1700], farben: [0x86b86a, 0xa9c86a, 0xd8b45a], groesse: 20, v: 80, fall: 45 });
  return ort.fertig({ mitte: [540, BO], feuer: [FX, BO], huette_tuer: [1300, BO], huette: [1300, BO], hang: [-200, BO] });
}
