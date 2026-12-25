// probe.js (Gruppe ruffyfass) – o=<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand|weit>[,lid:0,mund:0.5,dreh:0.3,fig:ruffy19,opt:outfit=wano;ketten=1,x:540,ms:1]
// fig = ruffy | ruffykind | ruffy17x | ruffy19 | ruffygear4 | ruffygear5 | ruffykindberg ; mehrere Bilder getrennt durch |
// Sonderfall: gruppe,<gesicht>,gruppe → alle Figuren der Gruppe nebeneinander mit Ruffy (Maßstab 0.5)
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { ausgabe } from './ausgabe2x.js';
const REG = { ruffy: ['figur_ruffy_plus', 'erstelleRuffy'], ruffykind: ['figur_ruffykind_plus', 'erstelleRuffyKind'], ruffy17x: ['figur_ruffy17x_plus', 'erstelleRuffy17x'],
  ruffy19: ['figur_ruffy19_plus', 'erstelleRuffy19'], ruffygear4: ['figur_ruffygear4_plus', 'erstelleRuffyGear4'], ruffygear5: ['figur_ruffygear5_plus', 'erstelleRuffyGear5'], ruffykindberg: ['figur_ruffykindberg_plus', 'erstelleRuffyKindBerg'] };
const O = new URLSearchParams(location.search).get('o') || 'stehen,grinsen,ganz';
const LISTE = O.split('|');
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(), B = 1080, H = 1920;
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(B * 4, H * 3, B / 2, H / 2, 0xe9e2d0, 0); fl(B * 4, 1240, B / 2, -380, 0xcfc6b0, 1);
const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(540, 226, 230, 22).map(([x, y]) => new THREE.Vector2(x, y)))), material(0x000000, stil, { alpha: 0.3 }));
sch.renderOrder = 2; hg.add(sch);
const cache = new Map();
async function hole(name, opt = '', x = 540, ms = 1) {
  const key = name + '|' + opt + '|' + x + '|' + ms; if (cache.has(key)) return cache.get(key);
  const [datei, fn] = REG[name], mod = await import('/flach2d/' + datei + '.js'), o = { x, y: 230, massstab: ms };
  for (const p of opt.split(';').filter(Boolean)) { const [k, v] = p.split('='); o[k] = v === '1' ? true : v === '0' ? false : v; }
  const f = mod[fn](stil, o); f.wurzel.visible = false; sz.add(f.wurzel); cache.set(key, f); return f;
}
const ANS = { kopf: [540, 1590, 520], mitte: [540, 1150, 560], fuss: [540, 420, 560], hand: [540, 1000, 640], weit: [500, 760, 2000] };
const GRUPPE = [['ruffykind', ''], ['ruffykindberg', ''], ['ruffy', ''], ['ruffy17x', 'verband=1'], ['ruffy19', ''], ['ruffy19', 'outfit=wano'], ['ruffygear4', ''], ['ruffygear5', '']];
window.zeichneBild = async (n) => {
  const [pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(',');
  for (const f of cache.values()) f.wurzel.visible = false;
  let opt = '', fn = 'ruffy', x = 540, ms = 1; const sonst = [];
  for (const r of rest) { const [k, ...v] = r.split(':'), w = v.join(':'); if (k === 'fig') fn = w; else if (k === 'opt') opt = w; else if (k === 'x') x = +w; else if (k === 'ms') ms = +w; else sonst.push([k, w]); }
  const zeig = [];
  if (ans === 'gruppe') {
    for (let i = 0; i < GRUPPE.length; i++) { const [nm, op] = GRUPPE[i], f = await hole(nm, op, 130 + i * 118, 0.5); f.pose('stehen'); f.gesicht(ges || 'grinsen'); f.aktualisiere(); f.wurzel.visible = true; }
  } else {
    const fig = await hole(fn, opt, x, ms), Z = fig.zustand;
    Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0], regen: 0, nass: 0, nacken: 0 });
    fig.pose(pose).gesicht(ges);
    for (const [k, v] of sonst) { if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else Z[k] = isNaN(+v) ? v : +v; }
    fig.aktualisiere(); fig.wurzel.visible = true;
  }
  const A = ans === 'gruppe' ? [540, 560, 1080] : (ANS[ans] ?? [540, 960, 1080]), h = A[2] * H / B; kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + h / 2; kam.bottom = A[1] - h / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
