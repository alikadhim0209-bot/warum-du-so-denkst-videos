// probe.js (Gruppe grandline) – Probebilder. o=<figur>,<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand>[,lid:0,mund:0.5,dreh:0.3,wind:1,sand:0.5,massstab:0.4 …]
// Mehrere Bilder: Einträge mit | trennen. Figur: crocodile|enel|moria|kuma|weltadliger|okta|kizaru|akainu|ruffy
// Zusatzparameter k:v setzen fig.zustand[k] (Zahl); optionen:{"k":v} per opt:<json-url-kodiert> an die Fabrik. massstab:<zahl> skaliert die Figur.
// Sonderbild g=1: Gruppenbild (alle Figuren nebeneinander, Film-Maßstab), siehe unten.
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { ausgabe } from './ausgabe2x.js';
const P = new URLSearchParams(location.search), O = P.get('o') || 'crocodile,stehen,standard,ganz';
const LISTE = O.split('|');
const REG = {
  crocodile: ['figur_crocodile_plus.js', 'erstelleCrocodile', {}], enel: ['figur_enel_plus.js', 'erstelleEnel', {}], moria: ['figur_moria_plus.js', 'erstelleMoria', {}],
  kuma: ['figur_kuma_plus.js', 'erstelleKuma', {}], weltadliger: ['figur_weltadliger_plus.js', 'erstelleWeltadliger', {}], okta: ['figur_weltadliger_plus.js', 'erstelleOkta', {}],
  kizaru: ['figur_admiral_plus.js', 'erstelleAdmiral', { wer: 'kizaru' }], akainu: ['figur_admiral_plus.js', 'erstelleAdmiral', { wer: 'akainu' }], ruffy: ['figur_ruffy_plus.js', 'erstelleRuffy', {}],
};
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(), B = 1080, H = 1920;
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(B * 6, H * 3, B / 2, H / 2, 0xe9e2d0, 0); fl(B * 6, 1240, B / 2, -380, 0xcfc6b0, 1);
const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(540, 226, 290, 24).map(([x, y]) => new THREE.Vector2(x, y)))), material(0x000000, stil, { alpha: 0.3 }));
sch.renderOrder = 2; hg.add(sch);
const MODS = {}; const lade = async (n) => (MODS[n] ??= await import('/flach2d/' + n));
let akt = null;
async function baue(name, massstab, extra = {}) {
  const [datei, fn, opt] = REG[name], m = await lade(datei);
  if (akt) { sz.remove(akt.wurzel); akt = null; }
  akt = m[fn](stil, { x: 540, y: 230, massstab, ...opt, ...extra }); akt.hoehePx = (m.HOEHE_PX ?? (name === 'ruffy' ? 1560 : 1700)) * massstab; sz.add(akt.wurzel); return akt;
}
window.zeichneBild = async (n) => {
  const [name, pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(','); let ms = null, extra = {}; const Zs = [];
  for (const r of rest) { const [k, v] = r.split(':'); if (k === 'massstab') ms = +v; else if (k === 'opt') extra = JSON.parse(decodeURIComponent(v)); else Zs.push([k, v]); }
  const m0 = await lade(REG[name][0]); if (ms === null) ms = 1;
  const fig = await baue(name, ms, extra), Z = fig.zustand;
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0] }); fig.pose(pose).gesicht(ges);
  for (const [k, v] of Zs) { if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else Z[k] = +v; }
  fig.aktualisiere();
  const h = fig.hoehePx, ganzB = Math.max(1360, (h + 360) * B / H), ganzY = 230 + (h + 120) / 2 - 60;
  const ANS = { kopf: [540, 230 + h - 130, Math.min(900, 560 * Math.max(1, h / 1700))], mitte: [540, 230 + h * 0.62, 700 * Math.max(1, h / 1700)], fuss: [540, 440, 640], hand: [540, 1150, 760], ganz: [540, ganzY, ganzB] };
  const A = ANS[ans] ?? ANS.ganz, hh = A[2] * H / B; kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + hh / 2; kam.bottom = A[1] - hh / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
