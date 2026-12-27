// sz_I04.js – Szene I04 (Sätze 128–130): Ace in Ruffys Armen, Danke, er stirbt mit einem Lächeln. BAUPLAN Abschnitt 5.
// Abweichung vom Bauplan: Ace rutscht nicht zu Boden. Er bleibt in Ruffys Armen, nur seine Hand sinkt und die Augen gehen zu (würdiger, keine schräge Liegepose).
import { baue as baueMarine } from '../orte/marineford.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { legeOrt, autoUt } from './hilf_plus.js';
import { einstellungen } from './hilf_ace.js';
import { flocken, rauchWolken } from './hilf_IJ_ace.js';
import { umarmung } from './hilf_umarmung_ace.js';

export const szene = {
  id: 'I04', von: 128, bis: 130, ut: 'auto', stark: ['Antwort', 'geliebt', 'Lächeln'], ein: { art: 'blinzeln' },
  baue(b) {
    const ort = legeOrt(b, baueMarine, { teil: 'ruinen', kalt: [0, 999] }), BO = ort.boden, RM = ort.anker.ruinen_mitte ?? [1400, 400];
    const um = umarmung(b, { x: RM[0] - 250, y: BO - 30 }), asche = flocken(b, 74, 22, 0x6a6460), rauch = rauchWolken(b, 57, 7, 0x4a4650, 0.3);
    const t1 = satz(128).start, tAnt = wort(128, 'Antwort'), tDanke = satz(129).start, tGel = wort(129, 'geliebt'), tDu = satz(130).start, tLae = wort(130, 'Lächeln'), tE = satz(131).start;
    const E = einstellungen('I04', [[t1, 'nah'], [tAnt, 'ruffy'], [tDanke, 'ace'], [tDu, 'beide'], [tLae, 'weit', { weit: true }]], tE);
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u;
      ort.zeichne(t); rauch.zeichne(t, [RM[0], BO - 60], { breit: 1300, hoch: 700, k: 0.8, tempo: 0.1, groesse: 1.3 });
      um.zeig(true);
      um.stelle(t, { augen: weich(t, tDu + 0.05, tDu + 0.95), ab: weich(t, tLae - 0.15, tLae + 0.45), traenen: 0.55 * (1 - 0.6 * weich(t, tDu, tLae)), spricht: 129 });
      um.fertig(t); asche.zeichne(t, t1 - 3, [RM[0] - 100, BO + 420], { fall: true, dauer: 14, weite: 620, hoch: 560 });
      const { kR, kA, mx, my } = um.punkte();
      const K = { nah: [mx + 8, my - 74, 3.0], ruffy: [kR[0] - 34, kR[1] - 58, 3.7], ace: [kA[0] + 58, kA[1] - 62, 3.9], beide: [mx + 4, my - 74, 3.4], weit: [RM[0] - 120, BO + 300, 1.75] }[n];
      const schutz = b.__plus; b.__plus = []; b.schaue(K[0], K[1] + 6 * u, K[2], 0); b.__plus = schutz;
      void tGel; autoUt(b, [um.ruffy, um.ace], { reihe: ['oben', 'unten', 'mitte'] });
    } };
  },
};
