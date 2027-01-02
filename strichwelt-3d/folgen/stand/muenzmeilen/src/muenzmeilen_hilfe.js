// Folge "muenzmeilen": Besetzung, Kisten, Schubkarre, Geld, Papierflieger, Bank, Lager, Flugzeugkabine
import * as THREE from 'three';
import { canvasTex, newId, mesh, mat, rng } from './engine.js';
import { klemm, weich, stoss, misch, Kamera } from './folge.js';
import { fliege } from './fahrten.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { vorstadt, V, tafel, tusche, Bau } from './orte_aussen.js';
import { werkstoffe, wurf } from './aussen_bau.js';
import { raumlicht, himmelkuppel } from './innen_teile.js';
import { requisite, effekt } from './effekte.js';
import { Fahrzeug } from './fahrzeuge.js';
import { LOOKS, PASSANTEN, variante, Figur, redet, plappert } from './figur.js';
import { gelenk, gliedweg, linie, kreis, farbe as FF } from './figur_mal.js';
import { BEIN } from './figur_posen.js';
export { THREE, V, canvasTex, newId, mesh, mat, rng, klemm, weich, stoss, misch, Kamera, fliege, tafel, tusche, Bau, wurf, requisite, effekt, Fahrzeug, Figur, LOOKS, PASSANTEN, variante, redet, plappert };
export const W3 = (o) => o.getWorldPosition(new V());
const F9 = '"Libre Franklin"', TU = '#17131c';
export const schrift = (c, s, x, y, g, f, o = {}) => { c.save(); c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; let q = g; const fo = (z) => (c.font = `900 ${z}px ${F9}`); fo(q); if (o.max) { const m = c.measureText(s).width; if (m > o.max) { q *= o.max / m; fo(q); } } if (o.rand) { c.lineJoin = 'round'; c.lineWidth = q * (o.dick || 0.16); c.strokeStyle = o.rand; c.strokeText(s, x, y); } c.fillStyle = f; c.fillText(s, x, y); c.restore(); };
export const schnitte = (cam, L, t, o = { wackeln: 0.005, boden: 0.1 }) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; cam.userData.nr31 = i; fliege(cam, L[i][1], t, { ...o, ...(L[i][2] || {}) }); cam.userData.neu = cam.userData.nr !== i; cam.userData.nr = i; return i; };
export const licht = (o, mehr = {}) => ({ ton: '#ffffff', seite: -1, stufe: { sat: o.look.sat, con: o.look.con, lift: o.look.lift }, ...mehr });

// ---------- Besetzung ----------
const HAUT = '#fdf6f5', GRUEN = '#0f8a5c';
export const TIM = variante(LOOKS.dale, { haar: 'lockig', haarfarbe: '#9a5626', glanz: '#d9955a', kleidung: 'hemd', farbe: '#ff8a2b', knoepfe: 0, hose: HAUT, guertel: null, krawatte: null, brille: null, bart: null, hut: null, schuhfarbe: '#26b6c6', saat: 0.3, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'grinsen' } });
export const POST = variante(LOOKS.dale, { haar: 'kurz', haarfarbe: '#4a3328', kleidung: 'hemd', farbe: '#7db4ea', knoepfe: 3, hose: '#33457a', guertel: '#2a2230', schuhfarbe: '#2a2230', glanz: '#7a5a48', krawatte: null, brille: { art: 'sonne', farbe: '#2a2230' }, brillensitz: 'weg', bart: 'schnauzer', bartfarbe: '#4a3328', hut: { art: 'kappe', farbe: '#2f4fa0', text: 'POST' }, saat: 1.6, statur: { breit: 1.04, bauch: 0.06 }, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'zaehne' } });
export const BANKERIN = variante(LOOKS.beamtin, { haarfarbe: '#6b3a2a', farbe: '#8a2f55', hose: '#5c2236', brille: { art: 'halb', farbe: '#d8a63a' }, brillensitz: 'nase', saat: 2.2, gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } });
export const STAAT = variante(LOOKS.chef, { haar: 'grau', haarfarbe: '#dcd8dc', kleidung: 'anzug', farbe: '#2c3358', hose: '#242a48', krawatte: '#b8323a', nadel: null, brille: { art: 'rund', farbe: '#2a1c22' }, brillensitz: 'auf', saat: 0.9, statur: { breit: 1.1, bauch: 0.2 }, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' } });

// Tims Hawaiihemd: offen ueber gruenem T-Shirt mit Aufdruck; kurze Hose; alles UNTER den Armen gemalt
const BLUETEN = [[-62, -1.5], [-60, -0.9], [-62, -0.3], [-84, -1.2], [-84, -0.6], [62, -1.35], [60, -0.75], [62, -0.2], [85, -1.1], [85, -0.45]];
function timHemd(d, kurz) {
  return (c, S) => {
    const h = S.h; c.save(); c.translate(h[0], -h[1]); c.rotate(S.neig || 0);
    const X = (g, r = 0.74) => Math.sin((g * Math.PI) / 180 + d) * r, da = (g) => Math.cos((g * Math.PI) / 180 + d) > 0.12;
    // T-Shirt in der Oeffnung
    const a = X(-46), b = X(46); c.beginPath(); c.moveTo(X(-24, 0.5), -2.02); c.lineTo(a, -1.5); c.lineTo(a - 0.02, -0.02); c.lineTo(b + 0.02, -0.02); c.lineTo(b, -1.5); c.lineTo(X(24, 0.5), -2.02); c.closePath(); c.fillStyle = FF(GRUEN); c.fill(); c.lineWidth = 0.045; c.strokeStyle = TU; c.lineJoin = 'round'; c.stroke();
    // Blueten
    for (let i = 0; i < BLUETEN.length; i++) { const [g, y] = BLUETEN[i]; if (!da(g)) continue; const x = X(g, 0.72), k = Math.max(0.35, Math.cos((g * Math.PI) / 180 + d)); c.save(); c.translate(x, y); c.scale(k, 1); for (let j = 0; j < 5; j++) { const w = j * 1.2566 + i; c.beginPath(); c.arc(Math.cos(w) * 0.085, Math.sin(w) * 0.085, 0.066, 0, 7); c.fillStyle = FF(i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffe14a' : '#e8336d'); c.fill(); } c.beginPath(); c.arc(0, 0, 0.045, 0, 7); c.fillStyle = FF('#7a2a12'); c.fill(); c.restore(); }
    // Aufdruck
    c.translate(X(0), -1.02); c.scale(0.01 * Math.max(0.3, Math.cos(d)), 0.01); schrift(c, '@tradinggoat22', 0, -26, 20, FF('#ffffff'), { max: 97 }); schrift(c, '22', 0, 14, 54, FF('#ffffff')); c.restore();
    if (kurz) for (const k of ['l', 'r']) { const H = [S['b' + k][0], S['b' + k][1]], e = [S['f' + k][0], S['f' + k][1] + 0.075], K = gelenk(H, e, Math.max(BEIN, 0.1), S['k' + k]), Q = gliedweg([H[0], -H[1]], [K[0], -K[1]], [e[0], -e[1]], 0.34), A = Q.slice(0, Math.max(3, Math.ceil(Q.length * 0.5))); linie(c, A, 0.46); linie(c, A, 0.36, '#3f6fd0'); }
  };
}
// mit Kleidung verheiratet, damit sie in jeder Einstellung gleich aussieht
export function tim(li) { const f = new Figur({ ...TIM }, { licht: li }), z = f.zeige.bind(f); f.zeige = (p = {}, cam, t) => { const k = p.koerper ?? 0; return z({ ...p, koerper: k, gurt: timHemd(k * 1.05, p.kurz !== false) }, cam, t); }; return f; }
export const post = (li) => new Figur({ ...POST }, { licht: li });

// ---------- Kiste: Pappkiste mit Band, Aufdruck und Muenzzeichen (Ursprung unten Mitte) ----------
export const KB = 0.44, KH = 0.3, KT = 0.34;
let KM = null, KG = null, KGo = null;
const kistenBild = () => canvasTex(1024, 512, (c) => {
  const B = 512; c.fillStyle = '#d99a55'; c.fillRect(0, 0, 1024, 512); for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? 'rgba(120,70,25,.10)' : 'rgba(255,225,170,.12)'; c.fillRect(0, i * 8.6, 1024, 3); }
  // Vorderseite links
  c.fillStyle = '#b87838'; c.fillRect(0, 0, B, 20); c.fillRect(0, 492, B, 20); c.fillStyle = '#f0c98a'; c.fillRect(206, 0, 100, 150); c.fillStyle = '#fff6df'; c.beginPath(); c.roundRect(34, 170, 444, 292, 26); c.fill(); c.lineWidth = 12; c.strokeStyle = '#7a4317'; c.stroke();
  c.beginPath(); c.arc(256, 262, 74, 0, 7); c.fillStyle = '#ffc62e'; c.fill(); c.lineWidth = 10; c.strokeStyle = '#7a4317'; c.stroke(); schrift(c, '1 $', 256, 266, 84, '#7a4317'); schrift(c, '1.000 MÜNZEN', 256, 404, 74, '#7a4317', { max: 410 });
  // Deckel und Seiten rechts
  c.fillStyle = '#e6ad68'; c.fillRect(512, 0, 512, 512); c.fillStyle = '#f0c98a'; c.fillRect(718, 0, 100, 512); c.strokeStyle = '#a8692c'; c.lineWidth = 7; c.beginPath(); c.moveTo(768, 0); c.lineTo(768, 512); c.stroke();
});
const uvKiste = (g) => { const u = g.attributes.uv; for (let i = 0; i < 24; i++) { const f = Math.floor(i / 4); u.setX(i, u.getX(i) * 0.5 + (f === 4 || f === 5 ? 0 : 0.5)); } return g; };
export function kistenStoff() { KM = mat(0xffffff, { map: kistenBild(), roughness: 0.85 }); KG = uvKiste(new THREE.BoxGeometry(KB, KH, KT)).translate(0, KH / 2, 0); return KM; }
export const kiste = () => mesh(KG, KM, { oid: newId() });
// Muenze mit $-Zeichen
let MM = null, MG = null; export const MGELB = 0xffc02a;
export const muenzenStoff = () => { const t = canvasTex(128, 128, (c) => { c.fillStyle = '#ffc62e'; c.fillRect(0, 0, 128, 128); c.lineWidth = 8; c.strokeStyle = '#b87410'; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); schrift(c, '$', 64, 68, 84, '#9a5a08'); }); MM = [mat(0xe09a18, { roughness: 0.35, metalness: 0.25 }), mat(0xffffff, { map: t, roughness: 0.35, metalness: 0.1, emissive: 0xffa800, emissiveIntensity: 0.12 })]; MM.push(MM[1]); MG = new THREE.CylinderGeometry(0.034, 0.034, 0.008, 22); };
export const muenze = (s = 1) => { const m = mesh(MG, MM, { oid: newId() }); m.scale.setScalar(s); return m; };
// offene Kiste mit Muenzberg
export function offen(W) {
  const g = new THREE.Group(), B = new Bau(W), c = 0xd99a55, d = 0.016, id = newId(); B.kasten('farbe', [KB, d, KT], [0, d / 2, 0], { c, id }); for (const s of [-1, 1]) { B.kasten('farbe', [d, KH, KT], [s * (KB - d) / 2, KH / 2, 0], { c: 0xc98a48, id }); B.kasten('farbe', [KB, KH, d], [0, KH / 2, s * (KT - d) / 2], { c, id }); }
  B.kasten('farbe', [KB, 0.16, 0.01], [0, KH + 0.035, KT / 2 + 0.07], { c: 0xe6ad68, r: [1.15, 0, 0] }); B.kasten('farbe', [KB, 0.16, 0.01], [0, KH + 0.06, -KT / 2 - 0.05], { c: 0xe6ad68, r: [-0.7, 0, 0] }); for (const s of [-1, 1]) B.kasten('farbe', [0.14, 0.01, KT], [s * (KB / 2 + 0.05), KH + 0.04, 0], { c: 0xe6ad68, r: [0, 0, s * 0.75] }); g.add(B.fertig());
  const v = new THREE.Mesh(new THREE.PlaneGeometry(KB * 0.98, KH * 0.98), mat(0xffffff, { map: vorn(), roughness: 0.85 })); v.position.set(0, KH / 2, KT / 2 + 0.003); v.userData.oid = id; v.receiveShadow = true; g.add(v);
  const Z = rng(7), n = []; for (let i = 0; i < 90; i++) { const r = Math.sqrt(Z()), w = Z() * 6.283, x = Math.cos(w) * r * 0.19, z = Math.sin(w) * r * 0.14, m = muenze(); m.position.set(x, KH - 0.05 + 0.1 * (1 - r * r) + Z() * 0.012, z); m.rotation.set((Z() - 0.5) * 1.3, Z() * 6, (Z() - 0.5) * 1.3); g.add(m); n.push(m); } const f = mesh(new THREE.BoxGeometry(KB - 0.04, 0.02, KT - 0.04), mat(0xe09a18), { oid: newId(), p: [0, KH - 0.07, 0] }); g.add(f); g.userData.m = n; return g;
}
const vorn = () => { const t = kistenBild(); t.repeat.set(0.5, 1); return t; };
// Stapel: P = [[x,y,z,drehung, ab], ...] jede Kiste faellt kurz vor ab herunter und federt
export class Stapel {
  constructor(sc, P, fall = 0.5) { this.L = P.map((p) => { const k = kiste(); k.position.set(p[0], p[1], p[2]); k.rotation.y = p[3] || 0; sc.add(k); return { k, p, ab: p[4] ?? -1e9 }; }); this.fall = fall; }
  zeige(t) { for (const { k, p, ab } of this.L) { const s = t - ab; k.visible = s > -0.16; if (!k.visible) continue; k.position.y = p[1] + (s < 0 ? this.fall * (1 - ((s + 0.16) / 0.16) ** 2) : 0); const f = s > 0 && s < 0.4 ? Math.sin(s * 22) * Math.exp(-s * 11) * 0.12 : 0; k.scale.set(1 + f * 0.5, 1 - f, 1 + f * 0.5); } }
}
// Wand aus Kisten: nx breit, ny hoch, leicht versetzt
export function wand(x, y, z, nx, ny, { ab = () => -1e9, seed = 3, r = 0, luecke = 0 } = {}) { const Z = rng(seed), P = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx - (j % 2 ? luecke : 0); i++) P.push([x + (i - (nx - 1) / 2) * (KB + 0.03) + (Z() - 0.5) * 0.05 + (j % 2 ? 0.07 : 0), y + j * KH, z + (Z() - 0.5) * 0.06, r + (Z() - 0.5) * 0.16, ab(i, j)]); return P; }
// ---------- Schubkarre: faehrt nach +x, Ursprung am Boden unter dem Rad-Schwerpunkt. Tafel mit Wasserzeichen beidseitig
export function karre(W) {
  const g = new THREE.Group(), k = new THREE.Group(), B = new Bau(W); g.add(k); const gr = 0x1f9a62;
  B.kasten('glanz', [1.16, 0.03, 0.62], [0, 0.42, 0], { c: gr }); for (const s of [-1, 1]) B.kasten('glanz', [1.2, 0.3, 0.03], [0, 0.57, s * 0.32], { c: gr, r: [s * 0.1, 0, 0] }); B.kasten('glanz', [0.03, 0.3, 0.64], [0.59, 0.57, 0], { c: gr, r: [0, 0, -0.16] }); B.kasten('glanz', [0.03, 0.2, 0.64], [-0.59, 0.52, 0], { c: gr, r: [0, 0, 0.16] });
  for (const s of [-1, 1]) { B.stange('farbe', 0.024, [0.78, 0.26, s * 0.1], [-0.5, 0.39, s * 0.27], { c: 0xb98046 }); B.stange('farbe', 0.024, [-0.5, 0.39, s * 0.27], [-1.1, 0.72, s * 0.29], { c: 0xb98046 }); B.stange('farbe', 0.032, [-0.98, 0.655, s * 0.288], [-1.14, 0.742, s * 0.29], { c: 0x24222a }); B.stange('metall', 0.02, [-0.42, 0.4, s * 0.25], [-0.46, 0.03, s * 0.27], { c: 0x8d96a4 }); }
  k.add(B.fertig()); for (const s of [1, -1]) { const t = tafel(0.86, 0.26, (c, w, h) => { c.fillStyle = '#fff6df'; c.fillRect(0, 0, w, h); schrift(c, '@tradinggoat22', w * 0.36, h * 0.52, h * 0.5, '#0c6b46', { max: w * 0.62 }); schrift(c, '22', w * 0.84, h * 0.53, h * 0.82, '#0c6b46', { max: w * 0.27 }); }, { px: 900, leucht: 0.2 }); t.position.set(0, 0.575, s * 0.343); t.rotation.set(-0.1, s < 0 ? Math.PI : 0, 0); if (s < 0) t.rotation.set(0.1, Math.PI, 0); k.add(t); }
  const r = new THREE.Group(), R = new Bau(W); R.geo('farbe', new THREE.TorusGeometry(0.16, 0.055, 12, 28), { c: 0x24222a }); R.rohr('metall', 0.05, 0.05, 0.14, [0, 0, 0], { c: 0xd9dee6, r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) R.kasten('farbe', [0.28, 0.03, 0.03], [0, 0, 0], { c: 0xe0452a, r: [0, 0, i * 1.047] }); r.add(R.fertig()); r.position.set(0.8, 0.215, 0); k.add(r);
  const P = (x, y, z) => { const q = new THREE.Object3D(); q.position.set(x, y, z); k.add(q); return q; }; const gl = P(-1.08, 0.71, 0.29), gr2 = P(-1.08, 0.71, -0.29), last = P(0, 0.435, 0);
  return { g, k, gv: gl, gh: gr2, last, zeige(x, z, dreh, weg, t, kipp = 0.12, y = 0) { g.position.set(x, y, z); g.rotation.y = dreh; r.rotation.z = -weg / 0.21; k.rotation.z = -kipp * 1; k.position.set(0.8 - 0.8 * Math.cos(kipp) - 0.215 * Math.sin(kipp) * 0, 0.8 * Math.sin(kipp) + 0.006 * Math.abs(Math.sin(weg * 9)), 0); g.updateMatrixWorld(true); } };
}
// ---------- Papierflieger ----------
const fliegerForm = () => { const g = new THREE.BufferGeometry(), P = [[0.16, 0, 0], [-0.12, 0.02, -0.1], [-0.12, 0, 0], [0.16, 0, 0], [-0.12, 0, 0], [-0.12, 0.02, 0.1], [0.16, 0, 0], [-0.12, -0.055, 0], [-0.12, 0, 0]].flat(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
export class Flieger { // n Stueck aus ort(t) ab t0..t1
  constructor(sc, { ort, t0, t1, n = 26, seed = 5, breit = 1, hin = [0, 1.4, 1], skala = 1 }) { const Z = rng(seed), G = fliegerForm(), F = [0xffffff, 0xffe27a, 0x9fdcff, 0xffb0c8]; this.ort = ort; this.L = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: F[i % 4], side: THREE.DoubleSide, roughness: 0.8, emissive: F[i % 4], emissiveIntensity: 0.3 })); m.userData.oid = newId(); m.castShadow = true; m.frustumCulled = false; sc.add(m); return { m, t: t0 + (t1 - t0) * (i / n), v: [hin[0] + (Z() - 0.5) * 2.2 * breit, hin[1] * (0.6 + 0.7 * Z()), hin[2] * (0.3 + 1.1 * Z())], w: Z() * 6.28, r: 0.25 + Z() * 0.5, f: 2 + Z() * 2.5, s: skala * (0.75 + Z() * 0.6) }; }); }
  zeige(t) { const P = (e, s) => { const o = this.ort(e.t), u = s / (1 + 0.35 * s); return new V(o.x + e.v[0] * u * Math.min(1, s * 1.1) + e.r * (Math.sin(e.w + s * e.f) - Math.sin(e.w)) * Math.min(1, s), o.y + e.v[1] * u + 0.16 * Math.sin(s * e.f * 1.3 + e.w) * Math.min(1, s), o.z + e.v[2] * u + e.r * 0.7 * (Math.cos(e.w + s * e.f) - Math.cos(e.w)) * Math.min(1, s)); }; for (const e of this.L) { const s = t - e.t; e.m.visible = s > 0; if (s <= 0) continue; const a = P(e, s), b = P(e, s + 0.04).sub(a).normalize(); e.m.position.copy(a); e.m.quaternion.setFromUnitVectors(new V(1, 0, 0), b); e.m.rotateX(0.7 * Math.sin(s * e.f + e.w)); e.m.scale.setScalar(e.s * Math.min(1, s * 6)); } }
}
// Kreditkarte fuer die Hand (in cm) ohne Marke
export const KARTE = (c) => { c.save(); c.translate(0, -7); c.rotate(-0.12); c.beginPath(); c.roundRect(-10.5, -7, 21, 13.5, 1.8); c.fillStyle = '#2440c8'; c.fill(); c.lineWidth = 0.9; c.strokeStyle = TU; c.stroke(); c.fillStyle = '#ffcf3a'; c.beginPath(); c.roundRect(-8, -3.4, 4.6, 3.6, 0.7); c.fill(); c.lineWidth = 0.4; c.stroke(); c.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) c.fillRect(-8 + i * 4.2, 2.2, 3.1, 1.2); c.beginPath(); c.moveTo(8.5, -5); c.lineTo(1, -2.4); c.lineTo(3.4, -1.3); c.lineTo(4.2, 1); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); c.restore(); };
// Knack-Zeichen (Zacken) hinter dem Ruecken: gezeichnete Blitze als Netz
export function zacken(sc, n = 6, weit = 4.4) { const M = new THREE.MeshBasicMaterial({ color: 0xffe14a, side: THREE.DoubleSide }), R = new THREE.MeshBasicMaterial({ color: 0x17131c, side: THREE.DoubleSide }), s = new THREE.Shape([[0, 0], [0.05, 0.12], [0.015, 0.11], [0.045, 0.25], [-0.05, 0.09], [-0.01, 0.1], [-0.04, 0]].map((p) => new THREE.Vector2(...p))), G = new THREE.ShapeGeometry(s), g = new THREE.Group(); for (let i = 0; i < n; i++) { const q = new THREE.Group(), a = new THREE.Mesh(G, M), b = new THREE.Mesh(G, R); b.scale.set(1.45, 1.22, 1); b.position.set(0, -0.022, -0.004); q.add(b, a); a.userData.kind = b.userData.kind = 'noink'; const w = ((i - (n - 1) / 2) / n) * weit; q.rotation.z = -w; q.userData.w = w; g.add(q); } sc.add(g);
  return (p, t, t0, cam, d = 0.5, k = 1, dreh = 0) => { const u = (t - t0) / d; g.visible = u > 0 && u < 1; if (!g.visible) return; g.position.copy(p); g.quaternion.copy(cam.quaternion); g.rotateZ(dreh); for (const q of g.children) { const r = 0.1 + 0.16 * weich(0, 0.35, u); q.position.set(Math.sin(q.userData.w) * r * k, Math.cos(q.userData.w) * r * k, 0); q.scale.setScalar(k * (u < 0.55 ? 1 : (1 - u) / 0.45)); } }; }

// ---------- Strasse ----------
export function strasse(R, { autos = false } = {}) {
  const o = vorstadt(R, { stimmung: 'tag', schatten: 22 }); fernwelt(o, { ort: 'vorstadt' }); leben(o, { ort: 'vorstadt', dichte: 0.55, autos: 0, raeder: 0, sperre: [[-14, 16, -7.9, 20]] }); o.punkte.schildKlein.zeige(false); kistenStoff(); muenzenStoff();
  { const B = new Bau(o.W); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) B.kasten('farbe', [0.86, GY, 0.64], [-0.1 + i * 0.89, GY / 2, 12.0 + j * 0.67], { c: (i + j) % 2 ? 0xd9d2c6 : 0xcac3b8 }); o.scene.add(B.fertig()); } return o; // Gehwegplatten im Rasen, damit Fuesse und Kisten ueber den Halmen stehen
}
export const GY = 0.17;
export const EY = 0.34; // Verandaboden
export function wagen(o, x = 3.4, z = 3.35) { const a = new Fahrzeug('lieferwagen', { farbe: 0xf4f1ea, text: 'PAKETE', schild: 'KISTE 1' }); a.g.position.set(x, 0, z); o.scene.add(a.g); return a; }
// Gartenfahne mit Wasserzeichen
export function fahne(o, x, z, dreh = 0) { const g = new THREE.Group(), B = new Bau(o.W); B.stange('farbe', 0.022, [0, 0, 0], [0, 1.75, 0], { c: 0xf2efe6 }); B.stange('farbe', 0.016, [0, 1.68, 0], [0.8, 1.68, 0], { c: 0xf2efe6 }); g.add(B.fertig()); const t = tafel(0.74, 0.92, (c, w, h) => { c.fillStyle = GRUEN; c.fillRect(0, 0, w, h); schrift(c, '@tradinggoat22', w / 2, h * 0.2, h * 0.14, '#ffffff', { max: w * 0.86 }); schrift(c, '22', w / 2, h * 0.6, h * 0.52, '#ffe14a'); }, { px: 600, leucht: 0.15 }); t.position.set(0.42, 1.2, 0); g.add(t); g.position.set(x, 0, z); g.rotation.y = dreh; o.scene.add(g); return (time) => { t.rotation.y = 0.12 * Math.sin(time * 2.1); }; }
// Figur haelt eine Kiste vor dem Bauch: Kiste sitzt am Koerper, beide Haende an den Seitenkanten. gibt die Haende fuer die Pose zurueck
export function halte(f, k, cam, { h = 0.86, dx = 0, tiefe = 0.2, kipp = 0, dreh = 0, griff = 0.1 } = {}) {
  const p = f.g.position, d = new V(cam.position.x - p.x, 0, cam.position.z - p.z).normalize(), re = new V(d.z, 0, -d.x);
  k.position.set(p.x, p.y + h, p.z).addScaledVector(d, tiefe).addScaledVector(re, dx); k.rotation.set(0, Math.atan2(d.x, d.z) + dreh, kipp, 'YXZ'); k.scale.set(1, 1, 1); k.visible = true; k.updateMatrixWorld(true);
  return { r: { ziel: k.localToWorld(new V(KB / 2 + 0.02, griff, 0.02)), form: 'faust', vor: true }, l: { ziel: k.localToWorld(new V(-KB / 2 - 0.02, griff, 0.02)), form: 'faust', vor: true } };
}
// Haende an eine schon gestellte Kiste
export const halteNur = (k, form = 'faust') => { k.updateMatrixWorld(true); return { r: { ziel: k.localToWorld(new V(KB / 2 + 0.02, 0.16, 0.02)), form, vor: true }, l: { ziel: k.localToWorld(new V(-KB / 2 - 0.02, 0.16, 0.02)), form, vor: true } }; };
// krumm: q 0..1, s = Blickseite im Bild (-1 links, 1 rechts, 0 frontal)
export const krumm = (q, s = 0) => (s ? { neigung: s * 0.62 * q, kopfversatz: [s * 0.1 * q, -0.07 * q] } : { stoss: -0.34 * q, kopfversatz: [0, -0.1 * q] });

// ---------- Innenraeume ----------
const schildT = (b, h, s, grund, f, o = {}) => tafel(b, h, (c, w, H) => { c.fillStyle = grund; c.fillRect(0, 0, w, H); if (o.rand) { c.strokeStyle = o.rand; c.lineWidth = H * 0.05; c.strokeRect(H * 0.06, H * 0.06, w - H * 0.12, H * 0.88); } const Z = [s].flat(), n = Z.length; Z.forEach((q, i) => schrift(c, q, w / 2, H * ((i + 0.5) / n * 0.84 + 0.1), (H * 0.74) / n, f, { max: w * 0.88 })); }, { px: o.px || 500, leucht: o.leucht ?? 0.2 });
export const schildTafel = schildT;
const kacheln = (a, b) => (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * 128, j * 128, 128, 128); } c.strokeStyle = 'rgba(60,40,40,.3)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, 512); c.moveTo(0, i * 128); c.lineTo(512, i * 128); c.stroke(); } };
const boden = (sc, b, t, a, f, p = [0, 0, 0]) => sc.add(mesh(new THREE.PlaneGeometry(b, t).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, kacheln(a, f), { repeat: [b / 2.8, t / 2.8] }), roughness: 0.45, envMapIntensity: 0.6 }), { p, cast: false, oid: newId() }));
// Bank: Tresen laengs x bei z = -1, Bankfrau dahinter, Tresor an der Rueckwand
export const BT = 1.0, BZ = -1.0;
export function bank(R) {
  const scene = new THREE.Scene(), W = werkstoffe({}), look = { sat: 1.14, con: 1.07, lift: [0.01, 0.006, 0.01], vig: 0.2, expo: 1 }; scene.background = new THREE.Color(0xe8d2a8);
  raumlicht(scene, R, { sonne: [-4, 7, 6], ziel: [0, 0.6, -0.5], farbe: 0xffecd0, k: 2.1, himmel: 0xfff2e0, boden: 0xa08068, hemi: 1.7, umwelt: 0.5, weite: 6, karte: 2048 }); boden(scene, 12, 11, '#f2e4cc', '#b9cdbd', [0, 0, 1]); kistenStoff(); muenzenStoff();
  const B = new Bau(W), Z0 = -3.6, MS = 0xd9a93a; B.kasten('farbe', [12, 3.9, 0.1], [0, 1.95, Z0 - 0.05], { c: 0xe9c48a }); B.kasten('farbe', [12, 1.1, 0.06], [0, 0.55, Z0 + 0.03], { c: 0x7f9f8c }); B.kasten('farbe', [12, 0.08, 0.1], [0, 1.13, Z0 + 0.05], { c: 0xf6ead0 }); B.kasten('farbe', [12, 0.26, 0.2], [0, 3.5, Z0 + 0.1], { c: 0xf6ead0 }); for (const x of [-4.2, 4.2]) B.kasten('farbe', [0.1, 3.9, 9], [x, 1.95, 0.9], { c: 0xdfb87e });
  for (const x of [-2.9, -1.15, 2.95]) { B.rohr('glanz', 0.16, 0.14, 2.9, [x, 1.75, Z0 + 0.25], { c: 0xc98a72, n: 20 }); B.kasten('farbe', [0.44, 0.3, 0.4], [x, 0.15, Z0 + 0.25], { c: 0xf6ead0 }); B.kasten('glanz', [0.44, 0.14, 0.4], [x, 3.2, Z0 + 0.25], { c: MS }); }
  // Tresortuer
  B.in({ p: [1.0, 1.55, Z0 + 0.06] }, () => { B.geo('metall', new THREE.CylinderGeometry(0.98, 0.98, 0.16, 48).rotateX(Math.PI / 2), { p: [0, 0, 0.05], c: 0x9aa4b4 }); B.geo('metall', new THREE.TorusGeometry(0.98, 0.1, 12, 48), { p: [0, 0, 0.12], c: 0xc8cfd9 }); B.geo('glanz', new THREE.TorusGeometry(0.34, 0.035, 10, 32), { p: [0, 0, 0.24], c: MS }); for (let i = 0; i < 3; i++) B.kasten('glanz', [0.7, 0.05, 0.05], [0, 0, 0.24], { c: MS, r: [0, 0, i * 1.047] }); for (let i = 0; i < 12; i++) B.geo('metall', new THREE.SphereGeometry(0.045, 10, 8), { p: [Math.cos(i * 0.5236) * 0.8, Math.sin(i * 0.5236) * 0.8, 0.14], c: 0xe6ebf2 }); });
  // Schliessfaecher links
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { B.kasten('metall', [0.34, 0.34, 0.05], [-2.55 + i * 0.37 + 0.02, 1.4 + j * 0.37, Z0 + 0.06], { c: (i + j) % 2 ? 0xa9b4c2 : 0xbcc6d2 }); B.geo('glanz', new THREE.SphereGeometry(0.028, 8, 6), { p: [-2.45 + i * 0.37, 1.4 + j * 0.37, Z0 + 0.1], c: MS }); }
  // Tresen
  B.kasten('farbe', [6.4, 0.92, 0.6], [0.6, 0.46, BZ - 0.05], { c: 0x8a4a2a }); for (let i = 0; i < 8; i++) B.kasten('farbe', [0.62, 0.6, 0.03], [-2.2 + i * 0.78, 0.5, BZ + 0.26], { c: 0xa9602f }); B.kasten('glanz', [6.6, 0.08, 0.8], [0.6, 0.96, BZ - 0.02], { c: 0xf6ead0 }); B.kasten('farbe', [6.5, 0.12, 0.66], [0.6, 0.06, BZ], { c: 0x4f2a18 });
  for (const x of [-1.95, 2.55]) { B.rohr('glanz', 0.03, 0.03, 1.3, [x, 1.65, BZ - 0.2], { c: MS }); B.geo('glanz', new THREE.SphereGeometry(0.06, 12, 9), { p: [x, 2.32, BZ - 0.2], c: 0xf0c04a }); } B.stange('glanz', 0.03, [-1.95, 2.26, BZ - 0.2], [2.55, 2.26, BZ - 0.2], { c: MS });
  B.geo('glanz', new THREE.SphereGeometry(0.06, 16, 9, 0, 7, 0, 1.6), { p: [-0.95, 1.0, BZ + 0.15], c: 0xf0c04a }); B.rohr('farbe', 0.05, 0.05, 0.13, [1.62, 1.065, BZ + 0.1], { c: 0x2456d8 }); for (let i = 0; i < 3; i++) B.stange('farbe', 0.007, [1.62, 1.08, BZ + 0.1], [1.58 + i * 0.05, 1.27, BZ + 0.08], { c: [0xe2202e, 0x12835a, 0x24222c][i] });
  // Haengelampen, Palme
  for (const x of [-1.6, 0.6, 2.8]) { B.stange('glanz', 0.012, [x, 3.9, -1.4], [x, 2.95, -1.4], { c: MS }); B.geo('leucht', new THREE.SphereGeometry(0.14, 16, 12), { p: [x, 2.85, -1.4], c: 0xfff0c8 }); }
  B.rohr('glanz', 0.2, 0.28, 0.45, [2.75, 0.22, 0.2], { c: 0x2f6a8a, n: 20 }); for (let i = 0; i < 11; i++) { const a = i * 2.4, n = 0.4 + 0.35 * ((i * 7) % 5) / 5; B.in({ p: [2.75, 0.6, 0.2], r: [0, a, n] }, () => B.geo('farbe', new THREE.SphereGeometry(0.5, 10, 6), { p: [0.4, 0.12, 0], s: [0.95, 0.04, 0.2], c: i % 2 ? 0x3f8a4a : 0x5aa85a })); }
  scene.add(B.fertig()); const s = schildT(1.7, 0.36, 'EINZAHLUNG', '#12835a', '#fff6dc', { rand: '#f2c84a' }); s.position.set(0.3, 2.5, BZ - 0.18); scene.add(s); const q = new Bau(W); q.kasten('glanz', [1.78, 0.44, 0.04], [0.3, 2.5, BZ - 0.215], { c: MS }); scene.add(q.fertig());
  return { scene, look, W, zeige() {} };
}
// Staatslager: Regale voller Kisten, Foerderband kommt aus dem Tor, Rolltor mit Schild
export const TOR = [0.35, 1.7, 2.5]; // Mitte x, Breite, Hoehe
export function lager(R) {
  const scene = new THREE.Scene(), W = werkstoffe({}), look = { sat: 1.12, con: 1.08, lift: [0.004, 0.004, 0.02], vig: 0.25, expo: 1 }; scene.background = new THREE.Color(0x3a4a66);
  raumlicht(scene, R, { sonne: [-4, 8, 5], ziel: [0, 0.6, -0.5], farbe: 0xfff0d8, k: 2.0, himmel: 0xd8e4ff, boden: 0x77706c, hemi: 1.4, umwelt: 0.45, weite: 6.5, karte: 2048 }); boden(scene, 14, 12, '#aeb4bd', '#9ea5b0', [0, 0, 1]); kistenStoff(); muenzenStoff();
  const B = new Bau(W), Z0 = -3.2, [tx, tb, th] = TOR, wc = 0x6e8fae; const l = -7, r = 7; B.kasten('farbe', [tx - tb / 2 - l, 4.6, 0.2], [(l + tx - tb / 2) / 2, 2.3, Z0 - 0.1], { c: wc }); B.kasten('farbe', [r - tx - tb / 2, 4.6, 0.2], [(r + tx + tb / 2) / 2, 2.3, Z0 - 0.1], { c: wc }); B.kasten('farbe', [tb, 4.6 - th, 0.2], [tx, (4.6 + th) / 2, Z0 - 0.1], { c: wc });
  for (const s of [-1, 1]) B.kasten('metall', [0.12, th + 0.1, 0.14], [tx + s * (tb / 2 + 0.05), th / 2, Z0 + 0.05], { c: 0xf2b632 }); B.kasten('metall', [tb + 0.34, 0.34, 0.36], [tx, th + 0.17, Z0 + 0.14], { c: 0x8d96a4 }); for (let i = 0; i < 5; i++) B.kasten('farbe', [0.13, 0.13, 0.15], [tx - tb / 2 - 0.05, 0.3 + i * 0.5, Z0 + 0.052], { c: 0x24222c }), B.kasten('farbe', [0.13, 0.13, 0.15], [tx + tb / 2 + 0.05, 0.3 + i * 0.5, Z0 + 0.052], { c: 0x24222c });
  // Himmel hinter dem Tor
  const h = tafel(4, 4, (c, w, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3d9bea'); g.addColorStop(1, '#dff1fb'); c.fillStyle = g; c.fillRect(0, 0, w, H); c.fillStyle = '#7bb55c'; c.fillRect(0, H * 0.72, w, H); c.fillStyle = '#8d8a92'; c.fillRect(0, H * 0.84, w, H); c.fillStyle = '#fff'; for (const [x, y, k] of [[0.3, 0.45, 60], [0.38, 0.43, 80], [0.46, 0.46, 55]]) { c.beginPath(); c.arc(w * x, H * y, k, 0, 7); c.fill(); } }, { leucht: 0.9 }); h.position.set(tx, 1.9, Z0 - 1.6); scene.add(h);
  // Regale
  for (const [x0, n] of [[-4.0, 5], [2.3, 5]]) { for (const y of [0.1, 1.15, 2.2, 3.25]) B.kasten('metall', [n * 0.5 + 0.1, 0.07, 0.6], [x0 + n * 0.25, y, Z0 + 0.5], { c: 0xe8743a }); for (const x of [x0 - 0.03, x0 + n * 0.5 + 0.03]) for (const z of [Z0 + 0.22, Z0 + 0.78]) B.kasten('metall', [0.07, 4.1, 0.07], [x, 2.05, z], { c: 0x2f5fb0 }); }
  // Foerderband aus dem Tor nach vorn
  B.kasten('farbe', [0.72, 0.1, 5.2], [tx, 0.56, Z0 + 2.75], { c: 0x2a2c34 }); B.kasten('farbe', [0.72, 0.1, 1.5], [tx, 0.56, Z0 - 0.78], { c: 0x2a2c34 }); for (const s of [-1, 1]) { B.kasten('metall', [0.07, 0.17, 5.2], [tx + s * 0.39, 0.57, Z0 + 2.75], { c: 0xc2c9d4 }); for (let i = 0; i < 4; i++) B.kasten('metall', [0.07, 0.5, 0.07], [tx + s * 0.36, 0.25, Z0 + 0.4 + i * 1.35], { c: 0x8d96a4 }); }
  for (const x of [-2.6, 0.35, 3.2]) { B.stange('metall', 0.014, [x, 4.6, -1], [x, 3.55, -1], { c: 0x24222c }); B.geo('metall', new THREE.ConeGeometry(0.3, 0.24, 20, 1, true), { p: [x, 3.5, -1], c: 0x2f6a5a }); B.geo('leucht', new THREE.SphereGeometry(0.1, 12, 9), { p: [x, 3.4, -1], c: 0xfff0c8 }); }
  scene.add(B.fertig()); const S = new Stapel(scene, [-4.0, 2.3].flatMap((x0) => [0.135, 1.185, 2.235].flatMap((y) => [0, 1, 2, 3, 4].flatMap((i) => [[x0 + 0.25 + i * 0.5, y, Z0 + 0.5, 0.04 * ((i * 7) % 3 - 1)], ...((i * 5 + y * 3) % 3 < 1.9 ? [[x0 + 0.27 + i * 0.5, y + KH, Z0 + 0.48, 0.05 * ((i * 5) % 3 - 1)]] : [])])))); S.zeige(0);
  const s = schildT(2.3, 0.46, 'STAATLICHES MÜNZLAGER', '#22305c', '#fff6dc', { rand: '#f2c84a' }); s.position.set(tx, 3.2, Z0 + 0.34); scene.add(s);
  // Rippen des Bandes, Rolltor
  const rp = Array.from({ length: 16 }, () => { const m = mesh(new THREE.BoxGeometry(0.68, 0.012, 0.05), mat(0x565a68), { oid: newId(), cast: false }); scene.add(m); return m; });
  const tor = new THREE.Group(), lam = Array.from({ length: 13 }, (_, i) => { const m = mesh(new THREE.BoxGeometry(tb, 0.19, i ? 0.06 + (i % 2) * 0.02 : 0.12), mat(i ? (i % 2 ? 0xb9c2cf : 0xa4aebc) : 0xe0452a, { roughness: 0.4, metalness: 0.2 }), { oid: newId(), p: [0, 0.1 + i * 0.195, 0] }); tor.add(m); return m; });
  const sl = schildT(1.5, 0.98, ['SCHLUSS', '2011'], '#e2202e', '#ffffff', { rand: '#ffffff', leucht: 0.3, px: 700 }); sl.position.set(0, 1.62, 0.11); tor.add(sl); tor.position.set(tx, 0, Z0 + 0.08); scene.add(tor);
  // zu: 0 offen .. 1 geschlossen; band: Weg in m
  return { scene, look, W, tor, schild: sl, zeige() {}, stelle(zu, band) { tor.position.y = (1 - zu) * (th + 0.1); tor.visible = zu > 0.02; rp.forEach((m, i) => { m.position.set(tx, 0.615, Z0 + 0.18 + ((i * 0.325 + band) % 5.1)); }); lam.forEach((m, i) => (m.visible = 0.1 + i * 0.195 + tor.position.y < th + 0.12)); sl.visible = zu > 0.85; } };
}
// Flugzeugkabine: Fensterwand links (x = -0.98), Sitzreihe bei z = 0, Blick von vorn
export const SITZ = 0.46, TX = -0.5, PX = 0.5;
export function kabine(R) {
  const scene = new THREE.Scene(), W = werkstoffe({}), look = { sat: 1.15, con: 1.06, lift: [0.006, 0.008, 0.02], vig: 0.18, expo: 1 }; scene.background = new THREE.Color(0x8fd0f2);
  raumlicht(scene, R, { sonne: [-6, 4.5, 5], ziel: [0, 0.8, 0], farbe: 0xfff0d2, k: 2.2, himmel: 0xeaf6ff, boden: 0x8a8078, hemi: 1.75, umwelt: 0.5, weite: 4, karte: 2048 }); kistenStoff(); muenzenStoff();
  const B = new Bau(W), xw = -1.12, WB = 0.6, FZ = [-2.5, -1.4, -0.36, 0.6, 1.55], FY = 1.38, wc = 0xf3efe6;
  { const s = new THREE.Shape([[-4.2, 0], [3.4, 0], [3.4, 2.15], [-4.2, 2.15]].map((p) => new THREE.Vector2(...p))); for (const z of FZ) { const p = new THREE.Path(), b = WB / 2, h = 0.39; p.absellipse(z, FY, b, h, 0, Math.PI * 2, true); s.holes.push(p); } B.geo('leucht', new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false, curveSegments: 40 }), { p: [xw, 0, 0], r: [0, -Math.PI / 2, 0], c: 0xe9e5dd }); for (const z of FZ) B.in({ p: [xw + 0.005, FY, z], r: [0, Math.PI / 2, 0] }, () => B.geo('farbe', new THREE.TorusGeometry(1, 0.1, 10, 40), { s: [WB / 2 + 0.02, 0.41, 0.35], c: 0xd5dae2 })); }
  B.kasten('farbe', [0.05, 0.1, 8], [xw + 0.03, 0.9, -0.5], { c: 0x2fa7b8 }); B.kasten('farbe', [6, 0.04, 9], [1.9, -0.02, -0.5], { c: 0x3f5f8f }); B.kasten('farbe', [0.7, 0.02, 9], [1.55, 0.01, -0.5], { c: 0x5a7fb5 });
  // Gepaeckfaecher, Decke
  B.kasten('leucht', [6, 0.08, 9], [1.9, 2.5, -0.5], { c: 0xdcd8d2 }); B.kasten('farbe', [7, 2.6, 0.1], [1.9, 1.25, -3.75], { c: 0xe9e4da }); B.kasten('farbe', [0.9, 1.95, 0.06], [1.55, 0.98, -3.66], { c: 0x2fa7b8 }); for (let i = 0; i < 6; i++) B.rohr('farbe', 0.07, 0.06, 1.9, [1.18 + i * 0.148, 0.98, -3.62], { c: i % 2 ? 0x38b8ca : 0x2a97a7 }); B.kasten('leucht', [0.5, 0.2, 0.04], [1.55, 2.14, -3.66], { c: 0x35c06a }); for (let i = 0; i < 6; i++) { const z = -4 + i * 1.3; B.kasten('leucht', [0.9, 0.42, 1.24], [-0.7, 2.27, z], { c: 0xf2efe8, r: [0, 0, 0.12] }); B.kasten('farbe', [0.03, 0.05, 0.26], [-0.25, 2.12, z], { c: 0x8d96a4 }); } B.kasten('leucht', [0.1, 0.03, 9], [-0.12, 2.08, -0.5], { c: 0xfff4d8 }); B.kasten('farbe', [0.1, 2.5, 9], [3.9, 1.25, -0.5], { c: wc });
  // Sitze
  const sitz = (x, z, c) => B.in({ p: [x, 0, z] }, () => { B.kasten('farbe', [0.8, 0.17, 0.46], [0, SITZ - 0.085, -0.03], { c }); B.kasten('farbe', [0.84, 1.16, 0.18], [0, SITZ + 0.5, -0.33], { c, r: [-0.1, 0, 0] }); B.kasten('farbe', [0.52, 0.3, 0.1], [0, SITZ + 0.95, -0.27], { c: 0xffffff, r: [-0.1, 0, 0] }); for (const s of [-1, 1]) { B.kasten('farbe', [0.08, 0.07, 0.5], [s * 0.45, SITZ + 0.2, 0], { c: 0x3a4052 }); B.kasten('farbe', [0.07, 0.3, 0.12], [s * 0.45, SITZ + 0.03, 0.1], { c: 0x6a7288 }); } B.kasten('farbe', [0.6, 0.3, 0.3], [0, 0.15, -0.05], { c: 0x6a7288 }); });
  for (const z of [0, -1.15, -2.3]) for (const x of [TX, PX]) sitz(x, z, z ? 0x2f7fa8 : 0x1f6f9c); for (const z of [0, -1.15, -2.3]) sitz(2.5, z, 0x2f7fa8);
  scene.add(B.fertig());
  // Aussen: Himmel, Meer, Insel, Wolken
  const dom = himmelkuppel(0x1f7fe0, 0x7cc8f6, 0xdff4fb, 300); scene.add(dom); const meer = mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x17b3cc, roughness: 0.25, emissive: 0x0f8fb4, emissiveIntensity: 0.45 }), { p: [-252, -9, 0], cast: false, oid: newId() }); scene.add(meer);
  const In = new THREE.Group(), ib = new Bau(W); const insel = (x, z, s) => ib.in({ p: [x, -9, z], s }, () => { ib.geo('farbe', new THREE.SphereGeometry(3.4, 24, 10), { s: [1.25, 0.16, 1], c: 0xffe3a0 }); ib.geo('farbe', new THREE.SphereGeometry(2.1, 20, 10), { s: [1.2, 0.42, 1], p: [0, 0.3, 0], c: 0x4fae52 }); for (const [a, b, w] of [[-1.4, 0.4, 0.3], [1.3, -0.5, -0.3], [0.2, 1.1, 0.15]]) { ib.stange('farbe', 0.13, [a, 0.6, b], [a + w * 2, 3.3, b], { c: 0x9a6a3a }); for (let i = 0; i < 6; i++) ib.in({ p: [a + w * 2, 3.3, b], r: [0, i * 1.047, 0] }, () => ib.geo('farbe', new THREE.SphereGeometry(0.9, 8, 5), { p: [0.8, 0.05, 0], s: [1, 0.1, 0.28], c: 0x2f9a4a })); } }); insel(-20, -9, 1.3); insel(-27, 2, 1.5); insel(-19, 14, 1.2); insel(-40, -26, 2); insel(-60, -84, 1.9); In.add(ib.fertig({ schatten: false })); scene.add(In);
  const wm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 1 }), wo = Array.from({ length: 9 }, (_, i) => { const g = new THREE.Group(), id = newId(); for (const [x, y, r] of [[-0.9, 0, 0.7], [0, 0.25, 1], [1, 0, 0.75]]) g.add(mesh(new THREE.SphereGeometry(r, 16, 10), wm, { oid: id, cast: false, p: [0, y, x] })); g.scale.setScalar(0.8 + (i % 3) * 0.4); scene.add(g); return g; });
  return { scene, look, W, zeige(t) { In.position.z = -t * 0.55 + 36; wo.forEach((g, i) => g.position.set(-9 - (i % 3) * 5, -2.6 + (i % 4) * 1.15, 16 - ((i * 4.3 + t * 1.5) % 36))); } };
}
