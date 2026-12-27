// sz_F04.js – Szene F04 (Sätze 86–88): Ace springt ins Feuer-Boot und fährt allein los, Sturm am Horizont (Ende von Teil 2). BAUPLAN Abschnitt 5.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB as WBF } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleFeuerboot, setzeSchiff, punktWelt as schiffPunkt } from '/flach2d/schiffe_ace_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { baue as baueMeer } from '../orte/meer.js';
import { satz, wort, weich, anteil, mische } from '../motor/zeit.js';
import { ruhe, gefuehl, armZu, beinZu, haltFuesse, fertig, kopfPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, zeig, zeigeOrt } from './hilf_ace.js';
import { stelle, stellePaar, anBord, direkt } from './hilf_marine_ace.js';

export const szene = {
  id: 'F04', von: 86, bis: 88, ut: 'auto', stark: ['Boot', 'Feuer', 'allein', 'zerstört'], ein: { art: 'schub', richtung: 'links' },
  baue(b) {
    const t1 = satz(86).start, tDas = wort(86, 'dein'), tAl = satz(87).start, tEs = satz(88).start, tDie = wort(88, 'die', 2), tE = satz(89).start;
    const bord = legeOrt(b, baueWbDeck, { teil: 'bordwand', zeit: 'abend' }), meer = legeOrt(b, baueMeer, { zeit: 'abend', gewitter: true, blitz: [tDie + 0.55, tDie + 1.35], tief: true });
    const W = bord.anker.wasser, WL = 315, ms = 0.5, BY = W[1] + 70;
    const b1 = stellePaar(b, erstelleFeuerboot, { x: W[0], y: BY, massstab: ms, ebeneHinten: 76, ebeneVorn: 79, zustand: { ansicht: 'seite', wasser: 0 } }), b2 = stellePaar(b, erstelleFeuerboot, { x: 700, y: WL + 110 * ms, massstab: ms, zustand: { ansicht: 'seite', wasser: 0 } });
    const klein = stelle(b, erstelleFeuerboot, { x: 540, y: WL + 230, massstab: 0.12, ebene: 45, zustand: { ansicht: 'seite', wasser: 0 } });
    const a1 = figur(b, erstelleAce, { massstab: 0.45, ebene: 77, name: 'ace_spring', schatten: false }), a2 = figur(b, erstelleAce, { massstab: 0.45, ebene: 60, name: 'ace', schatten: false }), a3 = figur(b, erstelleAce, { massstab: 0.108, ebene: 44, name: 'ace_fern', schatten: false });
    const wb = figur(b, erstelleWhitebeard, { x: 540, y: bord.boden, massstab: 0.45 * WBF, ebene: 60, name: 'whitebeard', schatten: false });
    const E = einstellungen('F04', [[t1, 'sprung'], [tDas, 'boot'], [tAl, 'wb'], [tEs, 'ace'], [tDie, 'sturm']], tE);
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u, bo = n === 'sprung' || n === 'wb';
      zeigeOrt(bord, bo); zeigeOrt(meer, !bo); (bo ? bord : meer).zeichne(t);
      for (const s of b1) s.wurzel.visible = n === 'sprung'; for (const s of b2) s.wurzel.visible = n === 'boot' || n === 'ace'; klein.wurzel.visible = n === 'sturm'; zeig(a1, n === 'sprung'); zeig(a2, n === 'boot' || n === 'ace'); zeig(a3, n === 'sturm'); zeig(wb, n === 'wb');
      if (n === 'sprung') {
        const tAb = t1 + 0.15, tL = t1 + 1.0, T = tL - tAb, q = anteil(t, tAb, tL), ruck = Math.exp(-Math.max(0, t - tL) * 5) * Math.sin(Math.max(0, t - tL) * 16) * 26;
        setzeSchiff(b1, { wiegen: t * 1.4, wind: t * 2, flagge: t * 5, flamme: weich(t, tL + 0.15, tL + 0.5), flammeT: t, gischt: 0.4 }, { y: BY - ruck });
        const z = schiffPunkt(b1[0], 'stand').p, x = mische(z[0] - 210, z[0], q), s = q * T, G = 4035, y = q < 1 ? 1010 + ((z[1] - 1010) / T + G * T / 2) * s - G * s * s / 2 : z[1];   // Ace 720 px = 1,75 m → g = 4035 px/s²
        ruhe(a1, t, { seed: 5, x, y }); gefuehl(a1, 'ernst'); a1.zustand.wind = 0.8;
        const holt = q <= 0 ? weich(t, tAb - 0.2, tAb - 0.03) : 1 - weich(t, tAb, tAb + 0.08), na = t - tL, fed = na > 0 ? Math.min(1, na / 0.09) * Math.exp(-Math.max(0, na - 0.09) * 6) : 0, tief = Math.max(0.8 * holt, fed);
        if (tief > 0.01) { haltFuesse(a1, () => { a1.knochen.becken.position.y -= 150 * tief; a1.knochen.brust.rotation.z += 0.05 * tief; }); for (const [X, v] of [['L', 1], ['R', -1]]) { const p = a1.punkte()['oberarm_' + X].p; armZu(a1, X, [p[0] + v * (150 + 60 * fed), p[1] - 300 + 60 * fed], v * 0.4, tief, { knick: v }); } }
        const f = q > 0 && q < 1 ? Math.min(1, q * 5, (1 - q) * 6) : 0; if (f > 0) { armZu(a1, 'L', [470, 1330], 2.0, f, { knick: -1 }); armZu(a1, 'R', [-480, 1210], -1.7, f, { knick: 1 }); beinZu(a1, 'L', [mische(80, 104, f), 70 + 250 * f], 0.15); beinZu(a1, 'R', [mische(-80, -96, f), 70 + 40 * f], -0.1); }
        fertig(a1); direkt(b, [W[0] - 60, 900 + 80 * weich(t, tAb - 0.15, tAb + 0.2) * (1 - weich(t, tAb + 0.35, tL)), 0.98], u, [0, -40]); autoUt(b, [a1]); return;
      }
      if (n === 'wb') { ruhe(wb, t, { seed: 3, x: 540, y: bord.boden }); gefuehl(wb, 'sorge'); wb.zustand.blick = [0.8, -0.2]; wb.zustand.mundAuf = 0; wb.zustand.wind = 0.6; fertig(wb); const k = kopfPunkt(wb); direkt(b, [k[0], k[1] - 150, 1.7], u); autoUt(b, [wb]); return; }
      if (n === 'sturm') {
        const x = 540 + 60 * u; setzeSchiff(klein, { wiegen: t * 1.6, wind: t * 3, flagge: t * 6, flamme: 1, flammeT: t, gischt: 0.7 }, { x, y: WL + 230 + 3 * Math.sin(t * 2) }); anBord(a3, klein, 'stand', t, { seed: 2 }); fertig(a3);
        direkt(b, [560, 860, 0.98], u, [0, 30]); autoUt(b, [], { reihe: ['unten'] }); return;
      }
      setzeSchiff(b2, { wiegen: t * 1.5, wind: t * 3, flagge: t * 7, flamme: 1, flammeT: t, gischt: 0.8, neigung: 0.07 + 0.03 * Math.sin(t * 2.4) }, { y: WL + 110 * ms + 12 * Math.sin(t * 2.4) });
      anBord(a2, b2[0], 'stand', t, { seed: 2 }); gefuehl(a2, 'ernst'); a2.zustand.wind = 1; fertig(a2); const k = kopfPunkt(a2);
      direkt(b, n === 'boot' ? [690, 760, 1.0] : [k[0], k[1] - 80, 2.5], u, [14, 4]); autoUt(b, [a2]);
    } };
  },
};
