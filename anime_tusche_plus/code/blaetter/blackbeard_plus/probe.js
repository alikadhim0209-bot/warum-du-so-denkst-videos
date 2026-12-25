// probe.js – Probebilder für Blackbeard: o=<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand|auge|neben>[,outfit:mantel,dunkel:1,lid:0,mund:0.5,dreh:0.3,wind:1 …]
// Mehrere Bilder in einem Lauf: Einträge mit | trennen (Bild n = Eintrag n).
// Zusätze: outfit:bord|mantel · ace:1 (Ace daneben, beide im Film-Maßstab) · sitz:1 (Trümmerblock unter der Pose sitzen) · ms:<zahl> (Maßstab, Standard = FILM_MASSSTAB) · cam:<px> (Kamera seitlich schieben)
//          dunkelHand:L|R|beide · haltL:kuchen|teller · haltR:kuchen|teller · handL/handR:locker|offen|faust · alle anderen k:v setzen fig.zustand[k] (Zahl)
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { TuschePlus, kurve } from '/flach2d/tusche_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB, HOEHE_PX, SK, SITZ_HOEHE } from '/flach2d/figur_blackbeard_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { ausgabe } from './ausgabe2x.js';
const O = new URLSearchParams(location.search).get('o') || 'stehen,standard,ganz';
const LISTE = O.split('|');
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(), B = 1080, H = 1920, BODEN = 230;
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(B * 6, H * 4, B / 2, H / 2, 0xe9e2d0, 0); fl(B * 6, 1240, B / 2, -380, 0xcfc6b0, 1);
const schatten = (x, b) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(0, 0, b, 24).map(([u, v]) => new THREE.Vector2(u, v)))), material(0x000000, stil, { alpha: 0.3 })); m.position.set(x, BODEN - 4, 0); m.renderOrder = 2; hg.add(m); return m; };
const schBB = schatten(540, 330), schAce = schatten(540, 200);
// Trümmerblock für die Pose sitzen (eigene Gruppe hinter der Figur)
const blockG = new THREE.Group(); sz.add(blockG); const TB = new TuschePlus(stil, blockG); TB.basis = -200;
const STEIN = { h: 0x9a948c, s: 0x6a6460, r: 0x847e78, l: 0x3c3836, g: 0xc9c4bc };
function block(x, ms, an) {
  TB.beginne();
  if (an) {
    const m = SK * ms, sy = BODEN + SITZ_HOEHE * m, w = 420 * m, t = 70 * m;
    const v = TB.form([kurve([[x - w, BODEN + 26 * m, 1], [x - w * 0.96, sy - 10 * m], [x - w * 0.9, sy, 1], [x + w * 0.88, sy, 1], [x + w * 0.97, sy - 30 * m], [x + w, BODEN + 22 * m, 1], [x + w * 0.5, BODEN + 6 * m], [x - w * 0.5, BODEN + 8 * m]])], STEIN, { d: 16 });
    TB.linie([[x - w * 0.6, sy - 60 * m], [x - w * 0.52, sy - 150 * m], [x - w * 0.62, sy - 230 * m]], 4, STEIN.l, { ref: v }); TB.linie([[x + w * 0.5, sy - 40 * m], [x + w * 0.58, sy - 120 * m]], 4, STEIN.l, { ref: v });
    TB.form([kurve([[x - w * 0.9, sy, 1], [x - w * 0.78, sy + t, 1], [x + w * 0.74, sy + t, 1], [x + w * 0.88, sy, 1]])], { ...STEIN, h: 0xb9b4ac, r: 0xa6a098 }, { d: 8, kontur: 6, schraff: false });   // sichtbare Oberseite
  }
  TB.ende();
}
const figs = { bord: erstelleBlackbeard(stil, { x: 540, y: BODEN, massstab: FILM_MASSSTAB, outfit: 'bord' }), mantel: erstelleBlackbeard(stil, { x: 540, y: BODEN, massstab: FILM_MASSSTAB, outfit: 'mantel' }) };
for (const f of Object.values(figs)) sz.add(f.wurzel);
const ace = erstelleAce(stil, { x: 540, y: BODEN, massstab: 1 }); ace.zeichner.basis = 100; sz.add(ace.wurzel);
window.zeichneBild = async (n) => {
  const [pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(','); const P = {};
  for (const r of rest) { const i = r.indexOf(':'); P[r.slice(0, i)] = r.slice(i + 1); }
  const outfit = P.outfit ?? 'bord', fig = figs[outfit], Z = fig.zustand, ms = P.ms != null ? +P.ms : FILM_MASSSTAB, mitAce = P.ace === '1' || ans === 'neben';
  for (const [k, f] of Object.entries(figs)) f.wurzel.visible = k === outfit;
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0], dunkel: 0, dunkelT: 0, wackel: 0, atem: 0 }); fig.pose(pose).gesicht(ges);
  for (const [k, v] of Object.entries(P)) {
    if (['outfit', 'ace', 'sitz', 'ms', 'cam'].includes(k)) continue;
    if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else if (k === 'dunkelHand') Z.dunkelHand = v;
    else if (k === 'haltL') Z.halt.L = v; else if (k === 'haltR') Z.halt.R = v; else if (k === 'handL') Z.hand.L = v; else if (k === 'handR') Z.hand.R = v;
    else if (k === 'blickX') Z.blick = [+v, Z.blick[1]]; else if (k === 'blickY') Z.blick = [Z.blick[0], +v]; else Z[k] = +v;
  }
  const xb = mitAce ? 380 : 540, xa = 1200;
  fig.wurzel.position.x = xb; fig.wurzel.scale.setScalar(ms * SK); schBB.position.x = xb; schBB.scale.setScalar(ms / FILM_MASSSTAB);
  block(xb, ms, P.sitz === '1');
  fig.aktualisiere();
  ace.wurzel.visible = schAce.visible = mitAce;
  if (mitAce) { ace.wurzel.position.x = xa; schAce.position.x = xa; ace.pose('stehen').gesicht('standard').aktualisiere(); }
  const h = HOEHE_PX * ms, kopfY = BODEN + (fig.punkte().kopf.p[1] + 150) * SK * ms, hp = fig.punkte()['hand_' + (Z.dunkelHand === 'L' ? 'L' : 'R')].p;
  const ANS = {
    ganz: [xb, BODEN + h / 2 - 20, Math.max(1240, (h + 300) * B / H)], kopf: [xb + fig.punkte().kopf.p[0] * SK * ms, kopfY - 30, 580], auge: [xb + fig.punkte().kopf.p[0] * SK * ms, kopfY + 6, 300],
    mitte: [xb, BODEN + h * 0.56, 1000], fuss: [xb, BODEN + 300, 900], hand: [xb + hp[0] * SK * ms - 40, BODEN + hp[1] * SK * ms + 40, 560], neben: [770, BODEN + 1010, 1760],
  };
  const A = ANS[ans] ?? ANS.ganz, hh = A[2] * H / B; A[0] += +(P.cam ?? 0); kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + hh / 2; kam.bottom = A[1] - hh / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
