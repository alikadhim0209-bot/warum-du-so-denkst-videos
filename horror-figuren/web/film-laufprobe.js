// Laufprobe: Rennen von vorn, von hinten, im Vorbeilaufen und beim Abbremsen. Vorlage fuer jede Verfolgung: Einstellungen beginnen und enden in vollem Lauf (mitten), die Kamera laeuft mit, der Weg ist frei.
import * as M from '/maschine.js'; import { baueWelt } from '/welten.js'; import * as BW from '/bewegung.js';
const { THREE } = M, W = 1080, H = 1920, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), v = BW.v, weich = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const plan = await (await fetch('/plan.json')).json(), ma = new M.Maschine(document.getElementById('c'), { w: W, h: H, ss: 1, erhalten: true }), kam = new THREE.PerspectiveCamera(40, W / H, .05, 80), G = document.getElementById('o').getContext('2d');
const f = await M.ladeFigur('/modelle/nele.glb'); f.nm = 'nele'; f.pose({}); const flur = baueWelt('krankenhaus'); flur.s.add(f.obj); flur.s.traverse((o) => { if (o.isMesh && o.material.color?.getHexString() === '5c1116') o.visible = false; }); const sp = new BW.Spieler(f, { tempo: .8 }, []); BW.SICHT.kamera = kam; ma.look({ vig: .5, korn: .03 });
const TEMPO = 4.1, wand = new URLSearchParams(location.search).get('wand'), HAE = [[0, 'haengen']];
const lauf = (a, b, z0, o = {}) => ({ t0: a, t1: b, von: [-.05, z0], nach: [-.05, z0 + TEMPO * (b - a)], art: 'rennen', mitten: true, ...o });
const wackel = (t, k) => [Math.sin(t * 9.7) * .012 * k + Math.sin(t * 5.3) * .016 * k, Math.sin(t * 19.4) * .010 * k + Math.sin(t * 7.1) * .012 * k];
// Einstellung: [Anfang, Weg, Gefuehl, Blick, Kamera(t, z der Figur)]
const E = [
  [0, lauf(0, 2.5, -8.6), 'panik', (z) => [[0, v(0, 1.4, 30)], [1.0, v(-1.0, 1.4, -14), .5], [1.75, v(0, 1.4, 30), .45]], (t, z) => [[.35, 1.25, z + 3.1], [0, .98, z], 38]],
  [2.5, lauf(2.5, 4.5, -8.4, { tritt0: .30, fuss: 'Left' }), 'angst', () => [[0, v(0, 1.3, 30)]], (t, z) => [[-.45, .62, z - 2.7], [0, .92, z + .4], 44]],
  [4.5, lauf(4.5, 6.7, -6.0, { tritt0: .16, fuss: 'Left', ...(wand ? { nach: [-1.6, -.5], von: [0, -7] } : {}) }), 'panik', () => [[0, v(.3, 1.3, 30)]], (t, z) => [[.78, 1.05, 2.7], [-.02, .95, Math.min(z, 1.2)], 40]],
  [6.7, { t0: 6.7, t1: 8.7, von: [-.05, -5.4], nach: [-.05, .2], art: 'rennen', mitten: 'anfang', blick: 25 }, 'angst', () => [[0, v(0, 1.3, 30)], [8.6, v(1.1, 1.35, 3), .3]], (t, z) => [[.55, 1.3, 3.7], [0, .98, .1], 36]],
];
const nr_ = (t) => { let i = E.length - 1; while (i > 0 && E[i][0] > t + 1e-6) i--; return i; }, stelle = (t) => { const i = nr_(t), [, weg, emo, blick] = E[i]; sp.koerper(t, { weg, emo: [[0, emo]], blick: blick() }); sp.arme(t, HAE, HAE); sp.gesicht(t); return i; };
window.spieler = { n: sp }; window.probe = (nr) => { const t = nr / plan.fps; return [stelle(t), [['n', sp]]]; };
window.bildAt = (nr) => { const t = nr / plan.fps, i = nr_(t), z = BW.gang(E[i][1], t, sp).ort[1], [p, q, fov] = E[i][4](t, z), [x, y] = wackel(t, i === 2 ? .3 : 1); kam.position.set(p[0] + x, p[1] + y, p[2]); kam.lookAt(q[0] + x * .4, q[1] + y * .4, q[2]); kam.fov = fov; kam.updateProjectionMatrix(); kam.updateMatrixWorld(true); stelle(t); flur.zeit(t); ma.zeichne(flur.s, kam, t); G.globalAlpha = 1; G.drawImage(ma.r.domElement, 0, 0, W, H); };
window.jpg = () => document.getElementById('o').toDataURL('image/jpeg', .96).slice(23); window.schnitte = E.map((q) => q[0]); window.szenen = E.map((q) => [q[0], 'flur']); window.bereit = true;
