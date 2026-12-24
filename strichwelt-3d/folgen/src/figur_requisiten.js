// Requisiten an der Hand. Einheit Zentimeter (Figur 174 cm), y nach unten, Ursprung = Faustmitte, Drehung folgt dem Haltwinkel.
// Jede Zeichnung: (c, z) mit z = {w: Tuschebreite, t, o: Angaben aus haelt, ...Zeichenhelfer}
import { TUSCHE, TAU, kl, mi, zuf, farbe, verlauf, kreisverlauf, kurve, flaeche, linie, kreis, pinsel, mhex, dunkler, heller, text, vieleck } from './figur_mal.js';

const kasten = (c, x, y, b, h, f, w, r = 0.3) => flaeche(c, [[x, y], [x + b, y], [x + b, y + h], [x, y + h]], f, w, { ecke: r });
const glanz = (c, P, b = 1, a = 0.6) => pinsel(c, P, b, '#ffffff', { a });
const zeilen = (c, x, y, b, n, ab, f = '#6b6472', w = 0.45) => { for (let i = 0; i < n; i++) linie(c, [[x, y + i * ab], [x + b * (0.65 + 0.35 * zuf(i, 5)), y + i * ab]], w, f, 0.85); };
const schein = (c, x, y, b, h, w, d = 0) => { c.save(); c.translate(x, y); c.rotate(d); kasten(c, -b / 2, -h / 2, b, h, '#7fbf6a', w); linie(c, [[-b / 2 + 1, -h / 2 + 1], [b / 2 - 1, -h / 2 + 1], [b / 2 - 1, h / 2 - 1], [-b / 2 + 1, h / 2 - 1], [-b / 2 + 1, -h / 2 + 1]], 0.35, '#2f6b35', 0.9, 0.2); kreis(c, 0, 0, h * 0.27, '#d9f0c4', h * 0.3, 0.3, '#2f6b35'); c.restore(); };

// raum: Platzbedarf in cm rund um die Hand; vorn: Faust liegt dahinter; dreh: Grundwinkel
export const REQUISITEN = {
  telefon: { raum: 24, male(c, z) {
    kasten(c, -4.6, -11, 9.4, 19, z.o.farbe || '#2b2a33', z.w * 0.9, 0.2);
    kasten(c, -3.6, -9.9, 7.4, 16.6, verlauf(c, 0, -10, 0, 7, [[0, '#7fd1ff'], [1, '#b99cf2']]), 0);
    if (z.o.text) text(c, z.o.text, 0.1, -4, 3.4, '#ffffff', { breit: 6.6 }); else zeilen(c, -2.4, -6, 5, 3, 2.4, '#ffffff', 0.8);
    glanz(c, [[-3, -9], [-3.1, 2]], 0.7);
  } },
  telefonrueck: { raum: 24, male(c, z) { kasten(c, -4.2, -10, 8.4, 17, z.o.farbe || '#e9a63a', z.w * 0.8, 0.45); kasten(c, -2.9, -8.6, 4.2, 4.4, '#d08c2a', 0.5, 0.5); kreis(c, -1.7, -7.2, 0.85, '#2c2833', 0.85, 0.3); kreis(c, 0.2, -5.8, 0.85, '#2c2833', 0.85, 0.3); glanz(c, [[3.1, -7.5], [3.2, 4]], 0.7, 0.5); } },
  hoerer: { raum: 26, male(c, z) {
    flaeche(c, [[-3, -14], [3.4, -14.5], [4, -9], [1.6, -7], [1.6, 6], [4, 8.5], [3.2, 14], [-3, 13.4], [-3.4, 0]], '#33303c', z.w, { ecke: 0.9 });
    glanz(c, [[-1.8, -10], [-2.2, 0], [-1.8, 9]], 0.9, 0.45);
  } },
  aktenkofferoffen: { raum: 46, male(c, z) {
    // aufgeklappt, von schraeg vorn: Deckel hinten, Boden mit Geldbuendeln
    const br = z.o.farbe || '#c26a2c';
    flaeche(c, [[-24, -34], [16, -38], [19, -6], [-20, 0]], verlauf(c, -24, 0, 19, 0, [[0, '#d98a44'], [0.5, br], [1, '#8f4a1e']]), z.w, { ecke: 0.18 });
    flaeche(c, [[-20.5, -30.5], [13, -34], [15.6, -8.5], [-17, -3.4]], '#8a4418', 0.7, { ecke: 0.18 });
    flaeche(c, [[-20, 0], [19, -6], [32, 6], [-8, 14]], '#5c2c14', z.w, { ecke: 0.15 });
    if (z.o.leer !== true) for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = -13 + i * 8.6 + j * 3.6, y = 1 - i * 1.2 + j * 3.4; flaeche(c, [[x, y], [x + 7.6, y - 1.1], [x + 10.6, y + 1.8], [x + 3, y + 3]], i % 2 ? '#8fd089' : '#a6dc9c', 0.55, { ecke: 0.2 }); linie(c, [[x + 3.8, y - 0.5], [x + 6.8, y + 2.4]], 1.5, '#fbf6e6'); }
    flaeche(c, [[-20, 0], [-8, 14], [-8, 21], [-20.5, 7]], '#9a5222', z.w * 0.9, { ecke: 0.15 });
    flaeche(c, [[-8, 14], [32, 6], [32, 13], [-8, 21]], verlauf(c, -8, 0, 32, 0, [[0, '#d98a44'], [0.6, br], [1, '#9a5222']]), z.w * 0.9, { ecke: 0.15 });
    for (const x of [2, 20]) flaeche(c, [[x, 14.5 - (x + 8) * 0.2 + 1.5], [x + 3.4, 13.8 - (x + 8) * 0.2 + 1.5], [x + 3.4, 17 - (x + 8) * 0.2 + 1.5], [x, 17.7 - (x + 8) * 0.2 + 1.5]], '#f0c750', 0.6, { ecke: 0.2 });
    glanz(c, [[-21.5, -31], [-18.6, -5]], 0.9);
  } },
  aktenkoffer: { raum: 34, male(c, z) {
    linie(c, [[-6, 4], [-5, -1], [5, -1], [6, 4]], 3.6, TUSCHE, 1, 1.2); linie(c, [[-6, 4], [-5, -1], [5, -1], [6, 4]], 1.6, '#5a3018', 1, 1.2);
    kasten(c, -20, 3.5, 40, 26, verlauf(c, -20, 0, 20, 0, [[0, '#d08038'], [0.4, z.o.farbe || '#b5622a'], [1, '#7c3c18']]), z.w);
    linie(c, [[-20, 13], [20, 13]], 0.9, '#5a2c12'); for (const x of [-12, 9]) kasten(c, x, 10.4, 4, 5, '#f0c750', 0.7);
    glanz(c, [[-17.5, 6], [-17.7, 26]], 1);
  } },
  koffer: { raum: 60, male(c, z) {
    const f = z.o.farbe || '#2f86b8'; for (const x of [-7, 7]) linie(c, [[x, 0], [x, 14]], 2.6); linie(c, [[-7, 0], [7, 0]], 3.4);
    kasten(c, -16, 12, 32, 42, verlauf(c, -16, 0, 16, 0, [[0, heller(f, 0.3)], [0.4, f], [1, dunkler(f, 0.4)]]), z.w, 0.2);
    for (const x of [-8, 0, 8]) linie(c, [[x, 15], [x, 51]], 0.9, dunkler(f, 0.5), 0.7); for (const x of [-11, 11]) kreis(c, x, 56, 2.6, '#33303a', 2.6, 0.8);
    if (z.o.text) { kasten(c, 5, 6, 12, 8, '#fff6d8', 0.8); text(c, z.o.text, 11, 10, 4, TUSCHE, { breit: 10 }); }
  } },
  zettel: { raum: 32, male(c, z) {
    const f = z.o.farbe || '#fbf8f2', b = z.o.breit || 17, h = z.o.hoch || 23;
    kasten(c, -b / 2, -h + 3, b, h, f, z.w * 0.8, 0.2);
    if (z.o.kopf !== false) { c.fillStyle = farbe(z.o.kopffarbe || '#e2452f'); c.fillRect(-b / 2, -h + 3, b, h * 0.15); }
    if (z.o.text) String(z.o.text).split('\n').forEach((s, i, A) => text(c, s, 0, -h * 0.42 + 3 + (i - (A.length - 1) / 2) * (h * 0.6 / A.length), Math.min(h * 0.32, (h * 0.55) / A.length), z.o.textfarbe || TUSCHE, { breit: b * 0.86 }));
    else zeilen(c, -b / 2 + 2, -h * 0.68, b - 4, 6, h * 0.1);
  } },
  strafzettel: { raum: 32, male(c, z) { z.o = { farbe: '#fbe3a2', kopffarbe: '#e2452f', text: 'TICKET', ...z.o }; REQUISITEN.zettel.male(c, z); } },
  papierrolle: { raum: 90, male(c, z) {
    const q = z.o.lang || 70, P = [[-13, -4]]; for (let i = 0; i <= 8; i++) P.push([-13 + Math.sin(i * 0.9 + z.t) * 1.2, (i / 8) * q]); for (let i = 8; i >= 0; i--) P.push([13 + Math.sin(i * 0.9 + z.t) * 1.2, (i / 8) * q]); P.push([13, -4]);
    flaeche(c, P, z.o.farbe || '#fbfaf4', z.w * 0.8, { ecke: 0.7 }); zeilen(c, -9, 5, 18, Math.floor(q / 5) - 1, 5);
    if (z.o.kreis) kreis(c, 2, q * 0.5, 10, null, 5, 1.1, '#d8202c'), text(c, z.o.kreis, 2, q * 0.5, 5, '#d8202c', { breit: 16 });
    kasten(c, -14, -7, 28, 5, '#e7e2d6', z.w * 0.8, 1.2);
  } },
  becher: { raum: 24, male(c, z) {
    flaeche(c, [[-5.6, -11], [5.6, -11], [4.3, 8], [-4.3, 8]], '#fbf8f4', z.w, { ecke: 0.3 }); flaeche(c, [[-5.3, -6.5], [5.3, -6.5], [4.6, 3.6], [-4.6, 3.6]], z.o.farbe || '#b98a52', 0.5, { ecke: 0.3 });
    kasten(c, -6.4, -13.4, 12.8, 3.4, '#f2f6fb', z.w * 0.8, 0.3); glanz(c, [[-3.8, -9], [-3.2, 6]], 0.9); if (!z.o.kalt) z.dampf(0, -16);
  } },
  tasse: { raum: 26, male(c, z) {
    const f = z.o.farbe || '#f5f0e6'; kreis(c, 6.6, -2, 3.6, null, 4, 1.5); kreis(c, 6.6, -2, 3.4, null, 3.8, 0.5, f);
    flaeche(c, [[-6, -8.5], [6, -8.5], [5.4, 4.8], [3.6, 6.2], [-3.6, 6.2], [-5.4, 4.8]], verlauf(c, -6, 0, 6, 0, [[0, heller(f, 0.4)], [1, dunkler(f, 0.22)]]), z.w, { ecke: 0.5 }); kreis(c, 0, -8.5, 5.9, '#6b3d22', 1.5, 0.9); if (!z.o.kalt) z.dampf(0, -12);
  } },
  cocktail: { raum: 26, male(c, z) { flaeche(c, [[-8, -16], [8, -16], [0, -5]], '#ff9a4d', z.w, { ecke: 0.3 }); linie(c, [[0, -5], [0, 4]], 1.6); linie(c, [[-5, 4.6], [5, 4.6]], 1.8); linie(c, [[3, -8], [8, -23]], 1.4, '#e33b5b'); kreis(c, -6, -17, 3, '#ffd63f', 3, 0.8); } },
  saft: { raum: 24, male(c, z) { flaeche(c, [[-5, -13], [5, -13], [4, 6], [-4, 6]], '#e8f4fb', z.w, { ecke: 0.3 }); flaeche(c, [[-4.5, -9], [4.5, -9], [3.6, 5.2], [-3.6, 5.2]], '#ff9d1f', 0, { ecke: 0.3 }); glanz(c, [[-3, -11], [-2.6, 3]], 1); linie(c, [[1, -8], [4, -19]], 1.3, '#e33b5b'); } },
  stempel: { raum: 30, male(c, z) {
    flaeche(c, [[-2.6, -9], [2.6, -9], [2, 6], [-2, 6]], '#8a4a24', z.w, { ecke: 0.6 }); kreis(c, 0, -10, 4, '#a85c2e', 3.4, z.w);
    kasten(c, -13, 5.6, 26, 8, '#6a3518', z.w); kasten(c, -13.5, 13, 27, 3.4, '#d8202c', z.w * 0.8); if (z.o.text) text(c, z.o.text, 0, 9.7, 4.8, '#ffe9d2', { breit: 23 });
  } },
  grossstempel: { raum: 72, male(c, z) {
    // riesiger Stempel wie der PAID-Stempel im Original: Holzkasten von schraeg, Schriftfeld vorn, roter Knauf oben; Faust greift unten
    const ink = z.o.farbe || '#c3262e';
    linie(c, [[-1, -40], [-2, -54]], 7); linie(c, [[-1, -40], [-2, -54]], 3.8, '#8f2a22'); kreis(c, -2, -58, 7.5, kreisverlauf(c, -4.5, -61, 0, 11, [[0, '#ff7a68', 1], [0.4, '#d3302c', 1], [1, '#7e1518', 1]]), 7, z.w);
    flaeche(c, [[-29, -36], [-22, -43], [34, -43], [29, -36]], '#c98a4c', z.w, { ecke: 0.15 }); flaeche(c, [[29, -36], [34, -43], [34, -12], [29, -4]], '#7a3f1f', z.w, { ecke: 0.15 });
    kasten(c, -29, -36, 58, 32, verlauf(c, -29, 0, 29, 0, [[0, '#c57a3e'], [1, '#93502a']]), z.w, 0.08);
    kasten(c, -25, -32.5, 50, 25, verlauf(c, 0, -32, 0, -8, [[0, '#fffaf2'], [1, '#e9ded4']]), 1.1, 0.08); linie(c, [[-22.8, -30.3], [22.8, -30.3], [22.8, -9.7], [-22.8, -9.7], [-22.8, -30.3]], 1.3, ink, 1, 0.1);
    text(c, z.o.text || 'PAID', 0, -20, 14.5, ink, { breit: 41 }); glanz(c, [[-27, -33], [-27, -10]], 0.9);
  } },
  stoppuhr: { raum: 30, male(c, z) {
    const r = z.o.r || 9, y = -r * 0.5; linie(c, [[0, y - r], [0, y - r - 4]], 3.4); kasten(c, -2.6, y - r - 5.4, 5.2, 3, '#dfe4ec', z.w * 0.7); linie(c, [[r * 0.72, y - r * 0.78], [r * 0.95, y - r]], 2.6);
    kreis(c, 0, y, r, verlauf(c, -r, y - r, r, y + r, [[0, '#f4f7fb'], [1, '#8f97a8']]), r, z.w); kreis(c, 0, y, r * 0.8, '#fffdf8', r * 0.8, 0.6);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; linie(c, [[Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62], [Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74]], r * 0.055); }
    if (z.o.text) text(c, z.o.text, 0, y, r * 0.62, '#c3202c', { breit: r * 1.35 }); else { const a = (z.o.zeit ?? z.t) * TAU * (z.o.tempo ?? 0.5) - Math.PI / 2; linie(c, [[0, y], [Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6]], r * 0.1, '#d8202c'); kreis(c, 0, y, r * 0.09, TUSCHE); }
    glanz(c, [[-r * 0.62, y + r * 0.1], [-r * 0.5, y - r * 0.45], [-r * 0.1, y - r * 0.68]], r * 0.1, 0.9);
  } },
  hammer: { raum: 36, male(c, z) { linie(c, [[0, 8], [0, -20]], 4.6); linie(c, [[0, 8], [0, -20]], 2.4, '#b06a34'); kasten(c, -11, -30, 22, 12, verlauf(c, 0, -30, 0, -18, [[0, '#c47c42'], [1, '#6f3818']]), z.w, 0.3); for (const x of [-11.6, 8.4]) kasten(c, x, -31, 3.2, 14, '#e2b04a', z.w * 0.6); glanz(c, [[-7, -28], [7, -28]], 1); } },
  schlosserhammer: { raum: 36, male(c, z) { linie(c, [[0, 8], [0, -22]], 4.2); linie(c, [[0, 8], [0, -22]], 2.2, '#d79a4e'); flaeche(c, [[-9, -28], [5, -28], [12, -24], [5, -21], [-9, -21]], '#9aa3b2', z.w, { ecke: 0.4 }); } },
  schluessel: { raum: 22, male(c, z) { const f = '#f0c23a'; kreis(c, 0, 5, 4, null, 4, 1.8); kreis(c, 0, 5, 4, null, 4, 0.7, f); for (const [a, l] of [[-0.35, 13], [0.25, 11]]) { c.save(); c.translate(0, 9); c.rotate(a + Math.sin(z.t * 5) * 0.08); linie(c, [[0, 0], [0, l]], 3); linie(c, [[0, 0], [0, l]], 1.3, f); linie(c, [[0, l - 1], [3.4, l - 1]], 2.6); linie(c, [[0, l - 1], [3, l - 1]], 1, f); c.restore(); } if (z.o.anhaenger) kreis(c, -6, 12, 3.6, z.o.anhaenger, 4.4, 1); } },
  foto: { raum: 30, male(c, z) { const b = z.o.breit || 20, h = z.o.hoch || 22; kasten(c, -b / 2, -h + 2, b, h, '#fdfcfa', z.w * 0.8, 0.2); c.save(); c.beginPath(); c.rect(-b / 2 + 1.6, -h + 3.6, b - 3.2, h - 7); c.clip(); if (z.o.bild) { c.translate(-b / 2 + 1.6, -h + 3.6); z.o.bild(c, b - 3.2, h - 7, z); } else { c.fillStyle = verlauf(c, 0, -h, 0, 0, [[0, '#4a94de'], [0.6, '#bfe0f4'], [0.62, '#5c5a66'], [1, '#3e3c48']]); c.fillRect(-b, -h, 2 * b, 2 * h); kasten(c, -6, -9.5, 12, 4, '#e01f2c', 0.6, 0.6); kreis(c, -3, -5, 1.4, TUSCHE); kreis(c, 3, -5, 1.4, TUSCHE); } c.restore(); } },
  kuchen: { raum: 60, male(c, z) {
    const k = z.o.gross || 1; c.save(); c.scale(k, k);
    flaeche(c, [[-19, -4], [19, -4], [15, 5], [-15, 5]], '#b9bfcb', z.w / k, { ecke: 0.5 }); const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push([mi(-20, 20, u), -5 - 8 * Math.sin(Math.PI * u) - (i % 2) * 1.4]); } P.push([20, -3], [-20, -3]);
    flaeche(c, P, verlauf(c, 0, -14, 0, -2, [[0, '#eeb45c'], [1, '#b56a24']]), z.w / k, { ecke: 0.9 }); for (const x of [-8, 0, 8]) linie(c, [[x - 1.5, -8.6], [x + 1.5, -10.6]], 1.1, '#7c3f12');
    if (z.o.text) text(c, z.o.text, 0, -7.2, 5.6, '#7c3f12', { breit: 28 }); c.restore(); if (!z.o.kalt) for (const x of [-9, 0, 9]) z.dampf(x * k, -16 * k, k);
  } },
  geigenkasten: { raum: 66, male(c, z) {
    linie(c, [[-4.5, 3], [-3.6, -1], [3.6, -1], [4.5, 3]], 2.6, TUSCHE, 1, 1.1); c.save(); c.translate(0, 12); c.rotate(z.o.winkel ?? 0);
    const P = [[-36, -4.5], [-14, -6], [-6, -10], [4, -9.5], [12, -7.5], [20, -11], [30, -10], [36, 0], [30, 10], [20, 11], [12, 7.5], [4, 9.5], [-6, 10], [-14, 6], [-36, 4.5]];
    flaeche(c, P, verlauf(c, 0, -10, 0, 11, [[0, '#4a4452'], [0.4, '#2c2833'], [1, '#17131c']]), z.w); linie(c, [...P.map(([x, y]) => [x * 0.93, y * 0.76]), P[0].map((v, i) => v * (i ? 0.76 : 0.93))], 0.5, '#8a8296', 0.7); for (const x of [-20, 2, 24]) kasten(c, x - 1.8, -9.6 + (x < 0 ? 4 : 0), 3.6, 3.4, '#e8bf45', 0.7); glanz(c, [[-30, -2.6], [-10, -4.4], [4, -6.6]], 0.9, 0.5); c.restore();
  } },
  geige: { raum: 50, male(c, z) {
    linie(c, [[0, 0], [-24, 0]], 3.6); linie(c, [[0, 0], [-24, 0]], 1.8, '#3a2218'); flaeche(c, [[2, -4], [8, -8], [14, -7.6], [18, -4.6], [22, -8.6], [30, -8.6], [35, 0], [30, 8.6], [22, 8.6], [18, 4.6], [14, 7.6], [8, 8], [2, 4]], verlauf(c, 0, -8, 0, 9, [[0, '#d9823a'], [1, '#8a3f14']]), z.w); for (const y of [-1, 1]) linie(c, [[-22, y * 0.6], [28, y]], 0.35, '#f4e7c6'); for (const s of [-1, 1]) linie(c, [[17, s * 3.4], [19, s * 2.6], [21, s * 3.6]], 0.8);
  } },
  bogen: { raum: 60, male(c, z) { linie(c, [[-3, 0], [52, -3]], 2.4); linie(c, [[-3, 0], [52, -3]], 1, '#8a4a20'); linie(c, [[-2, 2.6], [52, -1.4]], 0.8, '#f6f0e0'); } },
  zange: { raum: 40, male(c, z) { const f = z.o.farbe || '#f4c21c'; for (const s of [-1, 1]) { const P = [[s * 5, 10], [s * 3, -3], [-s * 1.4, -9], [-s * 6, -17], [-s * 1.5, -25]]; linie(c, P, 5.4); linie(c, P, 2.8, f); } kreis(c, 0, -7.5, 2.4, '#cfd6e2', 2.4, 1); } },
  kralle: { raum: 60, male(c, z) {
    // Parkkralle, gelb
    const f = '#f6c31c', q = z.o.offen ?? 0.3; for (const s of [-1, 1]) { c.save(); c.translate(s * 9, 0); c.rotate(s * q); const P = [[0, 0], [s * 11, 9], [s * 13, 24], [s * 4, 36]]; linie(c, P, 8); linie(c, P, 5, f); c.restore(); }
    kreis(c, 0, 12, 13, verlauf(c, -13, 0, 13, 24, [[0, '#ffe06a'], [1, '#d08c0c']]), 13, z.w); kreis(c, 0, 12, 4.4, '#8d95a4', 4.4, 1); kasten(c, -11, -4, 22, 8, f, z.w); glanz(c, [[-9, 12], [-7, 5], [-1, 1.5]], 1.4);
  } },
  geldbuendel: { raum: 26, male(c, z) { for (let i = 4; i >= 0; i--) kasten(c, -11 + i * 0.5, -8 - i * 1.3, 22, 10, i ? '#5fa650' : '#86c873', z.w * (i ? 0.55 : 0.8), 0.2); kasten(c, -3.4, -8.4, 6.8, 11, '#f7f1df', 0.8); text(c, '$', 0, -3, 6, '#2f6b35'); } },
  geldschein: { raum: 26, male(c, z) { schein(c, 0, -7, 24, 11, z.w * 0.75, z.o.winkel ?? 0.1); text(c, z.o.text || '$', 0, -7, 5, '#2f6b35', { breit: 12 }); } },
  geldfaecher: { raum: 34, male(c, z) { for (let i = 0; i < 5; i++) { c.save(); c.rotate((i - 2) * 0.32); schein(c, 0, -14, 10, 20, z.w * 0.6, 0); c.restore(); } } },
  klemmbrett: { raum: 34, male(c, z) { kasten(c, -11, -25, 22, 31, '#a8692f', z.w, 0.2); kasten(c, -9.3, -22, 18.6, 26, '#fdfbf6', 0.6, 0.2); if (z.o.text) String(z.o.text).split('\n').forEach((s, i, A) => text(c, s, 0, -16 + i * 6, 4.4, TUSCHE, { breit: 16 })); else zeilen(c, -7, -17, 14, 7, 3); kasten(c, -5, -27, 10, 4.6, '#c4cbd8', z.w * 0.7); } },
  notizblock: { raum: 24, male(c, z) { kasten(c, -7, -14, 14, 19, '#fdf9ea', z.w * 0.8, 0.2); kasten(c, -7, -15, 14, 3.4, '#c4342e', z.w * 0.6); if (z.o.text) text(c, z.o.text, 0, -4, 7, TUSCHE, { breit: 12 }); else zeilen(c, -5, -8.5, 10, 4, 2.8); } },
  notizbuch: { raum: 26, male(c, z) { kasten(c, -9, -15, 18, 21, '#5a3420', z.w, 0.2); kasten(c, -7.4, -14, 15.4, 19, '#fbf6e8', 0.5, 0.2); if (z.o.text) { text(c, z.o.text, 0, -6, 8, '#33303c', { breit: 13 }); linie(c, [[-5, 0], [5, 0]], 0.8); } else zeilen(c, -5.5, -10, 11, 5, 3); } },
  stift: { raum: 16, male(c, z) { c.rotate(0.5); linie(c, [[0, -7], [0, 7]], 2.8); linie(c, [[0, -7], [0, 5]], 1.4, z.o.farbe || '#f4b71f'); linie(c, [[0, 7.6], [0, 9]], 0.9); } },
  regenschirm: { raum: 96, vorn: false, male(c, z) {
    const h = z.o.hoch || 78, f = z.o.farbe || '#2f2d3a', b = 52; linie(c, [[0, 14], [0, -h]], 2.8); linie(c, [[0, 14], [0, -h]], 1.1, '#cfd5e0'); linie(c, [[0, 12], [0, 18], [-3, 20], [-6, 17]], 3.2, '#6a3a1e', 1, 1.3);
    const P = [[-b, -h + 22], [-b * 0.86, -h + 6], [-b * 0.45, -h - 6], [0, -h - 10], [b * 0.45, -h - 6], [b * 0.86, -h + 6], [b, -h + 22]]; for (let i = 5; i >= 0; i--) P.push([mi(-b, b, (i + 0.5) / 6), -h + 16], [mi(-b, b, i / 6), -h + 22]); P.pop();
    flaeche(c, P, verlauf(c, -b, 0, b, 0, [[0, heller(f, 0.3)], [0.4, f], [1, dunkler(f, 0.5)]]), z.w, { ecke: 0.7 }); for (let i = 1; i < 6; i++) linie(c, [[0, -h - 9], [mi(-b, b, i / 6) * 0.72, -h + 2], [mi(-b, b, i / 6), -h + 21]], 0.6, dunkler(f, 0.6), 0.8);
    linie(c, [[0, -h - 10], [0, -h - 15]], 2.4); glanz(c, [[-b * 0.8, -h + 9], [-b * 0.5, -h - 2], [-b * 0.2, -h - 6]], 1.4, 0.5);
    if (z.nass) for (let i = 0; i < 9; i++) { const x = mi(-b, b, zuf(i, Math.floor(z.t * 12))), y = -h - 9 + (x / b) ** 2 * 26; for (const s of [-1, 0, 1]) linie(c, [[x, y], [x + s * 3, y - 3.4 + Math.abs(s)]], 0.45, '#e6f2ff', 0.85); } if (z.nass) for (let i = 0; i <= 6; i++) { const u = (z.t * 1.5 + zuf(i, 1)) % 1; kreis(c, mi(-b, b, i / 6), -h + 24 + u * u * 60, 0.6, farbe('#d8ebfb', 1 - u), 1.4); }
  } },
  regenschirmzu: { raum: 60, male(c, z) { const f = z.o.farbe || '#2f2d3a'; linie(c, [[0, 4], [0, -8], [-3, -11], [-6, -8]], 3.4, '#6a3a1e', 1, 1.3); flaeche(c, [[-2, 4], [2, 4], [4.6, 16], [2, 44], [0, 50], [-2, 44], [-4.6, 16]], f, z.w, { ecke: 0.8 }); glanz(c, [[-2, 12], [-1.6, 36]], 0.8, 0.5); } },
  axt: { raum: 50, male(c, z) { linie(c, [[0, 22], [0, -28]], 4.8); linie(c, [[0, 22], [0, -28]], 2.6, '#e0a04a'); flaeche(c, [[1.5, -31], [9, -33], [16, -37], [19, -26], [16, -15], [9, -19], [1.5, -21]], '#d8202c', z.w, { ecke: 0.7 }); flaeche(c, [[14, -35.6], [16, -37], [19, -26], [16, -15], [14, -16.6], [16, -26]], '#e6ebf3', 0.6, { ecke: 0.7 }); flaeche(c, [[-1.5, -29], [-10, -27.5], [-1.5, -23]], '#d8202c', z.w, { ecke: 0.4 }); } },
  schlauchduese: { raum: 44, male(c, z) { flaeche(c, [[-6, -3], [10, -3.4], [20, -5], [20, 5], [10, 3.4], [-6, 3]], '#e2b23c', z.w, { ecke: 0.4 }); linie(c, [[-6, 0], [-22, 6], [-34, 22]], 8); linie(c, [[-6, 0], [-22, 6], [-34, 22]], 5, '#e8dfca'); if (z.o.wasser) for (let i = 0; i < 9; i++) { const u = (z.t * 3 + i / 9) % 1; kreis(c, 22 + u * 26, zuf(i, 2) * 8 * u - 4 * u + u * u * 8, 2.4 + 2 * u, farbe('#c4e8fb', 0.8), 1.8 + 2 * u, 0.4, '#5aa6d8'); } } },
  gartenschlauch: { raum: 60, male(c, z) { flaeche(c, [[-3, -3], [8, -2.4], [14, -3.6], [14, 3.6], [8, 2.4], [-3, 3]], '#e8a52a', z.w, { ecke: 0.4 }); linie(c, [[-3, 0], [-12, 8], [-14, 26], [-20, 46]], 5); linie(c, [[-3, 0], [-12, 8], [-14, 26], [-20, 46]], 2.8, '#2f9e4a'); if (z.o.wasser !== false) for (let i = 0; i < 12; i++) { const u = (z.t * 2.2 + i / 12) % 1; kreis(c, 15 + u * 40, u * u * 42 - u * 10, 1.2 + u, farbe('#bfe4fb', 0.9 - 0.5 * u), 1.6 + u); } } },
  giesskanne: { raum: 50, male(c, z) { c.rotate(z.o.kipp ?? 0.35); const f = z.o.farbe || '#3f9e8c'; linie(c, [[-10, 6], [-12, -2], [0, -3], [9, 6]], 3, TUSCHE, 1, 1.2); linie(c, [[11, 20], [22, 10], [30, 2]], 5); linie(c, [[11, 20], [22, 10], [30, 2]], 2.8, f); flaeche(c, [[-11, 5], [11, 5], [12, 24], [-12, 24]], verlauf(c, -11, 0, 11, 0, [[0, heller(f, 0.35)], [1, dunkler(f, 0.35)]]), z.w); flaeche(c, [[27, -2], [34, -2], [32, 6]], f, z.w * 0.8, { ecke: 0.4 }); for (let i = 0; i < 6; i++) { const u = (z.t * 2 + i / 6) % 1; linie(c, [[33 + u * 6, 2 + u * 24 + (i % 3)], [34 + u * 6, 6 + u * 24 + (i % 3)]], 0.8, '#a8dcf8'); } } },
  spaten: { raum: 70, male(c, z) { linie(c, [[0, -34], [0, 34]], 4.2); linie(c, [[0, -34], [0, 34]], 2.2, '#c98a42'); linie(c, [[-5, -35], [5, -35]], 4); flaeche(c, [[-8, 32], [8, 32], [8, 46], [0, 55], [-8, 46]], '#a9b2c1', z.w, { ecke: 0.7 }); } },
  leuchtstab: { raum: 36, male(c, z) { linie(c, [[0, 7], [0, -6]], 5); linie(c, [[0, -6], [0, -28]], 7.4); linie(c, [[0, -7], [0, -28]], 5, z.o.farbe || '#ff5a1f'); linie(c, [[0, -9], [0, -27]], 2, '#ffe9a8'); } },
  kelle: { raum: 36, male(c, z) { linie(c, [[0, 6], [0, -12]], 3.6); kreis(c, 0, -22, 11, z.o.farbe || '#e02a30', 11, z.w); kreis(c, 0, -22, 8, '#fdfbfa', 8, 0); text(c, z.o.text || 'STOP', 0, -22, 5, '#c3202c', { breit: 14 }); } },
  schild: { raum: 80, male(c, z) { const b = z.o.breit || 46, h = z.o.hoch || 28, L = String(z.o.text || '').split('\n'); if (z.o.stiel !== false) { linie(c, [[0, 26], [0, -14]], 4.6); linie(c, [[0, 26], [0, -14]], 2.4, '#c98a42'); } const y = z.o.stiel === false ? 0 : -14; kasten(c, -b / 2, y - h, b, h, z.o.farbe || '#fdf8ea', z.w, 0.2); L.forEach((s, i) => text(c, s, 0, y - h / 2 + (i - (L.length - 1) / 2) * (h * 0.8 / L.length), (h * 0.62) / L.length, z.o.textfarbe || '#c3202c', { breit: b * 0.88 })); } },
  zeitung: { raum: 40, male(c, z) { kasten(c, -18, -20, 18, 26, '#f1ece0', z.w * 0.8, 0.2); kasten(c, 0, -20, 18, 26, '#e6dfd0', z.w * 0.8, 0.2); text(c, z.o.text || 'NEWS', -9, -16.6, 4.6, TUSCHE, { breit: 15 }); zeilen(c, -16, -12, 14, 6, 2.8); kasten(c, 3, -17, 12, 9, '#a9a4ab', 0.5); zeilen(c, 2, -5, 14, 4, 2.6); } },
  eis: { raum: 26, male(c, z) { flaeche(c, [[-4.6, -5], [4.6, -5], [0, 9]], '#e2a452', z.w, { ecke: 0.3 }); for (const [x, y, f] of [[-3, -8, '#ff9fc0'], [3, -8, '#fff2cf'], [0, -13, '#9b5a34']]) kreis(c, x, y, 5, f, 4.8, z.w * 0.8); const u = (z.t * 0.8) % 1; kreis(c, 4, -3 + u * 14, 1, farbe('#ff9fc0', 1 - u), 1.6); } },
  donut: { raum: 20, male(c, z) { kreis(c, 0, -4, 8, '#c98238', 8, z.w); kreis(c, 0, -4.4, 6.9, z.o.farbe || '#ff86b4', 6.7); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; linie(c, [[Math.cos(a) * 5, -4 + Math.sin(a) * 5], [Math.cos(a + 0.3) * 5.4, -4 + Math.sin(a + 0.3) * 5.4]], 0.9, ['#ffffff', '#5ad1ff', '#ffe04a'][i % 3]); } kreis(c, 0, -4, 2.5, '#8a5a34', 2.5, 0.8); } },
  popcorn: { raum: 26, male(c, z) { flaeche(c, [[-7, -9], [7, -9], [5.2, 9], [-5.2, 9]], '#fdfaf6', z.w, { ecke: 0.3 }); for (const x of [-4.3, 0, 4.3]) linie(c, [[x, -8], [x * 0.8, 8]], 1.9, '#d8202c'); for (let i = 0; i < 9; i++) kreis(c, -6.4 + i * 1.6, -11 - 2.6 * Math.sin((i / 8) * Math.PI) + (i % 2), 2.2, i % 3 ? '#fff3cf' : '#ffe08a', 2.1, 0.6); } },
  pfannkuchen: { raum: 40, male(c, z) { kreis(c, 0, -1, 16, '#f4f6fa', 4, z.w * 0.8); for (let i = 0; i < 7; i++) flaeche(c, [[-11 + (i % 2), -3 - i * 3.4], [11 + (i % 2), -3 - i * 3.4], [11 + (i % 2), -6 - i * 3.4], [-11 + (i % 2), -6 - i * 3.4]], '#e0a452', z.w * 0.6, { ecke: 1.8 }); kasten(c, -3, -30, 6, 3.4, '#ffe88a', 0.7); pinsel(c, [[6, -26], [8, -16], [7.4, -9]], 2.2, '#8a4416', { spitz: [0.8, 1] }); } },
  handtasche: { raum: 40, male(c, z) {
    const f = z.o.farbe || '#6d2f7a'; linie(c, [[-7, 12], [-6, 1], [6, 1], [7, 12]], 2.6, TUSCHE, 1, 1.2); flaeche(c, [[-12, 11], [12, 11], [14, 29], [-14, 29]], verlauf(c, -13, 0, 13, 0, [[0, heller(f, 0.3)], [0.4, f], [1, dunkler(f, 0.4)]]), z.w, { ecke: 0.5 }); kreis(c, 0, 12, 1.9, '#f3c944', 1.9, 0.7);
    if (z.o.text) { kasten(c, -9.5, 16, 19, 9, '#1d1a22', z.w * 0.7, 0.2); text(c, z.o.text, 0, 20.6, 6, '#ff5a30', { breit: 17 }); }
  } },
  einkaufstuete: { raum: 40, male(c, z) { linie(c, [[-5, 8], [-4, 0], [4, 0], [5, 8]], 1.8, TUSCHE, 1, 1.2); kasten(c, -11, 7, 22, 25, z.o.farbe || '#d8a868', z.w, 0.2); if (z.o.text) text(c, z.o.text, 0, 20, 6, '#ffffff', { breit: 18 }); linie(c, [[-6, 6], [-9, -6]], 3.4); linie(c, [[-6, 6], [-9, -6]], 1.8, '#e6b45a'); } },
  taschentuch: { raum: 24, male(c, z) { const q = Math.sin(z.t * 6) * 2; flaeche(c, [[-2, 0], [2, 0], [8 + q, 9], [4 + q, 14], [0 + q, 11], [-5 + q, 15], [-8 + q, 8]], '#fdfbff', z.w * 0.8, { ecke: 0.8 }); } },
  lappen: { raum: 24, male(c, z) { const q = Math.sin(z.t * 8) * 1.5; flaeche(c, [[-3, 0], [3, 0], [9 + q, 7], [6 + q, 12], [-5 + q, 12], [-9 + q, 6]], z.o.farbe || '#f2a13a', z.w * 0.8, { ecke: 0.8 }); } },
  lampe: { raum: 40, male(c, z) { linie(c, [[-7, 0], [7, 0]], 6.6); linie(c, [[-7, 0], [7, 0]], 4, '#4a4a58'); flaeche(c, [[7, -3], [14, -6], [14, 6], [7, 3]], '#5a5a6a', z.w, { ecke: 0.3 }); c.fillStyle = verlauf(c, 14, 0, 70, 0, [[0, '#fff3b8', 0.85], [1, '#fff3b8', 0]]); vieleck(c, [[14, -5], [70, -24], [70, 24], [14, 5]]); c.fill(); } },
  farbrolle: { raum: 60, male(c, z) { linie(c, [[0, 8], [0, -16], [8, -20], [8, -26]], 3, TUSCHE, 1, 0.3); linie(c, [[0, 8], [0, -8]], 4.8); linie(c, [[0, 8], [0, -8]], 2.6, '#e02a30'); kasten(c, -14, -36, 28, 11, z.o.farbe || '#e01f2c', z.w, 1.8); glanz(c, [[-11, -33.5], [9, -33.5]], 1.2); } },
  kleisterrolle: { raum: 60, male(c, z) { z.o = { farbe: '#f3ead2', ...z.o }; REQUISITEN.farbrolle.male(c, z); } },
  lenkrad: { raum: 44, male(c, z) { kreis(c, 0, -13, 15, null, 15, 2.6); kreis(c, 0, -13, 15, null, 15, 1.2, '#4a4654'); linie(c, [[-14, -13], [14, -13]], 4); linie(c, [[0, -13], [0, 1]], 4); kreis(c, 0, -13, 4.6, '#3a3644', 4.6, 1); } },
  briefkasten: { raum: 44, male(c, z) { const f = z.o.farbe || '#d3d9e2'; flaeche(c, [[-17, 8], [-17, -5], [-12, -11], [12, -11], [17, -5], [17, 8]], verlauf(c, 0, -11, 0, 8, [[0, heller(f, 0.4)], [1, dunkler(f, 0.25)]]), z.w, { ecke: 0.7 }); linie(c, [[7, 8], [7, -5], [4, -11]], 0.8); linie(c, [[-10, -2], [-10, -17]], 2.2, '#d8202c'); kasten(c, -10, -19, 7, 5, '#ea2338', 0.8); if (z.o.text) text(c, z.o.text, -4, 1.5, 5, '#33303c', { breit: 16 }); } },
  zwerg: { raum: 44, male(c, z) { flaeche(c, [[-7, 12], [-8, -2], [0, -6], [8, -2], [7, 12]], '#2f6fc0', z.w); kreis(c, 0, -10, 6.6, '#fdf6ef', 6.4, z.w); flaeche(c, [[-6, -9], [6, -9], [4, 0], [0, 5], [-4, 0]], '#fbfaf6', 0.9); flaeche(c, [[-7.4, -13], [7.4, -13], [3, -23], [1, -30]], '#e02a2a', z.w, { ecke: 0.6 }); for (const s of [-1, 1]) kreis(c, s * 2.4, -10.6, 0.9, TUSCHE, 1.2); } },
  latte: { raum: 60, male(c, z) { flaeche(c, [[-4.4, 26], [-4.4, -28], [0, -35], [4.4, -28], [4.4, 26]], '#fdfcf8', z.w, { ecke: 0.3 }); linie(c, [[2.6, -26], [2.6, 24]], 0.8, '#c9c2cf'); } },
  medaille: { raum: 40, male(c, z) { for (const s of [-1, 1]) linie(c, [[0, 0], [s * 3, 14]], 4, s < 0 ? '#c4242f' : '#2f55b8'); kreis(c, 0, 22, 10, '#f3bf2c', 10, z.w); kreis(c, 0, 22, 7.4, '#f9d654', 7.4, 0.6, '#8a5a10'); String(z.o.text || 'SAFEST DRIVER').split(' ').forEach((s, i, A) => text(c, s, 0, 22 + (i - (A.length - 1) / 2) * 4, 3.4, '#6e430c', { breit: 13 })); glanz(c, [[-8, 21], [-6, 16], [-1, 13.6]], 1.2, 0.9); } },
  strafliste: { raum: 60, male(c, z) { z.o = { lang: 56, ...z.o }; REQUISITEN.papierrolle.male(c, z); } },
  nudelholz: { raum: 44, male(c, z) { linie(c, [[-24, 0], [24, 0]], 4.4); linie(c, [[-23, 0], [23, 0]], 2.2, '#c98a42'); kasten(c, -15, -5, 30, 10, '#e6b06a', z.w, 1); glanz(c, [[-12, -2.6], [12, -2.6]], 1.2); } },
  kreuzschluessel: { raum: 40, male(c, z) { for (const a of [0.78, -0.78]) { c.save(); c.rotate(a); linie(c, [[0, -20], [0, 20]], 4.2); linie(c, [[0, -20], [0, 20]], 2, '#b4bccb'); c.restore(); } } },
  brecheisen: { raum: 50, male(c, z) { linie(c, [[0, 20], [0, -20], [3, -25], [8, -24]], 4.4, TUSCHE, 1, 1.2); linie(c, [[0, 20], [0, -20], [3, -25], [8, -24]], 2.2, '#c3262e', 1, 1.2); } },
  fernbedienung: { raum: 22, male(c, z) { kasten(c, -3.4, -13, 6.8, 19, '#2d2a36', z.w, 0.3); kreis(c, 0, -10, 1.3, '#e02a30'); for (let i = 0; i < 9; i++) kreis(c, -1.7 + (i % 3) * 1.7, -6 + Math.floor(i / 3) * 2.4, 0.6, '#d9dce6'); } },
  schnuller: { raum: 16, male(c, z) { kreis(c, 0, -5, 3.4, null, 3.4, 1.5); kreis(c, 0, -5, 3.4, null, 3.4, 0.6, '#5ab8ea'); kreis(c, 0, 0, 5, '#7fd1f2', 3, z.w * 0.8); } },
  spiegel: { raum: 26, male(c, z) { linie(c, [[0, 4], [0, -4]], 4); flaeche(c, [[-9, -15], [9, -15], [10, -5], [-10, -5]], '#d8202c', z.w, { ecke: 1.2 }); flaeche(c, [[-7, -13.6], [7, -13.6], [8, -6.4], [-8, -6.4]], '#bfe0f2', 0.6, { ecke: 1.2 }); } },
  thermos: { raum: 26, male(c, z) { kasten(c, -4.4, -13, 8.8, 22, '#3b7f6a', z.w, 0.4); kasten(c, -3.6, -18, 7.2, 5.4, '#e6ebf2', z.w * 0.8, 0.4); linie(c, [[-4.4, -8], [4.4, -8]], 1.4, '#f2c23a'); } },
  streichholz: { raum: 10, male(c, z) { linie(c, [[0, 0], [0, -9]], 1.4, '#e6b45a'); kreis(c, 0, -10, 1.4, '#e02a30'); } },
  nichts: { raum: 0, male() {} },
};
export function malRequisite(c, was, z) {
  if (typeof was === 'function') return was(c, z);
  const n = typeof was === 'string' ? was : was.was, R = REQUISITEN[n];
  if (!R) { if (!malRequisite.gemeldet?.has(n)) { (malRequisite.gemeldet ||= new Set()).add(n); console.log('Requisite unbekannt: ' + n); } return; }
  z.dampf = (x, y, k = 1) => { for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 5; i++) P.push([x + s * 2.2 * k + Math.sin(i * 1.3 + z.t * 4 + s) * 1.3 * k, y - i * 2 * k]); pinsel(c, P, 1.2 * k, '#ffffff', { a: 0.55, spitz: [0.2, 0.1] }); } };
  R.male(c, z);
}
export const requisitenraum = (was) => (!was ? 0 : typeof was === 'function' ? was.raum || 60 : ((typeof was === 'string' ? {} : was).raum ?? (REQUISITEN[typeof was === 'string' ? was : was.was]?.raum || 40)) * Math.max(1, was.gross || 1));
