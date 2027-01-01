// Folge "strafzettel": der Elch (Grundlage: Ziege aus stand/ziegen). Eigenes Skelett (16 Knochen, Beine ueber Zielpunkte), eine Geometrie, beliebig viele Tiere in einem Zug (Knochen liegen in einer Textur).
//   const E = new Elch();  scene.add(H.g);  H.zeige([{ x, z, r, gang: 'geht', weg, fress, kau, fell, ... }], cam, t)
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, newId } from './engine.js';
const V = THREE.Vector3, M4 = THREE.Matrix4;
const RU = 0, HA = 1, KO = 2, KI = 3, OL = 4, OR = 5, SW = 6, BR = 7; // 8..15 Beine: vl, vr, hl, hr je oben/unten
// Gelenke in Ruhe (Blick nach +x, links = -z)
const G = { brust: [0.0, 0.88, 0], hals: [0.4, 0.95, 0], kopf: [0.62, 1.15, 0], kiefer: [0.68, 1.07, 0] };
const BEIN = [[0.305, 0.76, 0.317, 0.38, 0.322, 0, -1], [0.305, 0.76, 0.317, 0.38, 0.322, 0, 1], [-0.35, 0.8, -0.466, 0.4, -0.385, 0, -1], [-0.35, 0.8, -0.466, 0.4, -0.385, 0, 1]], BZ = 0.125;
const TEIL = { fell: 0, horn: 1, huf: 2, rosa: 3, weiss: 4, schwarz: 5, bart: 6 };

// ---------- Geometrie ----------
// Schlauch durch Ringe [x, y, z, hoch, breit]; kn(i) -> [knochenA, knochenB, anteilA]
function schlauch(P, n, kn, teil, { rau = 0, seed = 1 } = {}) {
  const Z = rng(seed), pos = [], K = [], W = [], T = [], I = [], m = P.length;
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(m - 1, i + 1)], d = new V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = Math.abs(d.z) > 0.9 ? new V(1, 0, 0) : new V(0, 0, 1), h = new V().crossVectors(s, d).normalize(), q = new V().crossVectors(d, h).normalize(), [ka, kb, w] = kn(i, p);
    for (let j = 0; j < n; j++) { const c = (j / n) * 6.28318, r = 1 + rau * (Z() - 0.5), x = Math.cos(c) * p[3] * r, y = Math.sin(c) * p[4] * r; pos.push(p[0] + h.x * x + q.x * y, p[1] + h.y * x + q.y * y, p[2] + h.z * x + q.z * y); K.push(ka, kb); W.push(w); T.push(teil); }
    if (i) for (let j = 0; j < n; j++) { const u = (i - 1) * n + j, v = (i - 1) * n + ((j + 1) % n); I.push(u, v, u + n, v, v + n, u + n); }
  });
  for (const e of [0, m - 1]) { const p = P[e], o = pos.length / 3, [ka, kb, w] = kn(e, p); pos.push(p[0], p[1], p[2]); K.push(ka, kb); W.push(w); T.push(teil); for (let j = 0; j < n; j++) { const u = e * n + j, v = e * n + ((j + 1) % n); e ? I.push(u, v, o) : I.push(v, u, o); } }
  return pack(pos, K, W, T, I);
}
function pack(pos, K, W, T, I) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('bk', new THREE.Float32BufferAttribute(K, 2)); g.setAttribute('bw', new THREE.Float32BufferAttribute(W, 1)); g.setAttribute('teil', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I); g.computeVertexNormals(); return g; }
function fest(geo, knochen, teil) { const g = geo.index ? geo : geo, n = g.attributes.position.count; if (!g.index) g.setIndex([...Array(n).keys()]); return pack([...g.attributes.position.array], Array(n).fill(0).flatMap(() => [knochen, knochen]), Array(n).fill(1), Array(n).fill(teil), [...g.index.array]); }
function elchGeo() {
  const n = 20, L = [], ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  L.push(schlauch([[-0.56, 0.9, 0, 0.03, 0.03], [-0.54, 0.89, 0, 0.11, 0.09], [-0.48, 0.875, 0, 0.17, 0.14], [-0.38, 0.86, 0, 0.2, 0.17], [-0.24, 0.85, 0, 0.205, 0.185], [-0.08, 0.85, 0, 0.215, 0.195], [0.08, 0.865, 0, 0.235, 0.2], [0.2, 0.885, 0, 0.262, 0.195], [0.3, 0.9, 0, 0.262, 0.18], [0.4, 0.9, 0, 0.215, 0.15], [0.47, 0.9, 0, 0.14, 0.11], [0.5, 0.9, 0, 0.05, 0.045]], n, (i, p) => [BR, RU, ss(-0.15, 0.15, p[0])], TEIL.fell, { rau: 0.03, seed: 4 }));
  L.push(schlauch([[0.28, 0.93, 0, 0.19, 0.13], [0.38, 0.99, 0, 0.175, 0.118], [0.47, 1.05, 0, 0.155, 0.105], [0.55, 1.1, 0, 0.14, 0.098], [0.62, 1.145, 0, 0.125, 0.092], [0.67, 1.17, 0, 0.06, 0.06]], n, (i, p) => (p[1] < 1.04 ? [HA, BR, ss(0.92, 1.03, p[1])] : [KO, HA, ss(1.05, 1.15, p[1])]), TEIL.fell, { rau: 0.03, seed: 9 }));
  // Kopf: lang, dicke ueberhaengende Nase
  L.push(schlauch([[0.56, 1.205, 0, 0.03, 0.03], [0.585, 1.2, 0, 0.085, 0.075], [0.64, 1.18, 0, 0.11, 0.096], [0.71, 1.145, 0, 0.104, 0.086], [0.79, 1.105, 0, 0.088, 0.07], [0.87, 1.07, 0, 0.086, 0.07], [0.94, 1.03, 0, 0.098, 0.082], [1.0, 0.985, 0, 0.1, 0.086], [1.035, 0.945, 0, 0.078, 0.072], [1.05, 0.92, 0, 0.03, 0.03]], n, () => [KO, KO, 1], TEIL.fell));
  L.push(schlauch([[0.66, 1.07, 0, 0.03, 0.045], [0.7, 1.05, 0, 0.05, 0.058], [0.8, 0.995, 0, 0.042, 0.05], [0.89, 0.945, 0, 0.038, 0.048], [0.945, 0.915, 0, 0.03, 0.042], [0.965, 0.905, 0, 0.01, 0.016]], 12, () => [KI, KI, 1], TEIL.fell));
  L.push(schlauch([[0.67, 1.05, 0, 0.05, 0.03], [0.66, 0.97, 0, 0.055, 0.026], [0.65, 0.89, 0, 0.045, 0.022], [0.645, 0.81, 0, 0.022, 0.014], [0.64, 0.76, 0, 0.003, 0.003]], 9, () => [KO, KO, 1], TEIL.bart));
  for (const s of [-1, 1]) {
    L.push(schlauch([[0.6, 1.25, s * 0.06, 0.02, 0.024], [0.585, 1.285, s * 0.11, 0.018, 0.05], [0.565, 1.315, s * 0.17, 0.016, 0.058], [0.545, 1.335, s * 0.235, 0.012, 0.042], [0.53, 1.35, s * 0.285, 0.003, 0.006]], 9, () => [s < 0 ? OL : OR, KO, 1], TEIL.fell));
    L.push(fest(new THREE.SphereGeometry(0.02, 10, 8).scale(0.8, 1.25, 0.8).translate(1.045, 0.972, s * 0.047), KO, TEIL.schwarz));
  }
  L.push(schlauch([[-0.53, 0.97, 0, 0.03, 0.03], [-0.575, 0.95, 0, 0.03, 0.028], [-0.6, 0.9, 0, 0.02, 0.018], [-0.61, 0.86, 0, 0.003, 0.003]], 8, () => [SW, RU, 1], TEIL.fell));
  BEIN.forEach((b, k) => {
    const z = b[6] * BZ, o = 8 + k * 2, hi = k > 1, kn = (i, p) => (p[1] > 0.74 ? [o, hi ? RU : BR, 0.6] : [o + 1, o, 1 - ss(b[3] - 0.05, b[3] + 0.05, p[1])]);
    const P = hi ? [[-0.32, 0.94, z * 0.75, 0.1, 0.03], [-0.34, 0.86, z, 0.14, 0.065], [-0.37, 0.74, z, 0.122, 0.066], [-0.41, 0.6, z, 0.078, 0.05], [-0.45, 0.47, z, 0.05, 0.04], [-0.466, 0.4, z, 0.046, 0.037], [-0.45, 0.32, z, 0.034, 0.03], [-0.42, 0.19, z, 0.028, 0.027], [-0.395, 0.1, z, 0.033, 0.031], [-0.385, 0.055, z, 0.034, 0.032]]
      : [[0.28, 0.9, z * 0.75, 0.09, 0.03], [0.3, 0.8, z, 0.105, 0.056], [0.308, 0.68, z, 0.08, 0.052], [0.313, 0.54, z, 0.054, 0.042], [0.316, 0.43, z, 0.046, 0.039], [0.317, 0.38, z, 0.046, 0.04], [0.317, 0.3, z, 0.034, 0.031], [0.317, 0.18, z, 0.028, 0.027], [0.319, 0.1, z, 0.033, 0.031], [0.322, 0.055, z, 0.034, 0.032]];
    L.push(schlauch(P, 12, kn, TEIL.fell)); const fx = b[4]; for (const q of [-1, 1]) L.push(schlauch([[fx - 0.002, 0.065, z + q * 0.016, 0.031, 0.017], [fx + 0.008, 0.025, z + q * 0.018, 0.042, 0.02], [fx + 0.016, 0.0, z + q * 0.018, 0.047, 0.021]], 7, () => [o + 1, o + 1, 1], TEIL.huf));
  });
  return mergeGeometries(L);
}

// ---------- Werkstoff ----------
const SKIN = `attribute vec2 bk; attribute float bw; attribute float teil; attribute vec3 f1, f2; attribute vec4 fm; uniform sampler2D kn;
mat4 kno(float b){ ivec2 p=ivec2(int(b+.5)*3, gl_InstanceID); vec4 a=texelFetch(kn,p,0), c=texelFetch(kn,p+ivec2(1,0),0), d=texelFetch(kn,p+ivec2(2,0),0); return transpose(mat4(a,c,d,vec4(0.,0.,0.,1.))); }
mat4 haut(){ return kno(bk.x)*bw+kno(bk.y)*(1.-bw); }`;
const FELL = `
 float hz(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
 float rz(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z); }
 vec3 fellfarbe(){ vec3 p=vR; vec3 c=mix(vC1,vC2,smoothstep(.53,.50,p.y+(rz(p*9.)-.5)*.07)); c=mix(c,vC1*.62,smoothstep(.06,.0,abs(p.y-1.12+(p.x-.2)*-.1))*step(p.x,.45)*.5);
  if(vT<.5||vT>5.5){ float str=rz(vec3(p.x*26.+p.y*9.,p.y*11.,p.z*26.))*.6+rz(vec3(p.x*70.+p.y*24.,p.y*22.,p.z*70.))*.4; c*=.93+.14*str; if(p.x>.5) c=mix(c,vC2*1.04,smoothstep(.885,.9,p.x+(p.y-1.)*.35)); if(vT>5.5) c*=.7; }
  else if(vT<2.5) c=vec3(.045,.038,.04); else c=vec3(.03,.02,.02); return c; }`;
function stoff(kn) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, envMapIntensity: 0.45 });
  m.onBeforeCompile = (s) => { s.uniforms.kn = kn;
    s.vertexShader = s.vertexShader.replace('void main() {', SKIN + ' varying vec3 vR,vC1,vC2; varying vec4 vM; varying float vT; void main() { mat4 HM=haut(); vR=position; vC1=f1; vC2=f2; vM=fm; vT=teil;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=mat3(HM)*normal;').replace('#include <begin_vertex>', 'vec3 transformed=(HM*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vR,vC1,vC2; varying vec4 vM; varying float vT;' + FELL + ' void main() {').replace('#include <color_fragment>', 'diffuseColor.rgb=fellfarbe();').replace('#include <emissivemap_fragment>', 'if(vT>3.5&&vT<4.5) totalEmissiveRadiance+=vec3(.28,.17,.02);'); };
  m.customProgramCacheKey = () => 'elch'; return m;
}
// dicke Tusche-Kontur wie bei den Strichfiguren: dieselbe Haut, nach aussen geschoben, nur Rueckseiten
export const KONTUR = { a: 0.0085, b: 0.0022 };
const schub = `vec4 kmv=modelViewMatrix*vec4(transformed,1.); kmv.xyz+=normalize(normalMatrix*kn3)*(${KONTUR.a}+${KONTUR.b}*-kmv.z);`;
const tuscheStoff = (kn) => { const m = new THREE.MeshBasicMaterial({ color: 0x1d1017, side: THREE.BackSide }); m.onBeforeCompile = (s) => { if (kn) s.uniforms.kn = kn;
  s.vertexShader = s.vertexShader.replace('void main() {', (kn ? SKIN : '') + ' void main() { ' + (kn ? 'mat4 HM=haut(); vec3 kn3=mat3(HM)*normal;' : 'vec3 kn3=normal;')).replace('#include <begin_vertex>', kn ? 'vec3 transformed=(HM*vec4(position,1.)).xyz;' : 'vec3 transformed=position;').replace('#include <project_vertex>', schub + ' vec4 mvPosition=kmv; gl_Position=projectionMatrix*mvPosition;'); }; m.customProgramCacheKey = () => 'elchkontur' + !!kn; return m; };
const umriss = (g) => { const q = g.clone(); q.deleteAttribute('uv'); q.deleteAttribute('normal'); const w = mergeVertices(q, 1e-4); w.computeVertexNormals(); const m = new THREE.Mesh(w, (umriss.m ??= tuscheStoff(null))); m.userData.kind = 'noink'; m.castShadow = false; return m; };
const tiefe = (kn) => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = (s) => { s.uniforms.kn = kn; s.vertexShader = s.vertexShader.replace('void main() {', SKIN + ' void main() { mat4 HM=haut();').replace('#include <begin_vertex>', 'vec3 transformed=(HM*vec4(position,1.)).xyz;'); }; m.customProgramCacheKey = () => 'elchtiefe'; return m; };
const kennung = (kn, id) => new THREE.ShaderMaterial({ uniforms: { kn, id: { value: id } }, vertexShader: SKIN + ' uniform float id; varying vec3 vN; varying float vZ; flat varying float vK; void main(){ mat4 HM=haut(); float t=teil; vK=id+float(gl_InstanceID)*9.+((t>.5&&t<5.5)?t:0.); vec4 mv=modelViewMatrix*(HM*vec4(position,1.)); vN=normalize(normalMatrix*(mat3(HM)*normal)); vZ=-mv.z; gl_Position=projectionMatrix*mv; }', fragmentShader: 'varying vec3 vN; varying float vZ; flat varying float vK; void main(){ vec3 n=normalize(vN); gl_FragColor=vec4(n.xy*.8,vK,vZ); }' });

// Fellfarben: [Grund, Zweitfarbe, Muster 0 schlicht, 1 Schwarzhals, 2 gescheckt, 3 Gesichtsstreifen]
export const FELLE = [[0x8a5330, 0xd9c6ae, 0], [0x9a5f34, 0xf2e6d2, 3], [0xf4ece0, 0x3a2c28, 1], [0xefe4d2, 0x8a5230, 2], [0x4a3a36, 0xd8c8b4, 3], [0xc08a52, 0xf2e2c6, 0], [0x3a3234, 0xf0e8dc, 2], [0xd8c2a0, 0x6a4630, 1], [0xfaf4ea, 0xe8dcc8, 0], [0x7a7074, 0xe6ded6, 3]];

// ---------- Skelett rechnen ----------
const DZ = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return new M4().set(c, -s, 0, x - c * x + s * y, s, c, 0, y - s * x - c * y, 0, 0, 1, 0, 0, 0, 0, 1); }; // Drehung um z im Punkt (x, y)
const DY = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); return new M4().set(c, 0, s, x - c * x - s * z, 0, 1, 0, 0, -s, 0, c, z + s * x - c * z, 0, 0, 0, 1); };
const DX = (y, z, a) => { const c = Math.cos(a), s = Math.sin(a); return new M4().set(1, 0, 0, 0, 0, c, -s, y - c * y + s * z, 0, s, c, z - s * y - c * z, 0, 0, 0, 1); };
// Gangarten: Anteil am Boden, Versatz je Bein (vl, vr, hl, hr), Hub, Schrittlaenge (Koerpermass 1)
export const GANG = { geht: { auf: 0.62, ph: [0.25, 0.75, 0, 0.5], hub: 0.12, lang: 1.0 }, trabt: { auf: 0.45, ph: [0, 0.5, 0.5, 0], hub: 0.17, lang: 1.6 }, rennt: { auf: 0.32, ph: [0.5, 0.62, 0, 0.12], hub: 0.25, lang: 2.3 } };
const ein = (a) => a - Math.floor(a);
class Herde {
  constructor(n = 60, { nah = 26, hoehe = () => 0, schatten = true, ab = 9 } = {}) {
    this.g = new THREE.Group(); this.hoehe = hoehe; this.ab = ab; this.stufen = [[n, true]].map(([z, fein]) => {
      const D = new Float32Array(48 * z * 4), tx = new THREE.DataTexture(D, 48, z, THREE.RGBAFormat, THREE.FloatType); tx.needsUpdate = true; const kn = { value: tx }, geo = elchGeo(), a = (k, s) => { const q = new THREE.InstancedBufferAttribute(new Float32Array(z * s), s); geo.setAttribute(k, q); return q; }, f1 = a('f1', 3), f2 = a('f2', 3), fm = a('fm', 4);
      const I = new THREE.InstancedMesh(geo, stoff(kn), z), E = new M4(); for (let i = 0; i < z; i++) I.setMatrixAt(i, E); I.frustumCulled = false; I.castShadow = schatten; I.receiveShadow = true; I.customDepthMaterial = tiefe(kn); I.userData.kind = 'figure'; I.userData.idm = kennung(kn, 26000); this.g.add(I); const U = new THREE.InstancedMesh(geo, tuscheStoff(kn), z); for (let i = 0; i < z; i++) U.setMatrixAt(i, E); U.frustumCulled = false; U.userData.kind = 'noink'; this.g.add(U); return { z, D, tx, I, U, f1, f2, fm }; });
  }
  // eine Pose -> 16 Matrizen. Felder: x, z, y (Zuschlag), r (0 = Blick nach +x, wie Autos), s Groesse, gang, weg (m), fress 0..1 (Kopf am Boden), kopf (rad, + = hoch), dreh (Kopf zur Seite), nick, kau 0..1 (Zeit), ohr, maul 0..1, schwanz, sprung {u} usw.
  knochen(p, t = 0) {
    const s = p.s ?? 1, gr = p.ground ?? this.hoehe(p.x, p.z), ga = GANG[p.gang], f = p.fress || 0, W = new M4().makeTranslation(p.x, gr + (p.y || 0), p.z).multiply(new M4().makeRotationY(p.r || 0)).multiply(new M4().makeScale(s, s, s)), c = Math.cos(p.r || 0), sn = Math.sin(p.r || 0), sd = p.saat ?? 0;
    let ph = 0, hub = 0, nick = p.nick || 0; if (ga) { ph = ein((p.weg || 0) / (ga.lang * s)); hub = p.gang === 'rennt' ? 0.05 * Math.sin((ph + 0.05) * 6.283) : 0.012 * Math.cos(ph * 12.566); if (p.gang === 'rennt') nick += 0.13 * Math.sin((ph - 0.18) * 6.283); else nick += 0.014 * Math.sin(ph * 12.566 + 1); }
    // Gelaende: Rumpf neigt sich mit dem Hang
    if (p.hang !== false && !p.y) { const a = this.hoehe(p.x + c * 0.35 * s, p.z - sn * 0.35 * s), b = this.hoehe(p.x - c * 0.35 * s, p.z + sn * 0.35 * s); nick += Math.atan2(a - b, 0.7 * s) * 0.85; }
    const atem = 0.004 * Math.sin(t * 2.4 + sd * 5), senk = -0.03 * f + hub + atem + (p.senk || 0), roll = ga && p.gang === 'geht' ? 0.025 * Math.sin(ph * 6.283) : 0, R = new M4().makeTranslation(0, senk, 0).multiply(DZ(0, 0.8, nick)).multiply(DX(0.85, 0, roll)), Br = R.clone().multiply(DZ(...G.brust.slice(0, 2), -0.13 * f)), L = Array(16); L[RU] = R; L[BR] = Br;
    const gehn = ga ? (p.gang === 'rennt' ? 0.1 : 0.05) * Math.sin(ph * 12.566 + 0.6) : 0, hw = -2.0 * f + (p.kopf || 0) * 0.55 + gehn * (1 - f) + 0.02 * Math.sin(t * 1.1 + sd * 3), kw = 1.32 * f + (p.kopf || 0) * 0.55 - gehn * 0.8 * (1 - f), d = p.dreh || 0;
    const Ha = Br.clone().multiply(DZ(...G.hals.slice(0, 2), hw)).multiply(DY(G.hals[0], 0, d * 0.45)), Ko = Ha.clone().multiply(DZ(...G.kopf.slice(0, 2), kw)).multiply(DY(G.kopf[0], 0, d * 0.55)).multiply(DX(G.kopf[1], 0, p.neig || 0)); L[HA] = Ha; L[KO] = Ko;
    const k = p.kau || 0, kp = t * 11 + sd * 7, mo = Math.max(p.maul || 0, k * (0.35 + 0.35 * Math.sin(kp))); L[KI] = Ko.clone().multiply(DZ(...G.kiefer.slice(0, 2), -0.42 * mo)).multiply(DY(G.kiefer[0], 0, 0.14 * k * Math.cos(kp)));
    const zuck = (q) => 0.5 * Math.max(0, Math.sin(t * 1.3 + sd * 9 + q)) ** 24 * Math.sin(t * 30), oh = p.ohr || 0; L[OL] = Ko.clone().multiply(DX(1.25, -0.06, -oh * 0.6 + zuck(0) + gehn)).multiply(DY(0.6, -0.06, oh * 0.5)); L[OR] = Ko.clone().multiply(DX(1.25, 0.06, oh * 0.6 - zuck(2) - gehn)).multiply(DY(0.6, 0.06, -oh * 0.5));
    L[SW] = R.clone().multiply(DX(0.96, 0, (p.schwanz ?? 0.5) * 0.9 * Math.sin(t * 13 + sd * 11) * (0.25 + 0.75 * Math.max(0, Math.sin(t * 0.9 + sd * 4)))));
    BEIN.forEach(([hx, hy, kx, ky, fx0, fy0], i) => {
      let fx = fx0 + 0.0, fy = 0, flach = 0; const vorn = i < 2, B = vorn ? Br : R;
      if (ga) { const q = ein(ph + ga.ph[i]), l = ga.lang; if (q < ga.auf) fx = fx0 + l * (ga.auf / 2 - q); else { const u = (q - ga.auf) / (1 - ga.auf), w = u * u * (3 - 2 * u); fx = fx0 - (l * ga.auf) / 2 + l * ga.auf * w; fy = ga.hub * Math.sin(Math.PI * Math.min(1, u * 1.05)) * (1 - 0.25 * u); flach = -Math.sin(Math.PI * u) * 0.9; } }
      if (p.bein?.[i]) { fx = fx0 + p.bein[i][0]; fy = p.bein[i][1]; flach = p.bein[i][2] || 0; } else if (f && vorn) fx += (i ? 0.1 : -0.07) * f;
      if (!p.y && p.hang !== false) { const lz = BEIN[i][6] * BZ * s, wx = p.x + c * fx * s + sn * lz, wz = p.z - sn * fx * s + c * lz; fy += (this.hoehe(wx, wz) - gr) / s; }
      const F = new V(fx, fy, 0).applyMatrix4(B.clone().invert()), l1 = Math.hypot(kx - hx, ky - hy), l2 = Math.hypot(fx0 - kx, fy0 - ky), dx = F.x - hx, dy = F.y - hy, D = Math.min(l1 + l2 - 0.0015, Math.max(0.12, Math.hypot(dx, dy))), a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))), w1 = Math.atan2(dy, dx) + (vorn ? a : -a), kx1 = hx + Math.cos(w1) * l1, ky1 = hy + Math.sin(w1) * l1, e = Math.hypot(dx, dy) || 1, zx = hx + (dx / e) * D, zy = hy + (dy / e) * D, w2 = Math.atan2(zy - ky1, zx - kx1);
      L[8 + 2 * i] = B.clone().multiply(DZ(hx, hy, w1 - Math.atan2(ky - hy, kx - hx))); L[9 + 2 * i] = B.clone().multiply(new M4().makeTranslation(kx1 - kx, ky1 - ky, 0)).multiply(DZ(kx, ky, w2 - Math.atan2(fy0 - ky, fx0 - kx)));
    });
    return L.map((m) => W.clone().multiply(m));
  }
  zeige(P, cam, t) {
    const c = cam.getWorldPosition(new V()), S = this.stufen, Q = P.map((p) => [Math.hypot(p.x - c.x, p.z - c.z, (this.hoehe(p.x, p.z) + 0.6 - c.y)), p]).sort((a, b) => a[0] - b[0]), n = [0, 0], C = new THREE.Color(); this.kopf = new Map();
    for (const [d, p] of Q) {
      const j = 0, s = S[0]; if (n[j] >= s.z) continue; const i = n[j]++, L = this.knochen(p, t); if (p.name) this.kopf.set(p.name, L[KO]);
      L.forEach((m, k) => { const e = m.elements, o = (i * 48 + k * 3) * 4; for (let r = 0; r < 3; r++) { s.D[o + r * 4] = e[r]; s.D[o + r * 4 + 1] = e[4 + r]; s.D[o + r * 4 + 2] = e[8 + r]; s.D[o + r * 4 + 3] = e[12 + r]; } });
      const F = FELLE[(p.fell ?? 0) % FELLE.length]; C.set(F[0]); s.f1.setXYZ(i, C.r, C.g, C.b); C.set(F[1]); s.f2.setXYZ(i, C.r, C.g, C.b); s.fm.setXYZW(i, F[2], ein((p.saat ?? i) * 0.618), 0, 0);
    }
    S.forEach((s, j) => { s.I.count = s.U.count = n[j]; s.I.visible = s.U.visible = n[j] > 0; s.tx.needsUpdate = true; s.f1.needsUpdate = s.f2.needsUpdate = s.fm.needsUpdate = true; });
  }
  // Weltpunkt am Kopf einer benannten Ziege (Ruhekoordinaten, z. B. Hoerner [0.47, 1.1, 0])
  punkt(name, q) { return new V(...q).applyMatrix4(this.kopf.get(name)); }
}

// ---------- Elch: dazu Schaufeln, bewegliche Augen, Lider, Brauen, Maul ----------
// Schaufel waechst aus einem dicken Stiel (Rosenstock), der im Schaedel steckt
const schaufel = () => { const P = [[-0.02, -0.03], [0.06, -0.034], [0.12, -0.02], [0.165, -0.06], [0.195, -0.062], [0.19, 0.0], [0.245, -0.02], [0.275, -0.01], [0.255, 0.045], [0.32, 0.055], [0.335, 0.085], [0.285, 0.115], [0.33, 0.16], [0.325, 0.19], [0.265, 0.175], [0.28, 0.24], [0.26, 0.26], [0.215, 0.21], [0.2, 0.265], [0.175, 0.27], [0.155, 0.19], [0.1, 0.115], [0.05, 0.06], [-0.02, 0.05]], K = new THREE.CatmullRomCurve3(P.map((p) => new V(p[0], p[1], 0)), true, 'catmullrom', 0.35), s = new THREE.Shape(K.getPoints(110).slice(0, -1).map((p) => new THREE.Vector2(p.x, p.y))); const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.013, bevelSegments: 4 }); return g; };
export class Elch extends Herde {
  constructor({ s = 1.95, hoehe = () => 0 } = {}) {
    super(1, { hoehe }); this.s = s; const K = (this.kg = new THREE.Group()); K.matrixAutoUpdate = false; this.g.add(K); const S = THREE.MeshStandardMaterial, horn = new S({ color: 0xf0cc90, roughness: 0.8, emissive: 0x6b4c22 }), weiss = new S({ color: 0xffffff, roughness: 0.25, emissive: 0x777777 }), dunkel = new S({ color: 0x120c0e, roughness: 0.25 }), fell = new S({ color: 0x74431f, roughness: 0.95 }), fellH = new S({ color: 0x8a5330, roughness: 0.95 }), rosa = new S({ color: 0xe0616a, roughness: 0.8 }), tusche = new S({ color: 0x1d1017, roughness: 1 });
    const N = (g, m, id = newId(), rand = false) => { const q = new THREE.Mesh(g, m); q.castShadow = true; q.userData.oid = id; if (rand) q.add(umriss(g)); return q; }; this.A = [-1, 1].map((s) => {
      const hid = newId(), h = N(schaufel(), horn, hid, true); h.scale.set(1.25, 1.25, 1.25); const hg = new THREE.Group(); hg.position.set(0.572, 1.285, s * 0.062); hg.rotation.set(0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0, 'YXZ'); hg.rotation.x = -0.62; h.userData.soft = true; if (s < 0) h.scale.z = -1.25; hg.add(h); K.add(hg);
      // Stiel: vom Schaedel bis in die Schaufel, unten breit
      const st = N(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V(0.6, 1.2, s * 0.03), new V(0.585, 1.28, s * 0.045), new V(0.572, 1.3, s * 0.15)), 14, 0.034, 14).scale(1, 1, 1), horn, hid, true), ro = N(new THREE.TorusGeometry(0.036, 0.016, 10, 20).rotateX(Math.PI / 2 - s * 0.75), horn, newId(), true); st.userData.soft = ro.userData.soft = true; ro.position.set(0.59, 1.268, s * 0.056); K.add(st, ro);
      // grosse Kulleraugen oben auf dem Kopf, dicht beieinander
      const au = new THREE.Group(); au.position.set(0.745, 1.232, s * 0.068); au.rotation.y = s * -0.42; au.scale.setScalar(1.5); const ball = N(new THREE.SphereGeometry(0.047, 24, 18), weiss, newId(), true), pu = N(new THREE.SphereGeometry(0.0205, 16, 12).scale(0.45, 1.15, 1), dunkel), gl = N(new THREE.SphereGeometry(0.0065, 8, 6), weiss), li = N(new THREE.SphereGeometry(0.0515, 24, 12, 0, 6.2832, 0, Math.PI / 2), fell), lu = N(new THREE.SphereGeometry(0.051, 24, 12, 0, 6.2832, 0, Math.PI / 2).rotateX(Math.PI), fell), br = N(new THREE.CapsuleGeometry(0.0125, 0.07, 6, 12).rotateX(Math.PI / 2), tusche); au.add(ball, pu, gl, li, lu, br); K.add(au);
      const nl = N(new THREE.SphereGeometry(1, 14, 10).scale(0.016, 0.024, 0.017), dunkel); nl.position.set(1.068, 1.02, s * 0.037); nl.rotation.z = -0.5; K.add(nl); return { s, au, pu, gl, li, lu, br, hg }; });
    // Mund: Strich quer ueber die Schnauze (Winkel je nach Laune), dazu die runde Schnute
    this.strich = N(new THREE.BufferGeometry(), tusche); this.strich.castShadow = false; K.add(this.strich); this.mund = N(new THREE.SphereGeometry(1, 18, 12), dunkel); this.zunge = N(new THREE.SphereGeometry(1, 14, 10), rosa); K.add(this.mund, this.zunge); this.laune = null;
  }
  // gesicht: { lid 0..1 (zu), boese -1..1 (Brauen), hoch 0..1, blick [seitlich, hoch], o 0..1 (Schnute), laune -1 Schmollmund .. 1 Grinsen }
  zeige(p, cam, t, { lid = 0.15, unten = 0, boese = 0, hoch = 0, blick = [0, 0], o = 0, laune = -boese } = {}) {
    super.zeige([{ name: 'e', s: this.s, schwanz: 0.6, ...p }], cam, t); this.kg.matrix.copy(this.kopf.get('e')); this.kg.matrixWorldNeedsUpdate = true; const bl = Math.max(0, Math.sin(t * 1.7 + 1)) ** 60;
    for (const a of this.A) { const q = Math.min(1, lid + bl), y = blick[0] + a.s * 0.12, h = blick[1], d = new V(Math.cos(h) * Math.cos(y), Math.sin(h), -Math.sin(y) * Math.cos(h)); a.pu.position.copy(d).multiplyScalar(0.04); a.pu.rotation.set(0, y, h); a.gl.position.copy(d).multiplyScalar(0.05).add(new V(0, 0.012, 0.007)); a.li.rotation.set(a.s * boese * 0.3, 0, 0.75 - q * 1.05); a.lu.rotation.z = 0.75 * -1 + unten * 0.8 + q * 0.2; a.br.position.set(0.034, 0.06 + 0.026 * hoch - 0.01 * boese, 0); a.br.rotation.set(a.s * -0.5 * boese + a.s * 0.25 * hoch, 0, 0); }
    const la = Math.round(Math.max(-1, Math.min(1, laune)) * 20) / 20; if (la !== this.laune) { this.laune = la; const P = []; for (let i = -6; i <= 6; i++) { const u = i / 6, w = u * 1.25; P.push(new V(1.0 + 0.052 * Math.cos(w) - 0.005, 0.925 + 0.034 * la * u * u - 0.008 * la, 0.083 * Math.sin(w))); } this.strich.geometry.dispose(); this.strich.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 30, 0.0065, 8); }
    this.strich.visible = o <= 0.02; this.mund.visible = this.zunge.visible = o > 0.02; this.mund.position.set(1.026, 0.912, 0); this.mund.scale.set(0.026, 0.045 * o + 0.006, 0.042 * o + 0.012); this.zunge.position.set(1.036, 0.912 - 0.026 * o, 0); this.zunge.scale.set(0.02, 0.018 * o, 0.024 * o); return this;
  }
}
