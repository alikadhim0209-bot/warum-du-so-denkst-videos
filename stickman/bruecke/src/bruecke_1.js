// Szenen 1: Nacht auf der Bruecke, Einstellungen 1 bis 3 (Bild 0 bis 2). Sammelt die Einstellungen 1 bis 13.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, spur, stoss } from './folge.js';
import { rng } from './engine.js';
import { effekt } from './effekte.js';
import { brueckenort, farbstrich, farbeimer, tropfen, BLOOKS, Koerper3D, Teil, KOERPER } from './bruecke_hilfe.js';
import { V, v3, G, UP, SK, S1, kleinen, freund, kniet3, steht3, haltung, liegt3, mische3, spur3, messschritt, nachfedern, pinselwerk, spritzer, bodennebel, einfarb, strick, rohrGeo, beuge, verein, drehung } from './bruecke_nacht.js';
import { einstellungen2, ganzebruecke, pinselflach } from './bruecke_2.js';
import { einstellungen3 } from './bruecke_3.js';
export { ganzebruecke, pinselflach };

// Arm mit Pinsel, der von ausserhalb des Bildes hereingreift (Koerper im flachen Figurenstil)
export function malarm(look, licht = 'laterne') {
  const K = new Koerper3D(look, { licht }); K.g.clear(); K.teile.length = 0; const E = (h) => einfarb(h, licht), l = () => new THREE.BufferGeometry(), A = { arm: new Teil(K, l(), E('#231621'), 0), aermel: new Teil(K, l(), strick(look.aermel, licht, 16)), bund: new Teil(K, l(), strick('#a81634', licht, 30)), hand: new Teil(K, l(), E('#231621'), 0), glanz: new Teil(K, new THREE.SphereGeometry(0.02, 8, 6), E('#efe4e8'), 0) };
  const bogen = (a, k, b) => new THREE.QuadraticBezierCurve3(a, k, b).getPoints(14);
  return { g: K.g, zeige(schulter, hand, lw, achse, dick = 1) { const s = 1.2 * dick, P = bogen(schulter, beuge(schulter, hand, Math.max(0.78, schulter.distanceTo(hand) * 1.02), new V(0.3, 1, 0.2)), hand); A.arm.geo(rohrGeo(P, P.map(() => 0.024 * s), 10)); const Q = P.slice(0, 12); A.aermel.geo(rohrGeo(Q, Q.map((_, i) => (0.088 - 0.0015 * i + 0.004 * Math.sin(i * 2.4)) * s), 16)); A.bund.geo(rohrGeo([P[10], P[11], P[12], P[12].clone().lerp(P[13], 0.2)], [0.082 * s, 0.09 * s, 0.084 * s, 0.03 * s], 18));
    const F = [], q = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), achse); for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(0.043, 0.0185, 8, 14, 4.6).rotateX(Math.PI / 2).rotateY(1.2); g.applyQuaternion(q); const p = hand.clone().addScaledVector(achse, (i - 1.5) * 0.033); g.translate(p.x, p.y, p.z); F.push(g); } const k = new THREE.SphereGeometry(0.058, 14, 10); k.translate(hand.x + 0.03, hand.y + 0.012, hand.z); A.hand.geo(verein([...F, k])); A.glanz.g.position.copy(hand).add(new V(0.03, 0.05, 0.048)); for (const T of K.teile) T.h.material.uniforms.d.value = lw * T.dick; } };
}
// ---------- 1 (Bild 0): Flug auf uns zu, Aufprall, Strich, Klecks ans Ohr ----------
export const HOOKBLICK = [[[0.0, 0.78, 2.12], [0.05, 0.35, 0], 50], [[-0.02, 0.72, 1.96], [0.03, 0.34, 0], 49.5]]; // Anfang und Ende der Fahrt (Anschluss Nr. 24)
export function aufprall(R, plan) {
  const o = brueckenort(R), sc = o.scene, cam = new Kamera(50), tL = plan.an('wieder') + 0.05, tS = plan.an('klatscht') + 0.02, dS = 0.42, te = plan.an('Kopf runter');
  o.mond.userData.stelle(1.2, 0.3); const er = kleinen(), f1 = freund(1), f2 = freund(2), eimer = farbeimer(o, { r: 0.27, h: 0.52, winkel: 1.62 }), pin = pinselwerk(o, 0.72), Z = 0.62, str = farbstrich([0.05, 0, Z], { b: 1.16, t: 0.17, seed: 4 }), alt = [1, 2, 3].map((i) => farbstrich([0.05, 0, Z - i * KOERPER], { b: 1.24, t: 0.17, seed: 4 + i }));
  eimer.position.set(-0.45, 0, -0.88); eimer.rotation.y = 0.12; o.strahler([-1.7, 4.2, 2.6], [0.05, 0, 0], { farbe: 0xffc27a, k: 34, winkel: 0.42, weich: 0.9, weite: 12, schatten: true }); sc.add(er.g, eimer, pin, f1.g, f2.g, str, ...alt); bodennebel(o, [[-1, -7, 9, 5], [2, -12, 12, 7], [6, -9, 10, 8]], { k: 0.34 });
  cam.stelle([[0, ...HOOKBLICK[0]]], 0, { wackeln: 0 }); const T = spritzer(21, 46, (q, u) => ({ t0: tS + u * dS, p: [str.userData.spitze(u).x, 0.06, Z + 0.06 + 0.06 * q()], v: [-1.5 * q() + 0.3, 0.5 + 1.3 * q(), 0.15 + 0.65 * q()], r: 0.006 + 0.012 * q() * q() }), { cam, frei: [250, 1285, 830, 1405] });
  const tK = tS + 0.24, von = [0.62, 0.1, 0.6], zi = [0.43, 0.38, 0.03], d = tK - tS - 0.02; T.push({ t0: tS + 0.02, p: von, v: [(zi[0] - von[0]) / d, (zi[1] - von[1]) / d + (G * d) / 2, (zi[2] - von[2]) / d], r: 0.03 }); const tr = tropfen(T); sc.add(tr);
  const wasser = tropfen(spritzer(8, 26, (q) => { const a = q() * 6.28; return { t0: tL, p: [0.13 + 0.3 * Math.cos(a), 0.03, 0.15 * Math.sin(a)], v: [1.5 * Math.cos(a), 0.9 + 1.2 * q(), 1.1 * Math.sin(a)], r: 0.005 + 0.007 * q() }; }), { farbe: 0xaec4ff, leucht: 0.25 }); sc.add(wasser); const st = effekt.staub({ ort: [0.12, 0.02, 0.1], t0: tL, groesse: 0.55, n: 12 }); sc.add(st.g);
  const X = 0.13, WL = -0.1, vor = v3(Math.sin(WL), 0, Math.cos(WL)), links = v3(Math.cos(WL), 0, -Math.sin(WL)), schau = v3(-0.03, 0.72, 2.2);
  const flug = (t) => { // Wurfbahn: waagerecht gleich schnell, Hoehe mit g; Haende und Beine voraus und hinterher
    const s = t - tL, L = liegt3({ x: X, z: 0, winkel: WL, blick: schau }), k = L.kopf.clone().addScaledVector(vor, 1.42 * s); k.y = L.kopf.y - 3.3 * s - 0.5 * G * s * s; const e = weich(-0.14, 0, s), kipp = misch(0.42, 0.0, weich(-0.5, -0.05, s)), ax = vor.clone().multiplyScalar(Math.cos(kipp)).add(v3(0, Math.sin(kipp), 0)), h = k.clone().addScaledVector(ax, -0.8 * SK).add(v3(0, -0.08, 0)), P = (a, b, c) => k.clone().addScaledVector(vor, a).addScaledVector(links, b).add(v3(0, c, 0)), z = Math.sin(t * 24);
    return { ...L, h: h.lerp(L.h, e), kopf: k, q: basisQ(ax).slerp(L.q, e), kq: drehung(schau.clone().sub(k), UP), hand: { l: P(0.5, 0.36, -0.3 + 0.03 * z).lerp(L.hand.l, e), r: P(0.52, -0.33, -0.27 - 0.03 * z).lerp(L.hand.r, e) }, finger: { l: vor.clone().addScaledVector(links, 0.5).add(v3(0, 0.6, 0)), r: vor.clone().addScaledVector(links, -0.5).add(v3(0, 0.6, 0)) }, fuss: { l: P(-1.18, 0.24, 0.28 + 0.12 * z).lerp(L.fuss.l, e), r: P(-1.2, -0.24, 0.2 - 0.12 * z).lerp(L.fuss.r, e) } };
  };
  const basisQ = (ax) => { const y = ax.clone().normalize(), x = links.clone(), z = x.clone().cross(y); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
  return { scene: sc, look: { ...o.look, line: 0.66, bloom: 0.62, thick: 1.25 }, cam, zeige(t) {
    const s = t - tL, N = nachfedern(s); cam.stelle([[0, ...HOOKBLICK[0]], [te, ...HOOKBLICK[1]]], t, { schlag: 0.9 * stoss(t, tL, 0.4, 9) + 0.12 * stoss(t, tK, 0.25, 9), wackeln: 0.003 });
    const hopp = s > 0 ? Math.max(0, 0.75 * s - 0.5 * G * s * s) : 0, tipp = weich(2.35, 2.55, t) * (1 - weich(3.1, 3.35, t)); let p = s < 0 ? flug(t) : liegt3({ x: X, z: 0, winkel: WL, blick: schau, kopfhoch: 0.03 + hopp + 0.012 * Math.sin(t * 5), beinhoch: [N.bein + 0.42 * weich(1.5, 1.9, t) + 0.2 * Math.sin(t * 6) * weich(1.6, 2.2, t), N.bein * 0.7 + 0.35 * weich(1.7, 2.1, t) - 0.2 * Math.sin(t * 6) * weich(1.6, 2.2, t)] });
    const tr2 = stoss(t, tK, 0.35, 6); if (s > 0) p.kq.multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), 0.1 * tr2 - 0.08 * tipp));
    er.zeige({ ...p, platt: N.platt, gesicht: { augen: t > tK && t < tK + 0.22 ? 'gekniffen' : 'gross', brauen: 'hoch', mund: 'eigen', maul: s < 0 ? 0.85 : spur([[tL, 1], [tK + 0.2, 0.85], [tK + 0.7, 0.5], [te, 0.62]], t), froh: weich(tK + 0.2, tK + 0.6, t), fleck: weich(tK, tK + 0.08, t), feder: s < 0 ? -0.75 : N.feder + 0.25 * tr2, federquer: N.quer + 0.3 * tr2 }, kopfopt: { stauch: N.stauch, blinzeln: t > 1.6 } }, cam, t);
    const u = klemm((t - tS) / dS), ue = u * u * (3 - 2 * u), an = klemm((tS - t) / 0.26), ab = klemm((t - tS - dS) / 0.5), sp = str.userData.spitze(ue).add(v3(1.0 * an ** 1.5 + 1.7 * ab * ab, 0.42 * an ** 1.3 + 0.12 * weich(0, 0.4, ab), 0.05 * an + 0.2 * ab)), g = pin.lage(sp, v3(0.85, 0.42, 0.22), 0.05 * Math.sin(Math.PI * u)); str.userData.setze(t < tS ? 0 : Math.max(0.03, ue));
    const fx = 1.55 + (sp.x - 0.05) * 0.3 + 0.5 * ab; f1.zeige({ ...kniet3(S1, v3(fx, 0, 1.12), v3(-1, 0, -0.1).normalize(), { lehn: 1.25, tief: 0.24, blick: v3(0, 0.2, 0.3), hand: { r: g, l: v3(fx - 0.2, 0.05, 1.5) }, pol: { ar: v3(0.1, -0.9, 0.5) } }) }, cam, t); f1.greift(g, pin.achse, 0.92); f1.fleck.visible = true;
    const j = s > 0 ? Math.abs(Math.sin(t * 9)) * 0.09 * (1 - weich(1.6, 2, t)) : 0; f2.zeige({ ...steht3(BLOOKS.freund2.groesse, v3(-0.92, 0, -7.6), v3(0.15, 0, 1).normalize(), { y: j, blick: v3(0, 0.6, 0), hand: s < 0 ? { l: v3(-0.4, 1.0, -7.3), r: v3(-1.4, 1.0, -7.3) } : { l: v3(-0.28, 1.95 + j + 0.08 * Math.sin(t * 13), -7.4), r: v3(-1.25, 0.95, -7.4) } }), gesicht: s < 0 ? { augen: 'weit', mund: 'staunen' } : { augen: 'strahlend', mund: 'grinsen' } }, cam, t);
    tr.userData.zeige(t); wasser.userData.zeige(t, 0.003); st.zeige(t, cam); o.zeige(t, cam);
  } };
}
export function hook(text, bis = 1e9) { return (x, t, B) => { if (t > bis) return; const k = 1 + 0.1 * Math.exp(-9 * t) * Math.cos(20 * t); x.save(); x.translate(B / 2, 118); x.scale(k, k); x.rotate(-0.02); x.font = '900 66px "Libre Franklin"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '-0.5px'; const w = x.measureText(text).width; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 14; x.shadowOffsetY = 6; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-w / 2 - 30, -52, w + 60, 104, 24); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = '#c4183a'; x.fillText(text, 0, 5); x.restore(); }; }

// ---------- 2 (Bild 1): steil von oben. Kopf runter, Strich, weiter ----------
export function weiter(R, plan) {
  const o = brueckenort(R, { phase: 2.4 }), sc = o.scene, cam = new Kamera(44), t0 = plan.an('Kopf runter') - 0.06, tK = plan.an('runter') + 0.12, tS = plan.an('Strich'), tW = plan.an('Weiter'), t1 = plan.an('Was soll das'); o.fokus = v3(0, 0, 0.4);
  const er = kleinen(true), f1 = freund(1), eimer = farbeimer(o), pin = pinselwerk(o), S = [-3.98, -2.48, -0.98, 0.52].map((z, i) => farbstrich([0, 0, z], { b: 1.5, seed: 40 + i })); const neu = S[3]; eimer.position.set(-0.98, 0, 0.35); eimer.rotation.y = 0.25; sc.add(er.g, f1.g, eimer, pin, ...S);
  o.strahler([-1.9, 4.6, 0.8], [0.1, 0, 0.3], { farbe: 0xffc27a, k: 40, winkel: 0.62, weich: 0.9, weite: 12, schatten: true });
  const tr = tropfen(spritzer(5, 34, (q, u) => ({ t0: tS + u * 0.36, p: [neu.userData.spitze(u).x, 0.05, 0.52], v: [-1.3 * q() + 0.2, 0.7 + 1.1 * q(), 1.4 * q() - 0.5], r: 0.007 + 0.013 * q() * q() }))); sc.add(tr); const tl0 = tK - 0.06, tl1 = tW + 0.62, st = [tl0, tl1].map((z, i) => effekt.staub({ ort: [0, 0.02, i * KOERPER], t0: z, groesse: 0.6, n: 12 })); st.forEach((q) => sc.add(q.g));
  const A = messschritt(0, -KOERPER, t0 - 0.62, tl0, { blick: v3(0, 0.1, 3) }), B = messschritt(0, 0, tW - 0.04, tl1, { blick: v3(0, 0.1, 5) }), nick = (t) => weich(tK - 0.02, tK + 0.12, t) * (1 - weich(tW - 0.1, tW + 0.05, t));
  return { scene: sc, look: { ...o.look, line: 0.66, thick: 1.2, bloom: 0.55 }, cam, zeige(t) {
    const z = spur([[t0, -0.35], [tS + 0.3, 0.12], [t1, 1.35]], t); cam.stelle([[t0, [0.7, 4.6, z + 2.55], [0.3, 0, z - 0.12], 46]], t, { wackeln: 0.004, schlag: 0.35 * (stoss(t, tl0, 0.35, 9) + stoss(t, tl1, 0.35, 9)) });
    const p = t < tl0 ? spur3(A, t) : t < tW - 0.04 ? liegt3({ x: 0, z: 0, blick: v3(0, misch(0.2, -1.2, nick(t)), 1.4), kopfhoch: -0.02 * nick(t), beinhoch: nachfedern(t - tl0).bein }) : t < tl1 ? spur3(B, t) : liegt3({ x: 0, z: KOERPER, blick: v3(0, 0.1, 5), beinhoch: nachfedern(t - tl1).bein }), N = t < tl1 - 0.2 ? nachfedern(t - tl0) : nachfedern(t - tl1);
    er.zeige({ ...p, platt: N.platt, gesicht: { augen: 'offen', mund: 'grinsen', oben: 1, feder: N.feder, federquer: N.quer + 0.08 * Math.sin(t * 5), fleck: 1, tupfer: 0.12 }, kopfopt: { stauch: N.stauch } }, cam, t);
    const u = klemm((t - tS) / 0.36), ue = u * u * (3 - 2 * u), an = 1 - weich(tS - 0.3, tS, t), ab = weich(tS + 0.36, tS + 0.7, t), rutsch = weich(tW + 0.1, tl1 + 0.2, t), fz = misch(-0.35, 0.15, weich(t0, tS - 0.1, t)) + rutsch * KOERPER, sp = neu.userData.spitze(ue).add(v3(0.1 * an + 1.2 * ab, 0.28 * an + 0.35 * ab, -0.1 * an + rutsch * KOERPER)), g = pin.lage(sp, v3(0.62, 0.72, 0.1), 0.05 * Math.sin(Math.PI * u)); neu.userData.setze(t < tS ? 0 : Math.max(0.03, ue));
    const fp = v3(1.22, 0, fz - 0.1); f1.zeige({ ...kniet3(S1, fp, v3(-0.8, 0, 0.6).normalize(), { lehn: 0.3 + 0.16 * Math.sin(Math.PI * u), blick: v3(sp.x * 0.6, 0.1, sp.z + 0.5), hand: { r: v3(0.86, 0.36, fz - 0.14), l: g }, pol: { al: v3(0.6, 0.3, 0.6) } }), gesicht: { augen: 'strahlend', mund: 'grinsen' } }, cam, t); f1.greift(g, pin.achse, 0.95);
    tr.userData.zeige(t); st.forEach((q) => q.zeige(t, cam)); o.zeige(t, cam);
  } };
}

// ---------- 3 (Bild 2): sehr nah, bodennah. Die nasse Pinselspitze zieht an seiner Nase vorbei ----------
export function spitze(R, plan) {
  const o = brueckenort(R, { phase: 1.5 }), sc = o.scene, cam = new Kamera(40), t0 = plan.an('Was soll das') - 0.06, t1 = plan.an('Studenten messen'); o.fokus = v3(0, 0, 0);
  const er = kleinen(), f1 = freund(1), pin = pinselwerk(o, 0.8), S = [0.58, -0.92].map((z, i) => farbstrich([0, 0, z], { b: 1.5, seed: 70 + i })); sc.add(er.g, f1.g, pin, ...S); o.strahler([-1.4, 3.6, 2.2], [0, 0.3, 0.2], { farbe: 0xffc27a, k: 26, winkel: 0.5, weich: 0.9, weite: 12, schatten: true });
  const bahn = (t) => { const u = weich(t0 - 0.25, t1 + 0.1, t); return v3(misch(0.52, -0.16, u), 0.33 + 0.06 * Math.sin(u * 3.1), misch(0.42, 0.6, u)); }, tr = tropfen([0.0].map((d, i) => { const p = bahn(t0 + d); return { t0: t0 + d, p: [p.x, p.y - 0.02, p.z], v: [0, 0, 0], r: 0.016 + 0.004 * (i % 2) }; })); sc.add(tr);
  return { scene: sc, look: { ...o.look, line: 0.62, bloom: 0.6 }, cam, zeige(t) {
    cam.stelle([[t0, [1.0, 0.36, 1.86], [-0.03, 0.4, 0.1], 47], [t1, [0.88, 0.37, 1.66], [-0.03, 0.4, 0.1], 46, 'sanft']], t, { wackeln: 0.003 });
    const sp = bahn(t), g = pin.lage(sp, v3(-0.42, 0.52, -0.42), 0.02 * Math.sin(t * 7)), lacht = weich(t1 - 0.45, t1 - 0.2, t);
    er.zeige({ ...liegt3({ x: 0.12, z: 0.02, winkel: 0.15, blick: sp.clone().lerp(cam.position, 0.25 + 0.2 * lacht), kopfhoch: 0.09 + 0.02 * lacht * Math.abs(Math.sin(t * 16)), beinhoch: [0.5 + 0.2 * Math.sin(t * 6), 0.4 - 0.2 * Math.sin(t * 6)] }), gesicht: { augen: 'gross', brauen: lacht > 0.5 ? 'hoch' : 'skeptisch', mund: lacht > 0.5 ? 'grinsen' : 'wellig', blick: [misch(0.75, -0.55, weich(t0, t1 - 0.3, t)), -0.15], fleck: 1, tupfer: 0.12, feder: 0.12 * Math.sin(t * 6), federquer: 0.1 * Math.sin(t * 4.1) } }, cam, t);
    f1.zeige({ ...kniet3(S1, v3(-0.72, 0, -0.52), v3(0.55, 0, 0.83).normalize(), { tief: 0.26, lehn: 0.95, blick: cam.position.clone().lerp(er.kopf.netz.position, 0.35), kippt: 0.1 * Math.sin(t * 7), hand: { r: v3(-1.0, 0.05, 0.05), l: g }, pol: { al: v3(0.2, 0.7, -0.5) } }), gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } }, cam, t); f1.greift(g, pin.achse, 0.95); tr.userData.zeige(t); o.zeige(t, cam);
  } };
}
export const einstellungen1 = [
  { id: 'e01', ab: () => 0, bau: aufprall, ueber: hook('Nochmal hinlegen!') },
  { id: 'e02', ab: (plan) => plan.an('Kopf runter') - 0.06, bau: weiter },
  { id: 'e03', ab: (plan) => plan.an('Was soll das') - 0.06, bau: spitze },
];
export const einstellungen = [...einstellungen1, ...einstellungen2, ...einstellungen3];
