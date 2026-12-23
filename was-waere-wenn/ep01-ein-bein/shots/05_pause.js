// Kapitel 5 – Die Pause kommt manchmal von allein: Auto, Topf, und Opa schnauft
module.exports = (S, { P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, rnd, drawChar }) => {
  // ---------- eigene Requisiten ----------
  const FAHRER = require('../cast.js').autofahrer;
  const amSteuer = o => (c, t) => { c.save(); c.translate(-2, 20); c.scale(.62, .62); drawChar(c, { ...FAHRER, hat: undefined }, { emo: o.emo || 'shocked', yaw: .45, look: [.6, .1], arms: { L: [.2, .5, 'fist'], R: [-.2, .4, 'fist', 0, 'front'] }, noidle: true, noblink: true, legs: 'stand', dy: 0 }, t); c.restore(); };
  const fahrerBueste = (c, t) => { c.save(); c.translate(6, 0); c.scale(.62, .62); c.translate(0, 410); drawChar(c, FAHRER, { emo: 'shocked', yaw: .45, look: [.6, .2], arms: 'down', noidle: true, noblink: true }, t); c.restore(); };
  const auto = (k, o) => k.prop('car', { s: 1.8, color: '#e8453c', driver: fahrerBueste, shadow: 330, ...o });
  // Autotuer gross (Nahaufnahme): Fensterloch, Ursprung = Fenstermitte unten
  P.reg('pause_tuer', (c, o) => { const f = q => { q.moveTo(-900, 560); q.lineTo(-900, -40); q.quadraticCurveTo(-560, -70, -430, -110); q.lineTo(-300, -470); q.quadraticCurveTo(-280, -520, -210, -524); q.lineTo(240, -524); q.quadraticCurveTo(310, -520, 350, -450); q.lineTo(560, -90); q.quadraticCurveTo(860, -60, 1010, 20); q.quadraticCurveTo(1090, 90, 1070, 560); q.closePath(); }, loch = q => { q.moveTo(-330, -60); q.lineTo(-235, -430); q.quadraticCurveTo(-225, -462, -190, -462); q.lineTo(205, -462); q.quadraticCurveTo(245, -460, 268, -420); q.lineTo(440, -60); q.closePath(); };
    c.save(); c.beginPath(); c.rect(-2000, -2000, 4000, 4000); loch(c); c.clip('evenodd'); shape(c, f, '#e8453c', { shW: 60 }); c.restore(); c.beginPath(); loch(c); c.strokeStyle = col(INK); c.lineWidth = 24; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = col('#c9cede'); c.lineWidth = 8; c.stroke();
    line(c, [[-390, -50], [-370, 560]], 9); line(c, [[470, -50], [470, 560]], 9); shape(c, rr(-300, 60, 130, 34, 16), '#dfe4ee', { shW: 10 }); shape(c, smooth([[500, -150], [590, -170], [610, -90], [560, -50], [500, -70]]), '#c93a32', { shW: 14 }); });
  P.reg('pause_lenkrad', c => { c.beginPath(); c.ellipse(0, 0, 50, 120, .25, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 40; c.stroke(); c.strokeStyle = col('#3b3f55'); c.lineWidth = 22; c.stroke(); });
  P.reg('pause_nudeln', (c, o, t) => { const n = o.n || 9, k = o.k === undefined ? 1 : o.k; for (let i = 0; i < n; i++) { const a = -2.75 + i * .2 + rnd(i) * .2, r = (90 + rnd(i + 4) * 150) * k, x = Math.cos(a) * r * 1.25, y = Math.sin(a) * r * .75, w = 34 + rnd(i + 8) * 26, q = [[x - w, y + 14], [x - w * .3, y - 22 - rnd(i) * 14], [x + w * .3, y + 18], [x + w, y - 10]]; const p = z => { z.moveTo(...q[0]); z.bezierCurveTo(...q[1], ...q[2], ...q[3]); }; c.lineCap = 'round'; c.beginPath(); p(c); c.strokeStyle = col(INK); c.lineWidth = 27; c.stroke(); c.beginPath(); p(c); c.strokeStyle = col('#ffe08a'); c.lineWidth = 15; c.stroke(); } for (let i = 0; i < 7; i++) { const a = -2.9 + i * .42, r = (150 + rnd(i + 30) * 120) * k; shape(c, ell(Math.cos(a) * r, Math.sin(a) * r * .8, 10 + rnd(i) * 7), '#bfe9ff', { lw: 6, sh: false }); } });
  P.reg('pause_topf', (c, o, t) => { P.draw(c, 'pot', {}, t); shape(c, ell(0, -96, 86, 22), '#8f2f28', { lw: 9, sh: false }); for (let i = 0; i < 4; i++) { const x = -48 + i * 30; line(c, [[x, -94], [x - 8, -118 - (i % 2) * 14], [x + 12, -104]], 19); line(c, [[x, -94], [x - 8, -118 - (i % 2) * 14], [x + 12, -104]], 9, '#ffe08a'); } });
  P.reg('pause_teller', (c, o) => { shape(c, ell(0, 0, 78, 20), '#ffffff', { lw: 8, shW: 10 }); shape(c, smooth([[-52, -4], [-40, -34], [0, -46], [40, -34], [52, -4], [0, 6]]), '#ffe08a', { lw: 8, shW: 12 }); for (const x of [-26, -4, 18]) line(c, [[x - 12, -10], [x, -28], [x + 16, -12]], 5, '#d99a2e'); shape(c, ell(4, -42, 19, 13), '#e8453c', { lw: 6, sh: false }); });
  P.reg('pause_kelle', c => { line(c, [[0, 50], [0, -70]], 20); line(c, [[0, 50], [0, -70]], 9, '#b98046'); shape(c, ell(0, -88, 24, 30), '#b98046', { lw: 7, shW: 10 }); });
  P.reg('pause_tuch', c => shape(c, smooth([[-46, -34], [6, -44], [50, -26], [40, 14], [54, 44], [4, 36], [-44, 46], [-34, 4]]), '#bfe3f2', { shW: 14 }));
  const pausezeichen = (c, h, k = 1, f = '#ffffff') => { for (const d of [-1, 1]) shape(c, rr(d * h * .27 - h * .14, -h / 2 * k, h * .28, h * k, h * .06), f, { lw: h * .06 + 3, shW: h * .06 }); };
  const HUCH = { L: [.85, -.25, 'open'], R: [.85, -.25, 'open'], wob: .05, wf: 9 }, STOPP = { L: [.8, -.12, 'open', 0, 'front'], R: [.35, -.2, 'open', 0, 'front'] };
  const FENSTER = [1690, 130]; // Opas Fenster in strasse_b: von dort kommt der blaue Kreis

  // 1 Keks in der Luft: die Welt bleibt von allein stehen, DU bedient sich
  S(1, 'kueche_b', { blur: 3 }, k => {
    const f = k.w('bleibt') + .1, g = k.w('stehen') - .18; k.trans('dissolve', .35); k.mood('neugierig'); k.freeze([[f, 99]], { from: [1700, -60] });
    k.cam([[0, 960, 600, 1.12], [f, 960, 590, 1.18], [g, 960, 590, 1.24], [k.d, 960, 600, 1.34]]);
    k.prop('clock', { at: [480, 375, 760], s: 1.15, h: 12, m: 20 });
    for (let i = 0; i * .5 < f; i++) k.sfx(i % 2 ? 'tock' : 'tick', i * .5 + .05, .6);
    k.actor('du6', { at: [1010, 1230, 780], yaw: [[0, 0], [g - .1, .1], [g + .3, 0]], emo: [[0, 'joy'], [.55, 'surprised'], [f + .75, 'curious'], [f + 1.15, 'deadpan'], [g + .3, 'happy']], look: [[0, .3, -.3], [.6, .55, -1], [f + .75, .55, -1], [f + .95, .55, -1], [f + 1.15, 0, 0], [g - .1, 0, 0], [g, .6, -.8], [g + .3, 0, 0]], pitch: [[0, 0], [.6, -.35], [f + 1, -.35], [f + 1.2, 0]], lean: [[0, 0], [.5, -5], [.65, 6, 'back'], [1, 0]],
      arms: [[0, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.7, .45, 'palm', 0, 'front'] }], [.55, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.72, -.35, 'open', 0, 'front'] }], [1, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.7, .45, 'palm', 0, 'front'] }], [g - .12, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.66, -.62, 'grip', 0, 'front'] }], [g + .22, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.3, .1, 'grip', 0, 'front'] }]], hold: [[0, null], [g, { R: { p: 'cookie', s: 1.5, y: -30 } }]] });
    if (k.t < g) k.prop('cookie', { at: [1350, 760, 780], s: 1.5, dx: k.wkf([[0, 0], [.55, 0], [f + .3, 20, 'lin']]), dy: k.wkf([[0, 60], [.45, 90], [.62, 0, 'in'], [f, -440, 'out']]), rot: k.wkf([[0, 0], [.6, 0], [f, 500, 'lin']]) });
    k.sfx('whoosh2', .55, .5); k.sfx('pop', g, .7); k.sfx('munch', g + .32, .7);
  });
  // 2 DU ist sechs, mit Ball
  S(2, 'strasse_a', k => {
    const z = k.w('sechs') - .1; k.mood('froehlich'); k.cam([[0, 700, 830, 1.72], [k.d, 720, 820, 1.86]]);
    const y = Math.abs(Math.sin((k.t + .1) * 4.6)); k.prop('ball', { at: 'gehweg', dx: 418, dy: -34 - y * 125, s: 1.15, rot: k.t * 160, shadow: 0 }); k.fx('dust', { x: 844, y: 985, t0: .58, s: .5 });
    k.actor('du6', { at: 'gehweg', dx: 250, s: 1.12, yaw: .35, emo: [[0, 'joy'], [z, 'proud']], arms: [[0, { L: [.5, .4, 'open'], R: [.9, .25, 'open', 0, 'front'], wobR: 0, wob: .16, wf: 9 }]], look: [.8, .3], dy: 0 });
    k.text('6 JAHRE ALT', { at: [1540, 200], size: 104, t0: z, color: '#ffd23e', rot: 3 }); k.sfx('pop', z); for (const t of [.58, 1.26]) k.sfx('boing', t, .4);
  });
  // 3 Ball rollt auf die Strasse, DU hinterher
  S([2, 'Dein'], 'strasse_a', k => {
    const b = k.w('Ball') - .1, r = k.w('rennst') - .12; k.cam([[0, 760, 760, 1.38], [b + .3, 820, 740, 1.38], [r, 900, 760, 1.42], [k.d, 1090, 750, 1.8]]);
    const ball = k.kf([[0, 0], [b, 0], [b + 2.3, 1, 'out']]), bx = 850 + 330 * ball, by = 972 - 106 * ball, pp = 297 - 95 * ball;
    const spieler = () => k.actor('du6', { at: [[0, [676, 986, 297]], [r, [676, 986, 297]], [r + 1.5, [1040, 880, 205], 'lin']], s: 1.12, yaw: [[0, .4], [r, .7]], legs: [[0, 'stand'], [b - .1, 'high'], [b + .15, 'stand'], [r, 'run']], freq: 3.2, emo: [[0, 'joy'], [b + .35, 'shocked'], [r + .1, 'determined']], arms: [[0, 'balance'], [b + .3, HUCH], [r, 'run']], lean: [[0, 0], [b - .12, -14], [b + .06, 12, 'back'], [b + .4, 0], [r - .18, -8], [r + .1, 13]], look: [.9, .1] });
    const rolle = () => k.prop('ball', { at: [bx, by, pp], dy: -46 * 1.15 * pp / 400 - k.kf([[0, 0], [b, 0], [b + .22, 80, 'out'], [b + .44, 0, 'in'], [b + .58, 24, 'out'], [b + .72, 0, 'in']]), s: 1.15, rot: ball * 1150, shadow: 46 });
    if (by < 940) { rolle(); spieler(); } else { spieler(); rolle(); }
    k.sfx('punch', b, .6); k.sfx('boing', b + .44, .5); k.sfx('swish', r, .6); for (let i = 0; i < 7; i++) k.sfx('hop', r + .1 + i * .2, .35); k.fx('dust', { x: 690, y: 985, t0: r, s: .7 });
  });
  // 4 Auto von links ... und steht. Der Kreis kommt von oben rechts, nicht von DU
  const DUX = 'mitte>rechts@.64', AUTO = 587;
  S([2, 'Von'], 'strasse_b', k => {
    const l = k.w('links'), a = k.w('kommt'), F = k.w('bleibt') + .02; k.freeze([[F, 99]], { from: FENSTER }); k.mood('spannung');
    k.cam([[0, 1330, 650, 1.55], [l + .15, 1320, 650, 1.6], [a + .2, 1060, 600, 1.2], [F, 1000, 600, 1.22], [F + .5, 970, 590, 1.12], [k.d, 985, 600, 1.2]]);
    k.prop('ball', { at: 'rechts', dx: -10, dy: -42, s: 1.2, rot: 40, shadow: 46 });
    auto(k, { at: [[0, [-560, 905, 337]], [a, [-560, 905, 337]], [F, [AUTO, 905, 337], 'lin']], wheel: k.wkf([[a, 0], [F, 14, 'lin']]), dip: k.wkf([[F - .5, 0], [F, 1]]) });
    if (k.wt > a + .3) for (const [x, y] of [[-330, -330], [-420, -210], [-440, -90]]) k.fx('whoosh', { free: false, x: AUTO - 90 + x + (k.wt - F) * 850, y: 905 + y, len: 130, n: 1 });
    if (k.wt > F - .45) for (const dx of [-155, 157]) k.fx('dust', { free: false, x: AUTO + dx * 1.2 - 40, y: 905, t0: F - .3, s: .9 });
    k.actor('du6', { at: DUX, s: 1.06, yaw: [[0, .5], [l - .05, .5], [l + .15, -.6]], legs: [[0, 'crouch'], [l, 'stand']], lean: [[0, 14], [l, 14], [l + .2, 0], [a + .5, 0], [F, 10], [F + .8, 10], [F + 1.2, 0]], emo: [[0, 'happy'], [l + .1, 'curious'], [a + .25, 'shocked'], [F - .35, 'strain'], [F + .75, 'scared'], [F + 1.15, 'confused']], arms: [[0, 'reach'], [l, 'down'], [a + .25, HUCH], [F - .35, STOPP], [F + 1.1, { L: [.6, .3, 'open', 0, 'front'], R: [.3, .8, 'relax'] }]], look: [[0, .6, .6], [l, .6, .6], [l + .15, -1, 0]] });
    k.sfx('engine', a, .8); k.sfx('horn', a + .35, .9); k.sfx('skid', F - .5, .8); k.shake(F - .02, .3, 14);
  });
  const szeneB = (k, o = {}) => { k.freeze(true); auto(k, { at: [AUTO, 905, 337], wheel: 14, dip: 1 }); if (o.ball !== 0) k.prop('ball', { at: 'rechts', dx: -10, dy: -42, s: 1.2, rot: 40, shadow: 46 }); };
  // 5 ein Meter
  S([3, 'Einen'], 'strasse_b', k => {
    szeneB(k); const m = k.w('Meter') - .1; k.cam([[0, 1130, 720, 1.6], [k.d, 1140, 720, 1.72]]);
    k.actor('du6', { at: DUX, s: 1.06, yaw: -.5, lean: [[0, 0], [.3, -13, 'back'], [k.w('dir'), -13], [k.w('dir') + .25, 4]], emo: [[0, 'confused'], [k.w('dir'), 'surprised']], look: [-.9, .5], arms: [[0, { L: [.4, .7, 'open'], R: [.3, .8, 'relax'] }], [m, { L: [.95, .3, 'open', 0, 'front'], R: [.4, .7, 'open'] }]] });
    k.draw(c => { const u = k.kf([[m - .1, 0], [m + .2, 1, 'back']]); if (u <= 0) return; const x0 = 985, x1 = 985 + 300 * u, y = 942; line(c, [[x0, y], [x1, y]], 22); line(c, [[x0, y], [x1, y]], 10, '#ffd23e'); for (const x of [x0, x1]) { line(c, [[x, y - 24], [x, y + 24]], 22); line(c, [[x, y - 24], [x, y + 24]], 10, '#ffd23e'); } }, true);
    k.fx('mark', { free: true, at: [1135, 910], ch: '1 m', t0: m + .1, size: 92, rot: -3 }); k.sfx('swish', m - .1, .5); k.sfx('ding', m + .1, .6);
  });
  // 6 einfach so: klopf klopf
  S([3, 'Einfach'], 'strasse_b', k => {
    szeneB(k); const a = k.w('so') - .05; k.cam([[0, 960, 660, 1.5], [k.d, 950, 655, 1.62]]);
    const q = Math.max(0, Math.sin((k.t - a) * 15)) * (k.t > a && k.t < a + .85 ? 1 : 0);
    const r = k.actor('du6', { at: [[0, [1330, 925, 345]], [a - .1, [1165, 925, 345], 'out']], s: 1.06, yaw: -.6, legs: [[0, 'walk'], [a - .12, 'stand']], freq: 2.6, emo: [[0, 'curious'], [a + .75, 'confused']], look: [-.8, .1], arms: [[0, 'walk'], [a - .14, { L: [.8 + q * .24, -.02 - q * .06, 'fist', 0, 'front'], R: [.3, .8, 'relax'] }]], lean: [[a - .1, 0], [a, -7]] });
    for (const t of [.1, .52]) { k.sfx('metal', a + t, .5); k.fx('impact', { free: true, x: r.handL[0] - 26, y: r.handL[1], t0: a + t, dur: .22, s: .36, color: '#ffffff' }); }
  });
  // 7 der Vogel auch (ganz hinten am Fenster: eine blaue Silhouette)
  S([3, 'Der'], 'strasse_a', k => {
    k.freeze(true); k.cam([[0, 1010, 570, 1.3], [k.d, 1040, 555, 1.4]]);
    const c = k.ctx; c.save(); c.beginPath(); c.rect(1283, 246, 130, 80); c.clip(); k.actor('opasteht', { at: [1338, 412, 105], free: false, shadow: false, alpha: .25, yaw: -.3, look: [-.4, .5], emo: 'neutral', legs: 'amputee', arms: { L: [.5, -.12, 'open', 0, 'front'], R: [.3, .9, 'relax'] } }); c.restore();
    auto(k, { at: [545, 880, 205], wheel: 14, dip: 1 });
    k.actor('du6', { at: [1070, 880, 205], s: 1.1, yaw: -.2, pitch: -.4, emo: [[0, 'curious'], [.45, 'surprised']], look: [-.35, -1], arms: [[0, 'down'], [.4, { L: [.95, -.42, 'point'], R: [.24, .95, 'relax'] }]] });
    k.prop('pigeon', { at: [930, 440, 520], fly: 1, seed: 1, rot: -8 }); k.prop('ball', { at: [1200, 868, 200], dy: -20, s: 1.2, shadow: 46 });
    k.sfx('ding', .4, .4);
  });
  // 8 DU guckt runter
  S(4, 'strasse_b', { blur: 5 }, k => {
    k.freeze(true); const r = k.w('runter') - .1; k.cam([[0, 960, 620, 1.18], [r, 960, 620, 1.22], [k.d, 960, 660, 1.36]]);
    k.actor('du6', { at: [960, 1190, 760], yaw: 0, emo: [[0, 'confused'], [r + .25, 'curious']], look: [[0, 0, 0], [r, 0, 0], [r + .18, 0, 1]], pitch: [[0, 0], [r, -.1], [r + .22, .75]], lean: [[0, 0], [r + .25, 0]], tilt: [[0, 5], [r, 5], [r + .2, 0]], arms: [[0, HUCH], [r + .1, 'hips']] });
    k.sfx('swish', r, .4);
  });
  // 9 zwei Schuhe, beide am Boden
  S([4, 'Zwei'], 'strasse_b', { blur: 4 }, k => {
    k.freeze(true); const b = k.w('Füße') - .08, e = k.w('Boden'); k.cam([[0, 960, 790, 1.62], [k.d, 960, 800, 1.76]]);
    k.actor('du6', { at: [960, 895, 1500], yaw: 0, arms: HUCH, squash: [[0, 0], [e, 0], [e + .08, .06], [e + .25, 0]], emo: 'curious', look: [0, 1], pitch: .5 });
    const zahl = (x, ch, t0) => k.fx('mark', { free: true, at: [x, 930], ch, t0, size: 170, rot: x < 960 ? -8 : 8, color: '#ffd23e' }); zahl(700, '1', .05); zahl(1220, '2', b); k.sfx('pop', .05, .8); k.sfx('pop', b, .8); k.sfx('thud', e, .5);
  });
  // 10 DU war das nicht
  S([4, 'Du', 2], 'strasse_b', { blur: 5 }, k => {
    k.freeze(true); const n = k.w('nicht'); k.cam([[0, 960, 560, 1.3], [k.d, 960, 555, 1.42]]);
    k.actor('du6', { at: [960, 1190, 760], yaw: [[0, 0], [.12, -.35], [.3, .35], [.48, -.35], [.64, 0]], emo: [[0, 'surprised'], [n, 'confused']], arms: [[0, { L: [.75, -.35, 'open'], R: [.75, -.35, 'open'] }], [n, 'shrug']], look: [0, 0] });
    k.sfx('swish', .1, .3); k.sfx('swish', .32, .3);
  });
  // 11 Ball holen
  S(5, 'strasse_b', k => {
    const g = k.w('Ball') - .05; szeneB(k, { ball: 0 }); k.cam([[0, 1420, 700, 1.5], [k.d, 1400, 680, 1.6]]);
    if (k.t < g) k.prop('ball', { at: 'rechts', dx: -10, dy: -42, s: 1.2, rot: 40, shadow: 46, free: true });
    k.actor('du6', { at: [[0, [1300, 905, 337]], [g - .15, [1470, 905, 337], 'out']], s: 1.06, yaw: [[0, .6], [g + .1, .6], [g + .35, 0]], legs: [[0, 'walk'], [g - .3, 'crouch'], [g + .12, 'stand']], freq: 2.6, lean: [[0, 4], [g - .1, 16], [g + .3, 0, 'back']], emo: [[0, 'curious'], [g + .1, 'happy']], look: [[0, .6, .6], [g + .2, 0, 0]], arms: [[0, 'walk'], [g - .3, { L: [.1, .8, 'open', 0, 'front'], R: [.7, .6, 'open', 0, 'front'] }], [g + .1, { L: [.0, .3, 'open', 0, 'front'], R: [.0, .5, 'open', 0, 'front'] }]], hold: [[0, null], [g, { R: { p: 'ball', s: 1.2, x: -34, y: 6 } }]] });
    k.sfx('pop', g, .6);
  });
  // 12 zurueck auf den Gehweg, winken
  const unterm = { L: [.3, .85, 'relax'], R: [.3, .5, 'open', 0, 'front'] };
  S([5, 'gehst'], 'strasse_a', k => {
    k.freeze(true); const w = k.w('winkst') - .1; k.cam([[0, 900, 740, 1.4], [w - .1, 830, 780, 1.5], [w + .4, 780, 760, 1.5], [k.d, 780, 755, 1.56]]);
    auto(k, { at: [545, 880, 205], wheel: 14, dip: 1 }); k.prop('pigeon', { at: [930, 440, 520], fly: 1, seed: 1, rot: -8 });
    k.actor('du6', { at: [[0, [1150, 890, 212]], [w - .12, [960, 988, 297], 'lin']], s: 1.14, yaw: [[0, -.4], [w, -.4], [w + .15, -.6]], legs: [[0, 'walk'], [w - .14, 'stand']], freq: 2.6, emo: [[0, 'happy'], [w, 'smile'], [w + .1, 'happy']], look: [[0, 0, 0], [w, -.9, -.1]], arms: [[0, { L: [.2, .85, 'relax'], R: [.12, .55, 'open', 0, 'front'] }], [w, { L: [.84, -.55 + (k.t > w + .1 ? Math.sin(k.t * 15) * .16 : 0), 'open'], R: [.12, .55, 'open', 0, 'front'] }]], hold: { R: { p: 'ball', s: 1.2, x: -10, y: 4, under: true } } });
    for (let i = 0; i < 5; i++) k.sfx('hop', .15 + i * .28, .25); k.sfx('swish', w + .15, .4); k.sfx('swish', w + .5, .4);
  });
  // 13 der Fahrer winkt nicht zurueck
  S(6, 'strasse_b', { blur: 5 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.06], [k.d, 930, 520, 1.2]]);
    k.draw(c => { c.translate(790, 760); c.scale(1.12, 1.12); c.fillStyle = col('#4a3a63'); c.beginPath(); poly([[-330, -58], [-228, -462], [246, -462], [440, -58]])(c); c.fill(); c.clip(); shape(c, rr(-330, -330, 220, 420, 60), '#8a6a5a', { shW: 30 }); });
    k.actor('autofahrer', { at: [760, 1330, 610], shadow: false, yaw: .4, lean: 6, emo: 'shocked', arms: { L: [.1, .55, 'fist', 0, 'front'], R: [.62, .2, 'fist', 0, 'front'] } });
    k.prop('pause_lenkrad', { at: [1010, 690, 400] }); k.prop('pause_tuer', { at: [790, 760, 400], s: 1.12 });
    k.actor('du6', { at: [1480, 1210, 700], yaw: -.6, emo: [[0, 'joy'], [k.w('nicht'), 'happy'], [k.w('zurück') + .1, 'confused']], look: [-.8, -.1], lean: [[0, 0], [.5, -6]], arms: [[0, { L: [.85 + Math.sin(k.t * 14) * .16, -.5, 'open', 0, 'front'], R: [.12, .55, 'open', 0, 'front'] }], [k.w('zurück') + .15, { L: [.8, -.2, 'relax', 0, 'front'], R: [.12, .55, 'open', 0, 'front'] }]], hold: { R: { p: 'ball', s: 1.2, x: -10, y: 4 } } });
    for (const t of [.1, .5, .9]) k.sfx('swish', t, .35);
  });
  // 14 "Unhoeflich." – und hinten geht es weiter
  S([6, 'Unhöflich'], 'strasse_a', { blur: 4 }, k => {
    const u = k.we('Unhöflich') + .16; k.freeze([[-9, u]]); k.cam([[0, 960, 520, 1.3], [k.d, 960, 520, 1.36]]);
    auto(k, { at: [[0, [330, 890, 300]], [.06, [380, 890, 300], 'lin'], [.42, [2700, 890, 300], 'in']], wheel: k.wkf([[0, 14], [.45, 40, 'lin']]) });
    k.actor('du6', { at: [960, 1210, 780], yaw: 0, emo: 'deadpan', noblink: 1, look: [0, 0], lean: [[0, 0], [u + .16, 0], [u + .3, 5], [u + .5, 0]], arms: { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.12, .55, 'open', 0, 'front'] }, hold: { R: { p: 'ball', s: 1.2, x: -10, y: 4 } } });
    k.sfx('engine', u + .02, .8); k.sfx('whoosh', u + .16, .8);
  });

  // ---------- Kueche ----------
  // 15 der Topf kippt
  S(7, 'kueche_a', k => {
    const a = k.w('kippt') - .1; k.mood('gemuetlich'); k.trans('whip', .25); k.cam([[0, 640, 610, 1.45], [a, 640, 610, 1.52], [k.d, 610, 600, 1.72]]);
    const r = k.kf([[0, 0], [a, 0], [a + .2, -14, 'out'], [a + .45, -7], [a + .8, -30, 'in'], [a + 1.05, -48]]);
    k.prop('pot', { at: 'herdplatte', dx: k.kf([[0, -6], [a, -6], [a + .2, -34, 'out'], [a + 1, -70]]), dy: 4, s: 1.35, rot: r, noodles: 1 });
    if (k.t < a + .3) k.prop('steam', { at: 'herdplatte', dy: -120, s: 1.1 });
    k.actor('mama', { at: 'herd', dx: 262, dy: 40, s: .98, yaw: [[0, -.45], [.35, -.45], [a - .1, .4], [a + .4, .4], [a + .55, -.5]], emo: [[0, 'happy'], [a + .52, 'shocked']], lean: [[0, 0], [a - .12, 4], [a, -6, 'back'], [a + .5, 0], [a + .8, -12]], arms: [[0, { L: [.8, .22, 'grip', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] }], [a - .22, { L: [.35, .5, 'grip', 0, 'front'], R: [.6, -.1, 'open'] }], [a - .02, { L: [.8, .28, 'grip', 0, 'front'], R: [.6, -.1, 'open'] }], [a + .55, { L: [.95, .05, 'open', 0, 'front'], R: [.6, -.35, 'open'] }]], hold: [[0, { L: { p: 'pause_kelle', rot: 150, y: 20 } }], [a + .55, null]] });
    k.sfx('bubbles', 0, .5); k.sfx('metal', a, .8); k.sfx('creak', a + .5, .6); k.fx('impact', { x: 560, y: 530, t0: a, s: .5, dur: .25 });
  });
  const kippt = (k, u, o = {}) => { // Nahaufnahme: Topf faellt vom Herd, u = 0..1
    k.actor('mama', { at: [1310, 1330, 600], free: false, yaw: -.5, emo: 'shocked', lean: -14 - u * 6, look: [-.9, .4], arms: { L: [1.02, .12, 'open', 0, 'front'], R: [.55, -.25, 'open', 0, 'front'] } });
    k.prop('pause_nudeln', { at: [640 - u * 210, 575 + u * u * 130, 500], k: .25 + u * 1.05, rot: -20 }); k.prop('pause_topf', { at: 'herdplatte', dx: -90 - u * 190, dy: 10 + u * u * 150, s: 1.25, rot: -42 - u * 62 });
  };
  S([7, 'mit'], 'kueche_b', k => {
    k.cam([[0, 860, 560, 1.12], [k.d, 830, 590, 1.24]]); kippt(k, k.kf([[0, 0], [k.d, .92, 'in']]));
    k.sfx('whoosh2', .2, .6); k.sfx('bubbles', .4, .7); k.sfx('metal', .05, .5);
  });
  // 17 DU hoert sie Luft holen
  S([7, 'Du'], 'kinderzimmer_a', k => {
    const L = k.w('Luft') - .05, F = L + .85; k.freeze([[F, 99]], { from: [1100, 700] }); k.cam([[0, 860, 700, 1.4], [L, 880, 700, 1.45], [k.d, 900, 690, 1.55]]);
    const r = k.actor('du6', { at: 'mitte', dx: -170, dy: -20, s: 1.12, legs: 'sitfloor', yaw: [[0, -.1], [L, -.1], [L + .15, .55]], emo: [[0, 'happy'], [L + .1, 'surprised'], [F + .3, 'curious']], look: [[0, 0, .6], [L, 0, .6], [L + .12, .9, -.3]], tilt: [[L, 0], [L + .15, 9, 'back']], arms: [[0, { L: [.1, .6, 'open', 0, 'front'], R: [.1, .6, 'open', 0, 'front'], wob: .12, wf: 8 }], [L + .1, { L: [.4, .8, 'relax'], R: [.84, -.62, 'open', 0, 'front'] }]] });
    k.prop('box', { at: 'mitte', dx: -330, dy: 30, w: 70, hh: 64, color: '#e8453c', tape: false }); k.prop('box', { at: 'mitte', dx: -330, dy: -34, w: 64, hh: 60, color: '#4db4ff', tape: false }); k.prop('box', { at: 'mitte', dx: -255, dy: 44, w: 66, hh: 62, color: '#ffd23e', tape: false });
    k.bubble('HHHH...', { at: [1240, 500], to: [1105, 610], size: 74, t0: L + .02, t1: F + .12, rot: 3 });
    k.sfx('gasp', L, 1); k.sfx('tock', .1, .3); k.sfx('tock', .4, .3);
  });
  // 18 ... dann nichts
  S([7, 'Dann'], 'kueche_b', k => { k.freeze(true); k.mood('pause'); k.cam([[0, 800, 590, 1.2], [k.d, 780, 600, 1.27]]); kippt(k, .92); });
  // 19 DU laeuft durch den Flur
  S(8, 'flur_a', k => {
    k.freeze(true); k.cam([[0, 860, 700, 1.32], [k.d, 1090, 690, 1.4]]); const e = k.d + .1;
    k.actor('du6', { at: [[0, [420, 1010, 405]], [e, [1300, 1000, 398], 'lin']], yaw: .7, legs: 'run', freq: 3.4, lean: 12, emo: 'worried', arms: 'run', look: [.9, 0], s: 1.08 });
    for (let i = 0; i < 6; i++) k.sfx('hop', .08 + i * .2, .35);
  });
  // 20 es geht schon weiter: Mama greift ins Leere
  S([8, 'geht'], 'kueche_a', k => {
    const u = k.w('weiter') - .15; k.freeze([[-9, u]]); k.cam([[0, 960, 640, 1.16], [u, 930, 640, 1.2], [k.d, 780, 640, 1.42]]);
    k.prop('pot', { at: 'herdplatte', dy: 4, s: 1.35, lid: 1 });
    k.actor('du6', { at: [[0, 'tuer'], [.5, [1300, 905, 325], 'lin'], [u + .2, [1130, 960, 360], 'out']], s: 1.08, yaw: -.6, legs: [[0, 'run'], [u + .15, 'stand']], freq: 3.2, emo: [[0, 'worried'], [u + .1, 'surprised']], arms: [[0, 'run'], [u + .15, 'down']], lean: [[0, -8], [u + .1, -8], [u + .3, 6], [u + .5, 0]], look: [-.8, 0] });
    k.actor('mama', { at: 'herd', dx: 285, dy: 60, free: false, s: 1.0, yaw: [[0, -.5], [.55, -.5], [.75, .1]], emo: [[0, 'shocked'], [.3, 'strain'], [.55, 'confused']], lean: [[0, -16], [.15, -24, 'out'], [.45, 6], [.7, 0]], arms: [[0, { L: [1, .15, 'open', 0, 'front'], R: [.4, .1, 'open', 0, 'front'] }], [.14, { L: [.35, .5, 'fist', 0, 'front'], R: [-.3, .45, 'fist', 0, 'front'] }], [.55, 'shrug']] });
    k.sfx('swish', u + .12, .7); k.sfx('squeak', u + .4, .3);
  });
  // 21 Topf steht oben, Deckel drauf
  S([8, 'Topf'], 'kueche_b', { blur: 2 }, k => {
    const d = k.w('Deckel') - .06; k.mood('neugierig'); k.cam([[0, 960, 560, 1.25], [d - .1, 960, 560, 1.34], [d + .2, 960, 560, 1.52], [k.d, 960, 560, 1.58]]);
    const hop = k.t > .5 && k.t < d ? Math.max(0, Math.sin(k.t * 9)) * 4 : 0;
    k.prop('pot', { at: 'herdplatte', dy: 6, s: 1.5 }); if (k.t < d + 2) { k.draw(c => { const x = 850, y = 665 - 98 * 1.5 * 1.24 - hop; c.save(); c.translate(x, y); c.scale(1.86, 1.86); c.rotate(hop * .006); line(c, [[-70, 2], [-84, 26], [-76, 48]], 14); line(c, [[-70, 2], [-84, 26], [-76, 48]], 6, '#ffe08a'); shape(c, ell(0, 0, 94, 20), shade('#e8553c', .12), { lw: 8, shW: 12 }); shape(c, ell(0, -26, 14, 12), '#3b3f55', { lw: 7, sh: false }); c.restore(); }); }
    k.prop('steam', { at: 'herdplatte', dx: 150, dy: -200, s: 1.1 });
    k.actor('du6', { at: [1360, 1210, 700], dy: [[0, 330], [.15, 330], [.45, 0, 'back']], yaw: -.6, emo: [[0, 'curious'], [d + .05, 'surprised']], look: [-.8, 0], lean: -6, tilt: [[d, 0], [d + .15, -7, 'back']], arms: 'down' });
    if (k.t > d) k.fx('burst', { x: 850, y: 440, t0: d + .02, n: 12, v: 260, g: 200, r: 8, dur: .8, colors: ['#ffffff', '#ffd23e'] }); k.sfx('tick', .3, .4); k.sfx('ding', d + .04, .8); k.sfx('bubbles', .3, .3);
  });
  // 22 Mama
  S(9, 'kueche_a', { blur: 5 }, k => {
    const n = k.w('nicht'); k.cam([[0, 960, 500, 1.3], [k.d, 950, 495, 1.42]]);
    k.prop('pot', { at: [430, 960, 760], s: 1.2, lid: 1 });
    k.actor('mama', { at: [960, 1330, 620], yaw: [[0, -.5], [n - .1, -.5], [n + .1, .1]], look: [[0, -.8, .5], [n, -.8, .5], [n + .15, 0, .9], [k.w('eben') + .2, 0, 0]], emo: [[0, 'confused'], [k.w('eben') + .3, 'awkward']], arms: [[0, { L: [.75, .1, 'point', 0, 'front'], R: [.24, .95, 'relax'] }], [n, { L: [.45, .3, 'palm', 0, 'front'], R: [.45, .3, 'palm', 0, 'front'] }]], tilt: [[n, 0], [n + .25, 8]] });
  });
  // 23 "Du nennst das die Pause"
  S(10, 'kueche_a', { blur: 6 }, k => {
    const p = k.w('Pause') - .12; k.cam([[0, 960, 560, 1.2], [k.d, 960, 555, 1.3]]);
    const st = (x, t0) => { const u = Math.max(0, Math.min(1, (k.t - t0) / .16)); return [x, u]; }, bars = [st(1290, p - .28), st(1430, p - .04)];
    k.draw(c => { for (const [x, u] of bars) if (u > 0) shape(c, rr(x - 44, 300, 88, 330 * u, 20), '#bfefff', { lw: 13, shW: 20 }); }); if (k.t > p + .1) k.fx('glow', { x: 1360, y: 465, r: 330, rgb: '150,220,255', a: .4 });
    const zx = k.kf([[p - .45, .9], [p - .28, .95], [p - .12, .95], [p - .06, 1.0], [p + .12, 1.05], [p + .4, .4]]), zy = k.kf([[p - .45, -.1], [p - .3, -.6], [p - .12, .0], [p - .05, -.6], [p + .12, .0], [p + .4, .7]]);
    k.actor('du6', { at: [790, 1210, 760], yaw: [[0, 0], [p - .4, .35], [p + .4, .35], [p + .6, 0]], emo: [[0, 'happy'], [p + .2, 'proud']], look: [[0, 0, 0], [p - .3, .8, 0], [p + .4, .8, 0], [p + .6, 0, 0]], arms: k.t < p - .45 ? { L: [.24, .95, 'relax'], R: [.6, .5, 'open', 0, 'front'] } : { L: [.24, .95, 'relax'], R: [zx, zy, 'point', 0, 'front'] } });
    k.sfx('swish', p - .28, .6); k.sfx('swish', p - .04, .6); k.sfx('ding', p + .14, .6);
  });
  // 24 "Du denkst, das hat jeder."
  S([10, 'Du', 2], 'strasse_a', k => {
    const j = k.w('jeder'); k.cam([[0, 960, 640, 1.22], [k.d, 960, 630, 1.32]]);
    const L = [['becker', 470, .3], ['kiga1', 715, .1], ['du6', 960, 0], ['papa', 1215, -.1], ['m4', 1460, -.3]], hx = [];
    L.forEach(([n, x, y], i) => { const t0 = .12 + i * .13, r = k.actor(n, { at: [x, 1010, 285], s: n === 'kiga1' ? 1.2 : 1.05, yaw: y, emo: n === 'du6' ? [[0, 'happy'], [j, 'proud']] : 'smile', arms: n === 'du6' ? 'hips' : i % 2 ? 'down' : 'hips', dy: [[0, 0], [t0, 0], [t0 + .1, -16, 'out'], [t0 + .22, 0, 'in']] }); hx.push([r, t0]); });
    hx.forEach(([r, t0], i) => { if (k.t < t0) return; const u = Math.min(1, (k.t - t0) / .2), s = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); k.draw(c => { c.translate(r.head[0], Math.max(355, r.top - 78 - (i === 2 ? 44 : i === 1 ? 24 : 6)) + Math.sin(k.t * 4 + i) * 5); c.scale(s, s); shape(c, ell(0, 0, 54), '#4db4ff', { lw: 9, shW: 14 }); pausezeichen(c, 50); }); k.sfx('pop', t0, .5); });
  });
  // 25 Abendessen: Opa schnauft
  const ROT = { skin: '#f0a68c', noseC: '#e2705c', blush: 1 };
  S(11, 'kueche_a', { blur: 0 }, k => {
    const s = k.w('schnauft') - .1, g = k.w('selbst'); k.mood('gemuetlich'); k.cam([[0, 1420, 580, 1.55], [s, 1465, 565, 1.64], [k.d, 1500, 545, 1.76]]);
    const pust = Math.sin(k.t * 7.5);
    k.actor('mama', { at: 'hintertisch', dx: 268, dy: -10, yaw: -.4, emo: [[0, 'happy'], [s + .3, 'curious']], arms: { L: [-.1, .35, 'grip', 0, 'front'], R: [.2, .7, 'relax'] }, hold: { L: { p: 'fork', food: false, y: -20, s: 1.1 } }, look: [[0, -.3, .5], [s + .2, -.9, 0]] });
    k.actor('du6', { at: 'hintertisch', dx: -272, dy: 0, s: 1.22, yaw: .35, emo: [[0, 'joy'], [s + .3, 'curious']], look: [[0, .3, .5], [s + .2, .9, -.2]], arms: { L: [.2, .7, 'relax'], R: [-.15, .3, 'grip', 0, 'front'] }, hold: { R: { p: 'fork', food: false, y: -20, s: 1.1 } } });
    const r = k.actor('opa', { at: 'hintertisch', dx: 8, dy: -28, s: 1.04, sp: ROT, yaw: 0, emo: [[0, 'tired'], [k.d - .1, 'tired']], talk: .35 + .35 * pust, crouch: 0, squash: pust * .022, dyx: 0, lean: pust * 2, tilt: [[0, -6], [g - .2, -6], [g + .1, 6]], arms: [[0, 'armrest'], [s + .35, { L: [.3, .7, 'relax', 0, 'front'], R: [.2 + Math.sin(k.t * 6) * .2, -.98, 'grip', 0, 'front'] }]], hold: [[0, null], [s + .35, { R: { p: 'pause_tuch', s: .85, y: -6 } }]] });
    k.fx('sweatfly', { x: r.head[0], y: r.head[1] - 40, r: 92 }); k.fg();
    for (const [x, y] of [[1532, 712], [1664, 738], [1796, 708]]) k.prop('pause_teller', { at: [x, y, 330], s: .95 });
    for (let i = 0; i < 4; i++) k.sfx('snore', .2 + i * .84, .18); k.sfx('wind', s, .25); k.sfx('swish', s + .5, .3); k.sfx('swish', s + 1, .3);
  });
  // 26 "Das ist das Alter."
  S(12, 'kueche_a', { blur: 5 }, k => {
    const a = k.w('Alter'); k.cam([[0, 990, 530, 1.18], [a - .1, 980, 530, 1.24], [a + .35, 790, 520, 1.5], [k.d, 785, 520, 1.55]]);
    const pt = k.kf([[0, 0], [.3, 0], [.42, 1], [.54, 0], [.66, 1], [.78, 0]]);
    k.actor('mama', { at: [1330, 1330, 590], yaw: -.45, emo: [[0, 'smile'], [a, 'smug']], look: [[0, -.8, .1], [a, 0, 0]], tilt: [[0, 0], [.3, -6], [a, 3]], arms: { L: [1.02, .02 + pt * .16, 'open', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] } });
    const pust = Math.sin(k.t * 7.5) * (k.t < a + .1 ? 1 : 0); const r = k.actor('opa', { at: [800, 1240, 590], sp: ROT, yaw: [[0, .1], [a + .1, 0]], emo: [[0, 'tired'], [a + .15, 'deadpan']], talk: k.t < a + .1 ? .3 + .3 * pust : 0, squash: pust * .02 + pt * .02, look: [[0, 0, 0], [a, .9, -.2], [a + .3, 0, 0]], noblink: k.t > a, arms: 'armrest' }); if (k.t < a + .1) k.fx('sweatfly', { x: r.head[0], y: r.head[1] - 60, r: 190 });
    k.sfx('thud', .42, .3); k.sfx('thud', .66, .3); k.sfx('tick', a + .3, .4);
  });
};
