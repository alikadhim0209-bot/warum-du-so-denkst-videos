// Folge 4, Kapitel "teppich": vor zehn Jahren. Schwarze Fuesse, gelber Teppich, Gloeckchen.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, HALTEN, BEIDE } = H, sz = H.duSitz(4, .56);
  const BETT = [-1.05, 1.12], bett = (k, o = {}) => A(k, 'du4s', BETT, -58, { legs: 'sit', seat: sz, dangle: true, arms: 'lap', tiefe: -.3, ...o });
  const gras = (k, l) => l.forEach(([x, y, r]) => k.prop('halme', { welt: [x, y, .6], rot: r, schatten: 0 }));
  T.P.reg('halme', c => { for (let i = 0; i < 6; i++) T.line(c, [[i * 11 - 30, 4], [i * 14 - 42 + (i % 2) * 12, -34 - (i % 3) * 14]], 9, i % 2 ? '#5db04a' : '#3f8f3a'); });
  T.P.reg('nadelfaden', (c, o) => T.P.draw(c, 'nadel', o, 0));
  Z(1, 'z.sz1', k => { k.mood('gemuetlich'); k.text('vor zehn Jahren', { at: [960, 150], size: 92, t0: .3, color: '#fff3d6', style: 'pop' }); bett(k, { emo: [[0, 'sleep'], [1.4, 'tired']] }); k.sfx('chirp', .2, .4); }, { weg: [0, .8, 'lin'], trans: ['white', .4] });
  Z([1, 'Da'], 'z.sz2', k => bett(k, { emo: [[0, 'tired'], [.9, 'surprised']], look: [[0, 0, 0], [.8, 0, 0], [1.0, 0, 1]], pitch: [[0, 0], [.8, 0], [1.1, .8]] }), { weg: .2 });
  Z([1, 'schwarzen'], 'z.sz4', k => { A(k, 'du4s', [-.4, .62], -75, { legs: 'stand', look: [0, 1], pitch: 1, emo: 'surprised' }); }, { weg: .5, off: -.1 });
  Z([1, 'In'], 'z.sz2', k => { gras(k, [[-1.75, 1.2, -20], [-2.05, 1.35, 8], [-.75, 1.2, 14], [-1.45, 1.05, 4]]); bett(k, { look: [[0, .8, .5], [1.1, .8, .5], [1.4, -.6, .6]], emo: 'confused' }); }, { weg: [0, .7, 'lin'] });
  Z([1, 'Hand'], 'z.sz2', k => { gras(k, [[-1.75, 1.2, -20], [-.75, 1.2, 14]]); bett(k, { arms: { L: [.1, .8, 'relax'], R: [-.05, .3, 'grip', 0, 'front', undefined, .8] }, hold: { R: { p: 'wurst', x: 6, rot: -70, s: 1.0 } }, look: [[0, .3, .7], [1.6, .3, .7], [1.8, 0, 0]], emo: 'neutral', noblink: true }); k.sfx('pop', .3, .4); }, { weg: [.4, 1, 'lin'] });
  Z(2, 'z.sz3', k => { A(k, 'du4s', [-.3, .85], 0, { emo: 'curious', arms: { L: [.2, .9, 'relax'], R: [.35, .75, 'point', 0, 'front'] }, look: [.2, -.6] }); A(k, 'papa', [.75, .8], [[0, -172], [1, -165]], { emo: 'tired', arms: HALTEN('R'), hold: { R: { p: 'tasse', art: 'anker', dampf: 1, s: .9 } }, look: [-.2, .6] }); }, { weg: [.2, .8, 'lin'] });
  Z(3, 'z.sz3', k => { const f = k.w('Der', 1); A(k, 'papa', [.35, .75], -112, { emo: [[0, 'awkward'], [f, 'deadpan']], noblink: true, look: [[0, -.7, .4], [.6, 0, 0]], arms: { L: [.2, .92, 'relax'], R: [.55, .62, 'point', 0, 'front'] } }); }, { weg: .8 });
  Z(4, 'z.sz4', k => { A(k, 'du4s', [-.6, .62], -72, { look: [0, 1], pitch: 1 }); A(k, 'papa', [.74, -.25], -95, { look: [[0, 0, .9], [1.0, 0, .9]] }); }, { weg: .5 });
  Z(5, 'z.sz1', k => { A(k, 'du4p', [-.68, .8], -14, { emo: 'curious', look: [.6, .1] }); A(k, 'mama', [.42, .55], -168, { legs: 'kneel', emo: 'determined', arms: { L: [-.1, .35, 'grip', 0, 'front', undefined, .9], R: [.05, .28 + .09 * Math.sin(k.t * 5), 'grip', 0, 'front', undefined, .95] }, hold: { R: 'nadel' }, look: [-.3, .3] }); k.sfx('swish', .4, .2); k.sfx('swish', 1.6, .2); }, { weg: [0, .8, 'lin'] });
  Z([5, 'Glöckchen'], 'z.sz2', k => { A(k, 'du4p', [-1.35, .72], -50, { emo: 'surprised', look: [[0, 0, .9], [1.4, 0, .9]], pitch: .7 }); k.sfx('bling', .15, .8); }, { weg: .3 });
  Z(6, 'z.sz1', k => { A(k, 'du4p', [-.68, .8], -14, { emo: 'curious', look: [.7, -.2], arms: { L: [.15, .9, 'relax'], R: [-.05, .42, 'point', 0, 'front'] } }); A(k, 'mama', [.42, .55], -168, { legs: 'kneel', emo: 'tired', arms: 'lap', look: [-.3, .1] }); }, { weg: .8 });
  Z(7, 'z.sz3', k => { A(k, 'mama', [.2, .5], -105, { emo: 'deadpan', noblink: true, arms: 'down', look: [[0, .7, 0], [.35, 0, 0]] }); }, { weg: .9 });
  Z(8, 'z.sz2', k => { A(k, 'du4p', [-1.0, .85], [[0, -50]], { emo: 'confused', look: [[0, .6, -.3], [1.2, .6, -.3], [1.4, -.7, .3]], arms: [[0, 'down'], [.5, 'shrug'], [1.6, 'down']] }); }, { weg: [.2, .7, 'lin'] });
  Z(9, 'z.sz3', k => { A(k, 'mama', [.2, .5], -105, { emo: [[0, 'smug'], [.9, 'deadpan']], noblink: true, tilt: [[0, 0], [.3, 5, 'io']] }); k.sfx('bling', 1.0, .45); }, { weg: .9 });
};
