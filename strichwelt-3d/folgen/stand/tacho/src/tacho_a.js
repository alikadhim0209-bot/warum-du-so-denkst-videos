// Folge "tacho", erste Haelfte: der grosse Kilometerzaehler, der aus der Motorhaube springt, und Leben im Hintergrund
import { V, PI, sm, mi, THREE, mat, glow, mesh, Figur, LOOKS, tafelDyn, schrift, box, zyl, rohr } from './tacho_hilfe.js';
import { zaehlwerk } from './orte_innen.js';
import { Verkehr } from './aussen_verkehr.js';

// Zaehler mit Kurbel, 1.7 m breit, Ursprung unten Mitte, Ziffern nach +z, Kurbel rechts (+x). An a.g haengen, dreh = PI/2 zeigt in Fahrtrichtung.
export function grosszaehler({ nacht = false } = {}) {
  const g = new THREE.Group(), kopf = new THREE.Group(), zw = zaehlwerk({ stellen: 6, b: 0.25, h: 0.44, licht: nacht ? 0.95 : 1.05 }), rot = mat(0xe2142a, { roughness: 0.45 }), chrom = mat(0xdfe5ee, { roughness: 0.25, metalness: 0.5 }), gold = mat(0xffc21a, { roughness: 0.4 });
  g.add(kopf); kopf.position.y = 0.2; zw.position.set(0, 0.36, 0.165); kopf.add(box(1.72, 0.72, 0.3, rot, [0, 0.36, 0]), box(1.58, 0.52, 0.02, 0x0c0d14, [0, 0.36, 0.15]), zw, box(1.8, 0.07, 0.36, chrom, [0, 0.74, 0]), box(1.8, 0.07, 0.36, chrom, [0, -0.01, 0]));
  const t = tafelDyn(0.8, 0.15, 640, (c, w, h) => { c.fillStyle = '#ffe14a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#15101a'; c.lineWidth = 9; c.strokeRect(5, 5, w - 10, h - 10); schrift(c, 'TOTAL MILES', w / 2, h * 0.54, 82, '#15101a', w - 40); }, { leucht: 0.4 }); t.male(1); t.position.set(0, 0.86, 0.06); kopf.add(box(0.86, 0.2, 0.06, 0x15151d, [0, 0.86, 0.02]), t);
  for (const x of [-0.5, 0.5]) { const P = []; for (let i = 0; i <= 40; i++) P.push([x + 0.09 * Math.cos(i * 0.9), i * 0.0052, 0.09 * Math.sin(i * 0.9)]); g.add(rohr(P, 0.018, chrom)); }
  const kurbel = new THREE.Group(); kurbel.position.set(0.9, 0.36, 0.05); kurbel.add(zyl(0.07, 0.07, 0.12, chrom, [0, 0, 0], { r: [0, 0, PI / 2] }), box(0.05, 0.34, 0.06, chrom, [0.07, 0.16, 0]), zyl(0.05, 0.05, 0.2, gold, [0.17, 0.31, 0], { r: [0, 0, PI / 2] })); kopf.add(kurbel); const griff = new THREE.Object3D(); griff.position.set(0.19, 0.31, 0); kurbel.add(griff);
  const alarm = new THREE.Group(), am = glow(0xff2414, 2.2); for (const [b, h, x, y] of [[1.66, 0.045, 0, 0.255], [1.66, 0.045, 0, -0.255], [0.045, 0.55, 0.81, 0], [0.045, 0.55, -0.81, 0]]) { const m = mesh(new THREE.BoxGeometry(b, h, 0.02), am, { p: [x, y, 0] }); m.userData.kind = 'noink'; alarm.add(m); } alarm.position.set(0, 0.36, 0.17); kopf.add(alarm);
  g.userData = { griff, kopf, zeige({ u = 1, km = 0, rate = 0, dreh = 0, rot: r = false, ruck = 0 } = {}) { g.visible = u > 0.03; g.scale.set(mi(0.55, 1, Math.min(1, u)), Math.max(0.03, u), 1); zw.userData.setze(km, rate); kurbel.rotation.x = dreh; alarm.visible = r; kopf.rotation.z = ruck; } };
  return g;
}
// Weltzeit, die erst rueckwaerts rast (tempo) und zwischen a und a+h nach vorn umschlaegt
export const weltzeit = (tempo, a, h) => (t) => { const u = Math.min(1, Math.max(0, (t - a) / h)); return -tempo * t + (1 + tempo) * (h * (u ** 3 - u ** 4 / 2) + Math.max(0, t - a - h)); };

// Leute auf den Gehwegen und Wagen auf der Strasse. leute: [[look, x, z, tempo(m/s, Vorzeichen = Richtung), pose?], ...]; spuren wie in Verkehr
export function leben(o, { leute = [], spuren = [], licht = 'tag', weit = 130 } = {}) {
  const F = leute.map(([l]) => { const f = new Figur(LOOKS[l], { licht }); o.scene.add(f.g); return f; }), v = spuren.length ? new Verkehr(o, spuren, { weit, seed: 11 }) : null; if (v) o.scene.add(v.g);
  return { v, zeige(w, cam, t, cx = 0) { v?.zeige(w, cx); leute.forEach(([, x, z, s, pose], i) => { const xx = x + s * w; F[i].g.position.set(xx, 0.06, z); F[i].zeige({ haltung: 'geht', nach: s > 0 ? 0 : PI, laufphase: (s * w * Math.sign(s)) / 0.96 + i * 0.3, ...(typeof pose === 'function' ? pose(t) : pose || {}) }, cam, t); }); } };
}
