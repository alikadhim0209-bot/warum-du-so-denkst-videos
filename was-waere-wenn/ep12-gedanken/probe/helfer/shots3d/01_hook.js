module.exports = (S, X) => { const H = require('../../../shots3d/_h.js')(X);
  const V = [['hin', 'du', 160, .7], ['her', 'du', 20, .8], ['boden', 0, 0, .8], ['reihe', 'du', 5, .8], ['himmel', 'du', 0, .5], ['oben', 0, 0, .8], ['hin', 'du', 30, .2, 1], ['her', 'du', 20, .3, 1]];
  V.forEach(([v, a, dr, w, h = 0], i) => S(i + 1, 'maisnacht_a', { amb: [.86, .9, 1] }, k => H.mais(k, v, { warm: w, hell: h }, () => { if (a) { const d = k.actor('du', { at: H.ort(v, a), ruhig: true, dreh: dr, legs: v === 'reihe' ? 'crouch' : 'sitboden', emo: 'scared' }); if (h) H.denk(k, d, { p: 'denkbaer', breit: .8 }); } })));
};
