// Folge "pfandflasche", Teil 1: die eine Flasche, der Trick, erste Runden
import { Kamera } from './folge.js';
import { Figur } from './figur.js';
import * as H from './pfandflasche_hilfe.js';
import { V, RUDI, klemm, weich, stoss, misch, effekt, schnitte, licht, leiste, umlauf, haltFlasche, aufrecht, PIEPU } from './pfandflasche_hilfe.js';
export const FROH = { augen: 'strahlend', brauen: 'hoch', mund: 'offen' }, FRECH = { augen: 'offen', brauen: 'frech', mund: 'grinsen' };

// ---------- 1 Rudi mit Flasche, 2 Flasche nah, 3 Geldregen, 4 Loch und Anzeige ----------
const eins = (plan) => ({ id: 'eins', ab: 0, ueber: (x, t, B, h) => H.haken(x, t, B, h, ['DARF DER DAS?'], Math.min(1.9, plan.an('einzige') - 0.1), 0.085), bau(R, plan, S) {
  const o = H.laden(R), li = licht(o), cam = new Kamera(44), A = new H.Automat(o), F = new H.Flasche(), r = new Figur(RUDI, { licht: li }); o.scene.add(A.g, F.g, r.g);
  const tN = plan.an('Nur') - 0.1, tU = plan.an('Und macht') - 0.1, tE = plan.an('vierundvierzigtausend'), tF = plan.an('Flasche rein') - 0.1, tP = plan.an('Piep'), tC = plan.an('Fünfundzwanzig') - 0.12, tG = tU + 0.45;
  const geld = H.geldfontaene(o, { t0: tG + 0.12, dauer: 1.5, frei: { x: 0, y: 1.61, z: 0.39, b: 0.5, h: 0.3 } }), gl = effekt.glanz({ ort: () => F.g.localToWorld(new V(0.05, 0.13, 0.06)).toArray(), t0: tN + 0.45, groesse: 0.22 }); o.scene.add(gl.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[0, [-0.1, 1.3, 4.35], [0.36, 1.24, 0.5], 44], [tN, [0.05, 1.3, 4.0], [0.38, 1.24, 0.5], 44]]],
      [tN, [[tN, [0.5, 1.2, 3.0], [0.7, 1.27, 1.0], 36], [tU, [0.58, 1.22, 2.75], [0.7, 1.29, 1.0], 36]]],
      [tU, [[tU, [0.3, 0.9, 3.5], [0.34, 1.3, 0.3], 46], [tF, [0.5, 0.7, 4.5], [0.38, 1.3, 0.3], 46]], { schlag: 0.25 * stoss(t, tG + 0.1, 0.8, 9) }],
      [tF, [[tF, [-0.5, 1.2, 1.55], [0.06, 1.13, 0.4], 42], [tC - 0.1, [-0.3, 1.2, 1.45], [0.03, 1.14, 0.4], 42], [tC + 0.35, [0.05, 1.5, 1.72], [0.0, 1.55, 0.4], 42], [S.bis, [0.05, 1.56, 1.6], [0.0, 1.58, 0.4], 42]], { ruheAn: false }]], t);
    let hz, form = 'faust', k = null; const w = Math.sin(t * 5.2);
    if (i < 2) { r.g.position.set(i ? 0.98 : 0.84, 0, 0.98); const p = i ? [0.5, 1.28 + 0.01 * w, 1.1] : [0.22 + 0.09 * Math.sin(t * 6.5) * (1 - 0.3 * t), 1.13 + 0.03 * w, 1.02]; hz = aufrecht(F, p, cam, { dreh: i ? 0.9 * (1 - weich(tN, tN + 0.55, t)) + 0.1 * w : 0.15 * w, kipp: i ? 0.07 * w : 0.28 + 0.1 * Math.sin(t * 6.5) }); }
    else if (i === 2) { r.g.position.set(0.86, 0, 0.98); k = umlauf(leiste([[tU, 0.2], [tG, PIEPU], [tG + 0.4, 0.66]], t)); }
    else { r.g.position.set(1.02, 0, 0.95); k = umlauf(leiste([[tF, 0.17], [tP, PIEPU], [tC + 0.5, 0.66]], t)); }
    if (k) { haltFlasche(F, k); hz = k.hand; form = k.griff ? 'faust' : 'offen'; }
    const jub = i === 2 ? weich(tG + 0.45, tG + 0.75, t) : 0, an = i === 2 ? 44000 * weich(tG + 0.1, tE + 0.35, t) : 0, pp = i === 3 && t > tP && t < tP + 0.55;
    A.setze(i === 2 ? { text: ['PFAND', H.zahl(an) + ' €'], led: t > tG ? 1 : 0, lauf: t * 9, zittern: t > tG ? 0.9 : 0, t, bon: weich(tG, tF, t) } : { n: i === 3 && t > tP ? 1 : 0, led: pp ? 1 : 0, blitz: pp ? 1 : 0, lauf: i === 3 ? t * 4 : t * 0.8, zittern: pp ? 0.5 : 0, t, bon: i === 3 ? 0.14 * weich(tP + 0.3, tP + 0.8, t) : 0 });
    r.zeige({ tiefe: i < 2 ? 0.22 : i === 3 ? 0.3 : 0, haltung: 'steht', arme: jub > 0.5 ? { l: 'haeltauf', r: 'haendehoch' } : { r: 'inhueften' }, richtung: i < 2 ? -0.3 : -0.55, vorne: H.latz(i < 2 ? -0.3 : -0.55), schaut: i < 2 ? cam : jub > 0.4 ? cam : H.blick(cam, F.g.position, 0.4), hand: jub > 0.5 ? undefined : { l: { ziel: hz, vor: true, form } }, gesicht: i === 2 ? (t > tG + 0.3 ? FROH : FRECH) : i === 1 ? 'zufrieden' : FRECH, versatz: [0, jub * 0.1 * Math.abs(Math.sin(t * 9))], kopfneig: 0.06 * Math.sin(t * 3.1), stoss: 0.1 * Math.sin(t * 6.5) * (i === 0 ? 1 : 0) }, cam, t);
    geld.zeige(t, cam); geld.I.visible = i === 2; gl.zeige(t, cam); gl.g.visible = i === 1; o.regeln(t); o.zeige(t, cam);
  } };
} });

// ---------- 5 Blick aus der Maschine: Walzen, Rudi schaut herein ----------
const presse = (plan) => ({ id: 'presse', ab: plan.an('Normal') - 0.1, bau(R, plan, S) {
  const o = H.presse(R), cam = new Kamera(44), F = new H.Flasche(), r = new Figur(RUDI, { licht: licht(o) }); o.scene.add(F.g, r.g); r.g.position.set(0, 0.08, 1.05);
  const tZ = plan.an('zerquetscht'), tE = plan.ende('zerquetscht'), sp = effekt.staub({ ort: [0, 0.95, 0], t0: tZ + 0.05, n: 10, groesse: 0.35 }); o.scene.add(sp.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[0, [[S.ab, [-0.34, 1.34, -1.85], [0, 1.12, 0.3], 46], [S.bis, [-0.1, 1.12, -1.6], [0, 1.02, 0.3], 46]], { schlag: 0.35 * stoss(t, tZ + 0.1, 0.7, 12), wackeln: 0.012 }]], t);
    const fall = klemm((t - S.ab) / (tZ - S.ab)), q = klemm((t - tZ) / (tE - tZ + 0.1)), y = t < tZ ? 1.58 - 0.24 * fall * fall - 0.05 * Math.abs(Math.sin(fall * 7)) * (1 - fall) : 1.34 - 1.1 * q;
    F.zeige({ falten: 0.35 * q, platt: weich(0.02, 0.3, q), stufe: 1 + (q > 0.2 ? 2 : 0) }); F.g.position.set(0.02 * Math.sin(t * 40) * (q > 0 && q < 1 ? 1 : 0), y, -0.015); F.g.rotation.set(0.06, Math.PI + 0.25 * Math.sin(t * 5) * (1 - q), 0.1 * Math.sin(t * 13) * (1 - q));
    const dr = (t - S.ab) * 5; o.w1.rotation.x = dr; o.w2.rotation.x = -dr + 0.39; const au = weich(tZ - 0.05, tZ + 0.1, t);
    r.zeige({ haltung: 'steht', nach: F.g, schaut: cam, gesicht: au > 0.5 ? { augen: 'gekniffen', brauen: 'traurig', mund: 'zaehne' } : { augen: 'gross', brauen: 'hoch', mund: 'o' }, kopfneig: 0.05 * Math.sin(t * 4) + 0.14 * au, stoss: -0.3 * stoss(t, tZ, 0.6, 4), versatz: [0, -0.03 * au] }, cam, t); sp.zeige(t, cam); o.zeige(t, cam);
  } };
} });

// ---------- 6 Rudi haemmert am Rohr, 7 die Flasche kullert heraus, 8 + 9 noch mal ----------
const rohr = (plan) => ({ id: 'rohr', ab: plan.an('Aber') - 0.1, bau(R, plan, S) {
  const o = H.laden(R), li = licht(o), cam = new Kamera(44), A = new H.Automat(o), F = new H.Flasche(), r = new Figur(RUDI, { licht: li }); o.scene.add(A.g, F.g, r.g);
  const tG = plan.an('gebastelt'), tD = plan.an('Die Flasche kommt') - 0.1, tU = plan.an('unten'), tW = plan.an('wieder'), tR = plan.an('raus'), tA = plan.an('Also') - 0.1, p1 = plan.an('Piep', 2), tM = plan.an('Und noch') - 0.1, p2 = plan.an('Piep', 3), hs = [S.ab + 0.35, S.ab + 0.75, S.ab + 1.15].filter((x) => x < tG), klopf = (t) => hs.reduce((m, h) => Math.max(m, t > h - 0.24 && t < h ? 1 - (h - t) / 0.24 : t >= h && t < h + 0.16 ? 1 - (t - h) / 0.16 : 0), 0);
  const fu = hs.map((h, k) => effekt.funken({ ort: [0.55, 0.72, 0.62], t0: h, n: 26, tempo: 2.2, seed: k + 1 })); for (const e of fu) o.scene.add(e.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[S.ab, [1.35, 0.8, 3.1], [0.9, 0.9, 0.6], 46], [tD, [1.15, 0.95, 2.75], [0.95, 0.96, 0.6], 46]], { schlag: 0.16 * hs.reduce((s, h) => s + stoss(t, h, 0.3, 12), 0) }],
      [tD, [[tD, [1.35, 0.42, 2.15], [0.78, 0.6, 0.5], 42], [tA, [1.15, 0.5, 2.0], [0.82, 0.54, 0.5], 42]]],
      [tA, [[tA, [-0.7, 1.5, 3.9], [0.5, 1.2, 0.4], 46], [tM, [-0.25, 1.45, 3.65], [0.5, 1.22, 0.4], 46]]],
      [tM, [[tM, [0.95, 2.45, 2.75], [0.45, 1.05, 0.5], 46], [S.bis, [0.5, 2.5, 2.8], [0.45, 1.1, 0.5], 46]]]], t);
    let k, pose = {}; const n = i < 2 ? 1 : t > p2 ? 3 : t > p1 ? 2 : 1, pp = (i >= 2 && ((t > p1 && t < p1 + 0.4) || (t > p2 && t < p2 + 0.4)));
    if (i === 0) { r.g.position.set(1.26, 0, 0.72); const s = klopf(t), fer = t > tG - 0.1; k = { da: false }; F.g.visible = false; const z = fer ? null : new V(misch(0.72, 0.7, s), misch(1.18, 0.84, s), 0.74); pose = { tiefe: 0.4, haltung: 'steht', beine: 'hockt', arme: fer ? { r: 'daumen' } : undefined, richtung: -0.35, vorne: H.latz(-0.35), schaut: fer ? cam : new V(0.5, 0.65, 0.6), hand: { l: fer ? { ziel: new V(0.66, 0.74 + 0.04 * Math.max(0, Math.sin((t - tG) * 16)), 0.7), vor: true, form: 'offen' } : { ziel: new V(0.6, 0.57, 0.66), vor: true, form: 'faust' }, ...(fer ? {} : { r: { ziel: z, vor: true, form: 'faust', winkel: misch(0.1, -1.0, s) } }) }, haelt: fer ? null : { r: 'schlosserhammer' }, gesicht: fer ? { augenL: 'gekniffen', augen: 'offen', brauen: 'frech', mund: 'grinsen' } : { augen: 'halb', brauen: 'streng', mund: 'schief' } }; }
    else { r.g.position.set(i === 1 ? 1.62 : 1.02, 0, i === 1 ? 0.62 : 0.95); k = umlauf(i === 1 ? leiste([[tD, 0.55], [tU - 0.1, 0.68], [tW + 0.1, 0.81], [tR + 0.15, 0.9], [tR + 0.5, 0.95], [tA, 0.99]], t) : leiste([[tA, 0.98], [p1, 1 + PIEPU], [p1 + 0.5, 1.7], [tM + 0.05, 1.95], [p2, 2 + PIEPU], [S.bis, 2.82]], t)); haltFlasche(F, k); if (i === 1) { const gr = weich(tR + 0.25, tR + 0.5, t); k.hand = new V(misch(1.4, 1.02, gr), misch(0.75, 0.52, gr), 0.6); k.griff = gr > 0.8; k.u = 0; } pose = { haltung: 'steht', arme: { r: i > 1 ? 'inhueften' : 'haengt' }, richtung: -0.5, vorne: i > 1 ? H.latz(-0.5) : undefined, schaut: pp ? cam : H.blick(cam, k.hand, 0.5), hand: { l: { ziel: k.hand, vor: true, form: k.griff ? 'faust' : 'offen' } }, gesicht: pp ? FROH : FRECH, stoss: pp ? 0.2 : 0, neigung: i > 1 ? 0.05 * Math.sin(t * 5) : 0 }; }
    F.zeige({ falten: i === 3 ? 0.06 : 0 }); H.legAuf(A, F, k); A.setze({ n, led: pp ? 1 : 0, blitz: pp ? 1 : 0, lauf: t * 4, zittern: pp ? 0.5 : i === 1 && t < tW ? 0.8 : 0.5 * klopf(t) * (i === 0), t, bon: 0.14 * n });
    r.zeige({ kopfneig: 0.05 * Math.sin(t * 3.3), ...pose }, cam, t); for (const e of fu) e.zeige(t, cam); o.regeln(t); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [eins(plan), presse(plan), rohr(plan)];
