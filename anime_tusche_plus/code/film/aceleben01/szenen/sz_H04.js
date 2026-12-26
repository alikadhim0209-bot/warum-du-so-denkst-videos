// sz_H04.js – Szene H04 (Sätze 114–116): die Schlacht, Ace weint, er will leben. BAUPLAN Abschnitt 5. Soldaten fallen, ihr Blut ist am Boden zu sehen (Alis Regel).
import { baue as baueMarine } from '../orte/marineford.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { kopfPunkt, weinen } from '../motor/bewegung_plus.js';
import { legeOrt, autoUt, traenenTropfen } from './hilf_plus.js';
import { einstellungen, zeigeOrt } from './hilf_ace.js';
import { schlacht } from './hilf_ace_gruppen.js';
import { direkt, aceKniet } from './hilf_marine_ace.js';
import { blut } from '../motor/effekte2d.js';
import { lache, spritzer } from './hilf_blut_ace.js';

export const szene = {
  id: 'H04', von: 114, bis: 116, ut: 'auto', stark: ['kämpfen', 'weinst', 'leben'], ein: { art: 'reissschwenk', richtung: 'rechts' },
  baue(b) {
    const platz = legeOrt(b, baueMarine, { teil: 'platz' }), ger = legeOrt(b, baueMarine, { teil: 'geruest' }), BO = platz.boden, MX = 540;
    const P = ger.anker.pfahl, AX = P[0] - 330, am = aceKniet(b, { x: AX, y: P[1] }), tr = traenenTropfen(b, am.ace, { ebene: 68 });
    const s = schlacht(b, { x: MX, y: BO - 60, massstab: 0.3, anzahl: 40, breite: 760, luecke: 130, ebene: 46 });
    const t1 = satz(114).start, tFall = wort(114, 'fallen'), tDich = wort(114, 'nur'), tW = satz(115).start, tZum = satz(116).start, tW2 = wort(116, 'willst'), tE = satz(117).start;
    const LA = [[90, -70, 210], [240, -105, 270], [400, -60, 190], [-40, -120, 230]].map(([dx, dy, w], i) => ({ l: lache(b, { ebene: 45, seed: 11 + i }), s: spritzer(b, { ebene: 45, seed: 21 + i, n: 7 }), dx, dy, w, t: tFall - 0.7 + 0.28 * i }));
    const BL = [0, 1, 2, 3, 4].map((i) => blut(b, { x: MX + 60 + 75 * i, y: BO + 210 + 40 * (i % 2), t0: tFall - 0.75 + 0.27 * i, winkel: 0.9 + 0.3 * (i % 3), anzahl: 9, seed: 31 + i, groesse: 6, dauer: 0.7, ebene: 66 }));
    const E = einstellungen('H04', [[t1, 'menge'], [tFall, 'vorn'], [tDich, 'blick'], [tW, 'weint'], [tZum, 'kopf'], [tW2, 'augen']], tE);
    return { zeichne(t) {
      const e = E.bei(t), n = e.name, u = e.u, M = n === 'menge' || n === 'vorn';
      zeigeOrt(platz, M); zeigeOrt(ger, !M); (M ? platz : ger).zeichne(t); am.zeig(!M); s.piraten.wurzel.visible = M; s.marine.wurzel.visible = M; tr.gruppe && (tr.gruppe.visible = !M);
      for (const q of LA) { q.l.gruppe.visible = q.s.gruppe.visible = false; } for (const q of BL) q.gruppe.visible = M;
      if (M) { s.zeichne(t, { t0: t1 - 0.6, dauer: 3.6 }); for (const q of LA) { const k = weich(t, q.t, q.t + 1.3); q.l.zeichne([MX + q.dx, BO + q.dy], q.w, k); q.s.zeichne([MX + q.dx, BO + q.dy], q.w * 0.8, k); } for (const q of BL) q.zeichne(t); direkt(b, n === 'menge' ? [MX - 60, BO + 330, 1.15] : [MX + 110, BO + 270, 1.75], u, n === 'menge' ? [80, 0] : [50, 0]); autoUt(b, []); return; }
      const hebt = weich(t, tZum + 0.2, tW2 + 0.1), w = weich(t, tW - 0.35, tW + 0.25);
      am.stelle(t, { kopf: 1 - hebt, gesicht: t < tW - 0.1 ? 'ernst' : 'traurig', lid: 0.5 + 0.35 * hebt, blick: [-0.1 * hebt, 0.5 - 0.35 * hebt] });
      am.ace.zustand.mundAuf = 0.18 * w + 0.06 * Math.sin(t * 7) * w; weinen(am.ace, t, w); am.fertig(); tr.zeichne?.(t, w);
      const k = kopfPunkt(am.ace);
      direkt(b, { blick: [AX, P[1] + 210, 1.75], weint: [k[0], k[1] - 60, 2.8], kopf: [k[0], k[1] - 130, 2.1], augen: [k[0], k[1] - 40, 3.6] }[n], u);
      autoUt(b, [am.ace]);
    } };
  },
};
