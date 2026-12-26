// schatten_plus.js – Schatten-Figuren und Schattenwände im „Stil 3 Tusche Plus“ (25.12.2026). Für den Film „Aces Leben der Reihe nach“ (aceleben01).
// Steckbrief: anime-aceleben01/figuren_neu.md, Abschnitte 9 bis 12. Alles frei aus Formen gezeichnet (kein Bild, nichts abgepaust).
// Ein Schatten ist KEINE Figur mit Skelett. Er ist ein Umriss aus wenigen Flächen, bedient wie ein Ding aus dinge_plus.js:
//
//   import { erstelleSchatten, setzeSchatten } from '/flach2d/schatten_plus.js';
//   const s = erstelleSchatten(stil, { wer, x, y, massstab, farbe, deckkraft, … });   → { wurzel, zustand, aktualisiere(), punkte(), wer, istSchatten }
//   im Film kürzer:  const s = setzeSchatten(b, { wer, x, y, massstab, ebene, parallaxe, … });   (legt den Schatten gleich auf eine Ebene der Bühne)
//   je Bild:  s.zustand.<name> = …;  s.aktualisiere();        Bewegung nur über zustand. Alles hängt nur an den Zahlen im zustand (kein Zufall, keine Uhr).
//   Probe mit allen Schatten: film/aceleben01/szenen/_schatten.js
//
// WER (Option wer)        URSPRUNG (0,0)          GRÖSSE bei massstab 1            SZENE
//   'roger'               Mitte der Gestalt       rund 900 breit, 1100 hoch        A02, C06  Wolkenschatten: Kopf und Schultern, wildes Haar, dünner Schnurrbart mit zwei Spitzen nach oben, hoher Kragen
//   'whitebeard'          Mitte der Gestalt       rund 900 breit, 1100 hoch        D02       Wolkenschatten: glattes Kopftuch mit Knoten, dicker Halbmond-Bart (breiter als der Kopf)
//   'marinechef'          Boden zwischen Füßen    Kappe bis 2301, Möwe bis 2442    H02       Kappe mit Möwe, runde Haarwolken, Zopfbart, Mantel mit Schulterstücken und leeren Ärmeln, Hörer am Mund
//   'vater'               Boden zwischen Füßen    Scheitel 1530, Zylinder bis 1816 C02       Sabos Vater von hinten: Zylinder, steifer Mantel mit eckigen Schultern, gerader Stock
//   'vaterhand'           Mitte des Griffs        Hand 104 breit, Ärmel 900 lang   C02       die EINE Hand in Farbe: blasse Hand, Rüschen-Manschette, dunkelblauer Ärmel, Goldknopf, Ring
//   'thatch'              Boden zwischen Füßen    Scheitel 1600, Tolle bis 1757    F02       Schattenwand: große Haartolle, eine Hand hält die Frucht hoch, andere Faust in der Hüfte
//   'teach'               Boden zwischen Füßen    Kopftuch bis 1820 (bei Größe 1)  F02       Schattenwand: runder breiter Körper, Locken, Kopftuch-Knoten. Mit ruder: true sitzt er im Boot
//   'ace_ruecken'         Boden zwischen Füßen    Krempe 1548, Hut bis 1714        E03       Ace von hinten: Hut mit breiter Krempe, Stachelhaar, breite Schultern, knielange Shorts, Stiefel
//   'pirat' (nr 0, 1, 2)  Boden zwischen Füßen    2006 · 1652 · 1750               B05       ruhige stehende Männer: 0 Dreispitz mit Feder und Mantel · 1 massiger Glatzkopf · 2 Rundlicher mit Zipfelmütze
//   Die Maße stehen auch in MASSE. Thatch, Teach, Ace und Whitebeard sind an den echten Figuren vermessen (Probe-Ansichten vgl_thatch, vgl_teach, vgl_ace, vgl_wb).
//   Die Ace-Figur ist mit Hut 1712 hoch (nicht 1900, wie im Steckbrief geschätzt). Darum ist auch der Schatten 1714 hoch.
//
// OPTIONEN (alle freiwillig außer wer): x, y, massstab · farbe (Schattenfarbe) · deckkraft 0…1 · saum (Breite des weichen Rands in px, 0 = hart) · saumDeck (Deckkraft des Rands)
//   schablone 1 | 2 (Nummer der Fläche: Schatten mit gleicher Nummer auf derselben Ebene verschmelzen zu EINER Fläche. Standard: teach 2, alle anderen 1. Bei pirat heißt sie schablone, sonst geht auch nr)
//   ordnung (Reihenfolge auf derselben Ebene: kleiner = weiter hinten; Standard teach 0, alle anderen 40) · eins: true (setzt schablone 1 und ordnung 40, zum Verschmelzen)
//   nur Wolken: zeit 'abend' | 'tag' | 'sturm' (Farben, siehe ZEITEN), wolke, wolkeSchatten (eigene Farben), bank: false (ohne helle Wolkenbank)
//   nur pirat: nr 0 | 1 | 2 (Aussehen) · nur teach: ruder: true (sitzt, Hände vorn, Ruder kommen vom Boot) oder ruder: 'eigen' (zeichnet zwei Ruder selbst)
//   nur vater: seite 1 | −1 (1 = Stock rechts im Bild, freier Arm links; −1 gespiegelt. Der freie Arm zeigt zum Kind) · nur vaterhand: seite 1 | −1, armBreite (Breite von Sabos Unterarm im Maß der Hand), aermel (Länge)
//   nur marinechef: rand (Farbe des hellen Rands)
// ZUSTAND (zustand.…, je Bild setzen, dann aktualisiere()):
//   Wolken:      form 0…1 (lose Wolken ziehen zur Gestalt zusammen; 1 = fertig; in A02 bei 0.5 anfangen) · zerfall 0…1 (reißt in Wolkenfetzen: Schultern zuerst, Kopf zuletzt; ab 0.55 lösen sich die Fetzen auf)
//                grinsen 0…1 (heller Spalt, nur roger) · t (Sekunden, lässt die Wolken leise quellen)
//   marinechef:  arm 0…1 (Hörer zum Mund) · sprech −1…1 (Kopf nickt) · wind −1…1 (Mantel, leere Ärmel) · t (Möwe wippt)
//   vater:       faellt 0…1 (schiebt sich ins Bild: 0 = um fallVon versetzt, 1 = am Platz) · fallVon [dx, dy] (Standard: von der Stock-Seite) · atem −1…1 · greift 0 | 1 (1 = freier Arm fehlt, weil die Hand in Farbe zugreift)
//   vaterhand:   hand 0…1 (0 = offen, 1 = Finger um den Arm geschlossen) · rot (Drehung im Bogenmaß) · laenge (Ärmel). Einfacher: hand.richte(griffWelt, schulterWelt) setzt Ort, rot und laenge.
//   thatch:      arm 0…1 (Frucht unten … neben dem Kopf) · frucht 0 | 1 · schwank −1…1 (Laterne pendelt) · wind (Tolle)
//   teach:       nah 0…1 (wächst hoch: Größe 0.55-fach bis 1.5-fach, um die Füße; 0.47 = Größe 1) · schwank · zug 0…1 (nur mit ruder: Ruderschlag)
//   ace_ruecken: kopf 0…1 (Kopf hebt sich) · wind −1…1 (Haar, Hosenbein) · atem −1…1
//   pirat:       schwank · atem
// ANKER (punkte(), im Maß des Schattens vor massstab; Welt = wurzel.position + p × massstab):
//   Wolken: mitte, oben, unten und je Teil schulter_R, schulter_L, brust, kopf (roger dazu kragen) · marinechef: fuss, kopf, mund, hand, hoerer, kappe, oben
//   vater: fuss, kopf, oben, stock, schulter_frei (dort kommt der Ärmel der Hand heraus), schulter_stock · vaterhand: griff, gelenk, aermel_ende
//   thatch: fuss, kopf, oben, hand, frucht · teach: fuss, kopf, oben, sitz · pirat: fuss, kopf, oben · ace_ruecken: fuss, kopf, oben, ruecken, hand_R, hand_L
// EBENEN im Film: Schattenwand F02 auf Ebene 27 (frei im Ort whitebeard_deck, Teil wand; Wandfuß y 470). Wolkenschatten auf Ebene 5 mit der Parallaxe der Wolken des Orts
//   (corvo_berg 0.14, meer 0.12; die Möwen des Orts liegen davor). Vater: Kind (60) < Hand (62) < Vater-Schatten (64). So kommt der Ärmel aus dem Schatten heraus.
//   Marine-Chef und Ace stehen wie Figuren auf dem Boden (Ebene 50 bis 70).
// FARBEN: Wand F02 0x1a1622 mit 80 % und weichem Rand 35 % · Ace 0x1a1622 · Vater 0x241c30 (deckend) · Marine-Chef 0x1c2238 mit hellem Rand 0x50536a, Brille weiß 80 % · Wolken siehe ZEITEN.
//   Achtung Deckkraft: Die Bühne mischt im Licht-Raum. Darum wirkt ein Schatten heller als seine Zahl. 0.85 sieht aus wie rund 0.63. Ace hat deshalb 0.965 (sieht aus wie 85 %).
// RÜCKSICHT: kein Schatten zeigt eine Wunde, einen Schlag, eine Waffe oder ein verletztes Kind. Die Piraten in B05 stehen nur. Thatch und Teach stehen nur; der große Schatten wächst hinter dem kleinen hoch.
//   Die Hand des Vaters liegt fest um den Unterarm, sie reißt nicht. Das Kind bekommt kein Schmerzgesicht (das macht die Szene).
// TECHNIK: Alle Flächen eines Schattens zählen als EINE Fläche (Schablone 251 bis 254). So wird nichts doppelt dunkel, auch bei Deckkraft unter 1.
//   Zwei Schatten mit verschiedener Nummer (thatch 1, teach 2) liegen übereinander: Wo sie sich decken, wird es dunkler, der vordere bleibt lesbar.
//   Im Film muss die Gruppe mit b.ebene(...) auf einer Ebene liegen (setzeSchatten macht das). Dann ist die Schablone vor dem Schatten leer.
import * as THREE from 'three';
import { TuschePlus, kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel as kapsel0, versatz, strich } from './form2d.js';
import { material } from './stile.js';

const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (k) => { k = kl(k); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const kapsel = (a, b, r1, r2 = r1) => kapsel0(a, b, r1, r2, 10);
const kreis = (x, y, r, n = 20) => ellipse(x, y, r, r, 0, n);
/** Halber Umriss (rechte Seite, von oben Mitte nach unten Mitte) → ganzer, gespiegelter Umriss als weiche Kurve. Punkt [x, y, 1] = harte Ecke. */
const sym = (h) => kurve([...h, ...h.slice().reverse().filter(([x]) => Math.abs(x) > 0.01).map(([x, y, e]) => [-x, y, e])]);
const spiegel = (p) => p.map(([x, y, e]) => [-x, y, e]).reverse();
const schiebe = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
/** Kette aus Kapseln durch Punkte (Arm, Bein): pts = [[x, y], …], r = Radius je Punkt. */
const kette = (pts, r) => pts.slice(1).map((p, i) => kapsel(pts[i], p, r[i], r[i + 1]));
/** Arm aus zwei Gliedern über Länge und Winkel gemischt (nicht über den Handpunkt): A0, A1 = [[Länge, Winkel] Oberarm, [Länge, Winkel] Unterarm]. Winkel 0 = nach rechts, −90° = nach unten. */
function armMix(schulter, A0, A1, k) {
  const g = (i) => { const l = mix(A0[i][0], A1[i][0], k), w = mix(A0[i][1], A1[i][1], k) * Math.PI / 180; return [l * Math.cos(w), l * Math.sin(w)]; };
  const o = g(0), u = g(1), e = [schulter[0] + o[0], schulter[1] + o[1]];
  return { e, h: [e[0] + u[0], e[1] + u[1]] };
}

// ---------------------------------------------------------------- Zeichner: Flächen, die sich vereinen
class Maler extends TuschePlus {
  _mat(farbe, muster, alpha, ref, schreibt) {
    if (schreibt !== 'eins') return super._mat(farbe, muster, alpha, ref, schreibt);
    const key = `eins|${farbe}|${alpha}|${ref}`;
    let m = this.mat.get(key);
    if (!m) {                                                    // zeichnet nur dort, wo die Nummer noch nicht steht, und schreibt sie dann hin
      m = material(farbe, this.stil, { muster: 0, alpha });
      Object.assign(m, { stencilWrite: true, stencilRef: ref, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp });
      this.mat.set(key, m);
    }
    return m;
  }
  /** Fläche, die mit allen Flächen derselben Nummer zu einer Fläche verschmilzt (keine doppelte Deckkraft). */
  eins(pts, farbe, alpha, nr) { return this._poly(pts, farbe, { alpha, ref: nr, schreibt: 'eins' }); }
}
/** Hülle wie in wesen_plus.js (dort nichts geändert), nur mit dem Zeichner von oben. */
function huelle(stil, name, { x = 540, y = 230, massstab = 1 }, Z, zeichne) {
  const wurzel = new THREE.Group(); wurzel.name = 'schatten_' + name; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  const haut = new THREE.Group(); wurzel.add(haut); const T = new Maler(stil, haut);
  const fig = { wurzel, zustand: Z, zeichner: T, pt: {}, variante: name, wer: name, istSchatten: true,
    aktualisiere() { T.beginne(); fig.pt = {}; zeichne(T, Z, fig); T.ende(); wurzel.updateMatrixWorld(true); return fig; },
    punkte() { if (!Object.keys(fig.pt).length) fig.aktualisiere(); return fig.pt; }, gesicht() { return fig; }, pose() { return fig; } };
  return fig;
}
/**
 * Malt Umrisse als EINE Schattenfläche. o: farbe, deck (Deckkraft gesamt), saum (px), saumDeck, nr (1 | 2), ordnung, M (Abbildung der Punkte),
 * rand: { farbe, dx, dy } = heller Rand zum Licht statt des weichen Saums.
 */
function male(T, polys, o) {
  const ps = o.M ? polys.map((p) => p.map(o.M)) : polys, refK = 249 + 2 * (o.nr ?? 1), refS = refK + 1;
  let aK = o.deck ?? 1;
  if (o.rand) { T.basis = o.ordnung; for (const p of ps) T.eins(schiebe(p, o.rand.dx, o.rand.dy), o.rand.farbe, aK, refS); }
  else if (o.saum > 0 && o.saumDeck > 0 && aK > o.saumDeck) {
    T.basis = o.ordnung; for (const p of ps) T.eins(versatz(p, o.saum), o.farbe, o.saumDeck, refS);
    aK = 1 - (1 - aK) / (1 - o.saumDeck);                         // Rand und Kern zusammen ergeben genau die gewünschte Deckkraft
  }
  T.basis = o.ordnung + 10;
  for (const p of ps) T.eins(p, o.farbe, aK, refK);
  T.basis = o.ordnung + 20;
}
/** Laterne pendelt: der Schatten wandert oben stärker als unten (Scherung um den Fußpunkt). s = −1…1. */
const schwankM = (s, f = 1) => ([x, y]) => [(x + s * 0.085 * y) * f, y * (1 + 0.012 * Math.abs(s)) * f];
const opt = (o, std) => ({ farbe: o.farbe ?? std.farbe, deck: o.deckkraft ?? std.deck, saum: o.saum ?? std.saum ?? 0, saumDeck: o.saumDeck ?? std.saumDeck ?? 0,
  nr: o.eins ? 1 : (o.schablone ?? o.nr ?? std.nr ?? 1), ordnung: o.eins ? 40 : (o.ordnung ?? std.ordnung ?? 40) });

// =====================================================================================================================
//  WOLKENSCHATTEN  (Roger A02, C06 · Whitebeard D02)
// =====================================================================================================================
/** Farben je Tageszeit: wolke hell, wolkeSchatten, gestalt (Farbe der Schattengestalt), deck, linie (dünne Kontur der hellen Wolken), spalt (Grinsen) */
export const ZEITEN = {
  abend: { wolke: 0xf2c7a0, wolkeSchatten: 0xb8788c, gestalt: 0x7a4a78, deck: 0.75, linie: 0x6a3e5c, spalt: 0xf6d2ae },
  tag: { wolke: 0xf6f6f2, wolkeSchatten: 0xb9c3d6, gestalt: 0x8e9bb8, deck: 0.8, linie: 0x66728e, spalt: 0xf6f6f2 },
  sturm: { wolke: 0x8a94a4, wolkeSchatten: 0x565f72, gestalt: 0x333a4c, deck: 0.8, linie: 0x2a3040, spalt: 0x8a94a4 },
};
const EPAU = (s) => [                                                // Schulterstück mit Fransen am äußeren Ende (s = ±1)
  ellipse(s * 392, 512, 86, 34, -s * 0.3, 16),
  ...[0, 1, 2, 3].map((i) => kapsel([s * (392 + i * 22), 500 - i * 7], [s * (400 + i * 24), 446 - i * 9], 13, 9)),
];
/** Rumpf (Kopf und Schultern, unten offen): hals = halbe Halsbreite. Teile: schulter_R, schulter_L, brust. */
const RUMPF = (hals) => [
  { name: 'schulter_R', weg: [1, -0.12], spaet: 0, polys: [kurve([[40, 600], [hals, 618], [240, 592], [360, 548], [440, 500], [458, 420], [484, 250], [528, 0, 1], [40, 0, 1]]), ...EPAU(1)] },
  { name: 'schulter_L', weg: [-1, -0.2], spaet: 0.18, polys: [kurve(spiegel([[40, 600], [hals, 618], [240, 592], [360, 548], [440, 500], [458, 420], [484, 250], [528, 0, 1], [40, 0, 1]])), ...EPAU(-1)] },
  { name: 'brust', weg: [0.12, -0.7], spaet: 0.1, polys: [kurve([[-150, 0, 1], [150, 0, 1], [140, 420], [hals + 6, 610], [0, 628], [-hals - 6, 610], [-140, 420]])] },
];
/** Punkte um den Faktor f größer, von der Höhe y0 aus. */
const gross = (p, f, y0) => p.map(([x, y, e]) => [x * f, y0 + (y - y0) * f, e]);
const BART_ROGER = [[30, 704], [110, 690], [176, 692], [222, 714], [246, 760], [240, 800, 1], [222, 752], [190, 724], [150, 712], [110, 712], [30, 724]];
const GESTALT = {
  // Roger: breites Gesicht mit kräftigem Kinn, wildes Haar in wenigen großen Büscheln, hoher Kragen. Der dünne Schnurrbart steht mit zwei Spitzen seitlich nach oben über die Wangen hinaus.
  roger: () => [
    ...RUMPF(128),
    { name: 'kragen', weg: [0.05, -0.5], spaet: 0.5, rand: false, polys: [kurve([[-176, 560], [-160, 668, 1], [-90, 600], [0, 580], [90, 600], [160, 668, 1], [176, 560], [0, 520]])] },
    { name: 'kopf', weg: [0.25, 0.9], spaet: 1, rand: false, mund: [0, 672], polys: [
      kurve(gross([[-30, 1006], [22, 1058, 1], [66, 1000], [150, 1046, 1], [150, 968], [236, 980, 1], [196, 916], [244, 902, 1], [186, 856], [168, 806], [154, 776], [150, 716], [124, 660], [64, 626], [0, 616],
        [-64, 626], [-124, 660], [-150, 716], [-154, 776], [-168, 806], [-188, 858], [-250, 910, 1], [-192, 924], [-226, 996, 1], [-146, 966], [-120, 1040, 1], [-66, 996]], 1.12, 616)),
      kurve(gross(BART_ROGER, 1.12, 616)), kurve(gross(spiegel(BART_ROGER), 1.12, 616)),
    ] },
  ],
  // Whitebeard: glatter Kopf mit Kopftuch (Knoten und zwei Zipfel rechts im Bild), dicker Halbmond-Bart, Spitzen bis Stirnhöhe, breiter als der Kopf. Kein Kragen.
  whitebeard: () => [
    ...RUMPF(150),
    { name: 'kopf', weg: [0.2, 0.9], spaet: 1, rand: false, polys: [
      sym([[0, 1062], [92, 1050], [150, 1006], [168, 940], [162, 890], [176, 850], [172, 800], [156, 770], [144, 700], [100, 640], [0, 614]]),
      kurve([[140, 1010], [182, 1016], [204, 990], [262, 1000, 1], [226, 962], [272, 930, 1], [206, 940], [176, 950]]),
      kurve([[0, 772], [84, 760], [204, 796], [304, 868], [380, 968, 1], [330, 836], [228, 738], [112, 694], [0, 702], [-112, 694], [-228, 738], [-330, 836], [-380, 968, 1], [-304, 868], [-204, 796], [-84, 760]]),
    ] },
  ],
};
// helle Wolkenbank im Maß der Gestalt (Ursprung = Mitte): hinten [x, y, rx, ry] und vorn (deckt den unteren Rand der Gestalt)
const BANK_H = [[-470, -400, 210, 110], [-250, -480, 230, 120], [40, -520, 250, 125], [330, -460, 240, 125], [540, -350, 170, 92], [-610, -300, 140, 78], [600, -220, 110, 60], [-560, -170, 90, 52]];
const BANK_V = [[-390, -560, 200, 92], [-150, -602, 215, 98], [120, -596, 225, 104], [380, -554, 195, 90], [-560, -480, 120, 62], [545, -470, 125, 62]];
const mitteVon = (polys) => { let x = 0, y = 0, n = 0; for (const p of polys) for (const q of p) { x += q[0]; y += q[1]; n++; } return [x / n, y / n]; };
/** Punkte entlang eines Umrisses im Abstand d (für die Wolkenbällchen). */
function entlang(p, d) {
  const r = []; let rest = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-6) continue;
    for (let s = rest; s < l; s += d) r.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]);
    rest = (rest - l) % d; if (rest < 0) rest += d;
  }
  return r;
}
function wolkenSchatten(stil, wer, o) {
  const Z = { form: 1, zerfall: 0, grinsen: 0, t: 0 }, P = { ...(ZEITEN[o.zeit] ?? ZEITEN.abend) };
  if (o.wolke != null) P.wolke = o.wolke; if (o.wolkeSchatten != null) P.wolkeSchatten = o.wolkeSchatten;
  const farbe = o.farbe ?? P.gestalt, deck = o.deckkraft ?? P.deck, ordnung = o.ordnung ?? 40, nr = o.schablone ?? o.nr ?? 1, bank = o.bank !== false;
  const teile = GESTALT[wer]().map((t) => {
    const polys = t.polys.map((p) => schiebe(p, 0, -550)), xs = polys[0].map((q) => q[0]), ys = polys[0].map((q) => q[1]);
    const B = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys);
    return { ...t, polys, c: [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2], B, H, Hc: Math.min(H, B * 0.5) * 0.55, kn: polys.map((p) => entlang(p, 78)) };
  });
  return huelle(stil, wer, o, Z, (T, Z, fig) => {
    const f = ease(Z.form), z = kl(Z.zerfall), t = Z.t ?? 0;
    const wolke = (ks, ph) => T.flaeche(ks.map(([x, y, rx, ry], i) => ellipse(x + 7 * Math.sin(t * 0.21 + i * 1.7 + ph), y + 4 * Math.sin(t * 0.17 + i * 2.3 + ph), rx, ry, 0, 28)), { farbe: P.wolke, schatten: P.wolkeSchatten, kontur: 2.5, konturFarbe: P.linie, d: 26, schraff: false });
    T.basis = ordnung;
    if (bank) wolke(BANK_H, 0);
    const polys = [], licht = [];
    for (const [ti, tl] of teile.entries()) {
      const az = ease(kl((z - 0.4 * tl.spaet) / 0.42));                                       // Zerfall dieses Teils: der Rand (Schultern) zuerst, der Kopf zuletzt
      const a = Math.max(1 - f, az);                                                           // a = wie sehr das Teil nur Wolke ist (0 = klare Gestalt, 1 = flacher Wolkenfetzen)
      const v = ease(kl((z - 0.55 - 0.1 * tl.spaet) / 0.35)), gr = 1 - v;                      // v = der Fetzen löst sich auf (wird klein)
      const weg = 240 * (1 - f) + 250 * az * (0.4 + 0.6 * z);
      const dx = tl.weg[0] * weg + 140 * az * z * z, dy = tl.weg[1] * weg * 0.6 + 20 * az + 10 * a * Math.sin(t * 0.5 + ti * 2);
      const e = ease(a), sx = mix(1, 0.92, e) * gr, sy = mix(1, tl.Hc / tl.H, e) * gr;         // die Form wird zu einem flachen Wolkenfetzen gedrückt
      const ab = ([x, y]) => [tl.c[0] + (x - tl.c[0]) * sx + dx, tl.c[1] + (y - tl.c[1]) * sy + dy];
      if (gr > 0.04) {
        for (const p of tl.polys) polys.push(p.map(ab));
        if (a > 0.01) {
          const A = Math.pow(a, 0.7) * gr, n = 6, rr = 66 * ease(kl((a - 0.06) / 0.3)) * ease(kl((1 - a) / 0.4)) * gr;
          for (let i = 0; i < n; i++) {                                                          // Wolkenfetzen: eine Reihe flacher Ballen, in der Mitte am höchsten
            const u = i / (n - 1), rx = tl.B * 0.2 * (1 + 0.25 * Math.sin(i * 1.7 + ti)) * A, ry = tl.Hc * (0.55 + 0.5 * Math.sin(Math.PI * u)) * A * (1 + 0.06 * Math.sin(t * 0.8 + i + ti));
            if (rx > 3) polys.push(ellipse(tl.c[0] + (u - 0.5) * tl.B * mix(0.45, 0.9, e) * sx + dx, tl.c[1] + dy + ry * 0.25 + tl.Hc * 0.1 * Math.sin(i * 2.1 + ti), rx, ry, 0, 20));
          }
          if (rr > 3 && tl.rand !== false) for (const [pi, kn] of tl.kn.entries()) for (const [i, q] of kn.entries()) {   // im Übergang: kleine Ballen auf dem Rand, damit keine harte Kante bleibt
            const c = ab(q), r = rr * (1 + 0.3 * Math.sin(i * 2.4 + pi + ti));
            polys.push(ellipse(c[0], c[1], r * 1.25, r * 0.8, 0, 14));
          }
        }
      }
      if (tl.mund && Z.grinsen > 0.02 && a < 0.2) {                                             // breites Grinsen als heller Spalt
        const g = kl(Z.grinsen) * (1 - a * 5), [mx, my] = tl.mund, m = ([x, y]) => ab([mx + x, my - 550 + y]);
        licht.push(kurve([[-88, 20 * g, 1], [-44, 2], [0, -4], [44, 2], [88, 20 * g, 1], [48, -10 - 24 * g], [0, -18 - 30 * g], [-48, -10 - 24 * g]]).map(m));
      }
      fig.pt[tl.name] = { p: ab(tl.c), a: 0 };
    }
    male(T, polys, { farbe, deck, nr, ordnung: ordnung + 2 });
    for (const p of licht) T._poly(p, P.spalt);
    if (bank) wolke(BANK_V, 2);
    fig.pt.mitte = { p: [0, 0], a: 0 }; fig.pt.oben = { p: [0, 550], a: 0 }; fig.pt.unten = { p: [0, -550], a: 0 };
  });
}

// =====================================================================================================================
//  MARINE-CHEF  (H02): Kappe mit Möwe, runde Haarwolken, Zopfbart, Mantel mit Schulterstücken, leere Ärmel, Hörer der Sprech-Schnecke am Mund
// =====================================================================================================================
function marinechef(stil, o) {
  const Z = { arm: 1, sprech: 0, wind: 0, t: 0 }, S = opt(o, { farbe: 0x1c2238, deck: 1, nr: 1, ordnung: 40 }), HELL = o.rand ?? 0x50536a, GLAS = 0xffffff;
  const MITTE = new THREE.Color(S.farbe).lerp(new THREE.Color(HELL), 0.42).getHex(), DUNKEL = new THREE.Color(S.farbe).lerp(new THREE.Color(HELL), 0.2).getHex();                                             // Ton für den Arm vorn (zwischen Schatten und hellem Rand)
  return huelle(stil, 'marinechef', o, Z, (T, Z, fig) => {
    const w = kl(Z.wind, -1, 1), nick = kl(Z.sprech, -1, 1), t = Z.t ?? 0, k = ease(Z.arm), KS = 0.84;
    const K = (p) => { const [x, y] = dreh([p[0] * KS, (p[1] - 1930) * KS], -0.035 * nick); return [x, y + 1930 - 7 * Math.abs(nick)]; };   // Kopf: etwas kleiner (großer Mann), nickt um den Hals
    const wx = (y) => w * 46 * kl((1700 - y) / 1100) ** 1.5;                                                                     // Mantel weht unten stärker
    const koerper = [], kopf = [];
    // lange Beine (breiter Stand) und Schuhe
    for (const s of [-1, 1]) koerper.push(kapsel([s * 120, 980], [s * 130, 110], 94, 70), kapsel([s * 134, 42], [s * 228, 38], 44, 32));
    // Rumpf im Anzug
    koerper.push(sym([[0, 1960], [150, 1950], [300, 1890], [322, 1700], [264, 1300], [246, 950, 1], [0, 920]]));
    // Mantel über den Schultern: zwei Bahnen, vorn offen, unten länger als der Rumpf. Dazu die leeren Ärmel außen und die Schulterstücke mit Fransen.
    for (const s of [-1, 1]) {
      const m = (x, y) => [s * x + wx(y), y];
      koerper.push(kurve([[s * 110, 1962], [s * 330, 1952], [s * 462, 1890], m(498, 1500), m(534, 1050), [...m(584, 640), 1], m(466, 664), [...m(378, 706), 1], m(312, 1050), [s * 250, 1500], [s * 150, 1880]]));
      koerper.push(kurve([[s * 420, 1880], [s * 500, 1860], m(580, 1450), [...m(642, 1096), 1], [...m(548, 1070), 1], m(500, 1430), [s * 440, 1700]]));
      koerper.push(ellipse(s * 420, 1916, 100, 38, -s * 0.2, 16), ...[0, 1, 2, 3].map((i) => kapsel([s * (424 + i * 24), 1902 - i * 6], [s * (434 + i * 26), 1838 - i * 8], 14, 10)));
    }
    // Hals, Gesicht mit kräftigem Kinn, runde Haarwolken, Marine-Kappe mit Schirm
    koerper.push(kurve([[-76, 1890, 1], [76, 1890, 1], [70, 1990], [-70, 1990]]));
    kopf.push(sym([[0, 2200], [124, 2190], [138, 2100], [130, 2010], [96, 1936], [0, 1900]]));
    for (const s of [-1, 1]) kopf.push(kreis(s * 178, 2096, 88, 22), kreis(s * 152, 2004, 54, 16), kreis(s * 206, 2166, 52, 16), kreis(s * 236, 2040, 40, 14));
    kopf.push(sym([[0, 2372], [116, 2362], [168, 2322], [176, 2250], [160, 2180, 1], [0, 2174]]));
    kopf.push(kurve([[-204, 2196], [0, 2212], [204, 2196], [214, 2170], [190, 2150], [0, 2136], [-190, 2150], [-214, 2170]]));
    // Möwe auf der Kappe: Körper, Kopf mit Schnabel, Schwanz, ausgebreitete Flügel (wippen leise)
    const fl = Math.sin(t * 2.6), fy = (x) => 0.1 * fl * Math.abs(x);
    const fluegel = (s) => kurve([[s * 30, 2462], [s * 110, 2520 + fy(110)], [s * 190, 2528 + fy(190)], [s * 262, 2476 + fy(262), 1], [s * 190, 2470 + fy(190)], [s * 110, 2440 + fy(110)], [s * 40, 2396]]);
    kopf.push(ellipse(0, 2424, 58, 66, 0, 18), kreis(0, 2504, 36, 16), kurve([[26, 2520, 1], [84, 2500, 1], [28, 2488, 1]]), fluegel(1), fluegel(-1));
    const alle = [...koerper, ...kopf.map((p) => p.map(K))];
    male(T, alle, { ...S, rand: { farbe: HELL, dx: -13, dy: 10 } });
    // Innen im hellen Ton: die offenen Kanten des Mantels, der geflochtene Kinnbart, die Brille
    T.basis = S.ordnung + 20;
    for (const s of [-1, 1]) T.linie([[s * 150, 1880], [s * 250, 1500], [s * 312 + wx(1050), 1050], [s * 378 + wx(706), 706]], 7, HELL, { a: 0.3, e: 0.9, alpha: 0.6 });
    for (let i = 0; i < 6; i++) { const y = 1896 - i * 62, b = 30 - i * 2.6, v = (i % 2 ? 7 : -7); T._poly(kurve([[v, y, 1], [b + v, y - 28], [v * 0.4, y - 62, 1], [-b + v, y - 32]]).map(K), HELL); }
    T._poly(kurve([[0, 1528, 1], [17, 1496], [0, 1440, 1], [-17, 1496]]).map(K), HELL);
    for (const s of [-1, 1]) T._poly(kreis(s * 62, 2088, 30, 20).map(K), GLAS, { alpha: 0.8 });
    // der Arm mit dem Hörer: eigene Schicht in einem helleren Ton, damit er sich vor dem Körper abhebt. Sein rechter Arm = im Bild links.
    const A = armMix([-304, 1846], [[330, -99], [318, -92]], [[330, -70.9], [400, 77.6]], k), nk = -7 * Math.abs(nick) * k;
    const hand = [A.h[0], A.h[1] + nk], hw = mix(-1.5, 0.5, k), hr = (p) => { const q = dreh(p, hw); return [hand[0] + q[0], hand[1] + q[1]]; };
    const ober = kapsel([-304, 1846], A.e, 72, 58), unter = kapsel(A.e, hand, 58, 46), faustP = ellipse(hand[0], hand[1], 58, 62, 0, 18);
    const man = (u) => [A.e[0] + (hand[0] - A.e[0]) * u, A.e[1] + (hand[1] - A.e[1]) * u];                                        // Ärmelaufschlag am Unterarm
    T.basis = S.ordnung + 30; T._poly(versatz(ober, 9), S.farbe); T._poly(ober, DUNKEL);
    T.basis = S.ordnung + 40; T._poly(versatz(unter, 9), S.farbe); T._poly(versatz(faustP, 9), S.farbe); T._poly(unter, MITTE);
    T._poly(faustP, HELL); T._poly(strich([man(0.72), man(0.81)], 108, 2), HELL);
    T.basis = S.ordnung + 60;
    const hoerer = [kapsel(hr([-70, 0]), hr([104, 0]), 21, 21), kreis(...hr([106, 6]), 38, 16), kreis(...hr([-72, 6]), 33, 16)];
    T.flaeche(hoerer, { farbe: 0x8a8ca0, kontur: 5, konturFarbe: S.farbe });
    const ke = hr([-92, -6]);                                                                                                      // Kabel hängt in einem Bogen hinunter
    T.linie([ke, [ke[0] - 36, ke[1] - 170], [ke[0] + 30, ke[1] - 330], [ke[0] - 10, ke[1] - 480]], 9, HELL, { a: 0.9, e: 0.5 });
    fig.pt = { fuss: { p: [0, 0], a: 0 }, kopf: { p: K([0, 2060]), a: 0 }, mund: { p: K([0, 1968]), a: 0 }, hand: { p: hand, a: hw }, hoerer: { p: hr([106, 6]), a: hw }, oben: { p: K([0, 2540]), a: 0 }, kappe: { p: K([0, 2372]), a: 0 } };
  });
}

// =====================================================================================================================
//  SABOS VATER  (C02): Rücken-Schatten mit Zylinder, steifem Mantel und Stock · dazu die eine Hand in Farbe
// =====================================================================================================================
function vater(stil, o) {
  const se = o.seite === -1 ? -1 : 1, Z = { faellt: 1, fallVon: [se * 560, -120], atem: 0, greift: 0 }, S = opt(o, { farbe: 0x241c30, deck: 1, nr: 1, ordnung: 40 });
  return huelle(stil, 'vater', o, Z, (T, Z, fig) => {
    const q = 1 - ease(Z.faellt), fv = Z.fallVon ?? [se * 560, -120], at = kl(Z.atem, -1, 1) * 5;
    const M = ([x, y]) => { const [a, b] = dreh([se * x, y], -0.07 * q); return [a + fv[0] * q, b + fv[1] * q]; };
    const p = [];
    for (const s of [-1, 1]) p.push(kapsel([s * 64, 640], [s * 68, 96], 52, 42), kapsel([s * 70, 32], [s * 138, 30], 31, 24));                    // Beine, Schuhe
    p.push(sym([[0, 1388 + at], [76, 1388 + at], [108, 1374 + at], [256, 1348 + at, 1], [270, 1322 + at, 1], [262, 1240], [226, 900], [216, 800], [240, 560], [260, 392, 1], [22, 374, 1], [12, 520], [0, 580]]));   // steifer Mantel, eckige Schultern, Schlitz hinten
    if (Z.greift < 0.5) p.push(...kette([[-262, 1290 + at], [-286, 1010], [-290, 770]], [50, 44, 36]), ellipse(-292, 712, 34, 46, 0, 16));    // freier Arm hängt gerade (fehlt, wenn die Hand in Farbe zugreift)
    p.push(...kette([[262, 1290 + at], [312, 1030], [346, 812]], [50, 44, 36]), kreis(348, 800, 40, 16));                                    // der andere Arm hält den Stock
    p.push(strich([[348, 850], [352, 6]], 22, 5), kreis(348, 862, 27, 16));                                                                   // gerader Stock mit Knauf
    p.push(kurve([[-84, 1372 + at, 1], [84, 1372 + at, 1], [90, 1452 + at, 1], [56, 1420 + at], [-56, 1420 + at], [-90, 1452 + at, 1]]));    // hoher steifer Kragen
    p.push(ellipse(0, 1474 + at, 93, 100, 0, 28), ellipse(-97, 1470 + at, 15, 26, 0, 10), ellipse(97, 1470 + at, 15, 26, 0, 10));            // Hinterkopf, Ohren
    p.push(kurve([[-180, 1546 + at], [0, 1540 + at], [180, 1546 + at], [190, 1566 + at], [172, 1582 + at], [0, 1576 + at], [-172, 1582 + at], [-190, 1566 + at]]));   // Krempe
    p.push(sym([[0, 1816 + at], [119, 1813 + at, 1], [108, 1700 + at], [104, 1572 + at, 1], [0, 1568 + at]]));                                // hoher Zylinder, oben leicht weiter
    male(T, p, { ...S, M });
    fig.pt = { fuss: { p: M([0, 0]), a: 0 }, kopf: { p: M([0, 1474]), a: 0 }, oben: { p: M([0, 1816]), a: 0 }, stock: { p: M([352, 0]), a: 0 }, schulter_frei: { p: M([-236, 1290]), a: 0 }, schulter_stock: { p: M([262, 1300]), a: 0 } };
  });
}
/** Farbsätze der Hand (h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz), aus dem Steckbrief 11.2 */
export const HAND_FARBEN = {
  hand: { h: 0xf4d6c0, s: 0xcf9a79, r: 0xe2b89c, l: 0x94604a, g: 0xfae4d2 }, aermel: { h: 0x2e2a52, s: 0x1e1b36, r: 0x565a80, l: 0x6e7298, g: 0x9694a8 },
  manschette: { h: 0xfbfaf5, s: 0xc2c8d8, r: 0xe2e5ee, l: 0x8088a0, g: 0xffffff }, gold: { h: 0xf3c93c, s: 0xa8761c, r: 0xd4a82e, l: 0x6e4a10, g: 0xfff0a0 },
};
function vaterhand(stil, o) {
  const Z = { hand: 1, rot: 0, laenge: o.aermel ?? 900 }, C = HAND_FARBEN, seite = o.seite === -1 ? -1 : 1, aB = o.armBreite ?? 62;
  const fig0 = huelle(stil, 'vaterhand', o, Z, (T, Z, fig) => {
    const L = Math.max(120, Z.laenge), g = ease(Z.hand), M = ([x, y]) => dreh([seite * x, y], Z.rot ?? 0), m = (p) => p.map(M);
    const F = (p, f, k = {}) => T.form([m(p)], f, { kontur: 4.5, d: 7, schraff: false, ...k });
    // Ärmel (dunkelblau) mit Aufschlag und Goldknopf
    const ae = F(kurve([[176, -66, 1], [176 + L, -84, 1], [176 + L, 84, 1], [176, 66, 1]]), C.aermel, { kontur: 5, d: 12, schraff: true });
    for (const [x0, y0, x1, y1] of [[300, 40, 460, 58], [380, -10, 600, -34], [520, 30, 760, 50], [640, -50, 860, -62]]) T.linie(m([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 + 8], [x1, y1]]), 6, C.aermel.l, { ref: ae, a: 0.2, e: 0.2 });
    F(kurve([[168, -74, 1], [232, -76, 1], [232, 76, 1], [168, 74, 1]]), C.aermel, { kontur: 5, d: 8 });
    F(kreis(200, -40, 12, 16), C.gold, { kontur: 3.5, d: 4 }); T._poly(m(kreis(197, -37, 4, 8)), C.gold.g);
    // Rüschen-Manschette (weiß): zwei Reihen Bögen
    const ruesche = (x0, x1, n, amp) => { const p = [[x1, -72, 1], [x1, 72, 1]]; for (let i = 0; i <= n; i++) { const y = 76 - 152 * i / n; p.push([x0 + (i % 2 ? -amp : amp * 0.4), y]); } return kurve(p); };
    const r1 = F(ruesche(138, 190, 8, 13), C.manschette, { d: 6 }), r2 = F(ruesche(112, 162, 10, 11), C.manschette, { d: 6 });
    for (let i = 0; i < 5; i++) { const y = -52 + i * 26; T.linie(m([[150 + (i % 2) * 6, y], [182, y + 3]]), 3, C.manschette.l, { ref: r1, a: 0.3, e: 0.2 }); T.linie(m([[122 + (i % 2) * 5, y + 12], [152, y + 14]]), 3, C.manschette.l, { ref: r2, a: 0.3, e: 0.2 }); }
    // Daumen (oben), dann vier Finger, dann der Handrücken darüber
    const ende = -aB / 2 - 4, sp = 1 + 0.22 * (1 - g);
    T.form([kapsel(M([84, 50]), M([mix(40, 22, g), mix(96, 72, g)]), 21, 15)], C.hand, { kontur: 4.5, d: 6, schraff: false });   // Daumen: nur der Ansatz, er greift unter den Arm
    const FI = [[38, 13.5, 80], [13, 14, 90], [-12, 13.5, 82], [-36, 12, 62]];
    for (const [i, [y, r, len]] of FI.entries()) {
      const x1 = mix(22 - len, ende, g), y0 = y, y1 = y * sp + mix(0, (1.5 - i) * 3, g), a = M([26, y0]), b = M([x1, y1]);
      const fr = T.form([kapsel(a, b, r, r * mix(0.86, 0.96, g))], C.hand, { kontur: 4.5, d: 5, schraff: false });
      const kx = mix(22 - len * 0.5, mix(22, ende, 0.52), g);                                                    // Falte am mittleren Gelenk
      T.linie([M([kx, y1 * 0.6 + y0 * 0.4 + r * 0.7]), M([kx - 3, y1 * 0.6 + y0 * 0.4]), M([kx, y1 * 0.6 + y0 * 0.4 - r * 0.7])], 2.6, C.hand.l, { ref: fr, a: 0.3, e: 0.3 });
      if (g > 0.5) T.fleck(fr, [M([x1 - r, y1 - r]), M([x1 + 9, y1 - r]), M([x1 + 5, y1]), M([x1 + 9, y1 + r]), M([x1 - r, y1 + r])], C.hand.s);   // die Fingerkuppe taucht hinter den Arm
      if (i === 2) {                                                                                             // goldener Ring am Ringfinger
        const rx = mix(22 - len * 0.26, 4, g), ry = mix(y0, y1, 0.3), rg = T.form([kurve([M([rx - 7, ry - r - 2]), M([rx + 7, ry - r - 2]), M([rx + 8, ry + r + 2]), M([rx - 6, ry + r + 2])].map((q) => [...q, 1]))], C.gold, { kontur: 3.5, d: 3, schraff: false });
        T.linie([M([rx - 2, ry + r - 3]), M([rx - 1, ry + 2])], 3, C.gold.g, { ref: rg, a: 0.6, e: 0.3 });
      }
    }
    const hr = F(kurve([[16, -2], [22, -48], [68, -56], [122, -48], [130, 0], [124, 44], [70, 54], [24, 50]]), C.hand, { d: 9 });
    for (const [y] of FI) T.linie(m([[24, y + 9], [34, y], [24, y - 9]]), 3, C.hand.l, { ref: hr, a: 0.3, e: 0.3 });                     // Knöchel
    for (const y of [26, 2, -22]) T.linie(m([[46, y], [100, y * 0.55]]), 2.6, C.hand.s, { ref: hr, a: 0.2, e: 0.2 });                  // Sehnen
    fig.pt = { griff: { p: M([0, 0]), a: Z.rot ?? 0 }, gelenk: { p: M([128, 0]), a: Z.rot ?? 0 }, aermel_ende: { p: M([176 + L, 0]), a: Z.rot ?? 0 } };
  });
  /** Hand an den Griffpunkt setzen, Ärmel zeigt zur Schulter (beides Weltpunkte). Setzt Ort, Drehung und Ärmellänge. Danach aktualisiere(). */
  fig0.richte = (griff, schulter) => {
    const ms = Math.abs(fig0.wurzel.scale.x) || 1, d = [schulter[0] - griff[0], schulter[1] - griff[1]];
    fig0.wurzel.position.set(griff[0], griff[1], 0); Z.rot = Math.atan2(d[1], d[0]) - (seite === -1 ? Math.PI : 0); Z.laenge = Math.hypot(d[0], d[1]) / ms - 176;
    return fig0;
  };
  return fig0;
}

// =====================================================================================================================
//  SCHATTENWAND F02  (Thatch und Teach) · B05 (ruhige Piraten)
// =====================================================================================================================
const WAND = { farbe: 0x1a1622, deck: 0.8, saum: 15, saumDeck: 0.35 };
/** Bein mit Stulpenstiefel (s = ±1): Hüfte, Knie, Stiefel, Fuß. b = Breite (1 = Thatch). */
const beinStiefel = (s, b = 1, huefte = 800) => [
  kapsel([s * 88 * b, huefte], [s * 96 * b, 330], 84 * b, 62 * b), kapsel([s * 100 * b, 300], [s * 104 * b, 80], 70 * b, 62 * b),
  kurve([[s * 24 * b, 262, 1], [s * 182 * b, 262, 1], [s * 186 * b, 312, 1], [s * 20 * b, 312, 1]]), kapsel([s * 108 * b, 36], [s * 204 * b, 31], 38 * b, 28 * b),
];
const faust = (x, y, r) => ellipse(x, y, r * 0.9, r * 1.12, 0, 16);
function thatch(stil, o) {
  const Z = { arm: 1, frucht: 1, schwank: 0, wind: 0 }, S = opt(o, { ...WAND, nr: 1, ordnung: 40 });
  return huelle(stil, 'thatch', o, Z, (T, Z, fig) => {
    const M = schwankM(kl(Z.schwank, -1, 1)), k = ease(Z.arm), w = kl(Z.wind, -1, 1) * 12, p = [];
    for (const s of [-1, 1]) p.push(...beinStiefel(s));                                                     // Hose, Stiefel mit Stulpe, Fuß
    p.push(sym([[0, 1422], [60, 1418], [150, 1394], [214, 1340], [208, 1200], [178, 1000], [166, 822, 1], [0, 812]]));   // Kochjacke: breite Schultern, schmale Hüfte
    p.push(kurve([[-46, 1380, 1], [46, 1380, 1], [44, 1446], [-44, 1446]]));                                // Hals
    p.push(sym([[0, 1600], [70, 1590], [94, 1530], [92, 1462], [66, 1410], [0, 1388]]), ellipse(-97, 1500, 15, 25, 0, 10), ellipse(97, 1500, 15, 25, 0, 10));   // Kopf mit kräftigem Kinn, Ohren
    p.push(kurve([[-96, 1580], [-124, 1640], [-120 + w * 0.5, 1712], [-70 + w, 1752], [10 + w, 1757], [90 + w, 1744], [132 + w * 0.5, 1700], [130, 1630], [100, 1576], [0, 1566]]));   // große runde Haartolle, breiter als der Kopf
    p.push(...kette([[208, 1338], [334, 1108], [190, 916]], [52, 45, 38]), faust(184, 902, 44));            // Arm rechts im Bild: Faust in der Hüfte
    const A = armMix([-208, 1338], [[250, -106], [70, -160]], [[230, -147], [276, 85]], k);                // Arm links im Bild hält die Frucht neben dem Kopf
    p.push(...kette([[-208, 1338], A.e, A.h], [52, 45, 38]), faust(A.h[0], A.h[1] + 8, 42));
    const fr = [A.h[0] - 2, A.h[1] + 108];
    if (Z.frucht > 0.5) {                                                                                   // runde Frucht mit Stiel und Blatt
      p.push(kurve([[fr[0], fr[1] - 80], [fr[0] - 62, fr[1] - 56], [fr[0] - 82, fr[1] + 4], [fr[0] - 58, fr[1] + 60], [fr[0], fr[1] + 70], [fr[0] + 58, fr[1] + 60], [fr[0] + 82, fr[1] + 4], [fr[0] + 62, fr[1] - 56]]));
      p.push(strich([[fr[0], fr[1] + 62], [fr[0] + 6, fr[1] + 104], [fr[0] + 30, fr[1] + 128], [fr[0] + 54, fr[1] + 118]], 15, 5), kurve([[fr[0] + 4, fr[1] + 92], [fr[0] - 52, fr[1] + 128, 1], [fr[0] - 14, fr[1] + 82]]));
    }
    male(T, p, { ...S, M });
    fig.pt = { fuss: { p: [0, 0], a: 0 }, kopf: { p: M([0, 1500]), a: 0 }, oben: { p: M([0, 1757]), a: 0 }, hand: { p: M(A.h), a: 0 }, frucht: { p: M(fr), a: 0 } };
  });
}
function teach(stil, o) {
  const ruder = !!o.ruder, Z = { nah: 0.62, schwank: 0, zug: 0 }, S = opt(o, { ...WAND, nr: 2, ordnung: 0, ...(ruder ? { deck: 1, saum: 0 } : {}) });
  return huelle(stil, 'teach', o, Z, (T, Z, fig) => {
    const n = kl(Z.nah), f = ruder ? 1 : mix(0.55, 1.5, n), y0 = ruder ? -820 : 0, M0 = schwankM(ruder ? 0 : kl(Z.schwank, -1, 1), f), M = ([x, y]) => M0([x, y + y0]), p = [];
    if (!ruder) {
      for (const s of [-1, 1]) p.push(...beinStiefel(s, 1.24, 780));                                        // kurze dicke Beine in Stiefeln
      const ab = 30 * n;                                                                                    // kommt er nah, stehen die Arme etwas vom Körper ab (er lauert). Kein Schlag.
      // ein Stück: runde Schultern ohne Hals, Fass-Körper, schwere Arme mit großen Händen
      p.push(sym([[0, 1476], [140, 1502], [250, 1494], [338 + ab * 0.4, 1440], [406 + ab, 1300], [434 + ab * 1.3, 1100], [430 + ab * 1.5, 940], [424 + ab * 1.5, 800], [398 + ab * 1.5, 716], [346 + ab * 1.5, 700],
        [300 + ab * 1.4, 736], [286 + ab * 1.2, 810], [262, 790], [236, 744], [150, 716], [0, 710]]));
      p.push(kurve([[-284, 770, 1], [-186, 770, 1], [-194, 612], [-240, 596, 1], [-276, 622]]));           // Zipfel der Schärpe
    } else p.push(sym([[0, 1476], [140, 1502], [250, 1494], [330, 1430], [318, 1100], [280, 860], [150, 802], [0, 792]]));
    // Kopf: glattes Kopftuch oben, wirre Locken an den Seiten und im Nacken, Knoten mit zwei Zipfeln rechts im Bild
    p.push(ellipse(0, 1648, 166, 172, 0, 30));
    for (let a = 152; a <= 390; a += 21.6) { const w = a * Math.PI / 180; p.push(kreis(170 * Math.cos(w), 1628 + 160 * Math.sin(w), 47 + 7 * Math.sin(a * 0.7), 14)); }
    p.push(kreis(184, 1730, 38, 14), kurve([[180, 1716], [224, 1738], [276, 1676], [272, 1590, 1], [240, 1650], [226, 1606, 1], [196, 1676]]));
    if (ruder) {                                                                                            // im Ruderboot: beide Hände vorn an den Rudern (die Ruder selbst zeichnet das Boot; ruder: 'eigen' zeichnet sie hier)
      const z = Math.sin(kl(Z.zug) * Math.PI * 2);
      for (const s of [-1, 1]) {
        const h = [s * (236 + 34 * z), 1010 + 16 * z], bl = [s * (1010 - 60 * z), 560 + 110 * z];
        p.push(...kette([[s * 280, 1400], [s * 404, 1168], h], [100, 78, 56]), faust(h[0], h[1], 60));
        if (o.ruder === 'eigen') p.push(strich([[s * 150, 1040 + 30 * z], bl], 26, 5), ellipse(bl[0] + s * 70, bl[1] - 30, 120, 40, -s * 0.42, 16));
      }
    }
    male(T, p, { ...S, M });
    fig.pt = { fuss: { p: [0, 0], a: 0 }, kopf: { p: M([0, 1640]), a: 0 }, oben: { p: M([0, 1820]), a: 0 }, sitz: { p: M([0, 820]), a: 0 } };
  });
}
function pirat(stil, o) {
  const nr = ((o.nr ?? 0) % 3 + 3) % 3, Z = { schwank: 0, atem: 0 }, S = opt({ ...o, nr: undefined }, { ...WAND, nr: 1, ordnung: 40 });
  return huelle(stil, 'pirat' + nr, o, Z, (T, Z, fig) => {
    const M = schwankM(kl(Z.schwank, -1, 1)), at = kl(Z.atem, -1, 1) * 6, p = [];
    let oben = 1700;
    if (nr === 0) {                                                                                         // Anführer: Dreispitz mit Feder, langer Mantel, Schnurrbart-Spitzen
      for (const s of [-1, 1]) p.push(kapsel([s * 82, 700], [s * 86, 100], 60, 52), kapsel([s * 90, 34], [s * 176, 30], 34, 26));
      p.push(sym([[0, 1440 + at], [80, 1436 + at], [236, 1396 + at], [282, 1320 + at], [266, 1000], [292, 560], [306, 404, 1], [150, 392], [60, 412], [0, 404]]));
      p.push(kurve([[-48, 1400 + at, 1], [48, 1400 + at, 1], [46, 1460 + at], [-46, 1460 + at]]), ellipse(0, 1520 + at, 100, 106, 0, 26));
      for (const s of [-1, 1]) p.push(kurve([[s * 40, 1478 + at], [s * 110, 1470 + at], [s * 152, 1508 + at, 1], [s * 104, 1492 + at], [s * 40, 1496 + at]]));
      p.push(kurve([[-250, 1640 + at, 1], [-160, 1604 + at], [0, 1596 + at], [160, 1604 + at], [250, 1640 + at, 1], [176, 1650 + at], [120, 1700 + at], [70, 1742 + at], [0, 1752 + at], [-70, 1742 + at], [-120, 1700 + at], [-176, 1650 + at]]));
      p.push(kurve([[70, 1730 + at], [104, 1840 + at], [170, 1950 + at], [236, 2006 + at, 1], [208, 1900 + at], [150, 1800 + at], [118, 1716 + at]]));
      oben = 2006;
    } else if (nr === 1) {                                                                                  // Glatzkopf: massig, breite Schultern, Arme stehen ab, Vollbart
      for (const s of [-1, 1]) p.push(kapsel([s * 96, 760], [s * 100, 100], 70, 56), kapsel([s * 104, 34], [s * 190, 30], 36, 27));
      p.push(sym([[0, 1420 + at], [96, 1420 + at], [250, 1380 + at], [300, 1300 + at], [262, 1040], [196, 800], [190, 730, 1], [0, 720]]));
      p.push(kurve([[-66, 1380 + at, 1], [66, 1380 + at, 1], [62, 1452 + at], [-62, 1452 + at]]));
      p.push(sym([[0, 1652 + at], [70, 1640 + at], [104, 1570 + at], [106, 1490 + at], [78, 1424 + at], [0, 1396 + at]]), ellipse(-108, 1540 + at, 15, 26, 0, 10), ellipse(108, 1540 + at, 15, 26, 0, 10));
      p.push(...kette([[296, 1300 + at], [372, 1050], [356, 800]], [72, 60, 46]), faust(354, 742, 52));
      p.push(...kette([[-296, 1300 + at], [-362, 1040], [-340, 792]], [72, 60, 46]), faust(-338, 734, 52));
      oben = 1652;
    } else {                                                                                                // Rundlicher mit Zipfelmütze und Bommel
      for (const s of [-1, 1]) p.push(kapsel([s * 100, 720], [s * 102, 100], 72, 56), kapsel([s * 106, 34], [s * 190, 30], 36, 27));
      p.push(sym([[0, 1370 + at], [90, 1368 + at], [222, 1330 + at], [286, 1180], [300, 960], [262, 760], [150, 690], [0, 684]]));
      p.push(...kette([[240, 1300 + at], [330, 1060], [318, 830]], [66, 56, 44]), faust(316, 776, 48));
      p.push(...kette([[-240, 1300 + at], [-336, 1070], [-330, 838]], [66, 56, 44]), faust(-330, 784, 48));
      p.push(ellipse(0, 1466 + at, 112, 108, 0, 26));
      p.push(kurve([[-112, 1530 + at, 1], [112, 1530 + at, 1], [112, 1580 + at], [96, 1650 + at], [150, 1720 + at], [222, 1716 + at, 1], [150, 1750 + at], [60, 1700 + at], [-40, 1640 + at], [-108, 1590 + at]]), kreis(236, 1716 + at, 30, 14));
      oben = 1750;
    }
    male(T, p, { ...S, M });
    fig.pt = { fuss: { p: [0, 0], a: 0 }, kopf: { p: M([0, 1500]), a: 0 }, oben: { p: M([0, oben]), a: 0 } };
  });
}

// =====================================================================================================================
//  ACE VON HINTEN  (E03): Hut mit breiter Krempe, Stachelhaar bis zum Nacken, breite Schultern, schmale Hüfte, knielange Shorts, Stiefel
// =====================================================================================================================
function aceRuecken(stil, o) {
  const Z = { kopf: 0, wind: 0, atem: 0 }, S = opt(o, { farbe: 0x1a1622, deck: 1, nr: 1, ordnung: 40 });   // deckend (vorher 0,965: Mast und Reling schienen durch)
  return huelle(stil, 'ace_ruecken', o, Z, (T, Z, fig) => {
    const kp = ease(Z.kopf), w = kl(Z.wind, -1, 1), at = kl(Z.atem, -1, 1) * 4, p = [];
    for (const s of [-1, 1]) p.push(kapsel([s * 84, 470], [s * 82, 62], 60, 48), kapsel([s * 66, 33], [s * 158, 30], 33, 27));     // Wade im Stiefel, Fuß
    const hw = w * 10;
    p.push(kurve([[-114, 932, 1], [114, 932, 1], [148, 760], [160 + hw, 442], [156 + hw, 418, 1], [24 + hw * 0.5, 418, 1], [16, 640], [0, 738], [-16, 640], [-24 + hw * 0.5, 418, 1], [-156 + hw, 418, 1], [-160 + hw, 442], [-148, 760]]));   // knielange weite Shorts
    p.push(sym([[0, 1264 + at], [60, 1264 + at], [150, 1252 + at], [214, 1216 + at], [198, 1120], [132, 962], [114, 922, 1], [0, 916]]));   // Rücken: breite Schultern, schmale Hüfte
    p.push(...kette([[188, 1188 + at], [272, 980], [200, 774]], [56, 48, 38]), faust(198, 738, 40));       // Arme leicht angewinkelt, Fäuste locker (nicht spiegelgleich)
    p.push(...kette([[-188, 1188 + at], [-266, 990], [-206, 784]], [56, 48, 38]), faust(-206, 748, 40));
    const ky = at + 12 * kp;                                                                                 // Kopf hebt sich: Kopf, Haar und Hut rücken hoch, die Krempe senkt sich hinten
    p.push(kurve([[-42, 1240 + at, 1], [42, 1240 + at, 1], [40, 1330 + ky], [-40, 1330 + ky]]), ellipse(0, 1400 + ky, 98, 94, 0, 24));
    const sp = (x, y, i) => [x + w * 14 * (1 + 0.4 * Math.sin(i * 1.9)), y + ky, 1];                           // Haarspitzen wehen
    p.push(kurve([[-140, 1500 + ky], sp(-194, 1470, 0), [-138, 1450 + ky], sp(-188, 1408, 1), [-128, 1400 + ky], sp(-164, 1346, 2), [-106, 1356 + ky], sp(-112, 1302, 3), [-58, 1336 + ky], sp(-40, 1292, 4), [0, 1334 + ky], sp(46, 1292, 5),
      [62, 1338 + ky], sp(114, 1304, 6), [110, 1358 + ky], sp(166, 1350, 7), [132, 1402 + ky], sp(190, 1410, 8), [142, 1452 + ky], sp(196, 1472, 9), [140, 1502 + ky], [0, 1530 + ky]]));
    const hy = ky + 6 * kp, ku = 26 * kp;
    p.push(kurve([[-282, 1572 + hy, 1], [-190, 1504 + hy - ku * 0.4], [0, 1478 + hy - ku], [190, 1504 + hy - ku * 0.4], [282, 1572 + hy, 1], [204, 1558 + hy], [0, 1544 + hy], [-204, 1558 + hy]]));   // breite Krempe, die Enden hochgebogen
    p.push(kurve([[-126, 1536 + hy, 1], [-136, 1620 + hy], [-118, 1692 + hy - 10 * kp], [-64, 1714 + hy - 12 * kp], [-4, 1684 + hy - 12 * kp], [58, 1714 + hy - 12 * kp], [110, 1692 + hy - 10 * kp], [124, 1620 + hy], [118, 1536 + hy, 1]]));   // Krone mit Delle
    male(T, p, S);
    fig.pt = { fuss: { p: [0, 0], a: 0 }, kopf: { p: [0, 1400 + ky], a: 0 }, oben: { p: [0, 1714 + hy], a: 0 }, ruecken: { p: [0, 1100], a: 0 }, hand_R: { p: [198, 738], a: 0 }, hand_L: { p: [-206, 748], a: 0 } };
  });
}

// =====================================================================================================================
//  EINGANG
// =====================================================================================================================
const BAU = { roger: (st, o) => wolkenSchatten(st, 'roger', o), whitebeard: (st, o) => wolkenSchatten(st, 'whitebeard', o), marinechef, vater, vaterhand, thatch, teach, ace_ruecken: aceRuecken, pirat };
export const WER = Object.keys(BAU);
/** Höhe und Breite der Schatten bei massstab 1 (zum Planen der Einstellungen). hoehe = vom Ursprung bis oben, bei Wolken die ganze Höhe. */
export const MASSE = {
  roger: { breite: 900, hoehe: 1100, ursprung: 'mitte' }, whitebeard: { breite: 900, hoehe: 1100, ursprung: 'mitte' },
  marinechef: { breite: 1300, hoehe: 2442, kappe: 2301, ursprung: 'fuss' }, vater: { breite: 760, hoehe: 1816, scheitel: 1530, ursprung: 'fuss' },
  vaterhand: { breite: 104, laenge: 1076, ursprung: 'griff' }, thatch: { breite: 800, hoehe: 1757, scheitel: 1600, ursprung: 'fuss' },
  teach: { breite: 900, hoehe: 1820, ursprung: 'fuss' }, ace_ruecken: { breite: 560, hoehe: 1714, krempe: 1548, ursprung: 'fuss' },
  pirat: { breite: 800, hoehe: [2006, 1652, 1750], ursprung: 'fuss' },
};
/**
 * Schatten bauen (wie ein Ding): erstelleSchatten(stil, { wer, x, y, massstab, farbe, deckkraft, … }) → { wurzel, zustand, aktualisiere(), punkte(), wer }.
 * Alle Optionen und Zustände stehen im Kopf der Datei.
 */
export function erstelleSchatten(stil, o = {}) {
  const bau = BAU[o.wer];
  if (!bau) throw new Error('schatten_plus: wer fehlt oder ist unbekannt: ' + o.wer + ' (möglich: ' + WER.join(', ') + ')');
  const s = bau(stil, o);
  s.aktualisiere();
  return s;
}
/**
 * Im Film: Schatten bauen und gleich auf eine Ebene der Bühne legen.
 *   const s = setzeSchatten(b, { wer: 'roger', massstab: 0.62, ebene: 5, parallaxe: 0.14, zeit: 'abend' });
 * ebene: Standard 27 (Schattenwand; frei zwischen Wand und Figuren). Wolkenschatten: Ebene 4 oder 5 (hinter den Möwen des Orts auf Ebene 6), parallaxe wie die Wolken des Orts.
 * Mit parallaxe ≠ 1 sind x, y Punkte dieser Schicht. Bildpunkt → Schichtpunkt je Bild: const p = b.zuWelt(bildX, bildY, parallaxe); s.wurzel.position.set(p[0], p[1], 0);
 * mit: ein anderer Schatten aus setzeSchatten → beide liegen in EINER Gruppe. Haben beide dazu eins: true, verschmelzen sie zu einer Fläche (der große Schatten schluckt den kleinen).
 * Ohne mit ist jeder Schatten für sich: Wo zwei sich überdecken, wird es dunkler (so bleibt der vordere lesbar).
 */
export function setzeSchatten(b, { ebene = 27, parallaxe = 1, mit = null, ...o } = {}) {
  const s = erstelleSchatten(b.stil, o);
  if (mit && mit.halter) { mit.halter.add(s.wurzel); s.halter = mit.halter; ebene = mit.ebene; parallaxe = mit.parallaxe; }
  else { s.halter = new THREE.Group(); s.halter.name = 'schatten_halter'; s.halter.add(s.wurzel); b.ebene(s.halter, ebene, { parallaxe }); }
  s.halter.traverse((q) => { if (q.isGroup) q.renderOrder = ebene; });                 // innere Gruppen brauchen dieselbe Ebene
  s.ebene = ebene; s.parallaxe = parallaxe;
  return s;
}
void TINTE;
