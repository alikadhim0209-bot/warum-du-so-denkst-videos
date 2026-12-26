// sz_F02.js – Szene F02 (Sätze 78–80): Thatch findet die dunkle Frucht, Teach hat darauf gewartet, die Nacht nur als Schatten. BAUPLAN Abschnitt 5.
// Der große Schatten wächst hinter dem kleinen hoch, dann liegt Thatch am Boden, sein Blut läuft über die Planken und die Frucht rollt weg (Alis Regel: Blut ist zu sehen).
import { erstelleThatch } from '/flach2d/figur_thatch_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB as BBF } from '/flach2d/figur_blackbeard_plus.js';
import { erstelleDunkleFrucht } from '/flach2d/dinge_ace_plus.js';
import { erstelleRuderboot } from '/flach2d/schiffe_plus.js';
import { setzeSchatten } from '/flach2d/schatten_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { baue as baueMeer } from '../orte/meer.js';
import { satz, wort, weich, mische, easeAus, anteil } from '../motor/zeit.js';
import { ruhe, gefuehl, schauZu, halten, mitGewicht, fertig, kopfPunkt, liegen, punktWelt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt, vignette } from './hilf_plus.js';
import { einstellungen, zeig, zeigeOrt } from './hilf_ace.js';
import { ding } from './hilf_faeden.js';
import { direkt } from './hilf_marine_ace.js';
import { lache, spritzer, blutFleck } from './hilf_blut_ace.js';

export const szene = {
  id: 'F02', von: 78, bis: 80, ut: 'auto', stark: ['Teufelsfrucht', 'Teach', 'gewartet', 'Nacht', 'flieht'], ein: { art: 'zoomPunkt', punkt: [540, 900] },
  baue(b) {
    const deck = legeOrt(b, baueWbDeck, { teil: 'deck' }), wand = legeOrt(b, baueWbDeck, { teil: 'wand', nebel: 0.35 }), meer = legeOrt(b, baueMeer, { zeit: 'nacht' }), BO = deck.boden, HX = 420, [DX, DY] = deck.anker.tuer, MS = 0.45, WY = 330;
    const th = figur(b, erstelleThatch, { x: HX, y: BO - 10, massstab: 0.47, ebene: 62, name: 'thatch' }), te = figur(b, erstelleBlackbeard, { x: DX + 60, y: DY + 10, massstab: MS * BBF, ebene: 60, name: 'teach', outfit: 'bord' });
    const frucht = ding(b, erstelleDunkleFrucht, { massstab: 0.42, ebene: 61, punkt: 'mitte' }), rolle = ding(b, erstelleDunkleFrucht, { massstab: 0.42, ebene: 62, punkt: 'mitte' });
    const sTe = setzeSchatten(b, { wer: 'teach', x: 650, y: 470, massstab: 0.5, ebene: 27 }), sTh = setzeSchatten(b, { wer: 'thatch', x: 400, y: 470, massstab: 0.5, ebene: 27 });
    const bTe = setzeSchatten(b, { wer: 'teach', ruder: true, massstab: 0.3, ebene: 44, farbe: 0x1a1622 }), boot = ding(b, erstelleRuderboot, { massstab: 0.3, ebene: 46 }), vig = vignette(b, { mitte: [540, 1000], innen: 420, max: 0.7 });
    const pf = lache(b, { ebene: 58, seed: 3 }), sp = spritzer(b, { ebene: 58, seed: 8 }), fl = blutFleck(b, { ebene: 63, seed: 4, laeufe: 3 });
    const t1 = satz(78).start, tF = wort(78, 'dein'), tS = satz(79).start, tL = wort(79, 'die', 2), tGew = wort(79, 'gewartet'), tN = satz(80).start, tTh = wort(80, 'Thatch'), tFl = wort(80, 'flieht'), tE = satz(81).start;
    const E = einstellungen('F02', [[t1, 'thatch'], [tF, 'frucht'], [tS, 'tuer'], [tL, 'augen'], [tN, 'wand'], [tTh, 'rollt'], [tFl + 0.1, 'boot']], tE);
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u, d = ['thatch', 'frucht', 'tuer', 'augen'].includes(n), w = n === 'wand' || n === 'rollt';
      zeigeOrt(deck, d); zeigeOrt(wand, w); zeigeOrt(meer, n === 'boot'); (d ? deck : w ? wand : meer).zeichne(t);
      zeig(th, n === 'thatch' || n === 'frucht' || n === 'rollt'); zeig(te, n === 'tuer' || n === 'augen'); frucht.halter.visible = th.wurzel.visible && n !== 'rollt'; for (const q of [pf, sp, fl]) q.gruppe.visible = false; rolle.halter.visible = n === 'rollt'; sTe.wurzel.visible = sTh.wurzel.visible = n === 'wand'; bTe.wurzel.visible = boot.halter.visible = n === 'boot';
      vig.zeichne(n === 'augen' ? 0.8 : n === 'rollt' ? 0.8 : 0);
      if (n === 'thatch' || n === 'frucht') {
        ruhe(th, t, { seed: 4, x: HX, y: BO - 10 }); th.hebeFrucht(weich(t, t1 - 0.1, t1 + 0.7)); gefuehl(th, 'froh');
        halten(th, 'R', frucht.halter, { faust: false, versatz: [0, 98], winkel: -th.punkte().hand_R.a - 0.1 }); frucht.neu(); fertig(th); const p = frucht.halter.position;
        direkt(b, n === 'thatch' ? [HX - 30, BO + 420, 1.5] : [p.x + 40, p.y - 60, 2.7], u); autoUt(b, [th]);
      } else if (n === 'tuer' || n === 'augen') {
        ruhe(te, t, { seed: 7, x: DX + 60, y: DY + 10, staerke: 0.5 }); mitGewicht(te, 1, () => te.pose('lauern'), { fuesse: false }); gefuehl(te, 'gier'); te.zustand.gesichtSchatten = 1; te.zustand.blick = [0.6, 0.05]; te.zustand.lid = n === 'augen' ? mische(0.6, 1, weich(t, tGew - 0.15, tGew + 0.1)) : 0.8; fertig(te);
        const k = kopfPunkt(te); direkt(b, n === 'tuer' ? [DX + 70, DY + 440, 1.35] : [k[0], k[1] - 70, 2.65 + 0.45 * u], u);   // langsam heran, kein Standbild
        autoUt(b, [te]);
      } else if (n === 'wand') {
        const sw = Math.sin(wand.laterneWinkel(t)) * 4; Object.assign(sTe.zustand, { nah: mische(0.15, 1, weich(t, tN + 0.1, tTh - 0.05)), schwank: sw }); sTe.aktualisiere(); Object.assign(sTh.zustand, { arm: 1, schwank: sw, wind: Math.sin(t * 2) }); sTh.aktualisiere();
        direkt(b, [540, 900, 1.12], u); autoUt(b, [], { reihe: ['oben'] });
      } else if (n === 'rollt') {
        const v = t - tTh + 0.1;                                                                       // Thatch liegt, das Blut breitet sich aus
        ruhe(th, t, { seed: 4, x: -300, y: 318, staerke: 0, blick: false }); liegen(th, 1, { richtung: 1 }); gefuehl(th, 'neutral'); th.zustand.lid = 0; fertig(th);
        const br = punktWelt(th, 'brust', [0, 120]), k = weich(v, -0.35, 1.5);
        fl.zeichne(br, 0, 1.1, 0.45 + 0.55 * k); pf.zeichne([br[0] + 40, 306], 300 + 330 * k, 1); sp.zeichne([br[0] + 120, 296], 330, 1);
        const q = easeAus(anteil(t, tTh - 0.1, tFl + 0.25)), x = mische(560, 850, q), r = 42; rolle.halter.position.set(x, 262 + r, 0); rolle.halter.rotation.z = -(x - 260) / r * 0.8; rolle.neu();
        direkt(b, [450, 500, 1.35], u, [30, 0]); autoUt(b, [], { reihe: ['oben'] });
      } else {
        const x = 480 + 130 * u, y = WY + 5 * Math.sin(t * 1.7); boot.zustand.rudern = t * 3; boot.zustand.wiegen = t * 1.6; boot.halter.position.set(x, y, 0); boot.neu(); const s = boot.d.punkte().sitz.p; bTe.wurzel.position.set(x + s[0] * 0.3, y + s[1] * 0.3 - 24, 0); bTe.aktualisiere();
        direkt(b, [560, 760, 1.05], u); autoUt(b, [], { reihe: ['oben'] });
      }
      void schauZu;
    } };
  },
};
