// Folge 4, Kapitel "wach": DU wacht mitten auf der Strasse auf.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, schlaf, HALTEN, BEIDE } = H, D = 'du14s';
  Z(1, 's.snp6', k => { k.mood('ruhig'); H.schein(k, -.6, -9.5, 2.4, 5.5, .9, '255,226,150'); schlaf(k, 'du14p', [[0, .35, 1.9], [4, .15, .9, 'lin']], 95, { legs: 'walk' }); }, { weg: [0, .8, 'lin'], tint: '#c4bcf4', trans: ['dissolve', .5] });
  Z([1, 'so'], 's.snp6', k => { H.schein(k, -.6, -9.5, 2.4, 4.5, .8, '255,226,150'); }, { weg: [.6, 1, 'lin'], tint: '#c4bcf4' });
  Z([1, 'Nur'], 's.snp6', k => { const a = k.kf([[0, .8], [1.0, .0, 'io']]); if (a > .01) H.schein(k, -.6, -9.5, 2.4, 4.5, a, '255,226,150'); k.sfx('tick', .95, .6); }, { weg: 1, tint: '#b0a8ea' });
  Z(2, 's.snn9', k => { k.mood('keine'); const w = 1.25; A(k, D, [-.12, .3], -72, { emo: [[0, 'sleep'], [w, 'neutral'], [w + .8, 'confused']], noblink: true, look: [[0, 0, 0], [w + .6, 0, 0], [w + .75, -.8, 0], [w + 1.3, .8, 0]] }); }, { weg: .5 });
  Z(3, 's.snw1', k => { A(k, D, [-.3, .2], [[0, -80]], { emo: 'confused', kopf: [[0, 0], [.6, -40, 'io'], [1.8, 40, 'io']] }); k.sfx('wind', 0, .3); }, { weg: [0, .5, 'lin'] });
  Z([3, 'Das', 2], 's.snl3', k => { A(k, D, [-3.6, .5], [[0, 178], [1.6, 178]], { emo: 'shocked', noblink: true, look: [[0, .7, 0], [.8, -.7, 0], [1.5, 0, 0]] }); }, { weg: [0, .6, 'lin'] });
  Z([3, 'und'], 's.snn9', k => { H.uhr(k, '3:12', .5); A(k, D, [-.12, .3], -72, { emo: 'worried', noblink: true, look: [0, 0] }); k.sfx('bling', .5, 0); }, { weg: [.3, .7, 'lin'] });
  Z(4, 's.snr4', k => { A(k, D, [3.0, .5], [[0, 0]], { emo: 'worried' }); }, { weg: [.2, .7, 'lin'] });
  Z(5, 's.snk5', k => { const b = k.w('knallst') + .1; A(k, D, [[0, -3.35, 2.55], [b - .45, -3.35, 2.55], [b, -4.02, 3.15, 'in']], -60, { emo: [[0, 'worried'], [b, 'shocked']], noblink: true, legs: [[0, 'stand'], [b - .45, 'walk'], [b, 'stand']], tilt: [[0, 0], [b, 0], [b + .08, -9, 'out'], [b + .5, 0, 'io']] }); k.sfx('thud', b, .8); k.shake(b, .3, 8); }, { weg: [.2, .6, 'lin'] });
  Z(6, 's.snk5', k => { A(k, D, [-3.95, 3.0], -58, { emo: [[0, 'strain'], [.7, 'confused']], noblink: true }); }, { weg: .7 });
  Z(7, 's.snk5', k => { A(k, D, [-3.75, 3.05], [[0, -58], [.4, 165, 'io']], { emo: 'surprised', arms: [[0, 'down'], [.4, { L: [.2, .9, 'relax'], R: [.05, .2, 'palm', 0, 'front', undefined, 1.0] }]], look: [.1, 0] }); k.sfx('squeak', .7, .2); }, { weg: [.6, .9, 'lin'] });
  Z(8, 's.snn9', k => { A(k, D, [-.12, .4], -76, { emo: 'worried', noblink: true, look: [[0, 0, 0], [.3, 0, 1]], pitch: [[0, 0], [.3, 0], [.7, .8, 'io']] }); }, { weg: .6 });
  Z([8, 'Da'], 's.snf7', k => { A(k, D, [-4.05, 2.75], -60, { }); }, { weg: .5 });
  Z([8, 'Schwarz'], 's.snf7', k => { A(k, D, [-3.75, 2.35], -62, { }); k.sfx('thud', .05, .35); }, { weg: .5, off: -.05 });
  Z(9, 's.snn9', k => { A(k, D, [-.12, .3], -72, { emo: [[0, 'worried'], [1.9, 'deadpan']], noblink: true, look: [[0, 0, .7], [1.0, 0, .7], [1.4, 0, 0]] }); }, { weg: [.4, .9, 'lin'] });
};
