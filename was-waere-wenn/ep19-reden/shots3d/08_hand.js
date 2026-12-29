// PROBE: DU als Kreidelinie auf der Bank, jemand haelt die Hand
module.exports = (S, T) => { const H = require('./_h')(T), { A, G } = H, EMO = require('../../engine/rig.js').EMO;
  EMO.staunt19 = { eyes: 'open', brow: [16, 22], mouth: 'small' };
  const hof = k => { const L = [['k1', 2.4, 5.0, -120], ['k4', 8.0, 4.6, 170], ['k9', 7.6, 2.8, -170], ['k11', 1.6, 6.6, -80], ['k2', 6.9, 1.3, -170], ['k8', 6.0, .9, 10], ['k12', 5.4, -.3, 175], ['k6', 3.6, 7.6, -80]]; L.sort((a, b) => b[1] + b[2] - a[1] - a[2]).forEach(([n, x, y, b], i) => A(k, n, [x, y], { blick: b, talk: H.redet(k, i), emo: i % 3 ? 'happy' : 'joy', arms: [[0, ['down', 'hips', 'point', 'shrug'][i % 4]], [1.6 + .3 * i, ['shrug', 'down', 'hips', 'point'][i % 4]]], weich: 2.2 })); };
  // die Haende liegen zwischen beiden auf der Bank
  const HAND = [.93, .5, .5], paar = (k, an) => { const e = an === undefined; const r = H.kreide(k, 'du', [.98, .9], { ...G.sitzt('du', { hoehe: .45 }), blick: 180, kopf: e ? -6 : [[an, -6], [an + .7, 28]], emo: e ? 'traurig17' : [[0, 'traurig17'], [an + .3, 'staunt19']], arms: 'lap', look: e ? [0, .6] : [[an, 0, .6], [an + .4, .7, .8]], greif: { R: HAND }, mit: e ? undefined : { hand: [HAND[0] - .02, HAND[1] - .05, HAND[2] + .05], an: [[an, 0], [an + .5, 1]] } }); return r; };
  S(1, 'e9_schulhof_a', { fahrt: 'e9_schulhof_t_e19bank' }, k => { k.weg([0, .6]); k.hand(2); hof(k); paar(k); });
  S(4, 'e9_schulhof_a', { fahrt: 'e9_schulhof_t_e19bank' }, k => { k.weg([.2, 1]); k.hand(2); hof(k); paar(k, .3); });
  S(5, 'e9_schulhof_a', { fahrt: 'e9_schulhof_t_e19hand' }, k => { k.weg([0, 1, 'lin']); k.hand(2); paar(k, -1); });
};
