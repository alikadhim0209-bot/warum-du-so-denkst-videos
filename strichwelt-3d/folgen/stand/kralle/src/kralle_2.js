// Fahrt 2 ("So the next week" bis "people still in it"): EINE lange Seitwaertsfahrt die Ladenzeile entlang, Vormittag bis violetter Abend.
// Fahrt 3 ("your driveway"): aus dem Wagen durch die Scheibe hinaus, ueber den roten Wagen in die Morgenvorstadt.
import { THREE, V, Kamera, stoss, stadt, vorstadt, Ding, IchHaende, LOOKS, LICHT, PASSANTEN, imWagen, bewegung, effekt, requisite, weich, misch, klemm, limo, Fahrzeug, Buehne, gang, farbschirm, haeuschen, posenspur, cockpit, ausGruppe, fruehstueck, canvasTex, raeume, baumweg, dalmatiner } from './kralle_hilfe.js';
import { fliege, kran, weg, leute, querverkehr, mischlicht } from './kralle_a1.js';

export const szenen = (plan) => [
  { id: 'woche', ab: plan.an('So', 2) - 0.04, rein: { art: 'blende', dauer: 0.3 }, bau: woche },
  { id: 'einfahrt', ab: plan.an('Then', 3) - 0.06, bau: einfahrt },
];

function woche(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = stadt(R, { stimmung: 'tag', schatten: 30 }), P = o.punkte, cam = new Kamera(50), B = new Buehne(o, 'tag'), a = B.neu(limo()), dale = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' });
  o.fokusWeite = 9; P.ampel.stelle('gruen'); baumweg(o, 4.8, 6.25); P.haltestelle.zeige(false); P.bank.zeige(false); P.verbotsschild.visible = false;
  // Loeschzug, Hund, Besatzung
  const lz = B.neu(new Fahrzeug('feuerwehr', { umlicht: 12, glasFront: 0.35, glasSeite: 0.4 })), hund = B.neu(dalmatiner({ licht: 'tag' })), G1 = imWagen(lz, LOOKS.feuerwehr1, 'fahrer', { licht: 'tag' }), G2 = imWagen(lz, LOOKS.feuerwehr2, 'beifahrer', { licht: 'tag' });
  // Wartehaeuschen, zur Seite +x offen
  const XS = -2.6, H = haeuschen(o); H.g.position.set(XS, 0.14, 7.05); for (const c of H.g.children) if (c.position.x > 2) c.position.x = -2.18; raeume(o, [-3.9, -2.4, 0.1, 1.4, 8.8, 9.6]);
  const sitzt = [B.fig('zeitungsmann'), B.fig('junge'), B.fig('oma')], FU = [1, 4, 7].map((i) => B.fig(PASSANTEN[i])), FX = [10.6, 9.0, 7.4], tuete = B.neu(new Ding({ was: 'einkaufstuete' }, { licht: 'tag' }));
  const bus = B.neu(new Fahrzeug('bus', { linie: '12 DOWNTOWN', grob: true }));
  { const t = canvasTex(1536, 400, (c, w, h) => { c.fillStyle = '#ffcf2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0342a'; c.fillRect(0, h - 90, w, 90); c.fillStyle = '#1d2a5c'; c.font = '900 210px "Libre Franklin"'; c.textBaseline = 'middle'; c.fillText('ALWAYS ON TIME', 50, 170, 1430); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(9.3, 2.5), new THREE.MeshBasicMaterial({ map: t })); m.rotation.y = Math.PI; m.position.set(0, 1.6, -1.29); bus.k.add(m); }
  const quer = querverkehr(o, { seed: 8 }), pass = leute(B, [[0, 30, 7.6, -0.9], [2, 33, 7.2, -1.1], [5, 14, -7.4, -1.1], [8, 24, -7.8, 1.0], [3, -14, 7.9, 0.9]]);
  // Zeiten
  const tTor = w('week'), tBrems = w('firehouse'), tLos = w('then', 1) - 0.16, tGeh = w('sidewalk'), t1 = w('stop', 2), t2 = w('people'), t3 = w('still'), ende = w('Then', 3) - 0.06, X0 = 17, X1 = XS + 2.05;
  const xa = (T) => { if (T < tLos) return X0 + 15 * (1 - klemm((T - S.ab + 0.22) / 1.15)) ** 2; const u = klemm((T - tLos) / (t1 - tLos)); return misch(X0, X1, u * u * (2.15 - 1.15 * u)) - 0.75 * (1 - Math.exp(-Math.max(0, T - t1) * 7)) - 0.35 * weich(t1 + 0.4, ende, T); };
  const za = (T) => { const x = xa(T); return T < tLos ? misch(3.55, -1.6, weich(17.6, 27, x)) : misch(7.2, 3.55, weich(10.6, 16.4, x)); }, ya = (x) => 0.05 * weich(16.5, 15.6, x) + 0.09 * weich(14.9, 13.9, x);
  const fx = { qualm: effekt.reifenqualm({ quelle: [(t) => [xa(t) + 1.4, 0, za(t) - 0.8], (t) => [xa(t) + 1.4, 0, za(t) + 0.8]], t0: S.ab, t1: S.ab + 0.8, art: 'dick', groesse: 0.7, richtung: [1, 0, 0] }), qualmFw: effekt.reifenqualm({ quelle: [[17.1, 0, 8.6], [18.9, 0, 8.6]], t0: tBrems - 0.4, t1: tBrems + 0.05, art: 'dick', groesse: 0.9, richtung: [0, 0, 1] }), start: effekt.reifenqualm({ quelle: [(t) => [xa(t) + 1.4, 0, za(t) - 0.8], (t) => [xa(t) + 1.4, 0, za(t) + 0.8]], t0: tLos, t1: tLos + 0.5, art: 'zart', richtung: [1, 0, 0] }), staub: effekt.staub({ ort: [XS + 1.2, 0.16, 6.4], t0: t1 + 0.02, dauer: 0.8, groesse: 0.8 }) };
  for (const k in fx) B.neu(fx[k]);
  const lampe = o.licht([XS, 2.4, 6.4], { farbe: 0xdfe8ff, k: 0, weite: 6 });
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); const u = weich(tLos - 0.25, t1 + 0.1, T); o.mische('sonnenuntergang', u); const li = mischlicht(LICHT.tag, LICHT.abend, u), F = (f, p, q) => B.stell(f, p, { licht: li, ...q }); lampe.intensity = 9 * u;
    fliege(cam, [[S.ab, [1.5, 5.6, -2.6], [18, 3.3, 3.6], 54], [tTor + 0.35, [7.6, 2.5, -0.4], [17.0, 2.6, 4.7], 52], [tLos - 0.05, [8.6, 1.9, 0.5], [17.2, 2.35, 5.4], 51], [tGeh + 0.3, [0.2, 1.8, 3.2], [8.4, 1.75, 6.9], 52], [t1, [-8.0, 1.8, 3.7], [-1.0, 1.7, 7.0], 51], [t3, [-7.7, 1.85, 2.7], [-1.7, 1.75, 7.0], 50], [ende, [-5.6, 1.95, 1.0], [-2.2, 1.7, 7.2], 49]], T, { schlag: 0.4 * stoss(T, tBrems, 0.35, 7) + 0.6 * stoss(T, t1, 0.35, 7) });
    // roter Wagen, Bug nach -x
    const b = bewegung(xa, T), x = b.x, z = za(T), dx = xa(T + 0.03) - xa(T - 0.03), dz = za(T + 0.03) - za(T - 0.03), gier = Math.abs(dx) > 0.02 ? Math.atan2(-dz, dx) : Math.PI, rollt = Math.abs(b.v) > 0.5; B.an(a);
    a.g.position.set(x, ya(x), z); a.g.rotation.set(0, gier, 0); a.zeige({ strecke: -x, licht: 1, nick: klemm(-b.g * 0.0025, -0.045, 0.035) + 0.02 * stoss(T, t1, 0.5, 4), federn: (rollt ? 0.012 * Math.sin(T * 19) : 0) - 0.05 * weich(t1, t1 + 0.3, T), bremslicht: b.g > 4 ? 1 : 0, blinker: 'warn', fensterFL: 1, fensterFR: 1, roll: 0.012 * stoss(T, tBrems, 0.6, 3) }, T);
    dale.zeige({ licht: li, schaut: cam, ...(T > tBrems + 0.04 && T < tLos - 0.1 ? { gesicht: 'unschuld', arme: 'schultert' } : T > tGeh - 0.05 && T < t1 - 0.2 ? { gesicht: 'freude', arme: { r: 'winkt' } } : { gesicht: 'dreist' }) }, cam, T);
    // Feuerwache: Tor auf, Loeschzug kommt nicht heraus
    P.wache.tor(weich(tTor - 0.35, tTor + 0.12, T)); const zf = (T) => 8.25 + 7 * (1 - weich(tTor + 0.05, tBrems, T) ** 0.8) - 5.5 * weich(tLos + 0.15, tLos + 1.1, T), gz = (zf(T + 0.03) - 2 * zf(T) + zf(T - 0.03)) / 0.0009; B.an(lz, hund);
    lz.g.position.set(18.0, 0, zf(T)); lz.g.rotation.set(0, Math.PI / 2, 0); lz.zeige({ strecke: -zf(T), licht: 2, blaulicht: true, nick: klemm(-gz * 0.002, -0.05, 0.02) - 0.05 * stoss(T, tBrems - 0.02, 0.5, 3), bremslicht: 1 }, T);
    const zorn = T > tBrems + 0.08; for (const [g, k] of [[G1, 0], [G2, 1]]) g.zeige({ licht: li, gesicht: zorn ? 'wut' : 'schreck', schaut: a.g, sprechen: zorn ? 0.5 + 0.5 * Math.sin(T * 14 + k * 2) : 0, ...(zorn ? { arme: k ? 'haendehoch' : { r: 'haelthoch', l: 'amsteuer' } } : {}) }, cam, T);
    hund.g.position.set(17.35, 2.76, zf(T) - 2.6); hund.zeige({ gross: 1.5, kopf: T > tBrems ? Math.sin((T - tBrems) * 7.5) : 0 }, cam, T);
    // Gehweg: drei Leute springen an die Wand
    FU.forEach((f, i) => { const nah = weich(FX[i] + 7.4, FX[i] + 4.6, x) * (T > tLos ? 1 : 0), za2 = misch(7.3 + 0.25 * i, 9.05, nah), hopp = 0.5 * Math.sin(nah * 3.14); F(f, [FX[i] - (nah > 0 ? 0 : 0.9 * (T - tLos)) * (i % 2 ? -1 : 1), 0.14 + hopp + 0.1 * nah, za2], { ...(nah < 0.12 ? { haltung: 'geht', nach: i % 2 ? 0 : Math.PI, laufphase: gang(0.9 * Math.abs(T - tLos)) } : { haltung: 'haendehoch', beine: nah < 0.9 ? 'springt' : 'steht' }), gesicht: nah > 0.1 ? ['panik', 'schreck', 'panik'][i] : 'neutral', stoss: 0.12 * Math.sin(T * 22 + i * 2) * nah, haelt: i === 1 && nah < 0.12 ? { l: 'einkaufstuete' } : undefined, wind: -nah }); });
    { const q = klemm((x - FX[1] - 6.2) / -9); tuete.g.position.set(FX[1] - 2.5 * q, 0.9 + 3.6 * Math.sin(q * 3.14), 8.2); if (q > 0 && q < 1) { B.an(tuete); tuete.zeige({ dreh: q * 7, gross: 1.1, licht: li }, cam, T); } }
    // Haltestelle: Bank mitsamt Leuten auf die Haube geladen
    const hebt = weich(t1 - 0.03, t1 + 0.4, T), bx = Math.min(XS, misch(XS, x - 1.62, weich(t1 - 0.05, t1 + 0.3, T))), wippt = 0.05 * stoss(T, t1 + 0.38, 0.8, 3), by = 0.14 + 0.83 * hebt + wippt; H.bank.position.set(bx, by, 7.05); H.bank.rotation.set(0, 0, -0.16 * Math.sin(hebt * 3.14) - 0.3 * wippt);
    const blatt = klemm((T - t2 - 0.12) / 0.4), G = [{ gesicht: 'gleichgueltig', haelt: { l: { was: 'zeitung', winkel: 0, gross: 1.25 } }, hand: { l: [-0.12, 0.98], r: [misch(0.3, -0.2, Math.sin(blatt * 3.14)), misch(0.98, 1.2, Math.sin(blatt * 3.14))] }, nick: 0.15 }, { gesicht: hebt > 0.05 ? 'freude' : 'neutral', arme: hebt > 0.05 ? 'jubelt' : 'haengt' }, { gesicht: hebt > 0.1 && T < t3 ? 'schreck' : 'streng', arme: 'aufbauch', haelt: { r: 'handtasche' }, sprechen: T > t3 ? 0.6 : 0 }];
    sitzt.forEach((f, i) => F(f, [bx + [-0.74, 0, 0.74][i], by, 6.95], { haltung: 'sitzt', sitzhoehe: 0.48, stoss: 0.12 * stoss(T, t1 + 0.42, 0.5, 5), ...G[i] }));
    // Bus kommt puenktlich und wischt das Bild zu
    const xb = -4.5 - 4.7 + (T - (ende - 0.12)) * 17; if (T > ende - 0.9) { B.an(bus); bus.g.position.set(xb, 0, 4.3); bus.zeige({ strecke: xb, licht: 1 }, T); }
    pass(T); quer.zeige(T);
    if (T < S.ab + 1.6) B.an(fx.qualm); if (T > tBrems - 0.5) B.an(fx.qualmFw); if (T > tLos) B.an(fx.start); if (T > t1) B.an(fx.staub);
    B.figuren(cam, T); for (const k in fx) if (fx[k].g.visible) fx[k].zeige(T, cam); o.zeige(T, cam);
  } };
}

function einfahrt(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'morgen' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'tag'), a = B.neu(limo());
  const w = (s, n) => plan.an(s, n), tMiss = w('miss'), tWork = w('work'), tBrunch = w('brunch'), ende = w('By') - 0.06, tAuf = w('driveway'), tFlug = w('while') - 0.2;
  const co = cockpit(R, { typ: 'hell', blick: 'fahrer', stimmung: 'day', welt: { scene: o.scene, k: o.K }, schattenEng: false, anhaenger: null, handy: null, tablet: (c, w, h, k) => { c.fillStyle = k === '9:00' ? '#c8202c' : '#101c3c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 330px "Libre Franklin"'; c.fillText(k, w / 2, h * 0.47); c.font = '900 76px "Libre Franklin"'; c.fillText(k === '9:00' ? 'YOU ARE LATE' : 'WORK STARTS 9:00', w / 2, h * 0.86, w * 0.92); } });
  co.gruppe.rotation.order = 'YXZ'; const huelle = new THREE.Group(); huelle.position.set(-3.4, 0.02, 19.0); huelle.rotation.y = Math.PI / 2; o.scene.add(huelle); huelle.add(co.gruppe);
  const ich = B.neu(new IchHaende({ licht: 'innen', dick: 0.075 })), D = B.fig('dale'), tisch = B.neu(fruehstueck(o.W)), stuhl = B.neu(requisite('klappstuhl', { farbe: 0xffffff })), tasse = B.neu(requisite('kaffeetasse', { text: null, mass: 1.25 }));
  const TX = 0.7, TZ = 8.9; tisch.position.set(TX, 0.05, TZ); stuhl.position.set(TX + 0.05, 0.05, TZ - 0.62);
  const kaffee = farbschirm(o.scene, 0x6b3a1c), dampf = B.neu(effekt.dampf({ ort: [TX + 0.2, 0.92, TZ + 0.1], groesse: 0.25 })), hup = effekt.tempolinien({ art: 'bild', staerke: 0.7 }); B.neu(hup);
  { const tb = co.teile.tablet.parent; tb.position.set(-0.115, 1.13, -0.62); tb.rotation.set(-0.12, -0.1, 0); tb.scale.setScalar(1.02); }
  const innen = o.licht([-3.4, 2.4, 18.2], { farbe: 0xffe0b0, k: 5, weite: 6 });
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab; P.haus.tor(weich(S.ab - 0.35, tAuf + 0.28, T)); a.g.position.set(-3.2, 0.03, 12.9); a.g.rotation.set(0, 0, 0); a.zeige({ strecke: 0 }, T);
    const F = ausGruppe(huelle, co.kameras.fahrer), hupt = [w('and', 3) - 0.05, tMiss + 0.02].map((z) => weich(z - 0.05, z, T) - weich(z + 0.16, z + 0.24, T)).reduce((x, y) => x + y, 0), fern = T > tFlug + 0.42;
    const tief = [F[0][0] + 0.02, F[0][1] + 0.02, F[0][2] - 0.02];
    cam.stelle([[0, tief, [F[1][0], F[1][1] + 0.05, F[1][2]], 72], [tMiss - S.ab, [tief[0], tief[1], tief[2] - 0.04], [F[1][0] + 0.02, F[1][1] + 0.04, F[1][2]], 68], [tFlug - S.ab, [tief[0] + 0.03, tief[1] - 0.01, tief[2] - 0.1], [F[1][0] + 0.07, F[1][1] + 0.02, F[1][2]], 64], [tFlug - S.ab + 0.3, [-3.3, 1.55, 17.0], [-2.6, 1.35, 12], 60, 'rein'], [tFlug - S.ab + 0.62, [-1.9, 2.35, 13.0], [0.2, 1.25, 9.2], 56, 'linear'], [tBrunch - S.ab + 0.02, [-0.55, 1.62, 11.5], [TX + 0.02, 1.16, TZ - 0.2], 50, 'raus'], [ende - S.ab, [-0.12, 1.5, 10.95], [TX + 0.05, 1.16, TZ - 0.2], 46]], t, { schlag: 0.16 * hupt * Math.sin(T * 36) });
    co.teile.tablet.userData.setze(T >= tMiss - 0.02 ? '9:00' : '8:59'); co.zeige(T, cam, { tempo: 0, drehzahl: 0.9, hell: 0.75 });
    huelle.visible = !fern; co.gruppe.updateWorldMatrix(true, true); const rad = co.punkte.haende(0).map((p) => new V(...p).applyMatrix4(co.gruppe.matrixWorld)), nabe = new V(...co.punkte.lenkrad).applyMatrix4(co.gruppe.matrixWorld); nabe.y += 0.02;
    if (!fern && T < tFlug + 0.12) { B.an(ich); const weg = weich(tFlug - 0.05, tFlug + 0.12, T); ich.zeige({ l: { ziel: rad[0].clone().add(new V(0, -0.25 * weg, 0)) }, r: hupt > 0.02 ? { ziel: rad[1].clone().lerp(nabe, hupt), form: 'offen' } : { ziel: rad[1].clone().add(new V(0, -0.25 * weg, 0)) } }, cam, T); } else ich.g.visible = false;
    hup.g.visible = hupt > 0.3; if (hup.g.visible) hup.zeige(T, cam);
    // Dale am Tisch
    const prost = weich(tBrunch + 0.12, tBrunch + 0.3, T), HT = new V(TX + 0.2 + 0.0 * prost, misch(0.98, 1.32, prost), TZ - 0.02); if (fern) { B.an(tisch, stuhl, dampf); }
    else { tisch.visible = stuhl.visible = false; dampf.g.visible = false; }
    tasse.visible = fern; { const q = weich(ende - 0.36, ende - 0.03, T), c = cam.position.clone().addScaledVector(cam.getWorldDirection(new V()), 0.17), f = new THREE.Euler(1.5 * weich(0.1, 0.85, q), Math.atan2(cam.position.x - TX, cam.position.z - TZ) * q, 0, 'YXZ'); tasse.position.set(HT.x, HT.y - 0.08, HT.z + 0.12).lerp(c, q * q).add(new V(0, 0.12 * Math.sin(q * 3.14), 0)); tasse.rotation.copy(f); }
    D.g.position.set(TX + 0.02, 0.05, TZ - 0.5); D.g.visible = fern; if (fern) D.zeige({ haltung: 'sitzt', sitzhoehe: 0.45, gesicht: prost > 0.5 ? 'dreist' : { art: 'zufrieden', mund: 'grinsen' }, haelt: { l: { was: 'zeitung', gross: 1.0, winkel: -0.15 } }, hand: { l: [-0.5, 1.0], r: { ziel: new V(HT.x + 0.05, HT.y - 0.03, HT.z), vor: true } }, schaut: cam, kopfneig: 0.08 * prost }, cam, T);
    if (dampf.g.visible) dampf.zeige(T, cam);
    kaffee.zeige(cam, { deckung: weich(ende - 0.07, ende - 0.015, T), b: 1.1, h: 1.1 }); o.fokus = fern ? new V(TX, 0, TZ) : new V(-3.4, 0, 14); o.zeige(T, cam);
  } };
}
