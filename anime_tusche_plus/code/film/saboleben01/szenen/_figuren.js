// _figuren.js – Figurenblatt der neuen Figuren (o=test:figuren;nr:0…): je Bild zwei Figuren
import * as FIG from '/flach2d/figur_sabofilm_plus.js';
import { gefuehl, ruhe, fertig } from '../motor/bewegung_plus.js';
import { figur } from './hilf_plus.js';
const L = [['Koala', 0.95, 'laecheln', 'wut'], ['Dragon', 0.62, 'ernst', 'neutral'], ['Burgess', 0.44, 'hohn', 'wut'], ['Vater', 0.8, 'ernst', 'hohn'], ['Stelly', 1.3, 'hohn', 'lachen'], ['Fujitora', 0.58, 'ernst', 'neutral']];
export const szenen = [{ id: 'figuren', von: 1, bis: 114, ut: 'aus', baue(b) {
  const all = L.map(([n, m, g1, g2]) => ({ a: figur(b, FIG['erstelle' + n], { x: 300, y: 210, massstab: m, ebene: 60, name: n }), k: figur(b, FIG['erstelle' + n], { x: 0, y: 0, massstab: m * 2.1, ebene: 58, name: n + '_k' }), g1, g2, m, n }));
  return { zeichne(t) { const i = Math.floor(t) % L.length; b.schaue(540, 960, 1, 0);
    all.forEach((f, j) => { for (const x of [f.a, f.k]) { x.wurzel.visible = j === i; if (x.schatten) x.schatten.visible = j === i && x === f.a; } if (j !== i) return;
      ruhe(f.a, t, { seed: 3, x: 300, y: 250 }); if ('stock' in f.a.zustand) f.a.zustand.stock = 1; gefuehl(f.a, f.g1); fertig(f.a);
      const k0 = f.k.punkte().kopf.p, s = f.k.wurzel.scale.x; ruhe(f.k, t, { seed: 5, x: 790, y: 1340 - k0[1] * s }); gefuehl(f.k, f.g2); fertig(f.k); }); } };
} }];
