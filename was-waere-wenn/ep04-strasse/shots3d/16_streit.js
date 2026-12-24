// Folge 4, Kapitel "streit": Strassenfest. Kulisse sets/e4d_fest.py, Fahrten sets/fahrten/e4d_fest.py (e4d_f1..f15), Welt: Strasse laeuft in x.
// DU steht auf der Bank (0, .5) und schaut nach -x, davor 13 Nachbarn im Halbkreis (Anker halbkreis2..14), Herr Petersen sitzt als Vierzehnter ganz hinten an der Tafel.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { A } = H, PT = require('./_petersen').init(T), BANK = [0, .5], RUHIG = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };
  const Z = (at, f, fn, o = {}) => { const { weg = [0, 1, 'lin'], scharf, mood } = o; S(at, 'e4d_fest_a', { fahrt: 'e4d_fest_e4d_' + f }, k => { k.weg(weg); if (scharf) k.schaerfe(...scharf); if (mood) k.mood(mood); fn(k); }); };
  // ---------- die Leute: Platz im Halbkreis (1 bleibt frei, sonst steht jemand vor der Totalen) ----------
  const PLATZ = { 2: 'n1t', 4: 'zoellner', 6: 'n4t', 9: 'n6t', 11: 'marquardt', 13: 'n2t', 3: 'n5t', 5: 'kalle', 7: 'timo', 8: 'mama', 10: 'papa', 12: 'n3t', 14: 'n7t' }, FOLGE = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const leute = (k, o = {}, ohne = []) => { for (const n of FOLGE) if (!ohne.includes(n)) k.actor(PLATZ[n], { welt: 'halbkreis' + n, zu: BANK, ruhig: true, emo: 'tired', arms: RUHIG, noblink: k.t > .1 && n % 3 === 0, ...(typeof o === 'function' ? o(n) : o) }); };
  const LUECKE = { 2: [-1.6, -2.0], 4: [-2.2, -1.65], 3: [-3.2, -2.86, .14], 6: [-1.27, .78], 9: [-1.44, 1.49], 11: [-1.5, 2.21], 13: [-1.45, 3.17, .14], 5: [-3.41, .66], 7: [-3.57, 1.66], 10: [-3.58, 2.7], 12: [-3.44, 3.82, .14], 8: [-5.35, .95], 14: [-5.5, 2.2] }, ort = n => LUECKE[n] ? { welt: LUECKE[n] } : {}; // fuer den Blick ueber DUs Schulter: niemand steht hinter DUs Kopf
  // Teller: vor = 0 (vor dem Bauch) .. 1 (DU hingestreckt), Zahl oder Keyframes
  const teller = (n, vor) => ({ arms: { L: [.18, .93, 'relax'], R: [.12 + .22 * vor, .56 - .42 * vor, 'palm', 0, 'front', undefined, .35 + .65 * vor] }, hold: { R: { p: 'kuchenstueck', sorte: n % 7, y: -8, s: 1.1 + .65 * vor } } });
  const du = (k, o = {}) => k.actor('du14', { welt: 'bank', blick: 180, ruhig: true, emo: 'angry', arms: RUHIG, noblink: true, ...o });
  const petSitzt = (k, o = {}) => PT.sitzen(k, 'petersen', { welt: 'petersen_stuhl', blick: 90, kopf: -55, emo: 'neutral', noblink: true, ...o });

  // 1 "Am Donnerstag ist Strassenfest."
  Z(1, 'f1', k => { petSitzt(k, { kopf: 0 });
    [['zoellner', -10.5, 1.45, -80], ['kalle', -9.15, 1.5, -55], ['n4t', -8.0, 1.4, -100], ['mama', -6.75, 1.45, -60], ['papa', -5.6, 1.35, -130], ['n3t', -4.2, .7, -170], ['timo', -4.0, -1.0, 100]].forEach(([n, x, y, b], i) => A(k, n, [x, y], b, { emo: i % 2 ? 'tired' : 'smile', arms: i === 1 ? H.HALTEN() : RUHIG, hold: i === 1 ? { R: { p: 'kuchenstueck', sorte: 2, s: .95 } } : undefined })); k.sfx('chirp', .3, .3); }, { mood: 'kapelle' });
  // 2 "Vierzehn Nachbarn": alle freundlich, alle hundemuede
  Z([1, 'Vierzehn'], 'f4', k => { petSitzt(k); leute(k, n => ({ emo: n % 2 ? 'smile' : 'tired', noblink: false, zu: [2.8, 2], ...ort(n) })); }, { weg: [0, .45, 'lin'] });
  // 3 "vierzehn Kuchen"
  Z([1, 'vierzehn', 2], 'f2', () => {});
  // 4 "achtundzwanzig Augenringe": drei Gesichter
  Z([1, 'achtundzwanzig'], 'f5', k => { const b = { emo: 'tired', noblink: true, zu: [-.4, 1.2] }; A(k, 'n5t', [-3.9, .35], 0, { ...b }); A(k, 'n6t', [-3.1, -1.6], 0, { ...b });
    A(k, 'n4t', [-1.68, -.8], 0, { ...b, emo: [[0, 'tired'], [.7, 'smile']] }); A(k, 'kalle', [-2.3, -.32], 0, { ...b }); A(k, 'timo', [-2.72, .62], 0, { ...b, emo: [[0, 'tired'], [1, 'smile']] }); }, { weg: [0, .8, 'lin'] });
  // 5 "Du stellst dich auf eine Bank."
  Z(2, 'f9', k => { petSitzt(k); leute(k, { emo: 'tired' }, [2]); const auf = .8;
    k.actor('du14', { welt: [[0, .1, -1.75, 0], [auf, 0, -.32, 0, 'lin'], [auf + .42, 0, .5, .45, 'out']], blick: [[0, 95], [auf + .2, 95], [auf + .75, 180]], ruhig: true, emo: 'determined', legs: [[0, 'walk'], [auf, 'high'], [auf + .4, 'stand']], arms: [[0, 'walk'], [auf + .4, RUHIG]] }); k.sfx('thud', auf + .36, .45); }, { weg: [0, .1, 'lin'] });
  // 6 "Die Laternen haben Pullis an!"
  Z(3, 'f3', k => { du(k, { emo: 'angry', arms: [[0, RUHIG], [.12, { L: [.18, .93, 'relax'], R: [.95, .05, 'point', 0, 'front'] }]], look: [-.4, -.2] }); }, { weg: [.1, .5, 'lin'] });
  Z([3, 'Pullis'], 'f10', k => { A(k, 'timo', [-3.62, 3.42, .14], -52, { emo: 'awkward', noblink: true, look: [[0, 0, 0], [.35, .9, -.5]], arms: { R: [.18, .93, 'relax'], L: [.62, .3, 'palm', 0, 'front'] } }); }, { weg: 0 });
  // 7 "Auf dem Bordstein ist ein Strich": zwei Schuhe schieben sich darueber
  Z([3, 'Auf'], 'f11', k => { const t = k.w('Strich'); A(k, 'n2t', [[0, -2.75, 3.32, .14], [t + .15, -2.75, 3.32, .14], [t + .75, -2.42, 2.96, .14, 'io']], -75, { legs: [[0, 'stand'], [t + .15, 'walk'], [t + .75, 'stand']], freq: 1.4 }); k.sfx('squeak', t + .6, .18); }, { weg: 0 });
  // 8 "Ihr wischt die Strasse!": der Mopp verschwindet hinter dem Ruecken, oben schaut er heraus
  Z([3, 'Ihr'], 'f5', k => { const t = k.w('wischt'), q = k.kf([[0, 0], [t, 0], [t + .4, 1, 'io']]), mopp = () => k.prop('mopp', { welt: [-2.42 + .34 * (1 - q) - .16 * q, -.34 - .42 * (1 - q) - .1 * q], hoch: 1.98, rot: 180 + 6 * (1 - q), tiefe: q > .5 ? .1 : 0 });
    A(k, 'n5t', [-3.7, .75], 0, { zu: BANK, emo: 'tired' }); if (q > .4) mopp();
    A(k, 'n2t', [-2.38, -.3], 25, { emo: [[0, 'surprised'], [t + .35, 'awkward']], noblink: true, look: [[0, 0, 0], [t + .3, .7, -.4]], arms: [[0, { L: [.55, .35, 'grip', 0, 'front', undefined, .3], R: RUHIG.R }], [t, 'behind']] }); if (q <= .4) mopp(); k.sfx('swish', t, .4); }, { weg: [.6, .9, 'lin'] });
  // 9 "Was ist hier eigentlich los?"
  Z([3, 'Was'], 'f13', k => { du(k, { emo: [[0, 'angry'], [1.5, 'sad']], arms: [[0, RUHIG], [.05, 'shrug'], [1.6, RUHIG]] }); }, { weg: [0, .7, 'lin'] });
  // 10 "Vierzehn Leute halten dir einen Teller hin." Alle im selben Augenblick, dann Stille.
  Z(4, 'f4', k => { const t = k.w('Teller'), v = k.kf([[0, 0], [t - .12, 0], [t + .22, 1, 'out']]); PT.sitzen(k, 'petersen', { welt: 'petersen_stuhl', blick: 90, kopf: -55, noblink: true, emo: 'neutral' });
    leute(k, n => ({ emo: 'deadpan', noblink: true, ...teller(n, v), ...ort(n) })); du(k, { weich: 2.5, emo: 'angry' }); k.sfx('swish', t - .1, .45); k.sfx('plopp', t + .16, .35); }, { weg: .55, mood: 'keine' });
  // 11 "Ich will keinen Kuchen!"
  Z(5, 'f3', k => { const F = { L: [.62, .55, 'fist', 0, 'front'], R: [.62, .55, 'fist', 0, 'front'] }; du(k, { emo: 'angry', arms: [[0, RUHIG], [.1, F]], lean: [[0, 0], [.35, 7, 'out']] }); }, { weg: [.6, 1, 'lin'] });
  // 12 "Ich will, dass mir endlich mal einer die Wahrheit sagt!"
  Z([5, 'Ich', 2], 'f13', k => { const t = k.w('Wahrheit'); du(k, { emo: [[0, 'angry'], [t - .25, 'sad']], arms: [[0, { L: [.62, .55, 'fist', 0, 'front'], R: [.62, .55, 'fist', 0, 'front'] }], [t - .1, RUHIG]], lean: [[0, 4], [t, 4], [t + .9, 0]], pitch: [[0, 0], [t + .3, 0], [t + 1.2, .18]] }); }, { weg: [.4, 1, 'lin'] });
  // 13 "Keiner sagt was." Die Teller sinken.
  Z(6, 'f7', k => { const v = k.kf([[0, 1], [.25, 1], [1.25, 0, 'io']]); leute(k, n => ({ emo: 'worried', noblink: true, look: [0, .5], ...teller(n, v) })); du(k, { emo: 'sad' }); }, { weg: [.3, .6, 'lin'], mood: 'traurig' });
  // 14 "Frau Zoellner guckt auf ihre Schuhe."
  Z([6, 'Frau'], 'f5', k => { const t = k.w('guckt'); const b = { emo: 'worried', noblink: true, zu: BANK }; A(k, 'kalle', [-3.75, .2], 0, { ...b, look: [.6, .3] }); A(k, 'n1t', [-2.35, -2.1], 0, { ...b });
    A(k, 'zoellner', [-2.02, -.2], 0, { ...b, zu: [-.3, .3], ...teller(4, 0), look: [[0, 0, 0], [t, 0, 0], [t + .3, 0, 1]], pitch: [[0, 0], [t, 0], [t + .5, 1, 'io']] }); }, { weg: [0, .5, 'lin'] });
  // 15 "Mama guckt Papa an."
  Z([6, 'Mama'], 'f6', k => { const t = k.w('guckt'); A(k, 'n3t', 'halbkreis12', 0, { zu: BANK, emo: 'worried', noblink: true, look: [0, .6] }); A(k, 'timo', [-4.35, 1.2], 0, { zu: BANK, emo: 'worried', noblink: true });
    A(k, 'papa', 'halbkreis10', 0, { zu: BANK, emo: 'worried', noblink: true, look: [[0, 0, 0], [t + .7, 0, 0], [t + .85, -.7, 0], [t + 1.2, -.7, 0]] }); A(k, 'mama', 'halbkreis8', [[0, -28], [t, -28], [t + .55, 25, 'io']], { emo: 'worried', noblink: true, look: [[0, 0, 0], [t - .1, .8, 0]] }); }, { weg: [0, .6, 'lin'] });
  // 16 "Papa guckt in die Hecke, ob da vielleicht ein Dachs ist."
  Z([6, 'Papa', 2], 'f15', k => { const t = k.w('Hecke'), d = k.w('Dachs');
    A(k, 'n3t', [-2.55, 4.25, .14], [[0, -80], [d - .1, -80], [d + .45, 178, 'io']], { emo: 'neutral', noblink: true });
    A(k, 'papa', [-3.35, 3.55, .14], [[0, -40], [.25, -40], [t + .1, 118, 'io']], { emo: 'neutral', noblink: true, arms: [[0, RUHIG], [t + .2, 'hips']], lean: [[0, 0], [t + .3, 0], [t + .9, 9, 'io']], crouch: [[0, 0], [t + .3, 0], [t + .9, .22, 'io']] }); }, { weg: 0 });
  // 17 "Dann lasst mich halt in Ruhe." leise
  Z(7, 'f13', k => { du(k, { emo: 'sad', look: [[0, 0, 0], [.8, 0, .45]], pitch: [[0, .05], [1, .3]] }); }, { weg: 1 });
  // 18 "Alle." Totale: DU steigt herunter und geht weg
  Z([7, 'Alle'], 'f9', k => { petSitzt(k); leute(k, n => ({ emo: 'worried', noblink: true, ...teller(n, 0) }));
    k.actor('du14', { welt: [[0, 0, .5, .45], [.35, 0, .5, .45], [.75, .3, -.72, 0, 'in'], [2.6, 3.0, -1.15, 0, 'lin']], blick: [[0, 180], [.1, 180], [.6, 350, 'io']], ruhig: true, emo: 'sad', pitch: .3, legs: [[0, 'stand'], [.35, 'high'], [.75, 'walk']], arms: [[0, RUHIG], [.75, 'walk']] }); k.sfx('thud', .74, .35); }, { weg: [.45, .75, 'lin'] });
  // 19 "Ganz hinten steht Herr Petersen von seinem Stuhl auf."
  Z(8, 'f8', k => { const a = k.w('auf') - .5, zu = [-1, -.8];
    PT.sitzen(k, 'petersen', { welt: 'petersen_stuhl', blick: 90, kopf: [[0, -70], [a, -70], [a + .6, 0]], emo: 'neutral', noblink: true, legs: [[0, 'sit'], [a, 'stand']], arms: [[0, 'lap'], [a, RUHIG]], lean: [[0, 0], [a - .3, 0], [a, 9, 'io'], [a + .5, 0, 'io']] });
    A(k, 'n5t', 'mengelinks', [[0, 25], [.9, 25], [1.7, 160, 'io']], { weich: 5, emo: 'worried' }); A(k, 'kalle', 'mengerechts', [[0, 25], [1.1, 25], [1.9, 175, 'io']], { weich: 5, emo: 'worried' }); k.sfx('creak', a, .35); });
  // 20 "Er schiebt ihn ordentlich wieder an den Tisch."
  Z([8, 'Er'], 'f12', k => { const a = k.w('schiebt'), b = k.w('Tisch'), y = k.kf([[0, -.76], [a, -.76], [b + .1, -.36, 'io']]), g = { L: [.05, .3, 'grip', 0, 'front', undefined, .55], R: [.05, .3, 'grip', 0, 'front', undefined, .55] };
    PT.stuhl(k, { welt: [-11.45, y], blick: 90 }); A(k, 'petersen', [[0, -11.45, -1.3, 0], [a, -11.45, -1.3, 0], [b + .1, -11.45, -.9, 0, 'io']], 88, { emo: 'neutral', legs: [[0, 'stand'], [a, 'walk'], [b, 'stand']], freq: 1, arms: [[0, g], [b + .55, RUHIG]], pitch: .2, tiefe: -.05 }); k.sfx('creak', a + .1, .4); k.sfx('thud', b + .08, .25); }, { weg: [0, .7, 'lin'] });
  // 21 "Ist gut." Stehen lassen.
  Z(9, 'f14', k => { A(k, 'petersen', [-11.42, -1.28], 14, { emo: 'neutral', noblink: true, look: [[0, 0, 0], [1.15, 0, 0], [1.6, 0, .55]], pitch: [[0, 0], [1.1, 0], [1.9, .22, 'io']] }); }, { weg: [0, .5, 'lin'] });
};
