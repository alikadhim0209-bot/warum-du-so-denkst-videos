// Landstrasse im Wald (Auto steht im Ursprung, die Welt zieht vorbei) und Bruecke mit Tankstelle.
import { THREE, box, cyl, sph, grp, add, mat, glowMat, rnd, canvasTex } from '../lib.js';

function tree(g, x, z, s) { const t = grp(g, x, 0, z); cyl(t, 0.14 * s, 0.2 * s, 3.2 * s, 0x17120e, 0, 1.6 * s, 0, 5); const c = add(t, new THREE.ConeGeometry(1.5 * s, 4.2 * s, 6), 0x13211a, 0, 4.6 * s, 0); add(t, new THREE.ConeGeometry(1.1 * s, 3.2 * s, 6), 0x182a20, 0, 6.3 * s, 0); return t; }

export function buildRoad(scene) {
  const Rd = { g: grp(scene) }, g = Rd.g, LEN = 240;
  add(g, new THREE.PlaneGeometry(500, 300), 0x0f1712, 0, -0.02, 0, false).rotation.x = -Math.PI / 2;
  box(g, 500, 0.04, 7, 0x1b1d21, 0, 0, 0, false); for (const s of [1, -1]) box(g, 500, 0.03, 2.2, 0x3a3a38, 0, 0.0, s * 4.6, false);
  Rd.dash = Array.from({ length: 30 }, (_, i) => box(g, 2, 0.012, 0.14, 0xb9b4a0, 0, 0.03, 0, false));
  Rd.trees = Array.from({ length: 70 }, (_, i) => { const s = i % 2 ? 1 : -1, t = tree(g, 0, s * (7.5 + rnd(i * 3) * 16), 0.8 + rnd(i * 5) * 0.7); t.userData.b = rnd(i) * LEN; return t; });
  Rd.stones = Array.from({ length: 40 }, (_, i) => { const s = sph(g, 0.04 + rnd(i) * 0.05, 0x55534e, 0, 0.03, (i % 2 ? 1 : -1) * (3.7 + rnd(i * 3) * 1.8), 0); s.userData.b = rnd(i * 7) * 40; return s; });
  // s: gefahrene Strecke (Welt zieht nach -x vorbei)
  Rd.scroll = (s) => { const m = (v, L) => ((v % L) + L) % L; Rd.dash.forEach((d, i) => { d.position.x = m(i * 8 - s, 240) - 120; }); Rd.trees.forEach((t) => { t.position.x = m(t.userData.b - s, LEN) - LEN / 2; }); Rd.stones.forEach((t) => { t.position.x = m(t.userData.b - s, 40) - 20; }); };
  Rd.scroll(0); return Rd;
}

export function buildBridge(scene) {
  const Br = { g: grp(scene) }, g = Br.g, steel = 0x2a3140, L = 72;
  box(g, L, 0.6, 9.4, 0x23262c, 0, -0.3, 0); for (let i = -9; i < 30; i++) box(g, 2.2, 0.012, 0.14, 0xb9b4a0, i * 5 - 60, 0.01, 0, false);
  for (const s of [1, -1]) { box(g, L, 0.14, 0.9, 0x3c4048, 0, 0.07, s * 4.1); for (let i = 0; i <= 36; i++) cyl(g, 0.03, 0.03, 1.05, 0x8a8f98, -36 + i * 2, 0.6, s * 4.5, 5); for (const y of [1.1, 0.65]) box(g, L, 0.05, 0.05, 0x8a8f98, 0, y, s * 4.5); box(g, L, 0.35, 0.35, steel, 0, 6.6, s * 4.75); box(g, L, 0.3, 0.3, steel, 0, 0.1, s * 4.75);
    for (let i = 0; i <= 12; i++) { const x = -36 + i * 6; box(g, 0.28, 6.5, 0.28, steel, x, 3.35, s * 4.75); if (i < 12) { const d = box(g, 0.2, 8.9, 0.2, steel, x + 3, 3.35, s * 4.75); d.rotation.z = (i % 2 ? 1 : -1) * Math.atan2(6, 6.5); } } }
  for (let i = 0; i <= 12; i++) box(g, 0.25, 0.25, 9.5, steel, -36 + i * 6, 6.6, 0);
  Br.lamps = [[-18, 1], [-6, -1], [8, 1], [22, -1]].map(([x, s]) => { sph(g, 0.14, glowMat(0xffe2a8, 3), x, 5.9, s * 4.3, 1); const l = new THREE.PointLight(0xffd9a0, 55, 26, 1.4); l.position.set(x, 5.7, s * 3.8); g.add(l); return l; });
  for (let i = 0; i < 12; i++) sph(g, 0.1, glowMat(0xffe2a8, 2), -33 + i * 6, 5.9, (i % 2 ? 1 : -1) * 4.3, 0);
  // Fluss, Ufer, Zufahrt
  add(g, new THREE.PlaneGeometry(400, 400), mat(0x0a1424, { roughness: 0.25, metalness: 0.4 }), 0, -8, 0, false).rotation.x = -Math.PI / 2;
  box(g, 140, 9, 200, 0x101812, -106, -4.52, 0, false); box(g, 140, 9, 200, 0x111614, 106, -4.52, 0, false); box(g, 140, 0.04, 7.4, 0x1b1d21, -106, 0.0, 0, false); box(g, 140, 0.04, 7.4, 0x1b1d21, 106, 0.0, 0, false);
  for (let i = 0; i < 26; i++) tree(g, -44 - rnd(i) * 110, (i % 2 ? 1 : -1) * (7 + rnd(i * 3) * 18), 0.9 + rnd(i * 5) * 0.7);
  // Tankstelle am anderen Ufer
  const T = grp(g, 60, 0, -15); box(T, 13, 0.5, 8, 0xdfe3ea, 0, 5.2, 0); box(T, 13.1, 0.2, 8.1, 0xb3271f, 0, 4.92, 0); add(T, new THREE.PlaneGeometry(12, 7), glowMat(0xfff4d8, 1.6), 0, 4.8, 0, false).rotation.x = Math.PI / 2;
  for (const [x, z] of [[-5.5, -3], [5.5, -3], [-5.5, 3], [5.5, 3]]) cyl(T, 0.15, 0.15, 5, 0xc9ccd2, x, 2.5, z, 6); for (const x of [-3, 3]) { box(T, 0.6, 1.5, 0.9, 0xd9dad6, x, 0.75, 0); box(T, 0.5, 0.3, 0.05, glowMat(0x39d08a, 1), x, 1.2, 0.46, false); }
  box(T, 12, 3.4, 5, 0x3a3f4a, 0, 1.7, -9); add(T, new THREE.PlaneGeometry(10, 1.8), glowMat(0xffe9b0, 1.3), 0, 1.6, -6.48, false); box(T, 0.3, 7, 0.3, 0x8a8f98, 9, 3.5, 5); box(T, 0.3, 1.6, 2.6, glowMat(0xe5332c, 1.6), 9, 7, 5);
  Br.station = new THREE.PointLight(0xfff0c8, 120, 60, 1.3); Br.station.position.set(58, 4.2, -13); g.add(Br.station);
  // Stadtlichter
  const n = 160, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = 80 + rnd(i) * 160; pos[i * 3 + 1] = 1 + rnd(i * 3) * 22; pos[i * 3 + 2] = -150 + rnd(i * 5) * 300; } const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.add(new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xffd98a, size: 3, sizeAttenuation: false, fog: false })));
  for (let i = 0; i < 9; i++) box(g, 8 + rnd(i) * 8, 8 + rnd(i * 3) * 16, 8, 0x0d1118, 90 + i * 14, 6, (i % 2 ? 1 : -1) * (30 + rnd(i * 7) * 60), false);
  Br.flash = new THREE.PointLight(0x2858ff, 0, 60, 1.3); Br.flash.position.set(26, 3, 0); g.add(Br.flash);
  return Br;
}
