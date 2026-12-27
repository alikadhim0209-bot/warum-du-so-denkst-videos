// whitebeard_deck.js – Ort N4: Deck von Whitebeards Schiff (Film aceleben01, Szenen E01–E04 und F01–F04). Stil 3 „Tusche Plus“.
// Das Schiff ist riesig und weiß, der Bug hat die Form eines Walkopfs. Alles frei aus Formen gezeichnet (nichts abgepaust).
// Abgeleitet von redforce_deck.js (Deck von der Seite) und sunny_deck.js (Nacht). Baukasten: bau_ort.js (+ o1_teile.js, o4_bau.js).
//
// AUFRUF:  import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
//          const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'abend', feuer: true });   je Bild: ort.zeichne(t)
//
// VIER ANSICHTEN (opt.teil):
//   'deck'     (Standard) Deck von der Seite, 4800 breit (x −1860 … 2940). Links der Aufbau mit Tür und Strichliste, Mitte freie Planken,
//              Kiste mit Markenzeichen, Hauptmast mit Segel und Flagge, Feuerschale mit zwei Sitzkisten, rechts Whitebeards Sitz, ganz rechts der Walkopf.
//   'segel'    Blick hoch auf das große Segel mit Whitebeards Zeichen (2000 breit). Unten ein Streifen Deck. Für Satz 68.
//   'wand'     Bretterwand des Aufbaus nah, im Lichtkreis einer Laterne (2000 breit). Für die Schatten in Satz 80. Standard-Zeit hier: 'nacht'.
//   'bordwand' Blick von außen auf die weiße Bordwand (2800 breit). Figuren stehen hinter der Reling (boden 760) und sind ab der Hüfte zu sehen. Für F04.
//
// OPTIONEN:
//   zeit      'tag' (Standard) | 'abend' (Laternen an) | 'nacht' (Sterne, Mond, Lichtinseln) | 'morgen' (blass, kühl). Alle vier gehen in allen Ansichten.
//   nacht     [t0, t1]: in diesem Zeitfenster gilt Nacht, davor und danach `zeit`. Weicher Wechsel (0,4 s). Zeit = die Zeit, die ort.zeichne(t) bekommt.
//   feuer     true: Feuerschale brennt bei `feuer`, rechts daneben steht die zweite Sitzkiste. false (Standard): keine Schale. Nur 'deck'.
//   tisch     true/false: Fass als Tisch bei `tisch`. Standard: da, wenn kein Feuer brennt. Nur 'deck'. Mit feuer UND tisch: true steht das Fass vor der rechten Sitzkiste.
//   halbmast  true: Flagge hängt tief am Mast (y 1700), beide Segel sind hochgebunden und schlaff (das Zeichen ist dann nicht zu sehen), die kleine Crew steht still. Nur 'deck'.
//   nebel     0 … 1: Nebelbänder ziehen über das Deck ('deck', 'wand', 'bordwand').
//   striche   Zahl oder [t0, t1, n0, n1]: Strichliste (Kreide) an der Wand des Aufbaus. Mit Zeitfenster wächst sie von n0 auf n1 (höchstens 125). Nur 'deck'.
//   sitzH     Höhe der Sitzfläche über dem Deck in Pixeln (Standard 250). Regel: sitzH = 560 × Szenen-Maßstab von Ace (0,45 → 252). Der ganze Sitz wächst mit.
//   sitz      false: ohne Whitebeards Sitz.
//   zeichen   'klein' (Standard, 120 breit) | 'gross' (190 breit): Markenzeichen auf der Kiste.
//   leute     true (Standard) | false: kleine Crew, nur an hohen Plätzen (Ausguck im Krähennest, zwei auf den Rahen).
//
// BODEN: 'deck', 'segel', 'wand': boden = 400 (Planken, Figuren auf 400 ± 60). 'bordwand': boden = 760 (Standhöhe hinter der Reling).
// WICHTIG: Figuren (Ebene 50–71) liegen immer VOR allen Dingen des Decks (bis Ebene 44). Wer hinter Kiste, Feuer oder Sitz stehen soll, steht daneben.
//   Nur in 'bordwand' liegt die Bordwand (Ebene 72) vor den Figuren.
//
// ANKER 'deck' (Weltpunkte [x, y]):
//   mitte [540,400] · tuer [−980,400] (dunkler Eingang, 400 breit, bis y 1320 hoch) · strichliste [−470,1060] (Feld 490 × 370)
//   liege [300,290] (Mitte; Planken x −100 … 750 sind frei) · liege_fuss [−90,290] (Standort für liegen(fig, 1, { richtung: 1 }): Füße bei x ≈ −40, Hut endet bei x ≈ 730; der Körper liegt auf den Planken VOR stehenden Figuren → höhere Ebene) · reling_steh [300,430] · wb_steh [240,410] · netz_zug [360,430] · kran [620,1150] (Spitze des Kranbalkens)
//   kiste [860,400] · kiste_oben [860,620] · zeichen [860,505] · marco_steh [970,400] · mast [1080,470] · laterne [1180,1245] (Mitte der Laterne am Mast)
//   am_feuer_l [1200,385] + am_feuer_l_oben [1200,590] · feuer [1380,400] · am_feuer_r [1560,385] + am_feuer_r_oben [1560,590] (nur mit feuer)
//   ueber_bord [1560,660] · tisch [1640,400] + tisch_oben [1640,640] · crew_l [1250,450] · crew_r [1720,450] · fass_weg_a [−300,460] · fass_weg_b [1300,460]
//   vor_sitz [1790,400] (links neben der Armlehne; rechnet sich aus sitzH: 2230 − 730 × sitzH/560 − 114) · sitz [2230,400] (Whitebeards Fußpunkt)
//   sitz_oben [2230, 400 + sitzH] · lehne_oben [2230,1291] · armlehne_l [1978,851] / armlehne_r [2482,851] (Mitte der Oberseite; Werte für sitzH 250)
//   bug [2700,520] · reling [540,660] · horizont [540,960] · flagge [930,2585] (halbmast: [930,1700])
// ANKER 'segel': vor_segel [540,400] · zeichen_segel [540,1720] (Zeichen 900 breit, y 1292 … 2148; Ace mit Hut reicht bis y 1255) · mast [540,470] · reling [540,660] · horizont [540,960] · flagge [340,2775]
// ANKER 'wand':  schattenwand [540,980] (Mitte des Lichtkreises liegt bei [550,1000], Halbmesser 560 × 600) · laterne [900,1581] · roll_start [250,400] · roll_ende [900,400] · reling_ecke [1300,660] · wand_kante [1150,470]
// ANKER 'bordwand': reling_steh [540,760] · reling_kante [540,1010] · absprung [980,1010] · wasser [1100,300] · kran [200,1500] · horizont [540,1010] · luke [380,450] (Speigatt, Wasser läuft heraus) · laterne [−66,1378]
//
// MEHR (ort.<name>): teil, ton, zeit, nachtK(t) (0 … 1), laterneWinkel(t) (Bogenmaß, Laterne am Mast bzw. an der Wand), lichtMitte(t) (nur 'wand': Mitte des Lichtkreises),
//   sitz { x, h, halb, lehne, armlehne, armInnen, armAussen } (Maße des Sitzes in Pixeln), sitzkisten { breite, hoehe, tiefe }.
//
// EBENEN 'deck' (Parallaxe): 0/1 Himmel, Sonne oder Mond (0,1) · 3/4 Wolken (0,14) · 8/9 Meer, Horizont, zwei ferne Schiffe (0,25) · 10 Möwen (0,25)
//   20 Walkopf, Vormast mit Vorsegel, Wanten (1) · 22 Reling hinten, Kranbalken, Gischt (1) · 24 Hauptmast, Segel, Flagge, Ausguck, Laterne am Mast (1)
//   26 Aufbau, Tür, Fenster, Strichliste, Laterne an der Tür (1) · 30 Planken, Luke (1)
//   32 Kiste mit Markenzeichen, Sitzkisten, Feuerschale, Fass-Tisch, Fässer, Taurollen (1) · 36 zwei Männer auf den Rahen (1)
//   44 Whitebeards Sitz, ganz, mit zwei Laternen an Pfosten (1) · Figuren 50–71 · 84 Vordergrund, nur y < 240 (1,1) · 85 Nebel (1,05) · 86/87 Nachtschleier mit Lichtinseln · 88 Lichtschein (1)
//   Abweichung vom Steckbrief: Die Armlehnen liegen NICHT auf Ebene 72, sondern mit dem ganzen Sitz auf 44. Whitebeards Mantel hängt über die Lehnen.
// EBENEN 'segel': 0/3/8 wie oben · 20 Mast, Wanten, Flagge · 22 Reling · 24 Segel mit Zeichen und Rahe (vor dem Mast, sonst läge der Mast auf dem Zeichen) · 30 Deckstreifen · 84 Taue vorn
// EBENEN 'wand': 0/3/8 Nachthimmel und Meer rechts · 22 Ecke der Reling, Tau · 26 Bretterwand mit Lichtkreis · 27 FREI für die Schatten der Szene · 30 Planken · 32 Laterne, Taurolle · 85 Nebel · 86/87 Nachtschleier
// EBENEN 'bordwand': 0 Himmel · 3 Wolken · 10 Möwen · 20 Masten, Wanten, Segelkante, Kranbalken, Laterne · Figuren 50–71 · 72 Bordwand mit Reling (vor den Figuren)
//   73 Wasser am Rumpf · 76–80 frei für das Boot · 82 Wellenband und Gischt (1,05) · 84 vordere Welle, nur y < 240 (1,1) · 85 Nebel
//
// BEWEGT 'deck': Schiff schaukelt (Himmel, Wolken, Meer heben und neigen sich hinter der Reling) · Segel bläht sich · Flagge flattert · Wanten und Taue schwingen ·
//   vier Laternen pendeln · Wellen wogen · ferne Schiffe wiegen sich · Möwen · Wolken ziehen · Feuer flackert, Funken steigen · kleine Crew mit Rolle ·
//   Haken am Kranbalken schwingt · Gischt am Bug · Nebel zieht · Lichtschein flackert.
// BEWEGT 'segel': Segel bläht sich (Zeichen macht mit) · Flagge · Wanten · Taue vorn · Wolken · Möwen · Wellen · Schaukeln.
// BEWEGT 'wand': Laterne pendelt, Lichtkreis wandert mit · Lichtschein flackert · Nebel · Wellen rechts · Taue · Wolken · Schaukeln.
// BEWEGT 'bordwand': drei Wellenbänder · Gischt · Wasser aus dem Speigatt · Segel · Wanten · Haken am Kranbalken · Laterne · Wolken · Möwen · Schaukeln.
// NACHT: Der Nachtton ist nicht eingebacken. Er liegt als Schleier über dem Bild (Ebene 86/87, auch über den Figuren) und hat helle Inseln bei Laternen, Feuer und Sitz.
//   Feste Nacht (zeit: 'nacht') und Nacht-Fenster (nacht: [t0, t1]) sehen darum gleich aus. In 'segel' gibt es keine Inseln (gleichmäßiger Schleier).
// Alles hängt nur an t. Zufall nur mit Seed.
import * as THREE from 'three';
import { Ort, himmel, wolke, voegel, wellen, fass, kiste, sterne, dunkler, heller, mische, klemme, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { mann, planken, seil } from './o1_teile.js';
import { blendMat, sm, mod } from './o4_bau.js';
import { zeichen } from '../motor/markenzeichen2d.js';
import { zeichenWhitebeardMaler, ZEICHEN } from '/flach2d/hilf_whitebeard_plus.js';

// ---------- Farben des Schiffs (für alle Tageszeiten gleich; das Licht macht der Ton der Tageszeit) ----------
const TINTE = 0x15121a, HOLZ = 0x8a5a34, HOLZ_S = 0x5a3a22, HOLZ_H = 0xb07c4c, PLANKE = 0xb98850, WEISS = 0xf2f0e8, WEISS_S = 0xb4bccb;
const SEGEL = 0xf0e6cc, SEGEL_S = 0xc4b99c, TUCH = 0x1d1d22, SITZ = 0x6a4326, FELL = 0xe6dcc6, FELL_S = 0xb9ab8e, LATERNE = 0xffb648, FEUER = 0xe8742a, FEUER_H = 0xffc040;
const KISTE = 0x9a6a3c, SCHABLONE = 0x2c2b33, KREIDE = 0xf1ece0, EISEN = 0x4a4e58, TAU = 0xc8b078, NACHT_TON = 0x1c2a5c, GOLD = 0xd4a82e;

// himmel: fünf Stufen von unten (Horizont) nach oben · licht: Sonne oder Mond [x, y, Halbmesser, Farbe] in der Himmels-Schicht · lampen: wie stark die Laternen leuchten
const ZEITEN = {
  tag: { himmel: [0xbfe3f2, 0xabd8ee, 0x97cdea, 0x83c1e5, 0x6fb6e0], meer: 0x3f86a8, glanz: 0xffffff, ton: null, wolke: 0xffffff, ws: 0xc4d8ea, licht: [200, 1300, 70, 0xfffbe6], moewen: 10, lampen: 0, dunst: 0xcfe6f0 },
  abend: { himmel: [0xf2a25c, 0xea8f68, 0xc97b7c, 0x8f6384, 0x5a4a7a], meer: 0x7a6a8a, glanz: 0xffd9a0, ton: [0xe87a4c, 0.2], wolke: 0xf6c6a4, ws: 0xb98aa0, licht: [200, 1090, 96, 0xffe9b0], moewen: 6, lampen: 0.75, dunst: 0xe8a878 },
  nacht: { himmel: [0x24345e, 0x1f2d54, 0x1a264a, 0x141e3c, 0x0f1730], meer: 0x16264a, glanz: 0x8fa4d8, ton: null, wolke: 0x34416e, ws: 0x222b52, licht: [170, 1400, 64, 0xf4f1dc], moewen: 0, lampen: 1, dunst: 0x24345e },
  morgen: { himmel: [0xf3d9c9, 0xe1d4cd, 0xcfcfd1, 0xbcc9d5, 0xa9c4d8], meer: 0x7f9db0, glanz: 0xfff4e6, ton: [0xffe0a8, 0.09], wolke: 0xfff6ee, ws: 0xd9c6c8, licht: [200, 1120, 80, 0xfff3d0], moewen: 5, lampen: 0, dunst: 0xe9dcd4 },
};

/** Tageszeit lesen. Rückgabe: zeit, Z (Farben), nk(t) = Anteil Nacht 0…1, lichtK(t) = Stärke der Laternen, fenster (Nacht nur im Zeitfenster). */
function zeitInfo(opt, standard = 'tag') {
  const zeit = ZEITEN[opt.zeit] ? opt.zeit : standard, Z = ZEITEN[zeit];
  const f = Array.isArray(opt.nacht) && zeit !== 'nacht' ? opt.nacht : null;
  const nk = zeit === 'nacht' ? () => 1 : f ? (t) => sm(f[0] - 0.2, f[0] + 0.2, t) * (1 - sm(f[1] - 0.2, f[1] + 0.2, t)) : () => 0;
  return { zeit, Z, fenster: !!f, nk, nachtMoeglich: zeit === 'nacht' || !!f, lichtK: (t) => Math.max(Z.lampen, nk(t)), lichtBm: null };
}

// ---------- Kulisse: Himmel, Wolken, Meer (schaukelt als Ganzes hinter dem Schiff) ----------
const WOLKEN = [{ x: -700, y: 1150, b: 460, h: 110, v: 17, seed: 2 }, { x: 60, y: 1420, b: 520, h: 130, v: 22, seed: 5 }, { x: 800, y: 1090, b: 380, h: 84, v: 14, seed: 7 }, { x: 1500, y: 1650, b: 560, h: 130, v: 19, seed: 9 },
  { x: 2100, y: 1240, b: 420, h: 96, v: 25, seed: 11 }, { x: 300, y: 1960, b: 620, h: 140, v: 16, seed: 4 }, { x: 1250, y: 2300, b: 520, h: 120, v: 20, seed: 12 }, { x: -300, y: 2600, b: 560, h: 120, v: 15, seed: 13 }];

/** Mondsichel als eine Form: Rand des Mondes außerhalb der Ausschnitt-Scheibe, zurück am Rand der Scheibe. */
function sichel(x, y, r) {
  const dx = 0.42 * r, dy = 0.18 * r, q = 0.84 * r, D = Math.hypot(dx, dy), w = Math.atan2(dy, dx);
  const a = Math.acos((D * D + r * r - q * q) / (2 * D * r)), e = Math.acos((D * D + q * q - r * r) / (2 * D * q)), N = 26, p = [];
  for (let i = 0; i <= N; i++) { const u = w + a + (2 * Math.PI - 2 * a) * (i / N); p.push([x + r * Math.cos(u), y + r * Math.sin(u)]); }
  for (let i = 1; i < N; i++) { const u = w + Math.PI + e - (2 * e) * (i / N); p.push([x + dx + q * Math.cos(u), y + dy + q * Math.sin(u)]); }
  return p;
}

/** Fernes Begleitschiff als Schattenriss. (0, 0) = Mitte der Wasserlinie. */
function fernSchiff(m, g, Z) {
  const rumpf = mische(0x2e3446, Z.dunst, 0.35), tuch = mische(SEGEL, Z.dunst, 0.45);
  m.teil([[-92 * g, 0], [84 * g, 0], [104 * g, 30 * g], [64 * g, 24 * g], [-70 * g, 24 * g], [-100 * g, 38 * g]], rumpf, { kontur: 2 });
  for (const [x, h] of [[-46, 150], [6, 186], [54, 136]]) {
    m.linie([[x * g, 20 * g], [x * g, h * g]], 3.2 * g, rumpf);
    m.teil([[(x - 26) * g, 40 * g], [(x + 26) * g, 40 * g], [(x + 22) * g, (h - 54) * g], [(x - 22) * g, (h - 54) * g]], tuch, { kontur: 1.6 });
    m.teil([[(x - 19) * g, (h - 46) * g], [(x + 19) * g, (h - 46) * g], [(x + 15) * g, (h - 12) * g], [(x - 15) * g, (h - 12) * g]], tuch, { kontur: 1.6 });
  }
  m.teil([[6 * g, 186 * g], [-24 * g, 180 * g], [6 * g, 170 * g]], TUCH, { kontur: 1.2 });
}

/**
 * Himmel, Wolken und Meer. o: hy (Horizont), meer (false = nur Himmel), schiffe, moewenY [y0, y1], licht ([x, y, r, farbe]), hub, neigung.
 * Bei einem Nacht-Fenster (c.fenster) wird die Nacht-Fassung auf den Ebenen 1 / 4 / 9 darüber gebaut und weich eingeblendet.
 */
function kulisse(ort, c, o = {}) {
  const HY = o.hy ?? 960, XA = -1300, XB = 2500, knoten = [], lichtN = [];
  const bau = (Z, e, bm) => {
    const nacht = Z === ZEITEN.nacht, lagen = [];
    const sh = ort.schicht(e, 0.1), kh = sh.knoten(); sh.haengeAn(kh); knoten.push(kh); lagen.push(sh);
    const m0 = sh.maler({ kontur: 0, ohneTon: true });
    himmel(m0, XA, XB, HY - 300, 3500, Z.himmel);
    const [lx, ly, lr, lf] = o.licht ?? Z.licht;
    const ml = sh.maler({ kontur: 0, ohneTon: true });                                                              // eigenes Bild für Sonne oder Mond: im Übergang blendet erst die Sonne aus, dann der Mond ein
    ml.flach(ellipse(lx, ly, lr * 2, lr * 2, 0, 40), lf, { alpha: nacht ? 0.1 : 0.16 });
    ml.flach(nacht ? sichel(lx, ly, lr) : ellipse(lx, ly, lr, lr, 0, 40), lf);                                      // die Sichel ist eine eigene Form, der Hof dahinter hat kein Loch
    if (!nacht && c.fenster) blendMat(ort, (t) => 1 - klemme(c.nk(t) * 2.5)).maler(ml);
    if (nacht && bm) lichtN.push(ml);
    if (nacht) {
      sterne(m0, XA, HY + 90, XB, 3300, 190, { seed: 61, farbe: 0xfff6d8 });
    }
    sh.haengeAn(null);
    const sw = ort.schicht(3 + e, 0.14), kw = sw.knoten(); sw.haengeAn(kw); knoten.push(kw); lagen.push(sw);
    for (const w of o.wolken ?? WOLKEN) {
      const m = sw.maler({ kontur: 2.5, ohneTon: true });
      wolke(m, 0, 0, w.b, w.h, { seed: w.seed, farbe: Z.wolke, schattenFarbe: Z.ws, kontur: 2.5 });
      m.mesh.position.y = w.y;
      ort.jeBild((t) => { m.mesh.position.x = XA + mod(w.x - XA - w.v * t, XB - XA); });                           // der Wind kommt von rechts
    }
    sw.haengeAn(null);
    if (o.meer !== false) {
      const ss = ort.schicht(8 + e, 0.25), ks = ss.knoten(); ss.haengeAn(ks); knoten.push(ks); lagen.push(ss);
      const m1 = ss.maler({ kontur: 2.5, ohneTon: true }), rz = zufall(43), hell = heller(Z.meer, 0.16);
      m1.rechteck(XA, -1200, XB - XA, HY + 1200, hell, { kontur: 2.5 });
      m1.wiege((x) => [16, 0, x * 0.03, 1.8]);
      for (let i = 0; i < 120; i++) { const y = HY - 14 - rz() * rz() * 250, x = XA + rz() * (XB - XA), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? Z.glanz : dunkler(hell, 0.2)); }
      m1.wiege(null);
      (o.schiffe ?? [[150, 1, 0], [930, 0.78, 2.1]]).forEach(([x, g, ph]) => {
        const k = ss.knoten(), m = ss.maler({ eltern: k, kontur: 2, ohneTon: true });
        fernSchiff(m, g, Z);
        ort.jeBild((t) => { k.position.set(x - t * 3, HY - 10 + Math.sin(t * 1.1 + ph) * 3, 0); k.rotation.z = Math.sin(t * 0.9 + ph) * 0.03; });
      });
      wellen(ss.maler({ kontur: 3, ohneTon: true }), XA, XB, HY - 150, Z.meer, { amp: 16, len: 200, yU: -1200, freq: 1.4, seed: 2, schaum: Z.glanz });
      wellen(ss.maler({ kontur: 3.5, ohneTon: true }), XA, XB, HY - 300, dunkler(Z.meer, 0.14), { amp: 24, len: 300, yU: -1200, versatz: 120, freq: 1.15, phase: 2, seed: 3, schaum: Z.glanz });
      ss.haengeAn(null);
    }
    if (bm) for (const s of lagen) bm.schicht(s);
    if (lichtN.length) blendMat(ort, (t) => klemme(c.nk(t) * 2.5 - 1.5)).maler(lichtN[0]);
  };
  bau(c.Z, 0, null);
  if (c.fenster) bau(ZEITEN.nacht, 1, blendMat(ort, c.nk));
  if (c.Z.moewen) {
    const sv = ort.schicht(10, 0.25), [y0, y1] = o.moewenY ?? [HY + 60, HY + 950];
    voegel(ort, sv, { n: c.Z.moewen, y0, y1, groesse: 30, v: 75, kontur: 2, seed: 9, richtung: -1 });
    if (c.fenster) blendMat(ort, (t) => 1 - c.nk(t)).schicht(sv);
  }
  ort.jeBild((t) => {
    const a = Math.sin(t * 0.9) * (o.neigung ?? 0.012), y = Math.sin(t * 0.9 + 1.2) * (o.hub ?? 14);
    for (const k of knoten) { k.rotation.z = a; k.position.set(540 - (540 * Math.cos(a) - HY * Math.sin(a)), HY - (540 * Math.sin(a) + HY * Math.cos(a)) + y, 0); }
  });
}

// ---------- Nacht: Schleier mit Lichtinseln ----------
/** Umriss der Lichtinseln (Vereinigung von Ellipsen, je Spalte ein Stück). f = Faktor für die Größe. */
function inseln(lichter, f) {
  const E = lichter.map((l) => ({ x: l.x, y: l.y, rx: l.rx * f, ry: l.ry * f })), S = 24, gruppen = [];
  if (!E.length) return [];
  const xa = Math.min(...E.map((e) => e.x - e.rx)), xb = Math.max(...E.map((e) => e.x + e.rx));
  let akt = null;
  for (let x = xa + S / 2; x < xb; x += S) {
    let lo = Infinity, hi = -Infinity;
    for (const e of E) { const u = (x - e.x) / e.rx; if (Math.abs(u) < 1) { const h = e.ry * Math.sqrt(1 - u * u); lo = Math.min(lo, e.y - h); hi = Math.max(hi, e.y + h); } }
    if (hi > lo + 8) { if (!akt) gruppen.push(akt = []); akt.push([x, lo, hi]); } else akt = null;
  }
  return gruppen.filter((g) => g.length > 2).map((g) => [...g.map(([x, lo]) => [x, lo]), ...g.slice().reverse().map(([x, , hi]) => [x, hi])]);
}
/** Fläche mit Löchern in einen Maler malen (ohne Kontur). */
function lochFlaeche(m, aussen, loecher, hex, alpha) {
  const V = (p) => new THREE.Vector2(p[0], p[1]);
  const tri = THREE.ShapeUtils.triangulateShape(aussen.map(V), loecher.map((l) => l.map(V)));
  const b0 = m._punkte([...aussen, ...loecher.flat()], hex, alpha, 0);
  for (const t of tri) m.idx.push(b0 + t[0], b0 + t[1], b0 + t[2]);
}
/**
 * Nachtschleier: ein blauer Schleier über dem ganzen Bild (Ebene 87, auch über den Figuren) und zwei Lagen mit Löchern an den Lichtinseln
 * (Ebene 86, fest in der Welt). In den Lichtinseln bleiben Figuren und Gesichter hell. Rückgabe: Knoten der Lichtinseln (zum Verschieben) oder null.
 * lichter: [{ x, y, rx, ry }]
 */
function nachtLicht(ort, c, lichter) {
  if (!c.nachtMoeglich) return null;
  const bm = blendMat(ort, c.nk);
  const s2 = ort.schicht(86, 1), k = s2.knoten();
  const aussen = R(ort.x0 - 3000, ort.y0 - 3000, ort.x1 + 3000, ort.y1 + 3000);
  for (const f of [1, 0.64]) { const m = s2.maler({ kontur: 0, ohneTon: true, eltern: k }); lochFlaeche(m, aussen, inseln(lichter, f), NACHT_TON, 0.12); bm.maler(m); }
  const s1 = ort.schicht(87, 0), m1 = s1.maler({ kontur: 0, ohneTon: true });
  m1.flach(R(-3200, -3600, 4300, 5600), NACHT_TON, { alpha: 0.2 }); bm.maler(m1);
  return k;
}

// ---------- Bauteile ----------
/** Laterne am Haken (x, y). Sie hängt 150 × g nach unten und pendelt. sL = Schicht für den Lichtschein (Ebene 88) oder null. Rückgabe { winkel(t), mitte } */
function laterne(ort, s, sL, x, y, c, o = {}) {
  const g = o.groesse ?? 1, ph = o.phase ?? 0, L = 150 * g, y0 = -L * 0.36, y1 = -L * 0.9;
  const winkel = (t) => Math.sin(t * 0.9 + ph) * 0.11 + Math.sin(t * 2.3 + ph * 1.7) * 0.025;
  const k = s.knoten(); k.position.set(x, y, 0);
  const m = s.maler({ eltern: k, kontur: 3 });
  m.linie([[0, 0], [0, y0]], 5 * g, 0x2a2420);
  m.teil([[-21 * g, y0 - 10 * g], [21 * g, y0 - 10 * g], [27 * g, y1], [-27 * g, y1]], 0xd8d2bc, {});                    // Glas (aus)
  if (c.lichtBm) {
    const ma = s.maler({ eltern: k, kontur: 0, ohneTon: true });
    ma.flach([[-21 * g, y0 - 10 * g], [21 * g, y0 - 10 * g], [27 * g, y1], [-27 * g, y1]], 0xffd87a);                    // Glas (an)
    ma.flach([[-9 * g, y1 + 6 * g], [9 * g, y1 + 6 * g], [6 * g, y1 + 34 * g], [0, y1 + 52 * g], [-6 * g, y1 + 34 * g]], FEUER);
    ma.flach([[-5 * g, y1 + 6 * g], [5 * g, y1 + 6 * g], [3 * g, y1 + 24 * g], [0, y1 + 34 * g], [-3 * g, y1 + 24 * g]], FEUER_H);
    c.lichtBm.maler(ma);
  }
  const m2 = s.maler({ eltern: k, kontur: 3 });
  for (const u of [-1, 0, 1]) m2.linie([[u * 21 * g, y0 - 10 * g], [u * 27 * g, y1]], 3 * g, 0x2a2420);
  m2.rechteck(-25 * g, y0 - 12 * g, 50 * g, 13 * g, EISEN, {});
  m2.teil([[-12 * g, y0], [12 * g, y0], [0, y0 + 22 * g]], EISEN, {});
  m2.rechteck(-31 * g, y1 - 14 * g, 62 * g, 15 * g, EISEN, {});
  let kh = null;
  if (sL && c.lichtBm) {
    kh = sL.knoten(); kh.position.set(x, y, 0);
    const mh = sL.maler({ eltern: kh, kontur: 0, ohneTon: true });
    const sg = g * (o.schein ?? 1);
    mh.flach(ellipse(0, -L * 0.63, 200 * sg, 200 * sg, 0, 32), LATERNE, { alpha: 0.09 });
    mh.flach(ellipse(0, -L * 0.63, 112 * sg, 112 * sg, 0, 28), LATERNE, { alpha: 0.12 });
    c.lichtBm.maler(mh);
  }
  ort.jeBild((t) => {
    const a = winkel(t); k.rotation.z = a;
    if (kh) { kh.rotation.z = a; const f = 1 + 0.045 * Math.sin(t * 11 + ph) + 0.03 * Math.sin(t * 17.3 + ph); kh.scale.set(f, f, 1); }
  });
  return { winkel, mitte: [x, y - L * 0.63] };
}

/** Mast: Trapez von y0 bis y1, halbe Breite unten w0, oben w1, mit Eisenbändern. */
function mast(m, x, y0, y1, w0, w1, baender = []) {
  m.teil([[x - w0, y0], [x + w0, y0], [x + w1, y1], [x - w1, y1]], mische(HOLZ_H, HOLZ, 0.35), { kontur: 4.5, schatten: w0 * 0.3, gleich: true, schraffur: false });
  for (const y of baender) { const w = w0 + (w1 - w0) * ((y - y0) / (y1 - y0)); m.rechteck(x - w - 5, y, 2 * w + 10, 24, EISEN, { kontur: 3 }); }
}

/**
 * Rahsegel: Rahe bei RY, Unterkante bei SU, halbe Breite SB. Das Tuch bläht sich (Wiegen). o: schlaff, zeichen { y, groesse }, amp, bogen, naht
 * Die Rahe liegt über dem Tuch. Das Zeichen macht jede Welle des Tuchs mit.
 */
function segel(s, MX, RY, SU, SB, o = {}) {
  const schlaff = !!o.schlaff, amp = o.amp ?? (schlaff ? 7 : 26), bogen = o.bogen ?? (schlaff ? 26 : 70), N = 16;
  const msg = s.maler({ kontur: 4 });
  msg.wiege((x, y) => { const v = Math.max(0, (RY - y) / (RY - SU)), u = (x - MX) / SB; return [amp * v * (1 - u * u * 0.5), amp * 0.45 * v * v, u * 1.2, schlaff ? 0.8 : 1.3]; });
  const unten = (u) => (schlaff ? SU - bogen * Math.abs(Math.sin(u * Math.PI * 2.5)) - 14 * (1 - u * u) : SU - bogen * Math.cos((u * Math.PI) / 2));   // u = −1 … 1
  const seite = (i) => (schlaff ? -46 * (i / 6) : 24 * Math.sin((Math.PI * i) / 6));
  const sp = [];
  for (let i = 0; i <= N; i++) sp.push([MX - SB + (2 * SB * i) / N, RY]);
  for (let i = 1; i <= 6; i++) sp.push([MX + SB + seite(i), RY - ((RY - SU) * i) / 6]);
  for (let i = N * 2 - 1; i >= 1; i--) { const u = (i / (N * 2)) * 2 - 1, k = schlaff ? 1 - 46 / SB : 1; sp.push([MX + u * SB * k, unten(u)]); }
  for (let i = 6; i >= 1; i--) sp.push([MX - SB - seite(i), RY - ((RY - SU) * i) / 6]);
  msg.teil(sp, SEGEL, { schatten: 14, schraffur: 48, schattenFarbe: SEGEL_S });
  for (const u of o.naht ?? [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) {
    const pl = [], ye = unten(u) + 16;
    for (let i = 0; i <= 8; i++) pl.push([MX + u * SB + 8 * Math.sin(i * 0.8 + u * 5), RY - 12 - ((RY - 12 - ye) * i) / 8]);
    msg.linie(pl, schlaff ? 4 : 3, schlaff ? SEGEL_S : 0xd8ceb0);
  }
  if (o.zeichen) zeichenWhitebeardMaler(msg, MX, o.zeichen.y, o.zeichen.groesse, ZEICHEN.segel);
  msg.wiege(null);
  const mk = s.maler({ kontur: 4 });
  mk.rechteck(MX - SB - 56, RY - 14, 2 * SB + 112, 38, 0x7a5638, { kontur: 4, schatten: 5, gleich: true, schraffur: false });
  for (const u of [-0.84, -0.42, 0, 0.42, 0.84]) mk.rechteck(MX + u * SB - 8, RY - 32, 16, 62, 0x3a2e28, { kontur: 2.5 });
  return mk;
}

/** Whitebeards Flagge: dunkles Tuch mit dem Zeichen. (x, y) = obere Ecke am Mast. Sie weht nach links (richtung −1) oder rechts (1). */
function flaggeWb(s, x, y, b, h, o = {}) {
  const d = o.richtung ?? -1, amp = o.amp ?? h * 0.13, n = 16, m = s.maler({ kontur: 3 });
  m.wiege((xx) => { const k = klemme(Math.abs(xx - x) / b, 0, 1.1); return [k * amp * 0.25 * d, k * amp, -k * 5.2 + (o.phase ?? 0), o.freq ?? 3.2]; });
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([x + (d * b * i) / n, y - h]);
  for (let i = n; i >= 0; i--) pts.push([x + (d * b * i) / n, y]);
  m.teil(pts, TUCH, { kontur: 3 });
  zeichenWhitebeardMaler(m, x + d * b * 0.5, y - h * 0.5, h * 0.4, ZEICHEN.flagge);
  m.wiege(null);
  return m;
}

/** Reling von der Deckseite: gedrechselte Stäbe, Fußleiste, Handlauf (Oberkante RO), Pfosten. */
function reling(m, x0, x1, DY, RO, o = {}) {
  const H = RO - DY, stab = mische(HOLZ_S, HOLZ, 0.6);
  for (let x = x0 + 44; x <= x1 - 20; x += 78) {
    m.teil([[x - 10, DY], [x + 10, DY], [x + 8, DY + H * 0.25], [x + 14, DY + H * 0.5], [x + 8, DY + H * 0.72], [x + 10, DY + H - 24], [x - 10, DY + H - 24], [x - 8, DY + H * 0.72], [x - 14, DY + H * 0.5], [x - 8, DY + H * 0.25]], stab, { kontur: 3.5, glatt: 1, schatten: 3, schraffur: false });
  }
  m.linie([[x0, DY + 13], [x1, DY + 13]], 26, TINTE); m.linie([[x0, DY + 13], [x1, DY + 13]], 17, HOLZ_S);
  m.linie([[x0, RO - 18], [x1, RO - 18]], 36, TINTE); m.linie([[x0, RO - 18], [x1, RO - 18]], 27, HOLZ); m.linie([[x0, RO - 10], [x1, RO - 10]], 5, HOLZ_H);
  for (const x of o.pfosten ?? []) m.rechteck(x - 18, DY, 36, H + 10, dunkler(HOLZ, 0.12), { kontur: 3.5, schatten: 4, schraffur: false });
}

/** Sitzkiste mit sichtbarer Oberseite (wie sitzKiste in hilf_plus.js): Vorderkante oben bei y + h, die Figur steht 15 px tiefer davor. */
function sitzkiste(m, x, y, w, h, tiefe = 44, holz = 0xa87848) {
  const a = w / 2, y1 = y + h;
  m.teil([[x - a + 14, y1], [x + a - 14, y1], [x + a - 30, y1 + tiefe], [x - a + 30, y1 + tiefe]], heller(holz, 0.3), { kontur: 4 });       // Oberseite
  m.rechteck(x - a, y, w, h - 12, holz, { kontur: 4, schatten: w * 0.04, gleich: true });                                                    // Vorderseite
  for (const u of [-1, 1]) m.rechteck(x + u * (a - 26) - 9, y, 18, h - 12, dunkler(holz, 0.2), { kontur: 2 });
  m.linie([[x - a + 40, y + h * 0.45], [x + a - 40, y + h * 0.45]], 3, dunkler(holz, 0.35));
  m.rechteck(x - a - 8, y1 - 16, w + 16, 20, heller(holz, 0.3), { kontur: 3.5 });                                                             // Sitzkante
}

/** Taurolle (liegt). */
function taurolle(m, x, y, r, n = 4) { for (let i = 0; i < n; i++) m.teil(ellipse(x, y + i * r * 0.15, r - i * r * 0.05, r * 0.28, 0, 20), i % 2 ? 0xd8c090 : 0xc8ae7a, { kontur: 3 }); }

/** Gischt: Tropfen spritzen hinter einer Kante hoch. */
function gischt(ort, s, x, y, o = {}) {
  const rz = zufall(o.seed ?? 5), n = o.n ?? 7;
  for (let i = 0; i < n; i++) {
    const mg = s.maler({ kontur: 2.5 }), gr = o.r ?? 11;
    if (o.tropfen) mg.teil([[0, -gr], [gr * 0.8, -gr * 0.3], [gr * 0.45, gr * 0.6], [0, gr * 1.7], [-gr * 0.45, gr * 0.6], [-gr * 0.8, -gr * 0.3]], o.tropfen, { kontur: 0, glatt: 1 });   // Tropfen ohne Rand (vor hellem Rumpf)
    else mg.kreis(0, 0, gr, 0xf4fafa, { n: 10 });
    const ph = i / n, g = 0.6 + rz() * 0.8, dx = rz();
    ort.jeBild((t) => { const u = (t * (o.tempo ?? 0.55) + ph) % 1, k = g * Math.sin(Math.PI * u) + 0.001; mg.mesh.position.set(x + dx * (o.breite ?? 90) + u * 60, y + Math.sin(Math.PI * u) * ((o.hoehe ?? 130) + g * 60), 0); mg.mesh.scale.set(k, k, 1); });
  }
}

/** Nebelbänder (Ebene 85): lange, flache, helle Schwaden, ziehen langsam. k = Stärke 0…1. */
function nebel(ort, c, k, o = {}) {
  if (!(k > 0)) return;
  const s = ort.schicht(85, 1.05), bm = blendMat(ort, () => klemme(k)), rz = zufall(77), farbe = mische(c.Z.himmel[0], 0xffffff, c.zeit === 'nacht' ? 0.62 : 0.8);
  const lauf = ort.breite + 2400;
  for (let i = 0; i < (o.n ?? 10); i++) {
    const m = s.maler({ kontur: 0, ohneTon: true }), b = 1300 + rz() * 1100, h = 44 + rz() * 60, oben = [], unten = [];
    for (let j = 0; j <= 32; j++) { const u = j / 32, e = Math.sin(Math.PI * u) ** 0.8; oben.push([(u - 0.5) * b, h * 0.5 * e * (0.75 + 0.25 * Math.sin(u * 15 + i))]); unten.push([(u - 0.5) * b, -h * 0.5 * e * (0.75 + 0.25 * Math.cos(u * 11 + i))]); }
    const ru = unten.slice().reverse();
    for (const [f, al] of [[1, 0.15], [0.74, 0.13], [0.46, 0.12]]) m.flach([...oben.map(([x, y]) => [x * (0.6 + 0.4 * f), y * f]), ...ru.map(([x, y]) => [x * (0.6 + 0.4 * f), y * f])], farbe, { alpha: al });
    bm.maler(m);
    const x0 = rz() * lauf, y = (o.y0 ?? 420) + rz() * ((o.y1 ?? 1050) - (o.y0 ?? 420)), v = 16 + rz() * 22, ph = rz() * 6.28;
    ort.jeBild((t) => { m.mesh.position.set(ort.x0 - 1200 + mod(x0 - v * t, lauf), y + Math.sin(t * 0.5 + ph) * 14, 0); m.mesh.scale.y = 1 + 0.12 * Math.sin(t * 0.7 + ph); });
  }
}

/** Strichliste in Kreide: Bündel zu fünf (vier senkrecht, einer quer), fünf Bündel je Zeile. wert = Zahl oder [t0, t1, n0, n1]. (cx, cy) = Mitte des Felds. */
function striche(ort, s, cx, cy, wert) {
  const fest = !Array.isArray(wert), nMax = Math.min(125, Math.max(0, Math.round(fest ? wert : Math.max(wert[2], wert[3]))));
  if (!nMax) return;
  const rz = zufall(20), H = 54, BW = 82, AB = 20, ZH = 78, JZ = 5, x0 = cx - (JZ * BW + (JZ - 1) * AB) / 2, yO = cy + (4 * ZH + H) / 2, bund = [];
  for (let g = 0; g < Math.ceil(nMax / 5); g++) {
    const m = s.maler({ kontur: 0 }), bx = x0 + (g % JZ) * (BW + AB), by = yO - Math.floor(g / JZ) * ZH - H, k = Math.min(5, nMax - g * 5);
    for (let i = 0; i < Math.min(4, k); i++) { const sx = bx + 9 + i * 19 + (rz() - 0.5) * 6, ne = (rz() - 0.5) * 10, h = H * (0.86 + 0.14 * rz()), ab = (H - h) * rz(); m.linie([[sx - ne / 2, by + ab], [sx + ne / 2, by + ab + h]], 7, KREIDE); }
    if (k === 5) m.linie([[bx - 5, by + 8 + rz() * 9], [bx + BW - 8, by + H - 13 + rz() * 8]], 7, KREIDE);
    bund.push(m.mesh);
  }
  if (!fest) ort.jeBild((t) => { const n = wert[2] + (wert[3] - wert[2]) * klemme((t - wert[0]) / Math.max(0.01, wert[1] - wert[0])); bund.forEach((me, g) => { me.visible = n >= g * 5 + 2.5; }); });
}

/** Lichtschein-Material für Laternen und Feuer (nur wenn es Abend ist oder Nacht werden kann). */
const lichtMat = (ort, c) => { c.lichtBm = c.Z.lampen > 0 || c.nachtMoeglich ? blendMat(ort, c.lichtK) : null; return c.lichtBm; };

// =====================================================================================================================
export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'deck';
  if (teil === 'segel') return baueSegel(b, opt);
  if (teil === 'wand') return baueWand(b, opt);
  if (teil === 'bordwand') return baueBordwand(b, opt);
  return baueDeck(b, opt);
}

// ===================================================================================================================== DECK
function baueDeck(b, opt) {
  const c = zeitInfo(opt), Z = c.Z, feuer = !!opt.feuer, tisch = opt.tisch ?? !feuer, halbmast = !!opt.halbmast, leute = opt.leute !== false;
  const ort = new Ort(b, { breite: 4800, hoehe: 3200, y0: -400, boden: 400, ton: Z.ton });
  lichtMat(ort, c);
  const X0 = ort.x0 - 200, X1 = ort.x1 + 200, BO = 400, DY = 470, RO = 660, HY = 960, MX = 1080, FX = 2640, SX = 2230;
  const sL = ort.schicht(88, 1);                                                                    // Lichtschein (über den Figuren)
  kulisse(ort, c, { hy: HY });

  // ---------------------------------------------------------------- 20: Walkopf, Vormast, Wanten
  const s20 = ort.schicht(20, 1), m20 = s20.maler({ kontur: 5 });
  m20.teil([[2700, DY - 20], [2712, 760], [2770, 1050], [2890, 1300], [3060, 1430], [3500, 1470], [3500, DY - 20]], WEISS, { kontur: 5, glatt: 2, schatten: 24, schraffur: 80, schattenFarbe: WEISS_S });
  for (const [a, e] of [[[2770, 640], [3400, 800]], [[2850, 980], [3400, 1100]]]) m20.linie([a, [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2 + 26], e], 4, WEISS_S);     // Nähte der Bugplatten
  m20.teil(ellipse(3080, 1440, 60, 16, 0, 20), WEISS_S, { kontur: 3 });                                                                                                 // Blasloch
  mast(m20, FX, DY - 20, 2900, 42, 26, [DY + 60, 1100, 1700]);
  const mw = s20.maler({ kontur: 0 });                                                              // Wanten des Hauptmasts (schwingen leicht)
  mw.wiege((x, y) => { const k = Math.sin(Math.PI * klemme((y - RO) / (2150 - RO))); return [5 * k, 0, y * 0.004, 1.4]; });
  const WA = [420, 500, 1660, 1740];
  for (const xe of WA) { const pl = []; for (let i = 0; i <= 10; i++) pl.push([xe + (MX - xe) * (i / 10), RO + (2150 - RO) * (i / 10)]); mw.linie(pl, 5, 0x3a2e28); }
  for (let k = 1; k < 10; k++) { const u = k / 11, y = RO + (2150 - RO) * u; for (const [a, e] of [[WA[0], WA[1]], [WA[2], WA[3]]]) mw.linie([[a + (MX - a) * u, y], [e + (MX - e) * u, y]], 3, 0x4a3a30); }
  for (const [a, e] of [[[380, 2200], [150, RO]], [[1780, 2200], [1960, RO]]]) { const pl = []; for (let i = 0; i <= 10; i++) pl.push([a[0] + (e[0] - a[0]) * (i / 10), a[1] + (e[1] - a[1]) * (i / 10)]); mw.linie(pl, 4, 0x4a3a30); }   // Brassen
  mw.wiege(null);
  segel(s20, FX, 2300, 1560, 520, { naht: [-0.7, -0.35, 0, 0.35, 0.7], schlaff: halbmast });     // Vorsegel (ohne Zeichen)

  // ---------------------------------------------------------------- 22: Reling hinten, Kranbalken, Laternenpfosten, Gischt
  const s22 = ort.schicht(22, 1);
  gischt(ort, s22, 2470, RO - 40, { seed: 5 });
  const m22 = s22.maler({ kontur: 4 });
  reling(m22, -200, 2720, DY, RO, { pfosten: [330, 1010, 1500, 2700] });
  m22.rechteck(752, RO - 6, 36, 560, dunkler(HOLZ, 0.1), { kontur: 4, schatten: 5, schraffur: false });                          // Kranbalken: Pfosten
  m22.teil([[790, 1150], [790, 1214], [612, 1188], [600, 1150], [612, 1128]], HOLZ, { kontur: 4, schatten: 5, schraffur: false });   // Ausleger, Spitze bei [620, 1150]
  m22.linie([[784, 960], [690, 1150]], 16, TINTE); m22.linie([[784, 960], [690, 1150]], 9, HOLZ_S);                              // Strebe
  m22.kreis(620, 1150, 20, EISEN, { kontur: 3.5, n: 14 });
  const kt = s22.knoten(); kt.position.set(620, 1150, 0);                                                                        // Tau mit Haken am Kranbalken
  const mt = s22.maler({ eltern: kt, kontur: 3 });
  mt.linie([[0, 0], [0, -170]], 11, TINTE); mt.linie([[0, 0], [0, -170]], 6, TAU);
  mt.linie([[0, -170], [0, -196], [16, -212], [26, -198]], 8, EISEN);
  ort.jeBild((t) => { kt.rotation.z = Math.sin(t * 1.1) * 0.05 + Math.sin(t * 2.6) * 0.015; });

  // ---------------------------------------------------------------- 24: Hauptmast, Segel, Flagge, Laterne am Mast
  const s24 = ort.schicht(24, 1), m24 = s24.maler({ kontur: 4 });
  mast(m24, MX, DY - 30, 2720, 52, 30, [DY + 50, 900, 1700]);
  m24.rechteck(MX - 84, DY - 46, 168, 40, HOLZ_S, { kontur: 4 });                                                                // Mastfuß
  m24.teil([[MX + 46, 1322], [MX + 46, 1362], [MX + 112, 1352], [MX + 116, 1330]], HOLZ, { kontur: 4 });                         // Arm für die Laterne
  if (!halbmast) segel(s24, MX, 2200, 1400, 700, { zeichen: { y: 1800, groesse: 290 } });
  else segel(s24, MX, 2200, 1890, 700, { schlaff: true });
  const mk = s24.maler({ kontur: 4 });
  mk.teil([[MX - 100, 2330], [MX + 100, 2330], [MX + 80, 2250], [MX - 80, 2250]], HOLZ_H, { schatten: 6 });                      // Krähennest
  for (const x of [-50, 0, 50]) mk.linie([[MX + x, 2254], [MX + x * 1.2, 2328]], 2.5, HOLZ_S);
  mk.rechteck(MX - 106, 2324, 212, 18, HOLZ_S, {});
  const FY = halbmast ? 1805 : 2690;
  flaggeWb(s24, MX - (halbmast ? 44 : 30), FY, 300, 210, halbmast ? { amp: 18, freq: 2.2 } : {});
  if (leute) mann(ort, s24, MX + 10, 2338, 100, { tun: halbmast ? 'stehen' : 'spaehen', hemd: 0xe8d8b0, haar: 0x2a2420 });      // Ausguck
  const lat = laterne(ort, s24, sL, MX + 100, 1340, c, { phase: 0 });

  // ---------------------------------------------------------------- 26: Aufbau (links) mit Tür, Fenstern, Strichliste
  const s26 = ort.schicht(26, 1), m26 = s26.maler({ kontur: 4 }), KR = -180, KH = 1560, TX = -980, rz = zufall(19);
  m26.rechteck(X0, DY, KR - X0, KH - DY, HOLZ, { kontur: 4, schatten: 14, schraffur: 54, gleich: true });
  for (let x = X0 + 62; x < KR - 10; x += 62) m26.linie([[x, DY], [x, KH]], 2.4, dunkler(HOLZ, 0.3));
  for (let i = 0; i < 46; i++) { const x = X0 + rz() * (KR - X0 - 80), y = DY + 40 + rz() * (KH - DY - 80); m26.linie([[x, y], [x + 3, y + 30 + rz() * 60]], 2, mische(HOLZ, HOLZ_S, 0.5)); }
  m26.rechteck(TX - 226, DY, 452, 878, HOLZ_S, { kontur: 4 });                                                                    // Türrahmen
  m26.rechteck(TX - 200, DY, 400, 850, 0x1b1722, { kontur: 3 });                                                                  // dunkler Eingang
  m26.flach([[TX - 200, DY], [TX + 200, DY], [TX + 120, DY + 120], [TX - 120, DY + 120]], 0x2d2630);                              // Boden im Gang
  m26.flach(R(TX - 120, DY + 120, TX + 120, DY + 700), 0x231d28);
  for (const y of [DY + 160, DY + 700]) for (const u of [-1, 1]) m26.rechteck(TX + u * 213 - 12, y, 24, 70, EISEN, { kontur: 2.5 });   // Beschläge
  m26.rechteck(TX - 240, DY - 4, 480, 24, HOLZ_H, { kontur: 3.5 });                                                               // Schwelle
  for (const wx of [-1440, -1700]) { m26.kreis(wx, 1040, 78, EISEN, { kontur: 4, n: 28 }); m26.kreis(wx, 1040, 58, mische(0x9ccbe0, Z.himmel[0], 0.4), { kontur: 3, n: 24 }); m26.linie([[wx - 30, 1056], [wx + 6, 1080]], 5, 0xffffff); }
  m26.rechteck(X0, KH, KR - X0 + 30, 40, HOLZ_S, { kontur: 4, schatten: 4, gleich: true });                                       // Dachkante
  for (let x = X0 + 30; x <= KR; x += 66) m26.rechteck(x - 7, KH + 40, 14, 96, mische(HOLZ_S, HOLZ_H, 0.3), { kontur: 3 });
  m26.rechteck(X0, KH + 132, KR - X0 + 16, 22, HOLZ_S, { kontur: 3.5 });
  m26.teil([[TX + 228, 1440], [TX + 228, 1476], [TX + 262, 1466], [TX + 266, 1444]], HOLZ_S, { kontur: 3.5 });                    // Haken der Laterne an der Tür
  striche(ort, s26, -470, 1060, opt.striche ?? 0);
  laterne(ort, s26, sL, TX + 252, 1452, c, { phase: 4.1, groesse: 0.9 });
  // (Auf dem Dach steht niemand: neben der 850 px hohen Tür sah ein 200 px großer Mann aus wie ein Zwerg.)

  // ---------------------------------------------------------------- 30: Planken, Luke
  const s30 = ort.schicht(30, 1), m30 = s30.maler({ kontur: 4 });
  planken(m30, X0, ort.y0 - 300, X1, DY, PLANKE, { bh: 46, kontur: 0, seed: 7, linie: 3, kontrast: 0.42 });
  m30.linie([[X0, DY], [X1, DY]], 5, TINTE);
  m30.flach(R(X0, DY - 36, X1, DY - 4), dunkler(PLANKE, 0.22), { art: 2 });
  m30.flach(R(X0, DY - 60, KR + 40, DY - 4), dunkler(PLANKE, 0.3), { art: 2 });                                                   // Schatten des Aufbaus
  m30.teil([[1262, 70], [1576, 70], [1548, 226], [1290, 226]], HOLZ_S, { kontur: 4 });                                            // Luke (Gitter, bündig)
  for (let i = 1; i < 6; i++) { const u = i / 6; m30.linie([[1262 + 314 * u, 72], [1290 + 258 * u, 224]], 5, 0x2a1c14); }
  for (let i = 1; i < 4; i++) { const u = i / 4, y = 70 + 156 * u; m30.linie([[1262 + 28 * u, y], [1576 - 28 * u, y]], 5, 0x2a1c14); }

  // ---------------------------------------------------------------- 32: Kiste, Sitzkisten, Feuer, Tisch, Fässer, Taurollen
  const s32 = ort.schicht(32, 1), m32 = s32.maler({ kontur: 4 }), KB = 200, KHO = 190;      // Sitzkisten: Breite, Höhe (Oberkante y 590)
  taurolle(m32, -150, 388, 44);
  kiste(m32, 860, BO, 240, 220, { holz: KISTE });
  s32.gruppe.add(zeichen(b, { art: 'gemalt', x: 860, y: 505, breite: opt.zeichen === 'gross' ? 190 : 120, ordnung: 5000, farbe: SCHABLONE, grund: KISTE, dreh: -0.02 }));
  sitzkiste(m32, 1200, BO, KB, KHO);
  if (feuer) sitzkiste(m32, 1560, BO, KB, KHO);
  if (tisch) fass(m32, 1640, BO, 176, 240, { holz: 0x8a5a3a });
  fass(m32, 2668, BO - 6, 164, 232, { holz: 0x9a6a44 }); fass(m32, 2800, BO - 14, 150, 212, { holz: 0x7a5236 });
  taurolle(m32, 2734, 372, 50);
  if (feuer) feuerschale(ort, s32, sL, 1380, BO, c);

  // ---------------------------------------------------------------- 36: kleine Crew, nur an hohen und fernen Plätzen (jeder mit Rolle)
  // Auf den Planken steht keine kleine Crew: neben einer großen Figur sähe sie aus wie ein Kind. Crew auf dem Deck sind Figuren der Szene.
  if (leute) {
    const s36 = ort.schicht(36, 1);
    mann(ort, s36, MX - 470, 2224, 104, { tun: halbmast ? 'stehen' : 'hammer', hemd: 0xc8584a, haar: 0x2a2420, phase: 0.7 });      // arbeitet auf der Rahe
    mann(ort, s36, FX + 250, 2324, 96, { tun: halbmast ? 'stehen' : 'winken', hemd: 0x6a8a5a, haar: 0x6a4a2a, phase: 2.2, spiegel: true });   // auf der Rahe des Vormasts
  }

  // ---------------------------------------------------------------- 44: Whitebeards Sitz
  const sitzH = opt.sitzH ?? 250, k = sitzH / 560, s44 = ort.schicht(44, 1);
  let sitz = null;
  if (opt.sitz !== false) {
    const mp = s44.maler({ kontur: 4 }), PY = BO + 1996 * k + 200;                                  // zwei Laternenpfosten hinter den Armlehnen, Laternen über Kopfhöhe
    for (const d of [-1, 1]) {
      const px = SX + d * (500 * k + 22);
      mp.rechteck(px - 16, BO + 900 * k, 32, PY - BO - 900 * k + 24, dunkler(HOLZ, 0.1), { kontur: 4, schatten: 5, schraffur: false });
      mp.teil([[px, PY - 4], [px, PY + 32], [px - d * 70, PY + 18], [px - d * 74, PY - 6]], HOLZ, { kontur: 4 });
      laterne(ort, s44, sL, px - d * 58, PY, c, { phase: 1.3 + d * 0.8, schein: 0.66 });
    }
    sitz = wbSitz(s44, SX, BO, sitzH);
  }

  // ---------------------------------------------------------------- 84: Vordergrund (nur y < 240)
  const s84 = ort.schicht(84, 1.1), m84 = s84.maler({ kontur: 5 });
  seil(m84, [-900, 30], [-150, 60], { durchhang: 34, w: 10 });
  fass(m84, -1500, -110, 210, 280, { kontur: 5, holz: 0x7a5236 });
  fass(m84, 2900, -130, 220, 290, { kontur: 5, holz: 0x7a5236 });
  taurolle(m84, 2600, -40, 84);

  nebel(ort, c, opt.nebel ?? 0);
  // ---------------------------------------------------------------- 86/87: Nacht (Lichtinseln bei Laternen und Feuer)
  const lichter = [{ x: MX + 100, y: 760, rx: 520, ry: 640 }, { x: SX, y: 820, rx: 730 * k + 300, ry: 720 }, { x: TX + 200, y: 800, rx: 440, ry: 620 }];
  if (feuer) lichter.push({ x: 1380, y: 600, rx: 620, ry: 500 });
  nachtLicht(ort, c, lichter);

  return ort.fertig({
    mitte: [540, BO], tuer: [TX, BO], strichliste: [-470, 1060], liege: [300, 290], liege_fuss: [-90, 290], reling_steh: [300, 430], wb_steh: [240, 410], netz_zug: [360, 430], kran: [620, 1150],
    kiste: [860, BO], kiste_oben: [860, 620], zeichen: [860, 505], marco_steh: [970, BO], mast: [MX, DY], laterne: lat.mitte,
    am_feuer_l: [1200, 385], am_feuer_l_oben: [1200, BO + KHO], feuer: [1380, BO], am_feuer_r: [1560, 385], am_feuer_r_oben: [1560, BO + KHO],
    ueber_bord: [1560, RO], tisch: [1640, BO], tisch_oben: [1640, 640], crew_l: [1250, 450], crew_r: [1720, 450], fass_weg_a: [-300, 460], fass_weg_b: [1300, 460],
    vor_sitz: [Math.round(SX - 730 * k - 114), BO], sitz: [SX, BO], sitz_oben: [SX, BO + sitzH], lehne_oben: [SX, BO + 1996 * k], armlehne_l: [SX - 564 * k, BO + 1010 * k], armlehne_r: [SX + 564 * k, BO + 1010 * k],
    bug: [2700, 520], reling: [540, RO], horizont: [540, HY], flagge: [MX - 150, halbmast ? 1700 : 2585],
  }, { teil: 'deck', zeit: c.zeit, ton: Z.ton, nachtK: c.nk, laterneWinkel: lat.winkel, sitz, sitzkisten: { breite: KB, hoehe: KHO, tiefe: 44 } });
}

/** Feuerschale auf drei Beinen: Glut, fünf Flammen (flackern), Funken steigen. (x, y) = Mitte am Boden. */
function feuerschale(ort, s, sL, x, y, c) {
  const m = s.maler({ kontur: 4 });
  m.flach(ellipse(x, y + 4, 300, 50, 0, 30), LATERNE, { alpha: 0.2 });                                                            // Schein auf den Planken
  for (const u of [-1, 0, 1]) { m.linie([[x + u * 66, y], [x + u * 36, y + 96]], 20, TINTE); m.linie([[x + u * 66, y], [x + u * 36, y + 96]], 11, EISEN); }
  m.teil([[x - 100, y + 150], [x + 100, y + 150], [x + 76, y + 96], [x, y + 76], [x - 76, y + 96]], EISEN, { kontur: 4, glatt: 1, schatten: 8, schraffur: false });
  m.teil(ellipse(x, y + 150, 102, 19, 0, 24), 0x2a2420, { kontur: 4 });
  m.teil(ellipse(x, y + 150, 80, 12, 0, 20), FEUER, { kontur: 0 });                                                              // Glut
  for (const [dx, w] of [[-40, 0.5], [32, -0.4], [-4, 0.1]]) { const a = [x + dx - 40 * Math.cos(w), y + 158 - 40 * Math.sin(w)], e = [x + dx + 40 * Math.cos(w), y + 158 + 40 * Math.sin(w)]; m.linie([a, e], 24, TINTE); m.linie([a, e], 15, 0x6a4326); }
  const fl = [];
  for (const [dx, h, br, i] of [[-54, 140, 34, 0], [52, 130, 32, 1], [-26, 200, 44, 2], [28, 185, 40, 3], [0, 235, 50, 4]]) {
    const k = s.knoten(); k.position.set(x + dx, y + 160, 0);
    const mf = s.maler({ eltern: k, kontur: 3, ohneTon: true });
    mf.teil([[-br, 0], [br, 0], [br * 0.9, h * 0.34], [br * 0.36, h * 0.62], [br * 0.1, h], [-br * 0.3, h * 0.7], [-br * 0.86, h * 0.36]], FEUER, { glatt: 2 });
    mf.flach([[-br * 0.5, 0], [br * 0.5, 0], [br * 0.42, h * 0.26], [br * 0.06, h * 0.6], [-br * 0.4, h * 0.28]], FEUER_H);
    fl.push({ k, i });
  }
  const fu = [], rz = zufall(31);
  for (let i = 0; i < 9; i++) { const mf = s.maler({ kontur: 0, ohneTon: true }); mf.flach(ellipse(0, 0, 7, 7, 0, 8), FEUER_H); mf.flach(ellipse(0, 0, 3.5, 3.5, 0, 6), 0xffe9a0); fu.push({ mesh: mf.mesh, ph: i / 9, dx: (rz() - 0.5) * 110, sw: rz() * 6.28, d: 2.2 + rz() * 1.4 }); }
  let kh = null;
  if (sL) {
    kh = sL.knoten(); kh.position.set(x, y + 280, 0);
    const mh = sL.maler({ eltern: kh, kontur: 0, ohneTon: true }), bm = blendMat(ort, (t) => 0.4 + 0.6 * c.lichtK(t));
    mh.flach(ellipse(0, -10, 96, 150, 0, 28), LATERNE, { alpha: 0.1 });   // nur um die Flamme: große Lichtkreise schnitten quer über die Sitzenden (Lichtkante auf der Figur); das helle Feld macht die Lichtinsel der Nacht
    bm.maler(mh);
  }
  ort.jeBild((t) => {
    for (const { k, i } of fl) { k.scale.set(1 + 0.16 * Math.sin(t * 13 + i * 2.1), 1 + 0.2 * Math.sin(t * 9.3 + i * 1.7) + 0.1 * Math.sin(t * 23 + i), 1); k.rotation.z = 0.14 * Math.sin(t * 6.1 + i * 3.3); }
    for (const q of fu) { const u = mod(t / q.d + q.ph, 1), g = Math.sin(Math.PI * Math.min(1, u * 1.3)) ** 0.6 * (1.1 - 0.5 * u) + 0.001; q.mesh.position.set(x + q.dx * (0.4 + u * 0.8) + Math.sin(u * 8 + q.sw) * 16, y + 260 + u * 520, 0); q.mesh.scale.set(g, g, 1); }
    if (kh) { const f = 1 + 0.05 * Math.sin(t * 9.7) + 0.035 * Math.sin(t * 15.1); kh.scale.set(f, f, 1); }
  });
}

/**
 * Whitebeards Sitz: breiter Holzsessel mit hoher Lehne, Fell über der Lehne, breite Armlehnen. (x, y) = Mitte am Boden, h = Höhe der Sitzfläche.
 * Die Maße folgen der Figur (figur_whitebeard_plus.js, Posen thronen / trinken / abwehr / lachen): Sitzfläche 560, Armlehnen 398 … 730 breit und 1010 hoch,
 * mal k = h / 560. Alles liegt hinter der Figur. Rückgabe: Maße in Pixeln.
 */
function wbSitz(s, x, y, h) {
  const k = h / 560, P = ([u, v]) => [x + u * k, y + v * k], Q = (pts) => pts.map(P), kw = Math.max(3, 9 * k), m = s.maler({ kontur: kw });
  // Lehne (Oberkante bei 1950, knapp über Whitebeards Scheitel)
  m.teil(Q([[-486, 520], [486, 520], [500, 1560], [470, 1800], [300, 1920], [0, 1950], [-300, 1920], [-470, 1800], [-500, 1560]]), SITZ, { glatt: 1, schatten: 30 * k, schraffur: 90 * k });
  for (const u of [-310, -105, 105, 310]) m.linie(Q([[u, 600], [u * 1.01, 1200], [u * 0.98, 1800]]), 3.2, dunkler(SITZ, 0.4));
  m.linie(Q([[-440, 1540], [0, 1600], [440, 1540]]), Math.max(4, 14 * k), GOLD);
  for (const u of [-1, 1]) m.kreis(x + u * 400 * k, y + 1560 * k, 30 * k, GOLD, { kontur: kw * 0.7, n: 14 });
  // Fell über der Oberkante der Lehne (Rand unten in weichen Bögen)
  const fell = [[-540, 1690], [-500, 1850], [-310, 1968], [0, 1996], [310, 1968], [500, 1850], [540, 1690]];
  for (let i = 1; i < 16; i++) fell.push([540 - 1080 * (i / 16), i % 2 ? 1640 : 1700]);
  m.teil(Q(fell), FELL, { glatt: 1, schatten: 22 * k, schraffur: false, schattenFarbe: FELL_S });
  for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14, xx = -470 + 940 * u, yy = 1800 + 110 * Math.sin(Math.PI * u) - (i % 3) * 26; m.linie(Q([[xx, yy], [xx + 8, yy - 44]]), 3, FELL_S); }
  // Sitzfläche (von vorn als helle Fläche zu sehen) und Vorderseite
  m.teil(Q([[-470, 548], [470, 548], [440, 640], [-440, 640]]), heller(SITZ, 0.34), {});
  m.teil(Q([[-470, 0], [470, 0], [470, 540], [-470, 540]]), SITZ, { schatten: 22 * k, schraffur: false, gleich: true });
  for (const u of [-236, 0, 236]) m.linie(Q([[u, 14], [u, 500]]), 3.2, dunkler(SITZ, 0.4));
  m.teil(Q([[-486, 520], [486, 520], [486, 566], [-486, 566]]), heller(SITZ, 0.34), {});                                         // Sitzkante
  // Armlehnen (Oberseite hell, Stirnseite mit Knauf)
  for (const d of [-1, 1]) {
    m.teil(Q([[d * 398, 0], [d * 730, 0], [d * 730, 1000], [d * 398, 1000]]), SITZ, { schatten: 22 * k, schraffur: false, gleich: true });
    m.linie(Q([[d * 564, 24], [d * 566, 920]]), 3.2, dunkler(SITZ, 0.4));
    m.teil(Q([[d * 380, 950], [d * 748, 950], [d * 748, 1022], [d * 380, 1022]]), heller(SITZ, 0.34), { glatt: 1 });
    m.kreis(x + d * 564 * k, y + 760 * k, 62 * k, dunkler(SITZ, 0.18), { n: 18 }); m.kreis(x + d * 564 * k, y + 760 * k, 26 * k, GOLD, { kontur: kw * 0.6, n: 12 });
  }
  return { x, h, halb: 470 * k, lehne: 1996 * k, armlehne: 1010 * k, armInnen: 398 * k, armAussen: 730 * k };
}

// ===================================================================================================================== SEGEL
function baueSegel(b, opt) {
  const c = zeitInfo(opt), Z = c.Z;
  const ort = new Ort(b, { breite: 2000, hoehe: 3200, y0: -400, boden: 400, ton: Z.ton });
  lichtMat(ort, c);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 400, DY = 470, RO = 660, HY = 960, MX = 540, RY = 2520, SU = 940, SB = 760, ZY = 1720;
  kulisse(ort, c, { hy: HY, moewenY: [700, 2700] });
  // 20: Mast, Wanten, Flagge (hinter dem Segel)
  const s20 = ort.schicht(20, 1), m20 = s20.maler({ kontur: 4 });
  const mw = s20.maler({ kontur: 0 });
  mw.wiege((x, y) => { const k = Math.sin(Math.PI * klemme((y - RO) / (RY - RO))); return [6 * k, 0, y * 0.004, 1.4]; });
  const WA = [-380, -290, 1370, 1460];
  for (const xe of WA) { const pl = []; for (let i = 0; i <= 10; i++) pl.push([xe + (MX - xe) * (i / 10), RO + (RY + 200 - RO) * (i / 10)]); mw.linie(pl, 6, 0x3a2e28); }
  for (let k = 1; k < 12; k++) { const u = k / 13, y = RO + (RY + 200 - RO) * u; for (const [a, e] of [[WA[0], WA[1]], [WA[2], WA[3]]]) mw.linie([[a + (MX - a) * u, y], [e + (MX - e) * u, y]], 3.5, 0x4a3a30); }
  mw.wiege(null);
  mast(m20, MX, DY - 30, 2900, 60, 34, [DY + 50]);
  m20.rechteck(MX - 92, DY - 46, 184, 40, HOLZ_S, { kontur: 4 });
  flaggeWb(s20, MX - 34, 2885, 330, 220);
  // 22: Reling
  const s22 = ort.schicht(22, 1), m22 = s22.maler({ kontur: 4 });
  reling(m22, X0, X1, DY, RO, { pfosten: [-250, 1330] });
  // 24: Segel mit Zeichen (bläht sich), Rahe
  const s24 = ort.schicht(24, 1);
  segel(s24, MX, RY, SU, SB, { zeichen: { y: ZY, groesse: 450 }, amp: 30, bogen: 90 });
  // 30: Deckstreifen
  const s30 = ort.schicht(30, 1), m30 = s30.maler({ kontur: 4 });
  planken(m30, X0, ort.y0 - 300, X1, DY, PLANKE, { bh: 46, kontur: 0, seed: 9, linie: 3, kontrast: 0.42 });
  m30.linie([[X0, DY], [X1, DY]], 5, TINTE);
  m30.flach(R(X0, DY - 36, X1, DY - 4), dunkler(PLANKE, 0.22), { art: 2 });
  const s32 = ort.schicht(32, 1), m32 = s32.maler({ kontur: 4 });
  fass(m32, -180, BO - 4, 164, 232, { holz: 0x9a6a44 }); taurolle(m32, 1250, 386, 52); kiste(m32, 1420, BO, 180, 170, { holz: KISTE });
  // 84: Taue vorn (schwingen)
  const s84 = ort.schicht(84, 1.1), m84 = s84.maler({ kontur: 5 });
  m84.wiege((x, y) => [10 * klemme((y + 300) / 2400), 0, y * 0.003 + x * 0.002, 1.1]);
  for (const [a, e] of [[[-520, -300], [-330, 3000]], [[1640, -300], [1450, 3000]]]) { m84.linie([a, [(a[0] + e[0]) / 2 + 20, (a[1] + e[1]) / 2], e], 20, TINTE); m84.linie([a, [(a[0] + e[0]) / 2 + 20, (a[1] + e[1]) / 2], e], 12, TAU); }
  m84.wiege(null);
  nachtLicht(ort, c, []);                                                                           // gleichmäßiger Schleier, keine Lichtinsel auf dem Tuch
  return ort.fertig({ vor_segel: [540, BO], zeichen_segel: [540, ZY], mast: [MX, DY], reling: [540, RO], horizont: [540, HY], mitte: [540, BO], flagge: [MX - 200, 2775] },
    { teil: 'segel', zeit: c.zeit, ton: Z.ton, nachtK: c.nk, zeichenBreite: 900 });
}

// ===================================================================================================================== WAND
function baueWand(b, opt) {
  const c = zeitInfo(opt, 'nacht'), Z = c.Z;
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, y0: 0, boden: 400, ton: Z.ton });
  lichtMat(ort, c);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 400, DY = 470, RO = 660, HY = 960, WR = 1150, rz = zufall(23);
  const LM = [550, 1000], LR = [560, 600];                                                          // Lichtkreis an der Wand: Mitte, Halbmesser
  kulisse(ort, c, { hy: HY, licht: [1060, 1500, 60, Z.licht[3]], schiffe: [[1150, 0.7, 1]] });
  // 22: Ecke der Reling, ein Tau schwingt
  const s22 = ort.schicht(22, 1), m22 = s22.maler({ kontur: 4 });
  const mt = s22.maler({ kontur: 0 });
  mt.wiege((x, y) => [14 * Math.sin(Math.PI * klemme((y - RO) / 2200)), 0, y * 0.003, 1.2]);
  for (const [a, e] of [[[1330, RO], [1560, 2900]], [[1480, RO], [1640, 2900]]]) { const pl = []; for (let i = 0; i <= 10; i++) pl.push([a[0] + (e[0] - a[0]) * (i / 10), a[1] + (e[1] - a[1]) * (i / 10)]); mt.linie(pl, 9, TINTE); mt.linie(pl, 5, TAU); }
  mt.wiege(null);
  reling(m22, WR - 30, X1, DY, RO, { pfosten: [1300] });
  // 26: Bretterwand mit Lichtkreis
  const s26 = ort.schicht(26, 1), m26 = s26.maler({ kontur: 4 });
  m26.rechteck(X0, DY, WR - X0, 2500, HOLZ, { kontur: 4, schatten: 16, schraffur: 56, gleich: true });
  for (let x = X0 + 30; x < WR - 20; x += 124) m26.linie([[x, DY], [x + 3, DY + 2500]], 3.4, dunkler(HOLZ, 0.36));
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (WR - X0 - 60), y = DY + 40 + rz() * 2300; m26.linie([[x, y], [x + 3, y + 40 + rz() * 90]], 2.2, mische(HOLZ, HOLZ_S, 0.55)); }
  for (let x = X0 + 92; x < WR - 20; x += 124) for (const y of [DY + 60, 1760]) m26.kreis(x, y, 6, 0x2a2420, { kontur: 0, n: 8 });      // Nägel
  m26.rechteck(X0, 1740, WR - X0 + 26, 70, HOLZ_S, { kontur: 4, schatten: 5, gleich: true, schraffur: false });                          // Querbalken
  m26.teil([[840, 1740], [876, 1740], [918, 1690], [918, 1664], [884, 1668]], EISEN, { kontur: 3.5 });                                   // Haken
  const kl = s26.knoten(); kl.position.set(LM[0], LM[1], 0);
  if (c.lichtBm) {
    const ml = s26.maler({ eltern: kl, kontur: 0, ohneTon: true });
    ml.flach(ellipse(0, 0, LR[0], LR[1], 0, 52), LATERNE, { alpha: 0.15 });
    ml.flach(ellipse(0, 0, LR[0] * 0.66, LR[1] * 0.66, 0, 44), 0xffd890, { alpha: 0.13 });
    c.lichtBm.maler(ml);
  }
  // 30: Planken
  const s30 = ort.schicht(30, 1), m30 = s30.maler({ kontur: 4 });
  planken(m30, X0, -700, X1, DY, PLANKE, { bh: 46, kontur: 0, seed: 11, linie: 3, kontrast: 0.42 });
  m30.linie([[X0, DY], [X1, DY]], 5, TINTE);
  m30.flach(R(X0, DY - 54, WR + 30, DY - 4), dunkler(PLANKE, 0.3), { art: 2 });
  // 32: Laterne am Haken, Taurolle
  const s32 = ort.schicht(32, 1), m32 = s32.maler({ kontur: 4 }), sL = ort.schicht(88, 1);
  taurolle(m32, 1030, 392, 56);
  const lat = laterne(ort, s32, sL, 900, 1690, c, { groesse: 1.15, phase: 0.4 });
  nebel(ort, c, opt.nebel ?? 0, { y0: 380, y1: 900, n: 6 });
  const kn = nachtLicht(ort, c, [{ x: LM[0], y: LM[1], rx: LR[0], ry: LR[1] }, { x: 580, y: 430, rx: 560, ry: 190 }]);
  const lichtMitte = (t) => [LM[0] + 200 * Math.sin(lat.winkel(t)), LM[1]];
  ort.jeBild((t) => { const dx = lichtMitte(t)[0] - LM[0]; kl.position.x = LM[0] + dx; if (kn) kn.position.x = dx; });
  return ort.fertig({ schattenwand: [540, 980], laterne: lat.mitte, roll_start: [250, BO], roll_ende: [900, BO], reling_ecke: [1300, RO], wand_kante: [WR, DY], mitte: [540, BO], horizont: [1400, HY] },
    { teil: 'wand', zeit: c.zeit, ton: Z.ton, nachtK: c.nk, laterneWinkel: lat.winkel, lichtMitte, lichtKreis: { rx: LR[0], ry: LR[1] } });
}

// ===================================================================================================================== BORDWAND
function baueBordwand(b, opt) {
  const c = zeitInfo(opt), Z = c.Z;
  const ort = new Ort(b, { breite: 2800, hoehe: 3200, y0: -400, boden: 760, ton: Z.ton });
  lichtMat(ort, c);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 760, RK = 1010, WL = 300;
  kulisse(ort, c, { hy: 1010, meer: false, moewenY: [1150, 2400], neigung: 0.01, hub: 12 });
  // 20: Masten, Wanten, Segelkante, Kranbalken, Laterne (alles hinter den Figuren)
  const s20 = ort.schicht(20, 1), sL = ort.schicht(88, 1), mw = s20.maler({ kontur: 0 });
  mw.wiege((x, y) => { const k = Math.sin(Math.PI * klemme((y - RK) / 1500)); return [6 * k, 0, y * 0.004, 1.4]; });
  for (const [mx, WA] of [[-330, [-760, -680, 20, 100]], [1560, [1160, 1240, 1900, 1980]]]) {
    for (const xe of WA) { const pl = []; for (let i = 0; i <= 10; i++) pl.push([xe + (mx - xe) * (i / 10), RK - 30 + (2700 - RK) * (i / 10)]); mw.linie(pl, 6, 0x3a2e28); }
    for (let k = 1; k < 11; k++) { const u = k / 12, y = RK - 30 + (2700 - RK) * u; for (const [a, e] of [[WA[0], WA[1]], [WA[2], WA[3]]]) mw.linie([[a + (mx - a) * u, y], [e + (mx - e) * u, y]], 3.5, 0x4a3a30); }
  }
  mw.wiege(null);
  const m20 = s20.maler({ kontur: 4 });
  mast(m20, -330, BO - 100, 3000, 62, 40, [1300, 2000]);
  mast(m20, 1560, BO - 100, 3000, 56, 36, [1300, 2000]);
  segel(s20, -330, 2500, 1830, 640, { amp: 20, bogen: 60, naht: [-0.7, -0.35, 0, 0.35, 0.7] });
  segel(s20, 1560, 2500, 1830, 600, { amp: 20, bogen: 60, naht: [-0.7, -0.35, 0, 0.35, 0.7] });
  const m20b = s20.maler({ kontur: 4 });
  m20b.rechteck(330, BO - 60, 40, 820, dunkler(HOLZ, 0.1), { kontur: 4, schatten: 5, schraffur: false });                         // Kranbalken: Pfosten
  m20b.teil([[372, 1500], [372, 1566], [192, 1540], [180, 1500], [192, 1478]], HOLZ, { kontur: 4, schatten: 5, schraffur: false });   // Ausleger, Spitze [200, 1500]
  m20b.linie([[366, 1290], [276, 1500]], 16, TINTE); m20b.linie([[366, 1290], [276, 1500]], 9, HOLZ_S);
  m20b.kreis(200, 1500, 22, EISEN, { kontur: 3.5, n: 14 });
  const kt = s20.knoten(); kt.position.set(200, 1500, 0);
  const mt = s20.maler({ eltern: kt, kontur: 3 });
  mt.linie([[0, 0], [0, -220]], 11, TINTE); mt.linie([[0, 0], [0, -220]], 6, TAU); mt.linie([[0, -220], [0, -246], [16, -262], [26, -248]], 8, EISEN);
  ort.jeBild((t) => { kt.rotation.z = Math.sin(t * 1.1) * 0.05 + Math.sin(t * 2.6) * 0.015; });
  m20b.rechteck(-136, BO - 60, 32, 800, dunkler(HOLZ, 0.1), { kontur: 4, schatten: 5, schraffur: false });                        // Laternenpfosten
  m20b.teil([[-120, 1470], [-120, 1506], [-52, 1492], [-48, 1468]], HOLZ, { kontur: 4 });
  const lat = laterne(ort, s20, sL, -66, 1472, c, { phase: 0.8 });
  // 72: Bordwand mit Reling (vor den Figuren)
  const s72 = ort.schicht(72, 1), m72 = s72.maler({ kontur: 5 });
  m72.rechteck(X0, -900, X1 - X0, RK - 40 + 900, WEISS, { kontur: 5 });
  const NAHT = [372, 444, 516, 588, 660, 732, 850, 910];
  for (const y of NAHT) m72.linie([[X0, y], [X1, y]], 3, WEISS_S);                                                                // Plankennähte (lange Bretter)
  for (let i = 0; i < 12; i++) { const j = i % 6, x = X0 + ((i * 0.618 + 0.2) % 1) * (X1 - X0); m72.linie([[x, NAHT[j]], [x, NAHT[j + 1]]], 2.6, WEISS_S); m72.kreis(x - 14, (NAHT[j] + NAHT[j + 1]) / 2, 4, WEISS_S, { kontur: 0, n: 8 }); m72.kreis(x + 14, (NAHT[j] + NAHT[j + 1]) / 2, 4, WEISS_S, { kontur: 0, n: 8 }); }
  m72.flach(R(X0, 300, X1, 372), WEISS_S, { art: 2 }); m72.flach(R(X0, -900, X1, 330), mische(WEISS_S, 0x6f8a9a, 0.4));           // nasser Streifen an der Wasserlinie
  m72.rechteck(X0, 778, X1 - X0, 44, HOLZ, { kontur: 4, schatten: 5, gleich: true, schraffur: false });                           // Scheuerleiste
  m72.linie([[X0, 812], [X1, 812]], 5, HOLZ_H);
  for (const x of [-640, 40, 720, 1400, 2080]) {                                                                                  // Luken (geschlossen, mit Ring)
    m72.rechteck(x - 78, 520, 156, 150, WEISS_S, { kontur: 4 }); m72.rechteck(x - 62, 534, 124, 122, mische(WEISS, WEISS_S, 0.4), { kontur: 3, schatten: 5, schraffur: false, gleich: true });
    m72.kreis(x, 580, 13, EISEN, { kontur: 3, n: 12 });
    for (const u of [-1, 1]) m72.rechteck(x + u * 50 - 7, 656, 14, 26, EISEN, { kontur: 2.5 });
  }
  m72.teil(ellipse(380, 450, 26, 18, 0, 16), 0x2a2e36, { kontur: 4 });                                                            // Speigatt: hier läuft Wasser heraus
  m72.rechteck(X0, RK - 46, X1 - X0, 46, HOLZ, { kontur: 5, schatten: 5, gleich: true, schraffur: false });                       // Handlauf (Oberkante RK)
  m72.linie([[X0, RK - 12], [X1, RK - 12]], 6, HOLZ_H);
  const tr = [];
  for (let i = 0; i < 5; i++) { const m = s72.maler({ kontur: 2 }); m.teil([[-6, 0], [6, 0], [8, -34], [0, -46], [-8, -34]], 0xbfe3f2, { glatt: 1 }); tr.push(m.mesh); }
  ort.jeBild((t) => { tr.forEach((me, i) => { const u = mod(t * 1.5 + i / 5, 1); me.position.set(380 + Math.sin(i * 2.3) * 5, 436 - u * u * 150, 0); const g = 0.5 + 0.7 * Math.sin(Math.PI * u); me.scale.set(g, g, 1); }); });
  // 73: Wasser am Rumpf · 82: Wellenband und Gischt · 84: vordere Welle
  const meer = Z.meer, s73 = ort.schicht(73, 1), s82 = ort.schicht(82, 1.05), s84 = ort.schicht(84, 1.1);
  wellen(s73.maler({ kontur: 4, ohneTon: true }), X0 - 200, X1 + 200, WL + 40, heller(meer, 0.14), { amp: 20, len: 260, yU: -1200, freq: 1.3, seed: 4, schaum: Z.glanz });
  gischt(ort, s82, 700, WL + 10, { seed: 7, n: 8, hoehe: 40, breite: 500, r: 12, tropfen: heller(meer, 0.4) });
  gischt(ort, s82, -500, WL + 10, { seed: 9, n: 6, hoehe: 30, breite: 400, r: 11, tempo: 0.45, tropfen: heller(meer, 0.4) });
  wellen(s82.maler({ kontur: 4.5, ohneTon: true }), X0 - 300, X1 + 300, WL - 40, meer, { amp: 30, len: 340, yU: -1200, versatz: 150, freq: 1.1, phase: 1.4, seed: 5, schaum: Z.glanz });
  wellen(s84.maler({ kontur: 5, ohneTon: true }), X0 - 400, X1 + 400, 120, dunkler(meer, 0.16), { amp: 38, len: 460, yU: -1400, versatz: 60, freq: 0.95, phase: 3, seed: 6, schaum: Z.glanz });
  nebel(ort, c, opt.nebel ?? 0, { y0: 260, y1: 700, n: 6 });
  nachtLicht(ort, c, [{ x: -66, y: 1300, rx: 520, ry: 560 }, { x: 540, y: 1300, rx: 560, ry: 620 }]);
  return ort.fertig({ reling_steh: [540, BO], reling_kante: [540, RK], absprung: [980, RK], wasser: [1100, WL], kran: [200, 1500], horizont: [540, RK], luke: [380, 450], laterne: lat.mitte, mitte: [540, BO] },
    { teil: 'bordwand', zeit: c.zeit, ton: Z.ton, nachtK: c.nk, laterneWinkel: lat.winkel, wasserlinie: WL });
}
