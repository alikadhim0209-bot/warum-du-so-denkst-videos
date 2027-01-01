// Teil 2: Ups, Gericht, Nichts, fuenf Monate, Moebelwagen (Einstellung 9 bis 17)
import * as H from './pfaendung_hilfe.js';
const { THREE, V, klemm, weich, stoss, misch, Kamera, schnitte, mesh, mat, newId } = H, si = Math.sin;
function ups(R, plan, S) { // Filialleiter findet die Akte
  const o = H.halle(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o), d = H.direktor(li), ak = H.akte(), tt = H.tischtelefon(o.W), A = S.ab, E = S.bis, tU = plan.an('Ups') - 0.03, tK = plan.an('Kein Kredit') - 0.1; sc.add(d.g, ak, tt); tt.position.set(1.12, 0.77, 0.4); tt.rotation.y = -0.2; d.g.position.set(0.6, 0.02, -0.36);
  const B = new H.Bau(o.W); for (let i = 0; i < 9; i++) B.kasten('farbe', [0.36, 0.05, 0.28], [0.06 + 0.02 * ((i * 5) % 3), 0.797 + i * 0.053, 0.36], { c: [0xe8c86a, 0x8a62b8, 0xfbf3e0, 0xe8743a][i % 4], r: [0, 0.12 * (((i * 7) % 5) - 2) * 0.5, 0] }); sc.add(B.fertig());
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[A, [[A, [1.7, 1.75, 2.9], [0.62, 1.2, -0.3], 42], [tK, [1.45, 1.65, 2.35], [0.62, 1.22, -0.3], 42]]], [tK, [[tK, [0.6, 1.35, 2.15], [0.6, 0.9, -0.2], 40], [E, [0.6, 1.3, 1.8], [0.6, 0.91, -0.2], 40]]]], t), s = t - tU;
    if (i === 0) { const f = s > 0, ha = H.halteBlatt(d, ak, cam, { b: 0.66, y: 0.98, x: 0.0, tiefe: 0.5, kipp: 0.03 * si(t * 2) + (f ? 0.05 * si(s * 40) * Math.exp(-s * 4) : 0) }); ak.rotation.set(0, Math.PI + 0.35, 0); ak.visible = false; const bl = new V(0.6 + 0.02 * si(t * 1.7), 0.8, 0.5);
      d.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, koerper: 0.05, schaut: f ? cam : [0.3, 1.0, 1.6], nick: f ? 0 : 0.25, stoss: f ? 0.3 * Math.exp(-s * 5) * Math.cos(s * 16) : 0, versatz: [0, f ? 0.06 * Math.exp(-s * 6) * Math.abs(si(s * 14)) : 0], gesicht: f ? { augen: 'weit', brauen: 'hoch', mund: 'o' } : { augen: 'halb', brauen: 'skeptisch', mund: 'schief' }, schweiss: f ? 0.8 : 0, haelt: { l: { was: 'zettel', text: 'AKTE\nWALTER', kopffarbe: '#6a3aa0', breit: 24, hoch: 26 } }, hand: { l: { ziel: [-0.2, 0.82 + 0.015 * si(t * 3)], form: 'faust', vor: true }, r: { ziel: f ? [0.36, 1.0] : [0.2, 0.86 + 0.03 * si(t * 7)], form: f ? 'offen' : 'finger', vor: true } } }, cam, t); void ha; void bl;
    } else { const q = 0.01 * si(t * 21), ha = H.halteBlatt(d, ak, cam, { b: 0.66, y: 0.95 + q, tiefe: 0.3, kipp: 0.02 * si(t * 17) }); d.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, schaut: cam, blick: [0.5 * si(t * 3.2), 0.1], gesicht: { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, schweiss: 1, roetung: 0.3, hand: ha }, cam, t); }
    o.zeige(t, cam);
  } };
}
function gericht(R, plan, S) {
  const o = H.gericht(R, { schrift: 'GERICHT', richter: 'RICHTER', karte: { titel: 'AKTE', name: 'WALTER', fuss: 'STURBANK', n: 3, von: 4 }, hutbaum: false }), sc = o.scene, P = o.punkte, li = H.licht(o), cam = new Kamera(46), ri = H.richter(li), an = H.anwalt(li), w = H.walter(li), re = H.rechnung(), A = S.ab, E = S.bis, tR = plan.an('Und der Richter') - 0.1, tD = plan.an('Das zahlt'), tZ = plan.an('zahlt die'), tG = plan.an('viel Geld'); sc.add(ri.g, an.g, w.g, re.g); if (o.teile?.hammer) o.teile.hammer.visible = false; const rp = new V(...P.richter); ri.g.position.copy(rp);
  const K = o.kameras.richternah, k0 = new V(...K[0]), k1 = new V(...K[1]);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[A, [[A, [0.2, 1.45, 6.1], [0.0, 1.18, 2.6], 46], [tR, [0.0, 1.4, 5.7], [0.0, 1.12, 2.6], 46]]], [tR, [[tR, k0.toArray(), [k1.x, k1.y - 0.02, k1.z], K[2] + 8], [E, k0.clone().lerp(k1, 0.18).toArray(), k1.toArray(), K[2] + 8]]]], t);
    an.g.visible = w.g.visible = re.g.visible = i === 0;
    if (i === 0) { an.g.position.set(0.4, 0, 2.6); w.g.position.set(-0.5, 0, 2.5); const u = weich(tG - 0.35, tG + 0.75, t), d = new V(cam.position.x - 0.4, 0, cam.position.z - 2.6).normalize(); re.g.position.set(0.4, 1.02, 2.6).addScaledVector(d, 0.17); re.g.rotation.y = Math.atan2(d.x, d.z); re.stelle(u * 0.82); re.g.updateMatrixWorld(true); const q = (s) => ({ ziel: re.g.localToWorld(new V(s * 0.25, -0.03, 0.02)), form: 'faust', vor: true });
      an.zeige({ koerper: 0, schaut: cam, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'grinsen' }, hand: { l: q(-1), r: q(1) }, kopfneig: 0.04 * si(t * 3) }, cam, t); const e = weich(tG - 0.1, tG + 0.2, t);
      w.zeige({ koerper: 0.2, schaut: e > 0.5 ? [0.3, 0.7, 4.4] : cam, nick: 0.15 * e, gesicht: e > 0.5 ? { augen: 'weit', brauen: 'hoch', mund: 'o' } : { augen: 'offen', brauen: 'normal', mund: 'laecheln' }, haelt: { l: 'tasse' }, hand: { l: { ziel: [-0.24, 0.86 + 0.01 * si(t * 5)], form: 'faust', vor: true }, r: { ziel: [0.32, 0.72], form: 'offen' } }, stoss: 0.05 * e * si(t * 14) * Math.exp(-(t - tG) * 2) }, cam, t);
      ri.zeige({ gesicht: 'streng', kopfneig: 0.02 * si(t * 2) }, cam, t);
    } else { const hit = [tZ, plan.an('Bank', 3)]; let h = 0.35; for (const z of hit) { const s = t - z; if (s > -0.32 && s < 0.5) h = s < 0 ? misch(0.35, 1, weich(-0.32, -0.08, s)) * (1 - weich(-0.08, 0, s)) : 0.35 * weich(0.15, 0.5, s); }
      ri.zeige({ koerper: 0, schaut: cam, gesicht: { augen: 'wuetend', brauen: 'streng', mund: 'offen' }, sprechen: H.redet(plan, t, tD, E), haelt: { r: 'hammer' }, hand: { r: { ziel: [0.44, misch(0.76, 1.3, h)], form: 'faust', vor: true, ellbogen: 1 }, l: { ziel: [-0.4, 1.0 + 0.03 * si(t * 6)], form: 'finger', vor: true } }, stoss: -0.06 * (1 - h) }, cam, t); }
    o.zeige(t, cam);
  } };
}
function nichts(R, plan, S) { // Urteil landet im Papierkorb
  const o = H.halle(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o), d = H.direktor(li), ur = H.urteil(), A = S.ab, E = S.bis, tN = plan.an('Nichts') - 0.25, tt = H.tischtelefon(o.W); sc.add(d.g, ur, tt); tt.position.set(1.1, 0.77, 0.4); d.g.position.set(0.6, 0.02, -0.36); ur.scale.setScalar(0.62);
  const B = new H.Bau(o.W); B.rohr('metall', 0.2, 0.16, 0.42, [0, 0.21, 0], { c: 0x6a3aa0, n: 20 }); B.rohr('farbe', 0.17, 0.17, 0.01, [0, 0.424, 0], { c: 0x2a1c3a, n: 20 }); for (let i = 0; i < 5; i++) B.geo('farbe', new THREE.IcosahedronGeometry(0.075, 0), { p: [0.09 * Math.cos(i * 1.3), 0.43 + 0.02 * (i % 2), 0.09 * si(i * 1.3)], c: 0xfff6e6 }); const k = new THREE.Group(); k.add(B.fertig()); k.position.set(-0.42, 0, 0.75); sc.add(k); const ball = mesh(new THREE.IcosahedronGeometry(0.085, 1), mat(0xfffaf0, { flatShading: true }), { oid: newId() }); sc.add(ball);
  return { scene: sc, look: o.look, cam, zeige(t) {
    schnitte(cam, [[A, [[A, [-0.5, 1.75, 4.5], [0.3, 1.1, -0.1], 48], [E, [-0.2, 1.65, 3.9], [0.25, 1.05, -0.1], 48]]]], t); const kn = tN - 0.45, s = t - tN, f = 0.5, u = klemm(s / f), v = weich(tN + 0.55, tN + 0.9, t), L = new V(0.36, 1.06, 0.12), Z = new V(-0.42, 0.5, 0.75); let hand;
    if (t < kn) { hand = H.halteBlatt(d, ur, cam, { b: 0.39, y: 0.98, tiefe: 0.3, unten: -0.02 }); } else { ur.visible = false; const w = weich(tN - 0.15, tN, t), g = klemm((t - kn) / 0.3); hand = s < 0 ? { l: { ziel: [-0.07 + 0.03 * si(t * 40) * (1 - g * 0.5) - 0.2 * w, 1.0 + 0.1 * w], form: 'faust', vor: true }, r: { ziel: [misch(0.07, 0.34, w), 1.0], form: 'faust', vor: true } } : { l: { ziel: [misch(-0.4, -0.36, v), misch(0.98, 1.02, v)], form: 'offen', vor: true }, r: { ziel: [0.36, misch(0.95, 1.02, v) + 0.02 * si(t * 5)], form: 'offen', vor: true } }; }
    d.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, koerper: 0, schaut: t < kn ? cam : v > 0.5 ? cam : [-0.5, 0.8, 1.6], gesicht: v > 0.5 ? { augen: 'zu', brauen: 'hoch', mund: 'grinsen' } : t < kn ? { augen: 'halb', brauen: 'skeptisch', mund: 'schief' } : { augen: 'halb', brauen: 'frech', mund: 'laecheln' }, kopfneig: 0.05 * si(t * 4) * v, hand }, cam, t);
    ball.visible = t >= kn; if (s < 0) ball.position.copy(d.hand('l')).add(new V(0.03, 0.02, 0.06)); else ball.position.lerpVectors(L, Z, u).add(new V(0, 0.55 * Math.sin(Math.PI * u), 0)); if (s < 0) L.copy(ball.position); ball.rotation.set(s * 9 * (u < 1), 0, s * 7 * (u < 1)); ball.scale.setScalar(t < kn + 0.15 ? 0.5 + (t - kn) * 3.3 : 1); k.rotation.z = u >= 1 ? 0.1 * Math.exp(-(s - f) * 5) * si((s - f) * 26) : 0;
    o.zeige(t, cam);
  } };
}
function monate(R, plan, S) { // Walter wartet, der Kalender verliert fuenf Blaetter
  const o = H.stube(R, 'tag'), cam = new Kamera(46), li = H.licht(o), w = H.walter(li), A = S.ab, E = S.bis, t0 = plan.an('Kein Anruf') - 0.1, t1 = plan.an('lang') + 0.1; o.scene.add(w.g); w.g.position.set(-0.6, 0.02, H.SOFAKANTE); const Z = [0, 1, 2, 3, 4].map((i) => misch(t0, t1, i / 4));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[A, [[A, [0.55, 1.5, 2.5], [-0.55, 1.3, -1.7], 46], [E, [0.05, 1.5, 1.9], [-0.58, 1.35, -1.7], 46]]]], t); o.kalender(t, Z); const n = Z.filter((z) => t > z).length, l = Math.max(0, ...Z.map((z) => (t > z ? Math.exp(-(t - z) * 8) : 0))), m = weich(t0, t1, t);
    w.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, koerper: 0.05, schaut: n > 4 ? cam : [-0.3, 0.9, 0.6], nick: n > 4 ? 0 : 0.16, stoss: -0.2 * m + 0.08 * l, kopfneig: 0.14 * m + 0.02 * si(t * 2), gesicht: n > 2 ? { augen: 'muede', brauen: 'traurig', mund: 'traurig' } : { augen: 'offen', brauen: n ? 'skeptisch' : 'hoch', mund: 'zu' }, haelt: { r: 'telefon' }, hand: { r: { ziel: [0.22, 0.86 - 0.05 * m], form: 'faust', vor: true }, l: { ziel: [-0.24, 0.66 + 0.02 * Math.abs(si(t * 9))], form: 'finger', vor: true } } }, cam, t); o.zeige(t, cam);
  } };
}
function strasse(R, plan, S) {
  const o = H.bankstrasse(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o), a = H.moebelwagen(o), p1 = H.polizei1(li), p2 = H.polizei2(li), an = H.anwalt(li), w = H.walter(li), ur = H.urteil(), G = H.GH; sc.add(p1.g, p2.g, an.g, w.g, ur); const A = S.ab, E = S.bis, tM = plan.ende('Möbelwagen'), tP = plan.an('Zwei Polizisten') - 0.1, tA = plan.an('Und Walters Anwalt') - 0.15, tZ = plan.an('Mit einem') - 0.1, XE = 12.7;
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [A, [[A, [7.6, 1.5, -6.2], [9.9, 2.5, 9], 58], [tP, [8.3, 1.45, -5.2], [10.6, 2.3, 9], 58]]],
      [tP, [[tP, [8.2, 1.15, 1.5], [10.3, 1.35, 6.6], 56], [tZ, [9.0, 1.05, 2.2], [9.42, 1.3, 7.0], 50]]],
      [tZ, [[tZ, [9.3, 1.62, 4.0], [9.5, 1.06, 6.5], 46], [E, [9.42, 1.55, 4.4], [9.5, 1.04, 6.5], 46]]]], t);
    const u = klemm((t - A) / (tM - 0.1 - A)), x = XE - 13 * (1 - u) ** 2, br = t > tM - 0.1 ? Math.exp(-(t - tM + 0.1) * 4) * si((t - tM + 0.1) * 12) : 0; a.g.position.set(x, 0, 4.0); a.zeige({ strecke: x, nick: -0.045 * u * (u < 1) + 0.03 * br, bremslicht: i ? 0 : 1, zittern: 0.4, licht: i ? 0 : 1 }, t);
    for (const f of [p1, p2, an, w]) f.g.visible = false; ur.visible = false;
    const geh = (f, ab, x0, z0, x1, z1, dauer, p, steht) => { const q = klemm((t - ab) / dauer), s = Math.hypot(x1 - x0, z1 - z0) * q; if (t < ab) return; f.g.visible = true; f.g.position.set(misch(x0, x1, q), G, misch(z0, z1, q)); f.zeige(q < 1 ? { haltung: 'geht', laufphase: H.gang(s), richtung: 0.5, schaut: [8.6, 1.5, 3.4], ...p } : { ...p, ...steht }, cam, t); };
    if (i === 1) { const kopf = { gesicht: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' } };
      geh(p1, tP, 11.2, 6.4, 8.75, 7.4, 1.3, kopf, { schaut: cam, haltung: 'inhueften' }); geh(p2, tP + 0.3, 11.3, 6.5, 9.42, 7.6, 1.2, kopf, { schaut: cam, haltung: 'steht' });
      geh(an, tA, 11.3, 6.4, 10.05, 6.9, 0.9, { gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, haelt: { l: 'aktenkoffer' } }, { schaut: cam, hand: { l: { ziel: [-0.36, 0.5], form: 'faust' }, r: { ziel: [0.34, 0.74 + 0.02 * si(t * 4)], form: 'faust' } } });
    } else if (i === 2) { an.g.visible = w.g.visible = p1.g.visible = true; p1.g.position.set(8.95, G, 7.6); w.g.position.set(10.15, G, 7.1); an.g.position.set(9.5, G, 6.5); const k = weich(tZ, tZ + 0.3, t); p1.zeige({ schaut: cam, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, haltung: 'steht', kopfneig: 0.05 * si(t * 3) }, cam, t); w.zeige({ koerper: 0.1, schaut: cam, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'laecheln' }, haelt: { l: 'tasse' }, hand: { l: { ziel: [-0.22, 0.88], form: 'faust', vor: true }, r: { ziel: [0.3, 0.72], form: 'faust' } }, kopfneig: 0.05 * si(t * 4) }, cam, t);
      const ha = H.halteBlatt(an, ur, cam, { b: 0.62, y: misch(0.5, 0.78, k), tiefe: 0.35, kipp: 0.02 * si(t * 3), unten: 0.1 }); an.zeige({ schaut: cam, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, hand: ha, kopfneig: 0.03 * si(t * 4) }, cam, t); }
    o.zeige(t, cam);
  } };
}
export const teil2 = (plan) => { const a = (q, n) => plan.an(q, n); return [{ id: 'ups', ab: a('Irgendwann') - 0.1, bau: ups }, { id: 'gericht', ab: a('Aber Walters') - 0.1, bau: gericht }, { id: 'nichts', ab: a('Und was macht') - 0.1, bau: nichts }, { id: 'monate', ab: a('Kein Geld') - 0.12, bau: monate }, { id: 'strasse', ab: a('Dann hält') - 0.12, bau: strasse }]; };
