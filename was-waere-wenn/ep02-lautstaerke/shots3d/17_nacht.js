// Kapitel 17 nacht: Nicht schlafen. Der benutzte Becher. Um sieben auf null. Neue Karte. (ernst, ruhig)
module.exports = (S, L) => {
  const { P, shape, line, rr, ell, poly, smooth, col, Look } = L, E2 = require('./_ep2.js')(L), { txt } = E2, B = require('./_b.js');
  const HAUT = '#e9b48a', PULLI = '#1f9d8f';
  // Haltungen: Haende auf dem Tisch / im Schoss
  const T = { L: [.3, .5, 'relax', 0, 'front', 0, .5], R: [.12, .5, 'relax', 0, 'front', 0, .5] };
  const MOND = [.03, -.02, '#bcd0ff', .5], SONNE = [.03, -.02, '#ffd08a', .55];
  // Er sitzt noch genau so da wie in Kapitel 16: auf dem Handwagen mit den drei Matratzen
  const du = (k, o = {}) => B.handwagen(k, { welt: [.86, .62], blick: 180, matratzen: 3, rueck: .09, figur: 'du13', st: { blick: 0, emo: 'tired', arms: T, talk: 0, licht: MOND, ...o } }).figur;
  const weck = (k, o = {}) => k.prop('e2_wecker', { welt: [1.9, .42, .748], s: .5, zahl: 200, klemm: 1, zeit: '1:00', schatten: 0, ...o });
  const kanne = (k, o = {}) => k.prop('e2_kanne', { welt: [2.36, .5, .75], s: .62, becher: 2, schatten: 0, ...o });
  const nacht = (k, a = .5) => E2.nachtlicht(k, a);
  // Schein der Uhrziffern (nach nachtlicht aufrufen)
  const schein = (k, w, r = .45, a = .3) => k.screen(c => { const p = k.p3(w[0], w[1], w[2] + .13), g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * p.ppm); g.addColorStop(0, `rgba(255,150,60,${a})`); g.addColorStop(1, 'rgba(255,140,50,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
  const morgen = (k, a = .12) => k.screen(c => { c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = '#ffb45a'; c.fillRect(0, 0, 1920, 1080); });
  // Zeichnen flach auf dem Tisch, von seinem Platz aus gesehen (oben im Bild = +x); 400 Einheiten = 1 m
  const flach = (k, x, y, s, rot, fn) => k.draw((c, t) => { const p = (a, b) => k.p3(x + a, y + b, .75), o = p(0, 0), r = p(0, -.05), l = p(0, .05), u = p(.05, 0), d = p(-.05, 0), q = s / 40; c.save(); c.transform((r.x - l.x) * q, (r.y - l.y) * q, (d.x - u.x) * q, (d.y - u.y) * q, o.x, o.y); c.rotate(rot * Math.PI / 180); fn(c, t); c.restore(); });

  // Becher aus dem Kannendeckel, schraeg von oben; o.benutzt = Kakaorand
  P.reg('e2c_nacht_becher', (c, o) => {
    const ry = 20, body = k => { k.moveTo(-60, -104); k.lineTo(-47, -10); k.quadraticCurveTo(-44, 8, 0, 9); k.quadraticCurveTo(44, 8, 47, -10); k.lineTo(60, -104); k.closePath(); };
    c.save(); c.beginPath(); c.ellipse(14, 2, 66, 15, 0, 0, 7); c.fillStyle = 'rgba(20,16,60,.35)'; c.fill(); c.restore();
    shape(c, body, '#cfd8e6', { lw: 7, shW: 20 });
    c.save(); c.beginPath(); body(c); c.clip(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); poly([[-40, -100], [-26, -100], [-22, 10], [-33, 10]])(c); c.fill(); c.fillStyle = 'rgba(80,98,140,.32)'; c.fillRect(26, -110, 50, 130); c.fillStyle = '#3f7f78'; c.beginPath(); c.moveTo(-70, -34); c.quadraticCurveTo(0, -18, 70, -34); c.lineTo(70, -22); c.quadraticCurveTo(0, -6, -70, -22); c.closePath(); c.fill();
    if (o.benutzt) { c.fillStyle = '#6b3a22'; c.beginPath(); c.moveTo(4, -92); c.bezierCurveTo(6, -70, 3, -62, 5, -52); c.arc(9, -50, 5.5, Math.PI, 0, true); c.bezierCurveTo(13, -64, 16, -72, 17, -92); c.closePath(); c.fill(); }
    c.restore();
    shape(c, ell(0, -104, 60, ry), '#8b98b4', { lw: 7, sh: false });
    c.save(); c.beginPath(); c.ellipse(0, -104, 56, ry - 3, 0, 0, 7); c.clip();
    c.fillStyle = '#aab6cd'; c.fillRect(-60, -126, 120, 16);
    if (o.benutzt) { c.fillStyle = '#c3cbdb'; c.fillRect(-60, -126, 120, 44); // ausgetrunken: Kakaorand an der Wand, Rest am Boden
      c.beginPath(); c.moveTo(-58, -106); c.bezierCurveTo(-40, -119, 40, -119, 58, -106); c.lineTo(58, -98); c.bezierCurveTo(40, -112, 22, -106, 8, -109); c.bezierCurveTo(-12, -112, -34, -108, -58, -98); c.closePath(); c.fillStyle = '#7a4528'; c.fill(); c.fillStyle = 'rgba(122,69,40,.3)'; c.beginPath(); c.ellipse(0, -100, 52, 14, 0, 0, 7); c.fill(); }
    else { c.fillStyle = '#dbe3f0'; c.beginPath(); c.ellipse(0, -92, 44, 13, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-34, -112, 12, 3.5, -.35, 0, 7); c.fill(); }
    c.restore();
    c.beginPath(); c.ellipse(0, -104, 59, ry - 1, 0, 0, 7); c.lineWidth = 4; c.strokeStyle = '#f4f7fc'; c.stroke();
    if (o.benutzt) { c.beginPath(); c.ellipse(0, -104, 59, ry - 1, 0, 1.1, 1.62); c.lineWidth = 7; c.strokeStyle = '#6b3a22'; c.lineCap = 'round'; c.stroke(); }
    else { c.fillStyle = '#ffffff'; c.globalAlpha *= o.glanz === undefined ? 1 : o.glanz; c.beginPath(); const p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 19; p.push([-33 + Math.cos(a) * r, -70 + Math.sin(a) * r]); } poly(p)(c); c.fill(); }
  });
  // Kannendeckel mit den zwei Bechern, in der Hand gehalten
  P.reg('e2c_nacht_deckel', c => { shape(c, poly([[-34, 0], [34, 0], [29, -48], [-29, -48]]), '#e8ecf4', { lw: 7, shW: 12 }); shape(c, poly([[-31, -30], [31, -30], [27, -76], [-27, -76]]), '#d3dbe8', { lw: 7, shW: 12 }); line(c, [[-30, -32], [30, -32]], 5, '#3f7f78'); shape(c, ell(0, -76, 27, 8), '#9aa7c0', { lw: 5, sh: false }); });
  // Hand am Drehknopf (Ursprung = Knopfmitte)
  const hand = (c, a) => {
    c.save(); c.rotate(a); const F = (x1, y1, x2, y2, w) => { c.lineCap = 'round'; for (const [q, f] of [[w + 14, L.INK], [w, HAUT]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = q; c.strokeStyle = col(f); c.stroke(); } };
    F(300, 330, 420, 480, 118); line(c, [[372, 412], [640, 760]], 196); line(c, [[372, 412], [640, 760]], 178, PULLI); line(c, [[330, 452], [414, 372]], 34); line(c, [[330, 452], [414, 372]], 20, '#167a6f');
    F(262, 250, 40, 176, 48); F(270, 262, 92, 208, 46);
    shape(c, smooth([[196, 176], [300, 196], [372, 300], [352, 380], [262, 376], [186, 288]]), HAUT, { lw: 9, shW: 26 });
    F(272, 218, 196, 26, 50); F(296, 246, 214, 92, 48); c.restore(); };
  // Karte: Wort waechst mit dem Filzstift
  const WORT = 'Entschuldigung.', KB = 60 + WORT.length * 21;
  const karte = (c, u) => { P.draw(c, 'e2_karte', { text: '', b: KB }); c.save(); c.font = '44px Lilita'; const w = c.measureText(WORT).width; c.beginPath(); c.rect(-w / 2 - 6, -60, (w + 12) * u, 120); c.clip(); txt(c, WORT, 0, 2, 44, '#7a2440'); c.restore(); return -w / 2 + w * u; };
  const stift = (c, x, y) => { c.save(); c.translate(x, y); c.rotate(.5); line(c, [[0, -4], [0, 26]], 13); line(c, [[0, -4], [0, 26]], 6, '#7a2440'); line(c, [[0, 24], [0, 150]], 30); line(c, [[0, 24], [0, 150]], 21, '#c9405e'); c.restore(); };
  const schreibhand = (c, x, y) => { stift(c, x, y); c.save(); c.translate(x, y); const F = (x1, y1, x2, y2, w) => { c.lineCap = 'round'; for (const [q, f] of [[w + 9, L.INK], [w, HAUT]]) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineWidth = q; c.strokeStyle = col(f); c.stroke(); } };
    line(c, [[62, 190], [96, 520]], 112); line(c, [[62, 190], [96, 520]], 102, PULLI); F(44, 130, 60, 184, 58); shape(c, smooth([[4, 78], [48, 64], [92, 100], [92, 158], [40, 172], [2, 128]]), HAUT, { lw: 7, shW: 16 }); F(48, 84, -8, 60, 23); F(30, 118, -22, 84, 22); c.restore(); };
  const stifte = k => { flach(k, 1.8, .98, .34, -24, c => stift(c, 0, -80)); flach(k, 1.92, .3, .34, 0, c => { for (const [x, y, r, f] of [[0, 0, 10, '#8fc3e6'], [30, -46, -16, '#f0b64a'], [-24, 60, 28, '#f2e2b8']]) { c.save(); c.translate(x, y); c.rotate(r * Math.PI / 180); shape(c, rr(-60, -34, 120, 68, 6), f, { lw: 6, shW: 8 }); c.restore(); } }); };

  // ---- In dieser Nacht darfst du nicht schlafen ----
  S(1, 'kueche_a', { fahrt: 'kueche_e2c_na1' }, k => { k.mood('ruhig'); k.trans('fade', .5); k.weg([0, .75, 'lin']); du(k, { noblink: true }); weck(k, { zeit: '0:12' }); kanne(k); nacht(k, .45); schein(k, [1.9, .42, .75]); k.sfx('tick', .7, .3); k.sfx('tock', 1.7, .3); });
  S([1, 'Gegen'], 'kueche_a', { fahrt: 'kueche_e2c_na2' }, k => { k.weg([0, 1, 'lin']); du(k, { look: [[0, .1, .1], [1.2, -.4, .3]] }); weck(k, { zeit: '0:12' }); nacht(k, .45); schein(k, [1.9, .42, .75]); });
  S([1, 'Einmal'], 'strasse_a', { fahrt: 'strasse_e2c_na7' }, k => { k.weg(.5); k.cam([[0, 960, 540, 1.02], [k.d, 960, 520, 1.09, 'lin']]); nacht(k, .3); k.sfx('wind', .1, .3); });
  // ---- Ein Uhr. Drei Uhr. Fuenf Uhr. ----
  S(2, 'kueche_a', { fahrt: 'kueche_e2c_na4' }, k => { k.weg([0, .7, 'lin']); du(k, { look: [.5, .35], pitch: .15 }); weck(k, { welt: [2.0, .6, .748], zeit: '0:59' }); nacht(k, .45); schein(k, [2.0, .6, .75]); k.sfx('tick', .3, .35); k.sfx('tock', 1.3, .35); });
  const zeit = (k, uhr, o) => { du(k, o); weck(k, { welt: [1.86, .34, .748], zeit: uhr }); nacht(k, .42); schein(k, [1.86, .34, .75], .5, .34); };
  const STUETZ = { L: [.16, -.34, 'fist', 0, 'front', 0, .5], R: T.R };
  S([2, 'Vor'], 'kueche_a', { fahrt: 'kueche_e2c_na3a' }, k => { k.weg(0); const w = k.w('Ein') - .06; zeit(k, k.t < w ? '0:59' : '1:00', { look: [.3, .4] }); k.sfx('click', w, .4); });
  S([2, 'Drei'], 'kueche_a', { fahrt: 'kueche_e2c_na3b' }, k => { k.weg(0); zeit(k, '3:00', { look: [.3, .5], arms: STUETZ, tilt: [[0, 7], [k.d, 10, 'lin']], pitch: .15, noblink: true }); k.sfx('tock', .1, .4); });
  S([2, 'Fünf'], 'kueche_a', { fahrt: 'kueche_e2c_na3c' }, k => { k.weg(0); zeit(k, '5:00', { look: [.3, .5], arms: { L: [.12, -.34, 'fist', 0, 'front', 0, .5], R: [.12, -.34, 'fist', 0, 'front', 0, .5] }, dy: 16, pitch: [[0, .3], [k.d, .4, 'lin']], tilt: 3, noblink: true }); k.sfx('tock', .1, .4); });
  // ---- Zwei Becher ----
  S(3, 'kueche_a', { fahrt: 'kueche_e2c_na4' }, k => { k.weg([.5, 1, 'lin']); k.mood('traurig'); du(k, { emo: 'neutral', look: [.35, .9], pitch: .55, arms: { L: [.3, .2, 'grip', 0, 'front', 0, .85], R: T.R }, hold: { L: { p: 'e2c_nacht_deckel', s: .8, y: 14, rot: 14 } } }); kanne(k, { welt: [1.86, .5, .748], s: .7, offen: 1, dampf: false }); nacht(k, .42); });
  S([3, 'Thermoskanne'], 'kueche_a', { fahrt: 'kueche_e2c_na5', off: .4 }, k => { k.weg([0, 1, 'lin']); flach(k, 1.66, .43, .5, 0, c => { c.beginPath(); c.arc(0, 0, 26, .5, 5.6); c.lineWidth = 6; c.strokeStyle = 'rgba(96,52,30,.6)'; c.stroke(); }); k.prop('e2c_nacht_becher', { welt: [1.8, .69, .75], s: .36, schatten: 0 }); k.prop('e2c_nacht_becher', { welt: [1.79, .5, .75], s: .36, benutzt: 1, schatten: 0 }); nacht(k, .32); });
  const nah = (k, o) => du(k, { look: [.35, .75], pitch: .3, noblink: true, ...o });
  S([3, 'benutzt'], 'kueche_a', { fahrt: 'kueche_e2c_na6', off: .55 }, k => { k.weg([0, .7, 'lin']); nah(k, { emo: [[0, 'tired'], [.55, 'sad']] }); nacht(k, .42); });
  // ---- Sieben Uhr ----
  S(4, 'kueche_a', { fahrt: 'kueche_e2c_na6m' }, k => { k.trans('dissolve', .4); k.weg([.7, .9, 'lin']); nah(k, { emo: 'sad', licht: SONNE }); morgen(k); });
  S([4, 'klingelt'], 'kueche_a', { fahrt: 'kueche_e2c_na5m' }, k => { k.weg([.2, .6, 'lin']); k.mood('ruhig'); weck(k, { welt: [2.05, .6, .75], s: .44, zeit: '7:00', laut: 1, klemm: 0 }); morgen(k); for (let i = 0; i < 3; i++) k.sfx('bell', i * .4, .6); });
  S([4, '=Du'], 'kueche_a', { fahrt: 'kueche_e2c_na5m' }, k => { k.weg(.6); k.cam([[0, 960, 540, 1.1], [k.d, 960, 540, 1.13, 'lin']]); const e = k.w('Anschlag') + .45, z = k.kf([[0, 200], [.2, 200], [.75, 105, 'io'], [1.0, 105], [e, 0, 'io']]), a = k.kf([[0, .5], [.2, .5], [.75, -.75, 'io'], [1.0, .55, 'io'], [e, -.75, 'io']]), g = k.kf([[0, 0], [.72, 0], [.86, 60, 'io'], [1.0, 0, 'io']]); k.screen(c => { c.save(); c.translate(960, 520); c.scale(1.5, 1.5); P.draw(c, 'e2_knopf', { zahl: z, klemm: k.t > e }); c.translate(g, g); hand(c, a * .55); c.restore(); }); morgen(k); for (let i = 0; i < 4; i++) k.sfx('click', .28 + i * .13, .45), k.sfx('click', 1.08 + i * .15, .45); k.sfx('metal', e, .4); });
  S([4, 'Auf'], 'kueche_a', { fahrt: 'kueche_e2c_na3m' }, k => { k.weg(0); k.cam([[0, 960, 540, 1], [k.d, 975, 535, 1.03, 'lin']]); du(k, { licht: SONNE, look: [.3, .4], arms: { L: [.3, .4, 'relax', 0, 'front', 0, .9], R: T.R } }); weck(k, { welt: [1.86, .34, .748], zahl: 0, zeit: '7:00' }); morgen(k); });
  // ---- Neue Karte ----
  S(5, 'kueche_a', { fahrt: 'kueche_e2c_na1m' }, k => { k.weg([.2, .9, 'lin']); du(k, { licht: SONNE, look: [.5, .3] }); weck(k, { zahl: 0, zeit: '7:01' }); kanne(k); morgen(k); k.sfx('chirp', .5, .3); });
  S([5, 'Dann'], 'kueche_a', { fahrt: 'kueche_e2c_na8m' }, k => { k.weg([0, .8, 'lin']); flach(k, 1.76, .5, .46, 0, c => karte(c, .06 + .12 * k.t / k.d)); kanne(k); weck(k, { welt: [2.2, .86, .748], zahl: 0, zeit: '7:20', s: .42 }); du(k, { licht: SONNE, emo: 'determined', look: [.2, .9], pitch: .4, arms: { L: [.5, .4, 'relax', 0, 'front', 0, .45], R: [.12 + Math.sin(k.t * 11) * .02, .3, 'grip', 0, 'front', 0, 1] }, hold: { R: { p: 'e2_stift', s: .6 } } }); morgen(k); k.sfx('paper', .2, .25); });
  S([5, 'neue'], 'kueche_a', { fahrt: 'kueche_e2c_na9m' }, k => { k.mood('gemuetlich'); k.weg([0, 1, 'aus']); const e = k.w('Entschuldigung') + .25, u = k.kf([[0, .2], [e, 1, 'lin']]), q = k.kf([[0, 0], [e + .05, 0], [e + .5, 1, 'an']]); stifte(k); flach(k, 1.7, .6, .52, -2, c => { const x = karte(c, u); schreibhand(c, x + 4 + q * 260, 14 + Math.sin(k.t * 17) * 13 * (q ? 0 : 1) + q * 420); }); morgen(k); for (let i = 0; i < 4; i++) k.sfx('swish', .1 + i * .3, .15); });
};
