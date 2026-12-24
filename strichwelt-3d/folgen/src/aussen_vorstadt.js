// Vorstadt: gerade Wohnstrasse laengs x mit neun Holzhaeusern. Fahrtrichtung +x, rechte Fahrbahn z=+2. Vorgaerten bei |z| 7.8..16.
import * as THREE from 'three';
import { newId, rng, clamp, lerp, canvasTex } from './engine.js';
import { haus, einfahrt, blumen, TOR, TUER } from './aussen_haus.js';
import { hecke } from './aussen_natur.js';
import { Ort, V, Bau, tafel, Ding, vielfach, tusche, kegel, lichtflecken, scheine, nebel, laterne, tonne, briefkasten, zwerg, schildmast, ampel, stoppschild } from './aussen_basis.js';
import { wurf } from './aussen_bau.js';

export const klon = (g) => { const n = new THREE.Group(); n.position.copy(g.position); n.rotation.copy(g.rotation); n.scale.copy(g.scale); for (const c of g.children) if (c.isMesh) { const m = new THREE.Mesh(c.geometry, c.material); m.position.copy(c.position); m.rotation.copy(c.rotation); m.scale.copy(c.scale); m.castShadow = c.castShadow; m.receiveShadow = c.receiveShadow; m.userData = c.userData; n.add(m); } else n.add(klon(c)); return n; };
export const SONNE = { tag: [-12, 17, -15], mittag: [-12, 17, -15], nachmittag: [-16, 11, -11], sonnenuntergang: [-17, 8, -11], nacht: [-13, 15, -11], regen: [-8, 18, -10], regenmorgen: [-8, 18, -10], regennacht: [-9, 16, -11], morgen: [-15, 9, -11] };
const VAR = [ // neun Varianten: Wand, Dach, Laeden, Tuer, Stockwerke
  { wand: 0xfaf9f7, dachc: 0x8d8488, laden: 0x2c4a62, tuerc: 0xb8362e, stock: 1 },
  { wand: 0xf6f1e4, dachc: 0x7c6a68, laden: 0x5a3a34, tuerc: 0x2f6f4a, stock: 2, spiegel: true },
  { wand: 0xe6eef4, dachc: 0x6d7484, laden: 0x33506e, tuerc: 0xe0b23a, stock: 2 },
  { wand: 0xfbfaf8, dachc: 0x8f7c74, laden: 0x3d5a46, tuerc: 0x2a6a9a, stock: 1, gaube: true },
  { wand: 0xf7f6f4, dachc: 0xbfb3b0, laden: 0x33463f, tuerc: 0x1f7f93, stock: 2 }, // Haupthaus wie im Original
  { wand: 0xf3efe6, dachc: 0x6a5f66, laden: 0x2f3a4a, tuerc: 0xd2622e, stock: 1, spiegel: true },
  { wand: 0xf9f8f2, dachc: 0x85706c, laden: 0x6b2f34, tuerc: 0x7a3a8a, stock: 2 },
  { wand: 0xe9f0e6, dachc: 0x77706c, laden: 0x3f5f45, tuerc: 0xc7a23a, stock: 1, spiegel: true },
  { wand: 0xf5f3ee, dachc: 0x7a6e70, laden: 0x4a4038, tuerc: 0x6a4a34, stock: 1 }, // kleines letztes Haus des Ruhigen
];
export const ZH = 16, ZG = 7.8;
const RP2 = (i) => ((i * 37) % 7) * 0.02 - 0.06;

export function sprenger(W) { const B = new Bau(W); B.kasten('farbe', [0.42, 0.05, 0.2], [0, 0.03, 0], { c: 0x1f8a5a }); B.kasten('farbe', [0.36, 0.05, 0.1], [0, 0.07, 0], { c: 0xf2d25a }); B.geo('farbe', new THREE.TorusGeometry(0.2, 0.014, 6, 16, Math.PI), { p: [0, 0.07, 0], c: 0x2f5fd0 }); B.kasten('farbe', [0.07, 0.08, 0.2], [-0.2, 0.06, 0], { c: 0x1f8a5a }); B.kasten('farbe', [0.07, 0.08, 0.2], [0.2, 0.06, 0], { c: 0x1f8a5a }); return B.fertig(); }

// Riesenschild mit Gluehbirnen: licht(u) laesst u*alle Birnen leuchten, kipp(u) legt es nach hinten um
export function birnenschild(W, zahl = '20', b = 6.4, h = 8.2, fuss = 1.6) {
  const g = new THREE.Group(), dreh = new THREE.Group(), B = new Bau(W); B.kasten('farbe', [b, h, 0.3], [0, fuss + h / 2, -0.18], { c: 0xf2f2ee }); B.kasten('farbe', [b + 0.3, 0.24, 0.4], [0, fuss + h + 0.05, -0.18], { c: 0xc8ccd2 }); B.kasten('farbe', [b + 0.3, 0.24, 0.4], [0, fuss - 0.05, -0.18], { c: 0xc8ccd2 }); for (const s of [-1, 1]) { B.kasten('farbe', [0.24, h + 0.3, 0.4], [s * (b / 2 + 0.05), fuss + h / 2, -0.18], { c: 0xc8ccd2 }); B.kasten('farbe', [0.34, fuss + 0.6, 0.34], [s * b * 0.34, (fuss + 0.6) / 2, -0.3], { c: 0x8a5a36 }); B.stange('farbe', 0.11, [s * b * 0.34, 0, -2.6], [s * b * 0.34, fuss + h * 0.55, -0.4], { c: 0x8a5a36 }); }
  B.fertig({ ziel: dreh }); const T = tafel(b - 0.3, h - 0.3, (c, w, H) => { c.fillStyle = '#fbfbf6'; c.fillRect(0, 0, w, H); c.strokeStyle = '#15161c'; c.lineWidth = w * 0.022; c.beginPath(); c.roundRect(w * 0.035, w * 0.035, w * 0.93, H - w * 0.07, w * 0.05); c.stroke(); c.fillStyle = '#15161c'; c.textAlign = 'center'; c.font = `900 ${w * 0.17}px "Libre Franklin"`; c.fillText('SPEED', w / 2, H * 0.17); c.fillText('LIMIT', w / 2, H * 0.3); c.font = `900 ${w * 0.72}px "Libre Franklin"`; c.fillText(zahl, w / 2, H * 0.86); }, { px: 150, radius: 0 }); T.position.set(0, fuss + h / 2, -0.02); dreh.add(T);
  const P = [], nx = 13, ny = 17; for (let i = 0; i < nx; i++) for (const y of [0, ny - 1]) P.push([i / (nx - 1), y / (ny - 1)]); for (let j = 1; j < ny - 1; j++) for (const x of [0, 1]) P.push([x, j / (ny - 1)]); P.sort((a, q) => Math.atan2(a[1] - 0.5, a[0] - 0.5) - Math.atan2(q[1] - 0.5, q[0] - 0.5));
  const I = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshBasicMaterial(), P.length), M = new THREE.Matrix4(), c = new THREE.Color(); P.forEach(([x, y], i) => { I.setMatrixAt(i, M.setPosition((x - 0.5) * (b - 0.02), fuss + y * (h - 0.02) + 0.01, 0.1)); I.setColorAt(i, c.set(0xffffff)); }); tusche(I, { instanzen: false, weich: true }); I.geometry.setAttribute('kenn', new THREE.BufferAttribute(new Float32Array(I.geometry.attributes.position.count).fill(newId()), 1)); I.frustumCulled = false; dreh.add(I);
  const hof = scheine(P.map(([x, y]) => [(x - 0.5) * b, fuss + y * h, 0.16, 0.5]), { farbe: 0xffc860, k: 0.55 }); dreh.add(hof); g.add(dreh); g.userData = { licht: (u, t = 0) => { P.forEach((p, i) => { const an = i / P.length < u, bl = 0.72 + 0.28 * Math.sin(t * 9 + i * 2.1); I.setColorAt(i, an ? c.set(0xffd98a).multiplyScalar(2.4 * bl) : c.set(0x8f8a7c)); }); I.instanceColor.needsUpdate = true; hof.userData.staerke(u >= 0.999 ? 1 : u * 0.6); }, kipp: (u) => { const q = clamp(u); dreh.rotation.x = -1.5 * q * q; } }; g.userData.licht(0); return g;
}
export function temposchild(W, zahl = '20') { const T = tafel(0.62, 0.78, [['SPEED', 0.7], ['LIMIT', 0.7], [String(zahl), 1.6]], { rand: '#15161c', grund: '#fcfcf8', radius: 0.05 }); T.position.set(0, 2.05, 0.012); return schildmast(W, 2.5, T, { r: 0.032 }); }
// Bremsschwelle quer ueber die Strasse (Breite b in z), flacher Kissenquerschnitt, gelbe Schraegstreifen
let STREIF;
export function schwelle(W, b = 7.9, w = 1.9, h = 0.11) {
  const nx = 18, P = [], U = [], pr = (u) => h * Math.pow(Math.sin(Math.PI * clamp(u)), 0.9); STREIF ??= (() => { const t = canvasTex(512, 512, (c) => { c.fillStyle = '#8d8a90'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#ffc21c'; for (let k = -2; k < 3; k++) { const y = k * 256; c.beginPath(); c.moveTo(46, y + 210); c.lineTo(256, y); c.lineTo(466, y + 210); c.lineTo(466, y + 338); c.lineTo(256, y + 128); c.lineTo(46, y + 338); c.fill(); } const R = rng(8); for (let i = 0; i < 9000; i++) { const v = R() < 0.6; c.fillStyle = v ? 'rgba(40,34,48,.2)' : 'rgba(255,255,255,.16)'; c.fillRect(R() * 512, R() * 512, 2 + R() * 3, 2 + R() * 3); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, envMapIntensity: 0.4 }); })();
  for (let i = 0; i < nx; i++) { const u0 = i / nx, u1 = (i + 1) / nx, q = (u, z) => { P.push((u - 0.5) * w, pr(u) + 0.004, z); U.push(u, z / 1.3); }; q(u0, -b / 2); q(u0, b / 2); q(u1, b / 2); q(u0, -b / 2); q(u1, b / 2); q(u1, -b / 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) { const u = P[i * 3] / w + 0.5, d = (pr(u + 0.01) - pr(u - 0.01)) / (0.02 * w), l = Math.hypot(d, 1); N.setXYZ(i, -d / l, 1 / l, 0); }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('kenn', new THREE.BufferAttribute(new Float32Array(N.count).fill(newId()), 1)); const m = tusche(new THREE.Mesh(g, STREIF)); m.receiveShadow = true; const G = new THREE.Group(); G.add(m); return G;
}
export function verkaufsstand(W, titel = "DALE'S MAILBOXES") { const B = new Bau(W); B.kasten('farbe', [2.6, 0.95, 0.8], [0, 0.48, 0], { c: 0xb9773e }); for (let i = 1; i < 7; i++) B.kasten('farbe', [2.62, 0.012, 0.82], [0, i * 0.135, 0], { c: 0x7c4a22, id: 0 }); B.kasten('farbe', [2.8, 0.07, 0.95], [0, 0.98, 0], { c: 0xd79a58 }); for (const x of [-1.3, 1.3]) for (const z of [-0.4, 0.4]) B.kasten('farbe', [0.08, 2.5, 0.08], [x, 1.25, z], { c: 0x8a5a30 }); B.in({ p: [0, 2.55, 0.05], r: [0.28, 0, 0] }, () => { for (let i = 0; i < 10; i++) B.kasten('farbe', [0.3, 0.05, 1.5], [-1.35 + i * 0.3, 0, 0], { c: i % 2 ? 0xffffff : 0xe03a2e, id: 0 }); for (let i = 0; i < 10; i++) B.geo('farbe', new THREE.CylinderGeometry(0.15, 0.15, 0.04, 12, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2), { p: [-1.35 + i * 0.3, -0.02, 0.75], c: i % 2 ? 0xffffff : 0xe03a2e }); }); const g = B.fertig(), T = tafel(2.7, 0.5, [[titel, 1]], { grund: '#fff6d8', farbe: '#c22a1e', rand: '#c22a1e', radius: 0.03 }); T.position.set(0, 3.05, 0.1); g.add(T); for (let i = 0; i < 4; i++) { const k = briefkasten(W, { c: [0xf4f4f0, 0x3f7fc0, 0xe0483a, 0xf2c43a][i] }).kasten; k.position.set(-0.95 + i * 0.63, 1.02, 0.05); g.add(k); } return g; }

export function vorstadt(R, o = {}) {
  const { stimmung = 'tag', seiten = 'beide', kreuzung = true, stopp = false, zaun = true, schatten = 26, sonne = SONNE[stimmung] || SONNE.tag, detail = 4, hof = false, ...rest } = o;
  const O = new Ort(R, { stimmung, sonne, schatten, ...rest }), { B, F, W, K, nacht, nass, dunkel } = O, Z = rng(41), P = O.punkte, L = 250, baum = [], rasen = [];
  // Hausplaetze: [x, seite(+1/-1), variante|null]
  const PL = []; if (seiten === 'beide') { for (let i = 0; i < 9; i++) PL.push([(i - 4) * 12, i % 2 ? -1 : 1, i]); for (const x of [72, 96, 120, -96, -120]) PL.push([x, 1, null]); for (const x of [60, 84, 108, -84, -108]) PL.push([x, -1, null]); } else { for (let i = 0; i < 9; i++) PL.push([(i - 4) * 22, 1, i]); for (const x of [110, 132, -132]) PL.push([x, 1, null]); for (let x = -11 - 66; x < 130; x += 24) if (x > -58 || x < -90) PL.push([x, -1, null]); }
  const XK = seiten === 'beide' ? -68 : -104; P.kreuzung = new V(XK, 0, 0);
  // ---- Strasse ----
  B.boden('asphalt', 2 * L, 8.8, [0, 0, 0], { c: nass ? 0x6a7080 : 0xe6e2e0 });
  if (kreuzung) B.boden('asphalt', 8, 240, [XK, 0.004, 0], { c: nass ? 0x6a7080 : 0xe6e2e0 });
  const luecken = { 1: [], '-1': [] };
  for (const [x, s, v] of PL) { const q = v !== null ? VAR[v] : VAR[Math.abs(Math.round(x)) % 9], spg = !!q.spiegel, tx = x + (s > 0 ? -1 : 1) * (spg ? -1 : 1) * TOR.x; luecken[s].push([tx - TOR.b / 2 - 0.25, tx + TOR.b / 2 + 0.25]); }
  if (kreuzung) for (const s of [1, -1]) luecken[s].push([XK - 4.4, XK + 4.4]);
  const stuecke = (s, x0 = -L, x1 = L) => { const G = [...luecken[s]].sort((a, b) => a[0] - b[0]), A = []; let u = x0; for (const [a, b] of G) { if (a > u) A.push([u, a]); u = Math.max(u, b); } if (u < x1) A.push([u, x1]); return A; };
  const be = nass ? 0xb9c0c8 : 0xf8f0e6, bord = nass ? 0xa9b0b8 : 0xdedad6;
  for (const s of [1, -1]) {
    B.boden('wiese', 2 * L, 90, [0, -0.012, s * 53.2], { c: nass ? 0x4a7f4c : nacht ? 0x5f9a4c : 0x9cc258 });
    for (const [a, b] of stuecke(s)) {
      B.kasten('beton', [b - a, 0.2, 0.2], [(a + b) / 2, 0.02, s * 4.1], { c: bord }); // Bordstein
      B.boden('wiese', b - a, 2.0, [(a + b) / 2, 0.05, s * 5.2], { c: nass ? 0x3f7a3c : 0x62a636 });
      B.boden('wiese', b - a, ZH - ZG + 12, [(a + b) / 2, 0.045, s * (ZG + (ZH - ZG + 12) / 2)], { c: nass ? 0x457d42 : 0x86c044 });
      if (a > -130 && b < 140) { rasen.push({ x0: a, x1: b, z0: Math.min(s * 4.22, s * 6.2), z1: Math.max(s * 4.22, s * 6.2), y: 0.05 }); }
    }
    B.boden('beton', 2 * L, 1.6, [0, 0.062, s * 7.0], { c: be }); const fid = newId(); for (let x = -150; x < 150; x += 1.6) F.boden('farbe', 0.022, 1.6, [x, 0.068, s * 7.0], { c: 0x5a5264, id: fid }); for (const z of [6.2, 7.8]) F.boden('farbe', 2 * L, 0.02, [0, 0.068, s * z], { c: 0x5a5264, id: fid });
    if (kreuzung) B.boden('asphalt', 8, 3.8, [XK, 0.07, s * 6], { c: nass ? 0x6a7080 : 0xe6e2e0 });
  }
  { const T = new Bau(W); for (let i = 0; i < 26; i++) { const x = -120 + i * 9.7 + Z() * 4, z = (Z() - 0.5) * 6.4; T.boden('asphalt', 1.2 + Z() * 2.4, 0.5 + Z() * 1.4, [x, 0.006, z], { c: nass ? 0x565c6a : 0xd0ccca }); } for (const x of [-41, -7, 27, 61]) { T.geo('farbe', new THREE.CircleGeometry(0.36, 24).rotateX(-Math.PI / 2), { p: [x, 0.012, -1.1], c: 0x6d6a72 }); T.geo('farbe', new THREE.RingGeometry(0.3, 0.33, 24).rotateX(-Math.PI / 2), { p: [x, 0.014, -1.1], c: 0x3f3c46 }); } O.dazu(T.fertig({ schatten: false, linie: false })); } // Flicken, Kanaldeckel
  // ---- Haeuser ----
  P.haeuser = []; P.briefkaesten = []; P.zwerge = []; P.tonnen = []; const flecken = [], schein = [], kegelL = [], belegt = { 1: [], '-1': [] };
  const tBau = [tonne(W, 0x3f7a4a), tonne(W, 0x6b7280), tonne(W, 0x3a6ea0)], zBau = [zwerg(W), zwerg(W, 0x2f8f4a, 0xc2452e), zwerg(W, 0x2f66c0, 0xd8a02a)];
  PL.forEach(([x, s, v], idx) => {
    const q = VAR[v ?? Math.abs(Math.round(x)) % 9], H = haus(B, { ...q, p: [x, 0, s * ZH], r: s > 0 ? Math.PI : 0, vorgarten: ZH - 4.1, licht: nacht || dunkel ? 1 : 0, nacht: nacht || dunkel, seed: idx + 1, nummer: v !== null ? 10 + v * (v % 2 ? 3 : 2) + (v === 4 ? 6 : 0) : null, einfach: v === null, F });
    O.dazu(H.g); baum.push(...H.pflanzen); if (v !== null) { H.nr = v; H.seite = s; P.haeuser[v] = H; }
    const m = (dx) => x + (s > 0 ? -1 : 1) * (q.spiegel ? -1 : 1) * dx, k = (dz) => s * (ZH - dz); // Hauskoordinaten -> Welt (dx zur Garage, dz zur Strasse)
    // Rasen: vor dem Wohnhaus bis zum Klinkerweg, Seitenstreifen
    const a = Math.min(m(-9.9), m(TOR.x - TOR.b / 2 - 0.25)), b = Math.max(m(-9.9), m(TOR.x - TOR.b / 2 - 0.25)); belegt[s].push([a, b], luecken[s].find(([l, r]) => m(TOR.x) > l && m(TOR.x) < r)); rasen.push({ x0: a, x1: b, z0: Math.min(k(1.62), k(ZH - ZG)), z1: Math.max(k(1.62), k(ZH - ZG)), y: 0.05 });
    const c = Math.min(m(TOR.x + TOR.b / 2 + 0.25), m(6.9)), d = Math.max(m(TOR.x + TOR.b / 2 + 0.25), m(6.9)); belegt[s].push([c, d]); rasen.push({ x0: c, x1: d, z0: Math.min(k(0.2), k(ZH - ZG)), z1: Math.max(k(0.2), k(ZH - ZG)), y: 0.05 });
    // Hecke an der Grundstuecksgrenze neben der Garage, wie im Original hinter der Einfahrt
    if (v !== null || Z() < 0.5) { hecke(B, 6.6, 0.55, 0.62, [m(7.35), 0.04, k(4.5)], { r: [0, Math.PI / 2, 0], seed: idx, c: nacht ? 0x5d9a40 : 0x67b23c }); }
    if (v !== null) {
      const t = m(TOR.x - TOR.b / 2 - 0.8), bk = briefkasten(W, { c: [0xf6f6f2, 0x2f4a6a, 0xf6f6f2, 0xb8362e, 0xf6f6f2, 0x3f7a4a, 0xf6f6f2, 0xe0b23a, 0xf6f6f2][v], nummer: 10 + v * (v % 2 ? 3 : 2) + (v === 4 ? 6 : 0) }); bk.gruppe.position.set(t, 0.05, s * 4.75); bk.gruppe.rotation.y = s > 0 ? Math.PI : 0; O.dazu(bk.gruppe); bk.gruppe.updateMatrixWorld(true);
      // Kasten in Weltkoordinaten umhaengen, damit er frei fliegen kann
      const wp = bk.kasten.getWorldPosition(new V()); bk.gruppe.remove(bk.kasten); bk.kasten.position.copy(wp); bk.kasten.rotation.y = bk.gruppe.rotation.y; O.dazu(bk.kasten); const D = new Ding(bk.kasten, { boden: 0.14 }); D.pfosten = bk.pfosten; D.nr = v; D.seite = s; P.briefkaesten[v] = D;
      const tn = klon(tBau[v % 3]); tn.position.set(m(TOR.x + TOR.b / 2 + 0.75), 0.05, s * 4.95); tn.rotation.y = Z() * 6; O.dazu(tn); P.tonnen[v] = Object.assign(new Ding(tn, { boden: 0.3 }), { nr: v, seite: s });
      const zw = klon(zBau[v % 3]); zw.position.set(hof && v === 4 ? x - 8.3 : m(-2.6 - (v % 3) * 1.4), 0.05, k(hof && v === 4 ? 6.6 : 4.6 + (v % 2) * 1.9)); zw.rotation.y = (s > 0 ? Math.PI : 0) + (Z() - 0.5) * 0.8; zw.scale.setScalar(1.25); O.dazu(zw); P.zwerge[v] = Object.assign(new Ding(zw, { boden: 0.1 }), { nr: v, seite: s });
    }
    if (nacht) { for (const l of H.lampen) schein.push([l.x, l.y, l.z, 0.55]); const e = H.punkt(TOR.x, 0, 3.4); flecken.push([e.x, e.z, 4.2]); const v0 = H.punkt(TUER.x + 0.86, 2.14, -3.4); schein.push([v0.x, v0.y, v0.z, 0.5]); }
    // Baeume: Strassenbaum, Garten hinten
    baum.push({ typ: 'kugel', x: hof && v === 4 ? 17.2 : m(-8.9 + Z() * 0.8), z: s * 5.25, y: 0.03, s: 1.02 + Z() * 0.3 }); const g1 = Z() < 0.75; if (g1 && !(hof && v !== null && Math.abs(v - 4) < 3)) baum.push({ typ: 'kugel', x: m(-11.4), z: k(1 + Z() * 3), s: 1.0 + Z() * 0.35 }); for (let i = 0; i < 3; i++) baum.push({ typ: Z() < 0.6 ? 'kugel' : Z() < 0.5 ? 'hoch' : 'kiefer', x: x + (Z() - 0.5) * 22, z: s * (ZH + 17 + Z() * 14), s: 1.05 + Z() * 0.6 });
  });
  // Rasen auch zwischen den Grundstuecken
  for (const s of [1, -1]) { let u = XK + 5; for (const [a, b] of [...belegt[s], [74, 80]].sort((p, q) => p[0] - q[0])) { if (a - u > 0.4 && a < 78) rasen.push({ x0: u, x1: a, z0: Math.min(s * ZG, s * (ZH + 3)), z1: Math.max(s * ZG, s * (ZH + 3)), y: 0.05 }); u = Math.max(u, b); } }
  // Hintergrund: Bretterzaun am Ende der Gaerten, zweite Hausreihe (instanziert) und Baeume davor
  { const T = [], lz = new Bau(W), rz = new Bau(W); lz.kasten('farbe', [0.19, 1.8, 0.03], [0, 0.9, 0], { c: 0xffffff }); for (const s of [1, -1]) { const z = s * (ZH + 13.5); for (let x = -120, i = 0; x < 120; x += 0.2, i++) if (Math.abs(x - XK) > 4.6) T.push({ p: [x, 0.02 + ((i * 37) % 5) * 0.012, z], c: [0xc89a68, 0xd0a474, 0xbd8f5e, 0xc7a070][(i * 7) % 4] }); for (const [a, b] of kreuzung ? [[-120, XK - 4.6], [XK + 4.6, 120]] : [[-120, 120]]) for (const y of [0.4, 1.4]) rz.kasten('farbe', [b - a, 0.1, 0.05], [(a + b) / 2, y, z - s * 0.04], { c: 0xb08254 }); } O.dazu(vielfach(lz, T, { schatten: false })); O.dazu(rz.fertig({ schatten: false }));
    const hb = new Bau(W); haus(hb, { p: [0, 0, 0], stock: 2, wand: 0xf6f3ec, dachc: 0x9a8684, laden: 0x3a4a58, einfach: true, licht: dunkel ? 1 : 0, nacht: dunkel, seed: 12, vorgarten: 4 }); const HP = []; for (let i = 0; i < 10; i++) for (const s of [1, -1]) { const x = -112 + i * 25 + (s > 0 ? 9 : 0); if (Math.abs(x - XK) > 12) HP.push({ p: [x, 0, s * (ZH + 34)], r: [0, s > 0 ? RP2(i) : RP2(i) + Math.PI, 0] }); } O.dazu(vielfach(hb, HP, { schatten: false })); for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1; baum.push({ typ: Z() < 0.7 ? 'kugel' : 'busch', x: -118 + i * 5.2 + Z() * 3, z: s * (ZH + 15.5 + Z() * 3), s: 0.95 + Z() * 0.5 }); } }
  // Rand der Siedlung: geschlossene Laubwand aus zwei Reihen hoher Baeume, Unterholz davor und dazwischen
  { const R = rng(331); for (const s of [1, -1]) { for (let i = 0; i < 76; i++) { const x = -238 + i * 6.3 + R() * 4; baum.push({ typ: R() < 0.13 ? 'kiefer' : 'hoch', x, z: s * (61 + R() * 7), s: 0.9 + R() * 0.36 }); if (i % 6 !== 2) baum.push({ typ: 'hoch', x: x + 3, z: s * (74 + R() * 12), s: 1.1 + R() * 0.4 }); baum.push({ typ: 'kugel', x: x + 2, y: -2.6, z: s * (63 + R() * 10), s: 1.1 + R() * 0.5 }); }
    for (const e of [1, -1]) for (let i = 0; i < 26; i++) { const u = R(); baum.push({ typ: R() < 0.85 ? 'hoch' : 'kiefer', x: e * (136 + i * 3.8), z: s * (13 + u * 44), s: 0.8 + R() * 0.4 }); } } }
  for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1; baum.push({ typ: 'kugel', x: (i % 4 < 2 ? 1 : -1) * (134 + Z() * 90), z: s * (5.4 + Z() * 22), s: 1.0 + Z() * 0.5 }); }
  // ---- langer Lattenzaun (Seite z=-8.1; bei seiten 'eine' ebenfalls links) ----
  if (zaun) {
    const S = -1, zz = S * 8.15, lat = new Bau(W), riegel = new Bau(W), T = [], G = stuecke(S, seiten === 'beide' ? -60 : -96, 124); lat.geo('farbe', new THREE.ExtrudeGeometry(new THREE.Shape([[-0.048, 0], [0.048, 0], [0.048, 0.86], [0, 0.95], [-0.048, 0.86]].map((q) => new THREE.Vector2(...q))), { depth: 0.022, bevelEnabled: false }), { c: 0xffffff });
    for (const [a, b] of G) { if (b - a < 0.6) continue; const n = Math.floor((b - a - 0.2) / 0.155); for (let i = 0; i <= n; i++) T.push({ p: [a + 0.1 + i * 0.155, 0.07, zz] }); for (const y of [0.3, 0.72]) riegel.kasten('farbe', [b - a, 0.075, 0.035], [(a + b) / 2, y + 0.05, zz - 0.02], { c: 0xf2f2f0 }); for (let x = a; x < b; x += 2.4) riegel.kasten('farbe', [0.1, 1.05, 0.1], [x, 0.52, zz - 0.07], { c: 0xffffff }); }
    const g = vielfach(lat, T), zr = O.dazu(riegel.fertig()); O.dazu(g); const M = new THREE.Matrix4(), qu = new THREE.Quaternion(), e = new THREE.Euler();
    P.zaun = { gruppe: g, riegel: zr, z: zz, n: T.length, latten: T,
      // Reissverschluss: Treffer laeuft ab Zeit t0 bei x0 mit v m/s die Latten entlang; Latten fliegen nach vorn und zur Seite
      riss(t, t0, x0, v, { wucht = 1 } = {}) { const an = t > t0; T.forEach((q, i) => { const s = an ? t - t0 - (q.p[0] - x0) / v : -1; if (s <= 0 || q.p[0] < x0 - 0.01) return g.userData.setze(i, M.makeTranslation(...q.p)); const a = ((i * 73) % 17) / 17, b = ((i * 31) % 13) / 13, w = wurf(s, 0.07, [v * (0.18 + 0.25 * a), (4 + 5 * b) * wucht, (-1.5 + 5 * a) * wucht], { boden: 0.04 }); M.compose(new V(q.p[0] + w.x, w.y, q.p[2] + w.z), qu.setFromEuler(e.set(w.dreh * (4 + 5 * a), w.dreh * 3, w.dreh * (7 - 9 * b))), new V(1, 1, 1)); g.userData.setze(i, M); }); zr.visible = true; zr.children.forEach((c) => { c.material.clippingPlanes = null; }); } };
  }
  // ---- Laternen ----
  { const LA = []; for (let i = -5; i <= 5; i++) { const s = i % 2 ? 1 : -1, x = i * 24 + 2; if (Math.abs(x - XK) < 6) continue; LA.push(laterne(B, [x, 0.05, s * 4.7], s > 0 ? Math.PI : 0, { nacht: dunkel, h: 5.8, arm: 1.6 })); } P.laternen = LA; if (nacht || dunkel) for (const [x, y, z] of LA) { flecken.push([x, z, 5.6]); schein.push([x, y, z, 0.95]); if (nacht) kegelL.push(kegel([x, y, z], [x, 0.02, z], 2.7, { k: nass ? 0.2 : 0.13 })); } }
  if (flecken.length) { O.dazu(P.lichtflecken = lichtflecken(flecken, { farbe: 0xffdcb0, k: dunkel && !nacht ? 0.05 : 0.17, y: 0.075 })); O.dazu(P.scheine = scheine(schein, { farbe: 0xffdca6, k: nacht ? 0.75 : 0.35 })); kegelL.forEach((k) => O.dazu(O.nachts(k))); O.nachts(P.lichtflecken); O.nachts(P.scheine); P.kegel = kegelL; }
  // ---- Kreuzung am Anfang ----
  if (kreuzung) { F.boden('farbe', 0.4, 3.6, [XK + 5.4, 0.012, -2], { c: 0xf4f4f0 }); F.boden('farbe', 0.4, 3.6, [XK - 5.4, 0.012, 2], { c: 0xf4f4f0 }); for (const s of [1, -1]) for (let i = 0; i < 7; i++) F.boden('farbe', 2.2, 0.42, [XK + s * 7.2, 0.012, -3.4 + i * 1.13], { c: 0xf4f4f0 });
    if (stopp) { const st = stoppschild(W); st.position.set(XK - 5.6, 0.05, 4.8); st.rotation.y = -Math.PI / 2; O.dazu(st); P.stoppschild = st; const s2 = stoppschild(W); s2.position.set(XK + 5.6, 0.05, -4.8); s2.rotation.y = Math.PI / 2; O.dazu(s2); }
    else { const a = ampel(W, { arm: 4.6 }); a.position.set(XK + 5.4, 0.05, 5.0); a.rotation.y = -Math.PI / 2; O.dazu(a); P.ampel = a.userData; const b = ampel(W, { arm: 4.6 }); b.position.set(XK - 5.4, 0.05, -5.0); b.rotation.y = Math.PI / 2; O.dazu(b); b.userData.stelle('rot'); } }
  // ---- Schilder, Schwellen, Stand ----
  { const a = temposchild(W); a.position.set(-19.4, 0.05, 4.9); a.rotation.y = -Math.PI / 2; O.dazu(a); P.schildKlein = new Ding(a); const b = birnenschild(W); b.position.set(29.5, 0.05, 11.2); b.rotation.y = -Math.PI / 2 - 0.12; O.dazu(b); P.schildGross = Object.assign(new Ding(b), b.userData); b.visible = false;
    P.schwellen = []; for (let i = 0; i < 9; i++) { const g = schwelle(W); g.position.set((i - 4) * 14 + 2, 0.004, 0); g.scale.y = 0.001; g.visible = false; O.dazu(g); P.schwellen.push({ gruppe: g, x: g.position.x, hoch(u, x) { if (x !== undefined) g.position.x = this.x = x; g.visible = u > 0.003; g.scale.set(1, Math.max(0.001, u), 1); } }); }
    P.schwelle = P.schwellen[4]; const st = verkaufsstand(W); st.position.set(63, 0.05, 5.6); st.rotation.y = -Math.PI / 2 - 0.5; O.dazu(st); P.stand = new Ding(st); st.visible = false; }
  { const H = P.haeuser[detail], s = H.seite, sp = sprenger(W), q = H.punkt(-3.6, 0.05, 5.4); sp.position.copy(q); sp.rotation.y = 0.5; if (!hof) O.dazu(sp); P.sprenger = new Ding(sp); const C = new Bau(W), pt = [[-3.4, 5.4], [-4.6, 5.9], [-6.2, 5.2], [-7.4, 3.6], [-7.0, 2.4], [-8.4, 1.2]].map(([a, b]) => H.punkt(a, 0.085, b)); C.geo('farbe', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt), 40, 0.014, 6), { c: 0x2f9a5a }); if (!hof) O.dazu(C.fertig()); P.haus = H; }
  O.dazu(B.fertig()); O.dazu(F.fertig({ linie: false, schatten: false })); O.wiese(rasen);
  baum.forEach((q, i) => (q.nr ??= i)); O.pflanze(kreuzung ? baum.filter((q) => Math.abs(q.x - XK) > 5.4 || Math.abs(q.z) > 121) : baum); // Querstrasse frei; nr vorher festhalten, damit alle uebrigen Baeume ihre Form behalten
  if (nass) O.spiegelboden(130, 36, { p: [0, 0.034, 0], grund: 0.24, pfuetzen: 0.55 });
  if (nacht) { const H = P.haus, q = (x, y, z) => { const v = H.punkt(x, y, z); return [v.x, v.y, v.z]; }; P.licht = { strahler: O.strahler(q(3.4, 3.15, 0.4), q(3.5, 0, 4.6), { k: 26, winkel: 0.92, weite: 24, farbe: 0xfff0d2 }), garage: O.licht(q(3.4, 2.5, -2.4), { k: 14, weite: 9, farbe: 0xf2f4ff }), veranda: O.licht(q(-1.2, 2.3, -2.4), { k: 6, weite: 8, farbe: 0xffc070 }), wand: O.licht(q(-0.4, 3.0, 2.3), { k: 13, weite: 9, farbe: 0xff9e58 }) }; }
  // Sammelreiz: Briefkaesten/Tonnen/Zwerge werden von einem Wagen mitgerissen, der ab t0 bei x0 mit v m/s in +x faehrt
  O.riss = (art, t, t0, x0, v, { wucht = 1 } = {}) => { for (const D of P[art]) { const s = t - t0 - (D.x - x0) / v, a = (D.nr * 0.618) % 1; D.flug(s, [v * (0.3 + 0.2 * a), (6.5 + 3 * a) * wucht, -D.seite * (1.2 + 2.2 * a) * wucht], [5 + 6 * a, 4 - 8 * a, 9 + 4 * a]); } return O; };
  O.riss.zaun = P.zaun?.riss;
  return O;
}
