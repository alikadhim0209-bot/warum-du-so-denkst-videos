// Folge "kuchenteilen", Teil 3: perfekt, Nein danke, die leere Torte, das Sofa
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { effekt } from './effekte.js';
import * as H from './kuchenteilen_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, PAUL, TIM, OMA, PAPA, MAMA, GP, GT, HELM, KT, KW, TX, F, h, da, stell, schnitte, licht, NACHT, ruheP, ruheT, ruheE } from './kuchenteilen_hilfe.js';
import { PZ, TH, kaut } from './kuchenteilen_1.js';
const teller2 = (o, x = 0.29, z = 0.02, k = 0.84) => { const g = new THREE.Group(), q = { W: o.W, add: (...a) => g.add(...a) }; o.add(g); const T = [-1, 1].map((s) => { const t = H.tellerchen(q, 0.26 * k / 0.84); t.position.set(s * x, KT, z); return t; }), ku = H.kuchen(q, { teller: false }); [ku.L, ku.R].forEach((m, i) => { m.position.set((i ? 1 : -1) * x, KT + 0.02, z - 0.06); m.rotation.y = i ? Math.PI / 2 : -Math.PI / 2; m.scale.setScalar(k); }); return { g, T, ku }; };

// ---------- 8: perfekt ----------
const perfekt = (plan) => ({ id: 'perfekt', ab: plan.an('Nach zwei') - 0.06, bau(R, plan, S) {
  const o = H.raum(R, { bild: false }), cam = new Kamera(46), [p] = stell(o, [[PAUL, GP]]), uh = H.uhr(o, 0.24), wa = H.waage(o), te = teller2(o), kr = H.kruemel(o, 0.016), fu = H.funkeln(16, 0.45), ko = H.konfetti(o), sr = H.strahlen(o, [0, 1.15, KW + 0.12]); o.add(fu.g); const zl = H.liste(o, 0.4, 0.3); zl.userData.male(97); uh.g.position.set(0, 1.72, KW + 0.14); wa.g.position.set(0, KT, 0);
  const tP = plan.an('perfekt') - 0.07, tB = plan.an('Bis auf') - 0.06, tK = plan.an('Krümel', 3), tG = plan.an('Paul hat gewonnen') - 0.06, tD = plan.an('Denkt er') - 0.05;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.08, 1.35, 1.4], [0.0, 1.35, -0.9], 46], [tP, [0.0, 1.35, 1.15], [0.0, 1.315, -0.9], 46]]],
      [tP, [[tP, [-0.25, 1.05, 2.15], [0.0, 0.88, -0.1], 46], [tB, [0.15, 1.0, 1.9], [0.0, 0.88, -0.1], 46]]],
      [tB, [[tB, [0.25, 1.0, 1.35], [0.08, 0.8, -0.2], 46], [tG, [0.2, 0.98, 1.12], [0.1, 0.8, -0.2], 46]]],
      [tG, [[tG, [0.0, 1.0, 1.75], [0.0, 0.98, -0.5], 46], [S.bis, [0.0, 1.02, 1.35], [0.0, 1.0, -0.5], 46]]]], t, { wackeln: 0.005, schlag: 0.4 * stoss(t, tP + 0.07, 0.5, 6) });
    const w = Math.sin(t * 13), fr = weich(tD, tD + 0.1, t); uh.g.visible = s === 0; uh.stelle(3 + 2 * weich(S.ab, tP - 0.1, t)); wa.g.visible = s === 1; wa.kipp(0.06 * Math.exp(-4 * Math.max(0, t - tP)) * Math.cos((t - tP) * 14)); zl.visible = s === 1; zl.position.set(0, 0.86 + 0.01 * Math.sin(t * 7), -0.5); zl.rotation.set(0, 0, 0.02 * Math.sin(t * 7)); te.g.visible = s >= 2; fu.g.position.set(0, KT, -0.25); fu.zeige(s === 1 || (s === 2 && t > tK) ? 0.7 : 0, t, cam); sr.visible = s === 3 && fr < 0.5; sr.rotation.z = t * 0.6; ko.zeige(t, tG, s === 3 && fr < 0.9 ? 1 : 0);
    const ab = weich(tK - 0.35, tK, t), kz = new V(0.24, KT + 0.35 + 0.12 * (1 - ab), -0.1); kr.visible = s === 2 && t >= tK; kr.position.set(0.24, KT + 0.192, -0.1); o.scene.updateMatrixWorld();
    const P = [
      { schaut: undefined, blick: [0.5 * Math.sin(t * 9), 0.9], gesicht: { augen: 'muede', brauen: 'streng', mund: 'zaehne' }, schweiss: 1, stoss: 0.04 * w, hand: { l: h([-0.24 + 0.05 * Math.sin(t * 17), 0.5], 'faust', { ellbogen: -1 }), r: h([0.24 + 0.05 * Math.cos(t * 19), 0.5], 'faust', { ellbogen: 1 }) } },
      { schaut: t > tP + 0.9 ? cam : undefined, blick: [0, 0.3], gesicht: F.froh, hand: { l: h(new V(-0.2, 0.86, -0.48), 'faust', { ellbogen: -1 }), r: h(new V(0.2, 0.86, -0.48), 'faust', { ellbogen: 1 }) } },
      { blick: [0.5, 0.9], richtung: 0.15, gesicht: t > tK ? { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } : { augen: 'weit', brauen: 'streng', mund: 'klein' }, schweiss: 0.8, hand: { r: h(t > tK + 0.05 ? new V(0.28, misch(KT + 0.35, KT + 0.5, weich(tK + 0.05, tK + 0.3, t)), -0.1) : kz, 'faust', { ellbogen: -1 }), l: h([-0.2, 0.46], 'faust', { ellbogen: -1 }) }, haelt: { r: H.pinzette({ was: t < tK ? 'k' : null }) } },
      { schaut: cam, gesicht: fr > 0.5 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : F.froh, versatz: [0, (1 - fr) * 0.07 * Math.abs(Math.sin(t * 8))], kopfneig: fr * 0.12, hand: { l: h([misch(-0.38, -0.22, fr), misch(0.98 + 0.03 * w, 0.5, fr)], 'faust', { ellbogen: fr > 0.5 ? -1 : 1 }), r: h([misch(0.38, 0.22, fr), misch(0.98 - 0.03 * w, 0.5, fr)], 'faust', { ellbogen: fr > 0.5 ? 1 : -1 }) } }][s];
    da(p, s === 2 ? -0.03 : 0, s === 2 ? 0.02 : s === 1 ? 0.2 : 0, s === 1 ? -0.75 : PZ); p.zeige({ haltung: 'steht', hut: HELM, ...P }, cam, t, s === 2 ? 'r' : '');
  } };
} });

// ---------- 9: Nein danke ----------
const nein = (plan) => ({ id: 'nein', ab: plan.an('Tim guckt links') - 0.07, bau(R, plan, S) {
  const o = H.raum(R, { bild: false }), cam = new Kamera(46), [p, k] = stell(o, [[PAUL, GP], [TIM, GT]]), te = teller2(o, 0.25, 0.05, 0.76);
  const tL = plan.an('links') - 0.1, tR = plan.an('Tim guckt rechts') + 0.15, tU = plan.an('Und sagt') - 0.06, tN = plan.an('Nein danke') - 0.05, tI = plan.an('Ich bin') - 0.06, tS = plan.an('satt') + 0.05;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.0, 1.02, 1.45], [0.0, 0.76, -0.4], 46], [tU, [0.0, 1.0, 1.2], [0.0, 0.76, -0.4], 46]]],
      [tU, [[tU, [0.1, 1.15, 2.35], [0.02, 0.84, -0.4], 46], [tI, [0.04, 1.1, 2.05], [0.02, 0.84, -0.4], 46]]],
      [tI, [[tI, [0.28, 1.0, 1.05], [0.33, 0.93, -0.6], 46], [S.bis, [0.32, 1.0, 0.82], [0.34, 0.9, -0.6], 46]]]], t, { wackeln: 0.003 });
    o.scene.updateMatrixWorld(); const li = weich(tL, tL + 0.25, t) * (1 - weich(tR, tR + 0.25, t)), re = weich(tR, tR + 0.25, t) * (1 - weich(tU - 0.2, tU, t)), ga = -0.55 * li + 0.55 * re, ne = weich(tN - 0.1, tN + 0.1, t);
    if (s === 2) k.weg(); else { da(k, s ? -0.33 : 0, TH, PZ); k.zeige({ haltung: 'steht', gier: s ? undefined : ga, blick: s ? [0.8, -0.3] : [1.6 * ga, 0.9 * (li + re)], richtung: s ? 0.2 : 0, schaut: s && t > tN + 0.55 ? cam : undefined, gesicht: s ? { augen: t > tN ? 'halb' : 'offen', brauen: 'hoch', mund: 'laecheln' } : { augen: 'offen', brauen: 'hoch', mund: 'klein' }, sprechen: s ? redet(plan, t, tN, tI) : 0, hand: { l: h([-0.14, 0.33], 'faust', { ellbogen: -1 }), r: s && ne > 0.02 ? h([misch(0.13, 0.25, ne), misch(0.35, 0.6, ne)], 'offen', { zeig: 1.3, ellbogen: -1 }) : h([0.14, 0.33], 'faust', { ellbogen: 1 }) } }, cam, t, ''); }
    if (s === 0) { p.weg(); return; } const fa = s === 2 ? weich(tI + 0.1, tI + 0.5, t) : 0, n2 = s === 1 && t > tN + 0.35; da(p, 0.34, 0, PZ); p.zeige({ haltung: 'steht', hut: HELM, hutversatz: [0.04 * fa, 0.14 * weich(tS, tS + 0.15, t), 0.1 * weich(tS, tS + 0.15, t)], richtung: s === 1 ? -0.2 : 0, schaut: s === 2 ? cam : undefined, blick: s === 2 ? undefined : [-0.9, 0.2], gesicht: s === 2 ? (fa > 0.5 ? { augen: 'weit', brauen: 'traurig', mund: 'wellig' } : { augen: 'weit', brauen: 'hoch', mund: 'grinsen' }) : n2 ? { augen: 'weit', brauen: 'hoch', mund: 'grinsen' } : F.froh, blinzeln: !n2 && s === 1, kopfneig: 0.1 * fa, stoss: -0.15 * fa, hand: s === 1 ? { l: h([-0.05, 0.57 + 0.01 * Math.sin(t * 12)], 'faust', { ellbogen: -1 }), r: h([0.05, 0.57], 'faust', { ellbogen: 1 }) } : { l: h([-0.21, 0.46], 'faust', { ellbogen: -1 }), r: h([0.21, 0.46], 'faust', { ellbogen: 1 }) } }, cam, t, '');
  } };
} });

// ---------- 10: hinter der Tuer ----------
const torte = (plan) => ({ id: 'torte', ab: plan.an('Denn hinter') - 0.06, bau(R, plan, S) {
  const o = H.raum(R, { tisch: false, kammer: true }), cam = new Kamera(46), [m, k] = stell(o, [[OMA, 0.92], [TIM, GT]], { am: false }), to = H.torte(o), ta = H.ding(o, (B) => { B.rohr('farbe', 0.17, 0.19, 0.2, [0, 0.1, 0], { c: 0xe8365a, n: 30 }); });
  const tT = plan.an('hinter der') - 0.05, tS = plan.an('Stand', 2) - 0.04, tO = plan.an('Oma wischt') - 0.06, tM = plan.an('Mund');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.95, 1.1, 1.3], [TX - 0.05, 0.95, -1.9], 46], [tT, [1.0, 1.1, 1.0], [TX - 0.02, 0.95, -2.0], 46], [tO, [TX - 0.02, 1.1, -0.65], [TX, 0.85, -2.3], 46]]],
      [tO, [[tO, [TX - 0.05, 1.15, -0.3], [TX, 0.83, -2.5], 46], [S.bis, [TX, 1.12, -0.55], [TX, 0.84, -2.5], 46]]]], t);
    o.tuer(s ? 1.05 : weich(tT, tT + 0.55, t) * 1.05); const d = t - tS, n = s ? 0 : d < -0.0 ? 8 : Math.max(0, 8 - Math.ceil(d / 0.045)); to.zeige(n); to.g.position.set(TX + (s ? -0.02 : 0), s ? -0.06 : 0, s ? -2.12 : -2.3); ta.visible = s === 1; ta.position.set(TX - 0.3, 0, -2.75); o.scene.updateMatrixWorld();
    if (!s) { m.weg(); k.weg(); return; }
    const w = 0.05 * Math.sin(t * 15); da(m, TX + 0.24, 0, -2.75); m.zeige({ haltung: 'steht', vorne: H.schuerze, richtung: -0.05, blick: t > tM ? [-0.9, 0.3] : [0.5, -0.5], gesicht: { augen: t > tM ? 'halb' : 'zu', brauen: 'hoch', mund: 'laecheln' }, kopfneig: 0.05 * Math.sin(t * 7), hand: { r: h([0.07 + w, 1.05], 'faust', { ellbogen: -1 }), l: h([-0.25, 0.8], 'faust', { ellbogen: -1 }) }, haelt: { r: H.serviette() } }, cam, t);
    da(k, TX - 0.28, 0.2, -2.72); k.zeige({ haltung: 'steht', schaut: cam, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: t % 0.9 < 0.45 ? 'laecheln' : 'grinsen' }, hand: { l: h([-0.14, 0.34], 'faust'), r: h([0.06, 0.34 + 0.015 * Math.sin(t * 8)], 'offen') }, kopfneig: -0.08, vorne: H.sahne() }, cam, t);
  } };
} });

// ---------- 11: das Sofa ----------
const sofas = (plan) => ({ id: 'sofa', ab: plan.an('Abends') - 0.07, bau(R, plan, S) {
  const o = H.stube(R), cam = new Kamera(46), LI = licht('#ffe6d2', '#ffb070', 1), [m, v, k, p] = stell(o, [[MAMA, 0.96], [PAPA, 1], [TIM, GT], [PAUL, GP]], { am: false, li: LI }), la = H.laser(o, { y: 0.84, beine: 0.2 });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); const fa = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xff2030, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); fa.userData.kind = 'noink'; fa.frustumCulled = false; fa.renderOrder = 7; o.add(fa);
  const tT = plan.an('Tim bringt') - 0.07, tE = plan.an('Einer teilt') - 0.06, tU = plan.an('Und Paul') - 0.07, tH = plan.an('Holt schon') - 0.06, EX = 0.42, EZ = 0.25;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.12, 1.2, 3.6], [-0.1, 0.85, -1.1], 46], [tT, [-0.13, 1.15, 3.3], [-0.13, 0.85, -1.1], 46]]],
      [tT, [[tT, [-0.25, 0.95, 1.75], [-0.05, 0.62, -0.3], 46], [tE, [-0.1, 0.92, 1.5], [-0.03, 0.63, -0.3], 46]]],
      [tE, [[tE, [0.0, 1.2, 2.95], [-0.1, 0.85, -1.0], 46], [tU, [-0.05, 1.15, 2.65], [-0.1, 0.85, -1.0], 46]]],
      [tU, [[tU, [0.1, 1.15, 2.1], [-0.1, 0.86, -1.2], 46], [tH, [0.0, 1.12, 1.9], [-0.1, 0.86, -1.2], 46]]],
      [tH, [[tH, [0.0, 1.08, 2.25], [0.08, 0.92, 0.0], 46], [tH + 0.9, [0.03, 1.06, 1.95], [0.1, 0.93, 0.0], 46], [S.bis, [0.08, 1.05, 1.62], [0.12, 0.94, 0.0], 46]]]], t, { wackeln: 0.005 });
    const zug = s < 2 ? Math.sin(t * 7) : 0, sx = H.SX + 0.05 * zug; o.sofa.position.x = sx; o.sofa.rotation.z = 0.015 * zug; o.linie.visible = t > tU + 0.12; o.linie.scale.x = 1 + 0.2 * Math.sin(t * 33); o.ecke.visible = s === 4; o.plakat.visible = s !== 4; o.ecke.position.set(EX, 0, EZ); la.g.visible = fa.visible = s === 4; la.g.position.set(EX - 0.52, 0, EZ + 0.1); la.kopf.rotation.set(0.18, Math.PI + 0.25, 0); o.scene.updateMatrixWorld();
    if (s === 4) { const q = la.linse(); geo.attributes.position.array.set([q.x, q.y, q.z, H.SX, 0.9, H.SZ - 0.1, H.SX, 0.04, H.SZ + 1.2]); geo.attributes.position.needsUpdate = true; }
    const gu = s >= 2, M = (x) => new V(x, 0.72, H.SZ + 0.25);
    const hn = s > 2, zf = hn ? H.SZ - 0.52 : H.SZ + 0.2; da(m, hn ? -0.52 : -0.74, 0, zf); da(v, hn ? 0.34 : 0.55, 0, zf); 
    const ho = (i) => s === 3 || s === 4; m.zeige({ haltung: 'steht', sichtbar: s !== 1, schatten: s !== 1, richtung: 0.25, neigung: gu ? 0 : -0.14 - 0.06 * zug, blick: gu ? (ho() ? [0.6, 0.8] : [0.5, 0.9]) : [0.9, 0], gesicht: gu ? (ho() ? F.staunt : { augen: 'offen', brauen: 'skeptisch', mund: 'klein' }) : F.zieht, schweiss: gu ? 0 : 0.7, hand: { r: hn ? h([0.2, 1.0], 'offen', { ellbogen: -1 }) : h(new V(sx - 0.62, 0.62, H.SZ + 0.38), 'faust', { ellbogen: -1 }), l: gu ? h([-0.27, 0.82], 'faust') : h(new V(sx - 0.68, 0.5, H.SZ + 0.42), 'faust', { ellbogen: 1 }) } }, cam, t);
    v.zeige({ haltung: 'steht', sichtbar: s !== 1, schatten: s !== 1, richtung: -0.25, neigung: gu ? 0 : 0.14 - 0.06 * zug, blick: gu ? (ho() ? [-0.6, 0.8] : [-0.5, 0.9]) : [-0.9, 0], gesicht: gu ? (ho() ? F.staunt : { augen: 'gross', brauen: 'hoch', mund: 'klein' }) : F.zieht, schweiss: gu ? 0 : 0.7, hand: { l: hn ? h([-0.2, 1.0], 'offen', { ellbogen: 1 }) : h(new V(sx + 0.62, 0.62, H.SZ + 0.38), 'faust', { ellbogen: 1 }), r: gu ? h([0.27, 0.85], 'faust') : h(new V(sx + 0.68, 0.5, H.SZ + 0.42), 'faust', { ellbogen: -1 }) } }, cam, t);
    if (s === 0 || s >= 3) k.weg(); else { const u = s === 1 ? weich(tT - 0.1, tT + 0.75, t) : 1, st = u > 0.97; da(k, misch(-0.8, -0.18, u), 0, -0.25); k.zeige({ schatten: false, haltung: st ? 'steht' : 'geht', richtung: st ? 0 : 0.7, schaut: st ? cam : undefined, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, sprechen: s === 2 ? redet(plan, t, tE, tU) : 0, hand: { r: h([0.24, 0.47 + 0.02 * Math.sin(t * 6)], 'faust', { ellbogen: 1 }), l: h([-0.14, 0.32], 'faust') }, haelt: { r: H.saege() }, vorne: undefined }, cam, t); }
    if (s < 4) p.weg(); else { const u = H.feder(klemm((t - tH) / 0.6)); da(p, misch(EX + 0.35, EX - 0.23, u), 0, EZ - 0.14); p.zeige({ haltung: 'steht', hut: HELM, dreh: -0.07 * u, schaut: t > tH + 1.0 ? cam : undefined, richtung: -0.3, blick: [-0.8, 0.1], gesicht: F.irre, kopfneig: -0.05 + 0.05 * Math.sin(t * 6), stoss: 0.03 * Math.sin(t * 15), hand: { l: h(la.knopf().add(new V(0.03, 0.01, 0.02)), 'faust', { ellbogen: 1 }), r: h([0.16, 0.48], 'faust') } }, cam, t); }
  } };
} });
export const teil3 = (plan) => [perfekt(plan), nein(plan), torte(plan), sofas(plan)];
