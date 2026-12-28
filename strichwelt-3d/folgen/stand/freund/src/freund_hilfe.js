// Folge "freund" (Grundteile aus kuchen): gemeinsame Teile (Gugelhupf, Zaun, Maeher, Sessel-Saenfte, Halten mit zwei Haenden)
import * as THREE from 'three';
import { mat, mesh, newId, rng } from './engine.js';
import { klemm, weich, stoss } from './folge.js';
import { Bau, tafel } from './aussen_bau.js';
import { LOOKS, PASSANTEN } from './figur.js';
import { malflaeche, schreibe } from './freund_basis.js';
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

// ---------- Orte, Besetzung und Bauten der langen Folge (Querformat) ----------
import { vorstadt, stadt } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { requisite } from './effekte.js';
import { Figur, variante } from './figur.js';
export { requisite };
export const SIE = variante(LOOKS.nachbarin, { kleidung: 'kleid', farbe: '#2fa35a', aermel: null, schuhe: null, muster: 'punkte' });
export const WEINER = variante(LOOKS.nachbar6, { farbe: '#4f8fe8' });
// Vorort: sein Haus x=0, ihr Haus x=-12. Von der Strasse aus liegt sie rechts im Bild
export function ort(R, st, { d = 0.5, sperre = [[-24, 14, -5.6, 16]], ...r } = {}) { const o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false, ...r }); fernwelt(o, { ort: 'vorstadt', skyline: [[1000, -40, 1.15], [-1130, 60, 0.8]] }); leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, dichte: d, sperre }); return o; }
export function innenstadt(R, st, { d = 0.5, sperre = [[-30, 13, 5, 9.4]], ...r } = {}) { const o = stadt(R, { stimmung: st, parkuhren: false, geparkt: false, ...r }); fernwelt(o, { ort: 'stadt' }); leben(o, { ort: 'stadt', autos: 0, raeder: 0, dichte: d, sperre }); return o; }
// Tomatenbeet entlang z; reif 0..1 = Menge der Fruechte
export function tomaten(W, n = 4, reif = 1) { const B = new Bau(W), Z = rng(8); for (let i = 0; i < n; i++) { const z = i * 0.75; B.stange('farbe', 0.018, [0, 0, z], [0, 1.45, z], { c: 0xb8834a }); for (let k = 0; k < 9; k++) { const a = Z() * 6.28, y = 0.2 + k * 0.13; B.geo('hecke', new THREE.IcosahedronGeometry(0.13 + Z() * 0.06, 1), { p: [Math.cos(a) * 0.12, y, z + Math.sin(a) * 0.12], c: [0x4f9a3a, 0x3f8a34, 0x66b048][k % 3] }); } for (let k = 0; k < 8 * reif; k++) { const a = Z() * 6.28; B.geo('farbe', new THREE.SphereGeometry(0.075, 14, 10), { p: [Math.cos(a) * 0.23, 0.3 + Z() * 0.95, z + Math.sin(a) * 0.23], c: 0xe5301f }); } } B.kasten('farbe', [0.6, 0.06, n * 0.75 + 0.2], [0, 0.03, (n - 1) * 0.375], { c: 0x7a4a2c }); return B.fertig(); }
export function stuhl(o, x, z, dreh = 0, farbe = 0x2fb5ff) { const s = requisite('klappstuhl', { farbe }); s.position.set(x, 0.05, z); s.rotation.y = Math.PI + dreh; o.scene.add(s); return s; }
export const SITZT = { haltung: 'sitzt', sitzhoehe: 0.46 };
export function leute(o, li, n, looks) { return Array.from({ length: n }, (_, i) => { const f = new Figur(looks?.[i] ?? LOOKS[(i % 2 ? 'passant' : 'nachbar') + (((i * 7) >> 1) % 10 + 1)], { licht: li }); o.scene.add(f.g); return f; }); }
// Namensschild, haengt vor der Brust und schaut zur Kamera
export function anstecker(o, text = ['DEIN BESTER', 'FREUND']) { const m = malflaeche(0.56, 0.32, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d3141f'; c.fillRect(0, 0, w, h * 0.2); c.strokeStyle = '#1c1320'; c.lineWidth = 9; c.strokeRect(4, 4, w - 8, h - 8); schreibe(c, text[0], w / 2, h * 0.42, h * 0.22, { max: w * 0.88, f: '#1c1320' }); schreibe(c, text[1], w / 2, h * 0.72, h * 0.32, { max: w * 0.88, f: '#1c1320' }); }, { leucht: 0.35 }); m.userData.male(1); o.scene.add(m); return { m, zeige(f, cam, gr = 1) { const her = new THREE.Vector3().subVectors(cam.position, f.g.position).setY(0).normalize(); m.position.copy(f.g.position).addScaledVector(her, 0.24); m.position.y += 0.86; m.quaternion.copy(cam.quaternion); m.scale.setScalar(gr); m.visible = f.g.visible; } }; }
export function plakat(b, h, zeilen, { grund = '#fffaf0', rand = '#1c1320', leucht = 0.35, px = 300 } = {}) { const m = malflaeche(b, h, (c, w, H, k) => { c.fillStyle = grund; c.fillRect(0, 0, w, H); c.strokeStyle = rand; c.lineWidth = Math.max(6, w * 0.014); c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, w - c.lineWidth, H - c.lineWidth); (typeof zeilen === 'function' ? zeilen(k) : zeilen).forEach(([s, y, g, f]) => schreibe(c, s, w / 2, H * y, H * g, { max: w * 0.88, f: f || '#1c1320' })); }, { px, leucht, doppel: true }); m.userData.male(1); return m; }
// Zaehltafel auf zwei Masten, Front nach -z
export function zaehler(o, x, z, hoch = 7) { const g = new THREE.Group(), B = new Bau(o.W); for (const k of [-2.2, 2.2]) B.rohr('metall', 0.12, 0.14, hoch, [k, hoch / 2, 0.34], { c: 0x7e8894 }); B.kasten('farbe', [6.6, 2.9, 0.2], [0, hoch + 0.6, 0.1], { c: 0x26304a }); g.add(B.fertig()); const t = plakat(6.4, 2.7, (k) => [['GEMEINSAME STUNDEN', 0.18, 0.17, '#fff'], [String(k === 1 ? '???' : k), 0.62, 0.56, '#ffd21e']], { grund: '#26304a', rand: '#ffd21e', leucht: 0.75, px: 160 }); t.rotation.y = Math.PI; t.position.set(0, hoch + 0.6, -0.02); g.add(t); g.position.set(x, 0, z); o.scene.add(g); return { g, setze: (k) => t.userData.male(k) }; }
export function karton(W, b = 0.6, h = 0.45, t = 0.5) { const B = new Bau(W); B.kasten('farbe', [b, h, t], [0, h / 2, 0], { c: 0xd2a066 }); B.kasten('farbe', [b * 1.01, 0.02, 0.09], [0, h, 0], { c: 0xf0dca8 }); B.kasten('farbe', [0.09, h * 0.4, t * 1.01], [0, h * 0.82, 0], { c: 0xf0dca8 }); return B.fertig(); }
export function leiterbau(W, h = 2.6) { const B = new Bau(W); for (const k of [-0.24, 0.24]) B.stange('farbe', 0.035, [k, 0, 0], [k, h, 0], { c: 0xe8b05a }); for (let y = 0.3; y < h; y += 0.32) B.stange('farbe', 0.025, [-0.24, y, 0], [0.24, y, 0], { c: 0xe8b05a }); return B.fertig(); }
export function balken(W, c) { const B = new Bau(W); B.kasten('farbe', [0.62, 1, 0.42], [0, 0.5, 0], { c }); return B.fertig(); }
export function sitzbank(W, b) { const B = new Bau(W); B.kasten('farbe', [b, 0.07, 0.42], [0, 0.44, 0], { c: 0xc98a4a }); for (const k of [-1, 1]) B.kasten('farbe', [0.09, 0.42, 0.36], [k * (b / 2 - 0.2), 0.21, 0], { c: 0x3a3f4a }); return B.fertig(); }
export function becher(W, n = 90) { const B = new Bau(W), Z = rng(4); for (let i = 0; i < n; i++) { const l = Z() < 0.6, x = -5.6 + Z() * 11.4, z = 8.3 + Z() * 6.6; B.rohr('farbe', 0.06, 0.045, 0.13, [x, l ? 0.12 : 0.13, z], { c: i % 3 ? 0xe5432f : 0xffffff, r: l ? [Math.PI / 2, 0, Z() * 6] : [0, 0, 0], n: 14 }); } return B.fertig(); }
// Kuh, etwa 2.3 m lang, schaut nach +x. .userData.lauf(phase) bewegt die Beine
export function kuh(W) {
  const g = new THREE.Group(), id = newId(), B = new Bau(W), w = 0xfbf6ee, s = 0x2a2430, r = 0xf2a6a8; B.geo('farbe', new THREE.SphereGeometry(0.5, 26, 18), { p: [0, 1.12, 0], s: [1.75, 0.92, 0.82], c: w, id }); B.geo('farbe', new THREE.SphereGeometry(0.28, 18, 12), { p: [0.92, 1.36, 0], s: [1.2, 1, 0.8], c: w, id });
  for (const [x, y, z, q] of [[-0.35, 1.32, 0.3, 0.26], [0.35, 1.16, 0.33, 0.22], [-0.1, 1.38, -0.28, 0.3], [0.45, 1.3, -0.26, 0.2], [-0.72, 1.06, 0.16, 0.2]]) B.geo('farbe', new THREE.SphereGeometry(q, 14, 10), { p: [x, y, z], s: [1.2, 0.8, 0.45], c: s });
  B.geo('farbe', new THREE.SphereGeometry(0.26, 20, 14), { p: [1.26, 1.62, 0], s: [1.15, 0.95, 0.85], c: w, id }); B.geo('farbe', new THREE.SphereGeometry(0.17, 16, 12), { p: [1.5, 1.5, 0], s: [0.9, 0.8, 1.05], c: r }); for (const k of [-1, 1]) { B.geo('farbe', new THREE.SphereGeometry(0.1, 12, 8), { p: [1.14, 1.76, k * 0.27], s: [0.5, 0.6, 1.4], c: s }); B.geo('farbe', new THREE.ConeGeometry(0.045, 0.2, 10), { p: [1.18, 1.92, k * 0.13], r: [k * 0.4, 0, 0], c: 0xd8c8a0 }); B.geo('farbe', new THREE.SphereGeometry(0.07, 12, 10), { p: [1.42, 1.7, k * 0.13], c: 0xffffff }); B.geo('farbe', new THREE.SphereGeometry(0.034, 10, 8), { p: [1.475, 1.7, k * 0.15], c: s }); B.geo('farbe', new THREE.SphereGeometry(0.025, 8, 6), { p: [1.63, 1.53, k * 0.07], c: 0x9a4a5a }); }
  B.geo('farbe', new THREE.SphereGeometry(0.2, 14, 10), { p: [-0.35, 0.74, 0], s: [1, 0.7, 0.9], c: r }); B.stange('farbe', 0.025, [-0.86, 1.3, 0], [-1.08, 0.75, 0.05], { c: w }); B.geo('farbe', new THREE.SphereGeometry(0.07, 10, 8), { p: [-1.09, 0.7, 0.05], c: s }); B.rohr('metall', 0.07, 0.09, 0.13, [1.06, 1.12, 0], { c: 0xffc21e }); g.add(B.fertig());
  const L = [[0.55, 0.22], [0.55, -0.22], [-0.55, 0.22], [-0.55, -0.22]].map(([x, z]) => { const b = new Bau(W); b.rohr('farbe', 0.095, 0.075, 0.8, [0, -0.4, 0], { c: w }); b.rohr('farbe', 0.085, 0.09, 0.13, [0, -0.8, 0], { c: s }); const q = b.fertig(); q.position.set(x, 0.87, z); g.add(q); return q; });
  g.userData.lauf = (p) => L.forEach((b, i) => { b.rotation.z = 0.5 * Math.sin(p * 6.283 + (i === 0 || i === 3 ? 0 : Math.PI)); }); return g;
}

import { effekt } from './effekte.js';
import { fliege } from './fahrten.js';
import { Kamera } from './folge.js';
// Kurzform einer Szene im Vorort oder in der Stadt: bau({o, li, plan, S, fig, setz}) -> (t, cam) => {...}; die Kamerafahrt steht in b.kam
export function szene(plan, id, ab, st, b) { const wo = b.stadt ? innenstadt : ort; return { id, ab, rein: { art: 'blende', dauer: 0.5 }, ...(b.rein ? { rein: b.rein } : {}), bau(R, pl, S) { const o = wo(R, st, b.welt || {}), li = licht(o, st), cam = new Kamera(34), dazu = (...x) => { o.scene.add(...x); return x[0]; }, fig = (l, x, z, y = 0.05) => { const f = new Figur(l, { licht: li }); f.g.position.set(x, y, z); o.scene.add(f.g); return f; }; const k = { o, li, S, fig, dazu, R }, z = b.bau(k), K = b.kam(S); return { scene: o.scene, look: o.look, cam, zeige(t) { fliege(cam, K, t, { wackeln: 0.006, schlag: k.schlag ? k.schlag(t) : 0 }); z(t, cam); o.zeige(t, cam); } }; } }; }
export const quatsch = (t, k, takt = 1.3) => (Math.floor(t / takt) % 2 === k ? 0.5 + 0.5 * Math.sin(t * 19) : 0);
export { effekt, Figur, LOOKS, variante };
