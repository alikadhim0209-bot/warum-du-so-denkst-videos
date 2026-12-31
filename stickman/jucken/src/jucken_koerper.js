// Gemeinsames Geruest der Figuren in "jucken": weisser Strichfiguren-Kopf im Raum, raeumlicher Koerper, greifende Haende, Haltungen.
// Grundlage: kippt_figur.js (kopiert, dort nichts geaendert). Neu: Krallenhand zum Kratzen, Rollkragen, freie Stoffe je Figur, Haltung sitzt3, Flaechenpunkte und kratze().
// Kopfzeichnung: Kopfradius = 1, y nach unten. Koerper: Meter, Weltkoordinaten. l/r = Koerperseite der Figur. Alles folgt nur aus t.
import * as THREE from 'three';
import { klemm, weich, misch } from './folge.js';
import { TUSCHE, HELL, TAU, GR, kl, mi, farbe, setzeLicht, flaeche, linie, kreis, pinsel, kurve, heller, dunkler } from './figur_mal.js';
import { malKopf, malKopfHinten } from './figur_kopf.js';
import { LICHT, GESICHTER, RADIUS, strichstaerke } from './figur.js';
export { TUSCHE, HELL, TAU, GR, kl, mi, farbe, setzeLicht, flaeche, linie, kreis, pinsel, heller, dunkler, LICHT };
export const V = THREE.Vector3, UP = new V(0, 1, 0), v3 = (x, y, z) => new V(x, y, z);
export const KANAL = '@die.psyche_22', HAND = '#fdf6f5', HG = 1.32; // HG = Handgroesse: grosse klare Comichaende, auf dem Handy lesbar
LICHT.bus = { ...LICHT.innen, seite: -1, rand: '#ffe9c0' }; LICHT.labor = { ...LICHT.innen, seite: -1, rand: '#d8ecff' }; // Bus am Morgen: warme Kante von links

// Kanalzeichen: Name klein, 22 gross
export const zeichenMalen = (c, w, h, { farbe: f = '#1d2a55', rot = '#d4142e', kanal = KANAL } = {}) => { c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; let g = h * 0.3; c.font = `900 ${g}px "Libre Franklin"`; g *= Math.min(1, (w * 0.98) / c.measureText(kanal).width); c.font = `900 ${g}px "Libre Franklin"`; c.fillText(kanal, w / 2, h * 0.17); c.fillStyle = rot; c.font = `900 ${h * 0.7}px "Libre Franklin"`; c.fillText('22', w / 2, h * 0.68); c.restore(); };
// ---------- Ohren ----------
function ohr(c, S, s, haut) {
  const p = S.k.lb(s * 90, -3), w = S.lw, L = Math.hypot(p[0], p[1]) || 1, a = kl(L), x = p[0] * (1 + 0.1 * a), y = p[1] * 1.02, ry = 0.24, rx = mi(0.21, 0.18, a), d = Math.atan2(p[1], p[0]) * a * 0.25, r = p[0] >= 0 ? 1 : -1;
  kreis(c, x, y, rx, haut, ry, w * 0.95, TUSCHE, d);
  linie(c, [[x + r * rx * 0.02, y - ry * 0.5], [x + r * rx * 0.55, y - ry * 0.28], [x + r * rx * 0.52, y + ry * 0.18], [x + r * rx * 0.05, y + ry * 0.45]], w * 0.72, TUSCHE, 1, 3);
}
const ohren = (vorn, c, K, S, look) => { for (const s of [-1, 1]) { const p = S.k.lb(s * 90, -3), davor = p[2] > 0.13; if (davor !== vorn || (p[2] < -0.45 && Math.cos(S.gier) > 0)) continue; ohr(c, S, s, look.haut || '#fdf6f5'); } };


// ---------- Kopfputz aus Raumpunkten: konvexe Huelle der gedrehten Punkte, stimmt aus jeder Richtung ----------
export const huellweg = (P) => { const L = P.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), q = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), H = []; for (const R of [L, [...L].reverse()]) { const n = H.length; for (const p of R) { while (H.length >= n + 2 && q(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); } H.pop(); } return H; };
export const ring = (S, r, y, { z = 0, a0 = 0, a1 = TAU, rz = r, neig = 0 } = {}) => Array.from({ length: 33 }, (_, i) => { const a = mi(a0, a1, i / 32), Z = Math.sin(a) * rz + z; return S.k.dreh(Math.cos(a) * r, -y + neig * Z, Z); });
export const koerper = (c, S, P, f, w = 1) => { const H = huellweg(P); c.lineJoin = 'round'; c.beginPath(); H.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); if (w) { c.lineWidth = S.lw * 2 * w; c.strokeStyle = farbe(TUSCHE); c.stroke(); } c.fillStyle = farbe(f); c.fill(); return H; };
export const imKoerper = (c, H, fn) => { c.save(); c.beginPath(); H.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.clip(); fn(); c.restore(); };
// Kringellocken: Liste [x, y, z, r] im Kopfraum
export function kringel(c, S, L, F, t = 0) {
  const w = S.lw, P = L.map(([x, y, z, r], i) => [...S.k.dreh(x, y, z), r, i]).sort((a, b) => a[2] - b[2]); if (!P.length) return;
  c.fillStyle = farbe(TUSCHE); c.beginPath(); for (const [x, y, , r] of P) { c.moveTo(x + r + w, y); c.arc(x, y, r + w, 0, TAU); } c.fill();
  c.fillStyle = farbe(F); c.beginPath(); for (const [x, y, , r] of P) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill();
  c.lineCap = 'round'; c.lineWidth = 0.045; const h1 = farbe(heller(F, 0.2)), h2 = farbe(heller(F, 0.42)); for (const [x, y, z, r, i] of P) { if (z < -0.15) continue; const a = i * 1.3; c.strokeStyle = i % 3 ? h1 : h2; c.beginPath(); c.arc(x, y, r * 0.62, a, a + 2.5); c.stroke(); c.beginPath(); c.arc(x + 0.015, y + 0.015, r * 0.27, a + 2, a + 4.6); c.stroke(); }
}
export const kugelpunkte = (n, fn) => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return fn(Math.cos(a) * r, y, Math.sin(a) * r, i); });
// ---------- Mund weit offen: gesicht { maul 0..1, froh 0..1, luecke } ----------
function maul(c, S, m, froh = 0, luecke = false) {
  const g = (x, y) => S.k.g(x, y).slice(0, 2), b = mi(0.2, 0.36, m) * (0.82 + 0.18 * froh), o = mi(0.42, 0.33, m) + 0.02 - 0.03 * froh, u = mi(0.55, 0.88, m), P = [], n = 14;
  for (let i = 0; i <= n; i++) { const q = i / n, e = Math.sin(Math.PI * q); P.push(g(mi(-b, b, q), o - 0.045 * e * (1 - froh) + 0.06 * e * froh - 0.06 * froh * (2 * q - 1) ** 2 + (1 - froh) * 0.02 * Math.sin(q * 13))); }
  for (let i = 1; i < 2 * n; i++) { const a = (i / (2 * n)) * Math.PI, e = Math.pow(Math.sin(a), froh > 0.5 ? 0.72 : 0.5); P.push(g(Math.cos(a) * b * (froh > 0.5 ? 1 - 0.06 * Math.sin(a) : 0.96), o + (u - o) * e + (1 - froh) * 0.018 * Math.sin(a * 7))); }
  const weg = () => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); }; c.save(); weg(); c.lineJoin = 'round'; c.lineWidth = S.lw * 1.5; c.strokeStyle = farbe(TUSCHE); c.stroke(); c.fillStyle = farbe('#4a1020'); c.fill(); c.clip();
  const z = g(0.02, u + 0.02), h = u - o; kreis(c, z[0], z[1], b * 0.74, '#e0596f', h * 0.46); kreis(c, z[0], z[1] - h * 0.14, b * 0.46, '#f28d9c', h * 0.2); linie(c, [[z[0], z[1] - h * 0.36], [z[0] + 0.01, z[1]]], 0.018, '#b83a55', 0.8);
  // obere Zahnreihe; die Luecke sitzt neben den Schneidezaehnen
  const X = luecke ? [[-1, -0.56], [-0.56, -0.14], [0.14, 0.56], [0.56, 1]] : [[-1, 1]]; for (const [x0, x1] of X) { const T = [], k = 7; for (let i = 0; i <= k; i++) T.push(g(b * mi(x0, x1, i / k), o - 0.1)); for (let i = k; i >= 0; i--) { const x = mi(x0, x1, i / k), e = Math.sqrt(Math.max(0, 1 - x * x)); T.push(g(b * x * 0.96, o + (0.05 + 0.05 * m) * Math.pow(e, 0.5) + 0.03 * froh)); } c.beginPath(); kurve(c, T, 0.6); c.fillStyle = farbe('#fffdf8'); c.fill(); c.lineWidth = 0.022; c.strokeStyle = farbe(luecke ? '#8a7a8e' : '#cfc4d4'); c.stroke(); }
  c.restore();
}
// Lachtraenen und Baeckchen
// dicke Backen (gesicht.backen 0..1): zwei runde weisse Backen mit Kontur neben dem gespitzten Mund
function backen(c, S, b) { for (const s of [-1, 1]) { const p = S.k.g(s * 0.45, 0.52), r = 0.16 + 0.13 * b; kreis(c, p[0], p[1], r, '#fdf6f5', r * 0.94, S.lw, TUSCHE); kreis(c, p[0] + s * 0.03, p[1] + 0.02, r * 0.5, 'rgba(240,120,130,0.55)', r * 0.42); linie(c, [[p[0] - r * 0.45, p[1] - r * 0.62], [p[0] - r * 0.1, p[1] - r * 0.76]], 0.035, '#ffffff'); } const m = S.k.g(0, 0.56); kreis(c, m[0], m[1], 0.085, '#e8808c', 0.085, S.lw * 0.8, TUSCHE); kreis(c, m[0], m[1], 0.03, '#4a1020', 0.03); }
// Zunge im Mundwinkel (gesicht.zunge -1/1), Schamroete als weiche Flaeche ueber das ganze Gesicht (gesicht.rot 0..1)
function zunge(c, S, k) { const g = (x, y) => S.k.g(x, y).slice(0, 2), a = g(k * 0.2, 0.5), b = g(k * 0.27, 0.68), w = S.lw; c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); c.rotate(-k * 0.35); c.beginPath(); c.roundRect(-0.085, -0.1, 0.17, 0.22, [0.02, 0.02, 0.085, 0.085]); c.lineWidth = w * 1.4; c.strokeStyle = farbe(TUSCHE); c.stroke(); c.fillStyle = farbe('#f0707f'); c.fill(); linie(c, [[0, -0.08], [0, 0.03]], 0.02, '#b83a55', 0.8); c.restore(); }
function schamrot(c, S, q) { c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = q; for (const s of [-1, 1]) { const p = S.k.g(s * 0.47, 0.34), v = c.createRadialGradient(p[0], p[1], 0.04, p[0], p[1], 0.44); v.addColorStop(0, farbe('#f2485a', 0.95)); v.addColorStop(0.55, farbe('#f2606c', 0.6)); v.addColorStop(1, farbe('#f2606c', 0)); c.fillStyle = v; c.fillRect(p[0] - 0.5, p[1] - 0.5, 1, 1); for (let i = 0; i < 3; i++) linie(c, [[p[0] - 0.13 + i * 0.1, p[1] + 0.07], [p[0] - 0.08 + i * 0.1, p[1] - 0.07]], 0.028, '#c4283c', 0.85); } c.restore(); }
function dazugesicht(c, S, G) { if (G.rot) schamrot(c, S, G.rot); if (G.zunge) zunge(c, S, G.zunge); if (G.backen > 0.02) backen(c, S, G.backen); if (G.traene) for (const s of [-1, 1]) { const p = S.k.g(s * 0.5, 0.06), q = G.traene; if (S.k.lb(s * 30, -4)[2] < 0.1) continue; c.save(); c.translate(p[0] + s * 0.05, p[1]); c.rotate(-s * 0.7); c.beginPath(); c.moveTo(0, -0.11 * q); c.bezierCurveTo(0.09 * q, 0.02, 0.07 * q, 0.1 * q, 0, 0.1 * q); c.bezierCurveTo(-0.07 * q, 0.1 * q, -0.09 * q, 0.02, 0, -0.11 * q); c.lineWidth = S.lw * 0.7; c.strokeStyle = farbe(TUSCHE); c.stroke(); c.fillStyle = farbe('#8fd8ff'); c.fill(); kreis(c, -0.02, 0.03, 0.018, '#ffffff'); c.restore(); } }
export const mitKopf = (hinten, vorn) => ({ vorKopf(c, K, S) { hinten?.(c, K, S, this); ohren(false, c, K, S, this); }, nachKopf(c, K, S) { const G = K.gesicht; if (Math.cos(S.gier) > 0) { if (G.maul) maul(c, S, G.maul, G.froh, this.luecke); dazugesicht(c, S, G); } if (!this.ohneohr) ohren(true, c, K, S, this); vorn?.(c, K, S, this); } });

// ---------- Kopf als Ebene zur Kamera, aber im Raum gedreht ----------
const bildH = () => Math.round(+(new URLSearchParams(location.search).get('w') || 1080) * (1920 / 1080));
const EB = new THREE.PlaneGeometry(1, 1);
export class Kopf3D {
  constructor(look, { groesse = 1, licht = 'innen', ordnung = 3 } = {}) {
    this.look = look; this.r = RADIUS * groesse * (look.groesse || 1) * (look.kopfgross || 1); this.licht = licht; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 64;
    this.tex = Object.assign(new THREE.CanvasTexture(this.cv), { colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, minFilter: THREE.LinearFilter });
    const m = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false }); m.color.setScalar(HELL);
    this.netz = new THREE.Mesh(EB, m); this.netz.userData.kind = 'figure'; this.tiefe = new THREE.Mesh(EB, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.5, colorWrite: false })); this.tiefe.userData.kind = 'noink';
    this.wurf = new THREE.Mesh(new THREE.SphereGeometry(this.r * 0.98, 20, 14), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); this.wurf.castShadow = true; this.wurf.userData.kind = 'noink';
    this.g = new THREE.Group(); this.g.add(this.netz, this.tiefe, this.wurf); for (const n of [this.netz, this.tiefe, this.wurf]) { n.frustumCulled = false; n.renderOrder = ordnung; }
  }
  // p Mittelpunkt, q Drehung (lokal: +z Gesicht, +y Scheitel, +x linkes Ohr), stauch [breit, hoch]
  zeige(p, q, cam, t, gesicht = {}, o = {}) {
    cam.updateMatrixWorld(); const ci = cam.getWorldQuaternion(new THREE.Quaternion()).invert(), d = p.clone().sub(cam.getWorldPosition(new V())).applyQuaternion(ci), vz = -d.z; this.g.visible = vz > 0.05; if (!this.g.visible) return this;
    // Blickstrahl statt Bildmitte: am Bildrand bleibt der Kopf rund und schaut richtig
    const zu = new THREE.Quaternion().setFromUnitVectors(d.clone().negate().normalize(), new V(0, 0, 1)), Q = zu.multiply(ci).multiply(q), X = new V(1, 0, 0).applyQuaternion(Q), U = new V(0, 1, 0).applyQuaternion(Q), F = new V(0, 0, 1).applyQuaternion(Q);
    const nick = Math.asin(kl(U.z, -1, 1)), gier = Math.atan2(-X.z, F.z), roll = Math.atan2(U.x, U.y);
    const H = bildH(), px = (H / (2 * Math.tan((cam.fov * GR) / 2) * vz)) * this.r, k = Math.min(px * 1.3 * (this.scharf || 1), this.scharf ? 620 : 480), n = Math.max(48, Math.ceil((k * 4.6) / 16) * 16), c = this.cv.getContext('2d'); if (this.cv.width !== n) { this.cv.width = this.cv.height = n; this.tex.dispose(); }
    const L = { ...LICHT[this.licht] }; setzeLicht(L); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n); c.setTransform(k, 0, 0, k, n / 2, n / 2 + 0.25 * k); c.rotate(roll); const st = o.stauch || [1, 1]; c.scale(st[0], st[1]); c.lineJoin = 'round';
    const lw = strichstaerke((px * 1280) / H), G = { augen: 'offen', brauen: undefined, mund: 'zu', ...(this.look.gesicht || {}), ...(typeof gesicht === 'string' ? GESICHTER[gesicht] : gesicht) }; if (G.art) Object.assign(G, { ...GESICHTER[G.art], ...gesicht }); G.brauen ??= { weit: 'keine', strahlend: 'hoch', gekniffen: 'traurig', zu: 'normal' }[G.augen] || 'normal'; G.blick ??= [0, 0]; G.sprechen ??= 0; G.roetung ??= 0; G.bartrutsch ??= 0;
    if (o.blinzeln !== false && ['offen', 'halb', 'gross'].includes(G.augen) && (t + (this.look.saat || 0) * 3.1) % 3.5 > 3.37) G.augen = 'zu';
    const K = { gier, nick, gesicht: G, t, wind: o.wind || 0, nass: 0, schweiss: o.schweiss || 0, traenen: 0, brille: this.look.brillensitz || null, hut: o.hut || null, px: k, lw, licht: L };
    malKopfHinten(c, K, this.look); malKopf(c, K, this.look); this.tex.needsUpdate = true;
    for (const m of [this.netz, this.tiefe]) { m.scale.setScalar((n / k) * this.r); m.position.copy(p); m.quaternion.copy(cam.getWorldQuaternion(new THREE.Quaternion())); m.translateY((0.25 * this.r)); }
    this.wurf.position.copy(p); this.lw = lw * this.r; this.px = px; return this;
  }
}

// ---------- Raeumlicher Koerper im flachen Figurenstil ----------
// Zweistufiges Licht + Umkehrhuelle in Linienstaerke des Kopfes; Farben laufen durch dieselbe Farbrechnung wie die Strichfiguren
const VS = 'uniform float d; varying vec3 n,w; varying vec2 u; void main(){ u=uv; n=normalize(mat3(modelMatrix)*normal); vec4 p=modelMatrix*vec4(position,1.); p.xyz+=n*d; w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }';
const VSV = 'uniform float d; varying float z; varying vec2 u; void main(){ u=uv; vec3 n=normalize(mat3(modelMatrix)*normal); vec4 p=modelMatrix*vec4(position,1.); p.xyz+=n*d; p=viewMatrix*p; z=-p.z; gl_Position=projectionMatrix*p; }';
const stoffe = new Map();
export const flachstoff = (map, sonne, rand) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { d: { value: 0 }, map: { value: map }, s: { value: sonne }, rand: { value: rand }, fd: { value: 2 }, tu: { value: new THREE.Color(0x1c1226) }, gl: { value: 0 }, li: { value: 0 }, fu: { value: 0 } }, vertexShader: VS,
  fragmentShader: `varying vec3 n,w; varying vec2 u; uniform sampler2D map; uniform vec3 s,rand; uniform float gl,li,fu,fd; uniform vec3 tu; void main(){ vec3 m=normalize(n)*(gl_FrontFacing?1.:-1.), e=normalize(cameraPosition-w); vec3 c=texture2D(map,u).rgb*${HELL.toFixed(2)}; float q=smoothstep(-.12,.1,dot(m,s)); c*=mix(vec3(.5,.43,.56),vec3(1.),q); float f=1.-max(0.,dot(m,e)); c=mix(c,rand*1.4,smoothstep(.55,.72,f)*smoothstep(.05,.4,dot(m,vec3(s.x,.35,-.6)))*.55); c=mix(c,vec3(.62,.5,.6),li*smoothstep(.62,.8,f)); c=mix(c,tu,fu*smoothstep(.2,.42,u.y)*(1.-smoothstep(max(0.,fd-.8),fd+.8,abs(dot(m,e))/max(1e-5,fwidth(dot(m,e)))))); c+=gl*vec3(.5,.52,.5)*smoothstep(.86,.93,dot(m,normalize(s+e))); gl_FragColor=vec4(c,1.); }` });
const huellstoff = () => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { d: { value: 0.01 }, f: { value: new THREE.Color() } }, vertexShader: VS, fragmentShader: 'uniform vec3 f; void main(){ gl_FragColor=vec4(f,1.); }' });
const idstoff = (d, seite) => new THREE.ShaderMaterial({ side: seite, uniforms: { d }, vertexShader: VSV, fragmentShader: 'varying float z; void main(){ gl_FragColor=vec4(0.,0.,-1.,z); }' });
export const einfarb = (hex, licht) => { const k = hex + licht; if (!stoffe.has(k)) { const cv = document.createElement('canvas'); cv.width = cv.height = 4; const c = cv.getContext('2d'); setzeLicht(LICHT[licht]); c.fillStyle = farbe(hex); c.fillRect(0, 0, 4, 4); stoffe.set(k, Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace })); } return stoffe.get(k); };

// Schlauch durch Punkte mit wechselndem Halbmesser, beide Enden rund
export function rohrGeo(P, R, seg = 10) {
  const n = P.length, pos = [], nor = [], uv = [], idx = []; let N = null;
  for (let i = 0; i < n; i++) {
    const T = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]), ds = T.length() || 1e-6, dr = R[Math.min(n - 1, i + 1)] - R[Math.max(0, i - 1)], nl = Math.hypot(ds, dr); T.divideScalar(ds); if (!N) N = Math.abs(T.y) < 0.9 ? new V(0, 1, 0) : new V(1, 0, 0); N = N.clone().addScaledVector(T, -N.dot(T)).normalize(); const B = T.clone().cross(N);
    for (let j = 0; j <= seg; j++) { const a = (j / seg) * TAU, d = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)), p = P[i].clone().addScaledVector(d, R[i]); pos.push(p.x, p.y, p.z); nor.push((d.x * ds - T.x * dr) / nl, (d.y * ds - T.y * dr) / nl, (d.z * ds - T.z * dr) / nl); uv.push(j / seg, i / (n - 1)); }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
export function beuge(a, b, lang, pol) { const d = b.clone().sub(a), L = d.length() || 1e-6, h = Math.sqrt(Math.max(0.0004, (lang / 2) ** 2 - (L / 2) ** 2)), u = d.clone().divideScalar(L), p = pol.clone().addScaledVector(u, -pol.dot(u)); if (p.lengthSq() < 1e-6) p.set(0, 1, 0); return a.clone().lerp(b, 0.5).addScaledVector(p.normalize(), h); }
const bogen = (a, k, b, n = 14) => { const s = k.clone().lerp(a, 0.42), e = k.clone().lerp(b, 0.42), O = []; for (let i = 0; i < 4; i++) O.push(a.clone().lerp(s, i / 4)); for (let i = 0; i <= 7; i++) { const u = i / 7, v = 1 - u; O.push(s.clone().multiplyScalar(v * v).addScaledVector(k, 2 * u * v).addScaledVector(e, u * u)); } for (let i = 1; i <= 4; i++) O.push(e.clone().lerp(b, i / 4)); return O; };

export class Teil { // ein Koerperteil: Flaeche + Tuschehuelle
  constructor(k, geo, map, dick = 1) { this.k = k; this.dick = dick; this.g = new THREE.Group(); this.f = new THREE.Mesh(geo, flachstoff(map, k.sonne, k.rand)); this.h = new THREE.Mesh(geo, huellstoff()); this.h.material.uniforms.f.value = k.tusche; this.f.castShadow = true; for (const m of [this.f, this.h]) { m.userData.kind = 'figure'; m.frustumCulled = false; m.renderOrder = 1; this.g.add(m); } this.f.userData.idm = idstoff({ value: 0 }, THREE.DoubleSide); this.h.userData.idm = idstoff(this.h.material.uniforms.d, THREE.BackSide); k.g.add(this.g); k.teile.push(this); }
  geo(g) { this.f.geometry.dispose(); this.f.geometry = this.h.geometry = g; }
}

export function verein(L) { const pos = [], nor = [], uv = [], idx = []; let b = 0; for (const g of L) { const P = g.attributes.position; pos.push(...P.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); for (const i of g.index.array) idx.push(i + b); b += P.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }
export const drehung = (vorn, oben) => { const z = vorn.clone().normalize(), x = oben.clone().cross(z).normalize(), y = z.clone().cross(x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }; // vorn = Bauch/Gesicht, oben = Scheitel
export const basis = (ax, vorn) => { const y = ax.clone().normalize(), x = y.clone().cross(vorn).normalize(), z = x.clone().cross(y); return [new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), x, z]; };
// allgemeine Haltung: h Huefte, ax Wirbelsaeule, vorn Bauchrichtung, blick Weltpunkt, kippt = Kopf zur Seite (rad)
export function haltung(s, { h, ax = UP, vorn, blick, kopfvor = 0.03, kopfab = 0, hand = {}, fuss = {}, zehe, kippt = 0, pol = {}, finger }) {
  const [q, x, z] = basis(ax, vorn), a = ax.clone().normalize(), P = (l, u, v) => h.clone().addScaledVector(x, l * s).addScaledVector(a, u * s).addScaledVector(z, v * s), kopf = P(0, 0.81 - kopfab, kopfvor), F = (blick || kopf.clone().addScaledVector(z, 2)).clone().sub(kopf).normalize(), ob = a.clone().lerp(UP, 0.6); if (Math.abs(ob.clone().normalize().dot(F)) > 0.97) ob.copy(z);
  const kq = drehung(F, ob); if (kippt) kq.multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), kippt)); const vz = z.clone().setY(0).normalize();
  return { h: h.clone(), q, kopf, kq, hand: { l: hand.l || P(0.3, 0.0, 0.08), r: hand.r || P(-0.3, 0.0, 0.08) }, fuss: { l: fuss.l || h.clone().setY(0.06 * s).addScaledVector(x, 0.1 * s), r: fuss.r || h.clone().setY(0.06 * s).addScaledVector(x, -0.1 * s) }, zehe: zehe || { l: vz.clone().addScaledVector(x, 0.3), r: vz.clone().addScaledVector(x, -0.3) }, pol: { al: x.clone().addScaledVector(z, -0.35).add(new V(0, -0.2, 0)), ar: x.clone().negate().addScaledVector(z, -0.35).add(new V(0, -0.2, 0)), bl: vz.clone().addScaledVector(x, 0.25), br: vz.clone().addScaledVector(x, -0.25), ...pol }, finger };
}
export const seite = (d) => new V(d.z, 0, -d.x); // links von Blickrichtung d
export const steht3 = (s, p, d, o = {}) => { const l = seite(d), g = o.gang, L = (k) => { if (g === undefined) return p.clone().addScaledVector(l, k * (o.breit ?? 0.13) * s).setY(0.06 * s); const u = (((g + (k > 0 ? 0 : 0.5)) % 1) + 1) % 1, st = o.schritt ?? 0.3, x = u < 0.6 ? misch(st, -st, u / 0.6) : misch(-st, st, weich(0.6, 1, u)), y = u < 0.6 ? 0 : Math.sin(((u - 0.6) / 0.4) * Math.PI) * 0.16; return p.clone().addScaledVector(l, k * 0.12 * s).addScaledVector(d, x * s * 0.5).setY((0.06 + y) * s); }; const lehn = o.lehn || 0, ab = o.ab || 0; return haltung(s, { ...o, h: p.clone().addScaledVector(d, -lehn * 0.16 * s).setY((0.7 - ab + (g === undefined ? 0 : 0.02 * Math.cos(g * Math.PI * 4))) * s + (o.y || 0)), ax: UP.clone().multiplyScalar(Math.cos(lehn)).addScaledVector(d, Math.sin(lehn)), vorn: d.clone().add(new V(0, 0.001, 0)), fuss: { l: L(1).add(new V(0, o.y || 0, 0)), r: L(-1).add(new V(0, o.y || 0, 0)) }, zehe: { l: d.clone().addScaledVector(l, 0.25), r: d.clone().addScaledVector(l, -0.25) } }); };
// kniet auf beiden Knien, lehn = Oberkoerper nach vorn (rad)
export const kniet3 = (s, p, d, o = {}) => { const l = seite(d), F = (k) => p.clone().addScaledVector(d, -0.36 * s).addScaledVector(l, k * 0.15 * s).setY(0.05 * s), le = o.lehn ?? 0.35, z = d.clone().multiplyScalar(-0.35).add(new V(0, -1, 0)); return haltung(s, { ...o, h: p.clone().addScaledVector(d, -0.14 * s).setY((o.tief ?? 0.33) * s), ax: UP.clone().multiplyScalar(Math.cos(le)).addScaledVector(d, Math.sin(le)), vorn: d.clone().add(new V(0, 0.001, 0)), fuss: { l: F(1), r: F(-1) }, zehe: { l: z, r: z.clone() }, pol: { bl: d.clone().add(new V(0, -0.6, 0)).addScaledVector(l, 0.35), br: d.clone().add(new V(0, -0.6, 0)).addScaledVector(l, -0.35), ...(o.pol || {}) } }); };

// Uebergang zweier Haltungen; uy = eigener Verlauf der Hoehe (Fall)
const mv = (a, b, u, uy) => new V(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * uy, a.z + (b.z - a.z) * u);
export function mische3(a, b, u, uy = u) {
  if (u <= 0) return a; if (u >= 1) return b; const paar = (k) => ({ l: mv(a[k]?.l || b[k].l, b[k]?.l || a[k].l, u, uy), r: mv(a[k]?.r || b[k].r, b[k]?.r || a[k].r, u, uy) }), P = {}; for (const k of ['al', 'ar', 'bl', 'br']) { const x = a.pol?.[k], y = b.pol?.[k]; if (x && y) P[k] = x.clone().normalize().lerp(y.clone().normalize(), u); else if (x || y) P[k] = (x || y).clone(); }
  return { ...(u < 0.5 ? a : b), h: mv(a.h, b.h, u, uy), kopf: mv(a.kopf, b.kopf, u, uy), q: a.q.clone().slerp(b.q, u), kq: a.kq.clone().slerp(b.kq, u), hand: paar('hand'), fuss: paar('fuss'), zehe: paar('zehe'), pol: P, finger: u < 0.5 ? a.finger : b.finger };
}
const E = { sanft: (u) => u * u * (3 - 2 * u), linear: (u) => u, fall: (u) => u, rein: (u) => u * u, raus: (u) => 1 - (1 - u) ** 2 };
// Schluessel [[t, haltung, art]]; art 'fall' = waagerecht gleichmaessig, Hoehe beschleunigt
export function spur3(L, t) { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const u = (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), a = L[i][2] || 'sanft', e = E[a](u); return mische3(L[i - 1][1], L[i][1], e, a === 'fall' ? u * u : e); } return L[L.length - 1][1]; }

// Umriss des Rumpfes [Halbmesser, Hoehe] von unten nach oben
export const RUMPF = [[0.225, -0.19], [0.236, -0.15], [0.225, -0.02], [0.212, 0.1], [0.2, 0.22], [0.186, 0.33], [0.16, 0.42], [0.115, 0.49], [0.07, 0.53]], MANTEL = [[0.335, -0.5], [0.34, -0.46], [0.3, -0.25], [0.26, 0], [0.225, 0.2], [0.2, 0.33], [0.17, 0.42], [0.12, 0.49], [0.075, 0.53]], KURZ = [[0.275, -0.3], [0.283, -0.26], [0.27, -0.1], [0.245, 0.05], [0.22, 0.2], [0.2, 0.33], [0.17, 0.42], [0.12, 0.49], [0.075, 0.53]];
const linieR = (P) => new THREE.SplineCurve(P.map((p) => new THREE.Vector2(...p))).getPoints(26), bauchbeule = (y) => Math.exp(-(((y - 0.02) / 0.17) ** 2));
function rumpfGeo(look, P0) {
  const P = linieR(P0), u0 = P0[0][1], lg = new THREE.LatheGeometry([new THREE.Vector2(0, u0 - 0.01), ...P, new THREE.Vector2(0, 0.54)], 40), Q = lg.attributes.position, U = lg.attributes.uv, m = lg.parameters.points.length; lg.scale(look.breit || 1, 1, 0.74 * (1 + ((look.breit || 1) - 1) * 0.8));
  if (look.bauch) for (let i = 0; i < Q.count; i++) { const z = Q.getZ(i), r = Math.hypot(Q.getX(i), z) || 1; if (z > 0) Q.setZ(i, z + look.bauch * bauchbeule(Q.getY(i)) * (z / r) ** 1.3); }
  for (let i = 0; i < U.count; i++) U.setY(i, kl((Q.getY(i) - u0) / (0.54 - u0))); lg.computeVertexNormals(); const N = lg.attributes.normal; for (let i = 0; i < m; i++) { const a = i, b = 40 * m + i, v = new V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); for (const q of [a, b]) N.setXYZ(q, v.x, v.y, v.z); } return lg;
}
// Vorderflaeche des Rumpfes bei Hoehe y (Figureneinheiten), fuer Laetzchen und Taschen
export const vorn = (look, y) => { const P = linieR(look.mantel ? MANTEL : RUMPF); let r = P[P.length - 1].x; for (let i = 1; i < P.length; i++) if (y <= P[i].y) { r = mi(P[i - 1].x, P[i].x, kl((y - P[i - 1].y) / (P[i].y - P[i - 1].y))); break; } return r * 0.74 * (1 + ((look.breit || 1) - 1) * 0.8) + (look.bauch || 0) * bauchbeule(y); };

// ---------- Schuhe: Querschnitte laengs z (Ferse -> Spitze), Knoechel im Ursprung, Sohle bei y = -0.06 ----------
function huelle(S, n = 18, e = 2.6) { const pos = [], uv = [], idx = [], m = S.length; S.forEach(([z, b, u, o], i) => { for (let j = 0; j <= n; j++) { const a = (j / n) * TAU, cx = Math.cos(a), sy = Math.sin(a), k = Math.pow(Math.abs(cx) ** e + Math.abs(sy) ** e, -1 / e); pos.push(cx * k * b, (u + o) / 2 + (sy * k * (o - u)) / 2, z); uv.push(j / n, i / (m - 1)); } }); for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < m; i++) { const a = i * (n + 1), b = a + n, v = new V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); for (const q of [a, b]) N.setXYZ(q, v.x, v.y, v.z); if (i === 0 || i === m - 1) for (let j = 0; j <= n; j++) N.setXYZ(a + j, 0, 0, i ? 1 : -1); } return g; }
const kastenG = (b, h, t, x, y, z, rx = 0) => { const g = new THREE.BoxGeometry(b, h, t); g.rotateX(rx); return g.translate(x, y, z); };
const SCHUHE = {
  turnschuh: (f, so = '#ffffff') => [[f, huelle([[-0.082, 0.004, -0.035, 0.0], [-0.078, 0.034, -0.045, 0.035], [-0.05, 0.047, -0.05, 0.058], [0.0, 0.05, -0.05, 0.05], [0.05, 0.053, -0.05, 0.026], [0.1, 0.056, -0.05, 0.004], [0.14, 0.05, -0.05, -0.01], [0.165, 0.03, -0.048, -0.022], [0.172, 0.004, -0.04, -0.03]])], [so, huelle([[-0.09, 0.005, -0.07, -0.035], [-0.085, 0.04, -0.07, -0.032], [-0.04, 0.054, -0.07, -0.034], [0.05, 0.059, -0.07, -0.034], [0.12, 0.06, -0.07, -0.032], [0.168, 0.038, -0.066, -0.028], [0.182, 0.005, -0.055, -0.035]])], ['#ffffff', huelle([[0.104, 0.0605, -0.05, 0.0075], [0.13, 0.059, -0.05, 0.003], [0.155, 0.047, -0.05, -0.004], [0.175, 0.026, -0.048, -0.015], [0.183, 0.012, -0.04, -0.028], [0.185, 0.0005, -0.035, -0.034]], 18, 2.6), 0.6], ['#ffffff', verein([0, 1, 2].map((i) => kastenG(0.062, 0.008, 0.011, 0, 0.049 - i * 0.012, 0.022 + i * 0.026, 0.45)).concat([kastenG(0.007, 0.03, 0.05, 0.051, -0.005, 0.0), kastenG(0.007, 0.03, 0.05, -0.051, -0.005, 0.0)])), 0.5]],
  halbschuh: (f) => [[f, huelle([[-0.085, 0.004, -0.035, 0.0], [-0.08, 0.036, -0.045, 0.03], [-0.04, 0.047, -0.05, 0.045], [0.02, 0.05, -0.05, 0.036], [0.08, 0.055, -0.05, 0.008], [0.14, 0.05, -0.05, -0.008], [0.18, 0.028, -0.048, -0.02], [0.19, 0.004, -0.04, -0.03]])], ['#3a2018', huelle([[-0.09, 0.005, -0.068, -0.045], [-0.085, 0.04, -0.068, -0.042], [0.05, 0.056, -0.068, -0.045], [0.14, 0.055, -0.068, -0.045], [0.185, 0.032, -0.066, -0.042], [0.198, 0.005, -0.06, -0.045]])], [heller(f, 0.35), verein([0, 1].map((i) => kastenG(0.05, 0.007, 0.009, 0, 0.04 - i * 0.012, 0.035 + i * 0.024, 0.45))), 0.4]],
};
const tuschfarbe = (h, licht) => { setzeLicht(LICHT[licht]); const m = farbe(h).match(/[\d.]+/g).map(Number); return new THREE.Color().setRGB(m[0] / 255, m[1] / 255, m[2] / 255, THREE.SRGBColorSpace).multiplyScalar(HELL); };

const AL = 0.6, BL = 0.66, leer = () => new THREE.BufferGeometry();
export class Koerper {
  // latz: false | 'leer' | 'zeichen'. kurz: Mantel fuer Klammern und Sitzen gerafft
  constructor(look, { groesse = 1, licht = 'bus', sonne = [-0.5, 0.75, 0.5], latz = false, kurz = false } = {}) {
    Object.assign(this, { look, licht, kurz }); this.s = groesse * (look.groesse || 1); this.g = new THREE.Group(); this.teile = []; this.sonne = new V(...sonne).normalize(); this.tusche = tuschfarbe(TUSCHE, licht); this.rand = tuschfarbe(LICHT[licht].rand || '#ffffff', licht); const E = (h) => einfarb(h, licht), s = this.s, N = (geo, f, d = 1) => new Teil(this, geo, typeof f === 'string' ? E(f) : f, d);
    this.rumpf = N(rumpfGeo(look, look.mantel ? (kurz ? KURZ : MANTEL) : RUMPF), stofftex(look, licht)); if (look.mantel) this.rumpf.f.material.uniforms.gl.value = 0.18;
    this.glied = {}; for (const k of ['l', 'r']) this.glied[k] = { arm: N(leer(), HAND, 0.8), aermel: N(leer(), look.aermel), bund: N(leer(), look.bund), hand: N(leer(), HAND, 0.8), bein: N(leer(), TUSCHE, 0), hose: N(leer(), look.hose), schuhe: {} };
    for (const k of ['l', 'r']) { const U = this.glied[k].hand.f.material.uniforms; U.li.value = 0; U.fu.value = 1; U.tu.value = this.tusche; }
    // Kragen: Liste [Hoehe, Ringhalbmesser, Dicke, Farbe] in Figureneinheiten
    this.kragen = (look.kragen || []).map(([y, r, d, f, vor = 0]) => N(rohrGeo(Array.from({ length: 27 }, (_, i) => { const w = Math.PI + (i / 25) * TAU; return new V(Math.sin(w) * r, y - 0.018 * Math.cos(w), Math.cos(w) * r * 0.86 + vor); }), Array(27).fill(d), 12), f));
    this.kopf = new Kopf3D(look, { groesse, licht }); this.g.add(this.kopf.g);
    this.flecken = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0.6 } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float a; void main(){ gl_FragColor=vec4(.02,.012,.04,a*pow(max(0.,1.-length(u)),.8)); }' })); m.userData.kind = 'noink'; m.renderOrder = 2; this.g.add(m); return m; });
  }
  schuh(k, art, f) { const S = this.glied[k].schuhe, n = art + f; for (const m in S) for (const T of S[m]) T.g.visible = m === n; return (S[n] ??= SCHUHE[art](f, this.look.sohlenfarbe).map(([h, geo, d = 1]) => { const T = new Teil(this, geo, einfarb(h, this.licht), d); if (art === 'stiefel') T.f.material.uniforms.gl.value = 0.5; return T; })); }
  // o: Haltung (haltung, steht3, sitzt3, klammert3): h, q, kopf, kq, hand{l,r}, fuss{l,r}, zehe, pol; dazu gesicht, kopfopt {wind, stauch, schweiss}, boden, socke 'l'|'r',
  // griff {l: Achse der Stange}, finger {l: Richtung der flachen Hand}, daumen {l: Richtung}, keinkopf (Kapuze zu, Gesicht im Dunkeln)
  zeige(o, cam, t) {
    const s = this.s, L = this.look, loc = (x, y, z) => new V(x, y, z).multiplyScalar(s).applyQuaternion(o.q).add(o.h), ax = new V(1, 0, 0).applyQuaternion(o.q), ay = new V(0, 1, 0).applyQuaternion(o.q), az = new V(0, 0, 1).applyQuaternion(o.q), zu = !!o.keinkopf;
    const kr = (this.kopf.r / s - 0.3) * s, kp = (o.kopf || loc(0, 0.81, 0.02)).clone().addScaledVector(ay, kr * 0.8); this.kopf.zeige(kp, o.kq || o.q, cam, t, o.gesicht, o.kopfopt || {}); const lw = this.kopf.lw || 0.01; this.kopf.netz.visible = this.kopf.tiefe.visible = !zu;
    for (const T of this.teile) { T.h.material.uniforms.d.value = lw * 0.92 * T.dick; T.h.visible = T.dick > 0; } { const fpx = (this.kopf.px || 60) / this.kopf.r, w = kl(lw * 0.36, 0, 0.0052 * s) * fpx * 2; for (const k of ['l', 'r']) this.glied[k].hand.f.material.uniforms.fd.value = w; } // innere Fingerlinie in Bildpunkten
    const setzt = (T, m = s) => { T.g.position.copy(o.h); T.g.quaternion.copy(o.q); T.g.scale.setScalar(m); }; for (const T of [this.rumpf, ...this.kragen]) if (T) { setzt(T); if (o.pulli) { T.g.position.addScaledVector(ay, o.pulli); T.g.scale.y = s * (1 + (o.pullizug || 0)); } }
    const b0 = o.boden ?? 0, setz = (f, p, a, b, dr) => { const hh = Math.max(0, p.y - b0); f.visible = hh < 1.5 && !o.ohnefleck; f.position.set(p.x, b0 + 0.014, p.z); f.rotation.y = dr; f.scale.set(a * (1 + hh * 0.5), 1, b * (1 + hh * 0.5)); f.material.uniforms.a.value = 0.72 / (1 + hh * 5); }, dr = Math.atan2(ay.x, ay.z);
    setz(this.flecken[0], loc(0, 0.12, 0), 0.9 * s, 1.0 * s, dr); setz(this.flecken[1], kp.clone().add(new V(0, -this.kopf.r, 0)), 0.85 * s, 0.7 * s, 0); const B = L.breit || 1;
    ['l', 'r'].forEach((k, i) => {
      const v = k === 'l' ? 1 : -1, G = this.glied[k], S = loc(v * 0.155 * (1 + (B - 1) * 0.9), 0.4, 0), H = o.hand[k], pa = o.pol?.['a' + k] || ax.clone().multiplyScalar(v).add(new V(0, -0.5, 0)), E = beuge(S, H, Math.max(AL * s * (o.armlang?.[k] || 1), S.distanceTo(H) * 1.003), pa), A = bogen(S, E, H), n = A.length, dick = 1 + (B - 1) * 0.7;
      G.arm.geo(rohrGeo(A, A.map(() => 0.021 * s), 8)); const m = Math.max(3, Math.floor(n * (o.aermel?.[k] || L.kurzarm || 0.86))), Q = A.slice(0, m + 1); G.aermel.geo(rohrGeo([A[0].clone().lerp(loc(0, 0.38, 0), 0.4), ...Q], [0.03 * s, ...Q.map((_, j) => mi(0.052, L.mantel ? 0.072 : 0.06, j / m) * s * dick)], 14)); { const p = A[m], q = A[Math.min(n - 1, m + 1)] || H, d = q.clone().sub(A[m - 1]).normalize(), r = (L.mantel ? 0.076 : 0.064) * s * dick; G.bund.geo(rohrGeo([p.clone().addScaledVector(d, -0.03 * s), p.clone().addScaledVector(d, -0.028 * s), p.clone().addScaledVector(d, 0.012 * s), p.clone().addScaledVector(d, 0.015 * s)], [r * 0.6, r, r, r * 0.4], 14)); }
      this.baueHand(G, k, o, H, H.clone().sub(E).normalize(), v, s);
      const Bh = loc(v * 0.088 * (1 + (B - 1) * 0.6), -0.04, 0), F = o.fuss[k], K = beuge(Bh, F, Math.max(BL * s, Bh.distanceTo(F) * 1.003), o.pol?.['b' + k] || az), C = bogen(Bh, K, F), w = Math.floor(C.length * (L.mantel ? 0.75 : 0.86)); G.bein.geo(rohrGeo(C, C.map(() => 0.022 * s), 8)); { const D = C.slice(0, w + 1), hr = D.map((_, j) => mi(0.075, 0.056, j / w) * s * (1 + (B - 1) * 0.5)), t = C[w].clone().sub(C[w - 1]).normalize(); D.push(C[w].clone().addScaledVector(t, 0.006 * s), C[w].clone().addScaledVector(t, 0.008 * s)); hr.push(hr[w] * 0.92, hr[w] * 0.35); G.hose.geo(rohrGeo(D, hr, 14)); }
      const z = (o.zehe?.[k] || az).clone().normalize(), oben = K.clone().sub(F).normalize(), quer = oben.clone().cross(z); if (quer.lengthSq() < 1e-4) quer.copy(ax); quer.normalize(); const y = z.clone().cross(quer).normalize(), mq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(quer, y, z)), so = o.socke === k; for (const T of this.schuh(k, so ? 'socke' : L.schuh, so ? L.sockenfarbe : L.schuhfarbe)) { T.h.material.uniforms.d.value = lw * 0.92 * T.dick; T.h.visible = T.dick > 0; T.g.position.copy(F).add(new V(0, F.y - b0 < 0.2 * s ? lw * 0.45 : 0, 0)); T.g.quaternion.copy(mq); T.g.scale.setScalar(s * (L.schuhgross || 1.12)); }
      setz(this.flecken[2 + i], H, 0.26 * s, 0.22 * s, 0); setz(this.flecken[4 + i], F, 0.3 * s, 0.34 * s, dr);
    });
    return this;
  }
  // Mitte des Kopfes in der Welt, so wie zeige() sie setzt
  kopfmitte(o) { return (o.kopf || o.h).clone().addScaledVector(new V(0, 1, 0).applyQuaternion(o.q), (this.kopf.r / this.s - 0.3) * this.s * 0.8); }
  // Hand mit Fingern: kratzt (kralle), greift um eine Stange, liegt flach, Daumen hoch oder lockere Faust
  baueHand(G, k, o, H, vor, v, s) {
    const T = [], q = s * (this.look.handgross || HG), ach = o.griff?.[k], fi = o.finger?.[k], da = o.daumen?.[k], P = (a, x, b, y, c, z) => H.clone().addScaledVector(a, x * q).addScaledVector(b, y * q).addScaledVector(c, z * q), ku = (p, r, sk) => { const g = new THREE.SphereGeometry(r * q, 14, 10), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0, 0); if (sk) g.applyQuaternion(sk); g.translate(p.x, p.y, p.z); T.push(g); };
    const finger = (A0, r = 0.0198) => { const A = A0.length > 5 ? A0 : new THREE.CatmullRomCurve3(A0).getPoints(7), n = A.length; T.push(rohrGeo([A[0], ...A, A[n - 1].clone().addScaledVector(A[n - 1].clone().sub(A[n - 2]).normalize(), r * 0.8 * q)], [0.004 * q, ...A.map((_, i) => (i === n - 1 ? r * 0.8 : r) * q), 0.003 * q], 12)); };
    const kr = o.kralle?.[k];
    if (kr) { // Kratzhand: H = Handteller ueber der Flaeche, Kuppen stehen auf der Flaeche. n Flaechennormale, f Fingerrichtung, w Fingerspiel (rad)
      const n = kr.n, f = kr.f, x = n.clone().cross(f).normalize(); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 0.036, e = 0.012 * Math.sin((kr.w || 0) + i * 1.5), l = [0.0, 0.012, 0.008, -0.01][v > 0 ? i : 3 - i]; finger([P(f, 0.012, x, u * 0.8, n, 0.0), P(f, 0.055 + e, x, u * 1.05, n, 0.026), P(f, 0.094 + l + e, x, u * 1.12, n, 0.008), P(f, 0.106 + l + e * 1.5, x, u * 1.12, n, -0.034)], 0.0195); } finger([P(f, 0.0, x, -v * 0.034, n, 0.0), P(f, 0.035, x, -v * 0.066, n, 0.004), P(f, 0.062, x, -v * 0.07, n, -0.03)], 0.018); ku(H, 0.047);
    } else if (ach) { // H = Punkt auf der Stange; Finger legen sich als Bogen darum, Handruecken auf der Armseite
      const a = ach.clone().normalize(), z = vor.clone().addScaledVector(a, -vor.dot(a)).normalize(), y = a.clone().cross(z), r = (o.stange || 0.03) + 0.012; for (let i = 0; i < 4; i++) { const A = []; for (let j = 0; j <= 7; j++) { const w = mi(-2.4, 2.65, j / 7) * v; A.push(H.clone().addScaledVector(a, (i - 1.5) * 0.034 * q).addScaledVector(z, -Math.cos(w) * r * -1 * -1).addScaledVector(y, Math.sin(w) * r)); } finger(A, 0.0178); } ku(H.clone().addScaledVector(z, -r - 0.012 * q), 0.044);
      const D = []; for (let j = 0; j <= 4; j++) { const w = -mi(0.4, 2.2, j / 4) * v; D.push(H.clone().addScaledVector(a, 0.075 * q).addScaledVector(z, -Math.cos(w) * r).addScaledVector(y, Math.sin(w) * r)); } finger(D, 0.018);
    } else if (o.zeig?.[k]) { const f = o.zeig[k].clone().normalize(), n0 = (o.handnormale?.[k] || UP).clone(), x = n0.cross(f).normalize(), n = f.clone().cross(x), F = (L, r) => finger(L.map(([a, b, c]) => P(f, a, x, b * -v, n, c)), r); F([[0.02, 0.026, 0.004], [0.075, 0.028, 0.004], [0.14, 0.025, 0]], 0.0185); for (let i = 0; i < 3; i++) { const b = -0.004 - i * 0.026; F([[0.02, b, 0.012], [0.056 - i * 0.004, b, 0.014], [0.062 - i * 0.004, b, -0.016], [0.03, b, -0.026]], 0.0165); } F([[0, 0.034, -0.012], [0.035, 0.05, -0.02], [0.062, 0.03, -0.026]], 0.0165); ku(H, 0.045);
    } else if (fi) { const f = fi.clone().normalize(), n = (o.handnormale?.[k] || UP).clone(), x = n.clone().cross(f).normalize(); for (const a of [-0.6, -0.2, 0.2, 0.6]) { const d = f.clone().multiplyScalar(Math.cos(a)).addScaledVector(x, Math.sin(a)); finger([H.clone().addScaledVector(d, 0.02 * q), H.clone().addScaledVector(d, 0.065 * q), H.clone().addScaledVector(d, 0.108 * q)]); } const d = f.clone().multiplyScalar(0.45).addScaledVector(x, -v * 0.9).normalize(); finger([H.clone().addScaledVector(d, 0.015 * q), H.clone().addScaledVector(d, 0.05 * q), H.clone().addScaledVector(d, 0.078 * q)], 0.018); ku(H, 0.045);
    } else if (da) { const a = da.clone().normalize(), w = (o.daumenquer?.[k] || new V(-v, 0, 0)).clone(); w.addScaledVector(a, -w.dot(a)).normalize(); for (let i = 0; i < 4; i++) finger([P(w, -0.035, a, 0.03 - i * 0.026, w, 0), P(w, 0, a, 0.03 - i * 0.026, w, 0), P(w, 0.05, a, 0.03 - i * 0.026, w, 0)], 0.0175); finger([P(w, -0.03, a, 0.02, w, 0), P(w, -0.032, a, 0.065, w, 0), P(w, -0.045, a, 0.115, w, 0)], 0.02); ku(H, 0.045);
    } else { const f = vor.clone(), x = (Math.abs(f.y) > 0.9 ? new V(0, 0, 1) : UP).clone().cross(f).normalize(), n = f.clone().cross(x); ku(H, 0.045); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 0.03; finger([P(f, 0.01, x, u * 0.8, n, 0.01), P(f, 0.056, x, u, n, 0.006), P(f, 0.076, x, u, n, -0.012), P(f, 0.07, x, u, n, -0.034)], 0.0185); } finger([P(f, 0.0, x, -v * 0.03, n, 0.005), P(f, 0.03, x, -v * 0.052, n, 0.0), P(f, 0.055, x, -v * 0.048, n, -0.01)], 0.016); }
    G.hand.geo(verein(T));
  }
}
// ---------- Stoff rundum aus der Besetzung: look.stoff(h) malt. u 0 = Bauchmitte (auch 1), 0.25 linke Seite, 0.5 Ruecken; v 0 = Saum, 1 = Hals ----------
function stofftex(look, licht) {
  const cv = document.createElement('canvas'), W = 1024, H = 512, c = cv.getContext('2d'), f = look.farbe, k = look.fein || 1; cv.width = k * W; cv.height = k * H; c.scale(k, k); setzeLicht(LICHT[licht]); c.fillStyle = farbe(f); c.fillRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
  const y = (v) => H * (1 - v), B = (a, b, fa, al = 1) => { c.fillStyle = farbe(fa, al); c.fillRect(0, y(b), W, y(a) - y(b)); }, L = (P, w, fa = TUSCHE, zu = false, al = 1) => { for (const o of [0, W]) { c.beginPath(); P.forEach(([u, v], i) => (i ? c.lineTo(u * W + o, y(v)) : c.moveTo(u * W + o, y(v)))); if (zu) c.closePath(); c.lineWidth = w; c.strokeStyle = farbe(fa, al); c.stroke(); } }, F = (P, fa, w = 0) => { if (w) L(P, w * 2, TUSCHE, true); for (const o of [0, W]) { c.beginPath(); P.forEach(([u, v], i) => (i ? c.lineTo(u * W + o, y(v)) : c.moveTo(u * W + o, y(v)))); c.closePath(); c.fillStyle = farbe(fa); c.fill(); } }, K = (u, v, r, fa, w = 0) => { for (const o of [0, W]) { if (w) { c.beginPath(); c.arc(u * W + o, y(v), r + w, 0, TAU); c.fillStyle = farbe(TUSCHE); c.fill(); } c.beginPath(); c.arc(u * W + o, y(v), r, 0, TAU); c.fillStyle = farbe(fa); c.fill(); } };
  look.stoff?.({ c, W, H, y, B, L, F, K, f, d: dunkler(f, 0.42), look }); return Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, anisotropy: 8 });
}

// ---------- sitzt: p = Mitte der Sitzflaeche am Boden (y = Boden), d = Blickrichtung, hoch = Hoehe der Sitzflaeche ----------
export const sitzt3 = (s, p, d, o = {}) => {
  const l = seite(d), hoch = o.hoch ?? 0.46, le = o.lehn ?? -0.06, b = o.beine || {}, F = (k, n) => { const q = b[n] || [0.46, 0, 0.13]; return p.clone().addScaledVector(d, q[0] * s).addScaledVector(l, k * q[2] * s).add(new V(0, 0.06 * s + q[1], 0)); };
  return haltung(s, { ...o, h: p.clone().addScaledVector(d, 0.02).add(new V(0, hoch + 0.17 * s, 0)), ax: UP.clone().multiplyScalar(Math.cos(le)).addScaledVector(d, Math.sin(le)).addScaledVector(l, o.quer || 0), vorn: d.clone().add(new V(0, 0.001, 0)), fuss: { l: F(1, 'l'), r: F(-1, 'r') }, zehe: { l: d.clone().addScaledVector(l, 0.25), r: d.clone().addScaledVector(l, -0.25) }, pol: { bl: d.clone().add(new V(0, 1.1, 0)).addScaledVector(l, 0.25), br: d.clone().add(new V(0, 1.1, 0)).addScaledVector(l, -0.25), ...(o.pol || {}) } });
};

// =====================================================================
// KRATZEN: eine gemeinsame Funktion fuer alle. Die Fingerkuppen stehen immer auf der Oberflaeche.
// Flaechenpunkt eines Koerpers. ort: { teil: 'kopf', dir: [x,y,z] } (Kopfraum: +x linkes Ohr, +y Scheitel, +z Gesicht)
//   { teil: 'rumpf', w: Winkel ab Bauchmitte (rad, + = linke Seite), y: Hoehe -0.15..0.45 } | { teil: 'arm'|'bein', k: 'l'|'r', u: 0 Schulter/Huefte .. 1 Hand/Fuss, zu: [x,y,z] Weltrichtung der Seite }
export function flaechenpunkt(f, o, ort) {
  const s = f.s, L = f.look, B = L.breit || 1, q = o.q, loc = (x, y, z) => new V(x, y, z).multiplyScalar(s).applyQuaternion(q).add(o.h);
  if (ort.teil === 'kopf') { const n = new V(...ort.dir).normalize().applyQuaternion(o.kq), r = f.kopf.r * (L.haarhoch || 1.02); return { p: f.kopfmitte(o).addScaledVector(n, r), n }; }
  if (ort.teil === 'rumpf') { const P = RUMPF, y = ort.y; let r = P[P.length - 1][0]; for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { r = mi(P[i - 1][0], P[i][0], kl((y - P[i - 1][1]) / (P[i][1] - P[i - 1][1]))); break; } if (L.mantel) r *= 1.12; const tz = 0.74 * (1 + (B - 1) * 0.8), cw = Math.cos(ort.w), sw = Math.sin(ort.w), z = cw * r * tz + (cw > 0 ? (L.bauch || 0) * Math.exp(-(((y - 0.02) / 0.17) ** 2)) * cw ** 1.3 : 0), x = sw * r * B; return { p: loc(x, y, z), n: new V(sw / B, 0.08, cw / tz).normalize().applyQuaternion(q) }; }
  const v = ort.k === 'l' ? 1 : -1, ax = new V(1, 0, 0).applyQuaternion(q), az = new V(0, 0, 1).applyQuaternion(q), arm = ort.teil === 'arm', A = arm ? loc(v * 0.155 * (1 + (B - 1) * 0.9), 0.4, 0) : loc(v * 0.088 * (1 + (B - 1) * 0.6), -0.04, 0), E = arm ? o.hand[ort.k] : o.fuss[ort.k], pol = arm ? o.pol?.['a' + ort.k] || ax.clone().multiplyScalar(v).add(new V(0, -0.5, 0)) : o.pol?.['b' + ort.k] || az, lang = (arm ? 0.6 : 0.66) * s, M = beuge(A, E, Math.max(lang, A.distanceTo(E) * 1.003), pol), C = bogen(A, M, E), i = Math.min(C.length - 2, Math.max(1, Math.round(ort.u * (C.length - 1)))), T = C[i + 1].clone().sub(C[i - 1]).normalize(), n = new V(...(ort.zu || [0, 1, 0])), dick = arm ? mi(0.054, 0.062, ort.u) * s * (1 + (B - 1) * 0.7) : mi(0.075, 0.058, ort.u) * s * (1 + (B - 1) * 0.5);
  n.addScaledVector(T, -n.dot(T)).normalize(); return { p: C[i].clone().addScaledVector(n, dick), n, laengs: T };
}
// Bewegungsarten: Ergebnis [laengs der Finger, quer dazu, Fingerspiel] in -1..1. x = Takte seit Beginn
export const KRATZART = {
  schrubbt: (x) => [Math.sin(x * TAU), 0.12 * Math.sin(x * TAU * 0.5), x * 6], // lange gleichmaessige Zuege
  hund: (x) => { const b = 0.35 + 0.65 * klemm(1.6 * Math.sin(x * 0.9) + 0.6); return [b * Math.sin(x * TAU), 0.2 * b * Math.cos(x * TAU), x * 9]; }, // schnelle Schuebe wie ein Hund
  kreist: (x) => [0.8 * Math.sin(x * TAU), 0.8 * Math.cos(x * TAU), x * 3],
  zupft: (x) => { const u = x % 1; return [u < 0.72 ? misch(1, -1, weich(0, 0.72, u)) : misch(-1, 1, weich(0.72, 1, u)), 0, 0]; }, // langsam herunter, schnell zurueck
  trommelt: (x) => [0.25 * Math.sin(x * TAU * 0.5), 0.35 * Math.sin(x * TAU * 0.25), x * 22], // Finger tanzen fast auf der Stelle
};
// kratze(figur, haltung, { hand, ort, art, takt (Zuege je s), weite (m), phase, f: Fingerrichtung (Welt), kraft 0..1 }, t) -> haltung mit Hand auf der Flaeche. kraft < 1: Hand schwebt heran
export function kratze(f, o, K, t) {
  const k = K.hand || 'r', q = f.s * (f.look.handgross || HG), wo = K.an ? [K.an.f, K.an.o] : [f, o], S = flaechenpunkt(wo[0], wo[1], K.ort), n = S.n.clone(), v = k === 'l' ? 1 : -1, schulter = new V(v * 0.155 * f.s, 0.4 * f.s, 0).applyQuaternion(o.q).add(o.h), [a, b, w] = KRATZART[K.art || 'schrubbt'](t * (K.takt || 4) + (K.phase || 0)), W = (K.weite ?? 0.06) * f.s;
  const r = K.f ? new V(...K.f) : S.p.clone().sub(schulter); r.addScaledVector(n, -r.dot(n)); if (r.lengthSq() < 1e-6) r.set(0, 1, 0).addScaledVector(n, -n.y); r.normalize(); const x = n.clone().cross(r); let p = S.p.clone().addScaledVector(r, a * W).addScaledVector(x, b * W);
  if (K.ort.teil === 'kopf') { const m = wo[0].kopfmitte(wo[1]), R = S.p.distanceTo(m); n.copy(p).sub(m).normalize(); p = m.addScaledVector(n, R); r.addScaledVector(n, -r.dot(n)).normalize(); }
  const kr = K.kraft ?? 1, H = p.clone().addScaledVector(r, -0.106 * q).addScaledVector(n, (0.034 + 0.016) * q + 0.16 * (1 - kr) * f.s);
  const ax = new V(1, 0, 0).applyQuaternion(o.q), pol = K.pol ? new V(...K.pol) : ax.multiplyScalar(v).addScaledVector(n, 0.35).add(new V(0, K.ort.teil === 'kopf' ? 0.1 : -0.35, 0));
  return { ...o, hand: { ...o.hand, [k]: H }, kralle: { ...(o.kralle || {}), [k]: { n, f: r, w } }, griff: { ...(o.griff || {}), [k]: undefined }, finger: { ...(o.finger || {}), [k]: undefined }, pol: { ...o.pol, ['a' + k]: pol }, zug: { ...(o.zug || {}), [k]: { p, n, f: r, x, a } } };
}
