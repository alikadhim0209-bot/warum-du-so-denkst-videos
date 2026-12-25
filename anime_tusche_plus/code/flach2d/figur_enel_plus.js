// figur_enel_plus.js – Enel (Eneru, One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung Skypia (Gott von Skypia).
// Gleicher Zeichner wie figur_ruffy_plus.js / figur_shanks_plus.js. Maßstab: 850 px je Meter (Ruffy 1,74 m = 1479 px). Enel ist 2,66 m groß (Wiki-Größe) → 2260 px bis zum Scheitel.
// Die Figur ist intern im Maß einer schlanken 1,99-m-Figur gezeichnet und mit ES = 1,337 hochskaliert (Linien wirken dadurch bei Maßstab 1 etwas kräftiger).
// EMPFOHLENER FILM-MASSSTAB (Riese): FILM_MASSSTAB = 0.62 → Enel ca. 1400 px, Ruffy bleibt 1479 px; beide zusammen passen so ins Hochformat.
// Aussehen (Wiki-Seite war per Abruf nicht erreichbar → aus Alis Vorgaben + bekanntem Design, ohne Wiki-Gegenprüfung): blondes kurzes Haar unter weißer Kappe mit Band,
// sehr lange Ohrläppchen mit goldenen Ringen, schmales langes Gesicht mit dünnen dunklen Brauen, Augenringen und Wangenfalten, freier Oberkörper (hell, schlank),
// orange Pluderhose mit weiten Beinen und violetten Bündchen an den Knöcheln, breite violette Schärpe, goldene Armreifen, Ring mit vier Trommeln (Tomoe) hinter dem Rücken, goldener Stab.
// Schalter: stab (Standard an), blitz 0..1 (Blitze aus der linken Hand, Bild rechts), kinnlade 0..1 (Schockgesicht: Kiefer klappt bis zum Bauch), ring (Trommelring an/aus, Standard 1).
// Auch je Bild: fig.zustand.stab / .blitz / .kinnlade / .ring.
// Gesichter: standard (selbstgefälliges Lächeln), neutral, ernst, wut, traurig, schreck, lachen, schock. Posen: stehen, blitz_werfen, liegen_laessig, staunen.
// FARBEN: siehe F.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const ES = 1.337, HOEHE_PX = 2260, FILM_MASSSTAB = 0.62;
export const F = {
  haut: 0xf6d8bc, hautS: 0xcf9a74, hautL: 0x8e5a3c, hautH: 0xfff0dc, nagel: 0xfbe4d2,
  kappe: 0xf6f4ee, kappeS: 0xb8bccd, kappeL: 0x7c8198, haar: 0xeac84c, haarS: 0xb48e22, haarL: 0x8a6a12, haarG: 0xfff0a0, braue: 0x6a5420,
  hose: 0xe8872a, hoseS: 0xa85218, hoseL: 0x6a3210, hoseH: 0xffb866, lila: 0x5e3d8c, lilaS: 0x3a2358, lilaH: 0x8f6cc0,
  gold: 0xe2b23c, goldS: 0xa8761c, goldH: 0xfff0a0, ring: 0xd8c9a8, ringS: 0x9a8a68, trommel: 0xb4562a, trommelS: 0x7a3418, trommelK: 0xe9dcc0, tomoe: 0xf6efe0,
  sand: 0x4a3426, sandS: 0x2a1c12, blitz: 0xfff6a0, iris: 0x1a1218, schaum: 0xfffaf0, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e,
};
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xe4b48e, l: F.hautL, g: F.hautH }, kappe: { h: F.kappe, s: F.kappeS, r: 0xdadbe6, l: F.kappeL, g: 0xffffff },
  haar: { h: F.haar, s: F.haarS, r: 0xc8a232, l: F.haarL, g: F.haarG }, hose: { h: F.hose, s: F.hoseS, r: 0xc66a20, l: F.hoseL, g: F.hoseH },
  lila: { h: F.lila, s: F.lilaS, r: 0x4a2f72, l: 0x24143a, g: F.lilaH }, gold: { h: F.gold, s: F.goldS, r: 0xcf9c2c, l: 0x6e4a10, g: F.goldH },
  trommel: { h: F.trommel, s: F.trommelS, r: 0x964622, l: 0x4a1c0a, g: 0xe08a58 },
  sand: { h: F.sand, s: F.sandS, r: 0x3a281a, l: 0x140c06, g: 0x7a5a42 },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 };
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
const FR = [8.6, 9, 8.6, 7.6], HG = 1.18;                                // Fingerradien, Handgröße (kräftige Hände)

// Münder (Kopf-Koordinaten, Kinn = 0)
const MUND = {
  standard: { linie: [[-28, 44], [-8, 40], [14, 42], [34, 52]], falten: 1, schief: 1 },
  lachen: { o: [[-48, 60, 1], [-26, 54], [0, 52], [26, 54], [48, 60, 1]], u: [[42, 30], [24, 4], [0, -2], [-24, 4], [-42, 30]], zahn: 'oben', kiefer: 12, falten: 1 },
  zu: { linie: [[-27, 44], [-9, 41], [10, 41], [27, 45]] },
  ernst: { linie: [[-25, 41], [0, 43], [25, 40]] },
  wut: { o: [[-38, 44, 1], [-19, 53], [0, 55], [19, 53], [38, 44, 1]], u: [[41, 25, 1], [19, 20], [0, 19], [-19, 20], [-41, 25, 1]], zahn: 'ganz' },
  traurig: { linie: [[-25, 37], [-9, 43], [9, 43], [25, 37]] },
  schreck: { o: [[-19, 46], [0, 55], [19, 46]], u: [[22, 24], [0, 9], [-22, 24]], kiefer: 8 },
  klein: { o: [[-21, 46, 1], [0, 47], [21, 46, 1]], u: [[14, 35], [0, 31], [-14, 35]] },
  schock: { schock: 1, kiefer: 40 },
};
const GES = {
  standard: { mund: 'standard', auge: 'normal', offen: 0.62, zorn: 0.1, hoch: 0.1 }, lachen: { mund: 'lachen', auge: 'bogen', offen: 0.7, zorn: 0, hoch: 0.6 },
  neutral: { mund: 'zu', auge: 'normal', offen: 0.7, zorn: 0, hoch: 0 }, ernst: { mund: 'ernst', auge: 'normal', offen: 0.62, zorn: 0.7, hoch: -0.3 },
  wut: { mund: 'wut', auge: 'normal', offen: 0.78, zorn: 1.2, hoch: -0.45 }, traurig: { mund: 'traurig', auge: 'normal', offen: 0.6, zorn: -1, hoch: 0.25 },
  schreck: { mund: 'schreck', auge: 'normal', offen: 1.3, zorn: -0.4, hoch: 1 }, schock: { mund: 'schock', auge: 'quell', offen: 1.6, zorn: -0.6, hoch: 1.4, kinnlade: 0.3 },
};

export function erstelleEnel(stil, { x = 540, y = 230, massstab = 1, stab = true, ring = true } = {}) {
  const wurzel = new THREE.Group(); wurzel.name = 'enel'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * ES);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  // eigenes Skelett: schlank, schmale Schultern, lange Glieder
  kn('becken', null, [0, 905]); kn('bauch', 'becken', [0, 1005]); kn('brust', 'bauch', [0, 1140]); kn('hals', 'brust', [0, 1368]); kn('kopf', 'hals', [0, 1418]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 150, 1322]); kn('unterarm_' + X, 'oberarm_' + X, [s * 150, 1072]); kn('hand_' + X, 'unterarm_' + X, [s * 150, 840]);
    kn('oberschenkel_' + X, 'becken', [s * 56, 884]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 56, 478]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 56, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {
    lid: 1, augeOffen: 0.62, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.1, zorn: 0.1 }, mund: 'standard', auge: 'normal',
    kinnlade: 0, blitz: 0, stab: stab ? 1 : 0, ring: ring ? 1 : 0,
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
  };
  let W = {};
  const fk = () => {
    W = {};
    const lauf = (n, p, a) => {
      const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z;
      W[n] = { p: P, a: A }; for (const c of b.children) if (c.isBone) lauf(c.name, P, A);
    };
    lauf('becken', [0, 0], 0);
  };
  const an = (n, p) => { const w = W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  const rumpf = (p) => {
    const t = Math.min(1, Math.max(0, (p[1] - 940) / 220)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const entlang = (p, q, s, f = 1) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e];
  };
  const wx = (t) => Z.wind * 40 * t * t;

  // ---------- Trommelring hinter dem Rücken: Ring mit vier Trommeln (Tomoe) ----------
  function trommelring() {
    const M = (u, v) => an('brust', [u, v]), c0 = [0, 1560], rr = 262;
    const kreis = (r, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return M(c0[0] + Math.cos(a) * r, c0[1] + Math.sin(a) * r); });
    T.linie(kreis(rr, 0, Math.PI * 2, 60), 22, TINTE, { a: 1, e: 1 }); T.linie(kreis(rr, 0, Math.PI * 2, 60), 13, F.ring, { a: 1, e: 1 });
    T.linie(kreis(rr + 3, 0.5, 2.6, 24), 4, 0xf6eed8, { a: 0.5, e: 0.5 }); T.linie(kreis(rr - 4, 3.3, 5.6, 24), 4, F.ringS, { a: 0.5, e: 0.5 });
    for (const a of [0.42, 1.2, 1.94, 2.72]) {                                                       // vier Trommeln auf dem Ring
      const [px, py] = M(c0[0] + Math.cos(a) * rr, c0[1] + Math.sin(a) * rr), ra = 62;
      const r = T.form([ellipse(px, py, ra, ra)], C.trommel, { d: 9, kontur: 5.5 });
      T.flaeche([ellipse(px, py, ra - 10, ra - 10)], { farbe: F.trommelK, kontur: 2.6 });
      T.flaeche([ellipse(px, py, ra - 20, ra - 20)], { farbe: F.trommel, kontur: 2.6 });
      for (let k = 0; k < 3; k++) {                                                                  // Tomoe: drei Kommas
        const p0 = k * Math.PI * 2 / 3, pt = (q, rad) => [px + Math.cos(p0 + q) * rad, py + Math.sin(p0 + q) * rad];
        T.flaeche([ellipse(...pt(0, 21), 7.6, 7.6)], { farbe: F.tomoe, kontur: 0 });
        T.linie([0.1, 0.5, 0.95, 1.4].map((q) => pt(q, 21 - q * 5)), 5.6, F.tomoe, { a: 1, e: 0.2 });
      }
      T.linie([[px - 24, py + ra - 2], [px, py + ra + 4], [px + 24, py + ra - 2]], 3, F.trommelS, { ref: r, a: 0.5, e: 0.5 });
      T.linie([[px - ra * 0.78, py + ra * 0.5], [px - ra * 0.5, py + ra * 0.82]], 5, 0xe08a58, { ref: r, a: 0.4, e: 0.4 });
    }
  }

  // ---------- Bein und Fuß ----------
  const FS = 1.1;
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const fuss = kurve([[-18, 8], [17, 8], [25, -14], [48, -30], [76, -38], [90, -46], [92, -57], [78, -62], [20, -62], [-24, -62], [-31, -50], [-25, -22]].map(fp));
    T.form([kurve([[-35, -56], [-20, -60], [30, -59], [96, -56], [101, -64], [94, -72, 1], [-30, -72, 1], [-37, -66]].map(fp))], C.sand, { d: 6, schraff: false, kontur: 6 });
    const bn = rohr([h, k, f.p], [[0, 56], [0.36, 40], [0.5, 34], [0.56, 33], [0.67, 38], [0.81, 28], [0.94, 21], [1, 22]], 28, 0.2), r = T.form([...bn.polys, fuss], C.haut, { d: 15 });
    for (const [u, v, a, b] of [[82, -49, 12, 10], [68, -45, 7.5, 7.5], [57, -41, 6.5, 6.5], [47, -37, 6, 6]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 3, F.hautL, { ref: r });
    T.clip(r, ellipse(...fp([87, -47]).slice(0, 2), 6.5, 5.5), F.nagel);
    for (const l of [[[58, -34], [42, -46], [18, -60]], [[60, -34], [32, -22], [2, -30], [-24, -52]]]) {
      T.linie(l.map(fp), 14, TINTE, { ref: r, a: 0.7, e: 0.8 }); T.linie(l.map(fp), 8.5, F.sand, { ref: r, a: 0.7, e: 0.8 });
    }
    const Q = entlang(k, f.p, s, 1.1);
    T.linie([Q(0.97, 6), Q(1.0, 12), Q(1.03, 8)], 2.8, F.hautL, { ref: r });
  }
  /** Weite Pluderhose bis zum Knöchel, unten mit violettem Bündchen eng zusammengerafft. */
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X].p, w = Z.wind * 5 * s;
    const b = rohr([h, k, f], [[0, 88], [0.25, 90], [0.45, 80], [0.6, 74 + w], [0.78, 60 + w], [0.86, 42], [0.9, 33], [1, 30]], 30, 0.3);
    const r = T.form(b.polys, C.hose, { d: 20 });
    const fa = (q, wd) => T.falte(r, q.map(([t, u]) => b.an(t, u * s)), wd, C.hose);
    fa([[0.1, -0.9], [0.22, -0.4], [0.34, -0.2]], 20); fa([[0.18, 0.9], [0.3, 0.4], [0.44, 0.3]], 18); fa([[0.4, -0.9], [0.5, -0.4], [0.62, -0.5]], 17);
    fa([[0.52, 0.85], [0.62, 0.3], [0.74, 0.35]], 15); fa([[0.7, -0.8], [0.78, -0.3], [0.85, -0.4]], 12); fa([[0.74, 0.7], [0.82, 0.3], [0.86, 0.2]], 10);
    T.linie([b.an(0.04, 0.96 * s), b.an(0.4, 0.99 * s), b.an(0.8, 0.9 * s)], 2.4, F.hoseL, { ref: r, a: 0.8, e: 0.8 });
    if (s < 0) T.linie([b.an(0.2, -0.6), b.an(0.34, -0.5), b.an(0.5, -0.45)], 6, F.hoseH, { ref: r });
    const cuff = T.form([kurve([b.an(0.86, -0.92, 1), b.an(0.86, 0.92, 1), b.an(0.995, 0.92, 1), b.an(0.995, -0.92, 1)])], C.lila, { d: 9, kontur: 5.5, schraff: false });
    T.linie([b.an(0.9, -0.8), b.an(0.905, 0), b.an(0.9, 0.8)], 2.6, F.lilaH, { ref: cuff, a: 0.6, e: 0.6 });
  }

  // ---------- Hand ----------
  function hand(X, arm) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X];
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], C.haut, { d: 14 });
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

  // ---------- Arm: nackt, schlank, goldener Armreif am Handgelenk ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s);
    const hs = [e[0] + (h[0] - e[0]) * 0.88, e[1] + (h[1] - e[1]) * 0.88];
    hand(X, [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 20, 19)]);
    const b = rohr([a, e, hs], [[0, 38], [0.12, 40], [0.3, 34], [0.5, 30], [0.57, 29], [0.72, 28], [0.9, 23], [1, 22]], 28, 0.3), r = T.form(b.polys, C.haut, { d: 14 });
    const q = (v) => v * s;
    T.linie([b.an(0.14, q(-0.8)), b.an(0.22, q(-0.9)), b.an(0.36, q(-0.5)), b.an(0.46, q(-0.3))], 3.4, F.hautL, { ref: r });
    T.linie([b.an(0.2, q(0.9)), b.an(0.3, q(0.6)), b.an(0.44, q(0.5))], 3, F.hautL, { ref: r });
    T.linie([b.an(0.54, q(0.2)), b.an(0.57, q(0.0)), b.an(0.55, q(-0.25))], 2.6, F.hautL, { ref: r });
    T.linie([b.an(0.64, q(-0.5)), b.an(0.78, q(-0.3)), b.an(0.88, q(-0.2))], 2.6, F.hautL, { ref: r, a: 0.7, e: 0.7 });
    T.linie([b.an(0.1, q(0.6)), b.an(0.2, q(0.3))], 5, F.hautH, { ref: r, a: 0.4, e: 0.4 });
    const bd = T.form([kurve([U(0.8, -34, 1), U(0.8, 34, 1), U(0.9, 31, 1), U(0.9, -31, 1)])], C.gold, { d: 8, kontur: 5.5, schraff: false });
    T.linie([U(0.815, -29), U(0.82, 0), U(0.815, 29)], 2.4, F.goldH, { ref: bd, a: 0.8, e: 0.8 });
  }

  // ---------- Rumpf: nackter schlanker Oberkörper ----------
  function koerper() {
    const h = [[40, 1442], [42, 1404], [68, 1390], [120, 1382], [160, 1362], [166, 1300], [124, 1262], [98, 1200], [86, 1100], [80, 1010], [84, 962], [0, 950]];
    const r = T.form([kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse()]))], C.haut, { d: 18 }), k = W.kopf;
    const ks = kurve([[-70, 60], [-58, 6], [-34, -30], [0, -44], [36, -36], [68, 0], [76, 60]]).map(([u, v]) => { const q = dreh([u * 1.04, v * 1.04], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);
    T.clip(r, ab(0), F.hautS); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), F.hautS);
    const l = (p, w, f = F.hautL, o = {}) => T.linie(R(p), w, f, { ref: r, ...o });
    for (const s of [-1, 1]) {
      l(sp([[12, 1364], [40, 1359], [80, 1368]], s), 4); l(sp([[26, 1426], [18, 1396], [10, 1370]], s), 3);
      l(sp([[8, 1272], [30, 1250], [62, 1252], [88, 1268]], s), 4.4);
      l(sp([[10, 1226], [38, 1214], [74, 1222]], s), 3, F.hautL, { a: 0.7, e: 0.5 }); l(sp([[14, 1186], [42, 1178], [76, 1186]], s), 3, F.hautL, { a: 0.7, e: 0.5 });
      l(sp([[10, 1136], [42, 1130], [64, 1134]], s), 3, F.hautL, { a: 0.7, e: 0.5 });
      l(sp([[76, 1300], [86, 1250], [84, 1190]], s), 4.4, F.hautS, { a: 0.3, e: 0.3 });
      for (const v of [1090, 1042, 996]) l(sp([[8, v], [26, v - 5], [48, v + 1]], s), 3, F.hautL, { a: 0.7, e: 0.7 });
    }
    l([[0, 1354], [1, 1290], [0, 1196]], 3.4); l([[1, 1190], [0, 1090], [0, 1000]], 3, F.hautL, { a: 0.8, e: 0.8 }); l([[-26, 1330], [-14, 1336], [-4, 1332]], 6, F.hautH);
    const nb = rumpf([0, 1046]); T.linie([[nb[0] - 5, nb[1] + 1], [nb[0], nb[1] - 4], [nb[0] + 5, nb[1] + 1]], 3, F.hautL);
  }
  const BUND = [[-118, 970, 1], [0, 962], [118, 970, 1], [128, 908], [130, 866], [76, 826], [18, 800], [0, 796], [-18, 800], [-76, 826], [-130, 866], [-128, 908]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    const l = (q, w, f = F.hoseL, o = {}) => T.linie(R(q), w, f, { ref: r, ...o });
    l([[2, 940], [5, 870], [1, 800]], 4.4, TINTE); l([[18, 916], [19, 876], [5, 842]], 2.4);
    for (const s of [-1, 1]) { l(sp([[58, 916], [74, 890], [118, 878]], s), 3.6); l(sp([[16, 842], [44, 852], [70, 870]], s), 3); l(sp([[90, 940], [100, 900], [96, 860]], s), 3.4); }
  }
  /** Breite violette Schärpe um die Hüfte, Knoten an der Seite (Bild links), zwei flatternde Enden. */
  function schaerpe() {
    const w = wx(0.4);
    const t = T.form([kurve(R([[-84, 966, 1], [-56, 962, 1], [-50 + w, 880], [-60 + w, 770, 1], [-96 + w, 790, 1], [-100 + w, 884]])), kurve(R([[-64, 962, 1], [-36, 958, 1], [-12 + w, 880], [0 + w, 740, 1], [-34 + w, 730, 1], [-52 + w, 880]]))], C.lila, { d: 10, kontur: 5.5 });
    T.falte(t, R([[-76, 940], [-70 + w, 870], [-80 + w, 800]]), 8, C.lila); T.falte(t, R([[-46, 940], [-26 + w, 860], [-18 + w, 770]]), 8, C.lila);
    const r = T.form([kurve(R([[-134, 1010, 1], [-60, 1002], [0, 1000], [60, 1002], [134, 1010, 1], [136, 916, 1], [60, 906], [0, 904], [-60, 906], [-136, 916, 1]]))], C.lila, { d: 14 });
    const l = (q, b, f = F.lilaS) => T.linie(R(q), b, f, { ref: r, a: 0.6, e: 0.3 });
    l([[-128, 984], [-40, 976], [50, 976], [130, 986]], 2.8); l([[-130, 940], [-70, 932], [10, 932]], 2.8); l([[30, 934], [80, 936], [130, 942]], 2.4);
    T.falte(r, R([[20, 998], [34, 960], [28, 912]]), 9, C.lila); T.falte(r, R([[100, 1004], [108, 960]]), 8, C.lila);
    l([[-110, 996], [-60, 990], [-20, 990]], 5, F.lilaH);
    const k = rumpf([-76, 958]), kr = T.form([ellipse(k[0], k[1], 27, 25)], C.lila, { d: 8, kontur: 5.5 });
    T.linie([[k[0] - 13, k[1] + 12], [k[0] - 2, k[1]], [k[0] - 9, k[1] - 14]], 2.6, F.lilaS, { ref: kr });
  }

  // ---------- Kopf ----------
  const KG = 1.0;
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const kiefer = () => Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0) + Z.kinnlade * 520;
  function kopfHinten() {
    const h = ([u, v]) => H([u - si * 30, v]);
    const r = T.form([ellipse(0, 150, 86, 104).map(h)], C.kappe, { kontur: 6, d: 8, schraff: false });
    T.linie([[0, 250], [4, 200], [0, 140]].map(h), 3, F.kappeL, { ref: r, a: 0.7, e: 0.7 });
    T.flaeche([kurve([[-70, 96, 1], [-76, 70], [-54, 40], [0, 34], [54, 40], [76, 70], [70, 96, 1]].map(h))], { farbe: F.haar, kontur: 3.6 });
  }
  function ohr(s) {
    const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
    const r = T.form([kurve(o([[70, 132], [84, 140], [94, 128], [92, 106], [82, 90], [72, 92]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
    T.linie(o([[77, 128], [87, 128], [86, 110], [79, 102]]), 3, F.hautL, { ref: r });
    // sehr langer Ohrläppchen-Schlauch mit goldenem Ring, hängt bis über die Schulter
    const lang = 140, lp = [[80, 96], [86, 40], [88, -20], [86, -lang + 40]], q = o(lp);
    const lb = T.form([kapsel(q[0], q[1], 13, 12), kapsel(q[1], q[2], 12, 11), kapsel(q[2], q[3], 11, 12)], C.haut, { d: 7, schraff: false, kontur: 5.5 });
    T.linie(o([[84, 70], [89, 20], [88, -40]]), 2.6, F.hautL, { ref: lb, a: 0.6, e: 0.6 });
    const c = o([[86, -lang + 28]])[0], kr = Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [c[0] + Math.cos(a) * 22, c[1] - 14 + Math.sin(a) * 26]; });
    T.linie(kr, 9, TINTE, { a: 1, e: 1 }); T.linie(kr, 4.6, F.gold, { a: 1, e: 1 });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) ohr(s);
    const kf = kiefer();
    // eigene Kopfform: schmal und lang, spitzes Kinn
    const um = [[0, -8 - kf], [18, -6 - kf * 0.95], [38, 8 - kf * 0.7], [54, 34 - kf * 0.3], [66, 70], [72, 112], [74, 150], [70, 196], [46, 226], [0, 233]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 14 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-100, 160, 1], [-56, 178], [0, 172], [56, 180], [100, 166, 1], [100, 250, 1], [-100, 250, 1]].map(H)), F.hautS);
    l([[-66, 96], [-58, 60], [-46, 34]], 5, F.hautS, { a: 0.1, e: 0.1 }); l([[66, 96], [58, 60], [46, 34]], 5, F.hautS, { a: 0.1, e: 0.1 });
    for (const s of [-1, 1]) auge(s);
    T.linie([[-2, 112], [-6, 96], [-8, 82], [-3, 76], [6, 78]].map((p) => G(p, 8)), 4.2, TINTE, { ref: r, a: 0.1, e: 0.3 });
    T.linie([[10, 80], [14, 85], [12, 90]].map((p) => G(p, 8)), 2.8, F.hautL, { ref: r });
    for (const s of [-1, 1]) l([[s * 21, 70], [s * 27, 60]], 2, F.hautL, { a: 0.6, e: 0.1 });
    l([[-5, 6], [0, 10], [5, 6]], 2.6, F.hautL, { a: 0.6, e: 0.6 });
    mundZeichnen(l);
    haarVorn();
    kappe();
  }
  function haarVorn() {
    const polys = [kurve([[-72, 176, 1], [-66, 146], [-56, 176], [-44, 138], [-30, 172], [-14, 134], [2, 170], [18, 136], [34, 172], [48, 140], [62, 174], [74, 150], [76, 176, 1]].map(H))];
    const hr = T.form(polys, C.haar, { kontur: 3.6, d: 6, schraff: false });
    for (const [a, b] of [[[-60, 172], [-62, 148]], [[-30, 170], [-31, 142]], [[4, 168], [5, 142]], [[34, 170], [35, 145]], [[62, 172], [64, 152]]]) T.linie([a, b].map(H), 3, F.haarL, { ref: hr });
    T.linie([[-48, 166], [-40, 154]].map(H), 4, F.haarG, { ref: hr });
    for (const s of [-1, 1]) T.form([kurve([[s * 86, 168, 1], [s * 92, 134], [s * 84, 100], [s * 78, 138], [s * 76, 168, 1]].map(H))], C.haar, { kontur: 3.6, d: 5, schraff: false });
  }
  /** Weiße Kappe mit Band; Seitenteile liegen über den Ohrenansätzen. */
  function kappe() {
    const n = (q) => q.map(H);
    const r = T.form([kurve(n([[-98, 124, 1], [-102, 190], [-90, 258], [-48, 304], [0, 314], [48, 304], [90, 258], [102, 190], [98, 124, 1], [86, 152], [58, 168], [0, 176], [-58, 168], [-86, 152]]))], C.kappe, { d: 12, kontur: 5.5, schraff: false });
    T.linie(n([[-92, 160], [-52, 176], [0, 182], [52, 176], [92, 160]]), 11, F.kappeS, { ref: r, a: 0.8, e: 0.8 });
    T.linie(n([[-88, 168], [-50, 184], [0, 190]]), 3, 0xffffff, { ref: r });
    for (const [a, b] of [[[0, 312], [2, 200]], [[-52, 302], [-44, 202]], [[52, 302], [46, 202]], [[-86, 256], [-82, 208]], [[86, 256], [80, 210]]]) T.linie(n([a, [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2], b]), 2.4, F.kappeL, { ref: r, a: 0.8, e: 0.4 });
    T.falte(r, n([[-70, 290], [-84, 250], [-92, 210]]), 12, C.kappe); T.falte(r, n([[78, 280], [90, 240]]), 10, C.kappe);
    T.linie(n([[-40, 290], [-14, 306], [14, 306]]), 5, 0xffffff, { ref: r, a: 0.6, e: 0.6 });
  }
  function auge(s) {
    const cx = s * 36, cy = 118, ek = 0.78, { hoch, zorn } = Z.braue, by = cy + 28 + hoch * 10, zn = zorn * 9, g = (q) => q.map((p) => G(p));
    T.linie(g([[cx - s * 25, by - zn - 2], [cx - s * 5, by + 3 - zn * 0.3], [cx + s * 26, by - 1 + zn * 0.5]]), 4.6, F.braue, { a: 0.8, e: 0.15 });
    if (Z.auge === 'bogen') {
      T.linie(g([[cx - 24, cy - 4], [cx - 13, cy + 7], [cx, cy + 10], [cx + 13, cy + 7], [cx + 24, cy - 4]]), 6, TINTE, { a: 0.35, e: 0.35 });
      T.linie(g([[cx + s * 26, cy + 4], [cx + s * 34, cy + 8]]), 2.6, F.hautL); return;
    }
    if (Z.auge === 'quell') {                                                                         // Schockgesicht: Augen quellen hervor
      const e0 = G([s * 42, cy + 6], 12);
      T.flaeche([ellipse(e0[0], e0[1], 36, 40)], { farbe: 0xfffcf4, kontur: 5.5 });
      T.linie([[e0[0] - s * 28, e0[1] + 14], [e0[0] - s * 16, e0[1] + 2]], 2.2, 0xd05a5a, { a: 0.6, e: 0.2 }); T.linie([[e0[0] + s * 26, e0[1] - 18], [e0[0] + s * 14, e0[1] - 6]], 2.2, 0xd05a5a, { a: 0.6, e: 0.2 });
      T.flaeche([ellipse(e0[0] - s * 3 + Z.blick[0] * 6, e0[1] + 2 + Z.blick[1] * 6, 5.2, 5.6)], { farbe: 0x0c0a10, kontur: 0 });
      T.flaeche([ellipse(e0[0] - s * 6, e0[1] + 6, 2, 2)], { farbe: 0xffffff, kontur: 0 });
      return;
    }
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: [F.iris, 0x3a2a38, 0x7a6478], haut: C.haut, gr: ek });
    T.linie(g([[cx - 20, cy - 21], [cx, cy - 27], [cx + 20, cy - 21]]), 2.4, F.hautS, { a: 0.3, e: 0.3 });          // Augenringe (dezent)
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.standard; const m = Z.mundAuf, strich = !!M.linie, falten = M.falten;
    if (M.schock) { schockMund(); return; }
    if (falten) for (const s of [-1, 1]) l([[s * 52, 68], [s * 58, 61], [s * 58, 50]], 4);
    l([[-10, 16 - m * 16], [1, 14 - m * 16], [11, 17 - m * 16]], 3, F.hautL);
    if (strich) { if (m < 0.06) { l(M.linie, 5); if (M.schief) l([[32, 52], [38, 57]], 3.6); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.6, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.8]) T.linie([G([t * b, oy + 16]), G([t * b * 0.94, uy - 5])], 2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-26, uy - 14], [0, uy + 13 + m * 6], [26, uy - 14], [0, uy - 28]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 9], [b * 0.55, oy - 11], [0, oy - 14], [-b * 0.55, oy - 11], [-b, o[0][1] - 9]], F.zahn);
    }
  }
  /** Schockmund: Kinnlade klappt nach unten (kinnlade 0..1, bei 1 bis zum Bauch); der Mund füllt den ganzen Kiefer. */
  function schockMund() {
    const kf = kiefer(), pu = [[0, -8 - kf], [18, -6 - kf * 0.95], [38, 8 - kf * 0.7], [54, 34 - kf * 0.3]];
    const ri = pu.slice().reverse().map(([u, v]) => [u * 0.7, v + 14]), li = ri.map(([u, v]) => [-u, v]);
    const bot = -8 - kf + 8;
    const r = T.flaeche([kurve([[-46, 56, 1], [-24, 52], [0, 50], [24, 52], [46, 56, 1], ...ri.slice(0, -1), [0, bot], ...li.slice(0, -1).reverse()]).map((p) => G(p))], { farbe: F.mund, kontur: 4.6 });
    const c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    c([[-26, bot - 10], [0, bot + 34 + Math.min(kf, 300) * 0.15], [26, bot - 10], [0, bot - 24]], F.zunge);
    c([[-48, 58], [48, 58], [44, 38], [22, 33], [0, 31], [-22, 33], [-44, 38]], F.zahn);
    T.linie([[-44, 40], [-22, 34], [0, 32], [22, 34], [44, 40]].map((p) => G(p)), 2.4, 0x8d8a96, { ref: r, a: 0.6, e: 0.6 });
  }

  // ---------- Goldener Stab ----------
  function stab() {
    const w = W.hand_R, up = dreh([0, 1], w.a), g0 = dreh([0, -32 * HG], w.a), gp = [w.p[0] + g0[0], w.p[1] + g0[1]];
    const S = (t, q = 0, e) => [gp[0] + up[0] * t - up[1] * q, gp[1] + up[1] * t + up[0] * q, e];
    const sh = T.form([kapsel(S(-760), S(540), 12, 12)], C.gold, { d: 6, kontur: 5.5, schraff: false });
    for (const t of [-700, -420, -180, 120, 330, 470]) { T.linie([S(t, -14), S(t, 14)], 4.4, F.goldS, { ref: sh, a: 1, e: 1 }); T.linie([S(t + 6, -12), S(t + 6, 12)], 2, F.goldH, { ref: sh, a: 1, e: 1 }); }
    T.linie([S(-740, -6), S(500, -6)], 3, F.goldH, { ref: sh, a: 0.4, e: 0.4 });
    const rp = S(588); T.form([ellipse(rp[0], rp[1], 46, 46)], C.gold, { d: 8, kontur: 5.5, schraff: false });
    T.flaeche([ellipse(rp[0], rp[1], 27, 27)], { farbe: 0xcfe0f0, kontur: 3 });
    for (const sgn of [-1, 1]) { const pl = [S(612, sgn * 44), S(650, sgn * 34), S(678, sgn * 12)]; T.linie(pl, 7, TINTE, { a: 1, e: 0.4 }); T.linie(pl, 3.6, F.gold, { a: 1, e: 0.4 }); }
    T.form([kurve([S(-760, -14, 1), S(-760, 14, 1), S(-790, 6), S(-800, 0), S(-790, -6)])], C.gold, { d: 4, kontur: 5, schraff: false });
  }
  /** Blitze aus der linken Hand (Bild rechts): Zickzack-Äste in Fingerrichtung, Stärke Z.blitz 0..1. */
  function blitze() {
    const w = W.hand_L, fd = dreh([0, -1], w.a), p0 = [w.p[0] + fd[0] * 150, w.p[1] + fd[1] * 150];
    for (const [k, len] of [[0, 760], [-1, 520], [1, 560], [-2, 360], [2, 340]]) {
      const d = dreh(fd, k * 0.34), n = [-d[1], d[0]], pts = [p0], L = len * Z.blitz;
      for (let i = 1; i <= 8; i++) { const o = (i % 2 ? 1 : -1) * (34 + 22 * Math.abs(Math.sin(k * 7.3 + i * 3.1))) * (i < 8 ? 1 : 0.1), q = [p0[0] + d[0] * L * i / 8 + n[0] * o, p0[1] + d[1] * L * i / 8 + n[1] * o]; pts.push(q); }
      for (const [bw, f] of [[26, TINTE], [18, 0xf2c84a], [10, F.blitz], [3.6, 0xffffff]]) for (let i = 0; i + 1 < pts.length; i++) T.linie([pts[i], [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2], pts[i + 1]], bw, f, { a: 1, e: 1 });
    }
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    if (Z.ring) trommelring();
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }
    koerper(); hosenVorn(); schaerpe();
    for (const X of lage('hinter')) arm(X);
    kopfVorn();
    for (const X of lage('vor')) { if (X === 'R' && Z.stab) stab(); arm(X); }
    if (Z.blitz > 0) blitze();
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'enel_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.laecheln; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; },
    /** Hand X zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const a = W['oberarm_' + X].p, [t1, t2] = ik(a, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    /** Fuß X (Knöchel) zum Punkt. */
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, MASSE.oberschenkel, MASSE.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); POSEN[n](fig, Z, K); return fig; },
  };
  return fig;
}


function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 905, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, stab: 1, blitz: 0, kinnlade: 0 });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };
const B = 84;
export const POSEN = {
  stehen(fig, Z, K) {                                                     // aufrecht, selbstsicher; Stab in der rechten Faust (Bild links)
    K.kopf.rotation.z = 0.03; K.brust.rotation.z = -0.02;
    fig.stelle('L', [100, B]).stelle('R', [-100, B]);
    fig.greife('R', [-214, 880], 0.0, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor';
    fig.greife('L', [206, 850], 0.06);
  },
  blitz_werfen(fig, Z, K) {                                               // linker Arm schleudert Blitze nach vorn oben (Bild rechts), Stab bleibt in der Rechten
    K.becken.position.set(10, 892, 0); K.becken.rotation.z = -0.03; K.bauch.rotation.z = -0.05; K.brust.rotation.z = -0.14; K.kopf.rotation.z = 0.1;
    fig.stelle('R', [-150, B]).stelle('L', [150, B]);
    fig.greife('R', [-232, 900], -0.1, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor';
    fig.greife('L', [470, 1500], null, { knick: -1 }); Z.hand.L = 'offen'; Z.arm.L = 'vor'; sanft(K, 'L'); Z.blitz = 1;
  },
  liegen_laessig(fig, Z, K) {                                             // lässig auf der Seite liegend, Kopf in die rechte Hand gestützt (obenliegender Arm), linker Arm ruht vor dem Körper, ohne Stab
    K.becken.position.set(-150, 150, 0); K.becken.rotation.z = -1.38; K.bauch.rotation.z = 0.2; K.brust.rotation.z = 0.3; K.hals.rotation.z = 0.3; K.kopf.rotation.z = 0.35;
    K.oberschenkel_L.rotation.z = 0.12; K.unterschenkel_L.rotation.z = 0.5; K.oberschenkel_R.rotation.z = 0.0; K.unterschenkel_R.rotation.z = -0.1;
    const kp = fig.ort('kopf').p;
    fig.greife('R', [kp[0] + 10, kp[1] - 100], 0.5, { knick: 1 }); Z.hand.R = 'locker'; Z.arm.R = 'hinter';
    fig.greife('L', [620, 110], 1.5, { knick: 1 }); Z.hand.L = 'locker'; Z.arm.L = 'hinter'; Z.stab = 0;
    Z.bein.L = 1;
  },
  staunen(fig, Z, K) {                                                    // zurückgezuckt (Schock): Oberkörper kippt nach hinten, Hand hoch
    K.becken.position.set(-12, 900, 0); K.brust.rotation.z = 0.2; K.hals.rotation.z = 0.1; K.kopf.rotation.z = -0.06;
    fig.stelle('R', [-130, B]).stelle('L', [150, B]);
    fig.greife('R', [-230, 880], 0.0, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor';
    fig.greife('L', [330, 1250], 0.9, { knick: 1 }); Z.hand.L = 'offen'; Z.arm.L = 'vor'; sanft(K, 'L');
  },
};
POSEN.liegen_laessig.luft = true;
