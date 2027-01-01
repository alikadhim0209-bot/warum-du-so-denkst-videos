// Folge "luege", Teil 3: verplappert, Oma kommt, Papa luegt auch
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { effekt } from './effekte.js';
import * as H from './luege_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, AmTisch, Figur, PAPA, LILLI, OMA, GL, MY, KT, F, schnitte, licht, TZ, schmutz } from './luege_hilfe.js';
import { besetzt, unschuld } from './luege_1.js';
const h = (ziel, form = 'offen', o = {}) => ({ ziel, vor: true, form, ...o }), FZ = TZ - 0.5;
const finger = (c, S) => { const p = S.hr; c.save(); c.translate(p[0], -p[1]); c.lineWidth = 0.045; c.strokeStyle = '#1c1320'; for (const [x, y, r] of [[-0.04, -0.3, 0.13], [0.1, -0.24, 0.11], [0.02, -0.42, 0.1]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fff8ee'; c.fill(); c.stroke(); } c.restore(); };

const lecker = (plan) => ({ id: 'lecker', ab: plan.an('Nur das') - 0.1, bau(R, plan, S) {
  const o = H.kueche(R), cam = new Kamera(46), { l, p } = besetzt(o), to = H.torte(o, { schild: false }), hu = H.hund(o), re = effekt.geldregen({ ort: [0, 0, -0.4], breite: 2.4, tiefe: 2, hoehe: 2.9, t0: S.ab - 4, t1: S.bis + 2, n: 90, vorlauf: 4, sorte: 'konfetti' }); o.add(re.g); to.loch(2);
  const tW = plan.an('Wie hat') - 0.08, tL = plan.an('Lecker') - 0.06, tO = plan.ende('Lecker') - 0.08;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.02, 1.02, 1.5], [0.0, 0.9, -0.4], 46], [tW - 0.55, [0.02, 1.02, 1.2], [0.0, 0.91, -0.4], 46]]],
      [tW - 0.55, [[tW - 0.55, [-0.1, 1.15, 1.95], [0.08, 1.02, -0.5], 46], [tL, [-0.06, 1.12, 1.6], [0.08, 1.02, -0.5], 46]]],
      [tL, [[tL, [-0.05, 1.02, 1.15], [-0.05, 0.9, -0.4], 46], [S.bis, [-0.05, 1.02, 0.85], [-0.05, 0.91, -0.4], 46]]]], t);
    re.zeige(t, cam); to.g.position.set(-0.42, KT, 0.02); hu.scale.setScalar(0.75); hu.position.set(0.24, KT, 0.22); hu.rotation.y = -0.2; l.g.position.set(-0.08, MY, FZ + 0.08); const ups = weich(tO, tO + 0.1, t), v = { konfetti: 1, wackel: 0.1 * Math.sin(t * 7) };
    l.zeige({ haltung: 'steht', richtung: s === 1 ? 0.25 : 0, gier: s === 1 ? 0.55 : undefined, schaut: s === 1 ? undefined : cam, hand: s === 2 ? { l: h(new V(-0.11, misch(0.66, 0.735, ups), -0.3), ups > 0.4 ? 'offen' : 'faust', { zeig: 1.2 }), r: h(new V(-0.03, misch(0.66, 0.735, ups), -0.3), ups > 0.4 ? 'offen' : 'faust', { zeig: 1.9 }) } : { l: h([-0.05, 0.36], 'faust'), r: h([0.05, 0.36], 'faust') }, gesicht: s === 0 ? { augen: t % 1.4 < 0.7 ? 'gross' : 'halb', brauen: 'hoch', mund: 'laecheln' } : s === 1 ? unschuld : ups > 0.4 ? { augen: 'weit', brauen: 'hoch', mund: 'klein' } : { augen: 'strahlend', brauen: 'hoch', mund: 'offen' }, kopfneig: 0.05 * Math.sin(t * 5), sprechen: s === 2 ? redet(plan, t, tL, tO) : 0, stoss: -0.15 * ups, vorne: schmutz(v) }, cam, t, 'lr');
    if (s !== 1) { p.weg(); return; } const zu = weich(tW, tW + 0.3, t); p.g.position.set(0.47, -0.38, FZ - 0.35); p.zeige({ haltung: 'steht', richtung: -0.35, neigung: -0.1 * zu, schaut: t < tW - 0.1 ? cam : l.g.position.clone().add(new V(0, 1, 0)), hand: { l: h([-0.3, 0.9], 'faust'), r: h([0.3, 0.9], 'faust') }, gesicht: { augen: 'halb', brauen: 'frech', mund: 'laecheln' }, sprechen: redet(plan, t, tW - 0.5, tL), vorne: schmutz({ sahne: 0, kirsche: 0, konfetti: 1 }) }, cam, t, '');
  } };
} });

const oma = (plan) => ({ id: 'oma', ab: plan.an('Da kommt') - 0.1, bau(R, plan, S) {
  const o = H.kueche(R, { bild: false }), cam = new Kamera(46), { l, p } = besetzt(o), to = H.torte(o, { schild: false }), hu = H.hund(o), tu = H.tuer(o), om = new Figur(OMA, { groesse: 0.92, licht: licht() }), re = effekt.geldregen({ ort: [0, 0, -0.4], breite: 2.4, tiefe: 2, hoehe: 2.9, t0: S.ab - 4, t1: S.bis + 2, n: 70, vorlauf: 4, sorte: 'konfetti' }); o.add(om.g, re.g); to.loch(2);
  const tO = plan.an('Oma', 1), tW = plan.an('Wer war') - 0.06, tT = plan.ende('meiner Torte'), tP = plan.an('Papa hat') - 0.08, tS = plan.an('Sahne'), tU = plan.an('Und er') - 0.08, tZ = plan.an('zeigt'), tH = plan.an('Hund', 3);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.1, 1.2, 3.4], [0, 1.1, 0.6], 46], [tW, [0.05, 1.2, 3.0], [0, 1.1, 0.6], 46]]],
      [tW, [[tW, [0.15, 1.2, 2.85], [0.06, 1.16, 0.7], 46], [tP, [0.05, 1.22, 2.45], [0.05, 1.2, 0.7], 46]]],
      [tP, [[tP, [0.0, 1.16, 2.1], [0.02, 1.04, -0.5], 46], [tS + 0.1, [0.05, 1.2, 1.75], [0.08, 1.14, -0.6], 46], [tU, [0.08, 1.22, 1.45], [0.14, 1.18, -0.6], 46]]],
      [tU, [[tU, [0.03, 1.18, 2.2], [0.03, 0.9, -0.4], 46], [tH, [0.06, 1.18, 2.0], [0.07, 0.92, -0.4], 46], [S.bis, [0.15, 1.24, 1.65], [0.16, 1.04, -0.5], 46]]]], t, { wackeln: 0.005, schlag: 0.5 * stoss(t, S.ab + 0.25, 0.4, 8) });
    re.zeige(t, cam); re.g.visible = s > 1; tu.g.visible = om.g.visible = s < 2; o.tisch.visible = to.g.visible = hu.visible = s > 1;
    if (s < 2) { l.weg(); p.weg(); const a = weich(S.ab + 0.05, S.ab + 0.28, t); tu.auf(1.25 * a + 0.05 * stoss(t, S.ab + 0.28, 0.4, 5)); om.g.position.set(0.0, 0, misch(0.1, 0.72, weich(S.ab + 0.2, tW, t))); const w = Math.sin(t * 15); om.zeige({ haltung: s ? 'steht' : 'geht', richtung: 0, schaut: cam, hand: { r: h(new V(0.38, 1.28 + 0.05 * w * s, 0.9), 'faust'), l: h(s ? new V(-0.3, 0.86 + 0.02 * w, 0.9) : new V(-0.3, 0.85, 0.9), 'faust') }, haelt: { r: { was: 'nudelholz', winkel: 1.35 + 0.25 * w * s } }, gesicht: s ? { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei' } : { augen: 'weit', brauen: 'streng', mund: 'klein' }, sprechen: s ? redet(plan, t, tW, tT) : 0, stoss: 0.08 * w * s }, cam, t); return; }
    to.g.position.set(-0.44, KT, 0.02); hu.scale.setScalar(0.85); hu.position.set(s === 3 ? 0.34 : 0.04, KT, s === 3 ? 0.14 : 0.22); hu.rotation.y = 0.05 * Math.sin(t * 3); l.g.position.set(s === 3 ? -0.27 : -0.2, MY, FZ + 0.04); p.g.position.set(s === 3 ? 0.07 : 0.2, -0.05, FZ - 0.4); const ver = weich(tS + 0.55, tS + 0.8, t), ze = weich(tZ - 0.1, tZ + 0.15, t), ende = weich(tH + 0.25, tH + 0.5, t), zit = 0.012 * Math.sin(t * 38);
    p.zeige({ haltung: 'steht', richtung: -0.05, schaut: s === 2 ? (t > tS && ver < 0.5 ? new V(0.62, 1.2, -0.8) : cam) : ende > 0.5 ? cam : ze > 0.3 ? hu : cam, hand: s === 2 ? { r: h(new V(misch(0.62, 0.46, ver) + zit, misch(1.24, 0.75, ver), -0.85), ver > 0.5 ? 'faust' : 'finger', { zeig: 1.57, ellbogen: ver > 0.5 ? 1 : -1 }), l: h([-0.26, 0.8], 'faust') } : { r: h(new V(misch(0.33, 0.45, ze), misch(0.78, 0.93, ze) + 0.012 * Math.sin(t * 14) * ze, -0.5), ze > 0.3 ? 'finger' : 'faust', { zeig: -1.35, ellbogen: 1 }), l: h([-0.2, 0.84], 'faust') }, gesicht: s === 2 ? (t < tS - 0.1 ? { augen: 'weit', brauen: 'hoch', mund: 'zaehne' } : ver < 0.5 ? F.platt : { augen: 'gross', brauen: 'hoch', mund: 'laecheln' }) : ende > 0.5 ? { augen: 'gross', brauen: 'hoch', mund: 'zaehne' } : { augen: 'weit', brauen: 'hoch', mund: 'schief' }, schweiss: 1, blinzeln: t < S.bis - 0.5, stoss: zit * 2, vorne: (c, S2, L) => { schmutz({ sahne: 0, kirsche: 0, konfetti: 1 })(c, S2, L); if (s === 2 && ver < 0.5) finger(c, S2); } }, cam, t, s === 3 ? 'l' : 'r');
    l.zeige({ haltung: 'steht', richtung: 0.15, schaut: s === 3 ? (ze > 0.6 ? (ende > 0.5 ? cam : undefined) : cam) : cam, gier: s === 3 && ze > 0.6 ? 0.55 : undefined, hand: { l: h([-0.12, 0.36], 'faust'), r: s === 3 ? h(new V(-0.06, misch(0.62, 0.72, ze), 0.05), ze > 0.3 ? 'finger' : 'faust', { zeig: -0.7 }) : h([0.12, 0.36], 'faust') }, gesicht: s === 3 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : F.platt, vorne: schmutz({ konfetti: 1, wackel: 0.08 * Math.sin(t * 7) }) }, cam, t, 'lr');
  } };
} });
export const teil3 = (plan) => [lecker(plan), oma(plan)];
