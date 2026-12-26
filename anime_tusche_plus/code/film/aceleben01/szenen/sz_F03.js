// sz_F03.js – Szene F03 (Sätze 81–85): Ace packt, Whitebeard hält ihn fest, Ace schiebt die Hand weg. BAUPLAN Abschnitt 5.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB as WBF } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleRucksack } from '/flach2d/dinge_ace_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz, wort, weich, mische } from '../motor/zeit.js';
import { ruhe, gefuehl, schauZu, greifen, halten, fertig, kopfPunkt, handPunkt, punktWelt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, zeig, rede } from './hilf_ace.js';
import { deckCrew } from './hilf_ace_gruppen.js';
import { ding } from './hilf_faeden.js';
import { direkt } from './hilf_marine_ace.js';

export const szene = {
  id: 'F03', von: 81, bis: 85, ut: 'auto', stark: ['Schuld', 'fest', 'Gefühl', 'nicht', 'Vaters'], ein: { art: 'klinge' },
  baue(b) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'morgen', halbmast: true }), BO = ort.boden, AX = 330, WX = 800;
    const crew = deckCrew(b, ort, { anzahl: 4, art: 'still', plaetze: [[45, BO + 36], [600, BO + 44], [-235, BO + 52], [1080, BO + 54]] });
    const ace = figur(b, erstelleAce, { x: AX, y: BO - 20, massstab: 0.45, ebene: 62, name: 'ace' }), wb = figur(b, erstelleWhitebeard, { x: WX, y: BO - 6, massstab: 0.45 * WBF, ebene: 64, name: 'whitebeard' });
    const sack = ding(b, erstelleRucksack, { massstab: 0.42, ebene: 66, punkt: 'griff' });
    const t1 = satz(81).start, tAlso = wort(81, 'also'), tSch = wort(81, 'deine'), tW = satz(82).start, tL = satz(83).start, tSl = wort(83, 'schlechtes'), tDu = satz(84).start, tNi = wort(84, 'nicht'), tEr = satz(85).start, tMei = wort(85, 'meines'), tE = satz(86).start;
    const E = einstellungen('F03', [[t1, 'packt'], [tAlso, 'nah'], [tSch, 'hart'], [tW, 'hand'], [tL, 'wb'], [tSl, 'beide'], [tDu, 'schiebt'], [tEr, 'sagt'], [tMei, 'sagt2']], tE);
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u; ort.zeichne(t); crew.zeichne(t, { ziel: [AX, BO + 500] });
      const da = t > tW - 0.1; zeig(wb, da);
      const zieht = weich(t, tAlso, tAlso + 0.35) * (1 - weich(t, tSch - 0.2, tSch + 0.1)), weg = weich(t, tNi - 0.2, tNi + 0.3);
      ruhe(ace, t, { seed: 5, x: AX, y: BO - 20 }); gefuehl(ace, t > tEr ? 'wut' : 'ernst'); if (n === 'hart') ace.zustand.lid = 0.7;
      const sR = punktWelt(ace, 'oberarm_R'), sL = punktWelt(ace, 'oberarm_L');
      // Rucksack hängt in der rechten Hand (Bild links), beim Festziehen geht die Hand an den Riemen hoch
      greifen(ace, 'R', [sR[0] - 76 - 14 * (1 - zieht), mische(sR[1] - 214, sR[1] - 120, zieht)], 1, { hand: 'faust' }); ace.zustand.arm.R = 'vor';
      // Whitebeards Hand auf der Schulter, Ace schiebt sie weg
      const k = weich(t, tW + 0.05, tW + 0.65) * (1 - weg), Z = [mische(WX - 150, sL[0] + 12, k), mische(BO + 560, sL[1] + 34, k)];
      ruhe(wb, t, { seed: 3, x: WX, y: BO - 6 }); greifen(wb, 'R', Z, Math.max(k, 0.001), { hand: 'offen' }); wb.zustand.arm.R = 'vor'; gefuehl(wb, t < tL ? 'ernst' : 'sorge'); schauZu(wb, kopfPunkt(ace), 0.8);
      const sp = rede(wb, t, 83, { geste: false }); void sp;
      if (t > tDu - 0.05 && t < tEr + 0.4) { const g = weich(t, tDu, tNi - 0.15) * (1 - weich(t, tEr - 0.1, tEr + 0.35)); const h = handPunkt(wb, 'R'); greifen(ace, 'L', [mische(sL[0] + 70, h[0] - 6, g), mische(sL[1] - 150, h[1] - 44, g)], g, { hand: 'offen' }); ace.zustand.arm.L = 'vor'; }
      if (n === 'schiebt') schauZu(ace, [WX, BO + 200], 0.3); if (t > tEr - 0.1) { schauZu(ace, kopfPunkt(wb), n === 'sagt2' ? 0.2 : 0.8); rede(ace, t, 85, { geste: 'L', seed: 4 }); }
      halten(ace, 'R', sack.halter, { winkel: -ace.punkte().hand_R.a + 0.04 * Math.sin(t * 2.1) }); fertig(wb); fertig(ace); sack.zustand.offen = 1 - weich(t, tAlso - 0.4, tAlso); sack.zustand.fuell = 0.8; sack.neu();
      const kA = kopfPunkt(ace), kW = kopfPunkt(wb), hh = handPunkt(wb, 'R');
      direkt(b, { packt: [AX - 10, BO + 400, 1.5], nah: [kA[0] - 40, kA[1] - 150, 2.1], hart: [kA[0], kA[1] - 70, 3.0], hand: [sL[0] + 30, sL[1] + 60, 2.3], wb: [kW[0], kW[1] - 160, 1.9], beide: [(AX + WX) / 2 - 10, BO + 510, 1.2], schiebt: [hh[0] - 30, sL[1] + 10, 2.0], sagt: [kA[0] + 10, kA[1] - 110, 2.2], sagt2: [kA[0], kA[1] - 70, 3.0] }[n], u);
      autoUt(b, [ace, wb].filter((f) => f.wurzel.visible));
    } };
  },
};
