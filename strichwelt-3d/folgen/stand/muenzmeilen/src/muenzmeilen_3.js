// Teil 3: Kiste auf den Fuss, die ganze Strasse macht mit, Staatslager, Flugzeug (Einstellung 19 bis 24)
import * as H from './muenzmeilen_hilfe.js';
const { V, W3, klemm, weich, stoss, misch, Kamera, schnitte, halte, krumm, KH, KB, redet, TOR, TX, PX, SITZ, GY, halteNur } = H;
function strasse3(R, plan, S) {
  const o = H.strasse(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o), tim = H.tim(li), po = H.post(li), W = o.W; sc.add(tim.g, po.g); H.wagen(o, 4.6, 3.3);
  const t0 = S.ab, tL = plan.an('fällt die Kiste') + 0.05, tF = plan.an('auf den Fuß') + 0.28, t1 = plan.an('Das haben Leute') - 0.1, tE = S.bis, k = H.kiste(); sc.add(k); const z1 = H.zacken(sc, 7);
  const berg = new H.Stapel(sc, [...H.wand(3.15, 0, 13.35, 4, 7, { seed: 3 }), ...H.wand(1.55, 0, 13.45, 2, 8, { seed: 9 })]); berg.zeige(0);
  const kv = new V(1.48, 1.16, 12.35), fl = new H.Flieger(sc, { ort: () => kv, t0: t0 - 2.3, t1: t0 - 0.6, n: 22, hin: [0, 1.9, 0.35], breit: 1.1, skala: 1.05 });
  // Nachbarn mit Kisten und Karren, beide Strassenseiten
  const P = [], L = []; for (const [x, z, a, b] of [[-7, 11.2, 3, 4], [-10.2, 9.6, 2, 5], [-16, 11.0, 4, 6], [-20, 9.4, 2, 5], [-25, 11, 4, 6], [-6.5, -9.2, 4, 5], [-13, -9.3, 3, 6], [-20, -9.1, 4, 4], [-28, -9.2, 4, 6]]) P.push(...H.wand(x, 0.02, z, a, b, { seed: Math.abs(x | 0) + 2, r: -Math.PI / 2 })); const vor = new H.Stapel(sc, P.map((p, i) => [...p.slice(0, 4), t1 - 1 + (i % 29) * 0.05])); 
  H.PASSANTEN.slice(0, 7).forEach((l, i) => { const f = new H.Figur(l, { licht: li }), s = 1; sc.add(f.g); const e = { f, x: [-4.4, -5.0, -6.6, -8.4, -11.5, -14, -17][i], z: [7.3, 9.1, 8.6, 7.1, 8.3, 7.2, 8.6][i], v: i ? (i % 2 ? 1.0 : -1.0) : 0.7, art: i % 3 }; if (e.art !== 1) { e.kr = H.karre(W); sc.add(e.kr.g); for (const [x, y] of [[-0.3, 0], [0.18, 0], [-0.05, KH]]) { const q = H.kiste(); q.position.set(x, 0.435 + y, 0); e.kr.k.add(q); } } else { e.k = H.kiste(); sc.add(e.k); } L.push(e); });
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [1.25, 0.85, 8.6], [1.34, 1.02, 12.4], 55], [tF, [1.2, 0.8, 9.0], [1.3, 0.98, 12.4], 55], [t1, [1.2, 0.8, 8.8], [1.28, 1.02, 12.4], 55]]],
      [t1, [[t1, [1.2, 1.9, 9.0], [-9, 0.9, 8.6], 52], [tE, [2.0, 3.9, 9.9], [-9, 0.3, 8.6], 52]]],
    ], t); const A = i === 0; tim.g.visible = po.g.visible = A; berg.L.forEach((b) => (b.k.visible = A)); fl.zeige(t); if (!A) fl.L.forEach((e) => (e.m.visible = false)); vor.zeige(A ? -1e9 : t); z1(new V(), t, 1e9, cam); for (const e of L) { e.f.g.visible = !A; if (e.kr) e.kr.g.visible = !A; if (e.k) e.k.visible = !A; } k.visible = A;
    if (A) {
      po.g.position.set(1.0, GY, 12.5); tim.g.position.set(2.02, GY, 12.45); const s = t - tF, auf = s > 0;
      if (t < tL) { const u = weich(t0, tL, t), zi = 0.01 * Math.sin(t * 38), hd = halte(po, k, cam, { h: misch(0.62, 0.5, u) + zi, dx: 0.1, kipp: 0.05 * Math.sin(t * 15) * (1 + u) }); po.zeige({ ...krumm(0.5), koerper: 0.1, hand: hd, schaut: [1.3, 2.6, 12], gesicht: { augen: 'weit', brauen: 'keine', mund: 'staunen' }, schweiss: 0.8 }, cam, t); }
      else { // rutscht aus den Haenden, landet mit der linken Unterkante auf dem Schuh, liegt dort kurz; dann reisst er den Fuss heraus und huepft
        const h = (t - tL) / (tF - tL), LZ = 0.5, frei = s > LZ, U = new V(0.735, GY + 0.1, 12.3), RZ = -0.2; halte(po, k, cam, { h: 0.5, dx: 0.1 }); const A0 = k.position.clone(), ry = k.rotation.y;
        if (!auf) { const w = h < 0.72 ? (h / 0.72) * 0.14 : 0.14 + 0.86 * ((h - 0.72) / 0.28) ** 2; k.position.lerpVectors(A0, U, w); k.rotation.set(0, ry, misch(-0.25 * Math.sin(h * 9) * (1 - h), RZ, w), 'YXZ'); }
        else { const d = frei ? weich(LZ, LZ + 0.12, s, 1) : 0, p = 0.05 * Math.sin(klemm(s / 0.14) * Math.PI); k.position.set(U.x, misch(U.y, GY, d) + p, U.z); k.rotation.set(0, ry, misch(RZ, 0, d), 'YXZ'); }
        const hs = Math.max(0, s - LZ), hu = frei ? 0.15 * Math.abs(Math.sin(hs * 8.5)) : 0, zieh = frei ? weich(0, 0.14, hs) : 0, wk = Math.sin(t * 34) * 0.015;
        po.zeige({ koerper: 0.05, versatz: [0, hu], ...(auf ? { stoss: frei ? 0 : 0.1 * Math.exp(-s * 6) } : krumm(0.5 + 0.3 * h)), fuss: { r: [misch(auf ? 0.17 : 0.13, 0.2, zieh), zieh * (0.3 + hu)], l: [-0.1, hu] }, hand: auf ? { l: { ziel: [-0.5, 1.02 + wk], form: 'offen' }, r: { ziel: [0.5, 1.0 - wk], form: 'offen' } } : halteNur(k, 'offen'), gesicht: auf ? { augen: s < 0.22 ? 'weit' : 'gekniffen', brauen: s < 0.22 ? 'keine' : 'hoch', mund: s < 0.16 ? 'zaehne' : 'schrei' } : { augen: 'weit', brauen: 'keine', mund: 'zaehne' }, roetung: auf ? klemm(s * 4) : 0, schweiss: 1, kopfneig: frei ? 0.12 * Math.sin(t * 16) : 0, schaut: s < 0.22 ? [0.7, 0.3, 11.5] : undefined }, cam, t); z1(new V(0.8, GY + 0.1, 12.2), t, tF, cam, 0.5, 1.1, 0.5); }
      const e = t > tF; tim.zeige({ koerper: 0.2, haelt: { r: H.KARTE }, hand: { r: { ziel: [0.46, 0.96], form: 'faust', vor: true }, l: { ziel: [-0.3, 0.64], form: 'faust' } }, gesicht: e ? { augen: 'weit', brauen: 'hoch', mund: 'zaehne' } : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, schaut: [0.9, 1.3, 12], stoss: e ? 0.1 * Math.exp(-(t - tF) * 6) : 0.02 * Math.sin(t * 6), kopfneig: e ? -0.08 : 0.03 * Math.sin(t * 5) }, cam, t);
    } else for (const e of L) { const x = e.x + e.v * (t - t1), d = e.v > 0 ? 1 : -1; if (e.kr) { e.kr.zeige(x + d * 1.4, e.z, d > 0 ? 0 : Math.PI, x * d, t, 0.14, 0.05); e.f.g.position.set(x, 0.05, e.z + 0.02); e.f.zeige({ haltung: 'schiebt', laufphase: (x * d) / 0.9, nach: new V(x + d * 8, 1, e.z), hand: { r: { ziel: W3(d > 0 ? e.kr.gv : e.kr.gh), form: 'faust' }, l: { ziel: W3(d > 0 ? e.kr.gh : e.kr.gv), form: 'faust' } }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } }, cam, t); } else { e.f.g.position.set(x, 0.05, e.z); const hd = halte(e.f, e.k, cam, { h: 0.6 + 0.02 * Math.sin(x * 9) }); e.f.zeige({ haltung: 'geht', laufphase: (x * d) / 0.96, hand: hd, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, stoss: -0.05 }, cam, t); } }
    o.zeige(t, cam);
  } };
}
function lager(R, plan, S) {
  const o = H.lager(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o, { ton: '#f4f6ff' }), st = new H.Figur({ ...H.STAAT }, { licht: li }); sc.add(st.g); const t0 = S.ab, tM = plan.an('kommen ja alle'), t1 = plan.an('2011 ist Schluss') - 0.1, tZ = plan.an('Schluss damit'), tE = S.bis, v = 1.25, [tx] = TOR;
  const band = Array.from({ length: 13 }, (_, i) => { const k = H.kiste(), g = new H.THREE.Group(), q = H.schildTafel(0.4, 0.13, 'ZURÜCK', '#e2202e', '#ffffff', { px: 600, leucht: 0.3 }); q.position.set(0, 0.245, H.KT / 2 + 0.004); q.rotation.z = 0.12; g.add(k, q); sc.add(g); return g; });
  const hauf = new H.Stapel(sc, [...H.wand(-1.75, 0, -1.55, 3, 5, { seed: 4, ab: (i, j) => (j < 1 ? -1e9 : t0 + 0.5 + j * 0.55 + i * 0.13) }), ...H.wand(1.95, 0, -1.35, 3, 6, { seed: 8, ab: (i, j) => (j < 2 ? -1e9 : t0 + 0.3 + j * 0.45 + i * 0.13) })], 0.5);
  // roter Knopf auf einer Saeule
  const B = new H.Bau(o.W), kx = 1.02, kz = -1.55; B.kasten('metall', [0.2, 0.92, 0.2], [0, 0.46, 0], { c: 0xf2b632 }); B.kasten('farbe', [0.28, 0.05, 0.28], [0, 0.945, 0], { c: 0x24222c }); const sae = B.fertig(); sae.position.set(-0.62, 0, -1.0); sc.add(sae); const kn = H.mesh(new H.THREE.SphereGeometry(0.1, 20, 10, 0, 6.3, 0, 1.57), H.mat(0xe2202e, { roughness: 0.3, emissive: 0x7a0a10, emissiveIntensity: 0.5 }), { oid: H.newId(), p: [-0.62, 0.97, -1.0] }); sc.add(kn);
  const staub = H.effekt.staub ? null : null;
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [-0.35, 1.5, 3.9], [0.05, 1.15, -1], 48], [t1, [-0.3, 1.45, 3.0], [-0.1, 1.18, -1], 48]]],
      [t1, [[t1, [-0.3, 1.5, 3.3], [-0.2, 1.32, -2], 54], [tE, [-0.25, 1.45, 2.8], [-0.17, 1.36, -2], 54]]],
    ], t, { wackeln: 0.005, boden: 0.1, schlag: -0.9 * stoss(t, tZ + 0.02, 0.3) }); const zu = i ? klemm((t - tZ + 0.22) / 0.22) ** 2 : 0, pr = i ? weich(tZ - 0.5, tZ - 0.3, t) : 0; o.stelle(zu, i ? Math.min(t, tZ - 0.2) * v : t * v); hauf.zeige(t); sae.visible = kn.visible = i === 1; kn.scale.y = 1 - 0.55 * pr;
    band.forEach((g, j) => { const T = i ? Math.min(t, tZ - 0.2) : t, w = (((j * 0.5 + T * v) % 6.5) + 6.5) % 6.5, z = -4.7 + w; g.visible = z < 1.5 && !(i && zu > 0.3 && z < -2.9 && z > -3.4); g.position.set(tx + 0.03 * Math.sin(j * 5), 0.625, z); g.rotation.y = 0.1 * Math.sin(j * 3.1); });
    const u = t > tM; st.g.position.set(i ? -1.08 : -0.62, 0, i ? -1.1 : -0.75);
    if (!i) st.zeige({ koerper: 0.25, schaut: u ? undefined : [0.5, 0.9 + 0.1 * Math.sin(t * 3), -0.2], haelt: { l: 'klemmbrett' }, hand: { l: { ziel: [-0.22, 0.84], form: 'faust', vor: true }, r: u ? { ziel: [0.42, 0.9 + 0.03 * Math.sin(t * 20)], form: 'offen' } : { ziel: [0.3, 0.86 + 0.015 * Math.sin(t * 9)], form: 'finger', zeig: 0.1 } }, gesicht: u ? { augen: 'weit', brauen: 'keine', mund: 'staunen' } : { augen: 'halb', brauen: 'skeptisch', mund: 'klein' }, stoss: 0.16 * Math.exp(-Math.max(0, t - tM) * 6) * u, schweiss: u ? 0.8 : 0, kopfneig: 0.05 * Math.sin(t * 3) }, cam, t);
    else st.zeige({ koerper: 0.35, hand: { r: { ziel: [0.45, misch(1.3, 1.02, pr)], form: 'offen', vor: true }, l: { ziel: [-0.28, 0.64], form: 'faust' } }, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' }, roetung: 0.7, stoss: -0.1 * pr + 0.1 * stoss(t, tZ, 0.35), kopfneig: 0.04 * Math.sin(t * 9) }, cam, t); o.zeige(t, cam);
  } };
}
function flug(R, plan, S) {
  const o = H.kabine(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o, { ton: '#fffaf0' }), tim = H.tim(li), po = H.post(li); sc.add(tim.g, po.g); const a = (w, n) => plan.an(w, n), t0 = S.ab, tW = a('Und wer sitzt'), t1 = plan.an('Der Postbote', 4) - 0.08, tS = a('Ich hab mitbestellt'), tSe = plan.ende('Ich hab mitbestellt'), tK = a('Knack') + 0.04, tE = S.bis, k = H.kiste(); sc.add(k); const z1 = H.zacken(sc, 4, 2.0);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [0.12, 1.3, 2.1], [-0.72, 1.03, 0.2], 48], [a('Ans Meer') + 0.3, [0.15, 1.3, 2.35], [-0.86, 1.02, 0.2], 48], [tW + 0.2, [0.12, 1.3, 2.5], [-0.7, 0.98, 0.2], 48], [t1, [0.12, 1.28, 2.35], [-0.56, 1.0, 0.2], 48]]],
      [t1, [[t1, [0.06, 1.42, 3.5], [-0.01, 1.08, 0], 45], [tE, [0.02, 1.4, 3.95], [-0.01, 1.1, 0], 45]]],
    ], t, { wackeln: 0.007, schlag: 0.3 * stoss(t, tK, 0.3) }); const wp = 0.006 * Math.sin(t * 9); tim.g.position.set(TX, wp, i ? 0.24 : 0.36); po.g.position.set(PX, wp, 0.24); po.g.visible = k.visible = i === 1; const er = t > tW + 0.1, sp = i ? redet(plan, t, tS, tSe) : 0, kn = t > tK;
    tim.zeige({ haltung: 'sitzt', sitzhoehe: SITZ, koerper: 0.18, haelt: { r: 'geldfaecher' }, hand: { r: { ziel: [0.41 + 0.03 * Math.sin(t * 7), 0.79 + 0.03 * Math.cos(t * 7)], form: 'faust', vor: true }, l: { ziel: [-0.3, 0.72], form: 'faust' } }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, schaut: i || er ? [0.5, 1.4, 0.3] : [-1.1, 1.38, 0.62], stoss: 0.02 * Math.sin(t * 5) }, cam, t);
    z1(new V(), t, 1e9, cam); if (i) { const s = t - tK, hd = halte(po, k, cam, { h: 0.57, dx: -0.02 + 0, tiefe: 0.34, kipp: kn ? -0.05 * Math.exp(-s * 4) * Math.sin(s * 30) : 0.015 * Math.sin(t * 5) }); po.zeige({ haltung: 'sitzt', sitzhoehe: SITZ, koerper: -0.12, brille: kn ? 'nase' : 'auf', ...(kn ? { ...krumm(0.5), stoss: -0.2 + 0.14 * Math.exp(-s * 7) * Math.sin(s * 26) } : { stoss: 0.02 * Math.sin(t * 4) }), hand: hd, sprechen: sp, gesicht: kn ? { augen: 'gekniffen', brauen: 'traurig', mund: 'zaehne' } : { augen: 'halb', brauen: 'hoch', mund: 'grinsen' }, schaut: kn || t > tS - 0.2 ? undefined : [-0.3, 1.4, 1.2], kopfneig: kn ? 0.14 * Math.exp(-s * 3) * Math.cos(s * 18) + 0.04 : 0.06 * Math.sin(t * 2.6), schweiss: kn ? 0.9 : 0 }, cam, t); z1(new V(PX, 1.5, 0.1), t, tK, cam, 0.9, 1.2, -0.15); }
    o.zeige(t, cam);
  } };
}
export const teil3 = (plan) => [{ id: 'strasse3', ab: plan.an('Dem Postboten fällt') - 0.1, bau: strasse3 }, { id: 'lager', ab: plan.an('Bis jemand merkt') - 0.1, bau: lager }, { id: 'flug', ab: plan.an('Aber da sitzt Tim') - 0.1, bau: flug }];
