// figur_whitebeard_plus.js – Whitebeard (Edward Newgate, One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (25.12.2026). Für den Film „Aces Leben der Reihe nach“ (aceleben01).
// Gleicher Zeichner und gleicher Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter). Whitebeard ist 6,66 m groß = 5661 px bis zum Scheitel (HOEHE_PX).
// RIESE: Die Figur ist in einem Bauraum gebaut (Scheitel 2264, Knöchel 100) und innen mit SK = 2,5 vergrößert (wurzel.scale = massstab × SK). Die Linien wachsen mit.
// FILM-MASSSTAB 0,40: im Film `massstab: MS * FILM_MASSSTAB` (MS = Maßstab von Ace in der Szene). Dann ist er 1,44-mal so hoch wie Ace (2264 zu 1570), die Konturen sind so dick wie bei Ace.
//
// Aussehen (aus dem Gedächtnis, Wiki war nicht abrufbar; alles frei aus Formen): riesiger weißer Halbmond-Schnurrbart mit Spitzen nach oben (breiter als der Kopf),
// schwarzes Kopftuch mit Knoten und zwei Zipfeln, breiter kantiger Kopf, große gerade Nase, schmale goldbraune Augen unter schweren Brauenwülsten, Stirnfalten, Krähenfüße.
// Nackter, sehr breiter Oberkörper (V-Form) mit einer langen schrägen Narbe und drei kurzen Narben. Weißer Kapitänsmantel lose über den Schultern (leere Ärmel, Futter dunkelrot,
// goldene Schulterstücke mit Fransen), dunkle Schärpe mit Knoten, weite cremefarbene Hose, schwarze Stiefel bis unters Knie. Waffe: Bisento (langer Stab, breite gebogene Klinge).
// ANGENOMMEN (nicht geprüft): Futter dunkelrot, helle dünne Brauen, Zahl und Lage der Narben, Farbe der Schärpe, Form des Stiefels. Weggelassen: Schläuche und Infusionen.
//
// AUFRUF:  erstelleWhitebeard(stil, { x = 540, y = 230, massstab = 1, mantel = true, waffe = false, kopfGr = 360 })
//   mantel: Kapitänsmantel an/aus.   waffe: Bisento in der rechten Faust (Bild links).   kopfGr: Kopfhöhe im Bauraum (360 = Standard; der Bauplan nennt 304 und 340, beide wirkten neben Ace zu klein. Der Scheitel bleibt bei 2264).
// ZUSTAND (fig.zustand, je Bild nach der Grundhaltung setzen):
//   mantel 0/1, waffe 0/1, waffeWinkel (Bogenmaß, Zusatz zur Neigung; 0 = Stab senkrecht, + = Spitze kippt nach Bild rechts; über Schulterhöhe neigt sich der Stab von selbst um bis zu 0,2), thron 0/1 (einfacher Holzsitz hinter der Figur; der echte Sitz gehört zum Ort),
//   schale 0/1 (große Trinkschale an der rechten Hand), nick 0…1 (Kopf im Nacken: Gesicht rückt hoch), bart (Bartspitzen wippen: −1…1), falten 0/1 (tiefe Stirnfalten),
//   hand.L/R = 'locker' | 'offen' | 'faust', arm.L/R = 'hinter' | 'vor' | 'ganz_hinten', wind, windY (Mantel, Zipfel, Bart), atem, dreh, blick, lid, mundAuf.
// GESICHTER: standard, neutral, ernst, wut, traurig, schreck, lachen, laecheln, sorge, schlaf.
// POSEN: stehen (mit waffe: Stab steht neben ihm), waffe_hoch, ausholen, schlag, hand_reichen, hand_schulter, lachen_stehen, thronen, trinken, abwehr, lachen, schlafen (Kopf auf der Brust), trinken_abwehr (trinkt, linker Arm wehrt ab), halten_kopf (flache Hand auf dem Kopf eines Kleineren) – alle sitzend.
//   Einseitige Posen nehmen den RECHTEN Arm (Bild links). Mit „_L“ am Namen gespiegelt: ausholen_L, schlag_L, hand_reichen_L, hand_schulter_L, abwehr_L.
//   Sitz-Posen (thronen, trinken, abwehr, lachen): Sitzfläche 560 über dem Boden, Armlehnen oben bei 1010 (Bauraum; mal massstab × SK = Welt). Oberschenkel sind verkürzt (zeigen zur Kamera).
// MASSE im Bauraum: Scheitel 2264, Schulter ±330 / 1800, Hüfte ±110 / 1060, Handgelenk hängt bei 1030, Bartspitzen ±296 (Kopf 360), mit Waffe am Boden bis rund 2520 hoch, mit erhobener Waffe bis rund 3150.
// IM FILM-MOTOR: nick, schale, thron, bart und falten schalten beim Mischen von Posen in der Mitte hart um (sie stehen nicht in der Liste STUFENLOS). Für weiche Übergänge je Bild selbst setzen,
//   z. B. fig.zustand.nick = huegel(t, …). fig.kopfMass und fig.grenzen sind gesetzt. Arme mit zustand.arm = 'ganz_hinten' (aus gehen()) werden gezeichnet.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
import { schale as schaleForm } from './hilf_brueder_plus.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const SK = 2.5, HOEHE_PX = 5661, FILM_MASSSTAB = 0.40;
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz
export const C = {
  haut: { h: 0xe0a874, s: 0xbe7949, r: 0xcf905f, l: 0x7a4226, g: 0xf1d0af }, bart: { h: 0xf7f4ec, s: 0xbcc2d2, r: 0xdee1ea, l: 0x7e88a2, g: 0xffffff },
  tuch: { h: 0x1f1e25, s: 0x0d0c11, r: 0x4e526a, l: 0x696d86, g: 0x8488a2 }, mantel: { h: 0xf4f1e8, s: 0xb6b7c8, r: 0xd7d6df, l: 0x8a8ba2, g: 0xffffff },
  futter: { h: 0x8e1f26, s: 0x54151d, r: 0x74191f, l: 0x300d14, g: 0xc68f92 }, gold: { h: 0xf3c93c, s: 0xa8761c, r: 0xd4a82e, l: 0x6e4a10, g: 0xfff0a0 },
  schaerpe: { h: 0x2b2634, s: 0x15121c, r: 0x55506e, l: 0x716c8a, g: 0x8d88a4 }, hose: { h: 0xefe4c4, s: 0xc2b089, r: 0xd9caa7, l: 0x7a6848, g: 0xfbf5e2 },
  stiefel: { h: 0x211f24, s: 0x0e0d11, r: 0x4a4c62, l: 0x64667e, g: 0x7c7f98 }, klinge: { h: 0xc9ced8, s: 0x7f879c, r: 0xa9afbf, l: 0x4a5066, g: 0xffffff },
  schaft: { h: 0x4a3424, s: 0x2e211c, r: 0x3d2b1e, l: 0x1b1413, g: 0xa49a92 }, holz: { h: 0x8a5a34, s: 0x5a381e, r: 0x74492a, l: 0x3a2210, g: 0xc0905a },
};
export const F = { narbe: 0x9a3a30, braue: 0xd9d2bd, nagel: 0xfbdcc4, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, iris: [0x3a2408, 0xa8742a, 0xe8c070] };
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 400, unterarm: 370, oberschenkel: 490, unterschenkel: 470, knoechel: 100, scheitel: 2264, sitz: 560, lehne: 1010 };
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const nw = (a) => Math.atan2(Math.sin(a), Math.cos(a));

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
const FR = [9.4, 9.8, 9.3, 8.1], HG = 1.85;                               // Fingerradien, Handgröße (rund 1,5-mal Aces Hand)

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links
const MUND = {
  standard: { linie: [[-42, 43], [-16, 37], [14, 37], [42, 44]] },
  laecheln: { linie: [[-50, 47], [-22, 37], [0, 35], [22, 37], [50, 47]], falten: 1 },
  zu: { linie: [[-37, 40], [-10, 38], [12, 38], [37, 40]] },
  ernst: { linie: [[-37, 36], [0, 40], [37, 35]] },
  traurig: { linie: [[-37, 31], [-12, 39], [12, 39], [37, 31]] },
  lachen: { o: [[-64, 58, 1], [-34, 51], [0, 49], [34, 51], [64, 58, 1]], u: [[55, 24], [31, -8], [0, -17], [-31, -8], [-55, 24]], zahn: 'oben', kiefer: 16, falten: 1 },
  wut: { o: [[-52, 42, 1], [-26, 52], [0, 54], [26, 52], [52, 42, 1]], u: [[56, 17, 1], [26, 11], [0, 10], [-26, 11], [-56, 17, 1]], zahn: 'ganz' },
  schreck: { o: [[-27, 46], [0, 56], [27, 46]], u: [[31, 20], [0, 2], [-31, 20]], kiefer: 10 },
  schlaf: { linie: [[-30, 40], [-8, 37], [12, 38], [30, 41]] },
  klein: { o: [[-29, 45, 1], [0, 46], [29, 45, 1]], u: [[20, 31], [0, 26], [-20, 31]] },
};
const GES = {
  standard: { mund: 'standard', auge: 'normal', offen: 0.56, zorn: 0, hoch: 0.1 }, neutral: { mund: 'zu', auge: 'normal', offen: 0.66, zorn: 0, hoch: 0 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.62, zorn: 0.75, hoch: -0.35 }, wut: { mund: 'wut', auge: 'normal', offen: 0.78, zorn: 1.3, hoch: -0.5 },
  traurig: { mund: 'traurig', auge: 'normal', offen: 0.54, zorn: -1, hoch: 0.3 }, schreck: { mund: 'schreck', auge: 'normal', offen: 1.3, zorn: -0.4, hoch: 1 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 0.7, zorn: 0, hoch: 0.7, bart: 1 }, laecheln: { mund: 'laecheln', auge: 'normal', offen: 0.46, zorn: 0, hoch: 0.25 },
  sorge: { mund: 'ernst', auge: 'normal', offen: 0.62, zorn: -0.9, hoch: 0.35, falten: 1 }, schlaf: { mund: 'schlaf', auge: 'zu', offen: 0.5, zorn: 0, hoch: -0.15 },
};

export function erstelleWhitebeard(stil, { x = 540, y = 230, massstab = 1, mantel = true, waffe = false, kopfGr = 360 } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'whitebeard'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK);
  const K = {}, ruhe = {}, KG = kopfGr / 304, KY = 2264 - kopfGr;       // Kopfgröße, Kinnhöhe
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  // eigenes Skelett: sehr breite Schultern, kleiner Kopf (1 : 7,4), lange schwere Glieder
  kn('becken', null, [0, 1080]); kn('bauch', 'becken', [0, 1230]); kn('brust', 'bauch', [0, 1450]); kn('hals', 'brust', [0, KY - 70]); kn('kopf', 'hals', [0, KY]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 330, 1800]); kn('unterarm_' + X, 'oberarm_' + X, [s * 330, 1400]); kn('hand_' + X, 'unterarm_' + X, [s * 330, 1030]);
    kn('oberschenkel_' + X, 'becken', [s * 110, 1060]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 110, 570]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 110, 100]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, augeOffen: 0.56, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, nick: 0, bart: 0, falten: 0, braue: { hoch: 0.1, zorn: 0 }, mund: 'standard', auge: 'normal',
    mantel: mantel ? 1 : 0, waffe: waffe ? 1 : 0, waffeWinkel: 0, thron: 0, schale: 0,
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
    const t = Math.min(1, Math.max(0, (p[1] - 1110) / 360)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  /** Koordinaten an einem Glied: t entlang (0..1), w quer (positiv = Außenseite der Körperhälfte s) */
  const entlang = (p, q, s) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w, p[1] + u[1] * l * t + u[0] * s * w, e];
  };
  const wx = (t) => Z.wind * 110 * t * t, wy = (t) => Z.windY * 60 * t * t;
  const sitzTief = () => Math.max(0, 1080 - K.becken.position.y);     // so weit sitzt das Becken tiefer als im Stand

  // ---------- Bein: weite Hose, darüber der Stiefel ----------
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X].p;
    const e = [k[0] + (f[0] - k[0]) * 0.13, k[1] + (f[1] - k[1]) * 0.13];
    const kurz = Math.hypot(k[0] - h[0], k[1] - h[1]) < 340;                                             // Oberschenkel zeigt zur Kamera (Sitzen): rundes Knie vorn
    const b = rohr([h, k, e], [[0, 132], [0.3, 134], [0.62, 112], [0.84, 102], [0.94, 110], [1, 104]], 28, 0.2), r = T.form(kurz ? [...b.polys, ellipse(k[0], k[1] + 8, 128, 122)] : b.polys, C.hose, { d: 24 });
    const q = (v) => v * s;
    for (const [l, w] of [[[b.an(0.1, q(-0.7)), b.an(0.2, q(-0.2)), b.an(0.26, q(0.3))], 13], [[b.an(0.34, q(0.9)), b.an(0.42, q(0.4)), b.an(0.44, q(-0.1))], 12],
      [[b.an(0.6, q(-0.9)), b.an(0.66, q(-0.3)), b.an(0.64, q(0.2))], 13], [[b.an(0.8, q(0.9)), b.an(0.84, q(0.3)), b.an(0.82, q(-0.2))], 12], [[b.an(0.93, q(-0.9)), b.an(0.97, q(-0.35))], 10], [[b.an(0.97, q(0.8)), b.an(1.0, q(0.3))], 9]]) T.falte(r, l, w, C.hose);
    T.linie([b.an(0.04, q(0.86)), b.an(0.4, q(0.84)), b.an(0.74, q(0.8))], 2.6, C.hose.l, { ref: r, a: 0.8, e: 0.6 });   // Seitennaht
    if (s < 0) T.linie([b.an(0.2, q(0.55)), b.an(0.36, q(0.6)), b.an(0.5, q(0.5))], 8, C.hose.g, { ref: r });
    if (kurz) T.linie([[k[0] - 66, k[1] + 34], [k[0] - 20, k[1] + 64], [k[0] + 36, k[1] + 52]], 9, C.hose.g, { ref: r, a: 0.2, e: 0.2 });   // Licht auf dem Knie
  }
  function stiefel(s) {
    const X = s > 0 ? 'L' : 'R', k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const b0 = [k[0] + (f.p[0] - k[0]) * 0.22, k[1] + (f.p[1] - k[1]) * 0.22], Q = entlang(b0, f.p, s), lx = (v) => -s * v;      // lx: quer zur Lichtseite (Bild links)
    T.form([kurve([[-88, -84], [-40, -90], [70, -88], [176, -82], [184, -92], [176, -101, 1], [-82, -101, 1], [-93, -94]].map(fp))], C.stiefel, { d: 6, schraff: false, kontur: 6 });   // Sohle mit Absatz
    const sch = rohr([b0, f.p], [[0, 100], [0.12, 96], [0.5, 90], [0.82, 77], [1, 74]], 20, 0.2);
    const fuss = kurve([[-74, 24], [74, 24], [84, -18], [112, -46], [150, -60], [169, -74], [172, -88], [152, -93], [20, -93], [-70, -93], [-83, -80], [-80, -30]].map(fp));
    const r = T.form([...sch.polys, fuss], C.stiefel, { d: 20 });
    T.linie([Q(0.36, lx(54)), Q(0.58, lx(50)), Q(0.8, lx(40))], 10, C.stiefel.g, { ref: r, a: 0.2, e: 0.2 });               // Glanzstrich am Schaft
    T.linie([Q(0.32, lx(-8)), Q(0.6, lx(-4)), Q(0.94, lx(-8))], 3, C.stiefel.l, { ref: r, a: 0.8, e: 0.6 });                // Naht
    for (const v of [0.9, 0.98]) T.linie([Q(v, -56), Q(v + 0.03, 0), Q(v, 56)], 3, C.stiefel.l, { ref: r });                // Knickfalten am Knöchel
    T.linie([[26, -30], [84, -52], [128, -90]].map(fp), 3.4, C.stiefel.l, { ref: r });                                      // Kappe
    T.linie([[92, -52], [128, -62], [152, -76]].map(fp), 8, C.stiefel.g, { ref: r });                                       // Glanz auf der Spitze
    T.linie([[-78, -86], [40, -89], [170, -84]].map(fp), 3, C.stiefel.l, { ref: r, a: 0.8, e: 0.8 });                       // Rand über der Sohle
    const st = T.form([kurve([Q(0.1, -106, 1), Q(0.1, 106, 1), Q(0.3, 100, 1), Q(0.3, -100, 1)])], C.stiefel, { d: 9, kontur: 5.5, schraff: false });   // Stulpe
    T.linie([Q(0.24, lx(88)), Q(0.25, lx(40)), Q(0.24, lx(-10))], 5, C.stiefel.g, { ref: st });
    T.linie([Q(0.285, -96), Q(0.29, 0), Q(0.285, 96)], 2.6, C.stiefel.l, { ref: st, a: 0.8, e: 0.8 });
  }

  // ---------- Hand ----------
  function hand(X, arm) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X];
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 22 });
    const teil = (pl) => T.form(pl, C.haut, { kontur: 5, d: 7, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (faust) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 3, C.haut.l, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.6, C.haut.l, { ref: fr });
        T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.nagel);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), C.haut.h);                                                // Fingeransatz in den Handrücken einbinden
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.8, C.haut.l);
      if (!faust && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2.4, C.haut.l);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), C.haut.h);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.6, C.haut.l, { ref: dr });
    if (!faust) T.clip(dr, el([H.d[2][0], H.d[2][1] + 1], 5.4, 6.4), F.nagel);
    return ref;
  }

  // ---------- Arm: nackt, schwere Muskeln, Hand ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p;
    const b = rohr([a, e, h], [[0, 98], [0.08, 104], [0.24, 112], [0.4, 92], [0.52, 72], [0.6, 80], [0.7, 86], [0.87, 60], [1, 50]], 30, 0.3), q = (v) => v * s;
    const r = hand(X, b.polys), l = (p, w, f = C.haut.l, o = {}) => T.linie(p, w, f, { ref: r, ...o });
    l([b.an(0.15, q(0.92)), b.an(0.2, q(0.3)), b.an(0.17, q(-0.3))], 4.4);                              // Deltamuskel
    l([b.an(0.24, q(-0.15)), b.an(0.34, q(-0.3)), b.an(0.45, q(-0.12))], 3.6);                          // Bizeps
    l([b.an(0.5, q(-0.92)), b.an(0.52, q(-0.4)), b.an(0.51, q(0.05))], 3.6);                            // Ellenbeuge
    l([b.an(0.6, q(0.45)), b.an(0.73, q(0.3)), b.an(0.88, q(0.35))], 3.2);                              // Unterarm
    l([b.an(0.955, q(-0.7)), b.an(0.965, q(0)), b.an(0.955, q(0.65))], 2.8);                            // Handgelenk
    if (s < 0) l([b.an(0.16, q(0.62)), b.an(0.26, q(0.7)), b.an(0.36, q(0.56))], 9, C.haut.g, { a: 0.2, e: 0.2 });   // Glanz auf der Lichtseite
  }

  // ---------- Kapitänsmantel: Rückseite mit Futter, leere Ärmel, Schulterteile mit Gold ----------
  function mantelHinten() {
    const st = sitzTief(), a = wx(0.5), w = wx(1), y = wy(1), HY = 330 + 1.66 * st, e = -0.22 * st, MY = HY + (1050 - HY) * 0.45;   // (Punkte hängen am Becken, darum + st)                // Saumhöhe: im Sitzen liegt der Mantel auf dem Sitz auf und ist unten schmaler
    const hem = [[470, -22], [330, 6], [180, -18], [30, 8], [-120, -16], [-270, 6], [-420, -20]];
    const r = T.form([kurve(R([[-70, 1968], [0, 1974], [70, 1968], [190, 1942], [330, 1920], [452, 1872], [504, 1790], [532, 1500], [562 + a, 1050], [592 + e * 0.6 + w, MY], [608 + e + w, HY + y, 1],
      ...hem.map(([u, v]) => [u * (1 + e / 608) + w, HY + v + y]), [-608 - e + w, HY + y, 1], [-592 - e * 0.6 + w, MY], [-562 + a, 1050], [-532, 1500], [-504, 1790], [-452, 1872], [-330, 1920], [-190, 1942]]))], C.mantel, { d: 26 });
    const innen = kurve(R([[-280, 1900], [280, 1900], [430, 1760], [462, 1500], [488 + a, 1050], [514 + e * 0.6 + w, MY], [526 + e + w, HY + 58 + y, 1],
      ...hem.map(([u, v]) => [u * 0.9 * (1 + e / 608) + w, HY + v + 56 + y]), [-526 - e + w, HY + 58 + y, 1], [-514 - e * 0.6 + w, MY], [-488 + a, 1050], [-462, 1500], [-430, 1760]]));
    T.clip(r, innen, C.futter.s); T.clip(r, innen.map(([u, v]) => [u - 30, v + 22]), C.futter.h);     // Futter in zwei Tönen
    for (const [u, o, b] of [[-400, 1380, 16], [-268, 1120, 14], [404, 1300, 16], [270, 1040, 14], [-10, 920, 13], [-140, 820, 12], [150, 850, 12]])
      T.linie(R([[u, o], [u * 1.03 + a * 0.5, (o + HY) / 2], [u * (1.07 + e / 700) + w, HY + 76 + y]]), b, C.futter.s, { ref: r, a: 0.1, e: 0.5 });
    for (const u of [-1, 1]) {
      T.linie(R([[u * 462, 1500], [u * 488 + a, 1050], [u * (514 + e * 0.6) + w, MY], [u * (526 + e) + w, HY + 70 + y]]), 3, C.mantel.l, { ref: r, a: 0.8, e: 0.8 });   // Kante Mantel–Futter
      T.falte(r, R([[u * 520, 1380], [u * 548 + a, 1000], [u * (572 + e * 0.6) + w, MY - 30]]), 13, C.mantel);
    }
    T.linie(R([[-560, 1300], [-582 + a, 940], [-600 - e * 0.7 + w, MY - 60 + y]]), 6, C.mantel.g, { ref: r });        // Lichtkante
  }
  function aermel(s) {
    const o = an('brust', [s * 486, 1806]), a = wx(0.6), ln = 600 - 0.45 * sitzTief(), u = [o[0] + s * 44 + a * 0.5, o[1] - ln / 2], e = [o[0] + s * 58 + a, o[1] - ln + wy(0.5)];   // im Sitzen kürzer: liegt auf der Lehne
    const b = rohr([o, u, e], [[0, 66], [0.5, 68], [1, 74]], 18, 0.3), r = T.form(b.polys, C.mantel, { d: 16 });
    for (const [l, w] of [[[b.an(0.2, s * 0.9), b.an(0.26, s * 0.3), b.an(0.3, -s * 0.2)], 11], [[b.an(0.52, -s * 0.9), b.an(0.56, -s * 0.2)], 10], [[b.an(0.74, s * 0.9), b.an(0.8, s * 0.2)], 10]]) T.falte(r, l, w, C.mantel);
    const Q = entlang(u, e, s), m = T.form([kurve([Q(0.74, -84, 1), Q(0.74, 84, 1), Q(1.06, 86, 1), Q(1.06, -86, 1)])], C.mantel, { d: 10, kontur: 5.5, schraff: false });   // Aufschlag
    T.linie([Q(0.8, -78), Q(0.81, 0), Q(0.8, 78)], 2.6, C.mantel.l, { ref: m, a: 0.8, e: 0.8 });
    const op = Q(1.06, 0); T.clip(m, ellipse(op[0], op[1], 58, 15), C.futter.s);                         // dunkle Öffnung
  }
  /** Der Mantel liegt auf der Schulter: weißes Schulterteil mit Kragen, darauf das goldene Schulterstück mit Fransen. */
  function mantelSchulter(s) {
    const a = wx(0.5) * 0.5;
    const r = T.form([kurve(R([[s * 76, 1972, 1], [s * 150, 1960], [s * 250, 1936], [s * 352, 1918], [s * 446, 1880], [s * 492, 1806], [s * 482, 1716, 1], [s * 420, 1764], [s * 330, 1810], [s * 210, 1846], [s * 118, 1880, 1]]))], C.mantel, { d: 15, kontur: 6.5 });
    T.linie(R([[s * 96, 1958], [s * 200, 1936], [s * 330, 1908], [s * 430, 1870]]), 5, C.mantel.g, { ref: r, a: 0.3, e: 0.2 });
    T.falte(r, R([[s * 300, 1900], [s * 284, 1856], [s * 250, 1838]]), 11, C.mantel); T.falte(r, R([[s * 470, 1800], [s * 450, 1770]]), 9, C.mantel);
    T.linie(R([[s * 120, 1890], [s * 212, 1856], [s * 330, 1820], [s * 420, 1776]]), 2.6, C.mantel.l, { ref: r, a: 0.8, e: 0.8 });
    const ep = R([[s * 398, 1880]])[0], rot = -s * 0.24, ab = (u, v) => { const q = dreh([u, v], rot); return [ep[0] + q[0], ep[1] + q[1]]; };
    const fr = []; for (let i = 0; i <= 12; i++) fr.push(ab(-96 + i * 16, i % 2 ? -78 : -64));
    const f = T.form([[ab(-98, -4), ab(98, -4), ...fr.reverse()]], C.gold, { d: 8, kontur: 5, schraff: false });       // Fransen
    for (let i = -5; i <= 5; i++) T.linie([ab(i * 16, -10), ab(i * 16 + a * 0.3, -66)], 2.6, C.gold.l, { ref: f, a: 0.9, e: 0.6 });
    const e = T.form([ellipse(ep[0], ep[1], 104, 36, rot)], C.gold, { d: 9, kontur: 5.5, schraff: false });            // Schulterstück
    T.linie([ab(-72, 10), ab(0, 18), ab(72, 10)], 5, C.gold.g, { ref: e });
    T.linie([ab(-84, -8), ab(0, -17), ab(84, -8)], 2.8, C.gold.l, { ref: e, a: 0.8, e: 0.8 });
  }

  // ---------- Rumpf: Hals, Brust, Bauch (eine Hautform), Hose, Schärpe ----------
  function koerper() {
    const h = [[66, KY + 60], [72, 1950], [128, 1914], [226, 1882], [330, 1864], [398, 1790], [388, 1660], [356, 1500], [304, 1350], [258, 1225], [262, 1140], [270, 1100]];
    const r = T.form([kurve(R([...h, [0, 1080], ...sp(h, -1).reverse()]))], C.haut, { d: 30 }), k = W.kopf;
    const ks = kurve([[-116, 84], [-98, 12], [-58, -34], [0, -54], [58, -42], [106, 4], [126, 84]]).map(([u, v]) => { const q = dreh([u * KG, v * KG], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 3, v + d]);                                             // Kinnschatten auf dem Hals
    T.clip(r, ab(0), C.haut.s); T.clip(r, ab(14), 0x3a1a18, { muster: 2 }); T.clip(r, ab(30), C.haut.s);
    const l = (p, w, f = C.haut.l, o = {}) => T.linie(R(p), w, f, { ref: r, ...o });
    const at = Z.atem * 5;
    for (const s of [-1, 1]) {
      T.fleck(r, R(sp([[18, 1604 + at], [104, 1572 + at], [224, 1584 + at], [322, 1644 + at], [296, 1600], [204, 1550], [100, 1542], [26, 1574]], s)), C.haut.s);   // Schatten unter dem Brustmuskel
      l(sp([[26, 1870], [112, 1858], [238, 1874]], s), 5); l(sp([[46, 1976], [36, 1926], [20, 1878]], s), 3.4);     // Schlüsselbein, Halsmuskel
      l(sp([[14, 1612 + at], [100, 1578 + at], [222, 1590 + at], [322, 1650 + at], [370, 1742]], s), 6);          // Brustmuskel mit Unterkante
      for (const [v, b] of [[1520, 104], [1432, 96], [1346, 84]]) l(sp([[16, v + 4], [b * 0.55, v - 4], [b, v + 6]], s), 4);   // Bauchmuskeln
      l(sp([[152, 1556], [168, 1440], [150, 1310]], s), 3.4);                                         // Rand der Bauchmuskeln
      l(sp([[336, 1560], [304, 1530]], s), 3.4); l(sp([[320, 1486], [290, 1460]], s), 3.4);           // Rippen
      l(sp([[64, 1296], [150, 1284], [224, 1300]], s), 3.2, C.haut.l, { a: 0.3, e: 0.3 });            // weiche Bauchfalte (Alter)
    }
    l([[0, 1852], [2, 1740], [0, 1624]], 4.5); l([[0, 1590], [1, 1430], [0, 1290]], 4.5);              // Mittellinie
    l([[-7, 1282], [0, 1273], [7, 1282]], 3.4);                                                       // Nabel
    l([[-268, 1836], [-216, 1848], [-160, 1846]], 9, C.haut.g, { a: 0.2, e: 0.2 });                    // Glanz
    // Narben: eine lange schräge über die Brust, drei kurze daneben, mit Querstichen
    const narbe = (p, n) => {
      l(p, 5.5, F.narbe, { a: 0.5, e: 0.4 });
      const A = p[0], E = p[p.length - 1], d = Math.hypot(E[0] - A[0], E[1] - A[1]), nx = -(E[1] - A[1]) / d, ny = (E[0] - A[0]) / d;
      for (let i = 1; i <= n; i++) { const t = i / (n + 1), c = [A[0] + (E[0] - A[0]) * t, A[1] + (E[1] - A[1]) * t]; l([[c[0] - nx * 13, c[1] - ny * 13], [c[0] + nx * 13, c[1] + ny * 13]], 3, F.narbe, { a: 0.7, e: 0.7 }); }
    };
    narbe([[-266, 1800], [-110, 1718], [44, 1636], [204, 1548]], 9);
    narbe([[236, 1722], [300, 1668]], 2); narbe([[-316, 1566], [-256, 1506]], 2); narbe([[108, 1426], [178, 1388]], 2);
  }
  const BUND = [[-258, 1218, 1], [0, 1206], [258, 1218, 1], [270, 1140], [276, 1064], [214, 1000], [70, 946], [0, 936], [-70, 946], [-214, 1000], [-276, 1064], [-270, 1140]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: C.hose.h });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: C.hose.h, kontur: 0 });
    const l = (q, w, f = C.hose.l, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    T.clip(r, kurve(R([[150, 1218, 1], [276, 1218, 1], [282, 1060], [222, 1000], [190, 1050], [196, 1130]])), C.hose.s);     // Schattenseite
    l([[2, 1140], [5, 1040], [1, 944]], 4.4, TINTE); l([[22, 1100], [24, 1040], [8, 992]], 2.6);
    for (const s of [-1, 1]) { l(sp([[120, 1110], [150, 1060], [226, 1040]], s), 3.6); l(sp([[30, 990], [84, 1004], [130, 1036]], s), 3.2); }
  }
  function schaerpe() {
    const w = wx(0.4), a = Z.atem * 3;
    const t = T.form([kurve(R([[158, 1206, 1], [206, 1202, 1], [232 + w, 1050], [240 + w, 912, 1], [186 + w, 930, 1], [168 + w, 1060]])), kurve(R([[196, 1200, 1], [236, 1192, 1], [286 + w, 1070], [306 + w, 962, 1], [258 + w, 948, 1], [226 + w, 1070]]))], C.schaerpe, { d: 12, kontur: 5.5 });
    T.falte(t, R([[186, 1170], [200 + w, 1060], [206 + w, 950]]), 9, C.schaerpe); T.falte(t, R([[230, 1166], [262 + w, 1064], [276 + w, 980]]), 9, C.schaerpe);
    const r = T.form([kurve(R([[-266, 1268 + a, 1], [-120, 1256 + a], [0, 1252 + a], [120, 1256 + a], [266, 1268 + a, 1], [274, 1146, 1], [120, 1132], [0, 1128], [-120, 1132], [-274, 1146, 1]]))], C.schaerpe, { d: 18 });
    const l = (q, b, f = C.schaerpe.l) => T.linie(R(q), b, f, { ref: r, a: 0.6, e: 0.3 });
    l([[-258, 1232], [-90, 1218], [90, 1218], [260, 1234]], 3); l([[-262, 1186], [-140, 1174], [20, 1172]], 3); l([[60, 1176], [160, 1178], [264, 1190]], 2.6);
    T.falte(r, R([[40, 1250], [64, 1196], [52, 1140]]), 10, C.schaerpe); T.falte(r, R([[-150, 1256], [-136, 1200]]), 9, C.schaerpe);
    l([[-236, 1250], [-130, 1238], [-50, 1236]], 6, C.schaerpe.g);
    const k = rumpf([198, 1202]), kr = T.form([ellipse(k[0], k[1], 46, 42)], C.schaerpe, { d: 10, kontur: 5.5 });                         // Knoten
    T.linie([[k[0] - 22, k[1] + 22], [k[0] - 4, k[1]], [k[0] - 14, k[1] - 26]], 3, C.schaerpe.l, { ref: kr }); T.linie([[k[0] + 14, k[1] + 26], [k[0] + 22, k[1] - 4]], 3, C.schaerpe.l, { ref: kr });
  }

  // ---------- Waffe (Bisento), Trinkschale, einfacher Sitz ----------
  function waffeZeichnen() {
    const w = W.hand_R, g = HG * Z.handGr.R, q0 = dreh([0, -34 * g], w.a), A = [w.p[0] + q0[0], w.p[1] + q0[1]], wk = Z.waffeWinkel + 0.2 * Math.min(1, Math.max(0, (w.p[1] - 1500) / 460)), si = Math.sin(wk), co = Math.cos(wk);   // hebt er die Faust, neigt sich der Stab von selbst (weich, ohne Sprung beim Mischen)
    const S = (t, q = 0, e) => [A[0] + si * t + co * q, A[1] + co * t - si * q, e], U = 1290, O = 620, k = -1;        // t entlang (nach oben), q quer; k = Schneide zeigt nach außen
    const sr = T.form([kapsel(S(-U), S(O), 18, 18)], C.schaft, { d: 8, kontur: 6, schraff: false });
    T.linie([S(-U + 30, -7), S(-300, -7), S(O - 40, -7)], 4, C.schaft.g, { ref: sr, a: 0.6, e: 0.6 });
    for (const [a, b] of [[-U - 6, -U + 46], [-640, -610], [300, 330], [O - 60, O - 30]]) { T.clip(sr, [S(a, -26), S(a, 26), S(b, 26), S(b, -26)], C.gold.h); for (const v of [a, b]) T.linie([S(v, -18), S(v, 18)], 2.6, C.gold.l, { ref: sr, a: 1, e: 1 }); }
    const B = (t, q, e) => S(O + t, k * q, e);
    const kr = T.form([kurve([B(0, -22, 1), B(0, 34, 1), B(44, 76), B(140, 132), B(270, 156), B(410, 134), B(528, 74), B(604, 4, 1), B(524, -36), B(388, -54), B(336, -98, 1), B(294, -52), B(150, -38), B(44, -28)])], C.klinge, { d: 16, kontur: 6 });
    T.linie([B(30, 56), B(140, 110), B(270, 134), B(410, 112), B(540, 44)], 9, C.klinge.g, { ref: kr, a: 0.3, e: 0.2 });                 // Schliff
    T.linie([B(20, 20), B(150, 40), B(300, 44), B(450, 30), B(580, 4)], 3, C.klinge.l, { ref: kr, a: 0.6, e: 0.3 });                     // Grat
    T.linie([B(60, -24), B(180, -34), B(290, -46)], 2.6, C.klinge.l, { ref: kr });
    T.form([kurve([S(O - 34, -34, 1), S(O - 34, 34, 1), S(O + 10, 46, 1), S(O + 10, -46, 1)])], C.gold, { d: 6, kontur: 5.5, schraff: false });   // Zwinge
  }
  function schaleZeichnen() {
    const w = W.hand_R, q = dreh([-12 * HG, -80 * HG], w.a), p = [w.p[0] + q[0], w.p[1] + q[1]];                     // Schale liegt in den Fingern
    schaleForm(T, p, 112, 0.7, -0.22);
  }
  function thron() {                                                                                    // fester Platz (folgt dem Becken nicht): Sitzfläche 560, Armlehnen 1010
    const r = T.form([kurve([[-470, 520, 1], [470, 520, 1], [478, 1560], [410, 1700], [0, 1750], [-410, 1700], [-478, 1560]])], C.holz, { d: 26 });
    for (const u of [-300, -100, 100, 300]) T.linie([[u, 560], [u * 1.01, 1100], [u * 0.99, 1700]], 3, C.holz.l, { ref: r, a: 0.8, e: 0.6 });
    T.linie([[-430, 1600], [0, 1660], [430, 1600]], 8, C.gold.r, { ref: r, a: 0.6, e: 0.6 });
    const s0 = T.form([kurve([[-470, 0, 1], [470, 0, 1], [470, 560, 1], [-470, 560, 1]])], C.holz, { d: 22 });                           // Vorderseite des Sitzes
    T.clip(s0, [[-480, 500], [480, 500], [480, 570], [-480, 570]], C.holz.g); T.linie([[-470, 500], [0, 496], [470, 500]], 3, C.holz.l, { ref: s0, a: 1, e: 1 });
    for (const u of [-236, 0, 236]) T.linie([[u, 10], [u, 490]], 3, C.holz.l, { ref: s0, a: 0.9, e: 0.9 });
    for (const s of [-1, 1]) {
      const a = T.form([kurve([[s * 398, 0, 1], [s * 730, 0, 1], [s * 730, 1010, 1], [s * 398, 1010, 1]])], C.holz, { d: 22 });         // Armlehne
      T.clip(a, [[s * 380, 950], [s * 750, 950], [s * 750, 1020], [s * 380, 1020]], C.holz.g); T.linie([[s * 398, 950], [s * 730, 950]], 3, C.holz.l, { ref: a, a: 1, e: 1 });
      T.linie([[s * 564, 20], [s * 566, 930]], 3, C.holz.l, { ref: a, a: 0.9, e: 0.9 });
    }
  }

  // ---------- Kopf ----------
  let P, G, H, si, NK;                                                                                 // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Tuch
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh); NK = Z.nick * 15;
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 142) ** 2)) * 112 + vor) * si * 0.9, v + NK, e]);
    H = ([u, v, e]) => P([u + si * 18, v, e]);
  }
  function kopfHinten() {                                                                              // Knoten des Kopftuchs und zwei Zipfel (Bild rechts, hinter dem Ohr)
    const h = ([u, v]) => P([u - si * 34, v]), a = Z.wind * 26, b = Z.windY * 18;
    const r = T.form([ellipse(134, 178, 32, 28).map(h), locke([140, 176], [218 + a, 76 + b], 46, 0.16).map(h), locke([132, 164], [182 + a * 0.8, 34 + b], 42, -0.1).map(h)], C.tuch, { kontur: 6, d: 8, schraff: false });
    T.linie([[152, 160], [180 + a * 0.5, 120 + b * 0.5], [204 + a, 92 + b]].map(h), 3, C.tuch.l, { ref: r });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {                                                                         // Ohren
      const o = (q) => q.map(([u, v]) => P([s * u - si * 30, v]));
      const r = T.form([kurve(o([[110, 176], [130, 190], [145, 176], [142, 142], [127, 116], [112, 122]]))], C.haut, { d: 8, schraff: false, kontur: 6 });
      T.linie(o([[120, 174], [134, 172], [132, 146], [121, 134]]), 3.2, C.haut.l, { ref: r });
    }
    const kf = Z.mundAuf * 16 + (MUND[Z.mund]?.kiefer ?? 0);
    // eigene Kopfform: breit und kantig, schwerer Kiefer, läuft V-förmig zum kräftigen Kinn
    const um = [[0, -8 - kf], [34, -6 - kf * 0.95], [72, 8 - kf * 0.7], [102, 40 - kf * 0.3], [116, 88], [121, 142], [122, 198], [113, 248], [84, 288], [42, 303], [0, 306]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 90 ? 26 : 10), v])))], C.haut, { d: 20 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-140, 186, 1], [-84, 204], [0, 211], [84, 204], [140, 186, 1], [140, 330, 1], [-140, 330, 1]].map(H)), C.haut.s);   // Schatten unter dem Tuch
    l([[-106, 130], [-98, 86], [-80, 52]], 7, C.haut.s, { a: 0.2, e: 0.2 });                            // Wangenknochen-Schatten
    const ft = Z.falten ? 1 : 0;                                                                       // Stirnfalten (bei Sorge tiefer)
    l([[-56, 197], [0, 201], [56, 197]], 3 + ft * 1.6, C.haut.l); l([[-42, 187 - ft], [0, 190 - ft], [42, 187 - ft]], 2.6 + ft * 1.4, C.haut.l);
    if (ft) for (const s of [-1, 1]) l([[s * 8, 180], [s * 12, 166]], 3, C.haut.l);
    for (const s of [-1, 1]) auge(s, l);
    T.fleck(r, [[2, 150], [16, 122], [26, 100], [12, 92], [2, 110]].map((p) => G(p, 10)), C.haut.s);   // Nasenschatten
    T.linie([[-4, 158], [-12, 126], [-17, 104], [-6, 92], [13, 95]].map((p) => G(p, 10)), 5.2, TINTE, { ref: r, a: 0.1, e: 0.3 });   // große gerade Nase
    T.linie([[19, 97], [26, 105], [23, 113]].map((p) => G(p, 10)), 3.4, C.haut.l, { ref: r });
    for (const s of [-1, 1]) l([[s * 62, 64], [s * 73, 50], [s * 71, 30 - kf * 0.4]], 3.6, C.haut.l);   // Falten neben den Mundwinkeln
    l([[-26, 12 - kf], [0, 6 - kf], [26, 12 - kf]], 3, C.haut.l);                                       // Kinn
    mundZeichnen(l);
    bart();
    tuch();
  }
  function auge(s, l) {
    const cx = s * 50, cy = 152, ek = 1.12, { hoch, zorn } = Z.braue, by = cy + 27 + hoch * 8, zn = zorn * 13, g = (q) => q.map((p) => G(p));
    l([[cx - s * 34, by - 12 - zn * 0.8], [cx - s * 4, by - 7 - zn * 0.2], [cx + s * 38, by - 13 + zn * 0.4]], 10, C.haut.s, { a: 0.4, e: 0.3 });   // Schatten unter dem Brauenwulst
    const br = [[cx - s * 30, by - zn - 2], [cx - s * 4, by + 5 - zn * 0.3], [cx + s * 36, by - 3 + zn * 0.5]];
    T.linie(g(br), 12.5, C.haut.l, { a: 0.75, e: 0.25 }); T.linie(g(br), 7.5, F.braue, { a: 0.75, e: 0.25 });                                // Braue: hell und dünn, dunkel unterlegt
    l([[cx + s * 37, cy + 9], [cx + s * 51, cy + 15]], 2.6, C.haut.l); l([[cx + s * 38, cy - 1], [cx + s * 53, cy - 4]], 2.6, C.haut.l);   // Krähenfüße
    l([[cx - s * 20, cy - 21], [cx + s * 4, cy - 26], [cx + s * 24, cy - 20]], 2.6, C.haut.l);                                       // Tränensack
    if (Z.auge === 'bogen') { T.linie(g([[cx - 26, cy - 6], [cx - 14, cy + 7], [cx, cy + 11], [cx + 14, cy + 7], [cx + 26, cy - 6]]), 7, TINTE, { a: 0.35, e: 0.35 }); return; }   // lachend zu
    if (Z.auge === 'zu') { T.linie(g([[cx - 26, cy + 5], [cx - 13, cy - 4], [cx, cy - 7], [cx + 13, cy - 4], [cx + 26, cy + 5]]), 6.5, TINTE, { a: 0.35, e: 0.35 }); return; }     // schlafend zu
    // Auge ohne langen Wimpernstrich (alter Mann): der äußere Zipfel wird eingezogen
    if (zorn > 0.5) l([[s * 9, by + 6], [s * 13, by - 9 - zn * 0.4]], 3.4, C.haut.l);                                               // Zornfalte zwischen den Brauen
    T.auge(([u, v]) => G([cx + s * (u > 30 ? 30 + (u - 30) * 0.3 : u) * ek, cy + (u > 30 ? Math.min(v, 5) : v) * ek * 0.85]), { offen: Z.lid * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: F.iris, haut: C.haut, gr: ek });
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.standard; const m = Z.mundAuf, strich = !!M.linie;
    if (M.falten) for (const s of [-1, 1]) l([[s * 60, 58], [s * 67, 49], [s * 65, 40]], 4);              // Lachfalten
    l([[-12, 16 - m * 18], [1, 13 - m * 18], [13, 17 - m * 18]], 3, C.haut.l);                           // Schatten unter der Lippe
    if (strich) { if (m < 0.06) { l(M.linie, 5.4); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 24, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.6 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.8, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.8]) T.linie([G([t * b, oy + 18]), G([t * b * 0.94, uy - 6])], 2.2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-30, uy - 16], [0, uy + 15 + m * 7], [30, uy - 16], [0, uy - 32]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 16]), [b, o[0][1] - 10], [b * 0.55, oy - 13], [0, oy - 16], [-b * 0.55, oy - 13], [-b, o[0][1] - 10]], F.zahn);
    }
  }
  /** Der Halbmond-Schnurrbart: eine Form, Mitte unter der Nase, Spitzen schwingen nach oben und stehen breiter als der Kopf heraus. */
  function bart() {
    const n = 16, wipp = Z.bart * 14 + Z.atem * 3, B = ([u, v]) => P([u + si * 46, v + NK]);
    const mitte = (s, t) => [s * (250 * t + Z.wind * s * 16 * t * t), 77 + 92 * Math.pow(t, 1.9) + (wipp + Z.windY * 10) * t * t];
    const halb = (t) => (15 + 28 * t) * Math.pow(Math.max(0, 1 - t), 0.7) + 1.5;
    const rand = (s, t, d) => {                                                                        // Punkt neben der Mittellinie (d = +1 oben, −1 unten)
      const a = mitte(s, Math.max(0, t - 0.02)), b = mitte(s, Math.min(1, t + 0.02)), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, c = mitte(s, t), nx = -(b[1] - a[1]) / L * s, ny = (b[0] - a[0]) / L * s;
      return [c[0] + nx * halb(t) * d, c[1] + ny * halb(t) * d];
    };
    const oben = [], unten = [];
    for (let i = n; i >= 1; i--) oben.push(rand(-1, i / n, 1));
    oben.push([0, 77 + 12]);
    for (let i = 1; i <= n; i++) oben.push(rand(1, i / n, 1));
    for (let i = n - 1; i >= 1; i--) unten.push(rand(1, i / n, -1));
    unten.push([0, 77 - 13]);
    for (let i = 1; i <= n - 1; i++) unten.push(rand(-1, i / n, -1));
    const r = T.form([[...oben, ...unten].map(B)], C.bart, { kontur: 6, d: 9, schraff: false });
    for (const s of [-1, 1]) {
      for (const [d, t0, t1, w] of [[0.3, 0.1, 0.72, 3.2], [-0.35, 0.16, 0.6, 2.8], [0, 0.4, 0.9, 2.6]]) {                              // Strähnenlinien
        const pl = []; for (let i = 0; i <= 5; i++) { const t = t0 + (t1 - t0) * i / 5, c = rand(s, t, d); pl.push(c); }
        T.linie(pl.map(B), w, C.bart.l, { ref: r });
      }
    }
    T.linie([[0, 77 + 10], [0, 77 - 10]].map(B), 2.6, C.bart.l, { ref: r });                             // Scheitel in der Mitte
  }
  function tuch() {
    const r = T.form([kurve([[-129, 194, 1], [-84, 212], [0, 220], [84, 212], [129, 194, 1], [133, 246], [111, 292], [56, 317], [0, 322], [-56, 317], [-111, 292], [-133, 246]].map(H))], C.tuch, { d: 16 });
    const l = (q, b, f) => T.linie(q.map(H), b, f, { ref: r });
    l([[-122, 208], [-82, 224], [0, 232], [82, 224], [122, 208]], 3, C.tuch.l);                          // Saum
    l([[-108, 256], [-86, 290], [-46, 308]], 9, C.tuch.g); l([[-116, 232], [-112, 244]], 6, C.tuch.g);  // Glanz
    l([[70, 226], [104, 246], [126, 226]], 3, C.tuch.l); l([[52, 300], [92, 268], [124, 226]], 2.6, C.tuch.l);   // Falten zum Knoten hin
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = nw(K[n].rotation.z); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function armMit(X) { if (X === 'R' && Z.waffe > 0.5) waffeZeichnen(); arm(X); if (X === 'R' && Z.schale > 0.5) schaleZeichnen(); }   // Stab hinter der Faust, Schale vor den Fingern
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o), mt = Z.mantel > 0.5;
    if (Z.thron > 0.5) thron();
    if (mt) { mantelHinten(); for (const s of [-1, 1]) aermel(s); }
    for (const X of lage('ganz_hinten')) armMit(X);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { stiefel(s); hosenbein(s); }             // größere Zahl = weiter vorn
    koerper(); hosenVorn(); schaerpe();
    for (const X of lage('hinter')) armMit(X);
    if (mt) for (const s of [-1, 1]) mantelSchulter(s);
    kopfVorn();
    for (const X of lage('vor')) { armMit(X); if (mt) mantelSchulter(X === 'L' ? 1 : -1); }
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'whitebeard_plus', gesichter: Object.keys(GES), farben: C, zeichner: T, masse: MASSE, skala: SK, grenzen: GRENZEN,
    kopfMass: { h: kopfGr, b: 300 * KG },
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.standard; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn }, bart: g.bart ?? 0, falten: g.falten ?? 0 }); return fig; },
    /** Hand X zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const a = W['oberarm_' + X].p, [t1, t2] = ik(a, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = nw(t1 - W.brust.a); K['unterarm_' + X].rotation.z = nw(t2 - t1); K['hand_' + X].rotation.z = handWinkel === null ? 0 : nw(handWinkel - t2); return fig;
    },
    /** Arm X über zwei Punkte: Ellbogen und Handgelenk (Figur-Koordinaten). Die Gliedlängen folgen den Punkten (Verkürzung: Arm zeigt zur Kamera), höchstens die echte Länge. */
    armPunkte(X, ell, hnd, handWinkel = null) {
      fk(); const a = W['oberarm_' + X].p;
      K['unterarm_' + X].position.y = -Math.min(MASSE.oberarm, Math.max(40, Math.hypot(ell[0] - a[0], ell[1] - a[1])));
      K['hand_' + X].position.y = -Math.min(MASSE.unterarm, Math.max(40, Math.hypot(hnd[0] - ell[0], hnd[1] - ell[1])));
      const t1 = Math.atan2(ell[0] - a[0], -(ell[1] - a[1])), t2 = Math.atan2(hnd[0] - ell[0], -(hnd[1] - ell[1]));
      K['oberarm_' + X].rotation.z = nw(t1 - W.brust.a); K['unterarm_' + X].rotation.z = nw(t2 - t1); K['hand_' + X].rotation.z = handWinkel === null ? 0 : nw(handWinkel - t2); return fig;
    },
    /** Fuß X (Knöchel) zum Punkt. */
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, MASSE.oberschenkel, MASSE.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); (POSEN[n] ?? POSEN.stehen)(fig, Z, K); return fig; },
  };
  return fig;
}

function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 1080, 0);
  for (const X of ['L', 'R']) { K['unterarm_' + X].position.y = -MASSE.oberarm; K['hand_' + X].position.y = -MASSE.unterarm; K['unterschenkel_' + X].position.y = -MASSE.oberschenkel; K['fuss_' + X].position.y = -MASSE.unterschenkel; }
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 },
    handBiegung: { L: 0, R: 0 }, schale: 0, nick: 0, waffeWinkel: 0 });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = nw(b.rotation.z); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
const B = 100;                                                            // Knöchelhöhe über dem Boden
/** Sitzen: Becken tief, Oberschenkel verkürzt (zeigen zur Kamera), Knie auseinander, Unterschenkel hängen vor der Sitzkante, Füße am Boden. */
function sitz(fig, Z, K, becken = 724) {
  K.becken.position.set(0, becken, 0);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', h = fig.punkte()['oberschenkel_' + X].p, k = [s * (250 + (s > 0 ? 14 : 0)), 568], f = [s * (292 + (s > 0 ? 18 : 0)), B];
    K['unterschenkel_' + X].position.y = -Math.hypot(k[0] - h[0], k[1] - h[1]); K['fuss_' + X].position.y = -Math.hypot(f[0] - k[0], f[1] - k[1]);
    const t1 = Math.atan2(k[0] - h[0], -(k[1] - h[1])), t2 = Math.atan2(f[0] - k[0], -(f[1] - k[1]));
    K['oberschenkel_' + X].rotation.z = t1; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = -t2;
  }
  Z.bein = { L: 1, R: 1 };
}
/** Arme auf den Lehnen: links (Bild rechts) liegt der Unterarm auf, die Hand fasst das Ende der Lehne. Rechts (Bild links) liegt die Faust auf der Lehne. */
function lehnen(fig, Z, K, seiten = 'LR') {
  if (seiten.includes('L')) { fig.armPunkte('L', [474, 1100], [506, 1016], 0.1); Z.hand.L = 'locker'; Z.arm.L = 'vor'; }
  if (seiten.includes('R')) { fig.armPunkte('R', [-462, 1090], [-552, 1034], -0.5); Z.hand.R = 'faust'; Z.arm.R = 'vor'; }
}
/** Pose spiegeln: aus einer Pose für den rechten Arm wird eine für den linken. */
const spiegel = (pose) => (fig, Z, K) => {
  pose(fig, Z, K);
  K.becken.position.x *= -1;
  for (const n of ['becken', 'bauch', 'brust', 'hals', 'kopf']) K[n].rotation.z *= -1;
  for (const n of ['oberarm', 'unterarm', 'hand', 'oberschenkel', 'unterschenkel', 'fuss']) {
    const l = K[n + '_L'], r = K[n + '_R'], a = l.rotation.z, py = l.position.y; l.rotation.z = -r.rotation.z; r.rotation.z = -a; l.position.y = r.position.y; r.position.y = py;
  }
  for (const n of ['hand', 'arm', 'handGr', 'dehn', 'daumen', 'bein', 'fuss', 'handBiegung']) { const o = Z[n]; Z[n] = { L: o.R, R: o.L }; }
};
export const POSEN = {
  stehen(fig, Z, K) {                                                     // breitbeinig, Arme leicht angewinkelt neben dem Körper, nicht spiegelgleich
    K.becken.position.set(0, 1070, 0); K.kopf.rotation.z = 0.02; fig.stelle('L', [196, B]).stelle('R', [-190, B]).greife('L', [476, 1090], 0.08);
    if (Z.waffe > 0.5) { fig.greife('R', [-650, 1300], null, { knick: 1 }); Z.hand.R = 'faust'; } else fig.greife('R', [-462, 1072], -0.05);
  },
  waffe_hoch(fig, Z, K) {                                                 // die rechte Faust hebt den Stab vom Boden, die Klinge steht hoch über dem Kopf
    K.becken.position.set(6, 1074, 0); K.brust.rotation.z = -0.04; K.kopf.rotation.z = 0.03;
    fig.stelle('L', [206, B]).stelle('R', [-196, B]).greife('L', [486, 1096], 0.1);
    fig.greife('R', [-650, 1960], null, { knick: 1 }); Z.hand.R = 'faust';
  },
  ausholen(fig, Z, K) {                                                   // der rechte Arm holt auf seiner Seite kurz aus (Ellbogen unten, Hand offen neben der Brust)
    K.becken.position.set(10, 1076, 0); K.brust.rotation.z = -0.05; K.kopf.rotation.z = 0.04;
    fig.stelle('L', [200, B]).stelle('R', [-190, B]).greife('L', [480, 1092], 0.08);
    fig.greife('R', [-640, 1480], null, { knick: 1 }); Z.hand.R = 'offen';
  },
  schlag(fig, Z, K) {                                                     // der rechte Arm stößt mit offener Hand nach außen unten, der Rumpf geht mit
    K.becken.position.set(-22, 1070, 0); K.bauch.rotation.z = 0.03; K.brust.rotation.z = 0.07; K.hals.rotation.z = -0.02; K.kopf.rotation.z = 0.04;
    fig.stelle('L', [206, B]).stelle('R', [-210, B]).greife('L', [470, 1100], 0.1);
    fig.greife('R', [-860, 1450], null, { knick: 1 }); Z.hand.R = 'offen';
  },
  hand_reichen(fig, Z, K) {                                               // die rechte Hand geht offen nach außen unten, die linke liegt locker an der Hüfte
    K.becken.position.set(-10, 1074, 0); K.bauch.rotation.z = 0.03; K.brust.rotation.z = 0.05; K.kopf.rotation.z = 0.07;
    fig.stelle('L', [200, B]).stelle('R', [-196, B]);
    fig.greife('R', [-660, 1160], -1.2, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen';
    fig.greife('L', [356, 1150], -0.3); sanft(K, 'L');
  },
  hand_schulter(fig, Z, K) {                                              // leicht vorgebeugt, die rechte Hand liegt offen auf einer Schulter neben ihm
    K.becken.position.set(-14, 1072, 0); K.bauch.rotation.z = 0.04; K.brust.rotation.z = 0.07; K.hals.rotation.z = 0.03; K.kopf.rotation.z = 0.08;
    fig.stelle('L', [200, B]).stelle('R', [-196, B]).greife('L', [478, 1094], 0.08);
    fig.greife('R', [-640, 1290], -0.55, { knick: 1 }); sanft(K, 'R'); Z.hand.R = 'offen';
  },
  lachen_stehen(fig, Z, K) {                                              // Brust hoch, Kopf im Nacken, Arme ruhig
    K.becken.position.set(0, 1072, 0); K.brust.rotation.z = -0.03; K.hals.rotation.z = -0.03; K.kopf.rotation.z = -0.05; Z.nick = 1;
    fig.stelle('L', [196, B]).stelle('R', [-190, B]).greife('L', [492, 1100], 0.12).greife('R', [-476, 1086], -0.08);
  },
  thronen(fig, Z, K) {                                                    // sitzt breit im Sitz, Rücken angelehnt
    sitz(fig, Z, K); K.brust.rotation.z = -0.02; K.kopf.rotation.z = 0.03; lehnen(fig, Z, K);
  },
  trinken(fig, Z, K) {                                                    // wie thronen, die rechte Hand hebt die Schale zum Mund (mit Absicht vor dem Gesicht)
    sitz(fig, Z, K); K.brust.rotation.z = -0.02; K.kopf.rotation.z = -0.03; Z.nick = 0.5; lehnen(fig, Z, K, 'L');
    fig.armPunkte('R', [-372, 1180], [-112, 1436], 2.86); Z.hand.R = 'locker'; Z.arm.R = 'vor'; Z.schale = 1;        // Ellbogen unten, der Unterarm steigt vor der rechten Brust zum Kinn
  },
  schlafen(fig, Z, K) {                                                   // wie thronen, der Kopf ist auf die Brust gesunken (dazu gesicht('schlaf')); im Film atmet er über Z.atem
    sitz(fig, Z, K, 716); K.brust.rotation.z = 0.03; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.1; Z.nick = -1.4; lehnen(fig, Z, K);
  },
  trinken_abwehr(fig, Z, K) {                                             // trinkt weiter, der linke Arm (Bild rechts) hält nebenbei jemanden auf Abstand
    POSEN.trinken(fig, Z, K); fig.armPunkte('L', [600, 1310], [860, 1440]); Z.hand.L = 'offen'; Z.arm.L = 'vor';
  },
  halten_kopf(fig, Z, K) {                                                // sitzend: der rechte Arm ist nach außen gestreckt, die flache Hand liegt oben auf einem Kopf neben ihm
    sitz(fig, Z, K); K.brust.rotation.z = 0.03; K.kopf.rotation.z = 0.05; lehnen(fig, Z, K, 'L');
    fig.armPunkte('R', [-610, 1420], [-900, 1560], -1.25); Z.hand.R = 'offen'; Z.arm.R = 'vor';
  },
  abwehr(fig, Z, K) {                                                     // sitzend: der rechte Unterarm wischt auf seiner Seite nach außen
    sitz(fig, Z, K); K.brust.rotation.z = 0.04; K.kopf.rotation.z = 0.05; lehnen(fig, Z, K, 'L');
    fig.armPunkte('R', [-600, 1310], [-900, 1480]); Z.hand.R = 'offen'; Z.arm.R = 'vor';
  },
  lachen(fig, Z, K) {                                                     // sitzend: Brust hoch, Kopf im Nacken, die rechte Hand liegt flach auf dem Knie
    sitz(fig, Z, K, 736); K.brust.rotation.z = -0.03; K.hals.rotation.z = -0.03; K.kopf.rotation.z = -0.06; Z.nick = 1; lehnen(fig, Z, K, 'L');
    fig.greife('R', [-300, 740], 0.25); sanft(K, 'R'); Z.hand.R = 'offen'; Z.arm.R = 'vor';
  },
};
for (const n of ['ausholen', 'schlag', 'hand_reichen', 'hand_schulter', 'abwehr', 'halten_kopf', 'trinken_abwehr']) POSEN[n + '_L'] = spiegel(POSEN[n]);
/** Posen, in denen Glieder mit Absicht verkürzt sind (für die Skelett-Prüfung). */
export const SITZ_POSEN = ['thronen', 'trinken', 'abwehr', 'abwehr_L', 'lachen', 'schlafen', 'trinken_abwehr', 'halten_kopf', 'halten_kopf_L'];
