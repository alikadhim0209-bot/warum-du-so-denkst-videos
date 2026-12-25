// fuschia.js – Dorf Fuschia (East Blue): kleines Dorf am Meer, Sandstrand mit Brandung, Hügel mit Häusern, Steg, fernes Schiff. (ruffygeboren01, T1)
// opt.zeit: tag | abend.   boden = 400 (Sand).   Anker: strand [540,400], steg [900,400], steg_ende [1370,430], haus [1480,400], hafen [1250,420], horizont [540,1050], moewen
// Bewegung: Wolken, Möwen, Wellen wogen und laufen auf den Strand, Segelboot fährt, Bäume wiegen, Rauch, Gras, Fahne am Steg, Kinder-Ball-lose Bewohner gehen am Wasser.
import { Ort, himmel, wolkenZug, voegel, wellen, huegel, grasKante, bueschel, baum, hausJP, rauch, treiben, figurGeht, stein, fass, kiste, fahne, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const abend = opt.zeit === 'abend';
  const ort = new Ort(b, { breite: 2400, hoehe: 2600, boden: 400, ton: abend ? [0xe87a4c, 0.2] : null });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, DU = abend ? 0xf2b494 : 0xd2e4ee, rz = zufall(41), licht = abend ? 0xffdc78 : 0xf4eeda, HY = 1050;
  // Himmel
  const s0 = ort.schicht(0, 0.08), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 900, 2600, abend ? [0xfde2a8, 0xf9c08e, 0xef9f88, 0xcc8ea4, 0x9d84b4] : [0xe2f1f4, 0xc8e6f2, 0xaedaf0, 0x96caea, 0x80bae2]);
  const so = abend ? [300, 1250, 120] : [200, 1760, 76];
  m0.flach(ellipse(so[0], so[1], so[2] * 1.9, so[2] * 1.9, 0, 40), 0xffffff, { alpha: 0.18 });
  m0.flach(ellipse(so[0], so[1], so[2], so[2], 0, 40), abend ? 0xfff0c4 : 0xfffbe6);
  wolkenZug(ort, ort.schicht(3, 0.14), [
    { x: -200, y: 1900, b: 440, h: 110, v: 13, seed: 2 }, { x: 600, y: 1640, b: 520, h: 130, v: 17, seed: 5 }, { x: 1250, y: 2030, b: 380, h: 100, v: 11, seed: 7 },
    { x: 80, y: 1480, b: 300, h: 70, v: 21, seed: 9 }, { x: 1700, y: 1700, b: 440, h: 110, v: 19, seed: 13 }, { x: 2200, y: 1960, b: 380, h: 90, v: 15, seed: 3 },
  ], { farbe: abend ? 0xffe6d2 : 0xffffff, schattenFarbe: abend ? 0xe6a298 : undefined, kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.22), { n: 6, y0: 1380, y1: 1850, groesse: 24, v: 62, kontur: 2, seed: 12 });
  // Meer mit Horizont, fernem Schiff und Insel
  const s2 = ort.schicht(10, 0.3), m2 = s2.maler({ kontur: 2.5, dunst: [DU, 0.4] });
  m2.rechteck(X0, 380, X1 - X0, HY - 380, abend ? 0xe8a48a : 0x5fa8d2, {});
  m2.wiege((x) => [14, 0, x * 0.03, 1.6]);
  for (let i = 0; i < 70; i++) { const x = X0 + rz() * (X1 - X0), y = 500 + rz() * (HY - 560), w = 20 + rz() * 70; m2.linie([[x, y], [x + w, y]], 3, i % 3 ? 0xffffff : 0x4a94c8); }
  m2.wiege(null);
  const insel = s2.maler({ kontur: 2.5, dunst: [DU, 0.5] });
  insel.teil([[120, HY - 4], [200, HY + 60], [300, HY + 90], [420, HY + 40], [520, HY - 4]], 0x7aa88a, { kontur: 2.5 });
  const sg = s2.maler({ kontur: 2, dunst: [DU, 0.35] });
  sg.teil([[-34, 0], [34, 0], [26, -14], [-26, -14]], 0x8a5f40); sg.linie([[0, 0], [0, 64]], 3, 0x3a2e28);
  sg.teil([[4, 8], [4, 60], [34, 10]], 0xfdfaf0); sg.teil([[-4, 10], [-4, 52], [-26, 11]], 0xf2ece0);
  ort.jeBild((t) => { sg.mesh.position.set(X0 + 600 + ((t * 8) % 1500), HY - 40 + Math.sin(t * 1.3) * 2.5, 0); sg.mesh.rotation.z = Math.sin(t * 1.3) * 0.04; });
  // Hügel hinten rechts mit Häusern und Bäumen
  const s3 = ort.schicht(14, 0.55), m3 = s3.maler({ kontur: 3, dunst: [DU, 0.14] });
  const hf = (x) => 620 + 330 * Math.exp(-(((x - 1450) / 520) ** 2)) + 22 * Math.sin(x * 0.007);
  huegel(m3, hf, 760, X1, 300, 0x8cc47c);
  for (let i = 0; i < 9; i++) { const x = 900 + i * 130 + rz() * 40; bueschel(m3, x, hf(x) - 40 - rz() * 120, 24, 0x6fae62, { n: 3, kontur: 1.6 }); }
  const ha = (x, bb, hh, o) => { m3.flach(ellipse(x, hf(x) - 6, bb * 0.8, 12, 0, 22), 0x6da862); return hausJP(m3, x, hf(x) - 8, bb, hh, { kontur: 2.6, licht, ...o }); };
  ha(1200, 190, 110, { tuer: 0.3, fenster: [-0.55], dach: 0x7a6a5a }); ha(1480, 220, 125, { tuer: -0.3, fenster: [0.55], dach: 0x6f8490 }); ha(1800, 190, 112, { tuer: 0.2, fenster: [-0.6], dach: 0x8a6e5c });
  baum(m3, 1050, hf(1050) - 6, 250, 0x6fae6a, { seed: 4, kontur: 3 }); baum(m3, 1960, hf(1960) - 6, 270, 0x74aa66, { seed: 7, kontur: 3 });
  rauch(ort, s3, 1500, hf(1480) + 150, { groesse: 0.7, hoehe: 230, drift: 45, dauer: 7, n: 6, dunst: [DU, 0.14] });
  // Sand mit Brandung
  const s5 = ort.schicht(30, 1), m5 = s5.maler({ kontur: 4 });
  const gf = (x) => 436 + 18 * Math.sin(x * 0.006 + 1) + (x > 900 ? Math.min(120, (x - 900) * 0.18) : 0);
  const brand = s5.maler({ kontur: 3 });
  brand.rechteck(X0, 400, 1000 - X0, 90, mische(0x5fa8d2, 0xffffff, 0.2), { kontur: 0 });
  wellen(brand, X0, 1050, 440, mische(0x5fa8d2, 0xffffff, 0.15), { amp: 18, len: 200, yU: 380, schaum: 0xffffff, kontur: 3, seed: 3 });
  huegel(m5, gf, X0, X1, -500, abend ? 0xf0cc98 : 0xeed9a4, { kontur: 3.5 });
  m5.flach([[X0, gf(X0) - 40], [1100, gf(1100) - 40], [1100, gf(1100) - 14], [X0, gf(X0) - 14]], abend ? 0xdeb888 : 0xdcc690, { art: 2 });
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = -220 + rz() * 560; m5.linie([[x, y], [x + 14 + rz() * 30, y + 2]], 3, 0xc9b078); }
  for (const [x, y, w] of [[260, 300, 60], [700, 250, 46], [1180, 330, 80]]) stein(m5, x, y, w, w * 0.6, 0x9a968c, { kontur: 2.5 });
  grasKante(m5, gf, 1000, X1, 0x8cc070, { h: 34, schritt: 16, tief: 16, kontur: 2 });
  for (const [x, y, g] of [[1060, 430, 1], [1380, 470, 1.3], [2000, 520, 1.2], [1700, 480, 1]]) bueschel(m5, x, y, 44 * g, 0x7ab868, { kontur: 2.5 });
  // Steg ins Wasser (rechts der Brandung), Pfähle, Fass, Kiste
  const sm = s5.maler({ kontur: 3 }), SY = 430;
  sm.rechteck(900, SY - 14, 560, 26, 0xb48a5a, { kontur: 3, schatten: 4 });
  for (let x = 910; x < 1450; x += 60) { sm.linie([[x, SY - 14], [x, SY + 12]], 2, 0x7a5a38); sm.rechteck(x - 7, SY - 80, 14, 70, 0x8a6a46, { kontur: 3 }); }
  fass(sm, 1320, SY + 12, 70, 80, { kontur: 3 }); kiste(sm, 1190, SY + 12, 76, 60, { kontur: 3 });
  fahne(sm, 1426, SY + 100, 90, 56, 0xf4f1e8, { kontur: 2.5, amp: 10 });
  sm.rechteck(1422, SY - 10, 8, 120, 0x6a5040, { kontur: 2.5 });
  // Haus rechts vorn
  hausJP(m5, 1700, 456, 330, 210, { tuer: 0.1, fenster: [-0.55, 0.6], vorhang: 0x9a4a48, licht, dach: 0x7a6a5a });
  treiben(ort, ort.schicht(86, 1.1), { n: 6, bereich: [ort.x0, 300, ort.x1, 1700], farben: [0xf6c0cc, 0xfbe0e4, 0xa9c86a], groesse: 18, v: 100, fall: 40 });
  const sv = ort.schicht(84, 1.12), mv = sv.maler({ kontur: 4.5 });
  grasKante(mv, (x) => 20 + 24 * Math.sin(x * 0.01), X0 - 200, X1 + 200, 0x6aa456, { h: 100, schritt: 34, tief: 500, amp: 22, kontur: 4 });
  return ort.fertig({ strand: [540, 400], steg: [900, 400], steg_ende: [1370, 430], hafen: [1250, 420], haus: [1700, 420], horizont: [540, HY] });
}
