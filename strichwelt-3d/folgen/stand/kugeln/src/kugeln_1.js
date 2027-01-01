// Folge "kugeln", Teil 1: Nils kippt Kuegelchen, Brack lacht, die Zeit draengt
import { Kamera } from './folge.js';
import * as H from './kugeln_hilfe.js';
import { V, THREE, NILS, BRACK, MAEDCHEN, KAI, SZ, GRUND, klemm, weich, stoss, schnitte, licht, Figur, redet, rng, tafel, Bau, newId } from './kugeln_hilfe.js';

// ---------- 1: Kuegelchen auf uns zu, Tauchfahrt zum Wrack, Nils, eine Kugel ganz nah ----------
const auftakt = (plan) => ({ id: 'auftakt', ab: 0, ueber: H.haken('DAMIT?!', 0, 1.42, 0.1, 185), bau(R, plan, S) {
  const h = new H.Hafen(R, { schiff: {}, kran: true, schatten: 30 }), li = licht(h.o), cam = new Kamera(46), nils = new Figur(NILS, { licht: li }), sa = H.sack(h.W, { h: 0.78, r: 0.31 }), sb = H.sack(h.W, { h: 0.8, r: 0.32 }), sc = H.sack(h.W, { h: 0.8, r: 0.33, offen: false }); h.scene.add(nils.g, sa, sb, sc);
  const tT = 1.42, tM = plan.an('Und dieser') - 0.08, tH = plan.an('hochholen'), tK = plan.an('Mit') - 0.06, N = 1500, K = new H.Kugeln(N, { r: 0.042, fein: 2, linie: 'ja' }), F = new H.Kugeln(560, { r: 0.036, fein: 2, linie: 'ja' }), E = new H.Kugeln(1, { r: 0.046, fein: 6, linie: 'ja' }), bl = new H.Punkte(260, { art: 'blase' }), gi = new H.Punkte(60, { art: 'gischt' }); h.scene.add(K.g, F.g, E.g, bl.g, gi.g);
  const B = new Bau(h.W); B.stange('farbe', 0.05, [1.02, KAI, -1.25], [1.02, KAI + 1.75, -1.25], { c: 0xe8e0d0 }); B.kasten('farbe', [0.7, 0.07, 0.3], [1.02, KAI + 1.78, -1.2], { c: 0xb34a32 }); const pfahl = B.fertig(); h.scene.add(pfahl); const ring = H.rettungsring(h.W, 0.4); ring.position.set(1.02, KAI + 1.28, -1.12); h.scene.add(ring); h.kran.lage([-9, 0, 50]);
  h.schiff.lage([0, GRUND, SZ], { roll: 0.09, kipp: 0.015 });
  return { scene: h.scene, look: h.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[0, [0.5, 5.0, -2.9], [0.16, 0.5, 4.2], 58], [1.0, [0.3, 5.15, -2.75], [0.1, 0.25, 4.3], 58], [tT, [0.1, 4.9, -2.3], [0.05, -1.2, 4.4], 58]], { boden: -99 }],
      [tT, [[tT, [31, -3.2, 44], [14, -9.5, 24], 56], [tM, [28.5, -9.6, 40], [13, -11, 24], 54]], { boden: -99 }],
      [tM, [[tM, [1.2, 2.5, 3.1], [0.42, 2.7, -1.1], 42], [tK, [0.95, 2.65, 2.55], [0.42, 2.82, -1.1], 42]]],
      [tK, [[tK, [0.3, 2.78, 0.62], [0.08, 2.84, -0.8], 44], [S.bis, [0.14, 2.78, 0.42], [0.06, 2.84, -0.8], 44]]]], t);
    h.welle = i === 0 ? { stark: 0.45, klar: 0.6 } : { stark: 1 }; h.schiff.lage(i === 0 ? [3, GRUND, SZ + 7] : [0, GRUND, SZ], { roll: 0.09, kipp: 0.015, gier: i === 0 ? 1.0 : 0 });
    // Sack: am Anfang gekippt, Oeffnung zu uns
    const g = i === 0; sa.visible = false; pfahl.visible = ring.visible = i !== 0; sb.position.set(-0.62, KAI + 0.4, -0.95); sb.rotation.set(0, 0.3, 0); sc.position.set(-1.25, KAI + 0.4, -1.5); sc.rotation.set(0, -0.2, 0.03);
    nils.g.position.set(i === 3 ? -0.02 : 0, KAI, i === 0 ? -0.55 : -1.1);
    if (g) { const a = 1.95 + 0.14 * Math.sin(t * 9); sa.position.set(0.02 + 0.03 * Math.sin(t * 11), KAI + 0.7 + 0.03 * Math.sin(t * 9), -0.2); sa.rotation.set(a, 0, 0.1 * Math.sin(t * 7)); sa.updateMatrixWorld(true); }
    // eine Handvoll Kuegelchen in den Haenden, dazu ein Schwung, der hinter ihm ins Wasser fliegt
    const hp = new V(0.02, KAI + 1.12 + 0.03 * Math.sin(t * 9), -1.05); K.zeige(t, (k, q, z) => { if (i !== 0) { q.s = 0; return; } if (k < 46) { const a = k * 2.39996, r = 0.03 * Math.sqrt(k); q.x = hp.x + Math.cos(a) * r; q.z = hp.z + Math.sin(a) * r * 0.7; q.y = hp.y + 0.07 + 0.16 * (1 - (r / 0.21) ** 2) + 0.015 * Math.sin(t * 12 + k); q.s = 1.25; return; }
      if (k > 230) { q.s = 0; return; } const s = t + 0.9 - (k - 46) * 0.0115; if (s < 0) { q.s = 0; return; } const vx = (z[0] - 0.5) * 4.4, vz = 1.3 + 3.6 * z[1], vy = 2.0 + 1.4 * z[2], y = hp.y + vy * s - 4.9 * s * s; q.x = hp.x + (k % 2 ? 0.55 : -0.55) + vx * s; q.z = hp.z + 0.75 + vz * s; q.s = 1.25; if (y < 0.04 && q.z > 0) { const s0 = (vy + Math.sqrt(vy * vy + 19.6 * hp.y)) / 9.8; q.x = hp.x + (k % 2 ? 0.55 : -0.55) + vx * s0 + 0.1 * vx * (s - s0); q.z = hp.z + 0.75 + vz * s0 + 0.15 * (s - s0); q.y = h.hoehe(q.x, q.z, t) + 0.03; } else q.y = Math.max(y, q.z > 0 ? 0 : KAI + 0.05); });
    gi.zeige(t, (k, q, z) => { if (i !== 9) return; const u = ((t * 1.7 + z[0]) % 1), x = (z[1] - 0.5) * 1.8, zz = 0.7 + z[2] * 2; q.x = x; q.y = 0.05 + 0.5 * u * (1 - u) * 1.6; q.z = zz; q.g = 0.16 + 0.3 * u; q.a = (1 - u) * 0.8; q.d = z[3] * 6; });
    bl.zeige(t, (k, q, z) => { const s = t - tT; if (i !== 1) return; const c = cam.position, d = new V(c.x - 14, 0, c.z - 24).normalize(); const u = ((z[3] + s * (0.5 + z[0] * 0.5)) % 1), T = 1 + z[1] * 6; q.x = c.x - d.x * T + (z[0] - 0.5) * T * 0.9 * d.z; q.z = c.z - d.z * T - (z[0] - 0.5) * T * 0.9 * d.x; q.y = c.y + (u - 0.5) * 7; q.g = 0.05 + 0.16 * z[2] * z[2]; q.a = (1 - weich(0.35, 1.1, s)) * 0.9; });
    // Sack 2 ist voll bis zum Rand, eine Kugel in der Hand
    F.zeige(t, (k, q, z) => { if (i < 2) { q.s = 0; return; } const a = k * 2.39996, r = 0.225 * Math.sqrt((k + 0.5) / 560); q.x = sb.position.x + Math.cos(a) * r; q.z = sb.position.z + Math.sin(a) * r * 0.86; q.y = KAI + 0.79 + 0.1 * (1 - (r / 0.225) ** 2) + 0.03 * z[1]; });
    const hk = new V(0.26 + 0.008 * Math.sin(t * 2), 2.68 + 0.02 * weich(tK, tK + 0.5, t), -0.3); E.zeige(t, (k, q) => { if (i !== 3) { q.s = 0; return; } q.x = hk.x - 0.005; q.y = hk.y + 0.062; q.z = hk.z + 0.02; });
    const sp = redet(plan, t, 0, 0), hoch = weich(tH - 0.15, tH + 0.15, t);
    if (i < 2) nils.zeige({ haltung: 'steht', beine: 'breit', schaut: cam, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.09 * Math.sin(t * 5), hand: { l: { ziel: hp.clone().add(new V(0.17, 0, -0.05)), vor: true, form: 'offen' }, r: { ziel: hp.clone().add(new V(-0.17, 0, -0.05)), vor: true, form: 'offen' } }, stoss: 0.12 * Math.sin(t * 9) }, cam, t);
    else if (i === 2) nils.zeige({ haltung: 'steht', schaut: t < tH - 0.1 ? new V(0.8, -3, 9) : cam, gesicht: hoch > 0.5 ? { augen: 'offen', brauen: 'frech', mund: 'laecheln' } : { augen: 'offen', brauen: 'normal', mund: 'zu' }, arme: { l: 'inhueften' }, hand: { r: { ziel: [0.5 + 0.02 * Math.sin(t * 3), 0.62 + 1.15 * hoch], form: 'finger', zeig: hoch > 0.5 ? 1.57 : -1.2, vor: true } }, stoss: 0.25 * stoss(t, tH, 0.5, 3) }, cam, t);
    else nils.zeige({ haltung: 'steht', schaut: cam, blick: [0.35, 0.1], gesicht: { augen: 'offen', brauen: 'hoch', mund: 'grinsen' }, hand: { r: { ziel: hk, form: 'offen', vor: true, zeig: 1.5 } }, kopfneig: 0.05 * Math.sin(t * 2.5) }, cam, t);
    h.kranLage(t, { p: [-9, 0, 50] }); h.kran.seil(new V(-9, 6, 26.5), { dreh: Math.sin(t * 0.7) * 0.2 }); h.schiff.zeige(t); h.zeige(t, cam, { fokus: i === 1 ? [14, 0, 26] : [0, 0, -1] });
  } };
} });

// ---------- 2: Brack prustet los, dann sein Kran ----------
export const bord = (h) => { const g = h.kran.g, p = (x, y, z) => g.localToWorld(new V(x, y, z)); return p; };
const brack = (plan) => ({ id: 'brack', ab: plan.an('Kapitän') - 0.1, bau(R, plan, S) {
  const h = new H.Hafen(R, { grund: false, schatten: 30 }), li = licht(h.o), cam = new Kamera(46), f = new Figur(BRACK, { licht: li }); h.scene.add(f.g); const E = new H.Kugeln(1, { r: 0.05, fein: 5, linie: 'ja' }), sp = new H.Punkte(40); h.scene.add(E.g, sp.g);
  const tP = plan.an('prustet'), tW = plan.an('Willst') - 0.1, tH = plan.an('heben'), tKi = plan.an('kitzeln'), tE = plan.an('Er hat') - 0.1, tG = plan.an('größten');
  return { scene: h.scene, look: h.look, cam, zeige(t) {
    h.welle = { stark: 1 }; h.kranLage(t); const p = bord(h);
    const i = schnitte(cam, [[S.ab, [[S.ab, [-1.9, 2.55, 33.1], [-0.35, 3.0, 37], 50], [tW, [-1.6, 2.65, 33.5], [-0.4, 3.05, 37], 48]]],
      [tW, [[tW, [0.5, 3.1, 33.9], [-0.56, 3.3, 37], 42], [tE, [0.15, 3.15, 34.2], [-0.58, 3.32, 37], 42]]],
      [tE, [[tE, [-15, 0.95, 20], [2.5, 12.5, 36], 62], [S.bis, [-11, 0.85, 22.5], [2.5, 15.5, 36], 64]], { boden: 0.3 }]], t);
    f.g.position.copy(p(-4.6, KAI + 0.13, -9)); const lach = Math.sin(t * 19) * 0.5 + 0.5, pr = weich(tP - 0.25, tP, t), kn = f.g.position, sl = Math.abs(Math.sin(t * 8.5));
    if (i === 0) f.zeige({ haltung: 'steht', beine: 'breit', schaut: new V(0.5, 1, 28), neigung: 0.3 * pr * (0.7 + 0.3 * Math.sin(t * 8)), kopfneig: 0.12 * Math.sin(t * 9.5) * pr, gesicht: pr > 0.3 ? { augen: 'zu', brauen: 'hoch', mund: 'grinsen' } : { augen: 'gross', brauen: 'hoch', mund: 'zu' }, sprechen: pr * (0.45 + 0.55 * lach), stoss: 0.16 * Math.sin(t * 19) * pr, hutversatz: [0, -0.1 * pr * lach, 0.06 * Math.sin(t * 9.5) * pr], arme: { l: 'aufbauch' }, hand: { r: { ziel: [0.2, 0.55 + 0.32 * sl * pr], form: 'offen', vor: true } }, traenen: 0.4 * pr }, cam, t);
    else if (i === 1) { const ki = t > tKi - 0.1, hb = weich(tH - 0.15, tH + 0.1, t) * (1 - weich(tKi - 0.25, tKi - 0.05, t)), w = Math.sin(t * 26); f.zeige({ haltung: 'steht', schaut: cam, gesicht: { augen: ki ? 'strahlend' : 'halb', brauen: 'frech', mund: 'grinsen' }, sprechen: redet(plan, t, tW, tE), kopfneig: 0.07 * Math.sin(t * 3.3) + (ki ? 0.05 * Math.sin(t * 13) : 0), stoss: 0.22 * stoss(t, tH, 0.5, 3), hand: ki ? { l: { ziel: [-0.44 + 0.03 * w, 1.22 + 0.03 * Math.cos(t * 24)], form: 'offen', vor: true, zeig: 1.57 + 0.3 * w }, r: { ziel: [0.44 - 0.03 * w, 1.24 + 0.03 * Math.sin(t * 22)], form: 'offen', vor: true, zeig: 1.57 - 0.3 * w } } : { l: { ziel: [-0.5, 0.85 + 0.5 * hb], form: 'faust', vor: true }, r: { ziel: [0.5, 0.85 + 0.5 * hb], form: 'faust', vor: true } } }, cam, t); }
    else { const au = weich(tG - 0.3, tG + 0.1, t); f.zeige({ haltung: 'steht', beine: 'breit', schaut: au > 0.5 ? new V(4, 22, 30) : cam, gesicht: { augen: 'halb', brauen: 'streng', mund: 'grinsen' }, hand: { l: { ziel: [-0.52, 0.72], form: 'faust' }, r: { ziel: [0.55 + 0.1 * au, 0.8 + 1.15 * au], form: 'daumen', zeig: 1.57, vor: true } } }, cam, t); }
    h.kran.seil(new V(4, 9 + 0.1 * Math.sin(t), 22.5), { dreh: 0.3 * Math.sin(t * 0.6) }); h.zeige(t, cam, { fokus: i === 2 ? [2, 0, 34] : [0, 0, 38] });
  } };
} });

// ---------- 3: Die Zeit draengt: Hafenuhr, gruene Blasen, Rohr, Wasserglas ----------
const zeit = (plan) => ({ id: 'zeit', ab: plan.an('Und die Zeit') - 0.1, bau(R, plan, S) {
  const h = new H.Hafen(R, { schiff: {}, schatten: 30 }), li = licht(h.o), cam = new Kamera(50), m = new Figur(MAEDCHEN, { licht: li }); h.scene.add(m.g); const B = new Bau(h.W);
  const tI = plan.an('Im Schiff') - 0.08, tV = plan.an('vergammelt'), tU = plan.an('Und aus') - 0.08, tH = plan.an('Hafen', 2), tT = plan.an('Trinkwasser') - 0.1;
  // Hafenuhr
  const ux = 0.62, uy = 4.9, uz = -1.3; B.rohr('metall', 0.11, 0.08, uy - KAI, [ux, (uy + KAI) / 2, uz + 0.06], { c: 0x2f4048 }); B.rohr('metall', 0.24, 0.16, 0.5, [ux, KAI + 0.25, uz + 0.06], { c: 0x2f4048 }); B.rohr('metall', 0.72, 0.72, 0.24, [ux, uy, uz + 0.03], { c: 0x2f4048, r: [Math.PI / 2, 0, 0], n: 36 }); B.geo('metall', new THREE.ConeGeometry(0.16, 0.34, 12), { p: [ux, uy + 0.85, uz + 0.03], c: 0x2f4048 });
  const zb = tafel(1.3, 1.3, (c, w) => { c.clearRect(0, 0, w, w); c.translate(w / 2, w / 2); c.fillStyle = '#fbf5e4'; c.beginPath(); c.arc(0, 0, w * 0.5, 0, 7); c.fill(); c.fillStyle = '#22303a'; c.font = `900 ${w * 0.13}px "Libre Franklin"`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = (i / 12) * 6.283; c.fillText(String(i), Math.sin(a) * w * 0.385, -Math.cos(a) * w * 0.385); } }, { leucht: 0.5, px: 400 }); zb.geometry = new THREE.CircleGeometry(0.64, 40); zb.position.set(ux, uy, uz - 0.1); zb.rotation.y = Math.PI; h.scene.add(zb);
  const zg = [[0.05, 0.5], [0.075, 0.33]].map(([b, l]) => { const q = new THREE.Mesh(new THREE.BoxGeometry(b, l, 0.02).translate(0, l / 2 - 0.06, 0), new THREE.MeshStandardMaterial({ color: 0x1a222a })); q.position.set(ux, uy, uz - 0.13); q.userData.oid = newId(); h.scene.add(q); return q; });
  // Trinkwasserrohr an der Kaimauer
  const rx = -18, rz = 0.75, tk = 0x4f9a9c; B.rohr('glanz', 0.36, 0.36, 7.6, [rx, -2.0, rz], { c: tk, n: 22 }); for (const y of [-5.4, -3.2, -1.0, 1.2]) B.rohr('metall', 0.46, 0.46, 0.14, [rx, y, rz], { c: 0x2f6a6e, n: 22 }); B.geo('glanz', new THREE.TorusGeometry(0.75, 0.36, 14, 16, Math.PI / 2), { p: [rx, 1.8, rz - 0.75], r: [0, -Math.PI / 2, 0], c: tk }); B.rohr('glanz', 0.36, 0.36, 9, [rx, 2.55, rz - 5.25], { c: tk, r: [Math.PI / 2, 0, 0], n: 22 }); B.rohr('metall', 0.46, 0.46, 0.14, [rx, 2.55, rz - 1.2], { c: 0x2f6a6e, r: [Math.PI / 2, 0, 0], n: 22 }); for (const z of [-2.5, -6]) B.kasten('beton', [0.9, 0.7, 0.4], [rx, KAI + 0.3, z], { c: 0xb9ab9a });
  B.rohr('metall', 0.62, 0.38, 0.5, [rx, -6.0, rz], { c: 0x2f6a6e, n: 22 }); for (let i = -4; i < 5; i++) B.kasten('metall', [0.05, 0.1, 1.15 * Math.sqrt(1 - (i / 5) ** 2)], [rx + i * 0.12, -6.26, rz], { c: 0x24484c });
  const ts = tafel(2.1, 0.62, [['TRINKWASSER', 1, '#f6f1e6']], { grund: '#1f5f8a', rand: '#f6f1e6', px: 380 }); ts.position.set(rx + 0.0, 0.62, rz + 0.5); h.scene.add(ts); B.kasten('metall', [2.16, 0.68, 0.04], [rx, 0.62, rz + 0.46], { c: 0x184a6a });
  // Zapfstelle
  const wx = -27.1, wz = -3.2; B.kasten('beton', [0.34, 1.15, 0.34], [wx, KAI + 0.57, wz], { c: 0xc2b6a4 }); B.kasten('beton', [0.44, 0.08, 0.44], [wx, KAI + 1.18, wz], { c: 0xd8ccb8 }); B.kasten('beton', [0.7, 0.3, 0.6], [wx + 0.3, KAI + 0.15, wz + 0.25], { c: 0xb0a696 }); B.stange('metall', 0.035, [wx, KAI + 0.92, wz + 0.1], [wx + 0.3, KAI + 0.92, wz + 0.22], { c: 0xc8a040 }); B.stange('metall', 0.035, [wx + 0.3, KAI + 0.94, wz + 0.22], [wx + 0.3, KAI + 0.8, wz + 0.22], { c: 0xc8a040 }); B.stange('metall', 0.02, [wx + 0.1, KAI + 1.02, wz + 0.14], [wx + 0.26, KAI + 1.06, wz + 0.2], { c: 0xb34a32 });
  h.scene.add(B.fertig()); const gl = new THREE.Group(), gm = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.24, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xe6f6f8, transparent: true, opacity: 0.32, roughness: 0.05, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false })), gw = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.19, 20), new THREE.MeshStandardMaterial({ color: 0x5f7a1c, roughness: 0.3, emissive: 0x4a5c14, emissiveIntensity: 0.35 })); gw.position.y = -0.02; gw.userData.oid = newId(); gl.add(gw, gm); h.scene.add(gl);
  const bl = new H.Punkte(300, { art: 'blase', farbe: 0xd4f08a }), wo = new H.Punkte(90, { farbe: 0x6f9a2a, ordnung: 5 }), sa = new H.Punkte(160, { farbe: 0x9fc04a }), tr = { g: new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.5, 10), new THREE.MeshStandardMaterial({ color: 0x8fa83c, roughness: 0.2 })) }; tr.g.position.set(wx + 0.3, KAI + 0.55, wz + 0.22); tr.g.userData.oid = newId(); h.scene.add(bl.g, wo.g, sa.g, tr.g);
  return { scene: h.scene, look: h.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [1.3, 5.9, -5.6], [0.35, 4.2, 6], 54], [tI, [0.9, 5.2, -4.9], [0.3, 4.1, 6], 52]]],
      [tI, [[tI, [8.5, -5.4, 35], [0.5, -9.2, 24], 50], [tU, [4.8, -7.0, 31], [0.4, -9.0, 24], 48]], { boden: -99 }],
      [tU, [[tU, [-15.4, -5.6, 4.6], [-18, -5.6, 0.6], 48], [tU + 0.55, [-15.4, -4.2, 5.0], [-18, -3.6, 0.6], 50], [tT, [-15.6, 2.2, 5.6], [-18.3, 1.15, 0.2], 50]], { boden: -99 }],
      [tT, [[tT, [-25.7, 2.95, -0.1], [-26.02, 2.62, -3.3], 42], [S.bis, [-25.95, 2.95, -0.75], [-25.98, 2.72, -3.3], 42]]]], t);
    h.welle = { stark: 0.9, gruen: { x: 0, z: 20, r: 26, a: 1 } }; h.kranLage(t); h.kran.seil(new V(4, 5, 22.5)); h.schiff.zeige(t);
    const eil = (t - S.ab) * 5.5; zg[0].rotation.z = -Math.PI * 0 + eil; zg[1].rotation.z = 2.2 + eil / 12; zg.forEach((q) => (q.rotation.y = 0));
    bl.zeige(t, (k, q, z) => { if (i === 1) { const u = ((t * (0.16 + 0.12 * z[1]) + z[0]) % 1); q.x = 0.5 + (z[2] - 0.5) * (4 + 5 * u) + 0.3 * Math.sin(t * 3 + k); q.y = -10.1 + u * 10; q.z = 24 + (z[3] - 0.5) * (3.6 + 4 * u); q.g = 0.1 + 0.34 * z[1] * (0.5 + u); q.a = 0.95 * weich(0, 0.05, u) * (1 - weich(0.9, 1, u)); } else if (i === 0) { if (k > 120) return; const u = ((t * 0.9 + z[0]) % 1); q.x = (z[1] - 0.5) * 22; q.z = 20 + (z[2] - 0.5) * 18; q.y = 0.08; q.g = 0.3 + 0.9 * u; q.a = 0.9 * (1 - u); } else if (i === 2) { if (k > 130) return; const u = ((t * 0.55 + z[0]) % 1); q.x = -18 + (z[1] - 0.5) * 4 * (1 - u) ** 1.3; q.y = -6.35 - 2.4 * (1 - u) * z[2]; q.z = 0.75 + (z[3] - 0.2) * 3 * (1 - u); q.g = 0.04 + 0.08 * z[1]; q.a = 0.8; } });
    wo.zeige(t, (k, q, z) => { const u = ((t * 0.12 + z[0]) % 1); if (i === 1) { q.x = 0.5 + (z[1] - 0.5) * (4 + 4 * u); q.y = -10 + 6 * u; q.z = 24 + (z[2] - 0.5) * 4; q.g = 1.4 + 3 * u; q.a = 0.3 * weich(0, 0.15, u) * (1 - u); } else if (i === 2) { const w = ((t * 0.4 + z[0]) % 1); q.x = -18 + (z[1] - 0.5) * 5 * (1 - w); q.y = -6.5 - 2.6 * (1 - w) * z[2]; q.z = 0.8 + 2.5 * (1 - w) * z[3]; q.g = 0.7 + 1.2 * (1 - w); q.a = 0.34 * weich(0, 0.2, w); } });
    sa.zeige(t, (k, q, z) => {});
    // Maedchen mit truebem Glas
    m.g.position.set(-26.22, KAI, -3.25); const gp = new V(-25.72, KAI + 0.98 + 0.012 * Math.sin(t * 3), -2.95), ek = weich(tT + 0.55, tT + 0.8, t); gl.position.copy(gp); gl.rotation.set(0, 0, 0.06 * Math.sin(t * 2.3)); gl.updateMatrixWorld(true);
    m.zeige({ haltung: 'steht', schaut: ek > 0.5 ? cam : gp, gesicht: ek > 0.5 ? { augen: 'gross', brauen: 'traurig', mund: 'wellig' } : { augen: 'offen', brauen: 'skeptisch', mund: 'klein' }, arme: { l: 'haengt' }, hand: { r: { ziel: gl.localToWorld(new V(0.0, -0.06, 0.07)), form: 'faust', vor: true } }, kopfneig: 0.1 * Math.sin(t * 2), roetung: 0 }, cam, t);
    tr.g.scale.set(1 + 0.15 * Math.sin(t * 31), 1, 1 + 0.15 * Math.sin(t * 27)); tr.g.position.x = wx + 0.3 + 0.004 * Math.sin(t * 17);
    h.zeige(t, cam, { fokus: i === 1 ? [2, 0, 26] : i === 0 ? [0, 0, 6] : i === 2 ? [-18, 0, 1] : [-26, 0, -3] });
  } };
} });
export const teil1 = (plan) => [auftakt(plan), brack(plan), zeit(plan)];
