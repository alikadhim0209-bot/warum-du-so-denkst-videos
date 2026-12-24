// Folge 4, Kapitel "baeckerei": Nein danke.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, HALTEN, BEIDE } = H, VK = [1.45, 1.75];
  const MA = (k, o = {}) => A(k, 'marquardt', VK, -105, { emo: 'tired', ...o });
  Z(1, 's.sdn9', k => { k.mood('froehlich'); k.text('Du bist vierzehn', { at: [960, 150], size: 84, t0: .2, color: '#fff3d6', style: 'pop' }); A(k, 'du14', [-.1, .55], -74, { emo: [[0, 'neutral'], [1.0, 'annoyed']], arms: 'crossed' }); }, { weg: [0, .6, 'lin'] });
  Z([1, 'auf'], 's.sdm2', k => { A(k, 'du14', [-.2, 1.0], -80, { emo: 'annoyed', arms: 'crossed', look: [-.7, 0] }); A(k, 'mama', [-1.7, 2.4], -45, { emo: 'happy', arms: 'wave' }); A(k, 'papa', [1.6, 2.4], -130, { emo: 'happy', arms: 'wave' }); }, { weg: [.4, .8, 'lin'] });
  Z(2, 'b.sc1', k => { k.mood('gemuetlich'); A(k, 'du14', [[0, -2.6, .3], [1.8, -1.9, .35, 'lin']], 10, { legs: [[0, 'walk'], [1.8, 'stand']], arms: 'down' }); k.sfx('ding', .1, .5); }, { weg: [0, .6, 'lin'] });
  Z([2, 'Die'], 'b.sc4', k => { A(k, 'du14', [-1.35, .45], [[0, 60], [.6, 60], [1.2, -30]], { emo: 'curious', look: [[0, 0, -.1], [1.2, .5, 0]] }); }, { weg: [0, .6, 'lin'] });
  Z(3, 'b.sc4', k => { A(k, 'du14', [-1.0, .3], -25, { emo: 'curious', look: [.5, 0], arms: { L: [.2, .9, 'relax'], R: [.75, .25, 'thumb', 0, 'front'] } }); }, { weg: [.5, .9, 'lin'] });
  Z(4, 'b.sc3', k => { MA(k, { emo: 'smile', look: [-.3, .1] }); }, { weg: [0, .6, 'lin'] });
  Z([4, 'Falls'], 'b.sc3', k => { const g = k.we('fragst'); MA(k, { emo: [[0, 'neutral'], [g, 'shocked']], noblink: true, look: [-.3, .1] }); }, { weg: .8 });
  Z(5, 'b.sc3', k => { MA(k, { emo: 'shocked', noblink: true, arms: 'mouth', look: [[0, 0, 0], [.9, -.9, 0], [1.4, .9, 0]] }); }, { weg: .9 });
  Z([5, 'Dann'], 'b.sc2', k => { A(k, 'du14', [1.25, -.25], 112, { emo: 'neutral', look: [.4, 0] }); A(k, 'marquardt', [.95, 1.6], 215, { emo: 'happy', noblink: true, arms: { L: [.2, .92, 'relax'], R: [.05, .38, 'palm', 0, 'front', undefined, k.kf([[0, .3], [.35, 1.15, 'out']])] }, hold: { R: { p: 'kuchenstueck', sorte: 0, y: -8 } } }); k.sfx('pop', .3, .4); }, { weg: [0, .6, 'lin'] });
  Z(6, 'b.sc4', k => { A(k, 'du14', [-1.0, .3], -25, { emo: 'deadpan', noblink: true, look: [.5, 0] }); }, { weg: .8 });
  Z(7, 'b.sc3', k => { const f = .35, u = Math.max(0, k.t - f); MA(k, { emo: [[0, 'smile'], [.1, 'shocked']], noblink: true, arms: { L: [.2, .92, 'relax'], R: [.25, .3, k.t < f ? 'grip' : 'palm', 0, 'front'] } }); k.prop('zange', { welt: [1.5, 1.2], hoch: Math.max(1.02, 1.2 - 3.5 * u * u), rot: k.t < f ? 10 : Math.min(92, 10 + u * 400), s: 1.1, schatten: 0 }); k.sfx('metal', f + .28, .8); }, { weg: .7 });
  Z([7, 'Das'], 'b.sc2', k => { A(k, 'du14', [1.25, -.25], 112, { emo: 'deadpan', look: [.4, 0], noblink: true }); A(k, 'marquardt', [.95, 1.6], 215, { emo: 'shocked', noblink: true, arms: { L: [.2, .92, 'relax'], R: [.05, .38, 'palm', 0, 'front', undefined, 1.15] }, hold: { R: { p: 'kuchenstueck', sorte: 0, y: -8 } } }); k.sfx('tick', .5, .5); k.sfx('tick', 1.3, .5); }, { weg: [.6, 1, 'lin'] });
  Z(8, 's.sdr4', k => { [['kalle', 3.0, 1.5, 0], ['zoellner', 2.2, -.9, 1], ['papa', .9, 1.55, 0], ['timo', .1, -.9, 1], ['n1t', -1.2, 1.55, 0], ['n3t', -2.0, -.9, 1]].forEach(([n, x, y, d], i) => A(k, n, [x, y], d ? 130 : 215, { emo: [[0, 'neutral'], [.35 + i * .25, 'shocked']], noblink: true, lean: 6, arms: [[0, 'down'], [.4 + i * .25, 'cheeks']] })); }, { weg: [0, .8, 'lin'] });
  Z(9, 's.sdn9', k => { A(k, 'marquardt', [-.55, .75], -30, { emo: 'worried', look: [.6, .1], arms: BEIDE(.5, .5) }); A(k, 'zoellner', [.7, 1.0], 195, { emo: [[0, 'neutral'], [1.6, 'shocked']], noblink: true }); k.sfx('gasp', 1.7, .4); }, { weg: [.2, .8, 'lin'] });
};
