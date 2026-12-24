// Gemeinsames fuer die langen Fahrten der ersten Haelfte: Strassenleben, Wartehaeuschen mit Einfahrt von rechts, Weg entlang von Punkten
import { THREE, V, Bau, raeume, tafel, LOOKS, PASSANTEN, gang, klemm, misch, weich, canvasTex, Fahrzeug } from './kralle_hilfe.js';
import { Verkehr } from './aussen_verkehr.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
export { fliege, anAuto, umkreise, kran, schwung } from './fahrten.js';

// Weg durch Punkte [[t,[x,y,z]],...] gleichmaessig; liefert Ort, gelaufene Strecke und Tempo (fuer Fuesse ohne Rutschen)
export function weg(P, t) {
  let s = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[1][0] - a[1][0], b[1][2] - a[1][2]); if (t < b[0]) { const u = klemm((t - a[0]) / (b[0] - a[0])); return { p: misch(a[1], b[1], u), s: s + l * u, v: u > 0 ? l / (b[0] - a[0]) : 0, nach: Math.atan2(-(b[1][2] - a[1][2]), b[1][0] - a[1][0]) }; } s += l; }
  const n = P.length - 1, a = P[n - 1][1], b = P[n][1]; return { p: [...b], s, v: 0, nach: Math.atan2(-(b[2] - a[2]), b[0] - a[0]) };
}
// Spaziergaenger auf beiden Gehwegen: L = [[lookIndex, x0, z, v, extra], ...]
export function leute(B, L) {
  const F = L.map((q) => B.fig(PASSANTEN[q[0] % PASSANTEN.length])); return (T) => L.forEach(([, x0, z, v, mehr, y = 0.14], i) => { const x = x0 + v * T; B.stell(F[i], [x, y, z], { haltung: 'geht', laufphase: gang(Math.abs(v) * T + i * 0.37), nach: v < 0 ? Math.PI : 0, ...(typeof mehr === 'function' ? mehr(T) : mehr) }); });
}
// Querverkehr auf der Kreuzung x 35..45 und Wagen hinter der Kreuzung (instanziert, billig)
// Rot gehoert Dale: rote Wagen im Verkehr bekommen eine andere Farbe
export function keinRot(q, neu = [0x2f66b8, 0xb9bfc8, 0x23a48a]) { for (const a of q.A) a.g.children.forEach((I) => { if (I.material.name === 'glanz') a.L.forEach((w, i) => { if (w.c === 0xe03a2e || w.c === 0xe87a2c) I.setColorAt(i, new THREE.Color(neu[i % neu.length])); }); }); return q; }
export function querverkehr(o, { n = 7, seed = 5 } = {}) {
  const q = keinRot(new Verkehr(o, [{ z: -1.7, v: -9, n }, { z: 1.7, v: 9, n }], { weit: 90, seed })); q.g.rotation.y = Math.PI / 2; q.g.position.set(40, 0, 0); o.dazu(q.g);
  return { zeige: (t) => q.zeige(t, 0), g: q.g };
}
// Gegenverkehr auf der Hauptstrasse, nur fern von [x0,x1]
export function fernverkehr(o, spuren, aus = [], seed = 9) { const q = keinRot(new Verkehr(o, spuren, { weit: 95, seed })); q.aus = aus; o.dazu(q.g); return { zeige: (t) => q.zeige(t, 0), g: q.g, q }; }
// Figurenlicht zwischen Tag und Abend (passend zu o.mische)
const lerpLift = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
export function mischlicht(A, B, u) { const S = {}; for (const k in A.stufe) S[k] = Array.isArray(A.stufe[k]) ? lerpLift(A.stufe[k], B.stufe[k] ?? A.stufe[k], u) : typeof A.stufe[k] === 'number' ? misch(A.stufe[k], B.stufe[k] ?? A.stufe[k], u) : A.stufe[k]; return { ...A, seite: A.seite, rand: u > 0.5 ? B.rand : A.rand, ton: '#' + new THREE.Color(A.ton).lerp(new THREE.Color(B.ton), u).getHexString(), stufe: S }; }
// Gestreifter Sonnenschirm, Fuss im Ursprung
export function sonnenschirm(W, farben = [0xffffff, 0xf0483a]) {
  const B = new Bau(W), g = new THREE.Group(); B.rohr('metall', 0.03, 0.03, 2.5, [0, 1.25, 0], { c: 0xf4f0e6 }); B.rohr('metall', 0.26, 0.3, 0.1, [0, 0.05, 0], { c: 0x9aa2ac });
  for (let i = 0; i < 8; i++) B.geo('farbe', new THREE.ConeGeometry(1.45, 0.55, 1, 1, true, i * 0.7854, 0.7854), { p: [0, 2.45, 0], c: farben[i % 2], id: 0 }); B.fertig({ ziel: g }); return g;
}
// Fernwelt und Strassenleben; sperre = Handlungsorte [[x0,x1,z0,z1]]. gasse: haelt die Strassenflucht in +x frei (Haeusermeer der Stadt stellt sonst ein Haus quer)
export const welt = (o, ort, sperre, { fern, gasse, ...q } = {}) => {
  const f = fernwelt(o, { ort, ...fern }), M = new THREE.Matrix4(), v = new V(); if (gasse) raeume(o, [136, 164, -1, 200, -17, 5]); if (gasse) f.gruppe.traverse((m) => { if (!m.isInstancedMesh) return; let neu = false; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); v.setFromMatrixPosition(M); if (v.x > 90 && v.x < 900 && Math.abs(v.z) < 13 + v.x * 0.03) { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); neu = true; } } if (neu) m.instanceMatrix.needsUpdate = true; });
  return leben(o, { ort, autos: 0, raeder: 0, sperre, ...q });
};
// Grosse Einzelwolken genau dort, wo die Kamera hinschaut: L = [[Azimut Grad (0 = +x, 90 = +z), Hoehe Grad, Breite m auf 815 m, Form 0-6 Haufen | 7-11 Schaefchen, gespiegelt], ...]. Farbe geht mit o.mische() mit
export function wolken(o, L) {
  const q = o.K.wolken, G = new THREE.PlaneGeometry(1, 1), Z = new Float32Array(L.length * 3), W = new THREE.InstancedMesh(G, q.material, L.length), O = new THREE.Object3D(); L = [...L].sort((a, b) => b[1] - a[1]);
  L.forEach(([az, el, b, f, sp], i) => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; O.position.set(Math.cos(a) * Math.cos(e) * 815, Math.sin(e) * 815, Math.sin(a) * Math.cos(e) * 815); O.lookAt(0, 0, 0); O.scale.set(b * (sp ? -1 : 1), b * 0.5, 1); O.updateMatrix(); W.setMatrixAt(i, O.matrix); Z.set([f % 3, 3 - ((f / 3) | 0), 0.97], i * 3); });
  G.setAttribute('zelle', new THREE.InstancedBufferAttribute(Z, 3)); W.frustumCulled = false; W.renderOrder = -7; W.userData.kind = 'noink'; o.K.g.add(W); return W;
}
// Einen gepflanzten Baum versetzen (naechster an x, z)
export function baumNach(o, x, z, nx, nz, s) { let b = null, d = 9; for (const w of o.wald) for (const a of w.A) for (const q of a.L) { const e = Math.hypot(q[0] - x, q[2] - z); if (e < d) { d = e; b = q; } } if (b) { b[0] = nx; b[2] = nz; if (s) { b[5] *= s / b[3]; b[3] = s; } } return b; }
