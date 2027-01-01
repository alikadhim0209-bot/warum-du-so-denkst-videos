// Folge "koffer": viel zu kleines Kinderfahrrad mit Stuetzraedern, Feldweg neben dem Gleis und der Busch, hinter dem der Fremde verschwindet. Fahrtrichtung +x
import * as THREE from 'three';
import { newId, rng } from './engine.js';
import { Bau, werkstoffe } from './aussen_bau.js';
const V = THREE.Vector3, PI = Math.PI;
export const WEG_Y = -0.74, RAD_Z = 4.35;
const mat = (c, r = 0.55) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
export class Kinderrad {
  constructor() {
    const g = (this.g = new THREE.Group()), ra = mat(0x3fb8a0), rf = mat(0x2a2228, 0.8), ge = mat(0xffcf4a), we = mat(0xf6eee0), R = 0.17; this.R = R; this.raeder = [];
    const n = (geo, m, p, el = g) => { const q = new THREE.Mesh(geo, m); q.position.set(...p); q.castShadow = true; q.userData.oid = newId(); el.add(q); return q; }, stab = (a, b, r, m, el = g) => { const A = new V(...a), B = new V(...b), q = n(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 12), m, A.clone().lerp(B, 0.5).toArray(), el); q.quaternion.setFromUnitVectors(new V(0, 1, 0), B.clone().sub(A).normalize()); return q; };
    for (const x of [-0.26, 0.28]) { const k = new THREE.Group(); k.position.set(x, R, 0); g.add(k); n(new THREE.TorusGeometry(R - 0.02, 0.022, 10, 36), rf, [0, 0, 0], k); n(new THREE.TorusGeometry(R - 0.045, 0.008, 8, 30), ge, [0, 0, 0], k); for (let i = 0; i < 4; i++) { const a = (i * PI) / 4; stab([-Math.cos(a) * 0.125, -Math.sin(a) * 0.125, 0], [Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0], 0.005, we, k); } n(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 12).rotateX(PI / 2), ge, [0, 0, 0], k); this.raeder.push(k); }
    for (const z of [-0.16, 0.16]) { const k = n(new THREE.TorusGeometry(0.05, 0.018, 8, 20), rf, [-0.28, 0.07, z]); stab([-0.26, R, 0], [-0.28, 0.07, z], 0.008, we); k.userData.oid = newId(); }
    stab([-0.26, R, 0], [0.0, 0.15, 0], 0.018, ra); stab([0.0, 0.15, 0], [0.2, 0.36, 0], 0.022, ra); stab([-0.26, R, 0], [-0.1, 0.36, 0], 0.016, ra); stab([0.0, 0.15, 0], [-0.12, 0.42, 0], 0.02, ra); stab([0.28, R, 0], [0.19, 0.52, 0], 0.018, ra); stab([0.19, 0.52, -0.14], [0.19, 0.52, 0.14], 0.013, we); for (const z of [-0.15, 0.15]) { const q = n(new THREE.CapsuleGeometry(0.018, 0.05, 4, 10).rotateX(PI / 2), ge, [0.19, 0.52, z]); q.userData.oid = newId(); }
    n(new THREE.CapsuleGeometry(0.045, 0.1, 6, 14).rotateZ(PI / 2), rf, [-0.13, 0.43, 0]); n(new THREE.BoxGeometry(0.13, 0.11, 0.18), mat(0xd9a869), [0.33, 0.42, 0]); stab([-0.3, 0.2, 0.02], [-0.34, 0.95, 0.02], 0.006, we); const fa = n(new THREE.BufferGeometry().setFromPoints([new V(0, 0, 0), new V(0, 0.16, 0), new V(-0.24, 0.08, 0)]), new THREE.MeshStandardMaterial({ color: 0xffcf4a, side: THREE.DoubleSide, roughness: 0.8 }), [-0.34, 0.79, 0.02]); fa.geometry.computeVertexNormals(); this.fahne = fa;
    this.kurbel = new THREE.Group(); this.kurbel.position.set(0, 0.16, 0); g.add(this.kurbel); stab([0, 0, -0.06], [0.08, 0, -0.06], 0.009, we, this.kurbel); stab([0, 0, 0.06], [-0.08, 0, 0.06], 0.009, we, this.kurbel); this.ped = [n(new THREE.BoxGeometry(0.07, 0.018, 0.06), rf, [0, 0, 0]), n(new THREE.BoxGeometry(0.07, 0.018, 0.06), rf, [0, 0, 0])]; n(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 20).rotateX(PI / 2), ge, [0, 0.16, 0]);
  }
  // w Kurbelwinkel, roll Radwinkel. Danach pedal(i) und griff() in Weltkoordinaten
  zeige(w, roll, t) { this.raeder.forEach((k) => (k.rotation.z = -roll)); this.kurbel.rotation.z = -w; this.ped.forEach((p, i) => { const a = -w + i * PI; p.position.set(Math.cos(a) * 0.08, 0.16 + Math.sin(a) * 0.08, i ? 0.1 : -0.1); }); this.fahne.rotation.y = 0.5 * Math.sin(t * 21); this.g.updateMatrixWorld(true); return this; }
  pedal(i) { return this.ped[i].getWorldPosition(new V()).add(new V(0, 0.03, 0)); }
  griff(s = -1) { return new V(0.19, 0.54, 0.14 * s).applyMatrix4(this.g.matrixWorld); }
}
export function feldweg(W) { const g = new THREE.Group(), q = new THREE.Mesh(new THREE.BoxGeometry(60, 0.5, 2.5), mat(0xd9bd92, 1)); q.position.set(0, WEG_Y - 0.25, 4.75); q.receiveShadow = true; q.userData.oid = newId(); g.add(q); const r = rng(5), M = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0xb7976c, 1), 260), m = new THREE.Matrix4(), steine = Array.from({ length: 260 }, () => [r() * 60, 3.6 + r() * 2.3, 0.5 + r() * 0.9]); M.userData.kind = 'noink'; g.add(M); g.zeige = (weg) => { steine.forEach(([x, z, s], i) => { m.makeScale(s * 1.4, s * 0.5, s).setPosition(((((x - weg) % 60) + 60) % 60) - 30 + 7, WEG_Y, z); M.setMatrixAt(i, m); }); M.instanceMatrix.needsUpdate = true; }; M.frustumCulled = false; return g; }

// Busch am Wegrand, dicht, aus vielen Kugeln; dazu Blaetter, die beim Hineinfahren auffliegen
export function busch() {
  const g = new THREE.Group(), R = rng(11), id = newId(), f = [0x6f9a48, 0x86a94a, 0x5d8a4a]; const b = new Bau(werkstoffe({})); for (let i = 0; i < 24; i++) { const x = (R() - 0.5) * 1.7, y = R() * 1.75 * (1 - 0.3 * Math.abs(x)); b.geo('hecke', new THREE.IcosahedronGeometry(0.4 + R() * 0.2, 2), { p: [x, y + 0.2, (R() - 0.5) * 0.5], c: f[i % 3], id: 880 + (i % 7) }); } g.add(b.fertig());
  const bl = Array.from({ length: 22 }, (_, i) => { const q = new THREE.Mesh(new THREE.CircleGeometry(0.06, 8).scale(1.6, 0.8, 1), new THREE.MeshStandardMaterial({ color: f[i % 3], side: THREE.DoubleSide, roughness: 1 })); q.userData.r = [R() - 0.5, R(), R() - 0.5, R() * 6]; q.userData.oid = newId(); g.add(q); return q; });
  g.stoss = (u) => { const w = u > 0 ? Math.exp(-u * 3) * Math.sin(u * 30) : 0; g.rotation.z = 0.07 * w; bl.forEach((q) => { const [a, b, c, d] = q.userData.r; q.visible = u > 0 && u < 1.6; q.position.set(a * (1 + 3.4 * u), 1.2 + b * 0.9 + (1.6 + b * 1.6) * u - 2.6 * u * u, 0.1 + c - 0.5); q.rotation.set(d + u * 7, d + u * 5, u * 4); }); }; return g;
}
