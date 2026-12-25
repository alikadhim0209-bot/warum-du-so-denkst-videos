// probe.js (crew2) – Probebilder: o=<figur>[~opt=wert…]@<pose>,<gesicht>,<ganz|gross|kopf|mitte|fuss|hand>[,lid:0,mund:0.5,dreh:0.3]  (mehrere mit |)
// figur = chopper | robin | franky | brook | ruffy | gruppe (alle fünf nebeneinander, Breitformat 2160×1080)
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { ausgabe } from './ausgabe2x.js';
const O = new URLSearchParams(location.search).get('o') || 'robin@stehen,neutral,ganz';
const LISTE = O.split('|'), GR = LISTE[0].startsWith('gruppe');
const stil = { ...STILE[3], _ss: 2 }, B = GR ? 2160 : 1080, H = GR ? 1080 : 1920, male = ausgabe(B, H);
const BAU = {}, DATEI = { ruffy: ['figur_ruffy_plus', 'erstelleRuffy'], chopper: ['figur_chopper_plus', 'erstelleChopper'], robin: ['figur_robin_plus', 'erstelleRobin'], franky: ['figur_franky_plus', 'erstelleFranky'], brook: ['figur_brook_plus', 'erstelleBrook'] };
const lade = async (n) => { if (!BAU[n]) BAU[n] = (await import(`/flach2d/${DATEI[n][0]}.js`))[DATEI[n][1]]; };
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(14000, 7000, 0, 0, 0xe9e2d0, 0); fl(14000, 2400, 0, -970, 0xcfc6b0, 1);
const schatten = (x, br) => { const s = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(x, 226, br, 22).map(([a, b]) => new THREE.Vector2(a, b)))), material(0x000000, stil, { alpha: 0.3 })); s.renderOrder = 2; hg.add(s); };
const rect = (x0, y0, w, h, f) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x0 + w / 2, y0 + h / 2, 0); m.renderOrder = 3; hg.add(m); };
let figs = [], key = '';
async function setze(spec) {                                                  // spec: "robin~outfit=enies" oder "gruppe"
  if (spec === key) return; key = spec; for (const f of figs) sz.remove(f.wurzel); figs = []; for (const c of [...hg.children]) if (c.renderOrder >= 2) hg.remove(c);
  if (spec === 'gruppe') {
    for (const n of Object.keys(DATEI)) await lade(n);
    const l = [['ruffy', 700], ['chopper', 1250], ['robin', 1900], ['franky', 2700], ['brook', 3700]];
    for (const [n, x] of l) { const f = BAU[n](stil, { x, y: 230 }); f.pose('stehen').gesicht(n === 'ruffy' ? 'grinsen' : f.gesichter[0]); f.aktualisiere(); figs.push(f); sz.add(f.wurzel); schatten(x, 170); }
    return;
  }
  const [n, ...ops] = spec.split('~'), opt = {}; await lade(n); for (const o of ops) { const [k, v] = o.split('='); opt[k] = v === '1' ? true : v === '0' ? false : v; }
  const f = BAU[n](stil, { x: 540, y: 230, ...opt }); figs.push(f); sz.add(f.wurzel); schatten(540, 230);
  if (opt.stuhl) { rect(350, 690, 380, 36, 0x8a5a30); rect(364, 230, 26, 462, 0x6b4424); rect(690, 230, 26, 462, 0x6b4424); }
}
const ANS = { chop: [540, 440, 900], chk: [540, 600, 330], riese: [540, 1180, 2500], bkopf: [540, 1900, 520], kopf2: [540, 2010, 760], ganz: [540, 1000, 1240], kopf: [540, 1590, 520], mitte: [540, 1150, 560], fuss: [540, 420, 560], hand: [540, 1000, 640], gross: [540, 1150, 1500], klein: [540, 700, 700] };
window.zeichneBild = async (n) => {
  const [spec, rest0] = LISTE[n % LISTE.length].split('@');
  await setze(spec);
  if (spec === 'gruppe') { kam.left = 0; kam.right = 4400; kam.top = 2450; kam.bottom = 40; kam.updateProjectionMatrix(); male([[hg, kam], [sz, kam]]); return true; }
  const [pose, ges, ans, ...rest] = rest0.split(','), fig = figs[0], Z = fig.zustand;
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0] }); fig.pose(pose).gesicht(ges);
  for (const r of rest) { const [k, v] = r.split(':'); if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else Z[k] = +v; }
  fig.aktualisiere();
  const A = ANS[ans] ?? [540, 960, 1080], h = A[2] * H / B; kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + h / 2; kam.bottom = A[1] - h / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
