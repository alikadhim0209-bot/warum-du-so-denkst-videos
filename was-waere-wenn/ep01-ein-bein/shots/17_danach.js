// Kapitel 16 – Danach: Farbe, Laerm, Huepfburg. Und dann einfach zusammen dasitzen.
const M = require('./_markt'), Z = require('./_zuzweit');
module.exports = (S, { P, EASE, rnd, shape, line, rr, ell, poly, smooth, tube, col, shade, INK }) => {
  M.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
  const A = Z.A, TS = 2.34, FARBE = ['#ff5d73', '#ffd23e', '#4db4ff', '#7ee08a', '#c58bff', '#ff8a3a'];
  // ---------- eigene Requisiten ----------
  const blume = (c, x, y, s, f, a = 0, stiel = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); if (stiel) { line(c, [[0, 0], [stiel * .06, stiel * .5], [0, stiel]], 22); line(c, [[0, 0], [stiel * .06, stiel * .5], [0, stiel]], 10, '#4fb544'); shape(c, smooth([[4, stiel * .55], [44, stiel * .4], [66, stiel * .3], [50, stiel * .58]]), '#6bd05a', { lw: 7, shW: 8 }); } for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3; shape(c, ell(Math.cos(w) * 34, Math.sin(w) * 34, 25, 25), f, { lw: 8, shW: 12 }); } shape(c, ell(0, 0, 23), '#ffd23e', { lw: 7, shW: 10 }); c.restore(); };
  P.reg('danach_blumen', (c, o, t) => { const n = o.n || 13, w = o.w || 2000; for (let i = 0; i < n; i++) blume(c, (i / (n - 1) - .5) * w, -(rnd(i + 3) * 90), .95 + rnd(i) * .5, ['#ff5d8f', '#ffffff', '#b48af0', '#ff9a3e'][i % 4], Math.sin(t * 1.6 + i) * .07, 260); });
  const aufKopf = c => { blume(c, 34, -168, .95, '#ff5d8f', .25, 0); line(c, [[20, -140], [8, -128]], 9, '#4fb544'); };
  P.reg('danach_rolle', (c, o) => { const L = o.len || 220; shape(c, rr(-50, 0, 100, L, 6), '#fff6dc', { lw: 8, shW: 14 }); for (let i = 0; i < L / 26 - 1.5; i++) line(c, [[-32, 26 + i * 26], [i % 3 ? 32 : 12, 26 + i * 26]], 5, 'rgba(42,20,104,.45)'); shape(c, rr(-60, -14, 120, 26, 13), '#e2b272', { lw: 7, shW: 8 }); shape(c, rr(-56, L - 10, 112, 24, 12), '#f0dcae', { lw: 7, shW: 8 }); });
  P.reg('danach_tuch', (c, o) => { // Huepfburghaut, die ueber dem Fuehrerhaus zusammensackt; o.k 0..1 (Einheiten der Burg)
    const k = o.k || 0, y = -210 - 330 * k; if (k <= 0) return;
    shape(c, smooth([[-520, -60], [-505, y * .8], [-430, y - 10], [-300, y - 44 * (1.4 - k)], [-120, y - 24], [40, y * .86], [220, y * .62], [420, -190], [560, -60]]), '#8a6fe8', { shW: 60 });
    for (let i = 0; i < 5; i++) line(c, [[-430 + i * 150, y + 40 + i * 22], [-400 + i * 150, y * .5], [-440 + i * 160, -90]], 9, '#6a52c4');
    shape(c, smooth([[-500, y + 10], [-470, y - 60], [-380, y - 92], [-270, y - 40], [-250, y + 70], [-310, y + 130], [-360, y + 40], [-430, y + 60]]), '#ffd23e', { shW: 30 }); });
  const schuh = (c, x, y, ang, d, s) => { c.save(); c.translate(x, y); c.rotate(ang); c.scale(s * d, s); const L = .72; shape(c, k => { k.moveTo(-30, -34); k.lineTo(24 * L, -34); k.quadraticCurveTo(38 * L, -18, 66 * L, -12); k.quadraticCurveTo(78 * L, -4, 74 * L, 8); k.lineTo(-32, 8); k.closePath(); }, '#ff7a3d', { shW: 16, lw: 3.4 }); for (let i = 0; i < 2; i++) line(c, [[2 + i * 9, -27 + i * 7], [16 + i * 9, -33 + i * 9]], 4.5, '#ffffff'); shape(c, rr(-36, 2, 36 + 80 * L, 14, 7), '#ffffff', { lw: 3.2, sh: false }); c.restore(); };
  P.reg('danach_beine', (c, o) => { // DUs Beine von vorn; o.h 0..1: der linke Fuss (rechts im Bild) loest sich vom Boden
    const h = o.h || 0, B = '#3b3f63'; tube(c, [-105, -700], [-120, -380], [-128, -90], 150, B, { lw: 10 }); schuh(c, -128, -28, 0, -1, 3.3); tube(c, [105, -700], [132 + 60 * h, -420 - 40 * h], [128 + 26 * h, -90 - 110 * h], 150, B, { lw: 10 }); schuh(c, 128 + 26 * h, -28 - 108 * h, .55 * h + Math.sin((o.z || 0) * 38) * .03 * (h ? 1 : 0), 1, 3.3); });
    // ---------- Bausteine ----------
  const burg = (k, o = {}) => { const p = A(k, 'huepfburg', 150, 60); k.prop('markt_huepfburg', { at: { ...p, ppm: 165 }, s: 2.05, shadow: 700, ...o }); return { ...p, ppm: 165 }; };
  const lkw = (k, x, y, ppm, o = {}) => k.prop('truck', { at: [x, y, ppm], s: TS, shadow: 640, wheel: x / 60, ...o });
  const pfiff = (k, x, y, a, n = 1) => k.draw(c => { for (let i = 0; i < 7; i++) { const u = (k.t * 2.6 + i / 7) % 1, r = 20 + u * 230 * n; c.save(); c.globalAlpha = 1 - u; const w = a + Math.sin(k.t * 15 + i) * .22, X = x + Math.cos(w) * r, Y = y + Math.sin(w) * r; line(c, [[X, Y], [X + Math.cos(w) * 46, Y + Math.sin(w) * 46]], 20, INK); line(c, [[X, Y], [X + Math.cos(w) * 46, Y + Math.sin(w) * 46]], 10, '#ffffff'); c.restore(); } });
  const jule = (k, o) => k.actor('jule14', { overHead: aufKopf, hold: { R: { p: 'markt_zuckerwatte', y: -24, s: 1.1 } }, ...o });

  // 1 Farbe! Der Laster donnert los
  S(1, 'markt_b', k => {
    k.mood('kapelle'); k.flash(0, .3, '#ffffff', .8); const p = A(k, 'laster', -110); k.cam([[0, 960, 640, 1.16], [k.d, 960, 620, 1.0]]); k.shake(.1, k.d, 20);
    k.sfx('unfreeze', 0, 1); k.sfx('engine', .05, 1); k.sfx('rumble', .1, 1); k.sfx('horn', .45, .8);
    const u = k.t / k.d, at = [[0, p, 'lin'], [k.d, [900, 1640, 760], 'in']], q = k._at(at, k.t); k.fx('speed', { r: 620, a: .5 });
    k.prop('sparks', { at: q, dx: -230 * 1.9 * q.ppm / 400, s: 1.8 }); k.prop('sparks', { at: q, dx: 230 * 1.9 * q.ppm / 400, s: 1.8, flip: true }); Z.laster(k, q, { rot: Math.sin(k.t * 34) * 1.4 });
    for (let i = 0; i < 4; i++) k.fx('dust', { x: q.x + (i % 2 ? 1 : -1) * q.ppm * 1.15, y: q.y, t0: i * .28, s: q.ppm / 160 });
  });
  // 2 Er schiesst aus der Bergstrasse auf den leeren Platz
  S([1, 'leeren'], 'markt_a', k => {
    k.cam([[0, 950, 640, 1.25], [k.d, 950, 660, 1.04]]); k.shake(0, k.d, 18); k.sfx('rumble', 0, .9); k.sfx('horn', .2, .9);
    const q = k._at([[0, A(k, 'strasse'), 'lin'], [k.d, [1010, 1250, 330], 'in']], k.t); Z.laster(k, q, { rot: Math.sin(k.t * 30) * 2 });
    for (let i = 0; i < 5; i++) k.fx('dust', { x: q.x + (i % 2 ? 1 : -1) * q.ppm * 1.2, y: q.y, t0: i * .2, s: q.ppm / 110 });
    k.prop('pigeon', { at: [k.kf([[0, 700], [k.d, 180, 'out']]), k.kf([[0, 900], [k.d, 420, 'out']]), 420], fly: 1, flip: true }); k.prop('pigeon', { at: [k.kf([[0, 1180], [k.d, 1700, 'out']]), k.kf([[0, 930], [k.d, 500, 'out']]), 420], fly: 1, seed: 2 }); k.sfx('flap', .1, .7);
  });
  // 3 Knapp am Karussell vorbei
  S([1, 'knapp'], 'markt_a', k => {
    const x = k.kf([[0, -420], [k.d, 2650, 'lin']]); k.cam([[0, 1060, 660, 1.2], [k.d, 1400, 650, 1.3]]); k.shake(0, k.d, 14); k.sfx('whoosh2', .35, 1); k.sfx('engine', 0, .8); k.sfx('skid', .3, .6);
    lkw(k, x, 975, 172, { rot: -2.5 + Math.sin(k.t * 28) * 1.2 }); k.fx('whoosh', { x: x - 620, y: 800, len: 330, n: 5, gap: 60 });
    for (let i = 0; i < 6; i++) k.fx('dust', { x: -100 + i * 480, y: 980, t0: i * .16, s: 1.8 });
    k.draw(c => { for (let i = 0; i < 16; i++) { const u = k.t - .5 - rnd(i) * .2; if (u < 0) continue; const X = 1300 + rnd(i + 4) * 560, a = u * 240; c.save(); c.translate(X + a, 560 + rnd(i + 8) * 100 - u * 160 + u * u * 420); c.rotate(u * 9 + i); c.fillStyle = col(FARBE[i % 6]); c.strokeStyle = col(INK); c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -12); c.lineTo(14, -12); c.lineTo(0, 20); c.closePath(); c.fill(); c.stroke(); c.restore(); } });
  });
  // 4 Mitten durch die Luftballons
  const BAL = [[130, 1000], [240, 930], [345, 1010], [450, 940], [555, 1015], [665, 945], [770, 1010], [860, 950]]; // vor der Burg, damit der Laster sie erst danach erreicht
  S([1, 'mitten'], 'markt_g', k => {
    k.cam([[0, 860, 600, 1.12], [k.d, 850, 610, 1.17]]); k.shake(.25, 1.1, 14); k.sfx('engine', 0, .8); k.sfx('rumble', 0, .8); burg(k);
    const f = t => -1080 + 1330 * (t / k.d), x = f(k.t), nase = x + 540 * TS * 200 / 400; lkw(k, x, 960, 200, { rot: Math.sin(k.t * 28) * 1.3 });
    BAL.forEach(([bx, by], i) => { const tp = ((bx - 20 - 540 * TS * .5) + 1080) / 1330 * k.d; k.sfx('balloon', tp, .8); if (k.t < tp) k.prop('balloon', { at: [bx, by - 40, 400], s: 1.25, color: FARBE[i % 6], seed: i, rot: k.kf([[tp - .25, 0], [tp, 12, 'in']]) }); else { k.fx('burst', { x: bx + 10, y: by - 300, t0: tp, n: 16, colors: [FARBE[i % 6], '#ffffff', FARBE[(i + 2) % 6]], v: 520 }); k.fx('impact', { x: bx + 10, y: by - 300, t0: tp, s: .9, dur: .22, color: FARBE[i % 6] }); } });
    if (nase > 700) k.fx('confetti', { n: 40 });
  });
  // 5 ... und bleibt in der leeren Huepfburg stecken
  const imBauch = (k, o = {}) => { // Laster steckt: Fuehrerhaus unter der Huelle
    const x0 = o.x === undefined ? 560 : o.x; const p = A(k, 'huepfburg', 150, 60); lkw(k, x0, p.y - 6, 178, { wheel: o.wheel || 0, rot: o.rot || 0 }); if (o.tuch !== 0) k.prop('danach_tuch', { at: { ...p, ppm: 165 }, dx: -20 + x0 - 560, s: 2.05, k: o.tuch || 1 }); burg(k, { sag: o.sag || 0, wob: o.wob || 0 }); };
  S([1, 'bleibt'], 'markt_g', k => {
    const h = .42; k.cam([[0, 960, 610, 1.08], [h, 980, 600, 1.12], [h + .15, 1000, 600, 1.22], [k.d, 1000, 600, 1.3]]); k.shake(h, .7, 34); k.sfx('engine', 0, .7); k.sfx('bigthud', h, 1); k.sfx('boing', h + .05, 1); k.sfx('squeak', h + .5, .7); k.sfx('boing', h + .6, .5);
    const x = k.kf([[0, -20], [h, 610, 'lin'], [h + .22, 520, 'out'], [h + .45, 570], [h + .65, 555]]), w = k.t < h ? 0 : 5.5 * Math.exp(-(k.t - h) * 1.5);
    imBauch(k, { x, tuch: k.kf([[0, 0], [h, 0], [h + .12, 1.12, 'out'], [h + .35, 1]]), wob: w, wheel: k.t < h ? x / 60 : 10 + k.t * 5 * Math.exp(-(k.t - h) * 2), rot: k.t > h ? Math.sin((k.t - h) * 16) * 3 * Math.exp(-(k.t - h) * 2.6) : 0 });
    k.fx('impact', { x: 830, y: 700, t0: h, s: 3, dur: .4 }); k.fx('burst', { x: 900, y: 560, t0: h, n: 46, v: 900 }); for (let i = 0; i < 4; i++) k.fx('dust', { x: 640 + i * 200, y: 920, t0: h + i * .05, s: 3 });
    if (k.t > h + .8) k.fx('stars', { x: 1059, y: 330, r: 210 });
  });
  // 6 Sie pfeift
  S([1, 'Sie'], 'markt_g', { blur: 1 }, k => {
    k.cam([[0, 960, 600, 1.34], [k.d, 960, 640, 1.42]]); k.sfx('hiss', 0, 1); k.sfx('squeak', .15, .7); k.sfx('squeak', .7, .5); const s = k.kf([[0, .02], [k.d, .5, 'lin']]);
    imBauch(k, { sag: s, wob: .55, wheel: 10 }); const y = 895 - 910 * (1 - s * .7) * 2.05 * 165 / 400 * .8; pfiff(k, 590, y + 60, -2.5, 1.1); pfiff(k, 1530, y + 60, -.6, 1.1);
  });
  // 7 Bis in den Abend
  S([1, 'Bis'], 'markt_g', { tint: '#ff9d7a', amb: [1, .78, .74] }, k => {
    k.cam([[0, 960, 620, 1.2], [k.d, 960, 640, 1.3]]); k.trans('dissolve', .25); k.sfx('hiss', 0, .5); k.sfx('squeak', .3, .4); k.sfx('squeak', .75, .3);
    imBauch(k, { sag: k.kf([[0, .86], [k.d, 1]]), wob: .25, wheel: 10 }); pfiff(k, 1480, 700, -.7, .55);
    k.actor('fahrer', { at: [390, 1040, 300], yaw: .6, emo: [[0, 'awkward'], [.6, 'tired']], arms: 'scratch', look: [.6, -.2] });
  });
  // 8 Zweiundvierzig Leute in Zweierreihen: alle gucken gleichzeitig
  const LR = [[0, 0], [.35, 0], [.55, -.8, 'out'], [1.15, -.8], [1.38, .8, 'out'], [1.95, .8], [2.15, 0, 'out']];
  S(2, 'markt_e', k => {
    k.cam([[0, 770, 640, 1.12], [k.d, 740, 660, 1.3]]); k.sfx('squeak', .5, .5); k.sfx('squeak', 1.32, .5); k.sfx('ding', 0, .3); const y = k.kf(LR);
    Z.reihen(k, { st: () => ({ yaw: y, look: [y, 0], phase: 0, arms: k.t < .3 ? 'down' : 'down', emo: k.t < .5 ? 'surprised' : 'confused', dy: 0 }) }); k.text('42', { at: [960, 150], size: 150, color: '#ffd23e', t0: .05, t1: 1.3, rot: -3 });
  });
  // 9 ... und wissen nicht, warum
  S([2, 'und'], 'markt_e', { blur: 1 }, k => {
    const r0 = .62, s = k.w('warum') - .1; k.cam([[0, 985, 705, 1.8], [k.d, 985, 700, 1.93]]); k.sfx('squeak', .2, .4); k.sfx('pop', s, .7);
    const y = k.kf([[0, -.7], [.2, -.7], [.42, .7, 'out'], [.85, .7], [1.05, 0, 'out']]); const r = Z.reihen(k, { st: (n) => ({ yaw: y, look: [y, 0], phase: 0, emo: 'confused', arms: [[0, 'down'], [s, n === 'brandt' ? { L: [.24, .95, 'relax'], R: [.9, .12, 'palm', 0, 'front'] } : 'shrug']] }) });
    ['zwilling1', 'zwilling2', 'brandt'].forEach((n, i) => k.fx('mark', { at: [r[n].head[0], r[n].top - 24], ch: '?', t0: s + i * .08, size: 90, rot: i % 2 ? 8 : -8 }));
  });
  // 10 Die Kapelle spielt weiter – in der Reihe
  S([2, 'Die', 1], 'markt_e', k => {
    k.cam([[0, 905, 690, 1.62], [k.d, 905, 685, 1.8]]); const p = Z.A(k, 'hecke'), q = { ppm: p.ppm * 1.14 }; const y = k.kf([[0, .6], [.7, .6], [.9, -.6, 'out']]);
    [['m13', 400], ['m6', 610], ['m22', 820], ['m19', 1030], ['m24', 1230]].forEach(([n, x], i) => k.actor(n, { at: [x, p.y - 6, p.ppm], emo: i % 2 ? 'confused' : 'annoyed', yaw: x < 900 ? .6 : -.6, look: [x < 900 ? .6 : -.6, 0], arms: n === 'm22' || n === 'm19' ? { L: [.1, -.5, 'open', 0, 'front'], R: [.1, -.5, 'open', 0, 'front'] } : 'down' }));
    k.actor('m12', { at: [490, p.y + 72, q.ppm], emo: 'confused', yaw: .6, look: [.7, 0], arms: 'crossed' }); k.actor('m14', { at: [1310, p.y + 72, q.ppm], emo: 'confused', yaw: -.6, look: [-.7, 0], arms: 'scratch' });
    M.band(k, { x: 900, y: p.y + 76, ppm: q.ppm }, { gap: 1.16 }); k.fx('notes', { x: 660, y: 540, n: 4 }); k.fx('notes', { x: 1160, y: 540, n: 4 });
  });
  // 11 Die Buergermeisterin redet zu Ende
  S([2, 'Die', 2], 'markt_e', { blur: 3 }, k => {
    const e = k.w('Ende'); k.cam([[0, 975, 560, 1.2], [k.d, 990, 548, 1.3]]); const T = k.t < e + .1 ? .35 + .35 * Math.sin(k.t * 17) * Math.sin(k.t * 7 + 1) + .1 : 0;
    k.actor('m8', { at: [530, 1090, 400], emo: 'tired', yaw: -.3, look: [-.6, .3], arms: 'crossed' }); k.actor('brandt', { at: [1505, 1110, 420], emo: 'deadpan', yaw: [[0, -.5], [e, -.5], [e + .3, .1]], arms: 'crossed' });
    k.actor('buergermeisterin', { at: [955, 1130, 460], yaw: [[0, -.2], [.5, .3], [1.1, -.2]], talk: Math.max(0, T), emo: [[0, 'smile'], [e + .1, 'proud']], pitch: [[e, 0], [e + .3, .4], [e + .6, 0]], lean: [[0, 0], [e, 0], [e + .25, 10], [e + .55, 0]],
      arms: [[0, { L: [.05, .32, 'grip', 0, 'front'], R: [.78, .2, 'open', 0, 'front'] }], [.45, { L: [.05, .32, 'grip', 0, 'front'], R: [.62, -.5, 'pointup', 0, 'front'] }], [.95, { L: [.05, .32, 'grip', 0, 'front'], R: [.78, .02, 'open', 0, 'front'] }], [e + .05, { L: [.05, .32, 'grip', 0, 'front'], R: [-.35, .45, 'open', 0, 'front'] }]], hold: { L: { p: 'danach_rolle', under: true, len: 330, y: -10 } } });
    k.sfx('paper', 0, .5); 
  });
  // 12 Jule im Beet
  S(3, 'markt_e', { blur: 5 }, k => {
    const b = k.w('Blumenbeet'); k.cam([[0, 960, 520, 1.12], [k.d, 960, 505, 1.26]]); k.sfx('boing', .02, .4);
    jule(k, { at: [960, 1250, 590], yaw: [[0, -.4], [.25, .4], [.6, 0]], look: [[0, 0, .3], [.6, 0, .2], [b, .1, 1], [b + .6, 0, 0]], pitch: [[0, 0], [b - .1, .1], [b + .1, .6], [b + .5, .6], [b + .75, 0]], emo: [[0, 'surprised'], [.3, 'confused'], [b + .62, 'annoyed']], arms: [[0, { L: [.24, .95, 'relax'], R: [.88, .15, 'grip', 0, 'front'] }], [.45, { L: [.9, .15, 'palm', 0, 'front'], R: [.88, .08, 'grip', 0, 'front'] }]] });
    k.prop('danach_blumen', { at: [960, 1010, 420], w: 2100, n: 14 });
  });
  // 13 Du koenntest jetzt ein Bein heben ...
  S(4, 'markt_e', { blur: 6 }, k => {
    k.mood('ruhig'); const h = k.w('Bein') - .05; k.cam([[0, 960, 690, 1.2], [k.d, 1000, 730, 1.4]]); k.sfx('squeak', h, .5); k.sfx('suspense_hit', h + .15, .5);
    k.prop('danach_beine', { at: [960, 960, 400], s: 1.1, h: k.kf([[0, 0], [h, 0], [h + .35, .3], [h + .6, .22], [k.d, .46]]), z: k.t, shadow: 330 });
  });
  // 14 ... und dir in Ruhe eine gute Antwort ueberlegen
  S([4, 'dir'], 'markt_e', { blur: 7 }, k => {
    const e = k.w('überlegen') + .55, a = k.w('gute') - .1; k.cam([[0, 960, 540, 1.04], [k.d, 950, 535, 1.12]]); k.sfx('pop', .12, .7); k.sfx('ding', a, .7); k.sfx('bubbles', .2, .3); k.sfx('plopp', e, .8); const R = k.R;
    k.actor('du14', { at: [560, 1290, 600], yaw: [[0, .3], [e, .3], [e + .2, 0]], look: [[0, .8, -.7], [e, .8, -.7], [e + .2, .3, 0]], emo: [[0, 'think'], [a, 'curious'], [e + .05, 'smile']], arms: [[0, 'think'], [e + .1, 'down']] });
    if (k.t < e) k.bubble('', { at: [1340, 400], to: [760, 600], think: true, t0: .12, w: 780, h: 560, draw: (c, w, h) => {
      c.save(); c.beginPath(); c.roundRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 38); c.clip(); c.fillStyle = '#a9cbe6'; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = '#84a9c9'; c.fillRect(-w / 2, 150, w, 200);
      const kp = R.Look.freeze; R.Look.freeze = 1; c.save(); c.translate(205, 205); c.scale(.56, .56); R.drawChar(c, k.E.cast.jule14, { emo: 'confused', arms: 'shrug', noidle: true, noblink: true, freezeFace: true }, 0); c.restore(); R.Look.freeze = 0; c.save(); c.translate(-120, 215); c.scale(.62, .62); R.drawChar(c, k.E.cast.du14, { emo: k.t < a ? 'think' : 'star', arms: k.t < a ? 'think' : 'pointup', legs: 'oneleg' }, k.t); c.restore(); R.Look.freeze = kp;
      if (k.t > a) { const s = Math.min(1, (k.t - a) / .16); c.save(); c.translate(-285, -150); c.scale(s * 1.2, s * 1.2); shape(c, smooth([[-26, 34], [-50, -8], [-36, -54], [0, -72], [36, -54], [50, -8], [26, 34]]), '#ffe14d', { lw: 8, shW: 16 }); shape(c, rr(-22, 32, 44, 30, 8), '#aab2cc', { lw: 7, shW: 8 }); c.restore(); } c.restore(); } });
    else k.fx('burst', { x: 1290, y: 400, t0: e, n: 26, colors: ['#ffffff', '#a9cbe6'], v: 700, dur: .7 });
  });
  // 15 Du laesst beide Fuesse unten
  S(5, 'markt_e', { blur: 6 }, k => {
    const b = k.w('beide') + .05; k.cam([[0, 1000, 730, 1.36], [b, 980, 740, 1.42], [k.d, 960, 745, 1.5]]); k.sfx('thud', b, 1); k.sfx('ding', b + .25, .4); k.shake(b, .2, 9);
    k.prop('danach_beine', { at: [960, 960, 400], s: 1.1, h: k.kf([[0, .46], [b - .14, .5], [b, 0, 'in']]), z: k.t, shadow: 330 }); k.fx('dust', { x: 1110, y: 955, t0: b, s: 2 });
  });
  // 16 Setz dich hin.
  S(6, 'markt_e', { blur: 4 }, k => {
    const h = k.w('hin'); k.cam([[0, 960, 560, 1.2], [k.d, 960, 545, 1.3]]); k.sfx('swish', .1, .3);
    jule(k, { at: [1240, 1170, 480], yaw: -.45, look: [-.7, 0], emo: [[0, 'annoyed'], [h, 'curious']], arms: { L: [.24, .95, 'relax'], R: [.6, .15, 'grip', 0, 'front'] }, tilt: [[h, 0], [h + .3, 7]] });
    k.actor('du14', { at: [690, 1170, 480], yaw: [[0, .5], [h - .1, .5], [h + .15, .2]], look: [[0, .8, 0], [h, .2, .7], [h + .5, .8, 0]], emo: 'happy', arms: [[0, 'down'], [.1, { L: [.24, .95, 'relax'], R: [.75, .1, 'palm', 0, 'front'] }], [h - .15, { L: [.24, .95, 'relax'], R: [.7, .72, 'palm', 0, 'front'] }]], lean: [[0, 0], [.3, 5]] });
    k.prop('danach_blumen', { at: [1420, 1080, 420], w: 900, n: 7 });
  });
  // ---------- Bordstein ----------
  const opaHinten = (k, o = {}) => k.actor('opa', { at: o.at || [1235, 880, 252], free: false, yaw: -.35, crutches: true, emo: 'calm', hold: { R: { p: 'cup' } }, arms: { R: [-.3, .2, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }, ...o });
  const ps = [[392, 1026, 360], [752, 962, 330]]; // Fuesse auf der Strasse, Po auf der Bordsteinkante
  const paar = (k, d, j) => { jule(k, { at: ps[1], legs: 'sit', seat: 74, yaw: -.45, look: [-.7, 0], arms: { L: [-.15, .72, 'relax', 0, 'front'], R: [.55, .2, 'grip', 0, 'front'] }, ...j }); k.actor('du14', { at: ps[0], legs: 'sit', seat: 74, yaw: .45, look: [.7, 0], arms: 'lap', ...d }); };
  // 17 Das dauert laenger.
  S([6, 'Das'], 'markt_f', { blur: 2 }, k => {
    k.cam([[0, 700, 630, 1.28], [k.d, 690, 625, 1.35]]); k.sfx('thud', .02, .3); opaHinten(k);
    paar(k, { emo: [[0, 'smug'], [k.w('länger') + .3, 'smile']], arms: [[0, 'lap'], [.25, { L: [-.15, .72, 'relax', 0, 'front'], R: [.7, .25, 'palm', 0, 'front'] }]] }, { emo: [[0, 'curious']], dy: [[0, -14], [.15, 0, 'in']] });
  });
  // 18 Du erzaehlst: Flamingo, Laster, Bein
  const ICON = [(c, t) => { c.save(); c.translate(2, 104); c.scale(.46, .46); P.draw(c, 'flamingo', { old: 1, leg: 1 }, t); c.restore(); }, (c, t) => { c.save(); c.translate(4, 62); c.rotate(-.06 + Math.sin(t * 20) * .02); c.scale(.2, .2); P.draw(c, 'truck', {}, t); c.restore(); }, (c, t) => { c.save(); c.translate(-6, 104); c.scale(.3, .3); const R = ICON.R; R.drawChar(c, ICON.sp, { legs: 'oneleg', arms: 'balance', emo: 'joy' }, t); c.restore(); }];
  S(7, 'markt_f', { blur: 2 }, k => {
    const t1 = .62, t2 = 1.2; k.cam([[0, 800, 610, 1.18], [k.d, 780, 612, 1.23]]); opaHinten(k); ICON.R = k.R; ICON.sp = k.E.cast.du14; [0, t1, t2].forEach(q => k.sfx('pop', q + .04, .7)); k.sfx('laugh', k.w('lacht'), .8);
    paar(k, { emo: [[0, 'joy'], [t1, 'shocked'], [t2, 'laugh']], arms: [[0, { L: [.75, -.5, 'open', 0, 'front'], R: [.3, .1, 'open', 0, 'front'] }], [t1, { L: [1, -.3, 'open', 0, 'front'], R: [.35, .3, 'open', 0, 'front'] }], [t2, { L: [.4, -.85, 'pointup', 0, 'front'], R: [.2, .3, 'open', 0, 'front'] }]], lean: [[0, -4], [t1, 5], [t2, -5]], talk: .3 + .3 * Math.sin(k.t * 19) },
      { emo: [[0, 'happy'], [k.w('lacht') - .05, 'laugh']], lean: [[.4, 0], [.6, 9], [.95, 2], [1.25, 11], [1.6, 4]], tilt: [[.4, 0], [.6, 7], [1, -3], [1.3, 7]], dy: [[.45, 0], [.6, -10], [.75, 0], [.9, -8], [1.05, 0]] });
    const i = k.t < t1 ? 0 : k.t < t2 ? 1 : 2; k.bubble('', { at: [735, 322], to: [560, 466], t0: [0, t1, t2][i], w: 280, h: 230, draw: (c, w, h, t) => ICON[i](c, t) });
  });
  // 19 Opa: zufrieden
  S([7, 'Stellen'], 'markt_f', { blur: 5 }, k => {
    const h = .55; k.cam([[0, 960, 560, 1.12], [k.d, 960, 545, 1.24]]); k.sfx('laugh', .1, .45); k.sfx('tick', h + .3, .4);
    jule(k, { at: [705, 966, 300], legs: 'sit', seat: 74, yaw: -.45, emo: 'laugh', lean: 4 + 5 * Math.sin(k.t * 7), arms: { L: [-.15, .72, 'relax', 0, 'front'], R: [.55, .2, 'grip', 0, 'front'] } }); k.actor('du14', { at: [405, 1024, 325], legs: 'sit', seat: 74, yaw: .45, emo: 'laugh', lean: 4 * Math.sin(k.t * 6 + 1), arms: [[0, 'up'], [.5, { L: [.8, -.3, 'open', 0, 'front'], R: [.4, .2, 'open', 0, 'front'] }], [1, { L: [.6, -.7, 'open', 0, 'front'], R: [.25, .35, 'open', 0, 'front'] }]] });
    k.actor('opa', { at: [1270, 1130, 520], free: false, yaw: [[0, -.35], [h, -.1]], look: [[0, -.8, 0], [h, -.3, .2]], crutches: true, emo: [[0, 'smile'], [h, 'calm']], hold: { R: { p: 'cup' } }, arms: [[0, { R: [-.3, .34, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }], [h, { R: [-.3, .16, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }]] });
  });
};
