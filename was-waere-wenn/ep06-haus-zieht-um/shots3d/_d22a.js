// Kapitel 22 ausfahrt, erste Haelfte: Zeile 1 bis 10 'Zwanzig'. Samstag 5:29 Uhr, Daemmerung, trocken.
// Bordstein: Fahrbahn liegt bei +y, die Kinder schauen nach +y (blick 90). Matti sitzt links (x -.1), DU rechts daneben (x .45).
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { shape, line, poly, col, shade, INK, Look } = T;
  const M = [-.1, -.2], DB = [1.8, -.2], D = [.45, -.2], RUHE = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };
  // Schranke vorn an der Ausfahrt: Kasten am Bordstein, Arm nach links bis zum Pfosten
  const schranke = (k, auf) => { const u = Array.isArray(auf) ? k.kf(auf) : auf, w = u * 82 * Math.PI / 180, L = 4.3, P = q => k.p3(5.6, -.3 + q * Math.cos(w), .95 + q * Math.sin(w));
    k.draw(c => { const band = (a, b, d, f) => { const A0 = P(a), B0 = P(b), x = B0.x - A0.x, y = B0.y - A0.y, l = Math.hypot(x, y) || 1, n = [-y / l, x / l], e = A0.ppm * d, g = B0.ppm * d; c.beginPath(); c.moveTo(A0.x + n[0] * e, A0.y + n[1] * e); c.lineTo(B0.x + n[0] * g, B0.y + n[1] * g); c.lineTo(B0.x - n[0] * g, B0.y - n[1] * g); c.lineTo(A0.x - n[0] * e, A0.y - n[1] * e); c.closePath(); c.fillStyle = col(f); c.fill(); };
      band(-.35, L, .095, INK); band(-.33, L - .02, .066, '#ffffff'); for (let q = .15; q < L - .3; q += .66) band(q, q + .33, .066, '#e2453a'); });
    k.prop('e6_schrankenkasten', { welt: 'schranke' }); };
  const schranke2 = (k, auf) => k.prop('e6_schranke', { welt: 'schranke2', auf, l: 1500 });
  // Ausfahrende Laster von vorn: Front als Tafel, der Kasten dahinter echt in der Tiefe
  const vorn = (k, x, o = {}) => { const { fahrer = 'laster1', ...q } = o, p = (X, z) => { const a = k.p3(X, .87, z); return [a.x, a.y]; };
    k.draw(c => { const L = H.LA, s = k.p3(x, .87, 1).ppm / 400, lw = Math.max(3, 11 * s), fl = (a, b, z0, z1, f) => { const w = [p(a, z0), p(b, z0), p(b, z1), p(a, z1)]; c.beginPath(); w.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.closePath(); c.fillStyle = col(f); c.fill(); return () => { c.lineWidth = lw; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); }; };
      fl(x - 7.2, x - .1, .3, .7, '#4a5070')(); for (const r of [-6.4, -5.4, -.9]) { const a = k.p3(x + r, .87, .47); c.beginPath(); c.ellipse(a.x, a.y, .2 * a.ppm, .47 * a.ppm, 0, 0, 7); c.fillStyle = col('#33344e'); c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
      const r = fl(x - 7.3, x - 1.9, .68, 3.4, shade(L.bau, -.12)); fl(x - 7.3, x - 1.9, 1.48, 1.8, shade(L.str, -.1)); fl(x - 7.3, x - 1.9, .68, 3.4, 'rgba(0,0,0,0)')(); fl(x - 1.75, x, .6, 3.3, shade(L.kab, -.16))(); });
    return k.prop('e6_lasterfront', { welt: [x, 2.1], fahrer, lampen: 1, ...q }); };
  const quer = (k, x, o = {}) => k.prop('e6_laster', { welt: [x, 2.1], fahrer: 'laster1', lampen: 1, v: 2, ...o });
  const steht = (k, o = {}) => A(k, 'mattir', 'matti', 90, o);

  // ---------- 5:29, Hintereinfahrt ----------
  const rad = (k, x, o = {}) => k.prop('e6_dreirad', { welt: x, flip: true, lampen: 1, ...o });
  Z(1, 'rast_d_liefer', k => { schranke2(k, 0); const a = H.vor(k, 4.7, 4.4), b = H.vor(k, 4.7, 1.55), x = [[0, a], [1.5, b, 'out']];
    rad(k, x, { fahrer: 'ole3', karton: 1, rad: [[0, 0], [1.5, -7, 'out']], steht: k.t > 1.45 ? 1 : 0 }); H.uhr(k, '5:29', .12); k.sfx('engine', 0, .4); }, { mood: 'spannung' });
  Z([1, 'An'], 'rast_d_liefer', k => { schranke2(k, 0); rad(k, H.vor(k, 4.7, 1.55), { fahrer: 'ole3', karton: 1, steht: 1, fpose: { kopf: k.kf([[0, 0], [.7, 0], [1.3, -42]]) } }); k.sfx('squeak', .1, .4); }, { cam: [[0, 960, 470, 1.1], [3.2, 940, 440, 1.2, 'lin']] });
  const AUSWEIS = { ...H.PIZZA, arms: { R: [.18, .93, 'relax'], L: [.86, -.42, 'palm', 0, 'front', undefined, .25] } };
  const ole = (k, o = {}) => { rad(k, H.vor(k, 5.2, 2.7), { steht: 1 }); return A(k, 'ole3', H.vor(k, 3.3, 1.0), undefined, { dreh: -24, ...AUSWEIS, ...o }); };
  Z([1, 'Ole'], 'rast_d_liefer', k => { schranke2(k, 0); ole(k, { arms: [[0, { R: [.18, .93, 'relax'], L: [.42, .2, 'palm', 0, 'front', undefined, .6] }], [.55, AUSWEIS.arms]] }); });
  Z(2, 'rast_d_liefer', k => { schranke2(k, [[0, 0], [.55, 0], [1.1, .8, 'io']]); ole(k, { noblink: true, look: [-.3, -.1] }); k.sfx('creak', .55, .3); }, { cam: [1080, 470, 1.15] });

  // ---------- Bordstein ----------
  Z(3, 'rast_d_bord', k => { uhr(k, 29); schranke(k, 0); H.sitzt(k, 'mattir', [-.2, -.2], 90, { z: .12, ...H.SCHLAEFT, tilt: -9, arms: 'lap', tiefe: -.25 });
    A(k, 'du13o', [[0, .78, -.6], [.3, .78, -.6], [1.1, .72, -.2, 'io']], 90, { legs: [[0, 'stand'], [.45, 'sit']], seat: H.sitz('du13o', .12), crouch: [[0, .2], [.45, .7]], arms: [[0, 'down'], [1.0, 'lap']], kopf: [[0, 30], [1.4, 45]], tiefe: -.25 }); });
  Z([3, 'Vor'], 'rast_d_weit', k => { k.sfx('rumble', 0, .3); uhr(k, 29); schranke(k, 0); H.sitzt(k, 'mattir', M, 90, { z: .12, arms: 'lap' }); H.sitzt(k, 'du13o', D, 90, { z: .12 }); });
  Z([3, 'Einer'], 'rast_d_reihe', k => { vorn(k, -3.72); }, { cam: [[0, 960, 540, 1], [1.8, 1080, 520, 1.09, 'lin']] });

  // ---------- 5:30 ----------
  const uhr = (k, m) => k.prop('e6_uhrzeiger', { welt: 'uhr', h: 5, m, r: 560 });
  Z(4, 'rast_d_uhr', k => { uhr(k, [[0, 29], [.12, 29], [.3, 30, 'back']]); H.uhr(k, '5:30', .15); k.sfx('tick', .2, .6); }, { cam: [[0, 960, 540, 1], [1.3, 960, 540, 1.05, 'lin']] });
  Z([4, 'Heute'], 'rast_d_schranke', k => { schranke(k, [[0, 0], [.15, 0], [1.1, 1, 'io']]); k.sfx('creak', .15, .5);
    A(k, 'schrauber', H.vor(k, 3.3, -.95), undefined, { sp: { iris: '#5a4a3a' }, dreh: 42, kopf: [[0, 8], [.3, 8], [.9, -8]], look: [[0, .4, .1], [.3, .4, .1], [.7, .3, -.35], [1.3, .3, -.35], [1.6, -.1, .5]], emo: 'neutral', arms: [[0, { R: [.18, .93, 'relax'], L: [.42, .22, 'grip', 0, 'front', undefined, .4] }], [1.1, { R: [.18, .93, 'relax'], L: [.14, .55, 'grip', 0, 'front', undefined, .5] }]], hold: { L: { p: 'e6_schraubenzieher', under: true, y: -14, s: 1.7 } } }); });

  // ---------- Schlaeft so schoen ----------
  const MG = [.27, -.2], DG = [.92, -.26];   // nur fuer die Kamera von der Fahrbahn: beide etwas verschoben, Mattis Kopf links der Mitte
  const mg = (k, o = {}) => H.sitzt(k, 'mattir', MG, 74, { z: .12, boden: .12, ...H.SCHLAEFT, ...o });
  const dg = (k, o = {}) => H.sitzt(k, 'du13o', DG, 92, { z: .12, arms: RUHE, kopf: 34, look: [.7, .4], ...o });
  Z(5, 'rast_d_gesicht', k => { mg(k, { boden: .2 }); }, { mood: 'ruhig', cam: [1010, 580, 1.1] });
  Z([5, 'Faust'], 'rast_d_gesicht', k => { mg(k, { boden: .2 }); }, { weg: .5, cam: [[0, 1010, 605, 1.16], [1.9, 1010, 615, 1.2, 'lin']] });
  const ANFASS = u => ({ R: [.02, .72, 'relax', 0, 'front', undefined, .45], L: [.4 + .42 * u, .5 - .22 * u, 'open', 0, 'front', undefined, .6] });
  const pm = (k, o = {}) => H.sitzt(k, 'mattir', [-.1, -.1], 138, { z: .12, ...H.SCHLAEFT, ...o });
  const pd = (k, o = {}) => H.sitzt(k, 'du13o', [.68, -.54], 150, { z: .12, tiefe: -.85, kopf: 0, look: [-.4, .5], ...o });
  Z([5, 'Er'], 'rast_d_profil', k => { pd(k, { noblink: true, arms: [[0, ANFASS(-.3)], [.8, ANFASS(.4)]] }); pm(k); k.sfx('engine', .4, .3); }, { weg: .5, cam: [[0, 960, 540, 1], [2.7, 920, 530, 1.05, 'lin']] });
  Z(6, 'rast_d_profil', k => { pd(k, { arms: [[0, ANFASS(.4)], [.7, ANFASS(1)]] }); pm(k); });
  Z(7, 'rast_d_gesicht', k => { dg(k, { lean: 8 }); mg(k, { emo: [[0, 'sleep'], [1.0, 'tired']], arms: [[0, H.SCHLAEFT.arms], [1.1, RUHE]], talk: k.t < .95 ? .16 : 0 }); }, { mood: 'spannung', cam: [900, 520, 1.05] });
  Z(8, 'rast_d_uhr', k => { uhr(k, 30); k.sfx('tick', .3, .5); }, { cam: [[0, 960, 540, 1.05], [2, 960, 540, 1.15, 'lin']] });
  Z(9, 'rast_d_gesicht', k => { dg(k); mg(k, { emo: [[0, 'tired'], [.35, 'neutral'], [1.15, 'smile']], arms: RUHE, tilt: 0, talk: undefined, look: [.3, -.5] }); }, { cam: [900, 520, 1.08] });

  // ---------- Die Laster fahren ----------
  // Schnur immer mit der linken Hand (L); OBEN = Faust schon oben
  const arm = (y, q = 1.0) => ({ L: [q, y, 'fist', 0, 'front', undefined, .12], R: [.18, .93, 'relax'] }), OBEN = arm(-.62), ZUG = arm(-.12);   // weit neben dem grossen Kopf, sonst sieht man die Faust von hinten nicht
  const zieh = (t, vor = OBEN) => [[0, vor], [t + .1, ZUG], [t + .32, OBEN], [t + .54, ZUG], [t + .76, OBEN]];
  const db = (k, o = {}) => H.sitzt(k, 'du13o', DB, 90, { z: .12, kopf: 40, tiefe: -.25, ...o });
  Z(10, 'rast_d_bord', k => { uhr(k, 31); schranke(k, 1); const t = Math.max(2, k.w('zieht')); db(k); steht(k, { arms: [[0, 'down'], [k.w('hebt'), OBEN], [t - .1, OBEN], ...zieh(t).slice(1)] }); }, { cam: [[0, 960, 540, 1], [3.6, 990, 590, 1.12, 'lin']] });
  Z([10, 'Der'], 'rast_d_reihe', k => { vorn(k, -7 + 2.2 * k.t, { hup: [.75] }); steht(k, { blick: 42, kopf: 14, noblink: true, arms: zieh(.35) }); k.sfx('horn', .75, .8); });
  Z([10, 'Der', 2], 'rast_d_bord', k => { uhr(k, 31); schranke(k, 1); quer(k, -3 + 2.2 * k.t, { hup: [.6] }); db(k); steht(k, { arms: zieh(.35) }); H.zaehler(k, 2, .1); k.sfx('horn', .6, .7); });
  Z([10, 'Zehn'], 'rast_d_reihe', k => { vorn(k, -5 + 2.2 * k.t, { fahrer: 'laster2', hup: [.2] }); steht(k, { blick: 42, kopf: 14, noblink: true, arms: OBEN }); H.zaehler(k, 10, .02); k.sfx('horn', .2, .5); });
  Z([10, 'Zwanzig'], 'rast_d_bord', k => { uhr(k, 33); schranke(k, 1); quer(k, -1 + 2.2 * k.t, { fahrer: 'laster3', hup: [.35] }); db(k); steht(k, { arms: [[0, 'down'], [.3, { L: [.7, .4, 'fist', 0, 'front', undefined, .2], R: [.18, .93, 'relax'] }], [.72, OBEN]] }); H.zaehler(k, 20, .02); k.sfx('horn', .35, .5); });
};
