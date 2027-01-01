// Folge "saft", Teil 1: der Klau, der Trick, der Keks
import { Kamera } from './folge.js';
import { effekt } from './effekte.js';
import { redet } from './figur.js';
import * as H from './saft_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, AmTisch, Figur, BEN, MIA, GB, GM, MY, KT, KW, DUENN, DICK, VD, HV, F, schnitte, licht } from './saft_hilfe.js';
const FZ = -0.56, HD = HV(DUENN, VD / 2), HK = HV(DICK, VD); // Figuren hinter dem Tisch; Fuellhoehen
const h = (ziel, form = 'offen', o = {}) => ({ ziel, vor: true, form, ...o });
// Glas mit einer Hand seitlich gefasst: s = Bildseite der Hand am Glas
const fass = (g, s, y = 0.55) => h(g.ort(s * 1.05, y, 0.5), 'faust');

// ---------- 1: geklaut ----------
const klau = (plan) => ({ id: 'klau', ab: 0, ueber: (x, t) => H.haken(x, t, ['SIE MERKT', 'ES NICHT!'], [0, 1.9], 175), bau(R, plan, S) {
  const o = H.kueche(R), li = licht(), cam = new Kamera(46), b = new AmTisch(BEN, { groesse: GB, licht: li }).dazu(o), m = new AmTisch(MIA, { groesse: GM, licht: li }).dazu(o), dick = H.glas(o, DICK, 0xff8f1a, true), du = H.glas(o, DUENN), herz = H.funkeln(9, 0.25); o.add(herz.g);
  const tT = plan.an('Jeden') - 0.06, tU = plan.an('Und Mia') - 0.06, tD = plan.an('Danke'), KX = 1.6, KZ = KW + 0.655;
  // Kalender am Kuehlschrank: jeden Tag ein Saftglas mehr
  const kal = H.malflaeche(0.5, 0.56, (c, w, hh, u) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, hh); c.fillStyle = '#e8323c'; c.fillRect(0, 0, w, hh * 0.19); H.schreibe(c, 'MIAS SAFT', w / 2, hh * 0.1, hh * 0.12, { f: '#fff' }); const T = ['MO', 'DI', 'MI', 'DO', 'FR', 'SA', 'SO', 'MO', 'DI']; T.forEach((s, i) => { const x = (i % 3 + 0.5) * w / 3, y = hh * (0.19 + 0.27 * (Math.floor(i / 3) + 0.5)); c.strokeStyle = '#1c1320'; c.lineWidth = w * 0.008; c.strokeRect(x - w / 6, y - hh * 0.135, w / 3, hh * 0.27); H.schreibe(c, s, x - w * 0.1, y - hh * 0.09, hh * 0.055, { f: '#1c1320' }); const q = klemm(u - i); if (q > 0) { c.strokeStyle = '#e8323c'; c.lineWidth = w * 0.035; c.lineCap = 'round'; const l = (x0, y0, x1, y1, k) => { if (k <= 0) return; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); c.stroke(); }, e = w * 0.085; l(x - e, y - e * 0.7, x + e, y + e * 1.3, Math.min(1, q * 2)); l(x + e, y - e * 0.7, x - e, y + e * 1.3, q * 2 - 1); } }); }, { px: 1300, leucht: 0.12 }); kal.position.set(KX, 1.5, KZ); o.add(kal);
  const tag0 = 6, pos = (i, q) => { const x = ((i % 3) + 0.5) / 3 - 0.5, y = 0.5 - (0.19 + 0.27 * (Math.floor(i / 3) + 0.5)), e = 0.085 * 0.5, k = q < 0.5 ? [-e + 4 * e * q, e * 0.7 - 4 * e * q] : [e - 4 * e * (q - 0.5), e * 0.7 - 4 * e * (q - 0.5)]; return new V(KX + x * 0.5 + k[0], 1.5 + y * 0.56 + k[1], KZ + 0.02); };
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[0, [0.05, 1.3, 1.85], [0.0, 0.97, -0.5], 46], [tT, [0.0, 1.22, 1.5], [-0.01, 0.95, -0.5], 46]]],
      [tT, [[tT, [1.28, 1.52, 0.35], [1.5, 1.44, KZ], 46], [tU, [1.36, 1.5, 0.1], [1.52, 1.45, KZ], 46]]],
      [tU, [[tU, [-0.5, 0.95, 0.95], [-0.24, 0.84, -0.5], 46], [tD, [-0.42, 0.93, 0.72], [-0.25, 0.84, -0.5], 46], [S.bis, [-0.36, 0.95, 0.6], [-0.26, 0.86, -0.5], 46]]]], t);
    kal.visible = s === 1; dick.g.visible = du.g.visible = s !== 1; herz.g.visible = false;
    if (s === 1) { // Haken im Kalender
      const u = klemm((t - tT - 0.05) / 0.62), q = u * 2; kal.userData.male(Math.round((tag0 + q) * 40) / 40); const i = tag0 + Math.min(1, Math.floor(q)), p = pos(i, q - Math.min(1, Math.floor(q))); b.g.position.set(1.16, 0, KZ + 0.34); m.weg(); b.zeige({ haltung: 'steht', richtung: 0.55, schaut: t > tT + 0.45 ? cam : p, hand: { r: h(p.clone().add(new V(-0.03, -0.03, 0.03)), 'faust'), l: [-0.24, 0.72] }, haelt: { r: { was: 'stift', farbe: '#e8323c', winkel: -0.6 } }, gesicht: F.frech, stoss: 0.07 * Math.sin(t * 15) }, cam, t, ''); return; }
    const zieh = weich(-0.35, 0.95, t), gr = weich(0.95, 1.2, t), gib = weich(1.2, 1.95, t), d = s === 0;
    dick.g.position.set(d ? misch(-0.2, 0.3, zieh) : 0.34, KT, 0.02); dick.saft(HK); const umarm = weich(tU - 0.2, tU + 0.3, t);
    du.g.position.set(d ? misch(0.0, -0.27, gib) : -0.165, KT + (d ? 0 : 0.012 * Math.abs(Math.sin(t * 7)) * weich(tD, tD + 0.2, t)), d ? misch(-0.12, -0.05, gib) : -0.14); du.g.rotation.z = d ? 0.05 * Math.sin(Math.PI * gib) : 0.05 * Math.sin(t * 7) * weich(tD, tD + 0.2, t); du.saft(HD); o.scene.updateMatrixWorld();
    b.g.position.set(0.3, 0, FZ); m.g.position.set(d ? -0.3 : -0.35, MY, FZ + 0.02);
    const lh = fass(dick, -1).ziel.clone().lerp(fass(du, 1).ziel, gr).lerp(new V(0.1, 0.78, -0.2), weich(1.95, 2.3, t));
    if (d) b.zeige({ haltung: 'steht', richtung: -0.25, schaut: t < 1.0 ? cam : m.g, hand: { l: h(lh, 'faust'), r: h(dick.ort(1.05, 0.55, 0.5).lerp(new V(0.62, 0.8, -0.2), 1 - weich(0.55, 0.95, t)), 'faust') }, gesicht: F.frech, neigung: -0.1 * (1 - zieh) - 0.06 * gib, stoss: 0.05 * Math.sin(t * 11), kopfneig: 0.06 * Math.sin(t * 4) }, cam, t, 'lr');
    else b.zeige({ haltung: 'steht', richtung: -0.3, blick: [-1, 0.1], hand: { l: h(dick.ort(-1.05, 0.5, 0.5), 'faust'), r: h(dick.ort(1.05, 0.5, 0.5), 'faust') }, gesicht: F.frech, nick: 0.1 }, cam, t, 'lr');
    const ver = weich(1.25, 1.75, t);
    m.zeige({ haltung: 'steht', richtung: d ? 0.25 : 0.1, schaut: d ? (t < 1.2 ? dick.g : du.ort(0, 0.9)) : t > tD - 0.1 ? cam : du.ort(0, 0.9), hand: d ? { l: h([-0.17, 0.5 + 0.04 * ver]), r: h(new V(misch(-0.16, -0.19, zieh), KT + 0.1 + 0.12 * ver, 0.02)) } : { l: h(du.ort(-1.1, 0.36, 0.4), 'faust'), r: h(du.ort(1.25, 0.5, 0), 'faust') },
      gesicht: d ? (t < 1.3 ? F.staunt : F.froh) : { ...F.froh, mund: 'grinsen' }, roetung: d ? 0 : 0.6, kopfneig: d ? 0 : 0.16 * umarm, stoss: d ? 0.1 * stoss(t, 1.5, 0.5, 4) : 0.06 * Math.sin(t * 14), sprechen: redet(plan, t, tD - 0.02, plan.ende('Danke')) }, cam, t, d ? 'lr' : 'l');
    if (!d) { herz.g.visible = true; herz.g.position.set(-0.3, 0.76, -0.2); herz.zeige(weich(tD - 0.3, tD, t), t, cam); }
  } };
} });

// ---------- 2: der Trick ----------
const trick = (plan) => ({ id: 'trick', ab: plan.an('Sein Trick') - 0.1, bau(R, plan, S) {
  const o = H.kueche(R), li = licht(), cam = new Kamera(44), b = new AmTisch(BEN, { groesse: GB, licht: li }).dazu(o), m = new AmTisch(MIA, { groesse: GM, licht: li }).dazu(o), dick = H.glas(o, DICK, 0xff8f1a, true), du = H.glas(o, DUENN), da = H.glas(o, DUENN), db = H.glas(o, DUENN), kk = H.glas(o, DICK), str = new H.Strahl(o), kr = new H.Strahl(o);
  const tG = plan.an('Glas'), tM = plan.an('Mia', 2) - 0.1, tH = plan.an('Hoch'), tV = plan.an('viel'), tB = plan.an('Ben nimmt') - 0.1, tDi = plan.an('dicke'), tD = plan.an('Da ist') - 0.12, tDo = plan.an('doppelt'), tE = plan.ende('drin');
  const krug = new THREE.Group(); { const B = new H.Bau(o.W); B.geo('glanz', new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.12, 0.1], [0.085, 0.22], [0.1, 0.27], [0.092, 0.27], [0.076, 0.22], [0, 0.2]].map((p) => new THREE.Vector2(...p)), 36), { c: 0xfff3e0 }); B.geo('glanz', new THREE.TorusGeometry(0.07, 0.014, 8, 20, Math.PI), { p: [0.1, 0.15, 0], r: [0, 0, -Math.PI / 2], c: 0xfff3e0 }); B.geo('farbe', new THREE.CircleGeometry(0.045, 20), { p: [0, 0.1, 0.121], c: 0xff8f1a }); krug.add(B.fertig()); krug.scale.setScalar(0.8); } o.add(krug);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.1, 1.05, 1.5], [0.06, 0.82, -0.3], 44], [tG, [0.08, 1.0, 1.3], [0.06, 0.8, -0.3], 44], [tM, [0.06, 0.96, 1.12], [0.05, 0.8, -0.3], 44]]],
      [tM, [[tM, [-0.16, 0.6, 1.0], [-0.06, 0.8, -0.3], 49], [tH, [-0.12, 0.62, 0.95], [-0.05, 0.82, -0.3], 49], [tB, [-0.1, 0.64, 0.86], [-0.04, 0.85, -0.3], 49]]],
      [tB, [[tB, [0.55, 1.0, 1.05], [0.28, 0.9, -0.45], 44], [tD, [0.48, 0.98, 0.75], [0.29, 0.9, -0.45], 44]]],
      [tD, [[tD, [0.0, 1.06, 1.45], [0.0, 0.84, -0.2], 46], [S.bis, [0.0, 1.0, 1.15], [0.0, 0.82, -0.2], 46]]]], t);
    krug.visible = str.n.visible = false; kr.n.visible = false; for (const g of [dick, du, da, db, kk]) g.g.visible = false;
    if (s === 0) { // duennes Glas hinstellen, Krug giesst
      du.g.visible = krug.visible = true; const ab = weich(tG - 0.62, tG - 0.28, t), fuell = klemm((t - tG - 0.02) / (tM - tG - 0.05)); du.g.position.set(misch(0.24, 0.0, ab), KT + 0.2 * (1 - ab), misch(-0.2, 0, ab)); du.g.rotation.z = 0.25 * (1 - ab); du.saft(HD * (0.05 + 0.75 * fuell) * (fuell > 0 ? 1 : 0)); const kp = weich(tG - 0.5, tG - 0.02, t); krug.position.set(misch(0.5, 0.21, kp), KT + misch(0.0, 0.5, kp), 0.0); krug.rotation.z = 1.2 * kp; o.scene.updateMatrixWorld();
      const sp = krug.localToWorld(new V(-0.095, 0.27, 0)); if (t > tG - 0.02) str.zeige(sp, du.g.localToWorld(new V(0, 0.03 + HD * 0.75 * fuell, 0)), t, 1); b.g.position.set(-0.06, 0, FZ); m.weg();
      b.zeige({ haltung: 'steht', richtung: -0.1, schaut: t < tG - 0.35 ? cam : du.ort(0, 0.9), hand: { l: h(du.ort(-1.1, 0.35, 0.4), 'faust'), r: h(krug.localToWorld(new V(0.05, 0.02, 0.1)), 'faust') }, gesicht: t < tG - 0.35 ? { augen: 'halb', brauen: 'frech', mund: 'schief' } : { augen: 'gross', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.09 }, cam, t, 'lr'); return; }
    if (s === 1) { // Mia schaut am Glas hoch
      du.g.visible = true; du.g.position.set(0.06, KT, 0.02); du.saft(HD); o.scene.updateMatrixWorld(); const hoch = weich(tH - 0.4, tH + 0.05, t), auf = -0.16 * (1 - hoch); b.weg(); m.g.position.set(-0.24, MY, FZ + 0.1);
      m.zeige({ haltung: 'steht', richtung: 0.45, versatz: [0, auf + 0.05 * Math.abs(Math.sin((t - tH) * 9)) * weich(tH, tH + 0.1, t) * (1 - weich(tV, tV + 0.3, t))], schaut: du.ort(0, misch(0.2, 1.0, hoch)), hand: { r: h(new V(-0.03, misch(KT + 0.06, KT + DUENN.h + 0.05, hoch), 0.03), 'offen', { zeig: 0 }), l: h(hoch < 0.5 ? new V(-0.36, KT + 0.02, -0.1) : new V(-0.42, misch(KT, 0.98, weich(tV - 0.15, tV + 0.1, t)), -0.2), hoch < 0.5 ? 'faust' : 'offen') }, gesicht: hoch < 0.6 ? { augen: 'gross', brauen: 'skeptisch', mund: 'klein' } : t < tV ? F.staunt : F.froh, sprechen: redet(plan, t, tH, plan.ende('viel')) }, cam, t, 'lr'); return; }
    if (s === 2) { // Ben behaelt das dicke
      dick.g.visible = true; const z = weich(tB + 0.1, tDi + 0.1, t), sip = weich(tDi + 0.15, tDi + 0.35, t); dick.g.position.set(misch(0.02, 0.27, z), KT + 0.16 * sip, misch(0.05, -0.2, z)); dick.saft(HK * (1 - 0.12 * klemm((t - tDi - 0.3) / 0.5))); o.scene.updateMatrixWorld(); m.weg(); b.g.position.set(0.32, 0, FZ);
      b.zeige({ haltung: 'steht', richtung: -0.12, schaut: cam, hand: { l: h(dick.ort(-1.1, 0.45, 0.4), 'faust'), r: h(dick.ort(1.1, 0.5, 0.4), 'faust') }, gesicht: sip > 0.5 ? { augen: 'zu', brauen: 'hoch', mund: 'klein' } : F.frech, nick: 0.12 * sip, stoss: 0.06 * Math.sin(t * 12) * sip }, cam, t, 'lr'); return; }
    // Beweis: das dicke Glas fuellt zwei duenne
    for (const g of [da, db, kk]) g.g.visible = true; const g1 = klemm((t - tD - 0.3) / 0.62), we = weich(tD + 0.95, tD + 1.12, t), g2 = klemm((t - tD - 1.14) / 0.62), auf = 0.5 + 0.5 * weich(tD - 0.1, tD + 0.25, t), fort = weich(tD + 1.78, tD + 2.0, t);
    da.g.position.set(-0.13, KT, 0.06); db.g.position.set(0.13, KT, 0.06); da.saft(HD * g1); db.saft(HD * g2); const gx = misch(-0.13, 0.13, we); kk.g.position.set(gx + 0.16, KT + 0.56 * auf, 0.02); kk.g.rotation.z = (1.25 + 0.2 * (g1 + g2) / 2) * auf * (1 - 0.35 * Math.sin(Math.PI * we)) * (1 - fort); kk.saft(HK * (1 - (g1 + g2) / 2) * (1 - 0.35 * auf)); o.scene.updateMatrixWorld();
    const lip = kk.g.localToWorld(new V(-DICK.r, DICK.h, 0)), an = (g1 > 0 && g1 < 1) || (g2 > 0 && g2 < 1); if (an) kr.zeige(lip, new V(gx, KT + 0.03 + HD * (we < 0.5 ? g1 : g2), 0.06), t, 1); b.g.position.set(0.3, 0, FZ); m.g.position.set(-0.42, MY, FZ);
    b.zeige({ haltung: 'steht', richtung: -0.15, schaut: g2 >= 1 ? cam : lip, hand: { r: h(kk.ort(0.4, 0.12, 0.9), 'faust'), l: h(g2 > 0 ? [-0.2, 0.62] : da.ort(1.15, 0.25, 0.3), 'faust') }, gesicht: g2 >= 1 ? F.froh : F.frech, stoss: 0.2 * stoss(t, tD + 1.78, 0.5, 4) }, cam, t, 'lr');
    m.zeige({ haltung: 'steht', richtung: 0.5, schaut: lip, hand: { l: h(new V(-0.5, KT + 0.03, -0.1), 'faust'), r: h(new V(-0.3, KT + 0.03, -0.05), 'faust') }, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'klein' } }, cam, t, 'lr');
  } };
} });

// ---------- 3: der Keks ----------
const keks = (plan) => ({ id: 'keks', ab: plan.an('Am nächsten') - 0.1, bau(R, plan, S) {
  const o = H.kueche(R, { abend: 1 }), li = licht('#fff0dc', '#ffc890'), cam = new Kamera(46), b = new AmTisch(BEN, { groesse: GB, licht: li }).dazu(o), m = new AmTisch(MIA, { groesse: GM, licht: li }).dazu(o), km = H.keks(o, 0.105), k1 = H.keks(o, 0.105), k2 = H.keks(o, 0.105), te = H.teller(o.W, 0.2), tb = H.teller(o.W, 0.2); o.add(te, tb); te.position.set(-0.3, KT, 0.02); tb.position.set(0.34, KT, 0.02);
  const tM = plan.an('Mia', 3), tZ = plan.an('zwei') - 0.55, tU = plan.an('Unfair'), tBr = plan.an('Da bricht') - 0.06, tK = plan.an('Keks', 2), tDu = plan.an('durch') + 0.06, tBi = plan.an('Bitte') - 0.1, tJ = plan.an('Jetzt'), tAu = plan.an('auch zwei'), tS = plan.an('Und Mia', 2) - 0.08;
  const kr = effekt.splitter({ ort: [-0.02, 0.98, -0.05], t0: tDu, n: 26, v: [0, 1.0, 0.2], streu: 1.1, groesse: 0.018, farben: ['#d99a4e', '#4a2614'] }), fu = H.funkeln(10, 0.3); o.add(kr.g, fu.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.55, 1.1, 1.15], [-0.24, 0.84, -0.4], 46], [tZ, [-0.42, 1.04, 0.8], [-0.25, 0.84, -0.4], 46]]],
      [tZ, [[tZ, [0.5, 1.1, 1.2], [0.3, 0.95, -0.5], 46], [tU, [0.44, 1.06, 0.9], [0.3, 0.96, -0.5], 46]]],
      [tU - 0.05, [[tU - 0.05, [-0.24, 0.94, 0.6], [-0.27, 0.9, -0.5], 46], [tBr, [-0.24, 0.95, 0.38], [-0.27, 0.9, -0.5], 46]]],
      [tBr, [[tBr, [0.05, 1.25, 1.7], [0.02, 0.88, -0.4], 46], [tK, [0.02, 1.12, 1.1], [0.0, 0.92, -0.3], 44], [tDu, [0.08, 1.1, 1.0], [0.07, 0.95, -0.2], 43], [tBi, [0.08, 1.1, 1.04], [0.07, 0.95, -0.2], 43]]],
      [tBi, [[tBi, [-0.1, 1.2, 1.35], [-0.06, 0.84, -0.4], 46], [tS, [-0.2, 1.14, 1.25], [-0.15, 0.82, -0.4], 46]]],
      [tS, [[tS, [-0.22, 0.95, 1.15], [-0.29, 0.82, -0.5], 46], [S.bis, [-0.26, 0.93, 0.95], [-0.3, 0.84, -0.5], 46]]]], t);
    b.g.position.set(0.32, 0, FZ); m.g.position.set(-0.3, MY, FZ + 0.02); fu.g.visible = false; fu.g.position.set(-0.28, 0.62, -0.3);
    const flach = (k, x, z, y = KT + 0.02) => { k.g.position.set(x, y, z); k.g.rotation.set(-Math.PI / 2 + 0.25, 0, 0.3); k.teil(0); };
    // Ben: zwei Kekse, einen in jeder Hand (danach liegen sie auf seinem Teller)
    const zeigt = s <= 1; if (zeigt) { const w = 0.03 * Math.sin(t * 9); k1.g.position.set(0.12, 0.86 + w, -0.28); k2.g.position.set(0.5, 0.86 - w, -0.28); for (const k of [k1, k2]) { k.g.rotation.set(-0.1, 0, 0.1 * Math.sin(t * 6)); k.teil(0); } } else { flach(k1, 0.27, 0.02); flach(k2, 0.41, 0.03, KT + 0.028); }
    // Mias Keks
    let mh = {}, bh = {}, mg, bg, ms = cam, bs = cam, mx = {}, bx = {};
    if (s <= 2) { const schl = s === 2 ? Math.max(0, Math.sin((t - tU) * 15)) : 0, hop = s === 2 ? 0.05 * Math.abs(Math.sin((t - tU) * 15)) : 0; if (s === 2) { flach(km, -0.3, 0.02, KT + 0.02 + hop); mh = { l: h(new V(-0.5, KT + 0.03 + 0.2 * schl, -0.05), 'faust'), r: h(new V(-0.1, KT + 0.03 + 0.2 * schl, -0.05), 'faust') }; mg = F.sauer; mx = { roetung: 0.8, stoss: -0.12 * schl, sprechen: redet(plan, t, tU, plan.ende('Unfair')) }; }
      else { const a = weich(S.ab, tM + 0.4, t); km.g.position.set(-0.3, KT + 0.13 + 0.03 * a, -0.05); km.g.rotation.set(-0.15, 0.25 * Math.sin(t * 4), 0); km.teil(0); o.scene.updateMatrixWorld(); mh = { l: h(km.ort(-1)), r: h(km.ort(1)) }; mg = s ? F.staunt : F.froh; ms = s ? b.g : km.g; mx = { stoss: 0.05 * Math.sin(t * 11) }; }
      o.scene.updateMatrixWorld(); bh = zeigt ? { l: h(k1.g.position.clone().add(new V(0, -0.08, 0.02)), 'faust'), r: h(k2.g.position.clone().add(new V(0, -0.08, 0.02)), 'faust') } : { l: [-0.26, 0.55], r: [0.26, 0.55] }; bg = s === 1 ? F.frech : { augen: 'halb', brauen: 'frech', mund: 'schief' }; bs = s === 1 ? (t > tZ + 0.5 ? cam : m.g) : m.g; bx = { kopfneig: 0.1 * Math.sin(t * 5) }; }
    else if (s === 3) { // Ben nimmt und bricht
      const nimm = weich(tBr + 0.05, tK - 0.25, t), br = weich(tDu - 0.05, tDu + 0.12, t), druck = weich(tDu - 0.5, tDu, t) * (1 - br); km.g.position.set(misch(-0.3, 0.0, nimm), misch(KT + 0.03, 0.96, nimm), misch(0.02, -0.06, nimm)); km.g.rotation.set(misch(-1.3, 0, nimm), 0, 0.03 * Math.sin(t * 60) * druck); km.teil(0.45 * br); o.scene.updateMatrixWorld(); const gr = weich(tBr - 0.2, tBr + 0.15, t);
      bh = { l: h(km.ort(-1, 0.45 * br).lerp(new V(0.1, 0.7, -0.1), 1 - gr), 'faust'), r: h(km.ort(1, 0.45 * br).lerp(new V(0.5, 0.65, -0.1), 1 - weich(tBr + 0.5, tK - 0.2, t)), 'faust') }; bs = br > 0.5 ? cam : km.g; bg = druck > 0.2 ? { augen: 'gekniffen', brauen: 'frech', mund: 'zaehne' } : F.frech; bx = { neigung: -0.16 * (1 - weich(tK - 0.5, tK, t)) * gr, stoss: 0.15 * stoss(t, tDu, 0.4, 6) }; mh = { l: h(new V(-0.48, KT + 0.03, -0.05), 'faust'), r: h(new V(-0.16, KT + 0.04, -0.05), 'offen') }; ms = km.g; mg = F.staunt; }
    else { // zwei Haelften auf Mias Teller, dann haelt sie sie hoch
      const leg = weich(tBi, tJ + 0.25, t), fr = s === 5 ? 1 : 0; if (!fr) { km.g.position.set(misch(0, -0.3, leg), misch(0.94, KT + 0.05, leg), misch(-0.05, 0.03, leg)); km.g.rotation.set(-1.25 * leg, 0, 0); km.teil(0.5); o.scene.updateMatrixWorld(); const los = weich(tJ + 0.25, tJ + 0.55, t); bh = { l: h(km.ort(-1, 0.5).lerp(new V(0.06, 0.8, -0.1), los), los > 0.5 ? 'offen' : 'faust'), r: h(km.ort(1, 0.5).lerp(new V(0.56, 0.92, -0.15), los), los > 0.5 ? 'offen' : 'faust') }; bs = m.g; bg = { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }; bx = { sprechen: redet(plan, t, tBi, plan.ende('auch zwei')), neigung: -0.1 * leg }; ms = t > tAu ? cam : km.g; mg = t < tAu - 0.2 ? { augen: 'gross', brauen: 'skeptisch', mund: 'klein' } : F.staunt; mh = { l: h(new V(-0.52, KT + 0.03, -0.05), 'faust'), r: h(new V(-0.12, KT + 0.03, -0.12), 'faust') }; }
      else { const hp = 0.05 * Math.abs(Math.sin((t - tS) * 10)); km.g.position.set(-0.3, 1.02 + hp, -0.3); km.g.rotation.set(0, 0, 0); km.teil(1.7, 0.25); o.scene.updateMatrixWorld(); mh = { l: h(km.H[0].localToWorld(new V(-0.05, -0.1, 0.02)), 'faust'), r: h(km.H[1].localToWorld(new V(0.05, -0.1, 0.02)), 'faust') }; mg = F.froh; mx = { versatz: [0, hp], roetung: 0.5, stoss: 0.08 * Math.sin((t - tS) * 20) }; fu.g.visible = true; fu.zeige(1, t, cam); const bi = 0.5 + 0.5 * Math.sin(t * 13); k1.g.position.set(0.3, 1.0, -0.3); k1.g.rotation.set(0, 0, 0.3); o.scene.updateMatrixWorld(); bh = { l: h(new V(0.2, 0.98, -0.25), 'faust'), r: h([0.26, 0.6], 'faust') }; bs = m.g; bg = { augen: 'halb', brauen: 'frech', mund: bi > 0.5 ? 'zaehne' : 'zu' }; } }
    m.zeige({ haltung: 'steht', richtung: 0.15, schaut: ms, hand: mh, gesicht: mg, ...mx }, cam, t, 'lr'); b.zeige({ haltung: 'steht', richtung: -0.15, schaut: bs, hand: bh, gesicht: bg, ...bx }, cam, t, 'lr'); kr.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [klau(plan), trick(plan), keks(plan)];
