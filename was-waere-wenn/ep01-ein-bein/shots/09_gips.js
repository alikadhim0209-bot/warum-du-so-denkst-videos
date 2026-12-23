// Kapitel 8 – Gips. Gipsbein = legs 'cast'; jedes Mal, wenn DU steht, steht die Welt.
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK }) => {
  // ---------- eigene Requisiten ----------
  P.reg('gips_gurken', (c, o) => { // Gurkenglas, Ursprung = Mitte
    shape(c, rr(-44, -52, 88, 116, 22), '#cfeec2', { lw: 9, shW: 22 });
    c.save(); c.beginPath(); rr(-39, -36, 78, 95, 18)(c); c.clip(); c.fillStyle = col('#a6d977'); c.fillRect(-60, -30, 120, 120);
    for (const [x, y, r] of [[-22, 0, .2], [4, -4, -.15], [26, 4, .1], [-10, 46, .3], [20, 48, -.2]]) { c.save(); c.translate(x, y); c.rotate(r); shape(c, ell(0, 0, 13, 34), '#4f9a3c', { lw: 6, shW: 9 }); c.restore(); } c.restore();
    shape(c, rr(-36, 2, 72, 34, 6), '#fff6dc', { lw: 6, sh: false }); c.font = '21px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#2f7a2a'); c.fillText('GURKEN', 0, 26);
    line(c, [[-30, -34], [-30, -14]], 7, 'rgba(255,255,255,.8)'); shape(c, rr(-48, -74, 96, 28, 9), '#ffd23e', { lw: 8, shW: 10 });
  });
  P.reg('gips_kruecke', (c, o) => { // Krankenhaus-Kruecke aus Metall, Ursprung = Griff
    const L = o.len || 156; line(c, [[0, -78], [0, L]], 24); line(c, [[0, -78], [0, L]], 11, '#c9d3e6'); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 34 + i * 18, 3, 0, 7); c.fillStyle = col(INK); c.fill(); }
    shape(c, rr(-27, -92, 54, 26, 12), '#4db4ff', { lw: 7, shW: 9 }); shape(c, rr(-32, -11, 64, 22, 11), '#ff8a3a', { lw: 7, shW: 9 }); shape(c, rr(-16, L - 10, 32, 26, 7), '#3b3f55', { lw: 7, sh: false });
  });
  P.reg('gips_toast', (c, o) => { shape(c, k => { k.moveTo(-42, 44); k.lineTo(-42, -18); k.bezierCurveTo(-70, -34, -52, -62, -20, -56); k.quadraticCurveTo(0, -64, 20, -56); k.bezierCurveTo(52, -62, 70, -34, 42, -18); k.lineTo(42, 44); k.closePath(); }, '#c98238', { shW: 12 }); shape(c, rr(-30, -40, 60, 74, 14), '#f2c67c', { lw: 0, shW: 14 }); });
  P.reg('gips_toaster', (c, o) => { shape(c, rr(-86, -106, 172, 100, 34), '#ff6b5a', { shW: 26 }); shape(c, rr(-58, -112, 116, 16, 8), '#3b3f55', { lw: 6, sh: false }); shape(c, rr(66, -78, 34, 18, 8), '#3b3f55', { lw: 6, sh: false }); shape(c, rr(-78, -10, 156, 14, 6), '#3b3f55', { lw: 6, sh: false }); shape(c, ell(-34, -48, 13), '#ffffff', { lw: 6, sh: false }); });
  P.reg('gips_kalender', (c, o) => { // sechs Wochen, o.n = durchgestrichene Zeilen
    shape(c, rr(-150, -190, 300, 380, 18), '#ffffff', { shW: 26 }); shape(c, rr(-150, -190, 300, 78, 18), '#ff5d5d', { shW: 14 }); c.font = '50px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#ffffff'); c.fillText('6 WOCHEN', 0, -132);
    for (const x of [-90, 90]) shape(c, rr(x - 9, -214, 18, 48, 8), '#3b3f55', { lw: 6, sh: false });
    for (let r = 0; r < 6; r++) { for (let i = 0; i < 7; i++) shape(c, rr(-130 + i * 38, -92 + r * 44, 30, 32, 6), i > 4 ? '#ffd9d0' : '#e8ecf6', { lw: 4, sh: false }); const n = clamp((o.n || 0) - r); if (n > 0) line(c, [[-134, -76 + r * 44], [-134 + 268 * n, -78 + r * 44]], 13, '#e2263c'); }
  });
  P.reg('gips_gummi', (c, o) => { // Krueckenfuss riesig, Ursprung = Bodenpunkt; worn = abgelaufen
    const w = o.worn, k = w ? '#b98046' : '#c9d3e6'; for (const [a, q] of [[62, INK], [46, k]]) { c.lineCap = 'butt'; line(c, [[0, -1100], [0, -120]], a, q); } line(c, [[-12, -1100], [-12, -150]], 9, 'rgba(255,255,255,.45)');
    if (w) { for (const [x, y, l] of [[8, -430, 60], [14, -330, 40], [-4, -250, 50]]) line(c, [[x, y], [x + 3, y + l]], 5, '#8a5a2c'); shape(c, k => { k.moveTo(-50, -150); k.lineTo(50, -150); k.lineTo(58, -34); k.quadraticCurveTo(40, -10, 18, -14); k.quadraticCurveTo(-10, -34, -30, -48); k.lineTo(-60, -66); k.closePath(); }, '#8d8794', { shW: 24 });
      for (const [a, b] of [[[-34, -140], [-26, -92]], [[24, -146], [16, -84]], [[42, -70], [30, -36]]]) line(c, [a, [(a[0] + b[0]) / 2 + 8, (a[1] + b[1]) / 2], b], 6); shape(c, ell(-22, -52, 15, 8, .5), '#e0c49a', { lw: 6, sh: false }); }
    else { shape(c, rr(-60, -150, 120, 128, 16), '#4a4f6b', { shW: 28 }); for (let i = 0; i < 6; i++) shape(c, rr(-60 + i * 21, -30, 15, 30, 4), '#4a4f6b', { lw: 6, sh: false }); for (const y of [-116, -86, -56]) line(c, [[-42, y], [42, y]], 7, '#2b2a4a'); }
  });
  P.reg('gips_hocker', (c, o) => { const h = o.hh || 150; for (const d of [-1, 1]) line(c, [[d * 56, -h + 10], [d * 78, -4]], 28), line(c, [[d * 56, -h + 10], [d * 78, -4]], 13, '#b9743a'); shape(c, rr(-92, -h - 10, 184, 34, 16), '#c9854a', { shW: 12 }); });
  P.reg('gips_kaffee', (c, o, t) => { // Tasse von oben mit Spiegelbild
    shape(c, ell(0, 0, 330, 300), '#e8553c', { lw: 14, shW: 40 }); shape(c, rr(300, -70, 170, 140, 60), '#e8553c', { lw: 14, shW: 26 }); shape(c, ell(0, 0, 282, 254), '#fff6e6', { lw: 11, shW: 30 }); shape(c, ell(0, 6, 256, 228), '#5b2f1a', { lw: 9, shW: 40 });
    c.save(); c.beginPath(); c.ellipse(0, 6, 250, 222, 0, 0, 7); c.clip(); c.globalAlpha = .5; const w = Math.sin(t * 2.2) * 5; c.translate(w, 30); c.scale(1, 1 + Math.sin(t * 2.6) * .02); if (o.face) o.face(c); c.restore();
    for (let i = 0; i < 2; i++) { const u = (t * .4 + i * .5) % 1; c.globalAlpha = (1 - u) * .4; c.beginPath(); c.ellipse(0, 6, 60 + u * 190, 50 + u * 170, 0, 0, 7); c.strokeStyle = col('#ffe2b8'); c.lineWidth = 6; c.stroke(); } c.globalAlpha = 1;
  });
  // ---------- Hilfen ----------
  const paar = (p, len, o = {}) => ({ L: { p, len, worn: 1, rot: 6, ...o.L }, R: { p, len, worn: 1, rot: -6, ...o.R } });
  const METALL = o => paar('gips_kruecke', 156, o), HOLZ = o => paar('crutch', 156, o);
  const gipsSitz = (seat = 121, dir = 0) => (c, i) => { // Gips am linken Bein, wenn DU sitzt (Rig kennt nur stehend)
    const g = i.B.tw * .27, L = i.B.leg, x = dir ? dir * L * .5 + g * .5 : g * 1.45, ky = dir ? -seat - 4 : -seat + L * .1, fy = -38, m = dir < 0 ? -1 : 1;
    tube(c, [x, ky + 34], [x, (ky + fy) / 2 + 17], [x, fy], 74, '#f4f6ff'); shape(c, k => { k.moveTo(x - m * 40, fy - 14); k.lineTo(x + m * 30, fy - 14); k.quadraticCurveTo(x + m * 82, fy - 8, x + m * 80, fy + 28); k.lineTo(x - m * 40, fy + 28); k.closePath(); }, '#f4f6ff', { shW: 16 }); for (const q of [48, 62, 74]) line(c, [[x + m * q, fy + 8], [x + m * q, fy + 24]], 4);
  };
  // Gehen an Kruecken: Kruecken vor, Koerper schwingt durch. Liefert Werte fuer k.actor.
  const gang = (k, o) => {
    const f = o.f || 1.6, st = 1 / f, t0 = o.t0 || 0, N = o.n || 99, d = o.dir || 1, A = o.A || 17, q = clamp((k.t - t0) / st, 0, N - 1e-4), i = Math.floor(q), u = q - i;
    const a = EASE.io(clamp(u / .55)), b = EASE.io(clamp((u - .5) / .5)), g = o.ppm * .00253, W = 2 * 170 * Math.sin(A * Math.PI / 180) * g, ang = -d * (A - 2 * A * a + 2 * A * b), run = k.t >= t0 && q < N - .01;
    const r = run ? ang : 0, up = Math.sin(b * Math.PI) * 10, len = 156 / Math.cos(r * Math.PI / 180) - (run ? up : 0), mk = o.holz ? HOLZ : METALL;
    return { x: o.x + d * W * (i + a), W, at: [o.x + d * W * (i + a), o.y, o.ppm], dy: run ? -Math.sin(a * Math.PI) * 22 * g : 0, lean: run ? d * (3 + 7 * Math.sin(b * Math.PI)) : 0, legs: 'cast', arms: 'crutch', yaw: d * (o.yaw || .6), hold: mk({ L: { len, rot: r + (run ? 0 : 6) }, R: { len, rot: r - (run ? 0 : 6) } }), step: i, u };
  };
  const quietsch = (k, o) => { const st = 1 / (o.f || 1.6); for (let i = 0; i < (o.n || 40); i++) { const t = (o.t0 || 0) + i * st; if (t > k.d - .05) break; if (o.stumm) k.sfx('hop', t + st * .5, .35); else { k.sfx('squeak', t + .05, .75); k.sfx('hop', t + st * .5, .3); } } };
  const quak = (k, x, y, u, s = 1) => { if (u > .4) return; const a = Math.min(1, (.4 - u) / .12); k.draw(c => { c.globalAlpha = a; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const q = -.35 + i * .35, r = (34 + u * 60) * s, r2 = r + 34 * s; const p = [[x + d * Math.cos(q) * r, y - 20 * s + Math.sin(q) * r], [x + d * Math.cos(q) * r2, y - 20 * s + Math.sin(q) * r2]]; line(c, p, 15 * s); line(c, p, 7 * s, '#ffd23e'); } }, true); };
  const bus = (k, o) => { // Bus mit Fahrer und Fahrgaesten hinter den Scheiben
    const p = k.a(o.at), dx = o.dx === undefined ? 0 : Array.isArray(o.dx) ? k.wkf(o.dx) : o.dx, g = p.ppm / 400, X = p.x + dx, Y = p.y + (o.dy || 0), c = k.ctx, wheel = (dx || 0) / (78 * g);
    k.prop('bus', { at: [X, Y, p.ppm], wheel, shadow: 640 });
    const im = (x, y, w, h, fn) => { c.save(); c.beginPath(); c.roundRect(X + x * g, Y + y * g, w * g, h * g, 16 * g); c.clip(); fn(); c.restore(); k.draw(q => { q.translate(X, Y); q.scale(g, g); line(q, [[x + 24, y + h - 40], [x + 64, y + 34]], 13, 'rgba(255,255,255,.55)'); q.beginPath(); q.roundRect(x, y, w, h, 18); q.strokeStyle = col(INK); q.lineWidth = 10; q.stroke(); }); };
    const kopf = (n, x, y, e) => { const sp = k.E.cast[n], B = k.R.BUILDS[sp.build], h = sp.h || B.h, q = 78 * g / B.hr; k.actor(n, { at: [X + x * g, Y + y * g + (B.leg + B.th + .9 * B.hr) * q, q * k.R.unitsTall(B) / h], shadow: false, talk: 0, ...e }); };
    [['m2', { emo: 'happy', yaw: .5 }], ['m3', { emo: 'sleep', yaw: -.2, tilt: 14 }], ['m7', { emo: 'laugh', yaw: .4 }], ['m10', { emo: 'curious', yaw: .2 }]].forEach(([n, e], i) => { if (o.ab === undefined || i >= o.ab) im(-560 + i * 212, -520, 184, 190, () => kopf(n, -468 + i * 212, -400, e)); });
    im(536, -520, 74, 220, () => kopf('busfahrer', 566, -390, { yaw: .7, emo: 'smile', ...o.fahrer }));
    return { X, Y, g };
  };

  // ---------- 1 Treppe ----------
  S(1, 'treppe_a', k => { // kommt mit dem Glas herunter, es rutscht
    k.trans('fade', .4); k.mood('neugierig'); const r = .95; k.cam([[0, 1200, 470, 1.45], [r, 1080, 480, 1.6], [k.d, 1000, 470, 1.8]]);
    const a = k.actor('du13', { at: [[0, 'stufe9', 'lin'], [r, 'stufe6', 'lin']], legs: [[0, 'walk'], [r, 'stand']], freq: 2.4, yaw: -.55, emo: [[0, 'happy'], [r - .1, 'shocked']], lean: [[r - .1, 0], [r + .5, -20]], arms: [[0, 'carry'], [r, { L: [.95, -.2, 'open', 0, 'front'], R: [-.95, .12, 'open', 0, 'front'] }]], front: (c, i) => { if (k.t < r) { c.translate((i.aL.h[0] + i.aR.h[0]) / 2, (i.aL.h[1] + i.aR.h[1]) / 2 - 34); c.rotate(Math.sin(k.t * 13) * .28 * k.t); P.draw(c, 'gips_gurken', {}); } } });
    k.fg(); if (k.t >= r) { const u = k.t - r; k.prop('gips_gurken', { at: [a.x - 70 - u * 330, a.y - 200 - u * 330 + u * u * 300, a.ppm], rot: -u * 260 }); }
    k.sfx('hop', .2, .4); k.sfx('hop', .5, .4); k.sfx('hop', .8, .4); k.sfx('slide_up', r, .7);
  });
  S([1, 'Glas'], 'treppe_a', { blur: 7 }, k => { // Zeitlupe: Hechtsprung, gefangen – und dann der Blick nach unten
    const f = k.w('und') - .05, v = k.w('vergisst') + .15; k.cam([[0, 960, 540, 1.1], [f, 930, 520, 1.2], [k.d, 930, 540, 1.32]]);
    const ro = k.kf([[0, -20], [f, -38], [v, -34], [k.d, -26]]), x = k.kf([[0, 1330], [f, 1180, 'out'], [k.d, 1140, 'lin']]), y = k.kf([[0, 960], [f, 950, 'out'], [k.d, 1010, 'in']]), auf = k.t >= f;
    
    const a = k.actor('du13', { at: [x, y, 480], rot: ro, shadow: false, legs: 'fly', emo: [[0, 'strain'], [f, 'proud'], [v, 'curious'], [v + .3, 'shocked']], look: [[0, -1, 0], [v - .1, -1, 0], [v + .1, -1, 1]], arms: [[0, { L: [1, -.12, 'open', 0, 'front'], R: [.95, -.35, 'open'] }], [f, { L: [.98, -.14, 'palm', 0, 'front'], R: [.95, -.35, 'open'] }], [v + .1, { L: [.9, -.3, 'palm', 0, 'front'], R: [.9, -.6, 'open'] }]] });
    const q = ro * Math.PI / 180, hy = a.y - 168 * a.s, vx = a.handL[0] - a.x, vy = a.handL[1] - hy, hd = [a.x + vx * Math.cos(q) - vy * Math.sin(q), hy + vx * Math.sin(q) + vy * Math.cos(q)], fr = Math.max(0, 1 - k.t / f); // Handpunkt mitdrehen
    k.prop('gips_gurken', { at: [hd[0] - 34 - 120 * fr, hd[1] - 78 - 260 * fr, 560], rot: k.kf([[0, -110], [f, 0, 'lin'], [f + .12, 9], [f + .25, 0]]) });
    if (k.t < v) k.fx('speed', { a: .5, r: 640 }); k.sfx('whoosh', 0, .8); k.sfx('ding', f, .8); k.sfx('suspense_hit', v + .2, .5);
  });
  S([1, 'Treppe', 2], 'treppe_a', { off: -.05 }, k => { // Absturz
    const z = .62; k.cam([[0, 900, 520, 1.15], [z, 720, 620, 1.35], [k.d, 700, 640, 1.4]]); k.shake(z, .4, 30); k.shake(.22, .2, 14); k.shake(.42, .2, 14);
    for (const [i, t] of [[5, .2], [2, .42]]) { const q = k.a('stufe' + i); k.fx('impact', { x: q.x - 30, y: q.y - 60, t0: t, s: .9, dur: .25 }); k.sfx('thud', t, .8); }
    if (k.t < z) k.actor('du13', { at: [[0, 'stufe7'], [.2, 'stufe5', 'lin'], [.42, 'stufe2', 'lin'], [z, 'unten', 'lin']], dy: -90 - 110 * Math.abs(Math.sin(k.t / .21 * Math.PI)), rot: -k.t * 760, legs: 'fly', arms: 'up', emo: 'shocked', shadow: false });
    k.fg(); const q = k.a('unten'); k.sfx('bigthud', z, 1); k.sfx('crack', z + .05, .8); k.fx('impact', { x: q.x, y: q.y - 90, t0: z, s: 2.4, dur: .35 }); for (let i = 0; i < 3; i++) k.fx('dust', { x: q.x + (i - 1) * 90, y: q.y - 20, t0: z + i * .05, s: 2.4, dur: 1.1, n: 11 });
  });
  S(2, 'treppe_a', { off: .02 }, k => { // Glas heil. DU nicht.
    const b = k.w('gebrochen'); k.cam([[0, 650, 700, 1.4], [b - .1, 650, 710, 1.45], [b + .2, 670, 780, 1.8], [k.d, 670, 780, 1.85]]);
    k.fg(); const a = k.actor('du13', { at: 'unten', dy: -14, s: 1.2, legs: 'sitfloor', yaw: 0, tilt: [[0, 14], [b, 10]], emo: [[0, 'dizzy'], [b - .1, 'strain'], [b + .6, 'ko']], arms: { L: [.3, .7, 'open'], R: [.86, -.55, 'grip', 0, 'front'] }, hold: { R: { p: 'gips_gurken', y: -64, s: 1.1, under: true } } });
    k.fx('stars', { x: a.head[0], y: a.head[1] - 95, r: 100 }); k.fx('dust', { x: a.x, y: a.y, t0: -.25, s: 2.4, dur: .9 }); k.sfx('ding', .15, .8); k.sfx('crack', b, 1);
    if (k.t < .9) k.draw(c => { const [x, y] = a.handR, u = clamp(k.t / .9); c.globalAlpha = 1 - u; for (let i = 0; i < 8; i++) { const w = i * .785 + .3; line(c, [[x + Math.cos(w) * (80 + u * 30), y - 52 + Math.sin(w) * (80 + u * 30)], [x + Math.cos(w) * (105 + u * 45), y - 52 + Math.sin(w) * (105 + u * 45)]], 10, '#fff3a0'); } });
    if (k.t > b) k.draw(c => { const u = k.t - b, p = 1 + .12 * Math.sin(u * 14); c.translate(a.x + 80 * a.s, a.y - 76); c.scale(p, p); for (const [x, y, r] of [[34, -62, .5], [74, -24, 1.2], [78, 22, 1.8]]) { c.save(); c.translate(x, y); c.rotate(r); shape(c, poly([[-7, -26], [11, -26], [3, -6], [14, -6], [-9, 30], [-3, 4], [-13, 4]]), '#ff4d4d', { lw: 6, sh: false }); c.restore(); } });
  });

  // ---------- 2 Arzt ----------
  const AB = { du: [700, 930, 335], arzt: [1120, 945, 322] }; // DU sitzt auf dem gelben Hocker der Kulisse
  const SITZ = 176;
  S([2, 'Gips'], 'arzt_a', k => { // Gips, Klopfprobe
    const kn = k.w('Knie'); k.cam([[0, 850, 640, 1.48], [kn, 850, 655, 1.6], [k.d, 850, 636, 1.5]]);
    k.actor('du13', { at: AB.du, legs: 'sit', seat: SITZ, yaw: .1, emo: [[0, 'deadpan'], [kn, 'scared'], [kn + .5, 'awkward']], look: [.5, .9], arms: { L: [-.35, .62, 'grip', 0, 'front'], R: [-.5, .5, 'grip', 0, 'front'] }, mid: gipsSitz(SITZ), front: (c, i) => { c.translate((i.aL.h[0] + i.aR.h[0]) / 2, i.aL.h[1] - 30); P.draw(c, 'gips_gurken', {}); } });
    const d = AB.du, g = d[2] * .00253; k.fx('burst', { x: d[0] + 57 * g, y: d[1] - 80 * g, t0: .05, n: 26, colors: ['#ffffff', '#e8ecf6'], v: 420, r: 8 }); k.sfx('pop', .05); k.sfx('knock', kn, .9); k.sfx('knock', kn + .22, .9);
    const kl = k.kf([[0, 0], [kn - .15, 0], [kn, 1, 'in'], [kn + .1, .2], [kn + .22, 1, 'in'], [kn + .4, 0]]);
    k.actor('arzt', { at: AB.arzt, dx: -40, legs: 'crouch', yaw: -.6, lean: -14, emo: [[0, 'smile'], [kn + .3, 'happy']], look: [-.8, .7], arms: { L: [.82 + .18 * kl, .56 - .04 * kl, 'fist', 0, 'front'], R: [.1, .7, 'fist'] } });
    if (k.t > kn && k.t < kn + .5) k.draw(c => { const x = d[0] + 108 * g, y = d[1] - 90 * g; for (let i = 0; i < 3; i++) { const w = -.9 + i * .9; line(c, [[x + Math.cos(w) * 20, y + Math.sin(w) * 20], [x + Math.cos(w) * 48, y + Math.sin(w) * 48]], 12, '#ffd23e'); } });
  });
  S([2, 'Sechs'], 'arzt_a', { blur: 5 }, k => { // Kalender: sechs Wochen
    k.cam([[0, 960, 522, 1.08], [k.d, 960, 520, 1.15]]); const n = k.kf([[.1, 0], [k.w('auftreten'), 6, 'lin']]); for (let i = 0; i < 6; i++) k.sfx('zip', .12 + i * (k.w('auftreten') - .1) / 6, .4);
    k.actor('du13', { at: [560, 1180, 640], yaw: .4, legs: 'sit', seat: 150, emo: [[0, 'surprised'], [k.w('nicht'), 'worried'], [k.w('auftreten') + .1, 'deadpan']], look: [[0, .9, -.4], [k.w('auftreten'), .9, .5], [k.w('auftreten') + .25, 0, 0]], arms: { L: [-.35, .62, 'grip', 0, 'front'], R: [-.5, .5, 'grip', 0, 'front'] }, front: (c, i) => { c.translate((i.aL.h[0] + i.aR.h[0]) / 2, i.aL.h[1] - 30); P.draw(c, 'gips_gurken', {}); } });
    k.prop('gips_kalender', { at: [1270, 560, 640], rot: [[0, 8], [.25, -3, 'back'], [k.d, 1]], n }); k.sfx('paper', 0, .8);
    k.draw(c => { for (const d of [-1, 1]) { const x = 1270 + d * 262, y = 700; tube(c, [x + d * 260, y + 330], [x + d * 170, y + 120], [x + d * 26, y + 20], 74, '#ffffff'); shape(c, ell(x - d * 14, y, 46, 38, d * .2), '#9a6440', { shW: 14 }); for (let i = 0; i < 3; i++) shape(c, rr(x - d * 50 - 24, y - 30 + i * 22, 48, 20, 10), '#9a6440', { lw: 6, sh: false }); } });
  });
  S(3, 'arzt_a', k => { // Kruecken, "steh mal auf" -> alles steht
    const g = k.w('Krücken') + .15, m = k.w('aufstehen'), s = k.w('auf', 2); k.freeze([[s + .12, 99]], { from: [AB.du[0], AB.du[1]] });
    k.cam([[0, 900, 640, 1.42], [m - .2, 890, 630, 1.5], [s, 870, 600, 1.42], [s + .9, 890, 600, 1.56], [k.d, 890, 600, 1.6]]);
    const zu = k.t < g, steh = k.t >= s - .1;
    k.prop('gips_gurken', { at: 'liegesitz', dx: 90, dy: -34 });
    k.actor('arzt', { at: AB.arzt, dx: [[0, 60], [g - .25, -70], [g + .3, 0]], yaw: -.55, emo: [[0, 'smile'], [m - .1, 'happy'], [s - .3, 'laugh']], look: [-.8, .1], legs: 'stand', arms: [[0, { L: [.92, .1, 'grip', 0, 'front'], R: [.2, .5, 'grip', 0, 'front'] }], [g, 'hipL'], [m - .15, { L: [.8, .3, 'palm', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] }], [m + .15, { L: [.8, -.25, 'palm', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] }], [m + .45, { L: [.8, .2, 'palm', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] }], [m + .75, { L: [.8, -.35, 'palm', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] }]], hold: zu ? { L: { p: 'gips_kruecke', rot: 12 } } : null });
    k.actor('du13', { at: AB.du, legs: [[0, 'sit'], [s - .1, 'cast']], seat: SITZ, dy: [[s - .1, 0], [s + .02, -26, 'out'], [s + .14, 0, 'in']], mid: steh ? null : gipsSitz(SITZ), yaw: [[0, .3], [s, .3], [s + .5, 0], [s + .7, .6]], emo: [[0, 'curious'], [g, 'happy'], [s - .4, 'determined'], [s - .1, 'proud'], [s + .55, 'surprised'], [s + .95, 'worried']], look: [[0, .8, 0], [s + .4, .3, 0], [s + .7, 1, -.1]], arms: [[0, 'lap'], [g - .3, { L: [.2, .8, 'relax'], R: [.9, .05, 'open', 0, 'front'] }], [g, 'crutch']], hold: zu ? null : METALL() });
    k.sfx('squeak', g, .4); k.sfx('streng', s - .3, .4); k.sfx('boing', m, .3);
  });
  S(4, 'arzt_a', { blur: 3 }, k => { // nah: ein Fuss zaehlt, Kruecken nicht
    k.freeze(true); const z = k.w('Krücken'), n = k.w('zählen'); k.cam([[0, 930, 760, 1.75], [k.d, 930, 740, 1.85]]);
    const D = [930, 990, 760]; k.actor('du13', { at: D, legs: 'cast', arms: 'crutch', yaw: 0, emo: 'worried', hold: METALL() });
    const g = D[2] * .00253, u = clamp((k.t - k.w('einem')) / .25), v = clamp((k.t - n) / .25);
    k.draw(c => { if (u > 0) { const s = EASE.back(u); c.save(); c.translate(D[0] - 8, D[1] - 34 * g); c.scale(s, s); c.beginPath(); c.ellipse(0, 0, 100, 66, 0, 0, 7); c.strokeStyle = INK; c.lineWidth = 26; c.stroke(); c.strokeStyle = '#ffd23e'; c.lineWidth = 13; c.stroke(); c.restore(); }
      if (v > 0) for (const d of [-1, 1]) { const s = EASE.back(v), x = D[0] + d * 158 * g, y = D[1] - 60 * g; c.save(); c.translate(x, y); c.scale(s, s); for (const [w, q] of [[36, INK], [20, '#ff4d4d']]) { line(c, [[-44, -44], [44, 44]], w, q); line(c, [[44, -44], [-44, 44]], w, q); } c.restore(); } }, true);
    k.sfx('pop', k.w('einem'), .8); k.sfx('fail', n, .6);
  });
  S(5, 'arzt_a', { blur: 6, off: -.35 }, k => { // Oh nein.
    k.freeze(true); k.cam([[0, 900, 490, 1.08], [k.d, 890, 486, 1.18]]);
    k.actor('arzt', { at: [1420, 1375, 640], yaw: -.6, emo: 'laugh', look: [-.8, .1], arms: { L: [.75, -.3, 'palm', 0, 'front'], R: [.2, .9, 'relax'] } });
    k.actor('du13', { at: [820, 1370, 780], legs: 'cast', arms: 'crutch', hold: METALL(), yaw: [[0, .55], [.2, .55], [.32, 0]], emo: [[0, 'surprised'], [.3, 'deadpan']], look: [[0, 1, -.1], [.2, 1, -.1], [.32, 0, 0]] });
  });

  // ---------- 3 Montage ----------
  S(6, 'kueche_b', k => { // Toast
    const p = .5, s = .82; k.freeze([[s, 99]], { from: [700, 1080] }); k.cam([[0, 960, 540, 1.05], [k.d, 980, 520, 1.16]]); k.mood('schleich');
    k.prop('gips_toaster', { at: [1190, 652, 520] }); const w = k.wkf([[p, 0], [p + .3, 1, 'out'], [p + .32, 1]]); for (const [d, r] of [[-70, -16], [70, 20]]) if (k.wt > p) k.prop('gips_toast', { at: [1190 + d * (1 + w * .9), 560 - w * (d < 0 ? 330 : 250), 520], rot: r * w * 2 }); k.prop('gips_toaster', { at: [1190, 652, 520] });
    k.actor('du13', { at: [640, 1262, 590], legs: [[0, 'sit'], [s - .05, 'cast']], seat: 110, yaw: .4, dy: [[s - .05, 0], [s + .06, -40, 'out'], [s + .18, 0, 'in']], emo: [[0, 'happy'], [p, 'star'], [s + .25, 'surprised'], [s + .5, 'annoyed']], look: [[0, .8, .3], [s, 1, -.7]], arms: [[0, { L: [-.2, .8, 'relax', 0, 'front'], R: [-.2, .8, 'relax', 0, 'front'] }], [s - .1, { L: [.42, .74, 'fist', 0, 'front'], R: [.95, -.35, 'open', 0, 'front'] }]], hold: [[0, null], [s - .1, { L: { p: 'gips_kruecke', rot: 6 } }]] });
    k.sfx('ding', p, .8); k.sfx('boing', p, .4);
  });
  S([6, 'stehen'], 'garten_a', { off: -.1 }, k => { // Hund springt
    const s = .42; k.freeze([[s, 99]], { from: [640, 1010] }); k.cam([[0, 960, 700, 1.4], [k.d, 1000, 690, 1.5]]);
    k.prop('pigeon', { at: [1330, 500, 330], dx: k.wkf([[0, 130], [s, 0, 'lin']]), flip: true, fly: 1 });
    k.prop('ball', { at: [1330, 640, 360], dx: k.wkf([[0, -330], [s, 0, 'lin']]), dy: k.wkf([[0, 40], [s, 0, 'out']]), spin: k.wt * 6 });
    k.prop('dog', { at: 'vorne', dx: k.wkf([[0, -80], [s, 150, 'lin']]), dy: k.wkf([[0, 0], [.1, 0], [s, -170, 'out']]), mode: k.wt > .1 ? 'jump' : 'run', s: 1.15, shadow: 120 });
    k.actor('du13', { at: [660, 1035, 330], mid: k.t < s ? gipsSitz(18, 1) : null, legs: [[0, 'sitfloor'], [s - .05, 'cast']], yaw: .4, dy: [[s - .05, 0], [s + .08, -40, 'out'], [s + .2, 0, 'in']], emo: [[0, 'joy'], [s + .2, 'annoyed']], look: [1, -.4], arms: [[0, 'reach'], [s - .05, 'crutch']], hold: [[0, null], [s - .05, METALL()]] });
    k.sfx('bark', .05, .7);
  });
  S([6, 'aufstehst'], 'kinderzimmer_c', { off: .12, amb: [.9, .93, 1] }, k => { // Dusche: Wasser bleibt haengen
    k.freeze([[.3, 99]], { from: [420, 800] }); k.cam([[0, 600, 470, 1.3], [k.d, 600, 460, 1.42]]);
    const c = k.ctx, R = 742; c.save(); c.beginPath(); c.rect(-200, -200, 2400, R + 200); c.clip();
    k.actor('du13', { at: [470, 1172, 520], shadow: false, legs: 'cast', sp: { outfit: 'tshirt', pattern: undefined, top: '#e9b48a', cord: undefined }, arms: 'down', emo: [[0, 'calm'], [.5, 'curious'], [.8, 'deadpan']], look: [[0, 0, 0], [.5, 0, -1], [.75, 0, 0]], overHead: q => { for (const [x, y, r] of [[-96, -122, 40], [-40, -156, 48], [26, -166, 50], [84, -136, 42], [-4, -120, 40], [120, -92, 28], [-128, -84, 28], [44, -206, 26]]) shape(q, ell(x, y, r), '#ffffff', { lw: 7, shW: 14 }); } }); c.restore();
    k.draw((q, t) => { line(q, [[250, 160], [330, 40], [470, 76]], 26); line(q, [[250, 160], [330, 40], [470, 76]], 13, '#c9d3e6'); shape(q, poly([[400, 128], [540, 128], [512, 92], [428, 92]]), '#c9d3e6', { shW: 14 }); for (let i = 0; i < 70; i++) { const u = (rnd(i) + t * 1.7) % 1, x = 410 + (i % 11) * 12 + (i % 11 - 5) * 46 * u, y = 146 + u * 590; if (Math.abs(x - 470) < 150 && y > 250 && y < 760) continue; shape(q, ell(x, y, 9, 18), '#e8f8ff', { lw: 6, sh: false }); } });
    k.sfx('drip', .05, .8); k.sfx('splash', 0, .4);
  });
  S([6, 'Und'], 'wohnzimmer_c', { off: -.05 }, k => { // auf, zu, auf, zu
    const F = [[.18, .5], [.68, 1], [1.18, 99]]; k.freeze(F, { from: [820, 900] }); k.cam([[0, 860, 560, 1.12], [k.d, 850, 540, 1.3]]);
    const steht = F.some(([a, b]) => k.t >= a - .04 && k.t < b - .04), a = [...F].reverse().find(f => k.t >= f[0] - .1);
    k.prop('dog', { at: [300, 1010, 420], dx: k.wkf([[0, -250], [.54, 260, 'lin'], [1, 700, 'lin']]), mode: 'run', s: .95, shadow: 120 });
    k.actor('du13', { at: [870, steht ? 960 : 925, 480], legs: steht ? 'cast' : 'sit', seat: 105, mid: steht ? null : gipsSitz(105), dy: a ? -34 * Math.sin(clamp((k.t - a[0] + .1) / .2) * Math.PI) : 0, squash: k.t < .15 || (k.t > .46 && k.t < .6) || (k.t > .96 && k.t < 1.1) ? .07 : 0, emo: [[0, 'determined'], [.7, 'strain'], [1.35, 'deadpan']], look: [[0, 0, .8], [1.2, 0, .8], [1.35, 0, 0]], arms: 'crutch', hold: METALL({ L: { len: steht ? 156 : 82 }, R: { len: steht ? 156 : 82 } }) });
    k.sfx('bark', .54, .5); k.sfx('squeak', .15, .6); k.sfx('squeak', .65, .6); k.sfx('squeak', 1.15, .6);
  });

  // ---------- 4 Bushaltestelle ----------
  const taube = (k, o = {}) => k.prop('pigeon', { at: [560, 330, 260], fly: 1, ...o });
  S(7, 'bushalt_a', k => { // kommt an und wartet; der Bus haengt am Bildrand
    k.freeze(true); k.mood('neugierig'); k.cam([[0, 860, 600, 1.12], [1.5, 790, 610, 1.2], [k.d, 700, 610, 1.3]]); const G = gang(k, { x: 1090, y: 882, ppm: 262, dir: -1, f: 2.1, n: 3 }); quietsch(k, { f: 2.1, n: 3 });
    k.prop('pigeon', { at: [1010, 330, 240], fly: 1, flip: true });
    k.actor('m4', { at: 'rechts', dx: -90, yaw: -.7, emo: 'sleep', arms: 'mouth' }); k.actor('m1', { at: 'bank', dx: 20, legs: 'sit', seat: 190, yaw: -.3, emo: 'curious', arms: 'phone', hold: { R: { p: 'cup', s: .9 } } });
    const n = k.t > 1.5; k.actor('du13', { ...G, yaw: [[0, -.6], [1.5, -.5], [1.8, -.7]], emo: [[0, 'smile'], [1.6, 'curious'], [2.2, 'happy']], look: [-1, 0] });
    bus(k, { at: 'bus', dx: 0 });
  });
  S([7, 'Im'], 'bushalt_a', { blur: 3 }, k => { // Zeitraffer im Stehen
    k.freeze(true); const T = [0, .62, 1.24, k.w('nicht') - .1]; let i = 0; while (i < 3 && k.t >= T[i + 1]) i++; const u = k.t - T[i];
    k.cam([[0, 770, 560, 1.02], [k.d, 770, 550, 1.1]]);
    bus(k, { at: [-250, 1080, 470], ab: 3 });
    const E = [{ emo: 'happy', yaw: -.5, look: [-1, 0] }, { emo: 'curious', yaw: -.3, look: [-1, .1], arms: { L: [-.35, .1, 'fist', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }, one: 1 }, { emo: 'sleep', tilt: 24, yaw: .1, lean: 6 }, { emo: 'deadpan', yaw: 0 }][i];
    k.actor('du13', { at: [960, 1120, 540], legs: 'cast', arms: 'crutch', hold: E.one ? { R: { p: 'gips_kruecke', len: 156, rot: -6 } } : METALL(), squash: .05 * Math.max(0, 1 - u / .15), ...E, one: undefined });
    if (i === 2) k.fx('zzz', { x: 790, y: 330, free: true });
    [['10 min', 0], ['35 min', 1], ['60 min', 2]].forEach(([s, j]) => k.text(s, { at: [1690, 170], size: 125, t0: T[j], t1: j === 2 ? 99 : T[j + 1], color: '#ffd23e', rot: 3 })); for (let j = 0; j < 3; j++) k.sfx('tick', T[j], .8);
  });
  S(8, 'bushalt_a', { off: .1 }, k => { // setzt sich -> Welt laeuft -> Bus kommt
    const z = k.w('hin') + .05, b = k.w('Bus'); k.freeze([[0, z]]); k.cam([[0, 1130, 600, 1.4], [z, 1160, 600, 1.45], [b - .3, 960, 590, 1.12], [k.d, 940, 590, 1.1]]);
    taube(k, { dx: k.wkf([[0, 380], [1.6, -900, 'lin']]), flip: true, dy: k.wkf([[0, 0], [1.6, -150]]) });
    k.actor('m4', { at: 'rechts', yaw: -.7, emo: [[0, 'sleep'], [.5, 'smile']], arms: [[0, 'mouth'], [.5, 'wave']] });
    k.actor('du13', { at: [1330, 852, 240], legs: [[0, 'cast'], [z - .1, 'sit']], seat: 158, mid: k.t > z - .08 ? gipsSitz(158) : null, dy: [[0, 0], [z - .25, 0], [z - .12, -16, 'out'], [z, 0, 'in']], yaw: [[0, -.5], [z - .4, 0], [z + .3, 0], [z + .6, -.6]], emo: [[0, 'tired'], [z, 'strain'], [z + .15, 'calm'], [z + .55, 'surprised'], [b, 'joy']], look: [[0, 0, .2], [z + .3, 0, 0], [z + .6, -1, 0]], arms: [[0, 'crutch'], [z - .05, { L: [.42, .5, 'fist', 0, 'front'], R: [-.3, .7, 'relax', 0, 'front'] }], [b, { L: [.42, .5, 'fist', 0, 'front'], R: [.8, -.6, 'fist'] }]], hold: k.t < z - .05 ? METALL() : { L: { p: 'gips_kruecke', len: 118, rot: 4 } } });
    k.sfx('plopp', z, .7); k.sfx('engine', z + .3, .8); k.sfx('brake', b + .1, .7); k.sfx('flap', z + .1, .5);
    bus(k, { at: 'bus', dx: [[0, 0], [.35, 40, 'in'], [b - z + .35, 640, 'out']] });
  });
  S(9, 'bushalt_a', k => { // steht auf -> Bus steht
    const s = k.w('stehst') + .3; k.freeze([[s, 99]], { from: [1330, 860] }); k.cam([[0, 1160, 610, 1.3], [s + .5, 1120, 620, 1.32], [k.d, 960, 640, 1.42]]);
    k.actor('m4', { at: 'rechts', yaw: -.7, emo: 'smile', arms: 'wave' });
    const geh = k.t > s + .3, G = gang(k, { x: 1330, y: 852, ppm: 270, dir: -1, f: 3.4, n: 4, t0: s + .3, A: 20 }), wu = clamp((k.t - s - .3) / 1.2); if (geh) bus(k, { at: 'bus', dx: 640 });
    const sit = k.t < s - .08; k.actor('du13', geh ? { ...G, at: [G.x + 20 * wu, 852 + 190 * wu, 240 + 60 * wu], emo: 'star', look: [-1, 0] } : { at: [1330, 852, 240], legs: sit ? 'sit' : 'cast', seat: 158, mid: sit ? gipsSitz(158) : null, dy: [[s - .1, 0], [s + .05, -30, 'out'], [s + .18, 0, 'in']], yaw: -.6, emo: 'joy', look: [-1, 0], arms: 'crutch', hold: METALL({ L: { len: sit ? 120 : 156 }, R: { len: sit ? 120 : 156 } }) });
    quietsch(k, { f: 3.4, n: 4, t0: s + .3 }); k.sfx('hiss', .05, .5);
    if (!geh) bus(k, { at: 'bus', dx: 640 });
  });
  const tuer = [560, 1190, 640]; // Bus nah: Tuer liegt bei x+312..512 (Einheiten 1/400 m)
  S([9, 'Der'], 'bushalt_a', { blur: 4, off: -.05 }, k => { // vor der Tuer: laecheln, winken
    k.freeze(true); const f = k.w('stehen'); k.cam([[0, 1010, 590, 1.02], [k.d, 1030, 580, 1.1]]); bus(k, { at: [240, 1200, 640], ab: 2, fahrer: { emo: 'smile', look: [1, 0] } });
    k.actor('du13', { at: [1560, 1230, 620], legs: 'cast', yaw: -.55, emo: [[0, 'joy'], [f, 'happy'], [f + .5, 'awkward']], look: [-1, -.2], arms: { R: [.42, .74, 'fist', 0, 'front'], L: [.95, k.t < f + .4 ? -.12 + .12 * Math.sin(k.t * 13) : .05, 'open', 0, 'front'] }, hold: { R: { p: 'gips_kruecke', len: 156, rot: -6 } } }); k.sfx('knock', .2, .4);
  });
  S([9, 'Die'], 'bushalt_a', { blur: 5, off: -.05 }, k => { // Tueren zu: hebeln, nichts
    k.freeze(true); const n = k.w('zu'), h = [.25, .6]; k.cam([[0, 960, 560, 1.06], [n, 980, 550, 1.1], [n + .15, 1060, 552, 1.15], [k.d, 1062, 552, 1.18]]); for (const q of h) k.shake(q, .16, 9);
    bus(k, { at: [-140, 1330, 860], ab: 3 });
    const zug = k.kf([[0, 0], [.25, 1, 'back'], [.5, .3], [.75, 1, 'back'], [n - .15, .6], [n, 0]]);
    k.actor('du13', { at: [1420, 1550, 830], legs: 'cast', yaw: [[0, -.55], [n - .02, -.45], [n + .12, 0]], lean: 10 * zug, emo: [[0, 'strain'], [n - .02, 'deadpan']], look: [[0, -1, .1], [n, -1, .1], [n + .12, 0, 0]], arms: [[0, { L: [.92, .12, 'fist', 0, 'front'], R: [-.75, .25, 'fist', 0, 'front'] }], [n, 'crutch']], hold: [[0, { L: { p: 'gips_kruecke', len: 120, rot: 78 } }], [n, METALL()]] });
    for (const q of h) k.sfx('metal', q, .5); k.sfx('streng', .15, .5); k.sfx('creak', .6, .5);
  });

  // ---------- 5 Zu Fuss ----------
  S(10, 'gehweg_a', k => { // an eingefrorenen Leuten vorbei
    k.freeze(true); k.trans('whip', .25); const G = gang(k, { x: 560, y: 1000, ppm: 320, dir: 1, f: 2.6, A: 21 }); quietsch(k, { f: 2.6 }); k.cam([[0, 760, 640, 1.2], [k.d, 1040, 640, 1.25]]);
    k.actor('m6', { at: [330, 850, 215], yaw: .4, emo: 'laugh', arms: 'eat', hold: { R: { p: 'icecream', s: 1.2, y: -20 } } });
    const M = k.actor('m9', { at: [1330, 880, 245], yaw: -.4, emo: 'shocked', arms: { L: [.75, .1, 'open', 0, 'front'], R: [.75, .2, 'open', 0, 'front'] }, lean: -8 }); for (const [x, y, r, p] of [[-20, -190, 10, 'box'], [-90, -250, 30, 'roll'], [-140, -170, -20, 'roll'], [60, -270, 60, 'roll'], [-60, -120, 80, 'roll'], [90, -150, 10, 'roll']]) k.prop(p, { at: [M.x + x, M.y + y, 250], rot: r, w: 100, hh: 70 });
    k.actor('m12', { at: 'rechts', dx: 90, yaw: -.6, legs: 'walk', phase: .5, emo: 'joy', arms: 'wave' });
    k.prop('dog', { at: [960, 800, 220], mode: 'jump', flip: true, s: .9 }); for (const [x, y] of [[300, 420], [860, 380], [1500, 300]]) k.prop('pigeon', { at: [x, y, 230], fly: 1, seed: x });
    k.actor('du13', { ...G, emo: 'annoyed', look: [.8, 0] });
  });
  S([10, 'Für'], 'strasse_a', k => { // fuer alle anderen: sofort da
    const p = k.w('sofort') - .05; k.cam([[0, 960, 640, 1.35], [p, 970, 650, 1.35], [p + .15, 950, 675, 1.38], [k.d, 950, 675, 1.42]]); k.shake(p, .2, 8); const M = [1190, 985, 330], D = [760, 1000, 350];
    k.actor('mama', { at: M, yaw: [[0, .35], [p + .12, .35], [p + .3, -.6]], dy: [[p + .15, 0], [p + .3, -44, 'out'], [p + .45, 0, 'in']], emo: [[0, 'happy'], [p + .18, 'shocked']], talk: [[0, .4], [.2, .1], [.4, .5], [.55, .1], [.7, .5], [p, .3], [p + .1, 0]], arms: [[0, { R: [.96, -.12, 'grip', 0, 'front'], L: [-.02, .74, 'fist', 0, 'mid', 1] }], [p + .18, { R: [.96, -.12, 'grip', 0, 'front'], L: [.9, -.1, 'open'] }]], hold: { R: { p: 'gips_handy', s: 1.3, rot: 14, x: -8 } } });
    if (k.t > p) { k.actor('du13', { at: D, legs: 'sitfloor', yaw: .1, tilt: 10, emo: [[p, 'ko'], [p + .5, 'tired']], arms: { L: [.8, .7, 'open'], R: [.5, .8, 'open'] }, mid: gipsSitz(18) }); k.prop('gips_kruecke', { at: D, dx: -190, dy: -14, rot: 82 }); k.fx('sweatfly', { x: D[0], y: D[1] - 330, r: 130 }); }
    k.fx('burst', { x: D[0], y: D[1] - 180, t0: p, n: 26, colors: ['#ffffff', '#cdeeff'], v: 520, r: 9 }); k.fx('impact', { x: D[0], y: D[1] - 170, t0: p, s: 1.9, color: '#ffffff', dur: .28 }); k.sfx('pop', p, 1); k.sfx('gasp', p + .3, .7);
  });
  P.reg('gips_handy', c => { shape(c, rr(-20, -46, 40, 78, 9), '#3b3f55', { lw: 7, shW: 9 }); shape(c, rr(-13, -36, 26, 50, 4), '#8fd6ff', { lw: 4, sh: false }); });
  const jogger = (k, x, y, ppm) => k.actor('m8', { at: [x, y, ppm], dy: -58, legs: 'run', phase: .22, freq: 2.4, yaw: -.7, emo: 'determined', arms: 'run', sp: { outfit: 'tshirt', top: '#ff5d73', pattern: undefined, shorts: 1, pants: '#3f7fd1', hat: undefined, glasses: undefined, beard: undefined, build: 'adult' } });
  S([10, 'Für', 2], 'gehweg_b', k => { // zwei Stunden, Jogger in der Luft
    k.freeze(true); const G = gang(k, { x: 520, y: 1010, ppm: 410, dir: 1, f: 2.1, A: 19 }); quietsch(k, { f: 2.1 }); k.cam([[0, 860, 600, 1.12], [k.d, 930, 610, 1.18]]);
    k.prop('pigeon', { at: [960, 330, 240], fly: 1 }); k.prop('pigeon', { at: [1130, 270, 200], fly: 1, seed: 2 }); jogger(k, 1390, 940, 285);
    const a = k.actor('du13', { ...G, emo: 'tired', look: [.6, .4] }); k.fx('sweatfly', { x: a.head[0], y: a.head[1], r: 90 });
    k.text('2 STUNDEN', { at: [1470, 118], size: 115, t0: k.w('zwei') - .05, color: '#ffd23e', rot: -2 }); k.sfx('fail', k.w('zwei'), .4);
  });
  S(11, 'gehweg_a', { blur: 4, off: .02 }, k => { // Quietschen, nah
    k.freeze(true); const f = 2.2, G = gang(k, { x: 640, y: 1010, ppm: 470, dir: 1, f, A: 17 }); quietsch(k, { f }); k.cam([[0, 800, 610, 1.14], [k.d, 1040, 610, 1.18]]);
    k.actor('m16', { at: [1590, 930, 370], yaw: -.6, emo: 'joy', arms: 'thumb' });
    const a = k.actor('du13', { ...G, emo: [[0, 'annoyed'], [k.w('quietschen') + .2, 'furious'], [k.d - .35, 'deadpan']], look: [[0, .5, .7], [k.d - .35, 0, 0]] });
    for (const [h, q] of [[a.handL, G.hold.L], [a.handR, G.hold.R]]) quak(k, h[0] - Math.sin(q.rot * Math.PI / 180) * q.len * a.s, 1000, G.u / f, 1.3);
  });

  // ---------- 6 Opas Kruecken ----------
  S([11, 'Also'], 'opazimmer_a', k => { // Schrank
    k.freeze(true); const h = k.w('Opa') + .1, r = k.w('Schrank') + .05; k.cam([[0, 860, 620, 1.12], [h, 790, 600, 1.3], [k.d, 830, 590, 1.42]]);
    const raus = k.t >= r, q = clamp((k.t - r) / .3);
    if (!raus) for (const d of [0, 1]) k.prop('crutch', { at: 'kruecken', dx: -14 + d * 42, dy: -128, rot: -4 + d * 9, worn: 1, len: 156, s: 1.05 });
    if (k.t > h) k.prop('gips_kruecke', { at: [1130, 1000, 383], dy: -14, rot: 84 });
    const G = gang(k, { x: 1190, y: 985, ppm: 385, dir: -1, f: 3.2, n: 3 }), an = k.t > .94;
    k.actor('du13', { ...G, yaw: [[0, -.6], [r + .25, -.5], [r + .5, 0]], emo: [[0, 'determined'], [h, 'curious'], [r, 'star']], look: [[0, -.8, 0], [r + .2, -.6, .2], [r + .5, 0, 0]], arms: !an ? 'crutch' : [[0, 'crutch'], [h, { L: [.98, .02, 'open', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }], [r, { L: [.92, -.12, 'fist', 0, 'front'], R: [.92, -.12, 'fist', 0, 'front'] }]], lean: an ? k.kf([[.94, 0], [h, -9], [r, -9], [r + .25, 4, 'back']]) : G.lean, hold: !an ? G.hold : raus ? HOLZ({ L: { len: 156, rot: 10 }, R: { len: 156, rot: -10 } }) : k.t > h ? { R: { p: 'gips_kruecke', len: 156, rot: -6 } } : METALL() });
    quietsch(k, { f: 3.2, n: 3 }); k.sfx('thud', h, .4); k.sfx('creak', h, .4); k.sfx('tada', r + .1, .5); if (raus) k.fx('burst', { x: 900, y: 420, t0: r, n: 14, colors: ['#fff3a0', '#ffffff'], v: 380, r: 7 });
  });
  S([11, 'Die', 2], 'opazimmer_a', { off: -.05 }, k => { // lautlos
    k.freeze(true); const f = 2.4, n = 3, G = gang(k, { x: 640, y: 1020, ppm: 430, dir: 1, f, n, holz: 1, A: 19 }); quietsch(k, { f, n, stumm: 1 }); k.cam([[0, 820, 640, 1.25], [k.d, 960, 620, 1.4]]);
    k.actor('du13', { ...G, emo: [[0, 'curious'], [.55, 'happy'], [n / f, 'proud']], look: [[0, .3, .8], [.6, 0, 0]] });
  });
  S([11, 'Nur'], 'opazimmer_a', { blur: 8, off: -.08 }, k => { // nah: neu gegen abgelaufen
    k.freeze(true); k.mood('ruhig'); const a = k.w('abgelaufen') - .1; k.cam([[0, 960, 560, 1.02], [a, 1010, 580, 1.12], [k.d, 1040, 590, 1.2]]);
    k.draw(c => { const g = c.createLinearGradient(0, 820, 0, 1100); g.addColorStop(0, 'rgba(60,20,90,0)'); g.addColorStop(1, 'rgba(60,20,90,.35)'); c.fillStyle = g; c.fillRect(-200, 820, 2400, 400); });
    k.prop('gips_gummi', { at: [540, 950, 520], s: 1.3, free: true, rot: 3, shadow: 100 });
    k.prop('gips_gummi', { at: [1275, 965, 600], s: 1.45, worn: 1, free: true, rot: [[0, -5], [.8, 4], [a, -4], [k.d, -2]], shadow: 100 });
    k.actor('du13', { at: [900, 1330, 600], legs: 'cast', emo: [[0, 'curious'], [.9, 'confused'], [a, 'think']], yaw: [[0, -.35], [.5, -.35], [.85, .35]], look: [[0, -1, .5], [.5, -1, .5], [.8, 1, .6]], arms: { L: [.88, -.8, 'grip', 0, 'back'], R: [.88, -.8, 'grip', 0, 'back'] } }); // haelt beide Kruecken hoch
    if (k.t > a) k.draw(c => { const u = clamp((k.t - a) / .3), s = EASE.back(u); c.translate(1271, 811); c.scale(s, s); c.beginPath(); c.ellipse(0, 0, 220, 120, .28, 0, 7); c.strokeStyle = INK; c.lineWidth = 24; c.stroke(); c.strokeStyle = '#ffd23e'; c.lineWidth = 11; c.stroke(); }, true); k.sfx('pop', a, .6); k.sfx('creak', .5, .4);
  });

  // ---------- 7 Fenster ----------
  const OPA = { free: false, hold: { R: { p: 'cup', steam: 1 } }, arms: { R: [-.3, .3, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] } };
  const DUS = [470, 1262, 660]; // sitzt links neben Opa
  const duSitz = (k, o = {}) => { k.prop('gips_hocker', { at: DUS }); return k.actor('du13', { at: DUS, legs: 'sit', seat: 150, mid: gipsSitz(150), arms: { L: [.34, .42, 'fist', 0, 'front'], R: [-.3, .72, 'relax', 0, 'front'] }, hold: { L: { p: 'crutch', worn: 1, len: 130, rot: 7 } }, ...o }); };
  S(12, 'wohnzimmer_b', { off: .05 }, k => { // setzt sich zu Opa -> Farbe
    const z = k.w('dich') + .35; k.freeze([[0, z]]); k.cam([[0, 800, 572, 1.06], [z, 790, 572, 1.1], [k.d, 785, 568, 1.15]]);
    k.actor('opa', { at: 'opa', dx: 150, ...OPA, yaw: [[0, .28], [.5, .28], [.9, -.2]], emo: [[0, 'calm'], [.6, 'neutral']], look: [[0, .3, .3], [.6, .3, .3], [.9, -.9, .1]] });
    if (k.t < z - .06) { k.prop('gips_hocker', { at: DUS, free: true }); k.actor('du13', { at: DUS, legs: 'cast', arms: 'crutch', hold: HOLZ(), yaw: .4, emo: 'curious', look: [1, .1], dy: [[z - .3, 0], [z - .15, -18, 'out']] }); } else duSitz(k, { yaw: [[z, .2], [z + .4, .4]], emo: 'smile', look: [.9, 0], squash: .06 * Math.max(0, 1 - (k.t - z) / .18) });
    k.sfx('plopp', z, .6);
  });
  S(13, 'wohnzimmer_b', { blur: 2 }, k => { // DU fragt
    const n = k.w('benutzt'); k.cam([[0, 745, 500, 1.26], [k.d, 750, 500, 1.34]]);
    k.actor('opa', { at: 'opa', dx: 150, ...OPA, yaw: [[0, -.2], [n, -.2], [n + .5, .25]], emo: [[0, 'neutral'], [n, 'deadpan']], look: [[0, -.9, .1], [n + .2, -.8, .5], [n + .6, 0, .8]] });
    duSitz(k, { yaw: .3, tilt: [[0, 0], [n, 7]], emo: [[0, 'curious'], [n, 'think']], look: [[0, -.7, .7], [.55, -.7, .7], [.8, .9, 0]], arms: { L: [.4, k.kf([[0, .42], [.4, .22], [k.d, .3]]), 'fist', 0, 'front'], R: [-.3, .72, 'relax', 0, 'front'] } });
  });
  S([13, 'nie'], 'wohnzimmer_b', { blur: 4, off: .42 }, k => { // Opa schweigt
    k.cam([[0, 1000, 480, 1.7], [k.d, 1000, 490, 1.76]]);
    k.actor('opa', { at: 'opa', ...OPA, yaw: -.08, pitch: .5, emo: 'neutral', look: [-.3, .9], tilt: -3 });
  });
  S([14, 'lange'], 'wohnzimmer_b', { blur: 12, off: -.02 }, k => { // im Kaffee
    k.cam([[0, 960, 540, 1.2], [k.d, 960, 540, 1.32]]); k.draw(c => { c.fillStyle = '#6b5848'; c.fillRect(-200, -200, 2400, 1500); for (const x of [420, 960, 1500]) line(c, [[x, -100], [x + 30, 540], [x - 20, 1200]], 10, 'rgba(42,20,104,.18)'); for (const d of [-1, 1]) { tube(c, [930 + d * 900, 1150], [930 + d * 640, 900], [930 + d * 420, 700], 190, '#2f8f6b'); } });
    k.prop('gips_kaffee', { at: [930, 560, 430], face: c => { c.scale(1.1, 1.1); c.translate(0, -10); k.R.head(c, { ...k.E.cast.opa, seed: 3 }, { emo: 'sad', yaw: 0, pitch: 0, look: [0, .3], talk: 0, noblink: true }, .5); } });
    k.draw(c => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) shape(c, ell(930 + d * (352 - Math.abs(i - 1.5) * 10), 560 + i * 56, 62, 33, d * -.15), '#efc3a2', { shW: 16 }); });
    k.prop('steam', { at: [930, 440, 800], alpha: .6 });
  });
  S(15, 'wohnzimmer_b', { blur: 4 }, k => { // "Bleib sitzen, Kind."
    const kd = k.w('Kind'); k.cam([[0, 1000, 480, 1.72], [k.d, 1000, 470, 1.88]]);
    k.actor('opa', { at: 'opa', ...OPA, yaw: [[0, -.08], [.1, -.08], [kd, -.3]], pitch: [[0, .4], [kd, 0]], emo: [[0, 'neutral'], [kd - .2, 'sad'], [kd + .35, 'touched']], look: [[0, -.3, .9], [kd - .35, -.3, .9], [kd - .1, -.8, .05]], tilt: [[0, -3], [kd, 3]] });
  });
  S([15, 'Kind'], 'wohnzimmer_a', { off: .62 }, k => { // beide am Fenster
    k.trans('dissolve', .35); k.cam([[0, 1400, 600, 1.7], [k.d, 1410, 590, 1.6]]);
    k.actor('opa', { at: 'fenster', dx: 40, free: false, yaw: -.35, hold: { R: { p: 'cup', steam: 1 } }, arms: OPA.arms, emo: 'smile', look: [-.6, .4] });
    const D = [1240, 905, 300]; k.prop('gips_hocker', { at: D, shadow: 110 }); k.actor('du13', { at: D, legs: 'sit', seat: 150, mid: gipsSitz(150), yaw: .2, emo: 'think', look: [.7, .1], arms: { L: [.34, .42, 'fist', 0, 'front'], R: [-.3, .72, 'relax', 0, 'front'] }, hold: { L: { p: 'crutch', worn: 1, len: 130, rot: 7 } } });
  });
};
