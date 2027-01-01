// Folge "luege": Kueche, Tuer, Omas Torte, Plueschhund, Konfettikanone, Kopf von innen
import * as THREE from 'three';
import { mat, mesh, newId, rng, canvasTex } from './engine.js';
import { klemm, weich, stoss, misch } from './folge.js';
import { fliege } from './fahrten.js';
import { Bau, werkstoffe, tafel, tusche, vielfach } from './aussen_bau.js';
import { raumlicht, rund } from './innen_teile.js';
import { LOOKS, variante, Figur } from './figur.js';
export { THREE, mat, mesh, newId, rng, canvasTex, klemm, weich, stoss, misch, Bau, werkstoffe, tafel, tusche, vielfach, raumlicht, rund, LOOKS, variante, Figur };
export const V = THREE.Vector3;
export function malflaeche(b, h, male, { px = 600, durch = false, leucht = 0.1, doppel = false, rund = 0, oben = 1 } = {}) {
  const w = Math.round(b * px), H = Math.round(h * px), c = document.createElement('canvas'); c.width = w; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshStandardMaterial({ map: t, transparent: durch, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: leucht, envMapIntensity: 0.4, side: doppel ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2 })); m.userData.oid = newId(); let alt; const x = c.getContext('2d');
  m.userData.male = (k) => { const s = JSON.stringify(k); if (s === alt) return; alt = s; x.save(); x.clearRect(0, 0, w, H); male(x, w, H, k); x.restore(); t.needsUpdate = true; }; return m;
}
export const SCHRIFT = '"Libre Franklin", "Liberation Sans", sans-serif';
export function schreibe(c, s, x, y, g, { f = '#181420', a = 'center', b = 900, max } = {}) { c.fillStyle = f; c.textAlign = a; c.textBaseline = 'middle'; c.font = `${b} ${g}px ${SCHRIFT}`; const m = c.measureText(s).width; if (max && m > max) c.font = `${b} ${(g * max) / m}px ${SCHRIFT}`; c.fillText(s, x, y); }
export const feder = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(11 * u) * (1 - u * u * u));
export function funkeln(n = 14, r = 0.7) { const g = new THREE.Group(), Z = rng(9), tex = canvasTex(128, 128, (c) => { c.translate(64, 64); c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.7854, q = i % 2 ? 12 : 60; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); }), S = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: 0xffe07a })); m.userData.kind = 'noink'; m.renderOrder = 7; g.add(m); return { m, p: [(Z() - 0.5) * 2 * r, 0.2 + Z() * 1.3, (Z() - 0.5) * 2 * r], f: Z() * 6, v: 2.2 + Z() * 2 }; });
  return { g, zeige(u, t, cam) { g.visible = u > 0.01; for (const { m, p, f, v } of S) { const s = Math.max(0, Math.sin(t * v + f)) ** 2; m.position.set(p[0], p[1] + 0.05 * Math.sin(t + f), p[2]); m.quaternion.copy(cam.quaternion); m.scale.setScalar(0.001 + 0.17 * s * u); } } }; }
export const LOOK = { sat: 1.12, con: 1.05, lift: [0, 0, 0.01] };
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
  if (!labor) { const F = [0xe8404a, 0xffc21e, 0x2f8fe0, 0x43b45a, 0xff8a3c, 0x8a5fd0]; let v = null; for (let i = 0; i <= 26; i++) { const x = -3 + i * 6 / 26, y = 2.93 - 0.2 * Math.abs(Math.sin(i / 26 * Math.PI * 3)); if (v) B.stange('farbe', 0.008, v, [x, y, ZW + 0.1], { c: 0xffffff }); v = [x, y, ZW + 0.1]; if (i % 26) B.profil('farbe', [[-0.075, 0], [0.075, 0], [0, -0.17]], 0.008, { p: [x, y, ZW + 0.1], c: F[i % 6] }); } }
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
  return { scene, W, li, add, tisch, hocker, cam: null, look: LOOK };
}

export class AmTisch { constructor(look, opt) { this.f = new Figur(look, opt); this.a = new Figur(look, { ...opt, schatten: false, bodenschatten: false }); this.g = this.f.g; this.a.netz.material.depthTest = false; for (const m of [this.a.netz]) m.renderOrder = 6; this.a.tiefe.material.depthTest = false; }
  dazu(o) { o.add(this.f.g, this.a.g); return this; }
  weg() { this.f.g.visible = this.a.g.visible = false; }
  zeige(p0, cam, t, arme = 'lr') { const p = { raum: 0.45, ...p0 }; this.f.g.visible = true; this.f.zeige(p, cam, t); this.a.g.visible = !!arme; if (arme) { this.a.g.position.copy(this.f.g.position); this.a.zeige({ ...p, nurArme: arme }, cam, t); } } }

// ---------- Figuren ----------
const WZ = ['@die.psyche_22', '22'];
export const PAPA = variante(LOOKS.dale, { haar: 'kurz', haarfarbe: '#3a2a26', bart: 'stoppel', brille: null, guertel: null, kleidung: 'tshirt', farbe: '#ff7a1e', innen: '#ffffff', hose: '#34406a', brust: WZ, gesicht: { augen: 'offen', brauen: 'frech', mund: 'grinsen' } });
export const LILLI = variante(LOOKS.junge, { haar: 'zoepfe', haarfarbe: '#e0a83c', hut: null, kleidung: 'tshirt', farbe: '#2fb0a0', innen: '#2fb0a0', hose: '#7a4fc0', streifen: null, saat: 1.3, gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } });
export const OMA = variante(LOOKS.kuchendame, { haar: 'dutt', farbe: '#8a4fb4', muster: 'punkte' });
for (const l of [PAPA, LILLI, OMA]) l.glanz = l.haarfarbe;
export const GL = 0.68, MY = 0.17; // Mia steht am Tisch auf einem Tritt (MY hoch)
export const licht = (ton = '#fff6ea', rand = '#ffe0b0', seite = -1) => ({ ton, seite, rand, stufe: LOOK });
export const schnitte = (cam, L, t, o = { wackeln: 0.005 }) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; fliege(cam, L[i][1], t, { ...o, ...(L[i][2] || {}) }); return i; };
// Figur, die auf die Stelle p (Boden) gestellt wird
export const F = {
  froh: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, frech: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, staunt: { augen: 'gross', brauen: 'hoch', mund: 'o' },
  sauer: { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei' }, platt: { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, lacht: { augen: 'zu', brauen: 'hoch', mund: 'grinsen' },
};
// ---------- Plakat mit dem Zeichen des Kanals ----------
export function plakat(b = 0.42, { rahmen = 0xffffff } = {}) {
  const h = b * 4 / 3, g = new THREE.Group(), T = tafel(b, h, (c, w, H) => { c.fillStyle = '#6b44cb'; c.fillRect(0, 0, w, H); schreibe(c, '@die.psyche_22', w / 2, H * 0.13, w * 0.15, { f: '#f6f1e6', max: w * 0.88 }); schreibe(c, '22', w / 2, H * 0.62, w * 0.8, { f: '#f6f1e6', max: w * 0.86 }); }, { px: 1100, leucht: 0.25, radius: 0 });
  const R = mesh(rund(b + 0.05, h + 0.05, 0.03, 0.008), mat(rahmen), { oid: newId() }); R.position.z = -0.018; g.add(R, T); return g;
}
// ---------- Kueche: Blick nach -z, Tischplatte bei KT ----------
export const KT = 0.5, KW = -1.75;
export function kueche(R, { abend = 0, tisch = true, bild = true } = {}) {
  const scene = new THREE.Scene(), W = werkstoffe({}), B = new Bau(W), D = new Bau(W), id = newId(), add = (...a) => scene.add(...a); scene.background = new THREE.Color(0x3a2a3a);
  const li = raumlicht(scene, R, { sonne: [-3.4, 5.2, 5.0], ziel: [0, 0.6, -0.4], farbe: abend ? 0xffc080 : 0xfff2da, k: abend ? 1.7 : 2.4, himmel: abend ? 0xb8a8d8 : 0xeaf2ff, boden: 0x9a8060, hemi: abend ? 1.0 : 1.3, umwelt: 0.6, wand: 0x8a7a68, weite: 3.4, karte: 3072 });
  for (let i = -8; i < 8; i++) for (let j = 0; j < 12; j++) B.boden('farbe', 0.4, 0.4, [i * 0.4 + 0.2, 0, KW + 0.2 + j * 0.4], { c: (i + j) & 1 ? 0xfff4ea : 0x9fc4e8, id });
  const wc = 0xffdfe0; D.kasten('farbe', [6.6, 3.2, 0.12], [0, 1.6, KW - 0.06], { c: wc }); for (const s of [-1, 1]) D.kasten('farbe', [0.12, 3.2, 9], [s * 3.1, 1.6, 2], { c: 0xf6c4c8 }); D.kasten('leucht', [6.6, 0.1, 9], [0, 3.0, 2], { c: 0xf6e6cc, l: 0.95 });
  // Unterschraenke, Arbeitsplatte, Fliesen
  const gr = 0x5b86d8, gd = 0x4a70bd; for (let i = -4; i < 4; i++) { const x = i * 0.56 + 0.28 - 0.1; if (i === 3) continue; B.kasten('farbe', [0.54, 0.74, 0.5], [x, 0.47, KW + 0.27], { c: gr }); B.kasten('farbe', [0.44, 0.44, 0.02], [x, 0.4, KW + 0.53], { c: gd }); B.stange('metall', 0.012, [x - 0.08, 0.72, KW + 0.55], [x + 0.08, 0.72, KW + 0.55], { c: 0xf0d48a }); }
  B.kasten('farbe', [3.9, 0.1, 0.5], [-0.38, 0.05, KW + 0.24], { c: 0x2c2a34 }); B.kasten('farbe', [3.95, 0.06, 0.58], [-0.38, 0.87, KW + 0.29], { c: 0xb9763f });
  const fl = newId(); for (let i = -15; i < 10; i++) for (let j = 0; j < 3; j++) D.kasten('glanz', [0.145, 0.145, 0.02], [i * 0.155 - 0.02, 0.98 + j * 0.155, KW + 0.012], { c: (i * 7 + j * 3) % 5 === 0 ? 0xffb3c0 : 0xfffaf6, id: fl });
  // Fenster (links), Oberschraenke (rechts), Regal
  const fx = -0.62; B.kasten('leucht', [0.8, 0.8, 0.02], [fx, 1.92, KW + 0.01], { c: abend ? 0xffb070 : 0xbfe8ff, l: 1.05 }); if (!abend) { B.geo('leucht', new THREE.CircleGeometry(0.2, 24), { p: [fx - 0.2, 1.6, KW + 0.024], c: 0x8fd07a, l: 1 }); B.geo('leucht', new THREE.CircleGeometry(0.15, 24), { p: [fx + 0.14, 1.58, KW + 0.026], c: 0x6fbf66, l: 1 }); }
  for (const x of [-0.42, 0, 0.42]) B.kasten('farbe', [0.05, 0.9, 0.06], [fx + x, 1.92, KW + 0.04], { c: 0xffffff }); for (const y of [1.5, 1.92, 2.34]) B.kasten('farbe', [0.9, 0.05, 0.06], [fx, y, KW + 0.04], { c: 0xffffff }); B.kasten('farbe', [1.0, 0.04, 0.16], [fx, 1.48, KW + 0.09], { c: 0xffffff });
  for (let i = 0; i < 11; i++) B.kasten('farbe', [0.09, 0.2 + 0.03 * Math.abs(Math.sin(i * 1.57)), 0.02], [fx - 0.47 + i * 0.094, 2.34, KW + 0.1], { c: i % 2 ? 0xe8404a : 0xfff6e8 });
  for (let i = 0; i < 3; i++) B.rohr('farbe', 0.05, 0.04, 0.09, [fx - 0.28 + i * 0.28, 1.545, KW + 0.1], { c: 0xd8683a, n: 18 }), B.geo('farbe', new THREE.SphereGeometry(0.07, 12, 9), { p: [fx - 0.28 + i * 0.28, 1.65, KW + 0.1], s: [1, 1.1, 1], c: 0x4fae58 });
  for (let i = 0; i < 2; i++) { const x = 0.72 + i * 0.56; B.kasten('farbe', [0.54, 0.7, 0.3], [x + 0.18, 2.2, KW + 0.17], { c: gr }); B.kasten('farbe', [0.42, 0.56, 0.02], [x + 0.18, 2.2, KW + 0.33], { c: gd }); }
  // Topf, Toaster, Obstschale auf der Platte; Kuehlschrank rechts
  B.rohr('glanz', 0.13, 0.13, 0.17, [0.42, 0.985, KW + 0.3], { c: 0xe8404a, n: 30 }); B.rohr('glanz', 0.135, 0.135, 0.025, [0.42, 1.08, KW + 0.3], { c: 0xc92f3a, n: 30 }); B.geo('farbe', new THREE.SphereGeometry(0.025, 12, 9), { p: [0.42, 1.11, KW + 0.3], c: 0x2c2a34 });
  B.geo('glanz', rund(0.3, 0.19, 0.16, 0.04), { p: [-1.1, 0.995, KW + 0.28], c: 0xffc21e }); for (const [x, c] of [[-0.3, 0xff8a1e], [-0.16, 0x7ac04a], [-0.23, 0xe8323c]]) B.geo('farbe', new THREE.SphereGeometry(0.065, 16, 12), { p: [x, 1.0 + (c === 0xe8323c ? 0.06 : 0), KW + 0.3], c }); B.rohr('farbe', 0.1, 0.17, 0.07, [-0.23, 0.94, KW + 0.3], { c: 0xffffff, n: 26 });
  B.geo('glanz', rund(0.78, 1.95, 0.62, 0.05), { p: [1.62, 0.99, KW + 0.32], c: 0xfff3f0 }); B.kasten('farbe', [0.79, 0.015, 0.02], [1.62, 1.3, KW + 0.635], { c: 0x9a8a98 }); for (const [a, b] of [[0.75, 1.15], [1.42, 1.7]]) B.stange('metall', 0.016, [1.3, a, KW + 0.67], [1.3, b, KW + 0.67], { c: 0xc8ced8 });
  add(B.fertig(), D.fertig({ schatten: false }));
  // Haengelampe
  { const g = new Bau(W); g.stange('farbe', 0.008, [0, 2.45, 0], [0, 3, 0], { c: 0x2c2a34 }); g.rohr('glanz', 0.2, 0.05, 0.17, [0, 2.4, 0], { c: 0xffc21e, n: 32 }); g.geo('leucht', new THREE.SphereGeometry(0.06, 14, 10), { p: [0, 2.31, 0], c: 0xfff4d0 }); const q = g.fertig(); q.position.set(0.15, 0.15, -0.3); add(q); }
  const pl = plakat(0.36); pl.position.set(0.22, 1.9, KW + 0.04); pl.visible = bild; add(pl);
  const ti = new THREE.Group(); { const T = new Bau(W); T.geo('farbe', rund(1.7, 0.055, 0.72, 0.025), { p: [0, KT - 0.0275, 0], c: 0xfff6ea }); T.geo('farbe', rund(1.72, 0.03, 0.74, 0.014), { p: [0, KT - 0.06, 0], c: 0xffc21e }); for (const x of [-0.74, 0.74]) for (const z of [-0.28, 0.28]) T.rohr('farbe', 0.03, 0.04, KT - 0.06, [x, (KT - 0.06) / 2, z], { c: 0xe0894a, n: 16 }); ti.add(T.fertig()); } ti.visible = tisch; add(ti);
  return { scene, W, li, add, tisch: ti, plakat: pl, look: LOOK };
}

export const haken = (x, t, text, [a, b], y = 300) => { const u = Math.min(1, (t - a + 0.12) / 0.12), v = 1 - klemm((t - b + 0.15) / 0.15); if (v <= 0) return; x.save(); x.globalAlpha = v; x.translate(540, y); x.rotate(-0.045); const s = 0.9 + 0.1 * u; x.scale(s, s); x.font = `900 124px ${SCHRIFT}`; x.textAlign = 'center'; x.lineJoin = 'round'; text.forEach((z, i) => { x.lineWidth = 30; x.strokeStyle = '#14101c'; x.strokeText(z, 0, i * 124); x.fillStyle = i === text.length - 1 ? '#ffffff' : '#ffd21e'; x.fillText(z, 0, i * 124); }); x.restore(); };
// ---------- Zeichnung am Kopf: Kirsche und Sahne (Pose-Feld vorne) ----------
const P = [[-0.5, 0.62, 0.15], [-0.22, 0.76, 0.17], [0.08, 0.8, 0.17], [0.36, 0.7, 0.15], [0.58, 0.5, 0.13], [-0.68, 0.38, 0.11], [0.72, -0.12, 0.1], [-0.3, -0.52, 0.12]];
export const schmutz = ({ sahne = 1, kirsche = 1, wackel = 0, konfetti = 0 } = {}) => (c, S, L) => {
  c.save(); c.translate(S.kopf[0], -S.kopf[1]); c.rotate(S.kopfneig || 0); c.lineWidth = 0.045; c.strokeStyle = '#1c1320';
  const Q = P.slice(0, Math.round(P.length * sahne)).map(([x, y, r]) => [x, y, y > 0.35 ? r * 1.45 : r]); for (const rand of [1, 0]) Q.forEach(([x, y, r]) => { const d = rand ? 0.045 : 0; c.beginPath(); c.ellipse(x, y, r + d, r * 0.86 + d, 0, 0, 7); c.fillStyle = rand ? '#1c1320' : '#fff8ee'; c.fill(); if (rand) return; c.beginPath(); c.ellipse(x - r * 0.25, y + r * 0.35, r * 0.4, r * 0.22, 0.2, 0, 7); c.fillStyle = '#ffc9d8'; c.fill(); });
  if (kirsche > 0) { c.save(); c.translate(0.1, -1.0); c.rotate(wackel); c.scale(kirsche, kirsche); c.beginPath(); for (const [x, y, r] of [[-0.22, 0.02, 0.15], [0.02, -0.02, 0.18], [0.25, 0.03, 0.14]]) { c.moveTo(x + r, y); c.ellipse(x, y, r, r * 0.8, 0, 0, 7); } c.stroke(); c.fillStyle = '#fff8ee'; c.fill(); c.beginPath(); c.arc(0.02, -0.28, 0.2, 0, 7); c.fillStyle = '#e0182e'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(-0.05, -0.35, 0.06, 0.04, -0.6, 0, 7); c.fillStyle = '#ffd0d4'; c.fill(); c.beginPath(); c.moveTo(0.02, -0.46); c.quadraticCurveTo(0.06, -0.72, 0.28, -0.8); c.lineWidth = 0.055; c.strokeStyle = '#2c7a34'; c.stroke(); c.restore(); }
  if (konfetti) { const Z = rng(7), F = ['#ff3b5c', '#ffd21f', '#2fb9ff', '#4fe06a', '#c65bff']; for (let i = 0; i < 16; i++) { const a = -2.7 + 2.3 * Z(), r = 0.86 + 0.16 * Z(); c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r); c.rotate(Z() * 6); c.fillStyle = F[i % 5]; c.fillRect(-0.085, -0.05, 0.17, 0.1); c.lineWidth = 0.018; c.strokeRect(-0.085, -0.05, 0.17, 0.1); c.restore(); } }
  c.restore(); };
// ---------- Omas Torte: r 0.2, h 0.3. loch(k): 0 heil, 1 Fingerspur, 2 Loch in Form von Lilli ----------
export const TR = 0.21, TH = 0.33;
const umriss = (c, w, h, d = 0) => { const s = h * 0.4, x = w / 2, y = h * 0.52; c.beginPath(); c.ellipse(x, y, s * 0.5 + d, s * 0.52 + d, 0, 0, 7); for (const q of [-1, 1]) { c.moveTo(x + q * s * 0.6, y); c.ellipse(x + q * s * 0.6, y - s * 0.12, s * 0.2 + d, s * 0.5 + d, -q * 0.45, 0, 7); c.moveTo(x + q * s * 1.15, y + s * 0.55); c.ellipse(x + q * s * 1.15, y + s * 0.42, s * 0.15 + d, s * 0.16 + d, 0, 0, 7); for (let i = 0; i < 4; i++) { const a = -1.57 + q * (i - 1.3) * 0.5; c.moveTo(x, y); c.ellipse(x + q * s * 1.15 + Math.cos(a) * s * 0.24, y + s * 0.42 + Math.sin(a) * s * 0.24, s * 0.055 + d * 0.8, s * 0.13 + d * 0.8, a + 1.57, 0, 7); } } };
export function torte(o, { schild = true } = {}) {
  const g = new THREE.Group(), B = new Bau(o.W), r = TR, h = TH; o.add(g);
  B.rohr('glanz', 0.13, 0.09, 0.05, [0, 0.025, 0], { c: 0xffffff, n: 40 }); B.rohr('glanz', 0.3, 0.3, 0.02, [0, 0.06, 0], { c: 0xffffff, n: 56 }); B.rohr('farbe', r, r, h, [0, 0.07 + h / 2, 0], { c: 0xff9cc0, n: 64 });
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; B.geo('farbe', new THREE.SphereGeometry(0.036, 14, 10), { p: [Math.cos(a) * r, 0.09, Math.sin(a) * r], c: 0xfff8ee }); const l = Math.sin(a) > 0.3 ? 0.012 : 0.05 + 0.05 * ((i * 7) % 3) / 2; B.geo('farbe', new THREE.CapsuleGeometry(0.022, l, 5, 10), { p: [Math.cos(a) * (r + 0.004), 0.07 + h - l / 2, Math.sin(a) * (r + 0.004)], c: 0xfff8ee }); }
  B.rohr('farbe', r + 0.012, r + 0.012, 0.03, [0, 0.075 + h, 0], { c: 0xfff8ee, n: 60 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.2, x = Math.cos(a) * 0.15, z = Math.sin(a) * 0.15; B.geo('farbe', new THREE.SphereGeometry(0.04, 14, 10), { p: [x, 0.105 + h, z], s: [1, 0.75, 1], c: 0xffc4d8 }); B.geo('glanz', new THREE.SphereGeometry(0.03, 16, 12), { p: [x, 0.145 + h, z], c: 0xe0182e }); }
  g.add(B.fertig());
  const bo = 1.9, px = 1100, w = Math.round(bo * r * px), hh = Math.round(h * px), cv = document.createElement('canvas'); cv.width = w; cv.height = hh; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const c = cv.getContext('2d');
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.003, r + 0.003, h, 48, 1, true, -bo / 2, bo), new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3 })); m.position.y = 0.07 + h / 2; m.userData.kind = 'noink'; g.add(m); let alt = -1;
  const loch = (k) => { if (k === alt) return; alt = k; c.clearRect(0, 0, w, hh); m.visible = k > 0; if (k === 1) { c.lineCap = 'round'; c.strokeStyle = '#1c1320'; c.lineWidth = 70; const z = () => { c.beginPath(); c.moveTo(w * 0.36, hh * 0.42); c.quadraticCurveTo(w * 0.5, hh * 0.6, w * 0.66, hh * 0.5); c.stroke(); }; z(); c.strokeStyle = '#b9683a'; c.lineWidth = 56; z(); c.strokeStyle = '#8a4526'; c.lineWidth = 20; z(); }
    if (k === 2) { c.fillStyle = '#1c1320'; umriss(c, w, hh, 7); c.fill(); c.fillStyle = '#fff8ee'; umriss(c, w, hh, 2); c.fill(); c.save(); umriss(c, w, hh, -5); c.clip(); c.fillStyle = '#7c3c1e'; c.fillRect(0, 0, w, hh); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fff0dc' : '#a8582e'; c.fillRect(0, hh * (0.12 + i * 0.17), w, hh * (i % 2 ? 0.045 : 0.1)); } const Z = rng(4); for (let i = 0; i < 130; i++) { c.fillStyle = i % 2 ? 'rgba(60,24,12,.55)' : 'rgba(230,160,100,.5)'; c.beginPath(); c.arc(Z() * w, Z() * hh, 2 + Z() * 5, 0, 7); c.fill(); } const gr = c.createLinearGradient(0, hh * 0.15, 0, hh * 0.9); gr.addColorStop(0, 'rgba(30,8,4,.75)'); gr.addColorStop(0.5, 'rgba(30,8,4,.2)'); gr.addColorStop(1, 'rgba(255,220,180,.15)'); c.fillStyle = gr; c.fillRect(0, 0, w, hh); c.restore(); } tx.needsUpdate = true; };
  if (schild) { const S = new Bau(o.W); S.stange('farbe', 0.006, [0, h + 0.07, 0], [0, h + 0.24, 0], { c: 0xffffff }); g.add(S.fertig()); const t = tafel(0.24, 0.13, [['FÜR', 0.7], ['OMA', 1]], { grund: '#ffffff', farbe: '#d3141f', rand: '#1c1320', px: 1200, leucht: 0.2, radius: 0.06, doppel: true }); t.position.y = h + 0.29; g.add(t); }
  loch(0); return { g, loch };
}
// ---------- Plueschhund: sitzt, Blick +z, 0.36 hoch ----------
export function hund(o) { const g = new THREE.Group(), B = new Bau(o.W), k = (r, p, c, s = [1, 1, 1], w = 'farbe') => B.geo(w, new THREE.SphereGeometry(r, 26, 18), { p, s, c }); o.add(g);
  k(0.105, [0, 0.1, 0], 0xc98a4c, [1, 1.05, 0.9]); k(0.066, [0, 0.1, 0.055], 0xf4dcb4, [0.9, 1.1, 0.7]); k(0.1, [0, 0.27, 0.02], 0xc98a4c, [1.08, 0.95, 0.95]); k(0.052, [0, 0.245, 0.1], 0xf4dcb4, [1.25, 0.85, 0.9]); k(0.02, [0, 0.268, 0.148], 0x1c1320, [1.3, 0.9, 0.8], 'glanz');
  for (const s of [-1, 1]) { k(0.045, [s * 0.11, 0.25, 0.0], 0x8a5228, [0.55, 1.6, 0.8]); k(0.042, [s * 0.075, 0.03, 0.09], 0xc98a4c, [0.9, 0.75, 1.3]); k(0.032, [s * 0.1, 0.13, 0.05], 0xc98a4c, [0.8, 1.6, 0.9]); B.rohr('glanz', 0.021, 0.021, 0.01, [s * 0.042, 0.295, 0.11], { c: 0x1c1320, r: [Math.PI / 2, 0, 0], n: 22 }); k(0.005, [s * 0.042 - 0.006, 0.302, 0.117], 0xffffff); }
  B.geo('farbe', rund(0.05, 0.05, 0.01, 0.005), { p: [-0.045, 0.12, 0.1], r: [0, -0.3, 0.2], c: 0xe8404a }); g.add(B.fertig()); return g; }
// ---------- Konfettikanone: Rohr zeigt nach +y, kippbar (rohr.rotation), mit Zeichen ----------
export function kanone(o) { const g = new THREE.Group(), R = new THREE.Group(), B = new Bau(o.W), G = new Bau(o.W); o.add(g);
  B.rohr('glanz', 0.16, 0.19, 0.62, [0, 0.2, 0], { c: 0xe8323c, n: 48 }); B.geo('glanz', new THREE.SphereGeometry(0.16, 30, 20), { p: [0, -0.11, 0], c: 0xe8323c }); for (const [y, r] of [[-0.06, 0.172], [0.06, 0.176], [0.5, 0.2]]) B.rohr('glanz', r, r, 0.05, [0, y, 0], { c: 0xffd21e, n: 48 }); B.rohr('farbe', 0.15, 0.15, 0.01, [0, 0.515, 0], { c: 0x1c1320, n: 40 }); B.stange('farbe', 0.012, [0, -0.26, 0], [0.03, -0.36, 0.02], { c: 0xfff3d0 }); R.add(B.fertig());
  const T = tafel(0.3, 0.3, (c, w, h) => { c.fillStyle = '#ffd21e'; c.fillRect(0, 0, w, h); schreibe(c, '@die.psyche_22', w / 2, h * 0.2, w * 0.16, { f: '#1c1320', max: w * 0.92 }); schreibe(c, '22', w / 2, h * 0.64, h * 0.66, { f: '#d3141f', max: w * 0.9 }); }, { px: 1300, leucht: 0.2, radius: 0.05 }); T.position.set(0, 0.27, 0.196); R.add(T);
  for (const s of [-1, 1]) { G.geo('farbe', new THREE.TorusGeometry(0.15, 0.03, 12, 36), { p: [s * 0.21, 0.18, 0], r: [0, Math.PI / 2, 0], c: 0x8a4fc0 }); for (let i = 0; i < 4; i++) G.stange('farbe', 0.014, [s * 0.21, 0.18 + 0.14 * Math.sin(i * 0.785), 0.14 * Math.cos(i * 0.785)], [s * 0.21, 0.18 - 0.14 * Math.sin(i * 0.785), -0.14 * Math.cos(i * 0.785)], { c: 0xffd21e }); } G.stange('farbe', 0.03, [-0.24, 0.18, 0], [0.24, 0.18, 0], { c: 0x8a4fc0, n: 14 }); g.add(G.fertig(), R); R.position.y = 0.2; return { g, rohr: R, muend: () => R.localToWorld(new V(0, 0.54, 0)) }; }
// ---------- Wand mit Tuer (Oeffnung in der Mitte), steht bei z. blatt.rotation.y 0 = zu, -1.5 = weit auf ----------
export function tuer(o, z = 0.6, { farbe = 0xffdfe0, blattc = 0xffc24a } = {}) { const g = new THREE.Group(), B = new Bau(o.W), D = new Bau(o.W); g.position.z = z; o.add(g); for (const s of [-1, 1]) D.kasten('farbe', [2.2, 3, 0.08], [s * 1.6, 1.5, 0], { c: farbe }); D.kasten('farbe', [1.1, 0.94, 0.08], [0, 2.53, 0], { c: farbe }); D.kasten('farbe', [4.4, 3.2, 0.02], [0, 1.4, -0.85], { c: 0x8a5a78 });
  for (const s of [-1, 1]) { B.kasten('farbe', [0.1, 2.1, 0.13], [s * 0.53, 1.05, 0.01], { c: 0xffffff }); B.kasten('farbe', [1.6, 0.16, 0.05], [s * 1.38, 0.08, 0.05], { c: 0xffffff }); } B.kasten('farbe', [1.16, 0.1, 0.13], [0, 2.1, 0.01], { c: 0xffffff }); g.add(B.fertig(), D.fertig({ schatten: false }));
  const bl = new THREE.Group(), T = new Bau(o.W); T.kasten('farbe', [0.96, 2.04, 0.05], [0.48, 1.03, 0], { c: blattc }); for (const y of [0.55, 1.5]) for (const s of [-1, 1]) T.kasten('farbe', [0.66, 0.66, 0.02], [0.48, y, s * 0.027], { c: 0xe89a34 }); for (const s of [-1, 1]) T.geo('metall', new THREE.SphereGeometry(0.04, 16, 12), { p: [0.87, 1.02, s * 0.07], c: 0xf6e0a0 }); bl.add(T.fertig()); bl.position.set(-0.48, 0, 0); g.add(bl); return { g, blatt: bl, auf: (u) => { bl.rotation.y = 1.9 * u; } }; }
