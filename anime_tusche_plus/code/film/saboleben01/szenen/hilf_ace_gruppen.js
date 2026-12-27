// hilf_ace_gruppen.js – fertige GRUPPEN für den Film „Aces Leben der Reihe nach“ (aceleben01), Paket „gruppen“ (25.12.2026).
// Probe: szenen/_ace_gruppen.js  (o=test:ace_gruppen;ohneut:1;a:<ansicht>). Diese Datei nur lesen und nutzen.
// Nichts hier nutzt Zufall oder die Uhr: alles hängt nur an t und an festen Seeds.
//
// REGEL FÜR ALLE GRUPPEN
//   const g = <gruppe>(b, …);            einmal in baue(b)
//   g.zeichne(t, { … });                 je Bild, VOR kamera(). Stellt die Figuren (Grundhaltung → Haltung → Zusätze) und zeichnet sie (fertig).
//   g.zeichne(t, { …, fertig: false });  nur stellen; später selbst g.fertig() rufen (wenn die Szene noch etwas an den Figuren ändert).
//   g.figs                               die Figuren (für kamera({ auf: g.figs }), schauZu, zeig(g.figs, an) …)
//   Hintergrund-Gruppen (spadeCrew, deckCrew) melden ihre Köpfe NICHT beim Kopf-Schutz der Kamera an (kopfSchutz: true schaltet das ein).
//
// MARINE-BOTE (D02)        marineBote(b, { x, y, massstab, ebene, nr, richtung, brief })
//   → { fig, brief, figs, zeichne(t, { salut, reichen, nimmt, ziel, schau, schreck, von }) }
//   Ablauf: Gruß (salut = Zeit, zu der die Hand an der Mütze ist) → Arm sinkt → die ANDERE Hand reicht den Brief nach vorn (reichen = Start),
//   auf ihrer Körperseite. nimmt = Zeit, zu der der Brief aus der Hand ist (Ace hat ihn). schreck = Zeit (Vorrat: Brief brennt): halber Schritt
//   zurück, beide Hände leicht hoch neben den Schultern, eine früher und höher. Ohne Gewehr (der Säbel an der Hüfte bleibt, er gehört zur Uniform).
//   richtung 1 = der Empfänger steht rechts im Bild (Standard), −1 = links (dann trägt die rechte Hand den Brief und die linke grüßt; nichts wird gespiegelt). brief = eigenes Ding (Gruppe mit Griff im
//   Ursprung, z. B. ding(b, erstelleBrief, …).halter aus hilf_faeden.js); ohne Angabe ein schlichter Brief mit rotem Siegel.
// SPADE-CREW (D01, D04)    spadeCrew(b, { x, y, massstab, abstand, ebene, weg, anzahl, plaetze })
//   → { figs, zeichne(t, { art, ab, ziel, t0, t1, nach, schau }) }
//   weg 'B' (Standard): eigene Figuren aus figur_spadecrew_plus.js (Vize mit Maske, Breiter mit Kopftuch, Frau mit Zopf).
//   weg 'A': Shanks’ Leute nr 3–5 (wie in Bauplan v2 vorgeschlagen). art 'jubel' (D01; ab = Zeit, ab der gejubelt wird, sonst sofort),
//   'ruhe', 'flucht' (D04: rennt von t0 bis t1 um `nach` Pixel weg (ohne t1: Renn-Tempo 2400 × Maßstab), Gesicht Schreck, einer schaut kurz zurück zu `schau`).
// ANGREIFER (D01, Satz 47) angreifer(b, { x, y, massstab, ebene, nr })
//   → { fig, figs, zeichne(t, { hieb, ziel }) }      hieb = Zeit des Treffers, ziel = Weltpunkt (Aces Flammen-Schulter).
//   Ablauf: droht mit erhobenem Säbel → holt auf seiner Seite aus → Hieb schräg nach unten durch das Ziel → Schreck (die Klinge ging durch).
//   Der Säbel sitzt in der Hand auf der Seite des Ziels (kein Arm kreuzt den Körper). Keine Wunde, kein Blut.
// DECK-CREW (E01–F03)      deckCrew(b, ort, { anzahl, art, zeit, x, y, massstab, plaetze, wer, ebene })
//   → { figs, leute, zeichne(t, { ziel, jubelAb, t0, tempo }) }
//   art: 'lachen' (E01: lacht, einer zeigt auf `ziel`) · 'feuer' (E02, E04: einer sitzt auf eigener Kiste, die anderen stehen in zweiter Reihe, Krüge) · 'kreis' (E03: steht um `ziel`,
//        schaut hin; ab jubelAb jubelt jeder mit einer Faust, versetzt) · 'tragen' (F01: trägt Fässer auf der Schulter von fass_weg_a nach fass_weg_b,
//        Start t0) · 'still' (F03: steht still, Kopf gesenkt). Ohne art entscheidet zeit: 'tag' → lachen, 'abend'/'nacht' → feuer, 'morgen' → still.
//   Besetzung (wer): Standard [deck 0, deck 1, deck 2, spade 1, spade 2, spade 0], höchstens 6. Marco, Thatch und Teach stellt die Szene selbst dazu.
//   Ebenen: Wer weiter hinten steht als die Dinge des Decks (y ≥ Boden + 10), liegt auf Ebene 31 (hinter Kisten, Feuer, Fass und Sitz, vor den Planken).
//   Wer vorn steht, liegt auf Ebene 46–48 (vor den Dingen, hinter den Hauptfiguren ab 50).
// PIRATEN-MENGE (H04)      piratenMenge(b, { x, y, massstab, anzahl, breite, tiefe, ebene, seed, richtung }) · marineMenge(b, { … }) (gleiche Angaben)
//   → { m, wurzel, zeichne(t, { x, marsch, rennen, jubel, zeigen, umfall, umfallAnteil, umfallRichtung }) }
//   Piraten: kampf: true (Standard) = böse Gesichter und Säbel; jubel > 0,3 hebt die Säbel hoch (Kampfschrei). kampf: false = frohe Menge ohne Säbel.
//   schlacht(b, { x, y, massstab, anzahl, breite, luecke, ebene }) → { piraten, marine, zeichne(t, { t0, dauer }) }: beide Mengen rücken aufeinander zu,
//   Säbel und Gewehre raus, ab der Mitte fällt die vordere Reihe der Marine um (keine Wunden, kein Blut, kein Schaum bei den Piraten).
// EINZELNE BEWEGUNGEN (auch für Marco, Thatch, Teach und jede andere Plus-Figur, nach der Grundhaltung rufen)
//   jubelEins(fig, t, k, { hand, seed })   EINE Faust hoch über dem Kopf, die andere angewinkelt neben der Brust, hüpft, lacht. Nie beide Arme gleich.
//   lachSchuetteln(fig, t, k, { seed, bauch })   lacht: Schultern zucken, Kopf im Nacken, Mund auf; bauch: 'L' | 'R' = diese Hand hält den Bauch.
//   zeigKurz(fig, X, zielWelt, k)          zeigt mit angewinkeltem Arm (Hand vor der eigenen Schulter), greift nicht in den Nachbarn.
//   kopfSenken(fig, k, { seite })          Kopf gesenkt, Blick unten, Lider halb (Trauer, F03).
import * as THREE from 'three';
import { erstelleMarine, mengeMarine } from '/flach2d/figur_marine_plus.js';
import { erstelleBandit } from '/flach2d/figur_bandit_plus.js';
import { erstelleShanksCrew } from '/flach2d/figur_shankscrew_plus.js';
import { erstelleSpadeCrew } from '/flach2d/figur_spadecrew_plus.js';
import { erstelleDeckCrew } from '/flach2d/figur_deckcrew_plus.js';
import { erstelleMenge } from '/flach2d/hilf_menge_plus.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { klemme, mische, weich, ease, easeEin, easeAus, anteil, huegel, zufall } from '../motor/zeit.js';
import { masse, ruhe, gehen, rennen, sitzen, sitzHoehe, armZu, beinZu, haltFuesse, mitGewicht, gefuehl, schauZu, halten, fertig, zuFigur, punktWelt } from '../motor/bewegung_plus.js';
import { figur, sitzKiste } from './hilf_plus.js';

const sg = (X) => (X === 'L' ? 1 : -1), andere = (X) => (X === 'L' ? 'R' : 'L');
/** Figur auf die Bühne; ohne schutz zählt ihr Kopf nicht für den Kopf-Schutz der Kamera (Hintergrund-Leute). */
function stell(b, erstelle, opt, schutz) {
  const f = figur(b, erstelle, opt);
  if (!schutz && b.__plus) b.__plus = b.__plus.filter((q) => q !== f);
  return f;
}
const fertigAlle = (figs) => { for (const f of figs) fertig(f); };

// =====================================================================================================================
//  EINZELNE BEWEGUNGEN
// =====================================================================================================================
/** Jubel mit EINER Faust (hand) hoch über dem Kopf; die andere Faust angewinkelt neben der Brust, pumpt versetzt. Hüpft, lacht. k = 0…1. */
export function jubelEins(fig, t, k = 1, { hand = 'R', seed = 1 } = {}) {
  if (k <= 0) return fig;
  const M = masse(fig), K = fig.knochen, Z = fig.zustand, w = fig.wurzel, X = hand, Y = andere(X), s = sg(X), ph = t * 6.8 + seed * 2.1, hupf = Math.abs(Math.sin(ph)) ** 1.3;
  mitGewicht(fig, k, () => {
    haltFuesse(fig, () => { K.becken.position.y -= 14 * M.f * (1 - hupf); K.brust.rotation.z += -s * 0.04 + 0.03 * Math.sin(ph * 0.5); K.kopf.rotation.z += -s * 0.05 + 0.04 * Math.sin(ph * 0.5 + 0.6); });
    armZu(fig, X, [s * (Math.abs(M.schulter[X][0]) + 0.42 * M.OA + 16 * M.f * Math.sin(ph)), M.schulter[X][1] + (M.OA + M.UA) * 0.8 + 20 * M.f * hupf], s * 2.95, 1, { knick: -s });
    Z.hand[X] = 'faust'; Z.arm[X] = 'vor';
    armZu(fig, Y, [-s * (Math.abs(M.schulter[Y][0]) + 0.42 * M.UA), M.schulter[Y][1] - 0.62 * M.OA + 16 * M.f * Math.sin(ph + 1.4)], -s * 2.5, 1, { knick: s });
    Z.hand[Y] = 'faust';
    gefuehl(fig, 'lachen'); Z.mundAuf = 0.45 + 0.3 * hupf;
  });
  fig.__hub = 30 * w.scale.y * M.f * hupf * klemme(k); w.position.y += fig.__hub;
  return fig;
}
/** Lachen: Schultern zucken, Kopf im Nacken, Mund auf. bauch: 'L' | 'R' = diese Hand liegt auf dem Bauch (auf ihrer Körperseite). k = 0…1. */
export function lachSchuetteln(fig, t, k = 1, { seed = 1, bauch = null } = {}) {
  if (k <= 0) return fig;
  const M = masse(fig), K = fig.knochen, Z = fig.zustand, zuck = Math.sin(t * 11 + seed * 1.9) * (0.6 + 0.4 * Math.sin(t * 2.3 + seed)), a = Math.abs(zuck);
  gefuehl(fig, 'lachen'); Z.mundAuf = Math.max(Z.mundAuf ?? 0, (0.45 + 0.25 * a) * k);
  const wieg = Math.sin(t * 1.9 + seed * 2.7), r = zufall(seed, 7) < 0.5 ? -1 : 1;                      // langsames Wiegen: lehnt sich lachend zurück und vor
  haltFuesse(fig, () => { K.becken.position.y -= (6 * a + 5 * (1 + wieg)) * M.f * k; K.becken.position.x += 9 * M.f * wieg * r * k; K.brust.rotation.z += (0.02 * zuck + 0.045 * wieg * r) * k; });
  K.kopf.rotation.z += (r * 0.06 + 0.02 * zuck + 0.05 * wieg * r) * k;
  for (const X of ['L', 'R']) K['oberarm_' + X].rotation.z += sg(X) * 0.05 * a * k;
  if (bauch) {
    const s = sg(bauch), W = fig.punkte(), hy = W['oberschenkel_' + bauch].p[1], sy = W['oberarm_' + bauch].p[1];
    armZu(fig, bauch, [W.becken.p[0] + s * 46 * M.f, hy + 0.34 * (sy - hy) + 6 * M.f * zuck], null, k, { knick: s });
    if (k > 0.5) Z.arm[bauch] = 'vor';
  }
  return fig;
}
/** Zeigt mit angewinkeltem Arm auf einen Weltpunkt: Hand vor der eigenen Schulter, Finger zum Ziel. Der Arm greift nicht in die Nachbarfigur. */
export function zeigKurz(fig, X, ziel, k = 1) {
  if (k <= 0) return fig;
  const M = masse(fig), Z = fig.zustand, s = sg(X), sch = fig.punkte()['oberarm_' + X].p, zf = zuFigur(fig, ziel), R = M.OA + M.UA;
  const d = [zf[0] - sch[0], zf[1] - sch[1]], l = Math.hypot(d[0], d[1]) || 1, hin = Math.sign(d[0]) || s;
  armZu(fig, X, [sch[0] + hin * 0.2 * R + s * 0.04 * R, sch[1] + 0.1 * R + 0.16 * R * d[1] / l], Math.atan2(d[0], -d[1]), k, { knick: 'tief' });
  if (k > 0.5) { Z.hand[X] = 'zeigen'; Z.arm[X] = 'vor'; }
  return fig;
}
/** Kopf gesenkt, Blick nach unten, Lider halb. seite ±1 = Kopf neigt leicht zu dieser Seite. k = 0…1. */
export function kopfSenken(fig, k = 1, { seite = 1 } = {}) {
  if (k <= 0) return fig;
  const K = fig.knochen, Z = fig.zustand;
  K.hals.rotation.z += seite * 0.04 * k; K.kopf.rotation.z += seite * 0.07 * k; K.brust.rotation.z += seite * 0.015 * k;
  Z.blick = [mische(Z.blick?.[0] ?? 0, seite * 0.08, k), mische(Z.blick?.[1] ?? 0, -0.75, k)];
  if (typeof Z.lid === 'number') Z.lid *= 1 - 0.3 * k;
  return fig;
}

// =====================================================================================================================
//  KLEINE DINGE (frei gezeichnet): Brief mit Siegel, Fass für die Schulter
// =====================================================================================================================
/** Schlichter Brief (Papier, Falz, rotes Siegel). Griff = Mitte der Unterkante. Maße in Figur-Pixeln, die Gruppe trägt den Maßstab. */
function briefDing(b, ebene, massstab) {
  const g = new THREE.Group(), in0 = new THREE.Object3D(), st = b.stil, W = 124, H = 168, R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  in0.add(form(st, R(-W / 2, -20, W / 2, H - 20), 0xf4f0e0, { kontur: 0.9, ordnung: 0 }));
  in0.add(flaeche(st, R(-W / 2, -20, W / 2, 6), 0xdcd4bc, { ordnung: 1 }));                                   // Schatten unten
  in0.add(flaeche(st, [[-W / 2, H - 20], [0, H * 0.42], [W / 2, H - 20], [W / 2, H - 26], [0, H * 0.42 - 8], [-W / 2, H - 26]], 0x6a6450, { ordnung: 2 }));   // Falz der Klappe
  in0.add(flaeche(st, R(-W / 2 + 10, H - 44, -W / 2 + 16, H - 28), 0xffffff, { ordnung: 2 }));                // Glanz
  in0.add(form(st, ellipse(0, H * 0.42 - 6, 21, 21, 0, 16), 0xb4262a, { kontur: 0.7, ordnung: 3 }));
  in0.add(flaeche(st, ellipse(-5, H * 0.42, 7, 6, 0, 10), 0xf08078, { ordnung: 4.5 }));
  in0.scale.setScalar(massstab); g.add(in0);
  b.ebene(g, ebene);
  return g;
}
/** Fass, schräg von der Stirnseite gesehen (liegt auf der Schulter). Mitte im Ursprung, r = Halbmesser in Welt-Pixeln. */
function fassDing(b, ebene, r) {
  const g = new THREE.Group(), st = b.stil, HOLZ = 0xb07a40, SCH = 0x7c5230, LIN = 0x4a2c12, GL = 0xd9a868, EISEN = 0x4c5260;
  const bauch = [[-0.1, -0.92], [0.5, -1.0], [1.0, -0.9], [1.08, 0], [1.0, 0.9], [0.5, 1.0], [-0.1, 0.92]].map(([x, y]) => [x * r, y * r]);
  g.add(form(st, bauch, HOLZ, { kontur: 0.9, ordnung: 0 }));
  g.add(flaeche(st, [[-0.1, -0.92], [0.5, -1.0], [1.0, -0.9], [1.06, -0.3], [-0.1, -0.3]].map(([x, y]) => [x * r, y * r]), SCH, { ordnung: 1 }));
  for (const y of [-0.55, -0.1, 0.4]) g.add(flaeche(st, [[0.1, y], [1.04, y], [1.04, y + 0.035], [0.1, y + 0.035]].map(([x, yy]) => [x * r, yy * r]), LIN, { ordnung: 2 }));
  for (const x of [0.52, 0.9]) g.add(flaeche(st, [[x, -0.99], [x + 0.13, -0.97], [x + 0.13, 0.97], [x, 0.99]].map(([xx, y]) => [xx * r, y * r]), EISEN, { ordnung: 3 }));
  g.add(flaeche(st, [[0.2, 0.66], [0.98, 0.62], [0.98, 0.72], [0.2, 0.76]].map(([x, y]) => [x * r, y * r]), GL, { ordnung: 3.5 }));
  g.add(form(st, ellipse(-0.1 * r, 0, 0.66 * r, 0.93 * r, 0, 28), EISEN, { kontur: 0.9, ordnung: 4 }));       // Reifen an der Stirnseite
  g.add(flaeche(st, ellipse(-0.1 * r, 0, 0.54 * r, 0.8 * r, 0, 28), HOLZ, { ordnung: 5 }));                   // Deckel
  g.add(flaeche(st, ellipse(-0.1 * r, 0, 0.54 * r, 0.8 * r, 0, 28).filter(([, y]) => y <= -0.12 * r), SCH, { ordnung: 5.5 }));
  for (const x of [-0.42, -0.2, 0.02, 0.22]) g.add(flaeche(st, [[x, -0.7], [x + 0.03, -0.7], [x + 0.03, 0.7], [x, 0.7]].map(([xx, y]) => [xx * r, y * r * (1 - 0.9 * Math.abs(xx + 0.1) ** 2)]), LIN, { ordnung: 6 }));
  g.add(flaeche(st, ellipse(-0.3 * r, 0.42 * r, 0.12 * r, 0.07 * r, 0.5, 10), GL, { ordnung: 6.5 }));
  b.ebene(g, ebene);
  return g;
}

// =====================================================================================================================
//  MARINE-BOTE  (D02)
// =====================================================================================================================
/** Marine ohne Gewehr: rechter Arm hängt wie der linke. Je Bild NACH der Grundhaltung. */
function ohneGewehr(fig) {
  const M = masse(fig), Z = fig.zustand, l = M.hand.L;
  Z.waffe = null; Z.hand.R = 'locker'; Z.arm.R = 'hinter';
  armZu(fig, 'R', [-l.p[0], l.p[1]], -l.a, 1, { versetzt: false });
  return fig;
}
export function marineBote(b, { x = 300, y = 400, massstab = 0.45, ebene = 58, nr = 3, richtung = 1, brief = null, name = 'bote', seed = 31 } = {}) {
  const fig = stell(b, erstelleMarine, { x, y, massstab, ebene, name, nr }, true);
  const S = richtung < 0 ? 'R' : 'L', G = andere(S), s = sg(S);                                        // S = Hand mit dem Brief (auf der Seite des Empfängers), G = Hand für den Gruß
  const ding = brief ?? briefDing(b, ebene - 0.5, massstab);
  const B = { fig, figs: [fig], brief: ding,
    zeichne(t, { salut = null, reichen = null, nimmt = null, ziel = null, schau = null, schreck = null, von = null, fertig: f = true } = {}) {
      const M = masse(fig), K = fig.knochen, Z = fig.zustand;
      ruhe(fig, t, { seed, x, y, staerke: 0.6 }); ohneGewehr(fig); gefuehl(fig, 'ernst');
      // 1. Gruß: die freie Hand flach an die Mütze, kurz halten, Arm sinkt
      const kS = salut == null ? 0 : weich(t, salut - 0.36, salut) * (1 - weich(t, salut + 0.6, salut + 1.0));
      if (kS > 0) mitGewicht(fig, kS, () => {
        fig.pose('salut'); Z.waffe = null;
        if (G === 'L') { fig.greife('L', [196, 1578], null, { knick: -1 }); Z.arm.L = 'vor'; Z.hand.L = 'offen'; fig.greife('R', [-200, 850], -0.06); Z.arm.R = 'hinter'; Z.hand.R = 'locker'; }
      });
      // 2. die andere Hand reicht den Brief nach vorn, auf ihrer Seite; Ellbogen bleibt unten
      const da = nimmt == null || t < nimmt, tWeg = nimmt == null ? 1e9 : nimmt + 0.15;
      const kR = reichen == null ? 0 : weich(t, reichen, reichen + 0.5) * (1 - weich(t, tWeg, tWeg + 0.55));
      if (kR > 0) {
        const sch = fig.punkte()['oberarm_' + S].p, zf = ziel ? zuFigur(fig, ziel) : [sch[0] + s * 0.74 * (M.OA + M.UA), sch[1] - 0.2 * (M.OA + M.UA)];
        const d = [zf[0] - sch[0], zf[1] - sch[1]], l = Math.hypot(d[0], d[1]) || 1, weit = Math.min(l, 0.9 * (M.OA + M.UA));
        armZu(fig, S, [sch[0] + d[0] / l * weit, sch[1] + d[1] / l * weit], s * 1.5, kR, { knick: 'tief' });
        if (kR > 0.4) Z.arm[S] = 'vor';
        haltFuesse(fig, () => { K.becken.position.x += s * 10 * M.f * kR; K.brust.rotation.z += -s * 0.04 * kR; });
      }
      if (schau) schauZu(fig, schau, 0.8);
      // 3. Vorrat: Schreck (der Brief brennt). Halber Schritt zurück, Hände neben die Schultern: rechts früher und höher, links später und tiefer
      const kX = schreck == null ? 0 : weich(t, schreck, schreck + 0.16);
      if (kX > 0) {
        const d = von ? Math.sign(zuFigur(fig, von)[0]) || 1 : 1, hinten = d > 0 ? 'R' : 'L', kF = weich(t, schreck + 0.02, schreck + 0.3), hub = Math.sin(Math.PI * anteil(t, schreck + 0.02, schreck + 0.3));
        K.becken.position.x -= d * 34 * M.f * kF; K.brust.rotation.z += d * 0.06 * kX; K.hals.rotation.z += d * 0.03 * kX;
        for (const X of ['L', 'R']) beinZu(fig, X, [M.stand[X][0] - (X === hinten ? d * 78 * M.f * kF : 0), M.knoechel + (X === hinten ? 26 * M.f * hub : 0)]);
        const k1 = weich(t, schreck + 0.02, schreck + 0.2), k2 = weich(t, schreck + 0.14, schreck + 0.4), a = fig.punkte();
        armZu(fig, 'R', [a.oberarm_R.p[0] - 0.6 * M.UA, a.oberarm_R.p[1] + 0.12 * M.OA], -2.6, k1, { knick: 1 });
        armZu(fig, 'L', [a.oberarm_L.p[0] + 0.52 * M.UA, a.oberarm_L.p[1] - 0.5 * M.OA], 2.1, k2, { knick: -1 });
        if (k1 > 0.4) { Z.hand.R = 'offen'; Z.arm.R = 'vor'; } if (k2 > 0.4) { Z.hand.L = 'offen'; Z.arm.L = 'vor'; }
        gefuehl(fig, 'schreck'); Z.mundAuf = Math.max(Z.mundAuf ?? 0, 0.55 * kX); if (von) schauZu(fig, von, kX);
      }
      ding.visible = da && fig.wurzel.visible;
      if (da) halten(fig, S, ding, { winkel: -fig.punkte()['hand_' + S].a + s * 0.1 * (1 - kR) });               // Brief bleibt aufrecht in der Faust
      if (f) fertig(fig);
    },
    fertig() { fertig(fig); },
  };
  return B;
}

// =====================================================================================================================
//  SPADE-CREW  (D01 jubelt, D04 flieht)
// =====================================================================================================================
export function spadeCrew(b, { x = 540, y = 400, massstab = 0.42, abstand = 235, ebene = 46, weg = 'B', anzahl = 3, plaetze = null, kopfSchutz = false, seed = 40 } = {}) {
  const liste = (weg === 'A' ? [[erstelleShanksCrew, 3, 'crew_a'], [erstelleShanksCrew, 4, 'crew_b'], [erstelleShanksCrew, 5, 'crew_c']]
    : [[erstelleSpadeCrew, 0, 'spade_vize'], [erstelleSpadeCrew, 2, 'spade_zopf'], [erstelleSpadeCrew, 1, 'spade_breit']]).slice(0, Math.max(1, Math.min(3, anzahl)));
  const reihe = liste.length === 3 ? [1, 0, 2] : [0, 1];                                            // Platz in der Reihe: der Erste steht in der Mitte
  const leute = liste.map(([erz, nr, name], i) => {
    const p = plaetze?.[i] ?? [x + (reihe.indexOf(i) - (liste.length - 1) / 2) * abstand, y + (i === 0 ? 0 : 10 + 6 * i)];
    const fig = stell(b, erz, { x: p[0], y: p[1], massstab: massstab * (1 - (p[1] - y) * 0.0009), ebene: ebene + 0.9 - 0.3 * i - (p[1] - y) * 0.002, name, nr }, kopfSchutz);
    return { fig, x: p[0], y: p[1], seed: seed + i * 7, hand: i % 2 ? 'L' : 'R' };
  });
  const figs = leute.map((l) => l.fig);
  return { figs, leute,
    zeichne(t, { art = 'jubel', ab = null, ziel = null, t0 = 0, t1 = null, nach = -900, schau = null, fertig: f = true } = {}) {
      if (t1 == null) t1 = t0 + Math.abs(nach) / (2400 * massstab);                                    // Renn-Tempo: etwa 2400 Pixel je Sekunde mal Maßstab
      leute.forEach((l, i) => {
        const fig = l.fig;
        if (art === 'flucht') {
          const rang = leute.filter((q) => (q.x - l.x) * Math.sign(nach) > 0).length, a = t0 + 0.14 * rang, e = t1 + 0.14 * rang;   // wer vorn steht, rennt zuerst los
          rennen(fig, t, { x0: l.x, x1: l.x + nach, t0: a, t1: e, seed: l.seed, y: l.y });
          gefuehl(fig, 'schreck'); fig.zustand.mundAuf = Math.max(fig.zustand.mundAuf ?? 0, 0.45);
          if (schau && rang === leute.length - 1) schauZu(fig, schau, huegel(t, a + 0.35, a + 1.25, 0.22));   // der Letzte schaut im Laufen kurz zurück
          return;
        }
        ruhe(fig, t, { seed: l.seed, x: l.x, y: l.y });
        if (ziel) schauZu(fig, ziel, 0.7);
        if (art === 'jubel') jubelEins(fig, t, ab == null ? 1 : weich(t, ab + 0.12 * i, ab + 0.12 * i + 0.3), { hand: l.hand, seed: l.seed });
        else gefuehl(fig, 'froh');
      });
      if (f) fertigAlle(figs);
    },
    fertig() { fertigAlle(figs); },
  };
}

// =====================================================================================================================
//  ANGREIFER MIT SÄBEL  (D01, Satz 47 „Klingen“)
// =====================================================================================================================
export function angreifer(b, { x = 300, y = 400, massstab = 0.45, ebene = 56, nr = 5, name = 'angreifer', seed = 53 } = {}) {
  const fig = stell(b, erstelleBandit, { x, y, massstab, ebene, name, nr }, true);
  return { fig, figs: [fig],
    zeichne(t, { hieb = null, ziel = null, fertig: f = true } = {}) {
      const M = masse(fig), K = fig.knochen, Z = fig.zustand, R = M.OA + M.UA;
      ruhe(fig, t, { seed, x, y, staerke: 0.7 });
      const zf = ziel ? zuFigur(fig, ziel) : [600 * M.f, M.schulter.L[1]], s = zf[0] >= 0 ? 1 : -1, X = s > 0 ? 'L' : 'R', Y = andere(X);
      const sch = M.schulter[X], schY = M.schulter[Y];
      const kA = hieb == null ? 0 : weich(t, hieb - 0.52, hieb - 0.2);                                  // ausholen
      // Säbelhand: bereit (Faust neben dem Kopf) → ausholen (höher, über der eigenen Schulter) → Hieb schräg nach unten zur Seite des Ziels
      const H0 = [sch[0] + s * 0.2 * R, sch[1] + 0.66 * R], H1 = [sch[0] + s * 0.06 * R, sch[1] + 0.9 * R];
      // Treffer: Die Hand bleibt eine halbe Klingenlänge vor dem Ziel (nie im Ziel), die Klinge liegt dann genau über dem Ziel
      const dz = [zf[0] - sch[0], zf[1] - sch[1]], lz = Math.hypot(dz[0], dz[1]) || 1, d = klemme(lz - 400, 0.3 * R, 0.85 * R), wz = Math.atan2(dz[1], dz[0]) + s * 0.3;
      const HT = [sch[0] + Math.cos(wz) * d, sch[1] + Math.sin(wz) * d], H2 = [HT[0] + s * 0.05 * R, HT[1] - 0.42 * R];
      const A0 = s * 0.25, A1 = s * 0.95, aT = Math.atan2(-(zf[0] - HT[0]), zf[1] - HT[1]), A2 = aT - s * 0.6, uT = 0.6;
      let u = 0, wk = mische(A0, A1, kA);
      if (hieb != null) {
        u = t < hieb ? uT * easeEin(anteil(t, hieb - 0.15, hieb)) : uT + (1 - uT) * easeAus(anteil(t, hieb, hieb + 0.14));
        if (u > 0) wk = u < uT ? mische(A1, aT, u / uT) : mische(aT, A2, (u - uT) / (1 - uT));
      }
      const kX = hieb == null ? 0 : weich(t, hieb + 0.3, hieb + 0.5);                                    // Schreck danach
      haltFuesse(fig, () => { K.becken.position.x += s * (-20 * kA * (1 - u) + 36 * u - 30 * kX) * M.f; K.becken.rotation.z += s * (0.03 * kA * (1 - u) - 0.05 * u * (1 - kX)); K.brust.rotation.z += s * (0.1 * kA * (1 - u) - 0.14 * u + 0.12 * kX); });
      armZu(fig, X, H0, s * 2.9, 1, { knick: -s, versetzt: false });
      armZu(fig, X, H1, s * 3.0, kA, { knick: -s });
      armZu(fig, X, HT, s * 1.5, klemme(u / uT), { knick: 'tief', versetzt: false });
      armZu(fig, X, H2, s * 1.3, klemme((u - uT) / (1 - uT)), { knick: 'tief', versetzt: false });
      Z.hand[X] = 'faust'; Z.arm[X] = 'vor'; if (Z.prop) { Z.prop[X] = 'saebel'; Z.propW[X] = wk; }
      // freie Hand: Faust seitlich, Ellbogen außen; im Schreck öffnet sie sich neben der Schulter
      armZu(fig, Y, [schY[0] - s * 0.5 * M.UA, schY[1] - 0.85 * M.OA - 0.35 * M.UA], -s * 0.45, 1, { knick: 'tief', versetzt: false }); Z.hand[Y] = 'faust';
      if (kX > 0) { armZu(fig, Y, [schY[0] - s * 0.6 * M.UA, schY[1] - 0.3 * M.OA], -s * 2.3, kX, { knick: s }); if (kX > 0.4) { Z.hand[Y] = 'offen'; Z.arm[Y] = 'vor'; } }
      if (kX > 0.3) { gefuehl(fig, 'schreck'); Z.mundAuf = 0.6 * kX; }
      else { gefuehl(fig, 'wut'); Z.mundAuf = Math.max(Z.mundAuf ?? 0, 0.25 + 0.45 * Math.max(kA, u)); }
      if (ziel) schauZu(fig, ziel, 0.9);
      if (f) fertig(fig);
    },
    fertig() { fertig(fig); },
  };
}

// =====================================================================================================================
//  DECK-CREW  (E01 lacht · E02/E04 sitzt am Feuer · E03 steht um Ace und jubelt · F01 trägt Fässer · F03 steht still)
// =====================================================================================================================
const POOL = [['deck', 0], ['deck', 1], ['deck', 2], ['spade', 1], ['spade', 2], ['spade', 0]];
const ERZ = { deck: erstelleDeckCrew, spade: erstelleSpadeCrew, shanks: erstelleShanksCrew };
const PLAETZE = {
  lachen: [[-350, 40], [340, 48], [-545, 58], [535, 60], [-740, 44], [730, 46]],                       // die Mitte bleibt frei für die Hauptfigur
  // Am Feuer sind die Plätze links und rechts neben der Schale (am_feuer_l, am_feuer_r) für die Hauptfiguren frei. Einer sitzt rechts außen,
  // die anderen stehen in der zweiten Reihe: hinter dem Feuer, zwischen Kiste und Mast, hinter dem rechten Sitzplatz.
  feuer: [[400, 54, 'sitz'], [0, 76, 'steh'], [-370, 62, 'steh'], [290, 84, 'steh'], [-700, 44, 'sitz'], [-900, 52, 'steh']],
  kreis: [[-340, 14], [350, 18], [-180, 56], [190, 60], [-500, 40], [500, 44]],
  still: [[-350, 36], [330, 44], [-540, 52], [520, 54], [-730, 40], [710, 46]],
};
const ROLLEN = { lachen: ['zeig', 'bauch', 'kopf', 'bauch', 'zeig', 'kopf'], feuer: ['krug', 'krug', 'hoert', 'krug', 'hoert', 'krug'] };
const ART_ZEIT = { tag: 'lachen', abend: 'feuer', nacht: 'feuer', morgen: 'still' };
export function deckCrew(b, ort, { anzahl = 4, art = null, zeit = null, x = null, y = null, massstab = 0.42, plaetze = null, wer = null, ebene = null, kopfSchutz = false, seed = 60, kisteFarbe = 0x9a6c40 } = {}) {
  art = art ?? ART_ZEIT[zeit ?? ort?.zeit] ?? 'lachen';
  const A = ort?.anker ?? {}, BO = ort?.boden ?? 400, n = Math.max(1, Math.min(6, anzahl)), besetzung = (wer ?? POOL).slice(0, n);
  const mitte = art === 'feuer' ? (A.feuer ?? [1380, BO]) : art === 'kreis' ? (A.mitte ?? [540, BO]) : [(A.mitte?.[0] ?? 540) + 60, BO];
  const cx = x ?? mitte[0], cy = y ?? BO;
  const wegA = A.fass_weg_a ?? [-300, BO + 60], wegB = A.fass_weg_b ?? [1300, BO + 60];
  const leute = besetzung.map(([sorte, nr], i) => {
    const p = plaetze?.[i] ?? (art === 'tragen' ? [wegA[0] - i * 330, wegA[1] + (i % 2 ? -10 : 6)] : [cx + PLAETZE[art][i][0], cy + PLAETZE[art][i][1]]);
    const hinten = p[1] >= BO + 10, eb = ebene ?? (hinten ? klemme(31.8 - (p[1] - BO) / 200, 31.05, 31.8) : klemme(46 + (BO + 10 - p[1]) / 30, 46, 48));
    const ms = massstab * (1 - (p[1] - BO) * 0.0009);
    const fig = stell(b, ERZ[sorte], { x: p[0], y: p[1], massstab: ms, ebene: eb, schattenEbene: hinten && ebene == null ? 30.5 : eb - 0.5, name: sorte + nr + '_' + i, nr }, kopfSchutz);
    const l = { fig, x: p[0], y: p[1], ms, ebene: eb, seed: seed + i * 11, i, hand: i % 2 ? 'L' : 'R', rolle: ROLLEN[art]?.[i] ?? null };
    if (art === 'feuer' && (plaetze ? p[2] ?? 'sitz' : PLAETZE.feuer[i][2]) !== 'steh') {                       // eigene Kiste; die Füße stehen 20 Pixel vor ihrer Unterkante
      l.kiste = sitzKiste(b, { x: p[0], boden: p[1] + 20, breite: 250 * ms / 0.42, hoehe: sitzHoehe(fig) - 20, farbe: kisteFarbe, ebene: eb - 0.2 });
    }
    if (art === 'tragen') { l.r = 150 * ms; l.fass = fassDing(b, eb - 0.3, l.r); }
    return l;
  });
  const figs = leute.map((l) => l.fig);
  return { figs, leute, art,
    zeichne(t, { ziel = null, jubelAb = null, t0 = 0, tempo = 250, fertig: f = true } = {}) {
      for (const l of leute) {
        const fig = l.fig, M = masse(fig), K = fig.knochen, Z = fig.zustand, i = l.i, zs = l.seed;
        if (art === 'tragen') {                                                                         // geht mit dem Fass auf der Schulter über das Deck
          const weit = wegB[0] - wegA[0], d = Math.sign(weit) || 1, T = Math.abs(weit) / tempo;
          gehen(fig, t, { x0: l.x, x1: l.x + weit, t0, t1: t0 + T, seed: zs, y: l.y });
          const X = d > 0 ? 'R' : 'L', s = sg(X), sch = fig.punkte()['oberarm_' + X].p, rf = l.r / Math.abs(fig.wurzel.scale.y);
          const c = [sch[0] + s * 0.42 * rf, sch[1] + 0.86 * rf];                                         // Fassmitte über der Schulter (Figur-Koordinaten)
          armZu(fig, X, [c[0] + s * 0.98 * rf, c[1] + 0.2 * rf], s * 2.95, 1, { knick: 'tief', versetzt: false }); Z.hand[X] = 'locker'; Z.arm[X] = 'hinter';   // Hand liegt außen am Fass
          K.kopf.rotation.z += -s * 0.07; K.brust.rotation.z += s * 0.03;
          const w = fig.wurzel, wp = punktWelt(fig, 'oberarm_' + X, [0, 0]);
          l.fass.position.set(wp[0] + Math.sign(w.scale.x) * s * 0.42 * l.r, wp[1] + 0.86 * l.r, 0); l.fass.rotation.z = -s * 0.12 + 0.03 * Math.sin(t * 5.2 + zs); l.fass.scale.x = -s;
          l.fass.visible = w.visible;
          gefuehl(fig, i % 2 ? 'froh' : 'neutral');
          continue;
        }
        ruhe(fig, t, { seed: zs, x: l.x, y: l.y, staerke: art === 'still' ? 0.5 : 1, blick: art !== 'still' });
        if (art === 'feuer') {
          if (l.kiste) sitzen(fig, l.kiste.sitzY, 1, { haende: 'knie' });
          K.brust.rotation.z += 0.025 * Math.sin(t * 0.9 + zs); K.kopf.rotation.z += 0.03 * Math.sin(t * 1.3 + zs * 1.7);
          const lach = huegel((t + zufall(zs, 3) * 5) % 5, 0.2, 2.4, 0.3);
          if (l.rolle === 'krug' && Z.prop) {                                                            // Krug in der rechten Faust: ruht vor der Brust, hebt sich zum Prost
            const sch = fig.punkte().oberarm_R.p, P = 4.2, tt = (t + zufall(zs, 5) * P) % P, hoch = huegel(tt, 0.3, 1.7, 0.35);
            armZu(fig, 'R', [sch[0] - 0.5 * M.UA, sch[1] - 0.55 * M.OA], null, 1, { knick: 1, versetzt: false });
            armZu(fig, 'R', [sch[0] - 0.62 * M.UA, sch[1] + 0.2 * M.OA + 8 * M.f * Math.sin(t * 6 + zs)], null, hoch, { knick: 1 });
            Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'krug'; Z.propW.R = 0.1 + 0.06 * Math.sin(t * 2.1 + zs);
            if (hoch > 0.3) lachSchuetteln(fig, t, hoch, { seed: zs }); else gefuehl(fig, 'froh');
          } else { if (lach > 0.2) lachSchuetteln(fig, t, lach, { seed: zs }); else gefuehl(fig, 'froh'); }
          if (ziel) schauZu(fig, ziel, 0.75);
        } else if (art === 'still') {
          const hebt = ziel ? huegel((t + zufall(zs, 9) * 6) % 6, 0.4, 2.0, 0.5) : 0;                     // schaut ab und zu kurz auf
          gefuehl(fig, i % 2 ? 'ernst' : 'traurig'); kopfSenken(fig, 1 - 0.8 * hebt, { seite: i % 2 ? -1 : 1 });
          if (hebt > 0 && ziel) schauZu(fig, ziel, 0.7 * hebt);
          if (i % 3 === 1) { Z.hand.L = 'faust'; Z.hand.R = 'faust'; }
        } else {                                                                                         // lachen, kreis
          if (ziel) schauZu(fig, ziel, 0.8);
          const kJ = jubelAb == null ? 0 : weich(t, jubelAb + 0.13 * i, jubelAb + 0.13 * i + 0.3);
          if (art === 'lachen' && kJ < 1) {
            const k = 1 - kJ, X = ziel && zuFigur(fig, ziel)[0] < 0 ? 'R' : 'L';
            if (l.rolle === 'zeig' && ziel) { lachSchuetteln(fig, t, k, { seed: zs }); zeigKurz(fig, X, ziel, k * (0.8 + 0.2 * Math.sin(t * 2.6 + zs))); }
            else if (l.rolle === 'bauch') lachSchuetteln(fig, t, k, { seed: zs, bauch: l.hand });
            else lachSchuetteln(fig, t, k, { seed: zs });
          } else if (kJ < 1) gefuehl(fig, 'froh');
          if (kJ > 0) jubelEins(fig, t, kJ, { hand: l.hand, seed: zs });
        }
      }
      if (f) fertigAlle(figs);
    },
    fertig() { fertigAlle(figs); },
  };
}

// =====================================================================================================================
//  PIRATEN-MENGE  (H04) – neues Aussehen für erstelleMenge (hilf_menge_plus.js): bunte Kopftücher, Westen, Säbel
// =====================================================================================================================
const P_HAUT = [0xf0c8a4, 0xd9a070, 0xa8704a, 0xf6d6b8, 0xc88c60, 0x8a5a3c], P_TUCH = [0xc4382c, 0x2c5ab0, 0xe8b830, 0x3f8f6a, 0x8a3a8a, 0xe8742c];
const P_TOP = [0xf2eee2, 0x8a5a30, 0x3d6aa8, 0x2c3046, 0xb4322c, 0x4a6a3c, 0xe8d8b0], P_HOSE = [0x3a3a48, 0x6a4a34, 0x4a6a3c, 0x5a3f6a, 0x2f3140, 0x8a6a44];
const P_HAAR = [0x1c1a22, 0x6a3a1c, 0xe8c04c, 0x9a3a26, 0x7ab8e0, 0x3a2416];
function piratVariante(nr, kampf) {
  const z = (i) => zufall(900 + nr, i), w = (a, i) => a[Math.floor(z(i) * a.length) % a.length];
  const kopf = ['tuch', 'tuch', 'haar', 'tuch', 'hut', 'glatze', 'lang', 'tuch', 'haar', 'tuch'][nr % 10], weste = nr % 3 === 0, haut = w(P_HAUT, 1);
  return { haut, haar: w(P_HAAR, 2), top: weste ? w([0x8a5a30, 0x3f7a4a, 0xb4322c, 0x2c3046], 3) : w(P_TOP, 3), hose: w(P_HOSE, 4), schuh: 0x2a2018, kopf, kopfFarbe: kopf === 'hut' ? 0x2a2a34 : w(P_TUCH, 5),
    waffe: 'schwert', guertel: nr % 2 ? 0x2a2018 : w(P_TUCH, 6), schnalle: 0xf3c93c, offen: weste ? haut : null, ermel: weste ? haut : null, top2: !weste && nr % 4 === 1 ? w(P_TUCH, 7) : null,
    schaum: false, boese: kampf, breit: 0.9 + 0.3 * z(8), hoehe: 0.92 + 0.16 * z(9), kopfGr: 1 };
}
export const PIRATEN_ART = { name: 'piraten', anzahlVarianten: 10, variante: (nr) => piratVariante(nr, true) };          // Kampf: böse Brauen, Säbel in der Hand
export const PIRATEN_ART_FROH = { name: 'piraten_froh', anzahlVarianten: 10, variante: (nr) => piratVariante(nr, false) };  // ohne Kampf: Säbel nur bei zeigen > 0,5
function mengeStell(b, m, ebene, x) {
  b.ebene(m.wurzel, ebene);
  return { m, wurzel: m.wurzel, zeichne(t, z = {}) { const { x: nx = null, ...rest } = z; if (nx != null) m.wurzel.position.x += nx - (this.x ?? x); this.x = nx ?? this.x ?? x; Object.assign(m.zustand, rest, { t }); m.aktualisiere(); } };
}
/** Piraten-Menge. kampf: true (Standard) = böse Gesichter, Säbel gezogen; mit jubel > 0,3 sind die Säbel hoch in der Luft (Kampfschrei). zeichne(t, { x, marsch, rennen, jubel, umfall … }). */
export function piratenMenge(b, { x = 540, y = 400, massstab = 0.3, anzahl = 36, breite = 900, tiefe = 4, ebene = 36, seed = 5, richtung = 1, kampf = true, ...mehr } = {}) {
  const m = erstelleMenge(b.stil, { x, y, massstab, anzahl, breite, tiefe, seed, ...mehr }, kampf ? PIRATEN_ART : PIRATEN_ART_FROH);
  Object.assign(m.zustand, { richtung, marsch: 0, zeigen: 0 });
  return mengeStell(b, m, ebene, x);
}
/** Marine-Menge (mengeMarine aus figur_marine_plus.js), gleiche Bedienung. */
export function marineMenge(b, { x = 540, y = 400, massstab = 0.3, anzahl = 36, breite = 900, tiefe = 4, ebene = 36, seed = 9, richtung = -1, ...mehr } = {}) {
  const m = mengeMarine(b.stil, { x, y, massstab, anzahl, breite, tiefe, seed, ...mehr });
  Object.assign(m.zustand, { richtung, marsch: 0, zeigen: 1 });
  return mengeStell(b, m, ebene, x);
}
/**
 * Schlacht (H04): Piraten links, Marine rechts (seite: −1 dreht das um). Beide rücken aufeinander zu, ab der Mitte der Zeit fällt die vordere Reihe
 * der Marine um, die Piraten jubeln kurz auf. zeichne(t, { t0, dauer }). Keine Wunden, kein Blut.
 */
export function schlacht(b, { x = 540, y = 400, massstab = 0.3, anzahl = 34, breite = 760, luecke = 120, tiefe = 4, ebene = 36, seite = 1, seed = 5 } = {}) {
  const dx = (breite + luecke) / 2;
  const piraten = piratenMenge(b, { x: x - seite * dx, y, massstab, anzahl, breite, tiefe, ebene, seed, richtung: seite });
  const marine = marineMenge(b, { x: x + seite * dx, y, massstab, anzahl, breite, tiefe, ebene: ebene + 0.2, seed: seed + 4, richtung: -seite });
  return { piraten, marine,
    zeichne(t, { t0 = 0, dauer = 5 } = {}) {
      const u = anteil(t, t0, t0 + dauer), ran = ease(klemme(u / 0.45)), fall = klemme((u - 0.4) / 0.5);
      piraten.zeichne(t, { x: x - seite * (dx - ran * luecke * 0.42), marsch: 1 - 0.7 * ran, rennen: 0.7 * (1 - ran), jubel: mische(0.85, 1, fall) });   // Säbel hoch, Kampfschrei
      marine.zeichne(t, { x: x + seite * (dx - ran * luecke * 0.3), marsch: 0.6 * (1 - ran), rennen: 0, zeigen: 1, umfall: fall, umfallAnteil: 0.4, umfallRichtung: seite > 0 ? 'x' : '-x' });
    },
  };
}
