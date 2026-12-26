// Probe: Maße der drei Kinder an der Lichtung (nur Zahlen für sz_C01.js). Aufruf: o=test:sz_C01_mass
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { baue as baueBerg } from '../orte/corvo_berg.js';
import { ruhe, fertig, kopfPunkt, masse, punktWelt, zuWelt } from '../motor/bewegung_plus.js';
import { legeOrt, figur } from './hilf_plus.js';
import { ohneBlessuren, figurHoehe } from './hilf_ace.js';
const M = 0.55;
export const szene = { id: 'mass', von: 29, bis: 31, ut: 'auto',
  baue(b) {
    const ort = legeOrt(b, baueBerg, { teil: 'lichtung', zeit: 'tag' }), BO = ort.boden, [SX, ST] = ort.anker.stumpf_oben;
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: SX, y: BO + 10, massstab: M, ebene: 29, name: 'ace', schatten: false }));
    const sabo = figur(b, erstelleSaboKind, { x: SX - 225, y: BO - 10, massstab: M, ebene: 62, name: 'sabo', hut: true });
    const ruffy = ohneBlessuren(figur(b, erstelleRuffyKindBerg, { x: SX + 225, y: BO - 10, massstab: M, ebene: 62, name: 'ruffy' }));
    const r = (v) => Array.isArray(v) ? v.map((x) => Math.round(x)) : Math.round(v * 100) / 100;
    for (const f of [ace, sabo, ruffy]) {
      ruhe(f, 0, { seed: 1 }); fertig(f);
      const Mm = masse(f), m = f.wurzel.scale.x, k = kopfPunkt(f);
      console.log('MASS', f.name, JSON.stringify({ m: r(m), f: r(Mm.f), hoehe: r(figurHoehe(f)), kopf: r(k), kopfHalb: r([Mm.kopfB * 0.5 * m, Mm.kopfH * 0.52 * m]), kinn: r(k[1] - Mm.kopfH * 0.52 * m), scheitel: r(k[1] + Mm.kopfH * 0.52 * m),
        schL: r(zuWelt(f, Mm.schulter.L)), schR: r(zuWelt(f, Mm.schulter.R)), arm: r((Mm.OA + Mm.UA) * m), handL: r(punktWelt(f, 'hand_L', [0, 0])), handR: r(punktWelt(f, 'hand_R', [0, 0])), hueft: r(zuWelt(f, Mm.hueft.L)), gesichter: f.gesichter, zustand: Object.keys(f.zustand).join(',') }));
    }
    console.log('MASS ort', JSON.stringify({ BO, SX, ST, bereich: ort.bereich, anker: Object.keys(ort.anker) }));
    return { zeichne(t) { ort.zeichne(t); for (const f of [ace, sabo, ruffy]) { ruhe(f, t, { seed: 2 }); fertig(f); } b.schaue(540, 760, 1.2, 0); } };
  } };
export const szenen = [szene];
