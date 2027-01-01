// Folge "kugeln", Teil 3: Warten, der Aufstieg, der Schnitt
import { Kamera } from './folge.js';
import { schwung, umkreise } from './fahrten.js';
import * as H from './kugeln_hilfe.js';
import { V, THREE, NILS, BRACK, TAUCHER, KAI, SZ, GRUND, BP, klemm, weich, stoss, schnitte, licht, Figur, Bau, newId, lerp, rng, canvasTex, mesh } from './kugeln_hilfe.js';

// ---------- 7: Zwei Tage im Zeitraffer ----------
const warten = (plan) => ({ id: 'warten', ab: plan.an('Ein Tag') - 0.1, bau(R, plan, S) {
  const h = new H.Hafen(R, { grund: false, schatten: 30 }), cam = new Kamera(50), n = new Figur(NILS, { licht: licht(h.o) }), b = new Figur(BRACK, { licht: licht(h.o) }), sc = H.sack(h.W, { offen: false, h: 0.62, r: 0.36 }); H.pumpwerk(h, { tief: false }); h.gemischt = true; sc.position.set(-1.7, KAI + 0.3, -1.0); h.scene.add(n.g, b.g, sc);
  const scheibe = (r, c, k) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), fog: false })); m.userData.kind = 'noink'; h.scene.add(m); return m; }, so = scheibe(19, 0xffe08a, 1.6), mo = scheibe(14, 0xf4f0e0, 1.1), sch = scheibe(12.5, 0x1c2c58, 1), tN = plan.an('Nichts'), t2 = plan.an('Noch ein') - 0.08, tN2 = plan.an('Nichts', 2);
  return { scene: h.scene, look: h.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [-2.5, 3.5, -5.2], [-1.3, 3.1, 4], 50], [t2, [-2.4, 3.35, -4.6], [-1.3, 3.05, 4], 50]]], [t2, [[t2, [-2.1, 2.6, 33.1], [-0.55, 2.75, 37], 50], [S.bis, [-1.8, 2.45, 33.6], [-0.6, 2.6, 37], 48]]]], t);
    const a = i ? t2 : S.ab, e = i ? S.bis : t2, d = klemm((t - a) / (e - a)), nacht = weich(0.2, 0.42, d) * (1 - weich(0.66, 0.88, d)); h.mische('nacht', nacht); h.welle = { stark: 0.5 }; h.kranLage(t); h.kran.seil(null);
    const ton = '#' + new THREE.Color(0xfff3e4).lerp(new THREE.Color(0x8094d6), nacht).getHexString(THREE.LinearSRGBColorSpace), li = { ...licht(h.o), ton };
    const B = (m, u, dz = 0) => { m.position.set(cam.position.x + lerp(150, -150, u), 60 + 150 * Math.sin(Math.PI * klemm(u)), cam.position.z + 520 + dz); m.lookAt(cam.position); m.visible = u > 0 && u < 1; }; B(so, d < 0.5 ? 0.45 + d * 1.6 : (d - 0.72) * 1.7); B(mo, (d - 0.28) * 2.0); sch.visible = false;
    if (i === 0) { const um = weich(tN - 0.2, tN + 0.05, t); n.g.position.set(-1.7, KAI, -1.15); n.zeige({ haltung: 'sitzt', sitzhoehe: 0.55, hinten: um < 0.5, schaut: um < 0.5 ? undefined : cam, haelt: { r: 'thermos' }, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'schief' }, stoss: 0.15 * stoss(t, tN, 0.5, 3), licht: li }, cam, t); b.g.visible = false; n.g.visible = true; }
    else { b.g.visible = true; n.g.visible = false; const at = Math.sin(t * 3.1); b.g.position.copy(h.kran.g.localToWorld(new V(...BP))); b.zeige({ haltung: 'sitztboden', schaut: undefined, gesicht: { augen: 'zu', brauen: 'normal', mund: 'o' }, sprechen: 0.15 + 0.3 * Math.max(0, at), kopfneig: 0.28 + 0.03 * at, stoss: 0.12 * at, hutversatz: [0.12, 0.42 - 0.05 * Math.max(0, at), 0.18], arme: { l: 'aufbauch', r: 'aufbauch' }, licht: li }, cam, t); }
    h.zeige(t, cam, { fokus: i ? [0, 0, 37] : [0, 0, 0] });
  } };
} });

// ---------- 8: blubb, der Wasserberg, das Schiff bricht hervor ----------
const aufstieg = (plan) => ({ id: 'aufstieg', ab: plan.an('Und dann', 2) - 0.08, bau(R, plan, S) {
  const h = new H.Hafen(R, { stimmung: 'morgen', schiff: {}, grund: false, schatten: 40 }), li = licht(h.o), cam = new Kamera(50), n = new Figur(NILS, { licht: li }), b = new Figur(BRACK, { licht: li }), sh = h.schiff, ba = new H.Baeche(sh.g, sh.kanten), G = new H.Punkte(1500, { art: 'gischt' }), D = new H.Punkte(500), K = new H.Kugeln(520, { r: 0.13, fein: 1, linie: 'ja' }), F = new H.Kugeln(340, { r: 0.13, fein: 1, linie: 'ja' }); H.pumpwerk(h, { tief: false }); h.scene.add(n.g, b.g, G.g, D.g, F.g); sh.g.add(K.g);
  const tB = plan.an('blubb'), tW = plan.an('Das Wasser', 1) - 0.06, tS = plan.an('Und ein ganzes') - 0.3, tH = plan.an('bricht') - 0.1, tF = plan.an('Meer') + 0.3;
  const blase = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, 6.3, 0, 1.6), new THREE.MeshStandardMaterial({ color: 0xdffcff, transparent: true, opacity: 0.4, roughness: 0.05, envMapIntensity: 2.2 })); h.scene.add(blase);
  const KI = [[tW - 0.3, [GRUND]], [tS, [-14.3]], [tS + 0.67, [-9.6]], [tH, [-6.9]], [tH + 0.65, [-4.1]], [tF, [-2.95]], [tF + 1.2, [-3.5]]];
  // Kanalname an der Bordwand des Bugs, folgt der Rundung, auf beiden Seiten lesbar
  for (const s1 of [-1, 1]) for (const [Lb, hb, xm, dy, tx] of [[9.4, 1.15, 19.2, 0.6, '@alis.clips_22'], [1.9, 1.15, 12.4, -0.85, '22']]) { const T = H.tafel(Lb, hb, [[tx, 1, '#f6efdd']], { grund: 'rgba(0,0,0,0)', px: 240, leucht: 0.25 }), m = T.isMesh ? T : T.children[0], g = new THREE.PlaneGeometry(Lb, hb, 40, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = xm + s1 * p.getX(k); p.setXYZ(k, x, H.deckhoehe(x) + dy + p.getY(k), s1 * (H.halbbreite(x) + 0.32)); } g.computeVertexNormals(); m.geometry = g; m.userData.kind = 'noink'; m.material.transparent = true; sh.g.add(T); }
  return { scene: h.scene, look: h.look, cam, zeige(t) {
    const tf = t < tF ? t : tF + (t - tF) * 0.045, f = tf; // Zeit haelt an, Tropfen treiben weiter
    const u = klemm((t - tF + 0.35) / (S.bis - tF + 0.35)), uu = u * u * (3 - 2 * u);
    const i = t >= tH ? 3 : schnitte(cam, [[S.ab, [[S.ab, [1.1, 0.62, 16.6], [-0.2, 0.35, 24], 42], [tW, [0.7, 0.5, 18.0], [-0.1, 0.25, 24], 42]]], [tW, [[tW, [-2.9, 3.6, -4.3], [-0.4, 1.9, 14], 52], [tS, [-2.7, 3.45, -3.7], [-0.3, 2.1, 14], 52]]], [tS, [[tS, [1.2, 4.1, 40.6], [-8.3, 3.9, 24], 60], [tH, [1.4, 3.7, 39.9], [-8.6, 6.0, 24], 62]]]], t);
    if (i === 3) umkreise(cam, [9, 24], [[0, 23, 43, 2.3, 3.6, 56, 0], [0.35, 14, 40, 2.6, 3.4, 56, 0], [1, -30, 36, 6.0, 2.4, 58, 0]], 0.35 * klemm((t - tH) / (tF - 0.35 - tH)) + 0.65 * uu, { wackeln: 0.01 });
    const kiel = schwung(KI, f, { ruheAn: true })[0], auf = weich(tS, tH, f), roll = 0.09 * (1 - auf) - 0.06 * weich(tH - 0.3, tF, f) + 0.02 * Math.sin(f * 1.7), kipp = 0.015 + 0.055 * weich(tW, tS, f) * (1 - weich(tH, tF, f)); sh.lage([0, kiel, SZ], { roll, kipp }); sh.zeige(f, { unter: 0, nass: 1 }); ba.zeige(f, 1.0);
    const berg = 2.7 * weich(tW, tS + 0.35, f) * (1 - weich(tS + 0.5, tH + 0.4, f)), sr = f - tS - 0.5; h.welle = { stark: f < tW ? 0.28 : 0.28 + 0.9 * weich(tW, tS, f), berg: { x: 0, z: SZ, rx: 27, rz: 8.5, h: berg }, ringe: sr > 0 ? [{ x: 0, z: SZ, r: 8 + sr * 7, a: 0.75 * klemm(sr * 2) * Math.exp(-sr * 0.25), w: 3.2 }, { x: 0, z: SZ, r: 3 + sr * 6, a: 0.45 * klemm(sr * 2), w: 2.4 }] : [], schaum: { x: 0, z: SZ, hx: 23.5, hz: 3.6, a: weich(tS - 0.2, tS + 0.7, f), w: 3.4 } };
    const kw = f - tS - 0.9; h.kranLage(f, { hub: kw > 0 ? 0.9 * Math.exp(-kw * 0.5) * Math.sin(kw * 2.4) : 0, nick: kw > 0 ? 0.045 * Math.exp(-kw * 0.5) * Math.sin(kw * 2.4 + 0.7) : 0 }); h.kran.seil(null);
    // einzelne Blase
    const bu = f - tB + 0.55; blase.visible = bu > 0 && f < tB + 0.12; if (blase.visible) { const r = 0.5 * weich(0, 0.5, bu) * (1 + 0.04 * Math.sin(f * 30)); blase.scale.set(r, r * 0.9, r); blase.position.set(0, -0.06, 23.4); } const sp = f - tB - 0.12;
    // Gischt am Rumpf und Tropfen
    G.zeige(f, (k, q, z) => { const t0 = tS + 0.1 + z[3] * 2.6, s = f - t0; if (s < 0 || s > 1.5) return; const x = -24 + z[0] * 48, sd = k % 2 ? 1 : -1, hb = H.halbbreite(x) + 0.3, v = 2 + 6.5 * z[1] * z[2]; q.x = x + (z[1] - 0.5) * s * 2; q.y = v * s - 4.9 * s * s * 0.75; if (q.y < -0.1) return; q.z = SZ + sd * (hb + (0.6 + 2.6 * z[2]) * s); q.g = 0.7 + 1.9 * s * (0.5 + z[1]); q.a = 0.85 * (1 - s / 1.5); q.d = z[2] * 6; });
    D.zeige(f, (k, q, z) => { if (sp > 0 && sp < 0.7 && k < 26 && i === 0) { const a = z[0] * 6.28, v = 0.6 + z[1]; q.x = Math.cos(a) * v * 0.6 * sp; q.z = 23.4 + Math.sin(a) * v * 0.6 * sp; q.y = 0.3 + (1.2 + z[2]) * sp - 4.9 * sp * sp; q.g = 0.1 + 0.12 * z[3]; q.a = q.y > 0 ? 1 : 0; return; } const t0 = tS + 0.5 + z[3] * 2.4, s = f - t0; if (i < 2 || s < 0 || s > 1.8) return; const sd = k % 2 ? 1 : -1, v = 4 + 6 * z[1], x = -22 + z[0] * 44; q.x = x + (z[2] - 0.5) * 3 * s; q.y = v * s - 4.9 * s * s; if (q.y < 0) return; q.z = SZ + sd * (5 + 4 * z[2] * s); q.g = 0.07 + 0.13 * z[1]; q.a = 0.95; });
    // Kugeln in der Luke und ringsum auf dem Wasser
    K.zeige(f, (k, q, z) => { q.x = -1.0 + z[0] * 5.7; q.z = (z[1] - 0.5) * 4.6; q.y = H.deckhoehe(0) - 0.42 + 0.1 * z[2]; if (f < tH - 0.4) q.s = 0; });
    F.zeige(f, (k, q, z) => { const s = f - tS - 0.4 - z[3] * 1.6; if (s < 0) { q.s = 0; return; } const a = z[0] * 6.28, r = 1 + 3.5 * z[1] + 2.2 * (1 - Math.exp(-s)); q.x = Math.cos(a) * (19 + r * 1.8); q.z = SZ + Math.sin(a) * (4 + r * 1.5); q.y = Math.max(h.hoehe(q.x, q.z, f) + 0.05, (3 + 3 * z[2]) * s - 4.9 * s * s); });
    // Figuren
    const ho = weich(tW + 0.1, tW + 0.3, t); n.g.position.set(-2.5, KAI, -1.2); if (i <= 1) n.zeige({ haltung: 'steht', hinten: true, arme: ho > 0.5 ? 'haareraufen' : 'haengt', stoss: 0.3 * stoss(t, tW + 0.15, 0.6, 3) }, cam, t); else n.zeige({ haltung: 'jubelt', schaut: cam, gesicht: 'freude' }, cam, t); n.g.visible = i !== 0;
    b.g.position.copy(h.kran.g.localToWorld(new V(-5.7, 1.73, -12.2))); b.g.visible = i > 0; b.zeige(i === 2 ? { haltung: 'steht', beine: 'breit', hinten: true, arme: 'haendehoch', hutversatz: [0.05, -0.35 * weich(tS, tS + 0.4, t), 0.1 * Math.sin(t * 9)], neigung: -0.1, stoss: 0.2 * stoss(t, tS + 0.2, 0.8, 3) } : i === 0 ? { haltung: 'sitztboden', gesicht: { augen: 'zu', brauen: 'normal', mund: 'o' }, sprechen: 0.2, kopfneig: 0.28, hutversatz: [0.12, 0.42, 0.18], arme: { l: 'aufbauch', r: 'aufbauch' } } : { haltung: 'fassungslos', schaut: new V(4, 3, 24) }, cam, t);
    h.zeige(f, cam, { fokus: i === 0 ? [0, 0, 24] : i === 1 ? [0, 0, 4] : i === 2 ? [0, 0, 32] : [14, 0, 26] });
  } };
} });

// ---------- 9: Das aufgeschnittene Schiff ----------
const schnitt = (plan) => ({ id: 'schnitt', ab: plan.an('fast nur') - 0.12, bau(R, plan, S) {
  const h = new H.Hafen(R, { schiff: { schnitt: true }, kran: false, stadt: false, schatten: 34 }), cam = new Kamera(50), sh = h.schiff, F = new H.Fuellung(sh), sl = new H.Schlauch(0.15), st = new H.Punkte(200, { farbe: 0xc9cf9a, ordnung: 5 }), bl = new H.Punkte(260, { art: 'blase' }), wa = new H.Punkte(700, { farbe: 0xbdf4ff }); h.scene.add(sl.g, st.g, bl.g, wa.g);
  const tL = plan.an('Luft'), tM = plan.an('Millionen') - 0.08, tH = plan.an('heben', 2);
  // grosse Kugel, aufgeschnitten: innen lauter Luftzellen
  const held = new THREE.Group(), R0 = 0.2, hm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.18, side: THREE.DoubleSide }), hinten = mesh(new THREE.SphereGeometry(R0, 40, 24, Math.PI, Math.PI), hm, { oid: newId() }), vorn = mesh(new THREE.SphereGeometry(R0, 40, 24, 0, Math.PI), hm, { oid: newId() });
  const zt = canvasTex(1024, 1024, (c, w) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w); const Z = rng(7), L = []; for (let i = 0; i < 5000 && L.length < 230; i++) { const a = Z() * 6.283, d = Math.sqrt(Z()) * w * 0.47, r = w * (0.022 + 0.05 * Z() * (1 - i / 5000)), x = w / 2 + Math.cos(a) * d, y = w / 2 + Math.sin(a) * d; if (d + r > w * 0.475 || L.some((q) => Math.hypot(q[0] - x, q[1] - y) < (q[2] + r) * 0.98)) continue; L.push([x, y, r]); const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, '#dff8ff'); g.addColorStop(1, '#7cc8e6'); c.fillStyle = g; c.strokeStyle = '#3a6a88'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r * 0.93, 0, 7); c.fill(); c.stroke(); } }, { repeat: [1, 1] }), sch = mesh(new THREE.CircleGeometry(R0 * 0.985, 48), new THREE.MeshStandardMaterial({ map: zt, emissive: 0xffffff, emissiveMap: zt, emissiveIntensity: 0.35, roughness: 0.9 }), { oid: newId() }); held.add(hinten, vorn, sch); h.scene.add(held);
  // Der Taucher haelt diese Kugel hoch ueber den Kopf; hinter ihm fuellt sich der Laderaum und das Schiff hebt ab
  const sx = 9.2, sz = 34, sy = H.grundhoehe(sx, sz); const d = new Figur(TAUCHER, { licht: licht(h.o, { unter: true }) }); h.scene.add(d.g);
  return { scene: h.scene, look: h.look, cam, zeige(t) {
    const hebt = weich(tH - 0.35, S.bis + 0.5, t), y = GRUND + 4.4 * hebt; sh.lage([0, y, SZ], { roll: 0, kipp: 0.03 * hebt }); sh.zeige(t);
    const hp = new V(sx + 0.03 * Math.sin(t * 2.1), sy + 2.0 + 0.03 * Math.sin(t * 5), sz - 0.05), c = [[S.ab, [sx + 0.1, sy + 2.02, sz + 1.1], [sx, sy + 1.88, sz], 46], [tL + 0.12, [sx - 0.12, sy + 2.02, sz + 0.98], [sx, sy + 1.88, sz], 46], [tM + 0.5, [sx + 0.45, sy + 1.4, sz + 3.3], [sx + 0.02, sy + 1.32, sz], 48], [tH + 0.1, [sx + 0.35, sy + 1.42, sz + 3.7], [sx, sy + 1.4, sz], 50], [tH + 0.95, [8.2, -11.9, 48], [6.0, -11.6, 24], 60], [S.bis, [7.4, -11.2, 51], [5.2, -10.6, 24], 62]];
    schnitte(cam, [[S.ab, c, { boden: -99 }]], t);
    // Heldenkugel
    const of = weich(tL - 0.5, tL - 0.05, t) * (1 - weich(tM + 0.05, tM + 0.4, t)); held.position.copy(hp); held.rotation.set(0.1 * Math.sin(t), 0.25 * Math.sin(t * 1.3) * (1 - of), 0); vorn.position.set(-0.5 * of, 0.07 * of, 0.12 * of); vorn.rotation.set(0, -1.1 * of, 0.3 * of); sch.visible = of > 0.02;
    const g = sh.g, w = (x, yy, z) => g.localToWorld(new V(x, yy, z)), f = 0.34 + 0.66 * weich(S.ab, tH + 0.2, t); F.zeige(t, f, 0.035); sl.zeige([w(0.9, 11, 0.6), w(0.7, 8, 0.1), w(0.5, 5.6, -0.5), w(...H.MUND)], t, { tempo: 8, dicht: 0.15 });
    // Wasser stroemt durch die Lecks hinaus
    const au = weich(S.ab, S.ab + 0.3, t) * (1 - weich(tH + 0.3, tH + 0.8, t));
    wa.zeige(t, (i, q, z) => { if (au < 0.05) return; const L = sh.lecks[i % 4], u = (t * (0.8 + 0.4 * z[1]) + z[0]) % 1, p = w(L + (z[2] - 0.5) * (1 + 3.4 * u), 0.5 - 0.75 * Math.min(1, u * 2.5) + 0.4 * u * z[3], 0.3 + 2.2 * u * z[1]); q.x = p.x; q.y = p.y; q.z = p.z; q.g = 0.2 + 0.8 * u; q.a = 0.6 * au * (1 - u); });
    const los = weich(tH + 0.15, tH + 0.5, t), g1 = weich(tM + 0.6, tM + 0.8, t); d.g.position.set(sx, sy + 0.05, sz); d.zeige({ haltung: 'steht', beine: 'steht', schaut: los > 0.3 ? new V(0, -6, 24) : cam, gesicht: g1 > 0.5 ? { augen: 'gross', brauen: 'hoch', mund: 'staunen' } : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, hand: { l: { ziel: hp.clone().add(new V(-0.17, -0.1, -0.06)), form: 'faust', vor: false }, r: { ziel: hp.clone().add(new V(0.17, -0.1, -0.06)), form: 'faust', vor: false } }, stoss: 0.15 * stoss(t, tH, 0.6, 3), hut: { art: H.MASKE } }, cam, t);
    st.zeige(t, (i, q, z) => { const s = t - tH - 0.1 - z[3] * 0.5; if (s < 0) return; q.x = -22 + z[0] * 44; q.y = GRUND + 0.2 + (0.5 + 1.4 * z[1]) * (1 - Math.exp(-s * 1.4)); q.z = 25 + (z[2] - 0.2) * 5 * (0.5 + s * 0.5); q.g = 1.2 + 2.4 * s; q.a = 0.4 * Math.exp(-s * 0.9) * weich(0, 0.15, s); });
    bl.zeige(t, (i, q, z) => { const u = (t * (0.2 + 0.1 * z[1]) + z[0]) % 1; q.x = -24 + z[2] * 48; q.y = GRUND + u * 13; q.z = 26 + z[3] * 9; q.g = 0.04 + 0.13 * z[1] * z[1]; q.a = 0.55 * weich(0, 0.1, u); });
    h.zeige(t, cam, { fokus: t < tH + 0.3 ? [9, 0, 34] : [5, 0, 26], sicht: 78 });
  } };
} });
export const teil3 = (plan) => [warten(plan), aufstieg(plan), schnitt(plan)];
