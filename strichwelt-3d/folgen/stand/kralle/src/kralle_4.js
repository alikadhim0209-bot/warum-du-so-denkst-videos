// Einstellungen 9 bis 11: Dale ruft den Abschleppwagen selbst, Rathaus, Blumenbeet
import { THREE, V, Kamera, stoss, zitter, stadt, vorstadt, hauslichter, buero, liste, holzstempel, Ding, LOOKS, LICHT, variante, imWagen, bewegung, effekt, requisite, weich, misch, klemm, an, rasch, fall, feder, limo, Fahrzeug, schleppe, Buehne, einstellung, gang, farbschirm, posenspur, mische, redet, canvasTex, Linse, PASSANTEN, greifhand, wartewand, beetblumen, raeume } from './kralle_hilfe.js';

export const szenen = (plan) => [
  { id: 'einwinken', ab: plan.an('Soon') - 0.08, bau: einwinken },
  { id: 'rathaus', ab: plan.an('City', 2) - 0.06, bau: rathaus, rein: { art: 'blende', dauer: 0.3 } },
  { id: 'beet', ab: plan.an('argue') - 0.5, bau: beet },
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
  const TV = T9.map(([x, y, z, b, art], i) => { const f = B.neu(requisite('fernseher', { art, w: b, bild: licht })); f.position.set(x, 0.03 + y, z); f.rotation.set(0, Math.PI + 0.12 * Math.sin(i * 2.3), i > 6 ? 0.06 * Math.sin(i * 4.1) : 0); return f; });
  const glut = o.licht([-3.4, 1.6, 13.6], { farbe: 0x6fb4ff, k: 22, weite: 11 }), orange = o.licht([0, 0, 0], { farbe: 0xff8a10, k: 0, weite: 12 }), ende = w('City', 2) - 0.06, tTow = w('tow'), blitz = farbschirm(o.scene, 0xfff2d0);
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab, z = misch(-5.4, 2.55, weich(S.ab - 0.7, w('himself') + 0.15, T)), hak = weich(w('truck') + 0.05, w('himself') + 0.2, T); B.leer(); TV.forEach((g) => { g.visible = true; }); P.haus.tor(1);
    a.g.position.set(-3.4, 0.03, 8.7); a.g.rotation.set(0, Math.PI / 2, 0); a.g.visible = true; a.zeige({ licht: 0 }, T); tr.g.position.set(-3.4, 0, z); tr.g.rotation.set(0, Math.PI / 2, 0); tr.g.visible = true; tr.zeige({ strecke: -z, warnlicht: true, licht: 1, hub: 0.05, ausleger: 0.3 * hak }, T);
    const w0 = T * 9; orange.position.set(-3.4 + 0.9 * Math.cos(w0), 2.7, z - 0.6 + 0.9 * Math.sin(w0)); orange.intensity = 30 * Math.max(0.1, Math.sin(w0 + 1));
    cam.stelle([[0, [-1.35, 1.6, 4.15], [-2.05, 1.62, 9.6], 46], [tTow - S.ab - 0.05, [-0.95, 1.62, 3.35], [-2.35, 1.55, 9.6], 49], [ende - S.ab + 0.16, [0.0, 6.4, -5.0], [-2.95, 1.7, 9.0], 48, 'sanft']], t);
    const q = T * 7.2, wink = Math.sin(q), an1 = klemm(1 - (T - S.ab) * 0), li = { ...LICHT.nacht, rand: '#7fc0ff' };
    B.stell(D, [-1.72, 0.03, 8.0], { haltung: 'steht', licht: li, richtung: -0.12, gesicht: 'dreist', arme: { l: 'telefoniert' }, haelt: { l: 'telefonrueck', r: { was: 'leuchtstab', gross: 1.15, winkel: 0.25 * wink } }, hand: { r: { ziel: [0.62 - 0.16 * wink, 1.32 + 0.34 * wink], vor: true } }, sprechen: T < tTow - 0.1 ? 0.35 + 0.35 * Math.sin(T * 17) : 0, schaut: T < w('calling') ? cam : undefined, gier: 0.3, stoss: 0.05 * wink });
    B.figuren(cam, T); blitz.zeige(cam, { deckung: 0.75 * (1 - weich(S.ab, S.ab + 0.14, T)), b: 1.1, h: 1.1 }); o.zeige(T, cam);
  } };
}

// 10: Rathaus
function rathaus(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = buero(R, { art: 'rathaus', stimmung: 'tag', plakette: ['CITY HALL', 'LOST & STOLEN'], tafel: liste("MISSING FROM DALE'S TRUNK", ['TV', 'WATCH', 'FUR COAT', 'CANOE', 'PIANO'], { haken: false }) }), cam = new Kamera(42), B = new Buehne(o, 'innen'), F = B.fig('beamtin'), D = B.fig('dalePelz'), X = o.teile, U = o.U;
  const K1 = w('missing', 1) - 0.42, K2 = w('small') - 0.37, tPiano = w('piano'), tTrunk = w('trunk', 2), tSmall = w('small'), ende = w('argue') - 0.5, stempel = holzstempel(U); o.gruppe.add(stempel); const y0 = o.punkte.tischmitte[1]; X.fluegel.scale.setScalar(1.25); X.auto.scale.setScalar(1.12); X.tafel.position.set(-1.22, 2.1, X.tafel.position.z + 0.03); if (X.rahmen) for (const q of [].concat(X.rahmen)) q.visible = false; for (const q of o.gruppe.children) if (Math.abs(q.position.x + 0.98) < 0.01 && q.position.y === 0) q.visible = false; const akte = effekt.stempel({ art: 'bild', text: 'CASE CLOSED', t0: ende - 0.2, x: 540, y: 1610, w: 900 }); o.scene.add(akte.g); if (X.stapel) X.stapel.visible = true;
  const zettel = B.neu(new Ding({ was: 'fernbedienung' }, { licht: 'innen' })), griff = [greifhand(o.gruppe, 0.021), greifhand(o.gruppe, 0.021)], wand = wartewand(); wand.position.set(0.79, 1.55, 4.7); o.scene.add(wand); const W1 = B.fig(PASSANTEN[4]), W2 = B.fig('oma'), warte = o.licht ? o.licht([0.4, 2.2, 1.8], { farbe: 0xfff0d8, k: 5, weite: 5 }) : null;
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab; B.leer(); let teil = 0;
    const druck = T > tPiano - 0.25 && T < tTrunk + 0.3 ? 0.5 + 0.5 * Math.sin((T - tPiano) * 13) : 0, schieb = weich(S.ab + 0.1, w('calls') + 0.05, T), greif = weich(K1 + 0.2, w('grand') + 0.05, T);
    X.auto.position.set(misch(-0.12, 0.1, schieb), y0, misch(0.95, 1.24, schieb)); X.auto.rotation.y = 0.2; const fl = X.fluegel, heck = new V(-0.19, 0.17, 0).applyAxisAngle(new V(0, 1, 0), 0.2).add(X.auto.position); fl.position.set(-0.36, y0, 1.12).lerp(heck.clone().add(new V(-0.03 + 0.025 * druck, 0.0 + 0.02 * (1 - druck), 0)), greif); fl.position.y += 0.12 * Math.sin(greif * 3.14); fl.rotation.set(0, 0.2, -0.35 * greif + 0.12 * druck * greif);
    X.auto.rotation.z = -0.03 * druck; const st = T > K2 ? klemm((T - (ende - 0.3)) / 0.3) : 0; stempel.userData.setze(st); stempel.scale.setScalar(0.25); stempel.position.set(0.2, y0 + stempel.position.y * 0.25, 1.42);
    if (T < K1) { cam.stelle([[0, [0.2, 1.75, 5.4], [-0.55, 1.62, 0], 46], [K1 - S.ab, [0.25, 1.7, 4.5], [-0.42, 1.52, 0], 45]], t); teil = 0; }
    else if (T < K2) { const q = T - K1; cam.stelle([[0, [-0.35, 1.42, 2.55], [-0.06, 1.02, 0.6], 44], [tPiano - K1 + 0.1, [-0.2, 1.36, 2.2], [-0.04, 1.08, 0.5], 42], [w('From') - K1 + 0.1, [-0.02, 1.34, 2.02], [0, 1.16, 0.1], 41], [K2 - K1, [0.02, 1.34, 1.66], [0.0, 1.17, 0.1], 41, 'sanft']], q); teil = 1; }
    else { const q = T - K2; cam.stelle([[0, [0.1, 1.5, 0.9], [0.3, 1.36, 3.0], 46], [tSmall - K2, [0.12, 1.5, 1.05], [0.3, 1.38, 3.0], 42], [ende - K2, [0.12, 1.49, 1.12], [0.2, 1.4, 3.0], 42]], q, { schlag: 1.6 * stoss(T, ende - 0.18, 0.3, 12) }); teil = 2; }
    const re = redet(plan, T, 32.6, 34.95), hand = { r: { ziel: X.auto.position.clone().add(new V(0.12, 0.12, 0.02)), vor: true }, l: { ziel: fl.position.clone().add(new V(-0.05, 0.08, 0.03)), vor: true } };
    B.stell(F, o.punkte.sitz.map((v, i) => (i === 1 ? 0 : v)), { haltung: 'sitzt', gesicht: { art: 'streng', augen: 'halb' }, sprechen: T > K1 ? re : 0, hand: T > K1 - 0.5 ? hand : { r: hand.r, l: { ziel: [-0.3, 0.95], vor: true } }, blick: T > w('From') ? [0, 0] : [-0.15, 0.7], nick: T > w('From') ? 0 : 0.08, kopfneig: 0.05 * weich(w('From'), tTrunk, T), blinzeln: T < tTrunk });
    griff.forEach((h) => { h.g.visible = teil === 1; }); if (teil === 1) { const e = new THREE.Euler(fl.rotation.x, fl.rotation.y, fl.rotation.z), p = (x, y, z) => new V(x, y, z).applyEuler(e).add(fl.position); griff[0].zeige(new V(-0.36, 1.14, 0.3), p(-0.17, 0.15, 0.05)); griff[1].zeige(new V(0.44, 1.12, 0.42), X.auto.position.clone().add(new V(0.2, 0.17, 0.06))); }
    wand.visible = teil === 2; for (const [f, x, z, g] of [[W1, 1.12, 4.35, 'muede'], [W2, 0.82, 3.9, 'streng']]) { if (teil === 2) B.stell(f, [x, 0, z], { haltung: 'steht', gesicht: g, richtung: x > 0.3 ? -0.2 : 0.2, arme: 'verschraenkt', blick: [x > 0.3 ? 0.5 : -0.5, 0.1] }); else f.g.visible = false; }
    const klein = weich(tSmall - 0.16, tSmall + 0.04, T); B.stell(D, teil === 0 ? [0.62, 0, 2.75] : [0.35, 0, 3.0], teil === 2 ? { haltung: 'steht', gesicht: klein > 0.5 ? 'dreist' : { art: 'unschuld' }, sprechen: redet(plan, T, 35.05, 36.0), arme: { r: klein > 0.3 ? 'kleinzeigen' : 'haengt', l: 'haengt' }, blick: klein > 0.6 ? [0.5, 0.35] : [0, 0], kopfneig: 0.1 * klein } : { haltung: 'steht', hinten: true, richtung: -0.25 }); D.g.visible = teil === 2;
    B.figuren(cam, T); akte.zeige(T, cam); if (T < ende - 0.21) akte.g.visible = false; else akte.g.visible = true; o.zeige(T, cam, { modell: 1, klapp: 0 });
  } };
}

// 11: Limousine im Blumenbeet, der Abschleppfahrer erkennt das Kennzeichen und setzt zurueck
function beet(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = stadt(R, { stimmung: 'sonnenuntergang' }), P = o.punkte, cam = new Kamera(48), B = new Buehne(o, 'abend'), a = B.neu(limo()), tr = B.neu(new Fahrzeug('abschlepp', { text: 'CITY TOWING' })), fahrer = imWagen(tr, LOOKS.abschlepper, 'fahrer', { licht: 'tag' }), D = B.fig('dalePelz');
  const stau = [['kombi', -8.2, 0x3f7fd0], ['lieferwagen', -15.2, 0xf4f0e8], ['kombi', -22.5, 0x35a070]].map(([n, dx, farbe]) => { const f = B.neu(new Fahrzeug(n, { grob: true, farbe })); f.dx = dx; return f; });
  // Foto am Armaturenbrett
  const foto = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), new THREE.MeshBasicMaterial({ map: canvasTex(620, 500, (c, W, H) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, W, H); c.fillStyle = '#8fd0ff'; c.fillRect(24, 24, W - 48, 290); c.fillStyle = '#6a6f80'; c.fillRect(24, 250, W - 48, 64); c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#1a1420'; c.fillStyle = '#ee1428'; c.beginPath(); [[80, 262], [86, 200], [200, 186], [262, 128], [400, 128], [470, 186], [548, 204], [552, 262]].forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#cfeaff'; c.beginPath(); [[230, 186], [276, 142], [392, 142], [440, 186]].forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill(); c.stroke(); for (const x of [165, 465]) { c.fillStyle = '#23202c'; c.beginPath(); c.arc(x, 264, 36, 0, 7); c.fill(); c.fillStyle = '#d8dce6'; c.beginPath(); c.arc(x, 264, 15, 0, 7); c.fill(); }
    c.fillStyle = '#d0141e'; c.font = '900 118px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DO NOT TOW', W / 2, 412, W - 50); c.strokeRect(6, 6, W - 12, H - 12); }), side: THREE.DoubleSide }));
  beetblumen(o, 51.75, 52.75, 6.5, 8.25, 0.62, 58); beetblumen(o, 47.7, 52.7, 6.42, 6.62, 0.62, 26);
  let schild; { const s = (schild = new THREE.Group()), t = canvasTex(900, 520, (c, W, H) => { c.fillStyle = '#1f7a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.strokeRect(24, 24, W - 48, H - 48); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 176px "Libre Franklin"'; c.fillText('KEEP OFF', W / 2, 178, 800); c.fillText('FLOWERS', W / 2, 356, 800); }), pf = new THREE.MeshStandardMaterial({ color: 0xe8e4da }); const T1 = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.45, 0.03), [0, 0, 0, 0, 1, 1].map((k) => (k ? new THREE.MeshBasicMaterial({ map: t }) : pf))); T1.position.y = 0.5; const st = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.03), pf); st.position.set(0, 0.2, -0.04); s.add(T1, st); s.scale.setScalar(0.86); s.position.set(52.1, 0.92, 7.76); s.rotation.set(0, Math.PI / 2, 0.34); o.scene.add(s); }
  tr.g.add(foto); const kabine = o.licht([0, 0, 0], { farbe: 0xffe2c0, k: 0, weite: 3.2 }), ende = w('Then', 4) - 0.06, K1 = w('argue') + 0.3, K2 = w('so', 5) + 0.02, tropf = effekt.linsenregen({ n: 0, erster: { t: 0.02, x: 560, y: 800, r: 210 } }); o.scene.add(tropf.g);
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab; B.leer(); a.g.visible = tr.g.visible = true; const bx = 49.3, bz = 7.35; a.g.position.set(bx, 0.5, bz); a.g.rotation.set(0, 0, 0); a.zeige({ licht: 0 }, T);
    const vor = weich(S.ab - 0.8, K1 + 0.05, T), ruck = Math.max(0, T - (K2 - 0.25)), tz = T < K2 ? 5.9 : 4.2, tx = bx - misch(15.5, 6.3, vor) - 2.6 * ruck * ruck, hup = Math.abs(Math.sin(T * 21)) > 0.6; schild.visible = T < K1; tr.g.position.set(tx, 0, tz); tr.g.rotation.set(0, 0, 0); tr.zeige({ strecke: tx, warnlicht: true, licht: 1, nick: 0.03 * stoss(T, K1, 0.5, 3) }, T);
    stau.forEach((f, i) => { f.g.visible = T < K1 || T > K2; f.g.position.set(bx - 10 + (f.dx + 8.2) * 0.9 + 0.4 * i, 0, 1.6 - 0.2 * i); f.g.rotation.set(0, 0, 0); f.zeige({ licht: hup ? 2 : 1, federn: 0.02 * Math.sin(T * 19 + i * 2) }, T); });
    if (T < K1) cam.stelle([[0, [bx + 6.0, 1.75, bz + 0.35], [bx - 1, 1.86, bz - 0.1], 45], [K1 - S.ab, [bx + 5.35, 1.8, bz + 0.35], [bx - 1, 1.94, bz - 0.12], 43]], t);
    else if (T < K2) cam.stelle([[0, [tx + 4.75, 1.8, tz - 0.1], [tx + 0.8, 1.52, tz - 0.06], 41], [K2 - K1, [tx + 4.3, 1.78, tz - 0.1], [tx + 0.8, 1.55, tz - 0.08], 40]], T - K1, { wackeln: 0.01 });
    else cam.stelle([[0, [bx + 4.4, 2.0, bz + 0.9], [bx - 0.3, 2.35, bz - 0.35], 46], [w('stops') - K2 + 0.1, [bx + 3.6, 2.1, bz + 0.8], [bx - 0.5, 2.42, bz - 0.5], 46, 'linear'], [ende - K2 - 0.12, [bx + 3.4, 2.1, bz + 0.45], [bx + 1.0, 8.4, bz - 3.4], 54, 'rein'], [ende - K2, [bx + 3.4, 2.1, bz + 0.45], [bx + 1.0, 8.9, bz - 3.4], 54, 'linear']], T - K2);
    kabine.position.set(tx + 2.1, 2.1, tz - 0.2); kabine.intensity = T >= K1 && T < K2 ? 1.2 : 0; foto.scale.setScalar(0.88); foto.position.set(1.62, 1.6, 0.25); foto.rotation.set(0, Math.PI / 2, 0); foto.visible = T >= K1 && T < K2;
    const gross = weich(K1 + 0.32, K1 + 0.42, T); fahrer.zeige({ gesicht: gross > 0.5 ? { art: 'schreck', augen: 'weit', mund: 'schrei' } : { art: 'muede', mund: 'zu' }, stoss: 0.15 * stoss(T, K1 + 0.35, 0.4, 6), schweiss: gross, lenk: 0.2 * Math.sin(T * 3), blick: gross > 0.5 ? [0, 0] : [0.5, 0.2] }, cam, T);
    const wink = Math.sin(T * 8); B.stell(D, [bx - 0.15, 0.5 + 1.46, bz - 0.1], { haltung: 'sitztboden', gesicht: 'dreist', richtung: 0, schaut: cam, hand: { r: { ziel: [0.62 + 0.13 * wink, 1.02 - 0.05 * Math.abs(wink)], form: 'offen', vor: true } }, arme: { l: 'inhueften' }, kopfneig: 0.05 * wink });
    B.figuren(cam, T); o.mische('regen', 0.9 * weich(w('stops') + 0.05, ende, T)); tropf.zeige(T - (ende - 0.16), cam); tropf.g.visible = T > ende - 0.17; o.zeige(T, cam);
  } };
}
