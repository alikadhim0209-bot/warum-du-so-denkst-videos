// Titelbild: Kurz mit offenem Mund, dahinter kaut der Biber auf dem fertigen Damm
import * as H from './biber_hilfe.js';
import { folge } from './folge.js';
import { biberplatz } from './biber_3.js';
export async function build(R, plan) {
  const S = H.talszene('titel', 0, (b, cam, t) => {
    H.fliege(cam, [[0, [0.1, 0.62, 3.6], [0.1, 0.52, 0], 50], [9, [0.1, 0.62, 3.6], [0.1, 0.52, 0], 50]], t, { wackeln: 0 });
    b.figur('kurz', -0.3, 1.0, { hut: H.HELM, hutversatz: [0.1, 0.02, 0.24], blinzeln: false, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'schrei' }, hand: { l: [-0.36, 0.72], r: [0.36, 0.7] } }, cam, t);
    b.biber[0].zeige({ ...biberplatz(0.74), r: -1.6, sitz: 1, halte: [0.6, 0.19, 0.085], kopf: 0, schwanz: 0.1 }, cam, t, { lid: 0.3, laune: 1, hoch: 0.2 }); b.aeste[0].visible = true; b.biber[0].halteAst(b.aeste[0]);
    return { zustand: 'morgen' };
  }, { ueber: (c, t, B) => H.haken(c, t, B, -1, 99, [['7 JAHRE', '#ffffff', 1.3], ['UMSONST?', '#ffd83a', 1.3]], 0.085) });
  return folge(R, plan, [S]);
}
