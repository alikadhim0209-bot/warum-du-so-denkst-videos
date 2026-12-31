// Figuren der Folge "dach": Dekan, zwei Studenten, Feuerwehrmann, Reporterin, Polizist, Leute der fuenfziger Jahre. Alle Koepfe und Haende weiss, schwarze Kontur.
// Grundlage: kippt_figur.js (kopiert, dort nichts geaendert). Kopfzeichnung: Kopfradius = 1, y nach unten; Koerper in Figureneinheiten (Groesse 1 = 1,74 m).
import * as THREE from 'three';
import { klemm, weich, misch } from './folge.js';
import { TUSCHE, HELL, TAU, GR, kl, mi, farbe, setzeLicht, flaeche, linie, kreis, pinsel, kurve, heller, dunkler } from './figur_mal.js';
import { malKopf, malKopfHinten } from './figur_kopf.js';
import { LICHT, GESICHTER, RADIUS, strichstaerke } from './figur.js';
export const V = THREE.Vector3, UP = new V(0, 1, 0), v3 = (x, y, z) => new V(x, y, z);
export const KANAL = '@die.psyche_22';
// Aula: warmes Buehnenlicht von links. gegen: Scheinwerfer im Ruecken der Figuren
// lampe: warmes Tischlicht nachts. mond: kuehles Nachtlicht draussen
LICHT.aula = { ...LICHT.innen, seite: -1, rand: '#ffe0b8' };
LICHT.dach = { ...LICHT.tag, rand: '#7f90b8' };
LICHT.lampe = { ...LICHT.innen, ton: '#fff0d6', seite: -1, rand: '#8a6a5c' };
LICHT.mond = { ...LICHT.nacht, ton: '#c6cdf4', seite: 1, rand: '#cfe0ff' };
// Haende weiss wie die Koepfe, mit Umriss: lesbar statt schwarzer Klumpen. &hand=dunkel zeigt zum Vergleich dunkle Haende wie in Bruecke/Zahnarzt
export const HELLHAND = new URLSearchParams(location.search).get('hand') !== 'dunkel', HAND = HELLHAND ? '#fdf6f5' : '#2c1c2c';
LICHT.gegen = { ...LICHT.innen, seite: 1, rand: '#fff0c4' };

// Kanalzeichen: Name klein, 22 gross
export const zeichenMalen = (c, w, h, { farbe: f = '#1d2a55', rot = '#d4142e', kanal = KANAL } = {}) => { c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; let g = h * 0.3; c.font = `900 ${g}px "Libre Franklin"`; g *= Math.min(1, (w * 0.98) / c.measureText(kanal).width); c.font = `900 ${g}px "Libre Franklin"`; c.fillText(kanal, w / 2, h * 0.17); c.fillStyle = rot; c.font = `900 ${h * 0.7}px "Libre Franklin"`; c.fillText('22', w / 2, h * 0.68); c.restore(); };

// ---------- Ohren ----------
function ohr(c, S, s, haut) {
  const p = S.k.lb(s * 90, -3), w = S.lw, L = Math.hypot(p[0], p[1]) || 1, a = kl(L), x = p[0] * (1 + 0.1 * a), y = p[1] * 1.02, ry = 0.24, rx = mi(0.21, 0.18, a), d = Math.atan2(p[1], p[0]) * a * 0.25, r = p[0] >= 0 ? 1 : -1;
  kreis(c, x, y, rx, haut, ry, w * 0.95, TUSCHE, d);
  linie(c, [[x + r * rx * 0.02, y - ry * 0.5], [x + r * rx * 0.55, y - ry * 0.28], [x + r * rx * 0.52, y + ry * 0.18], [x + r * rx * 0.05, y + ry * 0.45]], w * 0.72, TUSCHE, 1, 3);
}
const ohren = (vorn, c, K, S, look) => { for (const s of [-1, 1]) { const p = S.k.lb(s * 90, -3), davor = p[2] > 0.13; if (davor !== vorn || (p[2] < -0.45 && Math.cos(S.gier) > 0)) continue; ohr(c, S, s, look.haut || '#fdf6f5'); } };


// ---------- Kopfputz aus Raumpunkten: konvexe Huelle der gedrehten Punkte, stimmt aus jeder Richtung ----------
const huellweg = (P) => { const L = P.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), q = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), H = []; for (const R of [L, [...L].reverse()]) { const n = H.length; for (const p of R) { while (H.length >= n + 2 && q(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); } H.pop(); } return H; };
const ring = (S, r, y, { z = 0, a0 = 0, a1 = TAU, rz = r, neig = 0 } = {}) => Array.from({ length: 33 }, (_, i) => { const a = mi(a0, a1, i / 32), Z = Math.sin(a) * rz + z; return S.k.dreh(Math.cos(a) * r, -y + neig * Z, Z); });
const koerper = (c, S, P, f, w = 1) => { const H = huellweg(P); c.lineJoin = 'round'; c.beginPath(); H.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); if (w) { c.lineWidth = S.lw * 2 * w; c.strokeStyle = farbe(TUSCHE); c.stroke(); } c.fillStyle = farbe(f); c.fill(); return H; };
const imKoerper = (c, H, fn) => { c.save(); c.beginPath(); H.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.clip(); fn(); c.restore(); };
// Kringellocken: Liste [x, y, z, r] im Kopfraum
function kringel(c, S, L, F, t = 0) {
  const w = S.lw, P = L.map(([x, y, z, r], i) => [...S.k.dreh(x, y, z), r, i]).sort((a, b) => a[2] - b[2]); if (!P.length) return;
  c.fillStyle = farbe(TUSCHE); c.beginPath(); for (const [x, y, , r] of P) { c.moveTo(x + r + w, y); c.arc(x, y, r + w, 0, TAU); } c.fill();
  c.fillStyle = farbe(F); c.beginPath(); for (const [x, y, , r] of P) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill();
  c.lineCap = 'round'; c.lineWidth = 0.045; const h1 = farbe(heller(F, 0.2)), h2 = farbe(heller(F, 0.42)); for (const [x, y, z, r, i] of P) { if (z < -0.15) continue; const a = i * 1.3; c.strokeStyle = i % 3 ? h1 : h2; c.beginPath(); c.arc(x, y, r * 0.62, a, a + 2.5); c.stroke(); c.beginPath(); c.arc(x + 0.015, y + 0.015, r * 0.27, a + 2, a + 4.6); c.stroke(); }
}
const kugelpunkte = (n, fn) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return fn(Math.cos(a) * r, y, Math.sin(a) * r, i); });
const ANSATZ = (() => { const L = []; for (let l = -180; l < 180; l += 15) for (const b of [-30, -12, 6, 24, 40]) { const a = Math.abs(l), min = a < 62 ? 90 : a < 84 ? 16 : a < 104 ? 20 : a < 124 ? -10 : -34; if (b < min) continue; const p = [Math.cos(b * GR) * Math.sin(l * GR), -Math.sin(b * GR), Math.cos(b * GR) * Math.cos(l * GR)]; L.push([p[0] * 0.99, p[1] * 0.99, p[2] * 0.99, 0.15 + 0.02 * Math.sin(l + b)]); } for (const s of [-1, 1]) L.push([s * 0.9, -0.26, 0.42, 0.115], [s * 0.97, -0.07, 0.3, 0.1], [s * 0.58, -0.76, 0.6, 0.14], [s * 0.74, -0.58, 0.56, 0.13]); for (const x of [-0.36, -0.12, 0.13, 0.38]) L.push([x, -0.86, 0.56, 0.14]); return L; })();

// ---------- Mund weit offen: gesicht { maul 0..1, froh 0..1, luecke } ----------
function maul(c, S, m, froh = 0, luecke = false) {
  const g = (x, y) => S.k.g(x, y).slice(0, 2), b = mi(0.2, 0.36, m) * (0.82 + 0.18 * froh), o = mi(0.42, 0.33, m) + 0.02 - 0.03 * froh, u = mi(0.55, 0.88, m), P = [], n = 14;
  for (let i = 0; i <= n; i++) { const q = i / n, e = Math.sin(Math.PI * q); P.push(g(mi(-b, b, q), o - 0.045 * e * (1 - froh) + 0.06 * e * froh - 0.06 * froh * (2 * q - 1) ** 2 + (1 - froh) * 0.02 * Math.sin(q * 13))); }
  for (let i = 1; i < 2 * n; i++) { const a = (i / (2 * n)) * Math.PI, e = Math.pow(Math.sin(a), froh > 0.5 ? 0.72 : 0.5); P.push(g(Math.cos(a) * b * (froh > 0.5 ? 1 - 0.06 * Math.sin(a) : 0.96), o + (u - o) * e + (1 - froh) * 0.018 * Math.sin(a * 7))); }
  const weg = () => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); }; c.save(); weg(); c.lineJoin = 'round'; c.lineWidth = S.lw * 1.5; c.strokeStyle = farbe(TUSCHE); c.stroke(); c.fillStyle = farbe('#4a1020'); c.fill(); c.clip();
  const z = g(0.02, u + 0.02), h = u - o; kreis(c, z[0], z[1], b * 0.74, '#e0596f', h * 0.46); kreis(c, z[0], z[1] - h * 0.14, b * 0.46, '#f28d9c', h * 0.2); linie(c, [[z[0], z[1] - h * 0.36], [z[0] + 0.01, z[1]]], 0.018, '#b83a55', 0.8);
  // obere Zahnreihe; die Luecke sitzt neben den Schneidezaehnen
  const X = luecke ? [[-1, -0.56], [-0.56, -0.14], [0.14, 0.56], [0.56, 1]] : [[-1, 1]]; for (const [x0, x1] of X) { const T = [], k = 7; for (let i = 0; i <= k; i++) T.push(g(b * mi(x0, x1, i / k), o - 0.1)); for (let i = k; i >= 0; i--) { const x = mi(x0, x1, i / k), e = Math.sqrt(Math.max(0, 1 - x * x)); T.push(g(b * x * 0.96, o + (0.05 + 0.05 * m) * Math.pow(e, 0.5) + 0.03 * froh)); } c.beginPath(); kurve(c, T, 0.6); c.fillStyle = farbe('#fffdf8'); c.fill(); c.lineWidth = 0.022; c.strokeStyle = farbe(luecke ? '#8a7a8e' : '#cfc4d4'); c.stroke(); }
  c.restore();
}
// Lachtraenen und Baeckchen
function dazugesicht(c, S, G) { if (G.traene) for (const s of [-1, 1]) { const p = S.k.g(s * 0.5, 0.06), q = G.traene; if (S.k.lb(s * 30, -4)[2] < 0.1) continue; c.save(); c.translate(p[0] + s * 0.05, p[1]); c.rotate(-s * 0.7); c.beginPath(); c.moveTo(0, -0.11 * q); c.bezierCurveTo(0.09 * q, 0.02, 0.07 * q, 0.1 * q, 0, 0.1 * q); c.bezierCurveTo(-0.07 * q, 0.1 * q, -0.09 * q, 0.02, 0, -0.11 * q); c.lineWidth = S.lw * 0.7; c.strokeStyle = farbe(TUSCHE); c.stroke(); c.fillStyle = farbe('#8fd8ff'); c.fill(); kreis(c, -0.02, 0.03, 0.018, '#ffffff'); c.restore(); } }
// Schnauzer ueber dem offenen Mund (der Baukasten-Schnauzer liegt sonst unter dem Maul)
function schnauzer(c, S, F) { if (S.k.lb(0, -12)[2] < 0.1) return; const q = (x, y) => S.k.g(x, y).slice(0, 2); for (const s of [-1, 1]) flaeche(c, [[0, 0.2], [0.16, 0.2], [0.36, 0.3], [0.47, 0.24], [0.42, 0.42], [0.22, 0.44], [0, 0.38]].map(([x, y]) => q(s * x, y)), F, S.lw * 0.75, { ecke: 0.8 }); }
const mitKopf = (hinten, vorn) => ({ vorKopf(c, K, S) { hinten?.(c, K, S, this); ohren(false, c, K, S, this); }, nachKopf(c, K, S) { const G = K.gesicht; if (Math.cos(S.gier) > 0) { if (G.maul) { maul(c, S, G.maul, G.froh, this.luecke); if (this.bart) schnauzer(c, S, this.bartfarbe); } dazugesicht(c, S, G); } if (!this.ohneohr) ohren(true, c, K, S, this); vorn?.(c, K, S, this); } });

// ---------- Besetzung ----------
// Eine Muetze aus Raumpunkten: Krone + Schirm, stimmt aus jeder Richtung. dreh = PI: Schirm nach hinten
function schirmmuetze(c, S, { F = '#ff7a12', D = '#d85a00', H = '#ffb060', hoch = 0, weitO = 0, dreh = 0, band = null, stern = null } = {}) {
  const v = Math.cos(dreh) >= 0 ? 1 : -1, R2 = (r, y, o) => ring(S, r, y, o), sr = (y, k = 1) => R2(0.92 * k, y, { a0: 0.35, a1: Math.PI - 0.35, z: 0.28 * v, rz: 1.2 * v * k, neig: 0.13 * v });
  const schirm = () => { const P = koerper(c, S, [...sr(0.5), ...sr(0.57)], D); imKoerper(c, P, () => pinsel(c, sr(0.56, 0.9).slice(6, 27).map((p) => [p[0], p[1]]), 0.05, H, { a: 0.8 })); };
  const krone = () => { const P = koerper(c, S, [...R2(1.04, 0.42), ...R2(1.1 + weitO * 0.4, 0.62 + hoch * 0.4), ...R2(1.08 + weitO, 0.82 + hoch), ...R2(0.92 + weitO * 0.8, 0.98 + hoch), ...R2(0.5, 1.09 + hoch)], F); imKoerper(c, P, () => { pinsel(c, R2(1.08 + weitO, 0.8 + hoch, { a0: 0.1, a1: 1.3 }).map((p) => [p[0], p[1]]), 0.075, H, { a: 0.8 });
    if (band) linie(c, R2(1.07, 0.54, { a0: -0.3, a1: Math.PI + 0.3 }).filter((p) => p[2] > -0.05).map((p) => [p[0], p[1]]), 0.2, band); else for (const w of [0.55, 1.57, 2.6]) { const N = [0.5, 0.7, 0.9, 1.04, 1.1].map((y, i) => S.k.dreh(Math.cos(w) * [1.06, 1.1, 1.0, 0.75, 0.1][i], -y - hoch, Math.sin(w) * [1.06, 1.1, 1.0, 0.75, 0.1][i])).filter((p) => p[2] > -0.05); if (N.length > 2) linie(c, N.map((p) => [p[0], p[1]]), 0.03, D); } });
    const k = S.k.dreh(0, -1.1 - hoch, 0); if (!stern && k[2] > -0.35) kreis(c, k[0], k[1], 0.1, D, 0.06, S.lw * 0.7); if (stern) { const m = S.k.dreh(0, -0.72 - hoch * 0.4, 1.12); if (m[2] > 0) kreis(c, m[0], m[1], 0.13, stern, 0.15, S.lw * 0.8); } };
  if (Math.cos(S.gier) * v > 0) { krone(); schirm(); } else { schirm(); krone(); }
}
export const orange = (c, S, dreh = 0) => schirmmuetze(c, S, { dreh });
// Feuerwehrhelm: Messing, Kamm, Nackenschirm
function feuerhelm(c, S) {
  const F = '#f2b01e', k = 1.12, krempe = () => { const P = koerper(c, S, [...ring(S, 1.22, 0.36, { rz: 1.36, z: -0.06, neig: 0.1 }), ...ring(S, 1.22, 0.44, { rz: 1.36, z: -0.06, neig: 0.1 })], '#c98508'); imKoerper(c, P, () => pinsel(c, ring(S, 1.16, 0.43, { rz: 1.28, a0: 0.5, a1: 1.7, neig: 0.1 }).map((p) => [p[0], p[1]]), 0.05, '#ffe28a', { a: 0.9 })); };
  const glocke = () => { const P = koerper(c, S, [...ring(S, 1.09, 0.42), ...ring(S, 1.1, 0.7), ...ring(S, 0.98, 1.0), ...ring(S, 0.7, 1.24), ...ring(S, 0.3, 1.36)], F); imKoerper(c, P, () => { pinsel(c, ring(S, 0.98, 0.98, { a0: 0.4, a1: 1.3 }).map((p) => [p[0], p[1]]), 0.1, '#fff0b0', { a: 0.9 }); linie(c, ring(S, 1.1, 0.52, { a0: -0.2, a1: Math.PI + 0.2 }).filter((p) => p[2] > 0).map((p) => [p[0], p[1]]), 0.13, '#b3242c'); });
    const G = []; for (let i = 0; i <= 14; i++) { const a = mi(-0.15, Math.PI + 0.1, i / 14); G.push(S.k.dreh(0.05, -0.55 - Math.sin(a) * 0.9, Math.cos(a) * 1.02), S.k.dreh(-0.05, -0.5 - Math.sin(a) * 0.98, Math.cos(a) * 1.08)); } const V2 = G.filter((p) => p[2] > -0.1); if (V2.length > 6) { const a = V2.filter((_, i) => i % 2).map((p) => [p[0], p[1]]); linie(c, a, 0.17 + S.lw * 1.6, TUSCHE); linie(c, a, 0.17, '#ffd454'); }
    const m = S.k.dreh(0, -0.72, 1.12); if (m[2] > 0.1) kreis(c, m[0], m[1], 0.2, '#fff6da', 0.23, S.lw * 0.9); if (m[2] > 0.1) kreis(c, m[0], m[1], 0.09, '#d4142e', 0.11, 0); };
  if (S.k.dreh(0, -1, 0)[2] > 0.25) { krempe(); glocke(); } else { glocke(); krempe(); }
}
const KURZLOCKEN = (() => { const L = ANSATZ.slice(); for (let l = -180; l < 180; l += 24) for (const b of [56, 72]) { const p = [Math.cos(b * GR) * Math.sin(l * GR), -Math.sin(b * GR), Math.cos(b * GR) * Math.cos(l * GR)]; L.push([p[0] * 1.02, p[1] * 1.02, p[2] * 1.02, 0.2]); } L.push([0, -1.05, 0, 0.24]); return L; })();
function kurzlocken(c, K, S, look, vorn) { if (vorn) kringel(c, S, KURZLOCKEN.filter(([x, y, z]) => S.k.dreh(x, y, z)[2] > -0.1), look.haarfarbe); }
// Hut der fuenfziger Jahre: flache Krempe, eingedrueckte Krone, dunkles Band
function filzhut(c, S, F = '#7a5a3c') {
  const krempe = () => koerper(c, S, [...ring(S, 1.42, 0.5, { neig: 0.06 }), ...ring(S, 1.42, 0.57, { neig: 0.06 })], dunkler(F, 0.12)), krone = () => { const P = koerper(c, S, [...ring(S, 1.0, 0.5), ...ring(S, 0.98, 0.9), ...ring(S, 0.78, 1.25, { rz: 0.9 })], F); imKoerper(c, P, () => { linie(c, ring(S, 0.99, 0.64, { a0: -0.3, a1: Math.PI + 0.3 }).filter((p) => p[2] > -0.05).map((p) => [p[0], p[1]]), 0.2, dunkler(F, 0.55)); pinsel(c, [[-0.45, -1.1], [-0.2, -1.16], [0.1, -1.12]], 0.07, heller(F, 0.3), { a: 0.8 }); }); };
  if (S.k.dreh(0, -1, 0)[2] > 0) { krempe(); krone(); } else { krone(); krempe(); }
}
// Oelfleck auf der Wange
function fleck(c, S) { const p = S.k.g(0.5, 0.34); if (S.k.lb(32, -20)[2] < 0.1) return; c.save(); c.translate(p[0], p[1]); c.rotate(-0.4); kreis(c, 0, 0, 0.15, '#4a4350', 0.085); kreis(c, 0.12, 0.05, 0.05, '#4a4350', 0.04); kreis(c, -0.13, 0.05, 0.045, '#4a4350', 0.035); kreis(c, -0.04, -0.03, 0.045, '#8c8598', 0.02); c.restore(); }
// Wilder Schopf: Zacken aus Raumpunkten, stimmen aus jeder Richtung
const ZACKEN = [[-70, 30, 1.32], [-48, 48, 1.42], [-22, 58, 1.36], [4, 60, 1.46], [28, 56, 1.38], [54, 44, 1.46], [76, 28, 1.3], [-120, 30, 1.34], [120, 34, 1.36], [160, 40, 1.4], [-160, 38, 1.34], [-90, 66, 1.5], [90, 68, 1.44], [180, 70, 1.4]];
function schopf(c, K, S, look, vorn) { const F = look.haarfarbe, R = (l, b, q) => { const p = S.k.lb(l, b); return [p[0] * q, p[1] * q, p[2]]; }, L = ZACKEN.map(([l, b, q], i) => { const e = R(l + 12 * (i % 2 ? 1 : -1), b + 10, q), a = R(l - 23, b, 0.97), d = R(l + 23, b, 0.97), f = R(l, b - 12, 0.96); return [e[2], a, e, d, f, i]; }).filter((z) => (vorn ? z[0] >= -0.05 : z[0] < -0.05)).sort((a, b) => a[0] - b[0]); for (const [, a, e, d, f, i] of L) { flaeche(c, [[a[0], a[1]], [e[0], e[1]], [d[0], d[1]], [f[0], f[1]]], i % 3 ? F : heller(F, 0.12), S.lw * 0.8, { ecke: 0.5 }); linie(c, [[f[0] * 0.98, f[1] * 0.98], [(e[0] + f[0]) / 2, (e[1] + f[1]) / 2]], 0.035, dunkler(F, 0.35), 0.9); } }
const silber = (c, K, S) => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const l = 58 + i * 4.2, a = S.k.lb(s * (l - 5), 27 - i * 1.5), m = S.k.lb(s * l, 14 - i), b = S.k.lb(s * (l + 3), -3 - i * 1.5); if (Math.min(a[2], b[2]) < 0.02) continue; pinsel(c, [[a[0], a[1]], [m[0], m[1]], [b[0], b[1]]], 0.075, i % 2 ? '#cfd3e2' : '#eceef6', { a: 1, spitz: [0.35, 0.25] }); } };
const aufsatz = (c, K, S) => { if (K.gesicht.muetze) orange(c, S, K.gesicht.muetze === 'hinten' ? Math.PI : 0); };
const kopf = (hinten, vorn) => mitKopf(hinten, (c, K, S, l) => { vorn?.(c, K, S, l, true); aufsatz(c, K, S); });
const G0 = { augen: 'offen', mund: 'zu' };
export const LOOKS3 = {
  dekan: { name: 'dekan', groesse: 1.4, kopfgross: 0.8, haar: 'grau', haarfarbe: '#c4a566', schlaefen: '#e4e6ee', farbe: '#2b2636', aermel: '#2b2636', bund: '#fffdf6', hose: '#3a3644', schuh: 'halbschuh', schuhfarbe: '#241c22', breit: 0.84, bauch: 0, mantel: true, weit: 0.15, saat: 2.0, gesicht: { ...G0, brauen: 'streng' }, ...kopf(null, silber) },
  student: { name: 'student', groesse: 1.02, kopfgross: 0.95, haar: 'kid', haarfarbe: '#7a4a28', farbe: '#fff3d6', aermel: '#fff3d6', bund: '#2f6fd8', hose: '#4a4f6a', schuh: 'turnschuh', schuhfarbe: '#2f6fd8', sohlenfarbe: '#ffffff', breit: 0.96, bauch: 0, saat: 0.6, gesicht: { ...G0, mund: 'laecheln' }, ...kopf(null, (c, K, S) => { if (Math.cos(S.gier) > 0) fleck(c, S); }) },
  mitbewohner: { name: 'mitbewohner', groesse: 0.84, kopfgross: 1.06, haar: 'zottel', haarfarbe: '#dc5a1c', farbe: '#8e1f34', aermel: '#8e1f34', bund: '#a9d4f4', hose: '#a9d4f4', schuh: 'halbschuh', schuhfarbe: '#b8743a', breit: 1.44, bauch: 0.16, mantel: true, saat: 1.4, gesicht: { augen: 'muede', mund: 'klein' }, ...kopf((c, K, S, l) => schopf(c, K, S, l, false), (c, K, S, l) => schopf(c, K, S, l, true)) },
  feuerwehrmann: { name: 'feuerwehrmann', groesse: 1.12, kopfgross: 0.92, haar: 'kurz', haarfarbe: '#e6b23c', bart: 'schnauzer', bartfarbe: '#e6b23c', farbe: '#24408e', aermel: '#24408e', bund: '#f2c230', hose: '#1b2f6a', schuh: 'halbschuh', schuhfarbe: '#2a2028', breit: 1.4, bauch: 0.08, saat: 0.9, gesicht: G0, ...kopf(null, (c, K, S) => { if (!K.gesicht.ohnehelm) feuerhelm(c, S); }) },
  reporterin: { name: 'reporterin', groesse: 0.98, kopfgross: 0.95, haar: 'ohne', eigenhaar: true, haarfarbe: '#1c1620', farbe: '#ffc814', aermel: '#ffc814', bund: '#e8a400', hose: '#2a2436', schuh: 'halbschuh', schuhfarbe: '#c8283c', breit: 0.95, bauch: 0, mantel: true, wimpern: true, ohneohr: true, saat: 1.1, gesicht: { ...G0, mund: 'laecheln' }, ...kopf(null, kurzlocken) },
  polizist: { name: 'polizist', groesse: 1.1, kopfgross: 0.9, haar: 'kurz', haarfarbe: '#4a2c1c', farbe: '#2f66c4', aermel: '#2f66c4', bund: '#fffdf6', hose: '#234a94', schuh: 'halbschuh', schuhfarbe: '#241c22', breit: 1.04, bauch: 0.04, saat: 2.3, gesicht: G0, ...kopf(null, (c, K, S) => schirmmuetze(c, S, { F: '#2f66c4', D: '#1b2440', H: '#8fb4f4', hoch: 0.1, weitO: 0.16, band: '#1b2440', stern: '#ffd23a' })) },
  dame: { name: 'dame', groesse: 0.96, kopfgross: 0.95, haar: 'dutt', haarfarbe: '#e0a030', farbe: '#e2445a', aermel: '#e2445a', bund: '#fff6e4', hose: '#f0d0c0', schuh: 'halbschuh', schuhfarbe: '#c8283c', breit: 0.92, bauch: 0, mantel: true, kurzarm: 0.5, wimpern: true, saat: 0.3, gesicht: { ...G0, mund: 'laecheln' }, ...kopf(null, null) },
  herr: { name: 'herr', groesse: 1.06, kopfgross: 0.92, haar: 'kurz', haarfarbe: '#3a2a28', farbe: '#b0793c', aermel: '#b0793c', bund: '#fffdf6', hose: '#7a5230', schuh: 'halbschuh', schuhfarbe: '#4a2c1c', breit: 1.06, bauch: 0.06, saat: 1.7, gesicht: G0, ...kopf(null, (c, K, S) => filzhut(c, S, '#8a6440')) },
  oma: { name: 'oma', groesse: 0.86, kopfgross: 1.0, haar: 'lockig', haarfarbe: '#d0ccda', farbe: '#7a54b8', aermel: '#7a54b8', bund: '#e4d8fa', hose: '#d8c0c0', schuh: 'halbschuh', schuhfarbe: '#4a3a5a', breit: 1.16, bauch: 0.06, mantel: true, saat: 2.7, gesicht: { ...G0, mund: 'laecheln' }, ...kopf(null, null) },
};

// ---------- Kopf als Ebene zur Kamera, aber im Raum gedreht ----------
const bildH = () => Math.round(+(new URLSearchParams(location.search).get('w') || 1080) * (1920 / 1080));
const EB = new THREE.PlaneGeometry(1, 1);
export class Kopf3D {
  constructor(look, { groesse = 1, licht = 'innen', ordnung = 3 } = {}) {
    this.look = look; this.r = RADIUS * groesse * (look.groesse || 1) * (look.kopfgross || 1); this.licht = licht; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 64;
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
export const flachstoff = (map, sonne, rand) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { d: { value: 0 }, map: { value: map }, s: { value: sonne }, rand: { value: rand }, gl: { value: 0 }, li: { value: 0 }, fu: { value: 0 } }, vertexShader: VS,
  fragmentShader: `varying vec3 n,w; varying vec2 u; uniform sampler2D map; uniform vec3 s,rand; uniform float gl,li,fu; void main(){ vec3 m=normalize(n)*(gl_FrontFacing?1.:-1.), e=normalize(cameraPosition-w); vec3 c=texture2D(map,u).rgb*${HELL.toFixed(2)}; float q=smoothstep(-.12,.1,dot(m,s)); c*=mix(vec3(.5,.43,.56),vec3(1.),q); float f=1.-max(0.,dot(m,e)); c=mix(c,rand*1.4,smoothstep(.55,.72,f)*smoothstep(.05,.4,dot(m,vec3(s.x,.35,-.6)))*.55); c=mix(c,vec3(.62,.5,.6),li*smoothstep(.62,.8,f)); c=mix(c,vec3(.42,.34,.46),fu*smoothstep(.82,.93,f)); c+=gl*vec3(.5,.52,.5)*smoothstep(.86,.93,dot(m,normalize(s+e))); gl_FragColor=vec4(c,1.); }` });
const huellstoff = () => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { d: { value: 0.01 }, f: { value: new THREE.Color() } }, vertexShader: VS, fragmentShader: 'uniform vec3 f; void main(){ gl_FragColor=vec4(f,1.); }' });
const idstoff = (d, seite) => new THREE.ShaderMaterial({ side: seite, uniforms: { d }, vertexShader: VSV, fragmentShader: 'varying float z; void main(){ gl_FragColor=vec4(0.,0.,-1.,z); }' });
export const einfarb = (hex, licht) => { const k = hex + licht; if (!stoffe.has(k)) { const cv = document.createElement('canvas'); cv.width = cv.height = 4; const c = cv.getContext('2d'); setzeLicht(LICHT[licht]); c.fillStyle = farbe(hex); c.fillRect(0, 0, 4, 4); stoffe.set(k, Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace })); } return stoffe.get(k); };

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

export function verein(L) { const pos = [], nor = [], uv = [], idx = []; let b = 0; for (const g of L) { const P = g.attributes.position; pos.push(...P.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); for (const i of g.index.array) idx.push(i + b); b += P.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }
export const drehung = (vorn, oben) => { const z = vorn.clone().normalize(), x = oben.clone().cross(z).normalize(), y = z.clone().cross(x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }; // vorn = Bauch/Gesicht, oben = Scheitel
export const basis = (ax, vorn) => { const y = ax.clone().normalize(), x = y.clone().cross(vorn).normalize(), z = x.clone().cross(y); return [new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), x, z]; };
// allgemeine Haltung: h Huefte, ax Wirbelsaeule, vorn Bauchrichtung, blick Weltpunkt, kippt = Kopf zur Seite (rad)
export function haltung(s, { h, ax = UP, vorn, blick, kopfvor = 0.03, kopfab = 0, hand = {}, fuss = {}, zehe, kippt = 0, pol = {}, finger }) {
  const [q, x, z] = basis(ax, vorn), a = ax.clone().normalize(), P = (l, u, v) => h.clone().addScaledVector(x, l * s).addScaledVector(a, u * s).addScaledVector(z, v * s), kopf = P(0, 0.81 - kopfab, kopfvor), F = (blick || kopf.clone().addScaledVector(z, 2)).clone().sub(kopf).normalize(), ob = a.clone().lerp(UP, 0.6); if (Math.abs(ob.clone().normalize().dot(F)) > 0.97) ob.copy(z);
  const kq = drehung(F, ob); if (kippt) kq.multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), kippt)); const vz = z.clone().setY(0).normalize();
  return { h: h.clone(), q, kopf, kq, hand: { l: hand.l || P(0.3, 0.0, 0.08), r: hand.r || P(-0.3, 0.0, 0.08) }, fuss: { l: fuss.l || h.clone().setY(0.06 * s).addScaledVector(x, 0.1 * s), r: fuss.r || h.clone().setY(0.06 * s).addScaledVector(x, -0.1 * s) }, zehe: zehe || { l: vz.clone().addScaledVector(x, 0.3), r: vz.clone().addScaledVector(x, -0.3) }, pol: { al: x.clone().addScaledVector(z, -0.35).add(new V(0, -0.2, 0)), ar: x.clone().negate().addScaledVector(z, -0.35).add(new V(0, -0.2, 0)), bl: vz.clone().addScaledVector(x, 0.25), br: vz.clone().addScaledVector(x, -0.25), ...pol }, finger };
}
export const seite = (d) => new V(d.z, 0, -d.x); // links von Blickrichtung d
export const steht3 = (s, p, d, o = {}) => { const l = seite(d), g = o.gang, L = (k) => { if (g === undefined) return p.clone().addScaledVector(l, k * (o.breit ?? 0.13) * s).setY(0.06 * s); const u = (((g + (k > 0 ? 0 : 0.5)) % 1) + 1) % 1, st = o.schritt ?? 0.3, x = u < 0.6 ? misch(st, -st, u / 0.6) : misch(-st, st, weich(0.6, 1, u)), y = u < 0.6 ? 0 : Math.sin(((u - 0.6) / 0.4) * Math.PI) * 0.16; return p.clone().addScaledVector(l, k * 0.12 * s).addScaledVector(d, x * s * 0.5).setY((0.06 + y) * s); }; const lehn = o.lehn || 0, ab = o.ab || 0; return haltung(s, { ...o, h: p.clone().addScaledVector(d, -lehn * 0.16 * s).setY((0.7 - ab + (g === undefined ? 0 : 0.02 * Math.cos(g * Math.PI * 4))) * s + (o.y || 0)), ax: UP.clone().multiplyScalar(Math.cos(lehn)).addScaledVector(d, Math.sin(lehn)), vorn: d.clone().add(new V(0, 0.001, 0)), fuss: { l: L(1).add(new V(0, o.y || 0, 0)), r: L(-1).add(new V(0, o.y || 0, 0)) }, zehe: { l: d.clone().addScaledVector(l, 0.25), r: d.clone().addScaledVector(l, -0.25) } }); };
// kniet auf beiden Knien, lehn = Oberkoerper nach vorn (rad)
export const kniet3 = (s, p, d, o = {}) => { const l = seite(d), F = (k) => p.clone().addScaledVector(d, -0.36 * s).addScaledVector(l, k * 0.15 * s).setY(0.05 * s), le = o.lehn ?? 0.35, z = d.clone().multiplyScalar(-0.35).add(new V(0, -1, 0)); return haltung(s, { ...o, h: p.clone().addScaledVector(d, -0.14 * s).setY((o.tief ?? 0.33) * s), ax: UP.clone().multiplyScalar(Math.cos(le)).addScaledVector(d, Math.sin(le)), vorn: d.clone().add(new V(0, 0.001, 0)), fuss: { l: F(1), r: F(-1) }, zehe: { l: z, r: z.clone() }, pol: { bl: d.clone().add(new V(0, -0.6, 0)).addScaledVector(l, 0.35), br: d.clone().add(new V(0, -0.6, 0)).addScaledVector(l, -0.35), ...(o.pol || {}) } }); };

// Uebergang zweier Haltungen; uy = eigener Verlauf der Hoehe (Fall)
const mv = (a, b, u, uy) => new V(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * uy, a.z + (b.z - a.z) * u);
export function mische3(a, b, u, uy = u) {
  if (u <= 0) return a; if (u >= 1) return b; const paar = (k) => ({ l: mv(a[k]?.l || b[k].l, b[k]?.l || a[k].l, u, uy), r: mv(a[k]?.r || b[k].r, b[k]?.r || a[k].r, u, uy) }), P = {}; for (const k of ['al', 'ar', 'bl', 'br']) { const x = a.pol?.[k], y = b.pol?.[k]; if (x && y) P[k] = x.clone().normalize().lerp(y.clone().normalize(), u); else if (x || y) P[k] = (x || y).clone(); }
  return { ...(u < 0.5 ? a : b), h: mv(a.h, b.h, u, uy), kopf: mv(a.kopf, b.kopf, u, uy), q: a.q.clone().slerp(b.q, u), kq: a.kq.clone().slerp(b.kq, u), hand: paar('hand'), fuss: paar('fuss'), zehe: paar('zehe'), pol: P, finger: u < 0.5 ? a.finger : b.finger };
}
const E = { sanft: (u) => u * u * (3 - 2 * u), linear: (u) => u, fall: (u) => u, rein: (u) => u * u, raus: (u) => 1 - (1 - u) ** 2 };
// Schluessel [[t, haltung, art]]; art 'fall' = waagerecht gleichmaessig, Hoehe beschleunigt
export function spur3(L, t) { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const u = (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), a = L[i][2] || 'sanft', e = E[a](u); return mische3(L[i - 1][1], L[i][1], e, a === 'fall' ? u * u : e); } return L[L.length - 1][1]; }

function tuch(look, licht) {
  const cv = document.createElement('canvas'), W = 1024, H = 512, c = cv.getContext('2d'), f = look.farbe, d = dunkler(f, 0.42); cv.width = 2 * W; cv.height = 2 * H; c.scale(2, 2); setzeLicht(LICHT[licht]); c.fillStyle = farbe(f); c.fillRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
  const y = (v) => H * (1 - v), B = (a, b, fa, al = 1) => { c.fillStyle = farbe(fa, al); c.fillRect(0, y(b), W, y(a) - y(b)); }, L = (P, w, fa = TUSCHE, zu = false) => { for (const o of [0, W]) { c.beginPath(); P.forEach(([u, v], i) => (i ? c.lineTo(u * W + o, y(v)) : c.moveTo(u * W + o, y(v)))); if (zu) c.closePath(); c.lineWidth = w; c.strokeStyle = farbe(fa); c.stroke(); } }, F = (P, fa, w = 0) => { if (w) L(P, w * 2, TUSCHE, true); for (const o of [0, W]) { c.beginPath(); P.forEach(([u, v], i) => (i ? c.lineTo(u * W + o, y(v)) : c.moveTo(u * W + o, y(v)))); c.closePath(); c.fillStyle = farbe(fa); c.fill(); } }, K = (u, v, r, fa, w = 0) => { for (const o of [0, W]) { if (w) { c.beginPath(); c.arc(u * W + o, y(v), r + w, 0, TAU); c.fillStyle = farbe(TUSCHE); c.fill(); } c.beginPath(); c.arc(u * W + o, y(v), r, 0, TAU); c.fillStyle = farbe(fa); c.fill(); } };
  const schild = (u, v0, v1, b, o) => { c.save(); c.translate((u - b / 2) * W, y(v1)); zeichenMalen(c, b * W, y(v0) - y(v1), o); c.restore(); }, n = look.name;
  if (n === 'dekan') { // offener Talar: Weste, Hemd, Krawatte; helle Kanten, Falten
    for (const u of [0.17, 0.23, 0.3, 0.37, 0.44, 0.5, 0.56, 0.63, 0.7, 0.77, 0.83]) L([[u, 0], [u + 0.006, 0.86]], 5, u === 0.5 ? '#4a4260' : '#17131f');
    F([[-0.13, 0], [0.13, 0], [0.1, 0.55], [0.085, 1.02], [-0.085, 1.02], [-0.1, 0.55]], '#1c5a3c', 6); F([[-0.13, 0], [0.13, 0], [0.115, 0.29], [0, 0.24], [-0.115, 0.29]], '#3a3644', 4); F([[-0.06, 1.02], [0.06, 1.02], [0, 0.7]], '#fffdf6', 4); F([[-0.02, 0.97], [0.02, 0.97], [0.012, 0.9], [0.024, 0.66], [0, 0.6], [-0.024, 0.66], [-0.012, 0.9]], '#a01c3c', 4);
    for (const v of [0.56, 0.46, 0.36]) K(0, v, 5.5, '#ffd76a', 2.5); for (const s of [-1, 1]) { L([[s * 0.13, 0], [s * 0.1, 0.55], [s * 0.085, 1.02]], 15, '#17131f'); L([[s * 0.137, 0], [s * 0.107, 0.55], [s * 0.093, 1.02]], 5, '#6a5f86'); F([[s * 0.03, 1.02], [s * 0.075, 1.02], [s * 0.055, 0.86]], '#fffdf6', 3); }
  } else if (n === 'student') { // cremeweisser Pullover, breiter blauer Streifen
    for (let i = 0; i < 40; i++) { c.fillStyle = farbe(d, 0.13); c.fillRect((i + 0.5) * (W / 40) - 1.5, 0, 3, H); } B(0, 0.13, look.hose); B(0.13, 0.22, dunkler(f, 0.12)); L([[-0.5, 0.13], [0.5, 0.13]], 6); B(0.5, 0.68, '#2f6fd8'); L([[-0.5, 0.5], [0.5, 0.5]], 4); L([[-0.5, 0.68], [0.5, 0.68]], 4); B(0.92, 1, '#2f6fd8'); L([[-0.5, 0.92], [0.5, 0.92]], 3);
  } else if (n === 'mitbewohner') { // gestreifter Schlafanzug unter dunkelrotem Morgenmantel
    const X = [[-0.12, 0], [0.12, 0], [0.09, 0.5], [0.1, 1.02], [-0.1, 1.02], [-0.09, 0.5]]; F(X, '#a9d4f4', 6); for (const u of [-0.09, -0.06, -0.03, 0.03, 0.06, 0.09]) L([[u * 1.2, 0.01], [u * 0.95, 0.5], [u, 1]], 7, '#fffdf6'); L([[0, 0], [0, 1]], 3, '#4a7aa8'); for (const v of [0.86, 0.7, 0.54]) K(0, v, 6, '#fffdf6', 2.5); for (const s of [-1, 1]) L([[s * 0.13, 0], [s * 0.105, 0.5], [s * 0.115, 1.02]], 20, '#c2445a'); B(0.4, 0.47, '#c2445a'); L([[-0.5, 0.4], [0.5, 0.4]], 4); L([[-0.5, 0.47], [0.5, 0.47]], 4); F([[-0.02, 0.48], [0.03, 0.48], [0.05, 0.2], [0.02, 0.2]], '#c2445a', 4);
  } else if (n === 'feuerwehrmann') { // Fantasieuniform: zwei Knopfreihen, gelbe Streifen, Guertel
    L([[0, 0], [0, 0.95]], 4, d); B(0.15, 0.25, '#4a2c24'); L([[-0.5, 0.15], [0.5, 0.15]], 5); L([[-0.5, 0.25], [0.5, 0.25]], 5); F([[-0.03, 0.27], [0.03, 0.27], [0.03, 0.13], [-0.03, 0.13]], '#ffd23a', 4); B(0.56, 0.64, '#f2c230'); L([[-0.5, 0.56], [0.5, 0.56]], 4); L([[-0.5, 0.64], [0.5, 0.64]], 4); for (const s of [-1, 1]) for (const v of [0.36, 0.48, 0.74, 0.86]) K(s * 0.06, v, 8, '#ffd23a', 3); B(0.93, 1, '#f2c230'); L([[-0.5, 0.93], [0.5, 0.93]], 4);
  } else if (n === 'reporterin') { // sonnengelber Mantel, grosse Knoepfe, Kragen
    L([[0, 0], [0, 0.95]], 4, '#a86e00'); B(0.44, 0.51, '#e8a400'); L([[-0.5, 0.44], [0.5, 0.44]], 4); L([[-0.5, 0.51], [0.5, 0.51]], 4); for (const v of [0.24, 0.62, 0.78]) K(0.03, v, 11, '#fff6d8', 3.5); for (const s of [-1, 1]) { F([[0, 1.02], [s * 0.13, 1.02], [s * 0.1, 0.8], [0, 0.9]], '#ffe27a', 4); F([[s * 0.09, 0.3], [s * 0.17, 0.3], [s * 0.17, 0.35], [s * 0.09, 0.35]], '#e8a400', 3); }
  } else if (n === 'polizist') { L([[0, 0.17], [0, 0.95]], 4, d); B(0, 0.15, look.hose); B(0.15, 0.24, '#fffdf6'); L([[-0.5, 0.15], [0.5, 0.15]], 4); L([[-0.5, 0.24], [0.5, 0.24]], 4); K(0, 0.195, 11, '#ffd23a', 3); for (const v of [0.36, 0.5, 0.64, 0.78]) K(0, v, 7, '#ffd23a', 3); for (const s of [-1, 1]) F([[s * 0.06, 0.74], [s * 0.13, 0.74], [s * 0.13, 0.6], [s * 0.095, 0.56], [s * 0.06, 0.6]], heller(f, 0.14), 3); K(0.1, 0.83, 10, '#ffd23a', 3); B(0.93, 1, '#1b2440');
  } else if (n === 'dame') { for (let j = 0; j < 9; j++) for (let i = 0; i < 20; i++) K((i + (j % 2) * 0.5) / 20, 0.04 + j * 0.1, 8, '#fff6e4'); B(0.46, 0.53, '#fff6e4'); L([[-0.5, 0.46], [0.5, 0.46]], 4); L([[-0.5, 0.53], [0.5, 0.53]], 4); for (const s of [-1, 1]) F([[0, 0.9], [s * 0.12, 1.02], [0, 1.02]], '#fff6e4', 4);
  } else if (n === 'herr') { F([[-0.07, 1.02], [0.07, 1.02], [0, 0.45]], '#fffdf6', 4); F([[-0.018, 0.96], [0.018, 0.96], [0.022, 0.62], [0, 0.55], [-0.022, 0.62]], '#2f7a5a', 4); for (const s of [-1, 1]) F([[s * 0.07, 1.02], [s * 0.13, 1.02], [s * 0.12, 0.7], [0, 0.44]], heller(f, 0.12), 4); for (const v of [0.36, 0.22]) K(0, v, 7, '#4a2c1c', 3); L([[0, 0], [0, 0.44]], 4, d);
  } else if (n === 'oma') { L([[0, 0], [0, 0.95]], 4, d); for (const v of [0.2, 0.38, 0.56, 0.74]) K(0, v, 8, '#ffd23a', 3); F([[-0.13, 1.02], [0.13, 1.02], [0.08, 0.84], [-0.08, 0.84]], '#e4d8fa', 4); for (let i = 0; i < 24; i++) K(i / 24, 0.05, 9, '#e4d8fa', 2);
  }
  return Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, anisotropy: 8 });
}
// Umriss des Rumpfes [Halbmesser, Hoehe] von unten nach oben
const RUMPF = [[0.225, -0.19], [0.236, -0.15], [0.225, -0.02], [0.212, 0.1], [0.2, 0.22], [0.186, 0.33], [0.16, 0.42], [0.115, 0.49], [0.07, 0.53]], MANTEL = [[0.335, -0.5], [0.34, -0.46], [0.3, -0.25], [0.26, 0], [0.225, 0.2], [0.2, 0.33], [0.17, 0.42], [0.12, 0.49], [0.075, 0.53]], KURZ = [[0.275, -0.3], [0.283, -0.26], [0.27, -0.1], [0.245, 0.05], [0.22, 0.2], [0.2, 0.33], [0.17, 0.42], [0.12, 0.49], [0.075, 0.53]];
const linieR = (P) => new THREE.SplineCurve(P.map((p) => new THREE.Vector2(...p))).getPoints(26), bauchbeule = (y) => Math.exp(-(((y - 0.02) / 0.17) ** 2));
function rumpfGeo(look, P0) {
  const P = linieR(P0), u0 = P0[0][1], lg = new THREE.LatheGeometry([new THREE.Vector2(0, u0 - 0.01), ...P, new THREE.Vector2(0, 0.54)], 40), Q = lg.attributes.position, U = lg.attributes.uv, m = lg.parameters.points.length; lg.scale(look.breit || 1, 1, 0.74 * (1 + ((look.breit || 1) - 1) * 0.8));
  if (look.bauch) for (let i = 0; i < Q.count; i++) { const z = Q.getZ(i), r = Math.hypot(Q.getX(i), z) || 1; if (z > 0) Q.setZ(i, z + look.bauch * bauchbeule(Q.getY(i)) * (z / r) ** 1.3); }
  for (let i = 0; i < U.count; i++) U.setY(i, kl((Q.getY(i) - u0) / (0.54 - u0))); lg.computeVertexNormals(); const N = lg.attributes.normal; for (let i = 0; i < m; i++) { const a = i, b = 40 * m + i, v = new V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); for (const q of [a, b]) N.setXYZ(q, v.x, v.y, v.z); } return lg;
}
// Vorderflaeche des Rumpfes bei Hoehe y (Figureneinheiten), fuer Laetzchen und Taschen
const vorn = (look, y) => { const P = linieR(look.mantel ? MANTEL : RUMPF); let r = P[P.length - 1].x; for (let i = 1; i < P.length; i++) if (y <= P[i].y) { r = mi(P[i - 1].x, P[i].x, kl((y - P[i - 1].y) / (P[i].y - P[i - 1].y))); break; } return r * 0.74 * (1 + ((look.breit || 1) - 1) * 0.8) + (look.bauch || 0) * bauchbeule(y); };

// ---------- Schuhe: Querschnitte laengs z (Ferse -> Spitze), Knoechel im Ursprung, Sohle bei y = -0.06 ----------
function huelle(S, n = 18, e = 2.6) { const pos = [], uv = [], idx = [], m = S.length; S.forEach(([z, b, u, o], i) => { for (let j = 0; j <= n; j++) { const a = (j / n) * TAU, cx = Math.cos(a), sy = Math.sin(a), k = Math.pow(Math.abs(cx) ** e + Math.abs(sy) ** e, -1 / e); pos.push(cx * k * b, (u + o) / 2 + (sy * k * (o - u)) / 2, z); uv.push(j / n, i / (m - 1)); } }); for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const kastenG = (b, h, t, x, y, z, rx = 0) => { const g = new THREE.BoxGeometry(b, h, t); g.rotateX(rx); return g.translate(x, y, z); };
const SCHUHE = {
  turnschuh: (f, so = '#ffffff') => [[f, huelle([[-0.082, 0.004, -0.035, 0.0], [-0.078, 0.034, -0.045, 0.035], [-0.05, 0.047, -0.05, 0.058], [0.0, 0.05, -0.05, 0.05], [0.05, 0.053, -0.05, 0.026], [0.1, 0.056, -0.05, 0.004], [0.14, 0.05, -0.05, -0.01], [0.165, 0.03, -0.048, -0.022], [0.172, 0.004, -0.04, -0.03]])], [so, huelle([[-0.09, 0.005, -0.07, -0.035], [-0.085, 0.04, -0.07, -0.032], [-0.04, 0.054, -0.07, -0.034], [0.05, 0.059, -0.07, -0.034], [0.12, 0.06, -0.07, -0.032], [0.168, 0.038, -0.066, -0.028], [0.182, 0.005, -0.055, -0.035]])], ['#ffffff', huelle([[0.104, 0.0605, -0.05, 0.0075], [0.13, 0.059, -0.05, 0.003], [0.155, 0.047, -0.05, -0.004], [0.175, 0.026, -0.048, -0.015], [0.183, 0.012, -0.04, -0.028], [0.185, 0.0005, -0.035, -0.034]], 18, 2.6), 0.6], ['#ffffff', verein([0, 1, 2].map((i) => kastenG(0.062, 0.008, 0.011, 0, 0.049 - i * 0.012, 0.022 + i * 0.026, 0.45)).concat([kastenG(0.007, 0.03, 0.05, 0.051, -0.005, 0.0), kastenG(0.007, 0.03, 0.05, -0.051, -0.005, 0.0)])), 0.5]],
  halbschuh: (f) => [[f, huelle([[-0.085, 0.004, -0.035, 0.0], [-0.08, 0.036, -0.045, 0.03], [-0.04, 0.047, -0.05, 0.045], [0.02, 0.05, -0.05, 0.036], [0.08, 0.055, -0.05, 0.008], [0.14, 0.05, -0.05, -0.008], [0.18, 0.028, -0.048, -0.02], [0.19, 0.004, -0.04, -0.03]])], ['#3a2018', huelle([[-0.09, 0.005, -0.068, -0.045], [-0.085, 0.04, -0.068, -0.042], [0.05, 0.056, -0.068, -0.045], [0.14, 0.055, -0.068, -0.045], [0.185, 0.032, -0.066, -0.042], [0.198, 0.005, -0.06, -0.045]])], [heller(f, 0.35), verein([0, 1].map((i) => kastenG(0.05, 0.007, 0.009, 0, 0.04 - i * 0.012, 0.035 + i * 0.024, 0.45))), 0.4]],
};
const tuschfarbe = (h, licht) => { setzeLicht(LICHT[licht]); const m = farbe(h).match(/[\d.]+/g).map(Number); return new THREE.Color().setRGB(m[0] / 255, m[1] / 255, m[2] / 255, THREE.SRGBColorSpace).multiplyScalar(HELL); };

const AL = 0.6, BL = 0.66, leer = () => new THREE.BufferGeometry();
// Weiter Aermel: das untere Ende sackt der Schwerkraft nach (wehen: wird stattdessen nach hinten gedrueckt)
function haenge(g, Q, r, wehen) { const P = g.attributes.position, n = Q.length + 1, seg = P.count / n - 1, d = Q[Q.length - 1].clone().sub(Q[Q.length - 3]).normalize(), quer = new V(0, -1, 0).addScaledVector(d, d.y).multiplyScalar(1 - Math.abs(wehen)).addScaledVector(d, -0.55 - wehen * 0.4); for (let i = 1; i < n; i++) { const u = ((i - 1) / (n - 2)) ** 2.2; for (let j = 0; j <= seg; j++) { const k = i * (seg + 1) + j, y = P.getY(k) - Q[i - 1].y, ab = kl(0.5 - (y / r) * 0.5) * u * r * 0.9; P.setXYZ(k, P.getX(k) + quer.x * ab, P.getY(k) + quer.y * ab, P.getZ(k) + quer.z * ab); } } }
export class Koerper {
  // latz: false | 'leer' | 'zeichen'. kurz: Mantel fuer Klammern und Sitzen gerafft
  constructor(look, { groesse = 1, licht = 'aula', sonne = [-0.5, 0.75, 0.5], latz = false, kurz = false } = {}) {
    Object.assign(this, { look, licht, kurz }); this.s = groesse * (look.groesse || 1); this.g = new THREE.Group(); this.teile = []; this.sonne = new V(...sonne).normalize(); this.tusche = tuschfarbe(TUSCHE, licht); this.rand = tuschfarbe(LICHT[licht].rand || '#ffffff', licht); const E = (h) => einfarb(h, licht), s = this.s, N = (geo, f, d = 1) => new Teil(this, geo, typeof f === 'string' ? E(f) : f, d);
    this.rumpf = N(rumpfGeo(look, look.mantel ? (kurz ? KURZ : MANTEL) : RUMPF), tuch(look, licht)); if (look.mantel) this.rumpf.f.material.uniforms.gl.value = 0.06;
    this.glied = {}; for (const k of ['l', 'r']) this.glied[k] = { arm: N(leer(), HELLHAND ? HAND : TUSCHE, HELLHAND ? 0.8 : 0), aermel: N(leer(), look.karo ? karotex(licht) : look.aermel), bund: N(leer(), look.bund), hand: N(leer(), HAND, HELLHAND ? 0.8 : 0.55), bein: N(leer(), TUSCHE, 0), hose: N(leer(), look.hose), schuhe: {} };
    for (const k of ['l', 'r']) { const U = this.glied[k].hand.f.material.uniforms; if (!HELLHAND) U.rand = { value: new THREE.Color(0.05, 0.03, 0.06) }; U.li.value = HELLHAND ? 0 : 0.85; U.fu.value = HELLHAND ? 1 : 0; }
    this.kopf = new Kopf3D(look, { groesse, licht }); this.g.add(this.kopf.g);
    this.flecken = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0.6 } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float a; void main(){ gl_FragColor=vec4(.02,.012,.04,a*pow(max(0.,1.-length(u)),.8)); }' })); m.userData.kind = 'noink'; m.renderOrder = 2; this.g.add(m); return m; });
  }
  schuh(k, art, f) { const S = this.glied[k].schuhe, n = art + f; for (const m in S) for (const T of S[m]) T.g.visible = m === n; return (S[n] ??= SCHUHE[art](f, this.look.sohlenfarbe).map(([h, geo, d = 1]) => { const T = new Teil(this, geo, einfarb(h, this.licht), d); if (art === 'stiefel') T.f.material.uniforms.gl.value = 0.5; return T; })); }
  // o: Haltung (haltung, steht3, sitzt3, klammert3): h, q, kopf, kq, hand{l,r}, fuss{l,r}, zehe, pol; dazu gesicht, kopfopt {wind, stauch, schweiss}, boden, socke 'l'|'r',
  // griff {l: Achse der Stange}, finger {l: Richtung der flachen Hand}, daumen {l: Richtung}, keinkopf (Kapuze zu, Gesicht im Dunkeln)
  zeige(o, cam, t) {
    const s = this.s, L = this.look, loc = (x, y, z) => new V(x, y, z).multiplyScalar(s).applyQuaternion(o.q).add(o.h), ax = new V(1, 0, 0).applyQuaternion(o.q), ay = new V(0, 1, 0).applyQuaternion(o.q), az = new V(0, 0, 1).applyQuaternion(o.q), zu = !!o.keinkopf;
    const kr = (this.kopf.r / s - 0.3) * s, kp = (o.kopf || loc(0, 0.81, 0.02)).clone().addScaledVector(ay, kr * 0.8); this.kopf.zeige(kp, o.kq || o.q, cam, t, o.gesicht, o.kopfopt || {}); const lw = this.kopf.lw || 0.01; this.kopf.netz.visible = this.kopf.tiefe.visible = !zu;
    for (const T of this.teile) { T.h.material.uniforms.d.value = lw * 0.92 * T.dick; T.h.visible = T.dick > 0; }
    const setzt = (T, m = s) => { T.g.position.copy(o.h); T.g.quaternion.copy(o.q); T.g.scale.setScalar(m); }; for (const T of [this.rumpf, this.latz, this.kette, this.maske]) if (T) setzt(T);
    const b0 = o.boden ?? 0, setz = (f, p, a, b, dr) => { const hh = Math.max(0, p.y - b0); f.visible = hh < 1.5 && !o.ohnefleck; f.position.set(p.x, b0 + 0.014, p.z); f.rotation.y = dr; f.scale.set(a * (1 + hh * 0.5), 1, b * (1 + hh * 0.5)); f.material.uniforms.a.value = 0.72 / (1 + hh * 5); }, dr = Math.atan2(ay.x, ay.z);
    setz(this.flecken[0], loc(0, 0.12, 0), 0.9 * s, 1.0 * s, dr); setz(this.flecken[1], kp.clone().add(new V(0, -this.kopf.r, 0)), 0.85 * s, 0.7 * s, 0); const B = L.breit || 1;
    ['l', 'r'].forEach((k, i) => {
      const v = k === 'l' ? 1 : -1, G = this.glied[k], S = loc(v * 0.155 * (1 + (B - 1) * 0.9), 0.4, 0), H = o.hand[k], pa = o.pol?.['a' + k] || ax.clone().multiplyScalar(v).add(new V(0, -0.5, 0)), E = beuge(S, H, Math.max(AL * s, S.distanceTo(H) * 1.003), pa), A = bogen(S, E, H), n = A.length, dick = 1 + (B - 1) * 0.7;
      G.arm.geo(rohrGeo(A, A.map(() => 0.021 * s), 8)); const m = Math.max(3, Math.floor(n * (L.kurzarm || 0.86))), Q = A.slice(0, m + 1); G.aermel.geo(rohrGeo([A[0].clone().lerp(loc(0, 0.38, 0), 0.4), ...Q], [0.03 * s, ...Q.map((_, j) => mi(0.052, L.weit || (L.mantel ? 0.072 : 0.06), L.weit ? (j / m) ** 1.5 : j / m) * s * dick)], L.weit ? 22 : 14)); if (L.weit) haenge(G.aermel.f.geometry, Q, s * L.weit, o.wehen || 0, ay); { const p = A[m], q = A[Math.min(n - 1, m + 1)] || H, d = q.clone().sub(A[m - 1]).normalize(), r = (L.weit ? 0.05 : L.mantel ? 0.076 : 0.064) * s * dick; G.bund.geo(rohrGeo([p.clone().addScaledVector(d, -0.03 * s), p.clone().addScaledVector(d, -0.028 * s), p.clone().addScaledVector(d, 0.012 * s), p.clone().addScaledVector(d, 0.015 * s)], [r * 0.6, r, r, r * 0.4], 14)); }
      this.baueHand(G, k, o, H, H.clone().sub(E).normalize(), v, s);
      const Bh = loc(v * 0.088 * (1 + (B - 1) * 0.6), -0.04, 0), F = o.fuss[k], K = beuge(Bh, F, Math.max(BL * s, Bh.distanceTo(F) * 1.003), o.pol?.['b' + k] || az), C = bogen(Bh, K, F), w = Math.floor(C.length * (L.mantel ? 0.75 : 0.86)); G.bein.geo(rohrGeo(C, C.map(() => 0.022 * s), 8)); G.hose.geo(rohrGeo(C.slice(0, w + 1), C.slice(0, w + 1).map((_, j) => mi(0.075, 0.056, j / w) * s * (1 + (B - 1) * 0.5)), 14));
      const z = (o.zehe?.[k] || az).clone().normalize(), oben = K.clone().sub(F).normalize(), quer = oben.clone().cross(z); if (quer.lengthSq() < 1e-4) quer.copy(ax); quer.normalize(); const y = z.clone().cross(quer).normalize(), mq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(quer, y, z)), so = o.socke === k; for (const T of this.schuh(k, so ? 'socke' : L.schuh, so ? L.sockenfarbe : L.schuhfarbe)) { T.h.material.uniforms.d.value = lw * 0.92 * T.dick; T.h.visible = T.dick > 0; T.g.position.copy(F); T.g.quaternion.copy(mq); T.g.scale.setScalar(s * (L.schuhgross || 1.12)); }
      setz(this.flecken[2 + i], H, 0.26 * s, 0.22 * s, 0); setz(this.flecken[4 + i], F, 0.3 * s, 0.34 * s, dr);
    });
    return this;
  }
  // Hand immer dunkel, mit Fingern: greift um eine Stange, liegt flach, Daumen hoch oder lockere Faust
  baueHand(G, k, o, H, vor, v, s) {
    const T = [], q = s * (this.look.handgross || 1.15), ach = o.griff?.[k], fi = o.finger?.[k], da = o.daumen?.[k], P = (a, x, b, y, c, z) => H.clone().addScaledVector(a, x * q).addScaledVector(b, y * q).addScaledVector(c, z * q), ku = (p, r, sk) => { const g = new THREE.SphereGeometry(r * q, 14, 10); if (sk) g.applyQuaternion(sk); g.translate(p.x, p.y, p.z); T.push(g); };
    const finger = (A0, r = 0.0165) => { const A = A0.length > 5 ? A0 : new THREE.CatmullRomCurve3(A0).getPoints(7), n = A.length; T.push(rohrGeo([A[0], ...A, A[n - 1].clone().addScaledVector(A[n - 1].clone().sub(A[n - 2]).normalize(), r * 0.8 * q)], [0.004 * q, ...A.map((_, i) => (i === n - 1 ? r * 0.8 : r) * q), 0.003 * q], 12)); };
    if (ach) { // H = Punkt auf der Stange; Finger legen sich als Bogen darum, Handruecken auf der Armseite
      const a = ach.clone().normalize(), z = vor.clone().addScaledVector(a, -vor.dot(a)).normalize(), y = a.clone().cross(z), r = (o.stange || 0.03) + 0.012; for (let i = 0; i < 4; i++) { const A = []; for (let j = 0; j <= 7; j++) { const w = mi(-2.5, 1.7, j / 7) * v; A.push(H.clone().addScaledVector(a, (i - 1.5) * 0.034 * q).addScaledVector(z, -Math.cos(w) * r * -1 * -1).addScaledVector(y, Math.sin(w) * r)); } finger(A, 0.0178); } ku(H.clone().addScaledVector(z, -r - 0.012 * q), 0.044);
      const D = []; for (let j = 0; j <= 4; j++) { const w = -mi(0.4, 2.2, j / 4) * v; D.push(H.clone().addScaledVector(a, 0.075 * q).addScaledVector(z, -Math.cos(w) * r).addScaledVector(y, Math.sin(w) * r)); } finger(D, 0.018);
    } else if (o.zeig?.[k]) { const f = o.zeig[k].clone().normalize(), n0 = (o.handnormale?.[k] || UP).clone(), x = n0.cross(f).normalize(), n = f.clone().cross(x), F = (L, r) => finger(L.map(([a, b, c]) => P(f, a, x, b * -v, n, c)), r); F([[0.02, 0.026, 0.004], [0.075, 0.028, 0.004], [0.14, 0.025, 0]], 0.0185); for (let i = 0; i < 3; i++) { const b = -0.004 - i * 0.026; F([[0.02, b, 0.012], [0.056 - i * 0.004, b, 0.014], [0.062 - i * 0.004, b, -0.016], [0.03, b, -0.026]], 0.0165); } F([[0, 0.034, -0.012], [0.035, 0.05, -0.02], [0.062, 0.03, -0.026]], 0.0165); ku(H, 0.045);
    } else if (fi) { const f = fi.clone().normalize(), n = (o.handnormale?.[k] || UP).clone(), x = n.clone().cross(f).normalize(); for (const a of [-0.52, -0.18, 0.16, 0.5]) { const d = f.clone().multiplyScalar(Math.cos(a)).addScaledVector(x, Math.sin(a)); finger([H.clone().addScaledVector(d, 0.02 * q), H.clone().addScaledVector(d, 0.065 * q), H.clone().addScaledVector(d, 0.108 * q)]); } const d = f.clone().multiplyScalar(0.45).addScaledVector(x, -v * 0.9).normalize(); finger([H.clone().addScaledVector(d, 0.015 * q), H.clone().addScaledVector(d, 0.05 * q), H.clone().addScaledVector(d, 0.078 * q)], 0.018); ku(H, 0.045);
    } else if (da) { const a = da.clone().normalize(), w = (o.daumenquer?.[k] || new V(-v, 0, 0)).clone(); w.addScaledVector(a, -w.dot(a)).normalize(); for (let i = 0; i < 4; i++) finger([P(w, -0.035, a, 0.03 - i * 0.026, w, 0), P(w, 0, a, 0.03 - i * 0.026, w, 0), P(w, 0.05, a, 0.03 - i * 0.026, w, 0)], 0.0175); finger([P(w, -0.03, a, 0.02, w, 0), P(w, -0.032, a, 0.065, w, 0), P(w, -0.045, a, 0.115, w, 0)], 0.02); ku(H, 0.045);
    } else { const f = vor.clone(), x = (Math.abs(f.y) > 0.9 ? new V(0, 0, 1) : UP).clone().cross(f).normalize(), n = f.clone().cross(x); ku(H, 0.045); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 0.024; finger([P(f, 0.02, x, u, n, 0.01), P(f, 0.052, x, u * 1.1, n, 0.004), P(f, 0.066, x, u * 1.05, n, -0.022)], 0.0155); } finger([P(f, 0.0, x, -v * 0.03, n, 0.005), P(f, 0.03, x, -v * 0.052, n, 0.0), P(f, 0.055, x, -v * 0.048, n, -0.01)], 0.016); }
    G.hand.geo(verein(T));
  }
}
