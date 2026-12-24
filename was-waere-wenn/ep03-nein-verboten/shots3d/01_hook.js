// Kapitel 1 - Vor der Zoohandlung: DU, das Krokodil, der Mann mit Hut, Lotte und die Schlange.
module.exports = (S, L) => {
  const O = require('./_ob')(L), { P } = L, K = 'obernicken_a', vor = O.vor;
  const du = (k, w, o = {}) => O.du(k, { welt: w, emo: 'deadpan', arms: O.ARMK, front: O.unterm({ t: k.t, ...(o.kroko || {}) }), ...o });

  // 1 Der Platz: alle nicken
  S(1, K, { fahrt: 'obernicken_a_turm' }, k => {
    k.trans('fade', .25); k.mood('schleich'); k.weg([0, .5, 'lin']); O.glocke(k);
    O.leute(k, 9, [-6, 7, 1.5, 6.8], (i, x, y) => i % 2 ? { blick: i % 4 === 1 ? 10 : 170, legs: 'walk', arms: 'walk', welt: [[0, x, y], [k.d, x + (i % 4 === 1 ? 1.8 : -1.8), y, 'lin']] } : { blick: -60, arms: 'hips' }, 2);
    const a = vor(k, 5.0, -.75, .2), b = vor(k, 5.0, .45, .2), n = k.w('niemand'); O.fig(k, 'filz', { welt: a, zu: b, arms: [[0, 'down'], [.2, O.BITTE]], emo: 'curious' }); O.fig(k, 'baecker', { welt: b, zu: a, emo: 'smile', pitch: [[n, 0], [n + .2, .5], [n + .4, 0], [n + .6, .5], [n + .8, 0]] });
    k.sfx('chirp', .2, .3);
  });
  // 2 Deshalb das Krokodil
  S(2, K, { fahrt: 'obernicken_a_zoon' }, k => { k.weg([.1, .5, 'lin']); k.schaerfe(4, 5); du(k, vor(k, 2.75, 0, .3), { dreh: -12, noblink: true, look: [[0, 0, 0], [k.w('Krokodil') - .1, 0, 0], [k.w('Krokodil') + .15, -.4, .8]], kroko: { lid: .55 } }); k.sfx('plopp', k.w('Krokodil'), .5); });
  // 3 Kein grosses
  S([3, 'Kein'], K, { fahrt: 'obernicken_a_zoo' }, k => { k.weg(.5); k.schaerfe(2.6, 5); const z = k.w('zwanzig'); O.KROKO(k, { welt: vor(k, 2.3, -.1), hoch: .78, s: 1.0, haengt: 1, schatten: 0, maul: [[z - .1, 0], [z + .25, .8, 'out'], [z + .9, .8], [z + 1.1, 0]], kopf: [[z - .1, 0], [z + .25, -8]], lid: .5 });
    const a = vor(k, 2.42, .1); O.du(k, { welt: a, dreh: 20, arms: O.ARMK, emo: 'deadpan', pitch: .5, look: [-.3, .8] }); k.sfx('creak', z, .35); });
  // 4 Frau Obst kam aus dem Laden
  S([3, 'Frau'], K, { fahrt: 'obernicken_a_zoo' }, k => { const b = vor(k, 3.5, .75, 0), a = [-6.75, -9.5]; k.weg([0, .7, 'lin']); k.sfx('ding', .1, .4); O.du(k, { welt: b, zu: a, emo: 'neutral', arms: 'down' }); const e = vor(k, 3.6, -.55, 0); O.fig(k, 'obst', { welt: [[0, ...a], [1.7, ...e, 'lin']], zu: b, legs: [[0, 'walk'], [1.7, 'stand']], arms: O.ARMK, front: O.unterm({ t: k.t, aermel: '#ffd23e', haut: '#8f5b3a' }), emo: 'smile' }); });
  S(4, K, { fahrt: 'obernicken_a_zoon' }, k => { const a = vor(k, 2.5, .35), b = vor(k, 1.75, -.85); k.weg(.5); k.schaerfe(3, 5); O.fig(k, 'obst', { welt: a, zu: b, emo: 'happy', arms: { L: [.5, .25, 'palm', 0, 'front', undefined, .7], R: [.5, .25, 'palm', 0, 'front', undefined, .7] }, tilt: 5 }); O.KROKO(k, { welt: vor(k, 2.3, .1), hoch: .62, flip: 1, haengt: 1, schatten: 0, lid: .5 }); O.du(k, { welt: b, zu: a, weich: 3 }); k.sfx('whoosh2', k.d - .3, .4); });
  // 5 Maerz, Mai
  S(5, K, { fahrt: 'obernicken_a_zoo' , tint: '#c9d6ff' }, k => { k.weg(.35); du(k, vor(k, 3.0, 0, .35), { dreh: 8, emo: 'neutral' }); k.fx('snow', {}); k.sfx('wind', 0, .4); });
  S([5, 'Jetzt'], K, { fahrt: 'obernicken_a_zoo' }, k => { k.weg(.35); du(k, vor(k, 3.0, 0, .35), { dreh: 8, noblink: true, kroko: { lid: .95 } }); k.prop('pigeon', { welt: vor(k, 3.0, 0, .35), hoch: 1.78, s: .55, schatten: 0, tiefe: -.05 }); k.sfx('chirp', .1, .5); });
  // 6 Termine
  S(6, K, { fahrt: 'obernicken_a_gang' }, k => { k.weg([0, .7, 'lin']); const a = vor(k, 3.6, -.5, 0), b = vor(k, 3.6, -.9, .7); du(k, [[0, ...a], [k.d, ...b, 'lin']], { blick: 0, legs: 'walk', emo: 'tired', kroko: { seite: 1 } }); O.leute(k, 5, [-6, 4, 2.6, 6.5], () => ({ blick: -90, arms: 'wave' }), 5); O.glocke(k); });
  S([6, 'Und'], K, { fahrt: 'obernicken_a_zoon' }, k => { k.weg([.5, .9, 'lin']); k.schaerfe(3, 5); du(k, vor(k, 2.3, -.2, .7), { dreh: 26, emo: 'tired', look: [.4, -.2] }); });
  S([6, 'In', 3], K, { fahrt: 'obernicken_a_zoo' }, k => { k.weg(.9); k.schaerfe(3, 6); du(k, vor(k, 1.75, .1, .9), { dreh: -6, noblink: true }); });
  // 7 Der Mann mit Hut
  const M = k => [vor(k, 3.1, -.62, .3), vor(k, 3.0, .72, .3)];
  S(7, K, { fahrt: 'obernicken_a_zoo' }, k => { const [b, a] = M(k), v = vor(k, 3.1, 3.2, .3); k.weg([.1, .5, 'lin']); du(k, b, { zu: a, kroko: { lid: .4 } }); O.fig(k, 'mann', { welt: [[0, ...v], [1.35, ...a, 'out']], zu: b, legs: [[0, 'walk'], [1.35, 'stand']], arms: [[0, 'walk'], [1.35, 'behind']], pitch: [[1.4, 0], [1.8, .45]], emo: 'curious' }); });
  S(8, K, { fahrt: 'obernicken_a_zoon' }, k => { k.weg(.4); k.schaerfe(3, 5); O.fig(k, 'mann', { welt: vor(k, 1.95, .12, .4), dreh: -34, emo: 'curious', arms: 'behind', look: [-.4, .5], lean: 6 }); });
  S(9, K, { fahrt: 'obernicken_a_zoo' }, k => { k.weg(.7); k.schaerfe(3, 5); du(k, vor(k, 2.1, 0, .7), { dreh: 32, noblink: true }); });
  S(10, K, { fahrt: 'obernicken_a_zoon' }, k => { k.weg([.2, .5, 'lin']); k.schaerfe(3, 5); const a = vor(k, 2.3, .4, .4), b = vor(k, 1.7, -.95, .4), s = k.w('streicheln'); O.fig(k, 'mann', { welt: a, zu: b, emo: 'happy', arms: [[0, 'behind'], [s - .3, { L: [.75, .25, 'palm', 0, 'front', undefined, .8], R: [.1, .9, 'relax'] }]], look: [-.3, .5] }); O.du(k, { welt: b, zu: a, weich: 3 }); });
  S(11, K, { fahrt: 'obernicken_a_zoo' }, k => { k.weg(.7); k.schaerfe(3, 5); du(k, vor(k, 2.1, 0, .7), { dreh: 32, noblink: true, look: [[0, 0, 0], [.35, .3, .7]], kroko: { lid: .3, blick: .8, maul: [[.55, 0], [.9, .35]] } }); });
  S(12, K, { fahrt: 'obernicken_a_zoo' }, k => { const [b, a] = M(k); k.weg(.3); k.shake(.05, .35, 9); const biss = { L: [.8, .35, 'fist', 0, 'front', undefined, .7], R: [.7, -.1, 'open'] }; O.fig(k, 'mann', { welt: a, zu: b, emo: 'shocked', arms: biss, noblink: true, lean: -6 }); du(k, b, { zu: a, noblink: true, kroko: { wach: 1, lid: .25, maul: [[0, .7], [.1, .12, 'out']], w: .05 } }); k.sfx('munch', .02, .9); });
  S(13, K, { fahrt: 'obernicken_a_zoon' }, k => { k.weg(.6); k.schaerfe(3, 5); O.fig(k, 'mann', { welt: vor(k, 2.05, .12, .6), dreh: -30, emo: [[0, 'curious'], [.6, 'happy']], noblink: true, arms: { L: [.35, -.25, 'open', 0, 'front'], R: [.1, .9, 'relax'] } }); });
  S(14, K, { fahrt: 'obernicken_a_zoo' }, k => { k.weg(.7); k.schaerfe(3, 5); du(k, vor(k, 1.8, .05, .7), { dreh: 32, noblink: true, emo: 'tired' }); });
  // 8 Lotte
  const Z = k => [vor(k, 3.2, -.75, .6), vor(k, 2.75, .35, .6)];
  S(15, K, { fahrt: 'obernicken_a_zoo' }, k => { const [b, l] = Z(k); k.weg([.4, .8, 'lin']); du(k, b, { dreh: 14, look: [.3, 0] }); O.lotte(k, { welt: l, dreh: -6, emo: 'smile', arms: 'behind', look: [[1, 0, 0], [1.4, -.3, -.5]] }); });
  S(16, K, { fahrt: 'obernicken_a_zoon' }, k => { k.weg(.5); k.schaerfe(3.2, 5); const a = vor(k, 2.6, .4), l = vor(k, 2.2, -.55); O.fig(k, 'obst', { welt: a, zu: l, emo: 'happy', arms: { L: [.55, .3, 'grip', 0, 'front', undefined, .6], R: [.55, .3, 'grip', 0, 'front', undefined, .6] }, pitch: .4, front: (c, i) => { c.save(); c.translate(i.neck[0] - 30, i.neck[1] + 100); P.draw(c, 'ob_schlange', { b: 100 }, k.t); c.restore(); } }); O.lotte(k, { welt: l, zu: a, pitch: -.4, look: [.4, -.6] }); });
  const mitS = (k, w, o) => O.lotte(k, { welt: w, arms: { L: [.62, .28, 'grip', 0, 'front', undefined, .3], R: [.62, .28, 'grip', 0, 'front', undefined, .3] }, nah: undefined, front: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 44); c.scale(.9, .9); P.draw(c, 'ob_schlange', { b: 84 }, k.t); c.restore(); }, ...o });
  S(17, K, { fahrt: 'obernicken_a_zoot' }, k => { k.weg(.2); k.schaerfe(3, 5); mitS(k, vor(k, 2.2, 0, .2), { dreh: 8, emo: 'neutral', noblink: true }); });
  S(18, K, { fahrt: 'obernicken_a_zoot' }, k => { const a = k.w('zieht'), b = k.w('Nase') + .3; k.weg([.2, 1, 'lin']); k.schaerfe(3, 5); k.mood('ruhig');
    O.lotte(k, { welt: vor(k, 2.2, 0, .2), dreh: 8, noblink: true, emo: 'sad', runter: [[a, 0], [b, 1, 'io']], arms: [[0, 'down'], [a - .45, O.ZIEH]], behind: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 34); P.draw(c, 'ob_schlange', { b: 96 }, k.t); c.restore(); } }); k.sfx('creak', a, .2); });
  S(19, K, { fahrt: 'obernicken_a_volk' }, k => { const l = vor(k, 3.9, .8, .3), g = k.w('Bäcker'); k.weg([0, .6, 'lin']); O.leute(k, 6, [-7, 7, -7, -2], () => ({ blick: 90 }), 9); du(k, [[0, ...vor(k, 3.0, -.4, .3)], [k.d, ...vor(k, 8.0, -3.4, .3), 'lin']], { blick: -110, legs: 'walk' });
    O.lotte(k, { welt: l, dreh: -20, runter: 1, noblink: true, behind: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 34); P.draw(c, 'ob_schlange', { b: 96 }, k.t); c.restore(); } }); });
};
