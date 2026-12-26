// sz_D01.js – Szene D01 (Sätze 45–48): Ace und die Spade-Piraten, Feuerfrucht, Säbel fährt durch Feuer, Feuerfaust, Zeitung. BAUPLAN Abschnitt 5.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleSpadeSchiff, erstelleKriegsschiff, setzeSchiff, punktWelt as schiffPunkt } from '/flach2d/schiffe_ace_plus.js';
import { erstelleFeuerfrucht } from '/flach2d/dinge_plus.js';
import { erstelleAceZeitung } from '/flach2d/dinge_ace_plus.js';
import { baue as baueMeer } from '../orte/meer.js';
import { satz, wort, weich, klemme } from '../motor/zeit.js';
import { gefuehl, schauZu, greifen, halten, armZu, haltFuesse, fertig, kopfPunkt, handPunkt, masse, punktWelt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, zeig } from './hilf_ace.js';
import { spadeCrew, angreifer } from './hilf_ace_gruppen.js';
import { ding } from './hilf_faeden.js';
import { glut } from './hilf_IJ_ace.js';
import { stelle, stellePaar, anBord, direkt } from './hilf_marine_ace.js';
import { flammen, strahl } from './hilf_feuer_ace.js';

export const szene = {
  id: 'D01', von: 45, bis: 48, ut: 'auto', stark: ['Bande', 'Spade', 'Frucht', 'Feuer', 'Faust', 'Feuerfaust', 'Ace'], ein: { art: 'vordergrund', sorte: 'welle', richtung: 'rechts' },
  baue(b) {
    const ort = legeOrt(b, baueMeer, { zeit: 'tag', breite: 6000, tief: true }), WL = 300, ms = 0.78;
    const S = stellePaar(b, erstelleSpadeSchiff, { x: 540, y: 400, massstab: ms }), SY = WL + S[0].masse.H * ms; setzeSchiff(S, {}, { y: SY });
    const P = (n) => schiffPunkt(S[0], n).p, pS = P('stand'), pD = P('deck'), pR = P('deckR'), pL = P('deckL');
    const ace = figur(b, erstelleAce, { massstab: 0.45, ebene: 62, name: 'ace', schatten: false }), M = masse(ace), s = 0.45;
    const crew = spadeCrew(b, { plaetze: [[pR[0] - 210, pR[1]], [pL[0] + 60, pL[1]], [pR[0] - 420, pR[1]]], ebene: 56 }), an = angreifer(b, { x: pD[0] - 20, y: pD[1], ebene: 60 });
    const feind = stelle(b, erstelleKriegsschiff, { x: pS[0] + 840, y: 700, massstab: 0.13, ebene: 44, zustand: { ansicht: 'seite' } }), frucht = ding(b, erstelleFeuerfrucht, { massstab: 0.27, ebene: 64, punkt: 'mitte' });
    const fHand = flammen(b, 63, { n: 5, breite: 90, hoehe: 190, seed: 4 }), fSch = flammen(b, 61, { n: 6, breite: 150, hoehe: 230, seed: 8 }), fSch2 = flammen(b, 66, { n: 5, breite: 90, hoehe: 130, seed: 6 }), faust = strahl(b, 86, { n: 20, d0: 34, d1: 150 }), brand = flammen(b, 85, { n: 10, breite: 420, hoehe: 420, seed: 12 }), gl = glut(b, 74, 16);
    const zei = ding(b, erstelleAceZeitung, { massstab: 1.5, ebene: 88, punkt: 'mitte' });
    const t1 = satz(45).start, tSp = wort(45, 'die'), tI = satz(46).start, tFr = wort(46, 'Frucht'), tZu = wort(46, 'zu'), tK = satz(47).start, tHin = wort(47, 'hindurch'), tFa = wort(47, 'Faust') - 0.15, tNi = wort(47, 'nieder') - 0.1, tB = satz(48).start, tAce = wort(48, 'Feuerfaust'), tE = satz(49).start;
    const E = einstellungen('D01', [[t1, 'ace'], [tSp, 'flagge'], [tI, 'frucht'], [tZu, 'hand'], [tK, 'saebel'], [tFa, 'faust', { weit: true }], [tNi, 'grinst'], [tB, 'zeitung'], [tAce, 'zeitung2']], tE);
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u; ort.zeichne(t); setzeSchiff(S, { wiegen: t * 1.1, wind: t * 2.2, flagge: t * 6 }, { y: SY + 6 * Math.sin(t * 1.3) });
      const zeitung = n === 'zeitung' || n === 'zeitung2', amBug = n === 'ace' || n === 'flagge' || n === 'faust' || n === 'grinst', crewDa = n === 'ace' || n === 'flagge';
      zeig(crew.figs, crewDa); zeig(an.figs, n === 'saebel'); feind.wurzel.visible = n === 'faust'; frucht.halter.visible = n === 'frucht'; zei.halter.visible = zeitung; zeig(ace, !zeitung);
      if (crewDa) crew.zeichne(t, { art: 'jubel', ab: tSp - 0.3 });
      anBord(ace, S[0], amBug ? 'stand' : 'deck', t, { seed: 5, dx: amBug ? 0 : 330 }); ace.zustand.wind = 0.6; const k = kopfPunkt(ace), X = ace.wurzel.position.x, Y = ace.wurzel.position.y, sL = punktWelt(ace, 'oberarm_L'), sR = punktWelt(ace, 'oberarm_R');
      gefuehl(ace, n === 'saebel' ? 'ernst' : 'froh');
      if (n === 'ace') { greifen(ace, 'R', [sR[0] - 62, sR[1] - 170], 1, { hand: 'faust' }); ace.zustand.arm.R = 'vor'; }
      if (n === 'frucht') {
        const z = weich(t, tFr - 0.75, tFr - 0.25), biss = klemme((t - tFr) / 0.16);
        greifen(ace, 'R', [k[0] - 160 + 92 * z, k[1] - 1.05 * M.kopfH * s + 0.3 * M.kopfH * s * z], 1, { hand: 'offen' }); ace.zustand.arm.R = 'vor'; ace.zustand.mundAuf = t < tFr ? 0.9 * z : 0.5 * Math.abs(Math.sin((t - tFr) * 11)); if (biss >= 1) ace.zustand.blick = [0, 0.3];
        halten(ace, 'R', frucht.halter, { faust: false, versatz: [0, 78], winkel: -ace.punkte().hand_R.a }); frucht.neu();
      }
      const fl = n === 'hand' ? weich(t, tZu + 0.15, tZu + 0.6) : 0;
      if (n === 'hand') { greifen(ace, 'L', [sL[0] + 120, sL[1] + 30], 1, { hand: 'offen' }); ace.zustand.arm.L = 'vor'; gefuehl(ace, 'staunen' in (ace.gesichter ?? {}) ? 'staunen' : 'froh'); schauZu(ace, [sL[0] + 130, sL[1] + 90], 0.9); }
      const durch = n === 'saebel' ? weich(t, tHin - 0.2, tHin) * (1 - weich(t, tHin + 0.35, tHin + 0.8)) : 0;
      if (n === 'saebel') { ace.zustand.blick = [-0.5, 0]; if (t > tHin + 0.2) gefuehl(ace, 'laecheln'); }
      if (n === 'faust') { const v = weich(t, tFa, tFa + 0.2); haltFuesse(ace, () => { ace.knochen.becken.position.x += 26 * v; }); armZu(ace, 'L', [540, M.schulter.L[1] + 10], 1.5, v, { knick: 1 }); ace.zustand.hand.L = 'faust'; ace.zustand.arm.L = 'vor'; gefuehl(ace, 'wut'); }
      if (n === 'grinst') { ace.zustand.flammen = 0.7; ace.zustand.flammenT = t; gefuehl(ace, 'laecheln'); }
      fertig(ace);
      const hL = handPunkt(ace, 'L'); fHand.zeichne(t, [hL[0], hL[1] - 6], fl); fSch.zeichne(t, [sR[0] - 4, sR[1] - 70], durch); fSch2.zeichne(t, [sR[0], sR[1] - 66], durch);
      an.zeichne(t, { hieb: tHin, ziel: [sR[0], sR[1] - 10] });
      const FZ = [feind.wurzel.position.x - 60, 780], vor = n === 'faust' ? weich(t, tFa + 0.12, tFa + 0.5) : 0; faust.zeichne(t, [hL[0] + 40, hL[1]], FZ, vor); setzeSchiff([feind], { wiegen: t, wind: t * 2, flagge: t * 5 }); brand.zeichne(t, [FZ[0], 690], n === 'faust' ? weich(t, tFa + 0.45, tFa + 0.8) : 0);
      gl.zeichne(t, tNi - 0.6, [X, Y + 300], { dauer: 1.3, breit: 420, hoch: 900, dauerhaft: true }); gl.gruppe.visible = n === 'grinst' || n === 'hand' && fl > 0.5;
      const F = schiffPunkt(S[0], 'flagge').p;
      if (zeitung) { zei.halter.position.set(540, 960 + 300 * (1 - weich(t, tB - 0.1, tB + 0.25)), 0); zei.halter.rotation.z = 0.06 * (1 - weich(t, tB, tB + 0.4)) - 0.03; zei.neu(); direkt(b, n === 'zeitung' ? [540, 900, 1.0] : [540, 990, 1.55], u); autoUt(b, [], { reihe: ['oben'] }); return; }
      direkt(b, { ace: [X - 40, Y + 420, 1.35], flagge: [F[0] + 30, F[1] - 40, 1.35], frucht: [k[0] - 20, k[1] - 110, 2.3], hand: [(k[0] + hL[0]) / 2 + 10, k[1] - 100, 2.0], saebel: [X - 130, Y + 470, 1.6], faust: [X + 480, Y + 330, 0.86], grinst: [k[0], k[1] - 90, 2.4] }[n], u);
      autoUt(b, [ace, ...(n === 'saebel' ? an.figs : []), ...(n === 'ace' ? crew.figs : [])].filter((f) => f.wurzel.visible), n === 'faust' ? { reihe: ['oben'] } : undefined);
    } };
  },
};
