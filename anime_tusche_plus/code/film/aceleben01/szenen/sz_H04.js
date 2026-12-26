// sz_H04.js – Szene H04 (Sätze 114–116): die Schlacht, Ace weint, er will leben. BAUPLAN Abschnitt 5. Keine Wunden: Soldaten fallen nur um.
import { baue as baueMarine } from '../orte/marineford.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { kopfPunkt, weinen } from '../motor/bewegung_plus.js';
import { legeOrt, autoUt, traenenTropfen } from './hilf_plus.js';
import { einstellungen, zeigeOrt } from './hilf_ace.js';
import { schlacht } from './hilf_ace_gruppen.js';
import { direkt, aceKniet } from './hilf_marine_ace.js';

export const szene = {
  id: 'H04', von: 114, bis: 116, ut: 'auto', stark: ['kämpfen', 'weinst', 'leben'], ein: { art: 'reissschwenk', richtung: 'rechts' },
  baue(b) {
    const platz = legeOrt(b, baueMarine, { teil: 'platz' }), ger = legeOrt(b, baueMarine, { teil: 'geruest' }), BO = platz.boden, MX = 540;
    const P = ger.anker.pfahl, AX = P[0] - 330, am = aceKniet(b, { x: AX, y: P[1] }), tr = traenenTropfen(b, am.ace, { ebene: 68 });
    const s = schlacht(b, { x: MX, y: BO - 60, massstab: 0.3, anzahl: 40, breite: 760, luecke: 130, ebene: 46 });
    const t1 = satz(114).start, tFall = wort(114, 'fallen'), tDich = wort(114, 'nur'), tW = satz(115).start, tZum = satz(116).start, tW2 = wort(116, 'willst'), tE = satz(117).start;
    const E = einstellungen('H04', [[t1, 'menge'], [tFall, 'vorn'], [tDich, 'blick'], [tW, 'weint'], [tZum, 'kopf'], [tW2, 'augen']], tE);
    return { zeichne(t) {
      const e = E.bei(t), n = e.name, u = e.u, M = n === 'menge' || n === 'vorn';
      zeigeOrt(platz, M); zeigeOrt(ger, !M); (M ? platz : ger).zeichne(t); am.zeig(!M); s.piraten.wurzel.visible = M; s.marine.wurzel.visible = M; tr.gruppe && (tr.gruppe.visible = !M);
      if (M) { s.zeichne(t, { t0: t1 - 0.6, dauer: 3.6 }); direkt(b, n === 'menge' ? [MX - 60, BO + 330, 1.15] : [MX + 110, BO + 270, 1.75], u, n === 'menge' ? [80, 0] : [50, 0]); autoUt(b, []); return; }
      const hebt = weich(t, tZum + 0.2, tW2 + 0.1), w = weich(t, tW - 0.35, tW + 0.25);
      am.stelle(t, { kopf: 1 - hebt, gesicht: t < tW - 0.1 ? 'ernst' : 'traurig', lid: 0.5 + 0.35 * hebt, blick: [-0.1 * hebt, 0.5 - 0.35 * hebt] });
      am.ace.zustand.mundAuf = 0.18 * w + 0.06 * Math.sin(t * 7) * w; weinen(am.ace, t, w); am.fertig(); tr.zeichne?.(t, w);
      const k = kopfPunkt(am.ace);
      direkt(b, { blick: [AX, P[1] + 210, 1.75], weint: [k[0], k[1] - 60, 2.8], kopf: [k[0], k[1] - 130, 2.1], augen: [k[0], k[1] - 40, 3.6] }[n], u);
      autoUt(b, [am.ace]);
    } };
  },
};
