// Folge "spur" (Grundteile aus kuchen): gemeinsame Teile (Gugelhupf, Zaun, Maeher, Sessel-Saenfte, Halten mit zwei Haenden)
import * as THREE from 'three';
import { mat, mesh, newId, rng } from './engine.js';
import { klemm, weich, stoss } from './folge.js';
import { Bau, tafel } from './aussen_bau.js';
import { LOOKS, PASSANTEN } from './figur.js';
import { malflaeche, schreibe } from './spur_basis.js';
export { THREE, mat, mesh, newId, rng, klemm, weich, stoss, Bau, tafel, malflaeche, schreibe };
export const V = THREE.Vector3;
export const an = (a, b, t) => klemm((t - a) / (b - a));
export const feder = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(11 * u) * (1 - u * u * u));
// Alis Regel: Haare glitzern nie -> Glanzstrich in Haarfarbe
for (const l of [...Object.values(LOOKS), ...PASSANTEN]) if (l && l.haarfarbe) { l.glanz = l.haarfarbe; }
export const TON = { tag: '#ffffff', nachmittag: '#fff1df', nacht: '#d3d5f0', nebelabend: '#d6d8ee', morgen: '#fff2e4' };
const RAND = { nachmittag: '#ffc98a', nacht: '#ff9d3c', nebelabend: '#ffc27a', morgen: '#ffcf94' };
export const licht = (o, st) => ({ ton: TON[st], seite: -1, stufe: { sat: o.look.sat, con: o.look.con, lift: o.look.lift }, ...(RAND[st] ? { rand: RAND[st] } : {}) });
// Marmor-Gugelhupf mit Zuckerguss auf einem Teller; Ursprung = Tellerunterseite, r = Radius in m
export function gugel(r = 0.25, { teller = true, streusel = true } = {}) {
  const g = new THREE.Group(), id = newId(), n = 72, prof = [[0.34, 0.06], [0.98, 0.06], [1.02, 0.34], [0.93, 0.7], [0.74, 0.92], [0.55, 0.96], [0.38, 0.82], [0.3, 0.5], [0.34, 0.06]];
  const form = (P, f) => { const q = new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x * r, y * r)), n), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), w = Math.atan2(z, x), R = Math.hypot(x, z), k = 1 + f * Math.cos(w * 10) * Math.min(1, R / r); a.setX(i, x * k); a.setZ(i, z * k); } q.computeVertexNormals(); return q; };
  g.add(mesh(form(prof, 0.05), mat(0xb4682a, { roughness: 0.75 }), { oid: id }));
  const guss = new THREE.LatheGeometry([[1.0, 0.56], [0.955, 0.73], [0.76, 0.95], [0.55, 0.995], [0.37, 0.86], [0.32, 0.66]].map(([x, y]) => new THREE.Vector2(x * r, y * r)), n), a = guss.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), y = a.getY(i), w = Math.atan2(z, x), k = 1.012 + 0.05 * Math.cos(w * 10) * Math.min(1, Math.hypot(x, z) / r); a.setX(i, x * k); a.setZ(i, z * k); if (y < 0.6 * r && Math.hypot(x, z) > 0.8 * r) a.setY(i, y + r * (0.13 * Math.sin(w * 7) + 0.07 * Math.sin(w * 13 + 1))); } guss.computeVertexNormals();
  g.add(mesh(guss, mat(0xfff3f0, { roughness: 0.4, side: THREE.DoubleSide }), { oid: newId() }));
  if (streusel) { const Z = rng(4), F = [0xff4f8a, 0x2fb5ff, 0xffc21e, 0x43c25a]; for (let i = 0; i < 26; i++) { const w = Z() * 6.283, q = 0.5 + Z() * 0.36, m = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.022, r * 0.06, 3, 6), mat(F[i % 4], { roughness: 0.5 })); m.position.set(Math.cos(w) * q * r, r * (1.02 - 1.5 * (q - 0.55) ** 2 * (q > 0.55 ? 1 : 0.4)), Math.sin(w) * q * r); m.rotation.set(1.57, Z() * 6, Z() * 6); g.add(m); } }
  if (teller) g.add(mesh(new THREE.CylinderGeometry(r * 1.28, r * 0.85, r * 0.07, 40), mat(0x46b8e8, { roughness: 0.35 }), { p: [0, r * 0.03, 0], oid: newId() }));
  return g;
}
// Figur haelt ein Ding mit beiden Haenden vor dem Bauch: vor = Meter zur Kamera, halb = halbe Breite des Dings. Nach dem Setzen von f.g.position und cam aufrufen
export function beide(f, cam, { hoch = 0.98, vor = 0.34, halb = 0.3, quer = 0, tief = 0.04 } = {}) {
  const p = f.g.position, re = new V().setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize(), her = new V().subVectors(cam.position, p).setY(0).normalize(), q = p.clone().addScaledVector(her, vor).addScaledVector(re, quer); q.y += hoch;
  const griff = (k) => q.clone().addScaledVector(re, k * halb).add(new V(0, tief, 0)); return { p: q, hand: { l: { ziel: griff(-1), vor: true, form: 'schale' }, r: { ziel: griff(1), vor: true, form: 'schale' } } };
}
// Kuchenbrei im Gesicht (Pose-Feld vorne): u = Deckung, Augen gucken heraus
export const brei = (u = 1) => (c) => { if (u < 0.02) return; c.save(); c.translate(0, -4.8); c.scale(u, u); c.lineJoin = 'round'; c.lineWidth = 0.075; c.strokeStyle = '#1c1320';
  const Z = rng(9), P = []; for (let i = 0; i < 22; i++) { const w = (i / 22) * 6.283, R = 0.8 + 0.24 * (i % 2) + 0.12 * Z(); P.push([Math.cos(w) * R, 0.12 + Math.sin(w) * R * 0.9]); }
  c.beginPath(); P.forEach(([x, y], i) => { const [a, b] = P[(i + 1) % 22]; i ? c.quadraticCurveTo(x, y, (x + a) / 2, (y + b) / 2) : c.moveTo((x + a) / 2, (y + b) / 2); }); { const [x, y] = P[0], [a, b] = P[1]; c.quadraticCurveTo(x, y, (x + a) / 2, (y + b) / 2); } c.closePath(); c.fillStyle = '#b4682a'; c.fill(); c.stroke();
  c.fillStyle = '#fff3f0'; for (const [x, y, r] of [[-0.45, -0.42, 0.24], [0.1, -0.55, 0.28], [0.5, -0.3, 0.2], [-0.2, 0.62, 0.22], [0.42, 0.5, 0.2]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.72, 0.3, 0, 7); c.fill(); } ['#ff4f8a', '#2fb5ff', '#ffc21e', '#43c25a', '#ff4f8a', '#2fb5ff'].forEach((f, i) => { c.fillStyle = f; c.save(); c.translate(Math.cos(i * 2.1) * 0.6, 0.1 + Math.sin(i * 2.1) * 0.55); c.rotate(i); c.fillRect(-0.09, -0.03, 0.18, 0.06); c.restore(); });
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.3, -0.02, 0.2, 0.17, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.beginPath(); c.arc(s * 0.3 + 0.03, 0, 0.075, 0, 7); c.fillStyle = '#1c1320'; c.fill(); } c.beginPath(); c.ellipse(0, 0.48, 0.17, 0.1, 0, 0, 7); c.fillStyle = '#3a1720'; c.fill(); c.stroke(); c.restore(); };
// weisser Vorgartenzaun quer zur Strasse (laengs z)
export function gartenzaun(W, x, z0, z1) { const B = new Bau(W); for (let z = z0; z <= z1; z += 0.24) { B.kasten('farbe', [0.05, 0.92, 0.14], [x, 0.5, z], { c: 0xfbfaf6 }); B.kasten('farbe', [0.05, 0.1, 0.1], [x, 0.96, z], { c: 0xfbfaf6, r: [0.785, 0, 0] }); } for (const y of [0.3, 0.74]) B.kasten('farbe', [0.07, 0.1, z1 - z0 + 0.1], [x + 0.05, y, (z0 + z1) / 2], { c: 0xeeebe2 }); return B.fertig(); }
// Rasenmaeher: vorn = +x, Griffe bei (-0.98, 0.98, +-0.16)
export function maeher(W) { const B = new Bau(W); B.kasten('glanz', [0.66, 0.22, 0.54], [0, 0.25, 0], { c: 0xe0382a }); B.rohr('metall', 0.15, 0.13, 0.18, [0, 0.44, 0], { c: 0x2a2c34 }); B.rohr('farbe', 0.05, 0.05, 0.05, [0, 0.55, 0], { c: 0xf2d23a }); for (const x of [-0.24, 0.24]) for (const z of [-0.3, 0.3]) B.rohr('farbe', 0.11, 0.11, 0.06, [x, 0.11, z], { c: 0x17171c, r: [Math.PI / 2, 0, 0], n: 16 }); for (const z of [-0.2, 0.2]) B.stange('metall', 0.018, [-0.26, 0.3, z], [-0.98, 0.98, z], { c: 0xb8c0ca }); B.stange('metall', 0.022, [-0.98, 0.98, -0.2], [-0.98, 0.98, 0.2], { c: 0x22242c }); B.geo('farbe', new THREE.SphereGeometry(0.22, 14, 10), { p: [-0.44, 0.38, 0], s: [1.2, 0.9, 1], c: 0x3f9a4a }); return B.fertig(); }
// Figur schiebt den Maeher: Ort (x,z), Richtung w (rotation.y), liefert Pose
export function schiebt(f, m, x, z, w, y, weg) { const c = Math.cos(w), s = -Math.sin(w); m.position.set(x + c * 1.32, y, z + s * 1.32); m.rotation.y = w; f.g.position.set(x, y, z); const gr = (k) => new V(m.position.x - c * 0.98 + Math.sin(w) * k, y + 0.98, m.position.z - s * 0.98 + Math.cos(w) * k); return { haltung: 'geht', nach: w, laufphase: weg / 0.96, neigung: 0.06, hand: { r: gr(0.17), l: gr(-0.17) } }; }
// Rollbrett unter schwere Geschenke
export function rollbrett(W, b, t) { const B = new Bau(W); B.kasten('farbe', [b, 0.07, t], [0, 0.2, 0], { c: 0xb07a40 }); for (const x of [-1, 1]) for (const z of [-1, 1]) B.rohr('farbe', 0.08, 0.08, 0.06, [x * (b / 2 - 0.12), 0.09, z * (t / 2 - 0.1)], { c: 0x17171c, r: [Math.PI / 2, 0, 0], n: 14 }); return B.fertig(); }
// Sessel auf zwei Tragstangen (laengs x), Sitzflaeche Hoehe .5 ueber Ursprung
export function saenfte(W) { const B = new Bau(W), c = 0xc8283c; B.kasten('farbe', [0.8, 0.34, 0.86], [0, 0.3, 0], { c }); B.kasten('farbe', [0.2, 1.0, 0.86], [-0.42, 0.72, 0], { c: 0xb01f34, r: [0, 0, 0.12] }); for (const z of [-0.46, 0.46]) B.kasten('farbe', [0.8, 0.58, 0.16], [0, 0.42, z], { c: 0xb01f34 }); for (const z of [-0.46, 0.46]) B.rohr('farbe', 0.1, 0.1, 0.84, [0.0, 0.73, z], { c, r: [0, 0, Math.PI / 2], n: 16 }); for (const z of [-0.62, 0.62]) { B.stange('farbe', 0.04, [-1.75, 0.2, z], [1.75, 0.2, z], { c: 0xf0b428 }); for (const x of [-1.75, 1.75]) B.geo('farbe', new THREE.SphereGeometry(0.07, 14, 10), { p: [x, 0.2, z], c: 0xffd23a }); } return B.fertig(); }
// Kruemel und Zuckerguss um den Mund (Pose-Feld vorne)
export const kruemelmund = (c) => { c.save(); c.translate(0, -4.8); c.lineWidth = 0.035; c.strokeStyle = '#1c1320'; for (const [x, y, r, f] of [[-0.42, 0.42, 0.09, '#b4682a'], [-0.3, 0.62, 0.07, '#fff3f0'], [0.38, 0.5, 0.08, '#b4682a'], [0.22, 0.68, 0.06, '#d08a44'], [-0.05, 0.74, 0.07, '#fff3f0'], [0.5, 0.34, 0.05, '#ff4f8a']]) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r * 1.2, r, x * 3, 0, 7); c.fill(); c.stroke(); } c.restore(); };
// ---------- Stau: Kolonne, Rollator, Kuh, Hecke, Wuerstchenbude ----------
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { Fahrzeug } from './fahrzeuge.js';
import { imWagen } from './helfer.js';
export const weltA = (o) => { fernwelt(o, { ort: 'autobahn' }); return leben(o, { ort: 'autobahn' }); };
const TYP = ['stufe', 'limo', 'gelaende', 'stufe', 'kombi', 'lieferwagen', 'stufe', 'limo', 'pickup', 'stufe'], FARB = [0x2f6fd0, 0xf2f2ee, 0x3a3f4a, 0xd9483a, 0x59c3cf, 0xe9e2d2, 0x8e5bd0, 0x2f9a62, 0x55606e, 0xff8a2a];
// Autoschlange auf Spur z: n Wagen, luecke = fehlende Platznummern; .zeige(weg, t) schiebt alle um weg Meter
export function kolonne(o, z, { n = 9, von = -3, abstand = 6.9, luecke = [], saat = 0 } = {}) {
  const A = []; for (let i = 0; i < n; i++) { const k = von + i; if (luecke.includes(k)) continue; const q = (((k * 3 + saat) % 10) + 10) % 10, a = new Fahrzeug(TYP[q], { farbe: FARB[(q * 7 + saat) % 10], grob: true, schild: 'STAU ' + (i + saat) }); a.g.position.set(k * abstand, 0, z); o.scene.add(a.g); A.push({ a, x: k * abstand }); }
  return { A, zeige(weg, t, brems = 0) { for (const { a, x } of A) { a.g.position.x = x + weg; a.zeige({ strecke: x + weg, bremslicht: brems, licht: 0 }, t); } } };
}
export function heldAuto(o, look, li, { typ = 'limo', farbe = 0xff4f3a, schild = 'EILIG 1' } = {}) { const a = new Fahrzeug(typ, { farbe, schild, glasFront: 0.25, glasSeite: 0.25 }); o.scene.add(a.g); const f = imWagen(a, look, 'fahrer', { licht: li }); return { a, f, g: a.g }; }
export function rollator(W) { const B = new Bau(W); for (const s of [-0.26, 0.26]) { B.stange('metall', 0.018, [-0.2, 0.12, s], [-0.1, 0.92, s], { c: 0xc8ced8 }); B.stange('metall', 0.018, [0.28, 0.12, s], [-0.02, 0.8, s], { c: 0xc8ced8 }); B.stange('farbe', 0.026, [-0.24, 0.94, s], [0.02, 0.94, s], { c: 0x2a2130 }); for (const x of [-0.2, 0.28]) B.rohr('farbe', 0.1, 0.1, 0.05, [x, 0.1, s], { c: 0x2a2130, r: [Math.PI / 2, 0, 0], n: 18 }); } B.kasten('farbe', [0.3, 0.05, 0.5], [0.06, 0.56, 0], { c: 0xd9483a }); B.kasten('farbe', [0.24, 0.24, 0.42], [0.3, 0.42, 0], { c: 0xffc21e }); return B.fertig(); }
// Kuh, etwa 2.3 m lang, schaut nach +x. .userData.lauf(phase) bewegt die Beine
export function kuh(W) {
  const g = new THREE.Group(), id = newId(), B = new Bau(W), w = 0xfbf6ee, s = 0x2a2430, r = 0xf2a6a8; B.geo('farbe', new THREE.SphereGeometry(0.5, 26, 18), { p: [0, 1.12, 0], s: [1.75, 0.92, 0.82], c: w, id }); B.geo('farbe', new THREE.SphereGeometry(0.28, 18, 12), { p: [0.92, 1.36, 0], s: [1.2, 1, 0.8], c: w, id });
  for (const [x, y, z, q] of [[-0.35, 1.32, 0.3, 0.26], [0.35, 1.16, 0.33, 0.22], [-0.1, 1.38, -0.28, 0.3], [0.45, 1.3, -0.26, 0.2], [-0.72, 1.06, 0.16, 0.2]]) B.geo('farbe', new THREE.SphereGeometry(q, 14, 10), { p: [x, y, z], s: [1.2, 0.8, 0.45], c: s });
  B.geo('farbe', new THREE.SphereGeometry(0.26, 20, 14), { p: [1.26, 1.62, 0], s: [1.15, 0.95, 0.85], c: w, id }); B.geo('farbe', new THREE.SphereGeometry(0.17, 16, 12), { p: [1.5, 1.5, 0], s: [0.9, 0.8, 1.05], c: r }); for (const k of [-1, 1]) { B.geo('farbe', new THREE.SphereGeometry(0.1, 12, 8), { p: [1.14, 1.76, k * 0.27], s: [0.5, 0.6, 1.4], c: s }); B.geo('farbe', new THREE.ConeGeometry(0.045, 0.2, 10), { p: [1.18, 1.92, k * 0.13], r: [k * 0.4, 0, 0], c: 0xd8c8a0 }); B.geo('farbe', new THREE.SphereGeometry(0.07, 12, 10), { p: [1.42, 1.7, k * 0.13], c: 0xffffff }); B.geo('farbe', new THREE.SphereGeometry(0.034, 10, 8), { p: [1.475, 1.7, k * 0.15], c: s }); B.geo('farbe', new THREE.SphereGeometry(0.025, 8, 6), { p: [1.63, 1.53, k * 0.07], c: 0x9a4a5a }); }
  B.geo('farbe', new THREE.SphereGeometry(0.2, 14, 10), { p: [-0.35, 0.74, 0], s: [1, 0.7, 0.9], c: r }); B.stange('farbe', 0.025, [-0.86, 1.3, 0], [-1.08, 0.75, 0.05], { c: w }); B.geo('farbe', new THREE.SphereGeometry(0.07, 10, 8), { p: [-1.09, 0.7, 0.05], c: s }); B.rohr('metall', 0.07, 0.09, 0.13, [1.06, 1.12, 0], { c: 0xffc21e }); g.add(B.fertig());
  const L = [[0.55, 0.22], [0.55, -0.22], [-0.55, 0.22], [-0.55, -0.22]].map(([x, z]) => { const b = new Bau(W); b.rohr('farbe', 0.095, 0.075, 0.8, [0, -0.4, 0], { c: w }); b.rohr('farbe', 0.085, 0.09, 0.13, [0, -0.8, 0], { c: s }); const q = b.fertig(); q.position.set(x, 0.87, z); g.add(q); return q; });
  g.userData.lauf = (p) => L.forEach((b, i) => { b.rotation.z = 0.5 * Math.sin(p * 6.283 + (i === 0 || i === 3 ? 0 : Math.PI)); }); return g;
}
export function hecke(W) { const B = new Bau(W), Z = rng(12); for (let i = 0; i < 26; i++) B.geo('hecke', new THREE.IcosahedronGeometry(0.2 + Z() * 0.16, 1), { p: [(Z() - 0.5) * 1.5, 0.14 + Z() * 0.32, (Z() - 0.5) * 1.1], c: [0x4f9a3a, 0x3f8a34, 0x66b048][i % 3] }); for (let i = 0; i < 7; i++) B.geo('farbe', new THREE.SphereGeometry(0.05, 10, 8), { p: [(Z() - 0.5) * 1.4, 0.5 + Z() * 0.15, (Z() - 0.5) * 1.0], c: 0xff4f8a }); return B.fertig(); }
// Bude mit zwei Fenstern, Front nach -z, Ursprung Boden Mitte
export function bude(W) { const B = new Bau(W); B.kasten('farbe', [4.6, 1.05, 1.7], [0, 0.6, 0], { c: 0xff4f3a }); B.kasten('farbe', [4.6, 0.1, 2.1], [0, 1.15, -0.1], { c: 0xffffff }); B.kasten('farbe', [4.6, 2.5, 0.1], [0, 1.4, 0.8], { c: 0xffe9b8 }); for (const x of [-2.25, 0, 2.25]) B.kasten('farbe', [0.1, 1.5, 0.1], [x, 1.9, -0.75], { c: 0xffffff }); for (let i = 0; i < 12; i++) B.kasten('farbe', [0.4, 0.07, 2.4], [-2.2 + i * 0.4, 2.72, -0.35], { c: i % 2 ? 0xffffff : 0xff4f3a, r: [-0.16, 0, 0] }); const g = B.fertig(), t = tafel(3.2, 0.66, [['WÜRSTCHEN', 1, '#fff']], { grund: '#d3141f', rand: '#ffd23a', leucht: 0.35 }); t.rotation.y = Math.PI; t.position.set(0, 3.25, -0.9); g.add(t); return g; }
