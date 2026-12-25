// hilf_crew2_plus.js – gemeinsame Teile der Gruppe crew2 (Chopper, Robin, Franky, Brook) im Stil „Tusche Plus“ (24.12.2026).
// Enthält: Skelett-Gerüst (geruest), Zwei-Knochen-IK, Gelenkgrenzen, Handformen + Handzeichner, Standard-Schnittstelle (machFig).
// Nichts in den vorhandenen Dateien geändert; Zeichner kommt aus tusche_plus.js (wie Ruffy).
import * as THREE from 'three';
import { TuschePlus, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
export { TuschePlus, rohr, kurve, TINTE, locke, ellipse };
export const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);
export const L0 = [-0.8, 0.6];
export const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
export const GRENZEN_STD = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };

/** Zwei-Knochen-IK: Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
export const ik = (a, ziel, L1, L2, knick) => {
  const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
  const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
};

/** Skelett-Gerüst. liste = [[name, eltern|null, [x, y]], …] in Ruhepose (Figur-Koordinaten, y nach oben). skala = Figurgröße relativ zum Maßstab. */
export function geruest(name, { x = 540, y = 230, massstab = 1 } = {}, liste, skala = 1) {
  const wurzel = new THREE.Group(); wurzel.name = name; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * skala);
  const K = {}, ruhe = {};
  for (const [n, e, p] of liste) {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const R = { wurzel, K, ruhe, haut, W: {} };
  R.fk = () => {
    R.W = {};
    const lauf = (n, p, a) => {
      const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z;
      R.W[n] = { p: P, a: A }; for (const c of b.children) if (c.isBone) lauf(c.name, P, A);
    };
    lauf(liste[0][0], [0, 0], 0);
  };
  R.an = (n, p) => { const w = R.W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  R.W_ = new Proxy({}, { get: (_, k) => R.W[k] });
  return R;
}
export const entlang = (p, q, s, f = 1) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e];
};

/** Standard-Schnittstelle (wie Ruffy/Nami). zeichne() zeichnet die Figur neu; nullen(Z, K) setzt Ruhepose. */
export function machFig(R, Z, { name, GES, POSEN, MASSE, GRENZEN = GRENZEN_STD, zeichne, T, F, setzeGesicht, nullen, arme = true, extra = {} }) {
  const { K } = R;
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  const fig = {
    wurzel: R.wurzel, knochen: K, zustand: Z, variante: name, gesichter: Object.keys(GES), farben: F, zeichner: T, masse: MASSE,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { setzeGesicht(GES[n] ?? GES[Object.keys(GES)[0]]); return fig; },
    /** Hand X zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      R.fk(); const [t1, t2] = ik(R.W['oberarm_' + X].p, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - R.W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    /** Fuß X (Knöchel) zum Punkt. */
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      R.fk(); const [t1, t2] = ik(R.W['oberschenkel_' + X].p, ziel, MASSE.oberschenkel, MASSE.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - R.W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { R.fk(); return R.W[n]; }, punkte: () => { R.fk(); return R.W; },
    aktualisiere() { begrenze(); R.fk(); zeichne(); R.wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { nullen(Z, K); (POSEN[n] ?? POSEN.stehen)(fig, Z, K); return fig; },
    ...extra,
  };
  return fig;
}

// Handformen: Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x. f: 4 × [Ansatz, Gelenk 1, Gelenk 2, Spitze], Zeigefinger zuerst
export const HAND = {
  locker: { fl: [[-17, -8], [-25, 22], [-26, 50], [-11, 62], [13, 62], [25, 46], [23, 14], [16, -8]],
    f: [[[18, 52], [21, 77], [17, 94], [10, 106]], [[6, 57], [7, 86], [3, 104], [-4, 116]], [[-6, 56], [-7, 82], [-11, 99], [-17, 110]], [[-18, 50], [-21, 70], [-24, 83], [-28, 92]]],
    d: [[18, 14], [35, 37], [35, 63]] },
  offen: { fl: [[-17, -8], [-27, 22], [-28, 50], [-11, 62], [13, 62], [27, 46], [24, 14], [16, -8]],
    f: [[[20, 52], [32, 82], [38, 101], [42, 116]], [[7, 58], [11, 92], [13, 112], [14, 128]], [[-7, 57], [-11, 88], [-14, 107], [-17, 122]], [[-20, 50], [-31, 73], [-37, 88], [-42, 100]]],
    d: [[18, 12], [45, 28], [62, 48]] },
  faust: { fl: [[-18, -8], [-29, 16], [-31, 40], [-24, 56], [0, 61], [23, 57], [30, 40], [27, 14], [17, -8]],
    f: [[[20, 44], [21, 58], [20, 64], [19, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-6, 47], [-7, 61], [-7, 67], [-7, 62]], [[-19, 42], [-21, 54], [-21, 60], [-20, 55]]],
    d: [[24, 12], [35, 30], [28, 50]], krumm: [1, 1, 1, 1] },
  zeigen: { fl: [[-18, -8], [-29, 16], [-31, 40], [-24, 56], [0, 61], [23, 57], [30, 40], [27, 14], [17, -8]],
    f: [[[20, 48], [22, 80], [23, 102], [23, 119]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-6, 47], [-7, 61], [-7, 67], [-7, 62]], [[-19, 42], [-21, 54], [-21, 60], [-20, 55]]],
    d: [[24, 12], [33, 32], [14, 44]], krumm: [0, 1, 1, 1] },
};
export const FRAD = [8.3, 8.7, 8.2, 7.1];

/** Hand zeichnen. o = { w: Knochen (p, a), s: ±1, g: Größe, art, daumen, biegung, arm: Polygone, armLinien(ref), C: Farbsatz Haut, hautL, nagel, haut } */
export function handZeichnen(T, o) {
  const { w, s, art = 'locker', C, hautL, nagel, haut, arm, armLinien, FR = FRAD } = o, g = o.g, m = -s * (o.daumen ?? 1), c = o.biegung ?? 0, innen = (o.daumen ?? 1) < 0;
  const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
  const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
  const H = HAND[art] ?? HAND.locker, krumm = H.krumm ?? [0, 0, 0, 0], fi = H.f.map((f, i) => f.map(([a, b], j) => [a + (krumm[i] ? 0 : c * j * j * 2.2), b]));
  const ref = T.form([...arm, kurve(H.fl.map(P))], C, { d: 11 * Math.max(1, g * 0.9) });
  armLinien?.(ref);
  const teil = (pl) => T.form(pl, C, { kontur: 4.2, d: 4.6, schraff: false });
  for (const i of [3, 2, 1, 0]) {
    const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0], kr = krumm[i];
    const fr = teil([0, 1, 2].slice(0, kr ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
    if (kr) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.4, hautL, { ref: fr });
    else {
      for (const j of [1, 2]) T.linie([[f[j][0] - 4.5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 4.5, f[j][1] - 1]].map(P), 2, hautL, { ref: fr });
      if (!innen) T.clip(fr, el([f[3][0], f[3][1] + 1], 4.2, 5.8), nagel);
    }
    T.clip(ref, el([bx, by - 4], 9.6, 7.6), haut);
    if (!kr) T.linie([[bx - 4.5, by - 2], [bx, by + 1], [bx + 4.5, by - 2]].map(P), 2.2, hautL);
    if (!kr && i && !innen) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 1.8, hautL);
  }
  const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 10.6 * g, 9.4 * g), kapsel(d[1], d[2], 9.4 * g, 8 * g)]);
  T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 11.6), haut);
  T.linie([[H.d[1][0] - 6, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 6, H.d[1][1] - 2]].map(P), 2, hautL, { ref: dr });
  if (innen) for (const l of [[[-21, 40], [-3, 32], [21, 42]], [[-22, 24], [-3, 18], [14, 27]], [[8, 36], [1, 12], [4, -8]]]) T.linie(l.map(P), 2.4, hautL, { ref });
  return { P, ref };
}
