// Der Pappkoenig der Folge "kippt": flache Pappfigur mit sichtbarer Wellpappkante, Stuetzlatte hinten, Glubschaugen mit losen Pupillen, Schnurrbart, Goldkrone, rotem Stoffumhang, auf einem Rollbrett.
// Ursprung = Boden unter der Mitte des Rollbretts, +z = Vorderseite, +y = oben. Hoehe rund 1,45 m. Alles folgt nur aus t.
import * as THREE from 'three';
import { Bau, tusche } from './aussen_basis.js';
import { canvasTex, newId } from './engine.js';
import { stoffeK } from './kippt_stoffe.js';
const V = THREE.Vector3, TAU = Math.PI * 2, INK = '#1a1016';
export const BRETT = 0.125, KOENIGHOCH = 1.46; // Oberkante Rollbrett, Gesamthoehe mit Krone
const DICK = 0.055, PAPPE = [0xd9a765, 0x9c6a34, 0xd9a765]; // drei Lagen: glatt, Welle, glatt

// Umriss (halb), x nach rechts, y ab Brett
const HALB = [[0.0, 0], [0.31, 0], [0.33, 0.03], [0.31, 0.2], [0.27, 0.42], [0.3, 0.52], [0.27, 0.62], [0.17, 0.67], [0.13, 0.69], [0.19, 0.73], [0.235, 0.82], [0.24, 0.91], [0.215, 1.0], [0.15, 1.07], [0.0, 1.09]];
const umriss = () => { const s = new THREE.Shape(), R = HALB.slice(1), L = HALB.slice(1, -1).reverse().map(([x, y]) => [-x, y]); s.moveTo(-0.31, 0); s.lineTo(...R[0]); s.splineThru([...R.slice(1), ...L].map((p) => new THREE.Vector2(...p))); return s; };
const MX = 0.36, MY = 1.12, PX = 1000; // Malflaeche
const malflaeche = (fn) => canvasTex(2 * MX * PX, MY * PX, (c, w, h) => { c.translate(w / 2, h); c.scale(PX, -PX); c.lineJoin = c.lineCap = 'round'; fn(c); });
const weg = (c, P, zu = true) => { c.beginPath(); P.forEach((p, i) => (i ? (p.length === 4 ? c.quadraticCurveTo(...p) : c.lineTo(...p)) : c.moveTo(...p))); if (zu) c.closePath(); };
const fl = (c, P, f, w = 0.012) => { weg(c, P); c.fillStyle = f; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
const ell = (c, x, y, a, b, f, w = 0.012, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fillStyle = f; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
function vorderseite(c) {
  c.fillStyle = '#2a50c0'; c.fillRect(-MX, 0, 2 * MX, MY); // koenigsblauer Rock
  c.fillStyle = '#3d68dc'; c.fillRect(-MX, 0, 0.2, 0.7); c.fillStyle = '#1f3c98'; c.fillRect(0.2, 0, 0.2, 0.7);
  fl(c, [[-0.075, 0], [0.075, 0], [0.055, 0.62], [-0.055, 0.62]], '#ffd23a'); for (const y of [0.12, 0.25, 0.38, 0.51]) ell(c, 0, y, 0.024, 0.024, '#e23a3a', 0.009);
  // Hermelinsaum unten
  c.fillStyle = '#fffaf0'; c.fillRect(-MX, 0, 2 * MX, 0.075); c.lineWidth = 0.012; c.strokeStyle = INK; weg(c, [[-MX, 0.075], [MX, 0.075]], false); c.stroke(); for (let i = -4; i <= 4; i++) ell(c, i * 0.075, 0.036 + (i % 2 ? 0.01 : 0), 0.009, 0.017, INK, 0);
  // gemalte Arme mit Handschuhen auf dem Bauch
  for (const s of [-1, 1]) { fl(c, [[s * 0.27, 0.56], [s * 0.35, 0.36, s * 0.17, 0.285], [s * 0.13, 0.35], [s * 0.21, 0.42, s * 0.19, 0.56]], '#3d68dc'); fl(c, [[s * 0.19, 0.27], [s * 0.15, 0.27], [s * 0.11, 0.35], [s * 0.15, 0.375]], '#ffd23a', 0.009); ell(c, s * 0.105, 0.305, 0.048, 0.042, '#fffaf0', 0.011); }
  // Hermelinkragen
  fl(c, [[-0.31, 0.56], [-0.2, 0.5, 0, 0.5], [0.2, 0.5, 0.31, 0.56], [0.28, 0.68, 0.12, 0.72], [-0.12, 0.72], [-0.28, 0.68, -0.31, 0.56]], '#fffaf0'); for (const [x, y] of [[-0.23, 0.58], [-0.15, 0.55], [-0.06, 0.53], [0.05, 0.535], [0.14, 0.555], [0.22, 0.585], [-0.1, 0.61], [0.11, 0.61], [0.0, 0.6]]) ell(c, x, y, 0.009, 0.02, INK, 0);
  // weisser Kopf mit roten Backen
  c.save(); weg(c, [[-MX, 0.7], [MX, 0.7], [MX, MY], [-MX, MY]]); c.clip(); c.fillStyle = '#fffaf5'; c.fillRect(-MX, 0.7, 2 * MX, 0.5); c.restore();
  for (const s of [-1, 1]) { ell(c, s * 0.155, 0.79, 0.042, 0.032, '#ff9a90', 0); }
  fl(c, [[-0.055, 0.745], [0, 0.73, 0.055, 0.745], [0.035, 0.705, 0, 0.705], [-0.035, 0.705, -0.055, 0.745]], '#a02038', 0.01);
  // dicke schwarze Aussenlinie
  c.lineWidth = 0.02; c.strokeStyle = INK; const P = umriss().getPoints(12); c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); c.stroke();
}
const rueckseite = (c) => { c.fillStyle = '#d2a062'; c.fillRect(-MX, 0, 2 * MX, MY); for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? 'rgba(120,76,30,.28)' : 'rgba(255,232,190,.2)'; c.fillRect(-MX, i * 0.019, 2 * MX, 0.008); } c.save(); c.scale(-1, 1); c.restore(); };
const schicht = (form, tex) => { const g = new THREE.ShapeGeometry(form, 12), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + MX) / (2 * MX), P.getY(i) / MY); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.16 })); m.userData.oid = newId(); m.castShadow = m.receiveShadow = true; return m; };
let TV = null, TR = null, TU = null;
export const pappstapel = (B, form, dick, p = [0, 0, 0]) => PAPPE.forEach((c, i) => B.geo('farbe', new THREE.ExtrudeGeometry(form, { depth: dick / 3, bevelEnabled: false, curveSegments: 12 }), { p: [p[0], p[1], p[2] - dick / 2 + (i * dick) / 3], c, id: 900 + i }));

export class Koenig {
  constructor(o) {
    const W = stoffeK(o); this.g = new THREE.Group(); this.kipp = new THREE.Group(); this.g.add(this.kipp); this.kipp.position.y = BRETT; TV = malflaeche(vorderseite); TR = malflaeche(rueckseite);
    // Rollbrett mit vier Lenkrollen
    const B = new Bau(W); B.kasten('kistenholz', [0.74, 0.04, 0.46], [0, BRETT - 0.02, 0], { c: 0xc07a3c }); for (const z of [-0.236, 0.236]) B.kasten('kistenholz', [0.74, 0.05, 0.012], [0, BRETT - 0.02, z], { c: 0x8a5226 }); this.g.add(B.fertig());
    this.rollen = []; for (const x of [-0.29, 0.29]) for (const z of [-0.16, 0.16]) { const q = new Bau(W); q.kasten('metall', [0.055, 0.03, 0.06], [0, 0.078, 0], { c: 0x9aa2b2 }); q.geo('farbe', new THREE.CylinderGeometry(0.043, 0.043, 0.034, 18).rotateX(Math.PI / 2), { p: [0, 0.043, 0], c: 0x2a2430 }); q.geo('farbe', new THREE.CylinderGeometry(0.022, 0.022, 0.04, 12).rotateX(Math.PI / 2), { p: [0, 0.043, 0], c: 0xff8a24 }); const g = q.fertig(); g.position.set(x, 0, z); this.g.add(g); this.rollen.push(g); }
    // Pappe: drei Lagen Kante, vorn bemalt, hinten Wellpappe, Stuetzlatte mit Schraege
    const P = new Bau(W), f = umriss(); pappstapel(P, f, DICK); P.kasten('kistenholz', [0.07, 0.98, 0.03], [0, 0.49, -DICK / 2 - 0.016], { c: 0xb87840 }); P.kasten('kistenholz', [0.42, 0.06, 0.028], [0, 0.6, -DICK / 2 - 0.015], { c: 0xa86a34 }); P.stange('kistenholz', 0.018, [0, 0.66, -DICK / 2 - 0.03], [0, 0.01, -0.21], { c: 0xb87840, n: 4 }); for (const s of [-1, 1]) P.kasten('kistenholz', [0.05, 0.05, 0.09], [s * 0.22, 0.025, -0.07], { c: 0xa86a34 }); this.kipp.add(P.fertig());
    const v = schicht(f, TV), h = schicht(f, TR); v.position.z = DICK / 2 + 0.001; h.position.z = -DICK / 2 - 0.001; h.rotation.y = 0; h.scale.x = 1; h.material.side = THREE.BackSide; this.kipp.add(v, h);
    // Schnurrbart: eigene, abstehende Pappe
    const S = new THREE.Shape(); S.moveTo(0, 0.02); S.bezierCurveTo(0.05, 0.05, 0.1, 0.03, 0.13, -0.005); S.bezierCurveTo(0.15, -0.03, 0.19, -0.02, 0.2, 0.03); S.bezierCurveTo(0.215, -0.05, 0.16, -0.085, 0.11, -0.07); S.bezierCurveTo(0.06, -0.06, 0.03, -0.045, 0, -0.03); S.bezierCurveTo(-0.03, -0.045, -0.06, -0.06, -0.11, -0.07); S.bezierCurveTo(-0.16, -0.085, -0.215, -0.05, -0.2, 0.03); S.bezierCurveTo(-0.19, -0.02, -0.15, -0.03, -0.13, -0.005); S.bezierCurveTo(-0.1, 0.03, -0.05, 0.05, 0, 0.02);
    this.bart = new THREE.Group(); const Q = new Bau(W); Q.geo('farbe', new THREE.ExtrudeGeometry(S, { depth: 0.03, bevelEnabled: false, curveSegments: 10 }), { c: 0x5a2f1a }); this.bart.add(Q.fertig()); this.bart.position.set(0, 0.8, DICK / 2 + 0.012); this.kipp.add(this.bart); const N = new Bau(W); N.geo('farbe', new THREE.SphereGeometry(0.036, 16, 12), { p: [0, 0.855, DICK / 2 + 0.03], s: [1, 1, 1], c: 0xff9a8a }); this.kipp.add(N.fertig());
    // Glubschaugen: gewoelbte weisse Knoepfe, schwarze Scheiben rutschen darin
    this.pup = []; for (const s of [-1, 1]) { const A = new Bau(W); A.geo('glanz', new THREE.CylinderGeometry(0.073, 0.073, 0.022, 28).rotateX(Math.PI / 2), { c: 0x241820 }); A.geo('glanz', new THREE.CylinderGeometry(0.064, 0.064, 0.03, 28).rotateX(Math.PI / 2), { c: 0xffffff }); const a = A.fertig(); a.position.set(s * 0.086, 0.925, DICK / 2 + 0.014); this.kipp.add(a); const Z = new Bau(W); Z.geo('glanz', new THREE.CylinderGeometry(0.032, 0.032, 0.012, 22).rotateX(Math.PI / 2), { c: 0x120a10 }); Z.geo('leucht', new THREE.CircleGeometry(0.009, 10), { p: [-0.011, 0.012, 0.007], c: 0xffffff, l: 1.1, tag: 0xffffff }); const z = Z.fertig(); a.add(z); z.position.z = 0.02; this.pup.push(z); }
    // Krone: goldene Zackenpappe
    const K = new THREE.Shape(); K.moveTo(-0.17, 0); K.lineTo(0.17, 0); K.lineTo(0.215, 0.2); K.lineTo(0.1, 0.105); K.lineTo(0, 0.24); K.lineTo(-0.1, 0.105); K.lineTo(-0.215, 0.2); K.lineTo(-0.17, 0); this.krone = new THREE.Group(); const C = new Bau(W); C.geo('metall', new THREE.ExtrudeGeometry(K, { depth: 0.035, bevelEnabled: false }), { p: [0, 0, -0.0175], c: 0xffc21a }); C.kasten('metall', [0.36, 0.05, 0.05], [0, 0.03, 0], { c: 0xffd95a }); for (const [x, y, c, r] of [[-0.215, 0.2, 0xe23a3a, 0.024], [0, 0.24, 0xe23a3a, 0.028], [0.215, 0.2, 0xe23a3a, 0.024], [-0.09, 0.03, 0x2aa8e8, 0.02], [0.09, 0.03, 0x2aa8e8, 0.02], [0, 0.03, 0xe23a3a, 0.024]]) C.geo('glanz', new THREE.SphereGeometry(r, 14, 10), { p: [x, y, y < 0.1 ? 0.022 : 0], c }); this.krone.add(C.fertig()); this.krone.position.set(0, 1.04, 0.02); this.kipp.add(this.krone);
    // Umhang: Stoffnetz, haengt an zwei Goldknoepfen, weht nach wind
    const nx = (this.nx = 18), ny = (this.ny = 16), g = new THREE.PlaneGeometry(1, 1, nx, ny); TU = canvasTex(512, 512, (c, w, hh) => { c.fillStyle = '#d3142a'; c.fillRect(0, 0, w, hh); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? 'rgba(110,0,20,.34)' : 'rgba(255,90,80,.22)'; c.fillRect((i + 0.2) * (w / 7), 0, w / 16, hh); } c.fillStyle = '#fffaf0'; c.fillRect(0, hh - 52, w, 52); c.fillStyle = INK; c.fillRect(0, hh - 58, w, 6); for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse((i + 0.5) * (w / 12), hh - 26 + (i % 2 ? 8 : -8), 7, 13, 0, 0, TAU); c.fill(); } });
    this.stoff = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: TU, roughness: 0.85, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: TU, emissiveIntensity: 0.1 })); this.stoff.castShadow = this.stoff.receiveShadow = true; this.stoff.frustumCulled = false; tusche(this.stoff, { weich: true }); g.setAttribute('kenn', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(newId()), 1)); this.kipp.add(this.stoff);
    const kn = new Bau(W); for (const s of [-1, 1]) kn.geo('metall', new THREE.SphereGeometry(0.036, 14, 10), { p: [s * 0.2, 0.655, 0.035], s: [1, 1, 0.6], c: 0xffd23a }); this.kipp.add(kn.fertig()); this.zeige({ t: 0 });
  }
  // rollweg: gerollte Strecke (m). wind: [x, y, z] im eigenen Raum, Staerke 0..1.4 (0 = haengt). kippt: [vor/zurueck, seitlich] rad des Pappschilds auf dem Brett. auge: [x, y] -1..1 Rutschen der Pupillen. krone: [x, y, drehung]
  zeige({ t, rollweg = 0, wind = [0, 0, -0.12], breite = 1, kippt = [0, 0], auge = [0, -0.6], krone = [0, 0, 0], lang = 0.86 }) {
    this.kipp.rotation.set(kippt[0], 0, kippt[1]); this.pup.forEach((p, i) => { const l = Math.hypot(...auge), k = l > 1 ? 1 / l : 1; p.position.set((auge[0] + (i ? 0.25 : -0.15) * Math.abs(auge[1])) * k * 0.029, auge[1] * k * 0.029, 0.02); }); this.krone.position.set(krone[0], 1.04 + krone[1], 0.02); this.krone.rotation.z = krone[2]; for (const r of this.rollen) r.children.forEach((c) => (c.rotation.z = 0)); void rollweg;
    const P = this.stoff.geometry.attributes.position, { nx, ny } = this, w = new V(...wind), st = Math.min(1.4, w.length()), wn = st > 1e-3 ? w.clone().normalize() : new V(0, 0, -1), q = new V();
    for (let i = 0; i <= nx; i++) { const u = (i / nx) * 2 - 1, p = new V(u * 0.215, 0.665 + 0.012 * Math.cos(u * 3), -DICK / 2 - 0.05 * (1 - u * u) - (Math.abs(u) > 0.9 ? -0.03 : 0.012)); for (let j = 0; j <= ny; j++) { const v = j / ny, k = Math.min(1, st) * Math.min(1, 0.45 + v * 1.4); if (j) { q.set(u * 0.26 * breite * (1 - 0.35 * k), -1, 0).normalize().lerp(new V(wn.x + u * 0.16 * breite * Math.abs(wn.z), wn.y + u * 0.42 * breite * Math.abs(wn.x), wn.z), k).normalize(); p.addScaledVector(q, lang / ny); } const f = (0.012 + 0.075 * k * v) * Math.sin(v * 7.5 - t * 11 + u * 2.2) + (1 - k) * 0.02 * v * Math.cos(u * 14), a = Math.abs(wn.z) > 0.6 ? [0.2, 1, 0.1] : [0.1, 0.45, 0.9], x = p.x + a[0] * f, y = p.y + a[1] * f * k, z = p.z + a[2] * f + (1 - k) * f - (1 - k) * 0.02 * Math.cos(u * 14) * v; P.setXYZ(j * (nx + 1) + i, x, Math.max(-BRETT + 0.01, y), k < 0.3 ? Math.min(z, -DICK / 2 - 0.045) : z); } }
    P.needsUpdate = true; this.stoff.geometry.computeVertexNormals(); return this;
  }
}
