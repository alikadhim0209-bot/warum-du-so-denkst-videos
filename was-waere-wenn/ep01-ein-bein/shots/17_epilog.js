// Kapitel 17 – Epilog: Opa steht. Und Guenther kennt ihn.
module.exports = (S, { P, EASE, rnd, kf, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, drop }) => {
  const { headAt, gFace, hk, iris, flamingos, mix, cl } = P.zoo;
  const core = () => require('../../engine/core'); // nur fuer das Kulissenbild in der Tuer-Einstellung

  // ---------- eigene Requisiten ----------
  P.reg('epilog_hahn', (c, o) => { // grosser Wasserhahn, Ursprung = Oeffnung; Spuele darunter; o.u = Zeit seit letztem Tropfenbeginn (Takt o.T)
    const T = o.T || .85, u = (((o.u || 0) % T) + T) % T, g = T * .55, m = '#c9d4e4';
    shape(c, rr(-1400, 330, 2800, 420, 40), '#f7f3ea', { shW: 60 }); shape(c, rr(-1400, 296, 2800, 62, 28), '#fffaf0', { shW: 24 }); shape(c, ell(0, 388, 300, 34), '#d6e6ea', { lw: 7, shW: 20 }); shape(c, ell(0, 392, 200, 20), '#8fdcf0', { lw: 0, sh: false });
    shape(c, rr(262, 150, 96, 160, 20), shade(m, -.12), { shW: 26 }); shape(c, rr(236, 262, 148, 48, 20), m, { shW: 18 });
    const path = q => { q.moveTo(310, 170); q.bezierCurveTo(320, -190, 6, -210, 0, -66); }; for (const [w, k] of [[98, INK], [78, m]]) { c.beginPath(); path(c); c.lineCap = 'butt'; c.lineWidth = w; c.strokeStyle = col(k); c.stroke(); } c.save(); c.translate(-13, -10); c.beginPath(); path(c); c.lineWidth = 14; c.lineCap = 'round'; c.strokeStyle = col('#ffffff'); c.stroke(); c.restore();
    shape(c, rr(-56, -70, 112, 58, 14), shade(m, -.06), { shW: 18 }); shape(c, ell(0, -10, 38, 11), '#6d7a94', { lw: 7, sh: false });
    c.save(); c.translate(310, 60); c.rotate(-.5); shape(c, rr(-14, -132, 28, 132, 13), m, { shW: 12 }); shape(c, ell(0, -140, 32), '#e8553c', { shW: 14 }); c.restore();
    const dy = u < g ? 0 : (u - g) / (T - g), y = 14 + dy * dy * 360; if (u < g) { const q = EASE.io(u / g); drop(c, 0, 4 + q * 20, .5 + q * 1.9); } else drop(c, 0, y + 10, 2.4);
    const s = u / (T * .5); if (s < 1 && (o.u || 0) > T * .9) { c.save(); c.globalAlpha = 1 - s; for (const q of [1, .55]) { c.beginPath(); c.ellipse(0, 392, 40 + 170 * s * q, 5 + 18 * s * q, 0, 0, 7); c.lineWidth = 7; c.strokeStyle = col('#ffffff'); c.stroke(); } c.restore(); for (let i = 0; i < 5; i++) { const a = -Math.PI * (.2 + i * .15), r = 130 * s; c.globalAlpha = 1 - s; drop(c, Math.cos(a) * r, 380 + Math.sin(a) * r * 1.2 + s * s * 60, .9); } c.globalAlpha = 1; }
  });
  P.reg('epilog_folie', (c, o, t) => { // Folienrest am Knie
    const w = Math.sin(t * 5) * 5, w2 = Math.sin(t * 6.4 + 1) * 6; shape(c, poly([[-34, -30], [-6, -38], [24, -29], [37, -8], [30 + w * .5, 18], [46 + w, 44], [22 + w, 40], [10 + w2, 60], [-8 + w2, 36], [-30, 40], [-24, 14], [-40, -4]]), 'rgba(214,240,255,.78)', { lw: 6, shW: 14 });
    for (const l of [[[-24, -20], [0, -6], [-12, 22]], [[16, -24], [8, 0], [26, 24]], [[-28, 0], [-6, 6], [18, -6]]]) line(c, l, 4, 'rgba(255,255,255,.95)'); line(c, [[-6, 10], [2, 24], [0, 40]], 3, 'rgba(110,150,200,.8)');
    c.save(); c.translate(-20, -28); c.rotate(-.5); shape(c, rr(-20, -9, 40, 18, 3), '#ffe08a', { lw: 5, shW: 6 }); c.restore();
  });
  const prothese = (c, t, foil) => { // Metallknoechel zwischen Hosensaum und Schuh, rechtes Bein im Bild; Folienrest am Knie
    const x = 45; shape(c, rr(x - 37, -64, 74, 30, 7), '#c3d0e2', { lw: 8, shW: 16 }); for (const d of [-22, 22]) shape(c, ell(x + d, -49, 4), '#7f8ea8', { lw: 3, sh: false }); line(c, [[x - 10, -57], [x - 10, -42]], 5, '#ffffff'); shape(c, rr(x - 41, -78, 82, 20, 9), shade('#6b5a4b', .2), { lw: 8, shW: 9 });
    if (foil !== false) { c.save(); c.translate(x + 2, -124); c.scale(.62, .62); P.draw(c, 'epilog_folie', {}, t); c.restore(); } };
  const opa = (k, o = {}) => { const { foil, metall, front, ...r } = o; return k.actor('opasteht', { legs: 'stand', arms: 'down', ...r, front: (c, i) => { if (metall !== false) prothese(c, k.t, foil); if (front) front(c, i); } }); };
  const nass = c => { shape(c, ell(0, -126, 118, 24), '#ffffff', { lw: 6, sh: false }); for (const [x, l] of [[-104, 80], [-56, 34], [70, 26], [112, 96]]) { shape(c, rr(x - 13, -118, 26, l, 13), '#ffffff', { lw: 6, sh: false }); } };
  const papaTisch = (k, o = {}) => k.actor('papa', { at: [960, 950, 345], legs: 'sit', seat: 190, yaw: .1, arms: { R: [.02, -.02, 'grip', 0, 'front'], L: [.1, .6, 'open', 0, 'front'] }, hold: { R: { p: 'fork', y: -40, s: 1.25 } }, ...o });
  const tropfen = (k, t0) => { const T = .85; for (let i = 1; i < 6; i++) k.sfx('drip', t0 + i * T, .9); };

  // 1 Kaffeetisch
  S(1, 'kueche_c', k => {
    const z = k.w('Kaffee') + .15; iris(k); k.mood('gemuetlich'); k.cam([[0, 960, 560, 1.03], [k.d, 930, 560, 1.14]]);
    papaTisch(k, { emo: [[0, 'star'], [1.3, 'happy']], arms: [[0, { R: [.1, .4, 'grip', 0, 'front'], L: [.1, .6, 'open', 0, 'front'] }], [1.1, { R: [-.2, -.2, 'grip', 0, 'front'], L: [.1, .6, 'open', 0, 'front'] }], [2, { R: [.1, .4, 'grip', 0, 'front'], L: [.1, .6, 'open', 0, 'front'] }]] });
    k.actor('mama', { at: [[0, [1840, 961, 370], 'out'], [1.3, [1560, 961, 370], 'out']], legs: [[0, 'walk'], [1.2, 'stand']], freq: 2, yaw: -.5, emo: 'smile', arms: { L: [.55, .12, 'grip', 0, 'front'], R: [.24, .9, 'relax'] }, hold: { L: { p: 'jug', y: -30, s: 1.1 } }, look: [-.5, .3] });
    k.actor('du14', { at: 'du', dx: 40, yaw: .4, emo: [[0, 'smile'], [z, 'happy']], look: [.4, .7], lean: [[z - .5, 0], [z, 9], [z + .5, 0]], arms: [[0, { R: [.5, .3, 'grip', 0, 'front'], L: [.3, .5, 'open', 0, 'front'] }], [z - .3, { R: [.62, .62, 'grip', 0, 'front'], L: [.3, .5, 'open', 0, 'front'] }], [z + .15, 'down']], hold: [[0, { R: { p: 'cup', y: -14, s: 1.15 } }], [z + .1, null]] });
    k.fg(); if (k.t > z + .1) k.prop('cup', { at: [545, 788, 375], s: 1.05, steam: 1 }); k.sfx('tock', z + .1, .6); k.sfx('munch', 1.3, .35);
  });
  // 2 Der Wasserhahn tropft
  S([1, 'Der'], 'kueche_c', { blur: 9 }, k => { k.cam([[0, 960, 540, 1.02], [k.d, 960, 545, 1.1]]); k.prop('epilog_hahn', { at: [900, 440, 400], u: k.t + .12 }); tropfen(k, -.12); });
  // 3 Die Tuer geht auf (Bodenhoehe): Licht und ein langer Schatten
  S([1, 'geht'], 'kueche_d', k => {
    const a = .12, u = k.p01(a, a + .75, 'out'); k.cam([[0, 960, 540, 1.06], [k.d, 960, 560, 1.16]]);
    opa(k, { at: 'tuer', dy: -36, foil: false, arms: 'behind' });
    k.draw(c => {
      if (u < 1) { c.save(); c.globalAlpha = 1 - EASE.in(u); c.beginPath(); poly([[1282, 600], [2050, 600], [2050, 738], [1910, 716], [1282, 632]])(c); c.clip(); c.drawImage(core().variant(k.plate, 'bg', false, 0, undefined), 1296 - 650 - 96, -54); c.restore(); }
      c.save(); c.globalAlpha = .62 * u; const g = c.createLinearGradient(0, 600, 0, 1080); g.addColorStop(0, 'rgba(255,243,170,1)'); g.addColorStop(1, 'rgba(255,220,120,.25)'); c.fillStyle = g; c.beginPath(); poly([[1240 - 590 * u, 612], [1246, 612], [1560, 1150], [1240 - 1150 * u, 1150]])(c); c.fill(); c.restore();
      c.save(); c.globalAlpha = .5 * k.p01(a + .35, a + .8); c.fillStyle = '#4a1f5a'; c.filter = 'blur(7px)'; for (const x of [0, 1]) { c.beginPath(); poly([[868 + x * 96, 606], [936 + x * 96, 606], [900 + x * 210, 1150], [740 + x * 210, 1150]])(c); c.fill(); } c.restore();
      if (u < 1) { const th = Math.PI * (1 - u * .72), W2 = 612, hx = 1262, hy = 606, sx = hx + Math.cos(th) * W2 * (1 + Math.sin(th) * .55), q = Math.sin(th), by = hy + 150 * q, ty = -60 - 260 * q;
        c.save(); c.globalAlpha = 1 - EASE.in(u); c.fillStyle = '#d9a94e'; c.fillRect(1296, -80, 760, 640); c.fillStyle = '#f3ecdc'; c.fillRect(1296, 530, 760, 80); c.fillStyle = '#fff6e4'; c.fillRect(1240, -80, 62, 690); c.restore();
        shape(c, poly([[hx, -60], [sx, ty], [sx, by], [hx, hy]]), '#2f7f8f', { shW: 46 }); const L = (s, v) => [mix(hx, sx, s), mix(mix(-60, ty, s), mix(hy, by, s), v)]; for (const [p, q2] of [[.1, .46], [.56, .9]]) shape(c, poly([L(p, .1), L(q2, .1), L(q2, .88), L(p, .88)]), '#3f96a4', { lw: 7, shW: 26 }); }
    });
    k.sfx('door', .02, .7); k.sfx('creak', a + .1, .8);
  });
  // 4 In der Tuer steht Opa
  S(2, 'kueche_c', k => {
    k.mood('gross'); k.cam([[0, 1190, 560, 1.55], [k.d, 1205, 530, 1.95]]);
    k.fx('glow', { x: 1200, y: 520, r: 420, a: .55, rgb: '255,232,160' });
    opa(k, { at: 'tuer', dx: -14, s: 1.06, foil: false, emo: [[0, 'neutral'], [.75, 'smile']], arms: [[0, { L: [.52, .32, 'open'], R: [.52, .32, 'open'] }], [.7, { L: [.27, .9, 'relax'], R: [.27, .9, 'relax'] }]], lean: [[0, -5], [.35, 4], [.7, -2], [1, 0]], yaw: -.08 });
    k.fg(); k.sfx('heart', .5, .6);
  });
  // 5 Er steht: ganz im Bild, auf zwei Beinen
  const kueche = (k, o = {}) => { if (o.du !== false) k.actor('du14', { at: [890, 935, 345], yaw: .55, ...o.du }); return opa(k, { at: [1270, 925, 345], yaw: -.35, ...o.opa }); };
  S(3, 'kueche_a', k => {
    const n = k.w('steht'); k.cam([[0, 1100, 625, 1.28], [k.d, 1105, 622, 1.36]]);
    kueche(k, { du: { emo: 'shocked', arms: 'down', look: [.5, .6] }, opa: { emo: 'smile', lean: [[0, 0], [n + .3, 2], [n + .7, -2], [n + 1.1, 0]], arms: { L: [.27, .92, 'relax'], R: [.27, .92, 'relax'] } } }); k.sfx('heart', n, .7);
  });
  // 6 Und der Wasserhahn tropft weiter
  S([3, 'Und'], 'kueche_c', { blur: 9 }, k => {
    k.cam([[0, 960, 540, 1.02], [k.d, 940, 560, 1.12]]); k.prop('clock', { at: [330, 330, 640], h: 9, m: 60 }); k.prop('epilog_hahn', { at: [1010, 440, 400], u: k.t + .1 }); tropfen(k, -.1); for (let i = 0; i < 3; i++) k.sfx(i % 2 ? 'tock' : 'tick', .1 + i * .5, .5);
  });
  S([3, 'weiter'], 'kueche_a', { blur: 6 }, k => {
    k.cam([[0, 610, 540, 1.3], [k.d, 610, 538, 1.42]]); k.actor('du14', { at: headAt(k, 'du14', 610, 555, 182), yaw: [[0, -.45], [.55, -.45], [.8, .45]], look: [[0, -.9, 0], [.55, -.9, 0], [.8, .8, 0]], emo: [[0, 'confused'], [.8, 'shocked']], arms: 'down' }); k.sfx('drip', .3, .7); k.sfx('gasp', .8, .6);
  });
  // 7 Mama laesst die Kanne fallen
  S(4, 'kueche_c', k => {
    const a = k.w('lässt') + .1, b = k.w('fallen') + .05, e = k.d; k.cam([[0, 1430, 545, 1.42], [b, 1390, 560, 1.46], [e, 1180, 480, 1.36]]); k.shake(b, .25, 12);
    const m = k.actor('mama', { at: 'mama', dx: -50, yaw: -.5, emo: [[0, 'surprised'], [a, 'shocked']], arms: [[0, { L: [.55, .12, 'grip', 0, 'front'], R: [.24, .9, 'relax'] }], [a, { L: [.7, -.12, 'open'], R: [.85, -.2, 'open'] }]], hold: [[0, { L: { p: 'jug', y: -30, s: 1.1 } }], [a, null]], look: [[0, -.7, 0], [a + .2, -.7, .7], [b + .3, -.8, -.6]], lean: [[a, 0], [a + .3, 7]] });
    k.fg();
    if (k.t >= a) { k.prop('jug', { at: [1352, 800, 370], dx: [[a, 0], [b, 0], [b + .5, -90, 'out'], [b + 1.1, -190, 'lin']], dy: [[a, -200], [b, -40, 'in'], [b + .5, -330, 'out'], [b + 1.1, -260, 'in']], rot: [[a, 0], [b, -40], [b + 1.1, -290, 'lin']], s: 1.1 });
      if (k.t > b) { const u = k.p01(b, b + .9, 'out'); k.prop('milk', { at: [1290 - 190 * u, 700 - 330 * u, 370], len: 210, k: Math.min(1, u * 1.6), rot: 30 - 40 * u }); for (let i = 0; i < 6; i++) k.draw(c => shape(c, ell(1330 - (60 + i * 46) * u, 720 - (210 + rnd(i) * 190) * u, 9 + i % 3 * 3), '#ffffff', { lw: 5, sh: false })); } }
    k.sfx('gasp', a - .1, .8); k.sfx('metal', b, .7); k.sfx('whoosh', b + .1, .6);
  });
  // 8 Keiner hebt ein Bein
  S([4, 'Und'], 'kueche_d', k => {
    const h = k.w('hebt'); k.cam([[0, 960, 600, 1.03], [k.d, 960, 640, 1.18]]); const j = Math.sin(k.t * 46) * (k.t > .25 && k.t < h + .25 ? 5 : 0);
    k.actor('du14', { at: 'links', dx: -50 + j, dy: 40, yaw: .1, arms: { L: [-.42, .98, 'grip', 0, 'front'], R: [-.02, .98, 'grip', 0, 'front'] }, squash: [[h + .2, 0], [h + .32, .035], [h + .5, 0]] });
    opa(k, { at: 'rechts', dx: 40, dy: 40, yaw: -.1, arms: { L: [.16, .8, 'fist'], R: [.16, .8, 'fist'] }, squash: [[h + .2, 0], [h + .32, .035], [h + .5, 0]] });
    const u = k.p01(.35, 2.2, 'lin'); if (u > 0 && u < 1) { const x = 2060 - 2250 * u, y = 210 - Math.sin(u * Math.PI) * 60; k.prop('milk', { at: [x, y, 620], len: 230, rot: -34 }); for (let i = 0; i < 4; i++) k.draw(c => shape(c, ell(x + 60 + i * 70, y - 20 + rnd(i) * 70, 14 - i * 2), '#ffffff', { lw: 6, sh: false })); }
    k.sfx('streng', .3, .5); k.sfx('whoosh2', .5, .5); k.sfx('thud', h + .25, .5);
  });
  // 9 Papa kennt das schon
  S(5, 'kueche_c', k => {
    const p = k.w('auf') + .1, e = k.w('Er') + .1; k.cam([[0, 990, 500, 1.35], [p, 970, 520, 1.45], [e, 965, 520, 1.6], [k.d, 962, 515, 1.72]]); k.shake(p, .35, 16);
    opa(k, { at: 'tuer', dx: 30, emo: [[0, 'surprised'], [p, 'awkward']], yaw: -.4 });
    papaTisch(k, { emo: [[0, 'star'], [p, 'ko'], [p + .55, 'deadpan']], yaw: 0, arms: [[0, { R: [-.15, .16, 'grip', 0, 'front'], L: [.1, .6, 'open', 0, 'front'] }], [e - .1, { R: [-.34, .06, 'grip', 0, 'front'], L: [.1, .6, 'open', 0, 'front'] }], [e + .4, { R: [.05, .35, 'grip', 0, 'front'], L: [.1, .6, 'open', 0, 'front'] }]], hold: [[0, { R: { p: 'fork', y: -40, s: 1.25 } }], [e + .3, { R: { p: 'fork', y: -40, s: 1.25, food: false } }]], talk: k.t > e + .4 ? Math.abs(Math.sin(k.t * 9)) * .3 : 0, overHead: c => { if (k.t > p) nass(c); }, squash: [[p, 0], [p + .08, .1], [p + .3, 0]] });
    if (k.t < p) { const u = k.t / p; k.prop('milk', { at: [1180 - 200 * u, 180 + 260 * u * u - 60, 400], len: 200, rot: -10 - 40 * u }); }
    k.fg(); k.fx('impact', { x: 960, y: 420, t0: p, s: 1.1, color: '#bfe6ff', dur: .3 }); k.fx('burst', { x: 960, y: 420, t0: p, n: 22, shape: 'drop', colors: ['#ffffff'], v: 620 });
    k.sfx('splat', p); k.sfx('munch', e + .5, .7); k.sfx('munch', e + .8, .5);
  });
  // 10 Du guckst runter
  S(6, 'kueche_a', { blur: 5 }, k => {
    const r = k.w('runter'); k.cam([[0, 610, 540, 1.3], [k.d, 610, 562, 1.42]]);
    k.actor('du14', { at: headAt(k, 'du14', 610, 545, 182), yaw: .35, pitch: [[r - .1, 0], [r + .3, .8]], look: [[0, .7, -.1], [r - .1, .7, -.1], [r + .2, .5, 1]], emo: [[0, 'surprised'], [r + .4, 'curious']], arms: 'down', tilt: [[r, 0], [r + .4, 5]] });
  });
  // 11 Zwei Schuhe, ein Stueck Folie
  S([6, 'Ein'], 'kueche_d', { blur: 2 }, k => {
    const a = k.w('rechts') - .35, b = k.w('Knie') - .35, l = k.w('links'), re = k.w('rechts'); k.cam([[0, 830, 772, 2.3], [a - .1, 805, 772, 2.4], [a + .4, 1130, 772, 2.4], [b, 1135, 772, 2.46], [b + .7, 1100, 540, 2.1], [k.d, 1102, 535, 2.3]]);
    opa(k, { at: 'boden', arms: 'behind', foil: 0, squash: [[l - .1, 0], [l, .02], [l + .15, 0], [re - .1, 0], [re, .02], [re + .15, 0]] });
    k.sfx('tock', l, .8); k.sfx('metal', re, .5); k.sfx('paper', b + .7, .8); k.sfx('paper', b + 1.3, .4);
  });
  // 12 Gespraech
  S(7, 'kueche_a', { blur: 5 }, k => {
    k.cam([[0, 610, 540, 1.3], [k.d, 610, 538, 1.42]]); k.actor('du14', { at: headAt(k, 'du14', 570, 550, 180), yaw: .4, look: [[0, .5, .9], [.45, .8, 0]], emo: [[0, 'curious'], [k.w('drückt') + .2, 'think']], arms: [[0, 'down'], [k.w('die') - .1, { L: [.24, .95, 'relax'], R: [.92, .16, 'point', 0, 'front'] }]] });
  });
  S(8, 'kueche_a', { blur: 5 }, k => {
    const e = k.we('auch'); k.cam([[0, 1300, 540, 1.32], [k.d, 1300, 540, 1.4]]); opa(k, { at: headAt(k, 'opasteht', 1330, 555, 180), yaw: -.35, look: [-.7, .1], emo: [[0, 'deadpan'], [e + .05, 'strain'], [e + .38, 'deadpan']], squash: [[e, 0], [e + .1, .03], [e + .3, 0]], shadow: false }); k.sfx('squeak', e + .05, .5);
  });
  S(9, 'kueche_a', { blur: 5 }, k => {
    k.cam([[0, 1300, 540, 1.36], [k.d, 1310, 530, 1.62]]); opa(k, { at: headAt(k, 'opasteht', 1330, 555, 180), yaw: -.3, look: [[0, -.5, .7], [k.w('stehen') - .1, -.6, 0]], emo: [[0, 'awkward'], [k.w('auch'), 'smile'], [k.w('stehen'), 'touched']], arms: [[0, 'down'], [.3, { L: [.24, .95, 'relax'], R: [.8, -.16, 'open'] }], [1.1, 'down']], shadow: false });
  });
  S([9, 'wenn'], 'kueche_a', { blur: 2 }, k => { // die, die da sind
    k.cam([[0, 900, 470, 1.45], [k.d, 900, 460, 1.55]]);
    k.actor('papa', { at: [1190, 965, 360], yaw: .35, emo: 'touched', arms: { L: [.24, .95, 'relax'], R: [.1, .3, 'grip', 0, 'front'] }, hold: { R: { p: 'fork', y: -40, s: 1.25 } }, overHead: nass, look: [.8, 0] });
    k.actor('mama', { at: [600, 965, 360], yaw: .5, emo: 'tearsmile', arms: { L: [-.42, .22, 'open', 0, 'front'], R: [-.42, .26, 'open', 0, 'front'] }, look: [.8, 0] });
    k.actor('du14', { at: [915, 990, 380], yaw: .45, emo: [[0, 'touched'], [.6, 'tearsmile']], arms: 'down', look: [.8, -.1] }); k.sfx('heart', .3, .6);
  });
  S([9, 'seid'], 'kueche_a', { off: .42 }, k => { // Umarmung
    k.cam([[0, 1005, 600, 1.33], [k.d, 1005, 592, 1.45]]); const w = Math.sin(k.t * 7) * 2 * Math.max(0, 1 - k.t);
    k.actor('mama', { at: [575, 895, 325], yaw: .5, emo: 'tearsmile', arms: { L: [-.42, .22, 'open', 0, 'front'], R: [-.42, .26, 'open', 0, 'front'] } });
    k.actor('papa', { at: [1450, 900, 325], yaw: -.5, emo: 'touched', overHead: nass, arms: { L: [.24, .95, 'relax'], R: [.24, .95, 'relax'] } });
    const X = k.kf([[0, 780], [.32, 868, 'out']]);
    k.actor('du14', { at: [X, 948, 355], yaw: .5, lean: [[.2, 0], [.4, 4, 'out']], tilt: [[.3, 0], [.6, 6 + w]], emo: 'calm', legs: [[0, 'run'], [.32, 'stand']], arms: { L: [-.62, .34, 'open', 0, 'front'], R: [.8, .2, 'open'] } });
    opa(k, { at: [1140, 940, 355], yaw: -.4, lean: [[.25, 0], [.4, 6, 'out'], [.75, -1]], tilt: [[.4, 0], [.75, -5]], emo: [[0, 'surprised'], [.5, 'calm']], arms: [[0, { L: [.6, .1, 'open'], R: [.24, .95, 'relax'] }], [.35, { L: [.86, .2, 'open', 0, 'front'], R: [-.4, .42, 'open', 0, 'front'] }]] });
    k.sfx('boing', .3, .3); k.sfx('heart', .5, .7); k.sfx('aww', .5, .3);
  });
  const gang = (k, q) => { const u = Math.sin(k.t * 1.9 * Math.PI + q); return { L: [.26 + .08 * u, .9 - .1 * Math.max(0, u), 'relax'], R: [.26 - .08 * u, .9 - .1 * Math.max(0, -u), 'relax'] }; };
  // 13 Zu Fuss in den Zoo
  S(10, 'zoo_d', k => {
    k.trans('fade', .35); k.mood('ruhig'); k.cam([[0, 900, 560, 1.12], [k.d, 900, 600, 1.02]]);
    k.actor('du14', { at: [[0, 'hinten>du@.66', 'lin'], [k.d, 'hinten>du@1', 'lin']], dx: -10, legs: 'walk', arms: gang(k, 0), freq: 1.9, yaw: .12, emo: 'happy', look: [.6, 0] });
    opa(k, { at: [[0, 'hinten>opa@.66', 'lin'], [k.d, 'hinten>opa@1', 'lin']], dx: 20, legs: 'walk', metall: false, arms: gang(k, .5), freq: 1.9, phase: .3, yaw: -.12, lean: 3 * Math.sin(k.t * 6), emo: [[0, 'smile'], [1, 'proud']] });
    for (let i = 0; i < 5; i++) k.sfx('tock', .2 + i * .5, .25); k.sfx('chirp', .4, .5); k.sfx('chirp', 1.6, .4);
  });
  S([10, 'Zu'], 'zoo_d', { blur: 5 }, k => {
    k.cam([[0, 880, 660, 1.1], [k.d, 940, 660, 1.1]]); const x = k.t * 190;
    k.actor('du14', { at: [500 + x, 890, 820], legs: 'walk', arms: 'walk', freq: 1.9, yaw: .7 }); 
    opa(k, { at: [975 + x, 900, 820], legs: 'walk', metall: false, arms: 'walk', freq: 1.9, phase: .3, yaw: .7 });
    k.sfx('tock', .1, .4); k.sfx('metal', .5, .15); k.sfx('tock', .62, .4);
  });
  // 14 Ganz hinten steht Guenther
  S([10, 'Ganz'], 'zoo_a', k => {
    k.cam([[0, 960, 640, 1.15], [.5, 980, 635, 1.2], [k.d, 1190, 600, 1.85]]); flamingos(k, { g: { chew: 1, turn: 0, s: 1.95, dy: 8 } });
    k.actor('du14', { ...hk, at: 'mitte', dx: -330, back: true, arms: { L: [.24, .95, 'relax'], R: k.t < .3 ? [.24, .95, 'relax'] : [.9, -.34, 'point'] } }); k.actor('opasteht', { at: 'mitte', dx: 20, back: true, arms: 'down', legs: 'stand' });
    k.sfx('honk', .3, .3);
  });
  // 15 Er sieht euch, hebt ein Bein, das Wasser steht
  S([10, 'Er'], 'zoo_b', k => {
    const s = k.w('sieht') - .1, h = k.w('hebt') - .05, h2 = k.w('Bein') + .25, f = k.w('bleibt') - .1, j = f - .52; k.freeze([[f, 99]], { from: [915, 900] });
    k.cam([[0, 960, 560, 1.4], [h, 955, 600, 1.45], [h2, 950, 628, 1.47], [f, 1000, 635, 1.38], [k.d, 1010, 620, 1.3]]);
    k.prop('flamingo', { at: 'hinten', dx: -190, s: 1.2, seed: 5, leg: 1 }); k.prop('flamingo', { at: 'hinten', dx: 60, dy: 16, s: 1.25, seed: 2, color: '#ff8fae', leg: 1, flip: true });
    k.prop('zoo_guenther', { at: 'guenther', dx: 60, dy: 34, s: 1.5, free: true, chew: k.t < s ? 1 : 0, turn: [[s, 0], [s + .25, .4], [s + .5, 1, 'back']], leg: [[h, 0], [h + .3, .1], [h2, 1]], lid: [[s, .42], [s + .55, .42], [s + .65, 1], [s + .8, .4]] });
    k.prop('flamingo', { at: 'teichrechts', dx: 90, dy: -40, s: 1.25, seed: 8, leg: 1, flip: true, color: '#ff8fae' });
    if (k.wt > j) { const u = cl((k.wt - j) / .52); k.prop('zoo_krone', { at: [1300, 975, 300], s: .3 + .7 * u }); k.prop('zoo_fisch', { at: [1250 + 60 * u, 940 - 250 * EASE.out(u), 330], rot: -80 + 46 * u }); }
    k.sfx('creak', s, .4); k.sfx('slide_up', h, .4); k.sfx('splash', j, .5); k.sfx('drip', h2, .5);
  });
  // 16 Blickwechsel
  S(11, 'zoo_b', { blur: 5 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.05], [k.d, 950, 535, 1.2]]); const o = k.w('Opa') - .2;
    k.prop('zoo_guenther', { at: gFace(1010, 480, 250), w: 6, free: true, ripple: 0, turn: [[0, 1], [o, 1], [o + .4, 1.38]], lx: [[o - .2, 0], [o, -.9]], lid: [[0, .4], [o + .5, .4], [o + .62, 1], [o + .78, .46]] });
  });
  const paar = (k, o = {}) => { k.actor('du14', { at: headAt(k, 'du14', 520, 640, 165), yaw: .4, look: [.8, -.1], arms: 'down', shadow: false, ...o.du }); opa(k, { at: headAt(k, 'opasteht', 1060, 540, 225), free: true, yaw: .42, look: [.8, -.05], shadow: false, ...o.opa }); };
  S([11, 'Opa', 2], 'zoo_c', { blur: 5 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.05], [k.d, 975, 535, 1.18]]);
    paar(k, { du: { emo: [[0, 'curious'], [.9, 'confused']], look: [[0, .9, -.1], [.7, .9, -.1], [.9, .7, -.7], [1.3, .7, -.7], [1.5, .9, 0]] }, opa: { emo: [[0, 'neutral'], [.5, 'deadpan']] } });
  });
  S([11, 'Dann'], 'zoo_b', { blur: 3 }, k => {
    k.freeze(true); const n = k.w('nickt'); k.cam([[0, 960, 500, 1.05], [k.d, 960, 500, 1.18]]);
    k.prop('zoo_guenther', { at: [840, 1290, 1120], w: 7, free: true, turn: 1.36, lx: -.8, leg: 1, nod: [[n - .12, 0], [n, -.25], [n + .35, 1.25], [n + .75, 1.25], [n + 1.05, 0]], lid: [[n, .42], [n + .3, .95], [n + .75, .95], [n + 1.05, .42]] }); k.sfx('creak', n, .35);
  });
  S(12, 'zoo_c', { blur: 5 }, k => {
    k.freeze(true); const n = k.w('nickt'); k.cam([[0, 960, 540, 1.1], [k.d, 975, 535, 1.2]]);
    paar(k, { du: { emo: [[0, 'curious'], [n + .5, 'confused']], look: [[0, .8, -.6], [n + .5, .9, 0], [n + .9, .8, -.6]] }, opa: { emo: [[0, 'neutral'], [n + .2, 'calm'], [n + .85, 'smug']], pitch: [[n - .1, 0], [n, -.25], [n + .35, 1], [n + .65, 1], [n + .95, 0]], lean: [[n, 0], [n + .35, 5], [n + .65, 5], [n + .95, 0]] } });
  });
  // 17 Ihr kennt euch?
  S(13, 'zoo_c', { blur: 6 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.04], [k.d, 960, 540, 1.12]]);
    k.actor('du14', { at: headAt(k, 'du14', 940, 555, 245), emo: 'confused', yaw: [[0, .5], [.45, .5], [.65, .25]], look: [[0, 1, 0], [.4, 1, 0], [.6, .7, -.6]], arms: [[0, 'down'], [k.w('kennt'), { L: [.24, .95, 'relax'], R: [.95, -.12, 'point'] }]], shadow: false });
  });
  S(14, 'zoo_c', { blur: 5 }, k => {
    k.freeze(true); k.mood('ende'); k.cam([[0, 975, 540, 1.08], [k.d, 980, 535, 1.2]]); const e = k.we('einund');
    paar(k, { du: { emo: [[0, 'confused'], [e + .1, 'shocked']], look: [[0, .7, -.7], [e + .1, .7, -.7]] }, opa: { emo: [[0, 'deadpan'], [e, 'smug']], yaw: [[0, .42], [.2, -.1], [e, -.1], [e + .3, .42]], look: [[0, .8, 0], [.2, -.5, .3], [e, -.5, .3], [e + .3, .9, 0]] } });
  });
  // 18 Zwanzig Minuten
  S(15, 'zoo_c', { blur: 6 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.04], [k.d, 975, 530, 1.18]]); opa(k, { at: headAt(k, 'opasteht', 900, 555, 245), free: true, shadow: false, yaw: .3, look: [.9, .05], emo: [[0, 'determined'], [k.w('zwanzig') - .05, 'annoyed']], arms: [[0, 'down'], [.12, { L: [.24, .95, 'relax'], R: [.96, -.1, 'point', 0, 'front'] }]] });
  });
  // 19 Schlussbild: Sie starren sich an
  S([15, 'Minuten'], 'zoo_a', { off: .1 }, k => {
    k.freeze(true); const h = k.d - 1.6; k.cam([[0, 1040, 540, 2.05], [.3, 1040, 540, 2.02], [h, 890, 610, 1.34], [k.d, 870, 602, 1.2, 'lin']]);
    flamingos(k, { g: false }); k.prop('pigeon', { at: [660, 290, 300], fly: 1, seed: 1 }); k.prop('pigeon', { at: [500, 220, 240], fly: 1, seed: 2 });
    k.prop('zoo_guenther', { at: [1240, 706, 312], w: 9, free: true, turn: 1.62, lx: -.8, ly: .25, leg: 1, lid: [[h + .5, .42], [h + .62, 1], [h + .78, .42]], ripple: 1 });
    k.actor('du14', { at: [440, 1000, 305], yaw: [[0, .6], [h, .6], [h + .25, 0]], look: [[0, .9, -.1], [h, .9, -.1], [h + .25, 0, 0]], emo: [[0, 'confused'], [h + .2, 'deadpan']], arms: [[0, 'down'], [h + .35, { L: [.7, .3, 'palm'], R: [.7, .3, 'palm'] }]] });
    opa(k, { at: [845, 985, 305], free: true, yaw: .62, look: [.95, -.35], emo: 'deadpan', arms: 'down', noblink: true });
  });
};
