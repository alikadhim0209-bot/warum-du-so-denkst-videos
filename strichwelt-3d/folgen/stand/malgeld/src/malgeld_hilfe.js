// Folge "malgeld": Kinderzimmer, Kinderzeichnungen als Strichlisten (malen sich unter der Stiftspitze), Muenzen, Geldbeutel, Urkunde
import * as THREE from 'three';
import { mat, mesh, newId, rng, canvasTex } from './engine.js';
import { klemm, weich, stoss } from './folge.js';
import { Bau, werkstoffe } from './aussen_bau.js';
import { raumlicht, rund } from './innen_teile.js';
import { LOOKS, variante, Figur } from './figur.js';
import { dackel, funkeln, kegel, malflaeche, schreibe, feder, V } from './malgeld_alt.js';
export { THREE, mat, mesh, newId, rng, canvasTex, klemm, weich, stoss, Bau, dackel, funkeln, kegel, malflaeche, schreibe, feder, V };
export const L = { look: { sat: 1.12, con: 1.05, lift: [0, 0, 0.01] } };
export const KIND = variante(LOOKS.junge, { haar: 'pferdeschwanz', haarfarbe: '#7a3b1e', hut: null, kleidung: 'latzhose', farbe: '#e8404a', innen: '#ffd23c', hose: '#e8404a', streifen: null, gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } });
export const KINDJOB = variante(KIND, { kleidung: 'anzug', farbe: '#3a4258', hose: '#2c3346', innen: '#ffffff', krawatte: '#e8404a' });
export const ANNA = variante(KIND, { haar: 'lockig', haarfarbe: '#2a1c18', farbe: '#2f8fe0', hose: '#2f8fe0', innen: '#ffffff' });
export const BEN = variante(KIND, { haar: 'kid', haarfarbe: '#d08a3a', farbe: '#3fae5a', hose: '#3fae5a', innen: '#fff0c8' });
export const FORSCH = variante(LOOKS.beamtin, { kleidung: 'kittel', farbe: '#ffffff', haar: 'dutt', haarfarbe: '#5a4636', brille: { art: 'rund' }, hut: null });
for (const l of [KIND, KINDJOB, ANNA, BEN, FORSCH, LOOKS.dale]) l.glanz = l.haarfarbe;
export const GR = 0.85; // Kindergroesse
export const licht = (ton = '#fff3e4', rand = '#ffd9a0') => ({ ton, seite: -1, rand, stufe: L.look });

// ---------- Kinderzeichnungen: [Farbe, [[x,y],...]] im Feld 0..100 ----------
const kr = (x, y, a, b = a, n = 26, von = 0, bis = 6.283) => Array.from({ length: n + 1 }, (_, i) => { const w = von + (bis - von) * i / n; return [x + Math.cos(w) * a, y + Math.sin(w) * b]; });
const P5 = [30, 41, 52, 63, 74];
export const M = {
  strich: [['#e8323c', [[16, 54], [34, 50], [56, 53], [84, 47]]]],
  sonne: [['#ffab00', kr(50, 50, 20)], ...Array.from({ length: 9 }, (_, i) => { const w = i / 9 * 6.283; return ['#ff8a00', [[50 + Math.cos(w) * 27, 50 + Math.sin(w) * 27], [50 + Math.cos(w) * 42, 50 + Math.sin(w) * 42]]]; }), ['#1c1320', kr(43, 46, 2, 2, 8)], ['#1c1320', kr(57, 46, 2, 2, 8)], ['#e8323c', kr(50, 52, 9, 8, 10, 0.3, 2.84)]],
  haus: [['#2f6fd0', [[22, 88], [22, 48], [78, 48], [78, 88], [22, 88]]], ['#e8323c', [[14, 50], [50, 16], [86, 50], [14, 50]]], ['#7a4a24', [[44, 88], [44, 66], [58, 66], [58, 88]]], ['#ffab00', [[28, 56], [38, 56], [38, 66], [28, 66], [28, 56]]], ['#ffab00', [[64, 56], [73, 56], [73, 66], [64, 66], [64, 56]]]],
  blume: [['#2fa04a', [[50, 92], [49, 70], [51, 52]]], ['#2fa04a', [[50, 76], [36, 66], [30, 70], [40, 78], [50, 76]]], ...[0, 1, 2, 3, 4, 5].map((i) => ['#ff4f9a', kr(50 + Math.cos(i * 1.047) * 15, 36 + Math.sin(i * 1.047) * 15, 9, 9, 14)]), ['#ffab00', kr(50, 36, 7)]],
  hund: [['#a8602f', kr(46, 58, 24, 13)], ['#a8602f', kr(76, 42, 12)], ...[30, 40, 54, 64].map((x) => ['#a8602f', [[x, 68], [x, 88]]]), ['#a8602f', [[23, 54], [10, 38]]], ['#1c1320', kr(78, 40, 1.6, 1.6, 6)], ['#1c1320', kr(87, 45, 2.4, 2, 8)], ['#7a4a24', [[70, 33], [62, 44], [68, 50]]]],
  herz: [['#e8323c', [[50, 84], [20, 52], [16, 36], [26, 22], [40, 22], [50, 36], [60, 22], [74, 22], [84, 36], [80, 52], [50, 84]]]],
  baum: [['#7a4a24', [[44, 92], [45, 58]]], ['#7a4a24', [[57, 92], [56, 58]]], ['#2fa04a', kr(50, 38, 28, 24)], ['#e8323c', kr(40, 34, 4, 4, 10)], ['#e8323c', kr(60, 42, 4, 4, 10)], ['#e8323c', kr(54, 24, 4, 4, 10)]],
  schiff: [['#7a4a24', [[14, 62], [86, 62], [72, 82], [28, 82], [14, 62]]], ['#7a4a24', [[50, 62], [50, 14]]], ['#e8323c', [[53, 18], [80, 54], [53, 54], [53, 18]]], ['#2f8fe0', [[4, 90], [16, 85], [28, 90], [40, 85], [52, 90], [64, 85], [76, 90], [88, 85], [96, 90]]]],
  katze: [['#ff8a00', kr(50, 52, 26, 23)], ['#ff8a00', [[28, 40], [28, 16], [44, 30]]], ['#ff8a00', [[72, 40], [72, 16], [56, 30]]], ['#1c1320', kr(40, 48, 3, 4, 8)], ['#1c1320', kr(60, 48, 3, 4, 8)], ['#e8323c', [[46, 58], [54, 58], [50, 63], [46, 58]]], ['#1c1320', [[30, 60], [12, 56]]], ['#1c1320', [[30, 64], [12, 68]]], ['#1c1320', [[70, 60], [88, 56]]], ['#1c1320', [[70, 64], [88, 68]]]],
  regenbogen: ['#e8323c', '#ff8a00', '#ffcf1e', '#2fa04a', '#2f8fe0', '#8a4fd0'].map((f, i) => [f, kr(50, 80, 42 - i * 5, 56 - i * 6.5, 24, Math.PI, 6.283)]),
  fisch: [['#2f8fe0', kr(44, 50, 28, 18)], ['#2f8fe0', [[70, 46], [90, 32], [90, 68], [70, 54]]], ['#1c1320', kr(28, 46, 2.4, 2.4, 8)], ['#ff8a00', [[42, 38], [48, 50], [42, 62]]], ['#ff8a00', [[54, 38], [60, 50], [54, 62]]]],
  papa: [['#1c1320', kr(50, 24, 14)], ['#19a89a', [[38, 40], [62, 40], [64, 68], [36, 68], [38, 40]]], ['#1c1320', [[38, 44], [18, 58]]], ['#1c1320', [[62, 44], [84, 30]]], ['#1c1320', [[44, 68], [42, 92], [36, 92]]], ['#1c1320', [[56, 68], [58, 92], [64, 92]]], ['#1c1320', kr(45, 22, 1.6, 1.6, 6)], ['#1c1320', kr(55, 22, 1.6, 1.6, 6)], ['#e8323c', kr(50, 26, 6, 5, 8, 0.3, 2.84)]],
  // Papas Pferd: Rumpf, Hals, Kopf, Maehne, Schweif, vier Beine und zuletzt das fuenfte
  pferd: [['#7a4a24', kr(50, 52, 29, 13, 30)], ['#7a4a24', [[74, 45], [84, 24]]], ['#7a4a24', [[66, 41], [74, 20]]], ['#7a4a24', kr(85, 18, 11, 7.5, 20)], ['#1c1320', kr(86, 16, 1.7, 1.7, 7)], ['#1c1320', [[80, 22], [86, 24], [92, 20]]], ['#1c1320', [[76, 9], [70, 14], [74, 18], [67, 24], [71, 28], [64, 34], [68, 39]]], ['#1c1320', [[21, 49], [10, 54], [13, 62], [7, 70]]], ...[30, 41, 63, 74].map((x) => ['#7a4a24', [[x, 62], [x - 1, 90], [x + 5, 90]]])],
  bein5: [['#e8323c', [[52, 64], [51, 90], [57, 90]]]],
};
const LEN = {}; for (const k in M) LEN[k] = M[k].map(([, p]) => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0) + 6);
// Zeichnung bis Anteil u; Feld links oben (x,y), Kantenlaenge s; d = Strichbreite in Hundertsteln
export function kritzel(c, art, x, y, s, u = 1, d = 3.4) { const g = LEN[art].reduce((a, b) => a + b, 0); let r = u * g; c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineWidth = art === 'strich' ? d * 2.1 : d; c.lineCap = c.lineJoin = 'round';
  M[art].forEach(([f, p], i) => { if (r <= 0) return; let q = Math.min(r, LEN[art][i] - 6); r -= LEN[art][i]; c.strokeStyle = f; c.beginPath(); c.moveTo(...p[0]); for (let j = 1; j < p.length && q > 0; j++) { const l = Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]), k = Math.min(1, q / l); c.lineTo(p[j - 1][0] + (p[j][0] - p[j - 1][0]) * k, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * k); q -= l; } c.stroke(); }); c.restore(); }
// Stiftspitze bei Anteil u, Feld 0..100
export function spitze(art, u) { const g = LEN[art].reduce((a, b) => a + b, 0); let r = klemm(u) * g; for (let i = 0; i < M[art].length; i++) { const p = M[art][i][1], n = LEN[art][i]; if (r <= n || i === M[art].length - 1) { let q = Math.min(r, n - 6); for (let j = 1; j < p.length; j++) { const l = Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]); if (q <= l) return [p[j - 1][0] + (p[j][0] - p[j - 1][0]) * q / l, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * q / l]; q -= l; } const e = p[p.length - 1], nx = M[art][i + 1]?.[1][0] || e, w = klemm((r - n + 6) / 6); return [e[0] + (nx[0] - e[0]) * w, e[1] + (nx[1] - e[1]) * w]; } r -= n; } return [50, 50]; }

// ---------- Raum ----------
export const SONNE = ['sonne', -0.62, 1.24, 0.72, 1];
export const ZW = -2.2, TY = 0.5, TZ = -0.15; // Rueckwand, Tischhoehe, Tischmitte
export function tischbau(W) {
  const tisch = new THREE.Group(); { const T = new Bau(W); T.geo('farbe', rund(1.24, 0.06, 0.66, 0.025), { p: [0, TY - 0.03, 0], c: 0xffffff }); for (const x of [-0.52, 0.52]) for (const z of [-0.24, 0.24]) T.rohr('farbe', 0.035, 0.028, TY - 0.06, [x, (TY - 0.06) / 2, z], { c: 0xff8a3c, n: 16 }); T.rohr('farbe', 0.055, 0.05, 0.12, [-0.47, TY + 0.06, -0.14], { c: 0x2f8fe0, n: 24 }); [0xe8404a, 0x43b45a, 0xffc21e, 0x8a5fd0, 0xff8a3c].forEach((c, i) => T.stange('farbe', 0.011, [-0.47 + 0.02 * Math.cos(i * 1.26), TY + 0.04, -0.14 + 0.02 * Math.sin(i * 1.26)], [-0.47 + 0.055 * Math.cos(i * 1.26), TY + 0.22 + 0.02 * (i % 2), -0.14 + 0.05 * Math.sin(i * 1.26)], { c })); tisch.add(T.fertig()); tisch.position.set(0, 0, TZ); }
  const hocker = new THREE.Group(); { const T = new Bau(W); T.rohr('farbe', 0.17, 0.17, 0.05, [0, 0.385, 0], { c: 0x2f9fb8, n: 30 }); for (let i = 0; i < 3; i++) T.stange('farbe', 0.02, [0.1 * Math.cos(i * 2.1), 0.37, 0.1 * Math.sin(i * 2.1)], [0.15 * Math.cos(i * 2.1), 0, 0.15 * Math.sin(i * 2.1)], { c: 0xffffff }); hocker.add(T.fertig()); hocker.position.set(-0.22, 0, TZ - 0.52); }
  return { tisch, hocker };
}
export function zimmer(R, { abend = 0, wandpx = 260, alt = 1, labor = false } = {}) {
  const scene = new THREE.Scene(), W = werkstoffe({}), add = (...a) => scene.add(...a); scene.background = new THREE.Color(0x3a2a3a);
  const li = raumlicht(scene, R, { sonne: [-3.2, 5.2, 5.4], ziel: [0, 0.7, -0.6], farbe: abend ? 0xffb070 : 0xfff0d4, k: abend ? 1.0 : 2.5, himmel: abend ? 0x9a90d0 : 0xe8f0ff, boden: 0xa07858, hemi: abend ? 0.75 : 1.3, umwelt: abend ? 0.35 : 0.6, wand: abend ? 0x4a3a5a : 0x8a7a68, weite: 4.2, karte: 3072 });
  const wc = labor ? 0xcfe6f2 : 0xfff2d8, B = new Bau(W), D = new Bau(W), id = newId();
  // Dielen, Waende, Leisten, Decke
  for (let i = -8; i < 8; i++) B.boden('farbe', 0.42, 9, [i * 0.42 + 0.21, 0, 1.8], { c: [0xd9a066, 0xcf955b, 0xe0aa72, 0xd49b60][(i + 16) % 4], id });
  D.kasten('farbe', [6.6, 3.2, 0.12], [0, 1.6, ZW - 0.06], { c: wc }); for (const s of [-1, 1]) { D.kasten('farbe', [0.12, 3.2, 9], [s * 3.2, 1.6, 1.8], { c: labor ? 0xbcd8e6 : 0xf8dcae }); B.kasten('farbe', [0.05, 0.16, 9], [s * 3.12, 0.08, 1.8], { c: 0xffffff }); } B.kasten('farbe', [6.3, 0.16, 0.05], [0, 0.08, ZW + 0.03], { c: 0xffffff }); B.kasten('farbe', [6.3, 0.1, 0.08], [0, 3.02, ZW + 0.03], { c: 0xffffff }); D.kasten('leucht', [6.6, 0.1, 9], [0, 3.2, 1.8], { c: abend ? 0x8a6a62 : labor ? 0xe6f2f8 : 0xf6e6cc, l: 0.95 });
  // Sockel aus Brettern, Tapetentupfen, Wimpelkette
  if (!labor) for (let i = -22; i < 22; i++) D.kasten('farbe', [0.138, 0.42, 0.025], [i * 0.143 + 0.07, 0.37, ZW + 0.012], { c: i % 2 ? 0x7fc4d4 : 0x8bcedd }); D.kasten('farbe', [6.3, 0.05, 0.05], [0, 0.6, ZW + 0.03], { c: 0xffffff });
  const TU = new Bau(W); for (let i = -7; i < 8; i++) for (let j = 0; j < 6; j++) TU.geo('farbe', new THREE.CircleGeometry(0.022, 14), { p: [i * 0.42 + (j % 2) * 0.21, 0.85 + j * 0.4, ZW + 0.006], c: labor ? 0xb4d4e4 : 0xffd9a0 });
  { const F = [0xe8404a, 0xffc21e, 0x2f8fe0, 0x43b45a, 0xff8a3c, 0x8a5fd0]; let v = null; for (let i = 0; i <= 26; i++) { const x = -3 + i * 6 / 26, y = 2.93 - 0.2 * Math.abs(Math.sin(i / 26 * Math.PI * 3)); if (v) B.stange('farbe', 0.008, v, [x, y, ZW + 0.1], { c: 0xffffff }); v = [x, y, ZW + 0.1]; if (i % 26) B.profil('farbe', [[-0.075, 0], [0.075, 0], [0, -0.17]], 0.008, { p: [x, y, ZW + 0.1], c: F[i % 6] }); } }
  // Teppich mit Ringen
  for (const [r, c, y] of [[1.5, 0x2f9fb8, 0.008], [1.32, 0xfff0d0, 0.014], [1.12, 0x3fb4cc, 0.02], [0.8, 0xfff0d0, 0.026], [0.62, 0xff8a6a, 0.03]]) B.geo('farbe', new THREE.CylinderGeometry(r, r, 0.012, 60), { p: [0, y, -0.1], c });
  // Fenster links hinten mit Vorhang, davor Heizung
  B.kasten('leucht', [0.95, 1.25, 0.02], [-2.3, 1.72, ZW + 0.02], { c: abend ? 0x3a4a8a : 0xbfe6ff, l: abend ? 0.7 : 1.05 }); for (const x of [-2.8, -2.3, -1.8]) B.kasten('farbe', [0.07, 1.35, 0.07], [x, 1.72, ZW + 0.05], { c: 0xffffff }); for (const y of [1.06, 1.72, 2.38]) B.kasten('farbe', [1.07, 0.07, 0.07], [-2.3, y, ZW + 0.05], { c: 0xffffff }); B.kasten('farbe', [1.25, 0.05, 0.22], [-2.3, 1.02, ZW + 0.12], { c: 0xffffff }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B.rohr('farbe', 0.06, 0.05, 1.6, [-2.3 + s * (0.62 + i * 0.07), 1.72, ZW + 0.14], { c: i % 2 ? 0x2f9fb8 : 0x3fb4cc }); B.stange('metall', 0.02, [-3.1, 2.55, ZW + 0.14], [-1.5, 2.55, ZW + 0.14], { c: 0xb8863a }); for (let i = 0; i < 9; i++) B.rohr('farbe', 0.045, 0.045, 0.6, [-2.72 + i * 0.105, 0.5, ZW + 0.12], { c: 0xffffff });
  // Regal rechts hinten mit Spielzeug
  { const x = 2.35, z = ZW + 0.24; for (const s of [-0.62, 0.62]) B.kasten('farbe', [0.06, 2.0, 0.4], [x + s, 1.0, z], { c: 0xffffff }); for (const y of [0.12, 0.62, 1.12, 1.6, 2.0]) B.kasten('farbe', [1.24, 0.05, 0.4], [x, y, z], { c: 0xffffff }); const Z = rng(5), F = [0xe8404a, 0x2f8fe0, 0xffc21e, 0x43b45a, 0x8a5fd0, 0xff8a3c]; for (const y of [1.145, 1.625]) for (let u = -0.55, i = 0; u < 0.35; i++) { const b = 0.05 + Z() * 0.04, h = 0.24 + Z() * 0.12; B.kasten('farbe', [b, h, 0.24], [x + u + b / 2, y + h / 2, z], { c: F[(i * 5 + (y > 1.5 ? 2 : 0)) % 6] }); u += b + 0.006; }
    for (const [u, r, c] of [[-0.3, 0.15, 0xe8404a], [0.28, 0.11, 0x43b45a]]) B.geo('farbe', new THREE.SphereGeometry(r, 26, 18), { p: [x + u, 0.145 + r, z + 0.04], c }); B.kasten('farbe', [0.42, 0.2, 0.2], [x - 0.25, 0.8, z], { c: 0xffc21e }); for (const q of [-0.13, 0.13]) B.rohr('farbe', 0.07, 0.07, 0.24, [x - 0.25 + q, 0.71, z], { c: 0x2a2230, r: [Math.PI / 2, 0, 0], n: 18 }); B.kasten('farbe', [0.16, 0.16, 0.18], [x - 0.1, 0.95, z], { c: 0xff8a3c }); // Teddy
    B.geo('farbe', new THREE.SphereGeometry(0.13, 22, 16), { p: [x + 0.32, 0.78, z], c: 0xb87a44 }); B.geo('farbe', new THREE.SphereGeometry(0.1, 22, 16), { p: [x + 0.32, 0.97, z], c: 0xb87a44 }); for (const s of [-1, 1]) B.geo('farbe', new THREE.SphereGeometry(0.04, 14, 10), { p: [x + 0.32 + s * 0.08, 1.05, z], c: 0x8a5a30 }); B.rohr('farbe', 0.1, 0.13, 0.2, [x + 0.2, 2.13, z], { c: 0xe2694a, n: 24 }); for (let i = 0; i < 9; i++) B.geo('farbe', new THREE.SphereGeometry(0.07, 12, 10), { p: [x + 0.2 + Math.cos(i * 2.4) * 0.13, 2.3 + (i % 3) * 0.08, z + Math.sin(i * 2.4) * 0.12], s: [1, 1.5, 0.5], r: undefined, c: i % 2 ? 0x43b45a : 0x2f9a48 }); }
  // Bauklotzturm und Ball vorn
  { const F = [0xe8404a, 0xffc21e, 0x2f8fe0, 0x43b45a]; for (let i = 0; i < 4; i++) B.kasten('farbe', [0.16, 0.16, 0.16], [-1.62 + 0.012 * (i % 2), 0.08 + 0.16 * i, -1.2], { c: F[i], r: [0, 0.3 * i, 0] }); B.kasten('farbe', [0.16, 0.16, 0.16], [-1.36, 0.08, -1.05], { c: 0x8a5fd0, r: [0, 0.7, 0] }); }
  // Kindertisch, Hocker, Stiftebecher
  const { tisch, hocker } = tischbau(W);
  add(B.fertig(), D.fertig({ schatten: false }), tisch, hocker);
  add(TU.fertig({ schatten: false, linie: false })); if (abend) { const p = new THREE.PointLight(0xffc27a, 9, 9, 1.5); p.position.set(0.3, 2.7, 0.6); add(p); const q = new THREE.PointLight(0xffb060, 4, 5, 1.6); q.position.set(-1.2, 1.6, 0.8); add(q); }
  // Rueckwand zum Bemalen: Feld x -1.5..1.5, y 0.3..2.75
  const wand = malflaeche(3.3, 2.5, (c, w, h, k) => { for (const [art, x, y, s, u] of k) if (u > 0) kritzel(c, art, (x + 1.65 - s / 2) / 3.3 * w, (2.8 - y - s / 2) / 2.5 * h, s / 3.3 * w, u, 3.6); }, { px: wandpx, durch: true, leucht: 0.12 }); wand.position.set(0, 1.55, ZW + 0.012); wand.userData.kind = 'noink'; add(wand);
  const ALT = [SONNE, ['haus', 1.0, 1.1, 0.7, 1]]; wand.userData.male(alt ? ALT : []);
  return { scene, W, li, add, tisch, hocker, wand, ALT, cam: null, look: L.look };
}
// Figur hinter dem Tisch: dieselben Arme noch einmal, aber vor der Tischplatte. zeige(pose, cam, t, 'lr') = welche Arme vorn liegen
export class AmTisch { constructor(look, opt) { this.f = new Figur(look, opt); this.a = new Figur(look, { ...opt, schatten: false, bodenschatten: false }); this.g = this.f.g; this.a.netz.material.depthTest = false; for (const m of [this.a.netz]) m.renderOrder = 6; this.a.tiefe.material.depthTest = false; }
  dazu(o) { o.add(this.f.g, this.a.g); return this; }
  zeige(p, cam, t, arme = 'lr') { this.f.zeige(p, cam, t); this.a.g.visible = !!arme; if (arme) { this.a.g.position.copy(this.f.g.position); this.a.zeige({ ...p, nurArme: arme }, cam, t); } } }
export const wandpunkt = ([art, x, y, s], u) => { const [a, b] = spitze(art, u); return new V(x + (a - 50) / 100 * s, y - (b - 50) / 100 * s, ZW + 0.05); };

// ---------- Blaetter ----------
export const ARTEN = ['sonne', 'haus', 'blume', 'katze', 'schiff', 'baum', 'herz', 'regenbogen', 'fisch', 'hund'];
const _tx = new Map();
export const blattTex = (art) => { if (!_tx.has(art)) _tx.set(art, canvasTex(260, 200, (c) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 260, 200); if (art) kritzel(c, art, 38, 8, 184, 1, 4); })); return _tx.get(art).clone(); };
export function blatt(art, b = 0.27) { const m = mesh(new THREE.PlaneGeometry(b, b / 1.3), mat(0xffffff, { roughness: 0.9, side: THREE.DoubleSide }), { oid: newId() }); m.material.map = blattTex(art); m.material.map.needsUpdate = true; m.material.emissive = new THREE.Color(0xffffff); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0.12; return m; }
// Blatt auf dem Tisch, auf dem man das Malen sieht: male([art,u])
export function malblatt(b = 0.42) { const g = malflaeche(b, b / 1.3, (c, w, h, [art, u]) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); if (art) kritzel(c, art, (w - h * 0.94) / 2, h * 0.03, h * 0.94, u, 4.4); }, { px: 700, leucht: 0.12, doppel: true }); g.rotation.x = -Math.PI / 2; return g; }
export const blattpunkt = (m, b, art, u) => { const [a, y] = spitze(art, u), h = b / 1.3 * 0.94; return m.localToWorld(new V((a - 50) / 100 * h, -(y - 50) / 100 * h, 0)); };

// ---------- Geld ----------
export const muenze3 = (W, r = 0.055) => { const B = new Bau(W); B.rohr('glanz', r, r, 0.014, [0, 0, 0], { c: 0xffe9a8, n: 30 }); B.rohr('glanz', r * 0.7, r * 0.7, 0.018, [0, 0, 0], { c: 0xffb81e, n: 30 }); return B.fertig(); };
export const muenze = (gr = 1) => (c, z) => { c.save(); c.translate(0, -7 * gr); c.lineWidth = z.w; c.strokeStyle = '#1c1320'; c.fillStyle = '#ece7da'; c.beginPath(); c.arc(0, 0, 7.4 * gr, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffc42e'; c.beginPath(); c.arc(0, 0, 5.4 * gr, 0, 7); c.fill(); c.lineWidth = z.w * 0.5; c.stroke(); c.fillStyle = '#5a3a08'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${7 * gr}px "Libre Franklin", sans-serif`; c.fillText('1€', 0, 0.4 * gr); c.restore(); };
// leerer Geldbeutel, aufgeklappt nach unten
export const beutel = (c, z) => { c.save(); c.lineWidth = z.w; c.strokeStyle = '#1c1320'; c.lineJoin = 'round'; for (const s of [-1, 1]) { c.fillStyle = s < 0 ? '#8a4a2a' : '#7a3f22'; c.beginPath(); c.moveTo(0, -9); c.lineTo(s * 13, -11); c.lineTo(s * 13, 6); c.lineTo(0, 8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e9c79a'; c.beginPath(); c.moveTo(s * 1.4, -6); c.lineTo(s * 11.4, -8); c.lineTo(s * 11.4, 3); c.lineTo(s * 1.4, 5); c.closePath(); c.fill(); c.lineWidth = z.w * 0.6; c.stroke(); c.lineWidth = z.w; } c.restore(); };
export function motte() { const g = new THREE.Group(), m = mat(0xb9a58a, { side: THREE.DoubleSide, roughness: 0.9 }), F = [1, -1].map((s) => { const q = new THREE.Group(), f = mesh(new THREE.CircleGeometry(0.075, 18).scale(1, 0.8, 1), m, { p: [s * 0.065, 0, 0], oid: newId() }); q.add(f); g.add(q); return [q, s]; }); g.add(mesh(new THREE.CapsuleGeometry(0.018, 0.08, 4, 10), mat(0x6a5844), { oid: newId() })); return { g, zeige(t) { F.forEach(([q, s]) => { q.rotation.y = s * -1.0 * Math.abs(Math.sin(t * 26)); }); } }; }
export const urkunde = (c, z) => { c.save(); c.translate(0, -13); c.lineWidth = z.w; c.strokeStyle = '#1c1320'; c.fillStyle = '#fff6d8'; c.beginPath(); c.rect(-17, -13, 34, 26); c.fill(); c.stroke(); c.lineWidth = z.w * 0.6; c.strokeStyle = '#d9a02a'; c.strokeRect(-14.6, -10.6, 29.2, 21.2); c.fillStyle = '#ffc21e'; c.strokeStyle = '#1c1320'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 7, w = i * 0.628 - 1.571; c.lineTo(Math.cos(w) * r, -2.4 + Math.sin(w) * r); } c.closePath(); c.fill(); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#e8323c'; c.beginPath(); c.moveTo(s * 1, 5); c.lineTo(s * 5, 5); c.lineTo(s * 4.4, 10); c.lineTo(s * 2.6, 8.4); c.closePath(); c.fill(); c.stroke(); } c.restore(); };
export const stiftz = (f = '#e8323c') => ({ was: 'stift', farbe: f });
// loser Buntstift als Koerper (liegt laengs x)
export const buntstift = (W, c = 0xe8323c) => { const B = new Bau(W); B.rohr('farbe', 0.014, 0.014, 0.17, [0, 0, 0], { c, r: [0, 0, Math.PI / 2], n: 6 }); B.rohr('farbe', 0.004, 0.014, 0.035, [0.102, 0, 0], { c: 0xf0cf9a, r: [0, 0, -Math.PI / 2], n: 6 }); return B.fertig(); };
export const uhr = (W) => { const g = new THREE.Group(), B = new Bau(W); B.rohr('farbe', 0.26, 0.26, 0.07, [0, 0, 0], { c: 0xe8323c, r: [Math.PI / 2, 0, 0], n: 44 }); B.rohr('farbe', 0.225, 0.225, 0.02, [0, 0, 0.035], { c: 0xfffdf6, r: [Math.PI / 2, 0, 0], n: 44 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; B.kasten('farbe', [0.014, i % 3 ? 0.03 : 0.055, 0.006], [Math.sin(a) * 0.185, Math.cos(a) * 0.185, 0.048], { c: 0x1c1320, r: [0, 0, -a] }); } g.add(B.fertig()); const z = (l, d, c, w, zz) => { const h = new THREE.Group(), Q = new Bau(W); Q.kasten('farbe', [d, l, 0.006], [0, l / 2 - 0.02, 0], { c }); h.add(Q.fertig()); h.position.z = zz; h.rotation.z = w; g.add(h); return h; }; z(0.12, 0.022, 0x1c1320, -2.1, 0.054); z(0.17, 0.016, 0x1c1320, -0.6, 0.06); const s = z(0.2, 0.012, 0xd3141f, 0, 0.066); g.userData.sek = (u) => { s.rotation.z = -u * 6.283; }; return g; };
export function sofa(W, c = 0x8a5fd0) { const B = new Bau(W), d = new THREE.Color(c).multiplyScalar(0.86).getHex(); B.geo('farbe', rund(1.5, 0.26, 0.72, 0.06), { p: [0, 0.2, 0], c: d }); B.geo('farbe', rund(1.5, 0.62, 0.2, 0.07), { p: [0, 0.55, -0.32], c }); for (const s of [-1, 1]) { B.geo('farbe', rund(0.68, 0.14, 0.6, 0.05), { p: [s * 0.35, 0.38, 0.04], c }); B.geo('farbe', rund(0.18, 0.5, 0.76, 0.06), { p: [s * 0.79, 0.34, 0], c: d }); } B.geo('farbe', rund(0.34, 0.34, 0.12, 0.05), { p: [0.48, 0.6, -0.12], r: [-0.25, 0.1, 0.2], c: 0xffc21e }); for (const x of [-0.65, 0.65]) for (const z of [-0.26, 0.26]) B.rohr('farbe', 0.03, 0.025, 0.09, [x, 0.045, z], { c: 0x5a3a24 }); return B.fertig(); }
// genau 100 Blaetter an der Wand (10 Reihen zu 10); Reihe 5 ist der Montag
export function hundert(o) { const Zf = rng(7), B = []; for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { const b = blatt(ARTEN[(c * 3 + r * 7) % 10], 0.262); b.position.set(-1.29 + c * 0.287, 0.62 + r * 0.222, ZW + 0.03 + 0.002 * ((c + r) % 3)); b.rotation.z = (Zf() - 0.5) * 0.1; b.userData = { ...b.userData, r, c, z: [Zf(), Zf(), Zf()], p: b.position.clone(), w: b.rotation.z }; o.add(b); B.push(b); } return B; }
// Blaetter, die am Boden liegen
export function boden(o, n, arten = ARTEN, seed = 11, vorn = 0.9) { const Z = rng(seed); for (let i = 0; i < n; i++) { const b = blatt(arten[i % arten.length], 0.27); b.rotation.set(-Math.PI / 2, 0, (Z() - 0.5) * 5); b.position.set(-1.4 + Z() * 2.8, 0.045 + i * 0.0012, ZW + 0.25 + Z() * vorn); o.add(b); } }
// Farbkleckse im Gesicht (Pose-Feld vorne)
export const kleckse = (seed = 1) => (c, S) => { const Z = rng(seed), F = ['#ff6ab0', '#e8323c', '#2fa04a', '#ffab00', '#8a4fd0']; c.save(); c.translate(S.kopf[0], -S.kopf[1]); [[-0.6, 0.42], [0.52, 0.55], [-0.22, 0.72], [0.12, -0.7], [-0.5, -0.5]].forEach(([a, b], i) => { c.fillStyle = F[(i + seed) % 5]; c.beginPath(); c.ellipse(a + (Z() - 0.5) * 0.1, b, 0.09 + Z() * 0.05, 0.055 + Z() * 0.04, Z() * 3, 0, 7); c.fill(); }); c.restore(); };
