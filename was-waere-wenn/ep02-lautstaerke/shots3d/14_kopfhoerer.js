// Kapitel 14 kopfhoerer: Fussball ohne Ton. Dann sitzt DU mit dem Ruecken zu ihr.
module.exports = (S, L) => {
  const { P } = L, E2 = require('./_ep2.js')(L), { fig, kopfhoerer } = E2;
  const T = { L: [.5, .4, 'relax', 0, 'front', 0, .4], R: [.5, .4, 'relax', 0, 'front', 0, .4] };
  const irmi = (k, o = {}) => fig(k, 'irmi', 1.02, .33, -168, { h: .46, emo: 'neutral', arms: T, ...o });
  const du = (k, o = {}) => fig(k, 'du13', -.25, .75, -20, { emo: 'neutral', db: 60, arms: { L: [.5, .35, 'open', 0, 'front', 0, .4], R: [.45, .8, 'relax'] }, hold: { L: { p: 'e2_teller', s: .6, y: -6, brot: 1, dampf: 1 } }, ...o });
  S(1, 'kammer_e', { fahrt: 'kammer_e1' }, k => { k.mood('gemuetlich'); k.trans('dissolve', .3); k.weg([0, .8]); irmi(k); du(k, { welt: [-.75 + k.p01(0, 1.4) * .5, .85], legs: k.t < 1.4 ? 'walk' : 'stand', blick: -5 }); });
  S([1, 'Sie'], 'kammer_e', { fahrt: 'kammer_e3' }, k => { k.weg(0); const p = k.p3(-1.49, .4, .9), u = k.t; k.draw(c => { for (let i = 0; i < 5; i++) { const x = p.x + Math.sin(u * 1.4 + i * 2) * .27 * p.ppm, y = p.y + Math.cos(u * 1.7 + i * 1.6) * .16 * p.ppm; c.fillStyle = i % 2 ? '#e8453c' : '#3f7fd1'; c.fillRect(x, y, .03 * p.ppm, .055 * p.ppm); c.beginPath(); c.arc(x + .015 * p.ppm, y - .015 * p.ppm, .015 * p.ppm, 0, 7); c.fillStyle = '#f0c4a4'; c.fill(); } }); });
  S([1, 'Ohne'], 'kammer_e', { fahrt: 'kammer_e2' }, k => { k.weg(0); k.mood('pause'); irmi(k, { emo: 'curious', lean: 4 }); });
  S(2, 'kammer_e', { fahrt: 'kammer_e2' }, k => { k.weg(0); irmi(k, { emo: [[0, 'surprised'], [1.0, 'annoyed']] }); });
  S(3, 'kammer_e', { fahrt: 'kammer_e4' }, k => { k.weg(0); du(k, { emo: 'confused', blick: -40, kopf: [[0, 0], [.9, 0]] }); });
  S(4, 'kammer_e', { fahrt: 'kammer_e2' }, k => { k.weg(0); irmi(k, { emo: 'smug', blick: -195 }); });
  // Freitagabend im Zimmer: DU vorn mit dem Ruecken zur Tuer, Irmi in der Tuer
  const NICK = k => Math.max(0, Math.sin(k.t * 6.6)) * .16;
  const vorn = (k, o = {}) => fig(k, 'du13', -.62, .1, -112, { legs: 'sitfloor', z: .0, emo: 'happy', db: 60, pitch: NICK(k), overHead: kopfhoerer(-22, 1), arms: { L: [.5, .4, 'relax', 0, 'front', 0, .4], R: [.5, .4, 'relax', 0, 'front', 0, .4] }, ...o });
  const tuer = (k, o = {}) => fig(k, 'irmi', .44, 2.15, -112, { emo: 'happy', arms: { L: [.5, .42, 'fist', 0, 'front', 0, .4], R: [.5, .5, 'relax', 0, 'front', 0, .4] }, hold: { L: { p: 'e2_kanne', s: .72, y: 60, glanz: k.p01(.6, 1.4) } }, ...o });
  S(5, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b1' }, k => { k.mood('ruhig'); k.weg([0, .5]); tuer(k); vorn(k); });
  S([5, 'Die'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b2' }, k => { k.weg(0); tuer(k, { emo: 'proud' }); k.sfx('ding', .9, .5); });
  S(6, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b2' }, k => { k.weg(0); tuer(k, { emo: 'curious' }); });
  S([6, 'Da'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b1' }, k => { k.weg(.4); tuer(k, { emo: 'happy' }); vorn(k); });
  S([6, 'Dann'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b2' }, k => { k.weg(0); k.cam([[0, 960, 480, 1.05], [k.d, 960, 480, 1.12, 'lin']]); tuer(k, { emo: 'love'.length ? 'joy' : 0, tilt: 4 }); });
  S(7, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b1' }, k => { k.weg([.4, 1]); tuer(k, { emo: 'curious' }); vorn(k, { emo: 'calm' }); });
  S([7, 'Kopfhörer'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b3' }, k => { k.weg(0); vorn(k, { emo: 'calm' }); });
  S([7, 'Du', 2], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b1' }, k => { k.weg(1); tuer(k, { emo: [[0, 'curious'], [.8, 'happy']] }); vorn(k, { emo: 'happy' }); });
  S(8, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b3' }, k => { k.weg(0); k.mood('pause'); vorn(k, { emo: 'happy' }); });
  S(9, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b3' }, k => { k.weg(0); vorn(k, { kopf: [[0, 0], [.2, 0], [1.0, 95, 'io']], pitch: 0, overHead: undefined, emo: 'neutral' }); });
  S([9, 'lächelt'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b2' }, k => { k.weg(0); k.mood('traurig'); tuer(k, { emo: 'happy' }); });
  S([9, 'Dann'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b1' }, k => { k.weg(1); tuer(k, { emo: 'calm', welt: [.44, 2.15 + k.p01(.5, 1.6) * .7], blick: k.kf([[0, -112], [.6, 80, 'io']]), legs: k.t > .5 ? 'walk' : 'stand' }); vorn(k, { kopf: 80, pitch: 0, emo: 'neutral', overHead: undefined }); k.sfx('door', 1.6, .3); });
  S(10, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b3' }, k => { k.weg(0); vorn(k, { emo: 'smug', pitch: 0 }); });
  S([10, 'Und'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2b1' }, k => { k.weg(1); k.mood('ruhig'); vorn(k, { emo: 'calm' }); });
};
