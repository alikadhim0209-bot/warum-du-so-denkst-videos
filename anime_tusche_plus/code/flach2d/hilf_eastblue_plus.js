// hilf_eastblue_plus.js – gemeinsamer Menschen-Baukasten der Gruppe „East Blue“ (24.12.2026) im Stil „Tusche Plus“.
// Abgeleitet aus dem Aufbau von figur_shanks_plus.js (nichts Vorhandenes geändert): eigenes Skelett je Figur (Maße), Vorwärtskinematik, Zwei-Knochen-IK,
// runde Gelenke (rohr), Hände mit Fingergliedern, Kopf mit Augen/Mund/Mimik. Jede Figur-Datei liefert nur eine Beschreibung S (Maße, Farben, Haken zum Zeichnen).
// KOORDINATEN: Kleidung wird im „Shanks-Bezugsrahmen“ geschrieben (Schulter x ±170, Hüfte y 884, Hals y 1368, Fuß y 84); c.R()/c.pre() rechnen auf die
// echten Maße der Figur um. Pixel-Maßstab: 849 px je Meter (Ruffy 1,74 m = 1479 px). Die Figur rechnet intern in ihren Einheiten; wurzel.scale = massstab * skala.
// Haken in S: hinten(c) · haarHinten(c) · beinKleid(c,s) · schuh(c,s,fp,r) · rumpfKleid(c) · vornSchulter(c) · kopfDetails(c,l,r) · haarVorn(c) · kopfAuf(c) · handNach(c,X,info) · extraZeichnen(c, phase)
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
export { rohr, kurve, TINTE, ellipse, locke };
export const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);
export const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const PX_JE_METER = 849;

/** Farbsatz aus einem Grundton ableiten (für form()) */
const mixc = (a, b, t) => { const c = (s) => [(a >> 16) & 255, (a >> 8) & 255, a & 255][s], d = (s) => [(b >> 16) & 255, (b >> 8) & 255, b & 255][s]; return (Math.round(c(0) + (d(0) - c(0)) * t) << 16) | (Math.round(c(1) + (d(1) - c(1)) * t) << 8) | Math.round(c(2) + (d(2) - c(2)) * t); };
export const satz = (h, o = {}) => ({ h, s: o.s ?? mixc(h, 0x10101c, 0.38), r: o.r ?? mixc(h, 0x3a3e66, 0.22), l: o.l ?? mixc(h, 0x000000, 0.62), g: o.g ?? mixc(h, 0xffffff, 0.5) });
export const mischen = mixc;

// Handformen (Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x), wie Shanks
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
  krallen: { fl: [[-19, -8], [-28, 22], [-30, 50], [-12, 62], [14, 62], [28, 46], [26, 14], [18, -8]],     // Finger leicht gekrümmt, gespreizt (Kuro)
    f: [[[21, 52], [30, 76], [34, 92], [33, 104]], [[7, 58], [11, 88], [12, 106], [10, 118]], [[-8, 57], [-12, 84], [-14, 102], [-15, 113]], [[-22, 50], [-31, 70], [-37, 83], [-41, 92]]],
    d: [[20, 12], [44, 30], [56, 54]] },
};
const FR = [9.4, 9.8, 9.3, 8.1];

// Münder (Kopf-Koordinaten, Kinn = 0)
export const MUND = {
  laecheln: { o: [[-43, 58, 1], [-22, 50], [0, 48], [22, 50], [43, 58, 1]], u: [[33, 40], [17, 32], [0, 30], [-17, 32], [-33, 40]], zahn: 'ganz', falten: 1 },
  lachen: { o: [[-48, 60, 1], [-26, 54], [0, 52], [26, 54], [48, 60, 1]], u: [[42, 30], [24, 4], [0, -2], [-24, 4], [-42, 30]], zahn: 'oben', kiefer: 12, falten: 1 },
  zu: { linie: [[-27, 44], [-9, 41], [10, 41], [27, 45]] },
  ernst: { linie: [[-25, 41], [0, 43], [25, 40]] },
  wut: { o: [[-38, 44, 1], [-19, 53], [0, 55], [19, 53], [38, 44, 1]], u: [[41, 25, 1], [19, 20], [0, 19], [-19, 20], [-41, 25, 1]], zahn: 'ganz' },
  traurig: { linie: [[-25, 37], [-9, 43], [9, 43], [25, 37]] },
  schreck: { o: [[-19, 46], [0, 55], [19, 46]], u: [[22, 24], [0, 9], [-22, 24]], kiefer: 8 },
  klein: { o: [[-21, 46, 1], [0, 47], [21, 46, 1]], u: [[14, 35], [0, 31], [-14, 35]] },
  hohn: { o: [[-40, 50, 1], [-20, 50], [2, 54], [24, 60], [46, 70, 1]], u: [[36, 38], [16, 28], [-2, 27], [-20, 32], [-34, 42]], zahn: 'ganz', falten: 1 },
};
export const GES = {
  laecheln: { mund: 'laecheln', auge: 'normal', offen: 0.74, zorn: 0, hoch: 0.15 }, lachen: { mund: 'lachen', auge: 'bogen', offen: 0.74, zorn: 0, hoch: 0.6 },
  neutral: { mund: 'zu', auge: 'normal', offen: 0.74, zorn: 0, hoch: 0 }, ernst: { mund: 'ernst', auge: 'normal', offen: 0.72, zorn: 0.7, hoch: -0.3 },
  wut: { mund: 'wut', auge: 'normal', offen: 0.8, zorn: 1.2, hoch: -0.45 }, traurig: { mund: 'traurig', auge: 'normal', offen: 0.62, zorn: -1, hoch: 0.25 },
  schreck: { mund: 'schreck', auge: 'normal', offen: 1.35, zorn: -0.4, hoch: 1 }, hohn: { mund: 'hohn', auge: 'normal', offen: 0.6, zorn: 0.55, hoch: -0.2 },
};

/** Standard-Maße: Vielfache des Shanks-Skeletts. bein, torso, arm = Längen; sw = Schulterbreite; hw = Hüftbreite; dik = Körperfülle (Hosenbein, Arm) */
export function skelettMasse(d) {
  const D = { bein: 1, torso: 1, arm: 1, sw: 1, hw: 1, dik: 1, ...d };
  const hip = 84 + 800 * D.bein;
  return { D, hip, MASSE: { oberarm: 250 * D.arm, unterarm: 232 * D.arm, oberschenkel: 406 * D.bein, unterschenkel: 394 * D.bein, knoechel: 84 }, kopfY: hip + 534 * D.torso, halsY: hip + 484 * D.torso };
}

export function baueMensch(stil, S, { x = 540, y = 230, massstab = 1, ...opt } = {}) {
  const { D, hip, MASSE, kopfY } = skelettMasse(S.dim || {});
  const KG = S.kopf.KG ?? 1.04;
  const skala = (PX_JE_METER * S.hoehe) / (kopfY + 232 * KG + (S.haarHoch ?? 30));
  const wurzel = new THREE.Group(); wurzel.name = S.name; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * skala);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => { const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0]; b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p; };
  const sY = hip + 438 * D.torso;
  kn('becken', null, [0, hip + 21]); kn('bauch', 'becken', [0, hip + 121 * D.torso]); kn('brust', 'bauch', [0, hip + 256 * D.torso]); kn('hals', 'brust', [0, hip + 484 * D.torso]); kn('kopf', 'hals', [0, kopfY]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', sx = 170 * D.sw, hx = 60 * D.hw;
    kn('oberarm_' + X, 'brust', [s * sx, sY]); kn('unterarm_' + X, 'oberarm_' + X, [s * sx, sY - MASSE.oberarm]); kn('hand_' + X, 'unterarm_' + X, [s * sx, sY - MASSE.oberarm - MASSE.unterarm]);
    kn('oberschenkel_' + X, 'becken', [s * hx, hip]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * hx, hip - MASSE.oberschenkel]); kn('fuss_' + X, 'unterschenkel_' + X, [s * hx, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {
    lid: 1, augeOffen: 0.74, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.15, zorn: 0 }, mund: 'laecheln', auge: 'normal',
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
    ...(S.zustand || {}), ...opt,
  };
  const F = S.F, C = S.C, MU = { ...MUND, ...(S.mund || {}) };
  let W = {};
  const fk = () => {
    W = {};
    const lauf = (n, p, a) => { const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z; W[n] = { p: P, a: A }; for (const ch of b.children) if (ch.isBone) lauf(ch.name, P, A); };
    lauf('becken', [0, 0], 0);
  };
  const an = (n, p) => { const w = W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  // Bezugsrahmen (Shanks) -> echte Maße
  const sm = (a, b, t) => { const q = Math.min(1, Math.max(0, (t - a) / (b - a))); return q * q * (3 - 2 * q); };
  const pre = ([px, py, e]) => {
    const yy = py >= 884 ? hip + (py - 884) * D.torso : 84 + (py - 84) * D.bein, xs = D.hw + (D.sw - D.hw) * sm(900, 1250, py);
    return [px * xs, yy, e];
  };
  const rumpf = (p) => {
    const t = Math.max(c.oben ? 0.5 : 0, Math.min(1, Math.max(0, (p[1] - (hip + 56)) / (220 * D.torso)))), a = an('becken', p), b = an('bauch', p), cc = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + cc[0] * w3, a[1] * w1 + b[1] * w2 + cc[1] * w3, p[2]];
  };
  const R = (l) => l.map((p) => rumpf(pre(p)));
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const entlang = (p, q, s, f = 1) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e];
  };
  const wx = (t) => Z.wind * 40 * t * t, wy = (t) => Z.windY * 30 * t * t;
  const c = { THREE, T, Z, K, W: () => W, F, C, D, hip, S, R, pre, sp, an, rumpf, entlang, wx, wy, dreh, kurve, ellipse, kapsel, rohr, TINTE, locke, MASSE, KG, skala };
  c.W = () => W;

  // ---------- Bein ----------
  const FS = S.fuss?.groesse ?? 1.14;
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X], dk = D.dik * (S.beinDick ?? 1);
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS, v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const fuss = kurve([[-20, 8], [19, 8], [27, -14], [50, -30], [78, -38], [92, -46], [94, -57], [80, -62], [20, -62], [-26, -62], [-33, -50], [-27, -22]].map(fp));
    if (S.beinHautSichtbar !== false) {
      const bn = rohr([h, k, f.p], [[0, 66 * dk], [0.36, 47 * dk], [0.5, 41 * dk], [0.56, 39 * dk], [0.67, 47 * dk], [0.81, 33 * dk], [0.94, 23.5 * dk], [1, 25 * dk]], 28, 0.2);
      const r = T.form([...bn.polys, fuss], C.haut, { d: 17 });
      c._bein = { r, fp, s, X, h, k, f };
    } else c._bein = { r: T.form([fuss], C.haut, { d: 12 }), fp, s, X, h, k, f };
    S.schuh?.(c, s, fp, c._bein.r);
  }
  const beinKleid = (s) => S.beinKleid?.(c, s);

  // ---------- Hand ----------
  const HG = S.handGr ?? 1.3;
  function hand(X, arm) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], cb = Z.handBiegung[X];
    const ab = Z.handAb?.[X] || 0, vx = ab ? dreh([0, -ab], w.a) : [0, 0], vy = ab ? 0.28 * ab : 0;
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0] - vx[0], w.p[1] + q[1] - vx[1] + vy, e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + cb * j * j * 2.2, b]));
    const HC = typeof S.handC === 'function' ? S.handC(c, X) : (S.handC ?? C.haut), hl = S.handLinie ?? F.hautL, nagel = S.nagel ?? F.nagel, glove = typeof S.handschuh === 'function' ? S.handschuh(c, X) : S.handschuh;
    const ref = T.form([...(ab ? [] : arm), kurve(H.fl.map(P))], HC, { d: 14 });
    const teil = (pl) => T.form(pl, HC, { kontur: 4.6, d: 5.5, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g * (S.fingerDick ?? 1), [bx, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (faust) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.6, hl, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.2, hl, { ref: fr });
        if (!glove) T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), nagel);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), HC.h);
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, hl);
      if (!faust && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, hl);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), HC.h);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, hl, { ref: dr });
    return { P, H, fi, g, w, s, faust };
  }

  // ---------- Arm ----------
  function arm(X) {
    if (S.armAus?.(c, X)) return;
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s), dk = D.dik * (S.armDick ?? 1);
    const A = S.arm ?? {}, fr = A.laenge ?? 1;                                            // fr: Ärmel-Länge (0 = ärmellos, 0.5 bis Ellbogen, 1 bis Handgelenk)
    const hs = [e[0] + (h[0] - e[0]) * 0.86, e[1] + (h[1] - e[1]) * 0.86];
    const info = {};
    if (fr < 0.99 || A.hautArm) {                                                                     // nackter Arm
      const b0 = rohr([a, e, h], [[0, 46 * dk], [0.3, 41 * dk], [0.5, 36 * dk], [0.57, 34 * dk], [0.75, 32 * dk], [0.92, 25 * dk], [1, 24 * dk]], 28, 0.3);
      const hh = hand(X, b0.polys); Object.assign(info, hh);
      if (S.armHaut) S.armHaut(c, X, b0);
    } else Object.assign(info, hand(X, [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 24, 23)]));
    if (fr > 0.05 && A.farbe) {
      const ende = fr >= 0.99 ? hs : fr > 0.5 ? [e[0] + (h[0] - e[0]) * (fr - 0.5) * 2 * 0.86, e[1] + (h[1] - e[1]) * (fr - 0.5) * 2 * 0.86] : null;
      const pts = ende ? [a, e, ende] : [a, [a[0] + (e[0] - a[0]) * fr * 2, a[1] + (e[1] - a[1]) * fr * 2]];
      const pw = (A.breite ?? 1) * dk, prof = ende ? [[0, 48], [0.12, 50], [0.3, 45], [0.5, 40], [0.57, 40], [0.72, 42], [0.9, 38], [1, 38]] : [[0, 48], [0.5, 46], [1, 44]];
      const b = rohr(pts, prof.map(([t, r]) => [t, r * pw]), 28, 0.3), r = T.form(b.polys, A.farbe, { d: 17 });
      const q = (v) => v * s;
      if (ende) for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 13], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 12],
        [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 11], [[b.an(0.36, q(-0.9)), b.an(0.4, q(-0.4))], 9], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 10]]) T.falte(r, l, w, A.farbe);
      else for (const [l, w] of [[[b.an(0.4, q(0.9)), b.an(0.5, q(0.3)), b.an(0.6, q(0.1))], 11], [[b.an(0.7, q(-0.9)), b.an(0.75, q(-0.3))], 8]]) T.falte(r, l, w, A.farbe);
      if (A.manschette && ende) {
        const bd = T.form([kurve([U(0.8, -41 * dk, 1), U(0.8, 41 * dk, 1), U(0.875, 38 * dk, 1), U(0.875, -38 * dk, 1)])], A.manschette, { d: 9, kontur: 5.5, schraff: false });
        T.linie([U(0.815, -36 * dk), U(0.82, 0), U(0.815, 36 * dk)], 2.4, A.manschette.l, { ref: bd, a: 0.8, e: 0.8 });
      }
      A.zusatz?.(c, X, { b, U, s, a, e, h, ende, entlang, r });
    }
    S.handNach?.(c, X, info);
  }
  function achsel(s) {
    const A = S.arm ?? {};
    if (!A.farbe || (A.laenge ?? 1) < 0.05 || S.achselAus) return;
    const r = T.flaeche([kurve(R([[s * 104, 1366], [s * 150, 1356], [s * 156, 1262], [s * 136, 1236], [s * 108, 1262]]))], { farbe: A.farbe.h, kontur: 0 });
    T.falte(r, R([[s * 150, 1280], [s * 132, 1262], [s * 118, 1236]]), 9, A.farbe);
  }

  // ---------- Rumpf (nackte Haut: Hals und Brust) ----------
  function koerper() {
    const tx = S.torsoX ?? 1;
    const h = [[43, 1442], [45, 1404], [74, 1386], [112 * tx, 1374], [112 * tx, 1300], [62 * tx, 1200], [0, 1116]];
    const r = T.form([kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse()]))], C.haut, { d: 20 }), k = W.kopf;
    const ks = kurve([[-80, 60], [-66, 6], [-38, -30], [0, -44], [42, -36], [78, 0], [88, 60]]).map(([u, v]) => { const q = dreh([u * KG, v * KG], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);
    T.clip(r, ab(0), F.hautS); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), F.hautS);
    c._koerperRef = r;
    S.koerperHaut?.(c, r);
  }

  // ---------- Kopf ----------
  const KS = S.kopf;
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
    Object.assign(c, { P, G, H, si });
  }
  c.si = 0;
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  c.straehne = straehne;
  function kopfHinten() { S.haarHinten?.(c); }
  function kopfVorn() {
    if (!KS.ohrenAus) for (const s of [-1, 1]) {
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o(KS.ohr ?? [[72, 132], [87, 142], [98, 132], [96, 108], [85, 90], [74, 92]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[79, 130], [90, 130], [89, 110], [81, 102]]), 3, F.hautL, { ref: r });
      if (S.ohrNach) S.ohrNach(c, s, o);
    }
    const kf = Z.mundAuf * 12 + (MU[Z.mund]?.kiefer ?? 0);
    const um = KS.um.map(([u, v]) => [u, v < 40 ? v - kf * (1 - v / 40 * 0.3) : v]);
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    Object.assign(c, { gesichtRef: r, l, kf });
    T.clip(r, kurve(((KS.stirnSchatten) ?? [[-100, 160, 1], [-56, 178], [0, 172], [56, 180], [100, 166, 1], [100, 250, 1], [-100, 250, 1]]).map(H)), F.hautS);
    l([[-74, 96], [-66, 60], [-52, 34]], 5, F.hautS, { a: 0.2, e: 0.2 });
    S.kopfVorAugen?.(c, l, r);
    for (const s of [-1, 1]) auge(s);
    S.kopfDetails?.(c, l, r);
    mundZeichnen(l);
    S.haarVorn?.(c);
    S.kopfAuf?.(c);
  }
  function auge(s) {
    const E = KS.auge ?? {}, cx = s * (E.x ?? 36), cy = E.y ?? 118, ek = E.ek ?? 0.8, { hoch, zorn } = Z.braue, by = cy + (E.braueAb ?? 26) + hoch * 9, zn = zorn * 9, g = (q) => q.map((p) => G(p));
    if (!E.braueAus) T.linie(g([[cx - s * 25, by - zn - 3], [cx - s * 5, by + 4 - zn * 0.3], [cx + s * 26, by - 2 + zn * 0.5]]), E.braueB ?? 8.5, E.braueF ?? F.braue, { a: 0.8, e: 0.15 });
    if (Z.auge === 'bogen') {
      T.linie(g([[cx - 24, cy - 4], [cx - 13, cy + 7], [cx, cy + 10], [cx + 13, cy + 7], [cx + 24, cy - 4]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      T.linie(g([[cx + s * 26, cy + 4], [cx + s * 34, cy + 8]]), 2.6, F.hautL); return;
    }
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: E.iris ?? [0x1c1210, 0x4a2f22, 0x8a5e44], haut: C.haut, gr: ek });
  }
  function mundZeichnen(l) {
    let M = MU[Z.mund] ?? MU.laecheln; const m = Z.mundAuf, strich = !!M.linie, falten = M.falten && !KS.keineLachfalten;
    if (falten) for (const s of [-1, 1]) l([[s * 54, 68], [s * 61, 61], [s * 61, 50]], 4);
    l([[-10, 16 - m * 16], [1, 14 - m * 16], [11, 17 - m * 16]], 3, F.hautL);
    if (strich) { if (m < 0.06) { l(M.linie, KS.lippeB ?? 5, KS.lippeF ?? TINTE); return; } M = MU.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), cc = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.6, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      if (KS.spitzeZaehne) for (let k = -3; k <= 3; k++) { const t = k / 3.4, x0 = t * b, yt = oy + 4 - t * t * 4; T.flaeche([[G([x0 - 7, yt]), G([x0, yt - 22]), G([x0 + 7, yt])]], { farbe: F.zahn, kontur: 2 }); }
      else for (const t of [-0.8, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.8]) T.linie([G([t * b, oy + 16]), G([t * b * 0.94, uy - 5])], 2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      cc([[-26, uy - 14], [0, uy + 13 + m * 6], [26, uy - 14], [0, uy - 28]], F.zunge);
      if (M.zahn) cc([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 9], [b * 0.55, oy - 11], [0, oy - 14], [-b * 0.55, oy - 11], [-b, o[0][1] - 9]], F.zahn);
    }
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    const teil = S.teilbar && Z.teilen > 0, bauchY0 = K.bauch.position.y;
    c.oben = false;
    if (teil) { S.huefte?.(c); for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); beinKleid(s); } S.schnitt?.(c, 'unten'); K.bauch.position.y = bauchY0 + Z.teilen * (S.teilHub ?? 150); fk(); kopfLage(); c.oben = true; }
    S.hinten?.(c);
    kopfHinten();
    if (!teil) { S.huefte?.(c); for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); beinKleid(s); } }
    koerper(); S.rumpfKleid?.(c);
    if (teil) S.schnitt?.(c, 'oben');
    for (const X of lage('hinter')) { arm(X); achsel(X === 'L' ? 1 : -1); }
    S.vornSchulter?.(c);
    kopfVorn();
    for (const X of lage('vor')) { arm(X); achsel(X === 'L' ? 1 : -1); S.vornArm?.(c, X); }
    S.ganzVorn?.(c);
    if (teil) { K.bauch.position.y = bauchY0; c.oben = false; }
    T.ende();
  }

  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: S.name + '_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE, skala, einheitenProMeter: PX_JE_METER / skala,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = (S.ges && S.ges[n]) || GES[n] || GES.laecheln; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; },
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const a = W['oberarm_' + X].p, [t1, t2] = ik(a, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, MASSE.oberschenkel, MASSE.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; }, hueftHoehe: hip,
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { for (const k in K) K[k].rotation.z = 0; K.becken.position.set(0, hip + 21, 0);
      Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, handAb: { L: 0, R: 0 }, teilen: 0, ...(S.nullZustand || {}) });
      S.POSEN[n](fig, Z, K, c); return fig; },
    ctx: c,
  };
  c.fig = fig; c.hipY = hip;
  return fig;
}
/** Handgelenk unter der Gelenkgrenze halten */
export const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };
export const B = 84;

/** Hosenbein (Kleidung): o = { farbe: Farbsatz, weite: 1, ende: 0.985 (Länge bis Knöchel; 0.55 = kurz), umschlag: Farbsatz|null, zusatz(c,Q,r,s) }. Gilt für beide Beine. */
export function hose(c, s, o = {}) {
  const { T, W } = c, w = c.W(), X = s > 0 ? 'L' : 'R', Q = entlangF(w['oberschenkel_' + X].p, w['unterschenkel_' + X].p, w['fuss_' + X].p, s), dk = c.D.dik * (o.weite ?? 1), m = o.ende ?? 0.985, ww = c.Z.wind * 6 * s;
  const fin = (o.fin ?? 40) * dk, pr = [[0, 52 * dk], [0.35, 66 * dk], [0.5, (o.knie ?? 50) * dk], [1, fin]];
  const br = (t) => { let i = 0; while (i < pr.length - 2 && t > pr[i + 1][0]) i++; const q = Math.min(1, Math.max(0, (t - pr[i][0]) / (pr[i + 1][0] - pr[i][0]))); return pr[i][1] + (pr[i + 1][1] - pr[i][1]) * q * q * (3 - 2 * q); };
  const aus = [Q(-0.14, 52 * dk, 1), Q(0.05, 63 * dk), Q(0.3 * m, br(0.3 * m)), Q(m * 0.7, br(0.7 * m) + ww), Q(m, br(m) + ww, 1)];
  const inn = [Q(m, -br(m) * 0.9 + ww, 1), Q(m * 0.6, -br(0.6 * m) * 0.86), Q(m * 0.3, -br(0.3 * m) * 0.8), Q(0.1, -48 * dk, 1), Q(-0.14, -40 * dk, 1)];
  const r = T.form([kurve([...aus, ...inn])], o.farbe, { d: 20 });
  const lw = o.farbe;
  for (const [l, b] of [[[Q(0.16, -44 * dk), Q(0.24, -18 * dk), Q(0.26, 8 * dk)], 4], [[Q(0.24, -46 * dk), Q(0.34, -26 * dk), Q(0.37, -8 * dk)], 3.4], [[Q(0.46, 60 * dk), Q(0.52, 38 * dk), Q(0.51, 16 * dk)], 3.6],
    [[Q(m * 0.62, -50 * dk), Q(m * 0.7, -28 * dk), Q(m * 0.68, 0)], 3.6]]) T.falte(r, l, b * 3, lw);
  T.linie([Q(0.02, 54 * dk), Q(0.4, 56 * dk), Q(m * 0.8, 56 * dk + ww)], 2.4, lw.l, { ref: r, a: 0.8, e: 0.8 });
  if (s < 0) T.linie([Q(0.22, 40 * dk), Q(0.4, 44 * dk), Q(0.56, 42 * dk)], 6, lw.g, { ref: r });
  if (o.bügel !== false && !o.ohneBuegel) T.linie([Q(0.08, 0), Q(0.5, 2 * dk), Q(m - 0.02, 0)], 2.2, lw.l, { ref: r, a: 0.5, e: 0.5 });
  if (o.umschlag) { const u = o.umschlag, a1 = Q(m - 0.1, -br(m) * 0.9, 1), a2 = Q(m - 0.1, br(m), 1), b2 = Q(m + 0.01, br(m) + 2, 1), b1 = Q(m + 0.01, -br(m) * 0.9, 1); T.form([kurve([a1, a2, b2, b1])], u, { d: 8, kontur: 5, schraff: false }); }
  o.zusatz?.(c, Q, r, s);
  return { Q, r };
}
/** Q-Koordinaten entlang Oberschenkel/Unterschenkel bis zum Knöchel: t −0.14..1.0 über Hüfte→Knie→Fuß als Gerade Hüfte→Knöchel (wie Shanks) */
function entlangF(p, q, fp, s) {
  const e = fp, l = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1, u = [(e[0] - p[0]) / l, (e[1] - p[1]) / l];
  const gerade = (t, w, ex) => [p[0] + u[0] * l * t - u[1] * s * w * 1.16, p[1] + u[1] * l * t + u[0] * s * w * 1.16, ex];
  return (t, w, ex) => {
    // Knick am Knie: Punkt liegt auf der echten Knochenkette
    const a = p, b = q, cc = fp, l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(cc[0] - b[0], cc[1] - b[1]), L = l1 + l2, d = t * L;
    let pt, dir;
    if (d <= l1) { const k = d / l1; pt = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; dir = [(b[0] - a[0]) / l1, (b[1] - a[1]) / l1]; }
    else { const k = Math.min(1.2, (d - l1) / l2); pt = [b[0] + (cc[0] - b[0]) * k, b[1] + (cc[1] - b[1]) * k]; dir = [(cc[0] - b[0]) / l2, (cc[1] - b[1]) / l2]; }
    if (d < 0) { pt = [a[0] + dir0(a, b)[0] * d, a[1] + dir0(a, b)[1] * d]; dir = dir0(a, b); }
    void gerade; return [pt[0] - dir[1] * s * w * 1.16, pt[1] + dir[0] * s * w * 1.16, ex];
  };
}
const dir0 = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

/** Geschlossener Schuh/Stiefel. o = { farbe, sohle, schaft: 0 (Halbschuh) .. 0.5 (Stiefel), spitze: 0, absatz: 8, glanz: true } */
export function schuh(c, s, fp, r, o = {}) {
  const { T } = c, X = s > 0 ? 'L' : 'R', w = c.W(), k = w['unterschenkel_' + X].p, f = w['fuss_' + X].p, sch = o.schaft ?? 0, sp = o.spitze ?? 0, ab = o.absatz ?? 8;
  const kappe = kurve([[-36, 16], [24, 18], [38, -2], [60, -22], [92 + sp, -38], [104 + sp, -52], [100 + sp, -68, 1], [-38, -72, 1], [-44, -44]].map(fp));
  const sohle = kurve([[-40, -56], [-38, -72 - ab * 0], [100 + sp, -72], [108 + sp, -64], [104 + sp, -56]].map(fp));
  T.form([kappe], o.farbe, { d: 12, kontur: 6.5 });
  if (sch > 0.01) {
    const Q = entlangF(w['oberschenkel_' + X].p, k, f, s), tt = 1 - sch;
    const sr = T.form([kurve([Q(tt, -30, 1), Q(tt, 30, 1), Q(1.0, 30, 1), Q(1.0, -30, 1)])], o.farbe, { d: 10, kontur: 6 });
    T.linie([Q(tt + 0.02, -28), Q(tt + 0.02, 28)], 3, o.farbe.g, { ref: sr, a: 0.6, e: 0.6 });
  }
  T.form([sohle], o.sohle ?? satz(0x201a18), { d: 4, kontur: 5, schraff: false });
  if (o.glanz !== false) T.linie([[8, -10], [40, -26], [74, -38]].map(fp), 4, o.farbe.g, { a: 0.4, e: 0.2 });
  T.linie([[22, 14], [30, -8], [50, -22]].map(fp), 2.6, o.farbe.l, { a: 0.7, e: 0.7 });          // Schnürung/Naht
}

/** Hüftfüllung: schließt die Lücke zwischen den Hosenbeinen (Bezugsrahmen Shanks). farbe = Farbsatz */
export function huefteFuellen(c, farbe, o = {}) {
  const { T, R } = c, w = o.breit ?? 124;
  const BUND = [[-w + 8, 960, 1], [0, 950], [w - 8, 960, 1], [w, 908], [w + 4, 870], [w - 50, 800], [16, 770], [0, 760], [-16, 770], [-w + 50, 800], [-w - 4, 870], [-w, 908]];
  return T.flaeche([kurve(R(BUND))], { farbe: farbe.h, kontur: 0 });
}

/** Strohhut wie bei Ruffy (gelb, rotes Band) – für gehaltene Hüte. N bildet Hut-Koordinaten ab (Unterkante der Krone mittig = [0, 165]). */
export function strohhut(c, N) {
  const { T } = c, n = (q) => q.map(N), Hc = satz(0xf2cd5e, { s: 0xc48d2e, r: 0xdcae45, l: 0x6a4412, g: 0xfbe9a6 }), Bc = satz(0xc9222b, { s: 0x861420, r: 0xa81b25, l: 0x560b12, g: 0xf0726a });
  const unten = [[-206, 194], [-150, 170], [-80, 152], [0, 146], [80, 152], [150, 170], [206, 194]], hS = { schraffFarbe: 0x6a4412 };
  T.flaeche([kurve(n([...unten.map(([u, v]) => [u * 0.985, v - 6]), [120, 206], [0, 212], [-120, 206]]))], { farbe: 0x8f6220, kontur: 6.5 });
  const r = T.form([kurve(n([...unten.map(([u, v]) => [u, v + 5]), [186, 212], [120, 226], [0, 233], [-120, 226], [-186, 212]]))], Hc, { d: 10, kontur: 5, ...hS });
  const g = (t, k) => N([t * 200 * k, 190 - (1 - t * t) * 34 * k + (1 - k) * 8 + 4]);
  for (const k of [0.94, 0.86, 0.77, 0.68]) T.linie(Array.from({ length: 13 }, (_, i) => g(-1 + i / 6, k)), 2.4, 0xa8742a, { ref: r, a: 0.7, e: 0.7 });
  for (let i = -15; i <= 15; i++) for (const [a, b] of i % 2 ? [[1, 0.94], [0.86, 0.77]] : [[0.94, 0.86], [0.77, 0.68]]) T.linie([g(i / 15.5, a), g(i / 15.5, b)], 2.2, 0xa8742a, { ref: r });
  const cr = T.form([kurve(n([[-101, 184, 1], [-104, 226], [-95, 276], [-62, 314], [0, 328], [62, 314], [95, 276], [104, 226], [101, 184, 1], [54, 170], [0, 165], [-54, 170]]))], Hc, { d: 20, ...hS });
  for (const [y0, b] of [[238, 104], [262, 100], [286, 88]]) for (let i = -10; i <= 10; i++) { const t = i / 10.5; T.linie([N([t * b, y0 + 2]), N([t * b * 0.97, y0 + 14])], 2, 0xa8742a, { ref: cr }); }
  T.linie(n([[-86, 262], [-72, 292], [-42, 312]]), 9, 0xfbe9a6, { ref: cr });
  const br = T.form([kurve(n([[-101, 184, 1], [-104, 224, 1], [-56, 212], [0, 207], [56, 212], [104, 224, 1], [101, 184, 1], [54, 170], [0, 165], [-54, 170]]))], Bc, { d: 14, kontur: 5 });
  T.linie(n([[-90, 206], [-50, 196], [-14, 193]]), 5, 0xf0726a, { ref: br });
}
