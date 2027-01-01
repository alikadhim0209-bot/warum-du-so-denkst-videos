// Folge "kuchenteilen", Teil 1: der Laser, Berg und Kruemel, Omas Regel, Paul hoert auf zu kauen
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { effekt } from './effekte.js';
import * as H from './kuchenteilen_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, PAUL, TIM, OMA, PAPA, MAMA, GP, GT, HELM, KT, KW, TX, F, h, da, stell, schnitte, licht, NACHT, ruheP, ruheT, ruheE } from './kuchenteilen_hilfe.js';
import { titelkarte } from './titelkarte.js';
export const PZ = -0.6, TH = 0.1; // Kinder hinter dem Tisch, Tim steht auf einem Tritt
export const kaut = (t, v = 9) => ({ mund: Math.sin(t * v) > 0 ? 'klein' : 'zu' });

// ---------- 1: der Laser ----------
const beweis = (plan) => ({ id: 'laser', ab: 0, ueber: (x, t) => titelkarte(x, t, ['NUR', 'KUCHEN!'], [0, 2.0], 190, { gross: 150 }), bau(R, plan, S) {
  const o = H.raum(R, { nacht: 1, bild: false }), cam = new Kamera(46), [p, k] = stell(o, [[PAUL, GP], [TIM, GT]], { li: NACHT() }), ku = H.kuchen(o), la = H.laser(o, { y: 1.06 }), li = H.linie(o, la.linse); ku.g.position.y = KT; la.g.position.set(0, 0, -0.56); ku.spalt(0);
  const tV = plan.an('Und verliert') - 0.06, tG = plan.an('Gegen') - 0.06, tT = plan.an('trotzdem');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[0, [-0.06, 1.18, 2.1], [0.02, 0.92, -0.3], 46], [tV, [0.06, 1.12, 1.75], [0.03, 0.9, -0.3], 46]]],
      [tV, [[tV, [0.18, 0.98, 1.05], [0.25, 0.91, -0.6], 46], [tG, [0.22, 0.98, 0.8], [0.27, 0.92, -0.6], 46]]],
      [tG, [[tG, [-0.2, 0.98, 1.15], [-0.28, 0.86, -0.6], 46], [S.bis, [-0.26, 0.95, 0.75], [-0.3, 0.86, -0.6], 46]]]], t, { wackeln: 0.005 });
    o.scene.updateMatrixWorld(); li.zeige(s ? 1 : weich(-0.9, 1.25, t), t); la.licht.position.set(0.0, 0.95, 0.35); la.licht.intensity = 0.55 + 0.1 * Math.sin(t * 31);
    const v = s === 1 && t > tT - 0.05; da(p, 0.34, 0, PZ); p.zeige({ haltung: 'steht', hut: HELM, richtung: -0.15, neigung: s ? 0 : -0.06, schaut: v ? cam : undefined, blick: s === 1 ? [-0.5, 0.5] : [-0.7, 0.9], hand: { l: h(la.knopf().add(new V(0.06, 0, 0.05)), 'faust', { ellbogen: 1 }), r: h(new V(0.5, KT + 0.05, 0.02), 'faust') }, gesicht: v ? F.platt : F.irre, schweiss: 0.6, stoss: 0.03 * Math.sin(t * 13) }, cam, t, 'lr');
    da(k, -0.34, TH, PZ); k.zeige({ haltung: 'steht', schaut: s === 2 && t > tG + 0.5 ? cam : undefined, richtung: 0.15, blick: [0.7, 0.3], hand: { l: h(new V(-0.44, KT + 0.03, -0.05), 'faust'), r: h([0.05, 0.4], 'faust', { ellbogen: 1 }) }, gesicht: { augen: s === 2 && t > tG + 1.0 ? 'halb' : 'offen', brauen: 'hoch', ...kaut(t) }, kopfneig: 0.05 * Math.sin(t * 4.5), vorne: H.kruemelmund(1) }, cam, t, 'l');
  } };
} });

// ---------- 2: Kruemel und Berg ----------
const bergs = (plan) => ({ id: 'berg', ab: plan.an('Ein Kuchen') - 0.06, bau(R, plan, S) {
  const o = H.raum(R, { bild: false }), cam = new Kamera(46), [p, k] = stell(o, [[PAUL, GP], [TIM, GT]]), ku = H.kuchen(o), be = H.berg(o), te = H.tellerchen(o, 0.3), tp = H.tellerchen(o, 0.34), kr = H.kruemel(o, 0.022); ku.g.position.y = KT;
  const tP = plan.an('Paul ist') - 0.06, tK = plan.an('Ein Krümel') - 0.06, tKr = plan.an('Krümel'), tB = plan.an('Ein Berg') - 0.06, tBe = plan.an('Berg'), tI = plan.an('immer');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.1, 1.25, 2.2], [0.0, 0.86, -0.3], 46], [tP, [-0.02, 1.15, 1.85], [0.0, 0.86, -0.3], 46]]],
      [tP, [[tP, [0.1, 1.0, 1.05], [0.03, 0.9, -0.6], 46], [tK, [0.02, 1.0, 0.8], [0.02, 0.91, -0.6], 46]]],
      [tK, [[tK, [0.08, 1.2, 1.35], [0.0, 0.66, -0.3], 46], [tB, [0.0, 1.16, 1.1], [0.0, 0.65, -0.3], 46]]],
      [tB, [[tB, [-0.1, 1.1, 1.6], [0.0, 0.98, -0.4], 46], [S.bis, [-0.05, 1.15, 1.95], [0.0, 1.0, -0.4], 46]]]], t);
    ku.g.visible = s === 0; te.visible = kr.visible = s === 2; tp.visible = be.g.visible = s === 3; te.position.set(0, KT, 0.0); tp.position.set(0, KT, 0.05); be.g.position.set(0, KT, 0.05); be.g.scale.setScalar(0.85); be.zeige(weich(tB - 0.15, tB + 0.95, t)); const fk = klemm((t - tKr + 0.3) / 0.3), hk = t > tKr ? 0.05 * Math.abs(Math.sin((t - tKr) * 12)) * Math.exp(-6 * (t - tKr)) : 0; kr.position.set(0, KT + 0.022 + 0.6 * (1 - fk * fk) + hk, 0.04); o.scene.updateMatrixWorld();
    if (s === 2) p.weg(); else { da(p, s ? 0.02 : 0.34, 0, s === 3 ? -0.72 : PZ); const w = Math.sin(t * 11), pa = [
      { richtung: -0.2, blick: [-0.7, 0.7], gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, hand: { l: h([-0.05 + 0.02 * w, 0.58], 'offen', { ellbogen: -1 }), r: h([0.05 - 0.02 * w, 0.56], 'offen', { ellbogen: 1 }) } },
      { schaut: t > tI - 0.1 ? cam : undefined, blick: [0.2, 0.8], gesicht: F.fies, kopfneig: 0.08 * Math.sin(t * 3), hand: { l: h([-0.2, 0.48], 'faust', { ellbogen: -1 }), r: h([0.25, 0.54 + 0.02 * w], 'faust', { ellbogen: 1 }) }, haelt: { r: H.heber() } },
      {}, { blick: [0.3 * Math.sin(t * 5), 0.8], gesicht: F.froh, stoss: 0.06 * w, hand: { l: h([-0.36, 0.8 + 0.03 * w], 'offen', { ellbogen: 1, zeig: 2.2 }), r: h([0.36, 0.8 - 0.03 * w], 'offen', { ellbogen: -1, zeig: 0.9 }) } }][s]; p.g.position.y = s === 3 ? 0.36 : 0; p.zeige({ haltung: 'steht', ...pa }, cam, t, ''); }
    if (s === 0 || s === 2) { da(k, s ? 0 : -0.34, TH, PZ); const nah = weich(tKr + 0.05, tKr + 0.45, t); k.zeige({ haltung: 'steht', blick: s ? [0, 0.9] : [0.8, 0.5], nick: s ? 0.25 * nah : 0, richtung: s ? 0 : 0.2, gesicht: s ? (t > tKr ? { augen: 'gross', brauen: 'traurig', mund: 'wellig' } : F.ruhig) : { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' }, hand: { l: h([-0.06, 0.4 + (s ? 0 : 0.015 * Math.sin(t * 14))], 'faust', { ellbogen: -1 }), r: h([0.06, 0.4], 'faust', { ellbogen: 1 }) } }, cam, t, ''); } else k.weg();
  } };
} });

// ---------- 3: Omas Regel ----------
const regel = (plan) => ({ id: 'regel', ab: plan.an('Tim weint') - 0.06, bau(R, plan, S) {
  const o = H.raum(R, { bild: false }), cam = new Kamera(46), [p, k] = stell(o, [[PAUL, GP], [TIM, GT]]), [m] = stell(o, [[OMA, 0.92]], { am: false }), be = H.berg(o), te = H.tellerchen(o, 0.2), tp = H.tellerchen(o, 0.26), kr = H.kruemel(o, 0.018);
  const tO = plan.an('Da kommt') - 0.06, tN = plan.an('Neue Regel') - 0.05, tP = plan.an('Paul teilt') - 0.06, tU = plan.an('Und Tim') - 0.06, tA = plan.an('aus');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.12, 1.1, 2.35], [0.02, 0.8, -0.4], 46], [tO, [0.05, 1.05, 2.1], [0.03, 0.8, -0.4], 46]]],
      [tO, [[tO, [0.0, 1.2, 1.25], [0.02, 1.2, -1.05], 46], [tP, [0.0, 1.22, 0.7], [0.02, 1.24, -1.05], 46]]],
      [tP, [[tP, [0.0, 1.25, 2.5], [0.02, 1.05, -0.6], 46], [S.bis, [0.0, 1.2, 2.25], [0.0, 1.05, -0.6], 46]]]], t);
    te.position.set(-0.36, KT, 0.05); kr.position.set(-0.36, KT + 0.022, 0.06); tp.position.set(0.36, KT, 0.03); be.g.position.set(0.36, KT, 0.03); be.g.scale.setScalar(0.62); be.zeige(1); o.scene.updateMatrixWorld();
    const ka = Math.sin(t * 15); if (s === 1) { p.weg(); k.weg(); } else {
      da(p, 0.35, 0.06, PZ); p.zeige({ haltung: 'steht', richtung: s ? -0.3 : -0.1, schaut: s ? undefined : undefined, blick: s ? [-0.9, -0.7] : [-0.2, 0.3], gesicht: s ? { augen: t > tU ? 'weit' : 'offen', brauen: t > tU ? 'traurig' : 'skeptisch', ...kaut(t, 11) } : { augen: 'zu', brauen: 'hoch', mund: ka > 0 ? 'klein' : 'zu' }, nick: 0.06 * ka, hand: { l: h(new V(0.2, KT + 0.04, 0.0), 'faust'), r: h(new V(0.52, KT + 0.04, 0.0), 'faust') }, vorne: H.kruemelmund(1) }, cam, t, 'lr');
      const fr = s && t > tU + 0.25; da(k, -0.36, TH, PZ); k.zeige({ haltung: 'steht', richtung: s ? 0.25 : 0, blick: s ? [0.8, -0.8] : undefined, gesicht: fr ? { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' } : s ? { augen: 'gross', brauen: 'hoch', mund: 'klein' } : { augen: 'gekniffen', brauen: 'traurig', mund: 'schrei' }, traenen: s ? 0 : 1, stoss: s ? (fr ? 0.05 * Math.sin(t * 9) : 0) : 0.07 * Math.sin(t * 17), hand: { l: h(new V(-0.48, KT + 0.03, 0.02), 'faust'), r: h(new V(-0.25, KT + 0.03, 0.02), 'faust') } }, cam, t, 'lr'); }
    if (s === 0) { m.weg(); return; } const re = weich(tO, tO + 0.5, t), fi = weich(tN - 0.15, tN + 0.1, t), zu = weich(tU - 0.05, tU + 0.2, t); da(m, s === 1 ? misch(0.34, 0.02, re) : 0.0, s === 1 ? 0.05 : 0.3, -1.05);
    const H2 = s === 1 ? { l: h([-0.27, 0.78], 'faust', { ellbogen: -1 }), r: h([misch(0.28, 0.42, fi), misch(0.8, 1.2, fi)], fi > 0.4 ? 'finger' : 'faust', { zeig: 1.57, ellbogen: -1 }) } : { l: h(zu > 0.02 ? [misch(-0.28, -0.45, zu), misch(0.8, 1.3, zu)] : [-0.28, 0.8], zu > 0.4 ? 'finger' : 'faust', { zeig: 4.5, ellbogen: 1 }), r: h([misch(0.46, 0.28, zu), misch(1.4, 0.8, zu)], zu < 0.6 ? 'finger' : 'faust', { zeig: -1.35, ellbogen: -1 }) };
    m.zeige({ haltung: 'steht', vorne: H.schuerze, richtung: s === 1 ? -0.5 * (1 - re) : misch(0.25, -0.25, zu), schaut: s === 1 && re > 0.8 ? cam : undefined, blick: s === 2 ? [misch(0.7, -0.7, zu), 0.6] : undefined, hand: H2, gesicht: { augen: 'offen', brauen: 'streng', mund: 'klein', ...(t > tA - 0.1 ? { brauen: 'hoch', mund: 'laecheln' } : {}) }, sprechen: redet(plan, t, tN, S.bis - 0.1) }, cam, t);
  } };
} });

// ---------- 4: Paul hoert auf zu kauen ----------
const stille = (plan) => ({ id: 'stille', ab: plan.an('Paul hört') - 0.07, bau(R, plan, S) {
  const o = H.raum(R, { bild: false }), cam = new Kamera(44), [p] = stell(o, [[PAUL, GP]]), kr = H.kruemel(o, 0.02); const tH = plan.an('hört auf') + 0.2, tF = plan.an('kauen') + 0.02;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[-9, [[S.ab, [0.06, 1.05, 1.0], [0.0, 0.93, -0.6], 44], [S.bis, [0.0, 1.05, 0.68], [0.0, 0.9, -0.6], 44]]]], t, { wackeln: 0.002 });
    const ka = Math.sin(t * 15), st = t > tH; da(p, 0, 0, PZ); o.scene.updateMatrixWorld();
    p.zeige({ haltung: 'steht', schaut: st ? cam : undefined, blick: st ? undefined : [-0.5, -0.4], nick: st ? 0 : 0.06 * ka, hand: { l: h([-0.2, 0.47], 'faust', { ellbogen: -1 }), r: h([0.2, 0.47], 'faust', { ellbogen: 1 }) }, gesicht: st ? { augen: 'weit', brauen: t > tF - 0.2 ? 'traurig' : 'hoch', mund: t > tF - 0.1 ? 'o' : 'klein' } : { augen: 'halb', brauen: 'normal', mund: ka > 0 ? 'klein' : 'zu' }, blinzeln: !st, schweiss: st ? 0.8 : 0, vorne: H.kruemelmund(st ? 0.6 : 1) }, cam, t, '');
    const d = t - tF, m = p.f.kopfpunkt(); kr.visible = d > -0.1; kr.scale.setScalar(1.5); const y0 = m.y - 0.14, y = d < 0 ? y0 : y0 - 2.2 * d * d; kr.position.set(m.x + 0.01, Math.max(KT + 0.02, y), m.z + 0.16 + 0.25 * Math.max(0, d)); kr.rotation.z = 6 * Math.max(0, d);
  } };
} });
export const teil1 = (plan) => [beweis(plan), bergs(plan), regel(plan), stille(plan)];
