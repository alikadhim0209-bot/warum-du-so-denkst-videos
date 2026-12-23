// Kapitel 6 – Zoo: neunundfuenfzig Flamingos und Guenther
module.exports = (S, { P, EASE, rnd, kf, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, drop, BUILDS, unitsTall }) => {
  const mix = (a, b, u) => a + (b - a) * u, mixP = (A, B, u) => A.map((p, i) => [mix(p[0], B[i][0], u), mix(p[1], B[i][1], u)]), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  // ---------- Guenther: alter Flamingo mit stufenloser Kopfdrehung ----------
  // turn 0 = Profil rechts, 1 = in die Kamera, 2 = Profil links; leg 0..1; chew 0..1; lid 0 (auf) .. 1 (zu); lx, ly Blick; nod 0..1; w = Konturstaerke
  P.reg('zoo_guenther', (c, o, t) => {
    const k = '#f2a9ae', d = shade(k, -.17), w = o.w || 9, g = o.leg || 0, br = o.still ? 0 : Math.sin(t * 1.7) * 3, nod = o.nod || 0, bone = '#ff9d8a';
    const leg = p => { c.lineJoin = 'round'; line(c, p, 17); line(c, p, 7, bone); };
    leg([[6, -150], [8, 0]]); shape(c, ell(8, -74, 9, 11), bone, { lw: 6, sh: false });
    { const h = [-14, -150], kn = [mix(-15, 36, g), mix(-74, -112, g)], f = [mix(-14, -18, g), mix(0, -62, g)]; for (const [a, b] of [[h, kn], [kn, f]]) line(c, [a, b], 17); if (g > .18) shape(c, poly([[f[0] - 4, f[1] - 6], [f[0] - 38 * Math.min(1, g * 2), f[1] + 14], [f[0] - 22, f[1] + 24], [f[0] + 8, f[1] + 12]]), bone, { lw: 6, sh: false }); for (const [a, b] of [[h, kn], [kn, f]]) line(c, [a, b], 7, bone); shape(c, ell(kn[0], kn[1], 9, 10), bone, { lw: 6, sh: false }); }
    shape(c, smooth([[-112, -172 + br], [-66, -222 + br], [0, -232 + br], [62, -204 + br], [58, -152 + br], [-10, -132 + br], [-76, -144 + br]]), k, { shW: 30, lw: w });
    shape(c, smooth([[-124, -166 + br], [-92, -186 + br], [-50, -204 + br], [14, -196 + br], [10, -164 + br], [-50, -150 + br], [-96, -154 + br]]), d, { lw: w * .8, shW: 14 });
    for (let i = 0; i < 3; i++) line(c, [[-78 + i * 28, -166 - i * 6 + br], [-64 + i * 28, -160 - i * 6 + br], [-48 + i * 28, -170 - i * 5 + br]], w * .55, shade(k, -.36));
    const raw = o.turn || 0, T = raw > 1 ? 2 - raw : raw, m = raw > 1 ? -1 : 1, hx = 66 - Math.min(raw, 1) * 14 - Math.max(0, raw - 1) * 30, hy = -372 + br * .5 + nod * 30;
    const np = q => { q.moveTo(46, -196 + br); q.bezierCurveTo(104, -232, 70, -300, hx - 10 + Math.max(0, raw - 1) * 16, hy + 6); };
    c.lineCap = 'round'; c.beginPath(); np(c); c.strokeStyle = col(INK); c.lineWidth = 28 + w * 2; c.stroke(); c.beginPath(); np(c); c.strokeStyle = col(k); c.lineWidth = 29; c.stroke();
    for (let i = 0; i < 3; i++) line(c, [[72 - i * 1.5, -288 + i * 15 + nod * 6], [80 - i, -282 + i * 15 + nod * 6], [89 - i * .5, -286 + i * 15 + nod * 6]], w * .5, shade(k, -.34)); // Halsfalten
    c.save(); c.translate(hx, hy); c.scale(m, 1); c.rotate(nod * .32 * (1 - T));
    const cw = (o.chew || 0) * Math.sin(t * 8.4), cx = cw * mix(1, 5, T), cy = Math.abs(cw) * mix(6, 3, T) + nod * 5 * T, beakP = [[20, -10], [56, 3], [67, 26], [56, 48], [38, 28], [18, 20]], beakF = [[14, 12], [17, 30], [12, 46], [0, 60], [-13, 44], [-15, 12]];
    const low = () => { const L = mixP([[24, 12], [44, 22], [52, 40], [40, 40], [22, 26]], [[12, 40], [11, 58], [0, 68], [-11, 58], [-12, 40]], T); shape(c, smooth(L.map(p => [p[0] + cx * (1 + T), p[1] + cy])), '#8b4a62', { lw: w * .7, sh: false }); };
    const beak = () => { const B = mixP(beakP, beakF, T); c.save(); c.translate(cx * T, nod * 5 * T); shape(c, smooth(B), '#fff1dc', { lw: w * .8, shW: 9 }); const tip = mixP([[60, 14], [66, 28], [56, 46], [46, 33]], [[13, 40], [9, 50], [0, 59], [-12, 42]], T); c.beginPath(); smooth(tip)(c); c.fillStyle = col(INK); c.fill(); for (const s of [-1, 1]) { if (T < .5 && s < 0) continue; const p = [mix(48, s * 5, T), mix(8, 24, T)]; c.beginPath(); c.ellipse(p[0], p[1], 2.2, 3.4, 0, 0, 7); c.fillStyle = col(shade('#c78a7a', -.3)); c.fill(); } c.restore(); };
    const hd = () => shape(c, ell(0, 0, mix(38, 41, T), mix(34, 38, T)), k, { shW: 16, lw: w });
    if (T < .55) { low(); beak(); hd(); } else { hd(); }
    const eye = (x, sx, s) => { if (sx < .12) return; const lid = o.lid === undefined ? .42 : o.lid; c.save(); c.translate(x, -6); c.scale(sx, 1);
      line(c, [[-13, 17], [0, 24], [13, 17]], w * .55, shade(k, -.42)); line(c, [[-9, 23], [0, 28], [9, 23]], w * .45, shade(k, -.36)); // Traenensaecke
      shape(c, ell(0, 0, 13, 14), '#ffffff', { lw: w * .56, sh: false }); c.beginPath(); c.arc((o.lx || 0) * 5 + (1 - T) * 3, (o.ly || 0) * 5 + 2, 6, 0, 7); c.fillStyle = col('#b5722a'); c.fill(); c.beginPath(); c.arc((o.lx || 0) * 5 + (1 - T) * 3, (o.ly || 0) * 5 + 2, 3.6, 0, 7); c.fillStyle = col('#1c0f3a'); c.fill(); c.beginPath(); c.arc((o.lx || 0) * 5 + (1 - T) * 3 + 2, (o.ly || 0) * 5 - .5, 1.6, 0, 7); c.fillStyle = col('#ffffff'); c.fill();
      if (lid > .02) { const ly = -15 + lid * 30; c.save(); c.beginPath(); c.rect(-18, -20, 36, ly + 20); c.clip(); shape(c, ell(0, 0, 13, 14), shade(k, -.1), { lw: w * .56, sh: false }); c.restore(); line(c, [[-14, ly], [0, ly + (lid > .8 ? 4 : 0)], [14, ly]], w * .7); }
      c.restore();
      const by = -27 - (o.brow || 0) * 9, a = o.angry || 0; c.save(); c.translate(x, by); c.scale(sx, 1); c.rotate(-s * a * .34); shape(c, smooth([[-19, 5], [-22, -3], [-12, -9], [-3, -14], [8, -11], [18, -8], [23, 2], [15, 4], [6, 1], [-6, 3], [-13, 1]]), '#ffffff', { lw: w * .5, shW: 6 }); c.restore(); };
    eye(mix(10, -17, T), 1, -1); eye(mix(36, 17, T), cl((T - .3) / .6), 1);
    if (T >= .55) { low(); beak(); }
    c.restore();
    if (o.ripple !== 0) rip(c, t, 60);
  });
  const rip = (c, t, r) => { for (let i = 0; i < 2; i++) { const u = (t * .45 + i / 2) % 1; c.save(); c.globalAlpha = (1 - u) * .7; c.beginPath(); c.ellipse(0, 0, r * (.35 + u), r * .2 * (.35 + u), 0, 0, 7); c.strokeStyle = col('#eafcff'); c.lineWidth = 5; c.stroke(); c.restore(); } };
  P.reg('zoo_ring', (c, o) => { const u = o.u || 0; if (u <= 0 || u >= 1) return; c.globalAlpha = 1 - u; for (const q of [1, .6]) { c.beginPath(); c.ellipse(0, 0, 190 * u * q, 38 * u * q, 0, 0, 7); c.strokeStyle = col('#ffffff'); c.lineWidth = 8; c.stroke(); } });
  P.reg('zoo_fliege', (c, o, t) => { const f = Math.sin(t * 60); for (const s of [-1, 1]) { c.save(); c.translate(-2, -8); c.rotate(s * .5 + (o.sit ? s * .5 : f * .5 * s)); shape(c, ell(0, -17, 9, 17), 'rgba(225,240,255,.85)', { lw: 4, sh: false }); c.restore(); } shape(c, ell(0, 0, 16, 11), '#4a4668', { lw: 5, shW: 6 }); for (const s of [-1, 1]) { c.beginPath(); c.arc(13, s * 4 - 2, 5, 0, 7); c.fillStyle = col('#e2453c'); c.fill(); } });
  P.reg('zoo_eis', (c, o) => { // Waffel mit unterer Kugel
    shape(c, poly([[-26, -4], [26, -4], [0, 92]]), '#e2a556', { lw: 7, shW: 14 }); for (const [a, b] of [[[-16, 0], [8, 60]], [[4, 0], [14, 32]], [[16, 0], [-9, 60]], [[-4, 0], [-15, 32]]]) line(c, [a, b], 4, '#b97a34'); shape(c, ell(0, -18, 33, 30), '#ff9ec2', { lw: 8, shW: 14 }); if (o.top) { c.save(); c.translate(o.sl || 0, -56 + Math.abs(o.sl || 0) * .3); P.draw(c, 'zoo_kugel', {}); c.restore(); } });
  P.reg('zoo_kugel', (c, o) => { const q = o.q || 0; c.save(); c.scale(1 + q, 1 - q); shape(c, smooth([[-30, 0], [-22, -24], [0, -32], [22, -24], [30, 0], [22, 20], [8, 17], [0, 27], [-10, 17], [-22, 20]]), '#fff0c4', { lw: 8, shW: 14 }); for (const [x, y, k] of [[-12, -10, '#ff5d73'], [6, -18, '#4db4ff'], [12, -2, '#7ee08a'], [-4, 4, '#ff9a3d']]) line(c, [[x, y], [x + 6, y + 3]], 5, k); c.restore(); });
  P.reg('zoo_klecks', (c, o) => { const u = o.u || 0; if (u <= 0) return; c.scale(u, u); shape(c, smooth([[-96, 0], [-60, -16], [-34, -8], [-12, -30], [20, -24], [40, -8], [78, -14], [104, 4], [58, 16], [10, 11], [-40, 17]]), '#fff0c4', { lw: 8, shW: 12 }); for (const [x, y, k] of [[-40, -2, '#ff5d73'], [0, -14, '#4db4ff'], [34, 2, '#7ee08a']]) line(c, [[x, y], [x + 8, y + 2]], 5, k); });
  P.reg('zoo_fisch', (c, o) => { shape(c, smooth([[-66, 0], [-108, -34], [-100, 2], [-106, 36]]), '#ff8a3d', { lw: 8, shW: 12 }); shape(c, smooth([[-8, -34], [14, -66], [34, -30]]), '#ff8a3d', { lw: 7, sh: false }); shape(c, smooth([[-74, 0], [-20, -38], [44, -32], [82, 0], [44, 30], [-20, 34]]), '#ffa64d', { shW: 22 }); shape(c, smooth([[0, 2], [-26, 18], [-24, -6]]), '#ff8a3d', { lw: 6, sh: false }); shape(c, ell(46, -8, 14, 15), '#ffffff', { lw: 6, sh: false }); c.beginPath(); c.arc(50, -7, 6, 0, 7); c.fillStyle = col(INK); c.fill(); shape(c, ell(80, 8, 8, 9), '#6d1036', { lw: 6, sh: false }); });
  P.reg('zoo_krone', (c, o) => { // Wasserkrone
    shape(c, smooth([[-108, 10], [-122, -46], [-84, -14], [-70, -92], [-40, -22], [-12, -124], [16, -24], [50, -100], [68, -16], [116, -56], [106, 10], [0, 26]]), '#a8ecf6', { lw: 8, shW: 20 }); for (const [x, y, s] of [[-128, -86, .9], [-66, -138, 1.1], [2, -176, .8], [64, -150, 1.2], [126, -104, .9], [-20, -214, .6], [96, -196, .6]]) drop(c, x, y, s); });
  P.reg('zoo_lupe', (c, o) => { line(c, [[0, 0], [0, 96]], 32); line(c, [[0, 0], [0, 96]], 16, '#7a4a2b'); shape(c, ell(0, -50, 60), '#d9a23c', { lw: 9, shW: 12 }); shape(c, ell(0, -50, 46), 'rgba(205,240,255,.75)', { lw: 7, sh: false }); if (o.eye) { c.save(); c.beginPath(); c.arc(0, -50, 43, 0, 7); c.clip(); c.fillStyle = col('#e9b48a'); c.fillRect(-60, -110, 120, 120); c.restore(); shape(c, ell(0, -48, 38, 36), '#ffffff', { lw: 5, shW: 8 }); shape(c, ell(-4, -46, 22), '#3f8f6b', { lw: 4, sh: false }); shape(c, ell(-4, -46, 11), '#1c0f3a', { lw: 0, sh: false }); shape(c, ell(3, -54, 6), '#ffffff', { lw: 0, sh: false }); line(c, [[-40, -66], [0, -88], [40, -66]], 8); } line(c, [[-22, -62], [-12, -78]], o.eye ? 1 : 9, '#ffffff'); });
  P.reg('zoo_besen', (c) => { line(c, [[0, -230], [0, 210]], 25); line(c, [[0, -230], [0, 210]], 11, '#c98f52'); shape(c, poly([[-34, 206], [34, 206], [66, 300], [-66, 300]]), '#e8c35a', { lw: 8, shW: 16 }); for (const x of [-30, 0, 30]) line(c, [[x * .7, 222], [x * 1.4, 288]], 5, '#b98a2c'); });
  P.reg('zoo_hinterkopf', (c, o) => { // Hinterkopf der Hauptfigur mit Haarwirbel (Kopfkoordinaten, ueber overHead)
    const h = '#7a3b1e', sk = '#e9b48a'; for (const d of [-1, 1]) shape(c, ell(d * 154, 14, 28, 40, d * .16), sk, { shW: 12 }); shape(c, ell(0, 0, 150), sk, { shW: 40 });
    const k = shade(h, -.38), tuft = q => { q.moveTo(-150, -40); q.bezierCurveTo(-186, -96, -158, -166, -112, -168); q.bezierCurveTo(-116, -212, -50, -232, -24, -204); q.bezierCurveTo(4, -246, 76, -238, 80, -206); q.bezierCurveTo(126, -222, 174, -176, 152, -146); q.bezierCurveTo(186, -120, 178, -60, 152, -34); q.bezierCurveTo(140, 4, 112, 26, 96, 6); q.bezierCurveTo(78, 44, 40, 48, 26, 22); q.bezierCurveTo(4, 56, -36, 50, -44, 20); q.bezierCurveTo(-64, 40, -104, 30, -108, -2); q.bezierCurveTo(-134, 10, -150, -14, -150, -40); };
    shape(c, smooth([[-154, -40], [0, -150], [154, -40], [150, 40], [122, 86], [70, 104], [0, 98], [-70, 104], [-122, 86], [-150, 40]]), shade(h, -.28), { shW: 24 }); shape(c, tuft, h, { shW: 34 });
    for (const l of [[[-4, -104], [30, -122], [36, -88]], [[36, -88], [26, -58], [-8, -72]], [[-64, -172], [-112, -120], [-112, -54]], [[-26, -196], [-68, -140], [-60, -60]], [[84, -196], [128, -140], [120, -62]], [[60, -84], [84, -46], [74, -10]], [[-20, -44], [-14, -14], [-24, 14]]]) line(c, l, 8, k); });
  const hk = { overHead: c => P.draw(c, 'zoo_hinterkopf', {}) };
  const iris = (k, dur = .5) => k.screen(c => { if (k.t >= dur) return; const r = EASE.out(k.t / dur) * 1130 + 1; c.beginPath(); c.rect(0, 0, 1920, 1080); c.moveTo(960 + r, 540); c.arc(960, 540, r, 0, Math.PI * 2, false); c.closePath(); c.fillStyle = '#1d1050'; c.fill('evenodd'); });
  // Foto mit Nadel: o.pic Motiv
  const foto = (c, x, y, rot, s, pic, o = {}) => { c.save(); c.translate(x, y); c.rotate(rot * Math.PI / 180); c.scale(s, s); c.fillStyle = col('rgba(40,15,60,.28)'); c.fillRect(-142, -128, 300, 312); shape(c, rr(-150, -140, 300, 312, 6), '#fffaf0', { lw: 8, shW: 12 }); c.save(); c.beginPath(); c.rect(-130, -120, 260, 214); c.clip(); c.fillStyle = col(o.bg || '#9fd0ea'); c.fillRect(-130, -120, 260, 214); pic(c); c.restore(); c.beginPath(); c.rect(-130, -120, 260, 214); c.strokeStyle = col(INK); c.lineWidth = 6; c.stroke(); if (o.label) { c.font = '46px Lilita'; c.textAlign = 'center'; c.fillStyle = col(INK); c.fillText(o.label, 0, 148); } if (o.pin !== false) shape(c, ell(0, -132, 15), o.pinC || '#e2263c', { lw: 6, shW: 8 }); c.restore(); };

  // ---------- wiederkehrende Aufbauten ----------
  const flock = (() => { const L = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 18; i++) { const n = r * 18 + i, x = 262 + i * 86 + (r % 2) * 42 + (rnd(n) - .5) * 30, y = 650 + r * 18 + (rnd(n + 200) - .5) * 9; if (Math.abs(x - 1262) < 62) continue; if (x < 330 && r < 2) continue; L.push({ x, y, ppm: 96 + (y - 647) * .475, seed: n, flip: rnd(n + 77) < .45, s: 1.3 + rnd(n + 9) * .22, color: ['#ff7fa3', '#ff8fae', '#ff6f98', '#ff9a9a'][n % 4] }); } return L.sort((a, b) => a.y - b.y).slice(-59); })();
  const flamingos = (k, o = {}) => { let gd = false; const G = () => { gd = true; if (o.g !== false) k.prop('zoo_guenther', { at: 'guenther', s: 1.75, w: 10, leg: 0, ripple: 0, ...(o.g || {}) }); }; for (const f of flock) { if (!gd && f.y > 648) G(); const l = o.wave === undefined ? 1 : k.kf([[o.wave + (f.x - 270) / 1500 * .8, 0], [o.wave + (f.x - 270) / 1500 * .8 + .22, 1, 'back']]); k.prop('flamingo', { at: [f.x, f.y, f.ppm], s: f.s, flip: f.flip, seed: f.seed, color: f.color, leg: l, nod: k.frozen ? 0 : Math.max(0, Math.sin(k.wt * 1.3 + f.seed * 2) - .8) * 3 }); } };
  const ice = [.86, -.16, 'grip'];
  const headAt = (k, name, X, Y, R) => { const sp = k.E.cast[name], B = BUILDS[sp.build], s = R / B.hr; return [X, Y + (B.leg + B.th + B.hr * .9) * s, s * unitsTall(B) / (sp.h || B.h)]; };
  const gFace = (X, Y, R) => [X - 52 * R / 40, Y + 372 * R / 40, R * 10];
  const bars = (k, h = 128) => k.screen(c => { c.fillStyle = '#0b0820'; c.fillRect(0, 0, 1920, h); c.fillRect(0, 1080 - h, 1920, h); });
  const eismann = (k, o = {}) => k.actor('eismann', { at: 'halbrechts', dx: 70, yaw: -.25, emo: 'love', arms: { L: [.62, -.12, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }, hold: { L: { p: 'zoo_eis', s: 1.15, y: -52, top: 1 } }, ...o });
  const teich = (k, o = {}) => { // Guenthers Ecke mit Nachbarn (zoo_b)
    k.prop('flamingo', { at: 'hinten', dx: -190, dy: 0, s: 1.2, seed: 5, leg: 1 }); k.prop('flamingo', { at: 'hinten', dx: 60, dy: 16, s: 1.25, seed: 2, color: '#ff8fae', leg: 1, flip: true });
    if (o.fish) { k.prop('zoo_krone', { at: [1370, 975, 300] }); k.prop('zoo_fisch', { at: [1390, 700, 330], rot: -34 }); }
    k.prop('zoo_guenther', { at: 'guenther', dx: 60, dy: 34, s: 1.5, ...(o.g || {}) });
    k.prop('flamingo', { at: 'teichrechts', dx: 90, dy: -40, s: 1.25, seed: 8, leg: 1, flip: true, color: '#ff8fae' });
    if (o.fly !== false) k.prop('zoo_fliege', { at: o.flyAt || [760, 420, 400], s: .8 });
  };

  P.zoo = { flamingos, teich, headAt, gFace, hk, iris, bars, mix, cl }; // auch fuer den Epilog

  // 1 DU rennt ans Gelaender
  S(1, 'zoo_a', k => {
    iris(k); k.mood('neugierig'); k.cam([[0, 900, 640, 1.12], [k.d, 950, 645, 1.19]]);
    flamingos(k);
    k.actor('eismann', { at: 'mann', dx: -190, back: true, arms: { R: ice, L: [.2, .9, 'relax'] }, hold: { R: { p: 'zoo_eis', s: 1.15, y: -46, top: 1 } } });
    const a = 1.05; k.actor('du9', { ...(k.t >= a + .1 ? hk : {}), at: [[0, [-60, 990, 300]], [a, 'mitte>links@.35', 'out']], legs: [[0, 'run'], [a, 'stand']], freq: 3, yaw: [[0, .8], [a, .8], [a + .3, .15]], back: [[0, false], [a + .1, true]], arms: [[0, 'run'], [a + .1, { L: [.5, .28, 'fist'], R: [.5, .28, 'fist'] }]], dy: [[a + .5, 0], [a + .65, -26, 'out'], [a + .8, 0, 'in'], [a + 1.15, 0], [a + 1.3, -22, 'out'], [a + 1.45, 0, 'in']], emo: 'joy' });
    k.text('9 JAHRE ALT', { at: [960, 140], size: 110, t0: k.w('neun') - .1, t1: k.w('neun') + 1.6, color: '#ffd23e', rot: -3 }); k.sfx('pop', k.w('neun') - .1); k.sfx('whoosh2', .1, .5); k.sfx('honk', 1.6, .35);
  });
  // 2 Sechzig Stueck, neunundfuenfzig Beine gehen hoch
  S([1, 'Sechzig'], 'zoo_a', k => {
    const n = k.w('Neunund'); k.cam([[0, 560, 610, 1.75], [n - .1, 860, 610, 1.6], [k.d, 1330, 612, 1.75]]);
    flamingos(k, { wave: n });
    k.text('60', { at: [960, 170], size: 210, t0: k.w('Sechzig'), t1: n - .15, color: '#ffd23e', rot: -4 }); k.sfx('pop', k.w('Sechzig')); for (let i = 0; i < 6; i++) k.sfx('plopp', n + i * .14, .35); k.sfx('quack', n + 1.2, .3);
  });
  // 3 Nur der alte nicht
  S([1, 'Nur'], 'zoo_b', k => {
    const h = k.w('hinten'), z = k.w('steht'); k.cam([[0, 500, 640, 2.1], [h - .1, 520, 640, 2.1], [h + .55, 930, 610, 1.55], [z, 930, 610, 1.6], [z + .55, 930, 800, 2.05], [k.d, 930, 800, 2.12]]);
    teich(k, { g: { chew: 1 }, flyAt: [760 + 60 * Math.sin(k.t * 3), 420 + 40 * Math.sin(k.t * 5), 400] }); k.sfx('whoosh', h, .5); k.sfx('munch', h + .7, .5); k.sfx('drip', z + .5, .6);
  });
  // 4 DU macht es nach -> Pause
  S(2, 'zoo_c', k => {
    const b = k.w('Bein'), f = k.w('hoch') + .1, g = k.w('Gruppe'); k.freeze([[f, 99]], { from: [710, 905] });
    k.cam([[0, 960, 640, 1.06], [b, 930, 650, 1.16], [k.d, 900, 640, 1.32]]);
    const e = eismann(k, { emo: [[0, 'love'], [b - .4, 'surprised']], dx: 95, hold: { L: { p: 'zoo_eis', s: 1.15, y: -52, top: k.wt < b - .1 ? 1 : 0, sl: k.wkf([[b - .7, 0], [b - .1, -34]]) } }, yaw: -.3 });
    if (k.wt >= b - .1) k.prop('zoo_kugel', { at: [e.handL[0], e.handL[1], 324], dx: k.wkf([[b - .1, -40], [f, -62]]), dy: k.wkf([[b - .1, -104], [f, -40, 'in']]), s: 1.15 });
    k.actor('du9', { at: 'mitte', dx: -250, yaw: [[0, -.7], [1.2, -.7], [1.5, .3], [2.4, .3], [2.7, 0]], emo: [[0, 'curious'], [g, 'think'], [b - .2, 'determined'], [f + .1, 'proud']], arms: [[0, { L: [.35, .1, 'fist'], R: [.35, .1, 'fist'] }], [g + .2, 'balance']], legs: [[0, 'stand'], [b + .1, 'oneleg'], [f, 'high']], lean: [[0, 0], [g, 0], [g + .3, -6], [g + .8, 6], [b - .2, -5], [f, 0]], look: [[0, -.6, .2], [1.2, -.6, .2], [1.5, .7, 0], [2.7, 0, 0]] });
    k.fg();
    k.prop('flamingo', { at: [170, 1210, 800], seed: 1, leg: 1, nod: k.wkf([[.5, 0], [.8, .5], [1.1, 0]]) }); k.prop('flamingo', { at: [1790, 1220, 830], seed: 4, leg: 1, flip: true, color: '#ff8fae' });
    k.sfx('hop', b, .5); k.sfx('squeak', g + .4, .3);
  });
  // 5 Alles steht (Totale)
  S(3, 'zoo_a', k => {
    k.freeze(true); k.mood('pause'); k.cam([[0, 960, 600, 1.05], [k.d, 960, 610, 1.16]]);
    flamingos(k); k.prop('pigeon', { at: [1330, 330, 330], fly: 1, seed: 1 }); k.prop('pigeon', { at: [1500, 260, 260], fly: 1, seed: 2 });
    k.actor('eismann', { at: 'mann', dx: -190, back: true, arms: { R: ice, L: [.2, .9, 'relax'] }, hold: { R: { p: 'zoo_eis', s: 1.15, y: -46 } } }); k.prop('zoo_kugel', { at: 'mann', dx: 30, dy: -330, s: 1.15 });
    k.actor('du9', { at: 'mitte>links@.35', s: 1.08, legs: 'high', arms: 'balance', emo: [[0, 'proud'], [.5, 'star']], yaw: [[0, -.3], [.5, .6]] });
  });
  // 6 Das Wasser
  S([3, 'Das'], 'zoo_b', { blur: 2 }, k => {
    k.freeze(true); k.cam([[0, 1300, 780, 1.75], [k.d, 1330, 760, 1.95]]);
    k.prop('zoo_krone', { at: [1330, 985, 560] }); k.prop('zoo_fisch', { at: [1360, 640, 560], rot: -34 }); k.sfx('drip', .1, .5); k.sfx('shiver', .3, .3);
  });
  // 7 Die Eiswaffel
  S([3, 'Die'], 'zoo_c', { blur: 4 }, k => {
    k.freeze(true); k.cam([[0, 1080, 560, 1.5], [k.d, 1090, 570, 1.66]]);
    const e = eismann(k, { at: [1440, 1130, 480], dx: 0, emo: 'shocked', yaw: -.4, look: [-1, .4], arms: { R: [.24, .9, 'open'], L: [.95, -.1, 'grip', 0, 'front'] }, hold: { L: { p: 'zoo_eis', s: 1.2, y: -52, rot: -22 } } });
    k.prop('zoo_kugel', { at: [e.handL[0] - 96, e.handL[1] + 30, 480], s: 1.25, rot: -24 }); for (const [x, y] of [[-60, -40], [-120, -26], [-84, 90]]) k.draw(c => shape(c, ell(e.handL[0] + x, e.handL[1] + y, 11, 13), '#fff0c4', { lw: 5, sh: false }));
    k.actor('du9', { at: [[0, [400, 1130, 480], 'lin'], [.75, [690, 1130, 480], 'lin']], legs: [[0, 'hop'], [.75, 'oneleg']], freq: 2.6, yaw: .7, arms: [[0, 'balance'], [1.1, 'hips']], emo: [[0, 'curious'], [1.05, 'star']], look: [.9, .3], lean: [[.75, 0], [1.1, 9]] }); k.hopSfx(0, .75, 2.6);
  });
  // 8 Neunundfuenfzig Flamingos
  S([3, 'Neunund'], 'zoo_a', k => {
    k.freeze(true); k.cam([[0, 520, 612, 2], [k.d, 1010, 612, 2]]); flamingos(k); k.sfx('whoosh2', 0, .3);
  });
  // 9 Aber der alte dreht den Kopf
  S(4, 'zoo_b', k => {
    k.freeze(true); const d = k.w('dreht'), e = k.w('Kopf') + .35; k.cam([[0, 930, 600, 1.25], [d, 930, 590, 1.4], [k.d, 945, 540, 1.75]]);
    teich(k, { fish: 1, g: { free: true, turn: [[d, 0], [d + .3, .35], [d + .5, .35], [e - .1, .8], [e + .15, 1, 'back']], lid: [[d - .4, .42], [d - .3, 1], [d - .1, .42]] } });
    k.sfx('creak', d, .7); k.mood('spannung');
  });
  // 10 Er guckt dich an
  S([4, 'Er'], 'zoo_b', { blur: 5 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.05], [k.d, 960, 520, 1.28]]);
    k.prop('zoo_fliege', { at: [430, 330, 1000] }); k.prop('zoo_guenther', { at: gFace(960, 470, 235), w: 6, free: true, turn: 1, ripple: 0, lid: [[0, .55], [.5, .55], [.62, 1], [.76, .38]], brow: [[.7, 0], [.95, .6]] }); k.sfx('suspense_hit', .05, .7);
  });
  // 11 und hebt ein Bein
  S([4, 'Und'], 'zoo_b', k => {
    k.freeze(true); const h = k.w('hebt') - .1; k.cam([[0, 945, 800, 2], [h + .8, 945, 760, 2], [k.d, 945, 640, 1.45]]);
    teich(k, { fish: 1, g: { free: true, turn: 1, leg: [[h, 0], [h + .3, .12], [h + .95, 1, 'io']], lid: .4 } });
    for (let i = 0; i < 3; i++) if (k.t > h + .7 + i * .22) k.draw(c => { const u = k.t - h - .7 - i * .22; if (u < .4) drop(c, 915, 845 + u * u * 500, .8); }, true);
    k.sfx('slide_up', h, .5); k.sfx('drip', h + .9, .7); k.sfx('drip', h + 1.15, .5);
  });
  // 12 Schreck: Fuss runter
  S(5, 'zoo_c', k => {
    k.freeze(true); const a = k.w('ab') - .05; k.cam([[0, 800, 600, 1.45], [a, 800, 610, 1.5], [a + .12, 850, 640, 1.6], [k.d, 865, 640, 1.64]]); k.shake(a, .35, 16);
    eismann(k, { emo: 'surprised', yaw: -.3, dx: 95, hold: { L: { p: 'zoo_eis', s: 1.15, y: -52, sl: 0 } } }); k.prop('zoo_kugel', { at: 'halbrechts', dx: -152, dy: -318, s: 1.15 });
    k.actor('du9', { at: 'mitte', dx: -160, dy: [[0, 0], [.25, 0], [.42, -46, 'out'], [.6, 0, 'in'], [a - .3, 0], [a - .14, -34, 'out'], [a, 0, 'in']], legs: [[0, 'high'], [a - .12, 'stand']], arms: [[0, 'balance'], [.3, 'up'], [a, { L: [.7, .3, 'open'], R: [.7, .3, 'open'] }]], emo: [[0, 'proud'], [.2, 'shocked'], [a + .5, 'scared']], squash: [[a - .02, 0], [a + .06, .12], [a + .25, 0]], look: [0, .1] });
    k.fg(); k.fx('dust', { x: 800, y: 905, t0: a, s: 1.1, free: true }); k.sfx('gasp', .2); k.sfx('thud', a);
  });
  // 13 Beide Fuesse
  S([5, 'Beide'], 'zoo_d', { blur: 7 }, k => {
    k.freeze(true); const b = k.w('Beide'), f = k.w('Füße'); k.cam([[0, 960, 700, 1.05], [k.d, 960, 700, 1.18]]);
    k.actor('du9', { at: [960, 860, 1450], legs: 'stand', arms: 'behind', squash: [[b, 0], [b + .1, .04], [b + .25, 0], [f, 0], [f + .1, .04], [f + .25, 0]] });
    k.text('1', { at: [520, 760], size: 230, t0: b, color: '#ffd23e', rot: -8 }); k.text('2', { at: [1400, 760], size: 230, t0: f, color: '#ffd23e', rot: 8 }); k.sfx('tock', b); k.sfx('tock', f);
  });
  // 14 Und alles steht immer noch
  S([5, 'Und'], 'zoo_a', k => {
    k.freeze(true); k.cam([[0, 860, 640, 1.35], [k.d, 900, 600, 1.12]]); flamingos(k, { g: false }); k.prop('zoo_guenther', { at: 'guenther', s: 1.55, w: 10, leg: 1, turn: 1, ripple: 0, free: true });
    k.prop('pigeon', { at: [1330, 330, 330], fly: 1, seed: 1 }); k.prop('pigeon', { at: [1500, 260, 260], fly: 1, seed: 2 });
    k.actor('eismann', { at: 'mann', dx: -190, back: true, arms: { R: ice, L: [.2, .9, 'relax'] }, hold: { R: { p: 'zoo_eis', s: 1.15, y: -46 } } }); k.prop('zoo_kugel', { at: 'mann', dx: 30, dy: -330, s: 1.15 });
    const a = k.actor('du9', { at: 'mitte>links@.35', s: 1.08, legs: 'stand', arms: 'shrug', emo: 'confused', yaw: [[0, -.7], [.5, -.7], [.75, .7]], look: [[0, -.8, -.2], [.5, -.8, -.2], [.75, .8, -.2]] }); k.fx('mark', { at: [a.head[0] + 10, a.top - 92], ch: '?', t0: .15, size: 110, free: true }); k.sfx('pop', .15, .6);
  });
  // 15 Moment, das kennst du
  S(6, 'zoo_c', { blur: 6 }, k => {
    k.freeze(true); const m = .15, w2 = k.w('kennst') - .1, p = k.w('Pause') - .1; k.cam([[0, 960, 540, 1.02], [k.d, 960, 540, 1.1]]);
    k.actor('du9', { at: headAt(k, 'du9', 560, 560, 235), emo: [[0, 'confused'], [m, 'surprised'], [w2 - .3, 'think'], [p, 'shocked']], arms: [[0, 'down'], [m, { L: [.24, .95, 'relax'], R: [.92, -.12, 'open'] }], [w2 - .3, 'think'], [p, { L: [.92, -.3, 'open'], R: [.92, -.3, 'open'] }]], yaw: [[0, 0], [w2, .4]], look: [[0, 0, 0], [w2, .8, -.6]], tilt: [[w2 - .3, 0], [w2, 6], [p, 6], [p + .2, -3]] });
    k.bubble('', { at: [1420, 400], to: [800, 640], think: 1, w: 640, h: 440, t0: w2, draw: c => { const keep = k.R.Look.freeze; k.R.Look.freeze = 0; const pz = k.t >= p; c.save(); c.beginPath(); c.roundRect(-306, -206, 612, 412, 40); c.clip(); c.fillStyle = pz ? '#cfeaf6' : '#dff0d8'; c.fillRect(-376, -226, 752, 452); if (!pz) { c.fillStyle = '#8f93a8'; c.fillRect(-376, 90, 752, 140); line(c, [[-376, 90], [376, 90]], 8); c.save(); c.translate(-120 - EASE.out(cl((w2 + .55 - k.t) / .55)) * 500, 168); c.scale(.6, .6); P.draw(c, 'car', { color: '#e8453c' }, 0); c.restore(); c.save(); c.translate(200, 168); c.scale(.42, .42); k.R.drawChar(c, k.E.cast.du6, { emo: 'shocked', arms: 'up', legs: 'stand', noidle: 1, yaw: -.5 }, 0); c.restore(); } else { for (const x of [-70, 70]) shape(c, rr(x - 42, -130, 84, 260, 18), '#3f7fd1', { shW: 24 }); } c.restore(); k.R.Look.freeze = keep; } });
    k.sfx('ding', m, .5); k.sfx('bubbles', w2, .4); k.sfx('horn', w2 + .15, .25); k.sfx('skid', w2 + .35, .3); k.sfx('suspense_hit', p, .5);
  });
  // 16 Ueber die Schulter: da steht er
  S([6, 'Nur'], 'zoo_b', k => {
    k.freeze(true); k.cam([[0, 960, 590, 1.1], [k.d, 940, 580, 1.3]]);
    teich(k, { fish: 0, g: { free: true, turn: 1, leg: 1, dx: 230, s: 1.65, lid: .4 } });
    k.actor('du9', { ...hk, at: [420, 1560, 900], back: true, arms: 'down', legs: 'stand', tilt: [[0, 0], [k.w('diesmal'), 0], [k.w('diesmal') + .3, 5]] }); k.sfx('heart', .3, .6); k.sfx('heart', 1.1, .6);
  });
  // 17-19 Duell
  S(7, 'zoo_b', { blur: 6 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.02], [k.d, 960, 545, 1.16]]);
    k.prop('zoo_guenther', { at: gFace(960, 540, 400), w: 5, free: true, turn: 1, ripple: 0, lid: [[0, .4], [.7, .4], [1.2, .55]], angry: [[.6, 0], [1.1, .6]] }); bars(k); k.sfx('whoosh2', 0, .4); k.sfx('bell', .1, .35);
  });
  S([7, 'Du'], 'zoo_c', { blur: 8 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.02], [k.d, 960, 545, 1.14]]);
    k.actor('du9', { at: headAt(k, 'du9', 960, 520, 520), emo: [[0, 'determined']], arms: 'down', shadow: false, noblink: true, front: (c, i) => { const u = (k.t * .8) % 1.4; drop(c, i.head[0] + 104, i.head[1] - 40 + u * 60, .8); } }); bars(k); k.sfx('whoosh2', 0, .4); k.sfx('heart', .3, .7);
  });
  S([7, 'Dann'], 'zoo_b', { blur: 6 }, k => {
    k.freeze(true); k.cam([960, 540, 1.1]);
    k.prop('zoo_guenther', { at: gFace(960, 560, 560), w: 4.5, free: true, turn: 1, ripple: 0, lid: [[0, .5], [.2, .5], [.45, .68]], angry: .6 }); bars(k); k.sfx('creak', .1, .4);
  });
  // 20 Er stellt das Bein ab -> weiter
  S([7, 'ganz'], 'zoo_b', k => {
    const w0 = k.w('Wasser') + .12; k.freeze([[-9, w0]]); k.cam([[0, 945, 810, 2.05], [w0, 945, 810, 2.2], [w0 + .5, 940, 640, 1.35], [k.d, 940, 640, 1.38]]);
    const f = k.kf([[0, 0], [w0, 0], [w0 + .45, 1, 'in']]);
    k.prop('flamingo', { at: 'hinten', dx: -190, s: 1.2, seed: 5, leg: 1 }); k.prop('flamingo', { at: 'hinten', dx: 60, dy: 16, s: 1.25, seed: 2, color: '#ff8fae', leg: 1, flip: true });
    if (k.t < w0 + .45) { k.prop('zoo_krone', { at: [1370, 975, 300], s: k.kf([[w0, 1], [w0 + .3, .1]]) }); k.prop('zoo_fisch', { at: [1390 + f * 60, 700 + f * 260, 330], rot: -34 + f * 110 }); }
    k.prop('zoo_ring', { at: [1450, 975, 400], u: k.p01(w0 + .45, w0 + 1, 'lin') });
    k.prop('zoo_guenther', { at: 'guenther', dx: 60, dy: 34, s: 1.5, free: true, turn: [[0, 1], [w0 + .3, 1], [w0 + .7, 0]], leg: [[0, 1], [.35, 1], [w0, 0, 'lin']], chew: k.t > w0 + .65 ? 1 : 0, lid: .42 });
    k.prop('zoo_ring', { at: [915, 906, 460], u: k.p01(w0, w0 + .7, 'out') });
    k.prop('flamingo', { at: 'teichrechts', dx: 90, dy: -40, s: 1.25, seed: 8, leg: 1, flip: true, color: '#ff8fae' });
    const b = k.kf([[0, 128], [w0, 128], [w0 + .2, 0]]); if (b > 1) bars(k, b);
    k.sfx('slide_down', .3, .4); k.sfx('plopp', w0); k.sfx('splash', w0 + .45, .5); k.mood('neugierig');
  });
  // 21 Eis faellt
  S(8, 'zoo_c', { blur: 3 }, k => {
    const f = k.w('fällt') + .1, z = k.w('runter') + .08; const M = .72, X = x => 1230 + (x - 1010) * M, Y = y => 905 + (y - 1010) * M; k.cam([[0, X(960), Y(500), 1.35 / M], [f + .1, X(960), Y(520), 1.4 / M], [z, X(930), 622, 1.66], [k.d, X(930), 620, 1.71]]); // hinter dem Gelaender wie in Shot 4 k.shake(z, .25, 12);
    const e = k.actor('eismann', { at: [X(1010), Y(1010), 450 * M], emo: [[0, 'shocked'], [f, 'scared'], [z + .05, 'sad']], yaw: [[0, -.3], [z, -.2]], look: [[0, -.6, -.4], [f, -.6, 0], [z, -.4, 1]], arms: { R: [.5, .5, 'relax'], L: [k.kf([[0, .7], [f, .85], [z + .2, .72]]), k.kf([[0, -.1], [.2, -.25], [.4, -.05], [f, .12], [z + .2, .3]]), 'grip', 0, 'front'] }, hold: { L: { p: 'zoo_eis', s: 1.2, y: -52, rot: k.kf([[0, -10], [f, -30], [z, -8]]) } }, tilt: [[z, 0], [z + .3, -8]] });
    if (k.t < z) k.prop('zoo_kugel', { at: [X(620), Y(1010), 450 * M], dx: [[0, 60 * M], [f, 0], [z, -20 * M]], dy: [[0, -470 * M], [.18, -560 * M, 'out'], [.36, -470 * M, 'in'], [f - .08, -540 * M, 'out'], [z, -20 * M, 'in']], rot: [[0, 0], [z, 260]], s: 1.25 });
    k.prop('zoo_klecks', { at: [X(600), Y(1004), 450 * M], u: [[z, 0], [z + .12, 1.25, 'out'], [z + .25, 1]] }); k.fg(); k.fx('burst', { x: X(600), y: Y(990), t0: z, n: 14, shape: 'drop', colors: ['#fff0c4'], v: 420, up: 1 });
    k.sfx('boing', 0, .3); k.sfx('boing', .36, .3); k.sfx('splat', z); k.sfx('aww', z + .1, .4);
  });
  // 22 Pinnwand
  S(9, 'zoo_d', { vig: .5 }, k => {
    const g = k.w('gelöst'), a = k.w('Auto'), t = k.w('Topf'), al = k.w('alles'), f = k.w('Flamingo'); k.mood('schleich');
    k.cam([[0, 960, 540, 1.04], [a - .2, 900, 540, 1.1], [f, 900, 540, 1.14], [f + .3, 980, 500, 1.2], [k.d, 1000, 500, 1.24]]);
    k.draw(c => {
      c.fillStyle = '#4a2a3e'; c.fillRect(-200, -200, 2400, 1500); shape(c, rr(60, 40, 1800, 1000, 24), '#8a5530', { shW: 40 }); shape(c, rr(100, 80, 1720, 920, 12), '#d6a265', { shW: 30 }); for (let i = 0; i < 260; i++) { c.beginPath(); c.arc(110 + rnd(i) * 1700, 90 + rnd(i + 500) * 900, 3 + rnd(i + 40) * 5, 0, 7); c.fillStyle = i % 2 ? 'rgba(140,85,40,.35)' : 'rgba(255,225,170,.35)'; c.fill(); }
      const pop = q => { const u = cl((k.t - q) / .16); return u <= 0 ? 0 : 1 + (1 - u) * .7; }, gl = c.createRadialGradient(880, 420, 80, 880, 480, 1150); gl.addColorStop(0, 'rgba(255,236,170,.2)'); gl.addColorStop(1, 'rgba(50,15,70,.42)');
      if (pop(g)) { c.save(); c.translate(760, 168); c.rotate(-.03); c.scale(pop(g), pop(g)); shape(c, rr(-330, -60, 660, 120, 6), '#fffaf0', { shW: 14 }); c.font = '92px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e2263c'; c.fillText('FALL GELÖST', 0, 6); for (const d of [-1, 1]) shape(c, ell(d * 304, -40, 13), '#3f7fd1', { lw: 6, shW: 6 }); c.restore(); }
      for (const [x, y, r] of [[1190, 880, 5], [250, 570, -4], [1195, 236, -7]]) { c.save(); c.translate(x, y); c.rotate(r * Math.PI / 180); shape(c, rr(-80, -62, 160, 124, 4), '#ffe36e', { lw: 7, shW: 10 }); for (let i = 0; i < 3; i++) line(c, [[-54, -26 + i * 26], [i === 2 ? 10 : 52, -26 + i * 26]], 6, 'rgba(42,20,104,.5)'); c.restore(); }
      const fl = pop(.35), fp = [880, 560];
      if (fl) foto(c, ...fp, 3, 1.25 * fl, q => { q.save(); q.translate(-46, 236); q.scale(.78, .78); P.draw(q, 'zoo_guenther', { turn: 1, lid: .42, still: 1, ripple: 0, leg: 1 }, 0); q.restore(); }, { bg: '#8fd0c0', label: 'TÄTER' });
      if (pop(a)) foto(c, 400, 370, -6, pop(a), q => { q.fillStyle = '#8f93a8'; q.fillRect(-130, 40, 260, 80); q.save(); q.translate(0, 74); q.scale(.38, .38); P.draw(q, 'car', { color: '#e8453c' }, 0); q.restore(); }, { label: 'AUTO', pinC: '#ffd23e' });
      if (pop(t)) foto(c, 440, 770, 5, pop(t), q => { q.fillStyle = '#e9b45f'; q.fillRect(-130, 60, 260, 60); q.save(); q.translate(0, 74); P.draw(q, 'pot', { noodles: 1 }, 0); q.restore(); }, { bg: '#ffe6b8', label: 'TOPF', pinC: '#ffd23e' });
      const fad = (p, q, u) => { if (u <= 0) return; const e = [mix(p[0], q[0], u), mix(p[1], q[1], u)]; line(c, [p, [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + 26 * (1 - u) + 8], e], 15); line(c, [p, [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + 26 * (1 - u) + 8], e], 8, '#e2263c'); };
      const tip = [888, 397]; fad([386, 239], tip, k.p01(a + .15, a + .45)); fad([452, 640], tip, k.p01(t + .15, t + .45));
      const ku = k.p01(f - .05, f + .4, 'lin'); if (ku > 0) { c.beginPath(); c.ellipse(884, 500, 212, 158, -.1, -2, -2 + ku * 6.6); c.lineCap = 'round'; c.strokeStyle = '#e2263c'; c.lineWidth = 17; c.stroke(); }
      c.fillStyle = gl; c.fillRect(-200, -200, 2400, 1500);
    });
    k.actor('du9', { at: headAt(k, 'du9', 1520, 560, 235), sp: { hat: 'flat', hatC: '#b98a4a', hatB: '#8a5f2c' }, shadow: false, yaw: [[0, -.2], [a - .1, -.2], [a, -.6], [f, -.6], [f + .3, -.1]], emo: [[0, 'smug'], [a - .1, 'determined'], [f + .25, 'smug']], look: [[0, 0, 0], [a - .1, -1, -.2], [t, -1, .4], [al, -.8, 0], [f + .3, 0, 0]], arms: { R: [.24, .95, 'relax'], L: [k.kf([[0, .62], [a, .82], [t, .8], [f + .1, .8], [f + .4, -.18, 'back']]), k.kf([[0, .05], [a, -.22], [t, .22], [f + .1, .1], [f + .4, -.62]]), 'grip', 0, 'front'] }, hold: { L: { p: 'zoo_lupe', s: 1.1, y: -30, rot: k.kf([[f + .1, -24], [f + .4, 0]]), eye: k.t > f + .32 ? 1 : 0 } } });
    k.sfx('click', 0, .5); k.sfx('shutter', .35, .5); k.sfx('punch', g, .5); k.sfx('ding', g + .1, .4); k.sfx('paper', a); k.sfx('zip', a + .15, .5); k.sfx('paper', t); k.sfx('zip', t + .15, .5); k.sfx('streng', f, .4); k.sfx('tada', f + .3, .4);
  });
  // 23 Der Waerter
  const paar = (k, du, wa) => { flamingos(k, { g: { chew: 1, turn: 0, s: 2.05, dy: 12 } }); k.actor('waerter', { at: 'rechts', dx: 110, yaw: -.55, arms: { L: [.34, .1, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }, hold: { L: { p: 'zoo_besen', y: 60, s: .95 } }, ...wa }); k.actor('du9', { at: 'mitte', dx: -70, yaw: .55, ...du }); };
  S(10, 'zoo_a', k => {
    const p = k.w('dem') - .1; k.mood('froehlich'); k.cam([[0, 1210, 650, 1.42], [k.d, 1220, 650, 1.52]]);
    paar(k, { emo: [[0, 'smile'], [p, 'curious']], arms: [[0, 'wave'], [p, { L: [.24, .95, 'relax'], R: [.92, -.38, 'point'] }]], yaw: [[0, .7], [p + .1, .4]], look: [[0, .9, -.6], [p + .1, .8, -.5]], dy: [[0, 0], [.14, -26, 'out'], [.28, 0, 'in']] }, { emo: [[0, 'neutral'], [p + .4, 'curious']], yaw: [[0, -.6], [p + .3, -.6], [p + .6, -.3]], look: [[0, -.6, .6], [p + .3, -.6, .6], [p + .6, -.9, -.3]], lean: [[0, 3], [.4, -3], [.8, 3], [1.2, -2]] });
    k.sfx('swish', .3, .4); k.sfx('swish', .8, .4);
  });
  S(11, 'zoo_d', { blur: 6 }, k => {
    k.cam([[0, 960, 540, 1.03], [k.d, 960, 540, 1.1]]);
    k.actor('waerter', { at: headAt(k, 'waerter', 960, 560, 225), yaw: [[0, -.2], [.6, -.1]], emo: [[0, 'surprised'], [k.w('Günther') + .1, 'smile']], arms: { L: [.5, .34, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }, hold: { L: { p: 'zoo_besen', y: 40, s: 1 } }, look: [-.4, .3], tilt: [[0, 0], [.4, 5], [.9, -2]] });
  });
  S([11, 'Der', 2], 'zoo_b', k => {
    const l = .75; k.cam([[0, 930, 620, 1.3], [k.d, 940, 590, 1.55]]); teich(k, { fly: false, g: { chew: 1, turn: .9, lid: [[0, .42], [.9, .42], [1, 1], [1.12, .42]] } });
    const u = k.kf([[0, 0], [l, 1, 'lin']]); k.prop('zoo_fliege', { at: [mix(640, 1004, u) + Math.sin(k.t * 14) * 40 * (1 - u), mix(300, 304, u) + Math.sin(k.t * 19) * 50 * (1 - u), 400], s: 1, sit: u === 1 }); k.sfx('munch', .1, .5); k.sfx('drip', .7, .6);
  });
  // Polaroids: seit 1981 dieselbe Pose
  S([11, 'neunzehn'], 'zoo_d', { blur: 9 }, k => {
    k.cam([[0, 960, 540, 1.02], [k.d, 960, 540, 1.1]]);
    const J = [[.02, '1981', 400, 540, -7, '#e8c98a', '#c98a4a', 0], [.5, '1999', 960, 600, 3, '#a9d0e8', '#7fae6a', 1], [.98, 'HEUTE', 1520, 540, 8, '#8fd8f2', '#5cc08a', 2]];
    k.draw(c => J.forEach(([q, l, x, y, r, sky, gr, i]) => { const u = cl((k.t - q) / .2); if (u <= 0) return; foto(c, x, y - (1 - EASE.out(u)) * 700, r + (1 - u) * 20, 1.8, p => { p.fillStyle = col(gr); p.fillRect(-130, 20, 260, 80); p.fillStyle = col('#5fc0cf'); p.fillRect(-130, 66, 260, 40);
      if (i === 0) { p.save(); p.translate(74, 60); p.scale(.24, .24); k.R.drawChar(p, { ...k.E.cast.waerter, hair: 'curly', hairC: '#6b3b22', stacheC: '#6b3b22', stubble: 0, bags: 0, wrinkles: 0, belly: 0 }, { emo: 'joy', arms: 'wave', noidle: 1 }, 0); p.restore(); } if (i === 1) { p.save(); p.translate(74, 60); p.scale(.24, .24); k.R.drawChar(p, { ...k.E.cast.waerter, hairC: '#6b5a4a', stacheC: '#6b5a4a' }, { emo: 'smile', arms: 'wave', noidle: 1 }, 0); p.restore(); } if (i === 2) { p.save(); p.translate(74, 60); p.scale(.24, .24); k.R.drawChar(p, k.E.cast.waerter, { emo: 'tired', arms: 'wave', noidle: 1 }, 0); p.restore(); }
      p.save(); p.translate(-48, 84); p.scale(.44, .44); P.draw(p, 'zoo_guenther', { turn: 1, still: 1, ripple: 0 }, 0); p.restore(); if (i === 0) { p.fillStyle = 'rgba(190,120,40,.28)'; p.fillRect(-130, -120, 260, 214); } }, { bg: sky, label: l, pin: false }); }));
    for (const j of J) k.sfx('shutter', j[0], .7);
  });
  S(12, 'zoo_a', { blur: 5 }, k => {
    k.cam([[0, 960, 540, 1.05], [k.d, 960, 535, 1.16]]); const s = k.w('nichts');
    k.actor('du9', { at: headAt(k, 'du9', 960, 550, 245), yaw: .3, emo: [[0, 'deadpan'], [s - .1, 'think']], arms: [[0, 'down'], [s - .5, 'crossed']], look: [[0, .7, -.4], [s, .7, -.3]], tilt: [[0, 0], [s - .1, 0], [s + .15, 7]], lean: [[0, 0], [s, 4]] });
  });
  // Er hat's nicht eilig: Guenther kaut im Hintergrund
  S(13, 'zoo_b', { blur: 2 }, k => {
    const e = k.we('eilig') - .05; k.cam([[0, 960, 540, 1.06], [e - .1, 960, 540, 1.1], [e + .45, 1300, 480, 1.75], [k.d, 1300, 480, 1.8]]);
    k.prop('zoo_guenther', { at: [1230, 1190, 880], chew: 1, turn: 1, lid: [[0, .45], [e + .5, .45], [e + .64, 1], [e + .85, 1], [e + 1, .45]], w: 7 });
    k.prop('zoo_fliege', { at: [1340, 292, 700], sit: 1 });
    k.actor('waerter', { at: headAt(k, 'waerter', 560, 520, 215), yaw: .15, emo: [[0, 'neutral'], [k.w('nicht'), 'deadpan']], arms: [[0, 'down'], [.35, { L: [.66, .28, 'palm'], R: [.3, .9, 'relax'] }]], look: [[0, 0, 0], [e, 0, 0], [e + .3, .8, 0]] });
    k.sfx('munch', .1, .4); k.sfx('munch', e + .2, .6); k.sfx('tick', e + .9, .3);
  });
};
