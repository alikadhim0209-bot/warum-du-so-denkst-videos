// Folge 6, Kapitel 20 zentimeter: Freitag 21:58. Matti ist weg, mit Karte und Weckern, zu Papa. DU steht in Socken auf der Schwelle. Klack.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, gang } = H;
  const U = [.18, .93, 'relax'];
  const du = (k, welt, blick, o = {}) => A(k, 'du13o', welt, blick, { noblink: true, ...o });
  const matti = (k, blick, o = {}) => { const p = k.p3(29.6, -3.2, .3); k.fx('glow', { x: p.x, y: p.y, r: 330, rgb: '255,214,130', a: .3 }); return A(k, 'mattir', [29.6, -3.2, .14], blick, { noblink: true, ...o }); };
  const TUER = [-.12, -.5, .3];
  const paare = k => { k.prop('e6_schuhe_mama', { welt: 'paar4' }); k.prop('e6_turnschuhe', { welt: 'paar3' }); };

  // 1 Bett leer, Karte weg, Tuer offen
  Z(1, 'zimmer_ma_bett', k => { H.uhr(k, '21:58', .25); }, { mood: 'spannung' });
  Z([1, 'Die'], 'zimmer_ma_karte', k => { k.prop('e6_tapete', { welt: 'karte', w: 520, h: 360, leer: 1, schatten: 0, tiefe: -.5, alpha: .62 }); }, { cam: [[0, 960, 540, 1], [2.4, 930, 540, 1.07, 'lin']] });
  Z([1, 'und'], 'flur_o_tuer', k => { k.sfx('creak', .1, .5); });
  // 2 Die Strasse
  Z(2, 'linde_n_weit', k => { A(k, 'mattir', [[0, [31, -3.4, .14]], [3, [32.6, -3.4, .14], 'lin']], 0, { legs: 'walk', arms: 'walk' }); }, { cam: [[0, 960, 540, 1], [2.4, 900, 500, 1.1]] });
  Z([2, 'läuft'], 'linde_n_fern', k => { A(k, 'mattir', [[0, [27.4, -3.3, .14]], [2.3, [29.6, -3.2, .14], 'lin']], 2, { legs: 'walk', arms: 'walk' }); k.sfx('hop', .3, .3); k.sfx('hop', 1.2, .25); });
  // 3 DU ruft
  Z(3, 'linde_n_tuer', k => { du(k, TUER, -42, { lean: [[0, 0], [.3, 7]], arms: { L: [.3, .75, 'relax', 0, 'front', undefined, .3], R: [.5, .5, 'open', 0, 'front', undefined, .5] }, look: [.6, 0] }); });
  Z([3, 'Das'], 'linde_n_fern', k => { matti(k, [[0, 0], [.35, 0], [1.2, 188]], { legs: [[0, 'walk'], [.3, 'stand']], freq: 1.8 }); });
  // 4 Karte und Finger
  const karte = (k, o = {}) => k.prop('e6_karte', { welt: [29.7, -3.68, .14], hoch: .41, s: .84, nadeln: 0, ...o });
  Z(4, 'linde_n_fern', k => { k.prop('e6_karte', { welt: [29.8, -3.2, .14], hoch: [[0, .5], [.45, 1.62, 'out']], s: 1.05, nadeln: 0 }); matti(k, 183, { arms: [[0, 'down'], [.4, { L: [.62, -.78, 'grip', 0, 'front'], R: [.62, -.78, 'grip', 0, 'front'] }]] }); k.sfx('paper', .1, .4); });
  const zeigt = (k, o = {}) => { const K = H.KNAPP; karte(k); return matti(k, 172, { ...K, arms: { L: [1.0, -.42, 'fist', 0, 'front', undefined, 0], R: [.62, .1, 'grip', 0, 'front'] }, ...o }); };
  Z([4, 'Und'], 'linde_n_fern', k => { zeigt(k); }, { cam: [[0, 960, 560, 1.08], [1.7, 950, 555, 1.13, 'lin']] });
  Z(5, 'linde_n_fern', k => { zeigt(k, { emo: 'neutral' }); }, { cam: [[0, 930, 540, 1.2], [3, 900, 540, 1.27, 'lin']] });
  // 6 Einundzwanzig neunundfuenfzig
  Z(6, 'linde_n_tuer', k => { H.uhr(k, '21:59', .1, 'rechts'); k.sfx('tick', 1.1, .7); du(k, TUER, -46, { look: [.6, 0] }); });
  Z([6, 'Bis'], 'linde_n_weit', k => { A(k, 'mattir', [32.6, -3.4, .14], 180); for (const t of [.2, 1.2]) k.sfx('tick', t, .5); }, { cam: [[0, 960, 540, 1.08], [2.1, 940, 520, 1.16, 'lin']] });
  Z([6, 'Und'], 'flur_a_schloss', k => { H.klack(k, 99, { zittert: 1, ton: 0, wackel: 0 }); k.sfx('tick', .3, .7); k.sfx('tick', 1.1, .7); });
  // 7 Schwelle, Mama
  Z(7, 'linde_n_tuer', k => { du(k, [-.18, -.7, .3], -60, { look: [.2, .8], pitch: .5 }); }, { weg: .5, scharf: [3.4, 5], cam: [[0, 990, 850, 1.95], [2.2, 995, 855, 2.05, 'lin']] });
  const mama = (k, o = {}) => { paare(k); return A(k, 'mama', 'stufe1', 205, { noblink: true, arms: { L: U, R: [.42, .4, 'relax', 0, 'front', undefined, .3] }, ...o }); };
  Z([7, '=Auf'], 'flur_a_treppe', k => { mama(k, { look: [-.3, 0], emo: 'neutral', pitch: [[0, .1], [1.0, .1], [1.5, -.25], [2.1, .05]] }); });
  Z([7, 'Seit'], 'linde_n_tuer', k => { du(k, TUER, -50, { kopf: [[0, 0], [.1, 0], [.7, -75], [1.35, -75], [2.05, 25]], look: k.t < 1.35 ? [-.5, 0] : [.6, 0] }); }, { cam: [980, 500, 1.15] });
  Z([7, 'rechtzeitig'], 'flur_a_treppe', k => { mama(k, { look: [-.3, 0], emo: [[0, 'neutral'], [1.1, 'smile']], pitch: [[0, 0], [.55, 0], [.85, .35], [1.2, 0]] }); }, { mood: 'gross', weg: .9, cam: [1040, 400, 1.2] });
  // 8 Ein Schritt
  Z(8, 'linde_n_tuer', k => { gang(k, 'du13o', [-.12, -.5, .3], [.05, -.98, .15], .1, .7, { blick: -72, noblink: true, look: [.5, 0] }); }, { weg: [0, .4, 'lin'] });
  // 9 Klack
  Z(9, 'flur_a_schloss', k => { H.uhr(k, '22:00', .1, 'rechts'); H.klack(k, k.w('Klack')); }, { off: -.3 });
  // 10 Luecke
  const platt = k => k.prop('e6_decke', { art: 'platt', welt: 'decke2', schatten: 0 });
  Z(10, 'linde_l_tot', k => { platt(k); du(k, [-.75, -1.35, 0], [[0, -40], [.35, -40], [1.0, 60]]); k.sfx('wind', 0, .3); }, { mood: 'keine' });
  Z([10, 'Fußmatte'], 'linde_l_matte', k => { du(k, [-.72, -.72, 0], 100); }, { weg: .9, cam: [[0, 1000, 660, 1.2], [1.6, 1020, 670, 1.26, 'lin']] });
};
