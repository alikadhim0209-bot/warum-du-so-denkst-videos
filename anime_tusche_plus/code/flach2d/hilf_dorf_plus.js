// hilf_dorf_plus.js – gemeinsamer Menschen-Baukasten der Gruppe „dorf“ (Garp, Dadan, Banditen, Shanks’ Crew, Rayleigh, Corby, Alvida), 24.12.2026.
// Zeichner, Skelett-Prinzip, Hände, Köpfe, Gesichter und Schnittstelle wie figur_shanks_plus.js / figur_ruffy_plus.js (Stil 3 Tusche Plus).
// Jede Figur ist eine Beschreibung S (Maße, Farben, Kleidung als Zeichen-Haken); baueMensch(stil, S, opt) macht daraus die Figur.
// Alle Zeichnungen laufen in „Standard-Koordinaten“ (Shanks-Maß); Rumpfpunkte werden über sk/breit/bauch auf den eigenen Körperbau umgerechnet.
// Wurzel-Maßstab = hoehe*850/… (Ruffy 1,74 m = 1479 px). Haken in S: hinten, haarHinten, hosenbein, hosenVorn, rumpf, vorn, schulter, achsel, haarVorn,
// kopfLinien, kopfOben, vorKopf, halten(X). Dateien bleiben unverändert, nur diese neue Datei.
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);
export { kurve, rohr, TINTE, ellipse, kapsel, locke };
export const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
/** Farbsatz aus Grundton bauen: h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz */
const mixc = (a, b, t) => { const f = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t); return (f(16) << 16) | (f(8) << 8) | f(0); };
export const satz = (h, o = {}) => ({ h, s: o.s ?? mixc(h, 0x20203a, 0.38), r: o.r ?? mixc(h, 0x30204a, 0.2), l: o.l ?? mixc(h, 0x000000, 0.62), g: o.g ?? mixc(h, 0xffffff, 0.5) });
export const nassFarbe = (c) => mixc(mixc(c, 0x3a4658, 0.38), 0x000000, 0.12);

const HAND = {
  locker: { fl: [[-19, -8], [-27, 22], [-28, 50], [-12, 62], [14, 62], [27, 46], [25, 14], [18, -8]],
    f: [[[19, 52], [22, 76], [18, 92], [11, 103]], [[6, 57], [7, 84], [3, 101], [-4, 112]], [[-7, 56], [-8, 80], [-12, 96], [-18, 106]], [[-20, 50], [-23, 69], [-26, 81], [-30, 89]]], d: [[20, 14], [38, 36], [38, 62]] },
  offen: { fl: [[-19, -8], [-29, 22], [-30, 50], [-12, 62], [14, 62], [29, 46], [26, 14], [18, -8]],
    f: [[[21, 52], [33, 80], [39, 98], [43, 112]], [[7, 58], [11, 90], [13, 109], [14, 124]], [[-8, 57], [-12, 86], [-15, 104], [-18, 118]], [[-22, 50], [-33, 72], [-39, 86], [-44, 97]]], d: [[20, 12], [48, 28], [66, 48]] },
  faust: { fl: [[-20, -8], [-31, 16], [-33, 40], [-26, 56], [0, 61], [25, 57], [32, 40], [29, 14], [19, -8]],
    f: [[[21, 44], [22, 58], [21, 64], [20, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-7, 47], [-8, 61], [-8, 67], [-8, 62]], [[-21, 42], [-23, 54], [-23, 60], [-22, 55]]], d: [[26, 12], [38, 30], [30, 50]] },
  zeigen: { fl: [[-19, -8], [-27, 22], [-28, 50], [-12, 62], [14, 62], [27, 46], [25, 14], [18, -8]],
    f: [[[19, 52], [26, 86], [30, 112], [32, 134]], [[6, 50], [7, 66], [7, 72], [6, 66]], [[-7, 49], [-8, 63], [-8, 69], [-8, 64]], [[-20, 46], [-22, 58], [-22, 64], [-21, 59]]], d: [[22, 12], [34, 32], [26, 50]] },
};
const FR = [9.4, 9.8, 9.3, 8.1];

export const MUND = {
  laecheln: { o: [[-43, 58, 1], [-22, 50], [0, 48], [22, 50], [43, 58, 1]], u: [[33, 40], [17, 32], [0, 30], [-17, 32], [-33, 40]], zahn: 'ganz', falten: 1 },
  lachen: { o: [[-48, 60, 1], [-26, 54], [0, 52], [26, 54], [48, 60, 1]], u: [[42, 30], [24, 4], [0, -2], [-24, 4], [-42, 30]], zahn: 'oben', kiefer: 12, falten: 1 },
  zu: { linie: [[-27, 44], [-9, 41], [10, 41], [27, 45]] }, ernst: { linie: [[-25, 41], [0, 43], [25, 40]] },
  wut: { o: [[-38, 44, 1], [-19, 53], [0, 55], [19, 53], [38, 44, 1]], u: [[41, 25, 1], [19, 20], [0, 19], [-19, 20], [-41, 25, 1]], zahn: 'ganz' },
  traurig: { linie: [[-25, 37], [-9, 43], [9, 43], [25, 37]] },
  schreck: { o: [[-19, 46], [0, 55], [19, 46]], u: [[22, 24], [0, 9], [-22, 24]], kiefer: 8 },
  hohn: { o: [[-36, 44, 1], [-16, 47], [6, 50], [28, 58], [48, 74, 1]], u: [[40, 50], [20, 36], [0, 32], [-18, 34], [-34, 40]], zahn: 'oben', falten: 1 },
  klein: { o: [[-21, 46, 1], [0, 47], [21, 46, 1]], u: [[14, 35], [0, 31], [-14, 35]] },
};
export const GES = {
  laecheln: { mund: 'laecheln', auge: 'normal', offen: 0.74, zorn: 0, hoch: 0.15 }, lachen: { mund: 'lachen', auge: 'bogen', offen: 0.74, zorn: 0, hoch: 0.6 },
  neutral: { mund: 'zu', auge: 'normal', offen: 0.74, zorn: 0, hoch: 0 }, ernst: { mund: 'ernst', auge: 'normal', offen: 0.72, zorn: 0.7, hoch: -0.3 },
  wut: { mund: 'wut', auge: 'normal', offen: 0.8, zorn: 1.2, hoch: -0.45 }, traurig: { mund: 'traurig', auge: 'normal', offen: 0.62, zorn: -1, hoch: 0.25 },
  schreck: { mund: 'schreck', auge: 'normal', offen: 1.35, zorn: -0.4, hoch: 1 }, hohn: { mund: 'hohn', auge: 'normal', offen: 0.6, zorn: 0.6, hoch: -0.2 },
};

/** Kopfumriss (rechte Hälfte, Kinn → Scheitel). breit = Schädelbreite (Shanks 84), lang = Scheitelhöhe (233), kief = Kieferbreite-Faktor, kinn = Kinn tiefer (+) */
export function kopfUm({ breit = 84, lang = 233, kief = 1, kinn = 0, wange = 1 } = {}) {
  const b = breit / 84, h = (v) => (v > 70 ? 70 + (v - 70) * (lang - 70) / (233 - 70) : v);
  return [[0, -8 - kinn], [20 * kief, -6 - kinn * 0.9], [44 * kief, 8], [64 * kief * wange, 34], [76 * b * wange, 70], [83 * b, 112], [84 * b, h(150)], [78 * b, h(196)], [48 * b, h(226)], [0, lang]];
}

export function baueMensch(stil, S, o = {}) {
  const sk = { bein: 1, rumpf: 1, arm: 1, schulter: 1, hueft: 1, ...S.sk }, breit = S.breit ?? 1, bauch = S.bauch ?? 0, dick = S.dick ?? 1, KG = S.kopfG ?? 1.04, HG = S.hg ?? 1.3;
  const nass = !!o.nass, F0 = S.farben(o), F = nass ? Object.fromEntries(Object.entries(F0).map(([k, v]) => [k, /^haut|nagel|zahn|mund|zunge/.test(k) ? v : nassFarbe(v)])) : F0;
  const C = S.satz ? S.satz(F, satz) : {}; C.haut = C.haut ?? { h: F.haut, s: F.hautS, r: mixc(F.haut, 0xa05030, 0.25), l: F.hautL, g: F.hautH };
  const hipY = 84 + 800 * sk.bein, rY = (v) => hipY + v * sk.rumpf, schY = rY(438);
  const MASSE = { oberarm: 250 * sk.arm, unterarm: 232 * sk.arm, oberschenkel: 406 * sk.bein, unterschenkel: 394 * sk.bein, knoechel: 84 };
  const kopfTop = rY(534) + 233 * KG, k = (o.hoehe ?? S.hoehe) * 850 * 0.9816 / kopfTop * 1660.3 / 1660.3;
  const wurzel = new THREE.Group(); wurzel.name = S.name; wurzel.position.set(o.x ?? 540, o.y ?? 230, 0); wurzel.scale.setScalar((o.massstab ?? 1) * k);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => { const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0]; b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p; };
  kn('becken', null, [0, hipY + 21]); kn('bauch', 'becken', [0, rY(121 + 884 - 884) ]); kn('brust', 'bauch', [0, rY(256)]); kn('hals', 'brust', [0, rY(484)]); kn('kopf', 'hals', [0, rY(534)]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', sx = 170 * sk.schulter, hx = 60 * sk.hueft, el = schY - MASSE.oberarm;
    kn('oberarm_' + X, 'brust', [s * sx, schY]); kn('unterarm_' + X, 'oberarm_' + X, [s * sx, el]); kn('hand_' + X, 'unterarm_' + X, [s * sx, el - MASSE.unterarm]);
    kn('oberschenkel_' + X, 'becken', [s * hx, hipY]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * hx, hipY - MASSE.oberschenkel]); kn('fuss_' + X, 'unterschenkel_' + X, [s * hx, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {
    lid: 1, augeOffen: 0.74, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.15, zorn: 0 }, mund: 'neutral', auge: 'normal', nass: nass ? 1 : 0,
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 },
    handBiegung: { L: 0, R: 0 }, atem: 0, prop: { L: null, R: null }, propW: { L: 0, R: 0 }, giessen: 0, zittern: 0, zig: S.zig ? 1 : 0, ...S.zustand, ...(o.zustand ?? {}),
  };
  let W = {};
  const fk = () => { W = {}; const lauf = (n, p, a) => { const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z; W[n] = { p: P, a: A }; for (const c of b.children) if (c.isBone) lauf(c.name, P, A); }; lauf('becken', [0, 0], 0); };
  const an = (n, p) => { const w = W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  const bx = (y) => breit * (1 + bauch * Math.exp(-(((y - 1020) / 150) ** 2))) * (S.profil ? S.profil(y) : 1);
  const rumpf = (p) => {                                              // Standard-Punkt → eigener Körperbau → Rumpf-Haut
    const t = Math.min(1, Math.max(0, (p[1] - 940) / 220)), q = [p[0] * bx(p[1]), hipY + (p[1] - 884) * sk.rumpf], a = an('becken', q), b = an('bauch', q), c = an('brust', q);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf), sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const entlang = (p, q, s, f = 1) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e]; };
  const wx = (t) => Z.wind * 40 * t * t, wy = (t) => Z.windY * 30 * t * t;
  let P, G, H, si;                                                    // Kopf-Abbildungen (je Bild neu)
  const straehne = (b, t, wd, kk, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, kk);
  const ctx = {
    THREE, T, Z, K, F, C, S, kurve, rohr, ellipse, kapsel, locke, dreh, TINTE, rumpf, R, sp, entlang, wx, wy, an, straehne, hipY, schY, MASSE, bx, sk, dick, KG, HG,
    get UM() { return UM; }, get W() { return W; }, get P() { return P; }, get G() { return G; }, get H() { return H; }, get si() { return si; },
  };
  const rd = (a) => a.map((q) => (typeof q === 'number' ? q * dick : q));
  const prof = (l) => l.map(([t, r]) => [t, r * dick]);

  // ---------- Bein und Fuß ----------
  const FS = 1.14, sb = S.schuh ?? { art: 'sandale' };
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, kk = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X], fz = S.fuss ?? 1;
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS * fz, v * FS * fz], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const fuss = kurve([[-20, 8], [19, 8], [27, -14], [50, -30], [78, -38], [92, -46], [94, -57], [80, -62], [20, -62], [-26, -62], [-33, -50], [-27, -22]].map(fp));
    const bn = rohr([h, kk, f.p], prof([[0, 66], [0.36, 47], [0.5, 41], [0.56, 39], [0.67, 47], [0.81, 33], [0.94, 23.5], [1, 25]]), 28, 0.2);
    const Q = entlang(kk, f.p, s, 1.16);
    if (sb.art === 'sandale') {
      T.form([kurve([[-37, -56], [-20, -60], [30, -59], [96, -56], [101, -64], [94, -72, 1], [-32, -72, 1], [-39, -66]].map(fp))], sb.c ?? C.schuh, { d: 6, schraff: false, kontur: 6 });
      const r = T.form([...bn.polys, fuss], C.haut, { d: 17 });
      for (const [u, v, a, b] of [[84, -49, 13, 11], [70, -45, 8, 8], [59, -41, 7, 7], [49, -37, 6.5, 6.5]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 3, F.hautL, { ref: r });
      T.clip(r, ellipse(...fp([89, -47]).slice(0, 2), 7, 6), F.nagel);
      for (const l of [[[60, -34], [44, -46], [18, -60]], [[62, -34], [34, -22], [2, -30], [-26, -52]]]) { T.linie(l.map(fp), 15, TINTE, { ref: r, a: 0.7, e: 0.8 }); T.linie(l.map(fp), 9, F.schuhH ?? F.schuh, { ref: r, a: 0.7, e: 0.8 }); }
    } else if (sb.art === 'barfuss') {
      const r = T.form([...bn.polys, fuss], C.haut, { d: 17 });
      for (const [u, v, a, b] of [[84, -49, 13, 11], [70, -45, 8, 8], [59, -41, 7, 7], [49, -37, 6.5, 6.5]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 3, F.hautL, { ref: r });
      T.clip(r, ellipse(...fp([89, -47]).slice(0, 2), 7, 6), F.nagel);
    } else {                                                                // schuh / stiefel: geschlossener Schuh mit Sohle, Stiefel mit Schaft bis zur Wade
      T.form([...bn.polys, fuss], C.haut, { d: 17 });
      const sc = kurve([[-34, -50], [-30, -22], [-18, 8, 1], [22, 10, 1], [30, -8], [56, -24], [88, -30], [100, -46], [102, -60], [98, -70, 1], [-34, -70, 1]].map(fp));
      const r = T.form([sc], sb.c ?? C.schuh, { d: 10, kontur: 6, schraff: false });
      T.linie([[-34, -64], [30, -64], [96, -64]].map(fp), 9, 0x1c1410, { ref: r, a: 1, e: 1 });                       // Sohle
      T.linie([[56, -24], [70, -34], [78, -44]].map(fp), 3, F.schuhL ?? 0x3a2a20, { ref: r });                          // Nahtkappe
      for (const u of [8, 22, 34]) T.linie([[u, 6], [u + 6, -6]].map(fp), 2.6, 0xd8d0c0, { ref: r, a: 1, e: 1 });      // Schnürung
      if (sb.art === 'stiefel') {
        const sh = T.form([kurve([Q(0.0, 40, 1), Q(0.0, -40, 1), Q(0.85, -34), Q(0.99, -28, 1), Q(0.99, 30, 1), Q(0.82, 32)])], sb.c ?? C.schuh, { d: 12, kontur: 6, schraff: false });
        T.linie([Q(0.02, 38), Q(0.02, -38)], 6, F.schuhH ?? 0x7a5a40, { ref: sh }); T.linie([Q(0.4, 30), Q(0.45, 10), Q(0.4, -14)], 3, 0x241810, { ref: sh });
      }
    }
    if (sb.art === 'sandale' || sb.art === 'barfuss') {
      T.linie([Q(0.03, -16), Q(0.07, -4), Q(0.05, 14)], 3.4, F.hautL, { ref: 0 }); T.linie([Q(0.2, 16), Q(0.36, 22), Q(0.52, 14)], 3, F.hautL, { ref: 0 });
    }
  }
  function hosenbein(s) {
    if (S.hosenbein) return S.hosenbein(ctx, s);
    const X = s > 0 ? 'L' : 'R', Q = entlang(W['oberschenkel_' + X].p, W['unterschenkel_' + X].p, s, 1.16), w = Z.wind * 6 * s, m = S.hl ?? 0.985, d = dick;
    if (S.hoseLang) {                                                     // lange Hose: Oberschenkel + Unterschenkel in einem Stück bis zum Knöchel
      const Q2 = entlang(W['unterschenkel_' + X].p, W['fuss_' + X].p, s, 1.16), hw = S.hemW ?? 52, tw = S.thighW ?? 66;
      const r = T.form([kurve([Q(-0.14, 52 * d, 1), Q(0.05, (tw - 3) * d), Q(0.4, tw * d), Q(1.0, (tw - 12) * d), Q2(0.1, (hw + 8) * d), Q2(0.5, (hw + 2) * d), Q2(0.96, (hw + (S.hweit ?? 0)) * d + w, 1), Q2(1.0, 4), Q2(0.96, -(hw + (S.hweit ?? 0)) * d + w, 1), Q2(0.5, -(hw + 2) * d), Q2(0.1, -(hw + 8) * d), Q(1.0, -(tw - 12) * d), Q(0.6, -(tw - 8) * d), Q(0.3, -(tw - 14) * d), Q(0.1, -48 * d, 1), Q(-0.14, -40 * d, 1)])], C.hose, { d: 20 });
      for (const [l, b] of [[[Q(0.16, -44), Q(0.24, -18), Q(0.26, 8)], 4], [[Q(0.5, 60), Q(0.56, 38), Q(0.55, 16)], 3.6], [[Q2(0.1, 40), Q2(0.3, 22), Q2(0.5, 30)], 3.4], [[Q2(0.62, -30), Q2(0.7, -12), Q2(0.8, -24)], 3.2]]) T.falte(r, l, b * 3, C.hose);
      T.linie([Q(0.02, 56 * d), Q(0.5, 62 * d), Q2(0.3, 54 * d), Q2(0.9, 50 * d + w)], 2.4, F.hoseL, { ref: r, a: 0.8, e: 0.8 });
      if (S.hoseMuster) S.hoseMuster(ctx, r, Q, Q2, s);
      return;
    }
    const r = T.form([kurve([Q(-0.14, 52 * d, 1), Q(0.05, 63 * d), Q(0.35, 65 * d), Q(0.7, (64 + (S.hweit ?? 0)) * d + w), Q(m, (66 + (S.hweit ?? 0)) * d + w, 1), Q(m + 0.02, 6), Q(m, -57 * d + w, 1), Q(0.6, -54 * d), Q(0.3, -51 * d), Q(0.1, -48 * d, 1), Q(-0.14, -40 * d, 1)])], C.hose, { d: 20 });
    for (const [l, b] of [[[Q(0.16, -44), Q(0.24, -18), Q(0.26, 8)], 4], [[Q(0.46, 60), Q(0.52, 38), Q(0.51, 16)], 3.6], [[Q(0.62, -50), Q(0.7, -28), Q(0.68, 0)], 3.6]]) T.falte(r, l, b * 3, C.hose);
    T.linie([Q(0.02, 54 * d), Q(0.4, 56 * d), Q(0.8, 56 * d + w)], 2.4, F.hoseL, { ref: r, a: 0.8, e: 0.8 });
    if (S.hoseMuster) S.hoseMuster(ctx, r, Q, m, s);
    if (s < 0) T.linie([Q(0.22, 40), Q(0.4, 44), Q(0.56, 42)], 6, F.hoseH ?? C.hose.g, { ref: r });
  }

  // ---------- Hand und Arm ----------
  function hand(X, arm) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X], m = -s * Z.daumen[X], c = Z.handBiegung[X];
    const P2 = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P2(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const Hf = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = Hf.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(Hf.fl.map(P2))], C.haut, { d: 14 });
    const teil = (pl) => T.form(pl, C.haut, { kontur: 4.6, d: 5.5, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P2), r = FR[i] * g * (S.fingerDick ?? 1), [bx0, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (faust) T.linie([[bx0 - 6, by + 5], [bx0, by + 9], [bx0 + 6, by + 5]].map(P2), 2.6, F.hautL, { ref: fr });
      else { for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P2), 2.2, F.hautL, { ref: fr }); T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.nagel); }
      T.clip(ref, el([bx0, by - 4], 10.5, 8), F.haut);
      if (!faust) T.linie([[bx0 - 5, by - 2], [bx0, by + 1], [bx0 + 5, by - 2]].map(P2), 2.4, F.hautL);
    }
    const d = Hf.d.map(P2), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([Hf.d[0][0] - 5, Hf.d[0][1] + 1], 13), F.haut);
    T.linie([[Hf.d[1][0] - 7, Hf.d[1][1] - 2], [Hf.d[1][0], Hf.d[1][1] + 1], [Hf.d[1][0] + 7, Hf.d[1][1] - 2]].map(P2), 2.2, F.hautL, { ref: dr });
    if (S.handExtra) S.handExtra(ctx, X, P2);
  }
  const AE = { art: 'lang', satz: 'hemd', bund: true, ...S.aermel };
  function arm(X) {
    if (S.armZeichnen) return S.armZeichnen(ctx, X, hand);
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s), cs = C[AE.satz] ?? C.haut;
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], ar = AE.dick ?? 1;
    if (AE.art === 'lang') {
      const hs = lerp(e, h, 0.86);
      hand(X, [kapsel(lerp(e, h, 0.7), h, 24 * dick, 23 * dick)]);
      const b = rohr([a, e, hs], prof([[0, 48 * ar], [0.12, 50 * ar], [0.3, 45 * ar], [0.5, 40 * ar], [0.57, 40 * ar], [0.72, 42 * ar], [0.9, 38 * ar], [1, 38 * ar]]), 28, 0.3), r = T.form(b.polys, cs, { d: 17 });
      const q = (v) => v * s;
      for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 13], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 12], [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 11], [[b.an(0.36, q(-0.9)), b.an(0.4, q(-0.4))], 9], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 10]]) T.falte(r, l, w, cs);
      if (AE.bund) { const bd = T.form([kurve([U(0.8, -41 * ar, 1), U(0.8, 41 * ar, 1), U(0.875, 38 * ar, 1), U(0.875, -38 * ar, 1)])], C[AE.bundSatz] ?? cs, { d: 9, kontur: 5.5, schraff: false }); T.linie([U(0.815, -36 * ar), U(0.82, 0), U(0.815, 36 * ar)], 2.4, cs.l, { ref: bd, a: 0.8, e: 0.8 }); }
    } else {
      const kurz = AE.art === 'kurz', fr0 = [[0, 44], [0.12, 46], [0.34, 38], [0.5, 34], [0.58, 35], [0.76, 33], [0.93, 26], [1, 24]];
      hand(X, [kapsel(lerp(e, h, 0.8), h, 22 * dick, 21 * dick)]);
      const b = rohr([a, e, lerp(e, h, 0.9)], prof(fr0), 28, 0.3), r = T.form(b.polys, C.haut, { d: 14 }), q = (v) => v * s;
      T.linie([b.an(0.18, q(0.7)), b.an(0.25, q(0.2)), b.an(0.34, q(0.5))], 3.4, F.hautL, { ref: r });                 // Bizeps
      T.linie([b.an(0.5, q(-0.9)), b.an(0.55, q(-0.3))], 2.6, F.hautL, { ref: r }); T.linie([b.an(0.7, q(0.8)), b.an(0.8, q(0.3))], 2.6, F.hautL, { ref: r });
      if (S.armHaar) for (let i = 0; i < 6; i++) T.linie([b.an(0.64 + i * 0.05, q(0.2 - (i % 2) * 0.5)), b.an(0.665 + i * 0.05, q(0.35 - (i % 2) * 0.5))], 2, F.hautL, { ref: r, a: 0.5, e: 0.5 });
      if (S.armNach) S.armNach(ctx, X, b, r, s);
      if (kurz) {
        const sl = rohr([a, lerp(a, e, 0.72)], prof([[0, 54 * ar], [1, 50 * ar]]), 14, 0.2), sr = T.form(sl.polys, cs, { d: 12 });
        T.falte(sr, [sl.an(0.4, q(0.9)), sl.an(0.52, q(0.3)), sl.an(0.6, q(0.1))], 11, cs);
      }
    }
  }
  function achsel(s) {
    if (S.achsel) return S.achsel(ctx, s);
    if (AE.art !== 'lang') return;
    const r = T.flaeche([kurve(R([[s * 104, 1366], [s * 150, 1356], [s * 156, 1262], [s * 136, 1236], [s * 108, 1262]]))], { farbe: (C[AE.satz] ?? C.hemd).h, kontur: 0 });
    T.falte(r, R([[s * 150, 1280], [s * 132, 1262], [s * 118, 1236]]), 9, C[AE.satz] ?? C.hemd);
  }

  // ---------- Rumpf: Haut, Standard-Hemd ----------
  function koerper() {
    const h = [[43, 1442], [45, 1404], [74, 1386], [112, 1374], [112, 1300], [62, 1200], [0, 1116]];
    const r = T.form([kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse()]))], C.haut, { d: 20 }), kk = W.kopf;
    const ks = kurve([[-80, 60], [-66, 6], [-38, -30], [0, -44], [42, -36], [78, 0], [88, 60]]).map(([u, v]) => { const q = dreh([u * 1.04 * KG / 1.04, v * KG], kk.a); return [kk.p[0] + q[0], kk.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);
    T.clip(r, ab(0), F.hautS); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), F.hautS);
    const l = (p, w, f = F.hautL) => T.linie(R(p), w, f, { ref: r });
    for (const s of [-1, 1]) { l(sp([[14, 1364], [44, 1359], [84, 1370]], s), 4); l(sp([[28, 1426], [20, 1396], [11, 1370]], s), 3); if (!S.keineBrust) l(sp([[8, 1262], [34, 1246], [62, 1252]], s), 4.2); }
    if (!S.keineBrust) { l([[0, 1354], [1, 1290], [0, 1196]], 3.4); l([[-30, 1330], [-18, 1336], [-6, 1332]], 6, F.hautH); }
    if (S.koerperExtra) S.koerperExtra(ctx, r, l);
  }
  function standardRumpf() {
    const cs = C.hemd, v = S.hemdV ?? 0;
    for (const s of [-1, 1]) {
      const r = T.form([kurve(R([[s * 38, 1410, 1], [s * 92, 1394], [s * 150, 1366], [s * 190, 1326], [s * (190 + Z.atem * 4), 1256], [s * 176, 1180], [s * 156, 1090], [s * 134, 1010], [s * 128, 960], [s * 128, S.hemdUnten ?? 900, 1],
        [-s * 7, S.hemdUnten ?? 900, 1], [-s * 7, 1128 - v * 80], [s * 5, 1148 - v * 80, 1], [s * 31, 1250], [s * 47, 1340], [s * 41, 1392]]))], cs, { d: 17 });
      if (S.hemdMuster) S.hemdMuster(ctx, r, s);
      T.falte(r, R([[s * 172, 1240], [s * 140, 1212], [s * 120, 1172]]), 13, cs); T.falte(r, R([[s * 152, 1104], [s * 120, 1074], [s * 100, 1034]]), 12, cs); T.falte(r, R([[s * 132, 1004], [s * 100, 990], [s * 70, 996]]), 11, cs);
      T.linie(R([[s * 18, 1146], [s * 20, 1040], [s * 19, 996]]), 2.4, cs.l, { ref: r, a: 0.9, e: 0.9 });
      const kr = T.form([kurve(R([[s * 37, 1418, 1], [s * 88, 1398], [s * 80, 1334, 1], [s * 44, 1362]]))], cs, { d: 8, kontur: 5.5, schraff: false });
      T.linie(R([[s * 46, 1404], [s * 60, 1366], [s * 76, 1344]]), 2.2, cs.l, { ref: kr });
    }
  }
  ctx.standardRumpf = standardRumpf;
  const BUND = [[-116, 960, 1], [0, 950], [116, 960, 1], [122, 908], [126, 870], [70, 828], [16, 800], [0, 796], [-16, 800], [-70, 828], [-126, 870], [-122, 908]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.hose });
  function hosenVorn() {
    if (S.hosenVorn) return S.hosenVorn(ctx);
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 });
    const l = (q, w, f = F.hoseL, oo = {}) => T.linie(R(q), w, f, { ref: r, ...oo });
    l([[2, 940], [5, 870], [1, 800]], 4.4, TINTE); for (const s of [-1, 1]) { l(sp([[58, 916], [70, 890], [112, 878]], s), 3.4); }
  }

  // ---------- Kopf ----------
  const UM = S.kopfUmriss ?? kopfUm();
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  function kopfHinten() { if (S.haarHinten) S.haarHinten(ctx); }
  function auge(s) {
    const E = { cx: 36, cy: 118, ek: 0.8, iris: [0x1c1210, 0x4a2f22, 0x8a5e44], braue: F.braue ?? F.haarL, bw: 8.5, by: 26, ...S.augen };
    const cx = s * E.cx, cy = E.cy, ek = E.ek, { hoch, zorn } = Z.braue, by = cy + E.by + hoch * 9, zn = zorn * 9, g = (q) => q.map((p) => G(p));
    if (!S.keineBrauen) T.linie(g([[cx - s * 25, by - zn - 3], [cx - s * 5, by + 4 - zn * 0.3], [cx + s * 26, by - 2 + zn * 0.5]]), E.bw, E.braue, { a: 0.8, e: 0.15 });
    if (Z.auge === 'bogen') { T.linie(g([[cx - 24, cy - 4], [cx - 13, cy + 7], [cx, cy + 10], [cx + 13, cy + 7], [cx + 24, cy - 4]]), 6.5, TINTE, { a: 0.35, e: 0.35 }); return; }
    T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen * (E.offen ?? 1), zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: E.iris, haut: C.haut, gr: ek });
  }
  function mundZeichnen(l) {
    let M = S.munde?.[Z.mund] ?? MUND[Z.mund] ?? MUND.laecheln; const m = Z.mundAuf, strich = !!M.linie, falten = M.falten;
    if (falten) for (const s of [-1, 1]) l([[s * 54, 68], [s * 61, 61], [s * 61, 50]], 4);
    l([[-10, 16 - m * 16], [1, 14 - m * 16], [11, 17 - m * 16]], 3, F.hautL);
    if (strich) { if (m < 0.06) { l(M.linie, S.lippe ?? 5, S.lippeFarbe ?? TINTE); return; } M = MUND.klein; }
    const oo = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...oo, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = oo[Math.floor(oo.length / 2)][1], b = Math.abs(oo[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (oo[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.6, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.8]) T.linie([G([t * b, oy + 16]), G([t * b * 0.94, uy - 5])], 2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-26, uy - 14], [0, uy + 13 + m * 6], [26, uy - 14], [0, uy - 28]], F.zunge);
      if (M.zahn) c([...oo.map(([x0, v]) => [x0, v + 14]), [b, oo[0][1] - 9], [b * 0.55, oy - 11], [0, oy - 14], [-b * 0.55, oy - 11], [-b, oo[0][1] - 9]], F.zahn);
    }
    if (S.lippeDick && !strich) { const lp = kurve([...oo, ...u]); l([...lp, lp[0]], S.lippeDick, F.lippe ?? 0xd22a44, { a: 1, e: 1 }); }
  }
  function kopfVorn() {
    const kf = Z.mundAuf * 12 + ((S.munde?.[Z.mund] ?? MUND[Z.mund])?.kiefer ?? 0);
    for (const s of [-1, 1]) {
      const ow = UM[6][0] - 12, o2 = (q) => q.map(([u, v]) => P([s * (u + ow - 72) - si * 24, v]));
      const r = T.form([kurve(o2([[72, 132], [87, 142], [98, 132], [96, 108], [85, 90], [74, 92]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o2([[79, 130], [90, 130], [89, 110], [81, 102]]), 3, F.hautL, { ref: r });
    }
    if (S.unterGesicht) S.unterGesicht(ctx, kf);
    const um = UM.map(([u, v]) => [u, v - (v < 40 ? kf * (1 - v / 40) : 0)]);
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, oo = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...oo });
    T.clip(r, kurve([[-100, 160, 1], [-56, 178], [0, 172], [56, 180], [100, 166, 1], [100, 250, 1], [-100, 250, 1]].map(H)), F.hautS);
    l([[-74, 96], [-66, 60], [-52, 34]], 5, F.hautS, { a: 0.2, e: 0.2 });
    for (const s of [-1, 1]) auge(s);
    const N = S.nase ?? { rueck: [[-2, 112], [-7, 96], [-9, 82], [-3, 75], [7, 77]], fl: [[12, 80], [16, 85], [14, 90]], w: 4.6 };
    l(N.rueck.map(([u, v]) => [u, v]), N.w, TINTE, { a: 0.1, e: 0.3 }); if (N.fl) l(N.fl, 3, F.hautL);
    if (S.kopfLinien) S.kopfLinien(ctx, l, kf, r);
    mundZeichnen(l);
    if (S.zig && Z.zig) zigarette();
    if (S.haarVorn) S.haarVorn(ctx, kf);
    if (S.kopfOben) S.kopfOben(ctx);
    if (S.vorKopf) S.vorKopf(ctx);
  }
  function zigarette() {
    const a = G([-34, 46], 20), b = G([-86, 40 + (Z.mundAuf * -6)], 24);
    T.linie([a, b], 11, TINTE, { a: 1, e: 1 }); T.linie([a, b], 6, 0xf4efe2, { a: 1, e: 1 });
    T.linie([b, [b[0] - 10, b[1] - 1]], 11, TINTE, { a: 1, e: 1 }); T.linie([b, [b[0] - 9, b[1] - 1]], 6, 0xe8742c, { a: 1, e: 1 });
    for (let i = 0; i < 3; i++) T.linie([[b[0] - 12 - i * 3, b[1] + 6 + i * 22], [b[0] - 26 + i * 8, b[1] + 26 + i * 22], [b[0] - 14 - i * 5, b[1] + 46 + i * 22]], 4, 0xd8d8e0, { a: 0.1, e: 0.1, alpha: 0.65 - i * 0.18 });
  }

  // ---------- Dinge in der Hand ----------
  function griff(X) {
    const w = W['hand_' + X], g = HG * Z.handGr[X], q = dreh([0, -34 * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1]];
  }
  /** Prop-Abbildung: Ursprung am Griff, +v entlang der Achse (Winkel Z.propW, 0 = senkrecht nach oben, + dreht nach links), +u zur Seite */
  const PM = (X) => { const g0 = griff(X), a = Z.propW[X]; return ([u, v, e]) => { const q = dreh([u, v], a); return [g0[0] + q[0], g0[1] + q[1], e]; }; };
  const PROPS = {
    krug(X) { const M = PM(X); const hk = [[-30, 40], [20, 54], [38, -2], [20, -44], [-30, -34]].map(M);
      T.linie(hk, 24, TINTE, { a: 1, e: 1 }); T.linie(hk, 13, F.holz ?? 0xb07a40, { a: 1, e: 1 });
      const r = T.form([kurve([[-150, -70, 1], [-30, -70, 1], [-26, 76, 1], [-152, 76, 1]].map(M))], C.holz ?? satz(0xb07a40), { d: 16 });
      for (const u of [-126, -98, -70]) T.linie([[u, -68], [u - 1, 74]].map(M), 2.6, 0x4a2c12, { ref: r, a: 0.9, e: 0.9 });
      for (const [a, b] of [[-54, -38], [40, 54]]) { T.clip(r, [[-160, a], [-20, a], [-20, b], [-160, b]].map(M), 0xaab0bc); for (const v of [a, b]) T.linie([[-152, v], [-26, v]].map(M), 2.6, 0x4c5260, { ref: r, a: 1, e: 1 }); }
      T.flaeche([kurve([[-158, 70], [-150, 98], [-124, 104], [-104, 118], [-76, 108], [-48, 106], [-24, 86], [-26, 66], [-62, 60], [-90, 56], [-126, 62]].map(M))], { farbe: 0xfffaf0, kontur: 5.5 }); },
    flasche(X) {                                                          // braune Bierflasche, Hals zeigt in Achsrichtung (+v)
      const M = PM(X);
      const r = T.form([kurve([[-27, -150, 1], [-30, -40], [-27, 50], [-16, 98], [-11, 150], [-11, 214, 1], [11, 214, 1], [11, 150], [16, 98], [27, 50], [30, -40], [27, -150, 1]].map(M))], satz(0x6a3a16, { g: 0xd8a050 }), { d: 12, kontur: 5.5 });
      T.clip(r, [[-31, -30], [31, -30], [31, 40], [-31, 40]].map(M), 0xe8dcc0); T.linie([[-24, 4], [24, 4]].map(M), 3, 0x8a1a1a, { ref: r, a: 1, e: 1 });
      T.linie([[-17, 60], [-9, 150], [-7, 200]].map(M), 4, 0xf0c070, { ref: r, a: 0.4, e: 0.4 }); T.form([kurve([[-13, 214, 1], [-13, 226, 1], [13, 226, 1], [13, 214, 1]].map(M))], satz(0xc9a038), { d: 3, kontur: 4, schraff: false });
      if (Z.giessen > 0) {                                                // Bier läuft aus der Öffnung nach unten (Weltrichtung)
        const m0 = M([0, 232]);
        for (let i = 0; i < 5; i++) { const t = i * 0.16 * Z.giessen; T.flaeche([ellipse(m0[0] - 16 * (i % 2) * Z.giessen, m0[1] - 60 - 90 * i * Z.giessen, 9, 20)], { farbe: 0xe8a830, kontur: 3.2 }); }
        T.linie([m0, [m0[0] - 8, m0[1] - 120 * Z.giessen], [m0[0] - 14, m0[1] - 340 * Z.giessen]], 13, 0xe8a830, { a: 1, e: 0.4 }); T.linie([m0, [m0[0] - 6, m0[1] - 100 * Z.giessen]], 4, 0xfbe28a, { a: 1, e: 0.5 });
      } },
    saebel(X) {
      const M = PM(X), cs = satz(0xaab0bc, { g: 0xffffff });
      const kl = T.form([kurve([[-14, 10, 1], [-14, 40, 1], [-12, 640], [-4, 700, 1], [14, 640], [16, 40, 1]].map(M))], cs, { d: 8, kontur: 6, schraff: false }); T.linie([[-2, 50], [-1, 620]].map(M), 3, 0xe8ecf4, { ref: kl }); T.linie([[8, 60], [9, 600]].map(M), 2.2, 0x5a606e, { ref: kl, a: 1, e: 0.4 });
      T.form([kurve([[-56, 4, 1], [56, 4, 1], [56, 30, 1], [-56, 30, 1]].map(M))], satz(0xe2b23c), { d: 5, kontur: 5, schraff: false });
      const gr = T.form([kapsel(M([0, -110]), M([0, 6]), 14, 14)], satz(0x3d2c26), { d: 6, kontur: 5.5, schraff: false }); for (let t = -100; t < 0; t += 18) T.linie([[-13, t], [13, t + 10]].map(M), 2.6, 0x7a6258, { ref: gr, a: 1, e: 1 });
      T.form([ellipse(...M([0, -120]).slice(0, 2), 16, 15)], satz(0xe2b23c), { d: 4, kontur: 5, schraff: false }); },
    keule(X) {                                                            // Eisenkeule: dicker Kopf mit Nieten (Alvida)
      const M = PM(X), cs = satz(0x5a5e68, { g: 0xc8ccd8 });
      T.linie([[0, -90], [0, 300]].map(M), 36, TINTE, { a: 1, e: 1 }); T.linie([[0, -90], [0, 300]].map(M), 24, 0x3c3028, { a: 1, e: 1 });
      const r = T.form([kurve([[-34, 260, 1], [-60, 380], [-76, 560], [-66, 700], [-30, 764, 1], [30, 764, 1], [66, 700], [76, 560], [60, 380], [34, 260, 1]].map(M))], cs, { d: 16, kontur: 6.5 });
      for (const v of [330, 440, 560, 670]) T.linie([[-70, v], [0, v - 14], [70, v]].map(M), 3, 0x2a2c34, { ref: r, a: 1, e: 1 });
      for (const [u, v] of [[-44, 400], [0, 392], [44, 400], [-56, 520], [-14, 510], [30, 512], [60, 524], [-46, 630], [4, 622], [48, 634]]) { const p = M([u, v]); T.form([ellipse(p[0], p[1], 11, 11)], satz(0x8a8e9a, { g: 0xffffff }), { d: 3, kontur: 3.4, schraff: false }); }
      T.linie([[-56, 420], [-62, 560], [-48, 690]].map(M), 6, 0xdde0ea, { ref: r, a: 0.4, e: 0.4 }); },
    dreizack(X) {                                                         // Dreizack (Katakuri): Schaft, drei Zinken
      const M = PM(X), cs = satz(0xb8bcc8, { g: 0xffffff });
      T.linie([[0, -250], [0, 520]].map(M), 28, TINTE, { a: 1, e: 1 }); T.linie([[0, -250], [0, 520]].map(M), 17, 0x6a4a30, { a: 1, e: 1 }); T.linie([[6, -230], [6, 500]].map(M), 4, 0xb08a60, { a: 0.6, e: 0.6 });
      const b = T.form([kurve([[-60, 520, 1], [60, 520, 1], [52, 568, 1], [-52, 568, 1]].map(M))], satz(0xe2b23c, { g: 0xfff0a0 }), { d: 5, kontur: 5, schraff: false }); void b;
      for (const [u, h] of [[-62, 200], [0, 290], [62, 200]]) {
        const z = T.form([kurve([[u * 0.8 - 13, 560, 1], [u - 13, 574 + h * 0.5], [u, 574 + h], [u + 13, 574 + h * 0.5], [u * 0.8 + 13, 560, 1]].map(M))], cs, { d: 6, kontur: 5.5, schraff: false });
        T.linie([[u * 0.9, 584], [u, 574 + h * 0.8]].map(M), 3, 0xffffff, { ref: z, a: 0.4, e: 0.4 });
      } },
    kanabo(X) {                                                           // Stachelkeule (Kaido): langer Griff, dicker Kopf mit Stacheln
      const M = PM(X), cs = satz(0x4a4e5a, { g: 0xb4b8c8 });
      T.linie([[0, -120], [0, 420]].map(M), 40, TINTE, { a: 1, e: 1 }); T.linie([[0, -120], [0, 420]].map(M), 27, 0x3c3028, { a: 1, e: 1 });
      const r = T.form([kurve([[-44, 400, 1], [-80, 560], [-100, 800], [-92, 1000], [-40, 1100, 1], [40, 1100, 1], [92, 1000], [100, 800], [80, 560], [44, 400, 1]].map(M))], cs, { d: 18, kontur: 7 });
      for (const v of [520, 680, 840, 1000]) T.linie([[-96, v], [0, v - 16], [96, v]].map(M), 3.2, 0x22242c, { ref: r, a: 1, e: 1 });
      for (const [u, v] of [[-100, 600], [100, 620], [-104, 780], [104, 800], [-96, 960], [96, 980], [-40, 1112], [40, 1112], [0, 1120]]) {
        const sg = u < 0 ? -1 : u > 0 ? 1 : 0, p0 = M([u, v]), p1 = M([u + sg * 48, v + (sg ? 10 : 50)]), p2 = M([u * 0.8, v - 24]);
        T.form([kurve([p2, p1, p0])], satz(0x8a8e9a, { g: 0xffffff }), { d: 4, kontur: 4.4, schraff: false }); }
      for (const [u, v] of [[-40, 640], [30, 700], [-30, 880], [42, 930], [0, 780]]) { const p = M([u, v]); T.form([ellipse(p[0], p[1], 13, 13)], satz(0x8a8e9a, { g: 0xffffff }), { d: 3, kontur: 3.4, schraff: false }); }
      T.linie([[-68, 600], [-80, 800], [-64, 1000]].map(M), 7, 0xdde0ea, { ref: r, a: 0.4, e: 0.4 }); },
    fleisch(X) {                                                          // Fleischkeule: Knochen mit Bratenstück (Lucky Lou)
      const M = PM(X);
      T.linie([[0, -40], [0, 190]].map(M), 24, TINTE, { a: 1, e: 1 }); T.linie([[0, -40], [0, 190]].map(M), 14, 0xf2e8d0, { a: 1, e: 1 });
      for (const u of [-14, 14]) T.form([ellipse(...M([u, -50]).slice(0, 2), 14, 13)], satz(0xf2e8d0), { d: 4, kontur: 4.5, schraff: false });
      const r = T.form([kurve([[-62, 200, 1], [-96, 290], [-92, 400], [-40, 456], [34, 450], [88, 390], [92, 290], [60, 200, 1]].map(M))], satz(0xa8541e, { g: 0xe8a060 }), { d: 14, kontur: 6 });
      for (const [a, b] of [[[-70, 300], [-30, 380]], [[10, 280], [58, 370]], [[-20, 420], [30, 430]]]) T.linie([a, b].map(M), 4, 0x5a2a0e, { ref: r }); T.linie([[-70, 380], [-52, 420], [-14, 440]].map(M), 6, 0xf0b070, { ref: r, a: 0.3, e: 0.3 }); },
    stoff(X) {                                                            // gepackter Stoffkragen (Hemdzipfel) in der Faust
      const M = PM(X), p = M([0, 20]);
      const r = T.form([kurve([[-36, 20, 1], [-52, -80], [-30, -150, 1], [30, -150, 1], [54, -80], [36, 20, 1]].map(M))], satz(Z.stoffFarbe ?? 0xd62b2b), { d: 8, kontur: 5, schraff: false });
      T.falte(r, [[-20, 10], [-26, -60], [-14, -130]].map(M), 10, satz(Z.stoffFarbe ?? 0xd62b2b)); T.falte(r, [[16, 10], [24, -60], [14, -120]].map(M), 9, satz(Z.stoffFarbe ?? 0xd62b2b)); void p; },
    ruder(X) {                                                            // Ruder: Stange durch beide Fäuste, Blatt am Ende
      const a = griff('R'), b = griff('L'), d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, u = [d[0] / l, d[1] / l], n = [-u[1], u[0]];
      const E0 = [a[0] - u[0] * 180, a[1] - u[1] * 180], E1 = [b[0] + u[0] * 560, b[1] + u[1] * 560];
      T.linie([E0, E1], 34, TINTE, { a: 1, e: 1 }); T.linie([E0, E1], 22, 0xb98550, { a: 1, e: 1 }); T.linie([[E0[0] + n[0] * 5, E0[1] + n[1] * 5], [E1[0] + n[0] * 5, E1[1] + n[1] * 5]], 4, 0xe0b880, { a: 0.6, e: 0.6 });
      const bl = T.form([kurve([E1, [E1[0] + n[0] * 54 + u[0] * 40, E1[1] + n[1] * 54 + u[1] * 40], [E1[0] + n[0] * 62 + u[0] * 300, E1[1] + n[1] * 62 + u[1] * 300, 1], [E1[0] - n[0] * 62 + u[0] * 300, E1[1] - n[1] * 62 + u[1] * 300, 1], [E1[0] - n[0] * 54 + u[0] * 40, E1[1] - n[1] * 54 + u[1] * 40]])], satz(0xb98550), { d: 8, kontur: 6, schraff: false }); void bl; },
  };
  function halteDinge(X) {
    const p = Z.prop[X]; if (p && PROPS[p]) { if (p !== 'ruder' || X === 'R') PROPS[p](X); }
    if (S.halten) S.halten(ctx, X);
  }
  function zitterStriche() {
    const k0 = W.kopf.p, br = W.brust.p, z = Z.zittern;
    for (const [p, r] of [[k0, 190], [br, 270]]) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const y0 = p[1] + 40 + i * 44 - 30; T.linie([[p[0] + s * (r + i * 10), y0], [p[0] + s * (r + 28 + i * 10), y0 + 22], [p[0] + s * (r + 6 + i * 10), y0 + 48]], 4, TINTE, { a: 0.5, e: 0.2, alpha: 0.85 * z });
    }
  }
  function tropfen() {
    for (const [n, dx, y0] of [['hand_L', 0, 0], ['hand_R', 0, 0], ['kinn', 0, 0], ['kopf', 70, 40], ['brust', 190, 0], ['brust', -150, -90], ['fuss_L', 0, 0]]) {
      const p = n === 'kinn' ? W.kopf.p : (W[n] ?? W.brust).p; const x = p[0] + dx, y = p[1] + y0;
      T.flaeche([kurve([[x, y - 8, 1], [x + 9, y - 34], [x, y - 52], [x - 9, y - 34]])], { farbe: 0x9ed0ec, kontur: 3.4, schatten: 0x5a9ac0, schraff: false, d: 3 });
    }
  }

  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (oo) => ['R', 'L'].filter((X) => Z.arm[X] === oo);
    if (S.hinten) S.hinten(ctx);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { bein(s); hosenbein(s); }
    koerper(); hosenVorn();
    if (S.rumpf) S.rumpf(ctx); else standardRumpf();
    if (S.vorn) S.vorn(ctx);
    for (const X of lage('hinter')) { halteDinge(X); arm(X); achsel(X === 'L' ? 1 : -1); }
    if (S.schulter) for (const s of [-1, 1]) S.schulter(ctx, s);
    kopfVorn();
    for (const X of lage('vor')) { halteDinge(X); arm(X); achsel(X === 'L' ? 1 : -1); if (S.schulter) S.schulter(ctx, X === 'L' ? 1 : -1); }
    if (S.nachArm) S.nachArm(ctx);
    if (Z.zittern > 0) zitterStriche();
    if (nass) tropfen();
    T.ende();
  }
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: S.name + '_plus', gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE, hoehe: S.hoehe, skala: k,
    drehe(n, r) { K[n].rotation.z = r; return fig; }, lider(v) { Z.lid = v; return fig; }, mund(v) { if (typeof v === 'number') Z.mundAuf = v; else Z.mund = v; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n] ?? GES.neutral; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; },
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const a = W['oberarm_' + X].p, [t1, t2] = ik(a, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, MASSE.oberschenkel, MASSE.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(); S.posen[n](fig, Z, K, ctx); return fig; },
  };
  function null0() {
    for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, hipY + 21, 0);
    Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, prop: { L: null, R: null }, propW: { L: 0, R: 0 }, giessen: 0, zittern: 0, ...S.zustandNull });
  }
  fig.hoehePx = () => S.hoehe * 850; fig.kg = KG; fig.B = 84; fig.boden = 84; fig.hipY = hipY; fig.schY = schY; fig.ctx = ctx;
  return fig;
}
export const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };

/** Haar hinten (Rückseite des Kopfes): locken = [[Basis, Spitze, Breite, Biegung], …] in Kopf-Koordinaten, rechte und linke Hälfte beide angeben. */
export function haarHintenZeichnen(c, { locken = [], kappe = [88, 96], h0 = 124, farbe = 'haar', kringel = [] } = {}) {
  const { T, C, F, H, si, straehne } = c, h = ([u, v]) => H([u - si * 30, v]);
  const r = T.form([...locken.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ...kringel.map(([cx, cy, rx, ry]) => ellipse(cx, cy, rx, ry).map(h)), ellipse(0, h0, kappe[0], kappe[1]).map(h)], C[farbe], { kontur: 6, d: 8, schraff: false });
  for (const [a, b] of locken.slice(0, 5).map(([b0, t]) => [b0, t])) T.linie([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2 + 3], b].map(h), 3.6, C[farbe].l, { ref: r });
  return r;
}
/** Haar vorn: locken (Strähnen vorn, Kopf-Koordinaten), haube = Kappe über der Stirn (Polygon-Punkte) oder null, bueschel = Strähnen oben (mit Haube verschmolzen), glanz = Glanzbogen, linien = feine Linien */
export function haarVornZeichnen(c, { locken = [], haube = null, bueschel = [], glanz = null, linien = [], farbe = 'haar', kontur = 3.6, kringel = [] } = {}) {
  const { T, C, F, H, si, straehne } = c, ver = ([q, z], b) => H([q + si * (Math.abs(b[0]) < 60 ? 40 : 10), z]);
  const polys = locken.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map((p) => ver(p, b)));
  if (haube) polys.push(kurve(haube.map((p) => H([p[0] + si * 14, p[1], p[2]]))));
  for (const [cx, cy, rx, ry] of kringel) polys.push(ellipse(cx, cy, rx, ry).map(([a, z]) => H([a + si * 14, z])));
  for (const [b, t, wd, k] of bueschel) polys.push(straehne(b, t, wd, k, 3).map((p) => H([p[0] + si * 14, p[1]])));
  const hr = T.form(polys, C[farbe], { kontur, d: 7, schraff: false }), hl = (q, b, f) => T.linie(q.map(([a, z]) => H([a + si * 14, z])), b, f, { ref: hr });
  for (const [a, b] of linien) hl([a, b], 3.2, C[farbe].l);
  if (glanz) for (const g of glanz) hl(g, 6, C[farbe].g);
  return hr;
}
/** Standard-Haltung: Füße, Arme locker. armX = Abstand der Hand von der Schulter nach außen. */
export function grund(fig, { fuss = 96, armX = 42, armLen = 0.985, dw = 0.06 } = {}) {
  const c = fig.ctx, sx = 170 * c.sk.schulter, L = (fig.masse.oberarm + fig.masse.unterarm) * armLen, fx = fuss * Math.max(1, c.sk.hueft);
  const hx = 60 * c.sk.hueft, Ll = 800 * c.sk.bein, dx = Math.max(0, fx - hx), tief = Ll - Math.sqrt(Ll * Ll - dx * dx) + 0.5;
  fig.knochen.becken.position.y = fig.hipY + 21 - tief;
  fig.stelle('L', [fx, fig.B]).stelle('R', [-fx, fig.B]).greife('L', [sx + armX, fig.schY - L], dw).greife('R', [-(sx + armX), fig.schY - L], -dw);
}
