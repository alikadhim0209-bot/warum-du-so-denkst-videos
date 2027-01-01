// Ansichten zum Pruefen: s=hafen|schiff|schnitt|kran|unter|figuren|kugeln
import { folge, Kamera } from './folge.js';
import * as H from './kugeln_hilfe.js';
import { V, THREE } from './kugeln_hilfe.js';
export async function build(R, plan, q) {
  const s = q.get('s') || 'hafen', plan2 = { dauer: 100 };
  const A = { hafen: [[2, 3.2, -3.5], [2, 3, 30], 60, 0], hafen2: [[10, 9, 62], [-4, 4, 0], 55, 0], kai: [[3, 2.4, 9], [-1, 2.4, -3], 50, 0], schiff: [[30, 7, 58], [0, 0.5, 24], 46, H.SCHWIMMT], schiff2: [[36, 5, 36], [8, 1.5, 24], 50, H.SCHWIMMT], schiff3: [[-20, 9, 44], [-12, 3, 24], 50, H.SCHWIMMT], unter: [[20, -9, 46], [0, -12, 24], 56, H.GRUND], unter2: [[30, -12, 36], [14, -11, 24], 56, H.GRUND], schnitt: [[2, -11, 54], [2, -12, 24], 62, H.GRUND], schnitt2: [[4, -12, 38], [4, -12, 24], 60, H.GRUND], kran: [[22, 4, 8], [3, 16, 46], 66, H.GRUND], kran2: [[9, 6, 28], [3, 4, 42], 50, H.GRUND], schwimm: [[4, 1.5, 10], [0, 3, 24], 60, H.SCHWIMMT], figuren: [[0, 3.1, 3.4], [0, 2.7, -3], 40, 0], deck: [[4, 5.2, 27], [-9, 3.6, 23], 60, H.SCHWIMMT] }[s];
  return folge(R, plan2, [{ id: 'p', ab: 0, bau() {
    const sch = ['schiff', 'schiff2', 'schiff3', 'unter', 'unter2', 'schnitt', 'schnitt2', 'schwimm', 'deck'].includes(s), h = new H.Hafen(R, { schiff: sch ? { schnitt: s.startsWith('schnitt') } : null, kran: !['figuren', 'deck'].includes(s), stimmung: q.get('st') || 'nachmittag' }), cam = new Kamera(50), li = H.licht(h.o), F = [];
    if (s === 'figuren') { [[H.NILS, -0.75], [H.BRACK, 0.75]].forEach(([l, x]) => { const f = new H.Figur(l, { licht: li }); f.g.position.set(x, H.KAI, -2.6); h.scene.add(f.g); F.push(f); }); const p = new H.Pumpe(h.W); p.g.position.set(0, H.KAI, -4.4); h.scene.add(p.g); p.zahl('1.000.000'); const k = H.sack(h.W); k.position.set(-1.6, H.KAI + 0.4, -3.2); h.scene.add(k); const r = H.rettungsring(h.W, 0.42); r.position.set(1.8, H.KAI + 1.2, -3.6); h.scene.add(r); }
    let b = null; if (sch && A[3] > -10) { b = new H.Baeche(h.schiff.g, h.schiff.kanten); }
    const K = new H.Kugeln(5000, { r: 0.14 }); if (s.startsWith('schnitt')) h.scene.add(K.g);
    return { scene: h.scene, look: h.look, cam, zeige(t) {
      cam.stelle([[0, ...A.slice(0, 3)]], t, { wackeln: 0 }); if (sch) { const un = A[3] < -10; h.schiff.lage([0, A[3], 24], { roll: un ? 0.09 : -0.05 }); h.schiff.zeige(t, { unter: un ? 1 : 0 }); if (b) { b.zeige(t, 0.9); h.welle = { stark: 1, schaum: { x: 0, z: 24, hx: 24, hz: 4, a: 1, w: 2.5 } }; } }
      if (h.kran) { h.kranLage(t); h.kran.seil(new V(4, 3, 23)); }
      if (s.startsWith('schnitt')) { const r = h.schiff.raum, e = h.schiff.g; K.zeige(t, (i, q, z) => { const y = r.y1 - (i / 5000) * 2.6; const p = e.localToWorld(new V(r.x0 + 0.3 + z[0] * (r.x1 - r.x0 - 0.6), y, -0.1 - z[1] * 3.8)); q.x = p.x; q.y = p.y; q.z = p.z; }); }
      F.forEach((f, i) => f.zeige({ haltung: 'steht', schaut: cam, ...(i ? { gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' } } : {}) }, cam, t)); h.zeige(t, cam);
    } };
  } }]);
}
