// Einstellungen 9 bis 12: Neuwagen wird ungebaut, Amt ruft an, Oma beim Kartenspiel, Armaturenbrett im Verhoer
import { V, PI, an, sm, raus, rein, feder, mi, huepf, THREE, mat, glow, mesh, Figur, LOOKS, variante, Fahrzeug, FARBEN, LACK, kiste, tafelDyn, schrift, schein, box, zyl, rohr } from './tacho_hilfe.js';
import { Kamera, stoss } from './folge.js';
import { autohof, hauslichter } from './orte_aussen.js';
import { cockpit, ort, buero, teile, zaehlwerk, rundinstrument } from './orte_innen.js';
import { effekt, requisite } from './effekte.js';
import { imWagen } from './helfer.js';

// ---------------------------------------------------------------- 9, 11, 12: eine Nacht auf Dales Hof
export function nacht(R, plan) {
  const w = (s, n) => plan.an(s, n), o = autohof(R, { stimmung: 'nacht', schild: false, wimpel: false }), P = o.punkte, cam = new Kamera(50), v = 2 / 30;
  const t9 = w('He buys') - v, tS = w('sports'), tAus = w('and out'), tNull = w('below zero'), tZ = w('zero'), t11 = w("She's") - v, tR = w('religious'), t12 = w('But the only') - v, tD = w('dashboard', 2), tA = w('and the dashboard'), tWo = w('works for');
  const X = -3.4, ZA = 10.2, tE = tZ - 0.03; // tE: Schnitt vom Zaehler nach draussen
  hauslichter(o, 4, { bunt: true });
  const sport = new Fahrzeug('sport', { farbe: 0x35d13c, schild: 'NEW 0 MI', glasFront: 0.35, glasSeite: 0.35, schleife: true }); sport.g.position.set(X, 0.03, ZA); sport.g.rotation.y = -PI / 2; o.scene.add(sport.g);
  const H = [0, 1, 3, 4].map((i) => { const a = new Fahrzeug('taxi', { farbe2: FARBEN[i], schild: 'GRANNY', grob: true }); a.g.position.copy(P.plaetze[i].p); a.g.rotation.y = P.plaetze[i].r; o.scene.add(a.g); a.zeige(LACK, 0); return a; });
  const fig = (l, q = {}) => { const f = new Figur(l, { licht: 'nacht', ...q }); o.scene.add(f.g); return f; };
  const dale = fig(LOOKS.daleBrille), drin = imWagen(sport, LOOKS.daleBrille, 'fahrer', { licht: 'nacht' }), oma = fig(LOOKS.mietoma), sp1 = fig(LOOKS.reifentreter), cop = fig(LOOKS.polizist), kerl = fig(LOOKS.passant6);
  // Geldberge in und vor der Garage
  const berge = [[[-4.9, 0.05, 17.6], 1.1, 1.0, 1.0], [[-1.9, 0.05, 17.9], 1.0, 0.9, 1.25]].map(([p, rx, rz, h]) => effekt.geldberg({ ort: p, rx, rz, h, art: 'buendel' })); o.scene.add(...berge.map((e) => e.g));
  const garLicht = o.licht([X, 3.0, 17.6], { farbe: 0xffd08a, k: 26, weite: 9 });
  // Cockpit an derselben Stelle, eigenes Rollenzaehlwerk
  const c = cockpit(R, { typ: 'sport', blick: 'tacho', stimmung: 'dusk', welt: { scene: o.scene, k: o.K }, handy: null, regen: false, schattenEng: false, farbe: 0x35d13c, tablet: null });
  c.gruppe.position.set(X, 0.03, ZA); c.gruppe.rotation.y = -PI / 2; c.gruppe.updateMatrixWorld(true); const W = (x, y, z) => c.gruppe.localToWorld(new V(...ort(x, y, z))), wa = (...p) => W(...p).toArray();
  const zw = zaehlwerk({ stellen: 6, b: 0.042, h: 0.074 }); const zg = new THREE.Group(); zg.add(zw, box(0.36, 0.13, 0.04, 0x0c0d14, [0, 0, -0.045])); c.teile.traeger.add(zg); zg.position.set(0, 0, 0.05); for (const n of ['uhren', 'mitteAnzeige']) { const q = c.teile[n]; if (q?.isObject3D) q.visible = false; else if (q) Object.values(q).forEach((m) => m.isObject3D && (m.visible = false)); }
  c.gruppe.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial) { m.material.roughness = 1; m.material.metalness = 0; } }); // sonst spiegelt sich die Garagenlampe (ohne Schatten) als heller Fleck
  c.gruppe.updateMatrixWorld(true); const zo = zg.getWorldPosition(new V()), za = (x, y, z) => [zo.x - x, zo.y + y, zo.z - z]; // Kamerapunkte vom Zaehler aus: x rechts, y hoch, z zum Fahrer
  const ks = kiste({ l: 5.1, b: 2.4, h: 1.7, vorn: [['NOT BUILT', 0.27, 215], ['YET', 0.6, 235]], seite: [['NOT BUILT YET', 0.5, 190]] }); ks.position.set(X, 0.04, ZA); ks.rotation.y = PI / 2; o.scene.add(ks);
  const kst = effekt.staub({ ort: [X, 0.05, ZA - 2.6], t0: tE + 0.1, groesse: 0.7, n: 12 }), konf = effekt.konfetti({ ort: [X, 1.6, ZA], t0: tS + 0.25, n: 160 }); o.scene.add(kst.g, konf.g);
  // Liegestuhl und Kartentisch auf dem Gehweg
  const LX = 3.3, LZ = 7.0, lg = new THREE.Group(); lg.position.set(LX, 0.05, LZ); o.scene.add(lg); const stoff = mat(0xe8344a), holz = mat(0xf3ead6);
  lg.add(box(1.0, 0.05, 0.62, stoff, [-0.3, 0.34, 0]), box(0.72, 0.05, 0.62, stoff, [0.46, 0.56, 0], { r: [0, 0, 0.75] })); for (const z of [-0.33, 0.33]) lg.add(box(1.5, 0.05, 0.05, holz, [-0.1, 0.31, z]), box(0.05, 0.32, 0.05, holz, [-0.7, 0.16, z]), box(0.05, 0.32, 0.05, holz, [0.35, 0.16, z]), box(0.9, 0.05, 0.05, holz, [0.48, 0.58, z], { r: [0, 0, 0.75] }));
  const TX = 6.1, TZ = 6.75, tg = new THREE.Group(); tg.position.set(TX, 0.05, TZ); o.scene.add(tg); tg.add(zyl(0.62, 0.62, 0.05, 0x1d7a4a, [0, 0.74, 0], { n: 40 }), zyl(0.65, 0.65, 0.035, 0x7a4320, [0, 0.72, 0], { n: 40 }), zyl(0.05, 0.05, 0.7, 0x7a4320, [0, 0.36, 0]), zyl(0.26, 0.3, 0.04, 0x7a4320, [0, 0.02, 0]));
  const bg = []; for (let i = 0; i < 9; i++) { const b = requisite('geldbuendel', { lagen: 3 + (i % 3) }); b.position.set([-0.42, 0.42, -0.3, 0.33, -0.12, 0.14, -0.38, 0.4, 0.0][i], 0.77 + (i > 5 && i < 8 ? 0.09 : 0), [0.05, 0.02, -0.25, -0.28, -0.36, -0.38, 0.03, 0.02, -0.2][i]); b.rotation.y = i * 1.3; tg.add(b); bg.push(b); } for (let i = 0; i < 4; i++) tg.add(zyl(0.045, 0.045, 0.03 + 0.03 * i, [0xe8344a, 0x2f6fd8, 0xffc21a, 0xf4f1ea][i], [0.36 - 0.07 * i, 0.78 + 0.015 * i, 0.32 - 0.05 * i]));
  const zig = (cx, z) => { cx.lineCap = 'round'; cx.lineWidth = 6.5; cx.strokeStyle = '#15101a'; cx.beginPath(); cx.moveTo(-3, 0); cx.lineTo(13, -3); cx.stroke(); cx.lineWidth = 4; cx.strokeStyle = '#8a4a20'; cx.stroke(); cx.fillStyle = '#ff8a2a'; cx.beginPath(); cx.arc(13.5, -3, 2.6, 0, 7); cx.fill(); z.dampf?.(15, -7, 1.1); }; zig.raum = 40;
  const hs = schein(0.26); o.scene.add(hs);
  // Zeuge: Armaturenbrett auf einem Stuhl in der Garage
  const GZ = 18.6, br = new THREE.Group(); br.position.set(X, 0.02, GZ); o.scene.add(br); const stu = requisite('klappstuhl', { farbe: 0x5d6578 }); stu.rotation.y = PI; stu.scale.setScalar(1.15); br.add(stu);
  const kopf = new THREE.Group(); kopf.position.set(0, 0.92, -0.02); br.add(kopf); const hart = mat(0x6b3f26, { roughness: 0.5 }), chrom = mat(0xdfe5ee, { roughness: 0.2, metalness: 0.6 });
  const kap = new THREE.CapsuleGeometry(0.3, 0.7, 8, 32); kap.rotateZ(PI / 2); kap.scale(1, 1, 0.5); kopf.add(mesh(kap, hart, {}), box(1.24, 0.09, 0.42, 0x4d3020, [0, 0.27, 0.03], { r: [0.1, 0, 0] })); const face = new THREE.Group(); face.rotation.y = PI; face.position.z = -0.185; kopf.add(face);
  const LID = Array.from({ length: 21 }, (_, k) => { const y = 1 - 2 * Math.max(0.01, k / 20), a = Math.asin(Math.max(-1, Math.min(1, y))), q = new THREE.Shape(); q.absarc(0, 0, 0.158, a, PI - a, false); q.closePath(); return new THREE.ShapeGeometry(q, 40); }); // Lider als Kreisabschnitte
  const augen = [-1, 1].map((s) => { const g = new THREE.Group(), u = rundinstrument({ art: 'tacho', r: 0.15 }); g.position.set(s * 0.29, 0.06, 0.02); g.add(u, mesh(new THREE.TorusGeometry(0.158, 0.02, 12, 40), chrom, { p: [0, 0, 0.012] })); const lid = new THREE.Mesh(LID[0], hart); lid.position.z = 0.034; const l2 = lid.clone(); l2.rotation.z = PI; const br2 = mesh(new THREE.BoxGeometry(0.3, 0.055, 0.05), mat(0x2a150c), { p: [0, 0.2, 0.05] }); g.add(lid, l2, br2); face.add(g); return { u, lid, l2, g, br2 }; });
  const mund = zaehlwerk({ stellen: 6, b: 0.045, h: 0.075 }); mund.position.set(0, -0.19, 0.045); face.add(box(0.36, 0.115, 0.04, 0x0c0d14, [0, -0.19, 0.0]), mund); const bl = [-1, 1].map((s) => { const m = mesh(new THREE.CircleGeometry(0.035, 20), glow(0x38ff6a, 2), { p: [s * 0.5, -0.13, 0.04] }); face.add(m); return m; });
  const pl = tafelDyn(0.72, 0.2, 700, (cx, a, b) => { cx.fillStyle = '#f2c84a'; cx.fillRect(0, 0, a, b); cx.strokeStyle = '#7a5410'; cx.lineWidth = 12; cx.strokeRect(10, 10, a - 20, b - 20); schrift(cx, 'EMPLOYEE', a / 2, b * 0.33, 78, '#4a2f08', a - 50); schrift(cx, 'OF THE MONTH', a / 2, b * 0.7, 66, '#4a2f08', a - 50); }, { leucht: 0.35 }); pl.male(1); pl.position.set(0, -0.44, 0.24); face.add(pl);
  const lampe = new THREE.Group(); lampe.position.set(X, 3.05, GZ - 0.5); lampe.add(zyl(0.012, 0.012, 0.9, 0x15151d, [0, -0.45, 0]), mesh(new THREE.ConeGeometry(0.26, 0.2, 32, 1, true), mat(0x2f7a55, { side: THREE.DoubleSide }), { p: [0, -0.95, 0] }), mesh(new THREE.SphereGeometry(0.075, 16, 12), glow(0xfff0c0, 3), { p: [0, -1.02, 0] })); o.scene.add(lampe); const spot = o.strahler([X, 2.1, GZ - 0.7], [X, 0.6, GZ - 0.35], { farbe: 0xffe9b0, k: 13, winkel: 0.8, weite: 7 });
  const spl = effekt.splitter({ ort: [X, 1.75, ZA - 1.7], t0: tE + 0.5, n: 40, dauer: 0.9, v: [0, 3.2, -1.2], groesse: 0.06, farben: ['#d9a45e', '#b87f3c'] }); o.scene.add(spl.g); let SCH = null; // Lichthoefe stoeren im engen Zaehlerbild
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const A9 = t < t11, innen = A9 && t >= tAus && t < tE, B = t >= tE && A9, C11 = t >= t11 && t < t12, D12 = t >= t12;
    o.fokus = D12 ? new V(X, 0, 17) : null; P.haus.tor(D12 ? 1 - 0 * t : 1); garLicht.intensity = D12 ? 5 : 26; spot.intensity = D12 ? 13 + 1 * Math.sin(t * 31) : 0;
    // ---- 9
    const tSp = tS - 0.42, u = an(t, tSp, tSp + 0.42), sitzt = t >= tSp + 0.42;
    if (A9 && !innen && !B) cam.stelle([[t9 - 0.1, [1.5, 1.35, 4.6], [-2.9, 1.25, 10.6], 50], [tSp + 0.42, [0.7, 1.2, 6.2], [-3.0, 1.0, 10.4], 46], [tAus - 0.1, [0.1, 1.2, 7.9], [-3.0, 0.98, 10.2], 38], [tAus + 0.1, [0.1, 1.2, 8.0], [-3.0, 0.98, 10.2], 38]], t, { schlag: 0.6 * stoss(t, tSp + 0.42, 0.4, 7) });
    else if (innen) cam.stelle([[tAus, za(0.03, 0.2, 0.66), za(0, 0.03, 0), 58], [tNull - 0.2, za(0.0, 0.15, 0.56), za(0, 0.025, 0), 56], [tE, za(0, 0.13, 0.5), za(0, 0.03, 0), 55]], t, { wackeln: 0.008, schlag: 0.2 * Math.sin(t * 80) * sm(t, tAus + 0.7, tNull) });
    else if (B) cam.stelle([[tE, [-2.2, 1.75, 2.5], [X, 1.0, 8.0], 50], [tE + 0.3, [-2.4, 1.75, 2.8], [X, 1.05, 8.0], 48], [t11, [-2.6, 1.75, 3.1], [X, 1.12, 8.0], 47]], t, { schlag: 0.8 * stoss(t, tE + 0.1, 0.5, 8) });
    else if (C11) cam.stelle([[t11, [LX - 0.1, 1.25, 3.9], [LX - 0.02, 1.02, 7.0], 46], [tR - 0.17, [LX + 0.1, 1.28, 3.95], [LX + 0.06, 1.02, 7.0], 46], [tR + 0.1, [LX + 2.5, 1.55, 3.5], [TX + 0.05, 1.2, 7.0], 46, 'sanft'], [t12 + 0.1, [LX + 2.6, 1.5, 3.9], [TX + 0.05, 1.2, 7.0], 45]], t);
    else cam.stelle([[t12, [X - 0.3, 1.5, 14.5], [X + 0.34, 1.22, GZ], 50], [tA - 0.05, [X + 0.1, 1.45, 15.0], [X + 0.32, 1.18, GZ], 48], [tWo, [X + 0.45, 1.42, 15.2], [X + 0.18, 1.2, GZ], 46], [tWo + 1.0, [X + 0.4, 1.36, 15.9], [X, 1.17, GZ], 43]], t);
    sport.g.visible = A9 && !innen; c.gruppe.visible = innen; zg.visible = innen; if (innen) c.zeige(t, cam, { tempo: 0, hub: 0.03, km: 12 }); c.gruppe.position.x = X;
    sport.zeige({ fluegelL: 1 - sm(t, tAus - 0.22, tAus), licht: 1, federn: -0.05 * Math.abs(stoss(t, tSp + 0.42, 0.5, 3)), nick: 0.02 * stoss(t, tSp + 0.42, 0.5, 4) }, t);
    const dw = -0.4;
    drin.zeige({ sichtbar: A9 && sitzt && !innen, gesicht: B ? 'schreck' : 'frech', brille: B ? 'nase' : 'auf', schaut: cam, arme: { l: 'amsteuer' } }, cam, t);
    if (A9 && !sitzt) { const a = new V(-0.7, 0.05, 7.6), b = new V(X + 0.75, 0.25, ZA + 0.1), y = 1.5 * 4 * u * (1 - u) * 0.8; dale.g.position.set(mi(a.x, b.x, u), mi(a.y, b.y, u) + y, mi(a.z, b.z, u)); dale.zeige(u > 0 ? { haltung: 'fliegt', richtung: 0.7, dreh: mi(0.2, 0.9, u), gesicht: 'freude', bodenschatten: false } : { haltung: t < t9 + 0.35 ? 'jubelt' : 'hockt', richtung: 0.5, gesicht: 'freude', haelt: { l: 'geldfaecher' } }, cam, t); }
    else if (C11) { dale.g.position.set(LX + 0.1, 0.05, LZ - 0.05); dale.zeige({ haltung: 'gelehnt', richtung: -0.5, sitzhoehe: 0.36, gesicht: 'unschuld', brille: 'hoch', brauen: 'hoch', sprechen: 0.35 + 0.35 * Math.sin(t * 23), hand: { r: { ziel: [0.62, 1.3], form: 'faust', vor: true }, l: { ziel: [-0.62, 1.05 + 0.05 * Math.sin(t * 9)], form: 'faust' } }, haelt: { r: 'telefon', l: zig }, tiefe: 0.3 }, cam, t); }
    else if (D12) { const h = feder(t, tWo - 0.28, tWo + 0.15); dale.g.position.set(X + 0.02, mi(-1.35, 0.3, h), GZ + 0.7); const st = sm(t, tWo + 0.1, tWo + 0.3); dale.zeige({ sichtbar: h > 0, haltung: 'steht', bodenschatten: false, gesicht: 'frech', brille: 'auf', schaut: cam, hand: { r: { ziel: new V(X - 0.45, 1.32 - 0.07 * st, GZ - 0.05), form: 'faust', vor: true }, l: { ziel: new V(X + 0.42, 1.24, GZ), form: 'offen' } }, haelt: st < 0.9 ? { r: { was: 'geldschein', gross: 1.4 } } : null }, cam, t); }
    else if (B && t > tE + 0.42) { const h = feder(t, tE + 0.42, tE + 0.95); dale.g.position.set(X + 0.02, mi(-0.4, 0.86, h), ZA - 2.05); dale.zeige({ haltung: 'steht', bodenschatten: false, gesicht: 'schreck', brille: 'hoch', kopfneig: 0.12 * Math.sin((t - tE) * 9), hand: { l: { ziel: [-0.4, 0.93], form: 'offen', vor: true }, r: { ziel: [0.4, 0.93], form: 'offen', vor: true } } }, cam, t); }
    else dale.zeige({ sichtbar: false }, cam, t);
    // Zaehler: 12 zurueck auf 0, dann ins Minus
    const km = (q) => (q < tNull - 0.32 ? 12 * (1 - sm(q, tAus + 0.42, tNull - 0.32)) : -12 * sm(q, tNull - 0.02, tZ - 0.04)); zw.userData.setze(km(t));
    // Kiste
    const auf = (i) => an(t, [tE + 0.12, tE + 0.04, tE - 0.05, tE - 0.02, tE + 0.22][i] - 0.14, [tE + 0.12, tE + 0.04, tE - 0.05, tE - 0.02, tE + 0.22][i]) ** 2; ks.visible = B || (innen && t > tNull - 0.12); ks.userData.zeige([0, 1, 2, 3, 4].map((i) => (i === 1 ? sm(t, tNull - 0.1, tNull + 0.2) ** 2 : B ? auf(i) : 0))); ks.position.y = 0.04 + 0.05 * Math.max(0, stoss(t, tE + 0.38, 0.4, 9)); sport.g.visible = sport.g.visible && !(B && auf(4) >= 1);
    // ---- 11
    lg.visible = tg.visible = C11; const from = t > tR - 0.06, zieh = 0.5 + 0.5 * Math.sin((t - t11) * 11);
    oma.g.position.set(TX + 0.05, 0.05, TZ + 0.62); oma.zeige({ sichtbar: C11, haltung: 'steht', gesicht: from ? { augen: 'zu', brauen: 'hoch', mund: 'laecheln' } : { augen: 'dollar', brauen: 'frech', mund: 'grinsen' }, hand: from ? { l: { ziel: [-0.06, 0.98], form: 'offen', zeig: 1.57 }, r: { ziel: [0.06, 0.98], form: 'offen', zeig: 1.57 } } : { l: { ziel: [-0.42 + 0.22 * zieh, 0.92], form: 'schale' }, r: { ziel: [0.42 - 0.22 * zieh, 0.92], form: 'schale' } }, vorne: (cx, S, L) => { oma._L = L; } }, cam, t);
    sp1.g.position.set(TX - 0.8, 0.05, TZ + 0.5); sp1.zeige({ sichtbar: C11, haltung: 'steht', richtung: -0.4, gesicht: 'fassungslos', arme: 'haareraufen', hut: null }, cam, t);
    kerl.g.position.set(TX + 0.92, 0.05, TZ + 0.5); kerl.zeige({ sichtbar: C11, haltung: 'steht', richtung: 0.4, gesicht: 'betroffen', hand: { l: [-0.3, 1.0] } }, cam, t);
    hs.visible = C11 && from; const kp = C11 ? oma.kopfpunkt() : new V(); hs.position.set(kp.x, kp.y + 0.62, kp.z); hs.scale.setScalar(feder(t, tR - 0.06, tR + 0.35));
    // ---- 12
    br.visible = lampe.visible = D12; lampe.rotation.z = 0.1 * Math.sin(t * 2.4); const zwi = t > tWo + 0.28 ? 1 - Math.abs(an(t, tWo + 0.28, tWo + 0.62) * 2 - 1) : 0, nerv = D12 ? sm(t, tD - 0.9, tD) * (1 - sm(t, tWo - 0.1, tWo + 0.1)) : 0;
    augen.forEach((e, i) => { e.u.userData.setze?.(30 + 40 * Math.sin(t * (4 + i)) * (0.3 + nerv)); const zw2 = i === 1 ? zwi : 0, zu = Math.max(zw2, 0.24 - 0.2 * nerv + 0.16 * (1 - nerv) * sm(t, tWo, tWo + 0.2)), un = Math.max(0.5 * zw2, 0.12 * sm(t, tWo, tWo + 0.2)); e.lid.geometry = LID[Math.round(zu * 20)]; e.l2.geometry = LID[Math.round(un * 20)]; e.l2.visible = un > 0.02; const s2 = i ? 1 : -1, frech = sm(t, tWo - 0.05, tWo + 0.15); e.br2.position.y = 0.2 + 0.05 * nerv + 0.03 * frech * (i ? 0 : 1) - 0.05 * zw2; e.br2.rotation.z = -s2 * (0.3 * nerv) + s2 * 0.22 * frech * (i ? 1 : -0.4); });
    mund.userData.setze(9000 + (nerv > 0.1 ? 3 * Math.sin(t * 40) : 0)); bl.forEach((m, i) => (m.visible = i === 1 ? t > tWo && Math.sin((t - tWo) * 20) > 0 : false)); kopf.position.set(0.006 * nerv * Math.sin(t * 60), 0.92 + 0.02 * huepf(t, 2), -0.02); kopf.rotation.z = 0.03 * Math.sin(t * 3);
    const weg = sm(t, tA + 0.15, tWo - 0.1); cop.g.position.set(X + 0.98, 0.02, GZ - 0.5); cop.zeige({ sichtbar: D12, haltung: 'steht', richtung: weg > 0.5 ? -0.75 : 0.6, neigung: 0.1 * (1 - weg), gesicht: weg > 0.5 ? 'gleichgueltig' : 'streng', schaut: weg > 0.5 ? undefined : kopf, hand: weg > 0.5 ? { l: { ziel: [-0.3, 1.0], form: 'faust' }, r: [0.3, 0.9] } : { r: { ziel: [0.45, 1.25], form: 'faust', vor: true }, l: { ziel: [-0.26, 0.98], form: 'faust' } }, haelt: weg > 0.5 ? { l: { was: 'notizbuch', gross: 1.2 } } : { r: { was: 'lampe', gross: 1.3, winkel: 0.7 }, l: 'notizblock' } }, cam, t);
    berge.forEach((e) => { e.g.visible = A9; e.zeige(t, cam); }); for (const e of [kst, konf, spl]) { e.zeige(t, cam); e.g.visible = A9 && !innen; } o.zeige(t, cam);
    if (!SCH) { SCH = []; o.scene.traverse((m) => { let q = m; while (q && q !== c.gruppe) q = q.parent; if (!q && (m.isSprite || (m.isInstancedMesh && m.renderOrder === 7))) SCH.push([m, m.visible]); }); } SCH.forEach(([m, v0]) => (m.visible = v0 && !innen));
  } };
}

// ---------------------------------------------------------------- 10: Das Amt ruft an
export function s10(R, plan, S) {
  const n = LOOKS.dmv, o = buero(R, { art: 'dmv', bild: (i) => teile.omaBild(i), schild: { zeilen: ["GRANDMA'S", 'CARS'], von: 39, nach: 40, stellen: 2 } }), cam = new Kamera(42), t0 = S.ab;
  const f = new Figur(n, { licht: 'innen', bodenschatten: false }), h = o.punkte.sitz; f.g.position.set(h[0], h[1] - 0.45, h[2]); o.gruppe.add(f.g);
  const t40 = plan.an('forty'), tC = plan.an('calls'), tG = plan.an('the same'), tSir = plan.an('Sir'), K = o.kameras; f.o = o;
  return { ...o, cam, zeige(t) {
    const rin = t < tC + 0.05 ? Math.max(0, Math.sin((t - t0) * 40)) : 0, ab = sm(t, tC + 0.05, tC + 0.3), redet = t > tSir && t < plan.ende('grandma', 3) ? 0.35 + 0.35 * Math.sin(t * 24) : 0;
    cam.stelle([[t0, K.weit[0], K.weit[1], 42], [tC + 0.3, [0.05, 1.62, 4.3], [-0.12, 1.36, 0], 41], [t40 - 0.05, [0.1, 1.56, 3.4], [-0.1, 1.28, 0], 41], [t40 + 0.35, [-0.05, 1.5, 3.1], [-0.2, 1.22, 0], 41], [tG + 0.3, [0.05, 1.7, 3.6], [-0.3, 1.55, 0], 44], [S.bis + 0.05, [-0.5, 1.85, 1.4], [-0.85, 1.9, -0.9], 40, 'rein']], t, { schlag: 0.3 * stoss(t, t40 + 0.12, 0.3, 9) + 0.05 * rin });
    f.zeige({ haltung: 'sitzt', sitzhoehe: 0.45, gesicht: t > t40 ? 'streng' : t > tSir ? 'misstrauisch' : 'muede', schaut: t > tSir ? cam : undefined, sprechen: redet, hand: { r: ab > 0 ? { ziel: [mi(0.6, 0.4, ab), mi(0.95, 1.34, ab)], form: 'faust', vor: true, ellbogen: -1 } : { ziel: [0.55, 0.9], form: 'offen' }, l: t > t40 - 0.4 ? { ziel: [-0.42, 1.1 + 0.05 * Math.sin(t * 16)], form: 'finger', zeig: 1.4 } : [-0.4, 0.88] }, haelt: ab > 0.5 ? { r: 'hoerer' } : null }, cam, t);
    o.zeige(t, cam, { klapp: an(t, t40 - 0.05, t40 + 0.18), hoerer: 0, bilder: 35 + sm(t, tG, tG + 0.4), durchbiegen: sm(t, tG + 0.35, tG + 0.7) });
  } };
}
