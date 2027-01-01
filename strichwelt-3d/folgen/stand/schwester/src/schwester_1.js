// Folge "schwester", Teil 1: Flohmarkt mit Schwester, Emma singt ueberall, das Schild
import { Kamera } from './folge.js';
import { effekt } from './effekte.js';
import * as H from './schwester_hilfe.js';
import { V, THREE, h, F, klemm, weich, stoss, misch, feder, schnitte, licht, leute, welt, TH, KT } from './schwester_hilfe.js';
export const zwinker = (t, t0, d = 0.38) => (t > t0 && t < t0 + d ? { augenL: 'zu' } : {});

// ---------- 1: Emma steht zum Verkauf ----------
const markt = (plan) => ({ id: 'markt', ab: 0, ueber: (x, t) => H.titelkarte(x, t, ['FAST', 'NEU!'], [0, 1.95], 225), bau(R, plan, S) {
  const o = H.garten(R, 'tag'), cam = new Kamera(46), { M, E, O } = leute(o, licht(o)), ti = H.flohtisch(o), sc = H.pappe(o, 0.42, 0.32, [['2 €', 0.5, 0.74, H.ROT]]), gb = H.geldbeutel(o), mu = H.muenze(o, '2€', 0.045);
  const tZ = plan.an('Für zwei') - 0.06, tO = plan.an('Und Oma') - 0.06, tG = plan.an('Geldbeutel');
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[0, [0.07, 1.1, 4.15], [0.03, 0.92, 0], 46], [tZ, [0.05, 1.08, 3.8], [0.03, 0.93, 0], 46]]],
      [tZ, [[tZ, [0.3, 0.98, 2.3], [0.1, 0.78, 0.2], 46], [tO, [0.2, 0.96, 2.0], [0.1, 0.8, 0.2], 46]]],
      [tO, [[tO, [0.35, 1.32, 1.85], [0.46, 1.16, -0.3], 46], [S.bis, [0.42, 1.3, 1.6], [0.47, 1.17, -0.3], 46]]]], t);
    sc.g.position.set(0.3, TH + 0.17, 0.16); sc.g.rotation.set(-0.1, 0, 0.03 * Math.sin(t * 3)); o.scene.updateMatrixWorld();
    const wi = 0.5 + 0.5 * Math.sin(t * 9), px = 0.03 * Math.sin(t * 5);
    if (s < 2) E.da(-0.1, TH - 0.3, 0.3).zeige({ haltung: 'sitzt', sitzhoehe: 0.32, richtung: 0.05, schaut: cam, kopfneig: 0.09 * Math.sin(t * 3.2), hand: { l: h([-0.2, 0.42], 'faust', { ellbogen: 1 }), r: h(new V(0.16, TH + 0.34, 0.3), 'offen', { ellbogen: -1 }) }, gesicht: s ? F.froh : { ...F.froh, ...zwinker(t, 1.25) }, stoss: 0.05 * Math.sin(t * 5), fuss: undefined }, cam, t); else E.weg();
    if (s === 0) { M.da(-0.56, 0, 0.12).zeige({ haltung: 'steht', richtung: 0.15, schaut: cam, hand: { r: h(new V(-0.34, 0.62 + 0.03 * wi, 0.34), 'offen', { ellbogen: -1, zeig: 0.2 }), l: h(M.R(-0.42, 1.28 + 0.07 * wi), 'offen', { ellbogen: 1 }) }, gesicht: F.froh, sprechen: 0.35 + 0.45 * Math.abs(Math.sin(t * 8)), stoss: 0.06 * Math.sin(t * 8) }, cam, t); } else M.weg();
    // Oma: Geldbeutel schnappt auf, Muenze kommt hoch
    const au = s === 2 ? weich(tG - 0.1, tG + 0.06, t) : 0.0, hb = s === 2 ? new V(0.6, 0.93, 0.02) : new V(0.47, 1.02 + 0.03 * Math.sin(t * 6), 0.02), mk = weich(tG + 0.12, tG + 0.4, t); gb.g.visible = s !== 1; gb.g.position.copy(hb); gb.g.rotation.z = 0.06 * Math.sin(t * 7); gb.auf(au + 0.15 * Math.max(0, stoss(t, tG, 0.4, 6))); mu.visible = s === 2 && mk > 0; mu.position.set(misch(0.58, 0.17, mk), misch(0.95, 1.2, mk), 0.07); mu.rotation.y = 6 * (1 - mk);
    O.da(0.56, 0, -0.3); if (s === 1) O.weg(); else O.zeige({ haltung: 'steht', richtung: -0.12, schaut: s === 2 && t > tG + 0.15 ? cam : s === 2 ? hb : t > 0.85 ? cam : E.g.position.clone().add(new V(0, 0.7, 0)), hand: s === 2 ? { r: h(hb.clone().add(new V(0.02, -0.05, 0.05)), 'faust', { ellbogen: -1 }), l: h(new V(misch(0.5, 0.17, mk), misch(0.97, 1.15, mk), 0.03), 'faust', { ellbogen: 1 }) } : { l: h(hb.clone().add(new V(0, -0.05, 0.05)), 'faust', { ellbogen: -1 }), r: h(new V(0.74, 0.86, 0), 'faust', { ellbogen: -1 }) }, gesicht: { ...F.froh, ...zwinker(t, 0.95, 0.5), ...zwinker(t, tG + 0.42, 0.4) }, stoss: 0.04 * Math.sin(t * 6), kopfneig: 0.05 * Math.sin(t * 2.6) }, cam, t, s === 2 ? 'lr' : '');
  });
} });

// ---------- 2: Emma singt ----------
const singt = (plan) => ({ id: 'singt', ab: plan.an('Max hat genug') - 0.08, bau(R, plan, S) {
  const o = H.zimmer(R), cam = new Kamera(46), { M, E } = leute(o, licht(o), 'ME'), no = H.noten(o, 6); o.tisch.visible = o.hocker.visible = false; const tE = plan.an('Emma singt') - 0.1;
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.05, 0.75, 1.75], [-0.08, 0.74, -0.3], 46], [tE, [-0.06, 0.74, 1.4], [-0.08, 0.75, -0.3], 46]]],
      [tE, [[tE, [0.15, 1.05, 2.2], [0.1, 0.78, -0.5], 46], [S.bis, [0.1, 1.0, 1.85], [0.1, 0.8, -0.5], 46]]]], t); o.scene.updateMatrixWorld();
    const hu = Math.abs(Math.sin(t * 7)); no.zeige(t, S.ab - 1, [[0.45, 0.95, -0.6], [0.1, 1.1, -0.75], [0.6, 0.8, -0.7]], cam);
    E.da(0.36, 0.1 * hu, -0.8).zeige({ haltung: 'steht', richtung: -0.1, kopfneig: 0.16 * Math.sin(t * 7), hand: { r: h(E.R(0.34, 1.02), 'faust', { ellbogen: -1 }), l: h(E.R(-0.6, 1.35 + 0.12 * Math.sin(t * 7)), 'offen', { ellbogen: 1 }) }, haelt: { r: H.mit(H.buerste, -0.35) }, gesicht: F.singt, sprechen: 0.55 + 0.45 * Math.sin(t * 9) }, cam, t);
    M.da(-0.12, 0, -0.25).zeige({ haltung: 'sitztboden', richtung: 0, schaut: cam, blick: s ? [0.7, 0] : undefined, hand: { l: h([-0.27, 0.62], 'offen', { ellbogen: 1, zeig: 1.2 }), r: h([0.27, 0.62], 'offen', { ellbogen: -1, zeig: 1.9 }) }, gesicht: F.genervt, stoss: 0.03 * Math.sin(t * 20) }, cam, t);
  });
} });
const essen = (plan) => ({ id: 'essen', ab: plan.an('Beim Essen') - 0.06, bau(R, plan, S) {
  const o = H.kueche(R, { bild: false }), cam = new Kamera(46), { M, E } = leute(o, licht(o), 'ME'), no = H.noten(o, 5); H.ding(o, (B) => { for (const x of [-0.3, 0.3]) { B.rohr('glanz', 0.1, 0.16, 0.03, [x, KT + 0.015, 0.05], { c: 0xffffff, n: 40 }); for (let i = 0; i < 16; i++) B.geo('farbe', new THREE.TorusGeometry(0.04 + 0.035 * ((i * 7) % 5) / 4, 0.008, 8, 24), { p: [x + 0.03 * Math.sin(i * 2), KT + 0.04 + 0.004 * i, 0.05 + 0.03 * Math.cos(i * 2.6)], r: [1.57 + 0.3 * Math.sin(i), 0.3 * Math.cos(i * 1.7), 0], c: 0xffd66a }); H.k3(B, 0.045, [x, KT + 0.12, 0.05], 0xe0322a, [1, 0.7, 1]); } });
  return welt(o, cam, (t) => {
    schnitte(cam, [[-9, [[S.ab, [0.02, 1.15, 2.2], [0.0, 0.84, -0.4], 46], [S.bis, [0.03, 1.1, 1.9], [0.02, 0.86, -0.4], 46]]]], t); o.scene.updateMatrixWorld(); no.zeige(t, S.ab - 1, [[0.45, 0.95, -0.5], [0.15, 1.1, -0.6], [0.5, 1.0, -0.6]], cam); const hu = Math.abs(Math.sin(t * 7));
    M.da(-0.33, -0.1, -0.5).zeige({ haltung: 'steht', richtung: 0.05, blick: [0.9, 0], hand: M.ohren(t), gesicht: F.genervt }, cam, t);
    E.da(0.3, 0.0 + 0.05 * hu, -0.48).zeige({ haltung: 'steht', richtung: -0.1, nick: -0.12, kopfneig: 0.13 * Math.sin(t * 7), hand: { r: h(E.R(0.4, 1.0), 'faust', { ellbogen: -1 }), l: h(E.R(-0.42, 1.0 + 0.08 * Math.sin(t * 7)), 'offen', { ellbogen: 1 }) }, haelt: { r: H.mit(H.loeffel, -0.35) }, gesicht: F.singt, sprechen: 0.55 + 0.45 * Math.sin(t * 9) }, cam, t);
  });
} });
const zahn = (plan) => ({ id: 'zahn', ab: plan.an('Beim Zähneputzen') - 0.06, bau(R, plan, S) {
  const o = H.bad(R), cam = new Kamera(46), { M, E } = leute(o, licht(o), 'ME'), no = H.noten(o, 5); const bl = H.ding(o, (B) => { for (let i = 0; i < 9; i++) H.k3(B, 0.03 + 0.02 * ((i * 5) % 3) / 2, [0.2 + 0.05 * Math.cos(i * 2.4), 0.585 + 0.012 * (i % 3), 0.12 + 0.04 * Math.sin(i * 2.4)], 0xffffff); });
  return welt(o, cam, (t) => {
    schnitte(cam, [[-9, [[S.ab, [-0.1, 1.0, 1.75], [0.0, 0.9, -0.4], 46], [S.bis, [0.03, 1.02, 2.0], [0.0, 0.9, -0.4], 46]]]], t); o.scene.updateMatrixWorld(); no.zeige(t, S.ab - 1, [[-0.45, 0.95, -0.5], [-0.1, 1.1, -0.6], [-0.5, 1.0, -0.6]], cam); const hu = Math.sin(t * 7);
    E.da(-0.3, 0.03 + 0.04 * Math.abs(hu), -0.4).zeige({ haltung: 'steht', richtung: 0.1, kopfneig: 0.14 * hu, hand: { l: h(E.R(-0.4, 1.02), 'faust', { ellbogen: 1 }), r: h(E.R(0.42, 1.0 + 0.08 * hu), 'offen', { ellbogen: -1 }) }, haelt: { l: H.mit(H.zahnbuerste, 0.4) }, gesicht: F.singt, sprechen: 0.55 + 0.45 * Math.sin(t * 9) }, cam, t);
    M.da(0.34, -0.06, -0.42).zeige({ haltung: 'steht', richtung: -0.05, blick: [-0.9, 0], hand: M.ohren(t), gesicht: { ...F.genervt, brauen: 'traurig' } }, cam, t);
  });
} });
const klo = (plan) => ({ id: 'klo', ab: plan.an('Sogar auf') - 0.06, bau(R, plan, S) {
  const o = H.zimmer(R), cam = new Kamera(46), { M } = leute(o, licht(o), 'M'), no = H.noten(o, 8), tu = H.tuer(o, -0.8, { farbe: 0xbfeee6, blattc: 0xff7a4a }), wc = H.tafel(0.34, 0.2, [['WC', 1]], { grund: '#ffffff', farbe: '#1c1320', rand: '#1c1320', px: 900, leucht: 0.25, radius: 0.1 }); o.tisch.visible = o.hocker.visible = false; wc.position.set(0.48, 1.52, 0.045); tu.blatt.add(wc); const hz = H.malflaeche(0.16, 0.15, (c, w, q) => { c.beginPath(); c.moveTo(w / 2, q * 0.95); c.bezierCurveTo(-w * 0.3, q * 0.4, w * 0.15, -q * 0.25, w / 2, q * 0.25); c.bezierCurveTo(w * 0.85, -q * 0.25, w * 1.3, q * 0.4, w / 2, q * 0.95); c.fillStyle = '#5a1030'; c.fill(); }, { durch: true }); hz.userData.male(1); hz.position.set(0.48, 1.95, 0.035); tu.blatt.add(hz); const tK = plan.an('Klo');
  return welt(o, cam, (t) => {
    const k = Math.max(0, Math.sin(t * 9)), d = t > tK ? 1 : 0.5; schnitte(cam, [[-9, [[S.ab, [-0.05, 1.2, 2.35], [0.0, 1.08, -0.6], 46], [tK, [0.0, 1.15, 1.95], [0.02, 1.08, -0.6], 46], [S.bis, [0.02, 1.13, 1.8], [0.03, 1.08, -0.6], 46]]]], t, { wackeln: 0.005, schlag: 0.5 * stoss(t, tK, 0.4, 6) });
    tu.blatt.rotation.y = 0.05 * k * d; tu.blatt.scale.x = 1 + 0.02 * k * d; o.scene.updateMatrixWorld(); no.zeige(t, S.ab - 1.5, [[-0.5, 1.3, -0.55], [0.5, 0.9, -0.55], [-0.55, 0.7, -0.55], [0.52, 1.5, -0.55]], cam); const u = weich(tK, tK + 0.25, t);
    M.da(0.1, -0.02, 0.05).zeige({ haltung: 'steht', richtung: 0, schaut: cam, hand: M.ohren(t, 0.03), gesicht: u > 0.5 ? { augen: 'gekniffen', brauen: 'traurig', mund: 'schrei' } : F.genervt, stoss: -0.12 * u + 0.03 * Math.sin(t * 22) }, cam, t);
  });
} });

// ---------- 3: das Schild ----------
const malt = (plan) => ({ id: 'malt', ab: plan.an('Also malt') - 0.08, bau(R, plan, S) {
  const o = H.zimmer(R), cam = new Kamera(46), { M, E } = leute(o, licht(o), 'ME'), b = 0.66, hh = 0.5, sc = H.pappe(o, b, hh, H.SCHW), gl = effekt.glanz({ ort: [-0.27, 1.03, 0.3], t0: plan.an('neu') + 0.05, dauer: 0.5, groesse: 0.14 }); o.add(gl.g); o.hocker.visible = false;
  const tS = plan.an('ein Schild') - 0.05, t1 = plan.an('Schwester', 2), t2 = plan.an('Zwei Euro', 1) , tz = plan.an('Zwei', 2), t3 = plan.an('Fast'), tE = plan.an('Fast') - 0.02, ende = plan.ende('neu'); void t2;
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.1, 1.12, 1.7], [0.03, 0.9, -0.5], 46], [tS, [0.05, 1.08, 1.4], [0.03, 0.9, -0.5], 46]]],
      [tS, [[tS, [0.2, 1.05, 2.8], [0.24, 0.84, 0.1], 46], [S.bis, [0.2, 1.02, 2.6], [0.24, 0.84, 0.1], 46]]]], t);
    const v0 = (x) => 0.42 + klemm((x - S.ab) / 3.5), u = [misch(Math.min(1, v0(tS)), 1, klemm((t - tS) / Math.max(0.3, t1 + 0.62 - tS))), klemm((t - tz + 0.02) / 0.62), klemm((t - t3 + 0.05) / 0.55)]; gl.zeige(t, cam); sc.g.visible = true;
    if (s === 0) { sc.male([Math.min(1, v0(t)), 0, 0]); sc.g.position.set(0.02, KT + 0.13, -0.12); sc.g.rotation.set(-1.05, 0, 0); } else if (s === 1) { sc.male(u); sc.g.position.set(0, 0.8, 0.1); sc.g.rotation.set(-0.06, 0, 0.012 * Math.sin(t * 9)); } else { sc.male([1, 1, 1]); sc.g.position.set(0, 0.63 + 0.012 * Math.sin(t * 8), 0.1); sc.g.rotation.set(-0.05, 0, 0.02 * Math.sin(t * 6)); }
    o.tisch.visible = s < 2; o.scene.updateMatrixWorld(); const sp = sc.spitze();
    if (s === 0) { const k = sp.clone().add(new V(0.02 + 0.05 * Math.sin(t * 11), 0.03 + 0.015 * Math.sin(t * 17), 0.05)); M.da(0, 0, -0.62).zeige({ haltung: 'steht', richtung: 0, nick: 0.1, blick: [0.3 * Math.sin(t * 11), 0.8], kopfneig: 0.1, hand: { l: h(new V(-0.33, KT + 0.14, -0.1), 'offen', { ellbogen: 1 }), r: h(k, 'faust', { ellbogen: 1 }) }, haelt: { r: H.filzer(H.BLAU) }, gesicht: F.frech }, cam, t, 'lr'); E.weg(); }
    else if (s === 1) { E.weg(); const f = t < tz - 0.08 ? H.BLAU : t < t3 - 0.08 ? H.ROT : H.GRUEN; M.da(0.6, 0.02, 0.2).zeige({ haltung: 'steht', richtung: -0.1, blick: [-0.5, 0.5], nick: 0.06, hand: { l: h(sp.clone().add(new V(0.05, -0.05, 0.06)), 'faust', { ellbogen: 1 }), r: h(M.R(0.3, 0.8), 'faust') }, haelt: { l: H.filzer(f) }, gesicht: F.frech }, cam, t, 'l'); }
    else { M.da(-0.27, 0.02, -0.15).zeige({ haltung: 'steht', richtung: 0.1, schaut: cam, hand: { l: h(new V(-0.32, 0.55, 0.12), 'faust', { ellbogen: 1 }), r: h(M.R(0.2, 0.8), 'faust') }, gesicht: F.frech }, cam, t, 'l'); E.da(0.27, 0.06, -0.15).zeige({ haltung: 'steht', richtung: -0.1, schaut: cam, kopfneig: 0.1 * Math.sin(t * 6), hand: { r: h(new V(0.32, 0.55, 0.12), 'faust', { ellbogen: -1 }), l: h(E.R(-0.2, 0.8), 'faust') }, gesicht: F.froh, stoss: 0.05 * Math.sin(t * 9) }, cam, t, 'r'); }
  });
} });
export const teil1 = (plan) => [markt, singt, essen, zahn, klo, malt].map((f) => f(plan));
