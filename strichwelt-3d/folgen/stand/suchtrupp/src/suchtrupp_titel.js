// Titelbild: Bruno reisst neben seinem eigenen Plakat die Augen auf
import * as H from './suchtrupp_hilfe.js';
import { folge } from './folge.js';
const { S } = H;
export async function build(R, plan) {
  return folge(R, plan, [{ id: 'titel', ab: 0, ueber: (c, t, B) => H.haken(c, t, B, -1, 99, [['DAS BIN', '#ffffff', 1.25], ['JA ICH!', '#ffd21f', 1.45]], 0.085), bau(R) { const s = H.buehne(R); return { scene: s.scene, cam: s.cam, get look() { return { line: 0.66, bloom: 0.45, ...s.look, thick: 1.3 }; }, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: 4, b: 22, z0: -9, z1: -18 } }); H.fliege(s.cam, [[0, [0.52, 1.24, 4.75], [0.52, 1.5, 0.6], 46], [9, [0.52, 1.24, 4.75], [0.52, 1.5, 0.6], 46]], t, { wackeln: 0 });
    s.figur(s.bruno, 1.06, 1.1, { hut: H.BLATT, gier: 0.02, blick: [0, 0], blinzeln: false, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, hand: { l: { ziel: [-0.16, 0.92], form: 'finger', zeig: 0.8, vor: true }, r: [0.38, 0.74] } }, t);
    s.plakatB.userData.blatt.material.color.setScalar(1.05); s.schein(0, [0.6, 1.7, 2.6], 7, 0xffe0b0); s.ende(t); void S;
  } }; } }]);
}
