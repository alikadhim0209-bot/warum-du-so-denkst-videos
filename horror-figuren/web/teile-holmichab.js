// Grundteile fuer "Dein Mann teilt seinen Standort": Netze, Hand, Handy, Kaesten. Uebernommen aus requisiten-dachluke.js.
// Masse in Metern. Handkreuz: Handgelenk = 0, Finger +Z, Handruecken +Y (Daumen der rechten Hand bei +X). Hand/Schlauch/Handy uebernommen aus requisiten-unterbett.js.
import * as M from '/maschine.js'; import { leinwand, zufall } from '/bausteine.js';
const { THREE } = M, V3 = THREE.Vector3, { sin, cos, PI, abs, min, max, sqrt, pow, exp, floor } = Math;
export const cl = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, weich = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, v = (...a) => Array.isArray(a[0]) ? new V3(...a[0]) : a[0]?.isVector3 ? a[0].clone() : new V3(...a);
const D = PI / 180;

// ------------------------------------------------------------ Netz aus Ringen
export function gitter(nu, nv, fn, { zuU = false, zuV = false, uv = true } = {}) { const P = [], U = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = fn(i / nu, j / nv); P.push(q.x, q.y, q.z); U.push(j / nv, i / nu); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.userData = { nu, nv }; naht(g); return g; }
function naht(g) { const { nu, nv } = g.userData, N = g.attributes.normal, P = g.attributes.position; for (let i = 0; i <= nu; i++) { const a = i * (nv + 1), b = a + nv; if (Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b)) > 1e-5) continue; const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
export const phys = (farbe, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: farbe, roughness: .5, metalness: 0, side: THREE.DoubleSide, ...o.m }); m.userData = { art: 'stoff', kante: o.kante ?? 1 }; return m; };
const netz = (g, m, o = {}) => { const n = new THREE.Mesh(g, m); n.castShadow = o.schatten !== false; n.receiveShadow = true; n.frustumCulled = false; o.in?.add(n); return n; };
export { netz };

// ------------------------------------------------------------ Schlauch (Aermel, Hosenbein, Arm): Kurve + Radius, Falten; je Bild neu berechnet
export class Schlauch { constructor(mat, { nu = 46, nv = 26, falten = .004, seed = 1, flach = 1 } = {}) { this.nu = nu; this.nv = nv; this.falten = falten; this.seed = seed; this.flach = flach; this.g = gitter(nu, nv, () => new V3()); this.obj = netz(this.g, mat); }
  // P = Punkte, r(u) = Radius, hoch = Richtung, in die die Naht zeigt; knick = [u, staerke] staucht Falten am Gelenk
  lege(P, r, { hoch = [0, 1, 0], knick = null, oval = 1 } = {}) { const c = new THREE.CatmullRomCurve3(P.map((p) => v(p)), false, 'centripetal'), { nu, nv, falten, seed } = this, A = this.g.attributes.position; let up = v(hoch); const l = c.getLength();
    for (let i = 0; i <= nu; i++) { const u = i / nu, p = c.getPointAt(u), t = c.getTangentAt(u), s = new V3().crossVectors(up, t).normalize(), n = new V3().crossVectors(t, s).normalize(); up = n; const R = typeof r === 'function' ? r(u) : r, k = knick ? knick[1] * exp(-pow((u - knick[0]) / .10, 2)) : 0;
      for (let j = 0; j <= nv; j++) { const w = j / nv * 2 * PI, x = u * l; const f = falten * (sin(x * 95 + 2.2 * sin(w + seed) + seed * 3) * .55 + sin(x * 43 + 3 * cos(w * 2 + seed)) * .6 + sin(w * 3 + x * 21 + seed)) * .6 * (1 + k * 1.6) * min(1, u * 9) + k * .006 * abs(sin(x * 70 + cos(w))); const q = R + f; A.setXYZ(i * (nv + 1) + j, p.x + (s.x * cos(w) * oval + n.x * sin(w)) * q, p.y + (s.y * cos(w) * oval + n.y * sin(w)) * q, p.z + (s.z * cos(w) * oval + n.z * sin(w)) * q); } }
    A.needsUpdate = true; this.g.computeVertexNormals(); naht(this.g); this.kurve = c; return this; } }

// ------------------------------------------------------------ Hand
const GL = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
// je Finger [Beugen Grund, Mitte, Ende, Spreizen]; Daumen [x, y, z des Grundglieds, Beugen Mitte, Ende]
export const HALTUNG = {
  flach: { d: [4, 6, 0, 2, 2], z: [-2, 3, 3, 5], m: [-3, 3, 3, 0], r: [-2, 4, 3, -4], k: [-1, 5, 3, -9] },
  locker: { d: [10, 0, 0, 12, 12], z: [14, 22, 12, 4], m: [18, 26, 14, 0], r: [22, 28, 15, -3], k: [26, 28, 15, -7] },
  mund: { d: [6, 26, -10, 8, 6], z: [10, 17, 10, 1], m: [11, 17, 11, 0], r: [11, 18, 11, -1], k: [10, 18, 12, -3] },
  griff: { d: [40, -6, -26, 26, 24], z: [48, 50, 28, 3], m: [52, 52, 30, 0], r: [54, 52, 30, -2], k: [56, 50, 30, -5] },
  faust: { d: [40, -18, -20, 34, 40], z: [78, 88, 45, 0], m: [82, 90, 46, 0], r: [84, 90, 46, 0], k: [86, 88, 44, 0] },
  schluessel: { d: [12, -38, 20, 14, 10], z: [48, 58, 30, 0], m: [62, 70, 36, 0], r: [70, 78, 40, 0], k: [76, 80, 40, 0] },
  zeigen: { d: [30, -10, -20, 30, 34], z: [16, 20, 12, 0], m: [70, 82, 44, 0], r: [78, 86, 44, 0], k: [82, 84, 42, 0] },
};
export const haltung = (a, b, t) => { const A = typeof a === 'string' ? HALTUNG[a] : a, B = typeof b === 'string' ? HALTUNG[b] : b, o = {}; for (const k in A) o[k] = A[k].map((x, i) => mix(x, B[k][i], t)); return o; };
const _e = new THREE.Euler();
export class Hand { constructor(f, links = false) { this.f = f; this.obj = f.obj; this.k = f.knochen; this.sg = links ? -1 : 1; this.pos = new V3(); this.q = new THREE.Quaternion(); for (const n of f.netze) { n.castShadow = !n.name.startsWith('falten'); if (n.name === 'hand') { this.netz = n; } } }
  finger(h) { const H = typeof h === 'string' ? HALTUNG[h] : h, s = this.sg, dr = (n, x, y, z) => this.k[n]?.quaternion.setFromEuler(_e.set(x * D, y * D * s, z * D * s, 'YXZ')); [['z', 'Index'], ['m', 'Middle'], ['r', 'Ring'], ['k', 'Pinky']].forEach(([a, n]) => { const [p, q, r, sp] = H[a]; dr('RightHand' + n + '1', p, sp, 0); dr('RightHand' + n + '2', q, 0, 0); dr('RightHand' + n + '3', r, 0, 0); }); const d = H.d; dr('RightHandThumb1', d[0], d[1], d[2]); dr('RightHandThumb2', d[3] * .5, -d[3], 0); dr('RightHandThumb3', d[4] * .5, -d[4], 0); return this; }
  // Ort des Handgelenks, Richtung der Finger, Richtung des Handrueckens
  lege(p, F, N, h) { this.obj.visible = true; this.pos = v(p); const z = v(F).normalize(), y = v(N); y.sub(z.clone().multiplyScalar(y.dot(z))).normalize(); const x = new V3().crossVectors(y, z); this.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); this.obj.position.copy(this.pos); this.obj.quaternion.copy(this.q); if (h) this.finger(h); return this; }
  an(x, y, z) { return v(x * this.sg, y, z).multiplyScalar(this.obj.scale.x).applyQuaternion(this.q).add(this.pos); }
  richt(x, y, z) { return v(x * this.sg, y, z).applyQuaternion(this.q); }
  punkt(n) { this.obj.updateWorldMatrix(true, true); return this.k['RightHand' + n].getWorldPosition(new V3()); }
  zuck(a, b, c) { const m = this.netz; for (const [k, x] of [['wulst1', a], ['wulst2', b], ['wulst3', c]]) { const i = m.morphTargetDictionary?.[k]; if (i !== undefined) m.morphTargetInfluences[i] = x; } } }

// ------------------------------------------------------------ Stoffe
const korn = (w, h, f, n, l, s, seed = 1) => leinwand(w, h, (g) => { const r = zufall(seed); g.fillStyle = f; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, q = r(); g.strokeStyle = q < .5 ? `rgba(0,0,0,${.05 + r() * s})` : `rgba(255,255,255,${.03 + r() * s * .6})`; g.lineWidth = .8 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * l, y + (r() - .5) * l); g.stroke(); } }, { wdh: [1, 1] });
export const koeper = (f, fleck, wdh = [3, 5]) => { const t = leinwand(512, 512, (g, w, h) => { g.fillStyle = f; g.fillRect(0, 0, w, h); g.lineWidth = 2; for (let i = -h; i < w; i += 6) { g.strokeStyle = i % 12 ? 'rgba(255,255,255,.055)' : 'rgba(0,0,0,.16)'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); } const r = zufall(9); for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${r() * .06})`; g.fillRect(r() * w, r() * h, 3 + r() * 30, 2 + r() * 4); } }, { wdh }); return t; };
export const streifen = (a, b, n) => leinwand(512, 512, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = b; g.fillRect((i + .32) * w / n, 0, w / n * .36, h); } g.globalAlpha = .07; g.fillStyle = '#000'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.6); g.globalAlpha = 1; }, { wdh: [1, 1] });

// ------------------------------------------------------------ Handy
export function handy(B = .074, L = .154, T = .0085) { const G = new THREE.Group(), r = .0115, form = (b, l, q) => { const s = new THREE.Shape(), x = b / 2, y = l / 2; s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.absarc(x - q, -y + q, q, -PI / 2, 0); s.lineTo(x, y - q); s.absarc(x - q, y - q, q, 0, PI / 2); s.lineTo(-x + q, y); s.absarc(-x + q, y - q, q, PI / 2, PI); s.lineTo(-x, -y + q); s.absarc(-x + q, -y + q, q, PI, PI * 1.5); return s; };
  const ex = (s, d, b) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -d / 2); return g; };
  netz(ex(form(B - .003, L - .003, r - .001), T - .003, .0015), phys('#6d7480', { m: { roughness: .28, metalness: .85 } }), { in: G }); const glas = netz(new THREE.ShapeGeometry(form(B - .0022, L - .0022, r - .001), 14), phys('#07080b', { m: { roughness: .12 }, kante: .6 }), { in: G }); glas.position.z = T / 2 + .0002; const rueck = netz(new THREE.ShapeGeometry(form(B - .002, L - .002, r), 14), phys('#27313f', { m: { roughness: .35 } }), { in: G }); rueck.position.z = -T / 2 - .0002; rueck.rotation.y = PI;
  const b = B - .0068, l = L - .0068, sg = new THREE.ShapeGeometry(form(b, l, r - .0032), 14), P = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / b + .5, P.getY(i) / l + .5); const bild = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); bild.material.userData = { art: 'licht', kante: .3 }; bild.position.z = T / 2 + .0005; bild.userData.kante = .3; G.add(bild); G.bild = bild;
  for (const [y, h] of [[.034, .010], [.018, .018], [-.002, .018]]) { const k = netz(new THREE.BoxGeometry(.0016, h, .0030), phys('#7d8491', { m: { roughness: .3, metalness: .8 } }), { in: G }); k.position.set((y === .034 ? -1 : -1) * (B / 2 + .0004), y, 0); } { const k = netz(new THREE.BoxGeometry(.0016, .022, .0030), phys('#7d8491', { m: { roughness: .3, metalness: .8 } }), { in: G }); k.position.set(B / 2 + .0004, .018, 0); }
  const insel = netz(ex(form(.030, .034, .007), .0012, .0006), phys('#303b4a', { m: { roughness: .3 } }), { in: G }); insel.position.set(B * .5 - .021, L * .5 - .023, -T / 2 - .001); for (const [x, y] of [[-.006, .007], [.007, .007], [.0, -.007]]) { const c = netz(new THREE.CylinderGeometry(.0052, .0055, .0022, 24), phys('#101218', { m: { roughness: .1 } }), { in: insel }); c.rotation.x = PI / 2; c.position.set(x, y, -.0015); const q = netz(new THREE.CylinderGeometry(.0022, .0022, .0024, 16), phys('#25304a', { m: { roughness: .05 }, kante: 0 }), { in: insel }); q.rotation.x = PI / 2; q.position.set(x, y, -.0017); }
  G.masse = { B, L, T }; return G; }


export const rrF = (b, l, r) => { const s = new THREE.Shape(), x = b / 2, y = l / 2; s.moveTo(-x + r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.absarc(x - r, y - r, r, 0, PI / 2); s.absarc(-x + r, y - r, r, PI / 2, PI); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); return s; };
export const rahmen = (b, l, r, dick, t, m, o = {}) => { const s = rrF(b, l, r), h = rrF(b - 2 * dick, l - 2 * dick, max(.004, r - dick * .7)); s.holes.push(h); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: o.f ?? .004, bevelSize: o.f ?? .004, bevelSegments: 3, curveSegments: 10 }); g.rotateX(PI / 2); return netz(g, m, o); };
export const rbox = (w, h, d, r = .01, seg = 3) => { r = min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); const s = rrF(w - 2 * r, h - 2 * r, min(w / 2 - r, h / 2 - r, max(.0008, r * .8))); const g = new THREE.ExtrudeGeometry(s, { depth: max(1e-5, d - 2 * r), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: seg, curveSegments: 5 }); g.translate(0, 0, -(d - 2 * r) / 2); return g; };
