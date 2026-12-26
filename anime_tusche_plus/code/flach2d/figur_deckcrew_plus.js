// figur_deckcrew_plus.js – Matrosen von Whitebeards Deck (One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (25.12.2026). Baut auf hilf_dorf_plus.js auf,
// gleicher Bau wie figur_spadecrew_plus.js (crewSpezi), nur eine eigene Tabelle. Dateien bleiben unverändert, nur diese neue Datei.
// erstelleDeckCrew(stil, { x, y, massstab, nr }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
//  0 GROSSER (2,08 m = rund 1770 px, breit, Bauch): Glatze, schwarzer VOLLBART, grüne WESTE mit Goldknöpfen über weißem Hemd, lila Hose, Gürtel, Stiefel, Ohrring.
//  1 SCHLANKER (1,76 m = rund 1495 px, dünn): gelbes KOPFTUCH mit Streifen, Haarsträhnen darunter, blau-weiß gestreiftes kurzärmliges Hemd, kurze Hose, Schuhe, Narbe an der Wange.
//  2 MATROSIN (1,74 m = rund 1480 px, Frau): kurzes dunkelviolettes Haar (Bob), rote JACKE über hellem Hemd, dunkle Hose, grünes Hüfttuch, Stiefel.
// Posen: stehen, jubel, jubel_l, lachen_krug, zeigen, still. Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
import { baueMensch } from './hilf_dorf_plus.js';
import { crewSpezi } from './figur_spadecrew_plus.js';

export const DECK_LEUTE = [
  { name: 'deck_gross', hoehe: 2.08, sk: { schulter: 1.22, hueft: 1.12, bein: 0.98, arm: 1.02 }, breit: 1.26, bauch: 0.3, dick: 1.26, kopfG: 1.08, kopf: { breit: 92, kief: 1.16, wange: 1.08, kinn: 2 }, haut: 0xe6b48c, hautS: 0xb87e58,
    haar: 0x1c1a22, haarS: 0x0a090e, haarG: 0x5a5a78, braue: 0x121016, iris: [0x1c1210, 0x4a2f22, 0x8a5e44],
    oben: 'hemd', hemd: 0xf2eee2, weste: 0x3f7a4a, aermel: 'lang', hose: 0x5a3f6a, hoseL: 0x2a1c34, schuh: 0x2a2018, schuhArt: 'stiefel',
    haarArt: 'glatze', bart: 'voll', guertel: 0x3a2a1c, ohrring: true, armX: 96, nase: 'breit', v: 1 },
  { name: 'deck_schlank', hoehe: 1.76, sk: { schulter: 0.88, hueft: 0.88, bein: 1.04, arm: 1.04 }, breit: 0.82, dick: 0.8, kopfG: 0.98, kopf: { breit: 76, kief: 0.86, lang: 240, kinn: 8 }, haut: 0xc88c60, hautS: 0x9a6240,
    haar: 0x3a2416, haarS: 0x1c1008, haarG: 0x8a6a48, braue: 0x2a180e, iris: [0x1c1210, 0x4a2f22, 0x8a5e44],
    oben: 'zu', hemd: 0xf2eee2, streifen: 0x3d6aa8, aermel: 'kurz', hose: 0x8a6a44, hoseL: 0x4a321c, kurzhose: true, schuh: 0x4a3424, schuhArt: 'schuh',
    haarArt: 'kurz', pony: true, tuch: 0xe8b830, tuchStreifen: 0xb4322c, tuchKnoten: -1, narbe: true, armX: 46 },
  { name: 'deck_frau', hoehe: 1.74, sk: { schulter: 0.86, hueft: 0.96, bein: 1.03, arm: 0.97 }, breit: 0.8, dick: 0.78, kopfG: 1.0, kopf: { breit: 80, kief: 0.86, kinn: 0 }, haut: 0xeec4a0, hautS: 0xc48e68,
    haar: 0x3a2a52, haarS: 0x1c1430, haarG: 0x8a7ab8, braue: 0x2a1c3e, iris: [0x2a1c3a, 0x6a4a90, 0xc0a8e0],
    oben: 'jacke', hemd: 0xb4322c, innen: 0xf2eee2, aermel: 'lang', hose: 0x2f3140, hoseL: 0x14151c, schuh: 0x3a2a1c, schuhArt: 'stiefel',
    haarArt: 'bob', schaerpe: 0x3f8f6a, frau: true, knoepfe: true, v: 1, armX: 40 },
];
const SPEZ = [];
export const POSEN = crewSpezi(DECK_LEUTE[0]).posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleDeckCrew(stil, { nr = 0, ...o } = {}) { const n = Math.max(0, Math.min(DECK_LEUTE.length - 1, nr | 0)); return baueMensch(stil, SPEZ[n] ?? (SPEZ[n] = crewSpezi(DECK_LEUTE[n])), o); }
