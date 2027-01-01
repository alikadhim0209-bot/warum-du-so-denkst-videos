// Teil 2: Bank, mehr Kisten, Streit auf dem Rasen, Kreditkarte, Meilen, Bank (Einstellung 8 bis 18)
import * as H from './muenzmeilen_hilfe.js';
const { V, W3, klemm, weich, stoss, misch, Kamera, schnitte, halte, krumm, KH, KB, redet, BT, BZ } = H;
// Bankfrau: q 0..1 wird immer blasser
const blass = (f, q) => { const c = new H.THREE.Color('#ffd2b8').lerp(new H.THREE.Color('#f4f6ef'), klemm(q * 1.6)).lerp(new H.THREE.Color('#bfe3cf'), klemm(q * 1.6 - 0.7)); f.look.haut = '#' + c.getHexString(); };
function bank1(R, plan, S) {
  const o = H.bank(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o, { ton: '#fff6e8' }), tim = H.tim(li), fr = new H.Figur({ ...H.BANKERIN }, { licht: li }); sc.add(tim.g, fr.g);
  const P = [], y0 = BT, t0 = S.ab, D = S.bis - S.ab; for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - (j === 2 ? 1 : 0); i++) P.push([1.62 + (i - 1) * 0.47 + (j === 2 ? 0.2 : 0), y0 + j * KH, BZ, 0.05 * ((i + j) % 3 - 1), j === 0 ? -1e9 : t0 + 0.12 + D * (0.1 + 0.145 * ((j - 1) * 3 + i))]); const st = new H.Stapel(sc, P, 0.5), kr = H.karre(o.W); sc.add(kr.g); for (const [x, y] of [[-0.3, 0], [0.18, 0], [-0.05, KH]]) { const k = H.kiste(); k.position.set(x, 0.435 + y, 0); kr.k.add(k); }
  const k = H.kiste(); sc.add(k);
  return { scene: sc, look: o.look, cam, zeige(t) {
    schnitte(cam, [[S.ab, [[S.ab, [-0.1, 1.62, 3.2], [0.2, 1.25, -1], 50], [S.bis, [0.25, 1.58, 2.8], [0.32, 1.28, -1], 50]]]], t); st.zeige(t); const u = (t - S.ab) / D; kr.zeige(-1.55, -0.1, 0.35, 0, t, 0);
    blass(fr, u * 0.62); fr.g.position.set(0.62, 0.12, -1.75); fr.zeige({ schaut: [1.55, 1.6, -0.6], koerper: 0.1, hand: { l: { ziel: [-0.3, 0.98], form: 'offen' }, r: { ziel: [0.3, 0.98], form: 'offen' } }, gesicht: u < 0.25 ? { augen: 'offen', brauen: 'hoch', mund: 'laecheln' } : u < 0.6 ? { augen: 'weit', brauen: 'keine', mund: 'o' } : { augen: 'weit', brauen: 'keine', mund: 'wellig' }, schweiss: u > 0.5 ? 0.8 : 0, stoss: -0.05 * u }, cam, t);
    tim.g.position.set(-0.32, 0, -0.35); const p = (u * 3.4) % 1, hd = halte(tim, k, cam, { h: misch(0.42, 0.74, weich(0, 0.55, p)), dx: misch(0.02, 0.2, p), tiefe: 0.2 }); k.visible = true; tim.zeige({ koerper: 0.35, hand: hd, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, stoss: 0.05 * Math.sin(p * 6.28), schaut: [0.9, 1.5, 0.4] }, cam, t); o.zeige(t, cam);
  } };
}
function strasse2(R, plan, S) {
  const o = H.strasse(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o), tim = H.tim(li), po = H.post(li), W = o.W; sc.add(tim.g, po.g); H.wagen(o, 4.6, 3.3); const fa = H.fahne(o, -0.55, 13.1, Math.PI - 0.15);
  const a = (w, n) => plan.an(w, n), t0 = S.ab, t1 = a('Sind Sie') - 0.1, t2 = a('Tim grinst nur') - 0.1, t3 = a('Irgendwann hält') - 0.1, tW = a('Was soll das'), t4 = a('Tim zeigt auf') - 0.1, t5 = a('Neue Ein-Dollar-Münzen') - 0.1, t6 = a('Zum gleichen Preis') - 0.1, tG = a('Versand gratis'), t7 = a('Dann zeigt er') - 0.1, tK = a('Kreditkarte'), t8 = a('Und für jeden Dollar') - 0.1, tM = a('schenkt die mir'), tE = S.bis, tM2 = a('mehr Kisten');
  // Turm und Mauer aus Kisten (gleicher Platz wie in Teil 1, jetzt viel hoeher)
  const berg = new H.Stapel(sc, [...H.wand(3.15, 0, 13.35, 4, 7, { seed: 3 }), ...H.wand(1.55, 0, 13.45, 2, 8, { seed: 9 })], 0.5); const V3 = H.THREE.Vector3;
  const tr = [0, 1, 2].map(() => { const k = H.kiste(); sc.add(k); return k; }), auf = H.offen(W); sc.add(auf); const sock = H.kiste(); sc.add(sock); const sock2 = H.kiste(); sc.add(sock2);
  const gl = [0, 1, 2, 3, 4, 5, 6].map((i) => { const s = new H.THREE.Shape(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 0.16 : 1, w = (j * Math.PI) / 4; s[j ? 'lineTo' : 'moveTo'](Math.cos(w) * r, Math.sin(w) * r); } const m = new H.THREE.Mesh(new H.THREE.ShapeGeometry(s), new H.THREE.MeshBasicMaterial({ color: 0xfff6c0, side: 2 })); m.userData.kind = 'noink'; sc.add(m); return m; });
  const riesel = Array.from({ length: 22 }, () => { const m = H.muenze(1.15); sc.add(m); return m; });
  const sg = new H.THREE.Group(), SB = new H.Bau(W); SB.kasten('farbe', [1.0, 0.62, 0.02], [0, 0, 0], { c: 0xfff6df }); sg.add(SB.fertig()); { const q = H.schildTafel(0.96, 0.58, ['1.000 $', 'FÜR 1.000 $'], '#fff6df', '#17131c', { rand: '#12835a', px: 800 }); q.position.z = 0.013; sg.add(q); } sc.add(sg); const gr = H.schildTafel(0.98, 0.32, 'VERSAND GRATIS!', '#e2202e', '#ffffff', { rand: '#ffe14a', px: 800, leucht: 0.3 }); sc.add(gr);
  const z1 = H.zacken(sc, 6), kv = new V(), fl = new H.Flieger(sc, { ort: () => kv, t0: tM, t1: tE - 0.4, n: 34, hin: [0, 1.9, 0.35], breit: 1.1, skala: 1.05 });
  // Blick auf +z: Bild links ist +x
  return { scene: sc, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [2.0, 0.95, 8.1], [1.95, 1.35, 13.2], 50], [t1, [1.85, 1.1, 8.7], [1.8, 1.3, 13.2], 50]]],
      [t1, [[t1, [0.95, 1.5, 9.6], [0.8, 1.38, 12.4], 46], [t2, [0.95, 1.5, 9.9], [0.8, 1.4, 12.4], 46]]],
      [t2, [[t2, [2.45, 1.15, 8.6], [2.3, 1.28, 12.6], 46], [t3, [2.4, 1.3, 9.4], [2.3, 1.32, 12.6], 46]]],
      [t3, [[t3, [0.5, 0.8, 8.5], [0.75, 1.1, 12.4], 46], [tW - 0.15, [0.62, 1.0, 8.9], [0.78, 1.16, 12.4], 46], [t4, [0.7, 1.15, 9.0], [0.8, 1.2, 12.4], 46]]],
      [t4, [[t4, [0.9, 1.7, 8.1], [1.35, 1.25, 13], 52], [t5, [1.5, 1.9, 7.9], [2.2, 1.25, 13], 52]]],
      [t5, [[t5, [2.5, 1.32, 9.9], [2.38, 0.98, 12.4], 44], [t6, [2.25, 1.4, 10.35], [2.38, 0.98, 12.4], 44]]],
      [t6, [[t6, [0.95, 1.35, 8.8], [1.05, 1.18, 13], 46], [t7, [1.05, 1.4, 9.2], [1.08, 1.18, 13], 46]]],
      [t7, [[t7, [1.75, 1.35, 9.85], [1.8, 1.2, 12.4], 44], [t8, [1.7, 1.35, 10.0], [1.78, 1.22, 12.4], 44]]],
      [t8, [[t8, [1.25, 1.25, 8.5], [1.41, 1.3, 12.4], 49], [tE, [1.45, 1.4, 7.7], [1.5, 1.45, 12.4], 52]]],
    ], t);
    berg.zeige(t); for (const k of tr) k.visible = false; auf.visible = i === 5; sock.visible = sock2.visible = i === 5; sg.visible = gr.visible = false; gl.forEach((g) => (g.visible = false)); riesel.forEach((m) => (m.visible = false)); z1(new V(), t, 1e9, cam); fl.zeige(t); for (const e of fl.L) if (i !== 8) e.m.visible = false;
    tim.g.visible = [2, 4, 5, 7, 8].includes(i); po.g.visible = [0, 1, 3, 6, 8].includes(i); const froh = { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' };
    berg.L.forEach((b, j) => { if (i === 0 && j < 28 && j >= 16) b.k.visible = t > tM2 + (j - 16) * 0.05 && b.k.visible; if (i === 0 && j < 28 && j >= 16) { const s = t - tM2 - (j - 16) * 0.05; b.k.position.y = b.p[1] + (s < 0.16 ? 0.5 * (1 - klemm(s / 0.16) ** 2) : 0); } });
    if (i === 0) { // Turm groesser als er, Ruecken noch krummer
      const x = misch(0.62, 1.55, (t - t0) / (t1 - t0)); po.g.position.set(x, 0.02, 11.9); const q = 0.95, w = x * 7, hd = halte(po, tr[0], cam, { h: 0.34 + 0.02 * Math.sin(w * 2), dx: -0.36, tiefe: 0.06, kipp: 0.05 * Math.sin(w) }); for (const j of [1, 2]) { tr[j].visible = true; tr[j].scale.set(1, 1, 1); tr[j].rotation.copy(tr[0].rotation); tr[j].rotation.y += 0.08 * j; tr[j].position.copy(tr[0].localToWorld(new V(0.05 * Math.sin(t * 5 + j) * j, KH * j, 0))); }
      tr[2].visible = false; po.zeige({ haltung: 'geht', laufphase: x / 0.6, richtung: -1, ...krumm(q, -1), hand: hd, gesicht: { augen: 'gekniffen', brauen: 'traurig', mund: 'zaehne' }, schweiss: 1, kopfneig: 0.12 * Math.sin(w) }, cam, t);
    } else if (i === 1) { // "Sind Sie verrueckt?"
      po.g.position.set(0.8, 0.02, 12.4); const r = redet(plan, t, t1, a('fragt der Postbote')), z = 0.05 * Math.sin(t * 15) * (r ? 1 : 0.2); tr[0].visible = true; tr[0].position.set(0.2, 0.02, 12.6); tr[0].rotation.set(0, Math.PI + 0.2, 0);
      po.zeige({ koerper: -0.25, ...krumm(0.45), richtung: 0, kopfneig: -0.14, sprechen: r, gesicht: { augen: 'weit', brauen: 'wuetend', mund: 'offen' }, hand: { l: { ziel: [-0.5, 0.96 + z], form: 'offen' }, r: { ziel: [0.5, 0.9 - z], form: 'offen' } }, schweiss: 0.8 }, cam, t);
    } else if (i === 2) { // Tim grinst nur
      tim.g.position.set(2.3, 0.02, 12.55); tim.zeige({ koerper: 0.0, haltung: 'inhueften', gesicht: { augen: t > t2 + 0.7 && t < t2 + 1.1 ? 'strahlend' : 'halb', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.12 * Math.sin((t - t2) * 4), stoss: 0.025 * Math.sin(t * 8), blick: [0.3, 0] }, cam, t);
    } else if (i === 3) { // haelt es nicht mehr aus
      po.g.position.set(0.78, 0.02, 12.4); const v = t < tW - 0.25; if (v) { const u = (t - t3) / (tW - 0.25 - t3), zi = Math.sin(t * 34) * 0.012 * (0.4 + u), hd = halte(po, tr[0], cam, { h: misch(0.62, 0.42, u) + zi, dx: zi, kipp: 0.05 * Math.sin(t * 27) * u }); po.zeige({ ...krumm(0.45 + 0.5 * u), hand: hd, versatz: [zi, 0], gesicht: { augen: 'gekniffen', brauen: 'traurig', mund: 'zaehne' }, schweiss: 1, roetung: u, kopfneig: 0.06 * Math.sin(t * 29) }, cam, t); }
      else { const s = t - tW + 0.25, r = redet(plan, t, tW - 0.05, t4); halte(po, tr[0], cam, { h: 0.42 }); const p = tr[0].position; p.y = Math.max(0.02, 0.44 - 5 * s * s); tr[0].rotation.z = 0.06 * klemm(s * 4); const u = weich(0.05, 0.3, s, 1); po.zeige({ koerper: -0.1, stoss: -0.12 * (1 - u) + 0.05 * Math.sin(t * 20) * r, hand: { l: { ziel: [misch(-0.25, -0.6, u), misch(0.6, 1.34, u) + 0.04 * Math.sin(t * 17)], form: 'offen' }, r: { ziel: [misch(0.25, 0.6, u), misch(0.6, 1.34, u) + 0.04 * Math.sin(t * 17 + 1)], form: 'offen' } }, sprechen: r, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'offen' }, roetung: 0.9, schweiss: 1 }, cam, t); }
    } else if (i === 4) { // Tim zeigt auf die Kistenmauer
      const u = weich(t4, t4 + 0.35, t, 1); tim.g.position.set(1.15, 0.02, 12.3); tim.zeige({ koerper: -0.4, schaut: [0.2, 1.4, 11], hand: { l: { ziel: [misch(-0.3, -0.66, u), misch(0.6, 1.08, u) + 0.02 * Math.sin(t * 9)], form: 'finger', zeig: Math.PI }, r: { ziel: [0.26, 0.64], form: 'faust' } }, gesicht: froh, stoss: 0.02 * Math.sin(t * 9) }, cam, t);
    } else if (i === 5) { // offene Kiste: glitzernde Muenzen
      const kz = 11.95; sock.position.set(2.3, 0.02, kz); sock2.position.set(2.32, 0.02 + KH, kz); sock2.rotation.y = 0.05; auf.position.set(2.3, 0.02 + 2 * KH, kz); auf.rotation.y = Math.PI + 0.04; tim.g.position.set(2.52, 0.02, 12.4);
      const s = t - t5, h = 1.02 + 0.1 * weich(0.3, 0.8, s) + 0.02 * Math.sin(t * 6), hx = 0.38; tim.zeige({ koerper: 0, hand: { r: { ziel: [hx, h], form: 'schale', vor: true, ellbogen: -1 }, l: { ziel: [-0.3, 0.97], form: 'faust', vor: true } }, gesicht: { ...froh, augen: s > 1.5 ? 'dollar' : 'strahlend' }, kopfneig: 0.05 * Math.sin(t * 4), stoss: 0.015 * Math.sin(t * 7) }, cam, t);
      const q = tim.g.position; riesel.forEach((m, j) => { const T = 0.9, e = ((t * 1.0 + j * T / 22) % T), te = t - e; m.visible = te > t5 + 0.7; const w = H.wurf(e, h + 0.04, [(((j * 37) % 11) / 11 - 0.5) * 0.35, 0.5, 0], { boden: 0.02 + 3 * KH + 0.07, prall: 0.3 }); m.position.set(q.x - hx + w.x, w.y, kz + 0.05 - ((j * 13) % 7) * 0.012); m.rotation.set(t * 9 + j, j, t * 7); });
      gl.forEach((g, j) => { const u = ((t * 1.3 + j * 0.37) % 1); g.visible = true; g.position.set(2.3 + (((j * 29) % 13) / 13 - 0.5) * 0.36, 0.02 + 3 * KH + 0.07 + 0.05 * ((j * 7) % 3), kz - 0.14); g.quaternion.copy(cam.quaternion); g.rotateZ(u); g.scale.setScalar(0.055 * Math.sin(Math.PI * u) + 0.0001); });
    } else if (i === 6) { // Preisschild, dann klatscht "Versand gratis" drauf
      po.g.position.set(0.5, 0.02, 12.5); sg.visible = true; sg.position.set(1.52, 1.52, 13.14); sg.rotation.set(0, Math.PI, 0.02); const s = t - tG + 0.1, k = s < 0.14 ? 2.4 - 1.4 * klemm(s / 0.14) : 1 + 0.08 * Math.sin((s - 0.14) * 30) * Math.exp(-(s - 0.14) * 9); gr.visible = s > 0; gr.position.set(1.5, 1.06, 13.1 - 0.3 * Math.max(0, k - 1)); gr.rotation.set(0, Math.PI, -0.07); gr.scale.setScalar(k);
      const e = t > tG; po.zeige({ koerper: -0.35, ...krumm(0.45 - 0.2 * e), schaut: [1.6, 1.5, 12.2], hand: { l: { ziel: [-0.26, 0.64], form: 'faust' }, r: { ziel: [0.3, 0.62], form: 'faust' } }, gesicht: e ? { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' } : { augen: 'halb', brauen: 'skeptisch', mund: 'klein' }, roetung: e ? 0.9 : 0, stoss: e ? 0.03 * Math.sin(t * 28) * Math.exp(-(t - tG) * 2) : 0, schweiss: 0.4 }, cam, t);
    } else { // Kreditkarte, dann Flugmeilen
      const sp = i === 8 ? redet(plan, t, t8, a('Mit den Münzen')) : 0, u = i === 7 ? weich(t7 + 0.25, tK - 0.25, t, 1) : 1, hx = misch(0.24, 0.5, u), hy = misch(0.55, 1.02, u) + 0.012 * Math.sin(t * 7); tim.g.position.set(1.98, 0.02, 12.4); const zit = i === 8 && t > tM ? 0.012 * Math.sin(t * 40) : 0;
      tim.zeige({ koerper: 0.12, haelt: u > 0.25 ? { r: H.KARTE } : null, hand: { r: { ziel: [hx + zit, hy], form: 'faust', vor: true }, l: { ziel: [-0.3, 0.64], form: 'faust' } }, gesicht: { ...froh, mund: i === 8 ? 'grinsen' : 'grinsen' }, sprechen: sp, kopfneig: 0.05 * Math.sin(t * 5), stoss: 0.02 * Math.sin(t * 6), schaut: i === 8 ? [1.2, 1.5, 11.4] : undefined }, cam, t);
      const c = tim.g.position; kv.set(c.x - 0.5, c.y + 1.14, c.z - 0.05); if (i === 8) { const e = t > tM; po.g.position.set(0.82, 0.02, 12.5); po.zeige({ koerper: 0.3, richtung: 0, ...krumm(0.35), schaut: e ? [1.1 + 0.5 * Math.sin(t * 2.2), 2.4, 12] : [1.9, 1.2, 12], nick: e ? -0.4 : 0, hand: { l: { ziel: [-0.28, 0.62], form: 'offen' }, r: { ziel: [0.3, 0.62], form: 'offen' } }, gesicht: e ? { augen: 'weit', brauen: 'keine', mund: 'staunen' } : { augen: 'halb', brauen: 'skeptisch', mund: 'zu' } }, cam, t); }
    }
    fa(t); o.zeige(t, cam);
  } };
}
function bank2(R, plan, S) {
  const o = H.bank(R), sc = o.scene, cam = new Kamera(46), li = H.licht(o, { ton: '#fff6e8' }), tim = H.tim(li), fr = new H.Figur({ ...H.BANKERIN }, { licht: li }); sc.add(tim.g, fr.g); const tN = plan.an('Kosten null'), tA = plan.an('wieder ab'), tZ = plan.an('null', 1);
  const P = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) P.push([1.7 + (i - 1) * 0.47, BT + j * KH, BZ, 0.05 * ((i + j) % 3 - 1)]); for (let j = 0; j < 4; j++) P.push([-0.95, BT + j * KH, BZ, 0.05 * (j % 3 - 1)]); const st = new H.Stapel(sc, P);
  // Belegdrucker mit langem Streifen ueber die Tresenkante
  const B = new H.Bau(o.W); B.kasten('glanz', [0.4, 0.2, 0.3], [0.42, BT + 0.1, BZ + 0.02], { c: 0x2f4fa0 }); B.kasten('farbe', [0.34, 0.02, 0.04], [0.42, BT + 0.13, BZ + 0.175], { c: 0x17131c }); B.geo('leucht', new H.THREE.SphereGeometry(0.018, 8, 6), { p: [0.57, BT + 0.17, BZ + 0.175], c: 0x46f07a }); sc.add(B.fertig());
  const zt = H.schildTafel(0.56, 0.5, ['KOSTEN:', '0 $'], '#ffffff', '#12835a', { px: 1000, leucht: 0.35 }), za = new H.THREE.Group(); zt.position.y = -0.25; za.add(zt); za.position.set(0.42, BT + 0.13, BZ + 0.42); sc.add(za);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const E = S.bis; schnitte(cam, [[S.ab, [[S.ab, [-0.4, 1.7, 3.4], [0.22, 1.3, -1], 46], [tA + 0.3, [0.0, 1.6, 2.8], [0.25, 1.3, -1], 46], [tN + 0.25, [0.42, 1.3, 1.85], [0.42, 1.0, -1], 46], [E, [0.42, 1.28, 1.65], [0.42, 1.0, -1], 46]]]], t); st.zeige(t);
    const u = (t - S.ab) / (E - S.ab), q = weich(tN - 0.25, tN + 0.45, t); blass(fr, 0.55 + 0.45 * weich(S.ab, tN, t)); fr.g.position.set(0.42, 0.14, -1.78); const k = t > tZ + 0.2; fr.zeige({ koerper: 0, schaut: k ? undefined : [-0.4, 1.4, 0.5], hand: { l: { ziel: [-0.34, 0.98], form: 'offen' }, r: { ziel: [0.34, 0.98], form: 'offen' } }, gesicht: k ? { augen: 'weit', brauen: 'keine', mund: 'wellig' } : { augen: 'weit', brauen: 'traurig', mund: 'o' }, schweiss: 1, kopfneig: 0.06 * Math.sin(t * 3) + (k ? 0.14 * weich(tZ + 0.3, E, t) : 0), stoss: -0.08 * u }, cam, t);
    const raus = weich(tN + 0.05, tN + 0.5, t, 1); tim.g.position.set(-0.5 - 1.4 * weich(tN - 0.5, tN + 0.2, t), 0, -0.3); tim.zeige({ haltung: raus > 0 && raus < 1 ? 'steht' : 'steht', koerper: 0.3, haelt: { r: H.KARTE }, hand: { r: { ziel: [0.42 + 0.06 * Math.sin(t * 9), 1.0], form: 'faust', vor: true }, l: { ziel: [-0.3, 0.64], form: 'faust' } }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, schaut: [0.5, 1.5, 0], stoss: 0.03 * Math.sin(t * 8) }, cam, t); tim.g.visible = t < tN + 0.25;
    za.visible = q > 0.02; za.scale.set(1, Math.max(0.01, q), 1); za.rotation.x = -0.12 - 0.04 * Math.sin(t * 7); o.zeige(t, cam);
  } };
}
export const teil2 = (plan) => [{ id: 'bank1', ab: plan.an('und zahlt alles') - 0.1, bau: bank1 }, { id: 'strasse2', ab: plan.an('Am nächsten Tag') - 0.1, bau: strasse2 }, { id: 'bank2', ab: plan.an('Mit den Münzen zahlt') - 0.1, bau: bank2 }];
