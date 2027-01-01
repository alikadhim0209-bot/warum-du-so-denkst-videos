// Folge "kleingedruckt", Teil 3: Gericht, Riesenlupe, Urteil, Frieden in der Kueche (Einstellungen 18 bis 29)
import * as H from './kleingedruckt_hilfe.js';
import { THREE, V, PI, klemm, weich, stoss, misch, Kamera, schnitte, effekt, punkt, redet, PB, PH, TH, GX, GZ, DX, DZ } from './kleingedruckt_hilfe.js';
const RP = [0, 0.62, -3.2], HP = 1.42, ZP = -2.55; // Richterin, Pult

// ---------- 18, 19: der Direktor grinst, Anton holt die Lupe raus ----------
const vorg = (plan) => ({ id: 'vorg', ab: plan.an('Vor Gericht') - 0.1, bau(R, plan, S) {
  const o = H.saal(R), W = H.werkstoffeNeu(), cam = new Kamera(44), an = H.antonG(), di = H.direktor(), ri = H.richterin(), vt = H.vertrag({ art: 'neu', gestempelt: true }), lu = new H.Lupe(W, 0.25), st = H.gerichtsstuhl(W); o.scene.add(an.g, di.g, ri.g, vt, lu.g, st); H.griffel(vt, PB, -0.02, [-1], 1.2); const fi = H.finger(1.15, 0.36); vt.add(fi);
  const tE = plan.an('Er hat doch') - 0.06, tU = plan.ende('unterschrieben'), tA = plan.an('Anton holt') - 0.1, tL = plan.an('Lupe', 2), tR = plan.an('raus', 2), tS = plan.an('Sie auch') - 0.06; st.position.set(DX, 0, DZ - 0.25);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [0.25, 2.2, 6.3], [0.05, 1.2, -0.6], 52], [tE - 0.4, [0.75, 1.7, 4.0], [0.68, 0.86, 0.4], 46], [tA, [0.86, 1.6, 3.35], [0.84, 0.72, 0.6], 44]]],
      [tA, [[tA, [GX + 0.34, 1.5, 3.9], [GX + 0.2, 1.1, GZ], 42], [tS, [GX + 0.2, 1.5, 3.3], [GX + 0.17, 1.16, GZ], 42], [S.bis, [GX + 0.1, 1.5, 2.75], [GX + 0.08, 1.24, GZ], 42]]]], t);
    st.visible = vt.visible = i === 0; ri.g.position.set(...RP); ri.zeige({ haltung: 'sitzt', sitzhoehe: 0.42, arme: 'schoss', schaut: i ? an.g : di.g, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'flach' }, kopfneig: 0.04 * Math.sin(t * 1.7) }, cam, t);
    an.g.position.set(GX, 0, GZ); di.g.position.set(DX, 0, DZ + 0.25);
    if (i === 0) {
      lu.g.visible = false; const z = weich(tE + 0.25, tE + 0.6, t); vt.scale.setScalar(0.8); vt.position.set(DX - 0.1, misch(0.78, 0.9, z) + 0.006 * Math.sin(t * 4), DZ + 0.55); vt.rotation.set(-0.08, 0, 0.03 * Math.sin(t * 2.2)); fi.visible = z > 0.02; fi.rotation.z = 0.35; fi.position.set(misch(0.35, 0.0, z) + 0.012 * Math.sin(t * 14), misch(-0.3, -0.215, z), 0.025); vt.updateMatrixWorld(true);
      di.zeige({ haltung: 'steht', hand: { l: { ziel: punkt(vt, -PB / 2, -0.02, 0), form: 'faust', vor: true }, r: { ziel: punkt(vt, misch(0.75, 0.52, z), -0.24, -0.02), form: 'faust', vor: true } }, schaut: t > tE ? cam : an.g, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, sprechen: redet(plan, t, tE, tU), kopfneig: 0.06 * Math.sin(t * 2.6) }, cam, t);
      an.zeige({ haltung: 'steht', hand: { l: { ziel: [-0.3, 0.8], form: 'offen', vor: true }, r: { ziel: [0.3, 0.8], form: 'offen', vor: true } }, schaut: di.g, gesicht: { augen: 'offen', brauen: 'skeptisch', mund: 'klein' }, kopfneig: 0.04 * Math.sin(t * 2) }, cam, t);
    } else {
      // ganz langsam: erst hinter der Jackenkante, dann draussen, zuletzt vor das Auge
      const u = klemm((t - tA - 0.1) / (tR + 0.1 - tA - 0.1)), us = u * u * (3 - 2 * u), v = weich(tR + 0.15, tS + 0.1, t), sk = misch(0.4, 1, us); an.g.updateMatrixWorld(true); const kopf = an.kopfpunkt(); lu.g.visible = true; lu.g.scale.setScalar(sk);
      const raus = new V(GX + misch(0.06, 0.47, us), misch(0.92, 1.06, us) + 0.006 * Math.sin(t * 15) * (1 - v), GZ + misch(-0.03, 0.1, weich(0.75, 1, u))); const d = cam.position.clone().sub(kopf).normalize(), auge = kopf.clone().addScaledVector(d, 0.34); auge.x += 0.135; auge.y += 0.06; lu.g.position.copy(raus).lerp(auge, v); lu.g.lookAt(cam.position.x, misch(lu.g.position.y, cam.position.y, v), cam.position.z); lu.k.rotation.z = misch(1.2, 0.38, Math.max(v, weich(0.25, 1, u) * 0.75)); lu.fasst(1.7); lu.zeigAuge(v > 0.6, 0.35 * Math.sin((t - tS) * 3), 0.05, t > tS + 0.62 && t < tS + 0.74 ? 0.9 : 0);
      di.zeige({ haltung: 'steht', sichtbar: false }, cam, t);
      an.zeige({ haltung: 'steht', hand: { r: { ziel: lu.griff(1.7), form: 'faust', vor: true }, l: { ziel: [-0.26, 0.82], form: 'faust', vor: true } }, schaut: cam, gesicht: { augen: v > 0.5 ? 'offen' : 'halb', brauen: 'frech', mund: 'grinsen' }, sprechen: redet(plan, t, tS, S.bis), kopfneig: 0.05 * Math.sin(t * 1.6) }, cam, t);
    }
    o.zeige(t, cam);
  } };
} });

// ---------- 20 bis 22: die Richterin liest ----------
const liest = (plan) => ({ id: 'liest', ab: plan.an('Die Richterin') - 0.08, bau(R, plan, S) {
  const o = H.saal(R), W = H.werkstoffeNeu(), cam = new Kamera(44), ri = H.richterin(), vt = H.vertrag({ art: 'neu', gestempelt: true }), lu = new H.Lupe(W, 0.25); o.scene.add(ri.g, vt, lu.g); o.teile.lampe.visible = false;
  const tN = plan.an('Null', 2) - 0.08, tK = plan.an('Keine', 2), tT = plan.an('Stempel der'), tH = plan.an('Haben Sie') - 0.08, tG = plan.ende('gelesen'), arm = H.unterarm(); o.scene.add(arm.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [0.5, 1.55, -0.3], [0.05, 1.95, -3.2], 46], [tN, [0.3, 1.62, -0.75], [0.04, 1.95, -3.2], 46]]],
      [tN, [[tN, [0.0, HP + 0.92, ZP + 0.36], [0, HP + 0.03, ZP - 0.18], 44], [tH, [0.03, HP + 0.88, ZP + 0.3], [0.02, HP + 0.03, ZP - 0.19], 44]]],
      [tH, [[tH, [0.3, 1.74, -0.7], [0.05, 1.84, -3.2], 42], [S.bis, [0.16, 1.72, -1.1], [0.04, 1.85, -3.2], 42]]]], t);
    o.teile.hammer.visible = i !== 1; vt.visible = i < 2; arm.g.visible = i === 1; lu.g.visible = i < 2; ri.g.position.set(RP[0], RP[1], RP[2] + (i === 2 ? 0.25 * weich(tH, tH + 0.5, t) : 0)); const P = { haltung: 'sitzt', sitzhoehe: 0.42 };
    if (i === 0) { vt.position.set(-0.1, HP + 0.17, ZP - 0.3); vt.rotation.set(0.5, PI, 0); vt.scale.setScalar(0.8); vt.visible = false; ri.g.updateMatrixWorld(true); const kopf = ri.kopfpunkt(), u = weich(S.ab, S.ab + 0.45, t), gr = H.vorAuge(lu, kopf, cam, { seite: 1, dx: 0.14, dy: 0.06, tiefe: 0.36, schraeg: 0.4, u, von: new V(0.4, HP + 0.35, -2.9) }); lu.g.scale.setScalar(0.8); lu.fasst(1.6); lu.zeigText(null); lu.zeigAuge(u > 0.7, 0.8 * Math.sin(t * 5), -0.6); ri.zeige({ ...P, hand: { r: { ziel: lu.griff(1.6), form: 'faust', vor: true }, l: { ziel: new V(-0.35, HP + 0.06, -2.85), form: 'offen', vor: true } }, blick: [0.6 * Math.sin(t * 5), 0.7], gesicht: { augen: 'offen', brauen: 'hoch', mund: 'klein' }, kopfneig: 0.05 * Math.sin(t * 2.5) }, cam, t); }
    else if (i === 1) { vt.scale.setScalar(0.85); vt.position.set(0, HP + 0.035, ZP - 0.3); vt.rotation.set(-1.48, 0, 0.0); vt.updateMatrixWorld(true); const a = weich(tK - 0.35, tK - 0.02, t), b = weich(tT - 0.35, tT - 0.02, t), x = misch(misch(-0.035 + 0.02 * weich(tN + 0.1, tK - 0.35, t), 0, a), 0.07, b), y = misch(misch(0.145, H.ZEILE.geb - 0.01, a), -0.145, b); lu.fasst(null); lu.g.scale.setScalar(0.74); lu.g.position.copy(punkt(vt, x, y, 0.05)); lu.g.rotation.copy(vt.rotation); lu.k.rotation.z = 0.9; lu.g.updateMatrixWorld(true); lu.zeigAuge(false); lu.zeigText(vt.children[0] || vt, PB, PH, x, y, 1.27); const gr = lu.griff(1.9); arm.leg(new V(0.75, HP + 0.25, ZP + 0.35), gr); ri.zeige({ ...P, sichtbar: false }, cam, t); }
    else ri.zeige({ ...P, neigung: 0.0, hand: { l: { ziel: new V(-0.38, HP + 0.04, -2.72), form: 'faust', vor: true }, r: { ziel: new V(0.38, HP + 0.04, -2.72), form: 'faust', vor: true } }, blick: [0.55, 0.45], gesicht: { augen: 'halb', brauen: 'streng', mund: 'klein' }, sprechen: redet(plan, t, tH, tG), kopfneig: 0.08 * Math.sin((t - tH) * 3) }, cam, t);
    o.zeige(t, cam);
  } };
} });

// ---------- 23 bis 25: der Direktor schrumpft, Anton zahlt, Zinsen und Strafe weg ----------
const urteil = (plan) => ({ id: 'urteil', ab: plan.an('Der Direktor wird') - 0.08, bau(R, plan, S) {
  const o = H.saal(R), W = H.werkstoffeNeu(), cam = new Kamera(44), an = H.antonG(), di = H.direktor(), ri = H.richterin(), st = H.gerichtsstuhl(W), gd = H.geld(W, 6), of = H.rechnung(['OFFEN:', '19.000'], H.GR, 0.56, 0.4, 2000), zi = H.rechnung('ZINSEN', '#d8241c', 0.84, 0.56, 1500, { max: 0.88 }), sr = H.rechnung('STRAFE', '#d8241c', 0.84, 0.56, 1500, { max: 0.88 }); o.scene.add(an.g, di.g, ri.g, st, gd, of, zi, sr); st.position.set(DX, 0, DZ);
  const tI = plan.an('immer'), tK = plan.ende('kleiner'), tD = plan.an('Das liest') - 0.03, tE = plan.ende('keiner'), tA = plan.an('Anton muss') - 0.08, tZ = plan.an('zahlen'), tN = plan.an('Neunzehntausend'), tW = plan.an('Die Zinsen und') - 0.08, tH = plan.an('Weg') + 0.06, tk1 = plan.an('Zinsen', 3), tk2 = plan.an('Strafe', 2);
  const staub = effekt.staub({ ort: [0, 1.0, -2.3], t0: tH, n: 12, groesse: 0.6 }), ze = effekt.zettelsturm({ art: 'explosion', sorte: 'brief', ort: [0, 0.8, -2.3], t0: tH, n: 30, hoch: 2.2, weit: 2.5, dauer: 0.15 }); o.scene.add(staub.g, ze.g); H.griffel(of, 0.56, -0.05, [-1], 1.2);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [DX - 0.2, 1.5, 3.4], [DX, 0.98, DZ], 42], [tD, [DX - 0.1, 1.15, 2.75], [DX, 0.86, DZ], 42], [tA, [DX - 0.02, 1.05, 2.3], [DX, 0.8, DZ], 42]]],
      [tA, [[tA, [GX + 0.25, 1.75, 3.6], [GX + 0.04, 1.06, GZ + 0.3], 44], [tW, [GX + 0.08, 1.62, 3.1], [GX + 0.04, 1.06, GZ + 0.3], 44]]],
      [tW, [[tW, [0.3, 1.7, 1.9], [0.05, 1.4, -2.9], 48], [S.bis, [0.1, 1.66, 1.35], [0.04, 1.42, -2.9], 48]], { schlag: 0.8 * stoss(t, tH, 0.45, 9) }]], t);
    st.visible = i === 0; const sch = misch(1, 0.42, weich(S.ab + 0.2, tK + 0.25, t) * 0.85 + 0.15 * weich(tK + 0.25, tE, t));  di.g.scale.setScalar(sch); di.g.position.set(DX, 0.52 - 0.5 * sch, DZ + 0.05);
    di.zeige({ haltung: 'sitzt', sichtbar: i === 0, sitzhoehe: 0.5 * sch, hand: { l: { ziel: [-0.24, 0.74], form: 'faust', vor: true }, r: { ziel: [0.24, 0.74], form: 'faust', vor: true } }, schaut: t > tD ? cam : undefined, blick: t > tD ? undefined : [-0.7, -0.5], gesicht: { augen: 'gross', brauen: 'traurig', mund: 'wellig' }, sprechen: redet(plan, t, tD, tE), schweiss: i === 0 ? weich(tI, tK, t) : 0, stoss: -0.12 * stoss(t, tI, 0.9, 5), kopfneig: 0.07 * Math.sin(t * 7) }, cam, t);
    an.g.position.set(GX, 0, GZ); const hin = weich(tZ - 0.35, tZ + 0.15, t), auf = weich(tN - 0.3, tN + 0.02, t); gd.visible = of.visible = i === 1; gd.scale.setScalar(0.75); gd.position.set(GX + 0.2, misch(1.0, 0.785, hin), misch(GZ + 0.25, GZ + 0.66, hin)); of.position.set(GX - 0.14, misch(0.62, 1.02, auf), GZ + 0.34); of.scale.setScalar(0.86); of.rotation.set(-0.06, 0, 0.03 * Math.sin(t * 3)); of.visible = i === 1 && auf > 0.02; of.updateMatrixWorld(true); gd.updateMatrixWorld(true);
    an.zeige({ haltung: 'steht', sichtbar: i < 2, hand: { r: { ziel: gd.localToWorld(new V(0.3, 0.1, 0.0)), form: 'offen', vor: true }, l: auf > 0.02 ? { ziel: punkt(of, -0.28, -0.05, 0), form: 'faust', vor: true } : { ziel: [-0.3, 0.8], form: 'faust', vor: true } }, schaut: t > tN - 0.1 ? cam : gd, gesicht: { augen: 'offen', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 2.4) }, cam, t);
    for (const [m, x, y, k, tz] of [[zi, -0.46, 1.0, -1, tk1], [sr, 0.46, 0.96, 1, tk2]]) { const s = Math.max(0, t - tH), w = 0.06 * stoss(t, tz, 0.5, 6); m.visible = i === 2 && s < 1.2; m.position.set(x + k * (2.6 * s + 1.2 * s * s), y + 2.0 * s - 2.2 * s * s, -2.44 + 3.2 * s); m.rotation.set(-2.2 * s, k * 1.6 * s, k * (0.05 + 3.2 * s) + w); }
    ri.g.position.set(...RP); const hp = o.punkte.hammergriff, hoch = t < tH ? 0.3 * weich(tH - 0.4, tH - 0.12, t) * (1 - weich(tH - 0.1, tH, t)) : 0; ri.zeige({ haltung: 'sitzt', sitzhoehe: 0.42, hand: { r: { ziel: new V(hp[0], hp[1] - 0.02 + hoch, hp[2]), form: 'faust', vor: true }, l: { ziel: new V(-0.4, HP + 0.05, -2.8), form: 'offen', vor: true } }, blick: i === 2 ? undefined : [0.4, 0.5], schaut: i === 2 ? cam : undefined, gesicht: t > tH ? { augen: 'halb', brauen: 'normal', mund: 'laecheln' } : { augen: 'halb', brauen: 'streng', mund: 'flach' }, kopfneig: 0.04 * Math.sin(t * 2) }, cam, t);
    o.zeige(t, cam, { schlaege: [tH] }); staub.zeige(t, cam); ze.zeige(t, cam);
  } };
} });

// ---------- 26 bis 29: Frieden, der Direktor liest ----------
const ende = (plan) => ({ id: 'ende', ab: plan.an('Später') - 0.08, bau(R, plan, S) {
  const o = H.kueche(R, {}), o2 = o, W = o.W, cam = new Kamera(44), an = H.anton(), di = H.direktor(), ka = H.karte(true), vt = H.klartext(), lu = new H.Lupe(W, 0.17), ta = H.tasse(W), arm = H.unterarm(), li = H.unterarm(); o.scene.add(an.g, di.g, ka, vt, lu.g, ta, arm.g, li.g); H.griffel(ka, H.KB, 0, [1], 0.9); const kl = H.griffel(ka, H.KB, 0, [-1], 0.9), bl = H.brilleAbgelegt(W); o.scene.add(bl); bl.position.set(0.37, TH, 0.3); bl.rotation.y = -0.3;
  const tA = plan.an('Aber diesmal') - 0.08, tZ = plan.an('Jede Zeile') - 0.08, tM = plan.an('Mit Antons') - 0.08, tK = plan.an('Anton bekommt'), tN = plan.an('neue'), tF = plan.an('Frieden'), tV = plan.an('Vertrag', 2); const gl = effekt.glanz({ ort: [0.14, 1.07, 0.06], t0: tN + 0.1, dauer: 0.7, groesse: 0.16 }); o.scene.add(gl.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [0.2, 1.75, 3.3], [0.0, 1.1, -0.5], 46], [tA, [0.0, 1.65, 2.75], [0.0, 1.12, -0.5], 46]]],
      [tA, [[tA, [1.35, 1.9, 2.2], [-0.16, 1.06, -0.4], 46], [tZ, [1.0, 1.8, 2.05], [-0.16, 1.06, -0.4], 46]]],
      [tZ, [[tZ, [-0.03, 1.72, 0.52], [0, TH, 0.04], 42], [tM, [0.03, 1.62, 0.48], [0, TH, 0.03], 42]]],
      [tM, [[tM, [0.1, 1.68, 2.2], [0.0, 1.16, -0.4], 42], [S.bis, [0.02, 1.64, 1.9], [0.0, 1.18, -0.4], 42]]]], t);
    bl.visible = i === 1 || i === 3; ta.position.set(i === 3 ? 0.56 : -0.62, TH, 0.1); ka.visible = i === 0; lu.g.visible = vt.visible = i > 0; arm.g.visible = i === 1 || i === 2; li.g.visible = i === 1; gl.zeige(t, cam);
    if (i === 0) {
      an.g.position.set(-0.44, 0, -0.55); di.g.position.set(0.44, 0, -0.56); const k = weich(tK - 0.1, tN, t), sh = 0.035 * Math.sin(t * 11) * (1 - weich(tF + 0.4, tK, t)), h = new V(0.0, 0.9 + sh, -0.3); ka.scale.setScalar(misch(0.7, 1.15, k)); ka.position.set(misch(0.5, 0.02, k), misch(0.85, 0.99, k), misch(-0.5, 0.0, k)); ka.rotation.set(-0.06, 0, 0.04 * Math.sin(t * 3)); ka.visible = k > 0.03; ka.updateMatrixWorld(true); const g = punkt(ka, H.KB / 2, 0, 0), g2 = punkt(ka, -H.KB / 2, 0, 0), nimm = weich(tN, tN + 0.3, t); kl.visible = nimm > 0.9;
      di.zeige({ haltung: 'steht', hand: { l: { ziel: h, form: 'faust', vor: true, ellbogen: -1 }, r: { ziel: k > 0.03 ? g : [0.3, 0.72], form: 'faust', vor: true } }, schaut: an.g, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'laecheln' }, kopfneig: 0.05 * Math.sin(t * 3) }, cam, t);
      an.zeige({ haltung: 'steht', hand: { r: { ziel: h, form: 'faust', vor: true, ellbogen: -1 }, l: { ziel: new V(-0.72, 0.8, -0.5).lerp(g2, nimm), form: 'faust', vor: true } }, schaut: t > tN + 0.2 ? cam : di.g, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.06 * Math.sin(t * 3.4) }, cam, t); return;
    }
    const P = { haltung: 'sitzt', sitzhoehe: 0.62 }; lu.fasst(i === 3 ? 1.9 : null);
    if (i < 3) {
      vt.scale.setScalar(0.9); vt.position.set(0, TH + 0.03, 0.05); vt.rotation.set(-1.46, 0, 0); vt.updateMatrixWorld(true); const q = (t - tZ) / (tM - tZ), ze = i === 2 ? q * 4 : 0, n = klemm(Math.floor(ze), 0, 3), f = ze - Math.floor(ze), x = i === 2 ? 0.08 * Math.sin(ze * PI * 1.0 - PI / 2) : 0.09 * Math.sin(t * 4), yy = i === 2 ? misch(H.ZL[n], H.ZL[Math.min(3, n + 1)], weich(0.75, 1, f)) : 0.05; lu.g.scale.setScalar(i === 2 ? 0.62 : 0.8); lu.g.position.copy(punkt(vt, x, yy, 0.05)); lu.g.rotation.copy(vt.rotation); lu.k.rotation.z = 0.8; lu.g.updateMatrixWorld(true); lu.zeigAuge(false); lu.zeigText(vt, PB, PH, x, yy, i === 2 ? 1.95 : 1.5);
      di.g.position.set(0, 0, -0.62); const el = new V(0.5, TH + 0.14, -0.42), ell = new V(-0.42, TH + 0.12, -0.45); arm.leg(i === 2 ? new V(0.55, TH + 0.2, 0.3) : el, lu.griff(1.8)); li.leg(ell, punkt(vt, -PB / 2 - 0.02, 0.1, 0.03));
      di.zeige({ ...P, ohneBrille: true, sichtbar: i === 1, hand: { r: { ziel: el, form: 'faust', vor: true }, l: { ziel: ell, form: 'faust', vor: true } }, schaut: vt, gesicht: { augen: 'gross', brauen: 'skeptisch', mund: Math.sin(t * 9) > 0 ? 'klein' : 'o' }, kopfneig: 0.08 * Math.sin(t * 4) }, cam, t); an.g.position.set(-0.95, 0, -0.66); an.zeige({ haltung: 'steht', sichtbar: i === 1, arme: 'verschraenkt', schaut: di.g, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.04 * Math.sin(t * 2) }, cam, t); return;
    }
    di.g.position.set(0.14, 0, -0.62); di.g.updateMatrixWorld(true); vt.scale.setScalar(0.72); vt.position.set(0.06, TH + 0.06, 0.2); vt.rotation.set(-1.3, 0, 0.015 * Math.sin(t * 3)); vt.updateMatrixWorld(true); const kopf = di.kopfpunkt(); lu.zeigText(null); lu.g.scale.setScalar(1); H.vorAuge(lu, kopf, cam, { seite: 1, dx: 0.13, dy: 0.03, tiefe: 0.34, schraeg: 0.35 }); lu.zeigAuge(true, 0.75 * Math.sin((t - tM) * 4.2), -0.45, t > tM + 1.05 && t < tM + 1.17 ? 0.9 : 0);
    di.zeige({ ...P, ohneBrille: true, hand: { r: { ziel: lu.griff(1.9), form: 'faust', vor: true }, l: { ziel: new V(-0.16, TH + 0.06, -0.38), form: 'offen', vor: true } }, blick: [0.5 * Math.sin((t - tM) * 4.2), 0.6], gesicht: { augen: 'offen', brauen: 'skeptisch', mund: 'klein' }, kopfneig: 0.05 * Math.sin(t * 2.4) }, cam, t);
    an.g.position.set(-0.4, 0, -0.78); an.zeige({ haltung: 'steht', arme: undefined, hand: { l: { ziel: [-0.34, 0.98 + 0.01 * Math.sin(t * 4)], form: 'daumen', vor: true }, r: { ziel: [0.2, 0.7], form: 'faust' } }, schaut: cam, gesicht: { augen: 'offen', ...(t > plan.an('Lupe', 3) + 0.2 && t < plan.an('Lupe', 3) + 0.5 ? { augenL: 'gekniffen' } : {}), brauen: 'frech', mund: 'grinsen' }, kopfneig: -0.06 + 0.04 * Math.sin(t * 2) }, cam, t);
  } };
} });
export const teil3 = (plan) => [vorg(plan), liest(plan), urteil(plan), ende(plan)];
