// probe.js – Probebilder für Marco: o=<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand|auge|neben>[,lid:0,mund:0.5,dreh:0.3,nick:0.8,wind:1 …]
// Mehrere Bilder in einem Lauf: Einträge mit | trennen (Bild n = Eintrag n).
// Zusätze: ace:1 (Ace daneben, beide Maßstab 1) · aceX:<px> (Abstand von Ace, Standard 700 = rechts; negativ = links von Marco)
//          acePose:<pose> · aceGes:<gesicht> · sitz:1 (Kiste unter der Pose hocken) · ms:<zahl> (Maßstab) · cam:<px> (Kamera seitlich schieben)
//          handL/handR:locker|offen|faust · armL/armR:hinter|vor|ganz_hinten · blickX/blickY · alle anderen k:v setzen fig.zustand[k] (Zahl)
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { TuschePlus, kurve } from '/flach2d/tusche_plus.js';
import { erstelleMarco, HOEHE_PX, SK, SITZ_HOEHE } from '/flach2d/figur_marco_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { ausgabe } from './ausgabe2x.js';
const O = new URLSearchParams(location.search).get('o') || 'laessig,standard,ganz';
const LISTE = O.split('|');
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(), B = 1080, H = 1920, BODEN = 230;
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(B * 6, H * 4, B / 2, H / 2, 0xe9e2d0, 0); fl(B * 6, 1240, B / 2, -380, 0xcfc6b0, 1);
const schatten = (x, b) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(0, 0, b, 24).map(([u, v]) => new THREE.Vector2(u, v)))), material(0x000000, stil, { alpha: 0.3 })); m.position.set(x, BODEN - 4, 0); m.renderOrder = 2; hg.add(m); return m; };
const schM = schatten(540, 250), schAce = schatten(540, 200);
// Holzkiste für die Pose hocken (eigene Gruppe hinter der Figur), mit sichtbarer Oberseite
const kisteG = new THREE.Group(); sz.add(kisteG); const TB = new TuschePlus(stil, kisteG); TB.basis = -200;
const HOLZ = { h: 0xb98a56, s: 0x7c5630, r: 0x9e7242, l: 0x4a2e16, g: 0xdcb684 };
function kiste(x, ms, an) {
  TB.beginne();
  if (an) {
    const m = SK * ms, sy = BODEN + SITZ_HOEHE * m, w = 380 * m, t = 64 * m;
    const v = TB.form([kurve([[x - w, BODEN + 18 * m, 1], [x - w, sy, 1], [x + w, sy, 1], [x + w, BODEN + 18 * m, 1]])], HOLZ, { d: 16 });
    for (const u of [-0.5, 0, 0.5]) TB.linie([[x + w * u, sy - 14 * m], [x + w * u + 2, BODEN + 30 * m]], 3.4, HOLZ.l, { ref: v, a: 0.8, e: 0.8 });
    for (const u of [-0.94, 0.94]) TB.linie([[x + w * u, sy - 8 * m], [x + w * u, BODEN + 26 * m]], 16 * m, HOLZ.s, { ref: v, a: 1, e: 1 });
    TB.form([kurve([[x - w, sy, 1], [x - w * 0.9, sy + t, 1], [x + w * 0.9, sy + t, 1], [x + w, sy, 1]])], { ...HOLZ, h: 0xd3a874, r: 0xc09462 }, { d: 8, kontur: 6, schraff: false });   // sichtbare Oberseite
  }
  TB.ende();
}
const fig = erstelleMarco(stil, { x: 540, y: BODEN, massstab: 1 }); sz.add(fig.wurzel);
const ace = erstelleAce(stil, { x: 540, y: BODEN, massstab: 1 }); ace.zeichner.basis = 100; sz.add(ace.wurzel);
const FEST = ['ace', 'aceX', 'acePose', 'aceGes', 'sitz', 'ms', 'cam'];
window.zeichneBild = async (n) => {
  const [pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(','); const P = {};
  for (const r of rest) { const i = r.indexOf(':'); P[r.slice(0, i)] = r.slice(i + 1); }
  const Z = fig.zustand, ms = P.ms != null ? +P.ms : 1, mitAce = P.ace === '1' || ans === 'neben', aceX = +(P.aceX ?? 700);
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, nick: 0, wind: 0, windY: 0, blick: [0, 0], atem: 0 }); fig.pose(pose).gesicht(ges);
  for (const [k, v] of Object.entries(P)) {
    if (FEST.includes(k)) continue;
    if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v);
    else if (k === 'handL') Z.hand.L = v; else if (k === 'handR') Z.hand.R = v; else if (k === 'armL') Z.arm.L = v; else if (k === 'armR') Z.arm.R = v;
    else if (k === 'blickX') Z.blick = [+v, Z.blick[1]]; else if (k === 'blickY') Z.blick = [Z.blick[0], +v]; else Z[k] = +v;
  }
  const xm = mitAce ? (aceX > 0 ? 300 : 300 - aceX) : 540, xa = xm + aceX;
  fig.wurzel.position.x = xm; fig.wurzel.scale.setScalar(ms * SK); schM.position.x = xm; schM.scale.setScalar(ms);
  kiste(xm, ms, P.sitz === '1');
  fig.aktualisiere();
  ace.wurzel.visible = schAce.visible = mitAce;
  if (mitAce) { ace.wurzel.position.x = xa; schAce.position.x = xa; ace.pose(P.acePose ?? 'stehen').gesicht(P.aceGes ?? 'standard').aktualisiere(); }
  const W = fig.punkte(), h = HOEHE_PX * ms, m = SK * ms, kx = xm + W.kopf.p[0] * m, ky = BODEN + W.kopf.p[1] * m, hp = W['hand_' + (P.handSeite ?? 'R')].p;
  const ANS = {
    ganz: [xm, BODEN + (h + 110) / 2 - 20, Math.max(1140, (h + 420) * B / H)], kopf: [kx, ky + 150 * m, 560], auge: [kx, ky + 122 * m, 300],
    mitte: [xm, BODEN + h * 0.66, 760], fuss: [xm, BODEN + 300, 760], hand: [xm + hp[0] * m, BODEN + hp[1] * m - 30, 520], neben: [(xm + xa) / 2, BODEN + 960, Math.abs(aceX) + 1120],
  };
  const A = ANS[ans] ?? ANS.ganz, hh = A[2] * H / B; A[0] += +(P.cam ?? 0); kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + hh / 2; kam.bottom = A[1] - hh / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
