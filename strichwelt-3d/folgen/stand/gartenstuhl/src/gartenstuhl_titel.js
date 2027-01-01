// Titelbild: Horst winkt im Gartenstuhl neben dem Flugzeug, der halbe Flieger starrt
import * as H from './gartenstuhl_hilfe.js';
import { folge } from './folge.js';
import { himmel, Flugzeug } from './gartenstuhl_himmel.js';
import { LAGE0 } from './gartenstuhl_1.js';
const { V, mitBrot, fliege } = H;
export async function build(R, plan) {
  return folge(R, plan, [{ id: 'titel', ab: 0, ueber: (c, t, B) => H.haken(c, t, B, -1, 99, [['IN 5 KM', '#ffffff', 1.25], ['HÖHE?!', '#ffd21f', 1.45]], 0.085), bau(R) { const g = himmel(R), F = new Flugzeug(g), b = new H.Bahn(LAGE0, 0, 9, { wind: () => [-1, 0.1] }); return { scene: g.scene, cam: g.cam, look: { line: 0.66, ...g.look, thick: 1.3 }, zeige(t) {
    g.neu(); fliege(g.cam, [[0, [0.35, 1.3, 4.7], [0.16, 1.66, 0], 46]], 0, { boden: -99, wackeln: 0 }); F.zeige(-1.2, 0.35, -8.2, t, new V(0, 1, 0));
    g.flieger(b, t, { ...mitBrot('r', [0.58, 1.3], { gross: 1.4 }), gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, gier: 0.05, blinzeln: false }, { schrift: null, wind: -0.6 }); g.ende(t);
  } }; } }]);
}
