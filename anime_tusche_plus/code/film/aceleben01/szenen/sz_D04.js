// sz_D04.js – Szene D04 (Sätze 55–59): Whitebeard kommt, ein Schlag, Ace liegt, Feuerwand für die Crew, die ausgestreckte Hand. BAUPLAN Abschnitt 5.
// Rücksicht: keine Wunde, kein Blut. Ace liegt flach, die Beine zeigen in Körperrichtung.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB as WBF } from '/flach2d/figur_whitebeard_plus.js';
import { baue as baueFelsinsel } from '../orte/felsinsel.js';
import { satz, wort, weich, huegel, mische, anteil } from '../motor/zeit.js';
import { ruhe, gefuehl, schauZu, armZu, greifen, liegen, mitGewicht, fertig, kopfPunkt, handPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, zeig, rede, knieSitz } from './hilf_ace.js';
import { spadeCrew } from './hilf_ace_gruppen.js';
import { glut } from './hilf_IJ_ace.js';
import { direkt } from './hilf_marine_ace.js';
import { flammen, druckwelle } from './hilf_feuer_ace.js';

export const szene = {
  id: 'D04', von: 55, bis: 59, ut: 'auto', stark: ['Whitebeard', 'Schlag', 'Boden', 'Feuer', 'Hand', 'Sohn'], ein: { art: 'schub', richtung: 'runter' },
  baue(b) {
    const ort = legeOrt(b, baueFelsinsel, { zeit: 'abend' }), BO = ort.boden, WX = 1130, AX = 640, KX = 560, [FX, FY] = ort.anker.liege_fuss;
    const wb = figur(b, erstelleWhitebeard, { x: WX, y: BO + 10, massstab: 0.45 * WBF, ebene: 58, name: 'whitebeard', waffe: true }), ace = figur(b, erstelleAce, { x: AX, y: BO, massstab: 0.45, ebene: 64, name: 'ace' }), M = masse(ace);
    const crew = spadeCrew(b, { plaetze: [[-120, BO + 40], [60, BO + 50], [-300, BO + 48]], ebene: 52 }), wand = flammen(b, 88, { n: 9, breite: 520, hoehe: 860, seed: 3 }), wandH = flammen(b, 56, { n: 8, breite: 560, hoehe: 1000, seed: 11 }), hF = flammen(b, 89, { n: 4, breite: 80, hoehe: 130, seed: 5 }), gl = glut(b, 89.5, 18), dw = druckwelle(b, 86);
    const t1 = satz(55).start, tSe = wort(55, 'selbst') - 0.1, tS = satz(56).start, tSl = wort(56, 'Schlag'), tLi = wort(56, 'du') - 0.16, tD = satz(57).start, tWa = wort(57, 'Wand'), tFl = wort(57, 'damit'), tLa = satz(58).start, tHa = wort(58, 'streckt'), tZ = satz(59).start, tE = satz(60).start;
    const E = einstellungen('D04', [[t1, 'stiefel'], [tSe, 'wb'], [tS, 'schlag', { weit: true }], [tLi, 'liegt'], [tD, 'wand'], [tFl, 'flucht'], [tLa, 'lacht'], [tHa, 'hand'], [tZ, 'sohn']], tE);
    // Der Schlag (echte Physik): Ace verlässt den Boden sofort mit vollem Tempo, dreht gleichmäßig, landet nach 0,4 s, prallt einmal klein auf und rutscht aus.
    const TF = 0.4, TR = 0.34, vx = (FX - 30 - AX) / (TF + TR / 2);
    const wurf = (t) => {
      const s = t - tSl - 0.02, q = anteil(s, 0, TF), r = Math.min(TR, Math.max(0, s - TF)), h = s - TF;
      return { q, x: AX + vx * (Math.min(s, TF) + r - r * r / (2 * TR)), y: mische(BO, FY, q) + 70 * 4 * q * (1 - q) + (h > 0 && h < 0.13 ? 2017 * h * (0.13 - h) : 0) };
    };
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u; ort.zeichne(t); zeig(crew.figs, n === 'flucht'); zeig(ace, n !== 'stiefel' && n !== 'wb' && n !== 'flucht');
      // Whitebeard: zwei schwere Schritte, der Schlag, dann streckt er die Hand hin
      const sch = huegel(t, t1 + 0.1, t1 + 0.45, 0.15) + huegel(t, t1 + 0.65, t1 + 1.0, 0.15), hol = weich(t, tS - 0.1, tSl - 0.12), hieb = weich(t, tSl - 0.1, tSl + 0.04) * (1 - weich(t, tLi, tLi + 0.4)), reich = weich(t, tHa - 0.05, tHa + 0.55), lach = weich(t, tLa - 0.1, tLa + 0.2);
      ruhe(wb, t, { seed: 3, x: WX - 60 * weich(t, t1, t1 + 1), y: BO + 10 + 16 * sch }); wb.zustand.waffe = reich > 0.05 || lach > 0.05 ? 0 : 1;
      void hieb; const hoch = hol * (1 - weich(t, tSl - 0.1, tSl + 0.02)); if (hoch > 0) { greifen(wb, 'R', [WX - 330, BO + 860], hoch, { hand: 'faust' }); wb.zustand.arm.R = 'vor'; }
      if (lach > 0 && reich < 1) mitGewicht(wb, lach * (1 - reich), () => wb.pose('lachen_stehen'), { fuesse: false }); if (reich > 0) mitGewicht(wb, reich, () => wb.pose('hand_reichen'), { fuesse: false });
      gefuehl(wb, n === 'lacht' ? 'lachen' : n === 'hand' || n === 'sohn' ? 'laecheln' : 'ernst'); wb.zustand.wind = 0.7; schauZu(wb, t < tLi ? [AX, BO + 500] : [KX, BO + 300], 0.6); rede(wb, t, 59, { geste: false }); fertig(wb);
      // Ace: steht, fliegt zurück, liegt flach, stützt sich auf die Knie und zieht die Feuerwand hoch
      ace.bodenY = null; if (t < tSl + 0.02) { ruhe(ace, t, { seed: 5, x: AX, y: BO }); gefuehl(ace, 'ernst'); schauZu(ace, kopfPunkt(wb), 0.8); }
      else if (t < tD) { const f = wurf(t), q = f.q; ruhe(ace, t, { seed: 5, x: f.x, y: f.y, staerke: 0.4 }); liegen(ace, q, { richtung: -1 }); ace.bodenY = mische(BO, FY, q) - 4; gefuehl(ace, q < 0.9 ? 'schreck' : 'ernst'); if (q >= 0.9) ace.zustand.lid = 0.25 + 0.3 * weich(t, tLi + 0.7, tLi + 1.1); }
      else {
        ruhe(ace, t, { seed: 5, x: KX, y: BO - 20, staerke: 0.5 }); knieSitz(ace, 1, { hoch: 0.88 }); gefuehl(ace, t < tLa ? 'wut' : 'ernst');
        const h = weich(t, tD + 0.2, tWa) * (1 - weich(t, tLa - 0.3, tLa + 0.2)); if (h > 0) { armZu(ace, 'R', [M.schulter.R[0] - 0.62 * (M.OA + M.UA), M.schulter.R[1] * 0.72 + 120], -1.9, h, { knick: 'tief' }); ace.zustand.hand.R = 'offen'; ace.zustand.arm.R = 'vor'; }
        ace.zustand.flammen = 0.5 * h; ace.zustand.flammenT = t; schauZu(ace, t < tLa ? [-200, BO + 500] : n === 'hand' ? handPunkt(wb, 'R') : kopfPunkt(wb), 0.8);
      }
      fertig(ace);
      const kw = weich(t, tWa - 0.1, tWa + 0.6) * (1 - weich(t, tHa + 0.3, tHa + 1)), WXf = 40; wandH.zeichne(t, [WXf - 60, BO + 30], kw); wand.zeichne(t, [WXf, BO - 60], kw * 0.9); hF.zeichne(t, handPunkt(ace, 'R'), n === 'wand' ? weich(t, tD + 0.3, tWa) : 0);
      gl.zeichne(t, tWa, [WXf + 100, BO + 200], { dauer: 1.5, breit: 700, hoch: 1000, dauerhaft: true }); gl.gruppe.visible = ['wand', 'flucht', 'lacht'].includes(n);
      if (n === 'flucht') crew.zeichne(t, { art: 'flucht', t0: tFl - 0.1, t1: tLa + 0.3, nach: -1500, schau: [WXf, BO + 500] });
      dw.zeichne(t, tSl, [WX - 330, BO + 40], 6); const bebt = Math.exp(-Math.max(0, t - tSl) * 5) * (t > tSl ? 1 : 0) * 16 * Math.sin(t * 60) + 9 * sch * Math.sin(t * 50);
      const kW = kopfPunkt(wb), kA = kopfPunkt(ace), hW = handPunkt(wb, 'R');
      const K = { stiefel: [WX - 40, BO + 190, 2.2], wb: [WX - 40, BO + 560, 1.25], schlag: [840, BO + 480, 0.86], liegt: [FX - 385, FY + 260, 1.12], wand: [KX - 190, BO + 430, 1.25], flucht: [-230 - 520 * u, BO + 450, 1.12], lacht: [kW[0], kW[1] - 170, 1.6], hand: [(hW[0] + kA[0]) / 2 + 90, BO + 480, 1.3], sohn: [kW[0] - 20, kW[1] - 120, 2.1] }[n];
      direkt(b, [K[0] + bebt, K[1] + bebt * 0.6, K[2]], u); autoUt(b, [ace, wb].filter((f) => f.wurzel.visible && n !== 'flucht' && n !== 'stiefel'));
    } };
  },
};
