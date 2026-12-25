// menge_plus.js – Hilfsmodul der Gruppe wesen: Probe-Menge (erstelleMengeProbe) und Gruppenbild (erstelleGruppe). 24.12.2026.
// erstelleMengeProbe(stil, {x,y,massstab,art:'marine'|'fischpirat'|'amazone'|'wano', anzahl, breite}) → Menge vieler ferner, animierter Figuren (zustand: t, marsch, tempo, jubel, umfall, zeigen).
// erstelleGruppe(stil, {x,y,massstab}) → Gruppenbild: Seekönig-Kopf, Marine nr 0–2, Fischpirat, Amazone, Samurai, kleines Flying Lamb dahinter, Ruffy; alle im selben Maßstab (Figur 1,0 = echte Größe).
import * as THREE from 'three';
import { TuschePlus as Tusche, kurve } from './tusche_plus.js';
import { satz } from './wesen_plus.js';
import { mengeMarine } from './figur_marine_plus.js';
import { mengeFischpirat } from './figur_fischpirat_plus.js';
import { mengeAmazone } from './figur_amazone_plus.js';
import { mengeWano } from './figur_wanovolk_plus.js';
import { erstelleMarine } from './figur_marine_plus.js';
import { erstelleFischpirat } from './figur_fischpirat_plus.js';
import { erstelleAmazone } from './figur_amazone_plus.js';
import { erstelleWano } from './figur_wanovolk_plus.js';
import { erstelleRuffy } from './figur_ruffy_plus.js';
import { erstelleSeekoenig } from './wesen_plus.js';
import { erstelleFlyingLamb } from './schiffe_plus.js';
const ART = { marine: mengeMarine, fischpirat: mengeFischpirat, amazone: mengeAmazone, wano: mengeWano };
export function erstelleMengeProbe(stil, { x = 540, y = 400, massstab = 0.3, art = 'marine', anzahl = 24, breite = 2400, ...r } = {}) {
  const m = ART[art](stil, { x, y, massstab, anzahl, breite, ...r }); m.zustand.marsch = 0;
  if (r.geruest) baueGeruest(stil, m.wurzel, massstab * 1.5, (m.reihen ?? 3) * 200 * massstab);
  return m;
}
/** Probe-Hintergrund: hohes Hinrichtungsgerüst (Stein-Sockel, Holz-Plattform, Treppe, Pfosten, Fahnen) hinter der Menge. Nur für Proben; im Film baut die Welt den Ort. */
function baueGeruest(stil, wurzel, s, y0) {
  const g = new THREE.Group(); g.position.set(0, y0, 0); g.scale.setScalar(s); g.renderOrder = 0; wurzel.add(g); const T = new Tusche(stil, g); T.basis = -5000;
  const ST = satz(0xb9b4a8, { s: 0x7a7468, l: 0x3a362e, g: 0xe6e2d8 }), HO = satz(0x8a5a30, { s: 0x4a2c12, l: 0x2a1608, g: 0xc08a50 }), BL = satz(0x1d3d78, { s: 0x0e2048, l: 0x0a1630, g: 0x5a82c8 }), WE = satz(0xf3f1ea, { s: 0xb4b8c8, l: 0x7c8198, g: 0xffffff });
  T.beginne();
  const so = T.form([kurve([[-1500, 0, 1], [1500, 0, 1], [1250, 2900, 1], [-1250, 2900, 1]])], ST, { kontur: 16, d: 40 });
  for (let i = 1; i < 9; i++) { const yy = i * 320, w = 1500 - yy * 0.086; T.linie([[-w, yy], [w, yy]], 7, ST.l, { ref: so, a: 0.6, e: 0.6 }); for (let k = -4; k <= 4; k++) T.linie([[k * w / 4.5 + (i % 2) * w / 9, yy], [k * w / 4.5 + (i % 2) * w / 9, yy - 320]], 5, ST.l, { ref: so, a: 0.6, e: 0.6 }); }
  const tr = T.form([kurve([[-330, 0, 1], [330, 0, 1], [250, 2900, 1], [-250, 2900, 1]])], satz(0xcfcabd, { s: 0x8a8478, l: 0x4a463e }), { kontur: 12, d: 22, schraff: false });
  for (let i = 1; i < 22; i++) T.linie([[-330 + i * 3.6, i * 132], [330 - i * 3.6, i * 132]], 8, 0x4a463e, { ref: tr, a: 0.8, e: 0.8 });
  const pl = T.form([kurve([[-1420, 2900, 1], [1420, 2900, 1], [1420, 3120, 1], [-1420, 3120, 1]])], HO, { kontur: 14, d: 26 });
  for (let k = -6; k <= 6; k++) T.linie([[k * 220, 2900], [k * 220, 3120]], 6, HO.l, { ref: pl, a: 0.6, e: 0.6 });
  for (const sx of [-1, 1]) {
    T.form([kurve([[sx * 1180 - 60, 3120, 1], [sx * 1180 + 60, 3120, 1], [sx * 1180 + 50, 5200, 1], [sx * 1180 - 50, 5200, 1]])], HO, { kontur: 12, d: 18, schraff: false });
    const fa = T.form([kurve([[sx * 1180 + 60, 5150, 1], [sx * 1180 + 760, 5080], [sx * 1180 + 700, 4420], [sx * 1180 + 60, 4380, 1]].map(([x, y, e]) => [sx > 0 ? x : x - 820 + 0, y, e]))], WE, { kontur: 12, d: 22 });
    const c = [sx > 0 ? sx * 1180 + 400 : sx * 1180 - 420, 4760]; T.linie([[c[0] - 190, c[1] - 30], [c[0] - 90, c[1] + 70], [c[0], c[1]], [c[0] + 90, c[1] + 70], [c[0] + 190, c[1] - 30]], 34, BL.h, { ref: fa, a: 0.7, e: 0.7 }); T.linie([[c[0], c[1]], [c[0], c[1] - 150]], 26, BL.h, { ref: fa, a: 0.9, e: 0.9 });
  }
  T.form([kurve([[-1420, 3120, 1], [1420, 3120, 1], [1420, 3200, 1], [-1420, 3200, 1]])], satz(0xa87240, { s: 0x5a3818, l: 0x2a1608 }), { kontur: 10, d: 10, schraff: false });
  for (let k = -5; k <= 5; k++) if (Math.abs(k) > 1) T.form([kurve([[k * 250 - 22, 3200, 1], [k * 250 + 22, 3200, 1], [k * 250 + 22, 3560, 1], [k * 250 - 22, 3560, 1]])], HO, { kontur: 9, d: 8, schraff: false });
  for (const sx of [-1, 1]) T.form([kurve([[sx * 500, 3540, 1], [sx * 1300, 3540, 1], [sx * 1300, 3600, 1], [sx * 500, 3600, 1]])], HO, { kontur: 9, d: 8, schraff: false });
  T.ende();
}
export function erstelleGruppe(stil, { x = 540, y = 300, massstab = 0.26 } = {}) {
  const w = new THREE.Group(); w.position.set(x, y, 0); w.scale.setScalar(massstab); const teile = [];
  const add = (f, px, py = 0, pose, ges, z = 0) => { f.wurzel.position.set(px, py, z); w.add(f.wurzel); if (pose && f.pose) f.pose(pose); if (ges && f.gesicht) f.gesicht(ges); teile.push(f); return f; };
  const o = (mass = 1) => ({ x: 0, y: 0, massstab: mass });
  add(erstelleFlyingLamb(stil, { x: 0, y: 0, massstab: 0.5 }), 1300, 380, null, null, 0).zustand.wiegen = 0.6;
  const sk = add(erstelleSeekoenig(stil, { x: 0, y: 0, massstab: 0.3 }), -700, 0, null, null, 0); sk.zustand.maul = 0.5; sk.zustand.auftauchen = 0.75;
  [0, 1, 2].forEach((n, i) => add(erstelleMarine(stil, { ...o(), nr: n }), 480 + i * 300, 0, i === 1 ? 'zielen' : 'stehen', i === 1 ? 'ernst' : 'standard'));
  add(erstelleFischpirat(stil, { ...o(), nr: 0 }), 1420, 0, 'stehen', 'hohn'); add(erstelleAmazone(stil, { ...o(), nr: 2 }), 1800, 0, 'bogen', 'ernst'); add(erstelleWano(stil, { ...o(), nr: 0 }), 2150, 0, 'stehen', 'ernst');
  add(erstelleRuffy(stil, { ...o(), }), 2550, 0, 'stehen', 'lachen');
  return { wurzel: w, zustand: {}, aktualisiere() { for (const f of teile) f.aktualisiere(); w.updateMatrixWorld(true); return this; }, punkte: () => ({}), pose() { return this; }, gesicht() { return this; } };
}
