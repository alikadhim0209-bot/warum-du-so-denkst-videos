// Folge "schwester", Teil 3: das Rennen, fuenfzig Euro, Max gibt alles, die Umarmung, der Plan, Bruder ein Euro
import { Kamera } from './folge.js';
import { effekt } from './effekte.js';
import * as H from './schwester_hilfe.js';
import { V, THREE, h, F, klemm, weich, stoss, misch, feder, schnitte, licht, leute, welt, TH, TO, TM, HZ } from './schwester_hilfe.js';
import { zwinker } from './schwester_1.js';
const abend = (R, opt) => { const o = H.garten(R, 'sonnenuntergang', { aufO: 1, aufM: 1, ...opt }); o.licht([TO, 1.9, -2.5], { farbe: 0xffc070, k: 7, weite: 6 }); o.licht([TM, 1.8, -2.6], { farbe: 0xffc070, k: 5, weite: 5 }); o.li = licht(o, '#f4dcdc', '#ffb060', 1); return o; };
const ZO = HZ + 0.25; // Oma steht auf der Stufe
const S50 = [['50 €', 0.5, 0.72, H.ROT]], S2 = [['SCHWESTER', 0.24, 0.24, H.BLAU], ['2 €', 0.64, 0.46, H.ROT]];

// ---------- 8: Rennen im Schlafanzug ----------
const rennt = (plan) => ({ id: 'rennt', ab: plan.an('Da rennt') - 0.08, bau(R, plan, S) {
  const o = abend(R), cam = new Kamera(46), { P } = leute(o, o.li, 'P'), tI = plan.an('Im Schlafanzug') - 0.06;
  return welt(o, cam, (t) => {
    const weg = 2.35 * (t - S.ab), x = -1.1 + weg, s = t < tI ? 0 : 1, z = misch(-2.2, -0.2, weich(S.ab - 0.2, tI - 0.2, t));
    schnitte(cam, [[-9, [[S.ab, [x + 0.25, 1.2, z + 3.6], [x + 0.15, 0.95, z], 46], [tI, [x + 0.25, 1.1, z + 3.0], [x + 0.12, 0.92, z], 46]]], [tI, [[tI, [x + 0.35, 0.9, 2.1], [x + 0.05, 0.86, z], 46], [S.bis, [x + 0.3, 0.9, 1.85], [x + 0.05, 0.86, z], 46]]]], t, { wackeln: 0.012 });
    P.da(x, 0, z).zeige({ haltung: 'rennt', richtung: s ? 0.45 : 0.75, laufphase: (weg / (1.9 * 0.72)) % 1, hand: { l: undefined, r: undefined }, arme: 'rennt', gesicht: { augen: 'weit', brauen: 'hoch', mund: 'offen' }, schweiss: 0.5, wind: -0.3 }, cam, t);
  });
} });
// ---------- 8b: an Omas Tuer ----------
const fuenfzig = (plan) => ({ id: 'fuenfzig', ab: plan.an('Oma Ich will') - 0.06, bau(R, plan, S) {
  const o = abend(R), cam = new Kamera(46), { P, E, O } = leute(o, o.li, 'PEO'), sc = H.pappe(o, 0.4, 0.3, S2, { zurueck: S50 }), tG = plan.an('Oma guckt') - 0.06, t5 = plan.an('Fünfzig'), zu = plan.an('zurück');
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [4.8, 1.2, 0.9], [4.99, 1.0, -2.6], 46], [tG, [4.85, 1.18, 0.6], [5.0, 1.02, -2.6], 46]]],
      [tG, [[tG, [5.12, 1.32, -0.3], [5.23, 1.13, -2.95], 46], [t5 - 0.1, [5.16, 1.3, -0.55], [5.23, 1.12, -2.95], 46], [S.bis, [5.18, 1.28, -0.65], [5.23, 1.12, -2.95], 46]]]], t, { wackeln: 0.005, schlag: 0.4 * stoss(t, t5 + 0.1, 0.5, 6) });
    const fl = s ? feder(klemm((t - t5 + 0.1) / 0.42)) : 0; sc.g.position.set(4.97, 0.95, ZO + 0.3); sc.g.rotation.set(0, Math.PI * fl, 0.04 * Math.sin(t * 3)); o.scene.updateMatrixWorld(); const la = Math.sin(t * 10), zk = weich(zu - 0.12, zu + 0.05, t);
    O.da(5.18, 0.12, ZO).zeige({ haltung: 'steht', richtung: -0.12, schaut: s ? (t > t5 + 0.15 ? cam : sc.g.position) : P.g.position.clone().add(new V(0, 1.0, 0)), hand: { l: h(new V(5.2, 0.86, ZO + 0.34), 'faust', { ellbogen: -1 }), r: h(O.R(0.12, 0.8), 'faust', { ellbogen: 1 }) }, gesicht: s ? (t > t5 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen', ...zwinker(t, t5 + 0.55, 0.35) } : { augen: 'halb', brauen: 'skeptisch', mund: 'klein' }) : { augen: 'offen', brauen: 'hoch', mund: 'klein' } }, cam, t, '');
    E.da(5.58, 0.12, ZO - 0.1).zeige({ haltung: 'steht', richtung: -0.2, schaut: s ? cam : undefined, blick: s ? undefined : [-0.9, 0], hand: { l: h(E.R(-0.2, 0.9), 'faust'), r: h(E.R(0.2, 0.9), 'faust') }, gesicht: t % 1.4 < 0.7 ? F.schlau : { augen: 'zu', brauen: 'hoch', mund: 'grinsen' }, stoss: 0.03 * Math.sin(t * 15) }, cam, t);
    if (!s) P.da(4.58, 0, -2.3).zeige({ haltung: 'steht', richtung: 0.25, neigung: 0.05 * zk, schaut: t > zu - 0.1 ? undefined : undefined, blick: [0.8, -0.5], gier: 0.35, hand: { l: h(P.R(-0.4, 1.0 + 0.06 * la), 'offen', { ellbogen: 1 }), r: h(P.R(0.42, 1.0 - 0.06 * la), 'offen', { ellbogen: -1 }) }, gesicht: { augen: 'gross', brauen: 'traurig', mund: 'offen' }, sprechen: 0.35 + 0.5 * Math.abs(la), stoss: 0.07 * Math.sin(t * 12), schweiss: 0.4 }, cam, t); else P.weg();
  });
} });

// ---------- 9: Max gibt alles ----------
const alles = (plan) => ({ id: 'alles', ab: plan.an('Max holt') - 0.06, bau(R, plan, S) {
  const o = abend(R), cam = new Kamera(46), { P, O } = leute(o, o.li, 'PO'), sw = H.schwein(o), A = [0xe8404a, 0x2f8fe0, 0xffd21e].map((c) => H.auto(o, c)), fi = H.goldfisch(o, 0.34), ki = H.ding(o, (B) => { for (const y of [0.07, 0.21, 0.35]) B.kasten('farbe', [0.86, 0.12, 0.02], [0, y, 0.2], { c: 0xd89a54 }); for (const x of [-0.42, 0.42]) B.kasten('farbe', [0.02, 0.42, 0.42], [x, 0.21, 0], { c: 0xc4854a }); B.kasten('farbe', [0.88, 0.03, 0.44], [0, 0.425, 0], { c: 0xe0a868 }); }), KX = 4.95, KZ = -1.9, KY = 0.44;
  const tS = plan.an('Das Sparschwein') - 0.06, tA = plan.an('Autos'), tF = plan.an('Den Goldfisch') - 0.06, tSp = plan.an('Sparschwein'), tM = plan.an('Mehr') - 0.06, t0 = S.ab, tn = plan.an('nicht', 1);
  const fall = (t, tl, hh = 0.5) => { const d = tl - t, T = Math.sqrt(2 * hh / 9.8); return d > T ? 99 : d > 0 ? 4.9 * (T - d < 0 ? 0 : 1) * (T * T - (T - d) ** 2) : 0.05 * Math.abs(Math.sin(-d * 14)) * Math.exp(8 * d); };
  return welt(o, cam, (t) => {
    const weg = 1.9 * (t - t0), x = 1.9 + weg;
    const s = schnitte(cam, [
      [-9, [[t0, [x + 0.25, 1.05, 2.5], [x + 0.12, 0.92, -0.6], 46], [tS, [x + 0.2, 1.02, 2.2], [x + 0.12, 0.94, -0.6], 46]]],
      [tS, [[tS, [4.85, 1.25, 1.0], [4.84, 0.86, KZ], 46], [tF, [4.88, 1.2, 0.75], [4.84, 0.86, KZ], 46]]],
      [tF, [[tF, [KX + 0.1, 0.72, -0.75], [KX + 0.02, 0.62, KZ + 0.1], 42], [tM, [KX + 0.05, 0.7, -1.0], [KX + 0.02, 0.63, KZ + 0.1], 42]]],
      [tM, [[tM, [4.45, 1.05, -0.05], [4.5, 0.88, KZ], 46], [S.bis, [4.48, 1.03, -0.4], [4.5, 0.9, KZ], 46]]]], t, { wackeln: s0(t, t0, tS) });
    const la = Math.sin(t * 9); ki.visible = s > 0; ki.position.set(KX, 0, KZ); O.weg();
    if (s === 0) { const b = 0.02 * Math.sin(t * 15), q = 0.03 * Math.sin(t * 7), y = 0.55 + b; sw.position.set(x + 0.38, y, -0.3); sw.rotation.z = q; A.forEach((a, i) => { a.position.set(x + 0.38 + q * (i + 1) * 0.5, y + 0.25 + i * 0.145, -0.3); a.rotation.z = q * (1 + i); a.visible = true; }); fi.g.visible = false; P.da(x - 0.08, 0, -0.6).zeige({ haltung: 'rennt', richtung: 0.5, laufphase: (weg / (1.9 * 0.72)) % 1, hand: { l: h(new V(x + 0.27, y + 0.02, -0.25), 'faust', { ellbogen: 1 }), r: h(new V(x + 0.47, y + 0.01, -0.25), 'faust', { ellbogen: 1 }) }, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'zaehne' }, schweiss: 0.8 }, cam, t, 'lr'); return; }
    sw.position.set(KX - 0.24, KY + fall(t, tSp + 0.05), KZ + 0.02); sw.rotation.set(0, 0.2, 0); A.forEach((a, i) => { a.position.set(KX + [0.05, 0.3, 0.17][i], KY + [0, 0, 0.14][i] + fall(t, tA + 0.02 + i * 0.14, 0.45), KZ + [0.06, 0.04, 0.03][i]); a.rotation.set(0, [0.3, -0.2, 0.1][i], 0); a.visible = s === 1; }); sw.visible = s !== 2; fi.g.visible = s > 1;
    if (s === 2) { const u = weich(tF + 0.15, tF + 0.35, t); fi.g.position.set(KX + 0.02, KY + 0.16 + 0.2 * Math.max(0, 1 - (t - tF) / 0.18) ** 2, KZ + 0.1); fi.zeige(t, { schreck: u, x: 0.012 * Math.sin(t * 30) * u, y: -0.01 }); } else if (s === 3) { A.forEach((a) => { a.visible = true; }); fi.g.position.set(KX + 0.02, KY + 0.16 + 0.15, KZ - 0.02); fi.g.visible = false; }
    o.scene.updateMatrixWorld(); if (s === 2) { P.da(KX - 0.5, 0, KZ - 0.35).zeige({ haltung: 'steht', richtung: 0.3, blick: [0.8, 0.5], hand: { r: h(new V(KX - 0.15, 0.66, KZ + 0.12), 'offen', { ellbogen: -1 }), l: h(P.R(-0.27, 0.86), 'faust') }, gesicht: F.traurig }, cam, t, 'r'); return; }
    if (s === 1) { const wu = t < tA - 0.2 ? weich(tSp - 0.3, tSp, t) : weich(tA - 0.2, tA + 0.1, t); P.da(4.45, 0, KZ - 0.25).zeige({ haltung: 'steht', richtung: 0.25, schaut: new V(KX, 0.6, KZ + 0.2), hand: { r: h(new V(4.72, misch(0.95, 0.8, wu), KZ + 0.15), 'offen', { ellbogen: -1 }), l: h(P.R(-0.34, 0.95), 'offen', { ellbogen: 1 }) }, gesicht: { augen: 'weit', brauen: 'traurig', mund: 'offen' }, stoss: 0.06 * Math.sin(t * 11), schweiss: 0.7 }, cam, t); O.da(5.3, 0.12, ZO).zeige({ haltung: 'verschraenkt', hand: { l: undefined, r: undefined }, richtung: -0.15, blick: [-0.5, 0.7], gesicht: { augen: 'halb', brauen: 'hoch', mund: 'schief' } }, cam, t); return; }
    const k = weich(tn - 0.15, tn + 0.08, t); P.da(4.5, 0, KZ - 0.1).zeige({ haltung: 'steht', richtung: 0.05, schaut: undefined, blick: [0.5, -0.6], hand: { l: h(P.R(misch(-0.3, -0.5, k), misch(0.75, 1.0, k)), 'offen', { ellbogen: 1 }), r: h(P.R(misch(0.3, 0.5, k), misch(0.75, 1.0, k)), 'offen', { ellbogen: -1 }) }, gesicht: { augen: 'gross', brauen: 'traurig', mund: 'offen' }, sprechen: 0.35 + 0.45 * Math.abs(la), stoss: 0.05 * Math.sin(t * 8), kopfneig: 0.06 * Math.sin(t * 3) }, cam, t);
  });
} });
const s0 = (t, a, b) => (t < b ? 0.012 : 0.005);

// ---------- 10: Verkauft, Umarmung ----------
const arm = (plan) => ({ id: 'arm', ab: plan.an('Verkauft', 2) - 0.06, bau(R, plan, S) {
  const o = abend(R), cam = new Kamera(46), { P, E, O } = leute(o, o.li, 'PEO'), sc = H.pappe(o, 0.46, 0.3, [['VERKAUFT', 0.5, 0.34, H.GRUEN]]), tE = plan.an('Emma springt') - 0.06, tH = plan.an('Hals'), tD = plan.an('Er drückt') - 0.06, fu = H.funkeln(12, 0.5); o.add(fu.g);
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [5.0, 1.3, -0.45], [5.16, 1.12, -2.85], 46], [tE, [5.05, 1.28, -0.75], [5.16, 1.13, -2.85], 46]]],
      [tE, [[tE, [4.9, 1.1, 1.45], [4.9, 0.9, -1.9], 46], [tD, [4.8, 1.05, 1.0], [4.76, 0.92, -1.9], 46]]],
      [tD, [[tD, [4.45, 1.05, 0.35], [4.57, 1.0, -1.7], 46], [S.bis, [4.52, 1.03, 0.05], [4.57, 1.0, -1.7], 46]]]], t, { wackeln: 0.005, schlag: 0.35 * stoss(t, tH - 0.1, 0.5, 5) });
    sc.g.visible = s === 0; const pu = 1 + 0.15 * Math.max(0, stoss(t, S.ab + 0.12, 0.5, 5)); sc.g.position.set(5.08, 0.93, ZO + 0.3); sc.g.scale.setScalar(pu); sc.g.rotation.z = 0.04 * Math.sin(t * 5); fu.g.position.set(4.5, 0.4, -1.9); fu.zeige(s === 2 ? weich(tD, tD + 0.5, t) * 0.8 : 0, t, cam); o.scene.updateMatrixWorld();
    O.weg(); if (s === 0) { O.da(5.24, 0.12, ZO).zeige({ haltung: 'steht', richtung: -0.1, schaut: cam, hand: { l: h(new V(5.33, 0.88, ZO + 0.34), 'faust', { ellbogen: -1 }), r: h(O.R(0.3, 0.86), 'faust') }, gesicht: F.froh, sprechen: t > S.ab + 0.1 && t < S.ab + 0.65 ? 0.5 + 0.4 * Math.sin(t * 20) : 0 }, cam, t, ''); E.weg(); P.weg(); return; }
    const u = klemm((t - tE - 0.12) / (tH - 0.1 - tE - 0.12)), ld = t > tH - 0.1, w = Math.sin(t * 3), q = stoss(t, tH - 0.1, 0.6, 3);
    if (s === 1) O.da(5.45, 0.12, ZO).zeige({ haltung: 'steht', richtung: -0.2, schaut: P.g.position.clone().add(new V(0, 0.9, 0)), hand: { l: h(O.R(-0.12, 0.98), 'faust'), r: h(O.R(0.12, 0.98), 'faust') }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' } }, cam, t);
    const px = 4.42 - 0.04 * q, ex = ld ? px + 0.35 : misch(5.35, px + 0.35, u), ey = ld ? 0.14 : 0.1 + 0.36 * 4 * u * (1 - u) * 0.8 + 0.04 * u, zP = -1.9;
    const umP = { l: h(ld ? new V(ex - 0.1, 0.72, zP + 0.1) : P.R(-0.3, 1.0), 'offen', { ellbogen: ld ? -1 : 1 }), r: h(ld ? new V(ex + 0.1, 0.62, zP + 0.1) : P.R(0.5, 1.15), 'offen', { ellbogen: ld ? 1 : -1 }) };
    E.da(ex, ey, zP - 0.06).zeige({ haltung: ld ? 'steht' : 'rennt', laufphase: 0.3 + 0.2 * u, richtung: -0.35, kopfneig: ld ? -0.24 : -0.05, hand: { l: h(ld ? new V(px, 0.76, zP + 0.12) : E.R(-0.7, 1.15), 'offen', { ellbogen: -1 }), r: h(ld ? new V(px + 0.1, 0.66, zP + 0.12) : E.R(0.5, 1.0), 'offen', { ellbogen: 1 }) }, gesicht: ld ? F.selig : F.froh, sprechen: ld ? 0 : 0.6 }, cam, t, '');
    P.da(px, 0, zP).zeige({ haltung: 'steht', richtung: ld ? 0.2 : 0.3, schaut: ld ? undefined : E.g.position.clone().add(new V(0, 0.8, 0)), kopfneig: ld ? 0.2 + 0.02 * w : 0, neigung: -0.1 * q, hand: umP, gesicht: ld ? F.selig : { augen: 'gross', brauen: 'hoch', mund: 'grinsen' }, stoss: -0.08 * q }, cam, t, ld ? 'r' : '');
  });
} });

// ---------- 11: der Plan ----------
const scheineG = (n) => (c) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(-0.55 + i * 0.22); c.beginPath(); c.rect(-4.5, -19, 9, 17); c.fillStyle = ['#8fd08a', '#ffb870', '#9ac4ff', '#f0a0c0'][i % 4]; c.fill(); c.lineWidth = 0.9; c.strokeStyle = '#1c1320'; c.stroke(); c.beginPath(); c.arc(0, -11, 2.4, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 0.5; c.stroke(); c.restore(); } };
const plan2 = (plan) => ({ id: 'plan', ab: plan.an('Und Emma') - 0.06, bau(R, plan, S) {
  const o = abend(R), cam = new Kamera(46), { P, E, O } = leute(o, o.li, 'PEO'), tF = plan.an('Flüstert'), tH = plan.an('Halbe-halbe') - 0.1, X = 4.9;
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [X + 0.25, 1.1, 0.3], [X + 0.1, 0.99, -1.7], 46], [tH, [X + 0.18, 1.06, -0.25], [X + 0.12, 1.02, -1.7], 46]]],
      [tH, [[tH, [X + 0.42, 1.2, 1.4], [X + 0.35, 1.02, -1.7], 46], [S.bis, [X + 0.4, 1.18, 1.15], [X + 0.35, 1.03, -1.7], 46]]]], t); const w = Math.sin(t * 2.6), u = weich(tF - 0.35, tF - 0.1, t), zP = -1.75, sp = t > tH + 0.05 ? 0.3 + 0.3 * Math.abs(Math.sin(t * 11)) : 0;
    o.scene.updateMatrixWorld(); const gs = u < 0.5 ? F.selig : { augen: 'halb', brauen: 'frech', mund: 'grinsen', ...zwinker(t, tH + 0.95, 0.35) };
    P.da(X - 0.12, 0, zP).zeige({ haltung: 'steht', hinten: true, kopfneig: -0.14 + 0.01 * w, hand: { l: h(P.R(-0.2, 0.8), 'faust', { vor: false }), r: h(P.R(0.2, 0.8), 'faust', { vor: false }) } }, cam, t);
    E.da(X + 0.2, 0.2, zP - 0.08).zeige({ haltung: 'steht', richtung: 0.05, blick: u > 0.5 ? [0.95, -0.15] : undefined, gier: 0.25 * u, kopfneig: 0.1, hand: { l: h(new V(X - 0.2, 0.8, zP + 0.1), 'offen', { ellbogen: 1 }), r: h(new V(X + 0.02, 0.72, zP + 0.1), 'offen', { ellbogen: -1 }) }, gesicht: gs, sprechen: sp * 0.7 }, cam, t, 'lr');
    if (s === 1) { const z = Math.floor((t - tH) * 5) % 2; O.da(X + 0.72, 0, zP - 0.1).zeige({ haltung: 'steht', richtung: -0.2, blick: [-0.9, 0.2], hand: { l: h(O.R(-0.2, 0.92), 'faust', { ellbogen: -1 }), r: h(O.R(0.02 + 0.1 * z, 0.94 + 0.04 * z), 'faust', { ellbogen: 1 }) }, haelt: { l: H.mit(scheineG(5), 0.1) }, gesicht: { ...F.schlau, ...zwinker(t, tH + 0.45, 0.35) }, stoss: 0.03 * Math.sin(t * 6) }, cam, t, 'lr'); } else O.weg();
  });
} });

// ---------- 12: Bruder, ein Euro ----------
const bruder = (plan) => ({ id: 'bruder', ab: plan.an('Am nächsten') - 0.06, bau(R, plan, S) {
  const o = H.garten(R, 'tag', { aufM: 1 }), cam = new Kamera(46), { P, S: E, O } = leute(o, licht(o), 'PSO'), ti = H.flohtisch(o, { kram: false }), sc = H.pappe(o, 0.5, 0.4, [['BRUDER', 0.27, 0.32, H.BLAU], ['1 €', 0.71, 0.42, H.ROT]]), gb = H.geldbeutel(o);
  const tu = H.ding(o, (B) => { B.geo('farbe', H.rund(0.56, 0.46, 0.025, 0.01), { p: [0, 0, 0], c: 0x8a5fe0 }); for (let i = 0; i < 9; i++) H.k3(B, 0.03, [-0.18 + (i % 3) * 0.18, -0.14 + Math.floor(i / 3) * 0.14, 0.026], 0xffe01e, [1, 1, 0.2]); });
  const tH = plan.an('steht vor') - 0.06, tN = plan.an('neues') - 0.06, tB = plan.an('Bruder'), t1 = plan.an('Ein Euro'), tM = plan.ende('Ein Euro', 1) + 0.12;
  return welt(o, cam, (t) => {
    const s = schnitte(cam, [
      [-9, [[S.ab, [TM + 0.35, 1.2, -0.4], [TM + 0.05, 1.0, -2.7], 46], [tH, [TM + 0.25, 1.15, -0.75], [TM + 0.04, 1.02, -2.7], 46]]],
      [tH, [[tH, [0.0, 1.15, 4.1], [-0.08, 0.92, 0], 46], [tN, [0.0, 1.1, 3.7], [-0.08, 0.92, 0], 46]]],
      [tN, [[tN, [0.18, 1.02, 2.35], [0.12, 0.84, 0.1], 46], [tM, [0.15, 1.0, 2.1], [0.12, 0.86, 0.1], 46]]],
      [tM, [[tM, [-0.04, 1.1, 3.6], [-0.08, 0.93, 0.1], 46], [S.bis, [-0.08, 1.06, 2.95], [-0.1, 0.94, 0.1], 46]]]], t, { wackeln: 0.005, schlag: 0.35 * stoss(t, tB, 0.5, 6) });
    const g = weich(tB - 0.2, tB + 0.15, t), ez = klemm((t - t1 + 0.04) / 0.2); sc.male([1, ez]); sc.g.position.set(0.27, TH + 0.21, 0.18); sc.g.rotation.set(-0.08, 0, 0.02 * Math.sin(t * 2) + 0.05 * stoss(t, t1 + 0.1, 0.4, 5)); tu.visible = s > 0 && g < 0.98; tu.position.set(0.27 + 0.55 * g, TH + 0.22 + 0.28 * g, 0.22 + 0.15 * g); tu.rotation.set(-0.08, 0, -0.9 * g); tu.scale.set(1 - 0.5 * g, 1, 1); o.scene.updateMatrixWorld(); O.weg();
    if (s === 0) { const q = weich(S.ab + 0.5, tH, t); P.da(TM, 0.12, HZ + 0.3).zeige({ haltung: 'steht', richtung: 0.05, hand: { l: h(P.R(misch(-0.52, -0.4, q), misch(1.7, 1.2, q)), 'faust', { ellbogen: 1 }), r: h(P.R(misch(0.52, 0.4, q), misch(1.7, 1.2, q)), 'faust', { ellbogen: -1 }) }, gesicht: q > 0.6 ? F.lieb : { augen: 'zu', brauen: 'hoch', mund: 'offen' }, sprechen: 0.9 * (1 - q), stoss: 0.15 * (1 - q) }, cam, t); E.weg(); return; }
    const cool = weich(t1 + 0.1, t1 + 0.35, t); E.da(-0.08, 0.16, -0.42).zeige({ haltung: 'steht', richtung: 0.08, schaut: s === 3 ? undefined : cam, kopfneig: 0.05 * Math.sin(t * 2.2), hand: { r: h(g < 0.95 && s > 0 && s < 3 && t > tB - 0.35 ? new V(0.04 + 0.5 * g, 0.94 + 0.2 * g, 0.24) : E.R(0.32, 0.92), 'faust', { ellbogen: -1 }), l: h(E.R(-0.32, 0.92), 'faust', { ellbogen: 1 }) }, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, stoss: 0.03 * Math.sin(t * 5) }, cam, t, s === 2 && t < tB + 0.2 ? 'r' : ''); void cool;
    gb.g.visible = false;
    if (s === 1) { const q = weich(tH, tN, t); P.da(misch(-0.72, -0.56, q), 0, 0.1).zeige({ haltung: 'geht', richtung: 0.45, laufphase: q * 0.6, gesicht: F.lieb, blick: [0.7, 0] }, cam, t); } else if (s === 3) { const u = weich(tM + 0.25, tM + 0.45, t); P.da(-0.5, 0, 0.3).zeige({ haltung: 'steht', richtung: misch(0.3, 0, u), schaut: u > 0.5 ? cam : sc.g.position, hand: { l: h(P.R(-0.42, 1.0), 'offen', { ellbogen: 1 }), r: h(P.R(0.42, 1.0), 'offen', { ellbogen: -1 }) }, gesicht: { augen: 'weit', brauen: 'hoch', mund: u > 0.5 ? 'schrei' : 'o' }, stoss: 0.14 * stoss(t, tM + 0.35, 0.5, 5) + 0.02 * Math.sin(t * 24) }, cam, t);
      const k = weich(tM + 0.7, tM + 1.0, t); const gx = misch(1.1, 0.3, k); gb.g.visible = true; gb.g.position.set(gx, 1.13 + 0.02 * Math.sin(t * 9), -0.3); gb.auf(weich(tM + 1.05, tM + 1.2, t)); O.da(gx + 0.24, 0, -0.62).zeige({ haltung: 'steht', richtung: -0.25, schaut: sc.g.position, hand: { l: h(new V(gx, 1.07 + 0.02 * Math.sin(t * 9), -0.26), 'faust', { ellbogen: 1 }), r: h(O.R(0.3, 0.86), 'faust') }, gesicht: F.schlau }, cam, t); } else P.weg();
  });
} });
export const teil3 = (plan) => [rennt, fuenfzig, alles, arm, plan2, bruder].map((f) => f(plan));
