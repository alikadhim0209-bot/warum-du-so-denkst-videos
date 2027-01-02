// Folge "qrfalle": Platz mit Parkautomat, Aufkleber, erfundene Codes, Handys, Laptop, Einkaufsroller, Besetzung
import * as THREE from 'three';
import { canvasTex, newId, mesh, mat, rng } from './engine.js';
import { klemm, weich, stoss, misch, Kamera } from './folge.js';
import { fliege } from './fahrten.js';
import { werkstoffe, Bau, tafel, tusche } from './aussen_bau.js';
import { stadt } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { effekt } from './effekte.js';
import { Fahrzeug, Kralle } from './fahrzeuge.js';
import { imWagen } from './helfer.js';
import { LOOKS, PASSANTEN, variante, Figur as Figur0, IchHaende, redet, mische, LICHT } from './figur.js';
import { farbe as FF } from './figur_mal.js';
export { THREE, mat, mesh, newId, rng, canvasTex, klemm, weich, stoss, misch, Kamera, tafel, tusche, Bau, effekt, Fahrzeug, Kralle, IchHaende, LOOKS, redet, mische };
export const V = THREE.Vector3, F9 = '"Libre Franklin"', TU = '#17131c', GRUEN = '#0f9d6b', ROT = '#e5252f', GH = 0.14;
const TAU = Math.PI * 2;

// ---------- Besetzung ----------
// Muster auf dem Rumpf: das Feld "abzeichen" wird beim Malen des Rumpfes gelesen, da liegt die richtige Zeichenlage an (Arme kommen spaeter davor)
let jetzt = null;
export class Figur extends Figur0 { zeige(p, cam, t) { jetzt = this.ctx; const r = super.zeige(p, cam, t); jetzt = null; return r; } }
export const imAuto = (a, look, o) => { const f = imWagen(a, look, 'fahrer', o), alt = f.zeige; f.zeige = (p, cam, t) => { jetzt = f.ctx; const r = alt(p, cam, t); jetzt = null; return r; }; return f; };
const muster = (look, mal) => Object.defineProperty(look, 'abzeichen', { enumerable: true, configurable: true, get() { if (jetzt) { jetzt.save(); mal(jetzt); jetzt.restore(); } return null; } });
const ringel = (c) => { for (let i = 0; i < 5; i++) { const y = -1.92 + i * 0.33; c.beginPath(); c.moveTo(-1.6, y); c.quadraticCurveTo(0, y + 0.12, 1.6, y); c.lineTo(1.6, y + 0.16); c.quadraticCurveTo(0, y + 0.28, -1.6, y + 0.16); c.closePath(); c.fillStyle = FF('#1f2036'); c.fill(); } };
const schriftRumpf = (f) => (c) => { c.fillStyle = FF(f); c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(0, -1.2); c.scale(0.01, 0.01); c.font = `900 13.5px ${F9}`; c.fillText('@tradinggoat22', 0, -8); c.font = `900 42px ${F9}`; c.fillText('22', 0, 22); };
const KLEID = { kleidung: 'tshirt', guertel: '#2a2230', streifen: null, karo: null, krawatte: null, muster: null, hut: null };
export const GAUNER = muster(variante(LOOKS.dale, { ...KLEID, haar: 'slick', haarfarbe: '#241a22', glanz: '#8f86b8', farbe: '#f4f1ee', hose: '#33405e', knoepfe: 0, aermel: null, brille: { art: 'sonne', farbe: '#17131c', glas: '#1b1a26' }, brillensitz: 'auf', bart: 'stoppel', saat: 0.3, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' } }), ringel);
export const LENA = muster(variante(LOOKS.dale, { ...KLEID, haar: 'pferdeschwanz', haarfarbe: '#b5502a', farbe: '#ffc21f', hose: '#2f5f9a', knoepfe: 0, brille: null, bart: null, wimpern: true, saat: 1.4, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'o' } }), schriftRumpf('#17131c'));
export const HILDE = variante(LOOKS.oma, { farbe: '#8a4fb4', hut: { art: 'stroh', farbe: '#f0cf7a' }, brille: { art: 'halb', farbe: '#d8a63a' }, groesse: 0.68, saat: 2.1 });
export const POLIZIST = variante(LOOKS.polizist, {});
export const SCHLANGE = [0, 2, 5, 7].map((i) => PASSANTEN[i % PASSANTEN.length]);
export const TAG = 'tag', ABEND = 'abend', LICHTT = LICHT.tag, FARBE = (f) => FF(f);
export const schnitte = (cam, L, t, o = { wackeln: 0.005 }) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; cam.userData.nr31 = i; fliege(cam, L[i][1], t, { ...o, ...(L[i][2] || {}) }); return i; };
export const zeichen = (c, w, h, f, y0 = 0.16, hoch = 0.66) => { c.fillStyle = f; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 100; c.font = `900 ${s}px ${F9}`; s *= (w * 0.9) / c.measureText('@tradinggoat22').width; c.font = `900 ${s}px ${F9}`; c.fillText('@tradinggoat22', w / 2, h * y0); c.font = `900 ${h * hoch}px ${F9}`; c.fillText('22', w / 2, h * (y0 + 0.14 + hoch / 2)); };
export const plakat = (b = 0.9, h = 1.15) => tafel(b, h, (c, w, q) => { c.fillStyle = '#12835a'; c.fillRect(0, 0, w, q); c.strokeStyle = '#f6f1e5'; c.lineWidth = w * 0.02; c.strokeRect(w * 0.035, w * 0.035, w * 0.93, q - w * 0.07); zeichen(c, w, q, '#f6f1e5', 0.2, 0.52); }, { px: 760, leucht: 0.3 });
export const banner = (b, h) => tafel(b, h, (c, w, q) => { c.fillStyle = '#12835a'; c.fillRect(0, 0, w, q); zeichen(c, w, q, '#f6f1e5', 0.25, 0.48); }, { px: 700, leucht: 0.3 });
export const HB = 0.3, HH = 0.56;
export function handy(W, tex, farbe = 0x2b2a33) { const g = new THREE.Group(), B = new Bau(W), r = 0.035, s = new THREE.Shape(), w = HB / 2 + 0.018, h = HH / 2 + 0.03; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); B.geo('glanz', new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), { p: [0, 0, -0.032], c: farbe }); g.add(B.fertig()); const m = new THREE.MeshBasicMaterial({ map: tex }), q = mesh(new THREE.PlaneGeometry(HB, HH), m, { oid: newId(), cast: false, recv: false }); g.add(q); g.userData = { m, q }; return g; }
// ---------- Erfundene Codes: runde Punkte, in ALLEN vier Ecken Ringe, Bild in der Mitte. Kein echtes Raster, nicht lesbar ----------
const PZ = (c, x, y, r, F) => { c.fillStyle = F('#1673d1'); c.beginPath(); c.roundRect(x - r, y - r, 2 * r, 2 * r, r * 0.3); c.fill(); c.fillStyle = F('#ffffff'); c.font = `900 ${r * 1.7}px ${F9}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', x, y + r * 0.08); };
const GR = (c, x, y, r, F, k = 1) => { c.fillStyle = F('#ffd21f'); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = r * 0.14; c.strokeStyle = F(TU); c.stroke(); c.lineCap = 'round'; c.fillStyle = F(TU); c.fillRect(x - r * 0.72, y - r * 0.42, r * 1.44, r * 0.14); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * r * 0.36, y - r * 0.2, r * 0.3, r * 0.26, 0, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(x - r * 0.55 * k, y + r * 0.22); c.quadraticCurveTo(x, y + r * 0.95 * k, x + r * 0.55 * k, y + r * 0.22); c.closePath(); c.fillStyle = F('#ffffff'); c.fill(); c.lineWidth = r * 0.1; c.stroke(); };
export function code(c, x, y, s, art, F = (f) => f) {
  const n = 15, q = s / n, R = rng(art === 'falsch' ? 41 : art === 'kralle' ? 77 : 12), tu = F(TU); c.fillStyle = tu;
  const ecke = (i, j) => (i < 5 || i > 9) && (j < 5 || j > 9), mitte = (i, j) => Math.hypot(i - 7, j - 7) < 3.1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const z = R(); if (ecke(i, j) || mitte(i, j) || z < 0.44) continue; c.beginPath(); if (z > 0.8) c.roundRect(x + i * q + q * 0.08, y + j * q + q * 0.08, q * (i < n - 1 && !ecke(i + 1, j) && !mitte(i + 1, j) ? 1.84 : 0.84), q * 0.84, q * 0.42); else c.arc(x + (i + 0.5) * q, y + (j + 0.5) * q, q * 0.43, 0, TAU); c.fill(); }
  for (const [a, b] of [[2.3, 2.3], [12.7, 2.3], [2.3, 12.7], [12.7, 12.7]]) { c.lineWidth = q * 0.85; c.strokeStyle = tu; c.beginPath(); c.arc(x + a * q, y + b * q, q * 1.75, 0, TAU); c.stroke(); c.beginPath(); c.arc(x + a * q, y + b * q, q * 0.75, 0, TAU); c.fill(); }
  (art === 'falsch' ? GR : PZ)(c, x + s / 2, y + s / 2, q * 2.3, F);
}
// Blatt mit Code: 0.34 x 0.42 m. echt gruen, falsch rot
export const SB = 0.36, SH = 0.45;
export const blatt = (c, w, h, art, F = (f) => f) => { const f = F(art === 'echt' ? GRUEN : art === 'kralle' ? '#1673d1' : ROT); c.fillStyle = f; c.beginPath(); c.roundRect(0, 0, w, h, w * 0.07); c.fill(); c.fillStyle = F('#ffffff'); c.beginPath(); c.roundRect(w * 0.07, h * 0.21, w * 0.86, w * 0.86, w * 0.05); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * (art === 'kralle' ? 0.125 : 0.14)}px ${F9}`; c.fillText(art === 'kralle' ? 'BEZAHLEN' : 'HIER ZAHLEN', w / 2, h * 0.118, w * 0.88); code(c, w * 0.13, h * 0.21 + w * 0.06, w * 0.74, art, F); };
const blattTex = (art) => canvasTex(720, 900, (c, w, h) => blatt(c, w, h, art));
// Aufkleber als biegsames Blatt: los 0..1 rollt von der Ecke unten links (im Blatt) auf. Ursprung Mitte, schaut nach +z
export class Aufkleber {
  constructor(art = 'falsch') {
    const g = (this.g = new THREE.Group()), t = blattTex(art); this.geo = new THREE.PlaneGeometry(SB, SH, 36, 45); this.alt = this.geo.attributes.position.array.slice();
    const a = new THREE.MeshStandardMaterial({ map: t, roughness: 0.45, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22, alphaTest: 0.5, side: THREE.FrontSide }), b = new THREE.MeshStandardMaterial({ color: 0xf3e9d2, roughness: 0.8, side: THREE.BackSide, alphaTest: 0.5, alphaMap: null }); const id = newId();
    this.v = mesh(this.geo, a, { oid: id }); this.h = mesh(this.geo, b, { oid: id }); g.add(this.v, this.h); this.zeige(0);
  }
  zeige(los = 0, { ecke = 1, r = 0.045, flatter = 0 } = {}) { // ecke 1 = unten rechts, -1 = unten links
    const P = this.geo.attributes.position, n = new V(-ecke * 0.62, 0.785, 0), E = new V(ecke * SB / 2, -SH / 2, 0), L = Math.abs(n.x) * SB + n.y * SH, d = los * (L + 0.05) + flatter * 0.02, R = r * (1 + 0.25 * flatter);
    for (let i = 0; i < P.count; i++) { const x = this.alt[i * 3], y = this.alt[i * 3 + 1], s = (x - E.x) * n.x + (y - E.y) * n.y, o = d - s; if (o <= 0) { P.setXYZ(i, x, y, 0); continue; } const w = o / R, q = w < Math.PI ? Math.sin(w) * R : -(o - Math.PI * R), z = w < Math.PI ? (1 - Math.cos(w)) * R : 2 * R, k = o + -q; P.setXYZ(i, x + n.x * (o - q), y + n.y * (o - q), z + 0.002); void k; }
    P.needsUpdate = true; this.geo.computeVertexNormals(); this.geo.computeBoundingSphere(); return this;
  }
  // Weltpunkt der Falzkante (da greift der Finger an)
  kante(los = 0, ecke = 1, quer = 0) { const n = new V(-ecke * 0.62, 0.785, 0), L = Math.abs(n.x) * SB + n.y * SH; this.g.updateWorldMatrix(true, false); return this.g.localToWorld(new V(ecke * SB / 2, -SH / 2, 0.05).addScaledVector(n, los * (L + 0.05)).add(new V(-n.y * quer, n.x * quer, 0))); }
}
// Aufkleber in der Hand (Zeichnung, cm): haelt: { r: aufkleberHand(winkel) }
export const aufkleberHand = (gross = 1, oben = true) => (c, z) => { const F = z.farbe || ((h) => h), b = 27 * gross, h = b * 1.25; c.save(); c.translate(-b * 0.5, oben ? -h + 3 : -3); c.fillStyle = F(TU); c.beginPath(); c.roundRect(-1.1, -1.1, b + 2.2, h + 2.2, 2); c.fill(); blatt(c, b, h, 'falsch', F); c.restore(); };

// ---------- Parkautomat ----------
export const AX = 1.5, AZ = 7.0, CODE = new V(AX, GH + 1.06, AZ - 0.262), SLOT = new V(AX - 0.17, GH + 1.47, AZ - 0.27);
export function automat(W) {
  const g = new THREE.Group(), B = new Bau(W), id = newId(), C = 0x2a86c9; // vorn = +z
  B.kasten('beton', [0.9, 0.08, 0.7], [0, 0.04, 0], { c: 0xc9c2c4 }); B.kasten('glanz', [0.72, 1.62, 0.5], [0, 0.89, 0], { c: C, id }); B.geo('glanz', new THREE.CylinderGeometry(0.36, 0.36, 0.5, 28, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), { p: [0, 1.7, 0], r: [0, 0, 0], c: C, id });
  B.kasten('glanz', [0.62, 1.46, 0.012], [0, 0.9, 0.254], { c: 0xe9eef4 }); B.kasten('metall', [0.3, 0.14, 0.03], [0, 0.34, 0.262], { c: 0x23242c }); B.kasten('glanz', [0.34, 0.035, 0.07], [0, 0.265, 0.28], { c: 0xffc21f });
  B.kasten('metall', [0.13, 0.15, 0.02], [0.17, 1.47, 0.265], { c: 0x3a3c48 }); B.kasten('metall', [0.016, 0.085, 0.012], [0.17, 1.47, 0.278], { c: 0x08080c }); B.rohr('glanz', 0.022, 0.022, 0.02, [0.17, 1.375, 0.27], { c: ROTZ, r: [Math.PI / 2, 0, 0] });
  g.add(B.fertig());
  const d = tafel(0.3, 0.17, (c, w, h) => { c.fillStyle = '#123a2c'; c.fillRect(0, 0, w, h); c.fillStyle = '#8dffc0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * 0.34}px ${F9}`; c.fillText('PARKEN', w / 2, h * 0.3); c.fillText('2,00 €', w / 2, h * 0.7); }, { px: 1200, leucht: 0.7 }); d.position.set(-0.11, 1.47, 0.263); g.add(d);
  const p = tafel(0.44, 0.44, (c, w, h) => { c.fillStyle = '#1673d1'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = w * 0.05; c.strokeRect(w * 0.06, w * 0.06, w * 0.88, h * 0.88); c.fillStyle = '#fff'; c.font = `900 ${h * 0.78}px ${F9}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', w / 2, h * 0.54); }, { px: 900, doppel: false, leucht: 0.3 }); p.position.set(0, 1.84, 0.262); p.scale.setScalar(0.8); g.add(p);
  const e = blattTex('echt'), m = mesh(new THREE.PlaneGeometry(SB, SH), new THREE.MeshStandardMaterial({ map: e, roughness: 0.45, emissive: 0xffffff, emissiveMap: e, emissiveIntensity: 0.22, alphaTest: 0.5 }), { oid: newId(), p: [0, 1.06, 0.262] }); g.add(m);
  const s = new Aufkleber(); s.g.position.set(-0.012, 1.065, 0.266); s.g.rotation.z = -0.07; g.add(s.g); g.userData = { kleber: s, echt: m };
  // Plakat (Wasserzeichen) an beiden Seiten
  for (const q of [-1, 1]) { const t = plakat(0.42, 0.54); t.position.set(q * 0.364, 1.16, 0); t.rotation.y = (q * Math.PI) / 2; g.add(t); }
  return g;
}
const ROTZ = 0xe5252f;
// Einkaufsroller, Vorderseite +z, Ursprung Boden; Griffhoehe GRIFF
export function roller(W) { const g = new THREE.Group(), B = new Bau(W); B.kasten('farbe', [0.4, 0.5, 0.38], [0, 0.36, 0], { c: 0x12835a }); B.kasten('farbe', [0.42, 0.06, 0.4], [0, 0.62, 0], { c: 0x0c6445 }); B.stange('metall', 0.014, [-0.14, 0.1, -0.21], [-0.14, 0.86, -0.25], { c: 0x3a3c48 }); B.stange('metall', 0.014, [0.14, 0.1, -0.21], [0.14, 0.86, -0.25], { c: 0x3a3c48 }); B.stange('metall', 0.02, [-0.15, 0.86, -0.25], [0.15, 0.86, -0.25], { c: 0xd8503a }); g.add(B.fertig()); const r = [-1, 1].map((s) => { const q = new Bau(W); q.rohr('farbe', 0.085, 0.085, 0.035, [0, 0, 0], { c: 0x23242c, n: 20, r: [0, 0, Math.PI / 2] }); q.kasten('metall', [0.04, 0.14, 0.03], [0, 0, 0], { c: 0xd8dde4 }); const x = q.fertig(); x.position.set(s * 0.22, 0.085, 0); g.add(x); return x; }); for (const s of [1, -1]) { const t = banner(0.36, 0.4); t.position.set(s * 0.203, 0.36, 0); t.rotation.y = (s * Math.PI) / 2; g.add(t); } g.userData.raeder = r; return g; }

// ---------- Handy ----------
export const PB = 900, PH = 1680;
export const schirm = () => canvasTex(PB, PH, (c) => { c.fillStyle = '#222'; c.fillRect(0, 0, PB, PH); });
export const T9 = (c, s, x, y, g, f = TU, b = PB - 90) => { c.font = `900 ${g}px ${F9}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(s, x, y, b); };
export const kasten = (c, x, y, w, h, r, f, rand) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); if (rand) { c.lineWidth = 10; c.strokeStyle = rand; c.stroke(); } };
// Bezahlseite (erfunden): nr 0..16 Ziffern, fertig 0..1, boese 0..1 (Brille und Grinsen am P)
export function seite(c, { nr = 0, fertig = 0, boese = 0, t = 0, druck = 0 } = {}) {
  const gr = c.createLinearGradient(0, 0, 0, PH), q = boese; gr.addColorStop(0, q > 0.5 ? '#7a1020' : '#eaf6ff'); gr.addColorStop(1, q > 0.5 ? '#e5252f' : '#ffffff'); c.fillStyle = gr; c.fillRect(0, 0, PB, PH);
  c.fillStyle = q > 0.5 ? '#2a0610' : '#1673d1'; c.fillRect(0, 0, PB, 190); T9(c, q > 0.5 ? 'ABZOCKE' : 'PARKEN', PB / 2, 102, 112, '#fff');
  const py = 440, r = 170 * (1 + 0.14 * Math.sin(Math.PI * klemm(q)) + 0.012 * Math.sin(t * 5)); c.save(); c.translate(PB / 2, py); c.rotate(0.05 * q * Math.sin(t * 9)); kasten(c, -r, -r, 2 * r, 2 * r, 54, '#1673d1', '#ffffff'); T9(c, 'P', 0, 14, r * 1.6, '#fff');
  if (q > 0) { const y = misch(-420, -62, weich(0, 0.8, q)); c.fillStyle = TU; c.fillRect(-r * 1.06, y - 30, r * 2.12, 26); for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * 82 - 70, y - 28, 140, 92, 34); c.fill(); } const k = weich(0.5, 1, q); if (k > 0) { c.beginPath(); c.moveTo(-118 * k, 78); c.quadraticCurveTo(0, 78 + 120 * k, 118 * k, 78); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 12; c.strokeStyle = TU; c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 38 * k, 78); c.lineTo(i * 38 * k, 78 + (58 - Math.abs(i) * 14) * k); c.lineWidth = 6; c.stroke(); } } } c.restore();
  T9(c, 'KARTENNUMMER', PB / 2, 740, 78, q > 0.5 ? '#fff' : '#33405e'); kasten(c, 60, 800, PB - 120, 170, 30, '#ffffff', q > 0.5 ? '#2a0610' : '#1673d1'); c.fillStyle = TU; for (let i = 0; i < 16; i++) { const x = 118 + i * 41 + Math.floor(i / 4) * 24; c.beginPath(); c.arc(x, 885, i < nr ? 15 : 5, 0, TAU); c.fill(); }
  const z = 1 - 0.05 * druck; c.save(); c.translate(PB / 2, 1230); c.scale(z, z); kasten(c, -370, -130, 740, 260, 60, q > 0.5 ? '#2a0610' : GRUEN); T9(c, '2,00 €', 0, 10, 170, '#fff'); c.restore();
  if (fertig > 0) { const k = 1 + 0.25 * Math.sin(Math.PI * klemm(fertig)); c.globalAlpha = klemm(fertig * 3); c.fillStyle = 'rgba(15,157,107,.97)'; c.fillRect(0, 190, PB, PH - 190); c.globalAlpha = 1; c.save(); c.translate(PB / 2, 690); c.scale(k * klemm(fertig * 2), k * klemm(fertig * 2)); c.beginPath(); c.arc(0, 0, 230, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(-110, 10); c.lineTo(-30, 95); c.lineTo(125, -95); c.lineWidth = 58; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = GRUEN; c.stroke(); c.restore(); T9(c, 'FERTIG', PB / 2, 1130, 190, '#fff'); }
}
// Handy in der Hand einer Figur (cm). bild: 'code' (Sucher), 'minus', 'piep', 'rueck'
export const handyHand = (bild = 'code', { gross = 1, farbe = '#2b2a33', t = 0 } = {}) => (c, z) => {
  const F = z.farbe || ((h) => h), b = 12 * gross, h = 21 * gross; c.save(); c.translate(-b / 2, -h + 4.5 * gross); c.lineJoin = 'round'; c.beginPath(); c.roundRect(0, 0, b, h, 2); c.lineWidth = 1.8; c.strokeStyle = F(TU); c.stroke(); c.fillStyle = F(farbe); c.fill();
  if (bild === 'rueck') { c.fillStyle = F(TU); for (const x of [0.25, 0.52]) { c.beginPath(); c.arc(b * x, h * 0.13, b * 0.1, 0, TAU); c.fill(); } } else { c.save(); c.beginPath(); c.roundRect(b * 0.07, h * 0.05, b * 0.86, h * 0.9, 1); c.clip(); c.fillStyle = F(bild === 'minus' ? '#e5252f' : bild === 'piep' ? GRUEN : '#dff0ff'); c.fillRect(0, 0, b, h); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (bild === 'minus') { c.fillStyle = F('#ffffff'); c.font = `900 ${h * 0.12}px ${F9}`; c.fillText('KONTO', b / 2, h * 0.24, b * 0.8); c.font = `900 ${h * 0.118}px ${F9}`; c.fillText('−1.900 €', b / 2, h * 0.46 + 0.2 * Math.sin(t * 20)); } else if (bild === 'piep') { c.strokeStyle = F('#ffffff'); c.lineWidth = b * 0.13; c.lineCap = 'round'; c.beginPath(); c.moveTo(b * 0.28, h * 0.5); c.lineTo(b * 0.44, h * 0.6); c.lineTo(b * 0.74, h * 0.38); c.stroke(); } else blatt(Object.assign(c), b * 0.9, b * 1.1, 'falsch', F); c.restore(); } c.restore(); };

// ---------- Platz ----------
export const CARX = 7.1, CARZ = 4.15;
export function platz(R, st = 'tag', { autos = 1, sperre = [], nachbarn = true } = {}) {
  const o = stadt(R, { stimmung: st, parkuhren: false, schatten: 26 }); fernwelt(o, { ort: 'stadt' }); leben(o, { ort: 'stadt', autos, spuren: [-1], dichte: 0.9, sperre, tauben: 0 }); if (o.punkte.verbotsschild) o.punkte.verbotsschild.visible = false;
  const a = automat(o.W); a.position.set(AX, GH, AZ); a.rotation.y = Math.PI; o.scene.add(a); o.automat = a; o.kleber = a.userData.kleber;
  if (nachbarn) for (const [x, art, f] of [[13.4, 'kombi', 0x19b5a8], [-9.3, 'gelaende', 0x3f7fe0], [-15.4, 'limo', 0xd8408a]]) { const w = new Fahrzeug(art, { farbe: f, schild: 'PARKT', grob: true }); w.g.position.set(x, 0, CARZ); o.scene.add(w.g); w.zeige({}, 0); }
  const p = plakat(0.95, 1.2); p.position.set(-5.6, GH + 1.55, 9.5); p.rotation.y = Math.PI; o.scene.add(p); const p2 = plakat(0.8, 1.0); p2.position.set(0.42, GH + 1.62, 9.42); p2.rotation.y = Math.PI; o.scene.add(p2); // Plakat an der Baeckereiwand
  return o;
}
export const gaunerauto = (o, opt = {}) => { const a = new Fahrzeug('limo', { farbe: 0xffb81c, schild: 'GAUNER 1', glasSeite: 0.35, ...opt }); a.g.position.set(CARX, 0, CARZ); o.scene.add(a.g); return a; };
// Warteschlange rechts vom Automaten (Bild), schaut nach +x
export const PLATZ_S = [0.55, -0.35, -1.25, -2.15];

// Laptop: Ursprung Scharnier unten, Tasten nach +x, Schirm schaut nach +x; Deckel aussen mit Wasserzeichen
export function laptop(W) {
  const g = new THREE.Group(), B = new Bau(W), L = new THREE.Group(), T = canvasTex(1080, 900, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); }); B.kasten('glanz', [0.27, 0.018, 0.4], [0.135, 0, 0], { c: 0x3a3c48 }); for (let i = 0; i < 4; i++) for (let k = 0; k < 11; k++) B.kasten('farbe', [0.024, 0.008, 0.026], [0.04 + i * 0.03, 0.012, -0.165 + k * 0.033], { c: 0xe8ecf4 }); B.kasten('farbe', [0.07, 0.006, 0.12], [0.215, 0.011, 0], { c: 0x6a6e80 }); g.add(B.fertig());
  const D = new Bau(W); D.kasten('glanz', [0.016, 0.34, 0.41], [0, 0.17, 0], { c: 0x3a3c48 }); L.add(D.fertig()); const s = mesh(new THREE.PlaneGeometry(0.384, 0.32), new THREE.MeshBasicMaterial({ map: T, color: new THREE.Color(1.35, 1.35, 1.35), fog: false }), { p: [0.009, 0.17, 0], r: [0, Math.PI / 2, 0], oid: newId(), cast: false, recv: false }), a = tafel(0.3, 0.26, (c, w, h) => { c.fillStyle = '#ffc21f'; c.fillRect(0, 0, w, h); zeichen(c, w, h, TU, 0.2, 0.55); }, { px: 1500, leucht: 0.25 }); a.position.set(-0.0095, 0.17, 0); a.rotation.y = -Math.PI / 2; L.add(s, a); L.rotation.z = 0.16; g.add(L); g.userData = { T, s }; return g;
}
// Ladenseite auf dem Laptop (erfunden): goldenes Lenkrad
export function laden(c, { da = 0, maus = [800, 700], klick = 0, kauf = 0, t = 0 } = {}) {
  const w = 1080, h = 900, gr = c.createRadialGradient(w / 2, 400, 60, w / 2, 400, 700); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(1, '#ffb62e'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w / 2, 400); c.globalAlpha = 0.35; c.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, -900); c.lineTo(60, -900); c.fill(); } c.globalAlpha = 1; c.rotate(0.25 * Math.sin(t * 2) + (1 - da) * 4); const k = 0.15 + 0.85 * da + 0.1 * Math.sin(Math.PI * da); c.scale(k, k);
  for (const [l, f] of [[84, TU], [58, '#f0a800'], [22, '#ffe98a']]) { c.lineWidth = l; c.strokeStyle = f; c.lineCap = 'butt'; c.beginPath(); c.arc(0, 0, 205, 0, TAU); c.stroke(); if (l > 30) for (const a of [0, Math.PI, Math.PI / 2]) { c.beginPath(); c.moveTo(Math.cos(a) * 50, Math.sin(a) * 50); c.lineTo(Math.cos(a) * 190, Math.sin(a) * 190); c.stroke(); } } c.beginPath(); c.arc(0, 0, 78, 0, TAU); c.fillStyle = '#ffc61f'; c.fill(); c.lineWidth = 14; c.strokeStyle = TU; c.stroke(); T9(c, '€', 0, 6, 110, TU); c.restore();
  kasten(c, 0, 0, w, 120, 0, TU); T9(c, 'GOLDENES LENKRAD', w / 2, 64, 88, '#ffd21f', w - 60); const q = 1 - 0.06 * klick; c.save(); c.translate(w / 2, 790); c.scale(q, q); kasten(c, -400, -78, 800, 156, 40, kauf > 0 ? GRUEN : ROT, TU); T9(c, kauf > 0 ? 'BESTELLT!' : 'KAUFEN 1.900 €', 0, 6, 92, '#fff', 740); c.restore();
  c.save(); c.translate(...maus); c.scale(4.6, 4.6); c.beginPath(); for (const [x, y] of [[0, 0], [0, 17], [4, 13.4], [7, 20], [10, 18.6], [7, 12.4], [12.4, 12]]) c.lineTo(x, y); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.7; c.strokeStyle = TU; c.stroke(); c.restore();
}
// Hildes Finger ganz nah: Spitze im Ursprung, zeigt nach +y, Nagel nach +z
export function finger(W) { const g = new THREE.Group(), id = newId(), m = mat(0x1a1620, { roughness: 0.4 }); g.add(mesh(new THREE.CapsuleGeometry(0.03, 1.1, 8, 20), m, { p: [0, -0.6, 0], oid: id })); const n = mesh(new THREE.SphereGeometry(1, 24, 16), mat(0xe5252f, { roughness: 0.18, emissive: 0x550810 }), { p: [0, -0.005, 0.024], oid: newId() }); n.scale.set(0.022, 0.05, 0.012); g.add(n); return g; }
// Seite "Karte sperren" auf Lenas Handy
export function sperren(c, { zahl = 0, ruf = 0, zu = 0, t = 0 } = {}) {
  c.fillStyle = zu > 0 ? '#0f9d6b' : '#22304e'; c.fillRect(0, 0, PB, PH); T9(c, 'SPERREN', PB / 2, 150, 130, '#fff'); const S = ['116', '116'], y = 400;
  S.forEach((s, i) => { const k = klemm(zahl - i); if (k > 0) { c.save(); c.translate(PB / 2 + (i ? 222 : -222), y); const q = 1 + 0.4 * (1 - k); c.scale(q, q); T9(c, s, 0, 0, 212, '#ffd21f'); c.restore(); } });
  const w = zu > 0 ? 0 : 0.02 * Math.sin(t * 24); c.save(); c.translate(PB / 2, 860); c.rotate(-0.06 + w); kasten(c, -350, -215, 700, 430, 46, '#8a5ab0', TU); c.fillStyle = '#ffd88a'; c.beginPath(); c.roundRect(-290, -90, 120, 90, 16); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(-275 + i * 34 + Math.floor(i / 4) * 22, 70, 12, 0, TAU); c.fill(); } T9(c, 'LENA', -180, 150, 70, '#fff');
  if (zu > 0) { const k = 1 + 0.9 * (1 - klemm(zu)); c.scale(k, k); c.beginPath(); c.arc(0, -40, 105, Math.PI, 0); c.lineWidth = 46; c.strokeStyle = TU; c.stroke(); c.lineWidth = 22; c.strokeStyle = '#dfe5ee'; c.stroke(); kasten(c, -160, -40, 320, 250, 36, '#ffc21f', TU); c.fillStyle = TU; c.beginPath(); c.arc(0, 65, 36, 0, TAU); c.fill(); c.fillRect(-15, 70, 30, 80); } c.restore();
  if (zu > 0) T9(c, 'GESPERRT', PB / 2, 1235, 160, '#fff'); else { const p = 1 + 0.06 * Math.sin(t * 14) * ruf; c.beginPath(); c.arc(PB / 2, 1235, 115 * p, 0, TAU); c.fillStyle = '#2fd07a'; c.fill(); c.save(); c.translate(PB / 2, 1235); c.rotate(-0.8 + 0.12 * Math.sin(t * 30) * ruf); c.lineWidth = 34; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, -42, 62, 0.35, Math.PI - 0.35); c.stroke(); c.restore(); }
}
// Erfundene Euroscheine fuer den Geldregen
const scheinE = (n, f, h, d) => canvasTex(320, 160, (c) => { c.fillStyle = f; c.fillRect(0, 0, 320, 160); c.strokeStyle = d; c.lineWidth = 8; c.strokeRect(9, 9, 302, 142); c.fillStyle = h; c.beginPath(); c.ellipse(160, 80, 62, 54, 0, 0, TAU); c.fill(); c.fillStyle = d; c.font = `900 92px ${F9}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('€', 160, 86); c.font = `900 34px ${F9}`; for (const x of [56, 264]) for (const y of [38, 124]) c.fillText(n, x, y); });
export const euro = (g = 0.27) => [['100', '#7fcf7a', '#d6f3c8', '#1c6a36', 0.55], ['50', '#f0a860', '#ffe2b8', '#8a4414', 0.45]].map(([n, f, h, d, anteil], i) => { const q = new THREE.PlaneGeometry(g, g * 0.5, 6, 1).rotateX(-Math.PI / 2), P = q.attributes.position; for (let k = 0; k < P.count; k++) P.setY(k, (i ? -0.14 : 0.14) * g * Math.cos((P.getX(k) / g) * Math.PI)); q.computeVertexNormals(); return { geo: q, mat: mat(0xffffff, { map: scheinE(n, f, h, d), side: THREE.DoubleSide, roughness: 0.9 }), anteil, hell: 1.2 }; });
