// Fahrt 1 (0 bis "So the next week"): EINE Fahrt. Aus der Hoehe die Hauptstrasse hinunter, Dale schwingt vor den Hydranten, Loeschzug,
// Scheiben, Schlauch durch den Wagen, Strafzettel als Serviette, Hechtsprung durchs Fenster, Wegfahrt die Strassenflucht hinunter.
import { THREE, V, Kamera, stoss, stadt, Scherben, Schlauch, Ding, LOOKS, imWagen, bewegung, effekt, weich, misch, klemm, fall, limo, Fahrzeug, Buehne, gang, amWagen, spur, posenspur, raeume, baumweg } from './kralle_hilfe.js';
import { fliege, weg, leute, querverkehr, fernverkehr, welt } from './kralle_a1.js';

export const szenen = (plan) => [{ id: 'block', ab: 0, bau: block }];
const ENDX = -2.62, Z0 = 4.8;

function block(R, plan) {
  const w = (s, n) => plan.an(s, n), o = stadt(R, { stimmung: 'tag', schatten: 30 }), P = o.punkte, cam = new Kamera(52), B = new Buehne(o, 'tag'); welt(o, 'stadt', [[-24, 14, -9.6, 9.6]], { gasse: true }).reaktion(plan.an('smash') - 0.05, [-2, 1, 4]);
  o.fokusWeite = 9;
  const a = B.neu(limo()), dale = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' }), D = B.fig('dale'), F1 = B.fig('feuerwehr1'), F2 = B.fig('feuerwehr2'), C = B.fig('polizist'), C2 = B.fig('polizist2');
  const lz = B.neu(new Fahrzeug('feuerwehr', { umlicht: 10, glasFront: 0.35, glasSeite: 0.4 }));
  P.verbotsschild.position.set(1.5, 0.14, 5.75); P.verbotsschild.scale.setScalar(1.15); P.verbotsschild.rotation.y = -Math.PI / 2 - 0.25;
  raeume(o, [3.0, 6.0, -0.002, 0.006, 0.6, 2.6]);                      // Asphaltflicken
  raeume(o, [-7.3, -5.6, 0.1, 6, 5.4, 6.7]); raeume(o, [-9.1, -8.3, 0.1, 2, 5.4, 6]); raeume(o, [-10.1, -9.1, 0.1, 2, 5.6, 6.6]); // Laterne, Parkuhr, Papierkorb im Kamerapfad
  P.ampel.stelle('gruen');
  // Zeiten
  const tHalt = w('hydrant') - 0.05, tSmash = w('smash'), tFen = w('windows'), tRun = w('and', 1), tWasser = w('car', 1) - 0.05, tGriff = w('wipes') - 0.1, tMund = w('wipes') + 0.12, tTick = w('ticket'), tSprung = w('and', 2) - 0.16, tLos = w('drives') + 0.04, tPap = w('paper'), tStop = w('stop', 1), ende = w('So', 2);
  // Einfahrt des Wagens: Spur -> Bordstein
  const xEin = (t) => ENDX - 13 * (1 - klemm((t + 0.25) / (tHalt + 0.25))) ** 2, zEin = (t) => misch(1.7, Z0, weich(-10.6, -3.4, xEin(t)));
  const xWeg = (T) => ENDX + 2.75 * Math.max(0, T - tLos) ** 2, zWeg = (T) => misch(Z0, 1.35, weich(-2.2, 3.2, xWeg(T)));
  const xLz = (t) => 5.4 + 26 * (1 - klemm((t + 0.35) / 1.95)) ** 2;
  // Brand im Haus nebenan
  const FE = [5.95, 6.3, 9.2], fx = {
    rauch: effekt.rauch({ ort: [FE[0], FE[1] + 0.6, 8.9], t0: -6, art: 'schwarz', groesse: 2.4, hoehe: 9, dichte: 1, wind: [0.35, 0, -0.5] }), feuer: effekt.flamme({ ort: [FE[0] - 0.25, FE[1] - 0.75, 9.0], t0: -6, t1: 99, laenge: 2.3, dicke: 0.6 }), feuer2: effekt.flamme({ ort: [FE[0] + 0.4, FE[1] - 0.75, 9.0], t0: -6, t1: 99, laenge: 1.6, dicke: 0.45 }),
    qualm: effekt.reifenqualm({ quelle: [(t) => [xEin(t) - 1.4, 0, zEin(t) - 0.8], (t) => [xEin(t) - 1.4, 0, zEin(t) + 0.8]], t0: 0, t1: tHalt, art: 'dick', groesse: 0.8 }),
    glasA: effekt.glasbruch({ ort: [ENDX + 0.32, 1.16, Z0 - 0.83], w: 0.86, h: 0.42, normale: [-0.35, 0.15, -1], t0: tSmash, tempo: 4.6, netz: 0.075 }), glasB: effekt.glasbruch({ ort: [ENDX + 0.32, 1.22, Z0 + 0.83], w: 0.86, h: 0.42, normale: [-0.3, 0.3, 1], t0: tFen, tempo: 3.6, netz: 0.08 }),
    qualm2: effekt.reifenqualm({ quelle: [(t) => [xWeg(t) - 1.4, 0, zWeg(t) - 0.8], (t) => [xWeg(t) - 1.4, 0, zWeg(t) + 0.8]], t0: tLos, t1: tLos + 1.0, art: 'dick', groesse: 0.7 }),
    brunnen: effekt.hydrant({ ort: [0, 0.72, 5.95], hoehe: 3.4, t0: tLos + 0.12, boden: 0.14 }),
    zettel: effekt.zettelsturm({ art: 'explosion', ort: [5.2, 1.9, 2.5], t0: tStop + 0.02, n: 26, hoch: 2.2, weit: 1.6 }),
  };
  for (const k in fx) B.neu(fx[k]);
  const splitA = B.neu(new Scherben({ art: 'glas', ort: [ENDX + 0.32, 1.2, Z0 - 0.9], wurf: [-1.3, 1.4, -3.2] }));
  const schl = B.neu(new Schlauch({ r: 0.068, P: [[0, 0, 0], [1, 0, 0]] })), zet = B.neu(new Ding({ was: 'strafzettel' }, { licht: 'tag' }));
  const quer = querverkehr(o), fern = fernverkehr(o, [{ z: 1.6, v: 8, n: 3 }, { z: -1.6, v: -8, n: 6 }], [[-80, 46]]);
  const pass = leute(B, [[0, 21, 7.6, -1.1], [3, 6.5, -7.4, 1.0], [5, 15, -7.9, -1.2], [2, -4, -7.2, 1.15], [6, 29, 7.9, -1.0], [8, 24, -7.3, 1.1]]);
  // Schaulustige am Brandhaus
  const gaff = [[1, 10.6, 7.6], [4, 11.8, 7.0], [7, 9.4, 7.0]].map(([i, x, z]) => { const f = B.fig(LOOKS['passant' + (i + 1)] || LOOKS.oma); return { f, x, z }; });
  // Schlauch: vom Loeschzug zum Fahrerfenster, durch den Wagen, zum Hydranten
  const BODEN = [[3.6, 0.95, -0.35], [2.7, 0.12, 0.5], [1.0, 0.07, 1.5], [-0.5, 0.16, 2.6], [-1.15, 0.85, 3.25]];
  const bahn = new THREE.CatmullRomCurve3([[-1.15, 0.85, 3.25], [ENDX + 0.75, 1.28, 3.95], [ENDX + 0.3, 1.12, Z0 - 0.95], [ENDX + 0.24, 1.0, Z0], [ENDX + 0.22, 1.1, Z0 + 0.92], [ENDX + 0.65, 0.5, Z0 + 1.5], [-1.35, 0.22, 6.65], [-0.75, 0.3, 6.6], [-0.3, 0.58, 6.3], [-0.12, 0.66, 6.05]].map((p) => new V(...p)), false, 'centripetal'), LN = 40, BP = bahn.getSpacedPoints(LN);
  const schlauchBis = (u) => { const n = Math.max(2, Math.floor(u * LN) + 1), L = BP.slice(1, n).map((p) => p.toArray()); L.push(bahn.getPointAt(klemm(u, 0.02, 1)).toArray()); return [...BODEN, ...L.filter((_, i) => i % 3 === 2 || i === L.length - 1)]; };

  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); B.an(lz, fx.rauch, fx.feuer, fx.feuer2, a);
    const ds = 0.35 * Math.max(0, stoss(T, tHalt, 0.4, 5)) + 0.5 * stoss(T, tSmash, 0.3, 7) + 0.35 * stoss(T, tFen, 0.3, 7);
    fliege(cam, [[0, [-27, 9.4, -2.0], [0, 3.9, 3.6], 54], [1.05, [-16.0, 5.0, -2.2], [-1, 2.1, 3.7], 52], [tSmash, [-10.4, 2.5, -1.0], [-2.4, 1.6, 3.8], 50], [tRun + 0.12, [-11.2, 2.5, 3.4], [-1.8, 1.5, 4.9], 50], [tWasser + 0.1, [-9.7, 2.05, 7.5], [-0.8, 1.45, 6.1], 50], [tMund + 0.3, [-8.5, 1.85, 7.9], [-0.8, 1.45, 6.6], 49], [tLos + 0.35, [-8.6, 2.5, 6.6], [2, 1.75, 5.0], 50], [tStop, [-8.4, 4.0, 4.0], [8, 2.7, 2.6], 52], [ende, [-7.8, 6.6, 1.8], [16, 4.2, 1.8], 54]], T, { schlag: ds });
    // Wagen
    const weggefahren = T >= tLos - 0.02;
    if (!weggefahren) {
      const b = bewegung(xEin, T), z = zEin(T), dx = xEin(T + 0.02) - xEin(T - 0.02), gier = dx > 1e-3 ? -Math.atan2(zEin(T + 0.02) - zEin(T - 0.02), dx) : 0, auf = weich(-3.9, -2.8, b.x), sprung = tSprung < T ? stoss(T, tLos - 0.1, 0.4, 4) : 0;
      a.g.position.set(b.x, 0.07 * auf + 0.07 * Math.sin(klemm((T - tHalt + 0.2) / 0.2) * 3.14), z); a.g.rotation.set(-0.087 * auf, gier, 0, 'YXZ');
      const r = stoss(T, tSmash, 0.35, 9) + 0.7 * stoss(T, tFen, 0.35, 9);
      a.zeige({ strecke: b.x, lenk: T < 0.7 ? -0.35 : 0.1, nick: b.nick * 1.2 + 0.05 * stoss(T, tHalt, 0.5, 4), bremslicht: T < tHalt + 0.3 ? 1 : 0, licht: 1, blinker: T > tHalt ? 'warn' : 0, tuerFL: weich(tHalt + 0.04, tHalt + 0.2, T) - weich(tHalt + 0.62, tHalt + 0.8, T), roll: 0.02 * r + 0.02 * sprung, bruchFL: T >= tSmash ? 1 : 0, bruchFR: T >= tFen ? 1 : 0 }, T);
    } else {
      const b = bewegung(xWeg, T), z = zWeg(T), dx = xWeg(T + 0.03) - xWeg(T - 0.03), gier = -Math.atan2(zWeg(T + 0.03) - zWeg(T - 0.03), Math.max(0.25, dx)), ab = weich(-2.5, -0.6, b.x);
      a.g.position.set(b.x, 0.07 * (1 - ab), z); a.g.rotation.set(-0.087 * (1 - ab), gier, 0, 'YXZ'); a.zeige({ strecke: b.x, nick: 0.03, lenk: -gier * 0.8, bruchFL: 1, bruchFR: 1, licht: 1, zittern: 0.4 }, T);
    }
    if (T < tHalt + 0.08) dale.zeige({ gesicht: 'dreist', lenk: 0.3 * Math.sin(T * 9) }, cam, T); else if (T > tLos - 0.04) dale.zeige({ gesicht: 'freude', lenk: 0.1 * Math.sin(T * 6), arme: { l: 'winkt' } }, cam, T); else dale.zeige({ sichtbar: false }, cam, T);
    // Dale: steigt aus, schlendert ums Heck, holt sich ein Eis, wischt den Mund ab, hechtet durchs Fenster
    const t0 = tHalt + 0.06, tl = t0 + 0.3, tR = tFen - 0.05, tE = tWasser + 0.05;
    const G = [[tl, [-3.0, 0, 3.75]], [tl + 0.85, [-5.5, 0, 3.2]], [tR, [-5.51, 0, 3.21]], [tR + 0.5, [-5.9, 0, 5.0]], [tR + 0.95, [-5.2, 0.14, 7.0]], [tE + 0.12, [-2.55, 0.14, 7.55]]];
    if (T > t0 && T < tl) { const u = klemm((T - t0) / 0.3); B.stell(D, [misch(ENDX + 0.35, -3.0, u), 0.45 * Math.sin(u * 3.14), misch(Z0 - 0.7, 3.75, u)], { haltung: 'jubelt', beine: 'springt', gesicht: 'freude' }); }
    else if (T >= tl && T < tSprung) {
      const g = weg(G, T), eis = T > tR + 0.62, still = g.v < 0.4, wi = T > tGriff, m = weich(tGriff + 0.02, tMund, T), ab = weich(tTick + 0.02, tTick + 0.2, T), wisch = Math.sin((T - tMund) * 24) * (T > tMund && ab < 0.01 ? 1 : 0);
      let pose;
      if (T < tR && still) pose = { haltung: 'inhueften', richtung: -0.25, schaut: cam, gesicht: T > tSmash + 0.05 && T < tSmash + 0.35 ? 'schreck' : 'dreist', stoss: 0.15 * stoss(T, tSmash + 0.03, 0.4, 5), kopfneig: 0.06 };
      else if (T < tE + 0.12) pose = { haltung: 'geht', nach: g.nach, laufphase: gang(g.s, g.v > 3), gesicht: 'dreist', gier: g.v ? undefined : 0, haelt: eis ? { r: 'eis' } : undefined, hand: eis ? { r: { ziel: [0.36, 1.2 + 0.05 * Math.sin(T * 12)], vor: true } } : undefined, arme: eis ? { l: 'inhueften' } : undefined };
      else pose = { haltung: 'steht', richtung: 0.2, gesicht: T < tMund ? { art: 'zufrieden', mund: 'grinsen' } : ab < 0.4 ? { art: 'zufrieden', augen: 'zu', mund: 'grinsen' } : 'dreist', schaut: T < tGriff - 0.05 ? cam : undefined, haelt: { l: 'eis', r: wi && ab < 0.9 ? { was: 'strafzettel', gross: 1.15 } : null }, hand: { l: { ziel: [-0.6, 1.0 + 0.12 * Math.max(0, Math.sin(T * 7)) * (wi ? 0 : 1)] }, r: wi ? { ziel: [misch(misch(0.72, 0.1 + 0.11 * wisch, m), 0.34, ab), misch(misch(1.2, 1.2 + 0.02 * wisch, m), 0.66, ab)], vor: ab < 0.5, winkel: 0.5 * wisch } : { ziel: [0.36 + 0.36 * weich(tGriff - 0.2, tGriff, T), 0.8 + 0.4 * weich(tGriff - 0.2, tGriff, T)] } }, kopfneig: 0.06 * wisch, gier: T < tGriff ? 0.45 : -0.1 };
      B.stell(D, g.p, pose);
    } else if (T >= tSprung && T < tLos - 0.03) { const u = klemm((T - tSprung) / (tLos - 0.03 - tSprung)); B.stell(D, [misch(-2.55, ENDX + 0.25, u), 0.14 + 0.25 * u + 0.45 * Math.sin(u * 3.14), misch(7.55, Z0 + 0.7, u)], { haltung: 'fliegt', richtung: -1, gesicht: 'freude', dreh: -0.25 * u }); }
    // Loeschzug und Feuerwehr
    const bl = bewegung(xLz, T); lz.g.position.set(bl.x, 0, -1.75); lz.g.rotation.set(0, Math.PI, 0); lz.zeige({ strecke: -bl.x, licht: 1, blaulicht: true, nick: klemm(bl.g * 0.002, -0.03, 0.03), bremslicht: 1 }, T);
    const tA = 1.2; if (T > tA && T < tLos + 2.6) {
      const g = weg([[tA, [2.6, 0, 0.1]], [tSmash - 0.42, [-1.75, 0, 3.35]]], T), hu = weich(tSmash - 0.42, tSmash - 0.11, T), zu = fall(tSmash - 0.11, tSmash, T), rueck = weich(tSmash + 0.12, tSmash + 0.4, T), zieh = weich(tRun - 0.1, tRun + 0.1, T);
      const ziel = new V(ENDX + 0.42, 1.22, Z0 - 0.95);
      if (T < tSmash - 0.42) B.stell(F1, g.p, { haltung: 'rennt', nach: g.nach, laufphase: gang(g.s, true), gesicht: 'zorn', haelt: 'axt' });
      else if (T < tRun - 0.05) B.stell(F1, [-1.75, 0, 3.35], { haltung: 'breit', richtung: 0.5, gesicht: rueck > 0.5 ? 'dreist' : 'zorn', hand: { r: { ziel: [misch(misch(-0.1, -0.3, hu), 0.5, zu) - 0.2 * rueck, misch(misch(1.5, 2.05, hu), 1.12, zu) + 0.3 * rueck], winkel: misch(misch(0.3, -0.5, hu), 1.25, zu) - 0.8 * rueck, vor: true }, l: { ziel: [misch(-0.25, 0.2, zu), misch(1.75, 1.0, zu)], vor: true } }, haelt: { r: { was: 'axt', gross: 1.25 } }, neigung: 0.18 * zu - 0.1 * rueck });
      else if (T < tLos) B.stell(F1, [-1.45, 0, 3.0], { haltung: 'schiebt', richtung: 0.7, gesicht: 'zorn', hand: { r: { ziel: new V(-1.35, 1.05, 3.5), vor: true }, l: { ziel: new V(-1.2, 0.92, 3.3), vor: true } }, stoss: 0.06 * Math.sin(T * 16), neigung: 0.12 * zieh });
      const g2 = weg([[tA + 0.05, [2.4, 0, 0.6]], [tA + 0.65, [1.2, 0, 4.2]], [tFen - 0.3, [ENDX + 0.7, 0.14, Z0 + 1.6]]], T), v2 = fall(tFen - 0.12, tFen, T), h2 = weich(tFen - 0.45, tFen - 0.12, T), r2 = weich(tFen + 0.1, tFen + 0.35, T), F2P = [ENDX + 0.7, 0.14, Z0 + 1.6], fort = weich(tRun + 0.05, tRun + 0.75, T);
      if (T < tFen - 0.3) B.stell(F2, g2.p, { haltung: 'rennt', nach: g2.nach, laufphase: gang(g2.s, true), gesicht: 'zorn', haelt: 'axt' });
      else if (T < tRun + 0.05) B.stell(F2, F2P, { haltung: 'breit', richtung: -0.4, gesicht: T < tFen ? 'zorn' : 'freude', hand: { l: { ziel: [misch(-0.5, -0.25, v2), misch(misch(1.5, 2.0, h2), 1.15, v2) + 0.4 * r2], winkel: -misch(-0.4, 1.2, v2) + 0.9 * r2 } }, haelt: { l: { was: 'axt', spiegel: true } } });
      else if (T < tLos) { const x = misch(F2P[0], 0.65, fort); B.stell(F2, [x, 0.14, misch(F2P[2], 6.9, fort)], fort < 0.98 ? { haltung: 'geht', nach: 0, laufphase: gang(x), gesicht: 'streng' } : { haltung: 'beugtvor', richtung: -0.6, gesicht: 'streng', hand: { l: { ziel: new V(0.1, 0.72, 6.1), vor: true }, r: { ziel: new V(0.16, 0.6, 6.15), vor: true } } }); }
      else { // Schlauch reisst ab: einer haengt dran, der andere flieht vor der Fontaene
        const x = xWeg(T), z = zWeg(T), zug = klemm((x - ENDX) / 3), fm = [Math.max(-1.45, x - 6.4), 0.02, misch(3.0, 2.3, zug) + 0.2 * Math.sin(T * 5)]; F1.fm = fm;
        B.stell(F1, fm, { haltung: 'gelehnt', beine: 'gelehnt', richtung: 0.75, dreh: -0.35 * zug, gesicht: 'panik', hand: { r: { ziel: [0.6, 1.0] }, l: { ziel: [0.4, 0.92] } }, hutversatz: [-0.1, -0.3 - 0.15 * Math.sin(T * 11), -0.2] });
        const q = T - tLos; B.stell(F2, [0.75 + 2.1 * Math.min(q, 1.5), 0.14, 7.2 + 0.3 * Math.min(q, 1.5)], { haltung: q < 1.5 ? 'rennt' : 'haareraufen', nach: q < 1.5 ? 0 : undefined, laufphase: gang(2.1 * Math.min(q, 1.5), true), gesicht: 'panik', nass: 1 }); }
    }
    // Schlauch
    if (T > tRun - 0.12 && T < tLos) { B.an(schl); const u = klemm((T - tRun) / (tWasser - 0.08 - tRun)), us = misch(0.14, 1, u * u * (3 - 2 * u)), voll = weich(tWasser, tWasser + 0.2, T); schl.zeige({ P: schlauchBis(us), voll, wandern: 0, zittern: voll }, T); }
    else if (T >= tLos) { B.an(schl); const L = (dx, dy, dz) => amWagen(a, dx, dy, dz).toArray(), fm = F1.fm || [0, 0, 0], s = (k) => 0.12 + 0.22 * Math.abs(Math.sin(T * 9 + k)); const H = [fm[0] + 0.55, 0.98, fm[2]], W = L(0.1, 1.1, -1.12), sag = Math.min(0.5, 0.12 * Math.hypot(W[0] - H[0], W[2] - H[2])) * (1 - 0.8 * klemm((T - tLos - 0.8) / 0.5)), zw = (u) => [misch(H[0], W[0], u), misch(H[1], W[1], u) - sag * 4 * u * (1 - u) - 0.02, misch(H[2], W[2], u) - 0.12 * Math.sin(u * 3.14)]; schl.zeige({ P: [H, zw(0.33), zw(0.66), W, L(0.15, 1.08, -0.98), L(0.3, 0.98, 0), L(0.15, 1.08, 0.98), L(-1.5, 0.75, 1.4), L(-2.9, s(0), 1.55), L(-4.3, s(1), 1.4), L(-5.6, s(2), 1.7)], voll: 0.7, zittern: 0.8 }, T); }
    // Polizist mit Block: haelt den Zettel hin, bleibt fassungslos stehen
    if (T > tWasser - 0.7) { const cx = misch(2.6, -1.0, weich(tWasser - 0.7, tGriff - 0.35, T)), g = T < tGriff - 0.35; B.stell(C, [cx, 0.14, 8.05], g ? { haltung: 'geht', nach: Math.PI, laufphase: gang(2.6 - cx), gesicht: 'streng', haelt: { l: { was: 'strafzettel', gross: 1.1 } }, hand: { l: { ziel: [-0.5, 1.15] } } } : posenspur([[0, { haltung: 'steht', richtung: -0.5, gesicht: 'streng', haelt: T < tGriff ? { l: { was: 'strafzettel', gross: 1.15 } } : null, hand: { l: { ziel: [-0.62, 1.2] } }, arme: { r: 'inhueften' } }], [tMund + 0.05, { haltung: 'steht', arme: { l: 'zeigt', r: 'inhueften' }, richtung: -0.6, gesicht: 'schreck' }, 0.15], [tTick + 0.1, { haltung: 'fassungslos', richtung: -0.4 }, 0.2], [tLos + 0.5, { haltung: 'steht', nach: 0.35, arme: 'haengt', gesicht: 'schreck' }, 0.3], [tPap + 0.3, { haltung: 'schultert', nach: 0.6, gesicht: 'betroffen' }, 0.25]], T)); }
    // Zweiter Polizist mitten auf der Strasse: haelt den Strafzettel hoch wie eine Kelle
    if (T > tLos - 0.3) { const ho = weich(tLos + 0.2, tLos + 0.5, T), los = T > tStop, q = T - tStop; B.stell(C2, [5.75 + 0.5 * weich(tStop, tStop + 0.4, T), 0, 2.95 + 0.4 * weich(tStop, tStop + 0.4, T)], !los ? { haltung: 'breit', richtung: -0.15, gesicht: 'streng', arme: { l: 'inhueften' }, hand: { r: { ziel: [misch(0.5, 0.36, ho), misch(0.9, 2.05, ho)] } }, haelt: { r: { was: 'strafzettel', gross: 2.3 } }, sprechen: ho > 0.5 ? 0.7 : 0 } : { haltung: 'haendehoch', gesicht: 'schreck', gier: q < 0.7 ? 1.4 * Math.sin(q * 16) * Math.exp(-q * 2) : 0, dreh: 0.35 * stoss(T, tStop, 0.9, 2), hutversatz: [0.1, -0.7 * Math.sin(klemm(q / 0.6) * 3.14), 0.5 * klemm(q * 2)], wind: 1 }); }
    // Leben
    pass(T); gaff.forEach(({ f, x, z }, i) => B.stell(f, [x, 0.14, z], { haltung: ['zeigthoch', 'fassungslos', 'telefoniert'][i], richtung: [0.4, -0.3, 0.5][i], gesicht: 'staunt', stoss: 0.05 * Math.sin(T * 5 + i * 2) })); quer.zeige(T); fern.zeige(T); B.an(P.verbotsschild);
    if (T < tHalt + 1) B.an(fx.qualm); if (T >= tSmash) B.an(fx.glasA, splitA); splitA.zeige(T - tSmash); if (T >= tFen) B.an(fx.glasB); if (T >= tLos) B.an(fx.qualm2, fx.brunnen); if (T >= tStop) B.an(fx.zettel); zet.g.visible = false;
    B.figuren(cam, T); for (const k in fx) if (fx[k].g.visible) fx[k].zeige(T, cam); o.zeige(T, cam);
  } };
}
