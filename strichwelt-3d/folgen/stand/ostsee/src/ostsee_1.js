// Folge "ostsee", Teil 1: falsches Meer, Navi fliegt, falsche Abzweigung, Duenen
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import * as H from './ostsee_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, Figur, PAPA, MAMA, MIA, F, GF, h, leute, licht, schnitte, imWagen } from './ostsee_hilfe.js';

// ---------- 1: Familie am falschen Meer ----------
const falsch = (plan) => ({ id: 'falsch', ab: 0, ueber: (x, t) => H.titelkarte(x, t, ['FALSCHES', 'MEER!'], [0, 1.95], 215), bau(R, plan, S) {
  const o = H.kai(R), cam = new Kamera(46), { p, m, k } = leute(o), a = H.wagen(o, { zeichen: 'keins' }), go = H.gondel(o); a.g.position.set(3.25, 0, -0.1);
  const fl = new THREE.Group(); { const B = new H.Bau(o.W); B.stange('farbe', 0.018, [0, 0, 0], [0, 1.55, 0], { c: 0xc88a4a }); fl.add(B.fertig()); const T = H.tafel(0.5, 0.25, [['OSTSEE', 1]], { grund: '#1f7ad8', farbe: '#ffffff', rand: '#ffffff', px: 900, leucht: 0.25, radius: 0.04, doppel: true }); T.position.set(0.0, 1.5, 0.03); fl.add(T); } o.add(fl);
  const t2 = plan.an('Das hier') - 0.05, t3 = plan.an('Weil') - 0.06, t4 = plan.an('fragt') - 0.05, tV = plan.an('Venedig');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[0, [-0.05, 1.15, 3.35], [0.03, 1.16, 0], 47], [t2, [0.0, 1.12, 3.1], [0.04, 1.14, 0], 47]]],
      [t2, [[t2, [0.1, 2.0, 5.4], [-0.5, 1.35, -3.5], 48], [t3, [-0.1, 1.8, 4.7], [-0.45, 1.45, -3.5], 48]]],
      [t3, [[t3, [0.1, 1.15, 2.1], [0.12, 1.12, 0], 46], [t4, [0.16, 1.18, 1.8], [0.16, 1.14, 0], 46]]],
      [t4, [[t4, [-0.35, 1.3, 1.55], [-0.35, 1.2, -0.2], 46], [S.bis, [-0.4, 1.3, 1.3], [-0.42, 1.22, -0.2], 46]]]], t);
    o.wasser.zeige(t, cam); go.zeige(s === 0 ? 0.5 + 1.1 * t : -0.35 + 0.95 * (t - t2), -2.6, t, cam); H.faehrt(a, 0, t, { zittern: 0 }); o.banner.visible = s === 1 || s === 2; o.venezia.scale.setScalar(1 + 0.25 * stoss(t, tV, 0.5, 4)); 
    const st = 0.06 * stoss(t, 0.18, 0.4, 8), weit = s === 1; p.da(s >= 2 ? 0.16 : 0.1, 0, 0); m.da(s === 3 ? -0.48 : -0.5, 0, -0.35); k.da(0.46, 0, 0.42); if (s === 3) k.weg(); if (s === 2) k.weg();
    fl.position.set(s >= 2 ? 0.62 : 0.47, 0.02 + 0.5 * (1 - weich(0, 0.18, t)), -0.02); fl.rotation.z = st * 2 - 0.05; fl.visible = s < 2; o.scene.updateMatrixWorld(); const gr = (y) => new V(fl.position.x, fl.position.y + y, 0.0), w = Math.sin(t * 5);
    p.zeige(s < 2 ? { haltung: 'steht', richtung: 0.1, schaut: cam, hand: { l: h([-0.34, 0.98 + 0.03 * w], 'finger', { zeig: 2.9, ellbogen: 1 }), r: h(gr(1.05), 'faust', { ellbogen: -1 }) }, gesicht: F.froh, vorne: H.ring(), stoss: st + 0.03 * w, raum: 0.6 } : s === 2 ? { haltung: 'steht', richtung: 0.05, schaut: cam, hand: { l: h([-0.3, 0.72], 'faust'), r: h([0.55, 1.25 + 0.03 * w], 'daumen', { ellbogen: -1 }) }, gesicht: F.stolz, kopfneig: 0.05 * w, stoss: 0.03 * w, raum: 0.6 } : { haltung: 'steht', richtung: 0.2, blick: [0.8, -0.2], hand: { l: h([-0.24, 0.72], 'faust'), r: h([0.24, 0.72], 'faust') }, gesicht: F.stolz, gier: 0.5 + 0.35 * Math.sin((t - t4) * 9) }, cam, t);
    m.zeige({ haltung: 'steht', richtung: 0.1, schaut: s === 3 ? cam : undefined, blick: s === 3 ? undefined : [0.8, 0], hand: { l: h([-0.26, 0.8], 'faust'), r: h([0.24, 0.82], 'faust') }, hut: { art: 'stroh' }, brille: null, gesicht: s === 3 ? { augen: 'halb', brauen: 'frech', mund: 'laecheln' } : F.suess, kopfneig: s === 3 ? 0.05 * Math.sin(t * 3) : 0, wind: 0.2 * Math.sin(t * 2) }, cam, t);
    if (s < 2) k.zeige({ haltung: 'steht', richtung: -0.2, schaut: s ? go.f.g.position.clone().add(new V(0, 1.2, 0)) : undefined, blick: [-0.6, 0.3], hand: { l: h([-0.2, 0.4], 'offen'), r: h([0.2, 0.4], 'offen') }, gesicht: F.staunt, vorne: H.ring('#ff5f9a', '#ffffff'), stoss: 0.03 * Math.sin(t * 7) }, cam, t);
  } };
} });

// ---------- 2: sechs Uhr frueh, das Navi fliegt ----------
const frueh = (plan) => ({ id: 'frueh', ab: plan.an('Sechs') - 0.06, ueber: (x, t) => H.uhr(x, t, [plan.an('Sechs') + 0.02, plan.an('Mama') - 0.1], '6 UHR', 6, { y: 270 }), bau(R, plan, S) {
  const o = H.welt(R, { st: 'morgen' }), l = H.land(o, 'heimat', { leer: true }), cam = new Kamera(46), a = H.wagen(o, { zeichen: 'keins' }), li = licht('#ffeede', '#ffb070'), { p, m, k } = leute(o, li); l.zeige(0); a.g.position.set(0.9, 0, 0.2); m.weg();
  const B = new H.Bau(o.W); B.kasten('farbe', [7, 3.4, 4], [0.4, 1.7, -6.4], { c: 0xfff0dc }); B.profil('farbe', [[-4, 0], [4, 0], [0, 2.6]], 4.8, { p: [0.4, 3.4, -8.8], c: 0xc8553a }); for (const x of [-1.6, 2.4]) { B.kasten('farbe', [1.3, 1.2, 0.08], [x, 2.0, -4.38], { c: 0xffffff }); B.kasten('leucht', [1.1, 1.0, 0.1], [x, 2.0, -4.37], { c: 0xffd88a, l: 1 }); } B.kasten('farbe', [1, 2.1, 0.1], [0.4, 1.05, -4.37], { c: 0x2f8a6a }); o.add(B.fertig());
  const ko = new THREE.Group(); { const C = new H.Bau(o.W); C.geo('farbe', H.rund(0.62, 0.42, 0.34, 0.05), { c: 0x8a5fd0 }); C.kasten('farbe', [0.64, 0.05, 0.36], [0, 0, 0], { c: 0xffc21e }); ko.add(C.fertig()); } o.add(ko);
  const t0 = S.ab; return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[-9, [[t0, [-1.2, 1.5, 5.0], [-0.3, 1.5, 0], 48], [S.bis, [-0.9, 1.45, 4.4], [-0.25, 1.45, 0], 48]]]], t); const u = weich(t0 + 0.1, t0 + 0.55, t), q = stoss(t, t0 + 0.55, 0.5, 7); H.faehrt(a, 0, t, { zittern: 0, federn: -0.06 * u * (1 - q) - 0.02, licht: 1 });
    ko.position.set(misch(-0.25, 0.25, u), misch(1.75, 2.62, u) + 0.18 * Math.sin(u * 3.14), misch(1.15, 0.35, u)); ko.rotation.z = -0.25 * (1 - u) + 0.1 * q; p.da(-0.3, 0, 1.3); k.da(-0.98, 0, 1.5); o.scene.updateMatrixWorld(); const g = (d) => ko.position.clone().add(new V(d, -0.16, 0.2)), lo = weich(t0 + 0.65, t0 + 0.85, t);
    p.zeige({ haltung: 'steht', richtung: 0.25, neigung: 0.08, hand: lo < 0.5 ? { l: h(g(-0.28), 'faust'), r: h(g(0.2), 'faust') } : { l: h([-0.3, 0.8], 'faust'), r: h([0.5, 1.2], 'daumen') }, gesicht: lo < 0.5 ? F.sauer : F.froh, stoss: -0.1 * q, raum: 0.9 }, cam, t);
    k.zeige({ haltung: 'steht', richtung: 0.2, hand: { l: h([-0.14, 0.36], 'faust'), r: h([0.2, 0.42], 'faust', { ellbogen: -1 }) }, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'offen' }, kopfneig: 0.08 * Math.sin(t * 2) }, cam, t);
  } };
} });
const wurf = (plan) => ({ id: 'wurf', ab: plan.an('Mama hält') - 0.06, bau(R, plan, S) {
  const li = licht('#fff2e4', '#ffc090'), c = H.innen(R, 'heimat', { st: 'morgen', li }), { o, p, m, k } = c, cam = new Kamera(46), n = H.navi(o); o.land.zeige(0);
  const tP = plan.an('Papa', 2) - 0.06, tW = plan.an('wirft') + 0.12, tF = plan.an('nach hinten') + 0.02, tC = plan.an('hinten') + 0.12, tG = plan.an('Das hab') - 0.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.15, 1.25, 2.5], [-0.12, 1.06, -0.3], 47], [tP, [-0.1, 1.22, 2.0], [-0.1, 1.05, -0.3], 47]]],
      [tP, [[tP, [0.05, 1.3, 2.9], [0.02, 1.06, -0.3], 48], [tF, [0.05, 1.28, 2.7], [0.02, 1.06, -0.3], 48]]],
      [tF, [[tF, [0.0, 1.35, 0.75], [0, 0.95, -1.2], 48], [tG, [0, 1.2, 0.5], [0, 0.82, -1.2], 48]]],
      [tG, [[tG, [0.15, 1.2, 1.5], [0.34, 1.04, -0.35], 47], [S.bis, [0.2, 1.18, 1.15], [0.38, 1.04, -0.35], 47]]]], t);
    c.rumpel(t, 0.4); const P0 = new V(-0.1, 1.02, 0.14), hoch = weich(S.ab - 0.05, S.ab + 0.35, t), gr = weich(tP + 0.05, tP + 0.28, t), P1 = new V(0.22, 1.28, 0.05), fa = new V(0, 0.68, MZV), fl = klemm((t - tW) / (tC - tW)), ge = t >= tC;
    const q = t < tW ? P0.clone().setY(misch(0.55, 1.02, hoch)).lerp(P1, gr) : P1.clone().lerp(fa, fl).add(new V(0, 0.42 * Math.sin(Math.PI * fl), 0)); n.g.position.copy(q); n.g.rotation.set(t >= tW && !ge ? -fl * 12.566 : -0.08, 0, 0.05 * Math.sin(t * 6)); n.neu.visible = ge; n.g.visible = s < 3; const L = c.griff(0.05 * Math.sin(t * 2)); o.scene.updateMatrixWorld(); const an = (d) => n.g.localToWorld(new V(d, -0.06, 0.03));
    for (const f of [p, m]) if (s === 2) f.weg(); 
    if (s !== 2) { p.zeige({ haltung: 'steht', richtung: s === 1 ? -0.15 : s === 3 ? 0 : -0.1, schaut: s === 3 ? cam : undefined, blick: [-0.8, 0], hand: { l: s === 1 && t < tW ? h(an(0.16), 'faust', { ellbogen: 1 }) : s === 1 ? h(new V(0.2, 1.45, -0.2), 'offen', { ellbogen: 1 }) : s === 3 ? h([-0.12, 0.98 + 0.03 * Math.abs(Math.sin(t * 7))], 'faust', { ellbogen: 1 }) : L.l, r: L.r }, gesicht: s === 3 ? F.stolz : s === 1 ? F.frech : F.genervt, sprechen: s === 3 ? redet(plan, t, tG, S.bis) : 0, kopfneig: s === 3 ? 0.06 * Math.sin(t * 5) : 0 }, cam, t, s === 1 && t > tW ? 'r' : 'lr');
      m.zeige({ haltung: 'steht', richtung: 0.15, blick: s === 3 ? [0.9, 0] : [0.8, 0], hand: { l: h([-0.2, 0.75], 'faust'), r: s === 0 || t < tP + 0.25 ? h(an(-0.17), 'faust', { ellbogen: -1 }) : h([0.18, 0.95], 'offen', { ellbogen: -1 }) }, gesicht: s === 0 ? { augen: 'offen', brauen: 'hoch', mund: 'laecheln' } : t < tW + 0.15 ? F.staunt : { augen: 'halb', brauen: 'frech', mund: 'laecheln' }, sprechen: s === 0 ? 0.4 * Math.abs(Math.sin(t * 9)) : 0 }, cam, t, s < 2 ? 'r' : ''); }
    k.zeige({ haltung: 'steht', schaut: s === 2 && !ge ? undefined : s === 2 ? cam : undefined, blick: s === 2 && !ge ? [0, -0.9] : [0, 0], hand: { l: h(ge && s === 2 ? an(-0.17) : [-0.2, 0.72], ge ? 'faust' : 'offen', { ellbogen: 1 }), r: h(ge && s === 2 ? an(0.17) : [0.2, 0.72], ge ? 'faust' : 'offen', { ellbogen: -1 }) }, gesicht: ge ? F.baff : F.staunt, stoss: -0.12 * stoss(t, tC, 0.4, 6) }, cam, t);
  } };
} });
const MZV = -0.92;

// ---------- 3: die Kreuzung ----------
const kreuzung = (plan) => ({ id: 'kreuzung', ab: plan.an('Erste') - 0.06, bau(R, plan, S) {
  const o = H.welt(R, { weite: 9 }), cam = new Kamera(47), l = H.land(o, 'heimat', { strasse: false, leer: true }), a = H.wagen(o, { zeichen: 'heck' }), B = new H.Bau(o.W); l.zeige(0);
  B.boden('farbe', 6.4, 60, [0, 0, 27], { c: 0x6a6878 }); B.boden('farbe', 120, 6.4, [0, 0.005, -6], { c: 0x6a6878 }); for (let i = 0; i < 14; i++) B.boden('farbe', 0.14, 1.6, [0, 0.01, -1.5 + i * 3.2], { c: 0xffffff }); for (let i = -12; i < 12; i++) B.boden('farbe', 1.6, 0.14, [i * 3.2 + 1, 0.012, -6], { c: 0xffffff }); for (const x of [-3.0, 3.0]) B.boden('farbe', 0.12, 50, [x, 0.01, 22.6], { c: 0xffffff }); o.add(B.fertig());
  const T = new H.Bau(o.W); for (const [x, z, s] of [[-7, -12, 1.2], [-11, -13, 1], [8, -12.5, 1.1], [12, -14, 1.3], [-5.5, 2, 0.9], [6.5, 1, 1], [0.5, -15, 1.3]]) { T.rohr('farbe', 0.16 * s, 0.12 * s, 1.5 * s, [x, 0.75 * s, z], { c: 0x8a5a34 }); for (const [u, v, r] of [[0, 2.3, 1], [-0.7, 1.9, 0.7], [0.7, 2, 0.7]]) T.geo('farbe', new THREE.IcosahedronGeometry(r * s, 2), { p: [x + u * s, v * s, z], c: 0x5fb04a, id: 830 + x }); } o.add(T.fertig());
  const sl = H.wegschild(o, 'OSTSEE', -1, { c: '#1f7ad8', f: '#ffffff' }), sr = H.wegschild(o, 'BERGE', 1, { c: '#ffd21e' }); sl.position.set(-1.05, 0, -10.2); sr.position.set(1.05, 0, -10.2); sl.scale.setScalar(1.12); sr.scale.setScalar(1.12); { const C = new H.Bau(o.W); C.boden('farbe', 8, 3, [0, 0.01, -10.8], { c: 0x9ad860 }); o.add(C.fertig()); }
  const pa = imWagen(a, PAPA, 'fahrer', { licht: licht() }), tL = plan.an('Links') - 0.06, tP = plan.an('Papa fährt') - 0.06, tR = plan.an('rechts'), tA = plan.an('Abkürzung') - 0.08;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.8, 2.9, 11.5], [0.8, 1.1, -6], 47], [tL, [0.7, 2.7, 9.6], [0.6, 1.1, -8], 47]]],
      [tL, [[tL, [-0.5, 1.7, -4.4], [-0.95, 1.95, -10.2], 46], [tP, [-0.8, 1.75, -6.0], [-1.0, 2.0, -10.2], 46]]],
      [tP, [[tP, [0.2, 2.5, 7.4], [1.0, 1.2, -5.5], 50], [tA, [0.6, 2.4, 6.4], [4.9, 1.2, -6.5], 50]]],
      [tA, [[tA, [8.6, 1.5, -2.3], [5.6, 1.25, -4.9], 44], [S.bis, [9.7, 1.45, -2.9], [6.9, 1.28, -4.9], 44]]]], t);
    // Auto: faehrt nach -z, dann Bogen nach +x
    const u = weich(tP + 0.1, tA - 0.05, t), z = s === 0 ? misch(5.2, 1.2, weich(S.ab - 0.4, tL, t)) : -0.3, w = (1 - u) * Math.PI / 2, r = 4.2; if (u <= 0) a.g.position.set(1.5, 0, z); else a.g.position.set(1.5 + r * (1 - Math.sin(w)) + 0.001, 0, -0.3 - r * Math.cos(w)); if (t > tA - 0.05) a.g.position.x = 5.7 + 1.1 * (t - tA); a.g.rotation.y = w;
    const weg = s === 0 ? -z : 3 + 6.6 * u + 1.1 * Math.max(0, t - tA); H.faehrt(a, weg, t, { blinker: t > tL ? 'R' : undefined, lenk: -0.5 * Math.sin(u * Math.PI), roll: -0.05 * Math.sin(u * Math.PI), bremslicht: s === 1 || (s === 0 && t > tL - 0.5) ? 1 : 0, fensterFL: 1, fensterFR: 1 });
    sl.scale.setScalar(1.12 * (1 + 0.06 * stoss(t, plan.an('Ostsee', 2), 0.5, 4))); pa.zeige({ gesicht: s === 3 ? F.froh : F.frech, schaut: s === 3 ? cam : undefined, sprechen: redet(plan, t, tA, S.bis) }, cam, t);
  } };
} });

// ---------- 4: Stunde drei, Berge ----------
const BERGE = [[-9, -46, 9, 9], [-2.5, -52, 13, 10], [5, -48, 10, 9], [11, -50, 12, 10], [-16, -50, 11, 10], [18, -46, 9, 9], [-25, -40, 11, 10], [27, -40, 12, 10]].map(([x, z, a, r]) => [z, -x, a, r]);
const berge = (plan) => ({ id: 'berge', ab: plan.an('Stunde drei') - 0.06, ueber: (x, t) => H.uhr(x, t, [plan.an('Stunde drei') + 0.02, plan.an('Mia fragt') - 0.08], 'STUNDE 3', 3, { y: 270 }), bau(R, plan, S) {
  const o = H.welt(R, { weite: 6 }), l = H.land(o, 'alpen'), cam = new Kamera(47), a = H.wagen(o, { zeichen: 'seite' }), P = imWagen(a, PAPA, 'fahrer', { licht: licht() }), M = imWagen(a, MAMA, 'beifahrer', { licht: licht() }), K = imWagen(a, MIA, 'hintenR', { licht: licht() });
  return { scene: o.scene, look: o.look, cam, zeige(t) { const weg = 13 * t; a.g.position.set(0, 0, 1.4); schnitte(cam, [[-9, [[S.ab, [4.8, 1.6, 9.0], [-0.4, 2.0, 0], 50], [S.bis, [3.4, 1.55, 9.2], [-0.4, 2.0, 0], 50]]]], t, { wackeln: 0.012 }); l.zeige(weg); H.faehrt(a, weg, t, { fensterFR: 1, fensterHR: 1, fensterFL: 1 }); P.zeige({ gesicht: F.froh, wind: -0.4 }, cam, t); M.zeige({ gesicht: F.suess, wind: -0.7 - 0.2 * Math.sin(t * 9), brille: 'auf' }, cam, t); K.zeige({ gesicht: F.staunt, wind: -0.8 - 0.2 * Math.sin(t * 8), schaut: cam }, cam, t); } };
} });
const duenen = (plan) => ({ id: 'duenen', ab: plan.an('Mia fragt') - 0.06, bau(R, plan, S) {
  const c = H.innen(R, 'alpen', { berge: BERGE, leer: true }), { o, p, m, k } = c, cam = new Kamera(46), tD = plan.an('Das sind Dünen') - 0.06, tB = plan.an('Berge') - 0.05;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.0, 1.28, 0.7], [0, 0.92, -1.2], 48], [tD, [0.02, 1.24, 0.35], [0.03, 0.9, -1.2], 48]]],
      [tD, [[tD, [0.05, 1.3, 2.35], [0.06, 1.07, -0.35], 47], [S.bis, [0.14, 1.27, 1.8], [0.2, 1.07, -0.35], 47]]]], t, { wackeln: 0.008 });
    o.land.zeige(11 * t); c.rumpel(t); const L = c.griff(0.08 * Math.sin(t * 2.3)); o.scene.updateMatrixWorld(); const w = Math.sin(t * 13);
    if (s === 0) { p.weg(); m.weg(); k.zeige({ haltung: 'steht', richtung: t > tB ? 0.1 : -0.3, schaut: t > tB + 0.1 ? cam : undefined, blick: [-0.9, 0], hand: { l: h([-0.34, 0.78], 'finger', { zeig: 1.2, ellbogen: 1 }), r: h([0.2, 0.36], 'faust', { ellbogen: -1 }) }, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'o' }, sprechen: redet(plan, t, plan.an('Warum'), tD), wind: 0.3 * Math.sin(t * 6) }, cam, t); return; }
    p.zeige({ haltung: 'steht', richtung: -0.1, schaut: cam, hand: { l: h(new V(0.16, 1.16 + 0.04 * w, 0.1), 'finger', { zeig: 1.57, ellbogen: 1 }), r: L.r }, gesicht: { augen: 'halb', brauen: 'wuetend', mund: 'zaehne' }, sprechen: redet(plan, t, tD, S.bis), stoss: 0.03 * w, roetung: 0.3 }, cam, t);
    m.zeige({ haltung: 'steht', richtung: 0.1, blick: [0.9, 0], hand: { l: h([-0.2, 0.7], 'faust'), r: h([0.2, 0.7], 'faust') }, gesicht: F.suess }, cam, t, ''); k.zeige({ haltung: 'steht', gier: 0.5 * Math.sin(t * 4), blick: [Math.sin(t * 4), 0], hand: { l: h([-0.14, 0.36], 'faust', { ellbogen: 1 }), r: h([0.14, 0.36], 'faust', { ellbogen: -1 }) }, gesicht: F.genervt }, cam, t);
  } };
} });
export const teil1 = (plan) => [falsch(plan), frueh(plan), wurf(plan), kreuzung(plan), berge(plan), duenen(plan)];
