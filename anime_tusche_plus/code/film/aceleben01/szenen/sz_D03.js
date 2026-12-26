// sz_D03.js – Szene D03 (Sätze 53–54): Jinbe stellt sich Ace entgegen, fünf Tage Feuer gegen Wasser, beide sinken auf die Knie. BAUPLAN Abschnitt 5.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { baue as baueFelsinsel } from '../orte/felsinsel.js';
import { satz, wort, weich, anteil } from '../motor/zeit.js';
import { ruhe, gehen, gefuehl, schauZu, armZu, haltFuesse, fertig, kopfPunkt, handPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, knieSitz } from './hilf_ace.js';
import { direkt } from './hilf_marine_ace.js';
import { strahl, WASSER } from './hilf_feuer_ace.js';

export const szene = {
  id: 'D03', von: 53, bis: 54, ut: 'auto', stark: ['Jinbe', 'fünf', 'Tage', 'keiner'], ein: { art: 'wirbel', farbe: 0x6fb6e4 },
  baue(b) {
    const t1 = satz(53).start, tJ = wort(53, 'Fischmensch'), tK = satz(54).start, tT = wort(54, 'Tage'), tU = wort(54, 'lang') + 0.25, tN = wort(54, 'keiner') - 0.1, tE = satz(55).start;
    const ort = legeOrt(b, baueFelsinsel, { zeit: 'tag', zyklus: [tK + 0.25, 0.32], naechte: 5, ende: 'abend', dampf: [tK + 0.2, tN + 0.4] }), BO = ort.boden, AX = 165, JX = 935;
    const ace = figur(b, erstelleAce, { x: AX, y: BO, massstab: 0.45, ebene: 62, name: 'ace' }), ji = figur(b, erstelleJinbe, { x: JX, y: BO + 5, massstab: 0.33, ebene: 60, name: 'jinbe' }), MA = masse(ace), MJ = masse(ji);
    const f = strahl(b, 88, { n: 12, d0: 30, d1: 74 }), w = strahl(b, 88.4, { n: 12, d0: 34, d1: 76, farben: WASSER, seed: 7 });
    const E = einstellungen('D03', [[t1, 'beide'], [tJ, 'jinbe'], [tK, 'schlag'], [tT, 'ace'], [tU, 'schlag2'], [tN, 'knien']], tE);
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u; ort.zeichne(t);
      const kampf = weich(t, tK - 0.15, tK + 0.15) * (1 - weich(t, tN - 0.1, tN + 0.2)), stoss = 0.5 + 0.5 * Math.sin((t - tK) * 7.4), sink = weich(t, tN, tN + 0.55), atem = Math.sin(t * 6.5) * sink;
      if (t < t1 + 1.3) gehen(ace, t, { x0: AX - 330, x1: AX, y: BO, t0: t1 - 0.5, t1: t1 + 1.2, seed: 5 }); else ruhe(ace, t, { seed: 5, x: AX, y: BO }); ruhe(ji, t, { seed: 8, x: JX, y: BO + 5 });
      gefuehl(ace, kampf > 0.3 ? 'wut' : 'ernst'); gefuehl(ji, kampf > 0.3 ? 'wut' : 'ernst'); schauZu(ace, kopfPunkt(ji), 0.7); schauZu(ji, kopfPunkt(ace), 0.7);
      if (kampf > 0) {
        haltFuesse(ace, () => { ace.knochen.becken.position.x += (10 + 30 * stoss) * kampf; ace.knochen.brust.rotation.z -= 0.08 * kampf; }); haltFuesse(ji, () => { ji.knochen.becken.position.x -= (10 + 30 * stoss) * kampf; ji.knochen.brust.rotation.z += 0.06 * kampf; });
        armZu(ace, 'L', [MA.schulter.L[0] + (0.52 + 0.22 * stoss) * (MA.OA + MA.UA), MA.schulter.L[1] - 20], 1.5, kampf, { knick: 'tief' }); ace.zustand.hand.L = 'faust'; ace.zustand.arm.L = 'vor';
        armZu(ji, 'R', [MJ.schulter.R[0] - (0.5 + 0.2 * stoss) * (MJ.OA + MJ.UA), MJ.schulter.R[1] - 30], -1.5, kampf, { knick: 'tief' }); ji.zustand.hand.R = 'faust'; ji.zustand.arm.R = 'vor';
        ace.zustand.flammen = 0.7 * kampf; ace.zustand.flammenT = t;
      }
      if (sink > 0) { knieSitz(ace, sink, { hoch: 0.86 }); knieSitz(ji, sink, { hoch: 0.86 }); for (const q of [ace, ji]) { q.knochen.brust.rotation.z += 0.02 * atem; q.zustand.mundAuf = sink * (0.35 + 0.25 * Math.sin(t * 6.5)); q.zustand.lid = 1 - 0.3 * sink; } }
      fertig(ace); fertig(ji); const hA = handPunkt(ace, 'L'), hJ = handPunkt(ji, 'R'), MX = (hA[0] + hJ[0]) / 2 + 16 * Math.sin(t * 9), MY = (hA[1] + hJ[1]) / 2, da = kampf * (n === 'knien' ? 1 - anteil(t, tN, tN + 0.25) : 1);
      f.zeichne(t, [hA[0] + 26, hA[1]], [MX, MY], da); w.zeichne(t, [hJ[0] - 26, hJ[1]], [MX, MY], da);
      const kA = kopfPunkt(ace), kJ = kopfPunkt(ji), C = (AX + JX) / 2;
      direkt(b, { beide: [C, BO + 440, 1.02], jinbe: [kJ[0], kJ[1] - 190, 1.7], schlag: [C, BO + 470, 1.04], ace: [kA[0] + 80, kA[1] - 120, 1.95], schlag2: [C, MY - 60, 1.1], knien: [C, BO + 380, 1.04] }[n], u);
      autoUt(b, [ace, ji], { reihe: ['unten', 'oben', 'mitte'] });
    } };
  },
};
