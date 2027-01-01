// Teil 1: Veranda, Postbote, Kisten jeden Tag, Schubkarre (Einstellung 1 bis 7)
import * as H from './muenzmeilen_hilfe.js';
const { V, W3, klemm, weich, stoss, misch, Kamera, schnitte, halte, krumm, KH, KB, EY, GY, halteNur } = H;
function strasse1(R, plan, S) {
  const o = H.strasse(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o), tim = H.tim(li), po = H.post(li), W = o.W; sc.add(tim.g, po.g);
  const a = (w, n) => plan.an(w, n), tB = a('Und gewinnt dabei') - 0.06, tC = a('Der Postbote versteht') - 0.12, tD = a('Jeden Tag schleppt') - 0.1, tE = a('Sein Rücken knackt') - 0.08, tK = a('knackt') + 0.08, tF = a('Und Tim') - 0.1, tA = a('nicht mal auf') - 0.05, tG = a('Er karrt sie') - 0.1, tH = S.bis, tDab = a('dabei'), tU = a('Für genau') + 0.1, tP = tU + 0.62, tR = tP + 0.16, tN = tR + 0.3, KP = new V(0.96, EY, 17.42), MP = new V(1.44, EY + 0.9, 17.72);
  H.wagen(o, 4.6, 3.3); const fa = H.fahne(o, 5.3, 12.1, Math.PI + 0.35);
  const k1 = H.kiste(), k2 = H.kiste(); sc.add(k1, k2);
  // Kistenberg auf dem Rasen: jeden Tag eine Reihe mehr
  const n = 3, T = (tE - tD) / n, tag = (j) => tD + (j + 0.86) * T, P = []; for (let j = 0; j < 4; j++) for (const p of H.wand(3.15, 0, 13.35, 4, 1, { seed: 3 + j })) P.push([p[0], j * KH, p[2], p[3], j < 1 ? -1e9 : tag(j - 1)]); const berg = new H.Stapel(sc, P, 0.35);
  const kr = H.karre(W); sc.add(kr.g); const voll = [[-0.3, 0, 0.0], [0.17, 0, 0.0], [0.19, KH, 0], [-0.28, KH, 0]].map(([x, y, z], i) => { const k = H.kiste(); k.position.set(x, 0.435 + y, z); k.rotation.y = 0.05 * ((i % 3) - 1); kr.k.add(k); return k; });
  const z1 = H.zacken(sc, 4, 2.6);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [0, [[0, [1.42, 1.62, 13.55], [1.42, 1.42, 17.7], 45], [tB, [1.42, 1.58, 14.15], [1.42, 1.44, 17.7], 45]]],
      [tB, [[tB, [2.35, 0.86, 14.3], [1.5, 1.24, 17.7], 52], [tC, [1.95, 0.9, 14.0], [1.5, 1.3, 17.7], 52]]],
      [tC, [[tC, [1.2, 1.72, 15.35], [0.95, 1.52, 17.7], 40], [tD, [0.75, 1.72, 15.15], [0.93, 1.54, 17.7], 40]]],
      [tD, [[tD, [1.9, 2.5, 17.35], [2.35, 0.75, 9.5], 56], [tE, [2.1, 2.3, 17.1], [2.4, 0.9, 9.5], 56]]],
      [tE, [[tE, [1.35, 1.15, 9.1], [2.0, 0.95, 13.2], 46], [tF, [1.6, 1.1, 9.4], [2.05, 0.95, 13.2], 46]]],
      [tF, [[tF, [1.5, 1.35, 8.4], [1.8, 0.98, 12.7], 46], [tG, [1.85, 1.3, 8.8], [1.78, 0.98, 12.7], 46]]],
      [tG, [[tG, [-0.85, 1.5, 12.3], [-0.78, 0.95, 7], 51], [tH, [1.5, 1.42, 12.1], [1.6, 0.95, 7], 51]]],
    ], t);
    tim.g.visible = i !== 2 && i !== 3 && i !== 4; po.g.visible = i < 5; k1.visible = i < 5; k2.visible = false; kr.g.visible = i >= 5; berg.zeige(t); z1(new V(), t, 1e9, cam);
    if (i < 3) for (const b of berg.L) b.k.visible = false; if (i === 5) berg.L.forEach((b, j) => (b.k.visible = j < 13)); if (i === 6) for (const b of berg.L) b.k.visible = false;
    if (i === 0) { // Geld gegen Kiste: erst sinkt die Kiste auf die Dielen, dann wandern die Scheine
      tim.g.position.set(1.93, EY, 17.72); po.g.position.set(0.93, EY, 17.72); const u = weich(0.5, 2.0, t), zi = 0.008 * Math.sin(t * 31), v = weich(tR, tN, t), nach = weich(tN + 0.04, tN + 0.3, t), hat = t > tN + 0.02, th = new V(misch(1.57, 1.49, u), EY + 0.86 + 0.02 * Math.sin(t * 5), 17.72).lerp(MP, v);
      tim.zeige({ koerper: 0.18, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, schaut: [0.93, 1.7, 17.72], haelt: hat ? null : { r: 'geldfaecher' }, hand: { r: { ziel: th.lerp(new V(1.58, EY + 0.74, 17.72), nach), form: hat && nach < 0.5 ? 'offen' : 'faust', vor: true }, l: { ziel: [-0.3, 0.66], form: 'faust' } }, stoss: 0.03 * Math.abs(Math.sin(t * 5)) }, cam, t);
      const hd = halte(po, k1, cam, { h: 0.66 + zi, dx: misch(-0.02, -0.04, u), kipp: 0.03 * Math.sin(t * 9) }); let q = 0.35 + 0.1 * Math.sin(t * 6), hands = hd;
      if (t > tU) { const g = klemm((t - tU) / (tP - tU)), e = g < 0.75 ? 0.6 * weich(0, 0.75, g, 1) : 0.6 + 0.4 * ((g - 0.75) / 0.25) ** 2, s = t - tP, w = s > 0 ? Math.sin(s * 24) * Math.exp(-s * 9) * 0.1 : 0; k1.position.lerp(KP, e); k1.rotation.set(0, misch(k1.rotation.y, Math.PI - 0.1, e), 0); k1.scale.set(1 + w * 0.5, 1 - w, 1 + w * 0.5); q = g < 1 ? 0.35 + 0.75 * weich(0, 0.75, g) : misch(1.1, 0.4, weich(0, 0.3, s)); const un = halteNur(k1); if (g > 0.75) for (const n of ['l', 'r']) un[n].ziel.y = Math.max(un[n].ziel.y, EY + 0.42); hands = t < tR ? un : { l: { ziel: hat ? MP.clone().lerp(new V(1.27, EY + 0.78, 17.72), nach) : new V(1.25, EY + 0.55, 17.72).lerp(MP, v), form: v > 0.9 ? 'faust' : 'offen', vor: true }, r: { ziel: [0.25, 0.72], form: 'offen' } }; }
      po.zeige({ ...krumm(q), hand: hands, haelt: hat ? { l: 'geldfaecher' } : null, gesicht: t > tR ? { augen: 'muede', brauen: 'traurig', mund: 'offen' } : { augen: 'gekniffen', brauen: 'traurig', mund: 'zaehne' }, schweiss: 0.8, kopfneig: 0.04 * Math.sin(t * 7), koerper: -0.12, schaut: t > tR ? [1.6, 1.3, 17] : undefined }, cam, t);
    } else if (i === 1) { // Kiste steht, der Postbote hat die Scheine, Tim jubelt
      k1.position.copy(KP); k1.rotation.set(0, Math.PI - 0.1, 0); k1.scale.set(1, 1, 1); tim.g.position.set(1.95, EY, 17.72); po.g.position.set(0.93, EY, 17.72); const hu = 0.1 * Math.abs(Math.sin((t - tB) * 7.5)), ho = weich(tB, tB + 0.22, t);
      tim.zeige({ koerper: 0.1, versatz: [0, hu], stoss: hu * 0.6 - 0.02, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, haelt: null, hand: { l: { ziel: [misch(-0.34, -0.5, ho), misch(0.7, 1.42, ho) + 0.06 * Math.sin(t * 15)], form: 'faust' }, r: { ziel: [misch(0.36, 0.47, ho), misch(0.74, 1.34, ho) + 0.06 * Math.sin(t * 15 + 1)], form: 'faust' } } }, cam, t);
      po.zeige({ ...krumm(0.4 - 0.2 * weich(tB + 0.3, tDab + 0.3, t)), haelt: { l: 'geldfaecher' }, hand: { l: { ziel: [-0.34, 0.78], form: 'faust', vor: true }, r: { ziel: [0.25, 0.74], form: 'offen' } }, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'offen' }, schweiss: 0.7, schaut: [1.98, 1.7, 17.7] }, cam, t);
    } else if (i === 2) { // versteht gar nichts: Geld in der Hand, Achselzucken
      k1.visible = false; po.g.position.set(0.93, EY, 17.72); const u = weich(tC + 0.5, tC + 0.9, t), zz = 0.05 * Math.sin(t * 8) * u;
      po.zeige({ haelt: { l: 'geldfaecher' }, hand: { l: { ziel: [-0.34, 0.8], form: 'faust', vor: true }, r: { ziel: [misch(0.3, 0.46, u), misch(0.7, 0.92, u) + zz], form: 'offen' } }, gesicht: { augen: 'weit', brauen: 'keine', mund: t > tC + 0.9 ? 'wellig' : 'o' }, kopfneig: misch(-0.1, 0.16, weich(tC + 0.6, tC + 1.3, t)), blick: [t < tC + 0.8 ? -0.5 : 0.25, t < tC + 0.8 ? 0.6 : -0.1], stoss: 0.02 * Math.sin(t * 5) }, cam, t);
    } else if (i === 3) { // drei Tage im Zeitraffer
      const j = Math.min(n - 1, Math.floor((t - tD) / T)), u = klemm((t - tD - j * T) / T), g = weich(0, 1, u, 1), z = misch(6.6, 12.35, klemm(u / 0.86)), weg = z; po.g.position.set(1.55 + 0.9 * klemm(u / 0.86), misch(0.02, GY, klemm((z - 11.5) / 0.25)), z);
      const frei = u > 0.86, hd = frei ? {} : { hand: halte(po, k1, cam, { h: 0.62 + 0.02 * Math.sin(weg * 7), kipp: 0.05 * Math.sin(weg * 7) }) }; if (frei) k1.visible = false;
      po.zeige({ haltung: 'geht', laufphase: weg / 0.96, koerper: 0.1, ...krumm(0.25 + 0.3 * j), ...hd, gesicht: { augen: j > 1 ? 'gekniffen' : 'muede', brauen: 'traurig', mund: 'zaehne' }, schweiss: 0.4 + 0.3 * j, kopfneig: 0.08 * Math.sin(weg * 7) }, cam, t);
    } else if (i === 4) { // Ruecken knackt, Seitenansicht
      po.g.position.set(1.75, GY, 12.62); const u = weich(tK - 0.1, tK + 0.02, t), q = misch(0.5, 0.95, u) + 0.12 * stoss(t, tK, 0.35), hd = halte(po, k1, cam, { h: misch(0.52, 0.3, u), dx: -0.36, tiefe: 0.06, kipp: 0.06 * Math.sin(t * 19) });
      po.zeige({ richtung: -1, ...krumm(q, -1), hand: hd, gesicht: t < tK ? { augen: 'muede', brauen: 'traurig', mund: 'zaehne' } : { augen: 'weit', brauen: 'keine', mund: 'zaehne' }, schweiss: 1, haltung: 'steht' }, cam, t); z1(new V(1.5, 1.2, 12.5), t, tK, cam, 0.75, 1.15, -0.7);
    } else if (i === 5) { // ungeoeffnet in die Karre
      kr.zeige(2.3, 12.2, Math.PI, 0, t, 0.0, GY); voll[2].visible = voll[3].visible = false; tim.g.position.set(1.28, GY, 12.6); const s = klemm((t - tA) / 0.42), ziel = new V(2.12, GY + 0.435 + KH, 12.2);
      if (t < tA) { const hd = halte(tim, k2, cam, { h: 0.66 + 0.1 * Math.abs(Math.sin(t * 6)), dx: -0.06, tiefe: 0.2 }); tim.zeige({ koerper: -0.15, hand: hd, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.08 * Math.sin(t * 6), stoss: 0.03 * Math.sin(t * 12) }, cam, t); }
      else { halte(tim, k2, cam, { h: 0.7, dx: -0.06, tiefe: 0.2 }); const von = k2.position.clone(), f = s * s * 0.5 + s * 0.5; k2.position.set(misch(von.x, ziel.x, f), misch(von.y, ziel.y, f * f) + 0.2 * Math.sin(Math.PI * f), misch(von.z, ziel.z, f)); k2.rotation.set(0, Math.PI, 0); if (s >= 1) { const w = Math.sin((t - tA - 0.42) * 24) * Math.exp(-(t - tA - 0.42) * 9) * 0.1; k2.scale.set(1 + w / 2, 1 - w, 1 + w / 2); }
        tim.zeige({ koerper: -0.2, hand: s < 1 ? { l: { ziel: [-0.5, 1.02], form: 'offen' }, r: { ziel: [0.05 - 0.3 * s, 1.0], form: 'offen' } } : { l: { ziel: [-0.34, 0.66 + 0.12 * Math.abs(Math.sin(t * 13))], form: 'offen' }, r: { ziel: [-0.14, 0.7 + 0.12 * Math.abs(Math.sin(t * 13 + 1.5))], form: 'offen' } }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, stoss: 0.03 * Math.sin(t * 13) }, cam, t); } k2.visible = true;
    } else { // Schubkarre ueber den Gehweg
      const x = misch(-0.9, 1.9, (t - tG) / (tH - tG)); voll[2].visible = voll[3].visible = true; kr.zeige(x + 0.45, 7.0, 0, x * 1, t, 0.14, 0.05); tim.g.position.set(x - 0.98, 0.05, 7.02);
      tim.zeige({ haltung: 'schiebt', laufphase: (x * 1.0) / 0.9, koerper: 0.5, hand: { r: { ziel: W3(kr.gv), form: 'faust', vor: true }, l: { ziel: W3(kr.gh), form: 'faust' } }, neigung: 0.12, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } }, cam, t);
    }
    fa(t); o.zeige(t, cam);
  } };
}
export const teil1 = (plan) => [{ id: 'strasse1', ab: 0, bau: strasse1 }];
