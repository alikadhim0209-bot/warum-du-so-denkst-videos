// Einstellungen 5 bis 8: Klapptisch und Rechnung, sechs Taxis umlackieren, Kundschaft, Miet-Oma
import { V, PI, an, sm, raus, rein, feder, mi, huepf, THREE, mat, glow, mesh, taxi, LACK, ROT, FARBEN, motor, Figur, LOOKS, variante, Fahrzeug, tafelDyn, schrift, motorbild, schein, rolle, box, zyl, newId } from './tacho_hilfe.js';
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
  const sx = -8.6, sz = 8.2, F = [ROT, ...FARBEN], C = P.plaetze.map((_, i) => { const a = new Fahrzeug('taxi', { farbe2: F[i], schild: 'GRANNY ' + (i + 1), grob: i > 1, glasFront: 0.3, glasSeite: 0.35 }); o.scene.add(a.g); return a; });
  const gast = imWagen(C[0], LOOKS.fahrgastTaxi, 'beifahrer', { licht: 'tag' });
  const dale = new Figur(LOOKS.dale, { licht: 'tag' }); o.scene.add(dale.g);
  const tP = plan.an('painted') - 0.05, tPe = plan.an('hung') - 0.1, tH = plan.an('a sign'), t2 = plan.an('only drove'), tK = plan.an('church');
  const xD = (t) => t < tPe ? mi(17.2, 1.0, an(t, tP - 0.35, tPe)) : mi(1.0, sx - 0.2, an(t, tPe, tH - 0.06)); // Dale rennt an den Schnauzen entlang
  // Schild aus zwei Brettern: das zweite klappt erst beim zweiten Satz herunter
  const br = (z, H0) => { const g = new THREE.Group(), T = tafelDyn(2.3, H0, 1200, (c, W, H) => { c.fillStyle = '#e2b070'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c08a4c'; c.lineWidth = 4; for (let i = 0; i < 15; i++) { c.beginPath(); c.moveTo(0, 18 + i * 34); c.bezierCurveTo(W * 0.3, 8 + i * 36, W * 0.6, 34 + i * 33, W, 16 + i * 35); c.stroke(); } c.strokeStyle = '#8a4a20'; c.lineWidth = 18; c.strokeRect(15, 15, W - 30, H - 30); schrift(c, z[0], W / 2, H * 0.3, 208, '#5a2a14', W - 110); schrift(c, z[1], W / 2, H * 0.72, 208, '#5a2a14', W - 110); }, { leucht: 0.16 }); T.male(1); T.rotation.y = PI; T.position.z = -0.045; g.add(T, box(2.4, H0 + 0.1, 0.07, 0x9a5e30, [0, 0, 0])); return g; };
  const b1 = br(['ONE CAREFUL', 'GRANDMA.'], 0.9), b2 = br(['ONLY DROVE', 'TO CHURCH.'], 0.86), h2 = new THREE.Group(); b2.position.y = -0.52; h2.add(b2); o.scene.add(b1, h2); for (const s of [-1, 1]) h2.add(box(0.03, 0.2, 0.03, 0x2a2c34, [s * 0.95, 0, 0]));
  for (const s of [-1, 1]) o.scene.add(box(0.14, 2.9, 0.14, 0x8a5630, [sx + s * 1.36, 1.45, sz + 0.09])); o.scene.add(box(3.1, 0.15, 0.15, 0x9a6236, [sx, 2.84, sz + 0.09])); for (const s of [-1, 1]) o.scene.add(box(0.03, 0.24, 0.03, 0x2a2c34, [sx + s * 0.95, 2.7, sz + 0.04]));
  const R6 = F.map((f) => rolle('#' + new THREE.Color(f).getHexString()));
  const hs = schein(0.3); o.scene.add(hs); const gl = effekt.glanz({ ort: [sx + 0.28, 3.95, sz + 0.3], t0: tK, dauer: 0.5, groesse: 0.35 }); o.scene.add(gl.g);
  const st = C.map((_, i) => effekt.staub({ ort: [P.plaetze[i].p.x, 0.1, 12.6], t0: S.ab + 0.28 + 0.1 * (5 - i), groesse: 0.8, n: 8 })), klecks = effekt.splitter({ ort: (t) => [xD(t) - 0.5, 1.2, 7.9], t0: tP, n: 60, dauer: 0.8, v: [-1, 2, -1.4], groesse: 0.05, farben: ['#e2142a', '#2f6fd8', '#2fa35c', '#8a4fc4'] }); o.scene.add(...st.map((e) => e.g), klecks.g);
  P.briefkaesten[4].zeige(false); P.briefkaesten[4].pfosten && (P.briefkaesten[4].pfosten.visible = false); P.tonnen[4].zeige(false);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xD(t);
    C.forEach((a, i) => { const { p, r } = P.plaetze[i], q = S.ab - 0.12 + 0.1 * (5 - i), u = raus(t, q, q + 0.55), l = feder(t, q + 0.5, q + 1.0); a.g.position.set(p.x, p.y + 0.35 * Math.sin(PI * an(t, q + 0.1, q + 0.45)), mi(p.z - 9, p.z, u)); a.g.rotation.y = r; const n = sm(t, tP - 0.35 + ((17.2 - p.x - 0.9) / 16.2) * (tPe - tP + 0.35), tP - 0.35 + ((17.2 - p.x + 1.3) / 16.2) * (tPe - tP + 0.35)); a.zeige({ strecke: -9 * (1 - u), neulack: n, dachschild: 1 - an(n, 0.5, 0.9), geist: 0.3, federn: -0.06 * (l > 0 ? 1 - l : 0), lenk: 0, fensterFR: i === 0 ? 1 : 0 }, t); });
    cam.stelle([[S.ab, [-0.6, 1.75, 5.7], [9.5, 1.0, 9.6], 56], [tP + 0.2, [-1.6, 1.65, 5.7], [6.0, 1.25, 8.9], 54], [tPe - 0.12, [-2.9, 1.6, 5.0], [1.2, 1.4, 7.9], 52], [tH - 0.02, [-7.2, 1.7, 3.5], [sx, 2.1, sz], 52, 'sanft'], [t2 - 0.1, [-7.9, 1.7, 3.75], [sx, 2.15, sz], 50], [t2 + 0.3, [-8.1, 1.6, 3.0], [sx, 1.6, sz], 51], [S.bis - 0.12, [-8.4, 1.6, 3.25], [sx, 1.6, sz], 50], [S.bis + 0.2, [-8.4, 1.3, 4.0], [sx, 0.7, sz], 49, 'rein']], t, { schlag: 0.5 * stoss(t, t2 + 0.1, 0.35, 8) + 0.25 * (stoss(t, tH, 0.2, 9) + stoss(t, tH + 0.28, 0.2, 9)) });
    gast.zeige({ gesicht: t > tPe - 0.3 ? 'staunt' : 'gleichgueltig', schaut: t > tPe - 0.35 ? dale.g : undefined, uhr: 'l' }, cam, t);
    const malt = t < tH - 0.08;
    if (malt) { dale.g.position.set(x, 0.05, 7.5); dale.zeige({ haltung: 'rennt', nach: PI, laufphase: (17.2 - x) / 1.9 * 0.7, gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, hand: { r: { ziel: [0.62, 1.55 + 0.25 * Math.sin(t * 26)], form: 'faust', vor: true } }, haelt: { r: { zeichne: R6[Math.max(0, Math.min(5, Math.round((x - 2.6) / 2.5)))], winkel: 0.75 + 0.45 * Math.sin(t * 26) } } }, cam, t); }
    else { // haengt das Schild auf: steht dahinter auf der Leiter, Kopf ueber dem Balken
      dale.g.position.set(sx - 0.15, 1.72, sz + 0.42); const hau = t < tH + 0.42 ? Math.abs(Math.sin((t - tH) * PI / 0.28)) : 0, fromm = t > tK - 0.08; dale.zeige({ haltung: 'steht', bodenschatten: false, gesicht: fromm ? { augen: 'zu', brauen: 'hoch', mund: 'laecheln' } : t > t2 ? 'freude' : 'frech', kopfneig: fromm ? 0.16 : 0.05 * Math.sin(t * 5), hand: fromm ? { l: { ziel: [-0.06, 1.18], form: 'offen', zeig: 1.57 }, r: { ziel: [0.06, 1.18], form: 'offen', zeig: 1.57 } } : { l: [-0.42, 1.34], r: t < tH + 0.42 ? { ziel: [0.5, 1.42 + 0.42 * hau], form: 'faust' } : [0.48, 1.34] }, haelt: t < tH + 0.42 ? { r: { was: 'schlosserhammer', gross: 1.3, winkel: 0.9 - 1.4 * hau } } : null }, cam, t); }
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
  const kx = 8.62, zisch = effekt.rauch({ ort: [kx, 0.3, 9.1], art: 'weiss', t0: tK + 0.1, groesse: 0.35, hoehe: 0.9, dichte: 0.7 }), qualm = effekt.rauch({ ort: [2.6, 0.85, 8.7], art: 'grau', t0: tI + 0.2, groesse: 0.6, hoehe: 2.2, dichte: 0.6 }); o.scene.add(zisch.g, qualm.g);
  const herz = [0, 1, 2, 3].map((i) => { const m = new Ding({ zeichne: 0, was: 'geldschein' }, { schatten: false }); return m; });
  // Lippenstift auf der Haube
  const kuss = tafelDyn(0.34, 0.24, 256, (c, W, H) => { c.fillStyle = '#ff2a62'; c.beginPath(); c.moveTo(12, H * 0.48); c.quadraticCurveTo(W * 0.3, -14, W * 0.5, H * 0.2); c.quadraticCurveTo(W * 0.7, -14, W - 12, H * 0.48); c.quadraticCurveTo(W * 0.5, H * 1.25, 12, H * 0.48); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.ellipse(W / 2, H * 0.47, W * 0.3, 9, 0, 0, 7); c.fill(); }, { klar: true, leucht: 0.5 }); kuss.male(1);
  const hb = C[0].punkt('haube'); kuss.rotation.set(-PI / 2 + 0.1, 0, PI / 2); kuss.position.set(0.55, 0.03, 0); hb.add(kuss);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const t7 = t < t8, pov = t >= tI;
    C.forEach((a, i) => a.zeige({ ...LACK, geist: 0.3, platt: i === 2 ? { vorderradR: 0, vorderradL: sm(t, tK + 0.1, tK + 0.7) } : {}, federn: i === 2 ? 0.05 * stoss(t, tK, 0.4, 5) : i === 0 ? 0.03 * stoss(t, tKu + 0.1, 0.4, 4) : 0, motorhaube: 0, licht: 0 }, t));
    if (t7) cam.stelle([[S.ab, [3.4, 1.55, 3.9], [2.9, 1.45, 8.2], 47], [tN + 0.35, [3.6, 1.55, 4.1], [3.0, 1.45, 8.2], 46], [tV, [6.0, 1.5, 4.0], [5.4, 1.42, 8.2], 47, 'sanft'], [tV + 0.5, [6.15, 1.5, 4.15], [5.5, 1.42, 8.2], 46], [tM + 0.12, [10.1, 1.35, 4.6], [8.5, 1.2, 8.8], 48, 'sanft'], [tK + 0.3, [10.2, 1.3, 4.8], [8.6, 1.15, 8.8], 47], [t8 + 0.1, [10.3, 1.35, 4.9], [8.7, 1.25, 8.8], 45]], t, { schlag: 0.3 * stoss(t, tK, 0.3, 8) });
    else if (!pov) cam.stelle([[t8, [-0.9, 1.4, 5.0], [1.9, 1.35, 7.9], 48], [tKu - 0.05, [-0.6, 1.35, 5.3], [2.1, 1.25, 7.9], 45], [tKu + 0.4, [-0.2, 1.3, 5.7], [2.2, 1.2, 7.9], 42], [tI, [-0.15, 1.3, 5.75], [2.2, 1.2, 7.9], 42]], t);
    else cam.stelle([[tI, [2.55, 1.62, 5.7], [2.6, 1.05, 8.6], 52], [tO - 0.1, [2.55, 1.6, 6.1], [2.6, 1.1, 8.6], 52], [tO + 0.15, [2.55, 1.6, 5.9], [2.6, 1.4, 8.6], 52, 'raus'], [tAuf + 0.1, [2.55, 1.6, 5.85], [2.6, 1.42, 8.6], 51], [S.bis + 0.15, [2.58, 1.58, 6.25], [2.62, 1.56, 8.6], 40, 'rein']], t);
    // --- Schwester
    const uS = t > tN + 0.05; schw.g.position.set(3.35, 0.05, 7.75); schw.g.visible = t < tV + 0.6; schw.zeige({ haltung: 'steht', richtung: -0.35, gesicht: 'schlaeft', dreh: 0.13 + 0.05 * Math.sin(t * 2.4), kopfneig: 0.25 + 0.06 * Math.sin(t * 2.4), hand: { r: [0.34, 0.72], l: { ziel: [-0.42, uS ? 1.12 : 0.9], form: uS ? 'faust' : 'offen' } }, haelt: uS ? { l: { was: 'schluessel', gross: 1.4 } } : null, sprechen: 0.2 + 0.2 * Math.sin(t * 2.4) }, cam, t);
    // --- Vater mit Babys
    vater.g.position.set(5.95, 0.05, 7.75); vater.g.visible = t < tM + 0.5; vater.zeige({ haltung: 'steht', richtung: -0.4, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'laecheln' }, augenringe: 1, versatz: [0, 0.03 * huepf(t, 3)], hand: { l: { ziel: [-0.5 + 0.03 * Math.sin(t * 22), 1.0 + 0.03 * Math.cos(t * 17)], form: 'faust' } }, haelt: { l: { was: 'schnuller', gross: 1.8, winkel: -2.0 } } }, cam, t);
    // --- Reifentreter und Kollege nicken
    const nick = t > tNo - 0.06 ? Math.max(0, Math.sin((t - tNo + 0.06) * 16)) * Math.exp(-(t - tNo) * 2.2) : 0, tret = sm(t, tK - 0.28, tK - 0.1) * (1 - sm(t, tK + 0.12, tK + 0.35)), zu = sm(t, tK - 0.08, tK);
    tr.g.position.set(9.55, 0.05, 8.35); tr.g.visible = tr2.g.visible = t7 && t > tV - 0.2; tr.zeige({ haltung: 'steht', richtung: -0.45, gesicht: 'zufrieden', arme: 'daumenguertel', neigung: 0.12 * tret, fuss: tret > 0.02 ? { l: [mi(0.1, -0.72, zu) * tret, 0.25 * tret] } : {}, nick: 0.4 * nick, kopfversatz: [0, -0.06 * nick], hut: { art: 'kappe', farbe: '#2a6fd0' } }, cam, t);
    tr2.g.position.set(10.35, 0.05, 9.3); tr2.zeige({ haltung: 'verschraenkt', richtung: -0.45, gesicht: 'zufrieden', nick: 0.4 * nick, kopfversatz: [0, -0.06 * nick], bart: 'schnauzer' }, cam, t);
    const k = t - tK - 0.03, kr = Math.max(0, k); kappe.visible = t7 && k > 0; kappe.position.set(kx + 0.2 + 1.5 * kr, 0.25 + 0.5 * Math.abs(Math.sin(kr * 6)) * Math.exp(-kr * 3), 8.95 - 2.2 * kr); kappe.rotation.set(0, 0.9, -kr * 14);
    // --- Dale gleitet mit der Kamera von Wagen zu Wagen
    let D = {}, dx = 0, dz = 7.85; if (t < tV - 0.28) { dx = 2.3; D = { haltung: 'steht', richtung: 0.5, gesicht: 'frech', hand: { r: { ziel: t < tN + 0.05 ? [mi(0.35, 0.62, sm(t, tN - 0.25, tN)), 1.12] : [0.45, 0.95], form: 'faust' }, l: [-0.34, 0.78] }, haelt: t < tN + 0.05 ? { r: { was: 'schluessel', gross: 1.4 } } : null }; }
    else if (t < tM + 0.05) { const u = sm(t, tV - 0.28, tV); dx = mi(2.3, 4.85, u); D = u < 1 ? { haltung: 'rennt', richtung: -1, laufphase: dx / 1.2, gesicht: 'frech' } : { haltung: 'haeltvor', richtung: 0.45, gesicht: 'freude', hand: { r: { ziel: [0.4, 1.0], form: 'schale' }, l: [-0.3, 0.9] }, haelt: { r: { was: 'klemmbrett', gross: 1.25, text: 'SOLD' } } }; }
    else if (t7) { const u = sm(t, tM + 0.05, tM + 0.34); dx = mi(4.85, 7.25, u); dz = mi(7.85, 7.75, u); D = u < 1 ? { haltung: 'rennt', richtung: -1, laufphase: dx / 1.2, gesicht: 'frech' } : { haltung: 'steht', richtung: 0.5, arme: 'inhueften', gesicht: t > tNo ? 'zufrieden' : t > tK ? 'nervoes' : 'freude', schaut: tr.g, nick: 0.4 * nick, kopfversatz: [0, -0.06 * nick] }; }
    else if (!pov) { dx = 3.6; dz = 8.5; D = { haltung: 'dirigiert', richtung: -0.4, gesicht: 'frech', hand: { l: { ziel: [-0.5 + 0.06 * Math.sin(t * 9), 1.35 + 0.1 * Math.cos(t * 9)], form: 'finger', zeig: 2.4 }, r: [0.34, 0.85] }, haelt: { r: 'geldbuendel' } }; dx = 1.15; dz = 9.6; }
    else { dx = 1.45; dz = 9.15; D = { haltung: 'steht', richtung: 0.4, gesicht: 'nervoes', schweiss: 1, hand: { r: { ziel: [0.62 + 0.2 * Math.sin(t * 19), 1.5], form: 'faust' }, l: [-0.35, 0.9] }, haelt: { r: 'taschentuch' } }; }
    dale.g.position.set(dx, 0.05, dz); dale.zeige(D, cam, t);
    // --- Oma: Taxameter-Handtasche, kuesst die Haube, dann riesig ins Bild
    const ku = sm(t, tKu - 0.3, tKu) , zur = sm(t, tKu + 0.42, tKu + 0.7), her = raus(t, tO - 0.12, tO + 0.16);
    oma.g.visible = !t7;
    if (!pov) { oma.g.position.set(1.5, 0.05, 7.35); oma.zeige({ haltung: 'steht', richtung: 0.6, neigung: 0.55 * ku * (1 - 0.6 * zur), gesicht: ku > 0.5 && zur < 0.5 ? { augen: 'zu', brauen: 'hoch', mund: 'o' } : t < tKu - 0.4 ? 'gleichgueltig' : { augen: 'gross', brauen: 'traurig', mund: 'laecheln' }, traenen: zur, hand: { l: { ziel: [-0.4, 0.8], form: 'faust' }, r: ku > 0.4 ? { ziel: new V(2.35, 0.98, 8.1), form: 'offen' } : { ziel: [0.42, 0.98], form: 'schale' } }, haelt: { l: { was: 'handtasche', text: '$3.00', gross: 1.15 }, ...(ku < 0.3 ? { r: 'geldschein' } : {}) } }, cam, t); }
    else { oma.g.position.set(2.62, mi(-1.5, -0.02, her), 7.35); oma.zeige({ haltung: 'steht', richtung: 0, gesicht: { augen: 'gross', brauen: 'traurig', mund: 'traurig' }, traenen: 1, kopfneig: 0.08 * Math.sin(t * 7), sprechen: 0.25 + 0.25 * Math.sin(t * 13), arme: 'betet', haelt: null, bodenschatten: false, blinzeln: false }, cam, t); oma.g.visible = her > 0; }
    kuss.visible = t > tKu + 0.35;
    key.zeige({ sichtbar: false }, cam, t);
    // --- Ich-Haende: wollen die Haube oeffnen, zucken zurueck, taetscheln
    if (pov) { const vor = raus(t, tI + 0.05, tI + 0.4), weg = raus(t, tO - 0.05, tO + 0.15), pat = t > tAuf ? 0.05 * Math.abs(Math.sin((t - tAuf) * 14)) : 0; const Y = mi(mi(-1.3, -0.3, vor), -0.62, weg) + pat; ich.zeige({ l: { ziel: [mi(-0.42, -0.72, weg), Y], form: 'offen', von: [-0.7, -1.4] }, r: { ziel: [mi(0.42, 0.72, weg), Y + (weg ? pat : 0)], form: 'offen', von: [0.7, -1.4] } }, cam, t); } ich.g.visible = pov;
    for (const e of [zisch, qualm]) e.zeige(t, cam); qualm.g.visible = pov; o.zeige(t, cam);
  } };
}
