// dinge_ace_plus.js – Dinge für den Film „Aces Leben der Reihe nach“ (aceleben01) im „Stil 3 Tusche Plus“ (25.12.2026).
// Gleiche Bauweise und Bedienung wie dinge_plus.js (dort nichts geändert):
//   erstelle…(stil, { x, y, massstab, …Optionen }) → { wurzel, zustand, aktualisiere(), punkte() }
//   Ursprung (0, 0) = Mitte des Dings, y nach oben, Pixel. 850 px = 1 m. Bewegliches NUR über fig.zustand, danach aktualisiere().
//   punkte().griff = { p, a } = Stelle, an der die Handfläche zupackt. Weitere Punkte je Ding (boden, rand, stiel …).
// Im Film (szenen/hilf_faeden.js und motor/bewegung_plus.js):
//   in baue(b):   const d = ding(b, erstelleDunkleFrucht, { massstab: MS, ebene: 59 });       // Griff liegt im Ursprung von d.halter
//   je Bild:      d.zustand.roll = …; d.neu();   halten(fig, 'R', d.halter, { winkel });        // vor fertig(fig)
//   frei im Bild: d.halter.position.set(x, y, 0)  (mit punkt: 'boden' steht das Ding mit der Unterkante auf y).
// Größe: Die Dinge sind in wahrer Größe gebaut (850 px = 1 m). Im Film also massstab = Maßstab von Ace (Probe: 0,45). Ausnahmen stehen beim Ding.
// Ebene: Ding eine Ebene UNTER der Figur → die Faust liegt davor (Brief, Hut, Rucksack, Frucht). Ding eine Ebene ÜBER der Figur und faust: false →
//        das Ding liegt auf der offenen Hand (Suppenschale, Teller, Trinkschale) oder vor dem Körper (Tuchbündel, Zeitung, Kuchenstück am Mund).
// Aufrecht halten: halten(fig, X, d.halter, { winkel: −fig.punkte()['hand_' + X].a − fig.wurzel.rotation.z }). Probe: film/aceleben01/szenen/_dinge_ace.js.
// Alles frei aus Formen gezeichnet (kein Bild, kein Logo). Je Material 5 Töne: h Grundton, s Schatten, r Rücklicht, l Linie, g Glanz.
//
// D1  erstelleDunkleFrucht   190 breit, 230 hoch mit Stiel. zustand: roll (Winkel; Weg = −roll × 95 × Maßstab), schein 0..1, scheinT (Zeit).
//                            punkte: griff (unten, Handfläche), stiel, boden.
// D2  erstelleKuchen         variante 'stueck' (Standard, 200 breit) | 'teller' (420 breit, Teller mit dem Rest des Kuchens).
//                            zustand: biss 0..3 (es fehlt immer mehr), kruemel 0..1 (Krümel fallen einmal herunter), rot, seite (1 = Spitze links, −1 = Spitze rechts).
//                            punkte: griff (Stück: am Rand hinten · Teller: unter der Mitte), spitze (Stück), rand (Teller), boden.
// D3  erstelleSuppenschale   230 breit, 116 hoch. Option loeffel: true. zustand: fuell 0..1, dampf 0..1, dampfT (Zeit), neigen.
//                            punkte: griff (unten, Schale ruht auf der Handfläche), rand, rand_l, boden, suppe.
// D4  erstelleNetz           Sack 800 breit, 900 hoch, am Tau. Film-Maßstab 0,8, wenn Ace (0,45) darin sitzt (bei 0,5 ist der Sack zu klein für ihn).
//                            Ebenen: 'hinten' < Figur < 'vorn'. Der Haken ist der Griff: halten() mit beiden Schichten oder halter.position = Kranpunkt.
//                            Option schicht: 'hinten' | 'vorn' | 'beide' (Standard). Die Figur sitzt zwischen 'hinten' und 'vorn'.
//                            zustand: last 0..1, schwing (Winkel um den Haken), tropfen 0..1, zeit (für die Tropfen), tauL (Länge des Taus über dem Sack).
//                            punkte: haken (= griff, oben am Tau), knoten (oben am Sack), sitz (Hüfte der Figur), rand, boden.
// D6  erstelleBrief          variante 'siegel' (Standard, gefaltet, rotes Siegel) | 'schlicht' (Sabos Brief, zerknittert, Schrift). 260 × 180.
//                            zustand: brand 0..1 (glimmt am Rand, schrumpft, wird Asche), offen 0..1 (nur 'siegel': Klappe geht auf), rot.
//                            punkte: griff (untere Kante), siegel, mitte.
// D7  erstelleRucksack       Seesack 420 breit, 560 hoch. zustand: offen 0..1 (Klappe), fuell 0..1 (wird voller und höher).
//                            punkte: griff (Schlaufe oben), oeffnung, schulter (Riemen außen), schnalle, boden.
// D8  erstelleAceHut         Aces Hut wie an der Figur (gleiche Zahlen wie in figur_ace_plus.js). 453 breit, 212 hoch (ohne Riemen).
//                            Gleich groß wie auf Aces Kopf bei massstab = Maßstab von Ace × 1,063 (SK der Figur).
//                            zustand: staub 0..1, kipp (Winkel), riemen 0/1 (Kinnriemen mit Rinderschädel liegt lose davor).
//                            punkte: griff (Krempe links), kopf (Sitz auf dem Kopf), boden (tiefster Punkt der Krempe).
// D9  erstelleBluete         rote Blüte, Durchmesser 150 (dieselbe Zeichnung wie in Rouges Haar: hibiskus aus figur_rouge_plus.js).
//                            Gleich groß wie in Rouges Haar bei massstab = Maßstab von Rouge × 0,79. Option blatt: true (grünes Blatt am Ansatz).
//                            zustand: dreh (Winkel), welk 0..1, flach 0..1 (liegt am Boden, von schräg oben gesehen). punkte: griff (Ansatz), boden.
// Kleinteile:
//     erstelleTuchbuendel    470 breit, 290 hoch. Kleines schlafendes Gesicht (gesicht: false = nur Stoff). zustand: faust 0..1 (kleine Faust kommt oben heraus), wackel (Phase), rot.
//                            punkte: griff (unten Mitte, liegt auf dem Unterarm), faust, kopfende, mitte.
//     erstelleSprechSchnecke 330 breit, 300 hoch. zustand: mund 0..1, lid 0..1, blick [x, y], wippen (Phase der Augenstiele),
//                            hoerer null (liegt auf) | [x, y] (Hörer an diesem Punkt, Kabel dorthin), hoererW (Winkel des Hörers).
//                            punkte: griff = boden (unten Mitte), hoerer, mund, auge.
//     erstelleTrinkschale    Whitebeards große rote Schale, 560 breit, 232 hoch (gleich groß wie in seiner Hand bei massstab = sein Maßstab).
//                            zustand: fuell 0..1, neigen (Winkel). punkte: griff = boden (unter dem Fuß), rand, rand_l, mitte.
//     erstelleDecke          Wolldecke um die Schultern. Ursprung = Nacken der Figur. Option schicht: 'hinten' | 'vorn' | 'beide'.
//                            zustand: schulter (halbe Schulterbreite, 190), laenge (640), zu 0..1 (vorn enger gezogen), nass 0..1, zeit, wind.
//                            punkte: griff (Nacken), fass (hier hält die Faust die Decke zu), saum, schulter_L, schulter_R.
//     erstelleAceZeitung     Zeitung mit Aces Steckbrief (520 × 680), variante 'zeitung' (Standard) | 'steckbrief' (nur das Blatt, 380 × 460).
//                            zustand: rot. punkte: griff, griff2, mitte, steckbrief.
import { kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel as kapsel0, strich, tropfen } from './form2d.js';
import { satz, huelle, rot } from './wesen_plus.js';
import { schrift } from './hilf_mensch_plus.js';
import { fs, mx } from './hilf_brueder_plus.js';
import { hibiskus, FARBEN as ROUGE } from './figur_rouge_plus.js';
import { F as ACE } from './figur_ace_plus.js';

const kapsel = (a, b, r1, r2 = r1) => kapsel0(a, b, r1, r2, 12);
const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mi = (a, b, k) => a + (b - a) * k;
const al = (a) => Math.round(kl(a) * 25) / 25;                                   // Deckkraft in festen Stufen (wenige Materialien)
const zuf = (i, seed = 1) => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Punkte abbilden, harte Ecken ([x, y, 1]) bleiben hart */
const mit = (f) => (pts) => pts.map(([x, y, e]) => { const q = f([x, y]); return e ? [q[0], q[1], 1] : [q[0], q[1]]; });
const eck = (pts) => pts.map(([x, y]) => [x, y, 1]);
const bogen = (cx, cy, rx, ry, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const spirale = (T, ref, c, r, turns, farbe, w, a0 = 0) => { const p = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = a0 + t * turns * Math.PI * 2, rr = r * t; p.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); } T.linie(p, w, farbe, { ref, a: 0.5, e: 0.4, n: 2 }); };
/** Flamme am Rand eines brennenden Papiers */
const flaemmchen = (T, p, h, lehn = 0) => {
  const fl = (b, hh) => kurve([[p[0], p[1] - b * 0.5], [p[0] - b, p[1] + hh * 0.18], [p[0] - b * 0.62, p[1] + hh * 0.56], [p[0] + lehn, p[1] + hh, 1], [p[0] + b * 0.62, p[1] + hh * 0.5], [p[0] + b, p[1] + hh * 0.18]]);
  const ref = T.flaeche([fl(7.5, h)], { farbe: 0xf07a1c, kontur: 2.6, konturFarbe: 0x8a2c08 });
  T.clip(ref, fl(4.4, h * 0.66), 0xffd24a);
};

// =====================================================================================================================================
//  D1  DUNKLE FRUCHT  (F02: Thatch hält sie hoch, dann rollt sie über die Planken)
// =====================================================================================================================================
const DF = satz(0x4a2a6a, { s: 0x24143a, r: 0x6a4a8e, l: 0x9a82c0, g: 0xb09ad8 }), DSTIEL = satz(0x5a7a3a, { s: 0x34491f, r: 0x4a6630, l: 0x1f2c12, g: 0x9ab874 });
const LAPPEN = [[-46, 50, 0.92], [0, 58, 1], [46, 50, 0.92], [-70, 8, 0.95], [-24, 14, 1.05], [24, 14, 1.05], [70, 8, 0.95], [-50, -34, 1], [0, -30, 1.1], [50, -34, 1], [-25, -68, 0.95], [25, -68, 0.95]];
export function erstelleDunkleFrucht(stil, o = {}) {
  const Z = { roll: 0, schein: 0, scheinT: 0 };
  return huelle(stil, 'dunklefrucht', o, Z, (T, Z, fig) => {
    const r = (p) => rot(p, Z.roll), R = mit(r), k = kl(Z.schein);
    if (k > 0.02) {                                                              // dunkler violetter Hof (kein Leuchten)
      for (const [rr, f, a] of [[176, 0x6a3fa0, 0.2], [146, 0x4a2a7a, 0.3], [120, 0x2a1250, 0.42]]) T.clip(0, ellipse(0, -4, rr * (0.86 + 0.14 * k), rr * (0.86 + 0.14 * k), 0, 36), f, { alpha: al(a * k) });
      for (let i = 0; i < 9; i++) {                                              // Fetzen, die langsam um die Frucht ziehen
        const a = i * 0.698 + Z.scheinT * 0.5, l = 46 + 22 * Math.sin(Z.scheinT * 1.7 + i * 2.1), c = Math.cos(a), s = Math.sin(a);
        T.linie([[c * 100, s * 100 - 4], [c * (112 + l * 0.5) - s * 16, s * (112 + l * 0.5) + c * 16 - 4], [c * (118 + l) - s * 34, s * (118 + l) + c * 34 - 4]], 15, 0x2e1458, { a: 0.9, e: 0.1, alpha: al(0.72 * k) });
      }
    }
    const st = T.form([kurve(R([[-9, 84, 1], [-13, 112], [-4, 132], [12, 138], [24, 128], [17, 120], [8, 122], [5, 108], [9, 84, 1]]))], DSTIEL, { kontur: 4.4, d: 4, schraff: false });   // Stiel
    T.linie(R([[-4, 92], [-6, 112], [2, 126]]), 2.4, DSTIEL.g, { ref: st });
    const koerper = T.form([kurve(R(ellipse(0, -6, 84, 86, 0, 16)))], DF, { kontur: 6, d: 10 });
    LAPPEN.forEach(([x, y, s], i) => {                                           // Knollen wie Schuppen: die unteren liegen über den oberen, die Spitze zeigt nach oben außen
      const w = -x * 0.0065, m = (p) => { const q = rot([p[0] * s, p[1] * s], w); return r([x + q[0], y + q[1]]); };
      const ref = T.form([kurve([[0, 35], [-15, 15], [-24, -7], [-15, -26], [0, -31], [15, -26], [24, -7], [15, 15]].map(m))], DF, { kontur: 4.4, d: 6, schraff: false });
      spirale(T, ref, m([0, -6]), 14 * s, 1.7, DF.l, 3, i * 1.3);
      T.linie([m([-13, 6]), m([-16, -8]), m([-11, -18])], 3.4, DF.g, { ref, a: 0.3, e: 0.3 });
    });
    void koerper;
    fig.pt = { griff: { p: [0, -62], a: 0 }, stiel: { p: r([14, 134]), a: Z.roll }, boden: { p: [0, Math.min(-96, ...[[-4, 135], [12, 141], [26, 128]].map((q) => r(q)[1]))], a: 0 }, mitte: { p: [0, 0], a: 0 } };
  });
}

// =====================================================================================================================================
//  D2  KUCHEN  (F01: Teach isst. 'stueck' in der einen Hand, 'teller' mit dem Rest in der anderen)
// =====================================================================================================================================
const TEIG = satz(0xd9a55a, { s: 0xa8742c, r: 0xc28f44, l: 0x6e4a1c, g: 0xf6dca0 }), KRUSTE = satz(0xa8742c, { s: 0x6e4514, r: 0x8e601f, l: 0x3e2608, g: 0xdcae62 });
const FUELL = satz(0x9a1c2c, { s: 0x5a0c18, r: 0x7e1624, l: 0x30060c, g: 0xe0606a }), TELLER = satz(0xf1ece0, { s: 0xb4b0bc, r: 0xd8d4cc, l: 0x7c7884, g: 0xffffff });
export function erstelleKuchen(stil, o = {}) {
  const Z = { biss: 0, kruemel: 0, rot: 0, seite: 1 }, variante = o.variante ?? 'stueck';
  return huelle(stil, 'kuchen', o, Z, (T, Z, fig) => {
    const sp = Z.seite < 0 ? -1 : 1, r = (p) => rot([sp * p[0], p[1]], Z.rot), R = mit(r), b = Math.round(kl(Z.biss, 0, 3));
    if (variante === 'teller') {
      // Teller von schräg oben
      const te = T.form([kurve(R(ellipse(0, -34, 210, 54, 0, 20)))], TELLER, { kontur: 5.5, d: 9, schraff: false });
      T.linie(R(bogen(0, -30, 162, 34, Math.PI * 1.05, Math.PI * 1.95, 10)), 2.6, TELLER.l, { ref: te, a: 0.6, e: 0.6 });
      T.linie(R([[-176, -22], [-110, -2], [-30, 8]]), 5, TELLER.g, { ref: te });
      // Rest des Kuchens: runder Kuchen, vorn fehlt ein Keil (wird mit jedem Biss breiter)
      const cx = 0, cy = 30, rx = 150, ry = 40, h = 42, a0 = -2.05, a1 = -1.05 + b * 0.5;
      const seite = T.form([kurve(R([[-rx, cy, 1], [-rx, cy - h, 1], ...bogen(cx, cy - h, rx, ry, Math.PI, Math.PI * 2, 10).slice(1, -1), [rx, cy - h, 1], [rx, cy, 1]]))], KRUSTE, { kontur: 5, d: 8, schraff: false });
      for (let i = -3; i <= 3; i++) T.linie(R([[i * 44, cy - 34 - (1 - (i / 3.6) ** 2) * 36], [i * 44 + 3, cy - 8 - (1 - (i / 3.6) ** 2) * 38]]), 2.2, KRUSTE.l, { ref: seite, a: 0.6, e: 0.6 });
      const oben = T.form([kurve(R(ellipse(cx, cy, rx, ry, 0, 20)))], TEIG, { kontur: 5, d: 7, schraff: false });
      for (let i = -3; i <= 3; i++) {                                           // Gitter aus Teigstreifen, dazwischen Kirschfüllung
        T.linie(R([[i * 40 - 30, cy - 34], [i * 40 + 30, cy + 34]]), 9, FUELL.h, { ref: oben, a: 0.9, e: 0.9, n: 2 });
        T.linie(R([[i * 40 + 30, cy - 34], [i * 40 - 30, cy + 34]]), 9, FUELL.r, { ref: oben, a: 0.9, e: 0.9, n: 2 });
      }
      T.linie(R(bogen(cx, cy, rx - 9, ry - 5, 0, Math.PI * 2, 24)), 9, KRUSTE.r, { ref: oben, a: 1, e: 1, n: 2 });   // Rand aus Teig
      T.linie(R(bogen(cx, cy + 2, rx - 10, ry - 6, Math.PI * 0.6, Math.PI * 1.1, 8)), 4, TEIG.g, { ref: oben });
      // Lücke: Tellerfläche, links und rechts die Schnittflächen mit der roten Füllung
      const pt = (a, dy = 0) => r([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + dy]), c0 = r([cx, cy]), c1 = r([cx, cy - h]);
      const luecke = [c0, ...bogen(cx, cy, rx + 7, ry + 5, a0, a1, 8).map(r), ...bogen(cx, cy - h, rx + 7, ry + 7, a1, a0, 8).map(r)];
      T.clip(0, luecke, TELLER.h);
      for (const a of [a0, a1]) {
        const fl = T.form([[c0, pt(a), pt(a, -h), c1]], FUELL, { kontur: 4.4, d: 5, schraff: false });
        T.linie([mi2(c0, pt(a), 0.04), mi2(c0, pt(a), 0.96)], 6, TEIG.h, { ref: fl, a: 1, e: 1 }); T.linie([mi2(c1, pt(a, -h), 0.04), mi2(c1, pt(a, -h), 0.96)], 7, KRUSTE.h, { ref: fl, a: 1, e: 1 });
        for (const u of [0.3, 0.55, 0.8]) { const q = mi2(mi2(c0, pt(a), u), mi2(c1, pt(a, -h), u), 0.5); T.clip(fl, ellipse(q[0], q[1], 7, 6), FUELL.s); }
      }
      T.linie([c0, c1], 4.4, TINTE, { a: 1, e: 1 });
      kruemel(T, Z, r, [[-30, -40], [40, -52], [90, -36]]);
      fig.pt = { griff: { p: r([0, -90]), a: Z.rot }, rand: { p: r([-210, -34]), a: Z.rot }, boden: { p: r([0, -90]), a: Z.rot }, mitte: { p: r([0, 0]), a: Z.rot } };
      return;
    }
    // Stück: Spitze links, Rand rechts hinten. Bisse nehmen die Spitze weg.
    const Tp = [-100, 4], Fv = [100, -6], Bk = [50, 50], h = 44, xb = [-100, -56, -12, 30][b];
    const yf = (x) => mi(Tp[1], Fv[1], (x - Tp[0]) / (Fv[0] - Tp[0])), yb = (x) => mi(Tp[1], Bk[1], (x - Tp[0]) / (Bk[0] - Tp[0]));
    const vorn = b ? [[xb, yf(xb), 1], [xb + 11, yf(xb) - h * 0.5], [xb, yf(xb) - h + 2, 1]] : [[Tp[0], Tp[1], 1], [Tp[0] + 2, Tp[1] - h + 4, 1]];
    const se = T.form([kurve(R([...vorn, [Fv[0], Fv[1] - h, 1], [Fv[0], Fv[1], 1]]))], FUELL, { kontur: 5, d: 7, schraff: false });   // Seite: Boden, Füllung, Deckel
    T.clip(se, R([[xb - 4, yf(xb) - h - 4], [Fv[0] + 4, Fv[1] - h - 4], [Fv[0] + 4, Fv[1] - h + 9], [xb - 4, yf(xb) - h + 13]]), TEIG.s);
    T.clip(se, R([[xb - 4, yf(xb) + 4], [Fv[0] + 4, Fv[1] + 4], [Fv[0] + 4, Fv[1] - 8], [xb - 4, yf(xb) - 8]]), TEIG.r);
    for (const u of [0.2, 0.42, 0.64, 0.86]) { const x = mi(xb, Fv[0], u); if (x > xb + 14) { const q = r([x, yf(x) - h * 0.5 - 2]); T.clip(se, ellipse(q[0], q[1], 9, 7), FUELL.s); T.clip(se, ellipse(q[0] - 2, q[1] + 2, 3, 2.4), FUELL.g); } }
    const ob = b ? [[xb, yf(xb), 1], [Fv[0], Fv[1], 1], [Bk[0], Bk[1], 1], [xb, yb(xb), 1], [xb + 13, (yf(xb) + yb(xb)) / 2]] : [[Tp[0], Tp[1], 1], [Fv[0], Fv[1], 1], [Bk[0], Bk[1], 1]];
    const de = T.form([kurve(R(ob))], TEIG, { kontur: 5, d: 6, schraff: false });                                                      // Deckel mit Gitter
    for (let i = 0; i < 6; i++) { const x = -70 + i * 30; T.linie(R([[x, yf(x) + 2], [x + 34, yb(x + 34) - 2]]), 4, TEIG.l, { ref: de, a: 0.8, e: 0.8 }); }
    for (let i = 0; i < 4; i++) { const u = 0.25 + i * 0.2; T.linie(R([[mi(Tp[0], Fv[0], u), yf(mi(Tp[0], Fv[0], u)) + 3], [mi(Tp[0], Bk[0], u) + 4, yb(mi(Tp[0], Bk[0], u)) - 3]]), 3, TEIG.s, { ref: de, a: 0.8, e: 0.8 }); }
    T.linie(R([[xb + 20, yb(xb + 20) - 5], [Bk[0] - 12, Bk[1] - 8]]), 4, TEIG.g, { ref: de });
    const ra = T.form([kapsel(r([Bk[0] + 2, Bk[1] + 4]), r([Fv[0] + 5, Fv[1] + 6]), 13, 14), kapsel(r([Fv[0] + 5, Fv[1] + 6]), r([Fv[0] + 4, Fv[1] - h + 8]), 14, 10)], KRUSTE, { kontur: 5, d: 6, schraff: false });   // dicker Rand hinten
    for (let i = 0; i < 4; i++) { const q = mi2([Bk[0] + 2, Bk[1] + 4], [Fv[0] + 5, Fv[1] + 6], 0.15 + i * 0.24); T.linie(R([[q[0] - 8, q[1] - 6], [q[0] + 6, q[1] + 8]]), 3, KRUSTE.l, { ref: ra, a: 0.6, e: 0.6 }); }
    kruemel(T, Z, r, [[xb + 6, yf(xb) - 20], [xb + 20, yf(xb) - 34], [xb + 2, yf(xb) - 8]]);
    fig.pt = { griff: { p: r([78, -14]), a: Z.rot }, spitze: { p: r([xb, yf(xb) - 10]), a: Z.rot }, boden: { p: r([0, -44]), a: Z.rot }, mitte: { p: r([0, 0]), a: Z.rot } };
  });
}
function mi2(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
/** Krümel: zustand.kruemel läuft einmal von 0 nach 1, dabei fallen sie von den Startpunkten herunter und verschwinden. */
function kruemel(T, Z, r, start) {
  const k = kl(Z.kruemel); if (k <= 0.01 || k >= 0.99) return;
  for (let i = 0; i < 7; i++) {
    const kk = kl(k * 1.5 - zuf(i, 3) * 0.5); if (kk <= 0 || kk >= 1) continue;
    const s = start[i % start.length], p = r([s[0] + (zuf(i, 5) - 0.5) * 70 * kk, s[1] + 26 * kk - 190 * kk * kk]), g = 3.4 + 3 * zuf(i, 7);
    T.flaeche([ellipse(p[0], p[1], g, g * 0.8, i, 8)], { farbe: i % 3 ? TEIG.h : KRUSTE.h, kontur: 2 });
  }
}

// =====================================================================================================================================
//  D3  SUPPENSCHALE  (E02: Marco reicht sie Ace)
// =====================================================================================================================================
const HOLZ = satz(0x9a6a3c, { s: 0x5e3c1c, r: 0x82572e, l: 0x341e0a, g: 0xd2a26c }), LOEFFEL = satz(0xc79a5c, { s: 0x8a6230, r: 0xae8448, l: 0x4a3012, g: 0xf0d09a });
export function erstelleSuppenschale(stil, o = {}) {
  const Z = { fuell: 0.85, dampf: 1, dampfT: 0, neigen: 0 }, loeffel = !!o.loeffel;
  return huelle(stil, 'suppenschale', o, Z, (T, Z, fig) => {
    const r = (p) => rot(p, Z.neigen), R = mit(r), f = kl(Z.fuell), cy = 30, rx = 115, ry = 24;
    const innen = T.flaeche([R(ellipse(0, cy, rx, ry, 0, 32))], { farbe: 0x6a4326, kontur: 5.5 });
    T.clip(innen, R(ellipse(4, cy - 7, rx * 0.9, ry * 0.8, 0, 28)), 0x55331c);
    if (f > 0.03) {
      const sy = cy - 15 * (1 - f), srx = rx * (0.72 + 0.2 * f), sry = ry * (0.6 + 0.24 * f);
      T.clip(innen, R(ellipse(0, sy, srx, sry, 0, 28)), 0xd9a04a);
      T.clip(innen, R(ellipse(0, sy - sry * 0.3, srx * 0.86, sry * 0.6, 0, 24)), 0xc48a36);
      for (const [u, v, g, farbe] of [[-0.5, 0.1, 9, 0xe8742a], [0.1, 0.35, 8, 0xf4ecc8], [0.45, -0.1, 9, 0xe8742a], [-0.15, -0.3, 7, 0x6a9a3c], [0.6, 0.3, 6, 0x6a9a3c], [-0.72, -0.25, 6, 0xf4ecc8]]) { const q = r([u * srx, sy + v * sry]); T.clip(innen, ellipse(q[0], q[1], g, g * 0.55, Z.neigen), farbe); }
      T.linie(R(bogen(0, sy, srx * 0.8, sry * 0.66, Math.PI * 0.62, Math.PI * 0.95, 6)), 3.4, 0xf6d48a, { ref: innen });
    }
    if (loeffel) {                                                               // Holzlöffel steckt in der Suppe, der Stiel lehnt hinten rechts über den Rand
      const st = T.form([kapsel(r([34, cy - 4]), r([128, cy + 84]), 9, 7)], LOEFFEL, { kontur: 4.4, d: 4, schraff: false });
      T.linie(R([[44, cy + 10], [118, cy + 78]]), 2.6, LOEFFEL.g, { ref: st });
    }
    const aussen = [[-rx, cy, 1], ...bogen(0, cy, rx, ry, Math.PI, Math.PI * 2, 8).slice(1, -1), [rx, cy, 1], [108, -4], [82, -36], [50, -52, 1], [52, -62, 1], [-52, -62, 1], [-50, -52, 1], [-82, -36], [-108, -4]];
    const sch = T.form([kurve(R(aussen))], HOLZ, { kontur: 5.5, d: 10 });
    T.linie(R([[-100, 2], [-60, -22], [0, -30], [60, -22], [100, 2]]), 2.6, HOLZ.l, { ref: sch, a: 0.5, e: 0.5 });                    // Jahresringe im Holz
    T.linie(R([[-78, -22], [-40, -40], [0, -44], [40, -40], [78, -22]]), 2.2, HOLZ.l, { ref: sch, a: 0.5, e: 0.5 });
    T.linie(R([[-102, 10], [-92, -14], [-70, -34]]), 5, HOLZ.g, { ref: sch });
    T.linie(R(bogen(0, cy, rx - 3, ry - 2, Math.PI * 1.08, Math.PI * 1.92, 10)), 4, HOLZ.g, { ref: sch, a: 0.4, e: 0.4 });             // helle Kante am Rand vorn
    const d = kl(Z.dampf) * (f > 0.03 ? 1 : 0);
    if (d > 0.02) for (let i = 0; i < 3; i++) {                                  // Dampffäden steigen senkrecht (drehen sich nicht mit der Schale)
      const x0 = -44 + i * 44, ph = Z.dampfT * 1.6 + i * 2.1, hub = 150 + 40 * Math.sin(Z.dampfT * 0.9 + i * 1.7), b0 = r([x0, cy + 6]), pts = [];
      for (let j = 0; j <= 7; j++) { const v = j / 7; pts.push([b0[0] + Math.sin(v * 5.2 - ph) * (6 + 16 * v), b0[1] + 14 + v * hub]); }
      T.linie(pts, 13, 0xf4f0e6, { a: 0.2, e: 0.05, alpha: al(0.5 * d), n: 3 });
      T.linie(pts.slice(1, 6), 5, 0xffffff, { a: 0.2, e: 0.1, alpha: al(0.5 * d), n: 3 });
    }
    fig.pt = { griff: { p: r([0, -62]), a: Z.neigen }, rand: { p: r([rx, cy]), a: Z.neigen }, rand_l: { p: r([-rx, cy]), a: Z.neigen }, boden: { p: r([0, -62]), a: Z.neigen }, suppe: { p: r([0, cy]), a: Z.neigen }, mitte: { p: r([0, 0]), a: Z.neigen } };
  });
}

// =====================================================================================================================================
//  D4  NETZ  (E01: Marco zieht Ace heraus. Zwei Schichten, die Figur sitzt dazwischen)
// =====================================================================================================================================
const TAU = { h: 0xb99a5c, s: 0x7a6236, k: 0x5a4526, d: 0x2a2010, g: 0xe0c88c };
export function erstelleNetz(stil, o = {}) {
  const Z = { last: 1, schwing: 0, tropfen: 0, zeit: 0, tauL: 600 }, schicht = o.schicht ?? 'beide';
  return huelle(stil, 'netz', o, Z, (T, Z, fig) => {
    const L = kl(Z.last), B = 400 * (0.44 + 0.56 * L), top = 450, hk = [0, top + Z.tauL];
    const r = (p) => { const q = rot([p[0] - hk[0], p[1] - hk[1]], Z.schwing); return [hk[0] + q[0], hk[1] + q[1]]; };
    const w = (v) => B * Math.max(0, Math.sin(Math.PI * Math.pow(kl(v), 1.55))) ** 0.72;       // halbe Breite des Sacks: oben gerafft, unten bauchig
    const P = (u, v) => r([w(v) * Math.sin(u * Math.PI / 2), top - 900 * v]);
    const rand = (s) => Array.from({ length: 25 }, (_, i) => P(s, 0.01 + 0.99 * i / 24));
    const ST = 0.44, SL = 2.2, NL = Math.ceil((2 + SL) / ST) + 1;                     // Abstand und Schräge der Maschen (grobes Netz)
    const maschen = (u0a, farbe, breite, unter) => {
      for (let fam = 0; fam < 2; fam++) for (let i = 0; i < NL; i++) {
        const u0 = (fam ? -1 : 1) * (-1 - SL + i * ST + u0a), pts = [];                       // Schräglinien u = u0 ± SL · v
        for (let j = 0; j <= 32; j++) { const v = 0.03 + 0.97 * j / 32, u = u0 + (fam ? -1 : 1) * SL * v; if (Math.abs(u) <= 1) pts.push(P(u, v)); }
        if (pts.length < 2) continue;
        if (unter) T.linie(pts, breite + 3.4, TAU.d, { a: 0.9, e: 0.9, n: 2 });
        T.linie(pts, breite, farbe, { a: 0.9, e: 0.9, n: 2 });
      }
    };
    if (schicht !== 'vorn') {                                                    // hintere Wand des Sacks: dunkler, Maschen um eine halbe Masche versetzt
      T.clip(0, [...rand(-1), ...rand(1).reverse()], 0x2c2416, { alpha: 0.24 });
      maschen(ST / 2, TAU.s, 5.5, false);
    }
    if (schicht !== 'hinten') {
      maschen(0, TAU.h, 7, true);
      for (let i = 0; i < NL; i++) for (let j = 0; j < NL; j++) {               // Knoten an den Kreuzungen
        const ua = -1 - SL + i * ST, ub = 1 + SL - j * ST, v = (ub - ua) / (2 * SL), u = (ua + ub) / 2;
        if (v < 0.06 || v > 0.985 || Math.abs(u) > 0.96) continue;
        const q = P(u, v); T.clip(0, ellipse(q[0], q[1], 8, 8, 0, 8), TAU.k);
      }
      for (const s of [-1, 1]) { const pl = rand(s); T.linie(pl, 15, TAU.d, { a: 0.8, e: 0.6, n: 2 }); T.linie(pl, 10, s < 0 ? TAU.g : TAU.h, { a: 0.8, e: 0.6, n: 2 }); }   // Randtau
      // Tau nach oben zum Haken, mit Drall. Oben am Sack ein dicker Knoten.
      const a = r([0, top - 8]), tau = [a, r([3, top + Z.tauL * 0.5]), r(hk)];
      T.linie(tau, 21, TAU.d, { a: 1, e: 1 }); T.linie(tau, 15, TAU.h, { a: 1, e: 1 });
      for (let y = top + 24; y < top + Z.tauL - 10; y += 30) T.linie([r([-7, y - 7]), r([7, y + 7])], 3.4, TAU.s, { a: 1, e: 1 });
      const kn = T.form([kurve([[-34, top - 26], [-40, top + 4], [-26, top + 30], [0, top + 38], [26, top + 30], [40, top + 4], [34, top - 26], [0, top - 36]].map(r))], satz(TAU.h, { s: TAU.s, r: 0xa0844a, l: TAU.k, g: TAU.g }), { kontur: 5, d: 6, schraff: false });
      for (const y of [-12, 4, 20]) T.linie([r([-36, top + y - 4]), r([0, top + y + 4]), r([36, top + y - 4])], 3.4, TAU.k, { ref: kn, a: 0.8, e: 0.8 });
      const tr = kl(Z.tropfen);
      if (tr > 0.02) for (let i = 0; i < Math.round(8 * tr); i++) {              // Wasser tropft unten heraus (fällt senkrecht)
        const ph = (Z.zeit * (1.1 + 0.3 * zuf(i, 2)) + zuf(i, 4)) % 1, s = P(-0.8 + 1.6 * zuf(i, 6), 0.82 + 0.16 * zuf(i, 8));
        T.flaeche([tropfen(s[0], s[1] - 30 - 520 * ph * ph, 30 - 8 * ph, 9)], { farbe: 0xbfe4fb, kontur: 3 });
      }
    }
    fig.pt = { haken: { p: hk, a: 0 }, griff: { p: hk, a: 0 }, knoten: { p: r([0, top]), a: Z.schwing }, sitz: { p: r([0, top - 900 * 0.66]), a: Z.schwing }, rand: { p: P(-1, 0.6), a: Z.schwing }, boden: { p: r([0, top - 900]), a: Z.schwing }, mitte: { p: r([0, 0]), a: Z.schwing } };
  });
}

// =====================================================================================================================================
//  D6  BRIEF  ('siegel': D02, der Bote hält ihn hin, er verbrennt in Aces Hand · 'schlicht': C04, Sabos Brief in Aces Hand)
// =====================================================================================================================================
const PAPIER = satz(0xf4f0e0, { s: 0xb4ac94, r: 0xdcd4bc, l: 0x6a6450, g: 0xffffff }), ASCHE = satz(0x5a5048, { s: 0x2a2420, l: 0x0e0a08 }), SIEGEL = satz(0xb4262a, { s: 0x6a1014, r: 0x921c20, l: 0x3a0608, g: 0xf08078 });
export function erstelleBrief(stil, o = {}) {
  const Z = { brand: 0, offen: 0, rot: 0 }, variante = o.variante ?? 'siegel';
  return huelle(stil, 'brief', o, Z, (T, Z, fig) => {
    const r = (p) => rot(p, Z.rot), R = mit(r), b = kl(Z.brand), sk = 1 - b * 0.62, W = 130 * sk, H = 90 * sk, asche = b > 0.85, schlicht = variante === 'schlicht';
    const wob = (i) => Math.sin(i * 2.3 + 1) * 13 * b + (schlicht ? (zuf(i, 9) - 0.5) * 9 : 0);
    const N = 20, rd = Array.from({ length: N }, (_, i) => { const a = (i + 0.5) / N * 6.2832, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c) / W, Math.abs(s) / H); return r([c * (k + wob(i)), s * (k + wob(i + 5))]); });
    const auf = schlicht ? 0 : kl(Z.offen), tipY = mi(-8, H + 104 * sk, auf);
    const klappe = () => T.form([kurve(R([[-W + 4, H - 3, 1], [W - 4, H - 3, 1], [0, tipY, 1]]))], auf > 0.5 ? satz(PAPIER.r, { s: PAPIER.s, l: PAPIER.l }) : PAPIER, { kontur: 4.4, d: 6, schraff: false });
    if (!schlicht && !asche && auf > 0.5) klappe();                              // offene Klappe steht hinter dem Blatt
    const k = T.form([asche || b > 0.02 || schlicht ? kurve(rd) : kurve(R(eck([[-W, -H], [W, -H], [W, H], [-W, H]])))], asche ? ASCHE : PAPIER, { kontur: 5, d: 8 });
    if (!asche) {
      if (schlicht) {                                                            // Knickfalten und Handschrift
        T.linie(R([[-W, 4], [-W * 0.3, -2], [W * 0.4, 5], [W, -1]]), 2.4, PAPIER.s, { ref: k, a: 1, e: 1 }); T.linie(R([[-3, H], [4, 0], [-2, -H]]), 2.4, PAPIER.s, { ref: k, a: 1, e: 1 });
        T.falte(k, R([[-W * 0.7, H * 0.9], [-W * 0.5, H * 0.3], [-W * 0.74, -H * 0.3]]), 9, PAPIER); T.falte(k, R([[W * 0.5, -H * 0.9], [W * 0.66, -H * 0.3], [W * 0.5, H * 0.2]]), 8, PAPIER);
        for (let i = 0; i < 6; i++) { const y = H * (0.68 - i * 0.26), l = i === 5 ? 0.3 : 0.74 - 0.1 * zuf(i, 4), pts = []; for (let j = 0; j <= 9; j++) pts.push([-W * 0.74 + j / 9 * W * 1.5 * l, y + Math.sin(j * 2.6 + i) * 4.5 * sk]); T.linie(R(pts), 3.2 * sk + 0.6, 0x6c7a96, { ref: k, a: 0.8, e: 0.6, n: 3 }); }
      } else {
        if (auf > 0.3) for (let i = 0; i < 4; i++) T.linie(R([[-W * 0.7, H * (0.5 - i * 0.3)], [W * (0.66 - (i % 2) * 0.2), H * (0.5 - i * 0.3) + 2]]), 3, 0x6c7a96, { ref: k, a: 0.8, e: 0.6 });   // Schrift im offenen Brief
        T.linie(R([[-W, -H], [-W * 0.2, -H * 0.1]]), 2.2, PAPIER.s, { ref: k, a: 1, e: 0.4 }); T.linie(R([[W, -H], [W * 0.2, -H * 0.1]]), 2.2, PAPIER.s, { ref: k, a: 1, e: 0.4 });   // Falz unten
        if (auf <= 0.5) klappe();
        // rundes rotes Wachssiegel an der Spitze der Klappe: Ring, Punkt in der Mitte, vier kleine Punkte außen (frei erfunden, kein Wappen)
        const c = r([0, tipY - 2 * sk]), sr = 31 * sk, si = T.form([kurve(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.2832 + Z.rot, rr = sr * (1 + 0.07 * Math.sin(i * 2.4)); return [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]; }))], SIEGEL, { kontur: 4.4, d: 5, schraff: false });
        T.linie(ellipse(c[0], c[1], sr * 0.62, sr * 0.62, 0, 20).concat([[c[0] + sr * 0.62, c[1]]]), 3 * sk + 0.6, SIEGEL.s, { ref: si, a: 1, e: 1, n: 2 });
        T.clip(si, ellipse(c[0], c[1], sr * 0.2, sr * 0.2, 0, 10), SIEGEL.s);
        for (let i = 0; i < 4; i++) { const a = i * 1.5708 + Z.rot; T.clip(si, ellipse(c[0] + Math.cos(a) * sr * 0.4, c[1] + Math.sin(a) * sr * 0.4, sr * 0.09, sr * 0.09, 0, 8), SIEGEL.s); }
        T.linie(bogen(c[0], c[1], sr * 0.82, sr * 0.82, 1.9 + Z.rot, 2.9 + Z.rot, 5), 3.4, SIEGEL.g, { ref: si });
      }
    }
    if (b > 0.02) {                                                              // Rand glimmt, kleine Flammen (wie bei der Vivre Card)
      T.linie([...rd, rd[0]], 8 + b * 8, b > 0.5 ? 0xff8a20 : 0xe85a20, { a: 1, e: 1, n: 2 });
      if (!asche) for (let i = 0; i < N; i += 2) flaemmchen(T, rd[i], (16 + 22 * b) * (0.7 + 0.6 * zuf(i, 2)), (zuf(i, 6) - 0.5) * 8);
    }
    fig.pt = { griff: { p: r([0, -H + 22 * sk]), a: Z.rot }, siegel: { p: r([0, tipY]), a: Z.rot }, mitte: { p: r([0, 0]), a: Z.rot } };
  });
}

// =====================================================================================================================================
//  D7  RUCKSACK  (F03: Ace packt auf der Kiste)
// =====================================================================================================================================
const OLIV = satz(0x5c6e3c, { s: 0x34421f, r: 0x4c5c30, l: 0x1c2610, g: 0x9aae6c }), KLAPPE = satz(0x526436, { s: 0x2e3a1a, r: 0x44542c, l: 0x18200c, g: 0x8ea264 });
const FUTTER = satz(0xb9c48a, { s: 0x7c8656, r: 0xa2ac74, l: 0x4a5230, g: 0xe2eabc }), RIEMEN = satz(0x6a4326, { s: 0x3a2412, r: 0x583620, l: 0x1c0e04, g: 0xb08050 }), SCHNALLE = satz(0xe3b23a, { s: 0xa8761c, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 });
export function erstelleRucksack(stil, o = {}) {
  const Z = { offen: 0, fuell: 0.6 };
  return huelle(stil, 'rucksack', o, Z, (T, Z, fig) => {
    const f = kl(Z.fuell), k = kl(Z.offen), ty = 40 + 130 * f, bw = 150 + 36 * f, lehn = -22 * (1 - f), X = (x, y) => x + lehn * kl((y + 280) / (ty + 280)) ** 2;
    const pkt = (pts) => pts.map(([x, y, e]) => (e ? [X(x, y), y, 1] : [X(x, y), y]));
    // Tragschlaufe oben und Schulterriemen links (hinter dem Sack)
    const band = (pl, w) => { const ref = T.form([strich(kurve(pl, false, 5), w)], RIEMEN, { kontur: 4.6, d: 5, schraff: false }); T.linie(pl, 2, RIEMEN.g, { ref, a: 0.6, e: 0.6 }); return ref; };
    band(pkt([[-46, ty - 6], [-42, ty + 62], [0, ty + 88], [42, ty + 62], [46, ty - 6]]), 18);
    band(pkt([[-bw + 20, ty - 34], [-bw - 46, ty - 70], [-bw - 62, -70], [-bw - 30, -206], [-bw + 14, -236]]), 26);
    const klappePts = (tip) => pkt([[-bw + 8, ty - 4, 1], [-bw + 2, ty + 14], [0, ty + 30], [bw - 2, ty + 14], [bw - 8, ty - 4, 1], [bw - 14, mi(ty, tip, 0.72)], [0, tip], [-bw + 14, mi(ty, tip, 0.72)]]);
    if (k >= 0.5) {                                                              // offene Klappe steht hinter der Öffnung, man sieht das helle Futter
      const tip = mi(ty + 40, ty + 150, (k - 0.5) * 2), kp = T.form([kurve(pkt([[-bw + 10, ty - 6, 1], [-bw + 16, mi(ty, tip, 0.8)], [0, tip], [bw - 16, mi(ty, tip, 0.8)], [bw - 10, ty - 6, 1]]))], FUTTER, { kontur: 5.5, d: 8 });
      T.linie(pkt([[-bw + 30, mi(ty, tip, 0.6)], [0, tip - 14], [bw - 30, mi(ty, tip, 0.6)]]), 3, FUTTER.l, { ref: kp, a: 0.5, e: 0.5 });
    }
    // Sack: oben schlaff, wenn wenig drin ist
    const sack = T.form([kurve(pkt([[-150, -280, 1], [150, -280, 1], [bw - 6, -250], [bw + 2, -110], [bw - 4, ty - 50], [bw - 26, ty, 1], [-bw + 26, ty, 1], [-bw + 4, ty - 50], [-bw - 2, -110], [-bw + 6, -250]]))], OLIV, { kontur: 6, d: 14 });
    for (const [y0, hh] of [[-178, 36], [-74, 14], [ty - 150, 36]]) if (y0 + hh < ty - 20) T.clip(sack, pkt([[-bw - 20, y0 + 6], [0, y0 - 6], [bw + 20, y0 + 6], [bw + 20, y0 + hh + 6], [0, y0 + hh - 6], [-bw - 20, y0 + hh + 6]]), 0xb9c48a);   // helle Streifen
    T.clip(sack, pkt([[-bw - 20, -290], [bw + 20, -290], [bw + 20, -238], [0, -250], [-bw - 20, -238]]), RIEMEN.h);                    // Boden aus Leder
    T.linie(pkt([[-bw - 4, -238], [0, -250], [bw + 4, -238]]), 3, RIEMEN.l, { ref: sack, a: 0.9, e: 0.9 });
    T.falte(sack, pkt([[-bw + 40, ty - 30], [-bw + 70, -40], [-bw + 44, -150]]), 11 + 8 * (1 - f), OLIV); T.falte(sack, pkt([[bw - 60, ty - 20], [bw - 80, -20], [bw - 50, -120]]), 9 + 8 * (1 - f), OLIV);
    if (f < 0.6) T.falte(sack, pkt([[-40, ty - 20], [10, ty - 90], [-20, ty - 170]]), 10, OLIV);
    T.linie(pkt([[-bw + 14, ty - 60], [-bw + 10, -80], [-bw + 18, -200]]), 7, OLIV.g, { ref: sack });
    const gurtY = ty - 178;
    if (k > 0.02) {                                                              // Öffnung: dunkles Innere, bei viel Inhalt schaut eine Stoffrolle heraus
      const of = T.flaeche([pkt(ellipse(0, ty - 4, bw - 22, 26 + 6 * k, 0, 28))], { farbe: 0x20260f, kontur: 5 });
      if (f > 0.35) { const ro = pkt(ellipse(-30 + 40 * f, ty - 12 + 16 * f, 78, 30, 0.12, 20)); T.clip(of, ro, 0xd8c8a0); T.clip(of, pkt(ellipse(-30 + 40 * f, ty - 18 + 16 * f, 70, 18, 0.12, 20)), 0xb8a67c); T.clip(of, pkt(ellipse(90, ty - 14 + 10 * f, 44, 22, -0.2, 16)), 0x9a3a2a); }
    }
    if (k < 0.5) {                                                               // Klappe liegt vorn über dem Sack, darunter Riemen und Schnalle
      const tip = mi(ty - 128, ty - 20, k * 2), kp = T.form([kurve(klappePts(tip))], KLAPPE, { kontur: 5.5, d: 10 });
      T.linie(pkt([[-bw + 22, mi(ty, tip, 0.66)], [0, tip + 12], [bw - 22, mi(ty, tip, 0.66)]]), 6, 0xb9c48a, { ref: kp, a: 0.7, e: 0.7 });
      T.linie(pkt([[-bw + 30, ty + 2], [-40, ty + 18], [30, ty + 20]]), 5, KLAPPE.g, { ref: kp });
      const gu = T.form([eck(pkt([[-13, tip + 26], [13, tip + 26], [13, Math.min(tip - 4, gurtY - 30)], [-13, Math.min(tip - 4, gurtY - 30)]]))], RIEMEN, { kontur: 4.4, d: 4, schraff: false }); void gu;
    } else T.form([eck(pkt([[-13, gurtY + 60], [13, gurtY + 60], [15, gurtY - 6], [-11, gurtY - 6]]))], RIEMEN, { kontur: 4.4, d: 4, schraff: false });   // loses Riemenende
    const sn = T.form([eck(pkt([[-26, gurtY + 22], [26, gurtY + 22], [26, gurtY - 22], [-26, gurtY - 22]]))], SCHNALLE, { kontur: 4.4, d: 4, schraff: false });
    T.clip(sn, pkt([[-14, gurtY + 11], [14, gurtY + 11], [14, gurtY - 11], [-14, gurtY - 11]]), k < 0.5 ? RIEMEN.h : OLIV.h); T.linie(pkt([[-14, gurtY], [14, gurtY]]), 4, SCHNALLE.l, { a: 1, e: 1 });
    fig.pt = { griff: { p: [X(0, ty + 84), ty + 84], a: 0 }, oeffnung: { p: [X(0, ty), ty + 2], a: 0 }, schulter: { p: [X(-bw - 62, -70), -70], a: 0 }, schnalle: { p: [X(0, gurtY), gurtY], a: 0 }, boden: { p: [0, -280], a: 0 }, mitte: { p: [0, 0], a: 0 } };
  });
}

// =====================================================================================================================================
//  D8  ACES HUT  (G03: fällt ins Bild und liegt am Boden · I06: am Grab). Zeichnung und Zahlen aus figur_ace_plus.js, Funktion hut().
// =====================================================================================================================================
const HUT = { h: ACE.hut, s: ACE.hutS, r: 0xd67a22, l: 0x6a3a0c, g: ACE.hutH }, HBAND = { h: ACE.band, s: ACE.bandS, r: 0x601410, l: 0x300808, g: 0xc9524a }, PERLE = { h: ACE.perle, s: ACE.perleS, r: 0xa81b25, l: 0x560b12, g: 0xf0726a };
const KG = 1.1, HUT_M = 240;                                                     // Kopfgröße der Figur, Mitte des Huts in Hut-Koordinaten
export function erstelleAceHut(stil, o = {}) {
  const Z = { staub: 0, kipp: 0, riemen: 1 };
  return huelle(stil, 'acehut', o, Z, (T, Z, fig) => {
    const N = ([u, v, e]) => { const q = rot([u * KG, (v - HUT_M) * KG], Z.kipp); return e ? [q[0], q[1], 1] : q; }, n = (q) => q.map(N), st = kl(Z.staub);
    const unten = [[-206, 218], [-150, 176], [-78, 154], [0, 148], [78, 154], [150, 176], [206, 218]];
    if (Z.riemen > 0.5) {                                                        // Kinnriemen liegt als lose Schlaufe vor dem Hut am Boden, in der Mitte der kleine Rinderschädel
      const rs = n([[-150, 182], [-170, 140], [-120, 108], [-40, 100], [30, 106], [110, 100], [164, 132], [150, 182]]);
      T.linie(rs, 8, TINTE, { a: 0.9, e: 0.9 }); T.linie(rs, 4.4, 0x6a4326, { a: 0.9, e: 0.9 });
      const sk = N([36, 104]), ss = T.form([kapsel([sk[0], sk[1] + 2], [sk[0], sk[1] - 8], 13, 10), ellipse(sk[0], sk[1] + 10, 15, 12)], fs(0xeae3d0), { d: 3, kontur: 3, schraff: false });
      for (const e of [-6, 6]) T.clip(ss, ellipse(sk[0] + e, sk[1] + 8, 3.6, 4.6), TINTE);
      for (const e of [-1, 1]) T.linie([[sk[0] + e * 12, sk[1] + 14], [sk[0] + e * 26, sk[1] + 20], [sk[0] + e * 30, sk[1] + 30]], 3, 0xeae3d0, { a: 1, e: 0.6 });
    }
    T.flaeche([kurve(n([...unten.map(([u, v]) => [u * 0.985, v - 6]), [124, 204], [0, 210], [-124, 204]]))], { farbe: ACE.hutU, kontur: 6.5 });   // Unterseite der Krempe
    const r = T.form([kurve(n([...unten.map(([u, v]) => [u, v + 5]), [190, 234], [124, 226], [0, 236], [-124, 226], [-190, 234]]))], HUT, { d: 10, kontur: 5 });
    T.linie(n([[-190, 214], [-134, 184], [-80, 168]]), 6, ACE.hutH, { ref: r });
    for (const [a, b] of [[[-110, 180], [-150, 196]], [[110, 180], [150, 196]]]) T.linie(n([a, b]), 2.4, ACE.hutL, { ref: r, a: 0.8, e: 0.8 });   // Krempennaht
    const c = T.form([kurve(n([[-100, 186, 1], [-104, 240], [-97, 300], [-72, 340], [-34, 330], [0, 314], [34, 330], [72, 340], [97, 300], [104, 240], [100, 186, 1], [54, 172], [0, 167], [-54, 172]]))], HUT, { d: 20 });
    T.linie(n([[-34, 332], [0, 316], [34, 332]]), 3.4, ACE.hutL, { ref: c });                                                                      // Delle in der Krone
    T.linie(n([[-72, 338], [-60, 300], [-62, 250]]), 8, ACE.hutH, { ref: c });
    for (const u of [-1, 1]) T.linie(n([[u * 62, 336], [u * 66, 290], [u * 70, 220]]), 2.4, ACE.hutL, { ref: c, a: 0.7, e: 0.7 });
    if (st > 0.02) for (const [u, v, a, bb] of [[-50, 300, 44, 24], [56, 250, 36, 30], [0, 322, 30, 14]]) { const q = N([u, v]); T.clip(c, ellipse(q[0], q[1], a, bb, Z.kipp + 0.3, 14), 0xb9a98a, { alpha: al(0.5 * st) }); }
    const br = T.form([kurve(n([[-101, 186, 1], [-104, 226, 1], [-56, 214], [0, 209], [56, 214], [104, 226, 1], [101, 186, 1], [54, 172], [0, 167], [-54, 172]]))], HBAND, { d: 14, kontur: 5 });
    T.linie(n([[-90, 208], [-50, 198], [-14, 195]]), 5, 0xc9524a, { ref: br });
    for (let i = 0; i <= 10; i++) {                                                                                                                 // rote Perlenkette um den Hut
      const t = -0.94 + 1.88 * i / 10, p = N([t * 100, 220 - (1 - t * t) * 12]);
      T.form([ellipse(p[0], p[1], 6.6, 6.6)], PERLE, { d: 2, kontur: 2.4, schraff: false }); T.clip(0, ellipse(p[0] - 2, p[1] + 2, 1.8, 1.8), 0xffb0a8);
    }
    for (const [cx, trauer] of [[-44, false], [46, true]]) {                                                                                        // zwei Smileys auf der Krone
      const m = N([cx, 268]), sm = T.form([ellipse(m[0], m[1], 22, 22)], fs(0xffe08a), { d: 3, kontur: 3.4, schraff: false });
      for (const e of [-8, 8]) { const q = N([cx + e, 276]); T.clip(sm, ellipse(q[0], q[1], 2.9, 3.6, Z.kipp), TINTE); }
      T.linie(n(trauer ? [[cx - 11, 253], [cx, 262], [cx + 11, 253]] : [[cx - 11, 260], [cx, 251], [cx + 11, 260]]), 2.8, TINTE, { ref: sm });
      if (trauer) { const q = N([cx - 9, 257]); T.clip(sm, ellipse(q[0], q[1], 2.2, 4.4, Z.kipp), 0x6cc0f0); }
    }
    if (st > 0.02) {                                                                                                                                // Staub auf der Krempe und kleine Staubflecken am Boden
      for (const [u, v, a, bb] of [[-150, 204, 44, 12], [120, 206, 50, 12], [10, 222, 60, 9]]) { const q = N([u, v]); T.clip(r, ellipse(q[0], q[1], a, bb, Z.kipp, 14), 0xb9a98a, { alpha: al(0.55 * st) }); }
      for (let i = 0; i < 7; i++) { const q = N([-230 + i * 76 + 30 * zuf(i, 3), 126 + 22 * zuf(i, 5)]); T.clip(0, ellipse(q[0], q[1], 26 + 20 * zuf(i, 7), 7 + 4 * zuf(i, 9), 0, 12), 0xcfc2a4, { alpha: al(0.4 * st) }); }
    }
    const tief = unten.map(([u, v]) => N([u, v])).reduce((a, p) => (p[1] < a[1] ? p : a));
    fig.pt = { griff: { p: N([-196, 224]), a: Z.kipp }, kopf: { p: N([0, 176]), a: Z.kipp }, boden: { p: [tief[0], tief[1] - 7], a: 0 }, mitte: { p: [0, 0], a: Z.kipp } };
  });
}

// =====================================================================================================================================
//  D9  ROTE BLÜTE  (A03: liegt am Boden. Dieselbe Zeichnung wie die Blüte in Rouges Haar)
// =====================================================================================================================================
const GRUEN = satz(0x4f8a4a, { s: 0x2c5230, r: 0x427640, l: 0x16301a, g: 0x94c88a });
export function erstelleBluete(stil, o = {}) {
  const Z = { dreh: 0, welk: 0, flach: 0 }, blatt = o.blatt ?? true;
  return huelle(stil, 'bluete', o, Z, (T, Z, fig) => {
    const w = kl(Z.welk), fy = 1 - 0.45 * kl(Z.flach), rr = 71 * (1 - 0.14 * w), M = ([x, y]) => { const q = rot([x, y], Z.dreh); return [q[0], q[1] * fy]; };
    const B0 = ROUGE.bluete, G0 = ROUGE.gold, tr = (c) => mx(c, 0x5a3a2a, 0.55 * w);
    const C = w > 0.01 ? { h: tr(B0.h), s: tr(B0.s), r: tr(B0.r), l: tr(B0.l), g: tr(B0.g) } : B0, G = w > 0.01 ? { h: tr(G0.h), s: tr(G0.s), r: tr(G0.r), l: tr(G0.l), g: tr(G0.g) } : G0;
    if (blatt) {                                                                 // grünes Blatt am Ansatz, schaut unter der Blüte hervor
      const bl = T.form([kurve([[0, 0], [-34, -30], [-78, -86], [-98, -124], [-60, -112], [-22, -66]].map(M))], w > 0.01 ? { h: tr(GRUEN.h), s: tr(GRUEN.s), r: tr(GRUEN.r), l: tr(GRUEN.l), g: tr(GRUEN.g) } : GRUEN, { kontur: 4.4, d: 5, schraff: false });
      T.linie([[-8, -10], [-50, -66], [-92, -118]].map(M), 2.6, GRUEN.l, { ref: bl, a: 0.8, e: 0.3 });
    }
    hibiskus(T, M, rr, C, G);
    fig.pt = { griff: { p: [0, 0], a: Z.dreh }, boden: { p: [0, -rr * 1.07 * fy], a: 0 }, mitte: { p: [0, 0], a: Z.dreh } };
  });
}

// =====================================================================================================================================
//  TUCHBÜNDEL  (A03, B01: Garp hält es. Nur Stoff, kein Gesicht. Bei S12 „Ace“ kommt eine kleine Faust heraus)
// =====================================================================================================================================
const TUCH = { h: 0xe9dcc4, s: 0xb3a488, r: 0xd2c4a8, l: 0x7a6a52, g: 0xfbf3e2 }, BABY = satz(0xf0c090, { s: 0xc8885c, r: 0xdca878, l: 0x7a3f24, g: 0xfbe0c0 });
export function erstelleTuchbuendel(stil, o = {}) {
  const Z = { faust: 0, wackel: 0, rot: 0 };
  return huelle(stil, 'tuchbuendel', o, Z, (T, Z, fig) => {
    const r = (p) => rot(p, Z.rot), R = mit(r), k = kl(Z.faust), wk = Math.sin(Z.wackel);
    const a = [-150, -44], b = [70, 6], c = [118, 34], oe = [128, 40];          // Fußende, Bauch, Kopfende, Mitte der Öffnung
    const ko = T.form([kapsel(r(a), r(b), 74, 104), R(ellipse(c[0], c[1], 112, 106, 0.45, 30))], TUCH, { kontur: 6, d: 13 });
    // Wickelfalten: zwei Bahnen laufen über der Brust zusammen, dazu Querfalten am Fußende
    T.falte(ko, R([[-20, 104], [10, 40], [70, -30], [130, -66]]), 12, TUCH); T.falte(ko, R([[-96, -112], [-40, -60], [30, -10], [40, 40]]), 11, TUCH);
    T.falte(ko, R([[-200, 20], [-160, -20], [-120, -100]]), 9, TUCH); T.falte(ko, R([[-150, 28], [-100, -20], [-70, -108]]), 8, TUCH);
    T.linie(R([[-208, -6], [-180, 22], [-110, 44], [-30, 70]]), 6, TUCH.g, { ref: ko }); T.linie(R([[40, 126], [100, 142], [160, 132]]), 5, TUCH.g, { ref: ko });
    // Öffnung der Kapuze: heller Stoffrand, innen Schatten
    T.clip(ko, R(ellipse(oe[0], oe[1], 78, 68, 0.45, 26)), TUCH.g); T.linie(R([...ellipse(oe[0], oe[1], 78, 68, 0.45, 26), ellipse(oe[0], oe[1], 78, 68, 0.45, 26)[0]]), 4, TUCH.l, { ref: ko, a: 1, e: 1, n: 2 });
    const of = T.flaeche([R(ellipse(oe[0] + 4, oe[1] + 2, 58, 49, 0.45, 26))], { farbe: 0x8a7860, kontur: 4.4 });
    T.clip(of, R(ellipse(oe[0] + 14, oe[1] + 10, 46, 38, 0.45, 22)), 0x6a5a46); T.clip(of, R(ellipse(oe[0] + 22, oe[1] + 16, 30, 24, 0.45, 18)), 0x4e4032);
    if (o.gesicht !== false) {                                                   // schlafendes Neugeborenes: kleines Gesicht, Augen zu, ein Büschel schwarzes Haar
      const G = (u, v) => [oe[0] + 6 + 0.5 * u + 0.866 * v, oe[1] + 2 - 0.866 * u + 0.5 * v];           // v = Richtung Scheitel (aus der Decke heraus)
      const ge = T.clip(of, R(Array.from({ length: 26 }, (_, i) => { const w = i / 26 * Math.PI * 2; return G(Math.cos(w) * 47, -8 + Math.sin(w) * 45); })), BABY.h);
      T.clip(of, R([G(-30, 24), G(-16, 40), G(-6, 24), G(4, 42), G(14, 24), G(28, 34), G(32, 60), G(-32, 60)]), 0x1a181e);
      for (const sx of [-1, 1]) T.linie(R([G(sx * 26, 3), G(sx * 17, -3), G(sx * 8, 2)]), 4, 0x3a2418, { ref: of, a: 0.7, e: 0.7 });
      T.linie(R([G(-8, -25), G(0, -28), G(8, -25)]), 3.4, 0x9a4a40, { ref: of, a: 0.6, e: 0.6 }); T.linie(R([G(-2, -10), G(2, -12)]), 3, BABY.l, { ref: of, a: 0.8, e: 0.8 });
      void ge;
    }
    if (k > 0.03) {                                                              // kleine Faust kommt aus der Öffnung heraus (S12 „Ace“)
      const f0 = [oe[0] - 20, oe[1] - 14], fa = [f0[0] - 22 * k + 6 * wk * k, f0[1] + 50 * k + 5 * Math.abs(wk) * k], g = 1.28;
      T.form([kapsel(r(f0), r([fa[0] + 3, fa[1] - 12]), 19, 17)], BABY, { kontur: 4.4, d: 5, schraff: false });
      const F = (u, v) => [fa[0] + u * g, fa[1] + v * g];
      const fr = T.form([kurve(R([F(-21, -12), F(-23, 8), F(-10, 21), F(10, 21), F(23, 8), F(19, -14), F(0, -19)]))], BABY, { kontur: 4.4, d: 5, schraff: false });
      for (const u of [-9, 2, 13]) T.linie(R([F(u, 19), F(u - 1, 6)]), 2.6, BABY.l, { ref: fr, a: 0.8, e: 0.4 });
      T.linie(R([F(-19, -2), F(-8, -6), F(2, -1)]), 2.8, BABY.l, { ref: fr, a: 0.6, e: 0.6 });   // Daumen liegt quer
      fig.pt = { faust: { p: r(fa), a: Z.rot } };
    } else fig.pt = { faust: { p: r([oe[0] - 26, oe[1] - 22]), a: Z.rot } };
    Object.assign(fig.pt, { griff: { p: r([-20, -100]), a: Z.rot }, kopfende: { p: r(oe), a: Z.rot }, mitte: { p: r([0, 0]), a: Z.rot }, boden: { p: r([-40, -116]), a: Z.rot } });
  });
}

// =====================================================================================================================================
//  SPRECH-SCHNECKE  (H02: der Marine-Chef spricht hinein, die Schnecke wird nah gezeigt)
// =====================================================================================================================================
const SN = satz(0xe9d9a0, { s: 0xa8945a, r: 0xd2c086, l: 0x5e4e22, g: 0xfff6cc }), HAUS = satz(0x8f9ac4, { s: 0x4e5886, r: 0x7a84ae, l: 0x262c4c, g: 0xd2daf4 }), GERAET = satz(0x34343e, { s: 0x18181e, r: 0x2a2a32, l: 0x08080b, g: 0x8a8a9c });
export function erstelleSprechSchnecke(stil, o = {}) {
  const Z = { mund: 0, lid: 0.6, blick: [0, 0], wippen: 0, hoerer: null, hoererW: 0 };
  return huelle(stil, 'sprechschnecke', o, Z, (T, Z, fig) => {
    const m = kl(Z.mund), wp = Math.sin(Z.wippen) * 7, hc = [52, 12];
    // Körper: flacher Fuß, vorn links der hochgereckte Kopf
    const ko = T.form([kurve([[-150, -130, 1], [158, -130, 1], [166, -104], [120, -84], [-34, -80], [-58, -52], [-60, 0], [-66, 44], [-90, 66], [-124, 62], [-146, 34], [-152, -20], [-160, -84]])], SN, { kontur: 6, d: 13 });
    T.linie([[-146, -104], [0, -110], [150, -106]], 3, SN.l, { ref: ko, a: 0.4, e: 0.4 }); T.linie([[-142, 20], [-138, -30], [-144, -80]], 6, SN.g, { ref: ko });
    for (const x of [-100, -40, 30, 100]) T.linie([[x, -112], [x + 6, -126]], 2.4, SN.l, { ref: ko, a: 0.6, e: 0.6 });
    // Augenstiele und Augen (halb geschlossene Lider = müder Blick)
    for (const [bx, by, ex, ey] of [[-128, 52, -150 + wp, 126], [-92, 58, -84 + wp, 134]]) {
      T.form([kapsel([bx, by], [ex, ey - 8], 12, 10)], SN, { kontur: 5, d: 5, schraff: false });
      const au = T.flaeche([ellipse(ex, ey, 26, 26, 0, 22)], { farbe: 0xfffcf4, kontur: 5 });
      T.clip(au, ellipse(ex - 3 + Z.blick[0] * 9, ey - 2 + Z.blick[1] * 8, 9.5, 11, 0, 14), 0x0c0a10); T.clip(au, ellipse(ex - 7 + Z.blick[0] * 9, ey + 3 + Z.blick[1] * 8, 3, 3.4, 0, 8), 0xffffff);
      const lid = 26 - 52 * kl(Z.lid) * 0.86;                                    // Unterkante des Lids
      T.clip(au, [[ex - 30, ey + 30], [ex + 30, ey + 30], [ex + 30, ey + lid], [ex - 30, ey + lid]], SN.r); T.linie([[ex - 26, ey + lid], [ex + 26, ey + lid]], 3.4, TINTE, { ref: au, a: 1, e: 1 });
    }
    // Mund vorn am Kopf: geht beim Sprechen auf
    const mc = [-118, -4];
    if (m < 0.08) T.linie([[mc[0] - 24, mc[1] + 3], [mc[0], mc[1] - 4], [mc[0] + 24, mc[1] + 3]], 4.4, TINTE, { a: 0.4, e: 0.4 });
    else { const mu = T.flaeche([kurve([[mc[0] - 26, mc[1] + 6, 1], [mc[0], mc[1] + 10], [mc[0] + 26, mc[1] + 6, 1], [mc[0] + 16, mc[1] - 8 - 22 * m], [mc[0] - 16, mc[1] - 8 - 22 * m]])], { farbe: 0x5c1018, kontur: 4.4 }); T.clip(mu, [[mc[0] - 30, mc[1] + 12], [mc[0] + 30, mc[1] + 12], [mc[0] + 30, mc[1] + 1], [mc[0] - 30, mc[1] + 1]], 0xfbfaf5); T.clip(mu, ellipse(mc[0], mc[1] - 12 - 20 * m, 14, 9, 0, 12), 0xd9605e); }
    // Schneckenhaus mit Spirale, Wählscheibe und Gabel
    const ha = T.form([kurve(ellipse(hc[0], hc[1], 112, 106, 0, 18))], HAUS, { kontur: 6, d: 16 });
    spirale(T, ha, [hc[0] + 6, hc[1] - 2], 96, 2.2, HAUS.l, 6, 0.6);
    T.linie(bogen(hc[0], hc[1], 96, 90, 2.0, 2.9, 6), 8, HAUS.g, { ref: ha });
    const ws = T.form([ellipse(hc[0] + 8, hc[1] - 6, 44, 44, 0, 24)], satz(0xf1ece0, { s: 0xb4b0a0, r: 0xd8d4c4, l: 0x6a6658, g: 0xffffff }), { kontur: 4.4, d: 5, schraff: false });
    for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.3; T.clip(ws, ellipse(hc[0] + 8 + Math.cos(a) * 29, hc[1] - 6 + Math.sin(a) * 29, 6.4, 6.4, 0, 10), 0x3a3a46); }
    T.clip(ws, ellipse(hc[0] + 8, hc[1] - 6, 10, 10, 0, 12), GERAET.h);
    const ga = T.form([eck([[hc[0] - 60, hc[1] + 96], [hc[0] + 60, hc[1] + 96], [hc[0] + 52, hc[1] + 120], [hc[0] - 52, hc[1] + 120]])], GERAET, { kontur: 4.6, d: 5, schraff: false }); void ga;
    for (const s of [-1, 1]) T.form([eck([[hc[0] + s * 50 - 8, hc[1] + 118], [hc[0] + s * 50 + 8, hc[1] + 118], [hc[0] + s * 50 + 8, hc[1] + 140], [hc[0] + s * 50 - 8, hc[1] + 140]])], GERAET, { kontur: 4, d: 3, schraff: false });
    // Hörer: liegt auf der Gabel oder an zustand.hoerer, mit Kabel
    const ab = Array.isArray(Z.hoerer), hp = ab ? Z.hoerer : [hc[0], hc[1] + 146], hw = ab ? Z.hoererW : 0, H = (p) => { const q = rot(p, hw); return [hp[0] + q[0], hp[1] + q[1]]; };
    if (ab) {                                                                    // geringeltes Kabel vom Haus zum Hörer
      const a0 = [hc[0] + 70, hc[1] + 96], b0 = H([70, -6]), d = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1, nx = -(b0[1] - a0[1]) / d, ny = (b0[0] - a0[0]) / d, nn = Math.max(8, Math.round(d / 16)), pts = [];
      for (let i = 0; i <= nn * 2; i++) { const t = i / (nn * 2), s = Math.sin(t * Math.PI) * d * 0.16, q = (i % 2 ? 1 : -1) * 9; pts.push([a0[0] + (b0[0] - a0[0]) * t + nx * q, a0[1] + (b0[1] - a0[1]) * t + ny * q - s]); }
      T.linie(pts, 6, TINTE, { a: 1, e: 1, n: 2 }); T.linie(pts, 3, GERAET.g, { a: 1, e: 1, n: 2 });
    }
    const ho = T.form([kapsel(H([-62, 0]), H([62, 0]), 13, 13), kurve([[-86, -20], [-88, 12], [-62, 18], [-44, 6], [-46, -16], [-66, -26]].map(H)), kurve([[86, -20], [88, 12], [62, 18], [44, 6], [46, -16], [66, -26]].map(H))], GERAET, { kontur: 5, d: 6, schraff: false });
    T.linie([[-40, 6], [0, 9], [40, 6]].map(H), 3, GERAET.g, { ref: ho });
    fig.pt = { griff: { p: [0, -130], a: 0 }, boden: { p: [0, -130], a: 0 }, hoerer: { p: hp, a: hw }, mund: { p: mc, a: 0 }, auge: { p: [-118, 130], a: 0 }, mitte: { p: [0, 0], a: 0 } };
  });
}

// =====================================================================================================================================
//  GROSSE TRINKSCHALE  (E01, E02: Whitebeard hält sie, sonst steht sie auf dem Fass). Form wie schale() in hilf_brueder_plus.js, 2,5-mal so groß.
// =====================================================================================================================================
const LACK = fs(0xc9222b), LACKFUSS = fs(0x8a1420);
export function erstelleTrinkschale(stil, o = {}) {
  const Z = { fuell: 0.7, neigen: 0 };
  return huelle(stil, 'trinkschale', o, Z, (T, Z, fig) => {
    const rr = 280, q = rr / 112, M0 = ([u, v]) => rot([u, v + 0.35 * rr], Z.neigen), M = mit(M0), f = kl(Z.fuell), c = M0([0, 0]);
    T.form([kurve(M([[-rr * 0.28, -rr * 0.5, 1], [rr * 0.28, -rr * 0.5, 1], [rr * 0.24, -rr * 0.7, 1], [-rr * 0.24, -rr * 0.7, 1]]))], LACKFUSS, { d: 4 * q, kontur: 4 * q, schraff: false });
    const body = T.form([kurve(M([[-rr, 0, 1], [-rr * 0.93, -rr * 0.27], [-rr * 0.6, -rr * 0.5], [-rr * 0.3, -rr * 0.56], [rr * 0.3, -rr * 0.56], [rr * 0.6, -rr * 0.5], [rr * 0.93, -rr * 0.27], [rr, 0, 1], [rr * 0.5, rr * 0.13], [-rr * 0.5, rr * 0.13]]))], LACK, { d: 9 * q, kontur: 4.5 * q, schraff: false });
    T.clip(body, ellipse(c[0], c[1], rr * 0.96, rr * 0.21, Z.neigen), 0x6d0f18);
    if (f > 0) { const m = M0([0, -rr * 0.02]); T.clip(body, ellipse(m[0], m[1], rr * 0.8, rr * 0.15 * f + 2 * q, Z.neigen), 0xf2e7c4); T.clip(body, ellipse(m[0] + 20, m[1] - 6, rr * 0.5, rr * 0.07 * f, Z.neigen), 0xe2d2a4); }
    T.linie(M([[-rr * 0.97, -rr * 0.03], [0, -rr * 0.2], [rr * 0.97, -rr * 0.03]]), 3.4 * q, 0xe2b23c, { ref: body, a: 0.8, e: 0.8 });   // goldener Rand
    T.linie(M([[-rr * 0.8, -rr * 0.3], [-rr * 0.5, -rr * 0.44]]), 4 * q, 0xf0726a, { ref: body });
    fig.pt = { griff: { p: M0([0, -rr * 0.7]), a: Z.neigen }, boden: { p: M0([0, -rr * 0.7]), a: Z.neigen }, rand: { p: M0([rr, 0]), a: Z.neigen }, rand_l: { p: M0([-rr, 0]), a: Z.neigen }, mitte: { p: [0, 0], a: Z.neigen } };
  });
}

// =====================================================================================================================================
//  DECKE  (E02: Ace sitzt nass an Deck, die Decke liegt um seine Schultern). Zwei Schichten: 'hinten' unter der Figur, 'vorn' über der Figur.
//  Arme unter der Decke: Hände auf den Knien, zustand.schulter = halbe Schulterbreite + 40 (hängende Arme: + 70). Greift ein Arm nach vorn:
//  zustand.armFrei = 'L' | 'R' (Hand der Figur, L = Bild rechts) → diese Bahn ist zurückgeschlagen, Arm und Hand sind frei zu sehen.
// =====================================================================================================================================
const WOLLE = satz(0x6f7f96, { s: 0x3f4a62, r: 0x5d6c84, l: 0x2a3246, g: 0xaab6cc }), WOLLE2 = satz(0x62728a, { s: 0x384258, r: 0x526078, l: 0x242c3e, g: 0x9aa6bc });
export function erstelleDecke(stil, o = {}) {
  const Z = { schulter: 190, laenge: 640, zu: 0.3, nass: 0, zeit: 0, wind: 0, armFrei: 0 }, schicht = o.schicht ?? 'beide';
  return huelle(stil, 'decke', o, Z, (T, Z, fig) => {
    const S = Z.schulter, L = Z.laenge, zu = kl(Z.zu), n = kl(Z.nass), wd = Math.sin(Z.wind) * 14, sw = (y) => wd * kl(-y / L) ** 2;
    const P = (pts) => pts.map(([x, y, e]) => (e ? [x + sw(y), y, 1] : [x + sw(y), y]));
    const streifen = (ref) => { for (const [a, b] of [[0.8, 0.74], [0.7, 0.675]]) T.clip(ref, P([[-S - 160, -L * a - 8], [0, -L * a + 6], [S + 160, -L * a - 8], [S + 160, -L * b - 8], [0, -L * b + 6], [-S - 160, -L * b - 8]]), 0xd9d2bc); };
    if (schicht !== 'vorn') {                                                    // Rückenteil: breit hinter Schultern und Armen, oben ein Wulst im Nacken
      const hi = T.form([kurve(P([[-S * 0.5, 52], [0, 62], [S * 0.5, 52], [S + 34, 8], [S + 66, -L * 0.45], [S + 92, -L, 1], [S * 0.5, -L - 14], [0, -L + 8], [-S * 0.5, -L - 12], [-S - 92, -L, 1], [-S - 66, -L * 0.45], [-S - 34, 12]]))], WOLLE2, { kontur: 6, d: 14 });
      streifen(hi);
      for (const x of [-S * 0.6, 0, S * 0.6]) T.falte(hi, P([[x, -L * 0.3], [x * 1.06 + 8, -L * 0.6], [x * 1.1, -L * 0.94]]), 12, WOLLE2);
    }
    if (schicht !== 'hinten') {
      const gb = mi(S * 0.66, -34, zu), gm = mi(S * 0.6, -22, zu), gt = mi(S * 0.5, 8, zu);
      for (const s of [1, -1]) {                                                 // zwei Bahnen über den Schultern, hängen vorn herunter; bei zu = 1 liegt die linke über der rechten
        if (Z.armFrei === (s > 0 ? 'L' : 'R')) {                                  // dieser Arm greift nach vorn: die Bahn ist zurückgeschlagen und bedeckt nur die Schulter, der Arm kommt darunter hervor
          const k = T.form([kurve(P([[s * 46, 22], [s * S * 0.6, 40], [s * (S + 30), 8], [s * (S + 44), -90], [s * (S + 26), -168, 1], [s * S * 0.72, -146], [s * S * 0.5, -120], [s * 74, -78], [s * 40, -24]]))], WOLLE, { kontur: 6, d: 14 });
          T.falte(k, P([[s * (S * 0.6), 18], [s * (S * 0.84), -50], [s * (S * 0.92), -130]]), 11, WOLLE); T.linie(P([[s * 62, 16], [s * S * 0.6, 28], [s * (S + 14), 4]]), 7, WOLLE.g, { ref: k, a: 0.3, e: 0.3 });
          if (n > 0.02) T.clip(k, ellipse(s * S * 0.7, -10, 84, 34, 0, 16), WOLLE.s, { alpha: al(0.36 * n) });
          continue;
        }
        const fl = T.form([kurve(P([[s * 46, 22], [s * S * 0.6, 40], [s * (S + 30), 8], [s * (S + 60), -L * 0.4], [s * (S + 84), -L * 0.93, 1], [s * gb, -L * 0.87, 1], [s * gm, -L * 0.45], [s * gt, -150], [s * 40, -24]]))], WOLLE, { kontur: 6, d: 14 });
        streifen(fl);
        T.falte(fl, P([[s * (S * 0.75), 14], [s * (S * 0.82), -L * 0.3], [s * (S * 0.7), -L * 0.62]]), 13, WOLLE); T.falte(fl, P([[s * (S + 20), -40], [s * (S + 44), -L * 0.5], [s * (S + 50), -L * 0.86]]), 10, WOLLE);
        T.linie(P([[s * 62, 16], [s * S * 0.6, 28], [s * (S + 14), 4]]), 7, WOLLE.g, { ref: fl, a: 0.3, e: 0.3 });
        if (n > 0.02) for (const [x, y, a, b] of [[s * S * 0.7, -10, 84, 34], [s * (S + 30), -L * 0.5, 40, 120], [s * (S * 0.55), -L * 0.84, 100, 44]]) T.clip(fl, ellipse(x + sw(y), y, a, b, 0, 16), WOLLE.s, { alpha: al(0.36 * n) });
      }
      if (n > 0.02) for (let i = 0; i < Math.round(6 * n); i++) {                // Tropfen fallen vom Saum
        const ph = (Z.zeit * (0.8 + 0.3 * zuf(i, 2)) + zuf(i, 4)) % 1, x = (i % 2 ? 1 : -1) * (S * 0.5 + 60 * zuf(i, 6) + (i % 3) * 50);
        T.flaeche([tropfen(x + sw(-L), -L * 0.9 - 14 - 300 * ph * ph, 26 - 6 * ph, 8)], { farbe: 0xbfe4fb, kontur: 3 });
      }
    }
    fig.pt = { griff: { p: [0, 0], a: 0 }, fass: { p: [0, -170], a: 0 }, saum: { p: [sw(-L), -L], a: 0 }, schulter_L: { p: [S, 20], a: 0 }, schulter_R: { p: [-S, 20], a: 0 }, mitte: { p: [0, -L * 0.5], a: 0 } };
  });
}

// =====================================================================================================================================
//  ZEITUNG MIT ACES STECKBRIEF  (D01, Satz 48). Aufbau wie erstelleZeitung in dinge_plus.js, aber mit Ace.
// =====================================================================================================================================
export function erstelleAceZeitung(stil, o = {}) {
  const Z = { rot: 0 }, PA = satz(0xe0d6bc, { s: 0xa89e84, l: 0x5a5444, g: 0xf6f0dc }), nurBlatt = (o.variante ?? 'zeitung') === 'steckbrief';
  return huelle(stil, 'acezeitung', o, Z, (T, Z, fig) => {
    const r = ([x, y]) => rot([x, y], Z.rot), R = mit(r), B = ([u, v]) => r([-260 + u * 520, -340 + v * 680]);
    let bl = 0;
    if (!nurBlatt) {
      bl = T.form([kurve(R(eck([[-260, -340], [260, -340], [260, 340], [-260, 340]])))], PA, { kontur: 5, d: 8 });
      schrift(T, 'NEWS COO', ([u, v]) => B([0.1 + u * 0.8, 0.895 + v * 0.07]), { w: 4.4, ref: bl, abstand: 0.3 });
      for (let i = 0; i < 4; i++) T.linie([B([0.06, 0.86 - i * 0.012]), B([0.94, 0.86 - i * 0.012])], 1.6, 0x6a6454, { ref: bl, a: 1, e: 1 });
      for (let i = 0; i < 3; i++) T.linie([r([-230, -300 + i * 14 + 20]), r([230, -300 + i * 14 + 20])], 1.6, 0x6a6454, { ref: bl, a: 1, e: 1 });
    }
    const q = ([x, y]) => r([x, y + 20]), Q = mit(q);                      // Steckbrief sitzt 20 höher als die Blattmitte
    const pb = T.form([kurve(Q(eck([[-190, -250], [190, -250], [190, 210], [-190, 210]])))], satz(0xd8c8a0, { s: 0x9a8a60, l: 0x4a4028 }), { kontur: nurBlatt ? 5 : 4, d: nurBlatt ? 8 : 4, schraff: false });
    schrift(T, 'WANTED', ([u, v]) => q([-150 + u * 300, 144 + v * 46]), { w: 5, ref: pb, abstand: 0.2, farbe: 0x2a1e12 });
    const ph = T.form([kurve(Q(eck([[-120, -70], [120, -70], [120, 118], [-120, 118]])))], satz(0xf0ead0), { kontur: 4, d: 3, schraff: false });
    // Foto: Ace mit Hut, schwarze Haare, Sommersprossen, breites Grinsen
    T.clip(ph, Q([[-120, -70], [120, -70], [120, -34], [60, -22], [28, -40], [-28, -40], [-60, -22], [-120, -34]]), 0xe8b787);                      // Schultern
    T.clip(ph, Q([[-16, -50], [16, -50], [16, -26], [-16, -26]]), 0xc08052);
    for (const s of [-1, 1]) T.flaeche([kurve(Q([[s * 40, 62], [s * 76, 46], [s * 62, 28], [s * 84, 8], [s * 60, -2], [s * 66, -22], [s * 40, -20], [s * 34, 20]]))], { farbe: 0x15141b, kontur: 3 });   // Haare seitlich
    const ge = T.flaeche([kurve(Q([[-46, 50], [-48, 10], [-34, -26], [0, -42], [34, -26], [48, 10], [46, 50], [0, 60]]))], { farbe: 0xe8b787, kontur: 3 });
    for (const s of [-1, 1]) { T.linie(Q([[s * 34, 28], [s * 12, 24]]), 4.4, TINTE, { ref: ge, a: 0.6, e: 0.9 }); T.clip(ge, ellipse(...q([s * 22, 14]), 6, 7), 0x15141b); for (const [u, v] of [[30, -2], [38, 2], [33, -9]]) T.clip(ge, ellipse(...q([s * u, v]), 1.8, 1.8, 0, 6), 0x9a5a34); }
    const mu = T.flaeche([kurve(Q([[-28, -10, 1], [0, -14], [28, -10, 1], [16, -28], [-16, -28]]))], { farbe: 0xfbfaf5, kontur: 3 }); T.linie(Q([[-22, -19], [22, -19]]), 1.6, TINTE, { ref: mu, a: 1, e: 1 }); for (const u of [-10, 0, 10]) T.linie(Q([[u, -12], [u, -27]]), 1.4, TINTE, { ref: mu, a: 1, e: 1 });
    T.flaeche([kurve(Q([[-112, 62], [-70, 48], [0, 44], [70, 48], [112, 62], [70, 70], [0, 72], [-70, 70]]))], { farbe: ACE.hut, kontur: 3 });       // Krempe
    const kr = T.flaeche([kurve(Q([[-54, 60, 1], [-56, 96], [-36, 114], [0, 106], [36, 114], [56, 96], [54, 60, 1], [0, 54]]))], { farbe: ACE.hut, kontur: 3 });
    T.clip(kr, Q([[-60, 52], [60, 52], [60, 70], [0, 64], [-60, 70]]), ACE.band);
    for (const [u, tr] of [[-22, 0], [24, 1]]) { const c = q([u, 90]); T.clip(kr, ellipse(c[0], c[1], 10, 10, 0, 12), 0xffe08a); T.linie(Q(tr ? [[u - 5, 85], [u, 89], [u + 5, 85]] : [[u - 5, 89], [u, 85], [u + 5, 89]]), 1.6, TINTE, { ref: kr, a: 1, e: 1 }); }
    schrift(T, 'PORTGAS D ACE', ([u, v]) => q([-170 + u * 340, -120 + v * 30]), { w: 3, ref: pb, abstand: 0.12, farbe: 0x2a1e12 });
    schrift(T, '550000000', ([u, v]) => q([-150 + u * 300, -196 + v * 40]), { w: 3.6, ref: pb, abstand: 0.14, farbe: 0x2a1e12 });
    void bl;
    fig.pt = nurBlatt ? { griff: { p: r([-192, 0]), a: Z.rot }, griff2: { p: r([192, 0]), a: Z.rot }, mitte: { p: [0, 0], a: Z.rot }, steckbrief: { p: [0, 0], a: Z.rot } }
      : { griff: { p: r([-262, 0]), a: Z.rot }, griff2: { p: r([262, 0]), a: Z.rot }, mitte: { p: [0, 0], a: Z.rot }, steckbrief: { p: r([0, 20]), a: Z.rot } };
  });
}
