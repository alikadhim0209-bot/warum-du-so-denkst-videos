// Stoff eindruecken (27.12.): verschiebt Punkte eines Kleidungsstuecks dort, wo ein Seil oder Gurt liegt. fn bekommt die Lage in der Welt und gibt die Verschiebung zurueck (oder null).
// Gerechnet wird in der Ruhelage des Netzes, darum wandert die Delle mit dem Koerper mit. Liefert eine eigene Form, das Original bleibt unberuehrt.
import { THREE } from '/maschine.js';
export function gedrueckt(m, fn) {
  const g = m.geometry.clone(), P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, q = new THREE.Vector3(), S = m.skeleton, B = new THREE.Matrix4(), X = new THREE.Matrix4(), n = P.count;
  for (let i = 0; i < n; i++) { m.getVertexPosition(i, q); q.applyMatrix4(m.matrixWorld); const d = fn(q); if (!d) continue; const e = X.elements.fill(0); for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (!w) continue; const b = si.getComponent(i, k); B.multiplyMatrices(S.bones[b].matrixWorld, S.boneInverses[b]); for (let j = 0; j < 16; j++) e[j] += w * B.elements[j]; } e[15] = 1; X.multiply(m.bindMatrix); const R = new THREE.Matrix3().setFromMatrix4(X).invert(); d.applyMatrix3(R); P.setXYZ(i, P.getX(i) + d.x, P.getY(i) + d.y, P.getZ(i) + d.z); }
  P.needsUpdate = true; return g; }
