// Folge "kampfjet", Teil 3: die Werbung vor der Schule (4, 19) und das Gericht (17, 18, 20)
import * as H from './kampfjet_hilfe.js';
import { V, PI, LEO_A, LICHT, LICHT_I, klemm, weich, stoss, misch, Kamera, schnitte, effekt, Figur, redet } from './kampfjet_hilfe.js';
import { gericht } from './orte_innen.js';
import { fernseher } from './innen_wohnzimmer.js';
export const schuleBau = (R, plan) => {
  const o = H.schule(R), z = H.zeiten(plan), cam = new Kamera(46), F = (l) => { const f = new Figur(l, { licht: LICHT }); o.scene.add(f.g); return f; }, pi = F(H.SCHUELER), ki = H.KINDER.map(F), KP = [[-2.0, 7.0], [1.9, 6.9], [2.8, 7.3], [-3.1, 7.3]], j = o.jet, tA = plan.an('landet') + 0.12, tH = plan.an('Kampfjet', 2) + 0.15, tB = plan.an('Sieben Millionen Punkte', 1) - 0.2, qu = effekt.staub({ ort: [5.2, 0.15, -0.3], t0: tA, n: 24, groesse: 0.9 }), q2 = effekt.staub({ ort: [3.6, 0.15, -0.5], t0: tA + 0.15, n: 18, groesse: 0.7 }); o.scene.add(qu.g, q2.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const flug = t > z.s5 + 1;
    if (!flug) { const u = klemm((t - z.s4) / (tH + 0.2 - z.s4)), X = misch(9.5, 0.7, 1 - (1 - u) ** 2.2), h = 3.6 * (1 - weich(z.s4 - 0.1, tA, t)); j.position.set(X, 0.02 + h + 0.05 * Math.abs(stoss(t, tA, 0.5, 4)), 0); j.rotation.set(0, PI, 0.1 * (1 - weich(tA, tA + 0.3, t)) + 0.02 * stoss(t, tH + 0.2, 0.6, 3)); j.userData.flamme(0.5 * (1 - weich(tA, tA + 0.3, t)), t); j.userData.haube(weich(tH + 0.1, tH + 0.55, t)); o.banner(weich(tB, tB + 0.4, t));
      schnitte(cam, [[z.s4, [[z.s4, [-1.5, 1.4, -5.9], [4.6, 2.9, 0], 52], [tA + 0.15, [-1.4, 1.5, -6.2], [1.4, 2.5, 0], 52], [tH + 0.35, [-0.7, 1.9, -6.5], [-0.35, 2.75, 0], 51], [z.s5, [-0.5, 2.0, -5.7], [-0.25, 2.75, 0], 50]], { schlag: 0.7 * stoss(t, tA, 0.5, 8) }]], t);
      H.setzeSchueler(pi, j, { arme: t > tH + 0.45 ? 'winkt' : 'haelt', schaut: cam, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.08 * Math.sin(t * 5) }, cam, t); }
    else { const u = (t - z.s19) / (z.s20 - z.s19), X = misch(19.5, 1.5, u), y = misch(7.4, 6.4, u) + 0.25 * Math.sin(t * 2.2); o.banner(1); j.position.set(X, y, 0); j.rotation.set(0.1 * Math.sin(t * 1.9), PI, -0.05); j.userData.flamme(1, t); j.userData.haube(0); const f = (a, b) => [X + a[0], y + a[1], a[2]];
      schnitte(cam, [[z.s19, [[t, f([misch(-4.6, -1.0, u), misch(2.3, 1.9, u), misch(-4.4, -6.6, u)]), f([misch(-0.9, -0.3, u), 1.25, 0]), 50]]]], t, { wackeln: 0.03 });
      H.setzeSchueler(pi, j, { arme: 'jubelt', schaut: cam, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'schrei' }, kopfneig: 0.1 * Math.sin(t * 7) }, cam, t); }
    ki.forEach((f, k) => { f.g.position.set(KP[k][0], 0.065, KP[k][1]); f.zeige({ haltung: 'steht', arme: ['jubelt', 'winkt', 'jubelt', 'zeigthoch'][k], schaut: j, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: k % 2 ? 'staunen' : 'schrei' }, kopfneig: 0.06 * Math.sin(t * 6 + k) }, cam, t); });
    qu.zeige(t, cam); q2.zeige(t, cam); o.zeige(t, cam);
  } };
};

export const gerichtBau = (R, plan) => {
  const o = gericht(R, { stimmung: 'tag', schrift: 'GERICHT', richter: 'RICHTERIN' }), z = H.zeiten(plan), cam = new Kamera(46), F = (l) => { const f = new Figur(l, { licht: LICHT_I }); o.scene.add(f.g); return f; }, leo = F(LEO_A), ri = F(H.RICHTERIN), pu = [H.FREUNDE[0], H.NACHBAR, H.FREUNDE[1], H.REICHE].map(F), PP = [[1.35, 2.75], [-0.55, 2.75], [-1.3, 2.85], [2.1, 2.85]]; o.teile.karte.visible = false; o.teile.fahnen.forEach((f) => { f.visible = false; });
  const kg = H.katalog(); kg.scale.setScalar(1.35); o.scene.add(kg); const tv = fernseher(o.U, H.tvbild); tv.scale.setScalar(0.95); tv.position.set(-0.32, 0.55, -1.15); tv.rotation.y = PI / 2 - 0.2; o.scene.add(tv); const li = new H.THREE.PointLight(0x9fd0ff, 1.2, 3.2, 1.4); li.position.set(-0.45, 1.5, -1.7); o.scene.add(li);
  const tL = plan.an('verliert') + 0.08, tPr = plan.an('Da stand ein Preis') - 0.1, P = new V(...o.punkte.richter);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [z.s17, [[z.s17, [0.3, 1.74, -2.1], [0.58, 1.14, 1.2], 47], [z.s18, [0.4, 1.66, -1.75], [0.57, 1.18, 1.2], 47]]],
      [z.s18, [[z.s18, [0.45, 1.95, 1.3], [-0.12, 1.5, -3.0], 46], [z.s19, [0.35, 1.9, 0.8], [-0.1, 1.58, -3.0], 44]]],
      [z.s20, [[z.s20, [-0.6, 1.8, 3.5], [0.33, 1.42, -0.49], 50], [tL - 0.1, [-0.55, 1.75, 3.35], [0.38, 1.4, -0.6], 50], [z.s21, [-0.45, 1.65, 3.05], [0.55, 1.32, -0.77], 50]], { schlag: 0.8 * stoss(t, tL, 0.4, 9) }]], t), n = [17, 18, 20][i];
    tv.visible = li.visible = n === 18; kg.visible = n === 17; leo.g.position.set(0.35, 0, 1.0); let pR = { haltung: 'sitzt', sitzhoehe: 0.5 };
    ri.g.position.set(P.x, P.y - 0.5, P.z);
    if (n === 17) { const u = weich(tPr, tPr + 0.2, t), k = new V(0.84, 1.26 + 0.02 * u + 0.012 * stoss(t, tPr + 0.15, 0.5, 6), 0.72); kg.position.copy(k); kg.rotation.set(-0.04, PI - 0.1, 0.03 * Math.sin(t * 3)); kg.updateMatrixWorld(true); leo.zeige({ haltung: 'steht', hand: { l: { ziel: kg.localToWorld(new V(0.16, -0.29, 0.02)), form: 'faust', vor: true }, r: { ziel: new V(misch(0.05, 0.47, u), misch(0.86, 1.16, u) + 0.02 * Math.sin(t * 15) * u, 0.68), form: u > 0.4 ? 'finger' : 'faust', zeig: PI - 0.15, vor: true } }, schaut: t < tPr + 0.9 ? new V(0, 1.9, -3) : cam, sprechen: redet(plan, t, tPr, plan.ende('ein Preis')), gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' }, kopfneig: 0.05 * Math.sin(t * 6) }, cam, t); }
    else if (n === 18) { leo.zeige({ sichtbar: false }, cam, t); tv.userData.male('alt|' + t.toFixed(2) + '|7000000'); li.intensity = 1.2 + 0.5 * Math.sin(t * 9); pR = { ...pR, neigung: 0.12, arme: 'schoss', schaut: cam, blick: [-0.5, 0.6], gesicht: { augen: 'halb', brauen: 'skeptisch', mund: t > z.s18 + 1.4 ? 'wellig' : 'zu' }, kopfneig: 0.08 * Math.sin(t * 2.2) }; }
    else { const w = t >= tL + 0.28, g = weich(tL + 0.1, tL + 0.28, t); leo.g.position.set(0.35, 0, 1.0); leo.zeige(w ? { haltung: 'steht', arme: 'haengt', schaut: cam, neigung: 0.05, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'traurig' }, kopfneig: 0.12, stoss: -0.06 * g } : { haltung: 'steht', hinten: true, arme: 'inhueften', kopfneig: 0.03 * Math.sin(t * 3) }, cam, t);
      const hg = o.teile.hammer; pR = { ...pR, arme: 'schoss', hand: { r: { ziel: new V(o.punkte.hammergriff[0], o.punkte.hammergriff[1] + 0.02 + (t < tL - 0.03 ? 0.22 * weich(tL - 0.55, tL - 0.2, t) : 0), o.punkte.hammergriff[2]), form: 'faust', vor: true } }, schaut: cam, sprechen: redet(plan, t, z.s20, plan.ende('kein Mensch', 2)), gesicht: { augen: 'halb', brauen: 'hoch', mund: 'schief' }, kopfneig: 0.05 * Math.sin(t * 4) }; }
    ri.zeige(pR, cam, t); pu.forEach((f, k) => { f.g.position.set(PP[k][0], 0, PP[k][1]); f.zeige({ sichtbar: n === 17, haltung: 'steht', arme: ['haengt', 'aufbauch', 'klatscht', 'haengt'][k], schaut: leo.g, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: k % 2 ? 'grinsen' : 'schrei' }, kopfneig: 0.09 * Math.sin(t * 8 + k * 1.4), stoss: 0.05 * Math.abs(Math.sin(t * 9 + k)) }, cam, t); });
    o.zeige(t, cam, { schlaege: [tL] });
  } };
};
