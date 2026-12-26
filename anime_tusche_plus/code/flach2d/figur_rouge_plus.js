// figur_rouge_plus.js – Portgas D. Rouge, Aces Mutter (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (25.12.2026). Für den Film „Aces Leben der Reihe nach“.
// Gebaut nach figur_nami_plus.js (gleicher Zeichner, gleiches Skelett, gleiche Bedienung). Größe angenommen: 1,65 m = 1403 px (Nami-Maße × SK 0,971).
// Bei Maßstab 1: Scheitel 1409 px, mit Haar 1435 px über dem Standort. Standort (x, y) = Fußsohlen. Im Ort N2 gilt der Maßstab 0,45 (wie Ace dort).
// MERKMALE (aus dem Gedächtnis, das Wiki war beim Bau nicht erreichbar → alles „angenommen“): lange gewellte rotblonde Haare bis unter die
// Schulterblätter, zwei gewellte Strähnen vorn über den Schultern, Mittelscheitel-Vorhang. Große rote Hibiskus-Blüte (fünf Blätter, gelber Stempel)
// im Haar über dem LINKEN Ohr (Bild rechts). Sommersprossen wie Ace. Hellrosa Bluse mit langen Ärmeln und kleinem Kragen, langer dunkler Rock
// bis zu den Knöcheln, flache dunkle Schuhe. Runder Bauch (schwanger) über zustand.bauch.
// ZWEI FARBSÄTZE (Option licht): 'gegen' = Gegenlicht am Fenster (alles dunkel, warmer Rand, nur die Blüte in Farbe; Szene A03),
//                                'weich' = weiches Licht mit Farben (Erinnerungsbild H02, Figurenblatt).
// AUFRUF: erstelleRouge(stil, { x, y, massstab, bauch = 1, gesicht = 0, licht })   licht fehlt → gesicht > 0 ? 'weich' : 'gegen'
// GESICHTER: laecheln (Standard: Augen zu, kleiner Mund), ruhe = neutral (Augen zu, Mund still). KEINE Pflicht-Gesichter (Ausnahme laut Steckbrief:
//   sie spricht nicht, man sieht sie fast nur im Gegenlicht). Das Gesicht ist nur sichtbar, wenn zustand.gesicht > 0 ist.
// POSEN: stehen · fenster (steht am Fenster, eine Hand auf dem Bauch, die andere am Rahmen) · bett (flach liegen, eine Hand auf der Decke)
//        · brust (für das Erinnerungsbild: Kopf leicht geneigt) · wiege (hält ein Tuchbündel im Arm, auch im Sitzen)
// ZUSTAND (stufenlos, je Bild NACH der Grundhaltung setzen; wirkt beim Zeichnen):
//   bauch 0…1 (runder Bauch) · bauchSeite −1…1 (0 = von vorn, + = Bauch zeigt nach Bild rechts; 'fenster' setzt 0,75)
//   gesicht 0…1 (0 = kein Gesicht, 1 = geschlossene Augen, Mund, Sommersprossen)
//   bluete 0…1 (0 = Blüte im Haar, 0…1 = löst sich und fällt, 1 = liegt) · blueteZiel [x, y] Weltpunkt, wo sie landet (sonst blueteFall Pixel nach unten)
//   blueteAus 1 = keine Blüte zeichnen (wenn ein eigenes Ding die Blüte am Boden übernimmt)
//   blickMeer 0…1 (nur Pose fenster: hebt den Kopf und schaut hinaus) · streich −1…1 (nur fenster: die Hand streicht leise über den Bauch)
//   rahmen [x, y] (nur fenster: Weltpunkt am Fensterrahmen, dort liegt die linke Hand; sonst rund 285 px rechts neben der Mitte)
//   handSinkt 0…1 (nur im Bett: 0 = Hand leicht gehoben, 1 = Hand liegt offen auf der Decke) · bettHand [x, y] Weltpunkt der Handfläche (sonst neben der Hüfte)
//   buendel 0/1 (Tuchbündel im Arm, dann ohne Bauch; 'wiege' setzt 1)
//   wind, windY (Haare und Rocksaum wehen), atem, dreh (Kopfdrehung) wie bei den anderen Figuren.
// BETT im Film: ruhe(fig, t, { x, y }) → liegen(fig, 1, { richtung: -1 }) → fig.imBett(handSinkt, handPunkt) → fertig(fig).   (Kopf links, linker Arm oben)
//   Ohne den Motor: fig.pose('bett') und fig.lege(kopfPunkt, fussPunkt) legt die Figur flach zwischen zwei Weltpunkte.
//   fig.vorn ist eine zweite Gruppe für alles, was VOR der Bettdecke liegen muss (Arm auf der Decke, fallende Blüte):
//   in der Szene einmal  b.ebene(rouge.vorn, 74)  – ohne das zeichnet die Figur diese Teile in sich selbst.
// FARBEN: siehe FARBEN (je Material 5 Töne: h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz). Blüte in beiden Fassungen gleich rot.
// Inhalt: Tod ohne Wunde – nur die sinkende Hand und die fallende Blüte. Das Tuchbündel zeigt kein Kind (nur Stoff).
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

const KOERPER = { h: 0x3b2c44, s: 0x241a2e, r: 0xf0a060, l: 0x15101c, g: 0xffd9a0 };          // Gegenlicht: ein Ton für Haut und Kleidung
export const FARBEN = {
  weich: {
    haut: { h: 0xf5d2b2, s: 0xd09770, r: 0xe3b591, l: 0x9a5c40, g: 0xfae2cb }, haar: { h: 0xf0a888, s: 0xcc7a60, r: 0xde9174, l: 0x7c3e30, g: 0xfcd8c8 },
    bluse: { h: 0xf4c6c2, s: 0xce969c, r: 0xe1aeaf, l: 0x865460, g: 0xfde8e6 }, rock: { h: 0x4a3f6a, s: 0x2e2743, r: 0x3d3457, l: 0x1b1728, g: 0xa49fb4 },
    schuh: { h: 0x5a3a44, s: 0x38222b, r: 0x4a2f38, l: 0x1f1217, g: 0xa08890 }, tuch: { h: 0xe9dcc4, s: 0xb3a488, r: 0xd2c4a8, l: 0x7a6a52, g: 0xfbf3e2 },
    nagel: 0xfbdcc4, sprosse: 0xc98a6a, lippe: 0xc8786c,
  },
  gegen: {
    haut: KOERPER, bluse: KOERPER, rock: KOERPER, schuh: KOERPER, tuch: KOERPER, haar: { h: 0x4a2f3c, s: 0x2c1c28, r: 0xf6b070, l: 0x1a1018, g: 0xffe0b0 },
    nagel: KOERPER.h, sprosse: 0x15101c, lippe: 0x15101c,
  },
  bluete: { h: 0xd8262e, s: 0x7d1922, r: 0xb11f26, l: 0x460f16, g: 0xec9296 }, gold: { h: 0xf3c93c, s: 0xa8761c, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 },
  mund: 0x5c1018, zahn: 0xfbfaf5, zunge: 0xd9605e,
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
/** Knochenlängen (Figur-Koordinaten vor SK), auch für pruef_skelett */
export const MASSE = { oberarm: 205, unterarm: 192, oberschenkel: 360, unterschenkel: 350, knoechel: 70, scheitel: 1445 };
export const SK = 0.971;                                              // 1445 × 0,971 = 1403 px = 1,65 m
const KG = 1.09, KOPF0 = 1198;                                        // Kopfgröße, Höhe des Kopfgelenks in Ruhe
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), weich = (v) => { const k = klemme(v); return k * k * (3 - 2 * k); };
const mixHex = (a, b, k) => { const c = (n) => Math.round(((a >> n) & 255) + (((b >> n) & 255) - ((a >> n) & 255)) * k); return (c(16) << 16) | (c(8) << 8) | c(0); };

// Handformen: Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x. f: 4 × [Ansatz, Gelenk 1, Gelenk 2, Spitze], Zeigefinger zuerst
const HAND = {
  locker: { fl: [[-17, -8], [-25, 22], [-26, 50], [-11, 62], [13, 62], [25, 46], [23, 14], [16, -8]],
    f: [[[18, 52], [21, 77], [17, 94], [10, 106]], [[6, 57], [7, 86], [3, 104], [-4, 116]], [[-6, 56], [-7, 82], [-11, 99], [-17, 110]], [[-18, 50], [-21, 70], [-24, 83], [-28, 92]]],
    d: [[18, 14], [35, 37], [35, 63]] },
  offen: { fl: [[-17, -8], [-27, 22], [-28, 50], [-11, 62], [13, 62], [27, 46], [24, 14], [16, -8]],
    f: [[[20, 52], [32, 82], [38, 101], [42, 116]], [[7, 58], [11, 92], [13, 112], [14, 128]], [[-7, 57], [-11, 88], [-14, 107], [-17, 122]], [[-20, 50], [-31, 73], [-37, 88], [-42, 100]]],
    d: [[18, 12], [45, 28], [62, 48]] },
  faust: { fl: [[-18, -8], [-29, 16], [-31, 40], [-24, 56], [0, 61], [23, 57], [30, 40], [27, 14], [17, -8]],
    f: [[[20, 44], [21, 58], [20, 64], [19, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-6, 47], [-7, 61], [-7, 67], [-7, 62]], [[-19, 42], [-21, 54], [-21, 60], [-20, 55]]],
    d: [[24, 12], [35, 30], [28, 50]], krumm: [1, 1, 1, 1] },
};
const FR = [8.1, 8.5, 8, 6.9];
const mixP = (A, B, k) => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * k, p[1] + (B[i][1] - p[1]) * k]);
const mixHand = (A, B, k) => ({ fl: mixP(A.fl, B.fl, k), f: A.f.map((f, i) => mixP(f, B.f[i], k)), d: mixP(A.d, B.d, k) });

// Münder (Kopf-Koordinaten, Kinn = 0)
const MUND = {
  laecheln: { linie: [[-17, 37], [-6, 31], [6, 31], [17, 37]] },
  zu: { linie: [[-14, 33], [0, 31], [14, 33]] },
  klein: { o: [[-13, 37, 1], [0, 38], [13, 37, 1]], u: [[9, 29], [0, 26], [-9, 29]] },
};
const GES = { laecheln: { mund: 'laecheln', auge: 'bogen' }, ruhe: { mund: 'zu', auge: 'zu' }, neutral: { mund: 'zu', auge: 'zu' } };
const AERMEL = [[0, 29], [0.16, 29], [0.36, 26], [0.5, 25], [0.6, 26.5], [0.8, 24], [1, 22]];
const FUSS = [[-15, 8], [15, 8], [21, -14], [40, -30], [64, -40], [77, -48], [79, -58], [68, -63], [17, -61], [-21, -57], [-27, -47], [-22, -20]];
const SCHUH = [[-26, -30], [-30, -48], [-24, -62], [17, -67], [70, -68], [84, -62], [82, -50], [70, -42], [52, -39], [34, -45], [10, -48], [-9, -42], [-17, -30]];   // flacher Schuh, Spann frei
const HB = [[260, 40], [170, 98], [100, 110], [0, 134], [-80, 160], [-200, 168], [-300, 148], [-400, 120]];   // Haarbreite hinten: [Höhe am Kopf, halbe Breite]
const hb = (v) => { let i = 0; while (i < HB.length - 2 && v < HB[i + 1][0]) i++; const a = HB[i], b = HB[i + 1], t = klemme((a[0] - v) / (a[0] - b[0])); return a[1] + (b[1] - a[1]) * t; };
const BLATT = [[0, 0], [-0.26, 0.24], [-0.5, 0.6], [-0.46, 0.9], [-0.22, 1.05], [-0.04, 0.97], [0.14, 1.07], [0.42, 0.94], [0.53, 0.62], [0.3, 0.24]];   // ein Blütenblatt (zeigt nach +y)

/**
 * Rote Hibiskus-Blüte (fünf Blätter, gelber Stempel). T = Zeichner, M = Abbildung [x, y] → Zeichenpunkt, r = Blattlänge.
 * Auch für Orte und Dinge brauchbar: hibiskus(T, ([x, y]) => [mx + x, my + y], 60)
 */
export function hibiskus(T, M, r = 60, C = FARBEN.bluete, G = FARBEN.gold) {
  for (let i = 0; i < 5; i++) {
    const a = -0.35 - i * 1.2566, m = (p) => { const q = dreh([p[0] * r, p[1] * r], a); return M(q); };
    const ref = T.form([kurve(BLATT.map(m))], C, { kontur: 4.4, d: 7, schraff: false });
    T.linie([[0, 0.2], [0.02, 0.55], [-0.02, 0.86]].map(m), 2.6, C.l, { ref, a: 0.9, e: 0.2 });
    T.linie([[-0.06, 0.3], [-0.2, 0.56], [-0.28, 0.78]].map(m), 2, C.l, { ref, a: 0.8, e: 0.2 }); T.linie([[0.06, 0.3], [0.2, 0.56], [0.3, 0.76]].map(m), 2, C.l, { ref, a: 0.8, e: 0.2 });
    T.linie([[-0.34, 0.72], [-0.3, 0.86], [-0.2, 0.95]].map(m), 3.4, C.g, { ref });
  }
  T.flaeche([ellipse(0, 0, 0.2 * r, 0.2 * r, 0, 14).map(M)], { farbe: C.s, kontur: 0 });
  const st = [[0.02, -0.04], [0.2, -0.3], [0.44, -0.5]].map(([x, y]) => M([x * r, y * r]));
  T.linie(st, 0.2 * r, TINTE, { a: 0.6, e: 0.9 }); T.linie(st, 0.2 * r - 5, G.h, { a: 0.6, e: 0.9 });
  for (const [x, y] of [[0.5, -0.4], [0.38, -0.6], [0.56, -0.58], [0.34, -0.44], [0.5, -0.7]]) { const p = M([x * r, y * r]); T.form([ellipse(p[0], p[1], 0.075 * r, 0.075 * r, 0, 12)], G, { kontur: 2.4, d: 2, schraff: false }); }
}

export function erstelleRouge(stil, { x = 540, y = 230, massstab = 1, bauch = 1, gesicht = 0, licht = null } = {}) {
  const GEGEN = (licht ?? (gesicht > 0 ? 'weich' : 'gegen')) === 'gegen', C = { ...(GEGEN ? FARBEN.gegen : FARBEN.weich), bluete: FARBEN.bluete, gold: FARBEN.gold };
  const wurzel = new THREE.Group(); wurzel.name = 'rouge'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK);
  const vorn = new THREE.Group(); vorn.name = 'rouge_vorn';
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  kn('becken', null, [0, 798]); kn('bauch', 'becken', [0, 886]); kn('brust', 'bauch', [0, 1000]); kn('hals', 'brust', [0, 1166]); kn('kopf', 'hals', [0, KOPF0]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 103, 1134]); kn('unterarm_' + X, 'oberarm_' + X, [s * 103, 1134 - MASSE.oberarm]); kn('hand_' + X, 'unterarm_' + X, [s * 103, 1134 - MASSE.oberarm - MASSE.unterarm]);
    kn('oberschenkel_' + X, 'becken', [s * 46, 780]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 46, 420]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 46, 70]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const TH = new Tusche(stil, haut), TV = new Tusche(stil, vorn); TV.mat = TH.mat;
  let T = TH;
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, mundAuf: 0, blick: [0, 0], blickG: [0, 0], dreh: 0, wind: 0, windY: 0, mund: 'laecheln', auge: 'bogen',
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
    bauch, bauchSeite: 0, gesicht, bluete: 0, blueteZiel: null, blueteFall: 640, blueteAus: 0, blickMeer: 0, streich: 0, handSinkt: 0, bettHand: null, rahmen: null, buendel: 0, haltung: 'stehen',
  };
  const plus = { dreh: 0, offen: { L: null, R: null } };              // was die Zusätze beim Zeichnen dazugeben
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
    const t = Math.min(1, Math.max(0, (p[1] - 828) / 186)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  /** Koordinaten an einem Glied: t entlang (0..1), q quer (positiv = Außenseite der Körperhälfte s) */
  const entlang = (p, q, s) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w, p[1] + u[1] * l * t + u[0] * s * w, e];
  };
  const mi = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // ---------- Fuß: Stück Unterschenkel, Spann, flacher Schuh ----------
  function fuss(s) {
    const X = s > 0 ? 'L' : 'R', k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    T.form([kapsel(mi(k, f.p, 0.6), f.p, 23, 17), kurve(FUSS.map(fp))], C.haut, { d: 11 });
    const sc = T.form([kurve(SCHUH.map(fp))], C.schuh, { d: 6, schraff: false, kontur: 5 });
    if (!GEGEN) T.linie([[48, -47], [64, -50], [76, -57]].map(fp), 3, C.schuh.g, { ref: sc });
    T.linie([[-24, -64], [20, -68], [72, -69]].map(fp), 2.4, C.schuh.l, { ref: sc, a: 0.8, e: 0.8 });
  }

  // ---------- Rock: lang bis über die Knöchel, eine ruhige Form. Sie folgt beiden Beinen (auch beim Gehen).
  // Im Sitzen (beide Oberschenkel zeigen zur Kamera) liegt ein SCHOSS als zweite Form davor: von der Hüfte bis über die Knie, mit eigener Kontur.
  // Der Rock fällt dann erst ab den Knien und liegt im Schatten des Schoßes.
  const R0 = 58, RK = 59, RS = 62;                                    // halbe Rockbreite je Bein an Hüfte, Knie, Saum
  function rock() {
    const B = {}, polys = [], wd = Z.wind * 9;
    const kz = (X) => { const h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p; return klemme((0.8 - Math.hypot(k[0] - h[0], k[1] - h[1]) / MASSE.oberschenkel) / 0.4); };
    const sz = weich(Math.min(kz('L'), kz('R'))), RKs = RK + 9 * sz;                                     // sz = 1: sie sitzt
    for (const X of ['R', 'L']) {
      const h = W['oberschenkel_' + X].p, k0 = W['unterschenkel_' + X].p, f = W['fuss_' + X].p;
      const lb = (f[0] - h[0]) ** 2 + (f[1] - h[1]) ** 2 || 1, tp = klemme(((k0[0] - h[0]) * (f[0] - h[0]) + (k0[1] - h[1]) * (f[1] - h[1])) / lb);
      const k = mi(mi(k0, mi(h, f, tp), 0.7), k0, sz);                                                 // im Stand fällt der Stoff ruhig (das Knie drückt ihn nur wenig heraus), im Sitzen liegt er auf dem Knie
      const lu = Math.hypot(f[0] - k[0], f[1] - k[1]) || 1, d = [(f[0] - k[0]) / lu, (f[1] - k[1]) / lu], n = [-d[1], d[0]], sl = Math.max(20, lu - 44);
      const hm = [k[0] + d[0] * sl + wd, k[1] + d[1] * sl], e = [hm[0] - d[0] * Math.min(sl, RS), hm[1] - d[1] * Math.min(sl, RS)];
      polys.push(kapsel(h, k, R0, RK), kapsel(k, e, RK, RS), [[e[0] + n[0] * RS, e[1] + n[1] * RS], [hm[0] + n[0] * (RS + 3), hm[1] + n[1] * (RS + 3)], [hm[0] - n[0] * (RS + 3), hm[1] - n[1] * (RS + 3)], [e[0] - n[0] * RS, e[1] - n[1] * RS]]);
      B[X] = { h, k, e, hm, d, n };
    }
    for (const t of [0, 0.25, 0.5, 0.75, 1]) polys.push(kapsel(mi(B.R.h, B.R.k, t), mi(B.L.h, B.L.k, t), R0 + (RK - R0) * t, R0 + (RK - R0) * t));   // Stoff zwischen den Beinen
    for (const t of [0.25, 0.5, 0.75, 1]) polys.push(kapsel(mi(B.R.k, B.R.e, t), mi(B.L.k, B.L.e, t), RK + (RS - RK) * t, RK + (RS - RK) * t));
    if (Math.hypot(B.L.hm[0] - B.R.hm[0], B.L.hm[1] - B.R.hm[1]) > 6) polys.push([B.R.e, B.L.e, B.L.hm, B.R.hm]);
    const CA = sz > 0.02 ? { ...C.rock, h: mixHex(C.rock.h, C.rock.s, 0.5 * sz) } : C.rock;             // im Sitzen: der hängende Teil ist dunkler
    const r = T.form(polys, CA, { d: 15, schraff: false });
    const ml = (t) => mi(mi(B.R.h, B.R.k, t), mi(B.L.h, B.L.k, t), 0.5), mu = (t) => mi(mi(B.R.k, B.R.hm, t), mi(B.L.k, B.L.hm, t), 0.5);
    T.falte(r, [ml(0.35), ml(0.8), mu(0.3), mu(0.92)], 11, C.rock);                                     // Mittelfalte
    for (const X of ['R', 'L']) {
      const s = X === 'L' ? 1 : -1, b = B[X], q = (p, w) => [p[0] + b.n[0] * w, p[1] + b.n[1] * w];
      T.falte(r, [q(mi(b.h, b.k, 0.55), -s * 30), q(b.k, -s * 32), q(mi(b.k, b.hm, 0.5), -s * 36), q(mi(b.k, b.hm, 0.95), -s * 40)], 9, C.rock);
      T.falte(r, [q(mi(b.k, b.hm, 0.35), -s * 4), q(mi(b.k, b.hm, 0.7), -s * 8), q(mi(b.k, b.hm, 0.98), -s * 6)], 7, C.rock);
    }
    const sa = (b, w) => [b.hm[0] + b.n[0] * w - b.d[0] * 14, b.hm[1] + b.n[1] * w - b.d[1] * 14];
    T.linie([sa(B.R, -RS - 2), sa(B.R, 0), mi(sa(B.R, 0), sa(B.L, 0), 0.5), sa(B.L, 0), sa(B.L, RS + 2)], 2.6, C.rock.l, { ref: r, a: 0.8, e: 0.8 });   // Saumnaht
    if (!GEGEN) { const b = B.R, q = (p, w) => [p[0] + b.n[0] * w, p[1] + b.n[1] * w]; T.linie([q(mi(b.h, b.k, 0.5), -34), q(b.k, -35), q(mi(b.k, b.hm, 0.6), -38)], 5, mixHex(CA.h, C.rock.g, 0.5), { ref: r }); }   // Glanz als Mischton, NIE mit alpha (durchsichtige Striche malt der Zeichner über alles, was davor liegt)
    if (sz <= 0.02) return;
    // ---- Schoß: Oberschenkel auf dem Sitz, runde Knie vorn, der Stoff sackt zwischen den Knien leicht durch
    const pb = [], rm = (t) => (R0 + (RKs - R0) * t) * (1 - 0.3 * sz * klemme((t - 0.5) / 0.5));
    for (const X of ['R', 'L']) pb.push(kapsel(B[X].h, B[X].k, R0, RKs));
    for (const t of [0, 0.25, 0.5, 0.75, 1]) pb.push(kapsel(mi(B.R.h, B.R.k, t), mi(B.L.h, B.L.k, t), rm(t), rm(t)));
    T.wurf(r, pb, C.rock.s, 5 * sz, -20 * sz);                                                         // Schatten des Schoßes auf dem hängenden Rock
    const rb = T.form(pb, C.rock, { d: 13 * sz, kontur: 7 * klemme(sz * 1.6), schraff: false });
    T.falte(rb, [ml(0.15), ml(0.6), [ml(1)[0], ml(1)[1] - RKs * 0.45]], 13 * sz, C.rock);              // Mulde zwischen den Oberschenkeln
    for (const X of ['R', 'L']) {
      const s = X === 'L' ? 1 : -1, b = B[X];
      T.falte(rb, [[b.h[0] + s * 40, b.h[1] - 4], mi([b.h[0] + s * 40, b.h[1]], [b.k[0] + s * 46, b.k[1]], 0.6), [b.k[0] + s * 44, b.k[1] - 30]], 7 * sz, C.rock);   // Falte außen am Oberschenkel
      T.linie([[b.k[0] - 34, b.k[1] - 44], [b.k[0], b.k[1] - 52], [b.k[0] + 34, b.k[1] - 44]], 3, C.rock.l, { ref: rb, a: 0.5, e: 0.5 });                              // Knie rundet sich
      if (!GEGEN) T.linie([[b.k[0] - 30, b.k[1] + 26], [b.k[0] - 8, b.k[1] + 34], [b.k[0] + 16, b.k[1] + 30]], 5, mixHex(C.rock.h, C.rock.g, 0.5), { ref: rb });       // Glanz oben auf dem Knie
    }
  }

  // ---------- Hals, Bluse mit Bauch, Kragen ----------
  function hals() {
    const k = W.kopf, r = T.form([kapsel(an('brust', [0, 1146]), [k.p[0], k.p[1] + 18], 27, 24)], C.haut, { d: 11 });
    const ks = kurve([[-72, 56], [-58, 8], [-34, -24], [0, -37], [36, -28], [68, 2], [80, 56]]).map(([u, v]) => { const q = dreh([u * KG, v * KG], k.a); return [k.p[0] + q[0] + 2, k.p[1] + q[1] + 4]; });
    T.clip(r, ks, C.haut.s);                                                                           // Kinnschatten
  }
  const bauchForm = () => { const b = Z.buendel > 0.5 ? 0 : klemme(Z.bauch), sd = klemme(Z.bauchSeite, -1, 1); return { b, sd, c: rumpf([sd * 54 * b, 916 - 4 * b]), rx: 86 + 36 * b, ry: 90 + 30 * b, a: W.bauch.a }; };
  function bluse() {
    const at = Z.atem * 4, h = [[0, 1128, 1], [30, 1190, 1], [38, 1195], [66, 1184], [100, 1166], [122, 1140], [119, 1104], [104 + at, 1066], [100 + at, 1036], [93, 1000], [85, 950], [86, 900], [97, 846], [104, 812, 1], [0, 806]];
    const B = bauchForm(), polys = [kurve(R([...h, ...sp(h.slice(1, -1), -1).reverse()]))], el = (rx, ry, dx = 0, dy = 0) => ellipse(B.c[0] + dx, B.c[1] + dy, rx, ry, B.a, 44);
    if (B.b > 0.04) polys.push(el(B.rx, B.ry));
    const r = T.form(polys, C.bluse, { d: 17 });
    for (const s of [-1, 1]) {
      T.falte(r, R(sp([[40, 1044 - at], [60, 1038 - at], [82, 1046]], s)), 5, C.bluse);               // unter der Brust
      T.falte(r, R(sp([[110, 1092], [94, 1088], [82, 1092]], s)), 7, C.bluse);
      if (B.b < 0.5) T.falte(r, R(sp([[86, 940], [62, 934], [44, 938]], s)), 7 * (1 - 2 * B.b) + 1, C.bluse);
    }
    for (const yy of [1096, 1058, 1020]) { const p = rumpf([0, yy]); T.form([ellipse(p[0], p[1], 6, 6, 0, 12)], C.bluse, { kontur: 2.6, d: 2, schraff: false }); }   // Knöpfe
    T.linie(R([[0, 1124], [0, 1010]]), 2.2, C.bluse.l, { ref: r, a: 0.8, e: 0.3 });                    // Knopfleiste
    if (B.b > 0.04) {                                                                                  // Bauch: Falte oben, Schatten unten, Glanz
      const p = (w, q = 1) => { const v = dreh([Math.cos(w) * B.rx * q, Math.sin(w) * B.ry * q], B.a); return [B.c[0] + v[0], B.c[1] + v[1]]; };
      T.falte(r, [p(2.5, 0.97), p(1.9, 1.0), p(1.25, 1.0), p(0.65, 0.97)], 4 + 5 * B.b, C.bluse);
      T.linie([p(-2.3, 0.86), p(-1.57, 0.9), p(-0.85, 0.86)], 5 + 6 * B.b, C.bluse.s, { ref: r, a: 0.1, e: 0.1 });
      if (!GEGEN) T.linie([p(2.75, 0.66), p(2.3, 0.7), p(1.85, 0.66)], 7, C.bluse.g, { ref: r });
    }
    T.linie(R([[-100, 822], [0, 815], [100, 822]]), 2.4, C.bluse.l, { ref: r, a: 0.8, e: 0.8 });       // Saumnaht
  }
  function kragen() {
    for (const s of [-1, 1]) {
      const r = T.form([kurve(R(sp([[38, 1197, 1], [54, 1178], [50, 1152], [28, 1134], [3, 1125, 1], [15, 1160], [29, 1190]], s)))], C.bluse, { d: 5, kontur: 4.6, schraff: false });
      T.linie(R(sp([[46, 1176], [42, 1156], [24, 1140]], s)), 2.2, C.bluse.l, { ref: r, a: 0.7, e: 0.7 });
    }
  }
  function buendel() {                                                                                 // Tuchbündel im Arm: nur Stoff, kein Kind zu sehen
    const a = rumpf([-62, 936]), b = rumpf([70, 1022]), c = rumpf([88, 1040]), r = T.form([kapsel(a, b, 52, 58), ellipse(c[0], c[1], 60, 56, 0.6, 30)], C.tuch, { d: 13 });
    T.clip(r, ellipse(c[0] + 6, c[1] + 8, 30, 25, 0.6, 20), C.tuch.s);
    T.falte(r, R([[-34, 1000], [-10, 968], [0, 926]]), 9, C.tuch); T.falte(r, R([[20, 1036], [40, 1004], [46, 966]]), 9, C.tuch); T.falte(r, R([[-86, 974], [-72, 944], [-60, 908]]), 7, C.tuch);
    if (!GEGEN) T.linie(R([[-66, 984], [-14, 1022], [36, 1058]]), 5, C.tuch.g, { ref: r });
  }

  // ---------- Hand ----------
  function hand(X, arm) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = 0.95 * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X], innen = Z.daumen[X] < 0;
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = plus.offen[X] != null ? mixHand(HAND.locker, HAND.offen, plus.offen[X]) : (HAND[Z.hand[X]] ?? HAND.locker), krumm = H.krumm ?? [0, 0, 0, 0], fi = H.f.map((f, i) => f.map(([a, b], j) => [a + (krumm[i] ? 0 : c * j * j * 2.2), b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 11 });
    const teil = (pl) => T.form(pl, C.haut, { kontur: 4.2, d: 4.6, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0], kr = krumm[i];
      const fr = teil([0, 1, 2].slice(0, kr ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (kr) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.4, C.haut.l, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 4.5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 4.5, f[j][1] - 1]].map(P), 2, C.haut.l, { ref: fr });
        if (!innen) T.clip(fr, el([f[3][0], f[3][1] + 1], 4.2, 5.8), C.nagel);
      }
      T.clip(ref, el([bx, by - 4], 9.6, 7.6), C.haut.h);                                               // Fingeransatz in den Handrücken einbinden
      if (!kr) T.linie([[bx - 4.5, by - 2], [bx, by + 1], [bx + 4.5, by - 2]].map(P), 2.2, C.haut.l);
      if (!kr && i && !innen) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 1.8, C.haut.l);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 10.4 * g, 9.2 * g), kapsel(d[1], d[2], 9.2 * g, 7.8 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 11.6), C.haut.h);
    T.linie([[H.d[1][0] - 6, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 6, H.d[1][1] - 2]].map(P), 2, C.haut.l, { ref: dr });
    if (innen) for (const l of [[[-21, 40], [-3, 32], [21, 42]], [[-22, 24], [-3, 18], [14, 27]], [[8, 36], [1, 12], [4, -8]]]) T.linie(l.map(P), 2.4, C.haut.l, { ref });   // Handlinien (Handfläche)
  }

  // ---------- Arm: langer Ärmel mit Manschette ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    hand(X, [kapsel(U(0.72, 0), h, 17, 15)]);
    const r = T.form(rohr([a, e, U(0.9, 0)], AERMEL, 28, 0.3).polys, C.bluse, { d: 12 });
    T._poly(kurve([[75, 1163], [90, 1155], [104, 1150], [113, 1140], [106, 1119], [92, 1110], [79, 1125]].map(([u, v]) => an('brust', [s * u, v]))), C.bluse.h);   // Ärmel geht ohne Strich in die Schulter über
    T.falte(r, [U(0.05, 22), U(0.08, 6), U(0.04, -8)], 7, C.bluse); T.falte(r, [O(0.62, 24), O(0.68, 8), O(0.62, -6)], 6, C.bluse); T.falte(r, [U(0.52, 20), U(0.58, 6), U(0.54, -6)], 6, C.bluse);
    if (!GEGEN) T.linie([O(0.2, -s * 15), O(0.5, -s * 14), O(0.8, -s * 13)], 4.5, C.bluse.g, { ref: r });
    const mr = T.form([kurve([U(0.835, 23, 1), U(0.85, 0), U(0.835, -23, 1), U(0.925, -21, 1), U(0.94, 0), U(0.925, 21, 1)])], C.bluse, { d: 5, kontur: 4.6, schraff: false });   // Manschette
    T.linie([U(0.86, -17), U(0.875, 0), U(0.86, 17)], 2, C.bluse.l, { ref: mr, a: 0.8, e: 0.8 });
  }

  // ---------- Kopf ----------
  let P, G, H, si, kw;                                                                                 // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar
  function kopfLage() {
    const w = W.kopf, dz = Z.dreh + plus.dreh, co = Math.cos(dz); si = Math.sin(dz); kw = w.a;
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 92) ** 2)) * 74 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 14, v, e]);
  }
  /** Haarpunkt: oben fest am Kopf, weiter unten hängt das Haar am Rücken (folgt der Brust). Dazu Wind, nach unten stärker. */
  const hg = ([u, v, e], wd = 1) => {
    const g = weich((60 - v) / 190), tief = klemme(-v / 330), a = H([u, v]), b = an('brust', [u * KG, KOPF0 + v * KG]);
    return [a[0] + (b[0] - a[0]) * g + Z.wind * (8 + 36 * tief) * wd, a[1] + (b[1] - a[1]) * g + Z.windY * 12 * tief, e];
  };
  const welle = (v, ph) => 15 * Math.sin((168 - v) / 16.5 + ph) * klemme((168 - v) / 60);
  function haarHinten() {                                                                              // lange gewellte Mähne hinter dem Körper bis zur Taille
    const li = [], re = [];
    for (let v = 168; v >= -296; v -= 24) { li.push([-(hb(v) + welle(v, 0)), v]); re.push([hb(v) + welle(v, 0.9), v]); }
    const um = [[92, 206], [62, 242], [0, 257], [-62, 242], [-92, 206], ...li,
      [-112, -342, 1], [-86, -304], [-58, -352, 1], [-30, -310], [-2, -358, 1], [28, -312], [56, -350, 1], [86, -304], [112, -340, 1], ...re.reverse()];
    const r = T.form([kurve(um, true, 3).map((p) => hg(p))], C.haar, { kontur: 6.5, d: 13 });
    for (const u0 of [-0.78, -0.5, -0.2, 0.12, 0.44, 0.76]) T.linie([120, 40, -40, -120, -200, -285].map((v) => hg([u0 * hb(v) + 9 * Math.sin((168 - v) / 15.5 + u0 * 3), v])), 3.2, C.haar.l, { ref: r });
    if (!GEGEN) for (const s of [-1, 1]) T.linie([-20, -90, -160].map((v) => hg([s * (hb(v) - 30 + welle(v, s > 0 ? 0.9 : 0)), v])), 6, mixHex(C.haar.h, C.haar.g, 0.7), { ref: r });   // Glanz als Mischton, ohne alpha (sonst übermalt er die Kontur der Ärmel davor)
  }
  const gf = (c) => mixHex(C.haut.h, c, Math.round(klemme(Z.gesicht) * 8) / 8);                         // Gesichtslinien blenden mit zustand.gesicht ein
  function gesichtZeichnen(r) {
    const l = (q, b, f, o = {}) => T.linie(q.map((p) => G(p)), b, gf(f), { ref: r, ...o });
    for (const s of [-1, 1]) {
      const m = (q) => q.map(([u, v]) => [s * (38 + u), 104 + v]);
      l(m([[-20, 34], [-2, 40], [16, 39], [30, 31]]), 4.6, C.haar.l, { a: 0.5, e: 0.12 });            // feine Braue
      if (Z.auge === 'bogen') l(m([[-23, -3], [-11, 8], [4, 12], [18, 8], [29, -4]]), 6.2, TINTE, { a: 0.35, e: 0.4 });   // lächelnd geschlossen
      else l(m([[-23, 4], [-10, -5], [4, -8], [18, -5], [30, 5]]), 5.8, TINTE, { a: 0.3, e: 0.5 });   // ruhig geschlossen
      const yy = Z.auge === 'bogen' ? 0 : 3;
      l(m([[25, yy], [34, yy - 1], [41, yy + 3]]), 3.2, TINTE, { a: 0.9, e: 0.1 }); l(m([[20, yy + (Z.auge === 'bogen' ? 5 : -4)], [29, yy + (Z.auge === 'bogen' ? 7 : -7)], [35, yy + (Z.auge === 'bogen' ? 12 : -11)]]), 2.6, TINTE, { a: 0.9, e: 0.1 });   // Wimpern außen
      for (const [u, v] of [[30, 84], [41, 76], [51, 86], [61, 78], [46, 67], [57, 93], [37, 93], [14, 96]]) { const p = G([s * u, v]); T.clip(r, ellipse(p[0], p[1], 3.2, 2.8, 0, 10), gf(C.sprosse)); }   // Sommersprossen wie Ace
    }
    T.linie([[-4, 64], [1, 58], [8, 60]].map((p) => G(p, 6)), 3, gf(C.haut.l), { ref: r, a: 0.2, e: 0.3 });   // kleine Nase
    const M = MUND[Z.mund] ?? MUND.laecheln;
    if (Z.mundAuf < 0.06) { l(M.linie, 4.4, TINTE); l([[-8, 21], [1, 19], [9, 21]], 2.6, C.haut.l); if (Z.mund === 'laecheln') for (const s of [-1, 1]) l([[s * 19, 40], [s * 22, 37], [s * 22, 33]], 2.6, C.haut.l); }
    else {
      const u = MUND.klein.u.map(([a, b, e]) => [a * (0.8 + 0.4 * Z.mundAuf), b - Z.mundAuf * 16, e]);
      T.flaeche([kurve([...MUND.klein.o, ...u]).map((p) => G(p))], { farbe: gf(FARBEN.mund), kontur: 3.4, konturFarbe: gf(TINTE) });
    }
  }
  function kopfVorn() {
    const kf = Z.mundAuf * 8;
    const um = [[0, -2 - kf], [22, 2 - kf * 0.95], [46, 22 - kf * 0.6], [64, 56], [75, 100], [78, 146], [73, 192], [47, 224], [0, 232]];   // weiches rundes Gesicht
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 18 : 7), v])))], C.haut, { d: 13 });
    T.clip(r, kurve([[-112, 146, 1], [-70, 172], [-14, 214], [48, 198], [112, 146, 1], [112, 262, 1], [-112, 262, 1]].map(H)), C.haut.s);   // Haarschatten auf der Stirn
    if (Z.gesicht > 0.04) gesichtZeichnen(r);
    // Haare vorn: Haube mit Scheitel + zwei lange gewellte Strähnen über die Schultern, EINE Form
    const polys = [kurve([[-96, 112], [-100, 170], [-89, 212], [-56, 241], [0, 252], [56, 241], [89, 212], [100, 170], [96, 112], [81, 128], [73, 168], [50, 193], [18, 205], [-14, 209, 1], [-40, 197], [-64, 172], [-78, 140], [-85, 116]].map(H))];
    const mitte = (s, v) => s * (90 + 14 * (150 - v) / 350 + 13 * Math.sin((150 - v) / 34 + (s > 0 ? 0.5 : 1.4)) * klemme((150 - v) / 70));
    for (const s of [-1, 1]) {
      const a = [], b = [];
      for (let v = 150; v >= -200; v -= 25) { const w = (22 * (1 - ((150 - v) / 350) ** 1.6) + 1.5) * (0.36 + 0.64 * klemme((150 - v) / 110)); a.push([mitte(s, v) - w, v]); b.push([mitte(s, v) + w, v]); }
      polys.push(kurve([...a, ...b.reverse()], true, 3).map((p) => hg(p, 1.3)));
    }
    const hr = T.form(polys, C.haar, { kontur: 5.5, d: 11 });
    T.clip(hr, kurve([[-68, 212], [-32, 232], [10, 237], [44, 228], [12, 224], [-30, 218], [-60, 202]].map(H)), C.haar.g);   // Glanzband
    T.linie([[56, 230], [74, 214], [84, 194]].map(H), 5, C.haar.g, { ref: hr });
    for (const q of [[[-14, 209], [-40, 214], [-70, 196], [-88, 160]], [[-14, 209], [-34, 204], [-62, 182], [-76, 150]], [[-14, 209], [22, 212], [60, 198], [84, 164]], [[-10, 222], [26, 224], [62, 210]], [[-14, 209], [-8, 232], [-2, 248]]]) T.linie(q.map(H), 3, C.haar.l, { ref: hr, a: 0.4, e: 0.2 });
    for (const s of [-1, 1]) T.linie([110, 76, 42, 8, -26, -60, -94, -128, -160].map((v) => hg([mitte(s, v) - s * 3, v], 1.3)), 2.8, C.haar.l, { ref: hr });
  }
  // ---------- Welt ↔ Figur (für Ziele, die die Szene als Weltpunkt angibt) ----------
  const zuFig = ([wx, wy]) => { const q = dreh([wx - wurzel.position.x, wy - wurzel.position.y], -wurzel.rotation.z); return [q[0] / wurzel.scale.x, q[1] / wurzel.scale.y]; };   // Weltpunkt → Figur
  const zuF = ([wx, wy]) => { const q = dreh([wx, wy], -wurzel.rotation.z); return [q[0] * (Math.sign(wurzel.scale.x) || 1), q[1]]; };                                          // Weltrichtung → Figur
  // ---------- Blüte: im Haar oder im Fall ----------
  const blueteOrt = () => H([112, 170]);
  function bluete(fall) {
    const k = klemme(Z.bluete), p0 = blueteOrt(), rr = 58;
    if (!fall) { hibiskus(T, ([u, v]) => { const q = dreh([u, v], kw - 0.25); return [p0[0] + q[0], p0[1] + q[1]]; }, rr, C.bluete, C.gold); return; }
    const quer = zuF([1, 0]), ho = zuF([0, 1]), pr = (p) => p[0] * quer[0] + p[1] * quer[1], hh = (p) => p[0] * ho[0] + p[1] * ho[1];   // waagrecht und senkrecht in der Welt
    let ziel;
    if (Array.isArray(Z.blueteZiel)) { const q = zuFig(Z.blueteZiel); ziel = [q[0] + ho[0] * 16, q[1] + ho[1] * 16]; }
    else { const u = zuF([0.12, -1]); ziel = [p0[0] + u[0] * Z.blueteFall, p0[1] + u[1] * Z.blueteFall]; }
    // Weg als BOGEN: erst vom Kopf weg nach außen (über den Rand der Haare hinaus), dann nach unten. So fällt sie nie über das Gesicht (auch im Liegen nicht).
    const mk = P([0, 116]), so = pr(p0) - pr(mk) >= 0 ? 1 : -1, rand = Math.abs(quer[0]) * 128 + Math.abs(quer[1]) * 168;             // Kopfmitte, Seite der Blüte, halbe Kopfbreite mit Haar
    const raus = so * Math.max(40, rand + rr * 0.8 - so * (pr(p0) - pr(mk))), gx = pr(ziel) - pr(p0), gy = hh(ziel) - hh(p0);
    const los = weich(k / 0.14), u = weich(k / 0.36), e = klemme((k - 0.2) / 0.8) ** 1.8;
    const sw = Math.sin(e * 9.4) * 40 * (1 - e) * weich(e / 0.3), dx = raus * u + (gx - raus) * weich((k - 0.3) / 0.7) + sw, dy = gy * e + 16 * Math.sin(Math.PI * u) * (1 - e);
    const c = [p0[0] + quer[0] * dx + ho[0] * dy, p0[1] + quer[1] * dx + ho[1] * dy];
    const w = kw - 0.25 + los * (0.5 * Math.sin(e * 9.4 + 0.8) + 1.3 * e), fl = 1 - 0.42 * weich((k - 0.86) / 0.14);
    hibiskus(T, ([u, v]) => { const q = dreh([u, v], w), h = q[0] * ho[0] + q[1] * ho[1]; return [c[0] + q[0] - ho[0] * h * (1 - fl), c[1] + q[1] - ho[1] * h * (1 - fl)]; }, rr, C.bluete, C.gold);
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  const BEWEGT = ['hals', 'kopf', 'oberarm_L', 'unterarm_L', 'hand_L', 'oberarm_R', 'unterarm_R', 'hand_R'];
  /** Zustände, die erst beim Zeichnen wirken (blickMeer, streich, handSinkt). fn läuft mit den geänderten Gelenken, danach ist alles wie vorher. */
  const mitZusatz = (fn) => {
    const merk = BEWEGT.map((n) => K[n].rotation.z); plus.dreh = 0; plus.offen = { L: null, R: null };
    if (Z.haltung === 'fenster') {
      const m = weich(Z.blickMeer), st = klemme(Z.streich, -1, 1);
      K.hals.rotation.z += 0.07 * m; K.kopf.rotation.z += 0.26 * m; plus.dreh = -0.46 * m;               // Kopf hebt sich und dreht nach Bild links: zur offenen Seite des Fensters, zum Meer
      if (st) fig.greife('R', [-8 + 15 * st, 905 - 5 * st], 1.58 + 0.05 * st, { knick: -1 });
      if (Array.isArray(Z.rahmen)) { const q = zuFig(Z.rahmen); fig.greife('L', [q[0] + RAHMEN[0], q[1] + RAHMEN[1]], RAHMEN[2], { knick: -1 }); sanft(K, 'L'); }   // Fingerspitzen an den Fensterrahmen (Weltpunkt)
    } else if (Z.haltung === 'bett') {                                                                 // linke Hand: erst leicht gehoben, dann offen auf der Decke
      fk(); const e = weich(Z.handSinkt), sh = W.oberarm_L.p, m = Array.isArray(Z.bettHand) ? zuFig(Z.bettHand) : BETT_HAND, LA = MASSE.oberarm + MASSE.unterarm;
      const lg = [m[0] - 38 * Math.sin(HAND_LIEGT), m[1] + 38 * Math.cos(HAND_LIEGT)];                    // Handgelenk, wenn die Handfläche auf m liegt
      const v = [lg[0] - sh[0], lg[1] - sh[1]], d = Math.hypot(v[0], v[1]) || 1, w = Math.min(d, LA * 0.93) / d;   // der Arm bleibt gebeugt: der Ellbogen sackt auf den Körper
      fig.greife('L', [sh[0] + v[0] * w + 84 * (1 - e), sh[1] + v[1] * w + 30 * (1 - e)], HAND_LIEGT - 0.78 * (1 - e), { knick: -1 }); sanft(K, 'L');   // gehoben: Handgelenk höher, die Hand hängt locker aus dem Gelenk
      plus.offen.L = 0.06 + 0.26 * e;                                                                     // die Finger öffnen sich leise, sie spreizen sich nicht
    }
    const r = fn();
    BEWEGT.forEach((n, i) => { K[n].rotation.z = merk[i]; });
    return r;
  };
  function zeichne() {
    begrenze();
    mitZusatz(() => {
      fk(); kopfLage();
      const vornAn = !!vorn.parent, lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o), faellt = Z.bluete > 0.001;
      T = TH; T.beginne();
      haarHinten();
      for (const X of lage('ganz_hinten')) arm(X);                                                    // ferner Arm: hinter dem Körper, vor den Rückenhaaren
      for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) fuss(s);                               // größere Zahl = weiter vorn
      rock(); hals(); bluse(); kragen();
      for (const X of lage('hinter')) arm(X);
      kopfVorn();
      if (!faellt && !Z.blueteAus) bluete(false);
      if (Z.buendel > 0.5) buendel();
      for (const X of lage('vor')) arm(X);
      if (!vornAn) { for (const X of lage('decke')) arm(X); if (faellt && !Z.blueteAus) bluete(true); }
      T.ende();
      T = TV; T.beginne();
      if (vornAn) { for (const X of lage('decke')) arm(X); if (faellt && !Z.blueteAus) bluete(true); }
      T.ende(); T = TH;
    });
    vorn.position.copy(wurzel.position); vorn.rotation.z = wurzel.rotation.z; vorn.scale.copy(wurzel.scale); vorn.visible = wurzel.visible;
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, vorn, knochen: K, zustand: Z, variante: 'rouge_plus', gesichter: Object.keys(GES), farben: C, zeichner: TH, masse: MASSE, skala: SK, licht: GEGEN ? 'gegen' : 'weich',
    kopfMass: { h: 266, b: 230 }, kopfBreite: 640, fussHoehe: () => MASSE.knoechel,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.laecheln; Object.assign(Z, { mund: g.mund, auge: g.auge }); return fig; },
    /** Hand X zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const [t1, t2] = ik(W['oberarm_' + X].p, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    /** Fuß X (Knöchel) zum Punkt. */
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, MASSE.oberschenkel, MASSE.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    /** Ort der Blüte im Haar (Figur-Koordinaten), z. B. für einen Punch-in: zuWelt(fig, fig.bluetePunkt()) */
    bluetePunkt() { fk(); kopfLage(); return blueteOrt(); },
    /** Tuchbündel im Arm halten (auch im Sitzen: nach sitzen(fig, sitzY, 1, { haende: false }) aufrufen). Kein Bauch, kein Kind zu sehen. Rückgabe: fig. */
    haltBuendel() {
      fk(); Z.buendel = 1; Z.arm.R = 'vor'; Z.arm.L = 'hinter';
      fig.greife('L', an('brust', [52, 950]), -1.1, { knick: 1 }); sanft(K, 'L'); fig.greife('R', an('brust', [-84, 930]), 1.8, { knick: -1 }); sanft(K, 'R'); return fig;
    },
    /** Im Bett: je Bild NACH liegen(fig, 1, { richtung: -1 }) aufrufen (Kopf links). Der linke Arm (im Bild oben) liegt dann vor der Decke (Gruppe fig.vorn),
     *  die offene Hand sinkt mit handSinkt 0…1 auf den Weltpunkt hand (Mitte der Handfläche; ohne hand: neben der Hüfte). Rückgabe: fig. */
    imBett(handSinkt = null, hand = null) {
      Z.haltung = 'bett'; Z.arm.L = 'decke'; Z.daumen.L = -1; Z.bettHand = hand; if (handSinkt != null) Z.handSinkt = handSinkt;
      K.kopf.rotation.z = -0.07; return fig;
    },
    /** Flach hinlegen: Fußsohlen auf den Weltpunkt fuss, der Körper zeigt zum Weltpunkt kopf. Je Bild nach Grundhaltung und Pose aufrufen.
     *  Länge von der Sohle bis zum Scheitel: 1403 × massstab. Rückgabe: fig. */
    lege(kopf, fussP) { const a = Math.atan2(kopf[1] - fussP[1], kopf[0] - fussP[0]) - Math.PI / 2; wurzel.rotation.z = a; wurzel.position.x = fussP[0]; wurzel.position.y = fussP[1]; return fig; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); vorn.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); (POSEN[n] ?? POSEN.stehen)(fig, Z, K); return fig; },
  };
  return fig;
}

function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 796, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 },
    haltung: 'stehen', bauchSeite: 0, buendel: 0, bettHand: null, handBiegung: { L: 0, R: 0 } });
}
const BETT_HAND = [156, 716], HAND_LIEGT = 0.4;                          // Bett: Mitte der Handfläche (Figur-Koordinaten, = Anker bett_hand des Orts N2 bei Maßstab 0,45), Richtung der liegenden Hand (folgt dem Deckenrand)
const RAHMEN = [-58, -112, 2.4];                                         // Hand am Fensterrahmen: Handgelenk [dx, dy] neben dem Rahmenpunkt (Brusthöhe), Richtung der Finger (schräg hoch zum Rahmen)
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };   // Handgelenk bleibt unter der Gelenkgrenze
export const POSEN = {
  stehen(fig, Z, K) {                                                   // ruhig, Arme hängen locker (nicht spiegelgleich)
    K.kopf.rotation.z = 0.03;
    fig.stelle('L', [50, 70]).stelle('R', [-54, 70]).greife('L', [150, 748], 0.12).greife('R', [-143, 740], -0.08);
  },
  fenster(fig, Z, K) {                                                  // am Fenster: Körper leicht nach Bild rechts gedreht (Bauch dorthin), Kopf gesenkt,
    Z.haltung = 'fenster'; Z.bauchSeite = 0.75; Z.dreh = 0.2;           // nahe Hand (R) auf dem Bauch, ferne Hand (L) am Fensterrahmen rechts
    K.becken.position.set(4, 795, 0); K.becken.rotation.z = 0.02; K.brust.rotation.z = -0.03; K.hals.rotation.z = -0.09; K.kopf.rotation.z = -0.2;
    fig.stelle('L', [60, 70]).stelle('R', [-46, 70]);
    fig.greife('R', [-8, 905], 1.58, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'locker';
    fig.greife('L', [297 + RAHMEN[0], 1144 + RAHMEN[1]], RAHMEN[2], { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'locker'; Z.arm.L = 'ganz_hinten'; Z.handBiegung.L = 0.7; Z.daumen.L = 0.75;
  },
  bett(fig, Z, K) {                                                     // flach auf dem Rücken: Beine in Körperrichtung, rechter Arm neben dem Körper,
    K.becken.position.set(0, 792, 0); K.hals.rotation.z = -0.02;        // linke Hand liegt offen auf der Decke (zustand.handSinkt). Drehen: fig.lege(…) oder liegen(…) + fig.imBett(…)
    fig.stelle('L', [52, 70], 0.06).stelle('R', [-58, 70], -0.04);
    fig.greife('R', [-126, 752], -0.06).greife('L', [150, 760], 0.14);
    fig.imBett();
  },
  brust(fig, Z, K) {                                                    // Erinnerungsbild: Kopf leicht geneigt (weg von der Blüte), Schultern weich
    K.becken.position.set(-4, 796, 0); K.brust.rotation.z = 0.025; K.hals.rotation.z = 0.04; K.kopf.rotation.z = 0.1;
    fig.stelle('L', [52, 70]).stelle('R', [-52, 70]).greife('L', [140, 752], 0.06).greife('R', [-150, 742], -0.12);
  },
  wiege(fig, Z, K) {                                                    // hält ein Tuchbündel im Arm (kein Bauch): das Bündel liegt schräg in der linken Armbeuge,
    Z.dreh = 0.14;                                                      // die rechte Hand stützt es unten. Die Unterarme kreuzen sich nicht. Der Kopf neigt sich zum Bündel.
    K.brust.rotation.z = -0.03; K.hals.rotation.z = -0.06; K.kopf.rotation.z = -0.16;
    fig.stelle('L', [50, 70]).stelle('R', [-54, 70]);
    fig.haltBuendel();
  },
};
