// Kapitel 19 - Das letzte Wort: nicht hinein, sondern hin.
module.exports = (S, L) => {
  const { O, Z, vor } = require('./_sa')(L), _g = require('./_e3e')(O, L), { P } = L, F = 'obernicken_f', f = n => ({ fahrt: 'obernicken_f_' + n });
  const lotte = (k, o = {}) => Z.lotte(k, { pendel: .02, lotte: { runter: 0, noblink: true, ...o } }), du = (k, o = {}) => Z.du(k, { noblink: true, ...o });
  const ZEIG = { L: [.95, .05, 'point', 0, 'front'], R: [.98, -.5, 'grip', 0, 'front'] };
  P.reg('punkt_tuer', (c, o, t) => { c.scale(.74, .94); P.draw(c, 'dra_tuer', { auf: 1 }, t); });      // offene Haustuer, schraeg von links gesehen
  S(1, F, f('turm'), k => { k.mood('ruhig'); k.weg([.4, .8, 'lin']); Z.oben(k); lotte(k); du(k, { dreh: 40 }); O.glocke(k); k.sfx('tick', .3, .3); k.sfx('tock', 1.3, .3); k.sfx('tick', 2.3, .3); });
  S(2, F, f('luft'), k => { const g = k.w('hinter'); k.weg([0, .6, 'lin']); lotte(k, { dreh: -40, look: [-.7, .2] }); du(k, { dreh: [[0, 40], [g - .4, 40], [g + .3, -50]], look: [[0, .4, 0], [g, -.6, .4]] }); k.sfx('chirp', 1, .25); });
  S(3, F, f('nahl'), k => { k.weg(.5); lotte(k, { dreh: -78, pitch: .2, emo: 'curious', look: [-.8, .3], arms: ZEIG }); du(k, { dreh: 200, x: O.LX - 1.45 }); });
  S(4, F, f('kasten'), k => { k.weg([0, .8, 'lin']); });
  S(5, 'obernicken_d', { fahrt: 'obernicken_d_wort' }, k => { k.cam([[0, 900, 540, 1.04], [k.d, 1000, 540, 1.1, 'lin']]); Z.blumen(k, [[0, .1], [k.d, .42, 'lin']]); });
  S(6, F, f('nahl'), k => { k.weg(.5); lotte(k, { dreh: -70 }); du(k, { dreh: 26, emo: 'curious', look: [.6, .1] }); });
  S(7, F, f('nah'), k => { k.weg(.5); k.cam([[0, 990, 520, 1.08], [k.d, 1000, 515, 1.16, 'lin']]); lotte(k, { dreh: -30, emo: [[0, 'neutral'], [.9, 'proud']], look: [-.6, 0] }); du(k, { dreh: 48, look: [.6, 0] }); });
  S(8, F, f('luft'), k => { k.mood('spannung'); k.weg([.6, .8, 'lin']); lotte(k, { dreh: -40 }); du(k, { dreh: [[0, 40], [.7, -45, 'io']], pitch: .3, emo: 'neutral' }); });
  S(9, F, f('hin'), k => { k.mood('keine'); k.weg(.3); });
  S([9, 'Da', 2], 'obernicken_d', { fahrt: 'obernicken_d_wort' }, k => { const h = k.w('hin'); k.cam([[0, 960, 540, 1.02], [k.d, 960, 540, 1.12, 'lin']]); Z.blumen(k, [[0, .42], [h - .2, .42], [h + .15, 1.15, 'out']]); k.sfx('suspense_hit', h, .5); });
  S(10, F, f('tafel'), k => { k.mood('traurig'); k.weg([0, .5, 'lin']); });
  S(11, F, f('nahl'), k => { k.weg(.5); k.cam([[0, 930, 520, 1.08], [k.d, 925, 505, 1.2, 'lin']]); lotte(k, { dreh: -60 }); du(k, { dreh: 16, emo: [[0, 'neutral'], [1.0, 'sad']], look: [0, .1] }); });
  S(12, F, f('runter'), k => { const s = k.w('steht'); k.weg([0, .7, 'lin']); du(k, { dreh: 10, pitch: .6 }); O.dackel(k, { welt: [4.5, 4.2], mode: 'sitz', s: 1.3 }); });
  S([12, 'Sie'], F, f('tuer'), k => { k.weg([.3, .6, 'lin']); k.prop('dra_tuer', { welt: [5.9, 8.12], auf: 1, schatten: 0, tiefe: -.05, dick: 1 }); k.sfx('creak', .5, .3); });
  S(13, F, f('tief'), k => { k.weg([.2, .7, 'lin']); k.schaerfe(3, 5); k.prop('punkt_tuer', { welt: [5.55, 8.4], schatten: 0, tiefe: -.3, dick: 1 }); O.dackel(k, { welt: vor(k, 3.4, .1, .4), s: 1.75, mode: 'sitz', flip: 1, kopf: -14 }); });
  S(14, F, f('nah'), k => { k.weg(.5); lotte(k, { dreh: -26, emo: 'neutral', look: [-.4, .5] }); du(k, { dreh: 48, look: [.5, .5] }); });
  S(15, F, f('nahl'), k => { k.weg(.5); k.cam([[0, 960, 520, 1.04], [k.d, 950, 510, 1.12, 'lin']]); lotte(k, { dreh: -72, look: [-.7, 0] }); du(k, { dreh: 22, emo: [[0, 'neutral'], [1.2, 'touched']], look: [.6, .1] }); });
  S(16, F, f('glocke'), k => { k.mood('gross'); k.weg([0, .8, 'lin']); O.glocke(k, { a: O.S_(k.t * 1.3) * 2.5 }); k.sfx('ding', 1.9, .35); });
  S(17, F, f('volk'), k => { k.weg([0, .7, 'lin']); k.sfx('wind', .3, .35); });
  S([17, 'Jedes'], F, f('nah'), k => { k.weg(.5); lotte(k, { dreh: -10, emo: 'sad', look: [0, .5] }); du(k, { dreh: 20, emo: 'sad', look: [0, .6], pitch: .2 }); });
};
