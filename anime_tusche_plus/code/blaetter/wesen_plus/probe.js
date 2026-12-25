// probe.js (Gruppe wesen) – Probebilder: o=<typ[:nr]>,<pose>,<gesicht>,<ganz|kopf|mitte|fuss|hand|frei>[,k:v …] | nächstes Bild
// k:v: z.<name>=Zustand, o.<name>=Bauoption, cx/cy/cw = Kamera (Mitte, Breite), s=Maßstab, bg=meer|boden, lid, mund, dreh, wind
import * as THREE from 'three';
import { STILE, material } from '/flach2d/stile.js';
import { ellipse } from '/flach2d/form2d.js';
import { ausgabe } from './ausgabe2x.js';
const REG = {
  marine: ['figur_marine_plus', 'erstelleMarine'], fischpirat: ['figur_fischpirat_plus', 'erstelleFischpirat'], amazone: ['figur_amazone_plus', 'erstelleAmazone'], wano: ['figur_wanovolk_plus', 'erstelleWano'],
  ruffy: ['figur_ruffy_plus', 'erstelleRuffy'],
  seekoenig: ['wesen_plus', 'erstelleSeekoenig'], kaido: ['wesen_plus', 'erstelleKaidoDrache'], krokodil: ['wesen_plus', 'erstelleKrokodil'], tiger: ['wesen_plus', 'erstelleTiger'],
  schlange: ['wesen_plus', 'erstelleRiesenschlange'], baer: ['wesen_plus', 'erstelleBaer'],
  redforce: ['schiffe_plus', 'erstelleRedForce'], lamb: ['schiffe_plus', 'erstelleFlyingLamb'], sunny: ['schiffe_plus', 'erstelleSunny'], baratie: ['schiffe_plus', 'erstelleBaratie'],
  ruderboot: ['schiffe_plus', 'erstelleRuderboot'], fass: ['schiffe_plus', 'erstelleFass'], sabo: ['schiffe_plus', 'erstelleSaboBoot'], adel: ['schiffe_plus', 'erstelleAdelsschiff'], alvida: ['schiffe_plus', 'erstelleAlvidaSchiff'],
  strohhut: ['dinge_plus', 'erstelleStrohhut'], messer: ['dinge_plus', 'erstelleMesser'], teufelsfrucht: ['dinge_plus', 'erstelleTeufelsfrucht'], kiste: ['dinge_plus', 'erstelleSchatzkiste'], feuerfrucht: ['dinge_plus', 'erstelleFeuerfrucht'],
  sake: ['dinge_plus', 'erstelleSake'], vivre: ['dinge_plus', 'erstelleVivreCard'], weltflagge: ['dinge_plus', 'erstelleWeltflagge'], zeitung: ['dinge_plus', 'erstelleZeitung'], krug: ['dinge_plus', 'erstelleBierkrug'],
  handschellen: ['dinge_plus', 'erstelleHandschellen'], rohr: ['dinge_plus', 'erstelleEisenrohr'], korb: ['dinge_plus', 'erstelleEssenskorb'],
  menge: ['menge_plus', 'erstelleMengeProbe'], gruppe: ['menge_plus', 'erstelleGruppe'],
};
const O = new URLSearchParams(location.search).get('o') || 'marine:0,stehen,standard,ganz';
const LISTE = O.split('|');
const stil = { ...STILE[3], _ss: 2 }, male = ausgabe(), B = 1080, H = 1920;
const kam = new THREE.OrthographicCamera(0, B, H, 0, -10, 10); kam.position.z = 5;
const ANS = { kopf: [540, 1590, 520], mitte: [540, 1150, 560], fuss: [540, 420, 560], hand: [540, 1000, 640] };
const cache = {};
const lade = async (m) => (cache[m] ??= await import('/flach2d/' + m + '.js'));
window.zeichneBild = async (n) => {
  const [tn, pose, ges, ans, ...rest] = LISTE[n % LISTE.length].split(','), [typ, nr] = tn.split(':'), kv = Object.fromEntries(rest.map((r) => r.split(':')));
  const [mod, fn] = REG[typ], M = await lade(mod);
  const hg = new THREE.Scene(), sz = new THREE.Scene();
  const fl = (w, h, x, y, f, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(f, stil)); m.position.set(x, y, 0); m.renderOrder = o; hg.add(m); };
  const meer = kv.bg === 'meer';
  fl(B * 3, H * 3, B / 2, H / 2, meer ? 0xcfe3ea : 0xe9e2d0, 0); fl(B * 3, 1240, B / 2, meer ? 160 : -380, meer ? 0x5f95b4 : 0xcfc6b0, 1);
  if (!meer) { const sch = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(540, 226, 230, 22).map(([x, y]) => new THREE.Vector2(x, y)))), material(0x000000, stil, { alpha: 0.3 })); sch.renderOrder = 2; hg.add(sch); }
  const opt = { x: +(kv.x ?? 540), y: +(kv.y ?? 230), massstab: +(kv.s ?? 1) };
  if (nr !== undefined) opt.nr = +nr;
  for (const k in kv) if (k.startsWith('o.')) opt[k.slice(2)] = isNaN(+kv[k]) ? kv[k] : +kv[k];
  const fig = M[fn](stil, opt); sz.add(fig.wurzel); const Z = fig.zustand;
  if (fig.pose && pose && pose !== '-') fig.pose(pose); if (fig.gesicht && ges && ges !== '-') fig.gesicht(ges);
  Object.assign(Z, { lid: 1, ...(Z.mundAuf !== undefined ? { mundAuf: 0 } : {}) });
  for (const k in kv) { const v = +kv[k]; if (k.startsWith('z.')) Z[k.slice(2)] = isNaN(v) ? kv[k] : v; else if (k === 'lid') fig.lider(v); else if (k === 'mund') fig.mund(v); else if (['dreh', 'wind', 'windY'].includes(k)) Z[k] = v; }
  if (kv.seil && fig.seil) fig.seil([-1500, 1400], [1500, 1400], { durchhang: +(kv.dh ?? 900), phase: +(kv.sph ?? 0) });
  fig.aktualisiere();
  const A = ans === 'frei' || kv.cw ? [+(kv.cx ?? 540), +(kv.cy ?? 960), +(kv.cw ?? 1080)] : (ANS[ans] ?? [540, 960, 1080]), h = A[2] * H / B;
  kam.left = A[0] - A[2] / 2; kam.right = A[0] + A[2] / 2; kam.top = A[1] + h / 2; kam.bottom = A[1] - h / 2; kam.updateProjectionMatrix();
  male([[hg, kam], [sz, kam]]); return true;
};
window.bildInfo = { breite: B, hoehe: H, fps: 30, gpu: 'webgl', stil: 'tusche_plus' };
window.bereit = true;
