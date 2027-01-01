// Folge "schild": Autobahn mit Schilderbruecke bei x = 0. Fahrtrichtung +x, rechts = +z.
// Spuren z -3.7, 0, 3.7; Ausfahrtspur z 7.4, biegt ab x = 16 nach rechts weg; Standstreifen rechts daneben (Mitte RS(x)).
// Schilder schauen nach -x. Schild 1 STADT (z -4.5), Schild 2 MEER (z 0.5), Platz 3 (z 7.4) ist leer, bis Rudi seines anschraubt.
import * as THREE from 'three';
import { newId, rng, clamp, lerp, canvasTex } from './engine.js';
import { Ort, V, Bau, tafel, vielfach, telegrafenmast } from './aussen_basis.js';
import { wagenBau, LACK } from './aussen_verkehr.js';
import { fernwelt } from './fernwelt.js';
export const ZA = 7.4, XA = 16, RAD = 150; // Ausfahrtspur, Abzweig, Bogen
export const ZR = (x) => (x < XA ? ZA : x < 110 ? ZA + (x - XA) ** 2 / (2 * RAD) : ZA + 94 ** 2 / (2 * RAD) + (x - 110) * (94 / RAD)); // Mitte der Ausfahrt
const SR = (x) => (x < XA ? 0 : Math.min(x - XA, 94) / RAD); // Steigung
// Weg laengs der Ausfahrt als Tabelle (Bogenlaenge)
const TAB = (() => { const L = []; let s = -300; for (let x = -300; x <= 330; x += 1) { L.push([s, x]); s += Math.hypot(1, SR(x + 0.5)); } return L; })();
export const ausfahrt = (s) => { let a = 0, b = TAB.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (TAB[m][0] > s) b = m; else a = m; } const u = (s - TAB[a][0]) / (TAB[b][0] - TAB[a][0]), x = TAB[a][1] + u; return { x, z: ZR(x), r: -Math.atan(SR(x)) }; };
// ---------- Schilderbild: blau, weisser Rand, grosser Pfeil, ein Wort ----------
export const SB = 4.0, SH = 2.8, SM = 7.95; // Breite, Hoehe, Mitte ueber der Strasse
export const BLAU = '#1657b8';
export function pfeil(c, x, y, g, dreh, f = '#fff') { c.save(); c.translate(x, y); c.rotate(dreh); c.fillStyle = f; c.beginPath(); for (const [a, b] of [[-0.13, 0.5], [-0.13, -0.08], [-0.34, -0.08], [0, -0.5], [0.34, -0.08], [0.13, -0.08], [0.13, 0.5]]) c.lineTo(a * g, b * g); c.closePath(); c.fill(); c.restore(); }
export const malSchild = (text, dreh = 0, { dreck = 0, wort = 1, pf = 1, rand = 1, wisch = 0 } = {}) => (c, w, h) => {
  c.fillStyle = BLAU; c.fillRect(0, 0, w, h); if (rand) { c.strokeStyle = '#fff'; c.lineWidth = h * 0.028; c.beginPath(); c.roundRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9, h * 0.07); c.stroke(); }
  if (pf > 0) { c.save(); c.beginPath(); c.rect(0, h * (0.66 - 0.6 * pf), w, h); c.clip(); pfeil(c, w / 2, h * 0.37, h * 0.54, dreh); c.restore(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * 0.245}px "Libre Franklin"`; const m = c.measureText(text).width, mx = w * 0.86; if (m > mx) c.font = `900 ${(h * 0.245 * mx) / m}px "Libre Franklin"`; const b = c.measureText(text).width; c.fillStyle = '#fff'; c.save(); if (wort < 1) { c.beginPath(); c.rect(0, 0, w / 2 - b / 2 + b * wort, h); c.clip(); } c.fillText(text, w / 2, h * 0.805); c.restore();
  if (dreck > 0) { const R = rng(5); for (let i = 0; i < 170 * dreck; i++) { const x = R() * w, y = R() * h, r = (0.01 + R() * 0.05) * h; c.fillStyle = `rgba(${70 + R() * 30},${58 + R() * 20},40,${0.10 + 0.14 * R()})`; c.beginPath(); c.ellipse(x, y, r, r * (0.5 + R() * 0.6), R() * 3, 0, 7); c.fill(); } for (let i = 0; i < 16 * dreck; i++) { const x = R() * w, l = (0.1 + 0.3 * R()) * h, y = R() < 0.5 ? h * 0.02 : R() * h * 0.7, g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(70,56,40,.34)'); g.addColorStop(1, 'rgba(70,56,40,0)'); c.fillStyle = g; c.fillRect(x, y, h * (0.008 + 0.014 * R()), l); } }
};
export function schildTafel(text, dreh, o = {}) { const t = tafel(SB, SH, malSchild(text, dreh, o), { px: 300, leucht: o.leucht ?? 0.2, radius: 0.02, rand: null, grund: BLAU }); return t; }
// Schild mit Rueckseite und Trägern, schaut nach +z (lokal)
export function schildKoerper(W, text, dreh, o = {}) { const g = new THREE.Group(), B = new Bau(W); B.kasten('metall', [SB, SH, 0.05], [0, 0, -0.035], { c: 0x9aa4b0 }); for (const y of [-0.9, 0, 0.9]) B.kasten('metall', [SB - 0.1, 0.09, 0.08], [0, y, -0.1], { c: 0x7f8a96 }); B.fertig({ ziel: g }); const T = schildTafel(text, dreh, o); g.add(T); g.userData.T = T; return g; }
// ---------- Verkehr: jede Spur ein Fluss mit gleichem Tempo, Abstaende bleiben, nichts faehrt ineinander ----------
const FREIGELB = LACK.map((c) => (c === 0xf0b428 ? 0x58b8e8 : c === 0xe87a2c ? 0xd8e4f0 : c)); // gelb faehrt nur Rudi
const LEN = { limo: 4.6, gelaende: 4.7, kombi: 4.7, pritsche: 5.4, laster: 8.2 };
export class Fluss {
  constructor(O, spuren, { seed = 11, licht = O.dunkel || O.nass } = {}) {
    this.g = new THREE.Group(); const R = rng(seed), G = { limo: [], gelaende: [], kombi: [], pritsche: [], laster: [] }; this.sp = {};
    for (const s of spuren) { this.sp[s.id] = s; s.len = 600; s.L = []; let p = 4, letzt = ''; while (p < s.len - (s.min || 16)) { let a = s.art || ['limo', 'gelaende', 'kombi', 'limo', 'pritsche', 'laster', 'kombi', 'laster'][(R() * 8) | 0]; if (a === letzt && a === 'laster' && R() < 0.5) a = 'limo'; letzt = a; const q = { s, p: p + LEN[a] / 2, a, c: FREIGELB[(R() * LACK.length) | 0], dz: (R() - 0.5) * 0.24, weg: false }; G[a].push(q); s.L.push(q); p += LEN[a] + (s.min || 16) + R() * (s.mehr ?? 18); } }
    this.A = Object.keys(G).filter((a) => G[a].length).map((a) => { const g = vielfach(wagenBau(O.W, a, { licht }), G[a].map(() => ({ p: [0, -50, 0] }))); g.children.forEach((I) => { if (I.material.name === 'glanz') G[a].forEach((q, i) => I.setColorAt(i, new THREE.Color(q.c))); }); this.g.add(g); return { g, L: G[a] }; }); this.M = new THREE.Matrix4();
  }
  ort(q, T) { const s = q.s, l = (((q.p + s.v * T) % s.len) + s.len) % s.len - 300; return s.z === undefined ? ausfahrt(l) : { x: l, z: s.z, r: s.v < 0 ? Math.PI : 0 }; }
  // frei: { spur: [x0, x1] } oder { spur: (x) => wahr, wenn dort keiner sein darf } (je Bild). Fuer mitfahrende Helden immer im eigenen Tempo der Spur
  zeige(T, frei = {}) { for (const a of this.A) { a.L.forEach((q, i) => { const o = this.ort(q, T), f = frei[q.s.id], weg = f === true || (Array.isArray(f) ? o.x > f[0] && o.x < f[1] : f ? f(o.x) : false); this.M.makeRotationY(o.r).setPosition(o.x, weg ? -50 : 0, o.z + (q.s.z === undefined ? 0 : q.dz)); a.g.userData.setze(i, this.M); }); } return this; }
}
export const JAHR = {
  sommer: { wald: [1, 1, 1], lk: 0, wiese: [1, 1, 1], gras: [0x3a7a1c, 0xe0f868, 0x86c83e], schnee: 0 },
  herbst: { wald: [0.95, 0.3, 0.03], lk: 1, wiese: [1.25, 0.92, 0.55], gras: [0x7a5a1c, 0xf0c858, 0xc89a3e], schnee: 0 },
  winter: { wald: [0.93, 0.96, 1.0], lk: 1, wiese: [6.2, 2.8, 28], gras: [0x8a97ac, 0xffffff, 0xd9e6f4], schnee: 1 },
  fruehling: { wald: [1.0, 0.36, 0.56], lk: 0.92, wiese: [1.05, 1.1, 0.95], gras: [0x3f8a24, 0xe8ff80, 0x90d848], schnee: 0 },
};
export class Bahn {
  constructor(R, { stimmung = 'tag', sonne = [-9, 15, 7], palmen = false, dicht = 1, schatten = 24, fern = true, wolken = 3, tempo = 24 } = {}) {
    const O = (this.O = new Ort(R, { stimmung, sonne, schatten, wolkenOben: wolken })), { W, nass } = O; this.W = W; this.scene = O.scene; this.look = O.look; this.M = O.M;
    const dk = O.dunkel && !O.nacht && !nass, K = new Bau(W), F = new Bau(W), X0 = -330, X1 = 330, L = X1 - X0, asp = nass ? 0x424c60 : dk ? 0x9a8894 : O.nacht ? 0x8a8ca0 : 0xd2cecc, wi = nass ? 0x3d7a52 : dk ? 0x86b048 : 0x7fb63c, we = 0xffffff, st = nass ? 0x7f94b4 : 0xc6ced8;
    // Boden und Fahrbahnen
    K.boden('wiese', L, 260, [0, -0.07, 139], { c: wi }); K.boden('wiese', L, 200, [0, -0.07, -131], { c: wi }); K.boden('asphalt', L, 34, [0, 0, -7.6], { c: asp });
    const band = (a, b, x0, x1, y, w, c, ziel, sch = 3) => { const P = [], n = Math.ceil((x1 - x0) / sch); for (let i = 0; i < n; i++) { const p = x0 + ((x1 - x0) * i) / n, q = x0 + ((x1 - x0) * (i + 1)) / n, A = [p, y, a(p)], B = [p, y, b(p)], C = [q, y, a(q)], D = [q, y, b(q)]; P.push(...A, ...B, ...C, ...B, ...D, ...C); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); ziel.geo(w, g, { c }); };
    band((x) => Math.max(9.3, ZR(x) - 2.1) - (x > 16 && x < 50 ? 0 : 0), (x) => ZR(x) + 5.0, X0, X1, 0.0, 'asphalt', asp, K); band(() => 5.5, (x) => Math.min(9.4, ZR(x) - 2.1), X0, 42, 0.004, 'asphalt', asp, K);
    const strich = (z, c, b = 0.18) => F.boden('farbe', L, b, [0, 0.018, z], { c }); strich(-5.43, 0xffc020, 0.2); strich(-11.3, 0xffc020, 0.2); strich(-22.25, we);
    band((x) => 5.42, () => 5.6, 34, X1, 0.018, 'farbe', we, F); band((x) => ZR(x) + 1.98, (x) => ZR(x) + 2.16, X0, X1, 0.018, 'farbe', we, F); band((x) => ZR(x) - 2.0, (x) => ZR(x) - 1.82, 34, X1, 0.018, 'farbe', we, F);
    for (let i = 0; i < L / 12; i++) { for (const z of [-1.85, 1.85, -18.55, -14.85]) F.boden('farbe', 4, 0.16, [X0 + 6 + i * 12, 0.018, z], { c: we }); } for (let x = -150; x < 34; x += 6) F.boden('farbe', 3, 0.3, [x, 0.018, 5.5], { c: we });
    for (let i = 0; i < 9; i++) { const x = 37 + i * 3.1, b = ZR(x) - 2.0 - 5.6; if (b > 0.3) band((q) => 5.65 + (q - x) * 0.0, () => 5.6 + b, x, x + 1.1, 0.017, 'farbe', we, F, 1.1); }
    for (const x of [-34, -8, 8 + 15]) { const g = new THREE.ShapeGeometry(new THREE.Shape([[-1.6, -0.14], [0.4, -0.14], [0.4, -0.5], [1.5, 0], [0.4, 0.5], [0.4, 0.14], [-1.6, 0.14]].map((q) => new THREE.Vector2(...q)))).rotateX(-Math.PI / 2); F.geo('farbe', g, { p: [x, 0.018, ZR(x)], c: we, r: [0, x > XA ? -0.05 : -0.22, 0] }); }
    // Mittelwand, Leitplanken
    { const X = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.35, 0], [0.35, 0], [0.3, 0.12], [0.13, 0.38], [0.09, 0.95], [-0.09, 0.95], [-0.13, 0.38], [-0.3, 0.12]].map((q) => new THREE.Vector2(...q))), { depth: L, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-L / 2, 0, 0); K.geo('beton', X, { p: [0, 0, -8.4], c: nass ? 0xaab4bc : 0xfffaf0 }); for (let x = X0 + 3; x < X1; x += 6) F.kasten('farbe', [0.03, 0.9, 0.72], [x, 0.46, -8.4], { c: 0x9a9088 }); }
    for (let x = X0; x < 180; x += 4) for (const [z0, z1] of [[ZR(x) + 5.3, ZR(x + 4) + 5.3], [-24.3, -24.3]]) { const w = Math.atan2(z1 - z0, 4), l = Math.hypot(4, z1 - z0); K.kasten('metall', [l + 0.02, 0.28, 0.05], [x + 2, 0.64, (z0 + z1) / 2], { c: st, r: [0, -w, 0], id: 77.3 }); K.kasten('metall', [0.11, 0.78, 0.15], [x, 0.38, z0 + 0.12 * Math.sign(z0)], { c: st }); }
    // Leitpfosten
    for (let x = X0 + 11; x < 150; x += 24) { K.kasten('farbe', [0.12, 0.95, 0.12], [x, 0.48, ZR(x) + 5.9], { c: 0xf4f4f0 }); K.kasten('farbe', [0.13, 0.16, 0.13], [x, 0.78, ZR(x) + 5.9], { c: 0x22222a }); }
    O.dazu(K.fertig()); O.dazu(F.fertig({ linie: false, schatten: false }));
    // Gruen
    const Z = rng(41), wald = [], frei = (x, z) => z > ZR(x) + 9 && !(x > -32 && x < 22 && z < 24); const reihe = (n, z0, t, s0, s1, typ, y = 0) => { for (let i = 0; i < n * dicht; i++) { const x = -250 + Z() * 500, z = z0 + (z0 < 0 ? -1 : 1) * Z() * t; if (z > 0 && !frei(x, z)) continue; wald.push({ typ: palmen ? 'busch' : Z() < 0.12 && typ === 'hoch' ? 'kiefer' : typ, x, z, y, s: s0 + Z() * (s1 - s0) }); } };
    reihe(46, 24, 10, 0.7, 1.0, 'hoch'); reihe(60, 36, 18, 0.9, 1.3, 'hoch'); reihe(60, 30, 30, 0.9, 1.5, 'kugel', -2.6); reihe(50, -30, 8, 0.66, 0.95, 'hoch'); reihe(60, -40, 14, 0.9, 1.3, 'hoch'); reihe(60, -34, 20, 0.9, 1.5, 'kugel', -2.6); reihe(40, 19, 8, 0.8, 1.4, 'busch'); reihe(30, -27, 4, 0.8, 1.3, 'busch');
    O.pflanze(wald, { weit: nass ? 230 : 330, nah: 36, mitte: 90 }); this.wald = O.wald[O.wald.length - 1]; this.jc = { value: new THREE.Color(1, 1, 1) }; this.jk = { value: 0 }; { const M = new Set(); for (const a of this.wald.A) for (const n of a.N) M.add(n.material); for (const m of M) { const alt = m.onBeforeCompile; m.onBeforeCompile = (q, r) => { alt(q, r); q.uniforms.jc = this.jc; q.uniforms.jk = this.jk; q.fragmentShader = q.fragmentShader.replace('void main() {', 'uniform vec3 jc; uniform float jk; void main() {').replace('#include <roughnessmap_fragment>', '{ float lu=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb, jc*clamp(.25+lu*2.4,0.,1.15), jk*step(.5,vL)); }\n#include <roughnessmap_fragment>'); }; m.customProgramCacheKey = () => 'schildlaub'; } }
    O.wiese([{ x0: -46, x1: 40, z0: 12.9, z1: 24, y: -0.05, hoehe: 1.3, frei: (x, z) => z < ZR(x) + 5.9 }], { farben: dk ? [0x3c5a1e, 0xd4ec5c, 0x88b040] : O.nacht ? undefined : JAHR.sommer.gras }); this.rasen = O.rasen[O.rasen.length - 1]; this.gras0 = ['f0', 'f1', 'f2'].map((k) => this.rasen.u[k].value.clone());
    if (palmen) this.palmen(Z);
    if (fern) fernwelt(O, { ort: 'autobahn' });
    this.bruecke(st);
    // Verkehr
    const v = tempo; this.v = { a: v * 1.15, b: v, c: v * 0.88, ab: v * 0.6 }; this.fluss = new Fluss(O, [{ id: 'a', z: -3.7, v: v * 1.15, min: 22, mehr: 30 }, { id: 'b', z: 0, v, min: 17, mehr: 24 }, { id: 'c', z: 3.7, v: v * 0.88, min: 13, mehr: 20 }, { id: 'ab', v: v * 0.6, min: 7.5, mehr: 3, art: 'limo' }, { id: 'g1', z: -13, v: -v * 1.2, min: 24, mehr: 34 }, { id: 'g2', z: -16.7, v: -v, min: 18, mehr: 30 }, { id: 'g3', z: -20.4, v: -v * 0.85, min: 16, mehr: 26 }]); O.dazu(this.fluss.g);
    // Ausfahrtsperlen bunt mischen: limo bleibt, Farben wechseln
    this.nacht = O.nacht; this.sun0 = O.K.sun.intensity; this.hemi0 = O.K.hemi.intensity;
    // Schnee auf der Fahrbahn
    { const B = new Bau(W), sc = (this.schneeM = new THREE.MeshBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0, depthWrite: false })), D = new Bau(W); for (const z of [-5.0, -1.85, 1.85, 5.3, 11.4]) D.boden('farbe', 200, z > 9 ? 3.2 : 0.95, [-60, 0.02, z], { c: 0xffffff }); const m = (this.schneeN = new THREE.Mesh(D.geometrie('farbe'), sc)); m.userData.kind = 'noink'; m.renderOrder = 1; m.visible = false; O.dazu(m); void B; }
    this.flocken(); this.JZ = null;
  }
  bruecke(st) {
    const B = new Bau(this.W), zl = -8.4, zr = 13.4, m = (zl + zr) / 2, l = zr - zl, c = 0xb4bdc8; B.kasten('beton', [1.4, 0.9, 1.2], [0, 0.45, zr], { c: 0xe2dcd2 });
    for (const z of [zl, zr]) { for (const x of [-0.45, 0.45]) B.rohr('metall', 0.13, 0.12, 9.3, [x, 4.65, z], { c }); for (let y = 1.4; y < 9; y += 1.5) B.stange('metall', 0.045, [-0.45, y, z], [0.45, y + 1.2, z], { c }); }
    for (const y of [7.0, 9.25]) for (const x of [-0.45, 0.45]) B.kasten('metall', [0.15, 0.15, l], [x, y, m], { c }); const n = 14, d = l / n; for (let i = 0; i < n; i++) { const a = zl + i * d, b = a + d, u = i % 2; for (const x of [-0.45, 0.45]) B.stange('metall', 0.045, [x, u ? 7.0 : 9.25, a], [x, u ? 9.25 : 7.0, b], { c }); B.stange('metall', 0.035, [-0.45, 9.25, a], [0.45, 9.25, b], { c }); }
    // Laufsteg vorn (Gitterrost), Oberkante y 6.2
    B.kasten('metall', [0.95, 0.07, l - 0.6], [-1.05, 6.165, m], { c: 0x7d8692 }); B.kasten('metall', [0.06, 0.16, l - 0.6], [-1.54, 6.2, m], { c: 0xe8b21c }); for (let z = zl + 1; z < zr; z += 1.6) { B.stange('metall', 0.035, [-0.45, 7.0, z], [-0.62, 6.15, z], { c }); B.stange('metall', 0.035, [-0.5, 6.95, z], [-1.45, 6.13, z], { c }); }
    // Sicherungsseil oben, Leiter am rechten Pfosten
    B.stange('metall', 0.014, [-0.62, 9.05, zl + 0.3], [-0.62, 9.05, zr - 0.3], { c: 0x3a3f4a, n: 6 });
    for (const x of [-1.32, -0.92]) B.stange('metall', 0.028, [x, 0.1, zr - 0.42], [x, 7.5, zr - 0.42], { c: 0xe8b21c }); for (let y = 0.4; y < 7.4; y += 0.32) B.stange('metall', 0.02, [-1.32, y, zr - 0.42], [-0.92, y, zr - 0.42], { c: 0xe8b21c }); for (const y of [1.5, 4, 6.1]) for (const x of [-1.32, -0.92]) B.stange('metall', 0.02, [x, y, zr - 0.42], [-0.45, y, zr], { c });
    // Steigleiter in der Luecke zwischen Schild 2 und 3
    for (const z of [2.72, 3.2]) B.stange('metall', 0.03, [-0.66, 6.2, z], [-0.66, 9.6, z], { c: 0xe8b21c }); for (let y = 6.5; y < 9.6; y += 0.32) B.stange('metall', 0.022, [-0.66, y, 2.72], [-0.66, y, 3.2], { c: 0xe8b21c });
    // Haltewinkel fuer jedes Schild
    for (const z of [-4.5, 0.5, ZA]) for (const s of [-1, 1]) B.kasten('metall', [0.1, 2.7, 0.12], [-0.56, SM + 0.1, z + s * 1.5], { c: 0x6a7480 });
    this.O.dazu(B.fertig()); const neu = (t, d, z) => { const g = schildKoerper(this.W, t, d, { dreck: 0.5 }); g.position.set(-0.74, SM, z); g.rotation.y = -Math.PI / 2; this.O.dazu(g); return g; };
    this.s1 = neu('STADT', 0, -4.5); this.s2 = neu('MEER', 0, 0.5); this.s3 = neu('AUSFAHRT', Math.PI / 4, ZA);
  }
  palmen(Z) { const B = new Bau(this.W), P = []; B.rohr('farbe', 0.24, 0.15, 9, [0, 4.5, 0], { c: 0x9a7650, n: 9 }); for (let i = 0; i < 11; i++) B.rohr('farbe', 0.24 - i * 0.008, 0.25 - i * 0.008, 0.08, [0, 0.6 + i * 0.8, 0], { c: 0x7a5a3c, n: 9 }); for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283, r = 2.6 + (i % 3) * 0.35, h = i % 2 ? 0.9 : 0.35, pts = [], n = 7; for (let k = 0; k < n; k++) { const u = k / n, v = (k + 1) / n, f = (q) => [Math.cos(a) * r * q, 9 + h * Math.sin(q * 2.6) - 1.5 * q * q, Math.sin(a) * r * q], b = (q) => 0.42 * Math.sin(Math.PI * (0.08 + q * 0.92)), o = [-Math.sin(a), 0, Math.cos(a)], A = f(u), C = f(v), p = (Q, s, w) => [Q[0] + o[0] * s * w, Q[1] - Math.abs(s) * 0.14, Q[2] + o[2] * s * w]; for (const s of [-1, 1]) { const q = [A, C, p(C, s, b(v)), A, p(C, s, b(v)), p(A, s, b(u))]; pts.push(...(s > 0 ? q : [q[0], q[2], q[1], q[3], q[5], q[4]]).flat()); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); B.geo('farbe', g, { c: i % 2 ? 0x4f9a38 : 0x3a8030 }); } for (let i = 0; i < 26; i++) { const r = i % 2; P.push({ p: [-60 + (i >> 1) * 15 + Z() * 4, -0.1, r ? Math.max(20, ZR(-60 + (i >> 1) * 15) + 9) + Z() * 2 : -28 - Z() * 3], r: [0, Z() * 6, (Z() - 0.5) * 0.08], s: 0.95 + Z() * 0.4 }); } const g = vielfach(B, P); g.children.forEach((c) => { c.material = c.material.clone(); c.material.side = THREE.DoubleSide; }); this.O.dazu(g); }
  // Blaetter, Flocken, Blueten: 260 Teilchen rund um die Kamera
  flocken() { const N = 420, R = rng(23), g = new THREE.BufferGeometry(); this.FP = Array.from({ length: N }, () => [R(), R(), R(), 0.5 + R(), R() * 6.28]); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const tx = canvasTex(64, 64, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(32, 32, 24, 17, 0.6, 0, 7); c.fill(); }); this.fl = new THREE.Points(g, new THREE.PointsMaterial({ map: tx, size: 0.2, transparent: true, alphaTest: 0.3, depthWrite: false })); this.fl.frustumCulled = false; this.fl.userData.kind = 'noink'; this.fl.visible = false; this.O.dazu(this.fl); }
  treibe(art, t, cam, menge = 1) { const f = this.fl; f.visible = art !== 'sommer' && !!art; if (!f.visible) return; const q = { herbst: [0xe8742a, 0.26, 1.6], winter: [0xffffff, 0.15, 2.0], fruehling: [0xffb4d4, 0.19, 1.0] }[art]; f.material.color.set(q[0]); f.material.size = q[1]; const P = f.geometry.attributes.position, d = cam.getWorldDirection(new V()), cx = cam.position.x + d.x * 9, cy = cam.position.y, cz = cam.position.z + d.z * 9, B = 22, H = 14; f.geometry.setDrawRange(0, Math.round(P.count * menge)); const mod = (a, n) => ((a % n) + n) % n; this.FP.forEach((p, i) => P.setXYZ(i, cx - B / 2 + mod(p[0] * B + 1.6 * t + 0.5 * Math.sin(t * 1.7 + p[4]) - cx, B), cy - H / 2 - 1 + mod(p[1] * H - q[2] * p[3] * t - cy, H), cz - B / 2 + mod(p[2] * B + 0.5 * Math.sin(t * 1.3 + p[4] * 2) - cz, B))); P.needsUpdate = true; }
  // Jahreszeit setzen: a nach b, u 0..1
  jahr(a = 'sommer', b = a, u = 0) { const k = a + b + u; if (k === this.JZ) return; this.JZ = k; const A = JAHR[a], B = JAHR[b], m3 = (p, q) => p.map((v, i) => lerp(v, q[i], u)), w = m3(A.wald, B.wald), g = m3(A.wiese, B.wiese); this.jc.value.setRGB(...(A.lk === 0 ? B.wald : B.lk === 0 ? A.wald : w), THREE.LinearSRGBColorSpace); this.jk.value = lerp(A.lk, B.lk, u); this.W.wiese.color.setRGB(...g); ['f0', 'f1', 'f2'].forEach((n, i) => { const p = a === 'sommer' ? this.gras0[i] : new THREE.Color(A.gras[i]), q = b === 'sommer' ? this.gras0[i] : new THREE.Color(B.gras[i]); this.rasen.u[n].value.lerpColors(p, q, u); }); const s = lerp(A.schnee, B.schnee, u); this.schneeN.visible = s > 0.01; this.schneeM.opacity = s * 0.9; }
  // Tageslauf-Flackern im Zeitraffer: h 0.35..1
  helle(h = 1, warm = 0) { const K = this.O.K; K.sun.intensity = this.sun0 * h; K.hemi.intensity = this.hemi0 * (0.45 + 0.55 * h); this.look.expo = (this.expo0 ??= this.look.expo) * (0.72 + 0.28 * h); void warm; }
  zeige(t, cam, T = t, frei = {}) { this.fluss.zeige(T, frei); this.O.zeige(t, cam); }
}
