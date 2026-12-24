// Einstellungen 8 bis 10 (KAMERAPLAN): Dale winkt den Abschleppwagen in die Einfahrt (Kran ueber die Nachbarschaft), Rathaus in einer Fahrt,
// Kreuzung im Sonnenuntergang: er steht auf dem Autodach, die Abschleppwagen fahren rueckwaerts als Kolonne davon.
import { THREE, V, Kamera, stoss, stadt, vorstadt, hauslichter, buero, liste, holzstempel, Ding, LOOKS, LICHT, imWagen, effekt, requisite, weich, misch, klemm, limo, Fahrzeug, Buehne, redet, canvasTex, PASSANTEN, kofferinnen, wort, raeume, variante } from './kralle_hilfe.js';
import { fliege } from './fahrten.js';
import { welt, falschparker, krallenmeer } from './kralle_b.js';

// Muetze ohne Schrift (auf der Kappe war sie zu klein und blieb englisch)
const FAHRER = variante(LOOKS.abschlepper, { hut: { art: 'kappe', farbe: '#d9552a' } });
export const szenen = (plan) => [
  { id: 'einwinken', ab: plan.an('Soon') - 0.08, bau: einwinken, rein: { art: 'blende', dauer: 0.24 } },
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
  const w = (s, n) => plan.an(s, n), o = vorstadt(R, { stimmung: 'nacht' }), P = o.punkte, cam = new Kamera(48), B = (welt(o, 'vorstadt', [[-10, 10, 3, 17], [-12, 9, -5, 4]]), new Buehne(o, 'nacht')), a = B.neu(limo()), tr = B.neu(new Fahrzeug('abschlepp', { text: 'CITY TOWING' })), D = B.fig('dalePelz'), F = imWagen(tr, FAHRER, 'fahrer', { licht: 'nacht' }), kette = hauslichter(o, 4), licht = schleppBild(); kette.visible = true; raeume(o, [-1.8, 1.8, -0.01, 2.4, 4.1, 5.5]);
  const T9 = [[-4.75, 0.0, 16.5, 1.15, 'roehre'], [-3.45, 0.0, 16.3, 1.25, 'roehre'], [-2.1, 0.0, 16.45, 1.1, 'roehre'], [-4.9, 0.98, 16.5, 1.0, 'roehre'], [-3.75, 1.05, 16.35, 1.05, 'roehre'], [-2.5, 0.95, 16.4, 1.15, 'roehre'], [-4.5, 1.85, 16.7, 1.1, 'flach'], [-3.2, 1.95, 16.6, 1.0, 'roehre'], [-2.05, 1.9, 16.6, 1.0, 'flach'], [-1.25, 0.0, 15.2, 0.95, 'roehre'], [-5.55, 0.0, 15.1, 1.05, 'roehre']];
  const TV = T9.map(([x, y, z, b, art], i) => { const f = B.neu(requisite('fernseher', { art, w: b, bild: licht })); f.position.set(x, 0.03 + y, z); f.rotation.set(0, Math.PI + 0.12 * Math.sin(i * 2.3), i > 6 ? 0.06 * Math.sin(i * 4.1) : 0); return f; });
  const glut = o.licht([-3.4, 1.6, 13.6], { farbe: 0x6fb4ff, k: 22, weite: 11 }), orange = o.licht([0, 0, 0], { farbe: 0xff8a10, k: 0, weite: 12 }), ende = w('City', 2) - 0.06, tTow = w('tow');
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    const t = T - S.ab, z = misch(-5.4, 2.55, weich(S.ab - 0.9, w('truck') + 0.05, T)), hak = weich(w('truck') + 0.05, w('himself') + 0.2, T); B.leer(); TV.forEach((g) => { g.visible = true; }); P.haus.tor(1);
    a.g.position.set(-3.4, 0.03, 8.7); a.g.rotation.set(0, Math.PI / 2, 0); a.g.visible = true; a.zeige({ licht: 0 }, T); tr.g.position.set(-3.4, 0, z); tr.g.rotation.set(0, Math.PI / 2, 0); tr.g.visible = true; tr.zeige({ strecke: -z, warnlicht: true, licht: 1, hub: 0.05, ausleger: 0.3 * hak }, T);
    const w0 = T * 9; orange.position.set(-3.4 + 0.9 * Math.cos(w0), 2.7, z - 0.6 + 0.9 * Math.sin(w0)); orange.intensity = 30 * Math.max(0.1, Math.sin(w0 + 1));
    fliege(cam, [[S.ab - 0.1, [1.0, 1.95, 2.4], [-3.0, 1.7, 10.4], 51], [tTow - 0.15, [1.0, 2.3, 0.4], [-2.9, 1.7, 10.2], 51], [w('truck') + 0.1, [0.9, 3.0, -4.1], [-4.8, 1.9, 9.9], 54], [ende + 0.2, [0.9, 4.6, -8.2], [-5.0, 2.5, 9.6], 55]], T);
    const q = T * 7.2, wink = Math.sin(q), an1 = klemm(1 - (T - S.ab) * 0), li = { ...LICHT.nacht, rand: '#7fc0ff' };
    B.stell(D, [-1.72, 0.03, 8.0], { haltung: 'steht', licht: li, richtung: -0.12, gesicht: 'dreist', arme: { l: 'telefoniert' }, haelt: { l: 'telefonrueck', r: { was: 'leuchtstab', gross: 1.15, winkel: 0.25 * wink } }, hand: { r: { ziel: [0.62 - 0.16 * wink, 1.32 + 0.34 * wink], vor: true } }, sprechen: T < tTow - 0.1 ? 0.35 + 0.35 * Math.sin(T * 17) : 0, schaut: T < w('calling') ? cam : undefined, gier: 0.3, stoss: 0.05 * wink });
    F.zeige({ gesicht: { art: 'streng', augen: 'halb' }, lenk: 0.25 * Math.sin(T * 3.1) * (1 - hak), gier: -0.72, blick: [-0.6, 0] }, cam, T); // jemand faehrt den Schlepper
    B.figuren(cam, T);  o.zeige(T, cam);
  } };
}

// 10: Rathaus
const TAFEL = liste("MISSING FROM DALE'S TRUNK", ['TV', 'WATCH', 'FUR COAT', 'CANOE', 'PIANO'], { haken: false });
// Kreidestrich unter dem letzten Wort, k = 0 … 10
const tafelStrich = (c, W, H, k) => { c.fillStyle = '#24523f'; c.fillRect(0, 0, W, H); TAFEL(c, W, H); if (!(k > 0)) return; c.strokeStyle = '#ffd23a'; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 2 * k; i++) { const v = i / 20, x = W * misch(0.17, 0.62, v), y = H * (0.895 + 0.007 * Math.sin(v * 9)); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); };
function rathaus(R, plan, S) {
  const w = (s, n) => plan.an(s, n), o = buero(R, { art: 'rathaus', stimmung: 'tag', plakette: ['CITY HALL', 'LOST & STOLEN'], tafel: TAFEL }), cam = new Kamera(46), B = new Buehne(o, 'innen'), F = B.fig('beamtin'), D = B.fig('dalePelz'), X = o.teile, U = o.U;
  const K1 = w('missing', 1) - 0.42, K2 = w('small') - 0.37, tPiano = w('piano'), tTrunk = w('trunk', 2), tSmall = w('small'), ende = w('argue') - 0.5, tAkte = wort(plan, 'one', 35) - 0.24, stempel = holzstempel(U); o.gruppe.add(stempel); const y0 = o.punkte.tischmitte[1]; // der Fluegel ist gross und seine Tasten leuchten weiss, der Spielzeugwagen ist viel zu klein dafuer
  X.fluegel.visible = false; const piano = requisite('klavierfluegel', { mass: 0.38, farbe: 0x23222e }); o.gruppe.add(piano); piano.stelle({ deckel: 0.34 }); X.auto.scale.setScalar(1.45); { const h = X.auto.children[0].material, hell = h.clone(); hell.onBeforeCompile = h.onBeforeCompile; hell.customProgramCacheKey = h.customProgramCacheKey; hell.map = null; hell.color.set(0xf4a52e); X.auto.traverse((m) => { if (m.material === h) m.material = hell; }); } X.schild.position.x = -0.86; X.schild.position.z = 0.62; X.akten.visible = false; X.stift.visible = false;
  X.tafel.position.set(-1.2, 2.12, X.tafel.position.z + 0.03); { const p = X.tafel.children.find((m) => m.geometry?.type === 'PlaneGeometry'); p.material = new THREE.MeshBasicMaterial({ map: X.tafel.userData.tuch, color: 0xf2f2f2 }); }
  // Teppich vor dem Schreibtisch, damit unten nicht nur dunkler Boden steht
  { const t = canvasTex(900, 640, (c, W, H) => { c.fillStyle = '#a8323a'; c.fillRect(0, 0, W, H); for (const [r, f, d] of [[26, '#f2c45c', 16], [58, '#2d3f78', 30], [92, '#f2c45c', 8]]) { c.strokeStyle = f; c.lineWidth = d; c.strokeRect(r, r, W - 2 * r, H - 2 * r); } c.fillStyle = '#c84a4a'; for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) { const X = 160 + x * 83, Y = 150 + y * 85; c.beginPath(); c.moveTo(X, Y - 24); c.lineTo(X + 24, Y); c.lineTo(X, Y + 24); c.lineTo(X - 24, Y); c.closePath(); c.fill(); } }); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.45).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, color: 0xc4bcc4, roughness: 0.95, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12 })); m.position.set(0.15, 0.012, 3.05); m.receiveShadow = true; o.gruppe.add(m); }
  if (X.rahmen) for (const q of [].concat(X.rahmen)) q.visible = false; for (const q of o.gruppe.children) if (Math.abs(q.position.x + 0.98) < 0.01 && q.position.y === 0) q.visible = false; const akte = effekt.stempel({ art: 'bild', text: 'CASE CLOSED', t0: tAkte, x: 540, y: 470, w: 860, staub: false }); o.scene.add(akte.g); if (X.stapel) X.stapel.visible = true;
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer();
    const druck = T > tPiano - 0.25 && T < tTrunk + 0.3 ? 0.5 + 0.5 * Math.sin((T - tPiano) * 13) : 0, schieb = weich(S.ab + 0.1, w('calls') + 0.05, T), greif = weich(K1 + 0.2, w('grand') + 0.05, T);
    X.auto.position.set(0.16 + 0.05 * druck * greif, y0, 1.3); X.auto.rotation.y = 0.06; X.auto.rotation.z = -0.05 * druck * greif; const fl = piano; fl.visible = true; fl.position.set(misch(-0.72, -0.47 + 0.06 * druck, greif), y0 + 0.07 * Math.sin(greif * 3.14), 1.24); fl.rotation.set(0, 0.1, -0.05 * druck * greif, 'YXZ');
    X.tafel.userData.tuch.male(Math.round(10 * klemm((T - tPiano + 0.08) / 0.3)), tafelStrich);
    // sie holt den Stempel und haut ihn auf den Tisch
    const holt = weich(tAkte - 0.62, tAkte - 0.3, T), haut = klemm((T - tAkte + 0.1) / 0.1), sy = y0 + 0.02 + 0.27 * holt * (1 - haut * haut); stempel.userData.setze(0.5); stempel.visible = true; /* steht von Anfang an hinter dem Holzauto */ stempel.scale.setScalar(0.32); stempel.position.set(0.12 + 0.12 * holt * (1 - haut), sy, 0.86); stempel.rotation.set(0, 0.2, 0.18 * holt * (1 - haut));
    fliege(cam, [[S.ab - 0.1, [-0.35, 2.75, 8.1], [-0.18, 1.5, 0.6], 47], [w('calls') + 0.1, [-0.28, 2.65, 7.8], [-0.15, 1.47, 0.7], 46], [tPiano, [-0.18, 2.5, 7.35], [-0.12, 1.43, 0.8], 46], [tTrunk + 0.1, [-0.12, 2.42, 7.2], [-0.08, 1.42, 0.9], 46], [tSmall - 0.05, [0.4, 1.95, 6.2], [0.32, 1.3, 1.2], 46], [ende + 0.3, [0.42, 1.8, 5.9], [0.42, 1.32, 1.4], 46]], T, { schlag: 1.2 * stoss(T, tAkte + 0.02, 0.3, 12) });
    const re = redet(plan, T, 32.6, 34.95), nimmt = weich(tAkte - 0.8, tAkte - 0.6, T), hand = { r: { ziel: X.auto.position.clone().add(new V(0.18, 0.2, -0.05)).lerp(new V(stempel.position.x, sy + 0.2, 0.88), nimmt), vor: true }, l: { ziel: fl.position.clone().add(new V(-0.02, 0.55, -0.02)), vor: false, form: 'offen' } }; /* Hand liegt sichtbar auf dem Deckel und schiebt */
    B.stell(F, o.punkte.sitz.map((v, i) => (i === 1 ? 0 : v)), { haltung: 'sitzt', gesicht: { art: 'streng', augen: T > tSmall ? 'zu' : 'halb' }, sprechen: T > K1 ? re : 0, hand, blick: T > w('From') ? [0.6, 0] : [-0.15, 0.7], gier: 0.35 * weich(w('From') - 0.2, tTrunk, T), nick: T > w('From') ? 0 : 0.08, blinzeln: T < tTrunk });
    const klein = weich(tSmall - 0.16, tSmall + 0.04, T); B.stell(D, [0.78, 0, 1.95], { haltung: 'steht', richtung: misch(-0.85, -0.12, weich(tTrunk + 0.3, tSmall - 0.1, T)), gesicht: klein > 0.5 ? 'dreist' : { art: 'unschuld' }, sprechen: redet(plan, T, 35.05, 36.0), arme: { r: klein > 0.3 ? 'kleinzeigen' : 'haengt', l: 'haengt' }, blick: klein > 0.6 ? [0.5, 0.35] : [-0.4, 0.2], kopfneig: 0.1 * klein });
    B.figuren(cam, T); akte.zeige(T, cam); akte.g.visible = T >= tAkte - 0.1; o.zeige(T, cam, { modell: 1, klapp: 0 });
  } };
}

// 10: mitten auf der Kreuzung
const nichtSchleppen = () => canvasTex(620, 500, (c, W, H) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, W, H); c.fillStyle = '#8fd0ff'; c.fillRect(24, 24, W - 48, 290); c.fillStyle = '#6a6f80'; c.fillRect(24, 250, W - 48, 64); c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = '#1a1420'; c.fillStyle = '#ee1428'; c.beginPath(); [[80, 262], [86, 200], [200, 186], [262, 128], [400, 128], [470, 186], [548, 204], [552, 262]].forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#cfeaff'; c.beginPath(); [[230, 186], [276, 142], [392, 142], [440, 186]].forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fill(); c.stroke(); for (const x of [165, 465]) { c.fillStyle = '#23202c'; c.beginPath(); c.arc(x, 264, 36, 0, 7); c.fill(); c.fillStyle = '#d8dce6'; c.beginPath(); c.arc(x, 264, 15, 0, 7); c.fill(); } c.fillStyle = '#d0141e'; c.font = '900 118px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DO NOT TOW', W / 2, 412, W - 50); c.strokeRect(6, 6, W - 12, H - 12); });
function kreuzung(R, plan, S) {
  const w = (s, t0 = 36) => wort(plan, s, t0), o = stadt(R, { stimmung: 'sonnenuntergang' }), cam = new Kamera(48), B = new Buehne(o, 'abend'); welt(o, 'stadt', [[30, 50, -7, 7]], { raeder: 0 }); o.punkte.ampeln.forEach((q) => { q.visible = false; });
  const a = B.neu(limo({ kofferLeer: true })), ki = kofferinnen(a), D = B.fig('dalePelz'), bild = new THREE.MeshBasicMaterial({ map: nichtSchleppen() }), rand = new THREE.MeshStandardMaterial({ color: 0x231a2a });
  const kolonne = [0, 1, 2, 3].map((i) => { const f = B.neu(new Fahrzeug('abschlepp', { text: 'CITY TOWING' })), t = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.75, 2.17), [bild, rand, rand, rand, rand, rand]); t.position.set(1.0, 4.35, 0); f.g.add(t); for (const z of [-0.75, 0.75]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.1, 0.09), rand); s.position.set(1.0, 3.0, z); f.g.add(s); } f.fahrer = i < 2 ? imWagen(f, FAHRER, 'fahrer', { licht: 'tag' }) : null; f.i = i; return f; });
  falschparker(o, [[37.4, -8.6, -Math.PI / 2, 'limo', 0xffc21c], [37.2, -14.4, -Math.PI / 2, 'kombi', 0x35a0d0], [43.2, 8.8, Math.PI / 2, 'gelaende', 0x35b070], [43.0, 14.6, Math.PI / 2, 'limo', 0xe04a8a], [36.8, -20.5, -Math.PI / 2, 'gelaende', 0xf4f0e8], [43.2, 20.6, Math.PI / 2, 'kombi', 0xf08020]].map(([x, z, r, art, c]) => ({ x, z, r, art, y: 0, c })));
  const leute = [[34.2, 6.8, 0], [35.2, 7.6, 1], [46.2, -6.9, 2], [33.6, -7.0, 3], [32.2, -7.6, 4], [30.8, 7.2, 5]].map(([x, z, i]) => ({ f: B.fig(PASSANTEN[(i * 5 + 1) % PASSANTEN.length], { guete: 1.1 }), x, z, i }));
  const ende = w('Then', 39) + 0.3, tLeer = w('empty'), tStopp = w('towing') - 0.05, CX = 40.2, CR = Math.PI + 0.14;
  return { scene: o.scene, look: o.look, cam, zeige(T) {
    B.leer(); a.g.visible = true; a.g.position.set(CX, 0, 0.2); a.g.rotation.set(0, CR, 0); a.zeige({ licht: 1, kofferraum: 1, federn: 0.012 * Math.sin(T * 8) }, T); ki.an(1.3);
    fliege(cam, [[S.ab - 0.1, [47.4, 3.25, 2.5], [38.6, 2.15, -0.4], 52], [tLeer, [47.8, 3.55, 0.9], [37.6, 2.15, -0.15], 52], [w('towing'), [48.7, 4.6, -1.5], [33, 2.4, 0.7], 52], [ende, [51.2, 6.9, -3.5], [21, 2.3, 2.3], 54]], T);
    const weg = Math.max(0, T - tStopp), rueck = Math.min(26, 3.4 * weg * weg);
    for (const f of kolonne) { const vor = 1.6 * (1 - weich(S.ab - 0.6, S.ab + 0.55, T)), r = Math.max(0, rueck - 0.35 * f.i * Math.min(1, weg * 2)) , x = 32.4 - 8.2 * f.i - vor - r * (1 + 0.12 * f.i); f.g.visible = true; f.g.position.set(x, 0, 0.1 + 0.5 * Math.sin(f.i * 2.1)); f.g.rotation.set(0, 0.02 * Math.sin(T * 3 + f.i) * Math.min(1, weg), 0); f.zeige({ strecke: x, warnlicht: true, licht: 1, nick: 0.02 * stoss(T, S.ab + 0.55, 0.5, 4) - 0.02 * stoss(T, tStopp + 0.1, 0.5, 4) }, T); f.fahrer?.zeige({ gesicht: { art: 'schreck', augen: 'weit', mund: 'schrei' }, lenk: 0.3 * Math.sin(T * 7) }, cam, T); }
    const winkt = T > tStopp - 0.1, z = Math.sin(T * 9), zeigt = weich(tLeer - 0.3, tLeer, T) * (1 - weich(tStopp - 0.2, tStopp, T));
    B.stell(D, [CX + 0.42, 1.475, 0.14], { haltung: 'breit', gesicht: 'dreist', schaut: cam, richtung: Math.PI / 2 * 0, hand: winkt ? { r: { ziel: [0.62 + 0.14 * z, 1.85 - 0.06 * Math.abs(z)], form: 'offen' }, l: [-0.36, 0.9] } : { r: { ziel: [misch(0.72, 0.46, zeigt), misch(1.42, 0.62, zeigt)], form: zeigt > 0.5 ? 'finger' : 'offen' }, l: { ziel: [-0.72, 1.42], form: 'offen' } }, kopfneig: winkt ? 0.05 * z : 0.12 * (1 - zeigt), sprechen: 0 });
    leute.forEach((q) => B.stell(q.f, [q.x, 0.14, q.z], { haltung: 'steht', arme: q.i % 2 ? 'haareraufen' : 'jubelt', gesicht: { art: 'wut', mund: 'schrei' }, nach: Math.atan2(q.z, 40 - q.x), stoss: 0.08 * Math.sin(T * 8 + q.i * 2) }));
    B.figuren(cam, T); o.mische('regen', 0.75 * weich(w('stops') - 0.1, ende, T)); o.zeige(T, cam);
  } };
}
