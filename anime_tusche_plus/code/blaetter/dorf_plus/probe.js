// probe.js (Gruppe dorf) – Eintrag: <figur>,<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand>[,lid:0,mund:0.5,dreh:0.3,wind:1] ; Gruppenbild: gruppe,<kachel>
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { ausgabe } from './ausgabe2x.js';
const O = new URLSearchParams(location.search).get('o') || 'garp,stehen,neutral,ganz';
const LISTE = O.split('|');
const REG = {
  garp: ['figur_garp_plus.js', 'erstelleGarp', {}], dadan: ['figur_dadan_plus.js', 'erstelleDadan', {}],
  higuma: ['figur_bandit_plus.js', 'erstelleBandit', { nr: 0 }], bandit1: ['figur_bandit_plus.js', 'erstelleBandit', { nr: 1 }], bandit2: ['figur_bandit_plus.js', 'erstelleBandit', { nr: 2 }],
  bandit3: ['figur_bandit_plus.js', 'erstelleBandit', { nr: 3 }], bandit4: ['figur_bandit_plus.js', 'erstelleBandit', { nr: 4 }], bandit5: ['figur_bandit_plus.js', 'erstelleBandit', { nr: 5 }],
  ben: ['figur_shankscrew_plus.js', 'erstelleShanksCrew', { nr: 0 }], lou: ['figur_shankscrew_plus.js', 'erstelleShanksCrew', { nr: 1 }], yasopp: ['figur_shankscrew_plus.js', 'erstelleShanksCrew', { nr: 2 }],
  crew3: ['figur_shankscrew_plus.js', 'erstelleShanksCrew', { nr: 3 }], crew4: ['figur_shankscrew_plus.js', 'erstelleShanksCrew', { nr: 4 }], crew5: ['figur_shankscrew_plus.js', 'erstelleShanksCrew', { nr: 5 }],
  rayleigh: ['figur_rayleigh_plus.js', 'erstelleRayleigh', {}], rayleighnass: ['figur_rayleigh_plus.js', 'erstelleRayleigh', { nass: true }],
  corby: ['figur_corby_plus.js', 'erstelleCorby', {}], alvida: ['figur_corby_plus.js', 'erstelleAlvida', {}],
};
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(), B = 1080, H = 1920;
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(B * 12, H * 4, B / 2, H / 2, 0xe9e2d0, 0); fl(B * 12, 1240, B / 2, -380, 0xcfc6b0, 1);
const FIG = {}, hol = async (n, x = 540) => {
  if (FIG[n]) return FIG[n];
  const [d, fn, op] = REG[n], mod = await import('/flach2d/' + d);
  const f = mod[fn](stil, { x, y: 230, ...op }); sz.add(f.wurzel); f.wurzel.visible = false;
  const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(x, 226, 230, 22).map(([a, b]) => new THREE.Vector2(a, b)))), material(0x000000, stil, { alpha: 0.3 }));
  sch.renderOrder = 2; hg.add(sch); sch.visible = false; f.sch = sch; FIG[n] = f; return f;
};
const ANS = { kopf: [0, 0.78, 520], mitte: [0, 0.6, 560], fuss: [0, 0.2, 560], hand: [0, 0.5, 640] };
const GRUPPE = ['ruffy', 'corby', 'bandit1', 'rayleigh', 'higuma', 'ben', 'dadan', 'alvida', 'garp'];
window.zeichneBild = async (n) => {
  const [name, pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(',');
  for (const k in FIG) { FIG[k].wurzel.visible = false; FIG[k].sch.visible = false; }
  if (name === 'gruppe') {                                           // Gruppenbild: alle im echten Maßstab nebeneinander, Kachel = Ausschnitt 2800 px breit
    const tile = +pose; let x = 420; const pos = {};
    for (const g of GRUPPE) {
      let f;
      if (g === 'ruffy') { if (!FIG.ruffy) { f = erstelleRuffy(stil, { x, y: 230 }); sz.add(f.wurzel); const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(540, 226, 200, 20).map(([a, b]) => new THREE.Vector2(a, b)))), material(0x000000, stil, { alpha: 0.3 })); sch.renderOrder = 2; hg.add(sch); f.sch = sch; f.hoehe = 1.74; FIG.ruffy = f; } f = FIG.ruffy; f.pose('stehen').gesicht('lachen'); }
      else { f = await hol(g); f.pose('stehen').gesicht(g === 'higuma' || g === 'bandit1' ? 'hohn' : g === 'corby' ? 'schreck' : g === 'garp' || g === 'dadan' || g === 'alvida' ? 'ernst' : 'neutral'); }
      f.s0 ??= f.wurzel.scale.x; f.wurzel.scale.setScalar(f.s0 * ({ garp: 0.62, alvida: 0.65, dadan: 0.9 }[g] ?? 1)); f.wurzel.position.x = x; f.sch.position.x = x - 540; f.sch.scale.x = 1; f.wurzel.visible = true; f.sch.visible = true; f.aktualisiere(); pos[g] = x;
      const w = { ruffy: 560, corby: 520, bandit1: 600, rayleigh: 640, higuma: 640, ben: 640, dadan: 900, alvida: 800, garp: 800 }[g]; x += w;
    }
    const BR = 3400, h = BR * H / B; kam.left = tile * BR; kam.right = tile * BR + BR; kam.top = h * 0.5 - 380; kam.bottom = kam.top - h; kam.updateProjectionMatrix();
    male([[hg, kam], [sz, kam]]); return true;
  }
  const f = await hol(name); const Z = f.zustand;
  f.wurzel.visible = true; f.sch.visible = true;
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0] }); f.pose(pose).gesicht(ges);
  for (const r of rest) { const [k, v] = r.split(':'); if (k === 'lid') f.lider(+v); else if (k === 'mund') f.mund(+v); else Z[k] = +v; }
  f.aktualisiere();
  const hh = f.hoehe * 850, A = ANS[ans] ?? [0, 0.5, 1080], br = ans === 'kopf' ? hh * 0.34 : Math.max(hh * 0.62 + 100, 900);
  const cy = 230 + (ans === 'kopf' ? hh * 0.9 : ans === 'ganz' || !ANS[ans] ? hh * 0.5 : hh * A[1]), h2 = br * H / B;
  kam.left = 540 - br / 2; kam.right = 540 + br / 2; kam.top = cy + h2 / 2; kam.bottom = cy - h2 / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
