// Dinge wirklich festhalten. Grundsatz: Das Ding ist ein Kind des Handknochens (feste Lage im Knochen), nie umgekehrt. So kann es nicht schweben und nicht rutschen.
//   const g = greife(spieler, 'Right', stab(.0178), { quer: 34 });          einmal je Figur: Handteller anlegen, jeden Finger Glied um Glied schliessen, bis die Haut das Ding beruehrt
//   L = [[0, halteZiel(g, { p, q }, pol)]]                                   Hand so stellen, dass das Ding (moeglichst) in Lage {p,q} kommt
//   spieler.arme(...); setzeAn(g, ding)                                      danach das Ding aus der ECHTEN Handlage setzen
// Ding-Koordinaten: Stab: y = Richtung auf der Daumenseite. Geraet: y = oben, z = vorn, Rueckseite liegt im Handteller.
import * as THREE from 'three'; import { Spieler } from './bewegung.js';
const V3 = THREE.Vector3, Q = THREE.Quaternion, G = Math.PI / 180, { min, max, abs, hypot, cos, sin } = Math, FI = ['Index', 'Middle', 'Ring', 'Pinky'];
export const stab = (r, von = -.09, bis = .09) => ({ art: 'stab', r, sdf: (p) => { const a = hypot(p.x, p.z) - r, b = max(von - p.y, p.y - bis); return max(a, b) < 0 ? max(a, b) : hypot(max(a, 0), max(b, 0)); } });
export const kasten = (x, y, z, rund = .006) => ({ art: 'kasten', x, y, z, sdf: (p) => { const a = abs(p.x) - x + rund, b = abs(p.y) - y + rund, c = abs(p.z) - z + rund; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - rund; } });
const oM = (x, y, z) => new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));

export function greife(sp, s, ding, o = {}) {
  const H = sp.hand[s], k = sp.k, b = k[s + 'Hand'], sg = H.sg, alt = []; for (const n in k) alt.push([k[n], k[n].quaternion.clone()]);
  const F = H.F.clone(), N = H.N.clone().addScaledVector(F, -H.N.dot(F)).normalize(), DD = H.D.clone().addScaledVector(N, -H.D.dot(N)).addScaledVector(F, -H.D.dot(F)).normalize();
  const fi = { f: [0, 1, 2, 3].map(() => [0, 0, 0]), d: [0, 0, 0], s: o.s ?? 0 }; const haut = sp.handhaut(s).filter((_, i) => i % (o.duenn || 1) === 0), T = {}; for (const h of haut) (T[h[2]] ||= []).push(h);
  // Lage des Dings im Handknochen
  const w = (o.quer ?? 0) * G, y = DD.clone().multiplyScalar(cos(w)).addScaledVector(F, sin(w)), z = N.clone(), x = new V3().crossVectors(y, z), q = o.seite ? oM(z.clone().multiplyScalar(-o.seite), y, x.clone().multiplyScalar(o.seite)) : oM(x, y, z), qi = q.clone().invert();   // seite: Handteller an der Schmalseite
  const p = F.clone().multiplyScalar(o.vor ?? H.lang * .80).addScaledVector(DD, o.hoch ?? 0).addScaledVector(N, .06);
  b.updateWorldMatrix(true, true); const punkte = (T_, g0) => { const M = b.matrixWorld.clone().invert(); return T_.filter((h) => h[3] >= g0).map((h) => sp.hautpunkt(h).applyMatrix4(M)); }, abst = (P) => { let m = 9; for (const c of P) m = min(m, ding.sdf(c.clone().sub(p).applyQuaternion(qi))); return m; };
  sp.finger(s, fi); b.updateWorldMatrix(true, true); const teller = [...punkte(T.Hand || [], 0), ...FI.flatMap((n) => punkte((T[n] || []).filter((h) => h[3] === 1), 1))]; for (let i = 0; i < 60; i++) { const d = abst(teller); if (d < -.0012) break; p.addScaledVector(N, -min(.004, max(.0004, (d + .0014) * .6))); }
  // Finger: Grundglied, dann Mittelglied, dann Endglied, jeweils bis zur Beruehrung
  const kont = {}; FI.forEach((n, i) => { const M = [o.max?.[0] ?? 92, 108, 72]; for (const g of [0, 1, 2]) { const st = g ? 2 : 2; let a = g === 0 ? (o.ab ?? -4) : 4; fi.f[i][g] = a; for (; a < M[g]; a += st) { fi.f[i][g] = a; if (g < 2) { fi.f[i][g + 1] = max(fi.f[i][g + 1], 4); } sp.finger(s, fi); b.updateWorldMatrix(true, true); if (abst(punkte(T[n], g + 1)) < -.0008) { fi.f[i][g] = a - st * .5; break; } } } sp.finger(s, fi); b.updateWorldMatrix(true, true); kont[n] = [1, 2, 3].map((g) => +(1000 * abst(punkte((T[n] || []).filter((h) => h[3] === g), g))).toFixed(1)); });
  // Daumen: beste Lage aus einem Raster: Kuppe liegt an, nichts dringt ein, auch nicht in die Finger
  const gl = (n) => ['1', '2', '3'].map((g) => k[s + 'Hand' + n + g].getWorldPosition(new V3())), fin = FI.flatMap((n) => { const q_ = gl(n); return [q_[0], q_[1], q_[2], q_[0].clone().lerp(q_[1], .5), q_[1].clone().lerp(q_[2], .5), q_[2].clone().addScaledVector(q_[2].clone().sub(q_[1]), .7)]; }); let best = [1e9];
  const probe = (d) => { fi.d = d; sp.finger(s, fi); b.updateWorldMatrix(true, true); const P3 = punkte(T.Thumb, 3), P2 = punkte(T.Thumb.filter((h) => h[3] === 2), 2), m3 = abst(P3), m2 = abst(P2), t3 = k[s + 'HandThumb3'].getWorldPosition(new V3()), t2 = k[s + 'HandThumb2'].getWorldPosition(new V3()), sp3 = t3.clone().addScaledVector(t3.clone().sub(t2), .8); let e = 0; for (const f of fin) for (const c of [t3, sp3, t3.clone().lerp(sp3, .5)]) e = max(e, .0165 * sp.gr - f.distanceTo(c)); const M = b.matrixWorld.clone().invert(), l = sp3.applyMatrix4(M).sub(p).applyQuaternion(qi); const g = 1000 * (abs(m3 + .0004) + 3 * max(0, -m3 - .0010) + 2 * max(0, -m2 - .0012) + .25 * max(0, m2) + 3 * e) + (o.daumen ? 1000 * .5 * hypot(...o.daumen.map((c, i) => (c === null ? 0 : l.getComponent(i) - c))) : 0) + .02 * abs(d[1] - 14) + .01 * abs(d[0]); if (g < best[0]) best = [g, d.slice(), +(1000 * m3).toFixed(1), +(1000 * m2).toFixed(1), +(1000 * e).toFixed(1)]; };
  for (let a = -40; a <= 70; a += 11) for (let c = -8; c <= 60; c += 11) for (let e = -30; e <= 45; e += 12.5) probe([a, c, e]); for (const h of [5, 2.2]) { const c = best[1]; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const l of [-1, 0, 1]) probe([c[0] + i * h, c[1] + j * h, c[2] + l * h]); }
  fi.d = best[1]; kont.Thumb = best.slice(2); for (const [n, r] of alt) n.quaternion.copy(r); sp.f.obj.updateMatrixWorld(true);
  return { sp, s, p, q, fi, kont, ding };
}
// Hand so stellen, dass das Ding in Lage l = {p, q} kommt
export const halteZiel = (g, l, pol, o = {}) => { const L = typeof l === 'function' ? l() : l, H = g.sp.hand[g.s], hq = L.q.clone().multiply(g.q.clone().invert()), N = H.N.clone().addScaledVector(H.F, -H.N.dot(H.F)).normalize(); return { p: L.p.clone().sub(g.p.clone().applyQuaternion(hq)), F: H.F.clone().applyQuaternion(hq), N: N.applyQuaternion(hq), pol, fi: g.fi, fest: true, halt: g, ...o }; };
// Das Ding sitzt am Handknochen: Lage aus dem fertigen Skelett
export const lageAn = (g) => { const b = g.sp.k[g.s + 'Hand']; b.updateWorldMatrix(true, false); const w = b.getWorldQuaternion(new Q()); return { p: g.p.clone().applyQuaternion(w).add(b.getWorldPosition(new V3())), q: w.multiply(g.q) }; };
export const setzeAn = (g, ding) => { const l = lageAn(g); ding.position.copy(l.p); ding.quaternion.copy(l.q); ding.visible = true; ding.updateMatrixWorld(true); return l; };

// Spieler, dessen Arme auch mit etwas in der Hand nie in den eigenen Rumpf oder in feste Dinge der Szene geraten.
// feste = [{ x, z, r, h }] senkrechte Staemme, Masten, Kaesten (Weltkoordinaten)
export class Halter extends Spieler {
  frei(s, z) { let a = false; if (z.fw > .5) a = this.rumpfFrei(s, z, 1, this.armT); a = this.wandFrei(s, z) || a; return super.frei(s, z) || a; }
  wandFrei(s, z) { const sum = new V3(); let sw = 0; for (const [p, r] of this.wandpunkte(s)) for (const f of this.feste || []) { if (p.y > (f.h ?? 9)) continue; const dx = p.x - f.x, dz = p.z - f.z, l = hypot(dx, dz) || 1e-6, x = f.r + r - l; if (x <= -.012) continue; const q = x < .012 ? (x + .012) ** 2 / .048 : x; sum.x += dx / l * q * q; sum.z += dz / l * q * q; sw += q; } if (sw < 1e-5) return false; z.p.addScaledVector(sum.divideScalar(sw), 1.1); return true; }
  wandpunkte(s) { const L = this.armpunkte(s).map(([p, r]) => [p, r * this.gr + .012]); L.push([this.k[s + 'ForeArm'].getWorldPosition(new V3()), .062]); const d = this.inHaende?.[s]; if (d) { const b = this.k[s + 'Hand'], w = b.getWorldQuaternion(new Q()), o = b.getWorldPosition(new V3()); for (const [y, r] of d.enden) L.push([new V3(0, y, 0).applyQuaternion(d.g.q).add(d.g.p).applyQuaternion(w).add(o), r]); } return L; }
}
