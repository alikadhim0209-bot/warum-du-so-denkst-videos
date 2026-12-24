// Folge "tacho": Bausteine, die nur hier vorkommen (Motorblock, Armaturenbrett als Zeuge, Kiste, Faxbahn, Vogel ...)
import * as THREE from 'three';
import { mat, glow, mesh, newId, canvasTex, rng } from './engine.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS, variante } from './figur.js';
export const V = THREE.Vector3;
export const PI = Math.PI;
export const an = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a || 1e-6)));
export const sm = (t, a, b) => { const u = an(t, a, b); return u * u * (3 - 2 * u); };
export const raus = (t, a, b) => 1 - (1 - an(t, a, b)) ** 3;
export const rein = (t, a, b) => an(t, a, b) ** 3;
export const feder = (t, a, b) => { const u = an(t, a, b); return u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(11 * u) * (1 - u * u * u); };
export const mi = (a, b, u) => a + (b - a) * u;
export const huepf = (t, f = 1) => Math.abs(Math.sin(t * PI * f));

// ---------- Autos ----------
export const ROT = 0xe2142a;
export const FARBEN = [0x2f6fd8, 0x2fa35c, 0x8a4fc4, 0x23a9b4, 0xe8557e, 0xf0eef4];
const klar = { glasFront: 0.3, glasSeite: 0.35, glasHeck: 0.5 };
// Taxi, das umlackiert werden kann. neulack:1 im zeige() = verkaufsfertig
export const taxi = (o = {}) => new Fahrzeug('taxi', { farbe2: ROT, schild: 'GRANNY 1', ...klar, ...o });
export const LACK = { neulack: 1, dachschild: 0, geist: 0.3 };
export const kombi = (o = {}) => new Fahrzeug('kombi', { schild: 'QUIET 1', ...klar, ...o });

// ---------- Kasten- und Rohrhelfer ----------
const box = (b, h, t, f, p, o = {}) => mesh(new THREE.BoxGeometry(b, h, t), f.isMaterial ? f : mat(f, o.m), { p, ...o });
const zyl = (r1, r2, h, f, p, o = {}) => mesh(new THREE.CylinderGeometry(r1, r2, h, o.n || 20), f.isMaterial ? f : mat(f, o.m), { p, ...o });
export const rohr = (P, r, f, o = {}) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new V(...p))), 24, r, 8), f.isMaterial ? f : mat(f, o.m), o);
export { box, zyl };

// Motorblock, ca. 0.75 m breit, Ursprung unten Mitte, Riemenseite nach +z
export function motor() {
  const g = new THREE.Group(), k = new THREE.Group(), grau = mat(0x8d94a4, { roughness: 0.5, metalness: 0.25 }), dunkel = mat(0x4b5060, { roughness: 0.5, metalness: 0.2 }), chrom = mat(0xdfe5ee, { roughness: 0.2, metalness: 0.6 }), rot = mat(0xd8262e, { roughness: 0.45 }), gummi = mat(0x1c1c24, { roughness: 0.7 }), messing = mat(0xe2a63a, { roughness: 0.35, metalness: 0.4 });
  g.add(k);
  k.add(box(0.52, 0.13, 0.44, dunkel, [0, 0.075, 0]), box(0.62, 0.3, 0.56, grau, [0, 0.28, 0]));
  for (let i = -2; i <= 2; i++) k.add(box(0.03, 0.26, 0.6, grau, [i * 0.13, 0.28, 0]));
  // Zylinderkoepfe in V-Form mit roten Deckeln
  for (const s of [-1, 1]) { const q = new THREE.Group(); q.position.set(s * 0.17, 0.5, 0); q.rotation.z = -s * 0.5; q.add(box(0.24, 0.16, 0.56, grau, [0, 0, 0]), box(0.22, 0.09, 0.52, rot, [0, 0.12, 0])); for (let i = -2; i <= 2; i++) q.add(box(0.2, 0.02, 0.03, rot, [0, 0.172, i * 0.1])); for (let i = 0; i < 4; i++) { const z = -0.2 + i * 0.133; q.add(rohr([[s * 0.1, 0.0, z], [s * 0.2, 0.03, z], [s * 0.24, -0.08, z], [s * 0.2, -0.24, z * 0.7]], 0.026, messing)); } k.add(q); }
  // Luftfilter wie ein Topf obendrauf
  k.add(zyl(0.07, 0.09, 0.12, dunkel, [0, 0.62, -0.03]), zyl(0.2, 0.2, 0.09, chrom, [0, 0.72, -0.03], { n: 32 }), zyl(0.17, 0.2, 0.03, rot, [0, 0.78, -0.03], { n: 32 }), zyl(0.03, 0.03, 0.05, chrom, [0, 0.81, -0.03]));
  // Riemenscheiben und Luefter vorn
  const R = []; for (const [x, y, r, f] of [[0, 0.24, 0.13, 1], [-0.2, 0.42, 0.07, 1.8], [0.2, 0.42, 0.08, 1.6]]) { const p = new THREE.Group(); p.position.set(x, y, 0.33); p.add(zyl(r, r, 0.05, dunkel, [0, 0, 0], { r: [PI / 2, 0, 0], n: 28 }), zyl(r * 0.45, r * 0.45, 0.07, chrom, [0, 0, 0], { r: [PI / 2, 0, 0] })); for (let i = 0; i < 3; i++) p.add(box(r * 1.5, 0.025, 0.056, chrom, [0, 0, 0], { r: [0, 0, (i * PI) / 3] })); k.add(p); R.push([p, f]); }
  k.add(rohr([[-0.13, 0.22, 0.34], [-0.27, 0.42, 0.34], [-0.2, 0.495, 0.34], [0, 0.46, 0.34], [0.2, 0.505, 0.34], [0.28, 0.42, 0.34], [0.13, 0.22, 0.34], [0, 0.11, 0.34], [-0.13, 0.22, 0.34]], 0.014, gummi));
  // abgerissene Schlaeuche und Kabel
  const S = [[[0.26, 0.45, -0.2], [0.42, 0.58, -0.24], [0.52, 0.66, -0.1]], [[-0.26, 0.4, -0.2], [-0.44, 0.5, -0.22], [-0.52, 0.72, -0.3]], [[0.05, 0.56, -0.26], [0.13, 0.66, -0.4], [0.08, 0.5, -0.54]]].map((P, i) => { const h = new THREE.Group(); h.position.set(...P[0]); h.add(rohr(P.map((p) => p.map((v, j) => v - P[0][j])), [0.032, 0.028, 0.02][i], [gummi, mat(0x3a6fd0), messing][i])); k.add(h); return h; });
  k.add(rohr([[-0.1, 0.62, 0.1], [-0.2, 0.75, 0.16], [-0.3, 0.62, 0.12]], 0.012, 0xffc928), rohr([[0.1, 0.62, 0.1], [0.22, 0.74, 0.16], [0.32, 0.6, 0.1]], 0.012, 0xffc928));
  g.userData.zeige = (lauf = 0, t = 0) => { for (const [p, f] of R) p.rotation.z = -lauf * f * 9; k.rotation.set(0, 0, 0); S.forEach((h, i) => h.rotation.set(0.18 * Math.sin(t * 21 + i), 0, 0.22 * Math.sin(t * 17 + i * 2))); };
  g.scale.setScalar(1.12); return g;
}

// Vogel (flache Zeichnung, zur Kamera gedreht); fluegel 0..1
export function vogel() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 200; const x = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.5), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide })); m.userData.kind = 'figure';
  m.userData.zeige = (u, cam) => {
    x.clearRect(0, 0, 256, 200); x.lineWidth = 9; x.strokeStyle = '#15101a'; x.lineJoin = x.lineCap = 'round';
    const f = Math.sin(u * 6.283), form = (P, c) => { x.fillStyle = c; x.beginPath(); P.forEach(([a, b], i) => (i ? x.quadraticCurveTo(...P[i - 1].slice(2), a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); x.stroke(); };
    form([[40, 96, 10, 70], [20, 120, 44, 128], [66, 116]], '#3d74c8'); // Schwanz
    x.fillStyle = '#4f93ea'; x.beginPath(); x.ellipse(120, 112, 66, 40, -0.1, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#eef5ff'; x.beginPath(); x.ellipse(128, 126, 40, 20, -0.1, 0, 7); x.fill();
    x.fillStyle = '#4f93ea'; x.beginPath(); x.arc(190, 88, 32, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#ffab2e'; x.beginPath(); x.moveTo(218, 80); x.lineTo(250, 92); x.lineTo(218, 102); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(198, 82, 11, 0, 7); x.fill(); x.fillStyle = '#15101a'; x.beginPath(); x.arc(200, 83, 6, 0, 7); x.fill();
    const y = 104 - f * 78; form([[84, 104, 74, y], [104, y - (f > 0 ? 8 : -8), 140, y], [146, 104]], '#2f63b8'); tx.needsUpdate = true; if (cam) m.quaternion.copy(cam.quaternion);
  }; m.userData.zeige(0); return m;
}
// Netze des linken Aussenspiegels (zum Abfallenlassen)
export function spiegelnetze(a, name = 'spiegelL') { const p = a.punkt(name), L = [], b = new THREE.Box3(); for (const m of p.parent.children) if (m.isMesh) { m.geometry.computeBoundingBox(); b.copy(m.geometry.boundingBox); if (b.getCenter(new V()).distanceTo(p.position) < 0.32 && b.getSize(new V()).length() < 0.55) L.push(m); } return L; }
// Aufschrift neu malen: nur die ersten n Buchstaben, Lage wie im ganzen Wort
export function wort(a, s, n, f = '#15151d') { const alt = a.folien[1].m.map.image, w = alt.width, h = alt.height; return canvasTex(w, h, (c) => { c.font = `900 ${h * 0.98}px "Libre Franklin"`; c.fillStyle = f; c.textAlign = 'center'; c.textBaseline = 'middle'; const g = c.measureText(s).width, q = Math.min(1, (w * 0.97) / g); c.fillText(s, w / 2, h * 0.54, w * 0.97); if (n < s.length) { const x = w / 2 - (g * q) / 2 + c.measureText(s.slice(0, n)).width * q - 4; c.clearRect(x, 0, w - x, h); } }); }
// Nasse Farbe mit dem abgerissenen Buchstaben, klebt an der Hand (Einheit cm, y nach unten)
export function klebt(c, z) { const s = Math.sin(z.t * 22) * 1.5, I = [[-13, -8], [13, -8], [13, 0], [5, 0], [5, 24], [13, 24], [13, 32], [-13, 32], [-13, 24], [-5, 24], [-5, 0], [-13, 0]], weg = () => { c.beginPath(); I.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }; c.save(); c.rotate(0.04 * s); c.lineJoin = c.lineCap = 'round'; for (const [w, f] of [[13, '#15101a'], [9, '#ff2a3a']]) { c.lineWidth = w; c.strokeStyle = f; weg(); c.stroke(); for (const [x, l] of [[-9, 13], [2, 8 + s], [10, 17 - s]]) { c.lineWidth = w * 0.62; c.beginPath(); c.moveTo(x, 32); c.lineTo(x, 34 + l); c.stroke(); } } c.fillStyle = '#1a0a12'; weg(); c.fill(); c.restore(); }
klebt.raum = 62;
export const VERTEILT = rng(7);
export { THREE, mat, glow, mesh, newId, canvasTex, rng, Figur, LOOKS, variante, Fahrzeug };
// Tafel, deren Bild je Bild neu gemalt werden darf: t.male(schluessel, ...angaben)  (malt nur, wenn sich der Schluessel aendert)
export function tafelDyn(w, h, px, fn, o = {}) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round((px * h) / w); const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: o.leucht ?? 0.12, transparent: !!o.klar, side: o.beide ? THREE.DoubleSide : THREE.FrontSide }));
  m.receiveShadow = true; let alt; m.male = (k, ...a) => { if (k === alt) return; alt = k; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); fn(c, cv.width, cv.height, ...a); tx.needsUpdate = true; }; return m;
}
export const schrift = (c, s, x, y, g, f = '#1a1522', max, a = 'center') => { c.font = `900 ${g}px "Libre Franklin"`; c.fillStyle = f; c.textAlign = a; c.textBaseline = 'middle'; c.fillText(s, x, y, max); };
// Motor als Verbrecherfoto (von vorn und von der Seite), Zeichnung in beliebiger Einheit
export function motorbild(c, w, h) {
  c.save(); c.scale(w / 100, h / 74); c.fillStyle = '#c9d2e0'; c.fillRect(0, 0, 100, 74); c.lineWidth = 0.7; c.strokeStyle = '#8b97ad'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 8 + i * 9); c.lineTo(100, 8 + i * 9); c.stroke(); }
  c.lineWidth = 1.7; c.strokeStyle = '#15101a'; c.lineJoin = 'round'; const k = (x, y, b, q, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, b, q, 1.4); c.fill(); c.stroke(); }, o = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); };
  const auge = (x, y) => { o(x, y, 3, '#fff'); c.fillStyle = '#15101a'; c.beginPath(); c.arc(x, y + 0.8, 1.2, 0, 7); c.fill(); };
  k(12, 28, 30, 22, '#8d94a4'); k(9, 19, 14, 9, '#d8262e'); k(31, 19, 14, 9, '#d8262e'); k(19, 9, 16, 8, '#e3e8f0'); o(27, 42, 6.5, '#4b5060'); o(27, 42, 2.4, '#dfe5ee'); auge(20, 33); auge(34, 33);
  k(58, 28, 32, 22, '#8d94a4'); k(56, 19, 36, 8, '#d8262e'); k(66, 9, 16, 8, '#e3e8f0'); for (let i = 0; i < 4; i++) k(60 + i * 7.5, 32, 4, 13, '#e2a63a'); o(56, 42, 3.4, '#4b5060');
  c.fillStyle = '#15101a'; c.fillRect(12, 54, 76, 16); schrift(c, 'LEFT IN ROAD', 50, 62.6, 10.5, '#fff', 70); c.restore();
}
// Heiligenschein
export function schein(r = 0.24) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.026, 12, 48), glow(0xffe14a, 1.6)); m.rotation.x = PI / 2 - 0.25; return m; }

// Riesige Farbrolle (Einheit cm, Ursprung = Faust); farbe als Funktion je Bild
export const rolle = (farbe, breit = 74) => { const f = (c, z) => { const L = (P, w, s) => { c.lineWidth = w; c.strokeStyle = s; c.lineCap = c.lineJoin = 'round'; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }, b = breit / 2;
  L([[0, 14], [0, -30], [b + 7, -38], [b + 7, -58], [b - 2, -58]], 7.5, '#15101a'); L([[0, 14], [0, -30], [b + 7, -38], [b + 7, -58], [b - 2, -58]], 3.4, '#cdd4e0'); L([[0, 14], [0, -14]], 9, '#15101a'); L([[0, 14], [0, -14]], 5, '#ffc21a');
  c.fillStyle = farbe; c.lineWidth = 3; c.strokeStyle = '#15101a'; c.beginPath(); c.roundRect(-b, -72, breit, 28, 7); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { const x = -b + 10 + i * (breit - 20) / 3, l = 6 + 9 * Math.abs(Math.sin(i * 2.3 + z.t * 7)); L([[x, -46], [x, -44 + l]], 7.5, '#15101a'); L([[x, -48], [x, -44 + l]], 3.6, farbe); } L([[-b + 8, -65], [b - 12, -65]], 3, 'rgba(255,255,255,.6)'); }; f.raum = 100; return f; };
// Versandkiste, deren Waende vom Boden hochklappen. Mitte = Ursprung, lang l (x), breit b (z), hoch h. zeige([vorn(+x), hinten(-x), links(-z), rechts(+z), deckel]) je 0..1
export function kiste({ l = 5.2, b = 2.5, h = 1.75, vorn = [], seite = [] } = {}) {
  const g = new THREE.Group(), bretter = (w, H, Z) => canvasTex(1024, Math.round((1024 * H) / w), (c, W, hh) => { const n = Math.round(H / 0.29), q = hh / n; for (let i = 0; i < n; i++) { c.fillStyle = ['#d9a45e', '#cf9750', '#dfae6b'][i % 3]; c.fillRect(0, i * q, W, q); c.strokeStyle = 'rgba(110,66,24,.55)'; c.lineWidth = 3; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0, (i + 0.25 + k * 0.25) * q); c.bezierCurveTo(W * 0.3, (i + 0.15 + k * 0.28) * q, W * 0.6, (i + 0.4 + k * 0.2) * q, W, (i + 0.25 + k * 0.25) * q); c.stroke(); } c.fillStyle = '#5a3416'; c.fillRect(0, i * q - 4, W, 8); }
    c.fillStyle = '#b87f3c'; for (const x of [0, W - 74]) { c.fillRect(x, 0, 74, hh); c.strokeStyle = '#5a3416'; c.lineWidth = 7; c.strokeRect(x, 0, 74, hh); } Z.forEach(([s, y, gr], i) => { c.save(); c.translate(W / 2, hh * y); c.rotate(i % 2 ? -0.02 : 0.015); schrift(c, s, 0, 0, gr, '#2a1408', W - 190); c.restore(); }); });
  const wand = (w, Z, p, ry) => { const tb = bretter(w, h, Z), a = new THREE.Group(), k = new THREE.Group(), m = mesh(new THREE.BoxGeometry(w, h, 0.05), new THREE.MeshStandardMaterial({ map: tb, roughness: 0.8, emissive: 0xffffff, emissiveMap: tb, emissiveIntensity: 0.42 }), { p: [0, h / 2, 0] }); a.position.set(...p); a.rotation.y = ry; k.add(m); a.add(k); g.add(a); return k; };
  const W = [wand(b, vorn, [l / 2, 0.03, 0], PI / 2), wand(b, vorn, [-l / 2, 0.03, 0], -PI / 2), wand(l, seite, [0, 0.03, -b / 2], PI), wand(l, seite, [0, 0.03, b / 2], 0)], D = mesh(new THREE.BoxGeometry(l + 0.06, 0.06, b + 0.06), new THREE.MeshStandardMaterial({ map: bretter(l, b, []), roughness: 0.8 })); g.add(D);
  g.userData.zeige = (u) => { W.forEach((k, i) => { k.visible = u[i] > 0; k.rotation.x = (1 - u[i]) * 1.5; }); D.visible = u[4] > 0; D.position.y = h + 0.06 + (1 - u[4]) * 6; }; return g;
}
// Faxbahn: Papierstreifen entlang einer Kurve im Raum. Punkte [[x,y,z],...], breit in m, bild = Textur (laeuft mit). zeige(u) legt die ersten u Anteile aus
export function bahn(P, breit, tx, { n = 160, quer = null, um = false } = {}) {
  const k = new THREE.CatmullRomCurve3(P.map((p) => new V(...p)), false, 'centripetal'), L = k.getLength(), Q = k.getSpacedPoints(n), pos = [], uv = [], I = [];
  Q.forEach((q, i) => { const d = Q[Math.min(n, i + 1)].clone().sub(Q[Math.max(0, i - 1)]); let s = quer ? new V(...quer) : new V(-d.z, 0, d.x); s.normalize().multiplyScalar(breit / 2); pos.push(q.x - s.x, q.y - s.y, q.z - s.z, q.x + s.x, q.y + s.y, q.z + s.z); const v = ((um ? 1 : -1) * (i / n) * L) / (breit * 3); uv.push(...(um ? [0, v, 1, v] : [1, v, 0, v])); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.16 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.zeige = (u) => { g.setDrawRange(0, Math.floor(Math.min(1, Math.max(0, u)) * n) * 6); }; m.kurve = k; return m;
}
export const faxtextur = () => canvasTex(512, 1536, (c) => { const R = rng(5); c.fillStyle = '#fdfbf2'; c.fillRect(0, 0, 512, 1536); c.fillStyle = 'rgba(126,190,150,.22)'; for (let i = 0; i < 12; i += 2) c.fillRect(0, i * 128, 512, 128); for (let i = 0; i < 24; i++) { const y = 34 + i * 64; schrift(c, ['INSPECTION', 'PICKUP', 'AIRPORT', 'AIRPORT'][Math.floor(R() * 4)], 34, y, 38, '#2b2838', 260, 'left'); schrift(c, (12 + Math.floor(R() * 299)) + ',' + String(Math.floor(R() * 999)).padStart(3, '0'), 478, y, 38, '#2b2838', 200, 'right'); } c.strokeStyle = '#d8162a'; c.lineWidth = 13; for (const y of [420, 1190]) { c.fillStyle = 'rgba(253,251,242,.92)'; c.fillRect(110, y - 64, 292, 128); c.beginPath(); c.ellipse(256, y, 172, 84, -0.06, 0.2, 6.6); c.stroke(); schrift(c, 'TAXI', 256, y + 4, 118, '#d8162a', 280); } });

// Punkt auf dem Blech von oben getroffen (Wagenkoordinaten x vorn, z rechts), Ergebnis in Weltkoordinaten
export function blechpunkt(a, x, z) {
  a.g.updateMatrixWorld(true); const p = a.g.localToWorld(new V(x, 2.6, z)), q = new THREE.Raycaster(p, new V(0, -1, 0)), L = []; a.g.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && !m.material.transparent) L.push(m); });
  const h = q.intersectObjects(L, false).find((i) => i.point.y < 1.3); return h ? h.point : a.g.localToWorld(new V(x, 0.92, z));
}

// Lippenabdruck aufs Blech legen (Tafel m als Kind der Haube hb) und in Blickrichtung strecken, damit man den Mund auch flach von vorn erkennt. von = Kamerapunkt
export function lippen(m, hb, a, X, Z, von, breit = 1, lang = 2.2) {
  hb.add(m); a.g.updateMatrixWorld(true); hb.updateWorldMatrix(true, false); const q = blechpunkt(a, X, Z), d = q.clone().sub(new V(...von)).setY(0).normalize(), l = a.g.worldToLocal(q.clone().add(d)).sub(a.g.worldToLocal(q.clone()));
  const hoch = blechpunkt(a, X + 0.22 * l.x, Z + 0.22 * l.z).sub(q).normalize(), re = blechpunkt(a, X - 0.18 * l.z, Z + 0.18 * l.x).sub(q), n = re.cross(hoch).normalize(), r = hoch.clone().cross(n);
  hb.matrixWorld.clone().invert().multiply(new THREE.Matrix4().makeBasis(r.multiplyScalar(breit), hoch.multiplyScalar(lang), n).setPosition(q.clone().addScaledVector(n, 0.022))).decompose(m.position, m.quaternion, m.scale); return q;
}
