// Folge "biber": der Biber (Grundlage der Hautrechnung: Suchhund). Dicker Koerper, flache Kelle, zwei Zaehne, Vorderpfoten mit Fingern.
//   const B = new Biber(); scene.add(B.g); B.zeige({ x, y, z, r, sitz, weg, schwimmt, halte, maul, kau, ... }, cam, t, { lid, boese, hoch, blick, laune })
// r = 0: Blick nach +x. Ast in den Pfoten: B.halteAst(mesh) legt ihn genau durch beide Faeuste.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, newId } from './engine.js';
const V = THREE.Vector3, M4 = THREE.Matrix4, S = Math.sin, C = Math.cos;
const RU = 0, KO = 2, KI = 3, SP = 4, SW = 6, BR = 7;
const NACKEN = [0.2, 0.33], KIEFER = [0.4, 0.27], WURZEL = [-0.3, 0.19], MITTE = [-0.56, 0.13], HUEFTE = [-0.16, 0.16];
// Schulter/Huefte, Ellbogen/Knie, Pfote, Seite; z-Abstand
const BEIN = [[0.15, 0.2, 0.1, 0.1, 0.19, 0.03, -1, 0.115], [0.15, 0.2, 0.1, 0.1, 0.19, 0.03, 1, 0.115], [-0.17, 0.2, -0.07, 0.13, -0.15, 0.03, -1, 0.15], [-0.17, 0.2, -0.07, 0.13, -0.15, 0.03, 1, 0.15]];
const TEIL = { fell: 0, ohr: 1, pfote: 2, rosa: 3, zahn: 4, nase: 5, kelle: 6 };
function pack(pos, K, W, T, I) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('bk', new THREE.Float32BufferAttribute(K, 2)); g.setAttribute('bw', new THREE.Float32BufferAttribute(W, 1)); g.setAttribute('teil', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I); g.computeVertexNormals(); return g; }
function schlauch(P, n, kn, teil, { rau = 0, seed = 1 } = {}) {
  const Z = rng(seed), pos = [], K = [], W = [], T = [], I = [], m = P.length;
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(m - 1, i + 1)], d = new V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = Math.abs(d.z) > 0.9 ? new V(1, 0, 0) : new V(0, 0, 1), h = new V().crossVectors(s, d).normalize(), q = new V().crossVectors(d, h).normalize(), [ka, kb, w] = kn(i, p);
    for (let j = 0; j < n; j++) { const c = (j / n) * 6.28318, r = 1 + rau * (Z() - 0.5), x = C(c) * p[3] * r, y = S(c) * p[4] * r; pos.push(p[0] + h.x * x + q.x * y, p[1] + h.y * x + q.y * y, p[2] + h.z * x + q.z * y); K.push(ka, kb); W.push(w); T.push(teil); }
    if (i) for (let j = 0; j < n; j++) { const u = (i - 1) * n + j, v = (i - 1) * n + ((j + 1) % n); I.push(u, v, u + n, v, v + n, u + n); }
  });
  for (const e of [0, m - 1]) { const p = P[e], o = pos.length / 3, [ka, kb, w] = kn(e, p); pos.push(p[0], p[1], p[2]); K.push(ka, kb); W.push(w); T.push(teil); for (let j = 0; j < n; j++) { const u = e * n + j, v = e * n + ((j + 1) % n); e ? I.push(u, v, o) : I.push(v, u, o); } }
  return pack(pos, K, W, T, I);
}
function fest(g, kn, teil) { const n = g.attributes.position.count; if (!g.index) g.setIndex([...Array(n).keys()]); return pack([...g.attributes.position.array], Array(n).fill(0).flatMap(() => [kn, kn]), Array(n).fill(1), Array(n).fill(teil), [...g.index.array]); }
const ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
// Mitte der Faust (dort laeuft der Ast durch), Ruhelage
const FAUST = [0.226, -0.004];
function biberGeo() {
  const L = [], n = 24;
  L.push(schlauch([[-0.37, 0.2, 0, 0.02, 0.02], [-0.355, 0.2, 0, 0.09, 0.09], [-0.3, 0.205, 0, 0.155, 0.16], [-0.2, 0.22, 0, 0.195, 0.205], [-0.09, 0.235, 0, 0.205, 0.212], [0.02, 0.25, 0, 0.195, 0.195], [0.12, 0.275, 0, 0.168, 0.165], [0.2, 0.31, 0, 0.14, 0.138], [0.27, 0.34, 0, 0.11, 0.11], [0.3, 0.35, 0, 0.05, 0.05]], n, (i, p) => [KO, RU, ss(0.12, 0.27, p[0])], TEIL.fell, { rau: 0.035, seed: 4 }));
  // Kopf: rund, stumpfe breite Schnauze, Backen
  L.push(schlauch([[0.17, 0.38, 0, 0.03, 0.03], [0.19, 0.385, 0, 0.09, 0.09], [0.25, 0.39, 0, 0.135, 0.135], [0.33, 0.392, 0, 0.15, 0.15], [0.4, 0.38, 0, 0.138, 0.143], [0.46, 0.358, 0, 0.11, 0.126], [0.52, 0.342, 0, 0.088, 0.112], [0.56, 0.337, 0, 0.07, 0.092], [0.583, 0.337, 0, 0.04, 0.055], [0.589, 0.337, 0, 0.01, 0.014]], n, () => [KO, KO, 1], TEIL.fell));
  for (const s of [-1, 1]) L.push(fest(new THREE.SphereGeometry(0.075, 16, 12).scale(1.05, 0.85, 0.9).translate(0.47, 0.305, s * 0.062), KO, TEIL.fell));
  L.push(schlauch([[0.37, 0.265, 0, 0.02, 0.04], [0.41, 0.252, 0, 0.032, 0.07], [0.48, 0.24, 0, 0.03, 0.066], [0.53, 0.238, 0, 0.022, 0.048], [0.552, 0.24, 0, 0.006, 0.012]], 14, () => [KI, KI, 1], TEIL.fell));
  for (const s of [-1, 1]) L.push(fest(new THREE.SphereGeometry(0.042, 14, 10).scale(0.55, 1, 1).translate(0.25, 0.515, s * 0.1), KO, TEIL.ohr));
  L.push(fest(new THREE.SphereGeometry(0.04, 16, 12).scale(0.75, 0.72, 1.25).translate(0.585, 0.378, 0), KO, TEIL.nase));
  for (const s of [-1, 1]) L.push(fest(new THREE.BoxGeometry(0.02, 0.088, 0.036, 1, 3, 2).translate(0.568, 0.243, s * 0.0195), KO, TEIL.zahn));
  // Kelle: breit und flach, zwei Knochen
  L.push(schlauch([[-0.26, 0.2, 0, 0.09, 0.1], [-0.34, 0.185, 0, 0.065, 0.075], [-0.41, 0.165, 0, 0.038, 0.06], [-0.47, 0.15, 0, 0.024, 0.088], [-0.55, 0.135, 0, 0.02, 0.128], [-0.65, 0.122, 0, 0.018, 0.15], [-0.75, 0.115, 0, 0.016, 0.148], [-0.83, 0.112, 0, 0.014, 0.12], [-0.885, 0.11, 0, 0.01, 0.07], [-0.9, 0.11, 0, 0.004, 0.02]], 22, (i, p) => (p[0] > -0.35 ? [SW, RU, ss(-0.24, -0.34, p[0])] : [SP, SW, ss(-0.48, -0.66, p[0])]), TEIL.kelle));
  BEIN.forEach((b, k) => {
    const z = b[6] * b[7], o = 8 + k * 2, hi = k > 1, kn = (q) => (i) => (i < q - 1 ? [o, o, 1] : i === q - 1 ? [o, o + 1, 0.75] : i === q ? [o, o + 1, 0.5] : [o + 1, o + 1, 1]);
    if (hi) {
      L.push(schlauch([[-0.19, 0.25, z * 0.8, 0.06, 0.04], [-0.17, 0.2, z, 0.1, 0.066], [-0.12, 0.165, z, 0.088, 0.062], [-0.07, 0.13, z, 0.062, 0.05], [-0.11, 0.08, z, 0.046, 0.042], [-0.15, 0.04, z, 0.036, 0.036]], 14, kn(3), TEIL.fell));
      for (let i = -2; i <= 2; i++) L.push(schlauch([[-0.17, 0.028, z + i * 0.006, 0.02, 0.02], [-0.1, 0.024, z + i * 0.019, 0.018, 0.021], [-0.03, 0.018, z + i * 0.03 * 1.05, 0.015, 0.021], [0.012, 0.014, z + i * 0.034 * 1.05, 0.011, 0.014], [0.03, 0.012, z + i * 0.036, 0.003, 0.004]], 8, () => [o + 1, o + 1, 1], TEIL.pfote));
    } else {
      L.push(schlauch([[0.16, 0.26, z * 0.75, 0.05, 0.035], [0.15, 0.2, z, 0.064, 0.05], [0.125, 0.15, z, 0.052, 0.044], [0.1, 0.1, z, 0.042, 0.038], [0.145, 0.065, z, 0.035, 0.033], [0.185, 0.033, z, 0.026, 0.028]], 14, kn(3), TEIL.fell));
      L.push(fest(new THREE.SphereGeometry(0.031, 12, 10).scale(1, 0.8, 1.15).translate(0.196, 0.024, z), o + 1, TEIL.pfote));
      for (let i = 0; i < 4; i++) { const t = new THREE.TorusGeometry(0.0275, 0.0092, 8, 14, 3.9).rotateZ(2.55 - 3.9).translate(FAUST[0], FAUST[1], z + (i - 1.5) * 0.0185); L.push(fest(t, o + 1, TEIL.pfote)); }
      L.push(fest(new THREE.TorusGeometry(0.0285, 0.0105, 8, 10, 1.7).rotateZ(2.7).translate(FAUST[0], FAUST[1], z - b[6] * 0.043), o + 1, TEIL.pfote));
    }
  });
  return mergeGeometries(L);
}
// ---------- Werkstoff ----------
const SKIN = `attribute vec2 bk; attribute float bw; attribute float teil; uniform sampler2D kn;
mat4 kno(float b){ int p=int(b+.5)*3; vec4 a=texelFetch(kn,ivec2(p,0),0), c=texelFetch(kn,ivec2(p+1,0),0), d=texelFetch(kn,ivec2(p+2,0),0); return transpose(mat4(a,c,d,vec4(0.,0.,0.,1.))); }
mat4 haut(){ return kno(bk.x)*bw+kno(bk.y)*(1.-bw); }`;
const FELL = `uniform vec3 f1,f2; uniform float nass;
 float hz(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
 float rz(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z); }
 vec3 fellfarbe(){ vec3 p=vR; float ra=(rz(p*14.)-.5)*.08; vec3 c=f1;
  if(vT<.5){ float kopf=step(.3,p.x); c=mix(c,f2,smoothstep(.17,.1,p.y+ra)*(1.-kopf)*.85); c=mix(c,f2,kopf*smoothstep(.345,.30,p.y+ra*.4)*smoothstep(.36,.44,p.x)*.95); c=mix(c,c*.62,smoothstep(.34,.44,p.y+ra)*(1.-kopf)*.5);
   float h=rz(vec3(p.x*34.,p.y*60.,p.z*60.)); c*=.84+.30*h; c*=1.-.16*step(.72,rz(vec3(p.x*18.,p.y*70.,p.z*70.))); }
  else if(vT<1.5) c=f1*.5; else if(vT<2.5) c=vec3(.115,.062,.05); else if(vT<4.5) c=mix(vec3(1.,.70,.25),vec3(1.,.90,.66),smoothstep(.29,.2,p.y)); else if(vT<5.5) c=vec3(.035,.02,.025);
  else { vec2 q=vec2(p.x*36.+p.z*36.,p.x*36.-p.z*36.); vec2 g=abs(fract(q)-.5); float l=smoothstep(.34,.47,max(g.x,g.y)); c=mix(vec3(.20,.145,.125),vec3(.075,.05,.05),l*smoothstep(-.42,-.5,p.x)); c=mix(f1*.9,c,smoothstep(-.33,-.45,p.x+ra)); }
  return c*mix(1.,.62,nass*(1.-step(3.5,vT)*step(vT,4.5))); }`;
function stoff(u) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.85, envMapIntensity: 0.45 });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('void main() {', SKIN + ' varying vec3 vR; varying float vT; void main() { mat4 HM=haut(); vR=position; vT=teil;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=mat3(HM)*normal;').replace('#include <begin_vertex>', 'vec3 transformed=(HM*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vR; varying float vT;' + FELL + ' void main() {').replace('#include <color_fragment>', 'diffuseColor.rgb=fellfarbe();').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.28,nass);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*(vT>3.5&&vT<4.5?.35:.16)*vec3(1.1,.95,.8);'); };
  m.customProgramCacheKey = () => 'biberfell'; return m;
}
const schub = 'vec4 kmv=modelViewMatrix*vec4(transformed,1.); kmv.xyz+=normalize(normalMatrix*kn3)*(.0075+.0022*-kmv.z);';
const tuscheStoff = (u) => { const m = new THREE.MeshBasicMaterial({ color: 0x1d1017, side: THREE.BackSide }); m.onBeforeCompile = (s) => { if (u) Object.assign(s.uniforms, u);
  s.vertexShader = s.vertexShader.replace('void main() {', (u ? SKIN : '') + ' void main() { ' + (u ? 'mat4 HM=haut(); vec3 kn3=mat3(HM)*normal;' : 'vec3 kn3=normal;')).replace('#include <begin_vertex>', u ? 'vec3 transformed=(HM*vec4(position,1.)).xyz;' : 'vec3 transformed=position;').replace('#include <project_vertex>', schub + ' vec4 mvPosition=kmv; gl_Position=projectionMatrix*mvPosition;'); }; m.customProgramCacheKey = () => 'biberkontur' + !!u; return m; };
export const umriss = (g) => { const q = g.clone(); q.deleteAttribute('uv'); q.deleteAttribute('normal'); const w = mergeVertices(q, 1e-4); w.computeVertexNormals(); const m = new THREE.Mesh(w, (umriss.m ??= tuscheStoff(null))); m.userData.kind = 'noink'; m.castShadow = false; return m; };
const tiefe = (u) => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('void main() {', SKIN + ' void main() { mat4 HM=haut();').replace('#include <begin_vertex>', 'vec3 transformed=(HM*vec4(position,1.)).xyz;'); }; m.customProgramCacheKey = () => 'bibertiefe'; return m; };
const kennung = (u, id) => new THREE.ShaderMaterial({ uniforms: { ...u, id: { value: id } }, vertexShader: SKIN + ' uniform float id; varying vec3 vN; varying float vZ; flat varying float vK; void main(){ mat4 HM=haut(); vK=id+teil; vec4 mv=modelViewMatrix*(HM*vec4(position,1.)); vN=normalize(normalMatrix*(mat3(HM)*normal)); vZ=-mv.z; gl_Position=projectionMatrix*mv; }', fragmentShader: 'varying vec3 vN; varying float vZ; flat varying float vK; void main(){ vec3 n=normalize(vN); gl_FragColor=vec4(n.xy*.7,vK,vZ); }' });
// ---------- Skelett ----------
const DZ = (x, y, a) => { const c = C(a), s = S(a); return new M4().set(c, -s, 0, x - c * x + s * y, s, c, 0, y - s * x - c * y, 0, 0, 1, 0, 0, 0, 0, 1); };
const DY = (x, z, a) => { const c = C(a), s = S(a); return new M4().set(c, 0, s, x - c * x - s * z, 0, 1, 0, 0, -s, 0, c, z + s * x - c * z, 0, 0, 0, 1); };
const DX = (y, z, a) => { const c = C(a), s = S(a); return new M4().set(1, 0, 0, 0, 0, c, -s, y - c * y + s * z, 0, s, c, z - s * y - c * z, 0, 0, 0, 1); };
const T3 = (x, y, z) => new M4().makeTranslation(x, y, z), ein = (a) => a - Math.floor(a);
const LANG = 0.3, AUF = 0.62, PH = [0.25, 0.75, 0, 0.5]; // Watschelgang
let GEO = null, NR = 0;
export const FELLE = [[0x9a5526, 0xd9a468], [0x7a4220, 0xc89058], [0xb06a34, 0xe8bc84], [0x6a3c24, 0xb88458]];
export class Biber {
  constructor({ s = 1.35, fell = 0, hoehe = null } = {}) {
    this.s = s; this.hoehe = hoehe; this.g = new THREE.Group(); GEO ??= biberGeo(); this.D = new Float32Array(48 * 4); this.tx = new THREE.DataTexture(this.D, 48, 1, THREE.RGBAFormat, THREE.FloatType); this.L = [];
    const F = FELLE[fell], u = (this.u = { kn: { value: this.tx }, f1: { value: new THREE.Color(F[0]) }, f2: { value: new THREE.Color(F[1]) }, nass: { value: 0 } });
    const I = new THREE.Mesh(GEO, stoff(u)); I.frustumCulled = false; I.castShadow = I.receiveShadow = true; I.customDepthMaterial = tiefe(u); I.userData.kind = 'figure'; I.userData.idm = kennung(u, 31000 + 11 * NR++); const U = new THREE.Mesh(GEO, tuscheStoff(u)); U.frustumCulled = false; U.userData.kind = 'noink'; this.g.add(I, U); this.kopfbau(F);
  }
  kopfbau(F) {
    const K = (this.kg = new THREE.Group()); K.matrixAutoUpdate = false; this.g.add(K); const St = THREE.MeshStandardMaterial, weiss = new St({ color: 0xffffff, roughness: 0.25, emissive: 0x8a8a90 }), dunkel = new St({ color: 0x120c0e, roughness: 0.25 }), fell = new St({ color: new THREE.Color(F[0]).multiplyScalar(0.85), roughness: 0.95, emissive: 0x1c0e06 }), tusche = new St({ color: 0x1d1017, roughness: 1 });
    const N = (g, m, rand) => { const q = new THREE.Mesh(g, m); q.castShadow = true; q.userData.oid = newId(); if (rand) q.add(umriss(g)); return q; }, H = Math.PI / 2;
    this.A = [-1, 1].map((s) => { const au = new THREE.Group(); au.position.set(0.415, 0.452, s * 0.078); au.rotation.y = s * -0.42; au.scale.setScalar(1.12); const ball = N(new THREE.SphereGeometry(0.047, 24, 18), weiss, true), pu = N(new THREE.SphereGeometry(0.0305, 20, 14).scale(0.45, 1.1, 1), dunkel), gl = N(new THREE.SphereGeometry(0.0092, 10, 8), weiss), li = N(new THREE.SphereGeometry(0.0515, 24, 12, 0, 6.2832, 0, H), fell), lu = N(new THREE.SphereGeometry(0.051, 24, 12, 0, 6.2832, 0, H).rotateX(Math.PI), fell), br = N(new THREE.CapsuleGeometry(0.0125, 0.06, 6, 12).rotateX(H), tusche); au.add(ball, pu, gl, li, lu, br); K.add(au); return { s, au, pu, gl, li, lu, br }; });
    this.strich = N(new THREE.BufferGeometry(), tusche); this.strich.castShadow = false; K.add(this.strich); this.laune = null;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const P = [0, 0.5, 1].map((u) => new V(0.53 - 0.04 * u, 0.318 + (i - 1) * (0.012 + 0.03 * u) + 0.01 * S(u * 3), s * (0.098 + 0.13 * u))), m = N(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 8, 0.0032, 5), tusche); m.userData.kind = 'noink'; m.castShadow = false; K.add(m); }
  }
  knochen(p, t) {
    const s = this.s * (p.s ?? 1), si = p.sitz || 0, sw = p.schwimmt || 0, sd = p.saat ?? 0, y = (p.y ?? 0) + (this.hoehe && p.y === undefined ? this.hoehe(p.x, p.z) : 0), W = (this.W = T3(p.x || 0, y, p.z || 0).multiply(new M4().makeRotationY(p.r || 0)).multiply(new M4().makeRotationZ(p.steig || 0)).multiply(new M4().makeRotationX(p.roll || 0)).multiply(new M4().makeScale(s, s, s))), L = Array.from({ length: 16 }, () => new M4());
    const gang = p.weg !== undefined, ph = gang ? ein(p.weg / (LANG * s)) : 0, ro = gang ? 0.13 * S(ph * 6.283) : 0, hub = (gang ? 0.014 * C(ph * 12.566) : 0) + 0.004 * S(t * 2.6 + sd * 5) + (p.senk || 0), nick = 1.08 * si + (p.nick || 0);
    const R = T3(0, hub, 0).multiply(DZ(...HUEFTE, nick)).multiply(DX(0.1, 0, ro * (1 - si))).multiply(DY(0, 0, gang ? 0.1 * S(ph * 6.283 + 0.8) : 0)); L[RU] = R; L[BR] = R;
    const nk = (p.kopf || 0) - 0.98 * si - (p.nick || 0) * 0.8 + 0.02 * S(t * 1.3 + sd), K = R.clone().multiply(DZ(...NACKEN, nk)).multiply(DY(NACKEN[0], 0, (p.dreh || 0) - ro * 0.5)).multiply(DX(0.36, 0, (p.neig || 0) - ro * 0.6)); L[KO] = K;
    const k = p.kau || 0, mo = Math.max(p.maul || 0, k * (0.4 + 0.4 * S(t * 24 + sd))); L[KI] = K.clone().multiply(DZ(...KIEFER, -0.42 * mo)).multiply(DY(KIEFER[0], 0, 0.1 * k * C(t * 24)));
    L[SW] = R.clone().multiply(DZ(...WURZEL, -nick * 0.96 + (p.schwanz || 0))).multiply(DY(WURZEL[0], 0, (p.wedel || 0) + (gang ? 0.22 * S(ph * 6.283 + 2) : 0) + sw * 0.16 * S(t * 7 + sd))); L[SP] = L[SW].clone().multiply(DZ(...MITTE, (p.spitze || 0) + sw * 0.12 * S(t * 7 - 1)));
    this.griffe = [];
    BEIN.forEach(([hx, hy, kx, ky, fx0, fy0, q, zz], i) => {
      const vorn = i < 2, z = q * zz; let F = new V(fx0, fy0, z), lokal = null;
      if (gang) { const u0 = ein(ph + PH[i]), l = LANG; if (u0 < AUF) F.x = fx0 + l * (AUF / 2 - u0); else { const u = (u0 - AUF) / (1 - AUF), w = u * u * (3 - 2 * u); F.x = fx0 - (l * AUF) / 2 + l * AUF * w; F.y += 0.06 * S(Math.PI * u); } }
      if (sw) { const a = t * 9 + sd + (i % 2) * Math.PI + (vorn ? 0 : 1); F.set(fx0 - 0.06 + 0.07 * C(a), fy0 + 0.03 + 0.04 * S(a), z); }
      if (!vorn && si) F.x += 0.1 * si;
      if (p.bein?.[i]) F.set(fx0 + p.bein[i][0], fy0 + p.bein[i][1], z + (p.bein[i][2] || 0));
      if (vorn && p.halte) { const [x, yy, br = 0.075, kopf = 1, ver = 0] = p.halte; lokal = new V(x, yy + q * ver, q * br); if (kopf) lokal.applyMatrix4(K).applyMatrix4(R.clone().invert()); else lokal.applyMatrix4(R.clone().invert()); }
      else if (vorn && si && !p.bein?.[i]) lokal = new V(0.3, 0.12, q * 0.08).lerp(new V(0.3, 0.1, q * 0.07), 0.5 + 0.5 * S(t * 2));
      const P = lokal || F.applyMatrix4(R.clone().invert()), A = new V(hx, hy, z), E = new V(kx, ky, z), E0 = new V(fx0, fy0, z), fa = new V(FAUST[0], FAUST[1], z), u1 = E.clone().sub(A), u2 = (vorn && p.halte ? fa : E0).clone().sub(E), l1 = u1.length(), l2 = u2.length(), d = P.clone().sub(A), D = Math.min(l1 + l2 - 0.002, Math.max(0.05, d.length())); d.normalize();
      const pol = vorn ? new V(-0.75, -0.55, q * 0.55) : new V(1, 0.35, q * 0.25), c = d.clone().multiplyScalar(pol.dot(d)); pol.sub(c).normalize(); const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))), kn = A.clone().addScaledVector(d, C(a) * l1).addScaledVector(pol, S(a) * l1), en = A.clone().addScaledVector(d, D), Q = (v, w) => new M4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(v.clone().normalize(), w.clone().normalize()));
      L[8 + 2 * i] = R.clone().multiply(T3(A.x, A.y, A.z)).multiply(Q(u1, kn.clone().sub(A))).multiply(T3(-A.x, -A.y, -A.z));
      let un = R.clone().multiply(T3(kn.x, kn.y, kn.z)).multiply(Q(u2, en.clone().sub(kn)));
      if (!vorn) { const dreh = nick, fu = en.clone().applyMatrix4(R); un = new M4().multiplyMatrices(T3(fu.x, fu.y, fu.z), new M4().makeRotationZ(sw ? -0.6 : p.bein?.[i]?.[3] || 0)).multiply(T3(-E0.x + E.x, -E0.y + E.y, 0)); }
      L[9 + 2 * i] = un.multiply(T3(-E.x, -E.y, -E.z)); if (vorn) this.griffe[i] = fa.clone().applyMatrix4(L[9 + 2 * i]).applyMatrix4(W);
    });
    return L.map((m) => W.clone().multiply(m));
  }
  // Blickfelder wie beim Hund: lid 0..1 zu, unten, boese -1..1, hoch 0..1 | [l, r], blick [seitlich, hoch], laune -1..1
  zeige(p, cam, t, { lid = 0.1, unten = 0, boese = 0, hoch = 0, blick = [0, 0], laune = 0.4 } = {}) {
    this.g.visible = p.sichtbar !== false; if (!this.g.visible) return this; const L = (this.L = this.knochen(p, t)); this.u.nass.value = p.nass || 0;
    L.forEach((m, k) => { const e = m.elements, o = k * 12; for (let r = 0; r < 3; r++) { this.D[o + r * 4] = e[r]; this.D[o + r * 4 + 1] = e[4 + r]; this.D[o + r * 4 + 2] = e[8 + r]; this.D[o + r * 4 + 3] = e[12 + r]; } }); this.tx.needsUpdate = true;
    this.kg.matrix.copy(L[KO]); this.kg.matrixWorldNeedsUpdate = true; const bl = Math.max(0, S(t * 1.7 + (p.saat ?? 1))) ** 60;
    for (const a of this.A) { const q = Math.min(1, lid + bl), y = blick[0] + a.s * 0.3, h = blick[1], hh = Array.isArray(hoch) ? hoch[a.s > 0 ? 1 : 0] : hoch, d = new V(C(h) * C(y), S(h), -S(y) * C(h)); a.pu.position.copy(d).multiplyScalar(0.039); a.pu.rotation.set(0, y, h); a.gl.position.copy(d).multiplyScalar(0.05).add(new V(0, 0.012, 0.007)); a.li.rotation.set(a.s * boese * 0.3, 0, 0.75 - q * 1.05); a.lu.rotation.z = -0.75 + unten * 0.8 + q * 0.2; a.br.position.set(0.045 - 0.008 * hh, 0.037 + 0.014 * hh - 0.006 * boese, 0); a.br.rotation.set(a.s * -0.5 * boese + a.s * 0.25 * hh, 0, 0); }
    const la = Math.round(Math.max(-1, Math.min(1, laune)) * 20) / 20; if (la !== this.laune) { this.laune = la; const P = []; for (let i = -7; i <= 7; i++) { const u = i / 7, w = u * 1.45; P.push(new V(0.49 + 0.082 * C(w), 0.283 + 0.035 * la * u * u - 0.006 * la + 0.006 * Math.abs(S(u * 3)), 0.118 * S(w))); } this.strich.geometry.dispose(); this.strich.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 30, 0.0058, 8); }
    return this;
  }
  punkt(q, kn = KO) { return new V(...q).applyMatrix4(this.L[kn]); }
  zahn() { return this.punkt([0.575, 0.2, 0]); }
  // legt ein Mesh (Achse = oertlich x, Laenge beliebig) durch beide Faeuste; ver: Verschiebung laengs, roll: Drehung um die eigene Achse
  halteAst(m, { ver = 0, roll = 0 } = {}) { const [a, b] = this.griffe, d = b.clone().sub(a).normalize(); m.quaternion.setFromUnitVectors(new V(1, 0, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(new V(1, 0, 0), roll)); m.position.copy(a).add(b).multiplyScalar(0.5).addScaledVector(d, ver); }
  // Ast quer im Maul (beim Tragen und Schwimmen)
  maulAst(m, { ver = 0, kipp = 0 } = {}) { const p = this.punkt([0.535, 0.252, 0]), d = new V(0, kipp, 1).transformDirection(this.L[KO]); m.quaternion.setFromUnitVectors(new V(1, 0, 0), d); m.position.copy(p).addScaledVector(d, ver); }
}
