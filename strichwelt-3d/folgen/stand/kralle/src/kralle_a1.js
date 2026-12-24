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
export function querverkehr(o, { n = 7, seed = 5 } = {}) {
  const q = new Verkehr(o, [{ z: -1.7, v: -9, n }, { z: 1.7, v: 9, n }], { weit: 90, seed }); q.g.rotation.y = Math.PI / 2; q.g.position.set(40, 0, 0); o.dazu(q.g);
  return { zeige: (t) => q.zeige(t, 0), g: q.g };
}
// Gegenverkehr auf der Hauptstrasse, nur fern von [x0,x1]
export function fernverkehr(o, spuren, aus = [], seed = 9) { const q = new Verkehr(o, spuren, { weit: 95, seed }); q.aus = aus; o.dazu(q.g); return { zeige: (t) => q.zeige(t, 0), g: q.g, q }; }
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
