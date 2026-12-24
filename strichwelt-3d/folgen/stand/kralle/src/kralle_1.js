// Fahrt 1 (0 bis "So the next week"): EINE Fahrt. Aus der Hoehe die Hauptstrasse hinunter, Dale schwingt vor den Hydranten, Loeschzug,
// Scheiben, Schlauch durch den Wagen, Strafzettel als Serviette, Hechtsprung durchs Fenster, Wegfahrt die Strassenflucht hinunter.
import { THREE, V, Kamera, stoss, stadt, Scherben, Schlauch, Ding, LOOKS, imWagen, bewegung, effekt, weich, misch, klemm, fall, limo, Fahrzeug, Buehne, gang, amWagen, spur, posenspur, raeume, baumweg, halteverbot, hydrantLos } from './kralle_hilfe.js';
import { fliege, weg, leute, querverkehr, fernverkehr, welt, wolken } from './kralle_a1.js';
import { mische } from './figur.js';
import { drehe, zurKamera } from './kralle_b.js';

export const szenen = (plan) => [{ id: 'block', ab: 0, bau: block }];
const ENDX = -2.62, Z0 = 4.8, HX = -0.1, HZ = 5.8, HG = 1.35; // Hydrant: gross, frei vor der Stossstange

function block(R, plan) {
  const w = (s, n) => plan.an(s, n), o = stadt(R, { stimmung: 'tag', schatten: 30 }), P = o.punkte, cam = new Kamera(52), B = new Buehne(o, 'tag'); welt(o, 'stadt', [[-24, 14, -9.6, 9.6]], { gasse: true }).reaktion(plan.an('smash') - 0.05, [-2, 1, 4]);
  o.fokusWeite = 9;
  const a = B.neu(limo()), dale = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' }), D = B.fig('dale'), F1 = B.fig('feuerwehr1'), F2 = B.fig('feuerwehr2'), C = B.fig('polizist'), C2 = B.fig('polizist2');
  const lz = B.neu(new Fahrzeug('feuerwehr', { umlicht: 10, glasFront: 0.35, glasSeite: 0.4 }));
  halteverbot(P); raeume(o, [-0.5, 0.5, 0.1, 1.2, 5.4, 6.5]); const hyd = hydrantLos(o, HX, HZ, HG);
  P.verbotsschild.position.set(1.5, 0.14, 5.75); P.verbotsschild.scale.setScalar(1.25); P.verbotsschild.rotation.y = -Math.PI / 2 - 0.25;
  raeume(o, [3.0, 6.0, -0.002, 0.006, 0.6, 2.6]);                      // Asphaltflicken
  raeume(o, [-7.3, -5.6, 0.1, 6, 5.4, 6.7]); raeume(o, [-9.1, -8.3, 0.1, 2, 5.4, 6]); raeume(o, [-10.1, -9.1, 0.1, 2, 5.6, 6.6]); raeume(o, [-17, -4.2, 1.7, 4.4, 7.7, 9.55]); // Laterne, Parkuhr, Papierkorb im Kamerapfad
  P.ampel.stelle('gruen'); baumweg(o, 4.8, 6.25);
  wolken(o, [[-6, 10, 300, 0], [3, 8, 330, 3, 1], [-16, 15, 330, 5], [-2, 20, 250, 9], [-27, 9, 300, 1], [12, 17, 280, 2, 1], [24, 11, 320, 4], [-36, 18, 280, 6], [-12, 26, 220, 10, 1], [36, 20, 260, 8]]);
  // Zeiten
  const tHalt = w('hydrant') - 0.05, tSmash = w('smash'), tFen = w('windows'), tRun = w('and', 1), tWasser = w('car', 1) - 0.05, tGriff = w('wipes') - 0.1, tMund = w('wipes') + 0.12, tTick = w('ticket'), tSprung = w('and', 2) - 0.2, tLos = w('drives') + 0.12, tIn = tLos - 0.18, tPap = w('paper'), tStop = w('stop', 1), ende = w('So', 2);
  // Einfahrt des Wagens: Spur -> Bordstein
  const xEin = (t) => ENDX - 13 * (1 - klemm((t + 0.25) / (tHalt + 0.25))) ** 2, zEin = (t) => misch(1.7, Z0, weich(-10.6, -3.4, xEin(t)));
  const xWeg = (T) => ENDX + 2.75 * Math.max(0, T - tLos) ** 2, zWeg = (T) => misch(Z0, 1.35, weich(-2.2, 3.2, xWeg(T)));
  const xLz = (t) => 5.4 + 26 * (1 - klemm((t + 0.35) / 1.95)) ** 2;
  // Brand im Haus nebenan
  const FE = [5.95, 6.3, 9.2], fx = {
    rauch: effekt.rauch({ ort: [FE[0], FE[1] + 0.6, 8.9], t0: -6, art: 'schwarz', groesse: 2.4, hoehe: 9, dichte: 1, wind: [0.35, 0, -0.5] }), feuer: effekt.flamme({ ort: [FE[0] - 0.25, FE[1] - 0.75, 9.0], t0: -6, t1: 99, laenge: 2.3, dicke: 0.6 }), feuer2: effekt.flamme({ ort: [FE[0] + 0.4, FE[1] - 0.75, 9.0], t0: -6, t1: 99, laenge: 1.6, dicke: 0.45 }),
    qualm: effekt.reifenqualm({ quelle: [(t) => [xEin(t) - 1.4, 0, zEin(t) - 0.8], (t) => [xEin(t) - 1.4, 0, zEin(t) + 0.8]], t0: 0, t1: tHalt, art: 'dick', groesse: 0.8 }),
    glasA: effekt.glasbruch({ ort: [ENDX + 0.32, 1.16, Z0 - 0.83], w: 0.86, h: 0.42, normale: [-0.35, 0.15, -1], t0: tFen, tempo: 3.6, netz: 0.075 }), glasB: effekt.glasbruch({ ort: [ENDX + 0.32, 1.22, Z0 + 0.83], w: 0.86, h: 0.42, normale: [-0.45, 0.2, 1], t0: tSmash, tempo: 4.6, netz: 0.08 }),
    qualm2: effekt.reifenqualm({ quelle: [(t) => [xWeg(t) - 1.4, 0, zWeg(t) - 0.8], (t) => [xWeg(t) - 1.4, 0, zWeg(t) + 0.8]], t0: tLos, t1: tLos + 1.0, art: 'dick', groesse: 0.7 }),
    brunnen: effekt.hydrant({ ort: [HX, 0.3, HZ], hoehe: 3.4, t0: tLos + 0.14, boden: 0.14 }),
    zettel: effekt.zettelsturm({ art: 'explosion', ort: [5.2, 1.9, 2.5], t0: tStop + 0.02, n: 26, hoch: 2.2, weit: 1.6 }),
  };
  for (const k in fx) B.neu(fx[k]);
  const splitA = B.neu(new Scherben({ art: 'glas', ort: [ENDX + 0.32, 1.2, Z0 + 0.9], wurf: [-1.6, 1.5, 2.6] }));
  const schl = B.neu(new Schlauch({ r: 0.068, P: [[0, 0, 0], [1, 0, 0]] })), zet = B.neu(new Ding({ was: 'strafzettel' }, { licht: 'tag' }));
  const beil = B.neu(new Ding({ was: 'axt' }, { licht: 'tag' })), quer = querverkehr(o), fern = fernverkehr(o, [{ z: 1.6, v: 8, n: 3 }, { z: -1.6, v: -8, n: 6 }], [[-80, 46]]);
  const pass = leute(B, [[0, 21, 7.6, -1.1], [3, 6.5, -7.4, 1.0], [5, 15, -7.9, -1.2], [2, -4, -7.2, 1.15], [6, 29, 7.9, -1.0], [8, 24, -7.3, 1.1]]);
  // Schaulustige am Brandhaus
  const gaff = [[1, 10.6, 7.6], [4, 11.8, 7.0], [7, 9.4, 7.0]].map(([i, x, z]) => { const f = B.fig(LOOKS['passant' + (i + 1)] || LOOKS.oma); return { f, x, z }; });
  // Schlauch: vom Loeschzug zum Fahrerfenster, durch den Wagen, zum Hydranten
  const BODEN = [[3.6, 0.95, -0.35], [2.7, 0.12, 0.5], [1.0, 0.07, 1.5], [-0.5, 0.16, 2.6], [-1.15, 0.85, 3.25]];
  const bahn = new THREE.CatmullRomCurve3([[-1.15, 0.85, 3.25], [ENDX + 0.75, 1.28, 3.95], [ENDX + 0.3, 1.12, Z0 - 0.95], [ENDX + 0.24, 1.0, Z0], [ENDX + 0.22, 1.1, Z0 + 0.92], [ENDX + 0.65, 0.5, Z0 + 1.5], [-1.35, 0.22, 6.65], [-0.8, 0.3, 6.55], [HX - 0.25, 0.62, HZ + 0.42], [HX - 0.02, 0.72, HZ + 0.2]].map((p) => new V(...p)), false, 'centripetal'), LN = 40, BP = bahn.getSpacedPoints(LN);
  const schlauchBis = (u) => { const n = Math.max(2, Math.floor(u * LN) + 1), L = BP.slice(1, n).map((p) => p.toArray()); L.push(bahn.getPointAt(klemm(u, 0.02, 1)).toArray()); return [...BODEN, ...L.filter((_, i) => i % 3 === 2 || i === L.length - 1)]; };

  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); B.an(lz, fx.rauch, fx.feuer, fx.feuer2, a);
    const ds = 0.35 * Math.max(0, stoss(T, tHalt, 0.4, 5)) + 0.5 * stoss(T, tSmash, 0.3, 7) + 0.35 * stoss(T, tFen, 0.3, 7);
    // Auf der Gehwegseite hinunter: der Hydrant steht von Anfang an frei im Bild, der Wagen rauscht links vorbei und tippt ihn an
    fliege(cam, [[0, [-14.6, 4.7, 7.3], [0.4, 1.35, 5.6], 52], [0.55, [-10.6, 3.0, 7.95], [-0.2, 1.2, 5.8], 50], [tHalt + 0.1, [-7.5, 1.95, 8.6], [-0.7, 1.15, 5.75], 49], [tHalt + 0.7, [-7.5, 1.95, 8.65], [-0.9, 1.25, 6.35], 50], [tSmash, [-8.1, 2.05, 8.5], [-1.6, 1.4, 6.45], 51], [tRun + 0.12, [-9.0, 2.15, 7.65], [-1.4, 1.5, 6.05], 51], [tWasser + 0.05, [-9.0, 2.1, 6.7], [-0.8, 1.6, 6.4], 50], [tMund + 0.3, [-8.1, 1.95, 7.1], [0, 1.6, 6.65], 49], [tLos + 0.35, [-9.3, 2.5, 6.0], [1, 1.8, 4.5], 53], [tLos + 1.1, [-9.2, 2.9, 4.7], [7, 2.2, 1.7], 55], [tStop + 0.1, [-8.5, 3.6, 3.7], [9, 2.7, 1.7], 54], [ende, [-6.9, 5.7, 2.0], [16, 3.9, 1.8], 54]], T, { schlag: ds });
    // Hydrant: Stoss der Stossstange, spaeter vom Wasser hochgeworfen
    { const q = T - tLos - 0.14, st = stoss(T, tHalt - 0.02, 0.9, 5), f = klemm(q / 1.02); B.an(hyd); if (q <= 0) { hyd.position.set(HX + 0.035 * Math.max(0, st), 0.14, HZ); hyd.rotation.set(0, 0, -0.16 * st); } else { hyd.position.set(HX + 1.9 * f, 0.14 + 5.0 * Math.min(q, 1.02) - 4.9 * Math.min(q, 1.02) ** 2 + 0.2 * f, HZ + 1.5 * f); hyd.rotation.set(0, 0.6 * f, -8.0 * f + 0.15); } }
    // Wagen
    const weggefahren = T >= tLos - 0.02;
    if (!weggefahren) {
      const b = bewegung(xEin, T), z = zEin(T), dx = xEin(T + 0.02) - xEin(T - 0.02), gier = dx > 1e-3 ? -Math.atan2(zEin(T + 0.02) - zEin(T - 0.02), dx) : 0, auf = weich(-3.9, -2.8, b.x), sprung = tSprung < T ? stoss(T, tIn, 0.4, 4) : 0;
      a.g.position.set(b.x, 0.07 * auf + 0.07 * Math.sin(klemm((T - tHalt + 0.2) / 0.2) * 3.14), z); a.g.rotation.set(-0.087 * auf, gier, 0, 'YXZ');
      const r = stoss(T, tSmash, 0.35, 9) + 0.7 * stoss(T, tFen, 0.35, 9);
      a.zeige({ strecke: b.x, lenk: T < 0.7 ? -0.35 : 0.1, nick: b.nick * 1.2 + 0.05 * stoss(T, tHalt, 0.5, 4), bremslicht: T < tHalt + 0.3 ? 1 : 0, licht: 1, blinker: T > tHalt ? 'warn' : 0, tuerFR: 0.8 * (weich(tHalt + 0.02, tHalt + 0.16, T) - weich(tHalt + 0.5, tHalt + 0.66, T)), roll: 0.02 * r + 0.02 * sprung, bruchFL: T >= tFen ? 1 : 0, bruchFR: T >= tSmash ? 1 : 0 }, T);
    } else {
      const b = bewegung(xWeg, T), z = zWeg(T), dx = xWeg(T + 0.03) - xWeg(T - 0.03), gier = -Math.atan2(zWeg(T + 0.03) - zWeg(T - 0.03), Math.max(0.25, dx)), ab = weich(-2.5, -0.6, b.x);
      a.g.position.set(b.x, 0.07 * (1 - ab), z); a.g.rotation.set(-0.087 * (1 - ab), gier, 0, 'YXZ'); a.zeige({ strecke: b.x, nick: 0.03, lenk: -gier * 0.8, bruchFL: 1, bruchFR: 1, licht: 1, zittern: 0.4 }, T);
    }
    if (T < tHalt + 0.08) dale.zeige({ gesicht: 'dreist', lenk: 0.3 * Math.sin(T * 9) }, cam, T); else if (T > tLos - 0.02) dale.zeige({ gesicht: 'freude', lenk: 0.1 * Math.sin(T * 6), arme: { l: 'winkt' } }, cam, T); else dale.zeige({ sichtbar: false }, cam, T);
    // Dale: steigt aus, schlendert ums Heck, holt sich ein Eis, wischt den Mund ab, hechtet durchs Fenster
    const t0 = tHalt + 0.06, tl = t0 + 0.3, tR = tFen - 0.05, tE = tWasser + 0.05;
    const G = [[tl, [-3.1, 0.14, 6.7]], [tl + 0.5, [-2.62, 0.14, 7.8]], [tR, [-2.61, 0.14, 7.81]], [tR + 0.85, [-1.65, 0.14, 7.4]], [tE + 0.5, [-2.55, 0.14, 7.55]]];
    if (T > t0 && T < tl) { const u = klemm((T - t0) / 0.3); B.stell(D, [misch(ENDX + 0.35, -3.1, u), 0.14 * u + 0.4 * Math.sin(u * 3.14), misch(Z0 + 0.7, 6.7, u)], { haltung: 'jubelt', beine: 'springt', gesicht: 'freude' }); }
    else if (T >= tl && T < tSprung) {
      const g = weg(G, T), eis = T > tR + 0.62, still = g.v < 0.4, wi = T > tGriff, m = weich(tGriff + 0.02, tMund, T), ab = weich(tTick + 0.02, tTick + 0.2, T), wisch = Math.sin((T - tMund) * 24) * (T > tMund && ab < 0.01 ? 1 : 0);
      let pose;
      if (T < tR && still) pose = { haltung: 'inhueften', richtung: -0.25, schaut: cam, gesicht: T > tSmash + 0.05 && T < tSmash + 0.35 ? 'schreck' : 'dreist', stoss: 0.15 * stoss(T, tSmash + 0.03, 0.4, 5), kopfneig: 0.06 };
      else if (T < tE + 0.5) pose = { haltung: 'geht', nach: g.nach, laufphase: gang(g.s, g.v > 3), gesicht: 'dreist', gier: g.v ? undefined : 0, haelt: eis ? { r: 'eis' } : undefined, hand: eis ? { r: { ziel: [0.36, 1.2 + 0.05 * Math.sin(T * 12)], vor: true } } : undefined, arme: eis ? { l: 'inhueften' } : undefined };
      else pose = { haltung: 'steht', richtung: 0.2, gesicht: T < tMund ? { art: 'zufrieden', mund: 'grinsen' } : ab < 0.4 ? { art: 'zufrieden', augen: 'zu', mund: 'grinsen' } : 'dreist', schaut: T < tGriff - 0.05 ? cam : undefined, haelt: { l: 'eis', r: wi && ab < 0.9 ? { was: 'strafzettel', gross: 1.15 } : null }, hand: { l: { ziel: [-0.6, 1.0 + 0.12 * Math.max(0, Math.sin(T * 7)) * (wi ? 0 : 1)] }, r: wi ? { ziel: [misch(misch(0.72, 0.1 + 0.11 * wisch, m), 0.34, ab), misch(misch(1.2, 1.2 + 0.02 * wisch, m), 0.66, ab)], vor: ab < 0.5, winkel: 0.5 * wisch } : { ziel: [0.36 + 0.36 * weich(tGriff - 0.2, tGriff, T), 0.8 + 0.4 * weich(tGriff - 0.2, tGriff, T)] } }, kopfneig: 0.06 * wisch, gier: T < tGriff ? 0.45 : -0.1 };
      B.stell(D, g.p, pose);
    } else if (T >= tSprung && T < tLos) { // Hechtsprung ans Fenster, dann rutscht er in fuenf Bildern hinein: Kopf voran, Beine zuletzt
      const u = klemm((T - tSprung) / (tIn - tSprung)), v = klemm((T - tIn) / (tLos - tIn)), v2 = v * v * (3 - 2 * v), A = [ENDX + 0.12, 0.62, Z0 + 1.42], E = [ENDX + 0.3, 0.3, Z0 - 0.15];
      B.stell(D, [misch(misch(-2.55, A[0], u), E[0], v2), misch(misch(0.14, A[1], u) + 0.5 * Math.sin(u * 3.14), E[1], v2), misch(misch(7.55, A[2], u), E[2], v2)], { ...mische({ haltung: 'steht', richtung: 0.2, hand: { l: { ziel: [-0.6, 1.0] }, r: { ziel: [0.16, 1.12], vor: true } } }, { haltung: 'fliegt', richtung: -1 }, klemm(u * 2.5)), gesicht: 'freude', haelt: { l: 'eis', r: { was: 'strafzettel', gross: 1.15 } }, dreh: misch(-0.35 * u, -0.1, v2) }); }
    // Loeschzug und Feuerwehr
    const bl = bewegung(xLz, T); lz.g.position.set(bl.x, 0, -1.75); lz.g.rotation.set(0, Math.PI, 0); lz.zeige({ strecke: -bl.x, licht: 1, blaulicht: true, nick: klemm(bl.g * 0.002, -0.03, 0.03), bremslicht: 1 }, T);
    // Feuerwehr: einer kommt vom Brandhaus ueber den Gehweg und schlaegt vorn die sichtbare Scheibe ein, der zweite vom Loeschzug her die andere
    const tA = 1.2, F2P = [ENDX + 0.72, 0.14, Z0 + 1.62], zuC = zurKamera(F2P, cam); if (T > 0.1 && T < tLos + 2.6) {
      const g2 = weg([[0.15, [6.6, 0.14, 7.5]], [1.35, [0.9, 0.14, 7.35]], [tSmash - 0.4, F2P]], T), v2 = fall(tSmash - 0.12, tSmash, T), h2 = weich(tSmash - 0.42, tSmash - 0.12, T), r2 = weich(tSmash + 0.12, tSmash + 0.4, T), fort = weich(tRun + 0.05, tRun + 0.75, T);
      if (T < tSmash - 0.4) B.stell(F2, g2.p, { haltung: 'rennt', nach: g2.nach, laufphase: gang(g2.s, true), gesicht: 'zorn', haelt: 'axt' });
      else if (T < tRun + 0.05) B.stell(F2, F2P, { haltung: 'breit', richtung: -0.4, gesicht: T < tSmash + 0.12 ? 'zorn' : 'freude', hand: { l: { ziel: [misch(-0.5, -0.25, v2), misch(misch(1.5, 2.05, h2), 1.12, v2) + 0.4 * r2], winkel: -misch(-0.4, 1.25, v2) + 0.9 * r2 } }, haelt: { l: { was: 'axt', spiegel: true, gross: 1.2 } }, neigung: -0.16 * v2 + 0.12 * r2 });
      else if (T < tLos) { // er dreht sich um, traegt die Axt mit zum Hydranten, wendet sich dort zurueck und stellt sie ab
        const x = misch(F2P[0], 0.72, fort), P2 = [x, 0.14, misch(F2P[2], 6.95, fort)], hin = weich(tRun + 0.05, tRun + 0.25, T), her = weich(tRun + 0.52, tRun + 0.72, T), bk = weich(tRun + 0.7, tRun + 0.86, T), greift = { l: { ziel: new V(HX + 0.2, 0.9, HZ + 0.15), vor: true }, r: { ziel: new V(HX + 0.26, 0.76, HZ + 0.2), vor: true } }, traegt = { l: { ziel: [misch(-0.25, -0.42, hin), misch(1.52, 0.95, hin)], winkel: -0.35 * (1 - hin) } };
        B.stell(F2, P2, { ...(bk > 0 ? mische({ haltung: 'steht', richtung: -0.4, hand: { l: { ziel: [-0.42, 0.95] }, r: { ziel: [0.35, 0.8] } } }, { haltung: 'beugtvor', richtung: -0.6, hand: greift }, bk) : { haltung: 'geht', nach: her > 0 ? drehe(0, zurKamera(P2, cam), her) : drehe(zuC, 0, hin), laufphase: gang(x), hand: traegt }), gesicht: 'streng', haelt: bk > 0 ? undefined : { l: { was: 'axt', spiegel: true, gross: 1.2 } } }); }
      else { // Fontaene: er reisst die Arme hoch, dreht sich um und rennt davon
        const q = T - tLos, uD = weich(0.42, 0.68, q), lauf = Math.max(0, q - 0.5), x2 = 0.72 + 0.25 * weich(0.05, 0.3, q) + 2.4 * Math.min(lauf, 1.2), P2 = [x2, 0.14 + 0.16 * Math.sin(klemm((q - 0.05) / 0.3) * 3.14), 6.95 + 0.3 * weich(0.05, 0.3, q) + 0.25 * Math.min(lauf, 1.2)];
        const bueckt = { haltung: 'beugtvor', richtung: -0.6, hand: { l: { ziel: new V(HX + 0.2, 0.9, HZ + 0.15), vor: true }, r: { ziel: new V(HX + 0.26, 0.76, HZ + 0.2), vor: true } } }, hoch = { haltung: 'haendehoch', richtung: -0.4 };
        B.stell(F2, P2, { ...(q < 0.24 ? mische(bueckt, hoch, weich(0, 0.2, q)) : q < 0.42 ? hoch : { haltung: q < 1.7 ? 'rennt' : 'haareraufen', nach: q < 1.7 ? drehe(zurKamera(P2, cam), 0, uD) : undefined, laufphase: gang(2.4 * Math.min(lauf, 1.2), true) }), gesicht: { art: 'panik', augen: 'weit' }, nass: weich(0.1, 0.5, q) }); }
    }
    if (T > tA && T < tLos + 2.6) {
      const g = weg([[tA, [2.6, 0, 0.1]], [tFen - 0.42, [-1.75, 0, 3.35]]], T), hu = weich(tFen - 0.42, tFen - 0.11, T), zu = fall(tFen - 0.11, tFen, T), rueck = weich(tFen + 0.1, tFen + 0.32, T), zieh = weich(tRun - 0.1, tRun + 0.1, T);
      const zieht = { haltung: 'schiebt', richtung: 0.7, hand: { r: { ziel: new V(-1.35, 1.05, 3.5), vor: true }, l: { ziel: new V(-1.2, 0.92, 3.3), vor: true } } };
      if (T < tFen - 0.42) B.stell(F1, g.p, { haltung: 'rennt', nach: g.nach, laufphase: gang(g.s, true), gesicht: 'zorn', haelt: 'axt' });
      else if (T < tRun - 0.05) B.stell(F1, [-1.75, 0, 3.35], { haltung: 'breit', richtung: 0.5, gesicht: rueck > 0.5 ? 'dreist' : 'zorn', hand: { r: { ziel: [misch(misch(-0.1, -0.3, hu), 0.5, zu) - 0.2 * rueck, misch(misch(1.5, 2.05, hu), 1.12, zu) + 0.3 * rueck], winkel: misch(misch(0.3, -0.5, hu), 1.25, zu) - 0.8 * rueck, vor: true }, l: { ziel: [misch(-0.25, 0.2, zu), misch(1.75, 1.0, zu)], vor: true } }, haelt: { r: { was: 'axt', gross: 1.25 } }, neigung: 0.18 * zu - 0.1 * rueck });
      else if (T < tLos) B.stell(F1, [-1.45, 0, 3.0], { ...zieht, gesicht: 'zorn', stoss: 0.06 * Math.sin(T * 16), neigung: 0.12 * zieh });
      else { // Schlauch reisst ab: er haengt noch dran
        const x = xWeg(T), z = zWeg(T), q = T - tLos, zug = klemm((x - ENDX) / 3), los = weich(0, 0.22, q), fm = [Math.max(-1.45, x - 6.4), 0.02 * los, misch(3.0, 2.3, zug) + 0.2 * los * Math.sin(T * 5)]; F1.fm = fm; F1.los = los;
        const haengt = { haltung: 'gelehnt', beine: 'gelehnt', richtung: 0.75, dreh: -0.35 * zug, hand: { r: { ziel: [0.6, 1.0] }, l: { ziel: [0.4, 0.92] } } };
        B.stell(F1, fm, { ...(los < 1 ? mische(zieht, haengt, los) : haengt), gesicht: q < 0.12 ? 'zorn' : 'panik', hutversatz: [-0.1 * los, (-0.3 - 0.15 * Math.sin(T * 11)) * los, -0.2 * los] }); }
    }
    if (T > tRun + 0.7) { const u = weich(tRun + 0.7, tRun + 0.84, T); B.an(beil); beil.g.position.set(misch(0.6, 0.98, u), 0.14 + misch(0.95, 0.25, u), misch(7.35, 7.3, u)); beil.zeige({ spiegel: true, gross: 1.2, dreh: 0.22 * u }, cam, T); } // die Axt steht neben ihm
    // Schlauch
    if (T > tRun - 0.12) { B.an(schl); const u = klemm((T - tRun) / (tWasser - 0.08 - tRun)), us = misch(0.14, 1, u * u * (3 - 2 * u)), voll = weich(tWasser, tWasser + 0.2, T);
      if (T < tLos) schl.zeige({ P: schlauchBis(us), voll, wandern: 0, zittern: voll }, T);
      else { // er spannt sich, peitscht hoch und schleift dann hinter dem Wagen her: beide Lagen gleich fein geteilt und in 0,24 s ueberblendet
        const L = (dx, dy, dz) => amWagen(a, dx, dy, dz).toArray(), fm = F1.fm || [0, 0, 0], s = (k) => 0.12 + 0.22 * Math.abs(Math.sin(T * 9 + k)); const H = [fm[0] + 0.55, 0.98, fm[2]], W = L(0.1, 1.1, -1.12), sag = Math.min(0.5, 0.12 * Math.hypot(W[0] - H[0], W[2] - H[2])) * (1 - 0.8 * klemm((T - tLos - 0.8) / 0.5)), zw = (u) => [misch(H[0], W[0], u), misch(H[1], W[1], u) - sag * 4 * u * (1 - u) - 0.02, misch(H[2], W[2], u) - 0.12 * Math.sin(u * 3.14)];
        const neu = [H, zw(0.33), zw(0.66), W, L(0.15, 1.08, -0.98), L(0.3, 0.98, 0), L(0.15, 1.08, 0.98), L(-1.5, 0.75, 1.4), L(-2.9, s(0), 1.55), L(-4.3, s(1), 1.4), L(-5.6, s(2), 1.7)], v = klemm((T - tLos) / 0.24), n = 18;
        const fein = (P) => new THREE.CatmullRomCurve3(P.map((p) => new V(...p)), false, 'centripetal').getSpacedPoints(n), A = v < 1 ? fein(schlauchBis(1)) : null, N = v < 1 ? fein(neu) : null;
        schl.zeige({ P: v < 1 ? N.map((q, i) => { const k = i / n, w = klemm(v * 1.6 - 0.6 * (1 - k)), e = w * w * (3 - 2 * w), p = A[i].clone().lerp(q, e); p.y += 0.55 * Math.sin(v * 3.14) * k * k; return p.toArray(); }) : neu, voll: misch(1, 0.7, v), zittern: 0.8 }, T); } }
    // Polizist mit Block: haelt den Zettel hin, bleibt fassungslos stehen
    if (T > tWasser - 1.05) { const CW = weg([[tWasser - 1.05, [3.0, 0.14, 10.1]], [tWasser - 0.55, [2.3, 0.14, 8.1]], [tGriff - 0.35, [-1.0, 0.14, 8.05]], [ende + 1, [-1.001, 0.14, 8.05]]], T), g = T < tGriff - 0.35; B.stell(C, CW.p, g ? { haltung: 'geht', nach: CW.nach, laufphase: gang(CW.s), gesicht: 'streng', haelt: { l: { was: 'strafzettel', gross: 1.1 } }, hand: { l: { ziel: [-0.5, 1.15] } } } : posenspur([[0, { haltung: 'steht', richtung: -0.5, gesicht: 'streng', haelt: T < tGriff ? { l: { was: 'strafzettel', gross: 1.15 } } : null, hand: { l: { ziel: [-0.62, 1.2] } }, arme: { r: 'inhueften' } }], [tMund + 0.05, { haltung: 'steht', arme: { l: 'zeigt', r: 'inhueften' }, richtung: -0.6, gesicht: 'schreck' }, 0.15], [tTick + 0.1, { haltung: 'fassungslos', richtung: -0.4 }, 0.2], [tLos + 0.5, { haltung: 'steht', nach: 0.35, arme: 'haengt', gesicht: 'schreck' }, 0.3], [tPap + 0.3, { haltung: 'schultert', nach: 0.6, gesicht: 'betroffen' }, 0.25]], T)); }
    // Zweiter Polizist mitten auf der Strasse: haelt den Strafzettel hoch wie eine Kelle
    { const kommt = klemm(T / (tLos - 0.45)), ho = weich(tLos + 0.2, tLos + 0.5, T), los = T > tStop, q = T - tStop; B.stell(C2, [misch(14.2, 5.75, kommt) + 0.5 * weich(tStop, tStop + 0.4, T), 0, misch(4.4, 2.95, weich(0.6, 1, kommt)) + 0.4 * weich(tStop, tStop + 0.4, T)], kommt < 0.98 ? { haltung: 'geht', nach: Math.PI, laufphase: gang(8.5 * kommt), gesicht: 'streng', haelt: { r: { was: 'strafzettel', gross: 1.4 } } } : !los ? { haltung: 'breit', richtung: -0.15, gesicht: 'streng', arme: { l: 'inhueften' }, hand: { r: { ziel: [misch(0.5, 0.36, ho), misch(0.9, 2.05, ho)] } }, haelt: { r: { was: 'strafzettel', gross: 2.3 } }, sprechen: ho > 0.5 ? 0.7 : 0 } : { haltung: 'haendehoch', gesicht: 'schreck', gier: q < 0.7 ? 1.4 * Math.sin(q * 16) * Math.exp(-q * 2) : 0, dreh: 0.35 * stoss(T, tStop, 0.9, 2), hutversatz: [0.1, -0.7 * Math.sin(klemm(q / 0.6) * 3.14), 0.5 * klemm(q * 2)], wind: 1 }); }
    // Leben
    pass(T); gaff.forEach(({ f, x, z }, i) => B.stell(f, [x, 0.14, z], { haltung: ['zeigthoch', 'fassungslos', 'telefoniert'][i], richtung: [0.4, -0.3, 0.5][i], gesicht: 'staunt', stoss: 0.05 * Math.sin(T * 5 + i * 2) })); quer.zeige(T); fern.zeige(T); B.an(P.verbotsschild);
    if (T < tHalt + 1) B.an(fx.qualm); if (T >= tSmash) B.an(fx.glasA, splitA); splitA.zeige(T - tSmash); if (T >= tFen) B.an(fx.glasB); if (T >= tLos) B.an(fx.qualm2, fx.brunnen); if (T >= tStop) B.an(fx.zettel); zet.g.visible = false;
    B.figuren(cam, T); for (const k in fx) if (fx[k].g.visible) fx[k].zeige(T, cam); o.zeige(T, cam);
  } };
}
