// Folge "neid", Fahrten 1-5: Gewinn, schlaflose Nacht, Feuerwehrauto, Pools, Handy
import { Kamera } from './folge.js';
import { vorstadt, stadt } from './orte_aussen.js';
import { effekt, requisite } from './effekte.js';
import { fliege } from './fahrten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS, redet, variante } from './figur.js';
import * as H from './neid_hilfe.js';
import { V, weich, klemm, stoss, licht, welt, THREE } from './neid_hilfe.js';
export const OPT = { zaun: false, kreuzung: false };
export const NACHBAR = 'nachbar4';

// ---------- 1: der Gewinn. Konfetti, dann herum zum Gesicht am Zaun ----------
const gewinn = (plan) => ({ id: 'gewinn', ab: 0, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-24, 4, 4, 16]]);
  const held = new Figur(LOOKS.dale, { licht: li }), n = new Figur(LOOKS[NACHBAR], { licht: li }), auto = new Fahrzeug('sport', { farbe: 0xff3b3b, schild: 'GEWINN', schleife: true }), ze = H.tafel(3.4, 0.95, [['HAUPTGEWINN', 1, '#fff']], { grund: '#d3141f', rand: '#ffd23a', leucht: 0.35 });
  auto.g.position.set(-14.6, 0.05, 11.2); auto.g.rotation.y = -0.35; n.g.position.set(-12.2, 0.05, 9.1); held.g.position.set(-5.7, 0.05, 11.0);  o.scene.add(held.g, n.g, auto.g, H.gartenzaun(o.W, -7.2, 8.1, 15.6));
  const B = new H.Bau(o.W); for (const z of [10.6, 13.6]) B.stange('farbe', 0.05, [-9.6, 0, z], [-9.6, 4.0, z], { c: 0xffd23a }); o.scene.add(B.fertig()); ze.position.set(-9.7, 3.6, 12.1); ze.rotation.y = -Math.PI / 2; o.scene.add(ze);
  const k = [[-16.6, 1.2, 9.6, 0.05], [-12.2, 1.2, 12.4, 0.3]].map(([x, y, z, t0]) => effekt.konfetti({ ort: [x, y, z], t0 })); k.forEach((e) => o.scene.add(e.g));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    auto.zeige({ licht: 1 }, t); const tU = plan.an('und er');
    fliege(cam, [[0, [-19.4, 1.7, 7.6], [-10, 1.75, 11.5], 54], [0.8, [-18.0, 1.7, 7.7], [-10, 1.7, 11.1], 52], [tU + 0.15, [-11.4, 1.65, 8.4], [-5.0, 1.45, 11.3], 48], [S.bis, [-10.2, 1.6, 8.9], [-5.0, 1.45, 11.3], 46]], t, { wackeln: 0.006 });
    const h = Math.abs(Math.sin(t * 7)); n.zeige({ haltung: 'jubelt', nach: cam, gesicht: 'freude', versatz: [0, 0.32 * h], stoss: 0.25 * h }, cam, t);
    held.zeige({ haltung: 'steht', nach: n.g, hand: { l: [-0.35, 0.95], r: [0.35, 0.95] }, gesicht: t > tU - 0.2 ? { augen: 'weit', brauen: 'skeptisch', mund: 'wellig' } : 'staunt', roetung: weich(tU, tU + 0.6, t), stoss: 0.25 * stoss(t, tU, 0.35, 4) }, cam, t);
    k.forEach((e) => e.zeige(t, cam)); o.fokus = new V(-10, 0, 11); o.zeige(t, cam);
  } };
} });

// ---------- 2: Nacht im Bademantel, dann sein eigenes altes Auto ----------
const nacht = (plan) => ({ id: 'nacht', ab: plan.an('kann die') - 0.06, rein: { art: 'blende', dauer: 0.35 }, bau(R, plan, S) {
  const st = 'nacht', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-24, 10, 4, 16]]);
  const pyj = variante(LOOKS.dale, { kleidung: 'bademantel', farbe: '#6f8fe8', hose: '#f3ead8', muster: null }), held = new Figur(pyj, { licht: li }), auto = new Fahrzeug('sport', { farbe: 0xff3b3b, schild: 'GEWINN', schleife: true }), alt = new Fahrzeug('kombi', { schild: 'ALT 1' }); auto.g.position.set(-13.6, 0.05, 11.2); auto.g.rotation.y = -0.35; alt.g.position.set(-3.4, 0.03, 10.4); alt.g.rotation.y = 1.5708; held.g.position.set(-5.5, 0.05, 8.7); o.scene.add(held.g, auto.g, alt.g, H.gartenzaun(o.W, -7.2, 8.1, 15.6));
  o.licht([-12.6, 3.4, 9.0], { farbe: 0xffe2a8, k: 26, weite: 9 }); o.licht([-5.4, 2.6, 7.4], { farbe: 0xffc890, k: 9, weite: 8 }); const gl = [plan.an('Nacht'), plan.an('Dabei') + 0.3].map((t0, i) => effekt.glanz({ ort: [-12.2 - i, 1.15, 10.0], t0, dauer: 0.7, groesse: 0.9 })); gl.forEach((g) => o.scene.add(g.g));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    auto.zeige({ licht: 0 }, t); alt.zeige({ licht: 0, schmutz: 0.6 }, t); const tB = plan.an('Bis'), tW = plan.an('wunderschön'), um = weich(tB - 0.1, tB + 0.4, t);
    fliege(cam, [[S.ab, [-2.2, 1.85, 5.9], [-8.4, 1.4, 9.6], 50], [plan.an('Dabei'), [-2.6, 1.75, 5.6], [-7.6, 1.4, 9.5], 48], [tB, [-4.6, 1.7, 4.6], [-6.0, 1.4, 9.2], 47], [tW, [-7.4, 1.7, 4.4], [-4.7, 1.35, 9.2], 48], [S.bis, [-7.9, 1.75, 4.5], [-4.6, 1.35, 9.2], 48]], t, { wackeln: 0.005 });
    held.zeige({ haltung: 'steht', nach: t > plan.an('Dabei') - 0.1 ? cam : auto.g, ...(um < 0.5 ? { hand: { l: [-0.4, 0.95], r: [0.4, 0.95] } } : { hand: { r: { ziel: new V(-4.6, 1.0, 8.5), vor: true, form: 'offen' }, l: [-0.35, 0.85] } }), gesicht: um < 0.5 ? { augen: 'weit', brauen: 'traurig', mund: 'wellig' } : { augen: 'muede', brauen: 'traurig', mund: 'traurig' }, schaut: t < plan.an('Dabei') - 0.1 ? auto.g : undefined, blick: t > plan.an('Dabei') ? [um < 0.5 ? 0.9 : -0.9, 0] : undefined, kopfneig: 0.1 * um }, cam, t);
    gl.forEach((g) => g.zeige(t, cam)); o.fokus = new V(-8, 0, 10); o.zeige(t, cam);
  } };
} });

// ---------- 3: das Feuerwehrauto mit Schleife ----------
const lang = (plan) => ({ id: 'lang', ab: plan.an('Am Morgen') - 0.06, rein: { art: 'reiss', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'morgen', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-24, 14, -5.6, 16]]);
  const held = new Figur(LOOKS.daleBrille, { licht: li }), n = new Figur(LOOKS[NACHBAR], { licht: li }), fw = new Fahrzeug('feuerwehr', { schild: 'MEINS', schleife: true, text: 'MEINS' }), rot = new Fahrzeug('sport', { farbe: 0xff3b3b, schild: 'GEWINN' }); o.scene.add(held.g, n.g, fw.g, rot.g); rot.g.position.set(-13.6, 0.05, 11.2); rot.g.rotation.y = -0.35; n.g.position.set(-9.2, 0.05, 7.2);
  const tS = plan.an('Schleife'), xw = (t) => { const u = klemm((t - S.ab) / 1.25); return 1.8 - 12 * (1 - u) ** 2; }; const e = effekt.konfetti({ ort: [0.5, 1.5, 0.2], t0: tS - 0.05 }); o.scene.add(e.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const X = xw(t); fw.g.position.set(X, 0, 2.0); fw.zeige({ strecke: X, licht: 1, blaulicht: true }, t); rot.zeige({}, t);
    fliege(cam, [[S.ab, [5.8, 1.1, -3.0], [-8, 2.0, 2.4], 52], [S.ab + 1.2, [7.6, 1.7, -4.6], [0.6, 1.9, 2.2], 52], [tS, [6.0, 2.1, -6.2], [1.3, 1.95, 2.0], 55], [S.bis, [4.4, 2.8, -6.6], [1.0, 1.8, 2.0], 57]], t, { wackeln: 0.006 });
    held.g.position.set(3.0, 0, -0.5); held.zeige({ haltung: 'steht', arme: 'jubelt', nach: cam, brille: 'auf', gesicht: 'dreist', versatz: [0, 0.12 * Math.abs(Math.sin(t * 10))], stoss: 0.3 * stoss(t, tS, 0.4, 4) }, cam, t);
    n.zeige({ haltung: 'fassungslos', nach: fw.g }, cam, t); e.zeige(t, cam); o.fokus = new V(0, 0, 2); o.zeige(t, cam);
  } };
} });

// ---------- 4: Pool gegen Pool, ein Flamingo gegen vierzig. Eine Fahrt ----------
const pools = (plan) => ({ id: 'pools', ab: plan.an('Da baut') - 0.06, rein: { art: 'reiss', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, ...OPT }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-24, 22, 4, 18]]);
  const held = new Figur(LOOKS.daleBrille, { licht: li }), n = new Figur(LOOKS[NACHBAR], { licht: li }), p1 = H.pool(o.W, 1.7, { h: 0.7 }), p2 = H.pool(o.W, 2.7, { h: 0.9, c: 0xff7a2a }), tu = H.sprungturm(o.W, 5.4), f1 = H.flamingo(o.W); p1.position.set(-12.6, 0.05, 11.4); p2.position.set(4.4, 0.05, 11.2); tu.position.set(8.9, 0.05, 12.0); f1.position.set(-9.3, 0.05, 9.7); f1.rotation.y = 0.6; o.scene.add(held.g, n.g, p1, p2, tu, f1, H.gartenzaun(o.W, -7.2, 8.1, 15.6));
  const tP = plan.an('Pool'), tA = plan.an('Also'), tS = plan.an('Sprungturm'), t1 = plan.an('einen Flamingo'), t40 = plan.an('vierzig'), tK = plan.an('Schwimmen'), Z = H.rng(5);
  const F = Array.from({ length: 40 }, (_, i) => { const f = H.flamingo(o.W), r = Math.floor(i / 10), k = i % 10; f.userData = { x: -1.4 + k * 1.1 + 0.25 * Z(), z: r < 2 ? 7.95 + r * 0.55 : 14.2 + (r - 2) * 0.7, t0: t40 - 0.15 + 0.016 * ((i * 17) % 40), w: Math.PI / 2 + (Z() - 0.5) * 0.9 }; o.scene.add(f); return f; });
  const sp = effekt.konfetti({ ort: [4.4, 1.2, 9.2], t0: t40 }); o.scene.add(sp.g);
  const spritz = effekt.splitter({ ort: [4.4, 1.0, 10.6], t0: tK - 0.1, n: 130, v: [0, 4.6, 0], streu: 2.4, groesse: 0.12, farben: ['#dff8ff', '#7fdcff', '#ffffff'], boden: 0.9, bis: tK + 1.1 }); o.scene.add(spritz.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    p1.userData.zeige(t); p2.userData.zeige(t); const u1 = H.feder(klemm((t - S.ab) / 0.5)), u2 = H.feder(klemm((t - tA - 0.1) / 0.6)), u3 = H.feder(klemm((t - tS + 0.34) / 0.6)), uf = H.feder(klemm((t - t1) / 0.45));
    p1.scale.set(1, Math.max(0.02, u1), 1); p2.scale.set(1, Math.max(0.02, u2), 1); p2.visible = u2 > 0; tu.scale.set(1, Math.max(0.02, u3), 1); tu.visible = u3 > 0; f1.scale.setScalar(Math.max(0.02, uf)); f1.visible = uf > 0;
    fliege(cam, [[S.ab, [-7.6, 1.7, 8.4], [-13.4, 1.3, 11.2], 52], [tP + 0.1, [-7.0, 1.75, 8.0], [-13.4, 1.3, 11.0], 52], [tA + 0.8, [13.0, 2.2, 7.2], [3.0, 2.0, 11.2], 54], [tS + 0.1, [15.6, 1.8, 7.6], [8.0, 4.0, 11.7], 56], [plan.an('Der Nachbar', 2) + 0.1, [12.6, 2.3, 7.0], [2.0, 2.4, 11.0], 54], [t1 + 0.35, [-4.6, 1.75, 7.6], [-11.4, 1.3, 10.4], 50], [t40, [13.2, 2.4, 6.9], [2.0, 1.4, 10.4], 54], [tK, [14.6, 3.2, 7.6], [0, 1.1, 10.8], 53], [S.bis, [16.6, 4.0, 8.9], [-6, 0.7, 11.2], 52]], t, { wackeln: 0.006 });
    const drin = weich(tK - 0.5, tK - 0.1, t); n.g.position.set(-12.6, 0.05 + (t > S.ab + 0.2 ? 0.0 : 0), 11.0);
    n.zeige({ haltung: 'steht', nach: cam, arme: t > t1 - 0.2 && t < tK ? { l: 'inhueften', r: 'zeigt' } : 'jubelt', gesicht: t > t40 ? 'staunt' : 'zufrieden', vorne: H.schwimmring('#ffd23a'), versatz: [0, 0.05 * Math.sin(t * 3)] }, cam, t);
    const tE = tK - 0.1, fl = Math.sqrt(2 * 5.45 / 9.81), oben = t > tS - 0.32 && t < tE, s = klemm((t - tE + fl) / fl), ein = t > tE ? t - tE : 9; held.g.position.set(oben ? 8.6 - 4.2 * s : 4.4, oben ? 0.05 + 5.45 * u3 - 5.45 * s * s : 0.05 - 0.45 * Math.exp(-ein * 3) * Math.cos(ein * 7), oben ? 12.0 - 1.4 * s : 10.6); spritz.zeige(t, cam); held.g.visible = t > tA + 0.15;
    held.zeige({ haltung: 'steht', arme: 'jubelt', nach: cam, brille: 'auf', gesicht: t > tK ? { augen: 'offen', brauen: 'traurig', mund: 'wellig' } : 'dreist', vorne: H.schwimmring('#ff4f8a') }, cam, t);
    F.forEach((f) => { const d = f.userData, u = H.feder(klemm((t - d.t0) / 0.4)); f.visible = u > 0; f.scale.setScalar(Math.max(0.02, u)); f.position.set(d.x, 0.05, d.z); f.rotation.y = d.w; });
    sp.zeige(t, cam); o.fokus = new V(-2, 0, 10); o.zeige(t, cam);
  } };
} });

// ---------- 5: du an der Haltestelle, neben dir das neue Handy ----------
const handy = (plan) => ({ id: 'handy', ab: plan.an('Und du') - 0.06, rein: { art: 'blende', dauer: 0.35 }, bau(R, plan, S) {
  const st = 'nachmittag', o = stadt(R, { stimmung: st, verkehr: 1 }), li = licht(o, st), cam = new Kamera(48);
  const du = new Figur(LOOKS.ruhiger, { licht: li }), n = new Figur(LOOKS.nachbar2, { licht: li }); du.g.position.set(-5.2, 0.14, 7.0); n.g.position.set(-3.9, 0.14, 7.3); o.scene.add(du.g, n.g); const tN = plan.an('neues'), tP = plan.an('auspackt'), g1 = effekt.glanz({ ort: () => n.hand('r').toArray(), t0: tN, dauer: 0.8, groesse: 0.6 }); o.scene.add(g1.g);
  const alt = (c, z) => { c.lineWidth = z.w * 0.9; c.strokeStyle = '#1c1320'; c.fillStyle = '#7f8794'; c.beginPath(); c.roundRect(-5, -15, 11, 19, 2); c.fill(); c.stroke(); c.fillStyle = '#b9c7d6'; c.fillRect(-3.3, -13, 7.6, 13); c.lineWidth = 0.6; c.beginPath(); c.moveTo(-3, -12); c.lineTo(1, -7); c.lineTo(-1, -4); c.lineTo(4, 0); c.stroke(); };
  const neu = (c, z) => { c.lineWidth = z.w * 0.9; c.strokeStyle = '#1c1320'; c.fillStyle = '#ffc21e'; c.beginPath(); c.roundRect(-8, -26, 17, 32, 3); c.fill(); c.stroke(); c.fillStyle = '#7ef0ff'; c.fillRect(-5.6, -23.4, 12.2, 25); };
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [-7.6, 1.75, 2.4], [-4.9, 1.6, 7.4], 47], [plan.an('Dein'), [-6.4, 1.7, 2.7], [-5.0, 1.6, 7.4], 45], [tN, [-4.6, 1.7, 2.7], [-4.6, 1.6, 7.4], 45], [S.bis, [-3.2, 1.75, 2.9], [-4.6, 1.6, 7.4], 45]], t, { wackeln: 0.006 });
    const u = weich(tN - 0.35, tN + 0.1, t);
    du.zeige({ haltung: 'steht', nach: cam, hand: { r: { ziel: [0.12, 1.02], vor: true }, l: [-0.3, 0.8] }, haelt: { r: alt }, schaut: u > 0.5 ? n.g : undefined, blick: u > 0.5 ? undefined : [0, 0.6], gesicht: u > 0.5 ? { augen: 'weit', brauen: 'skeptisch', mund: 'wellig' } : 'zufrieden', stoss: 0.2 * stoss(t, tN, 0.3, 4) }, cam, t);
    n.zeige({ haltung: 'steht', nach: cam, hand: { r: { ziel: [0.42, 1.0 + 0.55 * u], vor: true }, l: [-0.3, 0.85] }, haelt: { r: u > 0.02 ? neu : null }, gesicht: u > 0.5 ? 'dreist' : 'zufrieden' }, cam, t);
    g1.zeige(t, cam); o.fokus = new V(-4.6, 0, 7); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [gewinn(plan), nacht(plan), lang(plan), pools(plan), handy(plan)];
