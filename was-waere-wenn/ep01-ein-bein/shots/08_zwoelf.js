// Kapitel 7b – Zwoelf: Baeckerei-Raub mit Mohnbroetchen, Papas Leiter im Winter.
module.exports = (S, { P, EASE, rnd, kf, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand }) => {
  // ---------- Requisiten ----------
  P.reg('zwoelf_schein', (c, o) => { c.scale(o.k || 1, 1); shape(c, rr(-46, -25, 92, 50, 6), o.color || '#7fcf8a', { lw: 7, shW: 10 }); shape(c, ell(0, 0, 14), '#d9f5d0', { lw: 5, sh: false }); for (const d of [-1, 1]) line(c, [[d * 32, -10], [d * 32, 10]], 5, '#3c8f56'); });
  P.reg('zwoelf_buendel', c => { for (let i = 2; i >= 0; i--) { c.save(); c.translate(i * 5, -i * 9); P.draw(c, 'zwoelf_schein'); c.restore(); } shape(c, rr(-11, -27, 22, 54, 4), '#ffe08a', { lw: 6, sh: false }); });
  P.reg('zwoelf_sack', (c, o) => { // offener Sack, Ursprung = Mitte; o.geld Anzahl Scheine, o.brot Anzahl Broetchen, o.zu = zugebunden
    if (!o.zu) { shape(c, ell(0, -66, 74, 22), '#4a2f22', { lw: 8, sh: false });
      for (let i = 0; i < (o.geld || 0); i++) { c.save(); c.translate(-44 + i * 88 / Math.max(1, (o.geld || 1) - 1), -84 - (i % 2) * 18); c.rotate((i - 2) * .3 + 1.4); P.draw(c, 'zwoelf_schein', { k: .9 }); c.restore(); }
      for (let i = 0; i < Math.min(9, o.brot || 0); i++) { const [x, y] = [[-34, -70], [2, -66], [38, -70], [-18, -92], [22, -92], [-42, -94], [44, -96], [2, -114], [-22, -118]][i]; c.save(); c.translate(x, y); c.rotate((i % 3 - 1) * .3); P.draw(c, 'roll'); c.restore(); } }
    shape(c, q => { q.moveTo(-76, -66); q.bezierCurveTo(-104, 0, -128, 96, -66, 108); q.quadraticCurveTo(0, 122, 66, 108); q.bezierCurveTo(128, 96, 104, 0, 76, -66); q.quadraticCurveTo(0, -36, -76, -66); q.closePath(); }, o.color || '#c79a62', { shW: 34 });
    if (o.zu) { shape(c, smooth([[-60, -112], [0, -96], [60, -112], [38, -68], [-38, -68]]), o.color || '#c79a62', { lw: 8, shW: 12 }); line(c, [[-40, -64], [40, -64]], 16); line(c, [[-40, -64], [40, -64]], 7, '#e8553c'); }
    c.font = '92px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col('#4a2f22'); c.fillText('$', 0, 34); });
  P.reg('zwoelf_brote', (c, o) => { c.beginPath(); c.moveTo(-160, -330); c.lineTo(-160, -66); c.lineTo(-76, -66); c.quadraticCurveTo(0, -38, 76, -66); c.lineTo(160, -66); c.lineTo(160, -330); c.closePath(); c.clip(); const p = [[-36, -64], [2, -58], [38, -64], [-20, -86], [22, -86], [-46, -90], [46, -92], [2, -110], [-24, -114]]; for (let i = 0; i < Math.min(9, o.brot || 0); i++) { c.save(); c.translate(p[i][0], p[i][1]); c.rotate((i % 3 - 1) * .3); P.draw(c, 'roll'); c.restore(); } });
  P.reg('zwoelf_bon', (c, o) => { // Kassenzettel, o.l 0..1 ausgerollt; Ursprung oben Mitte
    const h = 90 + 470 * (o.l === undefined ? 1 : o.l), p = [[-150, 0], [150, 0], [150, h]]; for (let i = 0; i < 10; i++) p.push([150 - (i + .5) * 30, h + (i % 2 ? 0 : 16)]); p.push([-150, h]); c.save(); shape(c, poly(p), '#ffffff', { shW: 18 }); c.beginPath(); c.rect(-150, 0, 300, h); c.clip(); c.fillStyle = col(INK); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '50px Lilita'; c.fillText('BÄCKEREI', 0, 52); line(c, [[-116, 96], [116, 96]], 5, 'rgba(42,20,104,.5)');
    c.font = '46px Baloo'; c.fillText('9 × MOHN-', 0, 150); c.fillText('BRÖTCHEN', 0, 204); c.font = '66px Lilita'; c.fillText('4,95 €', 0, 290); line(c, [[-116, 346], [116, 346]], 5, 'rgba(42,20,104,.5)'); c.font = '52px Lilita'; c.fillStyle = col('#e2263c'); c.fillText('BEZAHLT', 0, 400); c.fillStyle = col(INK); c.font = '44px Lilita'; c.fillText('DANKE!', 0, 476); c.restore(); });
  P.reg('zwoelf_block', c => { shape(c, rr(-40, -54, 80, 104, 7), '#ffffff', { lw: 7, shW: 10 }); shape(c, rr(-40, -62, 80, 20, 6), '#2f56b0', { lw: 6, sh: false }); for (let i = 0; i < 4; i++) line(c, [[-26, -24 + i * 18], [i % 2 ? 10 : 24, -24 + i * 18]], 5, 'rgba(42,20,104,.5)'); });
  const tape = (c, x, y, w, r, k = '#cfd6e4') => { c.save(); c.translate(x, y); c.rotate(r); shape(c, poly([[-w / 2, -15], [w / 2, -17], [w / 2 - 6, -4], [w / 2 + 3, 5], [w / 2 - 3, 16], [-w / 2, 14], [-w / 2 + 6, 3], [-w / 2 - 4, -6]]), k, { lw: 6, shW: 8 }); line(c, [[-w / 2 + 16, -6], [w / 2 - 14, -7]], 4, 'rgba(255,255,255,.75)'); c.restore(); };
  // Papas Leiter: o.len, o.teil 'ganz' | 'kaputt' ; Ursprung = Fusspunkt Mitte, steht senkrecht nach oben
  P.reg('zwoelf_leiter', (c, o) => { const L = o.len || 1500, W = 74, k = '#d99a4e', n = Math.round(L / 118), bruch = o.bruch;
    for (let i = 0; i < n; i++) { const y = -70 - i * 118; if (i === 2) { line(c, [[-W - 16, y + 6], [W + 20, y - 8]], 27); line(c, [[-W - 16, y + 6], [W + 20, y - 8]], 13, '#f3d9a8'); shape(c, ell(W + 40, y - 10, 27, 19, -.1), '#f3d9a8', { lw: 7, shW: 8 }); } // Kochloeffel als Sprosse
      else if (i === 5) { line(c, [[-W, y + 14], [0, y - 2], [W, y + 12]], 27); line(c, [[-W, y + 14], [0, y - 2], [W, y + 12]], 13, '#8fc4e6'); } else { line(c, [[-W, y], [W, y]], 30); line(c, [[-W, y], [W, y]], 15, shade(k, .12)); } }
    for (const d of [-1, 1]) { shape(c, rr(d * W - 16, -L, 32, L, 9), k, { shW: 14 }); if (bruch && d > 0) shape(c, poly([[d * W - 22, -L * .55], [d * W + 22, -L * .55 - 26], [d * W + 22, -L * .55 + 26], [d * W - 22, -L * .55 + 20]]), '#7a4a26', { lw: 6, sh: false }); }
    for (const [x, y, w, r, q] of [[-W, -150, 66, .2], [-W, -196, 62, -.15], [W, -300, 68, -.25], [W, -340, 60, .12], [-W, -505, 70, .1], [W, -640, 66, .3], [W, -676, 60, -.1], [0, -660, 92, -.12, '#ffd23e'], [-W, -900, 66, -.2], [W, -1050, 66, .18]]) if (-y < L) tape(c, x, y, w, r, q);
    { c.save(); c.translate(-W, -340); c.rotate(-.5); shape(c, rr(-38, -13, 76, 26, 12), '#ffc9a3', { lw: 6, shW: 8 }); c.fillStyle = col('rgba(200,110,80,.55)'); c.fillRect(-12, -9, 24, 18); c.restore(); } }); // Kinderpflaster
  P.reg('zwoelf_karre', (c, o) => { // Schubkarre von der Seite, o.teil 'hinten' | 'vorne'; Ursprung = Boden Mitte
    if (o.teil === 'hinten') { shape(c, poly([[-190, -196], [196, -196], [176, -168], [-170, -168]]), '#8a2f28', { shW: 14 }); return; }
    line(c, [[-190, -66], [120, -88], [330, -168]], 27); line(c, [[-190, -66], [120, -88], [330, -168]], 13, '#9aa4bd'); line(c, [[290, -152], [336, -170]], 34); line(c, [[290, -152], [336, -170]], 20, '#2b2a4a');
    line(c, [[120, -90], [150, -8]], 25); line(c, [[120, -90], [150, -8]], 11, '#9aa4bd'); line(c, [[128, -4], [178, -4]], 19);
    shape(c, poly([[-196, -186], [200, -186], [138, -70], [-118, -70]]), '#e8453c', { shW: 40 }); shape(c, rr(-208, -204, 420, 28, 13), '#ff6a5c', { lw: 8, shW: 10 });
    shape(c, ell(-190, -58, 58), '#2b2a4a', { shW: 16 }); shape(c, ell(-190, -58, 30), '#dfe4ee', { lw: 7, shW: 8 }); for (let i = 0; i < 4; i++) line(c, [[-190, -58], [-190 + Math.cos(i * 1.57 + (o.dreh || 0)) * 24, -58 + Math.sin(i * 1.57 + (o.dreh || 0)) * 24]], 5); });
  P.reg('zwoelf_flocke', (c, o) => { c.rotate(o.r || 0); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * Math.PI / 3); for (const [w, f] of [[20, '#5a7fc4'], [10, '#ffffff']]) { line(c, [[0, 0], [0, -44]], w, f); line(c, [[0, -24], [-13, -36]], w * .8, f); line(c, [[0, -24], [13, -36]], w * .8, f); } c.restore(); } });
  P.reg('zwoelf_ball', c => { shape(c, ell(0, 0, 34), '#ffffff', { lw: 7, shW: 16 }); });

  // ---------- Helfer ----------
  const iris = k => { if (k.t < .45) k.screen(c => { const q = EASE.out(k.t / .45) * 1130 + 1; c.beginPath(); c.rect(0, 0, 1920, 1080); c.moveTo(960 + q, 540); c.arc(960, 540, q, 0, Math.PI * 2, true); c.closePath(); c.fillStyle = '#1d1050'; c.fill('evenodd'); }); }; // k.trans('iris') zeichnet einen Keil
  const MW = { overHead: c => { const b = [[-166, 6], [-160, -70], [-112, -136], [0, -170], [112, -136], [160, -70], [166, 6]]; for (const [w, f] of [[34, INK], [16, '#e8a23a']]) { c.beginPath(); smooth(b, false)(c); c.strokeStyle = col(f); c.lineWidth = w; c.stroke(); } for (const d of [-1, 1]) { shape(c, ell(d * 166, 18, 32, 46), '#ffffff', { lw: 11, shW: 18 }); shape(c, ell(d * 166, 18, 15, 26), '#e8a23a', { lw: 6, sh: false }); } } }; // Ohrenwaermer statt Muetze (Dutt)
  const theke = (k, o) => { k.actor('baeckerin', { at: 'verkaeuferin', ...o }); k.fg(); };
  const schal = (f1, f2) => (c, { neck }) => { shape(c, rr(neck[0] - 62, neck[1] - 10, 124, 38, 18), f1, { shW: 14 }); shape(c, poly([[neck[0] + 14, neck[1] + 10], [neck[0] + 50, neck[1] + 6], [neck[0] + 58, neck[1] + 96], [neck[0] + 22, neck[1] + 100]]), f1, { shW: 12 }); line(c, [[neck[0] + 22, neck[1] + 74], [neck[0] + 52, neck[1] + 70]], 9, f2); };
  const WINTER = { amb: [.93, .88, 1] };
  const kette = (k, pts, t) => k.draw(c => { const f = ['#ffd23e', '#ff8fb1', '#7ee08a', '#7fd0ff']; c.beginPath(); smooth(pts, false)(c); c.strokeStyle = col(INK); c.lineWidth = 6; c.stroke(); const n = (pts.length - 1) * 3; for (let i = 0; i <= n; i++) { const u = i / 3, a = Math.min(pts.length - 2, Math.floor(u)), v = u - a, x = pts[a][0] + (pts[a + 1][0] - pts[a][0]) * v, y = pts[a][1] + (pts[a + 1][1] - pts[a][1]) * v; shape(c, ell(x, y + 11, 8, 11), f[i % 4], { lw: 4, sh: false }); } });

  // ================= Baeckerei =================
  S(1, 'baeckerei_a', k => {
    iris(k); k.mood('gemuetlich'); k.sfx('ding', .2, .6); k.cam([[0, 760, 575, 1.12], [k.d, 780, 598, 1.24]]);
    theke(k, { emo: 'happy', yaw: -.4, arms: [[0, 'wave'], [1, { L: [.8, .3, 'palm', 0, 'front'], R: [.24, .95, 'relax'] }]] });
    k.actor('du12', { at: 'mitte', dx: 90, dy: 6, yaw: .5, emo: [[0, 'happy'], [.8, 'star']], arms: [[0, 'down'], [.6, 'point']], look: [.7, .1] });
  });
  S([1, 'als'], 'baeckerei_a', k => {
    const m = k.w('Skimaske'), l = k.w('leer'); k.mood('spannung'); k.sfx('door', 0, .8); k.sfx('gasp', .45, .8); k.sfx('kasse', l - .15, .8); k.cam([[0, 760, 560, 1.12], [m, 820, 550, 1.3], [k.w('Kasse'), 1080, 560, 1.4], [k.d, 1100, 560, 1.5]]);
    theke(k, { emo: [[0, 'surprised'], [.4, 'shocked']], yaw: -.4, arms: [[0, 'balance'], [.5, 'up']], dy: Math.sin(k.t * 40) * 2 });
    k.actor('du12', { at: [[0, 'mitte'], [.4, 'mitte'], [.7, [330, 1010, 365], 'out']], yaw: .6, emo: [[0, 'surprised'], [m, 'annoyed']], arms: [[0, 'up'], [.8, 'crossed']] });
    k.actor('raeuber', { at: [[0, [40, 1000, 350]], [.75, 'raeuber', 'out']], dx: [[.75, 0], [1.2, 70]], legs: [[0, 'run'], [.7, 'wide']], yaw: .6, emo: 'angry', lean: [[0, 10], [.8, -4], [l - .2, 8]], arms: [[0, { L: [.3, .5, 'grip', 0, 'front'], R: [.98, -.1, 'point'] }], [l - .3, { L: [.1, .55, 'grip', 0, 'front'], R: [.9, .1, 'open'] }]], hold: { L: { p: 'zwoelf_sack', x: 40, y: 70, s: .82, geld: 5 * clamp((k.t - l) / .6) + 1 } } });
    for (let i = 0; i < 9; i++) { const u = clamp((k.t - l + .1 - i * .11) / .5); if (u > 0 && u < 1) k.prop('zwoelf_schein', { at: [1130 - 330 * u, 600 + 160 * u - Math.sin(u * 3.14) * (10 + 30 * rnd(i)), 330], rot: u * 420 + i * 50 }); } for (let i = 0; i < 4; i++) k.sfx('paper', l + i * .2, .4);
  });
  const starr = k => { k.actor('raeuber', { at: 'raeuber', dx: 70, legs: 'wide', yaw: .6, emo: 'angry', lean: 8, arms: { L: [.1, .55, 'grip', 0, 'front'], R: [.9, .1, 'open'] }, hold: { L: { p: 'zwoelf_sack', x: 40, y: 70, s: .82, geld: 6 } } }); };
  S([1, 'Bein'], 'baeckerei_a', k => {
    const f = .22; k.freeze([[f, 99]], { from: [400, 1010] }); k.cam([[0, 470, 580, 1.45], [f, 480, 580, 1.5], [k.d, 540, 580, 1.42]]);
    theke(k, { emo: 'shocked', yaw: -.4, arms: 'up' }); starr(k); k.prop('zwoelf_schein', { at: [985, 640, 330], rot: 40 }); k.prop('zwoelf_schein', { at: [1060, 545, 330], rot: -20 });
    k.actor('du12', { at: [400, 1010, 365], s: 1.1, legs: [[0, 'stand'], [f - .1, 'high']], arms: [[0, 'crossed'], [f - .1, 'balance'], [f + .55, 'hips']], yaw: [[0, .5], [f + .5, .5]], emo: [[0, 'annoyed'], [f - .05, 'determined'], [f + .5, 'smug']] });
  });
  // Sack nah: Geld raus
  const sackNah = (k, o) => { k.actor('raeuber', { at: [1330, 1330, 560], legs: 'wide', yaw: -.35, emo: 'angry', look: [.9, -.2], arms: { L: [.62, .5, 'grip', 0, 'front'], R: [.9, -.3, 'open'] } }); return k.prop('zwoelf_sack', { at: [930, 800, 700], s: 1, ...o }); };
  S([1, 'Du', 2], 'baeckerei_a', { blur: 4 }, k => {
    k.freeze(true); k.mood('schleich'); k.cam([[0, 870, 560, 1.12], [k.d, 815, 570, 1.2]]); const z = [.35, .75, 1.1], n = z.filter(t => k.t > t).length; z.forEach(t => { k.sfx('paper', t, .7); k.sfx('swish', t + .1, .4); });
    const hin = Math.max(...z.map(t => 1 - clamp(Math.abs(k.t - t) / .2)));
    k.actor('du12', { at: [430, 1260, 560], legs: 'oneleg', yaw: .5, emo: [[0, 'determined'], [.5, 'smile'], [1, 'joy']], look: [.7, .5], lean: 4 + hin * 6, arms: { L: [.82, .28, 'grip', 0, 'front'], R: [.62 + .36 * hin, .1, 'grip', 0, 'front'] }, hold: { L: n ? { p: 'zwoelf_buendel', y: -36, s: 1 + n * .12 } : null } });
    sackNah(k, { geld: 6 - n * 2 }); z.forEach((t, i) => { const u = clamp((k.t - t) / .3); if (u > 0 && u < 1) k.prop('zwoelf_schein', { at: [890 - 640 * u, 690 + 245 * EASE.out(clamp(u * 1.8)), 560], rot: -200 * u, free: true }); });
  });
  // Broetchen rein
  S([1, 'und'], 'baeckerei_a', { blur: 4 }, k => {
    k.freeze(true); k.cam([[0, 850, 565, 1.2], [k.d, 858, 580, 1.34]]); const T = i => .12 + i * .145, n = Math.floor(clamp((k.t - T(0) - .22) / .145 + 1, 0, 9)); for (let i = 0; i < 9; i++) k.sfx('pop', T(i) + .22, .5);
    k.actor('du12', { at: [430, 1260, 560], legs: 'oneleg', yaw: .5, emo: [[0, 'joy'], [1.3, 'smug']], look: [.7, .4], lean: 6, arms: { L: [.95, .05, 'open', 0, 'front'], R: [.7 + .28 * Math.sin(k.t * 43), -.1, 'open', 0, 'front'] } });
    sackNah(k); if (n) k.prop('zwoelf_brote', { at: [930, 800, 700], brot: n, free: true });
    for (let i = 0; i < 9; i++) { const u = clamp((k.t - T(i)) / .24); if (u > 0 && u < 1) k.prop('roll', { at: [715 + 215 * u, 870 - 185 * u - Math.sin(u * 3.14) * 240, 620], rot: u * 360, free: true }); }
    if (n) k.text(String(n), { at: [960, 240], size: 170 + 14 * n, color: '#ffd23e', rot: n % 2 ? 4 : -4, style: 'none' });
  });
  // Flucht
  S(2, 'baeckerei_b', k => {
    const b = k.w('neun') - .1; k.mood('froehlich'); k.cam([[0, 1180, 600, 1.15], [b, 860, 600, 1.25], [k.d, 850, 590, 1.42]]); k.sfx('door', 0, .7); k.sfx('ding', .05, .5); k.sfx('laugh', .1, .5); for (let i = 0; i < 3; i++) k.sfx('thud', i * .18, .25);
    k.actor('raeuber', { at: [[0, [1560, 1010, 330]], [b, [840, 1050, 370], 'lin']], legs: [[0, 'run'], [b, 'wide']], freq: 3, yaw: [[0, -.8], [b, -.8], [b + .15, 0]], lean: [[0, -12], [b, 10], [b + .2, 0]], emo: [[0, 'laugh'], [b + .1, 'star'], [b + .75, 'surprised'], [b + 1.2, 'confused']], look: [[b, 0, 0], [b + .3, 0, .9]], arms: [[0, { L: [.6, -.5, 'fist'], R: [.12, -.1, 'grip', 0, 'front'] }], [b, { L: [.05, .45, 'grip', 0, 'front'], R: [.1, .5, 'grip', 0, 'front'] }], [b + .7, { L: [.05, .5, 'grip', 0, 'front'], R: [.62, -.25, 'grip', 0, 'front'] }]], hold: [[0, { R: { p: 'zwoelf_sack', zu: 1, s: .95, y: 40, x: 50 } }], [b, { L: { p: 'zwoelf_sack', brot: 9, s: 1, x: 60, y: 50 } }], [b + .7, { L: { p: 'zwoelf_sack', brot: 8, s: 1, x: 60, y: 50 }, R: { p: 'roll', y: -28, s: 1.5 } }]] });
    k.sfx('pop', b + .7, .7); if (k.t < b) k.fx('dust', { x: 1330, y: 1040, t0: .25 }); k.fx('dust', { x: 1080, y: 1050, t0: .45 });
  });
  S([2, 'Und'], 'baeckerei_b', { blur: 5 }, k => {
    const r = k.w('Kassenzettel') - .15; k.cam([[0, 920, 540, 1.1], [k.d, 930, 540, 1.2]]); k.sfx('paper', .1, .6); k.sfx('zip', r, .7); k.sfx('bass_drop', r + .6, .35);
    const p = k.actor('raeuber', { at: [640, 1290, 560], yaw: .3, emo: [[0, 'confused'], [r + .3, 'shocked'], [r + .8, 'deadpan']], look: [.9, .3], tilt: [[0, 0], [r, 8]], arms: { L: [.24, .95, 'relax'], R: [.98, -.1, 'grip', 0, 'front'] } });
    const l = k.p01(r, r + .4, 'back'); k.prop('zwoelf_bon', { at: [p.handR[0] + 222, p.handR[1] - 60 + (250 - p.handR[1] + 60) * l, 440], rot: 3 + Math.sin(k.t * 5) * 1.5, l }); k.draw(c => hand(c, 'grip', p.handR[0] + 14, p.handR[1], 0, 1, 1.7, k.E.cast.raeuber.skin || '#dca37a'));
  });
  // Polizei
  S(3, 'baeckerei_b', k => {
    k.cam([[0, 960, 590, 1.16], [k.d, 1000, 580, 1.3]]); k.sfx('paper', .1, .4);
    k.actor('raeuber', { at: 'rechts', dx: -210, yaw: -.4, emo: 'confused', arms: { L: [-.12, .55, 'grip', 0, 'front'], R: [-.12, .55, 'grip', 0, 'front'] }, hold: { L: { p: 'roll', x: 30, y: -30, s: 1.3 } }, look: [[0, 0, .9], [1.2, -.6, 0]], front: (c, { aL, aR }) => { for (const a of [aL, aR]) { c.beginPath(); c.arc(a.h[0], a.h[1], 24, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 20; c.stroke(); c.strokeStyle = col('#cfd6e4'); c.lineWidth = 9; c.stroke(); } } });
    k.actor('polizist', { at: 'polizist', dx: -110, yaw: [[0, -.35], [k.w('gestanden') + .3, -.1]], emo: 'proud', arms: { L: [-.1, .4, 'grip', 0, 'front'], R: [.02 + Math.sin(k.t * 14) * .03, .34, 'grip', 0, 'front'] }, hold: { L: { p: 'zwoelf_block', x: 20, y: -30, s: 1.1 } } });
    k.actor('du12', { at: 'links', dx: 60, yaw: .4, emo: [[0, 'happy'], [1.2, 'joy']], arms: 'eat', hold: { R: { p: 'roll', y: -24, s: 1.2 } }, look: [.7, -.4] }); k.sfx('munch', .5, .5); k.sfx('munch', 1.2, .4);
  });
  S([3, 'Er', 2], 'baeckerei_b', { blur: 4 }, k => {
    const w = k.w('was') - .05; k.cam([[0, 975, 480, 1.27], [k.d, 1000, 474, 1.38]]); k.sfx('munch', k.le(3) + .25, .7);
    k.actor('raeuber', { at: [1500, 1290, 520], yaw: -.3, emo: 'confused', arms: [[0, 'down'], [w - .1, 'shrug']], look: [-.6, 0] });
    k.actor('polizist', { at: [860, 1310, 500], yaw: [[0, .3], [w, 0]], emo: [[0, 'confused'], [w + .2, 'deadpan']], look: [[0, .8, 0], [w, 0, 0]], arms: 'down' });
  });

  // ================= Winter =================
  const papaLeiter = (k, o = {}) => { // Papa auf der Leiter; rueckwaerts gezeichnet waere kein Gesicht zu sehen, er schaut ueber die Schulter
    const w = Math.sin(k.t * 5.2) * (o.wackel === undefined ? 1.2 : o.wackel); const c = k.ctx; c.save(); c.translate(771, 985); c.rotate(w * Math.PI / 180); c.translate(-771, -985);
    k.prop('zwoelf_leiter', { at: 'leiter', dy: -4, len: 1640, rot: 0 }); const r = k.actor('papa', { at: 'leiter', dy: -330, s: 1.12, shadow: false, front: schal('#3f7fd1', '#ffffff'), ...o }); if (o.kette !== false) kette(k, [[r.handL[0], r.handL[1]], [r.handL[0] - 60, r.handL[1] + 90 + w * 6], [r.handL[0] - 170, r.handL[1] + 130 + w * 9], [r.handL[0] - 260, r.handL[1] + 330]], k.t); c.restore(); return r; };
  S(4, 'hauswinter_a', WINTER, k => {
    const l = k.w('Lichterkette'); k.trans('fade', .4); k.mood('gemuetlich'); k.cam([[0, 960, 560, 1.05], [.8, 880, 540, 1.16], [k.d, 830, 470, 1.55]]); k.sfx('wind', 0, .35); k.sfx('squeak', .8, .4); k.sfx('squeak', 1.9, .4); k.sfx('ding', l + .3, .4);
    papaLeiter(k, { yaw: [[0, .4], [1.4, -.3]], emo: [[0, 'strain'], [l, 'proud']], arms: [[0, { L: [.6, -.7, 'grip', 0, 'front'], R: [.3, .3, 'grip', 0, 'front'] }], [l, { L: [.66, -.55, 'grip', 0, 'front'], R: [.42, -.86, 'open'] }]], legs: 'stand' });
    k.actor('mama', { at: 'schubkarre', dx: 620, dy: 0, yaw: -.5, emo: 'worried', look: [-.5, -.9], arms: 'lap', ...MW, front: schal('#e8a23a', '#ffffff') });
    k.fx('snow', { n: 70 });
  });
  S([4, 'Auf'], 'hauswinter_a', { ...WINTER, blur: 2 }, k => {
    const r = k.w('repariert'); k.cam([[0, 775, 940, 2.5], [r - .2, 775, 760, 2.35], [k.d, 775, 740, 2.5]]); for (let i = 0; i < 3; i++) k.sfx('creak', .2 + i * .75, .4); k.sfx('boing', r, .35);
    papaLeiter(k, { legs: 'stand', arms: 'up', kette: false, wackel: 1.5, emo: 'proud' });
    if (k.t > r - .1) { const u = k.t - r + .1; k.draw(c => { c.translate(842, 815); c.rotate(.5 + u * 1.3 + Math.sin(k.t * 9) * .2); shape(c, poly([[0, -8], [44, -14], [40, 0], [46, 8], [0, 8]]), '#cfd6e4', { lw: 4, shW: 5 }); }); } // loses Klebeband flattert
    k.fx('snow', { n: 50 });
  });
  S(5, 'hauswinter_a', { ...WINTER, blur: 5 }, k => {
    k.cam([[0, 960, 470, 1.4], [k.d, 960, 465, 1.5]]); k.actor('mama', { at: [980, 1220, 520], yaw: -.35, pitch: -.35, emo: 'worried', look: [-.5, -.9], arms: 'hips', ...MW, front: schal('#e8a23a', '#ffffff') }); k.fx('snow', { n: 60 });
  });
  S(6, 'hauswinter_a', { ...WINTER, blur: 2 }, k => {
    k.cam([[0, 800, 420, 2.05], [k.d, 805, 415, 2.2]]); k.sfx('creak', .25, .7);
    papaLeiter(k, { yaw: .15, emo: 'smug', look: [.4, .6], arms: { L: [.3, .55, 'grip', 0, 'front'], R: [.72, .05, 'thumb', 0, 'front'] }, kette: false, wackel: 2 }); k.fx('snow', { n: 60 });
  });
  // Hinterm Haus
  const flocken = (k, n, o = {}) => { for (let i = 0; i < n; i++) { const z = .5 + rnd(i + 3) * .9, X = rnd(i + 60) * 2000 - 40, Y = (rnd(i + 90) * 1250 + (o.steht ? 0 : k.wt * 150 * z) + (o.v || 0)) % 1250 - 90; k.prop('zwoelf_flocke', { at: [X + Math.sin((o.steht ? 0 : k.wt) + i) * 26, Y, 190 + z * 190], r: i + (o.steht ? 0 : k.wt * .5), s: .72 }); } };
  S(7, 'hauswinter_b', WINTER, k => {
    const kn = k.w('knackt'), f = k.w('nichts') - .15; k.freeze([[f, 99]], { from: [-60, 620] }); k.cam([[0, 960, 580, 1.12], [kn, 900, 580, 1.2], [kn + .15, 780, 570, 1.42], [f, 780, 570, 1.45], [k.d, 850, 560, 1.25]]);
    k.sfx('crack', kn, 1); k.sfx('crack', kn + .22, .7); k.shake(kn, .3, 14); k.sfx('gasp', kn + .3, .7); k.sfx('swish', .3, .4); flocken(k, 30);
    k.actor('du12', { at: 'du', dx: -90, s: 1.12, legs: 'stand', yaw: [[0, .6], [kn, .6], [kn + .15, -.7]], emo: [[0, 'happy'], [kn, 'shocked'], [f + .8, 'surprised']], arms: [[0, { L: [.24, .95, 'relax'], R: [.9, -.15, 'open'] }], [.5, { L: [.24, .95, 'relax'], R: [.75, .15, 'open'] }], [.9, { L: [.24, .95, 'relax'], R: [.95, -.1, 'open'] }], [kn, 'balance'], [kn + .8, 'lap'], [f + .8, 'shrug']], dy: [[kn, 0], [kn + .12, -46, 'out'], [kn + .28, 0, 'in']], look: [[kn, 0, 0], [kn + .2, -.9, 0], [f + .7, -.9, 0], [f + 1, 0, -.8]], front: schal('#e8553c', '#ffd23e') });
    k.text('KNACK!', { at: [390, 330], size: 170, color: '#ffd23e', rot: -10, t0: kn, t1: f - .1 });
  });
  S([7, 'Pause'], 'hauswinter_b', { ...WINTER, blur: 5 }, k => {
    k.freeze(true); k.cam([[0, 960, 520, 1.2], [k.d, 960, 515, 1.32]]); const u = .4; k.sfx('ding', u, .35); flocken(k, 16, { steht: 1, v: 300 });
    const p = k.actor('du12', { at: [800, 1230, 580], yaw: .3, emo: 'curious', look: [.9, -.1], arms: { L: [.24, .95, 'relax'], R: [k.kf([[0, .7], [u, .98]]), -.42, 'point', 0, 'front'] }, front: schal('#e8553c', '#ffd23e') });
    k.prop('zwoelf_flocke', { at: [p.handR[0] + (k.t > u ? 0 : 96) + 96 * (k.t > u), 600, 640], dx: k.kf([[u, 0], [u + .15, 22, 'out'], [k.d, 26]]), r: k.kf([[0, .2], [u, .2], [k.d, 1.6]]) });
  });
  S(8, 'hauswinter_b', WINTER, k => {
    k.freeze(true); const z = k.w('Zwei'); k.cam([[0, 910, 560, 1.4], [k.w('runter'), 910, 600, 1.5], [z - .15, 912, 975, 3.4], [k.d, 912, 982, 3.55]]); flocken(k, 30, { steht: 1, v: 120 }); k.sfx('tick', z + .05, .6); k.sfx('tick', z + .35, .6); k.sfx('slide_down', k.w('runter'), .4);
    const h = a => 0;
    k.actor('du12', { at: 'du', s: 1.12, legs: 'stand', arms: 'behind', emo: [[0, 'surprised'], [.6, 'confused']], pitch: [[0, 0], [.3, .7]], look: [[0, 0, 0], [.2, 0, 1]], front: schal('#e8553c', '#ffd23e') });
    for (const [a, x] of [[0, 872], [.35, 952]]) if (k.t > z + a) k.draw(c => { const u = clamp((k.t - z - a) / .15); c.translate(x, 1000 - 4 * Math.sin(k.t * 7)); c.scale(EASE.back(u) * .55, EASE.back(u) * .55); shape(c, poly([[-16, -70], [16, -70], [16, -28], [38, -28], [0, 14], [-38, -28], [-16, -28]]), '#ffd23e', { lw: 11, shW: 12 }); }, true);
  });
  S([8, 'Danke'], 'hauswinter_b', { ...WINTER, blur: 2 }, k => {
    k.freeze(true); const g = k.w('Günther') - .1; k.cam([[0, 980, 480, 1.3], [k.d, 990, 470, 1.4]]); flocken(k, 26, { steht: 1, v: 120 }); k.sfx('pop', g, .7); k.mood('neugierig');
    const p = k.actor('du12', { at: [760, 1190, 520], legs: 'stand', emo: [[0, 'neutral'], [g, 'smile']], arms: [[0, 'down'], [.12, 'shrug'], [k.d - .1, 'thumb']], look: [[0, 0, 0], [g, .8, -.7]], tilt: [[0, 0], [.3, 7]], front: schal('#e8553c', '#ffd23e') });
    k.draw(() => k.bubble('', { at: [1260, 330], to: [p.head[0] + 215, p.head[1] - 60], think: true, free: true, w: 380, h: 350, t0: g, draw: (c, w, h, t) => { c.save(); c.beginPath(); c.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 40); c.clip(); c.fillStyle = col('#c9efff'); c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = col('#7fc4ea'); c.fillRect(-w / 2, 96, w, 100); c.translate(-12, 128); c.scale(.66, .66); P.draw(c, 'flamingo', { old: 1, leg: 1 }, 0); c.restore(); } }), true);
  });
  // Um die Ecke
  const karre = (k, o = {}) => { k.prop('zwoelf_karre', { at: o.at || 'schubkarre', teil: 'hinten', shadow: 260, s: o.s || 1 }); const r = k.actor('papa', { at: o.at || 'schubkarre', dy: -8 * (o.s || 1), s: (o.s || 1) * 1.08, legs: 'sit', seat: 190, dangle: 1, shadow: false, arms: 'lap', front: schal('#3f7fd1', '#ffffff'), ...o.papa }); return r; };
  const wrack = (k, o = {}) => { k.prop('zwoelf_leiter', { at: 'leiter', dx: 40, dy: 30, rot: 84, len: 1150, bruch: 1, s: .9, ...o }); };
  S(9, 'hauswinter_a', WINTER, k => {
    const f = k.w('weiter') + .05; k.freeze([[0, f]]); k.cam([[0, 1420, 610, 1.6], [f - .3, 1370, 610, 1.6], [f + .15, 1270, 665, 1.42], [k.d, 1240, 670, 1.38]]); k.sfx('whoosh2', f, .6); k.sfx('bigthud', f + .3, 1); k.sfx('crash', f + .3, .6); k.shake(f + .3, .5, 24); k.sfx('snow', .3, .4); k.sfx('snow', .8, .4); k.sfx('snow', 1.3, .4); k.mood('froehlich');
    flocken(k, 26); const x = k.kf([[0, 1900], [f - .4, 1560, 'lin']]); wrack(k, { rot: k.kf([[0, 34], [f, 34], [f + .3, 84, 'in'], [f + .4, 79, 'out'], [f + .5, 84, 'in']]) });
    k.actor('du12', { at: [x, 1035, 300], s: 1.1, legs: [[0, 'walk'], [f - .4, 'stand']], freq: 2, yaw: -.7, emo: [[0, 'curious'], [f, 'shocked'], [f + .7, 'surprised']], arms: [[0, 'walk'], [f, 'balance'], [f + .8, 'shrug']], dy: [[f + .28, 0], [f + .38, -40, 'out'], [f + .53, 0, 'in']], front: schal('#e8553c', '#ffd23e') });
    for (let i = 0; i < 3; i++) k.fx('dust', { x: 980 + i * 170, y: 1010 - i * 10, t0: f + .3 + i * .05, s: 2.4 - i * .4, dur: 1, color: '#ffffff' });
  });
  S([9, 'Die', 2], 'hauswinter_a', WINTER, k => {
    k.cam([[0, 1130, 640, 1.25], [k.d, 1200, 720, 1.5]]); k.sfx('creak', .5, .4); k.sfx('plopp', 1.05, .5); flocken(k, 26); wrack(k);
    k.actor('mama', { at: 'mitte', dx: 560, dy: 0, yaw: [[0, -.5], [1, -.6]], emo: [[0, 'shocked'], [1.1, 'confused']], arms: [[0, 'balance'], [.5, 'lap']], look: [[0, -.3, .9], [1.1, -.9, 0]], ...MW, front: schal('#e8a23a', '#ffffff') });
  });
  S([9, 'Papa'], 'hauswinter_a', WINTER, k => {
    k.cam([[0, 640, 640, 1.3], [k.d, 600, 640, 1.55]]); flocken(k, 26); wrack(k); k.sfx('squeak', .3, .5); k.sfx('boing', .05, .4);
    karre(k, { s: 1.05, papa: { emo: [[0, 'neutral'], [.9, 'calm']], yaw: .1 } }); k.prop('zwoelf_karre', { at: 'schubkarre', teil: 'vorne', s: 1.05 });
    k.actor('mama', { at: 'mitte', dx: -10, dy: 0, yaw: -.6, emo: 'confused', arms: 'shrug', look: [-.9, .2], ...MW, front: schal('#e8a23a', '#ffffff') });
  });
  S([9, 'Ganz'], 'hauswinter_a', { ...WINTER, blur: 3 }, k => {
    const h = k.w('Hände'); k.cam([[0, 960, 470, 1.35], [h - .25, 960, 480, 1.4], [h + .15, 960, 740, 2.1], [k.d, 960, 745, 2.2]]); flocken(k, 14); k.sfx('ding', h + .1, .4);
    karre(k, { at: [960, 1150, 480], papa: { emo: 'calm', yaw: 0, dy: -40, arms: { L: [-.14, .62, 'relax', 0, 'front'], R: [-.24, .6, 'relax', 0, 'front'] } } }); k.prop('zwoelf_karre', { at: [960, 1150, 480], teil: 'vorne' });
  });
  S(10, 'hauswinter_a', { ...WINTER, blur: 4 }, k => {
    const h = k.w('Hält') - .05; k.cam([[0, 1010, 490, 1.42], [h, 1020, 487, 1.45], [k.d, 1022, 484, 1.51]]); flocken(k, 14); k.sfx('bass_drop', h + .5, .3);
    k.actor('mama', { at: [1430, 1330, 470], yaw: -.5, emo: 'deadpan', look: [-.9, 0], arms: 'down', ...MW, front: schal('#e8a23a', '#ffffff') });
    karre(k, { at: [900, 1270, 520], papa: { emo: [[0, 'smug'], [h, 'proud'], [h + .45, 'smug']], yaw: [[0, .4], [h, 0]], look: [[0, .8, 0], [h, 0, 0]] } }); k.prop('zwoelf_karre', { at: [900, 1270, 520], teil: 'vorne' });
  });
  // Opa am Fenster
  S(11, 'hauswinter_c', k => {
    const t = k.w('trinkt'); k.trans('dissolve', .35); k.mood('ruhig'); k.cam([[0, 960, 540, 1.06], [k.d, 870, 555, 1.5]]); k.sfx('sip', t + .1, .8);
    k.actor('opa', { at: 'fenster', dx: -165, dy: 60, s: 1.06, shadow: false, yaw: [[0, -.25], [t, 0]], emo: [[0, 'neutral'], [t, 'calm'], [t + .8, 'smile']], look: [-.5, .2], arms: [[0, { R: [-.3, .28, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }], [t - .15, { R: [-.44, -.1, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }], [t + .7, { R: [-.3, .28, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }]], hold: { R: { p: 'cup', steam: 1 } } }); k.fg(); flocken(k, 18);
  });
  S([11, 'Auf'], 'wohnzimmer_b', { blur: 5, tint: '#c9b8e0', amb: [1, .95, .96] }, k => {
    const m = k.w('schmilzt'); k.cam([[0, 1000, 545, 1.22], [m - .1, 1070, 530, 1.5], [k.d, 1085, 538, 1.6]]); k.sfx('drip', m + .75, .7); k.sfx('sip', .15, .3);
    const p = k.actor('opa', { at: 'opa', dx: -30, free: false, yaw: -.3, emo: [[0, 'calm'], [m, 'deadpan']], look: [-.7, .2], hold: { R: { p: 'cup', steam: 1 } }, arms: { R: [-.3, .3, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] } });
    const X = p.neck[0] + 112, Y = p.neck[1] + 20, u = k.p01(m, m + 1.3, 'lin'); if (u < 1) k.prop('zwoelf_flocke', { at: [X, Y - 10 + u * 12, 400], s: 1 - u * .75, r: .3, alpha: 1 - u * u * .8 });
    if (u > .25) k.draw(c => { const v = clamp((u - .25) / .75); shape(c, ell(X, Y + 12, 34 * v, 9 * v), '#9fdcff', { lw: 5, sh: false }); const d = clamp((k.t - m - 1.1) / .8); if (d > 0) { c.translate(X + 26 + d * 14, Y + 20 + d * 70); shape(c, q => { q.moveTo(0, -17); q.bezierCurveTo(5, -5, 11, 0, 11, 7); q.arc(0, 7, 11, 0, Math.PI); q.bezierCurveTo(-11, 0, -5, -5, 0, -17); }, '#9fdcff', { lw: 5, shW: 7 }); } });
  });
};
