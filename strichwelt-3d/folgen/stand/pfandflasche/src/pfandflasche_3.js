// Folge "pfandflasche", Teil 3: Pruefer, "Hier.", Gericht, Kuehlschrank
import { Kamera } from './folge.js';
import { Figur, Ding, LOOKS, redet } from './figur.js';
import { gericht } from './innen_gericht.js';
import * as H from './pfandflasche_hilfe.js';
import { V, RUDI, NACHBARIN, PRUEFER, RICHTERIN, klemm, weich, stoss, misch, effekt, schnitte, licht, aufrecht } from './pfandflasche_hilfe.js';
const mitPflaster = () => { const F = new H.Flasche(), p = H.pflaster(); F.zeige({ falten: 0.95 }); p.position.set(0.012, 0.325, 0); p.scale.setScalar(0.96); F.k.add(p); return F; };
const PFEIFT = { augen: 'offen', brauen: 'hoch', mund: 'o' };

// ---------- 17 rechnet nach, 18 leere Kiste, 19 wo sind die alle, 20 Hier ----------
const pruefer = (plan) => ({ id: 'pruefer', ab: plan.an('Dann rechnet') - 0.1, bau(R, plan, S) {
  const o = H.laden(R), li = licht(o), cam = new Kamera(44), A = new H.Automat(o), F = mitPflaster(), r = new Figur(RUDI, { licht: li }), p = new Figur(PRUEFER, { licht: li }), kb = new Ding({ was: 'klemmbrett', text: '177.451', gross: 1 }, { licht: li }), ki = H.leereKiste(o.W), sp = H.spinne(); o.scene.add(A.g, F.g, r.g, p.g, kb.g, ki, sp);
  const tS = plan.an('So viele'), tD = plan.an('Die passen') - 0.1, tg = plan.an('gar'), tW = plan.an('Wo sind') - 0.1, tH = plan.an('Rudi hält') - 0.1, th = plan.an('hoch'), tX = plan.an('Hier', 2), sa = effekt.staub({ ort: [-0.3, 1.0, 1.6], t0: tg, n: 9, groesse: 0.3 }), gl = effekt.glanz({ ort: () => F.g.localToWorld(new V(0.05, 0.12, 0.09)).toArray(), t0: th + 0.15, dauer: 0.7, groesse: 0.35 }); o.scene.add(sa.g, gl.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[S.ab, [-0.1, 1.45, 4.3], [0.42, 1.2, 0.8], 46], [tD, [0.1, 1.45, 3.8], [0.42, 1.24, 0.8], 46]]],
      [tD, [[tD, [-0.3, 0.8, 4.2], [-0.08, 0.95, 1.3], 46], [tW, [-0.15, 0.85, 3.9], [-0.13, 0.96, 1.3], 46]]],
      [tW, [[tW, [0.0, 1.5, 4.5], [0.43, 1.34, 1.4], 42], [tH, [0.15, 1.5, 4.0], [0.41, 1.36, 1.4], 42]]],
      [tH, [[tH, [0.55, 1.15, 4.3], [0.55, 1.28, 1.0], 44], [S.bis, [0.62, 1.3, 3.65], [0.66, 1.38, 1.0], 44]], { schlag: 0.15 * stoss(t, tX, 0.5, 8) }]], t);
    const red = (a, b) => redet(plan, t, a, b); let P, Q, kx = false, pw = false; ki.visible = sp.visible = false; kb.g.visible = false; F.g.visible = false;
    r.g.position.set(1.12, 0, 0.95); const pf = { richtung: -0.2, blick: [Math.sin(t * 2.2) * 0.9, -0.4], gesicht: PFEIFT, arme: { l: 'hintermkopf', r: 'inhueften' }, kopfneig: 0.1 * Math.sin(t * 2.2), schweiss: 0.6 };
    if (i === 0) { p.g.position.set(0.12, 0, 1.35); const w = t < tS; P = { haltung: 'steht', richtung: 0.25, schaut: w ? H.blick(cam, [0.1, 0.6, 1.8], 0.25) : t > tS + 0.9 ? cam : H.blick(cam, [1.12, 1.44, 0.95], 0.45), nick: w ? 0.3 : 0, hand: { l: { ziel: [-0.16, 0.92 + 0.01 * Math.sin(t * 3)], vor: true, form: 'faust' }, r: w ? { ziel: [0.06 + 0.05 * Math.sin(t * 15), 1.04 + 0.03 * Math.sin(t * 23)], vor: true, form: 'faust' } : { ziel: [0.44, 1.32 + 0.03 * Math.sin(t * 8)], vor: true, form: 'faust' } }, haelt: { l: { was: 'klemmbrett', text: '177.451', gross: 1.15 }, r: 'stift' }, gesicht: w ? { augen: 'halb', brauen: 'streng', mund: 'zu' } : 'misstrauisch', sprechen: red(tS, tD) }; Q = pf; }
    else if (i === 1) { p.g.position.set(-0.3, 0, 1.45); const s = weich(tD, tD + 0.4, t), ru = Math.sin(t * 19) * 0.05 * weich(tg - 0.35, tg - 0.1, t) * (1 - weich(tg + 0.8, tg + 1.1, t)); ki.visible = true; ki.position.set(-0.3, misch(0.5, 0.86, s) + ru, 1.62); ki.rotation.set(0.15 + (Math.PI - 0.3) * weich(tD + 0.25, tg - 0.3, t), 0, -ru * 2); ki.updateMatrixWorld(true); const hd = (d) => new V(-0.3 + d * 0.275, ki.position.y + d * ru * 0.5, 1.62); P = { haltung: 'steht', richtung: 0.05, schaut: t > tg + 0.5 ? cam : sp.visible ? sp : cam, hand: { l: { ziel: hd(-1), ellbogen: -1, vor: true, form: 'faust' }, r: { ziel: hd(1), ellbogen: 1, vor: true, form: 'faust' } }, gesicht: { augen: 'weit', brauen: 'skeptisch', mund: 'klein' }, sprechen: red(tD, tW), neigung: 0.03 * Math.sin(t * 5) }; Q = { ...pf, gesicht: 'nervoes' }; const d = t - tg; if (d > 0) { const l = 0.05 + 0.07 * (1 - Math.exp(-d * 4) * Math.cos(d * 9)); sp.visible = true; sp.position.set(-0.42 + 0.03 * Math.sin(t * 3), ki.position.y - 0.13 - l, 1.66); sp.userData.faden.scale.y = l; sp.rotation.y = 0.3 * Math.sin(t * 2); } }
    else if (i === 2) { p.g.position.set(-0.02, 0, 1.75); P = { haltung: 'steht', arme: { l: 'schultert', r: 'schultert' }, richtung: 0.1 + 0.2 * Math.sin(t * 3), schaut: cam, hand: { l: [-0.5, 1.12 + 0.05 * Math.sin(t * 8)], r: [0.5, 1.12 + 0.05 * Math.sin(t * 8 + 1)] }, handform: 'offen', gesicht: { augen: 'gross', brauen: 'wuetend', mund: 'schrei' }, sprechen: red(tW, tH), neigung: 0.04 * Math.sin(t * 7) }; Q = { ...pf, gesicht: 'ertappt', schweiss: 1 }; }
    else { p.g.position.set(0.1, 0, 0.95); r.g.position.set(1.0, 0, 1.2); const u = weich(tH + 0.15, th + 0.1, t), b = [misch(0.95, 0.56, u), misch(0.85, 1.58, u) + 0.012 * Math.sin(t * 3), 1.36], z = t > tX - 0.05; const hz = aufrecht(F, b, cam, { dreh: 0.1 * Math.sin(t * 2), kipp: 0.05 * Math.sin(t * 3) }); F.g.visible = true; const f = klemm((t - tX - 0.1) / 0.45); kx = z;
      P = { haltung: 'steht', richtung: 0.3, schaut: F.g.position.clone().lerp(cam.position, 0.35), hand: { l: z ? [-0.34, 1.25 + 0.02 * Math.sin(t * 20)] : { ziel: [-0.16, 0.95], vor: true, form: 'faust' }, r: z ? [0.34, 1.3 + 0.02 * Math.sin(t * 20)] : [0.3, 0.7] }, handform: z ? 'offen' : undefined, haelt: z ? null : { l: { was: 'klemmbrett', text: '177.451', gross: 1.15 } }, gesicht: z ? { augen: 'tot', brauen: 'hoch', mund: 'staunen' } : 'misstrauisch', stoss: z ? 0.3 * Math.exp(-(t - tX) * 5) : 0 };
      if (z) { kb.g.visible = true; kb.g.position.set(0.0, misch(0.95, 0.09, f * f) + (f >= 1 ? 0.06 * Math.abs(Math.sin((t - tX) * 11)) * Math.exp(-(t - tX - 0.5) * 5) : 0), 1.25); }
      Q = { haltung: 'steht', richtung: -0.12, schaut: cam, hand: { l: { ziel: hz, vor: true, form: 'faust' }, r: [0.3, 1.18 + 0.02 * Math.sin(t * 6)] }, handform: { r: 'offen' }, gesicht: z ? { augen: 'offen', brauen: 'traurig', mund: 'laecheln' } : 'unschuld', sprechen: red(tX, S.bis), schweiss: 0.7, stoss: 0.06 * Math.sin(t * 4) }; }
    A.setze({ n: 177451, lauf: t * 0.6, t, bon: 1 }); p.zeige(P, cam, t); r.zeige({ haltung: 'steht', vorne: H.latz(Q.richtung), ...Q }, cam, t); if (kx) kb.zeige({ dreh: 0.9 * klemm((t - tX) * 2), gross: 1.15 }, cam, t);
    sa.zeige(t, cam); sa.g.visible = i === 1; gl.zeige(t, cam); gl.g.visible = i === 3; o.regeln(t); o.zeige(t, cam);
  } };
} });

// ---------- 21 bis 24 Gericht ----------
const recht = (plan) => ({ id: 'recht', ab: plan.an('In Köln') - 0.1, bau(R, plan, S) {
  const o = gericht(R, { schrift: 'AMTSGERICHT KÖLN', richter: 'RICHTERIN', karte: { titel: 'AKTE', name: 'Flasche', fuss: 'PFAND' }, hutbaum: false }), li = licht(o), cam = new Kamera(44), F = mitPflaster(), r = new Figur(RUDI, { licht: li }), ri = new Figur(RICHTERIN, { licht: li }), n = new Figur(NACHBARIN, { licht: li }), p = new Figur(PRUEFER, { licht: li }), kar = H.beweis(), leute = [LOOKS.passant1, LOOKS.passant2, LOOKS.passant3].filter(Boolean).map((l) => new Figur(l, { licht: li })); o.scene.add(F.g, r.g, ri.g, n.g, p.g, kar, ...leute.map((f) => f.g)); o.teile.hammer.visible = false;
  const tH = plan.an('Hundertsiebenundsiebzigtausend') - 0.1, tU = plan.an('Das Urteil') - 0.1, tZ = plan.an('zehn') - 0.1, tB = plan.an('Bewährung'), sl = [plan.an('Urteil') + 0.05, plan.an('Urteil') + 0.42], T = o.punkte.tischplatte;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[S.ab, [-1.35, 1.85, 4.9], [0.22, 1.6, -1], 52], [tH, [-1.15, 1.8, 4.3], [0.25, 1.6, -1], 52]]],
      [tH, [[tH, [0.05, 1.55, -1.6], [0.33, 0.94, 0.7], 42], [tU, [0.28, 1.58, -1.45], [0.34, 0.94, 0.7], 42]]],
      [tU, [[tU, [0.35, 1.5, 0.0], [0.14, 1.82, -3.2], 42], [tZ, [0.25, 1.55, -0.45], [0.12, 1.82, -3.2], 42]], { schlag: 0.35 * sl.reduce((a, h) => a + stoss(t, h, 0.35, 11), 0) }],
      [tZ, [[tZ, [0.6, 1.6, -2.1], [0.34, 0.95, 0.8], 42], [S.bis, [0.45, 1.6, -1.65], [0.34, 0.95, 0.8], 42]]]], t);
    const hg = weich(plan.an('zehn'), plan.an('zehn') + 0.4, t) * (i === 3), auf = weich(tB + 0.15, tB + 0.5, t) * (i === 3);
    F.g.position.set(T[0] - 0.27, T[1] + 0.23 - 0.01 * hg, T[2]); F.g.rotation.set(0, Math.atan2(cam.position.x - F.g.position.x, cam.position.z - F.g.position.z) + 0.08 * Math.sin(t * 2), (i === 3 ? 0.3 * (hg - auf) : 0.03 * Math.sin(t * 5)), 'YXZ'); kar.position.set(T[0] + 0.1, T[1], T[2] - 0.08); kar.rotation.y = Math.PI * 0 + 0.12; kar.visible = true;
    r.g.position.set(0.42, 0, 1.15); const hand = F.g.localToWorld(new V(0, 0.1, 0));
    r.zeige(i === 0 ? { haltung: 'steht', hinten: true, richtung: 0.2, schaut: cam, gesicht: 'nervoes', schweiss: 0.8, kopfneig: 0.08 * Math.sin(t * 4) } : { haltung: 'steht', richtung: -0.1, vorne: H.latz(-0.1), tiefe: i === 3 ? 0 : 0, schaut: i === 3 ? cam : H.blick(cam, [0.3, 1.0, 0], 0.5), hand: { r: i === 3 ? (auf > 0.3 ? { ziel: [0.24, 1.7], vor: true, form: 'offen' } : { ziel: [0.36, 0.8] }) : [0.34, 1.2 + 0.03 * Math.sin(t * 7)], l: [-0.34, 0.86 + 0.01 * Math.sin(t * 9)] }, handform: { r: 'offen' }, gesicht: i === 3 ? (auf > 0.3 ? { augen: 'zu', brauen: 'traurig', mund: 'laecheln' } : { augen: 'muede', brauen: 'traurig', mund: 'traurig' }) : { augen: 'weit', brauen: 'traurig', mund: 'zaehne' }, schweiss: 0.9, kopfneig: i === 3 ? 0.22 * (hg - auf) + 0.03 * Math.sin(t * 5) : 0.05 * Math.sin(t * 3), versatz: [0, -0.03 * hg], sprechen: 0 }, cam, t);
    ri.g.position.set(o.punkte.richter[0], o.punkte.richter[1] - 0.45, o.punkte.richter[2]); const hoch = sl.reduce((m, h) => Math.max(m, t > h - 0.3 && t < h ? weich(0, 0.18, t - h + 0.3) * (1 - weich(0.2, 0.3, t - h + 0.3)) : 0), 0) + (t < sl[0] - 0.3 ? 0.35 : 0);
    ri.zeige({ haltung: 'sitzt', schaut: i === 2 ? cam : r.g, hand: { r: { ziel: new V(0.5, misch(1.56, 2.25, klemm(hoch)), -2.85), vor: true, form: 'faust', winkel: misch(1.25, 0.1, klemm(hoch)) }, l: { ziel: new V(-0.45, 1.5, -2.85), vor: true, form: 'offen' } }, haelt: { r: 'hammer' }, gesicht: { augen: 'halb', brauen: 'streng', mund: i === 2 && t > sl[0] ? 'offen' : 'zu' }, kopfneig: 0.03 * Math.sin(t * 2), stoss: -0.2 * sl.reduce((a, h) => a + (t > h ? Math.exp(-(t - h) * 9) : 0), 0) }, cam, t);
    n.g.position.set(-1.0, 0, 5.05); p.g.position.set(1.2, 0, 5.05); n.g.visible = p.g.visible = i > 0; n.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, schaut: cam, gesicht: 'frech', arme: 'klatscht' }, cam, t); p.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, schaut: cam, gesicht: 'streng', haelt: { l: 'klemmbrett' } }, cam, t); leute.forEach((f, k) => { f.g.visible = i > 0; f.g.position.set([-1.75, 1.85, 2.5][k], 0, 5.05); f.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, schaut: cam, kopfneig: 0.05 * Math.sin(t * 2 + k) }, cam, t); });
    o.zeige(t, cam, {});
  } };
} });

// ---------- 25 Kueche, 26 Blick aus dem Kuehlschrank ----------
const kueche = (plan) => ({ id: 'kueche', ab: plan.an('Zu Hause') - 0.1, bau(R, plan, S) {
  const o = H.kueche(R), cam = new Kamera(44), F = mitPflaster(), look = H.NACHT, r = new Figur(look, { licht: licht(o) }); o.scene.add(F.g, r.g);
  const tK = plan.an('Kühlschrank'), tA = plan.an('auf', 2), tU = plan.an('Und der') - 0.1, tP = plan.an('Piep', 4), gr = new H.THREE.Color(0x6bff8c), ws = new H.THREE.Color(0xfff2d0);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[S.ab, [1.0, 1.5, 4.1], [0.42, 1.2, 0.4], 46], [tU, [0.85, 1.45, 3.6], [0.42, 1.24, 0.4], 46]]],
      [tU, [[tU, [0.02, 1.3, -0.95], [0.06, 1.33, 1.0], 50], [S.bis, [0.0, 1.33, -0.76], [0.03, 1.35, 1.0], 50]], { ruheAus: false }]], t);
    const th = i ? 1.95 : 1.95 * weich(tK + 0.1, tA + 0.35, t), a = weich(0.02, 0.5, th); o.tuer.rotation.y = -th; o.tuer.updateMatrixWorld(true); o.rueck.visible = o.hinten.visible = i === 0;
    const pi = t > tP && ((t - tP) % 0.62) < 0.3, zk = t > tP + 0.25 && Math.sin((t - tP) * 31) > 0; o.innen.intensity = (i ? 0.9 : 1.5) * a * (pi ? 1.7 : 1); o.innen2.intensity = (i ? 1.0 : 1.5) * a * (pi ? 1.7 : 1); for (const l of [o.innen, o.innen2]) l.color.copy(pi ? gr : ws); o.birne.material.color.copy(pi ? gr : ws).multiplyScalar(a > 0.05 ? 1.5 : 0.15);
    aufrecht(F, [-0.07, 1.2, 0.12], cam, { dreh: i ? 0.05 * Math.sin(t * 2) : 0, kipp: pi ? 0.03 * Math.sin(t * 60) : 0 });
    r.g.position.set(i ? 0.13 : 0.98, 0, i ? 1.12 : 0.85); const g = o.griff(), los = th > 1.3, ton = a < 0.05 ? '#8f9cd0' : pi ? '#b9ffc6' : '#fff3d6', dk = (x) => '#' + new H.THREE.Color('#8f9cd0').lerp(new H.THREE.Color(ton), x).getHexString();
    r.zeige({ haltung: 'steht', licht: licht(o, dk(a)), richtung: i ? 0 : -0.45, schaut: i ? (t > tP ? cam : new V(0.1, 1.2, 0.1)) : H.blick(cam, [0, 1.3, 0.2], 0.35), hand: i ? { r: { ziel: [0.36, 0.95 + 0.02 * Math.sin(t * 5)] }, l: t > tP + 0.1 ? { ziel: [-0.42, 1.15 + 0.03 * Math.sin(t * 25)], form: 'offen' } : { ziel: [-0.3, 1.02] } } : { l: los ? { ziel: [-0.42, 0.98], form: 'offen' } : { ziel: g, vor: true, form: 'faust' }, r: { ziel: [0.3, 1.0 + 0.03 * Math.sin(t * 5)], form: 'offen' } }, gesicht: i ? (t > tP ? { augen: 'weit', augenL: zk ? 'gekniffen' : 'weit', brauen: 'hoch', mund: 'zaehne' } : 'zufrieden') : a > 0.4 ? 'zufrieden' : 'muede', stoss: t > tP ? 0.25 * Math.exp(-(t - tP) * 4) : 0, kopfneig: t > tP ? 0.05 * Math.sin(t * 34) : 0.05 * Math.sin(t * 2.4) }, cam, t);
    o.zeige(t, cam);
  } };
} });
export const teil3 = (plan) => [pruefer(plan), recht(plan), kueche(plan)];
