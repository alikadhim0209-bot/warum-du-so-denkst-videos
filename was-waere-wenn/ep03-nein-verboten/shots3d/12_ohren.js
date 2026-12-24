// Kapitel 12 - Ohrenschuetzer: elf Fragen, kein Ja. Die zwoelfte war von Lotte.
module.exports = (S, L) => {
  const O = require('./_ob')(L), { P } = L, K = 'obernicken_a', vor = O.vor, cl = O.cl;
  const PALM = { L: [.5, .2, 'palm', 0, 'front', undefined, .5], R: [.12, .85, 'relax'] };
  const F = n => ({ fahrt: 'obernicken_a_' + n });
  // Gehoerschutz dreht mit dem Kopf (sp.gehoer); beim Aufsetzen schwebt er noch als Einzelteil
  const R2 = require('../../engine/rig2'), GH = { c: '#ffa02e', c2: '#e8781c', band: '#3b3f55' };
  const ohren = (y = 0) => c => { c.save(); c.translate(0, y); R2.gehoer(c, GH, -10, null); c.restore(); };
  const du = (k, o) => O.du(k, { emo: 'smile', ...o, sp: { gehoer: GH, ...o.sp } });
  const REDE = [[0, .1], [.12, .8], [.26, .3], [.4, .9], [.55, .2], [.7, .75], [.85, .15], [1, .85], [1.15, .3], [1.3, .9], [1.45, .2], [1.6, .7], [1.8, .1], [2, .8], [2.2, .2], [2.4, .8], [2.6, .1]];
  const taub = (k, t0) => k.sfx('heart', t0 || .1, .15);

  // 1 Aufsetzen
  S(1, K, F('tuer'), k => { const s = k.w('Ohrenschützer') - .1, u = cl((k.t - s + .5) / .5); k.trans('fade', .2); k.mood('schleich'); k.weg([0, .5, 'lin']); O.du(k, { welt: vor(k, 2.9, .1, .3), dreh: -10, emo: [[0, 'tired'], [s + .3, 'smile']], arms: [[0, 'down'], [s - .75, { L: [.42, -.75, 'grip', 0, 'front'], R: [.42, -.75, 'grip', 0, 'front'] }], [s + .35, 'down']], overHead: u > 0 ? ohren(-250 * (1 - u) ** 2) : undefined, noblink: true }); k.sfx('plopp', s, .6); });
  S([1, 'Die'], K, F('zoon'), k => { k.weg([.2, .5, 'lin']); k.schaerfe(3, 5); du(k, { welt: vor(k, 2.05, 0, .4), dreh: [[.2, 40], [1.3, -34]], emo: 'smug' }); });
  S([1, 'Wer'], K, F('zoo'), k => { const a = vor(k, 3.0, .6, .3), b = vor(k, 3.0, -.62, .3); k.weg(.3); O.fig(k, 'mann', { welt: a, zu: b, emo: 'curious', arms: { L: [.55, .15, 'palm', 0, 'front', undefined, .6], R: [.1, .9, 'relax'] }, talk: REDE, lean: 5 }); du(k, { welt: b, dreh: 14, emo: 'calm' }); });
  // 2 Es klappt
  S(2, K, F('zoo'), k => { k.weg(.8); k.schaerfe(3, 5); du(k, { welt: vor(k, 2.1, 0, .8), dreh: 0, emo: 'smug', arms: { L: [.42, .1, 'thumb', 0, 'front', undefined, .4], R: [.1, .9, 'relax'] }, noblink: true }); });
  S([2, 'Frau'], K, F('zoo'), k => { const a = vor(k, 2.8, .55, .6), b = vor(k, 2.8, -.6, .6); k.weg([.4, .8, 'lin']); O.fig(k, 'obst', { welt: a, zu: b, emo: 'worried', talk: REDE, arms: [[0, 'shrug'], [.9, PALM]], lean: 7 }); du(k, { welt: b, dreh: 10, pitch: [[.6, 0], [.8, .35], [1.0, 0], [1.2, .35], [1.4, 0]] }); });
  S([2, 'Der'], K, F('volk'), k => { const a = vor(k, 2.8, -.55, .5), b = vor(k, 2.8, .6, .5); k.weg(.5); O.fig(k, 'zahnarzt', { welt: a, zu: b, emo: 'worried', talk: REDE, arms: 'phone', hold: { R: { p: 'ob_telefon', y: -10 } }, lean: 6 }); du(k, { welt: b, dreh: -10 }); });
  S([2, 'Der', 2], K, F('volk'), k => { k.weg([.5, .9, 'lin']); const T = (d) => REDE.map(([t, v]) => [t + d, v]); O.fig(k, 'chor3', { welt: vor(k, 4.1, -1.0, .6), dreh: 24, emo: 'worried', talk: T(.1) }); O.fig(k, 'chor4', { welt: vor(k, 4.1, 1.05, .6), dreh: -24, emo: 'worried', talk: T(.2) }); O.fig(k, 'chor2', { welt: vor(k, 3.4, -1.45, .6), dreh: 44, emo: 'worried', talk: T(0), arms: PALM }); O.fig(k, 'saenger', { welt: vor(k, 3.4, 1.5, .6), dreh: -44, emo: 'worried', talk: T(.15), arms: 'shrug' }); du(k, { welt: vor(k, 2.75, 0, .6), dreh: 0, emo: 'calm' }); k.fx('notes', { x: 1500, y: 300 }); });
  S([2, 'Du'], K, F('gang'), k => { k.weg([0, .55, 'lin']); O.leute(k, 6, [-5, 3, 2.4, 5], (i) => ({ blick: -90, emo: 'curious', talk: REDE, arms: i % 2 ? PALM : 'down' }), 5); du(k, { welt: [[0, ...vor(k, 3.0, -1.2, 0)], [k.d, ...vor(k, 3.0, -.2, .55), 'lin']], blick: 0, kopf: -40, legs: 'walk', arms: 'walk' }); });
  S([2, 'Elf'], K, F('gang'), k => { k.weg([.55, 1, 'lin']); [['mann', -.4], ['postbote', .6], ['lehrerin', 1.6], ['patient', 2.6], ['baecker', 3.6]].forEach(([n, x], i) => O.fig(k, n, { welt: [x, 2.0 + (i % 2) * .5], blick: [[0, 180], [.5 + i * .12, 0]].map(([t, b]) => [t, -90 + (b ? -30 : 40)]), emo: 'confused', noblink: true })); du(k, { welt: [[0, ...vor(k, 3.2, -.5, .55)], [k.d, ...vor(k, 3.2, 1.2, 1), 'lin']], blick: 0, kopf: -30, legs: 'walk', arms: 'walk', emo: 'smug' }); });
  // 3 Die zwoelfte: hinter ihm steht Lotte und fragt
  S(3, K, F('rede'), k => { const l = vor(k, 4.5, 1.05, .1), d = vor(k, 2.25, -.62, .1); k.mood('keine'); k.weg([0, .35, 'lin']); O.lotte(k, { welt: l, dreh: -28, emo: 'neutral', look: [-.4, -.4], arms: 'down', talk: [[0, 0], [.15, .6], [.28, .1], [.42, .7], [.56, .2], [.7, .6], [.85, 0]], noblink: true }); du(k, { welt: d, dreh: -18, emo: 'calm' }); });
  // 4 Sie geht um die Ecke. Er merkt es zu spaet.
  const ECKE = [2.55, 7.75], WEG = (k, t0, d) => [[t0, 1.1, 6.6], [t0 + d * .75, ...ECKE, 'lin'], [t0 + d, 2.5, 8.9, 'lin']];
  S(4, K, F('rede'), k => { const e = k.w('Ecke'), m = k.w('erst'); k.mood('traurig'); k.weg(.35); const T = 2.35; if (k.t < T) O.lotte(k, { welt: WEG(k, -.4, T + .4), blick: [[0, 42], [T * .72, 42], [T * .85, 95]], legs: 'walk', arms: 'down', runter: 1 }); du(k, { welt: vor(k, 2.25, -.62, .1), dreh: [[m, -18], [e + .1, 128]], emo: [[0, 'calm'], [m + .2, 'neutral']], noblink: true }); });
  S([4, 'Ecke'], K, { ...F('rede'), off: .75 }, k => { k.weg(.9); k.schaerfe(3, 5); const w = cl((k.t - .1) / .5); du(k, { welt: vor(k, 2.1, -.1, .9), dreh: 28, emo: 'sad', noblink: true, look: [.7, 0], arms: [[0, 'down']] }); k.sfx('wind', .1, .4); });
};
