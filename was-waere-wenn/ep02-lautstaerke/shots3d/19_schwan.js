// Kapitel 19 schwan: Nummer sieben, das Schild, die Kanne, das Pedal.
module.exports = (S, L) => {
  const X = require('./_see.js')(L), { P } = L, { fig, duboot, schwan, staub } = X;
  const kanneboot = (k, o = {}) => k.prop('e2_kanne', { welt: [.36, 70.92, .06], s: .85, becher: 2, schatten: 0, ...o });
  const schild = (k, d = 0) => k.prop('e2_schild', { welt: [0, 68.75, .78], s: .62, dreh: d, schatten: 0, rot: Math.sin(k.t * 1.8) * 4, tiefe: -.1 });
  S(1, 'seetag_a', { fahrt: 'seetag_b1' }, k => { k.mood('neugierig'); k.trans('dissolve', .3); k.weg([0, .7]); schwan(k, { welt: [14.6, 109.2], dreh: 60, tief: .02 }); fig(k, 'du13', 12.4 + Math.min(0, k.t - 1.4) * .5, 109.6, 0, { z: .15, legs: k.t < 1.4 ? 'walk' : 'stand', emo: 'calm' }); });
  S([1, '=Du'], 'seetag_a', { fahrt: 'seetag_b1' }, k => { k.weg(1); fig(k, 'du13', 12.1, 109.3, -60, { z: .15, emo: 'proud', pitch: .3, look: [.2, .8], arms: { L: [.45, .8, 'relax'], R: [.6, .4, 'pinch', 0, 'front', 0, .4] } }); schwan(k, { welt: [14.6, 109.2], dreh: 60, tief: .02 }); k.sfx('kasse', .3, .5); k.sfx('tick', .9, .4); });
  S([1, '=steigst'], 'seetag_a', { fahrt: 'seetag_c1' }, k => { k.weg(0); schwan(k, { welt: [0, 70], dreh: -60, tief: k.kf([[0, .02], [.3, .12, 'out'], [.8, .05, 'io']]), schaukel: 2, du: { emo: 'happy', arms: 'balance' } }); k.sfx('splat', .2, .3); k.sfx('drip', .5, .4); });
  S([1, '=Am'], 'seetag_b', { fahrt: 'seetag_g1' }, k => { k.weg(0); schild(k, 0); });
  S([1, '=Auf'], 'seetag_b', { fahrt: 'seetag_g1' }, k => { k.weg(0); k.cam([[0, 900, 430, 1.25], [k.d, 880, 420, 1.45, 'lin']]); schild(k, 0); });
  S([1, '=Wird'], 'seetag_b', { fahrt: 'seetag_g2' }, k => { k.weg(0); duboot(k, { emo: [[0, 'neutral'], [.6, 'happy']], arms: 'shrug' }); });
  S(2, 'seetag_b', { fahrt: 'seetag_g4' }, k => { k.weg(0); k.mood('gemuetlich'); kanneboot(k, { glanz: k.p01(.7, 1.5) }); k.sfx('ding', .8, .4); });
  S([2, '=Der'], 'seetag_b', { fahrt: 'seetag_g6' }, k => { k.weg(0); schild(k, 0); });
  S(3, 'seetag_b', { fahrt: 'seetag_g2' }, k => { k.weg([0, .6]); duboot(k, { x: -.12, emo: 'determined', legs: 'sit', lean: Math.sin(k.t * 7) * 3, arms: X.KNIE }); kanneboot(k); for (let i = 0; i < 3; i++) k.sfx('squeak', .2 + i * .4, .3); });
  S([3, '=Der'], 'seetag_a', { fahrt: 'seetag_c4' }, k => { k.weg([0, .8]); k.mood('ruhig'); schwan(k, { welt: [[0, [3.4, 74]], [k.d, [1.0, 71.4], 'lin']], dreh: -30, tief: .05, du: { emo: 'calm' } }); });
  S([3, '=keiner'], 'seetag_a', { fahrt: 'seetag_a4' }, k => { k.weg(.5); X.angler(k); X.irmiglas(k); });
  S(4, 'seetag_b', { fahrt: 'seetag_g1' }, k => { k.weg(0); k.mood('spannung'); schild(k, k.kf([[0, 0], [1.2, 14, 'io'], [1.6, -10, 'io'], [2.5, 172, 'io'], [2.8, 180, 'out']])); k.sfx('wind', .2, .8); k.sfx('creak', 1.6, .6); });
  S(5, 'seetag_b', { fahrt: 'seetag_g1', off: -.02 }, k => { k.weg(0); k.cam([[0, 880, 420, 1.5], [k.d, 880, 420, 1.56, 'lin']]); schild(k, 180); k.sfx('suspense_hit', .1, .6); });
  S([5, '=Defekt'], 'seetag_b', { fahrt: 'seetag_g2', off: .75 }, k => { k.weg(0); duboot(k, { emo: [[0, 'neutral'], [.3, 'awkward']] }); kanneboot(k); });
  S(6, 'seetag_b', { fahrt: 'seetag_g3', off: -.02 }, k => { k.weg(0); const w = .35; X.loch(k, w); const p = k.p3(-.14, 69.82, -.35); k.fx('burst', { x: p.x, y: p.y, t0: w, n: 22, shape: 'drop', colors: ['#bfe8ff', '#ffffff'], v: 700 }); k.shake(w, .5, 16); k.sfx('crack', w, 1); k.sfx('crash', w + .05, .5); });
  S([6, '=Dein'], 'seetag_b', { fahrt: 'seetag_g2' }, k => { k.weg(.6); duboot(k, { emo: 'shocked', dy: k.kf([[0, 0], [.2, 16, 'out']]), arms: 'balance', lean: 8 }); kanneboot(k); k.sfx('splash', .1, .7); });
  S([6, '=Er'], 'seetag_b', { fahrt: 'seetag_g2' }, k => { k.weg(.8); duboot(k, { emo: 'strain', dy: 16 + Math.sin(k.t * 9) * 6, look: [0, .9], pitch: .4, arms: { L: [.4, .75, 'fist', 0, 'front', 0, .4], R: [.4, .75, 'fist', 0, 'front', 0, .4] } }); kanneboot(k); k.sfx('squeak', .3, .5); k.sfx('squeak', .8, .5); });
  S([6, '=Und'], 'seetag_b', { fahrt: 'seetag_g3' }, k => { k.weg(0); X.loch(k); X.wasser(k, k.kf([[0, -.4], [2.2, -.27, 'lin']])); k.sfx('bubbles', .1, 1); });
};
