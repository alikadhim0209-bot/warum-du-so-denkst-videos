// Folge "koffer": Haende, Arme, Beine aus der Ich-Sicht. Schwarze Tusche-Schlaeuche wie bei den Strichfiguren, aber echt dreidimensional:
// Finger legen sich aussen um einen Griff (Achse a, Handflaeche auf der Seite u, Finger laufen ueber die Seite w = a x u).
import * as THREE from 'three';
import { newId } from './engine.js';
const V = THREE.Vector3, PI = Math.PI;
const kl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// Tusche mit feinem hellen Rand, damit sich Finger voneinander und vom Koffer loesen
export function tinte(farbe = 0x21141d, { rand = 0xb59aa4, staerke = 0.55, rau = 0.3 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: farbe, roughness: rau, metalness: 0, envMapIntensity: 0.7 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uR = { value: new THREE.Color(rand) }; s.uniforms.uS = { value: staerke };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uR; uniform float uS;')
      .replace('#include <opaque_fragment>', '{ float f=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.); outgoingLight+=uR*uS*smoothstep(.55,.95,f)*(.35+.65*smoothstep(-.6,.7,normal.y)); }\n#include <opaque_fragment>');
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
export class Hand {
  // seite 1: Daumen liegt bei -a, -1: bei +a. m = Groesse
  constructor(mat, { seite = 1, m = 1, arm = 0.03 } = {}) {
    Object.assign(this, { seite, m, armr: arm }); const id = newId(); this.g = new THREE.Group(); this.F = Array.from({ length: 4 }, () => new Rohr(mat, { N: 20, K: 12, id })); this.D = new Rohr(mat, { N: 16, K: 12, id }); this.A = new Rohr(mat, { N: 30, K: 16, id });
    this.P = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 22), mat); this.P.userData.oid = id; this.P.userData.soft = true; this.P.castShadow = this.P.receiveShadow = true; this.P.frustumCulled = false; this.g.add(this.P, this.D.m, this.A.m, ...this.F.map((f) => f.m));
  }
  // G Griffmitte, a Achse, u Richtung zur Handflaeche, rh Griffdicke, zu 0..1 (offen .. geschlossen), von Schulter/Armansatz, knick Versatz des Ellbogens, heb Abstand der Hand vom Griff, zitter
  zeige({ G, a, u, rh = 0.014, zu = 1, von, knick = [0, -0.06, 0], heb = 0, sichtbar = true, streck, dick = 1, spreiz = 0 }) {
    this.g.visible = sichtbar; if (!sichtbar) return this;
    const m = this.m, rf = 0.0152 * m, A = a.clone().normalize(), U = u.clone().addScaledVector(A, -u.dot(A)).normalize(), W = new V().crossVectors(A, U), c0 = G.clone().addScaledVector(U, heb), s = this.seite;
    const ro = (phi) => huelle(rh, phi), pol = (phi, rad, q) => c0.clone().addScaledVector(A, q).addScaledVector(U, Math.cos(phi) * rad).addScaledVector(W, Math.sin(phi) * rad), gr = PI / 180;
    const hoch = ro(0) + 0.036 * m, C = c0.clone().addScaledVector(U, hoch).addScaledVector(W, -0.006 * m); this.mitte = C;
    this.P.position.copy(C); this.P.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(A, U, W)); this.P.scale.set(0.061 * m, 0.037 * m, 0.047 * m);
    // Finger: vom Knoechel ueber die Aussenseite unter den Griff, Spitzen auf der Daumenseite
    this.F.forEach((f, i) => {
      const q = (i - 1.5) * 0.0315 * m, kurz = [0.94, 1.04, 1, 0.86][s > 0 ? i : 3 - i], kn = C.clone().addScaledVector(A, q).addScaledVector(W, 0.036 * m).addScaledVector(U, 0.004 * m), zug = zu < 1 ? Math.max(0, zu) : 1;
      const Z = [[78, 0.010], [112, 0.002], [160, 0.0005], [205, 0.0005], [236 * (kurz * 0.35 + 0.65), 0.0005]].map(([g, mehr]) => { const phi = g * gr; return pol(phi, ro(phi) + rf + mehr * m, q); });
      const ri = W.clone().multiplyScalar(0.9).addScaledVector(U, -0.32).addScaledVector(A, (i - 1.5) * (0.16 + spreiz)).normalize(), O = [1, 2, 3, 4, 5].map((k) => kn.clone().addScaledVector(ri, k * 0.0205 * m * kurz).addScaledVector(U, -0.0016 * k * k * m));
      const P = [kn, ...Z.map((z, k) => { const v = kl(zug * 1.5 - k * 0.1), x = O[k].clone().lerp(z, v * v * (3 - 2 * v)); // nie in den Griff hinein
        const d = x.clone().sub(c0), la = d.dot(A), e = d.addScaledVector(A, -la), phi = Math.atan2(e.dot(W), e.dot(U)), min = ro(phi) + rf, l = e.length(); return l < min ? x.addScaledVector(e.normalize(), min - l) : x; })];
      f.setze(P, (v) => rf * (1.06 - 0.16 * v));
    });
    { const q = -s * 0.05 * m, st = C.clone().addScaledVector(A, q * 0.8).addScaledVector(W, -0.02 * m), zug = kl(zu), Z = [[-62, 0.014, -s * 0.061], [-98, 0.003, -s * 0.045], [-122, 0.0015, -s * 0.022], [-132, 0.0012, s * 0.004]].map(([g, mehr, l]) => { const phi = g * gr; return pol(phi, ro(phi) + rf * 1.1 + mehr * m, l * m); }), ri = A.clone().multiplyScalar(-s * 0.85).addScaledVector(U, -0.35).addScaledVector(W, -0.05).normalize(), O = [1, 2, 3, 4].map((k) => st.clone().addScaledVector(ri, k * 0.021 * m));
      this.D.setze([st, ...Z.map((z, k) => O[k].lerp(z, zug))], (v) => rf * (1.16 - 0.18 * v)); }
    const hg = C.clone().addScaledVector(U, 0.03 * m).addScaledVector(W, -0.012 * m), ar = this.armr * dick; if (von) { const mi = hg.clone().lerp(von, 0.5).add(new V(...knick)), ri = von.clone().sub(hg).normalize().multiplyScalar(0.62).addScaledVector(U, 0.55), vor = hg.clone().addScaledVector(streck || ri.normalize(), 0.085 * m); this.A.setze([C.clone(), hg, vor, mi, von], (v) => ar * (0.86 + 0.14 * kl(v * 4))); }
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
