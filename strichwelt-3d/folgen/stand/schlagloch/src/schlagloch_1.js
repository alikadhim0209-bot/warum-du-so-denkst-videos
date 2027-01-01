// Satz 1: Haken. Piet angelt mitten auf der Strasse
import * as H from './schlagloch_hilfe.js';
import { imWagen } from './helfer.js';
import { V, THREE, PI, klemm, weich, misch, stoss, spur } from './schlagloch_hilfe.js';
export function teil(plan) {
  const a = (w, n) => plan.an(w, n), s1 = a('In einem Schlagloch') - 0.06, s2 = a('Und gleich') - 0.06, biss = a('richtig') - 0.06, s3 = a('richtig') + 0.12;
  return [{ id: 'haken', ab: 0, bau(R, p) {
    const o = H.raum(R), cam = new H.Kamera(50), P = new H.Angler(o), L = new H.Loch(o, { R: 0.95 }), BK = H.baustelle(o); BK.position.set(5.6, 0, -0.78); BK.scale.setScalar(1.25); BK.rotation.y = -PI / 2 + 0.05; o.scene.add(BK);
    const A = [['limo', 0xe03a2c, H.PASSANTEN[1], 2.35, 1], ['taxi', 0xf5b82a, H.PASSANTEN[3], -2.6, -1], ['kombi', 0x2f8fc0, H.PASSANTEN[5], 3.35, 1], ['gelaende', 0x3fae7a, H.PASSANTEN[6], -3.3, -1]].map(([typ, c, look, z, r]) => { const w = new H.Fahrzeug(typ, { farbe: c }), f = imWagen(w, look, 'fahrer', { licht: o.li }); w.g.rotation.y = r > 0 ? 0 : PI; o.scene.add(w.g); return { w, f, z, r }; });
    const X = [(t) => 5.6 + 5.5 * t, (t) => 19 - 8.5 * t, (t) => -17 + 7.2 * t, (t) => 24 - 6.8 * t], SP = H.spritzer(o, { ort: [-0.34, H.WY, 0.12], t0: 1.28, n: 46, v: [0, 1.9, 0], streu: 0.55, r: 0.026, boden: H.WY, breit: 0.06 }), S2 = H.spritzer(o, { ort: [-0.34, H.WY, 0.12], t0: biss, n: 40, v: [0, 2.0, 0], streu: 0.7, r: 0.017, streck: 0.03, farbe: 0xc8b48e, hell: 0xfff6e2, boden: H.WY, breit: 0.1, seed: 5 });
    const Z = new V(-0.34, H.WY - 0.14, 0.12), tW = 0.5, tL = 1.28;
    // grosser Schatten knapp unter der Oberflaeche
    const SM = new THREE.MeshBasicMaterial({ map: H.canvasTex(256, 512, (c) => { c.clearRect(0, 0, 256, 512); c.filter = 'blur(9px)'; c.fillStyle = '#1c130c'; c.beginPath(); c.moveTo(128, 24); c.bezierCurveTo(214, 60, 222, 210, 152, 372); c.bezierCurveTo(168, 420, 206, 440, 222, 484); c.bezierCurveTo(170, 462, 86, 462, 34, 484); c.bezierCurveTo(50, 440, 88, 420, 104, 372); c.bezierCurveTo(34, 210, 42, 60, 128, 24); c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(128 + q * 70, 170); c.quadraticCurveTo(128 + q * 124, 200, 128 + q * 112, 268); c.quadraticCurveTo(128 + q * 90, 236, 128 + q * 56, 240); c.fill(); } c.filter = 'none'; }), transparent: true, opacity: 0, depthWrite: false, side: 2, toneMapped: false }), SCH = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.15).rotateX(-PI / 2), SM); SCH.userData.kind = 'noink'; SCH.renderOrder = 2; o.scene.add(SCH);
    return { scene: o.welt, look: o.look, cam, zeige(t) {
      o.an(); const i = H.schnitte(cam, [
        [0, [[0, [-0.72, 1.4, -0.2], [1.35, 1.22, 0.05], 54], [0.5, [-0.95, 1.46, -0.3], [1.25, 1.12, 0.05], 54], [1.35, [-2.0, 1.85, -0.85], [0.75, 0.72, 0.06], 53], [s1, [-2.3, 1.95, -1.15], [0.65, 0.62, 0.02], 51]]],
        [s1, [[s1, [-2.5, 3.5, -2.0], [0.45, 0.1, 0.1], 48], [s2, [-1.7, 3.1, -2.5], [0.45, 0.15, 0.1], 48]]],
        [s2, [[s2, [-1.5, 0.95, -0.55], [-0.12, -0.02, 0.1], 48], [s3, [-1.35, 0.8, -0.45], [-0.2, -0.04, 0.11], 44]]],
        [s3, [[s3, [-0.45, 1.25, -0.5], [1.3, 1.2, 0.02], 46], [a('Das Loch'), [-0.15, 1.24, -0.42], [1.3, 1.21, 0.02], 41]]]], t);
      { const u = weich(s2 + 0.1, biss + 0.1, t); SCH.visible = i === 2; SCH.position.set(misch(0.28, -0.3, u), H.WY + 0.004, misch(-0.42, 0.26, u)); SCH.rotation.y = -2.43 + 0.12 * Math.sin(t * 8); SM.opacity = 0.72 * weich(s2 + 0.05, s2 + 0.4, t); const q = 1 + 0.04 * Math.sin(t * 14); SCH.scale.set(0.85 * q, 1, 0.85 / q); }
      A.forEach((q, k) => { const x = X[k](t); q.w.g.visible = x > -30 && x < 40; q.w.g.position.set(x, 0, q.z); q.w.zeige({ strecke: q.r * x, blinker: k === 0 ? 'warn' : null }, t); if (q.w.g.visible) q.f.zeige({ gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei' }, schaut: P.f.g, sprechen: H.plappert(t, k) }, cam, t); });
      // Wurf: ausholen, nach vorn schlagen; der Haken fliegt nach Formel von der Spitze ins Loch
      const w = spur([[0, -0.55], [0.12, -0.72], [0.36, 0.55, 'linear'], [0.5, 1.02], [0.8, 0.8], [1.1, 0.82]], t), g = [misch(0.34, 0.5, weich(0.1, 0.45, t)), misch(0.86, 0.72, weich(0.15, 0.6, t)), 0.27], d = [Math.sin(w), Math.cos(w), 0.14];
      const zupf = t > s2 ? 0.05 * Math.max(0, H.stoss(t, a('fängt'), 0.5, 3)) + 0.05 * Math.max(0, H.stoss(t, a('etwas'), 0.5, 3)) + 0.3 * weich(biss, biss + 0.1, t) * (1 - 0.6 * weich(biss + 0.45, biss + 0.7, t)) : 0;
      let zu, durch = 0, last = 0.1, pose = 0.16, kippt = 0.1 * Math.sin(t * 2.3);
      const sp = new V(H.PX - g[0], g[1], g[2]).add(new V(-d[0], d[1], d[2]).normalize().multiplyScalar(1.7));
      if (t < tW) { const s = klemm(t / tW), aw = misch(0.5, -1.25, s * s); zu = sp.clone().add(new V(Math.cos(aw) * 0.55, Math.sin(aw) * -0.55 * (s < 0.4 ? 1 : 1) - 0.1, 0.02)); if (t > 0.3) zu.lerp(sp.clone().add(new V(-0.2, 0.42, -0.1)), weich(0.3, tW, t)); last = 0.45 * stoss(t + 0.02, 0.1, 0.6, 2) * -1 + 0.35; last = klemm(last, 0, 0.6); }
      else if (t < tL) { const von = new V(H.PX - 0.5 - 1.6, 1.95, 0.35); zu = H.flug(von, Z, tL - tW, t - tW); durch = -0.1; last = 0.12; kippt = t * 9; }
      else { zu = Z.clone(); zu.y += 0.012 * Math.sin(t * 2.1) - zupf; durch = 0.1 * (1 - weich(biss - 0.02, biss + 0.06, t)); last = 0.16 + 0.55 * weich(biss, biss + 0.18, t) + 0.1 * stoss(t, tL, 0.5, 4) + 1.4 * zupf * (t < biss ? 1 : 0); }
      const ge = t > biss ? { augen: 'weit', brauen: 'hoch', mund: t > a('Großes') ? 'staunen' : 'o' } : t > a('etwas') ? { augen: 'offen', brauen: 'hoch', mund: 'klein' } : t < 0.9 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : { augen: 'halb', brauen: 'normal', mund: 'laecheln' };
      P.zeige({ zu, g, d, k: { last, durch, pose, kippt, dreh: t < 1.3 ? -t * 2 : -2.6 - 5 * weich(1.5, 2.3, t) }, pose: { gesicht: ge, ...(i === 2 ? { schaut: Z, neigung: 0 } : i === 3 ? { schaut: t < s3 + 0.25 ? Z : cam, neigung: 0, kopfneig: 0.03 * Math.sin(t * 24) } : { schaut: cam }), kopfneig: 0.03 * Math.sin(t * 1.7) } }, cam, t);
      L.zeige({ ringe: [...(t > tL ? [] : []), ...(t > tL + 0.9 ? H.tupfer(Z.x, Z.z, t, 1.1, 0.3, 3) : []), [Z.x, Z.z, tL, 1.1], [Z.x, Z.z, tL + 0.16, 0.8], [Z.x, Z.z, a('fängt'), 0.7], [Z.x, Z.z, a('etwas'), 0.8], [Z.x, Z.z, biss, 1.4], [Z.x, Z.z, biss + 0.15, 1.1]] }, t); SP(t); S2(t); o.zeige(t, cam);
    } }; }, ueber(x, t, B) { H.haken(x, t, B, 0, 2.0, ['WAS BEISST', 'DA AN?'], 0.062); } }];
}
