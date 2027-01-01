// Folge "saft", Teil 2: die Muenzen, Mama sieht alles, nur die Hoehe zaehlt, Ben ist zehn
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import * as H from './saft_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, AmTisch, Figur, BEN, MIA, MAMA, GB, GM, MY, KT, KW, DUENN, DICK, VD, HV, F, schnitte, licht, TY, TZ, ZW, variante } from './saft_hilfe.js';
const h = (ziel, form = 'offen', o = {}) => ({ ziel, vor: true, form, ...o }), FZ = TZ - 0.5, MX = -0.3;
const REICH = variante(MIA, { brille: { art: 'sonne' }, brillensitz: 'auf' }); REICH.glanz = REICH.haarfarbe;

// ---------- 4: zwei Euro gegen fuenf kleine Muenzen ----------
const muenzen = (plan) => ({ id: 'muenzen', ab: plan.an('Am dritten') - 0.1, bau(R, plan, S) {
  const o = H.zimmer(R), li = licht(), cam = new Kamera(46), b = new AmTisch(BEN, { groesse: GB, licht: li }).dazu(o), m = new AmTisch(MIA, { groesse: GM, licht: li }).dazu(o), r = new Figur(REICH, { groesse: GM, licht: li }), z = H.muenze(o, '2€', 0.078), K = Array.from({ length: 5 }, () => H.muenze(o, '10', 0.05)), fu = H.funkeln(9, 0.22); o.add(r.g, fu.g); o.hocker.visible = false;
  const pl = H.plakat(0.4, { rahmen: 0xffc21e }); pl.position.set(0.95, 1.72, ZW + 0.05); o.add(pl);
  const tG = plan.an('Geld'), tZ = plan.an('Zwei Euro') - 0.1, tF = plan.an('fünf'), tMu = plan.an('Münzen'), tM = plan.an('Mia zählt') - 0.08, tF2 = plan.an('fünf', 2), tU = plan.an('und fühlt') - 0.05, tR = plan.an('reich');
  const leg = [0, 1, 2, 3, 4].map((i) => misch(tF - 0.25, tMu + 0.2, i / 4)), platz = (i) => [-0.34 + i * 0.112, TY + 0.012, TZ + 0.16 + (i % 2) * 0.02];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.3, 1.0, 0.85], [-0.24, 0.8, -0.5], 46], [S.ab + 0.7, [-0.2, 1.05, 1.05], [-0.12, 0.88, -0.5], 46], [tG, [-0.02, 1.12, 1.5], [-0.01, 0.9, -0.5], 46], [tZ, [0.0, 1.12, 1.45], [0.0, 0.91, -0.5], 46]]],
      [tZ, [[tZ, [0.0, 1.75, 1.25], [-0.02, 0.6, -0.16], 44], [tM, [-0.02, 1.62, 1.05], [-0.03, 0.58, -0.14], 44]]],
      [tM, [[tM, [-0.2, 0.98, 1.0], [-0.24, 0.78, -0.4], 46], [tU, [-0.16, 0.94, 0.85], [-0.24, 0.78, -0.4], 46]]],
      [tU, [[tU, [0.0, 1.0, 2.3], [0.02, 1.12, -0.2], 46], [S.bis, [0.0, 1.05, 2.05], [0.0, 1.14, -0.2], 46]]]], t);
    r.g.visible = false; fu.g.visible = false; pl.visible = s === 3; z.visible = true; m.g.position.set(MX, MY, FZ); K.forEach((k) => { k.visible = false; });
    if (s === 0) { const e = weich(S.ab + 0.5, tG - 0.15, t); z.position.set(-0.28, 1.28 - 0.62 * 0 + 0.015 * Math.sin(t * 6), FZ + 0.16); z.position.y = 0.7 + 0.02 * Math.sin(t * 5); z.scale.setScalar(1.25); z.rotation.set(0, 0.35 * Math.sin(t * 3.2), 0); o.scene.updateMatrixWorld();
      m.zeige({ haltung: 'steht', richtung: 0.05, schaut: t < tG - 0.2 ? z : b.g, hand: { l: h(z.localToWorld(new V(-0.09, -0.05, 0)), 'faust'), r: h(z.localToWorld(new V(0.09, -0.05, 0)), 'faust') }, gesicht: F.froh, stoss: 0.05 * Math.sin(t * 9) }, cam, t, 'lr'); fu.g.visible = true; fu.g.position.set(-0.28, 0.55, FZ + 0.2); fu.zeige(0.8, t, cam);
      b.g.position.set(misch(1.15, 0.3, e), 0, FZ); b.zeige({ haltung: e < 1 ? 'schleicht' : 'steht', richtung: -0.6, schaut: z, neigung: -0.14 * e, hand: { l: h(new V(misch(0.9, 0.06, e), 0.85 + 0.03 * Math.sin(t * 13), -0.3)), r: h(new V(misch(1.3, 0.2, e), 0.8 + 0.03 * Math.cos(t * 13), -0.3)) }, gesicht: { augen: 'dollar', brauen: 'frech', mund: 'grinsen' } }, cam, t, 'lr'); return; }
    z.scale.setScalar(1); if (s === 1) { const zi = weich(tZ + 0.25, tZ + 0.75, t); z.position.set(misch(-0.2, 0.27, zi), TY + 0.014, TZ + 0.1); z.rotation.set(-Math.PI / 2, 0, -0.5 * zi); let hz = null; K.forEach((k, i) => { const w = t - leg[i]; k.visible = w > -0.12; const p = platz(i), f = klemm((w + 0.12) / 0.12); k.position.set(p[0], p[1] + 0.14 * (1 - f * f), p[2]); k.rotation.set(-Math.PI / 2, 0, 0.2 * (i - 2)); if (w < 0.1 && !hz) hz = k.position; });
      o.scene.updateMatrixWorld(); b.g.position.set(0.36, 0, FZ); const lh = hz ? hz.clone().add(new V(0.03, 0.05, -0.02)) : new V(0.12, TY + 0.1, TZ); b.zeige({ haltung: 'steht', richtung: -0.3, schaut: z, hand: { l: h(lh, 'faust'), r: h(z.position.clone().add(new V(0.06, 0.03, 0)).lerp(new V(0.02, TY + 0.05, TZ + 0.06), (1 - weich(tZ, tZ + 0.22, t))), 'offen') }, gesicht: F.frech }, cam, t, 'lr');
      m.zeige({ haltung: 'steht', richtung: 0.2, schaut: hz || K[4].position, hand: { l: h(new V(-0.5, TY + 0.03, TZ - 0.05), 'faust'), r: h(new V(-0.14, TY + 0.03, TZ - 0.1), 'faust') }, gesicht: F.staunt }, cam, t, 'lr'); return; }
    if (s === 2) { b.weg(); z.visible = false; const n = klemm((t - tM) / (tF2 - tM)) * 5, i = Math.min(4, Math.floor(n)), fer = weich(tF2, tF2 + 0.15, t); K.forEach((k, j) => { k.visible = true; const p = platz(j), w = (n - j); k.position.set(p[0], p[1] + (w > 0 && w < 1 ? 0.06 * Math.sin(Math.PI * w) : 0), p[2]); k.rotation.set(-Math.PI / 2 + 0.35, 0, 0.2 * (j - 2)); }); const p = platz(i);
      m.zeige({ haltung: 'steht', richtung: 0, schaut: fer > 0.5 ? cam : K[i], hand: { r: h(new V(p[0] + 0.02, p[1] + 0.1, p[2]).lerp(new V(-0.02, 0.98, FZ + 0.1), fer), fer > 0.5 ? 'offen' : 'finger', fer > 0.5 ? {} : { zeig: -1.4 }), l: h(new V(-0.5, TY + 0.03, TZ), 'faust') }, gesicht: fer > 0.5 ? F.froh : { augen: 'gross', brauen: 'hoch', mund: 'klein' }, nick: 0.06 * Math.sin(n * 6.28), sprechen: redet(plan, t, tM, plan.ende('fünf', 2)) * 0.5 }, cam, t, 'lr'); return; }
    // reich: Sonnenbrille, die Muenzen fliegen im Kreis
    m.weg(); r.g.visible = true; r.g.position.set(-0.08, MY + 0.08, TZ + 0.5); o.tisch.visible = false; K.forEach((k, i) => { k.visible = true; const a = t * 5.2 + i * 1.2566; k.position.set(-0.08 + 0.32 * Math.cos(a), 1.62 + 0.13 * Math.sin(a), TZ + 0.56); k.rotation.set(0, t * 7 + i, 0); k.scale.setScalar(1.25); });
    const w = Math.sin(t * 10.4); r.zeige({ haltung: 'steht', beine: 'breit', richtung: 0, hand: { l: h(new V(-0.38, 1.02 + 0.05 * w, TZ + 0.6), 'offen'), r: h(new V(0.15, 0.94 - 0.05 * w, TZ + 0.62), 'offen') }, gesicht: { augen: 'offen', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.12 * Math.sin(t * 5.2), stoss: 0.07 * w, brille: 'auf' }, cam, t); fu.g.visible = true; fu.g.position.set(-0.08, 1.1, TZ + 0.5); fu.zeige(1, t, cam);
    b.g.position.set(0.56, 0, FZ - 0.75); z.position.set(0.48, 1.06, FZ - 0.55); z.rotation.set(0, 0.2, 0.1 * Math.sin(t * 20)); o.scene.updateMatrixWorld(); b.zeige({ haltung: 'steht', richtung: -0.3, schaut: z, hand: { l: h(z.position.clone().add(new V(-0.05, -0.05, 0.03)), 'faust'), r: [0.28, 0.72] }, gesicht: { augen: 'dollar', brauen: 'frech', mund: 'grinsen' } }, cam, t, '');
  } };
} });

// ---------- 5: Mama steht in der Tuer ----------
const mama = (plan) => ({ id: 'mama', ab: plan.an('Nur Mama') - 0.08, bau(R, plan, S) {
  const o = H.zimmer(R), li = licht('#f2e4f0', '#ffd9a0'), lv = licht(), cam = new Kamera(46), b = new Figur(BEN, { groesse: GB, licht: lv }), a = new Figur(MAMA, { licht: li }), z = H.muenze(o, '2€', 0.07); o.add(b.g, a.g); o.tisch.visible = o.hocker.visible = false; const TX = -0.42;
  { const B = new H.Bau(o.W), z0 = ZW + 0.03; B.kasten('farbe', [0.98, 2.06, 0.02], [TX, 1.03, z0], { c: 0x3a2c44 }); for (const s of [-1, 1]) B.kasten('farbe', [0.09, 2.12, 0.09], [TX + s * 0.53, 1.06, z0 + 0.03], { c: 0xffffff }); B.kasten('farbe', [1.15, 0.09, 0.09], [TX, 2.12, z0 + 0.03], { c: 0xffffff }); B.in({ p: [TX - 0.5, 0, z0 + 0.06], r: [0, -1.15, 0] }, (q) => { q.kasten('farbe', [0.96, 2.04, 0.045], [0.48, 1.02, 0], { c: 0xf4b04a }); for (const y of [0.55, 1.45]) q.kasten('farbe', [0.66, 0.62, 0.055], [0.48, y, 0], { c: 0xe89a34 }); q.geo('metall', new THREE.SphereGeometry(0.035, 14, 10), { p: [0.88, 1.0, 0.05], c: 0xf0d48a }); }); o.add(B.fertig()); }
  const tG = plan.an('gesehen'), tU = plan.an('Und sie') - 0.06, tK = plan.an('kein');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.4, 1.3, 1.7], [0.04, 1.12, -1.3], 46], [tU, [0.22, 1.32, 1.25], [0.0, 1.16, -1.4], 46]]],
      [tU, [[tU, [0.02, 1.42, -0.1], [-0.3, 1.36, -1.9], 46], [S.bis, [-0.12, 1.43, -0.5], [-0.32, 1.38, -1.9], 46]]]], t);
    const sch = weich(tU + 0.2, tU + 0.5, t), fin = weich(tK - 0.15, tK + 0.1, t); a.g.position.set(-0.32, 0, ZW + 0.36); b.g.visible = z.visible = s === 0;
    a.zeige({ haltung: 'steht', richtung: s ? 0.1 : 0.3, schaut: s === 0 ? (t < tG ? z : b.g) : sch < 0.5 ? new V(0.9, 1.2, -0.4) : cam, hand: { r: fin > 0.02 ? h(a.g.position.clone().add(new V(misch(0.28, 0.035, fin), misch(1.0, 1.24, fin), 0.1)), 'finger', { zeig: 1.57 }) : h([0.2, 0.98], 'faust'), l: h([-0.22, 1.02], 'faust') }, haelt: { l: 'tasse' }, gesicht: s === 0 ? { augen: 'weit', brauen: t < tG ? 'hoch' : 'streng', mund: 'klein' } : sch < 0.5 ? { augen: 'halb', brauen: 'streng', mund: 'zu' } : { augen: 'halb', brauen: 'frech', mund: 'laecheln' }, kopfneig: 0.08 * sch + 0.02 * Math.sin(t * 3), stoss: 0.03 * Math.sin(t * 4) }, cam, t);
    if (s === 0) { const u = ((t - S.ab) / 0.62) % 1, y = 4 * u * (1 - u); z.position.set(0.19, 0.9 + 0.5 * y, -0.5); z.rotation.set(t * 17, 0.2, 0); b.g.position.set(0.56, 0, -0.55); b.zeige({ haltung: 'steht', richtung: -0.15, schaut: z, hand: { l: h(new V(0.19, 0.84 - 0.03 * (1 - y), -0.5), 'schale'), r: h([0.22, 0.66], 'faust') }, gesicht: F.frech, kopfneig: 0.05 * Math.sin(t * 5) }, cam, t); }
  } };
} });

// ---------- 6: nur die Hoehe ----------
const hoehe = (plan) => ({ id: 'hoehe', ab: plan.an('Kleine Kinder') - 0.1, bau(R, plan, S) {
  const o = H.kueche(R), li = licht(), cam = new Kamera(44), m = new AmTisch(MIA, { groesse: GM, licht: li }).dazu(o), d = H.glas(o, DICK), n = H.glas(o, DUENN); d.g.position.set(0.2, KT, 0.05); n.g.position.set(-0.14, KT, 0.05); d.saft(HV(DICK, VD)); n.saft(HV(DUENN, VD / 2)); o.plakat.visible = false;
  // Leuchtlinie: wandert vom niedrigen Spiegel zum hohen
  const lin = new THREE.Group(), lm = new THREE.MeshBasicMaterial({ color: 0xff2f6a }), st = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.012, 0.012), lm); lin.add(st); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.05, 16), lm); p.position.set(s * 0.33, 0.03, 0); lin.add(p); } lin.traverse((q) => { q.userData.kind = 'noink'; }); o.add(lin);
  const tS = plan.an('schauen'), tH = plan.an('Höhe'), yD = KT + 0.022 + HV(DICK, VD), yN = KT + 0.022 + HV(DUENN, VD / 2);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[-9, [[S.ab, [0.14, 0.9, 1.5], [0.0, 0.8, -0.3], 44], [tH, [-0.06, 0.88, 1.28], [-0.02, 0.81, -0.3], 44], [S.bis, [-0.1, 0.88, 1.22], [-0.03, 0.82, -0.3], 44]]]], t);
    const u = weich(tS, tH, t); lin.position.set(0.03, misch(yD, yN, u), 0.175); const pu = 1 + 0.25 * Math.max(0, Math.sin(t * 14)) * weich(tH, tH + 0.1, t); lin.scale.set(1, pu, pu); m.g.position.set(0.03, MY, TZ - 0.4);
    const p = new V(0.03, misch(yD, yN, u), 0.17); o.scene.updateMatrixWorld(); m.zeige({ haltung: 'steht', richtung: 0, schaut: p, hand: { l: h(new V(misch(-0.4, -0.22, u), misch(KT + 0.05, yN + 0.02, u), 0.02), u > 0.6 ? 'finger' : 'offen', { zeig: 0.2 }), r: h(new V(0.44, KT + 0.03, -0.1), 'faust') }, gesicht: u < 0.9 ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : F.froh, kopfneig: -0.08 * u, stoss: 0.15 * stoss(t, tH, 0.5, 4) }, cam, t, 'l');
  } };
} });

// ---------- 7: Messlatte: mit sieben, und Ben ist zehn ----------
const latte = (plan) => ({ id: 'latte', ab: plan.an('Erst mit') - 0.1, bau(R, plan, S) {
  const o = H.zimmer(R), li = licht(), cam = new Kamera(46), m = new Figur(MIA, { groesse: 1, licht: li }), b = new Figur(BEN, { groesse: GB, licht: li }), a = new Figur(MAMA, { licht: li }), dk = H.glas(o, DICK), dn = H.glas(o, DUENN); o.add(m.g, b.g, a.g); o.tisch.visible = false; o.hocker.position.set(0.54, 0.12, -1.34); o.hocker.scale.setScalar(1.35); dk.saft(HV(DICK, VD)); dn.saft(HV(DUENN, VD / 2));
  const GA = { 4: 0.5, 5: 0.57, 6: 0.64, 7: 0.71, 8: 0.78, 9: 0.85, 10: 0.92 }, kopf = (g) => g * 1.76, LH = 2.0; // Messlatte: Kinderzahl am Scheitel
  const la = H.malflaeche(0.5, LH, (c, w, hh) => { c.fillStyle = '#ffd23c'; c.fillRect(0, 0, w, hh); c.strokeStyle = '#1c1320'; c.lineWidth = w * 0.02; for (let i = 0; i < 40; i++) { const y = hh - i * 0.05 / LH * hh; c.beginPath(); c.moveTo(0, y); c.lineTo(w * (i % 2 ? 0.1 : 0.17), y); c.stroke(); } for (const k in GA) { const y = hh - kopf(GA[k]) / LH * hh; c.lineWidth = w * 0.022; c.beginPath(); c.moveTo(w * 0.3, y); c.lineTo(w, y); c.stroke(); H.schreibe(c, k, w * 0.78, y + w * 0.13, w * 0.23, { f: k === '7' || k === '10' ? '#e8323c' : '#1c1320' }); } }, { px: 900, leucht: 0.15 }); la.position.set(0.12, LH / 2 + 0.02, ZW + 0.035); la.userData.male(1); o.add(la);
  const tM = plan.an('mit etwa'), tS = plan.an('sieben'), tMe = plan.an('merken'), tT = plan.an('Trick', 2), tB = plan.an('Ben ist') - 0.1, tZ = plan.an('zehn'), tI = plan.an('Ihm'), tP = plan.an('passieren'), tD = plan.an('Denkt') - 0.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.3, 1.0, 1.0], [0.24, 0.74, -1.7], 46], [tS, [0.28, 1.08, 0.8], [0.23, 0.82, -1.7], 46], [tB, [0.24, 1.05, 0.55], [0.19, 0.84, -1.7], 46]]],
      [tB, [[tB, [0.25, 1.0, 0.75], [0.02, 1.08, -1.7], 48], [tI, [0.06, 1.0, 0.45], [0.0, 1.13, -1.7], 48], [tD, [-0.1, 1.02, 0.25], [-0.02, 1.18, -1.7], 48]]],
      [tD, [[tD, [0.0, 1.3, 0.4], [0.06, 1.3, -1.6], 46], [S.bis, [0.02, 1.32, 0.25], [0.08, 1.32, -1.6], 46]]]], t);
    a.g.visible = s === 2; m.g.visible = s === 0; b.g.visible = s > 0; o.hocker.visible = dk.g.visible = dn.g.visible = s === 0;
    if (s === 0) { // waechst von vier auf sieben, dann nimmt sie das dicke Glas
      const A = [S.ab - 1, misch(tM - 0.1, tS, 0.1), misch(tM - 0.1, tS, 0.5), tS], i = A.filter((x) => t >= x).length - 1, g = GA[4 + i], v = H.feder(klemm((t - A[i]) / 0.3)), q = i ? misch(GA[3 + i], g, v) : g; m.g.position.set(-0.14, 0, ZW + 0.28); const nim = weich(tMe - 0.05, tMe + 0.25, t), zu = weich(tMe + 0.3, tT - 0.1, t), hy = 0.12 + 0.41 * 1.35; dn.g.position.set(0.68, hy, -1.34); dk.g.position.set(misch(0.44, 0.02, zu), misch(hy, 0.4, zu), misch(-1.28, ZW + 0.5, zu)); dk.g.scale.setScalar(0.85); dn.g.scale.setScalar(0.85); o.scene.updateMatrixWorld();
      m.g.scale.setScalar(q * 1.76 / 1.15); m.zeige({ haltung: 'steht', richtung: nim > 0.5 ? 0.3 : 0, schaut: t < tS ? cam : zu < 0.9 ? dk.ort(0, 0.9) : cam, hand: { r: nim > 0.01 ? h(dk.ort(-0.2, 0.5, 1).lerp(new V(0.2, 0.55, -1.4), 1 - nim), 'faust') : [0.2, 0.62], l: zu > 0.5 ? h(dk.ort(-1.05, 0.4, 0.5), 'faust') : [-0.2, 0.62] }, gesicht: i < 3 ? F.staunt : zu < 0.5 ? { augen: 'weit', brauen: 'skeptisch', mund: 'schief' } : F.frech, stoss: i ? 0.35 * stoss(t, A[i], 0.35, 5) : 0 }, cam, t); return; }
    b.g.position.set(-0.2, 0, ZW + 0.3); const stz = weich(tB, tZ, t), kopfs = Math.sin(t * 9) * weich(tI + 0.3, tI + 0.5, t) * (1 - weich(tP + 0.3, tP + 0.5, t));
    b.zeige({ haltung: 'steht', beine: 'breit', richtung: 0.05 + 0.12 * kopfs, schaut: s === 2 ? cam : undefined, hand: s === 2 ? { l: h([-0.24, 0.66], 'faust'), r: h([0.24, 0.66], 'faust') } : { l: h([-0.24, 0.66], 'faust'), r: t < tI ? h(new V(misch(0.25, 0.13, stz), misch(0.8, kopf(GB) - 0.02, stz), ZW + 0.35), 'finger', { zeig: 0.1 }) : h([0.25, 0.7 + 0.03 * Math.sin(t * 11)], t > tI + 0.2 ? 'daumen' : 'faust') }, gesicht: s === 2 ? { augen: 'zu', brauen: 'hoch', mund: 'schief' } : t < tI ? { augen: 'halb', brauen: 'hoch', mund: 'grinsen' } : { augen: 'zu', brauen: 'frech', mund: 'grinsen' }, nick: -0.12, stoss: 0.2 * stoss(t, tZ, 0.5, 4) }, cam, t);
    if (s === 2) { const e = weich(tD, tD + 0.3, t); a.g.position.set(misch(1.0, 0.36, e), 0, ZW + 0.2); a.zeige({ haltung: 'steht', richtung: -0.2, schaut: t < tD + 0.4 ? b.g : cam, hand: { l: h(new V(misch(0.5, -0.12, e), 1.72, ZW + 0.4), 'faust'), r: [0.24, 0.9] }, haelt: { l: { was: 'zettel', text: 'KINO', winkel: 0.1, gross: 1.5 } }, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' } }, cam, t); }
  } };
} });
export const teil2 = (plan) => [muenzen(plan), mama(plan), hoehe(plan), latte(plan)];
