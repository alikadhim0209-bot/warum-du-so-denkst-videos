// Folge 4, Kapitel "kakao": Herr Petersen am Boden. Ich bin wach.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, HALTEN, BEIDE, LIEGT } = H;
  const DU = (k, o = {}) => A(k, 'du14s', [.75, -2.95], 150, { emo: 'worried', noblink: true, ...o });
  const FREI = { L: [.05, .85, 'palm', 0, 'front', undefined, .9], R: [.35, .35, 'palm', 0, 'front'] };
  Z(1, 'p.nv6', k => { k.mood('traurig'); LIEGT(k); }, { weg: [0, .6, 'lin'] });
  Z([1, 'Seine'], 'p.nv9', k => { LIEGT(k); DU(k, { welt: [.35, -2.75], legs: 'crouch', arms: BEIDE(.5, .7) }); }, { weg: [.5, .9, 'lin'] });
  Z(2, 'p.nv6', k => { LIEGT(k, { emo: [[0, 'strain'], [.3, 'smile']], look: [.5, .2] }); }, { weg: .8 });
  Z(3, 'p.nv6', k => { LIEGT(k, { emo: 'neutral', look: [.5, .2], arms: FREI }); }, { weg: [.4, .7, 'lin'] });
  Z([3, 'Die'], 'p.nv7', k => { k.prop('gloeckchen', { welt: [.36, -.2, 1.42], s: 1.3, schwung: 5 * Math.sin(k.t * 3), schatten: .4 }); k.sfx('wind', 0, .25); }, { weg: .5 });
  Z([3, 'Schlüssel'], 'p.nv9', k => { LIEGT(k, { emo: 'deadpan', look: [[0, -.3, -.6], [.9, -.3, -.6], [1.3, .5, .1]], noblink: true }); }, { weg: [.3, .7, 'lin'] });
  Z(4, 'p.nv9', k => { LIEGT(k, { emo: 'calm', talk: Math.abs(Math.sin(k.t * 9)) * .4, look: [.4, .1] }); DU(k, { legs: 'crouch', welt: [.55, -2.75] }); }, { weg: [.3, .8, 'lin'] });
  Z([4, 'So'], 'p.nv6', k => { LIEGT(k, { emo: 'calm', look: [.5, 0] }); DU(k, { welt: [1.0, -2.9], legs: 'crouch', emo: [[0, 'worried'], [1.0, 'confused']] }); }, { weg: [.6, 1, 'lin'] });
  Z(5, 'p.nv9', k => { LIEGT(k, { emo: 'neutral', arms: FREI }); }, { weg: [.6, 1, 'lin'] });
  Z([5, 'Nicht'], 'p.nv4', k => { k.sfx('tick', .4, .3); }, { weg: .5 });
  Z(6, 'p.nv9', k => { DU(k, { welt: [.35, -2.75], blick: -70, emo: [[0, 'worried'], [1.1, 'sad']], look: [[0, 0, 0], [1.0, 0, 0], [1.4, 0, .7]] }); }, { weg: [.7, 1, 'lin'] });
  Z(7, 'p.nv6', k => { const s = k.w('schiebt'); LIEGT(k, { emo: [[0, 'neutral'], [s, 'strain'], [s + .7, 'neutral']], legs: 'sitfloor', arms: FREI, look: [.6, .5], dy: 0, welt: [[0, -.35, -2.25], [s, -.35, -2.25], [s + .5, -.3, -2.25, 'io']] }); k.sfx('creak', s + .1, .7); }, { weg: .8 });
  Z([7, 'Zwei'], 'p.nv9', k => { LIEGT(k, { emo: 'smile', noblink: true, look: [.5, .2] }); DU(k, { welt: [.75, -2.7], blick: 190, emo: 'surprised', look: [0, .7] }); }, { weg: [.7, 1, 'lin'] });
  Z(8, 'p.nv9', k => { LIEGT(k, { emo: 'calm', look: [.3, 0] }); }, { weg: [.2, .7, 'lin'] });
  Z([8, 'Ohne'], 'p.nv6', k => { LIEGT(k, { emo: 'neutral', look: [[0, .5, .1], [1.6, -.3, .6]] }); }, { weg: [.5, .8, 'lin'] });
  Z([8, 'Der'], 'p.nv9', k => { DU(k, { welt: [.3, -2.7], blick: -72, emo: 'surprised' }); }, { weg: [.8, 1, 'lin'] });
  Z(9, 'p.nv6', k => { LIEGT(k, { look: [0, .6] }); DU(k, { welt: [1.0, -2.9], legs: 'crouch', emo: 'worried', arms: { L: [.2, .9, 'relax'], R: [.05, .4, 'palm', 0, 'front', undefined, .9] } }); }, { weg: [.7, .9, 'lin'] });
  Z(10, 'p.nv9', k => { DU(k, { welt: [.3, -2.7], blick: -72, emo: 'neutral' }); }, { weg: 1 });
  Z(11, 'p.nv6', k => { LIEGT(k, { blick: [[0, -58], [.35, -20, 'io']], emo: [[0, 'calm'], [.25, 'surprised']], noblink: true, look: [.4, 0] }); }, { weg: 1, off: -.8 });
  Z(12, 'p.nv6', k => { LIEGT(k, { emo: 'awkward', noblink: true, look: [[0, .4, 0], [1.0, -.6, -.2]], arms: FREI }); DU(k, { welt: [.85, -2.75], blick: 175, emo: 'surprised' }); }, { weg: 1 });
};
