// Einstellungen 4 bis 8: Wohnzimmer, Abschleppen bei Nacht, Abschlepphof (Kofferraum, Fernseher, Golduhr)
import { THREE, V, Kamera, stoss, zitter, stadt, abschlepphof, wohnzimmer, Ding, LOOKS, variante, imWagen, bewegung, effekt, requisite, weich, misch, klemm, an, rasch, fall, feder, limo, Fahrzeug, schleppe, Buehne, einstellung, gang, amWagen, farbschirm, posenspur, mische, luftbild, LICHT, GLAS, canvasTex, zeichne, kofferinnen, IchHaende, flaeche, linie } from './kralle_hilfe.js';

export const szenen = (plan) => [
  { id: 'zimmer', ab: plan.an('By') - 0.06, bau: zimmer },
  { id: 'nachtab', ab: plan.an('So', 3) - 0.06, bau: abschleppen },
  { id: 'hof', ab: plan.an('He', 4) - 0.06, bau: hof },
];

// 4: Dales Wohnzimmer, mit Strafzetteln tapeziert
function zimmer(R, plan, S) {
  const truck = new Fahrzeug('abschlepp', { grob: true }), w = (s, n) => plan.an(s, n);
  const o = wohnzimmer(R, { stimmung: 'abend', leiter: true, aussen: truck.g }), cam = new Kamera(48), B = new Buehne(o, 'abend'), D = B.fig('dale', { licht: 'innen' }); o.gruppe.add(D.g);
  const tSprung = w('wallpapered') + 0.02, tRahmen = tSprung + 0.62, ende = w('So', 3) - 0.06, kaffee = farbschirm(o.scene, 0x6b3a1c), blink = new THREE.PointLight(0xff8a10, 0, 7, 1.2); blink.position.set(1.55, 1.6, -1.5); o.scene.add(blink);
  const lose = [0, 1, 2].map((i) => B.neu(new Ding({ was: 'strafzettel' }, { licht: 'innen' })));
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab, B0 = tSprung - S.ab;
    cam.stelle([[0, [0.02, 2.0, 0.2], [0.0, 2.02, -2.2], 44], [0.4, [0.22, 1.95, 0.75], [0.24, 1.92, -2.2], 49, 'linear'], [B0, [0.28, 1.42, 3.05], [0.0, 1.52, -1.6], 60], [tRahmen - S.ab + 0.1, [0.02, 1.4, 2.5], [-0.22, 1.5, -1.6], 54], [ende - S.ab, [-0.12, 1.44, 1.75], [-0.3, 1.56, -1.6], 50]], t, { schlag: 0.5 * stoss(T, tSprung + 0.3, 0.4, 8) });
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
    o.zeige(T, cam, { tapete: tap, lampe: 1, tvHell: 1 }); kaffee.zeige(cam, { deckung: 1 - weich(S.ab, S.ab + 0.3, T), b: 1.1, h: 1.1 });
  } };
}

// 5: Nacht am Hydranten, der Abschleppwagen holt die Limousine
function abschleppen(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = stadt(R, { stimmung: 'nacht' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'nacht'), tr = B.neu(new Fahrzeug('abschlepp', { text: 'CITY TOWING' })), a = B.neu(limo()), D = B.fig('dale'), C = B.fig('polizist'); P.verbotsschild.position.set(0.0, 0.14, 6.62); P.verbotsschild.rotation.y = Math.PI / 2 - 0.12;
  const los = w('city', 1) - 0.18, ende = w('He', 4) - 0.06, x = (T) => 3.4 + 2.6 * Math.max(0, T - los) ** 2, blitz = farbschirm(o.scene, 0xfff2d0), L = [o.licht([0, 0, 0], { farbe: 0xff8a10, k: 0, weite: 13 }), o.licht([0.6, 3.2, 6.6], { farbe: 0xffd9a0, k: 9, weite: 7 })];
  const tHu = plan.an('towing', 1);
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab, b = bewegung(x, T), hub = weich(S.ab - 0.7, los + 0.1, T); tr.g.position.set(b.x, 0, 3.6); tr.g.rotation.set(0, 0, 0); tr.zeige({ strecke: b.x, hub, ausleger: 0.25, seil: 0.35, warnlicht: true, licht: 1, nick: b.nick }, T); schleppe(tr, a, hub, { schwank: 0.05 * Math.sin(T * 5) });
    const w0 = T * 9; L[0].position.set(b.x + 0.6 + 0.9 * Math.cos(w0), 2.6, 3.6 + 0.9 * Math.sin(w0)); L[0].intensity = 34 * Math.max(0.12, Math.sin(w0));
    cam.stelle([[0, [-8.3, 1.75, 4.8], [0, 1.45, 4.85], 50], [los - S.ab + 0.1, [-8.1, 1.7, 4.85], [0, 1.4, 4.9], 50], [tHu - S.ab + 0.12, [-6.75, 1.5, 5.0], [-1.6, 1.36, 5.45], 48], [ende - S.ab, [-6.3, 1.46, 5.05], [-2.2, 1.36, 5.5], 45]], t, { wackeln: 0.01 });
    const gr = weich(tHu - 0.05, tHu + 0.32, T), an2 = Math.max(0, Math.sin(w0 + 2)) * klemm(1.4 - (b.x - 3.4) / 9), li = { ...LICHT.nacht, ton: '#' + new THREE.Color(0xd3d5f0).lerp(new THREE.Color(0xffb45c), 0.75 * an2).getHexString() };
    B.stell(D, [-3.75, 0.14, 5.72], { haltung: 'steht', licht: li, richtung: misch(-0.55, 0, gr), gier: misch(-0.35, 0, gr), blick: [-0.9 * (1 - gr), 0], haelt: { r: 'einkaufstuete' }, arme: { l: gr > 0.5 ? 'inhueften' : 'haengt' }, gesicht: T < los + 0.35 ? 'schreck' : gr < 0.2 ? 'betroffen' : gr < 0.6 ? { art: 'frech', mund: 'schief' } : 'dreist', kopfneig: -0.1 * gr, stoss: 0.1 * stoss(T, los, 0.5, 5) });
    B.stell(C, [-1.5, 0.14, 5.62], { haltung: 'schreibt', licht: li, gesicht: 'streng', haelt: { l: 'notizblock', r: 'stift' }, richtung: 0.4 });
    B.figuren(cam, T); blitz.zeige(cam, { deckung: 0.75 * weich(ende - 0.09, ende - 0.005, T), b: 1.1, h: 1.1 }); o.zeige(T, cam);
  } };
}

// 6 bis 8: Abschlepphof
// Motte: das Einzige, was noch aus dem leeren Kofferraum kommt
const mottenbild = (c, z) => { const w = z.w, f = 0.55 + 0.45 * Math.abs(Math.sin(performanceZeit.t * 38)); for (const s of [-1, 1]) { flaeche(c, [[s * 2, -1], [s * 13 * f, -9], [s * 15 * f, -1], [s * 8 * f, 5]], '#cbb89a', w, { ecke: 0.8 }); flaeche(c, [[s * 2, 2], [s * 9 * f, 6], [s * 6 * f, 11]], '#b8a282', w, { ecke: 0.8 }); } linie(c, [[0, -5], [0, 8]], 3.4); };
mottenbild.raum = 24; const performanceZeit = { t: 0 };

function hof(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = abschlepphof(R, { stimmung: 'tag' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'tag'), C = [0, 0, 13], a = B.neu(limo({ kofferLeer: true })), D = B.fig('dale'), W = B.fig('platzwart'), A = B.fig('assistent'), U = B.fig(variante(LOOKS.dale, { uhr: 'r', uhrgross: 2.6 }));
  const tv = B.neu(requisite('fernseher', { art: 'flach', w: 1.6, schleife: true })), fern = B.neu(new Ding({ was: 'fernbedienung' }, { licht: 'tag' })), umriss = B.neu(luftbild('tv')), weiss = farbschirm(o.scene, 0xfff2d0), tr = B.neu(new Fahrzeug('abschlepp', { grob: true })), dale2 = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' });
  const t6b = w('opens', 1) - 0.06, t6c = w('asks') - 0.1, t6e = w('trunk', 1) - 0.08, t6a = w('picks') + 0.32, t7 = w('They') - 0.07, t7b = w('so', 4) - 0.04, tTV = w('TV', 2), t8 = w('Next', 2) - 0.06, tGold = w('gold'), tUhr = w('watch'), ende = w('Soon') - 0.08, tOn = w('opens', 1), tTv1 = w('TV', 1);
  P.schild.gruppe.scale.setScalar(1.3); P.schild.gruppe.position.y = 2.02; const ki = kofferinnen(a), ich = B.neu(new IchHaende({ licht: 'tag', dick: 0.05 })), motte = B.neu(new Ding({ was: mottenbild }, { licht: 'tag' })); const glanz = B.neu(effekt.glanz({ ort: [0, 0, 0], t0: tUhr, dauer: 0.7, groesse: 0.27 })), staub = B.neu(effekt.staub({ ort: [0, 0.05, 10.4], t0: tTV, dauer: 0.8, groesse: 0.8 }));
  const wagen = (T, q = {}, dz = 0) => { a.g.position.set(C[0], 0, C[2] + dz); a.g.rotation.set(0, -Math.PI / 2, 0); a.zeige({ strecke: dz, ...q }, T); };
  const auf = (T, t0) => Math.min(1, 1.12 * weich(t0, t0 + 0.2, T)) - 0.06 * Math.max(0, stoss(T, t0 + 0.2, 0.6, 3));
  // 6a durchs Tor auf die Kamera zu, das Schild ueber ihm
  const s6a = (t, T) => {
    B.an(a); wagen(T); a.g.visible = false; const q = klemm((T - S.ab + 0.3) / (t6a - S.ab + 0.3)), zz = misch(5.2, 8.35, q);
    cam.stelle([[0, [0.5, 1.2, 11.0], [0.1, 1.95, 0], 57], [t6a - S.ab, [0.42, 1.22, 10.75], [0.06, 1.95, 0], 55]], t);
    B.stell(D, [0.42, 0, zz], { haltung: 'geht', nach: -Math.PI / 2 - 0.0, laufphase: gang(zz), gesicht: 'dreist', haelt: { l: 'schluessel' }, hand: { l: { ziel: [-0.55, 1.42 + 0.03 * Math.sin(T * 16)], winkel: 0.9 * Math.sin(T * 18) } }, blick: [0, 0] });
    B.stell(W, [-0.55, 0, zz - 1.0], { haltung: 'geht', nach: -Math.PI / 2, laufphase: gang(zz - 0.5), haelt: { r: 'klemmbrett' }, gesicht: 'muede' });
  };
  // 6a2 am Wagen, beide vor dem Kofferraum
  const s6a2 = (t, T) => {
    B.an(a); wagen(T); dale2.zeige({ sichtbar: false }, cam, T); const q = Math.min(1, t / 0.3), hin = weich(t6b - 0.3, t6b - 0.06, T);
    cam.stelle([[0, [0.5, 1.5, 5.4], [0.05, 1.35, 11], 47], [t6b - t6a, [0.28, 1.44, 6.1], [0.0, 1.28, 11], 45]], t);
    B.stell(D, [0.72, 0, misch(9.35, 9.75, q)], { haltung: 'steht', gesicht: 'dreist', haelt: { l: 'schluessel' }, hand: { l: { ziel: [-0.6, 1.3 + 0.03 * Math.sin(T * 16)], winkel: 0.6 * Math.sin(T * 18) }, r: hin > 0 ? new V(misch(0.4, 0.2, hin), misch(0.95, 1.12, hin), 10.5) : [0.4, 0.86] }, schaut: cam });
    B.stell(W, [-0.68, 0, 10.0], { haltung: 'schreibt', haelt: { l: 'klemmbrett', r: 'stift' }, gesicht: 'muede', richtung: -0.3 });
  };
  // 6b Blick aus dem Kofferraum, dann von oben hinein: nur die Fernbedienung ist noch da
  const s6b = (t, T) => {
    const k = auf(T, tOn - 0.2), gasp = tOn + 0.28; B.an(a); wagen(T, { kofferraum: k, federn: 0.02 * stoss(T, tOn, 0.5, 5) }); dale2.zeige({ sichtbar: false }, cam, T); W.kippt = D.kippt = 0; ki.an(1.2);
    cam.stelle([[0, [0.0, 1.13, 11.04], [0.0, 1.19, 9.4], 62], [0.2, [0.0, 1.16, 11.04], [0.0, 1.19, 9.4], 62], [t6e - t6b, [0.0, 1.2, 10.85], [0.0, 1.22, 9.4], 60]], t, { schlag: 0.4 * stoss(T, tOn + 0.02, 0.35, 9) });
    B.stell(D, [0.33, 0, 9.55], posenspur([[0, { haltung: 'steht', gesicht: 'dreist', kopfneig: -0.08, neigung: 0.06, schaut: cam }], [gasp, { haltung: 'fassungslos', gesicht: { art: 'schreck', mund: 'schrei' }, stoss: 0.1, sprechen: 1 }, 0.12]], T));
    B.stell(W, [-0.35, 0, 9.46], { haltung: 'steht', gesicht: T > gasp + 0.06 ? 'misstrauisch' : 'neutral', gier: T > gasp + 0.1 ? 0.6 : 0.1, blick: [0.2, 0.6], haelt: { l: 'klemmbrett' } });
  };
  const s6e = (t, T) => {
    B.an(a); wagen(T, { kofferraum: 1 }); dale2.zeige({ sichtbar: false }, cam, T); ki.an(0.8); const tG = w('and', 4), nimm = weich(tG - 0.24, tG - 0.06, T), heb = weich(tG - 0.04, tG + 0.16, T);
    cam.stelle([[0, [0.05, 2.2, 9.6], [0.0, 0.7, 10.98], 32], [t6c - t6e, [0.03, 2.12, 9.65], [0.0, 0.72, 10.98], 30]], t);
    const F = new V(-0.04, 0.8, 11.1).lerp(new V(-0.12, 1.35, 10.55), heb); fern.g.position.copy(F); fern.zeige({ gross: 0.95 + 0.4 * heb, dreh: 1.1 - 0.7 * heb }, cam, T);
    B.an(ich); ich.zeige({ r: { ziel: F.clone().add(new V(-0.28 * (1 - nimm) - 0.02, 0.1 + 0.25 * (1 - nimm), -0.25 * (1 - nimm))), form: nimm > 0.9 ? 'greif' : 'offen', von: [0.75, -1.3] } }, cam, T);
    const m = T - t6e; performanceZeit.t = T; motte.g.position.set(0.2 - 0.35 * m + 0.06 * Math.sin(m * 11), 0.95 + 0.75 * m, 11.15 - 0.3 * m); motte.zeige({ gross: 0.42, dreh: 0.4 * Math.sin(m * 9) }, cam, T);
  };
  // 6c von aussen: Dale malt einen riesigen Fernseher in die Luft
  const s6c = (t, T) => {
    B.an(a); wagen(T, { kofferraum: 1 }); dale2.zeige({ sichtbar: false }, cam, T);
    cam.stelle([[0, [-1.9, 2.1, 5.7], [0.0, 1.42, 10.0], 50], [t7 - t6c, [-0.25, 2.0, 5.1], [0.0, 1.42, 10.0], 48]], t);
    const t0 = t6c + 0.12, uz = klemm((T - t0) / (tTv1 + 0.05 - t0)), M = [0.0, 2.12, 9.7], bb = 0.6, hh = 0.36, P0 = [[bb, -hh], [bb, hh], [-bb, hh], [-bb, -hh]], q = Math.min(2.999, uz * 3), i = Math.floor(q), h = misch(P0[i], P0[i + 1], q - i), fertig = uz >= 1;
    umriss.g.position.set(...M); umriss.Z.u = uz * 0.76 + (fertig ? 0.24 : 0); umriss.zeige({ gross: 1.0, sichtbar: uz > 0.02, dreh: fertig ? 0.03 * Math.sin(T * 5) : 0 }, cam, T);
    B.stell(D, [0.78, 0, 9.55], { haltung: 'steht', gesicht: fertig ? { art: 'betroffen', mund: 'traurig' } : { art: 'betroffen', mund: 'o' }, sprechen: 0.4 + 0.5 * Math.abs(Math.sin(T * 13)), hand: { r: fertig ? { ziel: [0.62, 1.55], form: 'offen' } : { ziel: new V(M[0] + h[0], M[1] + h[1], M[2]), form: 'finger', zeig: 1.0 }, l: { ziel: [-0.55, 1.35 + 0.05 * Math.sin(T * 9)] } }, haelt: { l: { was: 'fernbedienung', gross: 1.2 } }, gier: fertig ? 0.1 : 0.5, traenen: fertig ? 0.7 : 0 });
    B.stell(W, [-0.8, 0, 9.65], { haltung: 'kratztkopf', gesicht: 'misstrauisch', gier: -0.6, haelt: { l: 'klemmbrett' } });
  };
  // 7a Schild am Kassenhaeuschen
  const s7a = (t, T) => {
    B.an(a); wagen(T, {}); dale2.zeige({ sichtbar: false }, cam, T); const st = klemm((T - w('prove') + 0.1) / 0.7);
    cam.stelle([[0, [-0.3, 2.75, 9.3], [-4.6, 1.62, 6.6], 53], [t7b - t7, [-0.45, 2.7, 9.2], [-4.6, 1.64, 6.6], 52]], t);
    B.stell(W, [-3.12, 0, 8.18], { haltung: 'schultert', gesicht: 'betroffen', schaut: D.g, sprechen: 0.4 + 0.4 * Math.sin(T * 15) }); B.stell(D, [-2.52, 0, 7.16], { haltung: 'verschraenkt', gesicht: 'dreist', schaut: cam, kopfneig: 0.06 });
  };
  // 7b, 8 feste Achse auf den Kofferraum
  const s7b = (t, T) => {
    const rein = weich(tTV - 0.3, tTV - 0.02, T), hoch = weich(t7b, tTV - 0.3, T), drin = T >= tTV, fall1 = stoss(T, tTV, 0.6, 3.4); B.an(a, tv, staub); wagen(T, { kofferraum: 1, federn: drin ? -0.1 + 0.05 * fall1 : 0, nick: drin ? 0.025 + 0.02 * fall1 : 0 }); dale2.zeige({ sichtbar: false }, cam, T);
    cam.stelle([[0, [0.2, 1.55, 4.1], [0.0, 1.3, 11], 48], [t8 - t7b, [0.1, 1.55, 4.5], [0.0, 1.32, 11], 46]], t, { schlag: 1.2 * fall1 });
    tv.position.set(misch(0.02, 0, rein), misch(misch(0.75, 1.3, hoch), 0.62, rein) + 0.25 * Math.sin(rein * 3.14) - (drin ? 0.08 : 0), misch(9.75, 10.72, rein)); tv.rotation.set(0, Math.PI, 0.12 * Math.sin(T * 9) * (1 - rein));
    B.stell(W, [-0.88, 0, 9.45], { haltung: 'steht', gesicht: drin ? 'muede' : 'schmerz', richtung: drin ? 0 : 0.45, neigung: drin ? 0.1 : 0, hand: drin ? undefined : { r: tv.position.clone().add(new V(-0.72, 0.3, -0.12)), l: tv.position.clone().add(new V(-0.6, 0.06, -0.12)) }, schweiss: 1 });
    B.stell(D, [0.88, 0, 9.4], posenspur([[0, { haltung: 'haendereiben', gesicht: 'gierig', richtung: -0.3 }], [tTV + 0.02, { haltung: 'salutiert', gesicht: 'dreist', schaut: cam }, 0.14]], T));
  };
  const s8 = (t, T) => {
    // Zeitraffer: Wagen weg, am Haken zurueck, Deckel auf; dann die Uhr
    const t1 = t8 + 0.26, t2 = t8 + 0.68, weg = fall(t8, t1, T), da = rasch(t1, t2, T), dz = T < t1 ? 16 * weg : 16 * (1 - da), kA = auf(T, t2 - 0.02); o.mische('nachmittag', weich(t8, t2, T));
    B.an(a, tr); wagen(T, { kofferraum: T < t1 ? 1 - weg : kA }, dz); if (T >= t1 && T < t2 + 0.3) { tr.g.position.set(0, 0, 13 + dz + 6.1 + 9 * weich(t2, t2 + 0.3, T)); tr.g.rotation.set(0, -Math.PI / 2, 0); tr.zeige({ strecke: dz, hub: 1, warnlicht: true }, T); } else tr.g.visible = false; if (T < t1) { B.an(tv); tv.position.set(0, 0.54, 10.72 + dz); tv.rotation.set(0, Math.PI, 0); } dale2.zeige({ sichtbar: T < t1, gesicht: 'dreist' }, cam, T);
    cam.stelle([[0, [0.1, 1.55, 4.5], [0.0, 1.32, 11], 46], [t2 - t8, [0.1, 1.55, 4.7], [0.0, 1.32, 11], 46], [tGold - t8, [0.35, 1.5, 6.2], [0.4, 1.36, 11], 42], [tUhr - t8 + 0.05, [0.62, 1.46, 7.1], [0.63, 1.4, 11], 38], [ende - t8, [0.64, 1.47, 7.25], [0.66, 1.42, 11], 36]], t);
    if (T > t2 - 0.2) { const mitUhr = T >= tGold + 0.06, nackt = { haltung: 'steht', gesicht: 'betroffen', hand: { l: { ziel: [-0.1, 1.12], form: 'finger', zeig: 0.2, vor: true }, r: { ziel: [0.42, 1.25], form: 'offen', vor: true } }, sprechen: 0.6 }, stolz = { haltung: 'steht', gesicht: 'dreist', schaut: cam, hand: { r: { ziel: [0.47, 1.42 + 0.02 * Math.sin(T * 9)], vor: true }, l: [-0.42, 0.62] }, stoss: 0.12 * stoss(T, tGold + 0.06, 0.4, 6) };
      B.stell(mitUhr ? U : D, [0.75, 0, 9.4], mitUhr ? stolz : nackt); B.stell(W, [-0.7, 0, 9.55], T < tGold ? { haltung: 'kratztkopf', gesicht: 'misstrauisch', schaut: D.g } : { haltung: 'schultert', gesicht: 'muede', haelt: null, schaut: U.g });
      if (T > tUhr - 0.02) { B.an(glanz); glanz.g.userData.an = 1; } }
  };
  const L = [[S.ab, s6a], [t6a, s6a2], [t6b, s6b], [t6e, s6e], [t6c, s6c], [t7, s7a], [t7b, s7b], [t8, s8]];
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); ki.an(0); W.kippt = D.kippt = undefined; o.mische('nachmittag', 0); P.schild.strich(klemm((T - w('prove') + 0.12) / 0.75)); P.tor.auf(1); einstellung(L, T); B.figuren(cam, T);
    if (glanz.g.visible) { const p = U.hand('r'); glanz.g.position.set(p.x + 0.05, p.y + 0.17, p.z - 0.14); glanz.zeige(T, cam); } if (staub.g.visible) staub.zeige(T, cam);
    weiss.zeige(cam, { deckung: 0.75 * (1 - weich(S.ab, S.ab + 0.12, T)), b: 1.1, h: 1.1 }); o.zeige(T, cam);
  } };
}
