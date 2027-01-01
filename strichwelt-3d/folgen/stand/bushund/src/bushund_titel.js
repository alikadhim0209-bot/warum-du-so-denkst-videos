// Titelbild: Kalle gross mit Monatskarte, hinter ihm der verblüffte Herr Brumm
import * as H from './bushund_hilfe.js';
import { folge } from './folge.js';
const { M, BODEN, PI } = H;
export async function build(R, plan) {
  return folge(R, plan, [{ ...H.szene('titel', 0, 'tag', () => [[0, (s, t) => { s.bus.wz = null; s.fahre(0, { x: -29, tuer: 1 }); s.bus.anzK.visible = s.bus.anz.m.visible = false;
    s.kam([[0, [0.5, 1.22, -0.02], [2.3, 1.38, 0.0], 62], [99, [0.5, 1.22, -0.02], [2.3, 1.38, 0.0], 62]], 0, { wackeln: 0 });
    s.hund('kalle', 1.62, BODEN, 0.16, { r: PI, sitz: 1, hoch: 0.04, neig: 0.14, wedel: 0.6 }, 0.4, { ...H.H.stolz, laune: 1, lid: 0, weit: 0.25 }, { gross: 1.35, pendel: 0.1 });
    s.mensch('brumm', 2.5, BODEN, -0.34, { haltung: 'beugtvor', koerper: 0.12, schaut: [1.6, 1.1, 0.1], gesicht: M.baff, nick: -0.25, blinzeln: false }, 0.4); }]]), ab: 0, look: { line: 0.66, bloom: 0.45, thick: 1.3 }, ueber: (c, t, B) => H.haken(c, 1, B, -1, 99, [['FÄHRT', '#ffffff', 1.25], ['ALLEIN BUS', '#ffd21f', 1.2]], 0.1) }]);
}
