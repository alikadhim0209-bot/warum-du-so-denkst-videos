// Folge "zweitausend", Teil 1: er hat's gesehen, der Faecher, halbe-halbe (Einstellungen 1 bis 7)
import * as H from './zweitausend_hilfe.js';
import { V, MANN, LICHT, klemm, weich, stoss, misch, Figur, Kamera, redet, blick, strahl } from './zweitausend_hilfe.js';

const anfang = (plan) => ({ id: 'anfang', ab: 0, bau(R, plan, S) {
  const o = H.raum(R), cam = new Kamera(60), mann = new Figur(MANN, { licht: LICHT }), hd = new H.Haende(); o.scene.add(mann.g, hd.g);
  const tDer = plan.an('Der Mann hinter dir flüstert'), tZeig = plan.an('Und er zeigt auf') - 0.1, tAuf = plan.an('zeigt auf deine Hände'), tDa = plan.an('Da drin stecken zweitausend'), tZw = plan.an('zweitausend Euro'), tDu = plan.an('Du wolltest zwanzig') - 0.12, tUnd = plan.an('Und Was machst du jetzt') - 0.12, tW = plan.an('Was machst du jetzt'), tEn = plan.ende('Was machst du jetzt'), tNix = plan.an('Du sagst nichts') - 0.1, tGr = plan.an('Er grinst Halbe-halbe'), tHa = plan.an('Halbe-halbe Tausend für dich') - 0.12, tT1 = plan.an('Tausend für dich'), tT2 = plan.an('tausend für mich'), tNie = plan.an('Dann war ich nie hier') - 0.12, tHi = plan.an('nie hier'), TE = S.bis;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const re = weich(tDer - 0.15, tDer + 0.95, t), i = blick(cam, [
      [0, [[0, [0, 1.5, 0.3], 0, -1.5, 60], [tDer - 0.15, [0, 1.5, 0.24], 0, -1.5, 60], [tDer + 0.95, [0, 1.5, -0.4], 0, -2.5, 61], [tZeig, [0, 1.5, -0.44], 0, -3.5, 61]]],
      [tZeig, [[tZeig, [0, 1.5, -0.25], 0, -41, 60], [tDa, [0, 1.5, -0.25], 0, -43, 58], [tDu, [0, 1.48, -0.22], 0, -44.5, 55]]],
      [tDu, [[tDu, [0, 1.5, 0.5], 180, -5, 60], [tUnd, [0, 1.5, 0.36], 180, -4, 59]]],
      [tUnd, [[tUnd, [0, 1.5, -0.42], 4.5, -4.5, 59], [tNix, [0, 1.5, -0.36], 3.5, -4, 57]]],
      [tNix, [[tNix, [0, 1.5, -0.4], 0, -3, 56], [tHa, [0, 1.5, -0.46], 0, -2, 56]]],
      [tHa, [[tHa, [0, 1.5, -0.4], 0, -11, 66], [tNie, [0, 1.5, -0.36], 0, -12, 65]]],
      [tNie, [[tNie, [0, 1.5, -0.42], 0, -2.5, 58], [TE, [0, 1.5, -0.38], 0, -2, 57]]]], t);
    // der Mann
    const nah = weich(tNix - 0.05, tNix + 1.1, t), z = i === 0 ? 1.56 - 0.1 * weich(0, 0.6, t) : i === 1 ? 1.25 : i === 3 ? 1.72 : i === 4 ? misch(1.72, 1.0, nah) : i === 5 ? 1.3 : 1.12, x = i === 3 ? -0.02 : i === 4 ? misch(-0.02, 0, nah) : 0; mann.g.position.set(x, 0, z);
    const sp = redet(plan, t, 0, plan.ende('hab’s gesehen')) + redet(plan, t, tUnd, tEn) + redet(plan, t, tHa, S.bis), A = { haltung: 'steht', schaut: cam, blick: [0, 0.02], gesicht: { augen: 'offen', brauen: 'frech', mund: 'zu' }, gurt: H.kassenzettel(0, t) };
    let P = {};
    if (i === 0) P = { arme: 'haendereiben', vorne: H.grins(1, sp), gesicht: { augen: t > tDer + 1.0 ? 'halb' : 'weit', brauen: 'frech', mund: 'zu' }, kopfneig: 0.05 + 0.05 * Math.sin(t * 2.1), stoss: 0.14 * stoss(t, 0.02, 0.7, 2.4), blinzeln: false };
    else if (i === 1) { const da = weich(tZeig, tAuf + 0.1, t) * (1 - weich(tDa - 0.35, tDa + 0.15, t)), tip = 0.05 * Math.max(0, Math.sin((t - tAuf) * 9)) * da; P = { arme: { l: 'haengt' }, hand: { r: { ziel: strahl(cam, [0.24, misch(0.95, 0.47 - tip, da)], 1.0), form: 'finger', zeig: -1.75, vor: true } } }; }
    else if (i === 3) { const wa = t > tEn + 0.1, schief = weich(tEn + 0.25, tEn + 0.7, t), tr = t > tEn - 0.2 ? Math.max(0, Math.sin(t * 15)) : 0, bl = [0.35, 1.25].some((d) => t > tEn + d && t < tEn + d + 0.13); P = { arme: { r: 'inhueften' }, hand: { l: { ziel: new V(H.PU[0] - 0.12, 1.09 + 0.035 * tr, H.PU[1] - 0.22), form: 'drei', zeig: -0.95 + 0.3 * tr, vor: true } }, kopfneig: 0.03 * Math.sin(t * 2) + 0.24 * schief, neigung: -0.07, gesicht: { augen: bl ? 'zu' : 'offen', brauen: wa ? 'hoch' : 'frech', mund: 'zu' }, blinzeln: false, vorne: H.grins(wa ? 0.8 : 0.9, sp) }; }
    else if (i === 4) { const g = weich(tGr - 0.1, tGr + 0.45, t); P = { beine: nah < 0.98 ? 'geht' : 'steht', laufphase: nah * 0.75, arme: g > 0.3 ? 'haendereiben' : 'locker', gesicht: { augen: t < tGr ? 'halb' : 'weit', brauen: 'frech', mund: 'zu' }, vorne: H.grins(0.62 + 0.5 * g, 0), kopfneig: 0.1 * (1 - g) + 0.03 * Math.sin(t * 3), stoss: 0.12 * stoss(t, tGr, 0.5, 3) }; }
    else if (i === 5) { const a = weich(tT1 - 0.2, tT1 + 0.12, t), b = weich(tT2 - 0.2, tT2 + 0.12, t), tipp = 0.04 * Math.max(0, Math.sin((t - tT2) * 12)) * b; P = { arme: { l: 'inhueften' }, hand: { r: { ziel: [misch(misch(0.5, 0.42, a), 0.16 + tipp, b), misch(misch(0.8, 0.98, a), 0.98, b)], form: b > 0.5 ? 'finger' : 'offen', zeig: b > 0.5 ? 3.0 : -0.9, vor: true } }, gesicht: { augen: b > 0.5 ? 'strahlend' : 'offen', brauen: 'frech', mund: 'zu' }, vorne: H.grins(1, sp), kopfneig: 0.1 * Math.sin(t * 2.6) }; }
    else if (i === 6) { const u = weich(tHi - 0.35, tHi + 0.12, t), ho = weich(tNie, tNie + 0.4, t); P = { arme: { l: 'locker' }, hand: { r: { ziel: [misch(0.42, 0.45, ho), misch(0.9, 1.63 - 0.12 * u, ho)], form: 'klein', zeig: 2.8, vor: false } }, hutversatz: [0, 0.42 * u, 0.03 * u], gesicht: { augen: 'halb', brauen: 'keine', mund: 'zu' }, vorne: H.grins(1.02, sp), kopfneig: -0.05 * u, stoss: 0.1 * stoss(t, tHi, 0.4, 4) }; }
    mann.zeige({ ...A, ...P, sichtbar: i !== 2, bodenschatten: i !== 2, schatten: i !== 2 }, cam, t);
    // deine Haende
    const fa = weich(tDa - 0.1, tZw + 0.25, t), te = weich(tHa - 0.02, tT1 + 0.1, t);
    hd.geld(cam, t, i === 0 ? { ort: [0, -0.96 - 0.04 * re], gr: 0.66, zit: 1 + 2 * stoss(t, 0.05, 1, 6) } : i === 1 ? { ort: [0, misch(-0.36, -0.3, fa)], gr: misch(0.95, 0.73, fa), auf: misch(0.25, 1, fa), zit: 1.2 } : i === 5 ? { ort: [0, -0.9], gr: misch(0.64, 0.45, te), auf: misch(0.3, 1, te), teil: te } : i === 2 ? { ort: [0, -1.0], zit: 0.8 } : { ort: [0, -1.0], zit: i === 4 ? 1.6 : 0.6 });
    o.zeige(t, { autoAb: i === 3 ? tUnd + 0.2 : null });
  } };
} });
export const teil1 = (plan) => [anfang(plan)];
