// Kapitel 4 fluestern: Zehn Dezibel. Oslo, Oslo, Oslo. Chips neben Mama.
module.exports = (S, L) => {
  const { P } = L, { fig, knall } = require('./_ep2.js')(L);
  const PULT = { L: [.5, .55, 'relax', 0, 'front', 0, .3], R: [.5, .55, 'relax', 0, 'front', 0, .3] };
  const du = (k, o = {}) => fig(k, 'du13', -.42, .66, -90, { h: .47, arms: PULT, db: 10, ...o }), pelin = (k, o = {}) => fig(k, 'pelin', .42, .66, -90, { h: .47, arms: PULT, ...o });
  const klasse = (k, o = {}) => { fig(k, 'mimi', -1.95, 1.42, -90, { h: .47, ...o }); fig(k, 'zwilling1', 1.95, 1.42, -90, { h: .47, ...o }); };
  const wk = (k, o = {}) => fig(k, 'wittkamp', .2, 2.7, -106, { emo: 'neutral', arms: 'crossed', ...o });
  const kopf = (k, x = -.85) => fig(k, 'du13', x, -1.2, 78, { h: .47, noblink: true, arms: 'down' });
  S(1, 'kinderzimmer_a', { fahrt: 'kinderzimmer_e2a6' }, k => { k.mood('ruhig'); k.trans('dissolve', .3); k.weg(0); k.screen(c => { c.save(); c.translate(960, 545); c.scale(1.62, 1.62); P.draw(c, 'e2_knopf', { zahl: k.kf([[0, 60], [.9, 60], [1.7, 10, 'io']]) }); c.restore(); }); for (let i = 0; i < 4; i++) k.sfx('click', 1 + i * .18, .4); });
  S([1, 'So'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_e2w1' }, k => { k.weg(0); const u = k.kf([[0, 0], [1.7, 1, 'lin']]); k.prop('e2_blatt', { welt: [-.55 + Math.sin(u * 9) * .12, .5, 1.5 * (1 - u) + .02], rot: Math.sin(u * 9) * 30, s: 1 }); knall(k, -.55, .5, .03, 10, [1.7, 1.95], { weit: .6, flach: .3 }); });
  P.reg('e2_blatt', c => { L.shape(c, L.smooth([[-44, 0], [-10, -24], [36, -14], [52, 6], [18, 22], [-20, 18]]), '#e08a3c', { lw: 6, shW: 8 }); L.line(c, [[-60, 2], [44, 4]], 4, '#9a4f22'); });
  S(2, 'klasse_a', { fahrt: 'klasse_e2t1' }, k => { k.weg([0, .5]); k.mood('schleich'); wk(k, { arms: [[0, 'hips'], [1.3, 'point']], blick: -120 }); });
  S(3, 'klasse_a', { fahrt: 'klasse_e2t2' }, k => { k.weg(0); wk(k, { arms: 'point', emo: 'neutral' }); });
  S(4, 'klasse_b', { fahrt: 'klasse_e2k3' }, k => { k.weg(0); du(k, { emo: 'proud' }); pelin(k); });
  S([5, 'Na'], 'klasse_a', { fahrt: 'klasse_e2t2', off: -.35 }, k => { k.weg(0); k.cam([[0, 960, 500, 1.1], [k.d, 960, 500, 1.13, 'lin']]); wk(k, { emo: [[0, 'deadpan'], [.3, 'confused']], tilt: [[0, 0], [.3, 0], [.6, 7, 'io']] }); });
  S(6, 'klasse_b', { fahrt: 'klasse_e2k2' }, k => { k.weg(0); du(k, { emo: 'angry', arms: 'mouth'.length ? { L: [.3, -.2, 'open', 0, 'front'], R: [.3, -.2, 'open', 0, 'front'] } : 0 }); });
  S(7, 'klasse_b', { fahrt: 'klasse_e2k1' }, k => { k.weg([0, .5]); klasse(k); pelin(k, { kopf: -20, look: [-.8, -.4], emo: 'curious' }); fig(k, 'du13', -.42, .74, -90, { emo: 'furious', talk: k.t > .6, arms: { L: [1.1, -.9, 'fist'], R: [1.1, -.9, 'fist'] }, db: 10, ring: { zeiten: [.7, .95, 1.2, 1.45, 1.7, 1.95] } }); k.sfx('creak', .2, .5); });
  S(8, 'klasse_a', { fahrt: 'klasse_e2t3' }, k => { k.weg(0); wk(k, { emo: 'annoyed', arms: [[0, 'hips'], [1.2, 'crossed']] }); });
  S([8, 'gewesen'], 'klasse_b', { fahrt: 'klasse_e2k2' }, k => { k.weg(0); k.mood('pause'); du(k, { emo: 'tired', tilt: 8, db: 0, look: [0, .3] }); });
  const sofa = (k, o = {}) => fig(k, 'mamabus', -1.95, 1.62, -80, { h: .45, emo: 'sleep', tilt: 16, noblink: true, arms: 'down', ...o });
  const futter = [[0, .55], [.35, -.05], [.6, .55]];
  const chips = (k, o = {}) => { const u = (k.t * 1.15) % 1, y = k.t < 0 ? 0 : u < .4 ? .55 - 1.35 * u : u < .6 ? 0 : (u - .6) * 1.35; return fig(k, 'du13', -.95, 1.6, -84, { h: .45, emo: 'calm', talk: u > .45 ? 1 : 0, arms: { L: [.45, .5, 'fist', 0, 'front', 0, .35], R: [.25, y, 'pinch', 0, 'front', 0, .4] }, hold: { L: { p: 'e2_chips', s: .62, y: 26, offen: 1 } }, db: 10, ring: { zeiten: [.3, .8, 1.3, 1.8, 2.3, 2.8, 3.3] }, ...o }); };
  S(9, 'wohnzimmer_a', { fahrt: 'wohnzimmer_e2w1' }, k => { k.mood('gemuetlich'); k.weg([0, .7]); sofa(k); if (k.t > 1.3) 0; chips(k); k.sfx('snore', .3, .15); });
  S([9, 'einen'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_e2w2' }, k => { k.weg(0); sofa(k); chips(k, { look: [-.8, 0], emo: 'smug' }); });
  S([9, 'Sie'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_e2w2' }, k => { k.weg(0); k.cam([[0, 860, 520, 1.15], [k.d, 850, 520, 1.2, 'lin']]); sofa(k, { emo: 'sleep' }); chips(k); });
  S(10, 'wohnzimmer_a', { fahrt: 'wohnzimmer_e2w2' }, k => { k.weg(0); k.mood('pause'); const w = k.w('Das') - .1; sofa(k, { arms: [[0, 'down'], [w, { L: 'down'.length ? [.9, .2, 'open', 0, 'front', 0, .4] : 0, R: [.4, .7, 'relax'] }]] }); fig(k, 'du13', -.95, 1.6, -84, { h: .45, emo: 'shocked', noblink: true, arms: { L: [.45, .5, 'fist', 0, 'front', 0, .35], R: [.25, 0, 'pinch', 0, 'front', 0, .4] }, hold: { L: { p: 'e2_chips', s: .62, y: 26, offen: 1 } }, look: [[0, 0, 0], [.5, -.9, 0]] }); });
};
