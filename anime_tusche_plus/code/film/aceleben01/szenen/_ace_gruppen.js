// _ace_gruppen.js – Probebilder für das Paket „gruppen“ (hilf_ace_gruppen.js, figur_spadecrew_plus.js, figur_deckcrew_plus.js).
// Aufruf (aus code/):
//   node render/render.mjs film/aceleben01 --bild 30 --param "o=test:ace_gruppen;ohneut:1;a:<ansicht>" --aus ausgabe/aceleben01/gruppen/<name>.png
// Ansichten (a:)
//   blatt         die sechs neuen Figuren im Stand (oben Spade-Crew 0–2, unten Deck-Crew 0–2)
//   blatt_posen   Posen und Gesichter (jubel, lachen_krug, zeigen · still, jubel_l, schreck)
//   bote          Marine-Bote: Bild 30 Gruß · Bild 60 reicht den Brief · Bild 125 Schreck (Vorrat) · bote_links = gespiegelt (richtung: -1)
//   spade         Spade-Crew jubelt (eigene Figuren, Weg B) · spade_a = Weg A (Shanks’ Leute nr 3–5) · flucht = die Crew rennt weg (D04)
//   angreifer     Bild 30 holt aus · Bild 39 kurz vor dem Treffer · Bild 42 nach dem Treffer · Bild 60 Schreck
//   deck_lachen · deck_feuer · deck_kreis (Bild 30 steht, Bild 60 jubelt) · deck_tragen · deck_still   Deck-Crew auf Whitebeards Deck
//   menge         Piraten gegen Marine (H04): Bild 30 rücken an · Bild 60 treffen sich · Bild 100 vordere Reihe der Marine liegt
// Die Szene läuft ab satz(1).start; alle Zeiten unten zählen ab da. Bild 30 und Bild 60 liegen 1 Sekunde auseinander.
import * as THREE from 'three';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleSpadeCrew } from '/flach2d/figur_spadecrew_plus.js';
import { erstelleDeckCrew } from '/flach2d/figur_deckcrew_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { flaeche } from '../motor/effekte2d.js';
import { satz } from '../motor/zeit.js';
import { ruhe, sitzen, gefuehl, schauZu, mitGewicht, fertig, kopfPunkt, punktWelt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, gruppe } from './hilf_plus.js';
import { marineBote, spadeCrew, angreifer, deckCrew, schlacht } from './hilf_ace_gruppen.js';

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
const pose = (fig, name) => mitGewicht(fig, 1, () => fig.pose(name));

const ANSICHT = {
  blatt(b) {
    boden(b, 0xe9e2d0, 0xd8cfb8, 1340); boden(b, 0xe9e2d0, 0xd8cfb8, 330);
    const figs = [];
    for (let i = 0; i < 3; i++) figs.push(figur(b, erstelleSpadeCrew, { x: 200 + i * 340, y: 1300, massstab: 0.5, ebene: 60 + i, name: 'sp' + i, nr: i }));
    for (let i = 0; i < 3; i++) figs.push(figur(b, erstelleDeckCrew, { x: 200 + i * 340, y: 290, massstab: 0.5, ebene: 64 + i, name: 'dk' + i, nr: i }));
    return (t) => { figs.forEach((f, i) => { ruhe(f, t, { seed: 3 + i }); gefuehl(f, ['neutral', 'froh', 'froh', 'ernst', 'froh', 'neutral'][i]); }); fest(b, 540, 960, 1); figs.forEach((f) => fertig(f)); };
  },
  blatt_posen(b) {
    boden(b, 0xe9e2d0, 0xd8cfb8, 1340); boden(b, 0xe9e2d0, 0xd8cfb8, 330);
    const figs = [];
    for (let i = 0; i < 3; i++) figs.push(figur(b, erstelleSpadeCrew, { x: 220 + i * 330, y: 1300, massstab: 0.46, ebene: 60 + i, name: 'sp' + i, nr: i }));
    for (let i = 0; i < 3; i++) figs.push(figur(b, erstelleDeckCrew, { x: 200 + i * 340, y: 290, massstab: 0.46, ebene: 64 + i, name: 'dk' + i, nr: i }));
    const P = ['jubel', 'lachen_krug', 'zeigen', 'still', 'jubel_l', 'stehen'], G = ['lachen', 'lachen', 'wut', 'traurig', 'lachen', 'schreck'];
    return (t) => { figs.forEach((f, i) => { ruhe(f, t, { seed: 3 + i }); pose(f, P[i]); gefuehl(f, G[i]); if (G[i] === 'schreck') f.zustand.mundAuf = 0.6; }); fest(b, 540, 960, 1); figs.forEach((f) => fertig(f)); };
  },
  bote(b, t0) {
    boden(b);
    const ace = figur(b, erstelleAce, { x: 760, y: BO, massstab: MS, ebene: 62, name: 'ace' });
    const bote = marineBote(b, { x: 330, y: BO, massstab: MS, ebene: 58 });
    return (t) => {
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'ernst'); schauZu(ace, kopfPunkt(bote.fig));
      const hand = punktWelt(ace, 'hand_R', [0, 0]);
      bote.zeichne(t, { salut: t0 + 0.7, reichen: t0 + 1.5, ziel: [hand[0] - 150, hand[1] + 150], nimmt: t0 + 3.0, schreck: t0 + 3.5, von: [700, 800], schau: kopfPunkt(ace) });
      fest(b, 540, 800, 1.3); fertig(ace);
    };
  },
  bote_links(b, t0) {                                                                              // gespiegelt: der Empfänger steht links
    boden(b);
    const ace = figur(b, erstelleAce, { x: 320, y: BO, massstab: MS, ebene: 62, name: 'ace' });
    const bote = marineBote(b, { x: 750, y: BO, massstab: MS, ebene: 58, richtung: -1 });
    return (t) => {
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'ernst'); schauZu(ace, kopfPunkt(bote.fig));
      bote.zeichne(t, { salut: t0 + 0.7, reichen: t0 + 1.5, schau: kopfPunkt(ace) });
      fest(b, 540, 800, 1.3); fertig(ace);
    };
  },
  spade(b) { return crewProbe(b, 'B', 'jubel'); },
  spade_a(b) { return crewProbe(b, 'A', 'jubel'); },
  flucht(b, t0) { return crewProbe(b, 'B', 'flucht', t0); },
  angreifer(b, t0) {
    boden(b);
    const ace = figur(b, erstelleAce, { x: 720, y: BO, massstab: MS, ebene: 62, name: 'ace' });
    const an = angreifer(b, { x: 300, y: BO, massstab: MS, ebene: 64 });                             // vor Ace: die Klinge liegt sichtbar über seiner Schulter
    return (t) => {
      ruhe(ace, t, { seed: 7 }); gefuehl(ace, 'froh'); schauZu(ace, kopfPunkt(an.fig));
      an.zeichne(t, { hieb: t0 + 1.3, ziel: punktWelt(ace, 'oberarm_R', [0, 0]) });
      fest(b, 540, 800, 1.15); fertig(ace);
    };
  },
  deck_lachen: (b, t0) => deckProbe(b, t0, { opt: { teil: 'deck' }, crew: { anzahl: 4, art: 'lachen' }, ace: [540, 400], cam: [540, 880, 0.88] }),
  deck_feuer: (b, t0) => deckProbe(b, t0, { opt: { teil: 'deck', zeit: 'nacht', feuer: true }, crew: { anzahl: 6, art: 'feuer' }, ace: [1200, 385], sitzt: 590, cam: [1380, 860, 0.8] }),
  deck_feuer_abend: (b, t0) => deckProbe(b, t0, { opt: { teil: 'deck', zeit: 'abend', feuer: true }, crew: { anzahl: 4, zeit: 'abend' }, ace: [1200, 385], sitzt: 590, cam: [1420, 860, 0.9] }),
  deck_kreis: (b, t0) => deckProbe(b, t0, { opt: { teil: 'deck' }, crew: { anzahl: 6, art: 'kreis' }, ace: [540, 400], cam: [540, 880, 0.82], z: { jubelAb: t0 + 1.4 } }),
  deck_tragen: (b, t0) => deckProbe(b, t0, { opt: { teil: 'deck' }, crew: { anzahl: 3, art: 'tragen' }, ace: [760, 340], cam: [300, 860, 0.85], z: { t0: t0 - 2 } }),
  deck_still: (b, t0) => deckProbe(b, t0, { opt: { teil: 'deck', zeit: 'morgen', halbmast: true }, crew: { anzahl: 5, art: 'still' }, ace: [560, 400], cam: [560, 880, 0.9] }),
  menge(b, t0) {
    boden(b, 0xd9cdb8, 0xc9b99a);
    const s = schlacht(b, { x: 540, y: BO, massstab: 0.3, anzahl: 34, breite: 620, luecke: 150 });
    return (t) => { s.zeichne(t, { t0, dauer: 4 }); fest(b, 540, 760, 1); };
  },
};
function crewProbe(b, weg, art, t0 = 0) {
  boden(b);
  const crew = spadeCrew(b, { x: 540, y: BO, massstab: 0.5, abstand: 300, ebene: 58, weg });
  return (t) => {
    crew.zeichne(t, art === 'flucht' ? { art, t0: t0 + 0.4, nach: -3600, schau: [1500, 900] } : { art });
    if (art === 'flucht') fest(b, crew.figs[0].wurzel.position.x, 830, 0.9); else fest(b, 540, 830, 1.05);   // Flucht: die Kamera fährt mit
  };
}
function deckProbe(b, t0, { opt, crew, ace: ap, sitzt = null, cam, z = {} }) {
  const ort = legeOrt(b, baueWbDeck, opt);
  const ace = figur(b, erstelleAce, { x: ap[0], y: ap[1], massstab: MS, ebene: 60, name: 'ace' });
  const dc = deckCrew(b, ort, crew);
  console.log('Probe: Deck-Crew ' + dc.art + ', Ebenen ' + dc.leute.map((l) => l.ebene.toFixed(2)).join(' '));
  return (t) => {
    ort.zeichne(t - t0);
    ruhe(ace, t, { seed: 7, x: ap[0], y: ap[1] }); if (sitzt) sitzen(ace, sitzt, 1); gefuehl(ace, crew.art === 'still' ? 'ernst' : 'froh');
    dc.zeichne(t, { ziel: kopfPunkt(ace), ...z });
    fest(b, cam[0], cam[1], cam[2]); fertig(ace);
  };
}

export const szenen = [
  { id: 'ace_gruppen', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'blatt', bau = ANSICHT[a], t0 = satz(1).start;
      if (!bau) throw new Error('Ansicht fehlt: ' + a + ' (es gibt: ' + Object.keys(ANSICHT).join(', ') + ')');
      const zeichne = bau(b, t0);
      return { zeichne(t) { zeichne(t); } };
    } },
];
