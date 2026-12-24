// Spritze: festes Objekt, rund 9 cm ohne Nadel. Ursprung = Fingerfluegel, +y = Nadelrichtung, x = Fluegelrichtung. kolben(k): 0 = aufgezogen, 1 = eingedrueckt.
import * as THREE from 'three'; import { mat } from '/maschine.js';
export const MASS = { R: .0070, L: .056, FX: .0205, FZ: .0075, FD: .0016, S: .0030, T: .0100, K0: .033, K1: .012, N: .034, NR: .0006 };
export const platte = (k) => -(MASS.K0 + (MASS.K1 - MASS.K0) * k);
// Wie tief steckt ein Punkt (Raum der Spritze) im Koerper? > 0 = drin
export function tiefSpritze(x, y, z, k = 0) {
  const M = MASS, r = Math.hypot(x, z), P = platte(k), zyl = (R, a, b) => Math.min(R - r, y - a, b - y);
  return Math.max(zyl(M.R, 0, M.L), zyl(.0042, M.L, M.L + .009), zyl(M.S, P, 0), zyl(M.T, P - .0022, P), Math.min(M.FX - Math.abs(x), M.FZ - Math.abs(z), M.FD - Math.abs(y)), zyl(M.NR, M.L, M.L + .009 + M.N));
}
export function spritzeBauen() {
  const M = MASS, g = new THREE.Group(), dazu = (geo, m, y = 0, wo = g) => { const n = new THREE.Mesh(geo, m); n.position.y = y; n.castShadow = true; wo.add(n); return n; }, zyl = (R, l, s = 24, R2 = R) => new THREE.CylinderGeometry(R2, R, l, s);
  const weiss = mat('#e9eef2', { kante: .7, glimm: '#3a4046' }), hell = mat('#ffffff', { art: 'licht', kraft: 1.05, kante: 0 });
  const saft = dazu(zyl(M.R * .86, 1, 24), mat('#d8cf7c', { kante: .35, glimm: '#5a5322' })); saft.castShadow = false;                         // truebe Fluessigkeit
  const rohr = dazu(new THREE.CylinderGeometry(M.R, M.R, M.L, 28, 1, true), mat('#dff0ff', { art: 'glas', deck: .30, kante: 0 }), M.L / 2); rohr.castShadow = false; rohr.renderOrder = 3;
  for (const y of [.0006, M.L - .0006]) { const r = dazu(new THREE.TorusGeometry(M.R, .0006, 8, 32), weiss, y); r.rotation.x = Math.PI / 2; }
  const strich = mat('#14181f', { art: 'licht', kraft: 1, kante: 0 }); for (const seite of [0, Math.PI]) for (let i = 0; i <= 10; i++) { const gr = i % 5 === 0, a = gr ? 1.5 : .85, r = dazu(new THREE.TorusGeometry(M.R + .00015, gr ? .00042 : .00030, 5, 16, a), strich, .006 + i * .0045); r.rotation.set(Math.PI / 2, 0, seite + Math.PI / 2 - .75); r.castShadow = false; }
  for (const a of [.75, 3.9]) { const l = dazu(new THREE.BoxGeometry(.0011, M.L - .006, .0003), hell, M.L / 2); l.position.x = Math.sin(a) * (M.R + .0002); l.position.z = Math.cos(a) * (M.R + .0002); l.rotation.y = a; l.castShadow = false; }   // Glanz auf dem Glas
  { const s = new THREE.Shape(), X = M.FX, Zz = M.FZ; s.absellipse(0, 0, X, Zz, 0, Math.PI * 2); const e = new THREE.ExtrudeGeometry(s, { depth: M.FD * 2, bevelEnabled: false, curveSegments: 28 }); e.translate(0, 0, -M.FD); e.rotateX(Math.PI / 2); dazu(e, weiss); }
  dazu(zyl(.0042, .009, 16, .0026), mat('#e8a23a', { kante: .6, glimm: '#4a2f08' }), M.L + .0045);                                             // Nadelansatz
  const nad = dazu(zyl(M.NR * 1.25, M.N, 10, M.NR * .55), mat('#cfd8e2', { art: 'licht', kraft: .95, kante: .4 }), M.L + .009 + M.N / 2), gl = dazu(new THREE.BoxGeometry(.0004, M.N * .9, .0004), mat('#ffffff', { art: 'licht', kraft: 1.8, kante: 0 }), M.L + .009 + M.N * .46); gl.position.set(.0006, gl.position.y, .0006); nad.castShadow = gl.castShadow = false;
  const kol = new THREE.Group(); g.add(kol); dazu(zyl(M.T, .0022, 28), weiss, -.0011, kol); const kreuz = [new THREE.BoxGeometry(.0056, 1, .0014), new THREE.BoxGeometry(.0014, 1, .0056)].map((q) => dazu(q, weiss, 0, kol)), stopf = dazu(zyl(M.R * .90, .006, 24), mat('#23262d', { kante: .6 }), 0, kol);
  g.kolben = (k) => { const P = platte(k), st = P + .046; kol.position.y = P; for (const q of kreuz) { q.scale.y = .043; q.position.y = .0215; } stopf.position.y = .046; const a = st + .003; saft.scale.y = M.L - .001 - a; saft.position.y = (M.L - .001 + a) / 2; g.k = k; return g; };
  g.spitze = M.L + .009 + M.N; return g.kolben(0);
}
