// Folge "liveshow" (uebernommen aus koffer_hand.js, dazu Jackenaermel): Haende, Arme, Beine aus der Ich-Sicht. Schwarze Tusche-Schlaeuche wie bei den Strichfiguren, aber echt dreidimensional:
// Finger legen sich aussen um einen Griff (Achse a, Handflaeche auf der Seite u, Finger laufen ueber die Seite w = a x u).
import * as THREE from 'three';
import { newId } from './engine.js';
const V = THREE.Vector3, PI = Math.PI;
const misch2 = (a, b, u) => a + (b - a) * u;
const kl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// Matte Tusche mit feiner heller Kontur um jeden Finger (wie die Haende der Strichfiguren), kein Glanz. kante: Anteil am Rand
export function tinte(farbe = 0x21141d, { rand = 0xc3a3b0, kante = 0.3, staerke = 1, rau = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: farbe, roughness: rau, metalness: 0, envMapIntensity: rau < 1 ? 0.7 : 0.35 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uR = { value: new THREE.Color(rand) }; s.uniforms.uS = { value: staerke }; s.uniforms.uK = { value: kante };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uR; uniform float uS, uK;')
      .replace('#include <opaque_fragment>', '{ float f=abs(dot(normalize(vNormal),normalize(vViewPosition))), w=fwidth(f)+.02; outgoingLight=min(outgoingLight,diffuseColor.rgb*2.2); outgoingLight=mix(outgoingLight,uR*.8,uS*(1.-smoothstep(uK-w,uK+w,f))); }\n#include <opaque_fragment>');
  };
  return m;
}
// Schlauch mit runden Enden durch beliebige Punkte, wird je Bild neu gelegt
export class Rohr {
  constructor(mat, { N = 22, K = 14, id = newId() } = {}) {
    this.N = N; this.K = K; this.C = 4; const R = (this.R = N + 2 * this.C), g = (this.geo = new THREE.BufferGeometry()), I = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(R * (K + 1) * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(R * (K + 1) * 3), 3));
    for (let i = 0; i < R - 1; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setIndex(I); this.m = new THREE.Mesh(g, mat); this.m.frustumCulled = false; this.m.castShadow = this.m.receiveShadow = true; this.m.userData.oid = id; this.m.userData.soft = true;
  }
  // r: Zahl oder (u) => Radius
  setze(P, r) {
    const { N, K, C } = this, kurve = P.length > 2 ? new THREE.CatmullRomCurve3(P, false, 'centripetal') : new THREE.LineCurve3(P[0], P[1]), Q = Array.from({ length: N }, (_, i) => kurve.getPoint(i / (N - 1))), f = typeof r === 'function' ? r : () => r;
    const p = this.geo.attributes.position, n = this.geo.attributes.normal, T = Q.map((q, i) => Q[Math.min(N - 1, i + 1)].clone().sub(Q[Math.max(0, i - 1)]).normalize()); let e = Math.abs(T[0].y) < 0.9 ? new V(0, 1, 0) : new V(1, 0, 0); e.addScaledVector(T[0], -e.dot(T[0])).normalize(); let j = 0; const b = new V(), d = new V(), x = new V();
    const ring = (c, t, rad, nt) => { b.crossVectors(t, e); for (let k = 0; k <= K; k++) { const a = (k / K) * 2 * PI; d.copy(e).multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)); x.copy(c).addScaledVector(d, rad); p.setXYZ(j, x.x, x.y, x.z); d.multiplyScalar(Math.sqrt(Math.max(0, 1 - nt * nt))).addScaledVector(t, nt); n.setXYZ(j, d.x, d.y, d.z); j++; } };
    const r0 = f(0), r1 = f(1);
    for (let i = 0; i < C; i++) { const a = (PI / 2) * (1 - i / C); ring(Q[0].clone().addScaledVector(T[0], -Math.sin(a) * r0), T[0], Math.cos(a) * r0 + 1e-5, -Math.sin(a)); }
    for (let i = 0; i < N; i++) { e.addScaledVector(T[i], -e.dot(T[i])).normalize(); ring(Q[i], T[i], f(i / (N - 1)), 0); }
    for (let i = 1; i <= C; i++) { const a = (PI / 2) * (i / C); ring(Q[N - 1].clone().addScaledVector(T[N - 1], Math.sin(a) * r1), T[N - 1], Math.cos(a) * r1 + 1e-5, Math.sin(a)); }
    p.needsUpdate = n.needsUpdate = true; return this;
  }
}
// Abstand der Griffoberflaeche von der Achse in Richtung phi (0 = zur Handflaeche u, +90 Grad = zu w): rund oder abgerundeter Kasten [halb u, halb w]
const huelle = (rh, phi) => { if (typeof rh === 'number') return rh; const c = Math.abs(Math.cos(phi)), s = Math.abs(Math.sin(phi)), e = 4; return 1 / Math.pow(Math.pow(c / rh[0], e) + Math.pow(s / rh[1], e), 1 / e); };
// Handruecken: vorn breit (Knoechelreihe), hinten schmal (Handgelenk). x quer, y Handruecken, z nach vorn, Ursprung = Knoechelreihe
function ruecken() {
  const N = 26, K = 28, P = [], I = [], L = 0.08;
  for (let i = 0; i <= N; i++) { const u = i / N, v = 0.5 - 0.5 * Math.cos(u * PI), z = -L * v + 0.006, kap = Math.min(Math.sqrt(Math.max(0, 1 - (1 - kl(v / 0.13)) ** 2)), Math.sqrt(Math.max(0, 1 - kl((v - 0.9) / 0.1) ** 2))), b = (0.063 - 0.04 * v ** 1.2) * (0.35 + 0.65 * kap) * (kap > 0 ? 1 : 0), d = (0.0165 + 0.004 * Math.sin(v * PI)) * kap;
    for (let k = 0; k <= K; k++) { const a = (k / K) * 2 * PI, c = Math.cos(a), q = Math.sin(a); P.push(b * Math.sign(c) * Math.abs(c) ** 0.8, d * Math.sign(q) * Math.abs(q) ** 0.8, z); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export class Hand {
  // seite 1: Daumen liegt bei -a, -1: bei +a. m = Groesse. matArm: Arm ohne breite Kontur
  constructor(mat, { seite = 1, m = 1, arm = 0.02, matArm = mat, aermel, bund, weit = 1 } = {}) {
    Object.assign(this, { seite, m, armr: arm, weit }); const id = newId(); this.g = new THREE.Group(); this.F = Array.from({ length: 4 }, () => new Rohr(mat, { N: 26, K: 14, id })); this.D = new Rohr(mat, { N: 18, K: 14, id }); this.A = new Rohr(matArm, { N: 34, K: 18, id });
    this.P = new THREE.Mesh(ruecken(), mat); this.P.userData.oid = id; this.P.userData.soft = true; this.P.castShadow = this.P.receiveShadow = true; this.P.frustumCulled = false; if (aermel) { this.S = new Rohr(aermel, { N: 30, K: 20 }); this.B = new Rohr(bund || aermel, { N: 8, K: 20 }); this.g.add(this.S.m, this.B.m); } this.g.add(this.P, this.D.m, this.A.m, ...this.F.map((f) => f.m));
  }
  // G Griffmitte, a Achse, u Seite, auf der der Handruecken liegt (Finger laufen von dort ueber w = a x u), rh Griffdicke, zu 0..1 (offen .. geschlossen), von Schulter,
  // ab Winkel der Knoechel um den Griff (Grad ab u), vorn Richtung Handgelenk -> Knoechel (sonst aus Griff und Arm), heb Abstand vom Griff
  zeige({ G, a, u, rh = 0.014, zu = 1, von, knick = [0, -0.03, 0], heb = 0, sichtbar = true, vorn, dick = 1, spreiz = 0, ab = 28, end, reib = 0 }) {
    this.g.visible = sichtbar; if (!sichtbar) return this;
    const m = this.m, rf = 0.0148 * m, A = a.clone().normalize(), U = u.clone().addScaledVector(A, -u.dot(A)).normalize(), W = new V().crossVectors(A, U), c0 = G.clone().addScaledVector(U, heb), s = this.seite, gr = PI / 180;
    const ro = (phi) => huelle(rh, phi), pol = (phi, rad, q) => c0.clone().addScaledVector(A, q).addScaledVector(U, Math.cos(phi) * rad).addScaledVector(W, Math.sin(phi) * rad);
    const pk = ab * gr, KN = pol(pk, ro(pk) + rf + 0.014 * m, 0), tang = U.clone().multiplyScalar(-Math.sin(pk)).addScaledVector(W, Math.cos(pk)), armr = von ? KN.clone().sub(von).normalize() : tang.clone();
    const Fw = vorn ? vorn.clone().normalize() : tang.clone().multiplyScalar(0.55).addScaledVector(armr, 0.75).normalize(); const X = A.clone().addScaledVector(Fw, -A.dot(Fw)).normalize(), Y = new V().crossVectors(Fw, X);
    this.P.position.copy(KN); this.P.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Fw)); this.P.scale.setScalar(m); const HG = KN.clone().addScaledVector(Fw, -0.074 * m); this.mitte = KN.clone().addScaledVector(Fw, -0.04 * m); this.gelenk = HG;
    // Finger: Knoechel, ueber die sichtbare Seite des Griffs, Spitzen unter den Griff
    this.F.forEach((f, i) => {
      const q = (i - 1.5) * 0.0322 * m, kurz = [0.93, 1.03, 1, 0.86][s > 0 ? i : 3 - i], kn = KN.clone().addScaledVector(X, q).addScaledVector(Fw, -0.008 * m * Math.abs(i - 1.5)), zug = kl(zu), ende = end ? ab + (end - ab) * (0.75 + 0.25 * kurz) : misch2(ab + 130, 218, 0.5) * (0.4 + 0.6 * kurz);
      const Z = [0.16, 0.38, 0.62, 0.84, 1].map((v, n) => { const phi = (ab + 14 + (ende - ab - 14) * v) * gr; return pol(phi, ro(phi) + rf + [0.012, 0.004, 0.001, 0.0005, 0.0005][n] * m, q); });
      const ri = Fw.clone().addScaledVector(X, (i - 1.5) * (0.13 + spreiz)).normalize(), O = [1, 2, 3, 4, 5].map((k) => kn.clone().addScaledVector(ri, k * 0.0205 * m * kurz).addScaledVector(Y, -0.0016 * k * k * m));
      const P = [kn, ...Z.map((z, k) => { const v = kl(zug * 1.5 - k * 0.1), x = O[k].clone().lerp(z, v * v * (3 - 2 * v)); // nie in den Griff hinein
        const d = x.clone().sub(c0), la = d.dot(A), e = d.addScaledVector(A, -la), phi = Math.atan2(e.dot(W), e.dot(U)), min = ro(phi) + rf, l = e.length(); return l < min ? x.addScaledVector(e.normalize(), min - l) : x; })];
      f.setze(P, (v) => rf * (1.05 - 0.13 * v));
    });
    { // Daumen: gegenueber, auf der Seite des Handrueckens am Griff entlang
      const st = KN.clone().addScaledVector(X, -s * 0.034 * m).addScaledVector(Fw, -0.05 * m), zug = kl(zu), Z = [[ab - 62, 0.012, 0.066], [ab - 72, 0.003, 0.076], [ab - 84, 0.001, 0.082], [ab - 104, 0.0005, 0.083]].map(([g, mehr, l]) => { const phi = g * gr; return pol(phi, ro(phi) + rf * 1.08 + mehr * m, -s * (l + reib) * m); }), ri = X.clone().multiplyScalar(-s * 0.72).addScaledVector(Fw, 0.66).normalize(), O = [1, 2, 3, 4].map((k) => st.clone().addScaledVector(ri, k * 0.0195 * m));
      this.D.setze([st, ...Z.map((z, k) => O[k].lerp(z, zug))], (v) => rf * (1.14 - 0.14 * v)); }
    const ar = this.armr * dick; if (von) { const l = HG.distanceTo(von), v1 = HG.clone().addScaledVector(Fw, -Math.min(0.1 * m, l * 0.3)), mi = v1.clone().lerp(von, 0.5).add(new V(...knick)); this.A.setze(this.S ? [HG.clone().addScaledVector(Fw, 0.02 * m), HG.clone().addScaledVector(Fw, -0.02 * m), HG.clone().addScaledVector(Fw, -0.06 * m)] : [HG.clone().addScaledVector(Fw, 0.02 * m), HG.clone().addScaledVector(Fw, -0.02 * m), v1, mi, von], () => ar);
      if (this.S) { const q = this.weit, a0 = HG.clone().addScaledVector(Fw, -0.035 * m), a1 = HG.clone().addScaledVector(Fw, -0.065 * m), nk = new V(...knick); this.B.setze([a0, a1], 0.034 * q); this.S.setze([a1, v1.clone().lerp(von, 0.12).addScaledVector(nk, 0.35), mi, von], (w) => (0.034 + 0.03 * Math.min(1, w * 1.3)) * q); } }
    return this;
  }
}
// Bein: Huefte, Knie, Knoechel als Schlauch, dazu ein glaenzender Schuh (3D)
export function schuh(mat, { m = 1, sohle = 0x6a4a36 } = {}) { // Spitze nach +z, Ursprung Ferse unten
  const g = new THREE.Group(), id = newId(), s = new THREE.Shape(); s.moveTo(-0.045, 0); s.bezierCurveTo(-0.05, 0.1, -0.055, 0.24, -0.02, 0.275); s.bezierCurveTo(0.01, 0.29, 0.05, 0.28, 0.06, 0.2); s.bezierCurveTo(0.055, 0.12, 0.05, 0.06, 0.045, 0); s.bezierCurveTo(0.03, -0.035, -0.03, -0.035, -0.045, 0);
  const so = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 20 }).rotateX(PI / 2).scale(1, 1, 1), new THREE.MeshStandardMaterial({ color: sohle, roughness: 0.7 })); so.position.y = 0.024;
  const ob = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 20, 0, 2 * PI, 0, PI / 2), mat); ob.scale.set(0.052, 0.072, 0.1); ob.position.set(0.004, 0.022, 0.175); const fe = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 18, 0, 2 * PI, 0, PI / 2), mat); fe.scale.set(0.045, 0.088, 0.085); fe.position.set(0, 0.022, 0.045);
  const mi = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.1, 6, 14).rotateX(PI / 2 - 0.3), mat); mi.position.set(0, 0.062, 0.11); g.add(so, ob, fe, mi);
  const ba = new THREE.MeshStandardMaterial({ color: 0xe8e0d6, roughness: 0.8 }); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.0035, 0.034, 3, 8).rotateZ(PI / 2), ba); b.position.set(0, 0.096 - i * 0.008, 0.095 + i * 0.022); b.rotation.x = 0.3; g.add(b); b.userData.oid = id; }
  g.traverse((x) => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; x.userData.oid = id; } }); so.userData.oid = newId(); g.scale.setScalar(m); return g;
}
