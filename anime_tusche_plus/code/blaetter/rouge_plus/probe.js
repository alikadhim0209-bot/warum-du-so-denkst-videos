// probe.js – Probebilder für Rouge: o=<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand|bauch|bluete|breit>[,schluessel:wert …]
// Schlüssel: licht:gegen|weich (Standard weich) · bauch:0…1 · ges:0…1 (Gesicht sichtbar) · bluete:0…1 · handSinkt:0…1 · blickMeer:0…1 · streich:−1…1
//            dreh, wind, windY, mund · neben:ace (Ace daneben, Größenvergleich) · lieg:1 (flach hingelegt, Kopf links) · vorn:1 (Gruppe fig.vorn anhängen)
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { ausgabe } from './ausgabe2x.js';
const O = new URLSearchParams(location.search).get('o') || 'stehen,laecheln,ganz';
const LISTE = O.split('|');                                            // mehrere Bilder in einem Lauf: Bild n = Eintrag n
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(), B = 1080, H = 1920;
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hgW = new THREE.Scene(), hgG = new THREE.Scene(), sz = new THREE.Scene(), szV = new THREE.Scene();
const fl = (sc, w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; sc.add(m); return m; };
fl(hgW, B * 3, H * 3, B / 2, H / 2, 0xe9e2d0, 0); fl(hgW, B * 3, 1240, B / 2, -380, 0xcfc6b0, 1);
fl(hgG, B * 3, H * 3, B / 2, H / 2, 0xfbe7c2, 0); fl(hgG, B * 3, 900, B / 2, H + 300, 0xffd9a0, 1); fl(hgG, B * 3, 1240, B / 2, -380, 0x85613f, 2);   // Gegenlicht: helles Fenster, dunkler Boden
for (const sc of [hgW, hgG]) { const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(540, 226, 230, 22).map(([x, y]) => new THREE.Vector2(x, y)))), material(0x000000, stil, { alpha: 0.3 })); sch.renderOrder = 3; sc.add(sch); }
const FIG = {}, hole = (licht) => (FIG[licht] ??= erstelleRouge(stil, { x: 540, y: 230, licht, gesicht: licht === 'weich' ? 1 : 0 }));
const ace = erstelleAce(stil, { x: 780, y: 230 }); ace.zeichner.basis = 100;
const ANS = { kopf: [540, 1500, 520], mitte: [540, 1100, 620], fuss: [540, 420, 560], hand: [540, 1000, 640], bauch: [600, 1080, 700], bluete: [640, 1560, 300], breit: [540, 960, 1500] };
window.zeichneBild = async (n) => {
  const [pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(','), P = Object.fromEntries(rest.map((r) => r.split(':')));
  const licht = P.licht ?? 'weich', fig = hole(licht), Z = fig.zustand;
  while (sz.children.length) sz.remove(sz.children[0]); while (szV.children.length) szV.remove(szV.children[0]);
  sz.add(fig.wurzel); if (P.vorn) szV.add(fig.vorn);
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0], bauch: 1, gesicht: licht === 'weich' ? 1 : 0, bluete: 0, handSinkt: 0, blickMeer: 0, streich: 0 });
  fig.wurzel.rotation.z = 0; fig.wurzel.position.set(P.neben ? 330 : 540, 230, 0);
  fig.pose(pose).gesicht(ges);
  for (const [k, v] of Object.entries(P)) { if (k === 'mund') fig.mund(+v); else if (k === 'ges') Z.gesicht = +v; else if (!['licht', 'neben', 'lieg', 'vorn'].includes(k)) Z[k] = +v; }
  if (P.lieg) fig.lege([120, 700], [120 + 1403, 700 - 0]);              // Kopf links, Füße rechts (Kamera 'breit')
  fig.aktualisiere();
  if (P.neben) { sz.add(ace.wurzel); ace.pose('stehen').gesicht(ace.gesichter.includes('laecheln') ? 'laecheln' : ace.gesichter[0]).aktualisiere(); }
  let A = ANS[ans] ?? [540, 960, 1080]; if (P.lieg) A = [820, 760, 1700];
  const h = A[2] * H / B; kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + h / 2; kam.bottom = A[1] - h / 2; kam.updateProjectionMatrix();
  male([[licht === 'gegen' ? hgG : hgW, kam], [sz, kam], [szV, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
