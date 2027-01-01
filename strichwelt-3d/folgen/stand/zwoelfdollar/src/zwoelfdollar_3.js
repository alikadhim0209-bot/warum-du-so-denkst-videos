// Folge "zwoelfdollar", Teil 3: der Scheck, 6006,13 wird Google, die Kinder, wieder nachts (Einstellungen 23 bis 31)
import * as H from './zwoelfdollar_hilfe.js';
import { THREE, V, PI, SAMI, KINDER, LN, LT, ZS, klemm, weich, stoss, misch, Kamera, schnitte, effekt, Figur, IchHaende, redet } from './zwoelfdollar_hilfe.js';
const BZ = [0.62, 0.78, 1.1]; // Scheck: Mitte
const scheckSz = (plan) => ({ id: 'scheck', ab: plan.an('Sechstausendsechs') - 0.06, bau(R, plan, S) {
  const o = H.zimmer(R), cam = new Kamera(46), sa = new Figur(SAMI, { licht: LN }), sk = new H.Scheck(o.W), l = new THREE.PointLight(0xffe0a0, 1.2, 3.5, 1.4); l.position.set(BZ[0], 1.7, 2.4); o.scene.add(sa.g, sk.g, l); sk.g.position.set(...BZ); o.schirm.zeige('leer', { s: 1 }); o.stuhl.position.x = -0.35;
  const tK = plan.an('Komische') - 0.05, tS = plan.an('Schau mal') - 0.05, W = [plan.an('Sechs', 1), plan.an('null', 1), plan.an('null', 2), plan.an('sechs', 2), plan.an('eins'), plan.an('drei')], tR = W[0] - 0.12, tD = plan.an('Da steht', 2), tG = plan.an('Google', 2);
  const gl = W.map((w, i) => effekt.glanz({ ort: () => sk.k[i].getWorldPosition(new V()).add(new V(0, 0.12, 0.08)).toArray(), t0: w + 0.12, dauer: 0.4, groesse: 0.22 })), kf = effekt.konfetti({ ort: [BZ[0], 1.9, 0.6], t0: tG, n: 220, hoch: 1.6, weit: 1.7, radius: 0.3, dauer: 0.3 }); o.scene.add(kf.g, ...gl.map((q) => q.g));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = BZ[0], i = schnitte(cam, [
      [S.ab, [[S.ab, [x - 0.5, 1.2, 4.7], [x, 0.9, 1], 46], [tK, [x - 0.2, 1.2, 4.4], [x, 0.91, 1], 46]]],
      [tK, [[tK, [x + 1.0, 1.75, 4.65], [x + 0.03, 0.95, 0.9], 46], [tS, [x + 0.65, 1.65, 4.5], [x + 0.02, 0.95, 0.9], 46]]],
      [tS, [[tS, [x, 1.2, 5.6], [x, 0.95, 1], 46], [tR, [x, 1.0, 4.62], [x, 0.84, 1], 46]]],
      [tR, [[tR, [x, 0.9, 4.5], [x, 0.8, 1.1], 46], [tD, [x, 0.88, 4.34], [x, 0.8, 1.1], 46], [S.bis, [x, 0.88, 4.28], [x, 0.82, 1.1], 46]], { wackeln: 0.003, schlag: 0.25 * stoss(t, tG, 0.5, 6) }]], t);
    const U = W.map((w) => klemm((t - w + 0.02) / 0.34)), zu = weich(tD - 0.05, tD + 0.3, t), kipp = i === 1 ? 0.1 * Math.sin(t * 3.2) : 0, rein = weich(S.ab, S.ab + 0.35, t); sk.zeige(U, zu, t > tG ? Math.exp(-(t - tG) * 2.2) : 0);
    sk.g.position.set(x, BZ[1] + 0.008 * Math.sin(t * 2.4) + 0.05 * Math.max(0, stoss(t, tG, 0.6, 2)), BZ[2] + (i === 2 ? 0.0 : 0)); sk.g.rotation.set(i === 1 ? -0.12 : 0, 0, kipp); sk.g.scale.setScalar(misch(0.4, 1, rein) * (1 + 0.05 * Math.sin(rein * PI)));
    sa.g.position.set(x, 0, 0.92); const a = i === 3 && t > tD, hl = sk.rand(-1), hr = sk.rand(1);
    sa.zeige({ haltung: 'steht', gurt: H.druck, hand: { l: { ziel: hl, form: 'faust', vor: true }, r: { ziel: hr, form: 'faust', vor: true } }, ...(i === 1 ? { nick: 0.25, blick: [0.2 * Math.sin(t * 5), 0.9] } : i === 3 && t < tD ? { nick: 0.2, blick: [misch(-0.8, 0.8, klemm((t - W[0]) / (W[5] - W[0]))), 1] } : { schaut: cam }), gesicht: i === 0 ? { augen: t > plan.an('dreizehn') ? 'gross' : 'strahlend', brauen: 'hoch', mund: 'grinsen' } : i === 1 ? { augen: 'offen', brauen: 'skeptisch', mund: 'schief' } : i === 2 ? { augen: 'halb', brauen: 'frech', mund: 'laecheln' } : a ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : { augen: 'gross', brauen: 'hoch', mund: U.filter((u) => u > 0.5).length > 3 ? 'offen' : 'klein' }, kopfneig: i === 1 ? 0.14 * Math.sin(t * 3.2) : 0.04 * Math.sin(t * 2.3) }, cam, t);
    for (const q of gl) q.zeige(t, cam); kf.zeige(t, cam);
  } };
} });

const morgenSz = (plan) => ({ id: 'morgen', ab: plan.an('Und Sami') - 0.05, bau(R, plan, S) {
  const o = H.zimmer(R, { st: 'morgen' }), cam = new Kamera(46), sa = new Figur(SAMI, { licht: LT }), sk = new H.Scheck(o.W); o.scene.add(sa.g, sk.g); o.schirm.zeige('suche', { s: 'sami', an: true }); o.stuhl.position.x = -0.3; const tW = plan.an('Will das') - 0.03, tN = plan.an('gar nicht');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[S.ab, [[S.ab, [1.05, 1.2, 4.2], [0.5, 1.02, 0.7], 46], [S.bis, [0.58, 1.25, 3.9], [0.5, 1.02, 0.7], 46]]]], t);
    const u = weich(tW, tN + 0.25, t); sk.g.scale.setScalar(0.62); sk.g.position.set(misch(0.5, 0.36, u), misch(0.78, 0.84, u), misch(1.0, 1.2, u)); sk.g.rotation.set(0, 0.1, 0.08 * u + 0.02 * Math.sin(t * 3)); sk.zeige([0, 0, 0, 0, 0, 0], 0);
    sa.g.position.set(0.85, 0, 0.7); const k = t > tW ? Math.sin((t - tW) * 9) * (1 - 0.6 * u) : 0;
    sa.zeige({ haltung: 'steht', gurt: H.druck, hand: { l: { ziel: sk.rand(0.55, 0.12), form: 'faust', vor: true }, r: { ziel: [0.5, 0.98 + 0.03 * Math.sin(t * 8)], form: 'offen' } }, schaut: cam, gier: undefined, kopfneig: 0.1 * k, gesicht: { augen: t > tN ? 'strahlend' : 'zu', brauen: 'hoch', mund: t > tN ? 'laecheln' : 'klein' } }, cam, t);
  } };
} });

const klasseSz = (plan) => ({ id: 'klasse', ab: plan.an('Er schenkt') - 0.05, bau(R, plan, S) {
  const o = H.klasse(R), cam = new Kamera(48), sa = new Figur(SAMI, { licht: LT }), ki = KINDER.map((k) => new Figur(k, { licht: LT })), s1 = new H.Scheck(o.W), s2 = new H.Scheck(o.W), arm = new H.Arm(0.11), tD = plan.an('Da legt') - 0.05, tS = plan.an('Summe'), tK = plan.an('Kindern'), tL = plan.an('noch mal'); o.scene.add(sa.g, s1.g, s2.g, arm.g, ...ki.map((k) => k.g));
  const kf = effekt.konfetti({ ort: [0, 2.2, 0.2], t0: tL, n: 200, hoch: 1.2, weit: 1.6, radius: 0.3, dauer: 0.3 }); o.scene.add(kf.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [S.ab, [[S.ab, [-0.5, 1.05, 4.2], [0, 0.92, 0], 48], [tD, [-0.25, 1.15, 4.6], [0, 0.92, 0], 48]]],
      [tD, [[tD, [0.5, 1.7, 5.5], [0.14, 1.12, 0], 48], [S.bis, [0.2, 1.5, 4.9], [0.06, 1.08, 0], 48]], { schlag: 0.2 * stoss(t, tL, 0.4, 6) }]], t);
    const geb = weich(S.ab + 0.1, tK, t), hop = (k) => Math.abs(Math.sin(t * 5.2 + k * 1.3)) * 0.07 * (t > tK ? 1 : 0.2);
    s1.g.scale.setScalar(0.8); s1.g.position.set(0, misch(0.75, 0.68, geb), 0.62); s1.g.rotation.z = 0.02 * Math.sin(t * 3); s1.zeige([0, 0, 0, 0, 0, 0], 0);
    const fu = new V(1.45, 1.75, -2.25), zi = new V(0, 2.2, -0.05), rein = weich(tD + 0.15, tS + 0.1, t), weg = weich(tL + 0.15, tL + 0.6, t), h = arm.zeige([fu, new V(1.4, 2.4, -1.3), new V(1.05, 2.55, -0.5), zi.clone().add(new V(0.45, 0.24, 0.02))], i ? Math.max(0, rein * (1 - weg)) : 0); s2.g.visible = i === 1 && rein > 0.06; s2.g.scale.setScalar(0.74); s2.g.position.copy(weg > 0 ? zi : h.clone().add(new V(-0.45 * rein, -0.24, 0.04)).lerp(zi, weich(0.85, 1, rein))); s2.g.rotation.set(0, 0, 0.12 * Math.sin(t * 7) * (1 - rein) - 0.03); s2.zeige([0, 0, 0, 0, 0, 0], 0);
    const da = i === 1 && rein > 0.95;
    sa.g.position.set(0, 0, -0.15); sa.zeige({ haltung: 'steht', gurt: H.druck, schaut: i === 1 && rein < 0.9 && t > tD + 0.3 ? new V(1.2, 2.0, 1.2) : cam, hand: i === 0 ? { l: { ziel: geb < 1 ? s1.rand(-0.6, 0.3) : [-0.5, 1.0], form: 'offen', vor: geb < 1 }, r: { ziel: geb < 1 ? s1.rand(0.6, 0.3) : [0.5, 1.0], form: 'offen', vor: geb < 1 } } : da ? { l: { ziel: s2.rand(-1, -0.2), form: 'faust', vor: true }, r: { ziel: s2.rand(1, -0.2), form: 'faust', vor: true } } : { l: [-0.5, 0.95], r: [0.5, 0.95] }, gesicht: i === 1 && !da ? { augen: 'weit', brauen: 'hoch', mund: 'offen' } : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 2.5) }, cam, t);
    ki.forEach((k, n) => { const v = n < 2, s = n % 2 ? 1 : -1; k.g.position.set(s * (v ? 0.74 : 0.92), 0, v ? 0.5 : -0.75); k.zeige({ haltung: 'steht', gurt: H.gurte(['#c0392b', '#2f6fb8', '#3a7a5a', '#8a4fa8'][n]), versatz: [0, v ? 0 : hop(n)], haelt: v ? undefined : { [s > 0 ? 'r' : 'l']: { was: 'notizbuch', text: ['', '', 'ABC', '1+1'][n], gross: 1.3 } }, hand: v ? { [s > 0 ? 'l' : 'r']: { ziel: s1.rand(s * 0.97, -0.3), form: 'faust', vor: true }, [s > 0 ? 'r' : 'l']: { ziel: [s * 0.38, 0.72 + 0.05 * Math.sin(t * 9 + n)], form: 'offen' } } : { [s > 0 ? 'r' : 'l']: { ziel: [s * 0.34, 1.2 + 0.05 * Math.sin(t * 8 + n)], form: 'faust' }, [s > 0 ? 'l' : 'r']: { ziel: [-s * 0.3, 0.5], form: 'faust' } }, ...(Math.sin(t * 1.7 + n * 2) > -0.3 ? { schaut: cam } : { gier: -s * 0.5, blick: [-s, -0.3] }), sprechen: 0.35 + 0.35 * Math.sin(t * 12 + n * 2), gesicht: { augen: n % 2 ? 'gross' : 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.08 * Math.sin(t * 4 + n) }, cam, t); });
    kf.zeige(t, cam);
  } };
} });

const endeSz = (plan) => ({ id: 'ende', ab: plan.an('Und was machst') - 0.06, bau(R, plan, S) {
  const o = H.zimmer(R), cam = new Kamera(46), sa = new Figur(SAMI, { licht: LN }), { schirm, tast } = o; o.scene.add(sa.g); const tG = plan.an('Genau') - 0.05, tT = plan.an('Du tippst') - 0.06, tM = plan.an('Man weiß') - 0.06, kq = tast.g.quaternion.clone(), kp = tast.g.position.clone(), zq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.95, 0, 0));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [S.ab, [[S.ab, [0.55, 1.45, 3.1], [-0.08, 1.14, 0], 44], [tT, [0.3, 1.4, 2.15], [0.0, 1.2, 0], 44]]],
      [tT, [[tT, [0.15, 1.5, 3.15], [-0.05, 1.08, 0.3], 48], [tM, [0.1, 1.5, 2.75], [-0.05, 1.06, 0.3], 48]]],
      [tM, [[tM, [1.26, 1.4, 2.6], [-0.46, 1.12, 0.02], 44], [S.bis, [1.42, 1.44, 2.82], [-0.45, 1.1, 0.02], 44]]]], t);
    schirm.zeige('tipp', { s: '', an: Math.sin(t * 9) > 0 }); const u = i === 1 ? weich(tT + 0.1, plan.an('aus Spaß', 2), t) : 0; tast.g.position.copy(kp).lerp(new V(0, 1.0, 0.78 + 0.1 * u), u).add(new V(0, 0.12 * Math.sin(u * PI) + 0.01 * Math.sin(t * 3) * u, 0)); tast.g.quaternion.copy(kq).slerp(zq, u); tast.tippt(t, i === 1 && u > 0.9);
    H.setz(sa); const P = { haltung: 'sitzt', sitzhoehe: H.SITZ, gurt: H.druck, schaut: cam, kopfneig: 0.05 * Math.sin(t * 2.2) };
    if (i === 0) Object.assign(P, { hand: { l: { ziel: t > tG ? [-0.3, 0.72] : tast.ort(0.18, 0.02), form: 'faust', vor: true }, r: t < tG ? { ziel: [0.5, 0.98 + 0.03 * Math.sin(t * 6)], form: 'finger', zeig: 1.1 } : { ziel: [0.5, 1.0], form: 'daumen' } }, gesicht: t > tG ? { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' } : { augen: 'halb', brauen: 'hoch', mund: 'schief' }, nick: t > tG ? 0.2 * Math.abs(Math.sin((t - tG) * 7)) : 0 });
    else if (i === 1) Object.assign(P, { hand: { l: { ziel: tast.ort(-0.31, 0.05, 0.02), form: 'faust', vor: true }, r: { ziel: u > 0.25 ? tast.ort(0.31, 0.05, 0.02) : tast.ort(0.2, 0.1, 0.03), form: 'faust', vor: true } }, gesicht: { augen: 'offen', brauen: Math.sin(t * 5) > 0 ? 'hoch' : 'frech', mund: 'grinsen' } });
    else { const z = t > plan.an('ja', 2) ? 1 : 0; Object.assign(P, { richtung: -0.3, hand: { l: { ziel: schirm.punkt(1080, 560, 0.03), form: 'finger', zeig: 2.9, vor: true, ellbogen: 1 }, r: { ziel: [0.3, 0.72], form: 'faust', vor: true } }, gesicht: { augenL: z ? 'zu' : 'offen', augenR: 'offen', augen: 'offen', brauen: 'frech', mund: 'grinsen' } }); }
    sa.zeige(P, cam, t);
  } };
} });
export const teil3 = (plan) => [scheckSz(plan), morgenSz(plan), klasseSz(plan), endeSz(plan)];
