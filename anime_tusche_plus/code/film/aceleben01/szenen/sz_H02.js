// sz_H02.js – Szene H02 (Sätze 107–109): Marineford, das Gerüst, der Marine-Chef verrät alles, Erinnerungsbild der Mutter. BAUPLAN Abschnitt 5.
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { erstelleSprechSchnecke } from '/flach2d/dinge_ace_plus.js';
import { setzeSchatten } from '/flach2d/schatten_plus.js';
import { baue as baueMarine } from '../orte/marineford.js';
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
import { form } from '../motor/effekte2d.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { ruhe, fertig, kopfPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { einstellungen, zeigeOrt } from './hilf_ace.js';
import { erinnerungsBild } from './hilf_ace_faeden.js';
import { marineMenge } from './hilf_ace_gruppen.js';
import { ding } from './hilf_faeden.js';
import { direkt, aceKniet } from './hilf_marine_ace.js';

export const szene = {
  id: 'H02', von: 107, bis: 109, ut: 'auto', stark: ['Marineford', 'Gerüst', 'Welt', 'Sohn', 'Mutter'], ein: { art: 'schub', richtung: 'hoch' },
  baue(b) {
    const ger = legeOrt(b, baueMarine, { teil: 'geruest' }), platz = legeOrt(b, baueMarine, { teil: 'platz' }), P = ger.anker.pfahl, Y = P[1], AX = P[0] - 330, BO = 400, CX = 640;
    const am = aceKniet(b, { x: AX, y: Y }), chef = setzeSchatten(b, { wer: 'marinechef', x: CX, y: Y, massstab: 0.3, ebene: 58 });
    const men = marineMenge(b, { x: 540, y: BO - 10, massstab: 0.3, anzahl: 70, breite: 2200, tiefe: 5, ebene: 46, richtung: 1 });
    const tisch = gruppe(b, 60); tisch.add(form(b.stil, [[CX + 70, Y], [CX + 250, Y], [CX + 238, Y + 250], [CX + 82, Y + 250]], 0x6a5040, { ordnung: 0 })); tisch.add(form(b.stil, [[CX + 52, Y + 246], [CX + 268, Y + 246], [CX + 268, Y + 270], [CX + 52, Y + 270]], 0x8a6a50, { ordnung: 1 }));
    const sn = ding(b, erstelleSprechSchnecke, { massstab: 0.5, ebene: 61, punkt: 'boden' }); sn.halter.position.set(CX + 160, Y + 268, 0);
    const eb = erinnerungsBild(b, { radius: 330 }), i = eb.sicht, o2 = legeOrt(i, baueGeburt, { teil: 'aussen' }), M = o2.anker.mitte ?? [540, 400], rouge = figur(i, erstelleRouge, { x: M[0], y: M[1], massstab: 0.55, ebene: 60, name: 'rouge', bauch: 0, gesicht: 1, licht: 'weich' });
    const t1 = satz(107).start, tNach = wort(107, 'nach'), tAuf = wort(107, 'auf'), tD = satz(108).start, tG = wort(108, 'ganzen'), tW = wort(108, 'Welt'), tBist = wort(108, 'du'), tM = satz(109).start, tVa = wort(109, 'deines'), tE = satz(110).start;
    const E = einstellungen('H02', [[t1, 'total', { weit: true }], [tNach, 'ace'], [tAuf, 'tief'], [tD, 'chef'], [tG, 'schnecke'], [tW, 'menge', { weit: true }], [tBist, 'nah'], [tM, 'bild'], [tVa, 'gesicht']], tE);
    return { zeichne(t) {
      const e = E.bei(t), n = e.name, u = e.u, me = n === 'menge';
      zeigeOrt(platz, me); zeigeOrt(ger, !me); (me ? platz : ger).zeichne(t); am.zeig(!me); men.wurzel.visible = me; chef.wurzel.visible = !me; tisch.visible = !me; sn.halter.visible = !me;
      const senkt = weich(t, tVa, tVa + 0.9);
      am.stelle(t, { kopf: n === 'tief' ? 0.3 : 0.75 + 0.5 * senkt, gesicht: 'ernst', lid: 0.6 - 0.35 * senkt, blick: [0, 0.4 + 0.3 * senkt] }); am.ace.zustand.mundAuf = 0; am.fertig();
      const sp = t > tD && t < tM ? Math.sin(t * 6) : 0; Object.assign(chef.zustand, { arm: weich(t, tD - 0.3, tD + 0.2), sprech: sp, wind: Math.sin(t * 1.3), t }); chef.aktualisiere();
      Object.assign(sn.zustand, { mund: t > tD ? 0.35 + 0.45 * Math.abs(Math.sin(t * 9)) : 0, lid: 0, wippen: t * 3 }); sn.neu();
      if (me) men.zeichne(t, { marsch: 0.15, rennen: 0, zeigen: 0 });
      const kA = kopfPunkt(am.ace), fahrt = n === 'tief' ? [0, 40] : [0, 8];
      direkt(b, { total: [1050, Y + 260, 0.86], ace: [AX, Y + 270, 1.7], tief: [AX - 30, Y + 20, 1.25], chef: [CX + 90, Y + 330, 1.6], schnecke: [CX + 195, Y + 310, 3.4], menge: [560, BO + 420, 0.95], nah: [kA[0], kA[1] - 90, 2.7], bild: [AX, Y + 520, 1.2], gesicht: [kA[0], kA[1] - 60, 3.0] }[n], u, fahrt);
      o2.zeichne(t); ruhe(rouge, t, { seed: 6, x: M[0], y: M[1] }); rouge.zustand.gesicht = 1; rouge.zustand.wind = 0.4 + 0.3 * Math.sin(t * 1.4); fertig(rouge); i.schaue(M[0], M[1] + 600, 1.5, 0);
      eb.zeichne(t, { mitte: [540, 1420], k: n === 'bild' ? weich(t, tM + 0.1, tM + 0.7) : 0, zuWelt: kA });
      autoUt(b, me || n === 'bild' ? [] : [am.ace]);
    }, entferne() { eb.entferne(); } };
  },
};
