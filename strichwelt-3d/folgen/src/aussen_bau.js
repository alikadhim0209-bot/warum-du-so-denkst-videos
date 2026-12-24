// Aussenorte, Teil Baukasten: Texturen, Werkstoffe je Stimmung und der Sammler "Bau", der viele Einzelteile zu wenigen Netzen
// zusammenfasst und trotzdem jedem Teil seine eigene Tuschelinie laesst (Kennung je Ecke, siehe tusche()).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTex, newId, rng, lerp, clamp } from './engine.js';

// ---------- Tuschelinien fuer zusammengefasste Netze ----------
// engine.js nimmt fuer kind 'figure' das Material userData.idm. Wir geben ihm eins, das die Kennung aus dem Attribut "kenn" liest.
const TU = new Map();
export function tusche(m, { instanzen = false, weich = false } = {}) {
  const seite = m.material.side ?? 0, k = `${instanzen}|${weich}|${seite}`;
  if (!TU.has(k)) TU.set(k, new THREE.ShaderMaterial({
    side: seite,
    vertexShader: `attribute float kenn; varying vec3 vN; varying float vZ; flat varying float vK;
void main(){ vec4 p=vec4(position,1.); vec3 n=normal; vK=kenn;
#ifdef USE_INSTANCING
 p=instanceMatrix*p; n=mat3(instanceMatrix)*n; ${instanzen ? 'vK+=float(gl_InstanceID)*31.;' : ''}
#endif
 vec4 mv=modelViewMatrix*p; vN=normalize(normalMatrix*n); vZ=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying float vZ; flat varying float vK; void main(){ vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.); gl_FragColor=vec4(${weich ? 'vec2(0.)' : 'n.xy'}, vK, vZ); }`,
  }));
  m.userData.kind = 'figure';
  m.userData.idm = TU.get(k);
  return m;
}

// ---------- Texturen (einmal je Film) ----------
const T = {};
const tex = (n, w, h, fn, meter) => (T[n] ??= Object.assign(canvasTex(w, h, fn, { repeat: [1 / meter[0], 1 / meter[1]] }), { meter }));
const korn = (c, w, h, n, seed, a = 0.05, gr = 3) => { const R = rng(seed); for (let i = 0; i < n; i++) { const v = R() < 0.5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${a * R()})`; c.fillRect(R() * w, R() * h, 1 + R() * gr, 1 + R() * gr); } };
const flecken = (c, w, h, n, seed, farbe, a, r0, r1) => { const R = rng(seed); for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, r = lerp(r0, r1, R()); for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, `rgba(${farbe},${a * (0.4 + 0.6 * R())})`); g.addColorStop(1, `rgba(${farbe},0)`); c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } } };

export const TEX = {
  // Holzverschalung: 10 Bretter a 15 cm; zarte durchgehende Fuge, darueber kurze dunkle Striche wie im Original
  schalung: () => tex('schalung', 1024, 512, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); const R = rng(12), b = h / 10;
    for (let i = 0; i < 10; i++) {
      const y = i * b, g = c.createLinearGradient(0, y, 0, y + b); g.addColorStop(0, 'rgba(120,140,190,.12)'); g.addColorStop(0.25, 'rgba(120,140,190,.0)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, y, w, b);
      c.fillStyle = 'rgba(90,98,130,.26)'; c.fillRect(0, y, w, 2);
      let x = R() * 90; while (x < w) { const l = 26 + R() * 74; c.fillStyle = `rgba(14,14,28,${0.75 + R() * 0.25})`; c.fillRect(x, y - 0.6, l, 3.6); x += l + 30 + R() * 170; }
    }
  }, [3, 1.5]),
  schindel: () => tex('schindel', 1024, 1024, (c, w, h) => {
    c.fillStyle = '#d8d3d4'; c.fillRect(0, 0, w, h); const R = rng(5), n = 16, b = h / n;
    for (let i = 0; i < n; i++) { let x = -R() * 80; while (x < w) { const l = 58 + R() * 46, v = 196 + R() * 52; c.fillStyle = `rgb(${v},${v - 3},${v - 2})`; c.fillRect(x, i * b, l - 2, b - 2); if (R() < 0.35) { c.fillStyle = 'rgba(40,34,48,.4)'; c.fillRect(x + l - 2, i * b, 2, b); } x += l; } c.fillStyle = 'rgba(60,52,70,.36)'; c.fillRect(0, i * b + b - 2.5, w, 2.5); }
    korn(c, w, h, 5200, 3, 0.16);
  }, [3.2, 3.2]),
  ziegel: () => tex('ziegel', 1024, 1024, (c, w, h) => {
    c.fillStyle = '#d9cdc4'; c.fillRect(0, 0, w, h); const R = rng(8), n = 16, b = h / n, l = w / 8;
    for (let i = 0; i < n; i++) for (let k = -1; k < 9; k++) { const v = 0.8 + R() * 0.2; c.fillStyle = `rgb(${255 * v},${246 * v},${240 * v})`; c.fillRect(k * l + (i % 2 ? l / 2 : 0) + 3, i * b + 3, l - 6, b - 6); if (R() < 0.12) { c.fillStyle = 'rgba(30,14,20,.25)'; c.fillRect(k * l + (i % 2 ? l / 2 : 0) + 3, i * b + 3, l - 6, b - 6); } }
    korn(c, w, h, 4000, 4, 0.12);
  }, [1.92, 1.28]),
  putz: () => tex('putz', 512, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); flecken(c, w, h, 16, 6, '90,80,120', 0.07, 40, 130); korn(c, w, h, 3000, 7, 0.07); }, [4, 4]),
  beton: () => tex('beton', 1024, 1024, (c, w, h) => { c.fillStyle = '#f3f0ee'; c.fillRect(0, 0, w, h); flecken(c, w, h, 20, 9, '120,110,140', 0.10, 60, 200); flecken(c, w, h, 10, 10, '255,255,255', 0.3, 50, 160); korn(c, w, h, 9000, 11, 0.12, 2.4); }, [5, 5]),
  // Asphalt aus einzelnen Kieseln: dunkle Zwischenraeume, einzelne helle und dunkle Steine -> raue Koernung wie im Original
  asphalt: () => tex('asphalt', 1024, 1024, (c, w, h) => {
    c.fillStyle = '#403e46'; c.fillRect(0, 0, w, h); const R = rng(9), n = 80, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + 0.5 + (R() - 0.5) * 0.8) * s, y = (j + 0.5 + (R() - 0.5) * 0.8) * s, z = R(), v = z < 0.12 ? 96 + R() * 30 : z > 0.9 ? 214 + R() * 40 : 160 + (R() - 0.5) * 76, r = s * (0.36 + R() * 0.17), o = R() * 6; c.fillStyle = `rgb(${v},${v - 3},${v})`; c.beginPath(); for (let q = 0; q < 6; q++) { const a = o + (q / 6) * 6.283, rr = r * (0.75 + R() * 0.45); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.fill(); }
  }, [1.5, 1.5]),
  wiese: () => tex('wiese', 1024, 1024, (c, w, h) => { c.fillStyle = '#b9b9b9'; c.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 9000; i++) { const v = R() < 0.55 ? 60 + R() * 60 : 215 + R() * 40; c.strokeStyle = `rgba(${v},${v},${v * 0.92},${0.25 + R() * 0.3})`; c.lineWidth = 1 + R() * 2.2; const x = R() * w, y = R() * h, l = 8 + R() * 18; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - 0.5) * l, y - l); c.stroke(); } flecken(c, w, h, 22, 5, '40,40,40', 0.16, 50, 170); }, [4.5, 4.5]),
  kies: () => tex('kies', 1024, 1024, (c, w, h) => { c.fillStyle = '#9d948c'; c.fillRect(0, 0, w, h); const R = rng(19); for (let i = 0; i < 5200; i++) { const v = 150 + R() * 105, r = 3 + R() * 8; c.fillStyle = `rgb(${v},${v * 0.97},${v * 0.92})`; c.beginPath(); c.ellipse(R() * w, R() * h, r, r * 0.7, R() * 3, 0, 7); c.fill(); } flecken(c, w, h, 18, 5, '60,50,60', 0.2, 60, 190); }, [3, 3]),
  hecke: () => tex('hecke', 512, 512, (c, w, h) => { c.fillStyle = '#777'; c.fillRect(0, 0, w, h); const R = rng(24); for (let i = 0; i < 2600; i++) { const v = R() < 0.4 ? 40 + R() * 60 : 170 + R() * 85, r = 5 + R() * 10; c.fillStyle = `rgba(${v},${v},${v * 0.8},.8)`; const x = R() * w, y = R() * h, a = R() * 6.28; c.beginPath(); for (let q = 0; q < 5; q++) { const b = a + q * 1.2566, rr = r * (0.6 + R() * 0.6); c.lineTo(x + Math.cos(b) * rr, y + Math.sin(b) * rr); } c.fill(); } }, [1.6, 1.6]),
  // Laubtupfen: RG = Neigung, B = Helligkeit (nicht als Farbe gelesen)
  tupfen: () => { if (T.tupfen) return T.tupfen; const t = canvasTex(512, 512, (c, w, h) => { c.fillStyle = 'rgb(128,128,120)'; c.fillRect(0, 0, w, h); const R = rng(31); for (let i = 0; i < 1500; i++) { const x = R() * w, y = R() * h, r = 9 + R() * 17, a = R() * 6.28; c.fillStyle = `rgb(${128 + (R() - 0.5) * 210},${128 + (R() - 0.5) * 210},${60 + R() * 195})`; for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const R2 = rng(i * 7 + 1); c.beginPath(); for (let q = 0; q < 6; q++) { const b = a + q * 1.047, rr = r * (0.55 + R2() * 0.7) * (q % 3 === 0 ? 1.25 : 0.85); c.lineTo(x + dx + Math.cos(b) * rr, y + dy + Math.sin(b) * rr); } c.fill(); } } }, { repeat: [1, 1] }); t.colorSpace = THREE.NoColorSpace; return (T.tupfen = t); },
};

// ---------- Leuchtendes, das am Tag ausgeht ----------
// Jede Ecke traegt neben ihrer Nachtfarbe (color) die Farbe bei Tag (tagf); aus = 0..1 blendet um (Ort.mische). Netze ohne tagf bleiben, wie sie sind.
function leuchtstoff() {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true }), aus = { value: 0 }; m.userData.aus = aus;
  m.onBeforeCompile = (s) => { s.uniforms.aus = aus; s.vertexShader = s.vertexShader.replace('void main() {', 'attribute vec3 tagf; varying vec3 vTagf; void main() { vTagf=tagf;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float aus; varying vec3 vTagf; void main() {').replace('#include <color_fragment>', 'diffuseColor.rgb*=dot(vTagf,vec3(1.))<.0001?vColor.rgb:mix(vColor.rgb,vTagf,aus);'); };
  return m;
}
const LAMPE = new THREE.Color(0xf2ecd8).multiplyScalar(0.92), GLAS = new THREE.Color(0x46607e);
// Tagesfarbe aus der Nachtfarbe: helle Lampen werden zu weissem Lampenglas, warme Fenster zu dunklem Glas, alles andere wird nur gedeckelt
function tagfarbe(r, g, b) { const h = Math.max(r, g, b, 1e-4), y = g / h, z = b / h; return h > 1.9 && y > 0.6 ? LAMPE : h > 0.85 && r === h && y > 0.4 && y < 0.72 && z < 0.3 ? GLAS : h > 0.95 ? { r: (r / h) * 0.95, g: y * 0.95, b: z * 0.95 } : { r, g, b }; }

// ---------- Werkstoffe ----------
// Alle Werkstoffe tragen Eckfarben, deshalb darf ein Netz beliebig viele Farben enthalten.
export function werkstoffe(M) {
  const S = THREE.MeshStandardMaterial, w = !!M.regen, n = !!M.nacht, std = { vertexColors: true, roughness: 0.86, metalness: 0, envMapIntensity: 0.5 };
  // Asphalt: vorn koernig, zur Ferne ruhige Flaeche (Entfernung statt Bildhoehe, damit jede Kamera passt)
  const strasse = (o) => { const m = new S({ ...std, map: TEX.asphalt(), color: M.asphalt ?? 0xffffff, roughness: w ? 0.5 : 0.95, ...o }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vWe; void main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vWe=(modelMatrix*vec4(transformed,1.)).xz;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec2 vWe; void main() {').replace('#include <map_fragment>', `
  { vec3 k=texture2D(map,vMapUv).rgb; float d=length(vViewPosition); float q=smoothstep(3.,8.5,d); vec2 h=vWe*.073; float r=sin(h.x*1.7+sin(h.y*2.3))*.5+sin(h.y*3.1+sin(h.x*1.1)*2.)*.5; diffuseColor.rgb*=mix(k*${w ? 'vec3(1.55)' : 'vec3(1.36,1.33,1.36)'},vec3(.53+.022*r),q); }`); }; return m; };
  // Textur zur Ferne hin beruhigen, damit nichts flimmert (mittel = Mittelwert der Textur, ab = Anteil schon ganz vorn)
  const ruhig = (m, mittel, ab) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `{ vec3 k=texture2D(map,vMapUv).rgb; diffuseColor.rgb*=mix(k,${mittel},mix(float(${ab}),.93,smoothstep(1.5,12.,length(vViewPosition)))); }`); }; m.customProgramCacheKey = () => 'ruhig' + mittel; return m; };
  const L = {
    farbe: new S(std),
    glanz: new S({ ...std, roughness: 0.32, envMapIntensity: 0.9 }),
    metall: new S({ ...std, roughness: 0.38, metalness: 0.35, envMapIntensity: 0.9 }),
    schalung: new S({ ...std, map: TEX.schalung() }),
    schindel: new S({ ...std, map: TEX.schindel(), roughness: 1 }),
    ziegel: new S({ ...std, map: TEX.ziegel() }),
    putz: new S({ ...std, map: TEX.putz() }),
    beton: new S({ ...std, map: TEX.beton(), roughness: w ? 0.45 : 0.95 }),
    asphalt: strasse({}),
    wiese: new S({ ...std, map: TEX.wiese(), roughness: 1, envMapIntensity: 0.25 }),
    kies: ruhig(new S({ ...std, map: TEX.kies(), roughness: w ? 0.6 : 1 }), 'vec3(.55,.53,.5)', 0.42),
    hecke: new S({ ...std, map: TEX.hecke(), roughness: 1, envMapIntensity: 0.25 }),
    glas: new S({ ...std, roughness: 0.12, metalness: 0.1, envMapIntensity: n ? 0.8 : 1.5 }),
    leucht: leuchtstoff(),
  };
  for (const k in L) L[k].name = k;
  return L;
}

const _c = new THREE.Color();
export class Bau {
  constructor(W) { this.W = W; this.L = new Map(); this.lage = new THREE.Matrix4(); this.spiegel = false; }
  // fn mit verschobenem/gedrehtem Koordinatensystem ausfuehren
  in({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }, fn) {
    const alt = this.lage.clone(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), sk = Array.isArray(s) ? s : [s, s, s];
    this.lage.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(...sk)));
    fn(this); this.lage = alt; return this;
  }
  // Geometrie aufnehmen. c Farbe (hex/Color), l Leuchtfaktor, id gemeinsame Kennung (keine Linie dazwischen)
  geo(w, g, { c = 0xffffff, p, r, s, id, l = 1, uv = 'meter', farbe, tag } = {}) { // tag: Farbe bei Tag (nur 'leucht')
    g = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    const n = g.attributes.position.count, P = g.attributes.position, N = g.attributes.normal, m = this.W[w];
    if (s) g.scale(...(Array.isArray(s) ? s : [s, s, s]));
    const mt = m.map?.meter;
    if (p && !r) g.translate(...p);
    if (mt && uv === 'meter') { const U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = Math.abs(N.getX(i)), b = Math.abs(N.getY(i)), d = Math.abs(N.getZ(i)); if (b > 0.75) { U[i * 2] = P.getX(i); U[i * 2 + 1] = P.getZ(i); } else if (a > d) { U[i * 2] = P.getZ(i); U[i * 2 + 1] = P.getY(i); } else { U[i * 2] = P.getX(i); U[i * 2 + 1] = P.getY(i); } } g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); }
    else if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    if (r) { g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...(p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1))); }
    g.applyMatrix4(this.lage);
    if (this.lage.determinant() < 0) { // gespiegelt: Umlaufsinn richten
      for (const k in g.attributes) { const A = g.attributes[k], z = A.itemSize, a = A.array; for (let i = 0; i < n; i += 3) for (let q = 0; q < z; q++) { const t = a[(i + 1) * z + q]; a[(i + 1) * z + q] = a[(i + 2) * z + q]; a[(i + 2) * z + q] = t; } }
    }
    const C = new Float32Array(n * 3), K = new Float32Array(n).fill(id ?? newId());
    if (farbe) for (let i = 0; i < n; i++) { farbe(_c, P.getX(i), P.getY(i), P.getZ(i), i); C.set([_c.r * l, _c.g * l, _c.b * l], i * 3); }
    else { _c.set(c); for (let i = 0; i < n; i++) C.set([_c.r * l, _c.g * l, _c.b * l], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('kenn', new THREE.BufferAttribute(K, 1));
    if (w === 'leucht') { const D = new Float32Array(n * 3), q = tag === undefined ? null : new THREE.Color(tag); for (let i = 0; i < n * 3; i += 3) { const d = q || tagfarbe(C[i], C[i + 1], C[i + 2]); D[i] = d.r; D[i + 1] = d.g; D[i + 2] = d.b; } g.setAttribute('tagf', new THREE.BufferAttribute(D, 3)); }
    if (!this.L.has(w)) this.L.set(w, []);
    this.L.get(w).push(g);
    return this;
  }
  kasten(w, [b, h, t], p, o = {}) { return this.geo(w, new THREE.BoxGeometry(b, h, t), { p, ...o }); }
  rohr(w, r0, r1, h, p, o = {}) { return this.geo(w, new THREE.CylinderGeometry(r1, r0, h, o.n || 12), { p, ...o }); }
  // liegende Flaeche (x-Breite, z-Tiefe)
  boden(w, b, t, p, o = {}) { return this.geo(w, new THREE.PlaneGeometry(b, t).rotateX(-Math.PI / 2), { p, ...o }); }
  stange(w, r, A, B, o = {}) { const a = new THREE.Vector3(...A), d = new THREE.Vector3(...B).sub(a), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, o.n || 8).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...A); return this.geo(w, g, o); }
  // Umriss [[x,y],...] nach +z ausgezogen
  profil(w, pts, tiefe, o = {}) { return this.geo(w, new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))), { depth: tiefe, bevelEnabled: false }), o); }
  // Senkrechte Wand in der xy-Ebene mit Loechern [x0,x1,y0,y1]; kontur(x) = Oberkante (z. B. Giebel)
  wand(w, x0, x1, h, loecher, z, dicke, o = {}) {
    const id = o.id ?? newId(), X = [...new Set([x0, x1, ...loecher.flatMap((l) => [l[0], l[1]])])].filter((x) => x >= x0 && x <= x1).sort((a, b) => a - b);
    for (let i = 0; i + 1 < X.length; i++) { const a = X[i], b = X[i + 1], m = (a + b) / 2; let u = 0; const H = loecher.filter((l) => l[0] <= m && l[1] >= m).sort((p, q) => p[2] - q[2]); for (const l of [...H, [0, 0, h, h]]) { if (l[2] - u > 0.001) this.kasten(w, [b - a, l[2] - u, dicke], [m, (u + l[2]) / 2, z], { ...o, id }); u = Math.max(u, l[3]); } }
    return this;
  }
  // -> THREE.Group aus einem Netz je Werkstoff
  fertig({ schatten = true, linie = true, ziel = new THREE.Group(), ebene } = {}) {
    for (const [w, L] of this.L) {
      const m = new THREE.Mesh(L.length > 1 ? mergeGeometries(L) : L[0], this.W[w]);
      m.castShadow = schatten && w !== 'leucht'; m.receiveShadow = w !== 'leucht';
      if (linie) tusche(m); else m.userData.kind = 'noink';
      if (ebene) m.layers.set(ebene);
      m.name = w; ziel.add(m);
    }
    this.L.clear();
    return ziel;
  }
  // zusammengefasste Geometrie eines Werkstoffs (zum Instanzieren)
  geometrie(w) { const L = this.L.get(w); this.L.delete(w); return L.length > 1 ? mergeGeometries(L) : L[0]; }
}

// Viele gleiche Bauteile: teile = [{p,r,s,c}], bau = Bau mit beliebigen Werkstoffen
export function vielfach(bau, teile, { schatten = true, linie = true } = {}) {
  const g = new THREE.Group(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const w of [...bau.L.keys()]) {
    const I = new THREE.InstancedMesh(bau.geometrie(w), bau.W[w], teile.length);
    teile.forEach((t, i) => { const s = t.s ?? 1; I.setMatrixAt(i, M.compose(new THREE.Vector3(...t.p), q.setFromEuler(e.set(...(t.r || [0, 0, 0]))), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s))); if (t.c !== undefined) I.setColorAt(i, _c.set(t.c)); });
    I.castShadow = schatten && w !== 'leucht'; I.receiveShadow = w !== 'leucht'; I.frustumCulled = false;
    if (linie) tusche(I, { instanzen: true }); else I.userData.kind = 'noink';
    g.add(I);
  }
  g.userData.setze = (i, m) => g.children.forEach((I) => { I.setMatrixAt(i, m); I.instanceMatrix.needsUpdate = true; });
  return g;
}

// ---------- Schilder ----------
// Beschriftete Tafel als eigenes Netz. zeilen: [[text, groesse, farbe?], ...] oder fn(c,w,h)
export function tafel(b, h, inhalt, { grund = '#fff', rand = null, farbe = '#111', leucht = 0.12, px = 300, radius = 0.03, doppel = false, schrift = '900' } = {}) {
  const w = Math.min(2048, Math.round(b * px)), H = Math.min(2048, Math.round((h * w) / b)), t = canvasTex(w, H, (c) => {
    c.fillStyle = grund; c.beginPath(); c.roundRect(0, 0, w, H, radius * w); c.fill();
    if (rand) { c.strokeStyle = rand; c.lineWidth = Math.max(3, Math.min(w, H) * 0.028); const e = Math.min(w, H) * 0.045; c.beginPath(); c.roundRect(e, e, w - 2 * e, H - 2 * e, radius * w * 0.7); c.stroke(); }
    if (typeof inhalt === 'function') return inhalt(c, w, H);
    const Z = inhalt.map((z) => (Array.isArray(z) ? z : [z, 1])), su = Z.reduce((a, z) => a + z[1], 0), fr = Math.min(w, H) * (rand ? 0.1 : 0.05); let y = fr; const hh = H - 2 * fr;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [s, g, f] of Z) { const zh = (hh * g) / su; let fs = zh * 0.92; c.font = `${schrift} ${fs}px "Libre Franklin"`; const m = c.measureText(s).width, mx = w - 2.2 * fr; if (m > mx) fs *= mx / m; c.font = `${schrift} ${fs}px "Libre Franklin"`; c.fillStyle = f || farbe; c.fillText(s, w / 2, y + zh / 2 + fs * 0.05); y += zh; }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: leucht, envMapIntensity: 0.4, alphaTest: 0.5, side: doppel ? THREE.DoubleSide : THREE.FrontSide }));
  m.receiveShadow = true; m.userData.oid = newId(); m.userData.tafel = t;
  return m;
}

// ---------- Bewegung: wegfliegende Dinge, rein aus der Zeit ----------
// s = Sekunden seit dem Treffer (<0: steht), v Startgeschwindigkeit, w Drehrate. Prallt zweimal ab und bleibt liegen.
export function wurf(s, y0, v, { g = 9.8, boden = 0.12, prall = 0.38, reib = 0.55 } = {}) {
  let x = 0, z = 0, y = y0, vy = v[1], f = 1, t = s, dreh = 0;
  if (s <= 0) return { x: 0, y: y0, z: 0, dreh: 0, liegt: false };
  for (let k = 0; k < 4; k++) {
    const T0 = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * Math.max(0, y - boden)))) / g;
    if (t <= T0 || k === 3) { if (k === 3) t = Math.min(t, 0.0001); return { x: x + v[0] * f * t, z: z + v[2] * f * t, y: Math.max(boden, y + vy * t - 0.5 * g * t * t), dreh: dreh + f * t, liegt: k === 3 }; }
    x += v[0] * f * T0; z += v[2] * f * T0; dreh += f * T0; vy = (g * T0 - vy) * prall; y = boden; f *= reib; t -= T0;
  }
}
// Gegenstand mit Ruhelage, der wegfliegen, hochploppen und verschwinden kann
export class Ding {
  constructor(gruppe, { boden = 0.15, mitte = 0 } = {}) { this.gruppe = gruppe; this.boden = boden; this.mitte = mitte; this.merke(); }
  merke() { this.p0 = this.gruppe.position.clone(); this.r0 = this.gruppe.rotation.clone(); this.s0 = this.gruppe.scale.clone(); return this; }
  get x() { return this.p0.x; } get z() { return this.p0.z; }
  // s Sekunden seit Treffer; v [m/s], w [rad/s]
  flug(s, v = [9, 7, 3], w = [3, 5, 7]) {
    const q = wurf(s, this.p0.y, v, { boden: this.boden });
    this.gruppe.position.set(this.p0.x + q.x, q.y, this.p0.z + q.z);
    this.gruppe.rotation.set(this.r0.x + w[0] * q.dreh, this.r0.y + w[1] * q.dreh, this.r0.z + w[2] * q.dreh);
    return this;
  }
  // u 0..1: aus dem Boden schiessen, mit Nachfedern
  plopp(u) { const k = u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(11 * u) * (1 - u * u * u); this.gruppe.visible = k > 0.001; this.gruppe.scale.set(this.s0.x * (1.15 - 0.15 * k), this.s0.y * Math.max(0.001, k), this.s0.z * (1.15 - 0.15 * k)); return this; }
  zeige(b) { this.gruppe.visible = b; return this; }
}
