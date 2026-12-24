// Kapitel 10 reiher: Sonntag am See. Vom Voegelgucken. Morgen, ja?
module.exports = (S, L) => {
  const { P, shape, rr, ell, line, col } = L, { fig, ringe } = require('./_ep2.js')(L);
  const FG = { L: [.42, -.22, 'fist', 0, 'front', 0, .3], R: [.42, -.22, 'fist', 0, 'front', 0, .3] }, SCH = { L: [.5, .62, 'relax', 0, 'front', 0, .35], R: [.5, .62, 'relax', 0, 'front', 0, .35] };
  // Fernglas vor den Augen: Irmi, Kopf in Richtung o.blick
  const glas = (w = 0) => (c, q) => { c.save(); c.translate(0, -8); c.scale(1.75, 1.75); P.draw(c, 'e2_fernglas', { vorn: 1 }); c.restore(); };
  const irmi = (k, o = {}) => fig(k, 'irmi', -.3, -1.0, o.b === undefined ? 78 : o.b, { h: .45, arms: SCH, emo: 'calm', ...o });
  const irmiglas = (k, o = {}) => irmi(k, { arms: FG, overHead: glas(), ...o });
  const du = (k, o = {}) => fig(k, 'du13', 1.08, -1.1, o.b === undefined ? 165 : o.b, { ...o });
  const kanne = (k, n = 2, o = {}) => k.prop('e2_kanne', { welt: [-.78, -.75, 0], s: .8, becher: n, ...o });
  const MASKE = k => k.screen(c => { c.fillStyle = 'rgba(16,10,40,.96)'; c.beginPath(); c.rect(0, 0, 1920, 1080); c.arc(690, 540, 470, 0, 7, true); c.closePath(); c.moveTo(1700, 540); c.arc(1230, 540, 470, 0, 7, true); c.fill('evenodd'); c.fillStyle = 'rgba(16,10,40,0)'; });
  const maske = k => k.screen(c => { const e = L.maskeC || (L.maskeC = (() => { const q = new c.canvas.constructor(1920, 1080), x = q.getContext('2d'); x.fillStyle = '#100a28'; x.fillRect(0, 0, 1920, 1080); x.globalCompositeOperation = 'destination-out'; for (const X of [700, 1220]) { x.beginPath(); x.arc(X, 540, 480, 0, 7); x.fill(); } return q; })()); c.drawImage(e, 0, 0); });
  S(1, 'seetag_a', { fahrt: 'seetag_a1' }, k => { k.mood('gemuetlich'); k.trans('dissolve', .3); k.weg([0, .6]); irmiglas(k); kanne(k); k.sfx('chirp', .5, .5); });
  S([1, 'Tante'], 'seetag_a', { fahrt: 'seetag_a2' }, k => { k.weg(0); irmiglas(k); kanne(k); });
  S([1, 'auf'], 'seetag_a', { fahrt: 'seetag_a9' }, k => { k.weg(0); k.prop('e2_reiher', { welt: [9.6, 104, 0], s: 1.7, kopf: k.kf([[0, 0], [1.0, 0], [1.3, 6, 'io']]) }); maske(k); });
  S(2, 'seetag_a', { fahrt: 'seetag_a7' }, k => { k.weg([0, .5]); irmiglas(k); kanne(k); du(k, { legs: k.t < .5 ? 'walk' : 'stand', welt: [1.0 + Math.max(0, .5 - k.t) * .8, -1.1], arms: [[0, 'down'], [.4, { L: [.45, .8, 'relax'], R: [1.0, .0, 'point1', 0, 'front', 0, .5] }], [1.0, 'down']] }); k.sfx('tick', .6, .4); });
  S([2, 'Sie'], 'seetag_a', { fahrt: 'seetag_a2' }, k => { k.weg(0); const a = k.t < .7; irmi(k, { arms: a ? FG : { L: [.5, .5, 'fist', 0, 'front', 0, .35], R: SCH.R }, overHead: a ? glas() : undefined, hold: a ? {} : { L: { p: 'e2_fernglas', s: .8 } }, b: k.kf([[0, 78], [.9, 78], [1.5, 28, 'io']]), emo: 'happy', look: [.5, -.2] }); });
  S(3, 'seetag_a', { fahrt: 'seetag_a7' }, k => { k.weg(.7); irmi(k, { b: 20 }); kanne(k); du(k, { emo: 'curious', db: 60 }); });
  S(4, 'seetag_a', { fahrt: 'seetag_a2' }, k => { k.weg(0); irmi(k, { b: 28, emo: 'neutral', look: [.5, -.2] }); });
  S([4, 'Wie'], 'seetag_a', { fahrt: 'seetag_a9' }, k => { k.weg(0); k.prop('e2_reiher', { welt: [9.6, 104, 0], s: 1.7 }); maske(k); });
  S(5, 'seetag_a', { fahrt: 'seetag_a7' }, k => { k.weg(.7); irmi(k, { b: 20, emo: [[0, 'deadpan'], [1.2, 'smug']] }); kanne(k); du(k, { emo: [[0, 'neutral'], [1.3, 'surprised']] }); });
  S(6, 'seetag_a', { fahrt: 'seetag_a7' }, k => { k.weg(.9); k.cam([[0, 1060, 470, 1.15], [k.d, 1060, 470, 1.18, 'lin']]); irmi(k, { b: 20 }); du(k, { emo: 'confused', arms: 'shrug', db: 60 }); });
  S(7, 'seetag_a', { fahrt: 'seetag_a2' }, k => { k.weg(0); irmi(k, { b: 40, emo: 'smug', arms: { L: [.5, .4, 'fist', 0, 'front', 0, .35], R: SCH.R }, hold: { L: { p: 'e2_fernglas', s: .8 } } }); });
  const paar = (k, o = {}) => { fig(k, 'sommer', 10.9, 105.2, -20, { emo: 'love', talk: 1, arms: 'front', ...o }); fig(k, 'post', 12.0, 105.0, 190, { emo: 'happy', arms: 'cheeks', ...o }); };
  S(8, 'seetag_a', { fahrt: 'seetag_a9' }, k => { k.weg(0); k.mood('neugierig'); paar(k); maske(k); });
  S([8, 'So'], 'seetag_a', { fahrt: 'seetag_a8' }, k => { k.weg(0); irmi(k, { b: 82 }); paar(k); });
  S(9, 'seetag_a', { fahrt: 'seetag_a2' }, k => { k.weg(0); k.mood('gemuetlich'); irmi(k, { b: 34, emo: [[0, 'neutral'], [.8, 'joy']] }); });
  S(10, 'seetag_a', { fahrt: 'seetag_a7' }, k => { k.weg(.7); irmi(k, { b: 20, emo: 'happy' }); kanne(k); du(k, { emo: 'neutral', look: [-.2, .8], pitch: .3, arms: { L: [.45, .8, 'relax'], R: [.5, .2, 'fist', 0, 'front', 0, .4] }, hold: { R: { p: 'e2_handy', s: .7, brummt: k.t < .9, n: k.t < 1.3 ? 1 : 3 } } }); for (const q of [.1, .5]) k.sfx('rumble', q, .3); });
  S([10, 'Pelin'], 'seetag_a', { fahrt: 'seetag_a7' }, k => { k.weg(.7); k.screen(c => { c.save(); c.translate(960, 560); c.scale(6.6, 6.6); P.draw(c, 'e2_handy', { n: 1 + Math.min(2, Math.floor(k.t / .5)) }); c.restore(); }); for (let i = 0; i < 3; i++) k.sfx('pop', i * .5 + .05, .5); });
  S(11, 'seetag_a', { fahrt: 'seetag_a7' }, k => { k.weg(.8); irmi(k, { b: 20, emo: [[0, 'happy'], [.7, 'calm']] }); kanne(k); du(k, { db: 60, legs: 'walk', arms: 'phone', welt: [1.08 + k.t * .6, -1.15], b: [[0, 150], [.4, 0, 'io']] }); });
  S(12, 'seetag_a', { fahrt: 'seetag_a2' }, k => { k.weg(0); k.mood('traurig'); const w = k.w('nimmt'); irmi(k, { b: 60, emo: 'calm', look: [-.2, .8], pitch: .25, arms: { L: [.5, .35, 'fist', 0, 'front', 0, .35], R: [.42, .18, 'fist', 0, 'front', 0, .35] }, hold: { L: { p: 'e2_kanne', s: .7, y: 66, offen: k.t > w ? 0 : 0, becher: k.t > w ? 1 : 2 }, ...(k.t > w ? { R: { p: 'e2_becher', s: .7, y: 14 } } : {}) } }); k.sfx('squeak', .5, .4); k.sfx('tick', w, .4); });
  S([12, 'Den'], 'seetag_a', { fahrt: 'seetag_a8' }, k => { k.weg(0); irmi(k, { b: 86, arms: SCH }); k.prop('e2_kanne', { welt: [.45, -1.15, 0], s: .9, becher: 1 }); k.prop('e2_reiher', { welt: [3.4, 7.2, -.3], s: 1 }); k.sfx('chirp', 1.2, .3); });
};
