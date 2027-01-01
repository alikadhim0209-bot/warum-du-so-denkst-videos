// Folge "alarm", Teil 3: der Versuch, Omas Schild, Papa haengt nachts an der Decke
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { effekt } from './effekte.js';
import * as H from './alarm_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, Figur, PAPA, TOM, OMA, GL, KT, PH, PZ, F, schnitte, licht, TZ, variante } from './alarm_hilfe.js';
import { h, leute, stube, da } from './alarm_1.js';
const KI = [['zoepfe', '#7a3b1e', '#e8404a'], ['kid', '#2a2024', '#2f8fe0'], ['lockig', '#c2622e', '#43b45a'], ['pferdeschwanz', '#3a2620', '#ff8a3c'], ['kid', '#e0a83c', '#8a5fd0'], ['zoepfe', '#2a2024', '#2fb0a0']].map(([haar, haarfarbe, farbe], i) => { const l = variante(TOM, { haar, haarfarbe, farbe, innen: farbe, saat: 0.3 + i * 0.7, hose: ['#34406a', '#7a4fc0', '#e0894a', '#43506e', '#2f9fb8', '#c9553a'][i] }); l.glanz = haarfarbe; return l; });
const versuch = (plan) => ({ id: 'versuch', ab: plan.an('Im Versuch') - 0.06, bau(R, plan, S) {
  const o = H.zimmer(R, { labor: true }), cam = new Kamera(46), li = licht('#f4fbff', '#d8f0ff'), G = KI.map((k) => new Figur(k, { groesse: 0.6, licht: li })), po = H.podest(o, { zeichen: false }), ro = H.roboter(o), ro2 = H.roboter(o), D = new Figur(variante(H.LOOKS.doktor, {}), { licht: li }); o.tisch.visible = o.hocker.visible = false; o.add(...G.map((g) => g.g), D.g); ro.g.position.set(0, PH, PZ);
  const sg = H.tafel(0.62, 0.22, [['VERBOTEN', 1]], { grund: '#ffffff', farbe: '#d3141f', rand: '#d3141f', px: 1300, leucht: 0.25, radius: 0.08 }); sg.position.set(-0.3, 1.62, H.ZW + 0.1); o.add(sg);
  const ka = H.malflaeche(0.44, 0.5, (c, w, hh, k) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, hh); c.fillStyle = '#e8404a'; c.fillRect(0, 0, w, hh * 0.24); H.schreibe(c, 'WOCHE', w / 2, hh * 0.13, hh * 0.15, { f: '#ffffff' }); H.schreibe(c, String(k), w / 2, hh * 0.63, hh * 0.6, { f: '#1c1320' }); c.lineWidth = 12; c.strokeStyle = '#1c1320'; c.strokeRect(0, 0, w, hh); }, { px: 900, leucht: 0.25 }); ka.position.set(0, 1.55, H.ZW + 0.1); o.add(ka);
  const wand = new THREE.Group(); { const B = new H.Bau(o.W); B.kasten('farbe', [0.04, 1.9, 1.3], [0, 0.95, -0.9], { c: 0xffffff }); wand.add(B.fertig()); } wand.traverse((q) => { q.castShadow = false; }); o.add(wand); const la = [['DROHUNG', '#d3141f', -0.34], ['LEISES NEIN', '#1f8f5a', 0.34]].map(([tx, f, x]) => { const q = H.tafel(0.5, 0.17, [[tx, 1]], { grund: '#ffffff', farbe: f, rand: f, px: 1100, leucht: 0.25, radius: 0.07 }); q.position.set(x, 1.42, -0.8); o.add(q); return q; }); const ball = new THREE.Group(); { const B = new H.Bau(o.W); B.geo('farbe', new THREE.SphereGeometry(0.1, 24, 18), { p: [0, 0, 0], c: 0xff8a3c }); B.rohr('farbe', 0.102, 0.102, 0.03, [0, 0, 0], { c: 0xffffff, n: 30 }); ball.add(B.fertig()); } o.add(ball);
  const tW = plan.an('Wochen') - 0.06, tK = plan.an('passte') - 0.05, tL = plan.an('Wer nur') - 0.08, tO = plan.an('ließ ihn') - 0.05;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.15, 1.15, 2.2], [0.0, 0.8, -0.7], 47], [tW, [0.05, 1.1, 1.75], [0.0, 0.82, -0.7], 47]]],
      [tW, [[tW, [0.1, 1.2, 1.2], [0.0, 1.22, -1.4], 46], [tK, [0.05, 1.2, 0.9], [0.0, 1.25, -1.4], 46]]],
      [tK, [[tK, [0.0, 1.1, 2.0], [0.05, 0.85, -0.7], 47], [tL, [0.0, 1.05, 1.75], [0.05, 0.82, -0.7], 47]]],
      [tL, [[tL, [0.0, 1.15, 2.3], [0.0, 0.68, -0.7], 47], [tO, [0.02, 1.1, 2.1], [0.02, 0.68, -0.7], 47], [S.bis, [0.25, 1.0, 1.55], [0.27, 0.66, -0.7], 47]]]], t);
    ka.visible = s === 1; ka.userData.male(1 + Math.min(5, Math.floor((t - tW) / 0.13))); ka.rotation.z = 0.05 * Math.sin(t * 20); wand.visible = s === 3; la.forEach((q) => { q.visible = s === 3; }); sg.visible = s === 0; ro2.g.visible = s === 3; ball.visible = s === 3; ro.zappel(t, 0.3); ro2.zappel(t, 1); po.position.x = s === 3 ? 0.3 : 0; ro.g.position.x = po.position.x; o.scene.updateMatrixWorld();
    if (s === 0 || s === 2) { const g = s === 2 ? weich(tK + 0.1, tL - 0.1, t) : 0; da(D, misch(0.44, 1.1, g), 0, -1.0); D.zeige({ haltung: g > 0 ? 'geht' : 'steht', richtung: g > 0 ? 0.6 : -0.2, schaut: g > 0 ? undefined : new V(-0.1, 0.7, -0.4), hand: { l: h(s === 0 ? new V(0.16, 0.95 + 0.02 * Math.sin(t * 9), -0.7) : [-0.28, 0.85], s === 0 ? 'finger' : 'faust', { zeig: 1.57 }), r: h([0.3, 0.85], 'faust') }, gesicht: { augen: 'offen', brauen: s ? 'normal' : 'streng', mund: s ? 'laecheln' : 'klein' } }, cam, t); } else D.g.visible = false;
    G.forEach((f, i) => { f.g.visible = s !== 1 && (s === 3 || i < 4); if (!f.g.visible) return; const zap = Math.sin(t * 9 + i * 2);
      if (s < 3) { const x = [-0.44, -0.2, 0.2, 0.44][i]; da(f, x, 0, -0.35 + 0.1 * Math.abs(i - 1.5)); f.zeige({ haltung: 'steht', richtung: x > 0 ? -0.2 : 0.2, gier: s === 2 ? 0.3 * zap : 0, blick: s === 2 ? [zap, 0] : [x > 0 ? -0.8 : 0.8, 0.3], hand: { l: h([-0.12, 0.32], 'faust'), r: h([0.12, 0.32], 'faust') }, gesicht: s === 2 ? F.frech : { augen: 'gross', brauen: 'hoch', mund: 'klein' } }, cam, t); return; }
      if (i < 3) { const x = [-0.5, -0.28, -0.12][i]; da(f, x, 0, [-0.7, -0.95, -0.45][i]); f.zeige({ haltung: 'steht', schaut: ro2.g.position.clone().add(new V(0, 0.2, 0)), hand: { l: h(i === 1 ? new V(-0.33, 0.84, -0.55) : [-0.2, 0.44 + 0.04 * zap], 'offen'), r: h(i === 0 ? new V(-0.38, 0.72, -0.5) : [0.2, 0.44 - 0.04 * zap], 'offen') }, gesicht: F.froh, versatz: [0, 0.05 * Math.abs(zap)] }, cam, t); }
      else { const x = [0.14, 0.5, 0.3][i - 3], b = ball.position; da(f, x, 0, [-0.3, -0.3, -1.25][i - 3]); if (i === 5) { f.g.visible = false; return; } f.zeige({ haltung: 'steht', richtung: i === 3 ? 0.35 : -0.35, schaut: b, hand: { l: h([-0.2, 0.42 + 0.03 * zap], 'offen'), r: h([0.2, 0.42 - 0.03 * zap], 'offen') }, gesicht: F.froh }, cam, t); } });
    ro2.g.position.set(-0.3, 0.72 + 0.05 * Math.sin(t * 8), -0.45); ro2.g.rotation.z = 0.2 * Math.sin(t * 8); ro2.g.scale.setScalar(0.7); const u = (t * 1.1) % 2, v = u < 1 ? u : 2 - u; ball.position.set(misch(0.24, 0.42, v), 0.34 + 0.18 * Math.sin(Math.PI * (u % 1)), -0.2); ball.rotation.x = t * 5;
  } };
} });

const regal = (o, B) => { B.kasten('farbe', [1.1, 0.05, 0.3], [0, 1.1, -1.0], { c: 0xffffff }); };
// ---------- 9: Omas Schild ----------
const schild = (plan) => ({ id: 'schild', ab: plan.an('Abends') - 0.06, bau(R, plan, S) {
  const o = H.kueche(R, { abend: 1, bild: false }), cam = new Kamera(46), li = licht('#ffeccc', '#ffc890'), m = new H.AmTisch(OMA, { groesse: 0.92, licht: li }).dazu(o), p = new H.AmTisch(PAPA, { licht: li }).dazu(o), do_ = H.dose(o); do_.g.position.set(0, KT, 0.12);
  const tK = plan.an('Schild') - 0.05, tP = plan.an('Papa Finger') - 0.06, tW = plan.an('weg');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.1, 1.2, 1.95], [0.02, 1.08, -0.4], 46], [tP, [-0.05, 1.15, 1.7], [0.02, 1.08, -0.4], 46]]],
      [tP, [[tP, [0.0, 1.0, 1.45], [0.0, 0.7, 0.0], 44], [S.bis, [0.0, 1.0, 1.33], [0.0, 0.7, 0.0], 44]]]], t);
    const u = weich(tK - 0.15, tK + 0.2, t), sch = do_.schild, k = new V(misch(0.24, 0, u), misch(0.32, 0.155, u), misch(0.3, 0.185, u)); sch.position.copy(k); sch.rotation.z = misch(-0.4, 0, u); o.scene.updateMatrixWorld(); const kl = stoss(t, tK + 0.2, 0.4, 7);
    if (s === 0) { m.g.position.set(0.24, -0.25, -0.65); const wp = k.clone().add(do_.g.position); m.zeige({ haltung: 'steht', richtung: -0.2, schaut: u > 0.95 ? cam : wp, hand: { l: h([-0.26, 0.85], 'faust'), r: h(wp.clone().add(new V(0.11, 0, 0.03)), 'faust') }, gesicht: { augen: 'halb', brauen: 'streng', mund: 'laecheln' }, stoss: 0.1 * kl }, cam, t, 'r'); p.g.position.set(-0.34, -0.1, -1.05); p.zeige({ haltung: 'steht', richtung: 0.2, schaut: do_.g.position, hand: { l: h([-0.28, 0.85], 'faust'), r: h([0.28, 0.85], 'faust') }, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'klein' } }, cam, t, ''); return; }
    m.weg(); const w = weich(tW + 0.1, tW + 0.35, t); p.g.position.set(0, misch(-0.42, -0.34, w), -0.5); p.zeige({ haltung: 'steht', schaut: w > 0.5 ? cam : do_.g.position.clone().add(new V(0, 0.35, 0)), hand: { l: h(new V(-0.3, KT + 0.03, -0.1), 'offen'), r: h(new V(0.3, KT + 0.03, -0.1), 'offen') }, gesicht: w > 0.5 ? { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' } : { augen: 'weit', brauen: 'hoch', mund: 'o' }, kopfneig: 0.05 * Math.sin(t * 4) }, cam, t, '');
  } };
} });

// ---------- 10: nachts an der Decke ----------
const nacht = (plan) => ({ id: 'nacht', ab: plan.an('Und wer hängt') - 0.06, bau(R, plan, S) {
  const o = H.kueche(R, { abend: 2, bild: false }), cam = new Kamera(46), li = licht('#c9d0f6', '#a8b4ff'), p = new Figur(PAPA, { groesse: 1, licht: li }), T = new H.AmTisch(TOM, { groesse: GL, licht: li }).dazu(o), m = new H.AmTisch(OMA, { groesse: 0.92, licht: li }).dazu(o), do_ = H.dose(o), se = H.seil(o); o.add(p.g); do_.g.position.set(0, KT, 0.0); do_.deckel.visible = false;
  const q = new THREE.PointLight(0xfff0c0, 0, 7, 1.2); q.position.set(0.2, 2.2, 1.2); o.add(q); const kr = new THREE.Group(); { const B = new H.Bau(o.W); H.keks(B, [0, 0, 0], [Math.PI / 2 - 0.2, 0, 0], 1.3); for (const [x, y] of [[-0.03, 0.02], [0.02, -0.02], [0.03, 0.03], [-0.01, -0.035]]) B.geo('farbe', new THREE.SphereGeometry(0.009, 10, 8), { p: [x, y, 0.014], c: 0x5a2c14 }); kr.add(B.fertig()); } o.add(kr);
  const tH = plan.an('hängt nachts') - 0.02, tD = plan.an('der Decke', 2) - 0.05, tE = plan.ende('der Decke', 2) + 0.05, tF = tE + 0.75;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.0, 0.95, 1.7], [0.0, 0.8, 0], 46], [tD, [0.0, 1.0, 2.0], [0.0, 1.0, 0], 46]]],
      [tD, [[tD, [0.05, 1.25, 2.6], [0.0, 1.35, 0], 47], [tE + 0.05, [0.03, 1.2, 2.45], [0.0, 1.34, 0], 47], [tF, [0.02, 1.15, 2.4], [0.0, 1.3, 0], 47], [S.bis, [0.0, 1.25, 2.0], [0.0, 1.24, 0], 46]]]], t, { wackeln: 0.005, schlag: 0.3 * stoss(t, tE, 0.3, 8) });
    const an = t > tE ? 1 : 0; q.intensity = 9 * an; const ab = weich(S.ab, tH + 0.35, t), pen = 0.03 * Math.sin(t * 2.6), yh = 1.2 + 0.5 * (1 - ab), fy = yh + 1.72; se.von(new V(pen, fy - 0.06, 0.02), new V(0, 3.2, 0.02));
    const gr = weich(tH + 0.3, tH + 0.55, t), hoch = weich(tH + 0.6, tD + 0.15, t), kp = new V(misch(0.03, pen + 0.37, hoch), misch(KT + 0.38, yh + 0.1, hoch), misch(0.14, 0.16, hoch)); kr.position.copy(kp); kr.visible = gr > 0.4; o.scene.updateMatrixWorld();
    H.kopfueber(p, new V(pen, yh + 0.17, 0), { haltung: 'steht', blick: an ? [0, 0] : [0, 0.9], hand: { r: h(new V(Math.max(kp.x, 0.03) + misch(0.07, 0, hoch), misch(yh, kp.y + misch(0.01, 0.07, hoch), gr), 0.12), 'faust'), l: h(new V(pen - 0.36, yh + 0.1, 0.1), 'offen', { zeig: -2.2 }) }, gesicht: an ? { augen: 'weit', brauen: 'hoch', mund: 'klein' } : { augen: 'gross', brauen: 'frech', mund: 'laecheln' }, schweiss: an }, cam, t);
    if (!an) { T.weg(); m.weg(); return; } T.g.position.set(-0.4, 0.17, -0.65); T.zeige({ haltung: 'steht', richtung: 0.2, schaut: t > tF ? cam : new V(0, 1.2, 0), hand: { l: h([-0.05, 0.42], 'faust'), r: h([0.05, 0.42], 'faust') }, gesicht: F.frech }, cam, t, 'lr'); m.g.position.set(0.46, -0.22, -0.6); m.zeige({ haltung: 'steht', richtung: -0.2, schaut: new V(0, 1.2, 0), hand: { l: h([-0.06, 0.85], 'faust'), r: h([0.06, 0.85], 'faust') }, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'schief' } }, cam, t, 'lr');
  } };
} });
export const teil3 = (plan) => [versuch(plan), schild(plan), nacht(plan)];
