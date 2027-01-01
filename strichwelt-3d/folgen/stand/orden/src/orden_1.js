// Teil 1: Festsaal, Ansprache an den Zuschauer, Buero und Wasserwerk zeigen aufeinander (Einstellung 1 bis 11)
import * as H from './orden_hilfe.js';
import * as O from './orden_orte.js';
const { V, klemm, weich, stoss, misch, Kamera, schuesse, griff, gang, redet, si, PI } = H;
const buehne = (o, N) => { const li = H.licht(o), cam = new Kamera(46), F = {}; for (const [k, f] of Object.entries(N)) { F[k] = f(li); o.scene.add(F[k].g); F[k].p = (t, ort, pose) => { F[k].g.visible = true; F[k].g.position.set(...ort); F[k].zeige(pose, cam, t); }; } return { cam, F, aus: () => { for (const f of Object.values(F)) f.g.visible = false; } }; };
export { buehne };
const klatsch = (t, k = 0) => { const u = Math.abs(si(t * 11 + k)); return { r: { ziel: [0.05 + 0.11 * u, 0.98], form: 'offen', vor: true }, l: { ziel: [-0.05 - 0.11 * u, 0.98], form: 'offen', vor: true } }; };
export const EHR = (F, t, o, [blick, mienen], cam, zusatz = {}) => [[F.a, 0], [F.b, 1], [F.c, 3]].forEach(([f, i], k) => f.p(t, [O.REIHE[i], 0.02, O.RZ + 0.1], { haltung: 'sitzt', sitzhoehe: 0.5, arme: 'schoss', medaille: false, schaut: blick, gesicht: mienen[k % mienen.length], nick: 0.03 * si(t * 2.3 + k), stoss: 0.02 * si(t * 3 + k * 2), ...(typeof zusatz === 'function' ? zusatz(k) : zusatz) }));
export const ordenHoch = (t, u, gr = 1.55) => ({ haelt: { r: H.ordenHand(gr, 0.35 * si(t * 4.2) * (0.5 + 0.5 * Math.exp(-t))) }, hand: { r: { ziel: [misch(0.5, 0.58, u), misch(1.45, 1.98, u) + 0.015 * si(t * 5)], form: 'faust', vor: true, winkel: 0 } } });

// 1 bis 3
function fest(R, plan, S) {
  const o = O.saal(R), a = (q, n) => plan.an(q, n), g = H.gast, { cam, F, aus } = buehne(o, { m: H.bgm, a: g[0], b: g[1], c: g[2], p1: g[3], p2: g[4], p3: H.klaus }), t2 = a('Zwanzig') - 0.1, t3 = a('Nur einer') - 0.1, tP = a('Paco'), MX = 0.42, MZ = -0.9, kf = H.effekt.konfetti({ ort: [-0.3, 3.4, -1.6], t0: t2 + 0.05 }); o.scene.add(kf.g); const leer = new V(O.REIHE[2], 1.0, O.RZ);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schuesse(cam, [[0, [[0.2, 1.3, 2.45], [0.66, 1.5, MZ], 46], [[0.5, 1.34, 1.95], [0.68, 1.52, MZ], 46]], [t2, [[0.1, 2.0, 5.2], [-0.05, 2.0, -2], 54], [[0.0, 1.8, 4.5], [-0.05, 1.95, -2], 54]], [t3, [[-1.9, 1.35, 0.15], [-1.75, 1.15, O.RZ], 50], [[-0.15, 1.3, 0.05], [-0.28, 1.13, O.RZ], 46]]], t, S.bis); aus();
    const u = weich(-0.15, 0.3, t), sp = weich(tP - 0.1, tP + 0.15, t);
    if (i < 2) F.m.p(t, [MX, 0, MZ], { haltung: 'steht', koerper: i === 2 ? -0.3 : -0.05, schaut: i === 2 ? leer : cam, gesicht: i === 2 ? { augen: 'offen', brauen: 'hoch', mund: 'o' } : { augen: t > 0.9 && i === 0 ? 'strahlend' : 'offen', brauen: 'hoch', mund: 'grinsen' }, ...ordenHoch(t, u), hand: { ...ordenHoch(t, u).hand, l: { ziel: [-0.24, 1.07], form: 'offen', vor: true } }, versatz: [0, 0.02 * Math.abs(si(t * 5)) * (i < 2)], kopfneig: 0.05 * si(t * 3) });
    EHR(F, t, o, [i === 2 ? leer : i === 1 ? undefined : F.m.g, i === 2 ? [{ augen: 'offen', brauen: 'hoch', mund: 'o' }, { augen: 'halb', brauen: 'skeptisch', mund: 'schief' }, { augen: 'weit', brauen: 'hoch', mund: 'klein' }] : ['freude', 'zufrieden', 'freude']], cam, (k) => (i < 2 ? { arme: undefined, hand: klatsch(t, k) } : { kopfneig: 0.12 * sp * (k === 2 ? -1 : 1) }));
    if (i === 1) { F.p1.p(t, [-1.15, 0, 1.55], { haltung: 'steht', hinten: true, arme: 'haendehoch', versatz: [0, 0.05 * Math.abs(si(t * 6))] }); F.p2.p(t, [1.2, 0, 1.7], { haltung: 'steht', hinten: true, arme: 'haendehoch', versatz: [0, 0.05 * Math.abs(si(t * 6 + 1))] }); }
    kf.zeige(t, cam); kf.g.visible = i === 1; o.zeige(t, cam);
  } };
}

// 4 bis 8: im Buero
function buero(R, plan, S) {
  const o = O.buero(R), a = (q, n) => plan.an(q, n), { cam, F, aus } = buehne(o, { b: H.berta, k: H.klaus }), A = S.ab, t2 = a('Dein Kollege') - 0.1, tM = a('morgen') - 0.1, tU = a('Übermorgen') - 0.1, t3 = a('Wann sagst') - 0.1, t4 = a('Im Büro') - 0.1, tW = a('Wo ist'), t5 = a('Bestimmt') - 0.12, tD = a('drüben');
  const stuhl = new V(O.PT.x + 0.1, 0.9, O.PT.z - 0.6);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schuesse(cam, [[A, [[0.55, 1.5, 2.2], [0.3, 1.34, -0.3], 42], [[0.45, 1.5, 1.75], [0.3, 1.38, -0.3], 42]], [t2, [[-0.4, 1.65, 2.5], [-0.66, 1.5, -2], 52], [[-0.62, 1.55, 1.9], [-0.7, 1.5, -2], 52]], [t3, [[0.3, 1.45, 1.75], [0.3, 1.36, -0.3], 44], [[0.3, 1.45, 1.4], [0.3, 1.38, -0.3], 44]], [t4, [[0.2, 1.55, 3.5], [0.1, 1.3, -1], 48], [[0.75, 1.5, 2.3], [0.72, 1.36, -1], 48]]], t, S.bis) + (t >= t5 ? 1 : 0); aus();
    o.ka.zeige(0.17, t, {}); o.kal.zeige(t, [tM, tU]); o.dr.userData.dreh.rotation.y = 0.5 * si(t * 0.9); o.dr.visible = o.kal.g.visible = true;
    const red = (q, e, n, m) => redet(plan, t, a(q, n), plan.ende(e, m)), tasse = { ziel: [-0.27, 0.95 + 0.01 * si(t * 4)], form: 'faust', vor: true };
    if (i === 0 || i === 2) { const u = i === 2 ? weich(t3, t3 + 0.25, t) : 0; F.b.p(t, [0.3, 0, -0.3], { haltung: 'steht', koerper: 0, schaut: cam, neigung: 0, gesicht: i ? { augen: 'halb', brauen: 'skeptisch', mund: 'schief' } : { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, haelt: { l: 'tasse' }, kopfneig: i ? 0.13 * u + 0.02 * si(t * 4) : -0.07 - 0.03 * si(t * 3), hand: { l: tasse, r: i ? { ziel: [0.47, misch(0.8, 1.14, u) + 0.03 * si(t * 8)], form: 'finger', zeig: 1.5, vor: true, ellbogen: -1 } : { ziel: [0.42, 1.12 + 0.02 * si(t * 5)], form: 'offen', vor: true } } });
      if (i === 2) F.k.p(t, [-0.42, 0, -1.0 + 0.1], { haltung: 'steht', schaut: cam, koerper: 0.1, arme: 'verschraenkt', gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' }, nick: 0.06 * si(t * 5) }); }
    if (i >= 3) { const u = weich(tW - 0.15, tW + 0.2, t); F.k.p(t, [-0.28, 0, -0.45], { haltung: 'steht', koerper: -0.15, schaut: F.b.g, sprechen: red('Wo ist', 'eigentlich Paco'), gesicht: { augen: 'offen', brauen: 'hoch', mund: 'o' }, kopfneig: 0.05 * si(t * 4), hand: { l: { ziel: [misch(-0.3, -0.5, u), misch(0.75, 1.0, u)], form: u > 0.4 ? 'daumen' : 'offen', zeig: PI, vor: true }, r: { ziel: [0.34, 0.76], form: 'offen' } } });
      if (i === 3) F.b.p(t, [0.62, 0, -0.3], { haltung: 'steht', koerper: -0.2, schaut: F.k.g, haelt: { l: 'tasse' }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' }, hand: { l: tasse, r: { ziel: [0.3, 0.74], form: 'offen' } }, kopfneig: 0.04 * si(t * 2.4) }); }
    if (i === 4) { const u = weich(tD - 0.2, tD + 0.12, t); F.b.p(t, [0.62, 0, -0.3], { haltung: 'steht', koerper: misch(-0.2, 0.25, u), schaut: u > 0.5 ? [3, 1.5, 1.6] : F.k.g, haelt: { l: 'tasse' }, sprechen: red('Bestimmt', 'im Wasserwerk'), gesicht: { augen: 'halb', brauen: 'hoch', mund: 'laecheln' }, hand: { l: tasse, r: { ziel: [misch(0.36, 1.5, u) + 0.02 * si(t * 9) * u, misch(0.8, 1.2, u)], form: u > 0.3 ? 'finger' : 'offen', zeig: 0, vor: true } }, stoss: 0.1 * stoss(t, tD + 0.1, 0.4, 4) }); }
    o.zeige(t, cam);
  } };
}

// 9 und 10: im Wasserwerk
function werk(R, plan, S) {
  const o = O.wasserwerk(R), a = (q, n) => plan.an(q, n), { cam, F, aus } = buehne(o, { w: H.werker, v: H.werker2 }), A = S.ab, t2 = a('Paco', 3) - 0.1, tD = a('Der sitzt') - 0.05, W = (t) => 1.2 * (t - A) + 0.12 * si((t - A) * 7.5);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schuesse(cam, [[A, [[0.75, 1.9, 3.7], [0.5, 1.85, -2], 54], [[0.5, 1.7, 3.0], [0.42, 1.75, -2], 52]], [t2, [[0.2, 1.5, 1.45], [0.1, 1.38, -0.6], 44], [[-0.5, 1.5, 1.65], [-0.28, 1.4, -0.6], 44]]], t, S.bis); aus(); const dr = -W(Math.min(t, t2)); o.zeige(t, cam, dr); o.r1.updateMatrixWorld(true);
    if (i === 0) { const q = (k) => { const w = 0.5 * si((t - A) * 3.75) + (k ? -0.5 : 0.9); return new V(0.35 + Math.cos(PI + w * 0.8 + (k ? 0.5 : -0.5)) * 0.34, 1.45 + si(PI + w * 0.8 + (k ? 0.5 : -0.5)) * 0.34, -1.9); }; F.w.p(t, [-0.42, 0, -1.55], { haltung: 'steht', beine: 'breit', koerper: 0.45, schaut: [0.5, 1.5, 0], gesicht: { augen: 'gekniffen', brauen: 'wuetend', mund: 'zaehne' }, schweiss: 0.5, neigung: 0.06 * si((t - A) * 3.75), hand: { r: { ziel: q(0), form: 'faust', vor: true }, l: { ziel: q(1), form: 'faust', vor: true } } }); F.v.p(t, [1.35, 0, -0.7], { haltung: 'steht', koerper: -0.2, schaut: F.w.g, haelt: { l: 'klemmbrett' }, hand: { l: { ziel: [-0.2, 0.95], form: 'faust', vor: true }, r: { ziel: [0.16 + 0.03 * si(t * 13), 1.0], form: 'faust', vor: true } }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' }, nick: 0.05 * si(t * 4) }); }
    else { const u = weich(tD - 0.12, tD + 0.18, t); F.w.p(t, [0.1, 0, -0.6], { haltung: 'steht', koerper: -0.25 * u, schaut: u > 0.5 ? [-3, 1.5, 1.4] : cam, sprechen: redet(plan, t, a('Paco', 3), plan.ende('im Büro', 2)), gesicht: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, stoss: 0.1 * stoss(t, tD + 0.16, 0.4, 4), hand: { r: { ziel: [0.34, 0.8], form: 'faust' }, l: { ziel: [misch(-0.36, -1.5, u) + 0.02 * si(t * 9) * u, misch(0.8, 1.2, u)], form: u > 0.3 ? 'finger' : 'offen', zeig: PI, vor: true } } }); F.v.p(t, [0.72, 0, -1.5], { haltung: 'steht', koerper: -0.2, schaut: F.w.g, haelt: { l: 'klemmbrett' }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'laecheln' }, hand: { l: { ziel: [-0.2, 0.95], form: 'faust', vor: true }, r: { ziel: [0.3, 0.72], form: 'offen' } }, nick: 0.12 * Math.max(0, si(t * 7)) }); }
  } };
}

// 11: zwei Balkone, zwei lange Arme, in der Mitte niemand
function draussen(R, plan, S) {
  const o = O.gegenueber(R), { cam, F, aus } = buehne(o, { b: H.berta, w: H.werker }), A = S.ab, K = plan.an('keiner');
  for (const f of Object.values(F)) f.g.scale.setScalar(1);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schuesse(cam, [[A, [[0, 2.7, 12.2], [0, 3.5, 0], 46], [[0, 3.0, 10.9], [0, 3.6, 0], 46]]], t, S.bis); aus(); const u = weich(A - 0.3, A + 0.35, t), w = 0.04 * si(t * 8), y = O.BAL.y + 1.16, z = 1.15, s = weich(K - 0.1, K + 0.2, t);
    F.b.p(t, [-O.BAL.x, O.BAL.y, O.BAL.z], { haltung: 'steht', koerper: 0.35, schaut: s > 0.5 ? cam : [3, O.BAL.y + 1.4, 3], haelt: { l: 'tasse' }, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'laecheln' }, hand: { l: { ziel: [-0.24, 0.95], form: 'faust', vor: true }, r: { ziel: new V(misch(-1.2, -0.14, u), y + w, z), form: 'finger', zeig: 0, vor: true } } });
    F.w.p(t, [O.BAL.x, O.BAL.y, O.BAL.z], { haltung: 'steht', koerper: -0.35, schaut: s > 0.5 ? cam : [-3, O.BAL.y + 1.4, 3], gesicht: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, hand: { r: { ziel: [0.3, 0.8], form: 'faust' }, l: { ziel: new V(misch(1.2, 0.14, u), y - w, z), form: 'finger', zeig: PI, vor: true } } }); o.zeige(t, cam);
  } };
}
export const teil1 = (plan) => { const a = (q, n) => plan.an(q, n); return [{ id: 'fest', ab: 0, bau: fest }, { id: 'buero', ab: a('Sag mal') - 0.1, bau: buero }, { id: 'werk', ab: a('Und im Wasserwerk') - 0.1, bau: werk }, { id: 'draussen', ab: a('Also sucht') - 0.1, bau: draussen }]; };
