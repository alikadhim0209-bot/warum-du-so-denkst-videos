// Folge "ziegen": Sammelstelle (Ziegen, Feuer, Hang) und Requisiten, Besetzung, Buehne
import * as THREE from 'three';
import { canvasTex, newId, mesh, mat, rng } from './engine.js';
import { klemm, weich, stoss, misch, Kamera } from './folge.js';
import { fliege } from './fahrten.js';
import { Bau, tafel } from './aussen_bau.js';
import { Figur, LOOKS, variante } from './figur.js';
import { Herde, GANG } from './ziegen_tier.js';
import { Feuer, Flammen } from './ziegen_feuer.js';
import { Hang, hoehe, KANTE, kante } from './ziegen_welt.js';
export * from './ziegen_tier.js';
export * from './ziegen_feuer.js';
export * from './ziegen_welt.js';
export { THREE, klemm, weich, stoss, misch, Bau, tafel, mesh, mat, newId, rng, Kamera, Figur };
const V = THREE.Vector3, M4 = THREE.Matrix4, ein = (a) => a - Math.floor(a);
export const MIRA = variante(LOOKS.dale, { gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } });
export const BODO = variante(LOOKS.kunde, { haar: 'kurz', haarfarbe: '#2c2326', bart: 'schnauzer', bartfarbe: '#2c2326', brille: { art: 'sonne', farbe: '#17131c' }, brillensitz: 'hoch', farbe: '#7d5cc4', aermel: '#7d5cc4', innen: '#ffffff', saat: 0.7, gesicht: { augen: 'offen', brauen: 'frech', mund: 'grinsen' } });
export const LICHTT = { tag: undefined, feuer: '#ffc79c', danach: '#ffe6cf' };
// harte Schnitte in einer Szene: [[ab, Kamerapunkte, {schlag..}], ...] -> Nummer
export const schnitte = (cam, L, t, o = { wackeln: 0.008 }) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; fliege(cam, L[i][1], t, { ...o, ...(L[i][2] || {}) }); return i; };
// Buehne: alles, was fast jede Szene braucht
export function buehne(R, { stimmung = 'ziegentag', ziegen = 60, nah, feuer = 0, mira = true, bodo = false, hang = {}, fov = 48 } = {}) {
  const h = new Hang(R, { stimmung, ...hang }), art = stimmung === 'ziegenfeuer' ? 'feuer' : stimmung === 'ziegendanach' ? 'danach' : 'tag', li = { ton: LICHTT[art] || '#ffffff', seite: art === 'feuer' ? 1 : -1, rand: art === 'feuer' ? '#ff8a2c' : undefined, stufe: { sat: h.look.sat, con: h.look.con, lift: h.look.lift } };
  const cam = new Kamera(fov), H = new Herde(ziegen, { hoehe, ...(nah ? { nah } : {}) }), b = { h, H, cam, li, scene: h.scene, look: h.look }; h.scene.add(H.g);
  if (mira) { b.mira = new Figur(MIRA, { licht: li }); h.scene.add(b.mira.g); } if (bodo) { b.bodo = new Figur(BODO, { licht: li }); h.scene.add(b.bodo.g); }
  if (feuer) { b.F = new Feuer({ front: (x) => h.front(x), hoehe, n: 520, ...(typeof feuer === 'object' ? feuer : {}) }); h.scene.add(b.F.g); }
  b.setz = (f, x, z, y = hoehe(x, z)) => { f.g.position.set(x, y, z); return f; };
  return b;
}
// ---------- Ziegen-Regie ----------
// weidende Ziege: Kopf unten, kaut, hebt ab und zu den Kopf
export const weide = (p, t, { takt = 3.2, ruhe = 0.25 } = {}) => { const s = (p.saat ?? 0) * 0.618, u = ein(t / takt + s * 7.3), auf = weich(1 - ruhe - 0.1, 1 - ruhe, u) * (1 - weich(0.93, 1, u)); return { ...p, fress: (p.f0 ?? 1) * (1 - auf), kau: 1, dreh: (p.dreh || 0) + 0.3 * Math.sin(t * 0.8 + s * 20) * (0.3 + auf), kopf: 0.1 * auf, schwanz: 1 }; };
// viele Ziegen ohne Ueberschneidung: Raster mit Versatz. o.frei(x, z) -> true = Platz bleibt leer
export function schar(n, { x0, x1, z0, z1, seed = 1, r, frei = () => false, dx = 1.55, dz = 1.0, s = [0.86, 1.14] }) { const Z = rng(seed), A = []; for (let z = z0; z <= z1; z += dz) for (let x = x0; x <= x1; x += dx) { const X = x + (Z() - 0.5) * 0.45 + (Math.round(z / dz) % 2 ? dx / 2 : 0), Zz = z + (Z() - 0.5) * 0.25, k = Z(); if (!frei(X, Zz)) A.push({ x: X, z: Zz, r: r === undefined ? (Z() < 0.5 ? 0 : Math.PI) + (Z() - 0.5) * 1.1 : r + (Z() - 0.5) * 0.5, s: s[0] + (s[1] - s[0]) * Z(), fell: Math.floor(Z() * 97), saat: Math.floor(Z() * 1000), k }); } A.sort((a, b) => a.k - b.k); return A.slice(0, n); }
// laufen auf gerader Strecke: w = Weg in Metern seit Start
export const lauf = (p, w, gang = 'rennt') => ({ ...p, x: p.x + Math.cos(p.r) * w, z: p.z - Math.sin(p.r) * w, gang, weg: w + (p.saat || 0) * 0.37, schwanz: 0.6 });
// Sprung ueber etwas: u 0..1, h Hoehe
export const sprung = (p, u, h = 1) => (u <= 0 || u >= 1 ? p : { ...p, gang: undefined, y: 0.001 + h * 4 * u * (1 - u), nick: 0.42 * Math.cos(u * 3.14), kopf: 0.35, bein: [[0.3 - 0.1 * u, 0.24, -0.5], [0.24 - 0.1 * u, 0.3, -0.5], [-0.28, 0.1 + 0.2 * u, 0.9], [-0.22, 0.14 + 0.2 * u, 0.9]] });
// ---------- Requisiten ----------
const herz = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); c.fill(); };
const hosenform = (c, w, h) => { c.beginPath(); c.moveTo(w * 0.07, h * 0.03); c.lineTo(w * 0.93, h * 0.03); c.lineTo(w * 0.985, h * 0.97); c.lineTo(w * 0.56, h * 0.97); c.quadraticCurveTo(w * 0.5, h * 0.52, w * 0.44, h * 0.97); c.lineTo(w * 0.015, h * 0.97); c.closePath(); };
const stoffid = (map) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { m: { value: map } }, vertexShader: 'varying vec2 U; varying float Z; void main(){ U=uv; vec4 q=modelViewMatrix*vec4(position,1.); Z=-q.z; gl_Position=projectionMatrix*q; }', fragmentShader: 'uniform sampler2D m; varying vec2 U; varying float Z; void main(){ if(texture2D(m,U).a<.5) discard; gl_FragColor=vec4(0.,0.,-1.,Z); }' });
const stoffbild = (b, h, mal) => { const k = document.createElement('canvas'); k.width = b; k.height = h; mal(k.getContext('2d'), b, h); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// Herzchen-Unterhose: zwei Stofflagen. zeige({ M: Rahmen (x breit, y hoch, z tief, Ursprung = Bund), s, dick, weh, zieh }, t)
export class Hose {
  constructor() {
    const tx = stoffbild(512, 460, (c, w, h) => { c.clearRect(0, 0, w, h); hosenform(c, w, h); c.fillStyle = '#fffaf2'; c.fill(); c.save(); c.clip(); c.fillStyle = '#e8203a'; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) herz(c, (i + (j % 2 ? 0.5 : 0.05)) * w * 0.19 + 12, h * (0.24 + j * 0.175), w * 0.043); c.fillRect(0, 0, w, h * 0.12); c.fillStyle = '#ffffff55'; c.fillRect(0, h * 0.05, w, h * 0.02); c.restore(); hosenform(c, w, h); c.lineWidth = 15; c.lineJoin = 'round'; c.strokeStyle = '#17131c'; c.stroke(); });
    this.g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95, envMapIntensity: 0.4 }); this.N = 18; this.L = [1, -1].map((s) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 18, 14), m); q.userData = { kind: 'figure', idm: stoffid(tx), s }; q.castShadow = true; q.receiveShadow = true; q.frustumCulled = false; q.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5, side: THREE.DoubleSide }); this.g.add(q); return q; }); this.g.matrixAutoUpdate = false;
  }
  zeige({ M, b = 0.5, h = 0.45, dick = 0.05, weh = 0.03, zieh = 0, an = true }, t) {
    this.g.visible = an; if (!an) return; this.g.matrix.copy(M); this.g.matrixWorldNeedsUpdate = true;
    for (const q of this.L) { const A = q.geometry.attributes.position, U = q.geometry.attributes.uv; for (let i = 0; i < A.count; i++) { const u = U.getX(i) - 0.5, v = 1 - U.getY(i), bein = weich(0.35, 0.65, v), a = Math.sqrt(Math.max(0, 1 - (2 * u) ** 2)), ub = Math.abs(u) * 2 - 0.5, c = Math.sqrt(Math.max(0, 1 - (2 * ub) ** 2)) * 0.62; const d = dick * (a * (1 - bein) + c * bein), w = weh * v * Math.sin(t * 5.2 + u * 5 + v * 4) + weh * 0.5 * v * Math.sin(t * 8.1 - v * 6); A.setXYZ(i, u * b * (1 + 0.06 * v), -v * h * (1 + zieh * (0.6 + u)), q.userData.s * d + w); } A.needsUpdate = true; q.geometry.computeVertexNormals(); }
  }
}
// Tuch an der Leine (an der Oberkante fest), liegt in der Ebene z (breit) / y (hoch); weht nach +-x
export class Tuch { constructor(b, h, mal) { const tx = stoffbild(Math.round(b * 420), Math.round(h * 420), mal); this.b = b; this.h = h; this.q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 14, 14), new THREE.MeshStandardMaterial({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.4 })); this.q.userData.kind = 'figure'; this.q.userData.idm = stoffid(tx); this.q.castShadow = true; this.q.receiveShadow = true; this.q.frustumCulled = false; this.g = new THREE.Group(); this.g.add(this.q); }
  // wind: -1..1 nach x, k = Saat
  zeige(t, wind = 0.15, k = 0) { const A = this.q.geometry.attributes.position, U = this.q.geometry.attributes.uv; for (let i = 0; i < A.count; i++) { const u = U.getX(i) - 0.5, v = 1 - U.getY(i), a = wind * 1.35 * (1 + 0.12 * Math.sin(t * 7 + k)), f = v * this.h, w = 0.06 * v * (Math.abs(wind) + 0.25) * Math.sin(t * (4 + 6 * Math.abs(wind)) + u * 6 + v * 5 + k); A.setXYZ(i, Math.sin(a) * f + w * Math.cos(a), -Math.cos(a) * f + w * Math.sin(a), -u * this.b); } A.needsUpdate = true; this.q.geometry.computeVertexNormals(); } }
export const HEMD = (f, text) => (c, w, h) => { c.clearRect(0, 0, w, h); c.beginPath(); for (const [x, y] of [[0.27, 0.03], [0.4, 0.09], [0.6, 0.09], [0.73, 0.03], [0.98, 0.27], [0.84, 0.42], [0.76, 0.33], [0.77, 0.97], [0.23, 0.97], [0.24, 0.33], [0.16, 0.42], [0.02, 0.27]]) c.lineTo(x * w, y * h); c.closePath(); c.fillStyle = f; c.fill(); c.lineWidth = 11; c.lineJoin = 'round'; c.strokeStyle = '#17131c'; c.stroke(); if (text) { c.fillStyle = '#fff'; c.font = `900 ${w * 0.11}px Arial`; c.textAlign = 'center'; c.fillText(text, w / 2, h * 0.55); } };
export const LAKEN = (f, L) => (c, w, h) => { c.fillStyle = f; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffffcc'; c.fillRect(0, h * 0.82, w, h * 0.06); c.lineWidth = 12; c.strokeStyle = '#17131c'; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#fff'; c.textAlign = 'center'; (L || []).forEach((s, i) => { c.font = `900 ${i ? w * 0.16 : w * 0.105}px Arial`; c.fillText(s, w / 2, h * (0.4 + i * 0.2)); }); };
export const LEINE = { x: 0.75, y: 1.66, z0: 2.4, z1: 7.2, h: (z) => 1.72 - 0.07 * Math.sin(Math.PI * klemm((z - 2.4) / 4.8)) };
export function leine(o) { const P = Array.from({ length: 17 }, (_, i) => { const z = 2.4 + 0.3 * i; return new V(0.75, LEINE.h(z), z); }), q = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, 0.008, 5), mat(0xf4f0e8), { oid: newId() }); o.dazu(q); const B = new Bau(o.W); for (const z of [2.95, 3.5, 3.8, 4.25, 5.95, 6.5]) B.kasten('farbe', [0.018, 0.09, 0.022], [0.75, LEINE.h(z) + 0.005, z], { c: 0xe0a04a }); o.dazu(B.fertig()); return q; }
// Viehanhaenger: Ladeklappe zeigt nach -z (bergauf). klappe 0 = zu .. 1 = liegt auf
export function haenger(W) {
  const g = new THREE.Group(), B = new Bau(W), L = 5.4, b = 2.3, c = 0xc8402e, w = 0xf6efe0;
  B.kasten('farbe', [b, 0.16, L], [0, 0.72, L / 2], { c: 0x4a4048 }); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) B.kasten('farbe', [0.07, 0.26, L], [s * (b / 2 - 0.035), 0.95 + i * 0.42, L / 2], { c: i % 2 ? w : c }); for (let k = 0; k < 6; k++) B.kasten('farbe', [0.09, 1.75, 0.1], [s * (b / 2), 1.6, 0.06 + (k * (L - 0.12)) / 5], { c }); }
  B.kasten('farbe', [b + 0.12, 0.1, L + 0.1], [0, 2.56, L / 2], { c: w }); B.kasten('farbe', [b, 1.8, 0.08], [0, 1.65, L - 0.04], { c }); B.kasten('farbe', [b + 0.14, 0.62, 0.1], [0, 2.78, 0], { c });
  for (const s of [-1, 1]) for (const z of [L * 0.45, L * 0.65]) { B.rohr('farbe', 0.4, 0.4, 0.26, [s * (b / 2 - 0.02), 0.4, z], { c: 0x2a262e, r: [0, 0, Math.PI / 2], n: 20 }); B.rohr('farbe', 0.19, 0.19, 0.28, [s * (b / 2 - 0.02), 0.4, z], { c: 0xd8d4cc, r: [0, 0, Math.PI / 2], n: 14 }); }
  g.add(B.fertig()); const t = tafel(2.2, 0.56, [['@alis.clips_22', 1], ['22', 1]], { grund: '#c8402e', farbe: '#ffffff' }); t.position.set(0, 2.78, -0.056); t.rotation.y = Math.PI; g.add(t);
  const k = new THREE.Group(), K = new Bau(W); k.position.set(0, 0.76, 0.02); K.kasten('farbe', [b - 0.16, 0.07, 2.1], [0, 0, -1.05], { c: 0x9a7248 }); for (let i = 0; i < 8; i++) K.kasten('farbe', [b - 0.2, 0.04, 0.05], [0, 0.05, -0.16 - i * 0.25], { c: 0x6a4c30 }); k.add(K.fertig()); g.add(k); g.userData.klappe = (u) => { k.rotation.x = Math.PI / 2 * (1 - u) - 0.365 * u; }; g.userData.klappe(1); return g;
}
export const rampe = (z, zt) => { const u = zt - z; return u < 0 ? 0.84 : Math.max(0, 0.82 - u * 0.39); }; // Hoehe auf der Ladeflaeche/Klappe, zt = z der Hinterkante
// Holzschild mit Pfosten, Vorderseite nach +z (drehbar)
export function holzschild(W, text, { b = 0.95, h = 0.5, y = 0.95, grund = '#f6ead0', farbe = '#1b1418' } = {}) { const B = new Bau(W), g = new THREE.Group(); B.kasten('farbe', [0.1, y + h * 0.5, 0.08], [0, (y + h * 0.5) / 2 - 0.1, -0.06], { c: 0x8a6238 }); B.kasten('farbe', [b + 0.08, h + 0.08, 0.05], [0, y, 0], { c: 0x6a4626 }); g.add(B.fertig()); for (const s of [1, -1]) { const t = tafel(b, h, [[text, 1]], { grund, farbe }); t.position.set(0, y, s > 0 ? 0.027 : -0.027); if (s < 0) t.rotation.y = Math.PI; g.add(t); } return g; }
// Wetterhahn: dreh(a) = Richtung des Pfeils
export function wetterhahn(W) { const g = new THREE.Group(), B = new Bau(W), k = new THREE.Group(), K = new Bau(W); B.rohr('metall', 0.035, 0.05, 1.5, [0, 0.75, 0], { c: 0x3a3a44 }); for (const r of [0, Math.PI / 2]) B.kasten('metall', [0.9, 0.03, 0.03], [0, 0.95, 0], { c: 0x3a3a44, r: [0, r, 0] }); g.add(B.fertig());
  const s = new THREE.Shape(); [[-0.62, 0.1], [-0.75, 0.42], [-0.62, 0.66], [-0.46, 0.7], [-0.36, 0.5], [-0.12, 0.36], [0.1, 0.5], [0.16, 0.74], [0.14, 0.92], [0.22, 0.86], [0.27, 0.98], [0.33, 0.87], [0.42, 0.9], [0.4, 0.78], [0.55, 0.7], [0.41, 0.66], [0.42, 0.5], [0.34, 0.25], [0.12, 0.08], [0.05, -0.08], [-0.05, -0.08], [-0.1, 0.06], [-0.35, 0.16]].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p)); const q = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), mat(0xe8a82a, { roughness: 0.4, metalness: 0.3 }), { oid: newId() }); q.position.set(0, 1.62, -0.025); k.add(q); K.kasten('metall', [1.9, 0.045, 0.045], [0, 1.52, 0], { c: 0x3a3a44 }); K.geo('farbe', new THREE.ConeGeometry(0.11, 0.28, 4), { p: [1.05, 1.52, 0], r: [0, 0, -Math.PI / 2], c: 0xe8a82a }); k.add(K.fertig()); g.add(k); g.userData.dreh = (a) => { k.rotation.y = a; }; return g; }
// Tropfen/Spritzer: kleine Kugeln auf Wurfbahnen
export class Spritzer { constructor({ n = 40, c = 0xbfeaf6, r = 0.035, seed = 1, v = [1.6, 3.4], ort = [0, 0, 0], t0 = 0, g = 9.8, boden = -9 }) { const Z = rng(seed); Object.assign(this, { t0, ort, gr: g, boden }); this.I = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), mat(c, { roughness: 0.1, envMapIntensity: 1.5 }), n); this.I.userData.kind = 'noink'; this.I.frustumCulled = false; this.g = new THREE.Group(); this.g.add(this.I); this.P = Array.from({ length: n }, () => { const a = Z() * 6.283, k = v[0] * (0.2 + Z()); return { v: [Math.cos(a) * k, v[1] * (0.45 + 0.65 * Z()), Math.sin(a) * k], r: r * (0.4 + Z() * Z() * 1.2) }; }); }
  zeige(t) { const s = t - this.t0; this.g.visible = s > 0 && s < 2; if (!this.g.visible) return; const m = new M4(); this.P.forEach((p, i) => { const y = this.ort[1] + p.v[1] * s - (this.gr * s * s) / 2, k = y < this.boden ? 0 : p.r; m.makeScale(k, k, k).setPosition(this.ort[0] + p.v[0] * s, y, this.ort[2] + p.v[2] * s); this.I.setMatrixAt(i, m); }); this.I.instanceMatrix.needsUpdate = true; } }
// Liegestuhl
export function liege(W, c = 0xe8f0f4) { const B = new Bau(W); for (const x of [-0.32, 0.32]) { B.kasten('farbe', [0.05, 0.05, 1.9], [x, 0.42, 0], { c: 0xb98a5a }); for (const z of [-0.8, 0.5]) B.kasten('farbe', [0.05, 0.42, 0.05], [x, 0.21, z], { c: 0xb98a5a }); B.kasten('farbe', [0.05, 0.05, 0.95], [x, 0.7, 0.98], { c: 0xb98a5a, r: [-0.68, 0, 0] }); } B.kasten('farbe', [0.6, 0.04, 1.35], [0, 0.45, -0.24], { c }); B.kasten('farbe', [0.6, 0.04, 0.95], [0, 0.72, 0.97], { c, r: [-0.68, 0, 0] }); return B.fertig(); }
// Haken-Schrift ueber dem Bild
export const schrift = (text, a, b, y = 0.17, f = '#ffd21e') => (x, t, B, H) => { if (t < a || t > b) return; const u = klemm((t - a) / 0.16), s = (1 + 0.25 * (1 - u) ** 2) * (0.6 + 0.4 * u), k = B * 0.122; x.translate(B / 2, H * y); x.rotate(-0.045); x.scale(s, s); x.globalAlpha = klemm((b - t) / 0.12); x.font = `900 ${k}px Impact, "Anton", "Arial Black", Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = k * 0.24; x.strokeStyle = '#17131c'; x.strokeText(text, 0, 0); x.fillStyle = f; x.fillText(text, 0, 0); };
export const sitzM = (x, y, z, r = 0, s = 1) => new M4().makeTranslation(x, y, z).multiply(new M4().makeRotationY(r)).multiply(new M4().makeScale(s, s, s));
// Hose auf dem Kopf einer benannten Ziege: Bund an der Stirn, Hoerner durch die Beine
export const aufKopf = (H, name) => H.kopf.get(name).clone().multiply(new M4().makeTranslation(0.5, 1.045, 0)).multiply(new M4().makeRotationZ(0.36)).multiply(new M4().makeRotationY(Math.PI / 2)).multiply(new M4().makeRotationZ(Math.PI));
export const KOPFHOSE = (u = 1) => ({ b: misch(0.5, 0.32, u), h: misch(0.45, 0.24, u), dick: misch(0.05, 0.1, u), weh: 0.004 });
// Futterkiste mit Aufschrift (Vorderseite +z)
export function kiste(W, b = 1, h = 0.5, t = 0.45, grund = '#a8743e') { const B = new Bau(W), g = new THREE.Group(); B.kasten('farbe', [b, h, t], [0, h / 2, 0], { c: 0xa8743e }); for (const y of [0.05, h - 0.03]) B.kasten('farbe', [b + 0.04, 0.07, t + 0.04], [0, y, 0], { c: 0x7c5228 }); for (const x of [-b / 2, b / 2]) B.kasten('farbe', [0.07, h, t + 0.05], [x, h / 2, 0], { c: 0x7c5228 }); g.add(B.fertig()); const q = tafel(b - 0.12, h - 0.18, [['@alis.clips_22', 1], ['22', 1]], { grund, farbe: '#fff6e0' }); q.position.set(0, h / 2 + 0.01, t / 2 + 0.006); g.add(q); return g; }
// Gartenschlauch am Boden: Kurve durch Punkte
export const schlauchnetz = (P, r = 0.022, c = 0x2f9e4a) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new V(...p))), 60, r, 8), mat(c, { roughness: 0.5 }), { oid: newId() });
