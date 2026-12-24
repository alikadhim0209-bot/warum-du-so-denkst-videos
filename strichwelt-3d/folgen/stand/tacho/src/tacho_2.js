// Einstellungen 5 bis 8: Klapptisch und Rechnung, sechs Taxis umlackieren, Kundschaft, Miet-Oma
import { V, PI, an, sm, raus, rein, feder, mi, huepf, THREE, mat, glow, mesh, taxi, LACK, ROT, FARBEN, motor, Figur, LOOKS, variante, Fahrzeug, tafelDyn, schrift, motorbild, schein, rolle, box, zyl, newId, blechpunkt } from './tacho_hilfe.js';
import { Kamera, stoss } from './folge.js';
import { vorstadt, autohof } from './orte_aussen.js';
import { Ding, IchHaende } from './figur.js';
import { effekt, requisite } from './effekte.js';
import { imWagen } from './helfer.js';

// ---------------------------------------------------------------- 5: Kasse, Rechnung, Motorfoto, Geldfontaene
export function s5(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'tag' }), cam = new Kamera(46), X = 1.2, Z = 12;
  const fig = (l) => { const f = new Figur(l, { licht: 'tag' }); o.scene.add(f.g); return f; }, dale = fig(LOOKS.dale), frau = fig(LOOKS.kaeuferin);
  const tisch = new THREE.Group(); tisch.position.set(X, 0.05, Z); o.scene.add(tisch);
  tisch.add(box(1.5, 0.05, 0.66, 0xfdf6e6, [0, 0.8, 0], {}), box(1.44, 0.76, 0.05, 0xe2323a, [0, 0.4, -0.28], {})); for (let i = -2; i <= 2; i++) tisch.add(box(0.14, 0.76, 0.054, 0xfdf6e6, [i * 0.29, 0.4, -0.282], {}));
  const kasse = requisite('kasse', { anzeige: '$ 630.00' }); kasse.position.set(X - 0.42, 0.875, Z); kasse.rotation.y = PI; o.scene.add(kasse);
  // Preistafel: jede Zeile erscheint, wenn sie gesprochen wird
  const Z3 = [['CAR', '$450'], ['TOW', '$120'], ['FINE', '$60']], tT = [plan.an('for the car', 1), plan.an('the tow'), plan.an('a fine')];
  const T = tafelDyn(1.5, 1.12, 900, (c, w, h, n, u) => { c.fillStyle = '#7a4a26'; c.fillRect(0, 0, w, h); c.fillStyle = '#20372f'; c.fillRect(26, 26, w - 52, h - 52); schrift(c, 'YOU OWE ME', w / 2, 100, 92, '#ffe14a', w - 120); for (let i = 0; i < n; i++) { const g = i === n - 1 ? 1 + 0.35 * (1 - u) : 1, y = 238 + i * 150; schrift(c, Z3[i][0], 80, y, 118 * g, '#fff', 400, 'left'); schrift(c, Z3[i][1], w - 80, y, 118 * g, '#ff8f86', 380, 'right'); } }, { leucht: 0.3 });
  T.position.set(X + 0.05, 2.58, Z + 1.25); T.rotation.y = PI; o.scene.add(T); for (const s of [-1, 1]) o.scene.add(box(0.07, 3.1, 0.07, 0x7a4a26, [X + 0.05 + s * 0.72, 1.55, Z + 1.31]));
  const tFoto = plan.an('for leaving'), tGeld = plan.an('road') - 0.12;
  const f1 = effekt.geldexplosion({ ort: [X - 0.42, 1.0, Z], t0: tGeld, dauer: 0.7, n: 900, hoch: 6.5, weit: 2.6, radius: 0.16, boden: 0.05 }); o.scene.add(f1.g);
  const moth = [0, 1, 2].map(() => { const d = new Ding({ was: 'geldschein' }, { schatten: false }); o.scene.add(d.g); return d; });
  const HUT = [{ art: 'stroh', farbe: '#f0cf7a' }, { art: 'kappe', farbe: '#ffb81c', text: 'TOW' }, 'polizei'];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const foto = t > tFoto - 0.05, uF = sm(t, tFoto, tFoto + 0.25);
    cam.stelle([[S.ab - 0.2, [X + 0.95, 1.55, 7.2], [X + 0.32, 1.62, Z], 47], [tT[1], [X + 0.7, 1.55, 7.55], [X + 0.3, 1.62, Z], 46], [tFoto - 0.05, [X + 0.5, 1.55, 7.8], [X + 0.28, 1.6, Z], 45], [tFoto + 0.35, [X + 0.42, 1.6, 8.6], [X + 0.2, 1.62, Z], 45], [tGeld - 0.1, [X + 0.38, 1.6, 8.8], [X + 0.18, 1.62, Z], 45], [tGeld + 0.3, [X + 0.3, 1.2, 8.0], [X + 0.1, 2.0, Z], 50, 'raus'], [S.bis + 0.2, [X + 0.3, 1.2, 8.1], [X + 0.1, 3.4, Z], 54, 'rein']], t, { schlag: 0.35 * (stoss(t, tT[0], 0.3, 8) + stoss(t, tT[1], 0.3, 8) + stoss(t, tT[2], 0.3, 8)) + 0.7 * stoss(t, tGeld, 0.6, 9) });
    const n = tT.filter((q) => t >= q - 0.03).length, letzt = tT[n - 1] ?? 0, uz = an(t, letzt, letzt + 0.14); T.male(n + '|' + uz.toFixed(2), n, uz);
    // Dale taucht unter und kommt mit neuem Hut hoch
    let ab = 0, h = 0; for (const [i, q] of [[1, tT[1]], [2, tT[2]]]) { ab = Math.max(ab, t < q - 0.16 ? sm(t, q - 0.3, q - 0.18) : 1 - raus(t, q - 0.14, q + 0.04)); if (t > q - 0.17) h = i; }
    const greif = (q) => Math.max(0, 1 - Math.abs(t - q - 0.24) / 0.2), g = Math.max(...tT.map(greif)), nimmt = tT.some((q) => t > q + 0.2 && t < q + 0.55);
    dale.g.position.set(X - 0.12, 0.05, Z + 0.62); const mitte = [0.42 - 0.02, 1.2];
    dale.zeige({ haltung: 'steht', richtung: foto ? 0 : -0.5, hut: HUT[h], gesicht: t > tGeld ? { augen: 'dollar', brauen: 'hoch', mund: 'grinsen' } : foto ? 'streng' : h === 2 ? 'streng' : h === 1 ? 'unschuld' : 'frech', versatz: [0, -1.35 * ab + 0.05 * stoss(t, letzt, 0.3, 5)], stoss: 0.5 * stoss(t, letzt, 0.35, 5),
      hand: foto && t < tGeld ? { l: { ziel: [mi(-0.3, -0.5, uF), mi(0.9, 1.3, uF)], form: 'faust', vor: true }, r: { ziel: [-0.12, 1.02], form: 'finger', zeig: 2.6 } } : t >= tGeld ? { l: [-0.6, 1.75], r: [0.6, 1.75] } : { l: { ziel: [-0.42 - 0.3 * g, 1.05 + 0.08 * g], form: g > 0.3 ? 'offen' : 'faust' }, r: [0.34, 0.95] },
      haelt: foto && t < tGeld ? { l: { was: 'foto', gross: 1.6, breit: 38, hoch: 34, bild: motorbild, winkel: -0.05 + 0.04 * Math.sin(t * 9) } } : nimmt ? { l: 'geldbuendel' } : null }, cam, t);
    // Kaeuferin zahlt dreimal, wird immer kleiner
    frau.g.position.set(X + 1.0 + 0.25 * uF, 0.05, Z + 0.1); const pl = n === 0 ? 0 : n; const leer = t > tT[2] + 0.5;
    frau.zeige({ haltung: 'steht', richtung: 0.55, neigung: 0.05 * pl, gesicht: t > tGeld ? 'fassungslos' : leer ? 'weint' : n < 2 ? 'staunt' : n === 2 ? 'betroffen' : 'schreck', traenen: leer ? 1 : 0, versatz: [0, 0], schaut: foto && t < tGeld ? dale.g.position.clone().add(new V(0.1, 1.2, -0.3)) : undefined,
      hand: { r: leer ? { ziel: [0.22, 0.75], form: 'offen' } : { ziel: [0.3 + 0.22 * g, 1.0 + 0.1 * g], form: 'faust' }, l: leer ? { ziel: [-0.3, 0.72], form: 'offen' } : [-0.3, 0.8] }, haelt: !leer && !nimmt ? { r: 'geldbuendel' } : null, stoss: -0.25 * Math.max(0, stoss(t, letzt + 0.2, 0.35, 4)) }, cam, t);
    kasse.stelle({ lade: Math.max(...tT.map((q) => sm(t, q + 0.3, q + 0.38) * (1 - sm(t, q + 0.5, q + 0.58))), sm(t, tGeld - 0.05, tGeld)) }); kasse.position.y = 0.875 + 0.05 * Math.max(0, stoss(t, tGeld, 0.6, 7));
    // Scheine, die an die Linse klatschen
    moth.forEach((d, i) => { const q = tGeld + 0.24 + i * 0.12, u = an(t, q, q + 0.16), a = new V([-0.25, 0.3, 0.0][i], [0.35, -0.1, -0.55][i], -1.05 - 1.6 * (1 - u)).applyMatrix4(cam.matrixWorld); d.g.position.copy(a); d.zeige({ sichtbar: t > q, dreh: [0.4, -0.5, 0.15][i] + 3 * (1 - u), gross: 3.2 + 0.4 * u }, cam, t); });
    f1.zeige(t, cam); o.zeige(t, cam);
  } };
}

// ---------------------------------------------------------------- 6: Sechs Taxis rollen auf den Rasen und werden umlackiert, Schild
export function s6(R, plan, S) {
  const o = autohof(R, { stimmung: 'nachmittag', schild: false }), P = o.punkte, cam = new Kamera(52);
  const sx = -8.6, sz = 8.2, F = [ROT, ...FARBEN], C = P.plaetze.map((_, i) => { const a = new Fahrzeug('taxi', { farbe2: F[i], schild: 'GRANNY ' + (i + 1), grob: i > 1, glasFront: 0.3, glasSeite: 0.35 }); o.scene.add(a.g); return a; });
  const gast = imWagen(C[0], LOOKS.fahrgastTaxi, 'beifahrer', { licht: 'tag' });
  const dale = new Figur(LOOKS.dale, { licht: 'tag' }); o.scene.add(dale.g);
  const kunde = new Figur(LOOKS.fahrgastTaxi, { licht: 'tag' }), kof = requisite('koffer', { art: 'roll', anhaenger: 'JFK', farbe: 0x2f6fd8 }); o.scene.add(kunde.g, kof); // wartet noch immer auf sein Taxi
  const tP = plan.an('painted') - 0.05, tPe = plan.an('hung') - 0.1, tH = plan.an('a sign'), t2 = plan.an('only drove'), tK = plan.an('church');
  const tR = tP - 0.12, xD = (t) => t < tPe ? mi(16.8, 0.6, an(t, tR, tPe)) : mi(0.6, sx - 0.2, an(t, tPe, tH - 0.06)); // Dale rennt an den Schnauzen entlang
  // Schild aus zwei Brettern: das zweite klappt erst beim zweiten Satz herunter
  const br = (z, H0) => { const g = new THREE.Group(), T = tafelDyn(2.3, H0, 1200, (c, W, H) => { c.fillStyle = '#e2b070'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c08a4c'; c.lineWidth = 4; for (let i = 0; i < 15; i++) { c.beginPath(); c.moveTo(0, 18 + i * 34); c.bezierCurveTo(W * 0.3, 8 + i * 36, W * 0.6, 34 + i * 33, W, 16 + i * 35); c.stroke(); } c.strokeStyle = '#8a4a20'; c.lineWidth = 18; c.strokeRect(15, 15, W - 30, H - 30); schrift(c, z[0], W / 2, H * 0.3, 208, '#5a2a14', W - 110); schrift(c, z[1], W / 2, H * 0.72, 208, '#5a2a14', W - 110); }, { leucht: 0.16 }); T.male(1); T.rotation.y = PI; T.position.z = -0.045; g.add(T, box(2.4, H0 + 0.1, 0.07, 0x9a5e30, [0, 0, 0])); return g; };
  const b1 = br(['ONE CAREFUL', 'GRANDMA.'], 0.9), b2 = br(['ONLY DROVE', 'TO CHURCH.'], 0.86), h2 = new THREE.Group(); b2.position.y = -0.52; h2.add(b2); o.scene.add(b1, h2); for (const s of [-1, 1]) h2.add(box(0.03, 0.2, 0.03, 0x2a2c34, [s * 0.95, 0, 0]));
  for (const s of [-1, 1]) o.scene.add(box(0.14, 2.9, 0.14, 0x8a5630, [sx + s * 1.36, 1.45, sz + 0.09])); o.scene.add(box(3.1, 0.15, 0.15, 0x9a6236, [sx, 2.84, sz + 0.09])); for (const s of [-1, 1]) o.scene.add(box(0.03, 0.24, 0.03, 0x2a2c34, [sx + s * 0.95, 2.7, sz + 0.04]));
  const R6 = F.map((f) => rolle('#' + new THREE.Color(f).getHexString()));
  const hs = schein(0.3); o.scene.add(hs); const gl = effekt.glanz({ ort: [sx + 0.28, 3.95, sz + 0.3], t0: tK, dauer: 0.5, groesse: 0.35 }); o.scene.add(gl.g);
  const st = C.map((_, i) => effekt.staub({ ort: [P.plaetze[i].p.x, 0.1, 12.6], t0: S.ab + 0.28 + 0.1 * (5 - i), groesse: 0.8, n: 8 })), klecks = effekt.splitter({ ort: (t) => [xD(t) - 0.5, 1.2, 7.9], t0: tP, n: 60, dauer: 0.8, v: [-1, 2, -1.4], groesse: 0.05, farben: ['#e2142a', '#2f6fd8', '#2fa35c', '#8a4fc4'] }); o.scene.add(...st.map((e) => e.g), klecks.g);
  P.briefkaesten[4].zeige(false); P.briefkaesten[4].pfosten && (P.briefkaesten[4].pfosten.visible = false); P.tonnen[4].zeige(false);
  const KX = sx + 0.12, KZ = sz - 0.42, tB = t2 + 0.07, stern = effekt.wirbel({ ort: [KX, 0.78, KZ - 0.12], t0: tB + 0.12, r: 0.4, groesse: 0.2, tempo: 1.1 }), bums = effekt.staub({ ort: [KX, 0.12, KZ - 0.2], t0: tB + 0.04, groesse: 0.7, n: 12 }); o.scene.add(stern.g, bums.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xD(t);
    C.forEach((a, i) => { const { p, r } = P.plaetze[i], q = S.ab - 0.12 + 0.1 * (5 - i), u = raus(t, q, q + 0.55), l = feder(t, q + 0.5, q + 1.0); a.g.position.set(p.x, p.y + 0.35 * Math.sin(PI * an(t, q + 0.1, q + 0.45)), mi(p.z - 9, p.z, u)); a.g.rotation.y = r; const tx = tR + ((16.8 - p.x) / 16.2) * (tPe - tR), n = sm(t, tx - 0.05, tx + 0.09); a.zeige({ strecke: -9 * (1 - u), neulack: n, dachschild: 1 - an(n, 0.5, 0.9), geist: 0.3, federn: -0.06 * (l > 0 ? 1 - l : 0), lenk: 0, fensterFR: i === 0 ? 1 : 0 }, t); });
    const schl = 0.5 * stoss(t, t2 + 0.1, 0.35, 8) + 0.25 * (stoss(t, tH, 0.2, 9) + stoss(t, tH + 0.28, 0.2, 9)), k0 = [sx + 1.4, 1.7, 3.5], z0 = [sx, 2.1, sz], uW = sm(t, tPe - 0.02, tH - 0.02);
    if (t < tR) cam.stelle([[S.ab - 0.1, [-1.9, 1.6, 4.8], [4.6, 1.4, 9.0], 54], [tR + 0.05, [-2.2, 1.55, 4.9], [4.0, 1.4, 8.7], 52]], t);
    else if (t < tH - 0.02) cam.stelle([[t, [mi(x - 1.7, k0[0], uW), mi(1.45, k0[1], uW), mi(3.7, k0[2], uW)], [mi(x + 0.55, z0[0], uW), mi(1.32, z0[1], uW), mi(8.0, z0[2], uW)], mi(54, 52, uW)]], t, { schlag: 0.12 * Math.abs(Math.sin((t - tR) * 19)) });
    else cam.stelle([[tH - 0.02, k0, z0, 52], [t2 - 0.1, [-7.9, 1.65, 3.5], [sx, 1.98, sz], 51], [t2 + 0.14, [-8.1, 1.6, 2.95], [sx, 1.92, sz], 54], [S.bis - 0.12, [-8.4, 1.6, 3.15], [sx, 1.9, sz], 53], [S.bis + 0.2, [-8.4, 1.3, 4.0], [sx, 0.7, sz], 49, 'rein']], t, { schlag: schl + 0.9 * stoss(t, tB, 0.35, 9) });
    gast.zeige({ gesicht: t > tPe - 0.3 ? 'staunt' : 'gleichgueltig', schaut: t > tPe - 0.35 ? dale.g : undefined, uhr: 'l' }, cam, t);
    const malt = t < tH - 0.08;
    if (t < tR) { const q = 0.5 + 0.5 * Math.sin((t - S.ab) * 15); dale.g.position.set(0.62, 0.05, 6.75); dale.zeige({ haltung: 'steht', richtung: 0.5, gesicht: 'freude', stoss: 0.12 * Math.sin(t * 15), hand: { l: { ziel: [-0.62 + 0.3 * q, 1.35 + 0.35 * q], form: 'faust' }, r: { ziel: [0.62 - 0.3 * q, 1.35 + 0.35 * q], form: 'faust' } }, haelt: { l: { was: 'leuchtstab', gross: 1.4 }, r: { was: 'leuchtstab', gross: 1.4 } } }, cam, t); }
    else if (malt) { dale.g.position.set(x, 0.05, 7.3); const wi = Math.sin(t * 26); dale.zeige({ haltung: 'rennt', nach: PI, laufphase: (17.2 - x) / 1.9 * 0.7, gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, hand: { r: { ziel: [-0.62, 1.5 + 0.22 * wi], form: 'faust', vor: true, winkel: -0.75 - 0.4 * wi } }, haelt: { r: R6[Math.max(0, Math.min(5, Math.round((x - 2.6) / 2.5)))] } }, cam, t); }
    else { // haengt das Schild auf: steht dahinter auf der Leiter, Kopf ueber dem Balken
      dale.g.position.set(sx - 0.15, 1.98, sz + 0.42); const hau = t < tH + 0.42 ? Math.abs(Math.sin((t - tH) * PI / 0.28)) : 0, fromm = t > tK - 0.08; dale.zeige({ haltung: 'steht', bodenschatten: false, gesicht: fromm ? { augen: 'zu', brauen: 'hoch', mund: 'laecheln' } : t > t2 ? 'freude' : 'frech', ...(t > tH + 0.5 && t < t2 - 0.12 ? { gier: 0.62 * Math.max(-1, Math.min(1, 2.4 * Math.sin((t - tH - 0.5) * 5.2))), blick: [Math.sin((t - tH - 0.5) * 5.2), 0.2] } : {}), kopfneig: fromm ? 0.16 : 0.05 * Math.sin(t * 5), hand: fromm ? { l: { ziel: [-0.06, 1.18], form: 'offen', zeig: 1.57 }, r: { ziel: [0.06, 1.18], form: 'offen', zeig: 1.57 } } : { l: [-0.42, 1.34], r: t < tH + 0.42 ? { ziel: [0.5, 1.42 + 0.42 * hau], form: 'faust' } : [0.48, 1.34] }, haelt: t < tH + 0.42 ? { r: { was: 'schlosserhammer', gross: 1.3, winkel: 0.9 - 1.4 * hau } } : null }, cam, t); }
    // Fahrgast: kommt mit Koffer, schaut auf die Uhr, liest das Schild, das zweite Brett rammt ihn in den Rasen
    { const da = t > tH, u = raus(t, tH - 0.15, tH + 0.75), x0 = sx - 2.3, xk = mi(x0, KX, u), geht = u < 0.97, s = an(t, tB, tB + 0.09), wipp = Math.abs(Math.sin((t - tH) * 9)), liest = t > t2 - 0.42;
      kunde.g.position.set(xk, 0.05 - 1.13 * s + 0.05 * stoss(t, tB + 0.09, 0.35, 5), KZ); kof.visible = kunde.g.visible = da;
      kunde.zeige(geht ? { haltung: 'geht', richtung: -0.75, laufphase: (xk - x0) / 0.96, gesicht: 'genervt', hand: { r: { ziel: [0.4, 0.72], form: 'faust' }, l: [-0.36, 0.95] } }
        : s > 0 ? { haltung: 'steht', richtung: 0, bodenschatten: false, gesicht: { augen: 'tot', brauen: 'keine', mund: 'wellig' }, kopfneig: 0.14 * Math.sin((t - tB) * 8), stoss: 0.8 * stoss(t, tB + 0.05, 0.35, 6), stauch: -0.4 * stoss(t, tB + 0.05, 0.3, 4) }
        : { haltung: 'steht', richtung: liest ? 0.1 : -0.25, uhr: 'l', gesicht: liest ? { augen: 'weit', brauen: 'hoch', mund: 'klein' } : { augen: 'halb', brauen: 'streng', mund: 'klein' }, blick: liest ? [0, -1] : [-0.7, 0.8], nick: liest ? -0.25 : 0.1, hand: { l: { ziel: liest ? [-0.42, 0.85] : [-0.42, 1.16 + 0.02 * wipp], form: 'faust', vor: true }, r: liest ? { ziel: [0.4, 0.8], form: 'faust' } : { ziel: [-0.12, 1.12 + 0.05 * wipp], form: 'finger', zeig: 3.0, vor: true } } }, cam, t);
      kof.position.set(xk - (geht ? 0.42 : 0.5), 0.05 + 0.12 * Math.max(0, stoss(t, tB + 0.05, 0.4, 5)), KZ - 0.05); kof.rotation.set(0, PI + 0.4, geht ? -0.25 : 0); stern.zeige(t, cam); bums.zeige(t, cam); }
    b1.position.set(sx, 2.16, sz); b1.rotation.set(0.05 * Math.sin(t * 2.1), 0, t < tH ? 0.32 : 0.32 * (1 - feder(t, tH, tH + 0.7))); b1.visible = b1.visible;
    const kl = feder(t, t2 - 0.06, t2 + 0.55); h2.visible = t > t2 - 0.08; h2.position.set(sx, 1.67, sz); h2.rotation.x = -2.6 * (1 - kl) + 0.04 * Math.sin(t * 2.3);
    hs.visible = t > tK - 0.05; const hp = dale.kopfpunkt ? dale.kopfpunkt() : new V(sx, 3.1, sz); hs.position.set(hp.x + 0.05, hp.y + 0.46 + 0.02 * Math.sin(t * 5), hp.z); hs.scale.setScalar(feder(t, tK - 0.05, tK + 0.4));
    for (const e of [...st, klecks, gl]) e.zeige(t, cam); P.wimpel && 0; o.zeige(t, cam);
  } };
}

// ---------------------------------------------------------------- 7 und 8: Abendkundschaft, dann die gemietete Oma
export function s78(R, plan, S) {
  const o = autohof(R, { stimmung: 'sonnenuntergang', schild: false }), P = o.punkte, cam = new Kamera(48);
  const F = [FARBEN[0], FARBEN[1], ROT, FARBEN[2], FARBEN[3], FARBEN[4]], C = P.plaetze.map((_, i) => { const a = new Fahrzeug('taxi', { farbe2: F[i], schild: 'GRANNY ' + (i + 1), grob: i > 2, glasFront: 0.4, glasSeite: 0.4 }); a.g.position.copy(P.plaetze[i].p); a.g.rotation.y = P.plaetze[i].r; o.scene.add(a.g); return a; });
  const fig = (l) => { const f = new Figur(l, { licht: 'abend' }); o.scene.add(f.g); return f; };
  const dale = fig(LOOKS.dale), schw = fig(LOOKS.krankenschwester), vater = fig(LOOKS.vater), tr = fig(LOOKS.reifentreter), tr2 = fig(LOOKS.passant4), oma = fig(LOOKS.mietoma), ich = new IchHaende({ licht: 'abend', dick: 0.075 }); o.scene.add(ich.g);
  const key = new Ding({ was: 'schluessel' }, { schatten: false }); o.scene.add(key.g);
  const w = (s, n) => plan.an(s, n), tN = w('nurses'), tV = w('new dads'), tM = w('and men'), tK = w('kick'), tNo = w('nod'), t8 = w('He even rents') - 2 / 30, tKu = w('kiss'), tI = w('so you') - 0.03, tO = w('guilty'), tAuf = w('open');
  // Radkappe springt ab und rollt davon
  const kappe = new THREE.Group(); kappe.add(zyl(0.2, 0.2, 0.03, 0xdfe5ee, [0, 0, 0], { r: [PI / 2, 0, 0], n: 32 }), zyl(0.07, 0.07, 0.05, 0x8d94a4, [0, 0, 0], { r: [PI / 2, 0, 0] })); for (let i = 0; i < 6; i++) kappe.add(box(0.05, 0.02, 0.04, 0x4b5060, [Math.cos(i * 1.047) * 0.13, Math.sin(i * 1.047) * 0.13, 0], { r: [0, 0, i * 1.047] })); o.scene.add(kappe);
  const kx = 1.6, kz = 9.2, zisch = effekt.rauch({ ort: [kx - 0.1, 0.3, kz], art: 'weiss', t0: tK + 0.1, groesse: 0.35, hoehe: 0.9, dichte: 0.7 }), qualm = effekt.rauch({ ort: [2.6, 0.85, 8.7], art: 'grau', t0: tI + 0.2, groesse: 0.6, hoehe: 2.2, dichte: 0.6 }); o.scene.add(zisch.g, qualm.g);
  const herz = [0, 1, 2, 3].map((i) => { const m = new Ding({ zeichne: 0, was: 'geldschein' }, { schatten: false }); return m; });
  // Lippenstift auf der Haube
  const kuss = tafelDyn(0.34, 0.24, 256, (c, W, H) => { c.fillStyle = '#ff2a62'; c.beginPath(); c.moveTo(12, H * 0.48); c.quadraticCurveTo(W * 0.3, -14, W * 0.5, H * 0.2); c.quadraticCurveTo(W * 0.7, -14, W - 12, H * 0.48); c.quadraticCurveTo(W * 0.5, H * 1.25, 12, H * 0.48); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.ellipse(W / 2, H * 0.47, W * 0.3, 9, 0, 0, 7); c.fill(); }, { klar: true, leucht: 0.5 }); kuss.male(1);
  const tKs = tKu - 0.4, L0 = (x, y, z) => { C[0].g.updateMatrixWorld(true); return C[0].g.localToWorld(new V(x, y, z)); }, l0 = (...p) => L0(...p).toArray(); // Schnitt auf die Haube, von der Seite
  const hb = C[0].punkt('haube'); kuss.rotation.set(-PI / 2 + 0.1, 0, PI / 2); hb.add(kuss); { C[0].g.updateMatrixWorld(true); const q = blechpunkt(C[0], 1.72, -0.42); hb.updateWorldMatrix(true, false); kuss.position.copy(hb.worldToLocal(q.clone())).y += 0.012; }
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const t7 = t < t8, pov = t >= tI;
    C.forEach((a, i) => a.zeige({ ...LACK, geist: 0.3, platt: t7 && i === 0 ? { vorderradL: sm(t, tK + 0.1, tK + 0.7) } : {}, federn: i === 0 ? (t7 ? 0.05 * stoss(t, tK, 0.4, 5) : 0.03 * stoss(t, tKu + 0.1, 0.4, 4)) : 0, motorhaube: 0, licht: 0 }, t));
    if (t7) cam.stelle((t < tM - 0.03 ? [[S.ab, [7.9, 1.55, 3.7], [7.75, 1.45, 8.2], 48], [tN + 0.35, [7.8, 1.55, 3.95], [7.7, 1.45, 8.2], 47], [tV, [5.2, 1.5, 3.9], [5.15, 1.42, 8.2], 47, 'sanft'], [tM, [5.05, 1.5, 4.1], [5.1, 1.42, 8.2], 46]] : [[tM, [-3.0, 1.3, 8.9], [1.2, 1.08, 9.22], 52], [tK + 0.1, [-2.75, 1.25, 8.95], [1.2, 1.04, 9.22], 50], [t8 + 0.1, [-2.62, 1.3, 9.0], [1.2, 1.08, 9.22], 50]]), t, { schlag: 0.3 * stoss(t, tK, 0.3, 8) });
    else if (t < tKs) cam.stelle([[t8, [-0.95, 1.4, 4.9], [2.0, 1.32, 7.75], 50], [tKs, [-0.7, 1.38, 5.1], [2.0, 1.3, 7.8], 47]], t);
    else if (!pov) cam.stelle([[tKs, l0(2.35, 1.6, -3.0), l0(2.2, 1.12, -0.4), 45], [tKu, l0(2.2, 1.56, -2.75), l0(2.02, 1.08, -0.4), 43], [tKu + 0.5, l0(2.2, 1.56, -2.7), l0(2.04, 1.1, -0.4), 43], [tI, l0(2.25, 1.58, -2.72), l0(2.08, 1.14, -0.4), 43]], t, { schlag: 0.3 * stoss(t, tKu, 0.3, 9) });
    else cam.stelle([[tI, [2.55, 1.62, 5.7], [2.6, 1.05, 8.6], 52], [tO - 0.1, [2.55, 1.6, 6.1], [2.6, 1.1, 8.6], 52], [tO + 0.15, [2.5, 1.6, 5.7], [2.42, 1.1, 8.6], 54, 'raus'], [tAuf + 0.1, [2.5, 1.6, 5.65], [2.42, 1.08, 8.6], 53], [S.bis - 0.12, [2.52, 1.58, 5.75], [2.44, 1.1, 8.6], 51], [S.bis + 0.15, [2.7, 1.5, 6.2], [2.72, 1.4, 8.6], 26, 'rein']], t);
    // --- Schwester
    const uS = t > tN + 0.05; schw.g.position.set(8.25, 0.05, 7.7); schw.zeige({ sichtbar: t7 && t < tM - 0.03, haltung: 'steht', richtung: -0.35, gesicht: 'schlaeft', dreh: 0.13 + 0.05 * Math.sin(t * 2.4), kopfneig: 0.25 + 0.06 * Math.sin(t * 2.4), hand: { r: [0.34, 0.72], l: { ziel: [-0.42, uS ? 1.12 : 0.9], form: uS ? 'faust' : 'offen' } }, haelt: uS ? { l: { was: 'schluessel', gross: 1.4 } } : null, sprechen: 0.2 + 0.2 * Math.sin(t * 2.4) }, cam, t);
    // --- Vater mit Babys
    vater.g.position.set(5.6, 0.05, 7.75); vater.zeige({ sichtbar: t7 && t < tM - 0.03, haltung: 'steht', richtung: -0.4, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'laecheln' }, augenringe: 1, versatz: [0, 0.03 * huepf(t, 3)], hand: { l: { ziel: [-0.5 + 0.03 * Math.sin(t * 22), 1.0 + 0.03 * Math.cos(t * 17)], form: 'faust' } }, haelt: { l: { was: 'schnuller', gross: 1.8, winkel: -2.0 } } }, cam, t);
    // --- Reifentreter und Kollege nicken
    const nick = t > tNo - 0.06 ? Math.max(0, Math.sin((t - tNo + 0.06) * 16)) * Math.exp(-(t - tNo) * 2.2) : 0, tret = sm(t, tK - 0.28, tK - 0.1) * (1 - sm(t, tK + 0.12, tK + 0.35)), zu = sm(t, tK - 0.08, tK);
    const M7 = t7 && t >= tM - 0.03; tr.g.position.set(0.75, 0.05, 8.5); tr.zeige({ sichtbar: M7, haltung: 'steht', richtung: 0.5, gesicht: t < tK + 0.2 ? { augen: 'halb', brauen: 'streng', mund: 'zu' } : 'zufrieden', arme: 'daumenguertel', neigung: -0.12 * tret, fuss: tret > 0.02 ? { r: [mi(-0.15, 0.62, zu) * tret, 0.4 * tret] } : {}, nick: 0.45 * nick, kopfversatz: [0, -0.07 * nick], hut: { art: 'kappe', farbe: '#2a6fd0' } }, cam, t);
    tr2.g.position.set(2.2, 0.05, 11.4); tr2.zeige({ sichtbar: M7, haltung: 'verschraenkt', richtung: -0.35, gesicht: 'zufrieden', nick: 0.45 * nick, kopfversatz: [0, -0.07 * nick], bart: 'schnauzer' }, cam, t);
    const k = t - tK - 0.03, kr = Math.max(0, k); kappe.visible = t7 && k > 0; kappe.position.set(kx - 0.2 - 1.6 * kr, 0.25 + 0.6 * Math.abs(Math.sin(kr * 6)) * Math.exp(-kr * 3), kz + 0.25 * kr); kappe.rotation.set(0, PI / 2 - 0.5, kr * 14);
    // --- Dale gleitet mit der Kamera von Wagen zu Wagen
    let D = {}, dx = 0, dz = 7.85; if (t < tV - 0.28) { dx = 7.2; D = { haltung: 'steht', richtung: -0.5, gesicht: 'frech', hand: { l: { ziel: t < tN + 0.05 ? [-mi(0.35, 0.6, sm(t, tN - 0.25, tN)), 1.12] : [-0.45, 0.95], form: 'faust' }, r: [0.34, 0.78] }, haelt: t < tN + 0.05 ? { l: { was: 'schluessel', gross: 1.4 } } : null }; }
    else if (t < tM - 0.03) { const u = sm(t, tV - 0.28, tV); dx = mi(7.2, 4.6, u); D = u < 1 ? { haltung: 'rennt', richtung: 1, laufphase: -dx / 1.2, gesicht: 'frech' } : { haltung: 'haeltvor', richtung: -0.45, gesicht: 'freude', hand: { l: { ziel: [-0.4, 1.0], form: 'schale' }, r: [0.3, 0.9] }, haelt: { l: { was: 'klemmbrett', gross: 1.25, text: 'SOLD' } } }; }
    else if (t7) { dx = 0.75; dz = 9.98; D = { haltung: 'steht', richtung: -0.4, tiefe: 0, gesicht: t > tNo ? 'zufrieden' : t > tK ? 'ertappt' : 'freude', schweiss: t > tK ? 1 : 0, nick: 0.45 * nick, kopfversatz: [0, -0.07 * nick] }; }
    else if (!pov) { const zahl = t < tKs, q = L0(1.12, 0, 1.5); dx = zahl ? 2.75 : q.x; dz = zahl ? 7.42 : q.z; D = { haltung: zahl ? 'steht' : 'dirigiert', richtung: 0.5, gesicht: 'frech', hand: zahl ? { r: { ziel: [0.55, 0.98], form: 'faust' }, l: [-0.34, 0.8] } : { r: { ziel: [0.62 + 0.08 * Math.sin(t * 11), 1.62 + 0.14 * Math.cos(t * 11)], form: 'finger', zeig: 0.7 }, l: [-0.34, 0.8] }, haelt: zahl ? { r: 'geldbuendel' } : null }; }
    else { dx = 1.74; dz = 8.3; D = { haltung: 'steht', richtung: 0.4, gesicht: 'nervoes', schweiss: 1, hand: { r: { ziel: [0.62 + 0.2 * Math.sin(t * 19), 1.5], form: 'faust' }, l: [-0.35, 0.9] }, haelt: { r: 'taschentuch' } }; }
    dale.g.position.set(dx, 0.05, dz); dale.zeige(D, cam, t);
    // --- Oma: Taxameter-Handtasche, kuesst die Haube, dann riesig ins Bild
    const ku = sm(t, tKu - 0.3, tKu) , zur = sm(t, tKu + 0.42, tKu + 0.7), her = raus(t, tO - 0.12, tO + 0.16);
    oma.g.visible = !t7;
    const haelt3 = { l: { was: 'handtasche', text: t < tKu - 0.55 ? '$3.00' : '$' + (3 + Math.min(97, Math.floor((t - tKu + 0.55) * 40))) + '.00', gross: 1.15 } };
    if (!pov && t < tKs) { oma.g.position.set(1.5, 0.05, 7.35); oma.zeige({ haltung: 'steht', richtung: 0.6, gesicht: t < tKs - 0.2 ? 'gleichgueltig' : { augen: 'gross', brauen: 'traurig', mund: 'laecheln' }, hand: { l: { ziel: [-0.4, 0.8], form: 'faust' }, r: { ziel: [0.42, 0.98], form: 'schale' } }, haelt: haelt3 }, cam, t); }
    else if (!pov) { // Lippen auf dem Blech: Standort so rechnen, dass der Mund die Haube trifft
      const kq = kuss.getWorldPosition(new V()), sm8 = Math.sin(an(t, tKu, tKu + 0.42) * 26) * 0.012 * (1 - zur), q = L0(2.62, 0, -0.45); oma.g.position.set(q.x, 0.05, q.z);
      const P8 = { haltung: 'steht', richtung: 0.85, neigung: mi(0.5, 0.74, ku) - 0.2 * zur, kopfneig: mi(0.0, 0.12, ku) * (1 - zur), gesicht: zur < 0.5 ? { augen: 'zu', brauen: 'hoch', mund: 'o' } : { augen: 'gross', brauen: 'traurig', mund: 'laecheln' }, schaut: zur > 0.4 ? cam : undefined, traenen: zur, hand: { l: { ziel: [-0.62, 0.75], form: 'faust' }, r: { ziel: [mi(0.3, 0.1, zur), 0.62], form: 'faust', vor: false } }, haelt: haelt3 };
      oma.zeige(P8, cam, t); if (zur < 1) { const kp = oma.kopfpunkt(), ziel = kq.clone().add(new V(0, 0.19 + 0.25 * (1 - ku) + sm8, 0)).add(L0(0.12 + 0.3 * (1 - ku), 0, 0).sub(L0(0, 0, 0))), d = ziel.sub(kp).multiplyScalar(1 - zur); oma.g.position.add(new V(d.x, Math.min(0.1, d.y), d.z)); oma.zeige(P8, cam, t); } }
    else { oma.g.position.set(2.62, mi(-1.5, -0.02, her), 7.35); oma.zeige({ haltung: 'steht', richtung: 0, gesicht: { augen: 'gross', brauen: 'traurig', mund: 'traurig' }, traenen: 1, kopfneig: 0.08 * Math.sin(t * 7), sprechen: 0.25 + 0.25 * Math.sin(t * 13), arme: 'betet', haelt: null, bodenschatten: false, blinzeln: false }, cam, t); oma.g.visible = her > 0; }
    kuss.visible = t > tKu + 0.35;
    key.zeige({ sichtbar: false }, cam, t);
    // --- Ich-Haende: wollen die Haube oeffnen, zucken zurueck, taetscheln
    if (pov) { const vor = raus(t, tI + 0.05, tI + 0.4), weg = raus(t, tO - 0.05, tO + 0.15), pat = t > tAuf ? 0.05 * Math.abs(Math.sin((t - tAuf) * 14)) : 0; const Y = mi(mi(-1.3, -0.3, vor), -0.62, weg) + pat; ich.zeige({ l: { ziel: [mi(-0.42, -0.72, weg), Y], form: 'offen', von: [-0.7, -1.4] }, r: { ziel: [mi(0.42, 0.72, weg), Y + (weg ? pat : 0)], form: 'offen', von: [0.7, -1.4] } }, cam, t); } ich.g.visible = pov;
    for (const e of [zisch, qualm]) e.zeige(t, cam); qualm.g.visible = pov; o.zeige(t, cam);
  } };
}
