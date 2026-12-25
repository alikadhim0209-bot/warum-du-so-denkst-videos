// hilf_neuewelt_plus.js – gemeinsamer Unterbau für die Figuren der Gruppe „neuewelt“ (Jinbe, Doflamingo, Law, Katakuri, Big Mom, Kaido), 24.12.2026.
// Gleicher Zeichner (tusche_plus.js) und gleiche Knochen-/Gelenk-Technik wie figur_ruffy_plus.js / figur_shanks_plus.js, aber alles aus Zahlen (cfg) gebaut:
// eigene Knochenlängen, Breiten, Hand-/Fußgröße, Kopfgröße je Figur. Entworfen wird in „Entwurfs-Einheiten“ (Shanks-Maß, 1,99 m ≈ 1700); cfg.groesse
// rechnet auf den echten Pixel-Maßstab um (Ruffy 1,74 m = 1479 px, also 850 px je Meter). massstab = 1 heißt echte Größe, kleinere Werte = Film-Maßstab.
// Vorhandene Dateien wurden nicht geändert.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
export { THREE, Tusche, rohr, kurve, TINTE, locke, ellipse };
export const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);
export const mix = (a, b, t) => a + (b - a) * t;
export const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
export const NAGEL = 0xfbdcc4;
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
const FR = [9.4, 9.8, 9.3, 8.1];
// Handformen: Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x (wie Ruffy/Shanks). f: 4 × [Ansatz, Gelenk 1, Gelenk 2, Spitze], Zeigefinger zuerst
export const HAND = {
  locker: { fl: [[-19, -8], [-27, 22], [-28, 50], [-12, 62], [14, 62], [27, 46], [25, 14], [18, -8]],
    f: [[[19, 52], [22, 76], [18, 92], [11, 103]], [[6, 57], [7, 84], [3, 101], [-4, 112]], [[-7, 56], [-8, 80], [-12, 96], [-18, 106]], [[-20, 50], [-23, 69], [-26, 81], [-30, 89]]],
    d: [[20, 14], [38, 36], [38, 62]] },
  offen: { fl: [[-19, -8], [-29, 22], [-30, 50], [-12, 62], [14, 62], [29, 46], [26, 14], [18, -8]],
    f: [[[21, 52], [33, 80], [39, 98], [43, 112]], [[7, 58], [11, 90], [13, 109], [14, 124]], [[-8, 57], [-12, 86], [-15, 104], [-18, 118]], [[-22, 50], [-33, 72], [-39, 86], [-44, 97]]],
    d: [[20, 12], [48, 28], [66, 48]] },
  faust: { fl: [[-20, -8], [-31, 16], [-33, 40], [-26, 56], [0, 61], [25, 57], [32, 40], [29, 14], [19, -8]],
    f: [[[21, 44], [22, 58], [21, 64], [20, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-7, 47], [-8, 61], [-8, 67], [-8, 62]], [[-21, 42], [-23, 54], [-23, 60], [-22, 55]]],
    d: [[26, 12], [38, 30], [30, 50]] },
  krallen: { fl: [[-19, -8], [-29, 22], [-30, 50], [-12, 62], [14, 62], [29, 46], [26, 14], [18, -8]],   // gekrümmte Finger (Fäden spinnen)
    f: [[[21, 52], [30, 76], [26, 94], [14, 98]], [[7, 58], [12, 88], [8, 106], [-4, 108]], [[-8, 57], [-9, 84], [-16, 100], [-28, 100]], [[-22, 50], [-28, 70], [-36, 82], [-46, 82]]],
    d: [[20, 12], [44, 26], [58, 46]] },
};

/** Baut Skelett, Zeichner und alle gemeinsamen Zeichenteile. Rückgabe E: die Figur braucht nur noch E.setzeZeichne(fn) und E.fig. */
export function baueFigur(stil, { x = 540, y = 230, massstab = 1 } = {}, cfg) {
  const { F, C } = cfg, GR = Object.assign({}, GRENZEN, cfg.grenzen ?? {});
  const wurzel = new THREE.Group(); wurzel.name = cfg.name; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * cfg.groesse);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => { const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0]; b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p; };
  const sk = cfg.sk, A = cfg.arm, B = cfg.bein;
  kn('becken', null, [0, sk.becken]); kn('bauch', 'becken', [0, sk.bauch]); kn('brust', 'bauch', [0, sk.brust]); kn('hals', 'brust', [0, sk.hals]); kn('kopf', 'hals', [0, sk.kopf]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * A.x, A.sy]); kn('unterarm_' + X, 'oberarm_' + X, [s * A.x, A.ey]); kn('hand_' + X, 'unterarm_' + X, [s * A.x, A.hy]);
    kn('oberschenkel_' + X, 'becken', [s * B.x, B.hy]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * B.x, B.ky]); kn('fuss_' + X, 'unterschenkel_' + X, [s * B.x, B.fy]);
  }
  const MASSE = { oberarm: A.sy - A.ey, unterarm: A.ey - A.hy, oberschenkel: B.hy - B.ky, unterschenkel: B.ky - B.fy };
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = Object.assign({
    lid: 1, augeOffen: 0.74, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0, zorn: 0 }, mund: 'neutral', auge: 'normal',
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 },
    handBiegung: { L: 0, R: 0 }, atem: 0,
  }, cfg.zustand ?? {});
  const W = {}, kl = { P: null, G: null, H: null, si: 0 };
  const fk = () => {
    for (const k in W) delete W[k];
    const lauf = (n, p, a) => { const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], Aw = a + b.rotation.z; W[n] = { p: P, a: Aw }; for (const c of b.children) if (c.isBone) lauf(c.name, P, Aw); };
    lauf('becken', [0, 0], 0);
  };
  const an = (n, p) => { const w = W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  const [rt0, rtS] = cfg.rumpfT;
  const rumpf = (p) => {                                              // Rumpf-Haut: weich zwischen Becken, Bauch und Brust
    const t = Math.min(1, Math.max(0, (p[1] - rt0) / rtS)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const entlang = (p, q, s, f = 1) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e];
  };
  /** Teilstück eines Gliederpfads (Punkte), t0..t1 als Anteil der Gesamtlänge; Zwischenknicke bleiben erhalten. */
  const pfad = (pts, t0 = 0, t1 = 1) => {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = L[L.length - 1], at = (d) => { let i = 1; while (i < pts.length - 1 && L[i] < d) i++; const q = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q]; };
    const r = [at(t0 * tot)]; for (let i = 1; i < pts.length - 1; i++) if (L[i] > t0 * tot + 1 && L[i] < t1 * tot - 1) r.push(pts[i]); r.push(at(t1 * tot)); return r;
  };
  const armPfad = (X) => [W['oberarm_' + X].p, W['unterarm_' + X].p, W['hand_' + X].p];
  const beinPfad = (s) => { const X = s > 0 ? 'L' : 'R'; return [W['oberschenkel_' + X].p, W['unterschenkel_' + X].p, W['fuss_' + X].p]; };
  /** Hülle (Ärmel, Hosenbein, Stiefelschaft …) um ein Teilstück eines Pfads. w = [[t, Radius], …] über das Teilstück. */
  const huelle = (pts, t0, t1, w, Cs, o = {}) => { const b = rohr(pfad(pts, t0, t1), w, 28, o.rund ?? 0.25); const ref = T.form(b.polys, Cs, { d: o.d ?? 15, kontur: o.kontur ?? 7, schraff: o.schraff ?? true }); return { ref, an: b.an, polys: b.polys }; };

  // ---------- Hand ----------
  function hand(X, arm, armLinien, o = {}) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = cfg.hg * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X], Cs = o.haut ?? C.haut, hl = o.hautL ?? F.hautL, nagel = o.nagel ?? NAGEL;
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], Cs, { d: 14 });
    if (armLinien) armLinien(ref);
    if (cfg.handHinter) cfg.handHinter({ P, fi, ref, g, faust, X, el });
    const teil = (pl) => T.form(pl, Cs, { kontur: 4.6, d: 5.5, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g * (o.finger ?? 1), [bx, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (faust) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.6, hl, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.2, hl, { ref: fr });
        if (!o.krallen) T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), nagel); else T.clip(fr, el([f[3][0], f[3][1] + 1], 4, 7), o.krallenF ?? 0x2a2630);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), Cs.h);
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, hl);
      if (!faust && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, hl);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), Cs.h);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, hl, { ref: dr });
    if (cfg.handDeko) cfg.handDeko({ P, fi, ref, g, faust, X, el, H, teil });
    return { ref, P, g };
  }

  // ---------- Arm (Haut) ----------
  function arm(X, o = {}) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, aw = (o.aw ?? cfg.aw);
    const prof = (o.profil ?? cfg.armW).map(([t, r]) => [t, r * aw]), O = entlang(a, e, s, aw), U = entlang(e, h, s, aw), Cs = o.haut ?? C.haut, hl = o.hautL ?? F.hautL;
    const bn = rohr([a, e, h], prof, 28, 0.3);
    return hand(X, bn.polys, (r) => {
      const l = (p, w, f = hl) => T.linie(p, w, f, { ref: r });
      if (o.muskel !== false) {
        l([O(0.1, 22), O(0.3, 22), O(0.47, 8)], 3.6); l([O(0.47, 8), O(0.4, -6), O(0.26, -16)], 3);
        l([O(0.56, -26), O(0.74, -15), O(0.86, -20)], 3.4); l([O(0.58, 22), O(0.72, 17), O(0.86, 18)], 2.8);
        l([U(0.02, -12), U(0.05, 0), U(0.03, 12)], 3); l([U(0.08, 14), U(0.3, 12), U(0.56, 2)], 3); l([U(0.62, -4), U(0.8, -3), U(0.92, -4)], 2.2);
        l([O(0.06, 14), O(0.16, 26), O(0.28, 27)], 7, Cs.g);
      }
      if (o.deko) o.deko(r, { O, U, an: bn.an, s });
    }, o);
  }

  // ---------- Bein (Haut) und Fuß ----------
  const fussP = (s, X) => { const f = W['fuss_' + X], bl = Z.fuss[X]; return ([u, v, e]) => { const q = dreh([u * s * bl * cfg.fs, v * cfg.fs], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; }; };
  /** Nackter Fuß (typ 'barfuss' | 'sandale' | 'schwimm' | 'keine'); gibt { ref, fp, Q } zurück. */
  function bein(s, o = {}) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], fp = fussP(s, X), bw = o.bw ?? cfg.bw, Cs = o.haut ?? C.haut, hl = o.hautL ?? F.hautL, typ = o.fuss ?? 'barfuss';
    const fuss = kurve([[-20, 8], [19, 8], [27, -14], [50, -30], [78, -38], [92, -46], [94, -57], [80, -62], [20, -62], [-26, -62], [-33, -50], [-27, -22]].map(fp));
    if (typ === 'sandale') T.form([kurve([[-37, -56], [-20, -60], [30, -59], [96, -56], [101, -64], [94, -72, 1], [-32, -72, 1], [-39, -66]].map(fp))], o.sohle ?? C.sand, { d: 6, schraff: false, kontur: 6 });
    const prof = (o.profil ?? cfg.beinW).map(([t, r]) => [t, r * bw]);
    const bn = rohr([h, k, f.p], prof, 28, 0.2), r = T.form(typ === 'keine' ? bn.polys : [...bn.polys, fuss], Cs, { d: 17 });
    if (typ !== 'keine') {
      if (typ === 'schwimm') {                                                                          // Schwimmhäute zwischen den Zehen
        for (const [a, b] of [[[84, -49], [70, -45]], [[70, -45], [59, -41]], [[59, -41], [49, -37]]]) T.clip(r, kurve([a, b, [b[0] - 6, b[1] - 12], [a[0] + 8, a[1] - 14]].map(fp)), o.haut2 ?? Cs.r);
        for (const [u, v] of [[93, -55], [78, -55], [64, -50], [52, -45]]) T.linie([[u - 18, v + 10], [u, v]].map(fp), 2.2, hl, { ref: r, a: 0.5, e: 0.5 });
      }
      for (const [u, v, a, b] of [[84, -49, 13, 11], [70, -45, 8, 8], [59, -41, 7, 7], [49, -37, 6.5, 6.5]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 3, hl, { ref: r });
      T.clip(r, ellipse(...fp([89, -47]).slice(0, 2), 7, 6), o.nagel ?? NAGEL);
    }
    if (typ === 'sandale') for (const l of [[[60, -34], [44, -46], [18, -60]], [[62, -34], [34, -22], [2, -30], [-26, -52]]]) {
      T.linie(l.map(fp), 15, TINTE, { ref: r, a: 0.7, e: 0.8 }); T.linie(l.map(fp), 9, (o.riemen ?? F.sand), { ref: r, a: 0.7, e: 0.8 });
    }
    const Q = entlang(k, f.p, s, cfg.beinMuskelF ?? 1.16);
    if (o.muskel !== false) {
      T.linie([Q(0.03, -16), Q(0.07, -4), Q(0.05, 14)], 3.4, hl, { ref: r }); T.linie([Q(0.2, 16), Q(0.36, 22), Q(0.52, 14)], 3, hl, { ref: r });
      T.linie([Q(0.2, -20), Q(0.5, -8), Q(0.85, -6)], 2.4, hl, { ref: r }); T.linie([Q(0.97, 6), Q(1.0, 13), Q(1.03, 8)], 2.8, hl, { ref: r });
    }
    return { ref: r, fp, Q, bn };
  }
  /** Schuh/Stiefel über dem Fuß. typ: 'halb' | 'spitz' | 'stiefel' | 'pump' | 'geta'; hoch = Anteil des Unterschenkels (nur Stiefel). */
  function schuh(s, Cs, { typ = 'halb', hoch = 0.5, sohle = 0x1b1820, weit = 1, kontur = 6.5 } = {}) {
    const X = s > 0 ? 'L' : 'R', k = W['unterschenkel_' + X].p, f = W['fuss_' + X], fp = fussP(s, X);
    const sp0 = { halb: [[-38, -4], [24, 2], [48, -16], [84, -32], [108, -48], [112, -66], [100, -76, 1], [-38, -76, 1], [-46, -60]],
      spitz: [[-36, -4], [24, 2], [50, -14], [96, -28], [140, -52], [150, -72, 1], [100, -80, 1], [-36, -80, 1], [-44, -58]],
      stiefel: [[-42, 8], [26, 10], [50, -12], [88, -30], [116, -46], [122, -68], [108, -80, 1], [-40, -80, 1], [-50, -56]],
      pump: [[-34, -6], [24, 2], [54, -18], [92, -34], [112, -52], [112, -64], [60, -62], [-6, -52], [-32, -64]] }[typ === 'geta' ? 'halb' : typ] ?? [];
    const polys = [kurve(sp0.map(fp))];
    if (typ === 'stiefel') {
      const Q = entlang(k, f.p, s, cfg.beinMuskelF ?? 1.16), r0 = (cfg.beinW.at(-1)[1] ?? 25) * cfg.bw;
      polys.push(kurve([Q(1 - hoch, -r0 * 1.7 * weit, 1), Q(1 - hoch, r0 * 1.7 * weit, 1), Q(1.0, r0 * 1.5 * weit), Q(1.06, r0 * 1.1), Q(1.06, -r0 * 1.1), Q(1.0, -r0 * 1.5 * weit)]));
    }
    const r = T.form(polys, Cs, { d: 12, kontur, schraff: false });
    T.clip(r, kurve([[-46, -66], [112, -66], [114, -80, 1], [-48, -80, 1]].map(fp)), sohle);
    T.linie([[-30, -64], [40, -62], [100, -62]].map(fp), 2.4, TINTE, { ref: r, a: 0.9, e: 0.9 });
    if (typ === 'stiefel') { const Q = entlang(k, f.p, s, cfg.beinMuskelF ?? 1.16); T.linie([Q(1 - hoch + 0.02, 0), Q(0.9, 4), Q(1.02, 2)], 2.6, Cs.l, { ref: r }); }
    T.linie([[10, -20], [48, -34], [88, -46]].map(fp), 5, Cs.g, { ref: r, a: 0.3, e: 0.3 });
    return r;
  }

  // ---------- Rumpf-Haut mit Kinnschatten ----------
  function rumpfHaut(h, o = {}) {
    const Cs = o.haut ?? C.haut, r = T.form([kurve(R([...h, ...sp(h.slice(0, o.ohneLetzten ? -1 : h.length), -1).reverse()]))], Cs, { d: o.d ?? 20 }), k = W.kopf;
    const ks = kurve([[-80, 60], [-66, 6], [-38, -30], [0, -44], [42, -36], [78, 0], [88, 60]]).map(([u, v]) => { const q = dreh([u * cfg.kg, v * cfg.kg], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);
    T.clip(r, ab(0), o.hautS ?? F.hautS); T.clip(r, ab(12), o.schraffF ?? 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), o.hautS ?? F.hautS);
    return r;
  }

  // ---------- Kopf: Lage und gemeinsame Gesichtsteile ----------
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh), si = Math.sin(Z.dreh), KG = cfg.kg;
    kl.si = si;
    kl.P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    kl.G = ([u, v, e], vor = 0) => kl.P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    kl.H = ([u, v, e]) => kl.P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  /** Auge samt Braue (o: cx, cy, ek, iris, braueF, braueD, braueY, haut). */
  function augePaar(s, o = {}) {
    const { G } = kl, cx = s * (o.cx ?? 36), cy = o.cy ?? 118, ek = o.ek ?? 0.8, { hoch, zorn } = Z.braue, by = cy + (o.braueY ?? 26) + hoch * 9, zn = zorn * 9, g = (q) => q.map((p) => G(p));
    const bf = o.braueForm ?? ((cx0, b0) => [[cx0 - s * 25, b0 - zn - 3], [cx0 - s * 5, b0 + 4 - zn * 0.3], [cx0 + s * 26, b0 - 2 + zn * 0.5]]);
    if (!o.ohneBraue) T.linie(g(bf(cx, by)), o.braueD ?? 8.5, o.braueF ?? F.haar, { a: 0.8, e: 0.15 });
    if (Z.auge === 'bogen') {
      T.linie(g([[cx - 24, cy - 4], [cx - 13, cy + 7], [cx, cy + 10], [cx + 13, cy + 7], [cx + 24, cy - 4]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      T.linie(g([[cx + s * 26, cy + 4], [cx + s * 34, cy + 8]]), 2.6, F.hautL); return;
    }
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen * (o.offenF ?? 1), zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: o.iris ?? [0x1c1210, 0x4a2f22, 0x8a5e44], haut: o.haut ?? C.haut, gr: ek });
  }
  /** Mund aus einer Tabelle M (o/u-Kurven, Linie, Zähne). opt: dy (Kieferöffnung je mundAuf), zahn, lippe (Konturfarbe), lippeF (Füllung außen), falten */
  function mundZeichnen(l, MUND, opt = {}) {
    let M = MUND[Z.mund] ?? MUND.neutral; const m = Z.mundAuf, strich = !!M.linie, dy = opt.dy ?? 20, { G } = kl;
    if (M.falten && opt.falten) for (const s of [-1, 1]) l([[s * opt.falten[0], opt.falten[1]], [s * (opt.falten[0] + 7), opt.falten[1] - 7], [s * (opt.falten[0] + 7), opt.falten[1] - 18]], 4);
    if (strich) { if (m < 0.06) { l(M.linie, opt.strichD ?? 5); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * dy, e]), offen = M.zahn === 'ganz' && m > 0.12, zf = opt.zahnF ?? 0xfbfaf5, mf = opt.mundF ?? 0x5c1018, zu = opt.zunge ?? 0xd9605e;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? zf : mf, kontur: opt.kontur ?? 4.4, konturFarbe: opt.lippe });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.6, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.8]) T.linie([G([t * b, oy + 16]), G([t * b * 0.94, uy - 5])], 2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-26, uy - 14], [0, uy + 13 + m * 6], [26, uy - 14], [0, uy - 28]], zu);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 9], [b * 0.55, oy - 11], [0, oy - 14], [-b * 0.55, oy - 11], [-b, o[0][1] - 9]], zf);
    }
    return r;
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GR[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  let zeichneFn = () => {};
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const nullen = () => {
    for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, sk.becken, 0);
    Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, handBiegung: { L: 0, R: 0 } }, cfg.nullZustand ?? {});
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: cfg.name + '_plus', gesichter: Object.keys(cfg.ges), farben: F, zeichner: T, masse: MASSE, boden: B.fy, groesse: cfg.groesse, hoehe: cfg.hoehe, kg: cfg.kg,
    hoehePx: () => cfg.hoehe * cfg.groesse * wurzel.scale.x / (massstab * cfg.groesse) * massstab * cfg.groesse / cfg.groesse * 1,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = cfg.ges[n] ?? cfg.ges[Object.keys(cfg.ges)[0]]; Object.assign(Z, { mund: g.mund, auge: g.auge ?? 'normal', augeOffen: g.offen ?? 0.74, braue: { hoch: g.hoch ?? 0, zorn: g.zorn ?? 0 } }, g.extra ?? {}); return fig; },
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const a = W['oberarm_' + X].p, [t1, t2] = ik(a, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, MASSE.oberschenkel, MASSE.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { begrenze(); fk(); kopfLage(); T.beginne(); zeichneFn(); T.ende(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { nullen(); cfg.posen[n](fig, Z, K); return fig; },
  };
  fig.hoehePx = () => cfg.hoehe * cfg.groesse * massstab;
  return { fig, T, Z, K, W, kl, fk, fussP, an, R, rumpf, sp, entlang, pfad, armPfad, beinPfad, huelle, hand, arm, bein, schuh, rumpfHaut, kopfLage, straehne, augePaar, mundZeichnen, ik, MASSE,
    setzeZeichne(f) { zeichneFn = f; }, sanft: (X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); } };
}

/** Hilfen für Figuren-Dateien: Farbsatz aus Grundfarbe ableiten. */
export const farbsatz = (h, s, r, l, g) => ({ h, s, r, l, g });

/** Federrand/Fellrand: macht aus einem geschlossenen Umriss einen Sägezahn aus Büscheln (mit kurve() wird daraus eine weiche Federkante).
 *  sp = Büschelbreite, h = Büschelhöhe, schief = seitliche Neigung der Spitzen (Anteil von sp). Nur Kanten mit Index in `nur` (Liste) werden befiedert, sonst alle. */
export function federn(pts, { sp = 44, h = 28, schief = 0.3, nur = null } = {}) {
  let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; });
  const o = a > 0 ? 1 : -1, r = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, t = [dx / L, dy / L], nm = [t[1] * o, -t[0] * o];
    if (nur && !nur.includes(i)) { r.push([p[0], p[1]]); return; }
    const n = Math.max(1, Math.round(L / sp));
    for (let k = 0; k < n; k++) {
      const u0 = k / n, u1 = (k + 1) / n, um = (u0 + u1) / 2, hh = h * (0.8 + 0.4 * Math.abs(Math.sin((i * 7 + k) * 1.7)));
      r.push([p[0] + dx * u0, p[1] + dy * u0]);
      r.push([p[0] + dx * um + nm[0] * hh + t[0] * sp * schief, p[1] + dy * um + nm[1] * hh + t[1] * sp * schief]);
    }
  });
  return r;
}
/** Kreisähnlicher Umriss mit Wellenrand (Locken, Fell, Wolken). */
export const kurvig = (cx, cy, rx, ry, n = 11, b = 0.12, ph = 0) => Array.from({ length: n * 6 }, (_, i) => { const a = i / (n * 6) * Math.PI * 2, f = 1 + b * Math.abs(Math.sin(a * n / 2 + ph)); return [cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]; });
