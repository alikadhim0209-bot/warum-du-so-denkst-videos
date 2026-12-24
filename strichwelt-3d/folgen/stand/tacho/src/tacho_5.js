// Einstellungen 16 und 17: das ganze Leben des Wagens als Papierstrasse, dann die Kurve mit der Klippe
import { V, PI, an, sm, raus, rein, feder, mi, huepf, THREE, mat, glow, mesh, Figur, LOOKS, variante, Fahrzeug, ROT, tafelDyn, schrift, box, zyl, bahn, canvasTex, rng, rolle } from './tacho_hilfe.js';
import { Kamera, stoss, spur } from './folge.js';
import { papierwelt, zaehlwerk, teile } from './orte_innen.js';
import { effekt, requisite } from './effekte.js';
const T = teile, ROLLE = rolle('#e2142a', 46);

// ---------------------------------------------------------------- 16: Pruefstellen an der Papierstrasse
export function s16(R, plan, S) {
  const w = (s, n) => plan.an(s, n), scene = new THREE.Scene(), cam = new Kamera(48), U = T.regler({ hell: 0.9, y0: -0.5, y1: 0.5, tief: 0.85, rand: 0x101a3a, fuell: [0.08, 0.08, 0.1] });
  scene.background = new THREE.Color(0x2b3a66); scene.fog = new THREE.Fog(0x3b4d80, 12, 34); const L = T.raumlicht(scene, R, { sonne: [-0.75, 1.3, 1.0], farbe: 0xffe9c8, k: 3.3, himmel: 0xc4d2ff, boden: 0xb09a86, hemi: 1.15, umwelt: 0.45, ziel: [0, 1, 0], weite: 9, karte: 3072 }); scene.add(T.himmelkuppel(0x1f2c5c, 0x3c5aa0, 0x7f9cd0, 80));
  const AB = 4.0, J = [['YEAR 1', '41,000'], ['YEAR 3', '98,000'], ['YEAR 6', '176,000'], ['YEAR 9', '254,000'], ['YEAR 11', '312,000']], tS = [w("car's") + 0.02, w('because') + 0.06, w('inspection') + 0.04, w('inspection') + 0.62, w('miles', 2) + 0.02], tSch = w('wrote');
  // Papier: breiter Bogen mit Lochrand, gruenen Streifen und gedruckten Zeilen, laeuft hinten als Welle hoch
  const px = canvasTex(1024, 1024, (c) => { c.fillStyle = '#f6f3e8'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 8; i += 2) { c.fillStyle = 'rgba(126,190,150,.26)'; c.fillRect(0, i * 128, 1024, 128); } c.fillStyle = '#4a4038'; for (let x = 32; x < 1024; x += 64) for (const y of [30, 994]) { c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); } for (let i = 0; i < 6; i++) schrift(c, ['INSPECTION  OK', 'OIL  CHANGED', 'MILEAGE  NOTED', 'BRAKES  FINE', 'CLERK  BORED', 'NEXT  PLEASE'][i], 60 + (i % 2) * 460, 190 + i * 128, 56, 'rgba(43,40,56,.55)', 440, 'left'); }); px.wrapS = px.wrapT = THREE.RepeatWrapping;
  const strasse = new THREE.Mesh(new THREE.PlaneGeometry(46, 6.4, 1, 1).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: px, roughness: 0.92 })); px.repeat.set(7, 1); strasse.receiveShadow = true; strasse.position.set(8, 0, 0.4); scene.add(strasse); const tisch = new THREE.Mesh(new THREE.PlaneGeometry(90, 60).rotateX(-PI / 2), mat(0x8a4a30, { roughness: 0.5 })); tisch.position.y = -0.12; tisch.receiveShadow = true; scene.add(tisch);
  // grosse Akten- und Ordnerstapel als Skyline
  const R0 = [[-3, 3.4, 0xd87322], [1.2, 5.2, 0x3f8f7a], [5.4, 4.0, 0xc8a24a], [9.4, 6.0, 0x5a6fb8], [13.2, 4.6, 0xb8485a], [17.4, 5.6, 0x3f8f7a], [21, 4.2, 0xd87322]]; for (const [x, h, f] of R0) { for (let k = 0, y = 0; y < h; k++) { const d = 0.42 + 0.2 * ((k * 7) % 3) / 2; scene.add(box(2.9 - 0.2 * ((k * 5) % 3), d - 0.03, 2.2, k % 3 === 1 ? 0xf1ebdc : f, [x + 0.14 * (((k * 3) % 5) - 2), y + d / 2, -6.2], { r: [0, 0.05 * (((k * 11) % 5) - 2), 0] })); y += d; } }
  // fuenfmal derselbe Schreiber, jedes Mal aelter
  const alter = [{}, { haarfarbe: '#7a6a5c', bart: 'stoppel' }, { haarfarbe: '#8f8a86', bart: 'schnauzer', bartfarbe: '#7a7470' }, { haarfarbe: '#bdbcc0', bart: 'voll', bartfarbe: '#b2b1b6' }, { haarfarbe: '#eceaf0', bart: 'voll', bartfarbe: '#efedf2', augenringe: 1 }];
  const St = J.map((j, i) => {
    const g = new THREE.Group(); g.position.set(i * AB, 0, -1.15); scene.add(g); const holz = [0xa8683a, 0x9a5e34][i % 2];
    g.add(box(1.9, 0.07, 0.8, holz, [0, 0.78, 0]), box(1.8, 0.7, 0.05, 0x8a5230, [0, 0.4, 0.34]), box(1.5, 0.5, 0.03, 0x9f6238, [0, 0.41, 0.375]));
    const tf = tafelDyn(2.0, 1.02, 900, (c, W, H, an2, q) => { c.fillStyle = '#1c7a4c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 14; c.strokeRect(20, 20, W - 40, H - 40); schrift(c, j[0], W / 2, H * 0.27, 120, '#fff', W - 120); if (an2) { c.save(); c.translate(W / 2, H * 0.66); c.scale(q, q); schrift(c, j[1], 0, 0, 172, '#ffe14a', W - 250); c.restore(); } else schrift(c, '_____', W / 2, H * 0.6, 160, 'rgba(255,255,255,.4)'); }, { leucht: 0.3 }); tf.position.set(0, 2.52, -0.5); g.add(tf, box(2.08, 1.1, 0.06, 0x145c39, [0, 2.52, -0.54])); for (const s of [-1, 1]) g.add(box(0.08, 3.0, 0.08, 0x6d7280, [s * 0.85, 1.5, -0.6]));
    g.add(...[0, 1, 2].map((k) => box(0.36, 0.05, 0.3, k % 2 ? 0xf1ebdc : 0xd9a45e, [-0.66 + 0.02 * k, 0.84 + 0.055 * k, 0.05]))); g.add(zyl(0.05, 0.045, 0.1, 0xe8e2d4, [0.72, 0.865, 0.1]));
    const f = new Figur(variante(LOOKS.schreiber, alter[i]), { licht: 'innen', bodenschatten: false }); f.g.position.set(i * AB, 0.0, -1.55); scene.add(f.g); return { g, tf, f, x: i * AB };
  });
  const a = new Fahrzeug('taxi', { schild: '4TAXI', glasFront: 0.4, glasSeite: 0.4 }); a.g.scale.setScalar(0.42); scene.add(a.g);
  const st = tS.map((t0, i) => effekt.staub({ ort: [i * AB - 0.1, 0.85, -0.85], t0, groesse: 0.35, n: 10 })); scene.add(...st.map((e) => e.g));
  const xA = (t) => spur([[S.ab - 0.3, -4.5, 'linear'], [tS[0] - 0.05, 0.0, 'raus'], [tS[0] + 0.12, 0.15], [tS[1] - 0.05, AB, 'sanft'], [tS[1] + 0.1, AB + 0.1], [tS[2] - 0.03, 2 * AB, 'sanft'], [tS[2] + 0.1, 2 * AB + 0.1], [tS[3] - 0.03, 3 * AB, 'sanft'], [tS[3] + 0.12, 3 * AB + 0.1], [tSch - 0.32, 4 * AB, 'sanft'], [tS[4] + 0.2, 4 * AB + 0.05], [S.bis + 0.1, 4 * AB + 3.4, 'rein']], t);
  return { scene, look: { sat: 1.16, con: 1.08, lift: [0.004, 0.002, 0.03], expo: 1, vig: 0.32, ink: 0x0c0a18, bloom: 0.4, line: 0.9, thick: 1.2, far: 60 }, cam, zeige(t) {
    const x = xA(t), nah = sm(t, tSch - 0.4, tSch - 0.02), i0 = Math.max(0, Math.min(4, Math.round(x / AB)));
    cam.stelle([[t, [mi(x + 0.55, 4 * AB + 0.15, nah), mi(1.75, 1.62, nah), mi(3.75, 2.05, nah)], [mi(x + 0.1, 4 * AB, nah), mi(1.5, 1.66, nah), -1.4], mi(52, 49, nah)]], t, { schlag: tS.reduce((q, t0) => q + 0.5 * stoss(t, t0, 0.3, 9), 0) });
    L.sonne && L.sonne.target && 0;
    const p = i0 / 4, prev = t < tS[i0] ? Math.max(0, i0 - 1) : i0, alt = [0, 0.25, 0.5, 0.75, 1][prev]; a.g.position.set(x, 0.01 + 0.02 * Math.abs(Math.sin(x * 5)), 0.55); a.zeige({ strecke: x / 0.42, dachschild: 1, schildlicht: 1, schmutz: alt, dellen: 0.7 * alt, stossstange: alt > 0.6 ? 1 : 0, qualm: { auspuff: 0.3 + 0.7 * alt, motor: alt > 0.7 ? 0.8 : 0 }, nick: 0.02 * Math.sin(t * 20) * alt, zittern: alt }, t);
    St.forEach((s, i) => {
      const t0 = tS[i], u = sm(t, t0 - 0.24, t0 - 0.1), h = t < t0 ? an(t, t0 - 0.07, t0) ** 2 : 1 - sm(t, t0 + 0.12, t0 + 0.4), y = mi(1.02, 1.62, u * (t < t0 ? 1 : 1 - sm(t, t0 + 0.12, t0 + 0.4))) - (t < t0 ? 0.68 * h : 0.68 * (1 - sm(t, t0 + 0.12, t0 + 0.4))), da = t >= t0; const q = da ? 1 + 0.5 * (1 - an(t, t0, t0 + 0.13)) : 1; s.tf.male(da + q.toFixed(2), da, q);
      const schl = i === 2; const schreibt = i === 4 && t > tSch - 0.5 && t < t0 - 0.26; s.f.zeige({ haltung: 'steht', gesicht: schl ? 'schlaeft' : { augen: i === 4 && t > tSch ? 'halb' : 'muede', brauen: 'normal', mund: 'zu' }, blick: [0.1, 0.8], kopfneig: schl ? 0.35 + 0.05 * Math.sin(t * 5) : 0.06, stoss: -0.25 * Math.max(0, stoss(t, t0, 0.3, 5)), hand: { r: schreibt ? { ziel: [0.12 + 0.05 * Math.sin(t * 30), 1.0 + 0.015 * Math.cos(t * 23)], form: 'faust', vor: true } : { ziel: [0.1 + 0.32 * (1 - u) * (t < t0 ? 1 : 0), Math.max(1.0, y)], form: 'faust', vor: true }, l: schl ? { ziel: [-0.3, 1.0], form: 'offen' } : { ziel: [-0.34, 1.08], form: 'faust', vor: true } }, haelt: { r: schreibt ? { was: 'stift', gross: 1.5 } : { was: 'stempel', gross: 1.9 }, ...(schl ? {} : { l: i === 0 ? { was: 'tasse' } : i === 1 ? { was: 'donut' } : i === 3 ? { was: 'tasse' } : { was: 'tasse' } }) } }, cam, t);
      s.g.visible = s.f.g.visible = Math.abs(i * AB - x) < 7; });
    for (const e of st) e.zeige(t, cam);
  } };
}

// ---------------------------------------------------------------- 17: Elf Jahre bergauf, Dales Rasen, Klippe
export function s17(R, plan, S) {
  const w = (s, n) => plan.an(s, n), D = [0, 41, 70, 98, 124, 150, 176, 202, 228, 254, 284, 312].map((k, i) => [i, k * 1000]), o = papierwelt(R, { daten: D, schritt: 0.72, hoehe: 5.6, schilder: D.slice(1).map((d) => ['YEAR ' + d[0], d[1].toLocaleString('en-US')]), stempel: [], titel: 'MILEAGE REPORT', zeilen: [['YEAR', 'MILES'], ['1', '41,000'], ['11', '312,000'], ['TODAY', '9,000 ?!']] }), cam = new Kamera(50);
  o.teile.schilder.forEach((s, i) => s.scale.setScalar(i === 10 ? 0.001 : 0.86)); // das letzte Schild ersetzt Dales Rasen
  const a = new Fahrzeug('taxi', { farbe2: ROT, schild: '4TAXI', glasFront: 0.3, glasSeite: 0.3 }), W = new THREE.Group(); a.g.scale.setScalar(0.15); W.add(a.g); o.gruppe.add(W);
  const fig = (l, g) => { const f = new Figur(l, { licht: 'innen', groesse: g, bodenschatten: false }); o.gruppe.add(f.g); return f; }, dale = fig(LOOKS.dale, 0.55), oma = fig(LOOKS.mietoma, 0.4), N = o.schritte;
  // grosses Rollenzaehlwerk schwebt mit
  const zw = zaehlwerk({ stellen: 6, b: 0.3, h: 0.5 }), Z = new THREE.Group(); Z.add(zw, box(2.0, 0.72, 0.16, 0x17181f, [0, 0, -0.11]), box(2.1, 0.82, 0.1, 0xffc21a, [0, 0, -0.16])); o.gruppe.add(Z);
  const tP = w('reach'), tL = w('this lawn'), tFa = w('fall off'), tB = w('cliff') + 0.24, G = o.punkte.gipfel, ra = o.punkte.rasen, yL = G[1] + 0.03;
  // Dales Rasen ragt wie ein Sprungbrett ueber die Klippe
  const ga = new THREE.Group(); ga.position.set(G[0] - 0.12, yL - 0.03, G[2]); o.gruppe.add(ga); const br = new THREE.Group(); ga.add(br); br.add(box(1.04, 0.06, 0.8, 0x4aa23a, [0.52, 0.0, 0]), box(1.06, 0.05, 0.82, 0x8a5630, [0.52, -0.05, 0]), box(0.05, 0.62, 0.05, 0x6e4224, [0.42, -0.3, 0.3], { r: [0, 0, -0.75] }), box(0.05, 0.62, 0.05, 0x6e4224, [0.42, -0.3, -0.3], { r: [0, 0, -0.75] }));
  const R1 = rng(4), halm = mat(0x5cb948, { side: THREE.DoubleSide }), I = new THREE.InstancedMesh(new THREE.ConeGeometry(0.012, 0.09, 4).translate(0, 0.045, 0), halm, 420), M4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(); for (let i = 0; i < 420; i++) { const z = R1() < 0.5 ? mi(0.2, 0.39, R1()) : mi(-0.39, -0.18, R1()); I.setMatrixAt(i, M4.compose(new V(R1() * 1.02 + 0.01, 0.03, z), q0.setFromEuler(e0.set((R1() - 0.5) * 0.5, 0, (R1() - 0.5) * 0.5)), new V(1, 0.7 + R1() * 0.7, 1))); } br.add(I);
  const sch = tafelDyn(0.82, 0.46, 520, (c, a2, b) => { c.fillStyle = '#e2b070'; c.fillRect(0, 0, a2, b); c.strokeStyle = '#8a4a20'; c.lineWidth = 14; c.strokeRect(7, 7, a2 - 14, b - 14); schrift(c, "DALE'S", a2 / 2, b * 0.3, 112, '#5a2a14', a2 - 50); schrift(c, 'LAWN', a2 / 2, b * 0.7, 124, '#5a2a14', a2 - 50); }, { leucht: 0.25 }); sch.male(1); const sg = new THREE.Group(); sg.add(sch, box(0.86, 0.5, 0.03, 0x8a5630, [0, 0, -0.02]), box(0.045, 0.6, 0.04, 0x8a5630, [0, -0.45, -0.02])); sg.position.set(0.36, 0.76, -0.33); br.add(sg);
  // Omas Schild am Fuss nach links, damit der Aufschlag frei bleibt
  const os = o.teile.rasen.children.find((q) => Math.abs(q.rotation.y + 0.15) < 1e-6); if (os) { os.position.x -= 0.78; os.position.z -= 0.12; os.scale.setScalar(1.15); }
  const LX = G[0] + 1.3, st = effekt.staub({ ort: [LX, ra[1], ra[2]], t0: tB, groesse: 0.5, n: 20 }), sp = effekt.splitter({ ort: [LX, ra[1] + 0.1, ra[2]], t0: tB, n: 36, groesse: 0.035, streu: 1.6, v: [0, 1.6, 0.4], boden: ra[1] }); o.scene.add(st.g, sp.g);
  const tO = tP + 0.02, sA = (t) => spur([[S.ab - 0.3, 0.0], [tO, N, 'sanft']], t), tK = tFa + 0.14;
  return { ...o, cam, zeige(t) {
    const s = Math.min(N, sA(t)), k = o.kurve(s), fall = t > tK, mal = sm(t, tL - 0.1, tL + 0.42); let x = k.p[0], y = k.p[1], win = k.winkel, wert = k.wert;
    if (t > tO) { const u = raus(t, tO, tL + 0.02), v = an(t, tFa - 0.14, tK) ** 2; x = G[0] + 0.36 * u + 0.72 * v; y = yL + 0.012; win = mi(k.winkel, 0, sm(t, tO, tO + 0.16)) - 0.45 * v; wert = 312000; }
    if (fall) { const u = an(t, tK, tB); x = mi(G[0] + 1.08, LX, raus(u, 0, 1)); y = mi(yL, ra[1] + 0.33, u * (0.25 + 0.75 * u)); win = mi(-0.45, -PI / 2 - 0.12, Math.min(1, u * 1.6)); wert = mi(312000, 9000, u * (0.25 + 0.75 * u)); if (t > tB) win += 0.1 * Math.sin((t - tB) * 40) * Math.exp(-(t - tB) * 7); }
    W.position.set(x, y, G[2]); a.g.rotation.set(0, 0, win);
    a.zeige({ strecke: t < tO ? s * 6 : N * 6 + (x - G[0]) / 0.15, neulack: mal, geist: 0.35, dachschild: 1 - mal, licht: 0, dellen: t > tB ? 0.9 : 0.4, schmutz: 0.7 * (1 - mal), zittern: 0.5, qualm: { auspuff: 0.6 } }, t);
    br.rotation.z = -0.1 * an(t, tFa - 0.1, tK) + 0.16 * stoss(t, tK, 0.7, 3); br.position.y = 0;
    const gx = G[0], gy = yL;
    if (t < tK) cam.stelle([[S.ab - 0.1, [-4.0, 1.4, 1.9], [-2.9, 1.0, G[2]], 54], [mi(S.ab, tP, 0.5), [-0.6, 3.6, 2.4], [0.1, 3.1, G[2]], 54, 'linear'], [tP + 0.02, [gx + 0.0, gy + 0.62, 2.05], [gx + 0.36, gy + 0.36, G[2]], 52, 'raus'], [tK, [gx + 0.22, gy + 0.6, 1.9], [gx + 0.46, gy + 0.32, G[2]], 51]], t);
    else { const u = sm(t, tK, tK + 0.16); cam.stelle([[t, [mi(gx + 0.22, gx + 1.35, u), mi(gy + 0.6, Math.max(ra[1] + 0.85, y + 0.55), u), mi(1.9, 1.75, u)], [mi(gx + 0.46, x - 0.12, u), mi(gy + 0.32, Math.max(ra[1] + 0.42, y + 0.05), u), G[2]], mi(51, 54, u)]], t, { schlag: 0.9 * stoss(t, tB, 0.5, 8) }); }
    // Zaehlwerk oben im Bild
    const d = 1.0, q = new V(0, 1.06 / 3.4, -d).applyMatrix4(cam.matrixWorld); Z.position.copy(q); Z.quaternion.copy(cam.quaternion); Z.scale.setScalar(0.62 / 3.4); zw.userData.setze(wert);
    dale.g.position.set(gx + 0.74, gy, G[2] - 0.24); const mt = t > tL - 0.15 && t < tFa - 0.1; dale.zeige({ haltung: 'steht', richtung: -0.4, gesicht: t > tFa - 0.1 ? 'unschuld' : 'frech', hand: mt ? { l: { ziel: [-0.5, 1.0 + 0.25 * Math.sin(t * 24)], form: 'faust', winkel: -0.8 } } : t > tFa - 0.1 ? { l: { ziel: [-0.5, 1.0], form: 'offen', zeig: PI }, r: [0.3, 0.8] } : { l: { ziel: [-0.5, 1.5 + 0.1 * Math.sin(t * 12)], form: 'offen' } }, haelt: mt ? { l: ROLLE } : null, sichtbar: t < tK + 0.22 }, cam, t); sg.visible = t < tK + 0.22;
    oma.g.position.set(x - 0.34, y - 0.12 + 0.1 * an(t, tK, tK + 0.4), G[2] + 0.12); oma.zeige({ sichtbar: fall && t < tB + 0.02, haltung: 'faellt', dreh: 0.2 * Math.sin(t * 9), gesicht: 'schreck', haelt: { r: 'handtasche' } }, cam, t);
    for (const e of [st, sp]) e.zeige(t, cam); o.zeige(t, cam, { wachstum: Math.min(1, (s + 1.3) / N), druck: 1 });
  } };
}
