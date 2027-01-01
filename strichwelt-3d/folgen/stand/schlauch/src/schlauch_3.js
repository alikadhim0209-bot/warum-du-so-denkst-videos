// Teil 3: aufgeschnitten, Waage mit 20 Elefanten, Texas
import { Kamera } from './folge.js';
import { Figur, LOOKS, PASSANTEN, variante } from './figur.js';
import { haus } from './aussen_haus.js';
import * as H from './schlauch_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, effekt, schnitte, licht, RASEN, VOLL, ZV, Bau } from './schlauch_hilfe.js';

const schnittwelt = (R) => { const o = H.strasse(R, 'regennacht', { mitte: [0, 4], dicht: [0.5, 2] }), cam = new Kamera(46), B = new H.Schnittbild(o), hz = H.treibholz(o, 18, 21, [-14, 1.8, -4, 6.6]), li = licht(o, 'regennacht'), tom = new Figur(H.TOM, { licht: li }); o.scene.add(tom.g); o.licht([5.2, 3.2, 9.8], { k: 20, weite: 12, farbe: 0xffe0b4 }); o.licht([1.5, 3.4, 12.6], { k: 12, weite: 10, farbe: 0xffc88a }); return { o, cam, B, hz, tom }; };
const wie = (plan) => ({ id: 'wie', ab: plan.an('Wie geht') - 0.06, bau(R, plan, S) {
  const { o, cam, B, hz, tom } = schnittwelt(R), tW = plan.an('Wasser ist');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[0, [[S.ab, [10.2, 3.2, 4.6], [2.2, 0.7, 9.6], 48], [misch(S.ab, S.bis, 0.55), [8.6, 1.7, 7.5], [2.6, 0.55, 9.2], 46], [S.bis, [7.2, 0.95, 8.95], [3, 0.4, 9.1], 47]]]], t);
    o.ring.zeige({ bis: H.LANG - 14 }, t); o.flut.zeige(VOLL, t, { cut: H.SX }); hz(o.flut, t, 0.25); B.zeige(o.flut, t, { pulsend: weich(tW, tW + 0.2, t) * 0.6 });
    tom.g.position.set(2.0, 0.79, 9.15); tom.zeige({ haltung: 'kniet', arme: t < tW ? 'inhueften' : 'zeigt', schaut: t < tW + 0.5 ? cam : [3.3, 0.5, 9.1], gesicht: t < tW ? 'staunt' : 'freude', nass: 0.8, kopfneig: 0.06 * Math.sin(t * 3) }, cam, t); o.zeige(t, cam);
  } };
} });
const zwei = (plan) => ({ id: 'zwei', ab: plan.an('Und innen') - 0.06, bau(R, plan, S) {
  const { o, cam, B, hz, tom } = schnittwelt(R), tZ = plan.an('zwei'), tW = plan.an('Will') - 0.06, tR = plan.an('wegrollen'), tH = plan.an('hält'), tF = plan.an('fest');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[S.ab, [[S.ab, [8.6, 2.0, 10.4], [3, 0.46, 9.05], 45], [tW, [7.8, 1.4, 9.7], [3.1, 0.46, 9.08], 44]]], [tW, [[tW, [8.0, 0.8, 8.3], [3.2, 0.36, 9.05], 45], [S.bis, [7.4, 0.82, 8.95], [3.2, 0.36, 9.1], 45]]]], t);
    o.ring.zeige({ bis: H.LANG - 14 }, t); o.flut.zeige(VOLL, t, { cut: H.SX }); hz(o.flut, t, 0.25);
    // aussen will rollen, stoesst an innen, beide klemmen
    const roll = 0.85 * weich(tW + 0.2, tH, t), zur = 0.75 * weich(tH, tH + 0.28, t), rk = weich(tH - 0.05, tH + 0.12, t), zk = rk * 0.05 * Math.sin(t * 31) * Math.exp(-Math.max(0, t - tH) * 1.2);
    const a1 = -(roll - zur) - zk, a2 = -0.5 * weich(tH + 0.25, tH + 0.7, t) * (1 - weich(tF - 0.25, tF, t)) - zk;
    B.zeige(o.flut, t, { dreh: [a1, a2], pfeil: [weich(tW, tW + 0.25, t) * (1 - 0.35 * rk), weich(tH, tH + 0.25, t)], druck: weich(tW, tW + 0.3, t), klemme: rk * (0.75 + 0.25 * weich(tF, tF + 0.1, t)), pulsend: t < tW ? weich(tZ - 0.05, tZ + 0.1, t) * (1 - weich(tZ + 1, tZ + 1.4, t)) * 1.4 : 0 });
    tom.g.position.set(2.0, 0.79 + 0.05 * Math.abs(Math.sin((t - tH) * 12)) * weich(tH - 0.02, tH, t) * Math.exp(-Math.max(0, t - tH) * 4), 9.15); tom.zeige({ haltung: 'kniet', arme: t < tW ? { l: 'zeigt', r: 'inhueften' } : t < tH ? 'haendehoch' : 'jubelt', schaut: t < tZ || t > tH + 0.3 ? cam : [3.3, 0.5, 9.1], nass: 0.8, gesicht: t < tW ? 'freude' : t < tH ? 'schreck' : 'freude', kopfneig: 0.06 * Math.sin(t * 3) }, cam, t); o.zeige(t, cam);
  } };
} });

// grosse Wiese fuer die Waage und das Haus in Texas
function weite(R, st, { baeume = true, gras = [[-26, 26, -22, 12]] } = {}) {
  const o = new H.Ort(R, { stimmung: st, sonne: [-15, 9, -11], schatten: 24 }); o.B.boden('wiese', 900, 900, [0, 0, 0], { c: 0x86c044 }); if (baeume) { const L = [], Z = H.rng(5); for (let i = 0; i < 90; i++) { const a = Z() * 6.283, r = 48 + Z() * 60; L.push({ typ: Z() < 0.7 ? 'kugel' : 'hoch', x: Math.cos(a) * r, z: Math.sin(a) * r, s: 1 + Z() * 0.5, nr: i }); } o.pflanze(L.filter((q) => q.z > 8)); } o.dazu(o.B.fertig()); if (gras) o.wiese(gras.map(([x0, x1, z0, z1]) => ({ x0, x1, z0, z1, y: 0 }))); return o;
}
const waage = (plan) => ({ id: 'waage', ab: plan.an('Der volle') - 0.06, bau(R, plan, S) {
  const o = weite(R, 'morgen'), cam = new Kamera(50), B = new Bau(o.W); H.fernwelt(o, { ort: 'vorstadt', skyline: false }); o.fokus = new V(0, 0, -2); const kal = new Figur(H.KALLE, { licht: licht(o, 'morgen') }); o.scene.add(kal.g); o.K.sun.shadow.camera.left = -30; o.K.sun.shadow.camera.right = 30; o.K.sun.shadow.camera.top = 30; o.K.sun.shadow.camera.bottom = -30; o.K.sun.shadow.camera.updateProjectionMatrix();
  const YB = 14.5, AR = 8.6, HT = 9.6; B.kasten('beton', [5, 0.5, 5], [0, 0.25, 0], { c: 0xd8cdbb }); B.rohr('metall', 0.7, 0.35, YB, [0, YB / 2, 0], { c: 0xc8962a, n: 24 }); B.geo('metall', new THREE.SphereGeometry(0.62, 24, 16), { p: [0, YB, 0], c: 0xffc94a }); o.dazu(B.fertig());
  const balken = new THREE.Group(); { const b = new Bau(o.W); b.kasten('metall', [AR * 2 + 0.6, 0.55, 0.5], [0, 0, 0], { c: 0xe0a82e }); for (const s of [-1, 1]) b.geo('metall', new THREE.SphereGeometry(0.42, 18, 12), { p: [s * AR, 0, 0], c: 0xffd060 }); b.stange('metall', 0.07, [0, 0, -0.4], [0, -2.6, -0.4], { c: 0xd8102a }); balken.add(b.fertig()); } balken.position.y = YB; o.scene.add(balken);
  const schale = (s) => { const g = new THREE.Group(), b = new Bau(o.W), by = s > 0 ? 6.5 : 6; b.rohr('metall', by, by, 0.3, [0, -HT, 0], { c: 0xe0a82e, n: 48 }); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; b.stange('metall', 0.05, [0, 0, 0], [Math.cos(a) * (by - 0.2), -HT, Math.sin(a) * (by - 0.2)], { c: 0xb07e1e }); } if (s < 0) for (let k = 0; k < 4; k++) b.kasten('schalung', [10.6, 1.25 * (k + 1), 2.3], [0, -HT + 0.15 + 0.625 * (k + 1), -3.45 + k * 2.3], { c: [0xe4c088, 0xd8b074, 0xe4c088, 0xd8b074][k] }); g.add(b.fertig()); o.scene.add(g); return g; }; const SL = schale(1), ER = schale(-1); // Blick nach +z: +x liegt links im Bild
  // voller Schlauch als Rolle
  { const N = 420, K = 24, P = [], U = [], I = [], W = 3.35 * 6.283; for (let i = 0; i <= N; i++) { const w = (i / N) * W, r = 4.5, y = 0.79 * Math.max(0, w / 6.283 - 0.25) * 1; for (let j = 0; j <= K; j++) { const [q, h] = H.schnitt((j / K) * 6.28318, i < 5 || i > N - 5 ? 0.4 : 1); P.push(Math.cos(w) * (r + q), -HT + 0.15 + y + h, Math.sin(w) * (r + q)); U.push((w * r) / 4, j / K); if (i < N && j < K) { const a = i * (K + 1) + j, b = a + K + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); const m = o.ringstoff = new THREE.MeshPhysicalMaterial({ map: H.haut(), roughness: 0.42, clearcoat: 0.45, side: 2, shadowSide: THREE.FrontSide }); const n = H.mesh(G, m, { oid: H.newId(), soft: true }); SL.add(n); }
  const E = Array.from({ length: 20 }, (_, i) => { const e = new H.Elefant(o.W), k = Math.floor(i / 5), c = i % 5; e.g.scale.setScalar(0.66); e.g.position.set((c - 2) * 2.08, -HT + 0.15 + 1.25 * (k + 1), -3.3 + k * 2.3); e.g.rotation.y = Math.PI / 2 + ((i * 37) % 7 - 3) * 0.03; ER.add(e.g); return e; });
  const tV = plan.an('mehr als'), tH = plan.an('hundert');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const k = 0.2 * (1 - weich(S.ab + 0.3, tH, t)) + (t > tH ? 0.018 * Math.exp(-(t - tH) * 2.2) * Math.sin((t - tH) * 6) : 0); balken.rotation.z = -k; const y = (s) => YB - s * Math.sin(k) * AR, x = Math.cos(k) * AR; SL.position.set(x, y(1), 0); ER.position.set(-x, y(-1), 0); const sw = 0.012 * Math.sin(t * 1.6); SL.rotation.z = sw; ER.rotation.z = -sw;
    schnitte(cam, [[0, [[S.ab, [11, 8.5, -19], [8.2, 5.2, 0], 50], [misch(S.ab, tH, 0.45), [2, 9.5, -23], [1.5, 6.6, 0], 52], [tH - 0.1, [-7, 10, -25], [-5.5, 7.4, 0], 52], [S.bis - 0.35, [1.4, 1.2, -50], [0, 7.2, 0], 62], [S.bis, [1.5, 1.15, -51], [0, 7.2, 0], 62]]]], t);
    kal.g.position.set(0.6, 0, -44.6); kal.zeige({ haltung: 'steht', arme: 'haendehoch', schaut: cam, gesicht: 'schreck', kopfneig: 0.06 * Math.sin(t * 9) }, cam, t); E.forEach((e, i) => e.zeige(t, i * 1.3, t > tH ? 0.5 * weich(tH + (i % 5) * 0.06, tH + 0.35 + (i % 5) * 0.06, t) : 0)); o.zeige(t, cam);
  } };
} });

const texas = (plan) => ({ id: 'texas', ab: plan.an('In Texas') - 0.06, bau(R, plan, S) {
  const o = weite(R, 'morgen', { baeume: false, gras: [[-9.8, 10.8, 10.8, 14.6], [-9.8, -7, 14.6, 26.6], [8, 10.8, 14.6, 26.6]] }), li = licht(o, 'morgen'), cam = new Kamera(50), B = new Bau(o.W); H.fernwelt(o, { ort: 'vorstadt', skyline: false, klar: 700 });
  const h = haus(B, { p: [0.5, 0, 16.5], r: Math.PI, stock: 1, wand: 0xf7d9a0, dachc: 0xa8483a, laden: 0x2f6f5a, tuerc: 0xd8452e, vorgarten: 6, seed: 9 }); o.dazu(h.g); const Z = H.rng(14), L = []; for (let i = 0; i < 46; i++) { const a = Z() * 6.283, r = 26 + Z() * 95, x = Math.cos(a) * r, z = 18 + Math.sin(a) * r; if (Math.hypot(x - 14, z + 14) > 15) L.push({ typ: Z() < 0.8 ? 'kugel' : 'hoch', x, z, y: -1.6 - Z() * 0.8, s: 0.9 + Z() * 0.5, nr: i }); } o.pflanze(L);
  for (let i = 0; i < 40; i++) for (const q of [-24, 42]) B.kasten('farbe', [0.14, 1.6, 0.14], [-60 + i * 3, 0.5, q], { c: 0xc8a070 }); for (const [x, z, r, c] of [[-34, 44, 0.3, 0xa04838], [40, 52, -0.4, 0x6a7080], [-48, -4, 0.9, 0x8a6a4a], [56, 8, 0.2, 0xa04838]]) B.in({ p: [x, 0, z], r: [0, r, 0] }, () => { B.kasten('farbe', [9, 2.2, 7], [0, 1.1, 0], { c: 0xf4ead6 }); B.profil('schindel', [[-5, 0], [5, 0], [0, 3]], 8, { p: [0, 2.2, -4], c }); }); for (let i = 0; i < 9; i++) { const x = -96 + i * 24; B.rohr('farbe', 0.16, 0.12, 9, [x, 4.5, 64], { c: 0x6a4a34 }); B.kasten('farbe', [0.14, 0.14, 2.4], [x, 8.2, 64], { c: 0x6a4a34 }); if (i < 8) for (const q of [-0.9, 0.9]) B.geo('farbe', new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V(x, 8.3, 64 + q), new V(x + 12, 7.0, 64 + q), new V(x + 24, 8.3, 64 + q)), 12, 0.022, 4), { c: 0x22242c }); }
  o.dazu(B.fertig()); o.ring = new H.Schlauch(o); const F = new H.Flut(o, { mitte: [0, 0], weit: 1400 }), hz = H.treibholz(o, 26, 17, [-16, 18, -12, 6]);
  const mann = new Figur(variante(LOOKS.regenmann || H.TOM, { haar: 'kurz', haarfarbe: '#dcd8d2', bart: 'voll', bartfarbe: '#dcd8d2', kleidung: 'latzhose', farbe: '#3f6fb0', innen: '#d8452e', hose: '#3f6fb0', hut: { art: 'stroh', farbe: '#e8c46a' }, brille: null, schuerze: null, krawatte: null, wimpern: false }), { licht: li }), st = H.requisite('klappstuhl', { farbe: 0xff7a1a }), leute = PASSANTEN.slice(2, 5).map((l) => new Figur(l, { licht: li })); o.scene.add(mann.g, st, ...leute.map((f) => f.g)); st.position.set(0.2, RASEN, 11.6); st.rotation.y = Math.PI;
  const fl = new THREE.Group(); { const b = new Bau(o.W); for (let i = 0; i < 7; i++) b.kasten('schalung', [3.2, 0.07, 0.24], [0, 0, -0.84 + i * 0.28], { c: [0xc59a62, 0xb98a58][i % 2] }); for (const x of [-1.2, 1.2]) b.kasten('farbe', [0.2, 0.14, 1.9], [x, -0.1, 0], { c: 0x8f6a42 }); fl.add(b.fertig()); } o.scene.add(fl);
  const tA = plan.an('Auch ihn') - 0.06, tL = plan.an('ausgelacht');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [30, 30, -34], [1, 0, 21], 52], [tA, [17, 17, -22], [0.5, 1, 20], 50]]], [tA, [[tA, [0.9, 2.0, 3.2], [0.75, 0.95, 11.3], 48], [S.bis, [0.4, 1.7, 5.5], [0.25, 0.85, 11.3], 46]]]], t, { wackeln: 0.006 });
    F.zeige(VOLL, t, { h: 1, ringe: i ? [[1.5, 6, 0.9, 0.6]] : [] }); o.ring.zeige({}, t); hz(F, t, 0.3); H.treibe(fl, F, 2.1 + 0.1 * (t - S.ab), 7.0, t, { tief: -0.02, l: 1.3, b: 0.7, dreh: 0.1 });
    leute.forEach((f, k) => { f.g.position.set(fl.position.x - 1 + k * 0.95, fl.position.y + 0.04, 7.0 + 0.2 * (k % 2)); f.zeige({ haltung: k === 0 ? 'haeltnacken' : 'steht', nach: [0.2, 1, 11.6], schaut: k === 0 ? cam : [0.2, 1, 11.6], gesicht: k === 0 ? 'betroffen' : 'staunt', kopfneig: 0.06 * Math.sin(t * 2 + k) }, cam, t); });
    mann.g.position.set(0.2, RASEN, 11.5); mann.zeige({ haltung: 'sitzt', sitzhoehe: 0.44, nach: -Math.PI / 2 * -1, schaut: cam, arme: { r: 'winkt', l: 'schoss' }, gesicht: 'freude', kopfneig: 0.05 * Math.sin(t * 2) }, cam, t); o.zeige(t, cam);
  } };
} });
export const teil3 = (plan) => [wie(plan), waage(plan), zwei(plan), texas(plan)];
