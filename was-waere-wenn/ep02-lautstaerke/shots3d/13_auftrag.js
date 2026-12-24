// Kapitel 13 auftrag: Der traurige Sprengmeister und das Broetchen.
module.exports = (S, L) => {
  const { P } = L, { fig } = require('./_ep2.js')(L);
  const turm = (k, o = {}) => k.prop('e2_schornstein', { welt: [0, 62, 0], s: 5.6, H: 2050, B: 120, lw: 7, schatten: 0, ...o });
  const spreng = (k, o = {}) => fig(k, 'sprengmeister', 1.1, .95, -135, { emo: 'sad', arms: 'down', ...o });
  const pelin = (k, o = {}) => fig(k, 'pelin', .12, .85, -80, { emo: 'neutral', ...o });
  const du = (k, o = {}) => fig(k, 'du13', -.95, .55, -45, { emo: 'calm', db: 60, arms: { L: [.45, .8, 'relax'], R: [.3, .08 + .1 * Math.sin(k.t * 3), 'fist', 0, 'front', 0, .35] }, hold: { R: { p: 'e2_brot', s: .5 } }, talk: Math.sin(k.t * 9) > 0 ? .7 : 0, ...o });
  S(1, 'ziegelei_a', { fahrt: 'ziegelei_a1' }, k => { k.mood('traurig'); k.trans('dissolve', .3); k.weg([0, .8]); turm(k); spreng(k, { welt: [.9, .6], blick: 95 }); });
  S([1, 'steht'], 'ziegelei_a', { fahrt: 'ziegelei_a3' }, k => { k.weg(0); turm(k); fig(k, 'sprengmeister', -.3, .4, -60, { emo: 'sad', look: [0, .4], tilt: 5 }); });
  S(2, 'ziegelei_a', { fahrt: 'ziegelei_a1' }, k => { k.weg(.8); turm(k); spreng(k, { welt: [.9, .6], blick: -160, arms: { L: [.45, .8, 'relax'], R: [1.0, -.9, 'point1'] } }); });
  S([2, 'Samstag'], 'ziegelei_a', { fahrt: 'ziegelei_a2' }, k => { k.weg([0, .6]); turm(k); spreng(k, { emo: 'neutral' }); pelin(k, { blick: 10 }); du(k, { blick: 10 }); });
  S([2, 'Aber'], 'ziegelei_a', { fahrt: 'ziegelei_a3' }, k => { k.weg(0); fig(k, 'sprengmeister', -.3, .4, -60, { emo: [[0, 'sad'], [1.4, 'cry']], arms: 'shrug' }); });
  S(3, 'ziegelei_a', { fahrt: 'ziegelei_a2' }, k => { k.weg(.6); k.mood('schleich'); turm(k); spreng(k, { emo: 'curious' }); pelin(k, { emo: 'smug', arms: 'hips' }); du(k); });
  S(4, 'ziegelei_a', { fahrt: 'ziegelei_a2' }, k => { k.weg(.8); turm(k); spreng(k, { emo: 'curious' }); pelin(k, { emo: 'smug', blick: 190, arms: { L: 'x', R: 'x' } && { L: [.45, .8, 'relax'], R: [1.0, 0, 'point1'] } }); du(k); });
  S([4, 'Du'], 'ziegelei_a', { fahrt: 'ziegelei_a3' }, k => { k.weg(0); fig(k, 'du13', -.3, .3, -58, { emo: [[0, 'calm'], [.9, 'awkward']], arms: { L: [.45, .8, 'relax'], R: [.25, -.02, 'fist', 0, 'front', 0, .35] }, hold: { R: { p: 'e2_brot', s: .5 } }, talk: k.t < .8 ? .7 * (Math.sin(k.t * 12) > 0) : 0 }); k.sfx('munch', .1, .6); k.sfx('munch', .5, .6); });
  S(5, 'ziegelei_a', { fahrt: 'ziegelei_a3' }, k => { k.weg(0); fig(k, 'sprengmeister', -.3, .4, -60, { emo: 'worried' }); });
  S(6, 'ziegelei_a', { fahrt: 'ziegelei_a2' }, k => { k.weg(.9); k.mood('pause'); turm(k); spreng(k, { emo: 'worried' }); pelin(k, { emo: 'deadpan', blick: -50 }); du(k, { emo: 'calm' }); k.sfx('munch', .9, .6); });
  S(7, 'kinderzimmer_a', { fahrt: 'kinderzimmer_e2a6' }, k => { k.weg(0); k.mood('spannung'); k.screen(c => { c.save(); c.translate(960, 545); c.scale(1.62, 1.62); P.draw(c, 'e2_knopf', { zahl: k.kf([[0, 60], [.2, 60], [1.3, 200, 'io']]), klemm: k.t > 1.5 }); c.restore(); }); for (let i = 0; i < 6; i++) k.sfx('click', .3 + i * .17, .5); });
  S([7, 'Mehr'], 'ziegelei_a', { fahrt: 'ziegelei_a1' }, k => { k.weg(.9); turm(k); fig(k, 'du13', .4, 1.5, 100, { emo: 'neutral' }); fig(k, 'pelin', 1.1, 1.6, 96, {}); });
};
