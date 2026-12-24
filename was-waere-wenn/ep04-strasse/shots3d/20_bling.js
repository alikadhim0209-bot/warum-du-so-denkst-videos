// Folge 4, Kapitel "bling": Hilfe, Stille, ein Gloeckchen, vierzehn Lichter.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, HALTEN, LIEGT } = H, D = 'du14s';
  const KLINGE = { L: [.18, .93, 'relax'], R: [.55, .0, 'grip', 0, 'front'] };
  Z(1, 'p.nv6', k => { k.mood('keine'); LIEGT(k, { look: [.3, .7] }); }, { weg: [0, .4, 'lin'] });
  Z([1, 'dein'], 'z.sz2', k => { k.prop('handy', { welt: [-1.15, 1.2, .58], rot: 74, an: 1, s: 1.1 }); }, { weg: [.2, .5, 'lin'], tint: '#6f7cc4' });
  Z([1, 'Also'], 's.snl3', k => { A(k, D, [[0, -2.2, -1.6], [1.9, -3.4, .5, 'lin']], [[0, 125], [1.9, 125], [2.2, 180, 'io']], { emo: 'determined', legs: [[0, 'run'], [1.9, 'stand']], arms: [[0, 'run'], [1.9, 'down']] }); for (let i = 0; i < 6; i++) k.sfx('tap', .1 + i * .3, .4); }, { weg: [0, .6, 'lin'] });
  Z(2, 's.snn9', k => { A(k, D, [-.12, .3], -72, { emo: 'shocked', noblink: true, arms: 'cheeks', lean: -3 }); }, { weg: .4 });
  Z(3, 's.snw1', k => { A(k, D, [-.3, .2], -80, { emo: 'worried', noblink: true }); }, { weg: [.2, .5, 'lin'], off: -.6 });
  Z(4, 's.snm2', k => { A(k, D, [-.1, .5], -80, { emo: 'shocked', noblink: true, arms: 'overhead' }); }, { weg: .5 });
  Z(5, 's.snh8', k => { k.sfx('snore', .2, .9); k.sfx('snore', 1.9, .7); }, { weg: [0, .8, 'lin'] });
  Z([5, 'Diese'], 's.snr4', k => { A(k, D, [2.7, .5], 0, { emo: 'worried', noblink: true, arms: 'hips' }); }, { weg: [.2, .6, 'lin'] });
  Z([5, 'Und'], 's.snw1', k => { k.prop('tonneblau', { welt: [3.0, 3.6], s: .9, rot: 84 }); }, { weg: .9 });
  Z(6, 's.snn9', k => { A(k, D, [-.12, .3], -72, { emo: [[0, 'worried'], [1.2, 'determined']], noblink: true, look: [[0, 0, .4], [1.1, -.8, 0]] }); }, { weg: [.4, .7, 'lin'] });
  Z(7, 'p.nv7', k => { k.prop('gloeckchen', { welt: [.36, -.2, 1.42], s: 1.3, schwung: 4 * Math.sin(k.t * 3), schatten: .4 }); }, { weg: .5 });
  Z([7, 'Es'], 'p.nv2', k => { k.prop('gloeckchen', { welt: [.36, -.24, 1.42], s: 1, schatten: 0 }); A(k, D, [[0, -.35, -1.9, .0], [1.6, -.1, -.95, .48, 'lin']], 70, { legs: [[0, 'walk'], [1.6, 'stand']], look: [.1, 0] }); }, { weg: [.6, 1, 'lin'] });
  Z([7, 'Du'], 's.snn9', k => { A(k, D, [-.12, .3], -72, { emo: 'determined', noblink: true, look: [.4, -.2], arms: KLINGE, hold: { R: { p: 'gloeckchen', s: 1.25, y: 2 } } }); }, { weg: [.7, 1, 'lin'] });
  Z(8, 's.snn9', k => { const b = k.w('Bling'); A(k, D, [-.12, .3], -72, { emo: 'neutral', noblink: true, look: [.4, -.2], arms: { L: [.18, .93, 'relax'], R: [.55 + .05 * Math.sin(k.t * 30) * (k.t > b && k.t < b + .4 ? 1 : 0), .0, 'grip', 0, 'front'] }, hold: { R: { p: 'gloeckchen', s: 1.25, y: 2 } } }); k.sfx('bling', b, 1); }, { weg: 1, off: -.3 });
  Z(9, 's.slw1', k => { const F = H.FENSTER14, W = ['Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht'], t = W.map(w => k.w(w)); H.lichter(k, 'strasse_snw1', F.slice(0, 8).map((f, i) => [...f, t[i]])); A(k, D, [-.3, .2], [[0, -80], [1.2, 100, 'io']], { emo: 'surprised' }); t.forEach(x => k.sfx('tick', x, .7)); }, { weg: 0 });
  Z(10, 's.slw1', k => { k.mood('gross'); const F = H.FENSTER14; H.lichter(k, 'strasse_snw1', F.map((f, i) => [...f, i < 8 ? -1 : -.02 + (i - 8) * .1])); A(k, D, [-.3, .2], 100, { emo: 'surprised' }); for (let i = 0; i < 6; i++) k.sfx('tick', .05 + i * .1, .5); }, { weg: 0, off: -.7 });
  Z([10, 'Lichter'], 's.sln9', k => { A(k, D, [-.12, .3], -72, { emo: [[0, 'surprised'], [.4, 'touched']], noblink: true, arms: KLINGE, hold: { R: { p: 'gloeckchen', s: 1.25, y: 2 } } }); }, { weg: [.2, .4, 'lin'], off: .1 });
};
