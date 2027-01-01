// Dicke Tuschekontur wie bei den Strichfiguren (schwarze Huelle hinter jedem Teil) und biegsame Schlaeuche mit Farbe je Ecke.
import * as THREE from 'three';
import { mesh, newId } from './engine.js';
const V = THREE.Vector3, TAU = Math.PI * 2;
export const konturMat = (k) => { const m = new THREE.MeshBasicMaterial({ color: 0x0b080d, side: THREE.DoubleSide, toneMapped: false }); m.onBeforeCompile = (q) => {
  q.vertexShader = 'varying vec3 kN; varying vec3 kP;\n' + q.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    { kN = normalize(normalMatrix * normal); float p = max(3., 192. * projectionMatrix[1][1] / max(.05, -mvPosition.z)), lw = clamp(.47 * pow(p, .58) / p, .036, .15) * .3 * ${k.toFixed(3)};
      mvPosition.xyz += kN * lw; kP = mvPosition.xyz; gl_Position = projectionMatrix * mvPosition; }`);
  q.fragmentShader = 'varying vec3 kN; varying vec3 kP;\n' + q.fragmentShader.replace('void main() {', 'void main() { if (dot(kN, kP) < 0.) discard;'); }; m.customProgramCacheKey = () => 'kontur' + k; return m; };
const MAT = new Map(), km = (k) => MAT.get(k) || MAT.set(k, konturMat(k)).get(k);
export const glatt = (g) => { const P = g.attributes.position, n0 = g.attributes.normal, M = new Map(), key = (i) => [P.getX(i), P.getY(i), P.getZ(i)].map((x) => Math.round(x * 2e4)).join(); for (let i = 0; i < P.count; i++) { const k = key(i), a = M.get(k) || M.set(k, [0, 0, 0]).get(k); a[0] += n0.getX(i); a[1] += n0.getY(i); a[2] += n0.getZ(i); } const N = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const a = M.get(key(i)), l = Math.hypot(...a) || 1; N.set([a[0] / l, a[1] / l, a[2] / l], i * 3); } const h = new THREE.BufferGeometry(); h.setAttribute('position', P); h.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (g.index) h.setIndex(g.index); return h; };
// lebt: Geometrie aendert sich je Bild (Huelle teilt sie)
export const kontur = (m, k = 1, lebt = false) => { const h = new THREE.Mesh(lebt ? m.geometry : glatt(m.geometry), km(k)); h.userData.kind = 'noink'; h.castShadow = h.receiveShadow = false; h.frustumCulled = false; m.add(h); return h; };
export const teil = (g, m, oid, o = {}) => { const x = mesh(g, m, { oid, ...o }); if (o.k) kontur(x, o.k); return x; };
// Schlauch: Punkte + Radius (u, winkel) -> [quer, hoch]; farbe (u, winkel 0=oben) -> THREE.Color
export class Schlauch {
  constructor(mat, { N = 24, K = 20, id = newId(), k = 1, farbe = null } = {}) {
    this.N = N; this.K = K; this.C = 4; const R = (this.R = N + 2 * this.C), g = (this.geo = new THREE.BufferGeometry()), I = [], n = R * (K + 1);
    for (const a of ['position', 'normal']) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    if (farbe) { const F = new Float32Array(n * 3), c = new THREE.Color(); for (let i = 0; i < R; i++) for (let q = 0; q <= K; q++) { const u = Math.min(1, Math.max(0, (i - this.C) / (N - 1))); farbe(c, u, (q / K) * TAU); F.set([c.r, c.g, c.b], (i * (K + 1) + q) * 3); } g.setAttribute('color', new THREE.BufferAttribute(F, 3)); }
    for (let i = 0; i < R - 1; i++) for (let q = 0; q < K; q++) { const a = i * (K + 1) + q, b = a + K + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(I);
    this.m = mesh(g, mat, { oid: id }); this.m.frustumCulled = false; if (k) kontur(this.m, k, true);
  }
  setze(P, r, oben = new V(0, 1, 0), platt = 1) {
    const { N, K, C } = this, L = P.length > 2 ? new THREE.CatmullRomCurve3(P, false, 'centripetal') : new THREE.LineCurve3(P[0], P[1]), Q = Array.from({ length: N }, (_, i) => L.getPoint(i / (N - 1))), f = typeof r === 'function' ? r : () => r, p = this.geo.attributes.position, n = this.geo.attributes.normal;
    const T = Q.map((q, i) => Q[Math.min(N - 1, i + 1)].clone().sub(Q[Math.max(0, i - 1)]).normalize()), e = oben.clone(); if (Math.abs(e.dot(T[0])) > 0.96) e.set(1, 0, 0); e.addScaledVector(T[0], -e.dot(T[0])).normalize(); const b = new V(), d = new V(), x = new V(); let j = 0;
    const ring = (c, t, rad, nt) => { b.crossVectors(t, e); for (let k = 0; k <= K; k++) { const a = (k / K) * TAU, ca = Math.cos(a), sa = Math.sin(a); d.copy(e).multiplyScalar(ca).addScaledVector(b, sa * platt); x.copy(c).addScaledVector(d, rad); p.setXYZ(j, x.x, x.y, x.z); d.copy(e).multiplyScalar(ca * platt).addScaledVector(b, sa).normalize().multiplyScalar(Math.sqrt(Math.max(0, 1 - nt * nt))).addScaledVector(t, nt); n.setXYZ(j, d.x, d.y, d.z); j++; } };
    const r0 = f(0), r1 = f(1), dr = (i) => (f(Math.min(1, (i + 1) / (N - 1))) - f(Math.max(0, (i - 1) / (N - 1)))), dl = (i) => Q[Math.min(N - 1, i + 1)].distanceTo(Q[Math.max(0, i - 1)]) || 1;
    for (let i = 0; i < C; i++) { const a = (Math.PI / 2) * (1 - i / C); ring(Q[0].clone().addScaledVector(T[0], -Math.sin(a) * r0), T[0], Math.cos(a) * r0 + 1e-5, -Math.sin(a)); }
    for (let i = 0; i < N; i++) { e.addScaledVector(T[i], -e.dot(T[i])).normalize(); const s = -dr(i) / dl(i); ring(Q[i], T[i], f(i / (N - 1)), s / Math.hypot(1, s)); }
    for (let i = 1; i <= C; i++) { const a = (Math.PI / 2) * (i / C); ring(Q[N - 1].clone().addScaledVector(T[N - 1], Math.sin(a) * r1), T[N - 1], Math.cos(a) * r1 + 1e-5, Math.sin(a)); }
    p.needsUpdate = n.needsUpdate = true; this.Q = Q; this.T = T; return this;
  }
}
