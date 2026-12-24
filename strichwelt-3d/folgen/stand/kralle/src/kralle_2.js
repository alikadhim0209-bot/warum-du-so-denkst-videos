// Einstellungen 2b, 2c, 3: Gehweg, Bushaltestelle, Einfahrt
import { THREE, V, Kamera, stoss, zitter, stadt, vorstadt, Ding, IchHaende, LOOKS, PASSANTEN, imWagen, bewegung, effekt, requisite, weich, misch, klemm, an, rasch, fall, limo, Fahrzeug, Buehne, einstellung, gang, amWagen, farbschirm, haeuschen, posenspur, mische, cockpit, ausGruppe, fruehstueck, GLAS, canvasTex, raeume, baumweg } from './kralle_hilfe.js';

export const szenen = (plan) => [
  { id: 'gehweg', ab: plan.an('then', 1) - 0.02, rein: { art: 'reiss', dauer: 0.3 }, bau: gehweg },
  { id: 'bus', ab: plan.an('then', 2) - 0.02, rein: { art: 'reiss', dauer: 0.3 }, bau: haltestelle },
  { id: 'einfahrt', ab: plan.an('Then', 3) - 0.06, bau: einfahrt },
];

// 2b: Limousine rollt laengs ueber den Gehweg, drei Passanten kleben am Schaufenster
function gehweg(R, plan, S) {
  const o = stadt(R, { stimmung: 'nachmittag' }), cam = new Kamera(48), B = new Buehne(o, 'tag'), a = B.neu(limo()), d = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' });
  const L = [PASSANTEN[1], PASSANTEN[4], PASSANTEN[7]].map((l) => B.fig(l)), X = [-9.9, -8.7, -7.5], hut = B.neu(new Ding({ was: 'einkaufstuete' }, { licht: 'tag' }));
  raeume(o, [-9.2, -8.3, 0.1, 2, 5.4, 6]); raeume(o, [-7.3, -5.7, 0.1, 8, 5.2, 6.8]); // Parkuhr und Laterne standen vor den Gesichtern
  const x = (T) => -10.9 + 5.2 * (T - S.ab);
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab, b = x(T); a.g.position.set(b, 0.14, 7.55); a.g.rotation.set(0, 0, 0); a.zeige({ strecke: b, licht: 1, federn: 0.012 * Math.sin(T * 19), nick: 0.006 * Math.sin(T * 13), blinker: 'warn', fensterFL: 1 }, T);
    cam.stelle([[0, [b + 2.7, 1.62, 3.3], [b + 0.45, 1.34, 8.0], 50], [1, [b + 1.7, 1.56, 3.6], [b + 0.35, 1.4, 8.0], 46]], t, { wackeln: 0.02 });
    d.zeige({ gesicht: 'freude', schaut: cam, arme: { l: 'amsteuer', r: 'winkt' }, sprechen: 0.5 }, cam, T);
    L.forEach((f, i) => { const nah = weich(X[i] - 3.4, X[i] - 1.2, b), z = misch(8.6, 9.2, nah); B.stell(f, [X[i], 0.14 + 0.16 * nah, z], { ...(nah < 0.4 ? { haltung: 'geht', richtung: i % 2 ? 1 : -1 } : { haltung: 'haendehoch', beine: 'steht', fuss: { r: [0.34, 0.02], l: [-0.34, 0.02] } }), gesicht: nah > 0.25 ? { art: ['panik', 'schreck', 'panik'][i] } : 'neutral', stoss: 0.16 * Math.sin(T * 22 + i * 2) * nah, haelt: i === 1 ? { l: 'aktenkoffer' } : undefined, wind: nah }); });
    const w = b - X[1]; hut.g.position.set(X[1] - 0.6 + 0.9 * klemm(w), 2.0 + 1.3 * Math.sin(klemm(w / 2) * 3.14), 8.3); hut.zeige({ dreh: w * 3, gross: 1.1, sichtbar: w > -0.6 }, cam, T);
    B.figuren(cam, T); o.zeige(T, cam);
  } };
}

// 2c: Haltestelle mitsamt Bank auf die Haube geladen
function haltestelle(R, plan, S) {
  const o = stadt(R, { stimmung: 'sonnenuntergang' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'abend'), a = B.neu(limo()), d = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'abend' });
  P.haltestelle.zeige(false); P.bank.zeige(false); const H = haeuschen(o); H.g.position.set(-18.4, 0.14, 7.05);
  baumweg(o, -15.5, 6.25); raeume(o, [-16.4, -14.4, 0.1, 6, 5.4, 7.0]);
  const F = [B.fig('oma'), B.fig('junge'), B.fig('zeitungsmann')], bus = B.neu(new Fahrzeug('bus', { linie: '12 DOWNTOWN', grob: true }));
  { const t = canvasTex(1536, 400, (c, w, h) => { c.fillStyle = '#ffcf2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0342a'; c.fillRect(0, h - 90, w, 90); c.fillStyle = '#1d2a5c'; c.font = '900 210px "Libre Franklin"'; c.textBaseline = 'middle'; c.fillText('ALWAYS ON TIME', 50, 170, 1430); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(9.3, 2.5), new THREE.MeshBasicMaterial({ map: t })); m.rotation.y = Math.PI; m.position.set(0, 1.6, -1.29); bus.k.add(m); }
  const t1 = plan.an('stop', 2), t2 = plan.an('people'), t3 = plan.an('still'), ende = plan.an('Then', 3) - 0.06;
  const xa = (T) => misch(-25.6, -20.25, 1 - (1 - klemm((T - S.ab + 0.15) / (t1 + 0.18 - S.ab + 0.15))) ** 1.7) + 0.75 * weich(t1 + 0.2, ende, T), k = B.neu(effekt.staub({ ort: [-19.0, 0.16, 6.4], t0: t1 + 0.02, dauer: 0.7, groesse: 0.7 }));
  const licht = o.licht([-18.4, 2.4, 6.6], { farbe: 0xdfe8ff, k: 9, weite: 5 });
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab, x = xa(T), v = (xa(T + 0.02) - xa(T - 0.02)) / 0.04; a.g.position.set(x, 0.14, 7.0); a.zeige({ strecke: x, licht: 1, nick: 0.02 * stoss(T, t1, 0.5, 4), federn: -0.05 * weich(t1, t1 + 0.3, T), blinker: 'warn', fensterFL: 1 }, T);
    const nase = x + 2.36, hebt = weich(t1 - 0.02, t1 + 0.42, T), bx = Math.max(-18.4, misch(-18.4, x + 1.62, weich(t1 - 0.05, t1 + 0.3, T))), wippt = 0.05 * stoss(T, t1 + 0.4, 0.8, 3), by = 0.14 + 0.83 * hebt + wippt; H.bank.position.set(bx, by, 7.0); H.bank.rotation.set(0, 0, 0.16 * Math.sin(hebt * 3.14) + 0.03 * wippt * 10);
    cam.stelle([[0, [-14.9, 1.55, 0.9], [-19.3, 1.55, 7.0], 48], [t1 - S.ab, [-15.6, 1.6, 1.1], [-18.9, 1.55, 7.0], 46], [t2 - S.ab + 0.1, [-17.9, 1.72, 0.7], [-18.6, 1.66, 7.0], 48], [t3 - S.ab, [-18.5, 1.74, 0.55], [-18.62, 1.66, 7.0], 49], [ende - S.ab, [-18.6, 1.76, 0.6], [-18.6, 1.66, 7.0], 49]], t, { schlag: 0.8 * stoss(T, t1, 0.4, 8) });
    d.zeige({ gesicht: T < t2 ? 'dreist' : 'zufrieden', schaut: T > t2 ? cam : F[0].g }, cam, T);
    const blatt = klemm((T - t2 - 0.12) / 0.4), G = [{ gesicht: hebt > 0.1 && T < t3 ? 'schreck' : 'streng', arme: 'aufbauch', haelt: { r: 'handtasche' }, sprechen: T > t3 ? 0.6 : 0 }, { gesicht: hebt > 0.05 ? 'freude' : 'neutral', arme: hebt > 0.05 ? 'jubelt' : 'haengt' }, { gesicht: 'gleichgueltig', haelt: { l: { was: 'zeitung', winkel: 0, gross: 1.25 } }, hand: { l: [-0.12, 0.98], r: [misch(0.3, -0.2, Math.sin(blatt * 3.14)), misch(0.98, 1.2, Math.sin(blatt * 3.14))] }, nick: 0.15 }];
    F.forEach((f, i) => B.stell(f, [bx + [0.74, 0.02, -0.7][i], by, 6.93], { haltung: 'sitzt', sitzhoehe: 0.48, stoss: 0.12 * stoss(T, t1 + 0.42, 0.5, 5), ...G[i] }));
    // Bus faehrt vor der Kamera durch und wischt das Bild zu
    const xb = -18.75 - 4.7 + (T - (ende - 0.14)) * 17; bus.g.visible = T > ende - 0.9; bus.g.position.set(xb, 0, 4.3); if (bus.g.visible) bus.zeige({ strecke: xb, licht: 1 }, T);
    B.figuren(cam, T); k.zeige(T, cam); o.zeige(T, cam);
  } };
}

// 3: Blick aus deinem Wagen in der Garage, dann ueber das rote Dach zu Dales Brunch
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
