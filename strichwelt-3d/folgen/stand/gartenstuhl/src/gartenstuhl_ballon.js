// Folge "gartenstuhl": 42 Ballons mit echter Physik, der Gartenstuhl, Fetzen
// Traube: jeder Ballon ist ein Punkt mit Auftrieb, Luftwiderstand, eigener Schnur (Hoechstlaenge) und Abstand zu allen anderen.
// Die Bewegung wird beim Bauen einer Einstellung einmal durchgerechnet (immer gleich) und dann je Bild nur abgelesen: Bilder duerfen einzeln gerendert werden.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { newId, mesh, mat, rng, canvasTex } from './engine.js';
const V = THREE.Vector3, PI = Math.PI, S = Math.sin, kl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ANZAHL = 42, FARBEN = [0xf2382e, 0xffc81f, 0x2f8ee8, 0xff8a1f, 0xfafafa, 0x35b84c, 0xff6fa8, 0x8a55d8];
const FPS = 60, UNTER = 5, MARKE = '@alis.clips_22';
// Schnuere enden an vier Punkten des Stuhls (oertlich: x rechts, y hoch, z nach vorn)
export const ANKER = [[-0.33, 0.68, -0.14], [0.33, 0.68, -0.14], [-0.3, 1.0, -0.22], [0.3, 1.0, -0.22]];
// feste Eigenschaften je Ballon
const WESEN = (() => { const R = rng(42), L = []; for (let i = 0; i < ANZAHL; i++) { const u = (i * 0.618034) % 1, r = 0.3 + 0.055 * R(); L.push({ r, l: 1.75 + 2.5 * u ** 0.85, f: FARBEN[(i * 5 + ((i / 8) | 0)) % 8], a: R() * 6.283, w: R(), k: 0 }); } const q = 6.283 / 1; L.forEach((b, i) => { const links = Math.cos(b.a) < 0, vorn = i % 3 === 0; b.k = (vorn ? 0 : 2) + (links ? 0 : 1); void q; }); return L; })();
export const BALLONS = WESEN;

const q_ = new THREE.Quaternion(), e_ = new THREE.Euler();
// Lage des Stuhls: {x,y,z, r (Drehung um y), kipp (zur Seite), nick (nach hinten)} -> Matrix
export const stuhlmatrix = (p, M = new THREE.Matrix4()) => M.compose(new V(p.x, p.y, p.z), q_.setFromEuler(e_.set(p.nick || 0, p.r || 0, p.kipp || 0, 'YXZ')), new V(1, 1, 1));

export class Bahn {
  // lage(t) -> Stuhllage; da(i) Zeit der Geburt; weg(i) Zeit des Platzens (sonst Infinity); wind(t) -> [x,z]
  constructor(lage, t0, t1, { da = () => -1e9, weg = () => Infinity, wind = () => [0.6, 0.1], start = null, vorlauf = 3, n = ANZAHL, kopf = 0.55 } = {}) {
    const N = n, dt = 1 / (FPS * UNTER), F = Math.ceil((t1 - t0) * FPS) + 2, P = (this.P = new Float32Array(F * N * 3)), x = new Float64Array(N * 3), v = new Float64Array(N * 3), M = new THREE.Matrix4(), A = ANKER.map((a) => new V(...a)), W = A.map(() => new V()), R = rng(9), dabei = new Uint8Array(N), tot = new Uint8Array(N);
    Object.assign(this, { t0, F, N, da, weg, lage });
    const anker = (t) => { stuhlmatrix(lage(t), M); A.forEach((a, k) => W[k].copy(a).applyMatrix4(M)); };
    anker(t0); for (let i = 0; i < N; i++) { const b = WESEN[i], k = W[b.k]; x[i * 3] = k.x + Math.cos(b.a) * b.w * 1.3; x[i * 3 + 1] = k.y + b.l * 0.95; x[i * 3 + 2] = k.z + S(b.a) * b.w * 1.3; }
    const schritt = (t) => {
      anker(t); const p = lage(t), w = wind(t), kx = p.x - (p.kipp || 0) * 1.15, ky = p.y + 1.2, kz = p.z;
      for (let i = 0; i < N; i++) {
        const b = WESEN[i], j = i * 3, lebt = t >= da(i); if (!lebt) continue; const k = W[b.k]; if (!dabei[i]) { dabei[i] = 1; if (da(i) > -1e8) { const s = start ? start(i, t) : [k.x, k.y, k.z]; x[j] = s[0] + (R() - 0.5) * 0.1; x[j + 1] = s[1] + 0.1 * R(); x[j + 2] = s[2] + (R() - 0.5) * 0.1; v[j] = 0; v[j + 1] = 2.5; v[j + 2] = 0; } }
        const tt = t >= weg(i); tot[i] = tt ? 1 : 0; const c = tt ? 1.2 : 1.6, boe = tt ? 0 : 0.5;
        v[j] += (c * (w[0] + boe * S(t * 2.1 + b.a * 3) - v[j])) * dt; v[j + 1] += (tt ? -9.81 - c * v[j + 1] : 42 - c * v[j + 1]) * dt; v[j + 2] += (c * (w[1] + boe * S(t * 1.7 + b.a * 5) - v[j + 2])) * dt;
        x[j] += v[j] * dt; x[j + 1] += v[j + 1] * dt; x[j + 2] += v[j + 2] * dt;
      }
      const ox = x.slice();
      for (let z = 0; z < 4; z++) {
        for (let i = 0; i < N; i++) { if (!dabei[i] || tot[i]) continue; const ri = WESEN[i].r, a = i * 3; for (let m = i + 1; m < N; m++) { if (!dabei[m] || tot[m]) continue; const c = m * 3, d = (ri + WESEN[m].r) * 1.045, dx = x[c] - x[a], dz = x[c + 2] - x[a + 2], dy = (x[c + 1] - x[a + 1]) * 0.93, q = dx * dx + dy * dy + dz * dz; if (q >= d * d || q < 1e-9) continue; const l = Math.sqrt(q), s = (0.5 * (d - l)) / l; x[a] -= dx * s; x[a + 1] -= dy * s; x[a + 2] -= dz * s; x[c] += dx * s; x[c + 1] += dy * s; x[c + 2] += dz * s; } }
        for (let i = 0; i < N; i++) { if (!dabei[i]) continue; const b = WESEN[i], j = i * 3, k = W[b.k]; if (!tot[i]) { const dx = x[j] - kx, dy = x[j + 1] - ky, dz = x[j + 2] - kz, l = Math.hypot(dx, dy, dz), m = kopf + b.r; if (l < m && l > 1e-5) { const s = (m - l) / l; x[j] += dx * s; x[j + 1] += dy * s; x[j + 2] += dz * s; } } const dx = x[j] - k.x, dy = x[j + 1] - k.y, dz = x[j + 2] - k.z, l = Math.hypot(dx, dy, dz); if (l > b.l) { const s = b.l / l; x[j] = k.x + dx * s; x[j + 1] = k.y + dy * s; x[j + 2] = k.z + dz * s; } }
      }
      for (let j = 0; j < N * 3; j++) v[j] += (x[j] - ox[j]) / dt;
      for (let i = 0; i < N; i++) { const j = i * 3, l = Math.hypot(v[j], v[j + 1], v[j + 2]), g = tot[i] ? 9 : 26; if (l > g) { v[j] *= g / l; v[j + 1] *= g / l; v[j + 2] *= g / l; } }
    };
    for (let s = Math.round(vorlauf / dt); s > 0; s--) { const L = lage(t0), alt = lage; lage = () => L; schritt(t0); lage = alt; }
    for (let f = 0; f < F; f++) { P.set(x, f * N * 3); for (let s = 0; s < UNTER; s++) schritt(t0 + f / FPS + s * dt); }
  }
  ort(i, t, o = new V()) { const f = kl((t - this.t0) * FPS, 0, this.F - 1.001), a = Math.floor(f), u = f - a, j = (a * this.N + i) * 3, k = j + this.N * 3, P = this.P; return o.set(P[j] + (P[k] - P[j]) * u, P[j + 1] + (P[k + 1] - P[j + 1]) * u, P[j + 2] + (P[k + 2] - P[j + 2]) * u); }
}

// Steile Fahrt: die Traube wird im mitfahrenden Stuhl gerechnet und eilt ihm um vor Sekunden voraus (Helium zieht). hoehe(t) ist die Fahrt, lage die Bewegung darin
export class Fahrt extends Bahn {
  constructor(lage, hoehe, t0, t1, o = {}) { super(lage, t0, t1, o); this.hoehe = hoehe; this.vor = o.vor ?? 0.05; this.lage = (t) => { const L = lage(t); return { ...L, y: L.y + hoehe(t) }; }; }
  ort(i, t, o = new V()) { super.ort(i, t, o); o.y += this.hoehe(t) + Math.max(0, Math.min(0.28, this.hoehe(t + this.vor) - this.hoehe(t))); return o; }
}

// ---------- Ballonform: oben rund, unten zum Hals hin schmal, Knoten. Radius 1, Mitte im Ursprung, Hals bei y = -1.27 ----------
const HALS = 1.27;
function ballongeo(fein = 1) {
  const P = []; const n = Math.round(22 * fein); for (let i = 0; i <= n; i++) { const a = -PI / 2 + (i / n) * PI, y = S(a), x = Math.cos(a), q = y < 0 ? -y : 0; P.push(new THREE.Vector2(Math.max(0, x * (1 - 0.1 * q * q)), y < 0 ? y * (1 + 0.16 * q * q) : y)); }
  P[0].set(0.045, -1.16); const k = new THREE.LatheGeometry(P, Math.round(26 * fein)), kn = new THREE.ConeGeometry(0.1, 0.13, 8).translate(0, -1.2, 0).toNonIndexed(), q = k.toNonIndexed(); q.computeVertexNormals(); // glatte Normalen aus der Huelle
  const p = q.attributes.position, m = q.attributes.normal; for (let i = 0; i < p.count; i++) { const v = new V(p.getX(i), p.getY(i) * (p.getY(i) < 0 ? 0.8 : 1), p.getZ(i)).normalize(); m.setXYZ(i, v.x, v.y, v.z); }
  const g = mergeGeometries([q, kn]); g.deleteAttribute('uv'); return g;
}
const ballonstoff = () => { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0, envMapIntensity: 0.55 }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 N=normalize(vNormal), E=normalize(vViewPosition); float f=pow(1.-abs(dot(N,E)),2.2); outgoingLight+=diffuseColor.rgb*(.16+.42*f); float h=smoothstep(.945,.965,dot(N,normalize(vec3(-.42,.55,.72)))); float h2=smoothstep(.985,.992,dot(N,normalize(vec3(-.12,.62,.78)))); outgoingLight=mix(outgoingLight,vec3(1.25),h*.8+h2*.6); }\n#include <opaque_fragment>`); }; return m; };
// je Ballon eigene Kennung: jeder bekommt seine eigene Tuschelinie, auch wenn zwei sich beruehren
const kennung = () => new THREE.ShaderMaterial({ vertexShader: 'varying float z; flat varying float k; void main(){ vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.); z=-m.z; k=float(gl_InstanceID)*3.+700001.; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying float z; flat varying float k; void main(){ gl_FragColor=vec4(0.,0.,k,z); }' });

const SEG = 9, ECK = 5;
export class Traube {
  constructor({ marke = true, farben = null } = {}) {
    this.g = new THREE.Group(); const I = (this.I = new THREE.InstancedMesh(ballongeo(), ballonstoff(), ANZAHL)); I.frustumCulled = false; I.castShadow = true; I.receiveShadow = false; I.userData.kind = 'figure'; I.userData.idm = kennung(); WESEN.forEach((b, i) => I.setColorAt(i, new THREE.Color(farben ? farben[i % farben.length] : b.f))); this.g.add(I);
    const n = ANZAHL * SEG * ECK, g = (this.sg = new THREE.BufferGeometry()), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (let b = 0; b < ANZAHL; b++) for (let s = 0; s < SEG - 1; s++) for (let e = 0; e < ECK; e++) { const a = (b * SEG + s) * ECK + e, c = (b * SEG + s) * ECK + ((e + 1) % ECK); idx.push(a, c, a + ECK, c, c + ECK, a + ECK); } g.setIndex(idx);
    this.sm = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xf6efe0, roughness: 0.9, emissive: 0x4a453c, side: THREE.DoubleSide })); this.sm.frustumCulled = false; this.sm.castShadow = true; this.sm.userData.kind = 'noink'; this.g.add(this.sm);
    if (marke) { const t = canvasTex(1024, 512, (c) => { c.clearRect(0, 0, 1024, 512); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#16121c'; c.font = '900 118px "Libre Franklin"'; c.fillText(MARKE, 512, 190); c.font = '900 190px "Libre Franklin"'; c.fillText('22', 512, 350); }); this.ms = new THREE.Mesh(new THREE.SphereGeometry(1.012, 40, 20, PI * 0.5 - 1.08, 2.16, PI / 2 - 0.62, 1.24), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); this.ms.userData.kind = 'noink'; this.ms.renderOrder = 3; this.ms.visible = false; this.g.add(this.ms); }
    this.fz = new Fetzen(); this.g.add(this.fz.g); this.M = new THREE.Matrix4();
  }
  // bahn: Bahn; schrift: Nummer des Ballons mit Wasserzeichen; dick: Schnurdicke
  zeige(bahn, t, cam, { schrift = null, dick = 1, ruck = null } = {}) {
    const L = (this.L = bahn.lage(t)), M = stuhlmatrix(L, this.M), A = ANKER.map((a) => new V(...a).applyMatrix4(M)), p = new V(), ax = new V(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), s = new V(), hoch = new V(0, 1, 0), pos = this.sg.attributes.position, nor = this.sg.attributes.normal, cp = cam.position; let j = 0;
    if (this.ms) this.ms.visible = false; const bl = [];
    for (let i = 0; i < ANZAHL; i++) {
      const b = WESEN[i], ge = bahn.da(i), to = bahn.weg(i), k = A[b.k], da = t >= ge && i < bahn.N, tot = t >= to; let u = da ? kl((t - ge) / 0.28) : 0; u = u < 1 ? 1 - (1 - u) ** 3 : 1; const wab = da && ge > -1e8 ? 1 + 0.16 * Math.exp(-(t - ge) * 7) * S((t - ge) * 26) : 1;
      bahn.ort(i, t, p); ax.copy(p).sub(k); const d = ax.length() || 1e-3; ax.divideScalar(d); if (da && !tot) { const e = ax.clone(); e.y += 0.25; e.normalize(); q.setFromUnitVectors(hoch, e); s.set(b.r * u * (2 - wab), b.r * u * wab, b.r * u * (2 - wab)); m.compose(p, q, s); if (schrift === i && this.ms) { const r = new V().subVectors(cp, p).applyQuaternion(q.clone().invert()), w = Math.atan2(r.x, r.z), dq = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(hoch, w)); this.ms.visible = true; this.ms.position.copy(p); this.ms.quaternion.copy(dq); this.ms.scale.copy(s); } ax.copy(e); } else m.makeScale(0, 0, 0); this.I.setMatrixAt(i, m);
      if (tot) bl.push([to, bahn.ort(i, to, new V()), b]);
      // Schnur: vom Anker zum Hals, haengt durch, wenn sie locker ist, und zittert im Fahrtwind
      const en = da ? (tot ? p : p.clone().addScaledVector(ax, -b.r * HALS * u)) : k, l = k.distanceTo(en), lo = Math.max(0, (tot ? b.l : b.l - b.r * HALS) * Math.min(1, u * 1.2) - l), du = Math.sqrt(lo * Math.max(l, 0.1)) * 0.5, r = Math.max(0.0042, k.distanceTo(cp) * 0.00062) * dick * (da ? 1 : 0), a1 = new V(), t1 = new V().subVectors(en, k).normalize(), e1 = new V(0, 0, 1).addScaledVector(t1, -t1.z).normalize(), e2 = new V().crossVectors(t1, e1);
      for (let g = 0; g < SEG; g++) { const v = g / (SEG - 1), h = 4 * v * (1 - v), w = 0.02 * h * S(t * 17 + i * 2.3 - v * 7); a1.lerpVectors(k, en, v); a1.y -= du * h * (tot ? 0.2 : 1); a1.x += w + du * 0.4 * h * Math.cos(b.a); a1.z += w * 0.6 + du * 0.4 * h * S(b.a); for (let e = 0; e < ECK; e++) { const o = (e / ECK) * 2 * PI, c = Math.cos(o), n = S(o), nx = e1.x * c + e2.x * n, ny = e1.y * c + e2.y * n, nz = e1.z * c + e2.z * n; pos.setXYZ(j, a1.x + nx * r, a1.y + ny * r, a1.z + nz * r); nor.setXYZ(j, nx, ny, nz); j++; } }
    }
    this.I.instanceMatrix.needsUpdate = true; if (this.I.instanceColor) this.I.instanceColor.needsUpdate = true; pos.needsUpdate = nor.needsUpdate = true; this.fz.zeige(bl, t, cam, ruck); return this;
  }
}
// ---------- Fetzen: Gummistuecke fliegen auseinander, bremsen in der Luft und trudeln, dazu ein kurzer weisser Knallstern ----------
const sternTex = () => canvasTex(256, 256, (c) => { c.translate(128, 128); const z = (r0, r1, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI, r = i % 2 ? r0 : r1 * (0.78 + 0.22 * S(i * 5.3)); c.lineTo(Math.cos(a) * r, S(a) * r); } c.closePath(); c.fill(); }; z(66, 126, '#14101c'); z(58, 112, '#ffffff'); z(36, 70, '#ffe14a'); });
class Fetzen {
  constructor(n = 90) { this.n = n; const s = new THREE.Shape([[-0.5, -0.3], [-0.1, -0.5], [0.45, -0.28], [0.5, 0.2], [0.12, 0.5], [-0.05, 0.16], [-0.42, 0.34]].map((a) => new THREE.Vector2(...a))), g = new THREE.ShapeGeometry(s, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.5 * p.getX(i) ** 2 - 0.3 * p.getY(i) ** 2); g.computeVertexNormals(); this.g = new THREE.Group(); this.I = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, emissive: 0x201818 }), n); this.I.frustumCulled = false; this.I.castShadow = true; this.g.add(this.I); this.I.setColorAt(0, new THREE.Color(1, 1, 1)); const t = sternTex(); this.S = [0, 1, 2].map(() => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); q.renderOrder = 12; q.userData.kind = 'noink'; this.g.add(q); return q; }); const R = rng(17); this.Z = Array.from({ length: n }, () => [R(), R(), R(), R(), R()]); }
  zeige(L, t, cam) { let k = 0; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), p = new V(); this.S.forEach((s) => (s.visible = false)); L.forEach(([t0, o, b], i) => { const s = t - t0; if (s < 0 || s > 5) return; c.set(b.f); if (s < 0.1 && i < 3) { const w = this.S[i]; w.visible = true; w.position.copy(o); w.scale.setScalar(b.r * (2.6 + 16 * s)); w.material.opacity = 1 - Math.max(0, s - 0.05) / 0.05; w.material.rotation = i * 1.3; }
    for (let j = 0; j < 14 && k < this.n; j++, k++) { const z = this.Z[(i * 14 + j) % this.n], a = z[0] * 2 * PI, h = z[1] * 2 - 1, w = Math.sqrt(1 - h * h), v = 3.2 + 4.5 * z[2], D = 4.2, g = (1 - Math.exp(-D * s)) / D, fall = (9.81 / D) * (s - g); p.set(o.x + Math.cos(a) * w * (b.r + v * g) + 0.1 * S(s * 6 + z[3] * 9) * Math.min(1, s), o.y + h * (b.r + v * g) - fall, o.z + S(a) * w * (b.r + v * g)); e.set(s * (7 + 9 * z[3]) + z[0] * 6, s * (5 + 8 * z[4]), s * 6 * (z[2] - 0.5)); const m = b.r * (0.26 + 0.3 * z[4]); M.compose(p, q.setFromEuler(e), new V(m, m, m)); this.I.setMatrixAt(k, M); this.I.setColorAt(k, c); } });
    this.I.count = k; this.I.visible = k > 0; this.I.instanceMatrix.needsUpdate = true; this.I.instanceColor.needsUpdate = true; void cam; }
}

// ---------- Gartenstuhl: Alurohr mit rot-weissen Gurten, Armlehnen. Ursprung Boden Mitte, Blick nach +z ----------
export function stuhl() {
  const g = new THREE.Group(), alu = new THREE.MeshStandardMaterial({ color: 0xd4dae2, roughness: 0.32, metalness: 0.55, envMapIntensity: 1 }), rot = mat(0xe3241c, { roughness: 0.75, side: THREE.DoubleSide, emissive: 0x2a0403 }), we = mat(0xfff8ea, { roughness: 0.8, side: THREE.DoubleSide, emissive: 0x2a2722 }), pl = mat(0xf2f0e8, { roughness: 0.5 }), id = newId();
  const rohr = (P, r = 0.0145, z = false) => { const k = new THREE.CatmullRomCurve3(P.map((a) => new V(...a)), z, 'catmullrom', 0.15); g.add(mesh(new THREE.TubeGeometry(k, P.length * 7, r, 10, z), alu, { oid: id })); };
  const B = 0.3; for (const s of [-1, 1]) { const x = s * B; rohr([[x, 0.0, 0.3], [x, 0.3, 0.06], [x, 0.66, -0.24]]); rohr([[x, 0.0, -0.3], [x, 0.3, -0.02], [x, 0.64, 0.25], [x, 0.665, 0.2]]); rohr([[x, 0.42, 0.26], [x, 0.415, 0.0], [x, 0.4, -0.2], [x, 0.66, -0.25], [x, 1.02, -0.34]]); g.add(mesh(new THREE.CapsuleGeometry(0.024, 0.44, 6, 12).rotateX(PI / 2).scale(1.35, 0.7, 1), pl, { p: [x, 0.682, 0.0], oid: newId() })); }
  rohr([[-B, 0.0, 0.3], [B, 0.0, 0.3]]); rohr([[-B, 0.0, -0.3], [B, 0.0, -0.3]]); rohr([[-B, 0.42, 0.26], [B, 0.42, 0.26]]); rohr([[-B, 1.02, -0.34], [B, 1.02, -0.34]]); rohr([[-B, 0.4, -0.2], [B, 0.4, -0.2]]);
  const gurt = (a, b, c, d, m, dicke = 0.004) => { const q = new THREE.BoxGeometry(c, dicke, d), h = new THREE.Mesh(q, m); const p = new V(...a), e = new V(...b); h.position.copy(p).lerp(e, 0.5); h.castShadow = h.receiveShadow = true; h.userData.oid = newId(); g.add(h); return h; };
  for (let i = 0; i < 6; i++) { const z = 0.22 - i * 0.082; gurt([-B, 0.43, z], [B, 0.43 - 0.012, z], 2 * B, 0.066, i % 2 ? we : rot); } // Sitz, quer
  for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, y = 0.46 + u * 0.55, z = -0.215 - u * 0.125; const h = gurt([-B, y, z + 0.016], [B, y, z + 0.016], 2 * B, 0.066, i % 2 ? we : rot); h.rotation.x = PI / 2 - 0.24; }
  return g;
}
