// Folge "alarm", Teil 1: die Alarmanlage, der Roboter, die Drohung, ueberall Roboter
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { effekt } from './effekte.js';
import * as H from './alarm_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, Figur, PAPA, TOM, TOM30, OMA, GL, KT, PH, PZ, F, schnitte, licht, TZ, variante } from './alarm_hilfe.js';
export const h = (ziel, form = 'offen', o = {}) => ({ ziel, vor: true, form, ...o });
export const leute = (o, li = licht()) => { const t = new Figur(TOM, { groesse: GL, licht: li }), p = new Figur(PAPA, { licht: li }), m = new Figur(OMA, { groesse: 0.92, licht: li }); o.add(t.g, p.g, m.g); for (const f of [t, p, m]) f.weg = () => { f.g.visible = false; }; return { t, p, m }; };
export const stube = (R, opt = {}) => { const o = H.zimmer(R, opt); o.tisch.visible = o.hocker.visible = false; const po = H.podest(o), ro = H.roboter(o); ro.g.position.set(0, PH, PZ); return { ...o, po, ro }; };
export const da = (f, x, y, z) => { f.g.visible = true; f.g.position.set(x, y, z); };

// ---------- 1: Alarmanlage gegen ein Kind ----------
const beweis = (plan) => ({ id: 'beweis', ab: 0, ueber: (x, t) => H.haken(x, t, ['GEGEN', 'EIN KIND?!'], [0, 1.9], 180), bau(R, plan, S) {
  const o = stube(R), cam = new Kamera(46), { t: T, p, m } = leute(o), ba = H.band(o), wa = H.wache(o), si = H.sirene(o); wa.g.position.set(-0.28, 1.72, H.ZW); si.g.position.set(0.62, 0, -1.25);
  const tG = plan.an('Gegen') - 0.06, tO = plan.an('Und Oma') - 0.06, tF = plan.an('Flüstert');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[0, [-0.03, 1.05, 2.2], [0.0, 0.98, -0.7], 46], [tG, [-0.03, 1.0, 1.95], [0.0, 0.96, -0.7], 46]]],
      [tG, [[tG, [-0.3, 0.9, 1.45], [-0.22, 0.72, -0.6], 46], [tO, [-0.32, 0.86, 1.1], [-0.26, 0.7, -0.6], 46]]],
      [tO, [[tO, [0.08, 0.95, 1.5], [0.05, 0.78, -0.5], 46], [S.bis, [0.05, 0.92, 1.1], [0.03, 0.78, -0.5], 46]]]], t, { wackeln: 0.005 });
    o.ro.zappel(t, 0.5); ba.g.visible = s < 2; ba.rolle(0.25 + 0.75 * weich(0, 1.6, t), t); wa.zeige(t); wa.kopf.rotation.y = 0.5 * Math.sin(t * 2.2); si.zeige(t, s === 1 ? 1 : 0); wa.g.visible = si.g.visible = s < 2; o.ro.g.visible = o.po.visible = s < 2; o.scene.updateMatrixWorld();
    if (s < 2) { m.weg(); const bx = misch(-0.25, 0.5, weich(0, 1.6, t)); da(p, 0.44, 0, -0.95); p.zeige({ haltung: 'steht', richtung: -0.3, neigung: -0.06, schaut: s ? T.g.position.clone().add(new V(0, 0.8, 0)) : new V(bx, 0.6, -0.45), hand: { l: h(new V(bx, 0.62, -0.44), 'faust'), r: h(new V(0.66, 0.9 + 0.04 * Math.sin(t * 9), -0.6), 'faust') }, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' }, stoss: 0.06 * Math.sin(t * 12), schweiss: 0.7 }, cam, t); }
    else p.weg();
    const le = Math.sin(t * 7); da(T, s === 2 ? -0.2 : -0.33, 0, s === 2 ? -0.5 : -0.25); T.zeige(s === 2 ? { haltung: 'steht', richtung: 0.05, schaut: t > tF ? cam : undefined, blick: t > tF ? undefined : [0.9, 0.2], hand: { l: h([-0.14, 0.36], 'faust'), r: h([0.12, 0.34], 'faust') }, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'laecheln' } } : { haltung: 'steht', richtung: -0.15, schaut: s ? cam : undefined, blick: s ? undefined : [-0.6, 0.1], hand: { l: h(new V(-0.5 + 0.012 * le, 0.5 + 0.03 * le, -0.15), 'faust', { ellbogen: 1 }), r: h([0.14, 0.34], 'faust') }, haelt: { l: 'eis' }, gesicht: { augen: s && t % 1.1 < 0.5 ? 'halb' : 'gross', brauen: 'normal', mund: le > 0 ? 'klein' : 'laecheln' } }, cam, t);
    if (s === 2) { da(m, 0.27, 0, -0.6); m.zeige({ haltung: 'kniet', richtung: -0.35, neigung: -0.08, schaut: T.g.position.clone().add(new V(0.1, 0.75, 0)), hand: { l: h(new V(0.0, 0.7, -0.35), 'offen', { zeig: 1.57, ellbogen: 1 }), r: h([0.3, 0.9], 'faust') }, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'klein' }, sprechen: 0.35 * Math.abs(Math.sin(t * 9)) }, cam, t); }
  } };
} });

// ---------- 2: Papas Roboter ----------
const teuer = (plan) => ({ id: 'teuer', ab: plan.an('Das ist Papas') - 0.08, bau(R, plan, S) {
  const o = stube(R), cam = new Kamera(46), { t: T, p, m } = leute(o), fu = H.funkeln(14, 0.3), sg = H.tafel(0.3, 0.15, [['SAUTEUER!', 1]], { grund: '#ffd21e', farbe: '#d3141f', rand: '#1c1320', px: 1400, leucht: 0.3, radius: 0.12 }); o.add(fu.g, sg); fu.g.position.set(0, PH - 0.1, PZ); m.weg();
  const auto = new THREE.Group(); { const B = new H.Bau(o.W); B.geo('glanz', H.rund(0.2, 0.07, 0.11, 0.02), { p: [0, 0.065, 0], c: 0x2f8fe0 }); B.geo('glanz', H.rund(0.1, 0.06, 0.1, 0.02), { p: [0.01, 0.12, 0], c: 0xbfe6ff }); for (const x of [-0.06, 0.06]) B.rohr('farbe', 0.032, 0.032, 0.125, [x, 0.032, 0], { c: 0x1c1320, r: [Math.PI / 2, 0, 0], n: 20 }); auto.add(B.fertig()); } o.add(auto); const se = H.seil(o);
  const tS = plan.an('Sauteuer') - 0.06, tT = plan.an('Tom hat') - 0.08, tB = plan.an('Bis heute') - 0.06, tHe = plan.an('heute');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.35, 0.85, 0.1], [0, 0.74, PZ], 44], [tS, [0.25, 0.8, -0.1], [0, 0.74, PZ], 44]]],
      [tS, [[tS, [0.1, 1.15, 1.1], [0.1, 0.98, -0.9], 46], [tT, [0.05, 1.12, 0.85], [0.1, 0.98, -0.9], 46]]],
      [tT, [[tT, [0.0, 0.85, 1.6], [0.0, 0.66, -0.5], 46], [tB, [0.05, 0.82, 1.35], [0.03, 0.66, -0.5], 46]]],
      [tB, [[tB, [0.25, 0.8, 0.75], [0.2, 0.68, -0.4], 46], [S.bis, [0.16, 0.78, 0.4], [0.16, 0.7, -0.4], 46]]]], t);
    fu.zeige(s < 2 ? 1 : 0, t, cam); o.ro.zappel(t, 1); o.ro.g.rotation.y = s === 0 ? 0.5 * Math.sin((t - S.ab) * 1.4) : 0; sg.visible = s === 1; const fz = H.feder(klemm((t - tS) / 0.4)); sg.scale.setScalar(Math.max(0.01, fz)); sg.position.set(-0.06, 1.5, PZ + 0.1); sg.rotation.z = 0.08; auto.visible = se.m.visible = s > 1; o.scene.updateMatrixWorld();
    if (s === 1) { const w = Math.sin(t * 15); da(p, 0.34, -0.2, PZ - 0.25); p.zeige({ haltung: 'steht', richtung: -0.25, neigung: -0.1, schaut: o.ro.g.position.clone().add(new V(0, 0.35, 0)), hand: { l: h(new V(0.07 + 0.05 * w, PH + 0.36, PZ + 0.12), 'faust'), r: h([0.3, 0.9], 'faust') }, haelt: { l: 'lappen' }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } }, cam, t); } else p.weg();
    if (s < 2) { T.weg(); return; }
    const x = misch(-0.62, 0.2, weich(tT - 0.1, tB + 0.1, t)), u = weich(tHe - 0.25, tHe + 0.15, t); da(T, x, 0, -0.4); auto.position.set(x - 0.34, 0, -0.3); auto.rotation.z = 0.03 * Math.sin(t * 20); const hd = new V(x - 0.16, 0.34, -0.33); se.von(new V(x - 0.25, 0.08, -0.3), hd); T.zeige({ haltung: s === 2 ? 'geht' : 'steht', richtung: s === 2 ? 0.5 : misch(0.5, -0.1, u), schaut: s === 2 ? undefined : undefined, blick: s === 2 ? [0.7, 0.1] : [misch(0.7, -1, u), 0.2], gier: s === 3 ? misch(0.3, -0.5, u) : undefined, hand: { l: h(hd, 'faust'), r: h([0.16, 0.36], 'faust') }, gesicht: s === 2 ? { augen: 'zu', brauen: 'hoch', mund: 'klein' } : u > 0.5 ? { augen: 'weit', brauen: 'hoch', mund: 'o' } : { augen: 'halb', brauen: 'normal', mund: 'klein' } }, cam, t);
  } };
} });

// ---------- 3: die Drohung ----------
const drohung = (plan) => ({ id: 'drohung', ab: plan.an('Wehe') - 0.06, bau(R, plan, S) {
  const o = stube(R), cam = new Kamera(46), { t: T, p, m } = leute(o), ba = H.band(o), wa = H.wache(o), si = H.sirene(o), A = new Figur(TOM30, { groesse: 1.35, licht: licht() }); o.add(A.g); m.weg(); wa.g.position.set(-0.28, 1.72, H.ZW); si.g.position.set(0.62, 0, -1.25);
  const gi = new THREE.Group(); { const B = new H.Bau(o.W); for (let i = -3; i <= 3; i++) B.rohr('metall', 0.02, 0.02, 2.4, [i * 0.17, 1.2, 0], { c: 0x6a7080, n: 16 }); for (const y of [0.45, 1.75]) B.kasten('metall', [1.3, 0.05, 0.04], [0, y, 0], { c: 0x5a6070 }); gi.add(B.fertig()); } gi.position.set(0, 0, 0.1); o.add(gi); const gb = H.tafel(0.62, 0.3, [['ALLES GUTE', 0.55], ['ZUM 30.', 1]], { grund: '#ffd21e', farbe: '#d3141f', rand: '#1c1320', px: 900, leucht: 0.3, radius: 0.05 }); gb.position.set(0, 1.66, 0.04); gi.add(gb);
  const tH = plan.an('Sonst') - 0.05, tD = plan.an('bis du dreißig') - 0.06, tA = plan.an('Absperrband') - 0.08, tK = plan.an('Kamera') - 0.08, tS = plan.an('Sirene') - 0.08, tE = plan.ende('dreißig bist');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.15, 0.95, 1.25], [0.08, 1.12, -0.6], 46], [tH, [-0.12, 0.95, 1.0], [0.08, 1.14, -0.6], 46]]],
      [tH, [[tH, [0.05, 1.15, 1.9], [0.0, 1.0, -0.6], 46], [tD, [0.02, 1.1, 1.6], [0.0, 1.0, -0.6], 46]]],
      [tD, [[tD, [0.0, 1.25, 2.0], [0.0, 1.18, -0.4], 46], [tA, [0.0, 1.25, 1.55], [0.0, 1.2, -0.4], 46]]],
      [tA, [[tA, [-0.25, 0.75, 1.0], [0.0, 0.62, -0.6], 46], [tK, [-0.1, 0.72, 0.7], [0.0, 0.62, -0.6], 46]]],
      [tK, [[tK, [-0.05, 1.55, -0.95], [-0.25, 1.64, -2.0], 46], [tS, [-0.12, 1.55, -1.1], [-0.26, 1.64, -2.0], 46]]],
      [tS, [[tS, [0.5, 1.3, -0.1], [0.62, 1.22, -1.25], 46], [S.bis, [0.55, 1.28, -0.3], [0.62, 1.24, -1.25], 46]]]], t, { wackeln: 0.005, schlag: 0.5 * stoss(t, tS, 0.5, 6) });
    gi.visible = A.g.visible = s === 2; o.ro.g.visible = o.po.visible = s !== 2; o.ro.zappel(t, 0.6); ba.g.visible = s >= 3 && s < 4; ba.rolle(weich(tA, tA + 0.28, t), t); wa.g.visible = s === 4; wa.zeige(t); wa.kopf.rotation.set(0.25, 0.7 * Math.sin((t - tK) * 7), 0); si.g.visible = s === 5; si.zeige(t, s === 5 ? 1 : 0); o.scene.updateMatrixWorld();
    const sp = redet(plan, t, S.ab, tE);
    if (s < 2) { const w = Math.sin(t * 14); da(p, 0.2, s ? 0 : -0.05, -0.9 + (s ? 0 : 0.2)); p.zeige({ haltung: 'steht', richtung: -0.2, neigung: -0.1, schaut: s ? T.g.position.clone().add(new V(0, 0.8, 0)) : cam, hand: { l: h(new V(-0.2 + 0.03 * w, 1.42 + 0.03 * w, -0.5), 'finger', { zeig: 1.57, ellbogen: 1 }), r: h([0.32, 0.9], 'faust') }, gesicht: F.sauer, sprechen: sp, stoss: 0.06 * w }, cam, t); } else p.weg();
    if (s === 1) { da(T, -0.32, 0, -0.45); T.zeige({ haltung: 'steht', richtung: 0.25, schaut: p.g.position.clone().add(new V(0, 1.5, 0)), hand: { l: h([-0.14, 0.34], 'faust'), r: h([0.14, 0.34], 'faust') }, gesicht: F.platt, stoss: 0.02 * Math.sin(t * 30) }, cam, t); } else T.weg();
    if (s === 2) { da(A, 0, 0, -0.35); A.zeige({ haltung: 'steht', schaut: t > tE - 0.5 ? cam : undefined, blick: [0, -0.8], hand: { l: h(new V(-0.34, 0.95, 0.13), 'faust'), r: h(new V(0.24, 0.72, 0.02), 'faust') }, haelt: { r: { was: 'kuchen', text: '30', gross: 0.8 } }, gesicht: { augen: 'halb', brauen: 'traurig', mund: 'traurig' }, kopfneig: 0.05 * Math.sin(t * 3) }, cam, t); }
  } };
} });

// ---------- 4: nur noch Roboter ----------
const ueberall = (plan) => ({ id: 'ueberall', ab: plan.an('Ab jetzt') - 0.06, bis: 0, bau(R, plan, S) {
  const o = stube(R), cam = new Kamera(46), { t: T, p, m } = leute(o), X = Array.from({ length: 8 }, () => H.roboter(o)); p.weg(); m.weg(); o.po.visible = o.ro.g.visible = false;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[-9, [[S.ab, [0, 0.95, 1.9], [0, 0.72, -0.6], 46], [S.bis, [0, 0.85, 1.25], [0, 0.7, -0.6], 46]]]], t);
    X.forEach((r, i) => { const a = i / 8 * 6.283 + (t - S.ab) * 1.6, u = H.feder(klemm((t - S.ab - 0.15 - i * 0.14) / 0.5)); r.g.position.set(0.44 * Math.cos(a), 0.62 + 0.42 * Math.sin(a), -0.75); r.g.scale.setScalar(Math.max(0.01, 0.62 * u)); r.g.rotation.y = 0.4 * Math.sin(t * 4 + i); r.zappel(t + i, 1); });
    da(T, 0, 0, -0.6); T.zeige({ haltung: 'steht', gier: 0.5 * Math.sin(t * 5), blick: [Math.sin(t * 5), 0.3 * Math.cos(t * 7)], hand: { l: h([-0.24, 0.4], 'offen'), r: h([0.24, 0.4], 'offen') }, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'offen' }, stoss: 0.04 * Math.sin(t * 10) }, cam, t);
  } };
} });
const essen = (plan) => ({ id: 'essen', ab: plan.an('Beim Essen') - 0.06, bau(R, plan, S) {
  const o = H.kueche(R), cam = new Kamera(46), T = new H.AmTisch(TOM, { groesse: GL, licht: licht() }).dazu(o);
  const te = new THREE.Group(); { const B = new H.Bau(o.W), fi = 0xe8a04a; B.rohr('glanz', 0.25, 0.2, 0.02, [0, 0, 0], { c: 0xffffff, n: 56, r: [Math.PI / 2, 0, 0] }); for (const [x, y, b, hh, r] of [[0, -0.02, 0.13, 0.1, 0], [0, 0.09, 0.11, 0.075, 0], [-0.105, -0.01, 0.035, 0.11, -0.3], [0.105, -0.01, 0.035, 0.11, 0.3], [-0.035, -0.125, 0.035, 0.09, 0], [0.035, -0.125, 0.035, 0.09, 0]]) B.geo('farbe', H.rund(b, hh, 0.03, 0.01), { p: [x, y, 0.028], r: [0, 0, r], c: fi }); for (const x of [-0.025, 0.025]) B.geo('glanz', new THREE.SphereGeometry(0.014, 16, 12), { p: [x, 0.1, 0.05], c: 0x5ac04a }); B.geo('farbe', H.rund(0.05, 0.01, 0.01, 0.004), { p: [0, 0.07, 0.045], c: 0xe0182e }); B.stange('farbe', 0.006, [0, 0.13, 0.03], [0, 0.17, 0.03], { c: 0xff8a1e }); B.geo('glanz', new THREE.SphereGeometry(0.013, 14, 10), { p: [0, 0.18, 0.03], c: 0xe0182e }); for (let i = 0; i < 9; i++) B.geo('glanz', new THREE.SphereGeometry(0.013, 12, 10), { p: [Math.cos(i * 0.5 + 3.6) * 0.19, Math.sin(i * 0.5 + 3.6) * 0.19, 0.022], c: 0x5ac04a }); te.add(B.fertig()); } te.rotation.x = -0.75; te.position.set(0.02, KT + 0.14, 0.12); o.add(te);
  return { scene: o.scene, look: o.look, cam, zeige(t) { schnitte(cam, [[-9, [[S.ab, [0.0, 1.12, 1.6], [0, 0.76, -0.1], 46], [S.bis, [0.0, 1.1, 1.3], [0, 0.76, -0.1], 46]]]], t); te.rotation.z = 0.12 * Math.sin(t * 9); te.scale.setScalar(0.74); te.position.y = KT + 0.1; T.g.position.set(0, H.MY + 0.03, TZ - 0.5); T.zeige({ haltung: 'steht', blick: [0, -0.9], hand: { l: h(new V(-0.19, KT + 0.13, 0.05), 'faust'), r: h(new V(0.2, KT + 0.13, 0.05), 'faust') }, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'o' }, stoss: 0.06 * Math.sin(t * 9) }, cam, t); } };
} });
const baden = (plan) => ({ id: 'baden', ab: plan.an('Beim Baden') - 0.06, bau(R, plan, S) {
  const o = H.zimmer(R, { labor: true }), cam = new Kamera(46), T = new H.AmTisch(TOM, { groesse: GL, licht: licht() }).dazu(o); o.tisch.visible = o.hocker.visible = false;
  const B = new H.Bau(o.W), ba = new THREE.Group(); B.geo('glanz', H.rund(1.15, 0.42, 0.56, 0.12), { p: [0, 0.27, 0], c: 0xffffff }); B.geo('glanz', H.rund(1.22, 0.05, 0.62, 0.025), { p: [0, 0.49, 0], c: 0xffe0ea }); const Z = H.rng(8); for (let i = 0; i < 46; i++) B.geo('farbe', new THREE.SphereGeometry(0.05 + Z() * 0.05, 14, 10), { p: [-0.5 + Z(), 0.52 + Z() * 0.03, -0.2 + Z() * 0.4], c: 0xffffff }); ba.add(B.fertig()); ba.position.z = -0.35; o.add(ba);
  const sr = new THREE.Group(), C = new H.Bau(o.W); const sch = (x, y, r) => C.geo('farbe', new THREE.SphereGeometry(r, 18, 14), { p: [x, y, 0], c: 0xffffff }); for (const [x, y, b, hh] of [[0, 0.1, 0.19, 0.17], [0, 0.27, 0.17, 0.13], [-0.13, 0.12, 0.05, 0.13], [0.13, 0.12, 0.05, 0.13], [0, 0.355, 0.015, 0.06]]) C.geo('farbe', H.rund(b, hh, 0.11, 0.03), { p: [x, y, 0], c: 0xffffff }); for (const [x, y, r] of [[-0.07, 0.02, 0.05], [0.07, 0.02, 0.05], [0, 0.4, 0.03], [-0.13, 0.2, 0.04], [0.13, 0.2, 0.04]]) sch(x, y, r); C.geo('farbe', H.rund(0.07, 0.012, 0.01, 0.004), { p: [0, 0.24, 0.056], c: 0x1c1320 }); for (const x of [-0.035, 0.035]) C.geo('glanz', new THREE.SphereGeometry(0.013, 12, 10), { p: [x, 0.3, 0.068], c: 0x1c1320 }); sr.add(C.fertig()); sr.position.set(0.22, 0.52, -0.2); o.add(sr);
  return { scene: o.scene, look: o.look, cam, zeige(t) { schnitte(cam, [[-9, [[S.ab, [0.05, 0.95, 1.35], [0.04, 0.68, -0.35], 46], [S.bis, [0.05, 0.92, 1.05], [0.04, 0.7, -0.35], 46]]]], t); sr.rotation.z = 0.06 * Math.sin(t * 7); sr.scale.y = 1 + 0.03 * Math.sin(t * 9); T.g.position.set(-0.2, 0.17, -0.62); T.zeige({ haltung: 'steht', richtung: 0.35, schaut: sr.position.clone().add(new V(0, 0.25, 0)), hand: { l: h(new V(0.04, 0.72, -0.2), 'offen', { zeig: 0.8 }), r: h(new V(0.08, 0.62, -0.1), 'offen', { zeig: 0.6 }) }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } }, cam, t); } };
} });
const traum = (plan) => ({ id: 'traum', ab: plan.an('Sogar') - 0.06, bau(R, plan, S) {
  const o = H.zimmer(R, { abend: 2 }), cam = new Kamera(46), T = new Figur(TOM, { groesse: GL, licht: licht('#cfd0f4', '#a8b4ff') }), ro = H.roboter(o), r2 = H.roboter(o), r3 = H.roboter(o); o.tisch.visible = o.hocker.visible = false; o.add(T.g);
  const B = new H.Bau(o.W), D = new H.Bau(o.W); B.geo('farbe', H.rund(0.95, 0.9, 0.06, 0.03), { p: [0, 0.5, -1.0], c: 0x8a5a38 }); D.geo('farbe', H.rund(0.56, 0.3, 0.1, 0.05), { p: [0, 0.68, -0.88], c: 0xffffff }); D.geo('farbe', H.rund(0.9, 0.46, 0.14, 0.05), { p: [0, 0.25, -0.58], c: 0x2f6fc0 }); D.geo('farbe', H.rund(0.92, 0.1, 0.16, 0.04), { p: [0, 0.46, -0.58], c: 0xffffff }); o.add(B.fertig(), D.fertig());
  const wo = new THREE.Group(), C = new H.Bau(o.W); let zi = 0; for (const [x, y, r] of [[0, 0, 0.3], [-0.26, -0.03, 0.2], [0.26, -0.03, 0.2], [-0.13, 0.17, 0.2], [0.15, 0.16, 0.2], [0.02, -0.17, 0.18]]) C.rohr('leucht', r, r, 0.02, [x, y, -0.003 * zi++], { c: 0xffffff, r: [Math.PI / 2, 0, 0], n: 40, l: 1.0 }); for (const [x, y, r] of [[0.08, -0.42, 0.05], [0.05, -0.53, 0.03]]) C.rohr('leucht', r, r, 0.02, [x, y, 0], { c: 0xffffff, r: [Math.PI / 2, 0, 0], n: 30, l: 1 }); wo.add(C.fertig()); wo.position.set(0, 1.42, -1.1); o.add(wo);
  return { scene: o.scene, look: o.look, cam, zeige(t) { schnitte(cam, [[-9, [[S.ab, [0.0, 1.15, 1.6], [0, 0.92, -0.9], 46], [S.bis, [0.0, 1.15, 1.3], [0, 0.95, -0.9], 46]]]], t); wo.scale.setScalar(Math.max(0.01, H.feder(klemm((t - S.ab) / 0.4)))); [ro, r2, r3].forEach((r, i) => { r.g.position.set([0, -0.25, 0.25][i], 1.2 + 0.05 * Math.abs(Math.sin(t * 9 + i)), -1.02); r.g.scale.setScalar(i ? 0.62 : 0.95); r.g.rotation.z = 0.15 * Math.sin(t * 9 + i); r.zappel(t * 1.6 + i, 1.2); }); da(T, 0, -0.03, -0.75); T.zeige({ haltung: 'steht', hand: { l: h(new V(-0.16, 0.52, -0.48), 'faust'), r: h(new V(0.16, 0.52, -0.48), 'faust') }, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'laecheln' }, kopfneig: 0.12 * Math.sin(t * 2.4), stoss: 0.03 * Math.sin(t * 3) }, cam, t); } };
} });
export const teil1 = (plan) => [beweis(plan), teuer(plan), drohung(plan), ueberall(plan), essen(plan), baden(plan), traum(plan)];
