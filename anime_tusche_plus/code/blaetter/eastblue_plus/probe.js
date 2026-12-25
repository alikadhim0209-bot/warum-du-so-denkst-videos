// probe.js (Gruppe East Blue) – Probebilder. o=<figur>:<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand>[,lid:0,mund:0.5,dreh:0.3,m:0.5(Maßstab)]  mehrere mit |
// o=gruppe:<massstab>  -> Gruppenbild aller Figuren neben Ruffy (Breitbild 2400×1200)
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { ausgabe } from './ausgabe2x.js';
const O = new URLSearchParams(location.search).get('o') || 'kuro:stehen,laecheln,ganz';
const LISTE = O.split('|'), GRP = LISTE[0].startsWith('gruppe');
const stil = { ...STILE[3], _ss: 2 }, B = GRP ? 2400 : 1080, H = GRP ? 1200 : 1920, male = ausgabe(B, H);
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(B * 3, H * 3, B / 2, H / 2, 0xe9e2d0, 0); fl(B * 3, 1240, B / 2, -380 + 0, 0xcfc6b0, 1);
const SCH = async () => { /* Schatten je Figur */ };
const FAB = {
  ruffy: async () => (await import('/flach2d/figur_ruffy_plus.js')).erstelleRuffy,
  buggy: async () => (await import('/flach2d/figur_buggy_plus.js')).erstelleBuggy,
  kuro: async () => (await import('/flach2d/figur_kuro_plus.js')).erstelleKuro, kaya: async () => (await import('/flach2d/figur_kuro_plus.js')).erstelleKaya,
  donkrieg: async () => (await import('/flach2d/figur_donkrieg_plus.js')).erstelleDonKrieg,
  arlong: async () => (await import('/flach2d/figur_arlong_plus.js')).erstelleArlong,
  pirat: async () => (await import('/flach2d/figur_hafenpirat_plus.js')).erstelleHafenpirat,
};
const cache = {};
const hole = async (name, x, o = {}) => {
  const k = name + JSON.stringify(o) + x; if (cache[k]) return cache[k];
  const m = name.startsWith('pirat') ? 'pirat' : name, f = await FAB[m]();
  const fig = f(stil, { x, y: 230, ...o, ...(m === 'pirat' ? { nr: +name.slice(5) || 0 } : {}) }); sz.add(fig.wurzel);
  const s = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(x, 226, 230 * (fig.wurzel.scale.x), 22).map(([a, b]) => new THREE.Vector2(a, b)))), material(0x000000, stil, { alpha: 0.3 }));
  s.renderOrder = 2; hg.add(s); fig._sch = s; cache[k] = fig; return fig;
};
window.zeichneBild = async (n) => {
  const item = LISTE[n % LISTE.length];
  for (const k in cache) { cache[k].wurzel.visible = false; cache[k]._sch.visible = false; }
  if (GRP) {
    const ms = +(item.split(':')[1] || 0.45), namen = ['ruffy', 'buggy', 'kuro', 'kaya', 'donkrieg', 'arlong', 'pirat0'], breit = { ruffy: 210, buggy: 260, kuro: 230, kaya: 190, donkrieg: 560, arlong: 640, pirat0: 330 };
    let tot = 0; for (const nm of namen) tot += breit[nm] * ms * 2.1; let x = B / 2 - tot / 2;
    for (const nm of namen) { const w = breit[nm] * ms * 2.1; const fig = await hole(nm, x + w / 2, { massstab: ms }); fig.wurzel.visible = true; fig._sch.visible = true; Object.assign(fig.zustand, { lid: 1, mundAuf: 0, dreh: 0, blick: [0, 0] }); fig.pose('stehen').gesicht(nm === 'arlong' ? 'hohn' : nm === 'ruffy' ? 'grinsen' : 'laecheln'); fig.aktualisiere(); x += w; }
    kam.left = 0; kam.right = B; kam.top = H; kam.bottom = 0; kam.position.y = 0; kam.updateProjectionMatrix();
    hg.children[1].position.set(B / 2, -380 + 0, 0); male([[hg, kam], [sz, kam]]); return true;
  }
  const _i = item.indexOf(':'), nm = item.slice(0, _i), rest0 = item.slice(_i + 1), [pose, ges, ans, ...rest] = rest0.split(','), opt = {};
  for (const r of rest) { const [k, v] = r.split(':'); if (k === 'm') opt.massstab = +v; }
  const fig = await hole(nm, 540, opt); fig.wurzel.visible = true; fig._sch.visible = true;
  const Z = fig.zustand; Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0] }); fig.pose(pose).gesicht(ges);
  for (const r of rest) { const [k, v] = r.split(':'); if (k === 'm') continue; if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else Z[k] = +v; }
  fig.aktualisiere();
  const sc = fig.wurzel.scale.x, hp = (849 * (fig.hoehe || 1.8)) * (opt.massstab || 1) + (Z.teilen || 0) * 260, kp = fig.ort('kopf').p;
  let cx = 540, cy, bw;
  if (ans === 'kopf') { cx = 540 + kp[0] * sc; cy = 230 + (kp[1] + 120) * sc; bw = 520 * sc * 1.05 + 60; }
  else if (ans === 'mitte') { cx = 540; cy = 230 + hp * 0.7; bw = hp * 0.6; }
  else if (ans === 'fuss') { cx = 540; cy = 230 + hp * 0.12; bw = hp * 0.45; }
  else if (ans === 'hand') { cx = 540; cy = 230 + hp * 0.62; bw = hp * 0.5; }
  else if (ans === 'breit') { cx = 540 + hp * 0.12; cy = 230 + hp * 0.3; bw = hp * 1.0; }
  else { cx = 540; cy = 230 + hp * 0.5; bw = Math.max(980, hp * 1.2 * B / H * 1.0); }
  const h = bw * H / B; kam.left = cx - bw / 2; kam.right = cx + bw / 2; kam.top = cy + h / 2; kam.bottom = cy - h / 2; kam.updateProjectionMatrix();
  hg.children[1].position.set(cx, -380, 0); hg.children[1].scale.set(bw / 1080 + 1, 1, 1);
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
