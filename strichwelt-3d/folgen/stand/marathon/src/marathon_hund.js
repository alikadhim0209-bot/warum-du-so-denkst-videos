// Folge "marathon": grosse, alberne Hunde (Umbau der Ziege aus stand/ziegen). Eigenes Skelett (16 Knochen, Beine ueber Zielpunkte), eine Geometrie, beliebig viele Tiere in einem Zug (Knochen liegen in einer Textur).
//   const H = new Herde(200);  scene.add(H.g);  H.zeige([{ x, z, r, gang: 'geht', weg, fress, kau, fell, ... }], cam, t)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './engine.js';
const V = THREE.Vector3, M4 = THREE.Matrix4;
const RU = 0, HA = 1, KO = 2, KI = 3, OL = 4, OR = 5, SW = 6, BR = 7; // 8..15 Beine: vl, vr, hl, hr je oben/unten
// Gelenke in Ruhe (Blick nach +x, links = -z)
const G = { rumpf: [0, 0.58, 0], brust: [0.0, 0.46, 0], hals: [0.32, 0.5, 0], kopf: [0.5, 0.67, 0], kiefer: [0.5725, 0.612, 0], schwanz: [-0.45, 0.58, 0] };
const BEIN = [[0.27, 0.36, 0.28, 0.1944, 0.285, 0, -1], [0.27, 0.36, 0.28, 0.1944, 0.285, 0, 1], [-0.27, 0.3888, -0.4, 0.1872, -0.335, 0, -1], [-0.27, 0.3888, -0.4, 0.1872, -0.335, 0, 1]], BZ = 0.105;
const TEIL = { fell: 0, horn: 1, huf: 2, rosa: 3, weiss: 4, schwarz: 5, bart: 6, ohr: 7 };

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
function ziegenGeo(fein) {
  const n = fein ? 16 : 7, L = [], nb = fein ? 10 : 5;
  const ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  // Rumpf: hinten Rumpf-, vorn Brustknochen
  let R = [[-0.475, 0.665, 0, 0.03, 0.03], [-0.455, 0.66, 0, 0.105, 0.08], [-0.41, 0.648, 0, 0.155, 0.118], [-0.33, 0.628, 0, 0.178, 0.142], [-0.2, 0.605, 0, 0.192, 0.165], [-0.06, 0.585, 0, 0.212, 0.184], [0.08, 0.588, 0, 0.21, 0.178], [0.2, 0.605, 0, 0.198, 0.158], [0.3, 0.625, 0, 0.172, 0.134], [0.37, 0.64, 0, 0.125, 0.1], [0.41, 0.645, 0, 0.05, 0.045]]; if (!fein) R = R.filter((_, i) => i % 2 === 0 || i === 1);
  L.push(schlauch(R, n, (i, p) => [BR, RU, ss(-0.15, 0.15, p[0])], TEIL.fell, { rau: fein ? 0.035 : 0, seed: 4 }));
  // Hals
  let N = [[0.2, 0.6, 0, 0.17, 0.125], [0.28, 0.65, 0, 0.158, 0.125], [0.36, 0.7, 0, 0.142, 0.118], [0.43, 0.75, 0, 0.125, 0.11], [0.48, 0.79, 0, 0.11, 0.1], [0.52, 0.82, 0, 0.06, 0.06]]; if (!fein) N = N.filter((_, i) => i !== 2 && i !== 4);
  L.push(schlauch(N, n, (i, p) => (p[1] < 0.72 ? [HA, BR, ss(0.6, 0.71, p[1])] : [KO, HA, ss(0.73, 0.83, p[1])]), TEIL.fell, { rau: fein ? 0.03 : 0, seed: 9 }));
  // Kopf mit Schnauze, Kiefer
  let K = [[0.455, 1.02, 0, 0.03, 0.03], [0.475, 1.018, 0, 0.062, 0.056], [0.52, 1.005, 0, 0.08, 0.07], [0.57, 0.985, 0, 0.078, 0.066], [0.63, 0.955, 0, 0.062, 0.058], [0.69, 0.925, 0, 0.06, 0.06], [0.74, 0.91, 0, 0.06, 0.062], [0.775, 0.9, 0, 0.05, 0.054], [0.792, 0.878, 0, 0.014, 0.02]]; if (!fein) K = K.filter((_, i) => [1, 2, 4, 6, 8].includes(i));
  L.push(schlauch(K, n, () => [KO, KO, 1], TEIL.fell));
  let J = [[0.545, 0.93, 0, 0.02, 0.03], [0.575, 0.915, 0, 0.036, 0.046], [0.64, 0.887, 0, 0.028, 0.038], [0.7, 0.861, 0, 0.022, 0.032], [0.738, 0.846, 0, 0.019, 0.028], [0.752, 0.84, 0, 0.008, 0.012]]; if (!fein) J = [J[1], J[3], J[5]];
  L.push(schlauch(J, nb, () => [KI, KI, 1], TEIL.fell));
  // Zunge
  L.push(schlauch([[0.66, 0.885, 0.012, 0.008, 0.026], [0.72, 0.865, 0.02, 0.008, 0.03], [0.75, 0.82, 0.03, 0.008, 0.032], [0.745, 0.765, 0.035, 0.007, 0.028], [0.735, 0.735, 0.035, 0.002, 0.008]], fein ? 7 : 3, () => [KI, KI, 1], TEIL.rosa));
  // Hoerner (nach hinten gebogen, geringelt), Ohren, Augen, Nase
  for (const s of [-1, 1]) {
    const O = [[0.5, 1.055, s * 0.045, 0.012, 0.02], [0.49, 1.06, s * 0.085, 0.014, 0.05], [0.485, 1.01, s * 0.118, 0.013, 0.062], [0.485, 0.93, s * 0.128, 0.012, 0.066], [0.49, 0.865, s * 0.122, 0.009, 0.045], [0.492, 0.835, s * 0.118, 0.002, 0.008]]; L.push(schlauch(O.map(([x, y, z, a, b]) => [x, y, z, a, b]), fein ? 8 : 4, () => [s < 0 ? OL : OR, KO, 1], TEIL.ohr));
    L.push(fest(new THREE.SphereGeometry(0.034, fein ? 14 : 6, fein ? 10 : 4).scale(1, 1, 0.8).translate(0.588, 1.032, s * 0.045), KO, TEIL.weiss));
    L.push(fest(new THREE.SphereGeometry(1, fein ? 12 : 6, fein ? 8 : 4).scale(0.015, 0.017, 0.007).rotateY(s * -0.35).translate(0.604, 1.033, s * 0.0685), KO, TEIL.schwarz));
    if (fein) { L.push(schlauch([[0.56, 1.036, s * 0.056, 0.004, 0.006], [0.586, 1.046, s * 0.064, 0.008, 0.016], [0.614, 1.034, s * 0.06, 0.004, 0.006]], 6, () => [KO, KO, 1], TEIL.fell)); L.push(fest(new THREE.SphereGeometry(0.008, 8, 6).scale(1, 0.7, 1).translate(0.772, 0.892, s * 0.02), KO, TEIL.schwarz)); }
  }
  L.push(fest(new THREE.SphereGeometry(0.034, fein ? 12 : 6, fein ? 9 : 5).scale(0.9, 0.85, 1.15).translate(0.785, 0.9, 0), KO, TEIL.schwarz));
  // Schwanz
  L.push(schlauch([[-0.43, 0.7, 0, 0.032, 0.03], [-0.52, 0.76, 0, 0.034, 0.032], [-0.6, 0.85, 0, 0.034, 0.032], [-0.64, 0.96, 0, 0.032, 0.03], [-0.625, 1.06, 0, 0.022, 0.02], [-0.6, 1.1, 0, 0.004, 0.004]], fein ? 7 : 4, () => [SW, RU, 1], TEIL.fell));
  // Beine
  BEIN.forEach((b, k) => {
    const z = b[6] * BZ, o = 8 + k * 2, hi = k > 1, kn = (i, p) => (p[1] > 0.5 ? [o, hi ? RU : BR, 0.6] : [o + 1, o, 1 - ss(b[3] - 0.05, b[3] + 0.05, p[1])]);
    let P = hi ? [[-0.24, 0.66, z * 0.8, 0.09, 0.03], [-0.26, 0.6, z, 0.12, 0.055], [-0.29, 0.5, z, 0.108, 0.058], [-0.335, 0.39, z, 0.07, 0.046], [-0.38, 0.305, z, 0.045, 0.036], [-0.4, 0.26, z, 0.038, 0.032], [-0.388, 0.21, z, 0.029, 0.027], [-0.365, 0.13, z, 0.023, 0.023], [-0.345, 0.07, z, 0.028, 0.027], [-0.338, 0.04, z, 0.029, 0.028]]
      : [[0.23, 0.63, z * 0.8, 0.07, 0.025], [0.25, 0.56, z, 0.085, 0.048], [0.268, 0.47, z, 0.066, 0.046], [0.278, 0.37, z, 0.044, 0.037], [0.28, 0.3, z, 0.036, 0.033], [0.28, 0.265, z, 0.037, 0.034], [0.28, 0.21, z, 0.027, 0.026], [0.28, 0.13, z, 0.022, 0.022], [0.282, 0.07, z, 0.028, 0.027], [0.285, 0.04, z, 0.029, 0.028]];
    P = P.map((q) => [q[0], q[1], q[2], q[3] * 1.3, q[4] * 1.45]); if (!fein) P = P.filter((_, i) => [1, 3, 5, 7, 9].includes(i)); L.push(schlauch(P, nb, kn, TEIL.fell));
    const fx = b[4]; for (const q of fein ? [-1, 1] : [0]) L.push(schlauch([[fx - 0.002, 0.06, z + q * 0.012, 0.03, fein ? 0.02 : 0.03], [fx + 0.012, 0.03, z + q * 0.016, 0.046, fein ? 0.024 : 0.036], [fx + 0.018, 0.0, z + q * 0.017, 0.05, fein ? 0.025 : 0.038]], fein ? 7 : 4, () => [o + 1, o + 1, 1], TEIL.fell));
  });
  // Zottel an Bauch, Brust und Schenkel brechen den Umriss auf
  if (fein) { const Z = rng(31); for (let i = 0; i < 0; i++) { const s = i % 2 ? 1 : -1, x = -0.3 + 0.44 * Z(), w = 0.5 + Z() * 0.75, y0 = 0.6 - Math.cos(w) * 0.2, z0 = s * Math.sin(w) * 0.155, l = 0.03 + Z() * 0.035; L.push(schlauch([[x + 0.01, y0 + 0.035, z0 * 0.93, 0.014, 0.036], [x, y0, z0 * 1.02, 0.012, 0.03], [x - 0.018, y0 - l, z0 * 1.02, 0.001, 0.002]], 4, () => (x > 0 ? [BR, BR, 1] : [RU, RU, 1]), TEIL.fell)); } }
  // Umbau zum Hund: kurzer Hals, grosser Kopf (1.5), kurze dicke Beine, tiefer Rumpf
  for (const g of L) { const a = g.attributes.position, k = g.attributes.bk.getX(0), oh = k === OL || k === OR; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); if (k >= 8) a.setXYZ(i, x, y * 0.72, z); else if (k >= 2 && k <= 5) a.setXYZ(i, 0.5 + 1.5 * (x - 0.52) * (oh ? 1.15 : 1), 0.67 + 1.5 * (y - 0.985) * (oh && y < 1.02 ? 1.2 : 1), z * 1.72); else a.setXYZ(i, x, y - 0.14, z * 1.08); } g.computeVertexNormals(); }
  return mergeGeometries(L);
}

// ---------- Werkstoff ----------
const SKIN = `attribute vec2 bk; attribute float bw; attribute float teil; attribute vec3 f1, f2; attribute vec4 fm; uniform sampler2D kn;
mat4 kno(float b){ ivec2 p=ivec2(int(b+.5)*3, gl_InstanceID); vec4 a=texelFetch(kn,p,0), c=texelFetch(kn,p+ivec2(1,0),0), d=texelFetch(kn,p+ivec2(2,0),0); return transpose(mat4(a,c,d,vec4(0.,0.,0.,1.))); }
mat4 haut(){ return kno(bk.x)*bw+kno(bk.y)*(1.-bw); }`;
const FELL = `
 float hz(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
 float rz(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z); }
 vec3 fellfarbe(){ vec3 p=vR; float s=vM.y*17.; vec3 c=vC1; float w=(rz(p*9.+s)-.5)*.12;
  if(vT<.5||vT>5.5){ bool oh=vT>6.5;
   if(vM.x>.5&&vM.x<1.5) c=mix(vC1,vC2,smoothstep(.13,.15,p.x+w+ (p.y-.6)*.25));            // vorn andere Farbe (Schwarzhals)
   else if(vM.x<2.5&&vM.x>1.5) c=mix(vC1,vC2,smoothstep(.5,.53,rz(p*vec3(4.2,4.2,5.)+s)+w*.4)); // gescheckt
   else if(vM.x>2.5){ float st=smoothstep(.016,.01,abs(abs(p.z)-.034)-.002)*step(.57,p.x)*step(.9,p.y); c=mix(c,vC2,max(st,smoothstep(.33,.3,p.y+w*.3))); c=mix(c,vC2,step(.7,p.x)*step(.8,p.y)); } // Gesichtsstreifen und helle Beine
   else c=mix(c,vC2,smoothstep(.36,.28,p.y+w)*smoothstep(.12,.25,p.y)*.7);
   float str=rz(vec3(p.x*26.+p.y*9.,p.y*11.,p.z*26.)+s)*.6+rz(vec3(p.x*70.+p.y*24.,p.y*22.,p.z*70.))*.4; c*=.74+.5*str; c*=mix(.74,1.06,max(smoothstep(.2,.56,p.y),1.-smoothstep(.16,.3,p.y)));
   if(oh) c=vC1*.55; }
  else if(vT<1.5) c=vec3(.33,.27,.21)*(.7+.6*rz(p*60.)); else if(vT<2.5) c=vec3(.045,.038,.04); else if(vT<3.5) c=vec3(.72,.34,.32); else if(vT<4.5) c=vec3(.95,.68,.16); else c=vec3(.012); return c; }`;
function stoff(kn) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, envMapIntensity: 0.45 });
  m.onBeforeCompile = (s) => { s.uniforms.kn = kn;
    s.vertexShader = s.vertexShader.replace('void main() {', SKIN + ' varying vec3 vR,vC1,vC2; varying vec4 vM; varying float vT; void main() { mat4 HM=haut(); vR=position; vC1=f1; vC2=f2; vM=fm; vT=teil;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=mat3(HM)*normal;').replace('#include <begin_vertex>', 'vec3 transformed=(HM*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vR,vC1,vC2; varying vec4 vM; varying float vT;' + FELL + ' void main() {').replace('#include <color_fragment>', 'diffuseColor.rgb=fellfarbe();').replace('#include <emissivemap_fragment>', 'if(vT>3.5&&vT<4.5) totalEmissiveRadiance+=vec3(.28,.17,.02);'); };
  m.customProgramCacheKey = () => 'marathonhund'; return m;
}
const tiefe = (kn) => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = (s) => { s.uniforms.kn = kn; s.vertexShader = s.vertexShader.replace('void main() {', SKIN + ' void main() { mat4 HM=haut();').replace('#include <begin_vertex>', 'vec3 transformed=(HM*vec4(position,1.)).xyz;'); }; m.customProgramCacheKey = () => 'marathonhundtiefe'; return m; };
const kennung = (kn, id) => new THREE.ShaderMaterial({ uniforms: { kn, id: { value: id } }, vertexShader: SKIN + ' uniform float id; varying vec3 vN; varying float vZ; flat varying float vK; void main(){ mat4 HM=haut(); float t=teil; vK=id+float(gl_InstanceID)*9.+((t>.5&&t<5.5)||t>6.5?t:0.); vec4 mv=modelViewMatrix*(HM*vec4(position,1.)); vN=normalize(normalMatrix*(mat3(HM)*normal)); vZ=-mv.z; gl_Position=projectionMatrix*mv; }', fragmentShader: 'varying vec3 vN; varying float vZ; flat varying float vK; void main(){ vec3 n=normalize(vN); gl_FragColor=vec4(n.xy*.8,vK,vZ); }' });

// Fellfarben: [Grund, Zweitfarbe, Muster 0 schlicht, 1 Schwarzhals, 2 gescheckt, 3 Gesichtsstreifen]
export const FELLE = [[0xb8702e, 0xf6e6c8, 0], [0x54483f, 0xd8c8b0, 0], [0xf3ead9, 0xffffff, 0], [0x9a5f34, 0xf2e6d2, 3], [0xf4ece0, 0x3a2c28, 1], [0xefe4d2, 0x8a5230, 2], [0x4a3a36, 0xd8c8b4, 3], [0xc08a52, 0xf2e2c6, 0], [0x3a3234, 0xf0e8dc, 2], [0xd8c2a0, 0x6a4630, 1], [0xfaf4ea, 0xe8dcc8, 0], [0x7a7074, 0xe6ded6, 3]];

// ---------- Skelett rechnen ----------
const DZ = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return new M4().set(c, -s, 0, x - c * x + s * y, s, c, 0, y - s * x - c * y, 0, 0, 1, 0, 0, 0, 0, 1); }; // Drehung um z im Punkt (x, y)
const DY = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); return new M4().set(c, 0, s, x - c * x - s * z, 0, 1, 0, 0, -s, 0, c, z + s * x - c * z, 0, 0, 0, 1); };
const DX = (y, z, a) => { const c = Math.cos(a), s = Math.sin(a); return new M4().set(1, 0, 0, 0, 0, c, -s, y - c * y + s * z, 0, s, c, z - s * y - c * z, 0, 0, 0, 1); };
// Gangarten: Anteil am Boden, Versatz je Bein (vl, vr, hl, hr), Hub, Schrittlaenge (Koerpermass 1)
export const GANG = { geht: { auf: 0.64, ph: [0.25, 0.75, 0, 0.5], hub: 0.055, lang: 0.56 }, trabt: { auf: 0.45, ph: [0, 0.5, 0.5, 0], hub: 0.11, lang: 1.15 }, rennt: { auf: 0.32, ph: [0.5, 0.62, 0, 0.12], hub: 0.12, lang: 1.35 } };
const ein = (a) => a - Math.floor(a);
export class Herde {
  constructor(n = 60, { nah = 26, hoehe = () => 0, schatten = true, ab = 9 } = {}) {
    this.g = new THREE.Group(); this.hoehe = hoehe; this.ab = ab; this.stufen = [[nah, true], [n, false]].map(([z, fein]) => {
      const D = new Float32Array(48 * z * 4), tx = new THREE.DataTexture(D, 48, z, THREE.RGBAFormat, THREE.FloatType); tx.needsUpdate = true; const kn = { value: tx }, geo = ziegenGeo(fein), a = (k, s) => { const q = new THREE.InstancedBufferAttribute(new Float32Array(z * s), s); geo.setAttribute(k, q); return q; }, f1 = a('f1', 3), f2 = a('f2', 3), fm = a('fm', 4);
      const I = new THREE.InstancedMesh(geo, stoff(kn), z), E = new M4(); for (let i = 0; i < z; i++) I.setMatrixAt(i, E); I.frustumCulled = false; I.castShadow = schatten; I.receiveShadow = true; I.customDepthMaterial = tiefe(kn); I.userData.kind = 'figure'; I.userData.idm = kennung(kn, fein ? 20000 : 40000); this.g.add(I); return { z, D, tx, I, f1, f2, fm }; });
  }
  // eine Pose -> 16 Matrizen. Felder: x, z, y (Zuschlag), r (0 = Blick nach +x, wie Autos), s Groesse, gang, weg (m), fress 0..1 (Kopf am Boden), kopf (rad, + = hoch), dreh (Kopf zur Seite), nick, kau 0..1 (Zeit), ohr, maul 0..1, schwanz, sprung {u} usw.
  knochen(p, t = 0) {
    const s = (p.s ?? 1) * 1.22, gr = p.ground ?? this.hoehe(p.x, p.z), ga = GANG[p.gang], f = p.fress || 0, W = new M4().makeTranslation(p.x, gr + (p.y || 0), p.z).multiply(new M4().makeRotationY(p.r || 0)).multiply(new M4().makeScale(s, s, s)), c = Math.cos(p.r || 0), sn = Math.sin(p.r || 0), sd = p.saat ?? 0;
    let ph = 0, hub = 0, nick = p.nick || 0; if (ga) { ph = ein((p.weg || 0) / (ga.lang * s)); hub = p.gang === 'rennt' ? 0.05 * Math.sin((ph + 0.05) * 6.283) : 0.012 * Math.cos(ph * 12.566); if (p.gang === 'rennt') nick += 0.13 * Math.sin((ph - 0.18) * 6.283); else nick += 0.014 * Math.sin(ph * 12.566 + 1); }
    // Gelaende: Rumpf neigt sich mit dem Hang
    if (p.hang !== false && !p.y) { const a = this.hoehe(p.x + c * 0.35 * s, p.z - sn * 0.35 * s), b = this.hoehe(p.x - c * 0.35 * s, p.z + sn * 0.35 * s); nick += Math.atan2(a - b, 0.7 * s) * 0.85; }
    const atem = 0.004 * Math.sin(t * 2.4 + sd * 5), senk = -0.03 * f + hub + atem + (p.senk || 0), roll = ga && p.gang === 'geht' ? 0.025 * Math.sin(ph * 6.283) : 0, R = new M4().makeTranslation(0, senk, 0).multiply(DZ(0, 0.5, nick)).multiply(DX(0.55, 0, roll)), Br = R.clone().multiply(DZ(...G.brust.slice(0, 2), -0.13 * f)), L = Array(16); L[RU] = R; L[BR] = Br;
    const gehn = ga ? (p.gang === 'rennt' ? 0.1 : 0.05) * Math.sin(ph * 12.566 + 0.6) : 0, hw = -2.0 * f + (p.kopf || 0) * 0.55 + gehn * (1 - f) + 0.02 * Math.sin(t * 1.1 + sd * 3), kw = 1.32 * f + (p.kopf || 0) * 0.55 - gehn * 0.8 * (1 - f), d = p.dreh || 0;
    const Ha = Br.clone().multiply(DZ(...G.hals.slice(0, 2), hw)).multiply(DY(G.hals[0], 0, d * 0.45)), Ko = Ha.clone().multiply(DZ(...G.kopf.slice(0, 2), kw)).multiply(DY(G.kopf[0], 0, d * 0.55)).multiply(DX(G.kopf[1], 0, p.neig || 0)); L[HA] = Ha; L[KO] = Ko;
    const k = p.kau || 0, kp = t * 11 + sd * 7, mo = Math.max(p.maul || 0, k * (0.35 + 0.35 * Math.sin(kp))); L[KI] = Ko.clone().multiply(DZ(...G.kiefer.slice(0, 2), -0.42 * mo)).multiply(DY(G.kiefer[0], 0, 0.14 * k * Math.cos(kp)));
    const zuck = (q) => 0.5 * Math.max(0, Math.sin(t * 1.3 + sd * 9 + q)) ** 24 * Math.sin(t * 30), oh = p.ohr || 0; L[OL] = Ko.clone().multiply(DX(0.71, -0.086, -oh * 0.6 + zuck(0) + gehn)).multiply(DY(0.4625, -0.086, oh * 0.5)); L[OR] = Ko.clone().multiply(DX(0.71, 0.086, oh * 0.6 - zuck(2) - gehn)).multiply(DY(0.4625, 0.086, -oh * 0.5));
    L[SW] = R.clone().multiply(DX(0.58, 0, (p.schwanz ?? 0.5) * 0.9 * Math.sin(t * 15 + sd * 11)));
    BEIN.forEach(([hx, hy, kx, ky, fx0, fy0], i) => {
      let fx = fx0 + 0.0, fy = 0, flach = 0; const vorn = i < 2, B = vorn ? Br : R;
      if (ga) { const q = ein(ph + ga.ph[i]), l = ga.lang; if (q < ga.auf) fx = fx0 + l * (ga.auf / 2 - q); else { const u = (q - ga.auf) / (1 - ga.auf), w = u * u * (3 - 2 * u); fx = fx0 - (l * ga.auf) / 2 + l * ga.auf * w; fy = ga.hub * Math.sin(Math.PI * Math.min(1, u * 1.05)) * (1 - 0.25 * u); flach = -Math.sin(Math.PI * u) * 0.9; } }
      if (p.bein?.[i]) { fx = fx0 + p.bein[i][0]; fy = p.bein[i][1]; flach = p.bein[i][2] || 0; } else if (f && vorn) fx += (i ? 0.1 : -0.07) * f;
      if (!p.y && p.hang !== false) { const lz = BEIN[i][6] * BZ * s, wx = p.x + c * fx * s + sn * lz, wz = p.z - sn * fx * s + c * lz; fy += (this.hoehe(wx, wz) - gr) / s; }
      const F = new V(fx, fy, 0).applyMatrix4(B.clone().invert()), l1 = Math.hypot(kx - hx, ky - hy), l2 = Math.hypot(fx0 - kx, fy0 - ky), dx = F.x - hx, dy = F.y - hy, D = Math.min(l1 + l2 - 0.0015, Math.max(0.09, Math.hypot(dx, dy))), a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))), w1 = Math.atan2(dy, dx) + (vorn ? a : -a), kx1 = hx + Math.cos(w1) * l1, ky1 = hy + Math.sin(w1) * l1, e = Math.hypot(dx, dy) || 1, zx = hx + (dx / e) * D, zy = hy + (dy / e) * D, w2 = Math.atan2(zy - ky1, zx - kx1);
      L[8 + 2 * i] = B.clone().multiply(DZ(hx, hy, w1 - Math.atan2(ky - hy, kx - hx))); L[9 + 2 * i] = B.clone().multiply(new M4().makeTranslation(kx1 - kx, ky1 - ky, 0)).multiply(DZ(kx, ky, w2 - Math.atan2(fy0 - ky, fx0 - kx)));
    });
    return L.map((m) => W.clone().multiply(m));
  }
  zeige(P, cam, t) {
    const c = cam.getWorldPosition(new V()), S = this.stufen, Q = P.map((p) => [Math.hypot(p.x - c.x, p.z - c.z, (this.hoehe(p.x, p.z) + 0.6 - c.y)), p]).sort((a, b) => a[0] - b[0]), n = [0, 0], C = new THREE.Color(); this.kopf = new Map();
    for (const [d, p] of Q) {
      const j = (d < this.ab || p.fein) && n[0] < S[0].z ? 0 : 1, s = S[j]; if (n[j] >= s.z) continue; const i = n[j]++, L = this.knochen(p, t); if (p.name) this.kopf.set(p.name, L[KO]);
      L.forEach((m, k) => { const e = m.elements, o = (i * 48 + k * 3) * 4; for (let r = 0; r < 3; r++) { s.D[o + r * 4] = e[r]; s.D[o + r * 4 + 1] = e[4 + r]; s.D[o + r * 4 + 2] = e[8 + r]; s.D[o + r * 4 + 3] = e[12 + r]; } });
      const F = FELLE[(p.fell ?? 0) % FELLE.length]; C.set(F[0]); s.f1.setXYZ(i, C.r, C.g, C.b); C.set(F[1]); s.f2.setXYZ(i, C.r, C.g, C.b); s.fm.setXYZW(i, F[2], ein((p.saat ?? i) * 0.618), 0, 0);
    }
    S.forEach((s, j) => { s.I.count = n[j]; s.I.visible = n[j] > 0; s.tx.needsUpdate = true; s.f1.needsUpdate = s.f2.needsUpdate = s.fm.needsUpdate = true; });
  }
  // Weltpunkt am Kopf einer benannten Ziege (Ruhekoordinaten, z. B. Hoerner [0.47, 1.1, 0])
  punkt(name, q) { return new V(...q).applyMatrix4(this.kopf.get(name)); }
}
