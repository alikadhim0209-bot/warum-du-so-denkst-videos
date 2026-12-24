// Einstellungen 8 bis 10 (KAMERAPLAN): Dale winkt den Abschleppwagen in die Einfahrt (Kran ueber die Nachbarschaft), Rathaus in einer Fahrt,
// Kreuzung im Sonnenuntergang: er steht auf dem Autodach, die Abschleppwagen fahren rueckwaerts als Kolonne davon.
import { THREE, V, Kamera, stoss, stadt, vorstadt, hauslichter, buero, liste, holzstempel, Ding, LOOKS, LICHT, imWagen, effekt, requisite, weich, misch, klemm, limo, Fahrzeug, Buehne, farbschirm, redet, canvasTex, PASSANTEN, kofferinnen, wort } from './kralle_hilfe.js';
import { fliege } from './fahrten.js';
import { welt, falschparker, krallenmeer } from './kralle_b.js';

export const szenen = (plan) => [
  { id: 'einwinken', ab: plan.an('Soon') - 0.08, bau: einwinken },
  { id: 'rathaus', ab: plan.an('City', 2) - 0.06, bau: rathaus, rein: { art: 'blende', dauer: 0.3 } },
  { id: 'kreuzung', ab: plan.an('argue') - 0.46, bau: kreuzung, rein: { art: 'reiss', dauer: 0.24 } },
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
  const w = (s, n) => plan.an(s, n), o = vorstadt(R, { stimmung: 'nacht' }), P = o.punkte, cam = new Kamera(48), B = (welt(o, 'vorstadt', [[-10, 10, 3, 17], [-12, 9, -5, 4]]), new Buehne(o, 'nacht')), a = B.neu(limo()), tr = B.neu(new Fahrzeug('abschlepp', { text: 'CITY TOWING' })), D = B.fig('dalePelz'), F = B.fig('abschlepper'), kette = hauslichter(o, 4), licht = schleppBild(); kette.visible = true;
  const T9 = [[-4.75, 0.0, 16.5, 1.15, 'roehre'], [-3.45, 0.0, 16.3, 1.25, 'roehre'], [-2.1, 0.0, 16.45, 1.1, 'roehre'], [-4.9, 0.98, 16.5, 1.0, 'roehre'], [-3.75, 1.05, 16.35, 1.05, 'roehre'], [-2.5, 0.95, 16.4, 1.15, 'roehre'], [-4.5, 1.85, 16.7, 1.1, 'flach'], [-3.2, 1.95, 16.6, 1.0, 'roehre'], [-2.05, 1.9, 16.6, 1.0, 'flach'], [-1.25, 0.0, 15.2, 0.95, 'roehre'], [-5.55, 0.0, 15.1, 1.05, 'roehre']];
  const TV = T9.map(([x, y, z, b, art], i) => { const f = B.neu(requisite('fernseher', { art, w: b, bild: licht })); f.position.set(x, 0.03 + y, z); f.rotation.set(0, Math.PI + 0.12 * Math.sin(i * 2.3), i > 6 ? 0.06 * Math.sin(i * 4.1) : 0); return f; });
  const glut = o.licht([-3.4, 1.6, 13.6], { farbe: 0x6fb4ff, k: 22, weite: 11 }), orange = o.licht([0, 0, 0], { farbe: 0xff8a10, k: 0, weite: 12 }), ende = w('City', 2) - 0.06, tTow = w('tow'), blitz = farbschirm(o.scene, 0xfff2d0);
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab, z = misch(-5.4, 2.55, weich(S.ab - 0.7, w('himself') + 0.15, T)), hak = weich(w('truck') + 0.05, w('himself') + 0.2, T); B.leer(); TV.forEach((g) => { g.visible = true; }); P.haus.tor(1);
    a.g.position.set(-3.4, 0.03, 8.7); a.g.rotation.set(0, Math.PI / 2, 0); a.g.visible = true; a.zeige({ licht: 0 }, T); tr.g.position.set(-3.4, 0, z); tr.g.rotation.set(0, Math.PI / 2, 0); tr.g.visible = true; tr.zeige({ strecke: -z, warnlicht: true, licht: 1, hub: 0.05, ausleger: 0.3 * hak }, T);
    const w0 = T * 9; orange.position.set(-3.4 + 0.9 * Math.cos(w0), 2.7, z - 0.6 + 0.9 * Math.sin(w0)); orange.intensity = 30 * Math.max(0.1, Math.sin(w0 + 1));
    fliege(cam, [[S.ab - 0.05, [2.6, 2.3, 1.2], [-3.3, 1.45, 10.4], 50], [tTow - 0.1, [3.4, 3.2, -0.8], [-3.6, 1.45, 10.8], 51], [w('truck') + 0.1, [4.8, 6.0, -5.2], [-4.2, 1.5, 11.4], 52], [ende + 0.2, [6.2, 9.8, -9.4], [-5.2, 1.6, 12.4], 53]], T);
    const q = T * 7.2, wink = Math.sin(q), an1 = klemm(1 - (T - S.ab) * 0), li = { ...LICHT.nacht, rand: '#7fc0ff' };
    B.stell(D, [-1.72, 0.03, 8.0], { haltung: 'steht', licht: li, richtung: -0.12, gesicht: 'dreist', arme: { l: 'telefoniert' }, haelt: { l: 'telefonrueck', r: { was: 'leuchtstab', gross: 1.15, winkel: 0.25 * wink } }, hand: { r: { ziel: [0.62 - 0.16 * wink, 1.32 + 0.34 * wink], vor: true } }, sprechen: T < tTow - 0.1 ? 0.35 + 0.35 * Math.sin(T * 17) : 0, schaut: T < w('calling') ? cam : undefined, gier: 0.3, stoss: 0.05 * wink });
    B.figuren(cam, T); blitz.zeige(cam, { deckung: 0.75 * (1 - weich(S.ab, S.ab + 0.14, T)), b: 1.1, h: 1.1 }); o.zeige(T, cam);
  } };
}

// 10: Rathaus
function rathaus(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = buero(R, { art: 'rathaus', stimmung: 'tag', plakette: ['CITY HALL', 'LOST & STOLEN'], tafel: liste("MISSING FROM DALE'S TRUNK", ['TV', 'WATCH', 'FUR COAT', 'CANOE', 'PIANO'], { haken: false }) }), cam = new Kamera(42), B = new Buehne(o, 'innen'), F = B.fig('beamtin'), D = B.fig('dalePelz'), X = o.teile, U = o.U;
  const K1 = w('missing', 1) - 0.42, K2 = w('small') - 0.37, tPiano = w('piano'), tTrunk = w('trunk', 2), tSmall = w('small'), ende = w('argue') - 0.5, stempel = holzstempel(U); o.gruppe.add(stempel); const y0 = o.punkte.tischmitte[1]; X.fluegel.scale.setScalar(1.25); X.auto.scale.setScalar(1.12); X.tafel.position.set(-1.22, 2.1, X.tafel.position.z + 0.03); if (X.rahmen) for (const q of [].concat(X.rahmen)) q.visible = false; for (const q of o.gruppe.children) if (Math.abs(q.position.x + 0.98) < 0.01 && q.position.y === 0) q.visible = false; const akte = effekt.stempel({ art: 'bild', text: 'CASE CLOSED', t0: ende - 0.2, x: 540, y: 1610, w: 900 }); o.scene.add(akte.g); if (X.stapel) X.stapel.visible = true;
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer();
    const druck = T > tPiano - 0.25 && T < tTrunk + 0.3 ? 0.5 + 0.5 * Math.sin((T - tPiano) * 13) : 0, schieb = weich(S.ab + 0.1, w('calls') + 0.05, T), greif = weich(K1 + 0.2, w('grand') + 0.05, T);
    X.auto.position.set(misch(-0.12, 0.1, schieb), y0, misch(0.95, 1.24, schieb)); X.auto.rotation.y = 0.2; const fl = X.fluegel, heck = new V(-0.19, 0.17, 0).applyAxisAngle(new V(0, 1, 0), 0.2).add(X.auto.position); fl.position.set(-0.36, y0, 1.12).lerp(heck.clone().add(new V(-0.03 + 0.025 * druck, 0.0 + 0.02 * (1 - druck), 0)), greif); fl.position.y += 0.12 * Math.sin(greif * 3.14); fl.rotation.set(0, 0.2, -0.35 * greif + 0.12 * druck * greif);
    X.auto.rotation.z = -0.03 * druck; const st = T > K2 ? klemm((T - (ende - 0.3)) / 0.3) : 0; stempel.userData.setze(st); stempel.scale.setScalar(0.25); stempel.position.set(0.2, y0 + stempel.position.y * 0.25, 1.42);
    fliege(cam, [[S.ab - 0.1, [-0.9, 2.15, 7.2], [0.42, 1.3, 0.6], 48], [w('calls') + 0.1, [-0.7, 1.95, 6.2], [0.4, 1.28, 0.7], 47], [tPiano, [-0.35, 1.62, 4.35], [0.06, 1.2, 0.7], 46], [tTrunk, [-0.45, 1.6, 4.2], [0.2, 1.2, 0.8], 46], [tSmall - 0.05, [-1.55, 1.62, 4.3], [0.86, 1.28, 1.7], 46], [ende + 0.1, [-1.75, 1.6, 4.35], [0.84, 1.26, 1.7], 45]], T, { schlag: 1.2 * stoss(T, ende - 0.18, 0.3, 12) });
    const re = redet(plan, T, 32.6, 34.95), hand = { r: { ziel: X.auto.position.clone().add(new V(0.12, 0.12, 0.02)), vor: true }, l: { ziel: fl.position.clone().add(new V(-0.05, 0.08, 0.03)), vor: true } };
    B.stell(F, o.punkte.sitz.map((v, i) => (i === 1 ? 0 : v)), { haltung: 'sitzt', gesicht: { art: 'streng', augen: T > tSmall ? 'zu' : 'halb' }, sprechen: T > K1 ? re : 0, hand: T > K1 - 0.5 ? hand : { r: hand.r, l: { ziel: [-0.3, 0.95], vor: true } }, blick: T > w('From') ? [0.6, 0] : [-0.15, 0.7], gier: 0.35 * weich(w('From') - 0.2, tTrunk, T), nick: T > w('From') ? 0 : 0.08, blinzeln: T < tTrunk });
    const klein = weich(tSmall - 0.16, tSmall + 0.04, T); B.stell(D, [1.12, 0, 1.95], { haltung: 'steht', richtung: misch(2.5, 1.95, weich(tTrunk + 0.3, tSmall - 0.1, T)), gesicht: klein > 0.5 ? 'dreist' : { art: 'unschuld' }, sprechen: redet(plan, T, 35.05, 36.0), arme: { r: klein > 0.3 ? 'kleinzeigen' : 'haengt', l: 'haengt' }, blick: klein > 0.6 ? [0.5, 0.35] : [-0.4, 0.2], kopfneig: 0.1 * klein });
    B.figuren(cam, T); akte.zeige(T, cam); if (T < ende - 0.21) akte.g.visible = false; else akte.g.visible = true; o.zeige(T, cam, { modell: 1, klapp: 0 });
  } };
}

// 10: mitten auf der Kreuzung
const nichtSchleppen = () => canvasTex(620, 500, (c, W, H) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, W, H); c.fillStyle = '#8fd0ff'; c.fillRect(24, 24, W - 48, 290); c.fillStyle = '#6a6f80'; c.fillRect(24, 250, W - 48, 64); c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#1a1420'; c.fillStyle = '#ee1428'; c.beginPath(); [[80, 262], [86, 200], [200, 186], [262, 128], [400, 128], [470, 186], [548, 204], [552, 262]].forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#cfeaff'; c.beginPath(); [[230, 186], [276, 142], [392, 142], [440, 186]].forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill(); c.stroke(); for (const x of [165, 465]) { c.fillStyle = '#23202c'; c.beginPath(); c.arc(x, 264, 36, 0, 7); c.fill(); c.fillStyle = '#d8dce6'; c.beginPath(); c.arc(x, 264, 15, 0, 7); c.fill(); } c.fillStyle = '#d0141e'; c.font = '900 118px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DO NOT TOW', W / 2, 412, W - 50); c.strokeRect(6, 6, W - 12, H - 12); });
function kreuzung(R, plan, S) {
  const w = (s, t0 = 36) => wort(plan, s, t0), o = stadt(R, { stimmung: 'sonnenuntergang' }), cam = new Kamera(48), B = new Buehne(o, 'abend'); welt(o, 'stadt', [[30, 50, -7, 7]]);
  const a = B.neu(limo({ kofferLeer: true })), ki = kofferinnen(a), D = B.fig('dalePelz'), bild = new THREE.MeshBasicMaterial({ map: nichtSchleppen() }), rand = new THREE.MeshStandardMaterial({ color: 0x231a2a });
  const kolonne = [0, 1, 2, 3].map((i) => { const f = B.neu(new Fahrzeug('abschlepp', { text: 'CITY TOWING' })), t = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.75, 2.17), [bild, rand, rand, rand, rand, rand]); t.position.set(1.0, 3.55, 0); f.g.add(t); f.fahrer = i < 2 ? imWagen(f, LOOKS.abschlepper, 'fahrer', { licht: 'tag' }) : null; f.i = i; return f; });
  falschparker(o, [[37.4, -8.6, -Math.PI / 2, 'limo', 0xffc21c], [37.2, -14.4, -Math.PI / 2, 'kombi', 0x35a0d0], [43.2, 8.8, Math.PI / 2, 'gelaende', 0x35b070], [43.0, 14.6, Math.PI / 2, 'limo', 0xe04a8a], [36.8, -20.5, -Math.PI / 2, 'gelaende', 0xf4f0e8], [43.2, 20.6, Math.PI / 2, 'kombi', 0xf08020]].map(([x, z, r, art, c]) => ({ x, z, r, art, y: 0, c })));
  const leute = [[34.2, 6.8, 0], [35.2, 7.6, 1], [46.2, -6.9, 2], [33.6, -7.0, 3], [32.2, -7.6, 4], [30.8, 7.2, 5]].map(([x, z, i]) => ({ f: B.fig(PASSANTEN[(i * 5 + 1) % PASSANTEN.length], { guete: 1.1 }), x, z, i }));
  const ende = w('Then', 39) + 0.3, tLeer = w('empty'), tStopp = w('towing') - 0.05, CX = 40.2, CR = Math.PI + 0.14, tropf = effekt.linsenregen({ n: 0, erster: { t: 0.02, x: 560, y: 800, r: 210 } }); o.scene.add(tropf.g);
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); a.g.visible = true; a.g.position.set(CX, 0, 0.2); a.g.rotation.set(0, CR, 0); a.zeige({ licht: 1, kofferraum: 1, federn: 0.012 * Math.sin(T * 8) }, T); ki.an(1.3);
    fliege(cam, [[S.ab - 0.1, [47.9, 2.7, 2.9], [38.6, 1.75, -0.2], 48], [tLeer, [48.6, 3.6, 1.2], [37.6, 1.7, 0.0], 49], [w('towing'), [49.4, 6.4, -1.8], [34, 1.5, 0.4], 51], [ende, [48.4, 11.6, -4.4], [16, 1.0, 2.2], 53]], T);
    const weg = Math.max(0, T - tStopp), rueck = Math.min(26, 3.4 * weg * weg);
    for (const f of kolonne) { const vor = 1.6 * (1 - weich(S.ab - 0.6, S.ab + 0.55, T)), r = Math.max(0, rueck - 0.35 * f.i * Math.min(1, weg * 2)) , x = 32.4 - 8.2 * f.i - vor - r * (1 + 0.12 * f.i); f.g.visible = true; f.g.position.set(x, 0, 0.1 + 0.5 * Math.sin(f.i * 2.1)); f.g.rotation.set(0, 0.02 * Math.sin(T * 3 + f.i) * Math.min(1, weg), 0); f.zeige({ strecke: x, warnlicht: true, licht: 1, nick: 0.02 * stoss(T, S.ab + 0.55, 0.5, 4) - 0.02 * stoss(T, tStopp + 0.1, 0.5, 4) }, T); f.fahrer?.zeige({ gesicht: { art: 'schreck', augen: 'weit', mund: 'schrei' }, lenk: 0.3 * Math.sin(T * 7) }, cam, T); }
    const winkt = T > tStopp - 0.1, z = Math.sin(T * 9), zeigt = weich(tLeer - 0.3, tLeer, T) * (1 - weich(tStopp - 0.2, tStopp, T));
    B.stell(D, [CX - 0.35, 1.44, 0.2], { haltung: 'breit', gesicht: 'dreist', schaut: cam, richtung: Math.PI / 2 * 0, hand: winkt ? { r: { ziel: [0.62 + 0.14 * z, 1.85 - 0.06 * Math.abs(z)], form: 'offen' }, l: [-0.36, 0.9] } : { r: { ziel: [misch(0.72, 0.46, zeigt), misch(1.42, 0.62, zeigt)], form: zeigt > 0.5 ? 'finger' : 'offen' }, l: { ziel: [-0.72, 1.42], form: 'offen' } }, kopfneig: winkt ? 0.05 * z : 0.12 * (1 - zeigt), sprechen: 0 });
    leute.forEach((q) => B.stell(q.f, [q.x, 0.14, q.z], { haltung: 'steht', arme: q.i % 2 ? 'haareraufen' : 'jubelt', gesicht: { art: 'wut', mund: 'schrei' }, nach: Math.atan2(q.z, 40 - q.x), stoss: 0.08 * Math.sin(T * 8 + q.i * 2) }));
    B.figuren(cam, T); o.mische('regen', 0.75 * weich(w('stops') - 0.1, ende, T)); tropf.zeige(T - (w('Then', 39) - 0.4), cam); tropf.g.visible = T > w('Then', 39) - 0.4; o.zeige(T, cam);
  } };
}
