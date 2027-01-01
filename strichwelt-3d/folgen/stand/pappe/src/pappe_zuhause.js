// Folge "pappe": Edes Zimmer voller Beute. Sofa (-0.62|0|-1.55), Pappmann rechts daneben (0.8|0|-1.2), Rueckwand z=-2.2, Mondlicht von vorn links durch ein Fenster hinter der Kamera
import * as H from './pappe_hilfe.js';
import { THREE, PI, newId, mesh } from './pappe_hilfe.js';
import * as T from './innen_teile.js';
import { sofa, stehlampe } from './innen_wohnzimmer.js';
import { werkstoffe } from './aussen_bau.js';
import { tafel } from './orte_aussen.js';
import { Rad } from './pappe_rad.js';
import { moped, kuchen } from './pappe_dinge.js';
import { FARBEN } from './pappe_bahnhof.js';
const { rund, kiste, stoff } = T;
export const PX = [0.92, 0, -1.3];
export function zuhause(R, { nacht = false } = {}) {
  const scene = new THREE.Scene(), g = new THREE.Group(); scene.add(g); const U = T.regler({ hell: nacht ? 0.9 : 1, y0: 0, y1: 1.6, tief: 0.6, rand: nacht ? 0x0c1030 : 0x2a1830, fuell: nacht ? [0.05, 0.06, 0.13] : [0.08, 0.06, 0.06] }), W = werkstoffe({}), so = [-0.62, 0.62, 1.0];
  scene.add(T.himmelkuppel(0x10183c, 0x2a3a70, 0x3a4a80)); T.raumlicht(scene, R, { sonne: so, farbe: nacht ? 0xa8c4ff : 0xffb070, k: nacht ? 3.6 : 1.2, himmel: nacht ? 0x4a5ab0 : 0xffdcb8, boden: nacht ? 0x1c1c40 : 0x80503a, hemi: nacht ? 1.15 : 1.25, umwelt: nacht ? 0.12 : 0.4, ziel: [0, 0.8, -1.2], weite: 4.2, karte: 3072 });
  const add = (geo, m, p, r, o = {}) => { const q = mesh(geo, m, { p, r, oid: newId(), ...o }); g.add(q); return q; }, s = (c, o) => stoff(c, U, { roughness: 0.75, ...o }), wid = newId(), wand = s(0xc88a6a, { roughness: 0.95 });
  add(kiste(5.2, 2.9, 0.1), wand, [0, 1.45, -2.25], null, { oid: wid }); for (const x of [-2.65, 2.65]) add(kiste(0.1, 2.9, 6.6), wand, [x, 1.45, 1.0], null, { oid: wid, cast: false }); add(kiste(5.2, 0.16, 0.04), s(0xf4e2cc), [0, 0.08, -2.19]); add(kiste(5.2, 0.05, 6.6), s(0x9a5a3a, { map: T.holzTex({ seed: 3, quer: true, rep: [4, 6] }), roughness: 0.5 }), [0, -0.025, 1]); add(kiste(5.2, 0.05, 6.6), s(0xe8d8c8), [0, 2.92, 1], null, { cast: false });
  for (let i = 0; i < 18; i++) add(kiste(0.03, 2.6, 0.012), s(0xb87858), [-2.5 + i * 0.3, 1.5, -2.197], null, { kind: 'noink' }); add(rund(2.9, 0.02, 1.9, 0.01), s(0x2f5a7a), [-0.1, 0.01, -0.5]);
  { const z = 4.2, an = (x, y, z0) => [x + (so[0] / so[2]) * (z - z0), y + (so[1] / so[2]) * (z - z0)], [ax, ay] = an(0.3, 1.25, -2.2), b = 2.5, h = 2.4, B = (q, r, x, y) => g.add(T.blende(kiste(q, r, 0.04), [ax + x, ay + y, z])); if (nacht) { B(12, 9, -6 - b / 2, 0); B(12, 9, 6 + b / 2, 0); B(b, 6, 0, 3 + h / 2); B(b, 6, 0, -3 - h / 2); B(0.12, h, 0, 0); B(b, 0.12, 0, 0.2); } }
  const so2 = sofa(U, { farbe: 0x8a5ab0, kissen: 0xf2b52a }); so2.position.set(-0.62, 0, -1.55); g.add(so2); const la = stehlampe(U, { an: nacht ? 0 : 1.15 }); la.position.set(-1.95, 0, -1.7); g.add(la); if (nacht) la.traverse((q) => { if (q.isLight) q.visible = false; });
  // Beute: Raeder links, rechts und an der Wand, Moped, angebissener Kuchen
  const rad = (i, p, r, lehn = 0) => { const [farbe, art, korb] = FARBEN[i], q = new Rad(W, { farbe, art, korb: !!korb }); q.g.position.set(...p); q.g.rotation.set(...r); q.zeige({ lehn, kurbel: i, lenk: 0.1 * (i - 2) }); g.add(q.g); return q; };
  rad(3, [-0.45, 1.5, -2.1], [0, 0, 0.06]); rad(0, [1.75, 0, -1.95], [0, 0.06, 0], -0.1); rad(1, [-2.35, 0, 0.1], [0, 1.45, 0], -0.1); rad(2, [2.3, 0, 0.1], [0, 1.7, 0], 0.1); const mo = moped(W); mo.position.set(-1.5, 0, 0.75); mo.rotation.y = 0.5; g.add(mo); add(rund(0.5, 0.05, 0.45, 0.02), s(0xd58a52), [-1.25, 0.44, -0.35]); add(new THREE.CylinderGeometry(0.03, 0.05, 0.42, 12), s(0x8a4426), [-1.25, 0.21, -0.35]); const ku = kuchen(W); ku.position.set(-1.25, 0.465, -0.35); ku.scale.setScalar(0.45); g.add(ku);
  { const q = tafel(0.66, 0.5, [[H.MARKE, 0.6, '#26376e'], ['22', 1, '#d8352a']], { grund: '#fff3d0', rand: '#3a2018', px: 700, leucht: nacht ? 0.18 : 0.12 }); q.position.set(1.0, 2.12, -2.185); g.add(q); }
  const look = nacht ? { sat: 1.1, con: 1.12, lift: [0.0, 0.006, 0.05] } : { sat: 1.16, con: 1.08, lift: [0.01, 0, 0.018] };
  return { scene, g, U, W, look, kuchen: ku, li: H.licht({ look }, { ton: nacht ? '#b8c6f8' : '#ffe6cc', seite: -1, ...(nacht ? { rand: '#dfeaff' } : {}) }) };
}
// Decke ueber der liegenden Figur
export function decke(U) { const N = 40, M = 14, P = Array.from({ length: M + 1 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => { const u = j / N, v = i / M, a = (v - 0.15) * PI * 0.9; return [-u * 1.15, 0.03 + 0.19 * Math.max(0, Math.sin(a)) * (1 - 0.35 * u) + 0.012 * Math.sin(u * 23 + v * 5), 0.3 - v * 0.52 + 0.012 * Math.sin(u * 17)]; })); return mesh(T.gitter(P), stoff(0x3fb0a0, U, { roughness: 0.95, side: THREE.DoubleSide }), { oid: newId() }); }
