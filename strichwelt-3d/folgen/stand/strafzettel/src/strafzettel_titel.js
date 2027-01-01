// Titelbild: Henrik schreit, die Brille fliegt, 121.000 Euro laufen quer ueber die goldene Haube
import * as H from './strafzettel_hilfe.js';
import { folge } from './folge.js';
import { streifenBau } from './strafzettel_3.js';
const { V, WZ, PI } = H;
export async function build(R, plan) {
  return folge(R, plan, [{ id: 'titel', ab: 0, ueber: (c, t, B) => H.haken(c, t, B, -1, 99, [['FÜR EINMAL', '#ffffff', 1.25], ['RASEN?!', '#ffd21f', 1.5]], 0.1), bau(R) { const s = H.buehne(R); streifenBau(s); return { scene: s.scene, cam: s.cam, look: { line: 0.66, far: 130, bloom: 0.42, thick: 1.2, ...s.look }, zeige(t) {
    s.ruhe(t, { px: null }); H.schnitte(s.cam, [[0, [[0, [1.7, 2.1, 3.0], [1.62, 1.08, 6.3], 43], [9, [1.7, 2.1, 3.0], [1.62, 1.08, 6.3], 43]]]], t);
    s.str.g.visible = s.zif.g.visible = s.vog.g.visible = true; s.str.zeige(9, 0, 0); s.zif.zeige(20, [0, 0, 0, 0, 0, 0, 0, 0]); s.vog.zeige(1.0, 1);
    s.figur(s.hen, 1.55, 0, 6.75, { schaut: s.cam, brille: null, blinzeln: false, schweiss: 1, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, hand: { l: [-0.5, 1.15], r: [0.5, 1.15] } }, t);
    s.bri.visible = true; s.bri.position.set(2.15, 1.72, 6.4); s.bri.rotation.set(-0.5, PI, 0.5); s.ende(t);
  } }; } }]);
}
