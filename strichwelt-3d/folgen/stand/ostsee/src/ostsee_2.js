// Folge "ostsee", Teil 2: Kuh und Fischer, Tankstelle, Landkarte
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import * as H from './ostsee_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, Figur, PAPA, MAMA, MIA, F, GF, h, leute, licht, schnitte, imWagen } from './ostsee_hilfe.js';

// ---------- 5: Stunde fuenf ----------
const kuh = (plan) => ({ id: 'kuh', ab: plan.an('Stunde fünf') - 0.06, ueber: (x, t) => H.uhr(x, t, [plan.an('Stunde fünf') + 0.02, plan.an('mit Glocke') + 0.0], 'STUNDE 5', 5, { y: 270 }), bau(R, plan, S) {
  const o = H.welt(R, { weite: 6 }), l = H.land(o, 'alpen', { P: 36 }), cam = new Kamera(47), a = H.wagen(o, { zeichen: 'links' }), K = H.kuh(o.W), P = imWagen(a, PAPA, 'fahrer', { licht: licht() }), M = imWagen(a, MAMA, 'beifahrer', { licht: licht() }), MI = imWagen(a, MIA, 'hintenL', { licht: licht() }), b = new Figur(H.BAUER, { licht: licht() }); o.add(K, b.g); l.zeige(8);
  const gl = new THREE.Group(); { const B = new H.Bau(o.W); B.rohr('metall', 0.15, 0.09, 0.22, [0, -0.13, 0], { c: 0xffc21e, n: 24 }); B.geo('farbe', new THREE.SphereGeometry(0.045, 14, 10), { p: [0, -0.26, 0], c: 0x7a4a2a }); gl.add(B.fertig()); const C = new H.Bau(o.W); C.geo('farbe', new THREE.TorusGeometry(0.27, 0.035, 10, 30), { r: [0, 1.57, 0.35], p: [1.02, 1.36, 0], c: 0xd8303a }); K.add(C.fertig(), gl); gl.position.set(1.16, 1.12, 0); }
  const st = new THREE.Group(); { const B = new H.Bau(o.W); B.stange('farbe', 0.026, [0, 0, 0], [0, 2.1, 0], { c: 0x9a6034 }); B.stange('farbe', 0.02, [0, 2.08, 0], [0.34, 2.2, 0], { c: 0x9a6034 }); st.add(B.fertig()); } o.add(st); const wu = new THREE.Group(); { const B = new H.Bau(o.W); B.stange('farbe', 0.007, [0, 0, 0], [0, -0.5, 0], { c: 0xffffff }); for (let i = 0; i < 4; i++) B.geo('farbe', new THREE.CapsuleGeometry(0.045, 0.14, 5, 12), { p: [0.03 * (i % 2 ? 1 : -1), -0.6 - i * 0.17, 0], r: [0, 0, 0.35 * (i % 2 ? 1 : -1)], c: 0xc84a2a }); wu.add(B.fertig()); } o.add(wu);
  const tM = plan.an('Ein Mann') - 0.06, tF = plan.an('Ein Fischer') - 0.06, tK = plan.an('Eine Kuh');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.5, 1.5, 6.6], [0.1, 1.55, 0], 48], [tM, [0.75, 1.5, 4.7], [0.45, 1.24, 0.6], 47]]],
      [tM, [[tM, [-0.2, 1.4, 4.3], [-0.05, 1.35, 1.2], 48], [tF, [-0.1, 1.35, 3.9], [-0.02, 1.33, 1.2], 48]]],
      [tF, [[tF, [0.1, 1.5, 4.2], [-0.02, 1.4, -0.6], 48], [S.bis, [0.1, 1.48, 3.75], [-0.02, 1.4, -0.6], 48]]]], t);
    // Auto faehrt nach -x, Fahrerseite zur Kamera
    const u = weich(S.ab - 0.3, tM - 0.2, t), ax = s === 2 ? 0.95 : misch(3.2, 1.2, u); a.g.position.set(ax, 0, -1.7); a.g.rotation.y = Math.PI; H.faehrt(a, -ax, t, { fensterFL: 1, fensterHL: 1, zittern: 0.3, bremslicht: u > 0.5 ? 1 : 0 });
    K.visible = s < 2; K.position.set(s === 1 ? -2.9 : -0.35, 0, s === 1 ? -0.1 : 1.1); K.rotation.y = -0.55 + 0.05 * Math.sin(t * 2.2); K.rotation.z = 0.015 * Math.sin(t * 3); const gs = 0.45 * Math.sin((t - tK) * 9) * Math.exp(-0.3 * Math.max(0, t - tK)); gl.rotation.x = gs; gl.rotation.z = 0.3 * gs; gl.scale.setScalar(1.15);
    const bx = s === 2 ? -0.48 : -0.1, bz = s === 2 ? 0.7 : 1.3, da = s > 0; st.visible = wu.visible = b.g.visible = da; b.g.position.set(bx, 0, bz); st.position.set(bx + (s === 2 ? 0.36 : 0.5), 0, bz + 0.05);  const ti = new V(0.34, 2.18, 0); wu.position.copy(st.position).add(ti); wu.rotation.z = 0.16 * Math.sin(t * 3.1); wu.scale.setScalar(s === 2 ? 0.8 : 0.8); o.scene.updateMatrixWorld();
    if (da) b.zeige({ haltung: 'steht', richtung: s === 2 ? 0.25 : 0.05, schaut: s === 2 ? (t > tF + 0.55 ? cam : undefined) : undefined, blick: s === 2 ? [0.9, -0.1] : [0.4, 0.1], hand: s === 2 ? { r: h(new V(st.position.x, 1.15, bz + 0.05), 'faust', { ellbogen: -1 }), l: h([-0.27, 0.85], 'faust', { ellbogen: 1 }) } : { r: h(new V(st.position.x, 1.15, bz + 0.05), 'faust', { ellbogen: -1 }), l: h([-0.5, 1.5 + 0.05 * Math.sin(t * 9)], 'offen', { ellbogen: 1 }) }, gesicht: s === 2 && t > tF + 0.5 ? { augen: 'weit', brauen: 'skeptisch', mund: 'klein' } : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 2.4) }, cam, t);
    const fe = a.punkt('fensterFL').getWorldPosition(new V()), zz = Math.sin(t * 12); P.zeige(s === 2 ? { schaut: cam, gesicht: F.froh, sprechen: redet(plan, t, tF, plan.ende('Fischer')), arme: { l: 'amsteuer', r: 'amsteuer' }, hand: { l: h(new V(0.3, 1.36 + 0.03 * zz, -0.6), 'finger', { zeig: 3.0, ellbogen: 1 }) } } : { gesicht: F.froh, schaut: cam }, cam, t); M.zeige({ gesicht: F.suess }, cam, t); MI.zeige({ gesicht: s === 2 ? F.genervt : F.staunt, schaut: cam, kopfneig: 0.08 * Math.sin(t * 5) }, cam, t);
  } };
} });

// ---------- 6a: Tankstelle ----------
const tanke = (plan) => ({ id: 'tanke', ab: plan.an('Stunde neun') - 0.06, ueber: (x, t) => { H.uhr(x, t, [plan.an('Stunde neun') + 0.02, plan.an('ruft') - 0.1], 'STUNDE 9', 9, { y: 270 }); H.blase(x, t, [plan.an('Buongiorno') - 0.06, plan.an('Mia flüstert') - 0.07], 'BUONGIORNO!', [540, 250], [600, 470], { g: 118 }); }, bau(R, plan, S) {
  const o = H.welt(R, { st: 'italien', weite: 7 }), l = H.land(o, 'italien', { leer: true }), cam = new Kamera(47), a = H.wagen(o, { zeichen: 'seite' }), P = imWagen(a, PAPA, 'fahrer', { licht: licht() }), M = imWagen(a, MAMA, 'beifahrer', { licht: licht() }), K = imWagen(a, MIA, 'hintenR', { licht: licht() }), w = new Figur(H.TANKWART, { licht: licht() }); o.add(w.g); l.zeige(0);
  const B = new H.Bau(o.W); B.boden('farbe', 16, 9, [0, 0.01, -1.6], { c: 0xe0d0b8 }); B.kasten('farbe', [7.4, 0.5, 4.2], [0, 3.35, -2.2], { c: 0xffffff }); B.kasten('farbe', [7.44, 0.16, 4.24], [0, 3.54, -2.2], { c: 0x1f9a4a }); B.kasten('farbe', [7.44, 0.16, 4.24], [0, 3.16, -2.2], { c: 0xe0302a }); for (const x of [-2.9, 2.9]) B.rohr('farbe', 0.12, 0.12, 3.2, [x, 1.6, -3.0], { c: 0xffffff });
  for (const x of [-1.5, 1.6]) { B.geo('glanz', H.rund(0.62, 1.55, 0.42, 0.06), { p: [x, 0.95, -3.0], c: x < 0 ? 0x1f9a4a : 0xe0302a }); B.kasten('farbe', [0.9, 0.16, 0.7], [x, 0.09, -3.0], { c: 0xffffff }); B.kasten('leucht', [0.44, 0.3, 0.03], [x, 1.42, -2.78], { c: 0xfff6d0, l: 0.95 }); B.stange('farbe', 0.03, [x + 0.33, 1.3, -2.9], [x + 0.4, 0.4, -2.75], { c: 0x1c1a2a }); }
  B.kasten('farbe', [5, 2.6, 2.6], [1.2, 1.3, -7], { c: 0xffb070 }); B.kasten('farbe', [5.3, 0.2, 3], [1.2, 2.7, -7], { c: 0xc8553a }); for (const x of [-4.4, -3.2, 4.6, 5.9]) H.zypresse(B, x, -8, 1.25); H.zypresse(B, -2.1, -10, 1.3); H.zypresse(B, -5.6, -9, 1.4); o.add(B.fertig()); const T = H.tafel(3.2, 0.42, [['BENZINA', 1]], { grund: '#ffffff', farbe: '#d3141f', px: 400, leucht: 0.3, radius: 0.02 }); T.position.set(0, 3.35, -0.07); o.add(T);
  const tB = plan.an('ruft') - 0.06, tW = plan.an('Buongiorno') - 0.05;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [1.5, 1.7, 8.6], [0.3, 2.0, -1.5], 49], [tB, [0.7, 1.7, 7.4], [0.3, 1.95, -1.5], 49]]],
      [tB, [[tB, [0.2, 1.45, 2.7], [0.05, 1.3, -0.4], 47], [S.bis, [0.1, 1.4, 2.25], [0.03, 1.28, -0.4], 47]]]], t, { schlag: 0.3 * stoss(t, tW, 0.4, 6) });
    const q = weich(S.ab - 0.4, tB - 0.2, t), x = s ? 2.9 : misch(-4.6, 0.3, 1 - (1 - q) ** 2); a.g.position.set(x, 0, s ? -2.2 : -1.0); H.faehrt(a, x, t, { bremslicht: q > 0.6 ? 1 : 0, nick: -0.02 * Math.sin(Math.PI * q), fensterFR: 1, fensterHR: 1, zittern: 0.2, schmutz: 0.4 });
    w.g.position.set(s ? 0 : 1.75, 0, s ? -0.4 : 0.3); const j = weich(tW - 0.1, tW + 0.12, t), z = Math.sin(t * 10); w.zeige(s ? { haltung: 'steht', schaut: cam, hand: { l: h([-misch(0.3, 0.62, j), misch(0.9, 1.3, j) + 0.04 * z * j], 'offen', { ellbogen: 1 }), r: h([misch(0.3, 0.62, j), misch(0.9, 1.3, j) - 0.04 * z * j], 'offen', { ellbogen: -1 }) }, gesicht: F.froh, sprechen: redet(plan, t, tW, S.bis), stoss: 0.09 * stoss(t, tW, 0.5, 4), versatz: [0, 0.07 * Math.abs(Math.sin((t - tW) * 7)) * j], raum: 0.7 } : { haltung: 'steht', richtung: -0.4, hand: { l: h([-0.5, 1.35 + 0.08 * z], 'offen', { ellbogen: 1 }), r: h([0.26, 0.85], 'faust') }, gesicht: F.froh }, cam, t);
    P.zeige({ gesicht: F.platt, schweiss: 0.6 }, cam, t); M.zeige({ gesicht: F.suess, schaut: cam, brille: 'auf' }, cam, t); K.zeige({ gesicht: F.froh, schaut: cam }, cam, t);
  } };
} });
// ---------- 6b: innen: fluestern, schwitzen, Karte essen ----------
const karte = (plan) => ({ id: 'karte', ab: plan.an('Mia flüstert') - 0.06, bau(R, plan, S) {
  const c = H.innen(R, 'italien', { st: 'italien' }), { o, p, m, k } = c, cam = new Kamera(46), ka = H.karte(o), tS = plan.an('Papa schwitzt') - 0.06, tE = plan.an('Eher') - 0.06, tI = plan.an('isst') - 0.02, tL = plan.ende('Landkarte'); o.land.zeige(5);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.2, 1.36, 1.75], [0.32, 1.18, -0.5], 47], [tS, [0.22, 1.35, 1.45], [0.34, 1.18, -0.5], 47]]],
      [tS, [[tS, [0.44, 1.17, 1.0], [0.48, 1.07, -0.35], 46], [tE, [0.47, 1.16, 0.75], [0.49, 1.07, -0.35], 46]]],
      [tE, [[tE, [0.05, 1.25, 2.4], [0.1, 1.0, -0.35], 48], [tI + 0.3, [0.25, 1.22, 1.9], [0.32, 0.93, -0.35], 47], [S.bis, [0.4, 1.18, 1.35], [0.48, 0.86, -0.35], 47]]]], t);
    c.rumpel(t, 0.15); if (s === 0) k.g.position.x -= 0.02; const L = c.griff(0), b = klemm(Math.floor(klemm((t - tI) / (tL - tI)) * 5) / 5 + 0.2 * weich(0, 0.1, ((t - tI) % ((tL - tI) / 5))) - 0.2, 0, 0.86) * (t > tI ? 1 : 0), kau = Math.abs(Math.sin((t - tI) * 11));
    o.lenkrad.visible = s !== 2; ka.visible = s === 2; ka.userData.male({ b: Math.round(b * 40) / 40 }); const auf = weich(tE - 0.1, tE + 0.25, t), rein = weich(tI - 0.1, tI + 0.06, t); ka.position.set(H.PX - 0.0, misch(0.45, 0.72, auf) + 0.3 * b * 0.9 + 0.02 * rein, 0.06); ka.rotation.z = 0.04 * Math.sin(t * 9); ka.scale.setScalar(0.9); o.scene.updateMatrixWorld(); const e = (d) => ka.localToWorld(new V(d * 0.3, -0.16, 0.01));
    if (s === 1) m.weg(), k.g.visible = false; else m.zeige({ haltung: 'steht', richtung: 0.2, blick: [0.9, 0], hand: { l: h([-0.2, 0.7], 'faust'), r: h([0.2, 0.7], 'faust') }, gesicht: s === 2 && t > tI ? { augen: 'halb', brauen: 'hoch', mund: 'laecheln' } : F.suess }, cam, t, '');
    const fa = s === 0; p.zeige({ haltung: 'steht', richtung: fa ? 0.25 : 0, schaut: s === 2 && t > tL - 0.5 ? cam : undefined, blick: fa ? [-0.9, 0.1] : s === 1 ? [Math.sin(t * 7) > 0 ? -0.9 : 0.9, 0.1] : [0, t < tI ? 0.8 : 0.1], hand: s === 2 ? { l: h(e(-1), 'faust', { ellbogen: 1 }), r: h(e(1), 'faust', { ellbogen: -1 }) } : L, gesicht: fa ? { augen: 'weit', brauen: 'traurig', mund: 'zu' } : s === 1 ? F.platt : t < tI - 0.05 ? { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' } : { augen: 'gekniffen', brauen: 'wuetend', mund: kau > 0.5 ? 'offen' : 'zaehne' }, schweiss: 1, roetung: s ? 0.5 : 0.2, stoss: s === 2 ? 0.05 * Math.sin((t - tI) * 22) : 0.02 * Math.sin(t * 26) }, cam, t, 'lr');
    if (s !== 1) k.zeige({ haltung: 'steht', neigung: s ? 0 : 0.14, richtung: s ? 0.1 : 0.45, schaut: s ? (t > tI ? undefined : cam) : undefined, blick: [0.8, 0], hand: fa ? { l: h([-0.3, 0.62], 'offen', { ellbogen: 1, zeig: 1.57 }), r: h([0.2, 0.42], 'faust', { ellbogen: -1 }) } : { l: h([-0.14, 0.36], 'faust', { ellbogen: 1 }), r: h([0.14, 0.36], 'faust', { ellbogen: -1 }) }, gesicht: fa ? { augen: 'halb', brauen: 'hoch', mund: 'klein' } : F.baff, sprechen: fa ? 0.5 * redet(plan, t, plan.an('Frag'), tS) : 0 }, cam, t);
  } };
} });
export const teil2 = (plan) => [kuh(plan), tanke(plan), karte(plan)];
