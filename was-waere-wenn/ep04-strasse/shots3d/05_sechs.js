// Kapitel 5 "sechs", Version 2. Drei Szenen: Haustueren am Morgen (1-10, Strasse der Leitung, noch PLATZHALTER) · Kindergarten: drei Finger (11-14) · Zuschauer-Aufruf (15-21).
// Bildidee: Jeder prueft DU mit derselben Rechenaufgabe, die Erleichterung ist groesser als der Anlass. Im Kindergarten laeuft DUs Antwort auf Autopilot.
// Zuschauer-Aufruf: DU wartet wirklich. Hinten haelt die Erzieherin weiter drei Finger hoch, am Fenster taucht Kalle auf. Am Ende antwortet ein "Nachbar": mit Kuchen.
// Gefuehrte Dinge: drei Finger (12-18), DUs ausgezogene Schuhe + schwarze Sohlen (ab 17), Kalle am Fenster (17-21, Kuchenteller ab 20), Frau Zoellners Heft (9-10, kommt in "koffer" ernst wieder).
module.exports = (S, { P, shape, line, rr, ell, poly, smooth, col, INK, Look, rnd }) => {
  const CAST = require('../cast.js');
  // ---------- Requisiten ----------
  P.reg('e4b_drei', (c, o) => { // Hand mit drei Fingern, Ursprung = Handgelenk, Finger nach oben
    const h = o.haut || '#8a5636', F = (x1, y1, x2, y2, w) => { c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col(INK); c.lineWidth = w + 13 * Look.strich; c.stroke(); c.strokeStyle = col(h); c.lineWidth = w; c.stroke(); };
    F(-15, -26, -27, -74, 18); F(2, -28, 2, -84, 18); F(18, -24, 31, -70, 18); shape(c, ell(0, -12, 28, 27), h, { lw: 7, shW: 14, shC: 'rgba(130,40,80,.18)', hi: false }); F(-22, -10, 6, -2, 15); });
  P.reg('e4b_sohle', (c, o) => { // nackter Fuss von unten, Ursprung = Ferse, Zehen oben; o.wink = Zehenwackeln in Grad
    const h = '#e9b48a', s = '#2b2532'; for (const [x, y, r] of [[-27, -118, 17], [-2, -128, 12], [17, -122, 11], [33, -111, 10], [46, -97, 9]]) { c.save(); c.translate(x, y + 22); c.rotate((o.wink || 0) * Math.PI / 180 * (x < -20 ? 1.6 : .8)); shape(c, ell(0, -22, r, r * 1.15), h, { lw: 8, sh: false }); c.beginPath(); c.ellipse(0, -21, r * .66, r * .78, 0, 0, 7); c.fillStyle = col(s); c.fill(); c.restore(); }
    const f = smooth([[-26, -4], [0, 8], [26, -4], [30, -34], [46, -72], [44, -98], [14, -112], [-22, -108], [-44, -88], [-36, -56], [-30, -32]]); shape(c, f, h, { lw: 9, shW: 12, hi: false });
    c.fillStyle = col(s); c.beginPath(); c.ellipse(1, -18, 21, 19, 0, 0, 7); c.fill(); c.beginPath(); smooth([[-36, -84], [-18, -100], [14, -104], [37, -92], [38, -74], [16, -64], [-10, -66], [-30, -70]])(c); c.fill(); c.globalAlpha = .75; c.beginPath(); smooth([[10, -70], [32, -74], [22, -30], [8, -28]])(c); c.fill(); c.globalAlpha = 1; });
  P.reg('e4b_schuh', (c, o) => { shape(c, k => { k.moveTo(-30, -50); k.lineTo(24, -50); k.quadraticCurveTo(38, -34, 66, -28); k.quadraticCurveTo(78, -20, 74, -8); k.lineTo(-32, -8); k.closePath(); }, o.f || '#ff7a3d', { shW: 16, lw: 8 }); shape(c, ell(-3, -50, 27, 8), '#5a2f2a', { lw: 7, sh: false }); shape(c, rr(-36, -14, 116, 14, 7), '#ffffff', { lw: 7, sh: false }); });
  P.reg('e4b_kuchen', (c, o) => { // Teller mit einem Stueck Kuchen, Ursprung = Teller Mitte; o.hand = Hautfarbe der Hand, die ihn haelt
    if (o.hand) shape(c, ell(-84, 16, 34, 24), o.hand, { lw: 8, shW: 12 });
    shape(c, ell(0, 0, 96, 18), '#ffffff', { lw: 8, shW: 12 }); shape(c, poly([[-58, -8], [54, -8], [54, -62], [-58, -50]]), '#f0b868', { lw: 8, shW: 14 }); line(c, [[-52, -30], [48, -34]], 9, '#c8453f'); shape(c, poly([[-62, -50], [54, -62], [58, -80], [-58, -70]]), '#ffe9c4', { lw: 7, sh: false }); for (let i = 0; i < 6; i++) shape(c, ell(-46 + i * 19, -73 - i * 1.4 - (i % 2) * 5, 9, 7), '#e0a04e', { lw: 5, sh: false });
    if (o.hand) shape(c, rr(-104, -16, 46, 22, 11), o.hand, { lw: 7, sh: false }); });
  P.reg('e4b_heft', (c, o) => { // Schulheft, aufgeschlagen von hinten (Umschlag zum Betrachter), Ursprung = Mitte
    shape(c, poly([[-92, -64], [0, -56], [0, 66], [-92, 58]]), '#3f7fd1', { lw: 8, shW: 14 }); shape(c, poly([[92, -64], [0, -56], [0, 66], [92, 58]]), '#5a96de', { lw: 8, shW: 14 }); shape(c, rr(24, -34, 48, 30, 5), '#ffffff', { lw: 6, sh: false }); });
  P.reg('e4b_seite', (c, o) => { // Heftseite gross: jeden Tag dieselbe Aufgabe, ein Haken nach dem anderen; o.n = Haken (Bruchteil = wird gerade gezogen)
    shape(c, rr(-330, -250, 660, 500, 14), '#fffdf4', { lw: 10, shW: 20 }); for (let i = 0; i < 6; i++) line(c, [[-300, -160 + i * 76], [300, -160 + i * 76]], 4, '#bcd3ee'); line(c, [[-236, -240], [-236, 240]], 4, '#f0a0a0'); c.font = '52px Baloo'; c.fillStyle = col('#34406e'); c.textAlign = 'left';
    ['Mo', 'Di', 'Mi', 'Do', 'Fr'].forEach((d, i) => { const y = -174 + i * 76; c.fillText(d, -316, y); c.fillText('2 · 3 = 6', -190, y); const u = Math.max(0, Math.min(1, (o.n || 0) - i)); if (u > 0) { const a = [150, y - 22], b = [172, y + 2], e = [222, y - 52], q = u < .35 ? [a[0] + (b[0] - a[0]) * u / .35, a[1] + (b[1] - a[1]) * u / .35] : [b[0] + (e[0] - b[0]) * (u - .35) / .65, b[1] + (e[1] - b[1]) * (u - .35) / .65]; line(c, u < .35 ? [a, q] : [a, b, q], 13, '#d8334a'); } }); });

  // =====================================================================================================================
  // SZENE A, Haustueren am Morgen: PLATZHALTER ohne fahrt, Kulisse 'TODO_strasse' (baut die Leitung). Timing, Figuren, Posen, Text und Ton sind fertig.
  // Umbau: { fahrt: '<strasse>_<id>' } eintragen, 'at' durch 'welt' ersetzen (Meter stehen je Shot im Kommentar, Ursprung (0,0) = Mitte Tuerschwelle, Tuer schaut nach -y, Gehweg y -2.2).
  // BEDARF gesamt: Morgen, freundliches Licht. T1 = Kalles Tuer (orange Muelltonne daneben), T2 = Frau Marquardts Tuer (Blumenkasten, Brezelschild o. ae.), T3 = Frau Zoellners Tuer mit Gartenzaun
  //   (Zaun kommt in "putzplan" wieder), dazu eine REIHE von mind. 4 Haustueren mit je 1-2 Stufen (z .18 / .36), Tuerblatt offen nach innen, dunkler Flur dahinter. Laternen mit Schaumstoff-Pulli und
  //   weisse Linie am Bordstein sind seit "laterne" da und muessen im Bild sein. Sechs Fahrten: s1 Totale die Strasse entlang (Shot 1), s2 schraeg auf T1, s3 schraeg auf T2 (Gegenrichtung zu s2),
  //   s4 DU nah auf Kinderhoehe (Gehweg, Hintergrund gegenueberliegende Haeuser unscharf), s5 seitliche Fahrt an der Tuerreihe entlang (3-4 m), s6 schraeg auf T3 mit Zaun.
  // =====================================================================================================================
  const T = 'TODO_strasse', HAENGT = { L: [.24, .95, 'relax'], R: [.24, .95, 'relax'] }, RANZEN = { backpack: '#f2574c' };
  const auf = (k, t0, m = 1) => k.kf([[t0, 0], [t0 + .22, -.35 * m, 'out'], [t0 + .75, 1 * m, 'io']]); // aufatmen: kurz hoch, dann sacken die Schultern
  const du = (k, o) => k.actor('du4', { ruhig: true, emo: 'neutral', arms: HAENGT, ...o });

  // 1 Totale. DU geht mit Kindergartenrucksack den Gehweg entlang, in jeder Tuer steht schon jemand und wartet.   [s1: Kamera 1.6 m, schraeg die Strasse entlang; DU welt x 0->1.4 auf dem Gehweg; Nachbarn auf den Stufen]
  S(1, T, k => { k.mood('neugierig'); k.cam([[0, 930, 560, 1.02], [k.d, 980, 560, 1.06]]);
    ['m2', 'marquardt', 'm8', 'kalle'].forEach((n, i) => k.actor(n, { at: [560 + i * 330, 800 - i * 6, 215 + i * 8], ruhig: true, dreh: -35, kopf: -20, emo: 'neutral', arms: i % 2 ? 'crossed' : HAENGT }));
    du(k, { sp: RANZEN, at: [[0, [180, 960, 300], 'lin'], [k.d + .1, [560, 960, 300], 'lin']], dreh: 78, legs: 'walk', arms: 'walk' }); });
  // 2 "Alle sind ganz schlecht in Mathe." Kalle rechnet an den Fingern, kommt auf nichts, guckt seine Hand an.   [s2: Halbprofil, Kalle auf der Stufe T1 (0,-.1,.18), DU (-.8,-1.5)]
  S([1, 'Alle'], T, k => { const s = k.w('schlecht'); k.cam([[0, 960, 500, 1.1], [k.d, 975, 490, 1.16]]);
    k.actor('kalle', { at: [1060, 1130, 430], ruhig: true, dreh: -38, emo: [[0, 'think'], [s, 'confused']], look: [[0, -.3, .7], [s + .3, -.6, .2]], arms: [[0, { L: [.02, .28, 'open', 0, 'front'], R: [-.05, .3, 'point', 0, 'front'] }], [s + .3, { L: [.02, .28, 'fist', 0, 'front'], R: [.24, .95, 'relax'] }]], noblink: true }); });
  // 3 Kalle beugt sich runter: "Zwei mal drei?" Viel zu wichtig.   [s2, naeher: ueber DUs Schulter]
  S(2, T, k => { k.cam([1010, 520, 1.12]);
    k.actor('kalle', { at: [1180, 1240, 480], ruhig: true, dreh: -48, lean: [[0, -4], [.5, -13]], emo: 'worried', look: [-.4, .6], arms: { L: [.05, .72, 'fist', 0, 'front'], R: [.05, .72, 'fist', 0, 'front'] }, noblink: true });
    du(k, { sp: RANZEN, at: [560, 1230, 640], dreh: 135, kopf: 10 }); });
  // 4 DU: "Sechs!" Nebenbei, wie "Morgen!".   [s4: DU nah, Halbprofil, Gehweg]
  S(3, T, { lead: .06 }, k => { k.cam([960, 520, 1.08]); du(k, { sp: RANZEN, at: [940, 1210, 820], dreh: 32, look: [.3, -.5], emo: 'smile', noblink: true }); });
  // 5 Naechste Tuer: Frau Marquardt, dieselbe Frage, Hand schon am Herzen.   [s3: Gegenrichtung, Marquardt T2 auf der Stufe, DU angeschnitten rechts]
  S(4, T, k => { k.cam([930, 510, 1.1]);
    k.actor('marquardt', { at: [760, 1240, 500], ruhig: true, dreh: 46, lean: [[0, 3], [.6, 11]], emo: 'worried', look: [.4, .6], arms: { L: [.24, .95, 'relax'], R: [-.45, .3, 'open', 0, 'front'] }, noblink: true });
    du(k, { sp: RANZEN, at: [1400, 1230, 640], dreh: -135 }); });
  // 6 DU, schon im Weitergehen, ohne hinzusehen: "Sechs!"   [s4, Kamera spiegelt: DU laeuft nach rechts aus dem Bild, 1.1 m in 1 s]
  S(5, T, { lead: .06 }, k => { k.cam([960, 520, 1.06]); du(k, { sp: RANZEN, at: [[0, [760, 1160, 700], 'lin'], [k.d + .05, [1120, 1160, 700], 'lin']], dreh: 70, kopf: -30, legs: 'walk', arms: 'walk', emo: 'deadpan', noblink: true }); });
  // 7 "So geht das jeden Morgen, an jeder Haustuer." Seitliche Fahrt an der Reihe: jeder beugt sich genau dann vor, wenn DU vorbeikommt.   [s5: Kamera faehrt 3 m mit DU mit; Kamera 4 m weit; Nachbarn m2, m3, m10, m12, m9 auf den Stufen]
  S(6, T, k => { const x = k.kf([[0, 0], [k.d, 980, 'lin']]); k.cam([960, 540, 1.04]);
    ['m2', 'm3', 'm10', 'm12', 'm9'].forEach((n, i) => { const X = 500 + i * 430 - x, v = Math.max(0, 1 - Math.abs(X - 900) / 330); k.actor(n, { at: [X, 790, 290], ruhig: true, dreh: X < 900 ? 50 : -50, lean: (X < 900 ? 1 : -1) * 14 * v, emo: 'worried', look: [X < 900 ? .4 : -.4, .7] }); });
    du(k, { sp: RANZEN, at: [900, 1070, 380], dreh: 84, legs: 'walk', arms: 'walk', freq: 1.8, emo: 'neutral' }); });
  // 8 "Und jedes Mal atmen alle auf." Vier Tueren halten die Luft an (1,6 s nichts), dann sacken vier Paar Schultern gleichzeitig. Dann Stille.   [s5 steht, frontal-schraeg auf 4 Tueren; einziges frontales Bild der Szene]
  S([6, 'Und'], T, k => { const a = k.w('alle') - .15; k.cam([960, 560, 1.05]); k.sfx('wind', a, .3); const h = auf(k, a);
    ['m3', 'marquardt', 'kalle', 'm12'].forEach((n, i) => k.actor(n, { at: [370 + i * 395, 940, 285], ruhig: true, dreh: 34 - i * 6, kopf: 14, crouch: Math.max(0, h) * .16, dy: Math.min(0, h) * 22, lean: Math.max(0, h) * 3, emo: [[0, 'worried'], [a + .3, 'calm']], arms: i === 1 ? { L: [.24, .95, 'relax'], R: [-.45, .3, 'open', 0, 'front'] } : HAENGT, noblink: true })); });
  // 9 "Dabei ist Frau Zoellner" Sie steht am Zaun, streng, Heft aufgeschlagen, guckt DU ueber die Brille nach.   [s6: T3, Zoellner hinter dem Zaun (0,-.6), Zaun y -1.0]
  S([6, 'Dabei'], T, k => { k.cam([[0, 960, 530, 1.06], [k.d, 970, 520, 1.1]]);
    k.actor('zoellner', { at: [980, 1190, 480], ruhig: true, dreh: -32, kopf: [[0, -26], [.5, -26], [1.0, 6]], look: [[0, -.5, .1], [.5, -.5, .1], [.8, 0, .7]], emo: 'deadpan', arms: { L: [-.05, .42, 'grip', 0, 'front'], R: [-.1, .5, 'grip', 0, 'front'] }, hold: { L: { p: 'e4b_heft', under: false, x: 40, y: -10, s: .9 } }, noblink: true }); });
  // 10 "sogar Lehrerin." Ihr Heft: jeden Tag dieselbe Aufgabe. Sie macht den Haken. Stehen lassen.   [kein Kulissenbedarf ausser unscharfem Gartenzaun s6; Heft im Vordergrund gezeichnet]
  S([6, 'sogar'], T, k => { const h = k.w('Lehrerin') + .1; k.cam([960, 540, 1.02]); k.sfx('paper', h, .3); const n = 3 + k.kf([[h, 0], [h + .3, 1, 'lin']]);
    k.prop('e4b_seite', { at: [960, 540, 660], n, rot: -4 }); });

  // =====================================================================================================================
  // SZENE B, Kindergarten. DU D = (0,-.1), Erzieherin hockt rechts. Achse: DU links, sie rechts.
  const KG = 'e4b_kindergarten_a', f = id => ({ fahrt: 'e4b_kindergarten_' + id }), D = [0, -.1], E = [.92, -.02], HAUT = CAST.erzieherin.skin, SCHUH = CAST.du4.shoes;
  const drei = (o = {}) => ({ R: { p: 'e4b_drei', haut: HAUT, under: false, s: 1.05, ...o } });
  const erz = (k, o) => k.actor('erzieherin', { welt: E, zu: D, ruhig: true, legs: 'crouch', emo: 'smile', arms: { R: [.02, .1, 'fist', 0, 'front', undefined, .92], L: [.05, .8, 'relax', 0, 'front', undefined, .3] }, hold: drei(), ...o });
  const kinder = (k, o = {}) => { // sitzen hinten auf dem Boden; im Totalen rechts und links von DU, nie hinter einem Kopf
    k.actor('kiga2', { welt: [1.75, 1.55], blick: -170, ruhig: true, legs: 'sitfloor', emo: 'neutral', look: [-.2, .7], arms: 'front', ...o }); k.actor('kiga4', { welt: [-2.0, .55], blick: -150, ruhig: true, legs: 'sitfloor', emo: 'neutral', look: [.2, .7], arms: 'front', ...o }); };
  // Kalle draussen am Fenster: hoch = 0 (unter der Fensterbank) .. 1 (steht). Nur im Glas sichtbar.
  const kalle = (k, hoch, o = {}) => glas(k, () =>
    k.actor('kalle', { welt: [-2.6, 2.69, -.02 - 1.3 * (1 - hoch)], zu: [.5, -1.7], ruhig: true, noblink: true, emo: 'deadpan', schatten: 0, dick: .3, tiefe: -.1, ...o }));

  // Kuchenteller vor Kalle, h = 0 (unter der Fensterbank) .. .3 (steht drauf) .. 1 (vor der Brust)
  const glas = (k, fn) => { const q = [[-3.52, 2.38], [-1.98, 2.38], [-1.98, 1.005], [-3.52, 1.005]].map(([x, z]) => k.p3(x, 2.7, z)), c = k.ctx; c.save(); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.clip(); fn(); c.restore(); };
  const teller = (k, h, hinten) => { hinten(); glas(k, () => k.prop('e4b_kuchen', { welt: [-2.5, 2.66, 1.0], hoch: h < .3 ? -.3 + h * 1.15 : .045 + (h - .3) * .12, s: .85, schatten: 0, tiefe: -.12, hand: h > .3 && CAST.kalle.skin })); };

  // 11 Totale: Raum, Kinder, die Erzieherin geht vor DU in die Hocke
  S(7, KG, f('k1'), k => { k.mood('gemuetlich'); k.weg([0, .7, 'lin']); kinder(k);
    erz(k, { legs: [[0, 'stand'], [.35, 'crouch']], arms: HAENGT, hold: null }); du(k, { welt: D, blick: [[0, 60], [.5, 10]] }); });
  // 12 Profil nah: Drei Finger, genau vor die Nase. DU schielt.
  S([7, 'die'], KG, f('k2'), k => { const h = k.w('drei') - .3, n = k.w('Nase'); k.weg([0, .8, 'lin']); k.schaerfe(2.2, 6); k.sfx('swish', h, .25);
    erz(k, { arms: [[0, { R: [.1, .85, 'relax', 0, 'front', undefined, .3], L: [.05, .8, 'relax', 0, 'front', undefined, .3] }], [h, { R: [.02, .1, 'fist', 0, 'front', undefined, .92], L: [.05, .8, 'relax', 0, 'front', undefined, .3] }]], hold: k.t > h + .14 ? drei() : null });
    du(k, { welt: D, blick: 4, look: [[0, .3, -.4], [h + .15, .3, -.4], [h + .35, .5, .1]], pitch: [[0, -.3], [n - .1, -.3], [n + .15, 0]], noblink: true }); });
  // 13 Ueber DUs Schulter: "Na, wie viele sind das?"
  S(8, KG, f('k3'), k => { k.weg([.45, 1, 'lin']); k.schaerfe(2.6, 5); erz(k, { emo: 'smile', tilt: [[.4, 0], [.9, 7]], look: [-.1, .3], arms: { R: [.12, .34, 'fist', 0, 'front', undefined, .85], L: [.05, .8, 'relax', 0, 'front', undefined, .3] } }); du(k, { welt: D, zu: E, weich: 3 }); });
  // 14 "Sechs." Ohne nachzudenken. Stehen lassen: die drei Finger bleiben oben.
  S(9, KG, f('k2'), k => { k.weg(.9); k.schaerfe(2.2, 6); erz(k, { emo: [[0, 'smile'], [.85, 'deadpan']], noblink: true }); du(k, { welt: D, blick: 4, look: [.4, -.35], emo: 'deadpan', noblink: true }); });

  // SZENE C, Zuschauer-Aufruf
  // 15 DU dreht den Kopf zu uns. Hinten haelt sie weiter drei Finger hoch und zaehlt nach.
  const ZAEHLT = { R: [.0, .05, 'fist', 0, 'front', undefined, .7], L: [-.2, .1, 'point', 0, 'front', undefined, .62] }, KAM = [1.05, -1.75];
  S(10, KG, f('k4'), k => { const b = k.w('unter'); k.weg([0, .6, 'lin']); k.schaerfe(2.3, 6); kinder(k); erz(k, { welt: [.95, .75], zu: [.1, -.3], arms: ZAEHLT, look: [-.1, .3], emo: 'think', noblink: true });
    du(k, { welt: D, blick: [[0, 6], [.3, 6], [1.0, -14]], kopf: [[0, 0], [.2, 0], [.75, -44, 'io']], look: [[0, 0, 0], [b, 0, 0], [b + .15, 0, .8], [b + 1, 0, .8], [b + 1.15, 0, 0]], emo: 'deadpan', noblink: k.t > .8 }); });
  // 16 "Los, jetzt gleich." Vom Boden aus, da wo deine Fuesse sind: DU beugt sich drueber und guckt nach.
  S([10, 'Los'], KG, f('k8'), k => { const j = k.w('gleich'); k.weg([0, .9, 'lin']); k.schaerfe(2, 5);
    du(k, { welt: D, zu: [.55, -1.35], emo: 'deadpan', noblink: true, lean: [[0, 0], [.5, 5]], tilt: [[0, 0], [.5, 9]], pitch: .5, look: [[0, .5, .9], [.35, .5, .9], [.45, -.4, .9], [j, -.4, .9], [j + .1, 0, .15]], arms: 'behind' }); });
  // 17 "Ich warte." DU sitzt schon und wartet. Hinten taucht Kalle am Fenster auf.
  const SITZ = [-.05, -.1], sitzt = (k, o = {}) => { const w = o.wink || 0; for (const [x, y, r] of [[.42, .02, 8], [.66, .16, 8]]) k.prop('e4b_schuh', { welt: [SITZ[0] + x, SITZ[1] + y], s: .95, rot: 0, f: SCHUH, flip: r < 0 });
    return du(k, { welt: SITZ, zu: KAM, sp: { shoes: 'none' }, legs: 'sitfloor', arms: 'lap', emo: 'deadpan', noblink: true, front: o.ohne ? undefined : (c, i) => { for (const d of [-1, 1]) { c.save(); c.translate(d * 62, 6); c.rotate(d * .2); c.scale(-d * .98, .98); P.draw(c, 'e4b_sohle', { wink: d > 0 ? w : 0 }); c.restore(); } }, ...o }); };
  S([10, 'Ich'], KG, f('k5'), k => { const h = k.we('warte') + .1; k.weg([0, .4, 'lin']); k.cam([960, 430, 1.2]); k.schaerfe(2.6, 4); k.mood('keine'); kalle(k, k.kf([[h, 0], [h + .9, 1, 'io']])); sitzt(k, { ohne: true }); });
  // 18 Stille, Totale: Alle warten auf dich. Keiner ruehrt sich.
  S([10, 'warte'], KG, { ...f('k1'), off: 1.35 }, k => { k.weg(.7); k.sfx('tick', .3, .35); k.sfx('tock', .95, .35); const zu = [2.05, -3.4]; kinder(k, { zu, blick: undefined, look: [0, 0], emo: 'neutral', arms: 'lap', noblink: true }); kalle(k, 1, { zu });
    erz(k, { welt: [.95, .5], zu, emo: 'deadpan', noblink: true, arms: { R: [.66, -.12, 'fist', 0, 'front', undefined, .3], L: [.05, .8, 'relax', 0, 'front'] } }); sitzt(k, { zu }); });
  // 19 "Schwarz?" Zwei schwarze Sohlen, dahinter DU. Ein Zeh zuckt.
  S(11, KG, f('k5'), k => { k.mood('gemuetlich'); k.weg([.6, 1, 'lin']); k.schaerfe(2.4, 5); const z = k.w('Schwarz') + .5; kalle(k, 1); sitzt(k, { wink: 14 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (k.t - z) / .5)) * Math.PI * 2)), look: [[0, 0, .8], [z - .1, 0, .8], [z + .05, 0, 0]], pitch: [[0, .5], [z - .1, .5], [z + .2, 0]] }); });
  // 20 "Dann schreib in die Kommentare," DU dreht den Kopf zum Fenster. Kalle hebt schweigend einen Teller.
  S([11, 'Dann'], KG, f('k7'), k => { const b = k.w('schreib'); k.weg([0, .7, 'lin']); k.schaerfe(2.6, 3); teller(k, k.kf([[0, 0], [b, 0], [b + .5, 1]]), () => kalle(k, 1, { zu: SITZ }));
    sitzt(k, { zu: undefined, blick: -62, kopf: [[0, 0], [.1, 0], [.75, -82, 'io']], look: [[0, 0, 0], [.1, 0, 0], [.25, -.5, -.3]] }); });
  // 21 "was deine Nachbarn dazu sagen." Ein Nachbar. Er sagt: Kuchen. Stellt ihn auf die Fensterbank und taucht ab, der Teller bleibt.
  S([11, 'was'], KG, f('k6'), k => { const n = k.w('Nachbarn'), a = k.le(11) + .06; k.weg([0, .6, 'lin']); k.sfx('click', n + .42, .35); teller(k, k.kf([[0, 1], [n, 1], [n + .45, .3, 'io']]), () => kalle(k, k.kf([[0, 1], [a, 1], [a + .5, 0, 'in']]), { look: [0, .1] })); });
};
