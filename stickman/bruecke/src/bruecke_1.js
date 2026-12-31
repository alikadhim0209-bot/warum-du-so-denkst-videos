// Szenen 1: Nacht auf der Bruecke. S1 Aufprall (Bild 0), S5 "Fuer die ganze Bruecke!" (Bild 5)
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, spur, stoss, zitter } from './folge.js';
import { rng } from './engine.js';
import { Figur, mische } from './figur.js';
import { brueckenort, farbstrich, farbeimer, malerpinsel, tropfen, BLOOKS, Koerper3D, Teil, aufDemBauch, drehung, rohrGeo, beuge, einfarb, strick, verein, KOERPER } from './bruecke_hilfe.js';
const V = THREE.Vector3, G = 9.81;

// Arm mit Pinsel, der von ausserhalb des Bildes hereingreift (Koerper im flachen Figurenstil)
export function malarm(look, licht = 'laterne') {
  const K = new Koerper3D(look, { licht }); K.g.clear(); K.teile.length = 0; const E = (h) => einfarb(h, licht), l = () => new THREE.BufferGeometry(), A = { arm: new Teil(K, l(), E('#231621'), 0), aermel: new Teil(K, l(), strick(look.aermel, licht, 16)), bund: new Teil(K, l(), strick('#a81634', licht, 30)), hand: new Teil(K, l(), E('#231621'), 0), glanz: new Teil(K, new THREE.SphereGeometry(0.02, 8, 6), E('#efe4e8'), 0) };
  const bogen = (a, k, b) => new THREE.QuadraticBezierCurve3(a, k, b).getPoints(14);
  return { g: K.g, zeige(schulter, hand, lw, achse, dick = 1) { const s = 1.2 * dick, P = bogen(schulter, beuge(schulter, hand, Math.max(0.78, schulter.distanceTo(hand) * 1.02), new V(0.3, 1, 0.2)), hand); A.arm.geo(rohrGeo(P, P.map(() => 0.024 * s), 10)); const Q = P.slice(0, 12); A.aermel.geo(rohrGeo(Q, Q.map((_, i) => (0.088 - 0.0015 * i + 0.004 * Math.sin(i * 2.4)) * s), 16)); A.bund.geo(rohrGeo([P[10], P[11], P[12], P[12].clone().lerp(P[13], 0.2)], [0.082 * s, 0.09 * s, 0.084 * s, 0.03 * s], 18));
    const F = [], q = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), achse); for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(0.043, 0.0185, 8, 14, 4.6).rotateX(Math.PI / 2).rotateY(1.2); g.applyQuaternion(q); const p = hand.clone().addScaledVector(achse, (i - 1.5) * 0.033); g.translate(p.x, p.y, p.z); F.push(g); } const k = new THREE.SphereGeometry(0.058, 14, 10); k.translate(hand.x + 0.03, hand.y + 0.012, hand.z); A.hand.geo(verein([...F, k])); A.glanz.g.position.copy(hand).add(new V(0.03, 0.05, 0.048)); for (const T of K.teile) T.h.material.uniforms.d.value = lw * T.dick; } };
}
const SCH = BLOOKS.kleiner.groesse;
// Bild 0: Flug, Landung, Strich
export function aufprall(R, plan) {
  const o = brueckenort(R), sc = o.scene, cam = new Kamera(50), tL = plan.an('klatscht') - 0.02, tS = tL + 0.12, dS = 0.42;
  const er = new Koerper3D(BLOOKS.kleiner, { licht: 'laterne' }), eimer = farbeimer(o, { r: 0.285, h: 0.55, winkel: 1.5 }), pin = malerpinsel(o, { s: 1.12 }), arm = malarm(BLOOKS.freund1), str = farbstrich([0.12, 0, 0.6], { b: 1.24, t: 0.2, seed: 4 }), alt = [1, 2, 3].map((i) => farbstrich([0.12, 0, 0.66 - i * KOERPER], { b: 1.24, t: 0.17, seed: 4 + i }));
  eimer.position.set(-0.52, 0, -1.05); eimer.rotation.y = 0.2; const f2 = new Figur(BLOOKS.freund2, { licht: 'laterne' }); f2.g.position.set(-1.05, 0, -10.6); o.strahler([-1.7, 4.2, 2.6], [0.05, 0, 0], { farbe: 0xffc27a, k: 34, winkel: 0.42, weich: 0.9, weite: 12, schatten: true }); sc.add(er.g, eimer, pin, arm.g, str, ...alt, f2.g);
  const Q = rng(21), T = []; const zug = (u) => str.userData.spitze(u).toArray();
  for (let i = 0; i < 64; i++) { const u = Q(); T.push({ t0: tS + u * dS, p: [zug(u)[0], 0.07, 0.72 + 0.08 * Q()], v: [-1.9 * Q() + 0.5, 0.9 + 1.9 * Q(), 0.75 * Q() + 0.1], r: 0.007 + 0.015 * Q() * Q() }); }
  // der eine Klecks, der das linke Ohr trifft: Wurf so gerechnet, dass er bei tK am Ohr ist
  const tK = tS + 0.2, von = [0.6, 0.08, 0.62], ohrP = [0.43, 0.3, 0.02], d = tK - tS - 0.02; T.push({ t0: tS + 0.02, p: von, v: [(ohrP[0] - von[0]) / d, (ohrP[1] - von[1]) / d + (G * d) / 2, (ohrP[2] - von[2]) / d], r: 0.034 }); const tr = tropfen(T); sc.add(tr);
  const WL = -0.5, liegt = (t) => { const s = t - tL, hopp = s > 0 ? Math.max(0, 0.55 * s - 0.5 * G * s * s * 0.9) : 0, b = s > 0 ? Math.max(0, 3.1 * s - 4.6 * s * s) : 0; return aufDemBauch(SCH, { x: 0.13, z: 0, winkel: WL, blick: new V(-0.03, 0.72, 2.2), kopfhoch: 0.035 + hopp * 0.8, beinhoch: [b * 1.55, b * 1.15], arm: 'flach' }); };
  return { scene: sc, look: { ...o.look, line: 0.66, bloom: 0.62, thick: 1.25 }, cam, zeige(t) {
    const s = t - tL, ruck = stoss(t, tL, 0.4, 9); cam.stelle([[0, [-0.05, 0.78, 2.12], [0.05, 0.35, 0], 50], [tL + 0.05, [-0.05, 0.78, 2.1], [0.05, 0.35, 0], 50, 'sanft'], [3.6, [-0.1, 0.73, 2.0], [0.0, 0.34, 0], 49.5, 'sanft']], t, { schlag: 0.9 * ruck, wackeln: 0.004 });
    const L = liegt(t); let z = L, fed, quer; const gesicht = t < tL ? { augen: 'gross', brauen: 'hoch', mund: 'eigen', maul: 0.8 } : { augen: 'gross', brauen: 'hoch', mund: 'eigen', maul: spur([[tL, 1], [tL + 1.3, 0.95], [tL + 1.7, 0.5]], t), froh: weich(tL + 1.2, tL + 1.7, t), klecks: weich(tK, tK + 0.07, t) };
    if (s < 0) { // Sprung nach vorn: Schwerpunkt auf der Wurfparabel, Koerper kippt in die Waagerechte
      const ab = 0.32, T0 = tL - ab, a = Math.max(0, t - ab), y0 = 0.38, ye = L.h.y, v0 = (ye - y0 + (G * T0 * T0) / 2) / T0, y = y0 + v0 * a - (G * a * a) / 2 - 0.05 * Math.sin(Math.PI * klemm(t / ab)), u = klemm(a / T0), wl = misch(-0.12, WL, weich(0.3, 1, u)), v = new V(Math.sin(wl), 0, Math.cos(wl)), h = L.h.clone().add(new V(-0.12, 0, -1).multiplyScalar(3.4 * (tL - t))); h.y = y; const k = misch(0.8, 0, weich(0, 0.8, u)), ax = v.clone().multiplyScalar(Math.cos(k)).add(new V(0, Math.sin(k), 0)), q = drehung(new V(0, -1, 0).multiplyScalar(Math.cos(k)).addScaledVector(v, Math.sin(k)), ax), l = new V(Math.cos(wl), 0, -Math.sin(wl)), P = (a, b, c) => h.clone().addScaledVector(ax, a * SCH).addScaledVector(l, b * SCH).add(new V(0, c * SCH, 0)), kopf = P(0.8, 0, 0.1 + 0.03 * (1 - u)), e = weich(0.7, 1, u), hd = (w) => P(0.98 + 0.12 * Math.sin(t * 9 + w), w * 0.46, 0.12).lerp(w > 0 ? L.hand.l : L.hand.r, e ** 3);
      z = { ...L, h, q, kopf: kopf.lerp(L.kopf, e ** 4), kq: drehung(new V(0.03, 0.6, 2.4).sub(kopf), new V(0, 1, 0)), hand: { l: hd(1), r: hd(-1) }, fuss: { l: P(-0.6, 0.15, 0.12 + 0.1 * Math.sin(t * 11)), r: P(-0.62, -0.14, -0.04 - 0.1 * Math.sin(t * 11)) }, zehe: { l: ax.clone().multiplyScalar(-0.4).add(new V(0, -1, 0)), r: ax.clone().multiplyScalar(-0.4).add(new V(0, -1, 0)) } }; fed = -0.75; quer = 0; }
    else { fed = 1.15 * Math.exp(-3.4 * s) * Math.cos(s * 17); quer = 0.35 * Math.exp(-3 * s) * Math.sin(s * 13); }
    er.zeige({ ...z, platt: s > 0 ? Math.exp(-14 * s) * 0.9 : 0, gesicht: { ...gesicht, feder: fed, federquer: quer }, kopfopt: { stauch: s > 0 ? [1 + 0.16 * Math.exp(-12 * s), 1 - 0.17 * Math.exp(-12 * s)] : [0.985, 1.02], blinzeln: t > tL + 1.5 } }, cam, t);
    // Pinsel: saust herein, setzt auf, zieht nach links, hebt ab
    const u = klemm((t - tS) / dS), ue = u * u * (3 - 2 * u), sp = str.userData.spitze(ue), an = klemm((tS - t) / 0.28), ab = klemm((t - tS - dS) / 0.5), p = sp.clone().add(new V(0.9 * an ** 1.6 + 1.9 * ab * ab, 0.5 * an ** 1.3 + 0.1 * weich(0, 0.4, ab), 0.05 * an + 0.35 * ab * ab)), ach = new V(0.8, 0.42, 0.5).normalize(); pin.position.copy(p); pin.quaternion.setFromUnitVectors(new V(0, 1, 0), ach); pin.rotateY(1.2); pin.userData.bieg(0.05 * Math.sin(Math.PI * u), 0.0); str.userData.setze(t < tS ? 0 : Math.max(0.03, ue));
    const hand = p.clone().addScaledVector(ach, 0.37 * 1.12), sch = new V(1.45, 0.4, 1.35).lerp(new V(0.85, 0.3, 1.36), ue).add(new V(1.9 * ab * ab, 0, 0.35 * ab * ab)); arm.zeige(sch, hand, er.kopf.lw * 0.9, ach, 0.66);
    tr.userData.zeige(t); f2.zeige({ haltung: 'haelt', haelt: { l: { was: 'notizblock' } }, richtung: 0.35, schaut: er.kopf.g.children[2], gesicht: t < tL ? { augen: 'weit', mund: 'staunen' } : { augen: 'strahlend', mund: 'grinsen' } }, cam, t); o.zeige(t, cam);
  } };
}
export function hook(text, bis) { return (x, t, B) => { if (t > bis) return; const k = 1 + 0.12 * Math.exp(-9 * t) * Math.cos(20 * t); x.save(); x.translate(B / 2, 206); x.scale(k, k); x.rotate(-0.025); x.font = '900 92px "Libre Franklin"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '-1px'; const w = x.measureText(text).width; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 16; x.shadowOffsetY = 8; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-w / 2 - 38, -72, w + 76, 144, 30); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = '#c4183a'; x.fillText(text, 0, 7); x.restore(); }; }

// Pinsel fuer stehende Strichfiguren (Einheit 1/30 Kopfradius, y nach unten, Ursprung in der Faust)
export const pinselflach = Object.assign((c, z) => { const { flaeche, w } = z; flaeche(c, [[-2, 6], [2, 6], [2.6, -8], [-2.6, -8]], '#c9762f', w); flaeche(c, [[-6, -8], [6, -8], [6.6, -15], [-6.6, -15]], '#c9cfe0', w); flaeche(c, [[-6.6, -15], [6.6, -15], [7.4, -30], [2.4, -34], [-1, -30.5], [-4.4, -33], [-7.4, -29]], '#ffffff', w); flaeche(c, [[-6, -15.4], [6, -15.4], [6.2, -19], [2, -17.6], [-2, -20], [-6.2, -18]], '#7a3f22', 0); }, { raum: 40 });
// Bild 5: vom Gesicht hoch in die Luft
export function ganzebruecke(R, plan) {
  const o = brueckenort(R, { spiegel: [0, 60], phase: 9.5 }), sc = o.scene, cam = new Kamera(58), t0 = plan.an('Für die ganze Brücke'), t1 = plan.an('Hält er das durch') - 0.02; o.fokus = new V(1, 0, -2); o.pool.k = 34;
  const er = new Figur(BLOOKS.kleiner, { licht: 'laterne' }), f1 = new Figur(BLOOKS.freund1, { licht: 'laterne' }), f2 = new Figur(BLOOKS.freund2, { licht: 'laterne' }), eimer = farbeimer(o); er.g.position.set(0, 0, 0); f1.g.position.set(1.0, 0, 0.25); f2.g.position.set(-1.0, 0, 0.2); eimer.position.set(1.5, 0, 1.15); o.dunst.children.slice(0, 3).forEach((m) => (m.visible = false));
  const S = [0.35, 1, 2, 3, 4].map((i, k) => farbstrich([0, 0, i * KOERPER + (k ? 0.35 : 0)], { b: 1.9, t: 0.24, seed: 30 + i })); sc.add(er.g, f1.g, f2.g, eimer, ...S);
  return { scene: sc, look: { ...o.look, line: 0.6, bloom: 0.62, thick: 1.1, far: 160 }, cam, zeige(t) {
    const e = t0 + 1.5; cam.stelle([[t0, [0.35, 1.35, -2.1], [0, 1.2, 0], 44], [t0 + 0.38, [0.3, 1.4, -1.9], [0, 1.2, 0], 44], [t0 + 0.4, [-0.6, 3.1, 5.2], [1.2, 1.5, -6], 52], [e, [-3.2, 12.8, 16.4], [3.0, 2.7, -17], 58, 'raus'], [t1, [-3.4, 13.4, 17.4], [3.1, 2.7, -17], 58]], t, { wackeln: 0.01 });
    const nah = t < t0 + 0.39; er.zeige({ haltung: 'steht', nach: new V(0, 0, -60), gesicht: { augen: 'weit', brauen: 'keine', mund: 'wellig', klecks: 1 } }, cam, t); if (nah) er.zeige({ haltung: 'steht', richtung: 0, gesicht: { augen: 'weit', brauen: 'keine', mund: 'wellig', klecks: 1 } }, cam, t);
    f1.zeige({ haltung: 'zeigt', haelt: { l: pinselflach }, nach: new V(6, 0, -60), gesicht: 'grinsen' }, cam, t); f2.zeige({ haltung: 'zeigthoch', nach: new V(-5, 0, -60) }, cam, t); o.zeige(t, cam);
  } };
}
