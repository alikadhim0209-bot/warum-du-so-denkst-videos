// Folge "kuchenteilen", Teil 2: Lineal, Waage, Lupe, Kirsche, Laser mit Bauhelm, Tim verschwindet
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { effekt } from './effekte.js';
import * as H from './kuchenteilen_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, PAUL, TIM, OMA, PAPA, MAMA, GP, GT, HELM, KT, KW, TX, F, h, da, stell, schnitte, licht, NACHT, ruheP, ruheT, ruheE } from './kuchenteilen_hilfe.js';
import { PZ, TH, kaut } from './kuchenteilen_1.js';

// ---------- 5: gemessen ----------
const messen = (plan) => ({ id: 'messen', ab: plan.an('Ab jetzt') - 0.06, bau(R, plan, S) {
  const o = H.raum(R, { bild: false }), cam = new Kamera(46), [p] = stell(o, [[PAUL, GP]]), ku = H.kuchen(o), ln = H.lineal(o), wa = H.waage(o), ki = H.kirsche(o), sr = H.strahlen(o, [0, 1.05, KW + 0.12], 0xff3b4a, 2.6); ku.g.position.y = KT; wa.g.position.set(0, KT, 0.0);
  const tL = plan.an('Mit dem Lineal') - 0.06, tW = plan.an('Mit der Waage') - 0.06, tU = plan.an('Mit der Lupe') - 0.06, tK = plan.an('Eine Kirsche') - 0.06, tD = plan.an('Drama') - 0.06, tV = plan.an('zu viel');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.15, 1.1, 1.7], [0.0, 0.85, -0.4], 46], [tL, [0.0, 1.05, 1.4], [0.0, 0.86, -0.4], 46]]],
      [tL, [[tL, [0.2, 0.98, 1.05], [0.02, 0.72, -0.1], 46], [tW, [0.08, 0.95, 0.92], [0.0, 0.72, -0.1], 46]]],
      [tW, [[tW, [-0.1, 1.05, 2.15], [0.0, 0.88, -0.1], 46], [tU, [0.0, 1.0, 1.95], [0.0, 0.88, -0.1], 46]]],
      [tU, [[tU, [0.12, 0.98, 1.0], [0.05, 0.88, -0.6], 46], [tK, [0.06, 0.96, 0.72], [0.07, 0.9, -0.6], 46]]],
      [tK, [[tK, [0.0, 1.35, 1.55], [0.0, 0.8, -0.25], 46], [tD, [0.0, 1.3, 1.35], [0.0, 0.81, -0.25], 46]]],
      [tD, [[tD, [0.0, 0.95, 1.2], [0.0, 0.94, -0.6], 46], [S.bis, [0.0, 0.95, 0.95], [0.0, 0.93, -0.6], 46]]]], t, { wackeln: 0.005, schlag: 0.6 * stoss(t, tD, 0.5, 6) });
    sr.visible = s === 5; sr.rotation.z = t; const u = weich(S.ab + 0.25, S.ab + 0.6, t); ku.g.visible = s !== 2 && s !== 5; ku.spalt(s === 4 ? 0.14 : s === 1 ? 0.03 : 0); ln.visible = s < 2; wa.g.visible = s === 2;
    const sl = 0.1 * Math.sin((t - tL) * 6) * Math.exp(-2 * (t - tL)); if (s === 0) { ln.position.set(0.02, KT + 0.3 + 0.35 * (1 - u), -0.25); ln.rotation.set(1.35, 0, 0.06); } else { ln.position.set(sl, KT + 0.13, H.KR + 0.035); ln.rotation.set(1.57, 0, 0); } wa.kipp(0.3 * Math.sin((t - tW) * 5.5) * Math.exp(-1.1 * (t - tW)) + 0.05 * Math.sin(t * 9));
    const hin = Math.sin((t - tK) * 7.5), kx = 0.2 * klemm(hin * 1.6, -1, 1), ky = KT + 0.34 + 0.07 * (1 - Math.abs(klemm(hin * 1.6, -1, 1))); ki.visible = false; o.scene.updateMatrixWorld();
    const P = [
      { blick: [0, 0.7], gesicht: F.streng, neigung: 0, hand: { l: h(ln.localToWorld(new V(-0.22, 0, 0.0)), 'faust', { ellbogen: 1 }), r: h(ln.localToWorld(new V(0.22, 0, 0)), 'faust', { ellbogen: -1 }) } },
      { blick: [sl * 8, 1], gesicht: { augen: 'gross', brauen: 'streng', mund: 'klein' }, hand: { l: h(new V(-0.27 + sl, KT + 0.13, H.KR + 0.05), 'faust', { ellbogen: 1 }), r: h(new V(0.27 + sl, KT + 0.13, H.KR + 0.05), 'faust', { ellbogen: -1 }) }, stoss: -0.25 },
      { blick: [0.9 * Math.sin((t - tW) * 5.5), 0.5], gier: 0.3 * Math.sin((t - tW) * 5.5), gesicht: { augen: 'weit', brauen: 'hoch', mund: 'zaehne' }, hand: { l: h([-0.38, 0.86], 'offen', { ellbogen: 1, zeig: 2.3 }), r: h([0.38, 0.86], 'offen', { ellbogen: -1, zeig: 0.8 }) }, schweiss: 0.8 },
      { blick: [0.3, 0.3], gesicht: { augen: 'gekniffen', brauen: 'skeptisch', mund: 'zaehne' }, vorne: H.lupe(0.2 * Math.sin(t * 6), 0.1), hand: { r: h([0.325, 0.77], 'faust', { ellbogen: 1 }), l: h([-0.22, 0.48], 'faust') } },
      { blick: [hin, 0.8], gier: 0.25 * hin, gesicht: t > tV ? { augen: 'weit', brauen: 'hoch', mund: 'wellig' } : { augen: 'weit', brauen: 'streng', mund: 'klein' }, hand: { r: h(new V(kx, ky, 0.02), 'faust', { ellbogen: -1 }), l: h([-0.2, 0.46], 'faust', { ellbogen: -1 }) }, haelt: { r: H.pinzette() }, schweiss: 0.7 },
      { schaut: cam, gesicht: F.schreck, hand: { l: h([-0.36, 1.0 + 0.03 * Math.sin(t * 30)], 'offen', { ellbogen: 1, zeig: 1.9 }), r: h([0.36, 1.0 - 0.03 * Math.sin(t * 30)], 'offen', { ellbogen: -1, zeig: 1.2 }) }, traenen: 1, stoss: 0.1 * Math.sin(t * 24) }][s];
    da(p, 0, s === 1 ? -0.16 : s === 4 ? 0.05 : s === 2 ? 0.2 : 0, s === 2 ? -0.75 : PZ); p.zeige({ haltung: 'steht', ...P }, cam, t, s === 1 || s === 0 ? 'lr' : s === 4 ? 'r' : '');
  } };
} });

// ---------- 6: Laser, Bauhelm, Kruemel ----------
const helm = (plan) => ({ id: 'helm', ab: plan.an('Dann holt') - 0.06, bau(R, plan, S) {
  const o = H.raum(R, { nacht: 1, bild: false }), cam = new Kamera(46), [p] = stell(o, [[PAUL, GP]], { li: NACHT() }), ku = H.kuchen(o), la = H.laser(o, { y: 1.06 }), li = H.linie(o, la.linse), L = Array.from({ length: 9 }, (_, i) => { const m = H.liste(o, 0.3, 0.4); m.position.set(-0.66 + (i % 5) * 0.33 + 0.02 * Math.sin(i * 7), 1.72 - Math.floor(i / 5) * 0.42 - 0.02 * (i % 3), KW + 0.09 + 0.004 * i); m.rotation.z = 0.09 * Math.sin(i * 4.3); return m; }); const zt = H.liste(o, 0.26, 0.34); ku.g.position.y = KT;
  const RE = H.ding(o, (B) => { const Z = H.rng(4); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const r = 0.013 + 0.005 * Z(); B.geo('farbe', new THREE.IcosahedronGeometry(r, 1), { p: [-0.31 + i * 0.046, KT + r * 0.8, 0.1 + j * 0.062], s: [1.15, 0.9, 1], c: [0xa85a2c, 0xc4733c, 0x8a4524][(i + j) % 3] }); } });
  const tL = plan.an('Laser', 2), tH = plan.an('Und einen Bauhelm') - 0.06, tB = plan.an('Bauhelm') + 0.05, tZ = plan.an('Er zählt') - 0.06, tE = plan.an('Einzeln') - 0.08;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.5, 1.15, 1.5], [0.08, 0.86, -0.3], 46], [tH, [-0.3, 1.1, 1.2], [0.1, 0.86, -0.3], 46]]],
      [tH, [[tH, [0.1, 1.0, 1.1], [0.02, 0.93, -0.6], 46], [tZ, [0.02, 1.0, 0.82], [0.0, 0.93, -0.6], 46]]],
      [tZ, [[tZ, [0.05, 1.4, 1.45], [0.0, 0.86, -0.15], 46], [tE, [-0.04, 1.35, 1.25], [0.0, 0.86, -0.15], 46]]],
      [tE, [[tE, [0.0, 1.05, 1.5], [0.0, 1.05, -0.7], 46], [S.bis, [0.0, 1.05, 1.2], [0.0, 1.03, -0.7], 46]]]], t, { wackeln: 0.005, schlag: 0.35 * stoss(t, tB, 0.4, 7) });
    ku.g.visible = la.g.visible = s === 0; RE.visible = zt.visible = s === 2; L.forEach((m, i) => { m.visible = s === 3; m.userData.male(70 + 11 * i); }); la.g.position.set(0, 0, -0.56); o.scene.updateMatrixWorld(); li.zeige(s ? 0 : weich(tL - 0.1, tL + 0.45, t), t); la.licht.position.set(0, 0.95, 0.35); la.licht.intensity = s === 1 ? 0.3 : s ? 0 : 0.6 * weich(tL - 0.1, tL + 0.1, t);
    const n = Math.floor((t - tZ) * 7), ix = -0.31 + (n % 9) * 0.046, iz = 0.1 + 0.062 * Math.min(3, Math.floor(n / 9)), tip = Math.abs(Math.sin((t - tZ) * 7 * Math.PI)); zt.position.set(0.24, KT + 0.03, 0.16); zt.rotation.set(-Math.PI / 2 + 0.2, 0, -0.12); zt.userData.male(40 + Math.max(0, n));
    const fh = klemm((t - tB + 0.28) / 0.28), nd = t > tB ? Math.exp(-7 * (t - tB)) : 0, P = [
      { richtung: -0.25, blick: [-0.8, 0.5], gesicht: t > tL ? F.irre : F.streng, hand: { l: h(la.knopf().add(new V(0.07, 0, 0.04)), 'faust', { ellbogen: 1 }), r: h([0.18, 0.5], 'faust') } },
      { schaut: cam, hut: fh > 0 ? HELM : null, hutversatz: [0, -2.4 * (1 - fh * fh), 0], gesicht: t > tB ? { augen: nd > 0.5 ? 'gekniffen' : 'weit', brauen: nd > 0.5 ? 'hoch' : 'wuetend', mund: 'grinsen' } : { augen: 'halb', brauen: 'hoch', mund: 'laecheln' }, stoss: -0.35 * nd, hand: { l: h([-0.21, 0.48], 'faust', { ellbogen: -1 }), r: h([0.21, 0.48], 'faust', { ellbogen: 1 }) } },
      { hut: HELM, blick: [klemm(ix * 3, -1, 1), 1], gier: ix * 0.9, nick: 0.15, gesicht: { augen: 'weit', brauen: 'streng', mund: n % 2 ? 'klein' : 'offen' }, sprechen: 0.4 * tip, hand: { l: h(new V(ix, KT + 0.05 + 0.04 * tip, iz + 0.01), 'finger', { ellbogen: 1, zeig: -1.5 }), r: h(new V(0.26 + 0.02 * Math.sin(t * 20), KT + 0.07, 0.18), 'faust', { ellbogen: -1 }) }, haelt: { r: 'stift' } },
      { hut: HELM, schaut: cam, gesicht: F.irre, kopfneig: 0.12 * Math.sin(t * 5), stoss: 0.05 * Math.sin(t * 19), hand: { l: h([-0.34, 0.82], 'offen', { ellbogen: 1, zeig: 2.1 }), r: h([0.34, 0.82 + 0.02 * Math.sin(t * 20)], 'finger', { ellbogen: -1, zeig: 1.57 }) } }][s];
    da(p, s === 0 ? 0.33 : 0, s === 3 ? 0.06 : 0, s === 2 ? -0.45 : PZ); p.zeige({ haltung: 'steht', ...P }, cam, t, s === 2 ? 'lr' : '');
  } };
} });

// ---------- 7: Tim wartet und verschwindet ----------
const tim = (plan) => ({ id: 'tim', ab: plan.an('Und Tim', 2) - 0.07, bau(R, plan, S) {
  const o = H.raum(R, { tisch: false, kammer: true }), cam = new Kamera(46), [k] = stell(o, [[TIM, GT]], { am: false }), st = H.stuhl(o), sx = 0.5, sz = -1.0; st.position.set(sx, 0, sz);
  const tV = plan.an('Und verschwindet') - 0.06, tG = plan.an('verschwindet') - 0.1, tW = plan.an('Und wartet') - 0.05;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.35, 0.95, 0.75], [sx, 0.78, sz], 46], [tV, [0.42, 0.92, 0.55], [sx, 0.78, sz], 46]]],
      [tV, [[tV, [0.8, 1.05, 1.5], [0.86, 0.82, -1.3], 46], [tV + 0.65, [0.95, 1.04, 1.5], [1.06, 0.82, -1.3], 46], [tW, [1.0, 1.02, 1.2], [1.12, 0.82, -1.4], 46]]],
      [tW, [[tW, [0.52, 0.9, 0.25], [sx, 0.86, sz], 46], [S.bis, [0.5, 0.9, 0.0], [sx, 0.88, sz], 46]]]], t);
    const u = klemm((t - tG) / (tW - tG - 0.12)), b = 0.045 * Math.sin(t * 5.5); o.tuer(s === 1 ? weich(0.12, 0.4, u) * (1 - 0.75 * weich(0.86, 1, u)) : 0.1); o.scene.updateMatrixWorld();
    if (s !== 1 || t < tG) { da(k, sx, 0.1, sz + 0.12); k.zeige({ haltung: 'sitzt', sitzhoehe: 0.38, schaut: s === 2 && t > tW + 0.45 ? cam : undefined, blick: s === 2 ? [0.7, -0.5] : [0.6 * Math.sin(t * 2.3), -0.3], richtung: 0, fuss: { l: [-0.09 + b, 0.1 + Math.abs(b)], r: [0.09 + b, 0.1 - b * 0.5] }, kopfneig: 0.1 * Math.sin(t * 2.75), gesicht: s === 2 ? { augen: t > tW + 0.45 ? 'halb' : 'offen', brauen: 'hoch', mund: 'laecheln' } : F.ruhig, hand: { l: h([-0.14, 0.34], 'faust'), r: h([0.14, 0.34], 'faust') }, vorne: s === 2 ? H.sahne({ nase: 0 }) : undefined }, cam, t); return; }
    const hi = weich(0.38, 1, u), x = misch(sx + 0.12, TX + 0.08, weich(0, 0.72, u)), z = misch(sz + 0.25, KW - 0.75, hi); da(k, x, 0, z); k.zeige({ haltung: 'geht', richtung: misch(0.9, 0.5, hi), hinten: u > 0.42, laufphase: u * 3.2, gesicht: F.fies }, cam, t);
  } };
} });
export const teil2 = (plan) => [messen(plan), helm(plan), tim(plan)];
