// Schaukasten der grossen Welt. --q "ort=vorstadt&stimmung=tag&sicht=auge,vier,hoch&fern=1&leben=1"  je Sicht eine Sekunde; "alle=tag" zeigt alle Orte
import { folge, Kamera } from './folge.js';
import * as O from './orte_aussen.js';
import * as THREE from 'three';
import { kran } from './fahrten.js';
import { fernwelt } from './fernwelt.js';
const LS = (s, q, y) => O.bahn(s, q, y).p.toArray();
export const SICHT = {
  vorstadt: { auge: [[-34, 1.7, 1.5], [0, 2.6, 0.6], 52], vier: [[-44, 4.2, -2], [0, 3.4, 3], 54], hoch: [[-56, 18, -6], [6, 4, 8], 56], zurueck: [[30, 14, 3], [-40, 5, -2], 56], seite: [[-10, 16, -26], [10, 5, 60], 56], dach: [[-3, 24, 40], [-6, 8, -60], 56], auge2: [[10, 1.7, -1.5], [-40, 2.6, 0.5], 52] },
  stadt: { auge: [[-34, 1.7, 1.6], [0, 4, 1.6], 52], vier: [[-40, 4.2, -1], [0, 5, 1], 54], hoch: [[-60, 18, -3], [10, 6, 2], 56], dach: [[-50, 27, 4], [20, 13, 14], 56], quer: [[40, 20, -40], [42, 9, 60], 56] },
  autobahn: { auge: [[8.6, 1.75, 0.5], [-9, 2.35, -1.1], 46], vier: [[5.2, 4, -5.6], [-10, 3.6, 2.6], 52], hoch: [[-40, 18, -14], [30, 6, 0], 56], links: [[0, 16, 20], [10, 7, -60], 56], rechts: [[0, 15, -20], [-14, 6, 40], 56], seite: [[2, 2.2, -5.5], [-2, 4.2, 14], 50] },
  landstrasse: { auge: [LS(-17, 1.2, 1.7), LS(16, 1.5, 2.6), 50], vier: [LS(-60, -1, 4.2), LS(-20, 1, 3.6), 54], hoch: [LS(-60, 0, 18), LS(0, 6, 8), 56], weit: [LS(30, 0, 24), LS(-40, 4, 12), 56] },
  abschlepphof: { auge: [[4.5, 1.7, -10.4], [-0.6, 3.1, 1], 52], hoch: [[-24, 16, -16], [8, 3, 24], 56], weg: [[20, 14, 26], [-20, 5, -30], 56] },
  flughafen: { auge: [[-15, 1.8, 0.6], [3, 3.6, 8], 55], hoch: [[-40, 18, -14], [10, 5, 6], 56], weg: [[20, 14, 6], [-30, 6, -24], 56] },
  autohof: { auge: [[-2.6, 1.8, 2.2], [7.8, 1.7, 11.5], 55], hoch: [[-30, 14, -20], [10, 3, 6], 56] },
};
export async function build(R, plan, q) {
  const ort = q.get('ort') || 'vorstadt', st = q.get('stimmung') || 'tag', S = (q.get('sicht') || Object.keys(SICHT[ort]).join(',')).split(','), fern = q.get('fern') !== '0', leb = q.get('leben') !== '0', zeit = +(q.get('t') || 3), tempo = +(q.get('v') || 0);
  let lebenFn = null; if (leb) try { lebenFn = (await import('./leben.js')).leben; } catch (e) { console.log('ohne leben', e.message); }
  let o, cam = new Kamera(), l; const bau = () => { if (o) return o; const T0 = performance.now(); o = O[ort](R, { stimmung: st, ...(q.get('o') ? JSON.parse(q.get('o')) : {}) }); const T1 = performance.now(); if (fern) fernwelt(o, { ort }); const T2 = performance.now(); if (lebenFn) l = lebenFn(o, { ort, ...(q.get('l') ? JSON.parse(q.get('l')) : {}) }); console.log('Aufbau ms', (T1 - T0) | 0, 'fern', (T2 - T1) | 0, 'leben', (performance.now() - T2) | 0); if (l && q.get('pruef')) pruefe(o, l);
    if (l && q.get('r')) { const a = q.get('r').split(',').map(Number); l.reaktion(a[0], a.slice(1, 4)); } if (l && q.get('info')) console.log(l.figuren.map((p, i) => i + p.art).join(' ')); return o; };
  return { duration: S.length, frames: (t) => [{ szene: S[Math.min(S.length - 1, Math.floor(t))], alpha: 1, dx: 0, dy: 0, zieh: 0 }], shot(s, t) { if (q.get('info')) { const n = performance.now(); console.log('takt', s, (n - (build.n || n)) | 0); build.n = n; } bau(); const u = t % 1; let S0 = SICHT[ort][s] || SICHT[ort].auge;
    // k:x,y,z:x,y,z:fov = eigene Kamera; f3 = Figur 3 von der Seite begleiten; g3 = von schraeg oben
    if (s[0] === 'k') { const a = s.slice(2).split(':').map((q) => q.split('_').map(Number)); S0 = [a[0], a[1], a[2]?.[0] || 50]; } else if (/^[fg]\d+$/.test(s)) { const F = l.figuren[Math.min(l.figuren.length - 1, +s.slice(1))]; cam.stelle([[0, [0, 60, 0], [1, 0, 0], 50]], 0, { wackeln: 0 }); o.zeige(zeit + u * 10, cam); const P = F.ort, g = s[0] === 'g', si = P.z > 0 ? -1 : 1; S0 = [[P.x + 1.2, P.y + (g ? 2.6 : 1.3), P.z + si * (F.art === 'drachen' ? 9 : 4.2)], [P.x + 0.3, P.y + (F.art === 'drachen' ? 3.5 : 0.85), P.z], F.art === 'drachen' ? 75 : 42]; }
    if (s[0] === 'K') { const [x, y, z, ri, we, ho, bw = 14] = s.slice(2).split('_').map(Number); kran(cam, [x, y, z], u * 3, { richtung: ri, dreh: 25, weit: we, hoch: ho, blickweit: bw }); o.zeige(zeit + u * 3, cam); return { scene: o.scene, cam, look: o.look }; } // K:x_y_z_richtung_weit_hoch_blickweit = Kran in 3 s
    const [p, z, f] = S0, dx = tempo * u * 10; cam.stelle([[0, [p[0] + dx, p[1], p[2]], [z[0] + dx, z[1], z[2]], f]], 0, { wackeln: 0 }); if (q.get('misch')) o.mische(q.get('misch'), u); const a = performance.now(); o.zeige(zeit + u * 10, cam); if (q.get('info')) { const js = performance.now() - a; setTimeout(() => console.log(s, u.toFixed(2), 'js', js.toFixed(1), JSON.stringify(R.info.render))); } return { scene: o.scene, cam, look: o.look }; } };
}

// pruef=1: senkrechte Strahlen entlang aller Wege, meldet Hindernisse zwischen 0,35 und 2 m Hoehe
function pruefe(o, l) {
  o.scene.updateMatrixWorld(true); const R = new THREE.Raycaster(), Z = [], halt = new Set(); o.scene.traverse((m) => { if (!m.isMesh || !m.visible) return; let q = m; while (q) { if (q === l.gruppe || q.name === 'fernwelt' || !q.visible) return; q = q.parent; } if (m.material?.transparent || m.isPoints || (m.material?.depthWrite === false)) return; Z.push(m); });
  const T0 = performance.now(), aus = {}; for (const p of l.figuren) { const n = p.w.L ? Math.ceil(p.w.L / 0.45) : 0; for (let i = 0; i <= n; i++) { if (performance.now() - T0 > 45000) break; const [x, y, z, w] = p.w.an(n ? (i / n) * p.w.L : 0); for (const k of p.w.L && !p.w.rund && p.art !== 'rad' ? [-0.3, 0.3] : [0]) { const X = x + Math.sin(w) * k, Zz = z + Math.cos(w) * k; R.set(new THREE.Vector3(X, y + 2, Zz), new THREE.Vector3(0, -1, 0)); R.far = 1.65; const h = R.intersectObjects(Z, false)[0]; if (h) (aus[p.i + p.art] ??= []).push([X.toFixed(1), Zz.toFixed(1), (2 - h.distance).toFixed(2), h.object.material.name || h.object.userData.kind || h.object.type].join('/')); } } }
  // Abstand Wagen/Wagen und Wagen/Rad ueber 4 Minuten
  let mw = [99], mr = [99]; for (let t = 0; t < 240; t += 0.2) { const W = l.wagen.map((q) => { const e = (((q.s + q.v * t) % q.L) + q.L) % q.L; return q.wg ? q.wg.an(e) : [q.x0 + q.d * e, 0, q.z, 0]; }), B = l.figuren.filter((p) => p.art === 'rad').map((p) => p.w.an((((p.v * t + p.ph * p.w.L) % p.w.L) + p.w.L) % p.w.L)); const ab = (a, b) => { const dx = a[0] - b[0], dz = a[2] - b[2], c = Math.cos(b[3]), s = -Math.sin(b[3]); return Math.hypot(Math.max(0, Math.abs(dx * c + dz * s) - 2.4), Math.max(0, Math.abs(-dx * s + dz * c) - 0.95)); }; W.forEach((a, i) => { W.forEach((b, j) => { if (i === j) return; const d = ab(a, b); if (d < mw[0]) mw = [+d.toFixed(2), +t.toFixed(1), i, j, a.map((v) => +v.toFixed(1)).join(',')]; }); B.forEach((b) => { const d = ab(b, a); if (d < mr[0]) mr = [+d.toFixed(2), +t.toFixed(1), b.map((v) => +v.toFixed(1)).join(','), a.map((v) => +v.toFixed(1)).join(',')]; }); }); }
  console.log('ABSTAND Wagen', JSON.stringify(mw), 'Rad', JSON.stringify(mr));
  void halt; console.log('PRUEF', l.figuren.length, 'Figuren', Z.length, 'Netze', (performance.now() - T0) | 0, 'ms', JSON.stringify(aus));
}
