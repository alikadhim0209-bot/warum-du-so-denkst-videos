// Folge "falschrum", Teil 2: die Brille, der Drache, der Hase, der stille Moment, das M
import { Kamera } from './folge.js';
import { IchHaende } from './figur.js';
import * as H from './falschrum_hilfe.js';
import { V, THREE, h, F, klemm, weich, stoss, misch, feder, schnitte, licht, welt, SH, BZ } from './falschrum_hilfe.js';
import { bettszene, NAH, PX, EX, gross } from './falschrum_1.js';
const PI = Math.PI;
// ---------- 6: Brille auf, der Drache ----------
const auf = (plan) => ({ id: 'auf', ab: plan.an('Papa schluckt') - 0.06, bau(R, plan, S) {
  const { o, cam, bu, buch, P, E, L } = bettszene(R), br = H.brilleding(o, 0.33), dr = H.drache(o, 1.16), tS = plan.an('Er setzt') - 0.06, tU = plan.an('auf', 2), tL = plan.an('Und er liest') - 0.06, tG = plan.an('gefährlichen') - 0.06, tF = plan.an('Drachen');
  const fl = new THREE.PointLight(0xff8a30, 0, 4, 1.4); fl.position.set(0.3, 2.0, 0); o.add(fl);
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.1, 1.22, 1.45], [-0.17, 1.12, BZ], 46], [tS, [-0.13, 1.21, 1.25], [-0.17, 1.12, BZ], 46]]],
      [tS, [[tS, [-0.25, 1.28, 0.95], [-0.19, 1.2, BZ], 46], [tL, [-0.22, 1.28, 0.75], [-0.19, 1.23, BZ], 46]]],
      [tL, [[tL, [0.1, 1.3, 2.75], [0.09, 1.25, BZ + 0.44], 46], [S.bis, [0.1, 1.3, 2.5], [0.09, 1.27, BZ + 0.44], 46]]]], t);
    const u = weich(tS + 0.1, tU + 0.1, t), an = t > tU + 0.1, g = gross(t), sch = stoss(t, S.ab + 0.42, 0.3, 3); bu.g.visible = s > 1; br.visible = !an; br.renderOrder = 7;
    if (s < 2) { br.quaternion.copy(cam.quaternion); br.rotateZ(0.05 * Math.sin(t * 9) * (1 - u)); const k = new V(PX + 0.01, misch(0.9, 1.335, u), misch(-0.5, BZ + 0.05, u)); br.position.copy(k); o.scene.updateMatrixWorld(); const hx = misch(0.365, 0.38, u);
      P({ richtung: 0, blick: [0, an ? 0.1 : misch(0.9, 0.1, u)], rote: an, schweiss: an ? 0.2 : 0.8, kopfversatz: [0, -0.03 * Math.max(0, sch)], kopfneig: 0.03 * Math.sin(t * 2), hand: { l: h(an ? new V(PX - misch(0.38, 0.42, weich(tU + 0.2, tU + 0.5, t)), misch(1.33, 0.95, weich(tU + 0.25, tU + 0.55, t)), BZ) : k.clone().add(new V(-hx, 0, 0.02)), 'faust', { ellbogen: s ? 1 : -1 }), r: h(an ? new V(PX + misch(0.38, 0.42, weich(tU + 0.2, tU + 0.5, t)), misch(1.33, 0.95, weich(tU + 0.25, tU + 0.55, t)), BZ) : k.clone().add(new V(hx, 0, 0.02)), 'faust', { ellbogen: s ? -1 : 1 }) }, gesicht: an ? { augen: 'weit', brauen: 'hoch', mund: 'zaehne' } : { augen: 'offen', brauen: 'traurig', mund: sch > 0.1 ? 'klein' : 'wellig' }, stoss: -0.05 * Math.max(0, sch) }, t, 'lr');
      E({ richtung: -0.25, blick: [-0.8, -0.3], gesicht: F.froh, stoss: 0.03 * Math.sin(t * 8) }, t); dr.g.visible = false; fl.intensity = 0; return; }
    const d = feder(klemm((t - tL - 0.12) / 0.5)), feu = t < tG ? 0.35 * Math.max(0, Math.sin((t - tL) * 6)) : klemm(0.45 + 0.35 * Math.sin(t * 9) + weich(tF - 0.15, tF + 0.05, t) * 0.6); fl.intensity = 3.5 * feu * d;
    dr.g.position.set(0.06, 2.05, BZ + 0.25); dr.zeige(t, d, feu, cam); buch(PX + 0.03, 0.895 + 0.012 * g.k, -0.42, PI, 0.03 * g.k); bu.finger(false, true, 0.02); o.scene.updateMatrixWorld();
    P({ richtung: -0.05, rote: true, blick: [0.15, 0.3], kopfneig: g.neig, stoss: g.stoss, hand: { r: h(bu.griff(1), 'faust', { ellbogen: -1 }), l: h(new V(g.hand[0], g.hand[1] - 0.04, BZ), 'offen', { ellbogen: 1, zeig: 1.9 + 0.4 * g.k }) }, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'offen' }, sprechen: g.mund }, t);
    E({ richtung: -0.3, blick: [-0.85, 0.35], kopfneig: -0.3 - 0.05 * Math.sin(t * 2), gesicht: { augen: 'offen', brauen: 'skeptisch', mund: 'klein' } }, t); void L;
  });
} });
// Blick ins Buch (Leser): Flickendecke als Grund, Haende am Rand
export function seitenbild(R) { const scene = new THREE.Scene(), W = H.werkstoffe({}), o = { scene, W, add: (...a) => scene.add(...a), look: H.LOOK }, B = new H.Bau(W); scene.background = new THREE.Color(0x173a52); H.raumlicht(scene, R, { sonne: [-2.6, 4.2, 6.5], ziel: [0, 0, 0], farbe: 0xffe2b8, k: 2.0, himmel: 0xd8c8e0, boden: 0x8a5a3a, hemi: 1.0, umwelt: 0.45, wand: 0x7a5a4a, weite: 1.6, karte: 2048 }); const FL = [0xf2a33a, 0x2f8f9a, 0xf6e3bd, 0xd9533a, 0x3a74a8, 0xf7c95a]; for (let i = 0; i < 9; i++) for (let j = 0; j < 13; j++) B.geo('farbe', H.rund(0.31, 0.31, 0.05, 0.022), { p: [-1.28 + i * 0.32, -1.9 + j * 0.32, -0.36], c: FL[(i * 2 + j * 3) % 6] }); B.geo('farbe', H.rund(3, 4.4, 0.04, 0.01), { p: [0, 0, -0.4], c: 0x173a52 }); scene.add(B.fertig()); const ich = new IchHaende({ licht: licht(), dick: 0.06 }); scene.add(ich.g); return { o, cam: new Kamera(46), se: H.seiten(o), ich }; }
const seite = (plan) => ({ id: 'seite', ab: plan.an('Nur') - 0.06, bau(R, plan, S) { const { o, cam, se, ich } = seitenbild(R), dr = H.drache(o, 0.9), tH = plan.an('einen Hasen') - 0.05;
  return welt(o, cam, (t) => { schnitte(cam, [[-9, [[S.ab, [0, 0, 2.5], [0, -0.1, 0], 46], [S.ab + 0.5, [0, 0, 2.42], [0, -0.1, 0], 46], [tH, [-0.1, -0.1, 1.75], [-0.1, -0.15, 0], 46], [S.bis, [-0.15, -0.13, 1.35], [-0.15, -0.17, 0], 46]]]], t); se.d.rotation.z = PI; se.g.rotation.z = 0.015 * Math.sin(t * 2.3); o.scene.updateMatrixWorld();
    const q = weich(S.ab + 0.35, S.ab + 0.6, t); dr.g.position.set(0.02, 0.62, 0.15); dr.zeige(t, (1 - q) * (1 + 0.25 * stoss(t, S.ab + 0.3, 0.3, 3)), 0.5 * (1 - q), cam); const a = se.g.localToWorld(new V(-0.545, -0.1, 0.02)), b = se.g.localToWorld(new V(0.545, -0.1, 0.02)); ich.zeige({ l: { ziel: a, von: [-1.35, -0.75], form: 'faust' }, r: { ziel: b, von: [1.35, -0.75], form: 'faust' } }, cam, t); }); } });
// ---------- 7: Emil dreht das Buch um; der stille Moment ----------
const still = (plan) => ({ id: 'still', ab: plan.an('Emil dreht') - 0.06, bau(R, plan, S) {
  const { o, cam, bu, buch, P, E } = bettszene(R), br = H.brilleding(o, 0.33), lm = H.leuchtm(o, 0.36), tD = plan.an('dreht'), tR = plan.an('Papa wird') - 0.06, tK = plan.an('Ich kann') , tW = plan.an('Was würdest') - 0.06, tU = plan.an('Emil rutscht') - 0.06, tM = plan.an('Wir sind') - 0.06, tb = plan.an('beim M'), tZ = plan.an('Soll ich') - 0.06, tN = plan.an('Macht');
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.06, 1.24, 1.75], [0.06, 1.05, BZ + 0.3], 46], [tR, [0.04, 1.2, 1.5], [0.04, 1.03, BZ + 0.3], 46]]],
      [tR, [[tR, [-0.12, 1.3, 1.0], [-0.18, 1.2, BZ], 46], [tW, [-0.17, 1.22, 0.42], [-0.19, 1.17, BZ], 46]], { wackeln: 0.002 }],
      [tW, [[tW, [EX - 0.02, 1.02, 0.72], [EX, 0.95, BZ], 46], [tU, [EX - 0.01, 1.01, 0.5], [EX, 0.96, BZ], 46]], { wackeln: 0.002 }],
      [tU, [[tU, [0.1, 1.26, 1.85], [0.08, 1.05, BZ], 46], [tM, [0.06, 1.24, 1.6], [0.05, 1.06, BZ], 46]]],
      [tM, [[tM, [0.14, 1.27, 1.85], [0.1, 1.13, BZ], 46], [tZ, [0.14, 1.26, 1.5], [0.1, 1.14, BZ], 46]]],
      [tZ, [[tZ, [0.09, 1.24, 1.3], [0.07, 1.12, BZ], 46], [S.bis, [0.08, 1.23, 1.12], [0.07, 1.13, BZ], 46]]]], t);
    lm.g.visible = false; br.visible = false; bu.g.visible = false; const at = Math.sin(t * 1.6);
    if (s === 0) { // zwei Griffe, je eine Vierteldrehung
      const e = tR - 0.45, q = klemm((t - tD) / (e - tD)) * 2, st = Math.min(1, Math.floor(q)), f = klemm((q - st) / 0.78), fe = f * f * (3 - 2 * f), w = PI + (st + fe) * PI / 2, zur = st === 0 ? klemm((q - st - 0.78) / 0.22) : 0, wi = misch(-1.1, 0.25, fe) - 1.35 * weich(0, 1, zur);
      buch(PX + 0.1, 0.9, -0.42, w); bu.finger(false, false); o.scene.updateMatrixWorld(); const gz = new V(PX + 0.1 + 0.3 * Math.cos(wi), 0.9 + 0.25 * Math.sin(wi), -0.36), ru = t < tD - 0.05;
      P({ richtung: 0.05, rote: true, blick: [0.2, misch(0.6, 0.8, klemm(q / 2))], hand: { l: h(new V(PX - 0.34, 0.86, BZ), 'offen', { ellbogen: 1, zeig: 1.9 }), r: h(new V(PX + 0.3, 0.72, BZ), 'faust', { ellbogen: -1 }) }, gesicht: q < 1 ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : { augen: 'weit', brauen: 'traurig', mund: 'klein' }, rotwang: 0.6 * klemm(q - 1) }, t);
      E({ x: EX - 0.02, richtung: -0.3, blick: [-0.85, 0.4], kopfneig: -0.08, hand: { l: h(ru ? new V(0.24, 0.72, -0.36) : gz, 'offen', { ellbogen: 1, zeig: 2.6 }) }, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'zu' } }, t, 'l'); return; }
    if (s === 1) { // Brille ab, Blick nach unten, keine Musik
      const ab = weich(tK - 0.15, tK + 0.45, t), runter = weich(tK + 0.35, tK + 1.1, t), fass = weich(tK - 0.55, tK - 0.15, t), weg = t > tK - 0.15, k = new V(PX, misch(1.335, 0.56, Math.max(0, misch(ab * 0.35, 1, runter))), misch(BZ + 0.05, BZ + 0.3, Math.max(ab, runter))); br.visible = weg; br.position.copy(k); br.quaternion.copy(cam.quaternion); br.rotateZ(-0.06 * runter); o.scene.updateMatrixWorld(); const spr = (t > tK && t < tK + 0.95) || (t > plan.an('Das weiß') && t < plan.ende('keiner'));
      const hl = weg ? k.clone().add(new V(-0.36, 0.0, 0.02)) : new V(PX - misch(0.45, 0.38, fass), misch(0.9, 1.335, fass), BZ + 0.05), hr = weg ? k.clone().add(new V(0.36, 0.0, 0.02)) : new V(PX + misch(0.45, 0.38, fass), misch(0.9, 1.335, fass), BZ + 0.05);
      P({ richtung: 0, rote: !weg, rotwang: weich(tR - 0.2, tR + 0.8, t), blick: [misch(0.25, 0, ab), misch(0.3, 1, ab)], nick: 0.35 * runter, kopfneig: 0.07 * runter + 0.008 * at, kopfversatz: [0, -0.025 * runter], stoss: -0.05 * runter + 0.006 * at, hand: { l: h(hl, 'faust', { ellbogen: 1 }), r: h(hr, 'faust', { ellbogen: -1 }) }, gesicht: { augen: 'offen', brauen: 'traurig', mund: spr ? 'klein' : 'traurig' }, sprechen: spr ? 0.14 + 0.16 * Math.abs(Math.sin(t * 7.5)) : 0 }, t, 'lr'); E({ x: EX + 0.1 }, t); return; }
    if (s === 2) { o.scene.updateMatrixWorld(); const bl = t > tW + 0.42 ? [0, 0] : [-0.8, 0.1]; P({ richtung: 0, blick: [0, 1], gesicht: F.traurig }, t); E({ richtung: t > tW + 0.42 ? 0 : -0.3, blick: bl, kopfneig: 0.02 * at, stoss: 0.012 * at, gesicht: { augen: 'offen', brauen: 'traurig', mund: 'klein' }, blinzeln: true }, t); return; }
    const rs = weich(tU + 0.2, tU + 0.75, t), ex = misch(EX, 0.27, rs), hop = 0.03 * Math.sin(PI * klemm((t - tU - 0.2) / 0.55));
    if (s === 3) { br.visible = true; br.position.set(PX - 0.12, 0.69, -0.45); br.quaternion.copy(cam.quaternion); br.scale.setScalar(0.8); const um = weich(tN - 0.25, tN + 0.05, t); o.scene.updateMatrixWorld(); P({ richtung: 0.1, blick: [misch(0, 0.8, um), misch(1, 0.45, um)], nick: 0.2 * (1 - um), rotwang: 0.6, kopfneig: 0.05, hand: { l: h(new V(PX - 0.34, 0.74, BZ + 0.2), 'faust', { ellbogen: 1 }), r: h(new V(PX + 0.05, 0.7, BZ + 0.2), 'faust', { ellbogen: -1 }) }, gesicht: { augen: 'offen', brauen: 'traurig', mund: 'klein' } }, t); E({ x: ex, y: 0.06 + hop, richtung: -0.3, blick: [-0.7, -0.6], kopfneig: -0.12 * rs, hand: { l: h(new V(misch(0.33, PX + 0.14, um), misch(0.68, 0.86, um), BZ + 0.1), 'offen', { ellbogen: 1, zeig: 2.8 }) }, gesicht: F.lieb, sprechen: t > tN ? 0.3 + 0.3 * Math.sin(t * 11) : 0 }, t, 'l'); return; }
    if (s === 4) { const u = klemm((t - tb + 0.1) / 0.5); lm.g.position.set(0.43, 1.5, BZ + 0.25); lm.zeige(u, cam); o.scene.updateMatrixWorld(); const sp = u > 0 ? lm.spitze() : new V(0.5, 1.2, BZ + 0.25); P({ richtung: 0.1, blick: [0.8, -0.5], rotwang: 0.4, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'klein' } }, t); E({ x: 0.36, y: 0.08, richtung: -0.1, blick: u > 0 && u < 1 ? [0.3, -0.9] : [-0.7, -0.5], hand: { r: h(u >= 1 ? sp.clone().add(new V(0.03, -0.05, 0)) : sp, 'finger', { ellbogen: -1, zeig: 1.6 }) }, gesicht: F.froh, sprechen: 0.25 + 0.35 * Math.abs(Math.sin(t * 9)) }, t, 'r'); return; }
    { const hoff = weich(tZ + 0.3, tZ + 0.8, t); o.scene.updateMatrixWorld(); P({ x: PX - 0.03, richtung: 0.12, blick: [0.75, 0.5], rotwang: 0.3, traenen: 0, kopfneig: 0.06, nick: 0.08 * Math.max(0, Math.sin((t - tZ - 0.8) * 9)) * (t > tZ + 0.8 ? 1 : 0), gesicht: hoff > 0.5 ? { augen: 'gross', brauen: 'traurig', mund: 'laecheln' } : { augen: 'offen', brauen: 'traurig', mund: 'klein' } }, t); E({ x: 0.33, y: 0.08, richtung: -0.3, blick: [-0.75, -0.6], kopfneig: -0.14 + 0.03 * Math.sin(t * 6), hand: { l: h(new V(PX + 0.17, 0.86, BZ + 0.1), 'offen', { ellbogen: 1, zeig: 2.8 }) }, gesicht: F.froh, sprechen: 0.25 + 0.35 * Math.abs(Math.sin(t * 9)) }, t, 'l'); }
  });
} });
export const teil2 = (plan) => [auf, seite, still].map((f) => f(plan));
void NAH;
