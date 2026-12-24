// Kapitel 18 schweigeangeln: Vierundsechzig Angler, ein Eimer, Mama schlaeft, Irmi guckt durchs Fernglas.
module.exports = (S, L) => {
  const X = require('./_see.js')(L), { P } = L, { fig, angler, irmi, irmiglas, stoepsel, SCH } = X;
  const kanne = k => k.prop('e2_kanne', { welt: [-.78, -.75, 0], s: .8, becher: 1 });
  const quast = (k, o = {}) => fig(k, 'quastangel', 1.9, -2.3, 10, { emo: 'neutral', ...o }), du = (k, o = {}) => fig(k, 'du13', 2.95, -2.25, 178, { emo: 'neutral', ...o });
  const EI = { L: [.45, .8, 'relax'], R: [.7, .32, 'fist', 0, 'front', 0, .45] };
  S(1, 'seetag_a', { fahrt: 'seetag_a1' }, k => { k.mood('ruhig'); k.trans('dissolve', .4); k.weg([0, .5]); angler(k); irmi(k); k.sfx('chirp', .6, .4); });
  S([1, '=Vierundsechzig'], 'seetag_a', { fahrt: 'seetag_a4' }, k => { k.weg([0, .7]); angler(k); irmiglas(k); });
  S([1, '=Herr'], 'seetag_a', { fahrt: 'seetag_a5' }, k => { k.weg(0); quast(k, { emo: 'determined', arms: EI, hold: { R: { p: 'e2_eimer', s: .8, y: 84, n: 3 } } }); du(k); });
  S(2, 'seetag_a', { fahrt: 'seetag_a5' }, k => { k.weg(0); k.cam([[0, 900, 480, 1.25], [k.d, 900, 480, 1.3, 'lin']]); quast(k, { blick: 28, emo: 'deadpan', arms: EI, hold: { R: { p: 'e2_eimer', s: .8, y: 84, n: 4 } } }); });
  S([2, '=Und'], 'seetag_a', { fahrt: 'seetag_a5' }, k => { k.weg(0); quast(k, { emo: 'annoyed', arms: { L: [.35, -.55, 'point1', 0, 'front', 0, .3], R: EI.R }, hold: { R: { p: 'e2_eimer', s: .8, y: 84, n: 4 } } }); du(k, { emo: 'curious', arms: { L: [.7, .3, 'pinch', 0, 'front', 0, .4], R: [.45, .8, 'relax'] }, hold: { L: { p: 'e2_handy', s: .55 } } }); });
  S(3, 'seetag_a', { fahrt: 'seetag_a5' }, k => { k.weg(0); k.cam([[0, 700, 470, 1.3], [k.d, 700, 470, 1.33, 'lin']]); du(k, { blick: 150, emo: 'determined', db: 0 }); });
  S(4, 'seetag_a', { fahrt: 'seetag_a5' }, k => { k.weg(0); k.mood('pause'); k.cam([[0, 900, 480, 1.2], [k.d, 900, 480, 1.25, 'lin']]); quast(k, { blick: 24, emo: [[0, 'neutral'], [1.2, 'proud']], kopf: [[0, 0], [.4, 12, 'io'], [1.0, 12], [1.4, 0, 'io']], arms: EI, hold: { R: { p: 'e2_eimer', s: .8, y: 84, n: 5 } } }); });
  const mama = (k, o = {}) => { k.prop('e2_hocker', { welt: [5.0, -2.75, 0], s: 1.05, f: '#e8553c' }); return fig(k, 'mamabus', 5.0, -2.8, -98, { h: .46, emo: 'sleep', noblink: true, tilt: 12 + Math.sin(k.t * 1.6) * 2, arms: SCH, overHead: stoepsel(-8), ...o }); };
  S(5, 'seetag_a', { fahrt: 'seetag_e6' }, k => { k.weg(0); k.mood('gemuetlich'); mama(k); k.sfx('snore', .5, .7); });
  S([5, '=Im'], 'seetag_a', { fahrt: 'seetag_e6' }, k => { k.weg(0); k.cam([[0, 1000, 430, 1.6], [k.d, 1000, 430, 1.7, 'lin']]); mama(k); k.sfx('snore', .6, .7); });
  S(6, 'seetag_a', { fahrt: 'seetag_e6' }, k => { k.weg(0); mama(k); fig(k, 'pelin', 3.75, -3.0, -35, { emo: 'smug', arms: { L: [.55, .25, 'palm', 0, 'front', 0, .4], R: [.4, .3, 'fist', 0, 'front', 0, .4] }, hold: { L: { p: 'e2_decke', s: .5, y: -10 } } }); k.sfx('kasse', 1.4, .5); });
  S(7, 'seetag_a', { fahrt: 'seetag_a3' }, k => { k.weg([0, .9]); k.mood('ruhig'); irmiglas(k); kanne(k); });
  S([7, '=auf'], 'seetag_a', { fahrt: 'seetag_a9' }, k => { k.weg(0); k.prop('e2_reiher', { welt: [9.6, 104, 0], s: 2.6, kopf: k.kf([[0, 0], [.5, 0], [.8, 5, 'io']]) }); X.maske(k); });
  S([7, '=Sonst'], 'seetag_a', { fahrt: 'seetag_a4' }, k => { k.weg(.8); angler(k, i => ({ kopf: [[0, 0], [.4, 0], [.9, i < 6 ? 28 : -28, 'io']] })); irmiglas(k); });
  S(8, 'seetag_a', { fahrt: 'seetag_a7' }, k => { k.weg(.4); irmiglas(k); kanne(k); fig(k, 'du13', 1.75, -2.6, 120, { emo: 'neutral' }); });
  S([8, '=Aber'], 'seetag_a', { fahrt: 'seetag_a5' }, k => { k.weg(0); k.cam([[0, 700, 470, 1.25], [k.d, 700, 470, 1.31, 'lin']]); du(k, { blick: 60, emo: [[0, 'neutral'], [.9, 'determined']] }); });
  S(9, 'seetag_a', { fahrt: 'seetag_c1' }, k => { k.weg(0); k.mood('gross'); X.schwan(k, { welt: [0, 70], dreh: -60, tief: .05 }); k.sfx('ding', .2, .6); });
};
