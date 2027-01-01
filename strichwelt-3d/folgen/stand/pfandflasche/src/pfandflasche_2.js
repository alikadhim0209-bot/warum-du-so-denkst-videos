// Folge "pfandflasche", Teil 2: hundert bis hundertfuenfzigtausend, Nachbarin, Strasse mit Stadion
import { Kamera } from './folge.js';
import { Figur, LOOKS, redet } from './figur.js';
import * as H from './pfandflasche_hilfe.js';
import { V, RUDI, NACHBARIN, klemm, weich, stoss, misch, effekt, schnitte, licht, leiste, umlauf, haltFlasche, aufrecht, PIEPU } from './pfandflasche_hilfe.js';

// ---------- 9 bis 13 ----------
const runden = (plan) => ({ id: 'runden', ab: plan.an('Nach') - 0.1, bau(R, plan, S) {
  const o = H.laden(R), cam = new Kamera(44), A = new H.Automat(o), F = new H.Flasche(), r = new Figur(RUDI, { licht: licht(o) }), pf = H.pflaster(); F.k.add(pf); pf.position.set(0.012, 0.325, 0.0); pf.scale.setScalar(0.96); o.scene.add(A.g, F.g, r.g);
  const tH = plan.an('hundert'), tF = plan.an('fünfundzwanzig', 2), tT = plan.an('Nach', 2) - 0.1, tt = plan.an('tausend'), tA = plan.an('Arm') - 0.05, tZ = plan.an('Nach', 3) - 0.1, tz = plan.an('zehntausend'), tp = plan.an('piept'), tX = plan.an('Hunderttausend') - 0.1, tx = plan.ende('Hunderttausend'), tY = plan.an('Hundertfünfzigtausend'), ty = plan.ende('Hundertfünfzigtausend'), tD = plan.an('Die Flasche hat') - 0.1, tP = plan.an('Falten');
  const ra = effekt.rauch({ ort: [0.38, 2.3, -0.1], t0: tX, t1: tD, art: 'weiss', groesse: 0.5, hoehe: 0.8, rate: 9 }), fu = [0.3, 1.1, 1.9, 2.6].map((d, i) => effekt.funken({ ort: [i % 2 ? 0.45 : -0.4, 1.9 - 0.4 * (i % 3), 0.45], t0: tX + d, n: 40, tempo: 3, seed: i + 2 })), sw = effekt.schweiss ? effekt.schweiss({ ort: () => r.kopfpunkt().toArray(), t0: tT + 0.3, t1: tZ }) : null; o.scene.add(ra.g, ...fu.map((e) => e.g)); if (sw) o.scene.add(sw.g); const s0 = o.K.sun.intensity, h0 = o.K.hemi.intensity;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[S.ab, [0.05, 1.5, 4.5], [0.46, 1.4, 0.5], 46], [tT, [0.3, 1.55, 4.05], [0.47, 1.44, 0.5], 46]]],
      [tT, [[tT, [0.1, 0.55, 3.5], [0.72, 1.06, 0.5], 46], [tZ, [0.35, 0.6, 3.15], [0.84, 1.06, 0.5], 46]]],
      [tZ, [[tZ, [0.4, 1.5, 4.1], [0.62, 1.4, 0.8], 40], [tX, [0.6, 1.5, 3.3], [0.78, 1.44, 0.8], 40]]],
      [tX, [[tX, [-0.3, 1.3, 4.7], [0.5, 1.26, 0.4], 46], [tD, [0.4, 1.25, 4.1], [0.52, 1.28, 0.4], 46]], { wackeln: 0.03, schlag: 0.2 * stoss(t, tY, 1, 11) }],
      [tD, [[tD, [0.5, 1.2, 2.95], [0.72, 1.22, 1.0], 40], [S.bis, [0.55, 1.24, 2.6], [0.72, 1.24, 1.0], 40]]]], t);
    const n = i === 0 ? misch(3, 100, weich(S.ab, tF, t)) : i === 1 ? misch(101, 1000, weich(tT, tt + 0.3, t)) : i === 2 ? misch(1001, 10000, weich(tZ, plan.ende('zehntausend'), t)) : i === 3 ? (t < tY ? misch(10001, 100000, weich(tX, tx, t)) : misch(100001, 150000, weich(tY, ty, t))) : 150000, fa = H.faltenVon(n);
    let pose, k = null, u = 0; r.g.position.set(1.02, 0, 0.95); pf.visible = i === 4 && t > tP + 0.12;
    if (i < 4) { u = i === 0 ? (t - S.ab) * 2.1 : i === 1 ? leiste([[tT, 0.02], [tA - 0.15, 1.97]], t) : i === 2 ? (t - tZ) * 1.5 : (t - tX) * 4.3; k = umlauf(u); haltFlasche(F, k); }
    const ph = ((u % 1) + 1) % 1, led = ph > PIEPU && ph < PIEPU + 0.25, pi = i === 2 && t > tp - 0.05 && t < plan.ende('selbst'), arm = i === 1 ? weich(tA - 0.1, tA + 0.15, t) : 0;
    if (i === 0) pose = { arme: { r: 'inhueften' }, richtung: -0.4, schaut: led ? cam : H.blick(cam, [0, 1.6, 0.4], 0.55), hand: { l: { ziel: k.hand, vor: true, form: k.griff ? 'faust' : 'offen' } }, gesicht: 'freude', stoss: led ? 0.2 : 0, versatz: [0, 0.03 * Math.abs(Math.sin(t * 9))] };
    else if (i === 1) pose = { richtung: -0.35, schaut: cam, schweiss: 0.9, hand: arm > 0.5 ? { l: [-0.52 + 0.1 * Math.sin(t * 7), 0.24 + 0.05 * Math.sin(t * 11)], r: { ziel: [-0.28, 1.0 + 0.04 * Math.sin(t * 13)], vor: true, form: 'offen' } } : { l: { ziel: k.hand, vor: true, form: k.griff ? 'faust' : 'offen' } }, gesicht: arm > 0.5 ? { augen: 'gekniffen', brauen: 'traurig', mund: 'zaehne' } : { augen: 'halb', brauen: 'traurig', mund: 'wellig' }, neigung: -0.1 * arm, kopfneig: 0.12 * arm * Math.sin(t * 6) };
    else if (i === 2) pose = { richtung: -0.25, schaut: cam, hand: { l: { ziel: k.hand, vor: true, form: k.griff ? 'faust' : 'offen' } }, gesicht: pi ? { augen: 'weit', brauen: 'hoch', mund: 'o' } : { augen: 'halb', brauen: 'keine', mund: 'wellig' }, stoss: pi ? 0.35 * Math.abs(Math.sin((t - tp) * 12)) : 0, kopfneig: 0.1 * Math.sin(t * 4.6), schweiss: 0.5 };
    else if (i === 3) pose = { richtung: -0.45, schaut: cam, schweiss: 1, hand: { l: { ziel: k.hand, vor: true, form: k.griff ? 'faust' : 'offen' }, r: [0.5 + 0.12 * Math.sin(t * 17), 1.55 + 0.1 * Math.cos(t * 15)] }, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, versatz: [0.012 * Math.sin(t * 50), 0.05 * Math.abs(Math.sin(t * 21))], wind: Math.sin(t * 9) };
    else { const p = [0.5, 1.26 + 0.012 * Math.sin(t * 4), 1.12], hz = aufrecht(F, p, cam, { dreh: 0.12 * Math.sin(t * 3), kipp: 0.06 * Math.sin(t * 2.6) }), q = F.g.localToWorld(new V(0.075, 0.1, 0.08)), w = weich(tD + 0.25, tP + 0.1, t) - weich(tP + 0.35, tP + 0.75, t), z = new V(1.02, 0.95, 1.15).lerp(q, w); r.g.position.set(0.98, 0, 0.98); pose = { tiefe: 0.22, richtung: -0.3, schaut: t > tP + 0.45 ? cam : H.blick(cam, p, 0.5), hand: { l: { ziel: hz, vor: true, form: 'faust' }, r: { ziel: z, vor: true, form: 'finger', zeig: 2.9 } }, gesicht: t > tP + 0.4 ? 'zufrieden' : { augen: 'offen', brauen: 'traurig', mund: 'klein' } }; if (w > 0.05) pf.visible = true; if (t < tP + 0.12) { F.g.updateMatrixWorld(true); const l = F.k.worldToLocal(z.clone()), e = weich(0.9, 1, w); pf.position.set(misch(l.x, 0.012, e), misch(l.y, 0.325, e), misch(l.z - 0.06, 0, e)); } else pf.position.set(0.012, 0.325, 0); }
    F.zeige({ falten: fa }); H.legAuf(A, F, k || { da: false }); const nacht = i === 3 ? 0.5 + 0.5 * Math.sin((t - tX) * 9.5) : 1; o.K.sun.intensity = s0 * misch(0.08, 1, nacht); o.K.hemi.intensity = h0 * misch(0.35, 1, nacht);
    A.setze({ n, led: pi || led ? 1 : 0, blitz: led && i < 3 ? 1 : 0, heiss: i === 3 ? 1 : 0, lauf: t * (i === 3 ? 22 : 7), zittern: i === 3 ? 1.6 : i === 4 ? 0 : led ? 0.5 : 0.15, t, bon: klemm(0.3 + i * 0.25) });
    const g = nacht, li = licht(o, pi ? '#b6ffc4' : i === 3 ? '#' + [misch(120, 255, g), misch(130, 255, g), misch(190, 255, g)].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('') : '#ffffff');
    r.zeige({ haltung: 'steht', vorne: H.latz(pose.richtung), licht: li, ...pose }, cam, t); ra.zeige(t, cam); for (const e of fu) e.zeige(t, cam); if (sw) { sw.zeige(t, cam); sw.g.visible = i === 1; } o.regeln(i === 3 ? t * 6 : t); o.zeige(t, cam);
  } };
} });

// ---------- 14 Nachbarin am Schaufenster, von innen ----------
const fenster = (plan) => ({ id: 'fenster', ab: plan.an('Nur seine') - 0.1, bau(R, plan, S) {
  const o = H.laden(R), li = licht(o), cam = new Kamera(44), A = new H.Automat(o), F = new H.Flasche(), r = new Figur(RUDI, { licht: li }), n = new Figur(NACHBARIN, { licht: li, groesse: 0.97 }), w = H.wagen(o.W); o.scene.add(A.g, F.g, r.g, n.g, w); F.zeige({ falten: 0.95 });
  const tW = plan.an('wundert');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[0, [[S.ab, [0.5, 1.5, 2.15], [-2.5, 1.32, 1.35], 46], [S.bis, [-0.35, 1.52, 1.95], [-2.6, 1.3, 1.2], 46]]]], t);
    const u = weich(S.ab - 0.35, S.ab + 0.65, t), z = misch(2.3, 1.15, u), lu = weich(tW - 0.1, tW + 0.25, t); n.g.position.set(-3.0 + 0.12 * lu, 0, z); w.position.set(-3.05, 0, z - 0.35); w.rotation.y = Math.PI / 2;
    n.zeige({ haltung: u < 0.98 ? 'geht' : 'steht', laufphase: (2.3 - z) / 0.93, richtung: u < 0.95 ? 0.5 : 0.15, schaut: t < tW - 0.2 ? new V(0.2, 1.2, 1.6) : new V(-0.2, 1.4, 1.2 + 0.5 * Math.sin(t * 3)), hand: { l: { ziel: new V(-2.62, 0.98, z + 0.24), form: 'offen' }, r: lu > 0.4 ? { ziel: [0.385, 1.25 + 0.012 * Math.sin(t * 7)], ellbogen: -1, form: 'finger', zeig: 2.95, vor: true } : { ziel: new V(-2.62, 1.0, z - 0.2), form: 'offen' } }, gesicht: lu > 0.3 ? { augenL: 'gekniffen', augen: 'gross', brauen: 'skeptisch', mund: 'klein' } : 'misstrauisch', neigung: 0.06 * lu, kopfneig: 0.1 * Math.sin(t * 2.4) * lu, stoss: 0.1 * lu }, cam, t);
    const k = umlauf((t - S.ab) * 1.4); haltFlasche(F, k); r.g.position.set(1.02, 0, 0.95); A.setze({ n: 150000 + (t - S.ab) * 40, led: 0, t, lauf: t * 6 }); r.zeige({ haltung: 'steht', richtung: -0.5, hand: { l: { ziel: k.hand, vor: true } } }, cam, t); o.regeln(t); o.zeige(t, cam);
  } };
} });

// ---------- 15 winziger Laden, 16 Kran hoch: Stadion ----------
const strasse = (plan) => ({ id: 'strasse', ab: plan.an('So ein') - 0.1, bau(R, plan, S) {
  const o = H.strasse(R), li = licht(o), cam = new Kamera(44), n = new Figur(NACHBARIN, { licht: li, groesse: 0.97 }), w = H.wagen(o.W), p = new Figur(LOOKS.zeitungsmann || LOOKS.ruhiger, { licht: li }); o.scene.add(n.g, w, p.g);
  const tM = plan.an('Und mehr') - 0.1, tG = plan.an('ganzes'), tF = plan.an('Fußballstadion'), M = new H.THREE.Object3D();
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[S.ab, [0.7, 1.35, 10.4], [0.05, 1.95, 0], 46], [tM, [0.35, 1.4, 8.9], [0.05, 1.8, 0], 46]]],
      [tM, [[tM, [0, 5.6, 11], [0, 3.6, -4], 50], [tF + 0.1, [0, 37, 15], [0, 4, -72], 50], [S.bis, [0, 40, 11], [0, 4, -76], 50]]]], t);
    const zu = weich(S.ab, tM, t); n.g.position.set(0.55 - 0.25 * zu, 0, 2.3 + 0.35 * zu); w.position.set(-0.42 - 0.25 * zu, 0, 2.45 + 0.35 * zu); w.rotation.y = Math.PI; w.position.x += 0.72;
    n.zeige({ haltung: 'steht', richtung: -0.35, schaut: new V(-2, 1.0 + 1.6 * zu, 3), hand: { l: { ziel: new V(w.position.x + 0.03, 1.0, w.position.z + 0.3), vor: true, form: 'faust' } }, arme: { r: 'kratztkopf' }, gesicht: { augen: 'gross', brauen: 'skeptisch', mund: 'klein' }, kopfneig: 0.14 * Math.sin(t * 2.6) }, cam, t);
    const x = -7 + (t - S.ab) * 1.15; p.g.position.set(x, 0, 1.2); p.zeige({ haltung: 'geht', laufphase: x / 0.96 }, cam, t); p.g.visible = x < 9;
    o.stadion.position.y = 0.25 * stoss(t, tF, 0.5, 6); o.zeige(t, cam);
  } };
} });
export const teil2 = (plan) => [runden(plan), fenster(plan), strasse(plan)];
