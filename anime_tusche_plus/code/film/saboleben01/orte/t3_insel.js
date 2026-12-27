// t3_insel.js – einsamer Strand (Amazon Lily, T3): Nachtmeer, Mond, Sterne, Palmen, Lagerfeuer-Glut; opt.aufgang = [t0, t1]: ein
// Morgenhimmel (orange Bänder) schiebt sich vom Horizont nach oben, die Sonne steigt. boden = 400. Anker: mitte, feuer [330,400], steh [760,400].
import { Ort, himmel, wolkenZug, voegel, wellen, sterne, baum, stein, bueschel, treiben, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const [A0, A1] = opt.aufgang ?? [1e9, 1e9 + 1];
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 400 }), rz = zufall(5);
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150;
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, 700, 2600, [0x34508a, 0x2a4078, 0x223466, 0x1b2a54, 0x152044]); sterne(m0, X0, 1000, X1, 2400, 90, { seed: 8 });
  m0.flach(ellipse(820, 1480, 170, 170, 0, 48), 0xfdf6d4, { kontur: 0 });
  const sMorgen = ort.schicht(1, 0.05), mm = sMorgen.maler({ kontur: 0 });                  // Morgenhimmel liegt über der Nacht und fährt von unten ein
  himmel(mm, X0 - 200, X1 + 200, 700, 2600, [0xffe0a0, 0xffc47c, 0xf49c78, 0xc08aa4, 0x8c84b8]);
  for (let i = 0; i < 16; i++) mm.flach(R(X0 - 200, 2600 + i * 60, X1 + 200, 2660 + i * 60), 0x8c84b8, { alpha: 0.94 * (1 - (i + 1) / 17) });   // v2: weicher Übergang oben statt harter Kante (Ali: kein Rechteck)
  const sSonne = ort.schicht(2, 0.06), ms = sSonne.maler({ kontur: 0 });
  ms.flach(ellipse(0, 0, 330, 330, 0, 48), 0xfff0b0, { alpha: 0.35 }); ms.flach(ellipse(0, 0, 190, 190, 0, 48), 0xfffbe0);
  wolkenZug(ort, ort.schicht(3, 0.1), [{ x: 200, y: 1500, b: 520, h: 60, v: 18, seed: 3 }, { x: 1200, y: 1750, b: 460, h: 56, v: 15, seed: 5 }], { farbe: 0x5a70a8, schattenFarbe: 0x3a4c80, kontur: 2.5 });
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 2.5, dunst: [0x1a2850, 0.4] });
  m1.rechteck(X0, 380, X1 - X0, 380, 0x2f4f86, {});
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = 400 + rz() * 330; m1.linie([[x, y], [x + 40 + rz() * 60, y]], 3, 0x5a78b8); }
  const s2 = ort.schicht(20, 1), m2 = s2.maler({ kontur: 3.5 });
  wellen(m2, X0, X1, 380, 0x3c5c9c, { amp: 14, kontur: 3 });
  m2.teil([[X0, -600], [X0, 400], [X1, 380], [X1, -600]], 0xb8a07c, { schatten: 20 });
  for (let i = 0; i < 40; i++) m2.linie([[X0 + i * 90, 150 + (i % 3) * 60], [X0 + i * 90 + 50, 150 + (i % 3) * 60]], 3, 0x9a8460);
  baum(m2, 1500, 390, 900, 0x2f6a56, { seed: 4, kontur: 3, stamm: 0x6a4a36, amp: 8 });
  baum(m2, -300, 390, 760, 0x2f6a56, { seed: 9, kontur: 3, stamm: 0x6a4a36, amp: 8 });
  for (let i = 0; i < 8; i++) stein(m2, X0 + rz() * (X1 - X0), 380 - rz() * 60, 40 + rz() * 60, 30 + rz() * 30, 0x6a6a78, { kontur: 3 });
  const s3 = ort.schicht(84, 1.1), m3 = s3.maler({ kontur: 4 });
  for (let i = 0; i < 12; i++) bueschel(m3, X0 + rz() * (X1 - X0), -60 + rz() * 120, 70 + rz() * 50, 0x2a5a48, { n: 4, kontur: 3, amp: 12 });
  treiben(ort, s3, { n: 5, bereich: [ort.x0, 300, ort.x1, 1300], farben: [0xffd8a0], groesse: 10, v: 40, fall: -10, seed: 4 });
  ort.jeBild((t) => {
    const u = Math.min(1, Math.max(0, (t - A0) / (A1 - A0))), e = u * u * (3 - 2 * u);
    sMorgen.gruppe.position.y = -2300 * (1 - e); sMorgen.gruppe.visible = u > 0;
    sSonne.gruppe.position.set(300, 380 + 2 - 520 + 1120 * e - 600 * (1 - e) * 0, 0); sSonne.gruppe.position.y = -700 + 1600 * e; sSonne.gruppe.visible = u > 0.05;
  });
  return ort.fertig({ mitte: [540, 400], feuer: [330, 400], steh: [760, 400] });
}
