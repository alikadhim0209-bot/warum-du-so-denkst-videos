// Kapitel 15 – Zu zweit: DU traegt, Opa haelt die Pause. Die Welt steht im ganzen Kapitel (k.freeze(true) ueberall).
const M = require('./_markt'), Z = require('./_zuzweit');
module.exports = (S, { P, EASE, rnd, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand }) => {
  M.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
  const A = Z.A, BL = 8, ZITTER = 'creak';
  // ---------- eigene Requisiten ----------
  P.reg('zuzweit_schuhe', (c, o, t) => { // Herrn Brandts Turnschuhe von vorn mit offenen, langen Schnuersenkeln
    for (const d of [-1, 1]) { c.save(); c.translate(d * 185, 0); c.rotate(d * .05);
      shape(c, rr(-90, -760, 180, 560, 26), '#2e9e57', { shW: 34 }); c.fillStyle = col('#ffffff'); c.fillRect(d > 0 ? 44 : -66, -754, 22, 540); shape(c, rr(-98, -236, 196, 44, 18), '#247c45', { lw: 8, shW: 12 });
      shape(c, smooth([[-128, -8], [-134, -78], [-104, -160], [-72, -214], [0, -226], [72, -214], [104, -160], [134, -78], [128, -8], [0, 6]]), '#ffffff', { shW: 40 });
      shape(c, smooth([[-46, -110], [-52, -226], [-30, -262], [30, -262], [52, -226], [46, -110]]), '#dfe6f2', { lw: 8, shW: 16 });
      shape(c, rr(-142, -26, 284, 46, 22), '#cfd6e6', { lw: 9, shW: 14 });
      for (let i = 0; i < 3; i++) { const y = -148 - i * 32, w = 58 - i * 3; line(c, [[-w, y + 8], [0, y - 4], [w, y + 8]], 25); line(c, [[-w, y + 8], [0, y - 4], [w, y + 8]], 13, '#ff3b4e'); }
      for (const q of [-1, 1]) { shape(c, smooth([[0, -236], [q * 40, -286], [q * 92, -280], [q * 94, -234], [q * 48, -216]]), '#ff3b4e', { lw: 8, shW: 14 }); line(c, [[0, -232], [q * 30, -170], [q * 74, -140]], 24); line(c, [[0, -232], [q * 30, -170], [q * 74, -140]], 12, '#ff3b4e'); }
      shape(c, ell(0, -236, 18, 17), '#ff3b4e', { lw: 7, sh: false }); c.restore(); } });
  P.reg('zuzweit_bremse', (c, o) => { // Rollstuhlrad gross mit Bremshebel; o.k 0 offen .. 1 fest
    const u = o.k || 0, metal = '#aab2cc';
    shape(c, rr(-470, -520, 1000, 150, 40), '#3d4a8f', { shW: 40 });
    line(c, [[-430, -380], [-430, 420]], 70); line(c, [[-430, -380], [-430, 420]], 46, metal); line(c, [[-430, -250], [430, -250]], 64); line(c, [[-430, -250], [430, -250]], 40, metal);
    c.beginPath(); c.arc(-60, 260, 420, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 112; c.stroke(); c.strokeStyle = col('#3a3c5e'); c.lineWidth = 84; c.stroke();
    c.beginPath(); c.arc(-60, 260, 432, -2.6, -.9); c.strokeStyle = col('#6a7090'); c.lineWidth = 20; c.stroke();
    c.beginPath(); c.arc(-60, 260, 330, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 40; c.stroke(); c.strokeStyle = col('#dfe4ee'); c.lineWidth = 20; c.stroke();
    for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6 + .1; line(c, [[-60, 260], [-60 + Math.cos(q) * 318, 260 + Math.sin(q) * 318]], 9, 'rgba(42,20,104,.75)'); }
    shape(c, ell(-60, 260, 62), metal, { shW: 24 }); shape(c, ell(-60, 260, 24), '#3a3c5e', { lw: 8, sh: false });
    // Bremsklotz am Reifen
    const bx = 288 - 34 * u, by = -118 + 26 * u; line(c, [[300, -232], [bx + 14, by]], 56); line(c, [[300, -232], [bx + 14, by]], 32, '#7c86a8'); c.save(); c.translate(bx, by); c.rotate(.86); shape(c, rr(-74, -8, 148, 50, 14), '#ff5a3c', { shW: 20 }); c.restore();
    // Hebel
    const a = -.62 + 1.12 * u, L = 330, hx = 300 + Math.sin(a) * L, hy = -240 - Math.cos(a) * L; line(c, [[300, -240], [hx, hy]], 60); line(c, [[300, -240], [hx, hy]], 36, metal); c.save(); c.translate(hx, hy); c.rotate(a); shape(c, rr(-38, -62, 76, 150, 36), '#e8453c', { shW: 26 }); c.restore();
    shape(c, ell(300, -240, 46), '#dfe4ee', { shW: 18 }); shape(c, ell(300, -240, 15), INK, { lw: 0, sh: false });
  });
  // ---------- Bausteine ----------
  const laster = k => Z.laster(k, 'strasse');
  const kapelle = (k, o = {}) => { if (o.trommel !== false && o.alle) M.band(k, 'buehne'); };
  const opaHinten = (k, o = {}) => M.opa(k, { at: 'hinten3', zitter: .25, emo: 'determined', ...o });
  const du = (k, o) => k.actor('du14', { emo: 'determined', ...o });
  // Wer noch auf dem Platz steht (markt_a, Blick wie Einstellung 4); weg = Namen, die DU schon geholt hat oder gerade traegt
  const REST = [['m19', 1190, 850, 'laugh', 'cheer'], ['zwilling1', 1300, 880, 'laugh', 'cheer'], ['zwilling2', 1395, 886, 'laugh', 'cheer'], ['brandt', 700, 850, 'annoyed', 'crossed'], ['m22', 565, 880, 'joy', 'wave'], ['m24', 420, 915, 'curious', 'eat'], ['m23', 1560, 935, 'star', 'up']];
  const rest = (k, weg = []) => {
    if (!weg.includes('kapelle')) M.band(k, 'buehne'); if (!weg.includes('karussell')) k.actor('karussell', { at: 'karussell', dx: -30, dy: -36, emo: 'joy', arms: 'wave', shadow: false });
    REST.forEach(([n, x, y, emo, arms]) => { if (!weg.includes(n)) k.actor(n, { at: [x, y, 56.5 + (y - 705) / 2.02], emo, arms }); });
    if (!weg.includes('jule14')) k.actor('jule14', { at: [250, 975, 190.2], yaw: .2, ...julePose }); };
  const steif = (k, n, o) => k.actor(n, { emo: 'joy', ...o });
  const julePose = { emo: 'laugh', arms: { L: [.24, .95, 'relax'], R: [.5, .1, 'grip', 0, 'front'] }, hold: { R: { p: 'markt_zuckerwatte', y: -24, s: 1.1 } } };
  const klappern = (k, t0, t1, v = .35, f = 7) => { for (let i = 0; t0 + i / f < t1; i++) k.sfx(i % 2 ? 'tick' : 'tock', t0 + i / f, v * (.7 + .3 * rnd(i))); };

  // 1 Du wischst dir uebers Gesicht
  S(1, 'markt_f', { blur: 6 }, k => {
    k.mood('ruhig'); k.freeze(true); const p = A(k, 'bordstein', 0, 42), g = k.w('Gesicht'); k.cam([[0, p.x + 50, p.y - 330, 1.8], [k.d, p.x + 45, p.y - 345, 1.98]]); // Fuesse auf der Strasse, Po auf der Kante
    k.sfx('swish', .3, .5); k.sfx('swish', g - .1, .5); k.sfx('shiver', 1.35, .3);
    du(k, { at: p, legs: 'sit', seat: 74, emo: [[0, 'cry'], [.75, 'tearsmile'], [1.55, 'determined']], yaw: [[0, -.1], [.3, .25], [.8, -.25], [1.3, .3]], pitch: [[0, .5], [1.2, 0]], crouch: 0, lean: [[0, 6], [1.3, 0]],
      arms: [[0, { L: [-.15, .72, 'relax', 0, 'front'], R: [-.85, -.42, 'fist', 0, 'front'] }], [.32, { L: [-.15, .72, 'relax', 0, 'front'], R: [-.2, -.5, 'fist', 0, 'front'] }], [.72, { L: [-.15, .72, 'relax', 0, 'front'], R: [-.8, -.46, 'fist', 0, 'front'] }], [1.05, { L: [-.15, .72, 'relax', 0, 'front'], R: [-.2, -.46, 'fist', 0, 'front'] }], [1.45, 'lap']] });
  });
  // 2 Aufstehen: erst aus Gewohnheit auf einem Bein
  S([1, 'Dann'], 'markt_f', k => {
    k.freeze(true); const p = A(k, 'bordstein', 0, 42), o = A(k, 'opa', -200); k.cam([[0, 840, 640, 1.24], [k.d, 840, 645, 1.32]]);
    k.sfx('streng', .15, .4); k.sfx('boing', .55, .4);
    M.opa(k, { at: o, yaw: -.5, emo: [[0, 'smile'], [1, 'curious']], zitter: .25, look: [-.6, .1], tilt: [[0, 0], [1.1, 5]] });
    du(k, { at: p, legs: [[0, 'sit'], [.22, 'crouch'], [.5, 'oneleg']], seat: 74, yaw: [[0, .1], [.5, .35]], arms: [[0, 'lap'], [.2, 'balance'], [1.1, 'fist'], [1.1, 'balance']], emo: [[0, 'determined'], [.95, 'surprised']], pitch: [[0, 0], [.9, 0], [1.15, .55]], look: [[0, .4, 0], [1.1, -.2, 1]], lean: [[0, 12], [.45, -4], [.8, 0]] });
  });
  // 3 Beide Fuesse auf den Boden
  S([1, 'Auf', 2], 'markt_f', { blur: 5 }, k => {
    k.freeze(true); const b = k.w('beiden') + .08; k.cam([[0, 960, 700, 1.25], [k.d, 960, 730, 1.4]]); k.sfx('thud', b, .9); k.sfx('ding', b + .22, .5); k.shake(b, .22, 9);
    du(k, { at: [960, 945, 980], legs: [[0, 'oneleg'], [b - .16, 'stand']], arms: 'hips', noidle: true });
    k.fx('dust', { x: 1090, y: 940, t0: b, s: 1.6, free: true });
  });
  // 4 Zwoelf Leute: Blick ueber den Platz
  S(2, 'markt_a', k => {
    k.freeze(true); k.cam([[0, 960, 640, 1.08], [k.d, 960, 660, 1.2]]); k.sfx('suspense_hit', .1, .4); laster(k);
    rest(k);
    M.opa(k, { at: [1130, 1120, 285], back: true, zitter: .2, tilt: k.kf([[0, 0], [.6, 0], [.85, -7], [1.1, 0]]) }); du(k, { at: [800, 1120, 285], back: true, arms: [[0, 'down'], [.6, 'hips']], tilt: [[0, -5], [.5, 5]] });
    Z.noch(k, 12); k.sfx('ding', 0, .4);
  });
  // 5 Du traegst, Opa haelt
  S([2, 'Du'], 'markt_a', { blur: 4 }, k => {
    k.freeze(true); const o = k.w('Opa') - .1, h = k.w('hält'); k.cam([[0, 640, 640, 1.42], [o - .05, 660, 640, 1.45], [o + .28, 1340, 640, 1.5], [k.d, 1340, 630, 1.6]]);
    k.sfx('streng', .1, .6); k.sfx('whoosh', o, .5); k.sfx('knock', h, .8); k.sfx('knock', h + .1, .8); k.shake(h, .2, 7);
    Z.trag(k, 'm22', [560, 1170, 400], { u: EASE.back(Math.min(1, Math.max(0, (k.t - .05) / .4))), who: { arms: 'wave' }, st: { legs: 'wide', yaw: .4 } });
    M.opa(k, { at: [1340, 1170, 400], yaw: -.15, dy: [[0, -26], [h - .06, -34], [h, 0, 'in']], crouch: [[h, 0], [h + .08, .5], [h + .3, 0]], emo: [[0, 'neutral'], [h, 'determined']], zitter: k.t > h ? .15 : 0 });
    k.fx('dust', { x: 1230, y: 1175, t0: h, s: 1.3, free: true }); k.fx('dust', { x: 1450, y: 1175, t0: h, s: 1.3, free: true });
  });
  // 6 Doppelt so schnell: hin, her, hin
  S(3, 'markt_a', k => {
    k.freeze(true); k.cam([[0, 960, 640, 1.18], [k.d, 960, 640, 1.24]]); laster(k); rest(k, k.t < 1.5 ? ['m22'] : ['m22', 'm24']); // m24 verschwindet, waehrend DU vor ihm vorbeirennt
    const a = .92, b = 1.02, c = 1.62, d = 1.7; [0, b, d].forEach(q => k.sfx('whoosh2', q + .1, .7)); for (let i = 0; i < 14; i++) k.sfx('thud', i * .175, .16); k.sfx('plopp', a, .5); k.sfx('plopp', 2.4, .5);
    const x = k.kf([[0, 120], [a, 1880, 'lin'], [b, 1880], [c, 60, 'lin'], [d, 60], [k.d + .02, 1850, 'lin']]);
    opaHinten(k, { s: 1.25, yaw: k.kf([[0, -.7], [a, .7, 'lin'], [b, .7], [c, -.7, 'lin'], [d, -.7], [k.d, .7, 'lin']]), emo: 'smile' });
    const at = [x, 1030, 300]; if (k.t < a) Z.trag(k, 'm22', at, { who: { arms: 'wave' }, st: { legs: 'run', freq: 4.4, lean: 12, emo: 'determined' } }); else if (k.t < d) { if (k.t > b) du(k, { at, legs: 'run', freq: 4.8, yaw: -.8, lean: -14, arms: 'run', emo: 'determined' }); } else Z.trag(k, 'm24', at, { who: { arms: 'eat', emo: 'curious' }, st: { legs: 'run', freq: 4.4, lean: 12, emo: 'determined' } });
    if (k.t < a || k.t > b) { const r = k.t > b && k.t < d; k.fx('whoosh', { x: x + (r ? 170 : -270), y: 830, ang: r ? 180 : 0, len: 230, n: 4, gap: 52, free: true }); }
    Z.noch(k, 12, 11, a);
  });
  // 7 Der Karussellmann
  S([3, 'Der'], 'markt_a', { blur: 2 }, k => {
    k.freeze(true); const p = { ...A(k, 'karussell', -190, 150), ppm: 262 }, h = .42; k.cam([[0, p.x + 40, p.y - 215, 1.62], [k.d, p.x + 95, p.y - 225, 1.7]]); k.sfx('streng', h, .6); k.sfx('swish', h + .1, .5); k.hopSfx(.9, k.d, 3, .2); rest(k, ['m22', 'm24', 'm23', 'karussell', 'zwilling1', 'zwilling2']);
    const u = EASE.io(Math.min(1, Math.max(0, (k.t - h) / .4)));
    if (k.t < h) { steif(k, 'karussell', { at: { ...p, x: p.x + 135 }, arms: 'wave' }); du(k, { at: p, dx: [[0, -420], [.3, 0, 'out']], legs: [[0, 'run'], [.3, 'stand']], freq: 4, yaw: .7, arms: [[0, 'run'], [.24, 'reach']], emo: 'curious' }); }
    else Z.trag(k, 'karussell', { ...p, x: p.x + k.kf([[.85, 0], [1.7, 420, 'in']]) }, { u, sx: 190, who: { arms: 'wave' }, st: { legs: k.t > .85 ? 'walk' : 'wide', freq: 3 } });
    Z.noch(k, 10, 9, h + .2);
  });
  // 8 Die Zwillinge: einer links, einer rechts
  S([3, 'Die', 1], 'markt_a', { blur: 2 }, k => {
    k.freeze(true); k.cam([[0, 960, 640, 1.3], [k.d, 960, 620, 1.36]]); k.sfx('squeak', .1, .4); k.hopSfx(0, k.d, 3, .25); laster(k); rest(k, ['m22', 'm24', 'karussell', 'zwilling1', 'zwilling2']);
    const R = k.R, rel = (1.2 / R.unitsTall(R.BUILDS.kid)) / (1.7 / R.unitsTall(R.BUILDS.teen)), z = (c, n, d) => { const kp = R.Look.freeze; R.Look.freeze = 1; c.save(); c.translate(d * 66, -92); c.scale(rel, rel); R.drawChar(c, k.E.cast[n], { emo: 'joy', arms: 'up', rot: d * 90, noidle: true, noblink: true, freezeFace: true }, 0); c.restore(); R.Look.freeze = kp; };
    du(k, { at: [[0, [960, 930, 250]], [k.d, [960, 1150, 400], 'lin']], legs: 'walk', freq: 3, tilt: Math.sin(k.t * 9.4) * 4, emo: [[0, 'proud'], [.7, 'smug']], arms: { L: [.12, .42, 'fist', 0, 'front'], R: [.12, .42, 'fist', 0, 'front'] }, mid: c => { z(c, 'zwilling1', -1); z(c, 'zwilling2', 1); } });
    Z.noch(k, 9, 7, .35);
  });
  // 9 Herr Brandt
  S([3, 'Herr'], 'markt_a', { blur: 3 }, k => {
    k.freeze(true); k.cam([[0, 1130, 560, 1.3], [k.d, 1120, 640, 1.5]]); k.sfx('knock', .05, .3); rest(k, ['m22', 'm24', 'karussell', 'zwilling1', 'zwilling2', 'brandt', 'm19']);
    steif(k, 'brandt', { at: [1240, 1080, 400], emo: 'annoyed', arms: 'crossed', yaw: -.15 });
    du(k, { at: [870, 1080, 400], dx: [[0, -160], [.3, 0, 'out']], legs: [[0, 'walk'], [.3, 'stand']], freq: 4, yaw: .6, pitch: [[0, -.5], [.45, -.5], [.7, .6]], look: [[0, .6, -.6], [.5, .6, -.6], [.7, .5, 1]], emo: [[0, 'neutral'], [.5, 'smug']], arms: 'hips' });
  });
  // 10 ... die Schnuersenkel laesst du in Ruhe
  S([3, 'Schnürsenkel'], 'markt_a', { blur: 7 }, k => {
    k.freeze(true); const l = k.w('lässt') + .1; k.cam([[0, 960, 540, 1.06], [k.d, 975, 540, 1.1]]); k.sfx('suspense_hit', .05, .4); k.sfx('swish', l, .5); k.sfx('squeak', .3, .25);
    k.prop('zuzweit_schuhe', { at: [600, 960, 420], s: 1.15, shadow: 330 });
    du(k, { at: [1330, 1010, 560], legs: 'crouch', yaw: [[0, -.55], [l + .3, -.55], [l + .55, 0]], pitch: [[0, .3], [l + .3, .2], [l + .6, 0]], look: [[0, -1, .7], [l + .3, -1, .7], [l + .5, 0, 0]], emo: [[0, 'star'], [l - .05, 'worried'], [l + .35, 'smug']], tilt: [[l, 0], [l + .15, 6], [l + .3, -6], [l + .45, 0]],
      arms: [[0, { L: [.95, .42, 'open', 0, 'front'], R: [.1, .75, 'relax'] }], [.25, { L: [1.02, .5, 'grip', 0, 'front'], R: [.1, .75, 'relax'] }], [.42, { L: [.98, .42, 'open', 0, 'front'], R: [.1, .75, 'relax'] }], [l, { L: [-.15, .1, 'fist', 0, 'front'], R: [-.15, .1, 'fist', 0, 'front'] }]] });
  });
  // 11 Akkordeon: Opas Vorschlag
  S(4, 'markt_d', { blur: 2 }, k => {
    k.freeze(true); const p = A(k, 'mitte', -130, 60, 1.05), o = A(k, 'rechts', -90, 60, 1.05), n = k.w('kannst'); k.cam([[0, 1000, 640, 1.14], [k.d, 1020, 625, 1.24]]); k.sfx('streng', .15, .5); klappern(k, .4, k.d, .12, 5);
    steif(k, 'akkordeon', { at: p, emo: 'laugh', tilt: -6, yaw: .1, front: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 110); P.draw(c, 'markt_akkordeon', {}, .4); c.restore(); }, arms: { L: [.2, .62, 'grip', 0, 'front'], R: [.2, .62, 'grip', 0, 'front'] } });
    du(k, { at: { ...p, x: p.x - 330 }, legs: [[0, 'lunge'], [n, 'stand']], yaw: .6, lean: [[0, 8], [.4, 14], [.8, 6], [n, 0]], arms: { L: [-1.1, .3, 'open', 0, 'front'], R: [.95, .3, 'open', 0, 'front'] }, emo: [[0, 'strain'], [n - .1, 'surprised']], look: [[0, .5, .4], [n - .1, 1, -.1]] });
    M.opa(k, { at: o, yaw: -.5, emo: 'deadpan', zitter: .25, look: [[0, -.9, .1], [n + .2, -.4, 0]] }); Z.noch(k, 3);
  });
  S(5, 'markt_d', { blur: BL }, k => { k.freeze(true); k.cam([[0, 960, 466, 1.3], [k.d, 960, 460, 1.37]]); k.sfx('gasp', 0, .3);
    steif(k, 'akkordeon', { at: [1530, 1330, 620], emo: 'laugh', yaw: -.2 }); du(k, { at: [900, 1330, 640], yaw: .45, look: [.7, 0], emo: [[0, 'shocked'], [.3, 'annoyed']], lean: [[0, -8], [.2, 6]], arms: 'hips' }); });
  S(6, 'markt_d', { blur: BL }, k => { k.freeze(true); k.cam([[0, 960, 480, 1.36], [k.d, 960, 470, 1.5]]); const e = k.le(6); k.sfx('tick', e + .1, .3);
    M.opa(k, { at: [960, 1330, 640], yaw: [[0, -.35], [e - .1, -.35], [e + .1, .1]], look: [[0, -.7, 0], [e - .1, -.7, 0], [e + .12, .8, -.5]], emo: [[0, 'deadpan'], [e - .3, 'smug']], zitter: .3 }); });
  // 14 Beim vorletzten: die Kruecken zittern
  S(7, 'markt_a', { blur: 2 }, k => {
    k.freeze(true); k.cam([[0, 930, 650, 1.12], [k.d, 1010, 670, 1.26]]); const s = .75; k.hopSfx(0, s, 3, .3); klappern(k, .5, k.d, .2);
    M.opa(k, { at: [1370, 1090, 360], yaw: -.3, zitter: 1.2, emo: 'tired', look: [-.5, .4] });
    Z.trag(k, 'tuba', [[0, [420, 1100, 360]], [s, [760, 1100, 360], 'out']], { kopf: -1, x: 40, who: { emo: 'happy' }, ty: -190, st: { legs: k.t < s ? 'walk' : 'stand', emo: k.t < s + .1 ? 'strain' : 'worried', look: k.kf([[0, .2, 0], [s, 1, 1]]), yaw: .5, crouch: .15 } }); Z.noch(k, 2);
  });
  S([7, 'seine'], 'markt_a', { blur: 8 }, k => { k.freeze(true); k.cam([[0, 960, 640, 1.25], [k.d, 960, 660, 1.4]]); klappern(k, 0, k.d, .6, 9); k.sfx(ZITTER, .2, .5);
    M.opa(k, { at: [960, 930, 800], zitter: 1.5, yaw: 0 }); for (const d of [-1, 1]) k.draw(c => { for (let i = 0; i < 3; i++) { const q = 26 + i * 20, a = Math.sin(k.t * 40 + i) * 3; line(c, [[960 + d * (300 + q + a), 900 - i * 26], [960 + d * (326 + q + a), 915 - i * 26]], 9, '#ffffff'); } }, true); });
  S(8, 'markt_a', { blur: BL }, k => { k.freeze(true); k.cam([[0, 960, 464, 1.28], [k.d, 960, 460, 1.35]]);
    Z.trag(k, 'tuba', [980, 1330, 640], { kopf: -1, x: 40, ty: -150, who: { emo: 'happy' }, st: { legs: 'stand', yaw: .4, emo: 'worried', look: [.8, .2], lean: 0 } }); });
  S(9, 'markt_a', { blur: BL }, k => { k.freeze(true); k.cam([[0, 960, 480, 1.45], [k.d, 960, 470, 1.55]]); klappern(k, 0, k.d, .3, 8);
    const o = M.opa(k, { at: [960, 1330, 640], yaw: -.3, look: [-.6, 0], zitter: 1, emo: [[0, 'strain'], [k.le(9) - .1, 'deadpan']] }); k.fx('sweatfly', { x: o.head[0] + 40, y: o.head[1] - 90, r: 190, free: true }); });
  S(10, 'markt_a', { blur: 3 }, k => { k.freeze(true); k.cam([[0, 1000, 560, 1.3], [k.d, 1010, 545, 1.42]]); klappern(k, 0, k.d, .22); k.sfx('tick', 1.9, .4);
    M.opa(k, { at: [1340, 1140, 460], yaw: -.45, zitter: 1.2, emo: [[0, 'awkward'], [k.w('Stunde'), 'neutral']], look: [[0, -.8, 0], [k.w('Stunde'), .8, -.6]] });
    Z.trag(k, 'tuba', [690, 1140, 460], { kopf: -1, x: 40, who: { emo: 'happy' }, ty: -170, st: { legs: 'stand', yaw: .55, emo: [[0, 'annoyed'], [k.w('halben'), 'worried']], look: [.9, 0], lean: k.kf([[0, 0], [.5, 5], [1.2, 0], [1.6, 6]]) } }); });
  S(11, 'markt_a', { blur: BL }, k => { k.freeze(true); k.cam([[0, 960, 480, 1.4], [k.d, 960, 465, 1.6]]); const e = k.le(11); klappern(k, 0, k.d, .22, 8); k.sfx('drip', e + .15, .5);
    M.opa(k, { at: [960, 1330, 640], yaw: -.25, look: [-.6, 0], zitter: .9, emo: [[0, 'deadpan'], [k.w('gestimmt') - .1, 'smug']], tilt: [[0, 0], [.5, 4], [1.2, -2]] });
    k.prop('zuzweit_tropfen', { at: [815, 330, 500], dy: [[e, 0], [e + .45, 150, 'in']], free: true, alpha: [[e - .3, 0], [e - .2, 1], [e + .4, 1], [e + .5, 0]] }); });
  // 20 Jule, ganz allein auf dem leeren Platz
  S(12, 'markt_d', k => {
    k.freeze(true); const j = A(k, 'jule', 40, 20), g = k.w('Letzte') - .35; k.cam([[0, j.x - 120, 600, 1.12], [k.d, j.x - 60, 580, 1.4]]); k.sfx('heart', .4, .35);
    if (k.t < g) { k.actor('jule14', { at: j, yaw: -.1, ...julePose }); du(k, { at: { ...j, x: j.x - 250 }, dx: [[0, -330], [g - .3, 0, 'out']], legs: [[0, 'walk'], [g - .35, 'stand']], freq: 2.2, yaw: .6, emo: 'touched', arms: [[0, 'walk'], [g - .4, { L: [-.8, .4, 'open', 0, 'front'], R: [.8, .3, 'open', 0, 'front'] }]], look: [.7, .1] }); }
    else Z.trag(k, 'jule14', { ...j, x: j.x - 250 + k.kf([[g, 0], [g + .9, 130]]) }, { u: EASE.io(Math.min(1, (k.t - g) / .75)), rot: 72, sx: 250, ty: -205, x: -20, who: { ...julePose, yaw: -.1 }, st: { legs: 'stand', yaw: .5, emo: 'touched', look: [.6, .5], lean: -4 } });
    Z.noch(k, 1);
  });
  // 21 Sie lacht noch
  S([12, 'Sie'], 'markt_d', { blur: 6 }, k => {
    k.freeze(true); k.cam([[0, 1000, 470, 1.27], [k.d, 1040, 462, 1.34]]); k.hopSfx(.2, k.d, 1.6, .12);
    Z.trag(k, 'jule14', [[0, [800, 1230, 600]], [k.d, [900, 1230, 600], 'lin']], { rot: 66, ty: -180, x: 0, who: julePose, st: { freq: 1.8, legs: 'walk', yaw: .45, emo: 'touched', look: [.8, .6], pitch: .2, lean: -4 } });
  });
  // 22 Ganz vorsichtig ins Blumenbeet
  S([12, 'Du', 2], 'markt_e', k => {
    k.freeze(true); const b = A(k, 'beet', 0, 4), s = k.w('vorsichtig') + .35, z = k.w('Blumenbeet'); k.cam([[0, b.x - 170, b.y - 175, 1.7], [k.d, b.x - 60, b.y - 190, 2.05]]); k.sfx('swish', s - .1, .25); k.sfx('ding', z, .4); Z.reihen(k); const v = { x: b.x - 165, y: b.y + 82, ppm: 220 }; // DU steht vor der Beetkante
    const u = 1 - EASE.io(Math.min(1, Math.max(0, (k.t - s + .55) / .6)));
    const h0 = s + .05, h1 = z + .06; // aufrecht -> ueber die Kante -> ins Beet
    if (k.t < h0) { k.fg(); Z.trag(k, 'jule14', { ...v, x: v.x + k.kf([[0, -170], [s - .5, 0]]) }, { u, rot: 72, sx: 240, x: -20, who: julePose, st: { legs: k.t < s - .5 ? 'walk' : 'stand', freq: 1.8, yaw: .5, emo: 'touched', look: [.7, .4] } }); }
    else {
      const R = k.R, ds = v.ppm * 1.7 / R.unitsTall(R.BUILDS.teen), q = EASE.io(Math.min(1, (k.t - h0) / (h1 - h0))), j = { x: v.x + 240 * ds + (b.x - v.x - 240 * ds) * q, y: v.y + (b.y - v.y) * q - Math.sin(q * Math.PI) * 78, ppm: v.ppm + (b.ppm - v.ppm) * q }, jule = () => k.actor('jule14', { at: j, ...julePose, shadow: q >= 1 });
      if (q > .55) { jule(); k.fg(); } else { k.fg(); jule(); }
      du(k, { at: v, dx: [[h1 + .05, 0], [h1 + .4, -50]], yaw: .5, emo: 'touched', look: [.7, 0], lean: [[h0, 0], [h0 + .2, 7], [h1 + .25, 0]], arms: [[0, { L: [-.4, .5, 'open', 0, 'front'], R: [.95, .1, 'open', 0, 'front'] }], [h1 + .1, 'behind']] });
    }
  });
  // 23 Durchzaehlen
  S([12, 'zählst'], 'markt_e', { off: -.15 }, k => {
    k.freeze(true); const b = A(k, 'beet', 0, 4), z = k.w('Dreiundvierzig'); k.cam([[0, 560, 670, 1.46], [z - .35, 1150, 670, 1.46], [z + .1, b.x - 160, b.y - 160, 1.7], [k.d, b.x - 150, b.y - 160, 1.8]]); const r = Z.reihen(k);
    ['zwilling1', 'zwilling2', 'brandt'].forEach((n, i) => { const t = .75 + i * .22; k.fx('mark', { at: [r[n].head[0], r[n].top - 26], ch: String(40 + i), t0: t, dur: .5, size: 84, rot: 3, free: true }); k.sfx('tick', t, .6); });
    k.actor('jule14', { at: b, ...julePose }); k.fg(); du(k, { at: { ...b, x: b.x - 285, y: b.y + 86, ppm: 221 }, yaw: [[0, -.7], [z - .25, -.7], [z, .5]], look: [[0, -.8, 0], [z, .7, 0]], arms: [[0, 'pointL'], [z - .15, 'point']], emo: [[0, 'think'], [z, 'happy']] });
    k.fx('mark', { at: [b.x, b.y - b.ppm * 1.62], ch: '43', t0: z, size: 120, rot: 3, free: true }); k.sfx('tada', z, .35); k.sfx('ding', z, .7);
  });
  // 24 Die Bergstrasse hoch
  S(13, 'markt_b', k => {
    k.freeze(true); k.cam([[0, 1040, 640, 1.08], [k.d, 1060, 560, 1.22]]); k.sfx('whoosh2', 0, .6); for (let i = 0; i < 9; i++) k.sfx('thud', i * .15, .22); Z.laster(k, A(k, 'laster', -110)); k.prop('sparks', { at: A(k, 'laster', -230), s: 1.5 });
    du(k, { at: [[0, [1330, 1290, 380]], [k.d, [1190, 640, 110], 'out']], back: true, legs: 'run', freq: 4.6, arms: 'run', lean: 4 });
  });
  // 25 Rollstuhl holen
  S([13, 'und'], 'markt_c', k => {
    k.freeze(true); const g = .72, w = .98, p = A(k, 'opa', 190, 60, 1.12); k.cam([[0, 1060, 640, 1.18], [g, 1090, 660, 1.3], [k.d, 1010, 620, 1.12]]); for (let i = 0; i < 5; i++) k.sfx('thud', i * .15, .25); k.sfx('metal', g, .5); k.sfx('whoosh2', w, .7); k.sfx('squeak', w + .1, .4);
    k.prop('zuzweit_lasterheck', { at: A(k, 'unten', -75, 4), s: Z.TR * .95 });
    const path = [[w, p], [k.d, A(k, 'strasse', 20, 40), 'in']];
    if (k.t < g) du(k, { at: [[0, A(k, 'strasse', 60, 40)], [g - .05, { ...p, x: p.x + 175, y: p.y + 10 }, 'lin']], legs: 'run', freq: 4.4, arms: 'run', emo: 'determined', yaw: .1 });
    k.prop('wheelchair', { at: k.t < w ? p : k._at(path, k.t), rot: [[g, 0], [g + .08, -4], [g + .18, 3], [g + .26, 0]], free: k.t >= g, shadow: 150 });
    if (k.t >= g) du(k, { at: k.t < w ? { ...p, y: p.y + 22, x: p.x + k.kf([[g, 150], [g + .14, 0, 'out']]) } : [[w, { ...p, y: p.y + 22 }], [k.d, A(k, 'strasse', 20, 47), 'in']], back: true, legs: k.t < w ? 'crouch' : 'run', freq: 4.6, arms: { L: [.15, .5, 'fist', 0, 'back'], R: [.15, .5, 'fist', 0, 'back'] } });
    k.fx('dust', { x: p.x, y: p.y + 14, t0: w + .05, s: 1.7, free: true });
  });
  // 26 Opa wartet an der Hecke
  S([13, 'Opa'], 'markt_e', k => {
    k.freeze(true); k.cam([[0, 735, 680, 1.2], [k.d, 745, 700, 1.42]]); Z.reihen(k); k.actor('jule14', { at: A(k, 'beet', 0, 4), ...julePose }); k.fg(); klappern(k, 0, k.d, .22, 7);
    M.opa(k, { at: A(k, 'mitte', -90, 130, 1.42), yaw: [[0, 0], [.5, -.45], [1.6, -.45], [2, 0]], look: [[0, 0, 0], [.6, -.9, -.2], [1.7, -.9, -.2], [2, 0, .3]], zitter: [[0, .8]][0][1], emo: [[0, 'worried'], [1.6, 'tired']], crouch: [[0, 0], [1.6, 0], [1.8, .35], [2.1, .05]] });
  });
  // 27 Sein Bein zittert, die Kruecken klappern
  S([13, 'Sein'], 'markt_e', { blur: 7 }, k => {
    k.freeze(true); const h = k.w('Krücken') + .35; k.cam([[0, 860, 900, 2.1], [h - .3, 880, 890, 2.2], [h + .3, 960, 360, 1.5], [k.d, 960, 350, 1.6]]); klappern(k, 0, k.d, .6, 10); k.sfx(ZITTER, .4, .5); k.sfx('streng', h + .3, .5); k.sfx('heart', h + .5, .5);
    const j = Math.sin(k.t * 47) * 5, o = M.opa(k, { at: [960, 1010, 560], zitter: 1.7, dx: j, crouch: .12 + .08 * Math.sin(k.t * 31), emo: 'strain', yaw: 0 }); k.fx('sweatfly', { x: o.head[0], y: o.head[1] - 60, r: 190, free: true });
    k.draw(c => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) line(c, [[960 + d * (232 + i * 20 + j), 985 - i * 24], [960 + d * (256 + i * 20 + j), 1000 - i * 24]], 8, '#ffffff'); }, true);
  });
  // 28 Der Stuhl kommt
  const stuhl = (k, x, o = {}) => k.prop('wheelchair', { at: [x, 1000, 400], yaw: .8, wheel: o.wheel || 0, shadow: 170, free: true });
  S([13, 'Du', 2], 'markt_e', { blur: 3 }, k => {
    k.freeze(true); const a = .85, x = k.kf([[0, -150], [a, 890, 'out']]); k.cam([[0, 960, 640, 1.2], [k.d, 850, 622, 1.26]]); k.sfx('whoosh', 0, .6); k.sfx('skid', .45, .5); k.sfx('thud', a, .4); klappern(k, 0, k.d, .35, 8); Z.reihen(k);
    M.opa(k, { at: [1130, 1015, 400], yaw: [[0, .5], [.35, -.6], [1.2, -.5]], zitter: 1.3, emo: [[0, 'strain'], [.4, 'surprised'], [1.1, 'smile']], look: [[0, 0, 0], [.4, -.9, 0]] });
    du(k, { at: [x - 362, 1000, 400], legs: [[0, 'run'], [a - .1, 'lunge'], [a + .4, 'stand']], freq: 4.4, yaw: .8, lean: [[0, 16], [a, -10], [a + .35, 4]], arms: { L: [.12, .86, 'relax', 0, 'mid'], R: [.8, -.5, 'fist', 0, 'front'] }, emo: [[0, 'determined'], [a + .4, 'tired']] }); stuhl(k, x, { wheel: x / 118 });
    k.fx('dust', { x: x - 60, y: 1000, t0: a - .3, s: 1.5, free: true });
  });
  // 29 Die Bremse. Zweimal.
  S([13, 'Du', 3], 'markt_e', { blur: 9 }, k => {
    k.freeze(true); const a = k.w('an') + .02, b = k.w('Zweimal') + .22, u = k.kf([[0, 0], [a - .14, 0], [a, 1, 'in'], [b - .3, 1], [b - .16, .72], [b, 1.12, 'in'], [b + .1, 1]]); k.cam([[0, 960, 540, 1.04], [b - .1, 980, 500, 1.2], [b, 980, 500, 1.26], [k.d, 980, 500, 1.3]]); k.sfx('click', a, 1); k.sfx('metal', a, .3); k.sfx('click', b, 1); k.sfx('metal', b, .4); k.shake(a, .14, 7); k.shake(b, .16, 10);
    k.prop('zuzweit_bremse', { at: [900, 760, 400], k: u, free: true });
    k.draw(c => { const an = -.62 + 1.12 * u, off = k.kf([[0, -300], [.35, 0, 'out'], [9, 0]]), hx = 900 + 300 + Math.sin(an) * 330 + off, hy = 760 - 240 - Math.cos(an) * 330 + off * .3; tube(c, [-120, -40], [420, -60 + hy * .3], [hx - 96, hy - 26], 150, '#1f9d8f'); c.save(); c.translate(hx, hy); c.scale(2.7, 2.7); hand(c, 'grip', 0, 0, .25, -1, 1.15, '#e9b48a'); c.restore(); }, true);
    for (const [q, m] of [[a, 1], [b, 1.35]]) k.draw(c => { const v = (k.t - q) / .26; if (v < 0 || v > 1) return; for (let i = 0; i < 7; i++) { const w = -1.9 + i * .52, r0 = (90 + v * 60) * m, r1 = r0 + 60 * m * (1 - v); line(c, [[1165 + Math.cos(w) * r0, 660 + Math.sin(w) * r0], [1165 + Math.cos(w) * r1, 660 + Math.sin(w) * r1]], 22, INK); line(c, [[1165 + Math.cos(w) * r0, 660 + Math.sin(w) * r0], [1165 + Math.cos(w) * r1, 660 + Math.sin(w) * r1]], 11, '#ffd23e'); } }, true);
  });
  // 30 Setz dich hin, Opa.
  S(14, 'markt_e', { blur: 4 }, k => {
    k.mood('gross'); k.freeze(true); k.cam([[0, 840, 560, 1.24], [k.d, 830, 545, 1.34]]); Z.reihen(k); klappern(k, 0, k.d, .12, 6);
    M.opa(k, { at: [1185, 1060, 460], yaw: [[0, .4], [.35, -.5]], look: [-.8, -.1], zitter: 1, emo: [[0, 'tired'], [.8, 'surprised']] });
    du(k, { at: [488, 1050, 460], yaw: .5, look: [.8, 0], emo: 'touched', arms: { L: [.12, .86, 'relax', 0, 'mid'], R: [.8, -.5, 'fist', 0, 'front'] } }); k.prop('wheelchair', { at: [905, 1050, 460], yaw: .8, free: true, shadow: 170 });
  });
  S(14, 'markt_e', { blur: 10, off: 1.5 }, k => { k.freeze(true); k.cam([[0, 960, 480, 1.5], [k.d, 960, 475, 1.56]]); k.sfx('heart', .15, .4); M.opa(k, { at: [980, 1330, 640], yaw: -.3, look: [-.6, -.1], zitter: .8, emo: 'surprised' }); });
  S(15, 'markt_e', { blur: 10 }, k => { k.freeze(true); k.cam([[0, 960, 464, 1.32], [k.d, 960, 460, 1.38]]); du(k, { at: [940, 1330, 640], yaw: .3, look: [.6, .05], emo: [[0, 'touched'], [k.w('gemütlicher'), 'tearsmile']], tilt: [[0, 0], [.5, 5]] }); });
  S(15, 'markt_e', { blur: 10, off: 1.25 }, k => { k.freeze(true); k.cam([[0, 960, 480, 1.5], [k.d, 960, 470, 1.62]]); k.sfx('heart', .1, .4); k.sfx('heart', .7, .4); M.opa(k, { at: [980, 1330, 640], yaw: [[0, -.3], [.8, -.15]], look: [[0, -.6, -.1], [.8, -.3, .3]], zitter: .5, emo: [[0, 'touched'], [.4, 'tearsmile']] }); });
  // 34 Noch einmal ueber den stillen Platz
  S(16, 'markt_a', k => {
    k.freeze(true); k.cam([[0, 960, 600, 1.16], [k.d, 960, 545, 1.0]]); k.sfx('wind', 0, .35); laster(k); k.prop('sparks', { at: 'strasse', dx: -60, s: .9 }); k.prop('pigeon', { at: [1210, 330, 300], fly: 1, s: .8 }); k.prop('pigeon', { at: [1330, 270, 300], fly: 1, s: .6, seed: 2 });
    k.prop('balloon', { at: [1240, 330 + 260, 260], color: '#ff5d73' }); k.prop('balloon', { at: [690, 520, 230], color: '#ffd23e', seed: 2 });
    M.opa(k, { at: [560, 1085, 330], back: true, zitter: .5, tilt: k.kf([[0, -6], [1.8, 6]]) }); k.fx('glow', { x: 960, y: 420, r: 700, a: .22, rgb: '255,230,180' });
  });
  // 35 Zwei Zentimeter
  S([16, 'Dann'], 'markt_e', { blur: 9 }, k => {
    k.freeze(true); const h = k.w('hebt') + .1, z = k.w('Zwei'); k.cam([[0, 960, 580, 1.16], [h, 910, 566, 1.23], [k.d, 890, 550, 1.29]]); k.sfx('tick', z, .7); klappern(k, 0, h, .15, 6);
    const lift = k.kf([[h, 0], [h + .7, .24]]), auf = k.t > h - .12;
    M.opa(k, { at: [980, 1230, 620], yaw: -.2, look: [[0, 0, 0], [h, -.4, .3]], zitter: .12, emo: [[0, 'touched'], [z - .1, 'smug']], tilt: [[z, 0], [z + .4, 4]], arms: { L: [.36 + lift * .3, .64 - lift, auf ? 'palm' : 'fist', 0, 'front'], R: [.34, .66, 'fist', 0, 'front'] },
      hold: { R: { p: 'crutch', under: true, len: 212, worn: 1, rot: -5 } }, mid: c => { c.save(); c.translate(-144, -192); c.rotate(.09); P.draw(c, 'crutch', { len: 212, worn: 1 }); c.restore(); } });
    k.text('2 cm', { at: [375, 800], size: 120, t0: z, t1: z + 1.6, color: '#ffd23e', rot: -4 });
  });
  // 36 Und setzt sich
  S(17, 'markt_e', { blur: 3 }, k => {
    k.freeze(true); const e = k.d; k.cam([[0, 800, 610, 1.18], [e, 800, 606, 1.25]]); Z.reihen(k); k.sfx('creak', .5, .35);
    du(k, { at: [480, 1010, 420], yaw: .5, look: [.8, .3], emo: 'touched', arms: { L: [.12, .86, 'relax', 0, 'mid'], R: [.8, -.5, 'fist', 0, 'front'] } });
    k.draw(c => { c.translate(860, 1010); c.scale(1.05, 1.05); P.chairBack(c, .8, 0, {}); }, true);
    const q = 420 / 400, sit = e - .16; M.opa(k, { at: [860, 1010, 420], dx: [[0, 190], [.25, 190], [sit, 26, 'io']], legs: [[0, 'amputee'], [sit - .1, 'amputeesit']], seat: 168, crouch: [[0, 0], [.3, 0], [sit - .1, .6]], lean: [[0, 0], [.7, 17], [sit, 6]], yaw: .7, emo: [[0, 'smile'], [.6, 'strain'], [sit - .5, 'calm']], zitter: k.t < 1 ? .8 : .3 });
    k.draw(c => { c.translate(860, 1010); c.scale(1.05, 1.05); P.chairFront(c, .8, 0, {}); }, true);
  });
  P.reg('zuzweit_tropfen', c => { c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(24, 6, 18, 28, 0, 28); c.bezierCurveTo(-18, 28, -24, 6, 0, -26); c.fillStyle = col('#8fd8ff'); c.fill(); c.strokeStyle = col(INK); c.lineWidth = 7; c.stroke(); });
  P.reg('zuzweit_lasterheck', c => { for (const x of [-190, 190]) shape(c, rr(x - 44, -120, 88, 124, 22), '#2b2a4a', { shW: 18 }); shape(c, rr(-270, -640, 540, 520, 30), '#3fae6a', { lw: 22, shW: 60 }); line(c, [[0, -620], [0, -140]], 18); shape(c, rr(-262, -330, 524, 90, 0), '#ffffff', { lw: 10, sh: false }); for (const d of [-1, 1]) shape(c, rr(d * 235 - 22, -160, 44, 30, 6), '#e8453c', { lw: 6, sh: false }); });
};
