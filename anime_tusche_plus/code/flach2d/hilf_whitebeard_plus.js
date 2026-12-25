// hilf_whitebeard_plus.js – das gemeinsame Piratenzeichen von Whitebeards Bande im „Stil 3 Tusche Plus“ (25.12.2026, Film aceleben01).
// Ein Zeichen, drei Orte: Tattoo auf Marcos Brust, groß auf dem Segel, auf der Flagge. Es sieht überall gleich aus, weil alle diese Datei laden.
// Frei aus Formen gezeichnet (kein Bild, nichts abgepaust): Kreuz aus zwei Knochen, davor ein Schädel, darunter der weiße Halbmond-Schnurrbart.
//
// MASS: Das Zeichen liegt in einem Kasten von 2 × 2 Einheiten, Mitte bei (cx, cy). `groesse` = Pixel je Einheit = HALBE Kastenbreite.
//   Knochen je 1,9 lang und 0,22 dick. Schädel 0,72 breit und 0,80 hoch (Kiefer bis −0,52). Bart 1,10 breit, Mitte 0,16 dick, Spitzen bis Augenhöhe.
//   (Der Steckbrief nennt den Schädel mit 0,42 × 0,46. Das ist hier der Halbmesser mal 0,86, damit der Bart klar breiter ist als der Schädel.)
//
// DREI AUFRUFE (alle zeichnen dasselbe, nur mit einem anderen Zeichner):
//   import { zeichenWhitebeard, zeichenWhitebeardTattoo, zeichenWhitebeardMaler, zeichenFormen, ZEICHEN } from '/flach2d/hilf_whitebeard_plus.js';
//   (aus einem Ort im Film-Ordner: '../../../flach2d/hilf_whitebeard_plus.js' geht nicht im Browser → immer den Pfad '/flach2d/…' nehmen.)
//
//   1. Figur oder Schiff (Zeichner T = TuschePlus):
//        zeichenWhitebeard(T, ref, cx, cy, groesse, farben)
//        ref = 0   → frei stehend, jede Form mit eigener Kontur (Flagge als eigenes Ding, Blatt).
//        ref = Zahl → in diese Fläche hineingeschnitten (ref kommt von T.form(...) oder T.flaeche(...): Segel, Flaggentuch, Brust).
//   2. Tattoo (Marco): zeichenWhitebeardTattoo(T, ref, cx, cy, groesse, { farbe: 0x3a3f8c, luecke: HAUT.h })
//        Ohne Schädel: nur Kreuz und Halbmond in einer Farbe. `luecke` = Hautton, trennt den Halbmond vom Kreuz (ohne luecke verschmelzen beide).
//   3. Ort (Maler m aus orte/bau_ort.js): zeichenWhitebeardMaler(m, cx, cy, groesse, farben)
//        Nimmt m.flach(). Ein vorher gesetztes m.wiege(...) gilt mit (Flagge weht samt Zeichen).
//
// farben (alles freiwillig): { knochen, schaedel, bart, dunkel, rand, randBreite, schaedelAn, kiefer, drehung, abb }
//   knochen / schaedel / bart: Flächenfarben (Standard: ZEICHEN.flagge = hell auf dunklem Grund)
//   dunkel: Augenhöhlen, Nase, Zahnlinien.   rand: Farbe der Trennlinie um jede Form (null = keine).   randBreite: in Einheiten (Standard 0,035).
//   schaedelAn: false = ohne Schädel.   drehung: Bogenmaß.   abb: Funktion ([x, y]) → [x, y], z. B. die Wellen eines Segels; läuft über jeden Punkt.
// Fertige Farbsätze: ZEICHEN.flagge (hell auf dunklem Tuch), ZEICHEN.segel (für helles Segel: dunkles Kreuz, heller Schädel und Bart mit dunklem Rand),
//   ZEICHEN.tattoo (Marco).
import { kapsel, ellipse, versatz } from './form2d.js';

export const ZEICHEN = {
  flagge: { knochen: 0xf4f1e8, schaedel: 0xf4f1e8, bart: 0xffffff, dunkel: 0x17151c, rand: 0x17151c },
  segel: { knochen: 0x2b2634, schaedel: 0xf4f1e8, bart: 0xffffff, dunkel: 0x17151c, rand: 0x17151c },
  tattoo: { farbe: 0x3a3f8c },
};

/** Der Halbmond-Schnurrbart als Polygon (Einheiten, Mitte des Zeichens bei 0/0). hb = halbe Breite, dick = Dicke in der Mitte. */
function bartForm(hb = 0.55, dick = 0.16, n = 22) {
  const mitte = (x) => -0.245 + 0.37 * Math.pow(Math.abs(x) / hb, 1.75);               // Mittellinie: unten in der Mitte, Spitzen steigen bis Augenhöhe
  const d = (x) => dick * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / hb, 1.6)), 0.75);
  const oben = [], unten = [];
  for (let i = 0; i <= n; i++) { const x = -hb + (2 * hb * i) / n; oben.push([x, mitte(x) + d(x) * 0.5]); if (i > 0 && i < n) unten.push([x, mitte(x) - d(x) * 0.5]); }
  return [...oben, ...unten.reverse()];
}

/**
 * Nur die Formen (ohne Zeichner). Rückgabe in Pixeln:
 * { knochen: [Polygone], schaedel: [Polygone], hoehlen: [Polygone], nase: Polygon, zaehne: [Linien], bart: Polygon }
 */
export function zeichenFormen(cx, cy, groesse, { drehung = 0, abb = null, kiefer = true } = {}) {
  const c = Math.cos(drehung), s = Math.sin(drehung), g = groesse;
  const P = ([u, v]) => { const p = [cx + (u * c - v * s) * g, cy + (u * s + v * c) * g]; return abb ? abb(p) : p; };
  const M = (poly) => poly.map(P);
  const knochen = [];
  for (const [ax, ay] of [[0, 1], [1, 0]]) {                                           // senkrecht, waagrecht
    const e = 0.95 - 0.135, a = [-ax * e, -ay * e], b = [ax * e, ay * e];
    knochen.push(M(kapsel(a, b, 0.11, 0.11, 8)));
    for (const q of [a, b]) for (const d of [-1, 1]) knochen.push(M(ellipse(q[0] + ay * 0.105 * d + ax * Math.sign(q[0]) * 0.03, q[1] + ax * 0.105 * d + ay * Math.sign(q[1]) * 0.03, 0.125, 0.125, 0, 16)));
  }
  const schaedel = [M(ellipse(0, 0.07, 0.36, 0.33, 0, 30))];
  if (kiefer) schaedel.push(M([[-0.235, -0.1], [0.235, -0.1], [0.19, -0.5], [0.1, -0.535], [-0.1, -0.535], [-0.19, -0.5]]));
  const hoehlen = [-1, 1].map((d) => M(ellipse(d * 0.155, 0.075, 0.1, 0.12, d * 0.22, 18)));
  const nase = M([[0, -0.045], [-0.05, -0.15], [0.05, -0.15]]);
  const zaehne = kiefer ? [[[-0.17, -0.4], [0.17, -0.4]], ...[-0.1, 0, 0.1].map((u) => [[u, -0.31], [u, -0.49]])].map(M) : [];
  return { knochen, schaedel, hoehlen, nase, zaehne, bart: M(bartForm()) };
}

/**
 * Zeichen mit dem Figuren-Zeichner (TuschePlus). ref = 0: frei mit Kontur. ref > 0: in die Fläche ref geschnitten.
 * Rückgabe: { bart: ref | 0 } (nur bei ref = 0 ist bart eine eigene Fläche).
 */
export function zeichenWhitebeard(T, ref, cx, cy, groesse, farben = {}) {
  const F = { ...ZEICHEN.flagge, schaedelAn: true, randBreite: 0.035, ...farben }, g = groesse, kw = Math.max(1.6, F.randBreite * g);
  const f = zeichenFormen(cx, cy, g, F);
  const lw = Math.max(1.4, 0.03 * g);
  if (!ref) {
    const o = (farbe) => ({ farbe, kontur: F.rand == null ? 0 : kw, konturFarbe: F.rand ?? 0 });
    T.flaeche(f.knochen, o(F.knochen));
    if (F.schaedelAn) {
      const r = T.flaeche(f.schaedel, o(F.schaedel));
      for (const h of f.hoehlen) T.clip(r, h, F.dunkel);
      T.clip(r, f.nase, F.dunkel);
      for (const z of f.zaehne) T.linie(z, lw, F.dunkel, { ref: r, a: 1, e: 1 });
    }
    return { bart: T.flaeche([f.bart], o(F.bart)) };
  }
  const rand = (polys) => { if (F.rand != null) for (const p of polys) T.clip(ref, versatz(p, kw), F.rand); };
  rand(f.knochen); for (const p of f.knochen) T.clip(ref, p, F.knochen);
  if (F.schaedelAn) {
    rand(f.schaedel); for (const p of f.schaedel) T.clip(ref, p, F.schaedel);
    for (const h of f.hoehlen) T.clip(ref, h, F.dunkel);
    T.clip(ref, f.nase, F.dunkel);
    for (const z of f.zaehne) T.linie(z, lw, F.dunkel, { ref, a: 1, e: 1 });
  }
  rand([f.bart]); T.clip(ref, f.bart, F.bart);
  return { bart: 0 };
}

/** Tattoo (Marcos Brust): Kreuz und Halbmond in einer Farbe, ohne Schädel, in die Hautfläche ref geschnitten. luecke = Hautton für den Spalt um den Halbmond. */
export function zeichenWhitebeardTattoo(T, ref, cx, cy, groesse, { farbe = ZEICHEN.tattoo.farbe, luecke = null, drehung = 0, abb = null } = {}) {
  const f = zeichenFormen(cx, cy, groesse, { drehung, abb, kiefer: false });
  for (const p of f.knochen) T.clip(ref, p, farbe);
  if (luecke != null) T.clip(ref, versatz(f.bart, Math.max(2, 0.05 * groesse)), luecke);
  T.clip(ref, f.bart, farbe);
}

/** Zeichen mit dem Orte-Maler (m aus orte/bau_ort.js). Malt flach in den Maler; die Reihenfolge der Aufrufe ist die Malreihenfolge. */
export function zeichenWhitebeardMaler(m, cx, cy, groesse, farben = {}) {
  const F = { ...ZEICHEN.flagge, schaedelAn: true, randBreite: 0.035, ...farben }, g = groesse, kw = Math.max(1.6, F.randBreite * g);
  const f = zeichenFormen(cx, cy, g, F);
  const mal = (polys, farbe) => { if (F.rand != null) for (const p of polys) m.flach(versatz(p, kw), F.rand); for (const p of polys) m.flach(p, farbe); };
  mal(f.knochen, F.knochen);
  if (F.schaedelAn) {
    mal(f.schaedel, F.schaedel);
    for (const h of f.hoehlen) m.flach(h, F.dunkel);
    m.flach(f.nase, F.dunkel);
    for (const z of f.zaehne) m.linie(z, Math.max(1.4, 0.03 * g), F.dunkel);
  }
  mal([f.bart], F.bart);
  return m;
}
