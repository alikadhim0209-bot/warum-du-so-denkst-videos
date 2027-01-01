// Folge "suppe", Teil 1: wir teilen, die Rechnung, Ronny, die Rueckblende (Einstellungen 1 bis 12)
import * as H from './suppe_hilfe.js';
import { V, klemm, weich, stoss, misch, Kamera, redet, blick, auf, effekt, PLATZ, TY } from './suppe_hilfe.js';
export const nick = (t, a, b) => 0.16 * Math.max(0, Math.sin((t - a) * 11)) * (t > a && t < b ? 1 : 0);
export const kau = (t, ab = 1) => Math.sin(t * 15) * ab;
const KOPF = (k, dy = 0) => [PLATZ[k][0], (k === 'ronny' ? 1.33 : 1.2) + dy, PLATZ[k][1] + 0.25];

const anfang = (plan) => ({ id: 'anfang', ab: 0, bau(R, plan, S) {
  const o = H.raum(R), cam = new Kamera(60), r = new H.Runde(o), hd = new H.Haende(); o.scene.add(hd.g);
  const tS = plan.an('sechs Alle nicken'), tN = plan.an('Alle nicken') - 0.12, tD = plan.an('Nur du hast bloß') - 0.12, tDe = plan.an('Deine Suppe kostet') - 0.12, tA = plan.an('Auf der Rechnung') - 0.12, tDr = plan.an('dreihundert'), tAl = plan.an('Also fünfzig') - 0.1, tF = plan.an('Für jeden') - 0.12, tG = plan.an('Gegenüber knackt') - 0.12, tK = plan.an('Hummerschere'), tJ = plan.an('Jetzt sei doch') - 0.12, tJe = plan.ende('nicht so kleinlich'), tNe = plan.an('Neben ihm liegt') - 0.12, tU = plan.an('Und der dritte') - 0.15, tDt = plan.an('dritte Nachtisch'), TE = S.bis;
  const sp = effekt.splitter({ ort: [0.0, 0.93, -3.0], t0: tK, n: 30, v: [0, 1.5, 0.8], streu: 1.7, groesse: 0.026, farben: ['#e23a26', '#c92c1e', '#ffd9c8'] }); o.scene.add(sp.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = blick(cam, [
      [0, [[0, [0, 1.47, 0.72], 0, -8, 73], [tN, [0, 1.45, 0.5], 0, -8, 71]]],
      [tN, [[tN, [0.03, 1.44, -0.1], 0, -5.5, 52], [tD, [-0.03, 1.43, -0.3], 0, -6, 50]]],
      [tD, [auf(tD, [0, 1.36, -0.12], [0, TY, -0.66], 46), auf(tDe, [0, 1.24, -0.28], [0, TY, -0.68], 42)]],
      [tDe, [[tDe, [0, 1.42, 0.1], 0, -16, 56], [tA, [0, 1.42, 0.08], 0, -15, 55]]],
      [tA, [[tA, [0, 1.42, 0.1], 0, -14, 58], [tF, [0, 1.42, 0.05], 0, -12, 56]]],
      [tF, [[tF, [0, 1.46, 0.45], 0, -8, 66], [tG, [0, 1.45, 0.3], 0, -8, 64]]],
      [tG, [auf(tG, [0, 1.42, -0.75], KOPF('ronny', -0.2), 38), auf(tJ, [0, 1.42, -1.0], KOPF('ronny', -0.2), 36)]],
      [tJ, [auf(tJ, [0, 1.42, -1.25], KOPF('ronny', -0.05), 31), auf(tNe, [0, 1.42, -1.4], KOPF('ronny', -0.05), 30)]],
      [tNe, [auf(tNe, [-0.12, 1.22, -1.5], [-0.1, 0.76, -2.42], 34), auf(tU, [-0.1, 1.18, -1.5], [-0.09, 0.76, -2.4], 33), auf(tDt + 0.1, [0.02, 1.06, -1.25], [0.02, 0.8, -2.02], 32), auf(TE, [0.04, 1.04, -1.32], [0.05, 0.81, -2.02], 30)]]], t);
    const red = redet(plan, t, 0, tN - 0.1) + redet(plan, t, tJ, tJe + 0.1), P = {}, ja = { gesicht: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' } };
    for (const [k, d] of [['lena', 0.05], ['tom', 0.16], ['mia', 0], ['jan', 0.1]]) P[k] = { ...(k === 'lena' || k === 'tom' ? { gesicht: { augen: 'offen', brauen: 'traurig', mund: 'zu' } } : ja), nick: nick(t, tN + 0.05 + d, tD + 0.3), versatz: [0, -0.2 * nick(t, tN + 0.05 + d, tD + 0.3)] };
    const wink = 0.05 * Math.sin(t * 7), sch = { l: { ziel: [-0.52, 1.02], form: 'faust', vor: true }, r: { ziel: [0.44, 1.42 + wink], form: 'faust', vor: true } };
    if (i <= 2) P.ronny = { hand: sch, haelt: { r: H.schere('ganz', 1.15) }, sprechen: red, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, stoss: 0.1 * stoss(t, tS, 0.5, 3) - 0.3 * nick(t, tN, tD), kopfneig: 0.05 * Math.sin(t * 5) };
    else if (i <= 5) { const z = weich(tF - 0.05, tF + 0.2, t); P.ronny = { hand: { l: sch.l, r: { ziel: [misch(0.5, 0.2, z), misch(1.05, 1.0 + 0.03 * Math.sin(t * 9), z)], form: 'finger', zeig: -1.4, vor: true } }, gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.08 * Math.sin(t * 3) }; for (const k of ['mia', 'jan']) P[k] = { ...ja, hand: { [k === 'mia' ? 'r' : 'l']: { ziel: [k === 'mia' ? 0.36 : -0.34, 0.98], form: 'daumen', zeig: 1.57, vor: true } } }; }
    else if (i === 6) { const br = t > tK, d = br ? 0.2 + 0.14 * weich(tK, tK + 0.12, t) : 0.2, m = weich(tG, tK, t), zit = br ? 0 : 0.008 * m * Math.sin(t * 70), y = 0.93 + 0.02 * m; P.ronny = { hand: { l: { ziel: [-d + zit, y - 0.01], form: 'faust', vor: true, winkel: br ? 1.2 : 1.5 }, r: { ziel: [d + zit, y + 0.01], form: 'faust', vor: true, winkel: br ? 0.35 : 0 } }, haelt: { l: H.schere('ganz', 1.2) }, gesicht: br ? { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } : { augen: 'gekniffen', brauen: 'wuetend', mund: 'zaehne' }, kopfneig: 0.05 * zit * 100, stoss: 0.12 * stoss(t, tK, 0.5, 3), schweiss: br ? 0 : m }; if (br) P.ronny.haelt = { l: H.schere('fuss', 1.2), r: H.schere('zange', 1.2) }; }
    else { const w = Math.sin(t * 6); P.ronny = { hand: { l: { ziel: [-0.4, 0.8], form: 'faust', vor: true }, r: { ziel: [0.5, 0.96 + 0.04 * w], form: 'faust', vor: true } }, haelt: { r: H.schere('zange', 1.1) }, sprechen: red, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'schief' }, kopfneig: 0.09 * Math.sin(t * 3.1) }; }
    o.kerze.visible = o.flamme.visible = i !== 8;
    if (i === 8) { const u = weich(tDt - 0.2, tDt + 0.5, t); P.ronny = { gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' } }; o.mahl.eis3.rotation.y = 0.8 * u;  o.mahl.eis3.scale.setScalar(1.05 * (1 + 0.1 * stoss(t, tDt, 0.6, 3))); }
    r.zeige(cam, t, P, { nur: i === 2 || i === 3 ? [] : i >= 6 ? ['ronny'] : null });
    // Loeffel kratzt in der leeren Schale
    const kr = i === 2 ? Math.sin((t - tD) * 9) * klemm((t - tD) * 2) : 0; o.loeffel.position.x = 0.01 + 0.022 * kr; o.loeffel.rotation.y = 0.25 * kr;
    if (i === 2) { const p = o.loeffel.localToWorld(new V(0.13, 0.055, 0.03)); hd.zeige({ r: { ziel: p, form: 'faust', zeig: 2.2, von: [0.95, -1.5], bogen: 0.2 }, l: { ziel: new V(-0.135, TY + 0.02, -0.655), form: 'faust', zeig: 1.2, von: [-0.95, -1.5], bogen: -0.2 } }, cam, t); }
    else if (i === 3) hd.rechnung(cam, t, { m: [0.0, misch(-0.1, -0.136, weich(tDe, tA, t))], gr: misch(1.12, 1.16, weich(tDe, tA, t)), rech: 0, dreh: 0.008 * Math.sin(t * 2) });
    else if (i === 4) { const u = weich(tA - 0.1, tDr, t), w = weich(tAl - 0.35, tAl + 0.25, t); hd.rechnung(cam, t, { m: [0, misch(misch(0.03, 0.0, u), -0.035, w) + 0.01 * stoss(t, tDr, 0.5, 4)], gr: misch(0.96, misch(0.99, 1.05, w), u), rech: 0.6 * klemm((t - tAl + 0.35) / 0.4) + 0.4 * klemm((t - tAl - 0.12) / 0.2), dreh: 0.008 * Math.sin(t * 2) }); }
    else if (i >= 6) hd.zeige({}, cam, t); else hd.ruhig(cam, t);
    sp.g.visible = i === 6; sp.zeige(t, cam); o.zeige(t, cam);
  } };
} });

const rueck = (plan) => ({ id: 'rueck', ab: plan.an('Dabei wollte Ronny') - 0.12, bau(R, plan, S) {
  const o = H.raum(R), cam = new Kamera(60), r = new H.Runde(o), hd = new H.Haende(); o.scene.add(hd.g);
  const t0 = S.ab, tSa = plan.an('Salat'), tB = plan.an('Bis jemand gesagt') - 0.12, tW = plan.an('Wir teilen Da hatte'), tT = plan.an('teilen Da hatte er'), tTe = plan.ende('teilen', 2), tD = plan.an('Da hatte er plötzlich') - 0.12, tR = plan.an('riesigen Hunger'), TE = S.bis, M = o.mahl, fall = [['steak', 0], ['hummer', 0.24], ['mia', 0.34], ['eis1', 0.46], ['jan', 0.56], ['eis2', 0.66], ['eis3', 0.9]];
  const look = { ...o.look, sat: 1.0, lift: [0.05, 0.03, 0.0], vig: 0.5 }, dt = (tR + 0.35 - tT) / 0.95;
  return { scene: o.scene, look, cam, zeige(t) {
    const i = blick(cam, [
      [t0, [auf(t0, [0, 1.43, -0.85], [0, 0.95, -3.1], 43), auf(tB, [0, 1.42, -1.05], [0, 0.95, -3.1], 41)]],
      [tB, [auf(tB, [0.1, 1.43, 0.05], [0.61, 1.2, -1.3], 51), auf(tD, [0.14, 1.43, -0.05], [0.61, 1.2, -1.3], 49)]],
      [tD, [auf(tD, [0, 1.52, -0.25], [0, 1.02, -2.9], 56), auf(TE, [0, 1.5, -0.6], [0, 1.02, -2.9], 52)]]], t);
    const P = { lena: { gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } }, tom: { gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' } } };
    P.mia = { sprechen: redet(plan, t, tW - 0.02, tTe), richtung: 0, hand: { r: { ziel: [0.47, misch(0.86, 1.06, weich(tB + 0.2, tW, t))], form: 'finger', zeig: 1.57, vor: true } }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' }, kopfneig: 0.06 * Math.sin(t * 5), stoss: 0.1 * stoss(t, tT, 0.5, 3) };
    const e = weich(tSa - 0.5, tSa, t), gier = weich(tD, tD + 0.25, t), kn = t > tR ? 1 : 0; M.salat.visible = t < tT + 0.2 * dt;
    P.ronny = i < 2 ? { hand: { l: { ziel: [-0.34, 0.82], form: 'faust', vor: true }, r: { ziel: [0.33, misch(0.84, 1.0, e) + 0.01 * Math.sin(t * 4)], form: 'faust', vor: true } }, haelt: { r: H.gabelSalat }, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' }, kopfneig: -0.05 * e } : { hand: { l: { ziel: [-0.48, 1.0 + 0.1 * gier + 0.03 * Math.sin(t * 14)], form: 'offen', vor: true }, r: { ziel: [0.48, 1.0 + 0.1 * gier + 0.03 * Math.sin(t * 14 + 1)], form: 'offen', vor: true } }, gesicht: { augen: 'gross', brauen: 'hoch', mund: kn ? 'staunen' : 'grinsen' }, stoss: 0.14 * stoss(t, tR, 0.6, 3) + 0.08 * stoss(t, tD, 0.4, 4) };
    r.zeige(cam, t, P, { bib: klemm((t - tR + 0.05) / 0.12) * (1 + 0.25 * stoss(t, tR, 0.4, 5)), nur: i === 0 ? ['ronny'] : i === 1 ? ['mia', 'jan'] : null }); for (const [k, d] of fall) H.fallrein(M[k], TY + 0.004, t, (k === 'mia' ? tD + 0.1 : tT + 0.12 + d * dt));
    hd.ruhig(cam, t, -0.97); o.zeige(t, cam, { ruck: t > tD && t < tR + 0.4 ? 1 : 0 });
  } };
} });
export const teil1 = (plan) => [anfang(plan), rueck(plan)];
