// Folge "saft": Kueche, Kinderzimmer, Kino, Glaeser mit Saft, Keks, Muenzen, Popcorn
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
  zeige(p, cam, t, arme = 'lr') { this.f.g.visible = true; this.f.zeige(p, cam, t); this.a.g.visible = !!arme; if (arme) { this.a.g.position.copy(this.f.g.position); this.a.zeige({ ...p, nurArme: arme }, cam, t); } } }

// ---------- Figuren ----------
const WZ = ['@die.psyche_22', '22'];
export const BEN = variante(LOOKS.dale, { brust: WZ, gesicht: { augen: 'offen', brauen: 'frech', mund: 'grinsen' } });
export const MIA = variante(LOOKS.junge, { haar: 'pferdeschwanz', haarfarbe: '#7a3b1e', hut: null, kleidung: 'latzhose', farbe: '#ffcf3c', innen: '#ffcf3c', hose: '#e8404a', streifen: null, gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } });
export const MAMA = variante(LOOKS.kaeuferin, { haar: 'lang', haarfarbe: '#8a4422', kleidung: 'strickjacke', farbe: '#19a08f', innen: '#fff6e0', hose: '#34406a', brille: null, hut: null });
for (const l of [BEN, MIA, MAMA]) l.glanz = l.haarfarbe;
export const GB = 0.92, GM = 0.68, MY = 0.17; // Mia steht am Tisch auf einem Tritt (MY hoch)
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
  for (let i = -8; i < 8; i++) for (let j = 0; j < 12; j++) B.boden('farbe', 0.4, 0.4, [i * 0.4 + 0.2, 0, KW + 0.2 + j * 0.4], { c: (i + j) & 1 ? 0xf6ead6 : 0xe59a66, id });
  const wc = 0xffe9c8; D.kasten('farbe', [6.6, 3.2, 0.12], [0, 1.6, KW - 0.06], { c: wc }); for (const s of [-1, 1]) D.kasten('farbe', [0.12, 3.2, 9], [s * 3.1, 1.6, 2], { c: 0xf6d8aa }); D.kasten('leucht', [6.6, 0.1, 9], [0, 3.0, 2], { c: 0xf6e6cc, l: 0.95 });
  // Unterschraenke, Arbeitsplatte, Fliesen
  const gr = 0x3f9c8c, gd = 0x348776; for (let i = -4; i < 4; i++) { const x = i * 0.56 + 0.28 - 0.1; if (i === 3) continue; B.kasten('farbe', [0.54, 0.74, 0.5], [x, 0.47, KW + 0.27], { c: gr }); B.kasten('farbe', [0.44, 0.44, 0.02], [x, 0.4, KW + 0.53], { c: gd }); B.stange('metall', 0.012, [x - 0.08, 0.72, KW + 0.55], [x + 0.08, 0.72, KW + 0.55], { c: 0xf0d48a }); }
  B.kasten('farbe', [3.9, 0.1, 0.5], [-0.38, 0.05, KW + 0.24], { c: 0x2c2a34 }); B.kasten('farbe', [3.95, 0.06, 0.58], [-0.38, 0.87, KW + 0.29], { c: 0xb9763f });
  const fl = newId(); for (let i = -15; i < 10; i++) for (let j = 0; j < 3; j++) D.kasten('glanz', [0.145, 0.145, 0.02], [i * 0.155 - 0.02, 0.98 + j * 0.155, KW + 0.012], { c: (i * 7 + j * 3) % 5 === 0 ? 0x8fd6cc : 0xfffaf0, id: fl });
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
  const ti = new THREE.Group(); { const T = new Bau(W); T.geo('farbe', rund(1.7, 0.055, 0.72, 0.025), { p: [0, KT - 0.0275, 0], c: 0xfff6ea }); T.geo('farbe', rund(1.72, 0.03, 0.74, 0.014), { p: [0, KT - 0.06, 0], c: 0xe0894a }); for (const x of [-0.74, 0.74]) for (const z of [-0.28, 0.28]) T.rohr('farbe', 0.03, 0.04, KT - 0.06, [x, (KT - 0.06) / 2, z], { c: 0xe0894a, n: 16 }); ti.add(T.fertig()); } ti.visible = tisch; add(ti);
  return { scene, W, li, add, tisch: ti, plakat: pl, look: LOOK };
}
// ---------- Glaeser. saft(u): Fuellhoehe als Anteil der Innenhoehe ----------
const glasm = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 n,p; void main(){ vec4 q=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); p=normalize(-q.xyz); gl_Position=projectionMatrix*q; }', fragmentShader: 'varying vec3 n,p; void main(){ float k=pow(1.-abs(dot(normalize(n),normalize(p))),2.2); float g=smoothstep(.965,.99,dot(normalize(n),normalize(vec3(-.55,.25,.8)))); gl_FragColor=vec4(mix(vec3(.9,.97,1.),vec3(1.),g),.1+.62*k+.5*g); }' });
export const DUENN = { r: 0.05, h: 0.44 }, DICK = { r: 0.108, h: 0.215 }; // Saft: duenn 0.376 hoch = genau halb so viel wie dick 0.14 hoch (nachgerechnet, HV/VD)
export const VD = Math.PI * (DICK.r - 0.006) ** 2 * 0.14; // Inhalt des dicken Glases
export const HV = (q, V) => V / (Math.PI * (q.r - 0.006) ** 2); // Fuellhoehe bei Inhalt V
export function glas(o, { r, h }, farbe = 0xff8f1a, strohhalm = false) {
  const g = new THREE.Group(), ri = r - 0.006, b = 0.022, k = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.97, h, 40, 1, true).translate(0, h / 2, 0), glasm()); k.userData.kind = 'noink'; k.renderOrder = 5; k.castShadow = false;
  const weiss = new THREE.MeshStandardMaterial({ color: 0xf2fbff, roughness: 0.15, emissive: 0xffffff, emissiveIntensity: 0.15 }), rand = mesh(new THREE.TorusGeometry(r, 0.0045, 8, 44).rotateX(Math.PI / 2), weiss, { oid: newId(), cast: false }), fuss = mesh(new THREE.CylinderGeometry(r * 0.98, r * 0.98, b, 40), new THREE.MeshStandardMaterial({ color: 0xd6ecf6, roughness: 0.2 }), { oid: newId() }); rand.position.y = h; fuss.position.y = b / 2;
  const sm = new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.35, emissive: farbe, emissiveIntensity: 0.28 }), s = mesh(new THREE.CylinderGeometry(ri, ri * 0.975, 1, 40).translate(0, 0.5, 0), sm, { oid: newId() }), d = mesh(new THREE.CylinderGeometry(ri * 0.995, ri * 0.995, 0.004, 40), new THREE.MeshStandardMaterial({ color: new THREE.Color(farbe).lerp(new THREE.Color(0xffffff), 0.45), roughness: 0.4, emissive: farbe, emissiveIntensity: 0.3 }), { kind: 'noink', cast: false });
  g.add(fuss, s, d, k, rand); if (strohhalm) { const B = new Bau(o.W); B.stange('farbe', 0.009, [-r * 0.3, 0.03, 0], [r * 0.62, h + 0.13, 0], { c: 0xffffff }); for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, a = -r * 0.3 + u * r * 0.92, y = 0.03 + u * (h + 0.1); B.stange('farbe', 0.0098, [a, y, 0], [a + r * 0.05, y + 0.025, 0], { c: 0xe8323c }); } g.add(B.fertig()); }
  o.scene.add(g); g.userData.spitze = new V(r * 0.62, h + 0.13, 0);
  return { g, r, h, saft(H) { const y = Math.max(0.0005, H); s.visible = d.visible = H > 0.001; s.scale.y = y; s.position.y = b; d.position.y = b + y; }, rand: () => g.localToWorld(new V(0, h, 0)), ort: (x = 0, y = 0.5, z = 0) => g.localToWorld(new V(x * r, y * h, z * r)) };
}
// Saftstrahl von a nach b (Bogen), dicke d
export class Strahl {
  constructor(o, farbe = 0xff8f1a, d = 0.014) { this.d = d; this.n = mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.35, emissive: farbe, emissiveIntensity: 0.35 }), { oid: newId() }); this.n.frustumCulled = false; o.scene.add(this.n); }
  zeige(a, b, t, an = 1) { this.n.visible = an > 0.02; if (!this.n.visible) return; const P = []; for (let i = 0; i <= 12; i++) { const s = i / 12, q = Math.sqrt(s); P.push(new V(a.x + (b.x - a.x) * q + 0.003 * Math.sin(s * 9 - t * 20) * s, a.y + (b.y - a.y) * s, a.z + (b.z - a.z) * q)); } this.n.geometry.dispose(); this.n.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 20, this.d * an * (1 + 0.1 * Math.sin(t * 31)), 10); }
}
// ---------- Keks: zwei Haelften, teil(u) zieht sie auseinander ----------
export function keks(o, r = 0.1) {
  const g = new THREE.Group(), Z = rng(4), id0 = newId(), zick = [[0, -1], [0.1, -0.7], [-0.08, -0.42], [0.1, -0.12], [-0.06, 0.2], [0.09, 0.5], [-0.05, 0.78], [0, 1]], H = [-1, 1].map((s) => {
    const S = new THREE.Shape(), P = []; for (let i = 0; i <= 22; i++) { const a = Math.PI / 2 - s * Math.PI * i / 22, q = 1 + 0.03 * Math.sin(i * 2.1); P.push([Math.cos(a) * q * -1 * -1, Math.sin(a) * q]); } for (const [x, y] of zick.slice(1, -1)) P.push([x, y]); S.setFromPoints(P.map(([x, y]) => new THREE.Vector2(x * r, y * r)));
    const q = new THREE.Group(), m = mesh(new THREE.ExtrudeGeometry(S, { depth: 0.022, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 20 }), mat(0xd99a4e, { roughness: 0.85 }), { oid: id0 }); q.add(m);
    for (let i = 0; i < 7; i++) { const a = Z() * 3.1 - 1.55 + (s < 0 ? Math.PI : 0), w = 0.28 + Z() * 0.5, c = mesh(new THREE.SphereGeometry(r * 0.13, 12, 9), mat(0x4a2614, { roughness: 0.5 }), { oid: newId() }); c.scale.z = 0.5; c.position.set(Math.cos(a) * w * r, Math.sin(a) * w * r, 0.03); q.add(c); } g.add(q); return q; });
  o.scene.add(g); return { g, r, H, teil(u, dreh = 0.5) { H.forEach((q, i) => { const s = i ? 1 : -1; q.position.set(s * u * r * 0.9, -0.25 * r * u, 0); q.rotation.z = -s * u * dreh; }); }, ort: (s, u = 0) => g.localToWorld(new V(s * r * (0.86 + 0.9 * u), -r * 0.15 - 0.25 * r * u, 0.02)) };
}
export const teller = (W, r = 0.17, c = 0xcfe9f6) => { const B = new Bau(W); B.geo('glanz', new THREE.LatheGeometry([[0, 0.006], [r * 0.6, 0.006], [r, 0.03], [r * 0.99, 0.036], [r * 0.58, 0.014], [0, 0.014]].map((p) => new THREE.Vector2(...p)), 44), { c }); B.geo('glanz', new THREE.TorusGeometry(r * 0.99, 0.005, 8, 44).rotateX(Math.PI / 2), { p: [0, 0.034, 0], c: 0x2f8fe0 }); return B.fertig(); };
// ---------- Muenzen (stehen aufrecht, Blick nach +z) ----------
export function muenze(o, art = '2€', r = 0.07) {
  const gold = art === '10', B = new Bau(o.W), g = new THREE.Group(); B.rohr('glanz', r, r, 0.014, [0, 0, 0], { c: gold ? 0xe8b23a : 0xd9dde2, r: [Math.PI / 2, 0, 0], n: 40 }); g.add(B.fertig());
  for (const s of [1, -1]) { const T = tafel(r * 1.86, r * 1.86, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = gold ? '#f3c24a' : '#eceff2'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.49, 0, 7); c.fill(); if (!gold) { c.fillStyle = '#f5c646'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.36, 0, 7); c.fill(); } schreibe(c, gold ? '10' : '2€', w / 2, w * (gold ? 0.44 : 0.53), w * (gold ? 0.5 : 0.42), { f: '#5a3a08' }); if (gold) schreibe(c, 'CENT', w / 2, w * 0.74, w * 0.17, { f: '#5a3a08' }); }, { px: 3400, leucht: 0.12 }); T.position.z = s * 0.0078; T.rotation.y = s < 0 ? Math.PI : 0; T.userData.kind = 'noink'; g.add(T); }
  o.scene.add(g); return g;
}
// ---------- Popcorn ----------
export const flocke = (w = 'farbe') => { const B = new Bau(werkstoffe({})), Z = rng(3), id = newId(); for (const [x, y, z, r, c] of [[0, 0, 0, 1, 0xfff6dc], [0.75, 0.25, 0.1, 0.72, 0xfffdf2], [-0.6, 0.45, 0.2, 0.75, 0xfff2c8], [0.1, 0.8, -0.1, 0.7, 0xfffdf2], [-0.2, -0.5, 0.5, 0.55, 0xffdf8a]]) B.geo(w, new THREE.IcosahedronGeometry(r, 1), { p: [x, y, z], c, id }); return B; };
export const popcorn = (o, n, s = 0.02) => { const B = flocke(), I = vielfach(B, Array.from({ length: n }, () => ({ p: [0, -9, 0], s: 0.0001 })), { linie: true }); o.scene.add(I); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), Z = rng(17), W = Array.from({ length: n }, () => [Z() * 6.3, Z() * 6.3, Z() * 6.3, 0.8 + 0.45 * Z()]); return { g: I, setze(i, x, y, z, u = 1, dr = 0) { const w = W[i]; I.userData.setze(i, M.compose(new V(x, y, z), q.setFromEuler(e.set(w[0] + dr, w[1] + dr * 0.7, w[2])), new V(1, 1, 1).multiplyScalar(Math.max(1e-4, s * w[3] * u)))); } }; };
const streif = (w = 16) => canvasTex(1024, 256, (c) => { for (let i = 0; i < w; i++) { c.fillStyle = i % 2 ? '#e8242e' : '#fffaf2'; c.fillRect(i * 1024 / w, 0, 1024 / w + 1, 256); } });
// Turm: r unten/oben, Hoehe; Schale: flach und breit. VT < Inhalt der Schale
export const TURM = { a: 0.095, b: 0.115, h: 0.72 }, SCHALE = { a: 0.235, b: 0.33, h: 0.165 };
const kegelV = ({ a, b, h }) => Math.PI * h / 3 * (a * a + a * b + b * b); export const VT = kegelV(TURM), VS = kegelV(SCHALE);
export const schaleH = (V) => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, r = SCHALE.a + (SCHALE.b - SCHALE.a) * m; if (Math.PI * SCHALE.h * m / 3 * (SCHALE.a ** 2 + SCHALE.a * r + r * r) < V) lo = m; else hi = m; } return lo; };
export function gefaess(o, { a, b, h }, n = 26) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: streif(n), roughness: 0.7, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.04 }), k = mesh(new THREE.CylinderGeometry(b, a, h, 48, 1, true).translate(0, h / 2, 0), m, { oid: newId() }), bo = mesh(new THREE.CylinderGeometry(a * 0.99, a * 0.99, 0.01, 48), mat(0xe9dcc8), { oid: newId() }); bo.position.y = 0.006; const ra = mesh(new THREE.TorusGeometry(b, 0.007, 8, 48).rotateX(Math.PI / 2), mat(0xffffff), { oid: newId() }); ra.position.y = h; g.add(k, bo, ra); o.scene.add(g); return g; }
// ---------- Haken-Schrift im ersten Bild ----------
export const haken = (x, t, text, [a, b], y = 300) => { const u = Math.min(1, (t - a + 0.12) / 0.12), v = 1 - klemm((t - b + 0.15) / 0.15); if (v <= 0) return; x.save(); x.globalAlpha = v; x.translate(540, y); x.rotate(-0.035); const s = 0.94 + 0.06 * Math.min(1, u) + 0.012 * Math.sin(t * 9); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; text.forEach((z, i) => { x.font = '900 128px "Libre Franklin"'; const m = x.measureText(z).width, g = m > 940 ? 128 * 940 / m : 128; x.font = `900 ${g}px "Libre Franklin"`; x.strokeStyle = '#14101c'; x.lineWidth = 30; x.strokeText(z, 0, i * 128); x.fillStyle = i % 2 ? '#ffffff' : '#ffd21e'; x.fillText(z, 0, i * 128); }); x.restore(); };

// ---------- Kino: Vorraum ----------
export function foyer(R) {
  const scene = new THREE.Scene(), W = werkstoffe({}), B = new Bau(W), D = new Bau(W), add = (...a) => scene.add(...a), Z0 = -1.9; scene.background = new THREE.Color(0x2a1420);
  const li = raumlicht(scene, R, { sonne: [-2.6, 5.4, 5.4], ziel: [0, 0.7, -0.5], farbe: 0xffe2b8, k: 2.1, himmel: 0xffd8c8, boden: 0x7a3040, hemi: 1.15, umwelt: 0.55, wand: 0x6a3038, weite: 3.4, karte: 3072 });
  B.boden('farbe', 7, 9, [0, 0, 2], { c: 0xb82a3c }); for (let i = -6; i <= 6; i++) for (let j = 0; j < 9; j++) B.boden('farbe', 0.13, 0.13, [i * 0.5 + (j % 2) * 0.25, 0.004, Z0 + 0.5 + j * 0.45], { c: 0xffc24a, r: undefined });
  D.kasten('farbe', [7, 3.6, 0.12], [0, 1.8, Z0 - 0.06], { c: 0x8a2438 }); for (let i = -14; i < 14; i++) D.kasten('farbe', [0.1, 3.6, 0.04], [i * 0.25, 1.8, Z0 + 0.01], { c: 0x9c2c42 }); for (const s of [-1, 1]) D.kasten('farbe', [0.12, 3.6, 9], [s * 3.2, 1.8, 2], { c: 0x7a1f32 }); D.kasten('leucht', [7, 0.1, 9], [0, 3.4, 2], { c: 0x6a2030, l: 0.9 });
  // Theke mit Popcornmaschine
  B.kasten('glanz', [3.4, 0.86, 0.5], [0.2, 0.43, Z0 + 0.45], { c: 0xffc24a }); for (let i = 0; i < 14; i++) B.kasten('farbe', [0.1, 0.7, 0.02], [-1.35 + i * 0.24, 0.43, Z0 + 0.71], { c: 0xe8323c }); B.kasten('farbe', [3.5, 0.06, 0.6], [0.2, 0.89, Z0 + 0.45], { c: 0xfff3e0 });
  const mx = -0.66; B.kasten('glanz', [0.66, 0.16, 0.44], [mx, 1.0, Z0 + 0.42], { c: 0xe8323c }); B.kasten('glanz', [0.7, 0.14, 0.48], [mx, 1.72, Z0 + 0.42], { c: 0xe8323c }); for (const x of [-0.31, 0.31]) for (const z of [-0.2, 0.2]) B.kasten('metall', [0.03, 0.62, 0.03], [mx + x, 1.37, Z0 + 0.42 + z], { c: 0xf0d48a }); B.kasten('leucht', [0.6, 0.5, 0.02], [mx, 1.38, Z0 + 0.22], { c: 0xffe6a0, l: 1.05 });
  const B2 = flocke('leucht'), Zf = rng(9), P = []; for (let i = 0; i < 150; i++) { const x = (Zf() - 0.5) * 0.56, z = (Zf() - 0.5) * 0.34; P.push({ p: [mx + x, 1.1 + Zf() * 0.26 * (1 - Math.abs(x) * 1.6), Z0 + 0.42 + z], r: [Zf() * 6, Zf() * 6, 0], s: 0.03 }); } add(vielfach(B2, P));
  add(B.fertig(), D.fertig({ schatten: false }));
  // Leuchtschrift KINO und Preistafel
  const n = tafel(1.5, 0.56, (c, w, h) => { c.fillStyle = '#2a0f1c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd23c'; c.lineWidth = w * 0.014; c.strokeRect(w * 0.02, w * 0.02, w * 0.96, h - w * 0.04); schreibe(c, 'KINO', w / 2, h * 0.54, h * 0.74, { f: '#ffe26a', max: w * 0.84 }); for (let i = 0; i < 22; i++) { for (const y of [0.06, 0.94]) { c.beginPath(); c.arc(w * (0.03 + i * 0.0447), h * y, w * 0.009, 0, 7); c.fillStyle = '#fff6c0'; c.fill(); } } }, { px: 700, leucht: 0.9, radius: 0 }); n.position.set(0, 2.55, Z0 + 0.1); add(n);
  const pl = plakat(0.5, { rahmen: 0xffc24a }); pl.position.set(0.62, 1.62, Z0 + 0.06); add(pl);
  return { scene, W, li, add, look: LOOK, plakat: pl };
}
// Preisschild am Stiel, steckt im Popcorn
export const preis = (W, s) => { const g = new THREE.Group(), B = new Bau(W); B.stange('farbe', 0.008, [0, -0.16, 0], [0, 0.03, 0], { c: 0xffffff }); g.add(B.fertig()); const T = tafel(0.3, 0.19, [[s, 1]], { grund: '#ffd21e', farbe: '#d3141f', rand: '#1c1320', px: 1200, leucht: 0.25, radius: 0.08, doppel: true }); T.position.y = 0.12; g.add(T); return g; };
// ---------- Kino: Saal. Leinwand hinter der Kamera, ihr Licht flackert ----------
export function saal(R) {
  const scene = new THREE.Scene(), W = werkstoffe({}), B = new Bau(W), D = new Bau(W), add = (...a) => scene.add(...a); scene.background = new THREE.Color(0x1a1230);
  const li = raumlicht(scene, R, { sonne: [-1.6, 3.2, 6], ziel: [0, 0.8, 0], farbe: 0xdfe8ff, k: 2.0, himmel: 0xa8a0e8, boden: 0x5a3050, hemi: 0.95, umwelt: 0.4, wand: 0x3a2a50, weite: 3.0, karte: 3072 });
  D.kasten('farbe', [8, 4, 0.1], [0, 2, -3.4], { c: 0x3a2a5e }); for (let i = -8; i < 8; i++) D.kasten('farbe', [0.3, 4, 0.06], [i * 0.5 + 0.1, 2, -3.34], { c: 0x46336e }); B.boden('farbe', 8, 8, [0, 0, 0], { c: 0x4a2848 });
  for (const x of [-1.15, 1.15]) { B.geo('leucht', new THREE.SphereGeometry(0.09, 16, 12), { p: [x, 2.3, -3.2], c: 0xffd890, l: 1.2 }); B.kasten('glanz', [0.2, 0.05, 0.16], [x, 2.18, -3.24], { c: 0xffc24a }); }
  const sitz = (x, y, z) => { B.geo('farbe', rund(0.56, 0.78, 0.15, 0.07), { p: [x, y + 0.72, z - 0.26], c: 0xd02c40 }); B.geo('farbe', rund(0.5, 0.12, 0.46, 0.05), { p: [x, y + 0.36, z + 0.02], c: 0xb82236 }); B.geo('farbe', rund(0.07, 0.1, 0.5, 0.03), { p: [x + 0.3, y + 0.55, z + 0.02], c: 0x2c2238 }); B.kasten('farbe', [0.05, 0.5, 0.3], [x + 0.3, y + 0.27, z], { c: 0x2c2238 }); };
  for (let i = -2; i <= 2; i++) sitz(i * 0.62, 0, 0); B.geo('farbe', rund(0.07, 0.1, 0.5, 0.03), { p: [-1.56, 0.55, 0.02], c: 0x2c2238 }); for (const [r, n] of [[1, 3], [2, 3]]) { B.kasten('farbe', [8, 0.22 * r, 1.0], [0, 0.11 * r, -1.0 * r - 0.1], { c: 0x3e2240 }); for (let i = -n; i <= n; i++) sitz(i * 0.62 + (r % 2) * 0.31, 0.22 * r, -1.0 * r); }
  add(B.fertig(), D.fertig({ schatten: false }));
  return { scene, W, li, add, look: LOOK, flacker(t) { const u = 0.5 + 0.5 * Math.sin(t * 5.1) * Math.sin(t * 2.3 + 1); li.sonne.intensity = 1.85 + 0.35 * u; li.sonne.color.setRGB(0.86 + 0.14 * u, 0.9, 1 - 0.1 * u); } };
}
