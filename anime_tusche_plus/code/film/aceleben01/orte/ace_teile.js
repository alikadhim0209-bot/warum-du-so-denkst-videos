// ace_teile.js – kleine Bauteile für die Orte im Film „Aces Leben der Reihe nach“ (25.12.2026).
// Hier steht bis jetzt nur die Strichliste (Ding D5). Sie wird mit dem Maler eines Orts gemalt (orte/bau_ort.js), ist also fester Teil der Wand
// oder des Decks und bewegt sich nicht. Nichts hängt an der Zeit: gleiche Eingaben → gleiches Bild.
//
//   import { strichliste } from './ace_teile.js';                              // in einer Datei in orte/
//   import { strichliste } from '../orte/ace_teile.js';                        // in einer Szene (dort mit eigenem Ort und Maler)
//   strichliste(m, x, y, n, { art: 'kreide', jeZeile: 5 });                     // m = Maler einer Schicht, (x, y) = Mitte des Felds
//
// Dieselbe Rechnung und dieselben Maße wie strichliste() in orte/geburtsinsel.js (dort schon vorhanden, wird hier nicht geladen,
// damit das Deck der Moby Dick nicht den ganzen Ort N2 laden muss). Zusätzlich: Vorgaben über opt.art.
import { zufall } from './bau_ort.js';

export const STRICH = {
  kreide: { rille: 0xf1ece0, kante: null, w: 8 },                                // Kreide auf den Planken (N4, Moby Dick)
  rille: { rille: 0x4a3220, kante: 0xc9a57c, w: 7 },                             // ins Holz geritzt, mit heller Kante (N2, Hütte)
  stein: { rille: 0x9a94c0, kante: null, w: 5 },                                 // in Stein gekratzt (wie im Kerker)
};

/**
 * Strichliste: n Striche in Bündeln zu fünf (vier senkrecht, einer quer darüber). (x, y) = Mitte des Felds.
 * Strich 60 hoch, Bündel 90 breit, Zeile 85 hoch.
 * opt: art ('kreide' | 'rille' | 'stein', Standard 'kreide'), jeZeile (Bündel je Zeile, Standard 10; N2: 4, N4: 5), abstand (zwischen Bündeln, 20),
 *      rille (Farbe des Strichs), kante (Farbe der hellen Kante, null = ohne), w (Strichbreite), seed (Standard 20), gross (Faktor, Standard 1),
 *      alpha (Deckkraft, Standard 1).
 * Rückgabe { breite, hoehe, bund, zeilen, x0, yOben } (Maße des Felds in Pixeln; x0 = linke Kante, yOben = obere Kante).
 */
export function strichliste(m, x, y, n, opt = {}) {
  const V = STRICH[opt.art ?? 'kreide'] ?? STRICH.kreide, g = opt.gross ?? 1;
  const jz = opt.jeZeile ?? 10, r = zufall(opt.seed ?? 20), H = 60 * g, BW = 90 * g, AB = (opt.abstand ?? 20) * g, ZH = 85 * g, w = (opt.w ?? V.w) * g;
  const rille = opt.rille ?? V.rille, kante = opt.kante === undefined ? V.kante : opt.kante, lo = opt.alpha != null ? { alpha: opt.alpha } : {};
  const zahl = Math.max(0, Math.round(n)), bund = Math.ceil(zahl / 5), zeilen = Math.max(1, Math.ceil(bund / jz)), jeZ = Math.max(1, Math.min(jz, bund));
  const breite = jeZ * BW + (jeZ - 1) * AB, hoehe = (zeilen - 1) * ZH + H, x0 = x - breite / 2, yO = y + hoehe / 2;
  const strich = (a, c) => {
    if (kante != null) m.linie([[a[0] + w * 0.5, a[1] - w * 0.3], [c[0] + w * 0.5, c[1] - w * 0.3]], w * 0.75, kante, lo);
    m.linie([a, c], w, rille, lo);
  };
  for (let b = 0; b < bund; b++) {
    const bx = x0 + (b % jz) * (BW + AB), by = yO - Math.floor(b / jz) * ZH - H, k = Math.min(5, zahl - b * 5);
    for (let i = 0; i < Math.min(4, k); i++) {                                   // jeder Strich leicht schief und etwas anders lang
      const sx = bx + (10 + i * 21) * g + (r() - 0.5) * 6 * g, ne = (r() - 0.5) * 10 * g, h = H * (0.86 + 0.14 * r()), ab = (H - h) * r();
      strich([sx - ne / 2, by + ab], [sx + ne / 2, by + ab + h]);
    }
    if (k === 5) strich([bx - 4 * g, by + (9 + r() * 9) * g], [bx + BW - 4 * g, by + H - (14 - r() * 8) * g]);   // der Querstrich
  }
  return { breite, hoehe, bund, zeilen, x0, yOben: yO };
}
