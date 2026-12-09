// Feste Gegenstaende: Streifenwagen (aussen + innen), Handy, eigene Beine, Feuer, Blut.
import { THREE, box, cyl, sph, grp, add, mat, glowMat, rnd, canvasTex } from '../lib.js';

// Streifenwagen. Ursprung = Mitte am Boden, faehrt nach +x. Links (Fahrer) = -z.
export function buildCruiser(parent) {
  const C = { g: grp(parent) }, g = C.g, navy = 0x121a2c, wht = 0xdfe3ea;
  box(g, 4.6, 0.5, 1.84, navy, 0, 0.55, 0); for (const s of [1, -1]) box(g, 1.9, 0.42, 0.03, wht, -0.15, 0.6, s * 0.915);                 // Wanne, weisse Tueren
  box(g, 1.25, 0.14, 1.8, navy, 1.6, 0.86, 0); box(g, 1.0, 0.14, 1.8, navy, -1.75, 0.86, 0);             // Haube, Heck
  const lab = canvasTex(256, 64, (c) => { c.fillStyle = '#dfe3ea'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#1b3a8a'; c.font = '700 44px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POLIZEI', 128, 34); });
  for (const s of [1, -1]) { const p = add(g, new THREE.PlaneGeometry(1.5, 0.36), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.6 }), -0.15, 0.6, s * 0.935, false); if (s < 0) p.rotation.y = Math.PI; box(g, 4.62, 0.06, 0.02, 0x2b55c8, 0, 0.36, s * 0.925, false); }
  // Unterboden (von unten sichtbar), Raeder
  box(g, 4.4, 0.06, 1.7, 0x0a0b0d, 0, 0.3, 0); box(g, 3.2, 0.1, 0.12, 0x1a1a1c, 0.2, 0.25, 0.25); cyl(g, 0.05, 0.05, 2.6, 0x2a2a2c, -0.9, 0.24, -0.4, 6).rotation.z = Math.PI / 2;
  C.wheels = [[1.45, 0.86], [1.45, -0.86], [-1.45, 0.86], [-1.45, -0.86]].map(([x, z]) => { const w = cyl(g, 0.34, 0.34, 0.26, 0x0c0c0e, x, 0.34, z, 14); w.rotation.x = Math.PI / 2; const h = cyl(g, 0.17, 0.17, 0.27, 0x8a8d92, x, 0.34, z, 8); h.rotation.x = Math.PI / 2; return w; });
  // Kabine: Saeulen, Dach (zwei Haelften + Mittelteil, das aufreissen kann), Scheibenrahmen
  const pil = 0x0e1422;
  for (const s of [1, -1]) { for (const [x, tilt] of [[0.95, -0.5], [-0.15, 0], [-1.25, 0.45]]) { const b = box(g, 0.07, 0.62, 0.06, pil, x, 1.14, s * 0.84); b.rotation.z = tilt; } box(g, 2.4, 0.3, 0.05, navy, -0.15, 0.93, s * 0.9); box(g, 2.0, 0.04, 0.06, pil, -0.15, 1.44, s * 0.84); }
  C.roofF = box(g, 0.55, 0.05, 1.7, navy, 0.55, 1.45, 0); C.roofR = box(g, 0.75, 0.05, 1.7, navy, -0.78, 1.45, 0); C.roofM = box(g, 0.7, 0.05, 1.7, navy, -0.08, 1.45, 0);
  C.tear = grp(g, -0.08, 1.45, 0); for (let i = 0; i < 10; i++) { const s = i < 5 ? 1 : -1, t = add(C.tear, new THREE.ConeGeometry(0.1, 0.34, 3), navy, (i % 5 - 2) * 0.15, -0.08, s * (0.45 + rnd(i) * 0.25)); t.rotation.set(s * (2.2 + rnd(i * 3) * 0.5), 0, rnd(i * 7) - 0.5); } for (const s of [1, -1]) box(C.tear, 0.7, 0.05, 0.32, navy, 0, 0, s * 0.7); C.tear.visible = false;
  box(g, 0.56, 0.03, 1.66, 0x2a2f3a, 0.55, 1.42, 0, false); box(g, 0.76, 0.03, 1.66, 0x2a2f3a, -0.81, 1.42, 0, false); C.headliner = box(g, 0.72, 0.03, 1.66, 0x2a2f3a, -0.08, 1.42, 0, false);
  // Lichtbalken
  box(g, 0.26, 0.07, 1.2, 0x1a1a1c, -0.05, 1.5, 0); C.red = new THREE.MeshStandardMaterial({ color: 0x551111, emissive: 0xff2020, emissiveIntensity: 0 }); C.blue = new THREE.MeshStandardMaterial({ color: 0x111855, emissive: 0x2050ff, emissiveIntensity: 0 });
  add(g, new THREE.BoxGeometry(0.24, 0.13, 0.5), C.red, -0.05, 1.59, -0.33); add(g, new THREE.BoxGeometry(0.24, 0.13, 0.5), C.blue, -0.05, 1.59, 0.33);
  C.lr = new THREE.PointLight(0xff2020, 0, 45, 1.3); C.lr.position.set(-0.05, 2.0, -0.4); C.lb = new THREE.PointLight(0x2858ff, 0, 45, 1.3); C.lb.position.set(-0.05, 2.0, 0.4); g.add(C.lr, C.lb);
  // Scheinwerfer
  for (const s of [1, -1]) { sph(g, 0.1, glowMat(0xfff2cc, 2.5), 2.28, 0.62, s * 0.62, 1); box(g, 0.05, 0.1, 0.3, glowMat(0xff2a2a, 1.2), -2.3, 0.66, s * 0.65, false); }
  C.beam = new THREE.SpotLight(0xfff0d0, 0, 60, 0.42, 0.7, 1.1); C.beam.position.set(2.2, 0.8, 0); C.beam.target.position.set(14, 0.2, 0); g.add(C.beam, C.beam.target);
  // ---------- innen ----------
  const I = C.inside = grp(g), seat = 0x343846;
  box(I, 2.9, 0.05, 1.66, 0x111216, -0.15, 0.36, 0, false);
  for (const s of [-1, 1]) { box(I, 0.5, 0.14, 0.5, seat, 0.2, 0.62, s * 0.42); const b = box(I, 0.12, 0.62, 0.5, seat, -0.06, 0.98, s * 0.42); b.rotation.z = -0.12; box(I, 0.1, 0.2, 0.28, seat, -0.1, 1.33, s * 0.42); }
  box(I, 0.5, 0.14, 1.5, seat, -0.85, 0.6, 0); const rb = box(I, 0.12, 0.66, 1.5, seat, -1.14, 0.96, 0); rb.rotation.z = -0.15; box(I, 0.36, 0.06, 1.6, 0x14161b, -1.42, 1.0, 0);
  box(I, 0.34, 0.3, 1.64, 0x2a2d37, 1.08, 0.92, 0); box(I, 0.5, 0.05, 1.64, 0x1c1f27, 1.25, 1.06, 0);                 // Armaturenbrett
  C.dash = add(I, new THREE.PlaneGeometry(0.3, 0.1), glowMat(0x39d08a, 0.9), 0.905, 0.96, -0.42, false); C.dash.rotation.y = -Math.PI / 2;
  C.radio = add(I, new THREE.PlaneGeometry(0.22, 0.09), glowMat(0x3ddc84, 1.0), 0.905, 0.9, 0.05, false); C.radio.rotation.y = -Math.PI / 2;
  // Lenkrad als richtiges Teil: dicker Kranz, Nabe, drei Speichen, Lenksaeule
  C.wheel = grp(I, 0.8, 1.02, -0.42); C.wheel.rotation.z = -0.35; const rim = grp(C.wheel); C.rim = rim; C.rimR = 0.19;
  { const wm = 0x30333c, t0 = add(rim, new THREE.TorusGeometry(0.19, 0.027, 8, 28), wm); t0.rotation.y = Math.PI / 2; const hub = cyl(rim, 0.06, 0.06, 0.05, 0x3a3d47, 0, 0, 0, 12); hub.rotation.z = Math.PI / 2; add(rim, new THREE.CircleGeometry(0.035, 10), 0x4a4e5a, -0.027, 0, 0, false).rotation.y = -Math.PI / 2;
    for (const a of [Math.PI / 2, -Math.PI / 2, Math.PI]) { const sp = box(rim, 0.025, 0.17, 0.04, wm, 0, Math.cos(a) * 0.1, Math.sin(a) * 0.1); sp.rotation.x = a; } }
  cyl(C.wheel, 0.035, 0.04, 0.34, 0x15161b, 0.17, 0, 0, 8).rotation.z = Math.PI / 2;
  // Tacho, Mittelkonsole, Tuerverkleidung, Rueckspiegel, Scheibenrahmen
  for (const z of [-0.5, -0.34]) { const d = add(I, new THREE.CircleGeometry(0.06, 16), glowMat(0x9fd8ff, 0.55), 0.9, 1.0, z, false); d.rotation.y = -Math.PI / 2; const nd = box(I, 0.004, 0.05, 0.008, glowMat(0xff5a3a, 1.2), 0.895, 1.02, z, false); nd.rotation.x = z * 3; }
  box(I, 0.36, 0.16, 0.5, 0x262932, 1.02, 1.05, -0.42); box(I, 0.9, 0.3, 0.22, 0x20232b, 0.45, 0.7, 0); box(I, 0.05, 0.16, 0.05, 0x3a3d47, 0.5, 0.92, 0); sph(I, 0.035, 0x55585f, 0.5, 1.01, 0, 0);
  for (const s2 of [1, -1]) { box(I, 1.1, 0.36, 0.05, 0x23262e, 0.35, 0.92, s2 * 0.86); box(I, 0.3, 0.04, 0.09, 0x3a3d47, 0.35, 1.0, s2 * 0.82); const ap = box(I, 0.07, 0.75, 0.07, 0x14171f, 1.0, 1.2, s2 * 0.84); ap.rotation.z = -0.62; }
  box(I, 0.06, 0.05, 1.7, 0x14171f, 0.78, 1.42, 0); box(I, 0.03, 0.07, 0.24, 0x0c0d11, 0.72, 1.33, 0); add(I, new THREE.PlaneGeometry(0.22, 0.055), 0x5a6a8a, 0.703, 1.33, 0, false).rotation.y = -Math.PI / 2;
  // dein Schoss auf dem Fahrersitz (nur aus der Fahrersicht sichtbar)
  C.lap = grp(I); for (const s2 of [-1, 1]) { const th = box(C.lap, 0.46, 0.13, 0.15, 0x3b4252, 0.34, 0.8, -0.42 + s2 * 0.1); th.rotation.z = 0.18; const shn = box(C.lap, 0.12, 0.42, 0.13, 0x353b4a, 0.6, 0.58, -0.42 + s2 * 0.1); shn.rotation.z = -0.35; } C.lap.visible = false;
  // Gitter zwischen vorn und hinten
  C.cage = grp(I, -0.3, 0, 0); for (let i = 0; i < 9; i++) box(C.cage, 0.015, 0.62, 0.015, 0x3a3d44, 0, 1.12, -0.76 + i * 0.19, false); for (let j = 0; j < 4; j++) box(C.cage, 0.015, 0.015, 1.6, 0x3a3d44, 0, 0.84 + j * 0.19, 0, false);
  // Blutspritzer innen (Scheibe/Gitter), Einschussloch
  const bm = new THREE.MeshBasicMaterial({ color: 0x8f1016, side: THREE.DoubleSide }); C.blood = Array.from({ length: 16 }, (_, i) => { const w = i % 3 !== 0, b = add(I, new THREE.CircleGeometry(0.018 + rnd(i) * 0.04, 7), bm, w ? 0.9 : -0.29, (w ? 1.1 : 0.9) + rnd(i * 3) * (w ? 0.28 : 0.5), w ? 0.05 + rnd(i * 5) * 0.7 : -0.7 + rnd(i * 5) * 1.4, false); b.rotation.y = -Math.PI / 2; b.scale.y = 1 + rnd(i * 9) * 1.6; b.visible = false; return b; });
  C.holes = [0, 1, 2].map((i) => { const h = add(I, new THREE.CircleGeometry(0.025, 6), new THREE.MeshBasicMaterial({ color: 0x9fb4e8 }), 0.25 + i * 0.12, 1.415, -0.3 + i * 0.22, false); h.rotation.x = Math.PI / 2; h.visible = false; return h; });
  C.claws = [0, 1, 2, 3].map((i) => { const c = add(I, new THREE.ConeGeometry(0.018, 0.34, 5), 0xb8b09c, 0.1 + (i % 2) * 0.16, 1.42, -0.35 + i * 0.09); c.rotation.x = Math.PI; c.visible = false; return c; });
  return C;
}
export function blink(C, t, on = true) { const a = on && Math.floor(t * 5) % 2 === 0, b = on && !a; C.red.emissiveIntensity = a ? 3 : 0; C.blue.emissiveIntensity = b ? 3 : 0; C.lr.intensity = a ? 90 : 0; C.lb.intensity = b ? 90 : 0; }

// Handy mit leuchtendem Bildschirm (Notruf)
export function buildPhone(parent) {
  const P = { g: grp(parent), cv: document.createElement('canvas') }; P.cv.width = 256; P.cv.height = 512; P.tex = new THREE.CanvasTexture(P.cv); P.tex.colorSpace = THREE.SRGBColorSpace;
  box(P.g, 0.074, 0.15, 0.009, 0x0a0b0e, 0, 0, 0); add(P.g, new THREE.PlaneGeometry(0.068, 0.142), new THREE.MeshBasicMaterial({ map: P.tex }), 0, 0, 0.0052, false);
  P.light = new THREE.PointLight(0x9fd8c0, 0.25, 1.2, 2); P.light.position.set(0, 0, 0.1); P.g.add(P.light);
  P.draw = (state, sec) => { const c = P.cv.getContext('2d'); c.fillStyle = '#0d1a22'; c.fillRect(0, 0, 256, 512); c.fillStyle = '#9fb0b8'; c.font = '600 24px Inter, sans-serif'; c.textAlign = 'center'; c.fillText('NOTRUF', 128, 90); c.fillStyle = '#fff'; c.font = '700 84px Inter, sans-serif'; c.fillText('911', 128, 190); c.fillStyle = '#7fe0a8'; c.font = '500 26px Inter, sans-serif'; c.fillText(state === 'dial' ? 'wählt …' : `00:${String(Math.floor(sec)).padStart(2, '0')}`, 128, 250); c.fillStyle = '#e5332c'; c.beginPath(); c.arc(128, 410, 44, 0, 7); c.fill(); P.tex.needsUpdate = true; };
  return P;
}
// Eigene Beine in Ich-Perspektive: liegen nach +z, rechtes Schienbein falsch abgeknickt, Blut, Knochensplitter
export function buildLegs(parent) {
  const L = { g: grp(parent) }, jean = 0x2b3240, shoe = 0xd9dad6, bl = new THREE.MeshStandardMaterial({ color: 0x8f1016, roughness: 0.3 });
  const leg = (x) => { const g = grp(L.g, x, 0.09, 0); box(g, 0.15, 0.14, 0.44, jean, 0, 0, 0.22); const kn = grp(g, 0, 0, 0.44); sph(kn, 0.08, jean, 0, 0, 0, 1); const sh = grp(kn); box(sh, 0.12, 0.12, 0.42, jean, 0, 0, 0.21); box(sh, 0.11, 0.2, 0.1, shoe, 0, 0.05, 0.46); return { g, kn, sh }; };
  L.l = leg(0.11); L.r = leg(-0.11);
  L.blood = grp(L.r.kn); for (let i = 0; i < 6; i++) { const s = add(L.blood, new THREE.IcosahedronGeometry(0.03 + rnd(i) * 0.03, 0), bl, (rnd(i * 3) - 0.5) * 0.14, 0.05 + rnd(i * 5) * 0.04, (rnd(i * 7) - 0.5) * 0.16); s.scale.y = 0.5; }
  const bone = add(L.blood, new THREE.ConeGeometry(0.018, 0.11, 4), 0xe9e3d2, -0.03, 0.1, 0.02); bone.rotation.z = 0.5;
  L.pool = add(L.g, new THREE.CircleGeometry(0.22, 12), bl, -0.2, -0.085, 0.5, false); L.pool.rotation.x = -Math.PI / 2; L.pool.scale.set(1, 1.5, 1);
  // broken 0..1: wie weit das Schienbein weggeknickt ist
  L.set = (broken = 1, blood = 1, tw = 0) => { L.r.sh.rotation.y = -0.85 * broken; L.r.sh.rotation.z = 0.2 * broken; L.blood.visible = blood > 0; L.pool.visible = blood > 0; L.pool.scale.set(blood, blood * 1.5, 1); L.l.g.rotation.y = tw; };
  return L;
}
// Feuer: flackernde Kegel + Licht
export function buildFire(parent, n = 9) {
  const F = { g: grp(parent) }; F.fl = Array.from({ length: n }, (_, i) => { const c = add(F.g, new THREE.ConeGeometry(0.16, 0.6, 5), new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xffd75a : i % 3 === 1 ? 0xff8a1c : 0xe8451a, transparent: true, opacity: 0.92, depthWrite: false }), 0, 0, 0, false); return c; });
  F.light = new THREE.PointLight(0xff8a2a, 0, 28, 1.4); F.light.position.set(0, 1.2, 0.3); F.g.add(F.light);
  // h: Hoehe der Feuersaeule, w: Breite, k: Staerke 0..1
  F.set = (t, k = 1, h = 2.0, w = 0.5) => { F.g.visible = k > 0.01; F.fl.forEach((c, i) => { const q = (t * (1.3 + rnd(i) * 0.9) + rnd(i * 3)) % 1; c.position.set((rnd(i * 5) - 0.5) * w * 2 + Math.sin(t * 9 + i) * 0.04, 0.15 + q * h * (0.4 + rnd(i * 7) * 0.6), (rnd(i * 9) - 0.5) * w); c.scale.setScalar(k * (1.5 - q) * (0.8 + rnd(i * 11) * 0.8)); c.rotation.z = Math.sin(t * 7 + i) * 0.2; }); F.light.intensity = k * (70 + Math.sin(t * 31) * 18 + Math.sin(t * 17) * 12); };
  F.g.visible = false; return F;
}
// Blutlachen / dunkle Lachen am Boden
export function buildPools(parent, n = 4, color = 0x5d0a0f) { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.25 }); return Array.from({ length: n }, () => { const p = add(parent, new THREE.CircleGeometry(1, 14), m, 0, 0.02, 0, false); p.rotation.x = -Math.PI / 2; p.visible = false; p.put = (x, y, z, r, sq = 0.7) => { p.position.set(x, y, z); p.scale.set(r, r * sq, 1); p.visible = r > 0.01; }; return p; }); }
// kleine Spritzer in der Luft (z.B. bei Treffern)
export function buildSpray(parent, n = 14, color = 0x7c0d12) { const m = new THREE.MeshBasicMaterial({ color }); const S = Array.from({ length: n }, () => add(parent, new THREE.IcosahedronGeometry(0.035, 0), m, 0, 0, 0, false)); S.set = (t, x, y, z, k = 1, r = 0.6) => S.forEach((s, i) => { const q = (t * 2.4 + rnd(i)) % 1, a = rnd(i * 3 + Math.floor(t * 2.4 + rnd(i))) * 6.3; s.visible = k > 0 && rnd(i * 7 + Math.floor(t * 2.4 + rnd(i))) < k; s.position.set(x + Math.cos(a) * q * r, y + q * (0.8 - q * 1.4) * r + (rnd(i * 5) - 0.5) * 0.5, z + Math.sin(a) * q * r); s.scale.setScalar(1.3 - q); }); S.set(0, 0, 0, 0, 0); return S; }
