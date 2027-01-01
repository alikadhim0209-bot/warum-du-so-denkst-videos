// Teil 2: Regennacht. Flut, Kalles Mauer, Toms Schlauch haelt
import { Kamera } from './folge.js';
import { Figur } from './figur.js';
import { Fahrzeug } from './fahrzeuge.js';
import { wurf } from './aussen_bau.js';
import { spur } from './folge.js';
import * as H from './schlauch_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, effekt, schnitte, licht, RASEN, KNIE, HUEFTE, VOLL } from './schlauch_hilfe.js';
import { AUTO } from './schlauch_1.js';

const flut = (plan) => ({ id: 'flut', ab: plan.an('In der Nacht') - 0.08, bau(R, plan, S) {
  const o = H.strasse(R, 'regennacht', { mitte: [0, 0] }), cam = new Kamera(50), F = o.flut, T = H.TONNFARB.map((c) => H.rolltonne(o, c)), gr = H.grill(o), a = new Fahrzeug('kombi', { ...AUTO, lichtkegel: true }), hz = H.treibholz(o, 20, 4, [-10, 18, -5.5, 2.5]); o.scene.add(...T, gr, a.g); o.licht([-4.5, 3.6, 1.2], { k: 20, weite: 13, farbe: 0xffd6a0 }); o.licht([6, 4.2, -1.5], { k: 16, weite: 13, farbe: 0xffd6a0 });
  const tT = plan.an('Die Mülltonnen') - 0.08, tL = plan.an('schwimmen'), tG = plan.an('Dann der Grill') - 0.05, tA = plan.an('Dann Kalles') - 0.05;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const w = spur([[S.ab, 0.12], [tT, 0.19, 'linear'], [tL, 0.27, 'linear'], [tG, 0.38, 'linear'], [tA, 0.42, 'linear'], [S.bis, 0.43, 'linear']], t);
    const i = schnitte(cam, [[S.ab, [[S.ab, [1.5, 1.9, 1.9], [-16, -0.6, -0.4], 52], [tT, [0.2, 1.35, 1.3], [-16, -0.2, -0.4], 52]]],
      [tT, [[tT, [3.5, 0.95, -0.9], [3.95, 0.5, -4.9], 48], [tG, [4.6, 1.0, -0.5], [4.9, 0.5, -4.8], 48]]], [tG, [[tG, [8.5, 1.3, -1.5], [8.0, 0.45, -4.6], 46], [tA, [8.9, 1.2, -1.9], [8.4, 0.47, -4.6], 46]]],
      [tA, [[tA, [7.0, 1.35, -4.9], [4.2, 0.6, 0.9], 50], [S.bis, [8.9, 1.1, -4.6], [6.5, 0.6, 0.9], 50]]]], t);
    const X = T.map((_, k) => { const s = Math.max(0, t - tL + 0.1 - k * 0.12), x = 3.0 + k * 0.95 + 0.85 * s * s / (1 + s), z = -4.9 + 0.22 * s + 0.1 * k; H.treibe(T[k], F.zeige(w, t), x, z, t, { tief: 0.2, dreh: 0.2 * k + 0.25 * s * (k - 1), l: 0.3, b: 0.3, kipp: [0.1 * weich(0, 0.8, s) * Math.sin(t * 1.7 + k), 0.13 * weich(0, 0.8, s) * Math.cos(t * 1.4 + k)], rest: klemm(s) }); T[k].position.y = Math.max(0.05, T[k].position.y); return [x, z]; });
    const sg = Math.max(0, t - tG + 0.5), gx = 7.7 + 0.5 * sg; H.treibe(gr, F, gx, -4.6, t, { tief: 0.42, dreh: 1.9 * sg, kipp: [0.16 * Math.sin(t * 2.2), 0.14 * Math.cos(t * 1.9)] }); gr.position.y = Math.max(0, gr.position.y);
    const ax = 3.6 + 2.7 * (t - tA), ad = 0.55 - 0.28 * (t - tA); H.treibe(a.g, F, ax, 1.1, t, { tief: 0.41, dreh: ad, l: 1.9, b: 0.8, kipp: [-0.045, 0.03 * Math.sin(t * 1.5)] }); a.g.visible = i === 3; a.zeige({ licht: 1, blinker: 'warn' }, t); hz(F, t, i ? 1.1 : 2.2);
    F.zeige(w, t, { h: i ? 1.1 : 0.7, schaum: i ? 1.5 : 2.8, front: i === 0 ? [-15 + 20 * ((t - S.ab) / 1.35) ** 0.9, 1] : null, ringe: i === 1 || i === 2 ? [...X.map(([x, z]) => [x, z, 0.36, 0.9]), [gx, -4.6, 0.34, 1]] : i === 3 ? [[ax - 1, 1.0, 0.95, 0.9], [ax + 1.1, 1.0, 0.95, 1]] : [] });
    o.ring.zeige({}, t); o.zeige(t, cam);
  } };
} });

const saecke = (plan) => ({ id: 'saecke', ab: plan.an('Kalles Sandsäcke') - 0.06, bau(R, plan, S) {
  const o = H.strasse(R, 'regennacht', { kalle: true, mitte: [10, -6], weg: (q) => Math.abs(q.x - 11) < 9 && q.z < -4 && q.z > -14 }), li = licht(o, 'regennacht'), cam = new Kamera(48), F = o.flut, G = new H.Flut(o, { ring: false, nur: H.KB, spiegel: false, mitte: [12, -12] }), M = H.mauer(o), kal = new Figur(H.KALLE, { licht: li }), a = new Fahrzeug('kombi', { ...AUTO, grob: true }), hz = H.treibholz(o, 16, 8, [2, 20, -8, 0]); o.scene.add(kal.g, a.g); o.licht([11, 3.4, -11.5], { k: 15, weite: 11, farbe: 0xffc88a }); o.licht([8.5, 3.2, -5], { k: 10, weite: 10, farbe: 0xffd6a0 });
  const KX = 10.3, ZM = H.KB.z + H.KB.hz, tD = plan.an('Dann drückt') - 0.08, tF = plan.an('sich'), tB = plan.an('Ritze') - 0.02, t2 = tB - 0.5, L = [[KX - 0.42, 0.44, tD - 0.1, tF - 0.02], [KX + 0.5, 0.36, tF + 0.12, tF + 0.62], [KX - 0.1, 0.17, tF + 0.4, tF + 1.0], [KX - 0.95, 0.3, tF + 0.75, 99], [KX + 1.05, 0.28, tF + 0.95, 99]];
  const J = L.map(([x, y, t0, t1], k) => { const e = effekt.wasserstrahl({ ort: [x, y, ZM - 0.2], richtung: [0.15 * (k % 2 ? 1 : -1), 0.28, -1], tempo: 3.6, t0, t1: Math.min(t1, tB + 0.1), dicke: 0.035, nebel: 0.45 }); H.braun(e); o.scene.add(e.g); return e; });
  const SP = [0, 1, 2].map((k) => H.spritzer(o, { ort: [KX - 0.8 + k * 0.8, 0.35, ZM - 0.1], t0: tB + k * 0.03, n: 60, v: [0, 3.2, -2.4], streu: 1.5, r: 0.05, boden: 0.05, seed: 5 + k, dauer: 0.5, farbe: 0x8a6a48 }));
  const GU = new THREE.PlaneGeometry(1, 1, 26, 16), guss = new THREE.Mesh(GU, new THREE.MeshStandardMaterial({ color: 0x7d5a36, roughness: 0.22, side: 2 })); guss.frustumCulled = false; guss.userData.kind = 'noink'; o.scene.add(guss); const guP = GU.attributes.position.array.slice();
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const w = misch(0.43, 0.46, klemm((t - S.ab) / (tB - S.ab))) - 0.03 * weich(tB, tB + 0.8, t), br = t - tB;
    const i = schnitte(cam, [[S.ab, [[S.ab, [12.4, 1.75, -4.3], [10.5, 0.72, -9.4], 46], [tD, [11.5, 1.45, -5.6], [10.35, 0.82, -9.5], 46]]],
      [tD, [[tD, [7.7, 1.05, -11.5], [10.2, 0.62, -9.3], 46], [t2, [8.2, 0.95, -11.3], [10.25, 0.62, -9.3], 46]]],
      [t2, [[t2, [9.0, 1.35, -14.0], [10.3, 0.7, -9.2], 50], [S.bis, [9.3, 1.45, -13.6], [10.3, 0.62, -9.8], 50]], { schlag: 0.8 * stoss(t, tB, 0.5, 8) }]], t);
    F.zeige(w, t, { h: 1, schaum: 1.3 }); const inn = br > 0 ? 0.06 + 0.33 * (1 - Math.exp(-br * 3.2)) : 0; G.zeige(inn, t, { h: 1 + 2.4 * Math.exp(-Math.max(0, br) * 2) * klemm(br * 5), schaum: 2.6, sichtbar: br > 0, ringe: [[KX, -9.75 - 1.1 * weich(0, 0.55, br), 0.55, 2], [KX + 0.2, -11, 0.4, 1]] });
    guss.visible = br > 0.03; if (guss.visible) { const A = GU.attributes.position, b = 1.25 * weich(0, 0.35, br); for (let k = 0; k < A.count; k++) { const u = guP[k * 3] * 2, v = guP[k * 3 + 1] + 0.5, rd = klemm((1 - Math.abs(u)) * 5), h = weich(0.15, 0.95, v), wl = 0.03 * Math.sin(u * 9 + v * 11 - t * 14) + 0.02 * Math.sin(u * 17 - v * 7 + t * 19); A.setXYZ(k, KX + u * (b + 0.35 * v), misch(w - 0.02, inn + 0.05, h) + wl * rd - 0.25 * (1 - rd), ZM + 0.35 - 1.7 * v * weich(0, 0.3, br)); } A.needsUpdate = true; GU.computeVertexNormals(); }
    M.T.forEach((q, k) => { const d = Math.abs(q.p[0] - KX) / 1.5, s = br - d * 0.12; if (d > 1 || s <= 0) { const z = 0.006 * Math.sin(t * 9 + k) * weich(tF, tB, t); M.setze(k, [q.p[0], q.p[1], q.p[2] - 0.1 * weich(tF, tB, t) * Math.exp(-d * d * 2) * (q.l / 3) + z], q.r); return; } const e = ((k * 73) % 17) / 17, f = wurf(Math.min(s, 4), q.p[1], [(e - 0.5) * 1.6, 0.5 + 1.2 * e * (q.l / 3), -1.4 - 1.8 * e], { boden: 0.13, prall: 0.05, reib: 0.25 }); M.setze(k, [q.p[0] + f.x, f.y, q.p[2] + f.z], [q.r[0] - 2 * f.dreh * e, q.r[1] + f.dreh, q.r[2]]); });
    J.forEach((e) => { e.zeige(t, cam); e.g.visible = br < 0.04; }); SP.forEach((f) => f(t)); o.ring.zeige({}, t); hz(F, t, 0.6); H.treibe(a.g, F, 16.5 + 0.3 * (t - S.ab), 0.5, t, { tief: 0.41, dreh: 0.2, l: 1.9, b: 0.8, kipp: [-0.045, 0] }); a.zeige({ licht: 1, blinker: 'warn' }, t);
    // Kalle
    const hz1 = new V(L[0][0], L[0][1], ZM - 0.24), hz2 = new V(L[1][0], L[1][1], ZM - 0.24); let p; kal.g.position.set(KX, RASEN, -9.75);
    if (i === 0) p = { haltung: 'verschraenkt', schaut: cam, gesicht: 'zufrieden', kopfneig: 0.06 * Math.sin(t * 2.6), stoss: 0.08 * Math.sin(t * 4) };
    else if (br < 0) { const h2 = t > tF + 0.55, fu = t > tF + 0.95; p = { haltung: 'hockt', schaut: h2 || t < tD + 0.35 ? cam : t < tF ? [KX + 2.2, 0.5, -11.2] : [KX - 2.2, 0.5, -11.2], hand: { l: { ziel: t > tF - 0.1 ? hz1 : hz1.clone().add(new V(-0.05, 0.12, -0.25)), vor: true, form: 'finger' }, ...(i === 2 ? { r: { ziel: h2 ? hz2 : hz2.clone().add(new V(0, 0.2, -0.2)), vor: true, form: 'finger' } } : {}) }, ...(i === 1 ? { arme: { r: 'haengt' } } : {}), ...(fu ? { beine: 'hockt' } : {}), gesicht: t < tF + 0.3 ? 'schreck' : 'panik', kopfneig: 0.09 * Math.sin(t * 17), schweiss: 0.8, nass: 0.5, stoss: 0.15 * Math.sin(t * 19) }; }
    else { const u = weich(0, 0.55, br); kal.g.position.set(KX, RASEN + 0.12 * Math.sin(Math.PI * u), -9.75 - 1.1 * u); p = { haltung: 'sitztboden', schaut: cam, arme: { l: 'haendehoch', r: 'haendehoch' }, gesicht: br < 0.45 ? 'panik' : { augen: 'tot', brauen: 'traurig', mund: 'wellig' }, nass: 1, kopfneig: 0.1 * Math.sin(t * 9) * Math.exp(-br * 2) }; }
    kal.zeige(p, cam, t); o.zeige(t, cam);
  } };
} });

const haelt = (plan) => ({ id: 'haelt', ab: plan.an('Auch bei Tom') - 0.06, bau(R, plan, S) {
  const IX = -1.3, IS = H.SX - IX, o = H.strasse(R, 'regennacht', { mitte: [0, 5], dicht: [IS, 2.2] }), li = licht(o, 'regennacht'), cam = new Kamera(48), F = o.flut, tom = new Figur(H.TOM, { licht: li }), sm = H.stamm(o), rr = H.rettungsring(o), br = H.messbrett(o), hz = H.treibholz(o, 30, 11, [-11, 9, -4, 6.4]), a = new Fahrzeug('kombi', { ...AUTO, grob: true }); o.scene.add(tom.g, sm, rr, a.g); br.position.set(0.3, RASEN, 7.74); br.rotation.set(0, Math.PI, 0); o.licht([-1.2, 3.8, 5.0], { k: 12, weite: 12, farbe: 0xffd2a0 }); o.licht([-2, 3.2, 12.5], { k: 15, weite: 11, farbe: 0xffc88a });
  const tK = plan.an('Bis zum Knie') - 0.08, kn = plan.an('Knie'), hu = plan.an('Hüfte'), tN = plan.an('Nur noch') - 0.08, hb = plan.an('Handbreit'), tS = plan.an('ächzt') + 0.02, t0 = tS + 0.13, t1 = plan.an('keinen') - 0.1;
  const zeit = (t) => t < t0 ? t : t < t1 ? t0 + 0.05 * (t - t0) : t0 + 0.05 * (t1 - t0) + (t - t1); // die Zeit haelt fast an
  const SP = [H.spritzer(o, { ort: [IX, 0.74, 7.9], t0: tS, n: 120, v: [0, 4.6, -0.5], streu: 1.9, r: 0.042, boden: VOLL, dauer: 0.05, farbe: 0xa8845a }), H.spritzer(o, { ort: [IX, 0.8, 8.1], t0: tS + 0.02, n: 50, v: [0, 3.0, 0.8], streu: 1.1, r: 0.03, boden: 0.1, dauer: 0.05, seed: 8, farbe: 0xc8a67a })];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const z = zeit(t), w = spur([[S.ab, 0.36], [kn + 0.05, KNIE, 'linear'], [kn + 0.35, KNIE + 0.02, 'linear'], [hu + 0.12, HUEFTE], [tN, HUEFTE + 0.01, 'linear'], [hb + 0.1, VOLL]], t);
    const i = schnitte(cam, [[S.ab, [[S.ab, [-3.9, 2.5, 15.2], [0.9, 0.55, 7.2], 52], [tK, [-3.0, 2.0, 14.2], [0.9, 0.6, 7.2], 52]]],
      [tK, [[tK, [0.15, 1.3, 4.7], [0.0, 0.58, 8.6], 47], [tN, [0.0, 1.2, 5.1], [0.0, 0.6, 8.6], 47]]],
      [tN, [[tN, [0.8, 1.2, 5.3], [-1.85, 0.72, 8.6], 47], [tS - 0.1, [0.5, 1.15, 5.8], [-1.8, 0.74, 8.5], 47], [(t0 + t1) / 2 - 0.1, [1.9, 1.6, 8.7], [-1.9, 0.76, 8.5], 52], [t1, [1.6, 1.7, 10.6], [-1.95, 0.84, 8.68], 52], [S.bis, [0.7, 1.55, 11.0], [-2.4, 0.95, 8.75], 47]], { schlag: 0.35 * stoss(z, tS, 0.35, 9) }]], t);
    const s = z - tS, d = s < 0 ? 0 : s < 0.14 ? 0.46 * Math.sin((s / 0.14) * 1.5708) : 0.46 * Math.exp(-(s - 0.14) * 4.2) * Math.cos((s - 0.14) * 13), b = weich(tK, hb, t);
    o.ring.zeige({ dellen: i === 2 ? [{ s: IS, tief: d, breit: 0.95, hub: 0.28 }] : [], atmen: 1.5, zittern: weich(tS - 1, tS, t) * 0.5 * (s < 0 ? 1 : Math.exp(-s * 2)) }, z);
    // Stamm: treibt heran, drueckt die Delle, wird zurueckgeschoben
    const kante = 8.16, sz = s < 0 ? kante - 1.8 + 2.7 * s : s < 0.14 ? kante - 1.8 + d * 0.95 : kante - 1.8 + 0.44 * Math.exp(-(s - 0.14) * 4.2) - 0.95 * (s - 0.14) * (1 - Math.exp(-(s - 0.14) * 3)); F.zeige(w, z, { h: 1.25 }); H.treibe(sm, F, IX + 0.05 * Math.sin(z), i === 2 ? sz : 2 + 0.3 * (t - S.ab), z, { tief: -0.02, dreh: -Math.PI / 2, l: 1.5, b: 0.2, rest: 0.5, kipp: [s > 0 ? 0.07 * Math.exp(-s * 2) * Math.cos(s * 9) : 0, 0.3 * Math.sin(z * 0.6)] });
    H.treibe(rr, F, -0.62 + 0.03 * Math.sin(z), 7.75, z, { tief: -0.03, l: 0.3, b: 0.3, rest: 0.6 }); rr.rotateX(-1.2); rr.rotation.z += 0; const rq = rr.quaternion.clone(); rr.quaternion.setFromEuler(new THREE.Euler(0, Math.PI - 0.55, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.15 + 0.06 * Math.sin(z * 1.6), 0, 0.1 * Math.sin(z * 1.1)))); rr.visible = i === 2;
    hz(F, z, 0.5); H.treibe(a.g, F, 9 + 0.2 * (z - S.ab), -1.2, z, { tief: 0.43, dreh: 0.9, l: 1.9, b: 0.8, kipp: [-0.05, 0] }); a.zeige({ licht: 1, blinker: 'warn' }, z); SP.forEach((f) => f(z));
    F.zeige(w, z, { h: 1.25, schaum: 1.2, ringe: [[0.3, 7.7, 0.3, i === 1 ? 0.8 : 0.3], ...(i === 2 ? [[IX, sz + 1.5, 0.35, 0.5 + 0.5 * klemm(s * 8)], [IX, 7.9, 0.4 + 2.2 * Math.max(0, s), s > 0 ? Math.exp(-s * 1.2) : 0], [-0.62, 7.75, 0.42, 0.7]] : [])] });
    // Tom
    br.visible = i < 2; let p;
    if (i === 0) { tom.g.position.set(-0.6, RASEN, 11.1); p = { haltung: 'inhueften', nach: [0.5, 1, 0], schaut: [-5, 0.9, 10.2], gesicht: 'nervoes', kopfneig: 0.05 * Math.sin(t * 2) }; }
    else if (i === 1) { tom.g.position.set(-0.62, RASEN, 10.5); p = { haltung: 'steht', arme: t > hu - 0.1 ? 'aufsherz' : 'inhueften', schaut: t < kn ? [0.3, 0.4, 7.5] : t > hu + 0.3 ? cam : [0.3, 0.6, 7.5], gesicht: t < hu ? 'nervoes' : 'schreck', schweiss: 0.6, nass: 0.8, kopfneig: 0.05 * Math.sin(t * 6) }; }
    else { const hoch = s > 0 ? 0.16 * Math.exp(-s * 3) * Math.abs(Math.sin(s * 9)) : 0; tom.g.position.set(-2.75, 0.74 + hoch, 9.05); const ok = t > t1 + 0.35; p = { haltung: 'kniet', richtung: t < t0 ? 0.3 : undefined, schaut: ok ? cam : t < tS - 0.9 ? [-2.2, 0.75, 8.1] : sm, ...(t < tS - 0.25 ? { hand: { l: { ziel: new V(-2.35, 0.8, 8.15), vor: true, form: 'offen' } } } : ok ? { arme: 'jubelt' } : { arme: 'haendehoch' }), gesicht: ok ? 'freude' : t < tS - 0.3 ? 'nervoes' : 'panik', nass: 0.9, schweiss: ok ? 0 : 0.7, wind: s > 0 && !ok ? -0.6 : 0, kopfneig: 0.05 * Math.sin(z * 7) }; }
    tom.zeige(p, cam, i === 2 ? z : t); o.zeige(z, cam);
  } };
} });
export const teil2 = (plan) => [flut(plan), saecke(plan), haelt(plan)];
