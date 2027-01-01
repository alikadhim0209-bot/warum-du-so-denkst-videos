// Folge "pappe": Besetzung, Pappmann (flach, biegsam, kippt), Kameraschnitte
import * as THREE from 'three';
import { canvasTex, newId, mesh, mat, rng } from './engine.js';
import { klemm, weich, stoss, misch, Kamera } from './folge.js';
import { fliege, umkreise } from './fahrten.js';
import { Figur, LOOKS, variante, redet, mische, posenspur, SCHRITT } from './figur.js';
import { HELL, farbe, flaeche, kreis, linie, pinsel, verlauf, heller, dunkler, mhex } from './figur_mal.js';
import { effekt, requisite } from './effekte.js';
export { THREE, canvasTex, newId, mesh, mat, rng, klemm, weich, stoss, misch, Kamera, fliege, umkreise, Figur, LOOKS, variante, redet, mische, posenspur, SCHRITT, HELL, farbe, flaeche, kreis, linie, pinsel, mhex, effekt, requisite };
export const V = THREE.Vector3, MARKE = '@alis.clips_22', PI = Math.PI;
export const licht = (o, x = {}) => ({ ton: '#ffffff', seite: -1, stufe: { sat: o.look.sat, con: o.look.con, lift: o.look.lift }, ...x });
// mehrere Einstellungen in einer Szene: L = [[t0, [[t, pos, ziel, fov], ...], {optionen}], ...]
export const schnitte = (cam, L, t, o = { wackeln: 0.006 }) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; fliege(cam, L[i][1], t, { ...o, ...(L[i][2] || {}) }); return i; };

// ---------- Besetzung ----------
// eigene Schirmmuetze ohne echtes Wappen: goldener Knopf
export const muetze = (f = '#26376e', knopf = '#f2c53c') => (c, S) => {
  const w = S.lw, L = S.licht.seite || -1, d = Math.sin(S.gier), hinten = Math.cos(S.gier) < -0.1, q = (h) => verlauf(c, L * 1.2, 0, -L * 1.2, 0, [[0, heller(h, 0.2)], [0.4, h], [1, dunkler(h, 0.4)]]);
  flaeche(c, [[-0.97, -0.55], [-1.28, -0.98], [-1.1, -1.28], [-0.45, -1.42], [0, -1.46], [0.45, -1.42], [1.1, -1.28], [1.28, -0.98], [0.97, -0.55], [0, -0.45]], q(f), w, { ecke: 0.9 });
  pinsel(c, [[L * 0.5, -1.3], [L * 0.95, -1.18], [L * 1.1, -1.0]], 0.05, '#ffffff', { a: 0.5 });
  flaeche(c, [[-1.0, -0.72], [0, -0.66], [1.0, -0.72], [0.98, -0.42], [0, -0.34], [-0.98, -0.42]], q(dunkler(f, 0.45)), w * 0.8, { ecke: 0.5 });
  if (hinten) return;
  flaeche(c, [[-0.82 + d * 0.3, -0.45], [0 + d * 0.3, -0.38], [0.82 + d * 0.3, -0.45], [0.66 + d * 0.42, -0.2], [0 + d * 0.5, -0.1], [-0.66 + d * 0.42, -0.2]], '#1b1a26', w, { ecke: 0.9 });
  pinsel(c, [[-0.5 + d * 0.35, -0.27], [-0.1 + d * 0.4, -0.2], [0.3 + d * 0.4, -0.22]], 0.035, '#8d90a8', { a: 0.8 });
  kreis(c, d * 0.62, -0.92, 0.2 * Math.max(0.45, Math.cos(S.gier)), knopf, 0.2, w * 0.6); kreis(c, d * 0.62, -0.92, 0.1 * Math.max(0.45, Math.cos(S.gier)), '#fff0b0', 0.1);
};
const UNIFORM = { kleidung: 'uniform', farbe: '#4a6fc0', hose: '#232f5c', krawatte: '#1b2346', hut: { art: muetze() } };
export const EDE = LOOKS.dale;
export const POLIZIST = variante(LOOKS.polizist, { ...UNIFORM, haar: 'kurz', haarfarbe: '#3a2a22', bart: 'schnauzer', bein: 1.0, statur: { breit: 1.1 }, saat: 0.3, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'zu' } });
export const KIM = variante(LOOKS.polizist, { ...UNIFORM, haar: 'lang', haarfarbe: '#a8481f', wimpern: true, bart: null, bein: 1.0, statur: { breit: 0.98 }, saat: 1.7, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } });
export const KOLLEGE = variante(LOOKS.polizist, { ...UNIFORM, haar: 'kurz', haarfarbe: '#6a6a72', bart: 'stoppel', augenringe: true, bein: 1.0, statur: { breit: 1.08, bauch: 0.3 }, saat: 2.6, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'zu' } });

// ---------- Figur auf ein Bild backen ----------
const PXM = 760, BX = 0.86, BY0 = -0.06, BY1 = 2.14; // Bildpunkte je Meter, Ausschnitt in Metern
function backe(look, pose, li) {
  const S = new THREE.Scene(), cam = new THREE.OrthographicCamera(-2.4, 2.4, 2.4, -2.4, 0.1, 40), alt = Figur.bildhoehe; cam.position.set(0, 1.0, 12); cam.lookAt(0, 1.0, 0); cam.updateMatrixWorld();
  Figur.bildhoehe = 4.8 * 560; const f = new Figur(look, { licht: li, schatten: false, bodenschatten: false }); S.add(f.g); f.zeige({ blinzeln: false, ...pose }, cam, 0); Figur.bildhoehe = alt;
  const c = document.createElement('canvas'); c.width = Math.round(2 * BX * PXM); c.height = Math.round((BY1 - BY0) * PXM); const x = c.getContext('2d'), n = f.netz, w = n.scale.x, h = n.scale.y; x.imageSmoothingQuality = 'high';
  x.drawImage(f.cv, (n.position.x - w / 2 + BX) * PXM, (BY1 - n.position.y - h / 2) * PXM, w * PXM, h * PXM); f.entsorgen(); return c;
}
// Umriss einer Maske als Linienzuege (Meter)
function umrisse(c, schritt = 0.006) {
  const w = Math.round((2 * BX) / schritt), h = Math.round((BY1 - BY0) / schritt), k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, w, h); const D = x.getImageData(0, 0, w, h).data, A = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : D[(j * w + i) * 4 + 3] / 255);
  const nach = new Map(), key = (p) => p[2] + ',' + p[3] + ',' + p[4], K = (i, j, r) => { const a = A(i, j), b = r ? A(i, j + 1) : A(i + 1, j), u = klemm((0.5 - a) / (b - a || 1e-6)); return [(i + 0.5 + (r ? 0 : u)) * schritt - BX, BY1 - (j + 0.5 + (r ? u : 0)) * schritt, i, j, r]; };
  for (let j = -1; j < h; j++) for (let i = -1; i < w; i++) { const a = A(i, j) > 0.5, b = A(i + 1, j) > 0.5, d = A(i + 1, j + 1) > 0.5, e = A(i, j + 1) > 0.5, z = (a ? 1 : 0) | (b ? 2 : 0) | (d ? 4 : 0) | (e ? 8 : 0); if (!z || z === 15) continue; const O = () => K(i, j, 0), R = () => K(i + 1, j, 1), U = () => K(i, j + 1, 0), L = () => K(i, j, 1);
    const T = { 1: [[L, O]], 2: [[O, R]], 3: [[L, R]], 4: [[R, U]], 5: [[L, O], [R, U]], 6: [[O, U]], 7: [[L, U]], 8: [[U, L]], 9: [[U, O]], 10: [[O, R], [U, L]], 11: [[U, R]], 12: [[R, L]], 13: [[R, O]], 14: [[O, L]] }[z]; for (const [p, q] of T) { const P = p(), Q = q(); nach.set(key(P), [P, Q]); } }
  const Z = []; while (nach.size) { const [s] = nach.keys(); let k0 = s, L = []; while (nach.has(k0)) { const [p, q] = nach.get(k0); nach.delete(k0); L.push([p[0], p[1]]); k0 = key(q); } if (L.length > 24) { for (let g = 0; g < 4; g++) L = L.map((p, i) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; }); Z.push(L.filter((_, i) => i % 2 === 0)); } }
  return Z;
}
const wellpappe = () => { const t = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#8a5c30'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8bd84'; c.lineWidth = 7; c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, h / 2 + Math.sin((x / w) * 16 * PI) * h * 0.24); c.stroke(); c.fillStyle = '#d6a468'; c.fillRect(0, 0, w, 15); c.fillRect(0, h - 15, w, 15); c.fillStyle = '#2a1712'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); }); t.wrapS = THREE.RepeatWrapping; return t; };
// Kennung -1: keine Tuschelinien auf der Pappe (sie sind aufgedruckt)
const idStreif = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float z; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); z=-p.z; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float z; void main(){ gl_FragColor=vec4(0.,0.,-1.,z); }' });
const lager = new Map();
function druck(look, pose, li, name) {
  const k = name + JSON.stringify(li); if (lager.has(k)) return lager.get(k);
  const bild = backe(look, pose, li), W = bild.width, H = bild.height, leer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, form = leer(), f = form.getContext('2d');
  // Umriss: Bild und Spiegelbild, rundum verbreitert, unten ein Steg zwischen den Schuhen
  const stempel = (r) => { for (let i = 0; i < 28; i++) { const a = (i / 28) * 2 * PI, dx = Math.cos(a) * r * PXM, dy = Math.sin(a) * r * PXM; f.drawImage(bild, dx, dy); f.save(); f.translate(W, 0); f.scale(-1, 1); f.drawImage(bild, dx, dy); f.restore(); } }; stempel(0.015);
  f.fillStyle = '#000'; f.beginPath(); f.roundRect((BX - 0.25) * PXM, (BY1 - 0.115) * PXM, 0.5 * PXM, 0.115 * PXM, 14); f.fill();
  const Z = umrisse(form), male = (spiegel) => { const c = leer(), x = c.getContext('2d'), weg = () => { x.beginPath(); for (const L of Z) { L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo']((p[0] + BX) * PXM, (BY1 - p[1]) * PXM)); x.closePath(); } }; weg(); x.fillStyle = farbe('#f6ecd6'); x.fill('evenodd'); x.save(); weg(); x.clip('evenodd'); if (spiegel) { x.translate(W, 0); x.scale(-1, 1); } x.drawImage(bild, 0, 0); if (spiegel) x.setTransform(1, 0, 0, 1, 0, 0); weg(); x.strokeStyle = farbe('#231621'); x.lineWidth = 0.013 * PXM; x.stroke(); x.restore(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const r = { Z, vorn: male(false), hinten: male(true) }; lager.set(k, r); return r;
}

// ---------- Pappmann: Vorderseite schaut nach +z (Gruppe drehen), Fusspunkt im Ursprung ----------
export const DICK = 0.016;
export class Pappmann {
  constructor(look = POLIZIST, { licht: li = 'tag', pose = {}, name = 'polizist', fuss = true, hoehe = 1.96, schatten = true } = {}) {
    const D = (this.D = druck(look, { arme: 'inhueften', haltung: 'steht', gesicht: look.gesicht, ...pose }, li, name)), g = (this.g = new THREE.Group()); this.hoehe = hoehe; this.k = new THREE.Group(); g.add(this.k); this.li = li;
    const NX = 14, NY = 46; this.NX = NX; this.NY = NY; const netz = (s) => { const P = [], U = [], I = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const x = -BX + (2 * BX * i) / NX, y = BY0 + ((BY1 - BY0) * j) / NY; P.push(x, y, (s * DICK) / 2); U.push(i / NX, j / NY); if (i < NX && j < NY) { const a = j * (NX + 1) + i, b = a + NX + 1; I.push(...(s > 0 ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1])); } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.userData.ruhe = Float32Array.from(P); return G; };
    const M = (t) => { const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, vertexColors: true }); m.color.setScalar(HELL); return m; }; this.T = [];
    for (const [s, t] of [[1, D.vorn], [-1, D.hinten]]) { const m = new THREE.Mesh(netz(s), M(t)); m.userData.kind = 'figure'; m.frustumCulled = false; if (s > 0 && schatten) { m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide }); } this.k.add(m); this.T.push(m); }
    { const P = [], U = [], I = []; for (const L of D.Z) { let s = 0; const a = P.length / 3; L.concat([L[0]]).forEach((p, i, Q) => { if (i) s += Math.hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]); P.push(p[0], p[1], DICK / 2, p[0], p[1], -DICK / 2); U.push(s / 0.16, 1, s / 0.16, 0); if (i) { const b = a + i * 2; I.push(b - 2, b - 1, b, b, b - 1, b + 1); } }); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.userData.ruhe = Float32Array.from(P); const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ map: wellpappe(), vertexColors: true, side: THREE.DoubleSide })); m.material.color.setScalar(0.95); m.userData.kind = 'figure'; m.userData.idm = idStreif; m.frustumCulled = false; this.k.add(m); this.T.push(m); }
    this.fuesse = new THREE.Group(); if (fuss) { const sh = new THREE.Shape([[-0.15, 0], [0.15, 0], [0.15, 0.025], [0.035, 0.15], [-0.035, 0.15], [-0.15, 0.025]].map((p) => new THREE.Vector2(...p))), m = mat(0xc89258, { roughness: 1 }); for (const x of [-0.19, 0.19]) this.fuesse.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: false }).rotateY(PI / 2), m, { p: [x - 0.008, 0, 0], oid: newId() })); } this.k.add(this.fuesse);
    this.zeige();
  }
  // kipp: Neigung nach hinten (rad, um die hintere Fusskante), bieg: zusaetzliche Biegung oben (rad), bauch: Biegung in der Mitte, woelb: quer (1/m), dreh: Verdrehung oben (rad),
  // flatter: Welle [Staerke rad, Phase], ton: Helligkeit, lage: Drehung der ganzen Pappe in der eigenen Ebene
  zeige({ kipp = 0, bieg = 0, bauch = 0, woelb = 0, dreh = 0, flatter = [0, 0], ton = 1, warm = 0 } = {}) {
    const N = 64, L = BY1, Y = [0], Z = [0], F = []; for (let i = 0; i <= N; i++) { const u = i / N, phi = bieg * u * u + bauch * Math.sin(PI * u) * (u - 0.5) * 2 + flatter[0] * u * Math.sin(u * 7.5 - flatter[1]); F.push(phi); if (i) { const m = (phi + F[i - 1]) / 2; Y.push(Y[i - 1] + (L / N) * Math.cos(m)); Z.push(Z[i - 1] - (L / N) * Math.sin(m)); } }
    const an = (x, y, z, o) => { const u = klemm(y / L, 0, 1) * N, i = Math.min(N - 1, u | 0), f = u - i, yy = y < 0 ? y : Y[i] + (Y[i + 1] - Y[i]) * f, zz = y < 0 ? 0 : Z[i] + (Z[i + 1] - Z[i]) * f, phi = F[i] + (F[i + 1] - F[i]) * f, w = woelb * (x * x - 0.06) * klemm(y * 2), q = dreh * klemm(y / L) ** 1.4 + w * 0, d = z + w; const nx = x * Math.cos(q) + d * Math.sin(q) * 0, nz = d + x * Math.sin(q); o[0] = nx; o[1] = yy + nz * Math.sin(phi); o[2] = zz + nz * Math.cos(phi); o[3] = phi + kipp; o[4] = 2 * woelb * x + Math.sin(q); return o; }, o = []; this.an = an;
    this.T.forEach((m, k) => { const R = m.geometry.userData.ruhe, A = m.geometry.attributes.position, C = m.geometry.attributes.color; for (let i = 0; i < A.count; i++) { an(R[i * 3], R[i * 3 + 1], R[i * 3 + 2], o); A.setXYZ(i, o[0], o[1], o[2]); const s = k === 1 ? -1 : 1, h = ton * klemm(1 + s * 0.34 * Math.sin(o[3]) * 0.6 - 0.28 * Math.abs(o[4]) * (o[4] * s > 0 ? 1 : 0.2), 0.45, 1.16); C.setXYZ(i, h * (1 + warm), h, h * (1 - warm)); } A.needsUpdate = C.needsUpdate = true; });
    const b = 0.055 * klemm(kipp * 4); this.k.rotation.x = -kipp; this.k.position.set(0, Math.sin(kipp) * b, -b + Math.cos(kipp) * b); this.kipp = kipp; if (kipp > 1.3) this.k.position.y += 0.012; return this;
  }
  // Weltpunkt auf der Pappe (x quer, y Hoehe, z vor der Flaeche)
  punkt(x, y, z = 0) { const o = this.an(x, y, z, []); this.g.updateWorldMatrix(true, true); return this.k.localToWorld(new V(o[0], o[1], o[2])); }
}
// Sturz einer Platte: Luftwiderstand bremst sie, unten wird sie schneller. Tabelle Zeit -> Winkel, ab kleinem Anfangswinkel
export const STURZ = (() => { const T = [], dt = 1 / 240; let a = 0.1, w = 0.12, t = 0; while (a < PI / 2 && t < 4) { T.push(a); w += ((1.5 * 9.81) / 1.96) * Math.sin(a) * dt - 1.5 * w * Math.abs(w) * dt; a += w * dt; t += dt; } return { T, dauer: t, endtempo: w, winkel: (s) => { if (s <= 0) return 0.1; const i = s * 240; return i >= T.length - 1 ? PI / 2 : T[i | 0] + (T[(i | 0) + 1] - T[i | 0]) * (i % 1); } }; })();
