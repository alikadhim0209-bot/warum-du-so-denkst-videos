// Einstellungen 9 bis 11: Dale ruft den Abschleppwagen selbst, Rathaus, Blumenbeet
import { THREE, V, Kamera, stoss, zitter, stadt, vorstadt, hauslichter, buero, liste, holzstempel, Ding, LOOKS, LICHT, variante, imWagen, bewegung, effekt, requisite, weich, misch, klemm, an, rasch, fall, feder, limo, Fahrzeug, schleppe, Buehne, einstellung, gang, farbschirm, posenspur, mische, redet, canvasTex, Linse } from './kralle_hilfe.js';

export const szenen = (plan) => [
  { id: 'einwinken', ab: plan.an('Soon') - 0.08, bau: einwinken },
  { id: 'rathaus', ab: plan.an('City', 2) - 0.06, bau: rathaus, rein: { art: 'blende', dauer: 0.3 } },
  { id: 'beet', ab: plan.an('You') - 0.08, bau: beet },
];

// Fernsehbild: der Abschleppwagen faehrt
const schleppBild = () => canvasTex(512, 288, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1b4fd0'); g.addColorStop(1, '#6fc3ff'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#4a5068'; c.fillRect(0, 214, w, 74); c.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) c.fillRect(i * 96 + 10, 250, 52, 8);
  c.lineWidth = 9; c.strokeStyle = '#1a1420'; c.lineJoin = 'round'; const K = (P, f) => { c.fillStyle = f; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fill(); c.stroke(); };
  K([[90, 150], [300, 150], [300, 205], [90, 205]], '#ffb21c'); K([[300, 96], [382, 96], [410, 146], [452, 154], [452, 205], [300, 205]], '#ffb21c'); K([[318, 110], [372, 110], [392, 146], [318, 146]], '#cfeaff'); K([[250, 150], [262, 142], [130, 62], [116, 74]], '#e0701a'); K([[330, 80], [366, 80], [366, 96], [330, 96]], '#ff5a1c');
  c.beginPath(); c.moveTo(122, 72); c.lineTo(122, 150); c.stroke(); for (const x of [150, 382]) { c.fillStyle = '#23202c'; c.beginPath(); c.arc(x, 208, 32, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#d8dce6'; c.beginPath(); c.arc(x, 208, 13, 0, 7); c.fill(); }
});

// 9: Dale winkt den Abschleppwagen mit Leuchtstaeben ein
function einwinken(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = vorstadt(R, { stimmung: 'nacht' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'nacht'), a = B.neu(limo()), tr = B.neu(new Fahrzeug('abschlepp', { text: 'CITY TOWING' })), D = B.fig('dalePelz'), F = B.fig('abschlepper'), kette = hauslichter(o, 4), licht = schleppBild(); kette.visible = true;
  const T9 = [[-4.75, 0.0, 16.5, 1.15, 'roehre'], [-3.45, 0.0, 16.3, 1.25, 'roehre'], [-2.1, 0.0, 16.45, 1.1, 'roehre'], [-4.9, 0.98, 16.5, 1.0, 'roehre'], [-3.75, 1.05, 16.35, 1.05, 'roehre'], [-2.5, 0.95, 16.4, 1.15, 'roehre'], [-4.5, 1.85, 16.7, 1.1, 'flach'], [-3.2, 1.95, 16.6, 1.0, 'roehre'], [-2.05, 1.9, 16.6, 1.0, 'flach'], [-1.25, 0.0, 15.2, 0.95, 'roehre'], [-5.55, 0.0, 15.1, 1.05, 'roehre']];
  T9.forEach(([x, y, z, b, art], i) => { const f = B.neu(requisite('fernseher', { art, w: b, bild: licht })); f.position.set(x, 0.03 + y, z); f.rotation.set(0, Math.PI + 0.12 * Math.sin(i * 2.3), i > 6 ? 0.06 * Math.sin(i * 4.1) : 0); f.dauer = true; });
  const TV = o.gruppe.children.filter((g) => g.dauer), glut = o.licht([-3.4, 1.6, 13.6], { farbe: 0x6fb4ff, k: 22, weite: 11 }), orange = o.licht([0, 0, 0], { farbe: 0xff8a10, k: 0, weite: 12 }), ende = w('City', 2) - 0.06, tTow = w('tow'), blitz = farbschirm(o.scene, 0xfff2d0);
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab, z = misch(-5.4, 2.55, weich(S.ab - 0.7, w('himself') + 0.15, T)), hak = weich(w('truck') + 0.05, w('himself') + 0.2, T); B.leer(); TV.forEach((g) => { g.visible = true; }); P.haus.tor(1);
    a.g.position.set(-3.4, 0.03, 8.7); a.g.rotation.set(0, Math.PI / 2, 0); a.g.visible = true; a.zeige({ licht: 0 }, T); tr.g.position.set(-3.4, 0, z); tr.g.rotation.set(0, Math.PI / 2, 0); tr.g.visible = true; tr.zeige({ strecke: -z, warnlicht: true, licht: 1, hub: 0.05, ausleger: 0.3 * hak }, T);
    const w0 = T * 9; orange.position.set(-3.4 + 0.9 * Math.cos(w0), 2.7, z - 0.6 + 0.9 * Math.sin(w0)); orange.intensity = 30 * Math.max(0.1, Math.sin(w0 + 1));
    cam.stelle([[0, [-1.35, 1.6, 4.15], [-2.05, 1.62, 9.6], 46], [tTow - S.ab - 0.05, [-0.95, 1.62, 3.35], [-2.35, 1.55, 9.6], 49], [ende - S.ab + 0.16, [0.4, 6.6, -5.2], [-2.55, 1.6, 9.0], 47, 'sanft']], t);
    const q = T * 7.2, wink = Math.sin(q), an1 = klemm(1 - (T - S.ab) * 0), li = { ...LICHT.nacht, rand: '#7fc0ff' };
    B.stell(D, [-1.72, 0.03, 8.0], { haltung: 'steht', licht: li, richtung: -0.12, gesicht: 'dreist', arme: { l: 'telefoniert' }, haelt: { l: 'telefonrueck', r: { was: 'leuchtstab', gross: 1.15, winkel: 0.25 * wink } }, hand: { r: { ziel: [0.62 - 0.16 * wink, 1.32 + 0.34 * wink], vor: true } }, sprechen: T < tTow - 0.1 ? 0.35 + 0.35 * Math.sin(T * 17) : 0, schaut: T < w('calling') ? cam : undefined, gier: 0.3, stoss: 0.05 * wink });
    B.figuren(cam, T); blitz.zeige(cam, { deckung: 0.75 * (1 - weich(S.ab, S.ab + 0.14, T)), b: 1.1, h: 1.1 }); o.zeige(T, cam);
  } };
}

// 10: Rathaus
function rathaus(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = buero(R, { art: 'rathaus', stimmung: 'tag', plakette: ['CITY HALL', 'LOST & STOLEN'], tafel: liste("MISSING FROM DALE'S TRUNK", ['TV', 'WATCH', 'FUR COAT', 'CANOE', 'PIANO'], { haken: false }) }), cam = new Kamera(42), B = new Buehne(o, 'innen'), F = B.fig('beamtin'), D = B.fig('dalePelz'), X = o.teile, U = o.U;
  const K1 = w('missing', 1) - 0.42, K2 = w('It', 1) - 0.1, tPiano = w('piano'), tTrunk = w('trunk', 2), tSmall = w('small'), ende = w('You') - 0.08, stempel = holzstempel(U); o.gruppe.add(stempel); const y0 = o.punkte.tischmitte[1]; X.fluegel.scale.setScalar(1.25); X.auto.scale.setScalar(1.12); if (X.stapel) X.stapel.visible = true;
  const zettel = B.neu(new Ding({ was: 'fernbedienung' }, { licht: 'innen' }));
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab; B.leer(); let teil = 0;
    const druck = T > tPiano - 0.25 && T < tTrunk + 0.3 ? 0.5 + 0.5 * Math.sin((T - tPiano) * 13) : 0, schieb = weich(S.ab + 0.1, w('calls') + 0.05, T), greif = weich(K1 + 0.2, w('grand') + 0.05, T);
    X.auto.position.set(misch(-0.12, 0.1, schieb), y0, misch(0.95, 1.24, schieb)); X.auto.rotation.y = 0.2; const fl = X.fluegel, heck = new V(-0.19, 0.17, 0).applyAxisAngle(new V(0, 1, 0), 0.2).add(X.auto.position); fl.position.set(-0.36, y0, 1.12).lerp(heck.clone().add(new V(-0.03 + 0.025 * druck, 0.0 + 0.02 * (1 - druck), 0)), greif); fl.position.y += 0.12 * Math.sin(greif * 3.14); fl.rotation.set(0, 0.2, -0.35 * greif + 0.12 * druck * greif);
    X.auto.rotation.z = -0.03 * druck; const st = T > K2 ? klemm((T - (ende - 0.3)) / 0.3) : 0; stempel.position.set(0.28, y0 + 0.02, 1.2); stempel.userData.setze?.(st);
    if (T < K1) { cam.stelle([[0, [0.55, 1.95, 4.5], [-0.22, 1.5, 0], 42], [K1 - S.ab, [0.42, 1.82, 3.75], [-0.18, 1.42, 0], 42]], t); teil = 0; }
    else if (T < K2) { const q = T - K1; cam.stelle([[0, [-0.35, 1.42, 2.55], [-0.06, 1.02, 0.6], 44], [tPiano - K1 + 0.1, [-0.2, 1.36, 2.2], [-0.04, 1.08, 0.5], 42], [w('From') - K1 + 0.1, [-0.02, 1.36, 1.98], [0, 1.28, 0.1], 40], [K2 - K1, [0.02, 1.37, 1.52], [0.0, 1.33, 0.1], 38, 'sanft']], q); teil = 1; }
    else { const q = T - K2; cam.stelle([[0, [0.1, 1.5, 0.9], [0.3, 1.36, 3.0], 46], [tSmall - K2, [0.12, 1.5, 1.05], [0.3, 1.38, 3.0], 42], [ende - K2, [0.14, 1.48, 1.3], [0.32, 1.42, 3.0], 38]], q, { schlag: 1.2 * stoss(T, ende - 0.06, 0.3, 10) }); teil = 2; }
    const re = redet(plan, T, 32.6, 34.95), hand = { r: { ziel: X.auto.position.clone().add(new V(0.12, 0.12, 0.02)), vor: true }, l: { ziel: fl.position.clone().add(new V(-0.05, 0.08, 0.03)), vor: true } };
    B.stell(F, o.punkte.sitz.map((v, i) => (i === 1 ? 0 : v)), { haltung: 'sitzt', gesicht: { art: 'streng', augen: 'halb' }, sprechen: T > K1 ? re : 0, hand: T > K1 - 0.5 ? hand : { r: hand.r, l: { ziel: [-0.3, 0.95], vor: true } }, blick: T > w('From') ? [0, 0] : [-0.15, 0.7], nick: T > w('From') ? 0 : 0.08, kopfneig: 0.05 * weich(w('From'), tTrunk, T), blinzeln: T < tTrunk });
    const klein = weich(tSmall - 0.16, tSmall + 0.04, T); B.stell(D, teil === 0 ? [0.62, 0, 2.75] : [0.35, 0, 3.0], teil === 2 ? { haltung: 'steht', gesicht: klein > 0.5 ? 'dreist' : { art: 'unschuld' }, sprechen: redet(plan, T, 35.05, 36.0), hand: { r: { ziel: [misch(0.4, 0.34, klein), misch(0.8, 1.3, klein)], form: klein > 0.4 ? 'klein' : 'faust', vor: true }, l: [-0.36, 0.72] }, blick: klein > 0.6 ? [0.5, 0.35] : [0, 0], kopfneig: 0.1 * klein } : { haltung: 'steht', hinten: true, richtung: -0.25 }); D.g.visible = teil !== 1;
    B.figuren(cam, T); o.zeige(T, cam, { modell: 1, klapp: 0 });
  } };
}

// 11: Limousine im Blumenbeet, der Abschleppfahrer haut ab
function beet(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = stadt(R, { stimmung: 'sonnenuntergang' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'abend'), M = P.beet.mitte, a = B.neu(limo()), tr = B.neu(new Fahrzeug('abschlepp', { text: 'CITY TOWING' })), fahrer = imWagen(tr, LOOKS.abschlepper, 'fahrer', { licht: 'abend' }), D = B.fig('dalePelz');
  const ende = w('Then', 4) - 0.06, K1 = w('argue') + 0.28, K2 = w('so', 5) - 0.05;
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab; B.leer(); a.g.visible = tr.g.visible = true; a.g.position.set(M.x ?? M[0], 0.5, M.z ?? M[2]); a.g.rotation.set(0, 0.0, 0); a.zeige({}, T); const bx = a.g.position.x, bz = a.g.position.z;
    cam.stelle([[0, [bx - 4.6, 1.8, bz - 5.2], [bx, 1.5, bz], 50], [ende - S.ab, [bx - 5.2, 1.9, bz - 3.0], [bx, 1.8, bz], 48]], t);
    tr.g.position.set(bx - 9, 0, 3.4); tr.zeige({ warnlicht: true }, T); fahrer.zeige({ gesicht: 'schreck' }, cam, T);
    B.stell(D, [bx + 0.1, 0.5 + 1.47, bz], { haltung: 'liegtlaessig', gesicht: 'dreist', arme: { r: 'winkt' } }); B.figuren(cam, T); o.zeige(T, cam);
  } };
}
