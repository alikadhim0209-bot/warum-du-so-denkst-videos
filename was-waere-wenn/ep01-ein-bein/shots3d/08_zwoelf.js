// Kapitel 8, Version 2 – Zwoelf: Baeckerei-Raub mit Mohnbroetchen, Papas Leiter im Winter.
// Echte Kamera: sets/fahrten/baeckerei.py (cb1-cb6), hauswinter.py (cw1-cw4 vorn, cg1-cg3 Garten, cf1-cf2 Opas Fenster).
module.exports = (S, { P, EASE, rnd, kf, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand, Look }) => {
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
  const MW = { overHead: c => { const b = [[-166, 6], [-160, -70], [-112, -136], [0, -170], [112, -136], [160, -70], [166, 6]]; for (const [w, f] of [[16 + 18 * Look.strich, INK], [16, '#e8a23a']]) { c.beginPath(); smooth(b, false)(c); c.strokeStyle = col(f); c.lineWidth = w; c.stroke(); } for (const d of [-1, 1]) { shape(c, ell(d * 166, 18, 32, 46), '#ffffff', { lw: 11, shW: 18 }); shape(c, ell(d * 166, 18, 15, 26), '#e8a23a', { lw: 6, sh: false }); } } };
  const schal = (f1, f2) => (c, i) => { const neck = i.neck, s = Math.sin((i.dreh || 0) * Math.PI / 180), x = neck[0] + s * 34; shape(c, rr(neck[0] - 58, neck[1] - 10, 116, 38, 18), f1, { shW: 14 }); if (Math.abs(i.dreh || 0) < 125) { shape(c, poly([[x - 4, neck[1] + 10], [x + 32, neck[1] + 6], [x + 40, neck[1] + 96], [x + 4, neck[1] + 100]]), f1, { shW: 12 }); line(c, [[x + 4, neck[1] + 74], [x + 34, neck[1] + 70]], 9, f2); } };
  const ROT = schal('#e8553c', '#ffd23e'), GELB = schal('#e8a23a', '#ffffff'), BLAU = schal('#3f7fd1', '#ffffff');
  const du = (k, o) => k.actor('du12', { ruhig: true, emo: 'neutral', arms: 'down', ...o });
  const gauner = (k, o) => k.actor('raeuber', { ruhig: true, emo: 'angry', ...o });
  const frau = (k, o) => k.actor('baeckerin', { welt: [1.02, 1.36], ruhig: true, ...o });
  const mama = (k, o) => k.actor('mama', { ruhig: true, emo: 'neutral', arms: 'down', ...MW, front: GELB, ...o });

  // ================= Baeckerei =================
  const R = [-.18, -.22], DU0 = [-1.25, -.3], DUS = [.92, -.16], SACK = [.26, -.34]; // Raeuber, DU in der Schlange, DU am Beutel, Beutel
  // 1 DU ist dran
  S(1, 'baeckerei_a', { fahrt: 'baeckerei_cb1' }, k => {
    k.trans('fade', .3); k.mood('gemuetlich'); k.sfx('ding', .2, .6); k.weg([0, .75, 'lin']); k.schaerfe(4.4, 4);
    frau(k, { zu: [.05, -.4], emo: 'happy', arms: [[0, 'down'], [.5, 'front']] });
    du(k, { welt: [.42, -.55], blick: 112, look: [[0, .3, -.3], [1, .3, -.3], [1.1, .5, .1]], emo: 'smile', arms: [[0, 'down'], [.7, 'pointN']] });
  });
  // 2 Ueber die Schulter der Verkaeuferin: der Mann mit der Skimaske. DU ist vor allem genervt, weil er sich vordraengelt.
  S([1, 'als'], 'baeckerei_a', { fahrt: 'baeckerei_cb2' }, k => {
    const a = .85; k.mood('spannung'); k.sfx('door', 0, .8); k.sfx('gasp', .7, .6); k.weg([0, 1, 'lin']); k.schaerfe(4.2, 3);
    du(k, { welt: [[0, -.35, -.35], [.5, -.35, -.35], [.95, -1.25, .55, 'out']], blick: [[0, 40], [.35, 40], [.75, 20]], look: [[0, .2, 0], [.4, -.6, 0]], emo: [[0, 'neutral'], [.75, 'annoyed']], arms: 'down' });
    gauner(k, { welt: [[0, -2.7, .1], [a, .02, -.12, 'out']], blick: [[0, -4], [a - .1, -4], [a + .35, 40]], legs: [[0, 'run'], [a, 'wide']], arms: { L: [.2, .55, 'grip', 0, 'front', undefined, .3], R: [.3, .3, 'point', 0, 'front', undefined, .9] }, hold: { L: { p: 'zwoelf_sack', x: 10, y: 80, s: .8 } } });
    frau(k, { welt: [.8, 1.66], noblink: true, zu: [0, 0], emo: 'shocked', arms: [[0, 'down'], [a + .05, 'up']], weich: 2.5 });
  });
  const raub = (k, o = {}) => gauner(k, { welt: R, blick: 14, legs: 'wide', lean: 4, noblink: true, arms: { L: [.05, .42, 'grip', 0, 'front', undefined, .85], R: [.25, .02, 'open', 0, 'front', undefined, .95] }, ...o });
  const beutel = (k, o = {}) => k.prop('zwoelf_sack', { welt: SACK, hoch: .83, s: .82, dick: .06, breit: .2, ...o });
  // 3 Die Kasse wird leer
  S([1, 'Kasse'], 'baeckerei_a', { fahrt: 'baeckerei_cb3' }, k => {
    const l = .35; k.sfx('kasse', .1, .8); k.weg(0); k.schaerfe(3.6, 4);
    frau(k, { zu: R, emo: 'shocked', arms: 'up', noblink: true });
    du(k, { welt: DU0, blick: 8, emo: 'annoyed', arms: 'crossed', look: [.5, 0] });
    raub(k); beutel(k, { geld: Math.floor(6 * clamp((k.t - l) / .8)) });
    for (let i = 0; i < 9; i++) { const u = clamp((k.t - l + .15 - i * .1) / .42); if (u > 0 && u < 1) k.prop('zwoelf_schein', { welt: [.62 + (SACK[0] - .62) * u, .55 + (SACK[1] - .55) * u], hoch: 1.38 - .3 * u + Math.sin(u * 3.14) * (.12 + .16 * rnd(i)), rot: u * 420 + i * 50, s: .9, dick: .02, schatten: 0 }); } for (let i = 0; i < 4; i++) k.sfx('paper', l + i * .2, .4);
  });
  const starr = (k, o = {}) => { frau(k, { zu: R, emo: 'shocked', arms: 'up', noblink: true }); raub(k); k.prop('zwoelf_schein', { welt: [.5, .1], hoch: 1.4, rot: 40, s: .9, schatten: 0 }); k.prop('zwoelf_schein', { welt: [.4, -.1], hoch: 1.52, rot: -20, s: .9, schatten: 0 }); };
  // 4 Bein hoch: Welt steht
  S([1, 'Bein'], 'baeckerei_a', { fahrt: 'baeckerei_cb3' }, k => {
    const f = .24; k.freeze([[f, 99]], { from: [420, 940] }); k.weg([[0, 0], [f, 0], [k.d, .14, 'lin']]); k.schaerfe(3.6, 4);
    starr(k); beutel(k, { geld: 6 });
    du(k, { welt: DU0, blick: [[0, 8], [f + .3, 8], [f + .8, -40]], legs: [[0, 'stand'], [f - .12, 'high']], emo: [[0, 'annoyed'], [f + .35, 'deadpan']], arms: [[0, 'crossed'], [f - .1, 'balance'], [f + .55, 'hips']], noblink: true });
  });
  // 5 Geld raus: Kamera faehrt durch die stehende Welt
  S([1, 'Du', 2], 'baeckerei_a', { fahrt: 'baeckerei_cb3' }, k => {
    k.freeze(true); k.mood('schleich'); k.weg([.25, .8, 'lin']); k.schaerfe(3.4, 4); const z = [.3, .68, 1.04], n = z.filter(t => k.t > t).length, hin = Math.max(...z.map(t => 1 - clamp(Math.abs(k.t - t) / .2))); z.forEach(t => { k.sfx('paper', t, .7); });
    starr(k); beutel(k, { geld: 6 - n * 2 });
    du(k, { welt: DUS, blick: 172, legs: 'oneleg', emo: 'deadpan', noblink: true, look: [.2, .5], pitch: .3, lean: 2 + hin * 4, arms: { R: [.1, .3 - hin * .06, 'grip', 0, 'front', undefined, .55 + .4 * hin], L: [.15, .5, 'grip', 0, 'front', undefined, .3] }, hold: { L: n ? { p: 'zwoelf_buendel', y: -20, s: 1 + n * .12 } : null } });
  });
  // 6 Mohnbroetchen rein, abgezaehlt
  S([1, 'und'], 'baeckerei_a', { fahrt: 'baeckerei_cb4' }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(2.5, 6); const T = i => .12 + i * .145, n = Math.floor(clamp((k.t - T(0) - .22) / .145 + 1, 0, 9)); for (let i = 0; i < 9; i++) k.sfx('pop', T(i) + .22, .45);
    starr(k); beutel(k); if (n) k.prop('zwoelf_brote', { welt: [SACK[0], SACK[1] - .01], hoch: .83, s: .82, brot: n, free: true, dick: .06, schatten: 0 });
    for (let i = 0; i < 9; i++) { const u = clamp((k.t - T(i)) / .24); if (u > 0 && u < 1) k.prop('roll', { welt: [DUS[0] - .2 + (SACK[0] - DUS[0] + .2) * u, -.38], hoch: .98 + .06 * u + Math.sin(u * 3.14) * .3, rot: u * 360, s: .8, free: true, dick: .02, schatten: 0 }); }
    du(k, { welt: DUS, blick: 172, legs: 'oneleg', emo: [[0, 'deadpan'], [1.45, 'smug']], noblink: true, look: [.2, .5], pitch: [[0, .3], [1.35, .3], [1.6, 0]], arms: { R: [.1, .3 + .08 * Math.sin(k.t * 43) * (k.t < 1.4 ? 1 : 0), 'open', 0, 'front', undefined, .6], L: [.2, .45, 'palm', 0, 'front', undefined, .4] } });
    if (n) k.text(String(n), { at: [250, 210], size: 130 + 8 * n, color: '#ffd23e', rot: n % 2 ? 4 : -4, style: 'none' });
  });
  // 7 Flucht aus der Tuer, an der Kamera entlang
  S(2, 'baeckerei_b', { fahrt: 'baeckerei_cb5' }, k => {
    k.mood('froehlich'); k.weg([0, .4, 'lin']); k.schaerfe(5, 3); k.sfx('door', 0, .7); k.sfx('ding', .05, .5); k.sfx('laugh', .1, .5);
    gauner(k, { welt: [[0, 2.45, 1.15], [.75, .3, -.2, 'lin']], blick: -148, legs: 'run', arms: 'run', emo: 'laugh', lean: 6, hold: { R: { p: 'zwoelf_sack', zu: 1, s: .8, y: 60, x: 10 } } });
  });
  const HAENDE = { L: [.05, .4, 'grip', 0, 'front', undefined, .7], R: [.05, .4, 'grip', 0, 'front', undefined, .7] };
  // 8 Neun Stueck
  S([2, 'neun'], 'baeckerei_b', { fahrt: 'baeckerei_cb6', off: .24 }, k => {
    const b = .55; k.weg(.5); k.schaerfe(3, 5); k.sfx('pop', b, .6);
    gauner(k, { welt: [.45, .1], blick: -62, legs: 'stand', noblink: k.t > .3, emo: [[0, 'happy'], [b + .25, 'deadpan']], look: [[0, 0, .7], [b, 0, .7], [b + .3, .3, .1]], pitch: [[0, .35], [b, .35], [b + .3, 0]], arms: [[0, { L: [.12, .5, 'grip', 0, 'front', undefined, .6], R: [.2, .45, 'open', 0, 'front', undefined, .6] }], [b, { L: [.12, .5, 'grip', 0, 'front', undefined, .6], R: [.42, -.12, 'grip', 0, 'front', undefined, .5] }]], hold: { L: { p: 'zwoelf_sack', brot: k.t > b ? 8 : 9, s: .8, x: 34, y: 56 }, R: k.t > b ? { p: 'roll', y: -26, s: 1.1 } : null } });
  });
  // 9 Kassenzettel
  S([2, 'Und'], 'baeckerei_b', { fahrt: 'baeckerei_cb5' }, k => {
    const r = k.w('Kassenzettel') - .12; k.weg(.9); k.schaerfe(3.4, 5); k.cam([960, 520, 1.12]); k.sfx('paper', .1, .6); k.sfx('zip', r, .7);
    const p = gauner(k, { welt: [.05, -.35], blick: -70, noblink: true, emo: [[0, 'confused'], [r + .35, 'deadpan']], look: [.6, .4], kopf: 22, arms: { L: [.2, .9, 'relax'], R: [.75, -.1, 'grip', 0, 'front', undefined, .3] } });
    const l = k.p01(r, r + .35, 'out'); k.prop('zwoelf_bon', { at: [p.handR[0], p.handR[1] - 6, p.s * 400 * .52], rot: Math.sin(k.t * 4) * 1.5, l, shadow: 0 }); k.draw(c => hand(c, 'grip', p.handR[0], p.handR[1], 0, 1, p.s, '#e2a67f'));
  });
  // 10 Polizei: DU isst eins davon
  const POL = [.85, .1], RB = [-.08, .2];
  const schellen = (c, i) => { for (const a of [i.aL, i.aR]) if (a && a.h) { c.beginPath(); c.arc(a.h[0], a.h[1], 24, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 10 + 10 * Look.strich; c.stroke(); c.strokeStyle = col('#cfd6e4'); c.lineWidth = 9; c.stroke(); } };
  S(3, 'baeckerei_b', { fahrt: 'baeckerei_cb5' }, k => {
    k.weg([.45, 1, 'lin']); k.schaerfe(4.5, 3); k.sfx('paper', .1, .4); k.sfx('munch', .7, .5);
    gauner(k, { welt: RB, blick: -70, emo: 'confused', arms: HAENDE, front: schellen, look: [.2, .5] });
    k.actor('polizist', { welt: POL, zu: [.3, -2.2], ruhig: true, emo: 'proud', arms: { L: [.05, .35, 'grip', 0, 'front', undefined, .6], R: [.02 + Math.sin(k.t * 14) * .03, .32, 'grip', 0, 'front', undefined, .65] }, hold: { L: { p: 'zwoelf_block', x: 20, y: -30, s: 1 } } });
    du(k, { welt: [-1.0, .1], zu: RB, emo: 'neutral', arms: 'eatN', hold: { L: { p: 'roll', y: -20, s: 1 } }, look: [.3, -.3] });
  });
  // 11 "Er weiss nur nicht, was." Stille.
  S([3, 'Er', 2], 'baeckerei_b', { fahrt: 'baeckerei_cb6' }, k => {
    const w = k.w('was') - .05; k.weg(.5); k.schaerfe(3, 5); k.sfx('munch', k.le(3) + .25, .6);
    k.actor('polizist', { welt: [.9, .5], ruhig: true, noblink: k.t > w, blick: [[0, 178], [w - .2, 178], [w + .4, -70]], emo: [[0, 'neutral'], [w, 'deadpan']], arms: 'down' });
    gauner(k, { welt: [-.35, .2], blick: -52, emo: 'confused', noblink: k.t > w, arms: HAENDE, front: schellen, look: [[0, .4, -.3], [w, .4, -.3], [w + .3, .2, .7]], pitch: [[0, 0], [w + .2, 0], [w + .5, .3]] });
  });

  // ================= Winter, vor dem Haus =================
  const LT = [-1.2, -3.62], AUFSTIEG = 1.5;
  const leiter = (k, w) => k.prop('zwoelf_leiter', { welt: LT, len: 1560, rot: w, gross: 4.6, dick: .05, breit: .3 });
  const papaOben = (k, o = {}) => { const w = Math.sin(k.t * 5.2) * (o.wackel || .7); leiter(k, w); const a = w * Math.PI / 180, r = k.actor('papa', { welt: [LT[0] + Math.sin(a) * AUFSTIEG, LT[1] - .03, AUFSTIEG], rot: w, ruhig: true, schatten: .6, front: BLAU, ...o }); if (o.kette) { const q = k.p3(-1.32, -3.35, 3.7), h = r.handL, m = .16 * q.ppm, f = ['#ffd23e', '#ff8fb1', '#7ee08a', '#7fd0ff']; k.draw(c => { const L = []; for (let i = 0; i <= 10; i++) { const u = i / 10; L.push([h[0] + (q.x - h[0]) * u, h[1] + (q.y - h[1]) * u + m * 4 * u * (1 - u)]); } c.beginPath(); smooth(L, false)(c); c.strokeStyle = '#24523f'; c.lineWidth = .02 * q.ppm; c.stroke(); for (let i = 1; i < 10; i += 2) shape(c, ell(L[i][0], L[i][1] + .05 * q.ppm, .035 * q.ppm, .05 * q.ppm), f[(i >> 1) % 4], { lw: 2.5, sh: false }); }); } return r; };
  const schnee = (k, n = 60) => k.fx('snow', { n });
  // 12 Totale: Papa haengt die Lichterkette auf, Mama sieht zu
  S(4, 'hauswinter_a', { fahrt: 'hauswinter_cw1' }, k => {
    const l = k.w('Lichterkette'); k.trans('fade', .35); k.mood('gemuetlich'); k.weg([0, .36, 'lin']); k.sfx('wind', 0, .35); k.sfx('squeak', .8, .4); k.sfx('squeak', 1.9, .4); k.sfx('ding', l + .3, .4);
    papaOben(k, { kette: 1, blick: 118, emo: 'proud', arms: [[0, { L: [.35, -.7, 'grip', 0, 'front', undefined, .3], R: [.35, -.2, 'grip', 0, 'front', undefined, .4] }], [l, { L: [.35, -.85, 'grip', 0, 'front', undefined, .3], R: [.4, -.7, 'grip', 0, 'front', undefined, .3] }]] });
    mama(k, { welt: [.8, -4.2], zu: LT, look: [.3, -.9], pitch: -.4, arms: 'hips' }); schnee(k);
  });
  // 13 An der Leiter hoch: Klebeband, Pflaster, Kochloeffel
  S([4, 'Auf'], 'hauswinter_a', { fahrt: 'hauswinter_cw1' }, k => {
    const r = k.w('repariert'); k.weg([.36, 1, 'lin']); for (let i = 0; i < 3; i++) k.sfx('creak', .2 + i * .75, .4); k.sfx('boing', r, .3);
    papaOben(k, { kette: k.t < r - .3, noblink: k.t > r - .3, blick: [[0, 110], [r - .3, 110], [r + .35, -30]], emo: 'smug', arms: [[0, { L: [.35, -.8, 'grip', 0, 'front', undefined, .3], R: [.4, -.7, 'grip', 0, 'front', undefined, .3] }], [r, 'down']] }); schnee(k);
  });
  // 14 "Haelt die?"
  S(5, 'hauswinter_a', { fahrt: 'hauswinter_cw4' }, k => { k.weg(.5); k.schaerfe(3, 5); mama(k, { welt: [.62, -4.75], zu: [-1.6, -4.6], kopf: 12, pitch: -.4, look: [.2, -.8], emo: 'worried', arms: 'hips' }); schnee(k, 40); });
  // 15 "Die haelt."
  S(6, 'hauswinter_a', { fahrt: 'hauswinter_cw1' }, k => { k.weg(1); k.cam([900, 500, 1.18]); k.sfx('creak', .25, .7); papaOben(k, { wackel: 1.6, noblink: true, blick: -52, emo: 'smug', look: [.1, .6], pitch: .2, arms: { L: [.2, .9, 'relax'], R: [.5, .1, 'thumb', 0, 'front', undefined, .3] } }); schnee(k, 40); });

  // ================= Hinterm Haus =================
  const DG = [-.12, -.3];
  const flocken = (k, n, o = {}) => { for (let i = 0; i < n; i++) { const w = o.steht ? 0 : k.wt, x = -2.4 + rnd(i + 60) * 5, y = -1.7 + rnd(i + 3) * 3.4, z = 2.9 - (rnd(i + 90) * 2.8 + w * .42 + (o.v || 0)) % 2.8; if (o.frei && Math.abs(x - o.frei[0]) < .5 && z > .8 && y < o.frei[1] + .3) continue; k.prop('zwoelf_flocke', { welt: [x + Math.sin(w + i) * .05, y], hoch: z, r: i + w * .5, s: .42, dick: .02, schatten: 0 }); } };
  const duW = (k, o) => du(k, { welt: DG, front: ROT, ...o });
  // 16 DU faengt Flocken, es knackt
  S(7, 'hauswinter_b', { fahrt: 'hauswinter_cg1' }, k => {
    const kn = k.w('knackt'); k.weg([0, .42, 'lin']); k.schaerfe(6, 3); k.sfx('crack', kn, 1); k.sfx('crack', kn + .22, .7); k.shake(kn, .25, 9); flocken(k, 34);
    duW(k, { blick: [[0, -20], [kn + .08, -20], [kn + .55, 172]], emo: [[0, 'neutral'], [kn, 'surprised']], look: [[0, .2, -.6], [kn, .2, -.6], [kn + .1, .8, 0]], pitch: [[0, -.3], [kn, -.3], [kn + .2, 0]], arms: [[0, { L: [.2, .9, 'relax'], R: [.3, .3, 'palm', 0, 'front', undefined, .8] }], [kn + .05, { L: [.35, .7, 'open'], R: [.35, .6, 'open'] }]], dy: [[kn, 0], [kn + .1, -16, 'out'], [kn + .24, 0, 'in']] });
    k.text('KNACK!', { at: [420, 250], size: 140, color: '#ffd23e', rot: -8, t0: kn, t1: kn + .9 });
  });
  // 17 Nichts mehr: Schnee haengt in der Luft, nur DU bewegt sich, die Kamera zieht weiter
  S([7, 'Und'], 'hauswinter_b', { fahrt: 'hauswinter_cg1', off: -.04 }, k => {
    k.freeze([[.14, 99]], { from: [-60, 620] }); k.weg([.42, 1, 'lin']); k.schaerfe(6, 3); flocken(k, 34, { steht: 1, v: 1.02, frei: DG });
    duW(k, { blick: [[0, 172], [.75, 172], [1.4, -78]], look: [[0, .5, 0], [.7, .5, 0], [.8, 0, -.5]], emo: [[0, 'surprised'], [.9, 'neutral']], arms: [[0, { L: [.35, .7, 'open'], R: [.35, .6, 'open'] }], [.9, 'down']], noblink: true });
  });
  // 18 "Pause." DU tippt eine Flocke an
  S([7, 'Pause'], 'hauswinter_b', { fahrt: 'hauswinter_cg3', off: -.05 }, k => {
    const u = .42; k.freeze(true); k.weg(.5); k.schaerfe(3, 5); k.sfx('ding', u, .35); flocken(k, 26, { steht: 1, v: 1.02, frei: DG });
    duW(k, { blick: -28, emo: 'neutral', look: [.6, -.1], noblink: true, arms: { L: [.2, .9, 'relax'], R: [.3, -.12, 'point', 0, 'front', undefined, k.kf([[0, .55], [u, .92]])] } });
    k.prop('zwoelf_flocke', { welt: [DG[0] + .56 + k.kf([[u, 0], [u + .15, .07, 'out'], [k.d, .09]]), DG[1] - .24], hoch: 1.0, r: k.kf([[0, .2], [u, .2], [k.d, 1.6]]), s: .8, dick: .02, schatten: 0 });
  });
  // 19 DU schaut an sich herunter
  S(8, 'hauswinter_b', { fahrt: 'hauswinter_cg1' }, k => {
    const r = k.w('runter') - .1; k.freeze(true); k.weg(.8); k.schaerfe(5, 3); k.cam([[0, 960, 560, 1.06], [k.d, 960, 575, 1.12]]); k.sfx('slide_down', r, .3); flocken(k, 30, { steht: 1, v: 1.02, frei: DG });
    duW(k, { blick: -62, emo: [[0, 'neutral'], [r, 'think']], arms: 'behind', noblink: true, look: [[0, .1, 0], [r, 0, 1]], pitch: [[0, 0], [r, 0], [r + .4, 1.3, 'io']] });
  });
  // 20 Zwei Fuesse
  S([8, 'Zwei'], 'hauswinter_b', { fahrt: 'hauswinter_cg2', off: -.08 }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(2, 8); duW(k, { welt: [DG[0], DG[1], .035], blick: -70, noblink: true, arms: 'behind' });
    for (const [a, x] of [[.05, -.13], [.4, .13]]) { const q = k.p3(DG[0] + x * .8, DG[1] - .05, .2); k.sfx('tick', a, .6); if (k.t > a) k.draw(c => { const u = clamp((k.t - a) / .15); c.translate(q.x, q.y - 6 * Math.sin(k.t * 7)); c.scale(EASE.back(u) * 1.5, EASE.back(u) * 1.5); shape(c, poly([[-16, -70], [16, -70], [16, -28], [38, -28], [0, 14], [-38, -28], [-16, -28]]), '#ffd23e', { lw: 8, shW: 12 }); }, true); }
  });
  // 21 "Danke, Guenther."
  S([8, 'Danke'], 'hauswinter_b', { fahrt: 'hauswinter_cg3' }, k => {
    k.freeze(true); const g = k.w('Günther') - .1; k.weg(.5); k.schaerfe(3, 5); k.sfx('pop', g, .7); k.mood('neugierig'); flocken(k, 26, { steht: 1, v: 1.02, frei: DG });
    const p = duW(k, { blick: [[0, -60], [g, -60], [g + .4, -22]], emo: [[0, 'neutral'], [g + .1, 'smile']], look: [[0, 0, 0], [g, .5, -.7]], noblink: true, arms: 'behind' });
    k.draw(() => k.bubble('', { at: [1430, 330], to: [p.head[0] + 190, p.head[1] - 40], think: true, free: true, w: 380, h: 350, t0: g, draw: (c, w, h) => { c.save(); c.beginPath(); c.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 40); c.clip(); c.fillStyle = col('#c9efff'); c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = col('#7fc4ea'); c.fillRect(-w / 2, 96, w, 100); c.translate(-12, 128); c.scale(.66, .66); P.draw(c, 'flamingo', { old: 1, leg: 1 }, 0); c.restore(); } }), true);
  });

  // ================= Um die Ecke =================
  const KA = [-2.25, -4.45], fall = (k, r, o = {}) => k.prop('zwoelf_leiter', { welt: [-1.35, -4.1], len: 1180, bruch: 1, s: .95, rot: r, weit: 4.4, gross: 4.6, hoch: .1, dick: .05, breit: .2, ...o });
  const karre = (k, o = {}) => { k.prop('zwoelf_karre', { welt: [KA[0], KA[1] + .03], teil: 'hinten', s: 1.05, schatten: 0 }); const r = k.actor('papa', { welt: [KA[0], KA[1], .06], ruhig: true, blick: -62, legs: 'sit', seat: 190, dangle: 1, arms: 'lap', front: BLAU, emo: 'neutral', ...o }); k.prop('zwoelf_karre', { welt: [KA[0], KA[1] - .03], teil: 'vorne', s: 1.05, breit: .5 }); return r; };
  // 22 Die Leiter haengt im Fallen fest. Dann geht es weiter.
  S(9, 'hauswinter_a', { fahrt: 'hauswinter_cw2' }, k => {
    const f = k.w('weiter') + .05; k.freeze([[0, f]]); k.weg([[0, 0], [f - .2, .1, 'lin'], [k.d, .14, 'lin']]); k.schaerfe(7, 3); k.sfx('whoosh2', f, .6); k.sfx('bigthud', f + .26, 1); k.sfx('crash', f + .26, .6); k.shake(f + .26, .4, 14); for (let i = 0; i < 3; i++) k.sfx('snow', .3 + i * .5, .4); k.mood('froehlich');
    fall(k, k.wkf([[0, 40], [.26, 87, 'in'], [.36, 84, 'out'], [.46, 87, 'in']]));
    du(k, { welt: [[0, 4.6, -4.3], [f - .5, 3.0, -4.75, 'lin']], blick: [[0, -164], [f - .5, -164], [f - .1, -178]], legs: [[0, 'walk'], [f - .5, 'stand']], arms: [[0, 'walk'], [f - .5, 'down'], [f + .3, { L: [.35, .6, 'open'], R: [.35, .6, 'open'] }]], emo: [[0, 'neutral'], [f + .2, 'surprised'], [f + .8, 'deadpan']], noblink: k.t > f, front: ROT });
    const q = k.p3(1.2, -4.1, 0); for (let i = 0; i < 3; i++) k.fx('dust', { x: q.x + (i - 1) * 190, y: q.y - 10, t0: f + .26 + i * .05, s: 2.2 - i * .3, dur: 1, color: '#ffffff' }); schnee(k, 40);
  });
  // 23 Die Leiter liegt im Schnee, Mama schaut
  S([9, 'Die', 2], 'hauswinter_a', { fahrt: 'hauswinter_cw2' }, k => {
    k.weg([.3, .5, 'lin']); k.schaerfe(7, 3); k.sfx('creak', .5, .4); fall(k, 87);
    mama(k, { welt: [.95, -3.75], zu: [[0, [.3, -4.6]], [1.05, [.3, -4.6]], [1.6, [-2.4, -4.5]]], look: [[0, 0, .9], [1.0, 0, .9], [1.1, .8, 0]], pitch: [[0, .5], [1, .5], [1.3, 0]], emo: [[0, 'surprised'], [1.2, 'confused']], arms: 'lap', noblink: true }); schnee(k, 40);
  });
  // 24 Schwenk: Papa sitzt in der Schubkarre
  S([9, 'Papa'], 'hauswinter_a', { fahrt: 'hauswinter_cw2' }, k => {
    k.weg([[0, .5], [.12, .5], [.95, 1, 'io']]); k.schaerfe(7, 3); k.sfx('squeak', .5, .5); fall(k, 87); mama(k, { welt: [.95, -3.75], zu: KA, emo: 'confused', arms: 'lap', noblink: true });
    karre(k, { noblink: true, emo: 'neutral' }); schnee(k, 40);
  });
  // 25 Ganz ordentlich, die Haende im Schoss
  S([9, 'Ganz'], 'hauswinter_a', { fahrt: 'hauswinter_cw3' }, k => {
    const h = k.w('Hände'); k.weg(.5); k.cam([[0, 960, 540, 1], [h - .3, 960, 540, 1], [h + .25, 960, 620, 1.16, 'io']]); k.schaerfe(2.8, 5); k.sfx('ding', h + .1, .3);
    karre(k, { noblink: k.t > h, look: [[0, .2, 0], [h, .2, 0], [h + .2, 0, .8]], arms: { L: [-.14, .62, 'relax', 0, 'front'], R: [-.2, .6, 'relax', 0, 'front'] } }); schnee(k, 30);
  });
  // 26 "Siehst du." Mama kommt dazu
  S(10, 'hauswinter_a', { fahrt: 'hauswinter_cw2' }, k => { k.weg(1); k.schaerfe(7, 3); fall(k, 87); mama(k, { welt: [-1.15, -4.15], zu: KA, emo: 'deadpan', look: [.3, .3], arms: 'hips', noblink: true }); karre(k, { noblink: true, blick: [[0, -62], [.1, -62], [.7, -12]], emo: 'neutral', arms: 'lap' }); schnee(k, 40); });
  // 27 "Haelt."
  S([10, 'Hält'], 'hauswinter_a', { fahrt: 'hauswinter_cw3', off: -.06 }, k => { k.weg(.5); k.schaerfe(2.8, 5); k.sfx('bass_drop', .5, .25); karre(k, { blick: -40, noblink: true, emo: 'smug', arms: 'lap' }); schnee(k, 30); });

  // ================= Opas Fenster =================
  const kaffee = (k, t) => ({ hold: { R: { p: 'cup', steam: 1 } }, arms: [[0, { R: [.05, .3, 'grip', 0, 'front', undefined, .6], L: [.3, .62, 'relax', 0, 'front'] }], [t, { R: [-.3, .02, 'grip', 0, 'front', undefined, .42], L: [.3, .62, 'relax', 0, 'front'] }], [t + .75, { R: [.05, .3, 'grip', 0, 'front', undefined, .6], L: [.3, .62, 'relax', 0, 'front'] }]] });
  const opa = (k, o) => k.actor('opa', { welt: [.24, .62, .45], ruhig: true, emo: 'neutral', free: false, ...o });
  // 28 Von draussen heran
  S(11, 'hauswinter_c', { fahrt: 'hauswinter_cf1' }, k => { k.trans('dissolve', .3); k.mood('ruhig'); k.weg([0, .55, 'lin']); opa(k, { blick: -68, look: [.3, .1], ...kaffee(k, 90) }); schnee(k, 40); });
  // 29 Er trinkt Kaffee
  S([11, 'und'], 'hauswinter_c', { fahrt: 'hauswinter_cf1' }, k => { k.weg(.95); k.sfx('sip', .35, .7); opa(k, { blick: -80, noblink: k.t > .8, emo: [[0, 'neutral'], [.3, 'calm'], [1.1, 'deadpan']], ...kaffee(k, .12) }); schnee(k, 30); });
  // 30 Auf seiner Schulter schmilzt eine Schneeflocke. Drinnen.
  S([11, 'Auf'], 'hauswinter_c', { fahrt: 'hauswinter_cf2' }, k => {
    const m = k.w('schmilzt'); k.weg([0, .9, 'lin']); k.schaerfe(2.2, 4); k.sfx('drip', m + 1.0, .6);
    const p = opa(k, { welt: [.1, .6, .45], blick: -118, noblink: k.t > .5, emo: 'deadpan', look: [[0, .3, 0], [m + 1.0, .3, 0], [m + 1.1, -.6, .1]], ...kaffee(k, 90) });
    const X = p.neck[0] - 40 * p.s, Y = p.neck[1] + 44 * p.s, u = k.p01(m, m + 1.3, 'lin'), g = p.s * 400; if (u < 1) k.prop('zwoelf_flocke', { at: [X, Y - 24 * p.s + u * 14 * p.s, g * .95], s: 1 - u * .7, r: .3, alpha: 1 - u * u * .8, shadow: 0 });
    if (u > .25) k.draw(c => { const v = clamp((u - .25) / .75), z = p.s * 1.3; c.translate(X, Y); c.scale(z, z); shape(c, ell(0, 8, 34 * v, 9 * v), '#9fdcff', { lw: 5, sh: false }); });
  });
};
