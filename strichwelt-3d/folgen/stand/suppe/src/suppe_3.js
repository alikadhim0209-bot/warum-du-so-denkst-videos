// Folge "suppe", Teil 3: der Kellner, die Stille, A oder B (Einstellungen 22 bis 24)
import * as H from './suppe_hilfe.js';
import { V, LICHT, klemm, weich, stoss, misch, Figur, Kamera, redet, blick, auf, PLATZ, TY } from './suppe_hilfe.js';

const schluss = (plan) => ({ id: 'schluss', ab: plan.an('Jetzt steht der Kellner') - 0.12, bau(R, plan, S) {
  const o = H.raum(R, { tafeln: true }), cam = new Kamera(60), r = new H.Runde(o), hd = new H.Haende(), k = new Figur(H.KELLNER, { licht: LICHT }); o.scene.add(hd.g, k.g); k.g.position.set(1.12, 0, -0.5);
  const t0 = S.ab, tK = plan.an('Kellner neben dir'), tZ = plan.an('Zusammen oder getrennt'), tZe = plan.ende('Zusammen oder getrennt'), tA = plan.an('Alle schauen dich') - 0.12, tR = plan.an('Ronny hört auf') - 0.12, tRe = plan.ende('auf zu kauen'), tW = tRe + 0.4, tAa = plan.an('A Du legst'), tL = plan.an('legst die fünfzig'), tN = plan.an('Abend bleibt nett'), tB = plan.an('B Du sagst'), tGe = plan.an('getrennt Und es wird'), tSt = plan.an('sehr sehr still'), tQ = plan.an('Was würdest du machen'), TE = S.bis;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const KK = [1.12, 1.44, -0.5], i = blick(cam, [
      [t0, [[t0, [-0.2, 1.3, 0.1], 20, -5, 60], auf(tK + 0.25, [-0.25, 1.32, 0.1], [1.12, 1.32, -0.5], 54), auf(tZ, [-0.22, 1.33, 0.1], [1.08, 1.3, -0.5], 56), auf(tA, [-0.14, 1.34, 0.06], [1.08, 1.3, -0.5], 54)], { ruheAn: true }],
      [tA, [[tA, [0, 1.46, 0.6], 0, -8, 70], [tR, [0, 1.45, 0.45], 0, -8, 69]]],
      [tR, [auf(tR, [0, 1.42, -1.0], [0, 1.24, -3.2], 36), auf(tW, [0, 1.42, -1.2], [0, 1.27, -3.2], 33)]],
      [tW, [[tW, [0, 1.47, 0.45], 0, -6, 68], [tAa - 0.35, [0, 1.47, 0.62], 0, -6, 70], [tL, [0, 1.47, 0.74], 0, -5, 71], [tGe, [0, 1.47, 0.74], 0, -5, 71]]],
      [tGe, [auf(tGe, [-0.2, 1.42, -1.68], [0.14, 1.38, -3.6], 60), auf(tQ, [-0.17, 1.42, -1.84], [0.14, 1.38, -3.6], 58)]],
      [tQ, [[tQ, [0, 1.47, 0.78], 0, -5, 71], [TE, [0, 1.46, 0.62], 0, -5.5, 70]]]], t);
    const nach = (i === 3 && t > tAa - 0.2) || i > 3;
    // Kellner
    const da = i === 0; k.zeige({ haltung: 'steht', schaut: cam, gurt: H.schuerze, hand: { l: { ziel: [-0.31, 1.03 + 0.01 * Math.sin(t * 3)], form: 'faust', vor: true }, r: { ziel: [0.34, 0.8], form: 'faust', vor: true } }, haelt: { l: H.lesegeraet(0.95) }, gesicht: { augen: 'halb', brauen: t > tZe ? 'hoch' : 'normal', mund: 'zu' }, sprechen: redet(plan, t, tZ - 0.03, tZe + 0.05), kopfneig: 0.04 + 0.05 * Math.sin(t * 1.8) + 0.08 * weich(tZe, tZe + 0.3, t), sichtbar: da, schatten: da, bodenschatten: da }, cam, t);
    // Runde
    const P = {}, nett = nach ? weich(tL, tL + 0.3, t) * (1 - weich(tB - 0.2, tB + 0.05, t)) : 0, starr = nach ? weich(tGe, tGe + 0.15, t) * (1 - weich(tQ - 0.25, tQ, t)) : 0, vor = i >= 1 ? 1 : 0, halt = tRe - 0.15, kaut = t < halt ? 1 : 0;
    for (const n of ['lena', 'tom', 'mia', 'jan']) { const re = n === 'mia' || n === 'jan', j = { lena: 0, tom: 1, mia: 2, jan: 3 }[n]; P[n] = { gesicht: nett > 0.5 ? { augen: re ? 'strahlend' : 'offen', brauen: re ? 'hoch' : 'traurig', mund: re ? 'laecheln' : 'zu' } : starr > 0.5 ? { augen: re ? 'weit' : 'strahlend', brauen: 'hoch', mund: re ? 'o' : 'laecheln' } : { augen: 'offen', brauen: re ? 'skeptisch' : 'hoch', mund: 'zu' }, kopfneig: starr > 0.5 ? 0 : 0.03 * Math.sin(t * 1.3 + j * 1.7) + 0.05 * (j % 2 ? 1 : -1), blinzeln: starr < 0.5, versatz: [0, 0.012 * nett * Math.sin(t * 7 + j)] }; if (nett > 0.5 && re) P[n].hand = { [n === 'mia' ? 'r' : 'l']: { ziel: [n === 'mia' ? 0.36 : -0.34, 0.98], form: 'daumen', zeig: 1.57, vor: true } }; }
    const kn = Math.sin(t * 15) * kaut, zi = (i === 3 && !nach) || starr > 0.5 ? 0.006 * Math.sin(t * 40) : 0; P.ronny = { gesicht: { augen: i === 0 || (kaut && i < 3) ? 'offen' : nett > 0.5 ? 'strahlend' : 'weit', brauen: 'hoch', mund: kaut && kn > 0 ? 'klein' : 'zu' }, vorne: H.backen(kn, 1 + 0.06 * kn), hand: { r: { ziel: [0.3 + zi, 0.965 - 0.015 * kn], form: 'faust', vor: true, winkel: -1.35 }, l: { ziel: [-0.42, 0.84], form: 'faust', vor: true } }, haelt: { r: H.schere('zange', 1.0) }, kopfneig: 0.03 * kn + zi, blinzeln: kaut > 0, versatz: [0, 0.012 * Math.abs(kn)] };
    r.zeige(cam, t, P, { nur: i === 0 ? ['mia'] : i === 2 || i === 4 ? ['ronny'] : null });
    // deine Haende: der Fuenfziger
    if (i === 0 || i === 2 || i === 4) hd.zeige({}, cam, t); else if (nach) { const u = weich(tL - 0.15, tL + 0.45, t) * (1 - weich(tB - 0.25, tB + 0.15, t)); hd.schein(cam, t, { o: [0.34, -0.9 + 0.16 * u], gr: misch(0.95, 0.85, u), dreh: -0.05 }); } else hd.schein(cam, t, { o: [0.34, -0.93], gr: 0.9, dreh: -0.05 });
    const _ = 0; o.zeige(t, cam, { a: nach ? weich(tAa - 0.15, tAa + 0.3, t) : 0, b: nach ? weich(tB - 0.25, tB + 0.2, t) : 0, hell: 1 - 0.28 * starr - 0, still: (i === 3 && !nach) || starr > 0.5 ? 1 : 0 });
  } };
} });
export const teil3 = (plan) => [schluss(plan)];
