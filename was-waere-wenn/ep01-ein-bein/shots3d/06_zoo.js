// Kapitel 6, Version 2 – Zoo: neunundfuenfzig Flamingos und Guenther
// Echte Kamera (sets/fahrten/zoo.py), Figuren in der Welt. DU links am Gelaender, Eismann rechts daneben, Guenther ganz hinten rechts im Teich.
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
    if (o.hinten) { if (T < .8) { low(); beak(); } hd(); for (const q of [[[-20, -24], [-14, -36], [-2, -30]], [[4, -30], [14, -38], [22, -24]]]) line(c, q, w * .5, shade(k, -.3)); for (const [x, tw] of [[-15, -.5], [1, 0], [17, .5]]) { c.save(); c.translate(x, -32); c.rotate(tw); shape(c, smooth([[-9, 8], [-8, -8], [0, -20], [8, -8], [9, 8], [0, 12]]), '#ffffff', { lw: w * .5, shW: 6 }); c.restore(); } c.restore(); return; } // von hinten: kein Gesicht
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
  P.reg('zoo_besen', (c, o) => { const ob = o.oben || -230; line(c, [[0, ob], [0, 210]], 25); line(c, [[0, ob], [0, 210]], 11, '#c98f52'); shape(c, poly([[-34, 206], [34, 206], [66, 300], [-66, 300]]), '#e8c35a', { lw: 8, shW: 16 }); for (const x of [-30, 0, 30]) line(c, [[x * .7, 222], [x * 1.4, 288]], 5, '#b98a2c'); });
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

  // ================= Version 2: Welt =================
  const F3 = require('../../engine/fahrt'), WZ = -.3, D = [-.6, -.28], E0 = [1.2, -.45], G = [2.9, 10.2], FISCH = [-.3, 6.0], WAF = [.45, -.05, .95];
  // 59 Flamingos im Teich, gezaehlt. Frei bleiben: Kameraflug, Sichtlinie DU-Guenther, Fisch, Kameras am Wasser.
  const SCHWARM = (() => {
    const L = [], zug = (p, q, x, y) => { const a = q[0] - p[0], b = q[1] - p[1], u = cl(((x - p[0]) * a + (y - p[1]) * b) / (a * a + b * b)); return Math.hypot(x - p[0] - a * u, y - p[1] - b * u); };
    const FREI = [[-2.3, 3.1, -1.0, 4.1, .62], [-1.0, 4.1, .45, 5.3, .62], [.45, 5.3, 1.15, 6.75, .62], [1.15, 6.75, 1.6, 8.1, .62], [-.3, 6, .2, 8.6, .55], [-.3, 6, 1.4, 7.3, .45], [1.6, 8.1, 2.9, 10.2, .8], [-.7, -3.9, 2.9, 10.2, .5], [-.62, -3.1, 2.9, 10.2, .5], [-.8, -.3, 2.9, 10.2, .5], [-2.2, 4.9, -.3, 6, .6], [-.4, 4, -.3, 6, .8], [.7, 4.25, -.3, 6, .7], [1.7, 5, 1, 3.5, .65], [1, 3.5, .25, 1.9, .7], [4.8, 12.5, -.6, -.28, .45], [1.7, 5, -.6, -.3, .5]];
    const fest = [[-.35, 4.25], [2.15, 3.95]]; for (const p of fest) L.push({ x: p[0], y: p[1] });
    for (let i = 0; L.length < 59 && i < 6000; i++) { const x = -7.2 + 14.4 * rnd(i * 2 + 5), y = 3.9 + 6.2 * rnd(i * 2 + 6); if (Math.pow(Math.abs(x) / 9.2, 2.7) + Math.pow(Math.abs(y - 6.9) / 5.3, 2.7) > .5) continue; if (Math.hypot(x - G[0], y - G[1]) < 1.35 || Math.hypot(x - FISCH[0], y - FISCH[1]) < 1.0) continue; if (FREI.some(f => zug(f.slice(0, 2), f.slice(2, 4), x, y) < f[4])) continue; if (L.some(q => Math.hypot(q.x - x, q.y - y) < .74)) continue; L.push({ x, y }); }
    return L.map((q, i) => ({ ...q, seed: i, flip: rnd(i + 77) < .45, s: 1.24 + rnd(i + 9) * .2, color: ['#ff7fa3', '#ff8fae', '#ff6f98', '#ff9a9a'][i % 4] })); })();
  if (SCHWARM.length !== 59) throw new Error('zoo: ' + SCHWARM.length + ' Flamingos statt 59');
  // Wasserring, Spiegelbild und Schatten unter einem Vogel (q = Bildpunkt des Fusses)
  const nass = (c, k, q, s, farbe, leg, seed, fl) => { const u = q.ppm / 400 * s, fr = k.frozen; c.save(); c.translate(q.x, q.y); c.scale(u * (fl ? -1 : 1), u);
    c.save(); c.scale(1, -1); c.globalAlpha = .2; const z = Math.sin(k.wt * 1.7 + seed) * 5; c.beginPath(); smooth([[-112 + z, -172], [-66, -222], [0, -232], [62, -204], [58, -152], [-10, -132], [-76, -144]])(c); c.fillStyle = col(farbe); c.fill(); c.lineCap = 'round'; c.strokeStyle = col(farbe); c.lineWidth = 34; c.beginPath(); c.moveTo(50, -205); c.bezierCurveTo(104, -232, 70, -300, 56 + z, -366); c.stroke(); c.lineWidth = 13; c.beginPath(); c.moveTo(4, -150); c.lineTo(8, 0); if (leg < .5) { c.moveTo(-14, -150); c.lineTo(-14, 0); } c.stroke(); c.restore();
    c.beginPath(); c.ellipse(4, 2, 62, 62 * q.fl, 0, 0, 7); c.fillStyle = col('rgba(10,70,96,.3)'); c.fill();
    for (const i of [0, 1]) { const v = (k.wt * .4 + seed * .37 + i / 2) % 1; c.beginPath(); c.ellipse(6, 1, 26 + 70 * v, (26 + 70 * v) * q.fl, 0, 0, 7); c.strokeStyle = col('rgba(234,252,255,' + (.75 * (1 - v)).toFixed(2) + ')'); c.lineWidth = 5; c.stroke(); } c.restore(); };
  const fuss = (k, x, y) => { const q = k.p3(x, y, WZ), K = k.q3.kam; q.fl = cl((K[2] - WZ) / Math.max(.3, q.z), .06, .8); return q; };
  // Schwarm in Tiefenlagen zeichnen: wenige Tafeln statt 59
  const schar = (k, o = {}) => {
    const L = SCHWARM.map(f => ({ ...f, q: fuss(k, f.x, f.y) })).filter(f => { const K = k.q3.kam, v = K[9] * (f.x - K[0]) + K[10] * (f.y - K[1]); return v > .45 && f.q.x > -f.q.ppm * .9 && f.q.x < 1920 + f.q.ppm * .9; }).sort((a, b) => b.q.z - a.q.z);
    const leg = f => { if (o.wave === undefined) return o.leg === undefined ? 1 : o.leg; const t0 = o.wave(f); return kf([[t0, 0], [t0 + .3, 1, 'out']], k.wt); };
    for (let i = 0; i < L.length;) { let j = i; while (j < L.length && L[i].q.z - L[j].q.z < Math.max(.35, L[i].q.z * .11)) j++; const T = L.slice(i, j), m = T[T.length >> 1], w = { welt: [m.x, m.y, WZ] }, p = F3.stand(k, w, k.wt, 1), strich = k.R.Look.strich;
      if (o.zwischen) while (o.zwischen.length && o.zwischen[0][0] > m.q.z) o.zwischen.shift()[1]();
      F3.setzen(k, p, c => { c.scale(1, 1 / p.ys); c.rotate(-p.nei); c.translate(-p.x, -p.y); for (const f of T) nass(c, k, f.q, f.s, f.color, leg(f), f.seed, f.flip);
        for (const f of T) { const u = f.q.ppm / 400 * f.s; k.R.Look.strich = F3.strich(u); c.save(); c.translate(f.q.x, f.q.y); c.scale(u * (f.flip ? -1 : 1), u); P.draw(c, 'flamingo', { seed: f.seed, color: f.color, leg: leg(f), still: k.frozen, nod: k.frozen || o.nod === 0 ? 0 : Math.max(0, Math.sin(k.wt * 1.3 + f.seed * 2) - .8) * 3 }, k.wt); c.restore(); } }, { weit: 99, schatten: 0, dick: .2 });
      k.R.Look.strich = strich; i = j; }
    if (o.zwischen) for (const z of o.zwischen) z[1]();
  };
  // Guenther: aelter, blasser, ein Stueck groesser als der Rest
  const gue = (k, o = {}) => { const q = fuss(k, ...G), leg = o.leg === undefined ? 0 : k.kf(typeof o.leg === 'number' ? [[0, o.leg]] : o.leg); k.draw(c => nass(c, k, q, 1.4, '#f2a9ae', leg, 3, o.flip)); return k.prop('zoo_guenther', { welt: [G[0], G[1], WZ], s: 1.4, free: true, ripple: 0, schatten: 0, still: 0, ...o, leg }); };
  const mitG = (k, g, s = {}) => { const z = fuss(k, ...G).z; schar(k, { ...s, zwischen: [[z, () => gue(k, g)]] }); };
  const ring = (k, x, y, t0, d = .7) => k.draw(c => { const u = cl((k.t - t0) / d); if (u <= 0 || u >= 1) return; const q = fuss(k, x, y); c.globalAlpha = 1 - u; for (const m of [1, .6]) { c.beginPath(); c.ellipse(q.x, q.y, .55 * q.ppm * u * m, .55 * q.ppm * u * m * q.fl, 0, 0, 7); c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.stroke(); } }, true);
  // Springender Fisch mit Wasserkrone; Tropfen haengen einzeln im Raum
  const TROPFEN = Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = .16 + .5 * rnd(i + 3), h = .1 + 1.15 * rnd(i + 40) * (1 - r * .75); return [FISCH[0] + Math.cos(a) * r, FISCH[1] + Math.sin(a) * r, WZ + h, .55 + rnd(i + 90) * .75]; });
  const fisch = (k, o = {}) => { const u = o.u === undefined ? 1 : o.u; if (u <= 0) return; const L = TROPFEN.map(p => ({ s: p[3], q: k.p3(p[0], p[1], WZ + (p[2] - WZ) * u) })).sort((a, b) => b.q.z - a.q.z), z0 = k.p3(...FISCH, 0).z, tr = f => k.draw(c => { for (const l of L) if (f(l)) drop(c, l.q.x, l.q.y, l.s * l.q.ppm / 420); });
    tr(l => l.q.z >= z0); k.prop('zoo_krone', { welt: [...FISCH, WZ], s: .95 * (.3 + .7 * u), schatten: 0 }); k.prop('zoo_fisch', { welt: [...FISCH, WZ], hoch: .82 * u, s: 1.5, rot: -34, schatten: 0, ...o.f }); tr(l => l.q.z < z0); };
  const vogel = k => { k.prop('pigeon', { welt: [-2.2, 8.5, 0], hoch: 3.0, fly: 1, seed: 1, s: 1.5, schatten: 0 }); k.prop('pigeon', { welt: [-1.1, 9.2, 0], hoch: 3.5, fly: 1, seed: 2, s: 1.5, schatten: 0 }); };
  // Besucher weiter rechts: Vater mit Kind, leben einfach weiter
  const leute = k => { k.actor('m2', { welt: [4.5, -.5], blick: 100, ruhig: true, arms: 'behind' }); k.actor('kind2', { welt: [3.75, -.32], blick: 80, ruhig: true, arms: 'pointN' }); };
  const WH = { R: { p: 'zoo_eis', s: 1.15, y: -52, top: 1 } }, EISARM = { R: [.2, .12, 'grip', 0, 'front', undefined, .7], L: [.24, .95, 'relax'] };
  const eis = (k, o) => k.actor('eismann', { welt: E0, blick: 75, ruhig: true, emo: 'smile', arms: EISARM, hold: WH, ...o });
  const eisLos = { arms: { R: [.62, .02, 'open', 0, 'front', undefined, .7], L: [.4, .55, 'open'] }, hold: null, emo: 'surprised' }; // die Waffel ist ihm aus der Hand gerutscht
  const waffel = (k, o = {}) => { k.prop('zoo_eis', { welt: WAF, top: 1, sl: -10, rot: 152, s: 1.15, dick: .05, breit: .14, ...o }); if (k.frozen) for (const [x, y, z, s] of [[-.16, .1, .72, 1], [.14, -.05, .66, .8], [-.05, .16, .56, .7], [.2, .12, .9, .7], [-.24, -.02, .92, .8], [.02, .02, .48, .6]]) { const q = k.p3(WAF[0] + x, WAF[1] + y, z); k.draw(c => shape(c, ell(q.x, q.y, 11 * s * q.ppm / 500, 13 * s * q.ppm / 500), '#fff0c4', { lw: 5, sh: false })); } };
  const du = (k, o) => k.actor('du9', { welt: D, blick: 90, ruhig: true, emo: 'neutral', arms: 'down', ...o });
  const GRIFF = { L: [.1, .42, 'fist', 0, 'front', undefined, .72], R: [.1, .42, 'fist', 0, 'front', undefined, .72] }; // Haende auf dem Gelaender
  const besen = { hold: { R: { p: 'zoo_besen', y: 48, s: .95, oben: -110 } } };
  const kehrt = k => Math.sin(k.t * 3.2);
  const waerter = (k, o) => k.actor('waerter', { ruhig: true, emo: 'neutral', arms: { R: [.16, .5, 'grip', 0, 'front', undefined, .6], L: [.24, .95, 'relax'] }, ...besen, ...o });

  // ================= Einstellungen =================
  // 1 Lange Fahrt am Pflanzkuebel vorbei: DU am Gelaender, dahinter der ganze Teich
  S(1, 'zoo_a', { fahrt: 'zoo_zoo1' }, k => {
    k.trans('iris', .5); k.mood('neugierig'); k.weg([0, .92, 'lin']); schar(k, { leg: 0, zwischen: [[fuss(k, ...G).z, () => gue(k, { chew: 1 })]] }); leute(k);
    eis(k, { look: [0, .2] }); du(k, { arms: GRIFF, kopf: [[0, 30], [1.0, 30], [1.8, -28, 'io']], emo: 'smile' });
    k.text('9 JAHRE ALT', { at: [960, 130], size: 92, t0: k.w('neun') - .1, t1: k.w('neun') + 1.7, color: '#ffd23e', rot: -2 }); k.sfx('pop', k.w('neun') - .1); k.sfx('honk', 1.6, .35);
  });
  // 2 Sechzig Stueck: Totale von oben, alle auf zwei Beinen
  S([1, 'Sechzig'], 'zoo_a', { fahrt: 'zoo_zoo2' }, k => { k.weg([0, .5, 'lin']); mitG(k, { chew: 1 }, { leg: 0 }); leute(k); eis(k); du(k, { arms: GRIFF }); });
  // 3 Neunundfuenfzig Beine gehen hoch: dicht ueber dem Wasser zwischen ihnen hindurch
  S([1, 'Neunund'], 'zoo_a', { fahrt: 'zoo_zoo9' }, k => {
    k.weg([0, .24, 'lin']); mitG(k, { chew: 1 }, { nod: 0, wave: f => .1 + (f.y - 3.9) * .19 + rnd(f.seed + 31) * .22 }); for (let i = 0; i < 6; i++) k.sfx('plopp', .12 + i * .16, .35); k.sfx('quack', 1.5, .25);
  });
  // 4 Nur der ganz hinten: Tele ueber die Schulter
  S([1, 'Nur'], 'zoo_a', { fahrt: 'zoo_zoo13' }, k => { k.weg([0, .7, 'lin']); mitG(k, { chew: 1 }); du(k, { arms: GRIFF, weich: 2.5, tilt: [[0, 0], [k.w('hinten') - .1, 0], [k.w('hinten') + .3, 6]] }); });
  // 5 ... der alte steht auf zweien: vom kauenden Kopf hinunter zu den Fuessen
  S([1, 'der', 2], 'zoo_a', { fahrt: 'zoo_zoo4' }, k => { const z = k.w('steht'); k.weg([[0, 0], [z - .12, .0], [z + .55, 1, 'io']]); k.schaerfe(3.4, 4); gue(k, { chew: 1, lid: .5 }); k.sfx('munch', .05, .5); k.sfx('drip', z + .5, .5); });
  // 6 Vom Wasser aus: DU will das auch wissen
  S(2, 'zoo_c', { fahrt: 'zoo_zoo5' }, k => {
    k.weg([.09, .47, 'lin']); k.schaerfe(6.5, 4); leute(k); eis(k); du(k, { arms: GRIFF, look: [[0, -.7, .1], [.9, -.7, .1], [1.0, .6, .1]], kopf: [[0, -24], [.9, -24], [1.5, 22, 'io']] }); schar(k);
  });
  // 7 "... in der Gruppe anfuehlt": den Weg entlang, der Mann mit dem Eis vorn. DU probiert Gleichgewicht
  S([2, 'Gruppe'], 'zoo_d', { fahrt: 'zoo_zoo6' }, k => {
    const a = k.w('anfühlt'); k.weg([0, .75, 'lin']); schar(k); du(k, { blick: [[0, 80], [a - .2, 80], [a + .3, 35, 'io']], look: [[0, 0, 0], [a, 0, 0], [a + .1, 0, .9]], pitch: [[0, 0], [a, 0], [a + .3, .6]], arms: [[0, 'down'], [a + .2, { L: [.8, .3, 'open'], R: [.8, .3, 'open'] }]], emo: 'neutral' }); eis(k, { blick: 100 }); k.sfx('squeak', a, .25);
  });
  // 8 Bein hoch: Welt steht
  S([2, 'Bein'], 'zoo_c', { fahrt: 'zoo_zoo5' }, k => {
    const f = .36, r = k.wkf([[0, 0], [.1, 0], [f, 1, 'in']]); k.freeze([[f, 99]], { from: [1010, 900] }); k.weg(.52); k.schaerfe(6, 4); leute(k);
    eis(k, k.wt < .12 ? {} : eisLos); if (k.wt >= .12) waffel(k, { welt: [mix(.95, WAF[0], r), mix(-.15, WAF[1], r), mix(1.05, WAF[2], r)], rot: mix(8, 152, r) });
    du(k, { blick: 78, legs: [[0, 'stand'], [.02, 'high']], arms: [[0, { L: [.8, .3, 'open'], R: [.8, .3, 'open'] }], [.05, 'balance']], emo: [[0, 'neutral'], [f + .15, 'smug']], look: [0, .1], noblink: true }); schar(k); k.sfx('hop', 0, .5);
  });
  // 9 Alles steht: Totale, sogar die Voegel
  S(3, 'zoo_a', { fahrt: 'zoo_zoo2' }, k => { k.freeze(true); k.mood('pause'); k.weg([.45, 1, 'lin']); vogel(k); mitG(k, {}, {}); fisch(k); leute(k); eis(k, eisLos); waffel(k); du(k, { legs: 'high', arms: 'balance' }); });
  // 10 Das Wasser: im Bogen um den Fisch, die Tropfen haengen im Raum
  S([3, 'Das'], 'zoo_a', { fahrt: 'zoo_zoo7' }, k => { k.freeze(true); k.weg([0, .95, 'lin']); schar(k, { zwischen: [[k.p3(...FISCH, 0).z, () => fisch(k)]] }); k.sfx('drip', .1, .5); k.sfx('shiver', .3, .3); });
  // 11 Die Eiswaffel von dem Mann: Kamera wandert um die Waffel; DU huepft dazu und beugt sich hin
  S([3, 'Die'], 'zoo_c', { fahrt: 'zoo_zoo8' }, k => {
    k.freeze(true); k.weg([0, .85, 'lin']); k.schaerfe(3, 5); eis(k, { ...eisLos, blick: 100, look: [-.3, .7] });
    du(k, { welt: [[0, -.95, -.3], [.9, -.12, -.32, 'lin']], blick: [[0, 25], [.9, 25]], legs: [[0, 'hop'], [.9, 'oneleg']], freq: 2.4, arms: 'balance', look: [[0, .6, .1], [1, .7, .3]], emo: [[0, 'neutral'], [1.1, 'curious']], lean: [[0, 0], [1.0, 0], [1.4, 9]] }); waffel(k); k.hopSfx(0, .85, 2.4);
  });
  // 12 Flug durch die neunundfuenfzig ... bis zu dem einen, der den Kopf dreht
  S([3, 'Neunund'], 'zoo_a', { fahrt: 'zoo_zoo9' }, k => {
    k.freeze(true); const d = k.w('dreht'), e = k.w('Kopf'); k.weg([[0, .12], [d - .35, .93, 'aus'], [k.d, 1, 'lin']]); mitG(k, { turn: [[d, 0], [d + .35, .3], [d + .6, .3], [e + .55, 1, 'io']], lid: [[0, .5], [d - .15, .5], [d - .05, 1], [d + .1, .42]] }); fisch(k); k.sfx('whoosh2', 0, .3); k.sfx('creak', d, .7); k.mood('spannung');
  });
  // 13 Er guckt dich an. Ueber die Schulter, Kamera steht. DU neigt den Kopf, er auch.
  S([4, 'Er'], 'zoo_a', { fahrt: 'zoo_zoo13' }, k => { k.freeze(true); k.weg(.75); mitG(k, { turn: 1, nod: [[.8, 0], [1.1, .5, 'io']] }); du(k, { legs: 'oneleg', arms: 'balance', weich: 2.5, tilt: [[0, 0], [.25, 0], [.6, 9, 'io']] }); k.sfx('suspense_hit', .05, .7); });
  // 14 Und hebt ein Bein: ueber Guenthers Schulter, ganz hinten steht DU genauso
  S([4, 'Und'], 'zoo_c', { fahrt: 'zoo_zoo10' }, k => {
    k.freeze(true); const h = k.w('hebt') - .1; k.weg([0, .8, 'lin']); leute(k); eis(k, eisLos); du(k, { legs: 'high', arms: 'balance' }); mitG(k, { hinten: 1, turn: 1, flip: true, leg: [[h, 0], [h + .3, .12], [h + .95, 1, 'io']] });
    k.sfx('slide_up', h, .5); k.sfx('drip', h + .9, .7); k.sfx('drip', h + 1.15, .5);
  });
  // 15 Vor Schreck: Fuss runter
  S(5, 'zoo_c', { fahrt: 'zoo_zoo5' }, k => {
    k.freeze(true); const a = k.w('ab') - .05; k.weg([.74, .92, 'lin']); k.shake(a, .3, 12); k.schaerfe(5, 5); leute(k); eis(k, eisLos); waffel(k);
    du(k, { blick: 74, legs: [[0, 'high'], [a - .2, 'stand']], arms: [[0, 'balance'], [a - .15, { L: [.55, .5, 'open'], R: [.55, .5, 'open'] }]], emo: [[0, 'smug'], [.25, 'shocked'], [a + .25, 'worried']], squash: [[a - .02, 0], [a + .06, .08], [a + .25, 0]], noblink: true }); k.sfx('gasp', .2); k.sfx('thud', a);
  });
  // 16 Beide Fuesse: Schuhe von ganz unten
  S([5, 'Beide'], 'zoo_d', { fahrt: 'zoo_zoo12' }, k => {
    k.freeze(true); const b = k.w('Beide'), f = k.w('Füße'); k.weg([0, .7, 'lin']); k.cam([960, 640, 1.12]); k.schaerfe(2.6, 9); schar(k);
    du(k, { blick: 20, arms: 'behind', squash: [[b, 0], [b + .1, .08], [b + .25, 0], [f, 0], [f + .1, .08], [f + .25, 0]] }); k.sfx('tock', b); k.sfx('tock', f);
  });
  // 17 Und alles steht immer noch: Totale, Kamera steht auch
  S([5, 'Und'], 'zoo_a', { fahrt: 'zoo_zoo2' }, k => { k.freeze(true); k.weg(.85); vogel(k); mitG(k, { leg: 1, turn: 1 }); fisch(k); leute(k); eis(k, eisLos); waffel(k); du(k, { blick: [[0, 90], [.35, 90], [.9, 20, 'io']], arms: [[0, 'down'], [.45, 'shrug']] }); });
  // 18 Moment. Nah, nur die Augen wandern
  S(6, 'zoo_c', { fahrt: 'zoo_zoo5' }, k => { k.freeze(true); k.weg(1); k.schaerfe(2.6, 8); du(k, { blick: 62, kopf: 18, emo: [[0, 'neutral'], [.5, 'think']], look: [[0, 0, 0], [.35, 0, 0], [.42, -.8, .1], [.8, -.8, .1], [.87, .7, -.3]], noblink: true }); k.sfx('ding', .15, .5); });
  // 19 Das kennst du. Das ist die Pause.
  S([6, 'Das'], 'zoo_d', { fahrt: 'zoo_zoo6' }, k => {
    k.freeze(true); const p = k.w('Pause') - .1; k.weg([.3, 1, 'lin']); schar(k); du(k, { blick: 10, arms: [[0, 'down'], [.2, 'think'], [p + .15, 'down']], emo: [[0, 'think'], [p, 'neutral']], look: [[0, .5, -.6], [p, .5, -.6], [p + .1, 0, 0]] }); eis(k, eisLos); waffel(k); const h = k.p3(D[0], D[1], 1.15);
    k.bubble('', { at: [345, 265], to: [h.x + 20, h.y - 60], think: 1, w: 520, h: 370, t0: .12, draw: c => { const keep = k.R.Look.freeze; k.R.Look.freeze = 0; const pz = k.t >= p; c.save(); c.beginPath(); c.roundRect(-246, -170, 492, 340, 36); c.clip(); c.fillStyle = pz ? '#cfeaf6' : '#dff0d8'; c.fillRect(-280, -190, 560, 380); if (!pz) { c.fillStyle = '#8f93a8'; c.fillRect(-280, 80, 560, 120); line(c, [[-280, 80], [280, 80]], 8); c.save(); c.translate(-110 - EASE.out(cl((.7 - k.t) / .5)) * 460, 146); c.scale(.52, .52); P.draw(c, 'car', { color: '#e8453c' }, 0); c.restore(); c.save(); c.translate(160, 146); c.scale(.36, .36); k.R.drawChar(c, k.E.cast.du6, { emo: 'surprised', arms: 'balance', legs: 'oneleg', noidle: 1, yaw: -.5 }, 0); c.restore(); } else for (const x of [-62, 62]) shape(c, rr(x - 37, -112, 74, 224, 16), '#3f7fd1', { shW: 22 }); c.restore(); k.R.Look.freeze = keep; } });
    k.sfx('bubbles', .1, .4); k.sfx('horn', .25, .25); k.sfx('skid', .45, .3); k.sfx('suspense_hit', p, .5);
  });
  // 20 Nur siehst du diesmal, wer sie macht
  S([6, 'Nur'], 'zoo_a', { fahrt: 'zoo_zoo13' }, k => { k.freeze(true); k.weg([.1, 1, 'lin']); mitG(k, { turn: 1, leg: 1, lid: [[0, .42], [1.5, .42], [1.62, 1], [1.8, .42]] }); du(k, { weich: 2.5, kopf: [[0, -30], [k.w('diesmal'), -30], [k.w('diesmal') + .45, 6, 'io']] }); k.sfx('heart', .3, .6); k.sfx('heart', 1.1, .6); });
  // 21-23 Duell
  S(7, 'zoo_a', { fahrt: 'zoo_zoo4' }, k => { k.freeze(true); k.weg(0); k.cam([[0, 960, 500, 1.05], [k.d, 960, 500, 1.18, 'lin']]); k.schaerfe(3.0, 7); gue(k, { turn: 1, leg: 1, lid: [[0, .42], [.8, .42], [1.3, .58]], angry: [[.7, 0], [1.2, .5]] }); bars(k); k.sfx('whoosh2', 0, .4); k.sfx('bell', .1, .35); });
  S([7, 'Du'], 'zoo_c', { fahrt: 'zoo_zoo5' }, k => { k.freeze(true); k.weg([.7, .84, 'lin']); k.schaerfe(3.1, 8); du(k, { blick: 78, emo: [[0, 'neutral'], [.35, 'determined']], look: [0, 0], noblink: true }); bars(k); k.sfx('whoosh2', 0, .4); k.sfx('heart', .3, .7); });
  S([7, 'Dann'], 'zoo_a', { fahrt: 'zoo_zoo4' }, k => {
    const w0 = k.w('Wasser') + .12; k.freeze([[-9, w0]]); k.weg([[0, .04], [.45, .1, 'lin'], [w0 - .75, .93, 'io'], [k.d, 1, 'lin']]); k.schaerfe(3.4, 5);
    gue(k, { turn: [[0, 1], [w0 + .25, 1], [w0 + .6, 0]], leg: [[0, 1], [.55, 1], [w0, 0, 'lin']], lid: .55, angry: .5, chew: k.t > w0 + .5 ? 1 : 0 }); ring(k, G[0] - .06, G[1], w0);
    const b = k.kf([[0, 128], [w0, 128], [w0 + .25, 0]]); if (b > 1) bars(k, b); k.sfx('creak', .1, .4); k.sfx('slide_down', .8, .4); k.sfx('plopp', w0); k.sfx('splash', w0 + .45, .4); k.mood('neugierig');
  });
  // 24 Und dem Mann faellt die Eiswaffel runter: zweimal nachgegriffen, dann liegt sie
  S(8, 'zoo_d', { fahrt: 'zoo_zoo6' }, k => {
    const z = k.w('runter') + .08, W = [.42, -.98]; k.weg([0, .55, 'lin']); schar(k);
    const u = k.kf([[0, 0], [z, 1, 'lin']]), hz = k.kf([[0, 1.0], [.18, 1.22, 'out'], [.36, 1.0, 'in'], [.54, 1.28, 'out'], [.72, 1.02, 'in'], [z - .3, 1.12, 'out'], [z, .27, 'in']]), rot = k.kf([[0, 152], [.36, 250, 'lin'], [.72, 420, 'lin'], [z, 540, 'lin']]), auf = (a, b) => k.kf([[0, a], [.18, b], [.36, a], [.54, b], [.72, a], [z - .2, .32]]);
    du(k, { welt: [-.8, -.55], zu: W, look: [[0, .2, -.3], [z - .2, .2, -.3], [z, .2, 1]], pitch: [[0, 0], [z, 0], [z + .25, .7]], noblink: true, emo: 'neutral' });
    eis(k, { blick: -112, arms: { L: [.12, auf(.12, -.06), 'open', 0, 'front', undefined, .85], R: [.12, auf(-.04, .12), 'open', 0, 'front', undefined, .85] }, hold: null, emo: [[0, 'surprised'], [z + .1, 'sad']], look: [[0, 0, .2], [z - .15, 0, .2], [z, 0, 1]], pitch: [[0, .1], [z, .1], [z + .25, .8]], noblink: true });
    if (k.t >= z) k.prop('zoo_klecks', { welt: [...W, 0], u: k.kf([[z, 0], [z + .12, 1.0, 'out'], [z + .25, .85]]), schatten: 0 }); k.prop('zoo_eis', { welt: [mix(.95, W[0], u), mix(-1.0, W[1], u), 0], hoch: hz, rot, s: 1.15, top: k.t < z ? 1 : 0, breit: .16 });
    const q = k.p3(...W, .05); k.fx('burst', { x: q.x, y: q.y, t0: z, n: 12, shape: 'drop', colors: ['#fff0c4'], v: 380, up: 1 }); k.sfx('boing', 0, .3); k.sfx('boing', .36, .3); k.sfx('splat', z); k.sfx('aww', z + .1, .4);
  });
  // ---------- Ermittlungstafel mitten auf dem Weg ----------
  const TY = -2.47, U = .00148; // m je Fotoeinheit; Tafel steht quer zum Weg, Bildseite nach +y
  const anTafel = (k, X, Z, fn) => { const m = .2, a = k.p3(X, TY, Z), b = k.p3(X - m, TY, Z), d = k.p3(X, TY, Z - m), q = U / m; k.draw(c => { c.transform((b.x - a.x) * q, (b.y - a.y) * q, (d.x - a.x) * q, (d.y - a.y) * q, a.x, a.y); fn(c); }); };
  const eintrag = (k, t0) => { const u = cl((k.t - t0) / .16); return u <= 0 ? 0 : 1 + (1 - u) * .7; };
  const BILD = { auto: [1.22, 1.52], topf: [1.16, .98], taeter: [.02, 1.22] };
  const tafel = (k, o) => { // Zeitpunkte: titel, taeter, auto, topf, kreis
    if (eintrag(k, o.titel)) anTafel(k, .62, 1.76, c => { const s = eintrag(k, o.titel); c.rotate(-.03); c.scale(s, s); shape(c, rr(-290, -54, 580, 108, 6), '#fffaf0', { shW: 14 }); c.font = '84px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e2263c'; c.fillText('FALL GELÖST', 0, 6); for (const d of [-1, 1]) shape(c, ell(d * 266, -36, 13), '#3f7fd1', { lw: 6, shW: 6 }); });
    for (const [X, Z, r] of [[.66, .82, 5], [.72, 1.42, -6], [-.44, .8, 7], [-.46, 1.72, -5]]) anTafel(k, X, Z, c => { c.rotate(r * Math.PI / 180); shape(c, rr(-70, -56, 140, 112, 4), '#ffe36e', { lw: 7, shW: 10 }); for (let i = 0; i < 3; i++) line(c, [[-46, -24 + i * 24], [i === 2 ? 10 : 44, -24 + i * 24]], 6, 'rgba(42,20,104,.5)'); });
    if (eintrag(k, o.taeter)) anTafel(k, ...BILD.taeter, c => foto(c, 0, 0, 3, 1.35 * eintrag(k, o.taeter), q => { q.save(); q.translate(-46, 236); q.scale(.78, .78); P.draw(q, 'zoo_guenther', { turn: 1, lid: .42, still: 1, ripple: 0, leg: 1 }, 0); q.restore(); }, { bg: '#8fd0c0', label: 'TÄTER' }));
    if (eintrag(k, o.auto)) anTafel(k, ...BILD.auto, c => foto(c, 0, 0, -6, .92 * eintrag(k, o.auto), q => { q.fillStyle = '#8f93a8'; q.fillRect(-130, 40, 260, 80); q.save(); q.translate(0, 74); q.scale(.38, .38); P.draw(q, 'car', { color: '#e8453c' }, 0); q.restore(); }, { label: 'AUTO', pinC: '#ffd23e' }));
    if (eintrag(k, o.topf)) anTafel(k, ...BILD.topf, c => foto(c, 0, 0, 5, .92 * eintrag(k, o.topf), q => { q.fillStyle = '#e9b45f'; q.fillRect(-130, 60, 260, 60); q.save(); q.translate(0, 74); P.draw(q, 'pot', { noodles: 1 }, 0); q.restore(); }, { bg: '#ffe6b8', label: 'TOPF', pinC: '#ffd23e' }));
    anTafel(k, .6, 1.27, c => { const pt = (X, Z) => [(.6 - X) / U, (1.27 - Z) / U], fad = (p, q, u) => { if (u <= 0) return; const e = [mix(p[0], q[0], u), mix(p[1], q[1], u)], m = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + 26 * (1 - u) + 10]; line(c, [p, m, e], 13); line(c, [p, m, e], 7, '#e2263c'); }, t = pt(BILD.taeter[0], BILD.taeter[1] + .27);
      fad(pt(BILD.auto[0], BILD.auto[1] + .17), t, k.p01(o.auto + .15, o.auto + .5)); fad(pt(BILD.topf[0], BILD.topf[1] + .17), t, k.p01(o.topf + .15, o.topf + .5));
      const u = k.p01(o.kreis, o.kreis + .42, 'lin'); if (u > 0) { const m = pt(BILD.taeter[0] + .01, BILD.taeter[1] + .05); c.beginPath(); c.ellipse(m[0], m[1], 205, 165, -.1, -2, -2 + u * 6.6); c.lineCap = 'round'; c.strokeStyle = '#e2263c'; c.lineWidth = 15; c.stroke(); } }); };
  const HUT = { hat: 'flat', hatC: '#b98a4a', hatB: '#8a5f2c' };
  const zeuge = k => { eis(k, { welt: [2.9, -5.9], blick: 100, hold: null, arms: 'down', emo: 'sad' }); };
  // 25 Damit ist der Fall geloest
  S(9, 'zoo_c', { fahrt: 'zoo_zoo14' }, k => {
    const g = k.w('gelöst'); k.mood('schleich'); k.weg([1, .84, 'lin']); zeuge(k); tafel(k, { titel: g, taeter: .35, auto: 99, topf: 99, kreis: 99 });
    du(k, { welt: [-.6, -1.95], blick: [[0, -60], [g + .25, -60], [g + .75, 62, 'io']], sp: HUT, arms: [[0, 'down'], [g - .35, { R: [.3, -.3, 'fist', 0, 'front', undefined, .8], L: [.24, .95, 'relax'] }], [g + .35, 'behind']], emo: [[0, 'neutral'], [g + .5, 'smug']], look: [[0, 0, -.2], [g + .3, 0, 0]] }); k.sfx('click', 0, .5); k.sfx('shutter', .35, .5); k.sfx('punch', g, .5); k.sfx('ding', g + .1, .4);
  });
  // 26 Das Auto, der Topf: an der Tafel entlang
  S([9, 'Das'], 'zoo_c', { fahrt: 'zoo_zoo14' }, k => { const t = k.w('Topf'), a = .06; k.weg([[0, 0], [k.d, .2, 'lin']]); zeuge(k); tafel(k, { titel: -9, taeter: -9, auto: a, topf: t - .06, kreis: 99 }); k.sfx('paper', a); k.sfx('zip', a + .15, .5); k.sfx('paper', t); k.sfx('zip', t + .15, .5); });
  // 27 alles der Flamingo: Kreis, dann der Blick durch die Lupe
  S([9, 'alles'], 'zoo_c', { fahrt: 'zoo_zoo14' }, k => {
    const f = k.w('Flamingo'); k.weg([.44, .56, 'lin']); zeuge(k); tafel(k, { titel: -9, taeter: -9, auto: -9, topf: -9, kreis: f - .05 });
    du(k, { welt: [-.6, -1.95], sp: HUT, blick: [[0, -20], [f - .1, -20], [f + .35, 78, 'io']], noblink: true, emo: 'smug', arms: { R: [.24, .95, 'relax'], L: [k.kf([[0, .3], [f + .1, .3], [f + .4, .05]]), k.kf([[0, .1], [f + .1, .1], [f + .4, -.55]]), 'grip', 0, 'front', undefined, .8] }, hold: { L: { p: 'zoo_lupe', s: 1.05, y: -30, rot: 0, eye: k.t > f + .34 ? 1 : 0 } } }); k.sfx('streng', f, .4); k.sfx('tada', f + .3, .4);
  });
  // 28 Entschuldigung: der Waerter kehrt und sieht nicht auf
  S(10, 'zoo_d', { fahrt: 'zoo_zoo6' }, k => {
    k.mood('froehlich'); k.weg([0, .7, 'lin']); schar(k); du(k, { welt: [-.35, -.7], zu: [1.5, -.55], emo: 'neutral', look: [.1, -.5], arms: 'behind' }); waerter(k, { welt: [1.5, -.55], blick: -125, look: [0, .8], pitch: .5, lean: 3 + 3 * kehrt(k) }); k.sfx('swish', .3, .4); k.sfx('swish', .8, .4);
  });
  // 29 "... mit dem da hinten?" DU zeigt, Guenther kaut
  S([10, 'dem'], 'zoo_a', { fahrt: 'zoo_zoo13' }, k => { k.weg([.3, .8, 'lin']); mitG(k, { chew: 1 }); du(k, { weich: 2, kopf: 28, arms: { L: [.8, -.42, 'point'], R: [.24, .95, 'relax'] } }); });
  // 30 "Der Guenther?" vom Wasser aus, beide am Gelaender
  S(11, 'zoo_c', { fahrt: 'zoo_zoo5' }, k => { const g = k.w('Günther'); k.weg([.3, .62, 'lin']); k.schaerfe(5.5, 4); du(k, { blick: 40, look: [.2, -.5], arms: 'behind' }); waerter(k, { welt: [.35, -.5], blick: [[0, 40], [.1, 40], [.6, 74, 'io']], emo: [[0, 'neutral'], [g + .1, 'smile']] }); schar(k); });
  // 31 Der steht hier: kaut, Fliege landet
  S([11, 'Der', 2], 'zoo_a', { fahrt: 'zoo_zoo4' }, k => {
    const l = .7, u = k.kf([[0, 0], [l, 1, 'lin']]); k.weg(.16); k.schaerfe(3.4, 5); const g = gue(k, { chew: 1, turn: .9, lid: [[0, .42], [.9, .42], [1, 1], [1.14, .42]] }), y = g.y - 414 * g.s, x = g.x + 52 * g.s;
    k.prop('zoo_fliege', { at: [mix(x - 420, x, u) + Math.sin(k.t * 14) * 60 * (1 - u), mix(y - 60, y, u) + Math.sin(k.t * 19) * 70 * (1 - u), 400], s: 1.1, sit: u === 1 }); k.sfx('munch', .1, .5); k.sfx('drip', .7, .6);
  });
  // 32 Seit 1981 dieselbe Pose
  S([11, 'neunzehn'], 'zoo_a', { fahrt: 'zoo_zoo13' }, k => {
    k.weg(1); k.schaerfe(1.2, 16);
    const J = [[.02, '1981', 400, 540, -7, '#e8c98a', '#c98a4a', 0], [.5, '1999', 960, 600, 3, '#a9d0e8', '#7fae6a', 1], [.98, 'HEUTE', 1520, 540, 8, '#8fd8f2', '#5cc08a', 2]];
    k.screen(c => J.forEach(([q, l, x, y, r, sky, gr, i]) => { const u = cl((k.t - q) / .2); if (u <= 0) return; foto(c, x, y - (1 - EASE.out(u)) * 700, r + (1 - u) * 20, 1.8, p => { p.fillStyle = col(gr); p.fillRect(-130, 20, 260, 80); p.fillStyle = col('#5fc0cf'); p.fillRect(-130, 66, 260, 40); p.save(); p.translate(74, 60); p.scale(.24, .24);
      k.R.drawChar(p, i === 0 ? { ...k.E.cast.waerter, hair: 'curly', hairC: '#6b3b22', stacheC: '#6b3b22', stubble: 0, bags: 0, wrinkles: 0, belly: 0 } : i === 1 ? { ...k.E.cast.waerter, hairC: '#6b5a4a', stacheC: '#6b5a4a' } : k.E.cast.waerter, { emo: ['joy', 'smile', 'tired'][i], arms: 'wave', noidle: 1 }, 0); p.restore();
      p.save(); p.translate(-48, 84); p.scale(.44, .44); P.draw(p, 'zoo_guenther', { turn: 1, still: 1, ripple: 0 }, 0); p.restore(); if (i === 0) { p.fillStyle = 'rgba(190,120,40,.28)'; p.fillRect(-130, -120, 260, 214); } }, { bg: sky, label: l, pin: false }); })); for (const j of J) k.sfx('shutter', j[0], .7);
  });
  // 33 Und sonst macht der nichts? Ueber die Schulter des Waerters
  S(12, 'zoo_d', { fahrt: 'zoo_zoo6' }, k => { const s = k.w('nichts'); k.weg([.4, 1, 'lin']); k.schaerfe(5.5, 4); schar(k); du(k, { welt: [-.2, -.5], blick: -22, emo: [[0, 'neutral'], [s - .2, 'think']], look: [.1, -.5], arms: 'behind', tilt: [[0, 0], [s - .1, 0], [s + .25, 7, 'io']], noblink: true }); waerter(k, { welt: [2.05, -.9], zu: [-.2, -.5], weich: 2 }); });
  // 34 Er hat's nicht eilig
  S(13, 'zoo_c', { fahrt: 'zoo_zoo5' }, k => { const e = k.we('eilig'); k.weg([.6, .8, 'lin']); k.schaerfe(3.5, 6); waerter(k, { welt: [-.28, -.45], blick: [[0, 60], [e - .3, 60], [e + .2, 84, 'io']], emo: 'deadpan', noblink: true, lean: 0 }); });
  // 35 Stimmt. Er kaut, ganz hinten stehen die beiden am Gelaender und warten
  S([13, 'eilig'], 'zoo_c', { fahrt: 'zoo_zoo10', off: .66 }, k => { k.weg(.5); leute(k); du(k, { arms: 'behind' }); waerter(k, { welt: [.35, -.45], blick: 80 }); mitG(k, { turn: 0, flip: true, chew: 1, lid: [[0, .5], [.35, .5], [.5, 1], [.62, 1], [.76, .5]] }); k.sfx('munch', .1, .6); k.sfx('tick', .85, .3); });
};
