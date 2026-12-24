// Fahrt 2 ("So the next week" bis "people still in it"): EINE lange Seitwaertsfahrt die Ladenzeile entlang, Vormittag bis violetter Abend.
// Fahrt 3 ("your driveway"): aus dem Wagen durch die Scheibe hinaus, ueber den roten Wagen in die Morgenvorstadt.
import { THREE, V, Kamera, stoss, stadt, vorstadt, Ding, IchHaende, LOOKS, LICHT, PASSANTEN, imWagen, bewegung, effekt, requisite, weich, misch, klemm, limo, Fahrzeug, Buehne, gang, farbschirm, haeuschen, posenspur, cockpit, ausGruppe, fruehstueck, canvasTex, raeume, baumweg, dalmatiner } from './kralle_hilfe.js';
import { fliege, kran, weg, leute, querverkehr, fernverkehr, mischlicht, sonnenschirm, welt, wolken } from './kralle_a1.js';
import { scheine } from './aussen_basis.js';

export const szenen = (plan) => [
  { id: 'woche', ab: plan.an('So', 2) - 0.04, rein: { art: 'blende', dauer: 0.3 }, bau: woche },
  { id: 'einfahrt', ab: plan.an('Then', 3) - 0.06, bau: einfahrt },
];

function woche(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = stadt(R, { stimmung: 'tag', schatten: 30 }), P = o.punkte, cam = new Kamera(50), B = new Buehne(o, 'tag'), a = B.neu(limo()), dale = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' }); welt(o, 'stadt', [[-14, 28, -9.6, 9.6]], { gasse: true });
  o.fokusWeite = 9; P.ampel.stelle('gruen'); baumweg(o, 4.8, 6.25); P.haltestelle.zeige(false); P.bank.zeige(false); P.verbotsschild.visible = false;
  raeume(o, [-9.1, -8.3, 0.1, 2, 5.4, 6]); raeume(o, [-10.1, -9.1, 0.1, 2, 5.6, 6.6]); wolken(o, [[-6, 10, 300, 0], [3, 8, 330, 3, 1], [-16, 15, 330, 5], [-2, 20, 250, 9], [-27, 9, 300, 1], [12, 17, 280, 2, 1], [24, 11, 320, 4], [-36, 18, 280, 6], [-12, 26, 220, 10, 1], [36, 20, 260, 8]]);
  // Loeschzug, Hund, Besatzung
  const lz = B.neu(new Fahrzeug('feuerwehr', { umlicht: 12, glasFront: 0.35, glasSeite: 0.4 })), hund = B.neu(dalmatiner({ licht: 'tag' })), G1 = imWagen(lz, LOOKS.feuerwehr1, 'fahrer', { licht: 'tag' }), G2 = imWagen(lz, LOOKS.feuerwehr2, 'beifahrer', { licht: 'tag' });
  // Wartehaeuschen, zur Seite +x offen
  const XS = -2.6, H = haeuschen(o); H.g.position.set(XS, 0.14, 7.05); H.g.scale.set(1, 1.07, 1.22); for (const c of H.g.children) if (c.position.x > 2) c.visible = false; raeume(o, [-3.9, -2.4, 0.1, 1.4, 8.8, 9.6]); raeume(o, [-4.95, -4.65, 0.1, 2.9, 5.7, 6.3]); for (const x of [11.5, -6.5]) raeume(o, [x - 0.6, x + 0.6, 0.1, 6, 5.4, 6.6]); for (const x of [9.9, 3.7]) raeume(o, [x - 0.3, x + 0.3, 0.1, 2, 5.4, 6]); raeume(o, [4.2, 5.4, 0.13, 0.2, 5.6, 6.9]);
  const sitzt = [B.fig('zeitungsmann'), B.fig('junge'), B.fig('oma')], FU = [1, 4, 7].map((i) => B.fig(PASSANTEN[i])), FX = [10.6, 9.0, 7.4], tuete = B.neu(new Ding({ was: 'einkaufstuete' }, { licht: 'tag' }));
  const bus = B.neu(new Fahrzeug('bus', { linie: '12 DOWNTOWN', grob: true }));
  { const t = canvasTex(1024, 440, (c, w, h) => { c.fillStyle = '#ffcf2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0342a'; c.fillRect(0, h - 46, w, 46); c.lineWidth = 16; c.strokeStyle = '#1a1420'; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#1d2a5c'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = '900 190px "Libre Franklin"'; c.fillText('ALWAYS', w / 2, 112, w - 90); c.fillText('ON TIME', w / 2, 292, w - 90); }), m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.99), new THREE.MeshBasicMaterial({ map: t })), bx = new THREE.Box3().setFromObject(bus.g); m.rotation.y = Math.PI / 2; m.position.set(bx.max.x + 0.03, 0.98, 0); bus.k.add(m); }
  const quer = querverkehr(o, { seed: 8 }), pass = leute(B, [[0, 42, 8.1, -0.9], [2, 30.9, 8.5, 0, { haltung: 'telefoniert', richtung: 0.5 }], [5, 14, -7.4, -1.1], [8, 24, -7.8, 1.0], [3, -30, 7.9, 0.9]]);
  // Zeiten
  const tTor = w('week'), tBrems = w('firehouse'), tLos = w('then', 1) - 0.16, tGeh = w('sidewalk'), t1 = w('stop', 2), t2 = w('people'), t3 = w('still'), ende = w('Then', 3) - 0.06, X0 = 17, X1 = XS + 2.05;
  const xa = (T) => { if (T < tLos) return X0 + 15 * (1 - klemm((T - S.ab + 0.22) / 1.15)) ** 2; const u = klemm((T - tLos) / (t1 - tLos)); return misch(X0, X1, u * u * (2.15 - 1.15 * u)) - 0.75 * (1 - Math.exp(-Math.max(0, T - t1) * 7)) - 0.35 * weich(t1 + 0.4, ende, T); };
  const za = (T) => { const x = xa(T); return T < tLos ? misch(3.55, -1.6, weich(17.6, 27, x)) : misch(7.1, 3.55, weich(10.6, 16.4, x)); }, ya = (x) => 0.05 * weich(16.5, 15.6, x) + 0.09 * weich(14.9, 13.9, x);
  let tK = tLos + 0.4; while (tK < t1 && xa(tK) - 2.375 > XS + 1.15) tK += 0.004; // die Stossstange erreicht die Bank
  const fx = { qualm: effekt.reifenqualm({ quelle: [(t) => [xa(t) + 1.4, 0, za(t) - 0.8], (t) => [xa(t) + 1.4, 0, za(t) + 0.8]], t0: S.ab, t1: S.ab + 0.8, art: 'dick', groesse: 0.7, richtung: [1, 0, 0] }), qualmFw: effekt.reifenqualm({ quelle: [[17.1, 0, 9.05], [18.9, 0, 9.05]], t0: tBrems - 0.4, t1: tBrems + 0.05, art: 'dick', groesse: 0.9, richtung: [0, 0, 1] }), start: effekt.reifenqualm({ quelle: [(t) => [xa(t) + 1.4, 0, za(t) - 0.8], (t) => [xa(t) + 1.4, 0, za(t) + 0.8]], t0: tLos, t1: tLos + 0.5, art: 'zart', richtung: [1, 0, 0] }), staub: effekt.staub({ ort: [XS + 1.2, 0.16, 6.4], t0: t1 + 0.02, dauer: 0.8, groesse: 0.8 }) };
  for (const k in fx) B.neu(fx[k]);
  const laternen = o.dazu(scheine(P.laternen.map((p) => [p.x, p.y, p.z, 1.3]), { farbe: 0xffd08a, k: 0.75 }));
  const lampe = o.licht([XS, 2.4, 6.4], { farbe: 0xdfe8ff, k: 0, weite: 6 });
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); const u = weich(tLos - 0.25, t1 + 0.1, T); o.mische('sonnenuntergang', u); const li = mischlicht(LICHT.tag, LICHT.abend, u), F = (f, p, q) => B.stell(f, p, { licht: li, ...q }); lampe.intensity = 7 * u; laternen.userData.staerke(u);
    fliege(cam, [[S.ab, [1.5, 5.6, -2.6], [18, 3.3, 3.2], 54], [tTor + 0.35, [8.0, 2.5, -0.2], [17.0, 2.6, 4.4], 52], [tLos - 0.05, [9.1, 1.9, 0.6], [17.0, 2.35, 4.3], 52], [tGeh + 0.02, [7.4, 1.8, 1.8], [15.4, 2.0, 4.1], 52], [tGeh + 0.45, [1.6, 1.75, 3.5], [9.4, 1.75, 5.2], 52], [t1, [-8.9, 2.1, 4.8], [-1.3, 1.9, 6.6], 53], [t2 + 0.1, [-9.2, 2.25, 4.8], [-1.6, 1.98, 6.85], 51], [ende, [-9.9, 2.6, 4.55], [-1.9, 2.1, 6.6], 51]], T, { schlag: 0.4 * stoss(T, tBrems, 0.35, 7) + 0.6 * stoss(T, t1, 0.35, 7) });
    // roter Wagen, Bug nach -x
    const b = bewegung(xa, T), x = b.x, z = za(T), dx = xa(T + 0.03) - xa(T - 0.03), dz = za(T + 0.03) - za(T - 0.03), gier = Math.abs(dx) > 0.02 ? Math.atan2(-dz, dx) : Math.PI, rollt = Math.abs(b.v) > 0.5; B.an(a);
    a.g.position.set(x, ya(x), z); a.g.rotation.set(0, gier, 0); a.zeige({ strecke: -x, licht: 1, nick: klemm(-b.g * 0.0025, -0.045, 0.035) + 0.02 * stoss(T, t1, 0.5, 4), federn: (rollt ? 0.012 * Math.sin(T * 19) : 0) - 0.05 * weich(t1, t1 + 0.3, T), bremslicht: b.g > 4 ? 1 : 0, blinker: 'warn', fensterFL: 1, fensterFR: 1, roll: 0.012 * stoss(T, tBrems, 0.6, 3) }, T);
    dale.zeige({ licht: li, schaut: cam, ...(T > tBrems + 0.04 && T < tLos - 0.1 ? { gesicht: 'unschuld', arme: 'schultert' } : T > tGeh - 0.05 && T < t1 - 0.2 ? { gesicht: 'freude', arme: { r: 'winkt' } } : { gesicht: 'dreist' }) }, cam, T);
    // Feuerwache: Tor auf, Loeschzug kommt nicht heraus
    P.wache.tor(weich(tTor - 0.35, tTor + 0.12, T)); const zf = (T) => 8.7 + 6.6 * (1 - weich(tTor + 0.05, tBrems, T) ** 0.8) - 0 * T, gz = (zf(T + 0.03) - 2 * zf(T) + zf(T - 0.03)) / 0.0009; B.an(lz, hund);
    // sobald der rote Wagen weg ist: heraus, nach rechts abbiegen und auf der eigenen Spur davon, lange bevor der Bus kommt
    const sf = 6.5 * Math.max(0, T - tLos - 0.22) ** 2, bogen = klemm((sf - 4.65) / 5.03), gr = 3.2, geradeaus = Math.max(0, sf - 4.65 - 5.03), zl = zf(T) - Math.min(sf, 4.65) - gr * Math.sin(bogen * Math.PI / 2), xl = 18 + gr * (1 - Math.cos(bogen * Math.PI / 2)) + geradeaus;
    lz.g.position.set(xl, 0, zl); lz.g.rotation.set(0, (Math.PI / 2) * (1 - bogen), 0); lz.g.visible = xl < 95; lz.zeige({ strecke: sf - zf(T), licht: 2, blaulicht: true, nick: klemm(-gz * 0.002, -0.05, 0.02) - 0.05 * stoss(T, tBrems - 0.02, 0.5, 3), bremslicht: 1 }, T);
    const zorn = T > tBrems + 0.08; for (const [g, k] of [[G1, 0], [G2, 1]]) g.zeige({ licht: li, gesicht: zorn ? 'wut' : 'schreck', schaut: a.g, sprechen: zorn ? 0.5 + 0.5 * Math.sin(T * 14 + k * 2) : 0, ...(zorn ? { arme: k ? 'haendehoch' : { r: 'haelthoch', l: 'amsteuer' } } : {}) }, cam, T);
    { const c = Math.cos(lz.g.rotation.y), s2 = Math.sin(lz.g.rotation.y); hund.g.position.set(xl + 2.6 * c - 0.65 * s2, 2.76, zl - 2.6 * s2 - 0.65 * c); } hund.zeige({ gross: 1.5, kopf: T > tBrems ? Math.sin((T - tBrems) * 7.5) : 0 }, cam, T);
    // Gehweg: drei Leute springen an die Wand
    FU.forEach((f, i) => { const nah = weich(FX[i] + 7.4, FX[i] + 4.6, x) * (T > tLos ? 1 : 0), za2 = misch(7.3 + 0.25 * i, 9.05, nah), hopp = 0.5 * Math.sin(nah * 3.14); F(f, [FX[i] - (nah > 0 ? 0 : 0.9 * (T - tLos)) * (i % 2 ? -1 : 1), 0.14 + hopp + 0.1 * nah, za2], { ...(nah < 0.12 ? { haltung: 'geht', nach: i % 2 ? 0 : Math.PI, laufphase: gang(0.9 * Math.abs(T - tLos)) } : { haltung: 'haendehoch', beine: nah < 0.9 ? 'springt' : 'steht' }), gesicht: nah > 0.1 ? ['panik', 'schreck', 'panik'][i] : 'neutral', stoss: 0.12 * Math.sin(T * 22 + i * 2) * nah, haelt: i === 1 && nah < 0.12 ? { l: 'einkaufstuete' } : undefined, wind: -nah }); });
    { const q = klemm((x - FX[1] - 6.2) / -9); tuete.g.position.set(FX[1] - 2.5 * q, 0.9 + 3.6 * Math.sin(q * 3.14), 8.2); if (q > 0 && q < 1) { B.an(tuete); tuete.zeige({ dreh: q * 7, gross: 1.1, licht: li }, cam, T); } }
    // Haltestelle: Bank mitsamt Leuten auf die Haube geladen
    // beim Aufladen dreht sie sich quer: die drei sitzen nebeneinander auf der Haube und schauen nach vorn
    // die Stossstange hebelt sie am nahen Ende hoch: sie ist oben, bevor die Haube darunter steht
    const hebt = weich(tK - 0.17, tK + 0.1, T), dreht = weich(tK - 0.04, tK + 0.36, T), bx = Math.min(XS, misch(XS, x - 1.5, weich(t1 - 0.05, t1 + 0.3, T))), flug = klemm((T - tK + 0.17) / 0.56), wippt = 0.05 * stoss(T, tK + 0.39, 0.8, 3), by = 0.14 + 0.83 * hebt + 0.13 * Math.sin(flug * 3.14) + wippt, bz = misch(7.05, z, dreht), bw = dreht * Math.PI / 2, kipp = 0.24 * Math.sin(flug * 3.14) - 0.3 * wippt; H.bank.position.set(bx, by, bz); H.bank.rotation.set(0, bw, kipp, 'YXZ');
    const blatt = klemm((T - t2 - 0.12) / 0.4), G = [{ gesicht: 'gleichgueltig', haelt: { l: { was: 'zeitung', winkel: 0, gross: 1.25 } }, hand: { l: [-0.12, 0.98], r: [misch(0.3, -0.2, Math.sin(blatt * 3.14)), misch(0.98, 1.2, Math.sin(blatt * 3.14))] }, nick: 0.15 }, { gesicht: hebt > 0.05 ? 'freude' : 'neutral', arme: hebt > 0.05 ? 'jubelt' : 'haengt' }, { gesicht: hebt > 0.1 && T < t3 ? 'schreck' : 'streng', arme: 'aufbauch', haelt: { r: 'handtasche' }, sprechen: T > t3 ? 0.6 : 0 }];
    sitzt.forEach((f, i) => { const q = [0.74, -0.74, 0][i]; F(f, [bx + q * Math.cos(bw) - 0.1 * Math.sin(bw), by + q * Math.sin(kipp), bz - q * Math.sin(bw) - 0.1 * Math.cos(bw)], { haltung: 'sitzt', sitzhoehe: 0.48, stoss: 0.12 * stoss(T, tK + 0.42, 0.5, 5), ...G[i] }); });
    // Bus kommt puenktlich die Strasse herauf und kommt nicht an seine Haltestelle
    const tb = ende - 0.1, r = Math.max(0, tb - T), xb = 9.4 + (r < 0.6 ? 15 * r * r : 5.4 + 18 * (r - 0.6)); { B.an(bus); bus.g.position.set(xb, 0, 4.0); bus.g.rotation.set(0, Math.PI, 0); bus.zeige({ strecke: -xb, licht: 1, blinker: 'R', nick: -0.022 * weich(tb - 0.62, tb - 0.45, T) + 0.03 * stoss(T, tb, 0.5, 3) }, T); }
    pass(T); quer.zeige(T);
    if (T < S.ab + 1.6) B.an(fx.qualm); if (T > tBrems - 0.5) B.an(fx.qualmFw); if (T > tLos) B.an(fx.start); if (T > t1) B.an(fx.staub);
    B.figuren(cam, T); for (const k in fx) if (fx[k].g.visible) fx[k].zeige(T, cam); o.zeige(T, cam);
  } };
}

// Fahrt 3: aus dem eigenen Wagen in der Garage (8:59, dann 9:00) durch die Scheibe hinaus, ueber den roten Wagen, die ganze Strasse liegt da
function einfahrt(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'morgen', zaun: false, schatten: 30 }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'tag'), a = B.neu(limo()); o.fokusWeite = 14; welt(o, 'vorstadt', [[-10, 9, -16, 16]], { autos: 1, raeder: 1 });
  const w = (s, n) => plan.an(s, n), tMiss = w('miss'), tBrunch = w('brunch'), ende = w('By') - 0.06, tAuf = w('driveway'), tNeun = w('driveway') + 0.42, tFlug = w('work') + 0.26;
  const co = cockpit(R, { typ: 'hell', blick: 'fahrer', stimmung: 'day', welt: { scene: o.scene, k: o.K }, schattenEng: false, anhaenger: null, handy: null, tablet: (c, w, h, k) => { c.fillStyle = k === '9:00' ? '#c8202c' : '#101c3c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 330px "Libre Franklin"'; c.fillText(k, w / 2, h * 0.47); c.font = '900 76px "Libre Franklin"'; c.fillText(k === '9:00' ? 'YOU ARE LATE' : 'WORK STARTS 9:00', w / 2, h * 0.86, w * 0.92); } });
  co.gruppe.rotation.order = 'YXZ'; const huelle = new THREE.Group(); huelle.position.set(-3.4, 0.02, 19.0); huelle.rotation.y = Math.PI / 2; o.scene.add(huelle); huelle.add(co.gruppe);
  const TX = 1.4, TZ = -10.6, ich = B.neu(new IchHaende({ licht: 'innen', dick: 0.075 })), D = B.fig('dale'), tisch = B.neu(fruehstueck(o.W)), stuhl = B.neu(requisite('klappstuhl', { farbe: 0xffffff })), tasse = B.neu(requisite('kaffeetasse', { text: null, mass: 1.25 })), schirm = B.neu(sonnenschirm(o.W)), pass = leute(B, [[1, 26, -7.0, -1.0, undefined, 0.05], [4, -22, -6.8, 1.1, undefined, 0.05], [6, 28, 7.0, -1.2, undefined, 0.05], [2, -36, 7.1, 1.1, undefined, 0.05]]);
  tisch.position.set(TX, 0.05, TZ); stuhl.position.set(TX + 0.05, 0.05, TZ - 0.62); schirm.position.set(TX + 1.05, 0.05, TZ - 0.9);
  const dampf = B.neu(effekt.dampf({ ort: [TX + 0.2, 0.92, TZ + 0.1], groesse: 0.25 })), ver = fernverkehr(o, [{ z: 2, v: 8, n: 3 }, { z: -2, v: -8, n: 4 }], [[-16, 14]], 4);
  { const tb = co.teile.tablet.parent; tb.position.set(-0.115, 1.13, -0.62); tb.rotation.set(-0.12, -0.1, 0); tb.scale.setScalar(1.02); }
  o.licht([-3.4, 2.4, 18.2], { farbe: 0xffe0b0, k: 5, weite: 6 });
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); P.haus.tor(weich(S.ab - 0.35, tAuf + 0.28, T)); B.an(a, tisch, stuhl, tasse, schirm, dampf); a.g.position.set(-3.2, 0.03, 12.6); a.g.rotation.set(0, 0, 0); a.zeige({ strecke: 0 }, T);
    const F = ausGruppe(huelle, co.kameras.fahrer), hupt = [w('and', 3) - 0.05, tMiss + 0.02].map((z) => weich(z - 0.05, z, T) - weich(z + 0.16, z + 0.24, T)).reduce((x, y) => x + y, 0), x0 = F[0][0] + 0.02, y0 = F[0][1] + 0.02, z0 = F[0][2] - 0.02;
    fliege(cam, [[S.ab, [x0, y0, z0], [F[1][0], F[1][1] + 0.05, F[1][2]], 70], [tFlug, [x0 + 0.02, y0, z0 - 0.12], [F[1][0] + 0.05, F[1][1] + 0.05, F[1][2]], 66], [tFlug + 0.25, [-3.2, 2.3, 14.9], [-2.2, 1.7, 4], 64], [tFlug + 0.47, [-2.6, 5.4, 9.8], [-0.4, 1.7, -8], 62], [tBrunch + 0.3, [-0.9, 3.9, 0.6], [TX - 0.3, 1.8, TZ], 54], [ende, [0.75, 1.75, -4.9], [TX + 0.15, 1.42, TZ], 48]], T, { ruheAus: 0.2, schlag: 0.05 * hupt });
    co.teile.tablet.userData.setze(T >= tNeun ? '9:00' : '8:59'); co.zeige(T, cam, { tempo: 0, drehzahl: 0.9, hell: 0.75 });
    const drin = T < tFlug + 0.23; huelle.visible = drin; co.gruppe.updateWorldMatrix(true, true); const rad = co.punkte.haende(0).map((p) => new V(...p).applyMatrix4(co.gruppe.matrixWorld)), nabe = new V(...co.punkte.lenkrad).applyMatrix4(co.gruppe.matrixWorld); nabe.y += 0.02;
    if (T < tFlug + 0.06) { B.an(ich); const u = weich(tFlug - 0.12, tFlug + 0.06, T); ich.zeige({ l: { ziel: rad[0].clone().add(new V(0, -0.55 * u, 0)) }, r: hupt > 0.02 ? { ziel: rad[1].clone().lerp(nabe, hupt), form: 'offen' } : { ziel: rad[1].clone().add(new V(0, -0.55 * u, 0)) } }, cam, T); }
    // Dale beim Brunch auf dem Rasen gegenueber: winkt mit der Tasse
    const prost = weich(tBrunch + 0.3, tBrunch + 0.5, T), HT = new V(TX + 0.26 + 0.1 * prost, misch(0.98, 1.45, prost), TZ - 0.02); tasse.position.set(HT.x, HT.y - 0.08, HT.z + 0.12); tasse.rotation.set(0, 0.4, -0.12 * prost);
    B.stell(D, [TX + 0.02, 0.05, TZ - 0.5], { haltung: 'sitzt', sitzhoehe: 0.45, gesicht: prost > 0.4 ? 'dreist' : { art: 'zufrieden', mund: 'grinsen' }, haelt: { l: { was: 'zeitung', gross: 1.0, winkel: -0.15 } }, hand: { l: [-0.5, 1.0], r: { ziel: new V(HT.x + 0.05, HT.y - 0.03, HT.z), vor: true } }, schaut: cam, kopfneig: 0.08 * prost });
    pass(T); ver.zeige(T); B.figuren(cam, T); dampf.zeige(T, cam); o.fokus = T < tFlug + 0.3 ? new V(-3.2, 0, 12) : new V(0, 0, misch(10, -7, weich(tFlug + 0.3, tBrunch, T))); o.zeige(T, cam);
  } };
}
