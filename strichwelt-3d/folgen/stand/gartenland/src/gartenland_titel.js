// Vorschaubild: Koenig Fred streng hinter der Schranke, daneben die Katze mit Grenzermuetze. Schrift legt gartenland_titel.py darauf.
import { folge } from './folge.js';
import { buehne, schnitte } from './gartenland_buehne.js';
import * as H from './gartenland_dinge.js';
export async function build(R, plan) {
  return folge(R, plan, [{ id: 'titel', ab: 0, bau: (R) => buehne(R, 'tag').szene((t, s) => {
    schnitte(s.cam, [[0, [[0, [4.62, 1.3, 5.75], [4.62, 1.66, 9], 29], [9, [4.62, 1.3, 5.75], [4.62, 1.66, 9], 29]]]], t);
    s.fredonien(3, { w: 0, haus: false, bogen: false, auf: 1 }); s.schuppen();
    s.fred(3.95, 8.75, { haltung: 'inhueften', nach: s.cam, schaut: s.cam, gesicht: { augen: 'halb', brauen: 'streng', mund: 'klein' }, blinzeln: false }, 3);
    s.katze({ x: 5.2, y: 0.84, z: 8.66, r: Math.PI / 2, s: 1.15, haltung: 'sitzt', lid: 0.35, braue: 1, starrt: 1, schwanz: 'legt' }, 3);
    s.ding('titeltonne', (W) => H.tonne3(W), [5.2, 0.11, 8.72]);
  }) }]);
}
