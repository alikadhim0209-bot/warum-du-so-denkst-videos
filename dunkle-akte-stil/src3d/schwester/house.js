// Haus als festes Modell: Treppenhaus, Kueche unten, Kinderzimmer oben (Tuer, Schrank, Fenster),
// Fassade, Garten, Strasse. x = Ost, z = Sued (zur Strasse), y = hoch. Obergeschoss-Boden auf y = 2.8.
import { THREE, box, cyl, sph, grp, add, mat, glowMat, rnd, clamp, canvasTex } from '../lib.js';

export const UP = 2.8, STEP_H = 0.2, STEP_D = 0.26, NSTEP = 14, TOPZ = 3.0;
// Bodenhoehe im Treppenhaus / Haus
export function floorY(x, z) {
  if (x < -1.35 && x > -2.65) { if (z >= TOPZ) return UP; return Math.max(0, UP - Math.ceil((TOPZ - z) / STEP_D - 1e-6) * STEP_H); }
  if (x >= -1.35 && x <= 4 && z >= 0.5 && z <= 5) return UP;
  return 0;
}
const C = { wall: 0x2c3540, wall2: 0x333d49, floor: 0x4a3c30, tread: 0x54463a, riser: 0x2a2f37, trim: 0x8d8778, door: 0x5b4735, kitchen: 0xcdbf9d, side: 0x4e596b, roof: 0x23262d, grass: 0x1d3325, road: 0x1c1e22, walk: 0x4a4d52 };

export function buildHouse(scene) {
  const G = grp(scene), H = {};
  // ---------- Treppenhaus ----------
  for (let i = 0; i < NSTEP; i++) { const y = UP - (i + 1) * STEP_H, z = TOPZ - (i + 0.5) * STEP_D; box(G, 1.3, y + STEP_H - 0.0, STEP_D, i % 2 ? C.tread : 0x4d4035, -2, (y + STEP_H) / 2 - STEP_H / 2 + 0.0, z); box(G, 1.3, 0.03, STEP_D + 0.03, 0x66574a, -2, y + 0.0, z + 0.01); }
  box(G, 1.3, 0.1, 2.0, C.floor, -2, UP - 0.05, 4.0);               // Podest oben
  box(G, 1.3, 0.1, 1.5, 0x5a4a3a, -2, -0.05, -1.35);                 // Flur unten
  box(G, 0.1, 5.4, 7.0, C.wall, -2.7, 2.7, 1.5);                     // Westwand
  // Ostwand mit Tuerloch zum Kinderzimmer (z 3.6..4.5, bis y 2.8+2.05)
  box(G, 0.1, 5.4, 5.6, C.wall2, -1.3, 2.7, 0.8); box(G, 0.1, 5.4, 0.5, C.wall2, -1.3, 2.7, 4.75); box(G, 0.1, 0.55, 0.9, C.wall2, -1.3, UP + 2.325, 4.05); box(G, 0.1, UP, 0.9, C.wall2, -1.3, UP / 2, 4.05);
  box(G, 1.3, 5.4, 0.1, C.wall, -2, 2.7, 5.0);                       // Suedwand Podest
  box(G, 1.5, 0.1, 7.0, 0x1f252d, -2, 5.4, 1.5, false);              // Decke
  // Wand zur Kueche mit Durchgang
  box(G, 0.22, 5.4, 0.1, C.wall, -2.56, 2.7, -2.05); box(G, 0.22, 5.4, 0.1, C.wall, -1.44, 2.7, -2.05); box(G, 0.9, 2.9, 0.1, C.wall, -2, 3.95, -2.05);
  box(G, 0.06, 2.5, 0.14, C.trim, -2.47, 1.25, -2.05); box(G, 0.06, 2.5, 0.14, C.trim, -1.53, 1.25, -2.05); box(G, 1.0, 0.06, 0.14, C.trim, -2, 2.53, -2.05);
  box(G, 0.04, 0.05, 3.9, 0x6b5a48, -2.62, UP - 1.2, 1.2).rotation.x = Math.atan2(STEP_H, STEP_D); // Handlauf
  // Bilder an der Wand
  for (const [z, y, c] of [[2.2, 4.1, 0x3d5a6a], [1.0, 3.3, 0x6a5a3d], [4.3, 4.3, 0x5a3d4a]]) { box(G, 0.03, 0.42, 0.34, 0x151515, -2.64, y, z, false); box(G, 0.035, 0.34, 0.26, c, -2.635, y, z, false); }
  // ---------- Kueche ----------
  const K = grp(G);
  const tile = canvasTex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#d9cfb4' : '#b98e5e'; g.fillRect(i * 64, j * 64, 64, 64); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(2, 1.5);
  add(K, new THREE.BoxGeometry(4, 0.1, 3), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.6 }), -2, -0.05, -3.55);
  box(K, 4, 2.6, 0.1, C.kitchen, -2, 1.3, -5.05); box(K, 0.1, 2.6, 3, C.kitchen, -4.05, 1.3, -3.55); box(K, 0.1, 2.6, 3, C.kitchen, 0.05, 1.3, -3.55); box(K, 4, 0.1, 3, 0xbfb394, -2, 2.65, -3.55, false);
  box(K, 3.9, 0.9, 0.6, 0x7b5a3c, -2, 0.45, -4.7); box(K, 3.92, 0.05, 0.64, 0xd8d4c8, -2, 0.925, -4.7);                         // Zeile
  box(K, 0.62, 0.92, 0.62, 0xe6e3da, -2, 0.46, -4.69); box(K, 0.6, 0.02, 0.6, 0x1b1b1d, -2, 0.935, -4.69); box(K, 0.5, 0.3, 0.02, 0x222226, -2, 0.45, -4.375); // Herd
  H.pan = grp(K, -2.12, 0.96, -4.62); cyl(H.pan, 0.15, 0.13, 0.04, 0x111114, 0, 0, 0, 12); box(H.pan, 0.04, 0.02, 0.22, 0x111114, 0.2, 0.01, 0.12).rotation.y = -0.9;
  for (const [x, z] of [[-0.05, 0.03], [0.06, -0.04]]) { cyl(H.pan, 0.05, 0.05, 0.012, 0xf3efe2, x, 0.02, z, 10); sph(H.pan, 0.02, 0xe8a81e, x, 0.03, z, 0); }
  box(K, 1.4, 0.7, 0.34, 0x8a6746, -3.2, 1.95, -4.85); box(K, 1.2, 0.7, 0.34, 0x8a6746, -0.75, 1.95, -4.85); box(K, 0.7, 0.14, 0.4, 0xb9b4a8, -2, 1.9, -4.8); // Haengeschraenke, Abzug
  box(K, 0.7, 1.8, 0.65, 0xdcdad3, -0.42, 0.9, -4.65);                                                                                   // Kuehlschrank
  H.steam = [0, 1, 2, 3, 4].map((i) => { const s = sph(K, 0.07, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false }), 0, 0, 0, 1); s.castShadow = false; return s; });
  H.kLight = new THREE.PointLight(0xffc98a, 9, 9, 1.6); H.kLight.position.set(-2, 2.3, -3.6); K.add(H.kLight);
  H.kSpot = new THREE.SpotLight(0xffc98a, 30, 9, 0.5, 0.6, 1.4); H.kSpot.position.set(-2, 2.2, -3.4); H.kSpot.target.position.set(-2, 0.5, 1.5); K.add(H.kSpot, H.kSpot.target);
  // ---------- Kinderzimmer (oben) ----------
  const B = grp(G);
  box(B, 5.3, 0.1, 4.5, 0x3f3a37, 1.35, UP - 0.05, 2.75); box(B, 5.3, 0.1, 4.5, 0x1e242c, 1.35, 5.45, 2.75, false);
  box(B, 5.3, 2.6, 0.1, C.wall, 1.35, UP + 1.3, 0.45);                                                  // Nordwand
  box(B, 0.1, 2.6, 1.1, C.wall2, 4.05, UP + 1.3, 1.05); box(B, 0.1, 2.6, 1.6, C.wall2, 4.05, UP + 1.3, 4.2); box(B, 0.1, 0.4, 1.8, C.wall2, 4.05, UP + 2.4, 2.5); // Ostwand um den Schrank
  // Suedwand mit Fenster (x 0.9..2.3, y 3.7..5.0)
  box(B, 2.25, 2.6, 0.12, C.wall, -0.225, UP + 1.3, 5.0); box(B, 1.7, 2.6, 0.12, C.wall, 3.15, UP + 1.3, 5.0); box(B, 1.4, 0.9, 0.12, C.wall, 1.6, UP + 0.45, 5.0); box(B, 1.4, 0.4, 0.12, C.wall, 1.6, 5.2, 5.0);
  for (const [x, y, w, h] of [[1.6, 3.67, 1.56, 0.07], [1.6, 5.03, 1.56, 0.07], [0.86, 4.35, 0.07, 1.36], [2.34, 4.35, 0.07, 1.36]]) box(B, w, h, 0.2, 0xd8d8d2, x, y, 5.0);
  box(B, 1.6, 0.05, 0.3, 0xd8d8d2, 1.6, 3.68, 4.9);                                                       // Fensterbrett
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fb4d8, transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false });
  const sash = (y) => { const s = grp(B, 1.6, y, 5.0); for (const [x, yy, w, h] of [[0, 0.31, 1.4, 0.05], [0, -0.31, 1.4, 0.05], [-0.68, 0, 0.05, 0.66], [0.68, 0, 0.05, 0.66]]) box(s, w, h, 0.05, 0xe4e4de, x, yy, 0); add(s, new THREE.PlaneGeometry(1.36, 0.62), glass, 0, 0, 0, false); return s; };
  sash(4.69).position.z = 5.03; H.sash = sash(4.03); H.sash.position.z = 4.97;
  // Zimmertuer (Scharnier bei z = 3.6, schwingt ins Zimmer)
  for (const [z, w] of [[3.57, 0.06], [4.53, 0.06]]) box(B, 0.16, 2.08, w, C.trim, -1.3, UP + 1.04, z); box(B, 0.16, 0.06, 1.0, C.trim, -1.3, UP + 2.08, 4.05);
  H.door = grp(B, -1.26, UP, 3.6); box(H.door, 0.045, 2.04, 0.9, C.door, 0, 1.02, 0.45); box(H.door, 0.05, 0.75, 0.6, 0x4d3c2c, 0, 1.45, 0.45); box(H.door, 0.05, 0.6, 0.6, 0x4d3c2c, 0, 0.5, 0.45); sph(H.door, 0.035, mat(0xb9973f, { metalness: 0.7, roughness: 0.35 }), 0.06, 1.0, 0.8, 1); sph(H.door, 0.035, mat(0xb9973f, { metalness: 0.7, roughness: 0.35 }), -0.06, 1.0, 0.8, 1);
  // Bett, Teppich, Regal, Poster, Leuchtsterne
  box(B, 2.0, 0.3, 1.0, 0x3a2d22, 1.3, UP + 0.2, 1.05); box(B, 2.0, 0.16, 1.0, 0x2b3d52, 1.3, UP + 0.43, 1.05); box(B, 0.5, 0.12, 0.7, 0xc8ccd0, 0.5, UP + 0.56, 1.05); box(B, 0.08, 0.8, 1.0, 0x3a2d22, 0.28, UP + 0.45, 1.05);
  cyl(B, 1.0, 1.0, 0.02, 0x2a4a5c, 1.5, UP + 0.01, 3.0, 20);
  box(B, 0.3, 1.5, 0.9, 0x4a3b2c, -1.05, UP + 0.75, 1.4); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) box(B, 0.2, 0.26 + rnd(i * 5 + j) * 0.1, 0.1, [0x7c3b3b, 0x3b5d7c, 0x6c6a3a, 0x40664a, 0x6a4a7c][j], -1.0, UP + 0.3 + i * 0.46, 1.08 + j * 0.15);
  for (const [x, y, w, h, c] of [[0.2, UP + 1.6, 0.6, 0.8, 0x24313c], [2.6, UP + 1.7, 0.7, 0.5, 0x3c2f24]]) { box(B, w, h, 0.02, c, x, y, 0.51, false); cyl(B, w * 0.25, w * 0.25, 0.022, c === 0x24313c ? 0xb08b3e : 0x39505c, x, y, 0.515, 16).rotation.x = Math.PI / 2; }
  const stars = new THREE.MeshBasicMaterial({ color: 0xd7eba0 }); for (let i = 0; i < 14; i++) add(B, new THREE.CircleGeometry(0.02 + rnd(i) * 0.015, 5), stars, -1.0 + rnd(i * 3) * 4.6, 5.39, 0.8 + rnd(i * 7) * 3.8, false).rotation.x = Math.PI / 2;
  // Schrank in der Ostwand: Nische x 4.0..4.75, z 1.6..3.4, zwei Lamellentueren
  box(B, 0.1, 2.3, 1.9, 0x15181c, 4.8, UP + 1.1, 2.5); box(B, 0.8, 2.3, 0.1, 0x1b1f24, 4.4, UP + 1.1, 1.55); box(B, 0.8, 2.3, 0.1, 0x1b1f24, 4.4, UP + 1.1, 3.45); box(B, 0.8, 0.1, 1.9, 0x1b1f24, 4.4, UP + 2.25, 2.5); box(B, 0.8, 0.1, 1.9, 0x2a2622, 4.4, UP - 0.05, 2.5);
  box(B, 0.14, 2.3, 0.08, 0x6a6456, 4.03, UP + 1.15, 1.56); box(B, 0.14, 2.3, 0.08, 0x6a6456, 4.03, UP + 1.15, 3.44); box(B, 0.14, 0.1, 1.96, 0x6a6456, 4.03, UP + 2.25, 2.5);
  cyl(B, 0.015, 0.015, 1.8, 0x888888, 4.45, UP + 1.95, 2.5, 6).rotation.x = Math.PI / 2;
  H.coats = [0, 1, 2, 3, 4].map((i) => { const c = box(B, 0.5, 1.2, 0.18, [0x1d2a33, 0x2c1c22, 0x1a2a20, 0x26262e, 0x30281c][i], 4.5, UP + 1.3, 1.82 + i * 0.34); return c; });
  H.cdoor = [1, -1].map((s) => { const d = grp(B, 4.0, UP + 0.02, s > 0 ? 1.6 : 3.4); const w = 0.9; for (const [z, ww] of [[0.03, 0.06], [w - 0.03, 0.06]]) box(d, 0.035, 2.16, ww, 0x4a3b2c, 0, 1.08, s * z); for (const y of [0.03, 2.13]) box(d, 0.035, 0.06, w, 0x4a3b2c, 0, y, s * w / 2); for (let i = 0; i < 22; i++) { const sl = box(d, 0.012, 0.062, w - 0.1, 0x554433, 0, 0.11 + i * 0.094, s * w / 2); sl.rotation.z = 0.5; } sph(d, 0.022, 0x8d8778, -0.04, 1.05, s * (w - 0.07), 0); return d; });
  // Licht im Zimmer: Mond durchs Fenster
  H.moonIn = new THREE.SpotLight(0x9db4e8, 60, 12, 0.5, 0.7, 1.2); H.moonIn.position.set(2.6, 7.2, 8.5); H.moonIn.target.position.set(1.2, UP, 2.6); H.moonIn.castShadow = true; H.moonIn.shadow.mapSize.set(1024, 1024); H.moonIn.shadow.bias = -0.002; B.add(H.moonIn, H.moonIn.target);
  H.roomFill = new THREE.PointLight(0x6f86b8, 4, 8, 1.5); H.roomFill.position.set(1.4, UP + 2.2, 2.6); B.add(H.roomFill);
  H.stairFill = new THREE.PointLight(0x6f86b8, 7, 10, 1.3); H.stairFill.position.set(-2, UP + 2.2, 3.4); G.add(H.stairFill);
  H.closetGlow = new THREE.PointLight(0x7f96c8, 0, 3, 1.5); H.closetGlow.position.set(4.3, UP + 1.5, 2.5); B.add(H.closetGlow);
  // ---------- Aussen ----------
  const X = grp(G);
  // Fassade vorn (z = 5.1), mit Loch fuers Kinderzimmerfenster und Haustuer (x -0.5..0.5 -> hier x 0.3..1.3 verschoben: Tuer bei x = -0.2)
  const sd = C.side, fz = 5.12;
  box(X, 4.86, 5.4, 0.1, sd, -1.57, 2.7, fz); box(X, 1.7, 5.4, 0.1, sd, 3.15, 2.7, fz); box(X, 1.44, 3.67, 0.1, sd, 1.6, 1.835, fz); box(X, 1.44, 0.36, 0.1, sd, 1.6, 5.22, fz);
  for (let i = 0; i < 18; i++) box(X, 8.02, 0.02, 0.02, 0x3f4959, 0, 0.3 + i * 0.3, fz + 0.055, false);
  box(X, 0.1, 5.4, 10.2, sd, -4.05, 2.7, 0); box(X, 0.1, 5.4, 10.2, sd, 4.9, 2.7, 0); box(X, 9, 5.4, 0.1, sd, 0.4, 2.7, -5.1);
  // Dach (Satteldach, First entlang x)
  const roofG = new THREE.CylinderGeometry(0.01, 6.3, 2.2, 4, 1); const roof = add(X, roofG, C.roof, 0.4, 6.5, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1.12, 1, 1.25);
  // Haustuer + Veranda
  box(X, 1.1, 2.2, 0.08, 0x0a0c10, 0, 1.1, fz + 0.02); for (const x of [-0.56, 0.56]) box(X, 0.08, 2.2, 0.14, 0xd8d8d2, x, 1.1, fz + 0.06); box(X, 1.2, 0.08, 0.14, 0xd8d8d2, 0, 2.22, fz + 0.06);
  H.fdoor = grp(X, -0.5, 0, fz + 0.08); box(H.fdoor, 1.0, 2.14, 0.05, 0x4a3224, 0.5, 1.07, 0); box(H.fdoor, 0.6, 0.6, 0.06, 0x3d2a1e, 0.5, 1.55, 0); sph(H.fdoor, 0.04, mat(0xb9973f, { metalness: 0.7, roughness: 0.3 }), 0.88, 1.0, 0.05, 1);
  H.debris = Array.from({ length: 14 }, (_, i) => { const d = box(X, 0.12 + rnd(i) * 0.3, 0.3 + rnd(i * 3) * 0.5, 0.05, 0x4a3224, 0, 0, 0); d.visible = false; return d; });
  box(X, 2.6, 0.2, 1.4, 0x8d8a82, 0, 0.1, fz + 0.75); box(X, 2.0, 0.1, 0.4, 0x7d7a72, 0, 0.05, fz + 1.6); box(X, 2.8, 0.1, 1.6, 0x3a3f4a, 0, 2.75, fz + 0.8); for (const x of [-1.2, 1.2]) box(X, 0.12, 2.55, 0.12, 0xd8d8d2, x, 1.45, fz + 1.4);
  H.porch = new THREE.PointLight(0xffd9a0, 5, 8, 1.6); H.porch.position.set(0.9, 2.2, fz + 0.5); X.add(H.porch); sph(X, 0.06, glowMat(0xffd9a0, 2), 0.8, 2.0, fz + 0.1, 1);
  // Fenster in der Fassade (unten zwei, oben links eines)
  H.winMat = new THREE.MeshStandardMaterial({ color: 0x0c1220, emissive: 0xffd27a, emissiveIntensity: 0, roughness: 0.3 });
  const win = (x, y, lit) => { const g = grp(X, x, y, fz + 0.06); add(g, new THREE.PlaneGeometry(1.2, 1.2), lit ? H.winMat : mat(0x0c1220, { roughness: 0.3 }), 0, 0, 0, false); for (const [a, b, w, h] of [[0, 0.63, 1.34, 0.07], [0, -0.63, 1.34, 0.07], [-0.64, 0, 0.07, 1.3], [0.64, 0, 0.07, 1.3], [0, 0, 1.3, 0.04], [0, 0, 0.04, 1.3]]) box(g, w, h, 0.05, 0xd8d8d2, a, b, 0.01); for (const s of [-0.85, 0.85]) box(g, 0.34, 1.3, 0.04, 0x1f2a3a, s, 0, 0); };
  win(-2.4, 1.5); win(2.6, 1.5); win(-2.4, 4.35);
  for (const s of [0.66, 2.54]) box(X, 0.34, 1.36, 0.04, 0x1f2a3a, s, 4.35, fz + 0.06);
  // Zimmer-Flackern von aussen sichtbar (Kampf)
  H.fight = new THREE.PointLight(0xffd27a, 0, 7, 1.5); H.fight.position.set(1.6, UP + 1.5, 3.5); B.add(H.fight);
  // Garten
  const lawn = canvasTex(256, 256, (g) => { g.fillStyle = '#1d3325'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = ['#244030', '#182a1f', '#2a4a36'][i % 3]; g.fillRect(rnd(i) * 256, rnd(i + 5) * 256, 2, 5); } }); lawn.wrapS = lawn.wrapT = THREE.RepeatWrapping; lawn.repeat.set(30, 12);
  add(X, new THREE.PlaneGeometry(90, 18), new THREE.MeshStandardMaterial({ map: lawn, roughness: 1 }), 0, -0.03, 4, false).rotation.x = -Math.PI / 2;
  box(X, 1.2, 0.04, 5.6, C.walk, 0, 0.02, 9.6); box(X, 90, 0.12, 1.4, C.walk, 0, 0.06, 13.1); box(X, 90, 0.1, 9, C.road, 0, 0.0, 18.3, false);
  for (let i = -12; i < 12; i++) box(X, 1.6, 0.012, 0.12, 0xb9b4a0, i * 3.6, 0.056, 18.3, false);
  // Grashalme in Kameranaehe (Landestelle)
  const bl = new THREE.ConeGeometry(0.012, 0.16, 3); for (let i = 0; i < 260; i++) { const b = add(X, bl, [0x2a4a36, 0x244030, 0x33583f][i % 3], -3 + rnd(i) * 9, 0.07, 5.6 + rnd(i * 3) * 6.6, false); b.rotation.set(rnd(i * 5) * 0.4 - 0.2, 0, rnd(i * 7) * 0.4 - 0.2); }
  const bush = (x, z, r, fl) => { for (let i = 0; i < 5; i++) sph(X, r * (0.6 + rnd(x * 7 + i) * 0.3), i % 2 ? 0x1b2c22 : 0x1f3327, x + (rnd(i + x) - 0.5) * r, r * 0.5, z + (rnd(i * 3 + x) - 0.5) * r * 0.6, 1); if (fl) for (let i = 0; i < 8; i++) sph(X, 0.04, 0xb9545c, x + (rnd(i * 5 + x) - 0.5) * r * 1.6, r * (0.6 + rnd(i * 9 + x) * 0.5), z + r * 0.45, 0); };
  for (const x of [-3.3, -2.2, -1.4, 1.5, 2.6, 3.6]) bush(x, 5.75, 0.55, 1);
  bush(-6, 9, 0.9); bush(6.5, 7, 0.8);
  const tree = (x, z, s) => { cyl(X, 0.16 * s, 0.22 * s, 3 * s, 0x1b1511, x, 1.5 * s, z, 6); sph(X, 1.6 * s, 0x18261e, x, 3.8 * s, z, 1); sph(X, 1.1 * s, 0x1c2d23, x + 0.7 * s, 4.7 * s, z + 0.3, 1); };
  tree(-7.5, 8, 1.1); tree(8.5, 10.5, 1.2); tree(-13, 3, 1.3); tree(14, 4, 1.2);
  for (let i = 0; i < 16; i++) { box(X, 0.06, 0.8, 0.02, 0xd8d8d2, 4.6 + i * 0.22, 0.4, 12.3); } box(X, 3.4, 0.05, 0.03, 0xd8d8d2, 6.2, 0.6, 12.31);
  cyl(X, 0.04, 0.04, 1.0, 0x9a9a9a, 3.9, 0.5, 12.2, 6); box(X, 0.22, 0.2, 0.4, 0xd9dad6, 3.9, 1.08, 12.2);            // Briefkasten
  // Laternen + Nachbarhaeuser
  H.lamps = [-9, 9].map((x) => { cyl(X, 0.06, 0.08, 5, 0x23262d, x, 2.5, 13.3, 6); box(X, 0.9, 0.06, 0.1, 0x23262d, x, 5, 13.7); sph(X, 0.13, glowMat(0xffe2a8, 3), x, 4.92, 14.1, 1); const l = new THREE.PointLight(0xffd9a0, 30, 22, 1.5); l.position.set(x, 4.8, 14.1); X.add(l); return l; });
  for (const [x, w, c, lit] of [[-16, 8, 0x3b4352, 1], [-6, 7, 0x4a4038, 0], [3, 8, 0x38424a, 1], [13, 7, 0x44384a, 0], [23, 8, 0x3b4352, 1]]) { box(X, w, 4.6, 7, c, x, 2.3, 28); const r = add(X, new THREE.CylinderGeometry(0.01, w * 0.72, 2, 4, 1), 0x1d2026, x, 5.6, 28); r.rotation.y = Math.PI / 4; add(X, new THREE.PlaneGeometry(1.1, 1.1), lit ? glowMat(0xd9b65a, 1.2) : mat(0x10141c), x - 1.6, 1.6, 24.45, false).rotation.y = Math.PI; add(X, new THREE.PlaneGeometry(1.1, 1.1), mat(0x10141c), x + 1.6, 1.6, 24.45, false).rotation.y = Math.PI; }
  box(X, 90, 0.12, 1.4, C.walk, 0, 0.06, 23.5);
  for (const [x, z] of [[-20, 30], [20, 31], [0, 34], [-30, 10], [30, 12]]) tree(x, z, 1.5);
  // Blut auf dem Boden (Lachen)
  const pm = new THREE.MeshStandardMaterial({ color: 0x5d0a0f, roughness: 0.25 }); H.pools = [0, 1, 2].map(() => { const p = add(X, new THREE.CircleGeometry(1, 14), pm, 0, 0.075, 0, false); p.rotation.x = -Math.PI / 2; p.visible = false; return p; });
  H.G = G; return H;
}

// Himmel, Mond, Grundlicht fuer alle Aussenszenen
export function buildSky(scene) {
  const S = {}; scene.background = new THREE.Color(0x070b16);
  const n = 500, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(i) * 6.283, e = 0.08 + rnd(i * 3) * 1.3, r = 220; pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); S.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.6, sizeAttenuation: false, fog: false })); scene.add(S.stars);
  S.moonDisc = add(scene, new THREE.CircleGeometry(7, 20), new THREE.MeshBasicMaterial({ color: 0xe8e4d2, fog: false }), 60, 120, 150, false); S.moonDisc.lookAt(0, 0, 0);
  S.hemi = new THREE.HemisphereLight(0x5b6fa8, 0x14161c, 0.9); scene.add(S.hemi);
  S.moon = new THREE.DirectionalLight(0x8fa6e0, 1.6); S.moon.position.set(14, 30, 26); S.moon.castShadow = true; S.moon.shadow.mapSize.set(2048, 2048); const c = S.moon.shadow.camera; c.left = -22; c.right = 22; c.top = 22; c.bottom = -22; c.far = 90; S.moon.shadow.bias = -0.001; scene.add(S.moon, S.moon.target);
  return S;
}
