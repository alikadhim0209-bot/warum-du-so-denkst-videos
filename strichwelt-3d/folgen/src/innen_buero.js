// Buero mit Holzvertaefelung, gruener Tischplatte, Bilderrahmen und Wolkenkratzern vor dem Fenster (Vorbild Sekunde 32-36)
// Masse: der Sachbearbeiter sitzt bei x=0,z=0 und schaut nach +z, der Schreibtisch steht davor, die Kamera bei +z.
import * as THREE from 'three';
import { mat, glow, mesh, newId, canvasTex, rng, lerp, clamp } from './engine.js';
import * as T from './innen_teile.js';
const { PI, G, rund, kiste, stoff, lege } = T;

// ---------- Hochhaeuser ----------
function fensterTex(art, wand, glas, rahmen) {
  return T.einmal('fass' + art + wand + glas, () => canvasTex(256, 256, (c) => {
    c.fillStyle = wand; c.fillRect(0, 0, 256, 256); const R = rng(5);
    if (art === 'stein') for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (const k of [8, 32]) { c.fillStyle = R() > 0.8 ? '#8d93a4' : glas; c.fillRect(i * 64 + k, j * 64 + 14, 17, 34); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(i * 64 + k, j * 64 + 48, 17, 4); if (k === 32) { c.fillStyle = 'rgba(70,60,70,.20)'; c.fillRect(i * 64 + 56, j * 64, 3, 64); } }
    else if (art === 'glas') { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? glas : wand; c.fillRect(i * 16, 0, 11, 256); } for (let j = 0; j < 4; j++) { c.fillStyle = 'rgba(20,60,90,.25)'; c.fillRect(0, j * 64, 256, 6); } }
    else for (let j = 0; j < 8; j++) { c.fillStyle = glas; c.fillRect(0, j * 32 + 8, 256, 15); c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 8; i++) c.fillRect(i * 32, j * 32 + 8, 3, 15); }
  }));
}
function klotz(w, h, d, art, wand, glas, zelle, U) {
  const g = kiste(w, h, d), u = g.attributes.uv; // je Seite nach Metern gekachelt
  const M = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < u.count; i++) { const f = (i / 4) | 0, k = f === 2 || f === 3 ? 0 : 1; u.setXY(i, k * Math.round(M[f][0] / zelle) * u.getX(i) + (k ? 0 : 0.01), k * (M[f][1] / zelle) * u.getY(i) + (k ? 0 : 0.99)); }
  const t = fensterTex(art, wand, glas).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
  return mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, envMapIntensity: 0.2 }), { cast: false, recv: false });
}
// Steinturm mit Ruecksprungen, Dach und Spitze (Wahrzeichen im Original), Glasturm mit Finnen, blasse Haeuser im Dunst
export function skyline({ nacht = false, seed = 3 } = {}) {
  const g = new THREE.Group(), R = rng(seed), turm = new THREE.Group(), W = nacht ? '#3a4468' : '#ccd0dc', gl = nacht ? '#ffd98a' : '#5f6679';
  let y = -40; const S = [[6.7, 50, 0], [6.1, 5.5, 0], [5.1, 4.2, 0], [4.1, 3, 0], [3.1, 2, 0]];
  for (const [b, h] of S) { const k = klotz(b, h, b, 'stein', W, gl, 2.3); k.position.y = y + h / 2; turm.add(k); const s = mesh(kiste(b + 0.18, 0.24, b + 0.18), mat(nacht ? 0x465078 : 0xe9e3d8), { p: [0, y + h, 0], cast: false, recv: false }); turm.add(s); y += h; }
  turm.add(mesh(new THREE.CylinderGeometry(0.35, 1.75, 2.9, 4).rotateY(PI / 4), mat(nacht ? 0x3a3a52 : 0x8e857c), { p: [0, y + 1.45, 0], cast: false }), mesh(new THREE.CylinderGeometry(0.05, 0.16, 7, 8), mat(0xd9b45a, { metalness: 0.4, roughness: 0.4 }), { p: [0, y + 6, 0], cast: false }));
  turm.position.set(1.0, -6.0, -84); turm.scale.set(0.84, 1.02, 0.84); turm.rotation.y = 0.5; g.add(turm);
  const glas = klotz(6.2, 62, 7, 'glas', nacht ? '#1c3a55' : '#7ccfd0', nacht ? '#2a5a78' : '#b4ebe6', 1.8); glas.position.set(9.4, -20.2, -92); glas.rotation.y = 0.42; const kr = new THREE.Group(); for (let i = 0; i < 6; i++) kr.add(mesh(kiste(0.09, 3, 0.09), mat(0xc9dfe6), { p: [-3 + i * 1.2, 32.4, 3.4], cast: false })); glas.add(kr); g.add(glas);
  const blass = nacht ? ['#27305a', '#2f3a68'] : ['#c5d3df', '#b9cbdc', '#d3dbe2'];
  for (let i = 0; i < 26; i++) { const b = 5 + R() * 7, h = 34 + R() * 13, k = klotz(b, h, b, i % 3 ? 'band' : 'stein', blass[i % blass.length], nacht ? (R() > 0.5 ? '#d9b86a' : '#39466e') : '#a3b6c9', 2.4); k.position.set(-75 + i * 6.6 + R() * 3, -40 + h / 2 - 8 * R(), -130 - R() * 70); k.rotation.y = R(); k.userData.soft = true; g.add(k); }
  { const d = nacht ? '27,35,88' : '232,232,226', m = new THREE.Mesh(new THREE.PlaneGeometry(260, 46), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: canvasTex(8, 256, (c) => { const q = c.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, `rgba(${d},0)`); q.addColorStop(0.5, `rgba(${d},.42)`); q.addColorStop(1, `rgba(${d},.9)`); c.fillStyle = q; c.fillRect(0, 0, 8, 256); }) })); m.position.set(0, -14, -72); m.userData.kind = 'noink'; m.renderOrder = 2; g.add(m); }
  const mitte = klotz(3.6, 44, 3.6, 'stein', nacht ? '#323c66' : '#cfccc8', gl, 1.4); mitte.position.set(4.1, -21, -110); mitte.rotation.y = 0.3; g.add(mitte);
  return g;
}
const MOOD = {
  tag: { himmel: [0x4f8fd4, 0x82b6ea, 0xdde8ee], sonne: [1.12, 1.0, 1.0], farbe: 0xffe6c4, k: 5.6, hemi: 1.0, hc: 0xc9ccff, bc: 0x7a4438, umwelt: 0.5, hell: 0.85, rand: 0x120e24, nebel: [0xc9dcea, 60, 330], look: { sat: 1.16, con: 1.1, lift: [0.008, 0, 0.026], expo: 1.02, vig: 0.3, ink: 0x0c0810, bloom: 0.5, line: 0.66, thick: 1.15, far: 170 } },
  abend: { himmel: [0x4a34b8, 0xb06ad0, 0xffb59a], sonne: [1.25, 0.62, 1.0], farbe: 0xffa865, k: 3.8, hemi: 0.95, hc: 0xb39cff, bc: 0x4a2438, umwelt: 0.35, hell: 0.75, rand: 0x1a0c2c, nebel: [0xeab0b8, 60, 330], look: { sat: 1.24, con: 1.12, lift: [0.012, 0, 0.04], expo: 1, vig: 0.3, ink: 0x0c0614, bloom: 0.5, line: 0.7, thick: 1.15, far: 170 } },
  nacht: { himmel: [0x070a2c, 0x121a52, 0x2c3580], sonne: [-0.8, 1.2, -1.2], farbe: 0x7c93ff, k: 0.35, hemi: 0.95, hc: 0x7c86e0, bc: 0x2a1a2a, umwelt: 0.16, hell: 0.6, rand: 0x0a0e2a, nebel: [0x1b2358, 60, 300], look: { sat: 1.2, con: 1.1, lift: [0.004, 0.002, 0.03], expo: 1.06, vig: 0.36, ink: 0x08060f, bloom: 0.62, line: 0.66, thick: 1.15, far: 170 } },
  regen: { himmel: [0x2a4a64, 0x5b8096, 0xa9c2c8], sonne: [1.0, 1.3, 1.0], farbe: 0xc6dcea, k: 1.1, hemi: 1.3, hc: 0xa9c4dc, bc: 0x3a3436, umwelt: 0.36, hell: 0.72, rand: 0x0a1420, nebel: [0x93adb8, 30, 190], look: { sat: 1.1, con: 1.12, lift: [0, 0.008, 0.03], expo: 1, vig: 0.34, ink: 0x07080f, bloom: 0.45, line: 0.66, thick: 1.15, far: 150 } },
};
export const RAUMSTIMMUNG = MOOD;
// Rohbau: Holzwand links, Rueckwand mit Fensterfront, Boden. xl = linke Wand, xf = Beginn des Fensters, zr = Rueckwand
export function rohbau(R, { stimmung = 'tag', xl = -1.15, xf = -0.36, xr = 4.5, zr = -0.9, zv = 6.5, hoch = 3.7, pfosten = [0.62, 2.0, 3.4], bruestung = 0.4, blenden = true, holz = 0xb8674f, nurWand = false, weite = 4.2, sonne, sonnenziel = [0.2, 0.9, 0.3], decke = 0xd8cfc0, dunkelseite = true } = {}) {
  const M = MOOD[stimmung] || MOOD.tag, scene = new THREE.Scene(), U = T.regler({ hell: M.hell, y0: 0, y1: 1.6, tief: 0.55, rand: M.rand });
  scene.add(T.himmelkuppel(...M.himmel)); scene.fog = new THREE.Fog(...M.nebel);
  const L = T.raumlicht(scene, R, { sonne: sonne || M.sonne, farbe: M.farbe, k: M.k, himmel: M.hc, boden: M.bc, hemi: M.hemi, umwelt: M.umwelt, ziel: sonnenziel, weite, karte: 3072 });
  const g = new THREE.Group(); scene.add(g);
  const hz = (w, h, seed = 1, c = holz) => stoff(c, U, { map: T.holzTex({ seed, rep: [w / 1.1, h / 2.4] }), roughness: 0.52, envMapIntensity: 0.55 }), id = newId();
  // Rueckwand aus Paneelen mit Fugen
  const feld = 0.56, wand = (x0, x1, z, dreh) => { const b = x1 - x0, n = Math.max(1, Math.round(b / feld)), w = b / n; for (let i = 0; i < n; i++) { const m = mesh(kiste(w - 0.004, hoch, 0.05), hz(w, hoch, 1 + ((i * 3) % 3)), { p: dreh ? [z, hoch / 2, x0 + (i + 0.5) * w] : [x0 + (i + 0.5) * w, hoch / 2, z - 0.025], r: dreh ? [0, PI / 2, 0] : [0, 0, 0] }); m.material.map.offset.x = i * 0.37; if (dreh && dunkelseite && x0 + i * w > -0.5) m.material.color.setHex(0x4a1f1c); g.add(m); } };
  wand(xl, nurWand ? xr : xf, zr); wand(zr, zv, xl - 0.025, true);
  // Sockelleiste
  g.add(mesh(kiste((nurWand ? xr : xf) - xl, 0.14, 0.03), hz(2, 0.2, 2, 0x6e2f1a), { p: [((nurWand ? xr : xf) + xl) / 2, 0.07, zr + 0.015], oid: id }));
  const dk = stoff(0x23222e, U, { roughness: 0.4 });
  if (!nurWand) {
    g.add(mesh(kiste(0.09, hoch, 0.24), dk, { p: [xf + 0.02, hoch / 2, zr - 0.06] }));
    for (const x of pfosten) g.add(mesh(kiste(0.085, hoch, 0.14), dk, { p: [x, hoch / 2, zr - 0.08] }));
    g.add(mesh(kiste(xr - xf, bruestung, 0.16), hz(xr - xf, bruestung, 2, 0x8a3e20), { p: [(xf + xr) / 2, bruestung / 2, zr - 0.06] }), mesh(kiste(xr - xf, 0.05, 0.2), dk, { p: [(xf + xr) / 2, bruestung + 0.025, zr - 0.05] }), mesh(kiste(xr - xf, 0.1, 0.16), dk, { p: [(xf + xr) / 2, hoch - 0.05, zr - 0.06] }));
    const sky = skyline({ nacht: stimmung === 'nacht' }); scene.add(sky); g.userData.skyline = sky;
  }
  g.add(mesh(new THREE.PlaneGeometry(xr - xl, zv - zr).rotateX(-PI / 2), stoff(0x5a2a1c, U, { map: T.holzTex({ seed: 3, quer: true, rep: [3, 4] }), roughness: 0.45 }), { p: [(xl + xr) / 2, 0, (zr + zv) / 2] }));
  g.add(mesh(new THREE.PlaneGeometry(xr - xl, zv - zr).rotateX(PI / 2), stoff(decke, U), { p: [(xl + xr) / 2, hoch, (zr + zv) / 2], cast: false }));
  // Schattenwerfer hinter der Kamera: Fensterpfosten (senkrechter Streifen am Tisch), schraege Oberkante
  if (blenden) { const s = M.sonne, z = 5, an = (x, y, z0) => [x + (s[0] / s[2]) * (z - z0), y + (s[1] / s[2]) * (z - z0), z]; if (s[2] > 0) { const a = an(-0.06, 0.6, 1.5), b = an(-0.9, 2.55, -0.2); g.add(T.blende(kiste(0.3, 14, 0.05), [a[0], a[1], z]), T.blende(kiste(14, 5, 0.05), [b[0] - 1.5, b[1] + 2.6, z], [0, 0, 0.2]), T.blende(kiste(6, 14, 0.05), [an(-2.3, 0, 0)[0] - 3, 5, z])); } }
  return { scene, gruppe: g, U, M, licht: L, look: M.look, holz: hz, dunkel: dk, masse: { xl, xf, xr, zr, zv, hoch } };
}
// Schreibtisch: Holzkorpus, rosig glaenzende Kante, Goldlinie, gruenes Leder; Sitzplatz hinten (z klein)
export function schreibtisch(U, { x0 = -0.92, x1 = 1.75, z0 = 0.42, z1 = 1.52, h = 0.78, plakette, platte = 0x74c2a4, holz = 0xbd6e45, schubladen = true } = {}) {
  const g = new THREE.Group(), b = x1 - x0, t = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, id = newId();
  const H = (w, q, seed = 2, c = holz) => stoff(c, U, { map: T.holzTex({ seed, quer: true, rep: [Math.max(1, w / 1.4), Math.max(0.3, q / 0.7)] }), roughness: 0.42, envMapIntensity: 0.7 });
  g.add(mesh(rund(b, 0.055, t, 0.012), H(b, 0.3, 2, 0xe08c78), { p: [cx, h - 0.0275, cz] }));
  g.add(mesh(kiste(b - 0.14, 0.006, t - 0.14), stoff(platte, U, { map: T.narbTex({ rep: [b * 2.6, t * 2.6], koern: 0.8, tiefe: 0.3 }), roughness: 0.62, envMapIntensity: 0.5 }), { p: [cx, h + 0.001, cz] }));
  const gold = stoff(0xe2b02a, U, { roughness: 0.35, metalness: 0.4, envMapIntensity: 1 });
  g.add(mesh(kiste(b - 0.02, 0.06, t - 0.03), H(b, 0.1, 2, 0xb8623e), { p: [cx, h - 0.085, cz], oid: id }), mesh(kiste(b, 0.014, t - 0.005), gold, { p: [cx, h - 0.092, cz], oid: id }));
  const zf = z1 - 0.05, uh = h - 0.12;
  g.add(mesh(kiste(b - 0.06, uh, t - 0.12), H(b, 0.8, 2), { p: [cx, uh / 2, cz - 0.005] }));
  if (schubladen) {
    const s0 = x0 + 0.05, sb = 0.52;
    for (let i = 0; i < 3; i++) { const y = uh - 0.12 - i * 0.215; g.add(mesh(rund(sb, 0.2, 0.03, 0.006), H(sb, 0.2, 3 + i), { p: [s0 + sb / 2, y, zf] }), mesh(rund(0.15, 0.022, 0.026, 0.006), gold, { p: [s0 + sb / 2, y, zf + 0.028] })); }
    g.add(mesh(kiste(b - sb - 0.2, uh - 0.1, 0.03), H(1.6, 0.6, 5), { p: [s0 + sb + 0.06 + (b - sb - 0.2) / 2, uh / 2 - 0.02, zf - 0.008] }), mesh(kiste(b - sb - 0.32, uh - 0.24, 0.02), H(1.5, 0.5, 6, 0xd27f48), { p: [s0 + sb + 0.06 + (b - sb - 0.2) / 2, uh / 2 - 0.02, zf + 0.012] }));
  }
  if (plakette) { const t2 = T.maltuch(720, 180, (c, w, q) => { const v = c.createLinearGradient(0, 0, w, q); v.addColorStop(0, '#f7dc68'); v.addColorStop(0.5, '#dcb035'); v.addColorStop(1, '#f1cf55'); c.fillStyle = v; c.fillRect(0, 0, w, q); c.strokeStyle = '#7d5f12'; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, q - 18); T.text(c, plakette[0], w / 2 + 40, q * 0.38, { g: 74, max: w - 180, c: '#2e2207' }); if (plakette[1]) T.text(c, plakette[1], w / 2 + 40, q * 0.74, { g: 42, b: '', max: w - 200, c: '#4a3a10' }); c.fillStyle = '#2e2207'; c.beginPath(); c.arc(74, q / 2, 26, PI, 0); c.fill(); c.fillRect(42, q / 2, 64, 9); c.fillRect(52, q / 2 + 15, 44, 6); }).male('x'); g.add(mesh(kiste(0.46, 0.115, 0.012), gold, { p: [0.22, 0.31, zf + 0.03] }), mesh(new THREE.PlaneGeometry(0.453, 0.108), stoff(0xffffff, U, { map: t2, roughness: 0.35 }), { p: [0.22, 0.31, zf + 0.0365], cast: false })); }
  g.userData = { h, x0, x1, z0, z1 };
  return g;
}
// Chefsessel, Rueckenlehne ragt hinter dem Kopf hervor; Sitzflaeche bei y=0.48
export function chefsessel(U, { farbe = 0x1c1c26, breit = 0.54, hoch = 1.42 } = {}) {
  const l = stoff(farbe, U, { map: T.narbTex({ rep: [2, 3], koern: 1.2, tiefe: 0.4 }), roughness: 0.42, envMapIntensity: 1.1 }), g = new THREE.Group(), id = newId();
  const lehne = lege(G(mesh(rund(breit, hoch - 0.5, 0.13, 0.055, 4), l, { p: [0, (hoch - 0.5) / 2, 0], oid: id }), mesh(rund(breit - 0.02, 0.18, 0.15, 0.06, 4), l, { p: [0, hoch - 0.56, 0.02] })), [0, 0.5, -0.2], [-0.05, 0, 0]);
  const K = []; for (const y of [0.18, 0.36, 0.54]) for (const x of [-0.2, 0.2]) K.push({ p: [x, y, 0.066] }); lehne.add(T.instanzen(new THREE.SphereGeometry(0.009, 8, 6), stoff(0x4c4c5c, U, { roughness: 0.3 }), K));
  g.add(lehne, mesh(rund(breit, 0.11, 0.5, 0.045, 4), l, { p: [0, 0.44, 0.04] }), mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 12), stoff(0x999ba8, U, { metalness: 0.7, roughness: 0.3 }), { p: [0, 0.22, 0] }));
  for (const x of [-1, 1]) g.add(mesh(rund(0.055, 0.045, 0.34, 0.02), l, { p: [x * (breit / 2 + 0.02), 0.66, 0.02] }), mesh(kiste(0.03, 0.2, 0.05), l, { p: [x * (breit / 2 + 0.02), 0.55, 0.0] }));
  for (let i = 0; i < 5; i++) g.add(mesh(rund(0.045, 0.04, 0.3, 0.015), stoff(0x2a2a34, U), { p: [Math.sin(i * 1.257) * 0.15, 0.05, Math.cos(i * 1.257) * 0.15], r: [0, i * 1.257, 0] }));
  return g;
}
// Holzmodell der Limousine (Laenge 0.42) mit offenem Kofferraum: klappe(u); Fluegel: fluegel()
export function modellauto(U, farbe = 0xc9853e) {
  const h = stoff(farbe, U, { map: T.holzTex({ seed: 5, quer: true }), roughness: 0.55 }), d = stoff(0x4a2a16, U), g = new THREE.Group(), id = newId();
  g.add(mesh(T.profil([[-0.21, 0.03], [0.21, 0.03], [0.21, 0.082], [0.09, 0.098], [-0.1, 0.098], [-0.1, 0.05], [-0.2, 0.05], [-0.21, 0.09]].map(([z, y]) => [z, y]), 0.17, { fase: 0.004, rund: 0.012 }), h, { r: [0, PI / 2, 0], oid: id }), mesh(T.profil([[-0.1, 0.095], [0.1, 0.095], [0.045, 0.15], [-0.07, 0.15]], 0.145, { fase: 0.004, rund: 0.014 }), h, { r: [0, PI / 2, 0], oid: id }));
  for (const z of [-0.08, 0.08]) g.add(mesh(kiste(0.12, 0.034, 0.004), d, { p: [-0.012, 0.122, z * 0.93] })); g.add(mesh(kiste(0.11, 0.01, 0.13), d, { p: [-0.152, 0.052, 0] }));
  for (const x of [-0.13, 0.13]) for (const z of [-0.09, 0.09]) g.add(mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.024, 20).rotateX(PI / 2), d, { p: [x, 0.034, z] }));
  const kl = G(mesh(rund(0.115, 0.012, 0.16, 0.004), h, { p: [-0.056, 0, 0] })); kl.position.set(-0.098, 0.1, 0); g.add(kl); g.userData.klappe = (u) => { kl.rotation.z = -1.25 * u; }; g.userData.klappe(1);
  return g; // blickt nach +x
}
export function spielfluegel(U) {
  const s = stoff(0x15151c, U, { roughness: 0.2, envMapIntensity: 1.2 }), sh = new THREE.Shape(); sh.moveTo(-0.07, 0); sh.lineTo(0.07, 0); sh.lineTo(0.07, 0.05); sh.bezierCurveTo(0.07, 0.1, 0.02, 0.09, 0.0, 0.13); sh.bezierCurveTo(-0.02, 0.16, -0.07, 0.15, -0.07, 0.11); sh.closePath();
  const e = (d) => new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 10 }).rotateX(-PI / 2), g = G(mesh(e(0.03), s, { p: [0, 0.06, 0] }), mesh(kiste(0.13, 0.006, 0.026), stoff(0xffffff, U), { p: [0, 0.076, 0.012] }));
  const dl = G(mesh(e(0.004), s, { p: [0.07, 0, 0] })); dl.position.set(-0.07, 0.092, 0); dl.rotation.z = 0.6; g.add(dl); for (const [x, z] of [[-0.055, -0.01], [0.055, -0.01], [-0.04, -0.12]]) g.add(mesh(new THREE.CylinderGeometry(0.005, 0.003, 0.06, 8), s, { p: [x, 0.03, z] }));
  for (let i = 0; i < 9; i++) g.add(mesh(kiste(0.006, 0.005, 0.015), stoff(0x111116, U), { p: [-0.056 + i * 0.014, 0.081, 0.008], cast: false }));
  return g;
}
export function fahne(U, { farben = ['#1f3f8f', '#f4f1ea', '#1f3f8f'], h = 2.3 } = {}) { // ohne Wappen, nur Streifen
  const t = canvasTex(256, 256, (c) => { farben.forEach((f, i) => { c.fillStyle = f; c.fillRect((i * 256) / farben.length, 0, 256 / farben.length + 1, 256); }); });
  const Z = []; for (let i = 0; i <= 14; i++) { const r = [], v = i / 14; for (let j = 0; j <= 24; j++) { const u = j / 24, w = 0.12 + 0.3 * v; r.push([u * w * 1.3 - 0.02, -v * 1.35 - u * 0.12 * (1 - v), Math.sin(u * 15 + v * 1.2) * 0.045 * (0.3 + v)]); } Z.push(r); }
  return G(mesh(new THREE.CylinderGeometry(0.014, 0.014, h, 12), stoff(0xb8863a, U, { roughness: 0.35, metalness: 0.4 }), { p: [0, h / 2, 0] }), mesh(new THREE.SphereGeometry(0.035, 14, 10), stoff(0xe8b93a, U, { roughness: 0.3, metalness: 0.4 }), { p: [0, h + 0.03, 0] }), mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.04, 24), stoff(0x33262a, U), { p: [0, 0.02, 0] }), mesh(T.gitter(Z, { uv: (q, i, j) => [j / 24, 1 - i / 14] }), stoff(0xffffff, U, { map: t, side: THREE.DoubleSide, roughness: 0.8 }), { p: [0, h - 0.08, 0] }));
}

const VORGABE = {
  versicherung: { schild: { zeilen: ['DAYS SINCE', "DALE'S LAST", 'NECK INJURY'], von: 2, nach: 0 }, plakette: ['FRONT ROAD', 'CASUALTY'], raster: [1, 6] },
  rathaus: { schild: { zeilen: ['CARS TOWED', 'THIS MONTH'], von: 18, nach: 19, stellen: 2 }, plakette: ['CITY HALL', 'LOST & STOLEN'], raster: [1, 6] },
  dmv: { schild: { zeilen: ["GRANDMA'S", 'CARS'], von: 39, nach: 40, stellen: 2 }, plakette: ['MOTOR VEHICLES', 'TITLES & TRANSFERS'], raster: [8, 5] },
  arbeitszimmer: { raster: [0, 0] },
};
export function buero(R, o = {}) {
  const art = o.art || 'versicherung', V = VORGABE[art], stimmung = o.stimmung || (art === 'arbeitszimmer' ? 'nacht' : 'tag');
  if (art === 'arbeitszimmer') return arbeitszimmer(R, { ...o, stimmung });
  const [sp, rh] = o.raster || V.raster, dmv = sp > 2, bw = dmv ? 0.27 : 0.3, bh = dmv ? 0.38 : 0.49, ax = dmv ? 0.31 : 0.4, ay = dmv ? 0.43 : 0.525, xl = o.xl ?? (dmv ? -0.45 - sp * ax - 0.25 : art === 'rathaus' ? -2.6 : -1.12);
  const B = rohbau(R, { stimmung, xl, ...(o.raum || {}) }), { gruppe: g, U } = B, zr = B.masse.zr;
  // Bilder an der Holzwand
  const bilder = [], std = art === 'versicherung' ? [unfall(0), unfall(1), unfall(2), unfall(3), unfall(4), unfall(5)] : art === 'dmv' ? null : [0, 1, 2, 3, 4, 5].map((i) => T.portraet({ g1: ['#8a7a54', '#5a6a7a', '#7a5a4a'][i % 3], figur: { haar: ['#dcd8d0', '#653c30', '#23222b'][i % 3], hemd: ['#26304e', '#5a2a30', '#2a4a3a'][i % 3], brille: i % 2 ? 'rund' : undefined } }));
  const mal = (i) => o.bilder?.[i] || (typeof o.bild === 'function' ? o.bild(i) : null) || (std ? std[i % std.length] : T.omaBild(i));
  const wandG = new THREE.Group(); wandG.position.z = zr; g.add(wandG); const haken = [];
  for (let i = 0; i < sp * rh; i++) { const s = i % sp, z = (i / sp) | 0, r = T.rahmen(U, mal(i), { b: bw, h: bh, passe: dmv ? 0.028 : 0.045, leucht: dmv ? 0.3 : 0.75, tafel: dmv ? '#' + (i + 1) : undefined }), x = (dmv ? -0.62 : -0.6) - (dmv ? sp - 1 - s : s) * ax, y = (dmv ? 2.72 : 3.42) - z * ay; r.position.set(x, y, 0); r.userData.ort = [x, y]; wandG.add(r); bilder.push(r); }
  const tisch = schreibtisch(U, { plakette: o.plakette === undefined ? V.plakette : o.plakette, ...(o.tisch || {}) }); g.add(tisch); const H = tisch.userData.h + 0.004;
  const stuhl = chefsessel(U, o.stuhl); stuhl.position.x = 0.03; g.add(stuhl);
  const schild = T.klappschild(U, { ...V.schild, ...(o.schild || {}) }); schild.position.set(-0.41, H, 0.72); schild.rotation.y = 0.1; schild.scale.setScalar(0.8); if (o.schild !== false) g.add(schild);
  const tel = T.telefon(U); tel.position.set(0.37, H, 0.72); tel.rotation.y = -0.22; tel.scale.setScalar(0.86); g.add(tel);
  const st = T.stift(U); st.position.set(0.35, H, 1.12); st.rotation.y = 0.05; g.add(st);
  const akten = T.aktenstapel(U, { n: o.akten ?? (art === 'versicherung' ? 4 : 24), mappen: art === 'versicherung' ? 0 : 5 }); akten.position.set(-0.74, H, 0.98); akten.rotation.y = 0.12; g.add(akten);
  if (art !== 'versicherung') { const a2 = T.aktenstapel(U, { n: 18, mappen: 4, seed: 9 }); a2.position.set(1.12, H, 0.8); a2.rotation.y = -0.2; g.add(a2); }
  const sp2 = T.belegspiess(U); sp2.position.set(-0.8, H, 0.55); g.add(sp2);
  const lampe = T.banklampe(U); lampe.position.set(0.98, H, 0.56); lampe.rotation.y = -0.5; g.add(lampe);
  const extra = {};
  if (art === 'rathaus' || o.tafel) { // Tafel an der Holzwand links neben den Bildern
    const w = 1.35, h = 1.35, tafel = T.kreidetafel(U, { b: w, h, farbe: '#24523f', zeichne: o.tafel || liste("IN DALE'S TRUNK", ['TV', 'WATCH', 'FUR COAT', 'CANOE', 'PIANO ?!']) }); tafel.position.set(-1.68, 1.95, zr); g.add(tafel); extra.tafel = tafel;
  }
  if (art === 'rathaus') { extra.auto = modellauto(U); extra.fluegel = spielfluegel(U); extra.auto.position.set(0.08, H, 1.12); extra.auto.rotation.y = 0.35; extra.fluegel.position.set(-0.2, H, 1.16); g.add(extra.auto, extra.fluegel); const f = fahne(U); f.position.set(-0.98, 0, zr + 0.3); g.add(f); st.position.set(0.45, H, 0.98); }
  if (art === 'dmv') { const n = nummernanzeige(o.nummer ?? '847'); n.position.set(0.62, 3.1, zr + 0.05); g.add(n); extra.nummer = n; }
  const teile = { tisch, stuhl, schild, telefon: tel, stift: st, akten, lampe, rahmen: bilder, ...extra };
  const nah = dmv ? undefined : 0;
  return {
    scene: B.scene, gruppe: g, look: B.look, U, teile, raum: B,
    punkte: { sitz: [0, 0.5, 0.06], kopf: [0, 1.2, 0.08], besucher: [0.35, 0, 2.6], tischkante: [0, H, 1.5], tischmitte: [0.1, H, 1.0], telefon: [0.37, H + 0.12, 0.7], ohr: [0.3, 1.18, 0.12], schild: [-0.41, H + 0.3, 0.79], wand: [-1.7, 1.9, zr + 0.05], assistent: [-0.95, 0, 0.1] },
    kameras: { weit: [[-0.2, 1.66, 4.9], [-0.16, 1.38, 0], 40], nah: [[0.27, 1.6, 3.5], [-0.06, 1.15, 0], 40], sehrnah: [[0.06, 1.46, 2.85], [0.04, 1.36, 0], 40], wand: [[0.1, 1.75, 4.6], [-1.6, 1.85, -0.9], 48], tisch: [[-0.35, 1.5, 2.3], [-0.05, 0.85, 1.0], 42], schulter: [[0.9, 1.75, 3.6], [-0.05, 1.15, 0], 42], schild: [[-0.2, 1.3, 2.0], [-0.47, 1.0, 0.76], 34] },
    // z = {klapp, von, nach, hoerer, hoererZiel, bilder, durchbiegen, modell}
    zeige(t = 0, cam, z = {}) {
      const s = { ...V.schild, ...(o.schild || {}) }; schild.userData.setze(z.von ?? s.von, z.nach ?? s.nach, z.klapp ?? 0);
      tel.userData.abheben(z.hoerer ?? 0, z.hoererZiel || [-0.24, 0.32, -0.48], z.hoererDreh || [0, 0.15, 1.45]);
      if (z.bilder != null || z.durchbiegen) { const n = z.bilder ?? bilder.length, k = z.durchbiegen ?? 0; bilder.forEach((r, i) => { const u = clamp(n - i), [x, y] = r.userData.ort, f = 1 - (1 - u) ** 3; r.visible = u > 0; const mx = (x + 0.62 + (sp * ax) / 2) / (sp * ax * 0.5); r.position.set(x, y + (1 - f) * 0.1 - k * 0.1 * Math.max(0, 1 - mx * mx), (1 - f) * 0.5 + k * 0.05); r.rotation.z = (1 - f) * 0.25 + Math.sin(u * 14) * 0.05 * (1 - u) * (u > 0 ? 1 : 0) + k * 0.05 * Math.sin(i * 2.4); }); }
      if (extra.auto && z.modell != null) extra.auto.userData.klappe(z.modell);
    },
  };
}
const unfall = (i) => T.unfallBild([{ ort: 'warm', figur: { arme: 'huefte' }, ax: 1.05 }, { ort: 'strasse', figur: { arme: 'runter' }, ax: 0.95 }, { ort: 'nacht', figur: { arme: 'huefte' }, ax: 1.0 }, { ort: 'warm', figur: { arme: 'winkt' }, ax: 1.05 }, { ort: 'stadt', figur: { arme: 'jubel', gesicht: 'aua' }, ax: 1.0 }, { ort: 'abend', figur: { arme: 'hals', gesicht: 'aua' }, ax: 0.95 }][i % 6]);
export const liste = (titel, Z, { haken = false } = {}) => (c, w, h) => { const o = { a: 'left', c: '#f2f5ee', f: FONTK }; T.text(c, titel, w / 2, h * 0.13, { g: h * 0.105, c: '#fff6cf', f: FONTK, max: w * 0.9 }); c.strokeStyle = '#fff6cf'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.07, h * 0.215); c.quadraticCurveTo(w * 0.5, h * 0.23, w * 0.93, h * 0.212); c.stroke(); Z.forEach((s, i) => { const y = h * (0.33 + i * (0.62 / Z.length)); T.text(c, '– ' + s, w * 0.12, y, { ...o, g: Math.min(h * 0.105, (h * 0.5) / Z.length), max: w * 0.8 }); if (haken) T.text(c, '✓', w * 0.86, y, { ...o, g: h * 0.09 }); }); };
const FONTK = '"Caladea","FreeSerif",serif';
// Leuchtanzeige NOW SERVING
export function nummernanzeige(n = '847', titel = 'NOW SERVING') {
  const t = T.maltuch(640, 300, (c, w, h, k) => { c.fillStyle = '#140c10'; c.fillRect(0, 0, w, h); T.text(c, titel, w / 2, 54, { g: 48, f: T.SANS, c: '#e9e4da' }); T.text(c, k, w / 2, 186, { g: 190, f: T.MONO, c: '#ff3a24' }); }); t.male(String(n));
  const g = G(mesh(rund(0.8, 0.4, 0.08, 0.02), mat(0x1a1820, { roughness: 0.4 }), {}), mesh(new THREE.PlaneGeometry(0.75, 0.35), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.5, 1.5, 1.5) }), { p: [0, 0, 0.0405], cast: false })); g.userData.setze = (k) => t.male(String(k)); return g;
}

// Arbeitszimmer des Ruhigen: Nacht, nur Schreibtischlampe, Regen am Fenster, Regale, Tafel, Notizbuch, Medaille als Untersetzer
function arbeitszimmer(R, o) {
  const B = rohbau(R, { stimmung: o.stimmung, xl: -2.5, xf: 0.62, xr: 3.0, pfosten: [1.5, 2.4], bruestung: 0.85, holz: 0x7c4a30, blenden: o.stimmung !== 'nacht', weite: 4.5, ...(o.raum || {}) }), { gruppe: g, U } = B, zr = B.masse.zr; if (o.stimmung === 'nacht') U.uFuell.value.setRGB(0.1, 0.075, 0.12);
  const tisch = schreibtisch(U, { x0: -1.1, x1: 1.2, z0: 0.42, z1: 1.32, platte: 0x6b8f6a, holz: 0x8f5430, plakette: null }), H = tisch.userData.h + 0.004; g.add(tisch);
  const stuhl = chefsessel(U, { farbe: 0x5a3424, hoch: 1.12, breit: 0.46 }); g.add(stuhl);
  const tafel = T.kreidetafel(U, { b: 1.7, h: 1.08, zeichne: o.tafel || T.formeln }); tafel.position.set(-0.45, 1.86, zr); g.add(tafel);
  const r1 = T.buecherregal(U, { b: 1.05, h: 2.6, faecher: 7 }), r2 = T.buecherregal(U, { b: 1.5, h: 2.6, faecher: 7, seed: 11 }); r1.position.set(-1.93, 0, zr + 0.16); r2.position.set(-2.3, 0, 0.4); r2.rotation.y = PI / 2; g.add(r1, r2);
  const lampe = T.gelenklampe(U, { staerke: 2.6 }); lampe.position.set(-0.62, H, 0.66); g.add(lampe);
  const schein = new THREE.PointLight(0xffb468, 4.2, 7, 1.3); schein.position.set(-0.2, 1.35, 0.95); g.add(schein);
  const buch = notizbuch(U, o.notiz); buch.position.set(-0.12, H, 0.98); buch.rotation.y = 0.12; g.add(buch);
  const blei = T.stift(U, { art: 'blei' }); blei.position.set(0.2, H, 1.0); blei.rotation.y = -0.6; g.add(blei);
  const med = T.medaille(U, { r: 0.082, zeichne: o.medaille }); med.position.set(0.46, H, 0.94); g.add(med);
  const tas = T.tasse(U, { farbe: 0xe9e6dc }); g.add(tas);
  const akten = T.aktenstapel(U, { n: 16, mappen: 6 }); akten.position.set(0.88, H, 0.7); akten.rotation.y = -0.15; g.add(akten);
  const b3 = [[0.3, 0.05, 0.22, 0x8b1e2d], [0.27, 0.045, 0.2, 0x1f4e79], [0.25, 0.05, 0.19, 0xc58b2a]]; let y = H; b3.forEach(([w, h, d, c], i) => { g.add(mesh(rund(w, h, d, 0.006), stoff(c, U), { p: [-0.88, y + h / 2, 0.92], r: [0, 0.2 - i * 0.16, 0] })); y += h; });
  const regen = fensterregen(2.4, 2.8); regen.position.set(1.82, 2.26, zr + 0.0); if (o.stimmung === 'nacht' || o.stimmung === 'regen') g.add(regen);
  const medOrt = [0.46, H, 0.94], teile = { tisch, stuhl, tafel, lampe, buch, stift: blei, medaille: med, tasse: tas, regen, schein };
  return {
    scene: B.scene, gruppe: g, look: B.look, U, raum: B, teile,
    punkte: { sitz: [0, 0.5, 0.06], kopf: [0, 1.2, 0.08], buch: [-0.12, H + 0.02, 0.98], tasse: [0.46, H + 0.01, 0.94], medaille: medOrt, tafel: [-0.45, 1.86, zr + 0.05], lampe: [-0.45, H + 0.55, 0.68], besucher: [0.4, 0, 2.4] },
    kameras: { buch: [[0.0, 1.36, 1.5], [-0.05, H, 0.955], 44], weit: [[0.25, 1.75, 4.2], [-0.1, 1.42, 0], 44], nah: [[0.15, 1.5, 2.9], [0, 1.28, 0], 42], medaille: [[0.6, 1.12, 1.42], [0.46, H + 0.02, 0.94], 34], tafel: [[-0.3, 1.8, 2.4], [-0.45, 1.8, -0.9], 40] },
    // z = {lampe 0..1, notiz (Schluessel fuer die Zeichenfunktion, z. B. Fortschritt), tasseHoch 0..1, blick}
    zeige(t = 0, cam, z = {}) {
      const an = z.lampe ?? 1; lampe.userData.an(an); schein.intensity = 2.4 * an; const k = clamp(z.tasseHoch ?? 0), v = k * k * (3 - 2 * k), p = z.tasseOrt || [0.06, 1.16, 0.42]; tas.position.set(lerp(medOrt[0], p[0], v), lerp(H + 0.0095, p[1], v), lerp(medOrt[2], p[2], v));
      if (z.notiz !== undefined) buch.userData.male(z.notiz); regen.userData.zeige(t);
    },
  };
}
// Offenes Notizbuch (liegt), rechte Seite per Zeichenfunktion (c,w,h,u); male(u) zeichnet nur bei Aenderung neu
export function notizbuch(U, fn = (c, w, h, u) => bleistift90(c, w, h, u), { b = 0.36, t = 0.25 } = {}) {
  const g = new THREE.Group(), seite = (links) => { const Z = []; for (let i = 0; i <= 2; i++) { const r = []; for (let j = 0; j <= 16; j++) { const u = j / 16, x = links ? -u : u; r.push([x * (b / 2), 0.016 + 0.012 * Math.sin(Math.min(1, u * 2.4) * PI) * (1 - u * 0.4) + 0.004 * (1 - u), (i / 2 - 0.5) * t]); } if (links) r.reverse(); Z.push(r); } return T.gitter(Z, { uv: (q, i, j) => [j / 16, 1 - i / 2] }); };
  const grund = (c, w, h) => { c.fillStyle = '#fbf7ea'; c.fillRect(0, 0, w, h); T.papierKorn(c, w, h, 0.8); c.strokeStyle = 'rgba(90,140,200,.35)'; c.lineWidth = 2; for (let y = 90; y < h; y += 52) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } };
  const re = T.maltuch(900, 1240, (c, w, h, u) => { grund(c, w, h); fn(c, w, h, u ?? 1); const q = c.createLinearGradient(0, 0, 130, 0); q.addColorStop(0, 'rgba(60,40,20,.4)'); q.addColorStop(1, 'rgba(60,40,20,0)'); c.fillStyle = q; c.fillRect(0, 0, 130, h); }), li = T.maltuch(900, 1240, (c, w, h) => { grund(c, w, h); c.globalAlpha = 0.75; T.text(c, '20 → ok', 90, 140, { a: 'left', g: 84, f: FONTK, b: '', stil: 'italic', c: '#3a3a44' }); c.strokeStyle = '#3a3a44'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 60; i++) { const x = 90 + i * 12, y = 560 - 130 * Math.exp(-(((i - 30) / 12) ** 2)); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); T.text(c, 'F = m v² / r', 90, 760, { a: 'left', g: 84, f: FONTK, b: '', stil: 'italic', c: '#3a3a44' }); c.globalAlpha = 1; const q = c.createLinearGradient(w - 130, 0, w, 0); q.addColorStop(0, 'rgba(60,40,20,0)'); q.addColorStop(1, 'rgba(60,40,20,.4)'); c.fillStyle = q; c.fillRect(w - 130, 0, 130, h); }); re.male(1); li.male('x');
  g.add(mesh(rund(b + 0.02, 0.012, t + 0.02, 0.004), stoff(0x7a2430, U), { p: [0, 0.005, 0] })); const id = newId(); g.add(mesh(seite(true), stoff(0xffffff, U, { map: li, side: THREE.DoubleSide }), { oid: id }), mesh(seite(false), stoff(0xffffff, U, { map: re, side: THREE.DoubleSide }), { oid: id }));
  for (const k of [-1, 1]) g.add(mesh(kiste(b / 2 - 0.002, 0.006, t - 0.002), stoff(0xe9e2cd, U), { p: [k * (b / 4), 0.0125, 0] }));
  g.userData.male = (u) => re.male(u); return g;
}
// Bleistift schreibt '90' und unterstreicht einmal (u 0..1)
export function bleistift90(c, w, h, u = 1, zahl = '90') {
  c.strokeStyle = '#34343c'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 17; const x = w * 0.27, y = h * 0.4, s = w * 0.3;
  const Z = { 9: [[0.72, 0.28], [0.5, 0.02], [0.18, 0.12], [0.12, 0.4], [0.34, 0.56], [0.62, 0.44], [0.72, 0.26], [0.7, 0.6], [0.6, 1.0]], 0: [[0.46, 0.0], [0.16, 0.2], [0.12, 0.62], [0.34, 1.0], [0.66, 0.86], [0.78, 0.44], [0.66, 0.08], [0.44, 0.0]], 2: [[0.12, 0.24], [0.3, 0.02], [0.62, 0.06], [0.7, 0.34], [0.4, 0.7], [0.1, 1.0], [0.78, 0.97]], 5: [[0.7, 0.02], [0.26, 0.02], [0.2, 0.44], [0.52, 0.38], [0.74, 0.64], [0.56, 0.96], [0.14, 0.94]] };
  const zuege = [...String(zahl)].map((q, i) => Z[q].map(([a, b]) => [x + (i + a) * s * 0.9, y + b * s * 1.35])); zuege.push([[x - s * 0.1, y + s * 1.62], [x + s * 0.8, y + s * 1.66], [x + s * 1.85, y + s * 1.58]]);
  const n = zuege.length; zuege.forEach((P, i) => { const a = clamp(u * n - i); if (a <= 0) return; const K = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(p[0], p[1], 0))), m = 40; c.beginPath(); for (let k = 0; k <= m * a; k++) { const q = K.getPoint(k / m); k ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); } c.stroke(); });
}
// Regen auf einer Scheibe (Breite x Hoehe in Metern): Tropfen und Rinnsale, nur von t abhaengig
export function fensterregen(b, h, { dichte = 1, hell = 0xdcecff } = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, g: { value: new THREE.Vector2(b, h) }, f: { value: new THREE.Color(hell) }, d: { value: dichte } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 u; uniform float t,d; uniform vec2 g; uniform vec3 f; float H(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float tropfen(vec2 p,float s,float w){ vec2 c=floor(p/s), q=fract(p/s)-.5; float r=H(c), k=fract(t*.23+r*7.); vec2 o=vec2(H(c+3.)-.5,H(c+9.)-.5)*.6; float a=.12+.2*H(c+5.); float l=length((q-o)*vec2(1.,.8)); return step(r,w)*smoothstep(a,a*.6,l)*(1.-smoothstep(.8,1.,k))*(.35+.65*smoothstep(-a,a,(q-o).y+(q-o).x*.4)); }
    float rinne(vec2 p){ float s=.11; float c=floor(p.x/s), r=H(vec2(c,4.)); float x=fract(p.x/s)-.5+.25*sin(p.y*9.+r*20.)*.6; float v=.25+r*.5; float y=fract(p.y*.55+t*v*.5+r*9.); return step(r,.55)*smoothstep(.09,.02,abs(x))*smoothstep(0.,.05,y)*smoothstep(.42,.04,y); }
    void main(){ vec2 p=u*g; float a=tropfen(p,.05,.5*d)+.8*tropfen(p+7.3,.028,.5*d)+.55*rinne(p)*d; gl_FragColor=vec4(f*(.7+.6*a),clamp(a,0.,1.)*.5); }` });
  const x = mesh(new THREE.PlaneGeometry(b, h), m, { cast: false, recv: false }); x.renderOrder = 5; x.userData.zeige = (t) => { m.uniforms.t.value = t; }; return x;
}
