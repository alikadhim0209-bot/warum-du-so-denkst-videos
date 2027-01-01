// Folge "ziegen", Teil 2: Wind dreht, Himmel orange, Feuer springt, Schlauch, Hoehepunkt an der Kante, aufgeschnittener Boden
import { redet } from './figur.js';
import * as H from './ziegen_hilfe.js';
import { THREE, klemm, weich, stoss, misch, hoehe, KANTE, SPRUNG, schnitte, schar, weide, Spritzer } from './ziegen_hilfe.js';
const V = THREE.Vector3, PI = Math.PI;
const hof = (x, z) => (x > -24.5 && x < -5.6 && z > 0.2) || (x > -8.6 && x < -5.9 && z > -2.6 && z < -1.2);

const wind = (plan) => ({ id: 'wind', ab: plan.an('Dann dreht') - 0.07, bau(R, plan, S) {
  const b = H.buehne(R, { ziegen: 70, nah: 30, feuer: { raster: 2.6, n: 420, tief: 11, licht: 1 } }), { h, cam, mira } = b, W = h.W, hahn = H.wetterhahn(W), t0 = plan.an('dreht'), t2 = plan.an('Und über') + 0.02, tB = plan.an('Berg'), tO = plan.an('orange');
  hahn.position.set(-19.4, 4.35, 4); h.o.dazu(hahn); const MX = -3.7, L = schar(44, { x0: -12, x1: 3, z0: -3.2, z1: 0.9, seed: 14, dx: 1.5, dz: 0.95, frei: (x, z) => hof(x, z) || x > -0.6 || (Math.abs(x - MX) < 0.9 && z > -2.6) });
  return { scene: b.scene, look: b.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [-17.6, 6.3, 7.6], [-19.3, 6.15, 4], 42], [t2, [-18.5, 6.6, 7.1], [-19.3, 6.3, 4], 42]]], [t2, [[t2, [MX + 0.6, 1.05, 3.4], [MX - 0.1, 2.0, -6], 54], [S.bis, [MX + 0.3, 1.3, 2.7], [MX - 0.1, 2.9, -8], 54]]]], t);
    const u = 0.55 * weich(t0, t2, t) + 0.45 * weich(t2, tO + 0.1, t); h.o.mische('ziegenfeuer', u); h.stand({ fress: 1, busch: 1, front: misch(-176, -128, weich(t2 - 0.5, S.bis + 0.5, t)) });
    const d = t - t0; hahn.userData.dreh(-0.35 + (d > 0 ? (PI * 4 + 1.9) * (1 - Math.exp(-2.3 * d) * Math.cos(2.0 * d)) : 0.08 * Math.sin(t * 5)));
    const a = (p) => weich(tB + (p.saat % 9) * 0.006 - 0.05, tB + 0.17, t); b.H.zeige(L.map((p) => { const w = weide({ ...p, r: p.saat % 3 ? p.r * 0.35 + (Math.cos(p.r) > 0 ? 0.9 : 2.2) * 0.65 : p.r }, t, { ruhe: 0.001 }), k = a(p), z = Math.atan2(Math.sin(PI / 2 - w.r), Math.cos(PI / 2 - w.r)); return { ...w, fress: w.fress * (1 - k), kau: 1 - k, kopf: 0.42 * k, dreh: misch(w.dreh, klemm(z, -1.3, 1.3), k), ohr: 0.5 * k }; }), cam, t);
    const um = weich(tB + 0.35, tB + 0.75, t); mira.zeige({ sichtbar: false }, cam, t); if (i) b.setz(mira, MX, -1.2).zeige({ haltung: 'steht', hinten: true, arme: um > 0.5 ? { r: 'haeltnacken', l: 'haengt' } : undefined, kopfneig: 0.06 * Math.sin(t * 2) }, cam, t);
    b.F.zeige(t, cam, { kraft: i ? weich(t2 - 0.2, tO, t) : 0, hoch: 14, mitte: MX - 3, breite: 130, wind: [0.1, 0.45], rauch: 1, funken: 0.25, rauchgross: 6 }); h.zeige(t, cam);
  } };
} });

const feuer = (plan) => ({ id: 'feuer', ab: plan.an('Das Feuer') - 0.07, bau(R, plan, S) {
  const b = H.buehne(R, { stimmung: 'ziegenfeuer', ziegen: 90, nah: 34, feuer: { n: 620 }, bodo: true }), { h, cam, mira, bodo, F } = b, W = h.W, fl = new H.Flammen(40); h.scene.add(fl.g);
  const A = S.ab, t2 = plan.an('den Hang') - 0.06, t3 = plan.an('Bodo hält') - 0.07, t4 = plan.an('Gartenschlauch') + 0.3, t5 = plan.an('Heraus') - 0.07, tD = plan.an('drei Tropfen'), t6 = plan.an('Die Flammen') - 0.07, t7 = plan.an('Zehn') - 0.07, t8 = plan.an('Fünf') - 0.07, tK = plan.an('plötzlich') + 0.05, t9 = plan.an('Und das') - 0.07, tP = t9, tE = plan.an('Ziegen', 2), tW = plan.an('weggefressen'), tN = tW;
  const spr = [plan.an('springt') - 0.35, plan.an('springt') + 0.05, plan.an('Busch', 1), plan.an('Busch', 2), plan.an('Busch', 2) + 0.55];
  const s10 = H.holzschild(W, '10 m'), s5 = H.holzschild(W, '5 m'), sm = H.holzschild(W, '@alis.clips_22', { b: 0.95, h: 0.2, y: 0.52 }), sm2 = H.holzschild(W, '22', { b: 0.3, h: 0.16, y: 0.28 }); const SX = -9.6; s10.position.set(-9.9, hoehe(-9.9, -9), -9); for (const q of [s5, sm, sm2]) q.position.set(SX, 0, KANTE + 0.5); h.o.dazu(s10, s5, sm, sm2);
  // Duese fuer die Nahaufnahme, Schlauch am Boden
  const BX = 11.9, BZ = -4.7, du = new THREE.Group(), D = new H.Bau(W); D.rohr('glanz', 0.028, 0.045, 0.2, [0, 0.1, 0], { c: 0xffcf3a, n: 20 }); D.rohr('glanz', 0.05, 0.05, 0.04, [0, 0.0, 0], { c: 0xc4861a, n: 20 }); D.rohr('glanz', 0.034, 0.03, 0.03, [0, 0.21, 0], { c: 0xc4861a, n: 20 }); D.rohr('farbe', 0.021, 0.021, 0.006, [0, 0.226, 0], { c: 0x1a1418, n: 16 }); D.stange('glanz', 0.023, [0, 0, 0], [0, -0.3, 0], { c: 0x3fc45c }); du.add(D.fertig()); h.scene.add(du);
  const sl = H.schlauchnetz([[BX + 0.19, 0.96, BZ - 0.16], [BX + 0.3, 0.82, BZ + 0.12], [BX + 0.75, 0.3, BZ + 0.3], [BX + 1.0, 0.15, BZ + 0.9], [BX - 0.4, 0.15, BZ + 1.15], [BX + 0.6, 0.15, BZ + 1.05], [BX + 2.6, 0.15, BZ + 0.6], [BX + 4.2, 0.15, BZ + 6.2]]); h.o.dazu(sl); const s2 = H.schlauchnetz([[0, -0.28, 0], [0.02, -0.5, 0.02], [0.16, -0.75, 0.1], [0.5, -1.1, 0.3]], 0.023, 0x3fc45c); du.add(s2);
  const TR = [0, 0.24, 0.48].map((a) => tD + a), tro = TR.map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), H.mat(0x8fdcf4, { roughness: 0.08, envMapIntensity: 2 })); m.material.emissive = new THREE.Color(0x3a8ab0); m.material.emissiveIntensity = 0.5; h.scene.add(m); m.userData.kind = 'noink'; return m; }), pf = TR.map((a, k) => { const s = new Spritzer({ n: 7, t0: a + 0.24, ort: [0, 0, 0], r: 0.008, v: [0.4, 0.9], seed: k + 2, boden: -9 }); h.scene.add(s.g); return s; });
  const MX = -11.1, wache = schar(40, { x0: -24, x1: -1.5, z0: -3.1, z1: -0.1, seed: 16, dx: 1.35, dz: 1.0, r: PI / 2, frei: (x, z) => hof(x, z) || (Math.abs(x - MX) < 0.75) || (x > -11.6 && x < -5.6) || (z > -2.9 && x > MX - 1 && x < -7) }), vorn = [[-10.75, -1.5, 1, PI / 2 + 0.25], [-12.2, -2.8, 2, PI / 2 - 0.2], [-13.3, -2.9, 0, PI / 2 + 0.1], [-14.4, -2.8, 6, PI / 2 - 0.1]].map(([x, z, fell, r], k) => ({ x, z, fell, r, s: 1.08, saat: k * 13 + 2, fein: 1, name: 'v' + k }));
  // gezeigte Filmzeit -> Flammenzeit: am Hoehepunkt haelt alles fast an
  const LZ = 0.1, z0 = tK + 0.28, z1 = tK + 2.5, zeitl = (t) => (t < z0 ? t : t < z1 ? z0 + (t - z0) * LZ : z0 + (z1 - z0) * LZ + (t - z1));
  const asche = new Spritzer({ n: 90, c: 0xffa040, r: 0.022, t0: 0, ort: [-10.5, 0.3, KANTE + 0.05], v: [3.6, 5.2], seed: 8, g: 5, boden: 0.02 }); asche.I.material.emissive = new THREE.Color(0xff6a10); asche.I.material.emissiveIntensity = 2; h.scene.add(asche.g);
  const CX = -9.05; 
  return { scene: b.scene, look: b.look, cam, zeige(t) {
    const ey = (x, z) => hoehe(x, z), fz = misch(-15.5, -8.2, klemm((t - t2) / (t3 - t2))), i = schnitte(cam, [
      [A, [[A, [0.6, ey(0.6, -27) + 1.5, -27.0], [-4.4, ey(-4.4, -30.5) + 1.1, -30.5], 52], [t2, [0.9, ey(0.9, -18) + 1.6, -18.0], [-4.6, ey(-4.6, -22.5) + 1.0, -22.5], 52]]],
      [t2, [[t2, [2.2, ey(2.2, -12.5) + 0.75, -11.3], [2.0, ey(2, -19) + 1.0, -19], 50], [t3, [2.5, 0.85, -4.4], [2.1, ey(2, -12) + 1.1, -12], 50]]],
      [t3, [[t3, [BX + 0.95, 1.95, BZ + 3.3], [BX - 0.1, 1.55, BZ - 3], 50], [t4, [BX + 0.75, 1.8, BZ + 2.5], [BX - 0.1, 1.5, BZ - 3], 50]]],
      [t4, [[t4, [BX - 0.75, 1.05, BZ - 3.0], [BX + 0.05, 1.12, BZ], 44], [t5, [BX - 0.55, 1.1, BZ - 2.2], [BX + 0.05, 1.2, BZ], 44]]],
      [t5, [[t5, [BX + 0.1, 1.2, BZ - 2.3], [BX - 0.04, 1.2, BZ], 42], [t6, [BX + 0.05, 1.25, BZ - 1.9], [BX - 0.04, 1.2, BZ], 42]]],
      [t6, [[t6, [-4.6, 7.6, 7.5], [-10.0, 1.1, -10], 54], [t7, [-5.4, 5.2, 4.2], [-10.6, 0.9, -10], 54]]],
      [t7, [[t7, [-9.3, 1.25, -6.0], [-9.85, 1.1, -9], 48], [t8, [-9.45, 1.15, -6.55], [-9.88, 1.05, -9], 48]]],
      [t8, [[t8, [-8.15, 0.95, -0.35], [-9.75, 0.42, -4.6], 50], [tK + 0.15, [-8.2, 1.15, -0.7], [-9.95, 0.62, -4.6], 50], [z1, [-7.9, 1.3, -2.1], [-11.6, 1.15, -3.25], 52], [t9, [-8.75, 1.4, -2.3], [-11.3, 1.22, -3.05], 48]]],
      [t9, [[t9, [-13.5, 1.15, -5.3], [CX, 0.62, -4.35], 48], [S.bis, [-12.9, 0.95, -4.0], [CX, 0.72, -3.75], 46]]]], t);
    const tf = zeitl(t), schn = i === 8, kra = i < 7 ? 1 : i === 7 ? 1 - 0.55 * weich(z1 + 0.2, t9 + 0.6, t) : i === 9 ? 0.5 * (1 - weich(tW - 0.05, tW + 0.45, t)) : 0;
    // wo die Front steht (uF); am Hoehepunkt prallt sie genau auf die Kante
    const fU = [misch(-36, -24, klemm((t - A) / (t2 - A))) - 2, fz - 2.4, misch(-13.5, -11.5, klemm((t - t3) / (t4 - t3))), -30, -30, misch(-25, -15.5, klemm((t - t6) / (t7 - t6))), misch(-13.2, -11.1, klemm((t - t7) / (t8 - t7))), t < tK ? misch(-10.5, -5.2, klemm((t - t8) / (tK - t8)) ** 1.6) : misch(-5.2, -1.2, klemm((t - tK) / 0.22)), 0, 20][i];
    // Aufschnitt: Front laeuft langsam durch die Halme bis zur Kante
    const sf = misch(-5.0, KANTE, klemm((t - t9) / (tE - t9))); 
    h.stand({ fress: 1, busch: 1, front: schn ? sf + 0.02 : fU, glut: i === 9 ? 0.45 * kra * 2 : schn ? 1 - 0.8 * weich(tE + 0.3, tN + 0.3, t) : 1, wellen: schn ? 0.06 : 1, frei: schn ? [-12.0, -4.9, 2.6] : i === 2 || i === 3 || i === 4 ? [BX - 0.3, BZ - 2.4, 1.6] : i === 6 ? [-9.5, -6.6, 1.7] : i === 9 ? [-11.2, -6.8, 1.6] : i === 1 ? [2.4, (fz + 6.5), 1.4] : undefined });
    if (schn) this.sf = sf;
    s10.visible = i === 5 || i === 6; s5.visible = i >= 5 && !schn; sm.visible = sm2.visible = i === 7; sl.visible = i >= 2 && i <= 4;
    // Flammen: springende Glut von Busch zu Busch / kleine Zungen an der Kante / Halmflamme
    const Z = []; if (i === 0) { SPRUNG.forEach(([x, z], k) => { const u = t - spr[k]; if (u > 0) for (let j = 0; j < 4; j++) Z.push([x + 0.45 * Math.cos(j * 1.7), ey(x, z), z + 0.45 * Math.sin(j * 1.7), 2.5 * weich(0, 0.28, u) * (0.75 + 0.3 * Math.sin(j * 3)), k * 0.13 + j * 0.21, 1]); const v = (t - spr[k] + 0.32) / 0.32; if (k && v > 0 && v < 1) { const [a, c] = SPRUNG[k - 1]; for (let j = 0; j < 4; j++) { const w = klemm(v - j * 0.07), X = misch(a, x, w), Q = misch(c, z, w); Z.push([X, misch(ey(a, c), ey(x, z), w) + 0.9 + 3.4 * w * (1 - w), Q, 0.9 - j * 0.17, 0.4 + j * 0.1, 1]); } } }); }
    if (schn) { const aus = weich(tN - 0.1, tN + 0.35, t), an = weich(t9 - 0.3, t9 + 0.05, t); for (let j = 0; j < 7; j++) { const z = sf - 0.06 - j * 0.3 * (1 - 0.0), q = j ? (0.62 - j * 0.07) * (1 - weich(tE - 0.2, tN - 0.2 + j * 0.02, t)) : misch(1.25, 0.4, weich(tE + 0.25, tN, t)) * (1 - aus); const hop = j ? 0 : 0.16 * Math.abs(Math.sin((t - t9) * 9)) * (t < tE + 0.2 ? 1 : 0); if (z > -11) Z.push([CX + 0.22 + 0.1 * (j % 2), ey(CX, z) + 0.02 + hop, z, q * an, 0.1 + j * 0.17, 1]); } for (let j = 0; j < 5; j++) { const X = CX + [-1.1, -0.55, 0.75, 1.3, 1.9][j], q = (0.5 + 0.12 * Math.sin(t * 7 + j * 2)) * weich(tE - 0.5 + j * 0.06, tE - 0.1 + j * 0.06, t) * (1 - weich(tN - 0.25 + j * 0.07, tN + 0.05 + j * 0.07, t)); if (q > 0.01) Z.push([X, ey(X, KANTE), H.kante(X) - 0.15, q, 0.3 + j * 0.13, 1]); } }
    fl.zeige(Z, tf, cam, { wind: i === 0 ? [0.1, 0.35] : [0, 0.12], licht: i === 0 ? 14 : 5 });
    F.zeige(t, cam, { tr: tf, kraft: schn || i === 3 || i === 4 ? 0 : kra, hoch: i === 0 ? 2.2 : i === 5 ? 2.6 : i === 7 ? 1.6 + 0.5 * weich(tK, z0, t) + 0.8 * Math.exp(-(((tf - tK - 0.16) / 0.2) ** 2)) : i === 9 ? 0.8 : 2.1, mitte: [-4, 2.2, BX - 0.4, 0, 0, -8, -9.9, -10.6, 0, -11.5][i], breite: [22, 12, 13, 1, 1, 34, 9, 15, 1, 12][i], wind: [0.06, i === 7 ? 0.2 + 0.18 * weich(tK - 0.1, tK + 0.25, tf) : 0.4], rauch: i === 9 ? 0.5 * kra * 2 : [1, 1, 1, 0, 0, 1, 0.8, 0.8, 0, 0][i], funken: i === 7 ? 1 : 0.7, fern: i === 5 ? 1.35 : 1, tief: i === 7 ? 3.4 : undefined });
    asche.t0 = tK + 0.05; asche.zeige(i === 7 ? (tf > tK ? tK + (tf - tK) * 1 + (t > z0 && t < z1 ? (t - z0) * 0.06 : t >= z1 ? (z1 - z0) * 0.06 : 0) : tf) : -9);
    // Bodo mit Schlauch
    if (i >= 2 && i <= 4) { b.setz(bodo, BX, BZ, 0.15); const schau = weich(TR[2] + 0.12, TR[2] + 0.4, t), zi = 0.02 * Math.sin(t * 21); s2.visible = i === 4;
      const ax = i === 4 ? new V(BX + 0.07 + zi * 0.3, 0.98 + 0.06 * schau, BZ - 0.42) : new V(BX + 0.19, 0.98 + zi, BZ - 0.45); du.position.copy(ax); du.rotation.set(i === 4 ? -0.2 : -1.5, 0, i === 4 ? 1.35 - 1.0 * schau : 0);
      du.updateMatrixWorld(true); const gr = du.localToWorld(new V(0, 0.03, 0)), g2 = du.localToWorld(new V(0, -0.13, 0));
      const wasch = { sichtbar: true, haltung: 'steht', beine: 'breit', hand: i === 2 ? undefined : { r: { ziel: gr, vor: false }, l: { ziel: g2, vor: false } }, schweiss: 0.8 };
      if (i === 2) bodo.zeige({ haltung: 'steht', beine: 'breit', hinten: true, arme: { r: 'haelt', l: 'haengt' }, hand: { r: { ziel: gr } }, neigung: 0.05 * Math.sin(t * 9) }, cam, t);
      else if (i === 3) bodo.zeige({ ...wasch, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' }, stoss: 0.06 * Math.sin(t * 23), kopfneig: 0.05 * Math.sin(t * 11) }, cam, t);
      else bodo.zeige({ ...wasch, tiefe: 0, gesicht: t < TR[2] + 0.1 ? { augen: 'weit', brauen: 'hoch', mund: 'klein' } : { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, blick: [0.05, 0.75], kopfneig: 0.1 * schau, neigung: 0.06 * schau, blinzeln: false }, cam, t);
    } else bodo.zeige({ sichtbar: false }, cam, t);
    du.visible = i >= 2 && i <= 4;
    { du.updateMatrixWorld(true); const q = du.localToWorld(new V(0, 0.235, 0)); TR.forEach((a, k) => { const s = t - a, wachs = weich(-0.3, 0, s), m = tro[k]; m.visible = i === 4 && s > -0.3 && (k === 0 || s > -0.2) && s < 0.5; const f = Math.max(0, s), r = 0.032 * wachs; m.scale.set(r * (1 - 0.15 * klemm(f * 6)), r * (1 + 0.5 * klemm(f * 6)), r); m.position.set(q.x - 0.01, q.y - 0.02 - 4.9 * f * f, q.z - 0.01); pf[k].zeige(-9); }); }
    // Mira und die Ziegen auf der sicheren Seite
    let P = []; const ruh = (p) => ({ ...p, kau: 0.0, kopf: 0.22 + 0.04 * Math.sin(t * 1.3 + p.saat), ohr: 0.3, dreh: (p.d ?? 0.25 * Math.sin(p.saat * 3)) });
    if (i === 5) P = [...wache.map(ruh), ...vorn.map(ruh)]; else if (i === 7) P = [...wache.map(ruh), ...vorn.map((p, k) => ({ ...ruh(p), kau: k === 0 && t > tK + 1 ? 1 : 0, dreh: [-0.6, 0.15, 0.2, 0][k] * weich(tK, z1, t) }))];
    else if (schn) P = [{ x: CX + 0.35, z: -2.62, r: PI / 2, s: 1.14, fell: 0, saat: 3, name: 'held', fein: 1, kau: 1, kopf: 0.12 + 0.1 * weich(tP, tE, t) + 0.03 * Math.sin(t * 2), dreh: 0.1 * Math.sin(t * 1.4), ohr: 0.5 * weich(tP, tE, t) }, ...[[-7.2, -1.6, 1], [-6.4, -2.7, 2]].map(([x, z, fell], k) => ruh({ x, z, r: PI / 2, s: 1, fell, saat: 9 + k * 7, d: 0 }))]; else if (i === 9) { const bi = weich(tW - 0.12, tW, t) * (1 - weich(tW + 0.12, tW + 0.3, t)); P = [...wache.filter((p) => p.z > -1.8).map((p) => ruh({ ...p, d: 0 })), ...vorn.map((p, k) => ({ ...ruh(p), x: [-10.72, -12.28, -13.5, -9.6][k], z: [-3.0, -2.95, -2.8, -2.9][k], r: PI / 2, kau: 1, maul: k === 0 ? bi : 0, kopf: 0.16 + (k === 0 ? 0.2 * bi : 0), dreh: 0.14 * Math.sin(t * 1.1 + k * 2) }))]; }
    if (schn) b.setz(mira, -7.6, -3.2).zeige({ haltung: t < tN ? 'haeltvor' : 'steht', nach: -PI / 2, gesicht: t < tN ? { augen: 'weit', brauen: 'hoch', mund: 'klein' } : { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' }, schaut: [CX, 0.5, sf], blinzeln: false }, cam, t); else if (i === 5 || i === 7 || i === 9) { const st = t > tK + 0.25; b.setz(mira, i === 9 ? -11.5 : MX, i === 9 ? -3.0 : -2.85); mira.zeige(i === 9 ? { haltung: 'inhueften', gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.06 * Math.sin(t * 3), stoss: 0.06 * Math.sin(t * 8) } : i === 7 ? { haltung: st ? 'steht' : 'haeltvor', arme: st ? { l: 'haengt', r: 'locker' } : undefined, nach: PI / 2, schaut: t > z0 + 0.5 ? [-10.2, 1.2, -5.4] : undefined, gesicht: st ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : { augen: 'weit', brauen: 'traurig', mund: 'zaehne' }, blinzeln: false } : { haltung: 'steht', hinten: true }, cam, t); } else mira.zeige({ sichtbar: false }, cam, t);
    b.H.zeige(P, cam, t); h.zeige(tf, cam);
  } };
} });
export const teil2 = (plan) => [wind(plan), feuer(plan)];
