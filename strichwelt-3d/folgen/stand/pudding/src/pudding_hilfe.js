// Folge "pudding": Welt, Matte, Eimer, Elektromobil, Torte, Sahne, Tempoanzeige, Koernerwelt
import * as THREE from 'three';
import { canvasTex, newId, mesh, mat, rng } from './engine.js';
import { klemm, weich, stoss, misch } from './folge.js';
import { fliege } from './fahrten.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { vorstadt, V, tafel, tusche, Bau } from './orte_aussen.js';
import { schildmast } from './aussen_basis.js';
import { wurf } from './aussen_bau.js';
import { requisite, effekt } from './effekte.js';
import { LOOKS, variante } from './figur.js';
export { THREE, V, mat, mesh, newId, rng, canvasTex, klemm, weich, stoss, misch, tafel, tusche, Bau, wurf, requisite, effekt };

export const X0 = -7.4, MB = 2.0, ML = 7.5, MH = 0.17; // Matte: Mitte x, Breite (x), Laenge (z), Hoehe
export const OPA = variante(LOOKS.ruhiger, { haar: 'kurz', haarfarbe: '#e2dfe4', bart: 'schnauzer', bartfarbe: '#eceaee', farbe: '#2f7f6d', innen: '#f7e6c4', brille: { art: 'rund', farbe: '#3a2a22' }, brillensitz: 'nase', saat: 1.5 });
export const ERNA = variante(LOOKS.kuchendame, { farbe: '#c9559a', schuerze: null });
export const RICO = LOOKS.dale;
export const TON = { tag: '#ffffff', morgen: '#fff3e2' };
export const licht = (o, st) => ({ ton: TON[st] || '#ffffff', seite: -1, stufe: { sat: o.look.sat, con: o.look.con, lift: o.look.lift } });
// harte Schnitte: [[ab, Punkte], ...]
export const schnitte = (cam, L, t, o = { wackeln: 0.006 }) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; fliege(cam, L[i][1], t, { ...o, ...(L[i][2] || {}) }); return i; };
export function welt(R, st) {
  const o = vorstadt(R, { stimmung: st, schatten: 22 }); fernwelt(o, { ort: 'vorstadt' });
  leben(o, { ort: 'vorstadt', dichte: 0.6, autos: 0, raeder: 0, sperre: [[-30, 24, -7.9, 16]] });
  o.punkte.schildKlein.zeige(false); return o;
}
// ---------- Matte: schwarzer Gummirand, gelbe Haut, darin Glibber. zeige({ voll, berg, dellen, hart }, t)
export class Matte {
  constructor(o) {
    this.g = new THREE.Group(); this.g.position.set(X0, 0.012, 0); const B = new Bau(o.W), h = 0.075, r = 0.13;
    for (const s of [1, -1]) { B.kasten('farbe', [r, h, ML + r * 2], [s * (MB / 2 + r / 2), h / 2, 0], { c: 0x24242c }); B.kasten('farbe', [MB, h, r], [0, h / 2, s * (ML / 2 + r / 2)], { c: 0x24242c }); }
    for (let i = 0; i < 9; i++) for (const s of [1, -1]) B.kasten('farbe', [r * 0.72, 0.004, 0.4], [s * (MB / 2 + r / 2), h + 0.002, -ML / 2 + 0.42 + i * 0.83], { c: 0xffc21c });
    this.g.add(B.fertig());
    const nx = (this.nx = 40), nz = (this.nz = 120), P = new Float32Array((nx + 1) * (nz + 1) * 3), I = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const k = (j * (nx + 1) + i) * 3; P[k] = (i / nx - 0.5) * MB; P[k + 2] = (j / nz - 0.5) * ML; if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } }
    const G = (this.geo = new THREE.BufferGeometry()); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setIndex(I); G.setAttribute('kenn', new THREE.BufferAttribute(new Float32Array(P.length / 3).fill(newId()), 1));
    this.m = new THREE.MeshPhysicalMaterial({ color: 0xffc21a, roughness: 0.34, clearcoat: 0.22, clearcoatRoughness: 0.4, envMapIntensity: 0.5, emissive: 0xffffff, emissiveIntensity: 0 });
    this.haut = tusche(new THREE.Mesh(G, this.m)); this.haut.receiveShadow = true; this.haut.castShadow = true; this.haut.frustumCulled = false; this.g.add(this.haut);
    // Risse aus Licht beim harten Schlag
    const Z = rng(12), Q = []; for (let i = 0; i < 15; i++) { let a = -1.5 + 3.0 * (i / 14) + (Z() - 0.5) * 0.2, x = 0, z = 0; for (let k = 0; k < 5; k++) { const l = 0.13 + Z() * 0.2, x1 = x + Math.cos(a) * l, z1 = z + Math.sin(a) * l; Q.push([x, z, x1, z1, k]); x = x1; z = z1; a += (Z() - 0.5) * 1.1; } } this.rissP = Q;
    this.risse = [1, -1].map((s) => { const g = new THREE.Group(); g.userData.S = Q.map(([x, z, x1, z1, k]) => { const d = Math.hypot(x1 - x, z1 - z), q = new THREE.Mesh(new THREE.BoxGeometry(d, 0.012, 0.034 * (1 - k * 0.15)), new THREE.MeshBasicMaterial({ color: 0xfffdf0 })); q.position.set((x + x1) / 2, 0, (z + z1) / 2); q.rotation.y = -Math.atan2(z1 - z, x1 - x); q.userData = { kind: 'noink', k }; g.add(q); return q; }); this.g.add(g); return g; });
  }
  hoehe(x, z, t = 0) { // Weltkoordinaten -> Hoehe der Haut (y)
    const u = (x - X0) / MB + 0.5, w = z / ML + 0.5, s = this.s || {}; if (u <= 0 || u >= 1 || w <= 0 || w >= 1) return 0; return 0.012 + this.y(x - X0, z, s, t); }
  y(x, z, s, t) {
    const u = x / MB + 0.5, w = z / ML + 0.5, v = s.voll ?? 1, rand = Math.min(1, w * 9, (1 - w) * 9), rw = rand * (2 - rand);
    let y = 0.02 + v * 0.055 + v * MH * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.72) * (0.35 + 0.65 * v) * (0.25 + 0.75 * rw);
    const wk = (s.wackel ?? 0.4) * 0.006; y += wk * v * (Math.sin(x * 7 + t * 5.1) + Math.sin(z * 4.3 - t * 4.2) + 0.7 * Math.sin((x + z) * 6 + t * 7.3));
    for (const b of s.berg || []) { const q = ((x - b.x) ** 2 + (z - b.z) ** 2) / (b.r * b.r); y += b.h * Math.exp(-q * 1.6) + (b.ring ? b.ring * Math.exp(-((Math.sqrt(q) - b.w) ** 2) * 7) : 0); }
    for (const d of s.dellen || []) { const q = Math.sqrt(((x - d.x) / d.rx) ** 2 + ((z - d.z) / d.rz) ** 2); y += -d.tief * Math.exp(-(q ** 3)) + d.tief * 0.42 * Math.exp(-((q - 1.75) ** 2) * 3.2); }
    return Math.max(0.006, y);
  }
  zeige(s = {}, t = 0) {
    this.s = s; const A = this.geo.attributes.position, a = A.array; for (let k = 0; k < a.length; k += 3) a[k + 1] = this.y(a[k], a[k + 2], s, t); A.needsUpdate = true; this.geo.computeVertexNormals();
    const h = s.hart || 0; this.m.color.set(0xffc21a).lerp(new THREE.Color(0xfff0b0), h * 0.7); this.m.roughness = 0.34 + 0.5 * h; this.m.emissiveIntensity = 0.22 * h; this.m.clearcoat = 0.22 * (1 - h);
    this.risse.forEach((g, i) => { const p = s.riss?.[i]; g.visible = !!p && h > 0.02; if (!g.visible) return; g.position.set(p[0] - X0, 0, p[1]); g.userData.S.forEach((q) => { q.visible = h > 0.05 && (s.lauf ?? 1) * 5 > q.userData.k; const x = g.position.x + q.position.x, z = p[1] + q.position.z; if (Math.abs(x) > MB / 2 - 0.04 || Math.abs(z) > ML / 2) q.visible = false; q.position.y = this.y(x, z, s, t) + 0.008; q.scale.z = 0.3 + 0.7 * h; }); });
    return this;
  }
}
// ---------- Eimer (Ursprung unten Mitte) mit Puddingspiegel
export function eimer(W, c = 0x3a8fd8) {
  const B = new Bau(W), g = new THREE.Group(), p = [[0, 0], [0.115, 0], [0.165, 0.3], [0.178, 0.3], [0.178, 0.315], [0.155, 0.315], [0.108, 0.02], [0, 0.02]].map((q) => new THREE.Vector2(...q)); B.geo('glanz', new THREE.LatheGeometry(p, 30), { c });
  const id = newId(); const b = new THREE.TorusGeometry(0.17, 0.008, 6, 20, Math.PI); B.geo('metall', b, { p: [0, 0.3, 0], r: [0.0, 0, 0], c: 0xc9ced6, id }); g.add(B.fertig());
  const s = mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.2, 26), new THREE.MeshPhysicalMaterial({ color: 0xffc21a, roughness: 0.22, clearcoat: 0.7 }), { oid: newId() }); s.position.y = 0.17; g.add(s); g.userData.inhalt = s; return g;
}
// ---------- Strahl aus Pudding: von (Eimerrand) bis Boden, dick und traege
export class Strahl {
  constructor() { this.m = new THREE.MeshPhysicalMaterial({ color: 0xffc21a, roughness: 0.3, clearcoat: 0.5, emissive: 0x7a4a00, emissiveIntensity: 0.35 }); this.n = mesh(new THREE.BufferGeometry(), this.m, { oid: newId() }); this.n.frustumCulled = false; this.g = this.n; }
  zeige(a, b, u, t, ende = 1) { // a, b Weltpunkte (V), u 0..1 = wie weit schon gefallen, ende < 1: reisst oben ab
    this.n.visible = u > 0.02 && ende > 0.02; if (!this.n.visible) return; const oben = 1 - ende, unten = Math.min(1, u), P = [], N = 16;
    for (let i = 0; i <= N; i++) { const s = oben + (Math.max(oben + 0.02, unten) - oben) * (i / N); P.push(new V(a.x + (b.x - a.x) * Math.sqrt(s) + 0.018 * Math.sin(s * 7 - t * 9) * s, a.y + (b.y - a.y) * s, a.z + (b.z - a.z) * Math.sqrt(s) + 0.012 * Math.cos(s * 6 - t * 8) * s)); }
    const T = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 28, 1, 12), A = T.attributes.position, c = new V(), nn = T.parameters.path; for (let i = 0; i <= 28; i++) { nn.getPointAt(i / 28, c); const s = i / 28, r = 0.085 * (1 - 0.42 * Math.min(1, s * 1.6)) + 0.03 * Math.max(0, s - 0.8) * 5 + 0.007 * Math.sin(s * 22 - t * 16); for (let k = 0; k <= 12; k++) { const q = i * 13 + k; A.setXYZ(q, c.x + (A.getX(q) - c.x) * r, c.y + (A.getY(q) - c.y) * r, c.z + (A.getZ(q) - c.z) * r); } }
    T.computeVertexNormals(); this.n.geometry.dispose(); this.n.geometry = T;
  }
}
// ---------- Klecks: n Tropfen ab t0
export function klecks(o, { ort, t0, n = 16, farbe = 0xffc21a, tempo = 1.6, hoch = 2.2, r = 0.035, boden = 0.02, seed = 3 }) {
  const Z = rng(seed), m = new THREE.MeshPhysicalMaterial({ color: farbe, roughness: 0.3, clearcoat: 0.4, emissive: farbe, emissiveIntensity: 0.18 }), L = Array.from({ length: n }, () => { const q = mesh(new THREE.SphereGeometry(r * (0.5 + Z()), 12, 9), m, { oid: newId() }), w = Z() * 6.283; o.scene.add(q); return { q, v: [Math.cos(w) * tempo * (0.4 + Z()), hoch * (0.5 + 0.7 * Z()), Math.sin(w) * tempo * (0.4 + Z())] }; });
  return (t) => { const s = t - t0, p = typeof ort === 'function' ? ort(t0) : ort; for (const d of L) { d.q.visible = s > 0; if (s <= 0) continue; const w = wurf(s, p[1], d.v, { boden, prall: 0, reib: 0 }), l = w.y <= boden + 0.001; d.q.position.set(p[0] + w.x, w.y, p[2] + w.z); d.q.scale.set(l ? 1.5 : 1, l ? 0.35 : 1.15, l ? 1.5 : 1); } };
}
// ---------- Torte (Ursprung Unterseite Teller)
export function torte() { const g = new THREE.Group(), q = requisite('kuchen', { art: 'torte', r: 0.21 }); g.add(q); g.scale.setScalar(1.15); return g; }
// ---------- Elektromobil, faehrt nach +x, Ursprung Mitte Boden
export function mobil(W) {
  const B = new Bau(W), g = new THREE.Group(), k = new THREE.Group(), c = 0x2fb0a0; g.add(k);
  B.kasten('glanz', [0.92, 0.09, 0.5], [0.02, 0.2, 0], { c }); B.kasten('farbe', [0.5, 0.012, 0.42], [0.12, 0.252, 0], { c: 0x2a2c34 }); B.kasten('glanz', [0.42, 0.2, 0.46], [-0.3, 0.33, 0], { c }); B.rohr('metall', 0.045, 0.045, 0.12, [-0.24, 0.48, 0], { c: 0xb8c0ca });
  B.kasten('farbe', [0.44, 0.08, 0.46], [-0.24, 0.55, 0], { c: 0x3b2c3a }); B.kasten('farbe', [0.07, 0.42, 0.44], [-0.48, 0.8, 0], { c: 0x3b2c3a, r: [0, 0, 0.12] });
  B.stange('glanz', 0.05, [0.4, 0.22, 0], [0.33, 0.9, 0], { c }); B.stange('metall', 0.018, [0.3, 0.97, -0.25], [0.3, 0.97, 0.25], { c: 0x22242c }); B.stange('metall', 0.02, [0.33, 0.88, 0], [0.3, 0.97, 0], { c: 0xb8c0ca }); B.geo('leucht', new THREE.SphereGeometry(0.05, 14, 10), { p: [0.43, 0.68, 0], c: 0xfff2c8 });
  // Korb mit Boden
  const id = newId(); for (const y of [0.0, 0.07, 0.14]) for (const [x, z, a, b] of [[0.7, 0.235, 0.46, 0.016], [0.7, -0.235, 0.46, 0.016], [0.47, 0, 0.016, 0.47], [0.93, 0, 0.016, 0.47]]) B.kasten('farbe', [a, 0.02, b], [x, 0.64 + y, z], { c: 0xc58a4a, id }); for (const x of [0.47, 0.585, 0.7, 0.815, 0.93]) for (const z of [0.235, -0.235]) B.kasten('farbe', [0.018, 0.17, 0.018], [x, 0.71, z], { c: 0xa8702f, id }); B.kasten('farbe', [0.46, 0.025, 0.47], [0.7, 0.63, 0], { c: 0xb87c3a }); B.stange('metall', 0.016, [0.37, 0.6, 0], [0.55, 0.62, 0], { c: 0xb8c0ca });
  // Wimpel
  B.stange('farbe', 0.008, [-0.46, 0.4, -0.2], [-0.52, 1.75, -0.2], { c: 0xf4f4f0 }); k.add(B.fertig());
  const f = new Bau(W); f.profil('farbe', [[0, 0], [-0.3, 0.09], [0, 0.18]], 0.01, { c: 0xff6a2c }); const fa = new THREE.Group(); fa.add(f.fertig()); fa.position.set(-0.52, 1.56, -0.2); k.add(fa);
  const rd = [[0.42, 0.27], [0.42, -0.27], [-0.4, 0.27], [-0.4, -0.27]].map(([x, z]) => { const b = new Bau(W), q = new THREE.Group(); b.rohr('farbe', 0.13, 0.13, 0.09, [0, 0, 0], { c: 0x1a1a20, r: [Math.PI / 2, 0, 0], n: 22 }); b.rohr('metall', 0.07, 0.07, 0.1, [0, 0, 0], { c: 0xdfe4ea, r: [Math.PI / 2, 0, 0], n: 16 }); for (let i = 0; i < 3; i++) b.kasten('farbe', [0.13, 0.02, 0.104], [0, 0, 0], { c: 0x6a7078, r: [0, 0, i * 1.047] }); q.add(b.fertig()); q.position.set(x, 0.13, z); g.add(q); return q; });
  const P = (x, y, z) => { const q = new THREE.Object3D(); q.position.set(x, y, z); k.add(q); return q; };
  return { g, k, korb: P(0.7, 0.645, 0), griffL: P(0.3, 0.98, -0.2), griffR: P(0.3, 0.98, 0.2), sitz: P(-0.2, 0.59, 0),
    // yv, yh: Hoehe der Vorder- und Hinterraeder ueber der Strasse
    zeige(x, z, strecke, t, yv = 0, yh = yv, zitter = 1) { g.position.set(x, 0, z); rd.forEach((q, i) => { q.position.y = 0.13 + (i < 2 ? yv : yh); q.rotation.z = -strecke / 0.13; }); k.position.y = (yv + yh) / 2 + 0.002 * zitter * Math.sin(t * 47); k.rotation.z = Math.atan2(yv - yh, 0.82); fa.rotation.y = 0.35 * Math.sin(t * 9); g.updateMatrixWorld(true); } };
}
export const W3 = (o) => o.getWorldPosition(new V());
// Erna sitzt auf dem Mobil
export function setzErna(f, mo, pose, cam, t) { const s = W3(mo.sitz); f.g.position.set(s.x, s.y - 0.5, s.z); f.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, nach: 0, hand: { l: { ziel: W3(mo.griffL), form: 'faust' }, r: { ziel: W3(mo.griffR), form: 'faust' } }, ...pose }, cam, t); }
// ---------- Tempo-30-Schild mit Anzeige darunter. zeige(true) = 80 rot
export function anzeige(o) {
  const g = new THREE.Group(), T = tafel(0.72, 0.72, (c, w, h) => { c.clearRect(0, 0, w, h); const k = (r, f) => { c.fillStyle = f; c.beginPath(); c.arc(w / 2, h / 2, r * w, 0, 7); c.fill(); }; k(0.495, '#15161c'); k(0.48, '#d81e2c'); k(0.375, '#fdfcf8'); c.fillStyle = '#15161c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${w * 0.46}px "Libre Franklin"`; c.fillText('30', w / 2, h * 0.53); }); T.material.transparent = true; T.material.alphaTest = 0.5;
  const an = (z, f, m) => tafel(0.92, 0.98, (c, w, h) => { c.fillStyle = '#14151b'; c.fillRect(0, 0, w, h); c.fillStyle = f; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${w * 0.56}px "Libre Franklin"`; c.fillText(z, w / 2, h * 0.36); c.lineWidth = w * 0.045; c.lineCap = 'round'; c.strokeStyle = f; const y = h * 0.79; c.beginPath(); c.arc(w / 2, y, w * 0.13, 0, 7); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(w / 2 + s * w * 0.045, y - w * 0.035, w * 0.012, 0, 7); c.stroke(); } c.beginPath(); m ? c.arc(w / 2, y + w * 0.095, w * 0.055, 3.6, 5.8) : c.arc(w / 2, y + w * 0.015, w * 0.06, 0.4, 2.7); c.stroke(); }, { rand: '#e8e6e0', leucht: 1.1 });
  const m = schildmast(o.W, 3.3, new THREE.Group(), { r: 0.04 }); g.add(m); T.position.set(0, 2.92, 0.02); g.add(T); const a = an('30', '#46f07a', false), b = an('80', '#ff3a34', true); for (const q of [a, b]) { q.position.set(0, 1.98, 0.03); g.add(q); } const K = new Bau(o.W); K.kasten('farbe', [0.98, 1.04, 0.1], [0, 1.98, -0.03], { c: 0x2a2c34 }); g.add(K.fertig());
  return { g, zeige(rot, t) { a.visible = !rot; b.visible = !!rot; b.scale.setScalar(rot ? 1 + 0.02 * Math.max(0, Math.sin(t * 13)) : 1); } };
}
// Sahne im Gesicht (gezeichnet, Kopf bleibt sichtbar): u 0..1, frei = Augen freigewischt
export const sahne = (u, frei = 1, t = 0, mund = 0) => (c, S, L) => { if (u < 0.02) return; const [x, y0] = S.kopf, y = y0 > 0 ? -y0 : y0; c.save(); c.translate(x, y); const N = 96, form = (k, dx = 0, dy = 0) => { c.beginPath(); for (let i = 0; i <= N; i++) { const a = (i / N) * 6.283, r = k * (0.86 + 0.1 * Math.sin(a * 5 + 1) + 0.07 * Math.sin(a * 9 + 2) + (Math.sin(a) > 0.3 ? 0.13 * Math.sin(a * 7) : 0)); c[i ? 'lineTo' : 'moveTo'](dx + Math.cos(a) * r, dy + Math.sin(a) * r * 0.95); } c.closePath(); };
  form(u * 1.0, 0, 0.1); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 0.075; c.strokeStyle = '#17131c'; c.stroke(); c.lineCap = 'round'; c.strokeStyle = '#e6d9c8'; c.lineWidth = 0.05; for (const [a, b, r] of [[-0.45, -0.5, 0.16], [0.42, -0.42, 0.13], [0.05, 0.62, 0.17], [-0.5, 0.42, 0.12], [0.52, 0.36, 0.14]]) { c.beginPath(); c.arc(a * u, b * u, r * u, 0.6, 4.2); c.stroke(); }
  for (const [a, b, f] of [[-0.55, 0.05, '#ffb3c7'], [0.35, -0.62, '#ffb3c7'], [0.6, 0.1, '#ffb3c7']]) { c.beginPath(); c.arc(a * u, b * u, 0.11 * u, 0, 7); c.fillStyle = f; c.fill(); }
  // Kirsche auf der Stirn
  c.beginPath(); c.arc(0.06 * u, -0.68 * u, 0.15 * u, 0, 7); c.fillStyle = '#e0202c'; c.fill(); c.lineWidth = 0.05; c.strokeStyle = '#17131c'; c.stroke();
  if (frei > 0.02) { for (const s of [-1, 1]) { c.save(); c.translate(s * 0.3, -0.08); c.scale(1, Math.max(0.08, frei)); c.beginPath(); c.arc(0, 0, 0.21, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 0.055; c.strokeStyle = '#17131c'; c.stroke(); c.beginPath(); c.arc(0.05 * Math.sin(t * 2.3), 0.03, 0.075, 0, 7); c.fillStyle = '#17131c'; c.fill(); c.restore(); } }
  if (mund > 0.02) { c.beginPath(); c.ellipse(0, 0.36, 0.2, 0.13 * mund, 0, 0, 7); c.fillStyle = '#7a1e2a'; c.fill(); c.lineWidth = 0.055; c.strokeStyle = '#17131c'; c.stroke(); const zx = 0.17 * Math.sin(t * 7); c.beginPath(); c.ellipse(zx, 0.42, 0.11, 0.15 * mund, -zx * 1.5, 0, 7); c.fillStyle = '#ff7f8e'; c.fill(); c.lineWidth = 0.045; c.stroke(); } c.restore(); };
