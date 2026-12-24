// Einstellungen 0 bis 2a: Hydrant, Scheiben, Schlauch, Strafzettel, Feuerwache (ein Ort, Mittag)
import { THREE, V, Kamera, stoss, zitter, stadt, Scherben, Schlauch, Ding, LOOKS, variante, imWagen, bewegung, effekt, requisite, weich, misch, klemm, an, rasch, fall, feder, limo, Fahrzeug, Buehne, einstellung, gang, amWagen, linsenzettel, dalmatiner, hotdogwagen, spur, mische, posenspur, canvasTex, raeume } from './kralle_hilfe.js';

export const szenen = (plan) => [{ id: 'block', ab: 0, bau: block }];
const ENDX = -2.62, Z0 = 5.3;

function duftbaum() {
  const t = canvasTex(128, 170, (c) => { c.fillStyle = '#17141a'; c.fillRect(60, 0, 6, 40); const P = [[64, 24], [104, 74], [84, 72], [116, 116], [90, 114], [122, 150], [76, 150], [76, 166], [52, 166], [52, 150], [6, 150], [38, 114], [12, 116], [44, 72], [24, 74]]; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = '#1f9d4a'; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke(); c.fill(); c.fillStyle = '#fff'; c.font = '900 24px "Libre Franklin"'; c.textAlign = 'center'; c.fillText('FRESH', 64, 134); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.2), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide })); m.renderOrder = 3; return m;
}

function block(R, plan, S) {
  const w = (s, n) => plan.an(s, n), e = (s, n) => plan.ende(s, n);
  const o = stadt(R, { stimmung: 'tag' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'tag');
  const a = B.neu(limo()), dale = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' });
  const D = B.fig('dale'), F1 = B.fig('feuerwehr1'), F2 = B.fig('feuerwehr2'), C = B.fig('polizist');
  P.verbotsschild.position.set(0.0, 0.14, 6.62); P.verbotsschild.rotation.y = Math.PI / 2 - 0.12;
  raeume(o, [3.0, 6.0, -0.002, 0.006, 0.6, 2.6]); // Asphaltflicken
  const wagen = hotdogwagen(o); wagen.position.set(-9.4, 0.14, 8.1); B.L.push(wagen);
  // Zeiten
  const tSmash = w('smash'), tFen = w('windows'), cutB = w('firemen') + 0.1, cutC = w('and', 1) + 0.02, tWasser = w('car', 1) - 0.05, cutD = w('He', 2) - 0.05, tGriff = w('wipes') - 0.12, tMund = w('wipes') + 0.12, cutE = w('drives') - 0.05, tPapier = w('paper'), cutF = w('So', 2) - 0.06, tTor = w('week'), tBrems = w('firehouse');
  const xEin = (t) => ENDX - 9 * (1 - klemm((t + 0.6) / 1.26)) ** 2;   // Einfahrt
  // Effekte
  const fx = {
    qualm: effekt.reifenqualm({ quelle: [(t) => [xEin(t) - 1.4, 0, Z0 - 0.8], (t) => [xEin(t) + 1.4, 0, Z0 - 0.8]], t0: 0, t1: 0.6, art: 'dick', groesse: 0.8 }),
    rauch: effekt.rauch({ ort: [-9.4, 1.6, 8.1], t0: -5, art: 'schwarz', groesse: 1.5, hoehe: 5 }), feuer: effekt.flamme({ ort: [-9.4, 1.15, 8.1], t0: -5, laenge: 1.7, dicke: 0.55 }), feuer2: effekt.flamme({ ort: [-9.0, 1.15, 8.2], t0: -5, laenge: 1.2, dicke: 0.4 }),
    glasA: effekt.glasbruch({ ort: [ENDX + 0.32, 1.16, Z0 - 0.83], w: 0.86, h: 0.42, normale: [0.35, 0.1, -1], t0: tSmash, tempo: 4.6, netz: 0.075 }), glasB: effekt.glasbruch({ ort: [ENDX + 0.32, 1.22, Z0 + 0.83], w: 0.86, h: 0.42, normale: [0, 0.15, 1], t0: tFen, tempo: 3.2, netz: 0.08 }),
    qualm2: effekt.reifenqualm({ quelle: [(t) => [xWeg(t) - 1.4, 0, zWeg(t) - 0.8], (t) => [xWeg(t) - 1.4, 0, zWeg(t) + 0.8]], t0: cutE + 0.1, t1: cutE + 1.0, art: 'zart' }),
    funken: effekt.funken({ ort: (t) => [xWeg(t) - 5.2, 0.05, zWeg(t) - 1.6], t0: cutE + 0.35, dauer: 2.2, n: 160, richtung: [-1, 0.5, 0], tempo: 2.6 }),
    qualmFw: effekt.reifenqualm({ quelle: [[17.1, 0, 8.2], [18.9, 0, 8.2]], t0: tBrems - 0.4, t1: tBrems + 0.05, art: 'dick', groesse: 0.9, richtung: [0, 0, 1] }),
  };
  for (const k in fx) B.neu(fx[k]);
  const splitA = B.neu(new Scherben({ art: 'glas', ort: [ENDX + 0.32, 1.2, Z0 - 0.9], wurf: [1.3, 1.4, -3.6] })), splitB = B.neu(new Scherben({ art: 'glas', ort: [ENDX + 0.32, 1.2, Z0 + 0.6], wurf: [0.2, 1.2, -1.6], seed: 7 }));
  const schl = B.neu(new Schlauch({ r: 0.062, P: [[0, 0, 0], [1, 0, 0]] })), schl2 = B.neu(new Schlauch({ r: 0.062, P: [[0, 0, 0], [1, 0, 0]] })), baum = B.neu(duftbaum());
  const zet = B.neu(new Ding({ was: 'strafzettel' }, { licht: 'tag' })), zet2 = B.neu(new Ding({ was: 'strafzettel' }, { licht: 'tag' })), linse = linsenzettel(o.scene), hut = B.neu(new Ding({ hut: 'polizei' }, { licht: 'tag' }));
  const lz = B.neu(new Fahrzeug('feuerwehr', { umlicht: 14, ...{ glasFront: 0.35, glasSeite: 0.4 } })), hund = B.neu(dalmatiner({ licht: 'tag' })), G1 = imWagen(lz, LOOKS.feuerwehr1, 'fahrer', { licht: 'tag' });
  const wasser = B.neu(effekt.wasserstrahl({ ort: [0, 0.75, 5.95], richtung: [0.5, 1, -0.5], tempo: 4, t0: tWasser, t1: tWasser + 0.5 }));
  // Wegfahrt: vom Bordstein in die Spur, dann Vollgas auf die Kamera zu
  function xWeg(T) { const t = Math.max(0, T - cutE - 0.1); return ENDX + (t < 1.6 ? 2.9 * t * t : 7.424 + 9.28 * (t - 1.6)); }
  function zWeg(T) { return misch(Z0, 1.2, weich(cutE + 0.15, cutE + 1.35, T)); }
  const parkt = (x, z, q = {}, t = 0) => { a.g.position.set(x, 0.07, z); a.g.rotation.set(-0.087, 0, 0); a.zeige({ strecke: x, ...q }, t); };
  const immer = (T) => { B.an(wagen); };

  // 0a: Einparken, Dale schlendert auf die Kamera zu
  const s0a = (t) => {
    const b = bewegung(xEin, t), auf = weich(0.5, 0.68, t) - weich(1.15, 1.4, t), raus = t > 0.66;
    B.an(a, fx.qualm, fx.rauch, fx.feuer, fx.feuer2); parkt(b.x, Z0, { nick: b.nick * 1.2 + 0.05 * stoss(t, 0.62, 0.5, 4), bremslicht: b.brems, licht: 1, tuerFL: auf, federn: 0.05 * Math.sin(klemm((t - 0.1) / 0.18) * 3.14) }, t);
    if (t < 0.3) { a.g.position.y += 0.1 * Math.sin(klemm(t / 0.26) * 3.14); a.g.rotation.x = -0.087 * klemm(t / 0.2); }
    P.verbotsschild.position.set(-1.0, 0.14, 6.42);
    cam.stelle([[0, [2.2, 0.62, 6.2], [-3, 1.2, 5.42], 56], [0.5, [2.45, 0.66, 6.15], [-3, 1.22, 5.35], 55], [0.72, [2.6, 0.72, 6.0], [-3, 1.22, 5.1], 54], [0.98, [3.15, 0.95, 5.55], [-2, 1.18, 4.72], 53, 'sanft'], [1.4, [3.35, 1.05, 5.35], [-2, 1.24, 4.82], 52], [2.3, [3.2, 1.2, 5.1], [-2, 1.3, 4.9], 50]], t, { schlag: 1.4 * stoss(t, 0.6, 0.35, 9) });
    if (!raus) dale.zeige({ gesicht: 'dreist', lenk: 0.3 * Math.sin(t * 9) }, cam, t); else dale.zeige({ sichtbar: false }, cam, t);
    if (raus) { const u = klemm((t - 0.66) / 0.24), g = Math.max(0, t - 0.95), x = misch(ENDX + 0.35, ENDX + 1.0, u) + Math.min(1.95 * g, 1.98 + 0.12 * Math.max(0, g - 1.0)), z = misch(Z0 - 0.7, 3.95, u) + 0.72 * weich(0.95, 1.7, t), h = 0.55 * Math.sin(u * 3.14);
      const lauf = x - ENDX;
      B.stell(D, [x, h * 0.8, z], u < 1 ? { haltung: 'fliegt', gesicht: 'freude' } : posenspur([[0, { haltung: 'geht', laufphase: gang(lauf), gesicht: 'dreist', arme: { l: 'inhueften' }, gier: 0.1 }], [1.95, { haltung: 'inhueften', gesicht: 'dreist', schaut: cam, kopfneig: 0.08 }, 0.2]], t)); }
    if (t > 1.35) { const q = (t - 1.35) * 6.2; B.stell(F1, [-15.5 + q, 0, 3.0], { haltung: 'rennt', laufphase: gang(q, true), gesicht: 'schreck', haelt: 'axt' }); B.stell(F2, [-17 + q, 0, 3.7], { haltung: 'rennt', laufphase: gang(q + 0.6, true), gesicht: 'streng', haelt: 'axt' }); }
  };
  // 0b: Scheiben
  const s0b = (t, T) => {
    B.an(a, fx.glasA, fx.glasB, splitA, splitB, fx.rauch, fx.feuer); const r = stoss(T, tSmash, 0.35, 9) + 0.7 * stoss(T, tFen, 0.35, 9);
    parkt(ENDX, Z0, { bruchFL: T >= tSmash ? 1 : 0, bruchFR: T >= tFen ? 1 : 0, roll: 0.02 * r, licht: 1, blinker: 'warn' }, T);
    splitA.zeige(T - tSmash); splitB.zeige(T - tFen);
    cam.stelle([[0, [ENDX + 1.75, 1.5, Z0 - 4.0], [ENDX - 0.2, 1.22, Z0 - 1.0], 48], [tSmash - S0b, [ENDX + 1.6, 1.46, Z0 - 3.8], [ENDX - 0.18, 1.22, Z0 - 1.0], 47], [tSmash - S0b + 0.25, [ENDX + 1.45, 1.42, Z0 - 3.6], [ENDX - 0.05, 1.22, Z0 - 0.9], 47], [tFen - S0b, [ENDX + 0.75, 1.32, Z0 - 2.9], [ENDX + 0.3, 1.24, Z0], 44], [cutC - S0b + 0.1, [ENDX + 0.4, 1.26, Z0 - 2.3], [ENDX + 0.25, 1.2, Z0 + 1], 46]], t, { schlag: 1.6 * r });
    dale.zeige({ sichtbar: false }, cam, T);
    const hu = weich(S0b, tSmash - 0.11, T), zu = fall(tSmash - 0.11, tSmash, T), rueck = weich(tSmash + 0.12, tSmash + 0.4, T), w0 = misch(misch(-1.5, -2.2, hu), 0.15, zu) - 0.9 * rueck, hy = misch(misch(1.6, 2.05, hu), 1.12, zu) + 0.35 * rueck, hx = misch(misch(0.2, 0.34, hu), -0.52, zu) + 0.3 * rueck;
    B.stell(F1, [ENDX - 0.78, 0, Z0 - 1.5], { haltung: 'breit', richtung: -1, koerper: -0.7, gesicht: T < tSmash ? 'zorn' : rueck > 0.5 ? 'dreist' : 'zorn', hand: { l: { ziel: [hx, hy], winkel: -w0 * 0.55 }, r: { ziel: [hx + 0.24, hy - 0.14] } }, haelt: { l: { was: 'axt', gross: 1.15, winkel: 0, spiegel: true } }, neigung: -0.1 - 0.18 * zu + 0.15 * rueck });
    const v2 = fall(tFen - 0.12, tFen, T), h2 = weich(tSmash + 0.1, tFen - 0.12, T), r2 = weich(tFen + 0.1, tFen + 0.35, T); B.stell(F2, [ENDX + 0.55, 0.14, Z0 + 1.75], { haltung: 'breit', richtung: 0.4, gesicht: T < tFen ? 'zorn' : 'freude', hand: { r: { ziel: [misch(0.5, 0.2, v2), misch(misch(1.5, 2.0, h2), 1.15, v2) + 0.4 * r2], winkel: misch(-0.4, 1.2, v2) - 0.9 * r2 } }, haelt: { r: 'axt' } });
  };
  // 0c: Kamera faehrt mit der Schlauchkupplung durch beide Fenster, dann zu Dale
  const bahn = new THREE.CatmullRomCurve3([[ENDX + 1.4, 0.75, 0.6], [ENDX + 0.9, 1.25, 2.6], [ENDX + 0.2, 1.08, Z0 - 0.95], [ENDX + 0.24, 0.98, Z0], [ENDX + 0.22, 1.09, Z0 + 0.92], [ENDX + 0.75, 0.62, Z0 + 1.42], [-0.95, 0.42, 6.62], [-0.32, 0.6, 6.25], [-0.15, 0.66, 5.99]].map((p) => new V(...p)), false, 'centripetal'), LN = 40, BP = bahn.getSpacedPoints(LN);
  const schlauchBis = (u, l = schl) => { const n = Math.max(2, Math.floor(u * LN) + 1), L = BP.slice(0, n).map((p) => p.toArray()); L.push(bahn.getPointAt(klemm(u, 0.001, 1)).toArray()); L[0] = [ENDX + 1.4, 0.75, 0.6]; return [[ENDX - 3.5, 0.06, -2.6], [ENDX - 1, 0.06, -1.4], ...L.filter((_, i) => i % 3 === 0 || i === L.length - 1)]; };
  const s0c = (t, T) => {
    B.an(a, schl, fx.rauch, fx.feuer, baum); const u = klemm((T - cutC) / (tWasser - 0.08 - cutC)), us = misch(0.2, 1, u * u * (3 - 2 * u)), voll = weich(tWasser, tWasser + 0.22, T);
    parkt(ENDX, Z0, { bruchFL: 1, bruchFR: 1, licht: 1, blinker: 'warn' }, T); dale.zeige({ sichtbar: false }, cam, T);
    schl.zeige({ P: schlauchBis(us), voll, wandern: 0, zittern: voll }, T); if (T > tWasser) B.an(wasser);
    const k = bahn.getPointAt(klemm(us)), imAuto = klemm((k.z - (Z0 + 0.15)) * 6); // Baum haengt am Spiegel, bis die Kupplung vorbeikommt
    const sp = a.punkt('innenspiegel').getWorldPosition(new V()); baum.position.set(misch(sp.x - 0.05, k.x, imAuto), misch(sp.y - 0.12, k.y - 0.14, imAuto), misch(Z0, k.z, imAuto)); baum.rotation.set(0, 0.5, 0.5 * Math.sin(T * 14) * (0.3 + imAuto));
    const hz = (z) => cutC + (tWasser - cutC) * z - S0c;
    cam.stelle([[0, [ENDX + 0.4, 1.26, Z0 - 2.3], [ENDX + 0.25, 1.2, Z0 + 1], 50], [hz(0.42), [ENDX + 0.12, 1.2, Z0 - 1.0], [ENDX + 0.2, 1.1, Z0 + 1.2], 62, 'linear'], [hz(0.68), [ENDX + 0.12, 1.19, Z0 + 0.4], [ENDX + 0.6, 1.06, Z0 + 2], 64, 'linear'], [hz(0.95), [ENDX - 0.1, 1.5, Z0 + 1.55], [-0.2, 0.8, 6.35], 56, 'linear'], [hz(1.18), [ENDX - 0.1, 1.5, Z0 + 1.6], [-0.2, 0.85, 6.35], 52], [cutD - S0c - 0.14, [ENDX + 0.1, 1.5, Z0 + 1.2], [ENDX + 1.72, 1.4, 8.4], 50], [cutD - S0c, [ENDX + 0.15, 1.5, Z0 + 1.25], [ENDX + 1.68, 1.4, 8.4], 49]], t, { schlag: 0.8 * stoss(T, tWasser, 0.3, 10) });
    B.stell(D, [ENDX + 1.75, 0.14, 8.6], { haltung: 'haelt', gesicht: T < tWasser + 0.1 ? 'zufrieden' : 'dreist', haelt: { r: 'eis' }, hand: { r: { ziel: [0.28, 1.2 + 0.08 * Math.sin(T * 7)], vor: true } }, arme: { l: 'inhueften' }, schaut: cam, stoss: 0.15 * stoss(T, tWasser + 0.05) });
  };
  // 1a: Zettel, Mund abwischen
  const s1a = (t, T) => {
    B.an(a, schl, fx.rauch, fx.feuer); parkt(ENDX, Z0, { bruchFL: 1, bruchFR: 1, licht: 1, blinker: 'warn' }, T); dale.zeige({ sichtbar: false }, cam, T); schl.zeige({ P: schlauchBis(1), voll: 1, zittern: 0.6 }, T);
    cam.stelle([[0, [ENDX + 4.15, 1.3, 9.15], [ENDX + 0.68, 1.22, 6.8], 48], [cutE - cutD, [ENDX + 3.85, 1.36, 9.1], [ENDX + 0.72, 1.26, 6.85], 44]], t);
    const wi = a.punkt('wischer').getWorldPosition(new V()), g = weich(tGriff - 0.14, tGriff, T), weg = T > tGriff, m = weich(tGriff + 0.03, tMund, T), ab = weich(w('ticket') + 0.02, w('ticket') + 0.24, T), wisch = Math.sin((T - tMund) * 26) * (T > tMund && ab < 0.01 ? 1 : 0);
    zet.g.position.copy(wi).add(new V(0.12, 0.13, 0.75)); if (!weg) zet.zeige({ gross: 1.25, dreh: 0.2 + 0.05 * Math.sin(T * 20) }, cam, T); else zet.zeige({ sichtbar: false }, cam, T);
    const mundz = [0.1 + 0.11 * wisch, 1.2 + 0.02 * wisch], tasche = [0.34, 0.66], hand = weg ? { ziel: [misch(misch(-0.1, mundz[0], m), tasche[0], ab), misch(misch(1.05, mundz[1], m), tasche[1], ab)], vor: ab < 0.5, winkel: 0.5 * wisch } : { ziel: g > 0.02 ? zet.g.position.clone() : [0.3, 0.8] };
    B.stell(D, [ENDX + 1.5, 0.14, 7.2], { haltung: 'steht', richtung: 0.25, gesicht: T < tMund ? 'dreist' : ab < 0.4 ? { art: 'zufrieden', augen: 'zu', mund: 'grinsen' } : 'dreist', haelt: { r: weg && ab < 0.9 ? { was: 'strafzettel', gross: 1.0 } : null, l: 'eis' }, hand: { r: hand, l: { ziel: [-0.66, 0.98 + 0.02 * Math.sin(T * 5)] } }, kopfneig: 0.06 * wisch, gier: T < tGriff ? 0.5 : -0.1 });
    B.stell(C, [ENDX + 0.12, 0.14, 7.35], posenspur([[0, { haltung: 'inhueften', richtung: 0.5, gesicht: 'streng' }], [tMund + 0.1, { haltung: 'steht', arme: { r: 'zeigt', l: 'inhueften' }, richtung: 0.6, gesicht: 'schreck' }, 0.15], [w('ticket') + 0.05, { haltung: 'fassungslos', richtung: 0.5 }, 0.2]], T));
  };
  // 1b: Dale faehrt auf die Kamera zu, Feuerwehrmann haengt am Schlauch
  const s1b = (t, T) => {
    const b = bewegung(xWeg, T), x = b.x, z = zWeg(T), gier = -Math.atan2(zWeg(T + 0.03) - zWeg(T - 0.03), Math.max(0.2, xWeg(T + 0.03) - xWeg(T - 0.03))), auf = weich(cutE + 0.1, cutE + 0.8, T);
    B.an(a, schl, schl2, fx.qualm2, fx.funken, fx.rauch, fx.feuer);
    a.g.position.set(x, 0.07 * (1 - auf), z); a.g.rotation.set(-0.087 * (1 - auf), gier, 0, 'YXZ'); a.zeige({ strecke: x, nick: b.nick + 0.01 * Math.sin(T * 17), lenk: -gier * 0.8, bruchFL: 1, bruchFR: 1, licht: 1, zittern: 0.4 }, T);
    const L = (dx, dy, dz) => amWagen(a, dx, dy, dz).toArray(), zug = klemm((x - ENDX) / 1.5), fx0 = Math.min(x - 5.4, x - 5.4), fm = [Math.max(ENDX - 3.2, x - 5.1), 0.02, z - 1.75 + 0.25 * Math.sin(T * 3)];
    schl.zeige({ P: [[fm[0] + 0.25, 0.98, fm[2]], [fm[0] + 1.2, misch(0.5, 0.95, zug), fm[2] - 0.05], L(-1.2, 1.0, -1.45), L(0.15, 1.05, -0.98), L(0.3, 0.97, 0), L(0.15, 1.05, 0.98), L(-1.2, 0.7, 1.4), L(-2.6, 0.25 + 0.2 * Math.abs(Math.sin(T * 9)), 1.55), L(-4.2, 0.1 + 0.25 * Math.abs(Math.sin(T * 9 + 1)), 1.3)], voll: 0.7, zittern: 0.8 }, T); schl2.g.visible = false;
    const kx = Math.max(x + misch(7.6, 5.9, weich(cutE + 0.6, cutF - 0.3, T)), 4.9);
    cam.stelle([[0, [kx, 1.35, misch(z, 2.1, weich(cutE, cutE + 0.6, T))], [x + 0.4, 1.12, z + 0.35], 48]], 0, { wackeln: 0.02 });
    dale.zeige({ gesicht: T < tPapier ? 'freude' : 'dreist', lenk: 0.12 * Math.sin(T * 6), schaut: cam }, cam, T);
    B.stell(F1, fm, { haltung: 'gelehnt', beine: 'gelehnt', richtung: 0.75, dreh: -0.5 * zug, versatz: [0, 0], gesicht: 'panik', hand: { r: { ziel: new V(fm[0] + 0.35, 0.98, fm[2]) }, l: { ziel: new V(fm[0] + 0.1, 0.9, fm[2]) } }, hutversatz: [-0.1, -0.35 - 0.15 * Math.sin(T * 11), -0.2], sprechen: 0.6 + 0.4 * Math.sin(T * 13), wind: -1 });
    // Polizist mit zweitem Zettel als Stoppschild
    const cx = 4.4, cz = 2.72, ho = weich(cutE + 0.35, cutE + 0.6, T), tr = w("can't") + 0.18, los = T > tr, vb = x + 2.2 > cx;
    B.stell(C, [cx, 0, cz], { haltung: 'breit', richtung: los ? 0 : 0.35, gesicht: los ? 'schreck' : 'streng', arme: { l: los ? 'haengt' : 'inhueften' }, hand: { r: { ziel: [misch(0.5, 0.42, ho), misch(0.9, 2.02, ho)] } }, haelt: { r: los ? null : { was: 'strafzettel', gross: 1.7 } }, wind: vb ? 1 : 0, hutversatz: los ? [0.1, -0.3 * klemm((T - tr) * 3), 0.2] : undefined, sprechen: ho > 0.5 && !los ? 0.7 : 0 });
    const f = klemm((T - tr) / (cutF - 0.16 - tr)); // Flug zur Linse
    if (los && f < 0.93) { const c = cam.position, s = new V(cx, 2.05, cz), d = cam.getWorldDirection(new V()), q = c.clone().addScaledVector(d, 0.8), u = f * f * (3 - 2 * f); zet2.g.position.copy(s.lerp(q, u)).add(new V(0, 0.5 * Math.sin(f * 3.14) + 0.12 * Math.sin(f * 20), 0.3 * Math.sin(f * 9) * (1 - f))); zet2.zeige({ dreh: 7 * (1 - f) + 0.4 * Math.sin(f * 22), gross: 1.7 }, cam, T); } else zet2.zeige({ sichtbar: false }, cam, T);
    const k = klemm((T - (cutF - 0.2)) / 0.13); linse.zeige(cam, { an: k > 0, x: 0.06 * (1 - k), y: 0.02, b: misch(0.35, 1.5, rasch(0, 1, k)), h: misch(0.35, 1.28, rasch(0, 1, k)), dreh: misch(0.5, 0.05, k) });
  };
  // 2a: Feuerwache
  const s2a = (t, T) => {
    const zf = (T) => 14.6 - (14.6 - 7.96) * (1 - (1 - an(tTor + 0.08, tBrems, T)) ** 2) ; const v = klemm((zf(T - 0.03) - zf(T + 0.03)) / 0.06 / 14), g = (zf(T + 0.03) - 2 * zf(T) + zf(T - 0.03)) / 0.0009;
    B.an(a, lz, fx.qualmFw); parktHier(18.1, 3.55, T); P.wache.tor(weich(cutF - 0.1, tTor + 0.05, T));
    lz.g.position.set(18.0, 0.0, zf(T)); lz.g.rotation.set(0, Math.PI / 2, 0); lz.zeige({ strecke: -zf(T), licht: 2, blaulicht: true, nick: klemm(-g * 0.002, -0.05, 0.02) - 0.05 * stoss(T, tBrems - 0.02, 0.5, 3), bremslicht: 1, leiter: 0 }, T);
    cam.stelle([[0, [16.3, 1.45, -3.0], [18.6, 2.1, 6], 51], [tBrems - cutF, [16.35, 1.5, -2.3], [18.2, 2.0, 6], 50], [w('then', 1) - cutF, [16.3, 1.5, -1.8], [17.75, 1.9, 6], 48]], t, { schlag: 1.5 * stoss(T, tBrems - 0.05, 0.4, 8) });
    dale.zeige({ sichtbar: false }, cam, T); G1.zeige({ gesicht: T < tBrems + 0.1 ? 'schreck' : 'wut', schaut: D.g, sprechen: T > tBrems + 0.1 ? 0.8 : 0 }, cam, T);
    B.stell(D, [16.62, 0, 2.25], posenspur([[0, { haltung: 'lehnt', richtung: 0.15, gesicht: 'dreist', brille: null, haelt: { l: 'zeitung' }, arme: { r: 'inhueften' } }], [tBrems - 0.08, { haltung: 'schultert', richtung: 0.2, gesicht: 'unschuld' }, 0.15]], T));
    const hp = lz.punkt('dach').getWorldPosition(new V()); hund.g.position.set(17.35, 2.76, zf(T) - 2.6); hund.zeige({ gross: 1.5, kopf: T > tBrems ? Math.sin((T - tBrems) * 7.5) : 0 }, cam, T);
    const k = weich(cutF, cutF + 0.3, T); linse.zeige(cam, { an: k < 1, x: 0.4 * k + 1.0 * k * k, y: 0.02 + 0.5 * k * k, b: 1.5 - 0.6 * k, h: 1.28 - 0.5 * k, dreh: 0.05 + 1.2 * k });
  };
  const parktHier = (x, z, T) => { a.g.position.set(x, 0, z); a.g.rotation.set(0, 0, 0); a.zeige({ strecke: x, licht: 1, blinker: 'warn', roll: 0.012 * stoss(T, tBrems, 0.6, 3) }, T); };
  const S0b = cutB, S0c = cutC;
  const L = [[0, s0a], [cutB, s0b], [cutC, s0c], [cutD, s1a], [cutE, s1b], [cutF, s2a]];
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); immer(T); P.verbotsschild.position.set(0.0, 0.14, 6.62); linse.zeige(cam, { an: false }); P.wache.tor(0); einstellung(L, T); B.figuren(cam, T); for (const k in fx) if (fx[k].g.visible) fx[k].zeige(T, cam); if (wasser.g.visible) wasser.zeige(T, cam); o.zeige(T, cam);
  } };
}
