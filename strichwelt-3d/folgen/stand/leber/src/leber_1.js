// Folge "leber", Teil 1: der Kauf, hinter ihm, Mantel, Uhr, Dank, Preis, Muenzen, die ersten drei Male
import * as H from './leber_hilfe.js';
import { V, LM, GP, klemm, weich, stoss, misch, Kamera, schnitte, effekt } from './leber_hilfe.js';
const si = Math.sin;
const OB = (o) => o.ka.punkt(340, 700, 0.02); // Knopf OBST
export const tropfhand = { ziel: [-0.3, 0.72], form: 'faust', vor: true };
const kauf = (plan) => ({ id: 'kauf', ab: 0, bau(R, pl, S) {
  const o = H.markt(R), sc = o.scene, cam = new Kamera(46), g = H.gregor(LM), T = new H.Tuete(o.W), et = H.etikett(), wa = new H.Wagen(o.W), ich = new H.IchHaende({ licht: LM }), ka = o.ka, a = (q, n) => plan.an(q, n);
  T.l.add(et); et.position.set(-0.005, 0.035, 0.034); sc.add(g.g, T.g, wa.g, ich.g); const mu = new H.Muenzen(o.W, 4); sc.add(mu.g);
  const tL = a('Waage') - 0.25, tD = a('Und drückt') - 0.06, tO = a('Obst') + 0.02, tS = a('Stell dir') - 0.07, tI = a('ihm'), tF = a('Feiner') - 0.07, tU = a('Dicke') - 0.07, tK = a('Und die Kasse') - 0.07, tV = a('Vielen'), tP = a('Fast') - 0.07, tZ = a('Gregor zahlt') - 0.07, tG = a('Und grinst') - 0.06;
  const kf = effekt.konfetti({ ort: [0.18, 1.25, 0.05], t0: tV, n: 60, hoch: 0.62, weit: 0.8, radius: 0.2, dauer: 0.25 }); sc.add(kf.g);
  const gz = [effekt.glanz({ ort: () => uo, t0: tU + 0.25, dauer: 0.7, groesse: 0.17 }), effekt.glanz({ ort: () => zo, t0: tG + 0.35, dauer: 0.6, groesse: 0.11 })]; let uo = [0, 1, 0], zo = [0, 1, 0]; for (const e of gz) sc.add(e.g);
  const MZ = [0, 1, 2, 3].map((i) => misch(a('ein paar') - 0.1, plan.ende('Münzen') - 0.25, i / 3));
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [0, [[0, [0.5, 1.55, 3.95], [-0.15, 1.5, 0], 46], [tD, [0.3, 1.55, 3.4], [-0.15, 1.5, 0], 46]], { schlag: 0.25 * stoss(t, tL, 0.35, 7) }],
      [tD, [[tD, [0.1, 1.62, 2.7], [-0.1, 1.58, 0], 46], [tS, [0.05, 1.66, 2.3], [-0.06, 1.62, 0], 46]], { schlag: 0.3 * stoss(t, tO, 0.35, 8) }],
      [tS, [[tS, [-1.3, 1.62, 3.5], [-0.3, 1.32, 0], 50], [tF, [-1.1, 1.58, 2.95], [-0.28, 1.34, 0], 50]]],
      [tF, [[tF, [-0.15, 0.6, 1.75], [-0.66, 0.62, 0.3], 44], [tU, [-0.25, 1.3, 1.75], [-0.66, 1.16, 0.3], 44]]],
      [tU, [[tU, [-0.9, 1.3, 2.1], [-0.92, 1.2, 0.3], 42], [tK, [-1.0, 1.25, 1.7], [-1.0, 1.16, 0.3], 42]]],
      [tK, [[tK, [0.1, 1.68, 3.5], [-0.1, 1.6, -0.1], 46], [tV + 0.2, [0.15, 1.7, 2.45], [0.17, 1.64, -0.1], 46], [tP, [0.16, 1.7, 2.3], [0.18, 1.64, -0.1], 46]]],
      [tP, [[tP, [0.5, 1.72, 1.4], [0.14, 1.2, 0.04], 42], [tZ, [0.36, 1.58, 1.05], [0.14, 1.23, 0.04], 42]]],
      [tZ, [[tZ, [0.0, 1.78, 2.8], [0.02, 1.42, 0.02], 46], [tG, [0.08, 1.74, 2.3], [0.08, 1.42, 0.02], 46]]],
      [tG, [[tG, [-0.3, 1.5, 2.0], [-0.62, 1.44, 0.3], 40], [S.bis, [-0.38, 1.5, 1.6], [-0.63, 1.45, 0.3], 40]]]], t);
    // Kasse
    if (t < tO) ka.zeige('wahl', { b: i === 1 ? -0.6 : 0.2 }); else if (t < tV) ka.zeige('wahl', { d: true, b: -0.4 }); else if (t >= tP && t < tZ) ka.zeige('augen', { a: 'normal', b: +(0.4 * Math.sign(si(t * 3))).toFixed(1), z: si(t * 2.6) > 0.97 ? 1 : 0 }); else if (t < tP) ka.zeige('danke', { z: si(t * 2.6) > 0.96 ? 1 : 0 }); else ka.zeige('preis');
    // Tuete: sinkt auf die Waage, federt nach, Leber wabbelt
    const u = weich(-0.9, tL, t), b = t > tL ? stoss(t, tL, 0.6, 3.2) : 0, wab = 0.05 * si(t * 7) * (i === 6 ? 1.5 : 0.7) + 0.35 * b; T.g.position.copy(ka.ort(0, 0.42 * (1 - u) + 0.0, 0)); T.g.rotation.z = 0.12 * (1 - u) * si(t * 6) + 0.03 * b; T.g.scale.set(1 + 0.04 * b, 0.94 - 0.05 * b, 1); ka.druck(weich(tL - 0.03, tL + 0.05, t) + b);
    const dr = i === 6 ? weich(tZ - 0.75, tZ - 0.15, t) : t > tZ ? 1 : 0; T.leber(0.16 - 0.12 * dr, wab); T.g.updateMatrixWorld(true);
    // Gregor
    g.g.position.set(i === 1 ? -0.6 : GP[0], 0, GP[2]); const ecke = { ziel: T.p(-H.TB / 2 + 0.03, H.THH - 0.05, H.TTT / 2 + 0.02), form: 'faust', vor: true }, L0 = { ziel: [-0.34, 0.78 + 0.01 * si(t * 3)], form: 'faust' };
    const p = { richtung: 0.35, kopfneig: 0.03 * si(t * 2.3) };
    if (i === 0) { const los = weich(tL + 0.15, tL + 0.5, t); Object.assign(p, { schaut: t < tL + 0.2 ? T.p(0, 0.3, 0) : cam, hand: { r: los > 0 ? { ziel: [misch(0.5, 0.42, los), misch(1.2, 0.95, los)], form: 'offen', vor: true } : ecke, l: L0 }, gesicht: t < tL + 0.2 ? { augen: 'halb', brauen: 'hoch', mund: 'schief' } : { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, blick: undefined }); if (los > 0 && los < 1) p.hand.r.ziel = ecke.ziel.clone().lerp(new V(g.g.position.x + 0.42, 0.95, 0.5), los); }
    else if (i === 1) { const k = OB(o), v = weich(tD, tO - 0.05, t), zr = new V(-0.14, 1.28, 0.3).lerp(k, v); Object.assign(p, { ...(t < tO + 0.2 ? { gier: 0.5, blick: [1, -0.2] } : { schaut: cam }), hand: { r: { ziel: zr, form: 'finger', zeig: 0.35, vor: true }, l: L0 }, gesicht: { augen: 'halb', brauen: 'frech', mund: t < tO ? 'schief' : 'grinsen' } }); }
    else if (i === 2) { const d = weich(tI - 0.1, tI + 0.2, t); Object.assign(p, { richtung: undefined, hinten: true, gier: -0.9 * d, koerper: 0.2, neigung: 0.02 * si(t * 4), hand: { r: { ziel: [0.36, 0.95 + 0.03 * si(t * 5)], form: 'faust' }, l: { ziel: [-0.36, 0.72], form: 'faust' } } }); }
    else if (i === 3) Object.assign(p, { richtung: 0.15, kopfneig: -0.08, schaut: cam, hand: { l: { ziel: [-0.13 + 0.05 * si(t * 9), 1.02 - 0.08 * ((t * 1.6) % 1)], form: 'offen', vor: true }, r: { ziel: [0.34, 0.78], form: 'faust' } }, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'laecheln' } });
    else if (i === 4) Object.assign(p, { richtung: -0.1, schaut: cam, hand: { l: { ziel: [-0.56, 1.02 + 0.012 * si(t * 3)], form: 'faust', vor: true }, r: L0.ziel && { ziel: [0.34, 0.78], form: 'faust' } }, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'grinsen' } });
    else if (i === 5) Object.assign(p, { ...(t > tV - 0.35 ? { gier: 0.5, blick: [1, -0.3] } : { schaut: cam }), hand: { r: { ziel: [0.3, 1.02 + 0.02 * si(t * 8)], form: 'daumen', vor: true }, l: L0 }, gesicht: t < tV - 0.35 ? { augenL: 'gekniffen', augen: 'halb', brauen: 'frech', mund: 'grinsen' } : { augen: 'halb', brauen: 'hoch', mund: 'grinsen' } });
    else if (i === 6) { const ob = T.l.localToWorld(new V(-0.06, 0.2, 0.02)), q = weich(tZ - 1.15, tZ - 0.75, t); Object.assign(p, { schaut: ob, hand: { r: { ziel: new V(-0.3, 1.5, 0.3).lerp(ob, q), form: 'finger', zeig: -0.9, vor: true }, l: L0 }, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'schief' } }); }
    else if (i === 7) { const s = ka.schale(0.3); s.x -= 0.01; Object.assign(p, { schaut: t < tG - 0.4 ? ka.schale() : cam, hand: { r: { ziel: s.add(new V(0, 0.015 * si(t * 14), 0)), form: 'schale', vor: true }, l: L0 }, gesicht: { augen: 'halb', brauen: 'frech', mund: 'schief' } }); }
    else Object.assign(p, { richtung: 0.1, schaut: cam, hand: { l: { ziel: [-0.3, 0.8] }, r: { ziel: [0.34, 0.8] } }, gesicht: { augen: 'halb', brauen: Math.sin(t * 9) > 0 ? 'hoch' : 'frech', mund: 'grinsen' }, kopfneig: 0.1 * weich(tG, tG + 0.5, t) });
    g.zeige(p, cam, t); if (i === 4) { const h = g.hand('l'); uo = [h.x + 0.06, h.y + 0.1, h.z + 0.12]; } if (i === 8) { const h = g.kopfpunkt(); zo = [h.x + 0.07, h.y - 0.12, h.z + 0.25]; }
    mu.g.visible = i >= 7; if (i >= 7) mu.zeige(t, MZ, ka.schale(0.27), ka.schale());
    wa.g.visible = ich.g.visible = i === 2; if (i === 2) { wa.haenge(cam); ich.zeige({ l: { ziel: wa.griff(-1), form: 'faust' }, r: { ziel: wa.griff(1), form: 'faust' } }, cam, t); }
    kf.zeige(t, cam); for (const e of gz) e.zeige(t, cam); ka.lampe(false);
  } };
} });
const male = (plan) => ({ id: 'male', ab: plan.an('Beim ersten') - 0.07, bau(R, pl, S) {
  const o = H.markt(R), sc = o.scene, cam = new Kamera(46), g = H.gregor(LM), k = H.kurt(LM), T = new H.Tuete(o.W, { zu: true }), no = new H.Noten(5), ka = o.ka, a = (q, n) => plan.an(q, n); sc.add(g.g, k.g, T.g, no.g);
  const t1 = S.ab, t2 = a('Beim zweiten') - 0.07, t3 = a('Beim dritten') - 0.07, d1 = a('geschwitzt'), d2 = a('pfeift') + 0.15, w2 = a('Mal', 2), w3 = a('winkt'), d3 = a('dritten') + 0.35;
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t1, [[t1, [0.3, 1.5, 3.4], [-0.14, 1.5, 0], 46], [t2, [0.2, 1.5, 2.95], [-0.14, 1.52, 0], 46]], { schlag: 0.15 * stoss(t, d1, 0.3, 8) }],
      [t2, [[t2, [1.1, 0.85, 4.9], [-0.35, 1.22, 0], 46], [t3, [0.8, 0.95, 4.4], [-0.3, 1.24, 0], 46]], { schlag: 0.25 * stoss(t, w2 + 0.42, 0.3, 8) }],
      [t3, [[t3, [1.95, 3.05, 2.6], [-0.27, 1.16, 0.05], 57], [S.bis, [1.7, 2.95, 2.4], [-0.3, 1.18, 0.05], 57]], { wackeln: 0 }]], t);
    const dz = [d1, d2, d3][i], n = i + 1; if (t < dz) ka.zeige('wahl', { b: -0.5 }); else ka.zeige('punkte', { n, u: +(1 + 0.4 * stoss(t, dz + 0.1, 0.5, 3)).toFixed(2) });
    T.g.visible = true; T.g.rotation.set(0, 0, 0); T.g.scale.setScalar(0.94); const kn = OB(o); let p = {};
    // Kurt kommt jedes Mal ein Stueck hoeher
    k.g.position.set(i === 1 ? -1.1 : i === 0 ? -0.75 : H.KP[0], [-0.52, -0.3, -0.1][i] + 0.04 * si(t * 2.2), H.KP[2]); k.zeige({ schaut: g.g, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' }, arme: 'haengt' }, cam, t);
    g.g.position.set(...GP);
    if (i === 0) { const zi = si(t * 46), la = weich(t1 - 0.1, t1 + 0.7, t); T.g.position.copy(ka.ort(0, 0.16 * (1 - la), 0)); T.g.rotation.z = 0.02 * zi * (1 - 0.8 * weich(t1 + 0.7, t1 + 0.9, t)); const v = weich(t1 + 0.95, d1 - 0.05, t), ek = T.p(-H.TB / 2 + 0.03, H.THH - 0.05, H.TTT / 2 + 0.02), z = ek.lerp(kn, v); z.x += 0.012 * zi; p = { richtung: 0.3, ...(t > d1 + 0.25 ? { schaut: cam } : Math.sin((t - t1) * 5.2) > 0 ? { gier: 0.5, blick: [1, 0] } : { gier: -0.5, blick: [-1, 0] }), hand: { r: { ziel: z, form: v > 0.1 ? 'finger' : 'faust', zeig: 0.4, vor: true }, l: { ziel: [-0.2 + 0.01 * zi, 0.92], form: 'faust', vor: true } }, gesicht: { augen: 'weit', brauen: 'traurig', mund: t > d1 + 0.25 ? 'zaehne' : 'wellig' }, schweiss: 1, versatz: [0.006 * zi, 0], roetung: 0.3 }; }
    else if (i === 1) { const la = klemm((t - t2 + 0.15) / (w2 - t2 + 0.1)), x = misch(-2.0, GP[0], la); g.g.position.x = x; const geht = la < 1, h = new V(x + 0.34, 0.92 + 0.03 * si(t * 12), 0.55), f = klemm((t - w2) / 0.42), zi = ka.ort(); if (f <= 0) { T.g.position.set(h.x, h.y - H.THH * 0.9, h.z - 0.05); T.g.rotation.z = 0.15 * si(t * 9); } else { const sta = new V(GP[0] + 0.36, 0.62, 0.5); T.g.position.lerpVectors(sta, zi, f); T.g.position.y += 1.9 * f * (1 - f); T.g.rotation.z = -6.283 * f; if (f >= 1) { const b = stoss(t, w2 + 0.42, 0.5, 3); T.g.rotation.z = 0; T.g.scale.set(0.94 * (1 + 0.1 * b), 0.94 * (1 - 0.14 * b), 0.94); } }
      const v = weich(d2 - 0.35, d2, t), ha = f <= 0 ? h : new V(GP[0] + 0.44, 1.25, 0.5).lerp(kn, v); p = { haltung: geht ? 'geht' : 'steht', laufphase: x / H.SCHRITT.geht, richtung: geht ? 0.6 : 0.2, versatz: [0, geht ? 0 : 0.035 * Math.abs(si(t * 7))], hand: { r: { ziel: ha, form: f <= 0 ? 'faust' : 'finger', zeig: 0.5, vor: true }, l: { ziel: geht ? [-0.36, 0.8 + 0.05 * si(t * 8)] : [-0.34, 0.74], form: 'faust' } }, schaut: geht ? undefined : cam, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'klein' }, kopfneig: 0.14 * si(t * 6) }; }
    else { T.g.position.copy(ka.ort()); const v = weich(t3, d3 - 0.05, t) * (1 - weich(d3 + 0.15, w3, t)), w = t > w3 - 0.15; p = { richtung: w ? 0 : 0.3, schaut: cam, hand: { r: { ziel: new V(GP[0] + 0.36, 0.9, 0.5).lerp(kn, v), form: v > 0.3 ? 'finger' : 'faust', zeig: 0.5, vor: true }, l: w ? { ziel: [-0.52 + 0.13 * si((t - w3) * 13), 1.62], form: 'offen', vor: false } : { ziel: [-0.34, 0.8], form: 'faust' } }, gesicht: w ? { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } : { augen: 'halb', brauen: 'frech', mund: 'schief' }, kopfneig: w ? 0.1 * si((t - w3) * 6.5) : 0, kippt: 0.35 }; }
    g.zeige(p, cam, t); no.g.visible = i === 1; if (i === 1) no.zeige(t, d2 - 0.2, g.kopfpunkt(), cam); ka.lampe(false);
  } };
},
ueber(x, t) { const a = plan.an('Beim dritten') - 0.07; if (t < a) return; x.save(); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 9; x.lineCap = 'round'; for (const [q, y, sx, sy] of [[70, 120, 1, 1], [1010, 120, -1, 1], [70, 1800, 1, -1], [1010, 1800, -1, -1]]) { x.beginPath(); x.moveTo(q + sx * 120, y); x.lineTo(q, y); x.lineTo(q, y + sy * 120); x.stroke(); } x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = '900 62px "Libre Franklin"'; x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = '#17131c'; if (Math.sin((t - a) * 7) > -0.3) { x.beginPath(); x.arc(135, 205, 24, 0, 7); x.stroke(); x.fillStyle = '#ff3a2a'; x.fill(); } x.strokeText('KAMERA 22', 180, 208); x.fillStyle = '#ffffff'; x.fillText('KAMERA 22', 180, 208); x.restore(); } });
export const teil1 = (plan) => [kauf(plan), male(plan)];
