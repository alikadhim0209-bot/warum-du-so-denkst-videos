// Einstellungen 12 bis 14: Buehnentuer im Regen, der Geiger und die Kralle; 15a Cockpit
import { THREE, V, Kamera, stoss, zitter, stadt, cockpit, Ding, LOOKS, LICHT, variante, imWagen, bewegung, effekt, requisite, weich, misch, klemm, an, rasch, fall, feder, limo, Fahrzeug, Kralle, Buehne, einstellung, gang, farbschirm, posenspur, mische, redet, canvasTex, Linse, buehnentuer, note, KX, KZ, RAD, wort, IchHaende, mat, nassenacht, raeume } from './kralle_hilfe.js';

export const szenen = (plan) => [
  { id: 'buehne', ab: plan.an('Then', 4) - 0.06, bau: buehne, rein: { art: 'blende', dauer: 0.22 } },
];

function buehne(R, plan, S) {
  const w = (s, t0 = 39.1) => wort(plan, s, t0), o = stadt(R, { stimmung: 'regennacht', seite: 'konzert' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'nacht'), a = B.neu(limo()), D = B.fig('dale'), G = B.fig('geiger'), tuer = buehnentuer(o), fahrer = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'nacht' });
  const kasten = B.neu(requisite('geigenkasten', { inhalt: 'kralle' })), kr = new Kralle({ r: a.T.r }), noten = [0, 1, 2].map(() => B.neu(note())), muenze = B.neu(new Ding({ was: (c, z) => { c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fillStyle = '#ffd23a'; c.fill(); c.lineWidth = z.w; c.strokeStyle = '#231621'; c.stroke(); } }, { licht: 'nacht' })), ich = B.neu(new IchHaende({ licht: 'nacht', dick: 0.085 }));
  a.punkt('vorderradL').add(kr.g); const kk = new Kralle({ r: a.T.r }); kasten.inhalt.children.slice().forEach((q) => { q.visible = false; }); kasten.inhalt.scale.setScalar(0.44); kasten.inhalt.add(kk.g); kk.zeige(1, {}, 0); const deckel = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4).translate(0, 1.2, 0), new THREE.MeshBasicMaterial({ color: 0x7a0c1a, side: THREE.DoubleSide })); o.scene.add(deckel); const linse = effekt.linsenregen({ n: 16 }); o.scene.add(linse.g); raeume(o, [3.3, 4.1, 0.1, 2, 5.4, 6]); const nn = nassenacht(o);
  const samtlicht = o.licht([6, 1.3, 6], { farbe: 0xffe2b8, k: 0, weite: 3.2 });
  const tHalt = w('night') + 0.1, K1 = w('concert') + 0.3, tTuer = w('and', 41), tCase = w('case'), K2 = w('says') - 0.38, tKnie = w('kneels'), K3 = w('front') + 0.12, tAuf = w('opens'), K4 = tAuf - 0.02, K5 = w("There's") - 0.06, tClaw = w('claw'), K6 = tClaw - 0.08, tLock = w('locks'), tTire = w('tire'), K7 = tTire + 0.12, ende = w('So', 51) - 0.06;
  const weg = [[tTuer + 0.12, 6.05, 9.5], [w('man') + 0.1, 6.12, 9.28], [w('walks') + 0.25, 6.75, 9.2]], pos = (T, L) => { let i = 0; while (i < L.length - 2 && T > L[i + 1][0]) i++; const u = klemm((T - L[i][0]) / (L[i + 1][0] - L[i][0])); const z = misch(L[i][2], L[i + 1][2], u); return [misch(L[i][1], L[i + 1][1], u), z > 9.0 ? 0.3 : 0.14, z]; };
  const wagen = (T, x = KX, q = {}) => { a.g.visible = true; a.g.position.set(x, 0.14, KZ); a.g.rotation.set(0, 0, 0); a.zeige({ strecke: x, nass: true, ...q }, T); };
  const grund = { haltung: 'steht', gesicht: 'gleichgueltig', nass: 0.8 }, Gb = { gesicht: 'gleichgueltig', nass: 0.8, licht: { ...LICHT.nacht, rand: '#ffc67c' } };
  // 12a der Wagen gleitet vor die Tuer
  const s12a = (t, T) => {
    const f = (q) => KX - 13 * (1 - klemm((q - S.ab + 1.25) / (tHalt - S.ab + 1.25))) ** 2, b = bewegung(f, T), aus = w('blocks') - 0.02, tz = klemm((T - aus) / 0.16); wagen(T, b.x, { licht: 1, bremslicht: T > tHalt - 0.5 ? 1 : 0, nick: b.nick, tuerFL: Math.min(1, 2 * tz) * (1 - weich(aus + 0.45, aus + 0.6, T)) }); fahrer.zeige({ sichtbar: T < aus + 0.02, gesicht: 'dreist' }, cam, T);
    cam.stelle([[0, [8.4, 1.5, 0.9], [5.6, 2.0, 9], 50], [tHalt - S.ab, [6.9, 1.45, 1.3], [5.2, 1.85, 9], 49], [aus - S.ab + 0.25, [5.4, 1.4, 1.9], [4.3, 1.75, 9], 48], [K1 - S.ab, [3.9, 1.35, 2.7], [3.0, 1.5, 9], 46]], t);
    const q = klemm((T - aus - 0.1) / (K1 - aus)), dx = misch(4.05, 3.15, Math.max(0, (T - aus - 0.35) / 0.9)); if (T > aus + 0.04) { B.stell(D, [dx, 0.14, 6.45], { haltung: T > aus + 0.35 ? 'geht' : 'steht', nach: T > aus + 0.35 ? Math.PI * 0.78 : undefined, laufphase: gang(1.3 * (4.05 - dx)), arme: { r: 'schirm', l: 'haengt' }, haelt: { r: 'regenschirm' }, gesicht: { art: 'zufrieden', mund: 'o' } });
      noten.forEach((z, i) => { const s = T - aus - 0.42 - i * 0.24; z.g.position.set(dx - 0.35 - 0.1 * i, 1.75 + 0.7 * s, 6.4); z.zeige({ sichtbar: s > 0 && s < 0.9, gross: 0.9, dreh: 0.3 * Math.sin(s * 9 + i) }, cam, T); }); }
    tuer.auf(0);
  };
  // 12b die Tuer stoesst gegen das Blech, der Geiger schiebt sich heraus und haelt den Kasten vor sich
  const s12b = (t, T) => {
    const st = T - tTuer, u = 0.37 * klemm(st / 0.09) + 0.05 * Math.max(0, -stoss(T, tTuer + 0.09, 0.5, 4)); wagen(T, KX, { roll: 0.035 * stoss(T, tTuer + 0.09, 0.8, 3) }); fahrer.zeige({ sichtbar: false }, cam, T); tuer.auf(st > 0 ? u : 0); const tw = w('walks');
    cam.stelle([[0, [6.5, 1.8, 4.3], [6.1, 1.95, 9.6], 48], [tTuer - K1 + 0.1, [6.55, 1.8, 4.7], [6.1, 1.85, 9.6], 47], [tw - K1 + 0.1, [6.75, 1.7, 5.3], [6.4, 1.6, 9.4], 45], [w('violin') - K1, [6.95, 1.5, 6.15], [6.78, 1.5, 9.2], 42, 'sanft'], [tCase - K1 - 0.05, [6.95, 1.46, 6.2], [6.78, 1.46, 9.2], 42], [tCase - K1 + 0.2, [6.93, 1.4, 6.65], [6.76, 1.36, 9.2], 42, 'sanft'], [K2 - K1, [6.93, 1.4, 6.75], [6.76, 1.36, 9.2], 42]], t, { schlag: 1.1 * stoss(T, tTuer + 0.09, 0.4, 9) });
    if (st > 0.1) { const p = pos(T, weg), steht = weich(tw + 0.2, tw + 0.4, T), runter = weich(tCase - 0.12, tCase + 0.12, T); B.stell(G, p, { ...Gb, haltung: steht > 0.5 ? 'steht' : 'schleicht', richtung: misch(0.75, 0, steht) * -1, koerper: misch(-0.9, 0, steht), blick: [0, 0], haelt: { r: { was: 'geigenkasten', winkel: 0 } }, hand: { r: { ziel: [misch(0.02, 0.0, runter) + 0.3 * Math.sin(runter * 3.14), misch(1.96, 0.98, runter)], vor: runter > 0.5 }, l: runter > 0.4 ? { ziel: [-0.3, 0.94], vor: true } : { ziel: [-0.32, 1.96], vor: false } }, blinzeln: false }); }
  };
  // 13a zum Vorderrad: Kamera auf der Strassenseite, links der Geiger, rechts Dale an seiner Tuer, beide Gesichter frei
  const s13a = (t, T) => {
    wagen(T); fahrer.zeige({ sichtbar: false }, cam, T); tuer.auf(0.3); const an2 = tKnie - 0.1, knie = weich(an2, an2 + 0.22, T), p = pos(T, [[K2 - 0.1, 6.95, 7.0], [K2 + 0.4, 6.75, 6.5], [an2, 6.18, 6.42]]);
    cam.stelle([[0, [6.5, 1.3, 2.3], [6.0, 1.25, 7.0], 50], [tKnie - K2 - 0.1, [5.9, 1.2, 2.3], [5.5, 1.05, 7.0], 49], [K3 - K2, [5.85, 1.15, 2.4], [5.48, 1.0, 7.0], 48]], t);
    B.stell(G, p, { ...Gb, haltung: knie > 0.5 ? 'kniet' : 'geht', nach: knie > 0.5 ? undefined : Math.PI * 0.68, richtung: knie > 0.5 ? 0.35 : undefined, laufphase: gang(1.35 * (T - K2)), haelt: knie > 0.7 ? null : { l: 'geigenkasten' } });
    kasten.visible = knie > 0.7; kasten.position.set(6.15, 0.15, 5.9); kasten.rotation.set(0, Math.PI, 0); kasten.stelle({ offen: 0 });
    const tm = tKnie + 0.12, um = klemm((T - tm) / 0.36), wirft = klemm((T - tm + 0.14) / 0.14); B.stell(D, [4.88, 0.14, 6.7], { haltung: 'steht', arme: { r: 'schirm' }, haelt: { r: 'regenschirm' }, hand: T > tm - 0.35 ? { l: [misch(-0.3, -0.62, wirft), misch(0.95, 1.2, wirft)] } : undefined, gesicht: 'dreist', richtung: 0.3, schaut: G.g });
    muenze.g.position.set(misch(5.45, 6.15, um), misch(1.3, 0.28, um) + 0.75 * Math.sin(um * 3.14), misch(6.5, 5.85, um)); muenze.zeige({ sichtbar: um > 0 && T < tm + 0.8, gross: 1.5 }, cam, T);
  };
  // 13b die Verschluesse: von vorn, Gesicht ueber dem Kasten
  const s13b = (t, T) => {
    wagen(T); fahrer.zeige({ sichtbar: false }, cam, T); kasten.visible = true; kasten.position.set(6.35, 0.64, 5.95); kasten.rotation.set(-0.25, Math.PI, 0); kasten.scale.setScalar(1.15); const k1 = klemm((T - K3 - 0.16) / 0.05), k2 = klemm((T - tAuf + 0.1) / 0.05), auf = weich(tAuf - 0.06, tAuf + 0.2, T); kasten.stelle({ offen: 0.25 * auf, klick1: k1, klick2: k2 }); kasten.inhalt.visible = false;
    cam.stelle([[0, [6.45, 1.0, 3.85], [6.35, 0.88, 6.2], 43], [K4 - K3, [6.4, 0.97, 4.0], [6.35, 0.88, 6.2], 42]], t, { schlag: 0.5 * stoss(T, K3 + 0.16, 0.25, 10) + 0.5 * stoss(T, tAuf - 0.1, 0.25, 10) });
    B.stell(G, [6.35, 0.14, 6.4], { ...Gb, haltung: 'kniet', richtung: 0, blick: [0, 0.8], kopfneig: 0.05, hand: { r: { ziel: kasten.localToWorld(new V(0.27, 0.04 + 0.07 * k2, 0.13)), form: 'finger', vor: true }, l: { ziel: kasten.localToWorld(new V(-0.24, 0.04 + 0.07 * k1, 0.2)), form: 'finger', vor: true } } });
  };
  // 13c Blick aus dem Kasten
  const s13c = (t, T) => {
    a.g.visible = false; wagen(T); fahrer.zeige({ sichtbar: false }, cam, T); const u = rasch(0, 0.34, t); deckel.visible = true; deckel.position.set(6.2, 0.34, 5.86); deckel.rotation.set(1.45 - 2.5 * u, 0, 0);
    cam.stelle([[0, [6.2, 0.22, 6.0], [6.2, 1.5, 6.62], 62], [K5 - K4, [6.2, 0.26, 6.0], [6.2, 1.5, 6.62], 58]], t);
    const fw = new V(0, 0, -1).applyQuaternion(cam.quaternion), up = new V(0, 1, 0).applyQuaternion(cam.quaternion), po = cam.position.clone().addScaledVector(fw, 1.28 - 0.12 * u).addScaledVector(up, -1.33); B.stell(G, po.toArray(), { ...Gb, haltung: 'steht', kippt: 1, tiefe: 0, bodenschatten: false, gesicht: 'gleichgueltig', blinzeln: false, arme: 'haengt', schatten: false }); linse.g.visible = true;
  };
  // 14a die Kralle im Samt: der Kasten steht hochkant im Bild, Hals nach unten
  const s14a = (t, T) => {
    wagen(T); fahrer.zeige({ sichtbar: false }, cam, T); kasten.visible = true; kasten.position.set(6.2, 0.15, 6.0); kasten.rotation.set(0, Math.PI / 2, 0); kasten.stelle({ offen: 1.15 }); const heb = weich(tClaw - 0.3, K6 + 0.02, T), I = kasten.inhalt; I.scale.setScalar(0.56); I.position.set(-0.09 + 0.06 * heb, 0.07 + 0.34 * heb, 0); I.rotation.set(-Math.PI / 2, 0, 2.52 + 0.18 * heb + 0.03 * stoss(T, w('steel'), 0.4, 6));
    cam.stelle([[0, [6.14, 1.5, 5.62], [6.14, 0.18, 5.98], 46], [w('just') - K5, [6.15, 1.2, 5.76], [6.15, 0.18, 6.0], 46, 'raus'], [w('steel') - K5, [6.15, 1.16, 5.78], [6.15, 0.18, 6.0], 46], [K6 - K5, [6.17, 1.3, 5.72], [6.17, 0.3, 6.02], 46]], t); cam.up.set(0, 1, 0);
    const gr = weich(w('steel') - 0.2, w('steel') + 0.06, T), H = (s) => kasten.localToWorld(new V(-0.08 + 0.06 * heb, 0.1 + 0.34 * heb, -s * misch(0.55, 0.13, gr)));
    if (gr > 0.01) B.an(ich); ich.zeige({ l: { ziel: H(-1), von: [-0.8, -1.35] }, r: { ziel: H(1), von: [0.8, -1.35] } }, cam, T); samtlicht.intensity = 1.1; samtlicht.position.set(6.9, 1.2, 6.6);
  };
  // 14b die Kralle am Rad: Gesicht links, Rad rechts; beim Schloss beugt sich Dale dazu
  const s14b = (t, T) => {
    const u = T < tLock - 0.02 ? 0.45 * rasch(K6 + 0.05, tLock - 0.02, T) : T < tTire - 0.06 ? misch(0.45, 0.74, rasch(tLock - 0.02, tLock + 0.18, T)) : misch(0.74, 1, klemm((T - tTire + 0.06) / 0.1)), kn = stoss(T, tTire + 0.04, 0.35, 10); wagen(T, KX, { federn: -0.01 * kn }); fahrer.zeige({ sichtbar: false }, cam, T); kr.g.visible = true; kr.zeige(u, { zittern: 0 }, T); samtlicht.intensity = 4.5; samtlicht.position.set(6.1, 1.5, 5.2);
    const [rx, ry, rz] = RAD, lauscht = T > tLock + 0.12 && T < tTire - 0.06, tD = tTire - 0.2, da = rasch(tD, tD + 0.2, T);
    cam.stelle([[0, [rx + 0.62, 1.0, rz - 3.0], [rx + 0.38, 0.88, rz - 0.3], 44], [tLock - K6, [rx + 0.52, 0.96, rz - 2.75], [rx + 0.34, 0.84, rz - 0.3], 44], [tD - K6, [rx + 0.5, 0.95, rz - 2.7], [rx + 0.32, 0.84, rz - 0.3], 44], [tD - K6 + 0.22, [rx + 0.1, 1.05, rz - 4.1], [rx + 0.04, 0.88, rz - 0.3], 48, 'sanft'], [ende - K6, [rx + 0.06, 1.05, rz - 3.85], [rx + 0.02, 0.9, rz - 0.3], 47]], T - K6, { schlag: 0.7 * stoss(T, tLock, 0.25, 10) + 1.2 * kn });
    B.stell(G, [rx + 0.66, 0.14, rz - 0.5], { ...Gb, haltung: 'kniet', richtung: 0.45, gier: T > tTire ? 0 : 0.35, kopfneig: lauscht ? 0.3 : 0.05, gesicht: lauscht ? { art: 'gleichgueltig', augen: 'zu' } : T > tTire + 0.1 ? { art: 'gleichgueltig', mund: 'laecheln' } : 'gleichgueltig', blick: [0.7, 0.8], hand: { r: { ziel: new V(rx + (lauscht ? 0.02 : 0.14), ry + (lauscht ? 0.02 : 0.1), rz - 0.34), vor: true, winkel: lauscht ? 0.4 * Math.sin(T * 14) : 0 }, l: { ziel: new V(rx + 0.32, ry - 0.12, rz - 0.36), vor: true } } });
    if (da > 0) B.stell(D, [misch(rx - 1.7, rx - 0.6, da), 0.14, rz - 0.46], { haltung: 'steht', neigung: -0.24 * da, gesicht: { art: 'schreck', mund: 'schrei', augen: 'weit' }, hand: { l: { ziel: [-0.34, 0.95], form: 'offen', vor: true }, r: [0.42, 1.0] }, richtung: -0.2, blick: [-0.5, 0.9], nass: 0.6, stoss: 0.12 * stoss(T, tTire, 0.5, 5) });
  };
  const L = [[S.ab, s12a], [K1, s12b], [K2, s13a], [K3, s13b], [K4, s13c], [K5, s14a], [K6, s14b]];
  return { scene: o.scene, look: nn.look, cam, zeige(T) {
    B.leer(); samtlicht.intensity = 0; kasten.scale.setScalar(1); deckel.visible = false; linse.g.visible = false; kr.g.visible = false; tuer.auf(0); P.buehne.schild.rotation.z = 0.05 * stoss(T, tTuer + 0.09, 1.2, 3); einstellung(L, T); B.figuren(cam, T); if (linse.g.visible) linse.zeige(T, cam);
    nn.licht(cam); o.zeige(T, cam);
  } };
}
