// hilf_ace_faeden.js – Wiedererkennungsbilder (Fäden) für den Film „Aces Leben der Reihe nach“ (aceleben01). BAUPLAN Abschnitt 3.
// Baut auf hilf_faeden.js auf (die Datei bleibt, wie sie ist). Jeder Baustein wird in baue(b) angelegt und je Bild in zeichne() aufgerufen.
// Alles hängt nur von den übergebenen Zahlen ab. Gleiche Zahlen = bildgleiches Bild. So sitzt der Loop (A01 = I07).
//
//   startbildAce(b, opt)        A01 und I07: Kneipengasse am Abend, Ace als Kind mit dem Rohr über der Schulter vor drei Männern, Fass links.
//   loopU(t, 'anfang'|'ende')   Zeit u für das Startbild. Im letzten Bild des Films ist u genau 0 → letztes Bild = erstes Bild.
//   ladeGasse()                 lädt orte/stadt_am_berg.js, wenn die Datei da ist (sonst null → einfacher Ersatz-Hintergrund).
//   klippeAce(b, opt)           A02, B02, C05: Klippe von hinten (corvo_berg.js 'klippe'), Figuren als Schattenriss.
//                               besetzung: 'ace' (steht, Fäuste) · 'ace_garp' (beide sitzen) · 'ace_ruffy' (beide stehen, Ruffy mit Strohhut)
//   alsSchattenriss(fig, farbe) färbt eine Plus-Figur einfarbig dunkel (von hinten = gleicher Umriss wie von vorn).
//   handAufsichtAce(b, opt)     G02, I03: Hand-Aufsicht mit ZWEITER Hand. Aces Hand kommt von oben rechts und legt den Zettel in Ruffys Hand.
//   erinnerungsBild(b, opt)     H02, I06: rundes Erinnerungsbild. Ein eigenes kleines Bild (Ort + Figuren) in einem Kreis mit Rand und Blasen.
//
// Prüfbilder: szenen/_ace_faeden.js  (o=test:ace_faeden;ohneut:1).
import * as THREE from 'three';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { erstelleBierkrug } from '/flach2d/dinge_plus.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { baue as baueCorvo } from '../orte/corvo_berg.js';
import { Ort, himmel, fass } from '../orte/bau_ort.js';
import { zeichen } from '../motor/markenzeichen2d.js';
import { flaeche, form } from '../motor/effekte2d.js';
import { klemme, mische, ease, easeRuck, dauer, FPS } from '../motor/zeit.js';
import { ruhe, armZu, beinZu, halten, gefuehl, schauZu, masse, kopfPunkt, mitGewicht, blinzeln, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur } from './hilf_plus.js';
import { ding, handAufsicht } from './hilf_faeden.js';

const TAU = Math.PI * 2;
const RE = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const kreis = (x, y, r, n = 28) => ellipse(x, y, r, r, 0, n);
const seiteVon = (fig, X) => (fig.punkte()['oberarm_' + X].p[0] >= fig.punkte().becken.p[0] ? 1 : -1);   // +1 = Arm X ist im Bild rechts
const armRechts = (fig) => (seiteVon(fig, 'L') > 0 ? 'L' : 'R');                                         // Name des Arms, der im Bild rechts ist
const armLinks = (fig) => (seiteVon(fig, 'L') > 0 ? 'R' : 'L');
/** Hand X zum Punkt (Figur-Koordinaten), der Ellbogen zeigt sicher nach außen (aussen = true) oder nach innen. Probiert beide Seiten und nimmt die passende. */
function armMit(fig, X, ziel, handWinkel = null, aussen = true) {
  const K = fig.knochen, n = ['oberarm_', 'unterarm_', 'hand_'].map((q) => K[q + X]), alt = n.map((q) => q.rotation.z), s = seiteVon(fig, X) * (aussen ? 1 : -1);
  const probe = (kn) => { n.forEach((q, i) => { q.rotation.z = alt[i]; }); armZu(fig, X, ziel, handWinkel, 1, { knick: kn }); return fig.punkte()['unterarm_' + X].p[0]; };
  const e1 = probe(1), e2 = probe(-1);
  if ((e1 - e2) * s > 0) probe(1);
  return fig;
}

/** Ellbogen-Seite (knick ±1 für armZu), bei der der Ellbogen für das Ziel außen liegt. Ändert die Figur nicht. */
function knickAussen(fig, X, ziel) {
  const K = fig.knochen, n = ['oberarm_', 'unterarm_', 'hand_'].map((q) => K[q + X]), alt = n.map((q) => q.rotation.z), s = seiteVon(fig, X);
  const probe = (kn) => { n.forEach((q, i) => { q.rotation.z = alt[i]; }); armZu(fig, X, ziel, null, 1, { knick: kn }); return fig.punkte()['unterarm_' + X].p[0]; };
  const e1 = probe(1), e2 = probe(-1); n.forEach((q, i) => { q.rotation.z = alt[i]; });
  return (e1 - e2) * s >= 0 ? 1 : -1;
}
/**
 * Hand X zum Punkt mit FESTER Ellbogen-Seite kn (±1). w = 0…1 mischt zur anderen Seite, und zwar über die Gelenkwinkel.
 * Gedacht für den Wechsel der Seite, während der Arm fast gestreckt ist (beide Lösungen liegen dann aufeinander → kein Sprung).
 */
function armSeite(fig, X, ziel, handWinkel, kn, w = 0) {
  const K = fig.knochen, n = ['oberarm_', 'unterarm_', 'hand_'].map((q) => K[q + X]), alt = n.map((q) => q.rotation.z);
  const lies = (k2) => { n.forEach((q, i) => { q.rotation.z = alt[i]; }); armZu(fig, X, ziel, handWinkel, 1, { knick: k2 }); return n.map((q) => q.rotation.z); };
  if (w <= 0) { lies(kn); return fig; }
  if (w >= 1) { lies(-kn); return fig; }
  const a = lies(kn), c = lies(-kn);
  n.forEach((q, i) => { q.rotation.z = a[i] + (c[i] - a[i]) * w; });
  return fig;
}

// =====================================================================================================================
//  LOOP-ZEIT
// =====================================================================================================================
/** Nummer des letzten Bildes im Film. Wird aus der Filmdauer in daten/zeiten.json gerechnet (bei 395,325 s und 30 Bildern je Sekunde: 11859). */
export const letztesBild = () => Math.ceil(dauer() * FPS - 1e-9) - 1;
/**
 * Zeit u für das Startbild.
 *   A01:  u = loopU(t, 'anfang')   → u = t (der Film beginnt bei 0)
 *   I07:  u = loopU(t, 'ende')     → u = t − Zeit des letzten Bildes. u ist negativ und im letzten Bild genau 0.
 */
export function loopU(t, wo = 'anfang') {
  if (wo !== 'ende') return t;
  const u = t - letztesBild() / FPS;
  return Math.abs(u) < 1e-7 ? 0 : u;
}
/** Die Welt des Startbilds läuft mit u + WELT0. So bleibt ihre Zeit auch in I07 (u < 0) positiv. Zeiten für den Ort (katzeFlieht …) deshalb mit WELT0 + Filmzeit angeben. */
export const WELT0 = 400;

// =====================================================================================================================
//  STARTBILD  (A01 = I07)
// =====================================================================================================================
/** Lädt den Ort N1 (orte/stadt_am_berg.js), wenn es die Datei gibt. Rückgabe: baue-Funktion oder null. */
export async function ladeGasse() {
  const url = new URL('../orte/stadt_am_berg.js', import.meta.url).href;
  try {
    if (!(await fetch(url, { method: 'HEAD', cache: 'no-store' })).ok) return null;
    return (await import(url)).baue ?? null;
  } catch (e) { console.warn('hilf_ace_faeden: stadt_am_berg.js lässt sich nicht laden – Ersatz-Hintergrund. ' + (e?.message ?? e)); return null; }
}

/** Einfacher Ersatz, falls der Ort N1 fehlt: Abendhimmel, Hauswand, Pflaster, Fass mit Markenzeichen. Gleiche Anker-Namen wie stadt_am_berg.js. */
function baueGasseErsatz(b) {
  const ort = new Ort(b, { breite: 3000, hoehe: 3000, y0: -400, boden: 400, ton: [0xe87a4c, 0.2] }), X0 = ort.x0 - 150, X1 = ort.x1 + 150;
  himmel(ort.schicht(0, 0.06).maler({ kontur: 0, ohneTon: true }), X0 - 400, X1 + 400, 1100, 2900, [0xf8bd70, 0xf2a25c, 0xde8668, 0xa26b86, 0x5a4a7a]);
  const m = ort.schicht(26, 1).maler({ kontur: 4 });
  m.rechteck(X0, 470, 1170 - X0, 1100, 0xe6cfa6, { schatten: 14 }); m.rechteck(1010, 470, X1 - 1010, 1300, 0xe2c6a4, { schatten: 14 });
  for (const [x, y] of [[60, 900], [1100, 950]]) m.rechteck(x, y, 150, 230, 0xffc35a, { kontur: 4 });
  const mb = ort.schicht(30, 1).maler({ kontur: 3 });
  mb.rechteck(X0, -500, X1 - X0, 980, 0x8d8378, { kontur: 0 });
  for (const y of [452, 410, 350, 270, 170, 40, -130]) mb.linie([[X0, y], [X1, y]], 4, 0x5f574f);
  const s = ort.schicht(32, 1), mf = s.maler({ kontur: 4 });
  fass(mf, 120, 400, 200, 244, { holz: 0x9a6a3c });
  const fz = zeichen(b, { art: 'gebrannt', x: 120, y: 522, breite: 100, ordnung: 5000, farbe: 0x2e1a0c }); fz.scale.x = 0.9; s.gruppe.add(fz);
  return ort.fertig({ mitte: [540, 400], ace: [380, 390], fremde_1: [660, 400], fremde_2: [840, 425], fremde_3: [1020, 395], fass: [120, 400], zeichen: [120, 522] }, { teil: 'gasse', ersatz: true });
}

/**
 * Das gemeinsame erste und letzte Bild: Kneipengasse am Abend. Ace (Kind) steht links, Eisenrohr über der Schulter, und sieht zu drei Männern hoch.
 * Die Männer stehen rechts beisammen und reden (der mittlere hält einen Bierkrug). Links das Fass mit dem Markenzeichen.
 *   const sb = startbildAce(b, { baueOrt: baueStadt });        // in baue(b). baueOrt = baue aus orte/stadt_am_berg.js (oder await ladeGasse())
 *   sb.zeichne(loopU(t, 'anfang'));                            // A01 je Bild:  u = t
 *   sb.zeichne(loopU(t, 'ende'));                              // I07 je Bild:  u ≤ 0, im letzten Bild des Films u = 0 → bildgleich mit Bild 0
 * Eigene Bewegung auf dem Startbild (A01 nach dem ersten Bild, I07 vor „Frage“):
 *   sb.stelle(u, { krug });  …eigene Haltungen/Kamera…  sb.fertig();     // stelle() = Ort + Grundstellung aller vier, OHNE fertig() und ohne Kamera
 * opt: baueOrt, ortOpt (Standard { teil: 'gasse', zeit: 'abend' }; Zeiten wie katzeFlieht mit WELT0 + Filmzeit angeben), kamera: false,
 *      massAce 0.5, massMann 0.46, maenner [3, 1, 2] (nr der Hafenpiraten von links nach rechts), eng 0.84 (Männer rücken zusammen, damit alle ins Bild passen),
 *      plaetze { ace, m1, m2, m3 } (eigene Standorte).
 * zeichne(u, { krug }): krug 0…1 hebt den Krug (0 = Startbild).
 * Rückgabe: { ort, ace, maenner: [m1, m2, m3], krug, kam: { x, y, zoom }, plaetze, stelle, fertig, schaue, zeichne }.
 */
export function startbildAce(b, { baueOrt = null, ortOpt = { teil: 'gasse', zeit: 'abend' }, kamera = true, massAce = 0.5, massMann = 0.46, maenner: nrn = [3, 1, 2], eng = 0.84, plaetze = null } = {}) {
  const ort = legeOrt(b, baueOrt ?? baueGasseErsatz, ortOpt), A = ort.anker ?? {}, BO = ort.boden ?? 400;
  const f1 = A.fremde_1 ?? [660, BO], nah = (p) => [f1[0] + (p[0] - f1[0]) * eng, p[1]];
  const P = { ace: A.ace ?? [380, BO - 10], m1: f1, m2: nah(A.fremde_2 ?? [840, BO + 25]), m3: nah(A.fremde_3 ?? [1020, BO - 5]), ...(plaetze ?? {}) };
  // Ebenen nach Tiefe: wer weiter hinten steht (größeres y), liegt weiter unten
  const reihe = ['m1', 'm2', 'm3', 'ace'].sort((p, q) => P[q][1] - P[p][1]), eb = {}; reihe.forEach((n, i) => { eb[n] = 56 + 2 * i; });
  const mann = ['m1', 'm2', 'm3'].map((n, i) => figur(b, erstelleHafenpirat, { x: P[n][0], y: P[n][1], massstab: massMann, ebene: eb[n], name: 'fremder_' + (i + 1), nr: nrn[i] }));
  const ace = figur(b, erstelleAceKind, { x: P.ace[0], y: P.ace[1], massstab: massAce, ebene: eb.ace, name: 'ace', rohr: true });
  const krug = ding(b, erstelleBierkrug, { massstab: massMann * 0.5, ebene: eb.m2 + 1 });
  const [m1, m2, m3] = mann, XK = armLinks(m2);
  krug.halter.scale.x = -1;                                                                              // gespiegelt: Henkel links an der Hand, der Krug steht vor der Brust
  // Kamera: alle vier und das Fass im Bild
  const fx = (A.fass ?? [P.ace[0] - 260, BO])[0], li = Math.min(fx - 112, P.ace[0] - 190), re = P.m3[0] + 118, zoom = Math.min(1, 1080 / (re - li));
  const kam = { x: zoom < 1 ? (li + re) / 2 : 540, y: BO + 500, zoom };

  function stelle(u = 0, { krug: kh = 0 } = {}) {
    const w = u + WELT0;
    ort.zeichne?.(w);
    // --- die drei Männer: reden miteinander, sehen Ace noch nicht an
    ruhe(m1, w, { seed: 31, x: P.m1[0], y: P.m1[1] }); gefuehl(m1, 'hohn');
    ruhe(m2, w, { seed: 32, x: P.m2[0], y: P.m2[1] }); gefuehl(m2, 'lachen');
    ruhe(m3, w, { seed: 33, x: P.m3[0], y: P.m3[1] }); gefuehl(m3, 'laecheln');
    { // m1: Faust in der Hüfte auf der Seite zu Ace, der andere Arm hängt
      const X = armLinks(m1), M = masse(m1), s = seiteVon(m1, X), h = m1.punkte()['oberarm_' + X].p;
      armMit(m1, X, [h[0] + s * 34 * M.f, h[1] - (M.OA + M.UA) * 0.6], -s * 0.5); m1.zustand.hand[X] = 'faust';
    }
    { // m2: Krug vor der Brust in der Hand, die im Bild links ist. kh hebt ihn zum Anstoßen: erst zur Seite hinaus (der Arm streckt sich),
      // dann im Bogen NEBEN dem Kopf nach oben. Der Krug liegt nie vor dem Gesicht. Die Ellbogen-Seite wechselt, solange der Arm gestreckt ist.
      const M = masse(m2), s = seiteVon(m2, XK), W = m2.punkte(), h = W['oberarm_' + XK].p, cx = W.brust.p[0], L = M.OA + M.UA, q = ease(klemme(kh));
      const P0 = [cx + s * 46 * M.f, h[1] - 0.62 * M.OA], PM = [h[0] + s * 1.06 * L, h[1] - 0.1 * L];
      const d2 = [cx + s * 262 * M.f - h[0], 1.3 * M.kopfH], l2 = Math.hypot(d2[0], d2[1]), P2 = [h[0] + d2[0] / l2 * 0.9 * L, h[1] + d2[1] / l2 * 0.9 * L];
      const PC = [2 * PM[0] - (P0[0] + P2[0]) / 2, 2 * PM[1] - (P0[1] + P2[1]) / 2], a0 = (1 - q) * (1 - q), a1 = 2 * q * (1 - q), a2 = q * q;   // Bogen durch P0, PM (bei q = 0,5), P2
      const ziel = [a0 * P0[0] + a1 * PC[0] + a2 * P2[0], a0 * P0[1] + a1 * PC[1] + a2 * P2[1] + 5 * M.f * Math.sin(w * 1.9)];
      armSeite(m2, XK, ziel, Math.PI, knickAussen(m2, XK, P0), ease(klemme((q - 0.46) / 0.14)));
      const a = m2.punkte()['hand_' + XK].a;
      halten(m2, XK, krug.halter, { winkel: -a + s * (0.08 + 0.04 * Math.sin(w * 1.9) - 0.22 * q) });
    }
    { // m3: Daumen im Gürtel (Hand an der Hüfte, Arm locker)
      const X = armRechts(m3), M = masse(m3), s = seiteVon(m3, X), h = m3.punkte()['oberarm_' + X].p;
      armMit(m3, X, [h[0] + s * 20 * M.f, h[1] - (M.OA + M.UA) * 0.62], -s * 0.5); m3.zustand.hand[X] = 'faust';
    }
    schauZu(m1, kopfPunkt(m2), 1); schauZu(m2, kopfPunkt(m1), 1); schauZu(m3, kopfPunkt(m2), 1);
    // --- Ace: Rohr über der Schulter, Kinn leicht gesenkt, Blick hoch zu den Männern
    ruhe(ace, w, { seed: 11, x: P.ace[0], y: P.ace[1] });
    mitGewicht(ace, 1, () => ace.pose('rohr_schulter'));
    { const K = ace.knochen, Z = ace.zustand, at = Math.sin(w * 2.1 + 1.3);                                // die Pose steht fest → Leben von Hand: Atem, Haar im Wind, Blinzeln
      K.brust.rotation.z += 0.012 * at; K.kopf.rotation.z += 0.012 * Math.sin(w * 0.9 + 0.4); K.becken.position.y -= (2 + 1.5 * at) * masse(ace).f;
      Z.atem = at; Z.wind = 0.3 * Math.sin(w * 1.3 + 2) + 0.18 * Math.sin(w * 3.1 + 1); }
    gefuehl(ace, 'ernst'); blinzeln(ace, w, 11);
    schauZu(ace, kopfPunkt(m1), 1);
  }
  const fertigAlle = () => { for (const f of [m2, m1, m3, ace]) fertig(f); };
  const schaue = () => b.schaue(kam.x, kam.y, kam.zoom, 0);
  function zeichne(u = 0, opt = {}) { stelle(u, opt); fertigAlle(); if (kamera) schaue(); }
  return { ort, ace, maenner: mann, krug, kam, plaetze: P, stelle, fertig: fertigAlle, schaue, zeichne };
}

// =====================================================================================================================
//  SCHATTENRISS
// =====================================================================================================================
export const SCHATTEN = 0x2b2030;
/**
 * Plus-Figur als Schattenriss: alle Flächen und Linien bekommen dieselbe dunkle Farbe (kein Gesicht, keine Kleidung zu sehen).
 * Es gibt nur die Vorderansicht der Figuren. Der Umriss von hinten ist derselbe. Darum gilt der Schattenriss als Rückenansicht.
 * Einmal nach figur(...) aufrufen. Die Figur bewegt sich danach wie immer (ruhe, armZu, fertig …).
 */
export function alsSchattenriss(fig, farbe = SCHATTEN) {
  const T = fig.zeichner;
  if (!T || typeof T._mat !== 'function') { console.warn('hilf_ace_faeden: Figur ' + (fig.name ?? '?') + ' hat keinen Zeichner – kein Schattenriss möglich'); return fig; }
  const alt = T._mat;
  T._mat = function (f, muster, alpha, ref, schreibt) { return alt.call(this, farbe, 0, alpha < 0.05 ? alpha : 1, ref, schreibt); };
  fig.schattenriss = farbe;
  return fig;
}

// =====================================================================================================================
//  KLIPPE  (A02 Ace allein · B02 Ace + Garp · C05 Ace + Ruffy)
// =====================================================================================================================
const KLIPPE = {
  ace: { kam: { x: 500, y: 790, zoom: 1.3 }, wer: [['ace', 'steht', 470]] },
  ace_garp: { kam: { x: 545, y: 770, zoom: 1.25 }, wer: [['garp', 'sitzt', 395], ['ace', 'sitzt', 705]] },
  ace_ruffy: { kam: { x: 548, y: 780, zoom: 1.25 }, wer: [['ace', 'steht', 425], ['ruffy', 'steht', 690]] },
};
/**
 * Klippenrand von hinten am Abend (Ort corvo_berg.js, teil 'klippe'): Meer, tiefe Sonne, Brandung. Die Figuren sehen aufs Meer, Rücken zur Kamera.
 * Sie sind Schattenrisse (dunkel gegen den hellen Himmel). Wer sitzt, sitzt im Gras an der Kante, die Beine hängen über den Rand (nicht zu sehen).
 *   const kl = klippeAce(b, { besetzung: 'ace' });          // in baue(b).  'ace' (A02) | 'ace_garp' (B02) | 'ace_ruffy' (C05)
 *   kl.zeichne(t, { faust, neig });                         // je Bild (ruft fertig() für alle selbst, setzt die Kamera kl.kam)
 * faust 0…1: Ace ballt die Fäuste (1 = Fäuste fest, Arme leicht vom Körper; Standard 1; nur wenn Ace steht).
 * neig −1…1: Kopf des Kleineren neigt sich zum Größeren hin (1) oder weg (−1). Standard 0.
 * opt: kamera: false (eigene Kamera; kl.faustPunkt('L'|'R'|'mitte') = Weltpunkt einer Faust oder der Mitte zwischen beiden, für den Punch-in), figuren: false (nur die Welt),
 *      ruffySitzt: true (C05: Ruffy sitzt statt zu stehen), massstab 0.55, farbe (Schattenfarbe), zeit 'abend'.
 * Rückgabe: { ort, rand(x), kam, fig: { ace, garp, ruffy }, plaetze: { ace: [x, y], … }, faustPunkt(), zeichne }.
 * Für Bilder von vorn am selben Platz: eigene Figur an kl.plaetze.ace stellen (Ebene 60) und kl.fig.ace.wurzel.visible = false.
 */
export function klippeAce(b, { besetzung = 'ace', kamera = true, figuren = true, ruffySitzt = false, massstab = 0.55, farbe = SCHATTEN, zeit = 'abend' } = {}) {
  const ort = legeOrt(b, baueCorvo, { teil: 'klippe', zeit }), rand = ort.bodenY ?? (() => 400), st = b.stil;
  const K0 = KLIPPE[besetzung] ?? KLIPPE.ace, kam = { ...K0.kam }, sg = gruppe(b, 31), liste = [], fig = {}, plaetze = {};
  const ERZ = { ace: [erstelleAceKind, 1, {}], garp: [erstelleGarp, 0.7, {}], ruffy: [erstelleRuffyKindBerg, 0.88, { hut: true }] };
  const SONNE_X = ort.anker?.sonne?.[0] ?? 640;
  if (figuren) K0.wer.forEach(([wer, art0, x], i) => {
    const art = wer === 'ruffy' && ruffySitzt ? 'sitzt' : art0, [erstelle, fak, mehr] = ERZ[wer], ms = massstab * fak;
    const f = figur(b, erstelle, { x, y: rand(x), massstab: ms, ebene: art === 'sitzt' ? 29 : 60 + i, name: wer, schatten: false, ...mehr });
    alsSchattenriss(f, farbe);
    const M = masse(f), m = Math.abs(f.wurzel.scale.y), br = (Math.abs(M.schulter.L[0] - M.schulter.R[0]) / 2 + 40 * M.f) * m;
    // Schlagschatten auf dem Gras: fällt zur Kamera hin (die Sonne steht hinter der Figur), weg von der Sonne gefächert
    const dx = (x - SONNE_X) * 0.5, lang = art === 'sitzt' ? 250 : 330;
    const y0 = art === 'sitzt' ? rand(x) - 4 : rand(x) - 40, sch = flaeche(st, chaikin([[x - br * 0.55, y0], [x + br * 0.55, y0], [x + dx * 0.6 + br * 1.05, y0 - lang * 0.6], [x + dx + br * 0.9, y0 - lang * 0.94], [x + dx, y0 - lang], [x + dx - br * 0.9, y0 - lang * 0.94], [x + dx * 0.6 - br * 1.05, y0 - lang * 0.6]], 2), 0x1a1322, { alpha: 0.24 });
    sg.add(sch);
    fig[wer] = f; liste.push({ wer, f, art, x, seed: 21 + 7 * i, M, m });
    plaetze[wer] = [x, art === 'sitzt' ? rand(x) : rand(x) - 46];
  });
  const kleiner = liste.length > 1 ? liste.reduce((a, c) => (c.M.hoehe * c.m < a.M.hoehe * a.m ? c : a)) : null;
  function zeichne(t = 0, { faust = 1, neig = 0 } = {}) {
    ort.zeichne?.(t);
    for (const e of liste) {
      const { f, M, x, seed } = e, K = f.knochen, Z = f.zustand, wind = 0.45 + 0.3 * Math.sin(t * 1.6 + seed) + 0.15 * Math.sin(t * 3.7 + seed * 2);
      if (e.art === 'steht') {
        ruhe(f, t, { seed, x, y: rand(x) - 46, staerke: 0.7, blick: false });
        const k = e.wer === 'ace' ? ease(klemme(faust)) : 0, zit = k * 2.2 * Math.sin(t * 17 + seed) * M.f;
        for (const X of ['L', 'R']) {
          const s = seiteVon(f, X), W = f.punkte(), h = W['oberarm_' + X].p;
          beinZu(f, X, [M.stand[X][0] + s * 22 * M.f, M.knoechel]);
          armZu(f, X, [h[0] + s * (mische(40, 92, k) * M.f + zit), h[1] - (M.OA + M.UA) * mische(0.97, 0.9, k)], s * mische(0.05, 0.22, k), 1);
          if (k > 0.5) Z.hand[X] = 'faust';
        }
        K.brust.rotation.z += 0.008 * Math.sin(t * 2.1 + seed);
      } else {
        const hy = M.hueft.L[1];                                                           // Hüftgelenk sitzt knapp über der Graskante, die Beine verschwinden hinter dem Rand
        ruhe(f, t, { seed, x, y: rand(x) + 26 * (e.m / 0.55) - hy * e.m, staerke: 0.4, blick: false });
        for (const X of ['L', 'R']) {
          const s = seiteVon(f, X), W = f.punkte(), hp = W['oberschenkel_' + X].p, h = W['oberarm_' + X].p;
          armMit(f, X, [h[0] + s * 96 * M.f, hp[1] + 4 * M.f], s * 0.5, true);                    // Hände stützen neben der Hüfte im Gras
        }
        K.brust.rotation.z += 0.012 * Math.sin(t * 1.7 + seed);
      }
      if (kleiner && e === kleiner && neig) { const and = liste.find((q) => q !== e), r = Math.sign(and.x - e.x); K.kopf.rotation.z += -r * 0.16 * klemme(neig, -1, 1); K.hals.rotation.z += -r * 0.05 * klemme(neig, -1, 1); }
      Z.wind = wind; Z.blick = [0, 0]; Z.lid = 1;
      fertig(f);
    }
    if (kamera) b.schaue(kam.x, kam.y, kam.zoom, 0);
  }
  /** Weltpunkt einer Faust von Ace (X = 'L' | 'R') oder die Mitte zwischen beiden ('mitte'), nach zeichne() aufrufen. */
  const faustPunkt = (X = 'R') => {
    const f = fig.ace; if (!f) return [540, 600];
    if (X === 'mitte') { const a = faustPunkt('L'), c = faustPunkt('R'); return [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; }
    const p = f.punkte()['hand_' + X].p, w = f.wurzel; return [w.position.x + p[0] * w.scale.x, w.position.y + (p[1] - 30 * masse(f).f) * w.scale.y];
  };
  return { ort, rand, kam, fig, plaetze, faustPunkt, zeichne };
}

// =====================================================================================================================
//  HAND-AUFSICHT MIT ZWEITER HAND  (G02: Ace gibt den Zettel · I03: glimmt, brennt, Asche)
// =====================================================================================================================
/**
 * Hand-Aufsicht wie handAufsicht() (Ruffys offene Hand von unten, Vivre Card), dazu ACES HAND: Sie kommt von oben rechts ins Bild
 * (Handrücken, Log Port am Handgelenk), hält den Zettel zwischen Daumen und Zeigefinger, legt ihn in Ruffys Handfläche und zieht sich zurück.
 *   const ha = handAufsichtAce(b, { boden: 'sand' });       // in baue(b). boden wie handAufsicht: 'deck' | 'stein' | 'gras' | 'sand' | Farbzahl
 *   ha.zeichne(t, 'heil', { geben });                       // je Bild
 * geben 0…1: 0 = Ruffys Hand ist leer, Aces Hand noch außerhalb · 0,5 = der Zettel liegt in der Hand, Aces Finger lösen sich ·
 *            1 = Aces Hand ist wieder weg (Standard 1 → genau das Bild von handAufsicht()).
 * Zustand wie handAufsicht: 'heil' | 'glimmt' | 'faellt' | 'asche' oder Zahl 0…1 (nur sinnvoll bei geben = 1).
 * opt: haut (Ruffy), hautAce, kamera: false. Rückgabe: { zeichne, karte, hand (Ruffy), handAce (Wurzel), mitte, basis (das Ergebnis von handAufsicht) }.
 */
export function handAufsichtAce(b, { boden = 'sand', haut = 0xf2c79a, hautAce = 0xe8b787, kamera = true } = {}) {
  const ha = handAufsicht(b, { boden, haut, kamera }), st = b.stil;
  const gS = gruppe(b, 53), gU = gruppe(b, 55), gO = gruppe(b, 58);
  const hs = 0xc08052, hh = 0xf7d9b8, PHI = -0.3, SK = 1.3;                                           // SK: Aces Hand ist etwas größer als die von Ruffy
  const wS = new THREE.Object3D(), wU = new THREE.Object3D(), wO = new THREE.Object3D(); gS.add(wS); gU.add(wU); gO.add(wO);
  for (const w of [wS, wU, wO]) w.scale.setScalar(SK);
  // Finger: zeigen von der Wurzel weg nach unten (−y), zwei sichtbare Glieder (die Finger sind gebeugt)
  const finger = [];
  const baueFinger = (eltern, x, y, br, la, rot, ord = 6) => {
    const f = new THREE.Object3D(); f.position.set(x, y, 0); f.rotation.z = Math.PI + rot; f.userData.rot0 = Math.PI + rot;
    let e = f, yy = 0;
    la.forEach((l, i) => {
      const w = br * (1 - i * 0.08), gl = new THREE.Object3D(); gl.userData.glied = 1; gl.position.set(0, yy, 0); e.add(gl);
      gl.add(form(st, chaikin([[-w, -w * 0.5], [w, -w * 0.5], [w * 0.96, l], [w * 0.5, l + w * 0.6], [-w * 0.5, l + w * 0.6], [-w * 0.96, l]], 2), hautAce, { ordnung: ord + i * 2 }));
      gl.add(flaeche(st, RE(-w * 0.7, l - 4, w * 0.7, l + 3), hs, { ordnung: ord + 1 + i * 2 }));                                   // Gelenkfalte
      if (i === la.length - 1) gl.add(flaeche(st, chaikin([[-w * 0.5, l * 0.45], [w * 0.5, l * 0.45], [w * 0.55, l + w * 0.2], [0, l + w * 0.42], [-w * 0.55, l + w * 0.2]], 2), hh, { ordnung: ord + 1.6 + i * 2, alpha: 0.8 }));   // Fingernagel
      e = gl; yy = l;
    });
    eltern.add(f); finger.push(f); return f;
  };
  // unter dem Zettel: die vier Finger
  baueFinger(wU, -104, -292, 47, [124, 88], 0.05); baueFinger(wU, -34, -312, 49, [134, 94], 0.02); baueFinger(wU, 38, -304, 47, [124, 88], -0.03); baueFinger(wU, 106, -276, 41, [100, 72], -0.08);
  // über dem Zettel: Unterarm, Handrücken, Log Port, Daumen
  wO.add(form(st, chaikin([[-140, 1700], [140, 1700], [128, 700], [120, 260], [120, 60], [122, -20], [-122, -20], [-120, 60], [-120, 260], [-128, 700]], 2), hautAce, { ordnung: 0 }));                         // Unterarm
  wO.add(flaeche(st, RE(40, 60, 120, 1700), hs, { ordnung: 0.7, alpha: 0.45 }));                                                    // Schattenseite
  wO.add(form(st, chaikin([[-124, 70], [-158, -110], [-156, -250], [-112, -316], [-36, -340], [40, -334], [112, -312], [152, -262], [150, -110], [124, 70]], 2), hautAce, { ordnung: 2 }));   // Handrücken
  for (const [x, y] of [[-104, -286], [-34, -306], [38, -298], [106, -270]]) wO.add(flaeche(st, chaikin([[x - 30, y + 26], [x, y + 40], [x + 30, y + 26], [x + 26, y + 20], [x, y + 32], [x - 26, y + 20]], 1), hs, { ordnung: 4 }));   // Knöchel
  for (const [x0, x1] of [[-70, -52], [-4, -2], [64, 46]]) wO.add(flaeche(st, [[x0 - 3, -250], [x0 + 3, -250], [x1 + 3, -70], [x1 - 3, -70]], hs, { ordnung: 4, alpha: 0.5 }));   // Sehnen
  wO.add(form(st, chaikin([[-132, 88], [132, 88], [130, 158], [-130, 158]], 1), 0x4a2f20, { ordnung: 12 }));                         // Band des Log Port
  wO.add(form(st, kreis(0, 123, 78), 0x9a7a3e, { ordnung: 14 })); wO.add(form(st, kreis(0, 123, 60), 0xbfe6f2, { ordnung: 16, kontur: 0.6 }));   // Fassung, Glaskugel
  const nadel = new THREE.Object3D(); nadel.position.set(0, 123, 0); wO.add(nadel);
  nadel.add(flaeche(st, [[-7, 0], [0, 44], [7, 0]], 0xc9222b, { ordnung: 18 })); nadel.add(flaeche(st, [[-7, 0], [0, -44], [7, 0]], 0xf4f0e0, { ordnung: 18 }));
  wO.add(flaeche(st, ellipse(-22, 148, 20, 10, 0.5, 12), 0xffffff, { ordnung: 19, alpha: 0.7 }));                                    // Glanz auf dem Glas
  const daumen = baueFinger(wO, -142, -96, 52, [150, 112], -0.2, 6);                                                                // Daumen liegt AUF dem Zettel
  const dSpitze = daumen.children[0].children.find((c) => c.userData.glied); dSpitze.rotation.z = 0.35;
  // Schatten von Aces Hand
  wS.add(flaeche(st, chaikin([[-150, 300], [150, 300], [176, -150], [130, -500], [-130, -520], [-215, -360], [-190, -80]], 2), 0x000000, { alpha: 0.2 }));
  // Der Zettel steckt zwischen Daumen (oben) und den Fingern (darunter): seine Mitte liegt vor den Fingerspitzen
  const ZETTEL_LOKAL = [-50 * SK, -480 * SK];
  const dr = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const WEG = [500, 1600];                                                                                                           // Rückzug nach oben rechts (aus dem Bild)
  function zeichne(t = 0, zustand = 'heil', { geben = 1 } = {}) {
    ha.zeichne(t, zustand);
    const g = klemme(geben), da = g < 1 - 1e-6;
    gS.visible = gU.visible = gO.visible = da;
    if (!da) return;
    const k1 = ease(klemme(g / 0.5)), los = ease(klemme((g - 0.5) / 0.12)), k2 = ease(klemme((g - 0.62) / 0.38));
    const C1 = [ha.karte.halter.position.x, ha.karte.halter.position.y], ab = (1 - k1) + k2;                                          // 1 = weit weg, 0 = an der Hand
    const phi = PHI - 0.16 * (1 - k1) + 0.1 * k2 + 0.008 * Math.sin(t * 1.3);
    const q0 = dr(ZETTEL_LOKAL, PHI), q = dr(ZETTEL_LOKAL, phi), wack = 4 * Math.sin(t * 1.7) * (1 - k1);
    const root = [C1[0] - q0[0] + WEG[0] * ab, C1[1] - q0[1] + WEG[1] * ab + wack];
    for (const w of [wU, wO]) { w.position.set(root[0], root[1], 0); w.rotation.z = phi; }
    wS.position.set(root[0] + 30 + 40 * ab, root[1] - 46 - 60 * ab, 0); wS.rotation.z = phi;
    finger.forEach((f, i) => { f.rotation.z = f.userData.rot0 + 0.02 * Math.sin(t * 1.9 + i * 1.4) + (f === daumen ? -0.34 * los : 0); });
    nadel.rotation.z = 2.2 + 0.25 * Math.sin(t * 0.9) + 0.08 * Math.sin(t * 6.1);
    // Zettel: steckt bis zum Ablegen in Aces Fingern und dreht mit der Hand, danach liegt er in Ruffys Hand
    if (g < 0.5) { ha.karte.halter.position.set(root[0] + q[0], root[1] + q[1], 0); ha.karte.halter.rotation.z = phi - PHI; }
    else ha.karte.halter.rotation.z = 0;
  }
  return { zeichne, karte: ha.karte, hand: ha.hand, handAce: wO, mitte: ha.mitte, basis: ha };
}

// =====================================================================================================================
//  RUNDES ERINNERUNGSBILD  (H02 Rouge mit roter Blüte · I06 drei Kinder am Stumpf)
// =====================================================================================================================
/**
 * Rundes Erinnerungsbild: ein eigenes kleines Bild (eigener Ort, eigene Figuren, eigene Kamera) in einem Kreis mit hellem Rand.
 * Kleine Blasen führen vom Kopf der Figur zum Bild. Das Bild ist warm getönt (Erinnerung) und liegt fest am Bildschirm (wie Schrift).
 *   const eb = erinnerungsBild(b, { radius: 300 });                   // in baue(b)
 *   const o2 = legeOrt(eb.sicht, baueOrt, { … });                     // Inhalt in eb.sicht bauen, genau wie in b (legeOrt, figur, gruppe …)
 *   const kind = figur(eb.sicht, erstelleAceKind, { … });
 *   // je Bild: erst das Hauptbild samt Kamera, dann der Inhalt des Erinnerungsbilds, zuletzt eb.zeichne
 *   o2.zeichne(t); ruhe(kind, t, …); fertig(kind); eb.sicht.schaue(x, y, zoom);
 *   eb.zeichne(t, { mitte: [540, 1400], k, zuWelt: kopfPunkt(ace) });
 * Im Kreis ist zu sehen, was in eb.sicht um die Bildmitte liegt: Mitte = Kamerapunkt, Kreisradius = 540 / zoom Weltpixel.
 * zeichne(t, { mitte (Bildpunkt, y nach oben), radius, k 0…1 (Aufgehen: erst die Blasen, dann springt das Bild auf), zu (Bildpunkt) oder zuWelt (Weltpunkt des Hauptbilds) })
 * opt: radius 300 (größter Radius in Bildpixeln), ebene 92 (HUD), rand (Farbe), ton 0…1 (Stärke der warmen Tönung, Standard 0.3).
 * Aufräumen: eb.entferne() im entferne() der Szene (geschieht sonst von selbst, wenn die Szene weggeräumt wird).
 */
export function erinnerungsBild(b, { radius = 300, ebene = 92, rand = 0xfff1d6, ton = 0.3 } = {}) {
  const bu = b.buehne, st = b.stil, SS = bu.SS ?? 1, innen = bu.neueSicht(), N = Math.max(64, Math.round(radius * 2 * SS));
  const rt = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: true, samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  rt.texture.userData.fest = true;
  const kam = new THREE.OrthographicCamera(0, 1080, 1500, 420, -10, 10); kam.position.z = 5; kam.updateMatrixWorld(true);          // Quadrat um die Bildmitte (540, 960)
  const g = new THREE.Group(), gb = new THREE.Group(), R0 = radius;
  b.hudEbene(gb, ebene); b.hudEbene(g, ebene + 0.5);
  g.add(flaeche(st, kreis(8, -12, R0 + 10, 48), 0x000000, { alpha: 0.22, ordnung: 0 }));                                             // weicher Schatten
  g.add(form(st, kreis(0, 0, R0, 64), rand, { ordnung: 1, kontur: 1 }));                                                             // heller Rand mit Tuschekontur
  g.add(flaeche(st, kreis(0, 0, R0 - 15, 64), 0x0d0b10, { ordnung: 3 }));                                                            // feine Innenlinie
  const mat = new THREE.ShaderMaterial({
    uniforms: { t: { value: rt.texture }, randF: { value: new THREE.Color(rand) }, ton: { value: ton } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D t; uniform vec3 randF; uniform float ton; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(t, vUv).rgb;
        float gr = dot(c, vec3(0.3, 0.59, 0.11));
        c = mix(c, gr * vec3(1.2, 1.0, 0.74), ton);                           // warme Tönung
        float r = length(vUv - 0.5) * 2.0;
        c = mix(c, randF, smoothstep(0.7, 1.0, r) * 0.55);                    // zum Rand hin hell
        gl_FragColor = vec4(c, 1.0);
      }`,
    depthTest: false, depthWrite: false, transparent: true,
  });
  const scheibe = new THREE.Mesh(new THREE.CircleGeometry(R0 - 19, 72), mat); scheibe.renderOrder = 4; scheibe.frustumCulled = false; g.add(scheibe);
  const blasen = [0.2, 0.14, 0.09].map((f) => { const o = form(st, kreis(0, 0, R0 * f, 28), rand, { ordnung: 0, kontur: 0.8 }); gb.add(o); return o; });
  let weg = false;
  function entferne() { if (weg) return; weg = true; rt.dispose(); innen.raeume(); }
  const altRaeume = b.raeume.bind(b); b.raeume = () => { entferne(); return altRaeume(); };                                          // räumt mit der Szene auf
  function zeichne(t = 0, { mitte = [540, 1400], radius: r = radius, k = 1, zu = null, zuWelt = null } = {}) {
    if (weg) return;
    const kb = klemme(k), kBild = easeRuck(klemme((kb - 0.3) / 0.7), 1.4);
    g.visible = kBild > 0.001; gb.visible = kb > 0.001;
    if (g.visible) {                                                                                                                  // Inhalt in das eigene Zwischenbild zeichnen
      const ren = bu.renderer, alt = ren.getRenderTarget();
      innen.richte();
      ren.setRenderTarget(rt); ren.setClearColor(innen.hintergrund, 1); ren.clear(true, true, true);
      ren.render(innen.szene, kam);
      ren.setRenderTarget(alt);
    }
    const puls = 1 + 0.012 * Math.sin(t * 1.6), sk = (r / R0) * kBild * puls;
    g.position.set(mitte[0], mitte[1] + 6 * Math.sin(t * 1.1), 0); g.scale.setScalar(Math.max(1e-4, sk));
    const z = zuWelt ? b.zuBild(zuWelt[0], zuWelt[1]) : zu;
    const rJetzt = r * Math.max(0.2, Math.min(1, kBild));                                                                              // Blasen hängen am Rand des Bildes, auch während es aufgeht
    blasen.forEach((o, i) => {
      o.visible = !!z; if (!z) return;
      const d = [z[0] - mitte[0], z[1] - mitte[1]], L = Math.hypot(d[0], d[1]) || 1, n = [d[0] / L, d[1] / L];
      const von = rJetzt + r * 0.15, bis = Math.max(von + r * 0.3, L - r * 0.5), s = von + (bis - von) * [0, 0.58, 1][i];                // 0 = am Bild (groß), 2 = über dem Kopf (klein); endet 0,5 r vor dem Zielpunkt
      const an = ease(klemme((kb - 0.1 * (2 - i)) / 0.2));
      o.position.set(mitte[0] + n[0] * s + 4 * Math.sin(t * 1.3 + i), mitte[1] + n[1] * s + 5 * Math.sin(t * 1.7 + i * 2), 0);
      o.scale.setScalar(Math.max(1e-4, (r / R0) * an));
    });
  }
  return { sicht: innen, zeichne, entferne, gruppe: g, ziel: rt };
}
