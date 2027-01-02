// Teil 3: der Orden in der Schublade, der Flur, das leere Chefzimmer (Einstellung 29 bis 38)
import * as H from './orden_hilfe.js';
import * as O from './orden_orte.js';
import { buehne } from './orden_1.js';
const { V, THREE, klemm, weich, stoss, misch, schuesse, gang, si, PI } = H;

// 29 bis 31
function schublade(R, plan, S) {
  const o = O.amt(R), a = (q, n) => plan.an(q, n), { cam, F, aus } = buehne(o, { m: H.bgm }), A = S.ab, t2 = a('Der geht') - 0.1, tz = a('zurück'), tS = a('Schublade'), t3 = a('Bleibt nur') - 0.1, tW = a('Wer hätte'), t4 = a('Pacos Chef') - 0.1, K = O.KO, od = H.orden3d(o.W, 1.5); o.scene.add(od);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schuesse(cam, [[A, [[0.12, 1.5, 1.45], [0.07, 1.32, -0.9], 44], [[0.1, 1.5, 1.15], [0.08, 1.32, -0.9], 44]], [t2, [[0.45, 1.98, -0.1], [0.38, 0.84, -1.3], 46], [[0.45, 1.8, 0.2], [0.38, 0.82, -1.4], 46]], [t3, [[0.2, 1.5, 2.0], [0.02, 1.3, -1], 48], [[0.1, 1.5, 1.5], [-0.06, 1.34, -1], 48]], [t4, [[-0.2, 1.45, 1.35], [-0.18, 1.34, -0.95], 44], [[-0.2, 1.46, 1.1], [-0.2, 1.36, -0.95], 44]]], t, S.bis); aus();
    F.m.g.traverse((n) => { if (n.material) { n.material.depthTest = i !== 1; n.renderOrder = i === 1 ? 50 : 0; } }); const zu = weich(tS - 0.12, tS + 0.32, t), zug = i === 0 ? 0 : i === 1 ? 1 - zu : 0; o.zeige(t, zug); od.visible = i === 1;
    if (i === 0) F.m.p(t, [-0.18, 0, -0.95], { haltung: 'steht', koerper: 0.1, schaut: t > A + 0.75 ? cam : [0.25, 1.0, 0.1], haelt: { r: H.ordenHand(1.7, 0.4 * si(t * 3.4)) }, gesicht: { augen: 'halb', brauen: 'traurig', mund: 'traurig' }, kopfneig: 0.1, hand: { r: { ziel: [0.52, 1.3 + 0.02 * si(t * 3)], form: 'faust', vor: true, ellbogen: -1 }, l: { ziel: [-0.4, 0.8], form: 'offen' } } });
    if (i === 1) { const u = weich(t2, tz + 0.25, t), lo = weich(tz + 0.3, tz + 0.5, t), g = weich(tz + 0.5, tS - 0.15, t), L = H.W3(o.schub, [0.02, -0.06, 0.1]), P = new V(misch(0.38, L.x, u), misch(1.36, L.y + 0.02, u), misch(-0.9, L.z, u)); od.position.copy(P); od.rotation.set(-PI / 2 * weich(0.5, 1, u) - 0.1 * (1 - u), 0, 0.25 * si(t * 5) * (1 - u) + 0.12 * u); const oben = H.W3(od, [0, 0.17, 0]), kn = H.W3(o.schub, [0, 0.0, 0.37]); F.m.p(t, [-0.36, 0, -0.88], { haltung: 'steht', koerper: 0.55, schaut: [0.6, 0.8, 0.2], gesicht: { augen: 'halb', brauen: 'traurig', mund: 'traurig' }, neigung: 0.1, hand: { r: { ziel: oben.lerp(kn, Math.max(0, lo * 0.15 + g * 0.85)).add(new V(0, 0.3 * si(PI * Math.max(0, lo * 0.15 + g * 0.85)), 0)), form: lo > 0.1 && g < 0.9 ? 'offen' : 'faust', vor: true }, l: { ziel: [-0.36, 0.78], form: 'faust' } } }); }
    if (i === 2) { const w = weich(tW - 0.15, tW + 0.2, t); F.m.p(t, [-0.16, 0, -0.95], { haltung: 'steht', koerper: 0.12, schaut: w > 0.5 ? cam : [0.7, 2.6, 1], gesicht: { augen: w > 0.5 ? 'halb' : 'offen', brauen: 'skeptisch', mund: 'schief' }, kopfneig: 0.12 * Math.cos((t - t3) * 1.7), hand: { r: { ziel: new V(K.x - 0.22, 1.05, -1.5), form: 'offen', vor: false }, l: { ziel: [-0.46 + 0.02 * si(t * 9), 1.12 + 0.03 * si(t * 9)], form: 'offen', vor: true } } }); }
    if (i === 3) { const u = weich(t4, t4 + 0.25, t); F.m.p(t, [-0.06, 0, -0.95], { haltung: 'steht', koerper: 0, schaut: cam, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'o' }, versatz: [0, 0.07 * stoss(t, t4 + 0.12, 0.35, 5)], schweiss: 0.4, hand: { l: { ziel: [-0.48, misch(0.95, 1.5, u) + 0.02 * si(t * 10)], form: 'finger', zeig: 1.57, vor: true, ellbogen: 1 }, r: { ziel: [0.42, 0.84], form: 'offen' } } }); }
  } };
}

// 32 bis 34
function flur(R, plan, S) {
  const o = O.flur(R), a = (q, n) => plan.an(q, n), { cam, F, aus } = buehne(o, { m: H.bgm }), A = S.ab, tS = a('stürmt'), t2 = a('Er klopft', 1) - 0.12, tN = a('Nichts', 2) - 0.05, t3 = a('Er klopft', 2) - 0.1, MX = (O.TX[0] + O.TX[1]) / 2, TZ = O.FZ;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u = klemm((t - A) / (t2 - A)), z = misch(0.6, TZ + 1.0, u * (0.75 + 0.25 * u)), kz = z + misch(2.5, 3.1, u), i = t < t2 ? 0 : t < t3 ? 1 : 2;
    if (i === 0) { cam.userData.nr31 = 'lauf'; cam.stelle([[A, [0.35, 1.25, 0], [0.1, 1.35, -6], 56], [t2, [0.35, 1.25, 0], [0.1, 1.35, -6], 56]], t, { wackeln: 0.02 }); cam.position.z = kz; cam.position.x = misch(0.75, 0.2, u); cam.lookAt(misch(0.1, 0.3, u), 1.4, z - 3); cam.updateMatrixWorld(); cam.userData.neu = cam.userData.nr !== 0; cam.userData.nr = 0; }
    else { const j = schuesse(cam, [[t2, [[0.7, 1.5, TZ + 3.5], [0.08, 1.38, TZ + 0.3], 48], [[0.36, 1.5, TZ + 2.75], [0.22, 1.36, TZ + 0.3], 48]]], t, S.bis); cam.userData.neu = cam.userData.nr2 !== j + 1; cam.userData.nr2 = j + 1; cam.userData.nr = 9; }
    aus(); let ruck = 0;
    if (i === 0) F.m.p(t, [misch(-0.05, 0.25, u), 0, z], { haltung: 'rennt', hinten: true, laufphase: (0.6 - z) / H.SCHRITT.rennt, neigung: 0.05 * si(t * 9), versatz: [0, 0] });
    else { const t0 = i === 1 ? t2 + 0.14 : t3 + 0.12, n = i === 1 ? 3 : 5, p = i === 1 ? 0.24 : 0.19, s = t - t0, k = s / p, an = k > 0 && k < n ? 0.5 - 0.5 * Math.cos(k * 2 * PI) : 0; ruck = (i === 2 ? 0.014 : 0.006) * (1 - an) * (k > 0.4 && k < n ? 1 : 0); const ohr = i === 1 ? weich(tN - 0.1, tN + 0.25, t) : weich(t0 + n * p + 0.1, t0 + n * p + 0.35, t) * 0, faust = new V(0.42 - 0.1 * an, misch(1.36, 1.08, ohr) + 0.07 * an, TZ + 0.1 + 0.2 * an), g = i === 2 ? weich(t0 + n * p + 0.03, t0 + n * p + 0.24, t) : 0; if (g > 0) faust.lerp(o.tuer.griff(1), g);
      F.m.p(t, [misch(-0.3, -0.16, ohr), 0, TZ + 0.42], { haltung: 'steht', koerper: 0.55, schaut: ohr > 0.4 ? cam : [1.6, 1.5, TZ + 1.5], gesicht: ohr > 0.4 ? { augen: 'offen', brauen: 'hoch', mund: 'klein' } : { augen: 'offen', brauen: 'zornig', mund: i === 2 ? 'zaehne' : 'zu' }, schweiss: 0.5, neigung: 0.06 + 0.22 * ohr + 0.03 * si(t * 12) * (1 - ohr), hand: { r: { ziel: faust, form: ohr > 0.4 ? 'offen' : 'faust', vor: true, ellbogen: -1 }, l: { ziel: [-0.34, 0.78], form: 'faust' } } }); }
    o.tuer.auf(0); o.tuer.g.position.z = TZ - ruck; o.schildChef.rotation.z = 0.06 * stoss(t, t3 + 0.2, 0.7, 5) * (i === 2 ? 1 : 0); o.zeige(t, cam);
  } };
}

// 35 bis 38
function chef(R, plan, S) {
  const o = O.chefzimmer(R), a = (q, n) => plan.an(q, n), { cam, F, aus } = buehne(o, { m: H.bgm }), A = S.ab, tA = a('reißt') + 0.04, t2 = a('Ein leerer') - 0.1, t3 = a('Ganz viel') - 0.1, t4 = a('Und ein sehr') - 0.1, tK = a('Kaktus', 2), wo = H.effekt.staub({ ort: [-1.35, 0.3, -2.2], t0: tA + 0.1, groesse: 1 }), w2 = H.effekt.staub({ ort: [-0.3, 0.8, 0.3], t0: t3 + 0.7, groesse: 0.5 }); o.scene.add(wo.g, w2.g);
  const sp = new THREE.Group(), SB = new H.Bau(o.W); SB.kasten('farbe', [1, 0.004, 0.06], [0.5, 0.775, 0], { c: 0x7a4a2e }); sp.add(SB.fertig()); sp.position.set(-0.62, 0, 0.3); o.scene.add(sp);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const roh = schuesse(cam, [[A, [[-1.55, 1.45, 0.9], [-1.32, 1.25, -2.6], 50], [[-1.6, 1.45, 0.5], [-1.34, 1.25, -2.6], 50]], [t2, [[-0.2, 1.5, 2.9], [-0.35, 1.15, -0.6], 46], [[-0.74, 1.5, 2.4], [-0.84, 1.15, 0.3], 46]], [t4, [[0.75, 1.5, 2.6], [0.72, 1.42, -0.5], 48], [[0.25, 1.9, 6.0], [0.28, 1.86, -1.2], 54], { ease: 1 }]], t, S.bis), i = roh === 2 ? 3 : roh === 1 && t >= t3 ? 2 : roh; aus();
    const u = weich(tA, tA + 0.22, t), off = u + 0.05 * Math.exp(-Math.max(0, t - tA - 0.2) * 5) * si((t - tA) * 22) * (t > tA + 0.2); o.tuer.auf(off * 0.98); o.lichtbahn.material.opacity = u; o.ka.zeige(5.6, t, { bluete: i === 3 ? weich(tK, tK + 0.45, t) : 0 }); o.ses.userData.dreh.rotation.y = i === 1 ? 0.75 * Math.exp(-(t - t2) * 0.9) * Math.cos((t - t2) * 3.2) : 0.12 * si(t * 0.8);
    const s = weich(t3 + 0.35, t3 + 1.0, t); sp.visible = i === 3 || s > 0.02; sp.scale.x = i === 3 ? 0.5 : Math.max(0.02, 0.5 * s);
    if (i === 0) { const k = weich(tA + 0.3, tA + 0.8, t); F.m.p(t, [misch(-1.28, -1.3, k), 0, misch(-2.95, -2.35, k)], { haltung: 'steht', koerper: -0.1, schaut: cam, gesicht: { augen: k > 0.3 ? 'weit' : 'offen', brauen: k > 0.3 ? 'hoch' : 'zornig', mund: k > 0.3 ? 'o' : 'zaehne' }, schweiss: 0.5, hand: { l: { ziel: u < 0.9 && k < 0.05 ? o.tuer.griff(-1) : [-0.42, 0.9], form: 'faust', vor: true }, r: { ziel: [0.42, 0.95], form: 'offen', vor: true } } }); }
    if (i === 2 || i === 1) { const z = weich(t3 + 1.05, t3 + 1.3, t), P = new V(misch(-0.6 + 0.5 * s, -0.68, z), misch(0.8, 1.28, z), 0.32); F.m.p(t, [-1.02, 0, 0.5], { haltung: 'steht', koerper: 0.3, schaut: z > 0.5 ? cam : [0.3, 0.7, 1.4], gesicht: { augen: z > 0.5 ? 'weit' : 'offen', brauen: 'hoch', mund: z > 0.5 ? 'o' : 'klein' }, neigung: 0.06, hand: { r: { ziel: P, form: 'finger', zeig: z > 0.5 ? 1.57 : -0.6, vor: true }, l: { ziel: [-0.36, 0.8], form: 'faust' } } }); }
    if (i === 3) { const k = t > tK + 0.35; F.m.p(t, [0.36, 0, 0.85], { haltung: 'steht', koerper: k ? 0 : 0.2, schaut: k ? cam : [1.1, 3.4, 2.2], gesicht: k ? { augen: 'weit', brauen: 'hoch', mund: 'klein' } : { augen: 'weit', brauen: 'hoch', mund: 'o' }, kopfneig: k ? 0.1 * weich(tK + 0.35, tK + 0.6, t) : -0.06, schultern: 0.25 * weich(tK + 0.5, tK + 0.8, t), hand: { r: { ziel: [misch(0.4, 0.56, weich(t4 + 0.3, t4 + 0.7, t)), misch(0.8, 1.14, weich(t4 + 0.3, t4 + 0.7, t))], form: 'offen', vor: true, ellbogen: -1 }, l: { ziel: [-0.5, 0.86 + 0.24 * weich(tK + 0.5, tK + 0.8, t)], form: 'offen', vor: true, ellbogen: 1 } } }); }
    wo.zeige(t, cam); wo.g.visible = i === 0; w2.zeige(t, cam); w2.g.visible = i === 2; o.zeige(t, cam);
  } };
}
export const teil3 = (plan) => { const a = (q, n) => plan.an(q, n); return [{ id: 'schublade', ab: a('Und der Orden') - 0.1, bau: schublade }, { id: 'flur', ab: a('Der Bürgermeister', 3) - 0.1, bau: flur }, { id: 'chef', ab: a('reißt') - 0.06, bau: chef }]; };
