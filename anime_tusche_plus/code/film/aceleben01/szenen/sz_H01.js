// sz_H01.js – Szene H01 (Sätze 102–106): Ketten schließen sich, Ace im tiefsten Stockwerk, Jinbe daneben, Garp vor dem Gitter, Aces Satz. BAUPLAN Abschnitt 5.
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { baue as baueGefaengnis } from '../orte/gefaengnis.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { ruhe, gefuehl, schauZu, armZu, fertig, kopfPunkt, handPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, knieSitz, rede } from './hilf_ace.js';
import { kette, glut } from './hilf_IJ_ace.js';
import { direkt, aceKniet } from './hilf_marine_ace.js';

export const szene = {
  id: 'H01', von: 102, bis: 106, ut: 'auto', stark: ['Marine', 'angekettet', 'Jinbe', 'Garp', 'Whitebeard'], ein: { art: 'vordergrund', sorte: 'mantel', richtung: 'rechts' },
  baue(b) {
    const ort = legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau', gefangener: false, staub: true }), BO = ort.boden, Y = BO - 10, AX = 420, JX = 1010, GX = 1590;
    const am = aceKniet(b, { x: AX, y: Y, massstab: 0.46, ebene: 62 });
    const jinbe = figur(b, erstelleJinbe, { x: JX, y: Y + 20, massstab: 0.3, ebene: 58, name: 'jinbe' }), garp = figur(b, erstelleGarp, { x: GX, y: Y, massstab: 0.31, ebene: 66, name: 'garp' });
    const kj = [kette(b, 60, 9), kette(b, 60, 9)], fu = glut(b, 72, 10, 0xffe9a0);
    const t1 = satz(102).start, tMar = wort(102, 'Marine'), tSitz = satz(103).start, tTief = wort(103, 'Stockwerk'), tNeb = satz(104).start, tJ = wort(104, 'Jinbe'), tG = satz(105).start, tSag = wort(105, 'sagst'), tV = satz(106).start, tNur = wort(106, 'Nur'), tE = satz(107).start;
    const E = einstellungen('H01', [[t1, 'ketten'], [tSitz, 'ace'], [tTief, 'gesicht'], [tNeb, 'beide'], [tJ, 'jinbe'], [tG, 'garp'], [tSag, 'garpnah'], [tV, 'sagt'], [tNur, 'sagt2']], tE);
    return { zeichne(t) {
      const e = E.bei(t), n = e.name, u = e.u; ort.zeichne(t);
      const zu = t >= tMar - 0.05, ruck = weich(t, tMar - 0.05, tMar + 0.05) * (1 - weich(t, tMar + 0.05, tMar + 0.5)), hebt = weich(t, tV - 0.4, tV + 0.1), beiJ = weich(t, tNeb - 0.1, tNeb + 0.4) * (1 - weich(t, tG - 0.3, tG));
      am.stelle(t, { kopf: (1 - hebt) * (1 - 0.5 * beiJ), zug: 0.7 * ruck, gesicht: 'ernst', lid: hebt > 0.5 ? 0.9 : 0.55, blick: hebt > 0.5 ? [0.5, 0.4] : [0.5 * beiJ, 0.4 * (1 - beiJ)] });
      am.ace.zustand.ketten = zu ? 1 : 0; if (rede(am.ace, t, 106, { geste: false })) am.ace.zustand.blick = [0.45, 0.35]; if (t > tNur + 0.9) gefuehl(am.ace, 'laecheln');
      am.fertig(); fu.zeichne(t, tMar - 0.02, handPunkt(am.ace, 'R'), { dauer: 0.6, breit: 120, hoch: 180 });
      // Jinbe sitzt auf den Fersen, Hände in Ketten vor den Knien außen
      ruhe(jinbe, t, { seed: 8, x: JX, y: Y + 20 }); knieSitz(jinbe, 1, { hoch: 0.78 }); gefuehl(jinbe, 'ernst'); schauZu(jinbe, n === 'garp' || n === 'garpnah' ? kopfPunkt(garp) : kopfPunkt(am.ace), 0.6); fertig(jinbe);
      ['L', 'R'].forEach((X, i) => { const h = handPunkt(jinbe, X); kj[i].zeichne(h, [JX + (X === 'L' ? 250 : -250), Y + 560], 40); });
      ruhe(garp, t, { seed: 2, x: GX, y: Y }); gefuehl(garp, 'traurig'); garp.zustand.mundAuf = 0; schauZu(garp, kopfPunkt(am.ace), 0.8); fertig(garp); void armZu;
      const hR = handPunkt(am.ace, 'R'), kA = kopfPunkt(am.ace), kJ = kopfPunkt(jinbe), kG = kopfPunkt(garp);
      direkt(b, { ketten: [hR[0] + 60, hR[1] - 30, 2.9], ace: [AX, Y + 330, 1.6], gesicht: [kA[0], kA[1] - 90, 2.6], beide: [(AX + JX) / 2 + 10, Y + 380, 0.97], jinbe: [kJ[0], kJ[1] - 110, 2.0], garp: [GX - 20, Y + 440, 1.35], garpnah: [kG[0], kG[1] - 90, 2.5], sagt: [kA[0], kA[1] - 110, 2.2], sagt2: [kA[0], kA[1] - 80, 3.0] }[n], u);
      autoUt(b, [am.ace, jinbe, garp], { reihe: ['unten', 'oben', 'mitte'] });
    } };
  },
};
