// sz_A02.js – Szene A02 (Sätze 6–9): Klippe am Berg Corvo, Abend. Ace (Kind) steht allein am Rand. BAUPLAN Abschnitt 5, Zeile A02.
// „Denn dieser Sohn bist du. Dein Vater ist Gol D. Roger, der Piratenkönig. Er stirbt, bevor du geboren wirst. Die Marine sucht sein Kind auf jeder Insel.“
// Alle vier Sätze spricht der Erzähler: Aces Mund bleibt zu.
// Ort und Faden kommen aus klippeAce (hilf_ace_faeden.js, corvo_berg 'klippe'): Ace von hinten als Schattenriss, Fäuste.
// Roger ist der Wolkenschatten aus /flach2d/schatten_plus.js. Die Marine-Schiffe (Schiff S4, fern) bringt corvo_berg mit (zusatz: true, marine).
//
// Einstellungen (jede ein harter Schnitt an einem Wort, echte Zeiten aus daten/zeiten.json):
//   1 faden     S6 Anfang         von hinten am Rand (Faden Klippe). Bei „Sohn“ ballt er die Fäuste.
//   2 faeuste   S6 „bist“         Punch-in auf eine Faust vor dem glitzernden Meer, sie zittert
//   3 aufblick  S7 „Dein“         Kopf und Schultern von hinten, er hebt den Kopf. Am Himmel ziehen sich Wolken zusammen. (neu: die echte Stimme ist langsamer)
//   4 himmel    S7 „Roger“        Totale: die Wolke formt Rogers Schatten (höchstens 1,5 s)
//   5 roger     S7 „Piratenkönig“ Punch-in auf den Wolkenschatten (neu: die Totale darf nur 1,5 s stehen)
//   6 zerfall   S8 „stirbt“       der Schatten zerfällt, unten Ace von hinten, sein Kopf sinkt
//   7 gesicht   S8 „geboren“      Punch-in: Ace von vorn, gross, finster, sein Blick sinkt
//   8 schiffe   S9 „Marine“       Marine-Schiffe am Horizont, Suchlichter schwenken
//   9 ende      S9 „Kind“         von hinten am Rand (Faden), hinten die Schiffe (neu: sonst stünde das Schiffsbild 2,7 s)
// Untertitel: in 1, 2 und 9 oben (der Himmel ist leer, die Fäuste bleiben frei), in 3 bis 8 unten (oben steht Roger, am Horizont stehen die Schiffe).
// Im Gesichtsbild 7 liegt der Kopf zwischen den Schriftbändern 'oben' und 'unten': so schiebt der Kopf-Schutz die Kamera nie, wenn mitten im Bild die Wortgruppe wechselt.
// Lücke im Ort: Die Brandung (Ebene 20, Parallaxe 0,7) endet unten bei y 380. Bei naher Kamera scheint zwischen ihr und dem Plateau der Himmel durch.
// Darum liegt im Gesichtsbild ein eigenes Füllband in der Farbe der Brandung darunter (FUELL), und 'schiffe' liegt so hoch, dass die Unterkante unter dem Bildrand bleibt.
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { setzeSchatten } from '/flach2d/schatten_plus.js';
import { baue as baueCorvo } from '../orte/corvo_berg.js';
import { satz, wort, weich, mische } from '../motor/zeit.js';
import { ruhe, armZu, beinZu, gefuehl, fertig, kopfPunkt, masse } from '../motor/bewegung_plus.js';
import { flaeche } from '../motor/effekte2d.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { einstellungen, kam, zeig, zeigeOrt, ohneBlessuren } from './hilf_ace.js';
import { klippeAce } from './hilf_ace_faeden.js';

const STAUB = 0xe6d2a8;                                                     // Staubfarbe wie die Staubwolke am Ende von A01
const FUELL = 0xb4727f;                                                     // Farbe der Brandung im fertigen Bild (gemessen), für das Füllband
const seiteVon = (fig, X) => (fig.punkte()['oberarm_' + X].p[0] >= fig.punkte().becken.p[0] ? 1 : -1);   // +1 = Arm X ist im Bild rechts

/** Steht breitbeinig, Fäuste neben den Hüften, Ellbogen leicht nach außen (gleiche Haltung wie der Schattenriss in klippeAce). k = 0…1. */
function faustHaltung(f, t, k, seed) {
  const M = masse(f), zit = k * 2.2 * Math.sin(t * 17 + seed) * M.f;
  for (const X of ['L', 'R']) {
    const s = seiteVon(f, X), h = f.punkte()['oberarm_' + X].p;
    beinZu(f, X, [M.stand[X][0] + s * 22 * M.f, M.knoechel]);
    armZu(f, X, [h[0] + s * (mische(40, 92, k) * M.f + zit), h[1] - (M.OA + M.UA) * mische(0.97, 0.9, k)], s * mische(0.05, 0.22, k), 1);
    if (k > 0.5) f.zustand.hand[X] = 'faust';
  }
}

export const szene = {
  id: 'A02', von: 6, bis: 9, ut: 'auto', stark: ['Sohn', 'Roger', 'Piratenkönig', 'stirbt', 'Marine'],
  ein: { art: 'wirbel', farbe: STAUB },
  baue(b) {
    // ---------------------------------------------------------------- 1. Ort, Faden, Figuren
    const kl = klippeAce(b, { besetzung: 'ace', kamera: false }), ort = kl.ort, sil = kl.fig.ace;
    const [AX, AY] = kl.plaetze.ace;
    // Füllband unter der Brandung (nur im Gesichtsbild): gleiche Parallaxe wie die Brandung, deckt ihre Unterkante samt Kontur zu
    const fuell = gruppe(b, 21, { parallaxe: 0.7 });
    fuell.add(flaeche(b.stil, [[-6000, 396], [8000, 396], [8000, -2000], [-6000, -2000]], FUELL));
    // Ace von vorn am selben Platz (nur für das Gesicht)
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: AX, y: AY, massstab: 0.55, ebene: 62, name: 'ace_vorn', schatten: false }));
    // Roger als Wolkenschatten: Ebene 5 (hinter den Möwen des Orts), Parallaxe wie die Wolken des Orts
    const P_WOLKE = 0.14, roger = setzeSchatten(b, { wer: 'roger', zeit: 'abend', ebene: 5, parallaxe: P_WOLKE, massstab: 0.62 });
    // Marine-Schiffe am Horizont: einmal groß für das Schiffsbild, einmal klein hinter Ace (Faden)
    const flotteNah = legeOrt(b, baueCorvo, { teil: 'klippe', zusatz: true, marine: { schiffe: [{ x: 405, massstab: 0.105, richtung: 1 }, { x: 740, massstab: 0.07, richtung: -1 }, { x: 1015, massstab: 0.09, richtung: -1 }] } });
    const flotteFern = legeOrt(b, baueCorvo, { teil: 'klippe', zusatz: true, marine: { schiffe: [{ x: 170, massstab: 0.054, richtung: 1 }, { x: 725, massstab: 0.036, richtung: -1 }, { x: 905, massstab: 0.046, richtung: -1 }] } });   // das mittlere Schiff steht rechts neben Aces Kopf

    // ---------------------------------------------------------------- 2. Zeiten (nur satz und wort)
    const t6 = satz(6).start, tSohn = wort(6, 'Sohn'), tBist = wort(6, 'bist');
    const tDein = wort(7, 'Dein'), tRoger = wort(7, 'Roger'), tKoenig = wort(7, 'Piratenkönig');
    const tStirbt = wort(8, 'stirbt'), tBevor = wort(8, 'bevor'), tGeboren = wort(8, 'geboren');
    const tMarine = wort(9, 'Marine'), tKind = wort(9, 'Kind'), tEnde = satz(10).start;

    // ---------------------------------------------------------------- 3. Einstellungen (feste Kameras: Ace steht, niemand läuft)
    kl.zeichne(tBist, { faust: 1 });                                         // einmal stellen: Faust- und Kopfpunkt für die festen Kameras
    const fL = kl.faustPunkt('L'), fR = kl.faustPunkt('R'), pF = fL[0] > fR[0] ? fL : fR, kS = kopfPunkt(sil);   // pF = die Faust rechts im Bild (vor dem Sonnenglitzern)
    ruhe(ace, tGeboren, { seed: 6, x: AX, y: AY }); const kV = kopfPunkt(ace);
    const E = einstellungen('A02', [
      [t6,       'faden',    { x: kl.kam.x, y: kl.kam.y, zoom: kl.kam.zoom, ruhig: true }],
      [tBist,    'faeuste',  { punch: [pF[0], pF[1] - 8], zoom: 5 }],                              // Detail der Faust: die Kamera setzt zeichne() selbst (siehe unten)
      [tDein,    'aufblick', { punch: [kS[0] + 30, kS[1] + 450], zoom: 1.6 }],
      [tRoger,   'himmel',   { x: 500, y: 960, zoom: 1, weit: true }],
      [tKoenig,  'roger',    { x: 540, y: 1560, zoom: 1.25 }],
      [tStirbt,  'zerfall',  { punch: [kS[0] + 150, kS[1] + 530], zoom: 1.3 }],
      [tGeboren, 'gesicht',  { punch: [kV[0] + 20, kV[1] - 6], zoom: 1.85 }],
      [tMarine,  'schiffe',  { x: 1150, y: 1185, zoom: 1.5 }],
      [tKind,    'ende',     { x: kl.kam.x, y: kl.kam.y, zoom: kl.kam.zoom, ruhig: true }],
    ], tEnde);
    // Wo Rogers Schatten im Bild steht (Bildpunkt, y von unten) und wie groß er ist, je Einstellung
    const WOLKE = { aufblick: [560, 1390, 0.62], himmel: [560, 1455, 0.62], roger: [540, 1210, 0.92], zerfall: [600, 1340, 0.74] };

    return {
      zeichne(t) {
        const e = E.bei(t).name, vorn = e === 'gesicht';
        // wer ist zu sehen (hart, je Einstellung)
        zeig(sil, !vorn && e !== 'schiffe' && e !== 'roger'); zeig(ace, vorn);
        zeigeOrt(flotteNah, e === 'schiffe'); zeigeOrt(flotteFern, e === 'ende'); fuell.visible = vorn;

        // ---------------------------------------------------------------- Ort + Schattenriss (Faden)
        const kFaust = mische(0.12, 1, weich(t, tSohn, tSohn + 0.35));       // „Sohn“: die Fäuste ballen sich
        kl.zeichne(t, { faust: kFaust });
        const kAuf = weich(t, tDein + 0.1, tDein + 0.6) * (1 - weich(t, tBevor - 0.1, tBevor + 0.3));   // Kopf hebt sich zum Himmel
        const kSink = e === 'zerfall' ? weich(t, tBevor, tGeboren) : 0;      // Kopf sinkt, wenn der Schatten zerfällt
        if (sil.wurzel.visible && (kAuf > 0 || kSink > 0)) {
          const K = sil.knochen, f = masse(sil).f;
          K.kopf.position.y += (9 * kAuf - 13 * kSink) * f; K.hals.position.y += (4 * kAuf - 6 * kSink) * f;
          fertig(sil);
        }

        // ---------------------------------------------------------------- Ace von vorn (nur im Gesichtsbild zu sehen)
        ruhe(ace, t, { seed: 6, x: AX, y: AY, staerke: 0.7 });
        faustHaltung(ace, t, 1, 21);
        gefuehl(ace, 'finster'); ace.zustand.mund = 'finsterM'; ace.zustand.traenen = 0;   // Mund bleibt zu
        const kBlick = weich(t, tGeboren + 0.35, tGeboren + 0.85);           // Blick vom Himmel herunter aufs Meer
        ace.zustand.blick = [mische(0.05, -0.1, kBlick), mische(0.5, -0.45, kBlick)];
        ace.zustand.braue = { hoch: mische(-0.2, -0.55, kBlick), zorn: mische(0.7, 1.1, kBlick) };
        ace.knochen.kopf.rotation.z += mische(0.03, -0.05, kBlick);
        ace.knochen.kopf.position.y -= 6 * masse(ace).f * kBlick;
        ace.zustand.wind = 0.45 + 0.3 * Math.sin(t * 1.6 + 6) + 0.15 * Math.sin(t * 3.7 + 12);

        // ---------------------------------------------------------------- Marine-Schiffe
        if (e === 'schiffe') flotteNah.zeichne(t); else if (e === 'ende') flotteFern.zeichne(t);

        // ---------------------------------------------------------------- Kamera, Untertitel
        kam(b, t, E, e === 'roger' ? {} : { ort });
        // Detail der Faust: fester Ausschnitt: Kopf und geballte Fäuste sind zusammen im Bild (nie ohne Kopf)
        if (e === 'faeuste') { const zF = Math.min(5, 1920 / (3.1 * Math.abs(kS[1] - pF[1]))); b.schaue((kS[0] + pF[0]) / 2 + 1.2 * Math.sin(t * 0.63 + 1), (kS[1] + pF[1]) / 2 - 10 + Math.sin(t * 0.81 + 2), zF * (1 + 0.05 * weich(t, tBist, tDein)), 0); }
        autoUt(b, [sil, ace], { reihe: e === 'faden' || e === 'faeuste' || e === 'ende' ? ['oben', 'unten', 'mitte'] : ['unten', 'mitte', 'oben'] });

        // ---------------------------------------------------------------- Rogers Wolkenschatten (nach der Kamera: er steht fest im Bild)
        const w = WOLKE[e];
        roger.halter.visible = !!w;
        if (w) {
          const waechst = e === 'roger' ? E.bei(t).u : 0;                     // kein Standbild: der Schatten wächst und schwebt langsam höher
          const p = b.zuWelt(w[0] + 14 * Math.sin(waechst * 2.6), w[1] - 34 * waechst, P_WOLKE);
          roger.wurzel.position.set(p[0], p[1], 0); roger.wurzel.scale.setScalar(w[2] * (1 + 0.13 * waechst));
          roger.zustand.t = t;
          roger.zustand.form = mische(0.3 * weich(t, tDein, tRoger - 0.1), 1, weich(t, tRoger - 0.1, tKoenig - 0.12));   // erst lose Wolken, bei „Roger“ wird die Wolke zur Gestalt
          roger.zustand.zerfall = weich(t, tStirbt, tGeboren - 0.05);        // „stirbt“: Schultern zuerst, Kopf zuletzt
          roger.aktualisiere();
        }
        fertig(ace);
      },
    };
  },
};
