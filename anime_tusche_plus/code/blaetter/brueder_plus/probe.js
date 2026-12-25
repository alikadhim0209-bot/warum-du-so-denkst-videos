// probe.js – Probebilder der Brüder-Gruppe (Ace, Sabo, Kind und erwachsen) neben Ruffy.
// o=<figur>:<pose>,<gesicht>,<ganz|kopf|gruppe>[,opt:wert …]  Figuren: acekind, ace, sabokind, sabo, ruffy.  Mehrere Bilder mit | trennen.
// Optionen beim Bauen: rohr:1, ketten:1, hut:0, flammen:1 (Zustand), feuer:1 (Zustand); alles andere setzt fig.zustand[k] = v (lid, mund, dreh, wind, blick …).
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { ausgabe } from './ausgabe2x.js';
const O = new URLSearchParams(location.search).get('o') || 'acekind:stehen,standard,ganz';
const LISTE = O.split('|');
const gr = LISTE[0].split(',')[2] === 'gruppe';
const B = gr ? 1920 : 1080, H = gr ? 1080 : 1920;
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(B, H);
const MOD = { acekind: ['figur_acekind_plus.js', 'erstelleAceKind'], ace: ['figur_ace_plus.js', 'erstelleAce'], sabokind: ['figur_sabokind_plus.js', 'erstelleSaboKind'], sabo: ['figur_sabo_plus.js', 'erstelleSabo'], ruffy: ['figur_ruffy_plus.js', 'erstelleRuffy'] };
const bauer = {};
for (const n of new Set(LISTE.flatMap((e) => (gr ? Object.keys(MOD) : [e.split(':')[0]])))) { const [d, f] = MOD[n]; bauer[n] = (await import('/flach2d/' + d))[f]; }
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const hg = new THREE.Scene(), sz = new THREE.Scene();
const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
fl(9000, 4000, 1500, 1000, 0xe9e2d0, 0); fl(9000, 1240, 1500, -380, 0xcfc6b0, 1);
const schatten = (x, b) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(0, 226, b, 20).map(([a, c]) => new THREE.Vector2(a, c)))), material(0x000000, stil, { alpha: 0.3 })); m.position.x = x; m.renderOrder = 2; hg.add(m); return m; };
const schat = schatten(540, 180), figs = [];
const setze = (fig, pose, ges, rest) => {
  const Z = fig.zustand; Object.assign(Z, { lid: 1, mundAuf: 0, dreh: 0, wind: 0, windY: 0, blick: [0, 0] }); fig.pose(pose);
  fig.gesicht(fig.gesichter.includes(ges) ? ges : fig.gesichter[0]);
  for (const r of rest) { const [k, v] = r.split(':'); if (k === 'lid') fig.lider(+v); else if (k === 'mund') fig.mund(+v); else if (k === 'blick') fig.blick(+v, 0); else if (!['rohr', 'ketten', 'hut'].includes(k)) Z[k] = +v; }
  fig.aktualisiere();
};
window.zeichneBild = async (n) => {
  for (const f of figs) sz.remove(f.wurzel); figs.length = 0; for (const s of hg.children.filter((c) => c.userData.s)) hg.remove(s);
  const [kopf, ...rest0] = LISTE[n % LISTE.length].split(','), [name, pose] = kopf.split(':'), ges = rest0[0], ans = rest0[1], rest = rest0.slice(2);
  const opt = Object.fromEntries(rest.map((r) => r.split(':')).map(([k, v]) => [k, +v]));
  let A;
  if (gr) {
    const pl = { acekind: 620, sabokind: 1180, ruffy: 1780, ace: 2400, sabo: 3050 };
    for (const [nm, x] of Object.entries(pl)) {
      const f = bauer[nm](stil, { x, y: 230, ...(nm.endsWith('kind') ? { rohr: true } : {}) }); sz.add(f.wurzel); figs.push(f); f.zeichner.basis = 100 * figs.length;
      setze(f, 'stehen', nm === 'ruffy' ? 'grinsen' : ges, []);
      const s = schatten(x, 190 * f.wurzel.scale.x); s.userData.s = 1;
    }
    schat.visible = false; A = [1800, 1130, 4100];
  } else {
    const fig = bauer[name](stil, { x: 540, y: 230, ...(opt.rohr ? { rohr: true } : {}), ...(opt.ketten ? { ketten: true } : {}), ...('hut' in opt ? { hut: !!opt.hut } : {}) });
    sz.add(fig.wurzel); figs.push(fig); setze(fig, pose, ges, rest);
    const sc = fig.wurzel.scale.x, h = (fig.masse?.scheitel ?? 1500) * sc, kp = fig.punkte().kopf.p; schat.visible = true; schat.position.x = 540;
    if (ans === 'kopf') A = [540 + kp[0] * sc, 230 + (kp[1] + 110) * sc, (fig.kopfBreite ?? 620) * sc];
    else { const vh = Math.max(1450, h * 1.16 + 240); A = [540, 230 - 110 + vh / 2, vh * B / H]; }
  }
  const h = A[2] * H / B; kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + h / 2; kam.bottom = A[1] - h / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
