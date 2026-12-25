// baratie_innen.js – das schwimmende Restaurant Baratie von innen (passt zu baratie.js: warmes Holz, Creme, Rot/Gold, Fisch-Motive).
// Optionen: teil: 'saal' (Standard) | 'kueche';  loch: 1 (nur Saal) = Kanonenkugel-Loch oben in Wand/Decke.
// Empfohlener Figuren-Maßstab 0,6 (boden 450).
//
// teil 'saal': Speisesaal. Rote Wand mit Goldmuster und Holzsockel, zwei große Bogenfenster zum Meer (Wellen, Wolken, Möwen),
//   gerahmtes Markenzeichen zwischen den Fenstern, Wandlaterne, Bar mit Flaschenregal, Fisch-Wappen und Hockern (links), Schwingtür
//   zur Küche, Treppe zur Galerie (rechts) mit Fässern darunter, Galerie mit Geländer oben, Kronleuchter, hintere Tische mit Gästen,
//   runder Teppich als freie Standfläche in der Mitte.
//   Ebene 46: Stühle hinter den vorderen Tischen. Ebene 72: zwei runde gedeckte Tische vorn (Figuren auf Ebene 50–69 sitzen dahinter).
//   Ebene 84: Stuhllehne unten rechts.
//   Anker: mitte (freie Standfläche), tisch_links, tisch_rechts (Sitzplatz hinter dem vorderen Tisch), bar, tuer (Küchentür),
//   treppe (Fuß der Treppe), galerie, fenster_links, fenster_rechts, rahmen, leuchter, loch, einschlag (wo die Trümmer liegen)
//   Bewegt: Wellen, Wolken, Möwen vor den Fenstern, Kronleuchter pendelt, alle Kerzen flackern (Lichthof), Wandlaterne flackert,
//   Gäste (Rückenansicht) bewegen sich, Vorhänge wehen leicht; mit loch: Staub im Lichtstrahl, Splitter rieseln.
//
// teil 'kueche': große helle Restaurantküche (blau-weiße Fliesen, Stahl, Fisch-Motive, Schachbrettboden): lange Herdzeile mit 6 Flammen,
//   Töpfen und Dampf, lange Abzugshaube mit Fisch-Zeichen, Stange mit hängenden Töpfen/Pfannen, Oberlichter mit Himmel, Durchreiche zum
//   Saal (Kellner läuft, Bestellzettel flattern, Glocke, fertige Teller), Regal und Tür links, Spüle und Schrank rechts, zwei Lampen.
//   Ebene 72: Arbeitstisch vorn rechts (Fisch auf dem Brett, Beil, Gemüse, Teller).
//   Anker: frei (freie Standfläche), herd, hinter_tisch, vor_tisch (Figur auf Ebene ≥ 73), durchreiche, tuer, spuele
//   Bewegt: Flammen, Dampf, hängende Töpfe pendeln leicht, Lampen pendeln, Kellner im Saal, Zettel flattern, Wolken in den Oberlichtern.
import { Ort, himmel, wolkenZug, voegel, wellen, rauch, fass, maennchen, klumpen, dunkler, heller, mische, R, zufall, drehe, schiebe } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { rahmen } from '../motor/markenzeichen2d.js';

const mod = (a, n) => ((a % n) + n) % n;
const HOLZ = 0x9a5e34, HOLZ_D = 0x6a3c22, HOLZ_H = 0xc48a50, ROT = 0xb23a32, GOLD = 0xe2b040, CREME = 0xf6ecd4, STAHL = 0xc4ccd4, BLAU = 0x2f72bc, EISEN = 0x3a3844;

export function baue(b, opt = {}) { return opt.teil === 'kueche' ? kueche(b, opt) : saal(b, opt); }

function flamme(ort, s, x, y, g, ph, eltern) {
  const m = s.maler({ kontur: 2.5, eltern });
  m.teil([[-0.5, 0], [-0.62, 0.45], [-0.25, 1.0], [0.05, 1.7], [0.3, 1.0], [0.62, 0.5], [0.5, 0]].map(([a, c]) => [a * g, c * g]), 0xff9a2a, { glatt: 1, konturFarbe: 0xa8401c });
  m.flach([[-0.26, 0], [-0.3, 0.35], [0, 1.0], [0.3, 0.38], [0.26, 0]].map(([a, c]) => [a * g, c * g]), 0xffe878);
  m.mesh.position.set(x, y, 0);
  ort.jeBild((t) => { m.mesh.scale.set(0.9 + 0.14 * Math.sin(t * 17 + ph * 3), 0.82 + 0.2 * Math.sin(t * 13 + ph) + 0.1 * Math.sin(t * 29 + ph * 2), 1); m.mesh.rotation.z = 0.1 * Math.sin(t * 9 + ph); });
}
/** Wand mit rechteckigen Öffnungen. fen: [[x0, x1, y0, y1], …] nach x sortiert. */
function wandMitFenstern(m, x0, x1, y0, y1, fen, hex) {
  let x = x0;
  for (const [a, c, u, v] of fen) { m.flach(R(x, y0, a + 1, y1), hex); m.flach(R(a, y0, c, u + 1), hex); m.flach(R(a, v - 1, c, y1), hex); x = c - 1; }
  m.flach(R(x, y0, x1, y1), hex);
}
function fisch(m, x, y, g, hex, o = {}) {                                           // Fisch-Motiv, Kopf nach rechts (g = halbe Länge)
  const s = o.links ? -1 : 1, P = (pts) => pts.map(([a, c]) => [x + s * a * g, y + c * g]);
  m.teil(P([[-0.7, 0], [-1.1, 0.42], [-0.98, 0], [-1.1, -0.42]]), hex, { kontur: o.kontur ?? 3 });
  m.teil(P([[-0.8, 0], [-0.3, 0.36], [0.4, 0.34], [0.95, 0.05], [0.9, -0.1], [0.4, -0.34], [-0.3, -0.34]]), hex, { kontur: o.kontur ?? 3, glatt: 1 });
  m.flach(ellipse(x + s * 0.55 * g, y + 0.1 * g, 0.07 * g, 0.07 * g, 0, 8), o.auge ?? 0x15121a);
  m.linie(P([[0.2, 0.26], [0.1, 0], [0.2, -0.26]]), Math.max(2, g * 0.05), dunkler(hex, 0.35));
}
function holzboden(m, ort, X0, X1, WB, rz, hell = 0xbc8448, dunkel = 0xac753c, fuge = 0x6e4226) {
  const VX = 540, VY = 1100, px = (x, y) => VX + (x - VX) * (VY - y) / (VY - WB);
  m.flach(R(X0, ort.y0 - 100, X1, WB), hell);
  for (let c = -44; c < 44; c++) {
    const a = c * 96, d = a + 96;
    if (c % 2) m.flach([[px(a, WB), WB], [px(d, WB), WB], [px(d, -560), -560], [px(a, -560), -560]], dunkel);
    m.flach([[px(a, WB) - 1.6, WB], [px(a, WB) + 1.6, WB], [px(a, -560) + 4, -560], [px(a, -560) - 4, -560]], fuge);
    for (let k = 0; k < 3; k++) { const y = WB - 30 - rz() * 900, w = (VY - y) / (VY - WB); m.linie([[px(a, y) + 2, y], [px(d, y) - 2, y]], 2 + w, fuge); }
  }
  m.flach(R(X0, WB - 70, X1, WB), dunkler(dunkel, 0.2), { art: 2 });
  return px;
}
/** Hängelampe/-topf an einem Punkt; gibt den Knoten zurück. */
function haenger(s, x, y, fn) { const k = s.knoten(); k.position.set(x, y, 0); const m = s.maler({ kontur: 3.5, eltern: k }); m.linie([[0, 6], [0, -16]], 9, 0x15121a); m.linie([[0, 6], [0, -16]], 4, STAHL); fn(m); return k; }
const pfanne = (r, f, innen) => (m) => { m.rechteck(-8, -120, 16, 110, 0x2a2832, { kontur: 3 }); m.kreis(0, -120 - r, r, f, { n: 28, schatten: r * 0.12 }); m.kreis(0, -120 - r, r * 0.72, innen, { kontur: 2.5, n: 24 }); m.flach(ellipse(-r * 0.3, -120 - r * 0.7, r * 0.2, r * 0.1, 0.6, 10), 0xffffff, { alpha: 0.4 }); };
const kelle = (f) => (m) => { m.rechteck(-6, -170, 12, 160, f, { kontur: 3 }); m.teil(ellipse(0, -192, 30, 26, 0, 18), f, { kontur: 3.5 }); m.flach(ellipse(0, -186, 20, 13, 0, 14), dunkler(f, 0.3)); };
const topf = (w, h, f) => (m) => { m.linie([[-w * 0.4, -70], [0, -16], [w * 0.4, -70]], 6, 0x3a3844); m.teil([[-w / 2, -70], [w / 2, -70], [w * 0.46, -70 - h], [-w * 0.46, -70 - h]], f, { glatt: 1, schatten: 7 }); m.rechteck(-w / 2 - 6, -78, w + 12, 12, dunkler(f, 0.2), { kontur: 3 }); m.flach(R(-w * 0.36, -70 - h * 0.85, -w * 0.24, -90), heller(f, 0.5)); };

// =====================================================================================================================
function saal(b, opt) {
  const ort = new Ort(b, { breite: 2600, hoehe: 3000, y0: -450, boden: 450 });
  const X0 = ort.x0 - 120, X1 = ort.x1 + 120, WB = 600, GA = 1960, rz = zufall(19);
  const FEN = [[-860, -560], [170, 480], [730, 1040]], FU = 850, FO = 1440;               // Fenster: x-Bereiche, unten, Scheitel
  const kerzen = [];

  // ---------- draußen: Himmel, Wolken, Möwen, Meer ----------
  const s0 = ort.schicht(1, 0.9), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, 960, 2100, [0xe2f6f2, 0xbcecf0, 0x92dcf0, 0x6cc8ec, 0x52b6e6]);
  m0.flach(ellipse(880, 1330, 110, 110, 0, 36), 0xffffff, { alpha: 0.25 }); m0.flach(ellipse(880, 1330, 56, 56, 0, 30), 0xfffbe0);
  wolkenZug(ort, ort.schicht(2, 0.9), [{ x: -700, y: 1180, b: 250, h: 62, v: 14, seed: 2 }, { x: 240, y: 1240, b: 230, h: 58, v: 11, seed: 5 }, { x: 600, y: 1130, b: 290, h: 70, v: 16, seed: 7 }, { x: 980, y: 1210, b: 210, h: 50, v: 12, seed: 9 }, { x: 1500, y: 1160, b: 260, h: 64, v: 15, seed: 11 }, { x: -200, y: 1330, b: 200, h: 48, v: 9, seed: 13 }], { kontur: 2.5 });
  voegel(ort, ort.schicht(3, 0.92), { n: 9, y0: 1080, y1: 1400, groesse: 20, v: 80, kontur: 2, seed: 14 });
  const s4 = ort.schicht(4, 0.95), m4 = s4.maler({ kontur: 2.5 });
  m4.rechteck(X0 - 200, 500, X1 - X0 + 400, 520, 0x3cc4d0, { kontur: 2.5 });
  wellen(m4, X0 - 200, X1 + 200, 992, 0x30bccc, { amp: 9, len: 130, yU: 500, kontur: 2.5, freq: 1.7, seed: 2 });
  wellen(m4, X0 - 200, X1 + 200, 944, 0x22a8c0, { amp: 15, len: 190, yU: 500, kontur: 2.5, freq: 1.45, versatz: 70, phase: 2, seed: 3 });
  wellen(m4, X0 - 200, X1 + 200, 884, 0x1890ae, { amp: 20, len: 260, yU: 500, kontur: 3, freq: 1.2, versatz: 150, phase: 4, seed: 4 });

  // ---------- Boden, Wand mit Fenstern ----------
  const sW = ort.schicht(12, 1), mW = sW.maler({ kontur: 4 });
  holzboden(mW, ort, X0, X1, WB, rz);
  // runder Teppich (freie Standfläche)
  mW.teil(ellipse(540, 400, 430, 120, 0, 44), GOLD, { kontur: 4 }); mW.flach(ellipse(540, 400, 400, 108, 0, 44), 0xa82e2c); mW.linie([...ellipse(540, 400, 330, 86, 0, 44), [870, 400]], 5, GOLD);
  fisch(mW, 540, 400, 130, 0xc8463c, { kontur: 0, auge: GOLD });
  wandMitFenstern(mW, X0, X1, 840, GA, FEN.map(([a, c]) => [a, c, FU, FO]), ROT);
  for (const [a, c] of FEN) { const cx = (a + c) / 2, r = (c - a) / 2; for (const s of [-1, 1]) { const p = [[cx + s * (r + 1), FO + 1], [cx, FO + 1]]; for (let i = 0; i <= 14; i++) { const w = Math.PI / 2 - s * (Math.PI / 2) * (i / 14); p.push([cx + r * Math.cos(w), FO - r + r * Math.sin(w)]); } p.push([cx + s * (r + 1), FO - r]); mW.flach(p, ROT); } }
  const imFenster = (x, y) => FEN.some(([a, c]) => x > a - 60 && x < c + 60 && y > FU - 60 && y < FO + 80);
  for (let j = 0, y = 900; y < GA - 40; y += 74, j++) for (let x = X0 + (j % 2) * 70; x < X1; x += 140) if (!imFenster(x, y)) mW.flach([[x, y + 13], [x + 10, y], [x, y - 13], [x - 10, y]], 0xc8503c);
  mW.flach(R(X0, GA - 170, X1, GA), 0x7e2622, { art: 2 }); mW.flach(R(X0, GA - 70, X1, GA), 0x7e2622);
  // Holzsockel mit Feldern, Goldleisten
  mW.rechteck(X0, WB, X1 - X0, 240, HOLZ, { kontur: 4 });
  for (let x = X0 + 30; x < X1; x += 170) mW.rechteck(x + 16, WB + 54, 138, 150, mische(HOLZ, HOLZ_H, 0.5), { kontur: 3, schatten: 5, gleich: true, schraffur: false });
  mW.rechteck(X0, WB, X1 - X0, 34, HOLZ_D, { kontur: 3.5 }); mW.rechteck(X0, WB + 230, X1 - X0, 22, GOLD, { kontur: 3.5 }); mW.rechteck(X0, 1508, X1 - X0, 16, GOLD, { kontur: 3 });
  // Fensterrahmen, Sprossen, Sims, Vorhänge
  const mVh = sW.maler({ kontur: 3.5 });
  for (const [a, c] of FEN) {
    const cx = (a + c) / 2, r = (c - a) / 2, bg = [[a, FU]]; for (let i = 0; i <= 20; i++) { const w = Math.PI - Math.PI * (i / 20); bg.push([cx + r * Math.cos(w), FO - r + r * Math.sin(w)]); } bg.push([c, FU]);
    mW.flach([[a + 30, FU + 330], [a + 110, FU + 330], [a + 250, FO - 60], [a + 170, FO - 60]], 0xffffff, { alpha: 0.2 });
    mW.linie([[cx, FU], [cx, FO]], 14, 0x15121a); mW.linie([[cx, FU], [cx, FO]], 8, HOLZ_H); for (const y of [FU + 200, FO - r]) { mW.linie([[a, y], [c, y]], 14, 0x15121a); mW.linie([[a, y], [c, y]], 8, HOLZ_H); }
    mW.linie(bg, 40, 0x15121a); mW.linie(bg, 30, HOLZ_H); mW.linie(bg.map(([x, y]) => [x + (x < cx ? 8 : -8), y - (y > FO - r ? 6 : 0)]), 5, GOLD);
    mW.rechteck(a - 34, FU - 30, c - a + 68, 34, HOLZ_H, { kontur: 4, schatten: 5, gleich: true });
    mW.linie([[a - 60, FO + 46], [c + 60, FO + 46]], 14, 0x15121a); mW.linie([[a - 60, FO + 46], [c + 60, FO + 46]], 8, GOLD); for (const x of [a - 64, c + 64]) mW.kreis(x, FO + 46, 11, GOLD, { kontur: 3, n: 12 });
    for (const s of [-1, 1]) {
      const x = s < 0 ? a : c;
      mVh.wiege((px, py) => { const k = Math.max(0, (FO + 40 - py) / 560); return [5 * k, 0, px * 0.02, 1.3]; });
      mVh.teil([[x + s * 36, FO + 40], [x - s * 74, FO + 40], [x - s * 60, FO - 170], [x - s * 22, FO - 330], [x - s * 40, FU + 20], [x + s * 40, FU + 20]], 0xe4b648, { schatten: 7, schattenFarbe: 0xb8842c });
      for (const u of [0.25, 0.55, 0.8]) mVh.linie([[x + s * 36 - s * 110 * u, FO + 34], [x + s * 36 - s * 96 * u, FO - 170], [x + s * 30 - s * 56 * u, FO - 320]], 3, 0xb8842c);
      mVh.wiege(null);
      mVh.rechteck(x - 46 + (s > 0 ? 6 : 0), FO - 348, 86, 26, 0xa82e2c, { kontur: 3 });
    }
  }
  // Wandlaterne zwischen den Fenstern, Fisch-Tafeln
  const LX = 605, LY = 1150;
  for (const [r, a] of [[190, 0.1], [125, 0.14], [74, 0.2]]) mW.flach(ellipse(LX, LY + 20, r, r, 0, 30), 0xffd884, { alpha: a });
  mW.rechteck(LX - 20, LY - 90, 40, 26, EISEN, { kontur: 3 }); mW.linie([[LX, LY - 70], [LX, LY - 30]], 9, EISEN);
  mW.teil([[LX - 34, LY - 30], [LX + 34, LY - 30], [LX + 44, LY + 66], [LX - 44, LY + 66]], 0xffe49a, { kontur: 4 }); for (const x of [-22, 0, 22]) mW.linie([[LX + x * 1.1, LY - 30], [LX + x * 1.4, LY + 66]], 4, EISEN);
  mW.rechteck(LX - 50, LY + 62, 100, 16, EISEN, { kontur: 3 }); mW.teil([[LX - 30, LY + 78], [LX + 30, LY + 78], [LX, LY + 112]], EISEN, { kontur: 3 }); kerzen.push([sW, LX, LY - 14, 30]);
  for (const [x, y, l] of [[1140, 1300, 0], [-470, 1960 - 250, 1], [1400, 1700, 1]]) { mW.teil(ellipse(x, y, 100, 58, 0, 26), HOLZ_H, { kontur: 4, schatten: 6 }); fisch(mW, x, y, 64, 0x7fb0cc, { links: l }); }
  sW.gruppe.add(rahmen(b, { x: 612, y: 1590, breite: 220, ordnung: 500 }));                                  // Markenzeichen im Rahmen
  // Schwingtür zur Küche (links) mit Bullauge, Griffplatte, Schild
  const TX = -360;
  mW.rechteck(TX - 150, WB, 300, 1230, HOLZ_D, { kontur: 5 });
  for (const s of [-1, 1]) { const x = TX + s * 66; mW.rechteck(x - 62, WB + 30, 124, 1170, 0xc8463c, { kontur: 4, schatten: 7, gleich: true }); mW.kreis(x, WB + 880, 40, GOLD, { kontur: 3.5, n: 20 }); mW.kreis(x, WB + 880, 28, 0xfff0b8, { kontur: 3, n: 18 }); mW.rechteck(x - s * 44 - 9, WB + 470, 18, 150, GOLD, { kontur: 3 }); mW.rechteck(x - 44, WB + 60, 88, 150, 0xa82e2c, { kontur: 3 }); }
  mW.rechteck(TX - 110, WB + 1250, 220, 70, CREME, { kontur: 4 }); fisch(mW, TX, WB + 1285, 44, 0x7fb0cc);
  // Flaschenregal hinter der Bar
  const BX0 = -210, BX1 = 130;
  mW.rechteck(BX0 - 16, 1070, BX1 - BX0 + 32, 420, HOLZ_D, { kontur: 4.5 }); mW.rechteck(BX0, 1086, BX1 - BX0, 388, 0x4a2a1c, { kontur: 3 });
  const FL = [0x3c8a5a, 0xc8463c, 0xe2b040, 0x7fb0cc, 0x8a5a2c, 0xf2ead8, 0x5a3c8a];
  for (const y of [1090, 1220, 1350]) { mW.rechteck(BX0, y - 12, BX1 - BX0, 12, HOLZ_H, { kontur: 3 }); for (let x = BX0 + 26; x < BX1 - 10; x += 34 + rz() * 14) { const f = FL[Math.floor(rz() * FL.length)], h = 62 + rz() * 28; mW.rechteck(x - 12, y, 24, h * 0.62, f, { kontur: 2.5 }); mW.rechteck(x - 5, y + h * 0.62, 10, h * 0.38, f, { kontur: 2.5 }); mW.rechteck(x - 9, y + 12, 18, 18, CREME, { kontur: 1.5 }); } }
  // Galerie oben: Balken, Geländer, Rückwand mit runden Fenstern
  mW.rechteck(X0, GA + 60, X1 - X0, 900, 0x8a5430, { kontur: 4 }); for (let x = X0 + 40; x < X1; x += 200) mW.linie([[x, GA + 60], [x, GA + 900]], 3, HOLZ_D);
  for (let x = X0 + 260; x < X1; x += 520) { mW.kreis(x, GA + 460, 86, GOLD, { kontur: 4, n: 28 }); mW.kreis(x, GA + 460, 66, 0x8fd8ee, { kontur: 3, n: 24 }); mW.linie([[x - 66, GA + 460], [x + 66, GA + 460]], 6, GOLD); mW.linie([[x, GA + 394], [x, GA + 526]], 6, GOLD); }
  mW.rechteck(X0, GA, X1 - X0, 64, HOLZ_D, { kontur: 4.5, schatten: 8, gleich: true }); for (let x = X0 + 50; x < X1; x += 170) mW.teil([[x - 22, GA], [x + 22, GA], [x + 22, GA - 30], [x, GA - 64], [x - 22, GA - 30]], HOLZ_D, { kontur: 3.5 });
  for (let x = X0 + 20; x < X1; x += 56) mW.teil([[x - 9, GA + 64], [x + 9, GA + 64], [x + 14, GA + 130], [x + 7, GA + 210], [x - 7, GA + 210], [x - 14, GA + 130]], HOLZ_H, { kontur: 3, glatt: 1 });
  mW.rechteck(X0, GA + 206, X1 - X0, 30, HOLZ, { kontur: 4 });

  // ---------- Kanonenkugel-Loch (Option) ----------
  const LO = [905, 1700];
  if (opt.loch) {
    const sL = ort.schicht(13, 1), mL = sL.maler({ kontur: 5 }), rl = zufall(7), rand = [], innen = [];
    for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, r = (i % 2 ? 136 : 196) + rl() * 40; rand.push([LO[0] + Math.cos(a) * r * 1.12, LO[1] + Math.sin(a) * r * 0.9]); innen.push([LO[0] + 16 + Math.cos(a) * (r - 30) * 1.12, LO[1] + 12 + Math.sin(a) * (r - 30) * 0.9]); }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.3, p = [[LO[0] + Math.cos(a) * 200, LO[1] + Math.sin(a) * 160]]; for (let j = 0; j < 3; j++) p.push([p[j][0] + Math.cos(a + (rl() - 0.5)) * 70, p[j][1] + Math.sin(a + (rl() - 0.5)) * 60]); mL.linie(p, [7, 2], 0x4a1614); }
    mL.teil(rand, 0x5a2a1c, {}); mL.flach(innen, 0x8fdcf2); mL.flach(innen.map(([x, y]) => [x, Math.min(y, LO[1] - 20)]), 0x6cc8ec);
    mL.teil(ellipse(LO[0] - 30, LO[1] + 50, 86, 26, 0, 18), 0xffffff, { kontur: 2.5 }); mL.teil(ellipse(LO[0] + 30, LO[1] + 74, 56, 24, 0, 16), 0xffffff, { kontur: 0 });
    for (const [a, l, w] of [[0.5, 120, 34], [2.1, 150, 30], [3.5, 110, 36], [4.4, 140, 28], [5.6, 100, 32], [1.3, 90, 26]]) { const x = LO[0] + Math.cos(a) * 210, y = LO[1] + Math.sin(a) * 168; mL.teil(drehe([[x, y - w / 2], [x - l, y - w / 2 + 6], [x - l - 26, y + 2], [x - l + 8, y + w / 2 - 4], [x, y + w / 2]], a, x, y), HOLZ_H, { kontur: 4, schatten: 5 }); }
    // Lichtstrahl (hinter den Figuren), Staub, rieselnde Splitter, Trümmer
    const sS = ort.schicht(47, 1), mS = sS.maler({ kontur: 0 });
    mS.flach([[700, 1620], [1030, 1640], [800, 420], [240, 420]], 0xfff4c8, { alpha: 0.13 }); mS.flach([[780, 1620], [960, 1630], [660, 420], [360, 420]], 0xfff8d8, { alpha: 0.1 });
    mS.flach(ellipse(520, 420, 300, 60, 0, 30), 0xfff4c8, { alpha: 0.22 });
    const st = [];
    for (let i = 0; i < 30; i++) { const m = sS.maler({ kontur: 0 }); m.flach(ellipse(0, 0, 5, 5, 0, 8), 0xfffbe6, { alpha: 0.9 }); st.push({ mesh: m.mesh, u: rl(), v: rl() - 0.5, ph: rl() * 6.28, g: 0.6 + rl() }); }
    const sp = [];
    for (let i = 0; i < 8; i++) { const m = sS.maler({ kontur: 2.5 }); m.teil([[-16, -4], [10, -6], [18, 2], [-6, 5]], i % 2 ? HOLZ_H : 0x8a5430, {}); sp.push({ mesh: m.mesh, ph: rl(), dx: (rl() - 0.5) * 260, tp: 0.3 + rl() * 0.16, g: 0.7 + rl() * 0.8 }); }
    ort.jeBild((t) => {
      for (const q of st) { const u = mod(q.u - t * 0.018 * q.g, 1), y = 480 + u * 1100, xm = 520 + (y - 420) / 1210 * 345, br = 150 + (1 - u) * 60; q.mesh.position.set(xm + q.v * br + Math.sin(t * 0.5 + q.ph) * 26, y + Math.sin(t * 0.7 + q.ph) * 16, 0); const g = q.g * (0.7 + 0.3 * Math.sin(t * 1.7 + q.ph)); q.mesh.scale.set(g, g, 1); }
      for (const q of sp) { const u = mod(t * q.tp + q.ph, 1), g = q.g * Math.min(1, u * 8) * Math.min(1, (1 - u) * 14) + 0.001; q.mesh.position.set(LO[0] - 60 + q.dx * (0.4 + u * 0.6) - u * 120, 1560 - u * u * 1060, 0); q.mesh.rotation.z = t * 4 * (q.dx > 0 ? 1 : -1) + q.ph * 6; q.mesh.scale.set(g, g, 1); }
    });
    const sT = ort.schicht(44, 1), mT = sT.maler({ kontur: 4.5 });
    mT.flach(ellipse(570, 574, 300, 40, 0, 26), 0x6e4226, { alpha: 0.4 });
    for (const [x, y, l, w, a, f] of [[420, 590, 210, 30, 0.12, HOLZ_H], [640, 584, 250, 34, -0.2, 0x8a5430], [540, 618, 190, 28, 0.5, HOLZ], [700, 640, 150, 26, 1.1, HOLZ_H], [470, 650, 130, 24, -0.7, 0x8a5430], [760, 592, 120, 30, 0.05, HOLZ]]) { mT.teil(drehe([[x - l / 2, y - w / 2], [x + l / 2 - 20, y - w / 2], [x + l / 2, y], [x + l / 2 - 26, y + w / 2], [x - l / 2 + 12, y + w / 2], [x - l / 2 - 10, y + 4]], a, x, y), f, { schatten: 5 }); }
    mT.kreis(600, 610, 50, 0x2a2832, { kontur: 5, n: 26, schatten: 8, schattenFarbe: 0x15121a }); mT.flach(ellipse(584, 628, 14, 9, 0.6, 10), 0x8a8ea0);
    klumpen(mT, [[380, 588, 44, 26], [820, 590, 40, 24], [690, 580, 36, 20]], 0xe0cfae, { kontur: 3.5, schatten: 4, n: 14 });
    const sV2 = ort.schicht(74, 1), mV2 = sV2.maler({ kontur: 5 });
    for (const [x, y, l, w, a] of [[400, 380, 170, 30, 0.3], [690, 350, 140, 26, -0.4]]) mV2.teil(drehe([[x - l / 2, y - w / 2], [x + l / 2 - 18, y - w / 2], [x + l / 2, y + 2], [x + l / 2 - 24, y + w / 2], [x - l / 2 + 10, y + w / 2]], a, x, y), HOLZ_H, { schatten: 6 });
  }

  // ---------- Bar (Theke mit Fisch-Wappen, Hocker) und Treppe ----------
  const sB = ort.schicht(38, 1), mB = sB.maler({ kontur: 4.5 });
  mB.rechteck(BX0 - 40, WB - 14, BX1 - BX0 + 80, 420, HOLZ, { schatten: 12, gleich: true });
  for (let i = 0; i < 3; i++) mB.rechteck(BX0 - 26 + i * 137, WB + 40, 124, 320, mische(HOLZ, HOLZ_H, 0.55), { kontur: 3.5 });
  mB.kreis((BX0 + BX1) / 2, WB + 200, 54, CREME, { kontur: 4, n: 26 }); fisch(mB, (BX0 + BX1) / 2 + 4, WB + 200, 38, 0x7fb0cc);
  mB.rechteck(BX0 - 60, WB + 400, BX1 - BX0 + 120, 34, HOLZ_D, { kontur: 4.5 }); mB.linie([[BX0 - 54, WB + 424], [BX1 + 54, WB + 424]], 4, HOLZ_H);
  mB.linie([[BX0 - 40, WB + 30], [BX1 + 40, WB + 30]], 14, 0x15121a); mB.linie([[BX0 - 40, WB + 30], [BX1 + 40, WB + 30]], 8, GOLD);
  for (const [x, f] of [[-150, 0xe2b040], [-96, 0xe2b040], [60, 0x3c8a5a]]) { if (f === 0x3c8a5a) { mB.rechteck(x - 15, WB + 434, 30, 80, f, { kontur: 3 }); mB.rechteck(x - 6, WB + 514, 12, 44, f, { kontur: 3 }); } else { mB.rechteck(x - 22, WB + 434, 44, 62, f, { kontur: 3 }); mB.rechteck(x - 24, WB + 488, 48, 16, 0xfdfaf2, { kontur: 2.5 }); mB.linie([[x + 22, WB + 448], [x + 40, WB + 462], [x + 22, WB + 482]], 6, 0x15121a); } }
  for (const x of [-140, 40]) { mB.linie([[x - 36, WB - 40], [x - 16, WB + 260]], 12, 0x15121a); mB.linie([[x + 36, WB - 40], [x + 16, WB + 260]], 12, 0x15121a); mB.linie([[x - 36, WB - 40], [x - 16, WB + 260]], 6, HOLZ_D); mB.linie([[x + 36, WB - 40], [x + 16, WB + 260]], 6, HOLZ_D); mB.linie([[x - 28, WB + 70], [x + 28, WB + 70]], 6, GOLD); mB.kreis(x, WB + 268, 56, 0xc8463c, { ry: 18, kontur: 4, n: 20 }); }
  // Treppe zur Galerie
  const SX = 1120, NS = 14, RUN = 58, RISE = (GA - WB) / NS, stufen = [[SX, WB - 10]];
  for (let i = 0; i < NS; i++) stufen.push([SX + i * RUN, WB + (i + 1) * RISE], [SX + (i + 1) * RUN, WB + (i + 1) * RISE]);
  mB.teil([[SX + 70, WB - 10], [SX + NS * RUN + 300, WB - 10], [SX + NS * RUN + 300, GA - 130], [SX + NS * RUN, GA - 130]], 0x7a4628, { kontur: 4.5 });                    // Verkleidung unter der Treppe
  for (let x = SX + 120; x < SX + NS * RUN + 300; x += 120) mB.linie([[x, WB], [x, Math.min(GA - 140, WB - 30 + (x - SX - 70) * (GA - 120 - WB) / (NS * RUN - 70))]], 3, HOLZ_D);
  mB.rechteck(SX + 380, WB - 10, 190, 360, HOLZ_D, { kontur: 4 }); mB.rechteck(SX + 396, WB - 10, 158, 340, 0x8a5430, { kontur: 3 }); mB.kreis(SX + 420, WB + 160, 10, GOLD, { kontur: 2.5, n: 10 });
  mB.teil([...stufen, [SX + NS * RUN + 300, GA], [SX + NS * RUN + 300, GA - 130], [SX + NS * RUN, GA - 130], [SX + 70, WB - 10]], HOLZ_H, { kontur: 4.5 });
  for (let i = 0; i < NS; i++) { mB.rechteck(SX + i * RUN - 6, WB + (i + 1) * RISE - 12, RUN + 12, 14, CREME, { kontur: 3 }); mB.flach(R(SX + i * RUN, WB + (i + 1) * RISE - 40, SX + (i + 1) * RUN, WB + (i + 1) * RISE - 12), HOLZ, { art: 2 }); }
  for (let i = 0; i <= NS; i += 2) { const x = SX + i * RUN + 20, y = WB + Math.min(i + 1, NS) * RISE; mB.teil([[x - 9, y], [x + 9, y], [x + 12, y + 110], [x + 6, y + 250], [x - 6, y + 250], [x - 12, y + 110]], GOLD, { kontur: 3, glatt: 1 }); }
  { const hl = [[SX - 10, WB + RISE + 250 - 30 * RISE / RUN], [SX + (NS - 1) * RUN + 20, GA + 250], [SX + NS * RUN + 320, GA + 250]]; mB.linie(hl, 30, 0x15121a); mB.linie(hl, 20, HOLZ_D); }
  mB.rechteck(SX - 24, WB - 14, 48, 300, HOLZ_D, { kontur: 4.5, schatten: 6, gleich: true }); mB.kreis(SX, WB + 316, 34, GOLD, { kontur: 4, n: 20 });
  fass(mB, SX + 250, WB - 20, 150, 230, {}); fass(mB, SX + 700, WB - 20, 170, 260, { holz: 0x8a6444 });

  // ---------- hintere Tische mit Gästen (Rückenansicht: sitzen mit dem Rücken zum Bild auf Stühlen) ----------
  const sG0 = ort.schicht(40, 1), mG1 = sG0.maler({ kontur: 4 }), sG = ort.schicht(41, 1), sG1 = ort.schicht(42, 1), mG0 = sG1.maler({ kontur: 4 });
  const gast = [[0xc8463c, 0x3a2a20, null], [0x3c7ac8, 0xd8a84a, null], [0xf2ead8, 0x15121a, 0xe8c45a], [0x5a9a5a, 0x8a4a2a, null], [0xe2b040, 0x2a2832, null], [0x8a5aa0, 0xd8d0c0, null]];
  const TF = 930;
  [[330, 0], [885, 2], [-700, 4]].forEach(([tx, gi], ti) => {
    mG1.rechteck(tx - 14, WB - 10, 28, 300, HOLZ_D, { kontur: 4 });
    mG1.teil([[tx - 190, TF - 6], [tx + 190, TF - 6], [tx + 202, 700], [tx + 140, 676], [tx + 70, 700], [tx, 674], [tx - 70, 700], [tx - 140, 676], [tx - 202, 700]], 0xfdfaf2, { kontur: 4, schatten: 8, schattenFarbe: 0xc8c0b0 });
    mG1.teil(ellipse(tx, TF, 196, 30, 0, 30), 0xfdfaf2, { kontur: 4 }); mG1.linie([...ellipse(tx, TF, 172, 22, 0, 30), [tx + 172, TF]], 4, 0xc8463c);
    mG1.rechteck(tx - 13, TF + 6, 26, 70, 0x3c8a5a, { kontur: 3 }); mG1.rechteck(tx - 5, TF + 76, 10, 40, 0x3c8a5a, { kontur: 2.5 });
    mG1.rechteck(tx + 34, TF + 8, 12, 50, CREME, { kontur: 2.5 }); mG1.rechteck(tx + 26, TF + 2, 28, 9, GOLD, { kontur: 2.5 }); kerzen.push([sG0, tx + 40, TF + 58, 20]);
    for (const s of [-1, 1]) {
      const gx = tx + s * 108, g = gast[gi + (s > 0 ? 1 : 0)];
      maennchen(ort, sG, gx, 566, 590, { hemd: g[0], haar: g[1], haut: g[2] ? 0xe8b48a : g[1], hut: g[2] ?? undefined, kontur: 3.5, phase: ti * 2 + s, tempo: 1.5 + ti * 0.3 });
      for (const q of [-1, 1]) mG0.rechteck(gx + q * 56 - 8, WB - 6, 16, 190, HOLZ_D, { kontur: 3.5 });
      mG0.rechteck(gx - 74, WB + 170, 148, 28, 0xa82e2c, { kontur: 3.5 });
      mG0.teil([[gx - 68, WB + 196], [gx + 68, WB + 196], [gx + 74, WB + 400], [gx + 40, WB + 440], [gx - 40, WB + 440], [gx - 74, WB + 400]], HOLZ, { kontur: 4, glatt: 1, schatten: 7 });
      mG0.teil([[gx - 44, WB + 230], [gx + 44, WB + 230], [gx + 48, WB + 380], [gx, WB + 410], [gx - 48, WB + 380]], 0xc8463c, { kontur: 3, glatt: 1 });
    }
  });

  // ---------- Kronleuchter (pendelt, Kerzen flackern) ----------
  const sK = ort.schicht(47.5, 1), kK = sK.knoten(); kK.position.set(240, 2700, 0); const KY = -1140;
  const mK = sK.maler({ kontur: 4, eltern: kK });
  for (const [r, a] of [[380, 0.07], [270, 0.1], [180, 0.13]]) mK.flach(ellipse(0, KY + 50, r, r * 0.72, 0, 36), 0xffdc8a, { alpha: a });
  for (let i = 0; i < 26; i++) mK.kreis(0, -20 - i * 30, 9, i % 2 ? GOLD : 0xb8842c, { ry: 15, kontur: 2.5, n: 10 });
  mK.teil([[-16, KY + 330], [16, KY + 330], [26, KY + 200], [12, KY + 90], [34, KY - 10], [0, KY - 70], [-34, KY - 10], [-12, KY + 90], [-26, KY + 200]], GOLD, { glatt: 1, schatten: 6 });
  mK.kreis(0, KY - 86, 18, 0xc8463c, { kontur: 3.5, n: 14 });
  const arme = [[-210, 8], [-130, -26], [-46, -40], [46, -40], [130, -26], [210, 8]];
  for (const [ax, ay] of arme) { mK.linie([[0, KY + 60], [ax * 0.5, KY - 30 + ay * 0.4], [ax, KY + ay]], 13, 0x15121a); mK.linie([[0, KY + 60], [ax * 0.5, KY - 30 + ay * 0.4], [ax, KY + ay]], 7, GOLD); }
  mK.linie([[-214, KY + 12], [-130, KY - 22], [-46, KY - 36], [46, KY - 36], [130, KY - 22], [214, KY + 12]], 5, 0xb8842c);
  for (const [ax, ay] of arme) { mK.teil([[ax - 24, KY + ay + 10], [ax + 24, KY + ay + 10], [ax + 14, KY + ay - 10], [ax - 14, KY + ay - 10]], GOLD, { kontur: 3 }); mK.rechteck(ax - 8, KY + ay + 10, 16, 52, CREME, { kontur: 2.5 }); flamme(ort, sK, ax, KY + ay + 62, 24, ax * 0.1, kK); mK.teil([[ax - 4, KY + ay - 10], [ax + 4, KY + ay - 10], [ax, KY + ay - 34]], 0xc8e4f0, { kontur: 2 }); }
  ort.jeBild((t) => { kK.rotation.z = Math.sin(t * 0.85) * 0.03 + Math.sin(t * 0.31 + 1) * 0.008; });
  for (const [s, x, y, g] of kerzen) { flamme(ort, s, x, y, g, x * 0.07); }

  // ---------- Stühle (Ebene 46) und gedeckte Tische vorn (Ebene 72) ----------
  const sSt = ort.schicht(46, 1), mSt = sSt.maler({ kontur: 4.5 }), sTi = ort.schicht(72, 1), mTi = sTi.maler({ kontur: 4.5 });
  const TISCHE = [[70, 0], [1010, 1]], TT = 770;
  for (const [tx, nr] of TISCHE) {
    for (const cx of [tx + (nr ? -30 : 30)]) {                                                                       // Stuhl hinter dem Tisch
      for (const s of [-1, 1]) mSt.rechteck(cx + s * 78 - 10, 470, 20, 150, HOLZ_D, { kontur: 3.5 });
      mSt.rechteck(cx - 96, 610, 192, 34, 0xc8463c, { kontur: 4 });
      mSt.teil([[cx - 88, 640], [cx + 88, 640], [cx + 96, 1090], [cx + 50, 1140], [cx - 50, 1140], [cx - 96, 1090]], HOLZ, { glatt: 1, schatten: 8 }); mSt.teil([[cx - 60, 700], [cx + 60, 700], [cx + 64, 1040], [cx, 1080], [cx - 64, 1040]], 0xc8463c, { kontur: 3.5, glatt: 1 }); fisch(mSt, cx, 900, 36, GOLD, { kontur: 0, auge: 0xc8463c });
    }
    mTi.flach(ellipse(tx, 336, 250, 36, 0, 30), 0x6e4226, { alpha: 0.42 });
    mTi.teil([[tx - 120, 330], [tx + 120, 330], [tx + 60, 372], [tx - 60, 372]], HOLZ_D, { glatt: 1 }); mTi.rechteck(tx - 24, 360, 48, 200, HOLZ_D, { kontur: 4 });
    mTi.teil([[tx - 286, TT - 20], [tx + 286, TT - 20], [tx + 306, 480], [tx + 220, 440], [tx + 130, 474], [tx + 40, 436], [tx - 50, 474], [tx - 140, 438], [tx - 230, 476], [tx - 306, 446]], 0xfdfaf2, { schatten: 10, schattenFarbe: 0xc8c0b0 });
    for (const x of [-200, -100, 0, 100, 200]) mTi.linie([[tx + x, TT - 60], [tx + x * 1.07, 480]], 3, 0xd8d0c0);
    mTi.linie([[tx - 300, 520], [tx - 230, 500], [tx - 140, 468], [tx - 50, 500], [tx + 40, 466], [tx + 130, 500], [tx + 220, 470], [tx + 302, 508]], 9, 0xc8463c);
    mTi.teil(ellipse(tx, TT, 292, 50, 0, 40), 0xfdfaf2, {}); mTi.linie([...ellipse(tx, TT, 262, 40, 0, 40), [tx + 262, TT]], 5, GOLD);
    // Gedeck: zwei Teller mit Essen, Gläser, Flasche, Kerzenleuchter, Besteck
    for (const s of [-1, 1]) {
      const x = tx + s * 150;
      mTi.teil(ellipse(x, TT - 4, 76, 17, 0, 22), 0xfdfaf2, { kontur: 3.5 }); mTi.linie([...ellipse(x, TT - 4, 58, 11, 0, 20), [x + 58, TT - 4]], 3, 0x7fb0cc);
      if (s < 0) fisch(mTi, x, TT + 4, 40, 0xe8a05a, { kontur: 2.5 }); else { klumpen(mTi, [[x - 14, TT + 6, 22, 14], [x + 16, TT + 4, 20, 12], [x, TT + 14, 16, 10]], 0xd86a3c, { kontur: 2.5, schatten: 3, n: 12 }); mTi.teil(ellipse(x + 30, TT + 2, 12, 7, 0, 10), 0x5a9a3c, { kontur: 2 }); }
      mTi.rechteck(x + s * 92 - 2, TT - 22, 5, 44, STAHL, { kontur: 2 }); mTi.rechteck(x - s * 96, TT + 6, 6, 44, 0xdfeaf2, { kontur: 2 }); mTi.teil([[x - s * 96 - 18, TT + 50], [x - s * 96 + 24, TT + 50], [x - s * 96 + 18, TT + 104], [x - s * 96 - 12, TT + 104]], 0xc8e4f0, { kontur: 3 }); mTi.flach(R(x - s * 96 - 12, TT + 54, x - s * 96 + 18, TT + 78), 0xa82e3c);
    }
    mTi.rechteck(tx + (nr ? 40 : -64), TT + 14, 30, 92, 0x3c8a5a, { kontur: 3.5 }); mTi.rechteck(tx + (nr ? 49 : -55), TT + 106, 12, 50, 0x3c8a5a, { kontur: 3 }); mTi.rechteck(tx + (nr ? 43 : -61), TT + 36, 24, 34, CREME, { kontur: 2 });
    const kx = tx + (nr ? -30 : 30);
    mTi.teil([[kx - 30, TT + 12], [kx + 30, TT + 12], [kx + 10, TT + 30], [kx + 8, TT + 70], [kx - 8, TT + 70], [kx - 10, TT + 30]], GOLD, { kontur: 3.5, glatt: 1 }); mTi.rechteck(kx - 9, TT + 70, 18, 70, CREME, { kontur: 3 });
    for (const [r, a] of [[130, 0.1], [76, 0.16]]) mTi.flach(ellipse(kx, TT + 160, r, r, 0, 26), 0xffd884, { alpha: a });
    flamme(ort, sTi, kx, TT + 140, 30, tx * 0.03);
  }
  // ---------- Vordergrund: Stuhllehne unten rechts ----------
  const sV = ort.schicht(84, 1.12), mV = sV.maler({ kontur: 5.5 });
  mV.teil([[760, -200], [1030, -200], [1040, 200], [980, 262], [810, 262], [750, 200]], HOLZ, { glatt: 1, schatten: 12 }); mV.teil([[800, -200], [990, -200], [996, 170], [895, 214], [794, 170]], 0xc8463c, { glatt: 1, kontur: 4.5 }); fisch(mV, 895, 40, 54, GOLD, { kontur: 0, auge: 0xc8463c });

  return ort.fertig({ mitte: [540, 450], tisch_links: [100, 470], tisch_rechts: [980, 470], bar: [-40, 450], tuer: [TX, 450], treppe: [SX - 60, 450], galerie: [540, GA + 64], fenster_links: [325, 1150], fenster_rechts: [885, 1150], rahmen: [612, 1590], leuchter: [240, 2700 + KY], loch: LO, einschlag: [600, 600] }, { massstab: 0.6 });
}

// =====================================================================================================================
function kueche(b, opt) {
  const ort = new Ort(b, { breite: 2600, hoehe: 3000, y0: -450, boden: 450 });
  const X0 = ort.x0 - 120, X1 = ort.x1 + 120, WB = 600, DE = 2140, rz = zufall(29), FLIESE = 0xf4f8fa, FUGE = 0xb8d4e8;
  const OB = [[-700, -300], [80, 400], [560, 880], [1500, 1900]], OU = 1770, OO = 2030, DR = [900, 1400, 1010, 1470];                // Oberlichter (x), Durchreiche

  // ---------- Himmel hinter den Oberlichtern, Saal hinter der Durchreiche ----------
  const s0 = ort.schicht(1, 0.92), m0 = s0.maler({ kontur: 0 }); himmel(m0, X0 - 100, X1 + 100, 1500, 2200, [0xbcecf0, 0x92dcf0, 0x6cc8ec, 0x52b6e6]);
  wolkenZug(ort, ort.schicht(2, 0.92), [{ x: -600, y: 1850, b: 260, h: 70, v: 16, seed: 2 }, { x: 100, y: 1880, b: 300, h: 76, v: 13, seed: 4 }, { x: 760, y: 1840, b: 240, h: 64, v: 18, seed: 6 }, { x: 1400, y: 1870, b: 280, h: 72, v: 14, seed: 8 }], { kontur: 2.5 });
  const sSa = ort.schicht(4, 0.96), mSa = sSa.maler({ kontur: 3 });
  mSa.flach(R(DR[0] - 80, DR[2] - 80, DR[1] + 80, DR[3] + 80), 0xa83630); mSa.rechteck(DR[0] - 80, DR[2] - 80, 660, 130, HOLZ, { kontur: 3 });
  mSa.rechteck(1180, 1150, 150, 240, 0x8fdcf0, { kontur: 3, konturFarbe: HOLZ_H }); mSa.flach(R(1180, 1150, 1330, 1210), 0x30bccc); mSa.linie([[1255, 1150], [1255, 1390]], 6, HOLZ_H);
  for (const [r, a] of [[150, 0.14], [96, 0.2], [50, 0.5]]) mSa.flach(ellipse(1010, 1400, r, r * 0.8, 0, 26), 0xffdc8a, { alpha: a });
  maennchen(ort, sSa, 1150, 930, 330, { tun: 'gehen', weg: 380, tempo: 0.6, hemd: 0xfdfaf2, hose: 0x2a2832, haar: 0x3a2a20, kontur: 3 });
  maennchen(ort, sSa, 980, 940, 290, { hemd: 0x3c7ac8, haar: 0xd8a84a, kontur: 3, tempo: 1.7 });

  // ---------- Boden (Schachbrett), Fliesenwand mit Oberlichtern und Durchreiche ----------
  const sW = ort.schicht(12, 1), mW = sW.maler({ kontur: 4 });
  const VX = 540, VY = 1100, px = (x, y) => VX + (x - VX) * (VY - y) / (VY - WB), reihen = [WB, 548, 484, 404, 304, 180, 26, -166, -406, -700];
  mW.flach(R(X0, ort.y0 - 300, X1, WB), 0xeef2f4);
  for (let r = 0; r < reihen.length - 1; r++) for (let c = -34; c < 34; c++) { if ((r + c) & 1) continue; const a = c * 130, y0 = reihen[r], y1 = reihen[r + 1]; mW.flach([[px(a, y0), y0], [px(a + 130, y0), y0], [px(a + 130, y1), y1], [px(a, y1), y1]], 0x6ea4d0); }
  for (const y of reihen) mW.linie([[X0, y], [X1, y]], 2.5, 0x4a7aa8);
  for (let c = -34; c < 34; c++) mW.flach([[px(c * 130, WB) - 1.2, WB], [px(c * 130, WB) + 1.2, WB], [px(c * 130, -700) + 3, -700], [px(c * 130, -700) - 3, -700]], 0x4a7aa8);
  mW.flach(R(X0, WB - 60, X1, WB), 0x4a7aa8, { art: 2 });
  wandMitFenstern(mW, X0, X1, WB, 1560, [DR], FLIESE);
  wandMitFenstern(mW, X0, X1, 1559, DE, OB.map(([a, c]) => [a, c, OU, OO]), 0xfaf2d6);
  for (let x = X0 + 10; x < X1; x += 64) if (x < DR[0] - 4 || x > DR[1] + 4) mW.linie([[x, WB], [x, 1560]], 2.5, FUGE); else { mW.linie([[x, WB], [x, DR[2]]], 2.5, FUGE); mW.linie([[x, DR[3]], [x, 1560]], 2.5, FUGE); }
  for (let y = WB + 64; y < 1560; y += 64) { mW.linie([[X0, y], [DR[0], y]], 2.5, FUGE); mW.linie([[DR[1], y], [X1, y]], 2.5, FUGE); if (y < DR[2] || y > DR[3]) mW.linie([[DR[0], y], [DR[1], y]], 2.5, FUGE); }
  const inDR = (x, y) => x + 64 > DR[0] && x < DR[1] && y + 64 > DR[2] && y < DR[3];
  for (let j = 0, y = WB; y < 1560; y += 64, j++) for (let i = 0, x = X0 + 10; x < X1; x += 64, i++) {
    if (inDR(x, y)) continue;
    if (j < 2 ? (i + j) % 2 === 0 : j === 13 || (j === 14 && i % 2 === 0)) mW.flach(R(x + 2, y + 2, x + 62, y + 62), BLAU);
    else if (j > 2 && j < 13 && rz() > 0.9) { if (rz() > 0.5) mW.flach(R(x + 2, y + 2, x + 62, y + 62), 0x8fc4ea); else fisch(mW, x + 34, y + 32, 22, BLAU, { kontur: 0, auge: FLIESE, links: rz() > 0.5 }); }
  }
  mW.rechteck(X0, 1548, X1 - X0, 22, BLAU, { kontur: 3.5 }); mW.rechteck(X0, WB, X1 - X0, 26, 0x24588e, { kontur: 3 });
  for (const [a, c] of OB) { mW.linie([[a, OU], [a, OO], [c, OO], [c, OU], [a, OU], [a, OU + 60]], 34, 0x15121a); mW.linie([[a, OU], [a, OO], [c, OO], [c, OU], [a, OU], [a, OU + 60]], 24, 0xfdfaf2); for (const u of [1 / 3, 2 / 3]) { mW.linie([[a + (c - a) * u, OU], [a + (c - a) * u, OO]], 12, 0x15121a); mW.linie([[a + (c - a) * u, OU], [a + (c - a) * u, OO]], 6, 0xfdfaf2); } mW.flach([[a + 40, OU + 20], [a + 100, OU + 20], [a + 180, OO - 20], [a + 120, OO - 20]], 0xffffff, { alpha: 0.3 }); mW.rechteck(a - 30, OU - 34, c - a + 60, 26, 0xfdfaf2, { kontur: 3.5 }); }
  mW.rechteck(X0, DE, X1 - X0, 900, 0xf2e6c8, { kontur: 4 }); for (let x = X0 + 80; x < X1; x += 420) mW.rechteck(x, DE - 50, 70, 64, HOLZ_H, { kontur: 4, schatten: 6, gleich: true }); mW.rechteck(X0, DE - 12, X1 - X0, 26, HOLZ, { kontur: 3.5 });
  // Durchreiche: Rahmen, Sims mit Tellern und Glocke, Fisch-Schild, Bestellzettel
  mW.linie([[DR[0], DR[2]], [DR[0], DR[3]], [DR[1], DR[3]], [DR[1], DR[2]]], 44, 0x15121a); mW.linie([[DR[0], DR[2]], [DR[0], DR[3]], [DR[1], DR[3]], [DR[1], DR[2]]], 34, HOLZ_H);
  mW.rechteck(DR[0] - 50, DR[2] - 34, DR[1] - DR[0] + 100, 46, HOLZ, { kontur: 4.5, schatten: 6, gleich: true });
  mW.teil(ellipse(1150, DR[3] + 90, 170, 62, 0, 30), HOLZ_H, { kontur: 4.5, schatten: 7 }); fisch(mW, 1150, DR[3] + 90, 104, 0x7fb0cc, { kontur: 3.5 });
  mW.linie([[DR[0] + 20, DR[3] - 40], [DR[1] - 20, DR[3] - 40]], 5, 0x15121a);
  const mZe = sW.maler({ kontur: 2.5 });
  mZe.wiege((x, y) => { const k = Math.max(0, (DR[3] - 40 - y) / 100); return [9 * k, 0, x * 0.03, 2.4]; });
  for (let i = 0; i < 5; i++) { const x = DR[0] + 70 + i * 92; mZe.rechteck(x - 26, DR[3] - 140, 52, 100, i % 2 ? 0xfdfaf2 : 0xfff2b0, {}); for (const y of [-64, -84, -104]) mZe.linie([[x - 16, DR[3] + y], [x + 14, DR[3] + y]], 3, 0x6a6a72); mZe.rechteck(x - 8, DR[3] - 50, 16, 20, 0xc8463c, { kontur: 2 }); }
  mZe.wiege(null);
  const SY = DR[2] + 12;
  mW.teil(ellipse(990, SY + 8, 78, 16, 0, 22), 0xfdfaf2, { kontur: 3.5 }); fisch(mW, 990, SY + 20, 44, 0xe8a05a, { kontur: 2.5 }); mW.teil(ellipse(1030, SY + 14, 12, 7, 0, 10), 0xf4d43c, { kontur: 2 });
  mW.teil([[1110, SY + 56], [1220, SY + 56], [1200, SY], [1130, SY]], 0xfdfaf2, { kontur: 3.5, glatt: 1 }); mW.linie([[1116, SY + 44], [1214, SY + 44]], 4, BLAU); mW.teil(ellipse(1165, SY + 58, 50, 12, 0, 16), 0xe8873c, { kontur: 2.5 });
  mW.teil([[1290, SY], [1350, SY], [1344, SY + 10], [1296, SY + 10]], EISEN, { kontur: 3 }); mW.teil([[1296, SY + 10], [1344, SY + 10], [1336, SY + 40], [1320, SY + 50], [1304, SY + 40]], GOLD, { kontur: 3.5, glatt: 1 }); mW.kreis(1320, SY + 56, 7, EISEN, { kontur: 2.5, n: 8 });

  // ---------- Regal und Tür links, Spüle und Schrank rechts ----------
  const TX = -720;
  mW.rechteck(TX - 150, WB, 300, 1230, 0x24588e, { kontur: 5 }); mW.rechteck(TX - 122, WB + 30, 244, 1170, 0xfdfaf2, { kontur: 4, schatten: 8, gleich: true }); mW.kreis(TX, WB + 900, 60, BLAU, { kontur: 4, n: 24 }); mW.kreis(TX, WB + 900, 44, 0xffe0a0, { kontur: 3, n: 20 }); mW.rechteck(TX + 70, WB + 470, 20, 150, STAHL, { kontur: 3 }); mW.rechteck(TX - 122, WB + 30, 244, 90, STAHL, { kontur: 3 });
  const sR = ort.schicht(30, 1), mR = sR.maler({ kontur: 4 });
  for (const x of [-540, -300]) mR.rechteck(x - 12, WB - 10, 24, 960, STAHL, { kontur: 3.5 });
  for (const [y, i] of [[WB + 40, 0], [WB + 330, 1], [WB + 620, 2], [WB + 900, 3]]) {
    mR.rechteck(-552, y, 264, 22, STAHL, { kontur: 3.5 });
    if (i === 0) { mR.teil([[-520, y + 22], [-420, y + 22], [-410, y + 150], [-450, y + 200], [-490, y + 200], [-530, y + 150]], 0xe8dcc0, { glatt: 1, schatten: 8 }); mR.teil([[-400, y + 22], [-310, y + 22], [-304, y + 130], [-340, y + 176], [-370, y + 176], [-406, y + 130]], 0xd8c8a4, { glatt: 1, schatten: 7 }); }
    else if (i === 1) { for (let k = 0; k < 9; k++) mR.rechteck(-530, y + 22 + k * 10, 110, 10, 0xfdfaf2, { kontur: 2.5 }); mR.linie([[-528, y + 108], [-422, y + 108]], 3, BLAU); for (let k = 0; k < 3; k++) mR.teil([[-400 + k * 2, y + 22 + k * 46], [-312 - k * 2, y + 22 + k * 46], [-304 - k * 2, y + 68 + k * 46], [-408 + k * 2, y + 68 + k * 46]], 0xfdfaf2, { kontur: 3, glatt: 1 }); }
    else if (i === 2) { topf(120, 120, STAHL)({ linie() {}, teil: (p, f, o) => mR.teil(schiebe(p, -470, y + 212), f, o), rechteck: (a, c, w, h, f, o) => mR.rechteck(a - 470, c + y + 212, w, h, f, o), flach: (p, f, o) => mR.flach(schiebe(p, -470, y + 212), f, o) }); mR.teil([[-390, y + 22], [-306, y + 22], [-300, y + 110], [-396, y + 110]], 0xc8743a, { glatt: 1, schatten: 6 }); mR.rechteck(-400, y + 106, 104, 12, 0xa85a2a, { kontur: 3 }); }
    else { for (const [x, f, h] of [[-510, 0xc8463c, 90], [-456, 0x5a9a5a, 110], [-400, 0xe2b040, 80], [-344, BLAU, 100]]) { mR.rechteck(x - 22, y + 22, 44, h, f, { kontur: 3 }); mR.rechteck(x - 25, y + 22 + h, 50, 14, 0x3a3844, { kontur: 2.5 }); mR.rechteck(x - 15, y + 40, 30, 26, CREME, { kontur: 2 }); } }
  }
  // Spüle und hoher Schrank rechts
  mR.rechteck(1460, WB - 10, 480, 400, 0xfdfaf2, { kontur: 4.5, schatten: 10, gleich: true }); for (const x of [1476, 1708]) { mR.rechteck(x, WB + 40, 216, 300, 0xdfeaf2, { kontur: 3.5 }); mR.rechteck(x + 30, WB + 70, 156, 240, 0xfdfaf2, { kontur: 2.5 }); mR.rechteck(x + 86, WB + 300, 44, 12, BLAU, { kontur: 2.5 }); }
  mR.rechteck(1444, WB + 386, 512, 30, STAHL, { kontur: 4 }); mR.rechteck(1540, WB + 300, 260, 110, STAHL, { kontur: 4, schatten: 6, gleich: true });
  mR.linie([[1670, WB + 416], [1670, WB + 560], [1700, WB + 590], [1740, WB + 590], [1760, WB + 566], [1760, WB + 530]], 26, 0x15121a); mR.linie([[1670, WB + 416], [1670, WB + 560], [1700, WB + 590], [1740, WB + 590], [1760, WB + 566], [1760, WB + 534]], 16, STAHL);
  for (const [x, f] of [[1610, 0xc8463c], [1830, BLAU]]) { mR.rechteck(x - 8, WB + 416, 16, 34, STAHL, { kontur: 2.5 }); mR.rechteck(x - 26, WB + 448, 52, 12, f, { kontur: 2.5 }); }
  const mTr = sR.maler({ kontur: 2 }); mTr.teil([[0, 12], [7, -2], [0, -10], [-7, -2]], 0x8fd8ea, { glatt: 1 });
  ort.jeBild((t) => { const u = mod(t * 0.8, 1), f = u < 0.3 ? u / 0.3 : 1; mTr.mesh.position.set(1760, WB + 516 - (u < 0.3 ? 0 : ((u - 0.3) / 0.7) ** 2 * 100), 0); mTr.mesh.scale.set(f, f, 1); });

  // ---------- lange Herdzeile, Haube, Stange mit Töpfen ----------
  const sH = ort.schicht(32, 1), mH = sH.maler({ kontur: 4 }), HX0 = -230, HX1 = 790, HT = 1000, TY = HT + 30;
  for (let x = HX0 + 10; x < HX1; x += 250) mH.rechteck(x, WB - 14, 30, 50, 0x2a2832, { kontur: 3.5 });
  mH.rechteck(HX0, WB + 30, HX1 - HX0, HT - WB - 30, 0xe9eff3, { kontur: 4.5, schatten: 12, gleich: true });
  mH.rechteck(HX0, WB + 30, HX1 - HX0, 26, BLAU, { kontur: 3 }); mH.rechteck(HX0, HT - 100, HX1 - HX0, 100, 0xd4dde4, { kontur: 3.5 });
  mH.rechteck(HX0 - 16, HT, HX1 - HX0 + 32, 30, 0x2a2832, { kontur: 4 }); mH.linie([[HX0 - 10, HT + 22], [HX1 + 10, HT + 22]], 4, 0x6a6878);
  const glut = [];
  for (let i = 0; i < 3; i++) {
    const x = HX0 + 20 + i * 340;
    mH.rechteck(x, WB + 80, 300, 250, 0xf8fafc, { kontur: 4 }); mH.rechteck(x + 36, WB + 120, 228, 130, 0x2a2832, { kontur: 3.5 });
    const mg = sH.maler({ kontur: 0 }); mg.flach(R(x + 44, WB + 128, x + 256, WB + 242), 0xff9a3c); mg.flach(R(x + 54, WB + 134, x + 246, WB + 180), 0xffd060); glut.push([mg.mesh, i]);
    mH.rechteck(x + 30, WB + 284, 240, 16, STAHL, { kontur: 3 }); fisch(mH, x + 150, WB + 100, 16, BLAU, { kontur: 0, auge: 0xf8fafc });
    for (let k = 0; k < 4; k++) { const kx2 = x + 50 + k * 66; mH.kreis(kx2, HT - 50, 22, 0xfdfaf2, { kontur: 3, n: 16 }); mH.kreis(kx2, HT - 50, 12, BLAU, { kontur: 2.5, n: 12 }); mH.linie([[kx2, HT - 50], [kx2 + (k % 2 ? 8 : -6), HT - 38]], 4, 0x15121a); }
  }
  ort.jeBild((t) => { for (const [me, i] of glut) { const f = 0.9 + 0.1 * Math.sin(t * 7 + i * 2) * Math.sin(t * 2.3 + i); me.scale.set(1, f, 1); me.position.y = (WB + 128) * (1 - f); } });
  const BR = [-140, 30, 200, 370, 540, 700];
  for (const x of BR) { mH.rechteck(x - 66, TY, 132, 12, 0x15131a, { kontur: 2.5 }); for (let i = 0; i < 5; i++) flamme(ort, sH, x - 46 + i * 23, TY + 10, 20 + (i % 2) * 6, x + i * 1.7); }
  const mP = sH.maler({ kontur: 4 });
  // großer Suppentopf, Bratpfanne mit Fisch, Kupfertopf, Wok, kleiner Topf
  for (const s of [-1, 1]) mP.rechteck(-140 + s * 96 - 16, TY + 150, 32, 22, STAHL, { kontur: 3.5 });
  mP.teil([[-226, TY + 30], [-54, TY + 30], [-50, TY + 220], [-230, TY + 220]], STAHL, { glatt: 1, schatten: 10 }); mP.flach(R(-212, TY + 44, -194, TY + 206), 0xf0f4f8); mP.rechteck(-238, TY + 214, 196, 16, 0x9aa4b0, { kontur: 3 });
  mP.teil(ellipse(-140, TY + 226, 80, 10, 0, 16), 0xe8a05a, { kontur: 0 });
  mP.rechteck(-30, TY + 30, 126, 34, 0x2a2832, { kontur: 3.5 }); mP.rechteck(90, TY + 44, 96, 14, 0x2a2832, { kontur: 3 }); fisch(mP, 32, TY + 74, 46, 0xe8a05a, { kontur: 2.5 });
  mP.teil([[130, TY + 30], [272, TY + 30], [278, TY + 150], [124, TY + 150]], 0xc8743a, { glatt: 1, schatten: 9 }); mP.flach(R(142, TY + 44, 158, TY + 138), 0xe8a878); mP.rechteck(116, TY + 144, 170, 14, 0xa85a2a, { kontur: 3 }); mP.teil([[124, TY + 158], [278, TY + 158], [250, TY + 182], [152, TY + 182]], 0xd88a50, { glatt: 1, kontur: 3.5 }); mP.kreis(201, TY + 192, 12, 0x2a2832, { kontur: 3, n: 12 });
  mP.teil([[290, TY + 110], [450, TY + 110], [420, TY + 46], [370, TY + 30], [320, TY + 46]], 0x3a3844, { glatt: 1, schatten: 7 }); mP.rechteck(446, TY + 96, 90, 14, 0x8a5a34, { kontur: 3 }); klumpen(mP, [[340, TY + 116, 22, 14], [372, TY + 122, 24, 16], [404, TY + 116, 20, 13]], 0x5a9a3c, { kontur: 2.5, schatten: 3, n: 12 }); mP.kreis(388, TY + 128, 9, 0xe2402c, { kontur: 2, n: 8 });
  mP.teil([[486, TY + 30], [594, TY + 30], [598, TY + 120], [482, TY + 120]], 0xfdfaf2, { glatt: 1, schatten: 7 }); mP.linie([[486, TY + 100], [594, TY + 100]], 6, BLAU); mP.rechteck(594, TY + 96, 80, 13, 0x2a2832, { kontur: 3 });
  mP.teil([[650, TY + 30], [752, TY + 30], [744, TY + 96], [658, TY + 96]], STAHL, { glatt: 1, schatten: 6 }); mP.teil([[654, TY + 96], [748, TY + 96], [730, TY + 114], [672, TY + 114]], 0x9aa4b0, { glatt: 1, kontur: 3 }); mP.kreis(701, TY + 122, 9, 0x2a2832, { kontur: 2.5, n: 10 });
  rauch(ort, sH, -140, TY + 232, { n: 6, hoehe: 330, drift: 30, dauer: 4.4, groesse: 1.1, farbe: 0xffffff });
  rauch(ort, sH, 201, TY + 200, { n: 4, hoehe: 260, drift: -24, dauer: 3.6, groesse: 0.7, farbe: 0xffffff });
  rauch(ort, sH, 372, TY + 136, { n: 4, hoehe: 240, drift: 40, dauer: 3.0, groesse: 0.65, farbe: 0xf6f4ee });
  rauch(ort, sH, 701, TY + 128, { n: 3, hoehe: 200, drift: 20, dauer: 3.3, groesse: 0.5, farbe: 0xffffff });
  // Abzugshaube mit Fisch-Zeichen und zwei Rohren
  for (const x of [-20, 450]) { mH.rechteck(x, 1740, 70, DE - 1740, 0xaab4c0, { kontur: 4, schatten: 7, gleich: true }); mH.rechteck(x - 6, 1900, 82, 16, 0x8a94a2, { kontur: 3 }); }
  mH.teil([[HX0 - 50, 1580], [HX1 + 50, 1580], [HX1 - 70, 1750], [HX0 + 70, 1750]], STAHL, { kontur: 4.5, schatten: 12, gleich: true });
  mH.flach([[HX0 + 10, 1596], [HX0 + 70, 1596], [HX0 + 150, 1736], [HX0 + 110, 1736]], 0xf0f4f8);
  mH.rechteck(HX0 - 60, 1540, HX1 - HX0 + 120, 50, BLAU, { kontur: 4.5 }); for (let x = HX0 - 30; x < HX1 + 50; x += 70) mH.kreis(x, 1565, 6, 0xfdfaf2, { kontur: 2, n: 8 });
  mH.teil(ellipse(280, 1664, 120, 52, 0, 28), 0xfdfaf2, { kontur: 4 }); fisch(mH, 284, 1664, 76, BLAU, { kontur: 3, auge: 0xfdfaf2 });
  const RY = 1500; mH.rechteck(HX0 - 20, RY - 7, HX1 - HX0 + 40, 14, STAHL, { kontur: 3.5 }); for (const x of [HX0, 280, HX1]) mH.rechteck(x - 7, RY, 14, 44, 0x8a94a2, { kontur: 3 });
  const hk = [];
  [[-170, topf(110, 90, STAHL)], [-60, kelle(STAHL)], [40, pfanne(58, 0xc8743a, 0xa85a2a)], [150, topf(90, 76, 0xc8743a)], [250, kelle(0xc8743a)], [340, pfanne(50, 0x3a3844, 0x24222c)], [450, topf(120, 96, STAHL)], [560, kelle(STAHL)], [650, pfanne(56, 0xc8743a, 0xa85a2a)], [740, topf(80, 70, 0x3a3844)]].forEach(([x, fn]) => hk.push([haenger(sH, x, RY - 4, fn), x]));
  ort.jeBild((t) => { for (const [k, x] of hk) k.rotation.z = Math.sin(t * 0.85 - 0.3) * 0.035 + Math.sin(t * 2 + x * 0.02) * 0.012; });

  // ---------- zwei Hängelampen mit Lichtkegel ----------
  const sL = ort.schicht(46, 1), lampen = [];
  for (const lx of [150, 860]) {
    const k = sL.knoten(); k.position.set(lx, DE - 20, 0); const k2 = sL.knoten(k); k2.position.y = -190; const m = sL.maler({ kontur: 4, eltern: k2 });
    m.flach([[-96, -330], [96, -330], [520, -1750], [-520, -1750]], 0xfff6d0, { alpha: 0.07 });
    for (const [r, a] of [[200, 0.1], [130, 0.14]]) m.flach(ellipse(0, -330, r, r * 0.8, 0, 28), 0xfff0b0, { alpha: a });
    m.linie([[0, 190], [0, -240]], 10, 0x15121a); m.linie([[0, 190], [0, -240]], 5, 0x6a6878); m.rechteck(-18, 184, 36, 18, STAHL, { kontur: 3 });
    m.kreis(0, -338, 38, 0xfffbe0, { ry: 28, kontur: 3, n: 18 });
    m.rechteck(-24, -262, 48, 26, BLAU, { kontur: 3.5 }); m.teil([[-36, -262], [36, -262], [120, -330], [-120, -330]], 0xfdfaf2, { kontur: 4, schatten: 8, glatt: 1 }); m.rechteck(-126, -342, 252, 16, BLAU, { kontur: 3.5 });
    lampen.push(k);
  }
  ort.jeBild((t) => lampen.forEach((k, i) => { k.rotation.z = Math.sin(t * 0.85 - 0.4 + i * 0.5) * 0.04; }));

  // ---------- Arbeitstisch vorn (Ebene 72) ----------
  const sT = ort.schicht(72, 1), mT = sT.maler({ kontur: 4.5 }), CX0 = 500, CX1 = 1130, CB = 330, CT = 770;
  mT.flach(ellipse((CX0 + CX1) / 2, CB + 4, 350, 34, 0, 30), 0x4a7aa8, { alpha: 0.4 });
  for (const x of [CX0 + 20, CX1 - 54]) mT.rechteck(x, CB, 34, CT - CB - 50, STAHL, { kontur: 4, schatten: 5, gleich: true, schraffur: false });
  mT.rechteck(CX0 + 10, CB + 110, CX1 - CX0 - 20, 26, 0xaab4c0, { kontur: 4 });
  topf(150, 120, 0xc8743a)({ linie() {}, teil: (p, f, o) => mT.teil(schiebe(p, 640, CB + 326), f, o), rechteck: (a, c, w, h, f, o) => mT.rechteck(a + 640, c + CB + 326, w, h, f, o), flach: (p, f, o) => mT.flach(schiebe(p, 640, CB + 326), f, o) });
  mT.teil([[780, CB + 136], [900, CB + 136], [912, CB + 250], [860, CB + 290], [820, CB + 290], [768, CB + 250]], 0xe8dcc0, { glatt: 1, schatten: 8 }); mT.linie([[812, CB + 262], [870, CB + 262]], 7, 0x8a6a40);
  for (let k = 0; k < 3; k++) mT.rechteck(950, CB + 136 + k * 38, 130, 36, k % 2 ? HOLZ_H : 0xb48a5a, { kontur: 3.5 });
  mT.rechteck(CX0 - 10, CT - 92, CX1 - CX0 + 20, 60, 0xd4dde4, { kontur: 4.5, schatten: 6, gleich: true }); mT.rechteck(CX0 + 250, CT - 78, 130, 14, 0x8a94a2, { kontur: 3 });
  mT.teil([[CX0 - 24, CT - 30], [CX1 + 24, CT - 30], [CX1 + 2, CT + 30], [CX0 - 2, CT + 30]], 0xeacf9a, { kontur: 4.5 });
  for (let i = 1; i < 9; i++) { const u = i / 9; mT.linie([[CX0 - 24 + (CX1 - CX0 + 48) * u, CT - 30], [CX0 - 2 + (CX1 - CX0 + 4) * u, CT + 30]], 2.5, 0xc8a468); }
  mT.rechteck(CX0 - 24, CT - 50, CX1 - CX0 + 48, 22, 0xd8b678, { kontur: 4.5 });
  // Brett mit großem Fisch und Beil (links), Schüssel, Gemüse, Tellerstapel (rechts)
  mT.teil([[530, CT - 16], [800, CT - 16], [786, CT + 18], [546, CT + 18]], 0xc89a5a, { kontur: 3.5 }); mT.rechteck(530, CT - 26, 270, 12, 0xa87a44, { kontur: 3 });
  fisch(mT, 650, CT + 22, 96, 0x7fb0cc, { kontur: 3.5 }); mT.flach(ellipse(650, CT + 12, 60, 10, 0, 16), 0xdfeef4);
  mT.teil([[760, CT + 10], [830, CT + 10], [836, CT + 70], [760, CT + 60]], 0xdfe6ee, { kontur: 3.5 }); mT.rechteck(786, CT + 62, 22, 86, 0x8a5a34, { kontur: 3.5 }); mT.flach(R(764, CT + 14, 832, CT + 24), 0xfdfaf2);
  mT.teil([[866, CT + 60], [990, CT + 60], [966, CT - 2], [890, CT - 2]], BLAU, { glatt: 1, kontur: 3.5 }); mT.linie([[872, CT + 48], [984, CT + 48]], 5, 0xfdfaf2);
  for (const [x, y, f] of [[900, 70, 0xe2402c], [932, 80, 0xf4d43c], [962, 70, 0xe2402c]]) mT.kreis(x, CT + y, 19, f, { kontur: 3, n: 14 });
  mT.teil([[1004, CT + 2], [1046, CT + 66], [1060, CT + 58], [1022, CT - 4]], 0xfaf6e6, { kontur: 3, glatt: 1 }); mT.teil([[1046, CT + 66], [1076, CT + 118], [1058, CT + 82], [1096, CT + 100], [1062, CT + 60]], 0x4f9a3c, { kontur: 3 });
  for (let k = 0; k < 6; k++) mT.rechteck(1066, CT - 6 + k * 9, 100, 9, 0xfdfaf2, { kontur: 2.5 });

  // ---------- Vordergrund: Mehlsack und Korb unten links ----------
  const sV = ort.schicht(84, 1.12), mV = sV.maler({ kontur: 5 });
  mV.teil([[-80, -80], [170, -80], [196, 110], [140, 220], [100, 180], [60, 230], [10, 180], [-40, 214], [-100, 100]], 0xe8dcc0, { glatt: 1, schatten: 12 }); mV.linie([[0, 180], [116, 184]], 9, 0x8a6a40); fisch(mV, 40, 40, 60, BLAU, { kontur: 0, auge: 0xe8dcc0 });
  mV.teil([[200, -80], [420, -80], [444, 110], [176, 110]], 0xc89a5a, { kontur: 5, schatten: 10 }); for (let y = -50; y < 110; y += 40) mV.linie([[190, y], [432, y]], 4, 0x8a6238);
  for (const [x, f] of [[240, 0xe2402c], [300, 0xf08a2c], [360, 0x8ac85a], [270, 0xf4d43c]]) mV.kreis(x, 128, 34, f, { kontur: 4, n: 18, schatten: 5 });

  return ort.fertig({ frei: [250, 450], herd: [120, 450], hinter_tisch: [830, 470], vor_tisch: [830, 300], durchreiche: [1150, DR[2]], tuer: [TX, 450], spuele: [1670, 450] }, { massstab: 0.6 });
}
