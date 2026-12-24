// Einstellungen 12 bis 14: Buehnentuer im Regen, der Geiger und die Kralle; 15a Cockpit
import { THREE, V, Kamera, stoss, zitter, stadt, cockpit, Ding, LOOKS, LICHT, variante, imWagen, bewegung, effekt, requisite, weich, misch, klemm, an, rasch, fall, feder, limo, Fahrzeug, Kralle, Buehne, einstellung, gang, farbschirm, posenspur, mische, redet, canvasTex, Linse, buehnentuer, note, KX, KZ, RAD, wort, IchHaende, mat } from './kralle_hilfe.js';

export const szenen = (plan) => [
  { id: 'buehne', ab: plan.an('Then', 4) - 0.06, bau: buehne, rein: { art: 'blende', dauer: 0.22 } },
];

function buehne(R, plan, S) {
  const w = (s, t0 = 39.1) => wort(plan, s, t0), o = stadt(R, { stimmung: 'regennacht', seite: 'konzert' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'nacht'), a = B.neu(limo()), D = B.fig('dale'), G = B.fig('geiger'), tuer = buehnentuer(o), fahrer = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'nacht' });
  const kasten = B.neu(requisite('geigenkasten', { inhalt: 'kralle' })), kr = new Kralle({ r: a.T.r }), noten = [0, 1, 2].map(() => B.neu(note())), muenze = B.neu(new Ding({ was: (c, z) => { c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fillStyle = '#ffd23a'; c.fill(); c.lineWidth = z.w; c.strokeStyle = '#231621'; c.stroke(); } }, { licht: 'nacht' })), ich = B.neu(new IchHaende({ licht: 'nacht', dick: 0.085 }));
  a.punkt('vorderradL').add(kr.g); const kk = new Kralle({ r: a.T.r }); kasten.inhalt.children.slice().forEach((q) => { q.visible = false; }); kasten.inhalt.scale.setScalar(0.44); kasten.inhalt.add(kk.g); kk.zeige(0.71, {}, 0); const deckel = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4).translate(0, 1.2, 0), new THREE.MeshBasicMaterial({ color: 0x7a0c1a, side: THREE.DoubleSide })); o.scene.add(deckel); const linse = effekt.linsenregen({ n: 16 }); o.scene.add(linse.g); const fuell = o.licht([6.6, 2.6, 4.8], { farbe: 0xffd0a0, k: 9, weite: 7 });
  const tHalt = w('night') + 0.1, K1 = w('concert') + 0.3, tTuer = w('and', 41), tCase = w('case'), K2 = w('says') - 0.38, tKnie = w('kneels'), K3 = w('front') + 0.12, tAuf = w('opens'), K4 = tAuf - 0.02, K5 = w("There's") - 0.06, tClaw = w('claw'), K6 = tClaw - 0.08, tLock = w('locks'), tTire = w('tire'), K7 = tTire + 0.12, ende = w('So', 51) - 0.06;
  const weg = [[tTuer + 0.12, 6.05, 9.5], [w('man') + 0.1, 6.12, 9.28], [w('walks') + 0.25, 6.75, 9.2]], pos = (T, L) => { let i = 0; while (i < L.length - 2 && T > L[i + 1][0]) i++; const u = klemm((T - L[i][0]) / (L[i + 1][0] - L[i][0])); const z = misch(L[i][2], L[i + 1][2], u); return [misch(L[i][1], L[i + 1][1], u), z > 9.0 ? 0.3 : 0.14, z]; };
  const wagen = (T, x = KX, q = {}) => { a.g.visible = true; a.g.position.set(x, 0.14, KZ); a.g.rotation.set(0, 0, 0); a.zeige({ strecke: x, nass: true, ...q }, T); };
  const grund = { haltung: 'steht', gesicht: 'gleichgueltig', nass: 0.8 }, Gb = { gesicht: 'gleichgueltig', nass: 0.8, licht: { ...LICHT.nacht, rand: '#ffc67c' } };
  // 12a der Wagen gleitet vor die Tuer
  const s12a = (t, T) => {
    const f = (q) => KX - 13 * (1 - klemm((q - S.ab + 1.25) / (tHalt - S.ab + 1.25))) ** 2, b = bewegung(f, T), aus = w('blocks') - 0.02, tz = klemm((T - aus) / 0.16); wagen(T, b.x, { licht: 1, bremslicht: T > tHalt - 0.5 ? 1 : 0, nick: b.nick, tuerFL: Math.min(1, 2 * tz) * (1 - weich(aus + 0.45, aus + 0.6, T)) }); fahrer.zeige({ sichtbar: T < aus + 0.02, gesicht: 'dreist' }, cam, T);
    cam.stelle([[0, [8.3, 1.55, 1.7], [5.1, 1.9, 9], 50], [tHalt - S.ab, [7.1, 1.5, 2.0], [4.5, 1.75, 9], 50], [K1 - S.ab, [4.9, 1.5, 2.1], [3.2, 1.62, 9], 48]], t);
    const q = klemm((T - aus - 0.1) / (K1 - aus)), dx = misch(4.05, 3.15, Math.max(0, (T - aus - 0.35) / 0.9)); if (T > aus + 0.04) { B.stell(D, [dx, 0.14, 6.45], { haltung: T > aus + 0.35 ? 'geht' : 'steht', nach: T > aus + 0.35 ? Math.PI : undefined, laufphase: gang(1.3 * (4.05 - dx)), arme: { r: 'schirm', l: 'haengt' }, haelt: { r: 'regenschirm' }, gesicht: { art: 'zufrieden', mund: 'o' } });
      noten.forEach((z, i) => { const s = T - aus - 0.42 - i * 0.24; z.g.position.set(dx - 0.35 - 0.1 * i, 1.75 + 0.7 * s, 6.4); z.zeige({ sichtbar: s > 0 && s < 0.9, gross: 0.9, dreh: 0.3 * Math.sin(s * 9 + i) }, cam, T); }); }
    tuer.auf(0);
  };
  // 12b die Tuer stoesst gegen das Blech, der Geiger schiebt sich heraus
  const s12b = (t, T) => {
    const st = T - tTuer, u = 0.37 * klemm(st / 0.09) + 0.05 * Math.max(0, -stoss(T, tTuer + 0.09, 0.5, 4)); wagen(T, KX, { roll: 0.035 * stoss(T, tTuer + 0.09, 0.8, 3) }); fahrer.zeige({ sichtbar: false }, cam, T); tuer.auf(st > 0 ? u : 0); const tw = w('walks');
    cam.stelle([[0, [6.55, 1.95, 4.5], [6.1, 1.72, 9.6], 48], [tw - K1, [6.6, 1.9, 5.3], [6.3, 1.6, 9.4], 46], [w('violin') - K1 + 0.1, [6.9, 1.66, 7.25], [6.8, 1.52, 9.2], 42, 'sanft'], [tCase - K1, [6.92, 1.6, 7.2], [6.8, 1.46, 9.2], 42], [tCase - K1 + 0.4, [6.9, 1.4, 7.2], [6.62, 1.02, 9.2], 46, 'sanft'], [K2 - K1, [6.9, 1.38, 7.18], [6.6, 1.0, 9.2], 45]], t, { schlag: 1.1 * stoss(T, tTuer + 0.09, 0.4, 9) });
    if (st > 0.1) { const p = pos(T, weg), steht = weich(tw + 0.2, tw + 0.4, T), runter = weich(tCase - 0.12, tCase + 0.22, T); B.stell(G, p, { ...Gb, haltung: steht > 0.5 ? 'steht' : 'schleicht', richtung: misch(0.75, 0, steht) * -1, koerper: misch(-0.9, 0, steht), blick: [0, 0], haelt: { r: { was: 'geigenkasten', winkel: 0 } }, hand: { r: { ziel: [misch(0.02, 0.34, runter) + 0.2 * Math.sin(runter * 3.14), misch(1.96, 0.84, runter)], vor: runter > 0.6 }, l: runter > 0.4 ? [-0.36, 0.72] : { ziel: [-0.32, 1.96], vor: false } }, blinzeln: false }); }
  };
  // 13a zum Vorderrad
  const s13a = (t, T) => {
    wagen(T); fahrer.zeige({ sichtbar: false }, cam, T); tuer.auf(0.3); const an2 = tKnie - 0.12, knie = weich(an2, an2 + 0.25, T), p = pos(T, [[K2 - 0.3, 7.35, 7.5], [K2 + 0.4, 6.95, 6.7], [an2, 6.05, 6.5]]);
    cam.stelle([[0, [8.9, 1.5, 4.7], [5.0, 1.2, 7.15], 50], [tKnie - K2, [8.4, 1.3, 4.9], [4.35, 1.02, 7.0], 49], [K3 - K2, [8.15, 1.18, 4.95], [4.1, 0.95, 7.05], 48]], t);
    B.stell(G, p, { ...Gb, haltung: knie > 0.5 ? 'kniet' : 'geht', nach: knie > 0.5 ? undefined : Math.PI * 1.15, richtung: 0.4, laufphase: gang(3 * (T - K2) * 0.5), haelt: knie > 0.7 ? null : { r: 'geigenkasten' } });
    kasten.visible = knie > 0.7; kasten.position.set(6.2, 0.15, 6.0); kasten.rotation.set(0, 0, 0); kasten.stelle({ offen: 0 });
    const tm = tKnie + 0.12, um = klemm((T - tm) / 0.38), dreht = T > K2 + 0.5; B.stell(D, [misch(4.2, 3.55, weich(K2 - 0.2, K2 + 0.6, T)), 0.14, 6.75], { haltung: dreht ? 'steht' : 'geht', nach: dreht ? undefined : Math.PI, laufphase: gang(T), arme: { l: 'schirm' }, haelt: { l: 'regenschirm' }, hand: T > tm - 0.3 ? { r: [misch(0.3, 0.62, klemm((T - tm + 0.12) / 0.14)), misch(0.8, 1.35, klemm((T - tm + 0.12) / 0.14))] } : undefined, gesicht: dreht ? 'dreist' : 'zufrieden', richtung: -0.3, schaut: G.g });
    muenze.g.position.set(misch(3.2, 6.1, um), misch(1.35, 0.24, um) + 0.7 * Math.sin(um * 3.14), misch(6.6, 5.9, um)); muenze.zeige({ sichtbar: um > 0 && T < tm + 0.8, gross: 1.1 }, cam, T);
  };
  // 13b die Verschluesse
  const s13b = (t, T) => {
    wagen(T); fahrer.zeige({ sichtbar: false }, cam, T); kasten.visible = true; kasten.position.set(6.2, 0.15, 6.0); kasten.rotation.set(0, 0, 0); const k1 = klemm((T - K3 - 0.16) / 0.05), k2 = klemm((T - tAuf + 0.1) / 0.05); kasten.stelle({ offen: 0, klick1: k1, klick2: k2 });
    cam.stelle([[0, [6.06, 0.78, 6.95], [6.04, 0.17, 6.1], 40], [0.26, [6.06, 0.75, 6.9], [6.04, 0.17, 6.1], 39], [K4 - K3 - 0.1, [6.42, 0.7, 6.84], [6.4, 0.17, 6.08], 38, 'sanft'], [K4 - K3, [6.42, 0.69, 6.83], [6.4, 0.17, 6.08], 38]], t, { schlag: 0.5 * stoss(T, K3 + 0.16, 0.25, 10) });
    B.an(ich); ich.zeige({ l: { ziel: kasten.localToWorld(new V(-0.32, -0.02 + 0.05 * k1, 0.2)), form: 'finger', zeig: 0.9, von: [-0.7, -1.3] }, r: { ziel: kasten.localToWorld(new V(0.36, -0.02 + 0.05 * k2, 0.13)), form: 'finger', zeig: 2.24, von: [0.7, -1.3] } }, cam, T);
  };
  // 13c Blick aus dem Kasten
  const s13c = (t, T) => {
    a.g.visible = false; wagen(T); fahrer.zeige({ sichtbar: false }, cam, T); const u = rasch(0, 0.34, t); deckel.visible = true; deckel.position.set(6.2, 0.34, 5.86); deckel.rotation.set(1.45 - 2.5 * u, 0, 0);
    cam.stelle([[0, [6.2, 0.22, 6.0], [6.2, 1.5, 6.62], 62], [K5 - K4, [6.2, 0.26, 6.0], [6.2, 1.5, 6.62], 58]], t);
    const fw = new V(0, 0, -1).applyQuaternion(cam.quaternion), up = new V(0, 1, 0).applyQuaternion(cam.quaternion), po = cam.position.clone().addScaledVector(fw, 1.28 - 0.12 * u).addScaledVector(up, -1.33); B.stell(G, po.toArray(), { ...Gb, haltung: 'steht', kippt: 1, tiefe: 0, bodenschatten: false, gesicht: 'gleichgueltig', blinzeln: false, arme: 'haengt', schatten: false }); linse.g.visible = true;
  };
  // 14a die Kralle im Samt
  const s14a = (t, T) => {
    wagen(T); fahrer.zeige({ sichtbar: false }, cam, T); kasten.visible = true; kasten.position.set(6.2, 0.15, 6.0); kasten.rotation.set(0, 0, 0); kasten.stelle({ offen: 1 }); const heb = weich(tClaw - 0.32, K6 + 0.02, T), I = kasten.inhalt; I.position.set(-0.02, 0.085 + 0.42 * heb, 0.3 * heb); I.rotation.set(-Math.PI / 2 + 0.5 * heb, 0, Math.PI / 2 + 0.15 * heb);
    cam.stelle([[0, [6.12, 1.5, 6.62], [6.18, 0.2, 5.98], 46], [w('just') - K5, [6.16, 1.18, 6.5], [6.19, 0.2, 6.0], 46], [K6 - K5, [6.18, 1.2, 6.56], [6.19, 0.3, 6.02], 46]], t); const gr = weich(w('steel') - 0.18, w('steel') + 0.1, T);
    if (gr > 0.01) B.an(ich); ich.zeige({ l: { ziel: kasten.localToWorld(new V(misch(-0.5, -0.2, gr), 0.12 + 0.42 * heb, 0.06 + 0.3 * heb)), von: [-0.8, -1.35] }, r: { ziel: kasten.localToWorld(new V(misch(0.5, 0.17, gr), 0.12 + 0.42 * heb, 0.06 + 0.3 * heb)), von: [0.8, -1.35] } }, cam, T);
  };
  // 14b die Kralle am Rad, 14c Dales Mund
  const s14b = (t, T) => {
    const u = T < tLock - 0.02 ? 0.45 * rasch(K6 + 0.05, tLock - 0.02, T) : T < tTire - 0.06 ? misch(0.45, 0.74, rasch(tLock - 0.02, tLock + 0.18, T)) : misch(0.74, 1, klemm((T - tTire + 0.06) / 0.1)), kn = stoss(T, tTire + 0.04, 0.35, 10); wagen(T, KX, { federn: -0.01 * kn }); fahrer.zeige({ sichtbar: false }, cam, T); kr.g.visible = true; kr.zeige(u, { zittern: 0 }, T);
    const [rx, ry, rz] = RAD, tOhr = tLock + 0.14, tZu = tTire - 0.12;
    if (T < tOhr) cam.stelle([[0, [rx - 0.35, 0.85, rz - 2.0], [rx + 0.02, 0.6, rz], 44], [tOhr - K6, [rx - 0.3, 0.8, rz - 1.75], [rx + 0.04, 0.58, rz], 44]], T - K6, { schlag: 0.7 * stoss(T, tLock, 0.25, 10) });
    else if (T < tZu) cam.stelle([[0, [rx + 0.3, 0.95, rz - 2.6], [rx + 0.26, 0.66, rz], 42], [tZu - tOhr, [rx + 0.3, 0.92, rz - 2.4], [rx + 0.26, 0.66, rz], 42]], T - tOhr);
    else cam.stelle([[0, [rx - 0.3, 0.66, rz - 1.35], [rx - 0.17, 0.5, rz - 0.15], 40], [K7 - tZu, [rx - 0.3, 0.68, rz - 1.3], [rx - 0.17, 0.52, rz - 0.15], 40], [K7 - tZu + 0.24, [rx - 0.3, 1.15, rz - 1.9], [rx - 1.25, 1.52, rz - 0.6], 42, 'sanft'], [ende - tZu, [rx - 0.4, 1.3, rz - 1.8], [rx - 1.25, 1.5, rz - 0.6], 38]], T - tZu, { schlag: 1.4 * kn });
    const ohr = T > tOhr ? 1 : 0; G.g.visible = false; if (T < tZu) B.stell(G, ohr ? [rx + 0.6, 0.145, rz - 0.42] : [rx + 0.55, 0.14, rz - 0.42], ohr ? { ...Gb, haltung: 'hockt', richtung: 0, gier: 0.12, kopfneig: 0.5, neigung: 0.42, gesicht: { art: 'gleichgueltig', augen: 'zu' }, hand: { r: { ziel: new V(rx - 0.02, ry + 0.02, rz - 0.3), vor: true, winkel: 0.4 * Math.sin(T * 14) }, l: [-0.3, 0.45] } } : { ...Gb, haltung: 'kniet', richtung: 0.6, gier: 0.8, hand: { r: { ziel: new V(rx + 0.12, ry + 0.02, rz - 0.3), vor: true } } });
    const offen = weich(tLock, tLock + 0.3, T); B.stell(D, [rx - 1.25, 0.14, rz - 0.6], { haltung: 'steht', gesicht: { art: 'schreck', mund: 'schrei', augen: 'weit' }, arme: { r: 'haengt', l: 'haengt' }, richtung: 0.15, blick: [0.6, 0.8], nass: 0.6, stoss: 0.12 * stoss(T, K7 + 0.1, 0.5, 5) });
  };
  const L = [[S.ab, s12a], [K1, s12b], [K2, s13a], [K3, s13b], [K4, s13c], [K5, s14a], [K6, s14b]];
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); deckel.visible = false; linse.g.visible = false; kr.g.visible = false; tuer.auf(0); P.buehne.klapp(klemm((T - tTuer - 0.1) / 1.2)); einstellung(L, T); B.figuren(cam, T); if (linse.g.visible) linse.zeige(T, cam);
    fuell.position.copy(cam.position).add(new V(0.4, 1.2, 0)); fuell.intensity = 7; o.zeige(T, cam);
  } };
}
