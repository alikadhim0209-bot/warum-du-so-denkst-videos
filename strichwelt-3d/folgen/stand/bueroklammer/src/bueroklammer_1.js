// Folge "bueroklammer", Teil 1: die Maklerin lacht, die ersten drei Tausche, alle lachen und alle tauschen
import { Kamera } from './folge.js';
import { Figur, redet } from './figur.js';
import * as H from './bueroklammer_hilfe.js';
import { V, THREE, HELD, MAKLERIN, ANGLERIN, TOEPFER, CAMPER, PASSANTEN, HX, MX, FZ, klemm, weich, stoss, misch, schnitte, licht, lacht, atmen, setze, an, tauschzug } from './bueroklammer_hilfe.js';
export const ERNST = { augen: 'offen', brauen: 'normal', mund: 'klein' };
// erstes und letztes Bild: dieselbe Kamera
export const ANFANG = (a, b) => [[a, [1.27, 1.25, FZ - 4.3], [1.27, 1.42, FZ], 46], [b, [1.27, 1.27, FZ - 3.95], [1.27, 1.4, FZ], 46]];

const haus = (plan) => ({ id: 'haus', ab: 0, ueber: H.haken(plan.an('Mit') - 0.12), bau(R, plan, S) {
  const o = H.hausort(R), li = licht(o), cam = new Kamera(46), er = new Figur(HELD, { licht: li }), sie = new Figur(MAKLERIN, { licht: li }), k = H.klammer(0.36), hu = H.hund(o.W); o.scene.add(er.g, sie.g, k, hu.g);
  const tM = plan.an('Mit') - 0.06, tD = plan.an('Die Maklerin') - 0.05, tL = plan.an('lacht') - 0.12, tH = plan.an('dass') - 0.05, tU = plan.an('umfällt') - 0.02;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, ANFANG(0, tM)],
      [tM, [[tM, [1.02, 1.22, FZ - 1.75], [1.66, 1.3, FZ - 0.1], 42], [tD, [1.2, 1.22, FZ - 1.5], [1.64, 1.32, FZ - 0.1], 40]]],
      [tD, [[tD, [1.95, 1.3, FZ - 2.3], [0.45, 1.27, FZ], 42], [tH, [2.1, 1.28, FZ - 2.7], [0.4, 1.2, FZ], 42]]],
      [tH, [[tH, [0.85, 0.75, FZ - 3.5], [0.5, 0.5, FZ - 1.2], 40], [S.bis, [0.75, 0.95, FZ - 3.15], [0.58, 0.24, FZ - 1.2], 40]]]], t, { wackeln: 0.006, schlag: 0.5 * stoss(t, tU + 0.24, 0.4, 7) });
    const nah = i === 1, vor = weich(0, 0.35, t), P = nah ? new V(1.5 - 0.03 * Math.sin(t * 2), 1.27 + 0.012 * Math.sin(t * 5), FZ - 0.2) : new V(1.42 - 0.1 * vor + 0.015 * Math.sin(t * 3), 1.16 + 0.015 * Math.sin(t * 4.3), FZ - 0.16);
    setze(k, an(P, 0, 0.1), [0, PI + 0.35 * Math.sin(t * 2.4), 0.08 * Math.sin(t * 3)]);
    er.g.position.set(HX, 0.04, FZ); sie.g.position.set(MX, 0.04, FZ);
    er.zeige({ haltung: 'steht', richtung: 0.45, schaut: nah ? cam : t < 1.1 ? sie.g : cam, hand: { r: { ziel: P, vor: true, form: 'finger', ellbogen: 1 } }, gesicht: i === 2 ? ERNST : { augen: 'offen', brauen: nah ? 'hoch' : 'normal', mund: nah ? 'laecheln' : 'klein' }, ...atmen(t), stoss: 0.18 * stoss(t, 0.05, 0.5, 3) }, cam, t);
    const la = weich(tL, tL + 0.12, t), L = lacht(t, 1, 1.2); sie.zeige(la > 0.5 ? { haltung: i === 3 ? 'inhueften' : 'steht', richtung: -0.3, ...L, arme: undefined, hand: i === 3 ? undefined : { l: { ziel: [-0.02, 0.86], vor: true, form: 'offen' }, r: { ziel: [0.34, 1.62 + 0.03 * Math.sin(t * 19)], form: 'offen' } } } : { haltung: 'verschraenkt', richtung: -0.45, schaut: t < 0.8 ? k : t < 1.6 ? er.g : k, gesicht: i === 2 ? { augen: 'gross', brauen: 'hoch', mund: 'wellig' } : { augen: t < 0.7 ? 'offen' : 'weit', brauen: 'hoch', mund: 'klein' }, ...atmen(t, 2), kopfneig: 0.12 * weich(0.5, 1, t), stoss: i === 2 ? 0.1 * Math.sin(t * 25) : 0 }, cam, t);
    const ki = t < tU ? 0 : klemm(1 - Math.exp(-(t - tU) * 9) * Math.cos((t - tU) * 13)); hu.g.position.set(i === 3 ? 0.3 : i ? 0.1 : 0.6, 0.06 + 0.3 * ki, FZ - (i === 3 ? 1.2 : i ? 0.5 : 0.95)); hu.g.rotation.y = i === 3 ? 0.75 - 0.4 * ki : 0.45; hu.zeige(t, { lacht: weich(tH - 0.25, tH + 0.1, t) * 1.0, kippt: ki, blickt: i < 3 ? 0.35 * Math.sin(t * 1.3) : 0, neig: 0 });
    o.schild.zeige(0, t); o.zeige(t, cam);
  } };
} });

const steg = (plan) => ({ id: 'steg', ab: plan.an('Also') - 0.06, rein: { art: 'reiss', dauer: 0.22 }, bau(R, plan, S) {
  const o = H.steg(R), h = o.H, li = licht(o), cam = new Kamera(46), er = new Figur(HELD, { licht: li }), sie = new Figur(ANGLERIN, { licht: li }), k = H.klammer(0.36), f = H.fischstift(o.W); f.g.scale.setScalar(1.7); o.scene.add(er.g, sie.g, k, f.g);
  const tB = plan.an('Büroklammer', 2) - 0.06, tT = plan.an('Stift') + 0.02, tF = plan.an('der aussieht') - 0.06, z = 0.1;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const weg = 1.5 * (t - S.ab), gz = 3.6 - weg, i = schnitte(cam, [[S.ab, [[S.ab, [4.5, 1.5, gz - 0.25], [0, 1.42, gz - 0.2], 46], [tB, [4.3, 1.5, 3.6 - 1.5 * (tB - S.ab) - 0.25], [0, 1.42, 3.6 - 1.5 * (tB - S.ab) - 0.2], 46]]],
      [tB, [[tB, [0.25, h + 1.3, z + 4.35], [0, h + 1.2, z], 45], [tF, [0.05, h + 1.28, z + 3.75], [0, h + 1.2, z], 45]]],
      [tF, [[tF, [-0.1, h + 1.3, z + 2.15], [-0.3, h + 1.24, z + 0.1], 45], [S.bis, [-0.3, h + 1.32, z + 1.85], [-0.3, h + 1.24, z + 0.1], 45]]]], t);
    if (i === 0) cam.stelle([[0, [4.4, 1.5, gz - 0.25], [0, 1.42, gz - 0.2], 46]], t, { wackeln: 0.008 });
    if (i === 0) { er.g.position.set(0, h, gz); const P = new V(0.1, h + 1.28 + 0.03 * Math.sin(t * 9), gz - 0.5); setze(k, an(P, 0.03, 0.12), [0, PI / 2 + 0.3 * Math.sin(t * 4), 0]); er.zeige({ haltung: 'geht', nach: [0, 0, gz - 5], laufphase: weg / 0.96, hand: { r: { ziel: P, vor: true, form: 'finger' } }, gesicht: { augen: 'offen', brauen: 'frech', mund: 'laecheln' } }, cam, t); sie.zeige({ sichtbar: false }, cam, t); sie.g.position.set(0.66, h, -2.6); f.g.visible = false; }
    else { const Zg = tauschzug(t, tT, { A: [-0.24, h + 1.1, z + 0.14], B: [0.26, h + 1.08, z + 0.14], m: [0.0, h + 1.16, z + 0.16] }), hoch = weich(tF - 0.05, tF + 0.35, t), q = 0.03 * Math.sin(t * 6); f.g.visible = true; f.g.scale.setScalar(1.7 - 0.3 * hoch);
      setze(k, an(Zg.p1, 0, 0.1), [0, 0.25 * Math.sin(t * 3), 0]); const pf = an(Zg.p2, 0.05 * hoch, 0.06 * hoch + q * 0.5), hf = an(Zg.hA, t > tT ? 0.05 * hoch - 0.1 : 0, t > tT ? 0.1 * hoch + q * 0.5 - 0.06 : 0); setze(f.g, an(pf, 0, 0.02), [0, -0.3 + 0.5 * Math.sin(t * 3.1) * hoch, 0.12 * Math.sin(t * 8) * hoch]);
      er.g.position.set(-0.68, h, z); sie.g.position.set(0.68, h, z); er.zeige({ haltung: 'steht', richtung: 0.45 * (1 - hoch * 0.6), schaut: f.g, hand: { r: { ziel: hf, vor: true, form: 'faust' } }, gesicht: t < tT ? { augen: 'offen', brauen: 'hoch', mund: 'laecheln' } : { augen: i === 2 && t > tF + 0.9 ? 'strahlend' : 'weit', brauen: 'hoch', mund: i === 2 ? 'o' : 'offen' }, ...atmen(t) }, cam, t);
      sie.zeige({ haltung: 'steht', richtung: -0.45, schaut: t < tT ? er.g : k, hand: { l: { ziel: an(Zg.hB, 0.02, 0), vor: true, form: 'faust' } }, gesicht: 'freude', ...atmen(t, 2), kopfneig: 0.08 * Math.sin(t * 3) }, cam, t); }
    f.zeige(t, 1); o.zeige(t, cam);
  } };
} });

const werk = (plan) => ({ id: 'werkstatt', ab: plan.an('Fisch', 2) - 0.1, rein: { art: 'reiss', dauer: 0.2 }, bau(R, plan, S) {
  const o = H.werkstatt(R), li = licht(o, H.LI.innen), cam = new Kamera(46), er = new Figur(HELD, { licht: li }), sie = new Figur(TOEPFER, { licht: li }), f = H.fischstift(o.W), k = H.knauf(o.W); f.g.scale.setScalar(1.7); k.g.scale.setScalar(1.7); o.scene.add(er.g, sie.g, k.g, f.g); const tT = plan.an('gegen', 2) + 0.16, z = -0.2;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[0, [[S.ab, [-0.55, 1.35, z + 4.0], [0.02, 1.22, z], 46], [S.bis, [0.4, 1.32, z + 3.5], [-0.02, 1.24, z], 46]]]], t);
    const Zg = tauschzug(t, tT, { A: [-0.24, 1.1, z + 0.14], B: [0.26, 1.08, z + 0.14], m: [0, 1.16, z + 0.16], hoch: 0.15, d: 0.4 }); setze(f.g, an(Zg.p1, 0.03, 0.05), [0, 0.2 * Math.sin(t * 4), 0.08 * Math.sin(t * 9)]); setze(k.g, an(Zg.p2, 0, 0.1), [0, 0.35 * Math.sin(t * 5), 0.12 * Math.sin(t * 7)]);
    er.g.position.set(-0.68, 0, z); sie.g.position.set(0.68, 0, z); er.zeige({ haltung: 'steht', richtung: 0.45, schaut: t < tT ? sie.g : k.g, hand: { r: { ziel: Zg.hA, vor: true, form: 'faust' } }, gesicht: t < tT + 0.15 ? 'neutral' : { augen: 'weit', brauen: 'hoch', mund: 'grinsen' }, ...atmen(t) }, cam, t); sie.zeige({ haltung: 'steht', richtung: -0.45, schaut: t < tT ? er.g : f.g, hand: { l: { ziel: Zg.hB, vor: true, form: 'faust' } }, gesicht: t < tT ? 'neutral' : 'freude', ...atmen(t, 1) }, cam, t);
    f.zeige(t, 1); k.zeige(t); o.zeige(t, cam);
  } };
} });

const LEUTE = [[-0.9, 0.0, 1], [-0.58, -1.0, 3], [0.58, -1.0, 5], [0.9, 0.0, 7]], KRAM = ['lampe', 'regenschirmzu', 'geige', 'zwerg'];
const camping = (plan) => ({ id: 'camping', ab: plan.an('Türknauf', 2) - 0.08, rein: { art: 'reiss', dauer: 0.2 }, bau(R, plan, S) {
  const o = H.camping(R), li = licht(o), cam = new Kamera(46), er = new Figur(HELD, { licht: li }), sie = new Figur(CAMPER, { licht: li }), k = H.knauf(o.W), c = H.kocher(o.W), W = o.wagen, M = LEUTE.map(([x, z, n]) => { const f = new Figur(PASSANTEN[n], { licht: li }); f.g.position.set(x, 0, z); o.scene.add(f.g); return f; }), K = H.kram(o.W), st = H.effekt.staub({ ort: [1.7, 0.3, -1.2], t0: plan.an('rumliegt') + 0.3, n: 26, richtung: [0, 0.3, 1], groesse: 1.3 }); k.g.scale.setScalar(1.6); o.scene.add(er.g, sie.g, k.g, c.g, K.g, st.g);
  const tT = plan.an('gegen', 3) + 0.2, tL = plan.an('Alle lachen') - 0.06, tA = plan.an('Und alle') - 0.06, tD = plan.an('Denn') - 0.06, tO = plan.an('das bei') + 0.05, tR = plan.an('nur rumliegt') - 0.05, z = 0.3, z2 = 1.0;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [0.3, 1.25, z + 4.3], [0, 1.2, z], 45], [tL, [0.0, 1.25, z + 3.7], [0, 1.18, z], 45]]],
      [tL, [[tL, [-0.25, 1.45, z2 + 2.9], [0, 1.25, 0], 47], [tA, [0.1, 1.5, z2 + 3.7], [0, 1.3, 0], 47]]],
      [tA, [[tA, [0.2, 1.3, z2 + 3.3], [0, 1.25, 0], 46], [tD, [0.05, 1.3, z2 + 2.6], [0, 1.25, 0], 44]]],
      [tD, [[tD, [1.75, 1.35, 1.9], [1.15, 1.25, -1.6], 44], [tO, [1.2, 1.35, 2.0], [1.1, 1.2, -1.6], 45], [S.bis, [0.75, 1.35, 3.5], [0.85, 1.05, -1.4], 46]]]], t, { wackeln: 0.007, schlag: 0.7 * stoss(t, tR + 0.45, 0.7, 7) });
    W.tuer(0); st.zeige(t, cam);
    if (i === 0) { const Zg = tauschzug(t, tT, { A: [-0.24, 1.1, z + 0.16], B: [0.3, 1.0, z + 0.2], m: [0, 1.12, z + 0.18], hoch: 0.17 }); setze(k.g, an(Zg.p1, 0, 0.1), [0, 0.35 * Math.sin(t * 5), 0.1 * Math.sin(t * 7)]); const ab = 0.16 * weich(tT + 0.1, tT + 0.6, t); setze(c.g, an(Zg.p2, 0.02, 0.03 - ab), [0.12, 0.12, 0.03 * Math.sin(t * 4)]); er.g.position.set(-0.7, 0, z); sie.g.position.set(0.72, 0, z); er.zeige({ haltung: 'steht', richtung: 0.45, schaut: t < tT ? sie.g : c.g, hand: { r: { ziel: an(Zg.hA, 0, -ab), vor: true, form: 'schale' } }, gesicht: t < tT ? 'freude' : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, ...atmen(t) }, cam, t); sie.zeige({ haltung: 'steht', richtung: -0.45, schaut: k.g, hand: { l: { ziel: Zg.hB, vor: true, form: 'schale' } }, gesicht: t < tT ? 'neutral' : 'freude', ...atmen(t, 1) }, cam, t); M.forEach((f) => f.zeige({ sichtbar: false }, cam, t)); }
    else if (i < 3) { const u = weich(tA, tA + 0.3, t), P = new V(0, 0.8 + 0.01 * Math.sin(t * 5), z2 + 0.2); k.g.visible = false; setze(c.g, an(P, 0, 0.02), [0.1, 0, 0]); er.g.position.set(0, 0, z2);
      er.zeige({ haltung: 'steht', richtung: 0, schaut: i === 1 ? cam : cam, hand: { l: { ziel: an(P, -0.2, 0.05), vor: true, form: 'schale' }, r: { ziel: an(P, 0.2, 0.05), vor: true, form: 'schale' } }, gesicht: i === 1 ? { augen: 'halb', brauen: 'normal', mund: 'klein' } : { augen: 'offen', brauen: 'frech', mund: 'grinsen' }, ...atmen(t) }, cam, t);
      const Q = [...M]; Q.forEach((f, n) => { const s = Math.sign(-f.g.position.x), hd = s > 0 ? 'r' : 'l'; f.zeige(i === 1 ? { haltung: 'steht', richtung: 0.4 * s, schaut: er.g, ...lacht(t, n * 1.7, 1.1), hand: { [hd]: { ziel: [s * 0.42, 1.18 + 0.02 * Math.sin(t * 9 + n)], form: 'finger', zeig: s > 0 ? 0 : Math.PI } } } : { haltung: 'steht', richtung: 0.35 * s, schaut: er.g, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, hand: { [hd]: { ziel: [s * (0.34 - 0.1 * u), 1.0 + 0.92 * u + 0.04 * Math.sin(t * 11 + n * 2)], vor: true, form: 'faust' } }, haelt: { [hd]: { was: KRAM[n], gross: 1.25 } }, stoss: 0.15 * Math.sin(t * 12 + n), ...atmen(t, n) }, cam, t); }); sie.zeige({ sichtbar: false }, cam, t); }
    else { const auf = weich(tO, tR + 0.25, t) ** 1.4, dr = t < tO ? (t - tD) * 7 : 0, sch = t > tR + 0.3 ? 1 : 0; W.tuer(0.02 + 0.98 * auf); const L = W.loch.getWorldPosition(new V()), cx = misch(0.82, 1.2, auf) - 0.28 * weich(tR + 0.3, tR + 0.8, t); k.g.visible = true; const wr = W.T.rotation.y; setze(k.g, L, [0, wr, 0]); k.g.rotateZ(-dr); sie.g.position.set(cx - 0.08, 0, -1.25);
      const los = t > tR + 0.4; sie.zeige({ haltung: los ? 'haendehoch' : 'steht', richtung: los ? 0 : 0.2, schaut: los || t > tO + 0.2 ? cam : undefined, blick: los || t > tO + 0.2 ? undefined : [0.9, 0.6], hand: los ? undefined : { r: { ziel: L, vor: true, form: 'faust', ellbogen: -1 } }, gesicht: los ? { augen: 'zu', brauen: 'traurig', mund: 'wellig' } : t > tO ? { augen: 'weit', brauen: 'hoch', mund: 'klein' } : 'freude', stoss: 0.5 * stoss(t, tR + 0.35, 0.8, 4), neigung: los ? 0.14 * Math.sin(t * 9) : 0 }, cam, t);
      er.g.position.set(0.05, 0, -0.75); const P = new V(0.1, 0.88, -0.55); setze(c.g, P, [0.12, 0.2, 0]); er.zeige({ haltung: 'steht', richtung: 0.4, schaut: t > tR + 0.9 ? cam : k.g, hand: { l: { ziel: an(P, -0.2, 0.04), vor: true, form: 'schale' }, r: { ziel: an(P, 0.2, 0.04), vor: true, form: 'schale' } }, gesicht: t < tR + 0.3 ? 'neutral' : t < tR + 0.9 ? { augen: 'weit', brauen: 'hoch', mund: 'o' } : { augen: 'halb', brauen: 'hoch', mund: 'schief' }, ...atmen(t), stoss: 0.25 * stoss(t, tR + 0.45, 0.5, 4) }, cam, t); M.forEach((f) => f.zeige({ sichtbar: false }, cam, t)); }
    K.g.visible = i === 3 && t > tO + 0.1; c.g.scale.setScalar(i === 1 || i === 2 ? 0.84 : 1); K.zeige(t, tR, [1.25, 0, -2.15]); k.zeige(t); c.zeige(t, i === 0 || i === 3 ? 0 : 0); o.zeige(t, cam);
  } };
} });
const PI = Math.PI;
export const teil1 = (plan) => [haus(plan), steg(plan), werk(plan), camping(plan)];
