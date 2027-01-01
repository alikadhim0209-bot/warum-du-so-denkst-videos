// Folge "zwoelfdollar", Teil 1: nachts im Zimmer, der Kauf (Einstellungen 1 bis 10)
import * as H from './zwoelfdollar_hilfe.js';
import { THREE, V, PI, SAMI, LN, klemm, weich, stoss, misch, Kamera, schnitte, effekt, Figur, IchHaende, redet, MP, ZS } from './zwoelfdollar_hilfe.js';
const kaufSz = (plan) => ({ id: 'kauf', ab: 0, bau(R, plan, S) {
  const o = H.zimmer(R), cam = new Kamera(46), sa = new Figur(SAMI, { licht: LN }), ich = new IchHaende({ licht: LN }), { schirm, tast } = o; o.scene.add(sa.g, ich.g);
  const tP = plan.an('google.com') - 0.3, tZ = plan.an('Für zwölf') - 0.04, tE = plan.an('Eigentlich') - 0.05, tS = plan.an('Aus Spaß') - 0.05, tD = plan.an('Du hättest') - 0.05, tI = plan.an('Da steht immer') - 0.05, tV = plan.an('vergeben'), tH = plan.an('Aber heute') - 0.05, tF = plan.an('frei'), tL = plan.an('Sami lacht') - 0.05, tK = plan.an('Er drückt') - 0.05, tKn = plan.an('Kaufen'), tW = plan.an('Zwölf Dollar', 2) - 0.05, tG = plan.an('Ding'), tB = plan.an('Danke') - 0.05;
  const kf = effekt.konfetti({ ort: [-0.75, 1.5, 0.3], t0: tG, n: 160, hoch: 1.6, weit: 1.1, radius: 0.2, dauer: 0.3 }); o.scene.add(kf.g);
  const text = 'google.com', knopf = () => schirm.punkt(1060, 720, 0.02);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [0, [[0, [1.42, 1.44, 2.82], [-0.45, 1.1, 0.02], 44], [tZ, [1.26, 1.4, 2.6], [-0.46, 1.12, 0.02], 44]]],
      [tZ, [[tZ, [0.12, 1.2, 1.48], [-1.0, 1.02, -0.1], 46], [tE, [0.0, 1.22, 1.3], [-1.0, 1.04, -0.1], 46]]],
      [tE, [[tE, [1.0, 1.95, 3.25], [-0.06, 0.88, -0.1], 50], [tS, [0.65, 1.7, 2.95], [-0.14, 0.93, -0.1], 50]]],
      [tS, [[tS, [1.05, 1.0, 3.15], [-0.45, 1.05, 0], 44], [tD, [0.9, 1.06, 2.8], [-0.46, 1.08, 0], 44]]],
      [tD, [[tD, [0.35, 1.38, 2.2], [0.06, 1.18, 0], 42], [tI, [0.25, 1.38, 1.85], [0.04, 1.22, 0], 42]]],
      [tI, [[tI, [0.28, 1.2, 1.55], [-1.0, 1.0, -0.1], 46], [tH, [0.0, 1.26, 1.34], [-1.0, 1.04, -0.1], 46]]],
      [tH, [[tH, [1.2, 1.5, 2.15], [-0.76, 1.06, -0.02], 46], [tL, [1.0, 1.45, 1.9], [-0.8, 1.08, -0.02], 46]]],
      [tL, [[tL, [-0.55, 0.95, 2.75], [0.1, 1.08, 0], 46], [tK, [-0.35, 1.05, 2.45], [0.08, 1.12, 0], 46]]],
      [tK, [[tK, [-0.1, 1.2, 1.18], [-1.0, 1.0, -0.1], 44], [tW, [-0.32, 1.18, 0.88], [-1.0, 1.02, -0.1], 44]], { schlag: 0.25 * stoss(t, tKn + 0.1, 0.4, 8) }],
      [tW, [[tW, [1.35, 0.95, 2.8], [-0.44, 1.12, 0.02], 46], [S.bis, [1.2, 1.1, 2.5], [-0.45, 1.14, 0.02], 46]], { schlag: 0.3 * stoss(t, tG, 0.4, 7) }]], t);
    const pov = i === 1 || i === 5 || i === 8, tipp = i === 3 || i === 2, nS = i === 3 ? Math.floor(klemm((t - plan.an('tippt')) / (plan.ende('ein', 1) - plan.an('tippt'))) * 10.99) : 0, an = Math.sin(t * 9) > 0;
    // Bildschirm
    if (i === 0) schirm.zeige('kauf', { d: t > tP + 0.1 }); else if (i === 1) schirm.zeige('kauf', { d: t < tZ + 0.5 }); else if (i === 2) schirm.zeige('suche', { s: 'sami', an }); else if (i <= 4) schirm.zeige('suche', { s: i === 4 ? text : text.slice(0, nS), an }); else if (i === 5) schirm.zeige('liste', { n: Math.floor(1 + 3.2 * klemm((t - tI - 0.15) / (tV + 0.1 - tI))) }); else if (i === 6) schirm.zeige('frei', t < tF ? { an: false, p: Math.floor(t * 4) % 3 } : { an: true, u: +(1 + 0.35 * stoss(t, tF, 0.5, 3)).toFixed(2) }); else if (i === 7) schirm.zeige('frei', { an: true, u: 1 }); else if (i === 8) schirm.zeige('kauf', { d: t > tKn + 0.08 }); else t < tG ? schirm.zeige('kauf', { d: false }) : schirm.zeige('danke');
    tast.tippt(t, tipp && Math.sin(t * 3) > -0.6); schirm.g.rotation.y = H.MW + (0);
    // Sami
    sa.g.visible = !pov; o.stuhl.visible = !pov; const wipp = i === 7 ? 0.03 * Math.abs(Math.sin(t * 9)) : 0; H.setz(sa, { x: i === 6 ? 0.16 : 0 });
    const p = { haltung: 'sitzt', sitzhoehe: H.SITZ, gurt: H.druck, licht: t > tG ? { ...LN, rand: '#9dffc8' } : LN, kopfneig: 0.05 * Math.sin(t * 2.2) };
    const aufKnie = { ziel: [0.26, 0.66 + 0.01 * Math.sin(t * 2)], form: 'faust', vor: true };
    if (i === 0) { const u = weich(tP - 0.1, tP + 0.1, t), kn = knopf(); Object.assign(p, { richtung: -0.55, hand: { l: { ziel: kn.add(new V(0.05 * (1 - u), 0.01, 0.06 * (1 - u))), form: 'finger', zeig: 2.9, vor: true, ellbogen: 1 }, r: { ziel: [0.3, 0.72], form: 'faust', vor: true } }, ...(t < tP + 0.45 ? ZS : { schaut: cam }), gesicht: t < tP + 0.45 ? { augen: 'gross', brauen: 'hoch', mund: 'grinsen' } : { augen: 'weit', brauen: 'hoch', mund: 'zaehne' } }); }
    else if (i === 2) Object.assign(p, { richtung: -0.4, hand: { l: { ziel: tast.ort(0.1, 0.02), form: 'finger', zeig: 3.6, vor: true }, r: { ziel: [0.56, 0.78 + 0.03 * Math.sin(t * 4)], form: 'offen' } }, ...(Math.sin(t * 1.9 + 1) > 0.5 ? { schaut: cam } : ZS), gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'schief' }, kopfneig: 0.1 * Math.sin(t * 2.2) });
    else if (i === 3) { const h = (k) => tast.ort(0.17 * k + 0.07 * Math.sin(t * 7 + k), 0.02, 0.055 + 0.035 * Math.abs(Math.sin(t * 11 + k))); Object.assign(p, { hand: { l: { ziel: h(-1), form: 'finger', zeig: 4.3, vor: true }, r: { ziel: h(1), form: 'finger', zeig: 4.9, vor: true } }, ...(t > plan.an('den es') ? { schaut: cam } : ZS), gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.08 * Math.sin(t * 5) }); }
    else if (i === 4) Object.assign(p, { schaut: cam, hand: { l: { ziel: [-0.3, 0.64], form: 'faust', vor: true }, r: { ziel: [0.5, 0.96 + 0.035 * Math.sin(t * 7)], form: 'finger', zeig: 1.2 } }, gesicht: { augen: 'offen', brauen: Math.sin(t * 6) > 0 ? 'hoch' : 'frech', mund: 'schief' }, kopfneig: 0.1 * Math.sin(t * 3.4) });
    else if (i === 6) Object.assign(p, { hinten: true, hand: { l: { ziel: [-0.42, t > tF ? 0.95 : 0.72], form: 'offen' }, r: { ziel: [0.42, t > tF ? 0.95 : 0.72], form: 'offen' } }, versatz: [0, 0.12 * Math.max(0, stoss(t, tF, 0.5, 2.2))], kopfneig: 0.04 * Math.sin(t * 3) });
    else if (i === 7) Object.assign(p, { hand: { l: { ziel: [-0.24, 0.72], form: 'offen', vor: true }, r: { ziel: [0.26, 0.76 + wipp], form: 'offen', vor: true } }, ...(t > plan.an('Bestimmt') ? { schaut: cam } : ZS), gesicht: { augen: t > plan.an('Bestimmt') ? 'halb' : 'strahlend', brauen: t > plan.an('Bestimmt') ? 'skeptisch' : 'hoch', mund: 'grinsen' }, sprechen: t < plan.an('Bestimmt') ? 0.5 + 0.5 * Math.sin(t * 24) : 0, versatz: [0, wipp], neigung: 0.05 * Math.sin(t * 9) * (t < plan.an('Bestimmt') ? 1 : 0.2) });
    else if (i === 9) { const e = t > tG; Object.assign(p, { richtung: -0.45, hand: { l: e ? { ziel: [-0.27, 0.72 + 0.01 * Math.sin(t * 14)], form: 'faust', vor: true } : { ziel: knopf().add(new V(0.12, 0.02, 0.1)), form: 'finger', zeig: 2.9, vor: true, ellbogen: 1 }, r: { ziel: [0.5, (e ? 0.93 : 0.74) + 0.02 * Math.sin(t * 13)], form: e ? 'offen' : 'faust' } }, ...(t > tB + 0.9 ? { schaut: cam } : ZS), gesicht: !e ? { augen: 'offen', brauen: 'hoch', mund: 'grinsen' } : { augen: 'weit', brauen: 'hoch', mund: t > tB + 0.9 ? 'zaehne' : 'staunen' }, versatz: [0, 0.1 * Math.max(0, stoss(t, tG, 0.5, 2))], schweiss: t > tB ? 0.8 : 0 }); }
    sa.zeige(p, cam, t);
    // eigene Hand am Knopf
    ich.g.visible = i === 1 || i === 8; if (ich.g.visible) { const ab = i === 1 ? weich(tZ + 0.45, tZ + 0.9, t) : 1 - weich(tK + 0.05, tKn + 0.05, t), z = schirm.punkt(1010 + 160 * ab, 730 + 300 * ab, 0.01); ich.zeige({ r: { ziel: z, form: 'finger', zeig: 1.95, von: [0.9, -1.25], bogen: 0.18 } }, cam, t); }
    kf.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [kaufSz(plan)];
