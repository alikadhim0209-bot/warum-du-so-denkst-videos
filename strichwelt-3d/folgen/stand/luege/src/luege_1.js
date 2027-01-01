// Folge "luege", Teil 1: die Luege, Omas Torte, das Verbot, der Fall, das Verhoer
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { effekt } from './effekte.js';
import * as H from './luege_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, AmTisch, Figur, PAPA, LILLI, GL, MY, KT, KW, TH, F, schnitte, licht, TZ, schmutz } from './luege_hilfe.js';
const h = (ziel, form = 'offen', o = {}) => ({ ziel, vor: true, form, ...o }), FZ = TZ - 0.5;
export const unschuld = { augen: 'gross', brauen: 'hoch', mund: 'klein' };
export const besetzt = (o, li = licht()) => { const l = new AmTisch(LILLI, { groesse: GL, licht: li }).dazu(o), p = new AmTisch(PAPA, { licht: li }).dazu(o); return { l, p }; };

// ---------- 1: die Luege, dann die Kanone ----------
const beweis = (plan) => ({ id: 'beweis', ab: 0, ueber: (x, t) => H.haken(x, t, ['„DAS WAR', 'DER HUND!“'], [0, 1.9], 180), bau(R, plan, S) {
  const o = H.kueche(R, { bild: false }), cam = new Kamera(46), { l, p } = besetzt(o), to = H.torte(o, { schild: false }), hu = H.hund(o), ka = H.kanone(o); to.loch(2); to.g.position.set(-0.3, KT, 0.06);
  const tU = plan.an('Und Papa') - 0.06, tK = plan.an('Konfettikanone');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.02, 1.02, 1.85], [0.04, 0.92, -0.4], 46], [tU, [0.05, 1.0, 1.5], [0.06, 0.9, -0.4], 46]]],
      [tU, [[tU, [-0.1, 1.15, 2.3], [0.04, 1.08, -0.3], 47], [tK, [-0.05, 1.12, 2.05], [0.03, 1.12, -0.3], 47], [S.bis, [-0.02, 1.1, 1.8], [0.05, 1.14, -0.3], 47]]]], t);
    hu.position.set(s ? -0.1 : 0.2, KT, s ? 0.24 : 0.2); hu.rotation.y = -0.25; hu.scale.setScalar(s ? 0.7 : 0.8); l.g.position.set(s ? -0.3 : -0.06, MY, FZ); to.g.position.x = s ? -0.42 : -0.34; const nein = Math.sin(t * 13) * (1 - weich(0.9, 1.2, t));
    const zeig = weich(0.15, 0.45, t); l.zeige({ haltung: 'steht', richtung: 0.25, schaut: s ? ka.g : undefined, gier: s ? undefined : 0.45, kopfneig: 0.07 * nein, hand: s ? { l: h([-0.1, 0.36], 'faust'), r: h([0.1, 0.36], 'faust') } : { r: h(new V(misch(0.05, 0.14, zeig), misch(0.68, 0.76, zeig), 0.1), 'finger', { zeig: 0.1 }), l: h([-0.12, 0.36], 'faust') }, gesicht: s ? F.platt : { augen: 'gross', brauen: 'hoch', mund: 'grinsen' }, sprechen: s ? 0 : 0.5 * Math.abs(Math.sin(t * 11)) * (1 - weich(1.0, 1.3, t)), stoss: 0.04 * Math.sin(t * 9), vorne: schmutz({ wackel: 0.16 * Math.sin(t * 9) }) }, cam, t, 'lr');
    const hoch = s ? H.feder(klemm((t - tU) / 0.7)) : 0; ka.g.visible = !!s; ka.g.position.set(misch(1.1, 0.27, hoch), KT, 0.05); ka.g.scale.setScalar(0.85); ka.rohr.rotation.set(0.5 * weich(tK - 0.3, tK, t), 0, -0.2 + 0.03 * Math.sin(t * 22) * weich(tK, tK + 0.2, t)); ka.rohr.rotation.x *= 0.5; o.scene.updateMatrixWorld();
    p.g.position.set(s ? 0.1 : 0.42, s ? misch(-0.45, 0.12, hoch) : -0.55, FZ - 0.4); p.zeige(s ? { haltung: 'steht', richtung: -0.1, schaut: cam, hand: { r: h(ka.g.position.clone().add(new V(0.1, 0.62, 0.02)), 'faust'), l: h(new V(-0.3, 1.45 + 0.12 * hoch + 0.03 * Math.sin(t * 16), -0.9), 'faust', { ellbogen: 1 }) }, gesicht: { augen: 'weit', brauen: 'frech', mund: 'grinsen' }, stoss: 0.05 * Math.sin(t * 16) } : { haltung: 'steht', richtung: -0.45, schaut: l.g.position.clone().add(new V(0, 1.0, 0)), neigung: -0.08, hand: { l: h([-0.28, 0.9], 'faust'), r: h([0.3, 0.9], 'faust') }, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' }, nick: 0.05 * Math.sin(t * 4) }, cam, t, s ? 'lr' : '');
  } };
} });

// ---------- 2: eine Stunde vorher ----------
const verbot = (plan) => ({ id: 'verbot', ab: plan.an('Eine Stunde') - 0.1, bau(R, plan, S) {
  const o = H.kueche(R), cam = new Kamera(46), { l, p } = besetzt(o), to = H.torte(o), fu = H.funkeln(12, 0.3), tu = H.tuer(o), pw = new Figur(PAPA, { licht: licht() }); o.add(fu.g, pw.g); fu.g.position.set(0, KT, 0.1);
  // Wanduhr: Zeiger drehen sich zurueck
  const uhr = new THREE.Group(); { const B = new H.Bau(o.W); B.rohr('farbe', 0.2, 0.2, 0.04, [0, 0, 0], { c: 0xffc21e, r: [Math.PI / 2, 0, 0], n: 48 }); B.rohr('farbe', 0.17, 0.17, 0.045, [0, 0, 0.002], { c: 0xffffff, r: [Math.PI / 2, 0, 0], n: 48 }); for (let i = 0; i < 12; i++) B.kasten('farbe', [0.014, i % 3 ? 0.02 : 0.04, 0.006], [0.14 * Math.sin(i * 0.5236), 0.14 * Math.cos(i * 0.5236), 0.027], { c: 0x1c1320, r: [0, 0, -i * 0.5236] }); uhr.add(B.fertig()); } const zg = [[0.09, 0.018], [0.13, 0.012]].map(([L, d], i) => { const g = new THREE.Group(), B = new H.Bau(o.W); B.kasten('farbe', [d, L, 0.006], [0, L / 2 - 0.012, 0.034 + i * 0.006], { c: i ? 0xd3141f : 0x1c1320 }); g.add(B.fertig()); uhr.add(g); return g; }); uhr.position.set(-0.02, 1.34, KW + 0.64); o.add(uhr);
  const tO = plan.an('Omas'), tN = plan.an('Nicht') - 0.08, tM = plan.an('Nicht mal') - 0.02, tT = plan.an('Tür') - 0.1, tZu = plan.an('zu');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.02, 1.34, 0.2], [-0.02, 1.34, -1.1], 46], [tO - 0.3, [-0.02, 1.3, 0.5], [-0.02, 1.25, -1.1], 46], [tO + 0.25, [0.0, 1.12, 1.15], [0.0, 0.8, 0], 46], [tN, [0.0, 1.05, 0.95], [0.0, 0.8, 0], 46]]],
      [tN, [[tN, [0.1, 1.15, 1.9], [0.02, 1.08, -0.5], 46], [tM, [0.06, 1.13, 1.7], [0.02, 1.07, -0.5], 46], [tT, [0.04, 1.12, 1.45], [0.02, 1.06, -0.5], 46]]],
      [tT, [[tT, [0.1, 1.15, 3.25], [0, 1.12, 0.6], 46], [S.bis, [0.05, 1.15, 2.9], [0, 1.15, 0.6], 46]]]], t);
    uhr.visible = s === 0; zg[1].rotation.z = 6.28 * 2 * weich(S.ab, tO - 0.2, t); zg[0].rotation.z = -1.0 + 1.05 * weich(S.ab, tO - 0.2, t); tu.g.visible = pw.g.visible = s === 2; o.tisch.visible = to.g.visible = s < 2; o.plakat.visible = s < 2;
    to.g.position.set(s === 1 ? -0.31 : 0, KT, s === 1 ? 0.12 : 0.05); to.g.scale.setScalar(s === 1 ? 0.85 : 1); to.g.rotation.y = s ? 0 : 0.35 * (t - tO); fu.g.visible = s === 0; fu.zeige(s ? 0 : weich(tO - 0.1, tO + 0.1, t), t, cam);
    if (s === 0) { l.weg(); p.weg(); return; }
    if (s === 1) { const mal = t > tM, w = Math.sin(t * 15); p.g.position.set(0.24, -0.16, FZ - 0.35); l.g.position.set(-0.08, MY - 0.02, FZ + 0.06); p.zeige({ haltung: 'steht', richtung: -0.35, neigung: -0.16 - 0.05 * weich(tM, tM + 0.2, t), schaut: l.g.position.clone().add(new V(0, 0.95, 0)), hand: { l: h(new V(-0.3 + 0.03 * (mal ? 0 : w), 1.36, -0.8), 'finger', { zeig: 1.57, ellbogen: 1 }), r: mal ? h(new V(0.62, 1.42, -0.8), 'zwei', { zeig: 1.9 }) : h([0.28, 1.1], 'faust') }, gesicht: { augen: mal ? 'weit' : 'wuetend', brauen: 'streng', mund: 'offen' }, sprechen: redet(plan, t, tN, plan.ende('gucken')) }, cam, t, 'lr'); l.zeige({ haltung: 'steht', richtung: 0.3, gier: 0.55, blick: [0.5, -0.5], hand: { l: h([-0.1, 0.36], 'faust'), r: h([0.1, 0.36], 'faust') }, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'laecheln' }, nick: 0.16 * Math.max(0, Math.sin(t * 8)) }, cam, t, 'lr'); return; }
    l.weg(); p.weg(); const zu = weich(tT + 0.12, tZu, t); tu.auf(0.75 * (1 - zu * zu)); pw.g.position.set(0.1, 0, 0.2); pw.zeige({ haltung: 'steht', richtung: -0.1, schaut: cam, hand: { l: h(new V(-0.27, 1.32, 0.3), 'zwei', { zeig: 1.57, ellbogen: 1 }), r: h([0.28, 0.85], 'faust') }, gesicht: { augen: 'halb', brauen: 'streng', mund: 'zu' } }, cam, t); pw.g.visible = zu < 0.98; cam.position.y += 0.02 * stoss(t, tZu, 0.35, 9);
  } };
} });

// ---------- 3: drei Sekunden spaeter ----------
const nascht = (plan) => ({ id: 'nascht', ab: plan.an('Nach drei') - 0.1, bau(R, plan, S) {
  const o = H.kueche(R), cam = new Kamera(46), { l, p } = besetzt(o), to = H.torte(o); p.weg();
  const tG = plan.an('guckt') - 0.1, tD = plan.an('Dann') - 0.06, tF = plan.an('Finger'), tD2 = plan.an('Dann', 2) - 0.06, tGe = plan.an('Gesicht', 2), tJ = plan.an('Jetzt') - 0.08, tL = plan.an('Loch'), tFo = plan.an('In der Form') - 0.06, tLi = plan.an('Lilli', 2);
  const sp = effekt.splitter({ ort: [-0.1, KT + 0.25, 0.1], t0: tGe, n: 40, v: [0, 1.9, 0.6], streu: 1.8, groesse: 0.035, farben: ['#fff8ee', '#ff9cc0', '#e0182e', '#8a4526'], boden: KT }); o.add(sp.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.1, 0.9, 1.75], [-0.02, 0.86, -0.3], 46], [tG, [0.08, 0.9, 1.5], [-0.02, 0.86, -0.3], 46], [tD, [0.05, 0.9, 1.25], [0.0, 0.87, -0.3], 46]]],
      [tD, [[tD, [0.0, 0.98, 1.65], [-0.04, 0.84, -0.1], 44], [tD2, [0.0, 0.96, 1.4], [-0.01, 0.85, -0.1], 44]]],
      [tD2, [[tD2, [0.3, 1.15, 2.6], [-0.05, 0.8, 0], 46], [tGe, [0.15, 1.1, 2.1], [-0.12, 0.78, 0], 46], [tJ, [0.12, 1.1, 1.95], [-0.12, 0.78, 0], 46]]],
      [tJ, [[tJ, [-0.14, 0.95, 1.35], [-0.14, 0.78, 0], 42], [tL, [-0.14, 0.86, 0.98], [-0.14, 0.72, 0], 42], [tFo, [-0.14, 0.86, 0.92], [-0.14, 0.72, 0], 42]]],
      [tFo, [[tFo, [0.05, 1.0, 1.75], [0.0, 0.84, -0.3], 46], [tLi, [0.03, 0.98, 1.5], [0.0, 0.84, -0.3], 46], [S.bis, [0.03, 0.98, 1.4], [0.0, 0.84, -0.3], 46]]]], t, { wackeln: 0.005, schlag: s3(t) }); function s3(q) { return stoss(q, tGe, 0.4, 8); }
    to.g.rotation.y = s === 1 ? 0.55 : 0; const TX = s === 4 ? -0.24 : s === 0 ? -0.26 : s === 1 ? -0.2 : -0.14, tz = s === 2 ? 0.02 : 0.06; to.g.position.set(TX, KT, tz); to.g.rotation.z = 0.06 * stoss(t, tGe, 0.6, 5); to.g.scale.set(1 + 0.05 * stoss(t, tGe, 0.5, 6), 1 - 0.05 * stoss(t, tGe, 0.5, 6), 1); to.loch(t >= tGe ? 2 : t >= tF + 0.12 ? 1 : 0); sp.zeige(t, cam);
    if (s === 0) { const hoch = H.feder(klemm((t - tG + 0.35) / 0.5)), um = t < tG ? 0 : Math.sin((t - tG) * 9); l.g.position.set(0.16, misch(-0.62, MY - 0.02, hoch), FZ + 0.1); l.zeige({ haltung: 'steht', richtung: -0.2, schaut: t > tG + 0.45 ? to.g.position.clone().add(new V(0, 0.3, 0)) : undefined, gier: t > tG + 0.45 ? undefined : 0.9 * um, hand: { l: h(new V(0.02, misch(KT - 0.3, KT + 0.03, hoch), -0.28), 'klein'), r: h(new V(0.3, misch(KT - 0.3, KT + 0.03, hoch), -0.28), 'klein') }, gesicht: t > tG + 0.45 ? F.staunt : { augen: 'weit', brauen: 'hoch', mund: 'klein' } }, cam, t, hoch > 0.5 ? 'lr' : ''); return; }
    if (s === 1) { const wi = weich(tF - 0.15, tF + 0.2, t), mu = weich(tF + 0.24, tF + 0.42, t); l.g.position.set(0.21, MY, FZ + 0.16); const fp = new V(misch(-0.12, -0.03, wi), KT + 0.25 - 0.03 * Math.sin(Math.PI * wi), 0.27).lerp(new V(0.15, 0.7, -0.2), mu); l.zeige({ haltung: 'steht', richtung: mu > 0.5 ? 0 : -0.4, schaut: mu > 0.5 ? cam : fp, hand: { l: h(fp, 'finger', { zeig: misch(3.6, 1.3, mu), ellbogen: -1 }), r: h(new V(0.39, KT + 0.03, -0.2), 'faust') }, gesicht: mu > 0.5 ? { augen: 'strahlend', brauen: 'hoch', mund: 'klein' } : { augen: 'gross', brauen: 'frech', mund: 'laecheln' }, stoss: 0.12 * stoss(t, tF + 0.42, 0.4, 4) }, cam, t, 'lr'); return; }
    if (s === 2) { // von hinten: Anlauf, Sprung, Gesicht voran
      const duck = weich(tD2 + 0.1, tD2 + 0.4, t) * (1 - weich(tGe - 0.24, tGe - 0.14, t)), rein = weich(tGe - 0.2, tGe, t), zap = weich(tGe + 0.05, tGe + 0.15, t); l.g.position.set(misch(0.14, -0.14, rein), misch(0, 0.2, rein), misch(1.0, 0.44, rein)); l.zeige({ haltung: 'steht', hinten: true, beine: rein > 0.3 ? 'springt' : 'breit', stoss: -0.5 * duck + 0.4 * rein * (1 - zap) + 0.2 * stoss(t, tGe, 0.5, 6), dreh: 0.06 * zap * Math.sin(t * 26), hand: { l: h(new V(misch(-0.12, -0.42, rein), misch(0.55, 0.84, rein) + 0.02 * zap * Math.sin(t * 24), 0.45), 'offen'), r: h(new V(misch(0.4, 0.14, rein), misch(0.55, 0.84, rein) + 0.02 * zap * Math.cos(t * 24), 0.45), 'offen') }, gesicht: F.froh }, cam, t, 'lr'); return; }
    if (s === 3) { l.weg(); return; }
    const arm = weich(tFo, tFo + 0.4, t), w = 0.03 * Math.sin(t * 12); l.g.position.set(0.22, MY, FZ + 0.15); l.zeige({ haltung: 'steht', richtung: -0.1, schaut: t < tLi ? to.g.position.clone().add(new V(0, 0.25, 0)) : cam, hand: { l: h(new V(misch(0.1, 0.04, arm), misch(0.6, 0.74, arm) + w, 0), 'offen', { zeig: 1.57 }), r: h(new V(misch(0.35, 0.41, arm), misch(0.6, 0.74, arm) - w, 0), 'offen', { zeig: 1.57 }) }, gesicht: t < tLi ? F.staunt : { augen: 'weit', brauen: 'hoch', mund: 'zaehne' }, vorne: schmutz({ kirsche: 1, wackel: 0.1 * Math.sin(t * 7) }) }, cam, t, 'lr');
  } };
} });

// ---------- 4: das Verhoer ----------
const verhoer = (plan) => ({ id: 'verhoer', ab: plan.an('Papa kommt') - 0.1, bau(R, plan, S) {
  const o = H.kueche(R), cam = new Kamera(46), { l, p } = besetzt(o), to = H.torte(o), hu = H.hund(o), tu = H.tuer(o), pw = new Figur(PAPA, { licht: licht() }); o.add(pw.g); to.loch(2);
  const tW = plan.an('Warst') - 0.1, tN = plan.an('Nein') - 0.06, tM = plan.an('Mit einer') - 0.05, tK = plan.an('Kirsche'), tD = plan.an('Das war') - 0.08, tH = plan.an('Hund'), tH2 = plan.an('Der Hund', 2) - 0.06, tP = plan.an('Plüsch');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.1, 1.2, 3.4], [0, 1.12, 0.6], 46], [tW, [0.05, 1.25, 2.6], [0.02, 1.27, 0.6], 46]]],
      [tW, [[tW, [-0.1, 1.12, 1.75], [0.05, 1.0, -0.5], 46], [tN, [-0.04, 1.1, 1.45], [0.07, 1.02, -0.5], 46]]],
      [tN, [[tN, [-0.05, 1.02, 1.2], [-0.02, 0.89, -0.4], 46], [tM, [-0.05, 1.02, 1.05], [-0.04, 0.9, -0.4], 46]]],
      [tM, [[tM, [-0.08, 1.04, 1.0], [-0.09, 0.94, -0.4], 42], [tK + 0.3, [-0.09, 1.02, 0.7], [-0.1, 0.91, -0.4], 42], [tD, [-0.09, 1.02, 0.65], [-0.1, 0.91, -0.4], 42]]],
      [tD, [[tD, [0.08, 1.05, 1.95], [0.06, 0.9, -0.2], 46], [tH2, [0.1, 1.02, 1.65], [0.07, 0.9, -0.2], 46]]],
      [tH2, [[tH2, [0.3, 0.8, 1.35], [0.3, 0.68, 0.1], 42], [tP, [0.3, 0.74, 1.0], [0.3, 0.68, 0.1], 42], [S.bis, [0.27, 0.74, 1.05], [0.25, 0.64, 0.1], 42]]]], t);
    tu.g.visible = pw.g.visible = s === 0; o.tisch.visible = to.g.visible = hu.visible = s > 0; o.plakat.visible = false; to.g.position.set(-0.36, KT, 0.06); hu.position.set(0.3, KT, 0.12); hu.rotation.set(0, -0.2, 0);
    if (s === 0) { l.weg(); p.weg(); const a = weich(S.ab, S.ab + 0.4, t), sieht = t > plan.an('rein') - 0.05; tu.auf(1.25 * a); pw.g.position.set(0.05, 0, misch(0.0, 0.66, weich(S.ab + 0.25, plan.an('rein'), t))); pw.zeige({ haltung: sieht ? 'steht' : 'geht', richtung: 0, hand: sieht ? { l: h(new V(-0.32, 1.1, 0.8), 'offen'), r: h(new V(0.4, 1.1, 0.8), 'offen') } : undefined, gesicht: sieht ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : { augen: 'halb', brauen: 'normal', mund: 'laecheln' }, stoss: 0.25 * stoss(t, plan.an('rein'), 0.5, 5) }, cam, t); return; }
    const LX = -0.1; l.g.position.set(LX, MY, FZ + 0.12); p.g.position.set(0.44, s === 1 ? -0.42 : -0.45, FZ - 0.35); const kopfschuettel = Math.sin(t * 17) * (1 - weich(tN + 0.45, tN + 0.7, t)) * (s === 2); const kg = l.g.position.clone().add(new V(0, 0.95, 0)), pg = p.g.position.clone().add(new V(0, 1.7, 0));
    l.zeige({ haltung: 'steht', richtung: s === 4 ? 0.3 : 0.15, schaut: s === 1 ? undefined : s === 2 ? (kopfschuettel ? undefined : cam) : s === 3 ? cam : t < tH + 0.1 ? hu : pg, gier: s === 2 ? 0.55 * kopfschuettel + 0.1 : s === 1 ? 0.55 : undefined, kopfneig: s === 3 ? 0.1 * Math.sin(t * 8) : 0, hand: s === 4 ? { r: h(new V(0.13, 0.74, 0.05).lerp(new V(0.05, 0.62, -0.1), 1 - weich(tD, tD + 0.3, t)), 'finger', { zeig: -0.3 }), l: h([-0.16, 0.42], 'faust') } : { l: h([-0.05, 0.36], 'faust'), r: h([0.05, 0.36], 'faust') }, gesicht: s === 1 ? { augen: 'weit', brauen: 'traurig', mund: 'zu' } : s === 4 ? { augen: 'wuetend', brauen: 'streng', mund: 'offen' } : unschuld, sprechen: s === 2 ? redet(plan, t, tN, tN + 0.5) : s === 4 ? redet(plan, t, tD, tH + 0.5) : 0, vorne: schmutz({ wackel: 0.3 * kopfschuettel + 0.14 * Math.sin(t * 8) }) }, cam, t, 'lr');
    if (s === 3 || s === 5) p.weg(); else p.zeige({ haltung: 'steht', richtung: -0.4, neigung: -0.1, schaut: s === 4 && t > tH ? hu : kg, hand: { l: s === 1 ? h(new V(0.14, 0.8, -0.5), 'finger', { zeig: 2.9, ellbogen: 1 }) : h([-0.28, 0.9], 'faust'), r: h([0.3, 0.9], 'faust') }, gesicht: s === 4 && t > tH ? { augen: 'halb', brauen: 'hoch', mund: 'schief' } : { augen: 'halb', brauen: 'skeptisch', mund: 'klein' }, sprechen: s === 1 ? redet(plan, t, tW, tN) : 0 }, cam, t, 'lr'); if (s === 5) l.weg();
    if (s === 5) { const um = weich(tP, tP + 0.4, t); hu.rotation.set(0, 0, 0.05 * Math.sin(t * 5) * (1 - um) + 1.45 * um * um + 0.1 * stoss(t, tP + 0.4, 0.4, 5)); hu.position.set(0.3 + 0.13 * um, KT + 0.08 * um, 0.12); }
  } };
} });
export const teil1 = (plan) => [beweis(plan), verbot(plan), nascht(plan), verhoer(plan)];
