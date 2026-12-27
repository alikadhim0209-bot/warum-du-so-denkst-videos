// Kapitel 1 "hook": Haendedruck mit dem Torwart, null zu acht, Reihe zwoelf, Herr Brandt und Edda am Pfosten.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 1), KAST = require('../cast.js'), { Z, A, RE, LI, PL } = H, { kf, clamp, rnd } = T, TA = require('./_teil_a')(H, T);
  const RUHT = [.18, .93, 'relax'], TOR = PL.ST.TORWART.welt, BRP = PL.ST.BRANDT.welt, EDP = [1.35, 1.78, .4]; // Edda steht hinter der Bande etwas hoeher, sonst sieht man die Weste nicht
  // Pfosten rechts von ihm: angelehnt
  const LEHNT = { lean: 6, legs: 'stand' };
  const torwart = (k, o = {}, w = TOR, b = 200) => A(k, 'torwart', w, b, { grau: 1, emo: 'calm', ...o });
  const brandt = (k, o = {}) => A(k, 'brandt', BRP, -110, { emo: 'calm', arms: H.TASCHEN, talk: false, ...o });
  const AMHEFT = [.1, .5, 'grip', 0, 'front', undefined, .3];
  const edda = (k, { ort, ...o } = {}) => A(k, 'edda', ort || EDP, -100, { emo: 'neutral', arms: { [RE]: [.3, .74, 'grip', 0, 'front', undefined, .95], [LI]: AMHEFT }, sp: { heft: 1 }, ...o });
  const POM = { [RE]: [.12, .1, 'grip', 0, 'front', undefined, .7] };
  const du = (k, { ball, ...o } = {}) => { const r = H.sitz(k, 'du14s', PL.ST.DU, { leucht: 'torwart', emo: 'smile', arms: { ...POM, [LI]: RUHT }, hold: { [RE]: H.halt('du14s', 'e8_pommes', { y: -8 }) }, ...o }); if (ball) H.an(k, r, 'links', 'e8_ball', { dy: -24 }); return r; };
  const papa = (k, o = {}) => H.sitz(k, 'papaj', PL.ST.PAPA, { emo: 'calm', blick: -96, ...o });
  const sonne = k => k.screen(c => { c.globalCompositeOperation = 'soft-light'; H.schein(c, 0, 260, 1300, '#ffc04a', .95); }); // tiefe Sonne von links
  const voll = TA.tupfen; // Reihen 10 bis 14 sind in der Kulisse leer
  const FELD = { h: 1.84, top: '#2f56b0', sleeve: '#2f56b0', badge: undefined, pants: '#f2f6ff' };

  // ---------- Z1: die Regel in einem Bild ----------
  // DU und Torwart nah, Haende noch zusammen; Zeile 2 zeigt dieselbe Stelle aus dem Rasen
  // geschlossener Griff im Halbnahen (wie in 02 und 06): die Finger beider Haende liegen umeinander; links DU (leuchtet), rechts der graue Handschuh
  const griff = (k, [x, y], q, fa, fb, w) => k.draw(c => { const INK = '#2a1468', { shape, rr, line } = T, F = (p, b, f) => { line(c, p, b + 9, INK); line(c, p, b, f); }; c.save(); c.translate(x, y); c.rotate(w); c.scale(q, q); shape(c, rr(-50, -26, 72, 54, 21), fa, { lw: 9, shW: 12 }); shape(c, rr(-6, -28, 56, 58, 22), fb, { lw: 9, shW: 8 }); for (const [v, l] of [[-14, 28], [0, 32], [14, 29], [26, 20]]) F([[12, v], [12 - l, v]], 10, fb); line(c, [[15, -14], [20, 24]], 15, fb); F([[-24, -28], [6, -33]], 13, fa); c.restore(); });
  // davor: 1 = vor dem Sprung (weisser Handschuh, kein Leuchten); hub: Schuetteln der Haende
  const beide = (k, d, t = {}, { davor, hub = 0 } = {}) => { const arm = (yh, vor) => ({ [LI]: RUHT, [RE]: [-.1, yh + hub, 'fist', 0, 'front', undefined, vor] });
    const a = A(k, 'torwart', [1.42, -1.4], 180, { grau: davor ? 0 : 1, emo: 'smile', ...t, arms: arm(.5, .84) }), b = A(k, 'du14s', [.42, -1.4], 0, { ...d, arms: arm(.22, .84) }), x = [(a.rechts[0] + b.rechts[0]) / 2, (a.rechts[1] + b.rechts[1]) / 2];
    griff(k, x, (a.ppm + b.ppm) / 800 * 1.3, KAST.du14.skin, davor ? '#f4f6ff' : H.GRAU, Math.atan2(a.rechts[1] - b.rechts[1], Math.max(60, a.rechts[0] - b.rechts[0])) * .4); if (!davor) H.glimm(k, { ...b, rechts: [x[0] - 24 * b.ppm / 400, x[1]] }, 'torwart'); };
  // Bild 1: beide Gesichter mitten im Haendedruck; bei t der feste Druck
  Z(1, 'ST.pfosten', k => { const t = k.w('einem') - .35, x = k.wt; k.sfx('pop', t, .3);
    beide(k, { emo: 'smile', look: [.35, -.35] }, { emo: 'smile', look: [.35, .4], pitch: .12 }, { davor: 1, hub: x < t ? .07 * Math.sin(x * 9 + 1) : .11 * Math.sin((x - t) * 26) }); }, { mood: 'spannung', weg: [0, .3, 'lin'], cam: [[0, 1000, 520, 1.18], [1.9, 1000, 520, 1.26, 'lin']] });
  // kurzer Einschub: der Funke springt; Toene auf derselben Filmzeit wie vorher
  H.bild([1, 'einem'], k => { const t = k.w('einem') - .35; k.cam([[0, 960, 540, 1.1], [k.d, 960, 540, 1.18, 'lin']]); k.sfx('magic', t + .35, .28); k.sfx('plopp', t + .8, .2);
    H.druck(k, { links: 'du', rechts: 'torwart', geber: 'rechts', talent: 'torwart', t, ton: 0, bleibt: 1, schuettel: [[0, 3], [.4, 4, 'lin'], [9, 4]], grund: 'stadion' }); }, { mood: 'spannung' });
  Z([1, 'jedes'], 'ST.pfosten', k => { const a = k.w('leihen') - .06; k.sfx('applause', a, .3); beide(k, { emo: [[0, 'smile'], [.35, 'surprised']], look: [[.1, .35, -.3], [.4, .2, .9]], pitch: [[.1, 0], [.4, .15]] }); }, { weg: [0, .5, 'lin'], cam: [[0, 980, 540, 1.05], [2.3, 980, 540, 1.12, 'lin']] });

  // ---------- Z2 ----------
  Z(2, 'ST.e8a_ball', k => { voll(k); beide(k, { emo: [[0, 'smile'], [.7, 'joy']] }); }, { weg: [.2, .9, 'lin'], cam: [1000, 540, 1.12] });
  Z([2, 'Torwart'], 'ST.pfosten', k => { torwart(k, { arms: { [RE]: [-.05, .16, 'open', 0, 'front', undefined, .62], [LI]: RUHT }, look: [-.4, .5], pitch: .3, emo: [[0, 'neutral'], [1, 'calm']], tilt: [[.9, 0], [1.4, 7]] }, TOR, -135); }, { cam: [800, 540, 1.18] });
  Z([2, 'Jetzt'], 'ST.tot', k => { voll(k); torwart(k); H.tafel(k, '0:7', k.w('null'), { alt: '0:6' }); k.sfx('aww', k.w('sieben') + .2, .3); }, { weg: [.3, .7, 'lin'], cam: [1120, 460, 1.18] });

  // ---------- Z3: der naechste Ball ----------
  const ROLL = { a: [-1.4, -4.6], b: [-3.0, 1.5] };
  const kicker = (k, t) => A(k, 'mit9s', [[0, 2.3, -6.0], [t - .1, 1.25, -5.0, 'lin'], [t + .2, 1.1, -4.85, 'lin'], [t + 1.1, 3.6, -5.0, 'in']], [[0, 140], [t + .2, 130], [t + .55, 10]], { sp: FELD, talk: false, legs: [[0, 'run'], [t - .2, 'high'], [t + .3, 'run']], arms: [[0, 'run'], [t + .5, 'cheer']], emo: [[0, 'determined'], [t + .4, 'joy']] });
  const ballweg = (y0, y1) => { const x = y => H.lerp(.5, -1.15, (y + 4.75) / 4.5); return [[x(y0), y0], [x(y1), y1]]; }; // gerade Bahn vom Schuss bis neben den Pfosten
  const wart = [-2.4, -.35, 0];
  Z(3, 'ST.tor', k => { voll(k); const t = Math.max(.6, k.w('Ball')); edda(k); brandt(k); torwart(k, { arms: 'down' }, wart, -95); k.sfx('kick', t, .5);
{ const [p, q] = ballweg(-4.75, -3.3); k.prop('e8_ball', { welt: [[0, ...p], [t, ...p], [t + 1.2, ...q, 'out']], hoch: .11, w: [[t, 0], [t + 1.2, -9, 'out']] }); } kicker(k, t); });
  Z([3, 'Der', 2], 'ST.e8a_ball', k => { voll(k); const d = k.d; edda(k); brandt(k); torwart(k, { legs: [[0, 'stand'], [.3, 'walk'], [Math.min(1.9, d - .5), 'stand']], arms: 'down', emo: 'calm' }, [[.3, ...wart], [Math.min(1.9, d - .5), ...TOR, 'lin']], [[0, -95], [.3, -5], [Math.min(1.9, d - .5), -5], [d - .05, -110]]);
{ const [p, q] = ballweg(-3.4, -1.9); k.prop('e8_ball', { welt: [[0, ...p], [d, ...q, 'lin']], hoch: .11, w: [[0, 0], [d, -5]] }); } }, { weg: [.1, .9, 'lin'] });
  Z([3, 'zeigt'], 'ST.pfosten', k => { const [p, q] = ballweg(-1.25, -.2), d = k.d; edda(k); torwart(k, { ...LEHNT, arms: [[0, 'down'], [.15, { [RE]: [-.05, .3, 'palm', 0, 'front', undefined, .97], [LI]: RUHT }]], emo: 'smile', tilt: [[.4, 0], [.9, 6]], look: [[0, 0, .3], [d, .2, .8]], pitch: [[0, .1], [d, .45]], noblink: true }, TOR, 205); brandt(k);
    k.prop('e8_ball', { welt: [[0, ...p], [d, ...q, 'lin']], hoch: .11, w: [[0, 0], [d, -9]] }); }, { weg: [.2, .7, 'lin'], cam: [860, 580, 1.1] });

  // ---------- Z4: null zu acht ----------
  Z([3, 'reingeht'], 'ST.e8a_netz', k => { voll(k); const a = k.w('Null'), b = Math.max(.8, a + .1); edda(k); torwart(k, { ...LEHNT, look: [.3, .8], pitch: [[0, .3], [a, .3], [a + .22, 1], [a + .5, .3]], emo: 'smile', noblink: true }, TOR, 195);
    brandt(k); k.prop('e8_ball', { welt: [[0, -1.0, -.5], [b, -1.75, 1.25, 'out']], hoch: .11, w: [[0, 0], [b, -9, 'out']] }); k.sfx('swish', .7, .25); H.einblend(k, '0:8', { t0: a, at: [1065, 800] }); }, { off: .45, mood: 'pause', weg: [.1, .9, 'lin'] });

  // ---------- Z5: Reihe zwoelf ----------
  const reihe = (k, d, p, o = {}) => TA.fans(k, { reihen: [11, 12, 13, 14], von: 0, bis: 14, vorn: [{ welt: PL.ST.DU.welt, fn: () => du(k, d) }, { welt: PL.ST.PAPA.welt, fn: () => papa(k, p) }, ...(o.dazu || [])], ...o });
  Z(5, 'ST.reihe', k => { reihe(k, { look: [[0, .2, 0], [1, -.2, 0]] }, { look: [-.3, 0] }); }, { mood: 'froehlich', scharf: [4, 4] });
  const iss = (t, u = .55) => ({ [RE]: [[0, POM[RE]]], ...POM, [LI]: RUHT });
  Z([5, 'Reihe'], 'ST.reihen', k => { const f = { art: 'eine' }; reihe(k, { hold: { [RE]: H.halt('du14s', 'e8_pommes', { y: -8 }), [LI]: H.halt('du14s', 'e8_pommes', f) }, arms: [[0, { ...POM, [LI]: [.1, .4, 'grip', 0, 'front', undefined, .6] }], [.12, { ...POM, [LI]: [-.3, -.2, 'grip', 0, 'front', undefined, .5] }]], talk: .2 + .2 * Math.sin(k.t * 14), look: [.3, .1] }, {}); k.sfx('munch', .3, .35); }, { scharf: [3, 5] });
  Z([5, 'neben'], 'ST.reihe', k => { reihe(k, { look: [.3, 0], talk: .12 + .12 * Math.sin(k.t * 12) }, { pitch: [[.3, 0], [.5, .35], [.75, 0], [1, .3], [1.25, 0]], emo: 'proud' }); }, { weg: [.7, 1, 'lin'], scharf: [4, 4], cam: [1000, 540, 1.12] });

  // ---------- Z6 und Z7: links gefangen ----------
  // Ball in der erhobenen linken Hand, Finger davor
  const gefangen = (k, r) => { H.an(k, r, 'links', 'e8_ball', { dy: -34 }); k.draw(c => { const m = r.ppm / 400, [x, y] = r.links; for (let q = 0; q < 4; q++) T.shape(c, T.rr(x + (-32 + q * 16) * m, y - (q === 0 || q === 3 ? 30 : 42) * m, 15 * m, 42 * m, 7.5 * m), '#e9b48a', { lw: Math.max(3, 5 * m), shW: 4 * m }); }); };
  // ab dem Sonnenuntergang liegen Ball und Pommes auf dem freien Sitz zwischen DU und Papa
  const sachen = { welt: [3.12, 14.05, 6.04], fn: k => { k.prop('e8_pommes', { welt: [2.98, 14.08, 6.04], hoch: .57, schatten: 0 }); k.prop('e8_ball', { welt: [3.26, 14.06, 6.04], hoch: .57, schatten: 0 }); } };
  const ganz = (k, d, p, o = {}) => TA.fans(k, { vorn: [{ welt: PL.ST.DU.welt, fn: () => du(k, d) }, { welt: PL.ST.PAPA.welt, fn: () => papa(k, p) }, ...(o.dazu || [])], ...o });
  Z(6, 'ST.e8a_rang', k => { ganz(k, {}, {}); const q = k.p3(2.35, 13.9, 7.5), u = clamp((k.t - .1) / (k.d - .1)); k.sfx('kick', 0, .4); k.sfx('whoosh', .3, .3);
    H.voll(k, 'e8_ball', { x: H.lerp(260, q.x, u), y: H.lerp(1180, q.y, u) - Math.sin(u * Math.PI) * 620 * (1 - u * .35), s: H.lerp(2.6, q.ppm / 400, Math.sqrt(u)), w: k.t * 9 }); });
  Z([6, 'Du'], 'ST.reihen', k => { const t = Math.max(.42, k.w('fängst') + .1), hoch = { ...POM, [LI]: [.82, -.56, 'open', 0, 'front'] }; let r; // Arm ist oben, bevor der Ball kommt
    TA.fans(k, { reihen: [11, 12, 13, 14], bis: 14, vorn: [{ welt: PL.ST.DU.welt, fn: () => { r = du(k, { arms: [[-.5, { ...POM, [LI]: RUHT }], [-.12, hoch]], look: [-.3, .5], pitch: .15, emo: 'smile', noblink: true, squash: [[t, 0], [t + .06, .06], [t + .25, 0]] }); if (k.t >= t) gefangen(k, r); } }, { welt: PL.ST.PAPA.welt, fn: () => papa(k, {}) }] });
    const u = clamp((k.t - t + .34) / .34), h = r.links, m = r.ppm / 400; if (k.t < t) H.voll(k, 'e8_ball', { x: H.lerp(360, h[0], u), y: H.lerp(1240, h[1] - 34 * m, u) - Math.sin(u * Math.PI) * 330, s: H.lerp(4.2, m, u), w: k.t * 11 }); k.sfx('punch', t, .3); }, { scharf: [3, 5] });
  const BALL = v => ({ ...POM, [LI]: [.82, -.56, 'open', 0, 'front'] });
  Z(7, 'ST.e8a_rang', k => { const t = Math.max(.5, k.w('um') - .05), z = PL.ST.DU.welt; k.sfx('whoosh', t, .4);
    let r; ganz(k, { emo: 'worried', arms: BALL() }, {}, { vorn: [{ welt: PL.ST.DU.welt, fn: () => { r = du(k, { emo: 'worried', arms: BALL() }); gefangen(k, r); } }, { welt: PL.ST.PAPA.welt, fn: () => papa(k, {}) }], je: (n, p, s) => ({ kopf: [[t, (rnd(s) - .5) * 30], [t + .16, TA.zuKopf(p, -90, z)]], blick: -90, look: [0, 0], ...(k.wt >= t ? { emo: s % 3 ? 'surprised' : 'curious', arms: H.SCHOSS, talk: 0, lean: 0, tilt: 0, noblink: true } : {}) }) }); }, { weg: [.3, .7, 'lin'], cam: [1040, 520, 1.12] });

  // ---------- Z8 und Z9 ----------
  Z(8, 'ST.reihen', k => { const t = k.w('Autogramm'); let r; TA.fans(k, { reihen: [11, 12, 13, 14], bis: 14, je: (n, p) => ({ blick: -90, kopf: TA.zuKopf(p, -90, PL.ST.DU.welt), emo: 'curious', arms: H.SCHOSS, talk: 0, lean: 0, tilt: 0, look: [0, 0] }),
    vorn: [{ welt: PL.ST.DU.welt, fn: () => { r = du(k, { emo: [[0, 'awkward'], [t, 'worried']], arms: [[0, BALL()], [.55, { ...POM, [LI]: [.42, .35, 'grip', 0, 'front', undefined, .4] }]], squash: [[.2, 0], [1, .08]], look: [[0, .5, -.2], [.7, -.5, .1]] }); gefangen(k, r); } }, { welt: PL.ST.PAPA.welt, fn: () => papa(k, {}) }] }); }, { scharf: [3, 5] });
  Z(9, 'ST.reihe', k => { const t = k.w('Fall') + .1; reihe(k, { emo: [[0, 'awkward'], [t + .3, 'deadpan']], look: [[t, .2, .1], [t + .2, .8, .2]], arms: { [RE]: [-.95, .34, 'grip', 0, 'front', undefined, .3], [LI]: [-.55, .92, 'grip', 0, 'front', undefined, .45] }, noblink: true, ball: 1 }, { tiefe: -.06, ...H.ZUHOER(k, { seite: 1 }), arms: [[0, H.SCHOSS], [Math.max(.4, t - .35), { L: [.9, .3, 'grip', 0, 'front'], R: H.SCHOSS.R }], [t + .35, { L: [-.3, -.02, 'grip', 0, 'front', undefined, .5], R: H.SCHOSS.R }]], lean: [[Math.max(.2, t - .6), 0], [t - .1, -19], [t + .1, -19], [t + .5, 0]], ...(k.wt > t ? { hold: { L: H.halt('papaj', 'e8_pommes', { art: 'eine' }) } } : {}), noblink: true }, { je: (n, p) => ({ blick: -90, kopf: TA.zuKopf(p, -90, PL.ST.DU.welt), emo: 'curious', arms: H.SCHOSS, talk: 0, lean: 0, tilt: 0, look: [0, 0] }) }); k.sfx('munch', t + .5, .2); }, { weg: .5, scharf: [4, 4] });

  // ---------- Z10: Frist ----------
  Z(10, 'ST.tot', k => { voll(k); k.draw(c => { H.schein(c, 420, 90, 700, '#ffb84a', .8); H.schein(c, 420, 90, 110, '#fffbe6', 1); }); edda(k); brandt(k); torwart(k); H.tafel(k, '79:00', .22, { alt: '0:8' }); }, { off: -.3, mood: 'neugierig', cam: [1120, 460, 1.15], weg: [.2, .9, 'lin'], tint: '#fff0dc' });
  Z([10, 'Sein'], 'ST.pfosten', k => { edda(k, { look: [-.6, 0] }); torwart(k, { ...LEHNT, arms: [[0, 'down'], [.3, { [RE]: [.78 + .2 * Math.sin(k.t * 9), -.42 + .08 * Math.cos(k.t * 18), 'open', 0, 'front'], [LI]: RUHT }]], emo: 'smile', look: [[0, 0, -.2], [k.d, -.6, -.4]], pitch: -.15 }, TOR, -118); brandt(k, { emo: 'calm', look: [-.5, 0] }); }, { tint: '#fff0dc' });
  const LEER = { hold: {} }, SITZ = { dazu: [sachen] };
  Z([10, 'Sonnenuntergang'], 'ST.reihen', k => { reihe(k, { ...LEER, emo: [[0, 'curious'], [.6, 'worried']], arms: [[0, { [RE]: [.1, .6, 'relax', 0, 'front', undefined, .5], [LI]: RUHT }], [.4, { [RE]: [-.05, .24, 'open', 0, 'front', undefined, .6], [LI]: RUHT }], [1.0, { [RE]: [.3, .75, 'relax', 0, 'back'], [LI]: RUHT }]], look: [[0, -.8, -.4], [.45, -.8, -.4], [.65, -.4, .8]], pitch: [[.45, -.1], [.7, .3]] }, {}, SITZ); sonne(k); }, { scharf: [3, 5], tint: '#fff0dc' });
  Z([10, 'In'], 'ST.e8a_rang', k => { ganz(k, { ...LEER, arms: H.SCHOSS }, {}, SITZ); }, { weg: [.5, .9, 'lin'], tint: '#fff0dc' });

  // ---------- Z11 bis 13: Pfosten ----------
  Z(11, 'ST.weg', k => { voll(k); edda(k, { ort: [1.85, 1.78, .4] }); [['kind1s', 2.75], ['mit2s', 3.65], ['mit6s', 4.55]].forEach(([n, x], i) => A(k, n, [x, .75], -100, { talk: false, emo: i === 1 ? [[0, 'doest'], [.5, 'gaehnt'], [1.5, 'doest']] : 'neutral', arms: i === 1 ? 'down' : 'back', phase: i })); brandt(k); torwart(k, LEHNT); }, { weg: [.2, .9, 'lin'], tint: '#fff0dc' });
  Z([11, 'Am'], 'ST.brandt', k => { edda(k); torwart(k, LEHNT); brandt(k, { look: [[0, .4, 0], [1.2, -.3, 0]], emo: [[0, 'neutral'], [1.4, 'calm']] }); }, { tint: '#fff0dc' });
  H.bild([11, 'Sonst'], k => { H.voll(k, 'e8_gedanke', { art: 'brandt', auf: [[0, .2], [.3, 1, 'back']], rot: [[.3, -1], [k.d, 1.5]] }); k.sfx('whistle', .15, .3); k.sfx('rumble', .3, .25); });
  Z(12, 'ST.brandt', k => { edda(k); torwart(k, LEHNT); brandt(k, { talk: undefined, emo: 'smile', tilt: [[0, 0], [.6, -6]], arms: [[0, 'down'], [.2, { [RE]: [.5 + .1 * [.62, .98].reduce((q, z) => q + Math.sin(clamp((k.t - z + .13) / .26) * Math.PI), 0) * -1, .06, 'grip', 0, 'front', undefined, .3], [LI]: RUHT }]], noblink: true }); }, { weg: .8, cam: [930, 520, 1.12], tint: '#fff0dc' });
  // Finger ueber der Oberkante der Bande (die Haende selbst verschwinden dahinter)
  const greift = (k, h) => { let x = 1.2; for (let i = 0; i < 6; i++) { const q = k.p3(x, 1.2, .9); x += (h[0] - q.x) / q.ppm; } const q = k.p3(x, 1.2, .9), m = q.ppm; k.draw(c => { T.shape(c, T.rr(q.x - .105 * m, q.y - .085 * m, .2 * m, .1 * m, .045 * m), '#7a4a2e', { lw: Math.max(3, .009 * m), shW: 3 }); for (let i = 0; i < 4; i++) T.shape(c, T.rr(q.x + (i - 2) * .046 * m, q.y - .035 * m, .043 * m, (i < 2 ? .12 - .015 * i : .035) * m, .021 * m), '#7a4a2e', { lw: Math.max(3, .009 * m), shW: 3 }); }); };
  Z(13, 'ST.bande', k => { const r = edda(k, { emo: 'neutral', sp: { heft: 1 }, arms: { [RE]: [.3, .84, 'grip', 0, 'front', undefined, .9], [LI]: AMHEFT }, look: [[0, -.4, .1], [1.6, 0, 0]] }); greift(k, r.rechts); }, { tint: '#fff0dc' });
  Z([13, 'Sie'], 'ST.pfosten', k => { edda(k, { noblink: true, look: [.2, 0] }); torwart(k, LEHNT); brandt(k); const u = clamp((k.t - .5) / .45); k.sfx('whoosh', .5, .4); H.voll(k, 'e8_ball', { x: H.lerp(2050, 1540, u), y: H.lerp(960, 300, u), s: H.lerp(2.2, .5, u), w: k.t * 12, alpha: u > 0 && u < 1 ? 1 : 0 }); }, { tint: '#fff0dc' });
  // eigene Hand statt der gemeinsamen: groesser, in der Mitte, drei Finger eingeklappt, zwei liegen auf der Bande
  T.P.reg('e8a_zweifinger', c => { const W = H.E8.WER.edda, h = '#7a4a2e', lw = 13; H.E8.aermel(c, 30, -330, -84, 700, 250, W, {});
    H.E8.finger(c, -112, -60, 92, 236, 86, h, { nagel: W.nagel, fu: [.42, .5] }); H.E8.finger(c, -14, -56, 88, 262, 90, h, { nagel: W.nagel, fu: [.42, .5] }); // zwei gestreckt ueber die Kante
    T.shape(c, T.smooth([[-150, -70], [-166, -190], [-110, -300], [20, -350], [150, -300], [206, -180], [200, -70], [120, -20], [-60, -16]]), h, { lw, shW: 46, hi: false });
    for (const [x, y, w] of [[66, -52, 78], [140, -64, 74]]) { T.shape(c, T.rr(x - w / 2, y - 40, w, 84, 36), h, { lw, shW: 20 }); T.line(c, [[x - 20, y - 6], [x + 20, y - 6]], 6, 'rgba(70,20,50,.34)'); } // eingeklappt
    H.E8.finger(c, 176, -170, 150, 150, 80, h, { fu: [.5] }); for (const x of [-108, -14]) { c.beginPath(); c.arc(x, -78, 30, 3.5, 5.9); c.lineWidth = 7; c.strokeStyle = 'rgba(70,20,50,.34)'; c.stroke(); } });
  H.bild([13, 'Mit'], k => { H.voll(k, 'e8_haende', { wer: 'edda', kante: 'bande', n: 0, zaehler: 2, zx: 560 }); H.voll(k, 'e8a_zweifinger', { x: 830, y: 590, s: 1.05 }); k.sfx('tick', k.w('zwei'), .25); k.cam([[0, 900, 540, 1.04], [k.d, 880, 545, 1.12, 'lin']]); }, { tint: '#fff0dc' });
};
