// Fahrten 1-3 der Folge schwelle. 1: Tiefflug durch die Strasse, 2: Haustuerverkauf und Rueckzug auf die Strasse, 3: acht neue Kaesten und der Kuchen
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import { fliege, anAuto } from './fahrten.js';
import * as H from './schwelle_hilfe.js';
import * as A from './schwelle_a_welt.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { LOOKS, DALE, VERKAEUFER, Figur, V, an, weich, klemm, feder, limo, licht } from './schwelle_hilfe.js';
import { Fahrzeug } from './fahrzeuge.js';

// ---------- 1 (0-4,1): ein einziger Tiefflug, Briefkasten um Briefkasten, am Ende steigt die Kamera ueber die abgeraeumte Strasse ----------
const tat = (plan) => ({ id: 'tat', ab: 0, bau(R, plan, S) {
  const li = 'tag', o = vorstadt(R, { stimmung: 'tag', zaun: false }), P = o.punkte, cam = new Kamera(50), fern = fernwelt(o, { ort: 'vorstadt', skyline: [[1000, -60, 1.15], [-1130, 520, 0.6]] }), volk0 = leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, dichte: 0.8, sperre: [[-70, 60, -5.6, 5.6]] }), L = limo(o, DALE, li, { opt: { fensterFL: 1 } });
  const v = 31, tE = plan.an('every') + 0.02, tV = plan.an('goes') + 0.16, xW = (t) => -1.8 + v * (t - tE), n = 8, takt = (tV - tE) / (n - 1);
  P.ampel.stelle('rot'); P.schildKlein.zeige(false); A.einfahrten(o, [[0, 'stufe'], [1, 'gelaende'], [2, 'kombi'], [5, 'stufe'], [8, 'gelaende']]);
  // Querverkehr an der Ampel muss voll bremsen
  const quer = new Fahrzeug('kombi', { farbe: 0x2f6fd0, grob: true }); quer.g.rotation.y = Math.PI / 2; o.scene.add(quer.g);
  // acht Kaesten im gleichen Takt, abwechselnd rechts und links; der Wagen reisst jeden mit, wenn er ihn erreicht
  const KA = P.briefkaesten.slice(0, n); KA.forEach((k, i) => { const x = xW(tE + i * takt) + 3.0; k.gruppe.position.x = x; k.gruppe.scale.setScalar(1.25); k.pfosten.parent.position.x = x; k.merke(); }); P.briefkaesten[8].zeige(false); P.briefkaesten[8].pfosten.visible = false;
  const post = [0, 2, 4, 6, 7].map((i) => effekt.zettelsturm({ art: 'explosion', sorte: 'brief', ort: [KA[i].x, 1.3, KA[i].z * 0.8], t0: tE + i * takt, n: i === 7 ? 40 : 16, hoch: 4.5, weit: 3 })); post.forEach((e) => o.scene.add(e.g));
  // Der Mann mit dem Schlauch verliert Kasten und Toupet und giesst weiter
  const XM = KA[7].x - 1.7, man = new Figur(LOOKS.toupetmann, { licht: li }), toupet = new H.Zeichnung({ hut: 'toupet', farbe: '#7a4722' }); o.scene.add(man.g, toupet.g); man.g.position.set(XM, 0.05, -5.0);
  const strahl = effekt.wasserstrahl({ ort: () => man.hand('l').toArray(), richtung: [-0.9, 0.5, -0.35], tempo: 4.4, t0: -2, dicke: 0.05 }); o.scene.add(strahl.g);
  const volk = A.leute(o, li, [[8, 8.6, 'fassungslos', 'nachbar1', { nach: [30, 0, 0] }], [22.5, 7.2, 'schultert', 'nachbar4', { nach: [40, 0, 0] }], [27, -8.6, 'fassungslos', 'nachbar3', { nach: [40, 0, 0] }], [45, 7.0, 'haendehoch', 'nachbar6', { nach: [70, 0, 0] }], [-30, 8.4, 'wartet', 'nachbar2'], [-44, 7.0, 'geht', 'nachbar8', { nach: 0 }]]);
  const flieg = H.briefkasten(o.W, { c: 0xf6f6f2, nummer: 22 }).kasten; o.scene.add(flieg);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xW(t), z = 1.2 + 0.25 * Math.sin((t - tE) * 3.1) * weich(1.6, 2.2, t); L.g.position.set(x, 0, z); L.g.rotation.y = -0.03 * Math.cos((t - tE) * 3.1) * weich(1.6, 2.2, t);
    L.a.zeige({ strecke: x, nick: 0.025, roll: 0.02 * Math.sin(t * 5), federn: 0.008 * Math.sin(t * 41), fensterFL: 1 }, t);
    anAuto(cam, { p: [x, 0, 1.2] }, [[0, [1.2, 1.5, -5.4], [0.7, 1.55, 0], 46], [0.95, [-2.6, 1.5, -5.2], [1.4, 1.65, 0], 47], [1.95, [-10.4, 1.35, -2.5], [7, 1.95, 0.4], 54], [2.75, [-15.0, 2.6, -1.3], [8, 2.0, -0.5], 57], [3.45, [-22.0, 6.4, -1.7], [8, 1.3, -1.6], 55], [4.15, [-34.5, 10.4, -3.6], [0, -0.4, -3.4], 54]], t, { wackeln: 0.006 });
    const br = Math.max(0, t + 0.35); quer.g.position.set(-69.6, 0, 8.2 + 9 * Math.exp(-br * 4.5)); quer.zeige({ nick: -0.05 * Math.exp(-br * 2.5), licht: 1, strecke: -quer.g.position.z }, t);
    KA.forEach((k, i) => { const s = t - (tE + i * takt), a = (i * 0.618) % 1; k.gruppe.scale.setScalar(1.25 + 0.5 * klemm(s * 6)); k.flug(s, [v * (0.42 + 0.26 * a), 6.2 + 1.8 * a, -k.seite * (4.6 + 2.6 * a)], [6 + 5 * a, 4 - 8 * a, 8 - 3 * a]); }); KA[7].zeige(t < tV);
    L.f.zeige({ gesicht: { augen: 'halb', brauen: 'frech', mund: t < 0.35 ? 'grinsen' : 'zaehne' }, lenk: 0.25 * Math.sin(t * 7), ...(t < 1.5 ? { schaut: cam } : {}) }, cam, t);
    const s = t - tV, w = Math.max(0, s), weg = weich(tV, tV + 0.1, t);
    man.zeige({ haltung: 'haelt', richtung: -0.5, seite: -1, haelt: { l: { was: 'gartenschlauch', winkel: -0.1, spiegel: true } }, arme: { r: 'inhueften' }, hut: weg > 0.05 ? null : undefined, wind: 0.9 * weg * Math.exp(-w * 1.5), neigung: 0.12 * weg * Math.exp(-w * 4), gesicht: { augen: s > 0.3 ? 'offen' : 'halb', brauen: s > 0.25 ? 'hoch' : 'normal', mund: 'zu' }, blick: s > 0.3 ? [0.2, -0.9] : [0.4, 0.3] }, cam, t); strahl.zeige(t, cam);
    const kp = man.kopfpunkt(); toupet.g.position.set(kp.x - w * 2.6, kp.y + 0.15 + 7.0 * w - 2.6 * w * w, kp.z + 3.2 * w); toupet.zeige({ sichtbar: weg > 0.05, dreh: w * 6, gross: 1 + 1.1 * klemm(w * 3), licht: li }, cam, t);
    // der letzte Kasten trudelt der steigenden Kamera entgegen und fuellt das Bild
    const u = klemm(w / (S.bis - 0.03 - tV)), von = new V(KA[7].x, 1.1, -4.7), bis = H.vorKamera(cam, 0.0, -0.06, 0.62), q = von.lerp(bis, u ** 1.5); q.y += 2.2 * Math.sin(Math.PI * u) * (1 - 0.4 * u); flieg.position.copy(q); flieg.rotation.set(9 * (1 - u), 6 * (1 - u), 0.35 + 5 * (1 - u)); flieg.visible = s > 0;
    volk.zeige(cam, t); post.forEach((e) => e.zeige(t, cam));
    o.fokus = t < 1.6 ? new V(x + 1, 0, 2) : new V(x + 4 - 20 * weich(2.4, 4.1, t), 0, 0); o.zeige(t, cam);
  } };
} });

// ---------- 2 (4,1-9,6): am nackten Pfosten. Die Kamera zieht in einem Bogen zurueck auf die Strasse, bis sein Wagen mit dem Kasten im Kuehlergrill dasteht ----------
const verkauf = (plan) => ({ id: 'verkauf', ab: plan.an('An') - 0.05, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, kreuzung: false, zaun: false }), P = o.punkte, cam = new Kamera(46), li = licht(o, st), wort = (w, n) => plan.an(w, n);
  A.kahl(o, true); P.schildKlein.zeige(false); A.einfahrten(o, [[2, 'kombi'], [5, 'stufe'], [6, 'gelaende'], [7, 'stufe']]); fernwelt(o, { ort: 'vorstadt', skyline: [[1000, 40, 1.1], [-1130, 520, 0.6]] }); leben(o, { ort: 'vorstadt', autos: 0, dichte: 0.8, sperre: [[-14, 16, -3.6, 13]] });
  const K0 = P.briefkaesten[4].pfosten.parent.position, xK = K0.x, zK = K0.z, tS = wort('mailboxes') + 0.1, tZ = wort('nobody') - 0.1, tN = wort('seventy', 2) - 0.1;
  const dale = new Figur(VERKAEUFER, { licht: li }), frau = new Figur(LOOKS.nachbarin, { licht: li }); o.scene.add(dale.g, frau.g); dale.g.position.set(xK + 0.95, 0, 3.75); frau.g.position.set(xK - 0.7, 0.05, 5.4);
  const ware = H.briefkasten(o.W, { c: 0xf6f6f2, nummer: 24 }).kasten, koffer = requisite('koffer', { art: 'muster', farbe: 0xc9762f }); ware.scale.setScalar(1.25); o.scene.add(ware, koffer);
  koffer.scale.setScalar(1.5); koffer.position.set(xK + 2.2, 0, 3.3); koffer.rotation.y = Math.PI + 0.25; koffer.stelle({ offen: 1 });
  [0, 1, 2].forEach((i) => { const k = requisite('briefkasten', { farbe: [0x2c4a86, 0xd8323c, 0xf6f6f2][i], pfosten: false, nummer: 10 + i * 3 }); k.scale.setScalar(0.52); k.position.set((i - 1) * 0.18, 0.1, 0.1); k.rotation.y = 0.2 - i * 0.2; koffer.add(k); });
  // sein Wagen: Kasten im Grill, verbeulte Front
  const L = limo(o, null, li, { kasten: true }); L.g.position.set(xK + 6.6, 0, 1.75); L.g.rotation.y = Math.PI + 0.1; L.a.zeige({ lenk: -0.25, dellen: { bug: 0.55, rechts: 0.25 }, schmutz: 0.15 }, 0);
  const blatt = H.malflaeche(0.62, 0.8, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); H.schreibe(c, 'WANTED', w / 2, h * 0.125, h * 0.17, { max: w * 0.9 }); c.strokeStyle = '#181420'; c.lineWidth = 6; c.strokeRect(w * 0.06, h * 0.23, w * 0.88, h * 0.57); H.schreibe(c, 'SEEN THIS CAR?', w / 2, h * 0.895, h * 0.095, { max: w * 0.88 });
    c.strokeStyle = '#e0202c'; c.lineCap = 'round'; for (let i = 0; i < 11; i++) { c.lineWidth = 12 - (i % 4); c.globalAlpha = 0.85; c.beginPath(); c.moveTo(w * (0.1 + 0.02 * (i % 3)), h * (0.47 + i * 0.013)); c.bezierCurveTo(w * 0.35, h * (0.43 + i * 0.014), w * 0.6, h * (0.52 + i * 0.012), w * (0.9 - 0.03 * (i % 4)), h * (0.45 + i * 0.014)); c.stroke(); } c.globalAlpha = 1; }, { doppel: true, leucht: 0.5 }); blatt.userData.male(1); o.scene.add(blatt);
  const volk = A.leute(o, li, [[24.8, 5.6, 'fassungslos', 'nachbar5', { nach: [23.8, 0, 4.7] }], [12.8, -5.6, 'kratztkopf', 'nachbar3', { nach: [11.8, 0, -4.7] }], [36.8, -5.6, 'schultert', 'nachbar2'], [47, 5.7, 'steht', 'nachbar1'], [15.5, 7.0, 'geht', 'nachbar8', { nach: 0, pose: (t) => ({ haltung: 'geht', nach: 0, laufphase: (t * 1.1) / 0.96, }) }], [-9.5, 8.6, 'inhueften', 'nachbar7']]);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [xK + 1.1, 1.6, -2.3], [xK + 0.25, 1.75, 5.6], 48], [5.5, [xK - 1.5, 1.65, -2.2], [xK + 0.3, 1.75, 5.4], 48], [7.2, [xK - 5.4, 1.8, 0.0], [xK + 0.4, 1.75, 5.35], 50], [8.35, [xK - 7.7, 2.1, 1.4], [xK + 3.0, 1.7, 5.05], 54], [S.bis, [xK - 9.6, 3.0, 1.7], [xK + 6, 1.35, 4.95], 56]], t, { wackeln: 0.006 });
    volk.figuren[4].g.position.x = 15.5 + 1.1 * (t - S.ab);
    const u0 = weich(S.ab, S.ab + 0.55, t), hoch = weich(wort('selling') - 0.25, wort('selling') + 0.1, t), sitzt = weich(tS - 0.16, tS, t), nein = weich(tN, tN + 0.2, t);
    dale.zeige({ haltung: nein > 0.4 ? 'aufsherz' : sitzt > 0.9 ? 'inhueften' : 'steht', ...(t < tS ? { richtung: 0.45 } : { nach: t < tN ? frau.g : cam }), gesicht: nein > 0.3 ? { augen: 'offen', brauen: 'traurig', mund: 'traurig' } : t > tZ ? 'unschuld' : t > S.ab + 0.5 ? 'freude' : 'dreist', gier: nein > 0 ? 0.7 * Math.sin((t - tN) * 15) * Math.exp(-(t - tN) * 0.9) : undefined, hand: sitzt < 0.9 ? { r: H.misch2([0.52, 0.98], [0.66, 1.42], hoch) } : undefined, ...(sitzt < 0.9 ? { arme: { l: 'inhueften' } } : {}), wind: 0.25 * Math.sin(t * 5), schweiss: t > tZ + 0.3 ? 0.6 : 0, stoss: 0.5 * H.stoss(t, wort('tie'), 0.35, 5) + 0.5 * H.stoss(t, tS, 0.3, 5) }, cam, t);
    // Kasten: fuellt beim Schnitt das Bild, sinkt in Dales Hand, sitzt mit 'mailboxes' auf dem nackten Pfosten
    const h = dale.hand('r'), z0 = H.vorKamera(cam, 0, 0.0, 0.62), q = z0.lerp(new V(h.x, h.y - 0.02, h.z - 0.05), u0 ** 0.6), ziel = new V(xK, 1.07, zK - 0.04); q.lerp(ziel, sitzt); q.y += 0.35 * Math.sin(Math.PI * sitzt); ware.position.copy(q); ware.rotation.set(0.1 * (1 - u0), Math.PI - (0.45 + 1.1 * (1 - u0)) * (1 - sitzt) + 0.1 * Math.sin(t * 4) * (1 - sitzt) * u0, 0.12 * (1 - u0)); ware.scale.set(1.25, 1.25 * (1 - 0.18 * H.stoss(t, tS, 0.35, 6)), 1.25);
    const zeigt = weich(tZ, tZ + 0.25, t);
    frau.zeige({ haltung: 'steht', nach: t > tZ ? cam : dale.g, hand: { l: H.misch2([-0.3, 0.92], [-0.36, 1.92], zeigt), ...(zeigt > 0.02 ? { r: H.misch2([0.3, 0.9], [0.36, 1.92], zeigt) } : {}) }, haelt: zeigt > 0.02 ? null : { r: 'tasse' }, gesicht: t < tS ? { augen: 'muede', brauen: 'traurig', mund: 'traurig' } : t < tZ ? 'staunt' : 'streng', stoss: 0.4 * H.stoss(t, tS, 0.3, 5) }, cam, t);
    const hl = frau.hand('l'), hr = frau.hand('r'), rechts = new V().setFromMatrixColumn(cam.matrixWorld, 0), her = new V().subVectors(cam.position, frau.g.position).setY(0).normalize(); blatt.visible = zeigt > 0.02; blatt.position.copy(hl).lerp(hr, 0.5).addScaledVector(her, 0.12); blatt.position.y += 0.42 * zeigt; blatt.quaternion.copy(cam.quaternion); blatt.rotateZ(0.06 + 0.04 * Math.sin(t * 5)); blatt.scale.setScalar(0.3 + 0.9 * feder(zeigt));
    volk.zeige(cam, t); o.fokus = new V(xK + 2.5, 0, 4); o.zeige(t, cam);
  } };
} });

// Riesenkuchen mit lesbarer Schrift; biss(1) laesst ein angebissenes Stueck fehlen
const heldenkuchen = (r) => { const g = new H.THREE.Group(), T3 = H.THREE, kr = H.mat(0xe0953a, { roughness: 0.7 }), hell = H.mat(0xf6bd62, { roughness: 0.7 }), B = [0.56, -0.86, 0.5];
  g.add(H.mesh(new T3.LatheGeometry([[0, 0], [0.8, 0], [1.02, 0.24], [1.12, 0.25], [1.12, 0.28], [0.98, 0.28], [0.78, 0.02], [0, 0.02]].map(([x, y]) => new T3.Vector2(x * r, y * r)), 48), H.mat(0xc3cbdb, { roughness: 0.35, metalness: 0.5, envMapIntensity: 1.4, side: T3.DoubleSide })));
  g.add(H.mesh(new T3.CylinderGeometry(r * 0.97, r * 0.9, r * 0.1, 32), H.mat(0xa81c2c, { roughness: 0.5 }), { p: [0, r * 0.14, 0] }));
  const kugeln = Array.from({ length: 26 }, (_, i) => { const w = (i / 26) * 6.2832, k = H.mesh(new T3.SphereGeometry(r * 0.135, 14, 10), i % 2 ? kr : hell, { p: [Math.cos(w) * r * 1.0, r * 0.3, Math.sin(w) * r * 1.0], r: [0, -w, 0] }); k.scale.set(1, 0.8, 1.1); k.userData.weg = Math.hypot(Math.cos(w) - B[0], Math.sin(w) - B[1]) < B[2]; g.add(k); return k; });
  const deckel = H.malflaeche(2 * r, 2 * r, (c, w, h, k) => { const R = w / 2, tinte = '#2a120c'; c.save(); c.beginPath(); c.arc(R, R, R * 0.98, 0, 7); c.clip(); c.fillStyle = '#c01f30'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0465a'; const z = H.rng(8); for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(z() * w, z() * h, w * 0.022, 0, 7); c.fill(); }
    for (const q of [0, 1]) for (let i = -3; i <= 3; i++) { const m = R + i * R * 0.29, b = R * 0.15; c.fillStyle = q ? '#f6bd62' : '#e8a044'; c.strokeStyle = tinte; c.lineWidth = w * 0.008; c.beginPath(); q ? c.rect(0, m - b / 2, w, b) : c.rect(m - b / 2, 0, b, h); c.fill(); c.stroke(); }
    c.lineJoin = 'round'; [['MY', 0.32, 0.27], ['HERO', 0.62, 0.27]].forEach(([s, y, g0]) => { c.font = `900 ${h * g0}px ${H.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = `${w * 0.012}px`; c.lineWidth = h * 0.105; c.strokeStyle = tinte; c.strokeText(s, R, h * y); c.lineWidth = h * 0.07; c.strokeStyle = '#ffd487'; c.strokeText(s, R, h * y); c.fillStyle = '#5a1c0c'; c.fillText(s, R, h * y); }); c.restore();
    if (k) { const bx = R + B[0] * R, by = R + B[1] * R, zahn = (f) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = 1.0 + i * 0.52; c.moveTo(bx + Math.cos(a) * B[2] * R * 0.82, by + Math.sin(a) * B[2] * R * 0.82); c.arc(bx + Math.cos(a) * B[2] * R * 0.82, by + Math.sin(a) * B[2] * R * 0.82, R * 0.17 * f, 0, 7); } c.moveTo(bx, by); c.arc(bx, by, B[2] * R * 0.86 * f, 0, 7); }; c.fillStyle = tinte; zahn(1.16); c.fill(); c.fillStyle = '#f7d08a'; zahn(1.1); c.fill(); c.globalCompositeOperation = 'destination-out'; zahn(0.95); c.fill(); } }, { px: 640, durch: true, leucht: 0.22 }); deckel.rotation.x = -Math.PI / 2; deckel.position.y = 0.3 * r; deckel.material.alphaTest = 0.4; g.add(deckel);
  return { g, biss(k) { deckel.userData.male(k ? 1 : 0); kugeln.forEach((q) => (q.visible = !(k && q.userData.weg))); } }; };

// ---------- 3 (9,6-13,4): Kamera faehrt rueckwaerts vor ihm her, hinter ihm schiessen die acht Kaesten hoch; am Ende die Dame mit dem Kuchen ----------
const verkauft = (plan) => ({ id: 'verkauft', ab: plan.an('They') - 0.05, rein: { art: 'reiss', dauer: 0.26 }, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), P = o.punkte, cam = new Kamera(46), li = licht(o, st), n = 8, D = 2.35, X0 = -21.0, tA = S.ab + 0.02, tE = plan.an('and', 2) - 0.02, xD = (t) => X0 - 1.7 + (n * D + 1.2) * (1 - an(tA, tE, t)) - 0.0, F = [0xf6f6f2, 0x2c4a86, 0xd8323c, 0xf6f6f2, 0x2f6a45, 0xf2c230, 0xf6f6f2, 0x2c4a86], wo = (i) => X0 + (n - 1 - i) * D, takt = (i) => tA + ((n * D + 1.2 - 1.7 - (wo(i) - X0)) / (n * D + 1.2)) * (tE - tA);
  A.kahl(o); P.schildKlein.zeige(false); A.einfahrten(o, [[4, 'stufe'], [3, 'gelaende'], [6, 'kombi'], [7, 'stufe']]); fernwelt(o, { ort: 'vorstadt', skyline: [[1000, 60, 1.15], [-1130, 520, 0.6]] }); leben(o, { ort: 'vorstadt', autos: 1, spuren: [-1], raeder: 0, dichte: 0.8, sperre: [[-34, 2, 0.2, 9]] });
  const band = H.mat(0xb9c0c9, { roughness: 0.45, metalness: 0.3 }), KA = F.map((c, i) => { const k = H.briefkasten(o.W, { c, nummer: 10 + i * 2 }); k.gruppe.position.set(wo(i), 0.05, 4.95); k.gruppe.rotation.y = -Math.PI / 2 - 0.3; o.scene.add(k.gruppe); for (const [y, r] of [[0.13, 0.1 + i * 0.2], [0.13, 1.7 - i * 0.15]]) { const b = new H.THREE.Mesh(new H.THREE.TorusGeometry(0.145, 0.022, 6, 24), band); b.scale.set(1, 1.12, 1.9); b.position.set(0, y, 0.12 - 0.3 * (r > 1)); b.rotation.set(0.12 * r, 0.1 - 0.1 * r, 0); k.kasten.add(b); }
    const s = H.malflaeche(0.5, 0.26, (x, w, h) => { x.fillStyle = '#fff6e4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d3141f'; x.lineWidth = h * 0.09; x.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h * 0.84); H.schreibe(x, 'SOLD', w / 2, h * 0.54, h * 0.74, { f: '#d3141f', max: w * 0.8 }); }, { leucht: 0.5 }); s.userData.male(1); s.rotation.set(0, 0, 0.18 - 0.09 * (i % 4)); k.gruppe.add(s); s.position.set(0, 1.62, 0.1); return { k, s }; });
  const dale = new Figur(VERKAEUFER, { licht: li }), oma = new Figur(LOOKS.kuchendame, { licht: li }), volk = A.leute(o, li, [0, 2, 4, 6].map((i, j) => [wo(i) + 0.3, 6.5 + 0.25 * (j % 2), 'steht', 'nachbar' + (j * 2 + 1)]).concat([[wo(1), 7.3, 'jubelt', 'nachbar4'], [wo(5), 7.2, 'winkt', 'nachbar10'], [wo(3) - 0.6, 7.5, 'klatscht', 'nachbar6']])); o.scene.add(dale.g, oma.g);
  const geld = effekt.scheine({ ort: [X0 + 6, 2.2, 5.4], breite: 20, hoehe: 3.2, tiefe: 3, n: 90, fall: 1.1, groesse: 0.17 }), staub = effekt.reifenqualm({ quelle: (t) => [xD(t) + 0.5, 0.05, 3.3], t0: tA, t1: tE - 0.05, art: 'zart', groesse: 0.7, richtung: [1, 0, 0] }); o.scene.add(geld.g, staub.g);
  const xE = X0 - 1.7, pie = heldenkuchen(0.5); o.scene.add(pie.g); const dampf = effekt.dampf({ ort: () => [pie.g.position.x + 0.15, pie.g.position.y + 0.4, pie.g.position.z + 0.1], groesse: 0.6, dichte: 0.4 }); o.scene.add(dampf.g);
  const tF = plan.an('fast') - 0.08, tB = plan.an('for') - 0.06, tK = plan.an('one lady') - 0.05, krumen = effekt.geldexplosion({ ort: [xE - 0.3, 1.3, 4.15], t0: tF, n: 170, hoch: 4.5, weit: 2.2, dauer: 0.25 }); o.scene.add(krumen.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xD(t), l = klemm((t - tA) / (tE - tA)); KA.forEach(({ k, s }, i) => { const u = an(takt(i) - 0.02, takt(i) + 0.3, t), f = feder(u); k.gruppe.visible = u > 0; k.gruppe.position.y = 0.05 - 1.3 * (1 - f); const v = an(takt(i) + 0.05, takt(i) + 0.12, t); s.visible = v > 0; s.scale.setScalar(1.25 + 1.2 * (1 - v)); });
    fliege(cam, [[S.ab - 0.15, [xD(S.ab - 0.15) - 6.2, 1.75, 1.5], [x + 6, 1.6, 4.3], 48], ...[0.25, 0.5, 0.75].map((q) => { const z = tA + q * (tE - tA); return [z, [xD(z) - 6.0, 1.75, 1.6], [xD(z) + 6, 1.6, 4.3], 48]; }), [tE + 0.02, [xE - 5.8, 1.7, 1.75], [xE + 6, 1.6, 4.5], 48], [tB, [xE - 5.7, 1.6, 2.1], [xE + 6, 1.55, 5.4], 48], [S.bis, [xE - 6.6, 2.5, 1.7], [xE + 6, 1.25, 5.0], 50]].map((k) => { k[2] = [k[1][0] + 11.6, k[2][1], k[2][2]]; return k; }), t, { wackeln: 0.006 });
    const biss = weich(tB, tB + 0.13, t) * (1 - weich(tB + 0.2, tB + 0.4, t)), her = weich(tK - 0.1, tK + 0.6, t), ab = t > tB + 0.14, freude = weich(tF, tF + 0.14, t), kaut = t > tB + 0.36;
    dale.g.position.set(x, 0, 3.35);
    if (l < 1) dale.zeige({ haltung: 'rennt', nach: Math.PI, richtung: undefined, gesicht: 'gierig', haelt: { l: { was: 'grossstempel', text: 'SOLD', gross: 0.8 } }, arme: { l: 'haelthoch', r: 'haelthoch' }, laufphase: ((n * D + 1.2) * l) / 3.1, wind: 0.8 }, cam, t);
    else dale.zeige({ haltung: 'haelt', nach: [xE - 1.7, 1.2, 5.2], neigung: 0.38 * biss, hand: freude > 0.1 ? { l: H.misch2([-0.32, 0.8], [-0.6, 1.72], freude), r: H.misch2([0.42, 0.74], [0.5, 1.75], freude) } : her > 0.8 ? { r: [0.5, 0.7], l: [0.1, 0.62] } : { r: [0.4, 1.0], l: [-0.3, 0.8] }, gesicht: biss > 0.4 ? { augen: 'zu', brauen: 'hoch', mund: 'schrei' } : freude > 0.5 ? { augen: 'dollar', brauen: 'hoch', mund: 'grinsen' } : kaut ? { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' } : { augen: 'gross', brauen: 'hoch', mund: 'staunen' }, sprechen: kaut && freude < 0.4 ? 0.3 + 0.3 * Math.sin(t * 26) : undefined, stoss: 0.4 * H.stoss(t, tE, 0.3, 5) + 0.35 * H.stoss(t, tK + 0.5, 0.3, 5) }, cam, t);
    oma.g.position.set(xE + 0.15, 0.05, 7.95 - 3.0 * her); oma.zeige({ haltung: 'reicht', nach: dale.g, laufphase: undefined, beine: her > 0.02 && her < 0.98 ? 'geht' : undefined, hand: { l: [-0.42, 0.72], r: [-0.1, 0.66] }, gesicht: 'freude', kopfneig: -0.05 + 0.05 * Math.sin(t * 6), versatz: [0, 0.03 * Math.abs(Math.sin(t * 7))] }, cam, t);
    pie.g.position.set(xE - 0.4, 0.9 + 0.03 * Math.sin(t * 5) - 0.05 * biss, 7.15 - 3.0 * her); pie.g.rotation.set(1.0, -Math.PI / 2 - 0.15, 0, 'YXZ'); pie.biss(ab ? 1 : 0); pie.g.visible = oma.g.visible = her > 0.01;
    volk.zeige(cam, t, (i) => { const da = t > takt(Math.min(7, i < 4 ? i * 2 : [1, 5, 3][i - 4])) + 0.05; return { sichtbar: da, haltung: i < 4 && t < tK + 0.3 ? 'reicht' : ['jubelt', 'klatscht', 'winkt', 'jubelt', 'klatscht', 'winkt', 'jubelt'][i], haelt: i < 4 && t < tK + 0.3 ? { l: 'geldschein' } : null, nach: dale.g, gesicht: 'freude', versatz: [0, 0.06 * Math.abs(Math.sin(t * 8 + i * 1.3))] }; });
    geld.g.visible = true; geld.zeige(t, cam); staub.zeige(t, cam); dampf.zeige(t, cam); dampf.g.visible = her > 0.3; krumen.zeige(t, cam);
    o.fokus = new V(x + 3, 0, 4.5); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [tat(plan), verkauf(plan), verkauft(plan)];
