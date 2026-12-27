// muellberg_brand.js – Der Müllberg (Gray Terminal) von außen, für aceleben01. Abgeleitet von muellberg_schuppen.js (Farben, Müll) und samurai_dach.js (Feuer).
// Freie Fläche vor dem Müllberg. Links der Schuppen aus B05 (von außen, mit dem Bruchloch). Rechts ein umgestürzter Karren. Hinten Müllhaufen in drei Tiefen,
// der Kamm des Müllbergs und die hohe Stadtmauer. Palette wie im Schuppen: Rostbraun, Graugrün, schmutziges Gelb, Lichtgold. Dazu bei Feuer Orange gegen Nachtviolett.
//
// Szenen: C03 (feuer: 1, zeit: 'nacht') · B05 „draußen“ und C02 (feuer: 0, zeit: 'abend').
//
// Optionen:
//   teil:  'hang' (einzige Ansicht; die Totale ist nur Kamera, siehe mehr.totale)
//   zeit:  'nacht' (Standard) | 'abend'
//   feuer: 0 … 1 (Standard 1). 1 = alles brennt, der Schuppen ist ausgebrannt (verkohlte Wand, Dach weg, Flammen schlagen oben heraus).
//          0,4 = es fängt an (Schuppen steht noch, Flammen am Dach, wenig Rauch). Umschaltpunkt Schuppen: feuer >= 0,5.
//          0 = kein Feuer, keine Glut, kein Feuerschein, nur dünner Müllrauch.
//   leute: true (Standard) | false = ohne die fliehenden Leute weit hinten am Kamm (gibt es nur mit Feuer).
//
// Maße: breite 3000 (x −960 … 2040), hoehe 3200, y0 −500 (y −500 … 2700), boden 400. Bodenkante hinten (Horizont der Spielfläche): y 520.
// Figuren: auf y 400 ± 60, Ebene 50–71. Kind Maßstab 0,55 (Haarspitzen bei y 1050), Erwachsene 0,40–0,50 (Kopf bis y 1280).
//
// Anker (Standplätze): mitte, ace [540,400] · pirat_1 [860,410], pirat_2 [1040,385], pirat_3 [1220,420], pirat_4 [150,440]
//   vor_schuppen [240,400] (Ace in B05), ruffy [520,400], sabo [−20,430], sabo_weg [760,400] (Sabo in C02) · dadan_ein [−350,400], flucht [−850,400] (nur nach links)
// Anker (nur Marken, KEIN Standplatz bei Feuer, dort brennt es): feuer_gross [1500,750] · karren [1470,400] · haufen_r [1650,400]
// Anker (nur Marken): ring [540,770] (Aces Brust, Mitte der Druckringe) · bruchloch [−130,760] (Mitte des Lochs in der Schuppenwand; nur ohne Feuer zu sehen)
//   mauer [540,1500] (Oberkante) · pfuetze [930,235] · schuppen_dach [−360,1350] · haufen_l [−900,400] (kein Haufen mehr: linke Schuppenecke mit Fass und Kiste)
// Schuppen: x −800 … 80, Wandfuß y 500, Traufe y 1210.
// mehr: feuer (0…1), nacht (true/false), ton, y0, totale { x, y, zoom } (Vorschlag für die weite Einstellung).
//
// Ebenen (Parallaxe): 0 Himmel (0,05) · 3 Rauchballen bzw. Wolken (0,12) · 5 Krähen (0,2) · 6 Stadtmauer (0,2)
//   10 Kamm des Müllbergs (0,35), darin von hinten nach vorn: Flammen, fliehende Leute (nur Feuer), der Kamm selbst · 12 Rauchsäulen (0,4) · 14 mittlere Haufen mit Hütten (0,55) · 22 nahe Haufen (0,9) · 23 Krähen auf den nahen Haufen (0,9; nur ohne Feuer)
//   26 Boden (1) · 30 Schuppen und größte Flamme (1) · 32 Karren, Feuerinseln, Glut (1)
//   34 hinter den Figuren: Funken, Asche bzw. Papier, Staub, Krähen (1) · VOR den Figuren: 84 Ecken unten (1,12; nur y < 260) und ganz unten ein Wall aus Schutt (y < −230, nur in weiten Einstellungen zu sehen) · 86 wenige Funken und Flocken, nur unter y 760,
//   bzw. Papier und Staub unter y 420 (1,1) · 88 Feuerschein (1; höchstens 25 % Deckung)
//
// Bewegt mit Feuer: Flammen in vier Tiefen, Rauchsäulen, ziehende Rauchballen, Funken steigen, Asche fällt, Feuerschein pulsiert, brennende Bretter stürzen ab
//   (alle 5,2 s eines: Schuppen bei Ort-Zeit 0, Hütte auf dem Kamm x 930 bei 5,2 s, Hütte in der Mitte x 1010 bei 10,4 s; je Stelle alle 15,6 s),
//   Hitzeflimmern über den Kamm-Flammen, Krähen fliehen nach links, kleine Leute laufen am Kamm weg, die Pfütze flackert, Glut glimmt (auch in den Ritzen des Schuppens).
// Bewegt ohne Feuer: dünner Müllrauch, Wolken ziehen, Krähen kreisen und hüpfen auf den Haufen, Papierfetzen wehen, Fliegen kreisen, Staub treibt, Lampenschein im Bruchloch flackert.
//
// Rücksicht (Das Kind steht nie in den Flammen):
//   · Der Streifen x 100 … 950 ist auf der Spielebene frei von Feuer. Flammen liegen dahinter (bis Ebene 32) oder ganz vorn unten (Ebene 84, y < 260).
//   · Am Kamm (Ebene 10) steht bei x 250 … 800 keine Flamme. Die fliehenden Leute laufen nur rechts davon (Kamm-x 1700 → 900) und tauchen bei x 900 … 800
//     hinter den Kamm ab. Links davon läuft niemand. So sitzt nichts auf dem Kopf des Kindes, und niemand läuft hinter ihm durch.
//   · Vor dem Schuppen (x −800 … 80) steht eine Figur immer vor dunklem, verkohltem Holz. Flammen gibt es dort erst ab y 1150 (über der Wand).
//     Unten vorn (Ebene 84) lodern aber Flammen vor dem Schuppen: Füße einer Figur dort nicht unter y 380 stellen.
//   · An karren, haufen_r und feuer_gross brennt es: dort bei Feuer keine Figur hinstellen.
// Feuer hat keinen weißen Kern (Kern 0xffd76a). Alles hängt nur an t.
import { Ort, himmel, wolke, klumpen, voegel, rauch, fass, kiste, stein, staub, sterne, dunkler, heller, mische, R, zufall, klemme } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { mod, sm } from './o1_teile.js';
import { flamme } from './enies_raum.js';

const ROST = 0x8a5a3c, GRAU = 0x7c8a74, GELB = 0xcdb866, BRAUN = 0x6e4a32, LICHT = 0xffd890;
const SKY_ABEND = [0xffe0a8, 0xfbbd88, 0xea9a84, 0xcf8e98, 0xb086a4, 0x9a7ca6, 0x8a76a6];
const SKY_QUALM = [0xf0a060, 0xd88250, 0xb46c54, 0x8c5c5e, 0x6e5268, 0x5c4a6a, 0x4e4266];      // Abend mit Feuer
const SKY_NACHT = [0x3c3862, 0x343058, 0x2c284e, 0x262244, 0x201c3a, 0x1c1832, 0x18142c];
const SKY_BRAND = [0x9a3c1e, 0x7a2a1c, 0x5c2424, 0x44202c, 0x32202e, 0x261a2a, 0x1e1420];
const FL = { f1: 0xe8541e, f2: 0xff9a2a, f3: 0xffd76a };                                         // Flamme außen, Mitte, Kern
const FLF = { f1: 0xc8481c, f2: 0xe8862c, f3: 0xf2b854 };                                        // ferne Flamme (gedämpft)
const GLUT = 0xc43a1a, KOHLE = 0x2a1c1c, KOHLE2 = 0x3c2622, SCHEIN = 0xff8a30;

export function baue(b, opt = {}) {
  const nacht = opt.zeit !== 'abend';
  const fw = Number(opt.feuer ?? 1), F = klemme(Number.isFinite(fw) ? fw : 1), brennt = F > 0.02, voll = F >= 0.5, leute = opt.leute !== false;
  const gF = 0.6 + 0.4 * F;                                                                       // Größe der Flammen
  const ton = nacht ? [mische(0x1c2a5c, 0xe8541e, F), 0.2 - 0.04 * F] : [mische(0xe87a4c, 0xe8541e, 0.5 * F), 0.2];
  // Grundtöne der großen Flächen: [Abend, Nacht ohne Feuer, Nacht mit Feuer]. Die Ferne ist bei Feuer ein dunkler Schattenriss vor dem roten Horizont.
  const PAL = { mauer: [0x5a5270, 0x26243c, 0x2a2430], kamm: [0x74564e, 0x302e46, 0x3a2a2e], mitte: [0x5e5044, 0x3c384a, 0x48352c], nah: [0x6e5e4c, 0x46424e, 0x4e3c30], boden: [0x7a5c40, 0x4c4856, 0x5e4838], bodenD: [0x4a3426, 0x2c2a3a, 0x3a2a24] };
  const pal = (n) => (nacht ? mische(PAL[n][1], PAL[n][2], F) : mische(PAL[n][0], mische(PAL[n][0], 0x2a2018, 0.3), F));
  /** Weicher Lichtfleck aus vielen dünnen Ringen (keine sichtbare Kante). gesamt = Deckung in der Mitte. */
  const weich = (m, x, y, rx, ry, farbe, gesamt, n = 10) => { for (let k = 1; k <= n; k++) { const u = (k / n) ** 0.8; m.flach(ellipse(x, y, rx * u, ry * u, 0, 40), farbe, { alpha: gesamt / n }); } };
  const ort = new Ort(b, { breite: 3000, hoehe: 3200, y0: -500, boden: 400, ton });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, WY = 520, rz = zufall(77);
  const c = (hex) => (nacht ? mische(hex, 0x17121e, 0.46) : hex);                                 // Nacht: alle Stoffe dunkler
  const RL = brennt ? 0xe8743a : nacht ? 0x6a78a8 : LICHT;                                        // Rücklicht an den Kanten
  const DU = nacht ? mische(0x2c284e, 0x8a3420, F) : mische(0xea9a84, 0xd88250, F);               // Dunst der Ferne
  const duK = (a, n) => (nacht ? n : a);                                                          // Dunst-Stärke: Abend, Nacht
  const nimm = (i, n) => i < Math.ceil(n * F - 1e-6);                                             // so viele Flammen, wie das Feuer stark ist
  const fl = (s, x, y, g, seed, o = {}) => flamme(ort, s, x, y, g, seed, { schein: false, ...FL, ...o });

  // ================================================================ 0 Himmel
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0, ohneTon: true });
  const sky = nacht ? SKY_NACHT.map((f, i) => mische(f, SKY_BRAND[i], F)) : SKY_ABEND.map((f, i) => mische(f, SKY_QUALM[i], F * 0.75));
  himmel(m0, X0 - 300, X1 + 300, 1460, 2300, sky);
  m0.flach(R(X0 - 300, 2290, X1 + 300, 4200), sky[6]);
  if (nacht) sterne(m0, X0, 1950, X1, 3000, Math.round(80 - 45 * F), { seed: 9, farbe: mische(0xfff0d8, sky[5], 0.3 + 0.3 * F) });
  else { weich(m0, 230, 1660, 230, 230, 0xfff0c0, 0.4, 8); m0.flach(ellipse(230, 1660, 112, 112, 0, 40), brennt ? 0xffd9a0 : 0xffe9b4); }   // tiefe Sonne links oben
  if (brennt) for (const [x, w, a] of [[-500, 1000, 0.3], [760, 1200, 0.38], [1800, 1000, 0.3]]) weich(m0, x, 1430, w, 420, 0xf0802c, a * F, 9);          // roter Schein am Horizont

  // ================================================================ 3 Rauchdecke (Feuer) bzw. Abendwolken
  const s3 = ort.schicht(3, 0.12), lauf = ort.breite + 1300;
  const zug = (liste, farbe, schatten, bauch, rund = false) => {
    for (const w of liste) {
      const m = s3.maler({ kontur: 2.5 });
      if (rund) {                                                                                   // Rauch: runde Ballen oben UND unten (ein flacher Bauch wirkt am Bildrand wie eine Platte)
        const r = zufall(w.seed), n = 7, bw = w.b / n, ks = [];
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n, e = Math.sin(Math.PI * u), x = (u - 0.5) * w.b * 0.86 + (r() - 0.5) * bw * 0.2;
          ks.push([x, w.h * (0.52 + 0.12 * e), bw * (0.8 + 0.25 * r()), w.h * (0.3 + 0.22 * e) * (0.85 + 0.3 * r())]);              // Buckel oben
          ks.push([x + bw * 0.45, w.h * (0.27 - 0.1 * e + 0.08 * r()), bw * (0.62 + 0.2 * r()), w.h * (0.2 + 0.1 * e)]);            // Ballen unten
        }
        klumpen(m, ks, farbe, { kontur: 2.5, schatten: w.h * 0.045, schattenFarbe: schatten, schraffur: false, n: 26 });
        if (bauch) ks.forEach(([x, y, rx, ry], i) => { if (i % 2) m.flach(ellipse(x - rx * 0.08, y - ry * 0.5, rx * (0.42 + 0.1 * (i % 3)), ry * 0.22, 0, 16), bauch, { alpha: 0.36 }); });   // Unterseite warm vom Feuer
      } else wolke(m, 0, 0, w.b, w.h, { seed: w.seed, farbe, schattenFarbe: schatten, kontur: 2.5 });
      if (bauch && !rund) for (let k = 0; k < 5; k++) { const u = k / 5, x0 = -w.b * (0.4 - 0.5 * u) + w.b * 0.1 * Math.sin(k * 2.3 + w.seed), x1 = x0 + w.b * (0.16 + 0.08 * ((k * 7) % 3)); m.linie([[x0, w.h * 0.06 + (k % 2) * w.h * 0.07], [(x0 + x1) / 2, w.h * 0.1 + (k % 2) * w.h * 0.07], [x1, w.h * 0.06 + (k % 2) * w.h * 0.07]], [3, w.h * 0.07], bauch, { alpha: 0.55 }); }   // warme Streifen am Bauch
      m.mesh.position.y = w.y;
      ort.jeBild((t) => { m.mesh.position.x = ort.x0 - 650 + mod(w.x - ort.x0 + 650 + w.v * t, lauf); });
    }
  };
  if (brennt) {
    // Zwei Ballen ziehen tief (y 1790 und 1830: in der Totale ganz im Bild, bei Zoom 1 hängt ihr runder Bauch oben herein). Die anderen liegen über y 2080 (außerhalb).
    zug([{ x: -700, y: 2120, b: 900, h: 190, v: 16, seed: 2 }, { x: 300, y: 1830, b: 760, h: 150, v: 22, seed: 5 }, { x: 1300, y: 2300, b: 980, h: 200, v: 13, seed: 8 }, { x: 2100, y: 1790, b: 820, h: 160, v: 19, seed: 3 },
      { x: 900, y: 2520, b: 1100, h: 210, v: 10, seed: 11 }, { x: -200, y: 2700, b: 900, h: 180, v: 14, seed: 6 }].slice(0, 3 + Math.round(3 * F)),
    nacht ? 0x3a3038 : 0x6a5a62, nacht ? 0x241c26 : 0x4a3e4a, nacht ? 0xa84a26 : 0xe08a4a, true);
  } else if (!nacht) {
    zug([{ x: -300, y: 2060, b: 520, h: 110, v: 10, seed: 2 }, { x: 800, y: 1840, b: 460, h: 96, v: 13, seed: 6 }, { x: 1700, y: 2240, b: 560, h: 120, v: 8, seed: 4 }, { x: 2500, y: 1960, b: 420, h: 90, v: 15, seed: 9 }, { x: 300, y: 2480, b: 620, h: 120, v: 11, seed: 12 }],
      0xf6c0a0, 0xc08a92, 0xffe2b0);
  } else {
    zug([{ x: 0, y: 2100, b: 560, h: 110, v: 9, seed: 2 }, { x: 1300, y: 1900, b: 480, h: 96, v: 12, seed: 6 }, { x: 2300, y: 2380, b: 600, h: 120, v: 7, seed: 4 }], 0x4a4670, 0x34305a, null);
  }

  // ================================================================ 5 Krähen am Himmel
  const s5 = ort.schicht(5, 0.2), KR = { farbe: 0x2a2228, spitze: 0x2a2228, schnabel: 0x2a2228, kontur: 1.6 };
  if (brennt) voegel(ort, s5, { ...KR, n: 7, y0: 1560, y1: 2250, groesse: 24, v: 190, richtung: -1, seed: 4 });                 // fliehen nach links
  else { voegel(ort, s5, { ...KR, n: 4, y0: 1480, y1: 2050, groesse: 26, v: 55, seed: 4 }); voegel(ort, s5, { ...KR, n: 3, y0: 1600, y1: 2200, groesse: 22, v: 42, richtung: -1, seed: 7 }); }

  // ================================================================ 6 Stadtmauer (dunkler Riegel), dahinter Dächer der Oberstadt
  const s6 = ort.schicht(6, 0.2), m6 = s6.maler({ kontur: 3, dunst: [DU, duK(0.34, 0.1)] });
  const MAUER = pal('mauer'), MY = 1500, rm = zufall(13), FEN = nacht ? 0xd89a48 : dunkler(MAUER, 0.4);
  for (let i = 0; i < 16; i++) {                                                                  // Oberstadt: Giebel und Türmchen ragen über die Mauer
    const x = X0 + 60 + i * 215 + rm() * 80, w = 70 + rm() * 60, h = 34 + rm() * 50;
    m6.teil([[x, MY - 20], [x + w, MY - 20], [x + w, MY + h], [x + w / 2, MY + h + w * 0.4], [x, MY + h]], mische(MAUER, sky[0], 0.22), { kontur: 2.5 });
    if (nacht && i % 2) m6.rechteck(x + w * 0.4, MY + h * 0.55, 9, 12, FEN, { kontur: 0 });
  }
  m6.rechteck(X0 - 100, 200, X1 - X0 + 200, MY - 200, MAUER, { kontur: 3.5, schatten: 0 });
  for (let x = X0 - 100; x < X1 + 100; x += 124) m6.rechteck(x, MY, 70, 44, MAUER, { kontur: 3 });                              // Zinnen
  m6.flach(R(X0 - 100, MY - 26, X1 + 100, MY - 14), dunkler(MAUER, 0.35));
  m6.flach(R(X0 - 100, MY - 10, X1 + 100, MY - 2), mische(MAUER, RL, 0.35));                                                     // Rücklicht an der Krone
  for (let i = 0; i < 90; i++) { const x = X0 + rm() * (X1 - X0), y = 700 + rm() * 740, w = 50 + rm() * 90; m6.linie([[x, y], [x + w, y]], 2.4, i % 2 ? dunkler(MAUER, 0.3) : heller(MAUER, 0.1)); if (i % 3 === 0) m6.linie([[x, y], [x, y - 44]], 2.4, dunkler(MAUER, 0.3)); }
  for (const x of [-760, 80, 1010, 1900]) {                                                       // Wachtürme
    m6.rechteck(x - 110, 600, 220, MY + 150 - 600, mische(MAUER, 0x15121a, 0.12), { kontur: 3.5, schatten: 14, schraffur: false });
    for (let k = -2; k <= 2; k++) m6.rechteck(x - 118 + (k + 2) * 51, MY + 150, 32, 36, MAUER, { kontur: 3 });
    m6.rechteck(x - 10, MY - 10, 20, 34, FEN, { kontur: 2.4 }); m6.rechteck(x - 10, MY - 250, 20, 34, FEN, { kontur: 2.4 });
  }
  if (nacht) for (let x = X0 + 30; x < X1; x += 248) m6.kreis(x + 35, MY + 58, 5.5, 0xf2c060, { kontur: 0, n: 8 });   // kleine Lichter auf der Mauer

  // ================================================================ Bausteine für Müll
  const reifen = (m, x, y, r) => { m.kreis(x, y, r, c(0x2a2a30), { kontur: 3.5, n: 22 }); m.kreis(x, y, r * 0.55, c(0x6a6a72), { kontur: 3, n: 16 }); m.kreis(x, y, r * 0.22, 0x15121a, { kontur: 0, n: 10 }); m.linie([[x - r * 0.78, y + r * 0.2], [x - r * 0.5, y + r * 0.62]], 3, mische(c(0x6a6a72), RL, 0.5)); };
  const flasche = (m, x, y, sc, hex) => { m.teil([[x, y], [x + 22 * sc, y], [x + 22 * sc, y + 40 * sc], [x + 10 * sc, y + 56 * sc], [x + 6 * sc, y + 40 * sc]], c(hex), { kontur: 2.4 }); m.linie([[x + 4 * sc, y + 8 * sc], [x + 4 * sc, y + 34 * sc]], 2, c(0xe8f4e0)); };
  const fernseher = (m, x, y) => { m.rechteck(x - 62, y, 124, 96, c(0x6a6258), { kontur: 3.5, schatten: 6, schraffur: false }); m.rechteck(x - 48, y + 12, 78, 66, c(0x8a9a96), { kontur: 3 }); m.linie([[x - 40, y + 20], [x - 10, y + 62]], 2.4, c(0xe0e8e4)); m.kreis(x + 46, y + 62, 6, c(0xb8b0a0), { kontur: 2, n: 8 }); m.linie([[x - 10, y + 96], [x - 40, y + 160]], 3, 0x15121a); m.linie([[x + 10, y + 96], [x + 60, y + 150]], 3, 0x15121a); };
  const rad = (m, x, y, r) => { m.kreis(x, y, r, 0x15121a, { kontur: 0, n: 24 }); m.kreis(x, y, r * 0.9, c(0x8a7a64), { kontur: 3, n: 24 }); m.kreis(x, y, r * 0.77, c(0x5a4c40), { kontur: 0, n: 24 }); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 8; m.linie([[x - Math.cos(a) * r * 0.8, y - Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8]], 2, c(0xb8b0a0)); } };
  /** Haufen unter der Kammlinie fn(x): Fläche, Schattenkante, Müll-Striche, Rücklicht am Kamm. */
  const haufen = (m, fn, xa, xb, yU, hex, o = {}) => {
    const st = o.schritt ?? 46, top = []; for (let x = xa; x <= xb + 0.1; x += st) top.push([x, fn(x)]);
    m.teil([[xa, yU], ...top, [xb, yU]], hex, { kontur: o.kontur ?? 3.5, schatten: o.schatten ?? 14, schraffur: false });
    m.linie(top.map(([x, y]) => [x, y - 6]), 3.2, mische(hex, RL, o.rl ?? 0.5));
    const r = zufall(o.seed ?? 3), n = o.striche ?? 60;
    for (let i = 0; i < n; i++) { const x = xa + r() * (xb - xa), h = fn(x) - (o.fuss ?? yU) - 30; if (h < 20) continue; const y = (o.fuss ?? yU) + 10 + r() * h * 0.92, w = (24 + r() * 70) * (o.mass ?? 1); m.linie([[x, y], [x + w, y + (r() - 0.5) * 18]], 3 * (o.mass ?? 1), [dunkler(hex, 0.3), heller(hex, 0.14), mische(hex, c(GRAU), 0.5)][i % 3]); }
    return top;
  };
  /** Hütte auf einem Haufen. Ohne Feuer: schiefe Bretterbude mit Blechdach. Mit Feuer: verkohltes Gerippe (Flammen kommen vom Aufrufer davor/dahinter). */
  const huette = (m, x, y, w, h, o = {}) => {
    const r = zufall(o.seed ?? 5), sch = o.schief ?? 0.06;
    const P = (px, py) => [x + px + py * sch, y + py];
    if (o.gerippe) {
      for (const px of [-w / 2, -w * 0.12, w / 2]) m.teil([P(px - 9, 0), P(px + 9, 0), P(px + 7, h * (0.75 + 0.25 * r())), P(px - 7, h * (0.8 + 0.2 * r()))], KOHLE, { kontur: 3 });
      m.teil([P(-w / 2 - 14, h - 12), P(w * 0.2, h - 6), P(w * 0.2, h + 12), P(-w / 2 - 14, h + 8)], KOHLE2, { kontur: 3 });
      m.teil([P(-w / 2, h + 8), P(-w * 0.05, h + w * 0.3), P(-w * 0.02, h + w * 0.3 - 16), P(-w / 2 + 24, h + 6)], KOHLE, { kontur: 3 });
      m.teil([P(w * 0.1, h * 0.55), P(w / 2 + 8, h * 0.2), P(w / 2 + 12, h * 0.2 + 16), P(w * 0.12, h * 0.55 + 18)], KOHLE2, { kontur: 3 });                                  // eingeknickter Balken
      for (let i = 0; i < 4; i++) { const px = -w / 2 + 16 + i * w * 0.2, hh = h * (0.18 + 0.3 * r()); m.teil([P(px, 0), P(px + w * 0.17, 0), P(px + w * 0.17, hh), P(px + w * 0.09, hh + 16), P(px, hh - 8)], i % 2 ? KOHLE2 : KOHLE, { kontur: 2.6 }); m.linie([P(px + 3, hh - 6), P(px + w * 0.09, hh + 12), P(px + w * 0.17 - 3, hh - 2)], 3.5, GLUT); }
      return;
    }
    const farben = [ROST, GRAU, GELB, BRAUN, mische(ROST, GRAU, 0.5)].map(c);
    m.rechteck(x - w / 2, y, w, h, c(0x2a2018), { kontur: 3 });
    let px = -w / 2; while (px < w / 2 - 8) { const bw = Math.min(w / 2 - px, 26 + r() * 26), f = mische(farben[Math.floor(r() * 5)], 0x2a2018, 0.1 + 0.2 * r()); m.teil([P(px, 0), P(px + bw - 4, 0), P(px + bw - 4, h + (r() - 0.5) * 10), P(px, h + (r() - 0.5) * 10)], f, { kontur: 2.2, schatten: 3, schraffur: false }); px += bw; }
    m.rechteck(x - w * 0.14 + h * sch * 0.3, y, w * 0.26, h * 0.62, c(0x241a16), { kontur: 2.6 });                                                                              // Türloch
    m.teil([P(-w / 2 - 26, h - 6), P(w / 2 + 30, h + 14), P(w / 2 + 18, h + 46), P(-w / 2 - 20, h + 30)], c(0x4a3c34), { kontur: 3, schatten: 4, schraffur: false });         // Blechdach
    for (let i = 1; i < 7; i++) { const u = i / 7; m.linie([P(-w / 2 - 22 + u * (w + 48), h - 2 + u * 20), P(-w / 2 - 18 + u * (w + 40), h + 28 + u * 16)], 2.4, i % 2 ? c(0x5e4c42) : c(0x3a2e28)); }
    m.linie([P(-w / 2 - 20, h + 30), P(w / 2 + 18, h + 46)], 3.5, mische(c(0x4a3c34), RL, 0.6));
  };
  /** Brennendes Brett, das abstürzt: taucht oben auf, taumelt, verschwindet unten hinter einer Kante. Alle `periode` Sekunden. Dazu ein Funkenstoß beim Aufschlag. */
  const sturz = (s, x, yO, yU, len, phase, periode = 15.6) => {
    const k = s.knoten(), m = s.maler({ eltern: k, kontur: 3, ohneTon: true });
    m.teil([[-len / 2, -11], [len / 2, -13], [len / 2 + 14, 0], [len / 2, 12], [-len / 2, 11], [-len / 2 - 10, 3]], KOHLE2, {}); m.flach([[len * 0.15, -9], [len / 2, -11], [len / 2 + 10, 0], [len / 2, 9], [len * 0.2, 8]], 0xe8743a); m.flach([[len * 0.3, -4], [len / 2, -5], [len / 2 + 4, 0], [len / 2, 4]], 0xffb04a);
    const fu = []; for (let i = 0; i < 9; i++) { const mf = s.maler({ kontur: 0, ohneTon: true }), g = 5 + (i % 3) * 2.5; mf.flach([[-g, 0], [0, g * 1.5], [g, 0], [0, -g * 1.5]], i % 3 ? 0xffb84a : 0xffd76a); fu.push(mf.mesh); }
    ort.jeBild((t) => {
      const u = mod(t - phase, periode), q = klemme(u / 1.05), an = u < 1.05;
      k.visible = an;
      if (an) { const gr = Math.min(1, u / 0.14) * (q > 0.9 ? (1 - q) / 0.1 : 1); k.position.set(x + 46 * q, yO - (yO - yU) * q * q, 0); k.rotation.z = -0.25 + 2.9 * q; k.scale.set(gr, gr, 1); }
      const v = u - 0.95;
      fu.forEach((f, i) => { const da = v > 0 && v < 1.0; f.visible = da; if (!da) return; const a = 0.5 + i * 0.27, w = v / 1.0; f.position.set(x + 46 + Math.cos(a) * (60 + i * 12) * (1 - Math.exp(-w * 3)), yU + 20 + Math.sin(a) * (150 + i * 9) * (1 - Math.exp(-w * 2.4)) - 60 * w * w, 0); const g = (1 - w) ** 0.7; f.scale.set(g, g, 1); f.rotation.z = t * 4 + i; });
    });
  };

  /** Dunkler Qualm über dem Feuer: Ballen steigen, wachsen und ziehen. Die Unterseite ist warm vom Feuer. */
  const qualm = (s, x, y, o = {}) => {
    const n = o.n ?? 8, H = o.hoehe ?? 1500, dauer = o.dauer ?? 12, f = o.farbe ?? 0x33293a;
    for (let i = 0; i < n; i++) {
      const m = s.maler({ kontur: 2.2 });
      for (const [kx, ky, rx, ry] of [[0, 0, 26, 20], [20, 9, 18, 15], [-19, 8, 17, 14], [3, 18, 18, 14], [-6, -8, 20, 12]]) m.flach(ellipse(kx, ky, rx + 2.2 / (o.groesse ?? 1), ry + 2.2 / (o.groesse ?? 1), 0, 18), 0x15101a);
      for (const [kx, ky, rx, ry] of [[0, 0, 26, 20], [20, 9, 18, 15], [-19, 8, 17, 14], [3, 18, 18, 14], [-6, -8, 20, 12]]) m.flach(ellipse(kx, ky, rx, ry, 0, 18), f);
      m.flach(ellipse(-4, 10, 17, 9, 0, 14), heller(f, 0.1)); m.flach(ellipse(15, 13, 9, 5, 0, 10), heller(f, 0.1));
      m.flach(ellipse(2, -9, 20, 6, 0, 14), mische(f, 0xb0481e, 0.4)); m.flach(ellipse(-14, -3, 9, 4, 0, 10), mische(f, 0xb0481e, 0.3));
      ort.jeBild((t) => {
        const u = mod(t / dauer + i / n, 1), gr = (o.groesse ?? 1) * Math.sin(Math.PI * Math.min(1, u * 1.12)) ** 0.7 * (0.5 + u * 0.9);
        m.mesh.position.set(x + (o.drift ?? 200) * u * u + Math.sin(u * 9 + i) * 10, y + H * u, 0); m.mesh.scale.set(gr, gr, 1); m.mesh.rotation.z = Math.sin(u * 3 + i) * 0.5;
      });
    }
  };

  // ================================================================ 10 Kamm des Müllbergs (fern)
  const s10 = ort.schicht(10, 0.35), m10 = s10.maler({ kontur: 3, dunst: [DU, duK(0.26, 0.14)] });
  const kamm = (x) => 985 + 330 * Math.exp(-(((x - 840) / 640) ** 2)) + 170 * Math.exp(-(((x + 560) / 430) ** 2)) + 36 * Math.sin(x * 0.011 + 1) + 20 * Math.sin(x * 0.037 + 2) + 12 * Math.sign(Math.sin(x * 0.071));
  const KF = pal('kamm');
  for (const [x, h, n] of [[-640, 230, 0.12], [330, 250, -0.1], [1010, 300, 0.07], [1560, 210, -0.16], [-200, 160, 0.2]]) {                                                     // Stangen, Mast mit Lappen
    const y = kamm(x) - 20; m10.teil([[x - 8, y], [x + 8, y], [x + 6 + h * n, y + h], [x - 6 + h * n, y + h]], dunkler(KF, 0.25), { kontur: 2.6 });
    if (h > 220) m10.teil([[x + h * n * 0.7, y + h * 0.72], [x + h * n * 0.7 + 86, y + h * 0.66], [x + h * n * 0.72 + 64, y + h * 0.5], [x + h * n * 0.6, y + h * 0.56]], c(0x9a8a70), { kontur: 2.4 });
  }
  if (!brennt) rauch(ort, s10, 338, kamm(330) + 250, { n: 5, hoehe: 520, drift: 130, groesse: 1.5, farbe: nacht ? 0x4a465e : 0x8a7478, dauer: 10, dunst: [DU, 0.2], weich: true });
  const flK = [[820, 150], [-560, 140], [1330, 130], [170, 120], [1820, 130], [-1000, 120], [-130, 100], [1070, 120], [-240, 100], [1600, 110], [2090, 120], [-800, 100], [1450, 90], [1200, 90], [-380, 90], [30, 110], [1960, 90], [960, 100]];   // Flammenzungen am Kamm (klein: weit weg). KEINE bei x 250 … 800: dort steht vorn das Kind, eine Flamme säße sonst auf seinem Kopf
  if (brennt) flK.forEach(([x, g], i) => { if (nimm(i, flK.length)) fl(s10, x, kamm(x) - g * 0.3, g * gF, 60 + i * 1.7, { ...FLF, tempo: 0.8 }); });   // Fuß steckt hinter dem Kamm
  // Fliehende Leute: kleine dunkle Umrisse mit Kontur. Sie laufen hinter dem Kamm nach links, VOR den Flammen (dunkel vor Orange: gut zu sehen).
  if (brennt && leute) {
    const s9 = s10, SCH = nacht ? 0x1c1418 : 0x33262a, SCH2 = mische(SCH, RL, 0.2), mo = { kontur: 1.8, ohneTon: true, dunst: [DU, duK(0.2, 0.08)] };
    // Sie kommen von rechts (Kamm-x 1700) und tauchen bei x 900 … 800 hinter den Kamm ab (sie laufen den Hang dahinter hinunter). Weiter links läuft niemand:
    // Dort steht vorn das Kind, und links steht der Schuppen. Niemand läuft hinter Kopf oder Händen des Kindes durch.
    // In der Halbtotale (Kamera x 540) sieht man sie am rechten Bildrand, in der Totale rechts oben auf dem Kamm.
    const tauch = (x) => sm((900 - x) / 100);
    const kammL = (x) => { const xa = X0 - 300, a = xa + Math.floor((x - xa) / 46) * 46, u = (x - a) / 46; return kamm(a) * (1 - u) + kamm(a + 46) * u; };   // die gezeichnete Kammlinie (Stützpunkte alle 46 px), ohne Sprünge
    const glied = (eltern, px, py, len, w, hex, zusatz) => { const g = s9.knoten(eltern); g.position.set(px, py, 0); const m = s9.maler({ ...mo, eltern: g }); m.teil([[-w / 2, 0], [w / 2, 0], [w * 0.42, -len], [-w * 0.42, -len]], hex, { glatt: 1 }); if (zusatz) zusatz(m, len); return g; };
    // [Höhe, Art, Startversatz, Tempo]. Art: 0 Mann · 1 trägt einen Sack · 2 Frau mit Rock und Tuch · 3 Kind. Vier kleine Gruppen, je Gruppe fast gleich schnell.
    [[60, 0, 100, 170], [40, 3, 52, 170], [56, 2, -6, 168], [56, 1, 350, 156], [62, 0, 438, 160], [62, 2, 600, 166], [38, 3, 554, 166], [58, 0, 490, 169], [54, 1, 850, 152], [60, 0, 935, 158], [42, 3, 984, 158]].forEach(([h, art, x0, v], i) => {
      const k = s9.knoten(), bl = h * 0.25, al = h * 0.16, hy = h * 0.5, kr = h * (art === 3 ? 0.125 : 0.095);
      k.scale.x = -1;                                                                              // gebaut mit Blick nach rechts, gespiegelt: läuft nach links
      const rumpf = s9.knoten(k); rumpf.position.set(0, hy, 0);
      const bein = (hex) => { const o = glied(k, 0, hy, bl, h * 0.11, hex), u = glied(o, 0, -bl + h * 0.012, bl, h * 0.085, hex, (m, l) => m.teil([[-h * 0.04, -l + h * 0.022], [h * 0.1, -l + h * 0.022], [h * 0.1, -l - h * 0.022], [-h * 0.04, -l - h * 0.022]], hex, { glatt: 1 })); return { o, u }; };
      const arm = (hex) => { const o = glied(rumpf, 0, h * 0.27, al, h * 0.075, hex), u = glied(o, 0, -al + h * 0.01, al, h * 0.065, hex); return { o, u }; };
      const aH = arm(SCH), bH = bein(SCH), bV = bein(SCH2);                                         // hinterer Arm, beide Beine
      const mr = s9.maler({ ...mo, eltern: rumpf });
      if (art === 1) { mr.teil(ellipse(-h * 0.16, h * 0.2, h * 0.13, h * 0.17, 0.25, 14), mische(SCH, 0x7a5a3a, 0.3), {}); mr.linie([[-h * 0.27, h * 0.1], [-h * 0.29, h * 0.24], [-h * 0.22, h * 0.36]], 1.6, RL); }   // Sack auf dem Rücken
      if (art === 2) mr.teil([[-h * 0.1, h * 0.04], [h * 0.1, h * 0.04], [h * 0.2, -h * 0.26], [-h * 0.2, -h * 0.22]], SCH2, { glatt: 1 });                                            // Rock
      mr.teil([[-h * 0.1, -h * 0.03], [h * 0.1, -h * 0.03], [h * 0.12, h * 0.3], [-h * 0.12, h * 0.3]], SCH2, { glatt: 1 });                                                           // Rumpf
      if (art !== 1) mr.linie([[-h * 0.105, h * 0.03], [-h * 0.118, h * 0.28]], 1.6, RL);                                                                                               // Rücklicht vom Feuer am Rücken
      mr.kreis(h * 0.03, h * 0.41, kr, SCH2, { n: 14 });                                                                                                                              // Kopf
      if (art === 2) mr.teil([[h * 0.11, h * 0.47], [h * 0.04, h * 0.53], [-h * 0.08, h * 0.5], [-h * 0.24, h * 0.36], [-h * 0.08, h * 0.38]], SCH, { kontur: 1.2, glatt: 1 });          // Kopftuch weht nach hinten
      else mr.teil(ellipse(h * 0.015, h * 0.41 + kr * 0.42, kr * 1.06, kr * 0.72, 0, 12), SCH, { kontur: 1.2 });                                                                        // Haar
      const bogen = []; for (let j = 0; j <= 6; j++) { const w = 1.75 + j * 0.25; bogen.push([h * 0.03 + Math.cos(w) * (kr - 0.9), h * 0.41 + Math.sin(w) * (kr - 0.9)]); }
      mr.linie(bogen, 1.6, RL);                                                                                                                                                       // Rücklicht am Hinterkopf
      const aV = arm(SCH2), tempo = 9.5 * Math.sqrt(60 / h), weg = 1000;                             // Laufstrecke x 1700 → 700 (ab x 800 ganz hinter dem Kamm)
      ort.jeBild((t) => {
        const x = 1700 - mod(x0 + v * t, weg), tk = tauch(x), a = t * tempo + i * 1.7;
        k.visible = tk < 0.995; if (!k.visible) return;
        k.position.set(x, kammL(x) - 8 - (h + 30) * tk + Math.abs(Math.sin(a)) * h * 0.05, 0);
        rumpf.rotation.z = -0.3 + 0.05 * Math.sin(a * 2);
        [bH, bV].forEach(({ o, u }, j) => { const p = a + j * Math.PI; o.rotation.z = 0.12 + 0.85 * Math.sin(p); u.rotation.z = -(0.2 + 1.15 * Math.max(0, Math.cos(p + 0.8))); });
        [aH, aV].forEach(({ o, u }, j) => { const p = a + (1 - j) * Math.PI; if (art === 1 && j) { o.rotation.z = 0.55; u.rotation.z = 2.2; } else { o.rotation.z = 0.3 + 0.8 * Math.sin(p); u.rotation.z = 1.25 + 0.3 * Math.sin(p); } });
      });
    });
  }
  const m10b = s10.maler({ kontur: 3, dunst: [DU, duK(0.26, 0.14)] });                             // der Kamm selbst: liegt VOR Flammen und Leuten
  haufen(m10b, kamm, X0 - 300, X1 + 300, 300, KF, { kontur: 3, schatten: 12, seed: 21, striche: 110, fuss: 620, rl: brennt ? 0.6 : 0.4 });
  for (const [x, r] of [[640, 70], [-420, 54], [1240, 60]]) { const y = kamm(x) - 34; m10b.kreis(x, y, r, dunkler(KF, 0.3), { kontur: 3, n: 20 }); m10b.kreis(x, y, r * 0.5, mische(KF, DU, 0.25), { kontur: 2.4, n: 14 }); }          // Reifen im Kamm
  for (const [x, w, h] of [[930, 150, 110], [-760, 130, 90], [1480, 120, 84]]) huette(m10b, x, kamm(x) - 26, w, h, { seed: x, gerippe: voll });
  if (voll) sturz(s10, 930, kamm(930) + 130, kamm(930) - 30, 66, 5.2);                             // brennendes Brett stürzt von der Hütte auf dem Kamm
  if (brennt) {                                                                                   // Hitzeflimmern: je drei kurze Wellen dicht über einer Kamm-Flamme (nicht einzeln vor der Mauer)
    const mf = s10.maler({ kontur: 0, ohneTon: true }); mf.wiege((x, y) => [10, 3, x * 0.021, 5.2]);
    flK.forEach(([x, g], i) => {
      if (!nimm(i, flK.length) || i % 2) return;
      for (let k = 0; k < 3; k++) { const w = g * (0.85 - 0.2 * k), y = kamm(x) + g * (1.3 * gF - 0.3) + 26 + k * 17, p = []; for (let j = 0; j <= 10; j++) p.push([x - w / 2 + w * j / 10, y + 4 * Math.sin(j * 1.25 + i + k)]); mf.linie(p, [1, 3.5], 0xffa860, { alpha: (0.13 - 0.03 * k) * (0.6 + 0.4 * F) }); }
    });
    mf.wiege(null);
  }

  // ================================================================ 12 Rauchsäulen hinter den mittleren Haufen
  const s12 = ort.schicht(12, 0.4);
  if (brennt) {
    const RD = nacht ? 0x33293a : 0x5e5058, RH = nacht ? 0x43353e : 0x7a6a6a, gr = 2.2 + 1.4 * F;
    qualm(s12, -520, 1100, { n: 9, hoehe: 1700, drift: 300, groesse: gr, farbe: RD, dauer: 12 });
    qualm(s12, 860, 1260, { n: 10, hoehe: 1600, drift: 360, groesse: gr * 1.15, farbe: RH, dauer: 14 });
    if (voll) qualm(s12, 1640, 1120, { n: 9, hoehe: 1700, drift: 280, groesse: gr, farbe: RD, dauer: 11 });
  }

  // ================================================================ 14 mittlere Haufen mit Hütten
  const s14 = ort.schicht(14, 0.55), m14 = s14.maler({ kontur: 3.5, dunst: [DU, duK(0.1, 0.06)] });
  const mitte = (x) => 716 + 190 * Math.exp(-(((x + 420) / 400) ** 2)) + 230 * Math.exp(-(((x - 1400) / 450) ** 2)) + 150 * Math.exp(-(((x - 2300) / 300) ** 2)) + 140 * Math.exp(-(((x + 1300) / 300) ** 2)) + 26 * Math.sin(x * 0.017 + 2) + 14 * Math.sin(x * 0.047) + 9 * Math.sign(Math.sin(x * 0.083 + 1));
  const MF = pal('mitte'), HUT = [[-470, 190, 150, 3], [1330, 220, 170, 8], [40, 150, 120, 5], [1010, 150, 118, 11], [2020, 170, 130, 14], [-1040, 170, 130, 17]];
  const flM = [[-470, 220], [1330, 240], [40, 160], [1010, 160], [2020, 200], [-1040, 200], [-760, 150], [1660, 160]];                                                           // Flammen in und hinter den Hütten
  if (brennt) flM.forEach(([x, g], i) => { if (nimm(i, flM.length)) fl(s14, x, mitte(x) - 34, g * gF, 30 + i * 2.3, { tempo: 0.9 }); });
  if (brennt) sturz(s14, 1010, mitte(1010) + 150, mitte(1010) - 16, 80, 10.4);                    // brennendes Brett stürzt von der Hütte bei x 1010 (nicht hinter Karrenfeuer oder Schuppen versteckt)
  haufen(m14, mitte, X0 - 200, X1 + 200, 300, MF, { seed: 31, striche: 90, fuss: 560, rl: brennt ? 0.55 : 0.4 });
  HUT.forEach(([x, w, h, seed], i) => huette(m14, x, mitte(x) - 22, w, h, { seed, gerippe: brennt && nimm(i, HUT.length), schief: i % 2 ? -0.07 : 0.06 }));
  reifen(m14, 640, mitte(640) - 6, 46); reifen(m14, -130, mitte(-130) + 4, 52); reifen(m14, 1690, mitte(1690) - 4, 56); fass(m14, 400, mitte(400) - 26, 78, 100, { kontur: 3, holz: c(0x8a5a48) });
  m14.linie([[760, mitte(760) - 20], [880, mitte(880) + 70]], 9, c(0x7a5a3a)); m14.linie([[-890, mitte(-890) - 10], [-800, mitte(-800) + 110]], 9, c(0x7a5a3a));
  if (!brennt) {
    rauch(ort, s14, -520, mitte(-470) + 200, { n: 5, hoehe: 480, drift: 100, groesse: 1.25, farbe: nacht ? 0x4a465e : 0x7a666c, dauer: 8, weich: true });
    rauch(ort, s14, 1385, mitte(1330) + 230, { n: 5, hoehe: 520, drift: 120, groesse: 1.4, farbe: nacht ? 0x4a465e : 0x8a7478, dauer: 9, weich: true });
  } else {
    const mg = s14.maler({ kontur: 0, ohneTon: true });                                                                           // Glutnester am Hang
    for (let i = 0; i < 26; i++) { const x = X0 + rz() * (X1 - X0), y = 590 + rz() * Math.max(10, mitte(x) - 640); mg.flach(ellipse(x, y, 16 + rz() * 20, 5 + rz() * 4, 0, 10), GLUT, { alpha: 0.75 * F }); }
  }

  // ================================================================ 22 nahe Haufen links und rechts, flache Müllkante in der Mitte
  const s22 = ort.schicht(22, 0.9), m22 = s22.maler({ kontur: 3.5 });
  const nah = (x) => 556 + 560 * sm((x - 930) / 760) - 90 * sm((x - 1850) / 400) + 520 * sm((120 - x) / 760) + 20 * Math.sin(x * 0.013 + 1) + 13 * Math.sin(x * 0.041) + 9 * Math.sign(Math.sin(x * 0.067 + 2));
  const NF = pal('nah');
  const flN = [[1180, 230], [-330, 230], [1840, 260], [-900, 250], [2100, 220], [1420, 170]];                                                                                    // Flammen hinter den nahen Haufen (nie im Streifen x 100 … 950)
  if (brennt) flN.forEach(([x, g], i) => { if (nimm(i, flN.length)) fl(s22, x, nah(x) - g * 0.3, g * gF, 11 + i * 3.1); });
  haufen(m22, nah, X0 - 150, X1 + 150, 250, NF, { seed: 41, striche: 130, fuss: 520, schatten: 16, rl: brennt ? 0.55 : 0.45 });
  // Müll im rechten Haufen
  reifen(m22, 1290, 640, 84); reifen(m22, 1560, 820, 74); reifen(m22, 1900, 700, 96); reifen(m22, 1130, 590, 58);
  fass(m22, 1730, 620, 120, 160, { kontur: 3.5, holz: c(0x8a5a48) }); kiste(m22, 2010, 880, 120, 104, { kontur: 3.5, holz: c(0x9a7a52) });
  fernseher(m22, 1420, 700); rad(m22, 1650, 960, 76); m22.linie([[1960, 1010], [1790, 1110]], 9, c(0x9a6a3a)); m22.linie([[1240, 800], [1350, 930]], 9, c(0x7a5a3a));
  [[1500, 600, 0x5a8a52], [1548, 590, 0x8a5a32], [1848, 900, 0x7a9a6a], [1200, 720, 0xaabfd0]].forEach(([x, y, f]) => flasche(m22, x, y, 1.1, f));
  // Müll im linken Haufen (hinter dem Schuppen, mit Feuer durch das Gerippe zu sehen)
  reifen(m22, -250, 640, 78); reifen(m22, -620, 820, 84); reifen(m22, -40, 590, 54); fernseher(m22, -480, 660); rad(m22, -800, 940, 74); kiste(m22, -960, 900, 120, 100, { kontur: 3.5, holz: c(0x9a7a52) });
  m22.linie([[-150, 720], [-300, 880]], 9, c(0x9a6a3a)); fass(m22, 60, 536, 84, 104, { kontur: 3, holz: c(0x8a5a48) });
  // flache Kante in der Mitte: nur ruhige, niedrige Dinge
  for (const [x, w, h] of [[330, 110, 46], [640, 150, 54], [820, 90, 40], [480, 70, 34]]) stein(m22, x, 540, w, h, c(0x7a6a5c), { kontur: 3, seed: x });
  m22.kreis(720, 566, 62, c(0x2a2a30), { ry: 20, kontur: 3, n: 20 }); m22.kreis(720, 570, 34, c(0x5a5a62), { ry: 9, kontur: 2.4, n: 16 });                                       // liegender Reifen
  if (brennt) { const mg = s22.maler({ kontur: 0, ohneTon: true }); for (let i = 0; i < 30; i++) { const x = X0 + rz() * (X1 - X0); if (x > 60 && x < 990) continue; const y = 560 + rz() * Math.max(10, nah(x) - 620); mg.flach(ellipse(x, y, 18 + rz() * 26, 6 + rz() * 5, 0, 10), GLUT, { alpha: 0.8 * F }); mg.flach(ellipse(x, y, 7 + rz() * 8, 3, 0, 8), 0xff9a2a, { alpha: 0.8 * F }); } }
  else {                                                                                          // Fliegen über den Haufen
    for (let i = 0; i < 7; i++) {
      const m = s22.maler({ kontur: 0, ohneTon: true }); m.flach(ellipse(0, 0, 3.4, 2.6, 0, 8), 0x15121a); m.flach(ellipse(-3, 3, 4.4, 2.2, 0.5, 8), 0xe8f4f8, { alpha: 0.6 });
      const cx = i < 3 ? 1280 + i * 190 : i < 5 ? 100 + (i - 3) * 110 : 640 + (i - 5) * 150, cy = i < 3 ? 900 + (i % 3) * 60 : 700 + (i % 2) * 50, ph = i * 1.7;
      ort.jeBild((t) => m.mesh.position.set(cx + Math.cos(t * 3.2 + ph) * 60 + Math.sin(t * 7 + ph) * 8, cy + Math.sin(t * 2.4 + ph) * 38, 0));
    }
  }

  // ================================================================ 26 Boden: Lehm, Asche, Müll, Pfützen
  const s26 = ort.schicht(26, 1), mb = s26.maler({ kontur: 3.5 });
  const BF = pal('boden'), BD = pal('bodenD'), rb = zufall(61);
  mb.rechteck(X0, -2400, X1 - X0, WY + 2400, BF, { kontur: 0 });
  mb.flach(R(X0, WY - 60, X1, WY), BD, { art: 2 }); mb.flach(R(X0, WY - 24, X1, WY), BD, { alpha: 0.7 });
  mb.linie([[X0, WY], [X1, WY]], 5, 0x15121a);
  mb.linie([[X0, WY - 5], [X1, WY - 5]], 3, mische(BF, RL, 0.45), { alpha: 0.8 });
  for (let i = 0; i < 150; i++) { const x = X0 + rb() * (X1 - X0), y = WY - 40 - rb() * 900, sc = 0.5 + (WY - y) / 900; mb.linie([[x, y], [x + (24 + rb() * 60) * sc, y + (rb() - 0.5) * 6]], 3 * sc, i % 3 ? heller(BF, 0.08) : dunkler(BF, 0.25)); }
  if (brennt) for (let i = 0; i < 22; i++) { const x = X0 + rb() * (X1 - X0), y = -200 + rb() * 690, w = 90 + rb() * 150; mb.flach(ellipse(x, y, w, w * 0.2, 0, 22), 0x2a2224, { alpha: 0.35 }); mb.flach(ellipse(x + 10, y - 2, w * 0.6, w * 0.11, 0, 18), 0x1c1618, { alpha: 0.35 }); }   // Asche
  const PF = [[930, 235, 230], [-560, 170, 200]];
  for (const [px, py, pw] of PF) {
    mb.flach(ellipse(px, py, pw, 46, 0, 32), nacht ? 0x2c2a30 : 0x5a6a60); mb.teil(ellipse(px, py, pw * 0.92, 38, 0, 32), brennt ? (nacht ? 0x4a2e2a : 0x8a6a5a) : nacht ? 0x3a4462 : 0x7a9a96, { kontur: 3 });
    if (!brennt) { mb.linie([[px - pw * 0.5, py + 8], [px - pw * 0.15, py + 12]], 3, nacht ? 0x9aa6c8 : 0xe8f2e8); mb.linie([[px + pw * 0.1, py - 6], [px + pw * 0.5, py - 2]], 3, nacht ? 0x9aa6c8 : 0xe8f2e8); }
  }
  for (let i = 0; i < 46; i++) {                                                                  // Müll am Boden (die Standplätze bleiben frei)
    const x = X0 + 60 + rb() * (X1 - X0 - 120), y = 20 + rb() * 470, sc = 0.7 + (WY - y) / 800, r = rb();
    if (x > -480 && x < 1340 && y > 280) continue;
    if (PF.some(([px, py, pw]) => Math.abs(x - px) < pw + 40 && Math.abs(y - py) < 80)) continue;
    if (r < 0.28) { mb.rechteck(x, y, 24 * sc, 34 * sc, [0xb8c0c8, 0xc89a58, 0x8a9a8a].map(c)[i % 3], { kontur: 2.6, schatten: 3, schraffur: false }); mb.rechteck(x, y + 34 * sc, 24 * sc, 5 * sc, c(0xe8e8e0), { kontur: 1.6 }); }
    else if (r < 0.5) flasche(mb, x, y, sc, [0x5a8a52, 0x7a5a32][i % 2]);
    else if (r < 0.75) mb.teil(ellipse(x, y, 34 * sc, 11 * sc, (rb() - 0.5) * 0.6, 10), [0xe8e0c8, 0xd8d0b0].map(c)[i % 2], { kontur: 2.2 });
    else for (let j = 0; j < 7; j++) mb.linie([[x + j * 5, y], [x + j * 5 + (rb() - 0.5) * 20, y + 22 * sc]], 2.4, c(0xd0b060));
  }
  mb.linie([[1150, 150], [1210, 156]], 4, c(0xf0ecd8)); for (let j = 0; j < 4; j++) mb.linie([[1160 + j * 14, 150], [1164 + j * 14, 168]], 2.4, c(0xf0ecd8));                    // Gräte
  if (brennt) {                                                                                   // Pfützen spiegeln das Feuer (flackern)
    for (const [px, py, pw] of PF) for (let k = 0; k < 2; k++) {
      const m = s26.maler({ kontur: 0, ohneTon: true });
      for (let j = 0; j < 4; j++) { const xx = px - pw * 0.55 + j * pw * 0.3 + k * 26, yy = py + 16 - j * 9 - k * 6; m.linie([[xx, yy], [xx + pw * 0.18, yy + 3], [xx + pw * 0.34, yy]], 5 - k * 1.5, k ? 0xffb04a : 0xe8641e, { alpha: 0.85 }); }
      const kn = m.mesh; ort.jeBild((t) => { const p = 1 + 0.06 * Math.sin(t * 11 + k * 2 + px) + 0.04 * Math.sin(t * 23 + px); kn.position.set(px * (1 - p), py * (1 - (k ? 1.1 : 0.9)), 0); kn.scale.set(p, k ? 1.1 : 0.9, 1); kn.position.x += Math.sin(t * 7 + k * 3) * 5; });
    }
  }

  // ================================================================ 30 Schuppen links (heil mit Bruchloch oder brennendes Gerippe), größte Flamme rechts
  const s30 = ort.schicht(30, 1), SA = -800, SB = 80, SY = 500, ST = 1210, LX = -130, LW = 118, LT = 1000, rs = zufall(19);
  if (brennt) { fl(s30, 1500, 548, 400 * gF, 3.3); fl(s30, 1690, 540, 250 * gF, 7.1); if (voll) fl(s30, 1330, 560, 210 * gF, 9.4); }                                              // feuer_gross (hinter dem Karren)
  let lampe = null;
  if (!voll) {
    const ms = s30.maler({ kontur: 2.6 });
    ms.rechteck(SA, SY, SB - SA, ST - SY, c(0x2a2018), { kontur: 3.5 });                                                                                                          // dunkles Innere
    const mi = s30.maler({ kontur: 0, ohneTon: true });                                                                                                                         // Blick ins Loch: Lampenschein, Balken, Boden
    mi.flach(R(LX - LW - 10, SY, LX + LW + 10, SY + 50), nacht ? 0x3a2a22 : 0x5a4030);
    lampe = s30.maler({ kontur: 0, ohneTon: true }); weich(lampe, 0, 0, 150, 172, 0xffd27a, 0.3, 18); lampe.mesh.position.set(LX + 36, 830, 0);
    const mw = s30.maler({ kontur: 2.6 });
    mw.rechteck(LX - LW - 30, 905, 2 * LW + 60, 34, c(mische(BRAUN, ROST, 0.4)), { kontur: 3 });                                                                                 // Querlatte innen, durch das Loch zu sehen
    const farben = [ROST, GRAU, GELB, BRAUN, mische(ROST, GRAU, 0.5)].map(c);
    let x = SA + 6;
    while (x < SB - 30) {
      const w = Math.min(SB - 6 - x, 62 + rs() * 40), gap = 8 + rs() * 7, f = mische(farben[Math.floor(rs() * 5)], 0x2a2018, 0.1 + 0.18 * rs()), im = x + w > LX - LW && x < LX + LW;
      const zeichne = (y0, y1, zackU, zackO) => {
        const p = [[x, y0], [x + w, y0], [x + w + (rs() - 0.5) * 4, y1], [x + (rs() - 0.5) * 4, y1 - 10 * rs()]];
        if (zackO) p.splice(2, 2, [x + w, y1 - 6], [x + w * 0.72, y1 + 22], [x + w * 0.5, y1 - 14], [x + w * 0.24, y1 + 30], [x, y1 + 2]);
        if (zackU) p.splice(0, 2, [x, y0 + 8], [x + w * 0.3, y0 - 26], [x + w * 0.52, y0 + 12], [x + w * 0.78, y0 - 18], [x + w, y0 + 4]);
        mw.teil(p, f, { kontur: 2.6, schatten: w * 0.16, schraffur: false });
        if (zackO) mw.linie([[x + 4, y1 - 2], [x + w * 0.24, y1 + 24], [x + w * 0.5, y1 - 12], [x + w * 0.72, y1 + 16], [x + w - 4, y1 - 6]], 3, mische(f, 0xe8d8a8, 0.5));     // helles Bruchholz
        if (zackU) mw.linie([[x + 4, y0 + 8], [x + w * 0.3, y0 - 20], [x + w * 0.52, y0 + 10], [x + w * 0.78, y0 - 12], [x + w - 4, y0 + 4]], 3, mische(f, 0xe8d8a8, 0.5));
        for (let j = 0; j < 2; j++) { const yy = y0 + 30 + rs() * Math.max(10, y1 - y0 - 60); if (y1 - y0 > 120) mw.linie([[x + 6, yy], [x + w - 8, yy + (rs() - 0.5) * 14]], 2, dunkler(f, 0.35)); }
        if (y1 - y0 > 300) { if (rs() > 0.5) mw.kreis(x + w / 2, y0 + 120 + rs() * (y1 - y0 - 240), 6 + rs() * 5, dunkler(f, 0.5), { kontur: 1.5, n: 8 }); for (const yy of [y0 + 70, y1 - 90]) mw.kreis(x + w / 2, yy, 3.6, 0x2a2628, { kontur: 0, n: 6 }); }
      };
      if (im) { zeichne(SY, SY + 34 + rs() * 70, false, true); zeichne(LT + rs() * 70, ST - 4, true, false); } else zeichne(SY, ST - 4 - rs() * 8, false, false);
      x += w + gap;
    }
    mw.rechteck(-600, 760, 150, 190, c(0x7c8a74), { kontur: 3, schatten: 6, schraffur: false }); for (const [px, py] of [[-588, 772], [-462, 772], [-588, 938], [-462, 938]]) mw.kreis(px, py, 4, 0x2a2628, { kontur: 0, n: 6 });   // Blechflicken
    mw.linie([[-590, 800], [-460, 792]], 2.4, c(0x5a6658)); mw.linie([[-590, 870], [-460, 878]], 2.4, c(0x5a6658));
    mw.teil([[-380, 1010], [-300, 1020], [-306, 1130], [-386, 1118]], c(0xb89a4a), { kontur: 2.6, schatten: 4, schraffur: false });                                                  // Flicken gelb
    for (const px of [SA - 8, SB - 26]) mw.rechteck(px, SY - 6, 36, ST - SY + 10, c(BRAUN), { kontur: 3.5, schatten: 6, schraffur: false });                                      // Eckpfosten
    mw.rechteck(SA - 26, ST - 8, SB - SA + 52, 40, c(mische(BRAUN, ROST, 0.35)), { kontur: 3.5, schatten: 6, schraffur: false });                                                // Traufbalken
    // Blechdach (steigt nach hinten an)
    const DA = [[SA - 70, ST + 30], [SB + 76, ST + 30], [SB + 6, ST + 250], [SA - 6, ST + 250]];
    mw.teil(DA, c(0x4a3c34), { kontur: 3.5, schatten: 10, schraffur: false });
    for (let i = 1; i < 24; i++) { const u = i / 24; mw.linie([[SA - 70 + u * (SB - SA + 146), ST + 34], [SA - 6 + u * (SB - SA + 12), ST + 246]], 4, i % 2 ? c(0x5e4c42) : c(0x3a2e28)); }
    for (let i = 0; i < 7; i++) { const hx = SA + 60 + i * 118 + rs() * 30, hy = ST + 80 + (i % 3) * 52; mw.flach(ellipse(hx, hy, 15, 10, 0, 8), c(0x2a2018)); mw.linie([[hx - 14, hy - 11], [hx + 14, hy + 11]], 2, 0x15121a); }   // Rostlöcher
    mw.linie([[SA - 6, ST + 250], [SB + 6, ST + 250]], 5, mische(c(0x4a3c34), RL, 0.6));
    mw.rechteck(-670, ST + 150, 40, 210, c(0x4a3a44), { kontur: 3 }); mw.rechteck(-678, ST + 350, 56, 18, c(0x4a3a44), { kontur: 3 });                                            // Ofenrohr
    rauch(ort, s30, -650, ST + 380, { n: 5, hoehe: 430, drift: 110, groesse: 1.2, farbe: nacht ? 0x4a465e : 0x8a7478, dauer: 8, weich: true });
    // Splitter vor dem Loch, Fass und Kiste an der linken Ecke
    for (const [px, py, w, a] of [[-210, 482, 70, 0.2], [-100, 470, 90, -0.12], [-40, 488, 46, 0.5]]) mw.teil([[px, py], [px + w * Math.cos(a), py + w * Math.sin(a)], [px + w * Math.cos(a) - 12 * Math.sin(a), py + w * Math.sin(a) + 12 * Math.cos(a)], [px - 12 * Math.sin(a), py + 12 * Math.cos(a)]], c(mische(ROST, 0xe8d8a8, 0.3)), { kontur: 2.4 });
    fass(mw, -850, 470, 110, 150, { kontur: 3.5, holz: c(0x8a5a48) }); kiste(mw, -940, 478, 96, 84, { kontur: 3, holz: c(0x9a7a52) });
    if (brennt) { [[-550, 150], [-120, 130], [-350, 110]].forEach(([px, g], i) => fl(s30, px, ST + 236, g * gF, 51 + i * 2.7)); }                                                 // erste Flammen auf dem Dach
  } else {
    // Ausgebrannter Schuppen: Die verkohlte Bretterwand steht noch fast in voller Höhe (Oberkante y 1140 … 1230). Das Blechdach ist weg, nur das Dachgerippe
    // steht noch (Traufbalken y 1210, Sparren, hinterer Balken y 1450). Unten glimmt Glut durch die Ritzen. Flammen gibt es nur an zwei Stellen:
    //   · links (x −830 … −455) schlagen zwei große Flammen über der Wand heraus (ab y 1150),
    //   · auf dem hinteren Dachbalken sitzen kleine Flammen (ab y 1440), also weit über jedem Kopf.
    // Vor der Wand von x −450 bis 80 steht eine Figur immer vor dunklem Holz: ein Kind (Haare bis y 1050) genauso wie Dadan (Haare bis y 1300).
    const mi = s30.maler({ kontur: 0, ohneTon: true }); mi.flach(R(SA + 10, SY, SB - 10, ST - 30), 0x24130f);                                                                      // dunkles Innere
    const glK = [0, 1].map((j) => { const m = s30.maler({ kontur: 0, ohneTon: true }); for (let x = SA + 30 + j * 44; x < SB - 30; x += 88) { const y = SY + 20 + rs() * 110, hh = 280 + rs() * 300; m.flach([[x - 32, y], [x + 32, y], [x + 24, y + hh * 0.7], [x, y + hh], [x - 24, y + hh * 0.7]], j ? 0xe8641e : 0x9a2e16, { alpha: j ? 0.75 : 0.9 }); } return m.mesh; });   // Glut hinter den Brettern (nur durch die Ritzen zu sehen)
    ort.jeBild((t) => { const p = 0.82 + 0.14 * Math.sin(t * 6.1) + 0.07 * Math.sin(t * 14.3); glK[1].scale.y = p; glK[1].position.y = SY * (1 - p); });
    [[-735, 190], [-600, 290]].forEach(([px, g], i) => fl(s30, px, 1150, g * gF, 41 + i * 2.9));                                                                                    // große Flammen schlagen links oben heraus
    [[-455, 130], [-250, 150], [-90, 170], [40, 120]].forEach(([px, g], i) => fl(s30, px, ST + 232, g * gF, 47 + i * 2.3));                                                          // kleine Flammen auf dem hinteren Dachbalken
    sturz(s30, -150, ST + 236, 1140, 110, 0);                                                                                                                                     // ein Brett fällt vom Dach ins Innere, Funken stieben über der Wand hoch
    const mg = s30.maler({ kontur: 3.5, ohneTon: true });
    const xv = (u) => SA - 60 + u * (SB - SA + 126), xh = (u) => SA - 6 + u * (SB - SA + 12);                                                                                      // Dachkante vorn (Traufe) und hinten
    mg.teil([[SA - 14, ST + 228], [-290, ST + 238], [-290, ST + 260], [SA - 14, ST + 250]], KOHLE2, {}); mg.linie([[SA - 6, ST + 233], [-296, ST + 243]], 3.5, 0xe8743a);            // hinterer Dachbalken, links
    mg.teil([[-262, ST + 244], [SB + 8, ST + 204], [SB + 12, ST + 226], [-258, ST + 268]], KOHLE, {}); mg.linie([[-256, ST + 248], [SB + 4, ST + 209]], 3.5, GLUT);                  // … rechts: gebrochen, sackt ab
    for (const [u, k] of [[0.03, 1], [0.16, 1], [0.29, 0.5], [0.42, 1], [0.55, 1], [0.68, 0.42], [0.81, 1], [0.95, 0.94]]) {                                                        // Sparren (zwei sind abgebrochen)
      const x0 = xv(u), x1 = x0 + (xh(u) - x0) * k, y1 = ST + 24 + 214 * k;
      mg.teil([[x0 - 8, ST + 22], [x0 + 8, ST + 22], [x1 + 8, y1], [x1 - 2, y1 + 12], [x1 - 8, y1 - 2]], KOHLE, {}); mg.linie([[x0 + 6, ST + 32], [x1 + 6, y1 - 10]], 3.5, GLUT);
    }
    let bx = SA + 20, bi = 0;
    while (bx < SB - 44) {                                                                                                         // verkohlte Bretter, oben abgebrannt (gezackt, Glutkante)
      const w = 56 + rs() * 16, luecke = bi === 3 || bi === 8 ? 22 : 5 + rs() * 8, h = 655 + rs() * 55, f = rs() > 0.5 ? KOHLE : KOHLE2, nei = (rs() - 0.5) * 10;
      mg.teil([[bx, SY], [bx + w, SY], [bx + w + nei, SY + h - 10], [bx + w * 0.7 + nei, SY + h + 20], [bx + w * 0.45 + nei, SY + h - 16], [bx + w * 0.2 + nei, SY + h + 26], [bx + nei, SY + h]], f, { schatten: w * 0.14, schraffur: false, schattenFarbe: 0x1c1214 });
      mg.linie([[bx + 3 + nei, SY + h - 2], [bx + w * 0.2 + nei, SY + h + 20], [bx + w * 0.45 + nei, SY + h - 14], [bx + w * 0.7 + nei, SY + h + 14], [bx + w - 3 + nei, SY + h - 10]], 4, bi % 3 ? GLUT : 0xe8743a);
      for (let j = 0; j < 2; j++) { const yy = SY + 60 + rs() * (h - 180); mg.linie([[bx + 6, yy], [bx + w - 8, yy + (rs() - 0.5) * 14]], 2, 0x15101a); }
      if (bi % 2) { const yy = SY + 120 + rs() * (h - 320); mg.linie([[bx + w * 0.5, yy], [bx + w * 0.42, yy + 40], [bx + w * 0.56, yy + 86]], 2.5, GLUT); }                         // Glutriss
      bx += w + luecke; bi++;
    }
    for (const [px, h, nei] of [[SA, 720, 0.02], [-550, 700, -0.03], [-260, 705, 0.03], [SB - 20, 700, -0.03]]) {                                                                  // Pfosten
      mg.teil([[px - 18, SY], [px + 18, SY], [px + 15 + h * nei, SY + h], [px + 2 + h * nei, SY + h + 26], [px - 14 + h * nei, SY + h - 6]], KOHLE, {}); mg.linie([[px + 13, SY + 40], [px + 11 + h * nei, SY + h - 20]], 4, 0xe8743a);
    }
    mg.teil([[SA - 30, ST - 14], [-236, ST - 4], [-236, ST + 26], [SA - 30, ST + 20]], KOHLE2, {}); mg.linie([[SA - 20, ST - 8], [-246, ST + 2]], 4, 0xe8743a);                    // Traufbalken links
    mg.teil([[-262, ST - 2], [SB + 34, ST - 22], [SB + 36, ST + 8], [-258, ST + 28]], KOHLE, {}); mg.linie([[-252, ST + 4], [SB + 26, ST - 16]], 4, GLUT);                          // Traufbalken rechts: gebrochen, hängt leicht
    fl(s30, -690, ST + 16, 120 * gF, 71);                                                                                                                                         // kleine Flamme vorn auf dem Balken (weit links)
  }
  if (lampe) ort.jeBild((t) => { const f = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 11); lampe.mesh.scale.set(f, f, 1); lampe.mesh.position.x = LX + 36 + Math.sin(t * 1.15) * 16; });

  // ================================================================ 32 Karren (umgestürzt), Feuerinseln und Glut hinter den Figuren
  const s32 = ort.schicht(32, 1), mk = s32.maler({ kontur: 3.5 });
  const KH = voll ? mische(c(0x8a6a48), KOHLE, 0.55) : c(0x8a6a48), KX = 1470;
  mk.flach(ellipse(KX + 10, 492, 230, 22, 0, 26), 0x15121a, { alpha: 0.28 });
  mk.kreis(KX - 150, 532, 92, c(0x4a3a2c), { ry: 30, kontur: 3.5, n: 22 }); mk.kreis(KX - 150, 536, 64, KH, { ry: 18, kontur: 3, n: 18 });                                        // unteres Rad liegt flach
  mk.teil([[KX - 170, 498], [KX + 150, 512], [KX + 176, 700], [KX - 196, 676]], KH, { kontur: 3.5, schatten: 12, schraffur: false });                                              // Ladefläche (Unterseite zu uns)
  for (let i = 1; i < 5; i++) { const u = i / 5; mk.linie([[KX - 170 + u * 320, 498 + u * 14], [KX - 196 + u * 372, 676 + u * 24]], 3, dunkler(KH, 0.35)); }
  mk.teil([[KX - 206, 566], [KX + 186, 590], [KX + 188, 616], [KX - 208, 592]], dunkler(KH, 0.25), { kontur: 3 });                                                                 // Achse
  mk.teil([[KX + 150, 520], [KX + 380, 640], [KX + 372, 662], [KX + 152, 548]], KH, { kontur: 3 }); mk.teil([[KX + 170, 660], [KX + 400, 800], [KX + 390, 820], [KX + 170, 690]], KH, { kontur: 3 });   // Deichseln
  const radK = s32.knoten(); radK.position.set(KX + 6, 736, 0); const mr = s32.maler({ eltern: radK, kontur: 3.5 });
  mr.kreis(0, 0, 104, c(0x4a3a2c), { n: 26 }); mr.kreis(0, 0, 84, mische(NF, c(0x2a2018), 0.3), { kontur: 3, n: 24 }); for (let j = 0; j < 6; j++) { const a = j * Math.PI / 6; mr.linie([[-Math.cos(a) * 84, -Math.sin(a) * 84], [Math.cos(a) * 84, Math.sin(a) * 84]], 9, KH); } mr.kreis(0, 0, 20, dunkler(KH, 0.3), { kontur: 3, n: 12 });
  mr.linie([[-96, 30], [-70, 74]], 4, mische(c(0x4a3a2c), RL, 0.6));
  ort.jeBild((t) => { radK.rotation.z = brennt ? 0.3 : 0.3 + Math.sin(t * 0.7) * 0.5; });                                          // ohne Feuer dreht der Wind das Rad langsam hin und her
  if (brennt) {
    const inseln = [[1820, 474, 150], [2000, 430, 110], [1380, 470, 0], [-500, 470, 0], [-930, 480, 0]];
    inseln.forEach(([x, y, g], i) => { mk.flach(ellipse(x, y, 130, 24, 0, 22), 0x1c1618, { alpha: 0.5 }); if (g && nimm(i, inseln.length)) fl(s32, x, y + 4, g * gF, 81 + i * 2.2); });
    if (voll) fl(s32, KX + 250, 700, 120 * gF, 91);
    const mg = s32.maler({ kontur: 0, ohneTon: true }), glut = [];                                                                // Glutbetten am Boden (auch im freien Streifen: nur Glut, keine Flamme)
    for (let i = 0; i < 34; i++) { const x = X0 + 100 + rz() * (X1 - X0 - 200), y = 446 + rz() * 68; mg.flach(ellipse(x, y, 20 + rz() * 30, 6 + rz() * 4, 0, 12), 0x2a1c1c, { alpha: 0.7 }); glut.push([x, y]); }
    const mg2 = [0, 1].map(() => s32.maler({ kontur: 0, ohneTon: true }));
    glut.forEach(([x, y], i) => { const m = mg2[i % 2]; m.flach(ellipse(x - 6, y, 9, 3.4, 0, 8), GLUT, { alpha: 0.9 * F }); m.flach(ellipse(x + 10, y + 1, 6, 2.6, 0, 8), 0xff9a2a, { alpha: 0.9 * F }); });
    ort.jeBild((t) => mg2.forEach((m, i) => { m.mesh.visible = Math.sin(t * (3.1 + i * 1.7) + i * 2) > -0.55; }));                  // glimmt
  }

  // ================================================================ 34 Dinge am Boden hinter den Figuren: Papier, Staub, hüpfende Krähen (ohne Feuer)
  const s34 = ort.schicht(34, 1), s86 = ort.schicht(86, 1.1);
  const papier = (s, i, y0) => {
    const m = s.maler({ kontur: 2 }), g = 20 + (i % 3) * 7; m.teil([[-g, -g * 0.6], [g * 0.8, -g * 0.7], [g, g * 0.5], [-g * 0.7, g * 0.7]], [0xe8e0c8, 0xd8d0b0, 0xf0e8d0].map(c)[i % 3], {}); m.linie([[-g * 0.5, 0], [g * 0.5, -g * 0.1]], 1.6, c(0x9a927c)); m.linie([[-g * 0.4, g * 0.3], [g * 0.3, g * 0.2]], 1.6, c(0x9a927c));
    const v = 150 + (i * 53) % 110, x0 = i * 487, ph = i * 1.9, weg = ort.breite + 500;
    ort.jeBild((t) => { const h = Math.abs(Math.sin(t * 1.7 + ph)); m.mesh.position.set(ort.x0 - 250 + mod(x0 + v * t, weg), y0 + 14 + h * (60 + (i % 4) * 40), 0); m.mesh.rotation.z = t * (2.2 + (i % 3)) + ph; m.mesh.scale.set(1, 0.45 + 0.55 * Math.abs(Math.sin(t * 3.1 + ph)), 1); });
  };
  if (!brennt) {
    for (let i = 0; i < 5; i++) papier(s34, i, 440 + (i % 3) * 22);
    for (let i = 0; i < 3; i++) papier(s86, i + 7, 60 + i * 90);
    staub(ort, s34, { n: 5, y: 480, streu: 70, farbe: nacht ? 0x5a5670 : 0xe6c89a, v: 70, seed: 33 });
    staub(ort, s86, { n: 3, y: 170, streu: 160, farbe: nacht ? 0x5a5670 : 0xe6c89a, v: 95, seed: 37 });
    // Krähen sitzen auf Haufen, Dach und Karren, hüpfen und picken
    const kraehe = (s, x, y, g, ph, dir = 1) => {
      const k = s.knoten(), m = s.maler({ eltern: k, kontur: 2 }), K = 0x2a2228;
      m.linie([[-g * 0.1, 0], [-g * 0.1, g * 0.3]], 2.4, 0x15121a); m.linie([[g * 0.12, 0], [g * 0.12, g * 0.3]], 2.4, 0x15121a);
      m.teil([[-g * 0.95, g * 0.34], [-g * 0.3, g * 0.3], [g * 0.3, g * 0.34], [g * 0.5, g * 0.62], [g * 0.2, g * 0.84], [-g * 0.3, g * 0.72]], K, { glatt: 1 });
      const kopf = s.knoten(k); kopf.position.set(g * 0.36, g * 0.74, 0); const mk2 = s.maler({ eltern: kopf, kontur: 2 });
      mk2.teil([[g * 0.12, g * 0.06], [g * 0.56, -g * 0.04], [g * 0.14, -g * 0.12]], 0x4a4248, {}); mk2.kreis(0, 0, g * 0.24, K, { n: 12 }); mk2.flach(ellipse(g * 0.08, g * 0.05, g * 0.05, g * 0.05, 0, 6), 0xe8e4d8);
      m.linie([[-g * 0.2, g * 0.62], [-g * 0.6, g * 0.44]], 2, 0x4a4248);
      ort.jeBild((t) => {
        const P = 4.6, u = mod(t + ph, P), hop = u < 0.5 ? Math.sin(Math.PI * u / 0.5) : 0, n = Math.floor((t + ph) / P), sx = ((n % 3) - 1) * g * 0.9 + (u < 0.5 ? g * 0.9 * sm(u / 0.5) * (((n + 1) % 3) - (n % 3)) : 0) + (u >= 0.5 ? g * 0.9 * (((n + 1) % 3) - (n % 3)) : 0);
        k.position.set(x + sx * dir, y + hop * g * 0.7, 0); k.scale.set(dir, 1, 1); k.rotation.z = -hop * 0.12 * dir;
        const pick = u > 1.6 && u < 3.4 ? Math.max(0, Math.sin((u - 1.6) * 5.2)) : 0; kopf.rotation.z = -pick * 1.0 + Math.sin(t * 1.3 + ph) * 0.08;
      });
    };
    kraehe(s34, -410, ST + 250, 40, 0.3, 1); kraehe(s34, -90, ST + 250, 36, 2.1, -1); kraehe(s34, KX + 300, 736, 38, 1.2, -1); kraehe(s34, 1180, 500, 34, 3.3, 1);
    const sk = ort.schicht(23, 0.9); kraehe(sk, 1880, nah(1880) - 6, 38, 0.9, -1); kraehe(sk, 1100, nah(1100) - 4, 32, 2.7, 1);
  }

  // ================================================================ 84 Vordergrund unten (nur y < 260): mit Feuer Balken und Flammen, sonst dunkler Müll
  const s84 = ort.schicht(84, 1.12), mv = s84.maler({ kontur: 4.5, ohneTon: true }), VD = nacht ? 0x1e1618 : 0x2a2018, VM = nacht ? 0x2a2428 : 0x4a3a2e, VR = mische(VD, VM, 0.65);
  const ECK = [[-1010, 1], [-470, -1], [-30, 1], [1110, -1], [1560, 1], [2060, -1]];              // Ecken: links und rechts vom freien Streifen, dazu weiter außen für Kamerafahrten
  for (const [x, d] of ECK) {
    if (brennt) {
      mv.teil([[x - 250, -60], [x + 190, 44 * d + 20], [x + 196, 44 * d + 76], [x - 256, -4]], KOHLE, {}); mv.linie([[x - 240, -10], [x + 186, 44 * d + 70]], 5, GLUT);
      mv.teil([[x - 90, -120], [x + 60, -120], [x + 30, 96], [x - 40, 120], [x - 110, 60]], KOHLE2, {});
    } else {
      mv.flach(ellipse(x, -96, 330, 34, 0, 26), 0x15121a, { alpha: 0.3 });
      mv.teil([[x - 270, -110], [x + 240, -110], [x + 200, -20], [x + 90, 30], [x - 60, 6], [x - 190, 44], [x - 250, -30]], VM, { glatt: 1 });                            // Müllhügel
      for (let j = 0; j < 5; j++) mv.linie([[x - 200 + j * 84, -70 + (j % 2) * 30], [x - 150 + j * 84, -64 + (j % 2) * 30]], 4, mische(VM, 0x8a7a64, 0.35));
      mv.kreis(x - 60 * d, 14, 104, VR, { n: 24 }); mv.kreis(x - 60 * d, 14, 58, mische(VR, 0x6a6a72, 0.4), { kontur: 3.5, n: 18 }); mv.kreis(x - 60 * d, 14, 24, VD, { kontur: 0, n: 12 });   // Reifen (heller als der Sockel, damit er den Blick nicht nach unten zieht)
      mv.linie([[x - 60 * d - 84, 30], [x - 60 * d - 56, 80]], 5, mische(VR, RL, 0.5));
      mv.teil([[x + 120 * d, 40], [x + 330 * d, 96], [x + 326 * d, 124], [x + 116 * d, 70]], mische(VD, 0x8a6a48, 0.3), { kontur: 3.5 });                    // Brett
    }
  }
  mv.rechteck(X0 - 300, -1900, X1 - X0 + 600, 1200, brennt ? KOHLE : VD, { kontur: 0 });                       // dunkler Sockel ganz unten (y < −700)
  // Wall aus Schutt ganz unten (Oberkante y −340 … −230). Man sieht ihn nur in weiten Einstellungen (Zoom unter 0,8). Dort füllt er den leeren Boden unter den Ecken.
  const wallY = (x) => -288 + 44 * Math.sin(x * 0.0113) + 28 * Math.sin(x * 0.037 + 1.3), wall = [];
  for (let x = X1 + 300; x >= X0 - 300; x -= 60) wall.push([x, wallY(x)]);
  mv.teil([[X0 - 300, -720], [X1 + 300, -720], ...wall], brennt ? KOHLE2 : VM, {});
  for (let x = X0 - 240, j = 0; x < X1 + 240; x += 190, j++) {
    if (brennt) mv.linie([[x, wallY(x) - 10], [x + 60, wallY(x + 60) - 10], [x + 120, wallY(x + 120) - 10]], 5, j % 2 ? GLUT : 0xe8743a);                                      // Glutkante
    else mv.linie([[x, wallY(x) - 34], [x + 70, wallY(x + 70) - 30]], 4, mische(VM, 0x8a7a64, 0.35));
    mv.teil([[x + 90, wallY(x + 90) - 60], [x + 150, wallY(x + 150) - 66], [x + 140, wallY(x + 150) + 26 + (j % 3) * 14], [x + 100, wallY(x + 90) + 14]], brennt ? KOHLE : mische(VD, 0x8a6a48, 0.3), { kontur: 3.5 });   // Brettstumpf
  }
  if (brennt) ECK.forEach(([x, d], i) => { fl(s84, x - 120 * d, -50, 200 * gF, 101 + i * 2.3); if (voll && i !== 1) fl(s84, x + 110 * d, -80, 150 * gF, 111 + i * 1.9); });   // i 1 (vor dem Schuppen): nur eine Flamme
  if (voll) [-760, -240, 300, 820, 1340, 1820].forEach((x, i) => fl(s84, x, wallY(x) - 30, 140 * gF, 131 + i * 2.1));                                                         // kleine Flammen auf dem Wall

  // ================================================================ 86 Funken steigen, Asche fällt (vor den Figuren, klein)
  if (brennt) {
    const rf = zufall(29), nF = Math.round(44 * F), nA = Math.round(22 * F);
    for (let i = 0; i < nF; i++) {
      // 2 von 3 Funken fliegen HINTER den Figuren hoch (Ebene 34). Die vorderen (Ebene 86) bleiben unter y 760: kein Funke vor einem Gesicht.
      const hinten = i % 3 !== 0, m = (hinten ? s34 : s86).maler({ kontur: 0, ohneTon: true }), g = 4 + rf() * 6;
      m.flach([[-g, 0], [0, g * 1.5], [g, 0], [0, -g * 1.5]], i % 2 ? 0xffb84a : 0xffd76a);
      const x = X0 + 100 + rf() * (X1 - X0 - 200), ph = rf(), d = (hinten ? 3.2 : 2.2) + rf() * 3.5, sw = 40 + rf() * 70, y0 = hinten ? 470 : 40 + rf() * 260, hub = hinten ? 1900 : 440;
      ort.jeBild((t) => { const u = mod(t / d + ph, 1); m.mesh.position.set(x + sw * Math.sin(u * 7 + i) + 120 * u * (hinten ? 1 : 0.4), y0 + u * hub, 0); const s = Math.sin(Math.PI * u) ** 0.6 * (hinten ? 1.1 : 1.4); m.mesh.scale.set(s, s, 1); m.mesh.rotation.z = t * 3 + i; });
    }
    for (let i = 0; i < nA; i++) {
      // Asche: 2 von 3 Flocken fallen hinter den Figuren durch das ganze Bild. Die vorderen entstehen erst unter y 760.
      const hinten = i % 3 !== 0, m = (hinten ? s34 : s86).maler({ kontur: 0, ohneTon: true }), g = 5 + rf() * 6; m.flach(ellipse(0, 0, g, g * 0.55, 0, 8), i % 2 ? 0x6a6068 : 0x4a4248, { alpha: 0.85 });
      const x = X0 + rf() * (X1 - X0), ph = rf(), d = (hinten ? 6 : 3.4) + rf() * 5, sw = 50 + rf() * 60, yo = hinten ? 2300 : 760, weg = hinten ? 1830 : 800;
      ort.jeBild((t) => { const u = mod(t / d + ph, 1), k = Math.min(1, u * 8, (1 - u) * 8); m.mesh.position.set(x + sw * Math.sin(u * 5 + i) - 90 * u, yo - u * weg, 0); m.mesh.rotation.z = t * 1.4 + i; m.mesh.scale.set(k, k * (0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i))), 1); });
    }
  }

  // ================================================================ 88 Feuerschein (pulsiert; zusammen höchstens 25 % Deckung) bzw. Nachtblau ohne Feuer
  const s88 = ort.schicht(88, 1);
  if (brennt) {
    const quellen = [[-620, 700, 900, 760, 0.14], [1500, 700, 1000, 820, 0.17]];
    quellen.forEach(([x, y, rx, ry, a], i) => {
      const m = s88.maler({ kontur: 0, ohneTon: true });
      weich(m, 0, 0, rx, ry, SCHEIN, a * F, 22);
      m.mesh.position.set(x, y, 0);
      ort.jeBild((t) => { const p = 1 + 0.06 * Math.sin(t * 7.3 + i * 2) + 0.04 * Math.sin(t * 17 + i); m.mesh.scale.set(p, p, 1); });
    });
    const mu = s88.maler({ kontur: 0, ohneTon: true });                                                                           // warmes Band von unten (Glut)
    for (let k = 0; k < 6; k++) mu.flach(R(X0 - 300, -1400, X1 + 300, 380 - k * 70), SCHEIN, { alpha: 0.012 * F });
  } else if (nacht) {
    const m = s88.maler({ kontur: 0, ohneTon: true }); m.flach(R(X0 - 400, -1500, X1 + 400, 4200), 0x1c2a5c, { alpha: 0.16 });
  }

  return ort.fertig({
    mitte: [540, 400], ace: [540, 400], ring: [540, 770],
    pirat_1: [860, 410], pirat_2: [1040, 385], pirat_3: [1220, 420], pirat_4: [150, 440],
    vor_schuppen: [240, 400], ruffy: [520, 400], sabo: [-20, 430], sabo_weg: [760, 400],
    bruchloch: [LX, 760], dadan_ein: [-350, 400], flucht: [-850, 400],
    feuer_gross: [1500, 750], mauer: [540, MY], haufen_l: [-900, 400], haufen_r: [1650, 400],
    karren: [KX, 400], pfuetze: [930, 235], schuppen_dach: [(SA + SB) / 2, ST + 140],
  }, { feuer: F, nacht, ton, y0: -500, totale: { x: 380, y: 1200, zoom: 0.62 } });
}
