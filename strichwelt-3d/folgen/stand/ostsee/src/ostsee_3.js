// Folge "ostsee", Teil 3: Wasser, Gondel, Stille, Kofferraum, Paris
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { effekt } from './effekte.js';
import * as H from './ostsee_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, F, h, leute, licht, schnitte } from './ostsee_hilfe.js';

// ---------- 7: Wasser! Und dann die Gondel ----------
const wasser = (plan) => ({ id: 'wasser', ab: plan.an('Dann Wasser') - 0.06, bau(R, plan, S) {
  const o = H.kai(R, { st: 'italien' }), cam = new Kamera(46), { p, m, k } = leute(o), go = H.gondel(o), tW = plan.an('Wasser') - 0.05, tJ = plan.an('Papa jubelt') - 0.06, tS = plan.an('Seht') - 0.06, tI = plan.an('Ich habe') - 0.06, tG = plan.an('Da fährt') - 0.06, tGo = plan.an('Gondel'), tV = plan.an('vorbei'); o.banner.visible = false;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.2, 1.75, 4.2], [0.1, 1.05, -1], 48], [tJ, [0.05, 1.6, 3.2], [0.0, 1.05, -1], 48]]],
      [tJ, [[tJ, [0.1, 0.95, 3.9], [0.0, 1.25, -0.2], 48], [tS, [0.0, 0.95, 3.3], [0.0, 1.3, -0.2], 48]]],
      [tS, [[tS, [-0.15, 1.35, 2.5], [0.02, 1.34, -0.2], 47], [tI, [-0.1, 1.33, 2.15], [0.03, 1.34, -0.2], 47]]],
      [tI, [[tI, [0.2, 0.9, 2.75], [0.03, 1.3, -0.2], 48], [tG, [0.15, 0.9, 2.45], [0.03, 1.32, -0.2], 48]]],
      [tG, [[tG, [-0.1, 1.5, 4.3], [0.0, 1.25, -1.5], 48], [S.bis, [-0.05, 1.45, 3.5], [0.0, 1.25, -1.5], 47]]]], t, { schlag: 0.35 * stoss(t, tJ, 0.5, 5) });
    o.stadt.visible = s === 4; o.fern.visible = s < 4; o.wasser.zeige(t, cam); go.g.visible = go.f.g.visible = go.ru.visible = s === 4; if (s === 4) go.zeige(misch(1.6, 3.1, klemm((t - tG) / (S.bis - tG))), -2.5, t, cam, { schaut: cam });
    p.da(0.02, 0, -0.2); m.da(-0.62, 0, -0.55); k.da(0.62, 0, 0.0); if (s === 0) { const q = Math.sin(t * 8); p.zeige({ haltung: 'steht', hinten: true, hand: { l: h([-0.28, 0.8], 'faust'), r: h([0.5, 1.35 + 0.03 * q], 'finger', { zeig: 0.9, ellbogen: -1 }) }, stoss: 0.04 * q }, cam, t); m.zeige({ haltung: 'steht', hinten: true, hand: { l: h([-0.26, 0.82], 'faust'), r: h([0.26, 0.82], 'faust') }, wind: 0.35 * Math.sin(t * 3) }, cam, t); k.zeige({ haltung: 'steht', hinten: true, hand: { l: h([-0.17, 0.42], 'faust'), r: h([0.17, 0.42], 'faust') }, kopfneig: 0.06 * q }, cam, t); return; } if (s === 2 || s === 3) { m.weg(); k.weg(); } o.scene.updateMatrixWorld();
    const w = Math.sin(t * 11), hu = Math.abs(Math.sin((t - tJ) * 7)), sink = s === 4 ? weich(tGo, tV + 0.35, t) : 0, ho = misch(1.72, 0.84, sink), br = misch(0.58, 0.28, sink);
    p.zeige({ haltung: 'steht', schaut: s === 4 && t > tGo - 0.1 ? undefined : cam, richtung: s === 4 && t > tGo - 0.1 ? 0.15 : 0, blick: s === 4 ? [misch(-0.9, 0.9, klemm((t - tGo) / 0.9)), 0] : undefined, hand: s === 3 ? { l: h([-0.34, 1.0], 'daumen', { ellbogen: 1 }), r: h([0.52, 1.62 + 0.04 * w], 'finger', { zeig: 1.57, ellbogen: -1 }) } : { l: h([-br, ho + (1 - sink) * 0.05 * w], sink > 0.6 ? 'faust' : 'offen', { ellbogen: 1 }), r: h([br, ho - (1 - sink) * 0.05 * w], sink > 0.6 ? 'faust' : 'offen', { ellbogen: -1 }) }, versatz: [0, s < 3 ? 0.16 * hu : 0], gesicht: s === 4 ? (t < tGo ? F.froh : sink < 0.5 ? { augen: 'gross', brauen: 'hoch', mund: 'grinsen' } : F.platt) : s === 3 ? F.stolz : F.froh, sprechen: s === 2 || s === 3 ? redet(plan, t, tS, tG) : 0, stoss: s === 4 ? -0.06 * sink : 0.06 * w, raum: 0.9 }, cam, t);
    if (s === 2 || s === 3) return;
    m.zeige({ haltung: 'steht', richtung: 0.15, blick: [0.8, 0], hand: { l: h([-0.26, 0.82], 'faust'), r: h([0.26, 0.82], 'faust') }, brille: 'auf', gesicht: F.suess, wind: 0.3 * Math.sin(t * 3) }, cam, t); k.zeige({ haltung: 'steht', richtung: -0.2, schaut: s === 4 ? go.f.g.position.clone().add(new V(0, 1.2, 0)) : undefined, blick: [-0.7, -0.3], hand: { l: h([-0.14, 0.36], 'faust', { ellbogen: 1 }), r: s === 4 ? h([0.3, 0.72], 'finger', { zeig: 2.2, ellbogen: -1 }) : h([0.14, 0.36], 'faust', { ellbogen: -1 }) }, gesicht: s === 4 ? F.staunt : F.genervt }, cam, t);
  } };
} });

// ---------- 8: Stille ----------
const stille = (plan) => ({ id: 'stille', ab: plan.an('Stille') - 0.02, bau(R, plan, S) {
  const o = H.kai(R, { st: 'italien', schild: false }), cam = new Kamera(46), { p, m, k } = leute(o), tI = plan.an('Ich hab mich') - 0.05, tZ = plan.an('Zum ersten') - 0.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [[-9, [[S.ab, [0.06, 1.42, 1.55], [0.0, 1.5, -0.2], 46], [tZ, [0.0, 1.38, 0.95], [0.0, 1.43, -0.2], 46]]], [tZ, [[tZ, [0.0, 1.15, 2.35], [0.0, 1.05, -0.3], 47], [S.bis, [0.03, 1.12, 2.0], [0.02, 1.04, -0.3], 47]]]], t, { wackeln: 0.002 }); o.wasser.zeige(t, cam);
    if (s === 0) { m.weg(); k.weg(); p.da(0, 0, -0.2); const r = weich(tI - 0.6, tI, t); p.zeige({ haltung: 'steht', richtung: 0.02, schaut: t > tI - 0.1 ? cam : undefined, blick: t > tI ? [0, 0] : [misch(0.7, 0, r), misch(0, 0.9, r)], kopfneig: 0.1 * r, hand: { l: h([-0.24, 0.8], 'faust'), r: h([0.24, 0.8], 'faust') }, gesicht: { augen: t > tI ? 'gross' : 'weit', brauen: 'traurig', mund: 'traurig' }, sprechen: 0.35 * redet(plan, t, tI, tZ), roetung: 0.5 * r, schweiss: 0.5, stoss: -0.05 * r + 0.012 * Math.sin(t * 2.4) }, cam, t); return; }
    p.weg(); m.da(-0.28, 0, -0.35); k.da(0.34, 0.0, -0.1); const u = weich(tZ + 0.5, tZ + 1.1, t); k.zeige({ haltung: 'steht', richtung: 0.1, schaut: cam, hand: { l: h([-0.16, 0.36], 'offen', { ellbogen: 1 }), r: h([0.16, 0.36], 'offen', { ellbogen: -1 }) }, gesicht: F.baff, stoss: 0.05 * stoss(t, tZ, 0.6, 4) }, cam, t); m.zeige({ haltung: 'steht', richtung: 0.15, schaut: t > tZ + 0.9 ? cam : undefined, blick: [0.9, 0.3], hand: { l: h([-0.26, 0.82], 'faust'), r: h([0.24, 0.84], 'faust') }, brille: 'hoch', gesicht: u < 0.5 ? { augen: 'gross', brauen: 'hoch', mund: 'klein' } : { augen: 'halb', brauen: 'frech', mund: 'laecheln' } }, cam, t);
  } };
} });

// ---------- 9: der Kofferraum ----------
const koffer = (plan) => ({ id: 'koffer', ab: plan.an('Und Mama') - 0.06, bau(R, plan, S) {
  const o = H.kai(R, { st: 'italien', kante: -4.2, weite: 5 }), cam = new Kamera(46), { p, m, k } = leute(o), a = H.wagen(o, { zeichen: 'heck' }), bu = H.buch(o), ze = H.zettel(o); a.g.rotation.y = Math.PI / 2; a.g.position.set(0.25, 0, -1.2); a.zeige({}, 0); o.banner.visible = false;
  const B = new H.Bau(o.W); for (const [x, y, z, b, hh, c] of [[-0.3, 0.62, 0.72, 0.6, 0.34, 0x2f8fe0], [0.38, 0.62, 0.72, 0.56, 0.42, 0xff6f9a], [-0.28, 0.98, 0.7, 0.5, 0.28, 0x43b45a]]) { B.geo('farbe', H.rund(b, hh, 0.4, 0.05), { p: [0.25 + x, y + hh / 2, z], c }); B.kasten('farbe', [b + 0.01, 0.04, 0.41], [0.25 + x, y + hh / 2, z], { c: 0x3a2a2a }); } const in2 = B.fertig(); o.add(in2);
  const tN = plan.an('Schimpft') - 0.05, tK = plan.an('Sie macht') - 0.06, tA = plan.an('Kofferraum') + 0.1, tH = plan.an('Sonnenhut') - 0.08, tB = plan.an('Italienischbuch') - 0.08, tZ = plan.an('Und das Hotel') - 0.06, tG = plan.an('Gebucht') - 0.03, t3 = plan.an('Vor drei') - 0.06, tD = plan.an('drei', 2), kl = effekt.glanz({ ort: [0.2, 1.1, 2.3], t0: tG + 0.05, dauer: 0.4, groesse: 0.22 }); o.add(kl.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.3, 1.4, 3.5], [-0.42, 1.3, 1.9], 46], [tK, [-0.4, 1.38, 3.2], [-0.45, 1.3, 1.9], 46]]],
      [tK, [[tK, [-0.1, 1.5, 6.1], [-0.08, 1.35, 1.0], 47], [tH, [-0.05, 1.5, 5.2], [-0.05, 1.35, 1.0], 47]]],
      [tH, [[tH, [-0.15, 1.5, 3.75], [-0.2, 1.38, 1.8], 46], [tB, [-0.2, 1.5, 3.5], [-0.22, 1.4, 1.8], 46]]],
      [tB, [[tB, [0.05, 1.25, 4.05], [0.0, 1.04, 1.9], 46], [tZ, [0.02, 1.22, 3.7], [0.0, 1.03, 1.9], 46]]],
      [tZ, [[tZ, [0.0, 1.3, 4.3], [0.0, 1.06, 1.9], 46], [t3, [0.0, 1.25, 3.65], [0.0, 1.02, 1.9], 46]]],
      [t3, [[t3, [0.1, 1.3, 4.35], [0.13, 1.08, 1.9], 47], [S.bis, [0.12, 1.28, 4.0], [0.13, 1.08, 1.9], 47]]]], t, { wackeln: 0.004, schlag: 0.4 * stoss(t, tG, 0.4, 6) });
    o.wasser.zeige(t, cam); const u = weich(tA - 0.1, tA + 0.45, t), ku = Math.min(1, 1.08 * u) + 0.05 * stoss(t, tA + 0.45, 0.5, 4); a.zeige({ kofferraum: ku, federn: -0.03 + 0.02 * u }, t); in2.visible = s > 0; k.weg(); p.weg();
    const gx = s === 1 ? misch(-0.28, -0.55, weich(tA - 0.1, tA + 0.35, t)) : s === 2 ? -0.22 : s === 0 ? -0.45 : 0; m.da(gx, 0, s === 1 ? 1.75 : 1.7); const gb = weich(tB - 0.02, tB + 0.25, t), gz = weich(tZ - 0.02, tZ + 0.25, t); bu.visible = s === 1 || s === 2 || s === 3; if (s < 3) { bu.position.set(0.62, 1.16, 0.72); bu.rotation.set(-0.35, 0, 0.1); } else { bu.position.set(0, misch(0.5, 0.93, gb), 2.15); bu.rotation.set(-0.06, 0.25 * (1 - gb), 0.04 * Math.sin(t * 5)); bu.scale.setScalar(0.92); }
    ze.visible = s >= 4; ze.userData.male({ v: t > t3, st: Math.round(klemm((t - tG + 0.06) / 0.1) * 10) / 10, mo: Math.round(weich(tD - 0.02, tD + 0.3, t) * 20) / 20 }); ze.position.set(s === 5 ? -0.16 : 0, misch(0.5, s === 5 ? 1.0 : 0.92, gz), 2.16); ze.rotation.set(-0.05, 0, 0.025 * Math.sin(t * 5) - 0.02); ze.scale.setScalar(s === 5 ? 0.85 : 0.86); o.scene.updateMatrixWorld();
    const hk = new V(0.25, 1.05 + 1.15 * u, 1.35 + 0.35 * Math.sin(u * 3.1)), an = (g, d, y) => g.localToWorld(new V(d, y, 0.04)), hu = H.feder(klemm((t - tH) / 0.5)), d = s >= 3 ? (s === 3 ? { l: h(an(bu, -0.2, -0.14), 'faust', { ellbogen: 1 }), r: h(an(bu, 0.2, -0.14), 'faust', { ellbogen: -1 }) } : { l: h(an(ze, -0.28, -0.05), 'faust', { ellbogen: 1 }), r: s === 5 ? h(an(ze, 0.29, -0.2), 'faust', { ellbogen: -1 }) : h(an(ze, 0.28, -0.05), 'faust', { ellbogen: -1 }) }) : null;
    m.zeige({ haltung: 'steht', richtung: s === 1 ? 0.25 : 0, schaut: s === 0 || s >= 2 ? cam : undefined, blick: [0.8, 0.2], hand: d || (s === 1 ? { r: h(hk.clone().lerp(new V(-0.18, 1.35, 1.8), weich(tA + 0.02, tA + 0.18, t)), 'offen', { ellbogen: -1, zeig: 0.3 }), l: h([-0.28, 0.82], 'faust') } : s === 2 ? { l: h([-0.42, misch(1.1, 1.52, klemm(hu))], 'offen', { ellbogen: 1 }), r: h([0.42, misch(1.1, 1.52, klemm(hu))], 'offen', { ellbogen: -1 }) } : { l: h([-0.24, 0.84], 'faust'), r: h([0.24, 0.84], 'faust') }), hut: s >= 2 ? { art: 'stroh' } : null, hutversatz: s === 2 ? [0, -1.5 * (1 - hu), 0.3 * (1 - hu)] : undefined, brille: s >= 2 ? null : 'hoch', gesicht: s === 0 ? (t < tN ? F.suess : { augen: 'halb', brauen: 'frech', mund: 'laecheln' }) : s >= 3 ? F.froh : s === 2 ? F.froh : F.frech, kopfneig: 0.07 * Math.sin(t * 3.2), raum: 0.7 }, cam, t);
    if (false) { k.zeige({ haltung: 'steht', richtung: -0.3, blick: [-0.7, -0.4], hand: { l: h([-0.14, 0.36], 'faust', { ellbogen: 1 }), r: h([0.16, 0.36], 'faust', { ellbogen: -1 }) }, gesicht: u > 0.6 ? F.staunt : F.genervt }, cam, t); } else k.weg();
    if (s === 5) { const e = weich(t3 - 0.1, t3 + 0.25, t); m.g.position.set(-0.3, 0, 1.55); p.da(misch(0.95, 0.42, e), -0.1, 1.95); p.zeige({ haltung: 'steht', richtung: -0.25, neigung: -0.08, schaut: t > tD + 0.3 ? cam : undefined, blick: [-0.9, 0.3], hand: { l: h([-0.2, 0.7], 'faust', { ellbogen: 1 }), r: h([0.24, 0.8], 'faust') }, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'offen' }, stoss: 0.08 * stoss(t, tD, 0.6, 4), schweiss: 0.5 }, cam, t); m.zeige({ haltung: 'steht', schaut: cam, hand: d, hut: { art: 'stroh' }, brille: null, gesicht: F.frech }, cam, t); }
    kl.zeige(t, cam); kl.g.visible = s === 4;
  } };
} });

// ---------- 10: Mia begreift ----------
const mia = (plan) => ({ id: 'mia', ab: plan.an('Mia reißt') - 0.06, bau(R, plan, S) {
  const o = H.kai(R, { st: 'italien', schild: false }), cam = new Kamera(46), { p, m, k } = leute(o), tM = plan.an('Mama Du') - 0.08, tW = plan.an('wusstest'), tN = plan.an('nicht', 2); p.weg();
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [[-9, [[S.ab, [0.05, 0.9, 1.45], [0, 0.72, 0], 46], [tM, [0, 0.85, 1.0], [0, 0.7, 0], 46]]], [tM, [[tM, [0.0, 1.15, 2.75], [0.02, 1.02, 0], 47], [S.bis, [0.02, 1.12, 2.25], [0.02, 1.04, 0], 47]]]], t, { schlag: 0.25 * stoss(t, plan.an('Augen'), 0.4, 6) }); o.wasser.zeige(t, cam); const u = weich(plan.an('reißt'), plan.an('Augen') + 0.1, t), w = Math.sin(t * 9);
    k.da(s ? 0.34 : 0, 0, s ? 0.05 : 0); k.zeige({ haltung: 'steht', richtung: s ? -0.3 : 0, schaut: s ? m.g.position.clone().add(new V(0.1, 1.3, 0.4)) : cam, hand: s ? { l: h([-0.24, 0.84 + 0.03 * w], 'finger', { zeig: 2.1, ellbogen: 1 }), r: h([0.2, 0.36], 'offen', { ellbogen: -1 }) } : { l: h([-0.3, misch(0.36, 0.62, u)], 'offen', { ellbogen: 1 }), r: h([0.3, misch(0.36, 0.62, u)], 'offen', { ellbogen: -1 }) }, gesicht: s ? F.baff : u < 0.4 ? { augen: 'halb', brauen: 'skeptisch', mund: 'zu' } : F.baff, sprechen: s ? redet(plan, t, tM, S.bis) : 0, stoss: 0.1 * stoss(t, plan.an('Augen'), 0.5, 4), wind: 0.25 * w * u }, cam, t);
    if (s) { m.da(-0.28, 0, -0.25); const f = weich(tW + 0.5, tW + 0.8, t), z = t > tN - 0.05 && t < tN + 0.4; m.zeige({ haltung: 'steht', richtung: 0.1, schaut: f > 0.4 ? cam : undefined, blick: [0.8, 0.6], hut: { art: 'stroh' }, brille: null, hand: { l: h([-0.26, 0.82], 'faust'), r: h([misch(0.24, 0.46, f), misch(0.82, 1.2, f)], 'finger', { zeig: 1.57, ellbogen: -1 }) }, gesicht: { augenL: z ? 'zu' : 'halb', augenR: 'halb', augen: 'halb', brauen: 'frech', mund: 'laecheln' } }, cam, t); } else m.weg();
  } };
} });

// ---------- 11: Nordsee? Paris! ----------
const paris = (plan) => ({ id: 'paris', ab: plan.an('Nächstes') - 0.06, bau(R, plan, S) {
  const o = H.kai(R, { st: 'gold', schild: false }), cam = new Kamera(46), { p, m, k } = leute(o, licht('#fff4e4', '#ffc890')), hy = H.handy(o), tS = plan.an('Papa strahlt') - 0.06, tU = plan.an('Und Mama', 2) - 0.06, tB = plan.an('Bucht') + 0.08, tP = plan.an('Paris'), tE = plan.ende('Paris') + 0.12, sa = m; k.weg();
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.05, 1.3, 3.0], [0.04, 1.14, -0.2], 47], [tS, [0.0, 1.3, 2.55], [0.03, 1.16, -0.2], 47]]],
      [tS, [[tS, [0.05, 0.95, 2.6], [0.05, 1.28, -0.1], 47], [tU, [0.1, 0.95, 2.2], [0.06, 1.28, -0.1], 47]]],
      [tU, [[tU, [0.0, 1.35, 2.15], [0.0, 1.05, 0], 46], [tE, [0.0, 1.28, 1.85], [-0.02, 1.0, 0], 46]]],
      [tE, [[tE, [0.05, 1.4, 1.25], [0.0, 1.25, -0.1], 46], [S.bis, [0.0, 1.36, 0.85], [0.0, 1.25, -0.1], 46]]]], t); o.wasser.zeige(t, cam); hy.g.visible = s === 2; hy.male({ ok: t > tP ? 1 : 0, dr: Math.round(10 * stoss(t, tB, 0.3, 2)) / 10 }); const w = Math.sin(t * 6);
    if (s === 0) { m.da(-0.34, 0, -0.1); p.da(0.4, 0, -0.35); m.zeige({ haltung: 'steht', richtung: 0.15, schaut: t < plan.an('Nordsee') + 0.3 ? p.g.position.clone().add(new V(0, 1.4, 1)) : cam, hut: { art: 'stroh' }, brille: null, hand: { l: h([-0.26, 0.82], 'faust'), r: h([0.24, 0.82], 'faust') }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' }, sprechen: redet(plan, t, S.ab, plan.ende('Nordsee')), kopfneig: 0.09 * Math.sin(t * 3) }, cam, t); const u = weich(plan.an('Nordsee') - 0.1, plan.an('Nordsee') + 0.3, t); p.zeige({ haltung: 'steht', richtung: -0.15, blick: [-0.8, 0], hand: { l: h([-0.22, 0.78], 'faust'), r: h([0.26, 0.8], 'faust') }, gesicht: u < 0.5 ? { augen: 'gross', brauen: 'traurig', mund: 'klein' } : F.froh, stoss: -0.05 * (1 - u) + 0.08 * stoss(t, plan.an('Nordsee'), 0.5, 4) }, cam, t); return; }
    if (s === 1) { m.da(-0.55, 0, -0.55); p.da(0.05, 0, -0.1); const u = weich(tS, tS + 0.3, t); p.zeige({ haltung: 'steht', richtung: 0.15, schaut: cam, hand: { l: h([-0.32, 0.9 + 0.03 * w], 'faust', { ellbogen: 1 }), r: h([misch(0.3, 0.52, u), misch(0.9, 1.5, u) + 0.05 * w], 'finger', { zeig: 0.6, ellbogen: -1 }) }, gesicht: F.froh, sprechen: redet(plan, t, tS + 0.6, tU), versatz: [0, 0.06 * Math.abs(w)], raum: 0.7 }, cam, t); m.zeige({ haltung: 'steht', richtung: 0.2, blick: [0.8, 0], hut: { art: 'stroh' }, brille: null, hand: { l: h([-0.26, 0.82], 'faust'), r: h([0.24, 0.82], 'faust') }, gesicht: F.suess }, cam, t); return; }
    if (s === 2) { p.da(0.5 + 0.12 * (t - tU), 0, -0.62 - 0.1 * (t - tU)); p.zeige({ haltung: 'steht', hinten: true, hand: { r: h([0.56, 1.5 + 0.05 * w], 'finger', { zeig: 0.5, ellbogen: -1 }), l: h([-0.28, 0.8], 'faust') }, stoss: 0.03 * w, raum: 0.7 }, cam, t); m.da(-0.1, 0, 0); hy.g.position.set(0.02, 1.01, 0.5); hy.g.scale.setScalar(0.66); hy.g.rotation.set(-0.12, 0, 0.03 * w); o.scene.updateMatrixWorld(); const ti = stoss(t, tB, 0.3, 2); m.zeige({ haltung: 'steht', blick: [0, 0.9], hut: { art: 'stroh' }, brille: null, hand: { l: h(hy.g.localToWorld(new V(-0.21, -0.1, 0.02)), 'faust', { ellbogen: 1 }), r: h(hy.g.localToWorld(new V(0.24 - 0.1 * ti, -0.2 - 0.03 * ti, 0.05)), 'finger', { zeig: 2.6, ellbogen: -1 }) }, gesicht: F.frech }, cam, t); return; }
    p.weg(); m.da(0, 0, -0.1); const u = weich(tE + 0.35, tE + 0.6, t); m.zeige({ haltung: 'steht', schaut: cam, hut: { art: 'stroh' }, brille: null, hand: { l: h([-0.24, 0.84], 'faust'), r: h([0.24, 0.84], 'faust') }, gesicht: { augenL: t > tE + 0.85 && t < tE + 1.2 ? 'zu' : undefined, augen: 'halb', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.06 * Math.sin(t * 4), wind: 0.1 * Math.sin(t * 4), stoss: 0.02 * Math.sin(t * 8) }, cam, t);
  } };
} });
export const teil3 = (plan) => [wasser(plan), stille(plan), koffer(plan), mia(plan), paris(plan)];
