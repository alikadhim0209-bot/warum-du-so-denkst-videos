// ace_zusatz.js – kleine Zusätze zu den VORHANDENEN Orten für den Film aceleben01 (Paket „luecken_orte“, 25.12.2026).
// Die Ort-Dateien rufen diese Bausteine über neue Optionen auf (Standard = altes Bild). Zwei Bausteine gehen auch allein in einer Szene.
// Alles frei aus Formen gezeichnet (kein Bild, kein Logo). Alles hängt nur an der Zeit t.
//
// DINGE (Bauweise wie /flach2d/dinge_ace_plus.js: erstelle…(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte() }, im Film mit ding(b, …) aus szenen/hilf_faeden.js)
//   erstelleAceDolch     Aces Dolch im Futteral, hängt an einer Kordel (Spitze nach unten). 96 breit, 340 hoch, mit Kordel 470.
//                        Farben wie am Gürtel der Figur: Futteral 0x4a3020, Griff 0xd9a64a. Gleich groß wie am Gürtel bei massstab = Maßstab von Ace × 0,5.
//                        zustand: rot (Winkel), kordel 0/1. punkte: griff (Mitte des Griffs), oese (oben an der Kordel, hier hängt er), spitze, boden.
//   erstelleSakeSchale   rote Sake-Schale mit goldenem Rand (dieselbe Zeichnung wie schale() aus /flach2d/hilf_brueder_plus.js, Radius 52). 104 breit, 43 hoch.
//                        zustand: fuell 0..1 (Sake), neigen (Winkel). punkte: griff = boden (unter dem Fuß), rand, mitte.
//
// BAUSTEINE FÜR ORTE (in baue(b, opt) eines Orts, VOR ort.fertig())
//   grabBeigaben(ort, b, schicht, o)   Aces Hut (D8) auf dem Grabstein, Dolch daran, Sake-Schalen davor. → { anker, setzeSchale3(an) }
//   sonneSinkt(ort, schicht, o)        Sonnenscheibe an einem Knoten, sinkt von o.zeit[0] bis o.zeit[1] um o.hub auf die Endhöhe o.y.
//   marineFern(ort, b, o)              Marine-Schiffe (Schiff S4, variante 'fern') als Schattenrisse am Horizont, Suchlichter schwenken. → { schiffe, halter }
//   gewitter(ort, schicht, o)          dunkle Wolkenbank über dem Horizont und ferne dünne Blitze (o.blitz = [t, …]; nie Vollbild). → { blitzPunkte }
//   schattenLeute(ort, schicht, o)     drei große, ruhige Schatten von Männern an einer Wand (wiegen leicht, kein Schlag).
//   staubImLicht(ort, schicht, o)      Staubkörner schweben in einem Lichtkegel (Viereck o.kegel).
//
// EIGENE KLEINE ORTE (in der Szene: const z = legeOrt(b, baueLaub, { … }); je Bild z.zeichne(t))
//   baueLaub(b, opt)   fallendes Laub in drei Farben nacheinander (B04: die Monate vergehen). Ebene 86, Parallaxe 1,1. Folgt der Kamera:
//                      z.zeichne(t) deshalb NACH kamera(b, t, …) rufen (es liest b.kamera).
//                      opt.zeiten [t0, t1, t2, t3]: grün ab t0, gelb ab t1, rot ab t2, Ende t3 (Standard [0, 1.3, 2.6, 3.9]). opt.n je Farbe (30),
//                      opt.farben [[…], […], […]], opt.groesse (56), opt.fall (px/s, 190), opt.folge: false = festes Feld opt.bereich [x0, y0, x1, y1].
//                      mehr: stufe(t) → 0…3 (welche Farbe gerade fällt, mit Nachkomma).
import * as THREE from 'three';
import { Ort, wolke, blattForm, dunkler, heller, mische, zufall, klemme } from './bau_ort.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { kurve, TINTE } from '/flach2d/tusche_plus.js';
import { huelle, rot } from '/flach2d/wesen_plus.js';
import { fs, schale } from '/flach2d/hilf_brueder_plus.js';
import { erstelleAceHut } from '/flach2d/dinge_ace_plus.js';
import { erstelleKriegsschiff } from '/flach2d/schiffe_ace_plus.js';

const mod = (a, n) => ((a % n) + n) % n;
const weich = (v) => { const k = klemme(v); return k * k * (3 - 2 * k); };
/** Fremde Gruppe (Dinge) als eigene Ebene in den Ort hängen: legeOrt legt sie mit auf die Bühne, zeigeOrt schaltet sie mit. */
function haengeEin(ort, halter, ebene, parallaxe = 1) {
  halter.renderOrder = ebene; halter.traverse((o) => { if (o.isGroup) o.renderOrder = ebene; });   // innere Gruppen brauchen dieselbe Ebene
  ort._figuren.push({ gruppe: halter, ebene, parallaxe });
  return halter;
}

// =====================================================================================================================
//  DING: ACES DOLCH (I06 am Grab)
// =====================================================================================================================
const FUT = fs(0x4a3020), GRIFF = fs(0xd9a64a), BESCHLAG = fs(0xc48a2e);
export function erstelleAceDolch(stil, o = {}) {
  const Z = { rot: 0, kordel: 1 };
  return huelle(stil, 'acedolch', o, Z, (T, Z, fig) => {
    const P = ([x, y, e]) => { const q = rot([x, y], Z.rot); return e ? [q[0], q[1], 1] : q; }, p = (l) => l.map(P);
    if (Z.kordel > 0.5) {                                                                              // Kordel: Schlaufe vom Knauf nach oben
      const k = p([[-4, 190], [-15, 246], [-7, 300], [0, 306], [8, 300], [17, 246], [5, 190]]);
      T.linie(k, 10, TINTE, { a: 1, e: 1 }); T.linie(k, 5.5, 0x9a6a40, { a: 1, e: 1 });
    }
    const fut = T.form([kurve(p([[-31, 40, 1], [31, 40, 1], [31, -50], [24, -122], [6, -166, 1], [-13, -138], [-27, -64]]))], FUT, { d: 8, kontur: 5.5, schraff: false });   // Futteral
    T.linie(p([[-13, 24], [-15, -58], [-8, -120]]), 4.5, 0x8a5a38, { ref: fut });                      // helle Naht (wie an der Figur)
    T.linie(p([[-30, -22], [0, -30], [31, -26]]), 7, 0x2a180c, { ref: fut, a: 1, e: 1 });               // Riemen quer
    T.form([kurve(p([[-35, 26, 1], [35, 26, 1], [35, 48, 1], [-35, 48, 1]]))], BESCHLAG, { d: 3, kontur: 4.5, schraff: false });                            // Mundblech
    T.form([kurve(p([[-48, 48, 1], [48, 48, 1], [43, 68, 1], [-43, 68, 1]]))], GRIFF, { d: 4, kontur: 4.5, schraff: false });                               // Parierstück
    const gr = T.form([kurve(p([[-18, 68, 1], [18, 68, 1], [22, 120], [18, 170, 1], [-18, 170, 1], [-22, 120]]))], GRIFF, { d: 6, kontur: 4.5, schraff: false });   // Griff
    for (const v of [86, 106, 126, 146]) T.linie(p([[-20, v], [20, v + 9]]), 3.4, 0x8a5a38, { ref: gr, a: 1, e: 1 });                                         // Wicklung
    const kn = P([0, 182]); T.form([ellipse(kn[0], kn[1], 23, 19, Z.rot, 16)], BESCHLAG, { d: 4, kontur: 4.5, schraff: false });                            // Knauf
    T.linie(p([[-10, 190], [-2, 194]]), 3, 0xffe9a6, { a: 1, e: 1 });
    fig.pt = { griff: { p: P([0, 120]), a: Z.rot }, oese: { p: P([0, 304]), a: Z.rot }, spitze: { p: P([6, -166]), a: Z.rot }, boden: { p: P([6, -170]), a: 0 }, mitte: { p: P([0, 0]), a: Z.rot } };
  });
}

// =====================================================================================================================
//  DING: SAKE-SCHALE (I06: zwei stehen am Grab, die dritte stellt Sabo ab · auch für C01 in der Hand)
// =====================================================================================================================
export function erstelleSakeSchale(stil, o = {}) {
  const Z = { fuell: 0.8, neigen: 0 }, r = 52;
  return huelle(stil, 'sakeschale', o, Z, (T, Z, fig) => {
    const w = Z.neigen, M = ([u, v]) => [u * Math.cos(w) + v * Math.sin(w), -u * Math.sin(w) + v * Math.cos(w)];
    schale(T, [0, 0], r, klemme(Z.fuell), w);
    fig.pt = { griff: { p: M([0, -r * 0.7]), a: -w }, boden: { p: M([0, -r * 0.7]), a: 0 }, rand: { p: M([r, 0]), a: -w }, mitte: { p: [0, 0], a: -w } };
  });
}

// =====================================================================================================================
//  GRAB: Hut, Dolch, Schalen (treppe_grab.js, opt.ace)
// =====================================================================================================================
/**
 * o: x (Mitte des Steins), oben (Oberkante des Steins), fuss (Unterkante des Sockels), massstab (Maßstab der Figuren im Bild, Standard 0.46:
 *    der Hut ist dann so groß wie auf Aces Kopf), ebene (28), schalen 0…3 (wie viele von Anfang an stehen, Standard 2),
 *    schale3 (Sekunde, ab der die dritte Schale steht; null = nie, außer schalen = 3), hut, dolch (false = weglassen), staub 0…1 (Staub auf dem Hut).
 * Rückgabe: { anker: { hut, dolch, schale_1, schale_2, schale_3, schalen }, setzeSchale3(an) }. Die Schalen-Anker sind die Standpunkte (Unterkante Mitte).
 */
export function grabBeigaben(ort, b, schicht, o = {}) {
  const { x = 300, oben = 1026, fuss = 438, massstab = 0.46, ebene = 28, schalen = 2, schale3 = null } = o, k = massstab / 0.46;
  const halter = new THREE.Group(), anker = {}, st = b.stil;
  if (o.dolch !== false) {                                                                             // Dolch hängt rechts neben der Inschrift, die Kordel verschwindet unter der Hutkrempe
    const ms = 0.4 * k, d = erstelleAceDolch(st, { x: 0, y: 0, massstab: ms }); d.zustand.rot = 0.07; d.aktualisiere();
    const oe = d.punkte().oese.p, ziel = [x + 52 * k, oben - 14 * k];
    d.wurzel.position.set(ziel[0] - oe[0] * ms, ziel[1] - oe[1] * ms, 0); halter.add(d.wurzel);
    const g = d.punkte().griff.p; anker.dolch = [d.wurzel.position.x + g[0] * ms, d.wurzel.position.y + g[1] * ms];
  }
  if (o.hut !== false) {                                                                               // Hut sitzt schief oben auf dem Stein, der Riemen mit dem Schädel hängt vorn herunter
    const ms = massstab * 1.063, h = erstelleAceHut(st, { x: 0, y: 0, massstab: ms });
    Object.assign(h.zustand, { kipp: o.kipp ?? 0.1, riemen: o.riemen ?? 1, staub: o.staub ?? 0 }); h.aktualisiere();
    const kp = h.punkte().kopf.p, ziel = [x - 4 * k, oben - 20 * k];
    h.wurzel.position.set(ziel[0] - kp[0] * ms, ziel[1] - kp[1] * ms, 0); halter.add(h.wurzel);
    anker.hut = [ziel[0], ziel[1] + 60 * k];
  }
  // Schalen im Gras vor dem Sockel (die dritte steht rechts, auf der Seite, von der Sabo kommt)
  const sy = fuss - 40 * k, sx = [x - 92 * k, x, x + 92 * k], ms = 0.62 * k, sch = [], schatten = [];
  sx.forEach((cx, i) => {
    const m = schicht.maler({ kontur: 0 }); m.flach(ellipse(0, 0, 44 * k, 9 * k, 0, 16), 0x5f8c56, { alpha: 0.8 }); m.mesh.position.set(cx + 6 * k, sy - 2 * k, 0); schatten.push(m.mesh);
    const d = erstelleSakeSchale(st, { x: 0, y: 0, massstab: ms }); d.aktualisiere();
    const bp = d.punkte().boden.p; d.wurzel.position.set(cx - bp[0] * ms, sy - bp[1] * ms, 0); halter.add(d.wurzel); sch.push(d);
    anker['schale_' + (i + 1)] = [cx, sy];
  });
  anker.schalen = [x, sy];
  let hand = null;                                                                                     // setzeSchale3(true/false) übersteuert die Zeit
  const zeige = (t) => sch.forEach((d, i) => { const an = i < schalen || (i === 2 && (hand ?? (schale3 != null && t >= schale3))); d.wurzel.visible = an; schatten[i].visible = an; });
  ort.jeBild(zeige);
  haengeEin(ort, halter, ebene, 1);
  return { anker, halter, setzeSchale3(an) { hand = an == null ? null : !!an; } };
}

// =====================================================================================================================
//  SONNE SINKT (corvo_berg.js, teil 'klippe', opt.sonne = [t0, t1])
// =====================================================================================================================
/** o: x, y (Endlage der Mitte), r, zeit [t0, t1], hub (so viel höher steht sie bei t0, Standard 240), farbe. Vor t0 steht sie oben, nach t1 in der Endlage. */
export function sonneSinkt(ort, schicht, o = {}) {
  const { x = 640, y = 880, r = 150, hub = 240, farbe = 0xfff0c0 } = o, [t0, t1] = o.zeit ?? [0, 4];
  const kn = schicht.knoten(), m = schicht.maler({ kontur: 0, ohneTon: true, eltern: kn });
  m.flach(ellipse(0, 0, r * 1.9, r * 1.9, 0, 40), 0xffffff, { alpha: 0.14 }); m.flach(ellipse(0, 0, r, r, 0, 40), farbe);
  const lage = (t) => y + hub * (1 - weich((t - t0) / Math.max(0.01, t1 - t0)));
  ort.jeBild((t) => { kn.position.set(x, lage(t), 0); });
  return { knoten: kn, lage };
}

// =====================================================================================================================
//  MARINE-SCHIFFE AM HORIZONT (A02: corvo_berg.js, teil 'klippe', opt.marine)
// =====================================================================================================================
/**
 * Schiff S4 (erstelleKriegsschiff, variante 'fern') als dunkle Schattenrisse auf der Wasserlinie y, Suchlichter schwenken, Rümpfe schaukeln.
 * o: y (Wasserlinie = Horizont), ebene (11), parallaxe (0.25 = wie das ferne Meer), farbe (Schattenfarbe), licht 0…1, ab (Sekunde, ab der sie zu sehen sind),
 *    schiffe: [{ x, massstab, richtung (1 = Bug rechts, −1 = Bug links), fahrt (px/s), farbe }] (Standard: drei Schiffe bei x 170, 600, 950).
 */
export function marineFern(ort, b, o = {}) {
  const { y = 980, ebene = 11, parallaxe = 0.25, farbe = 0x4a4660, licht = 1, ab = null } = o;
  const liste = o.schiffe ?? [{ x: 170, massstab: 0.054, richtung: 1 }, { x: 600, massstab: 0.038, richtung: -1 }, { x: 950, massstab: 0.046, richtung: -1 }];
  const halter = new THREE.Group(), schiffe = [];
  liste.forEach((q, i) => {
    const ms = q.massstab ?? 0.055, d = erstelleKriegsschiff(b.stil, { x: 0, y: 0, massstab: ms, variante: 'fern' });
    Object.assign(d.zustand, { wasser: 0, farbe: q.farbe ?? farbe, farbeSegel: q.farbeSegel ?? heller(q.farbe ?? farbe, 0.16), suchlicht: licht, lichtT: i * 2.3 });
    d.aktualisiere(); d.wurzel.scale.x = ms * (q.richtung ?? 1);
    const w = d.punkte().wasser, wy = (w?.p ?? w ?? [0, 0])[1];
    halter.add(d.wurzel); schiffe.push({ d, q, ms, wy, i });
  });
  ort.jeBild((t) => {
    halter.visible = ab == null || t >= ab;
    if (!halter.visible) return;
    for (const { d, q, ms, wy, i } of schiffe) {
      d.zustand.lichtT = t * 1.15 + i * 2.3; d.zustand.wiegen = t * 0.9 + i * 1.7; d.zustand.wind = t + i; d.aktualisiere();
      d.wurzel.position.set(q.x + (q.fahrt ?? 0) * t, y - wy * ms - 6 + Math.sin(t * 0.9 + i * 1.7) * 2, 0); d.wurzel.rotation.z = 0.02 * Math.sin(t * 0.9 + i * 1.7 + 1);
    }
  });
  haengeEin(ort, halter, ebene, parallaxe);
  return { schiffe: schiffe.map((s) => s.d), halter };
}

// =====================================================================================================================
//  GEWITTER AM HORIZONT (F04, G01: meer.js, opt.gewitter / opt.blitz)
// =====================================================================================================================
/**
 * Dunkle Wolkenbank (zwei Reihen) über dem Horizont, zieht langsam. Der flache Bauch schwebt o.luft px über dem Horizont (darunter bleibt ein Streifen Himmel),
 * unter jeder zweiten Wolke hängt ein Regenschleier. Blitze: dünne gezackte Linie aus dem Wolkenbauch zum Horizont, 0,35 s, flackert zweimal,
 * dazu ein kleiner Schein in der Wolke. Kein Aufhellen des ganzen Bildes.
 * o: x0, x1 (Breite der Bank), y (Horizont), hoehe (Höhe der Bank, 330), luft (170), farbe, schatten, hell (Rand im Abendlicht), v (px/s), seed,
 *    blitz: [t, …] (Sekunden), blitzX (Mitte der Blitze, 760), streu (±px, 260), blitzFarbe, blitzRand (Saum), schein (Farbe des Scheins).
 * Rückgabe: { blitzPunkte: [[x, y], …] } (Einschlagpunkte am Horizont, je Blitz einer).
 */
export function gewitter(ort, schicht, o = {}) {
  const { x0 = ort.x0 - 300, x1 = ort.x1 + 300, y = 1000, hoehe = 330, luft = 170, farbe = 0x6c5a7c, v = 7, seed = 17, blitzX = 760, streu = 260, blitzFarbe = 0xfff8dc } = o;
  const sf = o.schatten ?? dunkler(farbe, 0.34), rz = zufall(seed), zeiten = (Array.isArray(o.blitz) ? o.blitz : o.blitz != null ? [o.blitz] : []).map(Number).filter((q) => Number.isFinite(q));
  const DAUER = 0.35, an = (u) => (u >= 0 && u < 0.09) || (u >= 0.15 && u < 0.24) || (u >= 0.28 && u < DAUER), basis = y + luft;
  // hintere Wolkenreihe: heller, höher
  const lauf = x1 - x0, reihen = [], reihe = (r, f, hh, dy, kon) => {
    const n = Math.max(4, Math.round(lauf / 500));
    for (let i = 0; i < n; i++) {
      const bb = 640 + rz() * 360, m = schicht.maler({ kontur: kon, ohneTon: true });
      if (r && i % 2 === 0) for (let q = 0; q < 12; q++) { const rx = -bb * 0.3 + q * 30 + rz() * 10; m.linie([[rx, 6], [rx - 44, -(luft + dy) - 4]], 2.2, sf, { alpha: 0.3 }); }   // Regenschleier bis zum Horizont
      wolke(m, 0, 0, bb, hh * (0.75 + 0.45 * rz()), { seed: seed + i * 3 + r * 11, farbe: f, schattenFarbe: r ? sf : mische(f, sf, 0.6), kontur: kon, n: 5 });
      reihen.push({ m, x: (i + 0.5 * r) * (lauf / n) + (rz() - 0.5) * 120, y: basis + dy + rz() * 24, v: v * (r ? 1 : 0.6) });
    }
  };
  reihe(0, mische(farbe, o.hell ?? heller(farbe, 0.4), 0.45), hoehe * 0.62, hoehe * 0.3, 2.2);
  // Blitze: liegen HINTER der vorderen Wolkenreihe, kommen unten aus dem Wolkenbauch und enden am Horizont
  const blitze = zeiten.map((t0) => {
    const bx = blitzX + (rz() - 0.5) * 2 * streu, top = basis + 70, pl = [[bx, top]], n = 7;
    for (let j = 1; j <= n; j++) pl.push([bx + (rz() - 0.5) * 60 + (j / n) * (rz() - 0.5) * 110, top - (top - (y - 8)) * (j / n) + (j < n ? (rz() - 0.5) * 14 : 0)]);
    const m = schicht.maler({ kontur: 0, ohneTon: true });
    const a = pl[4], ast = [a, [a[0] + 30 + rz() * 30, a[1] - 34], [a[0] + 44 + rz() * 50, a[1] - 78]], rand = o.blitzRand ?? dunkler(farbe, 0.1);
    m.linie(pl, [15, 8], rand, { alpha: 0.75 }); m.linie(ast, [8, 4], rand, { alpha: 0.75 });                 // dunkler Saum: der Blitz bleibt auch vor hellem Abendhimmel lesbar
    m.linie(pl, [7, 3.4], blitzFarbe); m.linie(ast, [3.4, 1.6], blitzFarbe);
    m.mesh.visible = false;
    return { t0, m, x: bx, fuss: [pl[n][0], y] };
  });
  reihe(1, farbe, hoehe * 0.6, 0, 2.8);
  // Schein im Wolkenbauch über dem Blitz (weich, drei Ringe)
  const glut = blitze.map((bl) => { const m = schicht.maler({ kontur: 0, ohneTon: true }); for (const [rx, ry, al] of [[200, 58, 0.3], [130, 36, 0.3], [70, 18, 0.35]]) m.flach(ellipse(0, 0, rx, ry, 0, 24), o.schein ?? heller(farbe, 0.5), { alpha: al }); m.mesh.position.set(bl.x, basis + 46, 0); m.mesh.visible = false; return m; });
  ort.jeBild((t) => {
    for (const q of reihen) q.m.mesh.position.set(x0 + mod(q.x + q.v * t, lauf), q.y, 0);
    blitze.forEach((bl, i) => { const u = t - bl.t0, s = an(u); bl.m.mesh.visible = s; glut[i].mesh.visible = u >= 0 && u < DAUER + 0.1; if (glut[i].mesh.visible) glut[i].mesh.scale.setScalar(s ? 1 : 0.6); });
  });
  return { blitzPunkte: blitze.map((bl) => bl.fuss) };
}

// =====================================================================================================================
//  RUHIGE SCHATTEN AN DER WAND (B05: muellberg_schuppen.js, teil 'schatten', opt.schatten = 'ruhig')
// =====================================================================================================================
/**
 * Drei große Schatten von Männern (Piraten) an einer hellen Wand: links ein Breiter mit Kopftuch, den Säbel aufrecht in der Hand, in der Mitte ein Langer mit Hut,
 * rechts ein Gedrungener, die Keule hängt nach unten. Sie stehen ruhig, wiegen leicht und wachsen und schrumpfen mit dem Lampenlicht. Kein Schlag, kein Kind.
 * o: x (Mitte, 555), y (Fußlinie, 470), farbe (0x3a2418), k (Größe, 0.64), abstand (300 px zwischen den Männern), lampe [x, y] (Stelle der Lampe; die Schatten kippen leicht von ihr weg).
 */
export function schattenLeute(ort, schicht, o = {}) {
  const { x = 555, y = 470, farbe = 0x3a2418, k = 0.64, abstand = 300 } = o, kn = [];
  const mann = (dx, sk, zeichne, ph) => {
    const g = schicht.knoten(), m = schicht.maler({ eltern: g, kontur: 0, ohneTon: true });
    zeichne(m); g.position.set(x + dx, y, 0); kn.push({ g, sk: sk * k, ph, x0: x + dx });
  };
  const rund = (m, pts, it = 2) => m.flach(chaikin(pts, it), farbe);
  const glied = (m, a, b, w) => {                                                                       // Arm- oder Beinstück: Band von a nach b, an beiden Enden rund
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2;
    m.flach([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], farbe);
    m.flach(ellipse(a[0], a[1], w / 2, w / 2, 0, 14), farbe); m.flach(ellipse(b[0], b[1], w / 2, w / 2, 0, 14), farbe);
  };
  const beine = (m, innen, aussen, h) => { for (const s of [-1, 1]) {                                   // zwei Beine mit Stiefel, dazwischen ein Spalt
    m.flach([[s * innen, 0], [s * aussen, 0], [s * (aussen + 8), h], [s * (innen - 8), h]], farbe);
    rund(m, [[s * (innen - 6), 0], [s * (aussen + 34), 0], [s * (aussen + 30), 34], [s * aussen, 62], [s * innen, 62]], 1);
  } };
  mann(-abstand, 0.95, (m) => {                                                                          // links: breit, Kopftuch mit Zipfel, Säbel aufrecht in der äußeren Hand
    beine(m, 26, 132, 270);
    rund(m, [[-172, 240], [172, 240], [186, 430], [214, 690], [128, 752], [-128, 752], [-214, 690], [-186, 430]]);
    m.flach([[-58, 730], [58, 730], [58, 800], [-58, 800]], farbe); m.flach(ellipse(0, 862, 98, 110, 0, 24), farbe);
    rund(m, [[-104, 884], [104, 884], [96, 962], [0, 990], [-96, 962]], 1); rund(m, [[90, 910], [176, 950], [214, 900], [160, 890], [120, 862]], 1);   // Kopftuch, Knoten mit Zipfel
    glied(m, [196, 676], [246, 470], 82); glied(m, [246, 470], [232, 280], 72); m.flach(ellipse(232, 262, 46, 46, 0, 14), farbe);                       // innerer Arm hängt
    glied(m, [-196, 676], [-262, 520], 82); glied(m, [-262, 520], [-282, 640], 70); m.flach(ellipse(-282, 652, 44, 44, 0, 14), farbe);                  // äußerer Arm: Unterarm hoch, Faust am Griff
    m.flach(ellipse(-282, 690, 70, 16, 0.1, 12), farbe);                                                                                               // Parierstange
    rund(m, [[-300, 690], [-262, 690], [-262, 860], [-276, 960], [-300, 1012], [-312, 940], [-306, 860]], 1);                                          // Klinge, oben gebogen und spitz
  }, 0.4);
  mann(0, 1, (m) => {                                                                                   // Mitte: lang und schmal, Hut mit Krempe, Arme hängen eng am Körper
    beine(m, 14, 100, 350);
    rund(m, [[-124, 320], [124, 320], [116, 560], [150, 790], [92, 852], [-92, 852], [-150, 790], [-116, 560]]);
    m.flach([[-44, 830], [44, 830], [44, 892], [-44, 892]], farbe); m.flach(ellipse(0, 940, 80, 94, 0, 24), farbe);
    rund(m, [[-184, 984], [184, 984], [156, 1014], [-156, 1014]], 1); rund(m, [[-90, 1004], [90, 1004], [76, 1124], [-76, 1124]], 1);                    // Hut: Krempe und Kopf
    for (const s of [-1, 1]) { glied(m, [s * 138, 782], [s * 166, 600], 58); glied(m, [s * 166, 600], [s * 152, 440], 50); m.flach(ellipse(s * 152, 418, 36, 40, 0, 12), farbe); }
  }, 1.9);
  mann(abstand, 0.95, (m) => {                                                                          // rechts: gedrungen, kahl, Keule hängt an der äußeren Hand herunter
    beine(m, 30, 150, 240);
    rund(m, [[-186, 210], [186, 210], [206, 400], [226, 560], [140, 622], [-140, 622], [-226, 560], [-206, 400]]);
    m.flach([[-70, 600], [70, 600], [70, 652], [-70, 652]], farbe); m.flach(ellipse(0, 704, 108, 104, 0, 24), farbe);
    for (const s of [-1, 1]) m.flach(ellipse(s * 108, 700, 20, 30, 0, 10), farbe);                                                                      // Ohren
    glied(m, [-212, 548], [-258, 360], 88); glied(m, [-258, 360], [-246, 210], 76); m.flach(ellipse(-246, 190, 50, 50, 0, 14), farbe);
    glied(m, [212, 548], [262, 360], 88); glied(m, [262, 360], [256, 210], 76); m.flach(ellipse(256, 190, 50, 50, 0, 14), farbe);
    rund(m, [[240, 200], [274, 200], [312, 56], [300, 20], [232, 20], [214, 56]], 1);                                                                   // Keule
  }, 3.1);
  const lx = o.lampe?.[0] ?? x + 460;
  ort.jeBild((t) => { for (const q of kn) {
    const f = 1 + 0.018 * Math.sin(t * 1.15 + q.ph) + 0.006 * Math.sin(t * 9 + q.ph * 3);              // Lampe pendelt und flackert: Schatten atmen
    q.g.scale.set(q.sk * f, q.sk * (f + 0.012 * Math.sin(t * 0.8 + q.ph)), 1);
    q.g.rotation.z = 0.022 * Math.sin(t * 0.7 + q.ph) + (q.x0 < lx ? 0.02 : -0.02) * Math.sin(t * 1.15);
    q.g.position.x = q.x0 + 10 * Math.sin(t * 1.15 + 0.6);
  } });
  return kn.map((q) => q.g);
}

// =====================================================================================================================
//  STAUB IM LICHTSTRAHL (H01: gefaengnis.js, teil 'zelle', opt.staub)
// =====================================================================================================================
/** o: kegel [[xl_oben, y_oben], [xr_oben, y_oben], [xr_unten, y_unten], [xl_unten, y_unten]], n (26), farbe, seed. Körner steigen langsam und treiben seitwärts. */
export function staubImLicht(ort, schicht, o = {}) {
  const [a, b2, c, d] = o.kegel, n = o.n ?? 26, rz = zufall(o.seed ?? 41), ks = [];
  for (let i = 0; i < n; i++) { const m = schicht.maler({ kontur: 0, ohneTon: true }), g = 3 + rz() * 4; m.flach(ellipse(0, 0, g, g, 0, 8), o.farbe ?? 0xeaf4ff, { alpha: 0.75 }); ks.push({ m, u: rz(), v: rz(), ph: rz() * 6.28, tempo: 0.4 + rz() * 0.9 }); }
  ort.jeBild((t) => { for (const q of ks) {
    const v = mod(q.v + t * 0.022 * q.tempo, 1), yy = d[1] + (a[1] - d[1]) * v, xl = d[0] + (a[0] - d[0]) * v, xr = c[0] + (b2[0] - c[0]) * v;
    const u = 0.08 + 0.84 * q.u + 0.05 * Math.sin(t * 0.5 + q.ph);
    q.m.mesh.position.set(xl + (xr - xl) * u, yy + Math.sin(t * 0.9 + q.ph) * 12, 0);
    const s = (0.55 + 0.45 * Math.sin(t * 1.7 + q.ph)) * Math.min(1, v * 8, (1 - v) * 8); q.m.mesh.scale.set(s, s, 1);
  } });
}

// =====================================================================================================================
//  LAUB IN DREI FARBEN (B04, Satz 23) – eigener kleiner Ort für die Szene
// =====================================================================================================================
const LAUB = [[0x6aa84e, 0x86b86a, 0xa9c86a], [0xe8c04a, 0xf0a23a, 0xd8b45a], [0xc8502c, 0xa8442a, 0x8a5a34]];
export function baueLaub(b, opt = {}) {
  const par = opt.parallaxe ?? 1.1, ort = new Ort(b, { breite: opt.breite ?? 3400, hoehe: 2800, boden: 400 }), s = ort.schicht(opt.ebene ?? 86, par);
  const Zt = opt.zeiten ?? [0, 1.3, 2.6, 3.9], farben = opt.farben ?? LAUB, n = opt.n ?? 30, rz = zufall(opt.seed ?? 77), gr = opt.groesse ?? 56, fall = opt.fall ?? 190, UE = 0.3;
  const fest = opt.folge === false ? (opt.bereich ?? [-200, 100, 1300, 2000]) : null, bl = [];
  farben.forEach((fl, k) => { for (let i = 0; i < n; i++) {
    const f = fl[i % fl.length], g = gr * (0.7 + 0.6 * rz()), m = s.maler({ kontur: opt.kontur ?? 2.6 });
    m.teil(blattForm(-g / 2, 0, g, g * 0.36, 0), f); m.linie([[-g / 2, 0], [g * 0.42, 0]], 2, dunkler(f, 0.4));
    bl.push({ m, k, u: rz(), w: rz(), v: 40 + rz() * 90, fall: fall * (0.6 + 0.8 * rz()), ph: rz() * 6.28, dreh: 1 + rz() * 1.8, i });
  } });
  const stufe = (t) => { let q = 0; for (let k = 0; k < farben.length; k++) if (t >= Zt[k]) q = k + klemme((t - Zt[k]) / Math.max(0.01, (Zt[k + 1] ?? Zt[k] + 1.3) - Zt[k])); return q; };
  ort.jeBild((t) => {
    let ax, ay, W, H;
    if (fest) { [ax, ay] = fest; W = fest[2] - fest[0]; H = fest[3] - fest[1]; }
    else { const kam = b.kamera ?? { x: 540, y: 960, zoom: 1 }, z = Math.pow(Math.max(0.05, kam.zoom ?? 1), par); W = 1080 / z + 300; H = 1920 / z + 300; ax = 540 + par * (kam.x - 540) - W / 2; ay = 960 + par * (kam.y - 960) - H / 2; }
    for (const q of bl) {
      const a = Zt[q.k], e = Zt[q.k + 1] ?? a + 1.3, sicht = weich((t - a) / UE) * (1 - weich((t - e) / UE));
      q.m.mesh.visible = sicht > 0.01; if (!q.m.mesh.visible) continue;
      const wx = q.u * 4000 + q.v * t + Math.sin(t * 1.3 + q.ph) * 46, wy = q.w * 4000 - q.fall * t;      // Weltlage, ins Feld um die Kamera gefaltet
      q.m.mesh.position.set(ax + mod(wx - ax, W), ay + mod(wy - ay, H), 0);
      q.m.mesh.rotation.z = t * q.dreh + q.ph; q.m.mesh.scale.set(sicht, sicht * (0.68 + 0.32 * Math.sin(t * 2.6 + q.ph)), 1);
    }
  });
  return ort.fertig({ mitte: [540, 400] }, { stufe });
}
