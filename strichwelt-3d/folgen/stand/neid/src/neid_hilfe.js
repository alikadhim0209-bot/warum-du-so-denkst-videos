// Folge "neid" (Grundteile aus kuchen): gemeinsame Teile (Gugelhupf, Zaun, Maeher, Sessel-Saenfte, Halten mit zwei Haenden)
import * as THREE from 'three';
import { mat, mesh, newId, rng } from './engine.js';
import { klemm, weich, stoss } from './folge.js';
import { Bau, tafel } from './aussen_bau.js';
import { LOOKS, PASSANTEN } from './figur.js';
import { malflaeche, schreibe } from './neid_basis.js';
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
// ---------- Neid: Pool, Sprungturm, Flamingo, Turmhaus, Flieger ----------
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
export const welt = (o, sperre, q = {}) => { fernwelt(o, { ort: 'vorstadt', skyline: [[1000, -40, 1.15], [-1130, 60, 0.8]] }); return leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, dichte: 0.7, sperre, ...q }); };
// Aufstellpool: Wand, Rand, Wasser mit hellen Wellenringen. Ursprung Boden Mitte
export function pool(W, r = 2.2, { h = 0.75, c = 0x2f8fe0, nacht = false } = {}) {
  const B = new Bau(W), n = 48; B.rohr('farbe', r, r, h, [0, h / 2, 0], { c, n }); B.geo('farbe', new THREE.TorusGeometry(r, 0.09, 10, 56), { p: [0, h, 0], r: [Math.PI / 2, 0, 0], c: 0xffffff });
  for (let i = 0; i < 14; i++) { const w = (i / 14) * 6.283; B.kasten('farbe', [0.09, h, 0.09], [Math.cos(w) * (r + 0.02), h / 2, Math.sin(w) * (r + 0.02)], { c: 0xffffff, r: [0, -w, 0] }); }
  const g = B.fertig(), wt = new THREE.CanvasTexture((() => { const k = document.createElement('canvas'); k.width = k.height = 512; const x = k.getContext('2d'); x.fillStyle = '#35c4ee'; x.fillRect(0, 0, 512, 512); x.lineWidth = 7; x.lineCap = 'round'; const Z = rng(8); for (let i = 0; i < 46; i++) { const a = Z() * 512, b = Z() * 512, l = 24 + Z() * 40; x.strokeStyle = i % 3 ? 'rgba(210,248,255,.85)' : 'rgba(20,140,200,.6)'; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + l / 2, b - 16, a + l, b); x.stroke(); } return k; })()); wt.colorSpace = THREE.SRGBColorSpace;
  const wm = nacht ? new THREE.MeshBasicMaterial({ map: wt }) : new THREE.MeshStandardMaterial({ map: wt, roughness: 0.25 }), w = new THREE.Mesh(new THREE.CircleGeometry(r - 0.02, 56), wm); w.rotation.x = -Math.PI / 2; w.position.y = h + 0.012; w.userData.oid = newId(); g.add(w);
  g.userData.zeige = (t) => { w.rotation.z = 0.06 * Math.sin(t * 0.8); w.position.y = h + 0.02 + 0.008 * Math.sin(t * 2.3); }; return g;
}
export function sprungturm(W, h = 5) { const B = new Bau(W); for (const x of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) B.kasten('farbe', [0.14, h, 0.14], [x, h / 2, z], { c: 0xffffff }); const c = [0xff4f8a, 0xffc21e, 0x43c25a]; let i = 0; for (let y = 1.6; y <= h + 0.01; y += (h - 1.6) / 2) { B.kasten('farbe', [1.2, 0.1, 1.2], [0, y, 0], { c: 0xf4f0e6 }); B.kasten('farbe', [2.4, 0.07, 0.55], [-1.5, y + 0.05, 0], { c: c[i++ % 3] }); } for (let y = 0.4; y < h; y += 0.38) B.kasten('farbe', [0.06, 0.06, 0.9], [0.52, y, 0], { c: 0x9aa4b4 }); return B.fertig(); }
// Flamingo, etwa 1.25 m hoch, schaut nach +x
let _fl = {};
export function flamingo(W, { gold = false, nacht = false } = {}) {
  const k = gold ? (nacht ? 'n' : 'g') : 'p'; if (!_fl[k] || _fl[k].W !== W) { const B = new Bau(W), c = gold ? 0xffcf2e : 0xff6fa3, c2 = gold ? 0xffdf6a : 0xff9dc0, id = newId(), m = gold ? (nacht ? 'leucht' : 'glanz') : 'farbe';
    B.geo(m, new THREE.SphereGeometry(0.24, 20, 14), { p: [0, 0.72, 0], s: [1.35, 0.95, 0.85], c, id }); B.geo(m, new THREE.ConeGeometry(0.15, 0.34, 12), { p: [-0.36, 0.76, 0], r: [0, 0, 1.25], c: c2 }); B.geo(m, new THREE.SphereGeometry(0.2, 16, 10), { p: [-0.04, 0.76, 0.12], s: [1.1, 0.62, 0.55], c: c2 }); B.geo(m, new THREE.SphereGeometry(0.2, 16, 10), { p: [-0.04, 0.76, -0.12], s: [1.1, 0.62, 0.55], c: c2 });
    const K = new THREE.CatmullRomCurve3([[0.24, 0.78, 0], [0.42, 0.9, 0], [0.4, 1.06, 0], [0.3, 1.2, 0], [0.36, 1.36, 0], [0.5, 1.36, 0]].map((p) => new V(...p))); B.geo(m, new THREE.TubeGeometry(K, 26, 0.055, 10), { c, id }); B.geo(m, new THREE.SphereGeometry(0.1, 16, 12), { p: [0.51, 1.35, 0], c, id }); B.geo(m, new THREE.ConeGeometry(0.055, 0.2, 10), { p: [0.63, 1.28, 0], r: [0, 0, -2.25], c: 0x1c1320 });
    for (const s of [-1, 1]) { B.geo('farbe', new THREE.SphereGeometry(0.03, 10, 8), { p: [0.54, 1.38, s * 0.085], c: 0xffffff }); B.geo('farbe', new THREE.SphereGeometry(0.014, 8, 6), { p: [0.55, 1.38, s * 0.112], c: 0x1c1320 }); }
    B.stange(m, 0.018, [0.02, 0.0, 0.05], [0.02, 0.6, 0.05], { c: gold ? c : 0xd8486f }); B.stange(m, 0.018, [0.02, 0.6, -0.06], [0.2, 0.34, -0.06], { c: gold ? c : 0xd8486f }); B.stange(m, 0.018, [0.2, 0.34, -0.06], [0.0, 0.28, -0.06], { c: gold ? c : 0xd8486f }); _fl[k] = { W, g: B.fertig() }; }
  return _fl[k].g.clone();
}
// sechs Stockwerke auf dem Haupthaus: y0 = Dachhoehe; jedes Stockwerk eigene Farbe, leicht verrutscht
export function turm(W, { n = 4, nacht = false } = {}) {
  const B = new Bau(W), F = [0xff8fb8, 0x6fd0e8, 0xffd25a, 0x9be08a, 0xc79bff, 0xffa860], H0 = 2.9; let y = 0;
  for (let i = 0; i < n; i++) { const b = 7.4 - i * 0.5, x = 0.28 * Math.sin(i * 2.4), z = 0.2 * Math.cos(i * 1.7), d = 6.6 - i * 0.45; B.kasten('schalung', [b, H0, d], [x, y + H0 / 2, z], { c: F[i % 6] }); B.kasten('farbe', [b + 0.5, 0.22, d + 0.5], [x, y + H0, z], { c: 0xffffff });
    for (const s of [-1, 1]) { for (const q of [-0.3, 0, 0.3]) { B.kasten('farbe', [1.36, 1.56, 0.1], [x + q * b, y + 1.45, z + s * d / 2], { c: 0xffffff }); B.kasten(nacht ? 'leucht' : 'glas', [1.1, 1.3, 0.14], [x + q * b, y + 1.45, z + s * d / 2], { c: nacht ? 0xffc266 : 0x4f7fa8, l: nacht ? 1.25 : 1 }); } for (const q of [-0.25, 0.25]) { B.kasten('farbe', [0.1, 1.56, 1.36], [x + s * b / 2, y + 1.45, z + q * d], { c: 0xffffff }); B.kasten(nacht ? 'leucht' : 'glas', [0.14, 1.3, 1.1], [x + s * b / 2, y + 1.45, z + q * d], { c: nacht ? 0xffc266 : 0x4f7fa8, l: nacht ? 1.25 : 1 }); } }
    y += H0 + 0.11; }
  B.rohr('farbe', 0.9, 1.1, 0.5, [0, y + 0.25, 0], { c: 0xffffff, n: 28 }); const g = B.fertig(); g.userData.oben = y + 0.5; return g;
}
// Verkehrsflugzeug, Bug nach +x, Laenge 14 m
export function flieger(W) { const B = new Bau(W), id = newId(); B.rohr('glanz', 0.95, 0.95, 9, [0, 0, 0], { c: 0xffffff, r: [0, 0, Math.PI / 2], n: 28, id }); B.geo('glanz', new THREE.SphereGeometry(0.95, 24, 16), { p: [4.5, 0, 0], s: [1.6, 1, 1], c: 0xffffff, id }); B.geo('glanz', new THREE.ConeGeometry(0.95, 3.4, 26), { p: [-6.2, 0.15, 0], r: [0, 0, Math.PI / 2], c: 0xffffff, id }); B.kasten('farbe', [9.2, 0.16, 1.93], [0, -0.05, 0], { c: 0xff7a2a });
  for (const s of [-1, 1]) { B.in({ p: [0.2, -0.3, s * 0.8], r: [0, -s * 0.42, 0] }, () => B.kasten('glanz', [1.9, 0.16, 6.2], [0, 0, s * 3.0], { c: 0xdfe6f0 })); B.rohr('glanz', 0.42, 0.36, 1.5, [0.2, -0.85, s * 2.6], { c: 0xff7a2a, r: [0, 0, Math.PI / 2], n: 18 }); B.kasten('glanz', [1.1, 0.12, 2.3], [-6.6, 0.4, s * 1.2], { c: 0xdfe6f0, r: [0, -s * 0.35, 0] }); for (let i = 0; i < 9; i++) B.rohr('farbe', 0.15, 0.15, 0.06, [-3.4 + i * 0.85, 0.35, s * 0.9], { c: 0x24405e, r: [Math.PI / 2, 0, 0], n: 14 }); }
  B.kasten('glanz', [1.7, 2.6, 0.16], [-6.7, 1.7, 0], { c: 0xff7a2a, r: [0, 0, 0.35] }); B.kasten('farbe', [0.7, 0.34, 1.3], [5.0, 0.42, 0], { c: 0x24405e }); return B.fertig(); }
// Schwimmring um die Huefte (Pose-Feld vorne): Einheit Kopfradius, Ursprung Boden
export const schwimmring = (farbe, y = -2.15) => (c) => { c.save(); c.translate(0, y); c.lineWidth = 0.08; c.strokeStyle = '#1c1320'; c.fillStyle = farbe; c.beginPath(); c.ellipse(0, 0, 1.15, 0.42, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 0.2; for (const w of [0.5, 1.2, 1.94, 2.64]) { c.beginPath(); c.moveTo(Math.cos(w) * 0.92, Math.sin(w) * 0.2); c.lineTo(Math.cos(w) * 1.06, Math.sin(w) * 0.37); c.stroke(); } c.restore(); };
