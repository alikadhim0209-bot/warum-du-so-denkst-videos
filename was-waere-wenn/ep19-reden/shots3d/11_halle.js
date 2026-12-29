// PROBE: leere Halle
module.exports = (S, T) => { const H = require('./_h')(T), { A, G } = H;
  S(1, 'e19_halle_a', { fahrt: 'e19_halle_a_profil' }, k => { k.weg([0, 1, 'lin']); k.hand(2); H.lichtbahn(k); G.staub(k, [-6, 5], [-4, 8], [.4, 4], 90); H.kreide(k, 'du', [0, 8.84, .9], { blick: [[0, -80]], kopf: 22, emo: 'gefasst17', arms: { L: [.2, .5, 'fist', 0, 'front'], R: [.2, .5, 'fist', 0, 'front'] }, look: [.2, .2] }); });
};
