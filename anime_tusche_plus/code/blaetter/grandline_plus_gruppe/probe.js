// probe.js (Gruppenbild grandline) – alle Figuren der Gruppe nebeneinander mit Ruffy im selben Maßstab (Riesen im Film-Maßstab).
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { ausgabe } from './ausgabe2x.js';
const B = 3200, H = 1366, WB = 6800, WH = 2900;                                   // Bild in Pixeln, Welt = 2×
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(B, H);
const kam = new THREE.OrthographicCamera(0, WB, WH, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(WB * 2, WH * 2, WB / 2, WH / 2, 0xe9e2d0, 0); fl(WB * 2, 1240, WB / 2, -390, 0xcfc6b0, 1);
const REI = [                                                                         // [Datei, Fabrik, Optionen, Maßstab, x, Pose]
  ['figur_ruffy_plus.js', 'erstelleRuffy', {}, 1, 380, 'stehen'], ['figur_weltadliger_plus.js', 'erstelleWeltadliger', {}, 1, 950, 'stehen'], ['figur_weltadliger_plus.js', 'erstelleOkta', {}, 1, 1600, 'stehen'],
  ['figur_crocodile_plus.js', 'erstelleCrocodile', {}, 1, 2330, 'stehen'], ['figur_enel_plus.js', 'erstelleEnel', {}, 1, 3100, 'stehen'], ['figur_moria_plus.js', 'erstelleMoria', {}, 0.30, 4050, 'stehen'],
  ['figur_kuma_plus.js', 'erstelleKuma', {}, 0.28, 4900, 'stehen'], ['figur_admiral_plus.js', 'erstelleAdmiral', { wer: 'kizaru' }, 0.6, 5620, 'stehen'], ['figur_admiral_plus.js', 'erstelleAdmiral', { wer: 'akainu' }, 0.6, 6350, 'stehen'],
];
window.zeichneBild = async () => {
  for (const [d, fn, opt, ms, x, pose] of REI) {
    const m = await import('/flach2d/' + d), fig = m[fn](stil, { x, y: 230, massstab: ms, ...opt }); sz.add(fig.wurzel);
    const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(x, 226, 240 * Math.max(0.6, ms), 22).map(([a, b]) => new THREE.Vector2(a, b)))), material(0x000000, stil, { alpha: 0.3 })); sch.renderOrder = 2; hg.add(sch);
    fig.pose(pose).gesicht(fig.gesichter.includes('standard') ? 'standard' : fig.gesichter[0]); fig.aktualisiere();
  }
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
