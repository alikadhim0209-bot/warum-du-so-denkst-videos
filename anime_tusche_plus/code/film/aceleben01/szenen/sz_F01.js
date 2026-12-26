// sz_F01.js – Szene F01 (Sätze 76–77): Teach isst Kuchen an Deck, lacht, winkt ab. BAUPLAN Abschnitt 5.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB as BBF } from '/flach2d/figur_blackbeard_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz, wort, weich, klemme } from '../motor/zeit.js';
import { ruhe, gefuehl, schauZu, posenFolge, fertig, kopfPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen } from './hilf_ace.js';
import { deckCrew } from './hilf_ace_gruppen.js';
import { direkt } from './hilf_marine_ace.js';

export const szene = {
  id: 'F01', von: 76, bis: 77, ut: 'auto', stark: ['Teach', 'lacht', 'oben'], ein: { art: 'reissschwenk', richtung: 'links' },
  baue(b) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck' }), BO = ort.boden, AX = 170, TX = 700;
    const t1 = satz(76).start, tMann = wort(76, 'ein'), tEr = satz(77).start, tLacht = wort(77, 'lacht'), tNie = wort(77, 'nie'), tE = satz(78).start;
    const crew = deckCrew(b, ort, { anzahl: 3, art: 'tragen' });
    const ace = figur(b, erstelleAce, { x: AX, y: BO - 20, massstab: 0.45, ebene: 64, name: 'ace' }), te = figur(b, erstelleBlackbeard, { x: TX, y: BO + 6, massstab: 0.45 * BBF, ebene: 60, name: 'teach', outfit: 'bord' });
    const E = einstellungen('F01', [[t1, 'beide'], [tMann, 'teach'], [tEr, 'crew'], [tLacht, 'lacht'], [tNie, 'winkt']], tE);
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u; ort.zeichne(t); crew.zeichne(t, { t0: t1 - 1.2 });
      ruhe(te, t, { seed: 7, x: TX, y: BO + 6 });
      posenFolge(te, t, [{ t: t1 - 1, pose: 'kuchen' }, { t: tMann + 0.05, pose: 'kuchen' }, { t: tMann + 0.45, pose: 'essen' }, { t: tMann + 1.0, pose: 'essen' }, { t: tMann + 1.5, pose: 'kuchen' }, { t: tLacht - 0.1, pose: 'kuchen' }, { t: tLacht + 0.25, pose: 'lachen_teller' }, { t: tNie - 0.05, pose: 'lachen_teller' }, { t: tNie + 0.4, pose: 'abwinken_teller' }]);
      const biss = klemme((t - tMann - 0.55) / 0.3) * 0.5, l = weich(t, tLacht - 0.05, tLacht + 0.2);
      te.zustand.halt = { R: t < tNie - 0.05 ? 'kuchen' : null, L: 'teller' }; te.zustand.biss = biss; gefuehl(te, l > 0.5 && t < tNie + 0.5 ? 'lachen' : 'standard'); te.zustand.wackel = l * Math.sin(t * 14) * 0.7;
      if (n === 'teach') { const kaut = weich(t, tMann + 1.1, tMann + 1.3); te.zustand.mundAuf = t < tMann + 1.0 ? weich(t, tMann + 0.2, tMann + 0.5) : 0.25 * kaut * Math.abs(Math.sin(t * 10)); }
      schauZu(te, kopfPunkt(ace), n === 'teach' ? 0 : 0.5);
      ruhe(ace, t, { seed: 5, x: AX, y: BO - 20 }); gefuehl(ace, l > 0.5 ? 'lachen' : 'froh'); if (t > tEr) schauZu(ace, kopfPunkt(te), 0.8);
      fertig(te); fertig(ace); const k = kopfPunkt(te);
      direkt(b, { beide: [AX + 170, BO + 400, 1.4], teach: [k[0] - 10, k[1] - 150, 2.0], crew: [TX - 160, BO + 440, 1.12], lacht: [(AX + TX) / 2 + 20, BO + 430, 1.45], winkt: [k[0], k[1] - 170, 1.9] }[n], u, n === 'crew' ? [60, 0] : [0, 8]);
      autoUt(b, [ace, te]);
    } };
  },
};
