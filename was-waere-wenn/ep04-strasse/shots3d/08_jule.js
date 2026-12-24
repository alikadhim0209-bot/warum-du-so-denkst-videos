// Folge 4, Kapitel "jule": Motten, Uebernachtung, fuenf Sorten Kuchen.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, schlaf, HALTEN, BEIDE } = H, NT = '#6f7cc4';
  Z(1, 'k.st3', k => { k.mood('neugierig'); k.text('Du bist zehn', { at: [960, 150], size: 84, t0: .3, color: '#fff3d6', style: 'pop' }); A(k, 'du10', [.7, -.05], 10, { emo: 'happy' }); A(k, 'papa', [2.3, 1.5], 200, { emo: 'neutral', arms: HALTEN('R'), hold: { R: { p: 'tasse', art: 'anker', dampf: 1, s: .9 } } }); }, { weg: [0, .7, 'lin'] });
  Z([1, 'Jule'], 'k.st1', k => { A(k, 'du10', [-1.25, 1.2], -30, { emo: 'smile', look: [.5, 0] }); A(k, 'jule', [.25, 1.15], -120, { emo: 'happy', arms: 'wave' }); }, { weg: [.2, .7, 'lin'] });
  Z([1, 'Papa'], 'k.st2', k => { A(k, 'papa', [1.35, .1], -100, { emo: [[0, 'neutral'], [.4, 'scared']], noblink: true, sp: { skin: '#e9ded0' } }); k.sfx('gasp', .4, .3); }, { weg: [.4, .8, 'lin'] });
  Z(2, 'k.st2', k => { A(k, 'papa', [1.35, .1], -100, { emo: 'awkward', noblink: true, look: [[0, .8, 0], [1.1, .8, 0], [1.3, -.4, .3]], arms: [[0, 'down'], [1.2, 'shrug'], [1.9, 'down']] }); }, { weg: [.6, 1, 'lin'] });
  Z(3, 'k.st3', k => { A(k, 'du10', [.55, .3], -45, { emo: 'curious', look: [.5, -.3] }); }, { weg: .5 });
  Z(4, 'k.st2', k => { A(k, 'papa', [1.35, .1], -100, { emo: 'deadpan', noblink: true, look: [-.4, .3] }); }, { weg: 1 });
  Z(5, 'k.st3', k => { A(k, 'du10', [.55, .3], -45, { emo: 'confused', look: [.5, -.3] }); A(k, 'papa', [2.35, 1.55], 200, { emo: 'worried', look: [0, .3] }); }, { weg: [.4, .7, 'lin'] });
  Z(6, 'k.st2', k => { A(k, 'papa', [1.35, .1], -100, { emo: [[0, 'worried'], [1.2, 'deadpan']], noblink: true, look: [-.3, .3], lean: [[0, 0], [.6, 6, 'io']] }); }, { weg: .8 });
  Z(7, 'z.sj1', k => { k.mood('gemuetlich'); A(k, 'du10', [-1.2, 1.25, .56], -45, { legs: 'sitfloor', arms: 'eat', emo: 'happy' }); A(k, 'jule', [.35, .45, .17], 170, { legs: 'sitfloor', arms: 'eat', emo: 'happy' }); k.prop('bag', { welt: [-.35, .35], hoch: .12, s: .7, color: '#f0c23a' }); k.sfx('munch', .5, .4); }, { weg: [0, .5, 'lin'] });
  Z([7, 'Licht'], 'z.sj1', k => { schlaf(k, 'du10p', [-1.2, 1.25, .56], -45, { legs: 'sitfloor', arms: 'lap', tilt: [[0, 0], [.5, 0], [.9, 16, 'io']] }); A(k, 'julep', [.35, .45, .17], 170, { legs: 'sitfloor', arms: 'lap', emo: 'surprised' }); k.sfx('tick', 0, .7); k.sfx('snore', .9, .4); }, { weg: [.5, .7, 'lin'], tint: NT });
  Z(8, 'z.sj5', k => { A(k, 'julep', [.55, .5, .17], -110, { legs: 'sitfloor', arms: 'lap', emo: 'shocked', noblink: true, look: [-.9, -.1], kopf: [[0, 0], [.3, -30, 'io']] }); k.sfx('bling', .08, .9); }, { weg: .3, tint: NT });
  Z(9, 'z.sj5', k => { A(k, 'julep', [.55, .5, .17], -110, { legs: 'sitfloor', arms: 'cheeks', emo: 'shocked', noblink: true, look: [[0, -.9, 0], [.9, 0, 0]] }); schlaf(k, 'du10p', [[0, -.35, .9], [2.3, .15, 1.45, 'lin']], 60, { legs: 'walk' }); k.sfx('bling', .5, .6); k.sfx('bling', 1.3, .5); }, { weg: [.3, .6, 'lin'], tint: NT });
  const JU = (k, o = {}) => { A(k, 'julep', [.55, .5, .17], -105, { legs: 'sitfloor', emo: 'tired', noblink: true, arms: { L: [.05, .72, 'palm', 0, 'front', undefined, .75], R: [.05, .72, 'palm', 0, 'front', undefined, .75] }, ...o }); };
  const KU = k => [[.18, .1, 0], [.55, .02, 1], [.92, .12, 2], [.35, -.06, 3], [.75, -.08, 5]].forEach(([x, y, s]) => k.prop('kuchenstueck', { welt: [x, y, .22], sorte: s, s: .8, schatten: .4 }));
  Z(10, 'z.sj1', k => { k.sfx('chirp', .1, .4); JU(k); KU(k); A(k, 'du10', [-1.2, 1.25, .56], -40, { legs: 'sitfloor', arms: [[0, 'cheer'], [1.0, 'lap']], emo: 'happy' }); }, { weg: [0, .5, 'lin'] });
  Z([10, 'Augenringen'], 'z.sj5', k => { JU(k); KU(k); }, { weg: [0, .5, 'lin'] });
  Z([10, 'fünf'], 'z.sj5', k => { JU(k, { look: [[0, 0, .8], [1.4, 0, .8], [1.6, 0, 0]] }); KU(k); }, { weg: [.6, 1, 'lin'] });
  Z(11, 'z.sj1', k => { JU(k); KU(k); A(k, 'du10', [-1.0, .72], -10, { emo: 'surprised', look: [.4, .5], arms: { L: [.2, .9, 'relax'], R: [.4, .6, 'point', 0, 'front'] } }); }, { weg: [.4, .8, 'lin'] });
  Z(12, 'z.sj5', k => { JU(k, { look: [[0, -.7, -.2], [.6, 0, 0]] }); KU(k); }, { weg: .5 });
  Z(13, 'z.sj1', k => { JU(k); KU(k); A(k, 'du10', [-1.0, .72], -10, { emo: 'confused', look: [.4, .5] }); }, { weg: .8 });
  Z(14, 'z.sj5', k => { JU(k, { emo: 'deadpan', look: [-.6, -.2] }); KU(k); }, { weg: [.6, .9, 'lin'] });
};
