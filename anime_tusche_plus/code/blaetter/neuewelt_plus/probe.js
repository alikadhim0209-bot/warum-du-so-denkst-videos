// probe.js (neuewelt_plus) – Probebilder der Gruppe neuewelt. URL-Parameter:
//   o=<figur>~<bilder> (figur = <jinbe|doflamingo|law|katakuri|bigmom|kaido>   Figur; Bilder: o=<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand>[,lid:0,mund:0.5,dreh:0.3,wind:1,faeden:1]  (| trennt mehrere Bilder)
//   Blatt-Maßstab: Figur wird auf ca. 1500 px Höhe gebracht, damit Ganzkörper und Kopf in jedes Hochformat-Bild passen (echte Größe steht im Bericht).
//   f=gruppe: Gruppenbild aller Figuren neben Ruffy, Querformat 1920×1080, Riesen im Film-Maßstab (siehe FILM).
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { ausgabe } from './ausgabe2x.js';
const Q = new URLSearchParams(location.search), OO = Q.get('o') || 'jinbe~stehen,neutral,ganz', FN = OO.split('~')[0], O = OO.split('~')[1] || 'stehen,neutral,ganz';   // o=<figur>~<bild>|<bild>
const MODS = { jinbe: ['figur_jinbe_plus', 'erstelleJinbe'], doflamingo: ['figur_doflamingo_plus', 'erstelleDoflamingo'], law: ['figur_law_plus', 'erstelleLaw'],
  katakuri: ['figur_katakuri_plus', 'erstelleKatakuri'], bigmom: ['figur_bigmom_plus', 'erstelleBigMom'], kaido: ['figur_kaido_plus', 'erstelleKaido'] };
const FILM = { jinbe: 0.8, doflamingo: 0.8, law: 1, katakuri: 0.5, bigmom: 0.27, kaido: 0.36 };   // empfohlener Film-Maßstab (massstab-Parameter)
const stil = { ...STILE[3], _ss: 2 }, gruppe = FN === 'gruppe', B = gruppe ? 3200 : 1080, H = gruppe ? 1600 : 1920, male = ausgabe(B, H);
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
const GY = gruppe ? 190 : 230;
fl(24000, 24000, 3000, 2000, 0xe9e2d0, 0); fl(24000, 1240, 3000, GY - 620 - 40, 0xcfc6b0, 1);
const sch = (x, rx) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(x, GY - 4, rx, 22).map(([a, b]) => new THREE.Vector2(a, b)))), material(0x000000, stil, { alpha: 0.3 })); m.renderOrder = 2; hg.add(m); };
let LISTE = O.split('|'), fig, mb = 1;
if (gruppe) {
  const { erstelleRuffy } = await import('/flach2d/figur_ruffy_plus.js');
  const arr = [['ruffy', null], ...Object.keys(MODS).map((k) => [k, MODS[k]])], XS = [200, 940, 1710, 2560, 3530, 4670, 6060];
  for (let i = 0; i < arr.length; i++) {
    const [k, m] = arr[i]; let f;
    if (!m) { f = erstelleRuffy(stil, { x: XS[i], y: GY }); f.pose('stehen'); f.gesicht('grinsen'); }
    else { const M = await import('/flach2d/' + m[0] + '.js'); f = M[m[1]](stil, { x: XS[i], y: GY, massstab: FILM[k] }); f.pose('stehen'); f.gesicht('neutral'); }
    f.aktualisiere(); sz.add(f.wurzel); sch(XS[i], m ? 220 + 150 * (FILM[k] ?? 1) : 200);
  }
  LISTE = ['x'];
} else {
  const m = MODS[FN], M = await import('/flach2d/' + m[0] + '.js'); const probe = M[m[1]](stil, { x: 540, y: GY });
  mb = 1500 / probe.hoehePx(); fig = M[m[1]](stil, { x: 540, y: GY, massstab: mb }); sz.add(fig.wurzel); sch(540, 240);
}
window.zeichneBild = async (n) => {
  if (gruppe) {                                                          // Querformat: Welt 1920×1080, Boden bei GY; Ruffy 1479 px würde nicht passen → Kamera zeigt 2,3-fache Höhe
    const w = 7000, h = w * H / B; kam.left = -200; kam.right = -200 + w; kam.bottom = GY - 150; kam.top = GY - 150 + h; kam.updateProjectionMatrix(); male([[hg, kam], [sz, kam]]); return true;
  }
  const [pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(','), Z = fig.zustand;
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0] }); fig.pose(pose).gesicht(ges);
  for (const r of rest) { const [k, v] = r.split(':'); if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else Z[k] = +v; }
  fig.aktualisiere();
  const kp = fig.ort('kopf').p, S = fig.wurzel.scale.x, kopfY = GY + (kp[1] + 120 * fig.kg) * S, kopfB = 2.3 * 100 * fig.kg * S * 1.1;
  const ANS = { ganz: [540, GY + 780, 1060], kopf: [540 + kp[0] * S, kopfY, kopfB * 1.7], mitte: [540, GY + 1000, 760], fuss: [540, GY + 230, 760], hand: [540, GY + 700, 700], breit: [470, GY + 250, 1800], weit: [540, GY + 1000, 2600], ganzb: [540, GY + 780, 1800] };
  const A = ANS[ans] ?? ANS.ganz, h = A[2] * H / B; kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + h / 2; kam.bottom = A[1] - h / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
