// Kleinteile rund ums Auto: Raeder, Reifenstapel, Parkkralle, Schleife, Scherben, Schlauch, Lichtschein.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, glow, mesh, newId, canvasTex, rng } from './engine.js';
import { mix, klemme, stufe } from './auto_blech.js';
const einmal = {}, merk = (k, f) => (einmal[k] ??= f());
export const kasten = (b, h, t, r = 0.02, s = 2) => new RoundedBoxGeometry(b, h, t, s, Math.min(r, b / 2.01, h / 2.01, t / 2.01));
export const setze = (g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)));
export const eins = (L) => mergeGeometries(L.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k in q.attributes) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
export function stab(a, b, d1, d2 = d1, n = 10) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A), g = new THREE.CylinderGeometry(d2, d1, D.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize())); const m = A.add(B).multiplyScalar(0.5); return g.translate(m.x, m.y, m.z); }
export function latte(a, b, w, t, auf = [0, 0, 1]) { // Vierkant von a nach b
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), x = B.clone().sub(A), L = x.length(); x.normalize(); let z = new THREE.Vector3(...auf); const y = z.clone().cross(x).normalize(); z = x.clone().cross(y); const g = new THREE.BoxGeometry(L, w, t); g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z)); const m = A.add(B).multiplyScalar(0.5); return g.translate(m.x, m.y, m.z);
}
export const rohr = (P, r, n = 40, k = 8, zu = false, t = 0.5) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), zu, 'catmullrom', t), n, r, k, zu);

// ---------- Lichtschein (weicher Hof, addiert) ----------
const hofTex = () => merk('hof', () => canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.16, 'rgba(255,255,255,.6)'); g.addColorStop(0.32, 'rgba(255,255,255,.2)'); g.addColorStop(0.55, 'rgba(255,255,255,.05)'); g.addColorStop(0.8, 'rgba(255,255,255,.008)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
// Tiefe des Hofs 0,7 m zur Kamera gezogen: sonst schneidet die gewoelbte Front eine harte Kante hinein
const nachVorn = (m) => { m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <logdepthbuf_vertex>', 'vec4 qv = projectionMatrix * vec4(mvPosition.xyz * (1. - min(.7, .5 * length(mvPosition.xyz)) / length(mvPosition.xyz)), 1.); gl_Position.z = qv.z / qv.w * gl_Position.w;\n#include <logdepthbuf_vertex>'); }; return m; };
export function hof(farbe, groesse, p) { const s = new THREE.Sprite(nachVorn(new THREE.SpriteMaterial({ map: hofTex(), color: farbe, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))); s.scale.set(groesse, groesse, 1); s.position.set(...p); s.renderOrder = 7; s.userData.kind = 'noink'; s.userData.g0 = groesse; return s; }
// Spiegelung einer Leuchte auf nasser Strasse: Streifen, der sich zur Kamera dreht
export function nassStreif(farbe, p, laenge = 2.6, breite = 0.34) {
  const t = merk('nass', () => canvasTex(64, 256, (c) => { const R = rng(9); for (let y = 0; y < 256; y++) { const a = Math.min(1, y / 26) * (1 - y / 256) ** 1.3, w = 16 + 9 * Math.sin(y * 0.21) + R() * 9; const g = c.createLinearGradient(32 - w, 0, 32 + w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a * (0.55 + 0.45 * Math.sin(y * 0.42) ** 2)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, y, 64, 1); } }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(breite, laenge).rotateX(-Math.PI / 2).translate(0, 0, laenge / 2), new THREE.MeshBasicMaterial({ map: t, color: farbe, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.userData.kind = 'noink'; m.renderOrder = 2;
  const w = new THREE.Vector3(), c = new THREE.Vector3(), M = new THREE.Matrix4();
  m.onBeforeRender = (_, __, cam) => { w.setFromMatrixPosition(m.parent.matrixWorld).setY(0); w.set(...p).applyMatrix4(m.parent.matrixWorld); c.setFromMatrixPosition(cam.matrixWorld); m.matrixWorld.copy(M.makeRotationY(Math.atan2(c.x - w.x, c.z - w.z)).setPosition(w.x, 0.018, w.z)); };
  m.frustumCulled = false; return m;
}

// ---------- Rad ----------
const reifenTex = () => merk('reifen', () => canvasTex(1024, 128, (c) => { // u rund herum, v quer ueber die Lauffflaeche
  c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 128); const R = rng(5);
  for (let i = 0; i < 128; i++) { const x = i * 8; c.fillStyle = 'rgba(0,0,0,.42)'; for (const [a, b, s] of [[40, 53, 5], [75, 88, -5]]) { c.beginPath(); c.moveTo(x, a); c.lineTo(x + 2.6, a); c.lineTo(x + 2.6 + s, b); c.lineTo(x + s, b); c.fill(); } }
  c.fillStyle = 'rgba(0,0,0,.55)'; for (const y of [54, 63, 72]) c.fillRect(0, y, 1024, 3);
  for (const y of [12, 113]) { c.fillStyle = 'rgba(150,150,165,.8)'; c.fillRect(0, y, 1024, 2); } for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${R() * 0.1})`; c.fillRect(R() * 1024, 0, 20 + R() * 60, 128); }
}));
export function reifenGeo(r, b = 0.25, ri = r * 0.665) { const h = b / 2, P = [[ri, -h * 0.8], [ri + 0.02, -h * 0.98], [(r + ri) / 2 + 0.01, -h * 1.06], [r - 0.045, -h * 1.0], [r - 0.016, -h * 0.86], [r - 0.002, -h * 0.62], [r, -h * 0.3], [r, h * 0.3], [r - 0.002, h * 0.62], [r - 0.016, h * 0.86], [r - 0.045, h * 1.0], [(r + ri) / 2 + 0.01, h * 1.06], [ri + 0.02, h * 0.98], [ri, h * 0.8]].map((p) => new THREE.Vector2(...p)); return new THREE.LatheGeometry(P, 48).rotateX(Math.PI / 2); }
export const gummi = () => merk('gummi', () => mat(0x34343c, { roughness: 0.9, map: reifenTex(), envMapIntensity: 0.25 }));
const M = { dunkel: () => merk('fd', () => mat(0x1b1d28, { roughness: 0.32, metalness: 0.55, envMapIntensity: 1.5 })), glanz: () => merk('fg', () => mat(0xc4d6f4, { roughness: 0.16, metalness: 0.85, envMapIntensity: 2.2, emissive: 0x2a3a58, emissiveIntensity: 0.55 })), chrom: () => merk('ch', () => mat(0xe3e8ee, { roughness: 0.14, metalness: 0.88, envMapIntensity: 1.9, emissive: 0x262a30 })), schwarz: () => merk('sw', () => new THREE.MeshBasicMaterial({ color: 0x07070b })), stahl: () => merk('st', () => mat(0xb9bdc9, { roughness: 0.45, metalness: 0.35, envMapIntensity: 0.9 })), weiss: () => merk('we', () => mat(0xe9e6de, { roughness: 0.5 })) };
export const FELGE = M;
// stil: 'speichen' (Limousine), 'sport', 'alt' (Stahlfelge mit Chromkappe), 'taxi' (Stahl schwarz mit kleiner Kappe), 'lkw'
export function radBau(r = 0.37, stil = 'speichen', b = 0.25) {
  const g = new THREE.Group(), id = newId(), ri = r * (stil === 'sport' ? 0.76 : stil === 'alt' || stil === 'lkw' ? 0.62 : 0.68), h = b / 2;
  g.add(mesh(reifenGeo(r, b, ri), gummi(), { oid: id }));
  const dun = [], hell = [], sw = [new THREE.CylinderGeometry(ri + 0.004, ri + 0.004, b * 0.5, 36).rotateX(Math.PI / 2)], P = (a, q, z) => [Math.cos(a) * q, Math.sin(a) * q, z];
  const ring = (R, d, z, L) => L.push(new THREE.TorusGeometry(R, d, 7, 44).translate(0, 0, z));
  if (stil === 'speichen' || stil === 'sport') {
    const n = 5, sp = stil === 'sport' ? 0.13 : 0.12; ring(ri - 0.006, 0.012, h * 0.93, hell); ring(ri - 0.03, 0.022, h * 0.82, dun);
    for (let i = 0; i < n; i++) for (const o of [-sp, sp]) { const a = (i / n) * Math.PI * 2 + Math.PI / 2, A = P(a + o * 1.1, 0.045, h * 0.7), B = P(a + o, ri - 0.02, h * 0.84); dun.push(latte(A, B, stil === 'sport' ? 0.034 : 0.046, 0.04)); const q = o > 0 ? 1 : -1, v = (p, d) => [p[0] - Math.sin(a) * d * q, p[1] + Math.cos(a) * d * q, p[2] + 0.021]; hell.push(latte(v(A, 0.019), v(B, 0.019), 0.0085, 0.006)); hell.push(latte(v(A, -0.017), v(B, -0.017), 0.0045, 0.004)); }
    dun.push(new THREE.CylinderGeometry(0.052, 0.062, 0.06, 20).rotateX(Math.PI / 2).translate(0, 0, h * 0.76)); hell.push(new THREE.TorusGeometry(0.036, 0.004, 6, 24).translate(0, 0, h * 0.76 + 0.031));
    for (let i = 0; i < 5; i++) { const p = P((i / 5) * Math.PI * 2 + 0.31 + Math.PI / 2, 0.075, h * 0.7); hell.push(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 6).rotateX(Math.PI / 2).translate(...p)); }
  } else if (stil === 'alt') { // gewoelbte Chromkappe mit Rippenkranz
    ring(ri - 0.006, 0.014, h * 0.9, hell); dun.push(new THREE.CylinderGeometry(ri - 0.02, ri - 0.03, 0.02, 32).rotateX(Math.PI / 2).translate(0, 0, h * 0.62));
    hell.push(new THREE.SphereGeometry(0.1, 24, 10, 0, 7, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.5).translate(0, 0, h * 0.66)); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; hell.push(latte(P(a, 0.115, h * 0.72), P(a, ri - 0.03, h * 0.8), 0.014, 0.012)); }
  } else if (stil === 'taxi') { ring(ri - 0.005, 0.01, h * 0.92, hell); dun.push(new THREE.CylinderGeometry(ri - 0.012, ri * 0.7, 0.05, 32).rotateX(Math.PI / 2).translate(0, 0, h * 0.55)); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; sw.push(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 12).rotateX(Math.PI / 2).translate(...P(a, ri * 0.76, h * 0.55 + 0.024))); } hell.push(new THREE.SphereGeometry(0.075, 22, 9, 0, 7, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.55).translate(0, 0, h * 0.72)); for (let i = 0; i < 5; i++) hell.push(new THREE.CylinderGeometry(0.011, 0.011, 0.03, 6).rotateX(Math.PI / 2).translate(...P((i / 5) * 6.283, 0.098, h * 0.8))); }
  else { ring(ri - 0.008, 0.016, h * 0.92, hell); const st = [new THREE.CylinderGeometry(ri - 0.015, ri * 0.55, 0.09, 32).rotateX(Math.PI / 2).translate(0, 0, h * 0.42)]; for (let i = 0; i < 8; i++) sw.push(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 14).rotateX(Math.PI / 2).translate(...P((i / 8) * 6.283, ri * 0.74, h * 0.42 + 0.05))); st.push(new THREE.CylinderGeometry(0.07, 0.085, 0.13, 20).rotateX(Math.PI / 2).translate(0, 0, h * 0.75)); for (let i = 0; i < 8; i++) hell.push(new THREE.CylinderGeometry(0.012, 0.012, 0.04, 6).rotateX(Math.PI / 2).translate(...P((i / 8) * 6.283 + 0.4, 0.115, h * 0.72))); g.add(mesh(eins(st), M.stahl(), { oid: id + 0.5 })); }
  g.add(mesh(eins(sw), M.schwarz(), { oid: id + 0.5, cast: false, kind: 'noink' })); if (dun.length) g.add(mesh(eins(dun), M.dunkel(), { oid: id + 0.5, kind: 'noink' })); g.add(mesh(eins(hell), stil === 'speichen' || stil === 'sport' ? M.glanz() : M.chrom(), { kind: 'noink', cast: false }));
  g.userData.r = r; g.userData.b = b; return g;
}
// Einzelnes Rad, steht aufrecht auf dem Boden; zeige({strecke, x, kippen 0..1 (faellt um), platt 0..1})
export class Rad {
  constructor({ r = 0.37, stil = 'speichen', nurReifen = false } = {}) { this.r = r; this.g = new THREE.Group(); this.kipp = new THREE.Group(); this.rad = radBau(r, stil); if (nurReifen) while (this.rad.children.length > 1) this.rad.remove(this.rad.children[1]); if (nurReifen) this.rad.children[0].material = Object.assign(gummi().clone(), { side: THREE.DoubleSide }); this.kipp.add(this.rad); this.g.add(this.kipp); this.zeige(); }
  zeige({ strecke = 0, kippen = 0, eiern = 0 } = {}, t = 0) { const a = (kippen * Math.PI) / 2, b = 0.125; this.kipp.position.set(0, Math.cos(a) * this.r + Math.sin(a) * b, 0); this.kipp.rotation.x = -a + eiern * 0.12 * Math.sin(t * 9); this.kipp.rotation.y = eiern * 0.1 * Math.cos(t * 9); this.rad.rotation.z = -strecke / this.r; return this; }
}
// Stapel liegender Reifen; zeige({wackeln}) laesst ihn schwanken
export class Reifenstapel {
  constructor({ n = 4, r = 0.35, seed = 1, stil = null } = {}) { this.g = new THREE.Group(); const R = rng(seed); this.L = []; for (let i = 0; i < n; i++) { const q = new THREE.Group(), w = new Rad({ r, nurReifen: !stil, stil: stil || 'taxi' }).rad; w.rotation.x = -Math.PI / 2; q.add(w); q.position.set((R() - 0.5) * 0.07, 0.125 + i * 0.245, (R() - 0.5) * 0.07); q.rotation.y = R() * 6; q.userData.p = q.position.clone(); this.g.add(q); this.L.push(q); } this.zeige(); }
  zeige({ wackeln = 0 } = {}, t = 0) { this.L.forEach((q, i) => { q.position.x = q.userData.p.x + wackeln * i * i * 0.02 * Math.sin(t * 5); }); return this; }
}

// ---------- Parkkralle ----------
// Ursprung = Radmitte, +z zeigt vom Auto weg (nach aussen). k.zeige(0) = offen, 1 = zu mit eingeschnapptem Schloss.
export class Kralle {
  constructor({ r = 0.37, b = 0.25 } = {}) {
    const g = (this.g = new THREE.Group()), h = b / 2, gelb = (this.gelb = new THREE.MeshPhysicalMaterial({ color: 0xffb400, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.55, emissive: 0x3a2200, emissiveIntensity: 0.5 })), dunkel = mat(0x23242c, { roughness: 0.4, metalness: 0.5, envMapIntensity: 1.2 }), chrom = FELGE.chrom(), id = newId();
    const T = (L, m, wo, o = {}) => { const x = mesh(eins(L), m, o); wo.add(x); return x; };
    // feste Backe: greift unten von vorn um den Reifen
    this.fest = new THREE.Group(); g.add(this.fest); const z = h + 0.075;
    const backe = (sgn, wo, oid) => { // U-Profil um den Reifen auf Hoehe des Umfangs, sgn=-1 unten-hinten, +1 oben-vorn
      const a = sgn > 0 ? 0.62 : Math.PI + 0.62, c = Math.cos(a), s = Math.sin(a), R = r + 0.05, t = [-s, c], Q = (q, w, zz) => [c * q + t[0] * w, s * q + t[1] * w, zz], L = [];
      L.push(latte(Q(0.1, 0, z), Q(R + 0.03, 0, z), 0.13, 0.05)); // Arm vor dem Rad
      L.push(latte(Q(R + 0.005, 0, z + 0.025), Q(R + 0.005, 0, -h - 0.075), 0.13, 0.05, [c, s, 0])); // Steg ueber die Lauffflaeche
      L.push(latte(Q(R + 0.03, 0, -h - 0.055), Q(r * 0.66, 0, -h - 0.055), 0.13, 0.045)); // Klaue hinter dem Rad
      for (const w of [-0.17, 0.17]) { const p = [[r + 0.012, w * 1.0], [r * 0.62, w * 0.7]]; L.push(latte(Q(R - 0.02, w * 0.2, z - 0.005), Q(p[0][0] - 0.03, w, z - 0.005), 0.07, 0.04)); }
      T(L, gelb, wo, { oid }); const D = []; for (const q of [0.2, 0.27, 0.34]) D.push(latte(Q(r * q / 0.37 + 0.02, -0.066, z + 0.0265), Q(r * q / 0.37 + 0.055, 0.066, z + 0.0265), 0.026, 0.003)); T(D, mat(0x141318, { roughness: 0.6 }), wo, { kind: 'noink', cast: false });
      T([new THREE.CylinderGeometry(0.014, 0.014, 0.012, 6).rotateX(Math.PI / 2).translate(...Q(R - 0.03, 0.035, z + 0.03)), new THREE.CylinderGeometry(0.014, 0.014, 0.012, 6).rotateX(Math.PI / 2).translate(...Q(R - 0.03, -0.035, z + 0.03))], chrom, wo, { kind: 'noink' }); };
    backe(-1, this.fest, id); this.arm = new THREE.Group(); this.arm.position.set(0, 0, 0); g.add(this.arm); backe(1, this.arm, id + 0.3);
    // Gleitschiene in der Mitte
    T([latte([-0.17 * 0.82, -0.17 * 0.58, z - 0.02], [0.17 * 0.82, 0.17 * 0.58, z - 0.02], 0.1, 0.045)], dunkel, this.fest, { oid: id + 0.6 });
    // Scheibe ueber den Radmuttern, klappt an einem Scharnier links herunter
    this.scheibe = new THREE.Group(); this.scheibe.position.set(-0.225, 0, z + 0.03); g.add(this.scheibe); const R = 0.215, sch = new THREE.LatheGeometry([[0, 0.05], [0.05, 0.05], [0.07, 0.036], [R - 0.05, 0.022], [R - 0.012, 0.012], [R, 0], [R - 0.012, -0.012], [0, -0.006]].map((p) => new THREE.Vector2(...p)), 48).rotateX(Math.PI / 2).translate(0.225, 0, 0); T([sch], gelb, this.scheibe, { oid: id + 0.8 });
    const tx = canvasTex(512, 512, (c) => { c.translate(256, 256); c.fillStyle = '#17141a'; c.lineWidth = 9; c.strokeStyle = '#17141a'; c.beginPath(); c.arc(0, 0, 232, 0, 7); c.stroke(); c.font = '900 58px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; const bogen = (s, m, q) => { const z = globalThis.uebersetzt?.(s) ?? s, w = z === s ? 0.225 : 0.2; s = z; [...s].forEach((b, i) => { c.save(); c.rotate(m + (i - (s.length - 1) / 2) * w * q); c.translate(0, -186 * q); c.fillText(b, 0, 0); c.restore(); }); }; bogen('DO NOT MOVE', 0, 1); bogen('NICE TRY', 0, -1); });
    this.scheibe.add(mesh(new THREE.CircleGeometry(R - 0.018, 40).translate(0.225, 0, 0.03), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), { cast: false, kind: 'noink' })); this.schrift = this.scheibe.children[1]; this.schrift.material.polygonOffset = true; this.schrift.material.polygonOffsetFactor = -4;
    T([new THREE.CylinderGeometry(0.02, 0.02, 0.11, 12)], dunkel, this.scheibe, { oid: id + 0.9 });
    // Vorhaengeschloss rechts an der Scheibe
    this.schloss = new THREE.Group(); this.schloss.position.set(0.245, -0.03, z + 0.05); g.add(this.schloss); const buegel = rohr([[-0.03, -0.01, 0], [-0.03, 0.045, 0], [0, 0.075, 0], [0.03, 0.045, 0], [0.03, 0.0, 0]], 0.0095, 24, 8); this.buegel = T([buegel], chrom, this.schloss, { oid: id + 0.95 });
    T([kasten(0.1, 0.085, 0.045, 0.014).translate(0, -0.045, 0)], mat(0xc9962e, { roughness: 0.3, metalness: 0.65, envMapIntensity: 1.6, emissive: 0x2a1a00 }), this.schloss, { oid: id + 0.97 }); T([new THREE.CylinderGeometry(0.011, 0.011, 0.006, 14).rotateX(Math.PI / 2).translate(0, -0.038, 0.024), new THREE.BoxGeometry(0.008, 0.026, 0.006).translate(0, -0.053, 0.024)], mat(0x141014), this.schloss, { kind: 'noink', cast: false });
    this.zeige(1);
  }
  // 0..0.45 Backen schliessen, 0.4..0.75 Scheibe klappt zu, 0.75..1 Schloss schnappt ein
  zeige(u = 1, { zittern = 0 } = {}, t = 0) {
    const a = 1 - stufe(0, 0.45, u), b = 1 - stufe(0.4, 0.75, u), c = 1 - stufe(0.72, 0.94, u), f = u > 0.4 && u < 0.55 ? Math.sin((u - 0.4) * 90) * 0.02 * (0.55 - u) * 6 : 0;
    this.arm.position.set(Math.cos(0.62) * (0.42 * a + f), Math.sin(0.62) * (0.42 * a + f), a * 0.1); this.arm.rotation.z = a * 0.3; this.scheibe.rotation.y = -b * 2.1; this.schrift.visible = b < 0.6;
    this.schloss.visible = u > 0.7; this.schloss.position.y = -0.03 - c * 0.12; this.buegel.position.y = 0.032 * (1 - stufe(0.9, 1, u)); this.schloss.rotation.z = c * 0.5 + zittern * 0.25 * Math.sin(t * 31); this.g.rotation.z = zittern * 0.03 * Math.sin(t * 47); return this;
  }
}

// ---------- Schleife (Geschenkband) ----------
export function schleife({ farbe = 0xe01026, b = 0.24, gross = 1, laenge = 1.5, quer = 1.2 } = {}) {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: farbe, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, side: THREE.DoubleSide, envMapIntensity: 0.5, emissive: farbe, emissiveIntensity: 0.12 }), id = newId();
  const band = (P, w, dir = [0, 0, 1], o = id) => { const c = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5), Q = c.getSpacedPoints(36), pos = [], ix = []; Q.forEach((q, i) => { for (const s of [-1, 1]) pos.push(q.x + dir[0] * s * w / 2, q.y + dir[1] * s * w / 2, q.z + dir[2] * s * w / 2); if (i) ix.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1); }); const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); e.setIndex(ix); e.computeVertexNormals(); const x = mesh(e, m, { oid: o }); g.add(x); return x; };
  const k = gross; for (const s of [1, -1]) { band([[0, 0.05, 0], [s * 0.1 * k, 0.2 * k, 0], [s * 0.27 * k, 0.33 * k, 0], [s * 0.42 * k, 0.26 * k, 0], [s * 0.4 * k, 0.1 * k, 0], [s * 0.2 * k, 0.03 * k, 0], [0, 0.05, 0]], b * k, [0, 0, 1], id + (s > 0 ? 0.3 : 0.6)); band([[0, 0.05, 0.02], [s * 0.05 * k, 0.24 * k, 0.05], [s * 0.15 * k, 0.4 * k, 0.05], [s * 0.26 * k, 0.4 * k, 0.03], [s * 0.2 * k, 0.2 * k, 0.03], [0, 0.05, 0.02]], b * 0.8 * k, [0, 0, 1], id + (s > 0 ? 0.35 : 0.65)); }
  g.add(mesh(kasten(0.13 * k, 0.12 * k, b * 1.04 * k, 0.04), m, { p: [0, 0.075 * k, 0], oid: id + 0.9 }));
  if (laenge) { g.userData.band = [laenge, quer]; const y = 0.012; band([[-laenge / 2, y - 0.03, 0], [-laenge / 4, y, 0], [0, y + 0.01, 0], [laenge / 4, y, 0], [laenge / 2, y - 0.03, 0]], 0.17 * k); band([[0, y - 0.03, -quer / 2], [0, y, -quer / 4], [0, y + 0.012, 0], [0, y, quer / 4], [0, y - 0.03, quer / 2]], 0.17 * k, [1, 0, 0]); }
  return g;
}

// ---------- Scherben ----------
// Wolke fliegender Splitter; zeige(s) mit s = Sekunden seit dem Bruch (s<0 unsichtbar). art 'glas' | 'blech' | 'licht'
export class Scherben {
  constructor({ n = 90, art = 'glas', farbe, ort = [0, 1.15, -0.8], flaeche = [0.8, 0.35, 0.05], wurf = [0, 1.2, -3], streu = 2.2, gross = 0.05, seed = 7, boden = 0.012 } = {}) {
    const R = rng(seed), P = [], g = new THREE.BufferGeometry(), v = []; for (let k = 0; k < 3; k++) { const a = k * 2.1 + R(), q = 0.55 + R() * 0.45; v.push(Math.cos(a) * q, Math.sin(a) * q, 0); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setIndex([0, 1, 2]);
    const m = art === 'glas' ? new THREE.MeshBasicMaterial({ color: farbe ?? 0xcfe6ff, side: THREE.DoubleSide, transparent: true, opacity: 0.82 }) : mat(farbe ?? 0xd0101c, { side: THREE.DoubleSide, roughness: 0.4 });
    this.g = this.I = new THREE.InstancedMesh(g, m, n); this.I.frustumCulled = false; this.I.castShadow = art !== 'glas'; this.I.userData.kind = 'noink'; this.I.renderOrder = 6; this.boden = boden; if (art === 'glas') for (let i = 0; i < n; i++) this.I.setColorAt(i, new THREE.Color().setHSL(0.58, 0.6, 0.62 + 0.38 * R()));
    for (let i = 0; i < n; i++) P.push({ p: ort.map((x, k) => x + (R() - 0.5) * flaeche[k]), v: wurf.map((x) => x * (0.35 + R() * 0.9) + (R() - 0.5) * streu), a: [R() * 6, R() * 6, R() * 6], w: [(R() - 0.5) * 22, (R() - 0.5) * 22, (R() - 0.5) * 22], s: gross * (0.35 + R() ** 2 * 1.5), d: R() * 0.05 }); this.P = P; this.zeige(-1);
  }
  zeige(s) { const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), k = new THREE.Vector3(); this.I.visible = s >= 0; if (s < 0) return this;
    this.P.forEach((o, i) => { let t = Math.max(0, s - o.d); const y = (t) => o.p[1] + o.v[1] * t - 4.9 * t * t; let tb = (o.v[1] + Math.sqrt(o.v[1] ** 2 + 19.6 * Math.max(0, o.p[1] - this.boden))) / 9.8, liegt = t > tb; const tt = Math.min(t, tb), nach = liegt ? 0.12 * (1 - Math.exp(-(t - tb) * 6)) : 0; p.set(o.p[0] + o.v[0] * (tt + nach), liegt ? this.boden : y(tt), o.p[2] + o.v[2] * (tt + nach)); if (liegt) e.set(Math.PI / 2, 0, o.a[2]); else e.set(o.a[0] + o.w[0] * tt, o.a[1] + o.w[1] * tt, o.a[2] + o.w[2] * tt); this.I.setMatrixAt(i, M4.compose(p, q.setFromEuler(e), k.setScalar(o.s))); }); this.I.instanceMatrix.needsUpdate = true; return this; }
}

// ---------- Feuerwehrschlauch ----------
const schlauchTex = () => merk('schlauch', () => canvasTex(256, 64, (c) => { c.fillStyle = '#d9b36a'; c.fillRect(0, 0, 256, 64); for (let i = 0; i < 64; i++) { c.fillStyle = i % 2 ? 'rgba(90,55,10,.28)' : 'rgba(255,240,190,.22)'; c.fillRect(i * 4, 0, 2, 64); } c.fillStyle = 'rgba(150,30,20,.9)'; c.fillRect(0, 12, 256, 5); c.fillStyle = 'rgba(80,45,10,.35)'; c.fillRect(0, 38, 256, 8); }, { repeat: [14, 1] }));
// Schlauch laengs der Punkte P; zeige({P, voll 0..1 (Druck), wandern}); duese: Messingduese am Ende
export class Schlauch {
  constructor({ P = [[0, 0.1, 0], [1, 0.1, 0]], r = 0.055, duese = true, farbe = 0xffffff } = {}) { this.g = new THREE.Group(); this.r = r; this.m = mat(farbe, { map: schlauchTex().clone(), roughness: 0.8 }); this.m.map.needsUpdate = true; this.id = newId(); this.netz = mesh(new THREE.BufferGeometry(), this.m, { oid: this.id }); this.netz.frustumCulled = false; this.g.add(this.netz); this.duese = new THREE.Group(); this.duese.visible = duese; this.duese.add(mesh(eins([new THREE.CylinderGeometry(r * 1.25, r * 1.25, 0.1, 16).translate(0, 0.02, 0), new THREE.CylinderGeometry(r * 0.55, r * 1.0, 0.26, 16).translate(0, 0.2, 0), new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.04, 16).translate(0, 0.34, 0)]), mat(0xd9a531, { roughness: 0.28, metalness: 0.7, envMapIntensity: 1.7, emissive: 0x2c1c00 }), { oid: this.id + 0.5 })); this.g.add(this.duese); this.zeige({ P }); }
  zeige({ P = this.P, voll = 1, wandern = 0, zittern = 0 } = {}, t = 0) { this.P = P; const Q = P.map((p, i) => new THREE.Vector3(p[0], p[1] + (i > 0 && i < P.length - 1 ? zittern * 0.03 * Math.sin(t * 23 + i * 2) : 0), p[2] + (i > 0 && i < P.length - 1 ? zittern * 0.03 * Math.cos(t * 19 + i * 3) : 0))), c = new THREE.CatmullRomCurve3(Q, false, 'centripetal'); this.netz.geometry.dispose(); const g = new THREE.TubeGeometry(c, Math.min(160, P.length * 14), this.r * (0.62 + 0.38 * voll), 12); if (voll < 1) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.max(0.01, p.getY(i))); } this.netz.geometry = g; const L = c.getLength(); this.m.map.repeat.set(L * 3, 1); this.m.map.offset.x = -wandern * 3; const e = c.getPoint(1), d = c.getTangent(1); this.duese.position.copy(e); this.duese.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); this.ende = e; this.richtung = d; return this; }
}

// ---------- einfacher Qualm (Reifen, Motor, Auspuff) ----------
const wolkeTex = () => merk('wolke', () => canvasTex(256, 256, (c) => { // Comic-Puff: Kreise mit weichem Rand, unten blaugrau
  const R = rng(9), K = [[128, 138, 62]]; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + R() * 0.4; K.push([128 + Math.cos(a) * 52, 132 + Math.sin(a) * 44, 34 + R() * 18]); }
  c.filter = 'blur(5px)'; c.fillStyle = '#b9c2d6'; for (const [x, y, r] of K) { c.beginPath(); c.arc(x, y + 5, r + 2, 0, 7); c.fill(); } c.filter = 'blur(7px)'; c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#ffffff'; for (const [x, y, r] of K) { c.beginPath(); c.arc(x - r * 0.12, y - r * 0.3, r * 0.86, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(150,162,190,.35)'; for (const [x, y, r] of K.slice(1, 5)) { c.beginPath(); c.arc(x + 8, y + r * 0.55, r * 0.6, 0, 7); c.fill(); } }));
// Maske fuer den Linien-Durchgang (engine.js, kind 'figure'): Kennung -1 mit gewuerfelter Deckung, so scheint durch dichten Qualm keine Tuschelinie, der Rand bekommt aber selbst keine
const qualmMaske = (map) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, k: { value: 0 }, w: { value: 0 } },
  vertexShader: 'uniform float w; varying vec2 vU; varying float vZ; void main(){ vU=uv; vec4 q=modelViewMatrix*vec4(0.,0.,0.,1.); vec2 p=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)); q.xy+=mat2(cos(w),sin(w),-sin(w),cos(w))*p; vZ=-q.z; gl_Position=projectionMatrix*q; }',
  fragmentShader: 'uniform sampler2D map; uniform float k; varying vec2 vU; varying float vZ; void main(){ float a=texture2D(map,vU).a*k; vec3 q=fract(vec3(gl_FragCoord.xyx+vU.x*91.)*.1031); q+=dot(q,q.yzx+33.33); if(a*1.35-.3<fract((q.x+q.y)*q.z)*.9+.04) discard; gl_FragColor=vec4(0.,0.,-1.,vZ); }' });
export class Qualm {
  constructor({ n = 16, farbe = 0xf0f2f6, steig = 1.1, drift = [-0.8, 0, 0], gross = 0.8, leben = 1.3, seed = 3 } = {}) { const R = rng(seed); this.o = { steig, drift, gross, leben }; this.g = new THREE.Group(); this.L = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wolkeTex(), color: farbe, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 6; s.userData.kind = 'figure'; s.userData.idm = qualmMaske(s.material.map); s.userData.z = [i / n, R() - 0.5, R() - 0.5, R() * 6, 0.7 + R() * 0.6]; this.g.add(s); return s; }); }
  zeige(k, t) { const { steig, drift, gross, leben } = this.o; for (const s of this.L) { const [f, a, b, w, q] = s.userData.z, u = (((t / leben + f) % 1) + 1) % 1, l = u * leben; s.position.set(a * 0.25 + drift[0] * l * q, 0.08 + steig * l * q * 0.8, b * 0.3 + drift[2] * l + b * u * 0.5); const m = gross * (0.3 + 1.25 * u ** 0.7) * q; s.scale.set(m, m, 1); s.material.rotation = (w - 3) * 0.16 + u * 0.5; s.material.opacity = klemme(k, 0, 1) * 0.95 * Math.min(1, u * 9) * Math.min(1, (1 - u) * 1.9); s.visible = k > 0.01; const U = s.userData.idm.uniforms; U.k.value = s.material.opacity; U.w.value = s.material.rotation; } return this; }
}
export const wellig = mix;
