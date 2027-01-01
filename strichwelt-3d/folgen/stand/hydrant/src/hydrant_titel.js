// Titelbild: Jule grinst, der pralle Schlauch geht quer durch Markos roten Wagen, Marko rauft sich die Haare
import * as H from './hydrant_hilfe.js';
import { folge } from './folge.js';
import { V } from './hydrant_hilfe.js';
import { abend } from './hydrant_buehne.js';
export async function build(R, plan) {
  return folge(R, plan, [{ id: 'titel', ab: 0, bau(R) { const s = abend(R), o = { scene: s.scene, cam: s.cam, look: { line: 0.66, far: 130, bloom: 0.42, thick: 1.2, ...s.look }, zeige(t) {
    s.ruhe(t, { L: 0.2, R: 20, schlauch: 1, voll: 1.15, straff: 1, feuer: 0 });
    H.schnitte(s.cam, [[0, [[0, [-0.1, 1.12, 0.1], [-0.02, 1.42, 3.0], 56], [9, [-0.1, 1.12, 0.1], [-0.02, 1.42, 3.0], 56]]]], t);
    s.figur(s.jule, -0.42, 0, 1.78, { schaut: s.cam, hand: { l: { ziel: new V(0.1, 1.1, 1.74), vor: true } }, arme: { r: 'inhueften' }, haelt: { l: { was: 'schlosserhammer', winkel: 0.3, gross: 1.25 } }, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, blinzeln: false, kopfneig: 0.05 }, t);
    s.figur(s.marko, 0.56, 0, 2.55, { haltung: 'haareraufen', schaut: s.cam, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, blinzeln: false }, t); s.ende(t);
  } };
  return o; } }]);
}
