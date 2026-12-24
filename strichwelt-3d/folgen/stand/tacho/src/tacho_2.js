// Einstellungen 5 bis 8: Klapptisch und Rechnung, sechs Taxis umlackieren, Kundschaft, Miet-Oma
import { V, PI, an, sm, raus, rein, feder, mi, huepf, THREE, mat, glow, mesh, taxi, LACK, ROT, FARBEN, motor, Figur, LOOKS, variante, Fahrzeug, tafelDyn, schrift, motorbild, schein, box, zyl, newId } from './tacho_hilfe.js';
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
    cam.stelle([[S.ab - 0.2, [X + 0.95, 1.55, 7.2], [X + 0.32, 1.62, Z], 47], [tT[1], [X + 0.7, 1.55, 7.55], [X + 0.3, 1.62, Z], 46], [tFoto - 0.05, [X + 0.5, 1.55, 7.8], [X + 0.28, 1.6, Z], 45], [tFoto + 0.35, [X + 0.28, 1.62, 9.35], [X + 0.12, 1.62, Z], 43], [tGeld - 0.1, [X + 0.24, 1.62, 9.5], [X + 0.1, 1.62, Z], 43], [tGeld + 0.3, [X + 0.3, 1.2, 8.0], [X + 0.1, 2.0, Z], 50, 'raus'], [S.bis + 0.2, [X + 0.3, 1.2, 8.1], [X + 0.1, 3.4, Z], 54, 'rein']], t, { schlag: 0.35 * (stoss(t, tT[0], 0.3, 8) + stoss(t, tT[1], 0.3, 8) + stoss(t, tT[2], 0.3, 8)) + 0.7 * stoss(t, tGeld, 0.6, 9) });
    const n = tT.filter((q) => t >= q - 0.03).length, letzt = tT[n - 1] ?? 0, uz = an(t, letzt, letzt + 0.14); T.male(n + '|' + uz.toFixed(2), n, uz);
    // Dale taucht unter und kommt mit neuem Hut hoch
    let ab = 0, h = 0; for (const [i, q] of [[1, tT[1]], [2, tT[2]]]) { ab = Math.max(ab, t < q - 0.16 ? sm(t, q - 0.3, q - 0.18) : 1 - raus(t, q - 0.14, q + 0.04)); if (t > q - 0.17) h = i; }
    const greif = (q) => Math.max(0, 1 - Math.abs(t - q - 0.24) / 0.2), g = Math.max(...tT.map(greif)), nimmt = tT.some((q) => t > q + 0.2 && t < q + 0.55);
    dale.g.position.set(X - 0.12, 0.05, Z + 0.62); const mitte = [0.42 - 0.02, 1.2];
    dale.zeige({ haltung: 'steht', richtung: foto ? 0 : -0.5, hut: HUT[h], gesicht: t > tGeld ? { augen: 'dollar', brauen: 'hoch', mund: 'grinsen' } : foto ? 'streng' : h === 2 ? 'streng' : h === 1 ? 'unschuld' : 'frech', versatz: [0, -1.35 * ab + 0.05 * stoss(t, letzt, 0.3, 5)], stoss: 0.5 * stoss(t, letzt, 0.35, 5),
      hand: foto && t < tGeld ? { l: { ziel: [-0.1 - 0.0 * uF, mi(0.9, 1.0, uF)], form: 'faust', vor: true }, r: { ziel: [0.36, 0.98], form: 'daumen' } } : t >= tGeld ? { l: [-0.6, 1.75], r: [0.6, 1.75] } : { l: { ziel: [-0.42 - 0.3 * g, 1.05 + 0.08 * g], form: g > 0.3 ? 'offen' : 'faust' }, r: [0.34, 0.95] },
      haelt: foto && t < tGeld ? { l: { was: 'foto', gross: 1.75, breit: 38, hoch: 34, bild: motorbild, winkel: -0.05 + 0.04 * Math.sin(t * 9) } } : nimmt ? { l: 'geldbuendel' } : null }, cam, t);
    // Kaeuferin zahlt dreimal, wird immer kleiner
    frau.g.position.set(X + 1.0, 0.05, Z + 0.1); const pl = n === 0 ? 0 : n; const leer = t > tT[2] + 0.5;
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
  const F = [ROT, ...FARBEN], C = P.plaetze.map((_, i) => { const a = new Fahrzeug('taxi', { farbe2: F[i], schild: 'GRANNY ' + (i + 1), grob: i > 1, glasFront: 0.3, glasSeite: 0.35 }); o.scene.add(a.g); return a; });
  const gast = imWagen(C[0], LOOKS.fahrgastTaxi, 'beifahrer', { licht: 'tag' });
  const dale = new Figur(LOOKS.dale, { licht: 'tag' }); o.scene.add(dale.g);
  const tP = plan.an('painted') - 0.05, tPe = plan.an('hung') - 0.1, tH = plan.an('a sign'), t2 = plan.an('only drove'), tK = plan.an('church');
  const xD = (t) => mi(17.2, 1.0, an(t, tP - 0.35, tPe)); // Dale rennt an den Schnauzen entlang
  // Schild aus zwei Brettern: das zweite klappt erst beim zweiten Satz herunter
  const sx = -8.6, sz = 8.2, br = (s, w) => { const g = new THREE.Group(), T = tafelDyn(w, 0.62, 1500, (c, W, H) => { c.fillStyle = '#e2b070'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c08a4c'; c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 18 + i * 34); c.bezierCurveTo(W * 0.3, 8 + i * 36, W * 0.6, 34 + i * 33, W, 16 + i * 35); c.stroke(); } c.strokeStyle = '#8a4a20'; c.lineWidth = 16; c.strokeRect(14, 14, W - 28, H - 28); schrift(c, s, W / 2, H * 0.53, 178, '#5a2a14', W - 90); }, { leucht: 0.14 }); T.male(1); T.rotation.y = PI; T.position.z = -0.045; g.add(T, box(w + 0.1, 0.72, 0.07, 0x9a5e30, [0, 0, 0])); return g; };
  const b1 = br('ONE CAREFUL GRANDMA.', 3.0), b2 = br('ONLY DROVE TO CHURCH.', 3.0), h2 = new THREE.Group(); b2.position.y = -0.42; h2.add(b2); o.scene.add(b1, h2); for (const s of [-1, 1]) h2.add(box(0.03, 0.16, 0.03, 0x2a2c34, [s * 1.2, 0, 0]));
  for (const s of [-1, 1]) o.scene.add(box(0.14, 3.0, 0.14, 0x8a5630, [sx + s * 1.72, 1.5, sz + 0.09])); o.scene.add(box(3.9, 0.15, 0.15, 0x9a6236, [sx, 2.98, sz + 0.09])); for (const s of [-1, 1]) o.scene.add(box(0.03, 0.4, 0.03, 0x2a2c34, [sx + s * 1.2, 2.82, sz + 0.04]));
  const hs = schein(0.3); o.scene.add(hs); const gl = effekt.glanz({ ort: [sx + 0.28, 3.95, sz + 0.3], t0: tK, dauer: 0.5, groesse: 0.7 }); o.scene.add(gl.g);
  const st = C.map((_, i) => effekt.staub({ ort: [P.plaetze[i].p.x, 0.1, 12.6], t0: S.ab + 0.28 + 0.1 * (5 - i), groesse: 0.8, n: 8 })), klecks = effekt.splitter({ ort: (t) => [xD(t) - 0.5, 1.2, 7.9], t0: tP, n: 60, dauer: 0.8, v: [-1, 2, -1.4], groesse: 0.05, farben: ['#e2142a', '#2f6fd8', '#2fa35c', '#8a4fc4'] }); o.scene.add(...st.map((e) => e.g), klecks.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xD(t);
    C.forEach((a, i) => { const { p, r } = P.plaetze[i], q = S.ab - 0.12 + 0.1 * (5 - i), u = raus(t, q, q + 0.55), l = feder(t, q + 0.5, q + 1.0); a.g.position.set(p.x, p.y + 0.35 * Math.sin(PI * an(t, q + 0.1, q + 0.45)), mi(p.z - 9, p.z, u)); a.g.rotation.y = r; const n = sm(t, tP - 0.35 + ((17.2 - p.x - 0.9) / 16.2) * (tPe - tP + 0.35), tP - 0.35 + ((17.2 - p.x + 1.3) / 16.2) * (tPe - tP + 0.35)); a.zeige({ strecke: -9 * (1 - u), neulack: n, dachschild: 1 - an(n, 0.5, 0.9), geist: 0.3, federn: -0.06 * (l > 0 ? 1 - l : 0), lenk: 0, fensterFR: i === 0 ? 1 : 0 }, t); });
    cam.stelle([[S.ab, [-1.2, 2.3, 1.4], [9.5, 0.9, 11], 54], [tP + 0.2, [-1.6, 1.8, 2.6], [6.0, 1.3, 10], 52], [tPe - 0.15, [-2.6, 1.7, 3.0], [1.6, 1.4, 9.4], 52], [tH - 0.02, [-6.6, 1.8, 0.6], [sx, 2.2, sz], 50, 'sanft'], [t2 - 0.1, [-7.6, 1.75, 0.95], [sx, 2.32, sz], 48], [t2 + 0.3, [-8.0, 1.7, 0.6], [sx, 2.12, sz], 48], [S.bis - 0.12, [-8.3, 1.65, 1.0], [sx, 2.12, sz], 47], [S.bis + 0.2, [-8.4, 1.3, 2.0], [sx, 0.9, sz], 47, 'rein']], t, { schlag: 0.5 * stoss(t, t2 + 0.1, 0.35, 8) + 0.25 * (stoss(t, tH, 0.2, 9) + stoss(t, tH + 0.28, 0.2, 9)) });
    gast.zeige({ gesicht: t > tPe - 0.3 ? 'staunt' : 'gleichgueltig', schaut: t > tPe - 0.35 ? dale.g : undefined, uhr: 'l' }, cam, t);
    const malt = t < tPe + 0.05;
    if (malt) { dale.g.position.set(x, 0.05, 7.5); dale.zeige({ haltung: 'rennt', nach: PI, laufphase: (17.2 - x) / 1.9 * 0.7, gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, hand: { r: { ziel: [0.62, 1.55 + 0.25 * Math.sin(t * 26)], form: 'faust', vor: true } }, haelt: { r: { was: 'farbrolle', gross: 2.6, winkel: 0.7 + 0.5 * Math.sin(t * 26), farbe: '#' + new THREE.Color(F[Math.max(0, Math.min(5, Math.round((x - 2.6) / 2.5)))]).getHexString() } } }, cam, t); }
    else { // haengt das Schild auf: steht dahinter auf der Leiter, Kopf ueber dem Balken
      dale.g.position.set(sx - 0.2, 1.62, sz + 0.5); const hau = t < tH + 0.42 ? Math.abs(Math.sin((t - tH) * PI / 0.28)) : 0, fromm = t > tK - 0.08; dale.zeige({ haltung: 'steht', bodenschatten: false, gesicht: fromm ? { augen: 'zu', brauen: 'hoch', mund: 'laecheln' } : t > t2 ? 'freude' : 'frech', kopfneig: fromm ? 0.16 : 0.05 * Math.sin(t * 5), hand: fromm ? { l: { ziel: [-0.05, 1.3], form: 'offen', zeig: 1.57 }, r: { ziel: [0.05, 1.3], form: 'offen', zeig: 1.57 } } : { l: [-0.42, 1.34], r: t < tH + 0.42 ? { ziel: [0.5, 1.42 + 0.42 * hau], form: 'faust' } : [0.48, 1.34] }, haelt: t < tH + 0.42 ? { r: { was: 'schlosserhammer', gross: 1.3, winkel: 0.9 - 1.4 * hau } } : null }, cam, t); }
    b1.position.set(sx, 2.3, sz); b1.rotation.set(0.05 * Math.sin(t * 2.1), 0, t < tH ? 0.32 : 0.32 * (1 - feder(t, tH, tH + 0.7))); b1.visible = b1.visible;
    const kl = feder(t, t2 - 0.06, t2 + 0.55); h2.visible = t > t2 - 0.08; h2.position.set(sx, 1.92, sz); h2.rotation.x = -2.6 * (1 - kl) + 0.04 * Math.sin(t * 2.3);
    hs.visible = t > tK - 0.05; const hp = dale.kopfpunkt ? dale.kopfpunkt() : new V(sx, 3.1, sz); hs.position.set(hp.x + 0.05, hp.y + 0.46 + 0.02 * Math.sin(t * 5), hp.z); hs.scale.setScalar(feder(t, tK - 0.05, tK + 0.4));
    for (const e of [...st, klecks, gl]) e.zeige(t, cam); P.wimpel && 0; o.zeige(t, cam);
  } };
}
