// Folge "zweitausend", Teil 3: die Bank zaehlt nach, die Wendung, A oder B (Einstellungen 16 bis 21)
import * as H from './zweitausend_hilfe.js';
import { V, PUTZ, LICHT, klemm, weich, stoss, misch, Figur, Kamera, redet, blick, zu, blass } from './zweitausend_hilfe.js';

const wendung = (plan) => ({ id: 'wendung', ab: plan.an('Nachts zählt die Bank') - 0.12, bau(R, plan, S) {
  const o = H.raum(R), cam = new Kamera(60), mann = new Figur(blass(1), { licht: { ...LICHT, ton: '#f4f2ff' } }), frau = new Figur(PUTZ, { licht: LICHT }), hd = new H.Haende(), e = new H.Eimer(o.W); o.scene.add(mann.g, frau.g, hd.g, e.g);
  const t0 = S.ab, tZ = plan.an('zählt die Bank nämlich nach'), tD = plan.an('Sie darf es zurückholen') - 0.12, tJ = plan.ende('zurückholen Jeden Schein'), tH = plan.an('Hinter dir ist es plötzlich') - 0.12, tB = plan.an('Der Mann ist kreidebleich') - 0.1, tF = plan.an('Der Fernseher murmelt er') - 0.12, tFe = plan.an('Fernseher murmelt er'), tM = plan.an('murmelt er war im') - 0.15, tA = plan.an('war im Angebot'), tJe = plan.an('Jetzt schauen dich beide') - 0.15, tAa = plan.an('A einstecken und auf den'), tBb = plan.an('B zur Bank und alles'), tE = plan.an('Was machst du', 2), TE = S.bis;
  const PO = [-0.16, 0.42, 1.2];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const zp = zu([-0.1, 1.28, 0.42], PO), i = blick(cam, [
      [t0, [[t0, [0, 1.5, 0.52], 180, -3, 62], [tD, [0, 1.52, 0.24], 180, -2, 60]]],
      [tD, [[tD, [0, 1.5, 0.28], 180, -12, 60], [tH, [0, 1.48, 0.16], 180, -11, 58]]],
      [tH, [[tH, [0, 1.5, -0.1], 112, -4, 62], [tB - 0.05, [0, 1.5, -0.38], 2, -3, 60], [tF, [0, 1.5, -0.3], 0, -3, 58]], { ruheAn: true }],
      [tF, [[tF, [-0.08, 1.34, 0.3], zp[0], zp[1] - 1, 48], [tM, [-0.1, 1.27, 0.4], zp[0], zp[1] - 3, 46]]],
      [tM, [[tM, [0, 1.5, -0.3], 0, -2.5, 54], [tJe, [0, 1.5, -0.4], 0, -2.5, 57]]],
      [tJe, [[tJe, [0, 1.5, -0.16], 0, -3, 66], [tAa - 0.1, [0, 1.5, -0.12], 0, -3, 66], [tAa + 0.8, [0, 1.5, -0.14], 1.2, -2, 65], [tBb - 0.25, [0, 1.5, -0.14], 1.2, -2, 65], [tBb + 0.65, [0, 1.5, -0.14], -0.9, -2, 65], [tE - 0.55, [0, 1.5, -0.14], -0.9, -2, 65], [tE + 0.15, [0, 1.5, -0.14], 0, -3, 65], [TE, [0, 1.5, -0.1], 0, -3.2, 64]], { ruheAn: true }]], t);
    const end = i === 5, rueck = weich(tA - 0.35, tA + 0.75, t);
    // der Mann: kreidebleich, der Hut rutscht, der Kassenzettel haengt heraus
    mann.g.position.set(end ? 0.47 : 0, 0, end ? 2.4 : i === 3 ? 1.2 : i === 4 ? misch(1.05, 1.5, rueck) : 1.3);
    const sp = redet(plan, t, tF, tM) + redet(plan, t, tA - 0.05, tJe), ru = i === 2 ? weich(tB + 0.2, tB + 0.95, t) : 1, zi = 0.012 * Math.sin(t * 31), schl = stoss(t, tJe - 0.75, 0.4, 2.5);
    mann.zeige({ haltung: 'steht', schaut: cam, blick: i === 4 && t < tA - 0.1 ? [0.5, 0.75] : [0, 0.02], arme: { l: 'haengt' }, hand: { r: [0.44 + 0.3 * zi, 0.66] }, vorne: H.tropfen(t), gurt: H.kassenzettel(weich(tFe - 0.08, tFe + 0.32, t), t), hutversatz: [0.16 * ru, 0.1 * ru + 0.02 * zi, 0.3 * ru], gesicht: { augen: i === 4 && t < tA - 0.1 ? 'offen' : 'weit', brauen: 'traurig', mund: 'wellig' }, sprechen: sp, kopfneig: zi + (i === 4 ? 0.07 : 0.03), versatz: [zi, 0], stoss: 0.1 * schl, sichtbar: i > 1, bodenschatten: i > 1, schatten: i > 1, beine: i === 4 && rueck > 0.02 && rueck < 0.98 ? 'geht' : 'steht', laufphase: -rueck * 0.5 }, cam, t);
    // die Putzfrau rollt dazu
    const u = weich(tJe - 0.1, tJe + 0.95, t), fx = misch(-1.3, -0.47, u), ex = fx - 0.34, ez = 1.72; e.zeige(ex, ez, Math.atan2(-ex, -ez) + 0.25, u * 0.8, t, u < 1 ? 1 : 0); e.g.visible = end; frau.g.position.set(fx, 0, 2.4);
    const am = e.griff(1); frau.zeige({ haltung: 'steht', schaut: cam, blick: [0, 0.02], gurt: H.schuerze, arme: { l: 'inhueften', r: 'haengt' }, beine: u < 0.98 ? 'geht' : 'steht', laufphase: u * 0.9, gesicht: { augen: 'halb', brauen: t > tE ? 'hoch' : 'normal', mund: 'zu' }, kopfneig: 0.1 * weich(tE, tE + 0.4, t) + 0.02 * Math.sin(t * 1.7), sichtbar: end, bodenschatten: end, schatten: end }, cam, t);
    // deine Haende: der Automat saugt am Geld
    const sog = i === 1 ? weich(tD, tD + 0.5, t) : 0; hd.geld(cam, t, i === 1 ? { ort: [0.01 * Math.sin(t * 27), -0.97 + 0.05 * sog * Math.sin(t * 8)], gr: 0.64, auf: 0.25 + 0.12 * sog * (0.5 + 0.5 * Math.sin(t * 8)), zit: 2.5 } : i === 3 ? { ort: [0, -1.22], gr: 0.6 } : { ort: [0, -1.0], zit: i === 2 ? 2 : 1, gr: 0.64 });
    const n = 20 * (1 - klemm((t - tZ) / (tJ - 0.1 - tZ)));
    o.zeige(t, { flur: 1, zaehlt: i <= 1 ? n : 0, alarm: i <= 1 ? weich(tZ - 0.15, tZ + 0.15, t) : 0, daemmer: i === 2 ? 0.45 * (1 - weich(tB, tB + 0.6, t)) : 0, tuer: i === 4 ? weich(tA - 0.1, tA + 0.9, t) : end ? 1 - klemm((t - tJe - 0.6) / (TE - 0.25 - tJe - 0.6)) : 0, a: end ? weich(tAa - 0.2, tAa + 0.3, t) : 0, b: end ? weich(tBb - 0.2, tBb + 0.3, t) : 0, autoAb: end ? tAa + 1 : null });
  } };
} });
export const teil3 = (plan) => [wendung(plan)];
