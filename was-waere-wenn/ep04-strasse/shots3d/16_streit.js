// Folge 4, Kapitel "streit": Strassenfest, Bank, "Ist gut."
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, HALTEN, BEIDE } = H, BANK = [-.05, -.3, .49];
  const ALLE = [['kalle', -3.6], ['marquardt', -2.85], ['timo', -2.15], ['n1t', -1.45], ['n3t', .95], ['n4t', 1.65], ['zoellner', 2.35], ['mama', 3.1], ['papa', 3.85], ['n5t', -4.4], ['n2t', 4.6], ['n6t', -5.2], ['n7t', 5.4]];
  const TELLER = { arms: { L: [.2, .92, 'relax'], R: [.08, .5, 'palm', 0, 'front', undefined, 1.05] } };
  const reihe = (k, y = 2.55, o = {}) => ALLE.forEach(([n, x], i) => A(k, n, [x, y + (i % 2) * .12], -90 - x * 8, { emo: 'tired', ...(typeof o === 'function' ? o(n, i) : o) }));
  const DU = (k, o = {}) => A(k, 'du14', BANK, -88, { emo: 'angry', ...o });
  Z(1, 's.sfw1', k => { k.mood('fest'); reihe(k, 2.75); A(k, 'petersen', [5.6, .9], 170, { legs: 'sit', seat: H.sitz(1.76, 'old'), arms: 'lap' }); k.sfx('chirp', .3, .3); }, { weg: [0, .6, 'lin'] });
  Z([1, 'vierzehn', 1], 's.sfr4', k => { reihe(k, 2.55); }, { weg: [.1, .7, 'lin'] });
  Z([1, 'achtundzwanzig'], 's.sfm2', k => { reihe(k, 2.55, { noblink: true, emo: 'tired' }); }, { weg: [.5, 1, 'lin'] });
  Z(2, 's.sfm2', k => { reihe(k); A(k, 'du14', [[0, -1.5, -.6, 0], [.7, -.6, -.4, 0, 'lin'], [1.15, -.05, -.3, .49, 'aus']].map(q => q.length > 4 ? [q[0], q[1], q[2], q[4]] : [q[0], q[1], q[2]]), 0, k.t < .7 ? { legs: 'walk', arms: 'walk', emo: 'determined' } : { legs: 'high', emo: 'determined', dy: 0 }); k.sfx('thud', 1.05, .5); }, { weg: [.2, .5, 'lin'] });
  Z(3, 's.sfm2', k => { reihe(k, 2.55, { emo: 'surprised' }); DU(k, { arms: { L: [.8, .1, 'point', 0, 'front'], R: [.2, .9, 'relax'] } }); }, { weg: [.4, .7, 'lin'] });
  Z([3, 'Auf'], 's.sfn9', k => { DU(k, { emo: 'angry', arms: [[0, { L: [.2, .9, 'relax'], R: [.6, .75, 'point', 0, 'front'] }]], blick: -70 }); }, { weg: [0, .5, 'lin'] });
  Z([3, 'Ihr'], 's.sfr4', k => { reihe(k, 2.55, { emo: 'awkward', noblink: true, look: [0, .7] }); DU(k, { blick: 80, arms: { L: [.75, .1, 'point', 0, 'front'], R: [.2, .9, 'relax'] } }); }, { weg: [.5, .9, 'lin'] });
  Z([3, 'Was'], 's.sfn9', k => { DU(k, { emo: 'angry', blick: -72, arms: 'shrug', noblink: true }); }, { weg: [.5, .9, 'lin'] });
  Z(4, 's.sfm2', k => { reihe(k, 2.55, (n, i) => ({ emo: 'deadpan', noblink: true, arms: { L: [.2, .92, 'relax'], R: [.08, .5, 'palm', 0, 'front', undefined, k.kf([[0, .3], [.3 + (i % 5) * .1, .3], [.6 + (i % 5) * .1, 1.05, 'out']])] }, hold: { R: { p: 'kuchenstueck', sorte: i % 7, y: -8, s: .95 } } })); DU(k, { emo: [[0, 'angry'], [.9, 'deadpan']], noblink: true }); k.sfx('pop', .5, .4); }, { weg: .5 });
  Z(5, 's.sfn9', k => { DU(k, { blick: -72, emo: 'furious', arms: { L: [.7, .35, 'fist', 0, 'front'], R: [.7, .35, 'fist', 0, 'front'] } }); }, { weg: [.1, .5, 'lin'] });
  Z([5, 'Ich', 2], 's.sfw1', k => { reihe(k, 2.75, { emo: 'worried', ...TELLER }); DU(k, { emo: 'furious', arms: 'shrug' }); }, { weg: [.6, 1, 'lin'] });
  Z([5, 'endlich'], 's.sfn9', k => { DU(k, { blick: -72, emo: 'angry', lean: 5, arms: 'down', noblink: true }); }, { weg: [.6, .9, 'lin'] });
  Z(6, 's.sfr4', k => { reihe(k, 2.55, { emo: 'worried', noblink: true, look: [0, .6] }); }, { weg: [.2, .5, 'lin'] });
  Z([6, 'Frau'], 's.sfm2', k => { A(k, 'zoellner', [-.35, .6], -80, { emo: 'worried', noblink: true, look: [[0, 0, 0], [.4, 0, 1]], pitch: [[0, 0], [.4, 0], [.8, .8, 'io']] }); A(k, 'n4t', [-1.5, 1.2], -80, { emo: 'worried' }); }, { weg: [.3, .6, 'lin'] });
  Z([6, 'Mama'], 's.sfm2', k => { const p = k.w('Papa', 2); A(k, 'mama', [-.95, .5], [[0, -80], [.5, -20, 'io']], { emo: 'worried', noblink: true }); A(k, 'papa', [.45, .5], [[0, -110], [p, -110], [p + .6, 25, 'io']], { emo: 'awkward', noblink: true, look: [[0, 0, 0], [p, 0, 0], [p + .4, .4, .2]] }); }, { weg: [.5, .8, 'lin'] });
  Z([6, 'Hecke'], 's.sdk5', k => { A(k, 'papa', [-3.85, 3.2], 70, { emo: 'curious', lean: 14, crouch: .3, arms: 'hips' }); k.sfx('munch', .5, .15); }, { weg: [.2, .7, 'lin'] });
  Z(7, 's.sfn9', k => { DU(k, { blick: [[0, -72]], emo: [[0, 'annoyed'], [1.2, 'sad']], noblink: true, look: [[0, 0, 0], [1.1, 0, .6]], arms: 'down' }); }, { weg: .6 });
  T.P.reg('gartenstuhl', c => { for (const x of [-34, 34]) { T.line(c, [[x, 0], [x, -180]], 16); T.line(c, [[x, 0], [x, -180]], 8, '#c9824a'); T.line(c, [[x, -180], [x * .95, -360]], 16); T.line(c, [[x, -180], [x * .95, -360]], 8, '#c9824a'); } T.shape(c, T.rr(-48, -196, 96, 22, 6), '#d9945a', { lw: 7, sh: false }); T.shape(c, T.rr(-44, -350, 88, 60, 10), '#d9945a', { lw: 7, sh: false }); });
  Z(8, 's.sfl3', k => { const a = k.w('auf'); if (k.t < a) { k.prop('gartenstuhl', { welt: [-2.3, .9] }); A(k, 'petersen', [-2.3, .82], -170, { legs: 'sit', seat: H.sitz(1.76, 'old'), arms: 'lap', emo: 'neutral' }); } else { k.prop('gartenstuhl', { welt: [-2.3, .9] }); A(k, 'petersen', [-2.75, .8], -165, { emo: 'neutral' }); } }, { weg: [0, .5, 'lin'] });
  Z([8, 'Er'], 's.sfm2', k => { const x = k.kf([[0, -.9], [.4, -.9], [1.6, -.45, 'io']]); k.prop('gartenstuhl', { welt: [x, 1.15] }); A(k, 'petersen', [x - .42, 1.05], 0, { emo: 'neutral', legs: [[0, 'stand'], [.4, 'walk'], [1.6, 'stand']], arms: { L: [.02, .4, 'grip', 0, 'front', undefined, .8], R: [.02, .4, 'grip', 0, 'front', undefined, .8] } }); k.sfx('creak', .5, .5); k.sfx('thud', 1.55, .3); }, { weg: [.3, .7, 'lin'] });
  Z(9, 's.sfm2', k => { A(k, 'petersen', [-.6, -.6], -78, { emo: 'calm', noblink: true, look: [[0, 0, 0], [1.0, 0, .5]] }); }, { weg: .8 });
};
