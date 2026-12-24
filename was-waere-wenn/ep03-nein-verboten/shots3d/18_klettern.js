// Kapitel 18 - DU klettert zu Lotte. Die Glocke hoert auf.
module.exports = (S, L) => {
  const { O, Z, vor } = require('./_sa')(L), { kf } = L, F = 'obernicken_f', f = n => ({ fahrt: 'obernicken_f_' + n });
  const klett = t => { const a = (t * 1.5) % 1, l = Math.floor(t * 1.5) % 2; const h = -.42 - .28 * a, g = -.7 + .28 * a; return l ? { L: [.1, h, 'grip', 0, 'front'], R: [.1, g, 'grip', 0, 'front'] } : { L: [.1, g, 'grip', 0, 'front'], R: [.1, h, 'grip', 0, 'front'] }; };
  const NL = [1.98, 7.0], ND = [1.12, 6.95];
  const lotte = (k, o = {}) => Z.lotte(k, { pendel: .02, lotte: { runter: 0, ...o } });
  const du = (k, o = {}) => Z.du(k, { arms: { L: [.12, -.62, 'grip', 0, 'front'], R: [.25, .4, 'relax', 0, 'front'] }, ...o });
  S(1, F, f('tief'), k => { k.mood('spannung'); k.weg([0, .5, 'lin']); Z.du(k, { x: 1.35, y: 4.6, z: [[0, 0], [.7, 0], [k.d, .35]], dreh: 150, arms: klett(k.t), emo: 'determined' }); O.dackel(k, { welt: [2.2, 5.0], mode: 'sitz', flip: 1, s: 1 }); O.laeuten(k, .5); });
  S([1, 'Beim'], F, f('boden'), k => { const m = k.w('einen'); k.weg([.2, .6, 'lin']); Z.du(k, { x: 1.0, y: 4.3, z: [[0, .3], [m, 1.0, 'lin']], dreh: 40, arms: klett(k.t * .8), emo: 'strain' }); O.laeuten(k, .4, .3); k.sfx('creak', .8, .4); });
  S([1, 'Da'], F, f('lotte'), k => { k.weg([.2, .6, 'lin']); Z.oben(k); Z.lotte(k); Z.du(k, { z: [[0, 1.2], [k.d, 1.9, 'lin']], dreh: 165, arms: klett(k.t), pitch: -.7 }); O.laeuten(k, .5); });
  S(2, F, f('turm'), k => { k.weg(.6); Z.oben(k); Z.lotte(k); O.glocke(k, { an: 1 }); Z.du(k, { z: [[0, 2.0], [k.d, 2.5, 'lin']], dreh: 160, arms: klett(k.t) }); O.laeuten(k, .4, .1); });
  S([2, 'Drei'], F, f('runter'), k => { k.weg([0, .6, 'lin']); Z.du(k, { x: 2.6, y: 5.0, z: [[0, 2.7], [k.d, 3.1, 'lin']], dreh: 10, arms: klett(k.t), pitch: -.8, emo: 'strain' }); O.dackel(k, { welt: [3.2, 3.2], s: 1, mode: 'stand' }); O.laeuten(k, .4, .3); });
  S([2, 'Deine'], F, f('luft'), k => { k.weg([.1, .4, 'lin']); k.schaerfe(3.4, 4); Z.du(k, { x: 2.2, y: 5.6, z: [[0, 4.0], [k.d, 4.3, 'lin']], dreh: -20, arms: klett(k.t), emo: 'strain' }); });
  S([2, 'Über'], F, f('rinne'), k => { k.weg([.4, .8, 'lin']); k.shake(.5, .3, 6); k.sfx('squeak', .5, .8); k.sfx('squeak', 1.3, .6); O.laeuten(k, .7, .4); for (const x of [.1, .45, .8]) O.seil(k, [x, 7.35, 10.0], [x * .8 + .2, 7.45, 11.2], { b: .04 }); });
  S([2, 'Vier'], F, f('luft'), k => { k.weg(.5); lotte(k, { runter: 1 }); Z.du(k, { z: [[0, 3.75], [k.d, 4.2]], dreh: 30, arms: klett(k.t), emo: 'strain', pitch: -.5, look: [.4, -.6] }); });
  S(3, F, f('luft'), k => { k.weg([.5, .9, 'lin']); k.mood('ruhig'); lotte(k, { runter: 1, dreh: -30 }); du(k, { z: [[0, 4.2], [.7, 4.62, 'out']], dreh: 40, emo: 'worried', look: [.7, 0], noblink: true }); O.laeuten(k, .3, .2); });
  S([3, 'Du'], F, f('nah'), k => { const h = k.w('schiebst'), e = k.w('hoch') + .25; k.weg(.5); lotte(k, { runter: [[h + .5, 1], [e, 0, 'io']], dreh: -34, emo: 'sad', noblink: true, look: [-.7, -.1] }); du(k, { dreh: 44, emo: 'worried', noblink: true, look: [.8, 0], arms: [[0, { L: [.12, -.62, 'grip', 0, 'front'], R: [.25, .4, 'relax', 0, 'front'] }], [h, { L: [.12, -.62, 'grip', 0, 'front'], R: [1.0, -.18, 'open', 0, 'front', undefined, .35] }]] }); });
  S(4, F, f('nahl'), k => { k.weg(.5); lotte(k, { dreh: -60, emo: 'sad', noblink: true }); du(k, { dreh: 28, emo: 'smile', noblink: true, look: [.7, 0] }); });
  S(5, F, f('glocke'), k => { const u = k.t; k.mood('keine'); k.weg([0, .6, 'lin']); O.glocke(k, { a: Math.sin(u * 5.6) * 24 * Math.max(0, 1 - u / 1.5) }); k.sfx('bell', .02, .25); k.sfx('wind', .9, .3); });
  S([5, 'hört'], F, f('turm'), k => { k.weg([.3, .5, 'lin']); Z.oben(k); lotte(k); du(k, { dreh: 40 }); O.glocke(k); k.sfx('chirp', 1.2, .25); });
  // Gespraech
  S(6, F, f('nah'), k => { k.mood('ruhig'); k.weg(.5); lotte(k, { dreh: -24, emo: 'sad', noblink: true, look: [-.6, -.2] }); du(k, { dreh: 62, look: [.6, 0] }); });
  S(7, F, f('nahl'), k => { k.weg(.5); lotte(k, { dreh: -70 }); du(k, { dreh: 24, emo: 'sad', look: [.6, .1] }); });
  S(8, F, f('nahl'), k => { k.weg(.5); k.cam([[0, 930, 520, 1.1], [k.d, 920, 510, 1.18, 'lin']]); lotte(k, { dreh: -70, noblink: true }); du(k, { dreh: 14, emo: 'sad', noblink: true, look: [[0, .5, .1], [.9, 0, .7]], pitch: [[.8, 0], [1.3, .35]] }); });
  S(9, F, f('nah'), k => { k.weg(.5); k.cam([[0, 990, 520, 1.1], [k.d, 1000, 515, 1.17, 'lin']]); lotte(k, { dreh: -16, emo: 'neutral', noblink: true, look: [[0, 0, .5], [1.0, -.6, -.1]] }); du(k, { dreh: 66, look: [.6, .1], emo: 'sad' }); });
  S(10, F, f('runter'), k => { k.weg([.2, .5, 'lin']); lotte(k, { dreh: 0, pitch: .4 }); O.dackel(k, { welt: [2.6, 3.4], s: 1, mode: 'sitz' }); });
  S(11, F, f('nahl'), k => { k.weg(.5); lotte(k, { dreh: -66 }); du(k, { dreh: 26, emo: 'deadpan', look: [.6, .1], noblink: true }); });
  S(12, F, f('nah'), k => { k.weg(.5); k.cam([1000, 515, 1.17]); lotte(k, { dreh: -14, emo: 'deadpan', noblink: true, look: [-.5, 0] }); du(k, { dreh: 66, look: [.6, 0], emo: 'awkward' }); });
};
