// Kapitel 19 "stehen": Freitag, 20:00. Matti, DU und Mama telefonieren mit Papa. Er steht. Er soll stehen bleiben.
// Zimmer: Matti im Bett bei MA, DU kniet rechts davor (DU), Mama links davor (MU), Handy auf dem Kissen. Papa vor dem Laster an der Raststaette.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { A } = H, { P, INK, clamp, col, line, shape, rr, ell } = T;
  // Jede stehende Einstellung faehrt ganz leicht heran (1,8 %), damit nichts eingefroren wirkt
  const Z = (at, f, fn, o = {}) => { const { cam, ...q } = o; H.Z(at, f, k => { const c = cam || (o.weg === .5 ? [960, 540, 1] : null); if (c) k.cam(typeof c[0] === 'number' ? [[0, ...c], [k.d, c[0], c[1], c[2] + .018, 'lin']] : c); fn(k); }, q); };
  // ---------- Mattis Arm: Ursprung = Fingerspitze, Aermel laeuft bis zum Ellbogen (ex, ey) aus dem Bild ----------
  P.reg('e6c_arm', (c, o) => {
    const h = H.C.mattiz.skin, ex = o.ex || 0, ey = o.ey || 400, l = Math.hypot(ex, ey) || 1; c.rotate(Math.atan2(ey, ex) - Math.PI / 2);
    shape(c, rr(-40, 116, 80, l, 10), '#58b368', { lw: 8, shW: 16 }); shape(c, rr(-40, 104, 80, 26, 10), '#7ccf88', { lw: 7, sh: false });
    line(c, [[0, 92], [0, 108]], 50); line(c, [[0, 92], [0, 108]], 36, h); shape(c, rr(-31, 42, 62, 58, 24), h, { lw: 7, shW: 12 });
    line(c, [[-12, 58], [-3, 12]], 27); line(c, [[-12, 58], [-3, 12]], 15, h); for (const x of [6, 21]) shape(c, rr(x - 9, 38, 18, 30, 9), h, { lw: 5, sh: false }); line(c, [[-34, 84], [-24, 62]], 25); line(c, [[-34, 84], [-24, 62]], 13, h); });
  // Hand mit Stift streicht den letzten Zug im Fahrplan (unterste Zeile, y 62). u: 0..1
  P.reg('e6c_zug', (c, o) => { const u = clamp(o.u || 0), v = clamp(o.v || 0), h = H.C.du13o.skin, f = '#1f9d8f', x = u > 0 ? -66 + 130 * u : 104 - 170 * v, y = u > 0 ? 64 - 6 * u : 96 - 32 * v, S0 = T.Look.strich; T.Look.strich = .6;
    P.draw(c, 'e6_fahrplan', {}, 0); if (u > .01) line(c, [[-66, 64], [x, y]], 10, '#e2263c');
    c.save(); c.translate(-15, 0); shape(c, poly2([[-96, 34], [-86, 88], [-330, 170], [-340, 70]]), f, { lw: 6, shW: 14 }); shape(c, rr(-112, 34, 26, 58, 9), '#2cb5a6', { lw: 5, sh: false }); shape(c, rr(-104, 40, 44, 24, 11), h, { lw: 5, shW: 6 }); shape(c, rr(-100, 62, 38, 22, 10), h, { lw: 5, shW: 6 }); c.restore(); // Daumen und Finger am linken Rand
    c.save(); c.translate(x, y); c.save(); c.rotate(.7); c.translate(0, -48); P.draw(c, 'e6_bleistift', {}, 0); c.restore();
    shape(c, poly2([[66, -6], [96, 14], [230, 190], [160, 230], [44, 40]]), f, { lw: 6, shW: 14 }); shape(c, rr(26, -48, 56, 60, 22), h, { lw: 6, shW: 10 }); for (const q of [0, 1, 2]) shape(c, rr(16, -44 + q * 17, 34, 17, 8), h, { lw: 5, sh: false }); c.restore(); T.Look.strich = S0; });
  const poly2 = p => q => { p.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); };
  // Mattis Hand haelt den Holzlaster hoch; Ursprung = Raeder
  P.reg('e6c_hoch', c => { const h = H.C.mattiz.skin, S0 = T.Look.strich; T.Look.strich = .55; shape(c, rr(-26, 40, 60, 300, 12), '#58b368', { lw: 6, shW: 14 }); shape(c, rr(-30, 34, 68, 20, 8), '#7ccf88', { lw: 5, sh: false }); shape(c, rr(-44, 4, 92, 36, 16), h, { lw: 6, shW: 8 }); P.draw(c, 'e6_holzlaster', {}, 0); for (const x of [-34, -14, 6]) shape(c, rr(x, -4, 18, 26, 8), h, { lw: 5, sh: false }); T.Look.strich = S0; });
  require('../../engine/rig').EMO.e6c_unten = { eyes: 'half', brow: [0, 4], mouth: 'flat', lid: .78 }; // Blick nach unten: Lider fast zu, Pupille am unteren Rand
  // ---------- Welt ----------
  const MA = [-1.3, 1.45, .6], DU = [-.4, .95], MU = [-1.4, .3], KI = [-2.0, 1.5, .62];
  const karte = (k, o = {}) => k.prop('e6_karte', { welt: 'karte', tiefe: -.5, ...o });
  const handy = (k, o = {}) => k.prop('e6_handy', { welt: KI, hoch: .2, rot: -14, s: .75, foto: 1, akku: 95, leuchtet: .25 + .6 * H.stimme(k, 'PAPA'), schatten: 0, ...o });
  const matti = (k, o = {}) => H.sitzt(k, 'mattizb', MA, -70, { z: .02, boden: .6, legs: 'sitfloor', ...o });
  const du = (k, o = {}) => A(k, 'du13o', DU, 130, { noblink: true, legs: 'kneel', ...o });
  const mama = (k, o = {}) => A(k, 'mama', MU, 75, { noblink: true, legs: 'kneel', ...o });
  const U = [.18, .93, 'relax'], OHR = [.34, -.42, 'grip', 0, 'front', undefined, .35], VORN = [-.06, .3, 'grip', 0, 'front', undefined, .7];
  const papa = (k, welt, blick, o = {}) => { k.prop('e6_uhrzeiger', { welt: 'uhr', h: 8, m: 2, tiefe: -3 }); return A(k, 'papas', welt, blick, { noblink: true, sp: { schuh: undefined, shoes: '#6a4426', sole: '#3a2a20', shoeC2: '#e0b98a' }, arms: { L: OHR, R: U }, hold: { L: { p: 'e6_handy', s: .8, rot: 8, hinten: 1 } }, ...o }); };
  const leise = (k, n, a = .45) => a * H.stimme(k, n);

  const aufBett = (k, n, x, y, blick, o = {}) => H.sitzt(k, n, [x, y, .6], blick, { z: .02, boden: .6, legs: 'sitfloor', ...o });
  // 1 Drei um ein Handy wie um einen Kuchen
  Z(1, 'zimmer_ma_bett', k => { karte(k);
    aufBett(k, 'mattizb', -1.3, 1.6, -62, { look: [-.9, .7], pitch: .25, arms: 'lap' }); handy(k); H.sitzt(k, 'mama', [-2.28, .92], -8, { noblink: true, look: [.8, .1], z: .02, legs: 'sitfloor' }); H.sitzt(k, 'du13o', [-.36, 1.55], -150, { noblink: true, look: [-.5, .2], z: .02, legs: 'sitfloor' }); k.text('20:00', { at: [565, 95], size: 110, t0: .2, t1: 1.7, color: '#ffe28a', style: 'pop' }); k.sfx('tick', .2, .5); k.sfx('ding', .1, .5); }, { mood: 'spannung', weg: [0, .8, 'lin'] });
  // 2 Papa liest den Akku ab
  Z(2, 'rast_d_papa', k => { papa(k, [-1.12, -1.35], -65, { arms: { L: VORN, R: U }, look: [-.2, .7], pitch: .35, emo: 'neutral' }); });
  Z([2, 'Na'], 'rast_d_papa', k => { papa(k, [-.62, -2.25], -58, { emo: 'smile', lean: 2, look: [.4, -.05] }); }, { cam: [960, 520, 1.08], weg: .5 });
  // 4 Bis zehn. Wahr ist es ja.
  Z(3, 'zimmer_ma_gegen', k => { mama(k, { welt: [-.75, .75], blick: 133, legs: 'kneel', arms: [[0, 'down'], [.25, { L: [.42, .2, 'palm', 0, 'front', undefined, .55], R: [.42, .2, 'palm', 0, 'front', undefined, .55] }]], emo: 'deadpan', look: [.5, -.1], noblink: true }); }, { weg: .5 });
  Z(4, 'rast_d_papa', k => { papa(k, [-1.0, -1.7], -92, { emo: 'smile', arms: [[0, { L: OHR, R: U }], [.4, { L: OHR, R: [.86, -.5, 'thumb', 0, 'front', undefined, 0] }]], look: [.3, 0] }); }, { weg: [.9, .3, 'lin'] });
  Z([4, 'Halb'], 'zimmer_ma_gegen', k => { const z = i => ({ L: [.12, .3, 'open', 0, 'front', undefined, .7], R: [-.1, .3 + i, 'point', 0, 'front', undefined, .75] });
    A(k, 'mama', [-1.1, .15], 100, { legs: 'kneel', emo: 'neutral', look: [-.2, .5], arms: [[0, z(0)], [.9, z(-.1)], [1.8, z(0)]] }); du(k, { welt: [-.15, .55], blick: 140, emo: 'neutral', look: [.1, .4], arms: [[0, z(-.1)], [.7, z(0)], [1.5, z(-.1)]] }); k.sfx('tick', .5, .3); });
  Z([4, '=Der'], 'rast_d_papa', k => { const q = k.t > .5 && k.t < 1.5 ? Math.sin((k.t - .5) * 18.8) * 1.6 : 0; papa(k, [-.35, -2.3], -62, { arms: { L: [.3, .12, 'grip', 0, 'front', undefined, .6], R: [-.16 + q * .01, .1 + q * .012, 'relax', 0, 'front', undefined, .62] }, tilt: 3, emo: 'neutral', look: [-.5, .3], hold: { L: { p: 'e6_handy', s: .8, hinten: 1 } } }); }, { weg: .5 });
  // 8 Die Hand am Holzlaster hoert auf
  Z([4, 'Hinter'], 'zimmer_ma_bett', k => { karte(k, { laster: undefined }); handy(k); const x = k.kf([[0, -.3], [.35, .05, 'io'], [.6, -.1, 'io'], [1.05, .32, 'out']]);
    matti(k, { arms: { L: U, R: [x, .8, 'relax', 0, 'front', undefined, .7] }, hold: { R: { p: 'e6_holzlaster', under: true, s: 1.1, y: 76 } }, look: [[0, .2, .7], [1.05, .2, .7], [1.35, -.7, .2]], pitch: [[0, .3], [1.05, .3], [1.45, .1]], noblink: true }); }, { cam: [860, 450, 1.2], weg: .5 });
  // 9 Uebers Meer, ueber den Rand, auf die Tapete
  const arm = (k, w, ex, ey) => { const q = k.q3.F.anker.karte, f = i => k.kf(w.map(p => p[3] ? [p[0], p[i], p[3]] : [p[0], p[i]])), x = f(1), y = f(2); k.prop('e6c_arm', { welt: [q[0] + x / 400, q[1] - .06, q[2] - y / 400], tiefe: -.6, unten: 3, weit: 4, gross: 4, schatten: 0, ex: ex - x, ey: ey - y }); };
  Z(5, 'zimmer_ma_karte', k => { karte(k, { laster: undefined }); const a = k.w('über'), b = k.w('auf'), g = k.w('fährt'); arm(k, [[0, 32, -34], [g, 32, -36], [a + .1, 60, -124, 'io'], [b - .1, -190, -160, 'io'], [b + .5, -374, -170, 'out']], 150, 460); k.sfx('paper', a, .3); }, { cam: [[0, 975, 545, 1], [3.6, 930, 520, 1.09, 'lin']] });
  Z(6, 'zimmer_ma_bett', k => { karte(k, { laster: undefined }); handy(k); matti(k, { arms: { R: U, L: [.9, -.62, 'point', 0, 'front', undefined, 0] }, blick: -66, look: [[0, -.4, -.1], [.9, -.4, -.1], [1.2, 0, .05]], noblink: true, emo: 'sad', talk: leise(k, 'MATTI', .55) }); }, { weg: .5 });
  // 11 DU redet ins Handy
  Z(7, 'zimmer_ma_gegen', k => { du(k, { welt: [-.75, .8], blick: 128, emo: 'neutral', noblink: true, lean: [[0, 0], [.5, 9]], arms: 'lap', look: [.2, .5] }); k.prop('e6_handy', { welt: H.vor(k, .95, .24, .5, .72), hoch: .2, s: .75, hinten: 1, rot: 10, leuchtet: .1, schatten: 0 }); }, { cam: [960, 540, 1.1], weg: .5 });
  // 12 Papa sieht an sich herunter: steht
  Z(8, 'rast_d_papa', k => { const e = k.le(8) + .28, D = [[0, 0], [.1, 0], [.3, 1], [e, 1], [e + .16, 0]]; const v = k.kf(D);
    papa(k, [-.75, -.62], -84, { emo: [[0, 'neutral'], [.14, 'e6c_unten'], [e, 'neutral']], look: [0, 4 * v], pitch: -.45 * v, arms: { L: OHR, R: [.18 + .2 * v, .93 - .12 * v, v > .5 ? 'palm' : 'relax', 0, 'front', undefined, .1 + .2 * v] }, noblink: true }); }, { cam: [900, 580, 1.15], weg: .5 });
  Z(9, 'zimmer_ma_gegen', k => { du(k, { welt: [-.2, .45], legs: 'stand', blick: 130, emo: 'determined', arms: [[0, 'down'], [.35, H.BITTE], [1.1, { L: [.45, .3, 'palm', 0, 'front', undefined, .75], R: [.45, .3, 'palm', 0, 'front', undefined, .75] }]], look: [0, .4] }); mama(k, { welt: [-1.15, .3], blick: 100, look: [-.5, .1] }); });
  Z([9, 'Da'], 'zimmer_ma_bett', k => { karte(k); handy(k); const n = []; for (let i = 0; i < 5; i++) n.push([i * .3, i % 2 ? .6 : .05]); matti(k, { arms: 'lap', emo: 'smile', look: [-.5, .2], pitch: n, noblink: true }); }, { cam: [880, 520, 1.15], weg: .5 });
  // 15 Er versteht es als Heimweh
  Z(10, 'rast_d_papa', k => { papa(k, [-.66, -2.72], -62, { emo: [[0, 'neutral'], [.75, 'smile']], talk: leise(k, 'PAPA', .35), look: [.2, .15], tilt: [[0, 0], [.9, 5]], noblink: true }); }, { mood: 'traurig', cam: [930, 480, 1.18], weg: .5 });
  Z(11, 'rast_d_papa', k => { const w = Math.sin(Math.min(k.t, 1.15) * 11) * .17; papa(k, [-.85, -2.1], -56, { emo: 'neutral', talk: leise(k, 'PAPA', .35), look: [[0, .1, .5], [.7, .1, .5], [1, .9, -.1]], pitch: [[0, .25], [.7, .25], [1, 0]], tilt: 3, arms: { R: [-.3, .56, 'grip', 0, 'front', undefined, .65], L: [-.22 + w, .53, 'fist', 0, 'front', undefined, .85] }, hold: { R: { p: 'e6_handy', s: .95, rot: 22, leuchtet: .1 } } }); }, { weg: .5 });
  // 17 Fuenfundneunzig Pro
  Z(12, 'zimmer_ma_bett', k => { karte(k); matti(k, { look: [.6, .2], noblink: true }); const e = k.le(12) - .15; H.gross(k, 'e6_handy', { x: 1330, y: 560, s: 5, rot: -4, akku: 95, t0: 0, t1: e, pop: 0 }); H.gross(k, 'e6_handy', { x: 1330, y: 560, s: 5, rot: -4, tot: 1, t0: e, pop: 0 }); k.sfx('slide_down', e, .3); }, { scharf: [.6, 9], weg: .5 });
  // 18 DU waehlt, waehlt, waehlt
  Z(13, 'zimmer_ma_gegen', k => { let tip = 0; for (const t of [.3, .55, .8, 1.15, 1.6, 2.2]) tip = Math.max(tip, 1 - Math.abs(k.t - t) / .13); tip = clamp(tip);
    du(k, { welt: [-.5, .45], blick: 116, emo: 'tired', look: [[0, -.1, .8], [1.3, -.1, .8], [1.4, .1, -.1], [1.75, .1, -.1], [1.9, -.1, .8]], pitch: [[0, .35], [1.3, .35], [1.45, .05], [1.75, .05], [1.95, .35]], arms: { L: [.02, .24, 'grip', 0, 'front', undefined, .6], R: [.16 - .3 * tip, .34 - .1 * tip, 'point', 0, 'front', undefined, .8] }, hold: { L: { p: 'e6_handy', s: .95, leuchtet: .1, anruf: 1 } } }); k.sfx('click', .3, .4); k.sfx('click', 1.15, .4); });
  Z([13, '=Bei'], 'rast_d_uhr', k => { k.prop('e6_uhrzeiger', { welt: 'uhr', h: 8, m: 12 }); k.prop('e6_schild', { at: [950, 850, 540], text: 'AB 6:00', sz: 74, schatten: 0 }); k.sfx('tick', .4, .4); }, { cam: [[0, 1000, 590, 1.25], [2.3, 990, 600, 1.3, 'lin']] });
  // 20 Drei Einfaelle, drei Antworten
  Z(14, 'zimmer_ma_gegen', k => { du(k, { welt: [-.35, .5], legs: 'stand', blick: 128, emo: 'neutral', arms: [[0, 'down'], [.5, { L: U, R: [.85, -.5, 'point', 0, 'front', undefined, .4] }]], look: [.1, -.5] }); }, { mood: 'spannung', weg: [1, .4, 'lin'] });
  Z(15, 'zimmer_ma_bett', k => { karte(k); matti(k, { arms: 'crossed', emo: 'deadpan', blick: -45, look: [.3, 0], noblink: true }); }, { cam: [860, 450, 1.2], weg: .5 });
  Z(16, 'zimmer_ma_gegen', k => { mama(k, { welt: [-1.12, .98], blick: 152, arms: 'crossed', emo: 'deadpan', look: [.2, 0], noblink: true }); }, { cam: [960, 500, 1.18], weg: .5 });
  Z(17, 'zimmer_ma_gegen', k => { du(k, { welt: [-.1, .2], legs: 'stand', blick: 135, emo: 'neutral', arms: [[0, { L: U, R: [.85, -.5, 'point', 0, 'front', undefined, .4] }], [.6, { L: U, R: [.5, -.95, 'point', 0, 'front', undefined, .3] }]], look: [0, -.7] }); A(k, 'mattizb', H.vor(k, 1.25, .78, .5, .3), -46, { weich: 3.5, schatten: 0 }); }, { weg: .5 });
  Z(18, 'zimmer_ma_karte', k => { karte(k); const w = k.w('Tapete'); arm(k, [[0, -290, -100], [w - .15, -345, -128, 'io'], [w, -374, -170, 'in'], [w + .16, -352, -140, 'out'], [w + .34, -374, -170, 'in']], -60, 460); k.sfx('tock', w, .4); }, { cam: [800, 460, 1.2] });
  Z(19, 'zimmer_ma_gegen', k => { mama(k, { welt: [.62, .36], legs: 'stand', blick: 150, arms: 'crossed', look: [.5, .1] }); du(k, { welt: [-.34, .22], legs: 'stand', blick: 136, emo: 'sad', arms: [[0, 'down'], [.35, H.BITTE]], look: [.3, .1] }); A(k, 'mattizb', H.vor(k, 1.25, .8, .5, .3), -46, { weich: 3.5, schatten: 0, noblink: true }); });
  // 26 Ohne Wo geht's nicht
  Z(20, 'zimmer_ma_karte', k => { karte(k, { tiefe: -.24, laster: undefined }); A(k, 'mattizb', [-1.46, 1.78, .86], -54, { arms: [[0, { L: U, R: [.7, -.1, 'palm', 0, 'front', undefined, .1] }], [.35, { L: U, R: [1.2, -.55, 'palm', 0, 'front', undefined, 0] }]], emo: 'sad', talk: leise(k, 'MATTI', .55), look: [[0, .5, 0], [.5, .5, 0], [.8, 0, 0]], noblink: true, schatten: 0 }); }, { weg: .5 });
  Z(21, 'zimmer_ma_tuer', k => { const w = k.w('weg'); H.gross(k, 'e6c_zug', { x: 900, y: [[0, 552], [2.4, 540, 'lin']], s: [[0, 4.5], [2.4, 4.65, 'lin']], rot: 2, pop: 0, v: [[0, 0], [w - .5, 0], [w - .1, 1, 'io']], u: [[0, 0], [w - .06, 0], [w + .4, 1, 'io']] }); k.sfx('paper', w, .3); }, { scharf: [.6, 8], weg: .5 });
  Z([21, 'Beim'], 'zimmer_ma_gegen', k => { const m = mama(k, { welt: [.1, -.15], legs: 'stand', blick: 124, emo: [[0, 'neutral'], [.4, 'annoyed']], arms: [[0, { L: OHR, R: U }], [.42, { L: [.98, -.2, 'grip', 0, 'front', undefined, 0], R: U }]], hold: { L: { p: 'e6_handy', s: .8, hinten: 1 } }, tilt: [[0, 0], [.42, 0], [.7, 9, 'out']], look: [[0, 0, 0], [.45, 0, 0], [.6, -.8, 0]] });
    if (m && k.t > .6) for (const [t, y] of [[.6, -10], [.95, 14], [1.3, -6]]) if (k.t >= t && k.t < t + .3) k.prop('e6_hup', { at: [m.handL[0] - .12 * m.ppm, m.handL[1] + y, 1.1 * m.ppm], links: 1, schatten: 0 }); k.sfx('laugh', .15, .4); }, { weg: .5 });
  Z([21, 'Ein'], 'zimmer_ma_tuer', k => { A(k, 'mama', [.85, .45], -165, { arms: 'crossed' }); aufBett(k, 'mattizb', -1.0, 1.5, -75, { arms: 'lap', noblink: true, look: [.4, 0] }); A(k, 'du13o', [-.28, .52], -110, { look: [[0, -.7, 0], [.55, .7, 0]], noblink: true }); }, { weg: .5 });
  Z([21, '=Ihr'], 'zimmer_ma_karte', k => { karte(k, { laster: undefined }); H.gross(k, 'e6c_hoch', { x: 960, y: [[0, 1150], [.45, 720, 'out'], [k.d, 700, 'lin']], s: 5, pop: 0 }); }, { cam: [960, 540, 1.1], scharf: [.6, 7] });
};
