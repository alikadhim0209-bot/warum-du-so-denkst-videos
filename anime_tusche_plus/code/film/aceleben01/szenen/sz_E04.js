// sz_E04.js – Szene E04 (Sätze 70–75): Nachts sagt Ace Whitebeard, dass Roger sein Vater war. Whitebeard lacht: „Wir sind alle Kinder des Meeres.“ Ace hat eine Familie.
// BAUPLAN Abschnitt 5, Zeile E04. Ort: whitebeard_deck.js, Nacht: 'bordwand' (Ace allein an der Reling) und 'deck' mit Feuer. Satz 73 spricht Whitebeard, sonst Erzähler.
// Einstellungen (jede an einem Wort): HT Ace an der Reling · PI Fäuste · PI Ace · GK beide · PI Ace · PI Whitebeard hört zu · PI Ace „Roger“ · GK beide · PI Whitebeard lacht ·
//   HT Whitebeard spricht · PI Whitebeard · PI näher · GK beide vor dem Meer · PI Ace Schreck · PI Whitebeard lächelt · GN Aces Augen · HT Crew am Feuer · PI Ace mittendrin
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB as WBF } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleMarco } from '/flach2d/figur_marco_plus.js';
import { erstelleThatch } from '/flach2d/figur_thatch_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB as BBF } from '/flach2d/figur_blackbeard_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { ruhe, sitzen, gefuehl, schauZu, armZu, greifen, fertig, kopfPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt, traenenTropfen } from './hilf_plus.js';
import { einstellungen, kam, zeigeOrt, zeig, pose, rede } from './hilf_ace.js';
import { deckCrew, lachSchuetteln } from './hilf_ace_gruppen.js';

export const szene = {
  id: 'E04', von: 70, bis: 75, ut: 'auto', stark: ['Geheimnis', 'Roger', 'Feind', 'lacht', 'Meeres', 'egal', 'Familie'], ein: { art: 'vordergrund', sorte: 'wolke', richtung: 'rechts' },
  baue(b) {
    // ---------- 1. Zeiten
    const t70 = satz(70).start, tGeh = wort(70, 'ein'), tFrisst = wort(70, 'frisst'), t71 = satz(71).start, tSag = wort(71, 'sagst'), tDein = wort(71, 'Dein'), tRoger = wort(71, 'Roger'), tFeind = wort(71, 'größter');
    const t72 = satz(72).start, tLacht = wort(72, 'lacht'), t73 = satz(73).start, tWer = wort(73, 'wer'), tWir = wort(73, 'Wir'), tKinder = wort(73, 'Kinder');
    const t74 = satz(74).start, tBlut = wort(74, 'dein'), tEgal = wort(74, 'egal'), t75 = satz(75).start, tFam = wort(75, 'eine'), tEnde = satz(76).start;

    // ---------- 2. Orte, Figuren
    const deck = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'nacht', feuer: true }), wand = legeOrt(b, baueWbDeck, { teil: 'bordwand', zeit: 'nacht' }), A = deck.anker, [SX, SY] = A.sitz, [RX, RY] = wand.anker.reling_kante;
    const MS = 0.45, VX = 1780, VY = A.vor_sitz[1];
    const wb = figur(b, erstelleWhitebeard, { x: SX, y: SY, massstab: MS * WBF, ebene: 56, name: 'wb' });
    const ace = figur(b, erstelleAce, { x: VX, y: VY, massstab: MS, ebene: 62, name: 'ace' });
    const marco = figur(b, erstelleMarco, { x: 990, y: 440, massstab: MS, ebene: 44, name: 'marco' });
    const thatch = figur(b, erstelleThatch, { x: A.am_feuer_r[0], y: A.am_feuer_r[1], massstab: MS, ebene: 61, name: 'thatch' });
    const teach = figur(b, erstelleBlackbeard, { x: 1760, y: 430, massstab: MS * BBF, ebene: 45, name: 'teach', outfit: 'bord' });
    const crew = deckCrew(b, deck, { anzahl: 3, art: 'feuer', plaetze: [[1380, 478, 'steh'], [1215, 486, 'steh'], [1560, 486, 'steh']], wer: [['deck', 1], ['deck', 2], ['spade', 1]], seed: 91 });
    const tr = traenenTropfen(b, ace, { ebene: 63 });

    // ---------- 3. Einstellungen
    const E = einstellungen('E04', [
      [t70,     'reling',  { x: RX, y: 1120, zoom: 1.12, fahrt: [0, 16] }],
      [tGeh,    'faeuste', { x: RX, y: 1080, zoom: 2.0 }],
      [tFrisst, 'gesicht', { x: RX, y: 1330, zoom: 2.0, fahrt: [0, 16] }],
      [t71,     'vor',     { x: 2010, y: 960, zoom: 1.1 }],
      [tSag,    'sagt',    { x: VX, y: 960, zoom: 1.9, fahrt: [0, 12] }],
      [tDein,   'hoert',   { x: SX, y: 1090, zoom: 1.7 }],
      [tRoger,  'roger',   { x: VX, y: 1000, zoom: 2.3, fahrt: [0, 14] }],
      [tFeind,  'feind',   { x: 2030, y: 1000, zoom: 1.3 }],
      [t72,     'lacht',   { x: SX, y: 1080, zoom: 1.75 }],
      [t73,     'spricht', { x: 2020, y: 940, zoom: 1.12 }],
      [tWer,    'wbnah',   { x: SX, y: 1080, zoom: 1.8, fahrt: [0, 12] }],
      [tWir,    'wbnah2',  { x: SX, y: 1110, zoom: 2.3 }],
      [tKinder, 'meer',    { x: 1960, y: 980, zoom: 1.0, fahrt: [-16, 0] }],
      [t74,     'schreck', { x: VX, y: 960, zoom: 2.0 }],
      [tBlut,   'gut',     { x: SX, y: 1090, zoom: 1.95 }],
      [tEgal,   'augen',   { x: VX, y: 1010, zoom: 2.9, fahrt: [0, 10] }],
      [t75,     'feuer',   { x: 1380, y: 850, zoom: 1.06 }],
      [tFam,    'mitten',  { x: 1290, y: 800, zoom: 1.75, fahrt: [0, 14] }],
    ], tEnde);
    const wbSitzt = (t, name, ges) => { ruhe(wb, t, { seed: 3, x: SX, y: SY, staerke: 0.5 }); pose(wb, 1, name, { fuesse: false }); gefuehl(wb, ges); };

    return { zeichne(t) {
      const e = E.bei(t).name, allein = E.ist(t, 'reling', 'faeuste', 'gesicht'), amFeuer = E.ist(t, 'feuer', 'mitten'), vorWb = !allein && !amFeuer, ort = allein ? wand : deck;
      zeigeOrt(deck, !allein); zeigeOrt(wand, allein); ort.zeichne(t);
      zeig(wb, vorWb); zeig([marco, thatch, teach], amFeuer); zeig(crew.figs, amFeuer); let traenen = 0;

      if (allein) {                                                                            // steht hinter der Reling, beide Fäuste liegen auf dem Handlauf, der Kopf ist gesenkt
        ruhe(ace, t, { seed: 6, x: RX, y: RY - 318, staerke: 0.4 }); const K = ace.knochen;
        for (const [X, s] of [['L', 1], ['R', -1]]) { greifen(ace, X, [RX + s * 128, RY + 24 + 2 * Math.sin(t * 9 + s) * weich(t, tGeh, tGeh + 0.3)], 1, { handWinkel: s * 0.15, knick: s, hand: 'faust' }); ace.zustand.arm[X] = 'vor'; }
        K.kopf.rotation.z += 0.07; gefuehl(ace, 'ernst'); if (e !== 'reling') ace.zustand.braue = { hoch: 0.35, zorn: -0.9 }; ace.zustand.blick = [0.1, -0.9]; ace.zustand.lid = Math.min(ace.zustand.lid ?? 1, 0.62); ace.zustand.mundAuf = 0; ace.zustand.wind = 0.4 * Math.sin(t * 2.2);
      } else if (vorWb) {
        ruhe(ace, t, { seed: 6, x: VX, y: VY, staerke: 0.5 }); ace.zustand.hand.L = ace.zustand.hand.R = 'faust';
        if (e === 'schreck') { gefuehl(ace, 'schreck'); ace.zustand.mundAuf = 0.12; ace.zustand.hand.L = ace.zustand.hand.R = 'locker'; schauZu(ace, [SX, 1180], 0.9); }
        else if (e === 'augen') { gefuehl(ace, 'laecheln_traenen'); traenen = weich(t, tEgal - 0.1, tEgal + 0.25); schauZu(ace, [SX, 1180], 0.5); ace.zustand.mundAuf = 0; }
        else { gefuehl(ace, 'ernst'); if (E.ist(t, 'roger', 'feind')) ace.zustand.braue = { hoch: 0.35, zorn: -0.9 }; schauZu(ace, e === 'sagt' && t < tSag + 0.55 ? [VX + 40, 500] : [SX, 1040], 1); ace.zustand.mundAuf = 0; }
        // ---------- Whitebeard
        if (e === 'lacht') { const k = weich(t, tLacht - 0.15, tLacht + 0.1); wbSitzt(t, 'thronen', k > 0.4 ? 'lachen' : 'ernst'); pose(wb, k, 'lachen', { fuesse: false }); if (k > 0.4) { gefuehl(wb, 'lachen'); lachSchuetteln(wb, t, k, { seed: 3 }); } }
        else if (E.ist(t, 'spricht', 'wbnah', 'wbnah2', 'meer')) { wbSitzt(t, 'thronen', 'laecheln'); rede(wb, t, 73, { geste: false, seed: 5 }); schauZu(wb, e === 'wbnah2' ? [VX - 300, 1000] : kopfPunkt(ace), 0.7); }
        else { wbSitzt(t, 'thronen', E.ist(t, 'schreck', 'gut', 'augen') ? 'laecheln' : 'ernst'); schauZu(wb, kopfPunkt(ace), 0.8); }
      } else {                                                                                 // am Feuer: Ace mittendrin
        ruhe(ace, t, { seed: 6, x: A.am_feuer_l[0], y: A.am_feuer_l[1] }); sitzen(ace, A.am_feuer_l_oben[1], 1); gefuehl(ace, 'lachen'); lachSchuetteln(ace, t, 0.8, { seed: 6 });
        ruhe(thatch, t, { seed: 14, x: A.am_feuer_r[0], y: A.am_feuer_r[1] }); sitzen(thatch, A.am_feuer_r_oben[1], 1); gefuehl(thatch, 'froh'); lachSchuetteln(thatch, t, 0.7, { seed: 14 });
        ruhe(marco, t, { seed: 5, x: 955, y: 440 }); gefuehl(marco, 'laecheln'); schauZu(marco, kopfPunkt(ace), 0.8);
        ruhe(teach, t, { seed: 8, x: 1770, y: 430 }); pose(teach, 1, 'schaerpe'); gefuehl(teach, 'lachen'); teach.zustand.wackel = Math.sin(t * 13); schauZu(teach, kopfPunkt(ace), 0.6);
        schauZu(ace, e === 'mitten' ? kopfPunkt(marco) : kopfPunkt(thatch), 0.5); schauZu(thatch, kopfPunkt(ace), 0.7);
      }
      if (amFeuer) crew.zeichne(t, { ziel: kopfPunkt(ace) });                      // beim Geständnis sind die beiden allein

      kam(b, t, E, { ort });
      autoUt(b, [ace], { reihe: [E.ist(t, 'faeuste') ? 'oben' : 'unten'] });
      for (const f of [wb, ace, marco, thatch, teach]) if (f.wurzel.visible) fertig(f);
      tr.zeichne(t, traenen);
    } };
  },
};
