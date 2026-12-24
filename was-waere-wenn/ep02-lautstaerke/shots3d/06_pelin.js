// Kapitel 6 pelin: Zehn Prozent, fuenfzehn. Die Durchsage auf Gleis zwei.
module.exports = (S, L) => {
  const { P } = L, { fig, knall } = require('./_ep2.js')(L);
  const PULT = { L: [.5, .55, 'relax', 0, 'front', 0, .3], R: [.5, .55, 'relax', 0, 'front', 0, .3] };
  const du = (k, o = {}) => fig(k, 'du13', -.42, .66, -58, { h: .47, arms: PULT, db: 60, ...o }), pelin = (k, o = {}) => fig(k, 'pelin', .42, .66, -122, { h: .47, arms: PULT, ...o });
  const box = (k, x = .75, y = .3) => k.prop('e2_tuecher', { welt: [x, y, .78], s: .8, preis: '20 ct', schatten: 0 });
  S(1, 'klasse_b', { fahrt: 'klasse_e2k1' }, k => { k.mood('froehlich'); k.trans('dissolve', .3); k.weg([0, .8]); fig(k, 'zwilling1', 1.95, 1.42, -90, { h: .47 }); du(k, { emo: 'surprised', talk: 1, db: 0, arms: [[0, 'front'], [.8, 'up'], [1.6, 'front']] }); pelin(k, { emo: 'deadpan' }); box(k); });
  S([1, 'Die'], 'klasse_b', { fahrt: 'klasse_e2k6' }, k => { k.weg(0); pelin(k, { blick: -100, emo: 'smug', arms: { L: PULT.L, R: [.7, .1, 'pinch', 0, 'front', 0, .4] }, hold: { R: { p: 'e2_tuch', s: 1 } } }); });
  P.reg('e2_tuch', c => L.shape(c, L.smooth([[-34, -20], [-10, -46], [24, -36], [38, 0], [12, 30], [-24, 24]]), '#ffffff', { lw: 6, shW: 8 }));
  S([1, 'Einzeln'], 'klasse_b', { fahrt: 'klasse_e2k5' }, k => { k.weg(0); du(k, { db: 0, look: [.8, 0] }); pelin(k, { blick: 10, arms: { L: [.7, .1, 'open'], R: [.9, 0, 'pinch'] }, hold: { R: { p: 'e2_tuch', s: 1 } }, emo: 'neutral' }); fig(k, 'zwilling1', 1.15, .75, 185, { emo: 'cry', arms: 'open' .length ? { L: [.8, .1, 'open'], R: [.3, -.1, 'fist', 0, 'front'] } : 0 }); k.sfx('kasse', .3, .6); });
  S(2, 'klasse_b', { fahrt: 'klasse_e2k6' }, k => { k.weg(0); pelin(k, { blick: -130, emo: [[0, 'think'], [.9, 'smug']] }); });
  S(3, 'klasse_b', { fahrt: 'klasse_e2k2' }, k => { k.weg(0); du(k, { emo: 'annoyed', blick: -62 }); });
  S(4, 'klasse_b', { fahrt: 'klasse_e2k6' }, k => { k.weg(0); pelin(k, { blick: -130, emo: 'smug' }); });
  S([4, 'Ich'], 'klasse_b', { fahrt: 'klasse_e2k1' }, k => { k.weg(.8); du(k, { emo: 'confused' }); pelin(k, { emo: 'determined', arms: { L: PULT.L, R: [.5, .3, 'fist', 0, 'front', 0, .4] }, hold: { R: { p: 'e2_stift', s: .8 } } }); box(k); });
  S(5, 'klasse_b', { fahrt: 'klasse_e2k2' }, k => { k.weg(0); du(k, { emo: 'confused', blick: -62, arms: 'shrug' }); });
  S(6, 'klasse_b', { fahrt: 'klasse_e2k6' }, k => { k.weg(0); k.mood('pause'); k.cam([[0, 960, 500, 1.1], [k.d, 960, 500, 1.13, 'lin']]); pelin(k, { blick: -130, emo: 'deadpan' }); k.sfx('kasse', .55, .8); });
  const BAHN = [['wittkamp', -1.5, .35, -60], ['m5', -.75, .75, -80], ['brandt', .95, .7, -110], ['m22', 1.75, .45, -130], ['sommer', 2.6, .8, -140], ['m16', -2.3, .8, -50]];
  const leute = (k, o) => BAHN.forEach(([n, x, y, b], i) => fig(k, n, x, y, b, { ...(typeof o === 'function' ? o(i) : o) }));
  S(7, 'bahnsteig_a', { fahrt: 'bahnsteig_a1' }, k => { k.mood('neugierig'); k.weg([0, .5]); leute(k, i => ({ emo: ['neutral', 'confused', 'curious', 'neutral', 'tired', 'curious'][i], look: [0, -1] })); k.sfx('hiss', .3, .6); k.sfx('crack', .9, .4); });
  S([7, 'Du'], 'bahnsteig_a', { fahrt: 'bahnsteig_a2' }, k => { k.weg(0); fig(k, 'brandt', 1.0, .75, -130, { emo: 'neutral', noblink: true }); fig(k, 'du13', -.1, .1, -70, { emo: [[0, 'neutral'], [1.2, 'proud']], arms: [[0, 'down'], [1.3, { L: [.45, -.15, 'open', 0, 'front'], R: [.45, -.15, 'open', 0, 'front'] }]] }); });
  S(8, 'bahnsteig_a', { fahrt: 'bahnsteig_a2' }, k => { k.weg(0); fig(k, 'brandt', 1.0, .75, -130, { emo: 'surprised', arms: 'ohren' }); fig(k, 'du13', -.1, .1, -70, { emo: 'determined', arms: { L: [.45, -.15, 'open', 0, 'front'], R: [.45, -.15, 'open', 0, 'front'] }, db: 100 }); k.shake(0, 2.2, 5); k.sfx('ding', 0, .6); });
  S(9, 'bahnsteig_a', { fahrt: 'bahnsteig_a1' }, k => { k.weg(.5); k.mood('pause'); fig(k, 'du13', .1, -.1, -80, { emo: 'proud' }); leute(k, i => ({ emo: 'surprised', arms: 'down' })); });
  S([9, 'Alle'], 'bahnsteig_a', { fahrt: 'bahnsteig_a1' }, k => { k.weg(.9); fig(k, 'du13', .1, -.1, -80, { emo: [[0, 'proud'], [.8, 'awkward']] }); BAHN.forEach(([n, x, y, b], i) => fig(k, n, x, y, Math.atan2(-.1 - y, .1 - x) * 57.3, { emo: 'annoyed', arms: i % 2 ? 'crossed' : 'hips' })); });
  S([9, 'Vorher'], 'bahnsteig_a', { fahrt: 'bahnsteig_a2' }, k => { k.weg(0); fig(k, 'brandt', .55, .5, -120, { emo: [[0, 'annoyed'], [1, 'sad']], look: [-.7, -.3] }); fig(k, 'du13', -.35, .1, -60, { emo: 'awkward', look: [.8, -.2] }); });
};
