// Teil 4: Morgen. Strasse als See, Toms trockener Rasen, Kalle in der Badewanne
import { Kamera } from './folge.js';
import { Figur, redet } from './figur.js';
import { Fahrzeug } from './fahrzeuge.js';
import * as H from './schlauch_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, effekt, schnitte, licht, RASEN, VOLL } from './schlauch_hilfe.js';
import { AUTO, PX, PZ } from './schlauch_1.js';
const morgen = (plan) => ({ id: 'morgen', ab: plan.an('Am Morgen') - 0.06, bau(R, plan, S) {
  const o = H.strasse(R, 'morgen', { mitte: [0, 3] }), li = licht(o, 'morgen'), cam = new Kamera(50), F = o.flut, P = new H.Pumpe(o), tom = new Figur(H.TOM, { licht: li }), kal = new Figur(H.KALLE, { licht: li }), T = H.TONNFARB.map((c) => H.rolltonne(o, c)), gr = H.grill(o), wa = H.wanne(o), pf = H.pfanne(o), a = new Fahrzeug('kombi', AUTO), st = H.requisite('klappstuhl', { farbe: 0xff7a1a }), rr = H.rettungsring(o), hz = H.treibholz(o, 26, 31, [-16, 16, -6, 5]);
  P.g.position.set(PX, RASEN, PZ); const TX = 0.4, TZ = 11.35; st.position.set(TX, RASEN, TZ + 0.05); st.rotation.y = Math.PI; rr.position.set(TX + 1.15, 1.02, 11.9); o.scene.add(tom.g, kal.g, ...T, gr, wa, pf, a.g, st, rr); rr.visible = false;
  const tR = plan.an('Nur Toms') - 0.06, tD = plan.an('Da paddelt') - 0.06, tK = plan.an('Hast') - 0.08, tT = plan.an('Tom grinst') - 0.06, tKl = plan.an('Klar'), tZ = plan.an('Der Zentimeter') - 0.05, tZ2 = plan.ende('Zentimeter', 2);
  const kx = (t) => t < tK ? 5.4 - 1.72 * (t - tD) : 5.4 - 1.72 * (tK - tD) - 0.06 * (t - tK);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = kx(t), WZ = 6.35;
    const i = schnitte(cam, [[S.ab, [[S.ab, [-14, 1.6, 0.4], [14, 1.9, 1.6], 52], [tR, [-17.5, 6.6, -1.6], [10, 1.4, 4.0], 52]]],
      [tR, [[tR, [-3.0, 0.65, 12.2], [TX - 0.3, 0.74, 10.95], 50], [tD, [-3.3, 1.05, 12.0], [TX - 0.3, 0.78, 10.95], 50]]],
      [tD, [[tD, [4.3, 1.7, 10.3], [4.75, 0.85, WZ], 52], [tK, [1.0, 1.6, 10.1], [0.55, 0.92, WZ], 50]]],
      [tK, [[tK, [kx(tK) + 0.3, 1.45, 9.4], [kx(tK) - 0.18, 1.2, WZ], 46], [tT, [kx(tK) + 0.05, 1.5, 8.85], [kx(tK) - 0.18, 1.22, WZ], 46]]],
      [tT, [[tT, [-0.7, 1.2, 8.9], [TX + 0.02, 1.02, TZ], 42], [tZ, [-0.35, 1.18, 9.25], [TX, 1.05, TZ], 42]]],
      [tZ, [[tZ, [kx(tZ) + 0.1, 1.5, 9.2], [kx(tZ) - 0.18, 1.13, WZ], 44], [S.bis, [kx(tZ) - 0.05, 1.55, 8.75], [kx(tZ) - 0.18, 1.16, WZ], 43]]]], t);
    F.zeige(VOLL, t, { h: 0.8 }); T.forEach((g, k) => H.treibe(g, F, [-8, -3.5, 7.5][k] + 0.25 * (t - S.ab), [1.5, 3.2, 0.5][k], t, { tief: 0.34, dreh: k + 0.15 * t, kipp: [0.12 * (k - 1), 0.1] })); H.treibe(gr, F, -5.6 + 0.2 * (t - S.ab), -0.6, t, { tief: 0.5, dreh: 0.4 * t, kipp: [0.15, 0.1] }); H.treibe(a.g, F, 8.6 + 0.12 * (t - S.ab), -1.4, t, { tief: 0.43, dreh: 0.8, l: 1.9, b: 0.8, kipp: [-0.055, 0.02] }); a.zeige({ blinker: 'warn' }, t); hz(F, t, 0.3);
    wa.visible = pf.visible = i >= 2;
    // Badewanne, Kalle paddelt mit der Pfanne
    const zug = t * 5.2, pa = t < tK ? 1 : 0.25 * (1 - weich(tK, tK + 0.5, t)) + 0.1; H.treibe(wa, F, x, WZ, t, { tief: 0.27, dreh: 0, l: 0.6, b: 0.3, kipp: [0.03 * Math.sin(zug), 0.035 * Math.sin(zug + 1) * pa] });
    const fall = weich(tZ2 - 0.1, tZ2 + 0.35, t), pz = new V(x - 0.78 + 0.2 * Math.sin(zug) * pa, VOLL - 0.02 + 0.2 * Math.max(0, Math.cos(zug)) * pa + (t >= tK ? 0.18 * (1 - fall) : 0), WZ + 0.66), ha = new V(x - 0.36 + 0.1 * Math.sin(zug) * pa, 1.16 - 0.08 * fall, WZ + 0.44), di = ha.clone().sub(pz).normalize(); 
    const hoch = i === 2 ? 0 : 1; if (hoch) { pz.set(x - 0.66, 1.42 - 0.04 * fall + 0.015 * Math.sin(t * 3), WZ + 0.36); di.set(0.84, -0.44 + 0.04 * fall, 0.0).normalize(); } pf.position.copy(pz); pf.quaternion.setFromUnitVectors(new V(1, 0, 0), di); if (hoch) pf.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new V(1, 0, 0), 1.15)); pf.updateMatrixWorld(true); pf.f[0].position.set(hoch ? 0.62 : 0.74, 0.05, 0); pf.f[1].position.set(hoch ? 0.42 : 0.5, 0.04, 0); const g1 = pf.localToWorld(new V(hoch ? 0.62 : 0.74, 0.05, 0)), g2 = pf.localToWorld(new V(hoch ? 0.42 : 0.5, 0.04, 0));
    F.zeige(VOLL, t, { h: 0.8, ringe: [[x, WZ, 0.62, 0.6 + 0.3 * pa], [pz.x, pz.z, 0.16, 0.9 * pa], [8.6 + 0.12 * (t - S.ab), -1.4, 1.1, 0.6], [-3.5 + 0.25 * (t - S.ab), 3.2, 0.35, 0.6]] });
    const rk = redet(plan, t, plan.an('Hast'), plan.ende('so einen Schlauch')); kal.g.position.set(x + 0.02, wa.position.y - 0.3, WZ - 0.02);
    kal.zeige({ sichtbar: i >= 2, haltung: 'sitzt', sitzhoehe: 0.45, nach: i === 2 ? Math.PI : [TX, 1, 11], schaut: i >= 3 ? (i === 5 || t > tK + 0.5 ? cam : [TX, 1, 11]) : undefined, hand: { l: { ziel: hoch ? g1 : g2, vor: true, form: 'faust' }, r: { ziel: hoch ? g2 : g1, vor: true, form: 'faust' } }, sprechen: rk, neigung: 0.06 * Math.sin(zug) * pa, kopfneig: i === 5 ? 0.1 * fall + 0.02 * Math.sin(t * 5) : 0.06 * Math.sin(t * 3.1), nass: 0,
      gesicht: i === 5 ? (t < plan.an('Zentimeter', 2) + 0.18 ? { augen: 'gross', brauen: 'hoch', mund: 'klein' } : { augen: 'weit', brauen: 'hoch', mund: 'staunen' }) : i === 3 ? { augen: 'gross', brauen: 'traurig', mund: 'laecheln' } : { augen: 'halb', brauen: 'traurig', mund: 'wellig' }, schweiss: i === 5 ? weich(tZ2, tZ2 + 0.2, t) : 0, stoss: i === 5 ? 0.3 * stoss(t, plan.an('Zentimeter', 2) + 0.18, 0.5, 4) : 0 }, cam, t);
    // Tom: Stuhl, Fuesse auf dem Schlauch
    const rt = redet(plan, t, tKl, plan.ende('Zentimeter', 2)), wi = 0.02 * Math.sin(t * 3.4); tom.g.position.set(TX, RASEN, TZ); P.zeige(0);
    tom.zeige({ haltung: 'sitzt', sitzhoehe: 0.44, richtung: i === 1 ? -1 : undefined, ...(i === 1 ? { fuss: { l: [-0.98, 0.84 + wi], r: [-0.86, 0.9 - wi] }, arme: 'hintermkopf', neigung: 0.16 } : i === 4 ? { arme: t > tKl ? { l: 'hintermkopf', r: 'haeltauf' } : 'hintermkopf' } : { arme: 'hintermkopf', nach: Math.PI / 2 }), schaut: i === 4 ? cam : i === 1 ? undefined : [x, 1, WZ], gesicht: i === 4 ? (t < tT + 0.35 ? 'zufrieden' : { augen: 'halb', brauen: 'frech', mund: 'grinsen' }) : 'zufrieden', sprechen: i === 4 ? rt : 0, kopfneig: 0.05 * Math.sin(t * 2.2) }, cam, t);
    o.ring.zeige({}, t); o.zeige(t, cam);
  } };
} });
export const teil4 = (plan) => [morgen(plan)];
