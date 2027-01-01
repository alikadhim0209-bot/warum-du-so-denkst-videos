// Folge "klopapier", Teil 3: Laden und Kabine (Einstellungen 18 bis 24)
import * as H from './klopapier_hilfe.js';
import { THREE, V, PI, HEINZ, CHEF, LICHT, NACHBARN, PASSANTEN, klemm, weich, stoss, misch, Kamera, schnitte, effekt, Figur, redet, variante, Band, bogen, EX, WCX, LZ } from './klopapier_hilfe.js';

const ladenSz = (plan) => ({ id: 'laden', ab: plan.an('Also marschieren sie') - 0.06, bau(R, plan, S) {
  const o = H.laden(R), W = o.W, cam = new Kamera(48), he = new Figur(HEINZ, { licht: LICHT }), nb = NACHBARN.map((n) => new Figur(n, { licht: LICHT })), ch = new Figur(CHEF, { licht: LICHT }), ku = [variante(PASSANTEN[2], { farbe: '#d8447c' }), variante(PASSANTEN[7], { farbe: '#2f8fb0' })].map((l) => new Figur(l, { licht: LICHT })), lu = new H.Lupe(W), zt = new H.Zaehltafel(W);
  const t0 = S.ab, tH = plan.an('Mit Lupe') - 0.08, tA = plan.an('Hundertzwölf'), tB = plan.an('hundertdreizehn'), tP = plan.an('Plötzlich zählt der') - 0.08, tF = plan.an('Da muss der') - 0.08, tK = plan.an('Ganz dringend') + 0.1;
  const papier = [[-1.5, -1.6, 0.5, 0.35, 11], [0.4, -2.3, 0.6, 0.3, 12], [1.9, -0.9, 0.55, 0.4, 13], [-2.5, 0.6, 0.6, 0.35, 14]].map(([x, z, r, h, s]) => H.papierberg(W, { ort: [x, 0, z], rx: r, rz: r * 0.8, h, n: 70, seed: s })), sch = H.schlangen([[[-3.3, 1.5, -1], [-2.7, 1.1, -0.9], [-2.2, 0.5, -0.6], [-1.6, 0.03, -0.2], [-0.8, 0.03, 0.3], [0.1, 0.03, 0.1]], [[3.4, 1.9, -1.6], [2.8, 1.5, -1.5], [2.3, 0.7, -1.2], [1.6, 0.03, -0.6], [0.9, 0.03, 0.1], [0.3, 0.03, 0.8]]]);
  o.scene.add(he.g, ch.g, lu.g, zt.g, ...nb.map((n) => n.g), ...ku.map((n) => n.g), ...papier, ...sch); const rh = nb.concat(ku).map((_, i) => H.rolleHand(36 + 6 * (i % 3), false, i + 3));
  const RE = [[-0.62, -2.3], [0.95, -1.5], [-0.05, -3.5], [1.5, -3.1], [-1.15, -0.7]], ZU = [[-1.9, -2.6], [1.85, -1.9]];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [0.35, 0.8, 1.2], [1.05, 1.3, -3.4], 50], [tH, [0.15, 0.95, 2.6], [0.6, 1.2, -1.5], 50]]],
      [tH, [[tH, [0.5, 1.35, 3.3], [0.1, 1.12, 0], 46], [tP, [0.2, 1.3, 3.1], [0.15, 1.13, 0], 46]]],
      [tP, [[tP, [0.9, 2.1, 3.0], [0.1, 1.1, -2], 54], [tF, [0.2, 2.7, 4.3], [0.0, 0.95, -2], 54]]],
      [tF, [[tF, [0.5, 1.25, 0.3], [0.95, 1.2, -2.2], 50], [tK, [-0.75, 1.3, -0.5], [-1.2, 1.15, -3.9], 50], [S.bis, [-0.95, 1.3, -0.65], [-1.22, 1.16, -4.1], 50]]]], t);
    for (const p of [...papier, ...sch]) p.visible = i >= 2;
    // Heinz vorneweg
    const v = 0.96, zA = misch(-5.2, -1.0, klemm((t - t0) / (tH - t0))), xA = misch(EX, 0.55, weich(-4, -1.4, zA)), lau = i === 0;
    if (lau) he.g.position.set(xA, 0, zA); else if (i === 1) he.g.position.set(-0.1, 0, 0); else he.g.position.set(i === 3 ? 2.9 : 0.2, 0, -0.9);
    const hp = he.g.position, lp = lau ? [-0.52, 0.94 + 0.03 * Math.sin(t * 9)] : i === 1 ? [-0.4, 0.98 + 0.02 * Math.sin(t * 3)] : [-0.5, 1.0]; lu.g.position.set(hp.x + lp[0], lp[1], hp.z + 0.3); lu.k.rotation.z = lau ? 0.1 : -0.25; lu.g.visible = true; lu.g.updateMatrixWorld(true); const gr = lu.k.localToWorld(new V(0, -lu.r * 2.3, 0));
    const zaehl = t < tA - 0.04 ? 108 + Math.floor(3.999 * klemm((t - tH) / (tA - 0.04 - tH))) : t < tB ? 112 : 113; zt.setze(zaehl); zt.g.visible = i === 1; zt.g.position.set(0.52, 0.92 + 0.05 * stoss(t, tB, 0.5, 4), 0.25); zt.g.rotation.y = -0.1;
    he.zeige({ gurt: H.hemd, haltung: lau ? 'geht' : 'steht', laufphase: zA / 0.9, hand: { l: { ziel: gr, form: 'faust', vor: true }, r: i === 1 ? { ziel: new V(0.44, 0.73 + 0.05 * stoss(t, tB, 0.5, 4), 0.3), form: 'faust', vor: true } : lau ? [0.5, 0.85 + 0.08 * Math.sin(t * 9)] : { ziel: [0.45, 0.85 + 0.06 * Math.sin(t * 6)], form: 'finger' } }, schaut: i === 1 && Math.sin(t * 2.2) > 0.1 && t < tB ? new V(-0.4, 1, 0.6) : cam, sprechen: i === 1 ? redet(plan, t, tA, plan.ende('hundertdreizehn')) : i === 2 ? 0.4 + 0.4 * Math.sin(t * 12) : 0, gesicht: { augen: i === 1 ? 'weit' : 'gross', brauen: lau ? 'wuetend' : 'hoch', mund: lau ? 'klein' : 'offen' }, kopfneig: 0.05 * Math.sin(t * 2.6) }, cam, t);
    // Nachbarn und Kunden
    const zeig = (n, k, x, z, lauf) => { const ph = t * 5.4 + k * 1.3; n.g.position.set(x, 0, z); n.zeige({ sichtbar: i >= 2 || k < 5, haltung: lauf ? 'geht' : 'steht', laufphase: z / 0.96 + k * 0.3, haelt: { l: rh[k] }, hand: { l: { ziel: [-0.32, 0.88 + 0.01 * Math.sin(ph)], form: 'faust', vor: true }, r: lauf ? [0.45, 0.85 + 0.07 * Math.sin(ph)] : { ziel: [0.08 + 0.12 * Math.sin(ph), 0.78 + 0.09 * Math.cos(ph)], form: 'finger', vor: true } }, schaut: i === 3 ? (t < tK ? ch.g : cam) : cam, sprechen: lauf ? 0 : 0.35 + 0.35 * Math.sin(t * 11 + k * 2), gesicht: { augen: 'offen', brauen: lauf ? 'wuetend' : 'hoch', mund: lauf ? 'klein' : 'offen' }, kopfneig: 0.06 * Math.sin(ph * 0.5) }, cam, t); };
    nb.forEach((n, k) => { if (lau) { const z = zA - 0.95 - Math.floor(k / 2) * 0.95, d = (k % 2 ? 0.64 : -0.64) * weich(-4.4, -2.6, z); zeig(n, k, misch(EX, 0.55, weich(-4, -1.4, z)) + d + (z < -4 ? (k % 2 ? 0.3 : -0.3) : 0), z, true); } else { const [x, z] = i === 1 ? [[-1.1, -2.2], [0.8, -2.0], [-0.35, -2.9], [1.7, -2.7], [2.0, -1.4]][k] : i === 3 ? [[-2.6, -2.2], [0.95, -3.1], [0.35, -3.6], [1.75, -3.2], [1.6, -2.0]][k] : RE[k]; zeig(n, k, x, z, false); } });
    ku.forEach((n, k) => { const [x, z] = i === 3 ? [[-2.9, -3.0], [2.5, -2.4]][k] : ZU[k]; zeig(n, 5 + k, x, z, false); });
    // Filialleiter: rennt zum Kunden-WC, greift die Klinke
    const u = klemm((t - tF + 0.1) / (tK - tF + 0.1)), ab = u >= 1, auf = weich(tK + 0.15, tK + 0.55, t); o.tuer(auf * 0.85); const xc = misch(1.3, WCX + 0.62, u), zc = misch(-1.9, -3.66, u); ch.g.position.set(xc, 0, zc + 0.02); const kl = o.griff();
    ch.zeige({ sichtbar: i === 3 || i === 0 ? i === 3 : false, haltung: ab ? 'steht' : 'rennt', laufphase: -xc / 1.5, nach: ab ? undefined : PI, hand: ab ? { l: { ziel: kl, form: 'faust', vor: true }, r: { ziel: [0.3, 0.62], form: 'faust', vor: true } } : { l: { ziel: [-0.3, 0.62], form: 'faust', vor: true }, r: { ziel: [0.34, 0.6], form: 'faust', vor: true } }, schaut: ab && t > tK + 0.5 ? cam : new V(WCX, 1.3, -2.6), gesicht: { augen: 'gekniffen', brauen: 'traurig', mund: 'zaehne' }, schweiss: 0.9, stoss: 0.12 * Math.sin(t * 24), kopfneig: 0.06 * Math.sin(t * 9), fuss: undefined }, cam, t); o.zeige(t);
  } };
} });

const seiteSz = (plan) => ({ id: 'seite', ab: plan.an('Kurz darauf') - 0.06, bau(R, plan, S) {
  const o = H.bad(R, { laden: true, seite: true }), cam = new Kamera(46), he = new Figur(HEINZ, { licht: LICHT }), ch = new Figur(CHEF, { licht: LICHT }), bl = H.einBlatt(); o.ro.setze(0.05); o.ro.g.visible = false; o.st.zeige(0); o.scene.add(he.g, ch.g, bl);
  // Front der Kabine fuer den Blick von aussen: geschlossene Tuer, Spalt unten
  const front = new THREE.Group(), B = new H.Bau(o.W); for (const x of [-1.62, 1.95]) B.kasten('glanz', [1.9, 1.72, 0.05], [x, 1.14, 1.035], { c: 0xe0cfa6 }); for (const x of [-0.64, 0.97]) { B.kasten('glanz', [0.1, 2.02, 0.09], [x, 1.01, 1.04], { c: 0xf4f2ec }); } B.kasten('metall', [7, 0.06, 0.1], [0, 2.03, 1.03], { c: 0xc9ced8 }); B.kasten('farbe', [1.48, 1.7, 0.05], [0.165, 1.15, 1.06], { c: 0x2f7f9a }); for (const [y, h] of [[0.72, 0.6], [1.5, 0.72]]) B.kasten('farbe', [1.2, h, 0.012], [0.165, y, 1.09], { c: 0x4aa3c2 }); B.kasten('glanz', [0.06, 0.16, 0.03], [-0.47, 1.1, 1.1], { c: 0xd5d9e2 }); B.stange('metall', 0.02, [-0.47, 1.1, 1.13], [-0.3, 1.1, 1.13], { c: 0xd5d9e2 }); B.kasten('farbe', [8, 3, 0.05], [0, 1.5, -1.1], { c: 0xe9dcc0 }); front.add(B.fertig());
  const ws = H.tafel(0.62, 0.24, [['WC', 1, '#fff']], { grund: '#12835a', rand: '#fff', leucht: 0.35, px: 700 }), be = H.tafel(0.5, 0.13, [['BESETZT', 1, '#fff']], { grund: '#c8203a', leucht: 0.35, px: 800 }); ws.position.set(0.165, 1.66, 1.1); be.position.set(0.165, 1.36, 1.1); front.add(ws, be); o.scene.add(front);
  const t0 = S.ab, tH = plan.an('Hallo'), tR = plan.an('Die Rolle ist leer'), tS = plan.an('Heinz schiebt') - 0.06, tU = plan.an('unter der Tür');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [3.4, 1.35, 0.1], [-0.4, 1.02, -0.22], 48], [tS, [2.55, 1.2, -0.3], [-0.4, 1.02, -0.36], 46]]],
      [tS, [[tS, [-0.3, 0.72, 5.1], [-0.26, 0.98, 1], 46], [S.bis, [-0.2, 0.58, 4.7], [-0.22, 0.88, 1], 46]]]], t);
    front.visible = i === 1;
    const leer = weich(tH - 0.1, tH + 0.3, t); ch.g.position.set(-0.02, 0, -0.5); ch.zeige({ haltung: 'sitzt', sitzhoehe: 0.48, haelt: { l: H.kern }, hand: { l: { ziel: [-0.52, misch(0.62, 0.8, leer) + 0.02 * Math.sin(t * 12)], form: 'faust', vor: true }, r: { ziel: [0.42, 0.62 + 0.1 * leer], form: 'offen', vor: true } }, schaut: i ? bl : t < tH - 0.2 ? cam : new V(0, 1.1, 3), sprechen: redet(plan, t, tH, plan.ende('ist leer')), gesicht: { augen: 'weit', brauen: 'traurig', mund: i ? 'staunen' : 'wellig' }, kopfneig: 0.06 * Math.sin(t * 3.1) }, cam, t);
    const u = weich(tU - 0.75, tU + 0.55, t), zb = misch(1.62, 0.3, u); bl.position.set(0.12, 0.01 + 0.006 * Math.sin(t * 20) * (u > 0 && u < 1 ? 1 : 0), zb); bl.rotation.y = 0.1 * Math.sin(zb * 5); bl.scale.setScalar(1.35);
    const hand = new V(0.0, 0.06, Math.max(1.2, zb + 0.06)); he.g.position.set(-0.72, 0, 1.66); he.zeige({ sichtbar: i === 1, gurt: H.hemd, haltung: 'kniet', hand: { r: { ziel: hand, form: 'finger', vor: true }, l: { ziel: [-0.42, 0.62], form: 'faust' } }, schaut: t < tU - 0.5 ? cam : new V(1.6, 0.8, 3.0), gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 2.5) }, cam, t);
  } };
} });

const endeSz = (plan) => ({ id: 'ende', ab: plan.an('Ein einziges') - 0.06, bau(R, plan, S) {
  const o = H.bad(R, { laden: true }), cam = new Kamera(44), ch = new Figur(CHEF, { licht: LICHT }), st = H.stift3d(o.W), bl = H.einBlatt(), tU = plan.an('Und sagt'), tZ = plan.an('Zähl nach') - 0.02, tN = plan.ende('nach'); o.ro.setze(0.05); o.st.dick = 2.5; o.st.g.position.set(1.16, 0.74, -0.985); o.st.g.updateMatrixWorld(true); const pl = H.plakat(0.36, 0.44); pl.position.set(0.5, 1.83, -0.985); o.scene.add(ch.g, st, bl, pl);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[S.ab, [[S.ab, [-0.02, 1.1, 2.55], [0.03, 1.02, -0.5], 44], [S.bis, [0.02, 1.2, 2.9], [0.08, 1.1, -0.5], 44]]]], t);
    const s0 = tN - 0.12, n = klemm((t - s0) / 0.35); o.st.zeige(n); const hin = weich(tZ + 0.02, s0 - 0.02, t) * (1 - 0.8 * weich(s0 + 0.38, s0 + 0.75, t)), sp = o.st.spitze(Math.max(n, 0.001)), ruh = new V(0.5, 0.72, -0.1), p = ruh.clone().lerp(sp, hin); const gr = H.fuehre(st, p, [-0.3, -0.75, 0.6], 0.09);
    const h = new V(-0.4, 0.84 + 0.1 * weich(S.ab, S.ab + 0.5, t), -0.05); bl.position.set(h.x - 0.02, h.y + 0.13, h.z - 0.02); bl.rotation.set(PI / 2 - 0.1, 0, 0.1 * Math.sin(t * 3)); 
    ch.g.position.set(0, 0, -0.42); ch.zeige({ haltung: 'sitzt', sitzhoehe: 0.48, hand: { l: { ziel: h, form: 'faust', vor: true }, r: { ziel: gr, form: 'faust', vor: true } }, schaut: t < tU ? bl : t < tZ + 0.5 ? cam : t < s0 + 0.5 ? new V(1.5, 1.15, 1.6) : cam, gesicht: { augen: t < tU ? 'weit' : t > s0 + 0.5 ? 'muede' : 'weit', brauen: 'traurig', mund: t > s0 ? 'wellig' : 'staunen' }, kopfneig: 0.05 * Math.sin(t * 2.4) }, cam, t);
  } };
} });
export const teil3 = (plan) => [ladenSz(plan), seiteSz(plan), endeSz(plan)];
