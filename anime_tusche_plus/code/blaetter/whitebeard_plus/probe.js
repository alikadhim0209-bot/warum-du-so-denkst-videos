// probe.js – Probebilder Whitebeard: o=<pose>,<gesicht>,<ansicht>[,lid:0,mund:0.5,dreh:0.3,wind:1,thron:1,waffe:1,mantel:0,nick:1,kg:304,spiegel:1]
// Ansichten: ganz, weit, riesig, hoch (mit Waffe), kopf, mitte, fuss, handR, handL, sitz, ace (Ace steht daneben, beide im Film-Maßstab), reihe (Jinbe, Blackbeard, Ace, Whitebeard), zeichen (das Piratenzeichen in vier Fassungen).
// Mehrere Bilder in einem Lauf: Einträge mit | trennen, Bild n = Eintrag n.
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { TuschePlus, kurve } from '/flach2d/tusche_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB, C } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { zeichenWhitebeard, zeichenWhitebeardTattoo, ZEICHEN } from '/flach2d/hilf_whitebeard_plus.js';
import { ausgabe } from './ausgabe2x.js';
const O = new URLSearchParams(location.search).get('o') || 'stehen,standard,ganz';
const LISTE = O.split('|');
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(), B = 1080, H = 1920, BO = 230;
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(B * 9, H * 9, B / 2, H / 2, 0xe9e2d0, 0); fl(B * 9, 2240, B / 2, -880, 0xcfc6b0, 1);
const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(540, BO - 4, 560, 40).map(([x, y]) => new THREE.Vector2(x, y)))), material(0x000000, stil, { alpha: 0.3 }));
sch.renderOrder = 2; hg.add(sch);
// Whitebeard im Film-Maßstab (0,40 → 2264 px hoch); Fassungen entstehen bei Bedarf (waffe:1, kg:<Kopfhöhe>)
const figs = {}, hole = (waffe, kg) => { const n = `${waffe}_${kg}`; if (!figs[n]) { figs[n] = erstelleWhitebeard(stil, { x: 540, y: BO, massstab: FILM_MASSSTAB, waffe: !!waffe, ...(kg ? { kopfGr: kg } : {}) }); sz.add(figs[n].wurzel); } return figs[n]; };
const ace = erstelleAce(stil, { x: -330, y: BO, massstab: 1 }); ace.zeichner.basis = 2000; sz.add(ace.wurzel);
// Größenreihe (Ansicht reihe): Ace, Blackbeard, Jinbe, Whitebeard im Film-Maßstab. Fehlt eine Datei, bleibt der Platz leer.
const reihe = [];
for (const [datei, name, x0, ms] of [['figur_blackbeard_plus', 'erstelleBlackbeard', -1010, null], ['figur_jinbe_plus', 'erstelleJinbe', -1700, 0.8]]) {
  try { const m = await import(`/flach2d/${datei}.js`), f = m[name](stil, { x: x0, y: BO, massstab: ms ?? m.FILM_MASSSTAB }); f.zeichner.basis = 6000 + reihe.length * 2000; sz.add(f.wurzel); reihe.push(f); } catch (e) { console.warn('Größenreihe: ' + datei + ' fehlt oder passt nicht: ' + e.message); }
}
const zg = new THREE.Group(); sz.add(zg); const ZT = new TuschePlus(stil, zg); ZT.basis = 4000;
const ANS = { ganz: [540, 1420, 1500], hoch: [440, 1560, 1760], kopf: [540, BO + 2100, 640], mitte: [540, BO + 1560, 1180], fuss: [540, BO + 330, 940], handR: [60, BO + 1080, 640], handL: [1020, BO + 1080, 640],
  sitz: [540, 1220, 1640], weit: [440, 1500, 1900], riesig: [340, 1900, 2400], ace: [270, 1420, 1980], zeichen: [540, 960, 1080], reihe: [-560, 1960, 3560] };
function zeichenBlatt() {
  ZT.beginne();
  zeichenWhitebeard(ZT, 0, 290, 1500, 200, ZEICHEN.flagge);                                                                  // frei, mit eigener Kontur
  const tuch = ZT.form([kurve([[560, 1740, 1], [1020, 1730, 1], [1030, 1270, 1], [556, 1262, 1]])], { h: 0x1c1a22, s: 0x0c0a10, r: 0x2a2832, l: 0x3a3848, g: 0x55526a }, { d: 16 });
  zeichenWhitebeard(ZT, tuch, 792, 1500, 200, ZEICHEN.flagge);                                                               // in ein dunkles Flaggentuch geschnitten
  const segel = ZT.form([kurve([[60, 1060, 1], [520, 1070, 1], [540, 560, 1], [40, 548, 1]])], C.mantel, { d: 18 });
  zeichenWhitebeard(ZT, segel, 290, 810, 210, ZEICHEN.segel);                                                                // auf einem hellen Segel
  const hautF = ZT.form([kurve([[580, 1060], [1020, 1040], [1040, 600], [800, 540], [570, 590]])], C.haut, { d: 26 });
  zeichenWhitebeardTattoo(ZT, hautF, 800, 810, 150, { luecke: C.haut.h });                                                   // Tattoo (Marco), groß
  zeichenWhitebeardTattoo(ZT, hautF, 640, 990, 34, { luecke: C.haut.h });                                                    // Tattoo klein
  zeichenWhitebeard(ZT, 0, 200, 300, 60, ZEICHEN.flagge); zeichenWhitebeard(ZT, 0, 420, 300, 30, ZEICHEN.flagge);            // klein: noch lesbar?
  const t2 = ZT.form([kurve([[560, 420, 1], [760, 418, 1], [764, 190, 1], [556, 186, 1]])], { h: 0x1c1a22, s: 0x0c0a10, r: 0x2a2832, l: 0x3a3848, g: 0x55526a }, { d: 10 });
  zeichenWhitebeard(ZT, t2, 660, 304, 84, ZEICHEN.flagge);
  ZT.ende();
}
window.zeichneBild = async (n) => {
  const [pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(','), opt = Object.fromEntries(rest.map((r) => r.split(':')));
  const fig = hole(opt.waffe === '1' || ans === 'hoch' ? 1 : 0, +(opt.kg ?? 0)), Z = fig.zustand;
  for (const f of Object.values(figs)) f.wurzel.visible = f === fig && ans !== 'zeichen';
  ace.wurzel.visible = ans === 'ace' || ans === 'reihe'; for (const f of reihe) { f.wurzel.visible = ans === 'reihe'; if (ans === 'reihe') { f.pose('stehen'); f.aktualisiere(); } } zg.visible = ans === 'zeichen'; sch.visible = ans !== 'zeichen';
  Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0], thron: 0, mantel: 1, atem: 0 }); fig.pose(pose).gesicht(ges);
  for (const [k, v] of Object.entries(opt)) { if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else if (k === 'kg' || k === 'waffe' || k === 'spiegel') continue; else Z[k] = +v; }
  fig.wurzel.scale.x = Math.abs(fig.wurzel.scale.y) * (opt.spiegel ? -1 : 1);
  fig.aktualisiere();
  if (ans === 'ace' || ans === 'reihe') { ace.pose('stehen').gesicht('ernst'); ace.aktualisiere(); }
  if (ans === 'zeichen') zeichenBlatt(); else { ZT.beginne(); ZT.ende(); }
  const A = ANS[ans] ?? ANS.ganz, h = A[2] * H / B; kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + h / 2; kam.bottom = A[1] - h / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
