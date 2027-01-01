// Folge "schwester", Teil 2: Oma prueft die Ware, der Eisturm, drei vier fuenf Uhr, das leere Bett
import { Kamera } from './folge.js';
import { effekt } from './effekte.js';
import * as H from './schwester_hilfe.js';
import { V, THREE, h, F, klemm, weich, stoss, misch, feder, schnitte, licht, leute, welt, TH, KT } from './schwester_hilfe.js';
import { zwinker } from './schwester_1.js';

// ---------- 4: Oma prueft ----------
const pruef = (plan) => ({ id: 'pruef', ab: plan.an('Oma prüft') - 0.06, bau(R, plan, S) {
  const o = H.garten(R, 'tag'), cam = new Kamera(46), { M, E, O } = leute(o, licht(o)), ti = H.flohtisch(o), ta = H.tasche(o), lu = H.lupe(o, 0.12), mu = H.muenze(o, '2€', 0.05), sc = H.pappe(o, 0.3, 0.24, [['2 €', 0.5, 0.74, H.ROT]]);
  const tO = plan.an('Sie guckt') - 0.06, tOh = plan.an('Ohren'), tZ = plan.an('Sie prüft') - 0.06, tZa = plan.an('Zähne'), tN = plan.an('Nehm') - 0.05, tI = plan.an('ich', 1), tE = plan.an('Zwei Euro', 3), tL = plan.an('Euro', 3) + 0.05, gl = effekt.glanz({ ort: [-0.07, 0.95, 0.5], t0: tZa + 0.02, dauer: 0.55, groesse: 0.055 }); o.add(gl.g);
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.15, 1.2, 3.5], [0.1, 0.93, 0], 46], [tO, [0.12, 1.18, 3.2], [0.1, 0.94, 0], 46]]],
      [tO, [[tO, [0.1, 1.12, 2.05], [0.11, 1.0, 0.1], 46], [tZ, [0.12, 1.1, 1.8], [0.11, 1.02, 0.1], 46]]],
      [tZ, [[tZ, [0.0, 0.95, 1.55], [-0.04, 0.88, 0.3], 46], [tN, [-0.03, 0.94, 1.2], [-0.05, 0.9, 0.3], 46]]],
      [tN, [[tN, [0.0, 1.15, 3.95], [-0.04, 0.9, 0], 46], [tE, [-0.05, 1.13, 3.75], [-0.05, 0.9, 0], 46], [S.bis, [-0.08, 1.12, 3.35], [-0.08, 0.93, 0], 46]]]], t);
    ta.position.set(0.37, TH, 0.1); ta.visible = s !== 2; gl.zeige(t, cam); sc.g.visible = s !== 1; sc.g.position.set(-0.4, TH + 0.13, 0.12); sc.g.rotation.x = -0.12; o.scene.updateMatrixWorld(); const ke = s === 1 ? 0.14 : 0.06;
    // Emma kichert und haelt still
    E.da(-0.1, TH - 0.3, 0.3).zeige({ haltung: 'sitzt', sitzhoehe: 0.32, richtung: s === 0 ? 0.1 : 0, schaut: s === 2 || s === 3 ? cam : undefined, blick: s < 2 ? [0.8, -0.1] : undefined, kopfneig: s === 1 ? -0.16 + 0.02 * Math.sin(t * 16) : ke * Math.sin(t * 4), hand: { l: h([-0.17, 0.38], 'faust'), r: h([0.17, 0.38], 'faust') }, gesicht: s === 1 ? { augen: t % 1 < 0.6 ? 'zu' : 'strahlend', brauen: 'hoch', mund: 'grinsen' } : s === 2 ? { augen: 'strahlend', brauen: 'hoch', mund: 'zaehne' } : F.froh, stoss: 0.04 * Math.sin(t * (s === 1 ? 18 : 5)) }, cam, t);
    lu.g.visible = s < 2; const bl = Math.sin(t * 3); lu.auge({ auf: (t % 1.3) > 1.18 ? 0.15 : 1, x: Math.round(8 * 0.1 * Math.sin(t * 5)) / 80 - 0.07 });
    if (s === 0) { lu.g.position.set(0.25, 1.02 + 0.03 * bl, 0.34); lu.g.rotation.z = 0.5; O.da(0.55, -0.04, 0.05).zeige({ haltung: 'steht', richtung: -0.35, neigung: -0.16, schaut: E.g.position.clone().add(new V(0, 0.7, 0)), hand: { l: h(lu.griff(), 'faust', { ellbogen: 1 }), r: h(O.R(0.3, 0.86), 'faust') }, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'klein' }, kopfneig: -0.05 + 0.04 * bl }, cam, t, 'l'); }
    else if (s === 1) { O.da(0.42, -0.2, 0.0).zeige({ haltung: 'steht', richtung: -0.25, neigung: -0.1, schaut: E.g.position.clone().add(new V(0, 0.75, 0)), hand: { l: h(new V(0.3, 0.86, 0.35), 'faust', { ellbogen: 1 }), r: h(O.R(0.3, 0.9), 'faust') }, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'o' } }, cam, t, ''); const k = O.f.kopfpunkt(); lu.g.position.set(k.x - 0.1 + 0.015 * bl, k.y + 0.0, 0.42); lu.g.rotation.z = -0.25; lu.g.scale.setScalar(1.15); O.zeige({ haltung: 'steht', richtung: -0.25, neigung: -0.1, schaut: E.g.position.clone().add(new V(0, 0.75, 0)), hand: { l: h(lu.griff(), 'faust', { ellbogen: 1 }), r: h(O.R(0.3, 0.9), 'faust') }, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'o' } }, cam, t, ''); }
    else if (s === 2) { const tp = Math.max(0, Math.sin((t - tZ) * 13)); O.da(0.5, -0.1, 0.0).zeige({ haltung: 'steht', richtung: -0.3, schaut: E.g.position.clone().add(new V(0, 0.68, 0)), hand: { l: h(new V(0.19 - 0.02 * tp, 0.83, 0.42), 'finger', { ellbogen: 1, zeig: 2.9 }), r: h(O.R(0.3, 0.86), 'faust') }, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'klein' } }, cam, t, 'l'); }
    else { const u = klemm((t - tE + 0.05) / (tL - tE + 0.05)), ja = weich(tI - 0.12, tI + 0.06, t) * (1 - weich(tE - 0.25, tE - 0.08, t)), a = new V(0.42, 0.98, 0.42), b = new V(-0.355, 0.84, 0.62), da = t > tL; mu.position.lerpVectors(a, b, u); mu.position.y += 0.42 * 4 * u * (1 - u) + (da ? 0.02 : 0); mu.rotation.set(u < 1 ? u * 16 : 0, 0, 0); mu.scale.setScalar(1.45); sc.g.visible = false; O.da(0.5, 0, 0.0).zeige({ haltung: 'steht', richtung: -0.12, schaut: t < tE - 0.1 ? cam : mu.position, nick: 0.12 * Math.max(0, Math.sin((t - tN) * 9)) * (t < tE ? 1 : 0), hand: { l: h(ja > 0.5 ? O.R(-0.3, 1.14) : u > 0.3 ? new V(0.3, 0.98, 0.1) : a, ja > 0.5 ? 'daumen' : 'faust', { ellbogen: ja > 0.5 ? -1 : 1, ...(ja > 0.5 ? { zeig: 1.57 } : {}) }), r: h(O.R(0.3, 0.86), 'faust') }, gesicht: t < tE ? { ...F.froh, ...zwinker(t, tI + 0.15, 0.35) } : F.froh }, cam, t, 'l');
      M.da(-0.6, 0, 0.12).zeige({ haltung: 'steht', richtung: 0.25, schaut: da && t > tL + 0.25 ? cam : mu.position, hand: { r: h(b.clone().add(new V(0, -0.1 - 0.03 * stoss(t, tL, 0.3, 4), 0)), 'schale', { ellbogen: 1 }), l: h(M.R(-0.27, 0.9), 'faust') }, gesicht: da ? { augen: 'dollar', brauen: 'hoch', mund: 'grinsen' } : F.staunt, versatz: [0, da ? 0.05 * Math.abs(Math.sin((t - tL) * 9)) : 0] }, cam, t); }
    mu.visible = s === 3 && t > tE - 0.3; if (s < 2) M.weg(); if (s === 2) M.weg();
  });
} });

// ---------- 5: der Eisturm ----------
const eis = (plan) => ({ id: 'eis', ab: plan.an('Max kauft') - 0.06, bau(R, plan, S) {
  const o = H.garten(R, 'tag'), cam = new Kamera(46), { M } = leute(o, licht(o), 'M'), ei = H.eisturm(o, 10), t0 = S.ab, tR = plan.an('riesiges'), tE = plan.an('Endlich') - 0.06, X = 2.6, br = effekt.glanz({ ort: [X + 0.28, 2.2, 0.2], t0: plan.an('Eis') + 0.1, dauer: 0.5, groesse: 0.22 }); o.add(br.g);
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[t0, [X + 0.05, 0.95, 2.0], [X + 0.03, 0.82, 0], 46], [tR, [X + 0.07, 1.0, 2.3], [X + 0.05, 1.0, 0], 46], [plan.an('Eis') + 0.1, [X + 0.05, 1.1, 3.3], [X + 0.05, 1.22, 0], 46], [tE, [X + 0.05, 1.1, 3.35], [X + 0.05, 1.22, 0], 46]]],
      [tE, [[tE, [X - 0.1, 1.0, 1.95], [X + 0.02, 0.96, 0], 46], [S.bis, [X - 0.03, 1.0, 1.65], [X + 0.02, 0.97, 0], 46]]]], t); br.zeige(t, cam);
    const hd = new V(X + 0.27, 0.66, 0.2), le = Math.sin(t * 6); ei.g.position.copy(hd); ei.g.rotation.z = 0.015 * Math.sin(t * 2.3); ei.zeige((i) => klemm((t - (t0 - 0.35 + i * 0.145)) / 0.16), t); o.scene.updateMatrixWorld(); const oben = hd.clone().add(new V(0, misch(0.5, 1.6, weich(t0, t0 + 1.3, t)), 0));
    M.da(X - 0.05, 0, 0.1).zeige(s ? { haltung: 'steht', richtung: 0.25, gier: 0.55, kopfneig: 0.1 + 0.03 * le, hand: { r: h(hd.clone().add(new V(0, -0.04, 0.1)), 'faust', { ellbogen: -1 }), l: h(M.R(-0.28, 0.86), 'faust') }, gesicht: { augen: 'zu', brauen: 'hoch', mund: le > 0 ? 'offen' : 'laecheln' } } : { haltung: 'steht', richtung: 0.1, schaut: oben, hand: { r: h(hd.clone().add(new V(0, -0.04, 0.1)), 'faust', { ellbogen: -1 }), l: h(M.R(-0.42, 1.2), 'offen', { ellbogen: 1 }) }, gesicht: F.staunt, stoss: -0.05 * Math.abs(le) }, cam, t, 'r');
  });
} });

// ---------- 6: drei, vier, fuenf Uhr ----------
const T3 = (p) => p.an('drei'), T4 = (p) => p.an('vier'), T5 = (p) => p.an('fünf');
const allein = (plan) => ({ id: 'allein', ab: plan.an('Um drei') - 0.06, ueber: (x, t) => { H.uhr(x, t, [T3(plan), plan.an('Um vier') - 0.02], 3); H.uhr(x, t, [T4(plan), plan.an('Keiner') - 0.05], 4); H.uhr(x, t, [T5(plan), plan.an('Dem') - 0.05], 5); }, bau(R, plan, S) {
  const o = H.zimmer(R), cam = new Kamera(46), { M } = leute(o, licht(o), 'M'), tu = H.klotzturm(o, 8, 0.15), fi = H.goldfisch(o, 0.34) , ei = H.ding(o, (B) => { B.rohr('farbe', 0.018, 0.085, 0.24, [0, 0.02, 0], { c: 0xe0a04a, n: 28 }); H.k3(B, 0.1, [0, 0.17, 0], 0xff8ab8, [1, 0.9, 1]); }); o.hocker.visible = false;
  const sack = H.ding(o, (B) => { H.k3(B, 0.42, [0, 0.2, -0.1], 0x12a0b0, [1.25, 0.8, 0.9]); H.k3(B, 0.3, [0, 0.45, -0.28], 0x12a0b0, [1.2, 1.1, 0.7]); });
  const kiss = H.ding(o, (B) => { B.geo('farbe', H.rund(0.4, 0.12, 0.36, 0.05), { p: [0, 0.06, 0], c: 0xff2f86 }); }); H.ding; const sl = new THREE.Group(); o.add(sl);
  const t4 = plan.an('Um vier') - 0.06, tF = plan.an('fällt') - 0.38, tK = plan.an('Keiner') - 0.05, t5 = plan.an('Um fünf') - 0.06, tD = plan.an('Dem Goldfisch') - 0.06, tB = plan.an('Goldfisch') + 0.32;
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.1, 1.0, 2.15], [0.0, 0.72, -0.5], 46], [t4, [0.02, 0.95, 1.75], [0.0, 0.72, -0.5], 46]]],
      [t4, [[t4, [0.26, 0.95, 3.3], [0.26, 0.78, -0.4], 46], [tK, [0.3, 0.9, 3.05], [0.3, 0.74, -0.4], 46]]],
      [tK, [[tK, [0.0, 0.85, 1.6], [0.04, 0.72, -0.4], 46], [t5, [-0.05, 0.86, 1.25], [0.0, 0.76, -0.4], 46]]],
      [t5, [[t5, [0.1, 1.15, 2.0], [0.03, 0.9, -0.3], 46], [tD, [0.05, 1.1, 1.65], [0.03, 0.9, -0.3], 46]]],
      [tD, [[tD, [0.05, 0.9, 1.35], [0.0, 0.76, 0.0], 42], [S.bis, [0.02, 0.88, 1.1], [0.0, 0.75, 0.0], 42]]]], t);
    sack.visible = s === 0; ei.visible = s === 0; o.tisch.visible = s > 2; fi.g.visible = s > 2; kiss.visible = s === 1 || s === 2; kiss.position.set(0.52, 0, -0.75); const le = Math.sin(t * 5);
    if (s === 0) { sack.position.set(0, 0, -0.55); ei.position.set(0.3, 0.52, -0.1); ei.rotation.z = -0.1; } o.scene.updateMatrixWorld();
    if (s === 1 || s === 2) tu.zeige(0.2, -0.2, t, tF, s === 1 ? 8 : 8); else tu.K.forEach((q) => { q.visible = false; });
    if (s === 0) { M.da(0, 0.14, -0.25).zeige({ haltung: 'sitztboden', richtung: 0.05, neigung: 0.04 * le * 0.3, kopfneig: 0.08, hand: { r: h(new V(0.3, 0.48, -0.06), 'faust', { ellbogen: -1 }), l: h(M.R(-0.36, 0.3), 'offen', { ellbogen: 1 }) }, gesicht: le > 0 ? F.selig : { augen: 'zu', brauen: 'hoch', mund: 'grinsen' }, stoss: 0.04 * Math.sin(t * 2.5) }, cam, t, 'r'); return; }
    if (s === 1) { const u = weich(tF + 0.25, tF + 0.55, t), v = weich(tF + 0.05, tF + 0.2, t); M.da(-0.24, 0, -0.35).zeige({ haltung: 'steht', richtung: 0.15, schaut: new V(0.2, misch(1.2, 0.3, u), -0.2), hand: { r: h(new V(misch(0.1, 0.1, v), misch(1.14, 0.72, v), -0.1), 'offen', { ellbogen: -1 }), l: h(M.R(-0.36, misch(0.9, 1.15, v)), 'offen', { ellbogen: 1 }) }, gesicht: v > 0.5 ? F.staunt : F.froh, stoss: 0.1 * stoss(t, tF + 0.6, 0.4, 5) }, cam, t); return; }
    if (s === 2) { const u = weich(tK + 0.3, tK + 0.5, t); M.da(-0.05, 0, -0.5).zeige({ haltung: 'steht', richtung: 0.1, gier: 0.45 * u, blick: [0.9 * u, 0.3 * u], hand: { l: h(M.R(-0.27, 0.86), 'faust'), r: h(M.R(misch(0.5, 0.34, u), misch(1.0, 0.8, u)), 'offen') }, gesicht: u > 0.5 ? { augen: 'offen', brauen: 'traurig', mund: 'klein' } : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, stoss: -0.1 * u }, cam, t); return; }
    const la = Math.sin(t * 9), li = Math.max(0, 1 - Math.abs(t - tB) / 0.11), li2 = Math.max(0, 1 - Math.abs(t - tB - 0.42) / 0.1); fi.g.position.set(s === 3 ? 0.22 : 0, KT + 0.158, s === 3 ? 0.0 : 0.05); fi.zeige(t, { lid: Math.min(1, Math.max(li, li2) * 1.6), x: s === 4 ? 0.01 * Math.sin(t) : -0.03, bx: s === 3 ? -0.8 : 0 });
    if (s === 3) M.da(-0.14, 0, -0.62).zeige({ haltung: 'steht', richtung: 0.2, schaut: fi.g.position.clone().add(new V(0.1, 0.25, 0.1)), hand: { l: h(M.R(-0.5, 1.02 + 0.1 * la), 'offen', { ellbogen: 1 }), r: h(new V(0.04, 0.72 + 0.05 * la, -0.3), 'offen', { ellbogen: -1 }) }, gesicht: F.froh, sprechen: 0.4 + 0.5 * Math.abs(la), stoss: 0.04 * la }, cam, t);
    else M.da(-0.02, 0.03, -0.75).zeige({ haltung: 'steht', schaut: fi.g.position, hand: { l: h(M.R(-0.3, 0.8), 'faust'), r: h(M.R(0.3, 0.8), 'faust') }, gesicht: t > tB ? { augen: 'offen', brauen: 'traurig', mund: 'wellig' } : F.froh }, cam, t);
  });
} });

// ---------- 7: das leere Bett ----------
const leer = (plan) => ({ id: 'leer', ab: plan.an('Abends') - 0.08, bau(R, plan, S) {
  const o = H.zimmer(R, { abend: 2 }), cam = new Kamera(46), { P } = leute(o, licht(o, '#c6cdf6', '#a8c0ff'), 'P'), be = H.bett(o), hu = H.hund(o), no = H.noten(o, 2), tU = plan.an('Und singt') - 0.08; o.tisch.visible = o.hocker.visible = false; be.position.set(0.1, 0, -1.72); const na = H.malflaeche(0.8, 0.24, (c, w, hh) => { H.kinder(c, 'EMMA', w / 2, hh / 2, hh * 0.78, { f: '#ff5aa0' }); }, { durch: true, leucht: 0.5 }); na.userData.male(1); na.userData.kind = 'noink'; na.position.set(0.5, 1.5, H.ZW + 0.04); o.add(na); const nl = new THREE.PointLight(0xffd08a, 1.6, 3, 1.5); nl.position.set(0.75, 0.9, -1.5); o.add(nl);
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.28, 1.25, 1.95], [0.0, 0.82, -1.1], 46], [tU, [-0.2, 1.2, 1.5], [0.0, 0.84, -1.1], 46]]],
      [tU, [[tU, [0.2, 0.95, 0.75], [0.02, 0.9, -0.9], 46], [S.bis, [0.12, 0.95, 0.5], [0.02, 0.9, -0.9], 46]]]], t, { wackeln: 0.003 }); const w = Math.sin(t * 2.2);
    const k = s ? new V(0.04, 0.5, -0.72) : new V(-0.24, 0.4, -0.7); hu.position.copy(k); hu.rotation.z = 0.06 * w; hu.scale.setScalar(s ? 0.85 : 0.8); hu.visible = true; if (!s) { hu.position.set(0.42, 0.47, -1.62); hu.rotation.y = -0.3; } else hu.rotation.y = 0; o.scene.updateMatrixWorld(); no.zeige(t, tU + 0.35, [[0.42, 1.0, -1.6], [-0.4, 1.0, -1.6]], cam);
    P.da(s ? 0.02 : -0.28, 0, s ? -0.9 : -1.0).zeige(s ? { haltung: 'steht', richtung: 0, blick: [0.1, 0.6], kopfneig: 0.07 + 0.04 * w, hand: { l: h(new V(-0.06, 0.6, -0.62), 'faust', { ellbogen: -1 }), r: h(new V(0.14, 0.6, -0.62), 'faust', { ellbogen: 1 }) }, gesicht: { augen: t > tU + 0.7 ? 'muede' : 'offen', brauen: 'traurig', mund: 'klein' }, sprechen: 0.22 + 0.16 * Math.sin(t * 5) } : { haltung: 'steht', hinten: true, hand: { l: h(P.R(-0.24, 0.66), 'faust', { ellbogen: -1 }), r: h(P.R(0.24, 0.66), 'faust', { ellbogen: 1 }) }, richtung: 0.35, gier: 0.5, nick: 0.08, kopfneig: 0.05 + 0.02 * w, stoss: -0.05 }, cam, t, s ? 'lr' : '');
  });
} });
export const teil2 = (plan) => [pruef, eis, allein, leer].map((f) => f(plan));
