// Folge 4, Kapitel "petersen": Leuchtturmwaerter, zwei Stuehle, nasse Ente, Koffer.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, HALTEN, BEIDE } = H, ST = require('./_stuhl')(S, T), PS = [1.24, .2], DS = [-.54, .2];
  const PE = (k, o = {}) => A(k, 'petersen', PS, 180, { legs: 'sit', seat: H.sitz(1.76, 'old'), arms: 'lap', tiefe: -.05, ...o }), DU = (k, o = {}) => { ST.haengeBeine(k, { wer: 'du4', x: DS[0], y: DS[1], kante: -.455, schwung: .012 }); return A(k, 'du4', DS, 0, { sp: { shoes: 'none' }, legs: 'sit', seat: H.duSitz(4), dangle: true, arms: 'lap', tiefe: -.24, ...o }); };
  // Tassen: stehen in JEDEM Kuechenbild an denselben Weltpunkten. Die Ente ist frisch gespuelt: von Anfang an leer, ohne Dampf, nass. Nur der Anker ist voll und dampft.
  const TASSEN = { anker: [.6, .08], ente: [.16, .08] }, { P, shape, line, ell, poly, col, INK } = T;
  P.reg('e4b_tasse2', (c, o, t) => { if (o.kappe) { c.beginPath(); c.rect(-200, -400, 400, 400 - o.kappe); c.clip(); } // Ursprung = Boden; wie 'tasse' aus _h.js, Henkelloch offen; o.nass Tropfen an der Wand + Pfuetze, o.dampf
    const en = o.art === 'ente', f = en ? '#8fd0ee' : '#f4efe2', st = (w, q) => { c.beginPath(); c.ellipse(25, -26, 13, 13.5, 0, -1.75, 1.75); c.lineCap = 'butt'; c.lineWidth = w; c.strokeStyle = col(q); c.stroke(); };
    if (o.nass && !o.kappe) { c.save(); c.fillStyle = 'rgba(150,205,235,.5)'; c.beginPath(); c.ellipse(3, 0, 38, 6.5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(30, 4, 15, 3.4, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(36, 3.6, 4.2, .9, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(28.5, 4.6, 1.5, .6, 0, 0, 7); c.fill(); c.restore(); }
    st(14, INK); st(7.5, f);
    shape(c, q => { q.moveTo(-26, -52); q.lineTo(26, -52); q.lineTo(23, -4); q.quadraticCurveTo(0, 5, -23, -4); q.closePath(); }, f, { lw: 7, shW: 12 }); shape(c, ell(0, -52, 26, 7), o.leer ? '#d8e4ea' : '#6b3b22', { lw: 6, sh: false });
    if (o.leer) { c.save(); c.beginPath(); c.ellipse(0, -52, 23, 5, 0, 0, 7); c.clip(); c.fillStyle = 'rgba(70,110,140,.35)'; c.fillRect(-26, -60, 52, 7.5); c.restore(); }
    if (en) { shape(c, ell(-2, -20, 13, 9), '#ffd23e', { lw: 4, sh: false }); shape(c, ell(8, -30, 7, 7), '#ffd23e', { lw: 4, sh: false }); shape(c, poly([[14, -31], [22, -28], [14, -26]]), '#ff8a1f', { lw: 3, sh: false }); }
    else { line(c, [[0, -38], [0, -13]], 6, '#2c4a7a'); line(c, [[-7, -32], [7, -32]], 5, '#2c4a7a'); c.beginPath(); c.arc(0, -22, 11, .3, 2.84); c.strokeStyle = col('#2c4a7a'); c.lineWidth = 5; c.stroke(); }
    if (o.nass) { const tr = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, -4.6); c.bezierCurveTo(1.4, -2, 2.7, -.6, 2.7, 1.1); c.arc(0, 1.1, 2.7, 0, Math.PI); c.bezierCurveTo(-2.7, -.6, -1.4, -2, 0, -4.6); c.fillStyle = 'rgba(232,248,255,.95)'; c.fill(); c.lineWidth = .7; c.strokeStyle = 'rgba(50,95,150,.75)'; c.stroke(); c.beginPath(); c.ellipse(-.9, .9, .7, 1.1, .4, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.restore(); };
      [[-20, -17, .85], [9, -7, .8], [-8, -42, .75], [20, -14, .9], [17, -40, .7]].forEach(q => tr(...q)); const u = (t + (o.t0 || 0)) / 2.6 % 1, y = -43 + 37 * Math.pow(Math.min(1, u * 1.25), 1.7); // einer laeuft herunter
      c.save(); c.globalAlpha *= Math.min(1, (1 - u) * 6); c.strokeStyle = 'rgba(232,248,255,.6)'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-17.5 + (y + 43) * .03, -45); c.lineTo(-17.5 + (y + 43) * .04, y); c.stroke(); tr(-17.5 + (y + 43) * .04, y, 1.15); c.restore(); }
    if (o.dampf) for (let i = 0; i < 3; i++) { const p = (t * .32 + i / 3) % 1, x = (i - 1) * 11, y0 = -53 - p * 24, l = 7 + 19 * Math.min(1, p * 2.2); c.save(); c.globalAlpha *= Math.sin(p * Math.PI) * .8; c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j <= 10; j++) { const v = j / 10, y = y0 - l * v; c.lineTo(x + Math.sin(y * .13 + t * 1.6 + i * 2) * 3.4 * Math.min(1, (-52 - y) / 14), y); } c.stroke(); c.restore(); } });
  const TA = (k, o = {}) => { const b = { s: .95, schatten: .5, tiefe: -.02 }; k.prop('e4b_tasse2', { welt: [...TASSEN.anker, .755], art: 'anker', dampf: 1, ...b, ...o.anker }); k.prop('e4b_tasse2', { welt: [...TASSEN.ente, .755], art: 'ente', nass: 1, leer: 1, ...b, ...o.ente }); };
  ST.Z(1, 'dv1', k => { k.mood('ruhig'); A(k, 'petersen', [0, -.45, .48], -90, { emo: 'neutral', arms: { L: [.2, .92, 'relax'], R: [.5, -.35, 'grip', 0, 'front'] } }); A(k, 'du4', [.1, -5.5], 90); }, { weg: [0, .5, 'lin'] });
  ST.Z([1, 'vierzig'], 'dv2', k => { A(k, 'petersen', [0, -.5, .48], -70, { emo: 'deadpan', arms: 'behind', look: [[0, .5, -.3], [2, .5, -.3]] }); k.sfx('wind', .1, .3); k.sfx('creak', 1.2, .15); }, { weg: [0, .6, 'lin'] });
  ST.Z([1, 'Meer'], 'dv3', k => { k.text('Meer: 400 km', { at: [1560, 80], size: 76, t0: .35, color: '#dff3ff', style: 'pop' }); A(k, 'petersen', [0, -.55, .48], [[0, -100]], { emo: 'neutral', arms: 'salute', look: [-.8, 0] }); }, { weg: [.2, .8, 'lin'] });
  ST.Z([1, 'Abend'], 'dv4', k => {}, { weg: [0, .5, 'lin'] });                                                                                       // Lampe aus ...
  ST.Z([1, 'seiner'], 'bv4', k => { H.schein(k, 0, -.42, 2.74, 1.0, .22); k.sfx('tick', 0, .6); }, { weg: [.5, 1, 'lin'] });             // ... und an: gleiche Kamera, harter Schnitt = Schalter
  Z(2, 'p.av2', k => { A(k, 'petersen', [.76, -.5, .48], 215, { emo: 'neutral', look: [-.3, .7] }); A(k, 'du4', [-.31, -1.0, .48], 40, { emo: 'curious', look: [.2, -.9], arms: { L: [.3, .5, 'relax'], R: [1.2, -.75, 'point', 0, 'front'] } }); }, { weg: [.3, .8, 'lin'] });
  Z(3, 'p.av3', k => { A(k, 'petersen', [-.1, -.6, .48], -72, { emo: 'deadpan', noblink: true, look: [.3, .4] }); }, { weg: .5 });
  Z(4, 'p.av2', k => { A(k, 'petersen', [.76, -.5, .48], 215, { emo: 'deadpan', look: [-.3, .7] }); A(k, 'du4', [-.31, -1.0, .48], [[0, 40], [.35, 40], [.8, -60]], { emo: 'confused', look: [0, -.2], arms: [[0, { L: [.3, .5, 'relax'], R: [.3, .5, 'relax'] }], [.8, 'shrug']] }); }, { weg: .8 });
  Z(5, 'p.av3', k => { A(k, 'petersen', [-.1, -.6, .48], [[0, -72]], { emo: [[0, 'neutral'], [1.2, 'smile']], noblink: true, look: [[0, .3, .4], [.8, .3, .4], [1.0, -.7, 0]] }); }, { weg: [.5, .8, 'lin'] });
  ST.Z(6, 'uk1', k => { PE(k); A(k, 'du4', [[0, -1.55, -.35], [2.2, -1.25, -.15, 'lin']], 25, { legs: [[0, 'walk'], [2.2, 'stand']], emo: 'curious' }); TA(k); }, { weg: [0, .8, 'lin'] });
  ST.Z([6, 'anderen'], 'ufuss', k => { TA(k, { anker: { kappe: 13, schatten: 0 }, ente: { kappe: 13, schatten: 0 } }); ST.fussSchiebt(k, { t0: k.w('schiebt') + .35 }); });
  Z([6, 'Das'], 'p.tk2', k => { PE(k, { emo: 'deadpan', look: [[0, 0, .2], [1.2, 0, .2]], tilt: [[0, 0], [.8, 0], [1.1, 6, 'io'], [1.6, 2, 'io']] }); TA(k); }, { weg: [0, .6, 'lin'] });
  Z([6, 'Setz'], 'p.tk1', k => { PE(k); DU(k, { emo: 'happy' }); TA(k); k.sfx('thud', .1, .3); }, { weg: .9 });
  ST.Z(7, 'utas', k => { TA(k); }, { weg: [0, 1, 'lin'] });
  ST.Z([7, 'Die'], 'uente', k => { k.schaerfe(.8, 6); TA(k, { anker: { weich: 5 }, ente: { weich: 0, t0: 1.4 } }); k.sfx('drip', .9, .45); }, { weg: [0, 1, 'lin'] });
  Z(8, 'p.tk2', k => { DU(k, { emo: 'curious', look: [.3, -.2] }); PE(k, { emo: 'neutral' }); TA(k); }, { weg: [.2, .6, 'lin'] });
  Z(9, 'p.tk2', k => { PE(k, { emo: 'deadpan', noblink: true }); TA(k); }, { weg: .9 });
  Z(10, 'p.tk3', k => { DU(k, { emo: 'surprised' }); TA(k); }, { weg: .5 });
  Z(11, 'p.tk2', k => { PE(k, { emo: 'smile', noblink: true, arms: { L: [.1, .7, 'relax', 0, 'front'], R: [.05, .1, 'palm', 0, 'front', undefined, 1.0] }, hold: { R: { p: 'kuchenstueck', sorte: 3, y: -8 } } }); TA(k); k.sfx('pop', .05, .4); }, { weg: .9, off: -.05 });
  ST.Z(12, 'ukof', k => { k.sfx('creak', .2, .2); }, { weg: [0, 1, 'lin'] });
  ST.Z([12, 'mit'], 'ustaub', k => {}, { weg: [0, 1, 'lin'] });
  Z([12, 'drauf'], 'p.tk3', k => { TA(k); DU(k, { emo: 'curious', look: [[0, .9, -.1], [1.4, .9, -.1]], blick: 10, arms: { R: [.1, .6, 'relax', 0, 'front'], L: [.0, .1, 'palm', 0, 'front', undefined, 1.0] }, hold: { L: { p: 'kuchenstueck', sorte: 3, y: -8, s: .8 } } }); }, { weg: [.4, .9, 'lin'], off: .5 });
  Z([12, 'auch'], 'p.tk1', k => { PE(k, { emo: 'neutral' }); TA(k); DU(k, { emo: [[0, 'neutral'], [.6, 'tired']], arms: 'lap' }); [0, 1, 2].forEach(i => k.prop('kuchenstueck', { welt: [[-.1, .38, .8][i], [-.02, -.04, .0][i], .76], sorte: i + 1, s: .8, schatten: .4 })); }, { weg: [.2, .7, 'lin'] });
  Z([12, 'aber'], 'p.tk3', k => { TA(k); DU(k, { emo: 'tired', blick: -20, noblink: true, arms: 'lap', look: [[0, 0, 0], [1.2, 0, 0]] }); k.prop('kuchenstueck', { welt: [-.1, -.02, .76], sorte: 2, schatten: .4 }); k.sfx('munch', .2, .3); }, { weg: .9 });
};
