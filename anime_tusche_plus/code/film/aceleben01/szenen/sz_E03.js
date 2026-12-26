// sz_E03.js – Szene E03 (Sätze 67–69): Ace kniet vor Whitebeard, trägt sein Zeichen auf dem Rücken und wird Kommandant der zweiten Division.
// BAUPLAN Abschnitt 5, Zeile E03. Orte: whitebeard_deck.js 'deck' und 'segel' (Tag). Erzähler: alle Münder zu, nur Jubel und Lachen.
// Einstellungen: GK beide (Ace kniet) · PI Whitebeard · PI Ace · PI Zeichen · W Segel mit Ace von hinten (deckender Schattenriss) · HT Jubel · PI Marco klopft · PI Ace hebt die Faust
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB as WBF } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleMarco } from '/flach2d/figur_marco_plus.js';
import { zeichenFormen } from '/flach2d/hilf_whitebeard_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, knien, gefuehl, schauZu, armZu, greifen, fertig, punktWelt, kopfPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { einstellungen, kam, zeigeOrt, zeig, pose } from './hilf_ace.js';
import { alsSchattenriss } from './hilf_ace_faeden.js';
import { deckCrew } from './hilf_ace_gruppen.js';

export const szene = {
  id: 'E03', von: 67, bis: 69, ut: 'auto', stark: ['kniest', 'Zeichen', 'Rücken', 'Kommandant'],
  ein: { art: 'iris', punkt: (alt, neu) => neu.b.zuBild(2230, 1080) },                       // der Kreis öffnet sich um Whitebeards Sitz
  baue(b) {
    // ---------- 1. Zeiten
    const t67 = satz(67).start, tKnie = wort(67, 'kniest'), tWB = wort(67, 'Whitebeard'), tNieder = wort(67, 'nieder'), t68 = satz(68).start, tAuf = wort(68, 'auf'), tStech = wort(68, 'Rücken');
    const t69 = satz(69).start, tKom = wort(69, 'Kommandant'), tDer = wort(69, 'der'), tDiv = wort(69, 'Division'), tEnde = satz(70).start;

    // ---------- 2. Orte, Figuren
    const deck = legeOrt(b, baueWbDeck, { teil: 'deck' }), segel = legeOrt(b, baueWbDeck, { teil: 'segel' }), A = deck.anker, Z = segel.anker, [SX, SY] = A.sitz, [ZX, ZY] = Z.zeichen_segel;
    const MS = 0.45, KX = A.vor_sitz[0] - 20, RX = Z.vor_segel[0] - 330, JX = 540, JY = 392, MAX = JX + 262;
    const wb = figur(b, erstelleWhitebeard, { x: SX, y: SY, massstab: MS * WBF, ebene: 56, name: 'wb' });
    const ace = figur(b, erstelleAce, { x: KX, y: A.vor_sitz[1], massstab: MS, ebene: 62, name: 'ace' });
    const marco = figur(b, erstelleMarco, { x: MAX, y: JY, massstab: MS, ebene: 64, name: 'marco' });
    const crew = deckCrew(b, deck, { anzahl: 5, art: 'kreis', plaetze: [[210, 414], [350, 458], [690, 462], [1040, 424], [40, 446]], wer: [['deck', 0], ['deck', 2], ['spade', 2], ['deck', 1], ['spade', 1]], seed: 33 });
    const riss = alsSchattenriss(figur(b, erstelleAce, { x: RX, y: Z.vor_segel[1], massstab: 0.62, ebene: 60, name: 'riss' }));   // Ace von hinten: der echte Umriss, ganz deckend
    // Das Zeichen auf seinem Rücken: erscheint Teil für Teil beim Wort „Rücken … stechen“
    const tat = gruppe(b, 61), ZF = zeichenFormen(0, 0, 100, { kiefer: false }), teile = [...ZF.knochen, ZF.bart].map((p, i) => { const o = flaeche(b.stil, p, 0x9a8fe0, { ordnung: i }); tat.add(o); return o; });

    // ---------- 3. Einstellungen
    const E = einstellungen('E03', [
      [t67,     'kniet',   { x: 2010, y: 960, zoom: 1.12, fahrt: [10, 0] }],
      [tWB,     'vater',   { x: SX, y: 1090, zoom: 1.75 }],
      [tNieder, 'ace',     { x: KX, y: 740, zoom: 2.0 }],
      [t68,     'zeichen', { x: ZX, y: ZY - 30, zoom: 1.08, fahrt: [0, 26] }],
      [tAuf,    'ruecken', { x: ZX - 90, y: 1200, zoom: 0.82, weit: true }],
      [t69,     'crew',    { x: 560, y: 850, zoom: 1.12 }],
      [tDer,    'klopf',   { x: 660, y: 930, zoom: 1.75 }],
      [tDiv,    'faust',   { x: JX, y: 960, zoom: 1.7, fahrt: [0, 18] }],
    ], tEnde);

    return { zeichne(t) {
      const e = E.bei(t).name, vorWb = E.ist(t, 'kniet', 'vater', 'ace'), amSegel = E.ist(t, 'zeichen', 'ruecken'), feier = !vorWb && !amSegel, ort = amSegel ? segel : deck;
      zeigeOrt(deck, !amSegel); zeigeOrt(segel, amSegel); ort.zeichne(t);
      zeig(wb, vorWb); zeig(ace, !amSegel); zeig(marco, feier); zeig(crew.figs, feier); zeig(riss, e === 'ruecken'); tat.visible = e === 'ruecken';

      if (vorWb) {
        const k = weich(t, tKnie - 0.1, tKnie + 0.65);
        ruhe(ace, t, { seed: 6, x: KX, y: A.vor_sitz[1], staerke: 0.5 }); knien(ace, k, { bein: 'R' });
        gefuehl(ace, 'ernst'); if (e === 'ace') { const h = weich(t, t68 - 0.62, t68 - 0.25); schauZu(ace, h > 0.5 ? [SX, 960] : [KX + 60, 420], 1); ace.knochen.kopf.rotation.z -= 0.08 * (1 - h); if (h > 0.5) { gefuehl(ace, 'neutral'); ace.zustand.blick = [0.6, 0.1]; } }
        else schauZu(ace, k < 0.6 ? [SX, 1150] : [KX + 60, 420], 0.9);
        ace.zustand.mundAuf = 0;
        ruhe(wb, t, { seed: 3, x: SX, y: SY, staerke: 0.5 }); pose(wb, 1, 'thronen', { fuesse: false }); gefuehl(wb, 'laecheln'); schauZu(wb, [KX, 780], 0.9);
      }
      if (e === 'ruecken') {
        ruhe(riss, t, { seed: 9, x: RX, y: Z.vor_segel[1], staerke: 0.5 }); riss.zustand.wind = 0.5 * Math.sin(t * 3); riss.zustand.hand.L = riss.zustand.hand.R = 'faust';
      }
      if (feier) {
        const jubel = weich(t, tKom + 0.05, tKom + 0.4), faust = weich(t, tDiv - 0.05, tDiv + 0.25), an = weich(t, tKom + 0.05, tKom + 0.4) * (1 - weich(t, tDiv + 0.1, tDiv + 0.4));
        ruhe(ace, t, { seed: 6, x: JX, y: JY, staerke: 0.7 }); gefuehl(ace, t < tKom ? 'neutral' : e === 'faust' ? 'hohn' : 'froh');
        const h = 10 * Math.abs(Math.sin((t - tDiv) * 7)) * faust, q = ace.punkte().oberarm_R.p;
        armZu(ace, 'R', [q[0] - 215, q[1] + 235 + 2 * h], null, faust, { knick: 1 }); if (faust > 0.3) { ace.zustand.hand.R = 'faust'; ace.zustand.arm.R = 'vor'; }
        ace.zustand.hand.L = 'faust'; if (e !== 'faust') schauZu(ace, kopfPunkt(marco), 0.6 * jubel);
        const tap = Math.max(0, Math.sin((t - tKom - 0.35) * Math.PI * 2 / 0.5)) * an;
        ruhe(marco, t, { seed: 5, x: MAX, y: JY, staerke: 0.5 }); pose(marco, an, 'klopfen');
        const s0 = punktWelt(ace, 'oberarm_L'); greifen(marco, 'R', [s0[0] + 46 + 8 * tap, s0[1] + 14 + 6 * tap], an, { handWinkel: -1.0 - 0.15 * tap, knick: 1, hand: 'offen' });
        gefuehl(marco, 'laecheln'); schauZu(marco, kopfPunkt(ace), 0.8);
        crew.zeichne(t, { ziel: kopfPunkt(ace), jubelAb: tKom });
      }

      kam(b, t, E, { ort });
      autoUt(b, [ace], { reihe: [E.ist(t, 'faust') ? 'unten' : 'unten'] });
      for (const f of [wb, ace, marco, riss]) if (f.wurzel.visible) fertig(f);
      if (e === 'ruecken') {                                                                   // Zeichen sitzt fest auf dem Rücken
        const p = punktWelt(riss, 'oberarm_L'), r = punktWelt(riss, 'oberarm_R'), m = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2];
        tat.position.set(m[0], m[1] - 62, 0); tat.rotation.z = Math.atan2(p[1] - r[1], p[0] - r[0]); tat.scale.setScalar(1.05);
        teile.forEach((o, i) => { const k = weich(t, tStech + 0.035 * i, tStech + 0.035 * i + 0.16); o.visible = k > 0.02; o.scale.setScalar(Math.max(0.01, 0.6 + 0.4 * k)); });
      }
    } };
  },
};
