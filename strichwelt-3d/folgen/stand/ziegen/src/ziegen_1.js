// Folge "ziegen", Teil 1 (Tag): Herde stuermt aus dem Haenger, Garten weg, Bodo am Pool, Mira ruhig; drei Wochen fressen, Unterhose, Grenze
import { Figur, redet, Ding } from './figur.js';
import * as H from './ziegen_hilfe.js';
import { THREE, klemm, weich, stoss, misch, hoehe, KANTE, schnitte, schar, weide, lauf, sprung, sitzM, Spritzer } from './ziegen_hilfe.js';
const V = THREE.Vector3, PI = Math.PI;
// Sonnenblume im Topf; kopf = eigene Gruppe (wird gefressen)
function blume(W) { const g = new THREE.Group(), B = new H.Bau(W); B.rohr('farbe', 0.11, 0.14, 0.2, [0, 0.1, 0], { c: 0xc4683a, n: 16 }); B.rohr('farbe', 0.15, 0.15, 0.05, [0, 0.21, 0], { c: 0xd47a48, n: 16 }); B.stange('farbe', 0.014, [0, 0.2, 0], [-0.05, 0.5, 0], { c: 0x5f8f2f }); B.stange('farbe', 0.03, [0, 0.3, 0], [0.1, 0.36, 0.02], { c: 0x6fa036 }); g.add(B.fertig()); const k = new THREE.Group(), K = new H.Bau(W); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; K.kasten('farbe', [0.1, 0.055, 0.018], [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0], { c: i % 2 ? 0xff8f1c : 0xffa928, r: [0, 0, a] }); } K.rohr('farbe', 0.07, 0.07, 0.04, [0, 0, 0.005], { c: 0x5a3018, r: [PI / 2, 0, 0], n: 16 }); k.add(K.fertig()); k.position.set(-0.05, 0.54, 0.03); g.add(k); g.userData.k = k; return g; }
const hof = (x, z) => (x > -24.5 && x < -5.6 && z > 0.2) || (x > -8.6 && x < -5.9 && z > -2.6 && z < -1.2);

const auftakt = (plan) => ({ id: 'auftakt', ab: 0, ueber: H.schrift('500 ZIEGEN?!', -0.2, 2.0, 0.15), bau(R, plan, S) {
  const b = H.buehne(R, { ziegen: 90, nah: 34, bodo: true }), { h, cam, mira, bodo } = b, W = h.W, T = H.haenger(W), bl = blume(W), ZT = 2.3; T.position.set(-3.7, 0, ZT); h.o.dazu(T, bl); T.userData.klappe(1);
  const t2 = plan.an('Und') - 0.06, t3 = plan.an('ganzen') - 0.05, tW = plan.an('weg') + 0.06, t4 = plan.an('Nachbar') - 0.08, tP = plan.an('Pool') + 0.02, t5 = plan.an('Rufst') - 0.09, t6 = plan.an('Mira') - 0.08, tS = plan.an('satt') + 0.05;
  const Z = H.rng(3), L = Array.from({ length: 64 }, (_, k) => { const s = k % 2 ? 1 : -1; return { k, rx: (Z() - 0.5) * 1.5, fx: k % 5 === 2 ? -0.95 - 0.2 * Z() : (s < 0 ? -0.5 : 1.1) * 1 + s * (0.2 + 3.2 * Z() ** 1.2), ab: -2.6 + k * 0.095, v: 5.0 + 0.8 * Z(), s: 0.9 + 0.25 * Z(), fell: Math.floor(Z() * 90), saat: k * 7 }; });
  const weid = schar(60, { x0: -30, x1: -1.6, z0: -3.4, z1: 9, seed: 5, frei: (x, z) => hof(x, z) || (Math.abs(x + 11.2) < 2.4 && Math.abs(z + 1.8) < 1.3) });
  const hinten = schar(34, { x0: -8, x1: -0.9, z0: -3.5, z1: 0.6, seed: 8, frei: (x, z) => (Math.abs(x + 2.9) < 1.7 && Math.abs(z + 1.9) < 1.25) || (z > -1.6 && x > -5 && x < -0.5) || hof(x, z) });
  const gl = new Ding({ was: 'cocktail' }), sp = new Spritzer({ n: 60, t0: tP + 0.42, ort: [11.55, 0, -0.55], v: [1.3, 3.2], r: 0.045, boden: -0.1 }); h.scene.add(gl.g, sp.g);
  return { scene: b.scene, look: b.look, cam, zeige(t) {
    const kx = -38.4 + 1.05 * (t - t2), i = schnitte(cam, [
      [0, [[0, [-3.5, 2.15, -6.9], [-3.62, 1.42, -2.2], 52], [t2, [-3.55, 1.75, -5.9], [-3.62, 1.5, -2.2], 52]], { schlag: 0.5 * stoss(t, 0.05, 0.5, 8) }],
      [t2, [[t2, [kx + 2.1, 0.5, 7.15], [kx - 1.2, 0.22, 7.55], 52], [t3, [kx + 1.8, 0.62, 7.25], [kx - 1.2, 0.2, 7.55], 52]]],
      [t3, [[t3, [-11.15, 1.3, 1.25], [-11.22, 1.12, -1.9], 46], [t4, [-11.3, 1.28, 0.75], [-11.24, 1.16, -1.9], 44]]],
      [t4, [[t4, [11.6, 1.05, 3.3], [10.15, 0.98, -1], 46], [t5, [11.3, 0.9, 2.5], [10.1, 0.95, -1], 47]]],
      [t5, [[t5, [9.9, 1.38, 1.5], [9.55, 1.28, -1], 46], [t6, [9.7, 1.4, 1.1], [9.6, 1.32, -1], 46]]],
      [t6, [[t6, [-2.5, 1.3, 1.0], [-2.95, 1.15, -2.2], 46], [S.bis, [-2.6, 1.34, 0.15], [-2.85, 1.25, -2.2], 42]]]], t);
    const fr = i === 1 ? (((kx + 42) / 42 + 4) / 7) / 1.06 : i === 0 ? misch(0.1215, 0.127, klemm(t / t2)) : i === 2 ? 0.085 : i < 5 ? 0.12 : 0.2;
    h.stand({ fress: fr, busch: 0, frei: i === 0 ? [-3.5, -5.6, 1.7] : i === 1 ? [kx + 2.0, 7.2, 1.35] : i === 3 || i === 4 ? [10, 3, 1.6] : i === 5 ? [-2.6, 0.4, 1.3] : undefined }); T.visible = i === 0;
    let P;
    if (i === 0) P = L.flatMap((q) => { const w = q.v * (t - q.ab); if (w < 0) return []; const z = 6.9 - w; if (z < -14) return []; const u = weich(-0.2, -2.7, z), d = (weich(-0.2, -2.7, z - 0.1) - u) * (q.fx - q.rx) / 0.1, auf = z > ZT - 2.05; const p = { x: -3.7 + misch(q.rx, q.fx, u), z, r: PI / 2 - Math.atan(d), s: q.s, fell: q.fell, saat: q.saat, gang: 'rennt', weg: w, maul: q.k % 3 ? 0 : 0.8, schwanz: 1 }; if (auf) Object.assign(p, { ground: H.rampe(z, ZT), hang: false }); const nahe = q.k % 5 === 2 ? 1.5 : q.k % 3 === 0 ? 0.5 : 0; return [nahe ? sprung(p, (-4.3 - z) / 3.6, nahe) : p]; }).concat([[-4.75, -3.15, 0.25, 1], [-4.5, -3.95, 0.5, 6], [-2.35, -3.3, 2.7, 2]].map(([x, z, r, f], k) => ({ x: x + (k < 2 ? 0.16 * t : 0), z, r, s: 1.02, fell: f, saat: k * 17 + 2, fein: 1, fress: 0.94 + 0.06 * Math.sin(t * 6 + k * 2), kau: 1, gang: k < 2 ? 'geht' : undefined, weg: 0.16 * t })));
    else if (i === 1) P = [...[6.72, 7.5, 8.3].map((z, k) => ({ ...weide({ x: kx - 0.78 - 0.14 * (k % 2), z, r: 0.05 * (k - 1), s: 1.02 + 0.06 * k, fell: [0, 1, 6][k], saat: k * 31, fein: 1 }, t, { ruhe: 0 }), fress: 0.93 + 0.07 * Math.sin(t * 5 + k * 2), gang: 'geht', weg: kx + k * 0.3 })), ...schar(40, { x0: -58, x1: -40.6, z0: 3.6, z1: 11, seed: 4, r: 0 }).map((p) => lauf(weide(p, t), 1.05 * (t - t2), 'geht'))];
    else if (i === 2) { const a = weich(t3, t3 + 0.5, t), sn = weich(tW - 0.3, tW - 0.05, t); P = [...weid.map((p) => weide(p, t)), { x: -12.55 + 0.34 * a + 0.13 * sn, z: -1.62, r: 0, s: 1.14, fell: 2, saat: 11, name: 'dieb', fein: 1, gang: a < 1 ? 'geht' : undefined, weg: 0.34 * a, kopf: 0.25 + 0.3 * sn - 0.15 * weich(tW + 0.1, tW + 0.35, t), maul: t < tW ? 0.9 * sn : 0, kau: t > tW + 0.08 ? 1 : 0, ohr: 0.4 }]; }
    else P = i === 5 ? [...hinten.map((p) => { const w = weide(p, t, { ruhe: 0.06 }), a = weich(tS + (p.saat % 7) * 0.012, tS + 0.24, t); return { ...w, fress: w.fress * (1 - a), kopf: 0.3 * a, dreh: misch(w.dreh, klemm(wendung(p, cam), -1.1, 1.1), a), kau: 1 - a }; }), { x: -4.12, z: -2.72, r: 0.02, s: 1.14, fell: 1, saat: 3, fein: 1, kau: 1, dreh: -0.5 - 0.2 * Math.sin(t * 1.3), kopf: 0.1 }] : schar(50, { x0: -22, x1: -1, z0: -3.5, z1: 12, seed: 6, frei: hof }).map((p) => weide(p, t));
    // Mira
    if (i === 0) b.setz(mira, -3.35, -2.7).zeige({ haltung: 'steht', arme: { r: 'haeltauf', l: 'haeltauf' }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.1 * Math.sin(t * 7), stoss: 0.1 * Math.sin(t * 13), wind: 0.08 * Math.sin(t * 5) }, cam, t);
    else if (i === 2) { b.setz(mira, -11.05, -1.75); const top = new V(-11.28, 0.78 - 0.05 * weich(tW, tW + 0.1, t) + 0.1 * stoss(t, tW, 0.4, 5), -1.58); bl.position.copy(top); mira.zeige({ haltung: 'steht', richtung: -0.25, hand: { l: { ziel: top.clone().add(new V(-0.13, 0.1, 0.03)), vor: true }, r: { ziel: top.clone().add(new V(0.15, 0.08, 0.03)), vor: true } }, gesicht: t < tW ? { augen: 'offen', brauen: 'hoch', mund: 'laecheln' } : { augen: 'weit', brauen: 'hoch', mund: 'o' }, blick: [-0.5, t < tW ? 0.1 : 0.6], stoss: 0.35 * stoss(t, tW, 0.4, 4) }, cam, t); }
    else if (i === 5) b.setz(mira, -2.75, -2.25).zeige({ haltung: 'verschraenkt', richtung: 0.12, gesicht: { augen: t > tS ? 'halb' : 'offen', brauen: t > tS ? 'skeptisch' : 'normal', mund: 'schief' }, sprechen: redet(plan, t, plan.an('Die sind') - 0.05, plan.ende('satt') + 0.02), blick: [0.25, 0], kopfneig: 0.05 * Math.sin(t * 1.9) + 0.05 * weich(tS, tS + 0.2, t) }, cam, t);
    else mira.zeige({ sichtbar: false }, cam, t);
    bl.visible = i === 2;
    // Bodo am Beckenrand
    const weg = t > tP;
    if (i === 3) { const lach = 0.06 * Math.sin(t * 17), k = weich(t4, tP, t), dr = 0.1 * Math.sin((t - t4) * 6) * (0.4 + k) + 0.62 * weich(tP - 0.55, tP + 0.05, t) - 0.45 * weich(tP + 0.12, tP + 0.5, t); b.setz(bodo, 9.86, -1, 0.15).zeige({ haltung: 'faellt', beine: 'steht', dreh: dr, neigung: -0.16 * Math.sin((t - t4) * 6) * (1 - k), richtung: 0.15, gesicht: t < tP - 0.45 ? { augen: 'zu', brauen: 'hoch', mund: 'grinsen' } : { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, sprechen: t < tP - 0.45 ? 0.5 + 0.5 * Math.sin(t * 17) : 0, stoss: lach, fuss: dr > 0.25 ? { l: [-0.3 - 0.3 * dr, 0.35 * dr] } : undefined, haelt: weg ? null : { r: 'cocktail' } }, cam, t); if (!weg) this.hp = bodo.hand('r').clone(); }
    else if (i === 4) b.setz(bodo, 9.6, -1, 0.15).zeige({ haltung: 'zeigt', richtung: -0.45, zeigwinkel: 0.02 + 0.05 * Math.sin(t * 9), gesicht: { augen: t > plan.an('Rasenmähen') ? 'strahlend' : 'offen', brauen: 'frech', mund: 'grinsen' }, sprechen: redet(plan, t, t5, t6), kopfneig: 0.09 * Math.sin(t * 6), stoss: 0.07 * Math.sin(t * 13), blick: [-0.3, 0] }, cam, t);
    else bodo.zeige({ sichtbar: false }, cam, t);
    const hp = this.hp || new V(10.6, 1.5, -0.95), a = klemm((t - tP) / 0.42); gl.g.visible = i === 3 && weg && a < 1; if (gl.g.visible) { gl.g.position.set(misch(hp.x, 11.55, a), misch(hp.y, 0, a) + 1.6 * a * (1 - a), misch(hp.z, -0.55, a)); gl.zeige({ dreh: a * 5 }, cam, t); }
    sp.zeige(i === 3 ? t : -9); h.ringe.value.set(11.55 - 13.7, -0.55 + 1, 0, t > tP + 0.42 && t < t5 ? Math.exp(-(t - tP - 0.42)) : 0);
    b.H.zeige(P, cam, t); if (i === 2) { const k = bl.userData.k; k.visible = t < tW + 0.28; if (t > tW) { const m = b.H.punkt('dieb', [0.78, 0.85, 0]); bl.updateMatrixWorld(); k.position.copy(bl.worldToLocal(m)); k.rotation.z = (t - tW) * 4; k.scale.setScalar(1 - 0.7 * weich(tW, tW + 0.28, t)); } else { k.position.set(-0.05, 0.54, 0.03); k.scale.setScalar(1); k.rotation.z = 0; } }
    h.zeige(t, cam);
  } };
} });
// Kopfdrehung (Feld dreh), damit eine Ziege zur Kamera schaut
export const wendung = (p, cam) => { const a = Math.atan2(-(cam.position.z - p.z), cam.position.x - p.x) - p.r; return Math.atan2(Math.sin(a), Math.cos(a)); };

const wochen = (plan) => ({ id: 'wochen', ab: plan.an('Drei') - 0.07, bau(R, plan, S) {
  const b = H.buehne(R, { ziegen: 150, nah: 26, bodo: true }), { h, cam, mira, bodo } = b, W = h.W, hose = new H.Hose(), t2 = plan.an('Erst') - 0.07, t3 = plan.an('Dann', 1) - 0.07, t4 = plan.an('Dann', 2) - 0.07, tU = plan.an('Unterhose'), tL = plan.an('Leine') + 0.03, t5 = plan.an('Bei') - 0.08, tH = plan.an('Halm') + 0.12, t6 = plan.an('Bodos', 2) - 0.08, t7 = plan.an('Natur') - 0.5;
  const alt = H.leine(h.o), seil = new H.Seil(h.o); h.scene.add(seil.g); const hemd = new H.Tuch(0.72, 0.78, H.HEMD('#3f8ac0')), lak = new H.Tuch(0.95, 0.9, H.LAKEN('#2f9a8a', ['@alis.clips_22', '22'])); hemd.g.position.set(0.75, H.LEINE.h(3.25), 3.25); lak.g.position.set(0.75, H.LEINE.h(6.25), 6.25); h.scene.add(hemd.g, lak.g, hose.g);
  const LI = H.liege(W), LX = 3.3, LZ = 1.6; LI.position.set(LX, 0, LZ); LI.rotation.y = PI / 2; h.o.dazu(LI);
  // letzter Halm
  const hg = new THREE.Group(), hk = new THREE.CatmullRomCurve3([[0, 0, 0], [0.01, 0.2, 0], [0.03, 0.4, 0], [0.09, 0.56, 0]].map((p) => new V(...p))), hm = H.mesh(new THREE.TubeGeometry(hk, 14, 0.009, 6), H.mat(0xe2b64a), { oid: H.newId() }); hg.add(hm); for (let i = 0; i < 7; i++) { const q = H.mesh(new THREE.SphereGeometry(0.02, 8, 6).scale(1, 1.7, 0.8), H.mat(0xf0c65a), { oid: H.newId() }); q.position.set(0.055 + i * 0.008 + (i % 2 ? 0.014 : -0.008), 0.46 + i * 0.022, 0); q.rotation.z = -0.4; hg.add(q); } const HX = -9.4, HZ = -1.0; hg.position.set(HX, 0, HZ); h.scene.add(hg);
  const ki = H.kiste(W, 0.86, 0.46); ki.position.set(-9.4, 0, -3.3); ki.rotation.y = 0.03; h.o.dazu(ki);
  const tage = Array.from({ length: 10 }, (_, k) => schar(130, { x0: -41, x1: -18, z0: -3.6, z1: 13, seed: 20 + k, dx: 1.3, dz: 0.9, frei: hof })), ruhig = schar(46, { x0: -30, x1: -1.2, z0: -3.4, z1: 12.5, seed: 31, dx: 2.3, dz: 1.7, frei: (x, z) => hof(x, z) || (Math.abs(x - HX) < 3 && z < 1.8) });
  const spn = new Spritzer({ n: 2, c: 0xe0a04a, r: 0.03, t0: tL, ort: [0.75, 1.68, 5.0], v: [1.2, 2.6], seed: 4, boden: 0 }); h.scene.add(spn.g);
  return { scene: b.scene, look: b.look, cam, zeige(t) {
    const f0 = 0.02 + 0.93 * klemm((t - S.ab) / (t2 - S.ab)), kx = -34 + 2.6 * (t - t2), i = schnitte(cam, [
      [0, [[S.ab, [-33, 17.5, -15.5], [-31.5, 0, 3.6], 52], [t2, [-31, 15, -14], [-31, 0, 4], 52]]],
      [t2, [[t2, [kx + 1.1, 2.5, -6.1], [kx - 0.2, 0.25, -2.6], 46], [t3, [kx + 0.9, 2.15, -5.7], [kx - 0.1, 0.25, -2.6], 46]]],
      [t3, [[t3, [-23.9, 1.0, -5.6], [-25.95, 0.72, -2.4], 50], [t4, [-24.5, 0.9, -5.3], [-25.95, 0.68, -2.4], 50]]],
      [t4, [[t4, [4.2, 1.35, 5.25], [0.75, 1.2, 5.55], 44], [t5, [3.75, 1.35, 5.3], [0.75, 1.22, 5.58], 44]]],
      [t5, [[t5, [-8.8, 0.4, 1.9], [-9.5, 0.66, -1], 42], [t6, [-9.0, 0.38, 1.4], [-9.5, 0.62, -1], 42]]],
      [t6, [[t6, [-0.6, 9.0, 19.0], [0.3, 0.0, -0.5], 54], [t7, [0.1, 6.2, 16.6], [0.35, 0.3, -0.5], 55]]],
      [t7, [[t7, [LX + 0.55, 1.35, LZ + 3.9], [LX + 0.4, 0.95, LZ], 44], [S.bis, [LX + 0.75, 1.25, LZ + 2.9], [LX + 0.65, 1.0, LZ], 42]]]], t);
    h.stand({ fress: [f0, 0.52 * 0, 0.9, 0.93, 1, 1, 1][i] || ((kx + 42) / 42 / 7) / 1.06, busch: i === 2 ? 0.44 + 0.1 * weich(t3 + 0.25, t4 - 0.1, t) : i < 2 ? 0 : i === 3 ? 0.9 : 1, frei: i === 2 ? [-24.3, -5.0, 1.5] : i === 3 ? [2.5, 5.4, 2.1] : i >= 5 ? [LX + 0.2, LZ + 1.6, 2.1] : undefined });
    let P; const zuck = Math.floor((t - S.ab) * 7.5) % 10;
    if (i === 0) { const k = Math.floor(f0 * 7); P = tage[zuck].map((p) => ({ ...p, fress: p.saat % 4 ? 1 : 0, kau: 1 })); h.o.K.sun.intensity = h.o.M.sunI * (0.86 + 0.22 * Math.sin((t - S.ab) * 11)); } else h.o.K.sun.intensity = h.o.M.sunI;
    if (i === 1) P = [-3.7, -2.95, -2.2, -1.45].map((z, k) => ({ x: kx - 0.78 - 0.16 * (k % 2), z, r: 0, s: 1 + 0.05 * k, fell: [3, 0, 4, 1][k], saat: k * 31, fein: 1, kau: 1, fress: 0.9 + 0.1 * Math.sin(t * 9 + k * 2), gang: 'trabt', weg: kx + k * 0.4 })).concat([-3.4, -2.6, -1.8].map((z, k) => ({ x: kx - 2.3 - 0.3 * k, z, r: 0, s: 1, fell: 5 + k, saat: k * 13, fress: 0.4, kau: 1, gang: 'trabt', weg: kx + k * 0.3 })));
    if (i === 2) { const u = weich(t3 - 0.1, t3 + 0.25, t), q = (x, z, r, k, hoch) => ({ x, z, r, s: 1.04, fell: k, saat: k * 17, fein: 1, kau: 1, maul: 0.4, hang: false, ...(hoch ? { nick: 0.72, senk: 0.1, kopf: -0.5 + 0.12 * Math.sin(t * 9 + k), bein: [[0.3, 0.62, -0.6], [0.34, 0.5, -0.6], [0, 0], [0.04, 0]] } : { fress: 0.45 + 0.08 * Math.sin(t * 8 + k) }) }); P = [q(-27.25, -2.45, 0, 2, 1), q(-25.2, -1.3, 2.25, 1, 0), q(-25.75, -3.75, PI * 1.38, 6, 0), q(-24.75, -2.6, PI, 3, 1), ...schar(30, { x0: -38, x1: -20, z0: 0.4, z1: 9, seed: 9, frei: hof }).map((p) => weide(p, t))]; }
    if (i === 3) { const zg = weich(tU + 0.12, tU + 0.4, t) * (1 - weich(tL, tL + 0.05, t)), ab = weich(tL, tL + 0.35, t); P = [{ x: 0.8, z: 6.42 - 0.14 * weich(t4, tU - 0.1, t) + (0.09 + 0.045 * Math.sin(t * 14)) * zg + 0.2 * ab, r: PI / 2, s: 1.16, fell: 0, saat: 3, name: 'dieb', fein: 1, kopf: 0.42 * weich(t4, tU, t) - 0.16 * zg - 0.2 * ab, kau: 0, maul: t < tU ? 0.8 * weich(tU - 0.35, tU - 0.1, t) : 0.12, neig: 0.1 * Math.sin(t * 14) * zg, ohr: 0.5, schwanz: 1, gang: t < tU - 0.1 ? 'geht' : undefined, weg: 0.14 * weich(t4, tU - 0.1, t) }, ...schar(26, { x0: -14, x1: -1.9, z0: 3, z1: 12, seed: 12, frei: hof }).map((p) => weide(p, t))]; }
    if (i === 4) { const a = weich(t5, tH - 0.25, t), n = weich(tH - 0.3, tH, t), d = weich(tH + 0.12, tH + 0.45, t); P = [...ruhig.map((p) => ({ ...weide(p, t, { ruhe: 0.5 }), dreh: 0.5 * Math.sin(p.saat) })), { x: HX - 1.38 + 0.29 * a + 0.22 * n, z: HZ - 0.02, r: 0, s: 1.05, fell: 0, saat: 2, name: 'dieb', fein: 1, gang: a < 1 ? 'geht' : undefined, weg: 0.29 * a, fress: 0.62 * n * (1 - d), kopf: 0.15 * d, maul: 0.9 * weich(tH - 0.25, tH - 0.05, t) * (1 - weich(tH, tH + 0.06, t)), kau: d, dreh: -0.75 * d, ohr: 0.4 }]; }
    if (i >= 5) P = ruhig.map((p) => ({ ...weide(p, t, { ruhe: 0.6 }), dreh: 0.4 * Math.sin(p.saat) }));
    hg.visible = i === 4 && t < tH; hg.rotation.z = 0.05 * Math.sin(t * 3);
    mira.zeige(i === 5 ? (b.setz(mira, -3.2, 3.5), { haltung: 'inhueften' }) : { sichtbar: false }, cam, t);
    if (i >= 5) { b.setz(bodo, LX + 0.12, LZ, 0); bodo.zeige({ haltung: 'liegtlaessig', arme: { r: 'hintermkopf', l: 'aufbauch' }, versatz: [0.28, 0.33], brille: 'auf', gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, sprechen: redet(plan, t, plan.an('Natur') - 0.05, plan.ende('pur') + 0.05), kopfneig: 0.05 * Math.sin(t * 2.3), raum: 1.2, tiefe: 0.42 }, cam, t); } else bodo.zeige({ sichtbar: false }, cam, t);
    LI.visible = i >= 5; ki.visible = i === 4;
    b.H.zeige(P, cam, t); const wi = 0.1 + 0.04 * Math.sin(t * 2); hemd.zeige(t, wi, 1); lak.zeige(t, wi, 3); hemd.g.visible = lak.g.visible = i >= 3;
    alt.forEach((q) => (q.visible = i !== 3)); seil.g.visible = i === 3; lak.g.visible = i !== 3;
    if (i === 3) { // Bund haengt an zwei Klammern, Hosenbein im Maul; auf "Leine" loest sie sich und das Seil schnalzt nach
      const MZ = 5.08, kopfM = b.H.kopf.get('dieb'), maul = new V(0.76, 0.88, 0).applyMatrix4(kopfM), gr = weich(tU - 0.06, tU + 0.08, t), zug = weich(tU + 0.12, tU + 0.4, t), T4 = THREE.Matrix4, lage = (wy, wz) => { const lx = -(maul.z - wz), ly = maul.y - wy, d = Math.hypot(lx, ly), hh = Math.sqrt(Math.max(0.1, d * d - 0.0169)); return { w: Math.atan2(ly, lx) - Math.atan2(-hh, -0.13), hh }; };
      const wy = 1.66 - 0.1 * zug - 0.02 * zug * Math.sin(t * 14), wz = MZ + 0.05 * zug, q = lage(wy, wz), w = q.w * gr, hh = misch(0.46, q.hh + 0.02, gr), s2 = t - tL;
      const ecke = (sg) => [wz - sg * 0.2 * Math.cos(w), wy + sg * 0.2 * Math.sin(w)];
      if (s2 < 0) { const E = [ecke(1), ecke(-1)]; seil.zeige(E, E.map(([z, y]) => [z, y, -w]), 0); hose.zeige({ M: sitzM(0.75, wy, wz, PI / 2).multiply(new T4().makeRotationZ(w)), b: 0.5, h: hh, weh: 0.02 * (1 - 0.6 * zug), dick: 0.05 }, t); }
      else { const sw = 0.2 * Math.exp(-3.2 * s2) * Math.cos(s2 * 30), E = [[MZ - 0.2, 1.67], [MZ + 0.2, 1.67]]; seil.zeige(E, E.map(([z, y], k) => [z, y + sw, 9 * s2 * Math.exp(-3 * s2) * (k ? 1 : -1)]), sw);
        const Z = H.aufKopf(b.H, 'dieb'), u = weich(0.1, 0.45, s2), p0 = new V(0.78, maul.y + 0.36, maul.z - 0.25), q0 = new THREE.Quaternion().setFromRotationMatrix(sitzM(0, 0, 0, PI / 2).multiply(new T4().makeRotationZ(q.w))), p1 = new V(), q1 = new THREE.Quaternion(), s1 = new V(); Z.decompose(p1, q1, s1); hose.zeige({ M: new T4().compose(p0.lerp(p1, u).add(new V(0, 1.3 * u * (1 - u), 0)), q0.slerp(q1, u), new V(1, 1, 1).lerp(s1, u)), ...H.KOPFHOSE(u), weh: 0.03 * (1 - u) }, t); } } else hose.zeige({ an: false }, t);
    spn.zeige(i === 3 ? t : -9); h.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [auftakt(plan), wochen(plan)];
