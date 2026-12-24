// Kapitel 9 - Mittwoch: Post austragen, vier Verlobte, der Ententeich, Lotte auf der Treppe.
module.exports = (S, L) => {
  const O = require('./_ob')(L), { P, shape, line, rr, ell, poly, smooth, shade, col, INK } = L, vor = O.vor, K = 'e3c_strasse_a', T = 'treppe_a', G = '#9aa3ad', NA = '#b2b4ee';
  // Autotuer nah: hinten = Innenraum, vorn = Blech mit offenem Fenster. Ursprung = Boden unter der Fenstermitte
  P.reg('post_innen', c => { shape(c, rr(-330, -640, 640, 420, 60), '#4a4560', { lw: 10, sh: false }); shape(c, rr(120, -560, 110, 330, 40), '#6b6480', { lw: 8, shW: 16 }); });
  P.reg('post_tuer', c => { shape(c, k => { k.moveTo(-900, -300); k.lineTo(900, -300); k.lineTo(900, -60); k.lineTo(-900, -60); k.closePath(); }, G, { shW: 60 }); shape(c, rr(-400, -330, 780, 52, 18), shade(G, -.14), { lw: 9, sh: false }); shape(c, k => { k.moveTo(-560, -300); k.lineTo(-330, -690); k.quadraticCurveTo(-300, -730, -240, -730); k.lineTo(300, -730); k.lineTo(420, -300); k.lineTo(330, -300); k.lineTo(270, -640); k.lineTo(-250, -640); k.lineTo(-420, -300); k.closePath(); }, G, { shW: 20 }); shape(c, rr(150, -240, 120, 30, 12), '#dfe4ee', { lw: 8, sh: false }); line(c, [[-400, -280], [-380, -70]], 7, shade(G, -.4)); line(c, [[350, -280], [340, -70]], 7, shade(G, -.4)); });
  // Auto bis zur Tuerkante im Teich
  P.reg('post_teichauto', (c, o, t) => { const w = Math.sin(t * 1.4) * 5; c.save(); c.beginPath(); c.rect(-1200, -1100, 2400, 1102); c.clip(); c.translate(0, 400 + w); c.rotate(.05); c.scale(2.6, 2.6); P.draw(c, 'car', { color: G }, t); c.restore(); for (const [x, b] of [[0, 900], [0, 1010]]) { c.beginPath(); c.ellipse(x, 4, b, 26 + w * .5, 0, 0, 7); c.strokeStyle = col('#e4f7ff'); c.lineWidth = 9; c.stroke(); } });
  // dasselbe Auto von hinten (Ursprung = Boden, 400 = 1 m). o.tief: steht bis zur Stossstange im Wasser
  P.reg('post_heck', (c, o, t) => { c.save(); if (o.tief) { c.beginPath(); c.rect(-600, -900, 1200, 902); c.clip(); c.translate(0, 190 + Math.sin(t * 1.4) * 5); c.rotate(-.05); }
    for (const x of [-250, 170]) shape(c, rr(x, -130, 80, 130, 22), '#2f3246', { lw: 9, sh: false });
    shape(c, smooth([[-335, -90], [-340, -330], [-250, -372], [-196, -590], [0, -612], [196, -590], [250, -372], [340, -330], [335, -90], [0, -76]]), G, { shW: 50 });
    shape(c, poly([[-206, -384], [-166, -556], [166, -556], [206, -384]]), '#c9efff', { lw: 9, shW: 18 });
    for (const x of [-312, 238]) shape(c, rr(x, -300, 74, 58, 18), '#ff5d5d', { lw: 8, sh: false }); shape(c, rr(-84, -236, 168, 52, 10), '#fffaf0', { lw: 7, sh: false }); shape(c, rr(-330, -140, 660, 46, 20), shade(G, -.14), { lw: 8, sh: false }); c.restore();
    if (o.tief) for (const b of [420, 560]) { c.beginPath(); c.ellipse(0, 4, b, 22, 0, 0, 7); c.strokeStyle = col('#e4f7ff'); c.lineWidth = 12; c.stroke(); } });
  // Platscher: Wasserkrone und Tropfen, o.u = Sekunden seit dem Aufprall (gut 4 m hoch)
  P.reg('post_platsch', (c, o) => { const u = o.u, h = Math.max(0, Math.sin(Math.min(1, u / .75) * Math.PI)), W = 1 + u * 1.2; if (h > .02) for (const [x, w, k, f] of [[-560, 170, .62, '#8fd4ff'], [560, 170, .66, '#8fd4ff'], [-290, 190, .95, '#bfeaff'], [300, 190, .9, '#bfeaff'], [0, 210, 1.15, '#ffffff']]) shape(c, smooth([[x * W - w, 0], [x * W * 1.08 - w * .85, -850 * h * k], [x * W * 1.2 - w * .5, -1250 * h * k], [x * W * 1.2 + w * .5, -1250 * h * k], [x * W * 1.08 + w * .85, -850 * h * k], [x * W + w, 0]]), f, { lw: 16, sh: false });
    for (let i = 0; i < 16; i++) { const a = (i * .618 % 1 - .5) * 2, v = 2300 + (i * 37 % 11) * 90, y = v * u - 2600 * u * u; if (y > 0) shape(c, ell(a * 1500 * u + a * 200, -y, 44 + i % 3 * 16), i % 2 ? '#8fd4ff' : '#ffffff', { lw: 14, sh: false }); } });
  P.reg('post_strauss', c => { line(c, [[0, 30], [-14, -30]], 8, '#4d9a3a'); line(c, [[0, 30], [14, -34]], 8, '#4d9a3a'); shape(c, poly([[-36, -26], [36, -26], [6, 52], [-6, 52]]), '#fff6e0', { lw: 7, shW: 8 }); for (const [x, y, f] of [[-26, -40, '#ff6f91'], [6, -56, '#ffd23e'], [30, -38, '#e2362c'], [0, -30, '#ff9ec2']]) { shape(c, ell(x, y, 17), f, { lw: 6, sh: false }); } });
  const tasche = k => (c, i) => { c.save(); c.translate(i.neck[0] + 34, i.neck[1] + 118); c.scale(.72, .72); line(c, [[40, 0], [-70, -150]], 12, '#e8b21c'); P.draw(c, 'ob_tasche', {}, k.t); c.restore(); };
  const du = (k, o) => O.du(k, { front: tasche(k), ...o }), filz = (k, o) => O.fig(k, 'filz', { ...o });
  const auto = (k, x, o = {}) => O.auto(k, { welt: x, ...o });

  // 1 Post
  S(1, K, { fahrt: 'e3c_strasse_po1' }, k => { k.trans('fade', .25); k.mood('froehlich'); k.weg([0, .5, 'lin']); const a = [...vor(k, 3.4, -1.7, .3), .12], b = [...vor(k, 3.4, 1.0, .3), .12]; du(k, { welt: [[0, ...a], [k.d, ...b, 'lin']], blick: 76, legs: 'walk', emo: 'tired', hold: { R: 'ob_brief' }, arms: { L: [.1, .8, 'relax'], R: [.45, .2, 'grip', 0, 'front', undefined, .5] } }); });
  S([1, 'weil'], K, { fahrt: 'e3c_strasse_po2' }, k => { k.weg([0, .5, 'lin']); const q = k.w('verlobt'); filz(k, { welt: vor(k, 2.7, .1, .3), dreh: [[q - .2, 20], [q + .4, -8]], emo: 'smile', hold: { R: { p: 'post_strauss', y: -20, s: 1.1 } }, arms: { L: [.1, .9, 'relax'], R: [.2, .3, 'grip', 0, 'front', undefined, .6] } }); });
  // 2 Mit vier Frauen
  S(2, K, { fahrt: 'e3c_strasse_po2' }, k => { k.weg(.5); const V = [-1.45, -.62, .92, 1.72]; ['braut1', 'braut2', 'braut3', 'braut4'].forEach((n, i) => O.fig(k, n, { welt: vor(k, 4.0, V[i]), dreh: V[i] * -14, emo: 'love', arms: 'behind', phase: i * .5 })); filz(k, { welt: vor(k, 3.3, .14), dreh: 0, emo: 'awkward', noblink: true, arms: 'behind' }); k.sfx('heart', .1, .5); });
  // 3-5 Gespraech
  S(3, K, { fahrt: 'e3c_strasse_po3' }, k => { k.weg([.3, .6, 'lin']); k.schaerfe(2.8, 5); const a = vor(k, 2.4, .42), b = vor(k, 1.75, -.95); filz(k, { welt: a, zu: b, emo: 'awkward', arms: 'shrug' }); O.du(k, { welt: b, zu: a, weich: 3 }); });
  S(4, K, { fahrt: 'e3c_strasse_po2' }, k => { k.weg(.6); k.schaerfe(2.6, 5); du(k, { welt: vor(k, 2.15, 0, .6), dreh: -26, emo: 'deadpan', noblink: true }); });
  S(5, K, { fahrt: 'e3c_strasse_po3' }, k => { k.weg(.6); k.schaerfe(2.6, 5); filz(k, { welt: vor(k, 2.15, .1, .6), dreh: -18, emo: 'smile', noblink: true, arms: 'down' }); });
  S(6, K, { fahrt: 'e3c_strasse_po3' }, k => { k.weg(.6); const b = k.w('Über', 1) - .1, q = 1.55; filz(k, { welt: vor(k, 2.7, 0, .6), dreh: 0, kopf: [[.2, 0], [.7, -72], [q, -72], [q + .5, 72]], emo: 'worried', noblink: true, arms: 'behind' }); O.fig(k, 'braut2', { welt: vor(k, 5.2, -1.7, .6), dreh: 30, emo: 'love', arms: 'waveN' }); O.fig(k, 'braut4', { welt: vor(k, 5.2, 1.75, .6), dreh: -30, emo: 'love', arms: 'waveN' }); k.sfx('swish', .3, .3); k.sfx('swish', q, .3); });
  // 7-9 Das graue Auto
  const X = 1.0, E = [3.3, 1.75, .12];   // Fahrspur des Autos (faehrt nach +y), Standplatz an der Ecke
  S(7, K, { fahrt: 'e3c_strasse_po4' }, k => { k.weg([0, .4, 'lin']); k.mood('schleich'); auto(k, [[0, X, -6.5], [1.25, X, -.6, 'out']]); du(k, { welt: E, zu: [[0, [6, -3]], [.7, [2.7, -1.2]]], emo: 'neutral' }); k.sfx('engine', 0, .4); });
  S(8, K, { fahrt: 'e3c_strasse_po4' }, k => { k.weg(.6); k.schaerfe(3, 4); const a = vor(k, 2.12, .1, .6), h = k.w('Hier'); k.prop('post_innen', { welt: a, s: 1.12, schatten: 0, tiefe: .3, weit: 3 }); O.fig(k, 'fahrer', { welt: vor(k, 2.02, 0, .6), dreh: [[h - .3, 20], [h + .2, 36]], schatten: 0, dy: 105, emo: 'tired', arms: 'down' }); k.prop('post_tuer', { welt: vor(k, 1.9, .06, .6), s: 1.0, schatten: .4, weit: 4 }); });
  S(9, K, { fahrt: 'e3c_strasse_po3' }, k => { k.weg(.7); k.schaerfe(2.6, 5); du(k, { welt: vor(k, 2.05, 0, .7), dreh: -14, emo: 'deadpan', noblink: true }); });
  // 10-12 Ententeich
  S(10, K, { fahrt: 'e3c_strasse_po4' }, k => { k.weg([.4, .8, 'lin']); auto(k, [[0, X, -.6], [.35, X, -.7, 'in'], [1.25, X, 7.5, 'in']]); du(k, { welt: E, blick: [[0, -78], [.5, -78], [1.1, 62]], emo: 'neutral' }); k.sfx('engine', .1, .7); k.sfx('skid', .3, .4); });
  // Totale: das Auto von hinten die ganze Strasse hinunter, kleiner Platscher am Ende
  S([10, 'Am'], K, { fahrt: 'e3c_strasse_po5' }, k => { const p = k.w('Ententeich') - .1; k.weg([0, 1, 'lin']); k.cam([[0, 960, 540, 1], [p + .1, 960, 540, 1], [p + .4, 940, 520, 1.9, 'out']]); du(k, { welt: [2.95, 4.1, .12], blick: 98, emo: 'neutral' });
    if (k.t < p) k.prop('post_heck', { welt: [[0, X, 3.2], [p, .1, 37.6, 'in']], s: 1, breit: .9, dick: .5 }); else k.prop('post_heck', { welt: [0, 38.4, -.25], tief: 1, schatten: 0, weit: 3 });
    [[-2.4, 38.2, 0], [2.2, 38.6, 1], [3.2, 40.5, 0], [-1.4, 41, 1]].forEach(([x, y, r], i) => k.prop('ob_ente', { welt: [x, y, -.25], s: 1, flip: r, schatten: 0, hoch: [[p, 0], [p + .4, 1.4 + i * .3, 'out'], [p + 1.1, 0, 'in']] }));
    if (k.t >= p) k.prop('post_platsch', { welt: [0, 37.6, -.25], u: k.t - p, schatten: 0, weit: 6, gross: 8, dick: 1 }); k.sfx('engine', 0, .4); k.sfx('splash', p, 1); k.sfx('quack', p + .3, .7); });
  const teich = (k, o = {}) => { k.prop('ob_ente', { welt: [-.9, 41.0, -.25], s: .85, flip: 1, schatten: 0 }); k.prop('post_teichauto', { welt: [0, 39.3, -.25], schatten: 0, weit: 3, dick: .6 }); O.fig(k, 'fahrer', { welt: [.35, 39.2, 1.05], schatten: 0, legs: 'sitfloor', dreh: -20, emo: 'tired', arms: 'lap', noblink: true, overHead: c => { c.save(); c.translate(0, -156); c.scale(.72, .72); P.draw(c, 'ob_ente', {}, k.t); c.restore(); }, ...o }); k.prop('ob_ente', { welt: [1.1, 38.1, -.25], s: .85, schatten: 0 }); };
  S(11, K, { fahrt: 'e3c_strasse_po6' }, k => { k.weg([0, .4, 'lin']); teich(k); k.sfx('drip', .2, .4); k.sfx('quack', k.d - .3, .5); });
  S(12, K, { fahrt: 'e3c_strasse_po6' }, k => { k.weg(.5); k.schaerfe(2.8, 4); teich(k); du(k, { welt: vor(k, 2.2, -.95, .5), dreh: 18, emo: 'deadpan', noblink: true }); });
  // 13-16 Lotte auf der Treppe
  const ST = [-.6, .86, .18], F0 = [-1.75, .1], li = [.025, .03, '#ffcf8a', .5];
  const lotte = (k, o = {}) => O.lotte(k, { welt: ST, legs: 'sit', seat: 96, schatten: .4, dick: .3, dreh: -20, emo: 'tired', arms: 'lap', licht: li, sp: { top: '#cfe0f5', top2: '#8fb4e6', over: '#cfe0f5', outfit: 'shirt', pants: '#cfe0f5', shoes: '#ffb3c8' }, ...o });
  S(13, T, { fahrt: 'treppe_n3', tint: NA }, k => { k.trans('fade', .4); k.mood('ruhig'); k.weg([0, .5, 'lin']); const a = [-3.05, .75], b = [-1.95, .1]; k.sfx('door', .1, .5); du(k, { welt: [[.5, ...a], [k.d, ...b, 'lin']], blick: -30, legs: [[0, 'stand'], [.5, 'walk']], emo: 'tired', licht: li }); });
  S([13, 'Lotte'], T, { fahrt: 'treppe_n2', tint: NA }, k => { k.weg([0, .5, 'lin']); lotte(k, { look: [[0, 0, .7], [1.2, 0, .7], [1.5, -.3, -.2]], pitch: [[0, .3], [1.5, 0]] }); });
  S(14, T, { fahrt: 'treppe_n2', tint: NA }, k => { k.weg(1); k.cam([960, 560, 1.18]); lotte(k, { dreh: -10, emo: 'curious', look: [-.2, -.4] }); });
  S(15, T, { fahrt: 'treppe_n3', tint: NA }, k => { k.weg(.8); k.schaerfe(2.6, 4); const q = k.w('Morgen'); du(k, { welt: vor(k, 2.2, -.1, .8), dreh: 34, emo: [[0, 'smile'], [q, 'tired']], licht: li, look: [[0, .4, .5], [q + .3, .4, .5], [q + .55, -.4, 0]] }); });
  S(16, T, { fahrt: 'treppe_n2', tint: NA }, k => { k.weg([.6, 1, 'lin']); k.mood('traurig'); const n = k.w('nickt'); lotte(k, { noblink: true, emo: [[0, 'neutral'], [1.6, 'sad']], pitch: [[n - .1, 0], [n + .2, .5], [n + .5, 0], [n + .75, .4], [n + 1.05, 0], [1.7, 0], [2.1, .35]], look: [[0, -.2, -.3], [1.7, -.2, -.3], [2.0, 0, .8]] }); });
};
