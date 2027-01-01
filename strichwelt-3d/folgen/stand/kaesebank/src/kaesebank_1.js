// Folge "kaesebank", Teil 1: Kaese durch die Bank, 300 Euro, Gelaechter, pleite, Stall
import { Kamera } from './folge.js';
import { Ding } from './figur.js';
import * as H from './kaesebank_hilfe.js';
import { V, klemm, weich, stoss, misch, schnitte, licht, Kaese, effekt, redet } from './kaesebank_hilfe.js';

// Blickrichtung von Bild 1, kehrt am Ende wieder
export const BLICK1 = [[-1.95, 1.4, -2.0], [0.02, 1.12, 2.5]];
// ---------- 1 Kaese rollt, 2 Schalter, 3 Gelaechter, 4 pleite ----------
const eins = (plan) => ({ id: 'eins', ab: 0, ueber: (x, t, B, h) => H.haken(x, t, B, h, ['MEINT DER', 'DAS ERNST?'], Math.min(1.75, plan.an('Und will dafür') - 0.5), 0.1), bau(R, plan, S) {
  const o = H.halle(R), li = licht(o), cam = new Kamera(46), K = new Kaese(), g = H.gino(li), a = H.aldo(li), Q = H.reihe(o, li), mo = H.motte(); o.scene.add(K.g, g.g, a.g, mo.g); a.g.position.set(H.REIHE[0][0], 0, H.REIHE[0][1]); o.tuer.stelle(0, 0, 0);
  const tU = plan.an('Und will dafür') - 0.08, tD = plan.an('dreihundert Euro', 1), tS = plan.an('Die ganze Schlange') - 0.1, tL = plan.an('lacht', 1), tG = plan.an('Denn Gino') - 0.1, tP = plan.an('pleite');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[0, BLICK1[0], BLICK1[1], 43], [tU, [-1.85, 1.3, -2.0], [0.42, 1.0, 1.7], 43]]],
      [tU, [[tU, [-0.3, 1.35, -3.8], [0.06, 1.06, -1.1], 49], [tS, [-0.12, 1.3, -3.6], [0.06, 1.08, -1.1], 47]]],
      [tS, [[tS, [-0.1, 1.45, -3.3], [1.78, 1.15, 0.1], 46], [tG, [0.05, 1.4, -2.9], [1.82, 1.17, 0.3], 47]]],
      [tG, [[tG, [0.18, 1.35, -3.3], [0.24, 1.15, -1.0], 42], [S.bis, [0.2, 1.2, -3.2], [0.24, 1.03, -1.0], 43]]]], t);
    const ziel = i === 0 ? K.g.position : new V(0.2, 1.2, -1.2);
    if (i === 0) { H.schiebe(K, g, [-0.02, 3.3], [0.5, 0.95], klemm(t / tU), t, cam, { schaut: new V(0.3, 1.5, -1.5), gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, schweiss: 0.5 }); K.fahne.visible = false; }
    else {
      K.stelle(-0.27, 0, -1.3, Math.PI + 0.12, 0.2, 0); K.g.visible = i !== 2; g.g.position.set(i === 1 ? 0.16 : 0.28, 0, -1.0);
      const st = i === 1 ? weich(tU + 0.35, tU + 0.62, t) : 1, steck = K.punkt(0.02, K.R * 2 - 0.02), oben = new V(-0.3, 0.84, -1.25), fp = oben.clone().lerp(steck, st); K.fahne.visible = true; K.fahne.position.copy(K.g.worldToLocal(fp.clone())); K.fahne.rotation.set(0, 0, 0.06 * stoss(t, tU + 0.62, 0.5, 6));
      const los = weich(tU + 0.75, tU + 1.0, t);
      if (i < 3) g.zeige({ sichtbar: i === 1,  haltung: 'steht', nach: cam, schaut: t < tU + 0.7 && i === 1 ? new V(-0.2, 1.0, -1.6) : cam, hand: { r: { ziel: fp.clone().add(new V(0, misch(0.14, 0.02, los), -0.05)).lerp(new V(-0.06, 0.66, -1.2), los), vor: true, form: los > 0.5 ? 'offen' : 'faust' } }, arme: { l: 'inhueften' }, sprechen: i === 1 ? redet(plan, t, tU, tS) * 0.5 : 0, gesicht: i === 2 ? H.NERVOES : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 3.4), stoss: 0.03 * Math.sin(t * 6) + 0.12 * stoss(t, tD, 0.5, 4) }, cam, t);
      else { const z = weich(tG + 0.15, tP - 0.1, t); g.zeige({ haltung: 'steht', nach: cam, schaut: t > tP + 0.25 ? cam : mo.g.position.y > 1 ? mo.g : new V(0.3, 0.7, -1.8), hand: { l: { ziel: new V(misch(0.5, 0.64, z), misch(0.56, 0.7, z), -1.05), vor: true }, r: { ziel: new V(misch(0.06, -0.08, z), misch(0.56, 0.7, z), -1.05), vor: true } }, vorne: (c, F) => { for (const s of [-1, 1]) { const h = F[s > 0 ? 'hr' : 'hl'], x = F.h[0] + s * 0.66, y = -F.h[1] - 0.3; H.flaeche(c, [[x, y - 0.1], [h[0] + s * 0.02, -h[1] - 0.06], [h[0] + s * 0.14, -h[1] + 0.2], [h[0] - s * 0.05, -h[1] + 0.42], [x, y + 0.3]], '#f4ecd8', 0.03, { ecke: 0.5 }); } }, gesicht: { augen: 'gross', brauen: 'traurig', mund: 'wellig' }, kopfneig: 0.1 * Math.sin(t * 2.4), stoss: -0.08 * z - 0.1 * stoss(t, tP, 0.5, 4) }, cam, t); }
    }
    const fl = t - (tP - 0.25); mo.g.visible = i === 3 && fl > 0; mo.g.position.set(-0.06 + 0.05 * Math.sin(fl * 9), 0.75 + 0.85 * fl, -1.3); mo.g.rotation.y = Math.PI; mo.g.scale.setScalar(1.4); mo.zeige(t);
    const la = (k) => t > tL - 0.55 + 0.12 * k && i >= 2;
    a.zeige(la(0) ? { haltung: 'steht', nach: ziel, schaut: i === 2 ? cam : ziel, arme: { r: 'aufsherz' }, hand: { l: { ziel: a.punkt(-0.16, 0.92), vor: true }, r: { ziel: a.punkt(0.2, 0.86), vor: true } }, ...H.lachen(t, 0, 1.3) } : { haltung: 'inhueften', nach: ziel, schaut: ziel, gesicht: i ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : { augen: 'weit', brauen: 'hoch', mund: 'o' }, kopfneig: 0.05 * Math.sin(t * 2.5) }, cam, t);
    Q.zeige(t, cam, (k) => (la(k + 1) ? { haltung: ['aufsherz', 'klatscht', 'zeigt', 'aufsherz', 'klatscht'][k], nach: ziel, schaut: i === 2 && k % 2 ? cam : ziel, ...H.lachen(t, k + 1) } : { ...H.warten(t, k, ziel), gesicht: { augen: 'weit', brauen: 'hoch', mund: k % 2 ? 'o' : 'klein' } }));
    o.regeln(t, cam); o.zeige(t, cam);
  } };
} });

// ---------- 5 Regal und Kalender, 6 Kuehe ----------
const stallszene = (plan) => ({ id: 'stall', ab: plan.an('Sein Parmesan') - 0.1, bau(R, plan, S) {
  const o = H.stall(R), li = licht(o), cam = new Kamera(44), K = new Kaese(), g = H.gino(li), kal = new H.Kalender(5), hut = new Ding({ hut: 'stroh' }, { licht: li }), k1 = new H.Kuh(o), k2 = new H.Kuh(o, { fell: 0xb8774a, fleck: 0xf2e2c8 }), k3 = new H.Kuh(o, { fell: 0xfaf4e8, fleck: 0x3a2e30 }); o.scene.add(K.g, g.g, kal.g, hut.g, k1.g, k2.g, k3.g);
  kal.g.position.set(-0.72, 2.12, -2.1); k1.g.position.set(1.28, 0, -0.95); k2.g.position.set(0.58, 0, -1.5); k3.g.position.set(3.1, 0, -1.0);
  const tM = plan.an('noch viele Monate'), tA = plan.an('Aber die Kühe') - 0.1, tK = plan.an('Kühe'), tF = plan.an('fressen');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[S.ab, [-0.45, 1.45, 2.15], [-0.74, 1.24, -1.8], 44], [tA, [-0.55, 1.45, 1.6], [-0.74, 1.24, -1.8], 43]]], [tA, [[tA, [1.42, 1.35, 3.3], [1.5, 1.22, -0.3], 42], [S.bis, [1.45, 1.3, 3.75], [1.5, 1.16, -0.3], 42]]]], t);
    K.stelle(-1.2, 0.99, -1.8, 0.18, 0.05, 0); kal.zeige(i ? 0 : 0.2 + klemm((t - tM + 0.35) / (tA - tM + 0.35)) * 7.2, t); hut.g.visible = false; for (const k of [k1, k2, k3]) k.g.visible = i === 1;
    if (!i) { g.g.position.set(-0.22, 0, -1.25); g.zeige({ haltung: 'steht', nach: K.g, schaut: t > tM + 0.5 ? cam : new V(-1.2, 1.3, -0.4), arme: { l: 'inhueften', r: 'inhueften' }, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'traurig' }, kopfneig: -0.12 - 0.05 * Math.sin(t * 2), stoss: 0.02 * Math.sin(t * 3) }, cam, t); }
    else {
      const b = weich(tF - 0.35, tF + 0.02, t), z = weich(tF + 0.05, tF + 0.4, t); g.g.position.set(1.92, 0, 0.35);
      k1.zeige({ kau: t > tF + 0.3 ? t * 15 : t * 4, dreh: 0.55 * b - 0.35 * z, nick: 0.12 * Math.sin(t * 2) + 0.12 * b, neig: 0.06 * Math.sin(t * 3) + 0.1 * z, vor: 0.34 * b - 0.3 * z, blick: [1 - 0.9 * z, 0], lid: 0.45 }); k2.zeige({ kau: t * 7, dreh: 0.3 + 0.1 * Math.sin(t * 2), nick: 0.1 * Math.sin(t * 2.6 + 1), blick: [0.7, 0] }); k3.zeige({ kau: t * 8 + 2, dreh: -0.5, nick: 0.12 * Math.sin(t * 2.2 + 2), neig: 0.08 * Math.sin(t * 5), blick: [-1, 0] });
      const weg = t > tF, q = k1.maul(); hut.g.position.copy(q).add(new V(0.14, 0.02, 0.42)); hut.zeige({ sichtbar: weg, dreh: 0.5 + 0.12 * Math.sin(t * 15), gross: 0.95 }, cam, t);
      g.zeige({ haltung: 'steht', nach: cam, schaut: t > tF + 0.1 && t < tF + 0.5 ? new V(1.2, 1.4, 0.9) : t > tK + 0.2 ? cam : new V(1.1, 1.4, 1.2), hut: weg ? null : undefined, hutversatz: [-0.3 * b, 0, -0.15 * b], hand: weg ? { l: { ziel: g.punkt(-0.33, 1.58), vor: true, form: 'offen' }, r: { ziel: g.punkt(0.33, 1.58), vor: true, form: 'offen' } } : { l: { ziel: g.punkt(-0.42, 0.95), vor: true, form: 'schale' }, r: { ziel: g.punkt(0.42, 0.95), vor: true, form: 'schale' } }, gesicht: weg ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : H.NERVOES, kopfneig: 0.06 * Math.sin(t * 3) - 0.12 * b * (weg ? 0 : 1), stoss: 0.25 * stoss(t, tF, 0.5, 4) }, cam, t);
    }
    o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [eins(plan), stallszene(plan)];
