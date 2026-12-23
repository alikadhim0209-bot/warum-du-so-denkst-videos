// Kapitel 1 – Hook: Sportplatz. Ball kommt von links, Brandt steht rechts hinter DU, Tor ganz rechts.
module.exports = (S, { P, EASE, rnd, kf, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand }) => {
  const ROT = '#ff3b4e', TEAL = '#1f9d8f';
  // ---------- eigene Requisiten ----------
  const schleife = (c, x, y, s, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); // rote Schleife
    for (const d of [-1, 1]) { line(c, [[0, 0], [d * 26, 46], [d * 64, 74]], 27); line(c, [[0, 0], [d * 26, 46], [d * 64, 74]], 14, ROT); }
    for (const d of [-1, 1]) { shape(c, smooth([[0, 0], [d * 44, -56], [d * 104, -50], [d * 108, 2], [d * 54, 22]]), ROT, { lw: 8, shW: 18 }); shape(c, smooth([[d * 34, -8], [d * 60, -30], [d * 84, -26], [d * 82, -4], [d * 58, 4]]), '#b81f3a', { lw: 6, sh: false }); }
    shape(c, ell(0, 0, 21, 19), ROT, { lw: 8, shW: 10 }); c.restore(); };
  P.reg('hook_schuhe', (c, o) => { // zwei riesige Turnschuhe von vorn; o.eigen = eigene Schleifen dran
    for (const d of [-1, 1]) { c.save(); c.translate(d * 190, 0); c.rotate(d * .05 + (o.kipp || 0) * d);
      shape(c, rr(-92, -960, 184, 760, 26), '#2e9e57', { shW: 34 }); c.fillStyle = col('#ffffff'); c.fillRect(d > 0 ? 44 : -66, -954, 22, 740); shape(c, rr(-100, -236, 200, 44, 18), '#247c45', { lw: 8, shW: 12 });
      shape(c, smooth([[-128, -8], [-134, -78], [-104, -160], [-72, -214], [0, -226], [72, -214], [104, -160], [134, -78], [128, -8], [0, 6]]), '#ffffff', { shW: 40 });
      shape(c, smooth([[-46, -110], [-52, -226], [-30, -262], [30, -262], [52, -226], [46, -110]]), '#dfe6f2', { lw: 8, shW: 16 });
      shape(c, smooth([[-124, -14], [-104, -86], [0, -122], [104, -86], [124, -14], [0, 4]]), '#eef1f8', { lw: 8, shW: 26 });
      shape(c, rr(-142, -26, 284, 46, 22), '#cfd6e6', { lw: 9, shW: 14 }); line(c, [[-120, -4], [120, -4]], 6, '#2e9e57');
      for (let i = 0; i < 3; i++) { const y = -148 - i * 32, w = 58 - i * 3; line(c, [[-w, y + 8], [0, y - 4], [w, y + 8]], 25); line(c, [[-w, y + 8], [0, y - 4], [w, y + 8]], 13, ROT); }
      if (o.eigen) schleife(c, 0, -236, .8, d * .06);
      c.restore(); } });
  P.reg('hook_taube', (c, o, t) => { // Taube von vorn, Fluegel weit offen
    for (const d of [-1, 1]) { shape(c, smooth([[d * 40, -20], [d * 130, -120], [d * 260, -150], [d * 350, -110], [d * 330, -60], [d * 300, -66], [d * 290, -14], [d * 246, -30], [d * 226, 24], [d * 180, 0], [d * 150, 50], [d * 60, 50]]), '#7b88b4', { shW: 34 }); shape(c, smooth([[d * 40, -14], [d * 120, -92], [d * 210, -104], [d * 200, -40], [d * 130, 10], [d * 56, 30]]), '#a9b5d8', { lw: 7, shW: 18 }); for (const [x, y, X, Y] of [[250, -120, 300, -72], [210, -96, 244, -36], [168, -70, 180, -6]]) line(c, [[d * x, y], [d * X, Y]], 7); }
    shape(c, smooth([[-34, 96], [-54, 170], [0, 186], [54, 170], [34, 96]]), '#6f7ba6', { lw: 8, shW: 16 }); for (const d of [-1, 1]) { line(c, [[d * 22, 100], [d * 26, 140]], 18); line(c, [[d * 22, 100], [d * 26, 140]], 8, '#ff8a5a'); for (const q of [-14, 0, 14]) { line(c, [[d * 26, 138], [d * 26 + q, 158]], 14); line(c, [[d * 26, 138], [d * 26 + q, 158]], 6, '#ff8a5a'); } }
    shape(c, ell(0, 34, 82, 86), '#9aa7cf', { shW: 34 }); shape(c, smooth([[-60, -30], [0, 10], [60, -30], [48, 22], [0, 46], [-48, 22]]), '#5fb39a', { lw: 7, shW: 14 });
    shape(c, ell(0, -78, 66, 62), '#a9b5d8', { shW: 26 }); for (const d of [-1, 1]) { shape(c, ell(d * 34, -88, 23), '#ffffff', { lw: 7, sh: false }); c.beginPath(); c.arc(d * 34 + (o.look || 0) * 9, -86, 8, 0, 7); c.fillStyle = col(INK); c.fill(); } shape(c, poly([[-17, -66], [17, -66], [0, -30]]), '#ffb04a', { lw: 7, shW: 8 }); });
  P.reg('hook_grasbueschel', (c, o) => { const k = ['#4fb544', '#3f9a3a', '#6bd05a']; for (let i = 0; i < (o.n || 26); i++) { const x = (i / ((o.n || 26) - 1) - .5) * (o.w || 1400), h = 60 + rnd(i) * 70, q = (rnd(i + 9) - .5) * 50; shape(c, smooth([[x - 20, 30], [x - 8 + q * .5, -h * .5], [x + q, -h], [x + 14 + q * .4, -h * .5], [x + 22, 30]]), k[i % 3], { lw: 6, shW: 8 }); } });
  // ---------- Welt, solange die Zeit steht ----------
  const X = 820, Y = 896, M = 235, BX = 1130; // DU-Standort, Boden, Massstab, Brandt
  const BALL = [X - 178, Y - 238];
  const brandt = (k, o = {}) => k.actor('brandt', { at: [BX, Y, M], yaw: -.6, emo: 'angry', arms: { L: [.95, -.2, 'point'], R: [-.02, .74, 'fist', 0, 'mid', 1] }, ...o });
  const tor = (k, o = {}) => k.actor('torwart', { at: [1440, 800, 205], dy: -205, rot: 74, yaw: -.5, legs: 'fly', arms: { L: [.35, -.95, 'open'], R: [.35, -.95, 'open'] }, emo: 'strain', noidle: true, ...o });
  const hinten = (k, e = {}) => { // die anderen Kinder
    k.actor('kind1', { at: [560, 760, 150], yaw: .7, emo: 'shocked', arms: 'cheeks', ...e });
    k.actor('kind2', { at: [1010, 770, 155], yaw: -.4, emo: 'surprised', arms: 'up', ...e });
  };
  const schuetze = (k, e = {}) => k.actor('kind3', { at: [330, 900, 235], yaw: .8, lean: -16, legs: 'high', arms: { L: [.9, .1, 'fist'], R: [.7, -.4, 'fist'] }, emo: 'determined', ...e });
  const taubeOben = (k, o = {}) => k.prop('hook_taube', { at: [1330, 250, 150], ...o });
  const eis = (k, ohneBall) => { hinten(k); taubeOben(k, { dy: -95 }); tor(k); schuetze(k); if (!ohneBall) k.prop('ball', { at: [...BALL, M * 1.15] }); };
  // Einzelhuepfer: Liste [[start, dauer, hoehe], ...] -> dy + Hocke
  const huepf = (list) => { const dy = [[0, 0]], cr = [[0, 0]]; for (const [a, d, h] of list) { dy.push([a, 0], [a + d * .45, -h, 'out'], [a + d, 0, 'in']); cr.push([a - .16, 0], [a - .02, .9], [a + .06, 0], [a + d, 0], [a + d + .08, .8, 'out'], [a + d + .25, 0]); } return { dy, crouch: cr }; };
  const haken = (k, x, y, s, ok, t0) => { const u = k.t - t0; if (u < 0) return; k.draw(c => { c.translate(x, y); const q = Math.min(1, u / .15); c.scale(s * q, s * q); }, true); };

  // 1 Ball fliegt dem Zuschauer ins Gesicht
  S(1, 'sportplatz_b', { blur: 7 }, k => {
    k.mood('spannung'); k.cam([[0, 960, 560, 1.32], [k.d, 960, 540, 1.05]]); k.shake(0, .4, 26); k.flash(0, .1, '#ffffff', .3); k.sfx('kick', 0, 1); k.sfx('thud', 0, 1); k.sfx('whoosh', .15, .9); k.sfx('whoosh2', .75, .9);
    k.actor('kind3', { at: [1270, 1030, 470], yaw: -.45, lean: -14, legs: 'high', arms: { L: [.9, .1, 'fist'], R: [.7, -.5, 'fist'] }, emo: 'furious', talk: 0 });
    k.fx('speed', { r: 430, a: .85, x: 930, y: 560 }); k.fx('impact', { x: 1230, y: 900, t0: 0, s: 2.4, dur: .35 });
    const u = q => Math.max(0, Math.min(1, q / k.d)), B = q => [1130 - 330 * EASE.out(u(q)) + 160 * u(q) ** 3, 820 - 330 * EASE.out(u(q)) + 60 * u(q) ** 3, 1 + 9.4 * u(q) ** 2.3];
    for (let i = 4; i > 0; i--) { const q = B(k.t - i * .045); k.prop('ball', { at: [q[0], q[1], 560], s: q[2] * .96, spin: (k.t - i * .045) * 7, alpha: .34 - i * .06 }); }
    const q = B(k.t); k.prop('ball', { at: [q[0], q[1], 560], s: q[2], spin: k.t * 7 });
  });
  // 2 Kamera fliegt mit dem Ball auf DU zu
  S([1, 'Zeit'], 'sportplatz_b', { blur: 6 }, k => {
    k.cam([[0, 960, 540, 1.0], [k.d, 960, 520, 1.22]]); k.sfx('whoosh2', 0, .9); k.sfx('gasp', .5, .8);
    k.fx('speed', { r: 640, a: .7, x: 960, y: 470 });
    k.actor('du10', { at: [[0, [960, 900, 330], 'lin'], [k.d, [960, 1440, 860], 'out']], emo: [[0, 'surprised'], [.55, 'shocked']], arms: [[0, 'down'], [.45, { L: [.72, -.42, 'open'], R: [.72, -.42, 'open'] }]], yaw: 0, look: [-.4, .8], talk: 0, lean: [[0, 0], [k.d, -4]] });
    k.prop('ball', { at: [960, 900, 560], dx: [[0, -520], [.35, -260, 'out'], [.8, -350], [k.d, -400]], dy: [[0, 60], [.4, 60], [k.d, -10]], s: [[0, 5.2], [.45, 3.2, 'out'], [k.d, 2.5]], spin: k.t * 9 });
  });
  // 3 Totale in Superzeitlupe: wer steht wo
  S([1, 'auf'], 'sportplatz_a', k => {
    k.cam([[0, 900, 570, 1.1], [k.d, 900, 582, 1.25]]); k.sfx('suspense_hit', 0, .9); k.sfx('heart', .5, .8); k.sfx('heart', 1.0, .8);
    const u = k.t / k.d; hinten(k); taubeOben(k, { dy: -u * 14 }); tor(k, { dy: -120 - 85 * u, rot: 40 + 34 * u, dx: -40 + 40 * u }); schuetze(k, { lean: -10 - 6 * u });
    brandt(k, { emo: 'furious', dx: 0 });
    const bx = k.kf([[0, 420], [k.d, BALL[0] - 40, 'lin']]), by = k.kf([[0, 800], [k.d, BALL[1] + 14, 'lin']]);
    k.draw(c => { for (let i = 1; i < 7; i++) { c.globalAlpha = .5 - i * .065; c.beginPath(); c.arc(bx - i * 24, by + i * 15, 30 - i * 3.4, 0, 7); c.fillStyle = '#ffffff'; c.fill(); } });
    k.prop('ball', { at: [bx, by, M * 1.2], spin: k.t * 3 });
    k.actor('du10', { at: [X, Y, M], yaw: -.7, emo: 'shocked', arms: { L: [.7, -.35, 'open'], R: [.8, -.3, 'open'] }, lean: 8 + 5 * u, look: [-1, 0] });
  });
  // 4 Dreissig Zentimeter
  S(2, 'sportplatz_a', { blur: 8 }, k => {
    const z = k.w('dreißig'); k.cam([[0, 900, 560, 1.0], [k.d, 880, 520, 1.16]]); k.sfx('tick', z, .9); k.sfx('heart', .3, .9); k.sfx('heart', .95, .9); k.sfx('heart', 1.6, .9);
    k.actor('du10', { at: [1270, 1460, 900], yaw: -.75, emo: [[0, 'shocked'], [.9, 'scared']], look: [-1, .1], lean: [[0, 3], [k.d, 9]], dx: [[0, 0], [k.d, 14]], arms: { L: [.3, .9, 'open'], R: [.8, .05, 'open'] } });
    const bx = k.kf([[0, 380], [k.d, 590, 'out']]); k.prop('ball', { at: [bx, 560, 1080], spin: k.t * 1.6 }); k.fx('whoosh', { x: bx - 170, y: 560, len: 190, n: 5, gap: 46 });
    if (k.t > z) k.draw(c => { const u = Math.min(1, (k.t - z) / .25), a = bx + 135, b = a + (985 - a) * EASE.out(u); for (const [w, q] of [[24, INK], [11, '#ffd23e']]) { line(c, [[a, 740], [b, 740]], w, q); line(c, [[a, 700], [a, 780]], w, q); line(c, [[b, 700], [b, 780]], w, q); } });
    k.text('30 cm', { at: [760, 940], size: 150, t0: z + .1, color: '#ffd23e', rot: -3 });
  });
  // 5 Ganz nah: der Ball spiegelt sich in den Augen, dann die Idee
  S([2, 'von'], 'sportplatz_a', { blur: 10 }, k => {
    const e = k.w('entfernt'); k.cam([[0, 960, 540, 1.0], [k.d, 960, 540, 1.1]]); k.sfx('heart', .1, 1); k.sfx('heart', .6, 1); k.sfx('heart', 1.05, 1); k.sfx('ding', e + .15, .5);
    k.actor('du10', { at: [960, 2300, 1750], yaw: 0, emo: [[0, 'shocked'], [e + .1, 'curious'], [e + .45, 'smug']], look: [[0, 0, 0], [e, 0, .1], [e + .2, .35, 1]], tilt: [[0, 0], [e, 0], [e + .35, 4]],
      overHead: c => { if (k.t > e + .1) return; const r = 9 + 17 * k.t / (e + .1); for (const d of [-1, 1]) { c.save(); c.beginPath(); c.ellipse(d * 54, 2, 38, 38, 0, 0, 7); c.clip(); c.translate(d * 54, 2); c.scale(r / 46, r / 46); c.globalAlpha = .95; P.draw(c, 'ball', { spin: k.t * 3 }, 0); c.restore(); } } });
  });
  // 6 Fuss hoch -> die Welt friert ein
  S(3, 'sportplatz_a', { blur: 2 }, k => {
    const h = k.w('Fuß') + .34, l = k.w('hebst') + .1; k.freeze([[h, 99]], { from: [X - 8, Y] });
    k.cam([[0, X + 10, 890, 3.1], [h - .1, X + 10, 885, 3.3], [h + .5, X + 40, 640, 1.5], [k.d, X + 50, 630, 1.38]]); k.sfx('slide_up', l, .5); k.shake(h, .3, 10);
    hinten(k); taubeOben(k, { dy: -95 }); tor(k); schuetze(k); brandt(k);
    k.prop('ball', { at: [BALL[0] - 40, BALL[1] + 12, M * 1.15], dx: k.wkf([[0, 0], [h, 40, 'lin']]), dy: k.wkf([[0, 0], [h, -12, 'lin']]), spin: k.wt * 2 });
    k.actor('du10', { at: [X, Y, M], yaw: [[0, -.7], [h + .6, -.7]], legs: [[0, 'stand'], [l + .15, 'oneleg'], [h - .12, 'high']], arms: [[0, { L: [.7, -.35, 'open'], R: [.8, -.3, 'open'] }], [l, 'balance']], emo: [[0, 'scared'], [l, 'determined'], [h + .1, 'scared'], [h + .55, 'curious']], look: [-1, .1], lean: [[0, 10], [h, 0]] });
  });
  // 7 Der Ball haengt: antippen
  S(4, 'sportplatz_a', { blur: 8 }, k => {
    k.freeze(true); const a = .5, b = .95; k.cam([[0, 900, 540, 1.04], [k.d, 880, 530, 1.16]]); k.sfx('tick', a, .8); k.sfx('tick', b, .8); k.sfx('squeak', b + .3, .4);
    k.prop('ball', { at: [600, 540, 1080] });
    const f = k.kf([[0, 0], [a - .16, 0], [a, 1, 'in'], [a + .16, .3], [b, 1, 'in'], [b + .2, .4], [k.d, .4]]);
    k.actor('du10', { at: [1200, 1460, 900], yaw: -.75, legs: 'oneleg', emo: [[0, 'surprised'], [b, 'curious'], [b + .3, 'smug']], look: [-1, .1], lean: [[0, 4], [a, -3], [k.d, -5]], tilt: [[b, 0], [b + .3, -7]], arms: { L: [.62 + f * .4, .1 - f * .66, 'point', 0, 'front'], R: [.9, .2, 'open'] } });
    if (k.t > a) k.fx('impact', { x: 655, y: 640, t0: a, s: .5, dur: .25, free: true, color: '#ffffff' }); if (k.t > b) k.fx('impact', { x: 655, y: 640, t0: b, s: .5, dur: .25, free: true, color: '#ffffff' });
  });
  // 8 Torwart haengt waagerecht
  S(5, 'sportplatz_b', { blur: 2 }, k => {
    k.freeze(true); const h = k.w('hängt'); k.cam([[0, 960, 540, 1.03], [k.d, 980, 540, 1.16]]);
    k.actor('torwart', { at: [820, 1010, 420], dy: -420, rot: -78, yaw: .3, legs: 'fly', arms: { L: [.35, -.95, 'open'], R: [.3, -.95, 'open'] }, emo: 'strain', shadowA: 1.3 });
    const p = huepf([[.15, .4, 90], [.62, .4, 90]]); k.sfx('hop', .15, .6); k.sfx('hop', .62, .6);
    k.actor('du10', { at: [[0, [1730, 975, 420]], [.15, [1730, 975, 420]], [.55, [1560, 975, 420], 'lin'], [.62, [1560, 975, 420]], [1.02, [1390, 975, 420], 'lin']], ...p, yaw: -.6, legs: 'oneleg', arms: [[0, 'balance'], [1.05, 'think']], emo: [[0, 'curious'], [1.2, 'surprised']], look: [-1, -.4], tilt: [[1.1, 0], [1.4, -26], [k.d, -30]] });
  });
  // 9 Taube auch
  S([5, 'Eine'], 'sportplatz_a', { blur: 7 }, k => {
    k.freeze(true); k.cam([[0, 960, 500, 1.05], [k.d, 960, 510, 1.14]]); k.sfx('flap', 0, .5); k.sfx('chirp', .35, .6);
    k.prop('hook_taube', { at: [960, 215, 430] });
    k.actor('du10', { at: [960, 1370, 630], legs: 'oneleg', yaw: 0, dy: [[0, 260], [.3, 0, 'back']], emo: [[0, 'curious'], [.45, 'deadpan']], look: [[0, 0, -1], [.4, 0, -1], [.55, 0, 0]] });
  });
  // 10 Schritt zur Seite, noch einer: die Flugbahn zeigt jetzt auf Herrn Brandt
  S(6, 'sportplatz_a', k => {
    k.freeze(true); const a = k.w('hüpfst') + .05, b = k.w('noch') - .02, D = 105; k.cam([[0, 880, 660, 1.42], [1.4, 880, 670, 1.42], [b + .4, 920, 715, 1.3], [k.d, 925, 715, 1.31]]);
    eis(k); brandt(k); k.sfx('hop', a, .9); k.sfx('thud', a + .42, .5); k.sfx('hop', b, .9); k.sfx('thud', b + .42, .5); k.sfx('ding', b - .55, .6);
    const l = b - .75; if (k.t > l) k.draw(c => { const n = Math.floor((k.t - l) / .035); for (let i = 1; i < Math.min(15, n); i++) { const u = i / 14.5, x = BALL[0] + 30 + (BX - 70 - BALL[0]) * u, y = BALL[1] - 8 - (120) * u; c.beginPath(); c.arc(x, y, 7.5, 0, 7); c.fillStyle = '#ffd23e'; c.fill(); c.strokeStyle = '#2a1468'; c.lineWidth = 3.5; c.stroke(); } }, true);
    const p = huepf([[a, .42, 80], [b, .42, 45]]);
    k.actor('du10', { at: [[0, [X, Y, M]], [a, [X, Y, M]], [a + .42, [810, 1008, 265], 'lin'], [b, [810, 1008, 265]], [b + .42, [880, 1122, 295], 'lin']], ...p, legs: 'oneleg', arms: 'balance', yaw: [[0, -.6], [a, -.3], [l - .3, -.5], [l + .1, .6]], look: [[0, -1, 0], [l - .3, -1, -.4], [l + .1, 1, -.5]], emo: [[0, 'curious'], [a + .5, 'surprised'], [l + .3, 'smug']] });
  });
  // 11 Neben Herrn Brandt: Idee
  S(7, 'sportplatz_a', { blur: 5 }, k => {
    k.freeze(true); k.cam([[0, 960, 500, 1.02], [k.d, 940, 520, 1.12]]); k.hopSfx(.05, .8, 2.6);
    k.actor('brandt', { at: [1290, 1330, 620], yaw: -.45, emo: 'angry', arms: { L: [.95, -.2, 'point'], R: [-.02, .74, 'fist', 0, 'mid', 1] } });
    k.actor('du10', { at: [[0, [120, 1330, 640]], [.77, [600, 1330, 640], 'lin']], legs: [[0, 'hop'], [.77, 'oneleg']], freq: 2.6, yaw: [[0, .7], [1, .6]], look: [[0, 1, -.6], [1.0, 1, -.8], [1.2, .8, 1]], emo: [[0, 'joy'], [.77, 'curious'], [1.15, 'smug']], arms: [[0, 'balance'], [1.1, 'think']] });
    k.sfx('ding', 1.15, .5);
  });
  // 12 Schnuersenkel
  S([7, 'bindest'], 'sportplatz_a', { blur: 9 }, k => {
    k.freeze(true); const z = k.w('zusammen'), T = k.t; k.cam([[0, 960, 560, 1.04], [z, 960, 600, 1.14], [z + .15, 960, 610, 1.24], [k.d, 960, 610, 1.27]]); k.sfx('zip', .15, .6); k.sfx('swish', .7, .6); k.sfx('swish', 1.2, .6); k.sfx('squeak', z - .1, .8); k.sfx('ding', z + .1, .7);
    k.prop('hook_schuhe', { at: [960, 930, 560], eigen: k.t < .32 });
    k.draw(c => { // Senkel + Haende, farbig
      const u = EASE.io(Math.min(1, Math.max(0, (T - .32) / .7))), m = 960, y0 = 600, pull = kf([[0, 0], [z - .55, 0], [z - .05, 1, 'in'], [z + .4, .75]], T), kn = Math.min(1, Math.max(0, (T - z + .5) / .35));
      const wig = Math.sin(T * 17) * (T > 1.02 && T < z - .1 ? 16 : 0), hy = 640 + wig * .6;
      const H = d => T < .32 ? [m + d * 262 - d * T * 60, 600 - T * 120] : [m + d * (266 - 226 * u + 210 * pull), 560 + (hy - 560) * u - 30 * pull - (kn ? 20 : 0)];
      if (T >= .32) for (const d of [-1, 1]) { const h = H(d), a = [m + d * 250, y0 - 8], b = kn ? [m + d * 12, 640] : h; for (const [w, q] of [[34, INK], [18, ROT]]) line(c, [a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 60 * (1 - pull * .8)], b], w, q); if (!kn) for (const [w, q] of [[30, INK], [15, ROT]]) line(c, [h, [h[0] - d * 40, h[1] + 70], [h[0] - d * 20 + wig, h[1] + 130]], w, q); }
      if (kn) schleife(c, m, 640, 1.55 * EASE.back(kn) * (1 + pull * .12), Math.sin(T * 20) * .06 * (1 - pull));
      const weg = kf([[0, 420], [.22, 0, 'out'], [z + .12, 0], [z + .5, 460, 'in']], T);
      for (const d of [-1, 1]) { const h = H(d), hx = h[0] + d * weg * .5, hy2 = h[1] + weg; const sx = m + d * 620, sy = 1230 + weg; tube(c, [sx, sy], [sx - d * 60, hy2 + 250], [hx + d * 48, hy2 + 60], 104, TEAL, { lw: 11 }); c.save(); c.translate(hx + d * 44, hy2 + 54); c.rotate(Math.atan2(-60, -d * 48)); shape(c, rr(-14, -62, 34, 124, 14), shade(TEAL, -.12), { shW: 14 }); c.restore(); hand(c, 'grip', hx + d * 22, hy2 + 26, Math.atan2(-50, -d * 40), d, 2.1, '#e9b48a'); }
    }, true);
    k.fx('burst', { x: 960, y: 620, t0: z + .08, n: 22, free: true, v: 520, colors: ['#ffd23e', '#ffffff', ROT] });
  });
  // 13 "mehr bewegen": zufrieden davonhuepfen
  S(8, 'sportplatz_a', { blur: 4 }, k => {
    k.freeze(true); const g = k.w('mehr') - .05; k.cam([[0, 960, 540, 1.03], [k.d, 930, 540, 1.1]]); k.sfx('swish', .2, .5); k.sfx('swish', .42, .5); k.sfx('thud', k.w('gesagt') + .1, .35); k.hopSfx(g + .1, k.d, 2.6, .8);
    k.actor('brandt', { at: [1230, 1330, 620], yaw: -.45, emo: 'angry', arms: { L: [.95, -.2, 'point'], R: [-.02, .74, 'fist', 0, 'mid', 1] } });
    k.actor('du10', { at: [[0, [690, 1330, 640]], [g, [690, 1330, 640]], [k.d, [-140, 1330, 640], 'lin']], legs: [[0, 'oneleg'], [g, 'hop']], freq: 2.6, yaw: [[0, .15], [.7, .5], [g - .2, .1], [g, -.8]], look: [[0, 0, 0], [.6, 1, -.6], [g - .5, 0, 0]], emo: [[0, 'smug'], [g, 'joy']], tilt: [[0, 0], [.7, 6], [g, 0]],
      arms: [[0, { L: [-.2, .3 + .1 * Math.sin(k.t * 16), 'open', 0, 'front'], R: [-.2, .3 - .1 * Math.sin(k.t * 16), 'open', 0, 'front'] }], [.7, 'thumb'], [g, 'balance']] });
  });
  // 14 Fuss runter -> weiter
  S(9, 'sportplatz_c', { blur: 4 }, k => {
    const r = k.w('runter') + .3; k.freeze([[-9, r]], { from: [1100, 980] }); k.cam([[0, 1100, 880, 2.5], [r, 1100, 890, 2.9], [r + .28, 1100, 680, 1.32], [k.d, 1100, 675, 1.29]]); k.sfx('thud', r, .8); k.sfx('slide_down', r - .3, .5);
    k.actor('du10', { at: [1100, 975, 420], legs: [[0, 'high'], [r - .16, 'stand']], arms: [[0, 'balance'], [r + .15, 'behind']], emo: [[0, 'smug'], [r + .1, 'proud'], [r + .7, 'smug']], yaw: [[0, 0], [r + .2, 0], [r + .5, .4]], look: [[0, 0, 1], [r + .3, 0, 0], [r + .5, 1, 0]], squash: [[r - .05, 0], [r + .05, .06], [r + .2, 0]] });
    k.fx('dust', { x: 1120, y: 975, t0: r, s: 1, free: true });
  });
  // 15 Treffer
  S(10, 'sportplatz_a', { blur: 5 }, k => {
    const h = k.w('trifft') + .1; k.cam([[0, 960, 500, 1.02], [h, 960, 500, 1.06], [h + .12, 1000, 470, 1.3], [k.d, 1000, 480, 1.22]]); k.shake(h, .45, 34); k.sfx('whoosh', 0, 1); k.sfx('kick', h, 1); k.sfx('splat', h, .7); k.sfx('boing', h + .15, .6);
    if (k.t < h) k.fx('speed', { r: 600, a: .55, x: 1080, y: 480 });
    const ko = k.kf([[0, 0], [h, 0], [h + .09, 1, 'out'], [h + .5, .5], [h + .9, .35]]);
    k.actor('brandt', { at: [1060, 1370, 640], yaw: [[0, -.6], [h, -.5], [h + .08, .75, 'out'], [h + .8, .1]], emo: [[0, 'angry'], [h - .22, 'shocked'], [h, 'ko'], [h + .7, 'dizzy']], arms: [[0, { L: [.95, -.2, 'point'], R: [-.02, .74, 'fist', 0, 'mid', 1] }], [h, { L: [.8, -.5, 'open'], R: [.9, -.35, 'open'] }], [h + .8, 'balance']], lean: ko * 15, tilt: ko * 20, dx: ko * 60 });
    const bx = k.t < h ? k.kf([[0, 120], [h, 830, 'lin']]) : k.kf([[h, 830], [h + .8, 240, 'out']]), by = k.t < h ? k.kf([[0, 640], [h, 470, 'lin']]) : k.kf([[h, 470], [h + .32, 120, 'out'], [h + .9, 1250, 'in']]);
    if (k.t < h) k.fx('whoosh', { x: bx - 100, y: by + 24, ang: -13, len: 260, n: 5, gap: 34 });
    k.prop('ball', { at: [bx, by, 700], s: 1, spin: k.t * 12 }); k.fx('impact', { x: 880, y: 460, t0: h, s: 2.6, dur: .4 }); if (k.t > h + .7) k.fx('stars', { x: 1090, y: 210, r: 190 });
  });
  // 16 Der eine Schritt
  S([10, 'Herr', 2], 'sportplatz_a', { blur: 8 }, k => {
    const s = k.w('Schritt'); k.cam([[0, 960, 600, 1.04], [s, 960, 610, 1.1], [s + .2, 960, 600, 1.2], [k.d, 960, 600, 1.24]]); k.sfx('creak', s - .3, .6); k.sfx('zip', s - .45, .6); k.sfx('spark', s, .8); k.sfx('suspense_hit', s + .25, .6); k.shake(s, .3, 16);
    const u = k.kf([[0, 0], [s - .5, 0], [s, 1, 'out'], [s + .12, .86], [s + .3, 1]]), kipp = k.kf([[s, 0], [s + .3, .06], [k.d, .16, 'in']]);
    k.draw(c => { // zwei Schuhe von der Seite, linker geht nach links, Senkel spannt sich
      const L = [900 - 330 * u, 900 - Math.sin(Math.min(1, u) * Math.PI) * 120 - 40 * u], R0 = [1180 + 10 * u, 930];
      const schuh = (x, y, a, hx) => { tube(c, [hx, -80], [(x + hx) / 2 - 26, (y - 80) / 2], [x + 18, y - 150], 190, '#2e9e57', { lw: 12 }); line(c, [[hx + 46, -80], [(x + hx) / 2 + 24, (y - 80) / 2], [x + 62, y - 160]], 16, '#ffffff'); c.save(); c.translate(x, y); c.rotate(a); c.scale(-1, 1); shape(c, rr(-108, -170, 170, 46, 18), '#247c45', { lw: 9, shW: 12 }); shape(c, smooth([[-110, -4], [-112, -130], [40, -138], [92, -86], [190, -66], [214, -6]]), '#ffffff', { lw: 11, shW: 36 }); shape(c, rr(-124, -14, 348, 42, 20), '#cfd6e6', { lw: 10, shW: 14 }); for (let i = 0; i < 3; i++) for (const [w, q] of [[25, INK], [12, ROT]]) line(c, [[22 + i * 34, -140 + i * 24], [56 + i * 34, -92 + i * 14]], w, q); c.restore(); };
      schuh(...R0, kipp * 1.6, 1140); schuh(...L, .12 * u - kipp, 1000);
      const a = [L[0] - 60, L[1] - 118], b = [R0[0] - 60, R0[1] - 122], sag = 130 * (1 - u) - (u > .98 ? Math.sin(k.t * 60) * 7 * Math.max(0, 1 - (k.t - s) * 2.5) : 0);
      for (const [w, q] of [[34, INK], [18, ROT]]) line(c, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], w, q); schleife(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * .5, 1.05, .05 * Math.sin(k.t * 9));
    });
    if (k.t > s && k.t < s + .4) k.fx('burst', { x: 850, y: 780, t0: s, n: 14, v: 500, dur: .5, colors: ['#ffffff', '#ffd23e'] });
  });
  // 17 Baum faellt
  S([10, 'Es'], 'sportplatz_a', k => {
    const f = k.w('einzige') + .12, m = 262, bx = 1120, by = 905; k.cam([[0, 960, 590, 1.3], [f, 930, 620, 1.36], [f + .08, 910, 690, 1.42], [k.d, 900, 700, 1.45]]); k.sfx('creak', .05, 1); k.sfx('bigthud', f, 1); k.sfx('ding', f + .35, .3); k.shake(f, .5, 38);
    hinten(k, { arms: 'cheeks' }); k.actor('torwart', { at: [1500, 815, 205], yaw: -.6, emo: [[0, 'surprised'], [f, 'shocked']], arms: 'down' });
    k.actor('kind3', { at: [400, 880, 225], yaw: .7, emo: [[0, 'surprised'], [f, 'shocked']], arms: [[0, 'down'], [f, 'cheeks']], dy: [[f, 0], [f + .1, -30, 'out'], [f + .24, 0, 'in']] });
    const th = k.kf([[0, -3], [.25, 3], [f, -86, 'in'], [f + .09, -80, 'out'], [f + .2, -86, 'in']]), H = .538 * m, r = th * Math.PI / 180;
    k.actor('brandt', { at: [bx, by, m], rot: th, dx: Math.sin(r) * H, dy: H * (1 - Math.cos(r)) - Math.abs(Math.sin(r)) * .2 * m, yaw: -.4, emo: [[0, 'dizzy'], [.3, 'shocked'], [f, 'ko']], arms: { L: [.24, .95, 'open'], R: [.24, .95, 'open'] }, shadow: true });
    k.draw(c => schleife(c, bx + 4, by - 26, .3));
    k.fx('dust', { x: bx - 640, y: by + 30, t0: f, s: 1.2, n: 10, dur: .9 }); k.fx('dust', { x: bx - 130, y: by, t0: f + .04, s: 1.8, n: 10, dur: .9 });
  });
  // 18 Wer war das?
  S(11, 'sportplatz_a', { blur: 7 }, k => {
    k.cam([[0, 960, 560, 1.08], [k.d, 960, 540, 1.2]]); k.sfx('swish', 0, .5); k.shake(k.w('Wer'), .5, 10);
    k.actor('brandt', { at: [960, 1840, 860], dy: [[0, 420], [.22, 0, 'back']], yaw: [[0, 0], [.3, -.4], [.75, .4]], emo: 'furious', tilt: [[0, 0], [.3, -5], [.75, 4]], arms: { L: [.8, -.42, 'fist'], R: [.8, -.42, 'fist'], wob: .1, wf: 22 }, overHead: c => { for (const [x, y, a] of [[-70, -122, -.5], [40, -150, .3], [96, -104, .8], [-116, 60, -1.2]]) { c.save(); c.translate(x, y); c.rotate(a); shape(c, smooth([[-9, 10], [-4, -26], [6, -46], [12, -20], [12, 10]]), '#5cc04f', { lw: 6, sh: false }); c.restore(); } } });
    k.prop('hook_grasbueschel', { at: [960, 1050, 460], w: 1900, n: 34 });
  });
  // 19 Alle gucken dich an (in einer Bewegung)
  S(12, 'sportplatz_a', { blur: 5 }, k => {
    const g = k.w('gucken'); k.cam([[0, 960, 520, 1.03], [g + .1, 960, 520, 1.06], [g + .3, 955, 520, 1.12], [k.d, 950, 510, 1.14]]); k.sfx('swish', g, .9); k.sfx('creak', g + .55, .4);
    const yw = d => [[0, d], [g + d * .04, d], [g + .16 + d * .04, -.85, 'out']], lk = [[0, 0, 0], [g, 0, 0], [g + .12, -1, 0, 'out']];
    const o = (d, e2) => ({ yaw: yw(d), look: lk, emo: [[0, 'confused'], [g + .1, e2]], tilt: [[0, 4 * d], [g, 4 * d], [g + .2, 0]] });
    k.actor('torwart', { at: [1625, 1200, 530], ...o(.4, 'surprised'), arms: 'hips' }); k.actor('kind2', { at: [300, 1200, 530], ...o(.3, 'shocked') });
    k.actor('kind3', { at: [690, 1310, 590], ...o(.6, 'deadpan') }); k.actor('kind1', { at: [1155, 1310, 600], ...o(-.3, 'deadpan'), arms: 'crossed' });
  });
  // 20 Ganz weit hinten: DU
  S([12, 'Du'], 'sportplatz_a', k => {
    const z = k.w('zwölf'); k.cam([[0, 900, 620, 1.12], [.4, 850, 620, 1.16], [z, 740, 620, 1.3], [k.d, 700, 620, 1.42]]); k.sfx('tick', z, .7); k.sfx('ding', z + .3, .5);
    k.actor('du10', { at: 'weitweg', dx: -40, dy: 20, s: 1.45, yaw: .2, emo: 'awkward', arms: 'behind', look: [0, -1] }); k.fx('notes', { x: 440, y: 520, n: 3 });
    const a = 440, b = 960, y = 730; if (k.t > z) k.draw(c => { const u = EASE.out(Math.min(1, (k.t - z) / .45)), e = b + (a - b) * u; for (const [w, q] of [[15, INK], [7, '#ffd23e']]) { line(c, [[b, y + 70], [e, y + 70 - 70 * u]], w, q); line(c, [[b, y + 48], [b, y + 92]], w, q); if (u > .9) line(c, [[a, y - 18], [a, y + 18]], w, q); } });
    k.text('12 m', { at: [890, 880], size: 150, t0: z + .25, color: '#ffd23e', rot: -4 });
    k.actor('kind3', { at: [1090, 985, 290], back: true, yaw: 0, arms: 'hips' }); k.actor('brandt', { at: [1310, 1230, 330], back: true, yaw: 0, arms: { L: [.95, -.1, 'point'], R: [-.02, .74, 'fist', 0, 'mid', 1] }, emo: 'furious' }); k.actor('kind2', { at: [1570, 1000, 290], back: true, yaw: 0 });
  });
  // 21 Beide Fuesse am Boden, unschuldig pfeifend
  S([12, 'und'], 'sportplatz_c', { blur: 4 }, k => {
    const f = k.w('Füße'); k.cam([[0, 1100, 880, 2.6], [f + .25, 1100, 890, 2.8], [f + .75, 1100, 655, 1.42], [k.d, 1100, 650, 1.45]]); k.sfx('tick', f - .1, .8); k.sfx('tick', f + .12, .8); k.sfx('chirp', f + .8, .5);
    k.actor('du10', { at: [1100, 975, 440], legs: 'stand', yaw: [[0, 0], [f + .6, .1]], emo: 'surprised', talk: 0, look: [[0, 0, 0], [f + .5, -1, -1], [f + 1.1, 1, -.9]], arms: 'behind', dy: 0, tilt: [[0, -4], [f + 1, 5]] });
    k.draw(c => { for (const [d, t0] of [[-1, f - .1], [1, f + .12]]) { const u = (k.t - t0) / .2; if (u < 0) continue; const s = EASE.back(Math.min(1, u)); c.save(); c.translate(1100 + d * 150, 930); c.scale(s, s); for (const [w, q] of [[30, INK], [15, '#5fe07a']]) line(c, [[-26, 0], [-6, 22]], w, q), line(c, [[-6, 22], [32, -28]], w, q); c.restore(); } });
    if (k.t > f + .4) k.fx('notes', { x: 1330, y: 560, n: 3 });
  });
  // 22 "Ich hab mich nicht bewegt."
  S(13, 'sportplatz_c', { blur: 8 }, k => {
    k.cam([[0, 960, 540, 1.02], [k.d, 960, 520, 1.13]]);
    k.actor('du10', { at: [960, 1500, 930], yaw: 0, emo: 'deadpan', look: [[0, 0, 0], [k.w('bewegt') - .2, 0, 0], [k.w('bewegt') + .1, .9, 0]], arms: 'behind' });
  });
  // 23 "Das ist ja das Problem!" + Taube
  S(14, 'sportplatz_a', { blur: 8 }, k => {
    const p = k.w('Problem'), l = p + .95; k.cam([[0, 960, 560, 1.02], [p, 960, 540, 1.1], [p + .12, 960, 560, 1.2], [l - .5, 960, 560, 1.18], [l - .1, 960, 520, 1.05], [k.d, 960, 520, 1.07]]); k.shake(p, .45, 18); k.sfx('streng', p, .4); k.sfx('flap', l - .4, .7); k.sfx('plopp', l, .7);
    const b = k.kf([[0, 0], [l - .02, 0], [l + .06, 1, 'out'], [l + .25, 0]]);
    const r = k.actor('brandt', { at: [960, 1780, 760], yaw: [[0, -.35], [p, 0]], emo: [[0, 'furious'], [l + .02, 'annoyed']], tilt: [[0, -5], [p, 6], [l, 0]], crouch: b * .5, look: [[0, 0, 0], [l + .1, 0, 0], [l + .25, 0, -1]], arms: [[0, { L: [.95, -.1, 'point'], R: [-.02, .74, 'fist', 0, 'mid', 1] }], [p - .1, 'up'], [l + .1, 'down']] });
    const py = k.kf([[0, -400], [l - .55, -400], [l, 172, 'out']]) + (k.t > l ? (r.head[1] - 586) * 1.3 : 0); k.prop('pigeon', { at: [985, py, 800], fly: k.t < l, s: 1 });
  });
};
