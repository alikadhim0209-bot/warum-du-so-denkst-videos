// figur_blackbeard_plus.js – Blackbeard (Marshall D. Teach, One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (25.12.2026). Für den Film „aceleben01“.
// Aufruf: erstelleBlackbeard(stil, { x, y, massstab, outfit: 'bord' | 'mantel' }). Gleiche Bedienung wie Ruffy/Ace/Admiral
//   (POSEN, GRENZEN, MASSE, pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere).
// MASSSTAB: gebaut in einem eigenen Bauraum (Scheitel 1828, mit Kopftuch rund 1835), das Wurzel-Objekt wird um SK = 1,6 vergrößert.
//   Echt 3,44 m = HOEHE_PX 2924 px (850 px je Meter). `massstab` = 1 ist der echte Maßstab.
//   EMPFOHLENER FILM-MASSSTAB: FILM_MASSSTAB = 0.62 → rund 1820 px neben Ace (1573 px, mit Hut rund 1900). Im Film: massstab: MS * FILM_MASSSTAB.
//   SK × Film-Maßstab = 0,99 → die Linien sind so dick wie bei Ace.
// MERKMALE (Wiki war beim Bau nicht erreichbar, onepiece.fandom.com ist im Netz der Sitzung gesperrt → alles nach dem Steckbrief
//   anime-aceleben01/figuren_neu.md Abschnitt 5 und aus dem Gedächtnis; als „angenommen“ zu lesen, bitte abnehmen lassen):
//   Fass-Körper mit rundem Bauch, kurze dünne Beine, kräftige weiche Arme. Runder breiter Kopf, dicke Wangen, Doppelkinn.
//   Sehr breiter Mund mit ZAHNLÜCKEN (oben und unten, in jeder Mundform mit Zähnen), große krumme Nase mit roter Spitze,
//   kleine Kreis-Augen mit kleiner Pupille, dicke schwarze Brauen. Schwarze wirre Locken bis in den Nacken, schwarzer Zackenbart
//   rund um den Kiefer, Stoppeln auf der Oberlippe, schwarzes Kopftuch mit Knoten an der Seite (Bild rechts). Brusthaar, Nabel.
// OUTFIT 'bord' (als Mann in Whitebeards Crew): weißes, etwas schmutziges Hemd, vorn ganz offen, Ärmel hochgekrempelt, grüne Hose,
//   gelbe Schärpe, schwarze Stiefel. Kein Schmuck, keine Waffen.
// OUTFIT 'mantel' (als Kapitän): Hemd dunkelrot, großer schwarzer Kapitänsmantel mit goldener Kante lose über den Schultern
//   (leere Ärmel hängen außen), zwei Perlenketten, goldene Ringe mit Steinen an allen Fingern, in der Schärpe drei Pistolengriffe,
//   an der Schärpe eine Flasche (nur Formen, nicht benutzt).
// GESICHTER: standard (= grinsen), lachen, neutral, ernst, wut, traurig, schreck, gier, hohn.
// POSEN: stehen (Grundhaltung für den Motor: Arme hängen), schaerpe (Daumen in der Schärpe), kuchen (hält Kuchenstück und Teller),
//   essen, lachen, lachen_teller (lacht, die linke Hand hält weiter den Teller), abwinken (linke Hand), abwinken_teller (rechte Hand winkt ab,
//   die linke hält den Teller), lauern, sitzen (breitbeinig, Sitzfläche bei SITZ_HOEHE), sitzen_reichen / sitzen_reichen_L (sitzt und reicht
//   die Hand), hand_reichen (rechte Hand = Bild links), hand_reichen_L (linke Hand = Bild rechts).
// ÜBERGÄNGE (posenFolge mischt die Gelenkwinkel roh): Der Ellbogen läuft bei 'essen' durch die volle Beuge. Darum liegt die Gelenkgrenze
//   des Unterarms bei 3,15 (kein Anschlag, kein Sprung). Von und nach 'essen' nur über kuchen, stehen, schaerpe, lachen, lachen_teller, lauern
//   gehen, NIE direkt zu abwinken*, hand_reichen* (der Unterarm würde eine ganze Runde drehen). pruef_skelett.mjs prüft alle Übergänge.
// HILFEN (unten in dieser Datei): gehOpt(fig) und gehArme(fig) für das Gehen mit gehen() aus dem Motor (Füße breit, Arme außen am Bauch).
// ZUSTAND (je Bild NACH der Grundhaltung setzen):
//   Z.dunkel 0…1 (Finsternis an der Hand Z.dunkelHand 'R' | 'L' | 'beide': 0 aus, 0,5 Rauch um die Finger, ab 0,75 Hand schwarz mit violettem Rand),
//   Z.dunkelT (Zeit in Sekunden, bewegt den Rauch), Z.gesichtSchatten 0…1 (Schatten über Stirn und Augen, Augen bleiben hell; gesicht('gier') setzt 1),
//   Z.nick −1…1 (Kopf im Nacken … Kopf gesenkt), Z.wackel −1…1 (Bauch wippt, z. B. sin(t × 14) beim Lachen),
//   Z.halt.L/R = 'kuchen' | 'teller' | null, Z.biss 0…1 (so viel vom Kuchenstück ist abgebissen, ab 0,97 ist es weg), Z.wind / Z.windY (Mantel, Haare, Tuch, Schärpe), Z.hand.L/R = 'locker' | 'offen' | 'faust' | 'zeigen',
//   Z.daumen.L/R = 1 | −1 (−1 = Handfläche zur Kamera: keine Nägel, Handlinien), Z.arm.L/R = 'hinter' | 'vor' | 'ganz_hinten', dazu wie überall lid, mundAuf, blick, dreh, braue, pupille, bein, fuss.
// FARBEN: siehe C (je Material 5 Töne: h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz).
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const HOEHE_PX = 2924, FILM_MASSSTAB = 0.62, SK = 1.6;
/** Maße des Skeletts im Bauraum (vor SK) */
export const MASSE = { oberarm: 285, unterarm: 265, oberschenkel: 370, unterschenkel: 360, knoechel: 84, scheitel: 1828 };
/** Höhe der Sitzfläche für die Pose 'sitzen' im Bauraum. Welt: SITZ_HOEHE × SK × massstab über dem Standort der Figur. */
export const SITZ_HOEHE = 420;
/** Posen, in denen die Oberschenkel zur Kamera zeigen (verkürzt gezeichnet) */
export const VERKUERZT = ['sitzen'];
const mk = (h, s, r, l, g) => ({ h, s, r, l, g });
export const F = { zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, nagel: 0xfbdcc4, rot: 0xcf7862, brusthaar: 0x3a2a26, schatten: 0x2a1c30, violett: 0x9a7ae0 };
export const C = {
  haut: mk(0xdea083, 0xbd7353, 0xce8a6b, 0x7a3c28, 0xf3cdb6), haar: mk(0x19171e, 0x0b0a0f, 0x3c3f5a, 0x585d7a, 0x6a6f8c),
  tuch: mk(0x23222a, 0x100f14, 0x4f5269, 0x6a6d85, 0x8386a0), hemdWeiss: mk(0xefe9d8, 0xb0adb8, 0xd2cec6, 0x807c8c, 0xfffdf6),
  hemdRot: mk(0xa3272c, 0x5f1a21, 0x862024, 0x361015, 0xd19396), hose: mk(0x3f6b3a, 0x284028, 0x345830, 0x18251a, 0x9fb59c),
  schaerpe: mk(0xe4b83a, 0xb97f20, 0xcf9c2d, 0x6e4612, 0xf7e296), stiefel: mk(0x1e1c20, 0x0c0b0e, 0x4c4a58, 0x67657a, 0x807e94),
  mantel: mk(0x26242d, 0x111016, 0x565a78, 0x6a7090, 0x8a90ae), gold: mk(0xf3c93c, 0xa8761c, 0xd4a82e, 0x6e4a10, 0xfff0a0),
  finster: mk(0x140e1e, 0x07050c, 0x5a3a8c, 0x2a1c48, 0x9a7ae0),
  holz: mk(0x7a4a2a, 0x4a2a16, 0x66401f, 0x2c170a, 0xb98a5c), stahl: mk(0x8b929e, 0x525866, 0x727885, 0x30343e, 0xdde1e8),
  glas: mk(0x4a6a52, 0x2a4034, 0x3e5a46, 0x15241b, 0xa9c8ae), teller: mk(0xf4f1e8, 0xb4b8c6, 0xd6d8e0, 0x7d8498, 0xffffff),
  kuchen: mk(0xe9c27a, 0xb98a44, 0xd4a85e, 0x6e4a1c, 0xfbe6b4), sahne: mk(0xfbf3e2, 0xc9c2c8, 0xe4dcd4, 0x8a8494, 0xffffff),
};
// unterarm 3.15 (mehr als π): Der Ellbogen darf im Übergang durch die volle Beuge laufen (Hand geht am Körper entlang zum Mund).
// Mit 2.6 kippte der Anschlag bei π von +2.6 auf −2.6 und die Hand sprang. In den fertigen Posen bleibt die Beuge unter BEUGE_MAX.
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 3.15, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
/** größte Beuge des Ellbogens in einer fertigen Pose (geprüft in pruef_skelett.mjs) */
export const BEUGE_MAX = 2.6;
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// Handformen: Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x. Dicke, kurze Finger.
const HAND = {
  locker: { fl: [[-21, -8], [-30, 22], [-31, 50], [-13, 63], [15, 63], [30, 46], [28, 14], [20, -8]],
    f: [[[21, 52], [24, 74], [20, 89], [13, 99]], [[7, 57], [8, 82], [4, 98], [-3, 108]], [[-8, 56], [-9, 78], [-13, 93], [-19, 102]], [[-22, 50], [-25, 67], [-28, 78], [-32, 86]]],
    d: [[22, 14], [40, 36], [40, 60]] },
  offen: { fl: [[-21, -8], [-32, 22], [-33, 50], [-13, 63], [15, 63], [32, 46], [29, 14], [20, -8]],
    f: [[[23, 52], [35, 78], [41, 95], [45, 108]], [[8, 58], [12, 88], [14, 106], [15, 120]], [[-9, 57], [-13, 84], [-16, 101], [-19, 114]], [[-24, 50], [-35, 70], [-41, 83], [-46, 93]]],
    d: [[22, 12], [50, 28], [67, 47]] },
  faust: { fl: [[-22, -8], [-34, 16], [-36, 40], [-28, 57], [0, 62], [27, 58], [35, 40], [32, 14], [21, -8]],
    f: [[[23, 44], [24, 58], [23, 64], [22, 60]], [[8, 48], [8, 63], [8, 69], [8, 64]], [[-8, 47], [-9, 61], [-9, 67], [-9, 62]], [[-23, 42], [-25, 54], [-25, 60], [-24, 55]]],
    d: [[28, 12], [40, 30], [32, 50]] },
  zeigen: { fl: [[-22, -8], [-34, 16], [-36, 40], [-28, 57], [0, 62], [27, 58], [35, 40], [32, 14], [21, -8]],
    f: [[[23, 52], [27, 82], [29, 102], [30, 118]], [[8, 48], [8, 63], [8, 69], [8, 64]], [[-8, 47], [-9, 61], [-9, 67], [-9, 62]], [[-23, 42], [-25, 54], [-25, 60], [-24, 55]]],
    d: [[28, 12], [40, 30], [30, 48]] },
};
HAND.zeig = HAND.zeigen;
const FR = [10.6, 11, 10.5, 9.2];
const STEIN = [0xc9222b, 0x3a7ac8, 0x3f9a52, 0x8a4ab0];

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links. Sehr breit.
const MUND = {
  grinsen: { o: [[-78, 82, 1], [-42, 64], [0, 59], [42, 64], [78, 82, 1]], u: [[62, 46], [32, 28], [0, 23], [-32, 28], [-62, 46]], zahn: 'ganz', falten: 1 },
  lachen: { o: [[-74, 80, 1], [-40, 66], [0, 62], [40, 66], [74, 80, 1]], u: [[66, 44], [38, 10], [0, 2], [-38, 10], [-66, 44]], zahn: 'beide', kiefer: 16, falten: 1 },
  zu: { linie: [[-44, 60], [-20, 54], [8, 53], [40, 58]] },
  ernst: { linie: [[-38, 54], [0, 57], [38, 53]] },
  gier: { linie: [[-30, 56], [0, 55], [30, 57]] },
  boese: { mund: 'hohn', auge: 'kreis', zorn: 1, hoch: -0.6, pupille: 0.5, schatten: 1 },
  boese_lachen: { mund: 'lachen', auge: 'kreis', zorn: 1.1, hoch: -0.6, pupille: 0.45, schatten: 1 },
  hohn: { o: [[-64, 62, 1], [-36, 55], [0, 55], [40, 65], [80, 92, 1]], u: [[66, 62], [36, 37], [0, 27], [-34, 29], [-56, 43]], zahn: 'ganz', falten: 1 },
  wut: { o: [[-60, 51, 1], [-30, 61], [0, 62], [30, 61], [60, 51, 1]], u: [[64, 25, 1], [30, 19], [0, 18], [-30, 19], [-64, 25, 1]], zahn: 'ganz' },
  traurig: { linie: [[-38, 48], [-13, 56], [13, 56], [38, 48]] },
  schreck: { o: [[-27, 62], [0, 72], [27, 62]], u: [[31, 34], [0, 16], [-31, 34]], kiefer: 10 },
  klein: { o: [[-30, 60, 1], [0, 61], [30, 60, 1]], u: [[20, 48], [0, 43], [-20, 48]], zahn: 'oben' },
};
const GES = {
  standard: { mund: 'grinsen', auge: 'kreis', zorn: 0.1, hoch: 0.15, pupille: 0.6 },
  lachen: { mund: 'lachen', auge: 'bogen', zorn: 0, hoch: 0.7, pupille: 0.6 },
  neutral: { mund: 'zu', auge: 'kreis', zorn: 0, hoch: 0, pupille: 0.6 },
  ernst: { mund: 'ernst', auge: 'kreis', zorn: 0.7, hoch: -0.3, pupille: 0.6 },
  wut: { mund: 'wut', auge: 'kreis', zorn: 1.25, hoch: -0.45, pupille: 0.52 },
  traurig: { mund: 'traurig', auge: 'kreis', zorn: -1, hoch: 0.3, pupille: 0.66 },
  schreck: { mund: 'schreck', auge: 'weit', zorn: -0.4, hoch: 1, pupille: 0.42 },
  gier: { mund: 'gier', auge: 'kreis', zorn: 0.6, hoch: -0.6, pupille: 0.5, schatten: 1 },
  hohn: { mund: 'hohn', auge: 'kreis', zorn: 0.55, hoch: -0.1, pupille: 0.58, einzel: 1 },
};
GES.grinsen = GES.standard;

export function erstelleBlackbeard(stil, { x = 540, y = 230, massstab = 1, outfit = 'bord' } = {}) {
  if (outfit !== 'bord' && outfit !== 'mantel') throw new Error("outfit muss 'bord' oder 'mantel' sein");
  const kap = outfit === 'mantel', HEMD = kap ? C.hemdRot : C.hemdWeiss, HG = 1.4, FS = 1.15;
  const wurzel = new THREE.Group(); wurzel.name = 'blackbeard'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  kn('becken', null, [0, 830]); kn('bauch', 'becken', [0, 960]); kn('brust', 'bauch', [0, 1150]); kn('hals', 'brust', [0, 1470]); kn('kopf', 'hals', [0, 1528]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 235, 1400]); kn('unterarm_' + X, 'oberarm_' + X, [s * 235, 1115]); kn('hand_' + X, 'unterarm_' + X, [s * 235, 850]);
    kn('oberschenkel_' + X, 'becken', [s * 95, 814]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 95, 444]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 95, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos, je Bild setzbar
    lid: 1, mundAuf: 0, blick: [0, 0], dreh: 0, nick: 0, wind: 0, windY: 0, braue: { hoch: 0.15, zorn: 0.1, einzel: 0 }, mund: 'grinsen', auge: 'kreis', pupille: 0.6,
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0, wackel: 0,
    gesichtSchatten: 0, dunkel: 0, dunkelT: 0, dunkelHand: 'R', halt: { L: null, R: null }, biss: 0, outfit,
  };
  let W = {};
  const fk = () => {                                                  // Vorwärtskinematik in Figur-Koordinaten
    W = {};
    const lauf = (n, p, a) => {
      const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z;
      W[n] = { p: P, a: A }; for (const c of b.children) if (c.isBone) lauf(c.name, P, A);
    };
    lauf('becken', [0, 0], 0);
  };
  const an = (n, p) => { const w = W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  const rumpf = (p) => {                                              // Rumpf-Haut: weich zwischen Becken, Bauch und Brust
    const t = kl((p[1] - 860) / 300), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  /** Bauch-Koordinaten: wie R, aber der Bauch atmet und wippt (Z.atem, Z.wackel) */
  const bq = (v) => kl((1190 - v) / 250);
  const BA = (l) => l.map(([u, v, e]) => { const q = bq(v); return rumpf([u * (1 + 0.012 * Z.atem * q - 0.016 * Z.wackel * q), v + 11 * Z.wackel * q, e]); });
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  /** Koordinaten an einem Glied: t entlang (0..1), w quer (positiv = Außenseite der Körperhälfte s) */
  const entlang = (p, q, s, f = 1) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e];
  };
  const zw = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const wx = (t) => Z.wind * 40 * t * t, wy = (t) => Z.windY * 30 * t * t;

  // ---------- Bein: grüne Hose, in den schwarzen Stulpenstiefel gesteckt ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const m = zw(k, f.p, 0.5), lo = Math.hypot(k[0] - h[0], k[1] - h[1]), lu = Math.hypot(m[0] - k[0], m[1] - k[1]), tk = lo / (lo + lu);
    const b = rohr([h, k, m], [[0, 82], [tk * 0.4, 76], [tk * 0.86, 57], [tk, 53], [tk + (1 - tk) * 0.45, 60], [1, 56]], 28, 0.2), r = T.form(b.polys, C.hose, { d: 18 });
    T.falte(r, [b.an(tk - 0.06, 0.9 * s), b.an(tk, 0.35 * s), b.an(tk + 0.04, -0.1 * s)], 12, C.hose);
    T.falte(r, [b.an(0.1, -0.9 * s), b.an(0.17, -0.4 * s), b.an(0.28, -0.1 * s)], 11, C.hose);
    T.falte(r, [b.an(0.84, 0.9 * s), b.an(0.9, 0.3 * s), b.an(0.96, -0.2 * s)], 10, C.hose);
    T.linie([b.an(0.08, 0.86 * s), b.an(0.4, 0.84 * s), b.an(0.8, 0.82 * s)], 2.6, C.hose.l, { ref: r, a: 0.8, e: 0.8 });          // Seitennaht
    if (s < 0) T.linie([b.an(0.14, 0.5), b.an(0.34, 0.56), b.an(0.5, 0.5)], 7, C.hose.g, { ref: r, alpha: 0.7 });
    const Q = entlang(k, f.p, s);
    const sh = T.form([kurve([Q(0.5, -53, 1), Q(0.5, 55, 1), Q(0.76, 46), Q(1.03, 41, 1), Q(1.03, -39, 1), Q(0.76, -44)])], C.stiefel, { d: 10, kontur: 5.5, schraff: false });   // Schaft
    T.linie([Q(0.6, -40), Q(0.82, -36)], 6, C.stiefel.g, { ref: sh, a: 0.6, e: 0.3, alpha: 0.8 });
    const st = T.form([kurve([Q(0.4, -62, 1), Q(0.4, 64, 1), Q(0.47, 68), Q(0.55, 62, 1), Q(0.55, -60, 1), Q(0.47, -66)])], C.stiefel, { d: 8, kontur: 5.5, schraff: false });      // umgeschlagene Stulpe
    T.linie([Q(0.425, -56), Q(0.43, 0), Q(0.425, 58)], 4.4, C.stiefel.g, { ref: st, a: 0.8, e: 0.8 });
    T.linie([Q(0.53, -54), Q(0.535, 0), Q(0.53, 56)], 3, C.stiefel.l, { ref: st, a: 0.8, e: 0.8 });
    const bf = T.form([kurve([[-36, 34], [30, 34], [38, -6], [64, -24], [100, -34], [122, -46], [126, -62], [108, -72, 1], [-40, -72, 1], [-50, -44]].map(fp))], C.stiefel, { d: 9, kontur: 5.5, schraff: false });
    T.linie([[-44, -66], [50, -67], [118, -64]].map(fp), 9, C.stiefel.s, { ref: bf, a: 1, e: 1 });                                  // Sohle
    T.linie([[74, -34], [102, -42], [116, -56]].map(fp), 4.6, C.stiefel.g, { ref: bf });                                            // Kappe glänzt
    for (const [p, q] of [[[2, 6], [22, -2]], [[8, -10], [30, -16]]]) T.linie([p, q].map(fp), 2.6, C.stiefel.l, { ref: bf });
  }
  const BUND = [[-292, 925, 1], [0, 912], [292, 925, 1], [282, 860], [236, 800], [178, 768], [72, 742], [0, 736], [-72, 742], [-178, 768], [-236, 800], [-282, 860]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: C.hose.h });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: C.hose.h, kontur: 0 });
    const l = (q, w, f = C.hose.l, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[2, 800], [4, 770], [0, 738]], 4.4, TINTE);
    for (const s of [-1, 1]) { l(sp([[60, 790], [100, 776], [150, 780]], s), 3.4); l(sp([[20, 760], [50, 768], [80, 786]], s), 3); }
  }

  // ---------- gelbe Schärpe: Wickel um den Bauch, Knoten mit zwei Enden an der rechten Hüfte (Bild links) ----------
  const SCH = [[-290, 922], [-150, 908], [0, 902], [150, 908], [290, 922], [290, 856], [262, 800, 1], [130, 786], [0, 782], [-130, 786], [-262, 800, 1], [-290, 856]];
  function schaerpe() {
    const a = wx(0.6) * 0.5, w = wx(1) * 0.7, y0 = wy(1) * 0.5;
    for (const [d, lg] of [[0, 216], [44, 176]]) {                                                                       // hängende Enden
      const e = T.form([kurve(R([[-274 + d, 850, 1], [-226 + d, 852, 1], [-212 + d + a, 740], [-200 + d + w, 850 - lg + y0, 1], [-256 + d + w, 838 - lg + y0, 1], [-270 + d + a, 740]]))], C.schaerpe, { d: 9, kontur: 5.5 });
      T.falte(e, R([[-248 + d, 840], [-242 + d + a, 760], [-232 + d + w, 870 - lg + y0]]), 9, C.schaerpe);
      for (const u of [-250, -236, -222, -208]) T.linie(R([[u + d + w, 846 - lg + y0], [u + d + w + 2, 832 - lg + y0]]), 2.4, C.schaerpe.l, { a: 0.9, e: 0.6 });   // Fransen
    }
    const r = T.form([kurve(R(SCH))], C.schaerpe, { d: 13 });
    const l = (q, b, f = C.schaerpe.l, o = {}) => T.linie(R(q), b, f, { ref: r, ...o });
    l([[-286, 868], [-140, 848], [0, 843], [140, 848], [286, 868]], 3, C.schaerpe.l, { a: 0.7, e: 0.7 });
    l([[-274, 828], [-130, 812], [10, 808], [150, 814], [274, 832]], 2.6, C.schaerpe.l, { a: 0.5, e: 0.7 });
    l([[-258, 852], [-150, 836], [-50, 830]], 6, C.schaerpe.g, { alpha: 0.8 });
    T.falte(r, R([[200, 900], [214, 860], [206, 816]]), 10, C.schaerpe); T.falte(r, R([[-120, 890], [-108, 850], [-116, 808]]), 9, C.schaerpe);
    const kp = rumpf([-250, 858]), kno = T.form([ellipse(kp[0], kp[1], 36, 31, 0.3)], C.schaerpe, { d: 7, kontur: 5.5, schraff: false });   // Knoten
    T.linie([[kp[0] - 18, kp[1] + 10], [kp[0], kp[1] - 4], [kp[0] + 20, kp[1] + 8]], 3, C.schaerpe.l, { ref: kno });
    if (kap) flasche();
  }
  /** Flasche hängt an einer Schnur an der Schärpe (Bild links, neben dem Knoten) */
  function flasche() {
    const o = rumpf([-196, 806]), w = wx(0.5) * 0.4, c = [o[0] - 6 + w, o[1] - 74];
    T.linie([o, [o[0] - 3 + w * 0.5, o[1] - 20], [c[0], c[1] + 44]], 4, 0x6e4612, { a: 0.9, e: 0.9 });
    const q = ([u, v, e]) => [c[0] + u, c[1] + v, e];
    const r = T.form([kurve([q([-11, 46, 1]), q([11, 46, 1]), q([12, 22]), q([30, 0]), q([32, -34]), q([20, -54]), q([-20, -54]), q([-32, -34]), q([-30, 0]), q([-12, 22])])], C.glas, { d: 8, kontur: 5, schraff: false });
    T.linie([q([-20, -6]), q([-22, -30]), q([-14, -46])], 5, C.glas.g, { ref: r, alpha: 0.85 });
    T.clip(r, [q([-40, -20]), q([40, -20]), q([40, -30]), q([-40, -30])], 0xcfc6ae);
    T.form([kurve([q([-9, 58, 1]), q([9, 58, 1]), q([10, 44, 1]), q([-10, 44, 1])])], C.holz, { d: 3, kontur: 4, schraff: false });
  }
  /** Drei Pistolengriffe stecken in der Schärpe (Bild rechts). Nur Formen: Holzgriff mit Goldkappe, ein Stück Stahl. */
  function pistolen() {
    for (const [u, v, w] of [[96, 812, 0.14], [158, 818, 0.3], [220, 830, 0.48]]) {
      const o = rumpf([u, v]), q = ([a, b, e]) => { const d = dreh([a, b], -w); return [o[0] + d[0], o[1] + d[1], e]; };
      const g = T.form([kurve([q([-14, 22, 1]), q([14, 22, 1]), q([18, 62]), q([30, 96]), q([20, 112]), q([0, 110]), q([-12, 92]), q([-16, 58])])], C.holz, { d: 7, kontur: 5, schraff: false });
      T.linie([q([-6, 34]), q([-4, 66]), q([6, 92])], 3.4, C.holz.g, { ref: g, alpha: 0.8 });
      const kp2 = q([12, 104]), ka = T.form([ellipse(kp2[0], kp2[1], 17, 13, -w + 0.5)], C.gold, { d: 4, kontur: 4.4, schraff: false });
      T.clip(ka, ellipse(kp2[0] - 4, kp2[1] + 4, 5, 3.4), C.gold.g);
    }
    const r = T.form([kurve(R([[46, 840], [150, 844], [272, 858], [282, 836], [270, 806], [150, 792], [46, 788], [38, 814]]))], C.schaerpe, { d: 8, kontur: 5.5, schraff: false });   // Wickel der Schärpe über den Läufen
    T.linie(R([[52, 826], [150, 830], [264, 844]]), 2.6, C.schaerpe.l, { ref: r, a: 0.7, e: 0.7 });
    T.linie(R([[50, 806], [150, 810], [258, 824]]), 4.4, C.schaerpe.g, { ref: r, alpha: 0.7 });
  }

  // ---------- Hand: dick, kurze Finger. Outfit 'mantel': goldene Ringe mit Steinen. Finsternis: schwarze Hand mit violettem Rand ----------
  const istDunkel = (X) => Z.dunkel > 0.02 && (Z.dunkelHand === X || Z.dunkelHand === 'beide');
  function hand(X, armPolys, armLinien) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X];
    const schwarz = istDunkel(X) && Z.dunkel >= 0.75, pal = schwarz ? C.finster : C.haut, innen = Z.daumen[X] < 0;   // innen = Handfläche zeigt zur Kamera
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const art = Z.hand[X], H = HAND[art] ?? HAND.locker, zeigt = H === HAND.zeigen, faust = art === 'faust' || zeigt, fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const fl = kurve(H.fl.map(P)), fp = fi.map((f, i) => { const q = f.map(P), r = FR[i] * g; return [0, 1, 2].slice(0, faust && !(zeigt && i === 0) ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))); });
    const d = H.d.map(P), dp = [kapsel(d[0], d[1], 13 * g, 11.5 * g), kapsel(d[1], d[2], 11.5 * g, 10 * g)];
    let ref;
    if (schwarz) {                                                                                         // Arm bleibt Haut, die Hand wird schwarz: erst der violette Rand um alles
      const ra = T.form(armPolys, C.haut, { d: 14 }); armLinien(ra);
      T.flaeche([fl, ...fp.flat(), ...dp], { farbe: C.finster.r, kontur: 13, konturFarbe: F.violett });
      ref = T.form([fl], pal, { d: 10, kontur: 5 });
    } else { ref = T.form([...armPolys, fl], C.haut, { d: 14 }); armLinien(ref); }
    const teil = (pl) => T.form(pl, pal, { kontur: 4.6, d: 5.5, schraff: false });
    const ring = (a, b, r, i) => {                                                                         // goldener Ring mit Stein
      if (!kap || schwarz) return;
      const p = zw(a, b, 0.3), q = zw(a, b, 0.62), rr = T.form([kapsel(p, q, r * 1.04, r * 1.04)], C.gold, { d: 3, kontur: 3.4, schraff: false }), mi = zw(p, q, 0.5);
      if (innen) return;                                                                                   // von innen sieht man nur den goldenen Reif
      T.clip(rr, ellipse(mi[0], mi[1], r * 0.62, r * 0.62), STEIN[i % 4]); T.clip(rr, ellipse(mi[0] - r * 0.2, mi[1] + r * 0.22, r * 0.2, r * 0.2), 0xffffff);
    };
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), [bx, by] = f[0], fr = teil(fp[i]);
      const krumm = faust && !(zeigt && i === 0);
      if (krumm) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.6, pal.l, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.2, pal.l, { ref: fr });
        if (!innen) T.clip(fr, el([f[3][0], f[3][1] + 1], 5, 6.4), schwarz ? C.finster.l : F.nagel);          // Nägel nur auf dem Handrücken
      }
      T.clip(ref, el([bx, by - 4], 11.5, 8.6), pal.h);                                                    // Fingeransatz in den Handrücken einbinden
      if (!krumm) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, pal.l);
      if (!krumm && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, pal.l);
      ring(q[0], q[1], FR[i] * g, i);
    }
    if (Z.halt[X] === 'teller') teller(X);                                                                 // Teller liegt auf den Fingern, der Daumen greift über den Rand
    const dr = teil(dp);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 14), pal.h);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, pal.l, { ref: dr });
    ring(d[0], d[1], 12 * g, 3);
    if (innen) {                                                                                           // Handlinien: Herzlinie quer, Daumenballen
      T.linie([[-27, 36], [-8, 44], [16, 40]].map(P), 2.6, pal.l, { ref, a: 0.3, e: 0.3 }); T.linie([[-24, 22], [-4, 27], [12, 20]].map(P), 2.2, pal.l, { ref, a: 0.3, e: 0.3 });
      T.linie([[10, 0], [4, 16], [12, 34]].map(P), 2.6, pal.l, { ref, a: 0.3, e: 0.3 });
    }
    if (schwarz) T.linie([[-14, 12], [-18, 34], [-10, 52]].map(P), 5, F.violett, { ref, alpha: 0.6 });
    return ref;
  }

  // ---------- Arm: weicher kräftiger Arm, Hemdärmel bis über den Ellbogen hochgekrempelt ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    if (Z.halt[X] === 'kuchen') kuchen(X);
    if (istDunkel(X)) rauchHinten(X);
    const b = rohr([a, e, h], [[0, 62], [0.14, 66], [0.36, 60], [0.49, 48], [0.54, 47], [0.67, 55], [0.84, 45], [0.95, 36], [1, 36]], 28, 0.3);
    hand(X, b.polys, (r) => {
      const l = (p, w, f = C.haut.l) => T.linie(p, w, f, { ref: r });
      l([U(0.02, -16), U(0.06, -2), U(0.03, 14)], 3.2);                                                    // Ellbogenfalte
      l([U(0.16, 26), U(0.4, 24), U(0.62, 12)], 3); l([U(0.84, -14), U(0.9, 0), U(0.86, 14)], 2.4);         // weicher Unterarm, Handgelenk
      for (const [t, q] of [[0.3, -8], [0.42, 6], [0.54, -4], [0.36, 16], [0.5, 18]]) l([U(t, q - 6), U(t + 0.03, q), U(t + 0.02, q + 7)], 2.2, F.brusthaar);   // Armhaare
    });
    const en = zw(a, e, 0.8), ae = rohr([a, zw(a, e, 0.45), en], [[0, 70], [0.3, 74], [0.8, 69], [1, 71]], 22, 0.3), r = T.form(ae.polys, HEMD, { d: 16 });   // Ärmel
    const q = (v) => v * s;
    T.falte(r, [ae.an(0.2, q(0.95)), ae.an(0.3, q(0.45)), ae.an(0.42, q(0.2))], 12, HEMD);
    T.falte(r, [ae.an(0.5, q(-0.9)), ae.an(0.56, q(-0.4)), ae.an(0.6, q(0))], 10, HEMD);
    T.falte(r, [ae.an(0.74, q(0.9)), ae.an(0.8, q(0.4))], 9, HEMD);
    const mb = T.form([kurve([O(0.66, -76, 1), O(0.66, 78, 1), O(0.75, 82), O(0.84, 76, 1), O(0.84, -74, 1), O(0.75, -80)])], HEMD, { d: 9, kontur: 5.5, schraff: false });   // Krempel-Wulst
    T.linie([O(0.72, -72), O(0.73, 0), O(0.72, 74)], 2.8, HEMD.l, { ref: mb, a: 0.8, e: 0.8 });
    T.linie([O(0.79, -70), O(0.8, 0), O(0.79, 72)], 2.4, HEMD.l, { ref: mb, a: 0.8, e: 0.8 });
  }
  /** Schulter ohne Naht: Hemdfarbe über dem Ärmelansatz (nur innen am Rumpf) */
  function achsel(s) {
    const r = T.flaeche([kurve(R([[s * 150, 1438], [s * 198, 1441], [s * 262, 1404], [s * 262, 1330], [s * 160, 1318]]))], { farbe: HEMD.h, kontur: 0 });
    T.falte(r, R([[s * 236, 1340], [s * 206, 1326], [s * 176, 1300]]), 10, HEMD);
  }

  // ---------- Dinge in der Hand: Kuchenstück (in der Faust), Teller (auf den Fingern) ----------
  function kuchen(X) {
    const bi = kl(Z.biss ?? 0); if (bi > 0.97) return;                                                     // aufgegessen
    const w = W['hand_' + X], q = ([u, v, e]) => { const d = dreh([u, -v], w.a); return [w.p[0] + d[0], w.p[1] + d[1], e]; };   // v zeigt zu den Fingern
    const vt = 196 - 104 * bi, bt = 14 + 30 * (196 - vt) / 136;                                            // die Spitze wird abgebissen
    const spitze = bi > 0.04 ? [q([bt, vt - 4, 1]), q([bt * 0.35, vt - 13]), q([-bt * 0.3, vt - 2]), q([-bt, vt - 10, 1])] : [q([14, 196, 1]), q([-14, 196, 1])];
    const r = T.form([kurve([q([-44, 60, 1]), q([44, 60, 1]), ...spitze])], C.kuchen, { d: 8, kontur: 5.5, schraff: false });
    T.clip(r, [q([-60, 96]), q([60, 96]), q([60, 110]), q([-60, 110])], 0xc9222b); T.clip(r, [q([-60, 140]), q([60, 140]), q([60, 152]), q([-60, 152])], 0xf6ead0);
    const sa = T.form([kurve([q([-50, 46, 1]), q([50, 46, 1]), q([54, 66]), q([30, 74]), q([8, 66]), q([-12, 76]), q([-34, 66]), q([-54, 68])])], C.sahne, { d: 5, kontur: 5, schraff: false });
    T.linie([q([-38, 54]), q([0, 52]), q([38, 54])], 2.4, C.sahne.l, { ref: sa, a: 0.8, e: 0.8 });
    const k = q([0, 40]); T.form([ellipse(k[0], k[1], 13, 13)], mk(0xc9222b, 0x7a1018, 0xa81b25, 0x560b12, 0xf0726a), { d: 3, kontur: 4, schraff: false });
  }
  function teller(X) {
    const w = W['hand_' + X], d = [Math.sin(w.a), -Math.cos(w.a)], c = [w.p[0] + d[0] * 150, w.p[1] + d[1] * 150 + 16];
    const r = T.form([ellipse(c[0], c[1], 150, 40)], C.teller, { d: 9, kontur: 5.5, schraff: false });
    T.linie(ellipse(c[0], c[1] + 4, 108, 24).slice(18, 40), 2.6, C.teller.l, { ref: r, a: 0.7, e: 0.7 });
    T.linie([[c[0] - 120, c[1] + 12], [c[0] - 60, c[1] + 26], [c[0], c[1] + 30]], 5, C.teller.g, { ref: r });
    const st = T.form([kurve([[c[0] - 64, c[1] + 6, 1], [c[0] + 50, c[1] + 6, 1], [c[0] + 44, c[1] + 62, 1], [c[0] - 30, c[1] + 62], [c[0] - 60, c[1] + 44]])], C.kuchen, { d: 6, kontur: 5, schraff: false });   // Kuchenstück auf dem Teller
    T.clip(st, [[c[0] - 80, c[1] + 28], [c[0] + 80, c[1] + 28], [c[0] + 80, c[1] + 38], [c[0] - 80, c[1] + 38]], 0xc9222b);
    T.form([kurve([[c[0] - 66, c[1] + 58, 1], [c[0] + 46, c[1] + 58, 1], [c[0] + 48, c[1] + 76], [c[0] + 10, c[1] + 84], [c[0] - 28, c[1] + 78], [c[0] - 62, c[1] + 74]])], C.sahne, { d: 4, kontur: 5, schraff: false });
  }

  // ---------- Kapitänsmantel (nur 'mantel'): schwarz mit goldener Kante, lose über den Schultern, leere Ärmel hängen außen ----------
  function mantelHinten() {
    const a = wx(0.5), w = wx(1), y0 = wy(1);
    const koerper = kurve(R([[-76, 1500], [0, 1508], [76, 1500], [206, 1474], [330, 1424], [392, 1300], [424 + a * 0.3, 1000], [444 + a, 640], [458 + w, 300 + y0, 1], [336 + w, 274 + y0], [206 + w, 300 + y0], [76 + w, 278 + y0],
      [-54 + w, 302 + y0], [-184 + w, 276 + y0], [-316 + w, 300 + y0], [-458 + w, 288 + y0, 1], [-444 + a, 640], [-424 + a * 0.3, 1000], [-392, 1300], [-330, 1424], [-206, 1474]]));
    const aermel = (s) => kurve(R([[s * 352, 1404], [s * 420, 1360], [s * 468 + a * 0.4, 1100], [s * 490 + a * 0.8, 800, 1], [s * 400 + a * 0.8, 786, 1], [s * 392 + a * 0.4, 1100]]));
    // Im Stehen liegt der Saum am Boden auf, nie darunter. Im Sitzen (Becken tief) endet der Mantel auf der Sitzfläche und wird unten
    // schmaler: der Sitz (eigene Ebene hinter der Figur) bleibt unter dem Saum sichtbar. Die Sitzfläche liegt rund 138 unter dem Becken.
    const by = K.becken.position.y, sz = kl((770 - by) / 170), unten = 16 + sz * (by - 122 - 16), mitte = W.becken.p[0];
    const bd = (pl) => pl.map(([u, v, e]) => [v < unten + 260 ? mitte + (u - mitte) * (1 - 0.13 * sz * kl((unten + 260 - v) / 200)) : u, Math.max(v, unten), e]);
    const r = T.form([bd(koerper), aermel(-1), aermel(1)], C.mantel, { d: 24 });
    for (const [u, o, b] of [[-340, 1180, 18], [-250, 1020, 15], [338, 1150, 18], [246, 980, 15], [-150, 760, 14], [150, 740, 14], [-10, 700, 13], [-250, 560, 12], [250, 580, 12]])
      T.falte(r, R([[u, o], [u + (u < 0 ? -8 : 8) + a * 0.5, (o + 340) / 2], [u + (u < 0 ? -18 : 18) + w, 330 + y0]]), b, C.mantel);
    T.linie(R([[-452 + w, 322 + y0], [-316 + w, 332 + y0], [-184 + w, 308 + y0], [-54 + w, 334 + y0], [76 + w, 310 + y0], [206 + w, 332 + y0], [336 + w, 306 + y0], [452 + w, 332 + y0]]).map(([u, v]) => [u, Math.max(v, unten + 30)]), 11, C.gold.h, { ref: r, a: 0.9, e: 0.9 });   // goldene Saumkante
    for (const s of [-1, 1]) {
      T.linie(R([[s * 398, 1280], [s * 426 + a * 0.3, 1000], [s * 446 + a, 640], [s * 456 + w, 330 + y0]]), 5, C.mantel.g, { ref: r, alpha: 0.7 });
      T.linie(R([[s * 392 + a * 0.8, 822], [s * 444 + a * 0.8, 830], [s * 496 + a * 0.8, 838]]), 13, C.gold.h, { ref: r, a: 1, e: 1 });   // goldene Borte am leeren Ärmel
      T.linie(R([[s * 392 + a * 0.8, 834], [s * 444 + a * 0.8, 842], [s * 496 + a * 0.8, 850]]), 2.6, C.mantel.l, { ref: r, a: 1, e: 1 });
    }
  }
  function mantelSchulter(s) {
    const p = [[s * 60, 1514, 1], [s * 132, 1500], [s * 236, 1472], [s * 320, 1424], [s * 362, 1338, 1], [s * 348, 1250, 1], [s * 300, 1300], [s * 226, 1372], [s * 140, 1424], [s * 78, 1456, 1]];
    const r = T.form([kurve(R(p))], C.mantel, { d: 13, kontur: 6.5 });
    T.linie(R([[s * 72, 1502], [s * 134, 1488], [s * 230, 1458], [s * 306, 1414]]), 4.6, C.mantel.g, { ref: r, a: 0.3, e: 0.2, alpha: 0.8 });
    T.falte(r, R([[s * 250, 1436], [s * 236, 1400], [s * 212, 1390]]), 9, C.mantel);
    T.linie(R([[s * 80, 1462], [s * 140, 1432], [s * 226, 1382], [s * 300, 1312], [s * 346, 1262]]), 11, C.gold.h, { ref: r, a: 0.9, e: 0.9 });   // goldene Kante
    T.linie(R([[s * 82, 1470], [s * 142, 1441], [s * 228, 1392], [s * 302, 1322]]), 2.4, C.gold.l, { ref: r, a: 0.9, e: 0.9 });
  }

  // ---------- Rumpf: Haut (Hemd offen), Brusthaar, Nabel; Hemdseiten; Ketten ----------
  const KP = () => { const h = [[64, 1536], [66, 1486], [110, 1458], [210, 1436], [290, 1404], [312, 1340], [316, 1240], [326, 1120], [336, 1010], [326, 934], [282, 886], [156, 858], [0, 850]]; return kurve(BA([...h, ...sp(h.slice(0, -1), -1).reverse()])); };
  function koerper() {
    const r = T.form([KP()], C.haut, { d: 22 });
    const l = (p, w, f = C.haut.l, o = {}) => T.linie(BA(p), w, f, { ref: r, ...o });
    for (const s of [-1, 1]) {
      const m = (p, w, f, o) => l(sp(p, s), w, f, o);
      m([[20, 1452], [54, 1446], [100, 1452]], 3.4);                                                       // Schlüsselbein
      m([[36, 1262], [96, 1234], [168, 1246], [210, 1280]], 3.6, C.haut.l, { a: 0.2, e: 0.2 });             // weiche Brust
      for (const [u, v, k] of [[60, 1330, 1], [92, 1352, -1], [124, 1326, 1], [82, 1300, -1], [112, 1290, 1], [146, 1296, -1], [68, 1280, 1], [44, 1306, -1], [100, 1318, 1], [134, 1352, 1], [56, 1356, -1]])
        m([[u - 9, v + 5 * k], [u, v - 4 * k], [u + 9, v + 4 * k]], 3, F.brusthaar);                          // Brusthaar, zwei Felder
    }
    for (const [u, v, k] of [[-6, 1230, 1], [8, 1200, -1], [-8, 1168, 1], [6, 1136, -1], [-6, 1104, 1], [7, 1072, -1], [-5, 1040, 1], [5, 1012, -1]])
      l([[u - 8, v + 4 * k], [u, v - 4 * k], [u + 8, v + 3 * k]], 3, F.brusthaar);                            // Streifen zum Nabel
    l([[0, 1420], [1, 1380], [0, 1340]], 3, C.haut.l, { a: 0.2, e: 0.2 });
    l([[-13, 984], [0, 972], [13, 984]], 4.2); l([[-7, 990], [0, 996], [7, 990]], 2.6);                       // Nabel
    l([[-176, 930], [-60, 896], [60, 894], [176, 926]], 3.4, C.haut.l, { a: 0.2, e: 0.2 });                   // Bauchfalte über der Schärpe
    l([[-196, 1130], [-204, 1070], [-180, 1010]], 9, C.haut.g, { alpha: 0.75 }); l([[-64, 1404], [-40, 1396]], 6, C.haut.g, { alpha: 0.7 });
  }
  function hemd(s) {
    const p = [[s * 70, 1502, 1], [s * 118, 1468], [s * 214, 1446], [s * 296, 1412], [s * 320, 1340], [s * 324, 1240], [s * 334, 1120], [s * 342, 1010], [s * 332, 934], [s * 308, 892, 1], [s * 230, 876, 1],
      [s * 250, 1000], [s * 230, 1130], [s * 178, 1284], [s * 116, 1404], [s * 78, 1464]];
    const r = T.form([kurve(BA(p))], HEMD, { d: 17 });
    const fa = (q, w) => T.falte(r, BA(q), w, HEMD);
    fa([[s * 310, 1300], [s * 276, 1270], [s * 250, 1226]], 13); fa([[s * 330, 1100], [s * 296, 1076], [s * 270, 1040]], 12); fa([[s * 320, 960], [s * 290, 950], [s * 262, 962]], 10);
    fa([[s * 200, 1400], [s * 190, 1340], [s * 198, 1290]], 9);
    T.linie(BA([[s * 96, 1436], [s * 166, 1290], [s * 216, 1132], [s * 236, 1002], [s * 218, 896]]), 2.8, HEMD.l, { ref: r, a: 0.9, e: 0.9 });   // Knopfleiste
    for (const [u, v] of [[196, 1240], [226, 1120], [238, 1010], [226, 926]]) {
      const c = BA([[s * u, v]])[0];
      if (s > 0) T.flaeche([ellipse(c[0], c[1], 7, 7)], { farbe: kap ? C.gold.h : 0xcfc6ae, kontur: 2.4 }); else T.linie([[c[0] - 7, c[1] + 1], [c[0] + 7, c[1] - 1]], 2.6, HEMD.l, { a: 1, e: 1 });
    }
    if (!kap) for (const [u, v, a, b] of [[290, 1180, 22, 12], [276, 990, 18, 14], [250, 1340, 14, 9]]) { const c = BA([[s * u, v + (s > 0 ? 30 : 0)]])[0]; T.clip(r, ellipse(c[0], c[1], a, b, 0.4 * s), 0xd9cfb4, { alpha: 0.8 }); }   // Flecken
    const kr = T.form([kurve(BA([[s * 66, 1508, 1], [s * 130, 1480], [s * 156, 1414, 1], [s * 98, 1442]]))], HEMD, { d: 8, kontur: 5.5, schraff: false });   // Kragen
    T.linie(BA([[s * 80, 1494], [s * 112, 1462], [s * 140, 1432]]), 2.4, HEMD.l, { ref: kr });
  }
  function ketten() {                                                                                      // zwei Perlenketten (nur 'mantel')
    const perle = (p, r, f) => { const e = T.form([ellipse(p[0], p[1], r, r)], f, { d: 3, kontur: 3, schraff: false }); T.clip(e, ellipse(p[0] - r * 0.3, p[1] + r * 0.3, r * 0.28, r * 0.28), 0xffffff); };
    const bunt = [mk(0xc9222b, 0x7a1018, 0xa81b25, 0x560b12, 0xf0726a), mk(0xeae3d0, 0xaaa6b0, 0xcfc9c0, 0x7a7684, 0xffffff), mk(0x3a7ac8, 0x234a86, 0x3060a8, 0x142a5c, 0x8ab8ea)];
    for (let i = 0; i <= 18; i++) { const t = -1 + 2 * i / 18; perle(BA([[t * 112, 1466 - (1 - t * t) * 236]])[0], 11, bunt[i % 3]); }
    for (let i = 0; i <= 14; i++) { const t = -1 + 2 * i / 14; perle(BA([[t * 88, 1470 - (1 - t * t) * 128]])[0], 9.5, C.gold); }
  }

  // ---------- Kopf ----------
  const KG = 1.25;                                                                                         // Kopfgröße: Kinn bis Scheitel 240 Einheiten = 300 px
  let P, G, H, si, nv;                                                                                     // P fest am Kopf, G auf dem Gesicht (Drehung, Nicken), H Haar/Tuch
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh); nv = -kl(Z.nick, -1, 1) * 12;
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 112) ** 2)) * 86 + vor) * si * 0.9, v + nv, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  /** Locken: Kreise entlang einer Bahn, verschmolzen zu einer Form */
  const LOCKEN = [[92, 204, 34, 30], [116, 172, 34, 32], [127, 134, 34, 32], [131, 94, 34, 32], [129, 54, 34, 32], [124, 14, 34, 32], [112, -24, 34, 30], [92, -56, 32, 28], [62, -72, 30, 24]];
  function kopfHinten() {
    const h = ([u, v]) => H([u - si * 30 + Z.wind * 10 * kl((170 - v) / 200), v + Z.windY * 6 * kl((170 - v) / 200)]);
    const polys = [ellipse(0, 108, 108, 124).map(h)];
    for (const s of [-1, 1]) for (const [u, v, a, b] of LOCKEN) polys.push(ellipse(s * u, v, a, b).map(h));
    const r = T.form(polys, C.haar, { kontur: 6, d: 9, schraff: false });
    for (const s of [-1, 1]) for (const [u, v, a] of LOCKEN.slice(1)) {
      T.linie([[s * (u + a * 0.5), v + 16], [s * (u + a * 0.62), v - 2], [s * (u + a * 0.36), v - 18], [s * (u + a * 0.02), v - 14]].map(h), 4, C.haar.l, { ref: r, a: 0.2, e: 0.2 });
      if (s < 0) T.linie([[s * (u + a * 0.2), v + 22], [s * (u + a * 0.5), v + 12]].map(h), 4.4, C.haar.g, { ref: r, alpha: 0.8 });
    }
  }
  /** Kiefer-Bahn (rechte Bildseite, vom Ohr zum Kinn); kf = Kiefer nach unten */
  const kiefer = (kf) => [[110, 124], [111, 100], [108, 76], [102, 54 - kf * 0.2], [92, 34 - kf * 0.35], [78, 16 - kf * 0.6], [60, 2 - kf * 0.8], [38, -8 - kf * 0.95], [18, -12 - kf], [0, -13 - kf]];
  function bart(kf) {                                                                                      // Zackenbart rund um den Kiefer, vom Ohr zum Ohr
    const J = kurve(kiefer(kf), false, 3), n = J.length, au = [], inn = [];
    J.forEach(([u, v], i) => {
      const dx = u, dy = v - 96, l = Math.hypot(dx, dy) || 1, nx = dx / l, ny = dy / l, z = i % 2, ob = kl(i / 5);        // am Ohr schmal, zum Kinn breiter
      au.push([u + nx * (z ? 21 : 5), v + ny * (z ? 21 : 5) - (z ? 5 : 0)]);
      inn.push([u - nx * (z ? 9 : 23) * ob, v - ny * (z ? 9 : 23) * ob]);
    });
    void n;
    const spg = (l) => l.slice(0, -1).map(([u, v]) => [-u, v]).reverse();
    const p = [...au, ...spg(au), ...[...inn, ...spg(inn)].reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v]));
    const r = T.form([p], C.haar, { kontur: 4.4, d: 6, schraff: false });
    for (const [u, v] of [[-84, 30], [-52, 2], [30, -4], [70, 14], [96, 50]]) T.linie([[u - 6, v + 8], [u, v], [u + 7, v + 6]].map(P), 2.6, C.haar.l, { ref: r });
  }
  function kopfVorn() {
    const kf = Z.mundAuf * 13 + (MUND[Z.mund]?.kiefer ?? 0), dk = kl(kf / 20);
    const hk = T.form([ellipse(0, -22 - kf * 0.5, 78, 30 + 5 * dk).map(P)], C.haut, { d: 9, kontur: 6, schraff: false });   // Doppelkinn = kurzer dicker Hals
    T.linie([[-44, -30 - kf * 0.5], [0, -40 - kf * 0.5], [44, -30 - kf * 0.5]].map(P), 3, C.haut.l, { ref: hk, a: 0.2, e: 0.2 });
    for (const s of [-1, 1]) {                                                                             // Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[102, 136], [120, 146], [132, 134], [130, 108], [118, 88], [104, 92]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[110, 134], [122, 133], [121, 112], [112, 104]]), 3, C.haut.l, { ref: r });
    }
    const um = [[0, -8 - kf], [36, -6 - kf * 0.95], [72, 6 - kf * 0.7], [98, 38 - kf * 0.3], [109, 84], [111, 132], [105, 180], [84, 216], [46, 236], [0, 240]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 16 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    const c = (q, f, o) => T.clip(r, q.map((p) => G(p)), f, o);
    T.clip(r, kurve([[-116, 138 + nv * 1.2, 1], [-80, 155 + nv * 1.2], [-40, 165 + nv * 1.2], [0, 168 + nv * 1.2], [40, 165 + nv * 1.2], [80, 155 + nv * 1.2], [116, 138 + nv * 1.2, 1], [116, 250, 1], [-116, 250, 1]].map(H)), C.haut.s);   // Schatten unter dem Tuch
    for (const s of [-1, 1]) { c(ellipse(s * 72, 88, 25, 15), F.rot, { alpha: 0.42 }); l([[s * 58, 98], [s * 76, 104], [s * 92, 98]], 3, C.haut.l, { a: 0.2, e: 0.2 }); }   // rote dicke Wangen
    c(ellipse(7, 85, 24, 16), F.rot, { alpha: 0.78 });                                                     // rote Nasenspitze
    c(kurve([[-20, 72], [0, 65], [24, 70], [12, 61], [-8, 61]]), C.haut.s);                                // Schatten unter der Nase
    if (Z.gesichtSchatten > 0.01) {                                                                        // Schatten über Stirn und Augen: Unterkante läuft unter den Augen entlang und über dem Nasenrücken höher (Nasenspitze bleibt frei)
      const kante = [[-88, 101], [-62, 97], [-40, 98], [-20, 107], [-4, 118], [10, 122], [24, 116], [34, 104], [48, 97], [66, 97], [90, 101]].map((p) => G(p));
      T.clip(r, kurve([H([-130, 106 + nv, 1]), ...kante, H([130, 106 + nv, 1]), H([130, 250, 1]), H([-130, 250, 1])]), F.schatten, { alpha: 0.7 * kl(Z.gesichtSchatten) });
    }
    T.linie([[4, 136], [11, 114], [24, 95], [29, 82], [21, 72], [5, 68], [-10, 71], [-20, 79], [-19, 90]].map((p) => G(p, 10)), 5, TINTE, { ref: r, a: 0.1, e: 0.35 });   // große, krumme Nase
    T.linie([[-12, 78], [-7, 74], [-1, 77]].map((p) => G(p, 10)), 3, C.haut.l, { ref: r }); T.linie([[-3, 96], [3, 91]].map((p) => G(p, 10)), 6, C.haut.g, { ref: r, alpha: 0.9 });
    for (const s of [-1, 1]) auge(s, r);
    const lip = MUND[Z.mund]?.o ? MUND[Z.mund].o[2][1] - 59 : 0;
    for (const [u, v] of [[-30, 67], [-39, 70], [-48, 67], [-34, 63], [-44, 63], [-54, 66], [-25, 63], [30, 67], [39, 70], [48, 67], [34, 63], [44, 63], [54, 66], [25, 63]]) {   // Stoppeln auf der Oberlippe, links und rechts der Nase
      const p = G([u, v + lip * 0.7]); T.clip(r, ellipse(p[0], p[1], 2.4, 2.4), 0x4a3a3a);
    }
    bart(kf);
    mundZeichnen(l);
    tuch();
  }
  function tuch() {                                                                                        // schwarzes Kopftuch: über der Stirn glatt, Knoten an der Seite (Bild rechts); Locken quellen darunter hervor
    const h = (q) => q.map(([u, v, e]) => H([u + si * 12, v, e])), k = nv * 1.2;
    for (const s of [-1, 1]) {
      const lo = T.form([ellipse(s * 106, 152 + k * 0.5, 22, 22), ellipse(s * 116, 122, 20, 22)].map(h), C.haar, { kontur: 4.4, d: 6, schraff: false });
      T.linie(h([[s * 120, 132], [s * 126, 120], [s * 116, 108]]), 3.4, C.haar.l, { ref: lo, a: 0.2, e: 0.2 });
    }
    const r = T.form([kurve(h([[-114, 148 + k, 1], [-119, 190], [-105, 225], [-70, 247], [0, 255], [70, 247], [105, 225], [119, 190], [114, 148 + k, 1], [82, 165 + k], [42, 175 + k], [0, 178 + k], [-42, 175 + k], [-82, 165 + k]]))], C.tuch, { d: 16 });
    for (const [q, b] of [[[[-60, 244], [10, 216], [104, 170 + k]], 3.4], [[[-104, 206], [-20, 196], [100, 164 + k]], 3], [[[30, 250], [76, 222], [110, 180 + k]], 3]]) T.linie(h(q), b, C.tuch.l, { ref: r, a: 0.1, e: 0.6 });   // Falten laufen zum Knoten
    T.linie(h([[-100, 214], [-74, 234], [-36, 246]]), 6, C.tuch.g, { ref: r, alpha: 0.8 });
    const a = Z.wind * 14, y0 = Z.windY * 10;                                                                // Knoten und zwei Zipfel
    for (const [u2, v2, bw] of [[146, 62, 28], [170, 94, 24]]) {
      const z = T.form([kurve(h([[108, 162 + k, 1], [124, 170 + k], [u2 + bw * 0.5 + a, v2 + 30 + y0], [u2 + a * 1.3, v2 + y0, 1], [u2 - bw + a * 1.3, v2 + 10 + y0, 1], [112, 146 + k]]))], C.tuch, { d: 8, kontur: 5, schraff: false });
      T.linie(h([[116, 156 + k], [u2 - bw * 0.3 + a, v2 + 24 + y0]]), 2.4, C.tuch.l, { ref: z });
    }
    const kp = h([[115, 158 + k]])[0], kno = T.form([ellipse(kp[0], kp[1], 17, 15)], C.tuch, { d: 5, kontur: 5, schraff: false });
    T.clip(kno, ellipse(kp[0] - 4, kp[1] + 4, 5, 4), C.tuch.g);
  }
  function auge(s, kopfRef) {
    const cx = s * 42, cy = 124, off = kl(Z.lid, 0, 1.15), { hoch, zorn, einzel = 0 } = Z.braue, by = 150 + (hoch + (s > 0 ? einzel : 0)) * 10, zn = zorn * 10, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 26, by - zn - 3], [cx - s * 3, by + 6 - zn * 0.3], [cx + s * 28, by - 2 + zn * 0.6]]), 14, C.haar.h, { a: 0.85, e: 0.2 });   // dicke schwarze Braue
    if (Z.auge === 'bogen' || off < 0.08) {                                                                // lachend zu (Bogen hoch) oder Blinzeln (Bogen runter)
      const k = Z.auge === 'bogen' ? 11 : -7, y0 = Z.auge === 'bogen' ? cy - 3 : cy - 6;
      T.linie(g([[cx - 19, y0], [cx - 10, y0 + k * 0.8], [cx, y0 + k], [cx + 10, y0 + k * 0.8], [cx + 19, y0]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      if (Z.auge === 'bogen') T.linie(g([[cx + s * 22, cy + 4], [cx + s * 30, cy + 9]]), 3, C.haut.l, { ref: kopfRef });
      return;
    }
    const rx = 16, ry = 15.5 * (Z.auge === 'weit' ? 1.14 : 1), ps = [], oL = Z.auge === 'weit' ? off : Math.min(off, 0.78);
    for (let i = 0; i < 40; i++) {                                                                         // Kreis, oben vom Lid beschnitten; Wut zieht das Lid innen herunter
      const a = i / 40 * Math.PI * 2, u = cx + rx * Math.cos(a), innen = (cx - u) * s / rx;                // +1 = Nasenseite
      const lid = cy - ry + 2 * ry * Math.min(1, oL) - (zorn > 0 ? zorn * (5 + 6 * innen) : 0) - (zorn < 0 ? -zorn * 6 * Math.max(0, -innen) : 0);
      ps.push([u, Math.min(cy + ry * Math.sin(a), Math.max(cy - ry + 3, lid))]);
    }
    const r = T.flaeche([g(ps)], { farbe: 0xfffdf8, kontur: 3.6 });
    if (Z.gesichtSchatten < 0.5) T.clip(r, kurve(g([[cx - 22, cy + 30, 1], [cx + 22, cy + 30, 1], [cx + 19, cy + 11], [cx, cy + 13], [cx - 19, cy + 11]])), 0xcfd3e4);   // Lidschatten im Weiß
    const px = cx + Z.blick[0] * 8.5, pr = 8 * Z.pupille, lidP = cy - ry + 2 * ry * Math.min(1, oL) - (zorn > 0 ? zorn * (5 + 6 * Math.max(0, (cx - px) * s / rx)) : 0), py = Math.min(cy + Z.blick[1] * 8, lidP - pr * 0.45);   // die Pupille rutscht nie unter das Lid (sonst weiße Augen)
    T.clip(r, g(ellipse(px, py, pr, pr * 1.06)), TINTE); T.clip(r, g(ellipse(px - pr * 0.3, py + pr * 0.34, pr * 0.3, pr * 0.3)), 0xffffff);
    T.linie(g(ps.filter((_, i) => i <= 20 && i % 4 === 0)), 6, TINTE, { a: 0.3, e: 0.3 });                 // Lidstrich
    T.linie(g([[cx - s * 14, cy - 21], [cx, cy - 25], [cx + s * 16, cy - 20]]), 2.8, C.haut.l, { ref: kopfRef, a: 0.2, e: 0.2 });   // Tränensack
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.grinsen; const m = Z.mundAuf, strich = !!M.linie;
    if (M.falten) for (const s of [-1, 1]) { const e = s > 0 ? M.o[M.o.length - 1] : M.o[0]; l([[e[0] + s * 4, e[1] + 10], [e[0] + s * 11, e[1] + 2], [e[0] + s * 10, e[1] - 10]], 4.2); }   // Lachfalten
    if (strich) { if (m < 0.06) { l(M.linie, Z.mund === 'gier' ? 4.4 : 5.4); if (Z.mund === 'gier') { l([[-30, 56], [-36, 52]], 3, C.haut.l); l([[30, 57], [36, 53]], 3, C.haut.l); } return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 22, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.6 });
    const b = Math.abs(o[0][0]), oy = o[Math.floor(o.length / 2)][1], uy = Math.min(...u.map((p) => p[1])), c = (p, f) => T.clip(r, p.map((q) => G(q)), f);
    const obenY = (x0) => { let i = 0; while (i < o.length - 2 && x0 > o[i + 1][0]) i++; const a = o[i], e = o[i + 1], t = kl((x0 - a[0]) / ((e[0] - a[0]) || 1)); return a[1] + (e[1] - a[1]) * t; };   // Oberkante bei x
    const ur = [...u].reverse(), untenY = (x0) => { let i = 0; while (i < ur.length - 2 && x0 > ur[i + 1][0]) i++; const a = ur[i], e = ur[i + 1], t = kl((x0 - a[0]) / ((e[0] - a[0]) || 1)); return a[1] + (e[1] - a[1]) * t; };
    const TS = [-0.84, -0.64, -0.44, -0.22, 0, 0.22, 0.44, 0.64, 0.84], LO = [[-0.44, -0.22], [0.22, 0.44]], LU = [[-0.44, -0.22], [0.64, 0.84]];   // Zahnlücken oben und unten
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (obenY(x0) + untenY(kl(x0, ur[0][0], ur[ur.length - 1][0]))) / 2 + (Math.abs(x0) > b * 0.8 ? 3 : 0);
      for (const [t0, t1] of LO) c([[t0 * b, obenY(kl(t0 * b, -b, b)) + 8], [t1 * b, obenY(kl(t1 * b, -b, b)) + 8], [t1 * b, mi(t1 * b)], [t0 * b, mi(t0 * b)]], F.mund);
      for (const [t0, t1] of LU) c([[t0 * b, mi(t0 * b)], [t1 * b, mi(t1 * b)], [t1 * b, untenY(kl(t1 * b, ur[0][0], ur[ur.length - 1][0])) - 10], [t0 * b, untenY(kl(t0 * b, ur[0][0], ur[ur.length - 1][0])) - 10]], F.mund);
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 3, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of TS) T.linie([G([t * b, obenY(t * b) + 4]), G([t * b * 0.96, untenY(kl(t * b * 0.96, ur[0][0], ur[ur.length - 1][0])) - 4])], 2.4, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c(kurve([[-34, uy - 16], [0, uy + 15 + m * 6], [34, uy - 16], [0, uy - 30]]), F.zunge);
      if (M.zahn) {                                                                                        // obere Zahnreihe mit Lücken
        c(kurve([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 11], [b * 0.55, oy - 14], [0, oy - 18], [-b * 0.55, oy - 14], [-b, o[0][1] - 11]]), F.zahn);
        for (const [t0, t1] of LO) c([[t0 * b, obenY(kl(t0 * b, -b, b)) + 8], [t1 * b, obenY(kl(t1 * b, -b, b)) + 8], [t1 * b, oy - 24], [t0 * b, oy - 24]], F.mund);
        for (const t of TS) T.linie([G([t * b, obenY(t * b) + 2]), G([t * b * 0.97, oy - 15])], 2.2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
      }
      if (M.zahn === 'beide' || (M.zahn === 'ganz' && offen)) {                                           // untere Zahnreihe mit Lücken
        const ub = Math.abs(ur[0][0]), top = (x0) => untenY(kl(x0, -ub, ub)) + 13;
        c([...ur.map(([x0, v]) => [x0, v - 12]), ...[...ur].reverse().map(([x0, v]) => [x0 * 0.92, v + 13])], F.zahn);
        for (const [t0, t1] of LU) c([[t0 * ub, top(t0 * ub) + 4], [t1 * ub, top(t1 * ub) + 4], [t1 * ub, top(t1 * ub) - 30], [t0 * ub, top(t0 * ub) - 30]], F.mund);
        for (const t of TS) T.linie([G([t * ub * 0.92, top(t * ub)]), G([t * ub, top(t * ub) - 20])], 2.2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
      }
    }
  }

  // ---------- Finsternis: schwarzer Rauch an der Hand (Z.dunkel 0…1, Z.dunkelT = Zeit in Sekunden) ----------
  const handAchse = (X) => { const w = W['hand_' + X], g = HG * Z.handGr[X], ri = [Math.sin(w.a), -Math.cos(w.a)]; return (k, h = 0) => [w.p[0] + ri[0] * k * g, w.p[1] + ri[1] * k * g + h]; };
  /** Rauchfahnen steigen HINTER der Hand auf (wird vor dem Arm gezeichnet, die Hand bleibt klar lesbar) */
  function rauchHinten(X) {
    const d = kl(Z.dunkel), t = Z.dunkelT, auf = handAchse(X);
    for (let i = 0; i < 8; i++) {
      const b = auf(6 + i * 15, 6), ph = i * 2.4 + t * (1.1 + 0.13 * (i % 4)), hg = (150 + 90 * ((i * 37) % 5) / 4) * (0.35 + 0.8 * d) * (0.85 + 0.15 * Math.sin(ph * 0.7));
      const sw = Math.sin(ph) * 26, br = (40 - i * 1.5) * (0.4 + 0.6 * d);
      const p = [b, [b[0] + sw, b[1] + hg * 0.36], [b[0] - sw * 0.75, b[1] + hg * 0.7], [b[0] + sw * 0.55, b[1] + hg]];
      T.linie(p, br + 9, d >= 0.75 ? F.violett : C.finster.r, { a: 0.95, e: 0.04 });                        // violetter Rand (ohne Durchsicht: Durchsichtiges läge im Film über allem)
      T.linie(p, br, C.finster.h, { a: 0.95, e: 0.04 });
      T.linie(p.slice(1).map(([u, v]) => [u - br * 0.16, v - 6]), 3, C.finster.r, { a: 0.1, e: 0.1 });
    }
  }
  /** vorn: bei halber Stärke Rauchballen um die Finger, dazu feine violette Fäden */
  function rauchVorn(X) {
    const d = kl(Z.dunkel), t = Z.dunkelT, auf = handAchse(X);
    if (d < 0.75) for (let i = 0; i < 5; i++) {                                                            // kleine Rauchzungen an den Fingern
      const ph = i * 1.9 + t * 1.3, b = auf(56 + 14 * i, 4), sw = Math.sin(ph) * 12, hg = (46 + 12 * (i % 3)) * (0.5 + d), br = 15 * (0.5 + d);
      const p = [b, [b[0] + sw, b[1] + hg * 0.45], [b[0] - sw * 0.8, b[1] + hg]];
      T.linie(p, br + 6, C.finster.r, { a: 0.95, e: 0.04 }); T.linie(p, br, C.finster.h, { a: 0.95, e: 0.04 });
    }
    for (let i = 0; i < 3; i++) {
      const b = auf(30 + i * 34, 30), ph = i * 2.1 + t * 1.4, sw = Math.sin(ph) * 16, hg = 70 + 26 * i;
      T.linie([b, [b[0] + sw, b[1] + hg * 0.5], [b[0] - sw, b[1] + hg]], 3.4, d >= 0.75 ? F.violett : C.finster.r, { a: 0.1, e: 0.1 });
    }
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o), sg = (X) => (X === 'L' ? 1 : -1);
    if (kap) mantelHinten();
    for (const X of lage('ganz_hinten')) arm(X);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);                                      // größere Zahl = weiter vorn
    hosenVorn(); schaerpe(); koerper();
    for (const s of [-1, 1]) hemd(s);
    if (kap) { pistolen(); ketten(); }
    for (const X of lage('hinter')) { arm(X); achsel(sg(X)); }
    if (kap) for (const s of [-1, 1]) mantelSchulter(s);
    kopfVorn();
    for (const X of lage('vor')) { arm(X); achsel(sg(X)); if (kap) mantelSchulter(sg(X)); }
    for (const X of ['R', 'L']) if (istDunkel(X)) rauchVorn(X);
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'blackbeard_plus', outfit, gesichter: Object.keys(GES), farben: C, zeichner: T, masse: MASSE, skala: SK, grenzen: GRENZEN,
    hoehePx: HOEHE_PX * massstab, kopfMass: { h: 318, b: 350 }, sitzHoehe: SITZ_HOEHE,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.standard; Object.assign(Z, { mund: g.mund, auge: g.auge, braue: { hoch: g.hoch, zorn: g.zorn, einzel: g.einzel ?? 0 }, pupille: g.pupille, gesichtSchatten: g.schatten ?? 0 }); return fig; },
    /** Hand X (Handgelenk) zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const a = W['oberarm_' + X].p, [t1, t2] = ik(a, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    /** Fuß X (Knöchel) zum Punkt. */
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, MASSE.oberschenkel, MASSE.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    /** Bein X über Knie und Knöchel setzen (Figur-Koordinaten). Die Gliedlängen folgen den Punkten: Oberschenkel zur Kamera = verkürzt. */
    setzeBein(X, knie, knoechel) {
      fk(); const h = W['oberschenkel_' + X].p;
      K['unterschenkel_' + X].position.y = -Math.max(10, Math.hypot(knie[0] - h[0], knie[1] - h[1])); K['fuss_' + X].position.y = -Math.max(10, Math.hypot(knoechel[0] - knie[0], knoechel[1] - knie[1]));
      const t1 = Math.atan2(knie[0] - h[0], -(knie[1] - h[1])), t2 = Math.atan2(knoechel[0] - knie[0], -(knoechel[1] - knie[1]));
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = -t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); POSEN[n](fig, Z, K); return fig; },
  };
  POSEN.stehen(fig, Z, K); fig.grundWinkel = {}; for (const n in K) fig.grundWinkel[n] = K[n].rotation.z;   // Gelenkwinkel der Grundhaltung (für gehArme)
  null0(fig, Z, K);
  return fig;
}

function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 830, 0);
  for (const X of ['L', 'R']) { K['unterarm_' + X].position.y = -MASSE.oberarm; K['hand_' + X].position.y = -MASSE.unterarm; K['unterschenkel_' + X].position.y = -MASSE.oberschenkel; K['fuss_' + X].position.y = -MASSE.unterschenkel; }
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 },
    halt: { L: null, R: null }, nick: 0, lid: 1, dunkelHand: 'R' });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
const B = 84;
/** Haltungen: schwer und breit, der Bauch vorn. Linker und rechter Arm sind nie spiegelgleich, jede Hand bleibt auf ihrer Seite. */
export const POSEN = {
  stehen(fig, Z, K) {                                                   // Grundhaltung für den Motor: breit, Arme hängen leicht angewinkelt neben dem Bauch
    K.becken.position.set(0, 827, 0); K.brust.rotation.z = 0.012; K.kopf.rotation.z = 0.03;
    fig.stelle('L', [152, B]).stelle('R', [-144, B]).greife('L', [356, 880], 0.08).greife('R', [-350, 890], -0.11);
  },
  schaerpe(fig, Z, K) {                                                 // breit, Bauch vor, beide Daumen in der Schärpe (Fäuste an der Schärpe, Ellbogen außen)
    K.becken.position.set(4, 826, 0); K.becken.rotation.z = 0.012; K.brust.rotation.z = -0.02; K.kopf.rotation.z = 0.04;
    fig.stelle('L', [164, B]).stelle('R', [-150, B]);
    fig.greife('L', [286, 916], -0.45); sanft(K, 'L'); fig.greife('R', [-276, 904], 0.5); sanft(K, 'R'); Z.hand = { L: 'faust', R: 'faust' };
  },
  kuchen(fig, Z, K) {                                                   // hält das Kuchenstück vor der eigenen Brustseite (Spitze zeigt schräg nach oben zum Mund), die linke Hand hält den Teller
    K.becken.position.set(0, 827, 0); K.brust.rotation.z = 0.012; K.kopf.rotation.z = 0.03;
    fig.stelle('L', [152, B]).stelle('R', [-144, B]);
    fig.greife('R', [-262, 1136], 2.15, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.halt.R = 'kuchen';
    fig.greife('L', [384, 962], -1.35, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.halt.L = 'teller';
  },
  essen(fig, Z, K) {                                                    // rechte Hand (Bild links) führt das Kuchenstück zum Mund, die linke hält den Teller auf Bauchhöhe
    K.becken.position.set(0, 827, 0); K.brust.rotation.z = 0.02; K.hals.rotation.z = 0.03; K.kopf.rotation.z = 0.06; Z.nick = 0.25;
    fig.stelle('L', [152, B]).stelle('R', [-144, B]);
    fig.greife('R', [-262, 1572], 1.74, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.halt.R = 'kuchen';
    fig.greife('L', [384, 962], -1.35, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.halt.L = 'teller';
  },
  lachen(fig, Z, K) {                                                   // Kopf im Nacken, die rechte Hand klopft auf ihrer Seite auf den Bauch, die linke hängt
    K.becken.position.set(0, 824, 0); K.bauch.rotation.z = -0.02; K.brust.rotation.z = -0.03; K.hals.rotation.z = -0.05; K.kopf.rotation.z = -0.07; Z.nick = -0.8;
    fig.stelle('L', [160, B]).stelle('R', [-150, B]);
    fig.greife('R', [-214, 1052], 0.5, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'offen';
    fig.greife('L', [362, 884], 0.12);
  },
  lachen_teller(fig, Z, K) {                                            // wie lachen, aber die linke Hand hält weiter den Teller
    POSEN.lachen(fig, Z, K);
    fig.greife('L', [384, 962], -1.35, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.halt.L = 'teller';
  },
  abwinken_teller(fig, Z, K) {                                          // die rechte Hand (Bild links) wedelt neben der eigenen Schulter, Handfläche nach außen; die linke hält den Teller
    K.becken.position.set(0, 827, 0); K.brust.rotation.z = 0.02; K.kopf.rotation.z = 0.05;
    fig.stelle('L', [152, B]).stelle('R', [-144, B]);
    fig.greife('R', [-440, 1316], -2.95, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen'; Z.daumen.R = -1;
    fig.greife('L', [384, 962], -1.35, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.halt.L = 'teller';
  },
  abwinken(fig, Z, K) {                                                 // die linke Hand wedelt neben der eigenen Schulter, Handfläche nach außen; die rechte hängt
    K.becken.position.set(0, 827, 0); K.brust.rotation.z = -0.02; K.kopf.rotation.z = -0.05;
    fig.stelle('L', [152, B]).stelle('R', [-144, B]);
    fig.greife('L', [440, 1316], 2.95, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.daumen.L = -1;
    fig.greife('R', [-350, 890], -0.11);
  },
  lauern(fig, Z, K) {                                                   // steht still, Kopf gesenkt, Schultern schwer, Arme hängen
    K.becken.position.set(0, 824, 0); K.bauch.rotation.z = 0.015; K.brust.rotation.z = 0.02; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.07; Z.nick = 1;
    fig.stelle('L', [140, B]).stelle('R', [-134, B]);
    fig.greife('L', [348, 872], 0.04).greife('R', [-344, 866], -0.05);
  },
  sitzen(fig, Z, K) {                                                   // sitzt breitbeinig (Sitzfläche bei SITZ_HOEHE): rechter Unterarm liegt auf dem Knie, linke Hand stützt sich auf den Oberschenkel
    K.becken.position.set(0, 560, 0); K.bauch.rotation.z = 0.01; K.brust.rotation.z = 0.03; K.kopf.rotation.z = 0.04;
    fig.setzeBein('L', [262, 446], [286, B]); fig.setzeBein('R', [-256, 444], [-276, B]); Z.bein = { L: 1, R: 1 };
    fig.greife('R', [-214, 640], 0.62, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'locker';
    fig.greife('L', [296, 606], -0.35, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'offen';
  },
  sitzen_reichen(fig, Z, K) {                                           // sitzt wie in 'sitzen' und reicht die rechte Hand (Bild links) offen hin; die linke stützt sich weiter auf
    POSEN.sitzen(fig, Z, K); K.brust.rotation.z = 0.05; K.kopf.rotation.z = 0.06;
    fig.greife('R', [-470, 846], -1.6, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen'; Z.daumen.R = -1; Z.dunkelHand = 'R';
  },
  sitzen_reichen_L(fig, Z, K) {                                         // dasselbe zur anderen Seite: die linke Hand (Bild rechts) reicht, der rechte Unterarm bleibt auf dem Knie
    POSEN.sitzen(fig, Z, K); K.brust.rotation.z = -0.03; K.kopf.rotation.z = -0.05;
    fig.greife('L', [476, 846], 1.6, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.daumen.L = -1; Z.dunkelHand = 'L';
  },
  hand_reichen(fig, Z, K) {                                             // rechte Hand (Bild links) offen nach vorn, Handfläche oben; die linke hängt
    K.becken.position.set(-4, 826, 0); K.brust.rotation.z = 0.03; K.kopf.rotation.z = 0.05;
    fig.stelle('L', [150, B]).stelle('R', [-156, B]);
    fig.greife('R', [-476, 1104], -1.6, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen'; Z.daumen.R = -1; Z.dunkelHand = 'R';
    fig.greife('L', [356, 880], 0.08);
  },
  hand_reichen_L(fig, Z, K) {                                           // dasselbe mit der linken Hand (Bild rechts)
    K.becken.position.set(4, 826, 0); K.brust.rotation.z = -0.03; K.kopf.rotation.z = -0.05;
    fig.stelle('L', [156, B]).stelle('R', [-150, B]);
    fig.greife('L', [476, 1104], 1.6, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.daumen.L = -1; Z.dunkelHand = 'L';
    fig.greife('R', [-350, 890], -0.11);
  },
};

// ---------- Hilfen für das Gehen mit gehen() aus motor/bewegung_plus.js ----------
// Der Motor schwingt die Arme so weit, dass die Hand bei diesem dicken Bauch an der Körpermitte landet, und setzt die Füße eng (Beine über Kreuz).
// So geht Blackbeard richtig (breiter, kurzer Watschelgang, Hände außen neben dem Bauch):
//   gehen(teach, tf, { x0, x1, t0, t1, seed: 3, ...gehOpt(teach) });  gehArme(teach);  …  fertig(teach);
/** Zusatz-Optionen für gehen(): Füße bleiben auf Standbreite (eng: 1), Schritt kürzer als die Standbreite → die Beine kreuzen nie. */
export function gehOpt(fig) { return { eng: 1, schritt: 0.72 * 2 * 152 * Math.abs(fig.wurzel.scale.y) }; }
/** Nach gehen() aufrufen: nimmt den Armschwung des Motors zurück. Nach innen (zum Bauch) bleibt nur ein kleiner Rest, nach außen gut die Hälfte.
 *  schwung 0…1 = Stärke (Standard 1). Die Hand bleibt außen neben dem Bauch auf ihrer Körperseite. */
export function gehArme(fig, { schwung = 1 } = {}) {
  const K = fig.knochen, G = fig.grundWinkel;
  for (const X of ['L', 'R']) {
    const s = X === 'L' ? 1 : -1, o = K['oberarm_' + X], u = K['unterarm_' + X], dO = o.rotation.z - G['oberarm_' + X], dU = u.rotation.z - G['unterarm_' + X];
    o.rotation.z = G['oberarm_' + X] + dO * (s * dO < 0 ? 0.16 : 0.55) * schwung;                          // s × dO < 0 = Hand wandert zur Körpermitte
    u.rotation.z = G['unterarm_' + X] + dU * 0.3 * schwung - s * 0.1 * Math.min(1, Math.abs(dO) * 3);       // Ellbogen federt leicht mit
  }
  return fig;
}
