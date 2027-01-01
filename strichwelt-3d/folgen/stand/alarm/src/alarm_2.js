// Folge "alarm", Teil 2: der Einbruch von der Decke, Oma fluestert, warum das klappt
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { effekt } from './effekte.js';
import * as H from './alarm_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, Figur, PAPA, TOM, OMA, GL, KT, PH, PZ, F, schnitte, licht, TZ, variante } from './alarm_hilfe.js';
import { h, leute, stube, da } from './alarm_1.js';
const NL = () => licht('#c9d0f6', '#a8b4ff');

// ---------- 5: von der Decke ----------
const einbruch = (plan) => ({ id: 'einbruch', ab: plan.an('Am dritten') - 0.06, bau(R, plan, S) {
  const o = stube(R, { abend: 2 }), cam = new Kamera(46), { t: T, p, m } = leute(o, NL()), ba = H.band(o), wa = H.wache(o), si = H.sirene(o), se = H.seil(o); m.weg(); wa.g.position.set(-0.28, 1.72, H.ZW); si.g.position.set(0.5, 0, -1.35);
  const tD = plan.an('Von der') - 0.08, tN = plan.an('Nur noch', 2) - 0.06, tA = plan.an('Alarm') - 0.05, tR = plan.an('Papa rennt') - 0.04, tU = plan.an('Und hängt') - 0.06, tS = plan.an('selbst'), kl = effekt.glanz({ ort: [0, PH + 0.5, PZ], t0: tA, dauer: 0.4, groesse: 0.5, farbe: '#ffb0b0' }); o.add(kl.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.25, 0.9, 1.4], [0.0, 0.72, -0.8], 46], [tD, [-0.1, 0.9, 1.0], [0.0, 0.85, -0.8], 46]]],
      [tD, [[tD, [0.05, 1.1, 1.9], [0.0, 1.0, -0.8], 47], [tD + 0.45, [0.05, 1.15, 1.9], [0.0, 1.55, -0.8], 47], [tN, [0.05, 1.15, 1.7], [0.0, 1.4, -0.8], 47]]],
      [tN, [[tN, [-0.15, 1.05, 0.5], [0.0, 1.08, -0.8], 46], [tA, [-0.08, 1.03, 0.15], [0.02, 1.02, -0.8], 46]]],
      [tA, [[tA, [0.0, 1.05, 1.5], [0.0, 1.05, -0.8], 47], [tU, [0.0, 1.05, 1.75], [0.05, 1.02, -0.8], 47]]],
      [tU, [[tU, [0.0, 1.1, 1.9], [0.05, 1.05, -0.8], 46], [S.bis, [0.03, 1.1, 1.7], [0.08, 1.08, -0.8], 46]]]], t, { wackeln: 0.005, schlag: 0.6 * stoss(t, tA, 0.5, 6) + 0.5 * stoss(t, tS, 0.4, 7) });
    kl.zeige(t, cam); ba.g.visible = s < 4; ba.rolle(1, t); wa.zeige(t); wa.kopf.rotation.y = 0.5 * Math.sin(t * 1.6); si.zeige(t, t > tA ? 1 : 0); o.ro.zappel(t, t > tA ? 0.8 : 0.15);
    const ab = s < 2 ? 1 - weich(tD + 0.1, tN + 0.1, t) : s === 2 ? 0 : 0, pen = (s > 2 ? 0.09 : 0.02) * Math.sin(t * (s > 2 ? 7 : 2.5)) - (s === 4 ? 0.2 : s === 3 ? 0.12 * weich(tR, tU, t) : 0), yh = 1.13 + 0.95 * ab - (s === 2 ? 0.02 * weich(tN, tA, t) : 0); // Kopfhoehe
    const fy = yh + 0.87; se.m.visible = s > 0 || t > S.ab + 0.5; se.von(new V(pen, s === 0 ? misch(3, 0.98, weich(S.ab + 0.5, S.ab + 1.0, t)) : fy - 0.06, PZ + 0.12), new V(0, 3.1, PZ + 0.12)); o.scene.updateMatrixWorld();
    if (s === 0) T.weg(); else { const an = s === 2 ? weich(tN + 0.1, tA - 0.05, t) : 0, zi = 0.004 * Math.sin(t * 34), al = t > tA; H.kopfueber(T, new V(pen, yh + 0.17, PZ + 0.1), { haltung: 'steht', blick: al ? [0.3 * Math.sin(t * 6), 0] : [0, 0.9], hand: al ? { l: h(new V(pen - 0.3, yh + 0.1 + 0.05 * Math.sin(t * 15), PZ + 0.25), 'offen', { zeig: -2.2 }), r: h(new V(pen + 0.3, yh + 0.1 - 0.05 * Math.sin(t * 15), PZ + 0.25), 'offen', { zeig: -0.9 }) } : { r: h(new V(pen + misch(0.24, 0.105, 1 - ab) + zi, misch(yh - 0.02, PH + misch(0.68, 0.595, an), 1 - ab), PZ + 0.2), 'finger', { zeig: -2.3 }), l: h(new V(-0.24, yh + 0.12, PZ + 0.2), 'faust') }, gesicht: al ? F.platt : { augen: 'gross', brauen: 'streng', mund: 'klein' }, schweiss: al ? 0 : 1 }, cam, t); }
    if (s < 3) p.weg(); else if (s === 3) { const u = weich(tR - 0.1, tU, t); da(p, misch(1.05, 0.44, u), 0, -0.4); p.zeige({ haltung: 'rennt', richtung: -0.5, schaut: T.g.position.clone().add(new V(0, -0.8, 0)), hand: { l: h([-0.5, 1.0 + 0.06 * Math.sin(t * 16)], 'offen', { ellbogen: 1 }), r: h([0.36, 1.1 - 0.06 * Math.sin(t * 16)], 'offen') }, gesicht: { augen: 'weit', brauen: 'wuetend', mund: 'schrei' } }, cam, t); }
    else { const w = Math.sin(t * 13) * (1 - 0.7 * weich(S.bis - 0.9, S.bis - 0.3, t)); da(p, 0.36, -0.12, -0.5); p.zeige({ haltung: 'steht', richtung: -0.1, dreh: 0.05 * w, schaut: t > S.bis - 0.9 ? cam : undefined, blick: [w, -0.5], hand: { l: h([-0.14, 0.8], 'faust'), r: h([0.14, 0.72], 'faust') }, gesicht: t > S.bis - 0.9 ? { augen: 'halb', brauen: 'traurig', mund: 'wellig' } : { augen: 'weit', brauen: 'wuetend', mund: 'zaehne' }, vorne: H.umwickelt(t) }, cam, t); }
  } };
} });

// ---------- 6: Oma ----------
const oma = (plan) => ({ id: 'oma', ab: plan.an('Dann kommt') - 0.06, bau(R, plan, S) {
  const o = stube(R), cam = new Kamera(46), { t: T, p, m } = leute(o), ba = H.band(o), wa = H.wache(o), TA = new H.AmTisch(TOM, { groesse: GL, licht: licht() }).dazu(o); p.weg(); wa.g.position.set(-0.28, 1.72, H.ZW);
  const ta = new THREE.Group(), tb = H.tischbau(o.W).tisch; ta.add(tb); o.add(ta); const blatt = H.malflaeche(0.34, 0.25, (c, w, hh, k) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, hh); c.lineWidth = 9; c.lineCap = 'round'; const S2 = (f, pts) => { c.strokeStyle = f; c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * w, y * hh)); c.stroke(); }; if (k > 0) { c.strokeStyle = '#ffc21e'; c.beginPath(); c.arc(w * 0.2, hh * 0.25, w * 0.08, 0, 7); c.stroke(); } if (k > 1) S2('#43b45a', [[0.05, 0.85], [0.95, 0.85]]); if (k > 2) S2('#e8404a', [[0.5, 0.85], [0.5, 0.5], [0.66, 0.3], [0.82, 0.5], [0.82, 0.85]]); if (k > 3) S2('#e8404a', [[0.5, 0.5], [0.82, 0.5]]); }, { px: 1100, leucht: 0.3 }); blatt.rotation.x = -Math.PI / 2 + 0.15; blatt.position.set(0.04, H.TY + 0.03, TZ + 0.1); ta.add(blatt); ta.position.z = 0.45;
  const tB = plan.an('Kein Band') - 0.06, tK = plan.an('Keine Kamera') - 0.06, tSa = plan.an('Sie sagt') - 0.08, tL = plan.an('Lass den') - 0.06, tT = plan.an('Und Tom') - 0.08, tZ = plan.an('Zuckt') - 0.06, tM = plan.an('Und malt') - 0.08;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.1, 1.1, 2.0], [0.12, 0.95, -0.7], 46], [tK, [0.05, 1.1, 1.75], [0.08, 0.95, -0.7], 46]]],
      [tK, [[tK, [-0.05, 1.35, 0.9], [-0.1, 1.4, -1.6], 46], [tSa, [-0.05, 1.35, 0.5], [0.02, 1.36, -1.6], 46]]],
      [tSa, [[tSa, [0.1, 0.95, 1.6], [0.06, 0.78, -0.5], 46], [tT, [0.06, 0.92, 1.05], [0.04, 0.78, -0.5], 46]]],
      [tT, [[tT, [0.0, 0.85, 1.25], [0.02, 0.7, -0.5], 46], [tM, [0.0, 0.83, 1.0], [0.02, 0.7, -0.5], 46]]],
      [tM, [[tM, [0.35, 1.2, 2.0], [0.02, 0.72, 0.0], 46], [S.bis, [0.25, 1.15, 1.8], [0.02, 0.74, 0.0], 46]]]], t);
    o.ro.zappel(t, 0.25); const ab = weich(tB + 0.1, tB + 0.5, t), kw = weich(tK + 0.25, tK + 0.55, t); ba.g.visible = s === 0; ba.rolle(1 - ab, t); wa.g.visible = s < 2; wa.zeige(t); wa.g.position.set(misch(-0.28, -0.08, kw), misch(1.72, 1.28, kw), misch(H.ZW, -1.3, kw)); wa.g.rotation.z = -0.6 * kw; ta.visible = s === 4; blatt.userData.male(Math.floor(klemm((t - tM) / 0.8) * 4.9)); o.scene.updateMatrixWorld();
    if (s === 0) { const hx = misch(0.42, 0.34, ab); da(m, 0.42, 0, -0.75); m.zeige({ haltung: 'steht', richtung: -0.15, schaut: t < tB ? cam : new V(hx, 0.6, -0.4), hand: { l: h(new V(t < tB ? 0.2 : hx - 0.1, t < tB ? 0.7 : 0.62, -0.42), 'faust'), r: h([0.3, 0.85], 'faust') }, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'laecheln' } }, cam, t); } else if (s === 1) { const k = wa.g.position; da(m, 0.34, 0, -1.45); m.zeige({ haltung: 'steht', richtung: -0.3, schaut: kw > 0.7 ? cam : k, hand: { l: h(new V(k.x + 0.02, k.y - 0.1, k.z + 0.2), 'faust', { ellbogen: 1 }), r: h([0.3, 0.85], 'faust') }, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'laecheln' } }, cam, t); }
    else if (s === 2) { da(m, 0.27, 0, -0.6); m.zeige({ haltung: 'kniet', richtung: -0.3, neigung: -0.05, schaut: T.g.position.clone().add(new V(0.1, 0.78, 0)), hand: { l: h(new V(0.02, 0.44, -0.35), 'faust', { ellbogen: 1 }), r: h([0.3, 0.85], 'faust') }, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'klein' }, sprechen: 0.6 * redet(plan, t, tL, tT) }, cam, t); } else m.weg();
    if (s === 4) { T.weg(); const ph = t * 9; TA.g.position.set(0, 0.17, 0.45 + TZ - 0.5); TA.zeige({ haltung: 'steht', schaut: blatt.getWorldPosition(new V()), hand: { r: h(new V(0.06 + 0.06 * Math.sin(ph), H.TY + 0.1, 0.45 + TZ + 0.1 + 0.03 * Math.cos(ph)), 'faust'), l: h(new V(-0.17, H.TY + 0.04, 0.45 + TZ + 0.05), 'offen') }, haelt: { r: 'stift' }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' } }, cam, t, 'lr'); return; } TA.weg();
    const zu = weich(tZ, tZ + 0.25, t) * (1 - weich(tZ + 0.8, tZ + 1.1, t)); da(T, s === 2 ? -0.2 : s === 3 ? 0.02 : -0.32, 0, s < 2 ? -0.3 : -0.5); if (s === 1) { T.weg(); return; }
    T.zeige({ haltung: 'steht', richtung: s === 2 ? 0.15 : 0, schaut: s === 0 ? m.g.position.clone().add(new V(0, 1.4, 0)) : cam, hand: s === 3 ? { l: h([misch(-0.13, -0.24, zu), misch(0.34, 0.5, zu)], 'offen', { zeig: 2.2 }), r: h([misch(0.13, 0.24, zu), misch(0.34, 0.5, zu)], 'offen', { zeig: 0.9 }) } : { l: h([-0.13, 0.34], 'faust'), r: h([0.12, 0.34], 'faust') }, versatz: [0, 0.03 * zu], gesicht: s === 3 ? { augen: zu > 0.3 ? 'zu' : 'halb', brauen: 'hoch', mund: 'klein' } : { augen: 'gross', brauen: 'hoch', mund: s === 2 ? 'laecheln' : 'klein' }, kopfneig: 0.14 * zu }, cam, t);
  } };
} });

// ---------- 7: warum? ----------
const warum = (plan) => ({ id: 'warum', ab: plan.an('Warum') - 0.06, bau(R, plan, S) {
  const o = stube(R), cam = new Kamera(46), { t: T, p, m } = leute(o), fu = H.funkeln(18, 0.5); o.add(fu.g); fu.g.position.set(0, PH - 0.1, PZ + 0.15);
  const str = new THREE.Group(); for (let i = 0; i < 12; i++) { const q = new THREE.Mesh(new THREE.CircleGeometry(2.2, 3, i * 0.5236, 0.26), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.55, depthWrite: false })); q.userData.kind = 'noink'; str.add(q); } str.position.set(0, 1.0, H.ZW + 0.12); o.add(str);
  const fr = H.tafel(0.3, 0.34, [['?', 1]], { grund: '#ffd21e', farbe: '#1c1320', rand: '#1c1320', px: 900, leucht: 0.3, radius: 0.15 }); o.add(fr);
  const tR = plan.an('Bei der') - 0.06, tAe = plan.an('So viel') - 0.06, tH = plan.an('Dann muss') - 0.05, tHa = plan.an('Hammer') - 0.05, tL = plan.an('Beim leisen') - 0.06, tF = plan.an('fehlt'), tAl = plan.an('Also denkt') - 0.06, tG = plan.an('So toll');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.08, 0.95, 1.75], [-0.06, 0.78, -0.7], 46], [tR, [-0.08, 0.92, 1.5], [-0.07, 0.78, -0.7], 46]]],
      [tR, [[tR, [-0.1, 0.8, 1.9], [0.02, 1.05, -0.6], 48], [tAe, [-0.08, 0.72, 1.6], [0.02, 1.08, -0.6], 48]]],
      [tAe, [[tAe, [0.1, 0.85, 0.9], [-0.15, 0.72, -0.5], 46], [tH, [0.08, 0.84, 0.75], [-0.15, 0.72, -0.5], 46]]],
      [tH, [[tH, [-0.05, 0.85, 1.75], [-0.05, 0.85, -0.7], 46], [tL, [0.0, 0.82, 1.95], [0.0, 0.92, -0.7], 46]]],
      [tL, [[tL, [0.1, 0.95, 1.9], [0.04, 0.8, -0.6], 46], [tAl, [0.06, 0.92, 1.6], [0.02, 0.8, -0.6], 46]]],
      [tAl, [[tAl, [0.0, 0.9, 1.5], [-0.08, 0.76, -0.6], 46], [S.bis, [-0.1, 0.86, 1.3], [-0.14, 0.74, -0.6], 46]]]], t, { wackeln: 0.005, schlag: 0.5 * stoss(t, tHa, 0.5, 6) });
    const gr = s === 3 ? 1 + 0.75 * H.feder(klemm((t - tHa + 0.05) / 0.6)) + 0.25 * weich(tH, tHa - 0.1, t) : s === 5 ? misch(1, 0.5, weich(tG, tG + 0.9, t)) : 1; o.ro.g.scale.setScalar(gr); o.ro.zappel(t, s === 3 ? 1.3 : s === 5 ? 0.1 : 0.4); o.ro.kopf.rotation.x = s === 5 ? 0.35 * weich(tG, tG + 0.9, t) : 0; str.visible = s === 3; str.rotation.z = t * 0.5; fu.zeige(s === 3 ? 1.3 : 0, t, cam); o.po.visible = o.ro.g.visible = s !== 2; fr.visible = s === 0; fr.position.set(0, 1.42 + 0.03 * Math.sin(t * 5), -0.7); fr.rotation.z = 0.1 * Math.sin(t * 4); fr.scale.setScalar(Math.max(0.01, H.feder(klemm((t - S.ab) / 0.4)))); o.scene.updateMatrixWorld();
    if (s === 1 || s === 2) { const w = Math.sin(t * 13); if (s === 2) p.weg(); else da(p, s === 1 ? 0.18 : 0.42, s === 1 ? 0 : -0.1, s === 1 ? -1.25 : -0.95); p.g.scale.setScalar(s === 1 ? 1.45 : 1); if (s === 1) p.zeige({ haltung: 'steht', richtung: -0.15, neigung: -0.06, schaut: T.g.position.clone().add(new V(0, 0.8, 0)), hand: { l: h([-0.48, 1.35 + 0.05 * w], 'finger', { zeig: 1.57, ellbogen: 1 }), r: h([0.34, 0.9], 'faust') }, gesicht: F.sauer, sprechen: 0.6 * Math.abs(w) }, cam, t); } else { p.g.scale.setScalar(1); p.weg(); }
    if (s === 4) { da(m, 0.42, 0, -0.9); m.zeige({ haltung: 'steht', richtung: -0.25, schaut: T.g.position.clone().add(new V(0, 0.8, 0)), hand: { l: h([-0.26, 0.75], 'faust'), r: h([0.26, 0.75], 'faust') }, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'laecheln' }, kopfneig: 0.05 * Math.sin(t * 3) }, cam, t); } else m.weg();
    const gae = s === 5 ? weich(tG + 0.55, tG + 0.8, t) : 0; da(T, s === 2 ? -0.18 : s === 3 ? -0.3 : -0.32, 0, s === 3 ? -0.15 : -0.35); const P = [
      { richtung: 0.25, blick: [0.9, 0.5], gesicht: F.staunt, kopfneig: 0.12 * Math.sin(t * 3), hand: { l: h([-0.13, 0.34], 'faust'), r: h([0.2, 0.42], 'offen') } },
      { blick: [0.5, 1], gesicht: F.platt, stoss: -0.12 + 0.02 * Math.sin(t * 30), hand: { l: h([-0.13, 0.34], 'faust'), r: h([0.13, 0.34], 'faust') } },
      { schaut: t > tAe + 0.35 ? cam : undefined, blick: [0.7, 0.6], gesicht: { augen: 'offen', brauen: 'skeptisch', mund: 'klein' }, hand: { l: h([-0.13, 0.34], 'faust'), r: h([0.08, 0.5], 'finger', { zeig: 1.9 }) } },
      { richtung: 0.35, blick: [0.9, 0.9], gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'offen' }, hand: { l: h([-0.27, 0.46 + 0.05 * Math.sin(t * 12)], 'offen', { zeig: 2.4 }), r: h([0.27, 0.46 - 0.05 * Math.sin(t * 12)], 'offen', { zeig: 0.7 }) }, versatz: [0, 0.05 * Math.abs(Math.sin(t * 9))] },
      { gier: 0.5 * Math.sin((t - tL) * 4.5), blick: [Math.sin((t - tL) * 4.5), 0], gesicht: { augen: 'offen', brauen: 'hoch', mund: 'klein' }, hand: { l: h([-0.2, 0.46], 'offen', { zeig: 2.2 }), r: h([0.2, 0.46], 'offen', { zeig: 0.9 }) } },
      { richtung: 0.25 * (1 - gae), blick: [0.9 * (1 - gae), 0.4], gesicht: gae > 0.3 ? { augen: 'zu', brauen: 'hoch', mund: 'o' } : { augen: 'halb', brauen: 'skeptisch', mund: 'schief' }, hand: { l: h([-0.13, 0.34], 'faust'), r: h(gae > 0.3 ? [0.09, 0.52] : [0.13, 0.34], gae > 0.3 ? 'offen' : 'faust') }, stoss: 0.08 * gae }][s]; T.zeige({ haltung: 'steht', richtung: s === 2 ? 0 : 0.2, ...P }, cam, t);
  } };
} });
export const teil2 = (plan) => [einbruch(plan), oma(plan), warum(plan)];
