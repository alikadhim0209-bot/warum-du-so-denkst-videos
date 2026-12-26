// sz_I07.js – Szene I07 (Satz 133): zurück in die Gasse. Ace als Kind nah, die Männer, dann genau das Startbild von A01 (Loop: letztes Bild = Bild 0).
import { baue as baueStadt } from '../orte/stadt_am_berg.js';
import { satz, wort, dauer } from '../motor/zeit.js';
import { autoUt } from './hilf_plus.js';
import { einstellungen, ohneBlessuren } from './hilf_ace.js';
import { gefuehl, schauZu, kopfPunkt } from '../motor/bewegung_plus.js';
import { startbildAce, loopU, WELT0 } from './hilf_ace_faeden.js';

export const szene = {
  id: 'I07', von: 133, bis: 133, ut: 'auto', stark: ['Jungen', 'Frage'], ein: { art: 'zoomBild', rechteck: [540, 1000, 700] },
  baue(b) {
    const sb = startbildAce(b, { baueOrt: baueStadt, ortOpt: { teil: 'gasse', zeit: 'abend', katzeFlieht: WELT0 + 900, kistenStoss: WELT0 + 900 } });
    const { ace, maenner: [m1, m2, m3], plaetze: P, kam: kS } = sb; ohneBlessuren(ace);
    const t1 = satz(133).start, tAlles = wort(133, 'alles'), tJung = wort(133, 'Jungen'), tFremd = wort(133, 'Fremden'), tFrage = wort(133, 'Frage');
    const E = einstellungen('I07', [[t1, 'gasse'], [tAlles, 'kind'], [tJung, 'gesicht'], [tFremd, 'maenner'], [tFrage, 'start', { weit: true }]], dauer());
    return { zeichne(t) {
      const u = loopU(t, 'ende'), n = E.bei(t).name, q = E.bei(t).u;
      if (n === 'start') { sb.zeichne(u); autoUt(b, [ace, m1, m2, m3]); return; }
      sb.stelle(u); if (n === 'maenner') { gefuehl(m1, 'lachen'); for (const m of [m1, m2, m3]) schauZu(m, kopfPunkt(ace), 0.8); }
      sb.fertig();
      const K = { gasse: [430, P.ace[1] + 420, 1.3], kind: [P.ace[0] - 20, P.ace[1] + 300, 1.75], gesicht: [P.ace[0] + 10, P.ace[1] + 440, 3.0], maenner: [P.m2[0], P.m2[1] + 560, 1.7] }[n];
      const schutz = b.__plus; b.__plus = []; b.schaue(K[0], K[1] + 8 * q, K[2], 0); b.__plus = schutz; void kS;
      autoUt(b, [ace, m1, m2, m3]);
    } };
  },
};
