// Kapitel 14 - Fleck (Donnerstag). Das leiseste Kapitel: Jule fehlt. Fahrten: sets/fahrten/e7_tor.py (d_tot, d_nah, t_boden, t_prof), kueche e2k4/5/7, klasse e2k1.
// Welt am Tor: Kasten (.55, 4.72), Rad (-1.45, 4.55), Tasche (.1, 4.35), dazwischen der Fleck; er bleibt in allen Shots an derselben Stelle.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 14), { Z, A } = H, { P, shape, line, rr, poly, smooth, col } = T, DU = require('../cast.js').du14, SCHUH = DU.shoes, HOSE = DU.pants, D = Math.PI / 180;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), es = u => { u = cl(u); return u * u * (3 - 2 * u); };

  // ---------- Tor: feste Plaetze ----------
  const FLECK = [.15, 3.88, .14], TASCHE = [.1, 4.35, .14], RAD = [-1.45, 4.55, .14];
  P.reg('e7c_fleck_klappe', (c, o, t) => P.draw(c, 'e7_klappe', { ...o, hoch: 62 }, t)); // laenger: verdeckt die zweite Feder im 3D-Modell
  const klappe = (k, o = {}) => k.prop('e7c_fleck_klappe', { welt: [.55, 4.58, 1.21], schatten: 0, ...o });
  // Rad in seiner echten Ebene am Zaun (als Tafel zur Kamera schwebte ein Reifen), Aufstandsschatten unter beiden Reifen
  const rad = k => k.draw(c => { const q = x => k.p3(RAD[0] + x / 400, RAD[1], RAD[2]), a = q(-196), b = q(204), m = q(0), h = k.p3(RAD[0], RAD[1], RAD[2] + 1);
    for (const p of [a, b]) { c.save(); c.filter = `blur(${(p.ppm * .012).toFixed(1)}px)`; c.fillStyle = 'rgba(36,22,70,.6)'; c.beginPath(); c.ellipse(p.x + p.ppm * .03, p.y, p.ppm * .17, p.ppm * .045, Math.atan2(b.y - a.y, b.x - a.x), 0, 7); c.fill(); c.restore(); }
    c.save(); c.transform((b.x - a.x) / 400, (b.y - a.y) / 400, (m.x - h.x) / 400, (m.y - h.y) / 400, m.x, m.y); c.translate(0, 5); P.draw(c, 'e7_rad', { staender: 1, schloesser: 2 }, 0); c.restore(); });
  // Ein Blatt: faellt oder rutscht; weg = [[t, x, y, z], ...], rot in Grad
  P.reg('e7c_fleck_blatt', c => { shape(c, smooth([[-26, 0], [-10, -13], [14, -11], [30, 0], [14, 11], [-10, 12]]), '#d99a3a', { lw: 5, sh: false }); line(c, [[-34, 2], [22, 0]], 4, 'rgba(90,50,10,.6)'); });
  const laub = (k, weg, rot, s = 1, flach = .55) => k.draw(c => { const p = k.p3(...[1, 2, 3].map(i => T.kf(weg.map(q => [q[0], q[i], q[4] || 'io']), k.t))), z = p.ppm / 400 * s; c.save(); c.translate(p.x, p.y); c.scale(z, z * flach); c.rotate(T.kf(rot, k.t) * D); P.draw(c, 'e7c_fleck_blatt', {}, k.t); c.restore(); });
  const tasche = k => k.prop('e7_tasche', { welt: TASCHE, art: 'liegt', offen: 1 });
  const ohne = (k, a = .88) => { klappe(k); if (a) H.fleck(k, FLECK, { richtung: 168, a }); rad(k); tasche(k); };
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
  Z(2, 'TO.d_nah', k => { klappe(k, { zitter: Math.exp(-k.t * 5) * Math.cos(k.t * 45) }); laub(k, [[0, -.15, 4.2, 1.62], [.9, .1, 4.2, 1.2, 'lin'], [1.75, -.1, 4.2, .8, 'lin']], [[0, -20], [.9, 35], [1.75, -25]], .8, .8); }, { off: 1.0, weg: .5 });
  // 4 Totale, genau der Ausschnitt vom Anfang, nur ohne sie
  Z(3, 'TO.d_tot', k => { ohne(k, .3); laub(k, [[0, 1.0, 3.75, .15], [.95, 1.35, 3.7, .15, 'out']], [[0, 0], [.95, 70, 'out']], 1.6); }, { off: .9, weg: .5 });

  // ---------- Kueche ----------
  const LEHNE = { L: [.12, .62, 'relax', 0, 'front', undefined, .6], R: [.12, .62, 'relax', 0, 'front', undefined, .6] };
  const SATZ = ['Jule', 'kann', 'mir', 'ab', 'heute', 'wirklich', 'gestohlen', 'bleiben']; // steht vorne auf Zeitung 17
  // 5 Papa und Mama sitzen VOR dir. DU dreht sich zur Sicherheit einmal um: nur Wand
  Z(4, 'KU.e2k7', k => { const v = k.w('vor'); H.uhr(k, [1.9, 2.38, 2.5], 7, 15, .2, { art: 'wand' }); H.sitz(k, 'mama', { welt: [2.55, 1.5, 0], blick: -130, z: .46 }, { arms: LEHNE, look: [0, .3] }); H.sitz(k, 'papa', H.PL.KU.PAPA, { arms: LEHNE, look: [0, .3] });
    H.sitz(k, 'du14', H.PL.KU.DU, { arms: LEHNE, blick: [[v - 1.5, 0], [v - .8, -45], [v - .1, -45], [v + .6, 0]], kopf: [[v - 1.6, 0], [v - .85, -72], [v - .1, -72], [v + .6, 0]] }); k.sfx('sip', .3, .3); }, { weg: [.8, 1, 'lin'], mood: 'gemuetlich' });
  // 6 Rueckseite: hinter -> zu
  H.bild(5, k => { H.voll(k, 'e7_rueckseite', { alt: 'hinter', neu: 'zu', hand: 'JULE', y: 520, rot: -2, s: [[0, 1], [2.6, 1.04, 'lin']], strich: [[.55, 0], [.9, 1, 'lin']], rein: [[.91, 0], [1.16, 1, 'lin']] }); k.sfx('swish', .55, .2); k.sfx('plopp', .93, .25); }, { grund: 'holz' });
  // 7 Papa stutzt, dreht das Blatt, sucht die Fortsetzung ("Zu was denn?" laeuft hier weiter)
  // Blatt in der Hand: der Rand liegt in der sichtbaren (nahen) Hand, der Daumen waechst aus ihr heraus aufs Blatt. d = Seite des Blatts (-1 links der Hand, 1 rechts), hoch = Griffhoehe am Rand (Einheiten ab Blattmitte), strich = Daumen wandert
  const halten = (k, f, w, d, s, hoch, haut, o, strich = 0) => k.draw(c => { const z = f.ppm / 400 * s, h = f['hand' + (f.nah || 'R')], q = Math.max(.06, Math.abs(Math.cos(w * Math.PI))); c.save(); c.translate(h[0], h[1]); c.save(); c.rotate(-3 * D); c.translate(d * 62 * z * q, -hoch * z); c.scale(z * q, z); P.draw(c, 'e7_zeitung', { seite: w > .5 ? 'h' : 'v', ecke: 0, ...o }, k.t); c.restore();
    c.scale(z * d, z); shape(c, T.ell(-14, 6, 25, 23), haut, { lw: 7, shW: 8, hi: false }); c.save(); c.translate(-12, -4); c.rotate((-14 + strich * 26) * D); shape(c, rr(-8, -11, 50, 22, 11), haut, { lw: 7, shW: 6 }); c.fillStyle = col(haut); c.fillRect(-9, -7, 16, 14); line(c, [[30, -4], [35, -4]], 5, 'rgba(255,255,255,.6)'); c.restore(); c.restore(); });
  Z([5, 'zu'], 'KU.e2k4', k => { H.welle(k, .02, { rueck: 1 }); const a = .3;   /* Welle erst hier, damit das neue Wort frei stehen bleibt */ const f = H.sitz(k, 'papa', H.PL.KU.PAPA, { arms: H.BEIDE(.62, .75), look: [[0, 0, .7], [a + .5, 0, .7], [a + .8, .3, .9], [a + 1.3, -.3, .9]], pitch: .2, noblink: true }); halten(k, f, es((k.t - a) / .45), -1, 1.1, 10, k.E.cast.papa.skin, { satz: SATZ, alt: 'hinter', neu: 'zu' }); k.sfx('paper', a, .35); }, { weg: .5 });
  // 8 Vorne, unten rechts: glatt
  H.bild(7, k => { const n = k.w('Knick'); H.voll(k, 'e7_zeitung', { fein: 1, seite: 'v', ecke: 0, satz: SATZ, s: [[0, 6], [n - .1, 11]], x: [[0, 960], [n - .1, 420]], y: [[0, 380], [n - .1, -260]], rot: -2 }); }, { grund: 'holz', cam: [960, 540, 1] });
  // 9 DU nickt zufrieden. Der Daumen streicht trotzdem ueber die Ecke, wo nichts ist
  Z([7, 'Endlich'], 'KU.e2k5', k => { const w = [.0, .74, 'grip', 0, 'front', undefined, .75], u = Math.sin(Math.min(1, Math.max(0, (k.t - .15) / .75)) * 6.283); const f = H.sitz(k, 'du14', H.PL.KU.DU, { arms: { L: w, R: w }, look: [.25, 1], noblink: true, pitch: [[.12, -.12], [.42, .42], [.78, -.05]] }); halten(k, f, 1, 1, 1, 58, DU.skin, { alt: 'hinter', neu: 'zu' }, u); }, { weg: .5 });

  // ---------- Vor dem Tor ----------
  // 10 Jules Tasche, Riemen offen
  Z(8, 'TO.t_boden', k => { ohne(k, 0); }, { weg: .5, mood: 'pause', tint: FRUEH, cam: [[0, 1110, 600, 1.15], [2.35, 1170, 650, 1.3, 'lin']] });
  // 11 Ihr Rad, zwei Schloesser
  H.bild([8, 'Am'], k => { const z = k.w('zwei'); H.voll(k, 'e7c_fleck_zaun', {}); k.draw(c => { c.fillStyle = 'rgba(60,45,90,.3)'; c.beginPath(); c.ellipse(960, 1000, 640, 34, 0, 0, 7); c.fill(); }, true); H.voll(k, 'e7_rad', { x: 960, y: 1000, s: 2.05, schloesser: 2, staender: 1 }); k.cam([[0, 960, 540, 1], [z + .4, 955, 690, 1.24, 'lin'], [k.d, 955, 700, 1.27, 'lin']]); }, { tint: FRUEH });
  // 12 Dazwischen: ihr Umriss. Kamera steht
  Z(9, 'TO.t_boden', k => { ohne(k); laub(k, [[0, .95, 4.05, .15], [.5, .95, 4.05, .15], [2.0, .62, 4.0, .15, 'out']], [[.5, 10], [2.0, -80, 'out']], 1); }, { weg: .5, tint: FRUEH });
  // 13 DU steht davor, am Fussende, und guckt hinunter (eigene Fahrt, damit Gesicht und Fleck zusammen im Bild sind)
  Z([9, 'bleibt'], 'TO.e7c_weit', k => { ohne(k); H.du(k, [.98, 3.85, .14], 200, { look: [-.4, 1], pitch: .5, noblink: true }); }, { weg: [0, 1, 'lin'], tint: FRUEH });
  // 14 Die Schuhspitze geht nicht hinein
  Z([9, 'abhängt'], 'TO.t_boden', k => { ohne(k); laub(k, [[0, .62, 4.0, .15], [9, .62, 4.0, .15]], [[0, -80], [9, -80]], 1); const v = k.kf([[.08, 0], [.32, 1], [.36, 1], [.62, -.2]]); H.voll(k, 'e7c_fleck_schuh', { x: 1490, y: 945, rot: -48, s: .7 }); H.voll(k, 'e7c_fleck_schuh', { x: 1325 - 130 * v, y: 1000 - 104 * v, rot: -48, s: .7 }); }, { weg: .5, tint: FRUEH });

  // ---------- Schule ----------
  Z(10, 'KL.e2k1', k => { A(k, 'mit1', [-1.55, 1.95, 0], -90, { legs: 'sit', seat: 150 }); H.sitz(k, 'du14', H.PL.KL.DU, { look: [[.5, 0, .6], [.9, .6, .7]] }); H.fleck(k, [.42, .62, 0], { lage: 'sitzt', dreh: -62, seat: 150, a: .85 }); }, { weg: .5 });
  H.bild([10, 'Und'], k => { H.voll(k, 'e7_klassenfoto', { fleck: 1, luft: 120 }); const g = k.w('gleich'); k.cam([[0, 960, 540, 1], [g - .1, 960, 540, 1.03, 'lin'], [g + 1.2, 975, 610, 2.05]]); }, { grund: 'holz' });
};
