// figur_marco_plus.js – Marco (One Piece, Fan-Figur), Whitebeards Kommandant, im „Stil 3 Tusche Plus“ (25.12.2026). Für den Film „aceleben01“.
// Aufruf: erstelleMarco(stil, { x, y, massstab }). Keine Optionen. Gleiche Bedienung wie Ruffy/Ace/Shanks
//   (POSEN, GRENZEN, MASSE, pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere).
// MASSSTAB: Skelett mit Shanks-Maßen (Oberarm 250, Unterarm 232, Oberschenkel 406, Unterschenkel 394, Knöchel 84), das Wurzel-Objekt wird
//   um SK = 1,02 vergrößert. Echt 2,03 m = HOEHE_PX 1726 px (850 px je Meter). Scheitel im Bild rund 1714 px, mit Haarbüschel rund 1825 px.
//   Film-Maßstab 1 (wie Ace). Ace daneben: Scheitel rund 1570 px, mit Hut rund 1900 px.
// MERKMALE (Wiki war beim Bau nicht erreichbar → alles nach dem Steckbrief anime-aceleben01/figuren_neu.md Abschnitt 6 und aus dem
//   Gedächtnis; als „angenommen“ zu lesen): langer schmaler Kopf mit schmalem Kinn, hohe Stirn. Nur oben ein blonder Büschel aus dicken,
//   nach oben und außen stehenden Strähnen (wie das Blattwerk einer Ananas), die Kopfseiten sind kahl, kein Strich am Haaransatz.
//   Schmale Iris-Augen mit immer halb hängenden Oberlidern (müder, ruhiger Blick), dünne dunkelblonde Brauen, gerade Nase, Falte unter
//   den Augen, Bartstoppeln am Kinn. Schlank und sehnig. Offene violette Jacke mit kurzen Ärmeln, Brust und Bauch frei, auf der Brust das
//   Zeichen von Whitebeards Bande als Tattoo (Kreuz und Halbmond, ohne Schädel, aus hilf_whitebeard_plus.js), hellblaue Schärpe mit
//   Knoten (Bild rechts), darüber ein goldener Gürtel mit ovaler Schnalle, dunkle graublaue Hose bis unter das Knie, dunkle
//   Riemen-Sandalen, goldenes Fußkettchen am linken Knöchel (Bild rechts).
// GESICHTER: standard (ruhig, Mund leicht schief), laecheln (warm, Augen fast zu), neutral, ernst, wut, traurig, schreck, lachen.
//   Die Lider gehen nie weiter auf als 0,62 (auch nicht bei schreck).
// POSEN: stehen (Grundhaltung für den Motor: Gewicht auf einem Bein, beide Arme hängen locker, nicht spiegelgleich),
//   laessig (wie stehen, die linke Hand = Bild rechts in der Hüfte), netz_fassen und netz_ziehen (die rechte Hand = Bild links greift tief
//   nach dem Seil bzw. hat es bis neben die Brust hochgezogen; die linke bleibt in der Hüfte), reichen / reichen_L (leicht vorgebeugt, die
//   rechte bzw. linke Hand hält etwas offen nach außen unten hin), hocken (sitzt auf einer Kiste mit Sitzfläche bei SITZ_HOEHE: die rechte
//   Hand liegt über dem Knie, die linke stützt außen auf der Kiste), klopfen / klopfen_L (die rechte bzw. linke Hand liegt in Schulterhöhe
//   außen auf der Schulter des Nachbarn, die andere Hand in der Hüfte; passt für Ace im Abstand von rund 640 px × Maßstab, im Film
//   die Hand mit greifen(marco, 'R', punktWelt(ace, 'oberarm_L') …) genau führen, siehe szenen/_fig_marco.js).
// ZUSTAND (je Bild NACH der Grundhaltung setzen): Z.nick −1…1 (Kopf im Nacken … Kopf gesenkt; im Film von Hand je Bild setzen, wird
//   nicht weich gemischt), Z.augeOffen (0…0,62, setzt gesicht()), Z.hand.L/R = 'locker' | 'offen' | 'faust',
//   Z.arm.L/R = 'hinter' | 'vor' | 'ganz_hinten', Z.wind / Z.windY (Haarbüschel, Jacke, Schärpe), dazu wie überall lid, mundAuf, blick, dreh,
//   braue, bein, fuss, atem.
// FARBEN: siehe C (je Material 5 Töne: h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz).
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
import { zeichenWhitebeardTattoo } from './hilf_whitebeard_plus.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const HOEHE_PX = 1726, FILM_MASSSTAB = 1, SK = 1.02;
/** Maße des Skeletts im Bauraum (vor SK) */
export const MASSE = { oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84, scheitel: 1680 };
/** Höhe der Sitzfläche für die Pose 'hocken' im Bauraum. Welt: SITZ_HOEHE × SK × massstab über dem Standort der Figur. */
export const SITZ_HOEHE = 470;
/** Posen, in denen die Oberschenkel zur Kamera zeigen (verkürzt gezeichnet) */
export const VERKUERZT = ['hocken'];
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };

// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
export const C = {
  haut: { h: 0xf3cfa9, s: 0xcf956a, r: 0xe1b28a, l: 0x8e5030, g: 0xfae1c7 },
  haar: { h: 0xf0d060, s: 0xc29030, r: 0xd9b048, l: 0x78541c, g: 0xfbeeb0 },
  jacke: { h: 0x6b4fa3, s: 0x403063, r: 0x584186, l: 0x251c3a, g: 0xb5a7d1 },
  schaerpe: { h: 0x8cc4e8, s: 0x5c92c4, r: 0x74abd6, l: 0x284e7c, g: 0xcce6f8 },
  guertel: { h: 0xf3c93c, s: 0xa8761c, r: 0xd4a82e, l: 0x6e4a10, g: 0xfff0a0 },
  hose: { h: 0x414a63, s: 0x292d3f, r: 0x353d51, l: 0x1c2032, g: 0xa0a4b1 },
  sandalen: { h: 0x2b2422, s: 0x130f0e, r: 0x5a4e4c, l: 0x746866, g: 0x8e8280 },
};
export const F = {
  haut: C.haut.h, hautS: C.haut.s, hautL: C.haut.l, hautH: C.haut.g, lid: 0xe2b189, nagel: 0xfbdcc4, tattoo: 0x3a3f8c, stoppel: 0xb08a5a, braue: 0x8f6c24,
  zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e,
};
const IRIS = [0x1c1210, 0x4a2f22, 0x8a5e44];
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Handformen (wie Ruffy): Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x
const HAND = {
  locker: { fl: [[-19, -8], [-27, 22], [-28, 50], [-12, 62], [14, 62], [27, 46], [25, 14], [18, -8]],
    f: [[[19, 52], [22, 76], [18, 92], [11, 103]], [[6, 57], [7, 84], [3, 101], [-4, 112]], [[-7, 56], [-8, 80], [-12, 96], [-18, 106]], [[-20, 50], [-23, 69], [-26, 81], [-30, 89]]],
    d: [[20, 14], [38, 36], [38, 62]] },
  offen: { fl: [[-19, -8], [-29, 22], [-30, 50], [-12, 62], [14, 62], [29, 46], [26, 14], [18, -8]],
    f: [[[21, 52], [33, 80], [39, 98], [43, 112]], [[7, 58], [11, 90], [13, 109], [14, 124]], [[-8, 57], [-12, 86], [-15, 104], [-18, 118]], [[-22, 50], [-33, 72], [-39, 86], [-44, 97]]],
    d: [[20, 12], [48, 28], [66, 48]] },
  faust: { fl: [[-20, -8], [-31, 16], [-33, 40], [-26, 56], [0, 61], [25, 57], [32, 40], [29, 14], [19, -8]],
    f: [[[21, 44], [22, 58], [21, 64], [20, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-7, 47], [-8, 61], [-8, 67], [-8, 62]], [[-21, 42], [-23, 54], [-23, 60], [-22, 55]]],
    d: [[26, 12], [38, 30], [30, 50]] },
};
const FR = [9.4, 9.8, 9.3, 8.1], HG = 1.18;                               // Fingerradien, Handgröße (lange, sehnige Hände)

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links. Schmaler Mund im schmalen Gesicht.
const MUND = {
  schief: { linie: [[-25, 42], [-8, 40], [10, 41], [27, 48]] },                                                   // ruhig, eine Ecke leicht oben
  laecheln: { linie: [[-28, 48], [-12, 40], [10, 39], [29, 47]], falten: 1 },
  lachen: { o: [[-42, 58, 1], [-22, 52], [0, 50], [22, 52], [42, 58, 1]], u: [[36, 30], [20, 8], [0, 2], [-20, 8], [-36, 30]], zahn: 'oben', kiefer: 10, falten: 1, fall: 12 },
  zu: { linie: [[-22, 42], [0, 41], [22, 42]] },
  ernst: { linie: [[-23, 40], [0, 42], [23, 40]] },
  wut: { o: [[-33, 43, 1], [-16, 51], [0, 53], [16, 51], [33, 43, 1]], u: [[35, 25, 1], [16, 20], [0, 19], [-16, 20], [-35, 25, 1]], zahn: 'ganz' },
  traurig: { linie: [[-22, 37], [-8, 42], [8, 42], [22, 37]] },
  schreck: { o: [[-16, 46], [0, 54], [16, 46]], u: [[19, 26], [0, 12], [-19, 26]], kiefer: 7 },
  klein: { o: [[-18, 46, 1], [0, 47], [18, 46, 1]], u: [[12, 36], [0, 32], [-12, 36]] },
};
// offen = Lidöffnung (bei Marco nie über 0,62: die Oberlider hängen immer halb)
const GES = {
  standard: { mund: 'schief', auge: 'normal', offen: 0.44, zorn: 0, hoch: 0.1 }, laecheln: { mund: 'laecheln', auge: 'normal', offen: 0.2, zorn: 0, hoch: 0.35 },
  neutral: { mund: 'zu', auge: 'normal', offen: 0.44, zorn: 0, hoch: 0 }, ernst: { mund: 'ernst', auge: 'normal', offen: 0.4, zorn: 0.4, hoch: -0.3 },
  wut: { mund: 'wut', auge: 'normal', offen: 0.5, zorn: 1.15, hoch: -0.45 }, traurig: { mund: 'traurig', auge: 'normal', offen: 0.34, zorn: -0.9, hoch: 0.25 },
  schreck: { mund: 'schreck', auge: 'normal', offen: 0.78, zorn: -0.4, hoch: 1.6, lidMax: 0.78 }, lachen: { mund: 'lachen', auge: 'bogen', offen: 0.44, zorn: 0, hoch: 0.6 },
};
const LID_MAX = 0.62;

export function erstelleMarco(stil, { x = 540, y = 230, massstab = 1 } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'marco'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  // Skelett: Shanks-Maße, schmalere Schultern (±150), langer Hals, langer Kopf
  kn('becken', null, [0, 905]); kn('bauch', 'becken', [0, 1005]); kn('brust', 'bauch', [0, 1140]); kn('hals', 'brust', [0, 1372]); kn('kopf', 'hals', [0, 1428]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 150, 1322]); kn('unterarm_' + X, 'oberarm_' + X, [s * 150, 1072]); kn('hand_' + X, 'unterarm_' + X, [s * 150, 840]);
    kn('oberschenkel_' + X, 'becken', [s * 56, 884]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 56, 478]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 56, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, augeOffen: 0.44, lidMax: LID_MAX, mundAuf: 0, blick: [0, 0], dreh: 0, nick: 0, wind: 0, windY: 0, braue: { hoch: 0.1, zorn: 0 }, mund: 'schief', auge: 'normal',
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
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
    const t = Math.min(1, Math.max(0, (p[1] - 940) / 220)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  /** Koordinaten an einem Glied: t entlang (0..1), q quer (positiv = Außenseite der Körperhälfte s) */
  const entlang = (p, q, s, f = 1) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e];
  };
  const wx = (t) => Z.wind * 34 * t * t, wy = (t) => Z.windY * 24 * t * t;

  // ---------- Bein und Fuß: nackter Unterschenkel, Riemen-Sandale, links ein Fußkettchen ----------
  const FS = 1.1;
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const fuss = kurve([[-20, 8], [19, 8], [27, -14], [50, -30], [78, -38], [92, -46], [94, -57], [80, -62], [20, -62], [-26, -62], [-33, -50], [-27, -22]].map(fp));
    T.form([kurve([[-37, -56], [-20, -60], [30, -59], [96, -56], [101, -64], [94, -73, 1], [-32, -73, 1], [-39, -66]].map(fp))], C.sandalen, { d: 6, schraff: false, kontur: 6 });   // Sohle
    const bn = rohr([h, k, f.p], [[0, 60], [0.36, 43], [0.5, 37], [0.56, 36], [0.67, 43], [0.81, 30], [0.94, 22], [1, 23.5]], 28, 0.2), r = T.form([...bn.polys, fuss], C.haut, { d: 16 });
    for (const [u, v, a, b] of [[84, -49, 13, 11], [70, -45, 8, 8], [59, -41, 7, 7], [49, -37, 6.5, 6.5]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 3, F.hautL, { ref: r });   // Zehen
    T.clip(r, ellipse(...fp([89, -47]).slice(0, 2), 7, 6), F.nagel);
    for (const l of [[[64, -32], [50, -44], [26, -60]], [[40, -26], [22, -40], [-2, -60]], [[44, -24], [20, -14], [-6, -24], [-28, -50]]]) {     // Riemen
      T.linie(l.map(fp), 14, TINTE, { ref: r, a: 0.7, e: 0.8 }); T.linie(l.map(fp), 8, C.sandalen.r, { ref: r, a: 0.7, e: 0.8 });
    }
    const Q = entlang(k, f.p, s, 1.1);
    T.linie([Q(0.955, -22), Q(0.967, 0), Q(0.955, 22)], 13, TINTE, { ref: r, a: 0.9, e: 0.9 }); T.linie([Q(0.955, -22), Q(0.967, 0), Q(0.955, 22)], 7.5, C.sandalen.r, { ref: r, a: 0.9, e: 0.9 });   // Riemen um den Knöchel
    T.linie([Q(0.24, 15), Q(0.38, 20), Q(0.54, 12)], 3, F.hautL, { ref: r });                          // Wade
    T.linie([Q(0.24, -18), Q(0.5, -8), Q(0.84, -6)], 2.4, F.hautL, { ref: r });                        // Schienbein
    if (s > 0) {                                                                                       // goldenes Fußkettchen (Bild rechts)
      const ke = [Q(0.86, -22), Q(0.875, -6), Q(0.885, 8), Q(0.875, 22)];
      T.linie(ke, 9, TINTE, { ref: r, a: 0.9, e: 0.9 }); T.linie(ke, 4.6, C.guertel.h, { ref: r, a: 0.9, e: 0.9 });
      const p = Q(0.905, 4); T.form([ellipse(p[0], p[1], 6, 6)], C.guertel, { d: 2, kontur: 2.6, schraff: false });
    }
  }
  /** Hose bis unter das Knie: Oberschenkel, rundes Knie und ein Stück am Unterschenkel als EINE Form (keine Fuge in der Beuge). */
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X].p;
    const Q = entlang(h, k, s, 1.08), U = entlang(k, f, s, 1.08), w = Z.wind * 5 * s, m = 0.17;
    const r = T.form([
      kurve([Q(-0.14, 50, 1), Q(0.05, 61), Q(0.35, 62), Q(0.7, 58), Q(1, 52), Q(1.03, 0), Q(1, -47), Q(0.6, -51), Q(0.3, -49), Q(0.1, -46, 1), Q(-0.14, -40, 1)]),
      ellipse(k[0], k[1], 53, 53),
      kurve([U(-0.03, 49), U(0.08, 50 + w * 0.5), U(m, 51 + w, 1), U(m + 0.012, 2 + w), U(m, -46 + w, 1), U(0.08, -45 + w * 0.5), U(-0.03, -45)]),
    ], C.hose, { d: 19 });
    for (const [l, b] of [[[Q(0.16, -42), Q(0.24, -17), Q(0.26, 8)], 12], [[Q(0.26, -44), Q(0.36, -24), Q(0.39, -8)], 10], [[Q(0.5, 56), Q(0.56, 36), Q(0.55, 16)], 11],
      [[Q(0.72, -46), Q(0.8, -26), Q(0.78, -2)], 10], [[Q(0.9, 50), Q(0.94, 30), Q(0.92, 12)], 9]]) T.falte(r, l, b, C.hose);
    T.linie([Q(0.02, 52), Q(0.4, 55), Q(0.8, 53), Q(1, 49)], 2.4, C.hose.l, { ref: r, a: 0.8, e: 0.8 });                    // Seitennaht
    T.linie([U(m - 0.035, -44 + w), U(m - 0.03, 2 + w), U(m - 0.035, 49 + w)], 2.6, C.hose.l, { ref: r, a: 0.9, e: 0.9 });     // Saumnaht
    T.linie([U(-0.02, -30), U(0.02, -6), U(0.0, 20)], 2.6, C.hose.l, { ref: r });                                          // Falte am Knie
    if (s < 0) T.linie([Q(0.22, 38), Q(0.4, 42), Q(0.56, 40)], 6, C.hose.g, { ref: r, a: 0.2, e: 0.2, alpha: 0.6 });
  }

  // ---------- Hand ----------
  function hand(X, arm, armLinien) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X];
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 14 });
    armLinien(ref);
    const teil = (pl) => T.form(pl, C.haut, { kontur: 4.6, d: 5.5, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (faust) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.6, F.hautL, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.2, F.hautL, { ref: fr });
        T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.nagel);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), F.haut);                                                // Fingeransatz in den Handrücken einbinden
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, F.hautL);
      if (!faust && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, F.hautL);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), F.haut);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, F.hautL, { ref: dr });
  }

  // ---------- Arm: nackt, schlank und sehnig; darüber der kurze Ärmel der Jacke ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    hand(X, rohr([a, e, h], [[0, 36], [0.12, 39], [0.25, 36], [0.34, 37], [0.45, 28], [0.518, 26], [0.63, 31], [0.76, 27], [0.93, 19], [1, 19.5]], 28, 0.3).polys, (r) => {
      const l = (p, w, f = F.hautL) => T.linie(p, w, f, { ref: r });
      l([O(0.56, -26), O(0.74, -15), O(0.88, -19)], 3.2); l([O(0.58, 22), O(0.72, 17), O(0.88, 18)], 2.6);    // Bizeps, Trizeps
      l([U(0.02, -12), U(0.05, 0), U(0.03, 12)], 3);                                                         // Ellbogen
      l([U(0.08, 15), U(0.3, 13), U(0.56, 3)], 3); l([U(0.5, -12), U(0.7, -6), U(0.9, -6)], 2.2);             // Sehnen am Unterarm
      l([U(0.62, 6), U(0.8, 4), U(0.93, 5)], 2);
    });
    const ae = T.form([kurve([O(-0.17, 26), O(-0.1, 45), O(0.1, 50), O(0.4, 51, 1), O(0.425, 2), O(0.4, -47, 1), O(0.1, -45), O(-0.1, -38), O(-0.17, -12)])], C.jacke, { d: 15 });   // Ärmel
    T.linie([O(0.345, 49), O(0.365, 2), O(0.345, -45)], 2.6, C.jacke.l, { ref: ae, a: 0.9, e: 0.9 });        // Saumnaht
    T.falte(ae, [O(0.08, 44), O(0.16, 20), O(0.2, 2)], 10, C.jacke); T.falte(ae, [O(0.3, -42), O(0.26, -18)], 8, C.jacke);
    T.linie([O(0.02, s > 0 ? -30 : 30), O(0.14, s > 0 ? -34 : 36), O(0.26, s > 0 ? -32 : 36)], 5, C.jacke.g, { ref: ae, a: 0.2, e: 0.2, alpha: 0.55 });
  }
  /** Naht Ärmel–Jacke ohne Strich: Fläche in Jackenfarbe ohne Kontur über der Achsel, darauf eine kleine Falte. */
  function achsel(s) {
    const r = T.flaeche([kurve(R([[s * 104, 1372], [s * 148, 1362], [s * 156, 1288], [s * 138, 1262], [s * 108, 1286]]))], { farbe: C.jacke.h, kontur: 0 });
    T.falte(r, R([[s * 150, 1300], [s * 134, 1284], [s * 120, 1260]]), 9, C.jacke);
  }

  // ---------- Rumpf: Hals, freie Brust mit Tattoo, Bauch ----------
  function koerper() {
    const at = Z.atem * 4, h = [[30, 1450], [38, 1412], [74, 1388], [118, 1372], [150, 1346], [152, 1290], [136 + at, 1226], [118 + at * 0.6, 1136], [102, 1040], [98, 972], [104, 905]];
    const r = T.form([kurve(R([...h, ...sp(h, -1).reverse()]))], C.haut, { d: 20 }), k = W.kopf;
    const ks = kurve([[-72, 60], [-60, 6], [-34, -30], [0, -44], [38, -36], [70, 0], [80, 60]]).map(([u, v]) => { const q = dreh([u, v], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);                                             // Kinnschatten auf dem Hals
    T.clip(r, ab(0), F.hautS); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), F.hautS);
    const l = (p, w, f = F.hautL) => T.linie(R(p), w, f, { ref: r });
    for (const s of [-1, 1]) {
      const m = (p, w) => l(sp(p, s), w);
      m([[14, 1368], [46, 1362], [88, 1374], [116, 1370]], 4); m([[26, 1432], [18, 1400], [10, 1372]], 3);    // Schlüsselbein, Halsmuskel
      m([[8, 1218], [40, 1204 - at], [84, 1210 - at], [112, 1238]], 4.2);                               // flacher Brustmuskel
      m([[13, 1150], [38, 1147]], 3); m([[13, 1094], [36, 1092]], 3); m([[12, 1040], [32, 1038]], 2.8);  // drei Paar Bauchmuskeln
      m([[46, 1180], [52, 1110], [44, 1036], [48, 996]], 3);
      for (const i of [0, 1, 2]) m([[88 - i * 3, 1168 - i * 26], [68 - i * 3, 1158 - i * 26]], 2.4);    // Rippenbögen
    }
    l([[0, 1186], [2, 1100], [0, 1016]], 3.4); l([[-5, 1004], [0, 996], [5, 1004]], 3.4);               // Mittellinie, Nabel
    l([[-74, 1338], [-60, 1344], [-42, 1340]], 7, F.hautH);
    // Tattoo: Whitebeards Zeichen ohne Schädel (Kreuz und Halbmond), in die Hautfläche geschnitten, folgt dem Rumpf
    zeichenWhitebeardTattoo(T, r, 0, 1286, 86, { farbe: F.tattoo, luecke: F.haut, abb: (p) => rumpf(p).slice(0, 2) });
  }
  const BUND = [[-102, 962, 1], [0, 952], [102, 962, 1], [110, 908], [114, 870], [64, 828], [14, 800], [0, 796], [-14, 800], [-64, 828], [-114, 870], [-110, 908]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: C.hose.h });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: C.hose.h, kontur: 0 });
    const l = (q, w, f = C.hose.l, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[2, 940], [5, 870], [1, 800]], 4.4, TINTE); l([[16, 916], [17, 876], [5, 842]], 2.4);
    for (const s of [-1, 1]) { l(sp([[52, 916], [64, 890], [102, 878]], s), 3.4); l(sp([[14, 842], [38, 852], [60, 870]], s), 3); }
  }
  /** Hellblaue Schärpe (Knoten und zwei Enden auf Bild rechts), darüber der goldene Gürtel mit ovaler Schnalle. */
  function schaerpe() {
    const w = wx(0.5), y = wy(0.5);
    const t = T.form([kurve(R([[58, 956, 1], [84, 954, 1], [104 + w, 866], [112 + w, 770 + y, 1], [78 + w, 760 + y, 1], [70 + w, 864]])),
      kurve(R([[44, 952, 1], [66, 948, 1], [64 + w, 874], [58 + w, 806 + y, 1], [30 + w, 814 + y, 1], [34 + w, 878]]))], C.schaerpe, { d: 10, kontur: 5.5 });
    T.falte(t, R([[78, 936], [88 + w, 868], [92 + w, 790 + y]]), 8, C.schaerpe); T.falte(t, R([[52, 934], [50 + w, 876], [46 + w, 826 + y]]), 7, C.schaerpe);
    const r = T.form([kurve(R([[-116, 1002, 1], [-54, 994], [0, 992], [54, 994], [116, 1002, 1], [120, 928, 1], [54, 920], [0, 918], [-54, 920], [-120, 928, 1]]))], C.schaerpe, { d: 14 });
    const l = (q, b, f = C.schaerpe.s) => T.linie(R(q), b, f, { ref: r, a: 0.6, e: 0.3 });
    l([[-112, 984], [-40, 978], [40, 978], [112, 986]], 2.8); l([[-114, 944], [-60, 938], [10, 938]], 2.6);
    T.falte(r, R([[-64, 992], [-56, 962], [-62, 930]]), 9, C.schaerpe); T.falte(r, R([[96, 996], [102, 966]]), 8, C.schaerpe);
    l([[-104, 992], [-60, 986], [-24, 986]], 5, C.schaerpe.g);
    const g = T.form([kurve(R([[-121, 976, 1], [-40, 962], [40, 958], [121, 968, 1], [121, 944, 1], [40, 934], [-40, 938], [-121, 952, 1]]))], C.guertel, { d: 7, kontur: 5, schraff: false });   // Gürtel
    T.linie(R([[-116, 970], [-40, 957], [40, 953], [116, 962]]), 3.4, C.guertel.g, { ref: g, a: 0.9, e: 0.9 });
    const k = rumpf([62, 956]), kr = T.form([ellipse(k[0], k[1], 24, 22)], C.schaerpe, { d: 8, kontur: 5.5 });                           // Knoten der Schärpe
    T.linie([[k[0] - 12, k[1] + 12], [k[0] - 2, k[1]], [k[0] - 8, k[1] - 14]], 2.6, C.schaerpe.l, { ref: kr }); T.linie([[k[0] + 8, k[1] + 14], [k[0] + 12, k[1] - 2]], 2.6, C.schaerpe.l, { ref: kr });
    const b = rumpf([-26, 950]), br = T.form([ellipse(b[0], b[1], 31, 25)], C.guertel, { d: 6, kontur: 5, schraff: false });               // ovale Schnalle
    T.clip(br, ellipse(b[0], b[1], 21, 15), C.guertel.s); T.clip(br, ellipse(b[0] - 1.5, b[1] + 1.5, 17, 11.5), C.guertel.h);
    T.linie([[b[0] - 20, b[1] + 14], [b[0] - 8, b[1] + 20], [b[0] + 6, b[1] + 19]], 4, C.guertel.g, { ref: br });
  }
  /** Vorderteil der offenen Jacke auf der Seite s: von der Schulter bis zur Hüfte, die Mitte bleibt frei. */
  function jacke(s) {
    const a = Z.atem * 4, w = wx(0.5) * 0.6, f = Z.wind * 7 * s;
    const r = T.form([kurve(R([[s * 46, 1420, 1], [s * 98, 1400], [s * 148, 1374], [s * 168, 1334], [s * (164 + a), 1262], [s * (150 + a), 1180], [s * 134, 1090], [s * 124, 1010], [s * 128 + w + f, 936, 1],
      [s * 112 + w, 928], [s * 96 + w, 934, 1], [s * 94, 1010], [s * 100, 1120], [s * 99, 1230], [s * 86, 1320], [s * 58, 1386]]))], C.jacke, { d: 17 });
    const fa = (q, b) => T.falte(r, R(q), b, C.jacke);
    fa([[s * 156, 1250], [s * 134, 1222], [s * 118, 1184]], 12); fa([[s * 140, 1112], [s * 120, 1084], [s * 108, 1046]], 11); fa([[s * 124, 1004], [s * 112, 980], [s * 108 + w, 950]], 9);
    T.linie(R([[s * 70, 1384], [s * 96, 1320], [s * 109, 1230], [s * 110, 1120], [s * 104, 1010], [s * 106 + w, 940]]), 2.4, C.jacke.l, { ref: r, a: 0.7, e: 0.7 });   // Naht der Vorderkante
    T.linie(R([[s * 100 + w, 944], [s * 114 + w, 940], [s * 126 + w + f, 948]]), 2.4, C.jacke.l, { ref: r, a: 0.8, e: 0.8 });                                    // Saumnaht
    if (s < 0) T.linie(R([[s * 130, 1352], [s * 150, 1318], [s * 152, 1280]]), 5, C.jacke.g, { ref: r, a: 0.2, e: 0.2, alpha: 0.55 });
  }
  function kragen(s) {
    const r = T.form([kurve(R([[s * 41, 1424, 1], [s * 90, 1402], [s * 96, 1344, 1], [s * 62, 1372]]))], C.jacke, { d: 8, kontur: 5.5, schraff: false });
    T.linie(R([[s * 52, 1408], [s * 70, 1376], [s * 90, 1352]]), 2.2, C.jacke.l, { ref: r });
  }

  // ---------- Kopf ----------
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung, Nicken), H Haar
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh), nk = Math.max(-1, Math.min(1, Z.nick)); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u, v], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 90) ** 2)) * 72 + vor) * si * 0.9, v - nk * 14, e]);
    H = ([u, v, e]) => P([u + si * 14, v - nk * 10, e]);
  }
  /**
   * Blatt-Strähne (kurz, dick, runde Spitze, wie ein Ananasblatt): [Fuß, Spitze, Breite, Biegung]. Gibt den Rand und pt(s, quer) zurück
   * (s = 0 Fuß … 1 Spitze entlang der Mittelrippe, quer = Abstand von der Rippe). Wind schiebt nur die Spitze.
   */
  const blatt = ([b, t0, w, k], i) => {
    const t = [t0[0] + Z.wind * 12 * (1 + 0.3 * Math.sin(i * 2.1)), t0[1] + Z.windY * 10], dx = t[0] - b[0], dy = t[1] - b[1];
    const m = [b[0] + dx * 0.5 - dy * k, b[1] + dy * 0.5 + dx * k], A = [], B = [], N = 11;
    const pt = (s, q = 0) => {
      const p = [(1 - s) ** 2 * b[0] + 2 * s * (1 - s) * m[0] + s * s * t[0], (1 - s) ** 2 * b[1] + 2 * s * (1 - s) * m[1] + s * s * t[1]];
      const tx = (1 - s) * (m[0] - b[0]) + s * (t[0] - m[0]), ty = (1 - s) * (m[1] - b[1]) + s * (t[1] - m[1]), tl = Math.hypot(tx, ty) || 1;
      return [p[0] - ty / tl * q, p[1] + tx / tl * q];
    };
    for (let j = 0; j <= N; j++) {
      const s = 1 - (1 - j / N) ** 1.7, h = w / 2 * (0.8 + 0.2 * Math.sin(Math.PI * Math.min(s, 0.5))) * (1 - s ** 2.4) ** 0.7;
      A.push(pt(s, h)); if (j < N) B.push(pt(s, -h));
    }
    return { rand: [...A, ...B.reverse()], pt, w };
  };
  /** Eine Reihe Blätter als EINE Form, dazu je Blatt die Mittelrippe und auf jedem zweiten ein Glanzstrich. */
  const blaetter = (liste, i0, kontur) => {
    const bl = liste.map((e, i) => blatt(e, i + i0)), r = T.form(bl.map((e) => e.rand.map(H)), C.haar, { kontur, d: 9, schraff: false });
    bl.forEach((e, i) => {
      T.linie([e.pt(0.3), e.pt(0.5), e.pt(0.72)].map(H), 3, C.haar.l, { ref: r });
      if (i % 2 === 0) T.linie([e.pt(0.3, e.w * 0.2), e.pt(0.45, e.w * 0.22), e.pt(0.6, e.w * 0.18)].map(H), 5, C.haar.g, { ref: r });
    });
    return r;
  };
  // Haarbüschel aus 8 Blättern: hintere Reihe (hinter dem Kopf) und vordere Reihe (wächst aus der Haarfläche oben auf dem Kopf)
  const HINTEN = [[[-40, 236], [-106, 294], 66, 0.2], [[-16, 244], [-50, 350], 70, 0.1], [[14, 246], [36, 358], 70, -0.08], [[40, 236], [108, 288], 66, -0.2]];
  const VORN = [[[-50, 246], [-100, 264], 52, 0.25], [[-20, 238], [-34, 316], 58, 0.1], [[18, 238], [30, 322], 58, -0.1], [[50, 246], [102, 260], 52, -0.25]];
  // Haarfläche oben auf dem Kopf (nur Farbe, kein Strich): die Zacken reichen an den Seiten bis unter den Fuß der äußeren Blätter
  const KAPPE = [[-90, 226], [-72, 204], [-62, 220], [-51, 202], [-39, 222], [-27, 205], [-13, 223], [0, 204], [13, 222], [26, 207], [38, 224], [50, 203], [61, 220], [71, 205], [90, 226], [90, 300], [-90, 300]];
  function kopfHinten() { blaetter(HINTEN, 0, 6); }
  function kopfVorn() {
    const nk = Math.max(-1, Math.min(1, Z.nick));
    for (const s of [-1, 1]) {                                                                         // Ohren
      const weg = Math.max(0, s * si) * 46;                                                            // abgewandtes Ohr rutscht ganz hinter den Kopf
      const o = (q) => q.map(([u, v]) => P([s * (u - weg) - si * 22, v + nk * 8]));
      const r = T.form([kurve(o([[66, 138], [80, 150], [92, 140], [90, 114], [80, 96], [69, 100]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[73, 136], [84, 137], [83, 116], [76, 108]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    // eigene Kopfform: lang und schmal, hohe Stirn, Kiefer läuft V-förmig zum schmalen Kinn
    const um = [[0, -6 - kf], [15, -5 - kf * 0.95], [34, 6 - kf * 0.75], [52, 34 - kf * 0.35], [64, 74], [72, 120], [76, 164], [75, 200], [67, 228], [48, 245], [24, 251], [0, 252]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 18 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    l([[-62, 96], [-56, 62], [-44, 34]], 5, F.hautS, { a: 0.2, e: 0.2 });                              // schmale Wange: Schatten unter dem Wangenknochen
    for (const s of [-1, 1]) auge(s, r);
    for (const s of [-1, 1]) l([[s * 15, 102], [s * 31, 97], [s * 48, 103]], 2.6, F.hautL, { a: 0.3, e: 0.3 });   // Falte unter den Augen
    T.linie([[2, 114], [4, 98], [5, 86], [0, 78], [-7, 81]].map((p) => G(p, 7)), 4.2, TINTE, { ref: r, a: 0.1, e: 0.3 });   // gerade Nase
    T.linie([[9, 83], [12, 87], [11, 91]].map((p) => G(p, 7)), 2.8, F.hautL, { ref: r });
    stoppeln(l, kf);
    mundZeichnen(l);
    // Haarfläche oben auf dem Kopf: nur Farbe, keine Linie am Ansatz; die Zacken laufen in die Kopfhaut aus
    const kappe = KAPPE.map(H);
    T.clip(r, kappe, C.haar.h);
    blaetter(VORN, 5, 5);
    T.clip(r, kappe, C.haar.h);                                                                         // Fuß der vorderen Blätter ohne Strich: Haarfläche noch einmal darüber
    T.clip(r, [[13, 222], [26, 207], [38, 224], [50, 203], [61, 220], [71, 205], [90, 226], [90, 300], [40, 300], [30, 246]].map(H), C.haar.r);   // Schattenseite der Haarfläche
  }
  function stoppeln(l, kf) {                                                                           // einige Bartstoppeln am Kinn
    const st = (u, v, s) => { const y = v - kf * Math.max(0, 1 - v / 50); l([[u, y + 3.4], [u + s * 1.5, y - 3.4]], 2.4, F.stoppel, { a: 0.6, e: 0.6 }); };
    for (let k = -3; k <= 3; k++) { st(k * 6.2, 3 + (Math.abs(k) % 2) * 5, k < 0 ? -1 : 1); if (Math.abs(k) < 3) st(k * 6.2 + 3, 13 - (Math.abs(k) % 2) * 3, 1); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) st(s * (24 + i * 6), 6 + i * 7 + (i % 2) * 2, s);
  }
  function auge(s, kr) {
    const cx = s * 33, cy = 123, ek = 0.96, { hoch, zorn } = Z.braue, by = cy + 24 + hoch * 8, zn = zorn * 7, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 23, by - zn - 1], [cx - s * 3, by + 3 - zn * 0.3], [cx + s * 27, by + 1 + zn * 0.5]]), 6, F.braue, { a: 0.7, e: 0.25 });   // Braue: dünn, dunkelblond
    if (Z.auge === 'bogen') {                                                                         // lachend zu
      T.linie(g([[cx - 23, cy - 3], [cx - 12, cy + 6], [cx, cy + 9], [cx + 12, cy + 6], [cx + 23, cy - 3]]), 6, TINTE, { a: 0.35, e: 0.35 });
      T.linie(g([[cx + s * 25, cy + 4], [cx + s * 32, cy + 8]]), 2.6, F.hautL); return;
    }
    const off = Math.max(0, Math.min(Z.lidMax ?? LID_MAX, Z.lid * Z.augeOffen)), M = ([u, v]) => G([cx + s * u * ek, cy + v * ek]), m = (q) => q.map(M), bl = [Z.blick[0] * s, Z.blick[1]];
    if (off < 0.08) { T.linie(m([[-24, -3], [0, -8], [27, -2]]), 6 * ek, TINTE, { a: 0.3, e: 0.5 }); T.linie(m([[-18, 9], [4, 12], [24, 8]]), 2.6 * ek, F.hautL); return; }
    // Iris-Auge wie T.auge(), aber schmal: das schwere Oberlid hängt halb über der Iris, kein Wimpernkeil nach außen
    const o = 16 * off, u = 12.5 * (0.4 + 0.6 * off), z = -Math.max(0, zorn) * 3.5;
    T.clip(kr, kurve(m([[-26, -2], [-12, o * 0.8 + 2], [4, o + 2], [19, o * 0.72 + 2], [31, 2], [26, o * 0.6 + 12], [4, o + 16], [-16, o + 12]])), F.lid);   // Lid-Fläche im Mittelton
    const a = T.flaeche([kurve(m([[-24, -4, 1], [-12, o * 0.8 + z], [4, o], [18, o * 0.72], [29, 2, 1], [17, -u * 0.85], [2, -u], [-13, -u * 0.75]]))], { farbe: 0xfffcf4, kontur: 0 });
    const k = (dx, dy, rx, ry, f) => T.clip(a, m(ellipse(bl[0] * 9 + dx, 1 + bl[1] * 7 + dy, rx, ry)), f);
    k(0, 0, 13.6, 16.4, IRIS[0]); k(0, 0, 11.6, 14.4, IRIS[1]); k(0, -5.4, 9.4, 8.2, IRIS[2]); k(0, 0, 5.4, 7, 0x0c0a10);
    T.clip(a, kurve(m([[-30, 32, 1], [34, 32, 1], [30, o * 0.3], [4, o * 0.55], [-24, o * 0.25]])), 0x2a1c30, { alpha: 0.32 });                         // Schatten des Lids auf dem Auge
    k(-4.6, 4, 3.6, 3.6, 0xffffff);
    T._poly(kurve(m([[-27, -5, 1], [-12, o * 0.8 + z + 1], [4, o + 1], [19, o * 0.72 + 1], [32, 1, 1], [20, o * 0.72 - 5.5], [4, o - 5.5], [-12, o * 0.8 + z - 3.5]])), TINTE);   // Oberlid-Strich
    T.linie(m([[-10, -u * 0.8], [4, -u - 0.5], [20, -u * 0.75]]), 2.8 * ek, F.hautL);                                                                 // Unterlid
    T.linie(m([[-17, o + 9 + z], [4, o + 13], [25, o * 0.8 + 9]]), 2.8 * ek, F.hautL);                                                                // Lidfalte
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.schief; const m = Z.mundAuf, strich = !!M.linie, falten = M.falten;
    if (falten) for (const s of [-1, 1]) l([[s * 44, 66], [s * 50, 59], [s * 50, 49]], 3.6);            // Lachfalten
    l([[-9, 17 - m * 16], [1, 15 - m * 16], [10, 18 - m * 16]], 3, F.hautL);                            // Schatten unter der Lippe
    if (strich) { if (m < 0.06) { l(M.linie, 4.8); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * (M.fall ?? 20), e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.6, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.8]) T.linie([G([t * b, oy + 16]), G([t * b * 0.94, uy - 5])], 2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-22, uy - 14], [0, uy + 12 + m * 6], [22, uy - 14], [0, uy - 26]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 9], [b * 0.55, oy - 11], [0, oy - 14], [-b * 0.55, oy - 11], [-b, o[0][1] - 9]], F.zahn);
    }
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o), sg = (X) => (X === 'L' ? 1 : -1);
    for (const X of lage('ganz_hinten')) arm(X);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }               // größere Zahl = weiter vorn
    koerper(); hosenVorn(); schaerpe();
    for (const s of [-1, 1]) jacke(s);
    for (const s of [-1, 1]) kragen(s);
    for (const X of lage('hinter')) { arm(X); achsel(sg(X)); }
    kopfVorn();
    for (const X of lage('vor')) { arm(X); achsel(sg(X)); }
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'marco_plus', gesichter: Object.keys(GES), farben: C, zeichner: T, masse: MASSE, skala: SK, grenzen: GRENZEN,
    hoehePx: HOEHE_PX * massstab, kopfMass: { h: 300, b: 240 }, sitzHoehe: SITZ_HOEHE,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.standard; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, lidMax: g.lidMax ?? LID_MAX, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; },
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
  return fig;
}

function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 905, 0);
  for (const X of ['L', 'R']) { K['unterarm_' + X].position.y = -MASSE.oberarm; K['hand_' + X].position.y = -MASSE.unterarm; K['unterschenkel_' + X].position.y = -MASSE.oberschenkel; K['fuss_' + X].position.y = -MASSE.unterschenkel; }
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 } });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
const B = 84;                                                             // Knöchelhöhe über dem Boden
/** Hand X in die Hüfte: Faust sitzt außen an der Schärpe, der Ellbogen zeigt nach außen. */
const hueftHand = (fig, Z, K, X) => { const s = X === 'L' ? 1 : -1; fig.greife(X, [s * 150, 990], s * 0.9); sanft(K, X); Z.hand[X] = 'faust'; };
/** Haltungen: ruhig und sparsam. Linker und rechter Arm sind nie spiegelgleich, jede Hand bleibt auf ihrer Seite. */
export const POSEN = {
  stehen(fig, Z, K) {                                                   // Grundhaltung für den Motor: Gewicht auf einem Bein, Arme hängen leicht angewinkelt
    K.becken.position.set(-8, 902, 0); K.becken.rotation.z = -0.02; K.brust.rotation.z = 0.025; K.kopf.rotation.z = 0.03;
    fig.stelle('L', [104, B]).stelle('R', [-76, B]).greife('L', [186, 848], 0.1).greife('R', [-180, 846], -0.06);
  },
  laessig(fig, Z, K) {                                                  // locker, Gewicht auf einem Bein, die linke Hand (Bild rechts) in der Hüfte
    K.becken.position.set(-12, 900, 0); K.becken.rotation.z = -0.035; K.brust.rotation.z = 0.045; K.kopf.rotation.z = 0.05;
    fig.stelle('R', [-74, B]).stelle('L', [122, B]);
    hueftHand(fig, Z, K, 'L'); fig.greife('R', [-184, 846], -0.08);
  },
  netz_fassen(fig, Z, K) {                                              // die rechte Hand (Bild links) greift tief außen nach dem Seil, der Körper neigt sich leicht hin
    K.becken.position.set(-4, 896, 0); K.becken.rotation.z = 0.02; K.brust.rotation.z = 0.05; K.hals.rotation.z = 0.02; K.kopf.rotation.z = 0.07;
    fig.stelle('R', [-112, B]).stelle('L', [104, B]);
    fig.greife('R', [-268, 862], -0.3); sanft(K, 'R'); Z.hand.R = 'faust';
    hueftHand(fig, Z, K, 'L');
  },
  netz_ziehen(fig, Z, K) {                                              // ein langer Zug: die rechte Faust ist außen neben der Brust oben, der Ellbogen zeigt nach außen, der Körper lehnt sich leicht weg
    K.becken.position.set(10, 900, 0); K.becken.rotation.z = -0.03; K.brust.rotation.z = -0.045; K.hals.rotation.z = 0.02; K.kopf.rotation.z = 0.06;
    fig.stelle('R', [-112, B]).stelle('L', [104, B]);
    fig.greife('R', [-240, 1130], 0.4); sanft(K, 'R'); Z.hand.R = 'faust';
    hueftHand(fig, Z, K, 'L');
  },
  reichen(fig, Z, K) {                                                  // leicht vorgebeugt, die rechte Hand (Bild links) hält etwas offen nach außen unten hin
    K.becken.position.set(-6, 896, 0); K.bauch.rotation.z = 0.04; K.brust.rotation.z = 0.07; K.hals.rotation.z = 0.03; K.kopf.rotation.z = 0.08;
    fig.stelle('R', [-108, B]).stelle('L', [98, B]);
    fig.greife('R', [-372, 1040], -1.5, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen'; Z.daumen.R = -1;   // Daumen oben (auf dem Rand der Schale)
    fig.greife('L', [192, 852], 0.12);
  },
  reichen_L(fig, Z, K) {                                                // dasselbe mit der linken Hand (Bild rechts)
    K.becken.position.set(6, 896, 0); K.bauch.rotation.z = -0.04; K.brust.rotation.z = -0.07; K.hals.rotation.z = -0.03; K.kopf.rotation.z = -0.08;
    fig.stelle('L', [108, B]).stelle('R', [-98, B]);
    fig.greife('L', [372, 1040], 1.5, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.daumen.L = -1;
    fig.greife('R', [-190, 850], -0.1);
  },
  hocken(fig, Z, K) {                                                   // sitzt auf einer Kiste (Sitzfläche bei SITZ_HOEHE): rechte Hand über dem Knie, linke stützt außen auf der Kiste
    K.becken.position.set(0, 584, 0); K.bauch.rotation.z = 0.015; K.brust.rotation.z = 0.035; K.kopf.rotation.z = 0.04;
    fig.setzeBein('L', [132, 476], [146, B]); fig.setzeBein('R', [-126, 477], [-138, B]); Z.bein = { L: 1, R: 1 };
    fig.greife('R', [-128, 566], 0.45); sanft(K, 'R'); Z.hand.R = 'locker';
    fig.greife('L', [228, 566], 0.95); sanft(K, 'L'); Z.hand.L = 'offen';
  },
  klopfen(fig, Z, K) {                                                  // die rechte Hand (Bild links) liegt außen in Schulterhöhe auf der Schulter des Nachbarn, die linke in der Hüfte
    K.becken.position.set(-6, 902, 0); K.brust.rotation.z = 0.035; K.kopf.rotation.z = 0.07;
    fig.stelle('R', [-84, B]).stelle('L', [110, B]);
    fig.greife('R', [-420, 1262], -0.8, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen';
    hueftHand(fig, Z, K, 'L');
  },
  klopfen_L(fig, Z, K) {                                                // dasselbe mit der linken Hand (Bild rechts), die rechte in der Hüfte
    K.becken.position.set(6, 902, 0); K.brust.rotation.z = -0.035; K.kopf.rotation.z = -0.07;
    fig.stelle('L', [84, B]).stelle('R', [-110, B]);
    fig.greife('L', [420, 1262], 0.8, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'offen';
    hueftHand(fig, Z, K, 'R');
  },
};
