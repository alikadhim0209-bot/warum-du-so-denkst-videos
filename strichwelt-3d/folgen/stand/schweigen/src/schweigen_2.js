// Folge "schweigen", Teil 2: Pantomime, Oles Bild, das Handy in der Jacke, Papa platzt fast, Klopfen
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import * as H from './schweigen_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, Figur, PAPA, MAMA, MILA, OLE, STROH, F, GF, GMI, GOL, h, licht, schnitte, PX, SZ, BZ } from './schweigen_hilfe.js';
const W = (t, v = 1) => Math.sin(t * v);
// ---------- 5: die Jacke, Pantomime, das Bild ----------
const trick = (plan) => ({ id: 'trick', ab: plan.an('Jacke') - 0.4, bau(R, plan, S) {
  const c = H.innen(R), { o, p, m, mi, ol, hu, ja, sc } = c, cam = new Kamera(47), bi = H.bild(o), fern = new Figur(MAMA, { groesse: 1, licht: licht() }); o.add(fern.g);
  const tM = plan.an('Mila zeigt') - 0.06, tP = plan.an('Papa grinst') - 0.06, tN = plan.an('Netter') - 0.06, tO = plan.an('Ole malt') - 0.06, tB = plan.an('Bild') + 0.3, tMa = plan.an('Mama', 3), tK = plan.an('klein'), tA = plan.an('allein'), tD = plan.an('Papa hält') - 0.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.35, 1.3, 2.0], [-0.52, 1.0, -0.3], 47], [tM, [-0.48, 1.27, 1.6], [-0.55, 1.0, -0.3], 47]]],
      [tM, [[tM, [0.04, 1.36, 1.3], [0.0, 1.0, -1.5], 48], [tP, [0, 1.34, 1.0], [0.0, 1.02, -1.5], 48]]],
      [tP, [[tP, [0.15, 1.35, 2.75], [0.26, 1.1, -0.35], 48], [tN, [0.2, 1.33, 2.5], [0.28, 1.1, -0.35], 48]]],
      [tN, [[tN, [0.4, 1.24, 1.85], [0.42, 1.07, -0.35], 46], [tO, [0.43, 1.22, 1.6], [0.44, 1.08, -0.35], 46]]],
      [tO, [[tO, [0.3, 1.5, 0.65], [0.36, 0.62, -1.3], 47], [tB, [0.34, 1.45, 0.45], [0.36, 0.63, -1.3], 47]]],
      [tB, [[tB, [0.0, 1.1, 1.15], [0.0, 0.86, -1.1], 47], [tA, [0.0, 1.06, 0.72], [0.0, 0.84, -1.1], 47], [tD, [0.0, 1.05, 0.6], [0.0, 0.84, -1.1], 47]]],
      [tD, [[tD, [0.12, 1.38, 3.0], [0.14, 1.08, -0.4], 48], [S.bis, [0.16, 1.34, 2.65], [0.18, 1.08, -0.4], 48]]]], t);
    const nah = s === 1 || s === 4 || s === 5; c.stell(t, { eng: !nah, sitze: !nah, jacke: !nah }); c.weg(m); const L = c.griff(0.06 * W(t, 2)), w = W(t, 13); fern.g.visible = s === 1; fern.g.position.set(0.02, -0.62, -12 - 1.5 * (t - tM)); bi.visible = s === 4 || s === 5 || s === 6; if (s === 1 || s === 5) sc.visible = false;
    if (s === 4) { bi.position.set(0.3, 0.63, -0.95); bi.rotation.set(-1.0, 0, 0); } else if (s === 5) { bi.position.set(0, 0.74 + 0.008 * w, -1.1); bi.rotation.set(0, 0, 0.03 * W(t, 4)); } else { bi.position.set(0.02, 0.98 + 0.03 * w, -1.0); bi.rotation.set(0, 0, 0.12 * W(t, 9)); } bi.scale.setScalar(s === 4 ? 0.6 : s === 6 ? 0.5 : 0.92);
    bi.userData.male({ wc: 1, m: s !== 4 || t > tB - 0.5 ? 1 : 0, p: s === 6 || t > tMa - 0.05 ? 1 : 0, x: s === 6 || t > tA - 0.05 ? 1 : 0 }); o.scene.updateMatrixWorld(); const be = (x, y) => bi.localToWorld(new V(x, y, 0.02));
    if (s === 1) fern.zeige({ haltung: 'rennt', laufphase: t * 2, arme: 'jubelt', gesicht: F.bruell, versatz: [0, 0.06 * Math.abs(w)] }, cam, t);
    if (nah) c.weg(p); else p.zeige({ haltung: 'steht', richtung: s === 2 ? -0.1 : -0.05, schaut: s === 3 || s === 6 ? cam : undefined, blick: [-0.7, -0.6], hand: { l: s === 3 ? h([-0.36, 1.32], 'finger', { zeig: 1.57 + 0.4 * W(t, 11), ellbogen: 1 }) : s === 6 ? h([-0.42, 1.4 + 0.03 * W(t, 8)], 'daumen', { zeig: 1.57, ellbogen: 1 }) : L.l, r: L.r }, gesicht: s === 3 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : s === 6 ? F.froh : F.frech, kopfneig: 0.06 * W(t, 5) }, cam, t, 'lr');
    const z = W(t, 10); mi.zeige(s === 1 ? { schaut: cam, hand: { l: h([-0.13, 0.42], 'faust', { ellbogen: -1 }), r: h([0.33, 0.86 + 0.04 * z], 'finger', { zeig: 1.1, ellbogen: -1 }) }, gesicht: F.bitte, stoss: 0.05 * z } : s === 6 ? { hand: { l: h([-0.24, 1.22], 'offen', { ellbogen: 1 }), r: h([0.24, 1.22], 'offen', { ellbogen: -1 }) }, gesicht: { augen: 'zu', brauen: 'traurig', mund: 'zu' }, kopfneig: 0.14 * W(t, 12) } : { blick: [0.3, 0], hand: { l: h([-0.3, 0.95 + 0.07 * z], 'offen', { ellbogen: 1 }), r: h([0.3, 0.95 - 0.07 * z], 'daumen', { ellbogen: -1 }) }, gesicht: F.bitte, stoss: 0.05 * z }, cam, t);
    if (s === 5) { mi.g.visible = false; ol.g.position.set(0, 0.5, BZ + 0.1); o.scene.updateMatrixWorld(); } ol.zeige(s === 5 ? { schaut: cam, hand: { l: h(be(-0.335, 0.08), 'faust', { ellbogen: 1 }), r: h(be(0.335, 0.08), 'faust', { ellbogen: -1 }) }, gesicht: F.bitte, kopfneig: 0.08 * W(t, 5) } : s === 1 ? { schaut: cam, hand: { l: h([-0.14, 0.42], 'faust', { ellbogen: -1 }), r: h([0.3, 0.95 - 0.08 * z], 'offen', { ellbogen: -1 }) }, gesicht: F.platt, stoss: 0.08 * z } : s === 4 ? { blick: [-0.1, 0.9], nick: 0.15, hand: { l: h(be(-0.3, 0.0), 'faust', { ellbogen: -1 }), r: h(be(0.05 + 0.1 * W(t, 15), -0.05 + 0.1 * W(t, 9)), 'faust', { ellbogen: 1 }) }, haelt: { r: { was: 'stift', farbe: '#e0264f', winkel: 0.4, gross: 1.4 } }, gesicht: { augen: 'offen', brauen: 'wuetend', mund: 'schief' } } : s === 6 ? { hand: { l: h(be(0.1, -0.34), 'faust', { ellbogen: -1 }), r: h(be(0.3, 0.1), 'faust', { ellbogen: 1 }) }, gesicht: F.platt, stoss: 0.07 * z } : { hand: { l: h([-0.28, 0.9 + 0.1 * z], 'offen', { ellbogen: 1 }), r: h([0.28, 0.9 - 0.1 * z], 'offen', { ellbogen: -1 }) }, gesicht: F.platt, stoss: 0.07 * z }, cam, t);
    if (s === 5 || s === 6) hu.g.visible = false; if (s === 1) hu.g.scale.setScalar(0.5); hu.zeige(t, { gier: 0.4 * W(t, 2.2) });
  } };
} });
// ---------- 6: es klingelt in der Jacke; Papa begreift; es klopft ----------
const handy = (plan) => ({ id: 'handy', ab: plan.an('Da klingelt') - 0.06, bau(R, plan, S) {
  const c = H.innen(R), { o, p, m, mi, ol, hu, ja } = c, cam = new Kamera(47), ma = new Figur(MAMA, { groesse: GF, licht: licht(), bodenschatten: false }); o.add(ma.g);
  const tI = plan.an('In der Jacke') - 0.05, p1 = plan.an('Papa guckt') - 0.06, j1 = plan.an('die Jacke', 1) - 0.06, p2 = plan.an('Die Jacke geht') - 0.06, j2 = plan.an('geht nicht') + 0.1, tW = plan.an('Papa wird') - 0.06, tE = plan.an('Er will') - 0.06, tA = plan.an('Aber') - 0.06, tK = plan.an('Da klopft') - 0.06, tk = plan.an('klopft');
  const pk = (a, z0, z1) => [[a, [0.5, 1.2, z0], [0.57, 1.05, -0.35], 46], [a + 0.75, [0.54, 1.18, z1], [0.57, 1.05, -0.35], 46]], jk = (a, z0, z1) => [[a, [-0.55, 1.16, z0 + 0.4], [-0.6, 0.97, -0.3], 46], [a + 0.75, [-0.57, 1.12, z1 + 0.4], [-0.6, 0.96, -0.3], 46]];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.05, 1.38, 3.4], [-0.02, 1.08, -0.4], 48], [tI, [-0.12, 1.34, 3.05], [-0.06, 1.08, -0.4], 48]]],
      [tI, [[tI, [-0.7, 1.0, 0.95], [-0.7, 0.72, -0.2], 46], [p1, [-0.7, 0.97, 0.76], [-0.7, 0.74, -0.2], 46]]],
      [p1, pk(p1, 1.45, 1.3)], [j1, jk(j1, 1.35, 1.2)], [p2, pk(p2, 1.15, 1.0)], [j2, jk(j2, 1.05, 0.9)],
      [tW, [[tW, [0.5, 1.24, 1.55], [0.56, 1.04, -0.35], 46], [tE, [0.55, 1.2, 1.2], [0.57, 1.05, -0.35], 46]]],
      [tE, [[tE, [0.66, 1.16, 0.95], [0.58, 1.06, -0.35], 46], [tA, [0.62, 1.14, 0.75], [0.58, 1.06, -0.35], 46]]],
      [tA, [[tA, [0.5, 1.2, 1.4], [0.58, 1.03, -0.35], 47], [tK, [0.58, 1.14, 0.72], [0.58, 1.06, -0.35], 47]]],
      [tK, [[tK, [-1.1, 1.38, 1.1], [0.62, 1.03, -0.14], 53], [S.bis, [-0.98, 1.36, 0.98], [0.66, 1.05, -0.14], 53]]]], t, { schlag: [0, 0.16, 0.32].reduce((q, d) => q + 0.12 * stoss(t, tk + d, 0.25, 8), 0) });
    c.stell(t); c.weg(m); if (s === 1 || s === 3 || s === 5) { p.weg(); } const an = s === 0 ? t > S.ab + 0.15 : s < 6 || t < tE + 0.2; ja.klingelt(an ? 1 : 0, t); const L = c.griff(s > 5 ? 0.05 * W(t, 17) : 0), w = W(t, 27), bl = s === 9 ? 1 : weich(tA - 0.5, tA + 0.5, t); ma.g.visible = s === 9; const kl = weich(tK - 0.05, tk, t); ma.g.position.set(1.72, -0.12 + 0.015 * W(t, 15), -0.35 + 0.5 * (1 - kl)); o.scene.updateMatrixWorld();
    if (s === 9) { const sch = Math.max(0, W(t - tk, 20)) * (t > tk - 0.02 ? 1 : 0); ma.zeige({ haltung: 'steht', richtung: -0.2, blick: [-0.9, 0.1], hand: { l: h(new V(1.26 - 0.06 * sch, 1.06, -0.24), 'faust', { ellbogen: -1 }), r: h([0.24, 0.85], 'faust') }, gesicht: { augen: 'halb', brauen: 'wuetend', mund: 'zu' }, vorne: H.helm('#3f7ae8', '#ffffff'), wind: 0.7 + 0.25 * W(t, 13) }, cam, t); }
    const ge = { 0: F.froh, 2: { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' }, 4: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, 6: t < tW + 0.5 ? { augen: 'weit', brauen: 'hoch', mund: 'laecheln' } : { augen: 'weit', brauen: 'traurig', mund: 'klein' }, 7: { augen: 'weit', brauen: 'hoch', mund: 'klein' }, 8: F.prall, 9: F.prall }[s]; const bla = s < 6 ? 0 : weich(tW + 0.3, tE, t);
    if (s === 9) p.g.position.y += 0.23; if (ge) p.zeige({ haltung: s === 9 ? 'sitzt' : 'steht', sitzhoehe: 0.4, richtung: s < 6 ? -0.15 : 0, schaut: s === 7 || s === 8 ? cam : undefined, blick: s === 9 ? [0.95, 0] : s === 6 ? [t < tW + 0.45 ? -0.9 : 0, 0] : [-0.95, 0.1], hand: L, gesicht: ge, schweiss: s < 4 ? 0 : s === 4 ? 0.25 : s === 6 ? 0.4 + 0.6 * bla : 1, roetung: s >= 8 ? 1 : 0, vorne: bl > 0 ? H.backen(bl, t, s >= 8 ? '#ff9f8c' : undefined) : undefined, stoss: s >= 7 ? 0.02 * w + (s === 8 ? 0.05 * bl : 0) : 0, kopfneig: s >= 7 ? 0.02 * w : 0 }, cam, t, 'lr');
    const z = W(t, 10), kz = { hand: { l: h([-0.3, 0.72 + 0.04 * z], 'offen', { ellbogen: 1 }), r: h([0.3, 0.72 - 0.04 * z], 'offen', { ellbogen: -1 }) }, gesicht: F.baff, stoss: 0.05 * z }; mi.zeige(s === 0 ? { ...kz, gesicht: F.staunt } : kz, cam, t); ol.zeige(s === 9 ? { ...kz, gesicht: F.staunt } : { ...kz, gesicht: F.staunt, stoss: -0.05 * z }, cam, t); hu.zeige(t, { gier: 0.3 * W(t, 3) });
  } };
} });
export const teil2 = (plan) => [trick(plan), handy(plan)];
