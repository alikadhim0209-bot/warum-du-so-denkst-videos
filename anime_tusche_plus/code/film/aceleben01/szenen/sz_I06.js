// sz_I06.js – Szene I06 (Satz 132): Sabo am Grab, Aces Hut und Dolch, die dritte Schale, Erinnerungsbild mit den drei Kindern. BAUPLAN Abschnitt 5.
import { erstelleSabo } from '/flach2d/figur_sabo_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { baue as baueGrab } from '../orte/treppe_grab.js';
import { baue as baueCorvo } from '../orte/corvo_berg.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { ruhe, gefuehl, schauZu, greifen, fertig, kopfPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, knieSitz, ohneBlessuren } from './hilf_ace.js';
import { erinnerungsBild } from './hilf_ace_faeden.js';

export const szene = {
  id: 'I06', von: 132, bis: 132, ut: 'auto', utGruppe: { 'Blut sondern wer': 'tief', 'dich liebt': 'tief' }, stark: ['leben', 'Blut', 'liebt'], ein: { art: 'vordergrund', sorte: 'wolke', richtung: 'links' },
  baue(b) {
    const t1 = satz(132).start, tLeben = wort(132, 'leben'), tNicht = wort(132, 'nicht'), tSond = wort(132, 'sondern'), tLiebt = wort(132, 'liebt'), tE = satz(133).start;
    const tAb = tNicht + 0.55;
    const ort = legeOrt(b, baueGrab, { teil: 'grab', ace: true, schalen: 2, schale3: tAb, massstab: 0.42 }), A = ort.anker, S3 = A.schale_3, SX = S3[0] + 150, SY = A.vor_grab[1] - 6;
    const sabo = figur(b, erstelleSabo, { x: SX, y: SY, massstab: 0.42, ebene: 60, name: 'sabo' });
    const eb = erinnerungsBild(b, { radius: 330 }), i = eb.sicht, o2 = legeOrt(i, baueCorvo, { teil: 'lichtung', zeit: 'nachmittag', leute: false }), S = o2.anker.stumpf;
    const kind = [[erstelleAceKind, 0, 30, 56, 'froh'], [erstelleSaboKind, -330, -6, 60, 'lachen'], [erstelleRuffyKindBerg, 330, -6, 61, 'lachen']].map(([e, dx, dy, eb0, g], n) => ({ f: ohneBlessuren(figur(i, e, { x: S[0] + dx, y: S[1] + dy, massstab: 0.5, ebene: eb0, name: 'kind' + n })), g: g === 'froh' ? 'lachen' : g, n }));
    const E = einstellungen('I06', [[t1, 'grab', { weit: true }], [tLeben, 'hut'], [tNicht, 'schalen'], [tSond, 'bild']], tE);
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u;
      ort.zeichne(t);
      ruhe(sabo, t, { seed: 4, x: SX, y: SY }); knieSitz(sabo, 1, { hoch: 0.8 });
      const zurueck = weich(t, tAb + 0.05, tAb + 0.5);
      greifen(sabo, 'R', [S3[0] + 22, S3[1] + 34], 1 - zurueck, { hand: 'locker' });
      gefuehl(sabo, t < tSond ? 'ernst' : 'laecheln'); sabo.zustand.lid = 0.7; schauZu(sabo, t < tSond ? S3 : [A.hut[0], A.hut[1]], 0.7);
      const kS = kopfPunkt(sabo);
      const K = { grab: [(A.grab[0] + SX) / 2, SY + 430, 1.25], hut: [A.hut[0] + 10, A.hut[1] - 60, 2.7], schalen: [S3[0] + 30, S3[1] + 150, 2.6], bild: [(A.grab[0] + SX) / 2, SY + 560, 1.25] }[n];
      const schutz = b.__plus; b.__plus = []; b.schaue(K[0], K[1] + 8 * u, K[2], 0); b.__plus = schutz;
      sabo.bodenY = SY - 36; fertig(sabo); sabo.schatten.children[0].scale.x = 1.35; sabo.schatten.children[0].scale.y *= 1.5;   // er kniet: der Mantelsaum liegt am Boden
      o2.zeichne?.(t); for (const q of kind) { ruhe(q.f, t, { seed: 5 + q.n }); gefuehl(q.f, q.g); fertig(q.f); }
      i.schaue(S[0], S[1] + 330, 0.86, 0);
      eb.zeichne(t, { mitte: [540, 1430], k: n === 'bild' ? weich(t, tSond, tSond + 0.7) : 0, zuWelt: kS });
      void tLiebt; autoUt(b, n === 'bild' ? [] : [sabo]);
    }, entferne() { eb.entferne(); } };
  },
};
