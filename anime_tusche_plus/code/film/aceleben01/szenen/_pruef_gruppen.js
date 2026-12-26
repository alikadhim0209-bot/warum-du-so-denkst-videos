// _pruef_gruppen.js – Probe des unabhängigen Prüfers für das Paket „gruppen“ (nur mit  o=test:pruef_gruppen;ohneut:1;a:<ansicht>;v:<Sekunden> ).
// Ändert nichts am Paket. Zeit in der Ansicht: u = t − satz(1).start + v (v = Versatz in Sekunden, damit Bild 30/60 reichen).
import * as THREE from 'three';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleSpadeCrew } from '/flach2d/figur_spadecrew_plus.js';
import { erstelleDeckCrew } from '/flach2d/figur_deckcrew_plus.js';
import { erstelleMarco } from '/flach2d/figur_marco_plus.js';
import { erstelleThatch } from '/flach2d/figur_thatch_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB as BB_MS } from '/flach2d/figur_blackbeard_plus.js';
import { erstelleBrief } from '/flach2d/dinge_ace_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { baue as baueFelsinsel } from '../orte/felsinsel.js';
import { baue as baueMarineford } from '../orte/marineford.js';
import { flaeche } from '../motor/effekte2d.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gehen, rennen, sitzen, knien, liegen, sitzHoehe, gefuehl, schauZu, fertig, kopfPunkt, punktWelt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, gruppe, sitzKiste } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';
import { marineBote, spadeCrew, angreifer, deckCrew, piratenMenge, marineMenge, schlacht, jubelEins, lachSchuetteln, zeigKurz, kopfSenken } from './hilf_ace_gruppen.js';

const BO = 400, MS = 0.45;
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function boden(b, himmel = 0xcfe3ee, grund = 0xf1ead8, y = BO) {
  b.hintergrund = new THREE.Color(himmel);
  const hg = gruppe(b, 10);
  hg.add(flaeche(b.stil, R(-3000, y + 40, 4000, 3600), himmel, { ordnung: 0 }));
  hg.add(flaeche(b.stil, R(-3000, -900, 4000, y + 40), grund, { ordnung: 1 }));
  for (let x = -2900; x <= 3900; x += 100) hg.add(flaeche(b.stil, R(x - 2, y - 70, x + 2, y + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
  return hg;
}
const fest = (b, x, y, zoom) => kamera(b, 0, [{ t: -1, x, y, zoom }]);

const ANSICHT = {
  // ---- Bote: genau der Aufruf aus dem Bericht, mit dem Brief D6 (erstelleBrief) als fremdem Ding
  bote_d6(b) {
    boden(b);
    const ace = figur(b, erstelleAce, { x: 760, y: BO, massstab: MS, ebene: 62, name: 'ace' });
    const br = ding(b, erstelleBrief, { massstab: 0.45, ebene: 57.5 });
    const bote = marineBote(b, { x: 330, y: 400, massstab: 0.45, ebene: 58, brief: br.halter });
    return (u, t) => {
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'ernst'); schauZu(ace, kopfPunkt(bote.fig));
      const hand = punktWelt(ace, 'hand_R', [0, 0]);
      bote.zeichne(t, { salut: t - u + 0.7, reichen: t - u + 1.5, ziel: [hand[0] - 150, hand[1] + 150], nimmt: t - u + 3.0, schau: kopfPunkt(ace), schreck: t - u + 3.5, von: [700, 800] });
      fest(b, 540, 760, 1.25); fertig(ace);
    };
  },
  // ---- Bote ohne ziel (Standard-Reichweite), eigener Brief, Empfänger links, mit Schreck von links
  bote_links(b) {
    boden(b);
    const ace = figur(b, erstelleAce, { x: 300, y: BO, massstab: MS, ebene: 62, name: 'ace' });
    const bote = marineBote(b, { x: 740, y: BO, massstab: MS, ebene: 58, richtung: -1 });
    return (u, t) => {
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'ernst'); schauZu(ace, kopfPunkt(bote.fig));
      bote.zeichne(t, { salut: t - u + 0.7, reichen: t - u + 1.5, nimmt: t - u + 3.0, schau: kopfPunkt(ace), schreck: t - u + 3.5, von: [380, 800] });
      fest(b, 540, 760, 1.25); fertig(ace);
    };
  },
  // ---- Spade-Crew: genau der Aufruf aus dem Bericht, Ace davor, Jubel ab 1,0 s
  spade_bericht(b) {
    boden(b);
    const ace = figur(b, erstelleAce, { x: 540, y: 330, massstab: MS, ebene: 62, name: 'ace' });
    const crew = spadeCrew(b, { x: 540, y: 400, massstab: 0.42, abstand: 235, ebene: 46 });
    return (u, t) => {
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'froh');
      crew.zeichne(t, { art: 'jubel', ab: t - u + 1.0, ziel: kopfPunkt(ace) });
      fest(b, 540, 760, 1.1); fertig(ace);
    };
  },
  // ---- Spade-Crew: Ruhe, 2 Leute, eigene Plätze, Kopf-Schutz an
  spade_ruhe(b) {
    boden(b);
    const crew = spadeCrew(b, { massstab: 0.5, anzahl: 2, plaetze: [[380, 400], [720, 410]], kopfSchutz: true, ebene: 58 });
    return (u, t) => { crew.zeichne(t, { art: 'ruhe' }); fest(b, 540, 800, 1.2); };
  },
  // ---- Flucht auf der Felsinsel (D04), nach links wie im Bericht, mit Blick zurück; f:r = nach rechts; w:A = Weg A
  flucht_insel(b) {
    const ort = legeOrt(b, baueFelsinsel, { zeit: 'abend' });
    const nach = b.o.f === 'r' ? 1500 : -1500;
    const crew = spadeCrew(b, { x: 560, y: 400, massstab: 0.42, abstand: 235, ebene: 58, weg: b.o.w === 'A' ? 'A' : 'B' });
    return (u, t) => {
      ort.zeichne(t);
      crew.zeichne(t, { art: 'flucht', t0: t - u + 0.4, nach, schau: [nach < 0 ? 1500 : -400, 900] });
      const xs = crew.figs.map((f) => f.wurzel.position.x);
      fest(b, (Math.min(...xs) + Math.max(...xs)) / 2, 760, 1.0);
    };
  },
  // ---- Angreifer: steht RECHTS von Ace (Ziel links), Standard-Ebene 56 (unter Ace); d:<Abstand>
  angreifer_r(b) {
    boden(b);
    const d = Number(b.o.d ?? 420);
    const ace = figur(b, erstelleAce, { x: 360, y: BO, massstab: MS, ebene: 62, name: 'ace' });
    const an = angreifer(b, { x: 360 + d, y: 400, massstab: 0.45, ...(b.o.e ? { ebene: Number(b.o.e) } : {}) });
    return (u, t) => {
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'froh'); schauZu(ace, kopfPunkt(an.fig));
      an.zeichne(t, { hieb: t - u + 1.3, ziel: punktWelt(ace, 'oberarm_L', [0, 0]) });
      fest(b, 360 + d / 2, 800, 1.15); fertig(ace);
    };
  },
  // ---- Angreifer wie im Bericht (x 300, Ebene 64), Abstand d
  angreifer_l(b) {
    boden(b);
    const d = Number(b.o.d ?? 300);
    const ace = figur(b, erstelleAce, { x: 300 + d, y: BO, massstab: MS, ebene: 62, name: 'ace' });
    const an = angreifer(b, { x: 300, y: 400, massstab: 0.45, ebene: 64 });
    return (u, t) => {
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'froh'); schauZu(ace, kopfPunkt(an.fig));
      an.zeichne(t, b.o.ohne ? {} : { hieb: t - u + 1.3, ziel: punktWelt(ace, 'oberarm_R', [0, 0]) });
      fest(b, 300 + d / 2, 800, 1.15); fertig(ace);
    };
  },
  // ---- Deck: genau der Aufruf aus dem Bericht (Nacht, Feuer, 4 Leute), Ace sitzt links, Marco sitzt rechts am Feuer, Zoom z
  deck_feuer_bericht(b) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: b.o.zeit ?? 'nacht', feuer: true });
    const dc = deckCrew(b, ort, { anzahl: Number(b.o.n ?? 4), art: 'feuer' });
    const ace = figur(b, erstelleAce, { x: 1200, y: 385, massstab: MS, ebene: 60, name: 'ace' });
    const marco = figur(b, erstelleMarco, { x: 1560, y: 385, massstab: 0.42, ebene: 61, name: 'marco' });
    return (u, t) => {
      ort.zeichne(t);
      ruhe(ace, t, { seed: 7, x: 1200, y: 385 }); sitzen(ace, 590, 1); gefuehl(ace, 'froh');
      ruhe(marco, t, { seed: 9, x: 1560, y: 385 }); sitzen(marco, 590, 1); gefuehl(marco, 'laecheln');
      dc.zeichne(t, { ziel: kopfPunkt(ace) });
      fest(b, 1380, 860, Number(b.o.z ?? 1)); fertig(ace); fertig(marco);
    };
  },
  // ---- Deck E03: Kreis mit 6, Ace in der Mitte, Marco daneben, Jubel ab 1,0 s
  deck_kreis(b) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck' });
    const dc = deckCrew(b, ort, { anzahl: Number(b.o.n ?? 6), art: 'kreis' });
    const ace = figur(b, erstelleAce, { x: 540, y: 400, massstab: MS, ebene: 60, name: 'ace' });
    const marco = figur(b, erstelleMarco, { x: 760, y: 392, massstab: 0.42, ebene: 61, name: 'marco' });
    return (u, t) => {
      ort.zeichne(t);
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'froh'); ruhe(marco, t, { seed: 9 }); gefuehl(marco, 'laecheln'); schauZu(marco, kopfPunkt(ace));
      dc.zeichne(t, { ziel: kopfPunkt(ace), jubelAb: t - u + 1.0 });
      fest(b, 540, 860, Number(b.o.z ?? 1)); fertig(ace); fertig(marco);
    };
  },
  // ---- Deck E01: lachen mit n Leuten, Ace liegt/steht in der Mitte
  deck_lachen(b) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck' });
    const dc = deckCrew(b, ort, { anzahl: Number(b.o.n ?? 3), zeit: 'tag' });
    const ace = figur(b, erstelleAce, { x: 540, y: 380, massstab: MS, ebene: 60, name: 'ace' });
    return (u, t) => {
      ort.zeichne(t);
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'wut');
      dc.zeichne(t, { ziel: kopfPunkt(ace) });
      fest(b, 600, 860, Number(b.o.z ?? 1)); fertig(ace);
    };
  },
  // ---- Deck F01: tragen mit 2 Leuten, Kamera folgt dem Ersten; Start bei u = 0,5
  deck_tragen(b) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck' });
    const dc = deckCrew(b, ort, { anzahl: Number(b.o.n ?? 2), art: 'tragen' });
    const ace = figur(b, erstelleAce, { x: 300, y: 340, massstab: MS, ebene: 60, name: 'ace' });
    return (u, t) => {
      ort.zeichne(t);
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'froh');
      dc.zeichne(t, { t0: t - u + 0.5, tempo: Number(b.o.tempo ?? 250) });
      fest(b, b.o.kx ? Number(b.o.kx) : dc.figs[0].wurzel.position.x - 100, 860, Number(b.o.z ?? 1)); fertig(ace);
    };
  },
  // ---- Deck F03: nur zeit: 'morgen' (ohne art) → still; halbmast; 4 Leute; mit ziel (Blick hoch)
  deck_still(b) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'morgen', halbmast: true });
    const dc = deckCrew(b, ort, { anzahl: Number(b.o.n ?? 4) });
    const ace = figur(b, erstelleAce, { x: 600, y: 390, massstab: MS, ebene: 60, name: 'ace' });
    return (u, t) => {
      ort.zeichne(t);
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'ernst');
      dc.zeichne(t, { ziel: kopfPunkt(ace) });
      fest(b, 600, 860, Number(b.o.z ?? 1)); fertig(ace);
    };
  },
  // ---- Deck: eigene Besetzung (shanks 3, deck 2, spade 0), eigene Plätze vorn (y < Boden + 10) und hinten, Kopf-Schutz an
  deck_wer(b) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'abend' });
    const dc = deckCrew(b, ort, { art: 'lachen', wer: [['shanks', 3], ['deck', 2], ['spade', 0]], plaetze: [[200, 380], [520, 450], [860, 395]], kopfSchutz: true });
    return (u, t) => { ort.zeichne(t); dc.zeichne(t, { ziel: [540, 1000] }); fest(b, 540, 860, 1); };
  },
  // ---- Menge H04 auf Marineford: Schlacht wie im Bericht; s:-1 dreht die Seiten
  menge_h04(b) {
    const ort = legeOrt(b, baueMarineford, { teil: 'platz' });
    const s = schlacht(b, { x: 540, y: 400, massstab: 0.3, anzahl: 34, breite: 620, luecke: 150, ebene: 36, seite: Number(b.o.s ?? 1) });
    return (u, t) => { ort.zeichne(t); s.zeichne(t, { t0: t - u, dauer: 4 }); fest(b, 540, 760, 1); };
  },
  // ---- Piraten allein: kampf false (froh), jubelt / marschiert; und Marine daneben
  menge_froh(b) {
    boden(b, 0xd9cdb8, 0xc9b99a);
    const p = piratenMenge(b, { x: 540, y: 400, massstab: 0.3, anzahl: 36, breite: 900, tiefe: 4, ebene: 36, richtung: 1, kampf: b.o.kampf === '1' });
    return (u, t) => { p.zeichne(t, { x: 540 + 60 * u, marsch: b.o.m === '1' ? 1 : 0, rennen: b.o.r === '1' ? 1 : 0, jubel: Number(b.o.j ?? 1), zeigen: Number(b.o.zg ?? 0) }); fest(b, 540, 700, 1.25); };
  },
  // ---- Einzelne Bewegungen an Marco, Thatch, Teach
  einzel(b) {
    boden(b);
    const marco = figur(b, erstelleMarco, { x: 200, y: BO, massstab: 0.4, ebene: 60, name: 'marco' });
    const thatch = figur(b, erstelleThatch, { x: 520, y: BO, massstab: 0.4, ebene: 61, name: 'thatch' });
    const teach = figur(b, erstelleBlackbeard, { x: 860, y: BO, massstab: 0.4 * BB_MS, ebene: 62, name: 'teach' });
    const m = b.o.m ?? 'jubel';
    return (u, t) => {
      for (const [f, s] of [[marco, 3], [thatch, 5], [teach, 8]]) ruhe(f, t, { seed: s });
      if (m === 'jubel') { jubelEins(marco, t, 1, { hand: 'R', seed: 3 }); jubelEins(thatch, t, 1, { hand: 'L', seed: 5 }); jubelEins(teach, t, 1, { hand: 'R', seed: 8 }); }
      if (m === 'lachen') { lachSchuetteln(marco, t, 1, { seed: 3, bauch: 'L' }); lachSchuetteln(thatch, t, 1, { seed: 5 }); lachSchuetteln(teach, t, 1, { seed: 8, bauch: 'R' }); }
      if (m === 'zeig') { zeigKurz(marco, 'L', [540, 300], 1); zeigKurz(thatch, 'R', [0, 1200], 1); zeigKurz(teach, 'R', [300, 200], 1); }
      if (m === 'senken') { kopfSenken(marco, 1, { seite: 1 }); kopfSenken(thatch, 1, { seite: -1 }); kopfSenken(teach, 1); gefuehl(marco, 'traurig'); gefuehl(thatch, 'ernst'); }
      fest(b, 540, 760, 1.2); for (const f of [marco, thatch, teach]) fertig(f);
    };
  },
  // ---- Neue Figuren im Film-Motor: m = gehen | sitzen | liegen | knien | rennen ; g = spade | deck
  motor(b) {
    boden(b);
    const erz = b.o.g === 'deck' ? erstelleDeckCrew : erstelleSpadeCrew, m = b.o.m ?? 'gehen';
    const figs = [0, 1, 2].map((nr) => figur(b, erz, { x: 200 + nr * 340, y: BO, massstab: 0.42, ebene: 60 + nr, name: 'f' + nr, nr }));
    const kisten = figs.map((f, i) => sitzKiste(b, { x: 200 + i * 340, boden: BO, breite: 260, hoehe: sitzHoehe(f), farbe: 0xb98a56, ebene: 55 }));
    kisten.forEach((k) => { k.gruppe.visible = m === 'sitzen'; });
    return (u, t) => {
      figs.forEach((f, i) => {
        const x = 200 + i * 340;
        if (m === 'gehen') { gehen(f, t, { x0: i === 1 ? x + 300 : x - 300, x1: i === 1 ? x - 300 : x + 300, t0: t - u, t1: t - u + 2.2, seed: 3 + i }); gefuehl(f, 'neutral'); }
        else if (m === 'rennen') { rennen(f, t, { x0: x + 500, x1: x - 500, t0: t - u, t1: t - u + 1.0, seed: 3 + i }); gefuehl(f, 'schreck'); }
        else if (m === 'sitzen') { ruhe(f, t, { seed: 3 + i, x, y: kisten[i].fussY }); sitzen(f, kisten[i].sitzY, 1, { haende: 'knie' }); gefuehl(f, 'froh'); }
        else if (m === 'knien') { ruhe(f, t, { seed: 3 + i, x }); knien(f, 1, { bein: i === 1 ? 'L' : 'R' }); gefuehl(f, 'ernst'); }
        else if (m === 'liegen') { ruhe(f, t, { seed: 3 + i, x: 160, y: 300 + i * 420 }); liegen(f, 1, { richtung: 1 }); gefuehl(f, 'traurig'); }
        else { ruhe(f, t, { seed: 3 + i, x }); gefuehl(f, m); }
      });
      if (m === 'liegen') fest(b, 540, 760, 1); else fest(b, 540, 760, 1.15);
      figs.forEach((f) => fertig(f));
    };
  },
};

export const szenen = [
  { id: 'pruef_gruppen', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'bote_d6', bau = ANSICHT[a], t0 = satz(1).start, v = Number(b.o.v ?? 0);
      if (!bau) throw new Error('Ansicht fehlt: ' + a + ' (es gibt: ' + Object.keys(ANSICHT).join(', ') + ')');
      const zeichne = bau(b);
      return { zeichne(t) { zeichne(t - t0 + v, t + v); } };
    } },
];
