// hilf_KLM.js – kleine Zeichen-Hilfen für Abschnitt K, L, M (Farbflächen-Kulissen, Strich-Schrift „3D/2Y“, Kamerablitze, Riesen-Elefant,
// Fäden von Doflamingo, Schnitt-Rauten …). Alles hängt nur von t ab. Aufruf je Bild.
import * as THREE from 'three';
import { ellipse, strich, chaikin } from '../flach2d/form2d.js';
import { form } from '../motor/effekte2d.js';
import { gruppe } from './hilf_plus.js';
import { masse, kopfPunkt } from '../motor/bewegung_plus.js';
import { klemme, anteil, zufall, ease, weich } from '../motor/zeit.js';

export const aus = (f, an) => { f.wurzel.visible = !!an; if (f.schatten) f.schatten.visible = !!an; };
export { zeigeOrt } from './hilf_AB.js';

/** Alle Gruppen einer Baufunktion merken (um sie ein- und auszuschalten). */
export function fange(b, fn) {
  const halter = () => [...(b.halter ? b.halter.values() : b.sicht0.halter.values()), b.hud];
  const kinder = () => { const s = new Set(); for (const h of halter()) for (const c of h.children) s.add(c); return s; };
  const vor = kinder(), r = fn(), neu = [...kinder()].filter((c) => !vor.has(c));
  return { r, zeige(an) { for (const g of neu) g.visible = !!an; } };
}

const PAL = {
  zoro: [0xb6d8c8, 0x8fbf9a, 0x6a8a5a], nami: [0xf4d6a0, 0xf0b070, 0xc08a50], sanji: [0xd8c0d8, 0xb090b8, 0x7a5a80], robin: [0xc8d4ee, 0x98acd8, 0x6a7ca8],
  arm: [0xf0dcc0, 0xe8c49a, 0xb88a60], dunkel: [0x4a5a7a, 0x3a4668, 0x2a3350],
};
/** Farbfleck-Kulisse (Bauplan: „je anderer Ort als Farbfleck“): zwei Töne, Boden, ziehende Wolken. Ebene 6 (unter allen Figuren). */
export function kulisse(b, art = 'zoro', { ebene = 6, boden = 400 } = {}) {
  const g = gruppe(b, ebene), [o, u, bo] = PAL[art] ?? PAL.zoro, st = b.stil;
  const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  g.add(form(st, R(-1200, boden, 2400, 3200), o, { kontur: 0, ordnung: 0 }));
  g.add(form(st, R(-1200, boden + 500, 2400, 3200), u, { kontur: 0, ordnung: 1, alpha: 0.5 }));
  g.add(form(st, R(-1200, -600, 2400, boden), bo, { kontur: 0, ordnung: 2 }));
  for (let i = 0; i < 6; i++) g.add(form(st, R(-1200, boden - 40 - i * 55, 2400, boden - 34 - i * 55), 0xffffff, { kontur: 0, ordnung: 3, alpha: 0.08 }));
  const w = [];
  for (let i = 0; i < 4; i++) { const m = form(st, ellipse(0, 0, 150 + 40 * zufall(5, i), 40 + 14 * zufall(6, i), 0, 16), 0xffffff, { kontur: 0, ordnung: 4 + i, alpha: 0.5 }); g.add(m); w.push(m); }
  g.visible = false;
  return { gruppe: g, zeige(an) { g.visible = !!an; },
    zeichne(t) { w.forEach((m, i) => m.position.set(-300 + ((i * 520 + t * (14 + 6 * i)) % 1800), boden + 900 + 260 * i + 40 * Math.sin(t * 0.4 + i), 0)); } };
}

// ---------------------------------------------------------------------------------------------------- Strich-Schrift 3D / 2Y
const GL = {
  '3': [[[0.05, 1.3], [0.6, 1.3], [0.6, 0.75], [0.2, 0.7], [0.6, 0.65], [0.6, 0.1], [0.05, 0.1]]],
  D: [[[0.05, 0.1], [0.05, 1.3], [0.4, 1.3], [0.62, 1.1], [0.62, 0.3], [0.4, 0.1], [0.05, 0.1]]],
  '2': [[[0.05, 1.1], [0.2, 1.3], [0.5, 1.3], [0.62, 1.1], [0.62, 0.85], [0.05, 0.1], [0.65, 0.1]]],
  Y: [[[0.05, 1.3], [0.33, 0.7], [0.62, 1.3]], [[0.33, 0.7], [0.33, 0.1]]],
};
/** Schrift aus Strichen (nur 3 D 2 Y), Ursprung = Mitte. h = Höhe, durch = Querstrich (Durchstreichen) als zweite Gruppe. */
export function strichSchrift(b, ebene, text, { h = 90, farbe = 0x2a1a12, dick = 0.11, durch = false } = {}) {
  const g = gruppe(b, ebene), br = 0.8 * h / 1.4, n = text.length;
  [...text].forEach((c, i) => { for (const pl of GL[c] ?? []) g.add(form(b.stil, strich(pl.map(([x, y]) => [(x * h / 1.4) + (i - n / 2) * br, (y - 0.7) * h / 1.4]), h * dick, 4), farbe, { kontur: 0, ordnung: i })); });
  let dg = null;
  if (durch) { dg = form(b.stil, strich([[-n * br * 0.55, -h * 0.3], [n * br * 0.55, h * 0.3]], h * 0.1, 4), 0xc42a2a, { kontur: 0, ordnung: 9 }); g.add(dg); }
  g.visible = false;
  return { gruppe: g, durch: dg, an(p, rot = 0, s = 1, an = true) { g.visible = an; g.position.set(p[0], p[1], 0); g.rotation.z = rot; g.scale.setScalar(s); } };
}

/** Kamerablitze: n kleine vierzackige Sterne, blitzen kurz auf (nie ein ganzes weißes Bild). zeichne(t, t0, mitte, { breit, hoch, dauer }). */
export function blitze(b, ebene = 76, n = 6) {
  const g = gruppe(b, ebene), ms = [];
  const stern = [[0, 70], [12, 12], [70, 0], [12, -12], [0, -70], [-12, -12], [-70, 0], [-12, 12]];
  for (let i = 0; i < n; i++) { const m = form(b.stil, stern, 0xfff6c8, { kontur: 0, ordnung: i, alpha: 0.85 }); g.add(m); ms.push(m); }
  g.visible = false;
  return { gruppe: g, zeichne(t, t0, mitte, { breit = 700, hoch = 500, dauer = 2 } = {}) {
    g.visible = t > t0 && t < t0 + dauer;
    ms.forEach((m, i) => { const p = ((t - t0) * 2.1 + zufall(31, i) * 3) % 1, an = p < 0.22; m.visible = an; const k = an ? Math.sin((p / 0.22) * Math.PI) : 0;
      m.position.set(mitte[0] + (zufall(32, i + Math.floor((t - t0) * 2.1 + zufall(31, i) * 3)) - 0.5) * breit, mitte[1] + (zufall(33, i + Math.floor((t - t0) * 2.1 + zufall(31, i) * 3)) - 0.3) * hoch, 0); m.scale.setScalar(0.2 + 0.6 * k); m.rotation.z = p; }); } };
}

// ---------------------------------------------------------------------------------------------------- Riesen-Elefant (K02/K03)
/** Riesen-Elefant im Seitenbild (schaut nach rechts, flip = nach links). zeichne(t, { x, y, s, lauf, hin, flip, kopf }). lauf = Phase (rad), hin 0…1 = legt sich hin. */
export function elefant(b, ebene = 57) {
  const st = b.stil, g = gruppe(b, ebene), K = 0x8d8f9c, KD = 0x6a6c7a, KH = 0xa9abb8, EL = 0xf0e8d0;
  const koerper = new THREE.Group(); g.add(koerper);
  const add = (grp, pts, f, o = {}) => { const m = form(st, pts, f, { kontur: 1.4, ordnung: o.ord ?? 0, ...o }); grp.add(m); return m; };
  const beine = [-150, -70, 80, 160].map((x, i) => { const L = new THREE.Group(); L.position.set(x, 150, 0); add(L, [[-34, 0], [34, 0], [30, -150], [-30, -150]], i % 2 ? KD : K, { ord: 1 }); add(L, ellipse(0, -150, 40, 14, 0, 12), KD, { ord: 2 }); g.add(L); return L; });
  add(koerper, ellipse(0, 250, 235, 150, 0, 28), K, { ord: 3 });
  add(koerper, ellipse(40, 300, 180, 70, 0.15, 20), KH, { ord: 4, kontur: 0, alpha: 0.5 });
  const kopfG = new THREE.Group(); kopfG.position.set(230, 290, 0); koerper.add(kopfG);
  add(kopfG, ellipse(40, 0, 105, 112, 0, 24), K, { ord: 5 });
  add(kopfG, ellipse(-10, 20, 78, 105, 0.15, 20), KD, { ord: 6 });                                         // Ohr
  add(kopfG, strich([[100, -40], [150, -120], [165, -210], [140, -255]], 52, 6), K, { ord: 5 });           // Rüssel
  add(kopfG, strich([[110, -20], [170, -50], [215, -35]], 14, 4), EL, { ord: 7, kontur: 1 });             // Stoßzahn
  kopfG.add(form(st, ellipse(80, 40, 9, 9, 0, 8), 0x14141c, { kontur: 0, ordnung: 8 }));
  add(koerper, strich([[-230, 280], [-290, 220], [-300, 130]], 14, 4), KD, { ord: 2 });
  g.visible = false;
  return { gruppe: g, zeichne(t, { x = 0, y = 400, s = 2, lauf = 0, hin = 0, flip = false, kopf = 0 } = {}) {
    g.visible = true; g.position.set(x, y, 0); g.scale.set(flip ? -s : s, s, 1);
    koerper.position.y = -110 * hin + 12 * Math.abs(Math.sin(lauf)) * (1 - hin);
    beine.forEach((L, i) => { L.rotation.z = (1 - hin) * 0.42 * Math.sin(lauf + (i % 2) * Math.PI); L.scale.y = 1 - 0.72 * hin; L.position.y = 150 - 110 * hin; });
    kopfG.rotation.z = kopf + 0.12 * hin - 0.05 * Math.sin(lauf); } };
}

// ---------------------------------------------------------------------------------------------------- Fäden von Doflamingo (M01, M05)
/** n Fäden von Punkten oben (von[]) zu Punkten unten (nach[]); zeichne(t, von[], nach[], k). Fäden sirren (leichtes Schwingen), k = Anteil der Länge. */
export function faeden(b, ebene = 72, n = 5, farbe = 0xffd6ee) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) {
    const rand = form(b.stil, [[0, -1], [1, -1], [1, 1], [0, 1]], 0x5a1e46, { kontur: 0, ordnung: i * 2 }), kern = form(b.stil, [[0, -1], [1, -1], [1, 1], [0, 1]], farbe, { kontur: 0, ordnung: i * 2 + 1 });
    g.add(rand); g.add(kern); ms.push([rand, kern]);
  }
  g.visible = false;
  return { gruppe: g, zeichne(t, von, nach, k = 1) {
    g.visible = k > 0.02;
    ms.forEach(([r, c], i) => {
      const a = von[i % von.length], z = nach[i % nach.length], dx = z[0] - a[0], dy = z[1] - a[1], L = Math.hypot(dx, dy) * k, w = 5.5 + 1.2 * Math.sin(t * 11 + i);
      for (const [m, d] of [[r, w + 3.5], [c, w]]) { m.position.set(a[0], a[1], 0); m.rotation.z = Math.atan2(dy, dx) + 0.012 * Math.sin(t * 9 + i * 1.9); m.scale.set(L, d * 0.5, 1); }
    });
  } };
}

// ---------------------------------------------------------------------------------------------------- Messung (Konsole: MESS|szene|t|Figurhöhe %|kamera x,y,zoom)
export function messe(b, id, t, figs) {
  if (!b.__m) { b.__m = true; const o = b.schaue.bind(b); b.schaue = (x, y, z, r) => { b.__cam = [x, y, z]; return o(x, y, z, r); }; }
  if (Math.round(t * 30) % 5 !== 0 || !b.__cam) return;
  let h = 0;
  for (const f of figs) { if (!f || !f.wurzel.visible) continue; const m = masse(f), sc = f.wurzel.scale.x, kp = kopfPunkt(f); h = Math.max(h, (kp[1] + m.kopfH * 0.55 * sc - f.wurzel.position.y) * b.__cam[2] / 1920); }
  console.log('MESS|' + id + '|' + t.toFixed(2) + '|' + Math.round(h * 100) + '|' + b.__cam.map((v) => v.toFixed(0)).join(','));
}

// ---------------------------------------------------------------------------------------------------- Wasser mit Wellenrand um die Beine
/** Wasserstreifen (Wellenkante + Schaumlinie): zeichne(t, x, y, k) – Mitte x, Wasserlinie y, k 0..1 (Höhe), breit ≈ 520. */
export function wasserStreifen(b, ebene = 70, { breit = 520, hoch = 150, farbe = 0x4a94c8 } = {}) {
  const g = gruppe(b, ebene), P = 90, n = Math.ceil(breit / P) + 3, top = [], kante = [];
  for (let i = 0; i <= n * 6; i++) { const x = -P + i * P / 6; top.push([x, 10 * Math.sin(i / 6 * Math.PI * 2)]); }
  const flaeche = [...top, [top[top.length - 1][0], -hoch], [top[0][0], -hoch]];
  const w = new THREE.Group(); g.add(w);
  w.add(form(b.stil, flaeche, farbe, { kontur: 0, ordnung: 0 }));
  w.add(form(b.stil, strich(top, 5, 6), 0xf2fbff, { kontur: 0, ordnung: 1 }));
  void kante; g.visible = false;
  return { gruppe: g, zeichne(t, x, y, k = 1) { g.visible = k > 0.03; w.position.set(x - breit / 2 - ((t * 55) % P) + P * 0.5, y, 0); g.scale.set(1, k, 1); g.position.set(0, y * (1 - k), 0); } };
}

// ---------------------------------------------------------------------------------------------------- Flamme (Ace-Silhouette aus züngelnden Schichten)
/** flamme(b, ebene).zeichne(t, x, y, s, k): Zungen in 3 Schichten (rot/orange/gelb), Kopf-Umriss oben. k 0..1 = Höhe. */
export function flamme(b, ebene = 74) {
  const g = gruppe(b, ebene), z = [];
  const zunge = (w, h) => [[-w, 0], [-w * 0.95, h * 0.35], [-w * 0.45, h * 0.62], [-w * 0.15, h * 0.8], [0, h], [w * 0.2, h * 0.7], [w * 0.55, h * 0.5], [w, h * 0.25], [w * 0.85, 0]];
  const reihe = [[0, 10, 60, 190], [-45, 20, 48, 150], [45, 20, 48, 150], [-90, 40, 40, 110], [90, 40, 40, 110], [-20, 120, 50, 160], [25, 120, 50, 150], [0, 220, 44, 120], [-120, 90, 34, 120], [120, 90, 34, 120]];
  [[0xd8301a, 1.0, 0], [0xff8a22, 0.78, 1], [0xffd45a, 0.5, 2]].forEach(([f, sc, o]) => reihe.forEach(([x, y, w, h], i) => {
    const m = form(b.stil, zunge(w * sc, h * sc), f, { kontur: 0, ordnung: o * 20 + i }); m.position.set(x, y * (1 - 0.15 * o), 0); g.add(m); z.push([m, i, x, y * (1 - 0.15 * o)]);
  }));
  const kopf = form(b.stil, ellipse(0, 355, 38, 42, 0, 20), 0xffe07a, { kontur: 0, ordnung: 70 }); g.add(kopf);
  const hut = form(b.stil, ellipse(0, 395, 80, 12, 0, 18), 0xffb040, { kontur: 0, ordnung: 71 }); g.add(hut);
  g.add(form(b.stil, chaikin([[-44, 398], [-40, 428], [-14, 440], [0, 432], [14, 440], [40, 428], [44, 398]], 2), 0xffb040, { kontur: 0, ordnung: 72 }));                 // Hutkrone mit Delle
  g.add(form(b.stil, chaikin([[-118, 210], [-112, 286], [-60, 318], [0, 322], [60, 318], [112, 286], [118, 210], [70, 150], [-70, 150]], 2), 0xffc452, { kontur: 0, ordnung: 60 })); // Schultern und Brust
  for (const s of [-1, 1]) g.add(form(b.stil, strich([[s * 104, 280], [s * 150, 200], [s * 140, 120]], 34, 6), 0xffc452, { kontur: 0, ordnung: 61 }));                     // Arme (Fäuste in der Hüfte)
  g.visible = false;
  return { gruppe: g, zeichne(t, x, y, s = 1, k = 1) {
    g.visible = k > 0.02; g.position.set(x, y, 0); g.scale.set(s, s * k, 1);
    z.forEach(([m, i, x0, y0]) => { m.rotation.z = 0.16 * Math.sin(t * 9 + i * 1.7); m.scale.set(0.92 + 0.1 * Math.sin(t * 12 + i), 0.85 + 0.25 * Math.sin(t * 15 + i * 2.1), 1); m.position.set(x0 + 5 * Math.sin(t * 7 + i), y0, 0); });
  } };
}

// ---------------------------------------------------------------------------------------------------- Risse im Boden / Krater
/** Risse, die ab t0 von (x, y) nach außen wachsen und orange glühen: zeichne(t, t0, x, y, laenge). */
export function risse(b, ebene = 60, n = 7) {
  const g = gruppe(b, ebene), l = [];
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1)) * Math.PI - (i % 2 ? 0.05 : 0), pts = []; let px = 0, py = 0;
    for (let j = 0; j <= 8; j++) { pts.push([px, py]); const aa = a + (zufall(5, i * 9 + j) - 0.5) * 0.9; px += Math.cos(aa) * 70; py += Math.sin(aa) * 26 * (j % 2 ? 1 : -0.4); }
    const dunkel = form(b.stil, strich(pts, 12, 6), 0x2a1c18, { kontur: 0, ordnung: i * 2 }), glut = form(b.stil, strich(pts, 4, 6), 0xff8a22, { kontur: 0, ordnung: i * 2 + 1 });
    g.add(dunkel); g.add(glut); l.push([dunkel, glut, i]);
  }
  g.visible = false;
  return { gruppe: g, zeichne(t, t0, x, y, laenge = 1) {
    const u = klemme((t - t0) / 0.5, 0, 1); g.visible = u > 0.02; g.position.set(x, y, 0);
    l.forEach(([d, c, i]) => { const s = u * laenge * (0.7 + 0.5 * zufall(6, i)); for (const m of [d, c]) { m.scale.set(s * (i % 2 ? -1 : 1), s * 0.8, 1); } });
  } };
}
/** Fleischkeule (Knochen + Fleisch): zeichne(x, y, rot, s). */
export function fleisch(b, ebene = 68) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, strich([[-40, 0], [-170, 0]], 16, 6), 0xf2e8d0, { kontur: 1, ordnung: 0 })); g.add(form(b.stil, ellipse(-180, 14, 16, 14, 0, 10), 0xf2e8d0, { kontur: 1, ordnung: 1 })); g.add(form(b.stil, ellipse(-180, -14, 16, 14, 0, 10), 0xf2e8d0, { kontur: 1, ordnung: 1 }));
  g.add(form(b.stil, ellipse(10, 0, 70, 52, 0, 22), 0xb0602a, { kontur: 1.4, ordnung: 2 })); g.add(form(b.stil, ellipse(-4, 16, 40, 18, 0.2, 14), 0xd88a48, { kontur: 0, ordnung: 3 }));
  g.visible = false;
  return { gruppe: g, zeichne(x, y, rot = 0, s = 0.6, an = true) { g.visible = !!an; g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(s); } };
}

// ---------------------------------------------------------------------------------------------------- Runde 3: Spielzeug, Kolosseum, Bart, Stumpf, Treffer
const RE = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** Lebender Blechsoldat (Dressrosa-Spielzeug) mit Gesicht, marschiert. Ursprung = Füße, Höhe ≈ 740. zeichne(t, x, y, s, { flip, an }). */
export function blechsoldat(b, ebene = 58) {
  const st = b.stil, g = gruppe(b, ebene), F = (pts, f, o = {}) => form(st, pts, f, { kontur: 1.3, ...o });
  const bein = [-1, 1].map((s, i) => { const L = new THREE.Group(); L.position.set(s * 40, 250, 0); L.add(F(RE(-28, -230, 28, 6), 0x2f4a8a, { ordnung: 1 })); L.add(F(RE(-6, -230, 6, 0), 0xe8c040, { kontur: 0, ordnung: 2 })); L.add(F(chaikin([[-32, -252], [44, -252], [50, -232], [34, -214], [-32, -214]], 1), 0x1c1c26, { ordnung: 3 })); g.add(L); return L; });
  const koerper = new THREE.Group(); g.add(koerper);
  koerper.add(F(strich([[-90, 372], [-150, 372]], 12, 4), 0xb8b8c4, { ordnung: 0 })); koerper.add(F(ellipse(-172, 372, 26, 36, 0, 16), 0xd8d8e0, { ordnung: 0 })); koerper.add(F(ellipse(-172, 372, 11, 19, 0, 12), 0x8a8a98, { kontur: 0, ordnung: 1 }));   // Aufziehschlüssel
  koerper.add(F([[-84, 244], [84, 244], [96, 474], [-96, 474]], 0xc8302a, { ordnung: 4 }));
  koerper.add(F(strich([[-90, 468], [60, 250]], 16, 2), 0xf4f0e6, { kontur: 0, ordnung: 5 })); koerper.add(F(strich([[90, 468], [-60, 250]], 16, 2), 0xf4f0e6, { kontur: 0, ordnung: 5 }));
  koerper.add(F(RE(-88, 244, 88, 276), 0x1c1c26, { ordnung: 6 })); koerper.add(F(RE(-16, 240, 16, 280), 0xe8c040, { ordnung: 7 }));
  for (const y of [318, 368, 418]) koerper.add(F(ellipse(0, y, 10, 10, 0, 10), 0xe8c040, { kontur: 0.8, ordnung: 7 }));
  for (const s of [-1, 1]) koerper.add(F(ellipse(s * 100, 470, 34, 16, 0, 14), 0xe8c040, { ordnung: 8 }));
  const arm = [-1, 1].map((s) => { const A = new THREE.Group(); A.position.set(s * 104, 456, 0); A.add(F(RE(-22, -170, 22, 8), 0xc8302a, { ordnung: 9 })); A.add(F(RE(-24, -172, 24, -150), 0xe8c040, { kontur: 0.8, ordnung: 10 })); A.add(F(ellipse(0, -192, 24, 26, 0, 14), 0xf4f0e6, { ordnung: 10 })); koerper.add(A); return A; });
  const kopf = new THREE.Group(); kopf.position.set(0, 474, 0); koerper.add(kopf);
  kopf.add(F(RE(-18, -6, 18, 20), 0xe8c8a0, { ordnung: 10 }));
  kopf.add(F(ellipse(0, 72, 68, 62, 0, 28), 0xf2d2aa, { ordnung: 11 }));
  for (const s of [-1, 1]) { kopf.add(F(ellipse(s * 40, 54, 15, 11, 0, 12), 0xf08a80, { kontur: 0, ordnung: 12 })); kopf.add(F(ellipse(s * 25, 84, 9, 12, 0, 12), 0x16161c, { kontur: 0, ordnung: 13 })); kopf.add(F(ellipse(s * 25 + 3, 88, 3, 4, 0, 8), 0xffffff, { kontur: 0, ordnung: 14 })); kopf.add(F(strich([[s * 12, 104], [s * 40, 110]], 6, 3), 0x3a2618, { kontur: 0, ordnung: 13 })); }
  kopf.add(F(chaikin([[-36, 50], [-14, 60], [0, 54], [14, 60], [36, 50], [18, 42], [0, 46], [-18, 42]], 1), 0x3a2618, { kontur: 0, ordnung: 14 }));                                  // Schnurrbart
  kopf.add(F(chaikin([[-16, 32], [0, 24], [16, 32], [0, 28]], 1), 0x7a2a22, { kontur: 0, ordnung: 14 }));                                                                         // Mund
  kopf.add(F([[-62, 112], [62, 112], [54, 262], [-54, 262]], 0x1c1c26, { ordnung: 15 })); kopf.add(F(RE(-64, 110, 64, 136), 0xe8c040, { ordnung: 16 }));
  kopf.add(F(chaikin([[-74, 108], [74, 108], [84, 96], [-84, 96]], 1), 0x1c1c26, { ordnung: 16 })); kopf.add(F(ellipse(0, 180, 20, 24, 0, 12), 0xe8c040, { ordnung: 17 }));
  kopf.add(F(chaikin([[-12, 262], [-20, 300], [0, 324], [20, 300], [12, 262]], 2), 0xd04a4e, { ordnung: 17 }));                                                                  // Federbusch
  g.traverse((o) => { if (o.isGroup) o.renderOrder = ebene; }); g.visible = false;
  return { gruppe: g, zeichne(t, x, y, s = 1, { flip = false, an = true, ph = 0 } = {}) {
    g.visible = !!an; if (!an) return; const p = t * 7 + ph, hub = Math.abs(Math.sin(p));
    g.position.set(x, y + 252 * s + 10 * s * hub, 0); g.scale.set(flip ? -s : s, s, 1); g.position.y -= 252 * s;
    bein.forEach((L, i) => { L.rotation.z = 0.5 * Math.sin(p + i * Math.PI); }); arm.forEach((A, i) => { A.rotation.z = -0.55 * Math.sin(p + i * Math.PI); });
    koerper.position.y = 8 * hub; kopf.rotation.z = 0.05 * Math.sin(p * 0.5);
  } };
}
/** Lebender Stoffbär (Dressrosa-Spielzeug) mit Knopfauge und Flicken, watschelt und winkt. Ursprung = Füße, Höhe ≈ 520. zeichne(t, x, y, s, { flip, an, wink }). */
export function stoffbaer(b, ebene = 58) {
  const st = b.stil, g = gruppe(b, ebene), F = (pts, f, o = {}) => form(st, pts, f, { kontur: 1.3, ...o }), BR = 0xb8875a, HE = 0xe6c79c, DU = 0x8a6038;
  const alles = new THREE.Group(); g.add(alles);
  const bein = [-1, 1].map((s) => { const L = new THREE.Group(); L.position.set(s * 56, 96, 0); L.add(F(ellipse(0, -44, 44, 60, 0, 18), BR, { ordnung: 1 })); L.add(F(ellipse(s * 4, -84, 34, 18, 0, 14), HE, { kontur: 0.8, ordnung: 2 })); alles.add(L); return L; });
  const arm = [-1, 1].map((s) => { const A = new THREE.Group(); A.position.set(s * 112, 262, 0); A.add(F(ellipse(0, -62, 36, 82, 0, 18), BR, { ordnung: s < 0 ? 2 : 9 })); A.add(F(ellipse(0, -118, 22, 18, 0, 12), HE, { kontur: 0.8, ordnung: s < 0 ? 3 : 10 })); alles.add(A); return A; });
  alles.add(F(ellipse(0, 196, 124, 140, 0, 30), BR, { ordnung: 4 })); alles.add(F(ellipse(0, 180, 78, 94, 0, 24), HE, { kontur: 0, ordnung: 5 }));
  alles.add(F(strich([[0, 90], [0, 270]], 4, 2), DU, { kontur: 0, ordnung: 6 })); for (let i = 0; i < 6; i++) alles.add(F(strich([[-10, 108 + i * 28], [10, 108 + i * 28]], 4, 2), DU, { kontur: 0, ordnung: 6 }));                      // Naht
  alles.add(F([[38, 208], [92, 216], [86, 268], [32, 258]], 0x5a8ac0, { kontur: 1, ordnung: 7 })); for (const [a, c] of [[[32, 232], [46, 236]], [[62, 262], [64, 276]], [[90, 242], [100, 244]], [[64, 200], [66, 212]]]) alles.add(F(strich([a, c], 4, 2), 0xf4f0e6, { kontur: 0, ordnung: 8 }));
  const kopf = new THREE.Group(); kopf.position.set(0, 318, 0); alles.add(kopf);
  for (const s of [-1, 1]) { kopf.add(F(ellipse(s * 84, 150, 40, 40, 0, 18), BR, { ordnung: 10 })); kopf.add(F(ellipse(s * 84, 148, 22, 22, 0, 14), HE, { kontur: 0, ordnung: 11 })); }
  kopf.add(F(ellipse(0, 74, 110, 96, 0, 30), BR, { ordnung: 12 })); kopf.add(F(ellipse(0, 46, 52, 38, 0, 20), HE, { kontur: 0.8, ordnung: 13 }));
  kopf.add(F(ellipse(0, 60, 15, 11, 0, 12), 0x1c1418, { kontur: 0, ordnung: 14 })); kopf.add(F(strich([[0, 50], [0, 36]], 4, 2), 0x1c1418, { kontur: 0, ordnung: 14 })); kopf.add(F(strich([[-22, 34], [-10, 28], [0, 34], [10, 28], [22, 34]], 4, 2), 0x1c1418, { kontur: 0, ordnung: 14 }));
  kopf.add(F(ellipse(-40, 96, 12, 14, 0, 12), 0x1c1418, { kontur: 0, ordnung: 14 })); kopf.add(F(ellipse(-37, 101, 4, 5, 0, 8), 0xffffff, { kontur: 0, ordnung: 15 }));
  kopf.add(F(ellipse(40, 96, 17, 17, 0, 14), 0x3a2c44, { kontur: 1, ordnung: 14 })); kopf.add(F(strich([[32, 88], [48, 104]], 3.5, 2), 0xf4f0e6, { kontur: 0, ordnung: 15 })); kopf.add(F(strich([[32, 104], [48, 88]], 3.5, 2), 0xf4f0e6, { kontur: 0, ordnung: 15 }));   // Knopfauge
  for (const s of [-1, 1]) alles.add(F([[0, 320], [s * 62, 350], [s * 62, 290]], 0xd04a4e, { kontur: 1, ordnung: 16 })); alles.add(F(ellipse(0, 320, 16, 16, 0, 12), 0xb0343a, { kontur: 1, ordnung: 17 }));       // Schleife
  g.traverse((o) => { if (o.isGroup) o.renderOrder = ebene; }); g.visible = false;
  return { gruppe: g, zeichne(t, x, y, s = 1, { flip = false, an = true, wink = 0, ph = 0 } = {}) {
    g.visible = !!an; if (!an) return; const p = t * 5.2 + ph;
    g.position.set(x, y + 14 * s * Math.abs(Math.sin(p)), 0); g.scale.set(flip ? -s : s, s, 1);
    alles.rotation.z = 0.08 * Math.sin(p); bein.forEach((L, i) => { L.rotation.z = 0.32 * Math.sin(p + i * Math.PI); });
    arm[0].rotation.z = 0.3 * Math.sin(p + Math.PI); arm[1].rotation.z = 0.3 * Math.sin(p) * (1 - wink) + wink * (2.5 + 0.35 * Math.sin(t * 11)); kopf.rotation.z = -0.07 * Math.sin(p) + 0.05 * Math.sin(t * 1.3);
  } };
}
/** Kolosseum auf einem Hügel voller roter Blumen (Dressrosa). Ursprung = Fuß des Baus (Mitte). zeichne(t, x, y, s, an). */
export function kolosseum(b, ebene = 27) {
  const st = b.stil, g = gruppe(b, ebene), F = (pts, f, o = {}) => form(st, pts, f, { kontur: 1.2, ...o });
  g.add(F(chaikin([[-1500, -560], [-1300, -200], [-800, -40], [-300, 20], [300, 20], [800, -40], [1300, -200], [1500, -560]], 2), 0x7fae62, { ordnung: 0 }));
  g.add(F(chaikin([[-1500, -560], [-1250, -330], [-700, -200], [0, -160], [700, -200], [1250, -330], [1500, -560]], 2), 0x6a9a52, { kontur: 0, ordnung: 1 }));
  const blumen = [];
  for (let i = 0; i < 110; i++) { const u = zufall(71, i), v = zufall(72, i), x = (u - 0.5) * 2300, y = -40 - v * 360 - Math.abs(x) * 0.12, r = 13 + 12 * zufall(73, i) + v * 12;
    const m = F(ellipse(0, 0, r, r * 0.8, 0, 8), [0xd0343c, 0xe8505a, 0xf07a86, 0xb82430][i % 4], { kontur: 0.6, ordnung: 2 + (i % 20) }); m.position.set(x, y, 0); g.add(m); m.add(form(st, ellipse(0, 0, r * 0.3, r * 0.25, 0, 6), 0xf6d860, { kontur: 0, ordnung: 30 })); blumen.push([m, i]); }
  g.add(F([[-560, 0], [560, 0], [520, 250], [470, 372], [-470, 372], [-520, 250]], 0xeadfc8, { ordnung: 40 }));
  g.add(F([[-560, 0], [-420, 0], [-380, 372], [-470, 372], [-520, 250]], 0xd2c4a6, { kontur: 0, ordnung: 41 }));
  for (let k = 0; k < 3; k++) { const yy = 34 + k * 112, n = 11 - k; for (let i = 0; i < n; i++) { const xx = (i - (n - 1) / 2) * 88; g.add(F([[xx - 24, yy], [xx + 24, yy], [xx + 24, yy + 52], [xx + 14, yy + 76], [xx, yy + 84], [xx - 14, yy + 76], [xx - 24, yy + 52]], 0x5a4a46, { kontur: 0.9, ordnung: 42 })); } g.add(F(RE(-540 + k * 22, yy - 16, 540 - k * 22, yy - 6), 0xc8b898, { kontur: 0, ordnung: 43 })); }
  g.add(F(RE(-490, 372, 490, 404), 0xc8b898, { ordnung: 44 }));
  const fahnen = [-360, -120, 120, 360].map((x, i) => { g.add(F(RE(x - 4, 404, x + 4, 520), 0x6a4a34, { kontur: 0.8, ordnung: 45 })); const f = F([[0, 0], [96, -22], [0, -52]], i % 2 ? 0x4a8abe : 0xd04a4e, { kontur: 1, ordnung: 46 }); f.position.set(x + 4, 520, 0); g.add(f); return f; });
  g.visible = false;
  return { gruppe: g, zeichne(t, x, y, s = 1, an = true) { g.visible = !!an; if (!an) return; g.position.set(x, y, 0); g.scale.setScalar(s);
    fahnen.forEach((f, i) => { f.scale.set(1 + 0.12 * Math.sin(t * 5 + i), 1, 1); f.rotation.z = 0.08 * Math.sin(t * 4 + i * 1.7); }); blumen.forEach(([m, i]) => { m.rotation.z = 0.25 * Math.sin(t * 1.6 + i); }); } };
}
/** Falscher Bart (Ruffy als „Lucy“): Vollbart mit Strähnen und Schnurrbart, Ursprung = Kinnmitte (Oberkante des Barts auf Mundhöhe). g.position/scale/rotation setzt die Szene. */
export function falscherBart(b, ebene = 70) {
  const st = b.stil, g = gruppe(b, ebene);
  g.add(form(st, chaikin([[-66, 26], [-74, -18], [-62, -62], [-46, -74], [-40, -104], [-22, -100], [-12, -132], [0, -118], [12, -134], [24, -100], [40, -106], [46, -74], [62, -62], [74, -18], [66, 26], [36, 6], [0, -4], [-36, 6]], 2), 0x4a3020, { kontur: 1.4, ordnung: 0 }));
  for (const [x, y, l] of [[-44, -6, 46], [-24, -14, 66], [0, -18, 78], [24, -14, 66], [44, -6, 46]]) g.add(form(st, strich([[x, y], [x * 0.9, y - l * 0.5], [x * 0.7, y - l]], 5, 3), 0x6f4c30, { kontur: 0, ordnung: 1 }));
  g.add(form(st, chaikin([[0, 30], [-22, 44], [-58, 30], [-74, 14], [-40, 14], [0, 18], [40, 14], [74, 14], [58, 30], [22, 44]], 2), 0x3a2416, { kontur: 1.1, ordnung: 2 }));
  g.visible = false; return g;
}
/** Baumstumpf mit Jahresringen (für die drei Sake-Schalen). Ursprung = Mitte der Schnittfläche. */
export function baumstumpf(b, ebene = 39) {
  const st = b.stil, g = gruppe(b, ebene);
  g.add(form(st, chaikin([[-420, 0], [-440, -260], [-560, -420], [-380, -400], [-200, -470], [0, -420], [200, -470], [380, -400], [560, -420], [440, -260], [420, 0]], 1), 0x6a4a30, { kontur: 1.6, ordnung: 0 }));
  for (const x of [-300, -120, 90, 280]) g.add(form(st, strich([[x, -50], [x - 12, -210], [x + 10, -360]], 7, 3), 0x4a3220, { kontur: 0, ordnung: 1 }));
  g.add(form(st, ellipse(0, 0, 420, 92, 0, 36), 0xd8b888, { kontur: 1.6, ordnung: 2 }));
  for (const [rx, ry] of [[330, 70], [230, 48], [130, 27], [50, 10]]) g.add(form(st, strich(ellipse(0, 0, rx, ry, 0, 30).concat([ellipse(0, 0, rx, ry, 0, 30)[0]]), 4, 2), 0xb08a5a, { kontur: 0, ordnung: 3 }));
  g.visible = false; return g;
}
/** Treffer-Stern (Schlag sitzt): zeichne(t, t0, x, y, s) – platzt in 0,35 s auf und verschwindet. */
export function treffer(b, ebene = 75) {
  const st = b.stil, g = gruppe(b, ebene), za = (n, r0, r1, ph = 0) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = ph + i / (n * 2) * Math.PI * 2, r = i % 2 ? r0 : r1 * (0.8 + 0.4 * zufall(91, i)); p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; };
  g.add(form(st, za(11, 120, 300), 0xffd45a, { kontur: 1.6, ordnung: 0 })); g.add(form(st, za(9, 70, 190, 0.3), 0xfff6d8, { kontur: 0, ordnung: 1 }));
  g.visible = false;
  return { gruppe: g, zeichne(t, t0, x, y, s = 1) { const u = (t - t0) / 0.38; g.visible = u >= 0 && u < 1; if (!g.visible) return; g.position.set(x, y, 0); g.scale.setScalar(s * (0.35 + 0.9 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2))); g.rotation.z = 0.5 * u; } };
}
export { klemme, anteil, ease, weich };
