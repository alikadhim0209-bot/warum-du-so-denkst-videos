// Folge "kuchen": gemeinsame Teile (Gugelhupf, Zaun, Maeher, Sessel-Saenfte, Halten mit zwei Haenden)
import * as THREE from 'three';
import { mat, mesh, newId, rng } from './engine.js';
import { klemm, weich, stoss } from './folge.js';
import { Bau, tafel } from './aussen_bau.js';
import { LOOKS, PASSANTEN } from './figur.js';
import { malflaeche, schreibe } from './kuchen_basis.js';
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
// Uebergabe von Hand zu Hand: der Kuchen haengt immer an mindestens zwei Haenden. T = Geber, M = Nehmer (beide aus beide()), u = 0..1
export function uebergabe(T, M, cam, u, halb = 0.28) { const re = new V().setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize(), p = T.p.clone().lerp(M.p, u), h = (k) => ({ ziel: p.clone().addScaledVector(re, k * halb).add(new V(0, 0.04, 0)), vor: true, form: 'schale' }), hand = { l: h(-1), r: h(1) }; return { p, geber: u < 0.62 ? hand : null, nehmer: u > 0.3 ? hand : null }; }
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
