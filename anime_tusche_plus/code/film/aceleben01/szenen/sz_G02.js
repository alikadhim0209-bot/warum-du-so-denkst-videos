// sz_G02.js – Szene G02 (Sätze 90–95): Alabasta, Ace trifft Ruffy und seine Crew, verbeugt sich, gibt ihm den Zettel. BAUPLAN Abschnitt 5.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleNami } from '/flach2d/figur_nami_plus.js';
import { erstelleLysop } from '/flach2d/figur_lysop_plus.js';
import { erstelleSanji } from '/flach2d/figur_sanji_plus.js';
import { erstelleChopper } from '/flach2d/figur_chopper_plus.js';
import { baue as baueWueste } from '../orte/wueste.js';
import { satz, wort, weich, mische } from '../motor/zeit.js';
import { ruhe, gefuehl, schauZu, greifen, haltFuesse, fertig, kopfPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, zeig, zeigeOrt, rede, fange } from './hilf_ace.js';
import { handAufsichtAce } from './hilf_ace_faeden.js';
import { direkt } from './hilf_marine_ace.js';

export const szene = {
  id: 'G02', von: 90, bis: 95, ut: 'auto', stark: ['Alabasta', 'Bruder', 'Crew', 'verbeugst', 'Zettel'], ein: { art: 'wirbel', farbe: 0xe8c890 },
  baue(b) {
    const ort = legeOrt(b, baueWueste, {}), BO = ort.boden, AX = 300, RX = 760, ha = fange(b, () => handAufsichtAce(b, { boden: 'sand', kamera: false }));
    const ace = figur(b, erstelleAce, { x: AX, y: BO, massstab: 0.45, ebene: 62, name: 'ace' }), ruffy = figur(b, erstelleRuffy17x, { x: RX, y: BO - 6, massstab: 0.45, ebene: 63, name: 'ruffy' });
    const crew = [[erstelleZoro, 560], [erstelleNami, 1090], [erstelleLysop, 1260], [erstelleSanji, 925], [erstelleChopper, 1420]].map(([e, x], i) => figur(b, e, { x, y: BO + 46, massstab: 0.4, ebene: 46 + i * 0.4, name: 'crew' + i }));
    const t1 = satz(90).start, tTr = wort(90, 'triffst'), tBr = wort(90, 'kleinen'), tC = satz(91).start, tVer = satz(92).start, tBit = wort(92, 'bittest'), tG = satz(93).start, tZ = wort(93, 'Zettel'), tS = satz(94).start, tM = satz(95).start, tE = satz(96).start;
    const E = einstellungen('G02', [[t1, 'ace'], [tTr, 'beide'], [tBr, 'faust'], [tC, 'crew'], [tVer, 'bogen'], [tBit, 'staunt'], [tG, 'hand'], [tS, 'sagt'], [tM, 'zettel']], tE);
    return { zeichne(t) {
      const e = E.bei(t), n = e.name, u = e.u, hand = n === 'hand' || n === 'zettel';
      ha.zeige(hand); zeigeOrt(ort, !hand); zeig(ace, !hand); zeig(ruffy, !hand && n !== 'ace' && n !== 'sagt'); zeig(crew, ['crew', 'bogen', 'staunt'].includes(n));
      if (hand) { ha.r.zeichne(t, 'heil', { geben: weich(t, tG + 0.1, tZ + 0.55) }); direkt(b, [540, 960, n === 'zettel' ? 1.45 : 1.08], u); autoUt(b, [], { reihe: ['oben', 'unten'] }); return; }
      ort.zeichne(t);
      const fa = weich(t, tBr - 0.15, tBr + 0.35) * (1 - weich(t, tC - 0.05, tC + 0.3)), bo = weich(t, tVer + 0.25, tVer + 0.9) * (1 - weich(t, tG - 0.2, tG + 0.2));
      ruhe(ace, t, { seed: 5, x: mische(AX, AX + 36, fa), y: BO }); ace.zustand.wind = 0.8; gefuehl(ace, n === 'ace' ? 'ernst' : bo > 0.4 ? 'ernst' : 'lachen');
      ruhe(ruffy, t, { seed: 3, x: mische(RX, RX - 36, fa), y: BO - 6 }); gefuehl(ruffy, n === 'staunt' || bo > 0.3 ? 'schreck' : 'lachen'); if (bo > 0.3) ruffy.zustand.mundAuf = 0;
      const FX = (AX + RX) / 2, FY = BO + 470 + 6 * Math.sin(t * 9) * fa;
      if (fa > 0) { greifen(ace, 'L', [FX - 26, FY], fa, { hand: 'faust' }); greifen(ruffy, 'R', [FX + 26, FY], fa, { hand: 'faust' }); }
      schauZu(ace, bo > 0.2 ? [700, BO + 200] : kopfPunkt(ruffy), n === 'ace' ? 0 : 0.8); schauZu(ruffy, kopfPunkt(ace), 0.8);
      if (bo > 0) { haltFuesse(ace, () => { const K = ace.knochen; K.becken.position.x -= 14 * bo; K.bauch.rotation.z -= 0.06 * bo; K.brust.rotation.z -= 0.08 * bo; K.brust.position.y -= 46 * bo; K.hals.position.y -= 70 * bo; K.kopf.position.y -= 74 * bo; K.kopf.rotation.z -= 0.1 * bo; }); ace.zustand.lid = 1 - 0.9 * bo; }
      if (n === 'sagt') { rede(ace, t, 94, { geste: 'L', seed: 3 }); ace.zustand.blick = [0.25, 0.1]; }
      const da = n === 'staunt';
      crew.forEach((c, i) => { ruhe(c, t, { seed: 21 + i, x: null, y: null }); gefuehl(c, da ? 'schreck' : ['ernst', 'lachen', 'lachen', 'lachen', 'lachen'][i]); if (da) c.zustand.mundAuf = 0; schauZu(c, kopfPunkt(ace), 0.7); });
      fertig(ace); fertig(ruffy); crew.forEach(fertig); const k = kopfPunkt(ace);
      direkt(b, { ace: [AX + 60, BO + 420, 1.35], beide: [FX, BO + 430, 1.4], faust: [FX, FY - 30, 2.9], crew: [960, BO + 420, 1.0], bogen: [FX + 40, BO + 410, 1.3], staunt: [930, BO + 430, 1.15], sagt: [k[0], k[1] - 90, 2.3] }[n], u, n === 'crew' || n === 'staunt' ? [40, 0] : [0, 8]);
      autoUt(b, [ace, ruffy, ...crew].filter((f) => f.wurzel.visible));
    } };
  },
};
