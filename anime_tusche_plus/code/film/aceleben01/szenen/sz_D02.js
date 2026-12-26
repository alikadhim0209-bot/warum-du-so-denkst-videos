// sz_D02.js – Szene D02 (Sätze 49–52): Marine-Bote mit Brief, Ace lehnt ab, will den Stärksten besiegen, Wolkenschatten. BAUPLAN Abschnitt 5.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleSpadeSchiff, setzeSchiff, punktWelt as schiffPunkt } from '/flach2d/schiffe_ace_plus.js';
import { erstelleBrief } from '/flach2d/dinge_ace_plus.js';
import { setzeSchatten } from '/flach2d/schatten_plus.js';
import { baue as baueMeer } from '../orte/meer.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { gefuehl, schauZu, greifen, halten, armZu, fertig, kopfPunkt, handPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, zeig } from './hilf_ace.js';
import { marineBote } from './hilf_ace_gruppen.js';
import { ding } from './hilf_faeden.js';
import { flocken } from './hilf_IJ_ace.js';
import { stellePaar, anBord, direkt } from './hilf_marine_ace.js';
import { flammen } from './hilf_feuer_ace.js';

export const szene = {
  id: 'D02', von: 49, bis: 52, ut: 'auto', stark: ['Samurai', 'lehnst', 'stärksten', 'Whitebeard'], ein: { art: 'vordergrund', sorte: 'zeitung' },
  baue(b) {
    const ort = legeOrt(b, baueMeer, { zeit: 'tag', breite: 6000, tief: true }), WL = 300, ms = 0.78;
    const S = stellePaar(b, erstelleSpadeSchiff, { x: 540, y: 400, massstab: ms }), SY = WL + S[0].masse.H * ms; setzeSchiff(S, {}, { y: SY });
    const pD = schiffPunkt(S[0], 'deck').p, AX = pD[0] + 330, ace = figur(b, erstelleAce, { massstab: 0.45, ebene: 62, name: 'ace', schatten: false }), M = masse(ace);
    const bote = marineBote(b, { x: AX - 330, y: pD[1], ebene: 58 }), brief = ding(b, erstelleBrief, { massstab: 0.4, ebene: 64, variante: 'siegel' }), fl = flammen(b, 65, { n: 5, breite: 100, hoehe: 170, seed: 4 }), as = flocken(b, 74, 14);
    const wbS = setzeSchatten(b, { wer: 'whitebeard', zeit: 'tag', ebene: 5, parallaxe: 0.12, massstab: 0.72, x: 660, y: 1360 });
    const t1 = satz(49).start, tPl = wort(49, 'Platz'), tBei = wort(49, 'bei'), tNi = wort(49, 'Samurai') + 0.1, tLe = satz(50).start, tAb = wort(50, 'ab'), tW = satz(51).start, tSt = wort(51, 'stärksten') - 0.1, tEr = satz(52).start, tWb = wort(52, 'Whitebeard') - 0.05, tE = satz(53).start;
    const E = einstellungen('D02', [[t1, 'beide'], [tBei, 'ace'], [tLe, 'brennt'], [tW, 'steht'], [tSt, 'zeigt'], [tEr, 'grinst'], [tWb, 'schatten', { weit: true }]], tE);
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u; ort.zeichne(t); setzeSchiff(S, { wiegen: t * 1.1, wind: t * 2.2, flagge: t * 6 }, { y: SY + 5 * Math.sin(t * 1.3) });
      wbS.wurzel.visible = n === 'schatten'; Object.assign(wbS.zustand, { form: 0.55 + 0.45 * weich(t, tWb - 0.1, tWb + 0.6), wind: Math.sin(t), t }); wbS.aktualisiere();
      const hat = t > tNi, botDa = t < tW; zeig(bote.figs, botDa);
      anBord(ace, S[0], t < tW ? 'deck' : 'stand', t, { seed: 5, dx: t < tW ? 330 : 0 }); ace.zustand.wind = 0.6; const k = kopfPunkt(ace), sL = punktWelt(ace, 'oberarm_L'), sR = punktWelt(ace, 'oberarm_R'), X = ace.wurzel.position.x, Y = ace.wurzel.position.y;
      gefuehl(ace, t < tLe ? 'ernst' : n === 'grinst' ? 'froh' : t < tW ? 'laecheln' : 'ernst');
      const nehm = weich(t, tNi - 0.4, tNi) * (1 - weich(t, tW - 0.1, tW + 0.1)), heb = weich(t, tNi, tNi + 0.45);
      if (nehm > 0) { greifen(ace, 'R', [sR[0] - 110 + 20 * heb, sR[1] - 60 + 50 * heb], nehm, { hand: 'faust' }); ace.zustand.arm.R = 'vor'; }
      if (t < tW) schauZu(ace, hat ? handPunkt(ace, 'R') : kopfPunkt(bote.fig), 0.7); else ace.zustand.blick = [0.5, 0.2];
      const zg = n === 'zeigt' ? weich(t, tSt, tSt + 0.4) : 0; if (zg > 0) { armZu(ace, 'L', [470, M.schulter.L[1] + 130], 1.7, zg, { knick: -1 }); ace.zustand.hand.L = zg > 0.6 ? 'faust' : 'locker'; ace.zustand.arm.L = 'vor'; }
      const br = weich(t, tAb - 0.35, tAb + 0.75), da = hat && t < tW; brief.halter.visible = da; if (da) { brief.zustand.brand = br; halten(ace, 'R', brief.halter, { winkel: -ace.punkte().hand_R.a }); brief.neu(); } fertig(ace);
      if (botDa) bote.zeichne(t, { salut: t1 + 0.35, reichen: tPl - 0.5, nimmt: tNi, ziel: [sR[0] - 130, sR[1] - 60], schau: hat ? kopfPunkt(ace) : null, schreck: tAb - 0.1, von: handPunkt(ace, 'R') });
      const hR = handPunkt(ace, 'R'); fl.zeichne(t, [hR[0], hR[1] + 8], da ? weich(t, tAb - 0.4, tAb) * (1 - 0.6 * weich(t, tAb + 0.6, tAb + 0.95)) : 0); as.zeichne(t, tAb, [hR[0], hR[1] + 40], { dauer: 1.6, breit: 200, hoch: 320 });
      direkt(b, { beide: [X - 165, Y + 420, 1.45], ace: [k[0] - 40, k[1] - 120, 2.1], brennt: [hR[0] + 60, hR[1] + 30, 2.0], steht: [X, Y + 420, 1.5], zeigt: [X + 60, Y + 470, 1.7], grinst: [k[0], k[1] - 90, 2.4], schatten: [X + 330, Y + 560, 0.9] }[n], u);
      autoUt(b, [ace, ...bote.figs].filter((f) => f.wurzel.visible));
    } };
  },
};
