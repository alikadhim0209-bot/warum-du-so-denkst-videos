// sz_E02.js – Szene E02 (Sätze 65–66): Abend am Feuer. Ace sitzt nass in einer Decke, Marco gibt ihm Suppe und erklärt, warum alle Whitebeard Vater nennen.
// BAUPLAN Abschnitt 5, Zeile E02. Ort: whitebeard_deck.js (Abend, Feuer). Satz 66 spricht Marco, sonst bleiben alle Münder zu.
// Einstellungen: HT beide · PI Suppe · GK Whitebeard mit der Crew · PI Marco · PI Ace (Decke enger) · ÜS Ace → Whitebeard hinten · PI Ace
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB as WBF } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleMarco, SITZ_HOEHE, SK as MSK } from '/flach2d/figur_marco_plus.js';
import { erstelleDecke, erstelleSuppenschale } from '/flach2d/dinge_ace_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz, wort, weich, mische } from '../motor/zeit.js';
import { ruhe, sitzen, gefuehl, schauZu, armZu, greifen, halten, fertig, punktWelt, kopfPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt, sitzKiste } from './hilf_plus.js';
import { einstellungen, kam, zeigeOrt, zeig, pose, rede, nahPunkt } from './hilf_ace.js';
import { deckCrew } from './hilf_ace_gruppen.js';
import { ding } from './hilf_faeden.js';

export const szene = {
  id: 'E02', von: 65, bis: 66, ut: 'auto', stark: ['Marco', 'Vater', 'Söhne', 'glücklich'], ein: { art: 'vordergrund', sorte: 'segel', richtung: 'links' },
  baue(b) {
    // ---------- 1. Zeiten
    const t65 = satz(65).start, tMarco = wort(65, 'Marco'), tWarum = wort(65, 'warum'), tMann = wort(65, 'diesen'), t66 = satz(66).start;
    const tWelt = wort(66, 'Die'), tAber = wort(66, 'aber'), tMacht = wort(66, 'macht'), tEnde = satz(67).start;

    // ---------- 2. Ort, Figuren, Dinge
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'abend', feuer: true }), A = ort.anker, BO = ort.boden, [SX, SY] = A.sitz;
    const MS = 0.45, AX = A.am_feuer_l[0], MX = 880, AF = A.am_feuer_l[1], AS = A.am_feuer_l_oben[1];
    const wb = figur(b, erstelleWhitebeard, { x: SX, y: SY, massstab: MS * WBF, ebene: 56, name: 'wb' });
    const kiste = sitzKiste(b, { x: MX, boden: BO - 6, breite: 230, hoehe: SITZ_HOEHE * MSK * MS, farbe: 0x9a6c40, ebene: 59 });
    const marco = figur(b, erstelleMarco, { x: MX, y: kiste.fussY, massstab: MS, ebene: 60, name: 'marco' });
    const ace = figur(b, erstelleAce, { x: AX, y: AF, massstab: MS, ebene: 63, name: 'ace' });
    const sc = ace.wurzel.scale.x, dh = ding(b, erstelleDecke, { massstab: sc, ebene: 62, schicht: 'hinten' }), dv = ding(b, erstelleDecke, { massstab: sc, ebene: 64, schicht: 'vorn' });
    const schale = ding(b, erstelleSuppenschale, { massstab: MS, ebene: 66, loeffel: true });
    const crew = deckCrew(b, ort, { anzahl: 4, art: 'feuer', plaetze: [[1780, 442, 'sitz'], [1500, 474, 'steh'], [610, 452, 'steh'], [1650, 470, 'steh']], wer: [['deck', 0], ['deck', 1], ['spade', 1], ['deck', 2]], seed: 82 });

    // ---------- 3. Einstellungen
    const E = einstellungen('E02', [
      [t65,    'beide',  { x: 1060, y: 810, zoom: 1.35, fahrt: [14, 0] }],
      [tMarco, 'suppe',  { x: 1050, y: 860, zoom: 1.85 }],
      [tMann,  'vater',  { x: 2130, y: 960, zoom: 1.12 }],
      [t66,    'marco',  { x: MX + 10, y: 850, zoom: 2.0 }],
      [tWelt,  'ace',    { x: AX, y: 800, zoom: 2.05 }],
      [tAber,  'schaut', { x: 1735, y: 960, zoom: 0.79, weit: true }],
      [tMacht, 'ace2',   { x: AX, y: 830, zoom: 2.2, fahrt: [0, 14] }],
    ], tEnde);

    return { zeichne(t) {
      const e = E.bei(t).name; zeigeOrt(ort, true); ort.zeichne(t);
      zeig(wb, true);
      // ---------- Ace: Hände auf den Knien unter der Decke; Schulter rechts im Bild bleibt immer bedeckt. Die rechte Hand (Bild links) nimmt die Schale.
      const nimmt = weich(t, tWarum - 0.25, tWarum + 0.25), eng = weich(t, wort(66, 'Welt') - 0.1, wort(66, 'hasst') + 0.2), dreh = weich(t, tAber - 0.05, tAber + 0.35);
      ruhe(ace, t, { seed: 6, x: AX, y: AF, staerke: 0.45 }); sitzen(ace, AS, 1);
      ace.knochen.brust.position.y += 6 * eng;
      gefuehl(ace, 'ernst'); if (t < t66) ace.zustand.braue = { hoch: 0.4, zorn: 0 };
      if (e === 'ace') { gefuehl(ace, 'neutral'); ace.zustand.mund = 'ernst'; ace.zustand.braue = { hoch: 0.4, zorn: -0.8 }; }
      if (e === 'ace2') gefuehl(ace, 'neutral');
      ace.zustand.mundAuf = 0;

      // ---------- Marco: sitzt neben ihm, die linke Hand (Bild rechts) reicht die Schale
      ruhe(marco, t, { seed: 5, x: MX, y: kiste.fussY, staerke: 0.5 }); pose(marco, 1, 'hocken', { fuesse: false }); gefuehl(marco, 'laecheln');
      marco.zustand.hand.L = 'locker';
      const reicht = weich(t, tMarco - 0.35, tMarco + 0.2) * (1 - weich(t, tWarum + 0.45, tWarum + 0.9));
      const ml = punktWelt(marco, 'oberarm_L'), ar = punktWelt(ace, 'oberarm_R'), gibt = [ml[0] + 128, ml[1] - 118], hat = [ar[0] - 40, ar[1] - 162];   // Übergabe zwischen beiden · danach vor Aces rechter Seite über dem Knie
      if (reicht > 0) { greifen(marco, 'L', gibt, reicht, { handWinkel: 1.5, knick: -1, hand: 'offen' }); if (reicht > 0.4) { marco.zustand.arm.L = 'vor'; } }
      if (t >= t66 - 0.2) rede(marco, t, 66, { geste: false, seed: 4 });

      // ---------- Schale: bei Marco, dann in Aces rechter Hand
      const beiAce = weich(t, tWarum + 0.2, tWarum + 0.7), sp = [mische(gibt[0] + 14, hat[0], beiAce), mische(gibt[1], hat[1], beiAce)];
      if (nimmt > 0) { greifen(ace, 'R', [sp[0] + (1 - beiAce) * 30, sp[1] - 6], nimmt, { handWinkel: 1.25, knick: -1, hand: 'offen' }); if (nimmt > 0.3) ace.zustand.arm.R = 'vor'; }

      // ---------- Blicke
      if (e === 'schaut' || e === 'ace2') { schauZu(ace, [SX, 860], dreh); ace.knochen.kopf.rotation.z -= 0.04 * dreh; }
      else schauZu(ace, e === 'suppe' ? (t < tWarum + 0.3 ? sp : kopfPunkt(marco)) : e === 'ace' ? [AX - 60, 500] : kopfPunkt(marco), 0.85);
      schauZu(marco, e === 'schaut' ? [SX, 1130] : kopfPunkt(ace), 0.8);

      // ---------- Whitebeard hinten auf seinem Sitz, trinkt in Ruhe · Crew am Feuer
      ruhe(wb, t, { seed: 3, x: SX, y: SY, staerke: 0.5 }); pose(wb, 1, t < t66 ? 'thronen' : 'thronen', { fuesse: false }); gefuehl(wb, 'laecheln'); schauZu(wb, [1500, 760], 0.7);
      crew.zeichne(t, { ziel: e === 'vater' ? kopfPunkt(wb) : [AX + 150, 760] });

      kam(b, t, E, { ort });
      autoUt(b, [ace], { reihe: [e === 'suppe' ? 'oben' : e === 'vater' || e === 'schaut' ? 'unten' : 'unten'] });
      schale.zustand.dampfT = t; schale.neu(); const hier = t < tWarum + 0.2 ? marco : ace, Hd = hier === marco ? 'L' : 'R';
      halten(hier, Hd, schale.halter, { faust: false, winkel: -hier.punkte()['hand_' + Hd].a - hier.wurzel.rotation.z });
      for (const f of [wb, marco, ace]) fertig(f);
      // ---------- Decke liegt nach fertig() auf den Schultern
      const W = ace.punkte(), S = (W.oberarm_L.p[0] - W.oberarm_R.p[0]) / 2 + 44 - 6 * eng, p = punktWelt(ace, 'hals');
      for (const d of [dh, dv]) { Object.assign(d.zustand, { schulter: S, laenge: 600, zu: mische(0.62, 1, eng), nass: 0, zeit: t, armFrei: nimmt > 0.02 ? 'R' : 0 }); d.neu(); d.halter.position.set(p[0], p[1], 0); d.halter.rotation.z = ace.wurzel.rotation.z; }
    } };
  },
};
