// Folge "kugeln", Teil 2: Brack zieht, das Seil reisst; Nils pumpt; die Wette
import { Kamera } from './folge.js';
import * as H from './kugeln_hilfe.js';
import { V, THREE, NILS, BRACK, TAUCHER, KAI, SZ, GRUND, BP, klemm, weich, stoss, schnitte, licht, Figur, redet, Bau, newId, lerp } from './kugeln_hilfe.js';

// ---------- 4: Brack zieht, Seil singt, peng ----------
const zug = (plan) => ({ id: 'zug', ab: plan.an('Also zieht') - 0.1, bau(R, plan, S) {
  const h = new H.Hafen(R, { schiff: {}, schatten: 34 }), li = licht(h.o), cam = new Kamera(50), f = new Figur(BRACK, { licht: li }), st = new H.Strang(9, 0.12), ta = new H.Tau(0.1), tb = new H.Tau(0.09), gi = new H.Punkte(420, { art: 'gischt' }), tr = new H.Punkte(70), stb = new H.Punkte(60, { farbe: 0xb9c48a }); h.scene.add(f.g, st.g, ta.g, tb.g, gi.g, tr.g, stb.g);
  const tR = plan.an('Brack', 3), tS = plan.an('Das Seil') - 0.1, tD = plan.an('Und dann') - 0.06, tP = plan.an('peng') + 0.02, tB = plan.an('Das Schiff', 2) - 0.05, tU = plan.an('bewegt') + 0.1, RZ = [plan.an('knirscht') + 0.05, plan.an('knirscht') + 0.5, plan.an('Es singt'), plan.an('Es singt') + 0.42], ank = new V(4, -9.6, 22.6);
  const B = new Bau(h.W); B.kasten('farbe', [0.5, 0.95, 0.4], [0, 0.47, 0], { c: 0x4b5a66 }); B.kasten('farbe', [0.56, 0.08, 0.46], [0, 0.97, 0], { c: 0xc9973a }); for (let i = 0; i < 3; i++) B.rohr('glanz', 0.04, 0.04, 0.03, [-0.14 + i * 0.14, 1.02, 0.12], { c: [0xc8402c, 0x4f8a4a, 0xe8d8a0][i] }); const pult = B.fertig(), HB = new Bau(h.W); HB.stange('metall', 0.03, [0, 0, 0], [0, 0.62, 0], { c: 0xd8d8d8 }); HB.geo('glanz', new THREE.SphereGeometry(0.085, 16, 12), { p: [0, 0.66, 0], c: 0xc8402c }); const heb = HB.fertig(); heb.position.set(0, 0.96, 0); pult.add(heb); pult.position.set(-3.82, 1.73, -9.35); h.kran.g.add(pult);
  return { scene: h.scene, look: h.look, cam, zeige(t) {
    const s = t - tP, zieh = weich(tS - 1, tP, t), ab = s > 0;
    h.welle = { stark: 1, ringe: t > tD ? [{ x: 4, z: 46, r: 12 + 5 * Math.max(0, s), a: 0.45 * klemm(s * 3) * Math.exp(-Math.max(0, s) * 0.5), w: 2.4 }] : [] };
    const nick = ab ? 0.11 * Math.exp(-s * 0.55) * -Math.cos(s * 3.1) : -0.11 * zieh ** 2 - 0.004 * zieh * Math.sin(t * 37); h.kranLage(t, { nick, hub: ab ? 0.5 * Math.exp(-s * 0.7) * Math.sin(s * 4) : -0.3 * zieh });
    const i = schnitte(cam, [[S.ab, [[S.ab, [-1.7, 2.65, 33.5], [-0.15, 2.8, 37], 48], [tS, [-1.3, 2.7, 33.9], [-0.15, 2.85, 37], 46]]],
      [tS, [[tS, [5.5, 4.2, 25.4], [4.0, 4.5, 22.4], 44], [tD, [4.95, 4.55, 24.5], [4.0, 4.7, 22.4], 42]]],
      [tD, [[tD, [52, 4.5, 27], [4, 14.5, 34], 64], [tB, [49, 4.2, 26], [4, 14, 34], 64]], { wackeln: 0.006 }],
      [tB, [[tB, [-1.9, 3.2, 28.9], [-0.5, 3.05, 33.2], 50], [tU, [-1.5, 3.1, 29.3], [-0.5, 3.1, 33.2], 48]]],
      [tU, [[tU, [19, -8.2, 42], [6, -10.6, 24], 56], [S.bis, [16.5, -8.8, 39.5], [6, -11, 24], 54]], { boden: -99 }]], t, { wackeln: 0.006, schlag: i2(t, tP) });
    const k = h.kran, tip = k.pS.getWorldPosition(new V());
    // Seil: gespannt bis ins Wasser, danach zwei Enden
    const nah = i === 1; st.g.visible = nah; if (nah) { st.g.position.set(4, 4.6, 22.5); st.zeige(t, [0, 0, 0, 0, 0, 0].map((_, j) => (RZ[j] ? klemm((t - RZ[j]) / 0.16) : 0)), 0.012 * weich(tS, tD, t)); }
    if (!ab && !nah) { k.seil(ank, { haken: false, dick: 1.5 }); } else k.seil(null);
    if (ab) { const w = Math.exp(-s * 0.9), P = []; for (let j = 0; j <= 12; j++) { const u = j / 12, L = 26; P.push(new V(tip.x + Math.sin(u * 5 - s * 9) * 5 * u * w, tip.y - 0.8 - u * L * (1 - 0.55 * Math.sin(Math.min(s * 3, 3.14)) * w), tip.z + (u * 9 * Math.sin(s * 7 - u * 2.5) * w))); } ta.zeige(P); } else ta.zeige(null);
    if (ab) { const u = klemm((t - tU + 0.4) / 2.4), y = lerp(-1, -8.6, u), P = []; for (let j = 0; j <= 14; j++) { const q = j / 14; P.push(new V(4 + Math.sin(q * 7 + t) * (0.5 + 1.4 * u * q), lerp(-9.4, y, q) + 0.25 * Math.sin(q * 9) * u, 22.6 + Math.cos(q * 6 + t * 0.8) * (0.4 + 1.3 * u * q))); } tb.zeige(P); } else tb.zeige(null);
    // Gischt: Bug des Pontons taucht ein, nach dem Peng klatscht er hoch
    gi.zeige(t, (j, q, z) => { const T0 = j < 210 ? 0 : 0.5 + z[3] * 0.25, u = s - T0 - z[0] * 0.25; if (s < 0) { const a = ((t * 1.3 + z[0]) % 1); if (j > 120 || i !== 2) return; q.x = -3.5 + z[1] * 15; q.z = 32.3 - z[2] * 0.8; q.y = 0.2 + 1.3 * a * (1 - a); q.g = 0.5 + a; q.a = 0.7 * zieh * (1 - a); return; } if (u < 0 || u > 1.7 || i === 3) return; const v = 4 + z[2] * 6; q.x = -4 + z[1] * 16; q.y = v * u - 4.9 * u * u; if (q.y < 0) return; q.z = (j < 210 ? 32.2 : 60) + (j < 210 ? -1 : 1) * z[3] * 4 * u; q.g = 0.7 + 1.5 * u; q.a = 0.9 * (1 - u / 1.7); q.d = z[0] * 6; });
    tr.zeige(t, (j, q, z) => { if (!nah) return; const u = ((t * 2.2 + z[0]) % 1); q.x = 4 + (z[1] - 0.5) * 0.5 * (1 + 3 * u); q.z = 22.5 + (z[2] - 0.5) * 0.5 * (1 + 3 * u); q.y = 2.6 + z[3] * 4.5 - 1.6 * u * u; q.g = 0.025 + 0.03 * z[1]; q.a = (1 - u) * 0.9; });
    stb.zeige(t, (j, q, z) => { if (i !== 4) return; const u = ((t * 0.12 + z[0]) % 1); q.x = -4 + z[1] * 26; q.z = 29.5 + z[2] * 3; q.y = GRUND + 0.1 + u * 1.2; q.g = 1 + 1.6 * u; q.a = 0.13 * (1 - u); });
    // Brack
    const g = k.g; if (i === 0) { const z = weich(tR - 0.35, tR + 0.25, t); heb.rotation.set(0.5 - 1.15 * z, 0, 0.25 - 0.5 * z); heb.updateWorldMatrix(true, false); f.g.position.copy(g.localToWorld(new V(...BP))); f.zeige({ haltung: 'steht', beine: 'breit', schaut: z > 0.6 ? new V(2, 9, 25) : cam, neigung: -0.12 * z, gesicht: { augen: z > 0.5 ? 'wuetend' : 'halb', brauen: 'frech', mund: z > 0.5 ? 'zaehne' : 'grinsen' }, hand: { r: { ziel: heb.localToWorld(new V(0, 0.66, 0.05)), form: 'faust', vor: true } }, arme: { l: 'inhueften' }, stoss: 0.25 * stoss(t, tR, 0.5, 4) }, cam, t); }
    else if (i === 3) { const w = Math.sin(t * 5.2), rl = (x) => g.localToWorld(new V(x, 2.77, -13.2)); f.g.position.copy(g.localToWorld(new V(-4.5, 1.73 + 0.3, -12.75))); f.zeige({ haltung: 'faellt', beine: 'faellt', schaut: cam, dreh: 0.28 * w, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, sprechen: 0.9, hand: { l: { ziel: rl(-3.98), form: 'faust', vor: true }, r: { ziel: rl(-5.02), form: 'faust', vor: true } }, hutversatz: [0.3 + 0.1 * w, -0.05, 0.4 + 0.1 * w], nass: 1, kopfneig: -0.15 * w }, cam, t); }
    else { f.g.position.copy(g.localToWorld(new V(-1.4, 1.73, -12.6))); f.zeige({ haltung: ab ? 'faellt' : 'steht', dreh: ab ? 0.5 * Math.sin(s * 5) : 0, gesicht: 'schreck', nach: new V(4, 0, 0) }, cam, t); }
    h.schiff.zeige(t); h.zeige(t, cam, { fokus: i === 2 ? [10, 0, 40] : i === 4 ? [8, 0, 26] : i === 1 ? [3, 0, 20] : [1, 0, 37] });
  } };
} });
const i2 = (t, a) => (t < a ? 0 : Math.exp(-(t - a) * 5) * Math.sin((t - a) * 60) * 0.5);

// ---------- 5: Nils pumpt ----------
const pumpe = (plan, teil) => ({ id: 'pumpe' + teil, ab: teil === 1 ? plan.an('Jetzt') - 0.1 : plan.an('Million') - 0.3, bau(R, plan, S) {
  const h = new H.Hafen(R, { schiff: teil === 1 ? {} : null, grund: teil === 1, schatten: 30 }), li = licht(h.o), cam = new Kamera(46), n = new Figur(NILS, { licht: li }), d = new Figur(TAUCHER, { licht: licht(h.o, { unter: true }) }), { P, S: sl } = H.pumpwerk(h), sb = H.sack(h.W), sc = H.sack(h.W, { offen: false }), bl = new H.Punkte(90, { art: 'blase' }), F = new H.Kugeln(700, { r: 0.045, fein: 2, linie: 'ja' }); sb.position.set(2.75, KAI + 0.4, -3.0); sc.position.set(2.0, KAI + 0.4, -3.4); h.scene.add(n.g, d.g, sb, sc, bl.g, F.g);
  const tS = plan.an('Schlauch') - 0.1, tP = plan.an('Pumpe') - 0.1, tA = plan.an('an', 1) + 0, tT = plan.an('tausend'), tM = plan.an('Million');
  return { scene: h.scene, look: h.look, cam, zeige(t) {
    const an = teil === 2 ? 1 : weich(tA - 0.12, tA + 0.08, t), i = teil === 2 ? schnitte(cam, [[S.ab, [[S.ab, [0.9, 2.95, 0.6], [0.92, 2.9, -1.7], 44], [S.bis, [0.86, 2.95, 0.3], [0.87, 2.85, -1.7], 44]]]], t) + 3 : schnitte(cam, [[S.ab, [[S.ab, [0.6, 2.75, 2.5], [0.02, 2.68, -1.8], 46], [tS, [0.2, 2.8, 2.0], [-0.15, 2.74, -1.8], 46]]],
      [tS, [[tS, [5.4, -7.3, 31.2], [1.1, -8.6, 26], 48], [tP, [4.2, -7.5, 30.2], [1.0, -8.55, 26], 46]], { boden: -99 }],
      [tP, [[tP, [0.1, 2.85, 1.2], [0.22, 2.68, -1.7], 48], [tA + 0.3, [0.5, 2.8, 1.1], [0.62, 2.66, -1.6], 48], [S.bis, [1.6, 2.7, 1.9], [1.35, 2.5, -1.4], 50]]]], t);
    h.welle = { stark: 0.9 }; h.kranLage(t); h.kran.seil(null);
    const rt = an * 0.012; P.g.position.set(1.2 + rt * Math.sin(t * 71), KAI + rt * Math.sin(t * 83), -1.9); P.zeige(t, an); P.g.updateMatrixWorld(true); P.schuett(t, an); sl.zeige(sl.P, t, { kopf: teil === 2 ? 1e9 : (t - tA - 0.1) * 9, tempo: 9, dicht: 0.14 });
    P.zahl(teil === 2 ? H.zahl(Math.min(1e6, 1000 * 1000 ** weich(S.ab - 0.2, tM + 0.12, t))) : H.zahl(t < tA + 0.15 ? 0 : 1000 * weich(tA + 0.15, tT - 0.02, t)));
    F.zeige(t, (k, q, z) => { if (teil === 1) { if (k > 90 || i !== 2 || t < tA) { q.s = 0; return; } } const u = ((t * (1.3 + z[1] * 0.4) + z[0]) % 1); if (teil === 2 && k > 260) { q.s = 0; return; } const a = z[2] * 6.28; q.x = 1.7 + Math.cos(a) * (0.15 + u * (0.5 + z[3])); q.z = -1.9 + Math.sin(a) * (0.15 + u * (0.5 + z[3])); if (q.z > -1.55 && q.x < 1.4) q.z = -1.9 - (q.z + 1.9); q.y = KAI + 1.6 + 2.2 * u - 3.9 * u * u * (0.7 + z[3] * 0.5); if (q.y < KAI + 0.05) q.s = 0; });
    const gr = P.griff.getWorldPosition(new V()); n.g.position.set(-0.52, KAI, -1.72);
    if (i === 0) { const br = weich(tS - 0.75, tS - 0.5, t) * (1 - weich(tS - 0.15, tS, t)); n.zeige({ haltung: 'steht', schaut: cam, gesicht: { augen: 'offen', brauen: 'frech', mund: 'laecheln' }, hand: { l: { ziel: [-0.48, 0.66], form: 'faust' }, r: { ziel: [0.5 - 0.33 * br, 0.72 + 0.72 * br], form: br > 0.3 ? 'finger' : 'faust', zeig: 2.2, vor: true } }, kopfneig: 0.05 * Math.sin(t * 2.4), stoss: 0.12 * stoss(t, S.ab + 0.15, 0.5, 3) }, cam, t); }
    else if (i >= 2) n.zeige({ haltung: 'steht', schaut: i === 3 ? cam : an > 0.5 ? new V(1, 2.8, -1.5) : gr, gesicht: i === 3 ? { augen: 'weit', brauen: 'hoch', mund: 'grinsen' } : { augen: 'offen', brauen: an > 0.5 ? 'hoch' : 'frech', mund: an > 0.5 ? 'grinsen' : 'laecheln' }, hand: { r: { ziel: gr, form: 'faust', vor: true } }, stoss: 0.06 * an * Math.sin(t * 40) }, cam, t);
    if (i === 1) { const s = weich(tS, tS + 0.7, t), e = new V(0.55, -8.2 - 0.5 * s, 24.4); d.g.position.set(1.75, -9.55 + 0.12 * Math.sin(t * 2.2), 26.6); d.zeige({ haltung: 'schwebt', schaut: e, neigung: -0.25, gesicht: { augen: 'offen', brauen: 'streng', mund: 'zu' }, hand: { l: { ziel: sl.C.getPointAt(0.965), form: 'faust', vor: true }, r: { ziel: sl.C.getPointAt(0.935), form: 'faust', vor: true } }, hut: { art: H.MASKE } }, cam, t); } else d.g.position.set(0, -50, 0); d.g.visible = i === 1; n.g.visible = i !== 1;
    bl.zeige(t, (k, q, z) => { if (i !== 1 || k > 50) return; const u = ((t * 0.55 + z[0]) % 1); q.x = 2.1 + (z[1] - 0.5) * (0.2 + u * 1.2); q.y = -8.0 + u * 5; q.z = 26.6 + (z[2] - 0.5) * 0.5; q.g = 0.06 + 0.2 * u * z[3]; q.a = 0.9 * (1 - u); });
    if (h.schiff) h.schiff.zeige(t); h.zeige(t, cam, { fokus: i === 1 ? [1, 0, 27] : [0.5, 0, -1.5] });
  } };
} });
// Laderaum von innen: die Kuegelchen sammeln sich unter der Decke
const raum = (plan) => ({ id: 'raum', ab: plan.an('Kügelchen', 2) + 0.12, bau(R, plan, S) {
  const h = new H.Hafen(R, { schiff: { schnitt: true }, kran: false, stadt: false }), cam = new Kamera(54), F = new H.Fuellung(h.schiff), sl = new H.Schlauch(0.15), L = new THREE.PointLight(0xe8fff4, 7, 26, 1.3); h.scene.add(sl.g, L);
  return { scene: h.scene, look: h.look, cam, zeige(t) {
    const g = h.schiff.g; h.schiff.lage([0, GRUND, SZ], { roll: 0.0, kipp: 0.0 }); const w = (x, y, z) => g.localToWorld(new V(x, y, z)); schnitte(cam, [[S.ab, [[S.ab, [-1.6, -13.9, 28.2], [0.9, -11.3, 23], 60], [S.bis, [-0.4, -13.6, 27.2], [1.2, -11.1, 23], 58]], { boden: -99 }]], t); L.position.set(1, -13, 27);
    sl.zeige([w(0.9, 9.5, 0.6), w(0.7, 7.6, 0.1), w(0.5, 5.6, -0.5), w(...H.MUND)], t, { tempo: 8, dicht: 0.15 }); F.zeige(t, 0.05 + 0.2 * (t - S.ab) / (S.bis - S.ab), 0.045); h.schiff.zeige(t); h.zeige(t, cam, { fokus: [1, 0, 24] });
  } };
} });
// ---------- 6: Brack gaehnt und wettet seine Muetze ----------
const wette = (plan) => ({ id: 'wette', ab: plan.an('Brack gähnt') - 0.08, bau(R, plan, S) {
  const h = new H.Hafen(R, { grund: false, schatten: 30 }), li = licht(h.o), cam = new Kamera(46), f = new Figur(BRACK, { licht: li }), n = new Figur(NILS, { licht: li }); H.pumpwerk(h, { tief: false }); h.scene.add(f.g, n.g); const tW = plan.an('Wenn') - 0.08, tH = plan.an('hochkommt'), tF = plan.an('fresse'), tM = plan.an('Mütze');
  return { scene: h.scene, look: h.look, cam, zeige(t) {
    h.welle = { stark: 0.9 }; h.kranLage(t); h.kran.seil(null); const i = schnitte(cam, [[S.ab, [[S.ab, [0.6, 3.3, 39.3], [1.3, 2.75, 34.2], 46], [tW, [0.8, 3.2, 38.8], [1.3, 2.8, 34.2], 46]]], [tW, [[tW, [1.0, 3.2, 37.5], [1.4, 3.35, 34.2], 44], [tF, [1.15, 3.2, 37.15], [1.4, 3.38, 34.2], 44], [S.bis, [1.25, 3.2, 36.75], [1.4, 3.42, 34.2], 44]]]], t);
    f.g.position.copy(h.kran.g.localToWorld(new V(-2.6, 1.73, -11.8))); n.g.position.set(-0.52, KAI, -1.72); n.zeige({ haltung: 'inhueften', schaut: cam }, cam, t); const gae = weich(S.ab, S.ab + 0.3, t) * (1 - weich(tW - 0.22, tW, t)), he = weich(tM - 0.22, tM + 0.05, t);
    if (i === 0) f.zeige({ haltung: 'steht', schaut: cam, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'o' }, sprechen: 0.2 + 0.8 * gae, kopfneig: -0.2 * gae, hand: { l: { ziel: [-0.4 - 0.25 * gae, 1.0 + 0.85 * gae], form: 'faust', vor: false }, r: { ziel: [0.5 - 0.25 * gae, 0.8 + 0.38 * gae], form: 'offen', vor: true } }, stoss: 0.25 * gae }, cam, t);
    else f.zeige({ haltung: 'steht', schaut: cam, gesicht: { augen: t > tF ? 'weit' : 'halb', brauen: 'frech', mund: 'grinsen' }, sprechen: redet(plan, t, tW, tM + 0.5), kopfneig: 0.07 * Math.sin(t * 4), stoss: 0.2 * stoss(t, tF, 0.5, 3), hutversatz: [0.05 * he, -0.55 * he, 0.1 * he + 0.04 * he * Math.sin(t * 14)], hand: { l: { ziel: [-0.5, 0.75], form: 'faust' }, r: { ziel: [0.52 + 0.02 * he, lerp(0.95 + 0.2 * weich(tH - 0.15, tH, t), 1.98, he)], form: he > 0.5 ? 'faust' : 'finger', zeig: 1.2, vor: true } } }, cam, t);
    h.zeige(t, cam, { fokus: [1, 0, 34] });
  } };
} });
export const teil2 = (plan) => [zug(plan), pumpe(plan, 1), raum(plan), pumpe(plan, 2), wette(plan)];
