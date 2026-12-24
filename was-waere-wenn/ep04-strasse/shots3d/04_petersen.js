// Folge 4, Kapitel "petersen": Leuchtturmwaerter, zwei Stuehle, nasse Ente, Koffer.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, HALTEN, BEIDE } = H, PS = [1.24, .2], DS = [-.62, .2];
  const PE = (k, o = {}) => A(k, 'petersen', PS, 180, { legs: 'sit', seat: H.sitz(1.76, 'old'), arms: 'lap', tiefe: -.05, ...o }), DU = (k, o = {}) => A(k, 'du4', DS, 0, { legs: 'sit', seat: H.duSitz(4), dangle: true, arms: 'lap', ...o });
  const T1 = (k, a, x, y, o = {}) => k.prop('tasse', { welt: [x, y, .755], art: a, s: .95, schatten: .5, tiefe: -.02, ...o });
  Z(1, 'p.av1', k => { k.mood('petersen'); A(k, 'petersen', [0, -.45, .48], -90, { emo: 'neutral', arms: { L: [.2, .92, 'relax'], R: [.5, -.35, 'grip', 0, 'front'] } }); A(k, 'du4', [.1, -5.5], 90); }, { weg: [0, .5, 'lin'] });
  Z([1, 'vierzig'], 'p.av2', k => { A(k, 'petersen', [0, -.5, .48], -70, { emo: 'deadpan', arms: 'behind', look: [[0, .5, -.3], [2, .5, -.3]] }); k.sfx('wind', .1, .3); k.sfx('creak', 1.2, .15); }, { weg: [0, .6, 'lin'] });
  Z([1, 'Meer'], 'p.av3', k => { k.text('Meer: 400 km', { at: [1420, 170], size: 84, t0: .35, color: '#dff3ff', style: 'pop' }); A(k, 'petersen', [0, -.55, .48], [[0, -100]], { emo: 'neutral', arms: { L: [.2, .92, 'relax'], R: [.1, -.05, 'salute', 0, 'front'] }, look: [-.8, 0] }); }, { weg: [.2, .8, 'lin'] });
  Z([1, 'Lampe'], 'p.av4', k => { const a = k.t > .35; if (a) H.schein(k, 0, -.42, 2.74, 1.0, .22); k.sfx('tick', .33, .6); }, { weg: .5, off: -.2 });
  Z(2, 'p.av2', k => { A(k, 'petersen', [.35, -.55, .48], 215, { emo: 'neutral', look: [-.3, .7] }); A(k, 'du4', [-.5, -.75, .48], 40, { emo: 'curious', look: [.2, -.9], arms: { L: [.15, .9, 'relax'], R: [.4, -.3, 'point', 0, 'front'] } }); }, { weg: [.3, .8, 'lin'] });
  Z(3, 'p.av3', k => { A(k, 'petersen', [-.1, -.6, .48], -72, { emo: 'deadpan', noblink: true, look: [.3, .4] }); }, { weg: .5 });
  Z(4, 'p.av2', k => { A(k, 'petersen', [.35, -.55, .48], 215, { emo: 'deadpan', look: [-.3, .7] }); A(k, 'du4', [-.5, -.75, .48], [[0, 40], [.35, 40], [.8, -60]], { emo: 'confused', look: [0, -.2], arms: [[0, 'down'], [.8, 'shrug']] }); }, { weg: .8 });
  Z(5, 'p.av3', k => { A(k, 'petersen', [-.1, -.6, .48], [[0, -72]], { emo: [[0, 'neutral'], [1.2, 'smile']], noblink: true, look: [[0, .3, .4], [.8, .3, .4], [1.0, -.7, 0]] }); }, { weg: [.5, .8, 'lin'] });
  Z(6, 'p.tk1', k => { PE(k); A(k, 'du4', [[0, -1.55, -.35], [2.2, -1.25, -.15, 'lin']], 25, { legs: [[0, 'walk'], [2.2, 'stand']], emo: 'curious' }); T1(k, 'anker', .72, .1); T1(k, 'ente', .05, .1); }, { weg: [0, .8, 'lin'] });
  Z([6, 'schiebt'], 'p.tk5', k => { PE(k, { legs: [[0, 'sit'], [.35, 'sitkick'], [1.6, 'sit']] }); k.sfx('creak', .5, .6); }, { weg: .5 });
  Z([6, 'Das'], 'p.tk2', k => { PE(k, { emo: 'deadpan', look: [[0, 0, .2], [1.2, 0, .2]], tilt: [[0, 0], [.8, 0], [1.1, 6, 'io'], [1.6, 2, 'io']] }); }, { weg: [0, .6, 'lin'] });
  Z([6, 'Setz'], 'p.tk1', k => { PE(k); DU(k, { emo: 'happy' }); T1(k, 'anker', .72, .1); T1(k, 'ente', .05, .1); k.sfx('thud', .1, .3); }, { weg: .9 });
  Z(7, 'p.tk6', k => { T1(k, 'anker', .85, .3, { dampf: 1 }); T1(k, 'ente', .2, .25); }, { weg: [0, .6, 'lin'] });
  Z([7, 'Die'], 'p.tk6', k => { T1(k, 'ente', .4, .15, { nass: 1, leer: 1, s: 1.5 }); k.sfx('drip', .3, .6); k.sfx('drip', 1.2, .5); }, { weg: [.6, 1, 'lin'] });
  Z(8, 'p.tk2', k => { DU(k, { emo: 'curious', look: [.3, -.2] }); PE(k, { emo: 'neutral' }); T1(k, 'ente', .1, .1, { nass: 1, leer: 1 }); }, { weg: [.2, .6, 'lin'] });
  Z(9, 'p.tk2', k => { PE(k, { emo: 'deadpan', noblink: true }); T1(k, 'ente', .1, .1, { nass: 1, leer: 1 }); }, { weg: .9 });
  Z(10, 'p.tk3', k => { DU(k, { emo: 'surprised' }); T1(k, 'ente', .0, .1, { nass: 1, leer: 1 }); }, { weg: .5 });
  Z(11, 'p.tk2', k => { PE(k, { emo: 'smile', noblink: true, arms: { L: [.1, .7, 'relax', 0, 'front'], R: [.05, .5, 'palm', 0, 'front', undefined, 1.0] }, hold: { R: { p: 'kuchenstueck', sorte: 3, y: -8 } } }); k.sfx('pop', .05, .4); }, { weg: .9, off: -.05 });
  Z(12, 'p.tk4', k => { k.sfx('creak', .2, .2); }, { weg: [0, 1, 'lin'] });
  Z([12, 'dicken'], 'p.tk3', k => { DU(k, { emo: 'curious', look: [[0, .9, -.1], [1.4, .9, -.1]], blick: 25, arms: BEIDE(.35, .6), hold: { R: { p: 'kuchenstueck', sorte: 3, y: -8, s: .8 } } }); }, { weg: [.4, .9, 'lin'] });
  Z([12, 'Danach'], 'p.tk1', k => { PE(k, { emo: 'neutral' }); DU(k, { emo: [[0, 'neutral'], [1.6, 'tired']], arms: 'lap' }); [0, 1, 2].forEach(i => k.prop('kuchenstueck', { welt: [-.08 + i * .27, .02 + (i % 2) * .14, .76], sorte: i + 1, s: .8, schatten: .4 })); }, { weg: [.2, .7, 'lin'] });
  Z([12, 'aber'], 'p.tk3', k => { DU(k, { emo: 'tired', blick: -20, noblink: true, arms: 'lap', look: [[0, 0, 0], [1.2, 0, 0]] }); k.prop('kuchenstueck', { welt: [.05, .1, .76], sorte: 2, schatten: .4 }); k.sfx('munch', .2, .3); }, { weg: .9 });
};
