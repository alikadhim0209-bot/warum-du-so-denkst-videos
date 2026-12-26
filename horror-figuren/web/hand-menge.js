// "Menge: null": Haende liegen auf den Dingen auf. Koerper zum Anfassen (Stab, Muschel, Flaeche) und das Eindruecken der Haut; Grundbausteine aus kontakt.js
import * as M from '/maschine.js'; import { Haut, dreh } from '/kontakt.js';
const { THREE } = M, V3 = THREE.Vector3, { min, max, abs, hypot, log, exp } = Math, _o = new V3();
export { dreh };
// Ebene mit Punkt p und Aussenrichtung n
export const flaeche = (p, n) => ({ tief: (x, y, z) => -((x - p.x) * n.x + (y - p.y) * n.y + (z - p.z) * n.z), raus: (x, y, z, o) => o.copy(n) });
// Haut beider Haende einer grossen Figur: am Ende jedes Bildes auf die Koerper gelegt, weich eingedrueckt; Naegel und Tuschelinien gehen mit
export class Handdruck { constructor(f) { this.T = []; for (const n of f.netze) { if (!n.isSkinnedMesh || /kopf|haare|zoepfe|mund|augen|hoerer|buegel|mikro|kapuze/.test(n.name)) continue; const h = new Haut(n), na = n.skeleton.bones.map((b) => /(Left|Right)Hand/.exec(b.name)?.[1]), L = { Left: [], Right: [] }; for (let i = 0; i < h.n; i++) { const w = { Left: 0, Right: 0 }; for (let k = 0; k < 4; k++) { const q = na[h.si[i * 4 + k]]; if (q) w[q] += h.sw[i * 4 + k]; } for (const s in w) if (w[s] > .5) L[s].push(i); } if (L.Left.length + L.Right.length) this.T.push({ h, L, naegel: /naegel/.test(n.name) }); } }
  zurueck() { for (const q of this.T) q.h.zurueck(); }
  // K = Koerper; liefert die groesste Verschiebung (mm)
  druecke(s, K, { luft = .0002, weich = .0006, runden = 7 } = {}) { let mx = 0; const p = new Float32Array(3); for (const { h, L, naegel } of this.T) { if (!L[s].length) continue; h.knochen(); h.formen(); const lu = luft + (naegel ? .0003 : 0); for (const i of L[s]) { h.punkt(i, p, 0); let [x, y, z] = p, hit = false; const a = x, b = y, c = z; for (let r = 0; r < runden; r++) { let was = false; for (const k of K) { const t0 = k.tief(x, y, z) + lu; if (t0 < -.0024) continue; const t = r ? t0 : weich * log(1 + exp(t0 / weich)); if (t > 1e-6) { k.raus(x, y, z, _o); x += _o.x * t; y += _o.y * t; z += _o.z * t; hit = was = true; } } if (!was) break; } if (hit) { mx = max(mx, hypot(x - a, y - b, z - c)); h.schiebe(i, x - a, y - b, z - c); } } h.fertig(); } return mx * 1000; } }
