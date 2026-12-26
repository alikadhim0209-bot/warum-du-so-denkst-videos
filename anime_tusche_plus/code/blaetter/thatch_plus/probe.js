// probe.js – Probebilder für Thatch: o=<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand|neben>[,schluessel:wert …]
// Mehrere Bilder in einem Lauf: Einträge mit | trennen (Bild n = Eintrag n).
// Schlüssel: stiefel:hoch|kurz · frucht:1 (Ersatz-Frucht in der rechten Hand, liegt hinter der Figur wie im Film mit halten()) · fass:1 (fig.trageFass())
//            fv:<zahl> fq:<zahl> fw:<zahl> (Frucht: Versatz längs / quer in Figur-Pixeln, Zusatzwinkel; Standard 98 / 0 / π)
//            heb:0…1 (fig.hebeFrucht(k) nach der Pose)
//            handL / handR:locker|offen|faust|halten · armL / armR:hinter|vor|ganz_hinten · lid, mund, dreh, wind, windY, blickX, blickY
// Ansicht neben = Thatch links, Ace rechts (Größenvergleich, beide Maßstab 1).
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { erstelleThatch, SK } from '/flach2d/figur_thatch_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleTeufelsfrucht } from '/flach2d/dinge_plus.js';
import { ausgabe } from './ausgabe2x.js';
const O = new URLSearchParams(location.search).get('o') || 'stehen,standard,ganz';
const LISTE = O.split('|');
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(), B = 1080, H = 1920, BODEN = 230;
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), szH = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(B * 6, H * 4, B / 2, H / 2, 0xe9e2d0, 0); fl(B * 6, 1240, B / 2, -380, 0xcfc6b0, 1);
const schatten = (b) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(0, 0, b, 22).map(([u, v]) => new THREE.Vector2(u, v)))), material(0x000000, stil, { alpha: 0.3 })); m.position.set(540, BODEN - 4, 0); m.renderOrder = 2; hg.add(m); return m; };
const schT = schatten(240), schA = schatten(210);
const FIG = {}, hole = (st) => (FIG[st] ??= erstelleThatch(stil, { x: 540, y: BODEN, stiefel: st }));
const ace = erstelleAce(stil, { x: 800, y: BODEN }); ace.zeichner.basis = 100;
const FM = 0.62 * SK, frucht = erstelleTeufelsfrucht(stil, { x: 0, y: 0, massstab: FM }), halter = new THREE.Group(); halter.add(frucht.wurzel);
frucht.aktualisiere(); { const p = frucht.punkte().griff.p; frucht.wurzel.position.set(-p[0] * FM, -p[1] * FM, 0); }
window.zeichneBild = async (n) => {
  const [pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(','), P = Object.fromEntries(rest.map((r) => r.split(':')));
  const fig = hole(P.stiefel ?? 'hoch'), Z = fig.zustand, neben = ans === 'neben', xt = neben ? 280 : 540;
  while (sz.children.length) sz.remove(sz.children[0]); while (szH.children.length) szH.remove(szH.children[0]);
  sz.add(fig.wurzel); fig.wurzel.position.x = xt; schT.position.x = xt;
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0], fass: 0 }); fig.pose(pose).gesicht(ges);
  if (P.fass) fig.trageFass(); if (P.heb) fig.hebeFrucht(+P.heb);
  for (const [k, v] of Object.entries(P)) {
    if (['stiefel', 'frucht', 'fass', 'fv', 'fq', 'fw', 'heb'].includes(k)) continue;
    if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else if (k === 'handL') Z.hand.L = v; else if (k === 'handR') Z.hand.R = v;
    else if (k === 'armL') Z.arm.L = v; else if (k === 'armR') Z.arm.R = v; else if (k === 'blickX') Z.blick = [+v, Z.blick[1]]; else if (k === 'blickY') Z.blick = [Z.blick[0], +v]; else Z[k] = +v;
  }
  fig.aktualisiere();
  const W = fig.punkte(), hr = W.hand_R, zw = ([u, v]) => [xt + u * SK, BODEN + v * SK];
  if (P.frucht) {                                                        // wie motor/bewegung_plus.js fertig(): Griff 38 × f hinter dem Handgelenk, versatz [0, 98], winkel π
    const c = Math.cos(hr.a), s = Math.sin(hr.a), q = +(P.fq ?? 0), l = -(38 * 1.124) - +(P.fv ?? 98), p = zw([hr.p[0] + q * c - l * s, hr.p[1] + q * s + l * c]);
    halter.position.set(p[0], p[1], 0); halter.rotation.z = hr.a + +(P.fw ?? Math.PI); szH.add(halter);
  }
  ace.wurzel.visible = false; schA.visible = neben;
  if (neben) { sz.add(ace.wurzel); ace.wurzel.visible = true; ace.wurzel.position.x = 850; schA.position.x = 850; ace.pose('stehen').gesicht(ace.gesichter[0]).aktualisiere(); }
  const hp = zw(hr.p), kp = zw(W.kopf.p);
  const ANS = { ganz: [540, 1070, 1250], kopf: [kp[0], kp[1] + 190, 640], mitte: [540, 1290, 780], fuss: [540, 470, 700], hand: [hp[0] + 30, hp[1] + 60, 560], neben: [560, 1110, 1400] };
  const A = ANS[ans] ?? ANS.ganz, h = A[2] * H / B; kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + h / 2; kam.bottom = A[1] - h / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [szH, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
