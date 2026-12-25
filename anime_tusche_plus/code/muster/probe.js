// probe.js – Musterfigur: o=<pose>,<gesicht>,<ganz|kopf|mitte|fuss>[,dreh:0.3,blinzeln:1,wind:1], mehrere Bilder mit | getrennt; o=film = Testfilm
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { erstelleMuster } from '/flach2d/figur_muster.js';
import { Hafenstadt } from '/flach2d/welt_hafen.js';
import { film } from './film.js';
import { ausgabe } from './ausgabe2x.js';
const LISTE = (new URLSearchParams(location.search).get('o') || 'stehen,ruhig,ganz').split('|');
const B = 1080, H = 1920, stil = { ...STILE[3], _ss: 2 }, male = ausgabe(B, H), hg = new THREE.Scene(), sz = new THREE.Scene();
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const flaeche = (geo, x, y, f, o, a = 1) => { const m = new THREE.Mesh(geo, material(f, stil, { alpha: a })); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
flaeche(new THREE.PlaneGeometry(B * 3, H * 3), 540, 960, 0xe9e2d0, 0); flaeche(new THREE.PlaneGeometry(B * 3, 1240), 540, -380, 0xcfc6b0, 1);
flaeche(new THREE.ShapeGeometry(new THREE.Shape(ellipse(548, 228, 220, 22).map((p) => new THREE.Vector2(...p)))), 0, 0, 0x000000, 2, 0.3);
const fig = erstelleMuster(stil); sz.add(fig.wurzel);
const ANS = { ganz: [540, 960, 1080], kopf: [540, 1570, 420], mitte: [540, 1150, 640], fuss: [540, 480, 560] };
const wg = new THREE.Group(), ws = new THREE.Scene(); ws.add(wg); const welt = new Hafenstadt(stil, wg);
window.zeichneBild = async (n) => {
  if (LISTE[0] === 'film') { film(fig, n / 30); welt.zeichne(n / 30); Object.assign(kam, { left: 0, right: 1080, top: 1920, bottom: 0 }); kam.updateProjectionMatrix(); male([[ws, kam], [sz, kam]]); return true; }
  const [pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(','); Object.assign(fig.zustand, { dreh: 0.18, wind: 0, blinzeln: 0, blick: [0, 0] });
  fig.pose(pose).gesicht(ges); for (const r of rest) { const [k, v] = r.split(':'); fig.zustand[k] = +v; } fig.aktualisiere();
  const [cx, cy, w] = ANS[ans], h = w * H / B; Object.assign(kam, { left: cx - w / 2, right: cx + w / 2, top: cy + h / 2, bottom: cy - h / 2 }); kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' }; window.bereit = true;
