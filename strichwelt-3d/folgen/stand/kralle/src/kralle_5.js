// Einstellung 11 und 12 (KAMERAPLAN): Regennacht vor dem Konzerthaus. EINE Fahrt von 12,5 s: hoch ueber der nassen Strasse, hinab zur Buehnentuer,
// der stille Mann kommt heraus, geht um den Wagen, kniet, oeffnet den Kasten, hebt die Kralle heraus und schliesst sie ums Rad.
import { THREE, V, Kamera, stoss, stadt, Ding, LOOKS, LICHT, imWagen, effekt, requisite, weich, misch, klemm, an, rasch, feder, limo, Kralle, Buehne, buehnentuer, note, wort, raeume, gang, mische } from './kralle_hilfe.js';
import { fliege } from './fahrten.js';
import { Verkehr } from './aussen_verkehr.js';
import { WP, WR, amW, RADP, laufweg, fahrlage, welt, regenleute, ohneLaterne, drehe, zurKamera, gelbHell, krallenschrift, nebenFigur, geigenkasten, kastenlage, faeuste, zeigeFaeuste, GEIGER as Gb, amRad, geigerAb, DALEORT, entsetzt, wechselfahrt, wechselverkehr, REGENLEUTE, krallenzustand } from './kralle_b.js';

export const szenen = (plan) => [
  { id: 'buehne', ab: plan.an('Then', 4) - 0.06, bau: buehne, rein: { art: 'blende', dauer: 0.5 } },
];

function buehne(R, plan, S) {
  const w = (s, t0 = 39.1) => wort(plan, s, t0), o = stadt(R, { stimmung: 'regennacht', seite: 'konzert', verkehr: 0 }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'nacht'), a = B.neu(limo({ lichtkegel: true })), D = B.fig('dale'), G = B.fig('geiger'), tuer = buehnentuer(o), fahrer = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'nacht' });
  welt(o, 'stadt', [[-3, 15.5, 4.5, 9.6]]); raeume(o, [-0.6, 0.6, 0.1, 1.4, 5.3, 6.6]); raeume(o, [3.3, 4.1, 0.1, 2, 5.4, 6]); raeume(o, [9.5, 10.3, 0.1, 2, 5.4, 6]); raeume(o, [11.0, 12.0, 0.1, 7, 5.4, 6.6]); raeume(o, [4.5, 7.5, 0.13, 0.3, 8.5, 9.7]); ohneLaterne(o, 11.5, 6); P.verbotsschild.position.set(-9.2, 0.14, 6.6);
  const kasten = B.neu(geigenkasten()), kr = krallenschrift(new Kralle({ r: a.T.r })), kh = B.neu(krallenschrift(new Kralle({ r: a.T.r }))), noten = [0, 1, 2].map(() => B.neu(note())), leute = regenleute(o, B, REGENLEUTE), F = faeuste(B), Ab = geigerAb(plan);
  P.buehne.schild.position.x += 0.45; // sonst verdeckt die Wandlampe den ersten Buchstaben
  const mz = { b: 1, h: 1 }, geld = (c, z) => { c.save(); c.scale(mz.b, mz.h); for (const [r, f] of [[7.2, '#231621'], [6.1, '#c98a14'], [4.7, '#ffd23a']]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = f; c.fill(); } c.fillStyle = '#7a4a08'; c.font = '900 8.4px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, 0.5); c.restore(); }; geld.raum = 11; // Muenze mit Rand und Praegung
  const muenze = B.neu(new Ding({ was: geld }, { licht: 'nacht' })), blink = effekt.glanz({ ort: [8.15, 1.2, 5.9], t0: w('steel') + 0.2, dauer: 0.6, groesse: 0.26 }); o.scene.add(blink.g); a.punkt('vorderradL').add(kr.g);
  const vk = wechselverkehr(o, Verkehr); o.scene.add(vk.g);
  for (const l of o.pool.G) l.color.set(0xd6dcff); o.pool.k = 13; o.spiegelboden(34, 4.1, { p: [2, 0.1475, 7.45], grund: 0.42, pfuetzen: 0.72, w: 400, ton: 0xd6e6ff, seed: 3 });
  const samt = o.licht([6, 1.3, 6], { farbe: 0xffe2b8, k: 0, weite: 4.5 });
  const tHalt = w('night') + 0.1, tAus = w('blocks'), tTuer = w('and', 41), tKnie = w('kneels'), tAuf = w('opens'), tStahl = w('steel'), tClaw = w('claw'), tLock = w('and', 50.1) + 0.06, tTire = w('around') + 0.06, ende = w('So', 51) - 0.06;
  // Weg des Wagens: von weit hinten die nasse Strasse herauf, dann schraeg auf den Gehweg
  const zW = (x) => 1.6 + (WP[2] - 1.6) * weich(-9.5, WP[0] + 1.2, x), xW = (T) => WP[0] - 34 * (1 - klemm((T - 38.7) / (tHalt - 38.7))) ** 2.1;
  // Heraus durch den Spalt zwischen Wand und Wagen, um den Bug herum, ans linke Vorderrad
  const tRad = w('nothing') + 0.38, wegG = laufweg([[tTuer + 0.05, 6.15, 9.45], [w('man') + 0.02, 6.6, 9.3], [w('violin') + 0.1, 8.55, 9.35], [w('case', 43) + 0.12, 9.35, 8.5], [w('man', 44.3), 9.2, 7.25], [tRad, 7.7, 6.4]]);
  const wegD = laufweg([[tAus + 0.12, 6.0, 6.35], [w('hall') + 0.1, 4.9, 6.2], [w('quiet') + 0.5, 2.6, 6.2], [w('violin') + 0.6, 1.4, 7.1]]), wegR = laufweg([[tLock + 0.02, 1.6, 7.0], [tTire + 0.26, DALEORT[0], DALEORT[2]]], { rennt: true });
  const Kz = [8.48, 0.15, 6.18];
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); a.g.visible = true; samt.intensity = 0;
    // --- Kamera: eine Bahn ---
    fliege(cam, [
      [39.0, [31, 10.5, -4.2], [-12, 1.0, 5.4], 52], [tHalt, [24.4, 6.4, -1.0], [-2, 1.6, 7.6], 51], [tTuer, [17.4, 2.75, 3.4], [6.1, 1.75, 8.6], 50],
      [w('violin') + 0.1, [16.2, 2.0, 3.6], [7.0, 1.6, 8.65], 50], [w('nothing'), [13.7, 1.6, 4.3], [6.2, 1.05, 7.35], 47], [tAuf, [12.2, 1.6, 4.6], [6.7, 0.5, 6.85], 47], [w('no', 48), [11.6, 1.5, 4.5], [6.6, 0.45, 6.85], 47],
      [tStahl, [11.2, 1.35, 4.4], [6.6, 0.5, 7.05], 47], [tLock - 0.02, [10.75, 1.05, 4.6], [7.38, 0.5, 7.25], 45], ...wechselfahrt(plan),
    ], T, { schlag: 0.35 * stoss(T, tTuer + 0.09, 0.4, 9) + 0.5 * stoss(T, tTire + 0.04, 0.35, 10) });
    // --- Wagen ---
    const x = xW(T), L = fahrlage(x, zW), steht = T >= tHalt, v = (x - xW(T - 0.033)) / 0.033, b = weich(tHalt - 0.4, tHalt, T), rauf = weich(4.2, 5.2, L.z), auf = klemm((T - tAus) / 0.16);
    a.g.position.set(steht ? WP[0] : x, 0.14 * rauf, steht ? WP[2] : L.z); a.g.rotation.set(0, steht ? WR : misch(L.r, WR, weich(WP[0] - 2.5, WP[0], x)), 0); const kn = stoss(T, tTire + 0.04, 0.35, 10);
    a.zeige({ strecke: x, nass: true, licht: T < tAus + 0.3 ? 1 : 0, bremslicht: b * (T < tAus + 0.3 ? 1 : 0), nick: -0.03 * b * (1 - weich(tHalt, tHalt + 0.12, T)) + 0.03 * stoss(T, tHalt, 0.5, 3), lenk: steht ? 0 : -0.25 * weich(-9, -2, x) * (1 - weich(2, 4, x)), roll: -0.05 * stoss(T, tTuer + 0.09, 0.8, 3), federn: -0.01 * kn, tuerFL: Math.min(1, 1.5 * auf) * (1 - weich(tAus + 0.5, tAus + 0.66, T)) }, T);
    fahrer.zeige({ sichtbar: T < tAus + 0.06, gesicht: 'dreist' }, cam, T);
    // --- Tuer, Schild ---
    const st = T - tTuer, u = st <= 0 ? 0 : 0.44 * klemm(st / 0.09) - 0.07 * Math.abs(stoss(T, tTuer + 0.09, 0.6, 4)); tuer.auf(u); P.buehne.schild.rotation.z = 0.05 * stoss(T, tTuer + 0.09, 1.2, 3) - 0.09 * weich(tTuer + 0.09, tTuer + 0.3, T);
    // --- der stille Mann ---
    // drehen, dann in die Knie, dabei legt er den Kasten sichtbar ab
    const q = wegG(T), tDreh = tRad - 0.06, tSink = tKnie - 0.06, um = weich(tDreh, tDreh + 0.26, T), knie = weich(tSink, tSink + 0.36, T), ablegen = weich(tSink + 0.02, tSink + 0.4, T), kniet = T >= tSink, da = T > tTuer + 0.08, ab = T >= Ab.t0;
    const kp = new V(...Kz), auf2 = weich(tAuf - 0.02, tAuf + 0.34, T), greif = weich(tStahl - 0.3, tStahl, T), heb = weich(tStahl - 0.02, tClaw + 0.02, T), hin = weich(tClaw + 0.12, tLock - 0.04, T), weg0 = weich(tLock, tTire - 0.2, T), gz = [q.p[0] - 0.25 * weg0, q.p[1], q.p[2] - 0.32 * weg0];
    kp.x -= 0.3 * weg0; kp.z -= 0.55 * weg0; /* er rueckt mit dem Kasten zur Seite, das Rad ist frei */
    if (ab) Ab.zeige(T, B, G, kasten, F, cam); // Kasten zu, aufstehen, davongehen: geht in 'vollgas' genauso weiter
    else if (da) { // im Spalt haelt er den Kasten hoch vor der Brust, danach haengt er am Griff; beim Hinknien legt er denselben Kasten ab
      const frei = weich(w('case', 43) - 0.12, w('case', 43) + 0.3, T), gn = wegG(klemm(T, tTuer + 0.12, tDreh)).nach, zk = zurKamera(q.p, cam) - 0.236, nach = drehe(T < tTuer + 0.35 ? zk : gn, zk, um), schw = Math.sin(q.laufphase * 12.57), k1 = klemm((T - tAuf + 0.32) / 0.05), k2 = klemm((T - tAuf + 0.08) / 0.05);
      const griff = kastenlage(kasten, nebenFigur(q.p, cam, misch(-0.1, -0.34, frei), misch(1.24, 0.74, frei) + 0.02 * schw, 0.14), drehe(gn, zk, um) + Math.PI, ablegen, kp); kasten.stelle({ offen: auf2, klick1: k1, klick2: k2 });
      // Kralle: liegt flach zusammengeklappt der Laenge nach im Samt, wird vor die Brust gehoben, wandert ans Rad
      const lieg = kasten.localToWorld(new V(-0.1, 0.078, 0)), hoch = new V(7.98, 0.93, 6.08), rad = amW(1.45, 0.37, -0.98), ka = lieg.clone().lerp(hoch, heb).lerp(rad, hin); ka.y += 0.12 * Math.sin(hin * 3.14);
      kh.g.visible = auf2 > 0.02 && T < tLock - 0.03; krallenzustand(kh, misch(1, 0.3, hin), {}, 0); { const g = misch(misch(0.68, 0.86, heb), 1, hin); kh.g.scale.set(g, g, g * misch(0.28, 1, weich(0.05, 0.7, heb))); } kh.g.position.copy(ka); kh.g.rotation.set(misch(-Math.PI / 2, 0, heb), misch(0.62, Math.PI + WR, hin) + misch(0, 0.9, heb * (1 - hin)), -0.62 * (1 - heb) + 0.1 * Math.sin(T * 3) * heb * (1 - hin), 'YXZ'); kh.g.updateMatrixWorld(true);
      const amGriff = (s) => kh.g.localToWorld(new V(s * 0.27, s * 0.193, 0.27)), A = amRad(), anRad = T >= tLock - 0.03 ? 1 : weich(0.45, 1, hin), pl = griff.clone().lerp(kasten.localToWorld(new V(-0.24, 0.06, 0.18)), weich(tSink + 0.34, tSink + 0.5, T)).lerp(amGriff(-1).lerp(A.l, anRad), greif), pr = kasten.localToWorld(new V(0.27, 0.06, 0.1).lerp(new V(-0.36, 0.09, -0.04), weich(tSink + 0.22, tSink + 0.44, T))).lerp(amGriff(1).lerp(A.r, anRad), greif);
      const lauscht = T > tLock + 0.12 && T < tTire - 0.04, hl = { l: { ziel: pl, vor: true } }, beide = { ...hl, r: { ziel: pr, vor: true } }, geht = { haltung: q.geht ? 'geht' : 'steht', nach, laufphase: q.laufphase };
      if (!kniet) B.stell(G, q.p, { ...Gb, ...(frei < 1 ? mische({ ...geht, hand: { ...hl, r: { ziel: nebenFigur(q.p, cam, 0.2, 1.0 + 0.02 * schw), vor: true } } }, { ...geht, hand: hl }, frei) : { ...geht, hand: hl }), neigung: 0.05 * Math.sin(q.weg * 5) * (1 - frei) });
      else { const steh = { haltung: 'steht', richtung: -0.35, hand: hl }, kn = { haltung: 'kniet', richtung: -0.35, hand: beide };
        B.stell(G, gz, { ...Gb, ...(knie < 1 ? mische(steh, kn, knie) : kn), blick: T > w('no', 48) - 0.1 && T < w('just') ? [0, 0] : [-0.4 * knie, 0.8 * knie], gier: knie < 1 ? undefined : 0.32 * Math.sin((T - w('no', 48)) * 11) * weich(w('no', 48) - 0.05, w('no', 48) + 0.1, T) * (1 - weich(w('violin', 48) + 0.1, w('violin', 48) + 0.35, T)), kopfneig: lauscht ? -0.32 : 0, gesicht: lauscht ? { art: 'gleichgueltig', augen: 'zu' } : 'gleichgueltig' });
        const zur = nebenFigur(gz, cam, 0, 0, 1).sub(new V(...gz)), vorn = (p) => (p.clone().sub(new V(...gz)).dot(zur) > 0.05 ? p : null); zeigeFaeuste(F, [knie > 0.3 ? vorn(pl) : null, knie > 0.6 ? vorn(pr) : null], cam, T); } }
    kr.g.visible = T >= tLock - 0.03; krallenzustand(kr, T < tTire - 0.08 ? misch(0.3, 0.74, rasch(tLock - 0.03, tLock + 0.22, T)) : misch(0.74, 1, klemm((T - tTire + 0.08) / 0.1)), {}, T);
    if (kniet) { const am = weich(tClaw, tLock, T); samt.position.set(misch(9.25, 9.0, am), misch(1.9, 1.35, am), misch(5.0, 5.35, am)); samt.intensity = 5 * knie + 11 * am; const gl = weich(tStahl - 0.2, tStahl + 0.2, T); gelbHell(kh, 0.45 + 0.55 * gl); gelbHell(kr, 1); }
    blink.zeige(T, cam); blink.g.position.set(0, 0, 0);
    // --- Dale schlendert pfeifend davon, schaut zurueck, wirft eine Muenze, rennt entsetzt her ---
    if (T > tAus + 0.05) { const d = wegD(T), r = wegR(T), aus = weich(tAus + 0.05, tAus + 0.3, T), sitz = amW(0.05, 0, -0.5), ren = T > tLock, tm = tKnie + 0.12, wirft = klemm((T - tm + 0.14) / 0.14) * (1 - weich(tm + 0.5, tm + 0.8, T)), zurueck = T > w('says') - 0.1;
      const wo = aus < 1 ? [misch(sitz.x, d.p[0], aus), misch(0.36, 0.14, aus) + 0.12 * Math.sin(aus * 3.14), misch(sitz.z, d.p[2], aus)] : d.p, pose = ren ? { haltung: r.geht ? 'rennt' : 'steht', nach: r.geht ? r.nach : undefined, laufphase: r.laufphase, arme: r.geht ? undefined : 'haareraufen', gesicht: entsetzt.gesicht, nass: entsetzt.nass, stoss: 0.12 * stoss(T, tTire + 0.2, 0.5, 5) } : { haltung: d.geht ? 'geht' : 'steht', nach: d.geht ? d.nach : zurueck ? undefined : Math.PI, richtung: zurueck ? 0.15 : undefined, laufphase: d.laufphase, arme: { r: 'schirm', l: wirft > 0 ? undefined : zurueck ? 'inhueften' : 'haengt' }, haelt: { r: 'regenschirm' }, hand: T > tm - 0.35 && wirft > 0 ? { l: [misch(-0.3, -0.62, wirft), misch(0.95, 1.25, wirft)] } : undefined, gesicht: zurueck ? (T > tStahl ? { art: 'staunt' } : 'dreist') : { art: 'zufrieden', mund: 'o' } };
      // steigt geduckt aus der Tuer, richtet sich auf und spannt dabei den Schirm auf
      B.stell(D, ren ? r.p : wo, aus < 1 ? mische({ haltung: 'hockt', nach: Math.PI, arme: { r: 'schirm', l: 'haengt' }, haelt: { r: 'regenschirmzu' }, gesicht: { art: 'zufrieden', mund: 'o' } }, { ...pose, haelt: { r: { was: 'regenschirm', gross: misch(0.45, 1, klemm((aus - 0.5) / 0.5)) } } }, aus) : pose);
      noten.forEach((z, i) => { const s = T - tAus - 0.5 - i * 0.42; z.g.position.set(d.p[0] - 0.35 - 0.1 * i, 1.8 + 0.7 * s, d.p[2] - 0.1); z.zeige({ sichtbar: s > 0 && s < 1.1, gross: 1.2, dreh: 0.3 * Math.sin(s * 9 + i) }, cam, T); });
      // Muenze: trudelt durch die Luft, landet neben dem Geiger auf dem Pflaster, huepft, kreiselt aus und bleibt liegen
      const um = klemm((T - tm) / 0.55), nu = Math.max(0, T - tm - 0.55), kr2 = klemm(nu / 0.75), liegt = weich(0.45, 1, kr2); mz.b = um < 1 ? 1 : misch(Math.max(0.16, Math.abs(Math.cos(nu * 17))), 1, liegt); mz.h = um < 1 ? Math.max(0.2, Math.abs(Math.cos(um * 13))) : misch(1, 0.42, liegt);
      muenze.g.position.set(misch(d.p[0] + 0.2, 8.1, um), misch(1.38, 0.24, um) + 0.75 * Math.sin(um * 3.14) + 0.16 * Math.abs(Math.sin(nu * 10.5)) * Math.exp(-5 * nu) - 0.05 * liegt, misch(d.p[2] + 0.62, 5.72, um)); muenze.zeige({ sichtbar: um > 0 && T < tTire - 0.1, dreh: um < 1 ? um * 2 : 0.25 * Math.sin(nu * 14) * (1 - liegt) }, cam, T); }
    vk.zeige(T); leute(T, cam); B.figuren(cam, T); o.zeige(T, cam);
  } };
}
