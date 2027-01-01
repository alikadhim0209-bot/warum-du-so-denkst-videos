// Vorschaubild: Felix nah und fassungslos, neben ihm faehrt Fred mit Startnummer im Auto vorbei. Schrift legt marathon_titel.py darauf.
import { folge } from './folge.js';
import * as B from './marathon_buehne.js';
const { V, land, gerade, FELIX, FRED, SITZ, schnitte } = B;
export async function build(R, plan) {
  return folge(R, plan, [{ id: 'titel', ab: 0, bau: (R) => land(R, 'm_mittag').szene((t, s) => {
    schnitte(s.cam, [[0, [[0, [3.3, 1.28, 1.0], [-0.9, 1.62, -0.55], 40], [9, [3.3, 1.28, 1.0], [-0.9, 1.62, -0.55], 40]]]], t);
    s.lauf('felix', FELIX, { weg: gerade(0, 0.95), s: 0.55 }, { hosebis: 0.42, fransen: 1, schaut: new V(1, 1.5, -2.4), gesicht: { augen: 'weit', brauen: 'hoch', mund: 'staunen' }, schweiss: 0.8 });
    s.auto(-0.5, -1.35, 0, { weg: 3 }, [['fahrer', B.FAHRER, SITZ.fahrer, { haltung: 'sitztamsteuer' }], ['fred', FRED, SITZ.hinten, { hand: { l: [-0.7, 1.62], r: [0.3, 0.72] }, schaut: s.cam, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' } }]]);
    s.staub({ ort: (q) => [-3.2, 0, -1.3], rate: 18, r1: 2.3, a: 0.6, streu: 0.8 });
  }) }]);
}
