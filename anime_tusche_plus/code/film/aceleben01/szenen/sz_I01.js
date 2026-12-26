// sz_I01.js – Szene I01 (Sätze 117–119): Ruffy öffnet die Ketten, beide rennen Seite an Seite, die Schiffe sind nah. BAUPLAN Abschnitt 5.
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeardSchiff, setzeSchiff } from '/flach2d/schiffe_ace_plus.js';
import { baue as baueMarine } from '../orte/marineford.js';
import { satz, wort, weich, anteil } from '../motor/zeit.js';
import { ruhe, rennen, knien, greifen, schauZu, gefuehl, mitGewicht, armZu, fertig, kopfPunkt, handPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, zeig, zeigeOrt } from './hilf_ace.js';
import { schelle, schluessel, glut } from './hilf_IJ_ace.js';
import { marineMenge } from './hilf_ace_gruppen.js';
import { stelle, direkt, aceKniet } from './hilf_marine_ace.js';

export const szene = {
  id: 'I01', von: 117, bis: 119, ut: 'auto', stark: ['Ketten', 'Feuer', 'Gummi', 'Schiffe'], ein: { art: 'klinge' },
  baue(b) {
    const ger = legeOrt(b, baueMarine, { teil: 'geruest' }), platz = legeOrt(b, baueMarine, { teil: 'platz' }), bucht = legeOrt(b, baueMarine, { teil: 'bucht', schiffe: false });
    const P = ger.anker.pfahl, AX = P[0] - 330, Y = P[1], RX = AX - 400, BO = platz.boden, am = aceKniet(b, { x: AX, y: Y });
    const rk = figur(b, erstelleRuffy17x, { x: RX, y: Y, massstab: 0.44, ebene: 64, name: 'ruffy_kniet', verband: true });
    const sch = [schelle(b, 66), schelle(b, 66)], key = schluessel(b, 67), funken = glut(b, 72, 16);
    const ace = figur(b, erstelleAce, { massstab: 0.42, ebene: 62, name: 'ace_rennt', hut: false }), ruffy = figur(b, erstelleRuffy17x, { massstab: 0.42, ebene: 64, name: 'ruffy_rennt', verband: true });
    const men = marineMenge(b, { x: 900, y: BO - 10, massstab: 0.24, anzahl: 60, breite: 2600, tiefe: 3, ebene: 44 });
    const schiff = [[1300, 0.3], [420, 0.2]].map(([x, ms], i) => stelle(b, erstelleWhitebeardSchiff, { x, y: 610 + 250 * ms, massstab: ms, ebene: 27 - i, zustand: { wasser: 1, wasserFarbe: 0x5a7a9a } }));
    const t1 = satz(117).start, tUnd = wort(117, 'und'), tOeff = wort(117, 'öffnet'), tKe = wort(117, 'Ketten'), tR = satz(118).start, tFe = wort(118, 'Feuer'), tGu = wort(118, 'Gummi'), tSch = satz(119).start, tNah = wort(119, 'schon'), tE = satz(120).start;
    const tKlick = tKe - 0.05, SP = [AX - 168, Y + 268];
    const E = einstellungen('I01', [[t1, 'beide'], [tUnd, 'schluessel'], [tKlick + 0.2, 'frei'], [tR, 'rennen'], [tFe, 'grinsen'], [tSch, 'bucht', { weit: true }], [tNah, 'ruffy']], tE);
    return { zeichne(t) {
      const e = E.bei(t), n = e.name, u = e.u, g = ['beide', 'schluessel', 'frei'].includes(n), bu = n === 'bucht';
      zeigeOrt(ger, g); zeigeOrt(bucht, bu); zeigeOrt(platz, !g && !bu); (g ? ger : bu ? bucht : platz).zeichne(t);
      am.zeig(g); zeig(rk, g); zeig(ace, !g); zeig(ruffy, !g); men.wurzel.visible = !g && !bu; for (const s of schiff) s.wurzel.visible = bu; key.visible = g && n !== 'frei'; for (const s of sch) s.visible = g && t > t1;
      funken.gruppe.visible = !g && !bu;
      if (g) {
        const frei = t >= tKlick, uF = Math.max(0, t - tKlick), kopf = 1 - weich(t, t1, t1 + 0.4);
        am.stelle(t, { kopf: 0.6 * kopf, gesicht: frei ? 'lachen' : 'schreck', blick: null }); am.ace.zustand.ketten = frei ? 0 : 1; schauZu(am.ace, kopfPunkt(rk), 0.7); am.fertig();
        ruhe(rk, t, { seed: 3, x: RX, y: Y }); knien(rk, weich(t, t1 - 0.25, t1 + 0.25), { bein: 'R', haende: false });
        greifen(rk, 'L', [SP[0] - 66, SP[1] + 6], weich(t, t1 + 0.1, tUnd - 0.05), { hand: 'faust', knick: 1 }); schauZu(rk, frei ? kopfPunkt(am.ace) : SP, 0.85); gefuehl(rk, frei ? 'lachen' : 'ernst'); fertig(rk);
        const hp = handPunkt(rk, 'L'), dreh = weich(t, tOeff, tKlick); key.position.set(hp[0] + 6, hp[1], 0); key.rotation.z = 0.05 + 1.4 * dreh; key.scale.setScalar(0.9);
        sch.forEach((s, i) => { const vx = i ? 90 : -60, yy = SP[1] - (i ? 6 : 0) + 140 * uF - 1500 * uF * uF; s.position.set(SP[0] + (i ? 336 : 0) + (frei ? vx * Math.min(uF, 0.5) : 0), Math.max(Y + 26, yy), 0); s.rotation.z = (i ? -0.3 : 0.2) + (frei ? (i ? -1 : 1) * 3 * Math.min(uF, 0.5) : 0); s.visible = s.visible && frei; });
        direkt(b, { beide: [(AX + RX) / 2, Y + 330, 1.3], schluessel: [SP[0] + 6, SP[1] - 30, 3.0], frei: [(AX + RX) / 2 + 40, Y + 330, 1.4] }[n], u); autoUt(b, [am.ace, rk]); return;
      }
      if (bu) {
        zeig(ace, false); zeig(ruffy, false); schiff.forEach((s, i) => setzeSchiff(s, { ansicht: 'seite', wiegen: t * 1.2 + i, wind: t * 2, flagge: t * 4 + i }));
        direkt(b, [1050, 1080, 0.92], u, [40, 0]); autoUt(b, []); return;
      }
      const x0 = -250, x1 = 2150, ta = tR - 0.3, tb = tE + 0.4;
      rennen(ace, t, { x0: x0 + 40, x1: x1 + 40, y: BO + 10, t0: ta, t1: tb, seed: 8 }); rennen(ruffy, t, { x0: x0 - 230, x1: x1 - 230, y: BO - 34, t0: ta, t1: tb, seed: 4 });
      gefuehl(ace, 'lachen'); gefuehl(ruffy, 'lachen'); ace.zustand.flammen = 0.45 * weich(t, tR, tFe + 0.2); ace.zustand.flammenT = t;
      men.zeichne(t, { marsch: 0.2, rennen: 0, zeigen: 0.3, umfall: anteil(t, tR, tE) * 0.8, umfallAnteil: 0.5, umfallRichtung: 'x' });
      const ax = ace.wurzel.position.x, rx = ruffy.wurzel.position.x, mx = (ax + rx) / 2;
      // Feuerfaust: Ace streckt die vordere Faust; Ruffys Gummi-Arm dehnt sich nach vorn
      const f = weich(t, tFe - 0.05, tFe + 0.18), gu = weich(t, tGu - 0.1, tGu + 0.1) * (1 - weich(t, tGu + 0.6, tGu + 0.78)); void mitGewicht;
      if (f > 0) { armZu(ace, 'L', [430, 1130], 1.45, f, { knick: -1 }); ace.zustand.hand.L = 'faust'; ace.zustand.arm.L = 'vor'; }
      if (gu > 0) { armZu(ruffy, 'L', [380 + 900 * gu, 1000], 1.5, 1, { dehnbar: true, versetzt: false }); ruffy.zustand.hand.L = 'faust'; ruffy.zustand.arm.L = 'vor'; }
      fertig(ace); fertig(ruffy); funken.zeichne(t, tR, [ax, BO + 380], { dauer: 1.3, breit: 420, hoch: 500, dauerhaft: true });
      const kR = kopfPunkt(ruffy);
      direkt(b, { rennen: [mx + 60, BO + 360, 1.45], grinsen: [mx + 120, BO + 470, 1.85], ruffy: [kR[0] + 30, kR[1] - 90, 2.6] }[n], u); autoUt(b, [ace, ruffy]);
    } };
  },
};
