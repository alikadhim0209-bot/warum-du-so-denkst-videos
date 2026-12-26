// schiffe_ace_plus.js – die vier Schiffe für den Film aceleben01 im „Stil 3 Tusche Plus“ (25.12.2026). Bauweise wie schiffe_plus.js (dort nichts geändert).
// Alles frei aus Formen gezeichnet. Kein Bild, kein echtes Logo.
//
//   erstelleWhitebeardSchiff(stil, { x, y, massstab, variante, schicht })   Schiff S1: weißes Riesenschiff, der Bug ist ein Walkopf. Gebaut 3450 lang. Film-Massstab 0,30.
//   erstelleFeuerboot(stil, { x, y, massstab, schicht })                     Schiff S2: Aces kleines gelbes Boot mit Feuer-Antrieb. Gebaut 2300 lang (die Flamme reicht bis 1200 weiter nach hinten). Film-Massstab 0,5.
//   erstelleSpadeSchiff(stil, { x, y, massstab, schicht })                   Schiff S3: kleines Piratenschiff, Segel mit Pik, schwarze Flagge. Gebaut 3030 lang (mit Ruder und Bugzier). Film-Massstab 0,78.
//   erstelleKriegsschiff(stil, { x, y, massstab, variante, schicht })        Schiff S4: graublaues Marine-Schiff, Segel mit der Schrift MARINE. Gebaut 4000 lang (mit Bugspriet, Rumpf 3300). Film-Massstab 0,30.
//   Alle geben zurück: { wurzel, zustand, aktualisiere(), punkte() }. Fahrtrichtung nach RECHTS. Ursprung (0,0) liegt H über der Wasserlinie (punkte().wasser = [0, −H]).
//
// OPTIONEN beim Bau:
//   variante 'haupt' (Standard) | 'fern'   nur S1 und S4. 'fern' = einfarbiger Schattenriss für die Ferne (zustand.farbe, zustand.farbeSegel). S4 'fern' hat ein Suchlicht.
//   schicht 'alles' (Standard) | 'hinten' | 'vorn'   Für Figuren AN BORD das Schiff zweimal bauen: 'hinten' auf eine Ebene unter den Figuren (Masten, Segel, Flagge, ferne Bordwand),
//           'vorn' auf eine Ebene über den Figuren (Rumpf, Reling, Aufbauten, Antrieb, Flamme, Wasser). Beide bekommen je Bild denselben zustand (Helfer setzeSchiff).
//
//   strich (Zahl, Standard 1)   Faktor für die Linienbreite. Zeigt man ein Schiff größer als im Film-Massstab, werden sonst die Linien zu dick: strich = Film-Massstab / massstab
//           (z. B. S1 mit massstab 0,7 → strich 0,43). In 'hinten' und 'vorn' denselben Wert geben.
//   In der Bugansicht sitzt das Segelzeichen auf dem vordersten Segel (am Hauptmast wäre es verdeckt).
//
// ZUSTAND (alle): ansicht 'seite' | 'bug', wiegen (Phase, rad; Rumpf schaukelt), wind (Phase; Segel, Flagge), segel 0..1 (eingerollt → gesetzt), flagge (Phase),
//   wasser 1 | 0 (eigenes Wasserband mit Gischt vor dem Rumpf; 0, wenn die Szene eigenes Wasser davor hat, z. B. die vordere Welle von orte/meer.js), wasserFarbe.
//   S1 zusätzlich: auftauchen 0..1 (0 = unter Wasser, nur Schatten und Blasen · 0,5 = der Bug bricht steil durch · 1 = liegt gerade), nass 0..1 (Wasser läuft in Bahnen ab),
//       nassT (Zeit, Bahnen wandern), halbmast 0 | 1 (Flagge tief und schlaff). Bei auftauchen < 1 muss Wasser VOR dem Schiff liegen: wasser 1 mit passender wasserFarbe.
//   S2 zusätzlich: flamme 0..1 (Antrieb), flammeT (Zeit, s), gischt 0..1 (Heckwelle, Spritzer), neigung (Winkel, rad; + = Bug hoch).
//   S3: keine weiteren.
//   S4 zusätzlich: neig (Winkel, rad; + = Bug hoch), bruch 0..1 (Rumpf bricht in zwei Hälften), segelFetzen 0..1 (Segel reißen ein).
//       'fern': suchlicht 0..1, lichtT (Zeit; der Kegel schwenkt), lichtWinkel (fester Winkel in rad statt Schwenk; 0 = nach rechts, 1,57 = nach oben).
//   'bug' gibt es für S1, S3, S4 (Blick von vorn) und einfach für S2. In der Bugansicht zeichnet 'hinten' das ganze Schiff und 'vorn' nur das Wasser.
//
// PUNKTE (punkte() → { name: { p: [x, y], a } } in Schiff-Koordinaten; Welt mit punktWelt(schiff, name)):
//   S1: stand (oben auf dem Walkopf), deck, deckL, deckR, reling (Platz an der Reling vor dem Hauptmast), heck (Dach des Heckaufbaus), mast, nest, flagge, zeichen (Mitte Hauptsegel), wasser
//   S2: stand (Standplatte im Boot, links vom Mast; die nahe Bordwand deckt die Sohlen), deck (= stand), motor (Austritt der Flamme), bug (Bugspitze), mast, flagge, wasser
//   S3: stand (Vordeck am Bug), deck, deckL, deckR (links und rechts vom Mast), reling, heck, kopf (Bugzier), mast, nest, flagge, zeichen, wasser
//   S4: stand (Vordeck am Bug), deck, deckL, deckR, reling, heck, kopf (Bugspriet), mast, nest, flagge, zeichen, wasser
//   In der Bugansicht gibt es nur stand, deck, heck, mast, nest, flagge, zeichen, wasser. Bei auftauchen < 0,03 liegen alle Punkte auf dem Ersatzwert (Deckmitte).
//
// STRICHE: S1 und S4 sind für Film-Massstab 0,30 ausgelegt (Kontur 20 gebaut = 6 im Film), S2 für 0,5 (Kontur 12), S3 für 0,78 (Kontur 8).
// FARBEN: S1 Rumpf weiß 0xf2f0e8 / Schatten 0xb4bccb, Unterwasser 0x4a5a78, Holz 0x8a5a34 und 0xb98850, Segel 0xf0e6cc, Flagge 0x1d1d22, Maul und Auge 0x2c2b33
//   (dieselben Werte wie das Deck N4). S2 Rumpf 0xe8b83a, Kiel 0x8a3a26, Mast 0x9a6a3c, Segel 0xf0e6cc, Metall 0x727985, Flamme 0xe8742a / 0xffc040.
//   S3 Holz 0xb98850, Band 0x2c2b33, Segel 0xf0e6cc, Pik 0x1d1d22, Zier 0xe8742a. S4 Rumpf 0x8c98aa, Band und Segel 0xf4f1ea, Schrift 0x3a6fcf.
import * as THREE from 'three';
import { TuschePlus as Tusche, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel } from './form2d.js';
import { satz, huelle, rot } from './wesen_plus.js';
import { zeichenWhitebeard, ZEICHEN } from './hilf_whitebeard_plus.js';

void Tusche;
let KO = 20, KM = 13, KF = 7;                                     // Strichstärken (Außenkontur, mittlere, feine). strich(k) stellt sie je Schiff ein.
const strich = (k = 1) => { KO = 20 * k; KM = 13 * k; KF = 7 * k; };
const farbMix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const holz = (h) => satz(h, { s: new THREE.Color(h).multiplyScalar(0.55).getHex(), r: new THREE.Color(h).multiplyScalar(0.82).getHex(), l: new THREE.Color(h).multiplyScalar(0.24).getHex(), g: farbMix(h, 0xffffff, 0.5) });
const SEGEL = satz(0xf0e6cc, { s: 0xc4b99c, r: 0xe0d6b8, l: 0x6a5c40, g: 0xffffff });
const MAST = satz(0x9a6a3c, { s: 0x5a3a1c, r: 0x7e5428, l: 0x2e1c0c, g: 0xd8a870 });
const EISEN = satz(0x5a606c, { s: 0x2c2e36, r: 0x44485a, l: 0x101216, g: 0xaab2c0 });
const GOLD = satz(0xe8b83a, { s: 0x9a6a14, r: 0xc89a2a, l: 0x4a3006, g: 0xfff0a0 });
const DECK = satz(0xd8b078, { s: 0x9a7444, r: 0xc09a60, l: 0x5a3e1c, g: 0xf4dcae });
const FLAGGE = satz(0x1d1d22, { s: 0x0c0a10, r: 0x2a2832, l: 0x000000 });
const TAU = 0x3a2a1c, SCHAUM = 0xf4fbff, SCHAUM_S = 0xb4d4e2;
const sh = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const lokal = (G, p, s) => ([u, v]) => G([p[0] + u * s, p[1] + v * s]);
const klemm = (v) => Math.max(0, Math.min(1, v));
const sm = (v, a, b) => { const t = klemm((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const E = (M, u, v, rx, ry = rx, a = 0, n = 22) => ellipse(u, v, rx, ry, a, n).map(M);
const Kv = (M, pts) => kurve(pts).map(M);
/** Leerer Zeichner: nimmt alle Aufrufe an und zeichnet nichts. So rechnet eine Schicht ihre Punkte, ohne die andere Schicht zu malen. */
const NIX = { form: () => 0, flaeche: () => 0, clip: () => 0, _poly: () => 0, linie: () => 0, falte: () => 0, fleck: () => 0, wurf: () => 0 };

/** Zeichenhelfer: balken = Linie mit Tuscherand; zweiton = Farbband im Rumpf mit Schattenstufe. */
function stift(T, k = 1) {
  const balken = (pts, w, farbe, rand = TINTE, kw = KF * 0.9 * k) => { T.linie(pts, w + 2 * kw, rand, { a: 1, e: 1 }); T.linie(pts, w, farbe, { a: 1, e: 1 }); };
  const zweiton = (ref, poly, f, d = 30) => { T.clip(ref, poly, f.s); T.clip(ref, sh(poly, -0.8 * d, 0.6 * d), f.h); };
  return { balken, zweiton };
}

// =====================================================================================================================================
//  Zeichen auf Segel und Flagge. Alle haben die Form zeichen(T, M, r, ref): M bildet Pixel um die Mitte ab (dreht mit dem Schiff), r = Grundgröße, ref = Tuch.
// =====================================================================================================================================
/** Totenkopf mit gekreuzten Knochen (frei stehend, mit Kontur). */
function totenkopf(T, M, r, { knochen = 0xf6f2e6, dunkel = 0x17151c, rand = TINTE } = {}) {
  const kw = Math.max(2.4, r * 0.085), P = (u, v) => M([u * r, v * r]);
  for (const s of [-1, 1]) {
    const a = [-1.55 * s, -1.2], b = [1.55 * s, 0.85], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], kn = [];
    for (const e of [a, b]) for (const d of [-1, 1]) kn.push(E(M, (e[0] + n[0] * 0.17 * d) * r, (e[1] + n[1] * 0.17 * d) * r, r * 0.2, r * 0.2, 0, 14));
    T.flaeche([kapsel(P(a[0], a[1]), P(b[0], b[1]), r * 0.15, r * 0.15, 8), ...kn], { farbe: knochen, kontur: kw, konturFarbe: rand });
  }
  T.flaeche([E(M, 0, r * 0.12, r, r * 0.9, 0, 28), kurve([P(-0.58, -0.2), P(0.58, -0.2), P(0.5, -0.98), P(-0.5, -0.98)])], { farbe: knochen, kontur: kw, konturFarbe: rand });
  for (const s of [-1, 1]) T._poly(E(M, s * r * 0.42, r * 0.1, r * 0.27, r * 0.31, s * 0.2, 18), dunkel);
  T._poly([P(0, -0.12), P(-0.11, -0.36), P(0.11, -0.36)], dunkel);
  T.linie([P(-0.42, -0.62), P(0.42, -0.62)], kw * 0.8, dunkel, { a: 1, e: 1 }); for (const u of [-0.28, -0.1, 0.1, 0.28]) T.linie([P(u, -0.44), P(u, -0.84)], kw * 0.7, dunkel, { a: 1, e: 1 });
}
/** Pik (Spaten-Blatt mit Stiel) in das Tuch ref geschnitten. s = halbe Breite. */
function pik(T, M, s, ref, farbe = 0x1d1d22) {
  T.clip(ref, kurve([[0, 1.3, 1], [-0.5, 0.62], [-1.1, -0.06], [-0.84, -0.8], [-0.2, -0.56], [0, -0.3, 1], [0.2, -0.56], [0.84, -0.8], [1.1, -0.06], [0.5, 0.62]].map(([u, v, e]) => [u * s, v * s, e])).map(M), farbe);
  T.clip(ref, kurve([[0, 0.05, 1], [-0.14, -0.7], [-0.52, -1.3, 1], [0.52, -1.3, 1], [0.14, -0.7]].map(([u, v, e]) => [u * s, v * s, e])).map(M), farbe);
}
/** Strichschrift aus geraden Zügen (nur die Buchstaben, die „MARINE“ braucht). hoehe = Buchstabenhöhe. */
const BUCHST = {
  M: [[[0, 0], [0, 1], [0.5, 0.42], [1, 1], [1, 0]]], A: [[[0, 0], [0.5, 1], [1, 0]], [[0.21, 0.36], [0.79, 0.36]]], R: [[[0, 0], [0, 1], [0.7, 1], [0.95, 0.77], [0.7, 0.52], [0, 0.52]], [[0.45, 0.52], [1, 0]]],
  I: [[[0.5, 0], [0.5, 1]]], N: [[[0, 0], [0, 1], [1, 0], [1, 1]]], E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.5], [0.76, 0.5]]],
};
function schrift(T, M, text, hoehe, farbe, ref) {
  const bw = hoehe * 0.62, ab = hoehe * 0.27, br = (c) => (c === 'I' ? bw * 0.34 : bw), ges = [...text].reduce((s, c) => s + br(c), 0) + ab * (text.length - 1);
  let x = -ges / 2;
  const d = hoehe * 0.17;
  for (const c of text) {
    const w = br(c);
    for (const zug of BUCHST[c] ?? []) {                                    // jede Strecke einzeln, an den Ecken ein runder Punkt (kein Knick-Fehler)
      const q = zug.map(([u, v]) => M([x + u * w, (v - 0.5) * hoehe]));
      for (let i = 1; i < q.length; i++) T.linie([q[i - 1], q[i]], d, farbe, { ref, a: 1, e: 1, n: 1 });
      for (const e of q) T.clip(ref, ellipse(e[0], e[1], d / 2, d / 2, 0, 10), farbe);
    }
    x += w + ab;
  }
}
/** Whitebeards Zeichen aus dem gemeinsamen Helfer. f = Größe (mal r). */
const wbZeichen = (farben, f = 1.5) => (T, M, r, ref) => { const c = M([0, 0]), e = M([1, 0]); zeichenWhitebeard(T, ref, c[0], c[1], r * f, { ...farben, drehung: Math.atan2(e[1] - c[1], e[0] - c[0]) }); };

/** Wehende Flagge an der Stange (a = Mitte der Stangenseite). schlaff 0..1 = hängt durch (Halbmast). */
function flagge(T, a, { laenge = 330, hoch = 210, ph = 0, farbe = FLAGGE, zeichen, k = 1, schlaff = 0 } = {}) {
  const wy = (u) => Math.sin(u * 5.5 - ph) * 24 * u * (1 - 0.6 * schlaff) - schlaff * 0.34 * hoch * u * u, top = [], bot = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; top.push([a[0] + u * laenge, a[1] + hoch / 2 + wy(u)]); bot.push([a[0] + u * laenge, a[1] - hoch / 2 + wy(u) - 14 * u]); }
  const f = T.form([[...top, ...bot.reverse()]], farbe, { kontur: KM * k, d: 14 * k, schraff: false });
  for (const u of [0.3, 0.64]) T.linie([[a[0] + u * laenge, a[1] + hoch / 2 + wy(u) - 16], [a[0] + u * laenge + 16, a[1] - hoch / 2 + wy(u) + 16]], KF * 1.6 * k, farbe.s, { ref: f, a: 0.2, e: 0.2 });
  if (zeichen) { const c = [a[0] + laenge * 0.48, a[1] + wy(0.48) - 4]; zeichen(T, ([u, v]) => [c[0] + u, c[1] + v], hoch * 0.25, f); }
}

/** Rahsegel: hängt an der Rah (yT), wölbt sich im Wind, Falten, Nähte, Zeichen. vorn = Ansicht von vorn. fetzen 0..1 = eingerissen. Rückgabe: Mitte des Zeichens. */
function segelBau(T, G, mx, yT, br, ho, anteil, wind, farbe, zeichen, vorn = false, k = 1, fetzen = 0) {
  const { balken } = stift(T, k);
  if (anteil < 0.15) {
    T.form([kapsel(G([mx - br / 2, yT - 34 * k]), G([mx + br / 2, yT - 34 * k]), 46 * k, 46 * k, 8)], farbe, { kontur: KM * k, d: 16 * k, schraff: false });
    for (let i = 1; i < 7; i++) { const x = mx - br / 2 + i * br / 7; T.linie([G([x, yT + 16 * k]), G([x + 10, yT - 84 * k])], KF * 1.4 * k, TAU, { a: 1, e: 1 }); }
    balken([G([mx - br / 2 - 60 * k, yT + 8]), G([mx + br / 2 + 60 * k, yT + 8])], 26 * k, MAST.h); return G([mx, yT - ho * 0.5]);
  }
  const h = ho * anteil, b = br * (0.11 + 0.03 * Math.sin(wind)), off = (v) => (vorn ? 0 : b * Math.sin(v * 1.45));
  const P = (w, v) => [mx + (w - 0.5) * br * (1 + (vorn ? 0.13 : 0.05) * Math.sin(v * Math.PI)) + off(v), yT - v * h];
  const pts = [];
  for (let i = 0; i <= 8; i++) pts.push(P(i / 8, 0));
  for (let i = 1; i <= 8; i++) pts.push(P(1, i / 8));
  for (let i = 1; i <= 12; i++) { const w = 1 - i / 12, p = P(w, 1), riss = i % 2 && i < 12 ? fetzen * h * (0.16 + 0.44 * (((i * 37) % 10) / 10)) : 0; pts.push([p[0], p[1] + Math.sin(w * Math.PI) * h * 0.1 + Math.sin(w * 12 + wind) * 6 * k + riss]); }
  for (let i = 1; i < 8; i++) pts.push(P(0, 1 - i / 8));
  const ref = T.form([pts.map(G)], farbe, { kontur: KO * 0.8 * k, d: 44 * k });
  for (const w of [0.15, 0.36, 0.6, 0.82]) T.falte(ref, [P(w, 0.02), P(w + 0.02, 0.42), P(w - 0.012, 0.96)].map(G), 30 * k, farbe);
  for (const v of [0.3, 0.64]) T.linie(Array.from({ length: 7 }, (_, i) => P(i / 6, v)).map(G), KF * k, farbe.l, { ref, a: 0.6, e: 0.6 });
  for (let i = 0; i <= 8; i++) { const p = G(P(i / 8, 0.3)); T.linie([[p[0], p[1] + 14 * k], [p[0] + 4 * k, p[1] - 30 * k]], KF * 0.9 * k, farbe.l, { ref, a: 1, e: 0.4 }); }
  const zc = P(0.5, 0.54 - 0.1 * fetzen);
  if (zeichen && anteil > 0.6) zeichen(T, ([u, v]) => G([zc[0] + u, zc[1] + v]), Math.min(br, h) * 0.25, ref);
  if (fetzen > 0.05) for (const [w, v0, v1] of [[0.22, 0.34, 0.62], [0.7, 0.2, 0.5], [0.46, 0.66, 0.9]]) T.linie([P(w, v0), P(w + 0.03, (v0 + v1) / 2), P(w - 0.02, v1)].map(G), KM * 1.5 * k * fetzen, farbe.l, { ref, a: 0.1, e: 0.1 });
  balken([G([mx - br / 2 - 60 * k, yT + 8 * k]), G([mx + br / 2 + 60 * k, yT + 8 * k])], 28 * k, MAST.h, TINTE, KF * 0.9 * k);
  for (let i = 0; i <= 6; i++) { const x = mx - br / 2 + i * br / 6; T.linie([G([x - 6 * k, yT + 26 * k]), G([x + 6 * k, yT - 14 * k])], KF * 1.3 * k, TAU, { a: 1, e: 1 }); }
  return G(zc);
}

/** Mast mit Wanten, Krähennest, Rah, Segel, Flagge. b = Fußpunkt, gibt Punkte zurück. sp = halbe Wantenbreite, fy(x) = Höhe der Wantenfüße. k = Größe (Tiefe in der Bugansicht). */
function mastBau(T, G, m, Z, b, sp, fy, vorn = false, k = 1) {
  const x = b[0], yb = b[1], yt = yb + m.h * k, w0 = (m.dick ?? 30) * k, w1 = w0 * 0.62, yw = yb + m.h * k * 0.82;
  if (m.wanten !== false) for (const s of [-1, 1]) {
    const f = [0, 1, 2].map((i) => [x + s * (sp - i * 64 * k), fy(x + s * (sp - i * 64 * k))]);
    for (let j = 0; j < 9; j++) { const t = 0.22 + j * 0.086; T.linie([G(mix([x, yw], f[0], t)), G(mix([x, yw], f[2], t))], KF * 0.9 * k, TAU, { a: 1, e: 1 }); }
    for (const q of f) T.linie([G([x, yw]), G(q)], KF * 1.4 * k, TAU, { a: 1, e: 1 });
  }
  const mr = T.form([[[x - w0, yb], [x + w0, yb], [x + w1, yt], [x - w1, yt]].map(G)], MAST, { kontur: KM * k, d: 16 * k, schraff: false });
  for (let y = yb + 260 * k; y < yt - 100 * k; y += 380 * k) T.linie([G([x - w0, y]), G([x + w0, y])], KF * 2 * k, MAST.l, { ref: mr, a: 1, e: 1 });
  let zeichen = null;
  if (m.segel) { const [br, ho, y0, f] = m.segel; zeichen = segelBau(T, G, x, yb + (y0 + ho) * k, br * k, ho * k, Z.segel, Z.wind + m.x * 0.01, f ?? SEGEL, m.zeichen, vorn, k, Z.segelFetzen ?? 0); }
  if (m.nest !== false) {
    const yn = yb + m.h * k * 0.84, nr = T.form([[[x - 64 * k, yn], [x + 64 * k, yn], [x + 96 * k, yn + 100 * k], [x - 96 * k, yn + 100 * k]].map(G)], MAST, { kontur: KM * k, d: 14 * k, schraff: false });
    for (const u of [-0.5, 0, 0.5]) T.linie([G([x + u * 64 * k, yn]), G([x + u * 96 * k, yn + 100 * k])], KF * k, MAST.l, { ref: nr, a: 1, e: 1 });
    stift(T, k).balken([G([x - 104 * k, yn + 104 * k]), G([x + 104 * k, yn + 104 * k])], 16 * k, MAST.g);
  }
  let pf = G([x + 160 * k, yt + 150 * k]);
  if (m.flagge) {
    const hoch = (m.flagge.hoch ?? 210) * k, hm = m.haupt ? klemm(Z.halbmast ?? 0) : 0, yf = yt + 40 * k + hoch / 2 - hm * (hoch * 0.5 + 190 * k);
    T.linie([G([x, yt - 20 * k]), G([x, yt + hoch + 60 * k])], 16 * k * (m.stange ?? 1), TINTE, { a: 1, e: 1 });
    flagge(T, G([x + 6 * k, yf]), { ...m.flagge, laenge: (m.flagge.laenge ?? 330) * k, hoch, ph: Z.flagge + Z.wind, k, schlaff: hm });
    T.flaeche([ellipse(...G([x, yt + hoch + 66 * k]), 16 * k, 16 * k, 0, 14)], { farbe: GOLD.h, kontur: KF * k });
    pf = G([x + (m.flagge.laenge ?? 330) * k * 0.5, yf]);
  }
  return { top: G([x, yt]), nest: G([x, yb + m.h * k * 0.84 + 104 * k]), flagge: pf, zeichen };
}

/** Maße des Rumpfs in der Seitenansicht (y ab Wasserlinie). */
function geo(S) {
  const { L, F } = S, bR = S.bug ?? 260, sR = S.heck ?? 220, KB = -110, ue = S.ueber ?? 130;
  const u = (x) => x / (L / 2), sheer = (x) => F + bR * Math.max(0, u(x)) ** 2.4 + sR * Math.max(0, -u(x)) ** 2.4;
  const xb = (t) => L / 2 + ue - (330 + ue) * (1 - t) ** (S.bauch ?? 2.6), xs = (t) => -L / 2 + 190 * (1 - t) ** 2 - 70 * t;
  const YB = sheer(xb(1)), YS = sheer(xs(1)), spant = (x, q) => KB + (sheer(x) - KB) * q;
  const poly = (xa = -1e9, xe = 1e9, zk = 0) => {
    const X0 = Math.max(xa, xs(1)), X1 = Math.min(xe, xb(1)), p = [];
    for (let i = 0; i <= 40; i++) { const x = X0 + (X1 - X0) * i / 40; p.push([x, sheer(x)]); }
    if (xe > 1e8) for (let i = 1; i <= 14; i++) { const t = 1 - i / 14; p.push([xb(t), KB + t * (YB - KB)]); }
    else for (let i = 1; i <= 7; i++) { const q = 1 - i / 7; p.push([xe + (i % 2 ? -zk : zk * 0.5), KB + q * (sheer(xe) - KB)]); }
    if (xa < -1e8) for (let i = 0; i < 12; i++) { const t = i / 12; p.push([xs(t), KB + t * (YS - KB)]); }
    else for (let i = 0; i < 7; i++) { const q = i / 7; p.push([xa + (i % 2 ? zk : -zk * 0.5), KB + q * (sheer(xa) - KB)]); }
    return p;
  };
  return { sheer, xb, xs, KB, YB, YS, spant, poly };
}

/** Seitenansicht (oder eine Hälfte davon: xa..xe für den Bruch). lay = { h, v }: welche Schicht gezeichnet wird. Gibt Punkte zurück. */
function seite(T, Z, S, G, lay, xa = -1e9, xe = 1e9) {
  const Th = lay.h ? T : NIX, Tv = lay.v ? T : NIX, bq = S.bq ?? 1, dq = S.dq ?? 1;
  const g = geo(S), { L, F } = S, { sheer, xb, xs, KB, YB, YS, spant } = g, { balken, zweiton } = stift(Tv), drin = (x) => x >= xa && x <= xe;
  const heckDa = xa < -1e8, bugDa = xe > 1e8, SC = S.SC ?? 0, FC = S.FC ?? 0, xH = S.xH ?? -L * 0.2, xV = S.xV ?? L * 0.27, zier = S.zier ?? GOLD, pt = {};
  const oben = (x) => sheer(x) + (x < xH ? SC : x > xV ? FC : 0);
  // ---------- Schicht hinten: Ruder, Stage, Masten, Segel, Flagge, ferne Bordwand
  if (heckDa) Th.form([[[xs(0) + 40, KB + 20], [xs(0) - 170, KB + 10], [xs(0.42) - 150, KB + 0.42 * (YS - KB)], [xs(0.42) + 20, KB + 0.42 * (YS - KB)]].map(G)], S.hull, { kontur: KM, d: 12, schraff: false });
  const ms = S.masten.filter((m) => drin(m.x)).sort((a, b) => a.x - b.x), fuss = (m) => [m.x, m.fuss ?? sheer(m.x) - 30], spitze = (m) => [m.x, fuss(m)[1] + m.h * 0.84];
  if (ms.length && !S.ohneStage) {
    const kette = [...(heckDa ? [[xs(1) + 30, YS + SC]] : []), ...ms.map(spitze), ...(bugDa ? [S.stagBug ? S.stagBug(g) : [xb(1) - 30, YB + FC * 0.5]] : [])];
    for (let i = 1; i < kette.length; i++) Th.linie([G(kette[i - 1]), G(mix(kette[i - 1], kette[i], 0.5).map((v, j) => v - (j ? 40 : 0))), G(kette[i])], KF * 1.2, TAU, { a: 1, e: 1 });
  }
  for (const m of ms) {
    const r = mastBau(Th, G, m, Z, fuss(m), m.h * 0.2 + 130, (x) => oben(x) + 20);
    if (m.haupt || !pt.mast) { pt.mast = { p: r.top }; pt.nest = { p: r.nest }; pt.flagge = { p: r.flagge }; if (r.zeichen) pt.zeichen = { p: r.zeichen }; }
  }
  if (S.hinter) S.hinter(Th, Z, S, G, g, drin);
  if (S.innen) {
    const x0 = Math.max(xH, xa) - 20, x1 = Math.min(xV, xe) + 20, n = 12, ob = [], un = [];
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; ob.push([x, sheer(x) + 168]); un.push([x, sheer(x) - 40]); }
    const r = Th.form([[...ob, ...un.reverse()].map(G)], S.innen, { kontur: KM, d: 14 * dq, schraff: false });
    for (let x = x0 + 70; x < x1 - 20; x += 150) Th.linie([G([x, sheer(x) - 30]), G([x + 6, sheer(x) + 160])], KF, S.innen.l, { ref: r, a: 1, e: 1 });
    stift(Th).balken(ob.filter((_, i) => i % 3 === 0).map(G), 18 * bq, zier.s);
  }
  // ---------- Schicht vorn: Rumpf, Bänder, Luken, Aufbauten, Reling, Galionsfigur
  const zus = bugDa && S.rumpfZusatz ? S.rumpfZusatz(g).map((p) => p.map(G)) : [];
  const hu = Tv.form([g.poly(xa, xe, 46).map(G), ...zus], S.hull, { kontur: KO, d: 46 * dq });
  const linBis = S.linBis ?? L / 2 + 240, plankeBis = S.plankeBis ?? linBis;
  const lin = (q, x0 = -L / 2 - 140, x1 = linBis, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return G([x, spant(x, q)]); });
  const bandPoly = (q0, q1) => [...lin(q0), ...lin(q1).reverse()];
  for (const q of [0.1, 0.3, 0.4, 0.5, 0.6]) Tv.linie(lin(q, undefined, plankeBis, 10), KF, S.hull.l, { ref: hu, a: 1, e: 1, n: 5 });
  for (let i = 0; i < 16; i++) { const x = -L * 0.44 + ((i * 577) % 1000) / 1000 * (plankeBis + L * 0.44 - 60), q = [0.1, 0.3, 0.4, 0.5][i % 4]; Tv.linie([G([x, spant(x, q)]), G([x, spant(x, q + 0.1)])], KF, S.hull.l, { ref: hu, a: 1, e: 1 }); }
  if (S.unten) zweiton(hu, bandPoly(-0.3, 0.2), S.unten, 30 * dq);
  if (S.band) { zweiton(hu, bandPoly(0.7, 1.3), S.band, 30 * dq); for (const q of [0.8, 0.9]) Tv.linie(lin(q, undefined, plankeBis, 10), KF, S.band.l, { ref: hu, a: 1, e: 1, n: 5 }); }
  if (S.muster) S.muster(Tv, hu, G, g, drin, Z);
  for (const q of [0.2, 0.7]) Tv.linie(lin(q, undefined, plankeBis, 10), KF * 2.4, (S.leiste ?? S.hull).l, { ref: hu, a: 1, e: 1, n: 5 });
  Tv.linie(lin(0.94, -L / 2, L * 0.15, 8), 14 * bq, (S.band ?? S.hull).g, { ref: hu, a: 0.2, e: 0.2, n: 5 });
  const nL = S.luken ?? 0, [lx0, lx1] = S.lukenX ?? [-L * 0.34, L * 0.3], lg = S.lukenGr ?? 1;
  for (let i = 0; i < nL; i++) {
    const x = lx0 + i * (lx1 - lx0) / Math.max(1, nL - 1); if (!drin(x)) continue; const c = G([x, spant(x, S.lukenQ ?? 0.48)]);
    if (S.lukenArt === 'rund') { Tv.flaeche([ellipse(c[0], c[1], 46 * lg, 46 * lg, 0, 20)], { farbe: 0x8fc4dc, kontur: 14 * bq, konturFarbe: zier.l }); Tv._poly(ellipse(c[0] - 14 * lg, c[1] + 14 * lg, 14 * lg, 10 * lg, 0.6, 10), 0xe8f6ff); }
    else {
      Tv.flaeche([[[c[0] - 54 * lg, c[1] - 50 * lg], [c[0] + 54 * lg, c[1] - 50 * lg], [c[0] + 54 * lg, c[1] + 50 * lg], [c[0] - 54 * lg, c[1] + 50 * lg]]], { farbe: 0x241a1c, kontur: 12 * bq, konturFarbe: zier.h });
      if (S.kanonen) { Tv.flaeche([ellipse(c[0] + 8, c[1], 36, 36, 0, 16)], { farbe: EISEN.h, kontur: 8 * bq }); Tv._poly(ellipse(c[0] + 14, c[1], 17, 17, 0, 12), 0x0a0a0c); }
    }
  }
  if ((Z.nass ?? 0) > 0.02) {                                              // Wasser läuft in Bahnen am Rumpf ab
    const na = klemm(Z.nass), nT = Z.nassT ?? 0, x1 = S.linBis ?? L / 2;
    for (let i = 0; i < 22; i++) {
      const x = -L * 0.48 + ((i * 389) % 1000) / 1000 * (x1 + L * 0.48), ph = (i * 0.37 + nT * 0.55) % 1, q0 = 1.05 - ph * 0.5, len = (0.22 + 0.3 * (((i * 53) % 10) / 10)) * na;
      if (!drin(x)) continue;
      Tv.linie([G([x, spant(x, q0)]), G([x + 8, spant(x, q0 - len * 0.5)]), G([x - 4, spant(x, q0 - len)])], (10 + (i % 3) * 5) * (KO / 20), 0xcfe6f4, { ref: hu, a: 0.3, e: 0.9, alpha: 0.85 });
      if (i % 3 === 0) Tv._poly(ellipse(...G([x - 4, spant(x, q0 - len) - 26]), 9 * (KO / 20), 15 * (KO / 20), 0, 10), 0xcfe6f4, { ref: hu });
    }
  }
  // Aufbauten: Heck und Vordeck
  const aufbau = (x0, x1, h0, h1, f, nF, rund) => {
    const top = (x) => sheer(x) + h0 + (h1 - h0) * (x - x0) / (x1 - x0), bas = Array.from({ length: 9 }, (_, i) => { const x = x0 + (x1 - x0) * i / 8; return [x, sheer(x) - 6]; });
    const r = Tv.form([[...bas, [x1, top(x1)], [x0 - (x0 < 0 ? 40 : 0), top(x0)]].map(G)], f, { kontur: KO, d: 34 * dq });
    for (const q of [0.34, 0.68]) Tv.linie([x0 - 40, (x0 + x1) / 2, x1].map((x) => G([x, sheer(x) + (top(x) - sheer(x)) * q])), KF, f.l, { ref: r, a: 1, e: 1 });
    for (let i = 0; i < nF; i++) {
      const x = x0 + (x1 - x0) * (i + 0.7) / (nF + 0.4), y = sheer(x) + (top(x) - sheer(x)) * 0.5, c = G([x, y]), w = 60, hh = Math.min(96, (top(x) - sheer(x)) * 0.3);
      if (rund) { Tv.flaeche([ellipse(c[0], c[1], 50, 50, 0, 18)], { farbe: 0x8fc4dc, kontur: 14 * bq, konturFarbe: zier.l }); Tv._poly(ellipse(c[0] - 14, c[1] + 14, 14, 10, 0.6, 10), 0xe8f6ff); continue; }
      Tv.flaeche([kurve([[c[0] - w, c[1] - hh, 1], [c[0] + w, c[1] - hh, 1], [c[0] + w, c[1] + hh * 0.5], [c[0], c[1] + hh * 1.1], [c[0] - w, c[1] + hh * 0.5]])], { farbe: 0xffe08a, kontur: 14 * bq, konturFarbe: zier.l });
      Tv.linie([[c[0], c[1] - hh], [c[0], c[1] + hh * 1.05]], KF * 1.2, zier.l, { a: 1, e: 1 }); Tv.linie([[c[0] - w, c[1] - hh * 0.1], [c[0] + w, c[1] - hh * 0.1]], KF * 1.2, zier.l, { a: 1, e: 1 });
    }
    balken([x0 - 40, (x0 + x1) / 2, x1 + 10].map((x) => G([x, top(x)])), 26 * bq, zier.h);
    for (let x = x0 + 30; x < x1 - 10; x += 96) Tv.linie([G([x, top(x) + 10]), G([x, top(x) + 118])], 15 * bq, zier.l, { a: 1, e: 1 });
    balken([x0 - 30, x1].map((x) => G([x, top(x) + 122])), 16 * bq, zier.h);
  };
  if (S.vorAufbau) S.vorAufbau(Tv, Z, S, G, g, drin);
  if (SC && heckDa) {
    aufbau(xs(1) - 10, xH, SC * 1.1, SC, S.aufbau ?? S.hull, S.fenster ?? 3, false);
    const lp = [xs(1) - 30, YS + SC * 1.1]; Tv.linie([G(lp), G([lp[0] - 30, lp[1] + 190])], 12 * bq, TINTE, { a: 1, e: 1 });
    Tv.flaeche([kurve([[lp[0] - 62, lp[1] + 190], [lp[0], lp[1] + 190], [lp[0] + 6, lp[1] + 286], [lp[0] - 30, lp[1] + 318], [lp[0] - 66, lp[1] + 286]].map(G))], { farbe: 0xffd860, kontur: KM, konturFarbe: 0x3a2a10 });
  }
  if (FC && bugDa) aufbau(xV, xb(1) - 130, FC, FC, S.aufbau ?? S.hull, S.fensterVorn ?? 1, S.fensterRund ?? true);
  // Reling mittschiffs und Schandeckel
  for (let x = Math.max(xH, xa) + 50; x < Math.min(xV, xe) - 10; x += 100) Tv.linie([G([x, sheer(x)]), G([x, sheer(x) + 132])], 15 * bq, zier.l, { a: 1, e: 1 });
  if (Math.min(xV, xe) - Math.max(xH, xa) > 200) balken([Math.max(xH, xa), (Math.max(xH, xa) + Math.min(xV, xe)) / 2, Math.min(xV, xe)].map((x) => G([x, sheer(x) + 136])), 16 * bq, zier.h);
  { const x0 = Math.max(xa, xs(1) - 6), x1 = Math.min(xe, S.deckBis ?? xb(1) + 6); balken(Array.from({ length: 9 }, (_, i) => { const x = x0 + (x1 - x0) * i / 8; return G([x, sheer(x)]); }), 26 * bq, zier.h); }
  if (S.extra) S.extra(Tv, Z, S, G, g, drin);
  if (bugDa && S.kopf) { const kp = [xb(1) - 10, YB - 10], s = S.kopfGr ?? 2; pt.kopf = { p: S.kopf(Tv, lokal(G, kp, s), Z) ?? G(kp) }; }
  if (bugDa) pt.stand = { p: G(S.stand ? S.stand(g) : [xb(1) - 300, sheer(xb(1) - 300) + FC + 14]) };
  if (drin(0)) { pt.deck = { p: G([S.deckX ?? 0, sheer(S.deckX ?? 0) + 12]) }; pt.reling = { p: G([S.relingX ?? L * 0.12, sheer(S.relingX ?? L * 0.12) + 12]) }; }
  if (drin(-L * 0.12)) pt.deckL = { p: G([S.deckLX ?? -L * 0.12, sheer(S.deckLX ?? -L * 0.12) + 12]) };
  if (drin(L * 0.17)) pt.deckR = { p: G([S.deckRX ?? L * 0.17, sheer(S.deckRX ?? L * 0.17) + 12]) };
  if (heckDa) pt.heck = { p: G([-L * 0.36, sheer(-L * 0.36) + SC * 1.05 + 14]) };
  return pt;
}

/** Wasserband mit Gischt vor dem Rumpf. W = Abbildung ohne Schaukeln. tief = wie weit das Band nach unten reicht. */
function wasserBand(T, Z, W, x0, x1, bugX, k = 1, tief = 330, schaum = true) {
  if (!(Z.wasser > 0)) return;
  const top = [], n = 28; for (let i = 0; i <= n; i++) { const x = x0 - 500 * k + (x1 - x0 + 1000 * k) * i / n; top.push(W([x, 4 * k + Math.sin(x * 0.006 / k + Z.wiegen * 1.3) * 14 * k])); }
  T._poly([...top, W([x1 + 500 * k, -tief * k]), W([x0 - 500 * k, -tief * k])], Z.wasserFarbe ?? 0x5f95b4);
  if (!schaum) return;
  const lumps = []; for (let x = x0 + 60 * k; x < x1 - 40 * k; x += 235 * k) lumps.push(ellipse(...W([x, 6 * k + Math.sin(x * 0.01 + Z.wiegen) * 8 * k]), 150 * k, (30 + (Math.round(x) % 3) * 8) * k, 0, 16));
  if (bugX != null) lumps.push(ellipse(...W([bugX - 60 * k, 30 * k]), 210 * k, 70 * k, 0.12, 18), ellipse(...W([bugX + 120 * k, 14 * k]), 150 * k, 44 * k, 0, 16), ellipse(...W([bugX - 250 * k, 16 * k]), 170 * k, 50 * k, 0, 16));
  if (lumps.length) T.flaeche(lumps, { farbe: SCHAUM, kontur: KM * 0.8, schatten: SCHAUM_S, d: 16 * k, schraff: false });
}

/** Ansicht von vorn, leicht von oben: Masten/Segel hinten, breiter Mittelrumpf, Vordeck, Bug mit Steven und Planken, Galionsfigur von vorn, Bugwelle. */
function bugSicht(T, Z, S, G, W, lay) {
  const Th = lay.h ? T : NIX, Tv = lay.v ? T : NIX, bq = S.bq ?? 1, dq = S.dq ?? 1;
  const { balken, zweiton } = stift(Th), { L, F } = S, b = S.breite ?? L * 0.2, bR = S.bug ?? 260, FC = S.FC ?? 0, SC = S.SC ?? 0, zier = S.zier ?? GOLD, pt = {};
  const YT = F + bR * 0.8 + FC * 0.6, dip = 130, B2 = b * 1.2, YM = F + 60;
  const ms = [...S.masten].sort((a, c) => a.x - c.x);                    // Masten von hinten nach vorn
  { const h = ms.findIndex((m) => m.haupt && m.zeichen), v = ms.length - 1;   // Zeichen aufs vorderste Segel: am Hauptmast würde es verdeckt
    if (h >= 0 && h < v && ms[v].segel) { ms[v] = { ...ms[v], zeichen: ms[h].zeichen }; ms[h] = { ...ms[h], zeichen: null }; } }
  ms.forEach((m, i) => {
    const fd = ms.length > 1 ? 0.76 + 0.24 * i / (ms.length - 1) : 1, x = (ms.length > 1 ? (i - (ms.length - 1) / 2) * -90 : 0), yb = m.fuss != null ? m.fuss * 0.9 : YM - 40 + (1 - fd) * 260;
    const r = mastBau(Th, G, m, Z, [x, yb], B2 * 0.92 * fd, () => YM + 20, true, fd);
    if (m.haupt || !pt.mast) { pt.mast = { p: r.top }; pt.nest = { p: r.nest }; pt.flagge = { p: r.flagge }; }
    if (r.zeichen && (m.zeichen || !pt.zeichen)) pt.zeichen = { p: r.zeichen };
  });
  if (SC) {                                                             // Heckaufbau: Kajütenwand mit Tür und Fenstern
    const w = B2 * 0.8, y0 = YM - 20, y1 = YM + SC * 0.9, f = S.aufbau ?? S.hull, r = Th.form([[[-w, y0], [w, y0], [w, y1], [-w, y1]].map(G)], f, { kontur: KM, d: 22 * dq });
    Th.linie([G([-w, (y0 + y1) / 2]), G([w, (y0 + y1) / 2])], KF, f.l, { ref: r, a: 1, e: 1 });
    Th.flaeche([kurve([[-70, y0 + 10, 1], [70, y0 + 10, 1], [70, y1 - 110], [0, y1 - 60], [-70, y1 - 110]].map(G))], { farbe: holz(0x6a4424).h, kontur: 12 * bq, konturFarbe: zier.l }); Th._poly(ellipse(...G([0, y1 - 150]), 26, 26, 0, 14), 0x8fc4dc);
    for (const s of [-1, 1]) Th.flaeche([ellipse(...G([s * w * 0.6, (y0 + y1) / 2 + 20]), 44, 44, 0, 16)], { farbe: 0xffe08a, kontur: 12 * bq, konturFarbe: zier.l });
    balken([G([-w - 30, y1]), G([w + 30, y1])], 24 * bq, zier.h);
  }
  // Mittelschiff (breiter, dahinter, dunkler)
  const fern = satz(S.hull.r, { s: S.hull.s, r: S.hull.s, l: S.hull.l, g: S.hull.h });
  const mi = Th.form([kurve([[-B2, YM, 1], [B2, YM, 1], [B2 * 0.95, F * 0.4], [B2 * 0.68, 0], [b * 0.3, -90], [-b * 0.3, -90], [-B2 * 0.68, 0], [-B2 * 0.95, F * 0.4]]).map(G)], fern, { kontur: KO, d: 30 * dq });
  for (const q of [0.25, 0.5, 0.75]) Th.linie([G([-B2, YM * q]), G([B2, YM * q])], KF, fern.l, { ref: mi, a: 1, e: 1 });
  for (let i = -6; i <= 6; i++) Th.linie([G([i * B2 / 6.4, YM]), G([i * B2 / 6.4, YM + 120])], 13 * bq, zier.l, { a: 1, e: 1 });
  balken([G([-B2 - 10, YM]), G([B2 + 10, YM])], 22 * bq, zier.h); balken([G([-B2, YM + 124]), G([B2, YM + 124])], 14 * bq, zier.h);
  if (S.bugVorn) pt.stand = { p: S.bugVorn(Th, Z, S, G, { b, B2, YM, YT }) };
  else {
    // Vordeck (von oben sichtbar)
    const bogen = [[-b, YT], [-b * 0.6, YT - dip * 0.62], [0, YT - dip], [b * 0.6, YT - dip * 0.62], [b, YT]];
    const dk = Th.form([kurve([[-b, YT, 1], [-b * 0.6, YT + 40], [0, YT + 52], [b * 0.6, YT + 40], [b, YT, 1], [b * 0.6, YT - dip * 0.62], [0, YT - dip], [-b * 0.6, YT - dip * 0.62]]).map(G)], S.deckF ?? DECK, { kontur: KM, d: 18 * dq, schraff: false });
    for (let i = -4; i <= 4; i++) Th.linie([G([i * b / 4.6, YT + 60]), G([i * b / 5.6, YT - dip - 10])], KF, (S.deckF ?? DECK).l, { ref: dk, a: 1, e: 1 });
    for (let i = -5; i <= 5; i++) { const x = i * b / 5.4, y = YT + 44 - Math.abs(i) * 8; Th.linie([G([x, y]), G([x, y + 96])], 13 * bq, zier.l, { a: 1, e: 1 }); }
    balken([[-b, YT + 100], [-b * 0.5, YT + 138], [0, YT + 150], [b * 0.5, YT + 138], [b, YT + 100]].map(G), 14 * bq, zier.h);
    // Bug
    const bu = Th.form([kurve([[-b, YT, 1], ...bogen.slice(1, 4), [b, YT, 1], [b * 0.97, F * 0.62], [b * 0.72, F * 0.14], [b * 0.27, -70], [0, -112], [-b * 0.27, -70], [-b * 0.72, F * 0.14], [-b * 0.97, F * 0.62]]).map(G)], S.hull, { kontur: KO, d: 44 * dq });
    const yq = (q) => -112 + q * (YT - dip + 112), planke = (q, s) => [[0, yq(q)], [s * b * 0.5, yq(q) + (dip * q + 30) * 0.5], [s * b * 1.06, yq(q) + dip * q + 30]].map(G);
    const feld = (q0, q1) => [...planke(q0, -1).reverse(), ...planke(q0, 1).slice(1), ...planke(q1, 1).reverse(), ...planke(q1, -1).slice(1)];
    for (const q of [0.12, 0.32, 0.42, 0.52, 0.62]) for (const s of [-1, 1]) Th.linie(planke(q, s), KF, S.hull.l, { ref: bu, a: 1, e: 1 });
    if (S.unten) zweiton(bu, feld(-0.4, 0.22), S.unten, 28 * dq);
    if (S.band) { zweiton(bu, feld(0.72, 1.5), S.band, 28 * dq); for (const q of [0.82, 0.92]) for (const s of [-1, 1]) Th.linie(planke(q, s), KF, S.band.l, { ref: bu, a: 1, e: 1 }); }
    for (const q of [0.22, 0.72]) for (const s of [-1, 1]) Th.linie(planke(q, s), KF * 2.4, (S.leiste ?? S.hull).l, { ref: bu, a: 1, e: 1 });
    if (S.bugMuster) S.bugMuster(Th, bu, G, { b, YT, dip });
    for (const s of [-1, 1]) Th._poly(ellipse(...G([s * b * 0.42, YT - dip * 0.62 - 150]), 34 * bq, 24 * bq, 0, 14), 0x1a1214);
    { const a = G([b * 0.42, YT - dip * 0.62 - 150]), q = bq; balken([a, [a[0] + 6 * q, a[1] - 190 * q]], 22 * q, EISEN.h); balken([[a[0] - 74 * q, a[1] - 150 * q], [a[0] - 40 * q, a[1] - 206 * q], [a[0] + 6 * q, a[1] - 220 * q], [a[0] + 52 * q, a[1] - 206 * q], [a[0] + 86 * q, a[1] - 150 * q]], 20 * q, EISEN.h); balken([[a[0] - 40 * q, a[1] - 40 * q], [a[0] + 52 * q, a[1] - 40 * q]], 16 * q, EISEN.h); }
    balken([G([0, YT - dip + 6]), G([0, -100])], 46 * bq, (S.leiste ?? S.hull).s);
    balken(kurve(bogen, false, 5).map(G), 28 * bq, zier.h);
    if (S.kopfVorn) { const kp = [0, YT - dip + 10]; pt.kopf = { p: S.kopfVorn(Th, lokal(G, kp, (S.kopfGr ?? 2) * 1.05), Z) ?? G(kp) }; }
    pt.stand = { p: G([-b * 0.46, YT - 26]) };
  }
  // Bugwelle und Wasser
  if (Z.wasser > 0) {
    const top = [], tief = (Z.auftauchen ?? 1) < 1 ? 4200 : 330; for (let i = 0; i <= 24; i++) { const x = -B2 * 2 + B2 * 4 * i / 24; top.push(W([x, 4 + Math.sin(x * 0.006 + Z.wiegen * 1.3) * 14])); }
    Tv._poly([...top, W([B2 * 2, -tief]), W([-B2 * 2, -tief])], Z.wasserFarbe ?? 0x5f95b4);
  }
  const wl = [ellipse(...W([0, 0]), 200, 80, 0, 18)]; for (const s of [-1, 1]) for (const [x, y, rx, ry] of [[230, 34, 200, 64], [470, 56, 190, 56], [700, 50, 170, 44], [900, 26, 150, 34]]) wl.push(ellipse(...W([s * x * b / 600, y]), rx * b / 600, ry, s * 0.16, 16));
  Tv.flaeche(wl, { farbe: SCHAUM, kontur: KM * 0.8, schatten: SCHAUM_S, d: 18 * dq, schraff: false });
  pt.deck = { p: G([0, YT + 10]) }; pt.heck = { p: G([0, YM + SC * 0.9 + 14]) };
  return pt;
}

/** Schattenriss für die Ferne: Rumpf, Aufbauten, Masten in einer Farbe, Segel etwas heller. Keine Konturen. */
function fernBild(T, Z, S, G) {
  const g = geo(S), { sheer, xs, xb, YS } = g, L = S.L, SC = S.SC ?? 0, FC = S.FC ?? 0, xH = S.xH ?? -L * 0.2, xV = S.xV ?? L * 0.27, f = Z.farbe ?? S.fern ?? 0x46546e, f2 = Z.farbeSegel ?? farbMix(f, 0xffffff, 0.3), pt = {};
  for (const m of [...S.masten].sort((a, b) => a.x - b.x)) {
    const x = m.x, yb = sheer(x) - 30, yt = yb + m.h;
    T._poly([[x - 20, yb], [x + 20, yb], [x + 12, yt], [x - 12, yt]].map(G), f);
    if (m.nest !== false) T._poly([[x - 70, yb + m.h * 0.84], [x + 70, yb + m.h * 0.84], [x + 100, yb + m.h * 0.84 + 100], [x - 100, yb + m.h * 0.84 + 100]].map(G), f);
    if (m.segel) {
      const [br, ho, y0] = m.segel, yT = yb + y0 + ho, h = ho * Math.max(0.12, Z.segel), bl = br * 0.1 * klemm(Z.segel * 2);
      T._poly(kurve([[x - br / 2, yT, 1], [x + br / 2, yT, 1], [x + br / 2 + bl, yT - h * 0.5], [x + br / 2 + bl * 0.5, yT - h, 1], [x, yT - h * 1.07], [x - br / 2 + bl * 0.5, yT - h, 1], [x - br / 2 + bl, yT - h * 0.5]]).map(G), f2);
      T._poly([[x - br / 2 - 50, yT - 12], [x + br / 2 + 50, yT - 12], [x + br / 2 + 50, yT + 22], [x - br / 2 - 50, yT + 22]].map(G), f);
    }
    if (m.flagge) {
      const hoch = m.flagge.hoch ?? 210, la = m.flagge.laenge ?? 330, w = Math.sin(Z.flagge + Z.wind) * 26, hm = m.haupt ? klemm(Z.halbmast ?? 0) : 0, y = yt + 40 - hm * (hoch * 0.5 + 190);
      T._poly([[x - 7, yt - 20], [x + 7, yt - 20], [x + 7, yt + hoch + 60], [x - 7, yt + hoch + 60]].map(G), f);
      T._poly([G([x, y]), G([x + la * 0.5, y + w * 0.5]), G([x + la, y - w]), G([x + la, y + hoch - w]), G([x + la * 0.5, y + hoch + w * 0.5]), G([x, y + hoch])], f);
    }
    if (m.haupt || !pt.mast) { pt.mast = { p: G([x, yt]) }; pt.nest = { p: G([x, yb + m.h * 0.84 + 104]) }; pt.flagge = { p: G([x + 160, yt + 150]) }; }
  }
  T._poly(g.poly().map(G), f);
  T._poly([[xs(0) + 40, -90], [xs(0) - 170, -100], [xs(0.42) - 150, -110 + 0.42 * (YS + 110)], [xs(0.42) + 20, -110 + 0.42 * (YS + 110)]].map(G), f);
  if (S.rumpfZusatz) for (const p of S.rumpfZusatz(g)) T._poly(p.map(G), f);
  if (SC) T._poly([[xs(1) - 50, YS + SC * 1.1 + 120], [xH, sheer(xH) + SC + 120], [xH, sheer(xH) - 200], [xs(1) + 60, YS - 200]].map(G), f);
  if (FC) T._poly([[xV, sheer(xV) + FC + 120], [xb(1) - 130, sheer(xb(1) - 130) + FC + 120], [xb(1) - 130, sheer(xb(1) - 130) - 200], [xV, sheer(xV) - 200]].map(G), f);
  { const x0 = xH, x1 = xV, n = 8, ob = [], un = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; ob.push([x, sheer(x) + 120]); un.push([x, sheer(x) - 20]); } T._poly([...ob, ...un.reverse()].map(G), f); }
  if (S.fernExtra) S.fernExtra(T, Z, S, G, g, pt, f);
  pt.stand = { p: G(S.stand ? S.stand(g) : [xb(1) - 300, sheer(xb(1) - 300) + FC + 14]) }; pt.deck = { p: G([0, S.F + 12]) }; pt.heck = { p: G([-L * 0.36, sheer(-L * 0.36) + SC * 1.05 + 14]) };
  return pt;
}

/** Gemeinsame Schiffshülle. spec = { name, L, H (Wasserlinie bei −H), F (Freibord), bug, heck, SC, FC, hull, band, unten, zier, aufbau, masten, luken, kopf, extra … }. */
function schiff(stil, o, spec) {
  const Z = { ansicht: 'seite', wiegen: 0, wind: 0, segel: 1, flagge: 0, wasser: 1, wasserFarbe: 0x5f95b4, ...(spec.zustand || {}) };
  const schicht = o.schicht ?? 'alles', lay = { h: schicht !== 'vorn', v: schicht !== 'hinten' }, fern = o.variante === 'fern';
  const fig = huelle(stil, spec.name, o, Z, (T, Z, fig) => {
    strich((spec.k ?? 1) * (o.strich ?? 1));
    const g = geo(spec), bugA = Z.ansicht === 'bug', au = spec.tauchen ? klemm(Z.auftauchen ?? 1) : 1, W = ([x, y]) => [x, y - spec.H];
    const wg = Math.sin(Z.wiegen) * 0.045 + (Z.neig ?? 0), hub = Math.cos(Z.wiegen * 1.3) * 14;
    // Auftauchen: von der Seite dreht das Schiff um das Heck (Bug zuerst), von vorn steigt es hoch und springt kurz über die Wasserlinie.
    const aw = bugA || au >= 1 ? 0 : 0.62 * (1 - sm(au, 0.4, 1)), ap = [g.xs(1) + 300, 0], adx = bugA ? 0 : -(1 - sm(au, 0, 1)) * 500;
    const tiefe = (e) => (1 - Math.min(1, au / e)) ** 2;                      // 1 = ganz unten, 0 = oben; steigt erst schnell, dann langsam
    const ady = au >= 1 ? 0 : bugA ? -3300 * tiefe(0.8) + Math.sin(Math.PI * klemm((au - 0.6) / 0.4)) * 220 : -3300 * tiefe(0.9);
    const G = ([x, y]) => { let p = [x, y]; if (au < 1) { const r = rot([x - ap[0], y - ap[1]], aw); p = [r[0] + ap[0] + adx, r[1] + ap[1] + ady]; } const q = rot(p, wg); return [q[0], q[1] - spec.H + hub]; };
    let pt = {};
    if (fern) pt = fernBild(T, Z, spec, G);
    else if (au < 0.03) { pt = {}; if (lay.v) { const b2 = (spec.breite ?? spec.L * 0.2) * 2.4; wasserBand(T, Z, W, bugA ? -b2 + 500 : g.xs(0.1), bugA ? b2 - 500 : spec.linBis ?? g.xb(0.1), null, 1, 4200, false); } }
    else if (bugA) pt = bugSicht(T, Z, spec, G, W, lay);
    else {
      const br = Z.bruch ?? 0;
      if (br > 0.02) {
        const bx = spec.bruchX ?? -150, a = br * 0.3, halb = (w, dx) => (p) => { const q = rot([p[0] - bx, p[1]], w); return G([q[0] + bx + dx, q[1] - br * 170]); };
        const p1 = seite(T, Z, spec, halb(-a, -br * 120), lay, -1e9, bx), p2 = seite(T, Z, spec, halb(a, br * 120), lay, bx, 1e9); pt = { ...p1, ...p2 };
        if (lay.v) for (let i = 0; i < 11; i++) {
          const w = i * 2.4 + br * 2, c = G([bx + Math.cos(i * 1.9) * (70 + br * 330), 120 + i * 62 + br * (140 + (i % 4) * 70)]), l = 90 + (i % 3) * 46, f = i % 3 === 0 ? (spec.band ?? spec.hull) : spec.hull;
          T.form([[[-l, -16], [l * 0.7, -22], [l, 10], [-l * 0.8, 20]].map(([u, v]) => { const q = rot([u, v], w); return [c[0] + q[0], c[1] + q[1]]; })], f, { kontur: KM, d: 8, schraff: false });
        }
      } else pt = seite(T, Z, spec, G, lay);
      if (lay.v) {
        if (au < 1 && au >= 0.03) {                                         // Gischt dort, wo der Rumpf durch die Wasserlinie bricht
          let xw = null; for (let x = g.xs(1); x < (spec.linBis ?? g.xb(1)); x += 60) if (G([x, 40])[1] + spec.H > 0) { xw = G([x, 40])[0]; break; }
          const st = Math.sin(Math.PI * au);
          if (xw != null && st > 0.05) T.flaeche([[-260, 60, 230, 90], [0, 110, 260, 130], [250, 70, 230, 100], [-470, 30, 190, 60], [470, 34, 200, 66], [120, 220, 150, 110], [-130, 190, 140, 90]].map(([u, v, rx, ry]) => ellipse(...W([xw + u, v * st]), rx * (0.6 + 0.4 * st), ry * st, 0, 18)), { farbe: SCHAUM, kontur: KM * 0.8, schatten: SCHAUM_S, d: 18, schraff: false });
        }
        wasserBand(T, Z, W, g.xs(0.1), spec.linBis ?? g.xb(0.1), (Z.bruch ?? 0) > 0.02 || au < 1 ? null : (spec.bugWelle ?? g.xb(0.12)), 1, au < 1 ? 4200 : 330, au >= 1);
      }
    }
    if (!fern && au < 0.35 && lay.v) {                                      // unter Wasser: dunkler Schatten und Blasen
      const k = 1 - sm(au, 0.05, 0.35), wT = Z.nassT ?? 0;
      T._poly(ellipse(...W([bugA ? 0 : 200, 10]), (bugA ? 700 : 1500) * (0.7 + 0.3 * k), 110, 0, 36), farbMix(Z.wasserFarbe ?? 0x5f95b4, 0x101a30, 0.55), { alpha: 0.6 * k });
      for (let i = 0; i < 12; i++) { const ph = (i * 0.29 + wT * 0.7) % 1, x = (bugA ? -600 : -1100) + ((i * 613) % 1000) / 1000 * (bugA ? 1200 : 2400), r = (16 + (i % 4) * 9) * (0.5 + 0.5 * ph) * k; T.flaeche([ellipse(...W([x + Math.sin(ph * 9 + i) * 20, -50 + ph * 190]), r, r, 0, 12)], { farbe: 0xdff2fa, kontur: KF * 0.8, konturFarbe: 0x3a6a8a }); }
    }
    const w = wg + aw;
    fig.pt = { stand: { p: G([0, spec.F]) }, deck: { p: G([0, spec.F]) }, mast: { p: G([0, spec.F]) }, ...pt, wasser: { p: [0, -spec.H] } };
    for (const k in fig.pt) fig.pt[k].a = k === 'wasser' ? 0 : w;
  });
  fig.schicht = schicht; fig.masse = { laenge: spec.L, H: spec.H, freibord: spec.F };
  return fig;
}

// =====================================================================================================================================
//  Schiff S1 – Whitebeards Schiff von außen (weiß, der Bug ist ein runder Walkopf mit breiter Maullinie, drei Masten, Zeichen auf Hauptsegel und Flagge)
// =====================================================================================================================================
export function erstelleWhitebeardSchiff(stil, o = {}) {
  const WEISS = satz(0xf2f0e8, { s: 0xb4bccb, r: 0xdcdde4, l: 0x7c8496, g: 0xffffff }), HOLZ = satz(0x8a5a34, { s: 0x5a3a22, r: 0x744a2a, l: 0x2e1c0e, g: 0xc89868 }), MAUL = 0x2c2b33;
  const L = 2900, F = 620, X0 = 620;                                        // X0 = hier beginnt der Walkopf auf dem Deck
  const kopfPoly = () => kurve([[X0, F - 60, 1], [700, F + 290], [960, F + 490], [1330, F + 470], [1630, F + 280], [1762, F - 60], [1735, 250], [1610, 40], [1400, -110, 1], [X0, -110, 1]]);
  const spec = { name: 'whitebeardschiff', k: 1, L, H: 250, F, bug: 120, heck: 240, SC: 340, FC: 0, luken: 8, lukenX: [-L * 0.36, L * 0.16], fenster: 4, xV: X0, deckBis: X0 + 30, linBis: L / 2 + 330, plankeBis: X0 + 60,
    tauchen: true, bugWelle: 1620, breite: 600, relingX: 400, fern: 0x46546e,
    hull: WEISS, unten: satz(0x4a5a78, { s: 0x2e3a54 }), zier: HOLZ, aufbau: WEISS, leiste: satz(0x9aa2b4),
    zustand: { auftauchen: 1, nass: 0, nassT: 0, halbmast: 0 },
    masten: [
      { x: -150, h: 2250, haupt: true, dick: 34, segel: [960, 1000, 560, SEGEL], zeichen: wbZeichen(ZEICHEN.segel, 1.5), flagge: { laenge: 420, hoch: 270, farbe: FLAGGE, zeichen: wbZeichen(ZEICHEN.flagge, 1.75) } },
      { x: -1020, h: 1800, segel: [700, 640, 640, SEGEL] },
      { x: 790, h: 1780, segel: [640, 560, 660, SEGEL] },
    ],
    rumpfZusatz: () => [kopfPoly()],
    stagBug: () => [1500, F + 390],
    stand: () => [1150, F + 492],
    muster(T, hu, G, g) {
      // Holzleiste unter dem Deck, dann Maul, Kehlfalten, Auge, Blasloch
      T.linie(Array.from({ length: 12 }, (_, i) => { const x = -L / 2 - 100 + (X0 + L / 2 + 60) * i / 11; return G([x, g.spant(x, 0.86)]); }), 34, 0xb98850, { ref: hu, a: 1, e: 0.4, n: 5 });
      for (const [dy, x0, x1] of [[-70, 880, 1640], [-130, 960, 1600], [-186, 1060, 1540]]) T.linie([[x0, 262 + dy], [(x0 + x1) / 2, 208 + dy], [x1, 250 + dy]].map(G), KF * 1.5, WEISS.l, { ref: hu, a: 0.3, e: 0.3 });
      T.linie([[1752, 318], [1610, 250], [1300, 212], [1000, 236], [820, 292], [735, 362]].map(G), 30, MAUL, { ref: hu, a: 0.9, e: 0.35 });
      T.linie([[1700, 372], [1752, 318]].map(G), 22, MAUL, { ref: hu, a: 0.4, e: 1 });
      const e = G([905, 452]); T._poly(ellipse(e[0], e[1], 34, 42, 0.1, 18), MAUL, { ref: hu }); T._poly(ellipse(e[0] - 10, e[1] + 14, 10, 12, 0, 10), 0xffffff, { ref: hu });
      T.linie([[840, 520], [905, 548], [975, 528]].map(G), KM * 1.1, MAUL, { ref: hu, a: 0.3, e: 0.6 });
      T.linie([[1120, F + 430], [1330, F + 330], [1560, F + 150]].map(G), 22, 0xffffff, { ref: hu, a: 0.2, e: 0.2 });
      T._poly(ellipse(...G([1420, F + 440]), 30, 12, -0.2, 12), WEISS.l, { ref: hu });
    },
    fernExtra(T, Z, S, G, g, pt, f) { T._poly(Kv(G, [[1752, 318], [1500, 236], [1100, 222], [800, 300], [1100, 262], [1500, 276]]), farbMix(f, 0x000000, 0.35)); },
    // Blick von vorn: der Walkopf deckt den ganzen Bug. Rückgabe: Standpunkt oben auf dem Kopf.
    bugVorn(T, Z, S, G, m) {
      const b = m.b, ko = T.form([kurve([[-b * 1.1, 300], [-b * 1.04, 640], [-b * 0.62, 905], [0, 985], [b * 0.62, 905], [b * 1.04, 640], [b * 1.1, 300], [b * 0.86, 40], [b * 0.4, -92], [0, -122], [-b * 0.4, -92], [-b * 0.86, 40]]).map(G)], WEISS, { kontur: KO, d: 46 });
      stift(T).zweiton(ko, [[-b * 1.3, -200], [b * 1.3, -200], [b * 1.3, 38], [0, 14], [-b * 1.3, 38]].map(G), satz(0x4a5a78, { s: 0x2e3a54 }), 30);
      for (const [dy, f] of [[-74, 0.78], [-136, 0.62], [-192, 0.46]]) T.linie([[-b * f, 262 + dy], [0, 204 + dy], [b * f, 262 + dy]].map(G), KF * 1.5, WEISS.l, { ref: ko, a: 0.3, e: 0.3 });
      T.linie([[-b * 1.02, 420], [-b * 0.86, 318], [-b * 0.45, 236], [0, 208], [b * 0.45, 236], [b * 0.86, 318], [b * 1.02, 420]].map(G), 30, MAUL, { ref: ko, a: 0.5, e: 0.5 });
      for (const s of [-1, 1]) { const e = G([s * b * 0.86, 548]); T._poly(ellipse(e[0], e[1], 30, 40, s * 0.15, 18), MAUL, { ref: ko }); T._poly(ellipse(e[0] - 9, e[1] + 13, 9, 11, 0, 10), 0xffffff, { ref: ko }); T.linie([[s * b * 0.98, 612], [s * b * 0.86, 640], [s * b * 0.72, 618]].map(G), KM, MAUL, { ref: ko, a: 0.3, e: 0.6 }); }
      T.linie([[-b * 0.6, 850], [-b * 0.86, 620]].map(G), 22, 0xffffff, { ref: ko, a: 0.2, e: 0.2 });
      for (const s of [-1, 1]) T._poly(ellipse(...G([s * 44, 930]), 26, 10, 0, 12), WEISS.l, { ref: ko });
      if ((Z.nass ?? 0) > 0.02) for (let i = 0; i < 12; i++) { const x = -b + ((i * 389) % 1000) / 500 * b, ph = (i * 0.37 + (Z.nassT ?? 0) * 0.55) % 1, y0 = 900 - Math.abs(x) * 0.3 - ph * 300, len = (120 + (i % 4) * 60) * klemm(Z.nass); T.linie([G([x, y0]), G([x + 6, y0 - len * 0.5]), G([x - 4, y0 - len])], 12 + (i % 3) * 5, 0xcfe6f4, { ref: ko, a: 0.3, e: 0.9, alpha: 0.85 }); }
      return G([0, 978]);
    },
  };
  return schiff(stil, o, spec);
}

// =====================================================================================================================================
//  Schiff S3 – Schiff der Spade-Piraten (kleine Karavelle, ein Hauptmast, Segel mit schwarzem Pik, schwarze Flagge: Totenkopf vor einem Pik)
// =====================================================================================================================================
export function erstelleSpadeSchiff(stil, o = {}) {
  const HO = holz(0xb98850), ORANGE = satz(0xe8742a, { s: 0xa04a12, r: 0xc8601e, l: 0x4a1e04, g: 0xffb070 }), DUNKEL = satz(0x2c2b33, { s: 0x17161c, r: 0x232229, l: 0x08080b, g: 0x5d5d6c });
  const pikSegel = (T, M, r, ref) => pik(T, M, r * 1.5, ref, 0x1d1d22);
  const pikFlagge = (T, M, r, ref) => { pik(T, M, r * 1.75, ref, 0xe8742a); totenkopf(T, ([u, v]) => M([u, v + r * 0.2]), r * 0.86); };
  const bugZier = (T, M) => {
    T.form([Kv(M, [[-56, -70], [-48, 60], [6, 168], [96, 232], [150, 226], [160, 196], [92, 150], [44, 56], [30, -70]])], HO, { kontur: KO, d: 14 });
    const r = T.form([Kv(M, [[150, 330, 1], [108, 276], [84, 226], [108, 190], [142, 204], [150, 222, 1], [158, 204], [192, 190], [216, 226], [192, 276]])], ORANGE, { kontur: KM, d: 8, schraff: false }); void r;
    T.form([Kv(M, [[150, 226, 1], [138, 196], [128, 172, 1], [172, 172, 1], [162, 196]])], ORANGE, { kontur: KM, d: 4, schraff: false });
    return M([40, 190]);
  };
  const spec = { name: 'spadeschiff', k: 0.4, bq: 0.6, dq: 0.55, L: 2400, H: 200, F: 430, bug: 230, heck: 240, SC: 270, FC: 150, kopfGr: 1.5, luken: 3, lukenGr: 0.8, fenster: 2, fensterVorn: 1, breite: 520,
    hull: HO, band: DUNKEL, unten: satz(0x8a5c30, { s: 0x54361a }), zier: ORANGE, aufbau: holz(0xa87840), leiste: DUNKEL, innen: satz(0x7a5430, { s: 0x4a3018, l: 0x24160a }),
    masten: [{ x: 60, h: 1850, haupt: true, dick: 34, segel: [1150, 880, 520, SEGEL], zeichen: pikSegel, flagge: { laenge: 400, hoch: 250, farbe: FLAGGE, zeichen: pikFlagge } }],
    kopf: bugZier, kopfVorn: (T, M) => { T.form([Kv(M, [[-30, -70], [-36, 96], [36, 96], [30, -70]])], HO, { kontur: KO, d: 10 }); T.form([Kv(M, [[0, 236, 1], [-44, 186], [-70, 138], [-44, 104], [-9, 120], [0, 138, 1], [9, 120], [44, 104], [70, 138], [44, 186]])], ORANGE, { kontur: KM, d: 6, schraff: false }); return M([0, 244]); },
    extra(T, Z, S, G, g, drin) {
      if (drin(-300)) for (const [x, s] of [[-390, 1], [-290, 0.84]]) {                // zwei Fässer vor dem Heckaufbau
        const c = G([x, g.sheer(x) + 6]), f = holz(0x9a6a38), r = T.form([kurve([[c[0] - 54 * s, c[1], 1], [c[0] + 54 * s, c[1], 1], [c[0] + 70 * s, c[1] + 80 * s], [c[0] + 54 * s, c[1] + 160 * s, 1], [c[0] - 54 * s, c[1] + 160 * s, 1], [c[0] - 70 * s, c[1] + 80 * s]])], f, { kontur: KM, d: 8, schraff: false });
        for (const v of [36, 124]) T.linie([[c[0] - 70 * s, c[1] + v * s], [c[0] + 70 * s, c[1] + v * s]], 10, EISEN.s, { ref: r, a: 1, e: 1 });
      }
    },
  };
  return schiff(stil, o, spec);
}

// =====================================================================================================================================
//  Schiff S4 – Marine-Kriegsschiff (graublau, weißes Band, weiße Segel mit blauer Schrift MARINE, Kanonen)
// =====================================================================================================================================
export function erstelleKriegsschiff(stil, o = {}) {
  const GRAU = satz(0x8c98aa, { s: 0x566074, r: 0x7a8698, l: 0x2a3140, g: 0xc8d2e0 }), WEISS = satz(0xf4f1ea, { s: 0xb4b4bc, r: 0xdcdad6, l: 0x5a5c68, g: 0xffffff }), BLAU = satz(0x3a6fcf, { s: 0x234a96, r: 0x3059a8, l: 0x142a5c, g: 0x7ba6ea });
  const TUCH = satz(0xf4f1ea, { s: 0xbcbcc4, r: 0xe0dedc, l: 0x6a6c78, g: 0xffffff });
  const marine = (T, M, r, ref) => { schrift(T, M, 'MARINE', r * 0.82, 0x3a6fcf, ref); for (const v of [-0.78, 0.78]) T.linie([M([-r * 1.6, v * r]), M([r * 1.6, v * r])], r * 0.09, 0x3a6fcf, { ref, a: 1, e: 1 }); };
  const streifen = (T, M, r, ref) => { for (const v of [-0.5, 0.5]) T.linie([M([-r * 1.5, v * r]), M([r * 1.5, v * r])], r * 0.34, 0x3a6fcf, { ref, a: 1, e: 1 }); };
  const kanone = (T, c, s = 1) => {
    T.form([kapsel(c, [c[0] + 330 * s, c[1] + 70 * s], 52 * s, 36 * s, 10)], EISEN, { kontur: KM, d: 14, schraff: false }); T._poly(ellipse(c[0] + 340 * s, c[1] + 72 * s, 14 * s, 26 * s, 0.2, 10), 0x0a0a0c);
    for (const u of [60, 190]) T.linie([[c[0] + u * s, c[1] + (62 + u * 0.2) * s], [c[0] + (u - 12) * s, c[1] + (-34 + u * 0.2) * s]], 12, WEISS.h, { a: 1, e: 1 });
    T.flaeche([ellipse(c[0] - 6 * s, c[1] - 30 * s, 56 * s, 56 * s, 0, 18)], { farbe: holz(0x6a4424).h, kontur: KM }); T._poly(ellipse(c[0] - 6 * s, c[1] - 30 * s, 18 * s, 18 * s, 0, 10), EISEN.g);
  };
  const spec = { name: 'kriegsschiff', k: 1, L: 3000, H: 240, F: 600, bug: 240, heck: 300, SC: 380, FC: 220, kopfGr: 2, luken: 6, kanonen: true, fenster: 3, fensterVorn: 2, bruchX: -150, fern: 0x3c4660,
    hull: GRAU, band: WEISS, unten: satz(0x566074, { s: 0x343c4c }), zier: WEISS, aufbau: satz(0x9aa6b8, { s: 0x626c80, l: 0x2a3140 }), leiste: BLAU,
    zustand: { neig: 0, bruch: 0, segelFetzen: 0, suchlicht: 1, lichtT: 0, lichtWinkel: null },
    masten: [
      { x: 150, h: 1950, haupt: true, segel: [1100, 900, 540, TUCH], zeichen: marine, flagge: { farbe: satz(0xf4f1ea, { s: 0xb8b4a8, l: 0x5a584e }), zeichen: streifen } },
      { x: -800, h: 1600, segel: [820, 640, 580, TUCH] },
      { x: 1080, h: 1420, segel: [640, 520, 540, TUCH] },
    ],
    kopf(T, M) {                                                           // Bugspriet mit goldener Spitze
      stift(T).balken([M([-60, 10]), M([150, 70]), M([330, 132])], 30, MAST.h);
      T.flaeche([E(M, 338, 135, 13, 13, 0, 12)], { farbe: GOLD.h, kontur: KF });
      T.form([E(M, 30, 60, 46, 46, 0, 20)], BLAU, { kontur: KM, d: 8, schraff: false }); T._poly(E(M, 30, 60, 24, 24, 0, 14), 0xf4f1ea);
      return M([0, 100]);
    },
    kopfVorn(T, M) { T.form([E(M, 0, 150, 70, 70, 0, 24)], BLAU, { kontur: KM, d: 10, schraff: false }); T._poly(E(M, 0, 150, 38, 38, 0, 16), 0xf4f1ea); return M([0, 230]); },
    extra(T, Z, S, G, g, drin) { if (drin(900)) { const x = 870; kanone(T, G([x, g.sheer(x) + S.FC + 90]), 1); } },
    fernExtra(T, Z, S, G, g, pt) {                                         // Suchlicht: Kegel vom Krähennest, schwenkt mit lichtT
      const st = klemm(Z.suchlicht ?? 1); if (st < 0.02) return;
      const o = pt.nest.p, a = Z.lichtWinkel ?? (2.25 + 0.45 * Math.sin((Z.lichtT ?? 0) * 0.7)), kegel = (w, l) => [o, [o[0] + Math.cos(a - w) * l, o[1] + Math.sin(a - w) * l], [o[0] + Math.cos(a + w) * l, o[1] + Math.sin(a + w) * l]];
      T._poly(kegel(0.11, 3600), 0xfff2c0, { alpha: 0.16 * st }); T._poly(kegel(0.05, 3600), 0xfff8dc, { alpha: 0.2 * st });
      T._poly(ellipse(o[0], o[1], 46, 46, 0, 16), 0xfff8dc, { alpha: 0.9 * st }); T._poly(ellipse(o[0], o[1], 90, 90, 0, 20), 0xfff2c0, { alpha: 0.3 * st });
    },
  };
  return schiff(stil, o, spec);
}

// =====================================================================================================================================
//  Schiff S2 – Aces Feuer-Boot (klein, flach, gelb, spitzer Bug, kleiner Mast mit Segel, hinten ein runder Antrieb, aus dem die Flamme schlägt)
// =====================================================================================================================================
export function erstelleFeuerboot(stil, o = {}) {
  const schicht = o.schicht ?? 'alles', H = 110, k = 0.6;
  const Z = { ansicht: 'seite', wiegen: 0, wind: 0, segel: 1, flagge: 0, wasser: 1, wasserFarbe: 0x5f95b4, flamme: 1, flammeT: 0, gischt: 0.6, neigung: 0 };
  const GELB = satz(0xe8b83a, { s: 0x9a6a14, r: 0xc89a2a, l: 0x4a3006, g: 0xfff0a0 }), KIEL = satz(0x8a3a26, { s: 0x52200f }), INNEN = satz(0xa87e22, { s: 0x6a4a10, l: 0x3a2606 }), MET = satz(0x727985, { s: 0x3c414b, r: 0x5c6370, l: 0x1c1f26, g: 0xc8ced8 });
  const TUCH = satz(0xf0e6cc, { s: 0xc4b99c, r: 0xe0d6b8, l: 0x6a5c40, g: 0xffffff }), WIMPEL = satz(0xe8742a, { s: 0xa04a12, l: 0x4a1e04 });
  const mast = { x: 560, h: 1700, dick: 30, nest: false, wanten: false, stange: 0.6, segel: [800, 860, 470, TUCH], flagge: { laenge: 300, hoch: 130, farbe: WIMPEL } };
  const fig = huelle(stil, 'feuerboot', o, Z, (T, Z, fig) => {
    strich(k);
    const Th = schicht !== 'vorn' ? T : NIX, Tv = schicht !== 'hinten' ? T : NIX, { balken, zweiton } = stift(Tv), bh = stift(Th).balken;
    const wg = Math.sin(Z.wiegen) * 0.05 + (Z.neigung ?? 0), hub = Math.cos(Z.wiegen * 1.2) * 10, W = ([x, y]) => [x, y - H], G = ([x, y]) => { const q = rot([x, y], wg); return [q[0], q[1] - H + hub]; };
    const gi = klemm(Z.gischt ?? 0), fl = klemm(Z.flamme ?? 0), fT = Z.flammeT ?? 0, wasser = () => {
      if (Z.wasser > 0) { const tp = []; for (let i = 0; i <= 24; i++) { const x = -1700 + 3400 * i / 24; tp.push(W([x, 4 + Math.sin(x * 0.01 + Z.wiegen * 1.3) * 9])); } Tv._poly([...tp, W([1700, -260]), W([-1700, -260])], Z.wasserFarbe); }
    };
    if (Z.ansicht === 'bug') {                                             // einfacher Blick von vorn
      const b = 300, yt = 360, r = mastBau(Th, G, { ...mast, x: 0 }, Z, [0, yt - 40], 260, () => yt, true, 0.7);
      Th.form([kurve([[-b, yt, 1], [-b * 0.5, yt + 52], [0, yt + 66], [b * 0.5, yt + 52], [b, yt, 1], [b * 0.5, yt - 44], [0, yt - 60], [-b * 0.5, yt - 44]]).map(G)], INNEN, { kontur: KM, d: 10, schraff: false });
      const hu = Tv.form([kurve([[-b, yt, 1], [-b * 0.5, yt - 44], [0, yt - 60], [b * 0.5, yt - 44], [b, yt, 1], [b * 0.9, 150], [b * 0.55, 10], [0, -70], [-b * 0.55, 10], [-b * 0.9, 150]]).map(G)], GELB, { kontur: KO, d: 28 });
      zweiton(hu, [[-b * 1.3, -200], [b * 1.3, -200], [b * 1.3, 60], [0, 30], [-b * 1.3, 60]].map(G), KIEL, 18);
      for (const q of [0.3, 0.55, 0.8]) for (const s of [-1, 1]) Tv.linie([[0, -70 + q * 300], [s * b * 0.5, -40 + q * 320], [s * b * 1.04, -10 + q * 350]].map(G), KF * 1.2, GELB.l, { ref: hu, a: 1, e: 1 });
      balken([G([0, yt - 54]), G([0, -60])], 24, KIEL.h); balken(kurve([[-b, yt], [-b * 0.5, yt - 44], [0, yt - 60], [b * 0.5, yt - 44], [b, yt]], false, 5).map(G), 20, GELB.g);
      wasser();
      Tv.flaeche([ellipse(...W([0, 0]), 150, 52, 0, 16), ...[-1, 1].flatMap((s) => [ellipse(...W([s * 190, 20]), 150, 44 + 30 * gi, s * 0.14, 14), ellipse(...W([s * 380, 20]), 120, 30 + 30 * gi, s * 0.1, 14)])], { farbe: SCHAUM, kontur: KM, schatten: SCHAUM_S, d: 10, schraff: false });
      fig.pt = { stand: { p: G([0, yt - 104]), a: wg }, deck: { p: G([0, yt - 104]), a: wg }, motor: { p: G([0, yt + 120]), a: wg }, bug: { p: G([0, yt - 60]), a: wg }, mast: { p: r.top, a: wg }, flagge: { p: r.flagge, a: wg }, wasser: { p: [0, -H], a: 0 } };
      return;
    }
    const sheer = (x) => 190 + 190 * Math.max(0, x / 1000) ** 2.6 + 30 * Math.max(0, -x / 1000) ** 2, KB = -70, tip = [1190, sheer(1000) + 70], SX = -160;
    const top = Array.from({ length: 25 }, (_, i) => { const x = -1000 + 2000 * i / 24; return [x, sheer(x)]; });
    // ---------- Schicht hinten: ferne Bordwand, Standplatte, Feuerrohr, Mast, Segel, Wimpel
    const fo = top.slice(1, 24).map(([x, y]) => [x, y + 46]), fu = top.slice(1, 24).map(([x, y]) => [x, y - 46]).reverse();
    const fr = Th.form([[...fo, ...fu].map(G)], INNEN, { kontur: KM, d: 10, schraff: false });
    for (let x = -820; x < 900; x += 190) Th.linie([G([x, sheer(x) - 40]), G([x + 8, sheer(x) + 40])], KF, INNEN.l, { ref: fr, a: 1, e: 1 });
    Th.linie([G([mast.x, sheer(mast.x) + 0.7 * mast.h * 0.9]), G([900, sheer(900) + 150]), G([tip[0] - 30, tip[1] - 10])], KF * 1.2, TAU, { a: 1, e: 1 });
    const mr = mastBau(Th, G, mast, Z, [mast.x, sheer(mast.x) - 30], 300, () => sheer(mast.x), false, 0.7);
    Th.form([E(G, SX, sheer(SX) - 26, 230, 30, 0, 24)], MET, { kontur: KM, d: 8, schraff: false });                    // Standplatte (liegt im Boot, die nahe Bordwand deckt die Sohlen)
    Th.linie([G([SX - 160, sheer(SX) - 22]), G([SX + 160, sheer(SX) - 22])], KF, MET.l, { a: 0.4, e: 0.4 });
    bh([G([SX - 190, sheer(SX - 190) + 30]), G([-420, sheer(-420) + 34]), G([-600, sheer(-600) + 60])], 30, MET.h);        // Feuerrohr von der Platte zum Antrieb
    for (const x of [-300, -480]) Th.linie([G([x, sheer(x) + 12]), G([x, sheer(x) + 56])], 12, MET.l, { a: 1, e: 1 });
    // ---------- Schicht vorn: Rumpf, Antrieb, Flamme, Wasser
    const bow = Array.from({ length: 10 }, (_, i) => { const t = 1 - (i + 1) / 10; return [tip[0] - 430 * (1 - t) ** 2.2, KB + t * (tip[1] - KB)]; });
    const hu = Tv.form([[...top, tip, ...bow, [-900, KB], [-985, 60]].map(G)], GELB, { kontur: KO, d: 34 });
    zweiton(hu, [[-1200, -260], [1400, -260], [1400, 150], [760, 64], [-1200, 34]].map(G), KIEL, 20);
    Tv.linie([[-1100, 36], [760, 66], [1300, 142]].map(G), KF * 1.6, KIEL.l, { ref: hu, a: 1, e: 1 });
    for (const dy of [70, 122]) Tv.linie(top.filter((_, i) => i % 3 === 0).map(([x, y]) => G([x, y - dy - Math.max(0, x / 1000) ** 2.6 * dy * 0.6])), KF, GELB.l, { ref: hu, a: 1, e: 1, n: 5 });
    Tv.linie(top.filter((_, i) => i % 3 === 0).map(([x, y]) => G([x, y - 36])), 16, 0xe8742a, { ref: hu, a: 1, e: 1, n: 5 });     // Zierstreifen in Flammenfarbe
    for (let i = 0; i < 7; i++) { const x = -800 + ((i * 577) % 1000) / 1000 * 1600; Tv.linie([G([x, sheer(x) - 70]), G([x, sheer(x) - 122])], KF, GELB.l, { ref: hu, a: 1, e: 1 }); }
    balken([...top.filter((_, i) => i % 3 === 0), tip].map(G), 20, GELB.g);
    balken([G([tip[0] - 110, tip[1] - 60]), G(tip), G([tip[0] + 60, tip[1] + 44])], 22, KIEL.h);                         // Bugspitze
    // Antrieb: Trommel auf dem Heck, Düse nach hinten
    const ex = -700, ey = sheer(ex) + 150, EM = ([u, v]) => G([ex + u, ey + v]), mo = [-410, 0];
    Tv.form([[[-170, -150], [170, -150], [120, -40], [-120, -40]].map(EM)], MET, { kontur: KM, d: 8, schraff: false });
    const du = Tv.form([[[-130, 96], [-370, 74], [-410, 54], [-410, -54], [-370, -74], [-130, -96]].map(EM)], MET, { kontur: KM, d: 10, schraff: false });
    for (const u of [-220, -310]) Tv.linie([EM([u, 90]), EM([u, -90])], KF * 1.4, MET.l, { ref: du, a: 1, e: 1 });
    Tv._poly(E(EM, -410, 0, 22, 54, 0, 14), fl > 0.05 ? 0xffc040 : 0x1c1f26);
    const tr = Tv.form([E(EM, 0, 0, 184, 184, 0, 32)], MET, { kontur: KO, d: 22 });
    Tv.linie([...E(EM, 0, 0, 128, 128, 0, 24), EM([128, 0])], KF * 1.4, MET.l, { ref: tr, a: 1, e: 1, n: 2 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 - fT * 5 * (0.2 + fl); Tv.linie([EM([Math.cos(a) * 46, Math.sin(a) * 46]), EM([Math.cos(a) * 124, Math.sin(a) * 124])], 16, MET.s, { ref: tr, a: 1, e: 1 }); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.3; Tv._poly(E(EM, Math.cos(a) * 156, Math.sin(a) * 156, 9, 9, 0, 8), MET.l, { ref: tr }); }
    Tv.flaeche([E(EM, 0, 0, 50, 50, 0, 18)], { farbe: fl > 0.05 ? 0xffc040 : MET.s, kontur: KM }); if (fl > 0.05) Tv._poly(E(EM, 0, 0, 26, 26, 0, 12), 0xfff0a8);
    Tv.linie([EM([-120, 120]), EM([-30, 160]), EM([70, 148])], 12, MET.g, { ref: tr, a: 0.2, e: 0.2 });
    // Flamme: schlägt aus der Düse nach hinten
    if (fl > 0.03) {
      const p = EM(mo), d = rot([-1, 0], wg), n = [-d[1], d[0]], len = (240 + 760 * fl) * (0.92 + 0.08 * Math.sin(fT * 13));
      const zung = [[0, 1, 150], [52, 0.7, 104], [-52, 0.76, 104], [26, 0.48, 84], [-28, 0.54, 84]];
      const lage = (f) => zung.map(([dy, lf, w], i) => { const s = Math.sin(fT * 9 + i * 2.1), b = [p[0] + n[0] * dy * f + d[0] * 10, p[1] + n[1] * dy * f + d[1] * 10], l = len * lf * f * (1 + 0.1 * s), q = dy * 0.5 * f + s * len * 0.06; return locke(b, [b[0] + d[0] * l + n[0] * q, b[1] + d[1] * l + n[1] * q], w * f * (0.7 + 0.3 * fl), 0.1 * (i % 2 ? -1 : 1)); });
      const fr2 = Tv.flaeche(lage(1), { farbe: 0xe8742a, kontur: KM * 0.9, konturFarbe: 0x7a2408 });
      for (const [f, farbe] of [[0.7, 0xffc040], [0.4, 0xfff0a8]]) for (const pl of lage(f)) Tv.clip(fr2, pl, farbe);
      for (let i = 0; i < 6; i++) { const ph = (fT * 1.5 + i * 0.173) % 1, l = len * (0.7 + ph * 0.7), q = Math.sin(i * 2.3 + fT * 3) * 90 * (0.4 + ph), r = 13 * (1 - ph) + 3; Tv._poly(ellipse(p[0] + d[0] * l + n[0] * q, p[1] + d[1] * l + n[1] * q, r, r, 0, 8), i % 2 ? 0xffc040 : 0xe8742a); }
    }
    // Wasser, Gischt, Heckwelle
    wasser();
    const lumps = []; for (let x = -940; x < 900; x += 190) lumps.push(ellipse(...W([x, 6 + Math.sin(x * 0.02 + Z.wiegen) * 6]), 112, 22 + 8 * gi, 0, 14));
    lumps.push(ellipse(...W([960, 20 + 16 * gi]), 150 + 40 * gi, 44 + 40 * gi, 0.14, 16), ellipse(...W([1110, 8]), 100, 28 + 12 * gi, 0, 14), ellipse(...W([800, 26 + 10 * gi]), 130, 34 + 20 * gi, 0.1, 14));
    if (gi > 0.03) for (let i = 0; i < 6; i++) lumps.push(ellipse(...W([-1000 - i * 150 * (0.6 + 0.4 * gi), 14 + (i % 2) * 14 * gi]), (150 - i * 12) * (0.5 + 0.5 * gi), (56 - i * 6) * gi + 14, -0.06, 14));
    Tv.flaeche(lumps, { farbe: SCHAUM, kontur: KM, schatten: SCHAUM_S, d: 10, schraff: false });
    if (gi > 0.03) for (let i = 0; i < 10; i++) {                           // Spritzer fliegen am Heck und am Bug in Bögen
      const vorn = i % 3 === 0, ph = (fT * 1.1 + i * 0.137) % 1, x0 = vorn ? 1000 : -1000, vx = (vorn ? 130 : -330) * (0.6 + ((i * 7) % 5) / 5), hh = (150 + ((i * 11) % 4) * 70) * gi, r = (11 + (i % 3) * 5) * (1 - ph * 0.5) * (0.5 + 0.5 * gi);
      Tv.flaeche([ellipse(...W([x0 + vx * ph, 30 + Math.sin(Math.PI * ph) * hh]), r, r, 0, 10)], { farbe: SCHAUM, kontur: KF, konturFarbe: 0x3a6a8a });
    }
    fig.pt = { stand: { p: G([SX, sheer(SX) - 34]), a: wg }, deck: { p: G([SX, sheer(SX) - 34]), a: wg }, motor: { p: EM(mo), a: wg }, bug: { p: G(tip), a: wg }, mast: { p: mr.top, a: wg }, flagge: { p: mr.flagge, a: wg }, wasser: { p: [0, -H], a: 0 } };
  });
  fig.schicht = schicht; fig.masse = { laenge: 2000, H, freibord: 190 };
  return fig;
}

// =====================================================================================================================================
//  Helfer für Szenen
// =====================================================================================================================================
/** Punkt eines Schiffs in Welt-Pixeln: { p: [x, y], a }. a = Schaukelwinkel (für fig.wurzel.rotation.z einer Figur an Bord). */
export function punktWelt(schiff, name) {
  const q = schiff.punkte()[name]; if (!q) return null;
  const w = schiff.wurzel, m = w.scale.x, r = rot([q.p[0] * m, q.p[1] * m], w.rotation.z);
  return { p: [w.position.x + r[0], w.position.y + r[1]], a: q.a + w.rotation.z };
}
/** Ein Schiff oder ein Paar (hinten, vorn) je Bild stellen: zustand eintragen, optional Ort (x, y) und Drehung, dann neu zeichnen. */
export function setzeSchiff(teile, zustand = {}, { x, y, dreh } = {}) {
  for (const s of [].concat(teile)) {
    Object.assign(s.zustand, zustand);
    if (x != null) s.wurzel.position.x = x; if (y != null) s.wurzel.position.y = y; if (dreh != null) s.wurzel.rotation.z = dreh;
    s.aktualisiere();
  }
}
/** Maße bei Massstab 1 und empfohlener Film-Massstab. H = Wasserlinie liegt H unter dem Ursprung. hoehe = Wasserlinie bis Flaggenknopf. */
export const SCHIFFE_ACE = {
  whitebeard: { laenge: 3450, hoehe: 3200, H: 250, massstab: 0.30 },
  feuerboot: { laenge: 2300, hoehe: 1550, H: 110, massstab: 0.5 },
  spade: { laenge: 3030, hoehe: 2600, H: 200, massstab: 0.78 },
  kriegsschiff: { laenge: 4000, hoehe: 2850, H: 240, massstab: 0.30 },
};
