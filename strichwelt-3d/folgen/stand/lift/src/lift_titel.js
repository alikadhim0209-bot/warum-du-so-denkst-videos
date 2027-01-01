// Titelbild der Folge "lift" (drei Entwuerfe bei 0, 1, 2 s)
import { folge, Kamera } from './folge.js';
import * as H from './lift_hilfe.js';
import { V, Figur, MAMA, GK, F, h, licht, schnitte } from './lift_hilfe.js';
import { stelle } from './lift_1.js';
export async function build(R, plan) {
  const sz = { id: 'titel', ab: 0, ueber: (x, t) => H.titelkarte(x, 0.9, ['DEINE', 'MAMA?'], [0, 9], 250, { gross: 235, maxb: 1000 }), bau(R) {
    const hl = H.halle(R, { schild: false }), { o } = hl, cam = new Kamera(47), k = H.klasse(o), ma = new Figur(MAMA, { groesse: 1, licht: licht() }), m = H.mopp(o), e = H.eimer(o, { schrift: false }), b = H.blasen(o); o.add(ma.g);
    return { scene: o.scene, look: { ...H.LOOK, line: 0.66, far: 130, bloom: 0.3, thick: 1.2 }, cam, zeige(t) { const v = Math.min(2, Math.floor(t + 0.05));
      schnitte(cam, [[-9, [[0, [[0.1, 1.5, 3.0], [0.02, 1.5, 3.55], [0.0, 1.35, 2.7]][v], [[0.1, 1.36, 0.4], [0.04, 1.34, 0.2], [0.08, 1.36, 0.4]][v], 47], [9, [[0.1, 1.5, 3.0], [0.02, 1.5, 3.55], [0.0, 1.35, 2.7]][v], [[0.1, 1.36, 0.4], [0.04, 1.34, 0.2], [0.08, 1.36, 0.4]][v], 47]]]], 0, { wackeln: 0 });
      stelle(k, hl); const mx = [-0.12, -0.22, -0.18][v]; k[1].g.position.set([0.56, 0.46, 0.5][v], [0.1, 0.1, 0.25][v], [0.6, 0.55, 0.6][v]); k[0].g.visible = false; for (const i of [2, 6, 10]) k[i].g.position.x += 0.0; m.g.position.set(mx, 0, 0.35); ma.g.position.set(mx - 0.08, 0, 0.4); e.g.position.set(mx + 1.3, 0, 0.3); e.g.visible = false; o.scene.updateMatrixWorld(); b.zeige(new V(0.2, 0.5, 0.2), 3, -0.9, v !== 2);
      ma.zeige({ haltung: 'steht', richtung: 0.2, schaut: cam, hand: { l: h(m.griff(0.72), 'faust', { ellbogen: -1 }), r: h(m.griff(0.86), 'faust', { ellbogen: 1 }) }, fuss: { r: m.fuss(0.05), l: [-0.5, 0.34] }, gesicht: F.froh, wind: -0.8, vorne: H.mamaDran(1.2, { gier: 0.05, wind: 0.95, tuch: -1, seite: -1 }), raum: 1.1 }, cam, 1.2);
      k.forEach((f, i) => f.g.visible && f.zeige(i === 1 ? { schaut: cam, hand: { l: h([-0.07, 0.5], 'faust', { ellbogen: -1 }), r: h([0.08, 0.47], 'faust', { ellbogen: 1 }) }, gesicht: F.scham, roetung: 1, schweiss: 1, vorne: H.levinDran(1) } : H.lachend(1.03, i), cam, 1.03)); o.spiegle(ma, k[1]);
    } };
  } };
  return folge(R, plan, [sz]);
}
