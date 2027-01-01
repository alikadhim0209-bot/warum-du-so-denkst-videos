// Titelbild: Ede mit erhobenen Haenden, daneben der flache Polizist
import * as H from './pappe_hilfe.js';
import { folge } from './folge.js';
import { PI } from './pappe_hilfe.js';
import { abend, schrift } from './pappe_1.js';
export async function build(R, plan) { return folge(R, plan || { dauer: 9, an: () => 0 }, [{ id: 'titel', ab: 0, bau(R) { const s = abend(R); return { scene: s.scene, cam: s.cam, look: { line: 0.66, far: 130, bloom: 0.42, thick: 1.2, ...s.look }, zeige(t) {
  s.ruhe(); s.o.gleis.visible = false; H.schnitte(s.cam, [[0, [[0, [0.68, 1.5, 2.1], [0.64, 1.5, -0.5], 50], [9, [0.68, 1.5, 2.1], [0.64, 1.5, -0.5], 50]]]], t); s.pm.g.position.set(0.3, 0, -0.1); s.pm.g.rotation.y = PI / 2 - 0.3; s.pm.zeige({ bieg: 0.03 }); s.ede.g.position.set(0.98, 0, -0.35);
  s.ede.zeige({ haltung: 'steht', nach: s.pm.g, koerper: -0.3, gier: -0.35, hand: { l: [-0.46, 1.5], r: [0.46, 1.5] }, handform: 'offen', gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, schweiss: 0.9, blinzeln: false }, s.cam, t); s.o.zeige(t, s.cam);
} }; }, ueber(x, t, B, H0) { schrift(x, B, H0, ['ER IST', 'AUS PAPPE!'], 0.1, 1.15); } }]); }
