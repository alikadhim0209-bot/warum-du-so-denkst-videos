// Folge "streichpreis", Teil 1: der Sturm auf den letzten Fernseher (Einstellungen 1 bis 10)
import { Kamera } from './folge.js';
import { redet, mische } from './figur.js';
import * as H from './streichpreis_hilfe.js';
import { V, THREE, TV, SCH, VP, KP, THX, KALLE, VERK, KIND, LICHT_T, klemm, weich, stoss, misch, effekt, schnitte, Figur } from './streichpreis_hilfe.js';
const RZ = 0.2; // Laufspur

const sturm = (plan) => ({ id: 'sturm', ab: 0, bau(R, plan, S) {
  const o = H.laden(R, 'tag'), cam = new Kamera(46), kalle = new Figur(KALLE, { licht: LICHT_T }), ver = new Figur(VERK, { licht: LICHT_T }), kind = new Figur(KIND, { licht: LICHT_T }), D = new H.Daumen(o.schild); o.scene.add(kalle.g, ver.g, kind.g);
  const tS = plan.an('Kalle', 2) - 0.1, tJ = plan.an('springt') + 0.1, tW = plan.an('Kalle', 3) - 0.08, tA = plan.an('sich'), tL = plan.an('letzten') + 0.12, tF = plan.an('Fünfzig') - 0.1, tP = plan.an('Früher') - 0.1, tH = plan.an('Heute') - 0.05, tV = plan.an('Der Verkäufer') - 0.1, tZ = plan.an('zwinkert'), tN = plan.an('Neben') - 0.1, tM = plan.an('Der hat') - 0.1, tK = plan.an('Kalle lacht') - 0.1, tX = plan.an('Der Verkäufer', 2) - 0.1, tSw = plan.an('Der schwitzt');
  // Lauf: bis zur Theke, Sprung (Mitte bei tJ), dann Hechtsprung an den Fernseher
  const JT = 0.56, v = 2.7, x0 = THX - 1.25, x1 = THX + 1.25, xl = (t) => t < tJ - JT / 2 ? x0 - v * (tJ - JT / 2 - t) : t < tJ + JT / 2 ? misch(x0, x1, (t - tJ + JT / 2) / JT) : x1;
  const XA = -1.75, ZK = TV[1] + 0.16, hang = new V(-0.5, 0.2, 0.1);
  const st = effekt.staub({ ort: [THX + 1.3, 0.05, RZ], t0: tJ + JT / 2, n: 12, groesse: 0.5 }), st2 = effekt.staub({ ort: [-0.7, 0.5, TV[1] + 0.4], t0: tL, n: 14, groesse: 0.5 }), zt = effekt.zettelsturm({ art: 'explosion', sorte: 'zettel', ort: [THX, 0.9, RZ], t0: tJ - 0.02, dauer: 0.1, n: 26, hoch: 3.0, weit: 1.6, radius: 0.3 }), gl = effekt.glanz({ ort: () => ver.kopfpunkt().add(new V(0.03, -0.17, 0.25)).toArray(), t0: tZ + 0.1, dauer: 0.6, groesse: 0.14 }), sch = effekt.schweiss({ ort: () => ver.kopfpunkt().add(new V(0, 0.12, 0.1)).toArray(), art: 'spritz' }); const E = [st, st2, zt, gl]; for (const e of E) o.scene.add(e.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const kx = t < tW ? xl(t) : 0, lauf = t < tS ? kx : 0;
    const i = schnitte(cam, [
      [0, [[0, [lauf + 2.3, 1.2, RZ + 0.9], [lauf, 1.11, RZ], 46], [tS, [lauf + 2.05, 1.08, RZ + 1.2], [lauf, 1.13, RZ], 46]]],
      [tS, [[tS, [THX + 1.2, 0.4, 4.9], [THX + 0.0, 1.5, 0.3], 47], [tW, [THX + 0.6, 0.46, 4.5], [THX + 0.3, 1.5, 0.3], 47]]],
      [tW, [[tW, [-1.9, 1.25, 4.6], [-1.15, 0.98, -0.3], 50], [tF, [-0.2, 1.12, 3.55], [0.0, 1.02, -0.3], 50]], { schlag: 0.9 * stoss(t, tL, 0.5, 8) }],
      [tF, [[tF, [-0.15, 1.3, 2.75], [-0.28, 1.36, -0.1], 42], [plan.an('Rabatt') - 0.05, [-0.05, 1.3, 2.6], [-0.2, 1.36, -0.1], 42], [plan.an('Rabatt') + 0.45, [0.96, 1.26, 2.45], [1.12, 1.22, -0.3], 42], [tP, [1.0, 1.25, 2.35], [1.14, 1.2, -0.3], 42]]],
      [tP, [[tP, [SCH[0] - 0.3, 1.8, 1.45], [SCH[0], 1.7, -0.3], 42], [tH, [SCH[0] - 0.16, 1.66, 1.5], [SCH[0], 1.58, -0.3], 42], [tV, [SCH[0] + 0.12, 1.3, 1.95], [SCH[0] + 0.05, 1.2, -0.3], 42]]],
      [tV, [[tV, [1.75, 1.5, 1.9], [VP[0] + 0.02, 1.4, -0.3], 44], [tN, [1.6, 1.45, 1.35], [VP[0] - 0.1, 1.38, -0.3], 44]]],
      [tN, [[tN, [2.75, 1.35, 2.5], [VP[0] + 0.15, 1.2, -0.2], 46], [tM, [2.55, 0.72, 2.7], [KP[0] - 0.3, 0.72, 0.3], 46]]],
      [tM, [[tM, [2.4, 0.95, 2.1], [KP[0] - 0.14, 0.82, 0.4], 42], [tK, [2.5, 0.98, 1.85], [KP[0] - 0.13, 0.84, 0.4], 42]]],
      [tK, [[tK, [-0.1, 0.5, 2.4], [-0.5, 1.4, 0], 46], [tX, [-0.3, 0.55, 2.1], [-0.52, 1.42, 0], 46]]],
      [tX, [[tX, [1.95, 1.42, 1.25], [VP[0] - 0.02, 1.4, -0.34], 42], [S.bis, [2.02, 1.44, 0.72], [VP[0], 1.43, -0.34], 42]]]], t);
    // Kalle
    const wk = 0.16 * stoss(t, tL, 0.9, 2.6); o.L.rotation.z = -wk; o.L.position.x = TV[0] + 0.05 * klemm((t - tL) * 20); o.L.updateMatrixWorld(true);
    const griff = { l: o.L.localToWorld(new V(-0.69, i === 3 ? 0.42 : 0.66, 0.06)), r: o.L.localToWorld(new V(0.12, 0.93, 0.05)) }, lp = (x) => x / 1.9, lacht = i === 8 ? 1 : 0;
    if (t < tW) { const u = klemm((t - tJ + JT / 2) / JT), luft = t > tJ - JT / 2 && t < tJ + JT / 2, y = luft ? 0.86 * 4 * u * (1 - u) : 0; kalle.g.position.set(kx, y, RZ);
      kalle.zeige({ haltung: luft ? 'jubelt' : 'rennt', laufphase: lp(kx), nach: 0, schaut: i === 0 ? cam : undefined, ...(luft ? { arme: { l: 'haendehoch', r: 'haendehoch' }, beine: 'springt', neigung: 0.12 } : {}), ...(i === 0 ? { vorne: H.druck, koerper: 0.12, hand: { l: [-0.46, 0.86 + 0.2 * Math.sin(lp(kx) * 6.283)], r: [0.46, 0.86 - 0.2 * Math.sin(lp(kx) * 6.283)] } } : {}), gesicht: { augen: i === 0 ? 'strahlend' : 'weit', brauen: 'hoch', mund: i === 0 && t > 0.5 ? 'offen' : 'grinsen' }, wind: -0.8, kopfneig: 0.05 * Math.sin(t * 9) }, cam, t); }
    else { const fl = klemm((t - tA) / (tL - tA)), vor = t < tA, x = vor ? misch(-2.35, XA, klemm((t - tW) / (tA - tW))) : misch(XA, hang.x, fl), y = vor ? 0 : misch(0, hang.y, fl) + 0.55 * 4 * fl * (1 - fl), z = misch(RZ, hang.z, klemm(vor ? 0 : fl)), dr = vor ? 0 : 0.25 * Math.sin(Math.PI * fl), baum = t > tL ? Math.exp(-(t - tL) * 1.2) * Math.sin((t - tL) * 11) * 0.14 : 0; kalle.g.position.set(x - wk * 0.6, y, z);
      const an = weich(0.66, 0.98, fl);
      kalle.zeige({ haltung: vor ? 'rennt' : fl < 1 ? 'fliegt' : 'steht', beine: vor ? 'rennt' : fl < 1 ? 'fliegt' : 'springt', laufphase: lp(x), nach: 0, dreh: dr, neigung: fl < 1 ? 0 : 0.24 + baum * 0.4 + 0.05 * lacht * Math.sin(t * 21), ...(vor ? {} : fl < 0.66 ? { arme: { l: 'fliegt', r: 'fliegt' } } : { hand: { l: { ziel: an > 0 && fl < 1 ? griff.l.clone().lerp(new V(x + 1.1, y + 1.3, z), 1 - an) : griff.l, vor: true, form: 'faust' }, r: { ziel: fl < 1 ? griff.r.clone().lerp(new V(x + 1.15, y + 1.55, z), 1 - an) : griff.r, vor: true, form: 'faust' } } }), schaut: fl < 1 ? undefined : i === 3 ? (t < tF + 0.9 ? cam : new V(SCH[0], 1.4, -0.3)) : i === 8 ? cam : i === 5 ? ver.g : cam, tiefe: 0.12, ...(fl < 1 ? {} : { vorne: H.druck }),
        gesicht: fl < 1 ? { augen: 'weit', brauen: 'hoch', mund: 'schrei' } : i === 8 ? { augen: 'strahlend', brauen: 'hoch', mund: 'offen' } : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, sprechen: i === 8 ? 0.45 + 0.55 * Math.sin(t * 21) : i === 3 ? redet(plan, t, tF, plan.ende('Rabatt')) : 0, kopfneig: 0.07 * Math.sin(t * 3) + 0.1 * lacht * Math.sin(t * 10.5), wind: fl < 1 ? -1 : 0, stoss: t > tL ? 0.5 * stoss(t, tL, 0.6, 3) + 0.22 * lacht * Math.sin(t * 21) : 0.3, fuss: undefined }, cam, t); }
    // Verkaeufer: linke Hand mit dem Daumen auf der Ecke
    D.zeige({ t, druck: i === 9 ? 0.5 + 0.5 * Math.sin(t * 9) : 0.2 }); const zw = t > tZ && t < tZ + 0.42, beug = weich(tZ + 0.35, tZ + 0.85, t) * (i === 5 ? 1 : 0), red = i === 5 ? redet(plan, t, plan.an('Aber') - 0.02, plan.ende('heute')) : 0, angst = weich(tX - 0.05, tX + 0.35, t);
    ver.g.position.set(VP[0] - 0.1 * beug, 0, VP[1]);
    ver.zeige({ sichtbar: t > tW, haltung: 'steht', arme: { r: i === 9 ? 'haengt' : 'inhueften' }, hand: { l: { ziel: D.wurzel(), form: 'faust', vor: true, ellbogen: -1 } }, neigung: -0.1 * beug, schaut: i === 5 ? (t < tZ + 0.5 ? cam : new V(1.1, 1.3, 1.6)) : i === 6 || i === 7 ? kind.g : cam, vorne: H.stiftOhr(1), sprechen: red, schweiss: angst * weich(tX, tSw + 0.3, t),
      gesicht: i === 9 ? { augen: t < tSw - 0.1 ? 'gross' : 'weit', brauen: 'traurig', mund: 'grinsen' } : zw ? { augenL: 'gekniffen', augen: 'halb', brauen: 'frech', mund: 'grinsen' } : { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, blick: i === 9 ? [Math.sin(t * 5) > 0 ? 0.7 : -0.7, 0.1] : undefined, kopfneig: 0.05 * Math.sin(t * 2) - 0.12 * weich(tZ, tZ + 0.15, t) * (1 - weich(tZ + 0.4, tZ + 0.6, t)) + 0.012 * angst * Math.sin(t * 40), stoss: 0.02 * angst * Math.sin(t * 38) }, cam, t);
    // Maedchen mit Eis
    const u = H.schmilzt(plan, t), sagt = redet(plan, t, tM, plan.ende('gekostet')); kind.g.position.set(KP[0], 0, KP[1]);
    kind.zeige({ sichtbar: t > tW, haltung: 'steht', haelt: { l: H.eis(u) }, arme: { l: 'haelt', r: 'locker' }, hand: { l: [-0.37, 0.74 + 0.01 * Math.sin(t * 2)] }, schaut: i === 6 ? cam : i === 7 ? (t < tM + 1.3 ? cam : new V(1.6, 1.2, 1.9)) : ver.g, sprechen: sagt, gesicht: i === 7 ? { augen: 'offen', brauen: 'normal', mund: 'laecheln' } : { augen: 'offen', brauen: 'hoch', mund: 'klein' }, kopfneig: 0.06 * Math.sin(t * 2.2) }, cam, t);
    o.kunden(cam, t, { schreck: tJ, da: i !== 1 }); for (const e of E) e.zeige(t, cam); o.zeige(t);
  } };
} });
export const teil1 = (plan) => [sturm(plan)];
