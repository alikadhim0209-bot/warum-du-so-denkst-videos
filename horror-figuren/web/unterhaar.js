// Freitag: Unter dem ueber das Gesicht geflochtenen Haar zeichnen sich Augenhoehlen, Nase und Mund ab. Der Mund kann das Haar einsaugen.
// const g = unterHaar(K, frisur, augeY); g({ da: 0..1, mund: 0..1 })  -  da 0 = glatt wie im ersten Bild des Films
import * as THREE from 'three';
const { exp, abs, max, min } = Math, sm = (x) => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); }, ga = (a, b) => exp(-(a * a + b * b));
const AX = .034, NT = -.040, MY = -.064;   // Augenabstand, Nasenspitze, Mundmitte (unter Augenhoehe, Meter)
function hoehe(x, y, m) {
  const ax = abs(x), u = sm((.006 - y) / .046), unten = sm((y - NT + .013) / .011);
  const nase = (.019 * u ** 1.25 * ga(x / .0115, 0) + .008 * ga((ax - .010) / .009, (y - NT - .003) / .009)) * unten;
  const hoehle = ga((ax - AX) / .019, (y + .001) / .0135), braue = .0045 * ga((ax - .030) / .026, (y - .023) / .008) + .003 * ga((ax - .040) / .02, (y + .026) / .014);
  const ry = .0040 + .0170 * m, rx = .034 - .006 * m, q = (x / rx) ** 2 + ((y - MY + .004 * m) / ry) ** 2, loch = exp(-(q ** 1.15)), lo = MY + .0075 + .010 * m, lu = MY - .0085 - .018 * m;
  const lippe = (.0085 + .002 * m) * (ga(x / .032, (y - lo) / .0055) + 1.1 * ga(x / .029, (y - lu) / .0062)) * (1 - loch), kinn = .004 * ga(x / .02, (y - MY + .034) / .012);
  return [1.35 * nase - .017 * hoehle + 1.5 * braue + 1.35 * lippe + 1.4 * kinn - (.006 + .015 * m) * loch, .80 * hoehle + (.55 + .37 * m) * loch + .60 * ga(x / .017, (y - NT + .014) / .006) + .30 * ga((ax - .019) / .006, (y - NT - .010) / .018) - .10 * nase / .019];
}
export function unterHaar(K, f, augeY) {
  const L = ['kopf', 'fein', 'unter', 'haut'].map((n) => { const g = f.teile[n].geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, I = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i) - K.c.x, y = P.getY(i) - K.c.y, z = P.getZ(i) - K.c.z; if (z / Math.hypot(x, y, z) > .42) I.push(i); } return { P, N, C, I, p0: Float32Array.from(P.array), n0: Float32Array.from(N.array), c0: Float32Array.from(C.array), haut: n === 'haut' }; });
  let alt = ''; const n = new THREE.Vector3();
  return ({ da = 0, mund = 0 }) => { const k = da.toFixed(3) + mund.toFixed(3); if (k === alt) return; alt = k;
    for (const l of L) { for (const i of l.I) { const j = i * 3, x = l.p0[j], y = l.p0[j + 1] - augeY, [h, d] = hoehe(x, y, mund), e = .0012, gx = (hoehe(x + e, y, mund)[0] - h) / e, gy = (hoehe(x, y + e, mund)[0] - h) / e;
      l.P.array[j + 2] = l.p0[j + 2] + h * da; l.P.array[j] = l.p0[j] * (1 - .10 * da * mund * exp(-(((y - MY) / .02) ** 2))); n.fromArray(l.n0, j); n.x -= gx * da * 1.5; n.y -= gy * da * 1.5; n.normalize().toArray(l.N.array, j); const s = max(.03, 1 - da * (l.haut ? min(1, d + (.45 + .5 * mund) * exp(-(((y - MY + .004 * mund) / (.010 + .016 * mund)) ** 2))) : d)); for (let q = 0; q < 3; q++) l.C.array[j + q] = l.c0[j + q] * s; }
      l.P.needsUpdate = l.N.needsUpdate = l.C.needsUpdate = true; } };
}
export function gesichtWeg(figur, augeY) {   // echtes Gesicht unter dem Haar ausblendbar, damit es beim Einsaugen nicht durchkommt
  const o = new THREE.Vector3(); figur.knochen.Head.getWorldPosition(o); const M = figur.netze.filter((n) => n.name.startsWith('kopf')).map((n) => { const P = n.geometry.attributes.position, I = n.geometry.index, neu = [], in_ = (i) => { const x = P.getX(i) - o.x, y = P.getY(i) - o.y - augeY, z = P.getZ(i) - o.z; return z > .045 && abs(x) < .052 && y > -.088 && y < .045; }; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if (!(in_(a) && in_(b) && in_(c))) neu.push(a, b, c); } const v = I.clone(); return { n, voll: v, weg: new THREE.Uint32BufferAttribute(neu, 1) }; });
  return (weg) => { for (const m of M) { const z = weg ? m.weg : m.voll; if (m.n.geometry.index !== z) m.n.geometry.setIndex(z); } };
}
