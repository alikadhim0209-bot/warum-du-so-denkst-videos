// probe.js – Probebilder: o=<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand>[,lid:0,mund:0.5,dreh:0.3,wind:1]
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { erstelleSanji } from '/flach2d/figur_sanji_plus.js';
import { ausgabe } from './ausgabe2x.js';
const O = new URLSearchParams(location.search).get('o') || 'stehen,laessig,ganz';
const LISTE = O.split('|');                                            // mehrere Bilder in einem Lauf: Bild n = Eintrag n
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(), B = 1080, H = 1920;
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(B * 3, H * 3, B / 2, H / 2, 0xe9e2d0, 0); fl(B * 3, 1240, B / 2, -380, 0xcfc6b0, 1);
const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(540, 226, 230, 22).map(([x, y]) => new THREE.Vector2(x, y)))), material(0x000000, stil, { alpha: 0.3 }));
sch.renderOrder = 2; hg.add(sch);
const fig = erstelleSanji(stil, { x: 540, y: 230 }); sz.add(fig.wurzel);
const ANS = { kopf: [540, 1610, 520], mitte: [540, 1150, 560], fuss: [540, 420, 560], hand: [540, 1000, 640] };
window.zeichneBild = async (n) => {
  const [pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(','), Z = fig.zustand;
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0] }); fig.pose(pose).gesicht(ges);
  for (const r of rest) { const [k, v] = r.split(':'); if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else Z[k] = +v; }
  fig.aktualisiere();
  { const w = fig.punkte(), xs = ['L', 'R'].filter((X) => w['fuss_' + X].p[1] < 120).map((X) => w['fuss_' + X].p[0]); sch.position.x = xs.reduce((a, c) => a + c, 0) / (xs.length || 1); }
  const A = ANS[ans] ?? [540, 960, 1080], h = A[2] * H / B; kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + h / 2; kam.bottom = A[1] - h / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
