// sz_G01.js – Szene G01 (Satz 89): das Feuer-Boot rast durch den Sturm, Ace hält den Hut fest. BAUPLAN Abschnitt 5.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleFeuerboot, setzeSchiff } from '/flach2d/schiffe_ace_plus.js';
import { baue as baueMeer } from '../orte/meer.js';
import { satz, wort } from '../motor/zeit.js';
import { gefuehl, greifen, fertig, kopfPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen } from './hilf_ace.js';
import { stellePaar, anBord, direkt } from './hilf_marine_ace.js';

export const szene = {
  id: 'G01', von: 89, bis: 89, ut: 'auto', stark: ['jagst', 'Meer'], ein: { art: 'vordergrund', sorte: 'welle', richtung: 'links' },
  baue(b) {
    const t1 = satz(89).start, tHalb = wort(89, 'halbe'), tE = satz(90).start, ort = legeOrt(b, baueMeer, { zeit: 'sturm', blitz: [t1 + 0.5, tHalb + 0.5], tief: true }), WL = 315, ms = 0.5;
    const boot = stellePaar(b, erstelleFeuerboot, { x: 700, y: WL + 110 * ms, massstab: ms, zustand: { ansicht: 'seite', wasser: 0 } }), ace = figur(b, erstelleAce, { massstab: 0.45, ebene: 60, name: 'ace', schatten: false });
    const E = einstellungen('G01', [[t1, 'boot'], [tHalb, 'ace']], tE);
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u; ort.zeichne(t);
      setzeSchiff(boot, { wiegen: t * 2.2, wind: t * 5, flagge: t * 9, flamme: 1, flammeT: t, gischt: 1, neigung: 0.16 + 0.08 * Math.sin(t * 3.4) }, { y: WL + 110 * ms + 40 + 34 * Math.sin(t * 3.4) });
      anBord(ace, boot[0], 'stand', t, { seed: 2 }); const k = kopfPunkt(ace), M = masse(ace), s = ace.wurzel.scale.y;
      greifen(ace, 'L', [k[0] + 0.5 * M.kopfH * s, k[1] + 0.42 * M.kopfH * s], 1, { hand: 'offen' }); ace.zustand.arm.L = 'vor'; ace.zustand.wind = 1; gefuehl(ace, 'ernst'); fertig(ace);
      direkt(b, n === 'boot' ? [700, 790, 0.98] : [k[0] + 10, k[1] - 90, 2.3], u, [14, 6]); autoUt(b, [ace]);
    } };
  },
};
