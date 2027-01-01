// Titelbild: Rudi am falschen Schild, Schluessel an der Mutter, unten das Polizeiauto
import * as H from './schild_hilfe.js';
import { folge } from './folge.js';
const { V, PI } = H;
export async function build(R, plan) {
  return folge(R, plan, [{ id: 'titel', ab: 0, bau(R) { const s = H.dazuBruecke(H.buehne(R)), a = s.dazu('pol', () => new H.Fahrzeug('polizei', { schild: 'STR 110', land: 'STRICHWELT', zweit: 0x1d4fc0 })); return { scene: s.scene, cam: s.cam, look: { line: 0.66, far: 130, bloom: 0.42, ...s.look, thick: 1.2 }, zeige(t) {
    s.ruhe(t, {}); s.lasche.visible = true; H.fliege(s.cam, [[0, [-5.9, 9.6, 3.2], [-0.9, 6.95, 5.85], 56], [9, [-5.9, 9.6, 3.2], [-0.9, 6.95, 5.85], 56]], t);
    a.g.visible = true; a.g.position.set(-1.4, 0, 10.9); a.zeige({ blaulicht: 1, bremslicht: 1 }, 0.35); s.rudi.g.visible = true; s.rudi.g.position.set(-1.08, H.STEG, 4.06);
    H.schraubt(s.rudi, { koerper: 0.3, gier: 0.1, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'zaehne' }, blinzeln: false, schweiss: 1, gurt: 'l', hand: { l: { ziel: [-0.44, 0.66], ellbogen: -1 } } }, H.MUT, s.cam, t, { w: 0.95, n: 0.4, ab: 0 }, { ellbogen: -1 }); H.amSeil(s, s.rudi, 3.5); s.ende(t, 2.2, { c: [-9, 6], ab: [-9, 5] });
  } }; } }]);
}
