// Aussenorte, Teil Natur: Rasen aus einzelnen Halmen (Kacheln um die Kamera), Baeume mit gemalten Laubtupfen, Hecken, Buesche.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, lerp, clamp } from './engine.js';
import { TEX, tusche } from './aussen_bau.js';

const V = THREE.Vector3;
// ---------- Rasen ----------
// flaechen: [{x0,x1,z0,z1,y?,hoehe?,ton?}]; Kacheln von ca. 1 m, nahe Kacheln mit 1500 Halmen, ferne mit wenigen, breiteren.
// Jeder Halm hat eine Schwelle: mit der Entfernung schrumpfen Halme stufenlos weg, deshalb springt nichts.
const HALME = 1500;
let KACHEL;
function kachel(n) {
  KACHEL ??= (() => {
    const R = rng(3), A = [];
    for (let i = 0; i < HALME; i++) { const a = R() * 6.283, s = R(); A.push({ x: R() - 0.5, z: R() - 0.5, a, h: 0.6 + R() * 0.75, b: 0.0044 + R() * 0.0038, lx: (R() - 0.5) * 1.15, lz: (R() - 0.5) * 1.15, k: R(), s: (i + 0.5) / HALME, g: s }); }
    return A;
  })();
  const pos = new Float32Array(n * 9), wur = new Float32Array(n * 6), eig = new Float32Array(n * 9), nor = new Float32Array(n * 9);
  for (let i = 0; i < n; i++) { const q = KACHEL[i], dx = Math.cos(q.a) * q.b, dz = Math.sin(q.a) * q.b, E = [[-dx, 0, -dz, 0], [dx, 0, dz, 0], [q.lx, q.h, q.lz, 1]];
    E.forEach((e, j) => { const o = i * 3 + j; pos.set([e[0], e[1], e[2]], o * 3); wur.set([q.x, q.z], o * 2); eig.set([e[3], q.s, q.k], o * 3); nor.set([0, 1, 0], o * 3); }); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('wur', new THREE.BufferAttribute(wur, 2)); g.setAttribute('eig', new THREE.BufferAttribute(eig, 3));
  return g;
}
export class Rasen {
  constructor(flaechen, { farben = [0x2a6412, 0xd4f860, 0x60b42e], hoehe = 0.118, periode = 0, weit = 46, wind = 1, nass = false, dicht = 1, aus = [] } = {}) {
    if (nass && !this.eigen) farben = [0x1c4524, 0x86c46e, 0x3d7d44];
    this.K = []; this.periode = periode; this.weit = weit; this.aus = aus;
    for (const f of flaechen) {
      const nx = Math.max(1, Math.round((f.x1 - f.x0) / 1.0)), nz = Math.max(1, Math.round((f.z1 - f.z0) / 1.0)), bx = (f.x1 - f.x0) / nx, bz = (f.z1 - f.z0) / nz;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = f.x0 + (i + 0.5) * bx, z = f.z0 + (j + 0.5) * bz; if (f.frei?.(x, z)) continue; this.K.push([x, f.hang ? f.hang(x, z) : f.y || 0, z, bx, bz, ((i * 7 + j * 13) % 4), (f.hoehe || 1)]); }
    }
    this.u = { wt: { value: 0 }, wst: { value: wind }, f0: { value: new THREE.Color(farben[0]) }, f1: { value: new THREE.Color(farben[1]) }, f2: { value: new THREE.Color(farben[2]) }, hh: { value: hoehe }, dich: { value: dicht } };
    const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: nass ? 0.6 : 1, envMapIntensity: 0.3 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('void main() {', `attribute vec2 wur; attribute vec3 eig; varying vec3 vG; uniform float wt,wst,hh,dich;
      float hz(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float rz(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y); }
      void main() {`)
        .replace('#include <begin_vertex>', `
        vec3 wu=(instanceMatrix*vec4(wur.x,0.,wur.y,1.)).xyz; float eh=length(instanceMatrix[1].xyz); float ds=distance(cameraPosition,wu);
        float an=clamp(1.15/(1.+ds*ds*.022),.012,1.); an=ds<4.?1.:an; float gz=smoothstep(eig.y*.94,eig.y+.03,an*dich*1.03);
        float br=1.+ds*.16; float fl=rz(wu.xz*.42)*.62+rz(wu.xz*1.9+7.)*.38;
        vec3 transformed=position; transformed.xz*=br; transformed.y*=hh*(.62+.7*fl); if(eig.x>.5){ transformed.xz=position.xz*hh*(.8+.7*fl); float w=sin(wt*1.7+wu.x*.7+wu.z*.4)+.5*sin(wt*3.1+wu.x*1.9); transformed.x+=w*.007*wst; }
        transformed*=gz; transformed.xz=transformed.xz/max(vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz)),.01)+wur; vG=vec3(eig.x,eig.z,fl);`);
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vG; uniform vec3 f0,f1,f2; void main() {')
        .replace('#include <color_fragment>', `float gk=vG.x; vec3 sp=mix(f2,f1,smoothstep(.2,.95,vG.y)); diffuseColor.rgb=mix(f0,sp,smoothstep(.05,.8,gk))*(.66+.62*vG.y)*(.62+.8*vG.z);`);
    };
    m.customProgramCacheKey = () => 'rasen';
    this.g = new THREE.Group();
    this.S = [[7.5, HALME, 170], [19, 420, 620], [weit, 80, 1500]].map(([r, n, max]) => { const I = new THREE.InstancedMesh(kachel(n), m, max); I.frustumCulled = false; I.receiveShadow = true; I.castShadow = false; I.userData.kind = 'noink'; I.layers.set(1); I.count = 0; this.g.add(I); return { r, max, I }; });
    this.F = new THREE.Frustum(); this.M = new THREE.Matrix4(); this.kugel = new THREE.Sphere(new V(), 0.95);
  }
  zeige(t, cam) {
    this.u.wt.value = t; cam.updateMatrixWorld();
    this.F.setFromProjectionMatrix(this.M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert()));
    const c = cam.getWorldPosition(new V()), P = this.periode, w2 = this.weit * this.weit, n = [0, 0, 0], E = this.M.elements;
    for (const k of this.K) {
      let kx = k[0]; if (P) kx += Math.round((c.x - kx) / P) * P;
      const dx = kx - c.x, dz = k[2] - c.z, d2 = dx * dx + dz * dz; if (d2 > w2 || (this.aus.length && this.aus.some((q) => kx > q[0] && kx < q[1] && k[2] > q[2] && k[2] < q[3]))) continue;
      this.kugel.center.set(kx, k[1], k[2]); this.kugel.radius = 0.75 * Math.max(k[3], k[4]) + 0.2; if (!this.F.intersectsSphere(this.kugel)) continue;
      const d = Math.sqrt(d2 + (c.y - k[1]) ** 2), s = d < 7.5 ? 0 : d < 19 ? 1 : 2, S = this.S[s]; if (n[s] >= S.max) continue;
      const q = k[5], a = q === 1 ? -1 : 1, b = q >= 2 ? -1 : 1; // Spiegelungen brechen das Kachelmuster
      this.M.identity(); E[0] = k[3] * a; E[5] = k[6]; E[10] = k[4] * b; E[12] = kx; E[13] = k[1]; E[14] = k[2]; S.I.setMatrixAt(n[s]++, this.M);
    }
    this.S.forEach((S, i) => { S.I.count = n[i]; S.I.instanceMatrix.needsUpdate = true; });
  }
}

// ---------- Baeume ----------
const rau = (x, y, z) => Math.sin(x * 1.7 + 3.1 * Math.sin(y * 1.3 + z)) * 0.5 + Math.sin(y * 2.3 + 2.3 * Math.sin(z * 1.9 + x * 0.7)) * 0.3 + Math.sin(z * 3.1 + 1.7 * Math.sin(x * 2.7 + y)) * 0.2;
const farbig = (g, fn) => { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, N = g.attributes.normal, n = P.count, C = new Float32Array(n * 3), c = new THREE.Color(); for (let i = 0; i < n; i++) { fn(c, P.getX(i), P.getY(i), P.getZ(i), N.getY(i)); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.deleteAttribute('uv'); return g; };
const laub = (g, wert, id) => { const n = g.attributes.position.count; g.setAttribute('laub', new THREE.BufferAttribute(new Float32Array(n).fill(wert), 1)); g.setAttribute('kenn', new THREE.BufferAttribute(new Float32Array(n).fill(id), 1)); return g; };
const ast = (A, B, r0, r1, n, c = 0x8a6450) => { const a = new V(...A), d = new V(...B).sub(a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, n, 1, true).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize())).translate(...A); return laub(farbig(g, (k) => k.set(c)), 0, 0); };
// knolliger Ballen: verformte Kugel
function ballen(x, y, z, r, fein, sd, flach = 0.86) {
  const g = new THREE.IcosahedronGeometry(1, fein), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i), k = r * (1 + 0.17 * rau(a * 2.6 + sd, b * 2.6, c * 2.6) + 0.09 * rau(a * 6 + sd, b * 6, c * 6 + sd)); P.setXYZ(i, a * k + x, b * k * flach + y, c * k + z); }
  g.computeVertexNormals(); // je Flaeche eine Normale -> gehauene Facetten; mit weicher Kugelnormale mischen
  const N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const a = P.getX(i) - x, b = P.getY(i) - y, c = P.getZ(i) - z, l = Math.hypot(a, b, c) || 1, nx = N.getX(i) * 0.2 + (a / l) * 0.85, ny = N.getY(i) * 0.2 + (b / l) * 0.85, nz = N.getZ(i) * 0.2 + (c / l) * 0.85, q = Math.hypot(nx, ny, nz); N.setXYZ(i, nx / q, ny / q, nz / q); }
  return g;
}
// Wie frei liegt ein Punkt? 0 = in der Kehle zwischen den Ballen, 1 = aussen. Macht die Krone plastisch.
const frei = (B, x, y, z, selbst = -1) => { let k = 1; for (let i = 0; i < B.length; i++) { if (i === selbst) continue; const b = B[i], d = Math.hypot(x - b[0], (y - b[1]) / 0.86, z - b[2]) / b[3]; if (d < 1.22) k = Math.min(k, clamp((d - 0.72) * 2)); } return k; };
// lose Blattbueschel auf den Ballen, brechen den Umriss auf; jedes neigt sich etwas anders, daher helle und dunkle Tupfen
// grob, grobGr: die ersten Bueschel sind genau die der mittleren Stufe -> beim Umschalten bleiben die groben Tupfen stehen
function fetzen(R, B, n, gr, farbe, aus = 1, eck0 = 5, grob = 0, grobGr = gr) {
  const pos = [], nor = [], col = [], c = new THREE.Color(), W = []; let su = 0; for (const b of B) W.push((su += b[3] * b[3]));
  for (let i = 0; i < n; i++) {
    const w = R() * su; let j0 = 0; while (W[j0] < w) j0++; const b = B[j0], u = R() * 1.75 - 0.75, a = R() * 6.283, q = Math.sqrt(Math.max(0, 1 - u * u)), N = new V(q * Math.cos(a), u, q * Math.sin(a)), P = N.clone().multiplyScalar(b[3] * (0.9 + R() * 0.29) * aus); P.y *= 0.88; P.add(new V(b[0], b[1], b[2]));
    const fr = frei(B, P.x, P.y, P.z, j0), zu = R(), kipp = new V(R() - 0.5, R() - 0.5, R() - 0.5), wink = R(), an = R() * 6.28, rr = [R(), R(), R(), R()], za = R(); if (fr < 0.12) continue; // drinnen unsichtbar
    const t = kipp.clone().cross(N).normalize(), s = N.clone().cross(t).addScaledVector(N, (wink - 0.32) * 1.2).normalize(), eck = i < grob ? 5 : eck0, z = (i < grob ? grobGr : gr) * (0.6 + za * 0.8), ring = [];
    for (let j = 0; j < eck; j++) { const v = an + (j * 6.2832) / eck, r = z * (j === 0 ? 1.45 : 0.6 + rr[j - 1] * 0.5); ring.push(P.clone().addScaledVector(t, Math.cos(v) * r).addScaledVector(s, Math.sin(v) * r)); }
    farbe(c, P.x, P.y, P.z, N.y, zu); c.multiplyScalar((0.62 + 0.38 * fr) * (0.78 + 0.44 * wink)); const nn = N.clone().addScaledVector(kipp, 0.62).normalize();
    for (let j = 1; j < eck - 1; j++) for (const p of [ring[0], ring[j], ring[j + 1]]) { pos.push(p.x, p.y, p.z); nor.push(nn.x, nn.y, nn.z); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
  return laub(g, 0.5, 1);
}
const HELL = new THREE.Color(0xb4da4c), MITTE = new THREE.Color(0x58a034), TIEF = new THREE.Color(0x1d5440), _t = new THREE.Color();
const laubfarbe = (y0, y1, hell = 1) => (c, x, y, z, ny, zu = 0.5) => { const h = clamp((y - y0) / (y1 - y0)), k = clamp(0.2 + 0.36 * h + 0.34 * ny + (zu - 0.5) * 0.62); c.copy(TIEF).lerp(MITTE, clamp(k * 1.9)); c.lerp(_t.copy(HELL), clamp(k * 1.7 - 0.75)); c.multiplyScalar(hell); };
// Laubkrone aus Ballen: Kern dunkler (dazwischen schaut Tiefe heraus), alle Teile mit einer Kennung -> Linie nur am Umriss und zwischen Etagen
const krone = (T, B, F, fein, sd, kern = 1, flach = 0.86) => { for (const [i, b] of B.entries()) { const G = (c, x, y, z, ny) => { F(c, x, y, z, ny); c.multiplyScalar(0.5 + 0.42 * frei(B, x, y, z, i)); }; T.push(laub(farbig(ballen(b[0], b[1], b[2], b[3] * kern, typeof fein === 'function' ? fein(i) : fein, sd * 3 + i, flach), G), 1, 1)); } };

// Vorstadtbaum: runde Krone. stufe 0 nah, 1 mittel, 2 fern
function kugelbaum(sd, stufe) {
  const R = rng(sd * 97 + 5), T = [], h = 2.3 + R() * 0.6, B = [], n = 9 + (R() * 3 | 0), w = 1.55 + R() * 0.55;
  for (let i = 0; i < n; i++) { const a = i * 2.4 + R(), t = i / n, r = w * Math.sqrt(t) * (0.95 + R() * 0.3); B.push([Math.cos(a) * r, h + 2.55 - t * 1.75 + (R() - 0.5) * 0.5, Math.sin(a) * r, 0.98 + R() * 0.34 - t * 0.16]); }
  const f = [(R() - 0.5) * 0.5, h * 0.72, (R() - 0.5) * 0.4], ns = [10, 5, 4][stufe], F = laubfarbe(h + 0.2, h + 3.7);
  T.push(ast([0, -0.1, 0], [f[0] * 0.5, h * 0.36, f[2] * 0.5], 0.27, 0.19, ns), ast([f[0] * 0.5, h * 0.35, f[2] * 0.5], f, 0.19, 0.16, ns));
  if (stufe < 2) for (const b of B.slice(1, stufe ? 4 : 7)) T.push(ast(f, [b[0] * 0.8, b[1] - 0.2, b[2] * 0.8], 0.12, 0.05, ns - 2));
  krone(T, B, F, [2, 1, 0][stufe], sd, stufe === 2 ? 1.12 : 0.94); T.push(fetzen(R, B, [2900, 760, 50][stufe], [0.09, 0.135, 0.4][stufe], F, 1, stufe ? 5 : 4, stufe ? 0 : 760, 0.135));
  return mergeGeometries(T);
}
// Hoher Autobahnbaum: Stamm mit Gabelaesten, daran einzelne bauschige Kronenteile mit Luecken dazwischen
function hochbaum(sd, stufe) {
  const R = rng(sd * 41 + 9), T = [], h = 9.6 + R() * 3.2, breit = [1.05, 0.74, 1.22, 0.9][(sd - 1) % 4], K = [], B = [], n = 8, st = 0x755240, ns = [8, 5, 4][stufe];
  for (let i = 0; i < n; i++) { const t = i / (n - 1), a = i * 2.4 + R() * 0.7, y = h * (0.47 + 0.42 * Math.pow(t, 0.85)), r = breit * (t > 0.95 ? 0.35 : 2.55 * Math.sin(Math.PI * (0.32 + 0.6 * t))) * (0.85 + R() * 0.3); K.push([Math.cos(a) * r, y, Math.sin(a) * r, (1.55 + R() * 0.45) * (1.08 - t * 0.2) * Math.sqrt(breit)]); }
  for (const k of K) { B.push([k[0], k[1], k[2], k[3] * (stufe === 2 ? 1.22 : 0.92)]); const P = Array.from({ length: 5 }, (_, i) => { const a = i * 1.2566 + R(), u = -0.25 + R() * 1.0, q = Math.sqrt(1 - Math.min(0.9, u * u)), d = k[3] * 0.72; return [k[0] + Math.cos(a) * q * d, k[1] + u * d * 0.8, k[2] + Math.sin(a) * q * d, k[3] * (0.46 + R() * 0.2)]; }); if (stufe < 2) B.push(...P); }
  const top = [(R() - 0.5) * 0.8, h * 0.8, (R() - 0.5) * 0.8], F = laubfarbe(h * 0.34, h * 1.0);
  T.push(ast([0, -0.1, 0], [top[0] * 0.4, h * 0.4, top[2] * 0.4], 0.29, 0.2, ns, st), ast([top[0] * 0.4, h * 0.4, top[2] * 0.4], top, 0.2, 0.07, ns, st));
  if (stufe < 2) for (const [i, k] of K.entries()) { const u = clamp(k[1] / h - 0.24, 0.28, 0.7); T.push(ast([top[0] * u * 0.9, h * u, top[2] * u * 0.9], [k[0] * 0.9, k[1] - 0.2, k[2] * 0.9], 0.115 - i * 0.006, 0.045, stufe ? 3 : 5, st)); }
  krone(T, B, F, stufe === 2 ? 0 : stufe ? (i) => (i % 6 ? 0 : 1) : 1, sd, 0.92, 0.84);
  T.push(fetzen(R, B, [4700, 1500, 80][stufe], [0.145, 0.215, 0.7][stufe], F, 1.01, stufe ? 5 : 4, stufe ? 0 : 1500, 0.215));
  return mergeGeometries(T);
}
function kiefer(sd, stufe) {
  const fern = stufe > 0, R = rng(sd * 13), T = [ast([0, 0, 0], [0, 3, 0], 0.2, 0.14, 6, 0x4e3527)], h = 10.5 + R() * 3, n = stufe === 2 ? 6 : fern ? 12 : 17;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), r = lerp(fern ? 1.9 : 1.75, fern ? 0.26 : 0.2, Math.pow(t, 0.85)) * (0.9 + R() * 0.2), y = 1.1 + t * (h - 1.6), zack = stufe === 2 ? 6 : fern ? 12 : 26, P = [], C = [];
    const spitze = [0, y + (i === n - 1 ? 1.25 : Math.max(1.35 * (1 - t * 0.35), ((h - 1.6) / (n - 1)) * 1.75)), 0], c1 = new THREE.Color(0x23603f).lerp(new THREE.Color(0x3f8f4a), t * 0.5 + R() * 0.3), c2 = c1.clone().multiplyScalar(1.7);
    for (let k = 0; k < zack; k++) { const a = (k / zack) * 6.283 + R() * 0.1, b = ((k + 1) / zack) * 6.283, m = (a + b) / 2, rr = r * (0.78 + R() * 0.45), ab = y - 0.15 - R() * 0.35; const p = [spitze, [Math.cos(b) * r * 0.62, y + 0.18, Math.sin(b) * r * 0.62], [Math.cos(a) * r * 0.62, y + 0.18, Math.sin(a) * r * 0.62], [Math.cos(a) * r * 0.62, y + 0.18, Math.sin(a) * r * 0.62], [Math.cos(b) * r * 0.62, y + 0.18, Math.sin(b) * r * 0.62], [Math.cos(m) * rr, ab, Math.sin(m) * rr]]; p.forEach((q, j) => { P.push(...q); const c = j === 5 ? c2 : j === 0 ? c1.clone().multiplyScalar(0.7) : c1; C.push(c.r, c.g, c.b); }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const N = g.attributes.normal, Q = g.attributes.position; for (let k = 0; k < N.count; k++) { const a = Math.atan2(Q.getZ(k), Q.getX(k)); N.setXYZ(k, Math.cos(a) * 0.8, 0.6, Math.sin(a) * 0.8); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); T.push(laub(g, 0.35, 1 + (i >> 1)));
  }
  return mergeGeometries(T);
}
function busch(sd, stufe) {
  const fern = stufe > 0, R = rng(sd * 7 + 1), B = Array.from({ length: 5 }, (_, i) => [Math.cos(i * 1.3 + R()) * 0.42 * (i ? 1 : 0), 0.28 + R() * 0.16, Math.sin(i * 1.3 + R()) * 0.42 * (i ? 1 : 0), 0.34 + R() * 0.12]), F = laubfarbe(-0.1, 0.8), T = []; krone(T, B, F, fern ? 1 : 2, sd, 0.97);
  T.push(fetzen(R, B, [420, 110, 24][stufe], [0.062, 0.1, 0.2][stufe], F)); return mergeGeometries(T);
}
function farn(sd) { // Bodenkraut im Wald
  const R = rng(sd * 5 + 2), P = [], C = [], c = new THREE.Color();
  for (let i = 0; i < 16; i++) { const a = R() * 6.28, l = 0.3 + R() * 0.45, h = 0.2 + R() * 0.32, b = 0.05 + R() * 0.05, x = Math.cos(a), z = Math.sin(a), M = [x * l * 0.5, h, z * l * 0.5], E = [x * l, h * 0.55, z * l]; c.setHSL(0.31 + R() * 0.08, 0.42, 0.16 + R() * 0.12); for (const p of [[-z * b * 0.4, 0, x * b * 0.4], [z * b, h, -x * b, 1], M, [z * b * 0.8 + M[0], M[1], -x * b * 0.8 + M[2]], [-z * b * 0.8 + M[0], M[1], x * b * 0.8 + M[2]], E]) { P.push(p[0], p[1], p[2]); C.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return laub(g, 0, 1);
}
function horst(sd) { // hohes Grasbueschel mit gelben Bluetenrispen
  const R = rng(sd * 11 + 3), P = [], C = [], N = [], c = new THREE.Color(), ecke = (p, f) => { P.push(...p); N.push(0, 1, 0); c.set(f); C.push(c.r, c.g, c.b); };
  for (let i = 0; i < 24; i++) {
    const a = R() * 6.28, gelb = R() < 0.42, h = (gelb ? 0.5 : 0.3) + R() * 0.42, l = 0.04 + R() * 0.2, b = 0.009 + R() * 0.009, x = Math.cos(a), z = Math.sin(a), ox = (R() - 0.5) * 0.2, oz = (R() - 0.5) * 0.2, S = [ox + x * l, h, oz + z * l];
    ecke([ox - z * b, 0, oz + x * b], 0x4c7a2a); ecke([ox + z * b, 0, oz - x * b], 0x4c7a2a); ecke(S, gelb ? 0xd8cc50 : 0xa8cc4e);
    if (gelb) for (let k = 0; k < 5; k++) { const y = S[1] - k * 0.055, m = 1 - (k * 0.055) / h, X = ox + x * l * m, Z = oz + z * l * m, w = 0.024 + 0.006 * k, q = k * 1.1 + R(), u = Math.cos(q) * w, v = Math.sin(q) * w, f = R() < 0.6 ? 0xf0d84e : 0xd8b83a; ecke([X - u, y - 0.03, Z - v], f); ecke([X + u, y - 0.03, Z + v], f); ecke([X, y + 0.045, Z], 0xfaec7c); }
  }
  const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return laub(g, 0.05, 1);
}
const BAU = { horst: [horst, 3, 0.7], kugel: [kugelbaum, 3, 3.4], hoch: [hochbaum, 4, 7.5], kiefer: [kiefer, 2, 7], busch: [busch, 3, 0.8], farn: [farn, 2, 0.6] }, GEO = new Map();
const hole = (typ, nr, stufe) => { const k = `${typ}|${nr}|${stufe}`; if (!GEO.has(k)) GEO.set(k, BAU[typ][0](nr + 1, stufe)); return GEO.get(k); };

export function laubstoff(M, ton = 0xffffff) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: ton, side: THREE.DoubleSide, envMapIntensity: 0.4 }), tu = TEX.tupfen();
  m.onBeforeCompile = (s) => {
    s.uniforms.tupf = { value: tu };
    s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float laub; varying float vL; varying vec3 vO, vA; varying float vTon; void main() {')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vL=laub; vO=position; vA=abs(normal); vTon=0.;
      #ifdef USE_INSTANCING
       vTon=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*437.5);
      #endif`);
    // Tupfen wachsen stufenlos mit der Entfernung mit (bleiben im Bild etwa gleich gross), sonst werden ferne Kronen zu glatten Baellen
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform sampler2D tupf; varying float vL; varying vec3 vO, vA; varying float vTon; vec3 tpf;
      vec3 tupfe(vec2 q, float d){ float L=log2(max(d,5.)/5.); float a=floor(L), f=L-a, s=1.75*exp2(-a); return mix(textureLod(tupf,q*s,.7).rgb,textureLod(tupf,q*s*.5+.31,.7).rgb,f); }
      void main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 tq = vA.y>vA.x&&vA.y>vA.z ? vO.xz : vA.x>vA.z ? vO.zy : vO.xy; float td=length(vViewPosition);
      if(vL>.1){ tpf=tupfe(tq,td); float gr=textureLod(tupf,tq*.07+.3,1.).b; float hl=clamp((tpf.b-.56)*1.45+.5+(gr-.55)*.5,0.,1.); diffuseColor.rgb*=mix(vec3(.26,.40,.54),vec3(1.74,1.58,.98),hl); diffuseColor.rgb*=mix(vec3(.84,.96,1.10),vec3(1.16,1.05,.80),vTon); }`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
      if(vL>.01&&vL<.1) normal=normalize(normal*.4+directionalLights[0].direction); // Rispen leuchten in der Sonne
      #endif
      if(vL>.1){ if(!gl_FrontFacing&&vL<.9) normal=-normal; normal=normalize(normal+vec3((tpf.rg-.5)*1.5,0.)*min(1.,vL*1.4));
       #if NUM_DIR_LIGHTS > 0
        vec3 so=directionalLights[0].direction; float nd=dot(normal,so); normal=normalize(normal+so*max(0.,.3-nd)*.6); // Licht scheint durchs Laub
        float ge=max(0.,dot(-normalize(vViewPosition),so)); totalEmissiveRadiance+=diffuseColor.rgb*directionalLights[0].color*vec3(.34,.30,.06)*ge*ge*smoothstep(.35,.85,tpf.b);
       #endif
      }`);
  };
  m.customProgramCacheKey = () => 'laub3';
  return m;
}
// liste: [{typ:'kugel'|'hoch'|'kiefer'|'busch'|'farn', x, z, y?, s?, r?, nr?}]
export class Wald {
  constructor(M, liste, { periode = 0, nah = 48, mitte = 125, weit = 520, linie = true, schatten = true, ton = 0xffffff, schattenradius = 30, wiegen = 1, aus = [] } = {}) {
    Object.assign(this, { periode, nah, mitte, weit, schattenradius, wiegen, aus }); this.g = new THREE.Group(); const m = laubstoff(M, ton), G = new Map();
    liste.forEach((q, i) => { const nr = (q.nr ?? i) % BAU[q.typ][1], k = q.typ + '|' + nr; if (!G.has(k)) G.set(k, { typ: q.typ, nr, L: [] }); const s = q.s ?? 1; G.get(k).L.push([q.x, q.y || 0, q.z, s, q.r ?? (q.x * 7.7 + q.z * 3.1) % 6.283, s * (1 + (((Math.abs(q.x) * 13.3) % 1) - 0.4) * 0.2)]); });
    this.A = [...G.values()].map((a) => { const mal = periode ? Math.ceil((2 * weit) / periode) + 1 : 1, kraut = a.typ === 'farn' || a.typ === 'horst', neu = (stufe) => { const I = new THREE.InstancedMesh(hole(a.typ, a.nr, stufe), m, a.L.length * mal); I.frustumCulled = false; I.castShadow = schatten && stufe < 2; I.receiveShadow = stufe < 2; I.count = 0; I.renderOrder = 1 + stufe; if (linie && !stufe) tusche(I, { instanzen: true, weich: true }); else I.userData.kind = 'noink'; this.g.add(I); return I; }; return { ...a, mal, R: BAU[a.typ][2], N: kraut ? [neu(0)] : [neu(0), neu(1), neu(2)] }; });
    this.F = new THREE.Frustum(); this.M = new THREE.Matrix4(); this.kugel = new THREE.Sphere(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler();
  }
  zeige(t, cam, fokus) {
    cam.updateMatrixWorld(); this.F.setFromProjectionMatrix(this.M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert()));
    const c = cam.getWorldPosition(new V()), P = this.periode, sr = this.schattenradius ** 2;
    for (const a of this.A) {
      const Q = [], n = [0, 0, 0], nah2 = this.nah ** 2 * Math.min(1, a.R / 3), mit2 = this.mitte ** 2 * Math.min(1, a.R / 3);
      for (const b of a.L) {
        const k0 = P ? Math.ceil((c.x - this.weit - b[0]) / P) : 0, k1 = P ? Math.floor((c.x + this.weit - b[0]) / P) : 0;
        for (let k = k0; k <= k1; k++) {
          const x = b[0] + k * P, d2 = (x - c.x) ** 2 + (b[2] - c.z) ** 2; if (d2 > this.weit * this.weit || (a.R < 1 && d2 > (a.typ === 'farn' ? 1600 : 6400)) || this.aus.some((q) => x > q[0] && x < q[1] && b[2] > q[2] && b[2] < q[3])) continue;
          this.kugel.center.set(x, b[1] + a.R * b[3] * 0.9, b[2]); this.kugel.radius = a.R * b[3]; const sicht = this.F.intersectsSphere(this.kugel);
          if (!sicht && !(fokus && (x - fokus.x) ** 2 + (b[2] - fokus.z) ** 2 < sr)) continue;
          Q.push([d2, x, b, a.N.length < 2 || (sicht && d2 < nah2) ? 0 : d2 < mit2 || !sicht ? 1 : 2]);
        }
      }
      Q.sort((p, q) => p[0] - q[0] || p[1] - q[1]); // vorn zuerst: verdeckte Blaetter kosten dann nichts
      for (const [d2, x, b, s] of Q) { const w = this.wiegen * (0.006 * Math.sin(t * 1.3 + x) + 0.004 * Math.sin(t * 2.3 + b[2])); const gr = a.R < 1 ? clamp((a.typ === 'farn' ? 40 : 80) * 0.05 - Math.sqrt(d2) * 0.05) : 1; this.M.compose(this.kugel.center.set(x, b[1], b[2]), this.q.setFromEuler(this.e.set(w, b[4], w * 0.7)), _s.set(b[3] * gr, b[5] * gr, b[3] * gr)); a.N[s].setMatrixAt(n[s]++, this.M); }
      a.N.forEach((I, i) => { I.count = n[i]; I.instanceMatrix.needsUpdate = true; });
    }
  }
}
const _s = new V();
// Hecke: Kasten mit unruhiger Oberflaeche + Blattfetzen, laengs x (Laenge l), mit Bau-Werkstoff 'hecke'
export function hecke(bau, l, h, t, p, { r = [0, 0, 0], seed = 1, c = 0x5fa53a } = {}) {
  const nx = Math.max(4, Math.round(l * 3.2)), g = new THREE.BoxGeometry(l, h, t, nx, Math.max(3, Math.round(h * 4)), Math.max(3, Math.round(t * 4))), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 0.09 * rau(x * 3 + seed, y * 4, z * 4), o = y > h * 0.49 ? 1 : 0; P.setXYZ(i, x + k * 0.5, y + (o ? k * 1.3 : 0) - (o && Math.abs(z) > t * 0.45 ? 0.07 : 0), z + k * Math.sign(z || 1)); }
  g.computeVertexNormals(); const col = new THREE.Color(c), F = (k, x, y) => k.copy(col).multiplyScalar(0.62 + 0.62 * clamp((y - p[1]) / h));
  bau.geo('hecke', g.translate(0, h / 2, 0), { p, r, farbe: F });
  return bau;
}
