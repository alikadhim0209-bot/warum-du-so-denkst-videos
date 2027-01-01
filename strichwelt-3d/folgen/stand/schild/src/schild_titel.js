// Titelbild (Hochformat): Rudi gross und schwitzend, schielt zum Polizeiauto, dahinter das ganze Schild, oben grosse Schrift
import * as H from './schild_hilfe.js';
import { folge } from './folge.js';
export async function build(R, plan) {
  return folge(R, plan, [{ id: 'titel', ab: 0, ueber: (x, t, B) => H.haken(x, 1, B, 0, 99, [['SELBST', '#fff', 1.15], ['GEBAUT?!', '#ffd21f', 1.34]], 0.105), bau(R) {
    const s = H.dazuBruecke(H.buehne(R)), a = s.dazu('pol', () => new H.Fahrzeug('polizei', { schild: 'STR 110', land: 'STRICHWELT', zweit: 0x1d4fc0 }));
    return { scene: s.scene, cam: s.cam, look: { line: 0.66, far: 130, bloom: 0.42, ...s.look, thick: 1.2 }, zeige(t) {
      s.ruhe(t, {}); s.lasche.visible = true; H.fliege(s.cam, [[0, [-9, 8.2, 7.35], [0, 6.3, 7.35], 60], [99, [-9, 8.2, 7.35], [0, 6.3, 7.35], 60]], 0, { wackeln: 0 });
      a.g.visible = true; a.g.position.set(5.6, 0, 9.55); a.g.rotation.y = 0.75; a.zeige({ blaulicht: 1, bremslicht: 1 }, 0.35);
      s.setz(s.rudi, -6.55, 5.86, 7.04, { haltung: 'steht', koerper: 0.2, gier: 0.45, blick: [1, 0.55], gesicht: { augen: 'weit', brauen: 'traurig', mund: 'zaehne' }, blinzeln: false, schweiss: 1, gurt: 'l', haelt: { l: H.schluesselHand(0.25, 0, 1, 1) }, hand: { l: { ziel: [-0.4, 0.62], winkel: 0.25, ellbogen: -1 }, r: [0.36, 0.6] } }, 0.4);
      s.ende(t, 2.2, { c: true, ab: true });
    } }; } }]);
}
