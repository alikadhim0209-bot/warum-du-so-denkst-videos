// Folge 4, Kapitel "putzplan": der Plan am Zaun, vierzehn Leute wischen, Diktat.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, HALTEN, BEIDE } = H, PS = [1.24, .2], DS = [-.5, .2];
  const plan = (k, o = {}) => k.prop('plan', { welt: [-1.55, 4.9], hoch: .95, s: .62, schatten: .3, ...o });
  Z(1, 's.sdz0', k => { k.mood('froehlich'); k.text('Du bist acht', { at: [960, 150], size: 84, t0: .3, color: '#fff3d6', style: 'pop' }); plan(k); A(k, 'du8', [[0, -3.0, 3.4], [1.8, -2.35, 3.95, 'lin']], [[0, 30], [1.8, 30], [2.2, 20]], { legs: [[0, 'walk'], [1.8, 'stand']], arms: [[0, 'walk'], [1.8, 'down']], emo: 'curious' }); }, { weg: [0, .6, 'lin'] });
  Z([1, 'Montag'], 's.sdz0', k => { plan(k, { welt: [-1.0, 3.55], hoch: 1.28, s: .95 }); k.sfx('paper', .1, .4); }, { weg: [.6, 1, 'lin'] });
  Z([1, 'Immer'], 's.sdz0', k => { plan(k, { welt: [-1.55, 4.9] }); A(k, 'du8', [-2.35, 3.95], 20, { emo: 'confused', look: [[0, .3, -.2], [1.2, .3, .3], [2.0, .3, -.2]], kopf: [[0, 0], [2.3, 0], [2.8, -40]] }); }, { weg: [.3, .9, 'lin'] });
  Z(2, 's.sdz0', k => { plan(k); A(k, 'du8', [-2.35, 3.95], 5, { emo: 'curious', arms: { L: [.2, .9, 'relax'], R: [.5, .2, 'point', 0, 'front'] } }); A(k, 'zoellner', [-.55, 4.0], 180, { emo: 'worried', arms: 'behind' }); }, { weg: [.2, .5, 'lin'] });
  Z(3, 's.sdn9', k => { A(k, 'zoellner', [-.1, .55], -78, { emo: 'deadpan', noblink: true, look: [[0, .6, -.3], [.4, .6, -.3], [.6, -.2, .4]], arms: 'behind' }); }, { weg: [.3, .7, 'lin'] });
  Z(4, 's.sdn9', k => { A(k, 'du8', [.1, .8], -80, { emo: 'confused', look: [.2, -.4] }); }, { weg: .6 });
  Z(5, 's.sdn9', k => { A(k, 'zoellner', [-.1, .55], -78, { emo: [[0, 'deadpan']], noblink: true, look: [-.2, .4], tilt: [[0, 0], [.5, 4, 'io']], arms: 'crossed' }); }, { weg: [.7, 1, 'lin'] });
  Z(6, 's.sdr4', k => {  [[.6, .2, .5], [1.4, -.9, .3], [-1.0, 1.1, .7], [-2.6, -.6, .8], [.2, 1.6, .35], [3.1, -.2, .22]].forEach(([x, y, r], i) => H.boden(k, Array.from({ length: 14 }, (_, j) => { const a = j / 14 * 6.283, q = r * (.75 + .25 * Math.sin(j * 2.3 + i)); return [x + Math.cos(a) * q, y + Math.sin(a) * q * .7]; }), '#5a4634', { strich: 0, a: .55 })); A(k, 'du8', [2.6, .9], 168, { look: [0, .5] }); }, { weg: [0, .5, 'lin'] });
  Z([6, 'Leider'], 's.sdn9', k => { A(k, 'du8', [.1, .8], -72, { emo: 'deadpan', noblink: true, look: [0, .8], pitch: .4 }); }, { weg: .8 });
  const wisch = (k, n, x, y, b, i, o = {}) => { const w = Math.sin(k.t * 3.2 + i); A(k, n, [x, y], b, { emo: 'tired', lean: 8, arms: { L: [.05, .3 + .05 * w, 'grip', 0, 'front', undefined, .7], R: [.05, .62 - .05 * w, 'grip', 0, 'front', undefined, .8] }, ...o }); const d = Math.cos(b * Math.PI / 180), e = Math.sin(b * Math.PI / 180); k.prop('mopp', { welt: [x + d * .42 + w * .1, y + e * .42 - .02], rot: (d < 0 ? 12 : -12) + w * 5, s: .72, schatten: .3 }); };
  Z(7, 's.sdr4', k => { const N = ['kalle', 'marquardt', 'zoellner', 'papa', 'n1t', 'mama', 'timo', 'n3t', 'n5t', 'n2t']; N.forEach((n, i) => wisch(k, n, 3.0 - Math.floor(i / 2) * 1.35, i % 2 ? 1.45 : -1.6, i % 2 ? 215 : 150, i)); k.sfx('swish', .3, .25); k.sfx('swish', 1.3, .25); }, { weg: [0, .8, 'lin'] });
  Z([7, 'Alle'], 's.sdw1', k => { ['kalle', 'marquardt', 'zoellner', 'papa', 'n1t', 'mama', 'timo', 'n3t', 'n5t', 'n2t', 'n4t', 'n6t', 'n7t', 'petersen'].forEach((n, i) => wisch(k, n, -4.6 + (i % 7) * 1.25 + (i > 6 ? .5 : 0), i > 6 ? -.6 : 1.3, i % 2 ? 200 : -20, i)); }, { weg: [.1, .7, 'lin'] });
  Z([7, 'So'], 's.sdn9', k => { wisch(k, 'zoellner', -.35, .75, -35, 0, { emo: [[0, 'tired'], [1.7, 'deadpan']], look: [[0, .2, .8], [1.6, .2, .8], [1.8, .6, 0]] }); k.prop('eimer', { welt: [-1.35, .9], s: 1 }); k.sfx('squeak', .5, .2); }, { weg: [.2, .9, 'lin'] });
  const PE = (k, o = {}) => A(k, 'petersen', PS, 180, { legs: 'sit', seat: H.sitz(1.76, 'old'), arms: 'lap', tiefe: -.05, ...o }), DU = (k, o = {}) => A(k, 'du8', DS, 0, { legs: 'sit', seat: H.duSitz(8), dangle: true, arms: 'lap', ...o });
  const T1 = (k, a, x, y, o = {}) => k.prop('tasse', { welt: [x, y, .755], art: a, s: .95, schatten: .5, ...o });
  Z(8, 'p.tk1', k => { k.mood('ruhig'); PE(k); A(k, 'du8', [[0, -1.6, -.55], [2, -1.25, -.2, 'lin']], 28, { legs: 'walk', arms: 'walk' }); }, { weg: [0, .6, 'lin'] });
  Z([8, 'Sein'], 'p.tk5', k => { H.rutsch(k, 't', .5); PE(k, { legs: [[0, 'sit'], [.35, 'sitkick'], [1.4, 'sit']] }); k.sfx('creak', .5, .6); }, { weg: .5 });
  Z([8, 'setzt'], 'p.tk1', k => { PE(k); DU(k, { emo: 'neutral', lean: 4 }); T1(k, 'anker', .72, .1, { dampf: 1 }); T1(k, 'ente', .1, .1, { dampf: 1 }); }, { weg: [.2, .7, 'lin'] });
  Z([8, 'weil'], 'p.tk5', k => { PE(k); A(k, 'du8', [-.42, .2], 0, { legs: 'sit', seat: H.duSitz(8), arms: 'lap' }); k.sfx('creak', .7, .25); }, { weg: .5, off: -.05 });
  Z(9, 'p.tk2', k => { PE(k, { emo: 'neutral', arms: HALTEN('R', .5), hold: { R: { p: 'tasse', art: 'anker', dampf: 1 } } }); T1(k, 'ente', .1, .1); }, { weg: [.1, .6, 'lin'] });
  Z(10, 'p.tk3', k => { DU(k, { emo: 'surprised', look: [.3, -.2] }); T1(k, 'ente', .0, .1, { dampf: 1 }); }, { weg: [.2, .7, 'lin'] });
  Z(11, 'p.tk2', k => { PE(k, { emo: [[0, 'neutral'], [1.3, 'awkward']], noblink: true, arms: HALTEN('R', .5), hold: { R: { p: 'tasse', art: 'anker' } } }); }, { weg: .8 });
  Z(12, 'p.tk3', k => { DU(k, { emo: 'confused', noblink: true, tilt: [[0, 0], [.4, 5, 'io']] }); T1(k, 'ente', .0, .1); }, { weg: .7 });
  Z(13, 'p.tk2', k => { PE(k, { emo: 'smile', noblink: true, arms: { L: [.1, .7, 'relax', 0, 'front'], R: [.05, .5, 'palm', 0, 'front', undefined, 1.0] }, hold: { R: { p: 'kuchenstueck', sorte: 1, y: -8 } } }); k.sfx('pop', .05, .4); }, { weg: .8, off: -.05 });
};
