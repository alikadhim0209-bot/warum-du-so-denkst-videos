// Folge "kleingedruckt", Teil 1: Kueche, Stempel, Brief vor der Haustuer, Lupe, Tippen, zwei Blaetter (Einstellungen 1 bis 9)
import * as H from './kleingedruckt_hilfe.js';
import { THREE, V, PI, klemm, weich, stoss, misch, Kamera, schnitte, effekt, punkt, halte, PB, PH, LB, LH, TH, SH } from './kleingedruckt_hilfe.js';

// ---------- 1: Anton schiebt uns den Vertrag hin ----------
const hin = (plan) => ({ id: 'hin', ab: 0, bau(R, plan, S) {
  const o = H.kueche(R), cam = new Kamera(44), an = H.anton(), vt = H.vertrag({ art: 'neu', b: 0.5 }), ta = H.tasse(o.W), lu = new H.Lupe(o.W, 0.1); o.scene.add(an.g, vt, ta, lu.g); ta.position.set(-0.66, TH, -0.02); lu.g.position.set(0.66, TH + 0.02, 0.08); lu.g.rotation.x = -PI / 2; lu.k.rotation.z = -0.5;
  H.griffel(vt, 0.5, 0.2);
  const tH = plan.an('heimlich'), tV = plan.an('Vertrag', 1);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[0, [[0, [0.1, 1.72, 2.25], [0, 1.12, -0.3], 42], [S.bis, [0.03, 1.66, 1.75], [0, 1.1, -0.3], 42]]]], t);
    const u = weich(0.0, tV + 0.25, t + 0.25), z = misch(-0.16, 0.08, u); vt.position.set(0.01 * Math.sin(t * 5), TH + 0.175, z - 0.05); vt.rotation.set(-1.08, 0, 0.02 * Math.sin(t * 4)); vt.updateMatrixWorld(true);
    an.g.position.set(0, 0, -0.62); const zw = t > tH + 0.15 && t < tH + 0.5;
    an.zeige({ haltung: 'sitzt', sitzhoehe: 0.67, nach: undefined, neigung: 0, hand: { l: { ziel: punkt(vt, -0.25, 0.2, 0.0), form: 'faust', vor: true }, r: { ziel: punkt(vt, 0.25, 0.2, 0.0), form: 'faust', vor: true } }, schaut: cam, gesicht: { augen: 'offen', ...(zw ? { augenL: 'gekniffen' } : {}), brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.07 * Math.sin(t * 2.3), stoss: 0.1 * Math.sin(t * 9) * weich(tV, tV + 0.2, t) }, cam, t);
  } };
} });

// ---------- 2: die Bank stempelt ----------
const knall = (plan) => ({ id: 'knall', ab: plan.an('Und', 1) - 0.06, bau(R, plan, S) {
  const o = H.poststelle(R), cam = new Kamera(44), st = H.stempler(), vt = H.vertrag({ art: 'neu' }), sp = H.stempel(o.W, 1.05), ab = H.abdruck(), tS = plan.an('unterschreibt') + 0.12; o.scene.add(st.g, vt, sp); vt.add(ab); H.griffel(vt, PB, 0.1, [-1]); ab.position.set(0.1, H.ZEILE.stempel, 0.003);
  const staub = effekt.staub({ ort: [0.1, SH + 0.05, 0.25], t0: tS, n: 10, groesse: 0.25 }); o.scene.add(staub.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[S.ab, [[S.ab, [0.5, 1.36, 1.42], [0.03, 1.06, -0.1], 44], [S.bis, [0.34, 1.3, 1.2], [0.04, 1.06, -0.1], 44]]]], t, { wackeln: 0.004, schlag: 0.7 * stoss(t, tS, 0.4, 9) });
    vt.rotation.set(-1.05, 0, 0.06); vt.position.set(0, SH + 0.2, 0.06); ab.visible = t >= tS; vt.updateMatrixWorld(true);
    const u = H.takt(t, [tS], 0.35), a = punkt(vt, 0.1, H.ZEILE.stempel, 0.0), n = new V(0, 0, 1).transformDirection(vt.matrixWorld); sp.position.copy(a).addScaledVector(n, 0.27 * u + 0.004); sp.quaternion.setFromUnitVectors(new V(0, 1, 0), n); sp.updateMatrixWorld(true);
    st.g.position.set(0, 0, -0.66); st.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, hand: { r: { ziel: sp.localToWorld(new V(0, 0.19, 0.03)), form: 'faust', vor: true }, l: { ziel: punkt(vt, -0.22, 0.1, 0.02), form: 'faust', vor: true } }, gesicht: { augen: 'zu', brauen: 'normal', mund: 'o' }, kopfneig: -0.16 + 0.05 * Math.sin(t * 2), nick: 0.1 }, cam, t); staub.zeige(t, cam);
  } };
} });

// ---------- 3 bis 5: der Brief vor unserer Nase ----------
const tuer = (plan) => ({ id: 'tuer', ab: plan.an('Du', 1) - 0.08, bau(R, plan, S) {
  const o = H.haustuer(R), cam = new Kamera(44), di = H.direktor(), br = H.brief(); o.scene.add(di.g, br); const hl = H.griffel(br, LB, 0.1), fi = H.finger(0.62, 0.3); br.add(fi); const tU = plan.an('Und ganz unten') - 0.06, tK = plan.an('ganz klein'), tW = plan.an('kostet'), tL = plan.an('Liest du das') - 0.08, tE = plan.an('Eben'), tB = plan.an('Kreditkarte') ;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const Z0 = 0.16, by = 0.98;
    const i = schnitte(cam, [[S.ab, [[S.ab, [-0.14, 1.5, 2.35], [0, 0.89, -0.2], 46], [tU, [0.02, 1.42, 2.05], [0, 0.86, -0.2], 46]]],
      [tU, [[tU, [0.01, by - 0.05, 1.6], [0, by - 0.1, Z0], 38], [tK + 0.1, [0.0, by - 0.18, 1.02], [0, by - 0.2, Z0], 36], [tW - 0.1, [0, by + H.KLEINY, 0.58], [0, by + H.KLEINY - 0.012, Z0], 32], [tL, [0, by + H.KLEINY, 0.54], [0, by + H.KLEINY - 0.012, Z0], 32]]],
      [tL, [[tL, [0.16, 1.5, 1.5], [0.02, 1.3, -0.3], 42], [S.bis, [0.08, 1.48, 1.15], [0.01, 1.32, -0.3], 42]]]], t, { wackeln: 0.002, boden: 0.08 });
    const rein = weich(S.ab, S.ab + 0.45, t), runter = i === 2 ? weich(tL - 0.1, tL + 0.25, t) : 0; br.position.set(0, (i === 1 ? by : misch(0.4, 0.66, i ? 1 : rein)) - 0.06 * runter + 0.006 * Math.sin(t * 2.2) * (i === 1 ? 0 : 1), misch(-0.2, Z0, i ? 1 : rein)); br.rotation.set(i === 1 ? 0 : -0.06, 0, i === 1 ? 0 : 0.02 * Math.sin(t * 1.7)); br.updateMatrixWorld(true);
    di.g.position.set(0, 0, -0.35); const dau = weich(tW + 0.12, tW + 0.5, t); fi.visible = i === 1 && dau > 0; fi.position.set(misch(0.22, -0.035, dau), H.KLEINY + 0.003 + 0.004 * Math.sin(t * 9), 0.012); const hr = { ziel: punkt(br, LB / 2, 0.1, 0.0), form: 'faust', vor: true };
    di.zeige({ haltung: 'steht', hand: { l: { ziel: punkt(br, -LB / 2, 0.1, 0.02), form: 'faust', vor: true }, r: hr }, schaut: cam, versatz: [0, 0], neigung: i === 2 ? 0.05 : 0, gesicht: i === 2 ? (t > tE - 0.05 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : { augen: 'gross', brauen: 'hoch', mund: 'klein' }) : { augen: t > tB ? 'strahlend' : 'offen', brauen: 'hoch', mund: 'grinsen' }, kopfneig: i === 2 && t < tE ? 0.14 : 0.07 * Math.sin(t * 3.2), dreh: 0 }, cam, t);
  } };
} });

// ---------- 6 bis 9: Lupe, Tippen, zwei Blaetter ----------
const schreibt = (plan) => ({ id: 'schreibt', ab: plan.an('Anton schon') - 0.08, bau(R, plan, S) {
  const o = H.kueche(R), W = o.W, cam = new Kamera(44), an = H.anton(), br = H.brief(), lu = new H.Lupe(W, 0.14), fi = H.finger(1.1, 0.5), ul = H.unterarm(), ur = H.unterarm(), pc = H.rechner(W), ts = H.tastatur(W), ta = H.tasse(W), a = H.vertrag({ art: 'alt' }), n = H.vertrag({ art: 'neu' }); o.scene.add(an.g, br, lu.g, pc, ts, ta, a, n, ul.g, ur.g); H.griffel(br, LB, 0.05, [-1], 1.3); H.griffel(a, PB, 0.0, [-1], 1.3); const gn = H.griffel(n, PB, 0.0, [1], 1.3); n.add(fi);
  const tT = plan.an('Er tippt') - 0.08, tG = plan.an('Gleiche', 1) - 0.08, tGr = plan.an('Größe'), tN = plan.an('Nur steht') - 0.08, tZ = plan.an('null', 1), tK = plan.an('Keine', 1), tM = plan.an('Mit', 1);
  ts.position.set(-0.3, TH, 0.0); pc.position.set(0.4, TH, 0.0); pc.rotation.y = 0.5; ta.position.set(-0.78, TH, 0.16);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [-0.1, 1.5, 1.5], [0.03, 1.2, -0.6], 42], [tT, [0.1, 1.46, 1.08], [0.06, 1.24, -0.6], 42]]],
      [tT, [[tT, [-1.05, 1.8, 1.95], [-0.08, 1.04, -0.3], 46], [tG, [-0.7, 1.7, 1.75], [-0.08, 1.06, -0.3], 46]]],
      [tG, [[tG, [0.06, 1.46, 1.75], [0, 1.08, -0.5], 44], [tN, [0, 1.44, 1.42], [0, 1.09, -0.5], 44]]],
      [tN, [[tN, [0.0, 1.95, 0.72], [0.02, 0.72, 0.0], 44], [tZ + 0.2, [0.1, 1.62, 0.48], [0.15, 0.73, 0.02], 42], [S.bis, [0.12, 1.46, 0.42], [0.165, 0.73, 0.03], 42]]]], t);
    ul.g.visible = ur.g.visible = i === 1; fi.visible = i === 3; gn.visible = i === 2; br.visible = i === 0; lu.g.visible = i === 0; pc.visible = ts.visible = i === 1; a.visible = n.visible = i >= 2; ta.visible = i < 2; const P = { haltung: 'sitzt', sitzhoehe: 0.7 }; an.g.position.set(i === 1 ? -0.3 : 0, 0, -0.62); an.g.updateMatrixWorld(true);
    if (i === 0) {
      const kopf = an.kopfpunkt(), u = weich(tM - 0.55, tM - 0.05, t), gr = H.vorAuge(lu, kopf, cam, { seite: 1, dx: 0.14, dy: 0.0, tiefe: 0.34, u, von: new V(0.34, 0.95, -0.15) }); lu.fasst(2.2); lu.zeigAuge(u > 0.75, 0.7 * Math.sin(t * 4.5), -0.5, t > tM + 0.5 && t < tM + 0.62 ? 0.9 : 0);
      br.position.set(-0.17, TH + 0.17, -0.2); br.rotation.set(-0.5, 0.12, 0.05); br.scale.setScalar(0.5); br.updateMatrixWorld(true); an.zeige({ ...P, hand: { r: { ziel: gr, form: 'faust', vor: true }, l: { ziel: punkt(br, -0.27, 0.05, 0.02), form: 'faust', vor: true } }, blick: [0.2 * Math.sin(t * 4.5), 0.4], gesicht: { augen: 'offen', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.04 * Math.sin(t * 2) }, cam, t);
    } else if (i === 1) {
      const k = (p) => Math.max(0, Math.sin(t * 27 + p)), hl = punkt(ts, -0.12 + 0.05 * Math.sin(t * 6), 0.075 + 0.04 * k(0), 0.0), hr = punkt(ts, 0.1 + 0.05 * Math.sin(t * 7 + 1), 0.075 + 0.04 * k(2.5), 0.0), el = new V(-0.56, TH + 0.1, -0.5), er = new V(-0.04, TH + 0.1, -0.5); ul.leg(el, hl); ur.leg(er, hr);
      an.zeige({ ...P, hand: { l: { ziel: el, form: 'faust', vor: true }, r: { ziel: er, form: 'faust', vor: true } }, schaut: pc, gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 9), stoss: 0.06 * Math.sin(t * 27) }, cam, t);
    } else if (i === 2) {
      const u = weich(tGr - 0.1, tGr + 0.25, t), w = t > tG + 0.9 ? 1 : -1; const d = misch(0.19, 0.152, u); for (const [m, s] of [[a, -1], [n, 1]]) { m.scale.setScalar(0.64); m.position.set(s * d, 0.93 + 0.012 * Math.sin(t * 5 + s) * (1 - u), -0.2); m.rotation.set(-0.08, 0, s * -0.05 * (1 - u)); m.updateMatrixWorld(true); }
      an.zeige({ ...P, hand: { l: { ziel: punkt(a, -PB / 2, 0.0, 0.02), form: 'faust', vor: true }, r: { ziel: punkt(n, PB / 2, 0.0, 0.02), form: 'faust', vor: true } }, blick: t < tGr + 0.3 ? [0.8 * Math.sin((t - tG) * 5.2), 0.5] : undefined, schaut: t > tGr + 0.3 ? cam : undefined, gesicht: { augen: 'gross', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.08 * Math.sin((t - tG) * 5.2) }, cam, t);
    } else {
      for (const [m, s] of [[a, -1], [n, 1]]) { m.scale.setScalar(0.64); m.position.set(s * 0.165, TH + 0.035, 0.0); m.rotation.set(-1.45, 0, s * -0.02); m.updateMatrixWorld(true); }
      const u = weich(tZ - 0.3, tZ - 0.05, t), k = weich(tK - 0.25, tK, t), y = misch(H.ZEILE.zins, H.ZEILE.geb, k) - 0.035, x = misch(0.5, 0.17 - 0.012 * Math.sin(t * 9), u); fi.position.set(x, y, 0.02); fi.rotation.z = 0.75; an.zeige({ ...P, hand: { l: { ziel: punkt(a, -0.19, 0.27, 0.02), form: 'faust', vor: true }, r: { ziel: new V(0.42, TH + 0.1, -0.5), form: 'faust', vor: true } }, schaut: t > tK + 0.35 ? cam : punkt(n, 0, 0.1), gesicht: { augen: 'offen', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 2) }, cam, t);
    }
  } };
} });
export const teil1 = (plan) => [hin(plan), knall(plan), tuer(plan), schreibt(plan)];
