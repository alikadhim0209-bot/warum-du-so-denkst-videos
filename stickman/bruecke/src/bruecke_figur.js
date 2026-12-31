// Figuren der Folge "bruecke": Aussehen (LOOKS), Ohren, hochstehende Tolle mit Nachfedern, Kleider, und ein raeumlicher Koerper fuer alles, was liegt, fliegt oder getragen wird.
// Einheiten der Zeichnung: Kopfradius = 1, y nach unten. Koerper3D: Meter, Weltkoordinaten.
import * as THREE from 'three';
import { TUSCHE, HELL, TAU, GR, kl, mi, farbe, kreisverlauf, setzeLicht, flaeche, linie, kreis, pinsel, kurve, heller, dunkler } from './figur_mal.js';
import { malKopf, malKopfHinten } from './figur_kopf.js';
import { LICHT, GESICHTER, RADIUS, strichstaerke } from './figur.js';
const V = THREE.Vector3;
// Laternenlicht auf der Bruecke: Figuren bleiben hell und satt, warme Kante von den Laternen links
LICHT.laterne = { ...LICHT.nacht, ton: '#f3effa', seite: -1, rand: '#ff9d3c' };

// ---------- Ohren ----------
// Rund, in Linienstaerke der Figur; sitzt auf der Kopfkugel, dadurch in jeder Drehung richtig. Linkes Ohr der Figur = s 1 (von vorn gesehen rechts im Bild)
function ohr(c, S, s, klecks, haut) {
  const p = S.k.lb(s * 90, -3), w = S.lw, L = Math.hypot(p[0], p[1]) || 1, aussen = kl(L), x = p[0] * (1 + 0.1 * aussen), y = p[1] * 1.02;
  const ry = 0.25, rx = mi(0.215, 0.185, aussen), d = Math.atan2(p[1], p[0]) * aussen * 0.25, r = (p[0] >= 0 ? 1 : -1);
  kreis(c, x, y, rx, haut, ry, w * 0.95, TUSCHE, d);
  // Innenbogen wie beim gemalten Ohr am Boden
  linie(c, [[x + r * rx * 0.02, y - ry * 0.5], [x + r * rx * 0.55, y - ry * 0.28], [x + r * rx * 0.52, y + ry * 0.18], [x + r * rx * 0.05, y + ry * 0.45]], w * 0.72, TUSCHE, 1, 3);
  if (klecks > 0) {
    const k = klecks * 0.52, P = [], Z = [1.1, 0.95, 1.16, 0.92, 1.08, 0.9, 1.18, 0.94, 1.1, 0.92];
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.3; P.push([x + r * 0.1 + Math.cos(a) * 0.22 * Z[i] * k, y - 0.2 + Math.sin(a) * 0.17 * Z[i] * k]); }
    const T = [[x + r * 0.2 - 0.036, y - 0.18], [x + r * 0.2 - 0.036, y + 0.05 * k], [x + r * 0.2, y + 0.13 * k], [x + r * 0.2 + 0.036, y + 0.05 * k], [x + r * 0.2 + 0.036, y - 0.18]];
    c.lineJoin = 'round';
    for (const [f, b] of [[TUSCHE, w * 1.5], ['#ffffff', 0]]) for (const [Q, e] of [[T, 1.2], [P, 3]]) { c.beginPath(); kurve(c, Q, e); if (b) { c.lineWidth = b; c.strokeStyle = farbe(f); c.stroke(); } c.fillStyle = farbe(f); c.fill(); }
    pinsel(c, [[x + r * 0.08 - 0.1 * k, y - 0.16], [x + r * 0.08, y - 0.135], [x + r * 0.08 + 0.1 * k, y - 0.16]], 0.03, '#b9c6e2', { a: 0.9 });
    for (const [dx, dy, q] of [[0.5, -0.46, 0.036], [0.24, -0.62, 0.028]]) kreis(c, x + r * dx * k, y + dy * k, q, '#ffffff', q, w * 0.45);
  }
}
const zeigohr = (vorn) => (c, K, S, look) => {
  if (K.nurhut) return;
  for (const s of [-1, 1]) { const p = S.k.lb(s * 90, -3), davor = p[2] > 0.13; if (davor !== vorn || (p[2] < -0.45 && Math.cos(S.gier) > 0)) continue; ohr(c, S, s, s > 0 ? (K.gesicht.klecks ?? look.klecks ?? 0) : 0, look.haut || '#fdf6f5'); }
};
// ---------- Tolle ----------
// Buescheln als gebogene Kegel im Raum: Wurzel (Laenge, Breite) auf der Kugel, Spitze ueber dem Kopf. feder -1..1 kippt die Spitzen (Aufprall), rueck = nach hinten gedrueckt
const BUESCHEL = [[-34, 50, -0.62, 0.42, 0.24], [34, 52, 0.66, 0.36, 0.22], [-20, 62, -0.3, 0.72, 0.27], [22, 62, 0.5, 0.74, 0.27], [2, 58, 0.16, 0.98, 0.32], [-8, 74, -0.1, 0.82, 0.27], [14, 52, 0.42, 0.56, 0.22]];
function tolle(c, S, look, G) {
  const f = G.feder || 0, q = G.federquer || 0, k = look.tollehoch || 1, w = S.lw, T = BUESCHEL.map(([l, b, sx, h, d], i) => {
    const W = [Math.cos(b * GR) * Math.sin(l * GR), -Math.sin(b * GR), Math.cos(b * GR) * Math.cos(l * GR)], e = 1 + 0.18 * Math.sin(i * 2.1);
    const sp = [sx * 0.95 + q * 0.4 * e, -0.9 - h * k * (1 - 0.42 * Math.abs(f)) + (f > 0 ? f * 0.25 : 0), W[2] * 0.6 + 0.12 + f * 0.75 * e];
    const m = [mi(W[0], sp[0], 0.35) - sx * 0.16, mi(W[1], sp[1], 0.62), mi(W[2], sp[2], 0.4)];
    return { a: S.k.dreh(W[0] * 0.86, W[1] * 0.86, W[2] * 0.86), m: S.k.dreh(...m), s: S.k.dreh(...sp), d };
  });
  const umriss = ({ a, m, s, d }) => {
    const L = [], R = []; for (let i = 0; i <= 10; i++) { const u = i / 10, v = 1 - u, P = [0, 1].map((j) => v * v * a[j] + 2 * u * v * m[j] + u * u * s[j]), D = [0, 1].map((j) => 2 * v * (m[j] - a[j]) + 2 * u * (s[j] - m[j])), n = Math.hypot(...D) || 1, b = d * Math.pow(1 - u, 0.74) * (1 + 0.25 * Math.sin(u * 3.1)); L.push([P[0] - (D[1] / n) * b, P[1] + (D[0] / n) * b]); R.push([P[0] + (D[1] / n) * b, P[1] - (D[0] / n) * b]); } return [L, R];
  };
  const weg = ([L, R]) => { c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); [...R].reverse().forEach((p) => c.lineTo(...p)); c.closePath(); };
  const U = T.map(umriss), F = look.haarfarbe; c.lineJoin = 'round';
  c.strokeStyle = farbe(TUSCHE); c.lineWidth = w * 2; c.save(); c.beginPath(); c.rect(-5, -5, 10, 10); c.arc(0, 0, 0.93, 0, TAU); c.clip('evenodd'); for (const u of U) { weg(u); c.stroke(); } c.restore(); // im Kopf keine Kontur: die Tolle waechst aus dem Haar
  c.fillStyle = farbe(F); for (const u of U) { weg(u); c.fill(); }
  // Ansatz mit dem Deckhaar verschmelzen: keine Kante quer ueber den Kopf
  c.save(); c.beginPath(); c.arc(0, 0, 0.985, 0, TAU); c.clip(); for (const q of T) { const n = Math.hypot(q.a[0] - q.m[0], q.a[1] - q.m[1]) || 1, x = q.a[0] - ((q.m[0] - q.a[0]) / n) * 0.02, y = q.a[1] - ((q.m[1] - q.a[1]) / n) * 0.02; c.fillStyle = kreisverlauf(c, x, y, 0, q.d * 1.06, [[0, F, 1], [0.78, F, 1], [1, F, 0]]); c.beginPath(); c.arc(x, y, q.d * 1.06, 0, TAU); c.fill(); } c.restore();
  U.forEach(([L, R], i) => { pinsel(c, L.slice(2, 10).map((p, j) => [mi(p[0], R[j + 2][0], 0.24), mi(p[1], R[j + 2][1], 0.24)]), 0.075, heller(F, look.tolleglanz ?? 0.28), { a: 0.9, spitz: [0.1, 0.1] }); pinsel(c, R.slice(1, 9).map((p, j) => [mi(p[0], L[j + 1][0], 0.2), mi(p[1], L[j + 1][1], 0.2)]), 0.06, dunkler(F, 0.5), { a: 0.75, spitz: [0.1, 0.1] }); });
}
// weit aufgerissener Mund (gesicht: {mund:'eigen', maul: 0..1}); froh 0..1 zieht die Mundwinkel hoch
function maul(c, S, m, froh = 0) {
  const M = (x, y) => S.k.g(x, y).slice(0, 2), b = mi(0.2, 0.33, m), o = mi(0.42, 0.33, m) + 0.02, u = mi(0.55, 0.86, m), P = [], n = 14; for (let i = 0; i <= n; i++) { const q = i / n, x = mi(-b, b, q), e = Math.sin(Math.PI * q); P.push(M(x, o - 0.045 * e * (1 - froh) + 0.05 * e * froh - 0.05 * froh * (2 * q - 1) ** 2)); } for (let i = 1; i < 2 * n; i++) { const a = (i / (2 * n)) * Math.PI; P.push(M(Math.cos(a) * b * (1 - 0.06 * Math.sin(a)), o + (u - o) * Math.pow(Math.sin(a), 0.72))); }
  const weg = () => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); }; c.save(); weg(); c.lineJoin = 'round'; c.lineWidth = S.lw * 1.5; c.strokeStyle = farbe(TUSCHE); c.stroke(); c.fillStyle = farbe('#4a1020'); c.fill(); c.clip();
  const z = M(0.02, u + 0.02); kreis(c, z[0], z[1], b * 0.74, '#e0596f', (u - o) * 0.46); kreis(c, z[0], z[1] - (u - o) * 0.14, b * 0.46, '#f28d9c', (u - o) * 0.2); linie(c, [[z[0], z[1] - (u - o) * 0.36], [z[0] + 0.01, z[1]]], 0.018, '#b83a55', 0.8);
  const T = []; for (let i = 0; i <= n; i++) { const q = i / n; T.push(M(mi(-b, b, q), o - 0.09)); } for (let i = n; i >= 0; i--) { const q = i / n, e = Math.sin(Math.PI * q); T.push(M(mi(-b, b, q) * 0.94, o + 0.075 * Math.pow(e, 0.4))); } c.beginPath(); T.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = farbe('#fffdf8'); c.fill(); c.lineWidth = 0.02; c.strokeStyle = farbe('#cfc4d4'); c.stroke(); c.restore();
}
const mitKopf = (look, eigen) => ({ ...look,
  vorKopf(c, K, S) { zeigohr(false)(c, K, S, this); if (this.tolle && Math.cos(S.gier) * Math.cos(K.nick) < 0) tolle(c, S, this, K.gesicht); },
  nachKopf(c, K, S) { if (K.gesicht.maul && Math.cos(S.gier) > 0) maul(c, S, K.gesicht.maul, K.gesicht.froh); zeigohr(true)(c, K, S, this); if (this.tolle && Math.cos(S.gier) * Math.cos(K.nick) >= 0) tolle(c, S, this, K.gesicht); this.dazu?.(c, K, S); }, ...eigen });

// ---------- Kleider der stehenden Figuren ----------
const dufflecoat = (c, z) => {
  const { fleck, strich, band, naht, vor, V: P, hinten, f, L, X, B } = z, d = dunkler(f, 0.42), h = heller(f, 0.3);
  // Schattenseite
  c.save(); c.globalAlpha = 0.34; c.fillStyle = farbe(dunkler(f, 0.55)); c.beginPath(); c.moveTo(-L * 0.2, -2.4); c.quadraticCurveTo(-L * 0.42, -1, -L * 0.3, 1.2); c.lineTo(-L * 2, 1.2); c.lineTo(-L * 2, -2.4); c.fill(); c.restore();
  if (hinten) { strich([[180, -1.7], [180, 0.3]], 0.035, d); naht(-1.42, 0.03, d); fleck([[150, -0.72], [210, -0.72], [210, -0.56], [150, -0.56]], h, 0.025); }
  else {
    strich([[7, -1.75], [8, -0.9], [8, 0.4]], 0.04, TUSCHE, 0.9); naht(-1.42, 0.022, d, 0.8);
    for (const y of [-1.28, -0.95, -0.62]) { strich([[-18, y - 0.02], [4, y + 0.02], [26, y - 0.02]], 0.035, '#5a3a22'); const q = P(5, y); if (vor(5)) { c.save(); c.translate(q[0], q[1]); c.rotate(-0.12); flaeche(c, [[-0.15, -0.04], [0, -0.062], [0.15, -0.04], [0.17, 0], [0.15, 0.04], [0, 0.062], [-0.15, 0.04], [-0.17, 0]], '#8a5630', 0.026); linie(c, [[-0.1, -0.02], [0.1, -0.025]], 0.02, '#d9a066'); c.restore(); } }
    for (const s of [-1, 1]) { fleck([[s * 26, -0.42], [s * 58, -0.42], [s * 58, -0.05], [s * 42, 0.02], [s * 26, -0.05]], heller(f, 0.08), 0.024); strich([[s * 25, -0.34], [s * 59, -0.34]], 0.03, d); }
  }
  naht(0.2, 0.02, d, 0.8);
};
const kapuze = (c, f, w) => flaeche(c, [[-0.62, -1.72], [-0.7, -1.98], [-0.45, -2.2], [0.45, -2.2], [0.7, -1.98], [0.62, -1.72], [0.3, -1.54], [0, -1.5], [-0.3, -1.54]], f, w);
const rolli = (c, z) => {
  const { naht, band, f, strich, L, M } = z, d = dunkler(f, 0.45);
  c.save(); c.globalAlpha = 0.32; c.fillStyle = farbe(dunkler(f, 0.6)); c.beginPath(); c.moveTo(-L * 0.2, -2.4); c.quadraticCurveTo(-L * 0.42, -1, -L * 0.3, 0.4); c.lineTo(-L * 2, 0.4); c.lineTo(-L * 2, -2.4); c.fill(); c.restore();
  for (let g = -84; g <= 84; g += 14) strich([[g, -1.6], [g, -0.42]], 0.018, d, 0.5);
  band(-0.42, -0.24, dunkler(f, 0.16)); naht(-0.42, 0.024); band(-0.24, 0.4, z.hose); naht(-0.24, 0.026);
};
const anorak = (c, z) => {
  const { naht, band, f, strich, fleck, L, hinten } = z, d = dunkler(f, 0.45);
  c.save(); c.globalAlpha = 0.32; c.fillStyle = farbe(dunkler(f, 0.6)); c.beginPath(); c.moveTo(-L * 0.2, -2.4); c.quadraticCurveTo(-L * 0.42, -1, -L * 0.3, 0.4); c.lineTo(-L * 2, 0.4); c.lineTo(-L * 2, -2.4); c.fill(); c.restore();
  for (const y of [-1.3, -0.98, -0.66]) naht(y, 0.024, d, 0.85); band(-1.22, -1.08, '#e8f4f0'); naht(-1.22, 0.016); naht(-1.08, 0.016);
  if (!hinten) { strich([[0, -1.8], [0, -0.3]], 0.05, '#22303a'); strich([[0, -1.8], [0, -0.3]], 0.018, '#e9d27a'); for (const s of [-1, 1]) strich([[s * 34, -0.6], [s * 48, -0.36]], 0.035, d); }
  band(-0.3, -0.18, dunkler(f, 0.25)); naht(-0.3, 0.022); band(-0.18, 0.4, z.hose); naht(-0.18, 0.026);
};
const kragenpulli = (f) => (c, K, S) => { };
// ---------- Frisuren der beiden Freunde: in jeder Ansicht (vorn, hinten, oben) an der Silhouette zu erkennen ----------
// Rot: grosse runde Krause aus Locken auf einer Kugel um den Kopf
const LOCKEN = (() => { const L = [], n = 150; for (let i = 0; i < n; i++) { const b = Math.asin(1 - (2 * (i + 0.5)) / n) / GR, l = (((i * 137.508) % 360) + 360) % 360 - 180, a = Math.abs(l), min = a < 52 ? 34 : a < 78 ? mi(34, 20, (a - 52) / 26) : a < 104 ? mi(20, 12, (a - 78) / 26) : a < 128 ? mi(12, -26, (a - 104) / 24) : -30; if (b >= min) L.push([l, b, 0.255 + 0.045 * Math.sin(i * 2.7), i]); } return L; })();
function krause(c, K, S, look, vorn) {
  const F = look.haarfarbe, w = S.lw, wi = (K.wind || 0) * 0.05, P = LOCKEN.map(([l, b, r, i]) => { const p = S.k.lb(l, b), R = 1.17 + 0.05 * Math.sin(i * 1.9), q = 1 + 0.012 * Math.sin(K.t * 3 + i); return [p[0] * R * q + wi * (1 + p[1]), p[1] * R * q, p[2], r, i]; }).filter((p) => (vorn ? p[2] >= -0.02 : p[2] < 0.12)).sort((a, b) => a[2] - b[2]); if (!P.length) return;
  c.fillStyle = farbe(TUSCHE); c.beginPath(); for (const [x, y, , r] of P) { c.moveTo(x + r + w * 0.8, y); c.arc(x, y, r + w * 0.8, 0, TAU); } c.fill();
  c.fillStyle = farbe(F); c.beginPath(); for (const [x, y, , r] of P) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); if (!vorn) return;
  c.lineCap = 'round'; c.lineWidth = 0.05; const h1 = farbe(heller(F, 0.15)), h2 = farbe(heller(F, 0.32)); for (const [x, y, z, r, i] of P) { if (z < 0.1) continue; const a = i * 1.3; c.strokeStyle = i % 3 ? h1 : h2; c.beginPath(); c.arc(x, y, r * 0.62, a, a + 2.6); c.stroke(); c.beginPath(); c.arc(x + 0.02, y + 0.02, r * 0.26, a + 2, a + 5); c.stroke(); }
}
// Tuerkis: glattes Haar, langer Pony quer ueber die Stirn bis vor das eine Auge, glatte Straehnen bis unter die Ohren
function glattpony(c, K, S, look, vorn) {
  const F = look.haarfarbe, w = S.lw, wi = (K.wind || 0) * 0.1; if (!vorn) return;
  const SAUM = [[-180, -46], [-150, -46], [-118, -40], [-100, -24], [-84, -6], [-70, 6], [-54, 9], [-36, 10], [-16, 15], [4, 22], [24, 29], [46, 32], [62, 22], [76, 6], [92, -14], [112, -38], [150, -46], [180, -46]], P = [];
  for (let i = 1; i < SAUM.length; i++) for (let k = 0; k < 5; k++) { const u = k / 5, l = mi(SAUM[i - 1][0], SAUM[i][0], u), b = mi(SAUM[i - 1][1], SAUM[i][1], u) + (k % 5 === 0 ? -3.5 : k === 1 ? 2 : 0), p = S.k.lb(l, b); P.push([p[0], p[1], p[2]]); }
  // sichtbare Kugelhaelfte: Netz aus schmalen Vierecken vom Scheitel zum Saum, damit es von vorn, hinten und oben stimmt
  const zeichne = (dick, f) => { c.beginPath(); const n = P.length; for (let i = 0; i < n; i++) { const A = P[i], B = P[(i + 1) % n], o = S.k.lb(0, 90), Z = []; for (let j = 0; j <= 6; j++) { const u = j / 6; Z.push([A, B].map((p) => { const v = [mi(o[0], p[0], u), mi(o[1], p[1], u), mi(o[2], p[2], u)], L = Math.hypot(...v) || 1, R = (1.055 + 0.05 * Math.sin(u * 3)) / L; return [v[0] * R, v[1] * R, v[2]]; })); } for (let j = 0; j < 6; j++) { const [a, b] = Z[j], [d, e] = Z[j + 1]; if ((a[2] + b[2] + d[2] + e[2]) / 4 < -0.12) continue; const X = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) + (e[0] - b[0]) * (d[1] - e[1]) * 0; const Q = X > 0 ? [a, b, e, d] : [a, d, e, b]; c.moveTo(Q[0][0], Q[0][1]); for (const q of Q.slice(1)) c.lineTo(q[0], q[1]); c.closePath(); } } c.lineJoin = 'round'; if (dick) { c.lineWidth = dick; c.strokeStyle = farbe(f); c.stroke(); } c.fillStyle = farbe(f); c.fill('nonzero'); };
  zeichne(w * 1.7, TUSCHE); zeichne(0.012, F);
  const zug = (l0, b0, l1, b1, d, f) => { const T = []; for (let i = 0; i <= 6; i++) { const u = i / 6, p = S.k.lb(mi(l0, l1, u), mi(b0, b1, u ** 1.2)); if (p[2] < -0.05) return; T.push([p[0] * 1.06 + wi * u, p[1] * 1.06]); } pinsel(c, T, d, f, { a: 0.9, spitz: [0.15, 0.15] }); };
  const h1 = heller(F, 0.22), h2 = heller(F, 0.6); for (const [a, b, d, e, q, h] of [[50, 66, -60, 14, 0.05, h2], [46, 58, -34, 16, 0.035, h1], [58, 74, -78, 8, 0.045, h1], [40, 50, -8, 22, 0.03, h1], [70, 60, 84, 8, 0.045, h1], [120, 74, 112, -24, 0.05, h2], [150, 70, 150, -36, 0.035, h1], [180, 70, 180, -38, 0.05, h1], [-150, 70, -148, -36, 0.045, h2], [-110, 70, -106, -22, 0.035, h1]]) zug(a, b, d, e, q, h);
}
const eigenhaar = (malen) => ({ eigenhaar: true, haar: 'ohne', vorKopf(c, K, S) { malen(c, K, S, this, false); zeigohr(false)(c, K, S, this); }, nachKopf(c, K, S) { if (K.gesicht.maul && Math.cos(S.gier) > 0) maul(c, S, K.gesicht.maul, K.gesicht.froh); zeigohr(true)(c, K, S, this); malen(c, K, S, this, true); this.dazu?.(c, K, S); } });
export const BLOOKS = (() => {
  const kleiner = mitKopf({ name: 'kleiner', haar: 'dale', haarfarbe: '#4e2c1c', tolle: true, kleidung: 'kittel', farbe: '#e8ad1e', aermel: '#e8ad1e', besatz: '#5a3a22', malKleid: dufflecoat, hose: '#3b4668', saat: 0.3, groesse: 0.86, gesicht: { augen: 'offen', mund: 'laecheln' } });
  return {
    kleiner,
    freund1: mitKopf({ name: 'freund1', haar: 'kurz', haarfarbe: '#221c26', kleidung: 'hoodie', farbe: '#c4183a', aermel: '#c4183a', malKleid: rolli, rollkragen: '#c4183a', hose: '#4a4458', saat: 1.3, groesse: 1.2, bein: 1.12, statur: { breit: 1.12, schulter: 0.06 }, gesicht: { augen: 'offen', mund: 'grinsen' } }, eigenhaar(krause)),
    freund2: mitKopf({ name: 'freund2', haar: 'slick', haarfarbe: '#1d1c28', kleidung: 'hoodie', farbe: '#18a7a0', aermel: '#18a7a0', malKleid: anorak, hose: '#5b5470', saat: 2.3, groesse: 1.12, bein: 1.3, statur: { breit: 0.82 }, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' } }, eigenhaar(glattpony)),
    polizistin: mitKopf({ name: 'polizistin', haar: 'pferdeschwanz', haarfarbe: '#96382a', kleidung: 'hemd', farbe: '#9cc8ea', aermel: '#9cc8ea', hose: '#24365e', guertel: '#1c2030', wimpern: true, hut: { art: 'kappe', farbe: '#24458e', text: '' }, saat: 1.1, gesicht: { augen: 'offen', mund: 'zu' } }),
    bauarbeiter: mitKopf({ name: 'bauarbeiter', haar: 'kurz', haarfarbe: '#8f8b8e', bart: 'schnauzer', bartfarbe: '#8f8b8e', kleidung: 'warnweste', farbe: '#46608c', weste: '#ff7a1a', aermel: '#46608c', hose: '#4c5168', hut: { art: 'bauhelm', farbe: '#f4f5f8' }, saat: 2.0, statur: { breit: 1.12, bauch: 0.12 }, gesicht: { augen: 'halb', mund: 'laecheln' } }),
    alt: mitKopf({ name: 'alt', haar: 'dale', haarfarbe: '#c3c8d6', tolle: true, tolleglanz: 0.75, klecks: 1.35, kleidung: 'anzug', farbe: '#26397a', aermel: '#26397a', besatz: '#fbf9fb', manschette: true, rand: '#4d68b4', hose: '#22305e', innen: '#fbf9fb', krawatte: '#e8ad1e', saat: 0.3, groesse: 0.88, gesicht: { augen: 'strahlend', mund: 'grinsen' } }),
    gast1: mitKopf({ name: 'gast1', haar: 'dutt', haarfarbe: '#6e4a3a', kleidung: 'anzug', farbe: '#7a4f86', aermel: '#7a4f86', hose: '#4c3458', innen: '#fdfafd', wimpern: true, brille: { art: 'eckig', farbe: '#2a1c26' }, brillensitz: 'auf', saat: 1.6 }),
    gast2: mitKopf({ name: 'gast2', haar: 'glatze', haarfarbe: '#8a8088', bart: 'schnauzer', bartfarbe: '#8a8088', kleidung: 'anzug', farbe: '#4d6a5a', aermel: '#4d6a5a', hose: '#36483e', innen: '#fdfafd', krawatte: '#8c2f3a', statur: { breit: 1.14, bauch: 0.14 }, saat: 0.8 }),
    gast3: mitKopf({ name: 'gast3', haar: 'seite', haarfarbe: '#2c2a38', kleidung: 'anzug', farbe: '#8c5a34', aermel: '#8c5a34', hose: '#54382a', innen: '#fdfafd', krawatte: '#2f6f8c', groesse: 1.1, saat: 2.7 }),
  };
})();

// ---------- Kopf als Ebene zur Kamera, aber im Raum gedreht ----------
const bildH = () => Math.round(+(new URLSearchParams(location.search).get('w') || 1080) * (1920 / 1080));
const EB = new THREE.PlaneGeometry(1, 1);
export class Kopf3D {
  constructor(look, { groesse = 1, licht = 'laterne', ordnung = 3 } = {}) {
    this.look = look; this.r = RADIUS * groesse * (look.groesse || 1); this.licht = licht; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 64;
    this.tex = Object.assign(new THREE.CanvasTexture(this.cv), { colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, minFilter: THREE.LinearFilter });
    const m = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false }); m.color.setScalar(HELL);
    this.netz = new THREE.Mesh(EB, m); this.netz.userData.kind = 'figure'; this.tiefe = new THREE.Mesh(EB, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.5, colorWrite: false })); this.tiefe.userData.kind = 'noink';
    this.wurf = new THREE.Mesh(new THREE.SphereGeometry(this.r * 0.98, 20, 14), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); this.wurf.castShadow = true; this.wurf.userData.kind = 'noink';
    this.g = new THREE.Group(); this.g.add(this.netz, this.tiefe, this.wurf); for (const n of [this.netz, this.tiefe, this.wurf]) { n.frustumCulled = false; n.renderOrder = ordnung; }
  }
  // p Mittelpunkt, q Drehung (lokal: +z Gesicht, +y Scheitel, +x linkes Ohr), stauch [breit, hoch]
  zeige(p, q, cam, t, gesicht = {}, o = {}) {
    cam.updateMatrixWorld(); const ci = cam.getWorldQuaternion(new THREE.Quaternion()).invert(), d = p.clone().sub(cam.getWorldPosition(new V())).applyQuaternion(ci), vz = -d.z; this.g.visible = vz > 0.05; if (!this.g.visible) return this;
    // Blickstrahl statt Bildmitte: am Bildrand bleibt der Kopf rund und schaut richtig
    const zu = new THREE.Quaternion().setFromUnitVectors(d.clone().negate().normalize(), new V(0, 0, 1)), Q = zu.multiply(ci).multiply(q), X = new V(1, 0, 0).applyQuaternion(Q), U = new V(0, 1, 0).applyQuaternion(Q), F = new V(0, 0, 1).applyQuaternion(Q);
    const nick = Math.asin(kl(U.z, -1, 1)), gier = Math.atan2(-X.z, F.z), roll = Math.atan2(U.x, U.y);
    const H = bildH(), px = (H / (2 * Math.tan((cam.fov * GR) / 2) * vz)) * this.r, k = Math.min(px * 1.3, 480), n = Math.max(48, Math.ceil((k * 4.6) / 16) * 16), c = this.cv.getContext('2d'); if (this.cv.width !== n) { this.cv.width = this.cv.height = n; this.tex.dispose(); }
    const L = { ...LICHT[this.licht] }; setzeLicht(L); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n); c.setTransform(k, 0, 0, k, n / 2, n / 2 + 0.25 * k); c.rotate(roll); const st = o.stauch || [1, 1]; c.scale(st[0], st[1]); c.lineJoin = 'round';
    const lw = strichstaerke((px * 1280) / H), G = { augen: 'offen', brauen: undefined, mund: 'zu', ...(this.look.gesicht || {}), ...(typeof gesicht === 'string' ? GESICHTER[gesicht] : gesicht) }; if (G.art) Object.assign(G, { ...GESICHTER[G.art], ...gesicht }); G.brauen ??= { weit: 'keine', strahlend: 'hoch', gekniffen: 'traurig', zu: 'normal' }[G.augen] || 'normal'; G.blick ??= [0, 0]; G.sprechen ??= 0; G.roetung ??= 0; G.bartrutsch ??= 0;
    if (o.blinzeln !== false && ['offen', 'halb', 'gross'].includes(G.augen) && (t + (this.look.saat || 0) * 3.1) % 3.5 > 3.37) G.augen = 'zu';
    const K = { gier, nick, gesicht: G, t, wind: o.wind || 0, nass: 0, schweiss: o.schweiss || 0, traenen: 0, brille: null, hut: o.hut || null, px: k, lw, licht: L };
    malKopfHinten(c, K, this.look); malKopf(c, K, this.look); this.tex.needsUpdate = true;
    for (const m of [this.netz, this.tiefe]) { m.scale.setScalar((n / k) * this.r); m.position.copy(p); m.quaternion.copy(cam.getWorldQuaternion(new THREE.Quaternion())); m.translateY((0.25 * this.r)); }
    this.wurf.position.copy(p); this.lw = lw * this.r; this.px = px; return this;
  }
}

// ---------- Raeumlicher Koerper im flachen Figurenstil ----------
// Zweistufiges Licht + Umkehrhuelle in Linienstaerke des Kopfes; Farben laufen durch dieselbe Farbrechnung wie die Strichfiguren
const VS = 'uniform float d; varying vec3 n,w; varying vec2 u; void main(){ u=uv; n=normalize(mat3(modelMatrix)*normal); vec4 p=modelMatrix*vec4(position,1.); p.xyz+=n*d; w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }';
const VSV = 'uniform float d; varying float z; varying vec2 u; void main(){ u=uv; vec3 n=normalize(mat3(modelMatrix)*normal); vec4 p=modelMatrix*vec4(position,1.); p.xyz+=n*d; p=viewMatrix*p; z=-p.z; gl_Position=projectionMatrix*p; }';
const stoffe = new Map();
export const flachstoff = (map, sonne, rand) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { d: { value: 0 }, map: { value: map }, s: { value: sonne }, rand: { value: rand } }, vertexShader: VS,
  fragmentShader: `varying vec3 n,w; varying vec2 u; uniform sampler2D map; uniform vec3 s,rand; void main(){ vec3 m=normalize(n)*(gl_FrontFacing?1.:-1.), e=normalize(cameraPosition-w); vec3 c=texture2D(map,u).rgb*${HELL.toFixed(2)}; float q=smoothstep(-.12,.1,dot(m,s)); c*=mix(vec3(.5,.43,.56),vec3(1.),q); float f=1.-max(0.,dot(m,e)); c=mix(c,rand*1.4,smoothstep(.55,.72,f)*smoothstep(.05,.4,dot(m,vec3(s.x,.35,-.6)))*.55); gl_FragColor=vec4(c,1.); }` });
const huellstoff = () => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { d: { value: 0.01 }, f: { value: new THREE.Color() } }, vertexShader: VS, fragmentShader: 'uniform vec3 f; void main(){ gl_FragColor=vec4(f,1.); }' });
const idstoff = (d, seite) => new THREE.ShaderMaterial({ side: seite, uniforms: { d }, vertexShader: VSV, fragmentShader: 'varying float z; void main(){ gl_FragColor=vec4(0.,0.,-1.,z); }' });
export const einfarb = (hex, licht) => { const k = hex + licht; if (!stoffe.has(k)) { const cv = document.createElement('canvas'); cv.width = cv.height = 4; const c = cv.getContext('2d'); setzeLicht(LICHT[licht]); c.fillStyle = farbe(hex); c.fillRect(0, 0, 4, 4); stoffe.set(k, Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace })); } return stoffe.get(k); };
// Strickstoff: Rippen laengs des Schlauchs
export const strick = (hex, licht, n = 22) => { const k = 'strick' + hex + licht + n; if (!stoffe.has(k)) { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 8; const c = cv.getContext('2d'); setzeLicht(LICHT[licht]); c.fillStyle = farbe(hex); c.fillRect(0, 0, 1024, 8); for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * 1024, b = 1024 / n; c.fillStyle = farbe(dunkler(hex, 0.42)); c.fillRect(x - b * 0.13, 0, b * 0.26, 8); c.fillStyle = farbe(heller(hex, 0.14)); c.fillRect(x + b * 0.2, 0, b * 0.16, 8); } stoffe.set(k, Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace, anisotropy: 4 })); } return stoffe.get(k); };
// Schlauch durch Punkte mit wechselndem Halbmesser, beide Enden rund
export function rohrGeo(P, R, seg = 10) {
  const n = P.length, pos = [], nor = [], uv = [], idx = []; let N = null;
  for (let i = 0; i < n; i++) {
    const T = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); if (!N) N = Math.abs(T.y) < 0.9 ? new V(0, 1, 0) : new V(1, 0, 0); N = N.clone().addScaledVector(T, -N.dot(T)).normalize(); const B = T.clone().cross(N);
    for (let j = 0; j <= seg; j++) { const a = (j / seg) * TAU, d = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)), p = P[i].clone().addScaledVector(d, R[i]); pos.push(p.x, p.y, p.z); nor.push(d.x, d.y, d.z); uv.push(j / seg, i / (n - 1)); }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
export function beuge(a, b, lang, pol) { const d = b.clone().sub(a), L = d.length() || 1e-6, h = Math.sqrt(Math.max(0.0004, (lang / 2) ** 2 - (L / 2) ** 2)), u = d.clone().divideScalar(L), p = pol.clone().addScaledVector(u, -pol.dot(u)); if (p.lengthSq() < 1e-6) p.set(0, 1, 0); return a.clone().lerp(b, 0.5).addScaledVector(p.normalize(), h); }
const bogen = (a, k, b, n = 14) => { const s = k.clone().lerp(a, 0.42), e = k.clone().lerp(b, 0.42), O = []; for (let i = 0; i < 4; i++) O.push(a.clone().lerp(s, i / 4)); for (let i = 0; i <= 7; i++) { const u = i / 7, v = 1 - u; O.push(s.clone().multiplyScalar(v * v).addScaledVector(k, 2 * u * v).addScaledVector(e, u * u)); } for (let i = 1; i <= 4; i++) O.push(e.clone().lerp(b, i / 4)); return O; };

export class Teil { // ein Koerperteil: Flaeche + Tuschehuelle
  constructor(k, geo, map, dick = 1) { this.k = k; this.dick = dick; this.g = new THREE.Group(); this.f = new THREE.Mesh(geo, flachstoff(map, k.sonne, k.rand)); this.h = new THREE.Mesh(geo, huellstoff()); this.h.material.uniforms.f.value = k.tusche; this.f.castShadow = true; for (const m of [this.f, this.h]) { m.userData.kind = 'figure'; m.frustumCulled = false; m.renderOrder = 1; this.g.add(m); } this.f.userData.idm = idstoff({ value: 0 }, THREE.DoubleSide); this.h.userData.idm = idstoff(this.h.material.uniforms.d, THREE.BackSide); k.g.add(this.g); k.teile.push(this); }
  geo(g) { this.f.geometry.dispose(); this.f.geometry = this.h.geometry = g; }
}
// Mantelstoff: u rundum (0 = Bauchmitte, 0.25 linke Seite, 0.5 Ruecken), v vom Saum zum Hals
function manteltuch(look, licht) {
  const cv = document.createElement('canvas'), W = (cv.width = 1024), H = (cv.height = 512), c = cv.getContext('2d'), f = look.farbe, d = dunkler(f, 0.45); setzeLicht(LICHT[licht]); c.fillStyle = farbe(f); c.fillRect(0, 0, W, H);
  c.save(); c.scale(W, H); const y = (v) => 1 - v, L = (P, w, fa, a = 1) => { c.beginPath(); P.forEach(([u, v], i) => (i ? c.lineTo(u, y(v)) : c.moveTo(u, y(v)))); c.lineWidth = w; c.strokeStyle = farbe(fa, a); c.stroke(); };
  if (look.name === 'kleiner') {
    L([[0, 0.17], [1, 0.17]], 0.008, d); L([[0, 0.68], [1, 0.68]], 0.007, d, 0.8); L([[0.5, 0.1], [0.5, 0.95]], 0.004, d);
    c.fillStyle = farbe(heller(f, 0.22)); c.fillRect(0.43, y(0.5), 0.14, 0.07); L([[0.43, 0.5], [0.57, 0.5], [0.57, 0.43], [0.43, 0.43], [0.43, 0.5]], 0.004, TUSCHE); for (const u of [0.445, 0.555]) { c.beginPath(); c.ellipse(u, y(0.465), 0.006, 0.014, 0, 0, TAU); c.fillStyle = farbe('#5a3a22'); c.fill(); }
    for (const u of [0.13, 0.87]) { L([[u - 0.05, 0.42], [u + 0.05, 0.42], [u + 0.05, 0.24], [u - 0.05, 0.24], [u - 0.05, 0.42]], 0.0045, TUSCHE); L([[u - 0.05, 0.38], [u + 0.05, 0.38]], 0.005, d); }
    for (const u0 of [0, 1]) { L([[u0 + 0.012, 0], [u0 + 0.012, 1]], 0.005, TUSCHE); for (const v of [0.45, 0.6, 0.75]) { L([[u0 - 0.05, v], [u0 + 0.05, v]], 0.009, '#5a3a22'); L([[u0 - 0.028, v], [u0 + 0.028, v]], 0.05, TUSCHE); L([[u0 - 0.024, v], [u0 + 0.024, v]], 0.034, '#8a5630'); } }
  } else if (look.krawatte) { for (const u0 of [0, 1]) { c.fillStyle = farbe('#fbf9fb'); c.beginPath(); c.moveTo(u0 - 0.09, 0); c.lineTo(u0 + 0.09, 0); c.lineTo(u0, 0.6); c.fill(); c.fillStyle = farbe(look.krawatte); c.beginPath(); c.moveTo(u0 - 0.02, 0); c.lineTo(u0 + 0.02, 0); c.lineTo(u0 + 0.03, 0.45); c.lineTo(u0, 0.53); c.lineTo(u0 - 0.03, 0.45); c.fill(); L([[u0 - 0.1, 1], [u0, 0.4], [u0 + 0.1, 1]], 0.005, TUSCHE); } L([[0.5, 0], [0.5, 0.5]], 0.004, d); }
  c.fillStyle = farbe(dunkler(look.hose || '#3b4668', 0.3)); c.fillRect(0, y(0.045), 1, 0.05); c.restore();
  return Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, anisotropy: 4 });
}
const AL = 0.6, BL = 0.66;
export class Koerper3D {
  constructor(look, { groesse = 1, licht = 'laterne', sonne = [-0.5, 0.75, 0.5] } = {}) {
    this.look = look; this.s = groesse * (look.groesse || 1); this.g = new THREE.Group(); this.teile = []; this.sonne = new V(...sonne).normalize(); setzeLicht(LICHT[licht]);
    const lin = (h) => { const m = farbe(h).match(/[\d.]+/g).map(Number); return new THREE.Color().setRGB(m[0] / 255, m[1] / 255, m[2] / 255, THREE.SRGBColorSpace).multiplyScalar(HELL); };
    this.tusche = lin(TUSCHE); this.rand = lin(LICHT[licht].rand || look.rand || '#ffffff'); const E = (h) => einfarb(h, licht), s = this.s;
    const P = [[0, -0.2], [0.225, -0.19], [0.236, -0.15], [0.225, -0.02], [0.212, 0.1], [0.2, 0.22], [0.186, 0.33], [0.16, 0.42], [0.115, 0.49], [0.07, 0.53], [0.0, 0.54]].map((p) => new THREE.Vector2(...p)), lat = new THREE.LatheGeometry(new THREE.SplineCurve(P.slice(1, -1)).getPoints(26).map((p) => p), 36), lg = new THREE.LatheGeometry([P[0], ...new THREE.SplineCurve(P.slice(1, -1)).getPoints(26), P[P.length - 1]], 36); lat.dispose(); lg.scale(1, 1, 0.74); lg.computeVertexNormals();
    // Naht der Drehform glaetten
    { const N = lg.attributes.normal, m = lg.parameters.points.length; for (let i = 0; i < m; i++) { const a = i, b = 36 * m + i, v = new V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); for (const q of [a, b]) N.setXYZ(q, v.x, v.y, v.z); } }
    { const U = lg.attributes.uv, Q = lg.attributes.position; for (let i = 0; i < U.count; i++) U.setY(i, kl((Q.getY(i) + 0.2) / 0.74)); }
    this.rumpf = new Teil(this, lg, manteltuch(look, licht)); this.kapuze = look.name === 'kleiner' || look.name === 'freund2' ? new Teil(this, new THREE.SphereGeometry(1, 18, 12), E(dunkler(look.farbe, 0.1))) : null;
    const leer = () => new THREE.BufferGeometry(); this.glied = {};
    for (const k of ['l', 'r']) this.glied[k] = { arm: new Teil(this, leer(), E(TUSCHE), 0), aermel: new Teil(this, leer(), E(look.aermel || look.farbe)), bund: new Teil(this, leer(), E(look.besatz || dunkler(look.farbe, 0.2))), hand: new Teil(this, leer(), E(TUSCHE), 0), glanz: new Teil(this, new THREE.SphereGeometry(0.013 * s, 8, 6), E('#efe4e8'), 0), bein: new Teil(this, leer(), E(TUSCHE), 0), hose: new Teil(this, leer(), E(look.hose || '#3b4668')), schuh: new Teil(this, new THREE.SphereGeometry(1, 16, 10), E(look.schuhfarbe || '#6b3f28')), sohle: new Teil(this, new THREE.SphereGeometry(1, 16, 8), E('#e8dccb'), 0.6) };
    this.kopf = new Kopf3D(look, { groesse, licht }); this.g.add(this.kopf.g);
    this.fleck = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0.6 } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float a; void main(){ gl_FragColor=vec4(.02,.012,.04,a*pow(max(0.,1.-length(u)),.8)); }' })); this.flecken = [this.fleck, ...Array.from({ length: 5 }, () => new THREE.Mesh(this.fleck.geometry, this.fleck.material.clone()))]; for (const f of this.flecken) { f.userData.kind = 'noink'; f.renderOrder = 2; this.g.add(f); }
  }
  // o: {h, q, kopf, kq, hand:{l,r}, fuss:{l,r}, pol:{al,ar,bl,br}, zehe:{l,r}, finger, gesicht, platt, boden (Hoehe des Bodens) }
  zeige(o, cam, t) {
    const s = this.s, loc = (x, y, z) => new V(x, y, z).multiplyScalar(s).applyQuaternion(o.q).add(o.h), ax = new V(1, 0, 0).applyQuaternion(o.q), ay = new V(0, 1, 0).applyQuaternion(o.q), az = new V(0, 0, 1).applyQuaternion(o.q);
    this.kopf.zeige(o.kopf || loc(0, 0.81, 0.02), o.kq || o.q, cam, t, o.gesicht, o.kopfopt || {}); const lw = this.kopf.lw || 0.01;
    for (const T of this.teile) T.h.material.uniforms.d.value = lw * 0.92 * T.dick, T.h.visible = T.dick > 0;
    const pl = o.platt || 0; this.rumpf.g.position.copy(o.h); this.rumpf.g.quaternion.copy(o.q); this.rumpf.g.scale.set(s * (1 + 0.16 * pl), s, s * (1 - 0.28 * pl));
    if (this.kapuze) { this.kapuze.g.position.copy(loc(0, 0.45, -0.1)); this.kapuze.g.quaternion.copy(o.q); this.kapuze.g.scale.set(0.17 * s, 0.13 * s, 0.075 * s); }
    const b0 = o.boden ?? 0, setz = (f, p, a, b, dr) => { const hh = Math.max(0, p.y - b0); f.visible = hh < 1.5; f.position.set(p.x, b0 + 0.014, p.z); f.rotation.y = dr; f.scale.set(a * (1 + hh * 0.5), 1, b * (1 + hh * 0.5)); f.material.uniforms.a.value = 0.72 / (1 + hh * 5); }, dr = Math.atan2(ay.x, ay.z);
    setz(this.flecken[0], loc(0, 0.12, 0), 0.75 * s, 1.15 * s, dr); setz(this.flecken[1], (o.kopf || loc(0, 0.81, 0)).clone().add(new V(0, -this.kopf.r, 0)), 0.85 * s, 0.7 * s, 0);
    ['l', 'r'].forEach((k, i) => {
      const v = k === 'l' ? 1 : -1, G = this.glied[k], S = loc(v * 0.155 * (1 + 0.1 * pl), 0.4, 0), H = o.hand[k], pa = o.pol?.['a' + k] || ax.clone().multiplyScalar(v).add(new V(0, 0.5, 0)), E = beuge(S, H, Math.max(AL * s, S.distanceTo(H) * 1.003), pa), A = bogen(S, E, H), n = A.length;
      G.arm.geo(rohrGeo(A, A.map(() => 0.02 * s), 8)); const m = Math.floor(n * (this.look.manschette ? 0.92 : 0.84)), Q = A.slice(0, m + 1); G.aermel.geo(rohrGeo([A[0].clone().lerp(loc(0, 0.38, 0), 0.4), ...Q], [0.03 * s, ...Q.map((_, j) => mi(0.052, 0.06, j / m) * s)], 12)); G.bund.geo(rohrGeo(this.look.manschette ? [A[m], A[m].clone().lerp(H, 0.05), A[m].clone().lerp(H, 0.3), A[m].clone().lerp(H, 0.34)] : [A[m - 1], A[m], A[m].clone().lerp(A[m + 1] || H, 0.35), A[m].clone().lerp(A[m + 1] || H, 0.42)], [0.064 * s, 0.066 * s, 0.062 * s, 0.022 * s], 14));
      // flache Hand: Ballen und vier Finger nach finger[k]
      const fi = o.finger?.[k], Hg = []; if (fi) { const q = new V(fi.z, 0, -fi.x).normalize(); for (const a of [-0.62, -0.2, 0.22, 0.64]) { const d = fi.clone().multiplyScalar(Math.cos(a)).addScaledVector(q, Math.sin(a)).normalize(); Hg.push(rohrGeo([H, H.clone().addScaledVector(d, 0.05 * s), H.clone().addScaledVector(d, 0.092 * s), H.clone().addScaledVector(d, 0.1 * s)], [0.02 * s, 0.0165 * s, 0.015 * s, 0.004 * s], 8)); } }
      const ku = new THREE.SphereGeometry(0.046 * s, 16, 12); if (fi) ku.scale(1, 0.62, 1); ku.translate(H.x, H.y, H.z); G.hand.geo(verein([ku, ...Hg])); G.glanz.g.position.copy(H).add(new V(0.012, fi ? 0.024 : 0.036, 0.018).multiplyScalar(s)); 
      const B = loc(v * 0.085, -0.02, 0), F = o.fuss[k], K = beuge(B, F, Math.max(BL * s, B.distanceTo(F) * 1.003), o.pol?.['b' + k] || az), C = bogen(B, K, F), w = Math.floor(C.length * 0.8); G.bein.geo(rohrGeo(C, C.map(() => 0.02 * s), 8)); G.hose.geo(rohrGeo(C.slice(0, w + 1), C.slice(0, w + 1).map((_, j) => mi(0.066, 0.05, j / w) * s), 12));
      const z = (o.zehe?.[k] || az).clone().normalize(), oben = F.clone().sub(K).normalize().negate(), quer = oben.clone().cross(z).normalize(), y = z.clone().cross(quer).normalize(), M = new THREE.Matrix4().makeBasis(quer, y, z); G.schuh.g.quaternion.setFromRotationMatrix(M); G.sohle.g.quaternion.copy(G.schuh.g.quaternion); G.schuh.g.position.copy(F).addScaledVector(z, 0.045 * s).addScaledVector(y, 0.0); G.sohle.g.position.copy(G.schuh.g.position).addScaledVector(y, -0.028 * s); G.schuh.g.scale.set(0.048 * s, 0.045 * s, 0.1 * s); G.sohle.g.scale.set(0.051 * s, 0.018 * s, 0.104 * s);
      setz(this.flecken[2 + i], H, 0.26 * s, 0.22 * s, 0); if (this.flecken[4 + i]) setz(this.flecken[4 + i], F, 0.28 * s, 0.3 * s, dr);
    });
    return this;
  }
}
export function verein(L) { const pos = [], nor = [], uv = [], idx = []; let b = 0; for (const g of L) { const P = g.attributes.position; pos.push(...P.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); for (const i of g.index.array) idx.push(i + b); b += P.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }

// ---------- Lagen ----------
export const drehung = (vorn, oben) => { const z = vorn.clone().normalize(), x = oben.clone().cross(z).normalize(), y = z.clone().cross(x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }; // vorn = Bauch/Gesicht, oben = Scheitel
// flach auf dem Bauch: (x, z) = Mitte des Kopfes am Boden, richtung = Winkel der Koerperachse (0: Kopf zeigt nach +z), blick = Punkt, den das Gesicht ansieht
export function aufDemBauch(s, { x = 0, z = 0, winkel = 0, blick = null, beinhoch = 0, kopfhoch = 0, arm = 'flach', boden = 0, wange = 0 } = {}) {
  const v = new V(Math.sin(winkel), 0, Math.cos(winkel)), l = new V(Math.cos(winkel), 0, -Math.sin(winkel)), P = (vor, seit, y) => new V(x, boden, z).addScaledVector(v, vor * s).addScaledVector(l, seit * s).add(new V(0, y * s, 0)), q = drehung(new V(0, -1, 0), v), k = P(0, 0, 0.3 + kopfhoch), ziel = blick || k.clone().add(v), F = ziel.clone().sub(k).normalize();
  const kq = drehung(F, new V(0, 1, 0)); if (wange) kq.multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), wange));
  const hand = arm === 'flach' ? { l: P(0.16, 0.5, 0.032), r: P(0.16, -0.5, 0.032) } : arm === 'lang' ? { l: P(0.42, 0.36, 0.032), r: P(0.42, -0.36, 0.032) } : { l: P(-0.98, 0.25, 0.05), r: P(-0.98, -0.25, 0.05) };
  const ff = (h, seit) => { const a = kl(h, 0, 1) * 2.0; return P(-0.81 - 0.02 - 0.33 - Math.cos(a) * 0.32, seit, 0.075 + Math.sin(a) * 0.32); }, bh = Array.isArray(beinhoch) ? beinhoch : [beinhoch, beinhoch], z0 = (h) => { const a = kl(h, 0, 1) * 2.0; return v.clone().multiplyScalar(-Math.sin(a)).add(new V(0, -Math.cos(a), 0)).add(v.clone().multiplyScalar(-0.35 * Math.cos(a))); };
  return { h: P(-0.81, 0, 0.165), q, kopf: k, kq, hand, fuss: { l: ff(bh[0], 0.13), r: ff(bh[1], -0.13) }, zehe: { l: z0(bh[0]), r: z0(bh[1]) }, finger: arm === 'seit' ? null : { l: v.clone().addScaledVector(l, 0.25), r: v.clone().addScaledVector(l, -0.25) }, pol: { al: l.clone().add(new V(0, 0.35, 0)).addScaledVector(v, -0.2), ar: l.clone().negate().add(new V(0, 0.35, 0)).addScaledVector(v, -0.2), bl: new V(0, -1, 0), br: new V(0, -1, 0) }, boden };
}
