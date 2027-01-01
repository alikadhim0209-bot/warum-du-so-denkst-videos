// Folge "schweigen", Teil 3: Mama auf dem Motorrad, Gebruell, der Schein, die Stille, der Hund
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import * as H from './schweigen_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, Figur, PAPA, MAMA, MILA, OLE, STROH, F, GF, GMI, GOL, h, licht, schnitte, PX, SZ, BZ } from './schweigen_hilfe.js';
const W = (t, v = 1) => Math.sin(t * v), HO = () => H.helm('#ffffff', '#ff4f8a'), HM = () => H.helm('#3f7ae8', '#ffffff');
// ---------- 7: mitten auf der Autobahn ----------
const motorrad = (plan) => ({ id: 'motorrad', ab: plan.an('Mitten') - 0.06, bau(R, plan, S) {
  const o = H.welt(R, { weite: 5, ball: [-34, 26, -150] }), l = H.autobahn(o, { dreh: Math.PI }), a = H.bus(o, { schild: false }), b = H.gespann(o), cam = new Kamera(47), P = a.setz(PAPA, 'fahrer', 0.84), mi = a.setz(MILA, 'mila', GMI), ol = a.setz(OLE, 'ole', GOL); a.g.rotation.y = b.g.rotation.y = Math.PI; l.g.position.z = 0;
  const tM = plan.an('Mama', 4) - 0.06, tH = plan.an('Motorrad') - 0.35, tO = plan.an('Oma') - 0.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.3, 2.0, 13.4], [-0.3, 1.95, 0.5], 47], [tM, [-0.3, 1.9, 12.7], [-0.3, 1.9, 0.5], 47]]],
      [tM, [[tM, [-0.9, 1.75, 4.4], [-1.05, 1.6, 1.6], 46], [tH, [-1.0, 1.72, 3.9], [-1.05, 1.62, 1.6], 46]]],
      [tH, [[tH, [-1.6, 1.5, 7.3], [-1.55, 1.3, 1.7], 47], [tO, [-1.75, 1.45, 6.8], [-1.55, 1.3, 1.7], 47]]],
      [tO, [[tO, [-1.75, 1.6, 4.3], [-1.5, 1.6, 1.6], 46], [S.bis, [-1.6, 1.62, 3.8], [-1.48, 1.62, 1.6], 46]]]], t, { wackeln: 0.014 });
    l.zeige(24 * t); a.g.position.set(0, 0, 0); a.zeige(24 * t, t); b.g.position.x = (s === 0 ? misch(0.6, -1.66, 1 - (1 - klemm((t - S.ab) / 0.8)) ** 2) : -1.66) + 0.05 * W(t, 1.9); b.g.position.z = 1.72; b.zeige(24 * t, t); o.scene.updateMatrixWorld(); const g1 = b.griff(-1), g2 = b.griff(1), w = W(t, 13), kl = Math.max(0, W(t, 20)) * (Math.sin(t * 4) > -0.3 ? 1 : 0), fe = new V(-0.56, 1.5, 1.35);
    b.mama.zeige({ haltung: 'sitztamsteuer', sitzhoehe: 0.4, richtung: -0.35, schaut: s === 1 || s === 2 ? cam : undefined, blick: [0.3, 0], hand: { r: h(fe.clone().add(new V(-0.06 * kl + 0, 0, 0)), 'faust', { ellbogen: -1 }), l: h([-0.36, 0.95], 'faust', { ellbogen: 1 }) }, gesicht: s === 1 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : { augen: 'wuetend', brauen: 'wuetend', mund: 'laecheln' }, vorne: HM(), wind: 0.8 + 0.2 * w, raum: 1 }, cam, t);
    const dr = weich(tO + 0.35, tO + 0.6, t); b.oma.zeige({ haltung: 'sitztamsteuer', sitzhoehe: 0.4, richtung: -0.5, schaut: s === 3 ? cam : undefined, hand: { r: h(g2, 'faust', { ellbogen: 1 }), l: s === 3 && dr > 0 ? h([misch(-0.4, -0.46, dr), misch(0.8, 1.12, dr) + 0.02 * w], 'daumen', { zeig: 1.57, ellbogen: 1 }) : h(g1, 'faust', { ellbogen: 1 }) }, brille: 'auf', gesicht: { augen: 'offen', brauen: 'frech', mund: s === 3 ? 'grinsen' : 'laecheln' }, vorne: HO(), kopfneig: 0.05 * W(t, 4), raum: 1 }, cam, t);
    P.zeige({ haltung: 'sitztamsteuer', richtung: -0.3, hand: { l: h([-0.36, 0.95], 'faust', { ellbogen: 1 }), r: h([-0.1, 0.9], 'faust', { ellbogen: -1 }) }, schaut: cam, gesicht: F.prall, vorne: H.backen(1, t, '#ffe4da'), schweiss: 1 }, cam, t); for (const [k, q] of [[mi, 0], [ol, 1]]) k.zeige({ schaut: cam, hand: { l: h([-0.3, 1.0 + 0.05 * W(t + q, 12)], 'offen', { ellbogen: 1 }), r: h([0.3, 1.0 - 0.05 * W(t + q, 12)], 'offen', { ellbogen: -1 }) }, gesicht: F.staunt }, cam, t);
  } };
} });
// ---------- 8: MAMA! Verloren! ----------
const gebruell = (plan) => ({ id: 'gebruell', ab: plan.an('Mama brüllt') - 0.04, ueber: (x, t) => { const a = plan.an('Mama brüllt'), b = plan.an('Verloren'); if (t < b - 0.1) H.titelkarte(x, t, ['MAMA!'], [a - 0.05, b - 0.1], 300 + 8 * Math.sin(t * 47), { gross: 250 }); else if (t < plan.an('Und wer') - 0.1) H.titelkarte(x, t, ['VERLOREN!'], [b - 0.1, plan.an('Und wer') - 0.1], 250, { gross: 170, farben: ['#ffffff'] }); }, bau(R, plan, S) {
  const c = H.innen(R), { o, p, m, mi, ol, hu, sc } = c, cam = new Kamera(47), ma = new Figur(MAMA, { groesse: GF, licht: licht(), bodenschatten: false }); o.add(ma.g); const t0 = S.ab, tV = plan.an('Verloren') - 0.06, tU = plan.an('Und wer') - 0.06, tJ = plan.an('jetzt die') - 0.02;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[t0, [0.5, 1.22, 2.3], [0.58, 1.06, -0.35], 46], [t0 + 0.14, [0.54, 1.18, 1.15], [0.58, 1.06, -0.35], 46, 'raus'], [tV, [0.56, 1.17, 0.95], [0.58, 1.06, -0.35], 46]]],
      [tV, [[tV, [0.05, 1.3, 1.5], [0, 1.0, -1.4], 48], [tU, [0, 1.25, 1.15], [0, 1.02, -1.4], 48]]],
      [tU, [[tU, [0.02, 1.47, 1.15], [0.02, 1.42, 0.13], 46], [tJ, [0.0, 1.46, 0.98], [0.02, 1.43, 0.13], 46]]],
      [tJ, [[tJ, [0.1, 1.42, 3.5], [0.02, 1.12, -0.4], 48], [S.bis, [0.05, 1.38, 3.15], [0.0, 1.13, -0.4], 48]]]], t, { schlag: s0(t, t0) + 0.5 * stoss(t, tV, 0.5, 7), wackeln: t < t0 + 0.9 ? 0.03 : 0.006 });
    c.stell(t, { eng: s !== 1, sitze: s !== 1 && s !== 2, jacke: s !== 1 && s !== 2 }); c.weg(m); if (s === 1) sc.visible = false; const L = c.griff(0.04 * W(t, 9)), w = W(t, 15), ru = t - t0; ma.g.visible = false; ma.g.position.set(1.66, -0.3 + 0.012 * W(t, 15), -0.55); o.scene.updateMatrixWorld(); if (s === 2) sc.rotation.z = 0.25 * W(t, 5);
    if (ma.g.visible) ma.zeige({ haltung: 'steht', richtung: -0.2, blick: [-0.8, 0], gesicht: F.suess, vorne: HM(), wind: 0.8 + 0.2 * w, hand: { l: h([-0.3, 0.95], 'faust'), r: h([0.24, 0.9], 'faust') } }, cam, t);
    if (s === 1 || s === 2) c.weg(p); else p.zeige(s === 0 ? { haltung: 'steht', schaut: cam, hand: L, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'zu' }, vorne: H.maul(klemm(ru / 0.08), t), stoss: 0.14 * Math.exp(-3 * ru) + 0.03 * W(t, 33), roetung: 1, schweiss: 1, kopfneig: 0.03 * W(t, 29), raum: 0.7 } : { haltung: 'steht', richtung: -0.2, blick: [-0.9, -0.7], hand: L, gesicht: s === 2 ? F.platt : { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, schweiss: 0.5 }, cam, t, s === 2 ? '' : 'lr');
    [[mi, 0], [ol, 1]].forEach(([k, i]) => k.zeige(s === 1 ? { schaut: cam, hand: { l: h([-0.31, 1.24 + 0.07 * W(t + i, 15)], 'faust', { ellbogen: 1 }), r: h([0.31, 1.24 - 0.07 * W(t + i, 15)], 'faust', { ellbogen: -1 }) }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'schrei' }, sprechen: 0.8 + 0.2 * W(t + i, 25), versatz: [0, 0.06 * Math.abs(W(t + i * 0.2, 9))], stoss: 0.07 * w } : { blick: [i ? -0.5 : 0.5, -0.8], hand: { l: h([-0.13, 0.5], 'faust', { ellbogen: -1 }), r: s === 3 ? h([0.3, 1.0 + 0.03 * w], 'finger', { zeig: 1.57, ellbogen: -1 }) : h([0.13, 0.5], 'faust', { ellbogen: 1 }) }, gesicht: F.froh }, cam, t)); hu.zeige(t, { gier: 0.2 * W(t, 4) });
  } };
} });
const s0 = (t, a) => 1.5 * stoss(t, a + 0.05, 0.7, 9);
// ---------- 9: Mama steigt ein (und hinten wechselt jemand das Fahrzeug) ----------
const einsteigen = (plan) => ({ id: 'einsteigen', ab: plan.an('Mama steigt') - 0.06, bau(R, plan, S) {
  const o = H.rastplatz(R), a = H.bus(o, { schild: false }), b = H.gespann(o), hu = H.hund(o), cam = new Kamera(47), mi = a.setz(MILA, 'mila', GMI), ol = a.setz(OLE, 'ole', GOL), ma = new Figur(MAMA, { groesse: GF, licht: licht() }); b.mama.g.visible = false; o.add(ma.g); o.klo.position.set(2.2, 0, -7.4); o.bank.position.set(-3.4, 0, -6.2); hu.g.scale.setScalar(0.7);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u = klemm((t - S.ab) / (S.bis - S.ab)); schnitte(cam, [[-9, [[S.ab, [0.05, 1.95, 8.8], [-0.1, 0.7, -1], 48], [S.bis, [0.0, 1.9, 8.2], [-0.1, 0.72, -1], 48]]]], t); void u;
    a.g.position.set(0.0, 0, -1.2); a.zeige(0, t, { u: 0.3, tuer: 1 }); b.g.position.set(-0.95, 0, 1.6); b.g.rotation.y = Math.PI; b.zeige(0, t, 0.5); const x = t - S.ab, fu = weich(0.02, 0.24, x), auf = weich(0.26, 0.54, x), rein = weich(0.5, 0.84, x); // Mama: Fuss aufs Trittbrett, hochsteigen, auf den Sitz
    ma.g.position.set(misch(misch(0.3, 0.34, auf), 1.0, rein), misch(0.2 * auf, 0.4, rein), misch(-0.08, -0.72, auf));
    // Hund: ducken, abspringen, im Beiwagen landen
    const j0 = 0.24, jd = 0.52, f = klemm((x - j0) / jd), duck = weich(0.02, 0.18, x) * (1 - weich(j0 - 0.04, j0 + 0.06, x)), lan = stoss(x, j0 + jd, 0.35, 8); b.g.position.y -= 0.05 * Math.max(0, lan); hu.g.position.set(misch(0.02, -0.52, f), misch(0, 0.5, f) + 0.6 * 4 * f * (1 - f) - 0.06 * Math.max(0, lan), misch(3.35, 2.32, f)); hu.g.rotation.set(0, Math.PI + 0.3, f > 0 && f < 1 ? 0.55 * Math.cos(Math.PI * f) : -0.12 * duck); hu.g.scale.set(0.74 * (1 + 0.12 * duck), 0.74 * (1 - 0.3 * duck - 0.18 * Math.max(0, lan)), 0.74 * (1 + 0.1 * duck)); o.scene.updateMatrixWorld();
    ma.zeige(rein > 0.12 ? { haltung: 'sitzt', sitzhoehe: 0.4, richtung: 0.15, schaut: cam, hand: { l: h([-0.16, 0.6], 'faust'), r: h([0.16, 0.6], 'faust') }, gesicht: F.suess } : { haltung: 'steht', richtung: 0.3, schaut: cam, neig: 0, stoss: 0.06 * fu * (1 - auf), fuss: { r: [0.2, 0.5 * fu * (1 - auf)] }, hand: { l: h([-0.34, 0.95 + 0.05 * W(t, 12)], 'offen', { ellbogen: 1 }), r: h(new V(0.72, 1.35, -0.33), 'faust', { ellbogen: -1 }) }, gesicht: F.suess }, cam, t); b.oma.zeige({ haltung: 'sitztamsteuer', sitzhoehe: 0.4, richtung: -0.4, hand: { l: h(b.griff(-1), 'faust', { ellbogen: 1 }), r: h(b.griff(1), 'faust', { ellbogen: -1 }) }, brille: 'auf', gesicht: F.froh, vorne: HO(), raum: 1 }, cam, t);
    for (const k of [mi, ol]) k.zeige({ hand: { l: h([-0.3, 1.1 + 0.06 * W(t, 14)], 'offen', { ellbogen: 1 }), r: h([0.3, 1.1 - 0.06 * W(t, 14)], 'offen', { ellbogen: -1 }) }, gesicht: F.froh, schaut: cam }, cam, t); hu.zeige(t, { nick: 0.2, wind: 0.5 });
  } };
} });
// ---------- 10: Mama nimmt den Schein ----------
const nimmt = (plan) => ({ id: 'nimmt', ab: plan.an('nimmt') - 0.06, bau(R, plan, S) {
  const c = H.innen(R, { fahrt: false }), { o, p, m, mi, ol, sc } = c, cam = new Kamera(47), t0 = S.ab, tW = plan.an('Wer hat') - 0.06, tL = plan.an('längsten') - 0.05;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[t0, [0.05, 1.4, 3.7], [0.0, 1.12, -0.3], 48], [tW, [0.0, 1.38, 3.35], [0.0, 1.12, -0.3], 48]]],
      [tW, [[tW, [-0.36, 1.24, 1.85], [-0.43, 1.03, -0.35], 46], [tL, [-0.38, 1.22, 1.55], [-0.43, 1.03, -0.35], 46]]],
      [tL, [[tL, [0.1, 1.38, 3.3], [0.0, 1.08, -0.35], 48], [S.bis, [0.0, 1.35, 2.95], [0.0, 1.08, -0.35], 48]]]], t);
    c.stell(t, { jacke: false, hund: false }); const L = c.griff(0), w = W(t, 6), gr = weich(t0 + 0.02, t0 + 0.3, t), zu = weich(t0 + 0.4, t0 + 0.85, t), ein = weich(tL + 0.1, tL + 0.6, t); const hal = new V(-0.2, 1.0, 0.1).lerp(new V(-PX + 0.1, 0.78, 0.1), ein); if (gr >= 1) { sc.position.lerpVectors(new V(0, 1.585, 0.13), hal, zu); sc.userData.klammer.visible = zu < 0.1; sc.rotation.z = 0.1 * W(t, 8); } sc.scale.setScalar(misch(1, 0.85, zu) * (s === 2 ? misch(1, 0.45, ein) : 1)); if (s === 2 && ein >= 0.98) sc.visible = false; o.scene.updateMatrixWorld();
    const gz = gr < 1 ? new V(-PX + 0.2, 0.75, 0.15).lerp(new V(-0.03, 1.5, 0.17), gr) : sc.position.clone().add(new V(-0.13, -0.04, 0.05));
    m.zeige({ haltung: 'steht', hut: STROH, richtung: 0.1, schaut: s === 1 ? cam : undefined, blick: s === 0 ? [0.8, -0.3] : [0.9, 0], hand: { l: h([-0.2, 0.75], 'faust', { ellbogen: -1 }), r: h(gz, 'faust', { ellbogen: ein > 0.45 ? 1 : -1 }) }, gesicht: s === 0 ? F.suess : s === 1 ? { augen: 'halb', brauen: 'frech', mund: 'laecheln' } : { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, sprechen: s ? redet(plan, t, tW, plan.ende('gesagt')) : 0, kopfneig: 0.06 * w }, cam, t, 'r');
    p.zeige({ haltung: 'steht', richtung: -0.25, blick: [-0.95, s === 0 ? -0.4 : 0], hand: L, gesicht: s === 2 && t > plan.an('nichts', 1) ? { augen: 'zu', brauen: 'traurig', mund: 'wellig' } : F.platt, kopfneig: s === 2 ? 0.1 * weich(tL + 0.3, tL + 0.9, t) : 0 }, cam, t, 'lr');
    [[mi, 1], [ol, -1]].forEach(([k, d]) => k.zeige({ blick: [-0.6, s === 0 ? -0.6 : 0], hand: c.ruh, gesicht: s === 2 ? F.staunt : F.baff }, cam, t));
  } };
} });
// ---------- 11: Papa faehrt weiter, es ist still ----------
const weiter = (plan) => ({ id: 'weiter', ab: plan.an('Papa fährt') - 0.06, bau(R, plan, S) {
  const o = H.welt(R, { weite: 6, ball: [3, 20, -150] }), l = H.autobahn(o, { dreh: 0, nah: false }), a = H.bus(o, { schild: false }), cam = new Kamera(47), L = [a.setz(PAPA, 'fahrer', 0.84), a.setz(MAMA, 'beifahrer', 0.8), a.setz(MILA, 'mila', GMI), a.setz(OLE, 'ole', GOL)];
  return { scene: o.scene, look: o.look, cam, zeige(t) { const u = t - S.ab; schnitte(cam, [[-9, [[S.ab, [0.3, 1.5, 11.8], [-0.35, 2.0, 0], 47], [S.bis, [0.0, 1.4, 11.3], [0.05, 2.0, 0], 47]]]], t, { wackeln: 0.012 }); l.zeige(24 * t); a.g.position.x = -0.5 + 0.55 * u; a.zeige(24 * t, t); o.scene.updateMatrixWorld(); L.forEach((k, i) => k.zeige({ richtung: 0.3, hut: i === 1 ? STROH : null, hand: i ? { l: h([-0.14, 0.55], 'faust'), r: h([0.14, 0.55], 'faust') } : { l: h([0.1, 0.9], 'faust'), r: h([0.4, 0.95], 'faust') }, haltung: i ? 'sitzt' : 'sitztamsteuer', gesicht: i === 1 ? F.suess : F.stumm }, cam, t)); } };
} });
const still = (plan) => ({ id: 'still', ab: plan.an('Und jetzt ist') - 0.06, bau(R, plan, S) {
  const c = H.innen(R), { o, p, m, mi, ol, sc } = c, cam = new Kamera(47), tK = plan.an('Denn keiner') - 0.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [[-9, [[S.ab, [0, 1.4, 3.7], [0, 1.08, -0.4], 48], [tK, [0, 1.36, 3.3], [0, 1.1, -0.4], 48]]], [tK, [[tK, [0.06, 1.28, 1.45], [0, 0.95, -1.4], 48], [S.bis, [0, 1.22, 1.1], [0, 0.95, -1.4], 48]]]], t, { wackeln: 0.003 });
    c.stell(t, { jacke: false, hund: false, eng: s === 0, sitze: s === 0 }); sc.visible = false; const L = c.griff(0.03 * W(t, 2)), x = t - tK, bl = W(t, 2.4); o.scene.updateMatrixWorld();
    if (s === 0) { p.zeige({ haltung: 'steht', blick: [bl > 0.5 ? -0.9 : 0, 0], hand: L, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'zu' }, schweiss: 0.3 }, cam, t, 'lr'); m.zeige({ haltung: 'steht', hut: STROH, blick: [0, 0], hand: { l: h([-0.18, 0.75], 'faust', { ellbogen: -1 }), r: h([0.18, 0.75], 'faust', { ellbogen: 1 }) }, gesicht: F.suess }, cam, t, ''); } else c.weg(p, m);
    const blick = (i) => (x < 0.45 ? [0, 0] : x < 1.0 ? [i ? -0.9 : 0.9, 0.7] : [i ? -0.9 : 0.9, 0]); [[mi, 0], [ol, 1]].forEach(([k, i]) => k.zeige({ blick: s ? blick(i) : [0, 0], richtung: s && x > 0.45 ? (i ? -0.2 : 0.2) : 0, hand: c.ruh, gesicht: s && x > 0.9 ? { augen: 'weit', brauen: 'hoch', mund: 'zu' } : F.stumm, vorne: i ? H.backen(s ? weich(0.9, 1.3, x) : 0, t) : undefined, stoss: 0.06 * stoss(x, 0.95, 0.4, 5) }, cam, t));
  } };
} });
// ---------- 12: wo ist der Hund? ----------
const wohund = (plan) => ({ id: 'wohund', ab: plan.an('Wo ist') - 0.06, bau(R, plan, S) {
  const c = H.hinten(R), { o, p, m, mi, ol, ja } = c, cam = new Kamera(48), b = H.gespann(o, { li: licht('#f4dfe0', '#ffc070') }), hu = H.hund(o, { brille: true }); b.mama.g.visible = false; b.g.rotation.y = Math.PI / 2; b.g.add(hu.g); hu.g.position.set(-0.38, 0.5, -0.7); hu.g.scale.setScalar(0.92);
  const tH = plan.an('Hund', 2);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[-9, [[S.ab, [0.05, 1.5, 2.3], [-0.02, 1.16, -0.6], 48], [S.bis, [-0.1, 1.48, 1.6], [-0.12, 1.16, -0.8], 48]]]], t, { wackeln: 0.008 }); c.stell(t); ja.g.visible = c.sc.visible = false; const u = weich(S.ab - 0.3, tH + 0.1, t); b.g.position.set(misch(-2.5, 0.35, u), -0.62, misch(-2.8, -4.7, u)); const y = b.g.position.y; b.zeige(24 * t, t); b.g.position.y += y; hu.g.rotation.y = Math.PI - 0.35; const hx = Math.abs(W(t, 9)) * weich(tH - 0.35, tH - 0.1, t) * 0.05; mi.g.position.set(-0.3, -0.3 + hx, 0.35); ol.g.position.set(0.34, -0.2 + 0.05 * weich(tH - 0.35, tH - 0.1, t) - hx, 0.35); o.scene.updateMatrixWorld(); const ze = 0, w = W(t, 12);
    b.oma.zeige({ haltung: 'sitztamsteuer', sitzhoehe: 0.4, hinten: true, hand: { l: { ziel: b.griff(-1), vor: false }, r: { ziel: b.griff(1), vor: false } }, vorne: H.helm('#ffffff', '#ff4f8a', { hinten: true }), raum: 1 }, cam, t); hu.zeige(t, { wind: -1, neig: 0.1 * W(t, 3), nick: 0.08 });
    p.zeige({ haltung: 'steht', hinten: true, richtung: 0.1, hand: { l: { ziel: new V(-0.7, 0.92, -0.9), vor: false }, r: { ziel: new V(-0.34, 0.92, -0.9), vor: false } } }, cam, t); m.zeige({ haltung: 'steht', hinten: true, hut: STROH, hand: { l: { ziel: new V(0.4, 0.5, -0.3), vor: false }, r: { ziel: new V(0.64, 0.5, -0.3), vor: false } } }, cam, t);
    mi.zeige({ haltung: 'steht', hinten: true, hand: { l: { ziel: [-0.2, 0.6], vor: false }, r: ze > 0 ? h([misch(0.2, 0.36, ze), misch(0.6, 1.2, ze) + 0.02 * w], 'finger', { zeig: 1.9, ellbogen: -1 }) : { ziel: [0.2, 0.6], vor: false } } }, cam, t); ol.zeige({ haltung: 'steht', hinten: true, hand: { r: { ziel: [0.2, 0.6], vor: false }, l: ze > 0 ? h([misch(-0.2, -0.36, ze), misch(0.6, 1.1, ze) - 0.02 * w], 'finger', { zeig: 1.9, ellbogen: 1 }) : { ziel: [-0.2, 0.6], vor: false } } }, cam, t);
  } };
} });
const ende = (plan) => ({ id: 'ende', ab: plan.ende('Hund', 2) + 0.6, bau(R, plan, S) {
  const c = H.innen(R), { o, p, m, mi, ol, sc } = c, cam = new Kamera(47);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = t - S.ab; schnitte(cam, [[-9, [[S.ab, [0, 1.4, 3.55], [0, 1.1, -0.4], 48], [S.bis, [0.04, 1.36, 3.25], [0.04, 1.1, -0.4], 48]]]], t); c.stell(t, { jacke: false, hund: false }); sc.visible = false; const L = c.griff(0.03 * W(t, 9)), w = W(t, 14), b = weich(0.15, 0.6, x);
    p.zeige({ haltung: 'steht', blick: [-0.2, 0], hand: L, gesicht: F.prall, vorne: H.backen(b, t, '#ff9f8c'), roetung: 1, schweiss: 0.4 + 0.5 * b, stoss: 0.02 * W(t, 27) }, cam, t, 'lr'); m.zeige({ haltung: 'steht', hut: STROH, hand: { l: h([-0.18, 0.75], 'faust', { ellbogen: -1 }), r: h([0.18, 0.75], 'faust', { ellbogen: 1 }) }, gesicht: x > 0.35 ? { augen: 'weit', brauen: 'hoch', mund: 'zu' } : F.suess, stoss: 0.08 * stoss(x, 0.35, 0.5, 5) }, cam, t, '');
    [[mi, 1], [ol, -1]].forEach(([k, d]) => k.zeige({ hand: { l: h([-0.13 - (d < 0 ? 0.06 : 0), d < 0 ? 0.62 + 0.02 * w : 0.5], d < 0 ? 'finger' : 'faust', { zeig: 1.57, ellbogen: d < 0 ? 1 : -1 }), r: h([0.13 + (d > 0 ? 0.06 : 0), d > 0 ? 0.92 - 0.02 * w : 0.5], d > 0 ? 'finger' : 'faust', { zeig: 1.57, ellbogen: d > 0 ? -1 : 1 }) }, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'zu' }, stoss: 0.05 * w }, cam, t));
  } };
} });
export const teil3 = (plan) => [motorrad(plan), gebruell(plan), einsteigen(plan), nimmt(plan), weiter(plan), still(plan), wohund(plan), ende(plan)];
