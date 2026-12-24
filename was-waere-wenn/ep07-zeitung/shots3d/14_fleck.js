// Kapitel 14 - Fleck (Donnerstag). Das leiseste Kapitel: Jule fehlt. Fahrten: sets/fahrten/e7_tor.py (d_tot, d_nah, t_boden, t_prof), kueche e2k4/5/7, klasse e2k1.
// Welt am Tor: Kasten (.55, 4.72), Rad (-1.45, 4.55), Tasche (.1, 4.35), dazwischen der Fleck; er bleibt in allen Shots an derselben Stelle.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 14), { Z, A } = H, { P, shape, line, rr, poly, smooth, col } = T, DU = require('../cast.js').du14, SCHUH = DU.shoes, HOSE = DU.pants, D = Math.PI / 180;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), es = u => { u = cl(u); return u * u * (3 - 2 * u); };

  // ---------- Tor: feste Plaetze ----------
  const FLECK = [.15, 3.88, .14], TASCHE = [.1, 4.35, .14], RAD = [-1.45, 4.55, .14];
  const klappe = (k, o = {}) => k.prop('e7_klappe', { welt: [.55, 4.58, 1.21], schatten: 0, ...o });
  const rad = k => k.prop('e7_rad', { welt: RAD, blick: 0, staender: 1, schloesser: 2 });
  const tasche = k => k.prop('e7_tasche', { welt: TASCHE, art: 'liegt', offen: 1 });
  const ohne = (k, a = .88) => { klappe(k); H.fleck(k, FLECK, { richtung: 168, a }); rad(k); tasche(k); };
  const FRUEH = '#cfd3e4'; // Morgenschatten vor dem Haus: nur so hebt sich der cremefarbene Fleck vom hellen Pflaster ab

  // ---------- eigene Requisiten ----------
  // Zaun, Mauer und Gehweg flach gemalt, Hintergrund fuer das Rad gross
  P.reg('e7c_fleck_zaun', c => { c.fillStyle = col('#8fbf74'); c.fillRect(-1300, -900, 2600, 1100); for (let i = 0; i < 16; i++) shape(c, poly([[-1240 + i * 165, 210], [-1240 + i * 165, -350], [-1187 + i * 165, -430], [-1134 + i * 165, -350], [-1134 + i * 165, 210]]), '#e6e2dc', { lw: 8, ink: 'rgba(42,20,104,.5)', shW: 22 }); shape(c, rr(-1300, -80, 2600, 60, 6), '#d8d3cc', { lw: 8, ink: 'rgba(42,20,104,.5)', shW: 14 }); shape(c, rr(-1300, 190, 2600, 54, 8), '#cdbfa8', { lw: 8, ink: 'rgba(42,20,104,.5)', shW: 16 });
    for (let i = 0; i < 8; i++) shape(c, rr(-1280 + i * 330, 246, 322, 130, 14), i % 2 ? '#a98f74' : '#b59a7d', { lw: 7, ink: 'rgba(42,20,104,.45)', shW: 24 }); c.fillStyle = col('#aca596'); c.fillRect(-1300, 376, 2600, 700); line(c, [[-1300, 378], [1300, 378]], 8, 'rgba(42,20,104,.45)'); for (let i = 0; i < 9; i++) line(c, [[-1000 + i * 270, 380], [-1260 + i * 330, 700]], 6, 'rgba(80,66,60,.4)'); line(c, [[-1300, 500], [1300, 500]], 6, 'rgba(80,66,60,.4)'); });
  // DUs Turnschuh von oben (Blick an sich herunter): Spitze oben, Ursprung = Spitze
  P.reg('e7c_fleck_schuh', c => { c.save(); c.filter = 'blur(12px)'; c.fillStyle = 'rgba(60,45,90,.35)'; c.beginPath(); c.ellipse(16, 175, 112, 190, 0, 0, 7); c.fill(); c.restore(); const v = q => { q.moveTo(0, 0); q.bezierCurveTo(70, 0, 98, 60, 92, 150); q.lineTo(84, 330); q.lineTo(-84, 330); q.lineTo(-92, 150); q.bezierCurveTo(-98, 60, -70, 0, 0, 0); q.closePath(); };
    shape(c, v, '#ffffff', { lw: 13, shW: 20 }); shape(c, q => { q.moveTo(0, 62); q.bezierCurveTo(52, 62, 72, 100, 70, 160); q.lineTo(68, 330); q.lineTo(-68, 330); q.lineTo(-70, 160); q.bezierCurveTo(-72, 100, -52, 62, 0, 62); q.closePath(); }, SCHUH, { lw: 9, shW: 20 }); for (let i = 0; i < 4; i++) { line(c, [[-34, 128 + i * 36], [34, 128 + i * 36]], 20); line(c, [[-34, 128 + i * 36], [34, 128 + i * 36]], 11, '#ffffff'); }
    shape(c, poly([[-104, 262], [104, 262], [132, 1000], [-132, 1000]]), HOSE, { lw: 13, shW: 34 }); line(c, [[-100, 296], [100, 296]], 6, 'rgba(20,14,60,.4)'); });

  // 1 Kurz vor sechs. Alles wie immer
  Z(1, 'TO.d_tot', k => { klappe(k, { winkel: 45 }); rad(k); H.jule(k, [-.2, 4.2, .14], 60, { extra: { tasche: 1 }, arms: { L: [.2, .8, 'relax'], R: [.3, .3, 'grip', 0, 'front', undefined, .7] } }); k.sfx('wind', .1, .2); }, { weg: [0, .5, 'aus'], mood: 'keine' });
  // 2 Klapp. Hinter der Welle ist der Satz wahr: ihre Finger sind weg
  H.bild(2, k => { const t0 = Math.max(.1, k.w('Klapp')), q = H.schnapp(t0, 60), u = cl((k.t - t0) / .6), x = -210 + 2340 * u, m = (von, bis, o) => k.draw(c => { c.save(); c.beginPath(); c.rect(von, -200, bis - von, 1500); c.clip(); c.translate(960, 540); const v = {}; for (const i in q) v[i] = T.kf(q[i], k.t); P.draw(c, 'e7_kastennah', { ...v, rad: 1, nacht: 1, ...o }, k.t); c.restore(); }, true);
    m(-300, x, {}); m(x, 2300, { finger: 'jule', fp: 3 }); H.welle(k, t0); }, { cam: [960, 540, 1] });
  // 3 Der Kasten allein, ueber "Sonst nichts" hinweg: niemand sagt Au
  Z(2, 'TO.d_nah', k => { klappe(k); }, { off: 1.0, weg: .5 });
  // 4 Totale, genau der Ausschnitt vom Anfang, nur ohne sie
  Z(3, 'TO.d_tot', k => { ohne(k, .3); }, { off: .9, weg: .5 });

  // ---------- Kueche ----------
  const LEHNE = { L: [.12, .62, 'relax', 0, 'front', undefined, .6], R: [.12, .62, 'relax', 0, 'front', undefined, .6] };
  const SATZ = ['Jule', 'kann', 'mir', 'ab', 'heute', 'wirklich', 'gestohlen', 'bleiben']; // steht vorne auf Zeitung 17
  // 5 Papa und Mama sitzen VOR dir. DU dreht sich zur Sicherheit einmal um: nur Wand
  Z(4, 'KU.e2k7', k => { const v = k.w('vor'); H.uhr(k, [1.9, 2.38, 2.5], 7, 15, .2, { art: 'wand' }); H.sitz(k, 'mama', { welt: [2.55, 1.5, 0], blick: -130, z: .46 }, { arms: LEHNE, look: [0, .3] }); H.sitz(k, 'papa', H.PL.KU.PAPA, { arms: LEHNE, look: [0, .3] });
    H.sitz(k, 'du14', H.PL.KU.DU, { arms: LEHNE, blick: [[v - 1.5, 0], [v - .8, -45], [v - .1, -45], [v + .6, 0]], kopf: [[v - 1.6, 0], [v - .85, -72], [v - .1, -72], [v + .6, 0]] }); k.sfx('sip', .3, .3); }, { weg: [.8, 1, 'lin'], mood: 'gemuetlich' });
  // 6 Rueckseite: hinter -> zu
  H.bild(5, k => { H.voll(k, 'e7_rueckseite', { alt: 'hinter', neu: 'zu', hand: 'JULE', y: 520, rot: -2, s: [[0, 1], [2.6, 1.04, 'lin']], strich: [[.55, 0], [.9, 1, 'lin']], rein: [[.91, 0], [1.16, 1, 'lin']] }); k.sfx('swish', .55, .2); k.sfx('plopp', .93, .25); }, { grund: 'holz' });
  // 7 Papa stutzt, dreht das Blatt, sucht die Fortsetzung ("Zu was denn?" laeuft hier weiter)
  // Blatt vor der Brust, Mitte = Punkt (x, y) neben den Haenden; Daumen liegen obenauf
  const daumen = (c, x, y, rot, z, haut) => { c.save(); c.translate(x, y); c.rotate(rot * D); c.scale(z, z); shape(c, rr(-13, -34, 26, 62, 13), haut, { lw: 7, shW: 8 }); line(c, [[-5, -24], [5, -24]], 5, 'rgba(255,255,255,.55)'); c.restore(); };
  const halten = (k, f, w, dx, dy, s, o, mehr) => k.draw(c => { const z = f.ppm / 400 * s, x = (f.handL[0] + f.handR[0]) / 2 + dx * f.ppm, y = (f.handL[1] + f.handR[1]) / 2 + dy * f.ppm; c.save(); c.translate(x, y); c.rotate(-3 * D); c.save(); c.scale(z * Math.max(.05, Math.abs(Math.cos(w * Math.PI))), z); P.draw(c, 'e7_zeitung', { seite: w > .5 ? 'h' : 'v', ecke: 0, ...o }, k.t); c.restore(); mehr(c, z); c.restore(); });
  Z([5, 'zu'], 'KU.e2k4', k => { H.welle(k, .02, { rueck: 1 }); const a = .3;   /* Welle erst hier, damit das neue Wort frei stehen bleibt */ const f = H.sitz(k, 'papa', H.PL.KU.PAPA, { arms: H.BEIDE(.62, .75), look: [[0, 0, .7], [a + .5, 0, .7], [a + .8, .3, .9], [a + 1.3, -.3, .9]], pitch: .2, noblink: true }); const w = es((k.t - a) / .45), q = Math.max(.12, Math.abs(Math.cos(w * Math.PI))); halten(k, f, w, -.06, .1, 1.1, { satz: SATZ, alt: 'hinter', neu: 'zu' }, (c, z) => { daumen(c, 72 * z * q, -10 * z, -70, z, k.E.cast.papa.skin); daumen(c, -72 * z * q, -10 * z, 70, z, k.E.cast.papa.skin); }); k.sfx('paper', a, .35); }, { weg: .5 });
  // 8 Vorne, unten rechts: glatt
  H.bild(7, k => { const n = k.w('Knick'); H.voll(k, 'e7_zeitung', { fein: 1, seite: 'v', ecke: 0, satz: SATZ, s: [[0, 6], [n - .1, 11]], x: [[0, 960], [n - .1, 420]], y: [[0, 380], [n - .1, -260]], rot: -2 }); }, { grund: 'holz', cam: [960, 540, 1] });
  // 9 DU nickt zufrieden. Der Daumen streicht trotzdem ueber die Ecke, wo nichts ist
  Z([7, 'Endlich'], 'KU.e2k5', k => { const w = [.0, .6, 'grip', 0, 'front', undefined, .75], u = Math.sin(Math.min(1, Math.max(0, (k.t - .15) / .75)) * 6.283); const f = H.sitz(k, 'du14', H.PL.KU.DU, { arms: { L: w, R: w }, look: [0, .6], pitch: [[.15, .1], [.4, .4], [.7, .1]] }); halten(k, f, 1, .06, -.1, 1.1, { alt: 'hinter', neu: 'zu' }, (c, z) => { daumen(c, 72 * z, 0, -70, z, DU.skin); daumen(c, (-58 + u * 9) * z, (84 + u * 9) * z, 45, z * 1.15, DU.skin); }); }, { weg: .5 });

  // ---------- Vor dem Tor ----------
  // 10 Jules Tasche, Riemen offen
  Z(8, 'TO.t_boden', k => { ohne(k, .45); }, { weg: .5, mood: 'pause', tint: FRUEH, cam: [1180, 640, 1.3] });
  // 11 Ihr Rad, zwei Schloesser
  H.bild([8, 'Am'], k => { const z = k.w('zwei'); H.voll(k, 'e7c_fleck_zaun', {}); k.draw(c => { c.fillStyle = 'rgba(60,45,90,.3)'; c.beginPath(); c.ellipse(960, 1000, 640, 34, 0, 0, 7); c.fill(); }, true); H.voll(k, 'e7_rad', { x: 960, y: 1000, s: 2.05, schloesser: 2, staender: 1 }); k.cam([[0, 960, 540, 1], [z - .5, 960, 540, 1], [z + .4, 950, 700, 1.25]]); }, { tint: FRUEH });
  // 12 Dazwischen: ihr Umriss. Kamera steht
  Z(9, 'TO.t_boden', k => { ohne(k); }, { weg: .5, tint: FRUEH });
  // 13 DU steht davor
  Z([9, 'bleibt'], 'TO.t_prof', k => { ohne(k); H.du(k, [1.15, 3.85, .14], 190, { look: [0, .9], pitch: .4, noblink: true }); }, { weg: [0, .5, 'lin'], tint: FRUEH });
  // 14 Die Schuhspitze geht nicht hinein
  Z([9, 'abhängt'], 'TO.t_boden', k => { ohne(k); const v = k.kf([[.08, 0], [.32, 1], [.36, 1], [.62, -.2]]); H.voll(k, 'e7c_fleck_schuh', { x: 1490, y: 945, rot: -48, s: .7 }); H.voll(k, 'e7c_fleck_schuh', { x: 1325 - 130 * v, y: 1000 - 104 * v, rot: -48, s: .7 }); }, { weg: .5, tint: FRUEH });

  // ---------- Schule ----------
  Z(10, 'KL.e2k1', k => { A(k, 'mit1', [-1.55, 1.95, 0], -90, { legs: 'sit', seat: 150 }); H.sitz(k, 'du14', H.PL.KL.DU, { look: [[.5, 0, .6], [.9, .6, .7]] }); H.fleck(k, [.42, .62, 0], { lage: 'sitzt', dreh: -62, seat: 150, a: .85 }); }, { weg: .5 });
  H.bild([10, 'Und'], k => { H.voll(k, 'e7_klassenfoto', { fleck: 1, luft: 120 }); const g = k.w('gleich'); k.cam([[0, 960, 540, 1], [g - .1, 960, 540, 1.03, 'lin'], [g + 1.2, 975, 610, 2.05]]); }, { grund: 'holz' });
};
