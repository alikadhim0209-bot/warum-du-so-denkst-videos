// "Mach kein Licht an": Resi, die falsche Oma, die Elf. Alle Zeiten kommen aus plan.json.
import * as MA from '/maschine.js'; import { Spieler, woerter, SICHT, umStab, atemzug } from '/bewegung.js'; import { gang, tritte } from '/gang.js'; import * as OR from '/ort-raunacht.js'; import * as HZ from '/holz-raunacht.js'; import { Dampf, Schnee } from '/dampf-raunacht.js'; import * as MU from '/mund-raunacht.js'; import { lippenform } from '/feinschliff-raunacht.js'; import { gesichtshaut, lichtneutral } from '/haut-raunacht.js';
const { THREE } = MA, W = 1080, H = 1920, { sin, cos, PI, abs, min, max, floor, exp, pow, hypot } = Math, D = PI / 180, V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const cl = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, weich = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, zw = (t, a, b) => weich((t - a) / (b - a)), v = (...a) => a[0]?.isVector3 ? a[0].clone() : Array.isArray(a[0]) ? new V3(...a[0]) : new V3(...a);
const ns = (x, s = 0) => { const h = (n) => { const q = sin((n + s * 17.13) * 127.1) * 43758.5453; return (q - floor(q)) * 2 - 1; }, i = floor(x), f = weich(x - i); return h(i) + (h(i + 1) - h(i)) * f; };
const plan = await (await fetch('/plan.json')).json(), Z = plan.zeilen; await Promise.all(['800 60px Mont', '700 60px Mont'].map((f) => document.fonts.load(f)));
const A = (k, d = 0) => Z[k].a + d, B = (k, d = 0) => Z[k].b + d, wz = (k, i, d = 0) => Z[k].w[i].a + d, we = (k, i, d = 0) => Z[k].w[i].b + d;
const ma = new MA.Maschine(document.getElementById('c'), { w: W, h: H, ss: 1, erhalten: true }), kam = new THREE.PerspectiveCamera(40, W / H, .03, 130), G = document.getElementById('o').getContext('2d'); SICHT.kamera = kam;
const LOOK = { linie: 2.4, wackel: 1.0, sens: .66, korn: .028, vig: .46, saett: 1.06, kontrast: 1.05, hell: 1.10, stufen: [0, 1] }; ma.look(LOOK);

// ------------------------------------------------------------ Figuren
const lad = async (n) => { const f = await MA.ladeFigur('/modelle/rn-' + n + '.glb'); f.nm = n; f.obj.visible = false; return f; };
const ZN = window.NUR_Z || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; const [RE, OM, HR, HL, ALT, ...ZF] = await Promise.all(['resi', 'oma', 'hand', 'handl', 'alt', ...ZN.map((i) => 'z' + i)].map(lad));
const KOPFG = { 1: 1.16, 2: 1.22, 3: 1.10, 4: 1.20, 5: 1.12, 6: 1.18, 7: 1.14, 8: 1.20, 9: 1.14, 10: 1.22, 11: 1.16 }, HOLZF = { 1: '#8d6f55', 2: '#a3805e', 3: '#b08c66', 4: '#7d6248', 5: '#96795d', 6: '#5f4a38', 7: '#86705c', 8: '#9b7348', 9: '#b59a78', 10: '#6d5a48', 11: '#a89880' }, HAUTF = { 1: '#c39a84', 2: '#c8977c', 3: '#d9ae96', 4: '#b88b74', 5: '#c4a496', 6: '#ad7f6a', 7: '#bd9a8a', 8: '#c5937a', 9: '#d2ab9a', 10: '#a98a7c', 11: '#bba597' };
MU.lippenkante(RE, '#ecc4a4', '#b8645c'); MU.dunkel(RE, 1.5, 2.3); lippenform(RE); MU.lippenkante(OM, '#e2b79c', '#a9584f'); MU.dunkel(OM, 1.5, 2.3); lippenform(OM);
HZ.wachsholz(RE, { kopf: 1.0, seite: -1 }); gesichtshaut(RE, { kopf: 1.0, ring: [.70, .56, .66], staerke: .62, lid: .50, wange: .30, sack: .42, falt: [.60, .40, .36], grund: [.10, .03, .03, .06], flecken: .35 });
for (const f of [RE]) lichtneutral(f, { kopf: .45, koerper: .45, naegel: .45, haare: .45 }); lichtneutral(OM, { kopf: .45, koerper: .45, naegel: .45, haare: .4 }); HZ.schwinge(RE, /^haare/);
const ZG = {}; ZF.forEach((f, i) => { const n = ZN[i]; HZ.maskenhaut(f, { kopf: KOPFG[n], holz: HOLZF[n], haut: HAUTF[n], saat: n }); HZ.schwinge(f); lichtneutral(f, { kopf: .35, koerper: .35 }); ZG[n] = f; });
const RP = new Spieler(RE, { tempo: .95, atem: .36, blinzeln: 3.4, kopf: .66, unruhe: 1.0 }, woerter(plan, 'du')), OP = new Spieler(OM, { tempo: 1.7, atem: .001, blinzeln: 9999, unruhe: .35, leben: .0, kopf: .75 }, woerter(plan, 'oma'));
const ZP = {}; for (const n of ZN) ZP[n] = new Spieler(ZG[n], { tempo: 1.3, atem: .001, blinzeln: 9999, unruhe: .5, leben: .1, breit: .13, kopf: .9 }, []);

// ------------------------------------------------------------ Orte
const HOF = OR.hof(), STU = OR.stube(); for (const q of [HOF, STU]) { q.dampf = new Dampf(q.s); q.L0 = {}; for (const k in q.L) { const l = q.L[k]; q.L0[k] = [l.position.clone(), l.target?.position.clone(), l.intensity, l.color.clone(), l.groundColor?.clone()]; } }
let RAUM = HOF.s, ORT = HOF; const ALLEF = [RE, OM, HR, HL, ALT, ...ZF];
const rein = (q, ...F) => { ORT = q; RAUM = q.s; for (const f of F) { q.s.add(f.obj); f.obj.visible = true; } };
const P3 = (a) => (a.isVector3 ? a : new V3(...a)); const licht = (q, o = {}) => { for (const k in q.L) { const l = q.L[k], z = q.L0[k], e = o[k]; l.position.copy(e?.[1] ? P3(e[1]) : z[0]); if (l.target) l.target.position.copy(e?.[2] ? P3(e[2]) : z[1]); l.intensity = Array.isArray(e) ? e[0] : e ?? z[2]; l.color.copy(z[3]); if (e?.[3]) l.color.set(e[3]); } };
const cam = (p, z, fov = 40, roll = 0) => { kam.fov = fov; kam.position.copy(P3(p)); kam.up.set(sin(roll * D), cos(roll * D), 0); kam.lookAt(P3(z)); kam.updateProjectionMatrix(); kam.updateMatrixWorld(true); };
function leer(t) { for (const f of ALLEF) f.obj.visible = false; HOF.spuren([]); HOF.aussen.visible = HOF.innen.visible = true; HOF.scheibe.U.uLoch.value.set(0, 0, 0, 0); HOF.scheibe.U.uHau.value.set(0, 0, 0, 0); STU.weht.o.visible = false; STU.htuer.rotation.y = 0; for (const q of [HOF, STU]) { q.zeit(t); q.dampf.neu(); } RE.holz.wachse(-9, 0); RE.schwung(t, .0006); }
window.S_ = { THREE, RP, OP, ZP, RE, OM, HR, HL, ALT, ZG, HOF, STU, kam, ma, licht, cam, rein, v, leer };

//@@FILM

const SCH = window.SCH_ || [];
window.schau = async (x) => { leer(0); if (x.t !== undefined) bild(x.t); else { await eval('(async()=>{' + x.js + '})()'); ORT.dampf.fertig(); ma.zeichne(RAUM, kam, 1); G.drawImage(document.getElementById('c'), 0, 0); } return document.getElementById('o').toDataURL('image/jpeg', .92).split(',')[1]; };
window.masse = [W, H]; window.bereit = true;
