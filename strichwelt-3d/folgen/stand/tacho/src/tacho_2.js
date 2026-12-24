// Einstellungen 5 bis 8: Klapptisch und Rechnung, sechs Taxis umlackieren, Kundschaft, Miet-Oma
import { V, PI, an, sm, raus, rein, feder, mi, huepf, THREE, mat, glow, mesh, taxi, LACK, ROT, FARBEN, motor, Figur, LOOKS, variante, Fahrzeug, tafelDyn, schrift, motorbild, schein, rolle, box, zyl, newId, blechpunkt, lippen } from './tacho_hilfe.js';
import { Kamera, stoss } from './folge.js';
import { fliege } from './fahrten.js';
import { leben } from './tacho_a.js';
import { vorstadt, autohof, wimpelkette } from './orte_aussen.js';
import { Ding, IchHaende, mische } from './figur.js';
import { effekt, requisite } from './effekte.js';
import { imWagen } from './helfer.js';

// ---------------------------------------------------------------- 6: Sechs Taxis rollen auf den Rasen und werden umlackiert, Schild
export function s6(R, plan, S) {
  const o = autohof(R, { stimmung: 'nachmittag', schild: false }), P = o.punkte, cam = new Kamera(52);
  const sx = -8.6, sz = 8.2, F = [ROT, ...FARBEN], C = P.plaetze.map((_, i) => { const a = new Fahrzeug('taxi', { farbe2: F[i], schild: 'GRANNY ' + (i + 1), grob: i > 1, glasFront: 0.3, glasSeite: 0.35 }); o.scene.add(a.g); return a; });
  const gast = imWagen(C[0], LOOKS.fahrgastTaxi, 'beifahrer', { licht: 'tag' });
  const dale = new Figur(LOOKS.dale, { licht: 'tag' }); o.scene.add(dale.g);
  const kunde = new Figur(LOOKS.fahrgastTaxi, { licht: 'tag' }), kof = requisite('koffer', { art: 'roll', anhaenger: 'JFK', farbe: 0x2f6fd8 }); o.scene.add(kunde.g, kof); // wartet noch immer auf sein Taxi
  const tP = plan.an('painted') - 0.05, tPe = plan.an('hung') - 0.1, tH = plan.an('a sign'), t2 = plan.an('only drove'), tK = plan.an('church'), tHm = tH + 0.27; // tHm: erster Hammerschlag
  const tR = tP - 0.45, xD = (t) => t < tPe ? mi(16.8, 0.6, an(t, tR, tPe)) : mi(0.6, sx - 0.2, (t - tPe) / (tH - 0.06 - tPe)); // Dale rennt an den Schnauzen entlang und rechts aus dem Bild
  // Schild aus zwei Brettern: das zweite klappt erst beim zweiten Satz herunter
  const br = (z, H0) => { const g = new THREE.Group(), T = tafelDyn(2.3, H0, 1200, (c, W, H) => { c.fillStyle = '#e2b070'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c08a4c'; c.lineWidth = 4; for (let i = 0; i < 15; i++) { c.beginPath(); c.moveTo(0, 18 + i * 34); c.bezierCurveTo(W * 0.3, 8 + i * 36, W * 0.6, 34 + i * 33, W, 16 + i * 35); c.stroke(); } c.strokeStyle = '#8a4a20'; c.lineWidth = 18; c.strokeRect(15, 15, W - 30, H - 30); schrift(c, z[0], W / 2, H * 0.3, 208, '#5a2a14', W - 110); schrift(c, z[1], W / 2, H * 0.72, 208, '#5a2a14', W - 110); }, { leucht: 0.16 }); T.male(1); T.rotation.y = PI; T.position.z = -0.045; g.add(T, box(2.4, H0 + 0.1, 0.07, 0x9a5e30, [0, 0, 0])); return g; };
  const b1 = br(['ONE CAREFUL', 'GRANDMA.'], 0.9), b2 = br(['ONLY DROVE', 'TO CHURCH.'], 0.86), h2 = new THREE.Group(); b2.position.y = -0.52; h2.add(b2); o.scene.add(b1, h2); for (const s of [-1, 1]) h2.add(box(0.03, 0.2, 0.03, 0x2a2c34, [s * 0.95, 0, 0]));
  for (const s of [-1, 1]) o.scene.add(box(0.14, 2.9, 0.14, 0x8a5630, [sx + s * 1.36, 1.45, sz + 0.09])); o.scene.add(box(3.1, 0.15, 0.15, 0x9a6236, [sx, 2.84, sz + 0.09])); for (const s of [-1, 1]) o.scene.add(box(0.03, 0.24, 0.03, 0x2a2c34, [sx + s * 0.95, 2.7, sz + 0.04]));
  const R6 = F.map((f) => rolle('#' + new THREE.Color(f).getHexString()));
  const hs = schein(0.3); o.scene.add(hs); const gl = effekt.glanz({ ort: [sx + 0.28, 3.95, sz + 0.3], t0: tK, dauer: 0.5, groesse: 0.35 }); o.scene.add(gl.g);
  const lv = leben(o, { leute: [['junge', -4.6, 9.3, -0.001, { haltung: 'jubelt', richtung: 0.2, gesicht: 'freude' }], ['passant4', -20, 7.0, -1.1], ['oma', -30, 7.0, 1.0], ['passant7', 12, -7.0, -1.2], ['passant2', -22, -7.0, 1.2]], spuren: [], weit: 100 });
  const st = C.map((_, i) => effekt.staub({ ort: [P.plaetze[i].p.x, 0.1, 12.6], t0: S.ab + 0.28 + 0.1 * (5 - i), groesse: 0.8, n: 8 })), klecks = effekt.splitter({ ort: (t) => [xD(t) - 0.5, 1.2, 7.9], t0: tP, n: 60, dauer: 0.8, v: [-1, 2, -1.4], groesse: 0.05, farben: ['#e2142a', '#2f6fd8', '#2fa35c', '#8a4fc4'] }); o.scene.add(...st.map((e) => e.g), klecks.g);
  P.briefkaesten[4].zeige(false); P.briefkaesten[4].pfosten && (P.briefkaesten[4].pfosten.visible = false); P.tonnen[4].zeige(false);
  const KX = sx + 0.9, KZ = sz - 0.42, tB = t2 + 0.07, tF = t2 - 0.14, tU = t2 + 0.11, d2 = (t) => (t < tU ? 4.6 * (1 - an(t, tF, tU) ** 2) : 0.05 * Math.abs(stoss(t, tU, 0.3, 5))), stern = effekt.wirbel({ ort: [KX, 0.78, KZ - 0.12], t0: tB + 0.12, r: 0.4, groesse: 0.2, tempo: 1.1 }), bums = effekt.staub({ ort: [KX, 0.12, KZ - 0.2], t0: tB + 0.04, groesse: 0.7, n: 12 }); o.scene.add(stern.g, bums.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xD(t);
    C.forEach((a, i) => { const { p, r } = P.plaetze[i], q = S.ab - 0.12 + 0.1 * (5 - i), u = raus(t, q, q + 0.55), l = feder(t, q + 0.5, q + 1.0); a.g.position.set(p.x, p.y + 0.35 * Math.sin(PI * an(t, q + 0.1, q + 0.45)), mi(p.z - 9, p.z, u)); a.g.rotation.y = r; const tx = tR + ((16.8 - p.x) / 16.2) * (tPe - tR), n = sm(t, tx - 0.05, tx + 0.09); a.zeige({ strecke: -9 * (1 - u), neulack: n, dachschild: 1 - an(n, 0.5, 0.9), geist: 0.3, federn: -0.06 * (l > 0 ? 1 - l : 0), lenk: 0, fensterFR: i === 0 ? 1 : 0 }, t); });
    const schl = 0.25 * (stoss(t, tHm, 0.2, 9) + stoss(t, tHm + 0.28, 0.2, 9));
    fliege(cam, [[S.ab - 0.1, [18.0, 9.4, -2.6], [5.4, 0.8, 8.6], 57], [tP, [15.4, 7.6, -2.6], [6.6, 0.8, 9.0], 57], [tPe - 0.35, [9.6, 5.2, -2.0], [2.0, 1.1, 9.0], 55], [tH + 0.22, [-4.6, 2.3, 0.9], [sx + 0.1, 1.75, sz], 52], [t2, [-7.2, 1.75, 2.0], [sx, 1.62, sz], 52], [S.bis, [-9.2, 1.8, 2.1], [sx, 1.6, sz], 52]], t, { schlag: 0.3 * schl + 0.6 * stoss(t, tB, 0.28, 9), wackeln: 0.01 });
    gast.zeige({ gesicht: t > tPe - 0.3 ? 'staunt' : 'gleichgueltig', schaut: t > tPe - 0.35 ? dale.g : undefined, uhr: 'l' }, cam, t);
    const malt = t < tH + 0.04;
    if (t < tR) { const q = 0.5 + 0.5 * Math.sin((t - S.ab) * 15); dale.g.position.set(0.62, 0.05, 6.75); dale.zeige({ haltung: 'steht', richtung: 0.5, gesicht: 'freude', stoss: 0.12 * Math.sin(t * 15), hand: { l: { ziel: [-0.62 + 0.3 * q, 1.35 + 0.35 * q], form: 'faust' }, r: { ziel: [0.62 - 0.3 * q, 1.35 + 0.35 * q], form: 'faust' } }, haelt: { l: { was: 'leuchtstab', gross: 1.4 }, r: { was: 'leuchtstab', gross: 1.4 } } }, cam, t); }
    else if (malt) { dale.g.position.set(x, 0.05, 7.3); const wi = Math.sin(t * 26); dale.zeige({ haltung: 'rennt', nach: PI, laufphase: (17.2 - x) / 1.9 * 0.7, gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, hand: { r: { ziel: [-0.62, 1.5 + 0.22 * wi], form: 'faust', vor: true, winkel: -0.75 - 0.4 * wi } }, haelt: { r: R6[Math.max(0, Math.min(5, Math.round((x - 2.6) / 2.5)))] } }, cam, t); }
    else { // haengt das Schild auf: steht dahinter auf der Leiter, Kopf ueber dem Balken
      dale.g.position.set(mi(sx - 2.6, sx - 0.15, raus(t, tH + 0.02, tH + 0.16)), mi(0.05, 1.98, raus(t, tH + 0.1, tH + 0.32)), sz + 0.42); const hau = t > tHm - 0.14 && t < tHm + 0.42 ? Math.abs(Math.sin((t - tHm) * PI / 0.28)) : 0, fromm = t > tK - 0.08; dale.zeige({ haltung: 'steht', bodenschatten: false, gesicht: fromm ? { augen: 'zu', brauen: 'hoch', mund: 'laecheln' } : t > t2 ? 'freude' : 'frech', ...(t > tHm + 0.5 && t < t2 - 0.12 ? { gier: 0.62 * Math.max(-1, Math.min(1, 2.4 * Math.sin((t - tHm - 0.5) * 5.2))), blick: [Math.sin((t - tHm - 0.5) * 5.2), 0.2] } : {}), kopfneig: fromm ? 0.16 : 0.05 * Math.sin(t * 5), hand: fromm ? { l: { ziel: [-0.06, 1.18], form: 'offen', zeig: 1.57 }, r: { ziel: [0.06, 1.18], form: 'offen', zeig: 1.57 } } : { l: [-0.42, 1.34], r: t < tHm + 0.42 ? { ziel: [0.5, 1.42 + 0.42 * hau], form: 'faust' } : [0.48, 1.34] }, haelt: t < tHm + 0.42 ? { r: { was: 'schlosserhammer', gross: 1.3, winkel: 0.9 - 1.4 * hau } } : null }, cam, t); }
    // Fahrgast: kommt mit Koffer, schaut auf die Uhr, liest das Schild, das zweite Brett rammt ihn in den Rasen
    { const da = t > tH, u = raus(t, tH - 0.15, tH + 0.75), x0 = sx - 2.3, xk = mi(x0, KX, u), geht = u < 0.97, s = Math.min(1, Math.max(0, (0.05 - (0.71 + d2(t) - 1.78)) / 1.13)), wipp = Math.abs(Math.sin((t - tH) * 9)), liest = t > t2 - 0.42;
      kunde.g.position.set(xk, 0.05 - 1.13 * s, KZ); kof.visible = kunde.g.visible = da;
      kunde.zeige(geht ? { haltung: 'geht', richtung: -0.75, laufphase: (xk - x0) / 0.96, gesicht: 'genervt', hand: { r: { ziel: [0.4, 0.72], form: 'faust' }, l: [-0.36, 0.95] } }
        : s > 0 ? { haltung: 'steht', richtung: 0, bodenschatten: false, gesicht: { augen: 'tot', brauen: 'keine', mund: 'wellig' }, kopfneig: 0.14 * Math.sin((t - tB) * 8), stoss: 0.8 * stoss(t, tB + 0.05, 0.35, 6), stauch: -0.4 * stoss(t, tB + 0.05, 0.3, 4) }
        : { haltung: 'steht', richtung: liest ? 0.1 : -0.25, uhr: 'l', gesicht: liest ? { augen: 'weit', brauen: 'hoch', mund: 'klein' } : { augen: 'halb', brauen: 'streng', mund: 'klein' }, blick: liest ? [0, -1] : [-0.7, 0.8], nick: liest ? -0.25 : 0.1, hand: { l: { ziel: liest ? [-0.42, 0.85] : [-0.42, 1.16 + 0.02 * wipp], form: 'faust', vor: true }, r: liest ? { ziel: [0.4, 0.8], form: 'faust' } : { ziel: [-0.12, 1.12 + 0.05 * wipp], form: 'finger', zeig: 3.0, vor: true } } }, cam, t);
      kof.position.set(xk - (geht ? 0.42 : 0.5), 0.05 + 0.12 * Math.max(0, stoss(t, tB + 0.05, 0.4, 5)), KZ - 0.05); kof.rotation.set(0, PI + 0.4, geht ? -0.25 : 0); stern.zeige(t, cam); bums.zeige(t, cam); }
    b1.position.set(sx, 2.16, sz); b1.rotation.set(0.05 * Math.sin(t * 2.1), 0, t < tHm ? 0.32 : 0.32 * (1 - feder(t, tHm, tHm + 0.7))); b1.visible = b1.visible;
    h2.visible = t > tF; h2.position.set(sx, 1.67 + d2(t), sz - 0.42 * (1 - sm(t, tU, tU + 0.18))); h2.rotation.set(0.04 * Math.sin(t * 2.3) * sm(t, tU, tU + 0.4), 0, 0.1 * (1 - an(t, tF, tU)));
    hs.visible = t > tK - 0.05; const hp = dale.kopfpunkt ? dale.kopfpunkt() : new V(sx, 3.1, sz); hs.position.set(hp.x + 0.05, hp.y + 0.46 + 0.02 * Math.sin(t * 5), hp.z); hs.scale.setScalar(feder(t, tK - 0.05, tK + 0.4));
    for (const e of [...st, klecks, gl]) e.zeige(t, cam); lv.zeige(t - S.ab, cam, t, 0); o.zeige(t, cam);
  } };
}

// ---------------------------------------------------------------- 7 und 8: Abendkundschaft, dann die gemietete Oma
// feste Wimpelmasten des Autohofs stehen genau vor den Figuren: ausblenden, die Kette vom Haus zum hinteren Mast spannen
function ohneMast(o) {
  o.scene.updateMatrixWorld(true); o.scene.traverse((m) => { if (!m.geometry?.attributes?.position) return; const b = new THREE.Box3().setFromObject(m); if (Math.abs(b.min.x - 0.27) < 0.12 && Math.abs(b.max.x - 16.06) < 0.12 && b.max.y > 3.4 && b.max.y < 3.9 && b.min.z > 7.9) m.visible = false; });
  for (const [x, z] of [[8.3, 8.6], [16, 8.6]]) o.scene.add(zyl(0.05, 0.05, 3.5, 0xffffff, [x, 1.8, z]), zyl(0.08, 0.08, 0.14, 0xe0382c, [x, 3.6, z]));
  wimpelkette(o, [new V(-0.3, 3.0, 14.4), new V(2.6, 3.3, 13.4), new V(8.3, 3.5, 8.6), new V(16, 3.5, 8.6), new V(9.4, 3.2, 14.5)]);
}
export function s78(R, plan, S) {
  const o = autohof(R, { stimmung: 'sonnenuntergang', schild: false, wimpel: false, masten: true }), MA = ohneMast(o), P = o.punkte, cam = new Kamera(48);
  const F = [FARBEN[0], FARBEN[1], ROT, FARBEN[2], FARBEN[3], FARBEN[4]], C = P.plaetze.map((_, i) => { const a = new Fahrzeug('taxi', { farbe2: F[i], schild: 'GRANNY ' + (i + 1), grob: i > 2, glasFront: 0.4, glasSeite: 0.4 }); a.g.position.copy(P.plaetze[i].p); a.g.rotation.y = P.plaetze[i].r; o.scene.add(a.g); return a; });
  const fig = (l) => { const f = new Figur(l, { licht: 'abend' }); o.scene.add(f.g); return f; };
  const dale = fig(LOOKS.dale), schw = fig(LOOKS.krankenschwester), vater = fig(LOOKS.vater), tr = fig(LOOKS.reifentreter), tr2 = fig(LOOKS.passant4), oma = fig(LOOKS.mietoma), ich = new IchHaende({ licht: 'abend', dick: 0.075 }); o.scene.add(ich.g);
  const key = new Ding({ was: 'schluessel' }, { schatten: false }); o.scene.add(key.g);
  const w = (s, n) => plan.an(s, n), tN = w('nurses'), tV = w('new dads'), tM = w('and men'), tKa = w('kick'), tK = w('tire'), tNo = w('nod'), t8 = w('He even rents') - 2 / 30, tKk = w('kiss'), tKu = w('hood'), tI = w('so you') - 0.03, tO = w('guilty'), tAuf = w('open');
  const lv = leben(o, { licht: 'abend', leute: [['passant5', 34, 7.0, -1.1], ['passant8', 20, -7.0, 1.1], ['passant2', 30, -7.0, -1.2]], spuren: [{ z: 2, v: 7, n: 7 }, { z: -2, v: -7, n: 7 }] });
  // Radkappe springt ab und rollt davon
  const kappe = new THREE.Group(); kappe.add(zyl(0.2, 0.2, 0.03, 0xdfe5ee, [0, 0, 0], { r: [PI / 2, 0, 0], n: 32 }), zyl(0.07, 0.07, 0.05, 0x8d94a4, [0, 0, 0], { r: [PI / 2, 0, 0] })); for (let i = 0; i < 6; i++) kappe.add(box(0.05, 0.02, 0.04, 0x4b5060, [Math.cos(i * 1.047) * 0.13, Math.sin(i * 1.047) * 0.13, 0], { r: [0, 0, i * 1.047] })); o.scene.add(kappe);
  const kx = 1.6, kz = 9.2, zisch = effekt.rauch({ ort: [kx - 0.1, 0.3, kz], art: 'weiss', t0: tK + 0.1, groesse: 0.35, hoehe: 0.9, dichte: 0.7 }); o.scene.add(zisch.g);
  const herz = [0, 1, 2, 3].map((i) => { const m = new Ding({ zeichne: 0, was: 'geldschein' }, { schatten: false }); return m; });
  // Lippenstift auf der Haube
  const kuss = tafelDyn(0.34, 0.24, 256, (c, W, H) => { c.fillStyle = '#ff2a62'; c.beginPath(); c.moveTo(12, H * 0.48); c.quadraticCurveTo(W * 0.3, -14, W * 0.5, H * 0.2); c.quadraticCurveTo(W * 0.7, -14, W - 12, H * 0.48); c.quadraticCurveTo(W * 0.5, H * 1.25, 12, H * 0.48); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.ellipse(W / 2, H * 0.47, W * 0.3, 9, 0, 0, 7); c.fill(); }, { klar: true, leucht: 0.5 }); kuss.male(1);
  const tKs = tKu - 0.4, L0 = (x, y, z) => { C[0].g.updateMatrixWorld(true); return C[0].g.localToWorld(new V(x, y, z)); }, l0 = (...p) => L0(...p).toArray(); // Schnitt auf die Haube, von der Seite
  const hb = C[0].punkt('haube'); lippen(kuss, hb, C[0], 1.96, -0.6, [-2.6, 1.6, 6.8], 1.05, 2.2);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const pov = t >= tI, q0 = L0(3.0, 0, -1.02);
    C.forEach((a, i) => a.zeige({ ...LACK, geist: 0.3, platt: i === 0 ? { vorderradL: 0.8 * sm(t, tK + 0.1, tK + 0.7) } : {}, federn: i === 0 ? 0.05 * stoss(t, tK, 0.4, 5) + 0.03 * stoss(t, tKu + 0.1, 0.4, 4) : 0, motorhaube: 0, licht: 0 }, t));
    // EINE Fahrt: rueckwaerts an den Kunden vorbei, dann um die Haube herum bis in die Ich-Sicht
    fliege(cam, [[S.ab - 0.1, [3.4, 1.8, 6.0], [9.0, 1.4, 7.1], 52], [tN + 0.1, [2.3, 1.75, 5.9], [8.0, 1.4, 7.0], 51], [tV + 0.3, [-1.0, 1.7, 5.9], [4.6, 1.35, 7.0], 51], [tKa, [-4.3, 1.6, 8.1], [1.2, 1.18, 8.2], 52], [tNo + 0.1, [-4.4, 1.65, 7.9], [1.2, 1.2, 8.1], 51], [tKk, [-3.0, 1.65, 6.9], [2.4, 1.25, 8.6], 47], [tI - 0.05, [-2.1, 1.65, 6.5], [2.5, 1.2, 8.3], 46], [S.bis + 0.1, [-1.2, 1.62, 6.1], [2.6, 1.22, 7.7], 47]], t, { schlag: 0.25 * stoss(t, tK, 0.28, 8), wackeln: 0.01 });
    // --- Schwester
    const uS = t > tN + 0.05; schw.g.position.set(7.9, 0.05, 7.75); schw.zeige({ haltung: 'steht', richtung: -0.35, gesicht: 'schlaeft', dreh: 0.1 + 0.05 * Math.sin(t * 2.4), kopfneig: 0.25 + 0.06 * Math.sin(t * 2.4), hand: { r: [0.34, 0.72], l: { ziel: [-0.42, uS ? 1.12 : 0.9], form: uS ? 'faust' : 'offen' } }, haelt: uS ? { l: { was: 'schluessel', gross: 1.4 } } : null, sprechen: 0.2 + 0.2 * Math.sin(t * 2.4) }, cam, t);
    // --- Vater mit Babys
    vater.g.position.set(4.75, 0.05, 7.7); vater.zeige({ haltung: 'steht', richtung: -0.4, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'laecheln' }, augenringe: 1, versatz: [0, 0.03 * huepf(t, 3)], hand: { l: { ziel: [-0.5 + 0.03 * Math.sin(t * 22), 1.0 + 0.03 * Math.cos(t * 17)], form: 'faust' } }, haelt: { l: { was: 'schnuller', gross: 1.8, winkel: -2.0 } } }, cam, t);
    // --- Reifentreter und Kollege nicken, danach geht er zufrieden davon
    const nick = t > tNo - 0.06 ? Math.max(0, Math.sin((t - tNo + 0.06) * 16)) * Math.exp(-(t - tNo) * 2.2) : 0, tret = sm(t, tK - 0.42, tK - 0.2) * (1 - sm(t, tK + 0.14, tK + 0.36)), zu = an(t, tK - 0.1, tK) ** 2, fort = sm(t, tNo + 0.35, tNo + 2.0);
    tr.g.position.set(0.75 - 4.4 * fort, 0.05, 8.5 + 2.3 * fort); tr.zeige(fort > 0 ? { haltung: 'geht', richtung: 0.8, laufphase: fort * 4.9 / 0.96, gesicht: 'zufrieden', hut: { art: 'kappe', farbe: '#2a6fd0' } } : { haltung: 'steht', richtung: 0.5, gesicht: t < tK + 0.2 ? { augen: 'halb', brauen: 'streng', mund: 'zu' } : 'zufrieden', arme: 'daumenguertel', neigung: mi(0.14, -0.16, zu) * tret, fuss: tret > 0.02 ? { r: [mi(0.12, mi(-0.42, 0.62, zu), tret), mi(0.42, 0.34, zu) * tret] } : {}, nick: 0.45 * nick, kopfversatz: [0, -0.07 * nick], hut: { art: 'kappe', farbe: '#2a6fd0' } }, cam, t);
    tr2.g.position.set(-0.4, 0.05, 11.2); tr2.zeige({ haltung: 'verschraenkt', richtung: -0.2, gesicht: 'zufrieden', nick: 0.45 * nick, kopfversatz: [0, -0.07 * nick], bart: 'schnauzer' }, cam, t);
    const k = t - tK - 0.03, kr = Math.max(0, k); kappe.visible = k > 0 && k < 1.6; kappe.position.set(kx - 0.2 - 2.4 * kr, 0.25 + 0.6 * Math.abs(Math.sin(kr * 6)) * Math.exp(-kr * 3), kz + 0.4 * kr); kappe.rotation.set(0, PI / 2 - 0.5, kr * 14);
    // --- Dale laeuft mit der Kamera von Kunde zu Kunde, zahlt die Oma, dirigiert
    const DW = [[S.ab, 7.3, 6.55], [tV - 0.42, 7.3, 6.55], [tV + 0.05, 4.3, 6.5], [tM - 0.05, 4.3, 6.5], [tKa - 0.08, 0.7, 7.1], [tNo + 0.35, 0.7, 7.1], [tKk - 0.45, 3.9, 6.75], [99, 3.9, 6.75]]; let i = 1; while (t >= DW[i][0]) i++;
    const uD = sm(t, DW[i - 1][0], DW[i][0]), dx = mi(DW[i - 1][1], DW[i][1], uD), dz = mi(DW[i - 1][2], DW[i][2], uD), rennt = Math.abs(DW[i][1] - DW[i - 1][1]) > 0.1, hin = DW[i][1] > DW[i - 1][1];
    const D = rennt ? { haltung: 'rennt', nach: hin ? 0 : PI, laufphase: Math.abs(dx - DW[i - 1][1]) / 1.9, gesicht: 'frech' }
      : t < tV ? { haltung: 'steht', richtung: 0.5, gesicht: 'frech', hand: { r: { ziel: t < tN + 0.05 ? [mi(0.35, 0.55, sm(t, tN - 0.25, tN)), 1.12] : [0.45, 0.95], form: 'faust' }, l: [-0.34, 0.78] }, haelt: t < tN + 0.05 ? { r: { was: 'schluessel', gross: 1.4 } } : null }
      : t < tM ? { haltung: 'haeltvor', richtung: 0.45, gesicht: 'freude', hand: { r: { ziel: [0.36, 1.0], form: 'schale' }, l: [-0.3, 0.9] }, haelt: { r: { was: 'klemmbrett', gross: 1.25, text: 'SOLD' } } }
      : t < t8 ? { haltung: 'steht', richtung: 0.4, gesicht: t > tNo ? 'zufrieden' : 'ertappt', schweiss: t > tK ? 1 : 0, nick: 0.45 * nick, kopfversatz: [0, -0.07 * nick] }
      : !pov ? { haltung: 'dirigiert', richtung: 0.4, gesicht: 'frech', hand: { r: { ziel: [0.55 + 0.08 * Math.sin(t * 11), 1.55 + 0.14 * Math.cos(t * 11)], form: 'finger', zeig: 0.7 }, l: [-0.36, 0.95] }, haelt: { l: 'geldbuendel' } }
      : { haltung: 'steht', richtung: 0.4, gesicht: 'nervoes', schweiss: 1, hand: { r: { ziel: [0.5 + 0.15 * Math.sin(t * 19), 1.5], form: 'faust' }, l: [-0.35, 0.9] }, haelt: { r: 'taschentuch' } };
    dale.g.position.set(dx, 0.05, dz); dale.zeige(D, cam, t);
    // --- Oma: kommt mit Taxameter-Handtasche, kuesst die Haube, wirft sich heulend davor
    const ku = sm(t, tKu - 0.3, tKu), zur = sm(t, tKu + 0.4, tKu + 0.68), her = sm(t, tO - 0.16, tO + 0.3), oG = an(t, tNo + 0.1, tKs), oA = [-0.4, 4.7]; oma.g.visible = oG > 0;
    const haelt3 = { l: { was: 'handtasche', text: t < tKu - 0.55 ? '$3.00' : '$' + (3 + Math.min(97, Math.floor((t - tKu + 0.55) * 40))) + '.00', gross: 1.15 } };
    if (t < tKs) { oma.g.position.set(mi(oA[0], q0.x, oG), 0.05, mi(oA[1], q0.z, oG)); oma.zeige({ haltung: 'geht', richtung: 0.8, laufphase: oG * 4.5 / 0.96, gesicht: 'gleichgueltig', haelt: haelt3, hand: { l: { ziel: [-0.4, 0.8], form: 'faust' } } }, cam, t); }
    else { // Lippen auf dem Blech: Standort so rechnen, dass der Mund die Haube trifft; danach dreht sie sich weinend um und trippelt vor die Kamera
      const kq = kuss.getWorldPosition(new V()), sm8 = Math.sin(an(t, tKu, tKu + 0.4) * 26) * 0.012 * (1 - zur), vorn = sm(t, tKs, tKs + 0.14), um = sm(t, tI, tI + 0.18);
      const P8 = { haltung: 'steht', richtung: 0.85, neigung: (mi(0.4, 0.74, ku) - 0.62 * zur) * vorn, kopfneig: mi(0.0, 0.12, ku) * (1 - zur), gesicht: zur < 0.5 ? { augen: 'zu', brauen: 'hoch', mund: 'o' } : { augen: 'gross', brauen: 'traurig', mund: 'laecheln' }, schaut: zur > 0.4 ? cam : undefined, traenen: zur, hand: { l: { ziel: [-0.62, mi(0.75, 1.08, zur)], form: 'faust' }, r: { ziel: [mi(0.3, 0.1, zur), 0.62], form: 'faust', vor: false } }, haelt: haelt3 };
      const P9 = um > 0 ? { haltung: 'steht', richtung: 0.85 * (1 - her), gesicht: { augen: 'gross', brauen: 'traurig', mund: 'traurig' }, traenen: 1, kopfneig: 0.08 * Math.sin(t * 7), sprechen: 0.25 + 0.25 * Math.sin(t * 13), hand: { l: { ziel: [-0.5, 1.1], form: 'faust' }, r: { ziel: [mi(0.2, 0.1, her), mi(0.7, 0.88, sm(t, tI + 0.1, tI + 0.4))], form: 'offen' } }, haelt: haelt3, blinzeln: false } : null, PO = P9 ? mische(P8, P9, um) : P8;
      oma.g.position.set(mi(q0.x, 2.05, her), 0.05 + 0.07 * Math.abs(Math.sin(PI * 3 * an(t, tO - 0.16, tO + 0.3))), mi(q0.z, 7.5, her)); oma.zeige(PO, cam, t);
      if (zur < 1) { const kp = oma.kopfpunkt(), re = new V().setFromMatrixColumn(cam.matrixWorld, 0), ziel = kq.clone().add(cam.position.clone().sub(kq).normalize().multiplyScalar(0.55)).add(new V(0, 0.16 + 0.25 * (1 - ku) + sm8, 0)).addScaledVector(re, -0.02 - 0.3 * (1 - ku)), d = ziel.sub(kp).multiplyScalar((1 - zur) * vorn); oma.g.position.add(new V(d.x, Math.min(0.1, d.y), d.z)); oma.zeige(PO, cam, t); } }
    kuss.visible = t > tKu + 0.3;
    key.zeige({ sichtbar: false }, cam, t);
    // --- Ich-Haende: wollen die Haube oeffnen, zucken zurueck, taetscheln
    if (pov) { const vor = raus(t, tI + 0.05, tI + 0.4), weg = raus(t, tO - 0.05, tO + 0.15), pat = t > tAuf ? 0.05 * Math.abs(Math.sin((t - tAuf) * 14)) : 0; const Y = mi(mi(-1.3, -0.3, vor), -0.62, weg) + pat; ich.zeige({ l: { ziel: [mi(-0.42, -0.72, weg), Y], form: 'offen', von: [-0.7, -1.4] }, r: { ziel: [mi(0.42, 0.72, weg), Y + (weg ? pat : 0)], form: 'offen', von: [0.7, -1.4] } }, cam, t); } ich.g.visible = pov;
    lv.zeige(t - S.ab, cam, t, 10); zisch.zeige(t, cam); o.zeige(t, cam);
  } };
}
