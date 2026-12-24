// Bausteine fuer alle Innenraeume: Materialien mit Raumschatten, Texturen, Requisiten. Alles aus Zahlen gezeichnet.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, glow, mesh, newId, canvasTex, rng, lerp, clamp } from './engine.js';
export const PI = Math.PI;
export const SERIF = '"FreeSerif","Liberation Serif",serif', SANS = '"Inter","Libre Franklin",sans-serif', MONO = '"DejaVu Sans Mono",monospace', FETT = '"Libre Franklin",sans-serif';

// ---------- Material: Raumschatten wirkt nur auf das Umgebungslicht, Sonnenflecken bleiben hell ----------
// U = gemeinsame Regler eines Raums: hell (Umgebungslicht), y0/y1/tief (Abdunkeln zum Boden), rand (Himmelssaum an Oberkanten)
export const regler = (o = {}) => ({ uHell: { value: o.hell ?? 1 }, uY: { value: new THREE.Vector3(o.y0 ?? 0, o.y1 ?? 1, o.tief ?? 0.5) }, uRand: { value: new THREE.Color(o.rand ?? 0x000000) }, uFuell: { value: new THREE.Color(...(o.fuell || [0, 0, 0])) } });
export function stoff(color, U, o = {}) {
  const { innen = 1, glanz, ...r } = o;
  const m = new THREE.MeshStandardMaterial({ color, roughness: glanz != null ? 1 - glanz : 0.8, metalness: 0, envMapIntensity: 0.6, ...r });
  if (!U) return m;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uIn: { value: innen } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      vWp=(modelMatrix*wq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uHell,uIn; uniform vec3 uY,uRand,uFuell;')
      .replace('#include <aomap_fragment>', `float raumAO=uIn*uHell*mix(uY.z,1.,smoothstep(uY.x,uY.y,vWp.y)); reflectedLight.indirectDiffuse*=raumAO; reflectedLight.indirectDiffuse+=diffuseColor.rgb*uFuell*raumAO; reflectedLight.indirectSpecular*=mix(raumAO,1.,.3);`)
      .replace('#include <opaque_fragment>', `{ float auf=smoothstep(.3,1.,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)); float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.); outgoingLight+=uRand*(auf*.35+fr*.65)*(diffuseColor.rgb*1.5+.25)*smoothstep(uY.x,uY.y,vWp.y); }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'innen';
  return m;
}

// ---------- Geometrie ----------
const kisten = new Map();
export function rund(w, h, d, r = 0.02, n = 3) {
  const k = [w, h, d, r, n].map((v) => v.toFixed(4)).join();
  if (!kisten.has(k)) kisten.set(k, new RoundedBoxGeometry(w, h, d, n, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)));
  return kisten.get(k).clone();
}
export const kiste = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const G = (...k) => { const g = new THREE.Group(), l = k.flat().filter(Boolean); if (l.length) g.add(...l); return g; };
export const lege = (o, p, r) => { if (p) o.position.set(...p); if (r) o.rotation.set(...r); return o; };
// Querschnitt [[tiefe z, hoehe y], ...] entlang x ausgezogen; weich = Rundung der Seitenkanten
export function profil(P, breite, { fase = 0.006, rund: rr = 0 } = {}) {
  const s = new THREE.Shape();
  if (!rr) P.forEach((p, i) => (i ? s.lineTo(-p[0], p[1]) : s.moveTo(-p[0], p[1])));
  else {
    const n = P.length, v = P.map((p) => new THREE.Vector2(-p[0], p[1]));
    for (let i = 0; i < n; i++) {
      const a = v[(i + n - 1) % n], b = v[i], c = v[(i + 1) % n], r = P[i][2] ?? rr;
      const ab = Math.min(r, a.distanceTo(b) * 0.45), bc = Math.min(r, c.distanceTo(b) * 0.45);
      const p = b.clone().add(a.clone().sub(b).setLength(ab)), q = b.clone().add(c.clone().sub(b).setLength(bc));
      i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y);
      s.quadraticCurveTo(b.x, b.y, q.x, q.y);
    }
    s.closePath();
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: breite - 2 * fase, bevelEnabled: fase > 0, bevelThickness: fase, bevelSize: fase, bevelOffset: -fase, bevelSegments: 2, curveSegments: 5 });
  g.translate(0, 0, -(breite - 2 * fase) / 2); // Dicke liegt auf z
  g.rotateY(PI / 2); // Form-x -> -z, Dicke -> x
  return g;
}
export function rohr(P, r = 0.01, { n = 40, k = 8, zu = false, spann = 0.5 } = {}) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), zu, 'catmullrom', spann), n, r, k, zu);
}
// Balken zwischen zwei Punkten, Querschnitt a x b
export function balken(p, q, a, b, m, o = {}) {
  const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q), d = B.clone().sub(A), x = mesh(rund(a, d.length(), b, o.r ?? Math.min(a, b) * 0.3, 2), m, o);
  x.position.copy(A).addScaledVector(d, 0.5);
  x.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return x;
}
// Flaeche aus Gitterpunkten [[ [x,y,z], ...], ...]
export function gitter(Z, { uv } = {}) {
  const n = Z.length, m = Z[0].length, p = [], u = [], I = [];
  Z.forEach((r, i) => r.forEach((q, j) => { p.push(...q); const w = uv ? uv(q, i, j) : [j / (m - 1), i / (n - 1)]; u.push(...w); }));
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; I.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
}
export const instanzen = (geo, m, L, o = {}) => {
  const I = new THREE.InstancedMesh(geo, m, L.length), q = new THREE.Object3D();
  L.forEach((l, i) => { q.position.set(...l.p); q.rotation.set(...(l.r || [0, 0, 0])); const s = l.s ?? 1; Array.isArray(s) ? q.scale.set(...s) : q.scale.setScalar(s); q.updateMatrix(); I.setMatrixAt(i, q.matrix); if (l.c != null) I.setColorAt(i, new THREE.Color(l.c)); });
  I.castShadow = o.cast ?? true; I.receiveShadow = o.recv ?? true; I.frustumCulled = false; if (o.kind) I.userData.kind = o.kind; if (o.oid) I.userData.oid = o.oid; if (o.soft) I.userData.soft = true;
  return I;
};

// ---------- Texturen ----------
const lager = new Map();
export const einmal = (k, f) => { if (!lager.has(k)) lager.set(k, f()); return lager.get(k); };
const klon = (t, rep) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; if (rep) c.repeat.set(...rep); c.needsUpdate = true; return c; };
// Holzmaserung wie an der Bueroverttaefelung: feine senkrechte Streifen mit welligen dunkleren Adern
export function holzTex({ seed = 1, hell = 1, rep = [1, 1], quer = false } = {}) {
  const t = einmal(`holz${seed}${quer}`, () => canvasTex(512, 1024, (c, w, h) => {
    const R = rng(seed * 77 + 5);
    if (quer) { c.translate(w, 0); c.rotate(PI / 2); [w, h] = [h, w]; }
    c.fillStyle = '#dedad6'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 18 + R() * 46) { const b = 14 + R() * 50, f = R() > 0.5 ? '255,226,196' : '120,56,30', q = c.createLinearGradient(x, 0, x + b, 0); q.addColorStop(0, `rgba(${f},0)`); q.addColorStop(0.5, `rgba(${f},${0.1 + R() * 0.16})`); q.addColorStop(1, `rgba(${f},0)`); c.fillStyle = q; c.fillRect(x, 0, b, h); }
    for (let x = 0; x < w; x += 2 + R() * 7) { const b = R(); c.fillStyle = b > 0.5 ? `rgba(255,240,225,${0.04 + R() * 0.09})` : `rgba(90,36,16,${0.03 + R() * 0.1})`; c.fillRect(x, 0, 1 + R() * 6, h); }
    for (let i = 0; i < 46; i++) {
      const x = R() * w, a = 3 + R() * 10, f = 1 + R() * 2.4, p = R() * 7; c.strokeStyle = `rgba(80,28,12,${0.05 + R() * 0.13})`; c.lineWidth = 0.8 + R() * 2.4; c.beginPath();
      for (let y = 0; y <= h; y += 16) { const X = x + Math.sin((y / h) * PI * 2 * Math.round(f) + p) * a; y ? c.lineTo(X, y) : c.moveTo(X, y); } c.stroke();
    }
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(40,10,4,${0.1 + R() * 0.2})`; c.fillRect(R() * w, R() * h, 1, 6 + R() * 26); }
  }));
  return klon(t, rep);
}
// Leder/Kunststoffnarbung als Hell-Dunkel-Textur
export function narbTex({ koern = 1, tiefe = 0.16, rep = [1, 1], seed = 3 } = {}) {
  return klon(einmal(`narb${koern}_${tiefe}_${seed}`, () => canvasTex(512, 512, (c) => {
    const R = rng(seed); c.fillStyle = '#e6e6e6'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5200; i++) { const x = R() * 512, y = R() * 512, r = (1 + R() * 2.6) * koern; c.fillStyle = R() > 0.5 ? `rgba(255,255,255,${tiefe * R()})` : `rgba(0,0,0,${tiefe * R()})`; for (const [a, b] of [[0, 0], [x < 8 ? 512 : -512, 0], [0, y < 8 ? 512 : -512]]) { c.beginPath(); c.ellipse(x + a, y + b, r, r * 0.6, R() * 3, 0, 7); c.fill(); } }
  })), rep);
}
// Sitzstoff des alten Kombis: Rauten aus kleinen dunklen Punkten
export function punktTex({ rep = [1, 1], farbe = '#ffffff', punkt = 'rgba(70,60,30,.62)' } = {}) {
  return klon(einmal('punkt' + farbe + punkt, () => canvasTex(512, 512, (c) => {
    c.fillStyle = farbe; c.fillRect(0, 0, 512, 512); const R = rng(9);
    for (let i = 0; i < 6000; i++) { c.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(60,50,30,.07)'; c.fillRect(R() * 512, R() * 512, 2, 2); }
    c.fillStyle = punkt;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(i * 64 + (j % 2 ? 32 : 0) + 16, j * 64 + 32, 8, 6, 0.3, 0, 7); c.fill(); }
  })), rep);
}
export function teppichTex(rep = [1, 1]) {
  return klon(einmal('teppich', () => canvasTex(256, 256, (c) => { const R = rng(12); c.fillStyle = '#c9c9c9'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 5000; i++) { const g = (R() * 255) | 0; c.fillStyle = `rgba(${g},${g},${g},.15)`; c.fillRect(R() * 256, R() * 256, 2, 2 + R() * 3); } })), rep);
}
export function papierKorn(c, w, h, k = 1, seed = 2) { const R = rng(seed); for (let i = 0; i < (w * h) / 260; i++) { c.fillStyle = R() > 0.5 ? `rgba(255,255,255,${0.16 * k})` : `rgba(90,70,40,${0.07 * k})`; c.fillRect(R() * w, R() * h, 1 + R() * 3, 1 + R() * 2); } }
export const tafelTex = (w, h, fn, o) => canvasTex(w, h, fn, o);
export function text(c, s, x, y, { f = SERIF, g = 40, b = 'bold', c: farbe = '#111', a = 'center', max, stil = '' } = {}) {
  c.font = `${stil} ${b} ${g}px ${f}`; c.textAlign = a; c.textBaseline = 'middle'; c.fillStyle = farbe;
  let q = g; if (max) while (c.measureText(s).width > max && q > 6) { q -= 1; c.font = `${stil} ${b} ${q}px ${f}`; }
  c.fillText(s, x, y); return q;
}
// Neu bezeichenbare Flaeche: t.male(fn) zeichnet neu, wenn sich der Schluessel aendert
export function maltuch(w, h, fn) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; let alt;
  t.male = (schluessel, f = fn) => { if (schluessel !== undefined && schluessel === alt) return t; alt = schluessel; c.save(); c.clearRect(0, 0, w, h); f(c, w, h, schluessel); c.restore(); t.needsUpdate = true; return t; };
  return t;
}

// ---------- Kleine gemalte Figuren und Autos fuer Bilderrahmen, Fotos, Skizzen ----------
// (x,y) = Fusspunkt, s = Koerperhoehe in Bildpunkten
export function malFigur(c, x, y, s, { hemd = '#f0c016', haar = '#653c30', hose = '#d8cdb8', gesicht = 'froh', arme = 'runter', kleid, dutt, brille, hut, linie = '#24100f', haut = '#fdfcff', spiegel = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale((s / 100) * spiegel, s / 100); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = linie;
  const L = (w, ...p) => { c.lineWidth = w; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); };
  L(2, [-4, -30], [-5, 0], [-9, 0]); L(2, [4, -30], [5, 0], [9, 0]);
  const A = { runter: [[-9, -52, -14, -40, -10, -33], [9, -52, 14, -40, 10, -33]], winkt: [[-9, -52, -14, -40, -10, -33], [9, -52, 18, -58, 17, -72]], jubel: [[-9, -52, -19, -58, -17, -74], [9, -52, 19, -58, 17, -74]], huefte: [[-9, -52, -18, -44, -9, -37], [9, -52, 18, -44, 9, -37]], hals: [[-9, -52, -18, -50, -9, -58], [9, -52, 14, -40, 10, -33]] }[arme];
  for (const a of A) { L(2.2, [a[0], a[1]], [a[2], a[3]], [a[4], a[5]]); c.fillStyle = linie; c.beginPath(); c.arc(a[4], a[5], 2, 0, 7); c.fill(); }
  c.beginPath(); if (kleid) { c.moveTo(-7, -57); c.lineTo(7, -57); c.lineTo(15, -20); c.quadraticCurveTo(0, -15, -15, -20); } else c.roundRect(-10, -58, 20, 30, 5); c.closePath(); c.fillStyle = kleid || hemd; c.lineWidth = 3.4; c.stroke(); c.fill();
  if (!kleid) { c.save(); c.clip(); c.fillStyle = hose; c.fillRect(-12, -34, 24, 10); c.fillStyle = linie; c.fillRect(-12, -35.5, 24, 1.6); c.restore(); }
  c.beginPath(); c.arc(0, -75, 17, 0, 7); c.lineWidth = 3.4; c.stroke(); c.fillStyle = haut; c.fill();
  c.save(); c.clip(); c.fillStyle = haar; c.beginPath(); c.moveTo(-20, -70); c.quadraticCurveTo(-13, -84, 2, -85); c.quadraticCurveTo(12, -84, 20, -76); c.lineTo(20, -100); c.lineTo(-20, -100); c.fill(); c.restore();
  if (dutt) { c.fillStyle = haar; c.lineWidth = 2; c.beginPath(); c.arc(0, -94, 6, 0, 7); c.fill(); c.stroke(); }
  if (hut) { c.fillStyle = hut; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -86, 23, 4, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-11, -99, 22, 13, 4); c.fill(); c.stroke(); }
  c.fillStyle = linie;
  if (gesicht === 'aua') { L(1.6, [-9, -78], [-4, -75], [-9, -73]); L(1.6, [9, -78], [4, -75], [9, -73]); c.beginPath(); c.ellipse(0, -67, 4, 4.4, 0, 0, 7); c.fill(); c.fillStyle = '#c22f35'; c.beginPath(); c.ellipse(0, -65.4, 2.6, 2, 0, 0, 7); c.fill(); }
  else { for (const k of [-6, 6]) { c.beginPath(); c.ellipse(k, -75, 1.9, 2.3, 0, 0, 7); c.fill(); if (gesicht === 'cool' || gesicht === 'muede') L(1.6, [k - 3.4, -77.4], [k + 3.4, -77.4]); } c.lineWidth = 1.6; c.beginPath(); if (gesicht === 'ernst' || gesicht === 'muede') { c.moveTo(-3, -66); c.lineTo(3, -66); } else c.arc(0, -70, 5, 0.3, PI - 0.3); c.stroke(); }
  if (brille === 'sonne') { c.fillStyle = '#e8c33a'; for (const k of [-6.5, 6.5]) { c.beginPath(); c.roundRect(k - 5, -79, 10, 7, 2); c.fill(); } c.fillStyle = '#20301c'; for (const k of [-6.5, 6.5]) { c.beginPath(); c.roundRect(k - 4, -78, 8, 5, 1.6); c.fill(); } }
  else if (brille) { c.lineWidth = 1; for (const k of [-6, 6]) { c.beginPath(); c.arc(k, -75, 4.6, 0, 7); c.stroke(); } L(1, [-1.6, -75], [1.6, -75]); }
  c.restore();
}
// Auto von der Seite, (x,y) = Bodenmitte, L = Laenge in Bildpunkten, blickt nach rechts
export function malAuto(c, x, y, L, { farbe = '#d8101f', linie = '#1a0d12', art = 'limo', kaputt, spiegel = 1, nurLinie } = {}) {
  c.save(); c.translate(x, y); c.scale((L / 100) * spiegel, L / 100); c.lineJoin = c.lineCap = 'round'; c.lineWidth = 1.6; c.strokeStyle = linie;
  const D = { limo: [[-50, -8], [-50, -18], [-40, -20], [-26, -32], [6, -32], [22, -20], [46, -16], [50, -9], [48, -6], [-48, -6]], kombi: [[-50, -7], [-49, -20], [-44, -34], [8, -34], [22, -20], [47, -17], [50, -8], [48, -5], [-48, -5]], sport: [[-50, -9], [-49, -18], [-30, -20], [-14, -28], [4, -28], [24, -17], [47, -12], [50, -6], [-48, -5]], taxi: [[-50, -8], [-50, -20], [-34, -21], [-24, -35], [8, -35], [20, -21], [46, -19], [50, -9], [48, -6], [-48, -6]] }[art];
  const F = { limo: [[-34, -20], [-24, -29], [4, -29], [15, -20]], kombi: [[-44, -21], [-41, -31], [6, -31], [15, -21]], sport: [[-24, -19], [-13, -26], [3, -26], [16, -18]], taxi: [[-30, -21], [-22, -32], [6, -32], [14, -21]] }[art];
  const pf = (P) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); };
  pf(D); if (!nurLinie) { c.fillStyle = farbe; c.fill(); } c.stroke(); pf(F); if (!nurLinie) { c.fillStyle = '#27324a'; c.fill(); } c.stroke();
  c.beginPath(); c.moveTo(-9, F[1][1]); c.lineTo(-9, -8); c.stroke();
  if (art === 'kombi' && !nurLinie) { c.fillStyle = '#5b2d16'; c.fillRect(-46, -15, 90, 5); }
  if (art === 'taxi') { c.fillStyle = nurLinie ? 'rgba(0,0,0,0)' : '#f6f2e6'; c.beginPath(); c.roundRect(-15, -41, 16, 5.5, 1.4); c.fill(); c.stroke(); for (let i = 0; i < 18; i++) if (i % 2 === 0) { c.fillStyle = '#15151a'; c.fillRect(-44 + i * 5, -15, 5, 2.6); c.fillRect(-39 + i * 5, -12.4, 5, 2.6); } }
  if (kaputt) { c.fillStyle = 'rgba(30,8,14,.7)'; pf([[-50, -8], [-50, -18], [-45, -15], [-47, -12], [-42, -10], [-46, -7]]); c.fill(); }
  for (const r of [-30, 30]) { c.fillStyle = nurLinie ? '#fff' : '#17171d'; c.beginPath(); c.arc(r, -7, 8, 0, 7); c.fill(); c.stroke(); c.fillStyle = nurLinie ? '#fff' : '#9aa0ad'; c.beginPath(); c.arc(r, -7, 4, 0, 7); c.fill(); if (nurLinie) c.stroke(); }
  c.restore();
}
// Hintergruende fuer gemalte Bilder
export function malOrt(c, w, h, art = 'strasse') {
  const v = (a, b, y0 = 0, y1 = h) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, y0, w, y1 - y0); };
  const H = h * 0.62, R = rng(art.length * 31 + 7), baum = (f) => { c.fillStyle = f; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc((i / 15) * w, H - h * 0.02, h * (0.05 + R() * 0.05), 0, 7); c.fill(); } };
  if (art === 'strasse') { v('#1d74d2', '#b8dcf0', 0, H); baum('#3f8f3c'); v('#8d8b92', '#6d6b73', H); c.fillStyle = '#f0d23a'; c.fillRect(0, h * 0.9, w, h * 0.012); }
  else if (art === 'nacht') { v('#10125c', '#3b35a6', 0, H); baum('#0d1436'); v('#463a66', '#2c2547', H); }
  else if (art === 'abend') { v('#5a3cc0', '#ffb7a8', 0, H); baum('#5d6b2a'); v('#5d4a6e', '#41345a', H); }
  else if (art === 'warm') { v('#fff4dc', '#ffe2a8', 0, H); baum('#d8c07a'); v('#b99872', '#8f7354', H); }
  else if (art === 'stadt') { v('#4aa0e6', '#d5ecf5', 0, H); for (let i = 0; i < 9; i++) { c.fillStyle = ['#8fa7bd', '#a9bccb', '#7c93ad'][i % 3]; const b = w * 0.13, k = h * (0.12 + R() * 0.24); c.fillRect((i / 8) * w - b / 2, H - k, b, k); } v('#8d8b92', '#6d6b73', H); }
  else if (art === 'rasen') { v('#2380de', '#c4e4f3', 0, H); baum('#3f8f3c'); v('#6cbf3c', '#3f8f2a', H); }
  else { v('#cfd6de', '#eef1f4', 0, h); }
}
// Bild im Rahmen: Ort + Auto + Figur, wie die Fotos an der Wand des Sachbearbeiters
export const unfallBild = (o = {}) => (c, w, h) => { malOrt(c, w, h, o.ort || 'strasse'); malAuto(c, w * (o.ax ?? 0.86), h * 0.8, w * 1.15, { farbe: o.farbe || '#d8101f', art: o.art, kaputt: true, spiegel: o.spiegel ?? 1 }); malFigur(c, w * (o.fx ?? 0.42), h * 0.93, h * 0.66, o.figur); };
export const omaBild = (i = 0) => (c, w, h) => { malOrt(c, w, h, ['rasen', 'strasse', 'abend', 'warm', 'stadt'][i % 5]); malAuto(c, w * 0.62, h * 0.8, w * 1.05, { farbe: ['#d8101f', '#1f7ad8', '#f2b81c', '#37a04c', '#e8e6e0', '#8a4bd0', '#ea6f1e', '#26b3ab'][(i * 5 + (i >> 3)) % 8], art: ['limo', 'kombi', 'taxi', 'sport'][(i * 3 + (i >> 2)) % 4] }); malFigur(c, w * 0.3, h * 0.94, h * 0.62, { kleid: '#a45bd0', haar: '#d9d6e2', dutt: true, brille: 'rund', arme: i % 3 ? 'runter' : 'winkt' }); };
export const portraet = (o = {}) => (c, w, h) => { const g = c.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, h * 0.8); g.addColorStop(0, o.g1 || '#8a7a54'); g.addColorStop(1, o.g2 || '#2f2a20'); c.fillStyle = g; c.fillRect(0, 0, w, h); malFigur(c, w / 2, h * 1.62, h * 1.7, { hemd: '#26304e', haar: '#dcd8d0', gesicht: 'ernst', ...o.figur }); };

// ---------- Requisiten (Ursprung = Standflaeche, Vorderseite nach +z) ----------
const messing = (U) => stoff(0xd8ac2c, U, { roughness: 0.32, metalness: 0.45, envMapIntensity: 1.1 });
// Schild mit Messingplatte auf Holzsockel und umklappender Zahl obendrauf
// zahl: Startwert. setze(wert, u): u 0..1 klappt vom vorigen Wert (von) auf wert
export function klappschild(U, { zeilen = ['DAYS SINCE', "DALE'S LAST", 'NECK INJURY'], von = 2, nach = 0, stellen = 1, breite = 0.44 } = {}) {
  const g = new THREE.Group(), gelb = messing(U), holz = stoff(0xa85a28, U, { map: holzTex({ quer: true, seed: 4 }), roughness: 0.5 });
  const b = breite, hS = 0.2;
  g.add(mesh(rund(b + 0.07, 0.045, 0.2, 0.008), holz, { p: [0, 0.0225, 0] }));
  const platte = mesh(kiste(b, hS, 0.1), gelb, { p: [0, 0.045 + hS / 2, 0] }); g.add(platte);
  const tex = maltuch(660, 300, (c, w, h) => {
    const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#fbe36a'); q.addColorStop(0.45, '#f3cf3e'); q.addColorStop(0.6, '#fff08c'); q.addColorStop(1, '#e2b52a'); c.fillStyle = q; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a6a10'; c.lineWidth = 5; c.strokeRect(12, 12, w - 24, h - 24); const n = zeilen.length, z = (h - 60) / n;
    zeilen.forEach((s, i) => text(c, s, w / 2, 32 + z * (i + 0.5), { g: i ? z * 0.72 : z * 0.86, c: '#3b2c08', max: w - 70 }));
  }); tex.male('x');
  g.add(mesh(new THREE.PlaneGeometry(b - 0.004, hS - 0.004), stoff(0xffffff, U, { map: tex, roughness: 0.35, envMapIntensity: 0.4 }), { p: [0, 0.045 + hS / 2, 0.0512], cast: false, oid: platte.userData.oid ?? (platte.userData.oid = newId()) }));
  // Zahlenkasten: gelber Block, weisse Karten; obere Haelfte klappt um
  const kB = 0.21 + (stellen - 1) * 0.13, kH = 0.2, K = new THREE.Group(); K.position.set(0.0, 0.045 + hS + 0.012, 0); g.add(K);
  K.add(mesh(rund(kB + 0.03, 0.014, 0.1, 0.005), stoff(0x1b1a20, U), { p: [0, -0.004, 0.012] }));
  K.add(mesh(rund(kB, kH, 0.08, 0.008), gelb, { p: [0.018, kH / 2, -0.018] }));
  const karte = (wert) => { const t = maltuch(128 + 100 * stellen, 256, (c, w, h) => { c.fillStyle = '#fbf9f2'; c.fillRect(0, 0, w, h); text(c, String(wert), w / 2, h * 0.54, { g: 196, c: '#17151a', max: w - 20 }); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, h / 2 - 1.5, w, 3); }); return t.male('x'); };
  const halb = (t, oben) => { const p = new THREE.PlaneGeometry(kB, kH / 2), u = p.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * 0.5 + (oben ? 0.5 : 0)); p.translate(0, oben ? kH / 4 : -kH / 4, 0); return mesh(p, stoff(0xffffff, U, { map: t, side: THREE.DoubleSide, roughness: 0.7 }), { cast: false }); };
  const id = newId(), mitte = G(); mitte.position.set(0, kH / 2, 0.026); K.add(mitte);
  let T = {}, paar = '';
  const tex2 = (w) => (T[w] ??= karte(w));
  const neuO = halb(tex2(nach), true), neuU = halb(tex2(nach), false), altO = halb(tex2(von), true), altU = halb(tex2(von), false);
  for (const m of [neuO, neuU, altO, altU]) m.userData.oid = id;
  const ks = mesh(rund(kB + 0.012, kH + 0.012, 0.012, 0.004), stoff(0x17151a, U), { p: [0, kH / 2, 0.018] }); K.add(ks);
  neuO.position.z = 0.0005; altU.position.z = 0.0005; const klO = G(altO), klU = G(neuU); klO.position.z = klU.position.z = 0.0022; mitte.add(neuO, altU, klO, klU);
  g.userData.setze = (a, b2, u = 1) => {
    const p = a + '|' + b2; if (p !== paar) { paar = p; neuO.material.map = neuU.material.map = tex2(b2); altO.material.map = altU.material.map = tex2(a); }
    // 0..0.5: alte obere Haelfte faellt nach vorn, 0.5..1: neue untere Haelfte legt sich hin, mit kleinem Nachfedern
    const v = clamp(u), f = v * v * (3 - 2 * v) * 180, nach2 = v > 0.86 ? Math.sin((v - 0.86) * 45) * 7 * (1 - v) * 7 : 0, w = ((f - Math.abs(nach2)) * PI) / 180;
    klO.rotation.x = Math.min(w, PI / 2); klO.visible = w < PI / 2 - 1e-3; klU.rotation.x = Math.max(w, PI / 2) - PI; klU.visible = w >= PI / 2 - 1e-3; altU.visible = u < 1; neuO.visible = u > 0;
  };
  g.userData.setze(von, nach, 0);
  g.userData.hoehe = 0.045 + hS + 0.012 + kH;
  return g;
}
// Schwarzes Tischtelefon, Hoerer abnehmbar: g.userData.hoerer (Gruppe), g.userData.gabel (Ruheort in Telefonkoordinaten)
export function telefon(U, { farbe = 0x15151b } = {}) {
  const g = new THREE.Group(), s = stoff(farbe, U, { roughness: 0.28, envMapIntensity: 1 }), id = newId();
  g.add(mesh(profil([[-0.11, 0.0], [0.11, 0.0], [0.11, 0.045], [-0.045, 0.1], [-0.11, 0.1]], 0.27, { fase: 0.004, rund: 0.012 }), s, { oid: id }));
  const T = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) T.push({ p: [0.02 + i * 0.03, 0.093 - j * 0.0118, -0.01 + j * 0.027], r: [0.34, 0, 0] });
  g.add(instanzen(rund(0.02, 0.012, 0.018, 0.003), stoff(0xd9dbe4, U), T, { cast: false }));
  g.add(mesh(rund(0.09, 0.004, 0.09, 0.002), stoff(0x3a3d4c, U), { p: [-0.07, 0.076, 0.035], r: [0.34, 0, 0] }));
  for (const x of [-0.095, 0.095]) g.add(mesh(rund(0.05, 0.03, 0.07, 0.008), s, { p: [x, 0.112, -0.068] }));
  const h = hoerer(U, farbe); h.position.set(0, 0.142, -0.068); g.add(h); g.userData.hoerer = h; g.userData.gabel = [0, 0.142, -0.068];
  // Spiralkabel vom Telefon zum Hoerer; kabel(zielpunkt in Telefonkoordinaten)
  const kabel = mesh(new THREE.BufferGeometry(), s, { cast: false, kind: undefined }); g.add(kabel);
  g.userData.kabel = (b = [-0.13, 0.13, -0.05], haeng = 0.05) => {
    const a = new THREE.Vector3(-0.135, 0.04, 0.0), B = new THREE.Vector3(...b), d = a.distanceTo(B), P = [], n = 150;
    for (let i = 0; i <= n; i++) { const u = i / n, m = a.clone().lerp(B, u); m.y -= Math.sin(u * PI) * haeng; const w = u * 2 * PI * 17, r = 0.009 * Math.min(1, Math.min(u, 1 - u) * 12); P.push(m.add(new THREE.Vector3(Math.cos(w) * r, Math.sin(w) * r * 0.6, Math.sin(w) * r))); }
    kabel.geometry.dispose(); kabel.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 220, 0.0032, 5); return d;
  };
  g.userData.kabel();
  // abheben(u, [x,y,z] Ziel in Telefonkoordinaten, [rx,ry,rz])
  g.userData.abheben = (u, ziel = [-0.2, 0.55, -0.1], dreh = [0.2, 0.2, 1.3]) => { const v = clamp(u), k = v * v * (3 - 2 * v), q = g.userData.gabel; h.position.set(lerp(q[0], ziel[0], k), lerp(q[1], ziel[1], k) + Math.sin(k * PI) * 0.06, lerp(q[2], ziel[2], k)); h.rotation.set(dreh[0] * k, dreh[1] * k, dreh[2] * k); h.updateMatrix(); const e = new THREE.Vector3(-0.115, -0.03, 0).applyMatrix4(h.matrix); g.userData.kabel([e.x, e.y, e.z], 0.05 + 0.06 * k); };
  return g;
}
// Einzelner Hoerer, laengs auf x, Muscheln nach unten (-y)
export function hoerer(U, farbe = 0x15151b) {
  const s = stoff(farbe, U, { roughness: 0.28, envMapIntensity: 1 }), id = newId();
  return G(mesh(rohr([[-0.11, -0.012, 0], [-0.08, 0.014, 0], [0, 0.022, 0], [0.08, 0.014, 0], [0.11, -0.012, 0]], 0.017, { k: 10 }), s, { oid: id }), ...[-1, 1].map((k) => mesh(new THREE.CylinderGeometry(0.029, 0.033, 0.036, 18), s, { p: [k * 0.105, -0.02, 0], r: [0, 0, k * 0.18], oid: id })));
}
// Bankerlampe: Messingfuss, gruener Glasschirm; leuchtet(k)
export function banklampe(U, { an = 0.4 } = {}) {
  const g = new THREE.Group(), me = messing(U), gl = new THREE.MeshStandardMaterial({ color: 0x127a4a, roughness: 0.2, emissive: 0x0f7a3c, emissiveIntensity: an, envMapIntensity: 1, side: THREE.DoubleSide });
  g.add(mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.03, 28), me, { p: [0, 0.015, 0] }), mesh(rohr([[0, 0.03, 0], [0, 0.2, -0.02], [0, 0.36, -0.01], [0, 0.4, 0.05]], 0.011), me));
  const s = new THREE.Group(); s.position.set(0, 0.4, 0.07); g.add(s);
  const halb = new THREE.CylinderGeometry(0.075, 0.075, 0.3, 22, 1, true, 0, PI); halb.rotateZ(PI / 2); halb.rotateX(-PI / 2 + PI / 2); s.add(mesh(halb, gl, { r: [0, 0, 0] }));
  for (const x of [-0.152, 0.152]) s.add(mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.008, 24), me, { p: [x, 0, 0], r: [0, 0, PI / 2] }));
  s.rotation.x = 0.1; g.userData.schirm = gl; g.userData.leuchtet = (k) => { gl.emissiveIntensity = k; };
  return g;
}
// Gelenklampe fuers Arbeitszimmer: Kegelschirm, Licht als SpotLight in g.userData.licht
export function gelenklampe(U, { farbe = 0x1f6f63, staerke = 14, schatten = 1024 } = {}) {
  const g = new THREE.Group(), s = stoff(farbe, U, { roughness: 0.35, side: THREE.DoubleSide }), d = stoff(0x2a2a30, U, { roughness: 0.4 });
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.028, 28), s, { p: [0, 0.014, 0] }), balken([0, 0.02, 0], [-0.12, 0.36, 0], 0.016, 0.016, d), balken([-0.12, 0.36, 0], [0.16, 0.6, 0.02], 0.016, 0.016, d), mesh(new THREE.SphereGeometry(0.02, 12, 10), d, { p: [-0.12, 0.36, 0] }));
  const k = new THREE.Group(); k.position.set(0.17, 0.6, 0.02); k.rotation.set(0.12, 0, 0.5); g.add(k);
  k.add(mesh(new THREE.CylinderGeometry(0.035, 0.11, 0.15, 28, 1, true), s, { p: [0, -0.06, 0], cast: false }), mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.05, 20), s, { p: [0, 0.035, 0], cast: false }));
  const birne = mesh(new THREE.SphereGeometry(0.032, 16, 12), glow(0xffe2a0, 3.4), { p: [0, -0.085, 0], cast: false, kind: 'noink' }); k.add(birne);
  const L = new THREE.SpotLight(0xffc071, staerke, 6, 1.05, 0.55, 1.2); L.position.set(0, -0.07, 0); L.target.position.set(0, -1, 0); L.castShadow = true; L.shadow.mapSize.set(schatten, schatten); L.shadow.camera.near = 0.03; L.shadow.normalBias = 0.01; L.shadow.radius = 2; k.add(L, L.target);
  g.userData = { licht: L, birne, kopf: k, an: (u) => { L.intensity = staerke * u; birne.material.color.set(0xffe2a0).multiplyScalar(0.25 + 3.2 * u); } };
  return g;
}
// Bilderrahmen: dunkelblauer Rahmen, breites Passepartout, Messingplaettchen
export function rahmen(U, bild, { b = 0.25, h = 0.36, tafel, farbe = 0x141c30, passe = 0.05, glanz = true, leucht = 0.22 } = {}) {
  const g = new THREE.Group(), id = newId(), r = 0.022;
  g.add(mesh(rund(b, h, 0.03, 0.005, 2), stoff(farbe, U, { roughness: 0.4 }), { p: [0, 0, 0.015] }));
  const pw = 360, ph = Math.round((360 * (h - 2 * r)) / (b - 2 * r)), k = pw / (b - 2 * r), t = maltuch(pw, ph, (c) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, pw, ph); const m = passe * k, mu = m * 1.25; c.save(); c.beginPath(); c.rect(m, m * 0.8, pw - 2 * m, ph - m * 0.8 - mu); c.clip(); c.translate(m, m * 0.8); bild(c, pw - 2 * m, ph - m * 0.8 - mu); c.restore(); c.strokeStyle = 'rgba(60,50,40,.55)'; c.lineWidth = 3; c.strokeRect(m, m * 0.8, pw - 2 * m, ph - m * 0.8 - mu);
    c.fillStyle = '#d9b23a'; c.fillRect(pw / 2 - 45, ph - mu * 0.72, 90, mu * 0.42); c.strokeStyle = '#7d5f12'; c.lineWidth = 2; c.strokeRect(pw / 2 - 45, ph - mu * 0.72, 90, mu * 0.42); if (tafel) text(c, tafel, pw / 2, ph - mu * 0.5, { g: mu * 0.32, c: '#3b2c08', max: 84 });
    if (glanz) { const q = c.createLinearGradient(0, 0, pw, ph); q.addColorStop(0.0, 'rgba(255,255,255,.30)'); q.addColorStop(0.24, 'rgba(255,255,255,.12)'); q.addColorStop(0.25, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, pw, ph); }
  }).male('x');
  g.add(mesh(new THREE.PlaneGeometry(b - 2 * r, h - 2 * r), stoff(0xffffff, U, { map: t, roughness: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: leucht }), { p: [0, 0, 0.0305], cast: false, oid: id }));
  g.userData = { tuch: t };
  return g;
}
export function aktenstapel(U, { n = 14, b = 0.24, t = 0.32, seed = 3, farbe = [0xf4eedb, 0xfaf7ee, 0xe9dfc2], mappen = 0 } = {}) {
  const R = rng(seed), L = []; let y = 0;
  for (let i = 0; i < n; i++) { const mp = mappen && i % mappen === 0, d = mp ? 0.008 : 0.011 + R() * 0.006; L.push({ p: [(R() - 0.5) * 0.022, y + d / 2, (R() - 0.5) * 0.02], r: [0, (R() - 0.5) * 0.13, 0], s: [mp ? 1.06 : 1, d / 0.01, mp ? 1.04 : 1], c: mp ? [0xd9a441, 0xc9874a, 0xd8b56a][i % 3] : farbe[i % farbe.length] }); y += d; }
  const I = instanzen(kiste(b, 0.0096, t), stoff(0xffffff, U, { roughness: 0.95 }), L); I.userData.hoehe = y; return I;
}
export function belegspiess(U, { n = 14 } = {}) {
  const w = stoff(0xf6f3ea, U, { side: THREE.DoubleSide }), R = rng(6), s = new THREE.PlaneGeometry(0.085, 0.07, 6, 2), p = s.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos(p.getX(i) * 36) * 0.014);
  s.rotateX(-PI / 2);
  return G(mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.014, 22), stoff(0x24222b, U, { roughness: 0.4 }), { p: [0, 0.007, 0] }), mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.28, 8), stoff(0xcfd3dc, U, { roughness: 0.25, metalness: 0.7 }), { p: [0, 0.15, 0] }), instanzen(s, w, Array.from({ length: n }, (_, i) => ({ p: [(R() - 0.5) * 0.012, 0.03 + i * 0.0135, (R() - 0.5) * 0.012], r: [(R() - 0.5) * 0.3, R() * 6, (R() - 0.5) * 0.3] }))), mesh(new THREE.SphereGeometry(0.018, 14, 10), stoff(0xe9e5d8, U), { p: [0, 0.285, 0] }));
}
export function stift(U, { L = 0.17, farbe = 0x1c2440, art = 'kuli' } = {}) {
  if (art === 'blei') return G(mesh(new THREE.CylinderGeometry(0.0045, 0.0045, L, 6).rotateZ(PI / 2), stoff(0xf2b81c, U), { p: [0, 0.005, 0] }), mesh(new THREE.ConeGeometry(0.0045, 0.02, 6).rotateZ(PI / 2), stoff(0xe9c79a, U), { p: [-L / 2 - 0.01, 0.005, 0] }), mesh(new THREE.ConeGeometry(0.0016, 0.007, 6).rotateZ(PI / 2), stoff(0x1a1a1f, U), { p: [-L / 2 - 0.0185, 0.005, 0] }), mesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.018, 12).rotateZ(PI / 2), stoff(0xe58a92, U), { p: [L / 2 + 0.009, 0.005, 0] }));
  return mesh(new THREE.CapsuleGeometry(0.006, L, 4, 10).rotateZ(PI / 2), stoff(farbe, U, { roughness: 0.35 }), { p: [0, 0.006, 0] });
}
// Tasse mit schwappendem Kaffee: schwapp(neigungX, neigungZ, dampf)
export function tasse(U, { farbe = 0xf4f1ea, r = 0.045, h = 0.1, aufdruck, voll = 0.9 } = {}) {
  const g = new THREE.Group(), s = stoff(farbe, U, { roughness: 0.3, side: THREE.DoubleSide }), id = newId();
  const P = [[0, 0.002], [r * 0.86, 0.002], [r, 0.014], [r, h], [r - 0.005, h], [r - 0.005, 0.012], [0, 0.01]].map((p) => new THREE.Vector2(...p));
  const sm = aufdruck ? stoff(0xffffff, U, { roughness: 0.3, side: THREE.DoubleSide, map: canvasTex(1024, 256, (c, w, q) => { c.fillStyle = '#' + new THREE.Color(farbe).getHexString(); c.fillRect(0, 0, w, q); aufdruck(c, w, q); }) }) : s;
  g.add(mesh(new THREE.LatheGeometry(P, 36), s, { oid: id })); if (aufdruck) g.add(mesh(new THREE.CylinderGeometry(r + 0.0006, r + 0.0006, h * 0.8, 36, 1, true), sm, { p: [0, h * 0.53, 0], r: [0, PI, 0], oid: id, cast: false }));
  g.add(mesh(new THREE.TorusGeometry(h * 0.3, 0.0068, 8, 20, PI * 1.1).rotateZ(-PI / 2 - 0.15), s, { p: [r - 0.003, h * 0.5, 0], oid: id }));
  const k = mesh(new THREE.CircleGeometry(r - 0.006, 28).rotateX(-PI / 2), stoff(0x3a1c0c, U, { roughness: 0.12, envMapIntensity: 1.4 }), { p: [0, h * voll, 0], cast: false }); g.add(k);
  g.userData = { kaffee: k, voll: h * voll, schwapp: (a = 0, b = 0) => { k.rotation.set(a, 0, b); } };
  return g;
}
// Goldmedaille (liegt flach); praegung per Zeichenfunktion
export function medaille(U, { r = 0.075, ringe = true, zeichne } = {}) {
  const t = canvasTex(512, 512, (c, w) => {
    c.fillStyle = '#f2c94a'; c.fillRect(0, 0, w, w); c.strokeStyle = '#a87c14'; c.lineWidth = 10; c.beginPath(); c.arc(256, 256, 226, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(256, 256, 206, 0, 7); c.stroke();
    (zeichne || ((q) => { q.strokeStyle = '#9b7212'; q.fillStyle = '#d9a92c'; q.lineWidth = 7; q.beginPath(); q.ellipse(256, 236, 74, 92, 0, 0, 7); q.fill(); q.stroke(); q.beginPath(); q.moveTo(130, 420); q.quadraticCurveTo(256, 300, 382, 420); q.stroke(); q.save(); q.translate(256, 256); for (const [s, a0] of [['PHYSICS', -PI / 2]]) { const n = s.length; for (let i = 0; i < n; i++) { q.save(); q.rotate((i - (n - 1) / 2) * 0.24); q.translate(0, -168); text(q, s[i], 0, 0, { g: 48, c: '#8a640c' }); q.restore(); } } q.restore(); }))(c, w, w);
    if (ringe) for (const [x, y, rr] of [[285, 280, 150], [230, 225, 146]]) { c.strokeStyle = 'rgba(80,40,12,.42)'; c.lineWidth = 12; c.beginPath(); c.arc(x, y, rr, 0.4, 5.9); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(x + 4, y + 3, rr - 12, 0, 5); c.stroke(); }
  });
  const g = new THREE.CylinderGeometry(r, r, 0.009, 48), me = messing(U), o = mesh(new THREE.CircleGeometry(r * 0.97, 48).rotateX(-PI / 2), stoff(0xffffff, U, { map: t, roughness: 0.3, metalness: 0.25, envMapIntensity: 0.9 }), { p: [0, 0.0093, 0], cast: false });
  return G(mesh(g, me, { p: [0, 0.0045, 0] }), o);
}
export function buecherregal(U, { b = 1.2, h = 2.2, t = 0.28, faecher = 6, seed = 4 } = {}) {
  const g = new THREE.Group(), holz = stoff(0x6a3a1c, U, { map: holzTex({ seed: 6 }), roughness: 0.6 }), R = rng(seed), id = newId();
  for (const x of [-b / 2, b / 2]) g.add(mesh(kiste(0.035, h, t), holz, { p: [x, h / 2, 0], oid: id }));
  g.add(mesh(kiste(b, h, 0.02), stoff(0x3f2110, U), { p: [0, h / 2, -t / 2 + 0.01] }));
  const L = [], F = [0x8b1e2d, 0x1f4e79, 0x2e6b46, 0xc58b2a, 0x4a3570, 0xb9b09a, 0x30323c, 0xa3512a, 0x166a72, 0xd9cdb0];
  for (let i = 0; i <= faecher; i++) { const y = 0.05 + (i * (h - 0.09)) / faecher; g.add(mesh(kiste(b, 0.03, t), holz, { p: [0, y, 0], oid: id })); if (i === faecher) break; const H = (h - 0.09) / faecher - 0.05; let x = -b / 2 + 0.03; while (x < b / 2 - 0.05) { if (R() < 0.05) { x += 0.05 + R() * 0.08; continue; } const w = 0.02 + R() * 0.032, q = H * (0.66 + R() * 0.3), schraeg = R() < 0.06 ? 0.16 : 0; L.push({ p: [x + w / 2 + schraeg * q * 0.5, y + 0.016 + q / 2, 0.02 - R() * 0.03], r: [0, 0, -schraeg], s: [w, q, t * 0.72], c: F[(R() * F.length) | 0] }); x += w + 0.002 + schraeg * q; } }
  g.add(instanzen(kiste(1, 1, 1), stoff(0xffffff, U, { roughness: 0.75 }), L));
  return g;
}
// Kreidetafel mit Rahmen; zeichne(c,w,h) optional, sonst Formeln
export function kreidetafel(U, { b = 1.5, h = 0.95, zeichne = formeln, farbe = '#1f4a3c' } = {}) {
  const t = maltuch(1024, Math.round((1024 * h) / b), (c, w, H) => { c.fillStyle = farbe; c.fillRect(0, 0, w, H); const R = rng(8); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(230,240,235,${0.015 + R() * 0.03})`; c.beginPath(); c.ellipse(R() * w, R() * H, 80 + R() * 200, 20 + R() * 60, R(), 0, 7); c.fill(); } zeichne(c, w, H); }).male('x');
  const holz = stoff(0x9a5a2a, U, { map: holzTex({ seed: 4, quer: true }), roughness: 0.55 }), id = newId(), g = G(mesh(new THREE.PlaneGeometry(b, h), stoff(0xffffff, U, { map: t, roughness: 0.95 }), { p: [0, 0, 0.012], cast: false }));
  for (const [w, q, x, y] of [[b + 0.1, 0.05, 0, h / 2 + 0.025], [b + 0.1, 0.05, 0, -h / 2 - 0.025], [0.05, h, -b / 2 - 0.025, 0], [0.05, h, b / 2 + 0.025, 0]]) g.add(mesh(kiste(w, q, 0.04), holz, { p: [x, y, 0.02], oid: id }));
  g.add(mesh(kiste(b * 0.9, 0.02, 0.07), holz, { p: [0, -h / 2 - 0.045, 0.05], oid: id }), mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 8).rotateZ(PI / 2), stoff(0xffffff, U), { p: [-0.2, -h / 2 - 0.028, 0.06] }), mesh(rund(0.13, 0.035, 0.05, 0.006), stoff(0x4a4a58, U), { p: [0.3, -h / 2 - 0.018, 0.055] }));
  g.userData.tuch = t; return g;
}
export function formeln(c, w, h) {
  c.strokeStyle = c.fillStyle = '#eef3ec'; c.globalAlpha = 0.9; c.lineCap = 'round'; const T = (s, x, y, g, stil = 'italic') => text(c, s, x, y, { g, b: '', stil, c: '#eef3ec', a: 'left', f: SERIF });
  T('F = m v² / r', 50, 70, 58); T('h(x) = h₀ · sin(π x / L)', 50, 150, 44); T('v² h₀ π² / L² > g', 50, 222, 46); T('⇒ wheels leave ground', 50, 288, 36, ''); T('ΔE = ½ m (v₁² − v₂²)', 60, h - 170, 42); T('t = d / v', 60, h - 100, 48); T('v = 20 ✓', 60, h - 38, 42, ''); T('v = 90 ?', 330, h - 38, 48, '');
  c.lineWidth = 5; c.beginPath(); c.moveTo(560, 300); c.lineTo(980, 300); c.moveTo(560, 300); c.lineTo(560, 90); c.stroke(); c.beginPath(); for (let i = 0; i <= 60; i++) { const x = 580 + i * 6, y = 298 - (Math.exp(-(((i - 30) / 10) ** 2)) * 60); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  c.setLineDash([12, 12]); c.lineWidth = 4; c.beginPath(); c.moveTo(700, 246); c.quadraticCurveTo(810, 80, 960, 190); c.stroke(); c.setLineDash([]); malAuto(c, 836, 158, 120, { nurLinie: true, linie: '#eef3ec' });
  T('L', 760, 330, 40); T('h₀', 520, 262, 34); c.beginPath(); c.arc(790, h - 120, 82, 0, 7); c.stroke(); c.beginPath(); c.moveTo(790, h - 120); c.lineTo(852, h - 174); c.stroke(); T('r', 800, h - 164, 40); c.lineWidth = 6; c.strokeRect(40, 186, 440, 72); c.globalAlpha = 1;
}
// Unsichtbarer Schattenwerfer (Fensterkreuz, Wandkante ausserhalb des Bildes)
export function blende(geo, p, r) { const x = mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), { p, r, kind: 'noink', recv: false }); x.renderOrder = -20; return x; }
// Sonne + Himmelslicht fuer Zimmer; umgebung = weiche Spiegelwelt (Fenster hell, Rest dunkel)
export function raumlicht(scene, R, { sonne = [3, 4, 5], ziel = [0, 0.8, 0], farbe = 0xfff0d6, k = 3, himmel = 0xbfd4ff, boden = 0x6a4a3a, hemi = 1, umwelt = 0.5, fenster = 0xcfe6ff, wand = 0x5a3a28, weite = 4, karte = 2048 } = {}) {
  const L = new THREE.DirectionalLight(farbe, k); L.position.set(...ziel).add(new THREE.Vector3(...sonne).setLength(12)); L.target.position.set(...ziel); L.castShadow = k > 0; L.shadow.mapSize.set(karte, karte); L.shadow.normalBias = 0.012; L.shadow.bias = -0.0003; L.shadow.radius = 1.4;
  Object.assign(L.shadow.camera, { left: -weite, right: weite, top: weite, bottom: -weite, near: 0.5, far: 30 });
  const H = new THREE.HemisphereLight(himmel, boden, hemi); scene.add(L, L.target, H);
  if (R) { const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: wand, side: THREE.BackSide }))); const p = (c, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.2), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; p(fenster, 16, 9, 2, 5, -12); p(fenster, 8, 6, -9, 9, 6); p(0xfff0d6, 6, 6, 9, 8, 6); const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(e, 0.02, 0.1, 60).texture; scene.environmentIntensity = umwelt; pm.dispose(); }
  return { sonne: L, hemi: H };
}
// Farbverlauf-Himmel fuer Fensterblicke
export function himmelkuppel(oben, mitte, unten, r = 400) {
  const d = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(oben) }, b: { value: new THREE.Color(mitte) }, c: { value: new THREE.Color(unten) } }, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; uniform vec3 a,b,c; void main(){ float h=normalize(p).y; vec3 k=mix(c,b,smoothstep(-.12,.14,h)); k=mix(k,a,smoothstep(.1,.55,h)); gl_FragColor=vec4(k,1.); }' }));
  d.userData.kind = 'noink'; d.renderOrder = -10; return d;
}
