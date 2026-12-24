// Fahrten 4 bis 6: Wohnzimmer, Abschleppen bei Nacht, Abschlepphof (Kofferraum, Fernseher, Golduhr)
import { THREE, V, Kamera, stoss, zitter, stadt, abschlepphof, wohnzimmer, Ding, LOOKS, variante, imWagen, bewegung, effekt, requisite, weich, misch, klemm, an, rasch, fall, feder, limo, Fahrzeug, schleppe, Buehne, einstellung, gang, baumweg, amWagen, farbschirm, posenspur, mische, luftbild, LICHT, GLAS, canvasTex, zeichne, kofferinnen, IchHaende, flaeche, linie } from './kralle_hilfe.js';
import { fliege, umkreise, weg, leute, querverkehr, fernverkehr, welt, wolken } from './kralle_a1.js';

export const szenen = (plan) => [
  { id: 'zimmer', ab: plan.an('By') - 0.06, bau: zimmer },
  { id: 'nachtab', ab: plan.an('So', 3) - 0.06, bau: abschleppen },
  { id: 'hof', ab: plan.an('He', 4) - 0.06, rein: { art: 'blende', dauer: 0.22 }, bau: hof },
];

// 4: Dales Wohnzimmer, mit Strafzetteln tapeziert
function zimmer(R, plan, S) {
  const truck = new Fahrzeug('abschlepp', { grob: true }), w = (s, n) => plan.an(s, n);
  const o = wohnzimmer(R, { stimmung: 'abend', leiter: true, aussen: truck.g }), cam = new Kamera(48), B = new Buehne(o, 'abend'), D = B.fig('dale', { licht: 'innen' }); o.gruppe.add(D.g);
  const tSprung = w('wallpapered') + 0.02, tRahmen = tSprung + 0.62, ende = w('So', 3) - 0.06, blink = new THREE.PointLight(0xff8a10, 0, 7, 1.2); blink.position.set(1.55, 1.6, -1.5); o.scene.add(blink);
  const lose = [0, 1, 2].map((i) => B.neu(new Ding({ was: 'strafzettel' }, { licht: 'innen' })));
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab, B0 = tSprung - S.ab;
    fliege(cam, [[S.ab, [0.4, 1.95, 2.25], [0.22, 1.9, -2.2], 50], [tSprung - 0.1, [0.15, 1.75, 3.0], [0.12, 1.62, -1.8], 54], [tRahmen + 0.1, [-0.35, 1.62, 3.65], [0.05, 1.38, -1.7], 58], [ende, [-0.62, 1.58, 3.95], [0.12, 1.3, -1.7], 60]], T, { ruheAn: 0.35, schlag: 0.25 * stoss(T, tSprung + 0.3, 0.3, 8) });
    const u = klemm((T - tSprung) / 0.3), auf = T > tSprung, x0 = 0.5, z0 = -1.02, y0 = 0.72, x1 = 0.12, z1 = -1.2, y1 = 0.42, land = tSprung + 0.3;
    const rolle = Math.sin((T - S.ab) * 8.5), klebt = 1.72 + 0.3 * rolle, dreh = misch(0.22, 0, feder(tRahmen, tRahmen + 0.35, T)); o.teile.rahmen.rotation.z = dreh;
    const federn = 0.09 * Math.abs(stoss(T, land, 0.7, 2.2));
    const pose = !auf ? { haltung: 'steht', koerper: -0.5, gier: -0.35, blick: [-0.7, -0.1 - 0.3 * rolle], gesicht: { art: 'zufrieden', augen: 'halb', mund: 'grinsen' }, haelt: { l: 'kleisterrolle' }, hand: { l: { ziel: [-0.62, klebt - 0.5], vor: true, winkel: -0.1 }, r: [0.42, 0.7] }, stoss: 0.04 * rolle }
      : u < 1 ? { haltung: 'steht', beine: 'springt', arme: 'jubelt', gesicht: 'freude', haelt: { l: 'kleisterrolle' } }
        : T < tRahmen - 0.18 ? { haltung: 'steht', arme: { r: 'inhueften', l: 'inhueften' }, gesicht: 'zufrieden', gier: -0.6, stoss: -0.2 * stoss(T, land, 0.5, 4) }
          : posenspur([[0, { haltung: 'steht', richtung: -0.35, gesicht: 'zufrieden', gier: -0.7 }], [tRahmen - 0.18, { haltung: 'steht', richtung: -0.4, gesicht: { art: 'zufrieden', mund: 'laecheln' }, hand: { l: { ziel: o.teile.rahmen.localToWorld(new V(0.23, -0.12, 0.05)), vor: true } }, arme: { r: 'inhueften' } }, 0.15], [tRahmen + 0.42, { haltung: 'inhueften', gesicht: 'dreist', schaut: cam }, 0.2]], T);
    D.g.position.set(misch(x0, x1, u), misch(y0, y1, u) + (auf ? 0.45 * Math.sin(u * 3.14) : 0) + (u >= 1 ? federn : 0), misch(z0, z1, u)); D.g.visible = true; D.zeige(pose, cam, T);
    o.teile.leiter.rotation.x = 0; const tap = misch(0.45, 1, weich(S.ab, tSprung - 0.1, T));
    lose.forEach((z, i) => { const q = T - S.ab - 0.15 - i * 0.5, f = klemm(q / 1.3); z.g.position.set([-0.5, 1.3, -0.62][i] + 0.12 * Math.sin(q * 7 + i), 2.35 - 1.6 * f, -0.3 - 0.35 * i); z.zeige({ sichtbar: q > 0 && f < 0.98, dreh: 0.5 * Math.sin(q * 6 + i * 2), gross: 0.7 }, cam, T); });
    const bl = weich(w('tickets') - 0.15, w('tickets') + 0.1, T) * Math.max(0, Math.sin((T - w('tickets')) * 11 + 1)); blink.intensity = 7 * bl;
    const tx = 6.2 - 5.0 * weich(w('tickets') - 0.4, ende, T); truck.g.position.set(o.punkte.strasse[0] + tx - 1.2, -0.43, o.punkte.strasse[2] + 2.2); truck.g.rotation.y = Math.PI; truck.zeige({ strecke: -tx, warnlicht: true, licht: 1 }, T);
    o.zeige(T, cam, { tapete: tap, lampe: 1, tvHell: 1 });
  } };
}

// 5: Nacht, der Abschleppwagen faehrt mit der Limousine davon; Dale sitzt auf dem Dach und winkt
function abschleppen(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = stadt(R, { stimmung: 'nacht', schatten: 28 }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'nacht'), tr = B.neu(new Fahrzeug('abschlepp', { text: 'CITY TOWING' })), a = B.neu(limo()), D = B.fig('dale'), nl = { licht: 'nacht' }, pass = leute(B, [[3, -48, 7.6, 1.0, nl], [6, 6, 7.8, -1.0, nl], [1, -17, 8.2, -1.1, nl]]);
  P.verbotsschild.visible = false; const tHu = plan.an('towing', 1), ende = w('He', 4) - 0.06, x = (T) => -3.4 + 5.2 * (T - S.ab), quer = querverkehr(o, { seed: 3 }), hin = fernverkehr(o, [{ z: 1.6, v: 7, n: 7 }], [[-19, 60]], 4), her = fernverkehr(o, [{ z: -1.6, v: -10, n: 8 }], [[-40, 16]], 6); welt(o, 'stadt', [[-14, 10, -9.6, 9.6]]);
  const L = [o.licht([0, 0, 0], { farbe: 0xff8a10, k: 0, weite: 13 }), o.licht([0, 3.4, 0], { farbe: 0xffd9a0, k: 10, weite: 8 })];
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); const xt = x(T), w0 = T * 9; B.an(tr, a); tr.g.position.set(xt, 0, 3.0); tr.g.rotation.set(0, 0, 0); tr.zeige({ strecke: xt, hub: 1, ausleger: 0.25, seil: 0.35, warnlicht: true, licht: 1 }, T); schleppe(tr, a, 1, { schwank: 0.03 * Math.sin(T * 5) }); a.zeige({ strecke: xt, fensterFL: 1, blinker: 'warn' }, T);
    L[0].position.set(xt + 0.6 + 0.9 * Math.cos(w0), 2.6, 3.0 + 0.9 * Math.sin(w0)); L[0].intensity = 34 * Math.max(0.12, Math.sin(w0)); const xc = a.g.position.x; L[1].position.set(xc - 1.4, 3.1, -0.6);
    const gr = weich(tHu - 0.05, tHu + 0.28, T), an2 = Math.max(0, Math.sin(w0 + 2)), li = { ...LICHT.nacht, ton: '#' + new THREE.Color(0xd3d5f0).lerp(new THREE.Color(0xffb45c), 0.6 * an2).getHexString() };
    // schraeg von hinten links: der rote Wagen mit gehobener Schnauze am Haken, davor der ganze gelbe Abschleppwagen mit Blinklicht, dahinter die Strasse
    fliege(cam, [[S.ab, [xc - 8.0, 2.5, -3.2], [xc + 2.6, 1.6, 3.15], 54], [tHu - 0.1, [xc - 8.5, 2.7, -3.0], [xc + 3.2, 1.6, 3.05], 54], [ende, [xc - 9.5, 3.1, -2.4], [xc + 4.3, 1.75, 2.9], 54]], T);
    // Dale sitzt auf dem Dach: erst Schreck, dann geniesst er die Fahrt
    a.g.updateWorldMatrix(true, true); const dach = a.g.localToWorld(new V(-0.15, 1.43, -0.42)); B.stell(D, [dach.x, dach.y - 0.45, dach.z], { haltung: 'sitzt', sitzhoehe: 0.45, licht: li, schaut: cam, wind: -0.8, gesicht: gr < 0.3 ? 'schreck' : gr < 0.6 ? { art: 'frech', mund: 'schief' } : 'dreist', arme: gr < 0.4 ? 'haendehoch' : { r: 'winkt', l: 'inhueften' }, sprechen: gr < 0.3 ? 0.8 : 0, stoss: 0.03 * Math.sin(T * 11) });
    pass(T); quer.zeige(T); hin.zeige(T); her.zeige(T); B.figuren(cam, T); o.fokus = new V(xt - 3, 0, 4); o.zeige(T, cam);
  } };
}

// 6 bis 8: Abschlepphof
// Motte: das Einzige, was noch aus dem leeren Kofferraum kommt
const mottenbild = (c, z) => { const w = z.w, f = 0.55 + 0.45 * Math.abs(Math.sin(performanceZeit.t * 38)); for (const s of [-1, 1]) { flaeche(c, [[s * 2, -1], [s * 13 * f, -9], [s * 15 * f, -1], [s * 8 * f, 5]], '#cbb89a', w, { ecke: 0.8 }); flaeche(c, [[s * 2, 2], [s * 9 * f, 6], [s * 6 * f, 11]], '#b8a282', w, { ecke: 0.8 }); } linie(c, [[0, -5], [0, 8]], 3.4); };
mottenbild.raum = 24; const performanceZeit = { t: 0 };

// Eine Fahrt: von oben ueber den vollen Hof hinunter an den Kofferraum, um die beiden herum zum Schild, zurueck zum neuen Fernseher, Zeitraffer, Golduhr
function hof(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = abschlepphof(R, { stimmung: 'tag' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'tag'), a = B.neu(limo({ kofferLeer: true })), D = B.fig('dale'), W = B.fig('platzwart'), A = B.fig('assistent'), U = B.fig(variante(LOOKS.dale, { uhr: 'r', uhrgross: 3.0 }));
  const tv = B.neu(requisite('fernseher', { art: 'flach', w: 1.6, schleife: true })), fern = B.neu(new Ding({ was: 'fernbedienung' }, { licht: 'tag' })), umriss = B.neu(luftbild('tv')), tr = B.neu(new Fahrzeug('abschlepp', { grob: true })), dale2 = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' }), ki = kofferinnen(a), motte = B.neu(new Ding({ was: mottenbild }, { licht: 'tag' }));
  const tAuf = w('opens', 1), tLeer = w('empty', 1), tKof = w('trunk', 1), tFrag = w('asks') - 0.1, tTv1 = w('TV', 1), tSie = w('They') - 0.07, tBew = w('prove'), tKauf = w('so', 4), tTV = w('TV', 2), t8 = w('Next', 2) - 0.06, tGold = w('gold'), tUhr = w('watch'), ende = w('Soon') - 0.08, t1 = t8 + 0.3, t2 = t8 + 0.78;
  P.schild.gruppe.scale.setScalar(1.35); P.schild.gruppe.position.set(-3.7, 2.45, 7.7); P.schild.gruppe.rotation.y = Math.PI / 2; const glanz = B.neu(effekt.glanz({ ort: [0, 0, 0], t0: tUhr, dauer: 0.7, groesse: 0.34 })), staub = B.neu(effekt.staub({ ort: [0, 0.05, 10.4], t0: tTV, dauer: 0.8, groesse: 0.8 })); welt(o, 'abschlepphof', [[-8, 8, 0, 30]], { autos: 1 }); wolken(o, [[92, 12, 330, 3], [78, 20, 260, 0, 1], [108, 21, 280, 5], [122, 13, 330, 1], [136, 22, 260, 9], [148, 14, 340, 4, 1], [162, 11, 330, 0], [172, 20, 300, 2], [186, 13, 320, 5, 1], [158, 27, 220, 10], [112, 30, 230, 8]]);
  const auf = (T, t0) => Math.min(1, 1.12 * weich(t0, t0 + 0.2, T)) - 0.06 * Math.max(0, stoss(T, t0 + 0.2, 0.6, 3));
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); performanceZeit.t = T; W.kippt = D.kippt = undefined; o.mische('nachmittag', weich(t8, t2, T)); P.schild.strich(klemm((T - tBew + 0.12) / 0.75)); P.tor.auf(1);
    const fall1 = stoss(T, tTV, 0.6, 3.4), drin = T >= tTV;
    fliege(cam, [[S.ab, [0.5, 4.3, -15.2], [0, 3.9, 9], 56], [S.ab + 0.32, [0.42, 3.9, -12.9], [0, 3.6, 9], 56], [w('car', 3) + 0.05, [0.2, 3.1, -1.8], [0, 2.2, 12], 55], [tAuf - 0.05, [0.75, 2.7, 4.6], [0, 1.6, 10.6], 53], [tKof + 0.35, [1.25, 2.5, 5.2], [-0.02, 1.6, 10.4], 51], [tTv1, [2.7, 2.3, 5.8], [0, 1.6, 9.8], 50], [tSie, [3.45, 2.3, 6.35], [0.05, 1.7, 9.4], 52], [tBew + 0.15, [4.9, 2.35, 8.1], [-2.1, 1.75, 8.5], 54], [w('one', 1) - 0.05, [4.95, 2.3, 7.8], [-2.0, 1.75, 8.6], 54], [tKauf + 0.05, [4.5, 2.2, 7.0], [-0.9, 1.6, 9.6], 54], [tTV, [3.6, 2.1, 6.0], [0.2, 1.4, 10.3], 52], [t2, [2.9, 2.0, 5.0], [0.35, 1.45, 10.5], 53], [tUhr + 0.1, [2.35, 1.85, 5.6], [0.0, 1.5, 9.8], 49], [ende, [2.5, 2.1, 5.3], [0.0, 1.55, 9.8], 50]], T, { schlag: 0.6 * fall1 });
    // Wagen: Kofferraum auf, Fernseher rein, weg, am Haken zurueck
    const fort = fall(t8, t1, T), da = rasch(t1, t2, T), dz = T < t8 ? 0 : T < t1 ? 16 * fort : 16 * (1 - da), kof = T < t8 ? auf(T, tAuf) : T < t1 ? 1 - weich(t8 + 0.01, t8 + 0.12, T) : auf(T, t2); B.an(a);
    a.g.position.set(0, 0, 13 + dz); a.g.rotation.set(0, -Math.PI / 2, 0); a.zeige({ strecke: dz, kofferraum: kof, federn: (drin && T < t1 ? -0.1 : 0) + 0.05 * fall1 + 0.02 * stoss(T, tAuf, 0.5, 5), nick: drin && T < t1 ? 0.025 + 0.02 * fall1 : 0 }, T); dale2.zeige({ sichtbar: T > t8 && T < t1, gesicht: 'dreist' }, cam, T); ki.an(kof > 0.3 ? 1.0 : 0);
    if (T >= t1 && T < t2 + 0.5) { B.an(tr); tr.g.position.set(0, 0, 13 + dz + 6.1 + 12 * weich(t2, t2 + 0.5, T)); tr.g.rotation.set(0, -Math.PI / 2, 0); tr.zeige({ strecke: dz, hub: 1, warnlicht: true }, T); }
    // Motte und Fernbedienung: mehr ist nicht drin
    if (T > tAuf + 0.1 && T < tAuf + 1.7) { const m = T - tAuf - 0.1; B.an(motte); motte.g.position.set(0.1 - 0.45 * m + 0.08 * Math.sin(m * 10), 0.95 + 1.15 * m, 10.9 - 0.5 * m); motte.zeige({ gross: 0.6, dreh: 0.4 * Math.sin(m * 9) }, cam, T); }
    const nimm = weich(tKof + 0.15, tKof + 0.42, T); if (T > tAuf - 0.1 && T < tFrag) { const F = new V(0.1, 0.78, 11.0).lerp(new V(0.3, 1.02, 9.75), nimm); B.an(fern); fern.g.position.copy(F); fern.zeige({ gross: 1.3, dreh: 1.0 - 0.7 * nimm }, cam, T); }
    // Dale
    const DW = weg([[S.ab, [0.75, 0, 5.2]], [tAuf - 0.22, [0.78, 0, 9.55]], [tSie - 0.05, [0.79, 0, 9.56]], [tBew + 0.02, [-0.75, 0, 9.4]], [tKauf - 0.06, [-0.751, 0, 9.4]], [tTV - 0.16, [1.5, 0, 10.0]], [t8 - 0.18, [1.51, 0, 10.01]], [t8 + 0.1, [1.45, 0, 11.4]], [t2 - 0.06, [1.45, 0, 12.5]], [t2 + 0.28, [0.95, 0, 9.5]], [ende + 1, [0.951, 0, 9.5]]], T), lauf = DW.v > 0.3;
    let dp;
    if (T < tAuf - 0.22) dp = { haltung: 'geht', nach: -Math.PI / 2, laufphase: gang(DW.s), gesicht: 'dreist', haelt: { l: 'schluessel' } };
    else if (T < tFrag) dp = posenspur([[0, { haltung: 'steht', gesicht: 'dreist', arme: { r: 'zeigt', l: 'inhueften' }, gier: 0.4 }], [tLeer - 0.04, { haltung: 'fassungslos', gesicht: { art: 'schreck', mund: 'schrei' }, schaut: cam, stoss: 0.1, sprechen: 1 }, 0.12], [tKof + 0.12, { haltung: 'steht', gesicht: 'betroffen', hand: { r: { ziel: fern.g.position.clone(), vor: true }, l: [-0.45, 0.9] } }, 0.12]], T);
    else if (T < tSie) { const t0 = tFrag + 0.12, uz = klemm((T - t0) / (tTv1 + 0.05 - t0)), M = [0.0, 2.2, 9.7], bb = 0.6, hh = 0.36, P0 = [[bb, -hh], [bb, hh], [-bb, hh], [-bb, -hh]], q = Math.min(2.999, uz * 3), i = Math.floor(q), h = misch(P0[i], P0[i + 1], q - i), fertig = uz >= 1; B.an(umriss);
      umriss.g.position.set(...M); umriss.Z.u = uz * 0.76 + (fertig ? 0.24 : 0); umriss.zeige({ gross: 1.1, sichtbar: uz > 0.02, dreh: fertig ? 0.03 * Math.sin(T * 5) : 0 }, cam, T);
      dp = { haltung: 'steht', gesicht: fertig ? { art: 'betroffen', mund: 'traurig' } : { art: 'betroffen', mund: 'o' }, sprechen: 0.4 + 0.5 * Math.abs(Math.sin(T * 13)), hand: { r: fertig ? { ziel: [0.62, 1.55], form: 'offen' } : { ziel: new V(M[0] + h[0], M[1] + h[1], M[2]), form: 'finger', zeig: 1.0 }, l: { ziel: [-0.55, 1.35 + 0.05 * Math.sin(T * 9)] } }, haelt: { l: { was: 'fernbedienung', gross: 1.2 } }, gier: fertig ? 0.1 : 0.5, traenen: fertig ? 0.7 : 0 }; }
    else if (T < t8) dp = lauf ? { haltung: 'geht', nach: DW.nach, laufphase: gang(DW.s), gesicht: 'dreist', schaut: cam, arme: 'haendereiben' } : T < tKauf - 0.1 ? { haltung: 'verschraenkt', gesicht: 'dreist', schaut: cam, kopfneig: 0.06 } : posenspur([[0, { haltung: 'haendereiben', gesicht: 'gierig', schaut: tv }], [tTV + 0.02, { haltung: 'salutiert', gesicht: 'dreist', schaut: cam }, 0.14]], T);
    else dp = lauf ? { haltung: 'rennt', nach: DW.nach, laufphase: gang(DW.s, true), gesicht: 'dreist' } : { haltung: 'steht', gesicht: 'betroffen', hand: { l: { ziel: [-0.1, 1.12], form: 'finger', zeig: 0.2, vor: true }, r: { ziel: [0.42, 1.25], form: 'offen', vor: true } }, sprechen: 0.6 };
    const mitUhr = T >= tGold + 0.02; if (mitUhr) dp = { haltung: 'steht', gesicht: 'dreist', schaut: cam, hand: { r: { ziel: [0.5, 1.45 + 0.02 * Math.sin(T * 9)], vor: true }, l: 'inhueften' }, stoss: 0.12 * stoss(T, tGold + 0.04, 0.4, 6) }; if (mitUhr) dp.hand.l = [-0.42, 0.62];
    if (!(T > t8 + 0.1 && T < t2 - 0.06)) B.stell(mitUhr ? U : D, DW.p, dp);
    // Platzwart: Klemmbrett, Schulterzucken, zeigt auf das Schild
    const WW = weg([[S.ab, [-0.65, 0, 4.4]], [tAuf - 0.15, [-0.78, 0, 9.6]], [tSie - 0.05, [-0.79, 0, 9.6]], [tBew + 0.02, [-1.95, 0, 8.95]], [tTV + 0.18, [-1.96, 0, 8.95]], [tTV + 0.66, [-1.15, 0, 10.3]], [ende + 1, [-1.151, 0, 10.3]]], T), wl = WW.v > 0.3;
    B.stell(W, WW.p, wl ? { haltung: 'geht', nach: WW.nach, laufphase: gang(WW.s), haelt: { r: 'klemmbrett' }, gesicht: 'muede' } : T < tFrag ? { haltung: T < tLeer ? 'schreibt' : 'steht', haelt: { l: 'klemmbrett', r: 'stift' }, gesicht: T > tLeer + 0.25 ? 'misstrauisch' : 'muede', gier: T > tLeer + 0.25 ? -0.5 : 0 } : T < tSie ? { haltung: 'kratztkopf', gesicht: 'misstrauisch', gier: -0.6, haelt: { l: 'klemmbrett' } } : T < tTV ? { haltung: 'schultert', gesicht: 'betroffen', schaut: D.g, sprechen: 0.4 + 0.4 * Math.sin(T * 15) } : T < tGold ? { haltung: 'kratztkopf', gesicht: T < t8 ? 'muede' : 'misstrauisch', schaut: D.g } : { haltung: 'schultert', gesicht: 'muede', schaut: U.g });
    // Gehilfe rennt mit dem neuen Fernseher aus dem Kassenhaeuschen
    const tA = tKauf - 0.55; if (T > tA && T < t8 + 0.3) { const AW = weg([[tA, [-4.6, 0, 6.0]], [tTV - 0.2, [-0.35, 0, 9.55]], [tTV + 0.14, [-0.351, 0, 9.55]], [tTV + 0.8, [-3.6, 0, 7.6]]], T), rein = weich(tTV - 0.25, tTV - 0.01, T), v = new V(AW.p[0] + 0.25, 0.76 + 0.03 * Math.sin(T * 24), AW.p[2] + 0.42).lerp(new V(0, 0.62, 10.72), rein); v.y += 0.35 * Math.sin(rein * 3.14) - (drin ? 0.08 : 0);
      B.stell(A, AW.p, { haltung: AW.v > 0.3 ? 'rennt' : 'steht', nach: AW.v > 0.3 ? AW.nach : undefined, laufphase: gang(AW.s * 0.7), gesicht: drin ? 'muede' : 'schmerz', schweiss: 1, ...(drin ? { arme: AW.v > 0.3 ? 'rennt' : 'haengt' } : { hand: { l: v.clone().add(new V(-0.55, 0.05, -0.12)), r: v.clone().add(new V(0.55, 0.05, -0.12)) } }) });
      B.an(tv); tv.position.set(v.x, v.y, v.z + (T > t8 ? dz : 0)); tv.rotation.set(0, misch(Math.PI / 2 + 0.15, Math.PI, weich(tA + 0.35, tTV - 0.1, T)), 0.08 * Math.sin(T * 12) * (1 - rein)); const stopf = weich(t8 - 0.18, t8 + 0.03, T); tv.scale.set(1 - 0.2 * stopf, 1 - 0.9 * stopf, 1); if (T > t8 + 0.04) tv.visible = false; }
    if (T > tTV) B.an(staub); B.figuren(cam, T); if (staub.g.visible) staub.zeige(T, cam);
    if (T > tUhr - 0.02) { B.an(glanz); const p = U.hand('r'); glanz.g.position.set(p.x + 0.08, p.y + 0.12, p.z - 0.18); glanz.zeige(T, cam); }
    o.zeige(T, cam);
  } };
}
