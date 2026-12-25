// probe.js (Gruppe crew1x) – Probebilder: o=<figur>[.<fassung>]@<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand>[,lid:0,mund:0.5,dreh:0.3,wind:1]
//   figur: zorox | namix | lysopx | sanjix | ruffy     Gruppenbild: o=gruppe@zorox.blut,namix.arlong,lysopx.sogeking,sanjix.hochzeit  (mit gr=1 im Querformat)
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { ausgabe } from './ausgabe2x.js';
const Q = new URLSearchParams(location.search), O = Q.get('o') || 'zorox.nach2@stehen,grinsen,ganz', GR = Q.get('gr') === '1' || (Q.get('o') || '').startsWith('gruppe');
const LISTE = O.split('|');
const stil = { ...STILE[3], _ss: 2 }, B = GR ? 1920 : 1080, H = GR ? 1080 : 1920, male = ausgabe(B, H);
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(6000, 6000, 0, 0, 0xe9e2d0, 0); fl(6000, 1240, 0, -380, 0xcfc6b0, 1);
const MOD = { ruffy: ['figur_ruffy_plus', 'erstelleRuffy'], zorox: ['figur_zorox_plus', 'erstelleZoroX'], namix: ['figur_namix_plus', 'erstelleNamiX'], lysopx: ['figur_lysopx_plus', 'erstelleLysopX'], sanjix: ['figur_sanjix_plus', 'erstelleSanjiX'] };
const BAU = {};
for (const k of new Set(O.split(/[|,@]/).map((t) => t.split('.')[0]).filter((t) => MOD[t]))) BAU[k] = (await import(`/flach2d/${MOD[k][0]}.js`))[MOD[k][1]];
if (O.includes('gruppe')) for (const k of Object.keys(MOD)) if (!BAU[k]) BAU[k] = (await import(`/flach2d/${MOD[k][0]}.js`))[MOD[k][1]];
const cache = {};
const hole = (key) => {
  if (cache[key]) return cache[key];
  const [f, fa] = key.split('.'); const fig = BAU[f](stil, { x: 540, y: 230, fassung: fa }); cache[key] = fig; return fig;
};
const schatten = [];
const ANS = { kopf: [540, 1630, 520], mitte: [540, 1150, 560], fuss: [540, 420, 560], hand: [540, 1000, 640], breit: [540, 960, 1500] };
window.zeichneBild = async (n) => {
  for (const c of schatten.splice(0)) hg.remove(c); while (sz.children.length) sz.remove(sz.children[0]);
  const [kopfTeil, ...rest0] = LISTE[n % LISTE.length].split(','), [key, pose] = kopfTeil.split('@');
  if (key === 'gruppe') {                                            // Gruppenbild: Liste der Figuren steht in rest0 (Querformat)
    const ids = [pose, ...rest0], xs = ids.map((_, i) => 330 + i * (B - 660) / Math.max(1, ids.length - 1)); xs.length === 1 && (xs[0] = B / 2);
    const gro = Q.get('mass') ? +Q.get('mass') : 0.5;
    ids.forEach((id, i) => {
      const fig = id === 'ruffy' ? hole('ruffy') : hole(id); const [pn, gn] = (id === 'ruffy' ? ['stehen', 'grinsen'] : [Q.get('pose_' + id) || 'stehen', Q.get('ges_' + id) || 'neutral']);
      Object.assign(fig.zustand, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0] }); fig.pose(pn).gesicht(gn); fig.aktualisiere();
      fig.wurzel.position.set(xs[i], 150, 0); fig.wurzel.scale.setScalar(gro); sz.add(fig.wurzel);
      const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(xs[i], 140, 170 * gro / 0.64 * 0.6, 14).map(([x, y]) => new THREE.Vector2(x, y)))), material(0x000000, stil, { alpha: 0.3 }));
      sch.renderOrder = 2; hg.add(sch); schatten.push(sch);
    });
    kam.left = 0; kam.right = B; kam.bottom = 0; kam.top = H; kam.updateProjectionMatrix(); male([[hg, kam], [sz, kam]]); return true;
  }
  const fig = hole(key), Z = fig.zustand, ans = rest0[1], ges = rest0[0], rest = rest0.slice(2);
  fig.wurzel.position.set(540, 230, 0); fig.wurzel.scale.setScalar(1); sz.add(fig.wurzel);
  const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(540, 226, 230, 22).map(([x, y]) => new THREE.Vector2(x, y)))), material(0x000000, stil, { alpha: 0.3 }));
  sch.renderOrder = 2; hg.add(sch); schatten.push(sch);
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0] }); fig.pose(pose).gesicht(ges);
  for (const r of rest) { const [k, v] = r.split(':'); if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else Z[k] = +v; }
  fig.aktualisiere();
  const A = ANS[ans] ?? [540, 960, 1080], h = A[2] * H / B; kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + h / 2; kam.bottom = A[1] - h / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
