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
  const N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const a = P.getX(i) - x, b = P.getY(i) - y, c = P.getZ(i) - z, l = Math.hypot(a, b, c) || 1, nx = N.getX(i) * 0.5 + (a / l) * 0.7, ny = N.getY(i) * 0.5 + (b / l) * 0.7, nz = N.getZ(i) * 0.5 + (c / l) * 0.7, q = Math.hypot(nx, ny, nz); N.setXYZ(i, nx / q, ny / q, nz / q); }
  return g;
}
// lose Blattfetzen auf den Ballen, brechen den Umriss auf
function fetzen(R, B, n, gr, farbe, aus = 1) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const b = B[(R() * B.length) | 0], u = R() * 1.7 - 0.72, a = R() * 6.283, q = Math.sqrt(Math.max(0, 1 - u * u)), N = new V(q * Math.cos(a), u, q * Math.sin(a)), P = N.clone().multiplyScalar(b[3] * (0.93 + R() * 0.2) * aus); P.y *= 0.88; P.add(new V(b[0], b[1], b[2]));
    const t = new V(R() - 0.5, R() - 0.5, R() - 0.5).cross(N).normalize(), s = N.clone().cross(t).addScaledVector(N, (R() - 0.35) * 1.3).normalize(), z = gr * (0.55 + R() * 0.9), an = R() * 6.28, ring = [];
    for (let j = 0; j < 5; j++) { const w = an + j * 1.2566, r = z * (j === 0 ? 1.5 : 0.55 + R() * 0.55); ring.push(P.clone().addScaledVector(t, Math.cos(w) * r).addScaledVector(s, Math.sin(w) * r)); }
    farbe(c, P.x, P.y, P.z, N.y, R()); const nn = N.clone().lerp(new V(0, 1, 0), 0.2).normalize();
    for (let j = 1; j < 4; j++) for (const p of [ring[0], ring[j], ring[j + 1]]) { pos.push(p.x, p.y, p.z); nor.push(nn.x, nn.y, nn.z); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
  return laub(g, 0.5, 2);
}
const HELL = new THREE.Color(0xb9e060), MITTE = new THREE.Color(0x5da23a), TIEF = new THREE.Color(0x1f5a44), _t = new THREE.Color();
const laubfarbe = (y0, y1, hell = 1) => (c, x, y, z, ny, zu = 0.5) => { const h = clamp((y - y0) / (y1 - y0)), k = clamp(0.18 + 0.42 * h + 0.36 * ny + (zu - 0.5) * 0.5); c.copy(TIEF).lerp(MITTE, clamp(k * 1.9)); c.lerp(_t.copy(HELL), clamp(k * 1.7 - 0.75)); c.multiplyScalar(hell); };

// Vorstadtbaum: Blumenkohlkrone
function kugelbaum(sd, fern) {
  const R = rng(sd * 97 + 5), T = [], h = 2.3 + R() * 0.6, B = [], n = 9 + (R() * 3 | 0), w = 1.55 + R() * 0.55;
  for (let i = 0; i < n; i++) { const a = i * 2.4 + R(), t = i / n, r = w * Math.sqrt(t) * (0.95 + R() * 0.3); B.push([Math.cos(a) * r, h + 2.55 - t * 1.75 + (R() - 0.5) * 0.5, Math.sin(a) * r, 0.98 + R() * 0.34 - t * 0.16]); }
  const f = [(R() - 0.5) * 0.5, h * 0.72, (R() - 0.5) * 0.4], ns = fern ? 5 : 10;
  T.push(ast([0, -0.1, 0], [f[0] * 0.5, h * 0.36, f[2] * 0.5], 0.27, 0.19, ns), ast([f[0] * 0.5, h * 0.35, f[2] * 0.5], f, 0.19, 0.16, ns));
  for (const b of B.slice(1, fern ? 4 : 7)) T.push(ast(f, [b[0] * 0.8, b[1] - 0.2, b[2] * 0.8], 0.12, 0.05, ns - 3));
  const F = laubfarbe(h + 0.2, h + 3.7);
  for (const [i, b] of B.entries()) T.push(laub(farbig(ballen(b[0], b[1], b[2], b[3], fern ? 1 : 3, sd * 3 + i), F), 1, 1 + i));
  T.push(fetzen(R, B, fern ? 50 : 420, fern ? 0.24 : 0.13, F));
  return mergeGeometries(T);
}
// Hoher Autobahnbaum: Stamm sichtbar, Krone aus vielen Blattfetzen in Etagen
function hochbaum(sd, fern) {
  const R = rng(sd * 41 + 9), T = [], h = 9.6 + R() * 3.2, B = [], n = 17;
  for (let i = 0; i < n; i++) { const t = i / (n - 1), a = i * 2.4 + R() * 0.7, y = h * (0.42 + 0.56 * t), br = (0.7 + 1.0 * Math.sin(Math.PI * Math.pow(t, 0.75) * 0.94 + 0.12)) * (1.55 + R() * 0.6), r = br * (0.45 + 0.55 * R()); B.push([Math.cos(a) * r, y, Math.sin(a) * r, 0.86 + R() * 0.62 - t * 0.22]); }
  const top = [(R() - 0.5) * 0.8, h * 0.82, (R() - 0.5) * 0.8], ns = fern ? 4 : 8, st = 0x6b4234;
  T.push(ast([0, -0.1, 0], [top[0] * 0.4, h * 0.45, top[2] * 0.4], 0.26, 0.17, ns, st), ast([top[0] * 0.4, h * 0.45, top[2] * 0.4], top, 0.17, 0.06, ns, st));
  for (const [i, b] of B.entries()) if (!(fern && i % 3)) { const k = clamp(b[1] / h - 0.16, 0.3, 0.8); T.push(ast([top[0] * k * 0.9, h * k, top[2] * k * 0.9], [b[0] * 0.92, b[1] - 0.1, b[2] * 0.92], 0.075, 0.03, 4, st)); }
  const F = laubfarbe(h * 0.36, h * 1.02);
  for (const [i, b] of B.entries()) T.push(laub(farbig(ballen(b[0], b[1], b[2], b[3] * 0.86, fern ? 0 : 1, sd * 3 + i, 0.8), F), 1, 1 + i));
  T.push(fetzen(R, B, fern ? 130 : 1100, fern ? 0.42 : 0.2, F, 1.02));
  return mergeGeometries(T);
}
function kiefer(sd, fern) {
  const R = rng(sd * 13), T = [ast([0, 0, 0], [0, 3, 0], 0.2, 0.14, 6, 0x4e3527)], h = 10.5 + R() * 3, n = fern ? 8 : 17;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), r = lerp(fern ? 2.1 : 1.75, fern ? 0.42 : 0.2, Math.pow(t, 0.85)) * (0.9 + R() * 0.2), y = 1.1 + t * (h - 1.6), zack = fern ? 9 : 26, P = [], C = [];
    const spitze = [0, y + Math.max(1.35 * (1 - t * 0.35), ((h - 1.6) / (n - 1)) * 1.75), 0], c1 = new THREE.Color(0x1d4f3d).lerp(new THREE.Color(0x2f7a4c), t * 0.6 + R() * 0.25), c2 = c1.clone().multiplyScalar(1.55);
    for (let k = 0; k < zack; k++) { const a = (k / zack) * 6.283 + R() * 0.1, b = ((k + 1) / zack) * 6.283, m = (a + b) / 2, rr = r * (0.78 + R() * 0.45), ab = y - 0.15 - R() * 0.35; const p = [spitze, [Math.cos(b) * r * 0.62, y + 0.18, Math.sin(b) * r * 0.62], [Math.cos(a) * r * 0.62, y + 0.18, Math.sin(a) * r * 0.62], [Math.cos(a) * r * 0.62, y + 0.18, Math.sin(a) * r * 0.62], [Math.cos(b) * r * 0.62, y + 0.18, Math.sin(b) * r * 0.62], [Math.cos(m) * rr, ab, Math.sin(m) * rr]]; p.forEach((q, j) => { P.push(...q); const c = j === 5 ? c2 : j === 0 ? c1.clone().multiplyScalar(0.7) : c1; C.push(c.r, c.g, c.b); }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const N = g.attributes.normal, Q = g.attributes.position; for (let k = 0; k < N.count; k++) { const a = Math.atan2(Q.getZ(k), Q.getX(k)); N.setXYZ(k, Math.cos(a) * 0.8, 0.6, Math.sin(a) * 0.8); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); T.push(laub(g, 0.35, 1 + i));
  }
  return mergeGeometries(T);
}
function busch(sd, fern) {
  const R = rng(sd * 7 + 1), B = Array.from({ length: 5 }, (_, i) => [Math.cos(i * 1.3 + R()) * 0.42 * (i ? 1 : 0), 0.28 + R() * 0.16, Math.sin(i * 1.3 + R()) * 0.42 * (i ? 1 : 0), 0.34 + R() * 0.12]), F = laubfarbe(-0.1, 0.8), T = B.map((b, i) => laub(farbig(ballen(b[0], b[1], b[2], b[3], fern ? 1 : 2, sd + i), F), 1, 1 + i));
  T.push(fetzen(R, B, fern ? 30 : 170, 0.07, F)); return mergeGeometries(T);
}
function farn(sd) { // Bodenkraut im Wald
  const R = rng(sd * 5 + 2), P = [], C = [], c = new THREE.Color();
  for (let i = 0; i < 16; i++) { const a = R() * 6.28, l = 0.3 + R() * 0.45, h = 0.2 + R() * 0.32, b = 0.05 + R() * 0.05, x = Math.cos(a), z = Math.sin(a), M = [x * l * 0.5, h, z * l * 0.5], E = [x * l, h * 0.55, z * l]; c.setHSL(0.31 + R() * 0.08, 0.42, 0.16 + R() * 0.12); for (const p of [[-z * b * 0.4, 0, x * b * 0.4], [z * b, h, -x * b, 1], M, [z * b * 0.8 + M[0], M[1], -x * b * 0.8 + M[2]], [-z * b * 0.8 + M[0], M[1], x * b * 0.8 + M[2]], E]) { P.push(p[0], p[1], p[2]); C.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return laub(g, 0, 1);
}
function horst(sd) { // hohes Grasbueschel mit gelben Spitzen
  const R = rng(sd * 11 + 3), P = [], C = [], N = [], c = new THREE.Color();
  for (let i = 0; i < 22; i++) { const a = R() * 6.28, h = 0.3 + R() * 0.45, l = 0.05 + R() * 0.24, b = 0.008 + R() * 0.008, x = Math.cos(a), z = Math.sin(a), ox = (R() - 0.5) * 0.16, oz = (R() - 0.5) * 0.16, gelb = R() < 0.4; for (const [p, u] of [[[ox - z * b, 0, oz + x * b], 0], [[ox + z * b, 0, oz - x * b], 0], [[ox + x * l, h, oz + z * l], 1]]) { P.push(...p); N.push(0, 1, 0); c.set(u ? (gelb ? 0xf0dc58 : 0xa8cc4e) : 0x4c7a2a); C.push(c.r, c.g, c.b); } if (gelb) { const q = [ox + x * l, h, oz + z * l]; for (let k = 0; k < 2; k++) for (const p of [[-0.018, -0.05, 0], [0.018, -0.05, 0], [0, 0.03, 0]]) { P.push(q[0] + (k ? p[2] : p[0]), q[1] + p[1], q[2] + (k ? p[0] : p[2])); N.push(0, 1, 0); c.set(0xffe45c); C.push(c.r, c.g, c.b); } } }
  const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return laub(g, 0, 1);
}
const BAU = { horst: [horst, 3, 0.7], kugel: [kugelbaum, 3, 3.4], hoch: [hochbaum, 4, 7.5], kiefer: [kiefer, 2, 7], busch: [busch, 3, 0.8], farn: [farn, 2, 0.6] }, GEO = new Map();
const hole = (typ, nr, fern) => { const k = `${typ}|${nr}|${fern}`; if (!GEO.has(k)) GEO.set(k, BAU[typ][0](nr + 1, fern)); return GEO.get(k); };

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
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D tupf; varying float vL; varying vec3 vO, vA; varying float vTon; void main() {')
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 tq = vA.y>vA.x&&vA.y>vA.z ? vO.xz : vA.x>vA.z ? vO.zy : vO.xy; vec3 tp=texture2D(tupf,tq*.42).rgb; vec3 tr=texture2D(tupf,tq*.13+.3).rgb;
      if(vL>.1){ float hl=mix(tp.b,tr.b,.3); diffuseColor.rgb*=mix(vec3(.50,.62,.74),vec3(1.42,1.36,1.02),hl); diffuseColor.rgb*=mix(vec3(.82,.95,1.12),vec3(1.16,1.05,.82),vTon); }`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      if(vL>.1){ normal=normalize(normal+vec3((tp.rg-.5)*1.5,0.)*min(1.,vL)+vec3((tr.rg-.5)*.6,0.)); if(!gl_FrontFacing&&vL<.9) normal=-normal; }`);
  };
  m.customProgramCacheKey = () => 'laub2';
  return m;
}
// liste: [{typ:'kugel'|'hoch'|'kiefer'|'busch'|'farn', x, z, y?, s?, r?, nr?}]
export class Wald {
  constructor(M, liste, { periode = 0, nah = 48, weit = 520, linie = true, schatten = true, ton = 0xffffff, schattenradius = 30, wiegen = 1, aus = [] } = {}) {
    Object.assign(this, { periode, nah, weit, schattenradius, wiegen, aus }); this.g = new THREE.Group(); const m = laubstoff(M, ton), G = new Map();
    liste.forEach((q, i) => { const nr = (q.nr ?? i) % BAU[q.typ][1], k = q.typ + '|' + nr; if (!G.has(k)) G.set(k, { typ: q.typ, nr, L: [] }); const s = q.s ?? 1; G.get(k).L.push([q.x, q.y || 0, q.z, s, q.r ?? (q.x * 7.7 + q.z * 3.1) % 6.283, s * (1 + (((Math.abs(q.x) * 13.3) % 1) - 0.4) * 0.2)]); });
    this.A = [...G.values()].map((a) => { const mal = periode ? Math.ceil((2 * weit) / periode) + 1 : 1, neu = (fern) => { const I = new THREE.InstancedMesh(hole(a.typ, a.nr, fern), m, a.L.length * mal); I.frustumCulled = false; I.castShadow = schatten; I.receiveShadow = true; I.count = 0; if (linie && !fern) tusche(I, { instanzen: true, weich: true }); else I.userData.kind = 'noink'; this.g.add(I); return I; }; return { ...a, mal, R: BAU[a.typ][2], N: neu(false), F: a.typ === 'farn' || a.typ === 'horst' ? null : neu(true) }; });
    this.F = new THREE.Frustum(); this.M = new THREE.Matrix4(); this.kugel = new THREE.Sphere(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler();
  }
  zeige(t, cam, fokus) {
    cam.updateMatrixWorld(); this.F.setFromProjectionMatrix(this.M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert()));
    const c = cam.getWorldPosition(new V()), P = this.periode, sr = this.schattenradius ** 2;
    for (const a of this.A) {
      let n = 0, f = 0; if (!P) { for (const b of a.L) b[6] = (b[0] - c.x) ** 2 + (b[2] - c.z) ** 2; a.L.sort((p, q) => p[6] - q[6] || p[0] - q[0]); } // vorn zuerst: verdeckte Blaetter kosten dann nichts
      for (const b of a.L) {
        const k0 = P ? Math.ceil((c.x - this.weit - b[0]) / P) : 0, k1 = P ? Math.floor((c.x + this.weit - b[0]) / P) : 0;
        for (let k = k0; k <= k1; k++) {
          const x = b[0] + k * P, d2 = (x - c.x) ** 2 + (b[2] - c.z) ** 2; if (d2 > this.weit * this.weit || (a.R < 1 && d2 > 1600) || this.aus.some((q) => x > q[0] && x < q[1] && b[2] > q[2] && b[2] < q[3])) continue;
          this.kugel.center.set(x, b[1] + a.R * b[3] * 0.9, b[2]); this.kugel.radius = a.R * b[3]; const sicht = this.F.intersectsSphere(this.kugel);
          if (!sicht && !(fokus && (x - fokus.x) ** 2 + (b[2] - fokus.z) ** 2 < sr)) continue;
          const nah = sicht && d2 < this.nah ** 2 * Math.min(1, a.R / 3), I = nah || !a.F ? a.N : a.F; if (!nah && !a.F) continue;
          const w = this.wiegen * (0.006 * Math.sin(t * 1.3 + x) + 0.004 * Math.sin(t * 2.3 + b[2]));
          this.M.compose(this.kugel.center.set(x, b[1], b[2]), this.q.setFromEuler(this.e.set(w, b[4], w * 0.7)), _s.set(b[3], b[5], b[3]));
          I.setMatrixAt(nah || !a.F ? n++ : f++, this.M);
        }
      }
      a.N.count = n; a.N.instanceMatrix.needsUpdate = true; if (a.F) { a.F.count = f; a.F.instanceMatrix.needsUpdate = true; }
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
