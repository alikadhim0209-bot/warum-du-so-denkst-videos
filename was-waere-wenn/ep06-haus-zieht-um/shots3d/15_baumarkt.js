// Kapitel 15 "baumarkt": Baumarkt statt Freizeitpark, dann Jules Geburtstag und der letzte Zug.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, gang } = H, { P, shape, rr, col } = T;
  const ABEND = { tint: '#ffe6c4' };
  const RUHE = [.18, .93, 'relax'];
  const licht = (k, x, y, z) => k.draw(c => { const o = k.p3(x - .12, y + .1, 2.75), u = k.p3(x, y, z), r = .05 * u.ppm, a = .68 + .06 * Math.sin(k.t * 2 + x), g = c.createLinearGradient(o.x, o.y, u.x, u.y); g.addColorStop(0, `rgba(255,240,170,${a})`); g.addColorStop(1, `rgba(255,232,140,${a * .75})`); c.fillStyle = g; c.beginPath(); c.moveTo(o.x - r * 1.3, o.y); c.lineTo(o.x + r * 1.3, o.y); c.lineTo(u.x + r, u.y); c.lineTo(u.x - r, u.y); c.closePath(); c.fill(); c.beginPath(); c.ellipse(u.x, u.y, r * 1.5, r * .5, 0, 0, 7); c.fillStyle = 'rgba(255,250,200,.9)'; c.fill(); });
  P.reg('bm_blick', c => { // Baumarkt hinter dem Kuechenfenster am Tisch (die Fahrten tg_* zeigen dort Wiese): Halle, Fenster, Stapel Ziegel. Boden Mitte, 400 = 1 m
    c.fillStyle = col('#cfd6e2'); c.fillRect(-3200, -120, 6400, 700); shape(c, rr(-3200, -1500, 6400, 1400, 0), '#c9662c', { lw: 10, sh: false }); shape(c, rr(-3200, -1640, 6400, 190, 0), '#aeb6c4', { lw: 10, sh: false }); for (let x = -3000; x < 3000; x += 620) shape(c, rr(x, -1010, 420, 480, 10), '#8fc4e8', { lw: 9, sh: false });
    for (let x = -2900; x < 2900; x += 520) { c.save(); c.translate(x, 0); P.draw(c, 'e6_ziegelpalette', {}, 0); c.restore(); } });
  const blick = k => k.prop('bm_blick', { welt: [-1.2, 6.2, -.16], weit: 9, gross: 5, unten: 2, schatten: 0, weich: 3 });
  P.reg('bm_mass', c => { shape(c, rr(-112, -84, 224, 168, 8), '#e8c890', { lw: 8, shW: 16 }); c.save(); c.setLineDash([16, 11]); c.lineWidth = 7; c.strokeStyle = col('#b84a30'); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 47 - 38, -54); c.lineTo(d * 47 + 38, -54); c.lineTo(d * 47 + 38, 26); c.quadraticCurveTo(d * 47, 74, d * 47 - 38, 26); c.closePath(); c.stroke(); } c.restore(); }); // Pappe mit dem Umriss zweier Ziegel
  P.reg('bm_handy', (c, o, t) => { P.draw(c, 'e6_handy', { hinten: 1, leuchtet: .4 }, t); for (let i = 0; i < 4; i++) shape(c, rr(-54, -8 + i * 19, 34, 17, 8), o.haut || '#f0bf98', { lw: 5, sh: false }); });
  // 1 Vorhang auf
  Z(1, 'kueche_bm_fen', k => {
    const v = .35;
    k.prop('e6_vorhang', { welt: 'vorhang', auf: [[0, 0], [v, 0], [v + .5, 1, 'out']], schatten: 0 });
    A(k, 'mama', [-.78, 1.42], [[0, 70], [1.6, 70], [2.2, 20]], { arms: [[0, { R: [.5, -.1, 'grip', 0, 'front', undefined, .9], L: RUHE }], [v, { R: [.1, -.1, 'grip', 0, 'front', undefined, .9], L: RUHE }], [1.5, 'down']] });
    A(k, 'du13s', [1.05, 1.1], 125, { arms: 'down' }); k.sfx('swish', v, .4);
  }, { mood: 'neugierig' });
  Z([1, 'Im'], 'kueche_tg_tischg', k => {
    blick(k);
    H.sitzt(k, 'mattiz', 'stuhll', 0, { z: .6, look: [.1, .8], pitch: .35 });
    H.sitzt(k, 'du13s', 'stuhlh', -80, { look: [-.1, .8], pitch: .3 });
    k.prop('e6_kakao', { welt: [1.62, .72, .745] }); k.prop('e6_kakao', { welt: [1.84, .88, .745], f: '#4db4ff' });
    licht(k, 1.62, .72, .84); licht(k, 1.84, .88, .84);
  });
  Z(2, 'kueche_bm_fen', k => {
    k.prop('e6_vorhang', { welt: 'vorhang', auf: 1, schatten: 0 });
    A(k, 'mama', [.9, 1.4], 185, { kopf: 20, look: [-.6, 0], noblink: true, arms: { R: [.35, k.kf([[0, .16], [.3, 0, 'out']]), 'grip', 0, 'front', undefined, 1.0], L: RUHE }, hold: { R: { p: 'bm_mass', x: -55, y: -78, s: .75, under: false } } });
  }, { cam: [[0, 860, 520, 1.16], [1.1, 860, 520, 1.2]] });
  Z(3, 'kueche_tg_tisch', k => {
    blick(k);
    const z = k.w('Achterbahn');
    H.sitzt(k, 'mattiz', 'stuhlr', 180, { z: .6, look: [-.4, .2] }); k.prop('e6_kakao', { welt: [2.35, .72, .745] }); k.prop('e6_kakao', { welt: [1.5, .8, .745], f: '#4db4ff' });
    H.sitzt(k, 'du13s', 'stuhlh', -78, { noblink: k.t > .8, look: [[0, -.2, .2], [z - .3, 0, .8]], pitch: [[0, .1], [z - .2, .35]], arms: { L: [.02, .5, 'grip', 0, 'front', undefined, .8], R: [.02, .46, 'grip', 0, 'front', undefined, .8] }, hold: { L: { p: 'e6_notizheft', streich: k.t > z ? 1 : 0, y: 10, s: 1.15, under: false } } }); H.gross(k, 'e6_notizheft', { grund: '#d9c3a0', s: 3.6, rot: -5, t0: z - .2, t1: z + .62, streich: [[0, 0], [z - .02, 0], [z + .32, 1, 'out']] }); k.sfx('paper', z, .3);
  }, { cam: [900, 500, 1.2] });
  // ================= Jules Garten =================
  Z(4, 'garten_f1', k => {
    A(k, 'gast1', [-.9, 2.2], -30, { emo: 'happy' }); A(k, 'gast2', [2.9, .9], 180, { emo: 'laugh', arms: 'cheer' }); A(k, 'gast3', [-.25, 2.7], -80, { emo: 'happy' }); A(k, 'gast4', [-1.6, .9], 10, { emo: 'laugh', arms: 'front' }); A(k, 'gast5', [.4, 2.4], -80, { emo: 'joy' });
    A(k, 'julef', [1.7, -.5], -165, { emo: 'happy', arms: [[0, 'down'], [.5, 'cheer'], [1.7, 'down']] }); A(k, 'du13s', [.3, -1.0], 15, { emo: 'smile' }); k.sfx('laugh', 0, .3);
  }, { mood: 'froehlich', ...ABEND, weg: [.45, 1, 'lin'] });
  const HANDY = t => ({ arms: { L: [-.02, .3, 'grip', 0, 'front', undefined, .7], R: RUHE }, hold: { L: { p: 'bm_handy', haut: H.C.du13.skin, y: -30, s: .9, under: false } } });
  Z([4, '=Der'], 'garten_p4', k => {
    A(k, 'gast4', [-1.5, 1.6], 30, { emo: 'laugh' }); A(k, 'gast2', [-2.0, 3.0], 190, { emo: 'happy' });
    A(k, 'du13s', [.05, -.2], -18, { look: [0, .8], pitch: .35, ...HANDY() }); H.uhr(k, '19:52', k.w('neunzehn'), 'links'); 
  }, { ...ABEND, scharf: [2.8, 5] });
  Z(5, 'garten_p2', k => {
    A(k, 'gast3', [2.7, 1.1], 160, { emo: 'happy' });
    A(k, 'julef', [.45, -.4], -108, { emo: 'smug', look: [-.3, 0], noblink: true, arms: { L: [.25, .45, 'palm', 0, 'front', undefined, .8], R: [.25, .45, 'palm', 0, 'front', undefined, .8] }, hold: { L: { p: 'e6_geburtstagsteller', y: -8, under: false }, R: { p: 'e6_geburtstagsteller', y: -8, under: false } } });
  }, { ...ABEND, weg: [.35, .65, 'lin'], scharf: [3.4, 4] });
  Z(6, 'garten_p4', k => {
    A(k, 'gast4', [-1.5, 1.6], 30, { emo: 'laugh' }); A(k, 'gast2', [-2.0, 3.0], 190, { emo: 'happy' });
    A(k, 'du13s', [.05, -.2], -14, { emo: 'deadpan', look: [.3, 0], noblink: true, arms: [[0, HANDY().arms], [.04, { L: [.2, 1.1, 'grip'], R: RUHE }], [.5, { L: [.2, .95, 'relax'], R: [.05, .35, 'palm', 0, 'front', undefined, .8] }]], hold: { L: k.t < .42 ? HANDY().hold.L : undefined, R: k.t > .52 ? { p: 'e6_geburtstagsteller', y: k.kf([[.52, 190], [.86, -8, 'out']]), under: false } : undefined } }); k.sfx('tick', .2, .4);
  }, { ...ABEND, weg: [.35, .65, 'lin'], scharf: [2.8, 5], cam: [960, 500, 1.15] });
};
