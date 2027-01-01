// Folge "suchtrupp": Besetzung, Lampe in der Fingerhand mit Lichtkegel, Plakat, Igel, Atem, ferne Helfer, gemeinsame Buehne
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTex, newId, mesh, mat, rng } from './engine.js';
import { klemm, weich, stoss, misch, Kamera } from './folge.js';
import { fliege, umkreise } from './fahrten.js';
import { Figur, LOOKS, variante, redet, mische, posenspur, SCHRITT } from './figur.js';
import { TUSCHE, flaeche, linie, kreis, pinsel, verlauf, dunkler, heller } from './figur_mal.js';
import { kegel, scheine, lichtflecken } from './aussen_wetter.js';
import { Bau, tafel, tusche } from './aussen_bau.js';
import { Suchwald, hoehe, ss } from './suchtrupp_welt.js';
import { Hund } from './suchtrupp_hund.js';
export { THREE, canvasTex, newId, mesh, mat, rng, klemm, weich, stoss, misch, Kamera, fliege, umkreise, Figur, LOOKS, variante, redet, mische, posenspur, SCHRITT, flaeche, linie, kreis, kegel, scheine, lichtflecken, Bau, tafel, tusche, hoehe, ss, Hund, TUSCHE };
export const V = THREE.Vector3, MARKE = '@alis.clips_22', PI = Math.PI, S = Math.sin;
// ---------- Besetzung ----------
export const BRUNO = variante(LOOKS.dale, { brillensitz: 'weg', statur: { breit: 1.08, bauch: 0.14 }, saat: 1.1, gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } });
export const GERTI = variante(LOOKS.nachbarin, { haar: 'lockig', haarfarbe: '#c8502a', kleidung: 'bademantel', farbe: '#e85a9a', aermel: '#e85a9a', hose: '#fdf9f5', wimpern: true, schuhe: undefined, schuhfarbe: '#f2c437', saat: 0.6, gesicht: { augen: 'offen', brauen: 'normal', mund: 'zu' } });
const fedora = (f = '#6a5240', band = '#2a1e22') => (c, L) => {
  const w = L.lw, s = L.licht.seite || -1, d = S(L.gier), q = (h) => verlauf(c, s * 1.2, 0, -s * 1.2, 0, [[0, heller(h, 0.25)], [0.45, h], [1, dunkler(h, 0.35)]]);
  flaeche(c, [[-0.86, -0.62], [-0.8, -1.25], [-0.5, -1.62], [-0.1 + d * 0.1, -1.5], [0.4, -1.66], [0.78, -1.28], [0.86, -0.62], [0, -0.5]], q(f), w, { ecke: 0.8 });
  flaeche(c, [[-0.88, -0.86], [0, -0.76], [0.88, -0.86], [0.88, -0.6], [0, -0.48], [-0.88, -0.6]], band, w * 0.7, { ecke: 0.4 });
  flaeche(c, [[-1.48 + d * 0.16, -0.66], [-0.8, -0.72], [0, -0.64], [0.8, -0.72], [1.48 + d * 0.16, -0.66], [0.9 + d * 0.1, -0.4], [d * 0.2, -0.3], [-0.9 + d * 0.1, -0.4]], q(f), w, { ecke: 0.9 });
};
export const FALK = variante(LOOKS.zeitungsmann, { haar: 'grau', haarfarbe: '#8f8a90', kleidung: 'regenmantel', farbe: '#cdb07a', hose: '#4a4452', krawatte: '#c22a33', brille: null, brillensitz: 'weg', bart: 'stoppel', bartfarbe: '#6a6268', hut: { art: fedora() }, groesse: 1.06, saat: 2.4, gesicht: { augen: 'halb', brauen: 'streng', mund: 'klein' } });
const W = (o) => variante(LOOKS.abschlepper, { bart: null, hut: null, kleidung: 'warnweste', weste: '#ff7d1c', text: null, schild: null, gesicht: { augen: 'offen', brauen: 'normal', mund: 'zu' }, ...o });
export const HELFER = [
  W({ haar: 'pferdeschwanz', haarfarbe: '#8a4a2a', wimpern: true, farbe: '#3f7a8a', saat: 0.2 }), W({ haar: 'kurz', haarfarbe: '#2a2024', bart: 'voll', bartfarbe: '#2a2024', farbe: '#7a3a3a', weste: '#e8f03a', hut: { art: 'kappe', farbe: '#d8402c' }, groesse: 1.05, saat: 1.4 }),
  W({ haar: 'dutt', haarfarbe: '#c9c5c2', wimpern: true, farbe: '#7a5a9a', brille: { art: 'rund', farbe: '#3a2c30' }, brillensitz: 'auf', groesse: 0.94, saat: 2.2 }), W({ haar: 'lockig', haarfarbe: '#3a2620', farbe: '#3f8a58', weste: '#e8f03a', saat: 0.9 }),
  W({ haar: 'zottel', haarfarbe: '#d8a84a', farbe: '#5b6b86', saat: 1.9 }), W({ haar: 'glatze', haarfarbe: '#5a4038', bart: 'schnauzer', farbe: '#3a5a9a', weste: '#e8f03a', statur: { breit: 1.12, bauch: 0.14 }, hut: { art: 'kappe', farbe: '#3f7d58' }, saat: 2.7 }),
  W({ haar: 'seite', haarfarbe: '#7a5a3a', farbe: '#a04a6a', saat: 3.1 }), W({ haar: 'lang', haarfarbe: '#2a2024', wimpern: true, farbe: '#3a8a9a', weste: '#e8f03a', saat: 0.5 }),
];
// Gruenes Eichenblatt, das seit der Nacht auf Brunos Glatze klebt
const blattform = [[0, 1], [0.24, 0.8], [0.16, 0.62], [0.42, 0.46], [0.28, 0.26], [0.52, 0.04], [0.3, -0.16], [0.42, -0.42], [0.16, -0.56], [0.06, -0.86]];
const blattrand = (g = 1) => [...blattform.map(([x, y]) => [x * g, y * g]), ...blattform.slice(1).reverse().map(([x, y]) => [-x * g, y * g])];
export const BLATT = { art: (c, L) => { c.save(); c.translate(0.12 + 0.35 * S(L.gier), -0.96); c.rotate(1.28); c.scale(0.9, 0.62); flaeche(c, blattrand(0.74), '#e8742a', L.lw * 0.9, { ecke: 0.5 }); linie(c, [[0, 0.62], [0, -0.9]], 0.05, '#8a3a1a'); for (const q of [-0.3, 0, 0.3]) for (const s of [-1, 1]) linie(c, [[0, q], [s * 0.22, q + 0.16]], 0.03, '#8a3a1a'); c.restore(); } };
export const licht = (look, x = {}) => ({ ton: '#ffffff', seite: 1, stufe: { sat: look.sat, con: look.con, lift: look.lift }, ...x });
export const schnitte = (cam, L, t, o = { wackeln: 0.006 }) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; fliege(cam, L[i][1], t, { ...o, ...(L[i][2] || {}) }); return i; };
export const feder = (s, w = 17, d = 5.5) => (s <= 0 ? 0 : 1 - Math.exp(-d * s) * (Math.cos(w * s) + (d / w) * S(w * s)));
export const haken = (ctx, t, B, t0, t1, text, y = 0.12) => { if (t < t0 || t > t1) return; const u = klemm((t - t0) / 0.12), s = 1.07 - 0.07 * u * (2 - u), a = klemm((t1 - t) / 0.12), g = B * 0.098, H = (B * 16) / 9; ctx.save(); ctx.globalAlpha = a; ctx.translate(B / 2, H * y); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; text.forEach(([z, f, k = 1], i) => { ctx.font = `900 ${g * k}px "Libre Franklin"`; ctx.lineWidth = g * 0.24; ctx.strokeStyle = '#14101c'; const yy = (i - (text.length - 1) / 2) * g * 1.12; ctx.strokeText(z, 0, yy); ctx.fillStyle = f; ctx.fillText(z, 0, yy); }); ctx.restore(); };
// ---------- Greifende Hand (aus strafzettel): vier Finger dahinter, das Ding, Daumen davor ----------
const ballen = (c) => { flaeche(c, [[-3.9, -3.6], [0.8, -6.6], [4.6, -6], [5.0, 0], [4.4, 5.0], [0.4, 6.0], [-3.9, 3.8]], TUSCHE, 0.3, { ecke: 0.9 }); linie(c, [[-2.6, -1.6], [-1.6, -3.6], [0.4, -4.9]], 0.9, '#cbb0bb', 0.7); };
const zeigeAlt = Figur.prototype.zeige; Figur.prototype.zeige = function (pose, cam, t, ...r) { const h = pose?.haelt; if (h && typeof h === 'object' && ['l', 'r'].some((k) => h[k]?.ballen)) { const alt = pose.vorne; pose = { ...pose, vorne: (c, S, L) => { alt?.(c, S, L); for (const k of ['l', 'r']) if (h[k]?.ballen) { c.save(); c.translate(S['h' + k][0], -S['h' + k][1]); c.rotate(S['w' + k] || 0); c.scale(1 / 30, 1 / 30); h[k].ballen(c); c.restore(); } } }; } return zeigeAlt.call(this, pose, cam, t, ...r); };
const strang = (c, P, w) => { linie(c, P, w + 1.15, '#cbb0bb'); linie(c, P, w, TUSCHE); };
export const griff = (male, { seite = 1, kante = 6.5, dreh = -0.35, tief = 9, gross = 1 } = {}) => { const fn = (c, z) => {
  const hand = (f) => { c.save(); c.scale(seite * gross, gross); c.rotate(dreh); f(); c.restore(); };
  hand(() => { for (let i = 0; i < 4; i++) { const y = -6.6 + i * 3.75, l = [0.93, 1.05, 1, 0.84][i] * tief; strang(c, [[0.5, y * 0.62], [5.2, y * 0.98 - 0.4], [kante + 1, y], [kante + l, y + 1.1]], 3.25); } });
  c.save(); c.translate(seite * kante * gross, 0); male(c, z); c.restore();
  hand(() => { ballen(c); strang(c, [[0.6, -1.2], [4.6, -4.6], [kante + 2.6, -5.4], [kante + 6.6, -3.6]], 3.7); linie(c, [[-0.5, 0.6], [3.2, -3.0]], 4.6, TUSCHE); linie(c, [[kante + 5.0, -4.9], [kante + 7.0, -3.9]], 1.15, '#cbb0bb', 0.75); });
}; fn.raum = 62; fn.ballen = (c) => { c.scale(seite * gross, gross); c.rotate(dreh); ballen(c); }; return fn; };
// ---------- Taschenlampe: Stab zwischen Daumen und Fingern, Linse oben (oertlich -y). Spitze fuer den Lichtkegel: LINSE ----------
const KA = 3.4, LX = 2.2, LY = -19.5;
const lampenstab = (an, farbe) => (c, z) => {
  const q = (h) => verlauf(c, -3, 0, 3, 0, [[0, heller(h, 0.45)], [0.4, h], [1, dunkler(h, 0.45)]]);
  flaeche(c, [[-2.9, -10], [2.9, -10], [2.9, 11], [-2.9, 11]], q(farbe), z.w, { ecke: 0.25 }); flaeche(c, [[-2.9, 7.4], [2.9, 7.4], [2.9, 11], [-2.9, 11]], q('#33343f'), z.w * 0.8, { ecke: 0.25 });
  flaeche(c, [[-2.9, -9.6], [2.9, -9.6], [5.2, -15], [5.2, -18.6], [-5.2, -18.6], [-5.2, -15]], q('#3a3c48'), z.w, { ecke: 0.2 }); flaeche(c, [[-4.7, -18.3], [4.7, -18.3], [4.2, -20.4], [-4.2, -20.4]], an > 0.05 ? '#fff6cf' : '#8fa2b4', z.w * 0.8, { ecke: 0.5 });
};
const LC = new Map();
export const lampengriff = (seite, an = 1, farbe = '#e8482c', gross = 1) => { const k = [seite, an > 0.05, farbe, gross].join(); if (!LC.has(k)) { const fn = griff((c, z) => { c.scale(gross, gross); c.translate(seite * LX, 0); lampenstab(an, farbe)(c, z); }, { seite, kante: KA, dreh: 0, tief: 7.5, gross }); fn.linse = [seite * (KA + LX) * gross, LY * gross]; LC.set(k, fn); } return LC.get(k); };
// Felder fuer eine Pose: Lampe in Hand k, leuchtet im Bild in Richtung phi (rad, 0 = rechts, + = hoch)
export const mitLampe = (k, phi, ziel, o = {}) => { const s = o.seite ?? (Math.cos(phi) > 0 ? -1 : 1); return { haelt: { ...(o.haelt || {}), [k]: lampengriff(s, o.an ?? 1, o.farbe, o.gross) }, hand: { ...(o.hand || {}), [k]: { ziel, winkel: PI / 2 - phi, vor: true, ellbogen: o.ellbogen } } }; };
// Ort und Richtung der Linse in der Welt, nach f.zeige(). tief: Anteil von der Kamera weg (+) oder zu ihr hin (-)
export function linse(f, k, tief = 0.25) {
  const q = f.letzte?.haelt?.[k]?.linse || [0, LY], w = f.stand['w' + k] || 0, r = f.r, cs = Math.cos(w), sn = Math.sin(w), m = 0.01 * f.groesse * (f.r / 0.3 / f.groesse), x = f.stand['h' + k][0] * r + (q[0] * cs - q[1] * sn) * m, y = f.stand['h' + k][1] * r - (q[0] * sn + q[1] * cs) * m;
  const p = f.punkt(x, y, 0.02), d = f.punkt(x + sn, y + cs, -tief).sub(f.punkt(x, y, 0)).normalize(); return { p, d };
}
// Lichtkegel: Spitze an der Linse, folgt jedem Handgriff
export class Strahl {
  constructor(scene) { this.g = new THREE.Group(); this.k1 = kegel([0, 0, 0], [0, -1, 0], 0.3, { farbe: 0xffe2a0, k: 0.32, r0: 0.018 }); this.k2 = kegel([0, 0, 0], [0, -1, 0], 0.15, { farbe: 0xfff0c8, k: 0.26, r0: 0.014 }); this.s = scheine([[0, 0, 0, 1]], { farbe: 0xffe6ae, k: 0.55 }); this.f = lichtflecken([[0, 0, 1]], { farbe: 0xffdca0, k: 0.42, y: 0 }); this.g.add(this.k1, this.k2, this.s, this.f); scene.add(this.g); this.q = new THREE.Quaternion(); this.M = new THREE.Matrix4(); this.g.visible = false; }
  zeige(p, d, { l = 5, b = 1, k = 1, fleck = 1, schein = 0.34 } = {}) {
    this.g.visible = k > 0.01; if (!this.g.visible) return; this.q.setFromUnitVectors(new V(0, -1, 0), d); for (const m of [this.k1, this.k2]) { m.position.copy(p); m.quaternion.copy(this.q); m.scale.set(l * b, l, l * b); m.userData.staerke(k); }
    this.s.setMatrixAt(0, this.M.makeScale(schein, schein, schein).setPosition(p)); this.s.instanceMatrix.needsUpdate = true; this.s.userData.staerke(k);
    const s = d.y < -0.05 ? p.y / -d.y : 99; this.f.visible = s < l * 1.3 && fleck > 0; if (this.f.visible) { const r = 0.34 * b * s + 0.25; this.f.setMatrixAt(0, this.M.makeScale(r / Math.max(0.35, -d.y), 1, r).setPosition(p.x + d.x * s, hoehe(p.x + d.x * s, p.z + d.z * s) + 0.04, p.z + d.z * s)); this.f.instanceMatrix.needsUpdate = true; this.f.material.uniforms.k.value = 0.42 * k * fleck; }
  }
}
// ---------- Plakat: das Gesicht ist dieselbe Figur, auf Papier gedruckt ----------
function kopfbild(look, gesicht, hut) { const f = new Figur(look, { schatten: false }), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50), s = new THREE.Scene(); s.add(f.g); cam.position.set(0, 1.44, 1.9); cam.lookAt(0, 1.44, 0); f.zeige({ nurKopf: true, gesicht, blinzeln: false, hut, licht: { ton: '#ffffff', seite: -1, stufe: { sat: 1, con: 1, lift: [0, 0, 0] } } }, cam, 0.5); const c = f.cv, d = f.ctx.getImageData(0, 0, c.width, c.height).data; let a = 1e9, b = -1, e = 1e9, g = -1; for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 30) { a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); g = Math.max(g, y); } const k = document.createElement('canvas'); k.width = b - a + 4; k.height = g - e + 4; k.getContext('2d').drawImage(c, a - 2, e - 2, k.width, k.height, 0, 0, k.width, k.height); return k; }
export const PASSBILD = { augen: 'offen', brauen: 'hoch', mund: 'grinsen' };
export function plakatbild(kopf, name) { return (c, w, h) => {
  c.fillStyle = '#fff6df'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d3261c'; c.lineWidth = w * 0.035; c.strokeRect(w * 0.03, w * 0.03, w * 0.94, h - w * 0.06); c.fillStyle = '#d3261c'; c.fillRect(w * 0.03, w * 0.03, w * 0.94, h * 0.17); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.font = `900 ${w * 0.168}px "Libre Franklin"`; c.fillText('VERMISST', w / 2, h * 0.118);
  c.fillStyle = '#a9d4ec'; c.fillRect(w * 0.09, h * 0.215, w * 0.82, h * 0.525); c.save(); c.beginPath(); c.rect(w * 0.09, h * 0.215, w * 0.82, h * 0.525); c.clip(); const H = h * 0.5, B = (H * kopf.width) / kopf.height, k = Math.min(1, (w * 0.78) / B); c.drawImage(kopf, w / 2 - (B * k) / 2, h * 0.735 - H * k, B * k, H * k); c.restore();
  c.fillStyle = '#16121c'; const g = name.length > 9 ? 0.076 : 0.14; c.font = `900 ${w * g}px "Libre Franklin"`; c.fillText(name, w / 2, h * 0.795); c.font = `800 ${w * 0.072}px "Libre Franklin"`; c.fillStyle = '#d3261c'; c.fillText(MARKE, w / 2, h * 0.872); c.font = `900 ${w * 0.095}px "Libre Franklin"`; c.fillText('22', w / 2, h * 0.933);
}; }
export function plakat(bild, b = 0.84, h = 1.16, R = 0.66) { const g = new THREE.Group(), geo = new THREE.PlaneGeometry(b, h, 18, 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, R ? Math.sqrt(R * R - x * x) - R + 0.012 * S(y * 9 + x * 6) + (Math.abs(x) > b * 0.45 ? 0.012 : 0) : 0.01 * S(y * 9 + x * 5)); } geo.computeVertexNormals(); const t = canvasTex(Math.round(b * 1000), Math.round(h * 1000), bild); t.anisotropy = 8; const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, color: 0xe6e6ee })); m.userData.oid = newId(); m.castShadow = true; g.add(m); const na = mat(0xd8dce6, { roughness: 0.3, metalness: 0.5 }); for (const s of [-1, 1]) for (const y of [-1, 1]) { const x = s * b * 0.43; g.add(mesh(new THREE.SphereGeometry(0.014, 8, 6), na, { p: [x, y * h * 0.465, (R ? Math.sqrt(R * R - x * x) - R : 0) + 0.014] })); } g.userData.blatt = m; return g; }
// ---------- Igel: halbe Kugel mit Stacheln, traegt ein Blatt ----------
export function blattgeo(g = 0.2) { const s = new THREE.Shape(blattrand(g).map(([x, y]) => new THREE.Vector2(x, y))), q = new THREE.ShapeGeometry(s, 4), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.6 * p.getX(i) ** 2 / g + 0.12 * p.getY(i) ** 2 / g); q.computeVertexNormals(); return q; }
export const blattstoff = () => new THREE.MeshStandardMaterial({ color: 0xe8742a, roughness: 0.8, side: THREE.DoubleSide, emissive: 0x4a1c06 });
export class Igel {
  constructor() {
    const g = (this.g = new THREE.Group()), R = rng(5), K = (this.k = new THREE.Group()); g.add(K); const fell = mat(0xe9c79a, { roughness: 0.9, emissive: 0x2a1e12 }), dk = mat(0x1a1214, { roughness: 0.3 }), we = mat(0xffffff, { roughness: 0.3, emissive: 0x666666 }); const id = newId();
    K.add(mesh(new THREE.SphereGeometry(0.1, 22, 16).scale(1.25, 0.9, 1), mat(0x6a4a34, { roughness: 1 }), { p: [0, 0.1, 0], oid: id })); const st = []; for (let i = 0; i < 420; i++) { const u = R(), a = R() * 6.283, y = -0.15 + 1.15 * u, r = Math.sqrt(Math.max(0, 1 - y * y)), n = new V(r * Math.cos(a) * 1.0, y, r * S(a)); if (n.x > 0.72) continue; const q = new THREE.ConeGeometry(0.0085, 0.062, 5).translate(0, 0.026, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), new V(n.x - 0.55, n.y + 0.12, n.z).normalize())).translate(n.x * 0.122, 0.1 + n.y * 0.088, n.z * 0.098); const c = new THREE.Color(R() < 0.35 ? 0xd8b48a : 0x5a3c2c); q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: q.attributes.position.count }, () => [c.r, c.g, c.b]).flat(), 3)); st.push(q); } K.add(mesh(mergeGeometries(st), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), { oid: id }));
    const H = (this.h = new THREE.Group()); H.position.set(0.1, 0.085, 0); K.add(H); H.add(mesh(new THREE.SphereGeometry(0.062, 18, 14).scale(1.1, 0.95, 1), fell, { oid: newId() }), mesh(new THREE.ConeGeometry(0.04, 0.075, 16).rotateZ(-PI / 2), fell, { p: [0.082, -0.012, 0], oid: newId() }), mesh(new THREE.SphereGeometry(0.017, 12, 10), dk, { p: [0.122, -0.01, 0], oid: newId() })); for (const s of [-1, 1]) { H.add(mesh(new THREE.SphereGeometry(0.0165, 12, 10), dk, { p: [0.053, 0.018, s * 0.034], oid: newId() }), mesh(new THREE.SphereGeometry(0.005, 8, 6), we, { p: [0.067, 0.025, s * 0.037] }), mesh(new THREE.SphereGeometry(0.02, 12, 10).scale(0.5, 1, 1), fell, { p: [0.0, 0.055, s * 0.045], oid: newId() })); }
    this.f = [-1, 1].flatMap((s) => [-1, 1].map((v) => { const q = mesh(new THREE.SphereGeometry(0.022, 10, 8).scale(1.3, 0.8, 1), fell, { p: [v * 0.06, 0.016, s * 0.055], oid: newId() }); K.add(q); return q; })); this.b = mesh(blattgeo(0.15), blattstoff(), { oid: newId() }); g.add(this.b); g.scale.setScalar(1.35);
  }
  zeige(x, z, r, weg, t, { blatt = true, kopf = 0 } = {}) { this.g.visible = true; this.g.position.set(x, hoehe(x, z), z); this.g.rotation.y = r; const p = weg * 42; this.k.position.y = 0.006 * Math.abs(S(p)); this.k.rotation.x = 0.07 * S(p); this.h.rotation.z = kopf + 0.05 * S(t * 3); this.f.forEach((q, i) => { const a = p + (i % 3 ? PI : 0); q.position.x = (i % 2 ? 0.06 : -0.06) + 0.018 * S(a); q.position.y = 0.016 + 0.014 * Math.max(0, Math.cos(a)); }); this.b.visible = blatt; this.b.position.set(0.25, 0.085 + 0.2 * kopf, 0); this.b.rotation.set(-PI / 2 + 0.5, 0, -PI / 2 + 0.15 * S(p * 0.5)); }
}
// ---------- Atem in der kalten Luft ----------
export class Atem { constructor(scene, n = 5) { const t = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }); this.L = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.renderOrder = 8; s.userData.kind = 'noink'; scene.add(s); return s; }); }
  zeige(p, d, t, k = 1, takt = 1.5) { this.L.forEach((s, i) => { const u = (((t + i * 0.09) / takt) % 1 + 1) % 1, v = klemm(u / 0.75); s.visible = k > 0 && u < 0.75; s.position.copy(p).addScaledVector(d, 0.08 + 0.42 * (1 - (1 - v) ** 2) + i * 0.015); s.position.y += 0.1 * v + 0.02 * i * v; s.scale.setScalar(0.08 + 0.3 * v); s.material.opacity = 0.42 * k * v ** 0.3 * (1 - v) ** 1.3; }); }
  aus() { for (const s of this.L) s.visible = false; } }
// ---------- Ferne Helfer: dunkle Gestalten mit Lampe im Nebel ----------
class Ferne {
  constructor(scene, n = 22) { const R = rng(12), g = mergeGeometries([new THREE.CapsuleGeometry(0.2, 0.5, 4, 10).translate(0, 0.85, 0), new THREE.SphereGeometry(0.28, 14, 10).translate(0, 1.44, 0), new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6).translate(-0.1, 0.3, 0), new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6).translate(0.1, 0.3, 0)].map((q) => q.toNonIndexed())); this.n = n; this.I = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0x1c2a5c }), n); this.I.frustumCulled = false; this.I.userData.kind = 'noink'; this.S = scheine(Array.from({ length: n }, () => [0, 0, 0, 1]), { farbe: 0xffdf9c, k: 0.6 }); this.K = Array.from({ length: n }, (_, i) => { const k = kegel([0, 0, 0], [0, -1, 0], 0.2, { farbe: 0xffe0a0, k: 0.13, r0: 0.02 }); scene.add(k); return k; }); scene.add(this.I, this.S); this.P = Array.from({ length: n }, (_, i) => [R(), R(), R() < 0.5 ? -1 : 1, 0.45 + 0.4 * R(), R() * 9]); this.M = new THREE.Matrix4(); this.q = new THREE.Quaternion(); }
  // Feld: Mitte x, Breite b, Tiefe z0..z1
  zeige(t, { x = 0, b = 26, z0 = -11, z1 = -24, k = 1, dir = 0 } = {}) { const an = k > 0; this.I.visible = this.S.visible = an; this.K.forEach((q) => (q.visible = an)); if (!an) return; this.P.forEach(([u, v, d, g, s], i) => { const e = dir || d, px = x + (((u * b + e * g * t) % b) + b) % b - b / 2, pz = z0 + (z1 - z0) * ((i + v * 0.7) / this.n), y = hoehe(px, pz), a = 0.35 * S(t * 1.3 + s) - 0.12, dd = new V(e * Math.cos(a), S(a) * 0.9 - 0.1, 0.55 * S(t * 0.7 + s)).normalize(), p = new V(px + e * 0.3, y + 1.0, pz + 0.05); this.I.setMatrixAt(i, this.M.makeTranslation(px, y + 0.03 * Math.abs(S(t * 5 * g + s)), pz)); this.S.setMatrixAt(i, this.M.makeScale(0.36, 0.36, 0.36).setPosition(p)); const c = this.K[i]; c.position.copy(p); c.quaternion.copy(this.q.setFromUnitVectors(new V(0, -1, 0), dd)); c.scale.set(4.5, 4.5, 4.5); c.userData.staerke(k); }); this.I.instanceMatrix.needsUpdate = this.S.instanceMatrix.needsUpdate = true; this.S.userData.staerke(k); }
}
// ---------- Gemeinsame Buehne ----------
let BUE = null;
const TON = { suchnacht: ['#e6ecff', '#ffc870', -1], festabend: ['#fff0e2', '#ffb060', -1], suchmorgen: ['#fff4e4', '#ffc46a', 1], tuerkei: ['#f4f8f4', null, -1] };
export function buehne(R) {
  if (BUE) return BUE; const w = new Suchwald(R), sc = w.scene, s = (BUE = { w, scene: sc, cam: new Kamera(50), R }); Object.defineProperty(s, 'look', { get: () => w.look });
  s.bruno = new Figur(BRUNO); s.gerti = new Figur(GERTI); s.falk = new Figur(FALK); s.h = HELFER.map((l) => new Figur(l)); s.alle = [s.bruno, s.gerti, s.falk, ...s.h]; for (const f of s.alle) { f.strahl = new Strahl(sc); sc.add(f.g); }
  s.hund = new Hund({ hoehe }); sc.add(s.hund.g); s.igel = new Igel(); sc.add(s.igel.g); s.atem = new Atem(sc); s.ferne = new Ferne(sc); s.kopfB = kopfbild(BRUNO, PASSBILD); s.kopfF = kopfbild(FALK, { augen: 'halb', brauen: 'streng', mund: 'klein' });
  s.plakatB = plakat(plakatbild(s.kopfB, 'BRUNO KLEINSCHMIDT')); s.plakatF = plakat(plakatbild(s.kopfF, 'KOMMISSAR FALK')); for (const p of [s.plakatB, s.plakatF]) { p.position.set(0, 1.42, 0.5); sc.add(p); }
  s.extra = []; s.dazu = (g) => { sc.add(g); s.extra.push(g); return g; };
  s.neu = (t, name = 'suchnacht', u = 1, { ferne = {}, plakat = 'B' } = {}) => { w.stimme(name, u); w.lichter(); const T = TON[u > 0.5 ? name : 'suchnacht']; s.li = licht(w.look, { ton: T[0], rand: T[1], seite: T[2] }); for (const f of s.alle) { f.g.visible = false; f.strahl.g.visible = false; } s.hund.g.visible = s.igel.g.visible = false; s.atem.aus(); for (const q of s.extra) q.visible = false; s.plakatB.visible = plakat === 'B'; s.plakatF.visible = plakat === 'F'; s.ferne.zeige(t, ferne === false ? { k: 0 } : ferne); };
  // Figur stellen; strahl: { k: Hand, tief, l, b, k, echt: Nummer der echten Lampe, hell }
  s.figur = (f, x, z, pose, t, st) => { f.g.visible = true; f.g.position.set(x, hoehe(x, z) + (pose.y || 0), z); f.letzte = pose; f.zeige({ licht: s.li, ...pose }, s.cam, t); if (st) for (const q of Array.isArray(st) ? st : [st]) { const { p, d } = linse(f, q.hand || 'r', q.tief ?? 0.25); f.strahl.zeige(p, d, q); if (q.echt !== undefined) { const l = w.sp[q.echt]; l.position.copy(p); l.target.position.copy(p).add(d); l.intensity = (q.hell ?? 60) * (q.k ?? 1); } f.linse = { p, d }; } return f; };
  s.schein = (i, p, k, farbe = 0xffc878) => { const l = w.pu[i]; l.position.set(...p); l.intensity = k; l.color.set(farbe); };
  // gehender Helfer mit Lampe: weg in m (Fuesse rutschen nicht), dir -1 | 1
  s.geht = (i, x, z, dir, weg, t, { phi = -0.25, schwenk = 0.3, tief = 0.2, pose = {}, strahl = {}, art = 'geht' } = {}) => { const f = s.h[i], a = phi + schwenk * S(t * 1.6 + i * 2), p = dir > 0 ? a : PI - a, k = dir > 0 ? 'r' : 'l'; return s.figur(f, x, z, { haltung: art, richtung: dir * 0.75, laufphase: weg / (SCHRITT[art] * f.groesse), gesicht: { augen: 'offen', brauen: i % 2 ? 'streng' : 'normal', mund: 'zu' }, ...mitLampe(k, p, [dir * 0.46, 0.92 + 0.02 * S(t * 6)], { farbe: ['#e8482c', '#2f8ad8', '#3a3c48', '#f2c437'][i % 4] }), ...pose }, t, { hand: k, tief, l: 4.5, ...strahl }); };
  s.ende = (t) => w.zeige(t, s.cam); return s;
}
