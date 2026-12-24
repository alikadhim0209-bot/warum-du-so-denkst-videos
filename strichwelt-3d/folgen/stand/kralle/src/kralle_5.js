// Einstellung 11 und 12 (KAMERAPLAN): Regennacht vor dem Konzerthaus. EINE Fahrt von 12,5 s: hoch ueber der nassen Strasse, hinab zur Buehnentuer,
// der stille Mann kommt heraus, geht um den Wagen, kniet, oeffnet den Kasten, hebt die Kralle heraus und schliesst sie ums Rad.
import { THREE, V, Kamera, stoss, stadt, Ding, LOOKS, LICHT, imWagen, effekt, requisite, weich, misch, klemm, an, rasch, feder, limo, Kralle, Buehne, buehnentuer, note, wort, raeume, gang } from './kralle_hilfe.js';
import { fliege } from './fahrten.js';
import { Verkehr } from './aussen_verkehr.js';
import { WP, WR, amW, RADP, laufweg, fahrlage, welt, regenleute, ohneLaterne } from './kralle_b.js';

export const szenen = (plan) => [
  { id: 'buehne', ab: plan.an('Then', 4) - 0.06, bau: buehne, rein: { art: 'blende', dauer: 0.5 } },
];

function buehne(R, plan, S) {
  const w = (s, t0 = 39.1) => wort(plan, s, t0), o = stadt(R, { stimmung: 'regennacht', seite: 'konzert', verkehr: 0 }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'nacht'), a = B.neu(limo({ lichtkegel: true })), D = B.fig('dale'), G = B.fig('geiger'), tuer = buehnentuer(o), fahrer = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'nacht' });
  welt(o, 'stadt', [[-3, 13.5, 4.5, 9.6]]); raeume(o, [-0.6, 0.6, 0.1, 1.4, 5.3, 6.6]); raeume(o, [3.3, 4.1, 0.1, 2, 5.4, 6]); raeume(o, [9.5, 10.3, 0.1, 2, 5.4, 6]); raeume(o, [11.0, 12.0, 0.1, 7, 5.4, 6.6]); ohneLaterne(o, 11.5, 6); P.verbotsschild.position.set(-9.2, 0.14, 6.6);
  const kasten = B.neu(requisite('geigenkasten', { inhalt: null })), kr = new Kralle({ r: a.T.r }), kh = B.neu(new Kralle({ r: a.T.r })), noten = [0, 1, 2].map(() => B.neu(note())), leute = regenleute(o, B, [[-13.6, 8.4], [-17.2, 8.2], [-18.1, 7.8], [-11.8, 7.0], [-7.5, 6.9, 0.14, -0.9], [20, -7.2, 0.14, -1.1], [2, -7.6, 0.14, 0.9], [-8, -7.3, 0.14, 0.8]]);
  const muenze = B.neu(new Ding({ was: (c, z) => { c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fillStyle = '#ffd23a'; c.fill(); c.lineWidth = z.w; c.strokeStyle = '#231621'; c.stroke(); } }, { licht: 'nacht' })), blink = effekt.glanz({ ort: [6.1, 1.2, 5.5], t0: w('steel') + 0.2, dauer: 0.6, groesse: 0.26 }); o.scene.add(blink.g); a.punkt('vorderradL').add(kr.g);
  const vk = new Verkehr(o, [{ z: -1.6, v: -9, n: 5, art: 'limo' }, { z: -1.6, v: -9, n: 4, art: 'kombi' }, { z: 1.6, v: 9, n: 6, art: 'gelaende', frei: 48 }], { weit: 110, seed: 12 }); o.scene.add(vk.g);
  for (const l of o.pool.G) l.color.set(0xd6dcff); o.pool.k = 13; o.spiegelboden(34, 4.1, { p: [2, 0.1475, 7.45], grund: 0.42, pfuetzen: 0.72, w: 400, ton: 0xd6e6ff, seed: 3 });
  const samt = o.licht([6, 1.3, 6], { farbe: 0xffe2b8, k: 0, weite: 4.5 });
  const tHalt = w('night') + 0.1, tAus = w('blocks'), tTuer = w('and', 41), tKnie = w('kneels'), tAuf = w('opens'), tStahl = w('steel'), tClaw = w('claw'), tLock = w('locks'), tTire = w('tire'), ende = w('So', 51) - 0.06;
  // Weg des Wagens: von weit hinten die nasse Strasse herauf, dann schraeg auf den Gehweg
  const zW = (x) => 1.6 + (WP[2] - 1.6) * weich(-9.5, WP[0] + 1.2, x), xW = (T) => WP[0] - 34 * (1 - klemm((T - 38.7) / (tHalt - 38.7))) ** 2.1;
  const wegG = laufweg([[tTuer + 0.08, 6.2, 9.4], [w('walks'), 6.95, 9.0], [w('violin') + 0.1, 7.5, 7.8], [w('The', 44.2) + 0.1, 6.95, 6.55]]);
  const wegK = laufweg([[w('nothing') + 0.12, 6.95, 6.55], [tKnie + 0.02, 5.42, 6.0]]);
  const wegD = laufweg([[tAus + 0.12, 3.55, 5.75], [w('hall') + 0.1, 2.6, 5.85], [w('quiet') + 0.5, 0.4, 5.95], [w('violin') + 0.6, -0.6, 5.95]]), wegR = laufweg([[tTire - 0.45, -0.1, 5.9], [tTire + 0.25, 2.75, 5.7]], { rennt: true });
  const Gb = { gesicht: 'gleichgueltig', nass: 0.8, blinzeln: false, licht: { ...LICHT.nacht, rand: '#ffc67c' } }, Kz = [6.3, 0.15, 5.78];
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); a.g.visible = true; samt.intensity = 0;
    // --- Kamera: eine Bahn ---
    fliege(cam, [
      [39.0, [31, 10.5, -4.2], [-12, 1.0, 5.4], 52], [tHalt, [23, 6.4, -1.0], [-4, 1.6, 7.2], 51], [tTuer, [15.2, 2.7, 3.9], [4.0, 1.9, 8.9], 50],
      [w('violin'), [13.2, 1.85, 4.2], [4.0, 1.5, 8.0], 48], [w('nothing'), [12.0, 1.55, 4.3], [4.0, 1.05, 7.0], 47], [tAuf, [10.1, 1.7, 4.75], [4.3, 0.36, 6.3], 47], [w('no', 48), [9.6, 1.62, 4.3], [4.3, 0.3, 6.3], 47],
      [tStahl, [9.35, 1.55, 3.75], [4.3, 0.3, 6.3], 47], [tLock, [9.7, 1.25, 3.95], [4.3, 0.56, 6.55], 46], [ende, [10.7, 1.4, 3.8], [4.1, 0.8, 6.45], 46],
    ], T, { schlag: 0.35 * stoss(T, tTuer + 0.09, 0.4, 9) + 0.5 * stoss(T, tTire + 0.04, 0.35, 10) });
    // --- Wagen ---
    const x = xW(T), L = fahrlage(x, zW), steht = T >= tHalt, v = (x - xW(T - 0.033)) / 0.033, b = weich(tHalt - 0.4, tHalt, T), rauf = weich(4.2, 5.2, L.z), auf = klemm((T - tAus) / 0.16);
    a.g.position.set(steht ? WP[0] : x, 0.14 * rauf, steht ? WP[2] : L.z); a.g.rotation.set(0, steht ? WR : misch(L.r, WR, weich(WP[0] - 2.5, WP[0], x)), 0); const kn = stoss(T, tTire + 0.04, 0.35, 10);
    a.zeige({ strecke: x, nass: true, licht: T < tAus + 0.3 ? 1 : 0, bremslicht: b * (T < tAus + 0.3 ? 1 : 0), nick: -0.03 * b * (1 - weich(tHalt, tHalt + 0.12, T)) + 0.03 * stoss(T, tHalt, 0.5, 3), lenk: steht ? 0 : -0.25 * weich(-9, -2, x) * (1 - weich(2, 4, x)), roll: 0.03 * stoss(T, tTuer + 0.09, 0.8, 3), federn: -0.01 * kn, tuerFL: Math.min(1, 1.5 * auf) * (1 - weich(tAus + 0.5, tAus + 0.66, T)) }, T);
    fahrer.zeige({ sichtbar: T < tAus + 0.06, gesicht: 'dreist' }, cam, T);
    // --- Tuer, Schild ---
    const st = T - tTuer, u = st <= 0 ? 0 : 0.5 * klemm(st / 0.09) + 0.05 * Math.max(0, -stoss(T, tTuer + 0.09, 0.5, 4)); tuer.auf(misch(u, 0.42, weich(tKnie, tKnie + 0.3, T))); P.buehne.schild.rotation.z = 0.05 * stoss(T, tTuer + 0.09, 1.2, 3) - 0.09 * weich(tTuer + 0.09, tTuer + 0.3, T);
    // --- der stille Mann ---
    const q = T < w('nothing') + 0.12 ? wegG(T) : wegK(T), knie = weich(tKnie - 0.08, tKnie + 0.18, T), kniet = knie > 0.5, da = T > tTuer + 0.1; let hand, haelt = { l: 'geigenkasten' };
    const kp = new V(...Kz), auf2 = weich(tAuf - 0.02, tAuf + 0.34, T), greif = weich(tStahl - 0.3, tStahl, T), heb = weich(tStahl - 0.02, tClaw + 0.02, T), hin = weich(tClaw + 0.12, tLock - 0.04, T);
    kasten.visible = knie > 0.6; kasten.position.copy(kp); kasten.rotation.set(0, 0.62, 0); kasten.scale.setScalar(1.3); const k1 = klemm((T - tAuf + 0.32) / 0.05), k2 = klemm((T - tAuf + 0.08) / 0.05); kasten.stelle({ offen: auf2, klick1: k1, klick2: k2 });
    // Kralle: liegt im Samt, wird vor die Brust gehoben, wandert ans Rad
    const lieg = kasten.localToWorld(new V(-0.12, 0.12, 0)), hoch = new V(5.92, 1.04, 5.72), rad = amW(1.45, 0.37, -0.98), ka = lieg.clone().lerp(hoch, heb).lerp(rad, hin); ka.y += 0.12 * Math.sin(hin * 3.14);
    kh.g.visible = auf2 > 0.05 && T < tLock - 0.03; kh.g.position.copy(ka); kh.g.rotation.set(misch(-1.45, 0, heb), misch(0.62, Math.PI + WR, hin) + misch(0, 0.9, heb * (1 - hin)), 0.1 * Math.sin(T * 3) * heb * (1 - hin)); kh.g.scale.setScalar(misch(0.62, 1, weich(0, 0.7, heb))); kh.zeige(misch(1, 0.12, hin), {}, 0);
    kr.g.visible = T >= tLock - 0.03; kr.zeige(T < tTire - 0.08 ? misch(0.12, 0.74, rasch(tLock - 0.03, tLock + 0.22, T)) : misch(0.74, 1, klemm((T - tTire + 0.08) / 0.1)), {}, T);
    if (kniet) { haelt = null; const zu = T >= tLock - 0.03 ? rad.clone().add(new V(0.1, 0.1, -0.12)) : heb > 0.02 ? ka : kp.clone().add(new V(0, 0.16, 0)), l2 = kasten.localToWorld(new V(0.27, 0.06, 0.1)), l1 = kasten.localToWorld(new V(-0.24, 0.06, 0.18)); hand = greif > 0.02 ? { l: { ziel: kasten.localToWorld(new V(-0.1, 0.12, 0.1)).lerp(zu.clone().add(new V(0.02, -0.12, -0.16)), greif), vor: true }, r: { ziel: kasten.localToWorld(new V(0.2, 0.12, 0.05)).lerp(zu.clone().add(new V(-0.26, 0.1, -0.02)), greif), vor: true } } : { r: { ziel: l2, form: 'finger', vor: true }, l: { ziel: l1, form: 'finger', vor: true } }; }
    const lauscht = T > tLock + 0.22 && T < tTire - 0.04;
    if (da) B.stell(G, q.p, { ...Gb, haltung: kniet ? 'kniet' : q.geht ? 'geht' : 'steht', nach: kniet || !q.geht ? undefined : q.nach, laufphase: q.laufphase, richtung: kniet ? -0.35 : q.geht ? undefined : 0, haelt, hand, blick: kniet ? (T > tTire + 0.1 ? [0.2, 0] : T > w('no', 48) - 0.1 && T < w('just') ? [0, 0] : [-0.4, 0.8]) : [0, 0], gier: kniet ? 0.32 * Math.sin((T - w('no', 48)) * 11) * weich(w('no', 48) - 0.05, w('no', 48) + 0.1, T) * (1 - weich(w('violin', 48) + 0.1, w('violin', 48) + 0.35, T)) : undefined, kopfneig: lauscht ? -0.32 : 0, gesicht: lauscht ? { art: 'gleichgueltig', augen: 'zu' } : T > tTire + 0.12 ? { art: 'gleichgueltig', mund: 'laecheln' } : 'gleichgueltig' });
    if (kniet) { samt.position.set(7.2, 1.9, 4.6); samt.intensity = 5 * knie; }
    blink.zeige(T, cam); blink.g.position.set(0, 0, 0);
    // --- Dale schlendert pfeifend davon, schaut zurueck, wirft eine Muenze, rennt entsetzt her ---
    if (T > tAus + 0.06) { const d = wegD(T), r = wegR(T), ren = T > tTire - 0.45, tm = tKnie + 0.12, wirft = klemm((T - tm + 0.14) / 0.14) * (1 - weich(tm + 0.5, tm + 0.8, T)), zurueck = T > w('says') - 0.1;
      B.stell(D, ren ? r.p : d.p, ren ? { haltung: r.geht ? 'rennt' : 'steht', nach: r.geht ? r.nach : undefined, laufphase: r.laufphase, arme: r.geht ? undefined : 'haareraufen', gesicht: { art: 'schreck', mund: 'schrei', augen: 'weit' }, nass: 0.6, stoss: 0.12 * stoss(T, tTire + 0.2, 0.5, 5) } : { haltung: d.geht ? 'geht' : 'steht', nach: d.geht ? d.nach : zurueck ? undefined : Math.PI, richtung: zurueck ? 0.15 : undefined, laufphase: d.laufphase, arme: { r: 'schirm', l: wirft > 0 ? undefined : zurueck ? 'inhueften' : 'haengt' }, haelt: { r: 'regenschirm' }, hand: T > tm - 0.35 && wirft > 0 ? { l: [misch(-0.3, -0.62, wirft), misch(0.95, 1.25, wirft)] } : undefined, gesicht: zurueck ? (T > tStahl ? { art: 'staunt' } : 'dreist') : { art: 'zufrieden', mund: 'o' } });
      noten.forEach((z, i) => { const s = T - tAus - 0.5 - i * 0.42; z.g.position.set(d.p[0] - 0.35 - 0.1 * i, 1.8 + 0.7 * s, d.p[2] - 0.1); z.zeige({ sichtbar: s > 0 && s < 1.1, gross: 1.2, dreh: 0.3 * Math.sin(s * 9 + i) }, cam, T); });
      const um = klemm((T - tm) / 0.55); muenze.g.position.set(misch(d.p[0] + 0.5, 6.45, um), misch(1.3, 0.18, um) + 1.1 * Math.sin(um * 3.14), misch(5.8, 5.95, um)); muenze.zeige({ sichtbar: um > 0 && T < tm + 1.2, gross: 1.1 }, cam, T); }
    vk.zeige(T, 0); leute(T, cam); B.figuren(cam, T); o.zeige(T, cam);
  } };
}
