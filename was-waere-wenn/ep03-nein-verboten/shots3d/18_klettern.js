// Kapitel 18 - DU klettert zu Lotte. Die Glocke hoert auf.
module.exports = (S, L) => {
  const { O, Z, vor } = require('./_sa')(L), { kf } = L, F = 'obernicken_f', f = n => ({ fahrt: 'obernicken_f_' + n });
  const NL = [1.98, 7.0], ND = [1.12, 6.95];
  const lotte = (k, o = {}) => Z.lotte(k, { pendel: .02, lotte: { runter: 0, ...o } });
  const du = (k, o = {}) => Z.du(k, { ...o });
  S(1, F, f('tief'), k => { k.mood('spannung'); k.weg([0, .5, 'lin']); Z.du(k, { x: 1.35, y: 4.6, z: [[0, 0], [.7, 0], [k.d, .35]], klett: 1, emo: 'determined' }); O.dackel(k, { welt: [2.2, 5.0], mode: 'sitz', flip: 1, s: 1 }); O.laeuten(k, .5); });
  S([1, 'Beim'], F, f('boden'), k => { const m = k.w('einen'); k.weg([.2, .6, 'lin']); Z.du(k, { x: 1.0, y: 4.3, z: [[0, .3], [m, 1.0, 'lin']], klett: 1, emo: 'strain' }); O.laeuten(k, .4, .3); k.sfx('creak', .8, .4); });
  S([1, 'Da'], F, f('lotte'), k => { k.weg([.2, .6, 'lin']); Z.oben(k); Z.lotte(k); Z.du(k, { z: [[0, 1.2], [k.d, 1.9, 'lin']], klett: 1, pitch: -.7, fern: 1 }); O.laeuten(k, .5); });
  S(2, F, f('turm'), k => { k.weg(.6); Z.oben(k); Z.lotte(k); O.glocke(k, { an: 1 }); Z.du(k, { z: [[0, 2.0], [k.d, 2.5, 'lin']], klett: 1 }); O.laeuten(k, .4, .1); });
  S([2, 'Drei'], F, f('runter'), k => { k.weg([0, .6, 'lin']); Z.du(k, { x: 2.6, y: 5.0, z: [[0, 2.7], [k.d, 3.1, 'lin']], klett: 1, pitch: -.8, emo: 'strain' }); O.dackel(k, { welt: [3.2, 3.2], s: 1, mode: 'stand' }); O.laeuten(k, .4, .3); });
  S([2, 'Deine'], F, f('luft'), k => { k.weg([.1, .4, 'lin']); k.schaerfe(3.4, 4); Z.du(k, { x: 2.2, y: 5.6, z: [[0, 4.0], [k.d, 4.3, 'lin']], klett: 1, emo: 'strain' }); });
  S([2, 'Über'], F, f('rinne'), k => { k.weg([.4, .8, 'lin']); k.shake(.5, .3, 6); k.sfx('squeak', .5, .8); k.sfx('squeak', 1.3, .6); O.laeuten(k, .7, .4); for (const x of [.1, .45, .8]) O.seil(k, [x, 7.35, 10.0], [x * .8 + .2, 7.45, 11.2], { b: .04 }); });
  S([2, 'Vier'], F, f('luft'), k => { k.weg(.5); lotte(k, { runter: 1 }); Z.du(k, { z: [[0, 3.75], [k.d, 4.2]], klett: 1, emo: 'strain', pitch: -.5, look: [.4, -.6] }); });
  S(3, F, f('luft'), k => { k.weg([.5, .9, 'lin']); k.mood('ruhig'); lotte(k, { runter: 1, dreh: -30 }); du(k, { z: [[0, 4.2], [.7, 4.62, 'out']], dreh: 40, emo: 'worried', look: [.7, 0], noblink: true }); O.laeuten(k, .3, .2); });
  S([3, 'Du'], F, f('nah'), k => { k.weg(.5); lotte(k, { runter: 1, dreh: -34, noblink: true }); du(k, { dreh: 44, emo: 'worried', noblink: true, look: [.8, 0], arms: Z.HALTEN }); });
  S([3, 'und'], F, f('nah'), k => { const h = k.w('schiebst'), e = k.w('hoch') + .25; k.weg(.5); k.cam([[0, 1060, 480, 1.22], [k.d, 1070, 445, 1.27, 'lin']]); lotte(k, { runter: [[h + .4, 1], [e, 0, 'io']], dreh: -34, emo: 'sad', noblink: true, look: [-.7, -.1] }); du(k, { y: 6.55, z: [[h - .3, 4.62], [h + .5, 4.86], [e, 5.08]], x: O.LX - .98 + kf([[h - .3, 0], [h + .5, .16], [e, .08]], k.t), dreh: 44, emo: 'worried', noblink: true, look: [.8, 0], arms: [[0, Z.HALTEN], [h, { L: Z.HALTEN.L, R: [1.0, -.16, 'open', 0, 'front', undefined, .35] }], [h + .45, { L: Z.HALTEN.L, R: [1.1, -.52, 'open', 0, 'front', undefined, .35] }]] }); });
  S(4, F, f('nahl'), k => { k.weg(.5); lotte(k, { dreh: -34, emo: 'sad', noblink: true }); du(k, { dreh: 28, emo: 'smile', noblink: true, look: [.7, 0] }); });
  S(5, F, f('glocke'), k => { const u = k.t; k.mood('keine'); k.weg([0, .6, 'lin']); O.glocke(k, { a: Math.sin(u * 5.6) * 24 * Math.max(0, 1 - u / 1.5) }); k.sfx('bell', .02, .25); k.sfx('wind', .9, .3); });
  S([5, 'hört'], F, f('turm'), k => { k.weg([.3, .5, 'lin']); Z.oben(k); lotte(k); du(k, { dreh: 40 }); O.glocke(k); k.sfx('chirp', 1.2, .25); });
  // Gespraech
  S(6, F, f('nah'), k => { k.mood('ruhig'); k.weg(.5); lotte(k, { dreh: -24, emo: 'sad', noblink: true, look: [-.6, -.2] }); du(k, { dreh: 48, look: [.6, 0] }); });
  S(7, F, f('nahl'), k => { k.weg(.5); lotte(k, { dreh: -36 }); du(k, { dreh: 24, emo: 'sad', look: [.6, .1] }); });
  S(8, F, f('nahl'), k => { k.weg(.5); k.cam([[0, 930, 520, 1.1], [k.d, 920, 510, 1.18, 'lin']]); lotte(k, { dreh: -36, noblink: true }); du(k, { dreh: 14, emo: 'sad', noblink: true, look: [[0, .5, .1], [.9, 0, .7]], pitch: [[.8, 0], [1.3, .35]] }); });
  S(9, F, f('nah'), k => { k.weg(.5); k.cam([[0, 990, 520, 1.1], [k.d, 1000, 515, 1.17, 'lin']]); lotte(k, { dreh: -16, emo: 'neutral', noblink: true, look: [[0, 0, .5], [1.0, -.6, -.1]] }); du(k, { dreh: 48, look: [.6, .1], emo: 'sad' }); });
  S(10, F, f('runter'), k => { k.weg([.2, .5, 'lin']); lotte(k, { dreh: -12, pitch: .4 }); du(k, { dreh: -24, pitch: .3, look: [-.6, .2] }); O.dackel(k, { welt: [3.9, 2.6], s: 1, mode: 'sitz' }); });
  S(11, F, f('nahl'), k => { k.weg(.5); lotte(k, { dreh: -34 }); du(k, { dreh: 26, emo: 'deadpan', look: [.6, .1], noblink: true }); });
  S(12, F, f('nah'), k => { k.weg(.5); k.cam([1000, 515, 1.17]); lotte(k, { dreh: -14, emo: 'deadpan', noblink: true, look: [-.5, 0] }); du(k, { dreh: 48, look: [.6, 0], emo: 'awkward' }); });
};
