// Folge "popcorn", Teil 1: der Riesen-Eimer (1, 2), eine Minute vorher an der Theke (3 bis 8)
import * as H from './popcorn_hilfe.js';
import { V, THREE, BEN, CHEF, LICHT, BP, BT, CP, CT, SX, SZ, klemm, weich, stoss, misch, effekt, schnitte, Figur, Kamera, redet, umarmt } from './popcorn_hilfe.js';

// ---------- 1, 2: Ben unter dem Eimer ----------
const eimer = (plan) => ({ id: 'eimer', ab: 0, bau(R, plan, S) {
  const o = H.foyer(R), cam = new Kamera(46), L = new H.Leute(o, 'vor'), ben = new Figur(BEN, { licht: LICHT }), chef = new Figur(CHEF, { licht: LICHT }), e = new H.Eimer(o.W); o.scene.add(ben.g, chef.g, e.g);
  const tS = plan.an('schleppt er einen') - 0.1, tA = plan.an('der größer ist') - 0.18, tR = plan.ende('größer ist als') - 0.05, TE = S.bis;
  const ort = (t) => { const u = klemm(t / tS); return [BP[0] + 0.2 * Math.sin(t * 2.6), 0, 3.5 + 1.2 * u]; }, kipp = (t) => 0.13 * Math.sin(t * 2.6 + 0.9) + 0.03 * Math.sin(t * 7), EY = 1.88;
  const quelle = (t) => { if (t < tS) { const p = ort(t), a = -kipp(t), h = e.h + 0.1; return [p[0] + Math.sin(-a) * -h * 1 + (a > 0 ? 0.55 : -0.55), EY + h, p[2] + 0.35 * Math.sin(t * 9)]; } return [BP[0], e.h + 0.35, BP[1]]; };
  const r1 = new H.Riesel(o.W, quelle, { n: 64, takt: 2.0, streu: 0.34, r: 0.05, t1: tA + 0.5 }), st = effekt.staub({ ort: [BP[0], 0.06, BP[1] + 0.3], t0: tA, n: 18, groesse: 0.9 }), pl = new H.Riesel(o.W, () => [BP[0], e.h + 0.4, BP[1]], { n: 46, takt: 400, streu: 0.5, r: 0.055, v: [0, 2.4, 0.5], seed: 12 }); o.scene.add(r1.g, st.g, pl.g); pl.q.forEach((k) => { k.f = (tA % 400) / 400; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const p = ort(t), i = schnitte(cam, [
      [0, [[0, [p[0] * 0.3 + BP[0] * 0.7 + 0.5, 1.62, 8.5], [p[0] * 0.4 + BP[0] * 0.6, 1.82, 3.5], 46], [tS, [BP[0] + 0.2, 1.66, 9.35], [BP[0], 1.82, 4.7], 46]]],
      [tS, [[tS, [BP[0] + 1.7, 0.42, 9.0], [BP[0] + 0.25, 0.92, BP[1]], 48], [TE, [BP[0] + 1.35, 0.72, 8.5], [BP[0] + 0.42, 1.12, BP[1]], 48]], { schlag: 1.1 * stoss(t, tA, 0.5, 8) }]], t);
    if (i === 0) {
      const a = kipp(t); e.g.position.set(p[0], EY + 0.02 * Math.sin(t * 10.4), p[2]); e.g.rotation.set(0.05 * Math.sin(t * 3.1), 0, a); e.g.updateMatrixWorld(true); ben.g.position.set(p[0] - 0.05 * Math.sin(t * 2.6), 0, p[2]);
      ben.zeige({ haltung: 'steht', beine: 'geht', richtung: 0.25 * Math.cos(t * 2.6), laufphase: t * 1.15, hand: { l: { ziel: e.ort(-0.36, -0.02, 0), form: 'offen', zeig: 1.9, vor: true }, r: { ziel: e.ort(0.36, -0.02, 0), form: 'offen', zeig: 1.25, vor: true } }, schaut: cam, blick: [0.3 * Math.sin(t * 2.2), t % 1.9 < 0.7 ? -0.9 : 0.1], gesicht: { augen: 'weit', brauen: 'hoch', mund: 'zaehne' }, schweiss: 0.9, neigung: -0.05 * Math.sin(t * 2.6), kopfneig: 0.08 * Math.sin(t * 2.6 + 0.6), stoss: -0.05 + 0.03 * Math.sin(t * 10.4), roetung: 0.5 }, cam, t);
    } else {
      const ab = weich(tA - 0.16, tA, t), y = 0.34 * (1 - ab), w = t < tA ? 0.05 * Math.sin(t * 8) : 0; e.g.position.set(BP[0], y, BP[1]); e.g.rotation.set(0, 0, w); e.federt(t > tA ? Math.exp(-(t - tA) * 6) * Math.cos((t - tA) * 26) : 0);
      const raus = weich(tR - 0.35, tR + 0.1, t); ben.g.position.set(BP[0] + misch(0, 0.98, raus), 0, BP[1] - 0.42 + 0.1 * raus); const hl = umarmt(e, cam, 0.62);
      ben.zeige(raus < 0.02 ? { haltung: 'steht', beine: 'geht', laufphase: t * 1.1, hand: umarmt(e, cam, 0.35), schaut: cam, gesicht: 'panik' } : { haltung: 'steht', hand: { l: hl.r }, arme: { r: t > tR + 0.5 ? 'haeltauf' : 'haengt' }, schaut: t > tR + 0.25 && t < tR + 0.95 ? e.ort(0, e.h + 0.5, 0) : cam, gesicht: { augen: t > tR + 0.95 ? 'muede' : 'weit', brauen: t > tR + 0.95 ? 'traurig' : 'hoch', mund: t > tR + 0.95 ? 'wellig' : 'o' }, schweiss: 0.6, kopfneig: 0.05 * Math.sin(t * 3), blick: t > tR + 0.25 && t < tR + 0.95 ? [-0.5, -0.9] : [0, 0], vorne: t > tR + 0.5 ? undefined : undefined }, cam, t);
    }
    e.g.updateMatrixWorld(true); chef.g.position.set(...CP); chef.zeige({ haltung: 'winkt', schaut: ben.g, gesicht: { augen: 'strahlend', mund: 'grinsen' } }, cam, t);
    L.zeige(cam, t, { fn: (k, q) => ({ sichtbar: k !== 1, schaut: ben.g, gesicht: { augen: k % 2 ? 'weit' : 'offen', brauen: 'hoch', mund: k % 2 ? 'o' : 'klein' } }) }); r1.zeige(t); pl.zeige(t); st.zeige(t, cam); o.zeige(t);
  } };
} });

// ---------- 3 bis 8: an der Theke ----------
const theke = (plan) => ({ id: 'theke', ab: plan.an('Dabei war alles') - 0.12, bau(R, plan, S) {
  const o = H.foyer(R), cam = new Kamera(46), L = new H.Leute(o, 'vor'), ben = new Figur(BEN, { licht: LICHT }), chef = new Figur(CHEF, { licht: LICHT }), hd = new H.IchHaende({ licht: LICHT }), M = o.S[1], n5 = H.schein(), m2 = H.muenze(o.W, '2'), sf = H.schaufel(o.W); o.scene.add(ben.g, chef.g, hd.g, n5, m2, sf); n5.rotation.x = -Math.PI / 2;
  const t0 = S.ab, tK = plan.an('Klein kostet drei'), tG = plan.an('Groß kostet sieben'), tT = plan.an('Viel zu teuer') - 0.1, tD = plan.an('Da schiebt der') - 0.1, tZu = plan.ende('Schild dazu'), tM = plan.an('Mittel. Sechs Euro') - 0.1, t6 = plan.an('Sechs Euro fünfzig'), tW = plan.an('Was? Nur fünfzig') - 0.12, tR = plan.an('für den Riesen'), tZ = plan.an('Zack! Sieben') - 0.12, tX = plan.an('Sieben Euro weg'), tWeg = plan.ende('Sieben Euro weg') - 0.28, TE = S.bis;
  const st = effekt.staub({ ort: [-1.4, CT + 0.02, -0.28], t0: tZ + 0.14, n: 10, groesse: 0.35, dauer: 0.5 }), gl = effekt.glanz({ ort: [SX[2] + 0.24, CT + 0.5, SZ + 0.12], t0: tR + 0.1, dauer: 0.7, groesse: 0.4 }); o.scene.add(st.g, gl.g);
  const GX = [-1.5, -1.22];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [-0.9, 1.9, 7.2], [-0.5, 1.5, -0.3], 50], [tK, [-0.55, 1.76, 6.5], [-0.4, 1.42, -0.3], 49], [tT, [-0.25, 1.62, 6.0], [-0.3, 1.34, -0.3], 48]]],
      [tT, [[tT, [0.35, 2.3, -0.75], [BT[0] - 0.1, 1.2, BT[1]], 46], [tD, [0.1, 2.2, -0.65], [BT[0] - 0.05, 1.2, BT[1]], 46]]],
      [tD, [[tD, [-1.0, 1.72, 2.7], [0.02, 1.38, -0.7], 46], [tM, [-0.45, 1.68, 2.3], [0.05, 1.32, -0.7], 46]]],
      [tM, [[tM, [0.5, 1.42, 5.1], [0, 1.28, SZ], 47], [tW, [0.05, 1.34, 4.5], [0, 1.22, SZ], 47]]],
      [tW, [[tW, [0.9, 1.42, 1.85], [BT[0] + 0.15, 1.36, BT[1]], 44], [tZ, [0.35, 1.42, 1.5], [BT[0] + 0.15, 1.38, BT[1]], 44]]],
      [tZ, [[tZ, [-1.62, 1.95, 1.05], [-1.3, 0.96, -0.45], 50], [TE, [-1.45, 2.05, 1.2], [-1.24, 1.02, -0.55], 50]], { schlag: 0.8 * stoss(t, tZ + 0.14, 0.3, 9) }]], t);
    const nah = i === 5;
    // Schilder: das mittlere kommt erst jetzt
    const heb = weich(tD + 0.05, tD + 0.5, t), sch = weich(tD + 0.55, tZu + 0.1, t); M.g.visible = t > tD; M.g.position.set(0, CT + misch(0.5 * (1 - heb) * -1 + 0.22, 0, weich(tD + 0.35, tD + 0.6, t)), misch(-0.62, SZ, sch)); M.g.rotation.y = 0; const hu = (a) => (t > a ? Math.exp(-(t - a) * 4) * Math.abs(Math.cos((t - a) * 9)) : 0);
    o.S[0].huepf(t < tT ? hu(tK) : 0); o.S[1].huepf(i === 3 ? hu(tM + 0.1) * 0.5 + hu(t6) : 0); o.S[2].huepf(t < tT ? hu(tG) : i === 4 ? hu(tR) : 0); M.g.updateMatrixWorld(true);
    // Ben
    ben.g.position.set(BT[0], 0, BT[1]); const sg = redet(plan, t, tW, plan.ende('für den Riesen')), ab = i === 1;
    const wo = t < tG - 0.15 ? SX[0] : SX[2], blickS = new V(t < tK - 0.2 ? CP[0] : wo, 1.2, SZ);
    ben.zeige({ sichtbar: !nah, haltung: 'steht', richtung: 0.5, schaut: i === 0 ? blickS : ab ? (t < tT + 0.55 ? new V(SX[2], 1.1, SZ) : cam) : i === 4 ? (t < tR - 0.3 ? new V(SX[1], 1.15, SZ) : t < tR + 0.45 ? new V(SX[2], 1.15, SZ) : cam) : new V(0, 1.15, SZ),
      ...(i === 0 ? { arme: { l: 'inhueften', r: 'denkt' } } : ab ? { arme: { l: 'inhueften' }, hand: { [cam.position.x > BT[0] ? 'r' : 'l']: [0.46 + 0.14 * Math.sin(t * 15), 1.2] }, handform: 'offen' } : i === 4 ? { ...(t < tR ? { arme: { l: 'haengt' }, hand: { r: { ziel: [0.5, 1.26 + 0.02 * Math.sin(t * 9)], form: 'finger', zeig: 0.35 } } } : { arme: 'haeltauf' }) } : { arme: { l: 'inhueften', r: 'locker' } }),
      gesicht: i === 0 ? { augen: 'offen', brauen: 'normal', mund: 'laecheln' } : ab ? { augen: 'halb', brauen: 'skeptisch', mund: 'schief' } : i === 2 ? { augen: 'offen', brauen: 'skeptisch', mund: 'klein' } : t < tR ? { augen: 'weit', brauen: 'hoch', mund: 'o' } : { augen: 'strahlend', brauen: 'hoch', mund: 'offen' }, sprechen: i === 4 ? sg : 0, kopfneig: ab ? 0.11 * Math.sin(t * 11) : 0.05 * Math.sin(t * 2.3), stoss: i === 4 ? 0.3 * stoss(t, tW + 0.1, 0.5, 3) + 0.2 * stoss(t, tR, 0.5, 3) : 0, vorne: undefined }, cam, t);
    // Chef: haelt das Schild, schiebt es vor; spaeter zieht er das Geld weg
    const zieh = weich(tX + 0.05, tWeg + 0.3, t), da = weich(tX - 0.3, tX + 0.05, t), sfz = misch(-1.0, misch(-0.46, -1.05, zieh), da), haelt = t > tD && t < tZu + 0.22; sf.visible = nah; sf.position.set(-1.33, CT + 0.005 + 0.25 * (1 - da), sfz); sf.rotation.set(0.1 * (1 - da), Math.PI, 0); sf.updateMatrixWorld(true);
    const gri = [-1, 1].map((s) => M.g.localToWorld(new V(s * 0.345, 0.34, 0)));
    chef.g.position.set(CP[0] - (nah ? 1.15 : 0), CP[1], CP[2]);
    chef.zeige({ sichtbar: !ab, bodenschatten: false, haltung: 'steht', ...(haelt ? { hand: { l: { ziel: gri[0], vor: true, form: 'faust' }, r: { ziel: gri[1], vor: true, form: 'faust' } } } : nah ? { arme: { r: 'aufbauch' }, hand: { l: { ziel: sf.localToWorld(new V(0, 0.1, 0.44)), vor: true, form: 'faust' } } } : i === 3 || i === 4 ? { haltung: 'verschraenkt' } : { haelt: { r: H.schaufelHand(1) }, arme: { l: 'inhueften' }, hand: { r: [0.5, 1.12] } }),
      schaut: i === 2 ? (t < tD + 0.9 ? new V(0, 1.1, 0.4) : cam) : i === 3 ? cam : nah ? new V(-1.33, 0.9, -0.2) : ben.g, gesicht: i === 2 || i === 3 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : nah ? { augen: t > tX ? 'strahlend' : 'weit', brauen: 'hoch', mund: 'grinsen' } : { augen: 'halb', brauen: 'normal', mund: 'laecheln' }, kopfneig: 0.06 * Math.sin(t * 2.1), stoss: 0.02 * Math.sin(t * 3) }, cam, t);
    // Zack: Bens Hand knallt den Fuenfer und die Zwei auf die Theke
    hd.g.visible = nah; const tl = tZ + 0.14, run = weich(tZ - 0.02, tl, t), rw = weich(tl + 0.32, tl + 0.62, t); n5.visible = m2.visible = nah; const mit = Math.min(0, sfz + 0.18 - -0.28) * (da > 0.95 ? 1 : 0), hp = new V(-1.4, CT + 0.05 + 0.5 * (1 - run) + 0.2 * rw, -0.24 + 0.45 * (1 - run) + 0.8 * rw);
    n5.position.set(GX[0] + 0.05, CT + 0.008 + (1 - run) * 0.45, -0.3 + 0.4 * (1 - run) + mit); n5.rotation.z = 0.12; m2.position.set(GX[1], CT + 0.004 + (1 - run) * 0.45, -0.22 + 0.4 * (1 - run) + mit); if (nah) hd.zeige(rw < 1 ? { l: { ziel: hp, form: 'offen', zeig: 1.35, von: [-0.95, -1.25] } } : {}, cam, t);
    L.zeige(cam, t, { schlange: !nah, fn: (k, q) => i === 1 || i === 4 ? { schaut: k === 0 ? cam : undefined } : {} }); st.zeige(t, cam); gl.zeige(t, cam); o.zeige(t);
  } };
} });
export const teil1 = (plan) => [eimer(plan), theke(plan)];
