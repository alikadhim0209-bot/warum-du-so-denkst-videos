// Folge "neid", Fahrten 6-9: Turm, die stille Frau, der Blick, der groessere Stuhl
import { Kamera } from './folge.js';
import { vorstadt, hauslichter } from './orte_aussen.js';
import { effekt, requisite } from './effekte.js';
import { fliege } from './fahrten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS, redet, variante } from './figur.js';
import { bewegung } from './helfer.js';
import * as H from './neid_hilfe.js';
import { V, weich, klemm, stoss, licht, welt, THREE } from './neid_hilfe.js';
import { OPT, NACHBAR } from './neid_1.js';
const OMA = variante(LOOKS.oma, { hut: null, farbe: '#8a5fd0', haarfarbe: '#d9d6df' }); OMA.glanz = OMA.haarfarbe;
const Y0 = 5.4; // Oberkante, auf der die neuen Stockwerke sitzen
function gelaende(o, { nacht = false } = {}) { // sein ganzes Grundstueck: Turm, goldener Flamingo, Pool, Sprungturm, vierzig Flamingos, Feuerwehr
  const T = H.turm(o.W, { n: 4, nacht }); T.position.set(1.4, Y0, 22.2); const G = H.flamingo(o.W, { gold: true, nacht }); G.scale.setScalar(3.4); G.position.set(1.4, Y0 + T.userData.oben, 22.2);
  const p = H.pool(o.W, 2.7, { h: 0.9, c: 0xff7a2a, nacht }), tu = H.sprungturm(o.W, 5.4); p.position.set(4.6, 0.05, 11.2); tu.position.set(9.0, 0.05, 12.0); o.scene.add(T, G, p, tu); const Z = H.rng(5);
  for (let i = 0; i < 40; i++) { const f = H.flamingo(o.W), r = Math.floor(i / 10), k = i % 10; f.position.set(-1.2 + k * 1.25 + 0.25 * Z(), 0.05, r < 2 ? 7.95 + r * 0.55 : 14.2 + (r - 2) * 0.7); f.rotation.y = Math.PI / 2 + (Z() - 0.5) * 0.9; o.scene.add(f); }
  return { oben: Y0 + T.userData.oben, zeige(t) { G.rotation.y = t * 1.1; p.userData.zeige(t); } };
}

// ---------- 6: am Turm hinauf, das Flugzeug weicht aus, unten der Streifenwagen ----------
const turm = (plan) => ({ id: 'turm', ab: plan.an('Bald') - 0.06, rein: { art: 'reiss', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(54); welt(o, [[-14, 22, -5.6, 18]], { flugzeug: false });
  const A = gelaende(o), held = new Figur(LOOKS.daleBrille, { licht: li }), cop = new Figur(LOOKS.polizist, { licht: li }), pw = new Fahrzeug('polizei', { schild: 'POL 1' }), fl = H.flieger(o.W); o.scene.add(held.g, cop.g, pw.g, fl);
  const tD = plan.an('Da hält'), t1 = plan.an('Ihr Turm'), t2 = plan.an('Dann soll'), tG = plan.an('goldener'), tH = tD + 0.1, xw = (t) => -4.4 + 13 * (1 - klemm((t - tH + 2.2) / 2.2)) ** 2;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    A.zeige(t); const X = xw(t); pw.g.position.set(X, 0, -2.0); pw.g.rotation.y = Math.PI; pw.zeige({ strecke: -X, licht: 1, blaulicht: true, bremslicht: 1 }, t); pw.g.visible = t > tH - 2.2;
    fliege(cam, [[S.ab, [-5.0, 1.8, -3.0], [1.4, 5.0, 22], 56], [plan.an('Stockwerke'), [-6.4, 9.0, -5.0], [1.6, 11.0, 22], 56], [tG + 0.3, [-6.0, 18.6, 3.0], [1.5, 19.4, 22.2], 52], [tD - 0.2, [-8.0, 17.0, -4.0], [1.8, 15.2, 22], 54], [tD + 0.9, [-3.8, 1.8, -6.6], [0.2, 2.6, 4.4], 54], [t1 + 0.5, [-1.4, 1.7, -7.0], [0.9, 2.1, 2.0], 52], [t2, [0.4, 1.65, -6.8], [0.9, 2.2, 2.0], 52], [t2 + 1.0, [1.2, 1.5, -6.2], [1.0, 4.6, 6.0], 56], [S.bis, [1.4, 1.5, -6.6], [1.0, 5.4, 6.0], 58]], t, { wackeln: 0.006 });
    const da = t > tH + 0.2, wk = klemm((t - tH - 0.2) / (t1 - tH)); cop.g.visible = da; cop.g.position.set(-0.3 - 3.3 * (1 - wk), 0, -0.3 - 0.5 * (1 - wk)); held.g.position.set(1.8, 0, -0.2);
    cop.zeige({ ...(wk < 1 ? { haltung: 'geht', laufphase: 3.34 * wk / 0.96 } : { haltung: 'steht', arme: { l: 'inhueften', r: 'zeigthoch' } }), nach: held.g, gesicht: 'streng', sprechen: redet(plan, t, t1, plan.ende('Flugverkehr', 1)) }, cam, t);
    held.zeige({ haltung: t > t2 - 0.1 ? 'steht' : 'verschraenkt', ...(t > t2 - 0.1 ? { arme: { l: 'inhueften', r: 'winkt' } } : {}), nach: t > t2 ? cam : cop.g, brille: 'auf', gesicht: 'dreist', sprechen: redet(plan, t, t2, plan.ende('umziehen')) }, cam, t);
    const s = t - (t2 + 1.0); fl.position.set(1.4 + 24 * s, 17.5 + 9.5 * Math.exp(-(s * s) * 7), 32); fl.rotation.set(0, 0, -1.0 * s * Math.exp(-(s * s) * 5) * 2); fl.visible = s > -1;
    o.fokus = t < tD ? new V(1, 0, 16) : new V(0, 0, 1); o.zeige(t, cam);
  } };
} });

// ---------- 7: Abend gegenueber. Von oben zu ihr, dann marschiert er heran. Eine Einstellung ----------
const FX = 3.0, FZ = -10.4;
const abend = (o) => { hauslichter(o, 4, { bunt: true }); };
const frau = (plan) => ({ id: 'frau', ab: plan.an('Nur eine') - 0.08, rein: { art: 'blende', dauer: 0.45 }, bau(R, plan, S) {
  const st = 'nacht', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-14, 22, -16, 18]]); abend(o);
  const A = gelaende(o, { nacht: true }), held = new Figur(LOOKS.dale, { licht: li }), oma = new Figur(OMA, { licht: li }), s = requisite('klappstuhl', { farbe: 0x2fb5ff }); s.position.set(FX, 0.05, FZ); o.scene.add(held.g, oma.g, s); o.licht([FX + 0.8, 3.0, FZ + 2.4], { farbe: 0xffc890, k: 34, weite: 13 }); o.licht([4.6, 2.2, 9.0], { farbe: 0x66e0ff, k: 40, weite: 14 }); o.licht([-3, 5, 8], { farbe: 0xff9ac8, k: 40, weite: 18 }); oma.g.position.set(FX, 0.05, FZ + 0.08);
  const tG = plan.an('Gegenüber'), tK = plan.an('Klappstuhl'), tD = plan.an('Das hält'), t1 = plan.an('Sind Sie'), t2 = plan.an('Nein'), t3 = plan.an('Das sehe'), zH = FZ + 0.1, xH = FX - 1.6;
  const an0 = plan.an('Er marschiert') - 0.7, zw = (t) => { const u = klemm((t - an0) / (t1 - 0.05 - an0)); return 3.2 + (zH - 3.2) * u; };
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    A.zeige(t);
    fliege(cam, [[S.ab, [12.0, 13.0, -16.0], [2.0, 9.5, 16], 56], [tG + 0.3, [9.4, 6.4, -14.2], [2.8, 2.2, -4], 55], [tK, [6.6, 1.7, -6.6], [3.0, 1.35, FZ - 0.1], 48], [tD, [6.2, 1.7, -6.4], [2.6, 1.35, FZ], 48], [t1, [4.6, 1.7, -5.0], [2.25, 1.4, FZ - 0.2], 48], [plan.an('Auf den') + 0.5, [2.7, 1.6, -6.3], [1.85, 1.4, FZ - 0.1], 47], [t2 - 0.35, [2.6, 1.55, -6.3], [2.0, 1.4, FZ - 0.1], 47], [t2 + 0.35, [3.3, 1.35, -7.0], [2.9, 1.1, FZ], 46], [t3 + 0.7, [3.1, 1.3, -7.4], [2.85, 1.12, FZ], 46], [S.bis, [3.2, 1.55, -5.5], [2.3, 1.35, FZ - 0.2], 46]], t, { wackeln: 0.006 });
    const z = zw(t), w = t > t1 - 0.05; held.g.position.set(xH, Math.abs(z) > 4 ? 0.05 : 0, z); held.g.visible = t > an0 - 0.6;
    held.zeige(w ? { haltung: t > t2 - 0.2 ? 'steht' : 'fassungslos', nach: oma.g, gesicht: t > t2 - 0.2 ? { augen: 'weit', brauen: 'skeptisch', mund: 'klein' } : 'zorn', roetung: 0.7 * (1 - weich(t2, t2 + 0.5, t)), sprechen: redet(plan, t, t1, plan.ende('Flamingos')) } : { haltung: 'geht', nach: [xH, 1, -40], laufphase: (3.2 - z) / 0.96, arme: 'geht', gesicht: 'zorn', roetung: 0.7 }, cam, t);
    oma.zeige({ haltung: 'sitzt', sitzhoehe: 0.46, nach: t > t1 + 0.4 ? held.g : cam, haelt: { r: 'tasse' }, arme: { l: 'aufbauch' }, schaut: t > t1 ? held.g : undefined, gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' }, sprechen: Math.max(redet(plan, t, t2, plan.ende('Nein')), redet(plan, t, t3, plan.ende('umsonst'))) }, cam, t);
    o.fokus = new V(FX, 0, FZ + 2); o.zeige(t, cam);
  } };
} });

// ---------- 8: er dreht sich um: alles leuchtet ----------
const blick = (plan) => ({ id: 'blick', ab: plan.an('Er dreht') - 0.06, bau(R, plan, S) {
  const st = 'nacht', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-14, 22, -16, 18]]); abend(o);
  const A = gelaende(o, { nacht: true }), held = new Figur(LOOKS.dale, { licht: li }), oma = new Figur(OMA, { licht: li }), s = requisite('klappstuhl', { farbe: 0x2fb5ff }), X = 4.6, Zz = -6.6; s.position.set(X + 1.7, 0.05, Zz); s.rotation.y = 0; oma.g.position.set(X + 1.7, 0.05, Zz + 0.05); held.g.position.set(X, 0.05, Zz); o.scene.add(held.g, oma.g, s); o.licht([4.6, 2.2, 9.0], { farbe: 0x66e0ff, k: 50, weite: 16 }); o.licht([-3, 5, 8], { farbe: 0xff9ac8, k: 50, weite: 20 }); o.licht([X, 2.4, Zz - 1.8], { farbe: 0xffc890, k: 7, weite: 7 });
  const tS = plan.an('schön'), tW = plan.an('Und wer'), tB = plan.an('bezahlt'), rech = H.malflaeche(1.0, 1.4, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c1320'; c.lineWidth = 9; c.strokeRect(5, 5, w - 10, h - 10); [['RECHNUNG', 0.13, 0.12, '#d3141f'], ['Pool', 0.32, 0.1], ['Turm', 0.46, 0.1], ['Flamingos', 0.6, 0.1], ['ALLES DU', 0.82, 0.13, '#d3141f']].forEach(([s, y, g, f]) => H.schreibe(c, s, w / 2, h * y, h * g, { max: w * 0.86, f: f || '#1c1320' })); }, { doppel: true, leucht: 0.5 }); o.scene.add(rech); if (rech.userData.male) rech.userData.male(1);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    A.zeige(t);
    fliege(cam, [[S.ab, [5.4, 1.7, -2.2], [5.2, 1.55, -8], 48], [S.ab + 0.9, [9.2, 2.0, -6.4], [4.4, 2.2, -4.0], 50], [plan.an('Und zum') + 0.4, [7.4, 1.9, -12.6], [3.4, 5.4, 8], 54], [tS + 0.4, [7.6, 2.3, -13.8], [3.2, 7.2, 12], 57], [tW, [7.0, 2.0, -12.6], [2.8, 4.2, 8], 54], [tB, [6.4, 1.85, -11.8], [2.4, 2.8, 6], 51], [S.bis, [6.0, 1.85, -11.4], [2.0, 2.5, 6], 51]], t, { wackeln: 0.005 });
    const u = weich(tW - 0.1, tW + 0.25, t), um = weich(S.ab + 0.1, S.ab + 0.5, t);
    held.zeige({ haltung: 'steht', nach: t > tB ? cam : um > 0.5 ? [2, 3, 20] : oma.g, gesicht: t > tW ? { augen: 'weit', brauen: 'traurig', mund: 'wellig' } : 'staunt', ...(u > 0.05 ? { hand: { r: { ziel: [0.45, 1.05 + 0.5 * u], vor: true, form: 'faust' } } } : {}) }, cam, t);
    oma.zeige({ haltung: 'sitzt', sitzhoehe: 0.46, nach: [2, 3, 20], haelt: { r: 'tasse' }, arme: { l: 'aufbauch' }, gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } }, cam, t);
    rech.visible = u > 0.05; const h = held.hand('r'), her = new V().subVectors(cam.position, h).normalize(); rech.position.copy(h).addScaledVector(her, 0.05); rech.position.y += 0.02; rech.quaternion.copy(cam.quaternion); rech.scale.setScalar(0.6 * Math.max(0.05, u)); rech.position.y -= 0.36 * u;
    o.fokus = new V(2, 0, -4); o.zeige(t, cam);
  } };
} });

// ---------- 9: Ruhe. Bis der Nachbar kommt ----------
const ruhe = (plan) => ({ id: 'ruhe', ab: plan.an('Am nächsten') - 0.08, rein: { art: 'blende', dauer: 0.4 }, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-14, 22, -16, 18]]);
  const held = new Figur(LOOKS.dale, { licht: li }), oma = new Figur(OMA, { licht: li }), n = new Figur(LOOKS[NACHBAR], { licht: li }), s1 = requisite('klappstuhl', { farbe: 0x2fb5ff }), s2 = requisite('klappstuhl', { farbe: 0xff8a2a }), gross = requisite('klappstuhl', { farbe: 0xff3b3b }), G = 4.2; gross.scale.setScalar(G); gross.position.set(6.0, 0.05, FZ - 0.6); s1.position.set(FX, 0.05, FZ); s2.position.set(FX - 1.5, 0.05, FZ); oma.g.position.set(FX, 0.05, FZ + 0.08); o.scene.add(held.g, oma.g, n.g, s1, s2, gross);
  o.punkte.tonnen.forEach((d) => { if (d.z < 0 && d.x > -4 && d.x < 14) d.zeige(false); }); const vk = requisite('schild', { text: ['ALLES', 'VERKAUFT'], form: 'rechteck', w: 1.7, h: 1.0, farbe: '#ffffff', schrift: '#d3141f', hoehe: 1.7 }); vk.position.set(5.0, 0.05, 8.4); vk.rotation.y = Math.PI; o.scene.add(vk);
  const fl = Array.from({ length: 3 }, (_, i) => { const f = H.flamingo(o.W); f.scale.setScalar(1); f.position.set(5.2 + i * 0.9, 0.05, 9 + 0.4 * (i % 2)); f.rotation.y = 1.6; o.scene.add(f); return f; });
  const pk = new Fahrzeug('pickup', { schild: 'WEG 40' }); o.scene.add(pk.g); const lad = H.flamingo(o.W, { gold: true }); lad.scale.setScalar(1.5); lad.position.set(-1.7, 0.95, 0); pk.g.add(lad); for (let i = 0; i < 6; i++) { const f = H.flamingo(o.W); f.position.set(-0.9 - (i % 3) * 0.75, 0.95, i < 3 ? -0.55 : 0.55); f.rotation.y = i; pk.g.add(f); }
  const tV = plan.an('setzt'), tE = plan.an('Endlich'), tD = plan.an('Da kommt'), tG = plan.an('größeren'), staub = effekt.staub({ ort: [6.0, 0.05, FZ + 0.6], t0: tD + 0.5, dauer: 1.1, groesse: 1.9, dichte: 0.45, farbe: '#cfc3a0', schatten: '#9a8f70' }); o.scene.add(staub.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const da = H.feder(klemm((t - tD - 0.35) / 0.6)), fall = t < tD + 0.35 ? 9 : 0; gross.visible = t > tD - 0.05; const tL = tD + 0.5, a = t - tL, hup = (d, h) => { const T = Math.sqrt(8 * h / 9.81); return d >= 0 && d < T ? 4.905 * d * (T - d) : 0; }; gross.position.y = 0.05 + (a < 0 ? a < -1.1 ? 12 : -11 * a - 4.905 * a * a : hup(a, 0.22) + hup(a - 0.4236, 0.04)); gross.rotation.z = a > 0 ? 0.03 * Math.exp(-a * 5) * Math.sin(a * 16) : 0; staub.zeige(t, cam);
    fliege(cam, [[S.ab, [4.6, 1.9, -4.6], [3.6, 1.7, 6], 54], [S.ab + 1.0, [5.2, 1.9, -4.8], [6.2, 1.6, 5], 54], [Math.max(tV + 0.3, S.ab + 2.7), [6.4, 1.8, -5.6], [2.4, 1.4, -10.2], 50], [tE, [4.6, 1.65, -5.0], [2.2, 1.35, FZ], 48], [tD - 0.05, [4.2, 1.65, -4.6], [2.3, 1.35, FZ], 48], [tD + 0.75, [4.0, 1.9, 0.2], [3.75, 2.4, FZ], 54], [tG + 0.3, [4.0, 2.0, 0.6], [3.8, 2.5, FZ], 54], [S.bis, [4.6, 4.2, 1.6], [3.9, 2.2, FZ - 1], 55]], t, { schlag: 0.35 * stoss(t, tD + 0.5, 0.35), wackeln: 0.006 });
    const px = 1.0 + 3.2 * (t - S.ab) ** 1.5; pk.g.position.set(px, 0, 2.0); pk.zeige({ strecke: px, licht: 1 }, t); const tS = Math.max(tV - 0.05, S.ab + 2.45), u = weich(tS, tS + 0.4, t); held.g.position.set(FX - 1.5, 0.05, FZ + 0.08 + 0.9 * (1 - u));
    held.zeige(u < 0.6 ? { haltung: 'geht', nach: [FX - 1.5, 1, -40], laufphase: 0.9 * u / 0.96, gesicht: 'muede' } : { haltung: 'sitzt', sitzhoehe: 0.46 + 0.32 * (1 - weich(0.6, 1, u)), nach: t > tD + 0.4 ? gross : cam, arme: t > tD + 0.4 ? { l: 'schoss', r: 'schoss' } : { l: 'hintermkopf', r: 'hintermkopf' }, gesicht: t > tD + 0.4 ? { augen: 'weit', brauen: 'skeptisch', mund: 'wellig' } : 'zufrieden', schaut: t > tD + 0.4 ? n.g : undefined, stoss: 0.3 * stoss(t, tD + 0.5, 0.35, 4) }, cam, t);
    oma.zeige({ haltung: 'sitzt', sitzhoehe: 0.46, nach: cam, haelt: { r: 'tasse' }, arme: { l: 'aufbauch' }, schaut: t > tD + 0.5 ? n.g : undefined, gesicht: { augen: t > tG ? 'zu' : 'offen', brauen: 'normal', mund: 'laecheln' } }, cam, t);
    n.g.position.set(6.0, gross.position.y + 0.46 * G - 0.46, FZ - 0.1); n.g.visible = gross.visible; n.zeige({ haltung: 'sitzt', sitzhoehe: 0.46, nach: cam, arme: t > tG - 0.2 ? 'jubelt' : { l: 'schoss', r: 'winkt' }, gesicht: 'dreist' }, cam, t);
    o.fokus = new V(1, 0, FZ + 2); o.zeige(t, cam);
  } };
} });
export const teil2 = (plan) => [turm(plan), frau(plan), blick(plan), ruhe(plan)];
