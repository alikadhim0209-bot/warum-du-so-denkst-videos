// Folge "popcorn", Teil 2: Eimer, Eimer, Eimer (9, 10), Mia fragt (11 bis 15)
import * as H from './popcorn_hilfe.js';
import { V, THREE, BEN, CHEF, MIA, LICHT, BP, CP, CT, SX, SZ, MP, ST, klemm, weich, stoss, misch, effekt, schnitte, Figur, Kamera, redet, umarmt } from './popcorn_hilfe.js';
const feder = (t, a) => (t < a ? 0 : 1 - Math.exp(-(t - a) * 9) * Math.cos((t - a) * 16));

// ---------- 9, 10 ----------
const reihe = (plan) => ({ id: 'reihe', ab: plan.an('Und hinter ihm passiert') - 0.14, bau(R, plan, S) {
  const o = H.foyer(R), cam = new Kamera(46), L = new H.Leute(o, 'nach'), ben = new Figur(BEN, { licht: LICHT }), chef = new Figur(CHEF, { licht: LICHT }), e = new H.Eimer(o.W); o.scene.add(ben.g, chef.g, e.g); e.g.position.set(BP[0], 0, BP[1]);
  const t0 = S.ab, tE = [2, 3, 4].map((n) => plan.an('Eimer', n)), tC = plan.an('Der Chef reibt') - 0.1, TE = S.bis, KX = [-0.75, 0.75, 2.5], KZ = 4.2, zK = [0.5, 0.25, 0.06];
  const r = tE.map((a, i) => { const q = new H.Riesel(o.W, () => [KX[i], zK[i] + L.E[i].h + 0.2, KZ + 0.55], { n: 18 + 8 * i, takt: 400, streu: L.E[i].ro * 0.7, r: 0.05, v: [0, 2.2 + 0.4 * i, 0.5], seed: 20 + i }); q.q.forEach((k) => { k.f = ((a + 0.05) % 400) / 400; }); o.scene.add(q.g); return q; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [-1.4, 1.55, 9.9], [-1.75, 1.32, 4.4], 46], [tE[0] + 0.1, [-0.75, 1.5, 9.2], [-0.72, 1.3, 4.2], 46], [tE[1] + 0.1, [0.6, 1.5, 9.2], [0.72, 1.3, 4.2], 46], [tE[2] + 0.1, [2.2, 1.5, 9.3], [2.42, 1.3, 4.2], 46], [tC, [2.3, 1.55, 8.9], [2.46, 1.3, 4.2], 46]]],
      [tC, [[tC, [0.95, 2.35, 1.55], [0.12, 1.42, -1.2], 46], [TE, [0.6, 2.3, 1.15], [0.12, 1.46, -1.2], 46]]]], t), ab = i === 0;
    e.g.visible = ab; ben.g.position.set(BP[0] + 0.98, 0, BP[1] - 0.32); const hl = umarmt(e, cam, 0.62);
    ben.zeige({ sichtbar: ab, haltung: 'steht', arme: { r: 'haengt' }, hand: { l: hl.r }, schaut: t < tE[0] - 0.25 ? cam : new V(KX[0], 1.3, KZ), gesicht: { augen: 'muede', brauen: 'traurig', mund: 'wellig' }, schweiss: 0.5, kopfneig: 0.05 * Math.sin(t * 2.4) }, cam, t);
    L.zeige(cam, t, { schlange: true, kunden: false });
    L.K.forEach((f, k) => { const b = L.E[k], u = feder(t, tE[k] - 0.06); f.g.position.set(KX[k], 0, KZ); b.g.visible = ab && u > 0.01; b.g.scale.setScalar(Math.max(0.01, u)); b.g.position.set(KX[k] + 0.02, zK[k] + 0.35 * (1 - klemm(u)) + 0.012 * Math.sin(t * 5 + k), KZ + b.ro + 0.1); b.g.rotation.set(0, 0, 0.05 * Math.sin(t * 4 + k)); b.g.updateMatrixWorld(true); const da = u > 0.3;
      f.zeige({ sichtbar: ab, haltung: 'steht', nach: cam, schaut: da ? (k ? cam : b.g) : new V(0, 1.3, 0), ...(da ? { hand: umarmt(b, cam, 0.4) } : { arme: 'haeltauf' }), gesicht: da ? { augen: 'weit', brauen: 'hoch', mund: k === 1 ? 'zaehne' : 'o' } : { augen: 'strahlend', mund: 'laecheln' }, stoss: 0.35 * stoss(t, tE[k], 0.5, 5), schweiss: da && k ? 0.7 : 0, neigung: 0.05 * Math.sin(t * 3 + k) }, cam, t); });
    r.forEach((q) => q.zeige(t)); chef.g.position.set(...CP); chef.zeige({ haltung: ab ? 'inhueften' : 'haendereiben', bodenschatten: false, schaut: ab ? undefined : t < tC + 1.0 ? new V(2.5, 1.2, 3) : cam, gesicht: { augen: ab || t < tC + 1.0 ? 'strahlend' : 'halb', brauen: 'frech', mund: 'grinsen' }, neigung: 0.05 * Math.sin(t * 5), stoss: 0.03 * Math.sin(t * 12) }, cam, t); o.zeige(t);
  } };
} });

// ---------- 11 bis 15 ----------
const mia = (plan) => ({ id: 'mia', ab: plan.an('Dann kommt Mia') - 0.12, bau(R, plan, S) {
  const o = H.foyer(R), cam = new Kamera(46), L = new H.Leute(o, 'nach'), m = new Figur(MIA, { licht: LICHT }), chef = new Figur(CHEF, { licht: LICHT }), k1 = H.einKorn(o.W, 0.075); o.scene.add(m.g, chef.g, k1);
  const ringe = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, depthWrite: false })); r.userData.kind = 'noink'; r.renderOrder = 5; o.scene.add(r); return r; });
  const t0 = S.ab, tA = plan.an('Sie ist acht') - 0.12, tF = plan.an('Wie viele mittlere') - 0.14, tQ = plan.ende('heute verkauft'), tSt = plan.an('Stille'), tI = plan.an('Irgendwo fällt ein') - 0.14, tFa = plan.an('fällt ein Popcorn'), tL = plan.an('Popcorn runter') + 0.1, tN = plan.an('Null', 1) - 0.14, tW = plan.an('Und warum steht'), tDa = plan.an('dann da') , TE = S.bis, PX = [0.95, 1.15], f0 = tL - Math.sqrt((2 * 1.5) / 9.8);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [0.12, 0.5, 0.15], [0.05, 0.82, 3.0], 50], [tA, [0.12, 0.62, 0.3], [0.08, 0.78, 3.0], 50]]],
      [tA, [[tA, [1.3, 1.16, 2.5], [0.42, 1.04, 0.3], 42], [tF, [1.1, 1.12, 2.1], [0.42, 1.06, 0.3], 42]]],
      [tF, [[tF, [1.7, 1.5, 2.6], [0.32, 1.26, -0.35], 46], [tSt, [1.5, 1.66, 4.2], [0.15, 1.3, -0.3], 46], [tI, [0.5, 1.95, 7.1], [-0.65, 1.4, 0], 46]]],
      [tI, [[tI, [1.6, 0.28, 2.35], [PX[0], 0.24, PX[1]], 42], [tN, [1.4, 0.2, 2.05], [PX[0], 0.08, PX[1]], 42]]],
      [tN, [[tN, [-1.75, 1.85, 3.1], [0.3, 1.3, -0.45], 44], [TE, [-1.5, 1.78, 2.75], [0.3, 1.3, -0.45], 44]]]], t, { wackeln: i2(t) });
    function i2(x) { return x > tSt && x < tN ? 0.0015 : 0.005; }
    const geht = i === 0, still = t > tSt - 0.1 && t < tN, z = misch(4.3, 1.9, klemm((t - t0) / (tA - t0))), mi = redet(plan, t, tF, tQ + 0.05) + redet(plan, t, tW - 0.05, TE), ch = redet(plan, t, tN, tW - 0.2);
    m.g.position.set(geht ? 0.05 : MP[0], geht ? 0 : ST, geht ? z : MP[1]); const zg = i === 4 && t > tW + 0.3;
    m.zeige({ ...(geht ? { haltung: 'geht', laufphase: (4.3 - z) / (0.96 * 0.64), nach: cam, arme: 'locker' } : i === 1 ? { haltung: 'verschraenkt', schaut: cam } : { haltung: zg ? 'steht' : 'verschraenkt', nach: i === 2 ? new V(3, 1.4, 0.3) : i === 4 ? new V(-3, 1.4, 0.2) : chef.g, ...(zg ? { arme: { l: 'inhueften' }, hand: { [cam.position.x < 0 ? 'l' : 'r']: { ziel: new V(0.2, CT + 0.34, -0.05), form: 'finger', vor: true } } } : {}) }), schaut: geht || i === 1 ? cam : i === 2 ? new V(3, 1.9, 0.3) : i === 4 ? new V(-3, 1.9, 0.3) : chef.g, gesicht: geht ? { augen: 'offen', brauen: 'normal', mund: 'laecheln' } : i === 1 ? { augen: 'offen', brauen: 'frech', mund: 'grinsen' } : { augen: still ? 'halb' : 'offen', brauen: 'skeptisch', mund: 'schief' }, sprechen: mi, kopfneig: still ? 0 : 0.06 * Math.sin(t * 2.6), stoss: i === 1 ? 0.25 * stoss(t, tA + 0.15, 0.5, 4) : 0, vorne: i === 1 ? H.luecke(1) : undefined }, cam, t);
    chef.g.position.set(...CP); chef.zeige({ haltung: 'steht', bodenschatten: false, sichtbar: i !== 3, nach: i === 1 || geht ? undefined : m.g, schaut: m.g, arme: { l: 'inhueften' }, haelt: { r: H.schaufelHand(1) }, hand: { r: [0.52, 1.14] }, gesicht: still ? { augen: 'weit', brauen: 'hoch', mund: 'strich' } : i === 4 ? { augen: 'weit', brauen: 'sorge', mund: 'wellig' } : i === 2 ? { augen: t > tQ - 0.6 ? 'weit' : 'offen', brauen: 'hoch', mund: t > tQ - 0.6 ? 'klein' : 'laecheln' } : { augen: 'strahlend', mund: 'laecheln' }, blick: i === 4 && t < tW ? [0.9 * Math.sin(t * 5), 0.3] : undefined, sprechen: ch, schweiss: t > tQ ? 0.5 + 0.5 * klemm(t - tQ) : 0, kopfneig: still ? 0 : 0.05 * Math.sin(t * 2) }, cam, t);
    if (geht) { L.zeige(cam, t, { schlange: false, kunden: false }); [[-0.86, 2.95], [0.92, 3.1], [1.7, 4.6]].forEach(([x, zz], k) => { const f = L.K[k], b = L.E[k]; f.g.position.set(x, 0, zz); b.g.visible = true; b.g.rotation.set(0, 0, 0); b.g.position.set(x + (k ? 0.05 : -0.05), [0.5, 0.25, 0.06][k], zz - b.ro - 0.06); b.g.lookAt(cam.position.x, b.g.position.y, cam.position.z); b.g.updateMatrixWorld(true); f.zeige({ haltung: 'steht', nach: cam, schaut: m.g, hand: umarmt(b, cam, 0.45), gesicht: { augen: 'offen', brauen: 'hoch', mund: 'klein' }, kopfneig: 0.05 * Math.sin(t * 2 + k) }, cam, t); }); }
    else L.zeige(cam, t, { schlange: i !== 1, kunden: i === 2 || i === 3, fn: () => (i >= 2 ? { schaut: t > tQ ? chef.g : m.g, ...(still ? { kopfneig: 0, neigung: 0 } : {}), gesicht: { augen: 'weit', brauen: 'hoch', mund: still ? 'strich' : 'klein' } } : {}), kn: () => ({ schaut: chef.g, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'strich' } }) });
    const s = t - f0, w = H.wurf(Math.max(0, s), 1.5, [0.05, 0, 0.1], { boden: 0.045, prall: 0.45, reib: 0.6 }); k1.visible = i === 3; k1.position.set(PX[0] - 0.05 + w.x, w.y, PX[1] - 0.06 + w.z); k1.rotation.set(Math.min(s, 1.4) * 5, 1, Math.min(s, 1.4) * 4);
    ringe.forEach((r, k) => { const u = klemm((t - tL - k * 0.22) / 0.7); r.visible = i === 3 && u > 0 && u < 1; r.position.set(PX[0], 0.016 + k * 0.001, PX[1]); r.scale.setScalar(0.08 + 0.62 * u); r.material.opacity = 0.75 * (1 - u) * (1 - k * 0.25); });
    o.zeige(t, { ruhig: still });
  } };
} });
export const teil2 = (plan) => [reihe(plan), mia(plan)];
