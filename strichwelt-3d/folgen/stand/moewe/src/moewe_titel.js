// Titelbild: Ralf schreit, Gerda ist gross mit seinen Pommes im Schnabel vorn 
import * as H from './moewe_hilfe.js';
import { flatter } from './moewe_hilfe.js';
export async function build(R) {
  const s = H.buehne(R), o = { scene: s.scene, cam: s.cam, look: { line: 0.66, far: 130, bloom: 0.42, thick: 1.2, ...s.look }, zeige(t) {
    s.auf(t); s.s.fahne.visible = false; s.s.duell[0].visible = false;
    H.schnitte(s.cam, [[0, [[0, [0.1, 1.3, 4.3], [0.1, 1.98, 0], 46], [9, [0.1, 1.3, 4.3], [0.1, 1.98, 0], 46]]]], t);
    s.figur('ralf', H.RALF, -0.22, 0, 2.05, { beine: 'breit', blinzeln: false, blick: [0.8, -0.2], gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, kopfneig: -0.06, hand: { l: [-0.5, 0.95], r: [0.5, 0.85] } }, t);
    const m = s.moewe('gerda', { ...flatter(0.06, 3.4), x: 0.5, y: 1.72, z: 1.3, r: Math.PI + 0.35, braue: 1, lid: 0.4, unterlid: 0.3, auf: 0.16, blinzeln: false }, t); s.imSchnabel(m, 'beute', () => H.tuete(1), { pendel: 0.1 });
    s.ende(t); } };
  return { duration: 5, ueber: (c, t, B) => H.haken(c, t, B, -1, 99, [['KLAUT', '#ffffff', 1.5], ['ALLES!', '#ffd21f', 1.5]], 0.1), frames: () => [{ szene: 0, alpha: 1, dx: 0, dy: 0 }], shot: (k, t) => { o.zeige(t); return o; } };
}
