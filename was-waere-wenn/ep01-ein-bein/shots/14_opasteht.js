// Kapitel 13 – opasteht: Der Knall bleibt aus. DU sucht einen Flamingo und findet Opa. Er steht.
const M = require('./_markt');
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, Look, hand }) => {
  M.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
  const TS = 1.9, fx = (k, n, o) => k.fx(n, { free: true, ...o });
  // ---------- eigene Requisiten ----------
  P.reg('opasteht_flamingo', (c, o) => { // Folienballon Flamingo an der Schnur; Ursprung = Schnurende. Leichte Eigenfarbe
    const q = Look.freeze; Look.freeze = q ? .55 : 0; const R = '#ff8fb8'; line(c, [[0, 0], [10, -130], [0, -262]], 7); shape(c, rr(-22, -286, 40, 30, 8), '#e8638f', { lw: 7, shW: 8 });
    shape(c, smooth([[-190, -400], [-150, -470], [-40, -500], [80, -480], [128, -400], [90, -316], [-20, -276], [-130, -310]]), R, { shW: 44 }); shape(c, smooth([[-214, -430], [-160, -452], [-128, -404], [-168, -366], [-206, -378]]), '#ff6fa3', { lw: 9, shW: 14 });
    shape(c, smooth([[-120, -400], [-30, -440], [50, -410], [20, -350], [-70, -336]]), '#ffb3d0', { lw: 9, shW: 20 }); line(c, [[-70, -386], [-20, -396], [26, -386]], 8, '#ff6fa3');
    tube(c, [84, -430], [196, -560], [110, -690], 74, R); shape(c, ell(104, -716, 76, 68), R, { shW: 26 }); shape(c, smooth([[160, -748], [226, -730], [246, -680], [222, -640], [206, -690], [158, -690]]), '#2f2c55', { lw: 9, shW: 12 }); shape(c, smooth([[156, -746], [196, -742], [196, -696], [158, -692]]), '#fff4e2', { lw: 8, sh: false });
    shape(c, ell(116, -728, 25), '#ffffff', { lw: 7, sh: false }); c.beginPath(); c.arc(124, -726, 10, 0, 7); c.fillStyle = col(INK); c.fill(); for (const [x, y, a, b, r] of [[-110, -456, 38, 11, -.35], [70, -754, 20, 8, -.5]]) { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); } Look.freeze = q; });
  P.reg('opasteht_taube', (c) => { // Taube von vorn, mitten im Fluegelschlag
    for (const d of [-1, 1]) { shape(c, smooth([[d * 40, -10], [d * 130, -120], [d * 250, -168], [d * 350, -130], [d * 320, -78], [d * 296, -30], [d * 240, -10], [d * 180, 26], [d * 70, 46]]), '#7b88b4', { shW: 34 }); shape(c, smooth([[d * 44, -4], [d * 122, -90], [d * 214, -116], [d * 196, -40], [d * 130, 12], [d * 60, 32]]), '#a9b5d8', { lw: 7, shW: 18 }); }
    for (const d of [-1, 1]) { line(c, [[d * 22, 96], [d * 26, 142]], 18); line(c, [[d * 22, 96], [d * 26, 142]], 8, '#ff8a5a'); for (const q of [-15, 0, 15]) { line(c, [[d * 26, 140], [d * 26 + q, 160]], 14); line(c, [[d * 26, 140], [d * 26 + q, 160]], 6, '#ff8a5a'); } }
    shape(c, ell(0, 30, 84, 88), '#9aa7cf', { shW: 34 }); shape(c, smooth([[-60, -30], [0, 8], [60, -30], [48, 22], [0, 44], [-48, 22]]), '#5fb39a', { lw: 7, shW: 14 }); shape(c, ell(0, -80, 66, 62), '#a9b5d8', { shW: 26 }); for (const d of [-1, 1]) { shape(c, ell(d * 32, -90, 23), '#ffffff', { lw: 7, sh: false }); c.beginPath(); c.arc(d * 26, -88, 8, 0, 7); c.fillStyle = col(INK); c.fill(); } shape(c, poly([[-17, -68], [17, -68], [0, -32]]), '#ffb04a', { lw: 7, shW: 8 }); });
  P.reg('opasteht_heck', (c) => { // Laster von hinten; Ursprung Boden Mitte
    for (const x of [-190, 190]) shape(c, rr(x - 44, -120, 88, 124, 22), '#2b2a4a', { shW: 18 }); shape(c, rr(-270, -640, 540, 530, 26), '#3fae6a', { shW: 60 }); line(c, [[0, -620], [0, -140]], 10); for (const d of [-1, 1]) { line(c, [[d * 36, -560], [d * 36, -200]], 18); line(c, [[d * 36, -560], [d * 36, -200]], 7, '#dfe4ee'); shape(c, rr(d * 226 - 26, -186, 52, 40, 10), '#ff5d5d', { lw: 8, shW: 8 }); } shape(c, rr(-262, -128, 524, 34, 10), '#3b3f55', { lw: 8, shW: 8 }); });

  // ---------- Hilfen ----------
  const laster = (k, at, o = {}) => { k.prop('truckfront', { at, s: TS, shadow: 330, ...o }); const p = k.a(at); for (const d of [-1, 1]) k.prop('sparks', { at, dx: d * 230 * TS * p.ppm / 400, s: 1.5, flip: d > 0 }); };
  const staub = c => { c.fillStyle = col('rgba(116,72,48,.36)'); for (const [x, y, a, b, r] of [[-92, 58, 32, 14, -.5], [104, 40, 18, 28, .3], [-44, 108, 26, 11, .1]]) { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); } };
  const du = (k, o) => k.actor('du14', { overHead: o.back ? kopfh : staub, ...o });
  // Hinterkopf mit demselben Schopf wie vorn (gespiegelt), das Rig zeichnet dort nur eine Kugel
  const HAAR = '#7a3b1e', SKIN = '#e9b48a', TEAL = '#1f9d8f';
  const kopfh = c => { for (const d of [-1, 1]) shape(c, ell(d * 154, 14, 30, 41, d * .16), SKIN, { shW: 12 }); shape(c, ell(0, 0, 150), SKIN, { shW: 40 }); shape(c, k => { k.arc(0, 0, 153, Math.PI - .3, .3); k.quadraticCurveTo(116, 96, 84, 74); k.quadraticCurveTo(58, 112, 26, 86); k.quadraticCurveTo(-6, 116, -36, 86); k.quadraticCurveTo(-66, 108, -88, 72); k.quadraticCurveTo(-120, 92, -146, 46); k.closePath(); }, shade(HAAR, -.2), { shW: 34 });
    shape(c, k => { k.moveTo(138, -40); k.bezierCurveTo(180, -120, 140, -178, 100, -172); k.bezierCurveTo(108, -214, 44, -232, 20, -204); k.bezierCurveTo(-4, -246, -74, -238, -78, -206); k.bezierCurveTo(-124, -224, -172, -178, -150, -148); k.bezierCurveTo(-186, -128, -170, -70, -142, -44); k.bezierCurveTo(-124, -10, -92, -14, -84, -40); k.bezierCurveTo(-60, 6, -20, 6, -6, -30); k.bezierCurveTo(16, 10, 60, 2, 70, -34); k.bezierCurveTo(90, -8, 124, -10, 138, -40); }, HAAR, { shW: 30 });
    for (const l of [[[84, -160], [70, -110], [78, -60]], [[16, -198], [-8, -140], [0, -60]], [[-76, -198], [-88, -130], [-78, -70]], [[-134, -140], [-138, -100], [-126, -60]], [[52, -196], [36, -150], [38, -100]]]) line(c, l, 6, shade(HAAR, -.35)); };
  // eigener Arm vor dem Kopf: von der Schulter ueber den Ellbogen aussen zur Hand (Kopfmasse r = 150)
  const armv = (c, i, d, el, hd, typ, an) => { const a = [i.neck[0] + d * 62, i.neck[1] + 36], q = i.head; tube(c, a, [i.neck[0] + d * el[0], i.neck[1] + el[1]], [q[0] + d * hd[0], q[1] + hd[1]], 54, TEAL); c.save(); c.translate(q[0] + d * hd[0], q[1] + hd[1]); hand(c, typ, d * -4, -8, an === undefined ? -Math.PI / 2 - d * .5 : an, d, 1, SKIN); c.restore(); };
  const HINT = { L: [-.36, .8, 'none', 0, 'back'], R: [-.36, .8, 'none', 0, 'back'] };
  const ohrzu = u => (c, i) => { for (const d of [-1, 1]) armv(c, i, d, [212 + u * 10, 34 + u * 26], [166 + u * 46, 44 + u * 60], 'fist'); };
  let buf = null; // Figur mit warmem Lichtsaum: erst auf eigene Flaeche, dann mit Schein zurueck
  const saum = (k, fn, rgb = '255,214,140', r = 34, a = 1, al = 1) => { const m = k.ctx; if (m.canvas.width < 100) return fn(); if (!buf) buf = new m.canvas.constructor(k.W, k.H); const x = buf.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, k.W, k.H); x.setTransform(m.getTransform()); k.ctx = x; let q; try { q = fn(); } finally { k.ctx = m; } m.save(); m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = al; m.shadowColor = `rgba(${rgb},${a})`; m.shadowBlur = r; m.drawImage(buf, 0, 0); if (al === 1) { m.shadowBlur = r * .35; m.drawImage(buf, 0, 0); } m.restore(); return q; };
  const schatten = (k, x, y, w) => k.draw(c => { c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, 'rgba(30,12,70,.5)'); g.addColorStop(.62, 'rgba(30,12,70,.34)'); g.addColorStop(1, 'rgba(30,12,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, 7); c.fill(); }, true);
  const strahlen = (k, x, y, r, a = .3) => k.draw(c => { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const w = i / 14 * 6.283 + k.t * .045, b = .07 + .07 * rnd(i), g = c.createRadialGradient(x, y, r * .08, x, y, r); g.addColorStop(0, `rgba(255,196,110,${a * (.6 + .4 * Math.sin(k.t * .9 + i * 2))})`); g.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(w - b) * r, y + Math.sin(w - b) * r); c.lineTo(x + Math.cos(w + b) * r, y + Math.sin(w + b) * r); c.closePath(); c.fill(); } }, true);

  // 1 Augen zu, warten auf den Knall. Der Laster direkt dahinter
  S(1, 'markt_b', { blur: 2 }, k => {
    k.freeze(true); k.mood('pause'); const w = k.w('Knall'); k.cam([[0, 960, 600, 1.0], [k.d, 960, 660, 1.24]]); laster(k, [960, 1070, 330]);
    const z = Math.sin(k.t * 46) * 3; du(k, { at: [960, 1110, 400], dx: z, legs: [[0, 'stand'], [.1, 'crouch']], crouch: [[0, 0], [.35, .3, 'out'], [w - .1, .3], [w + .1, .75, 'out']], arms: HINT, front: ohrzu(0), emo: 'strain', pitch: .5, tilt: z * .6 });
    k.sfx('heart', .2, 1); k.sfx('heart', 1.0, 1); k.sfx('heart', 1.8, 1); k.sfx('shiver', .4, .3);
  });
  // 2 Gesicht: Finger in den Ohren. Nichts.
  S([1, 'Knall'], 'markt_b', { blur: 8, off: .5 }, k => {
    k.freeze(true); const n = k.l(2); k.cam([[0, 960, 545, 1.02], [n, 960, 530, 1.16], [k.d, 960, 530, 1.18]]); laster(k, [960, 1180, 480]);
    const u = k.kf([[0, 1], [n - .5, 1], [n, 0]]), z = Math.sin(k.t * 46) * 4 * u; du(k, { at: [960, 1390, 660], dx: z, crouch: .1, legs: 'crouch', emo: 'strain', arms: HINT, front: ohrzu(k.kf([[0, 0], [n + .45, 0], [n + .7, 1, 'back']])), tilt: [[0, 0], [n + .1, 0], [n + .5, 9]], pitch: [[0, .3], [n, .1]] });
    k.sfx('heart', .1, 1); k.sfx('heart', .9, .8); k.sfx('heart', 1.8 - .1, .6);
  });
  // 3 Ein Auge geht auf
  S(3, 'markt_b', { blur: 11 }, k => {
    k.freeze(true); const a = k.w('Auge') + .12, on = k.kf([[a - .1, 0], [a + .12, .45, 'out'], [a + .3, .3], [a + .55, 1, 'back']]), lx = k.kf([[a + .55, 0], [a + .75, -11, 'out'], [a + 1.0, 11, 'out']]); k.cam([[0, 1000, 560, 1.0], [a, 1010, 550, 1.12], [k.d, 1020, 545, 1.24]]);
    du(k, { at: [960, 1950, 1150], emo: 'strain', arms: 'down', noblink: true, overHead: c => { staub(c); if (on <= .01) return; const x = 54, y = 2, h = 36 * on; c.beginPath(); c.ellipse(x, y, 44, 38, 0, 0, 7); c.fillStyle = '#eaad86'; c.fill(); c.save(); c.beginPath(); c.ellipse(x, y, 36, h, 0, 0, 7); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(x - 40, y - 40, 80, 80); c.beginPath(); c.arc(x + lx, y + 2, 20, 0, 7); c.fillStyle = '#3f8f6b'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#235a42'; c.stroke(); c.beginPath(); c.arc(x + lx, y + 2, 10, 0, 7); c.fillStyle = '#1c0f3a'; c.fill(); c.beginPath(); c.arc(x + lx + 7, y - 6, 5, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.restore(); c.beginPath(); c.ellipse(x, y, 36, h, 0, 0, 7); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); } });
    k.sfx('squeak', a, .5); k.sfx('pop', a + .5, .5);
  });
  // 4 Der Laster steht
  S([3, 'Der'], 'markt_b', k => {
    k.freeze(true); k.cam([[0, 960, 560, 1.05], [k.d, 950, 540, 1.16]]); laster(k, [900, 1080, 345]);
    du(k, { at: [1450, 1330, 520], back: true, legs: 'crouch', crouch: [[0, .6], [.5, .1, 'out']], arms: { L: [.5, .5, 'open'], R: [.5, .5, 'open'] }, tilt: [[0, 0], [.6, -10]], yaw: -.2 }); k.sfx('tick', .3, .4);
  });
  // 5 Die Taube steht
  S([3, 'Die'], 'markt_b', { blur: 4 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.02], [k.d, 960, 520, 1.12]]); k.prop('opasteht_taube', { at: [1130, 350, 430], rot: -7 }); for (const [x, y] of [[760, 420], [1480, 560]]) k.prop('tragen_feder', { at: [x, y, 400], rot: x / 9 });
    du(k, { at: [620, 1500, 600], dy: [[0, 260], [.35, 0, 'back']], legs: 'stand', yaw: .55, look: [.9, -.8], pitch: -.6, tilt: [[0, 8], [.4, -8]], emo: [[0, 'strain'], [.2, 'curious'], [.9, 'confused']], arms: [[0, 'down'], [.45, { L: [.3, .9, 'relax'], R: [.85, -.72 + Math.sin(k.t * 15) * .13, 'open', 0, 'front'] }]] }); k.sfx('swish', .5, .3); k.sfx('swish', .9, .3);
  });
  P.reg('tragen_feder', (c) => { shape(c, smooth([[0, -44], [16, -10], [10, 30], [0, 44], [-12, 28], [-14, -12]]), '#a9b5d8', { lw: 7, shW: 8 }); line(c, [[0, -30], [0, 58]], 5); });
  // 6a Runterschauen
  S([3, 'Du', 2], 'markt_a', { blur: 4 }, k => {
    k.freeze(true); k.cam([[0, 960, 500, 1.12], [k.d - .3, 960, 520, 1.16], [k.d, 960, 800, 1.5, 'in']]); laster(k, 'strasse');
    du(k, { at: [960, 1080, 480], emo: [[0, 'confused'], [.3, 'worried']], look: [[0, 0, 0], [.25, 0, 1]], pitch: [[0, 0], [.35, 1.1]], tilt: [[0, 0], [.4, 5]], arms: { L: [.5, .72, 'open'], R: [.5, .72, 'open'] } });
  });
  // 6b Zwei Stueck
  S([3, 'Füße'], 'markt_a', { blur: 5 }, k => {
    k.freeze(true); const z = k.w('Zwei'), y = 985; k.cam([[0, 965, 735, 1.42], [k.d, 965, 700, 1.24]]); laster(k, [960, 800, 118]);
    const wa = k.kf([[.45, 0], [.6, -12, 'out'], [.75, 0], [z + .35, 0], [z + .5, 15, 'out'], [z + .65, 0], [z + .8, -13, 'out'], [z + .95, 0]]);
    k.prop('tragen_schuh', { at: [700, y, 400], m: -1, shadow: 230, free: true }); k.prop('tragen_schuh', { at: [1230, y, 400], shadow: 230, free: true, k: wa, dy: -Math.abs(wa) * 2 });
    k.text('1', { at: [215, 480], size: 360, color: '#ffffff', t0: z - .02, rot: -6 }); k.text('2', { at: [1720, 480], size: 360, color: '#ffd23e', t0: k.w('Stück'), rot: 6 }); k.sfx('pop', z, .7); k.sfx('pop', k.w('Stück'), .8);
  });
  // 6c Beide am Boden
  S([3, 'Beide'], 'markt_a', { blur: 8 }, k => {
    k.freeze(true); const b = k.w('Boden'); k.cam([[0, 960, 530, 1.04], [k.d, 960, 520, 1.14]]); laster(k, [960, 800, 118]);
    du(k, { at: [960, 1370, 640], emo: [[0, 'worried'], [b, 'confused']], look: [[0, 0, 1], [b - .05, 0, 1], [b + .12, 0, 0]], pitch: [[0, .8], [b - .05, .8], [b + .15, 0]], tilt: [[0, 0], [b, 0], [b + .3, 8]], arms: [[0, 'down'], [b, 'shrug']] });
  });
  // 7a Marktplatz absuchen
  const rest = k => { M.band(k, 'buehne'); k.actor('karussell', { at: 'karussell', dx: -30, dy: -36, arms: 'wave', emo: 'joy', shadow: false }); for (const [w, x, y, a, e] of [['zwilling1', 1290, 850, 'cheer', 'laugh'], ['zwilling2', 1390, 856, 'cheer', 'laugh'], ['brandt', 640, 846, 'crossed', 'annoyed'], ['m22', 520, 872, 'wave', 'joy'], ['m23', 1520, 912, 'up', 'star']]) k.actor(w, { at: { x, y, ppm: 64.6 + (y - 728.2) / 2.073 }, arms: a, emo: e }); };
  S(4, 'markt_a', { blur: 1 }, k => {
    k.freeze(true); k.cam([[0, 760, 590, 1.3], [.45, 760, 590, 1.3], [k.d, 1180, 590, 1.36]]); laster(k, 'strasse'); rest(k);
    du(k, { at: [[0, [780, 1090, 390]], [.45, [780, 1090, 390]], [k.d, [1120, 1090, 390]]], legs: [[0, 'stand'], [.45, 'walk']], freq: 2.6, arms: { L: [-.02, .74, 'fist', 0, 'mid', 1], R: HINT.R }, front: (c, i) => armv(c, i, 1, [196, -6], [104 + 24 * k.kf([[.45, -1], [.75, 1]]), -52], 'open', Math.PI + .25), yaw: [[0, -.8], [.45, -.7], [.75, .8]], look: [[0, -.9, 0], [.45, -.9, 0], [.75, .9, 0]], emo: 'think', lean: [[0, -8], [.5, -6], [.8, 9]] }); k.sfx('whoosh2', .45, .4);
  });
  // 7b Nase an Nase mit dem Flamingo-Ballon
  S([4, 'Flamingo'], 'markt_a', { blur: 5 }, k => {
    k.freeze(true); const p = .75, w = k.kf([[p, 0], [p + .1, 12, 'out'], [p + .32, -8], [p + .54, 5], [p + .8, 0]]); k.cam([[0, 960, 540, 1.0], [k.d, 960, 520, 1.1]]);
    k.prop('opasteht_flamingo', { at: [1270, 1180, 520], flip: true, rot: w * .6 }); du(k, { at: [560, 1430, 640], yaw: [[0, .7], [p + .75, .7], [p + .95, 0]], look: [[0, .9, -.2], [p + .75, .9, -.2], [p + .95, 0, 0]], lean: [[0, 0], [.35, 13, 'out'], [p, 13], [p + .5, 4]], emo: [[0, 'curious'], [.3, 'think'], [p + .1, 'surprised'], [p + .7, 'deadpan']], arms: [[0, 'hips'], [p - .22, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.72, -.4, 'point', 0, 'front'] }], [p - .04, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [1, -.5, 'point', 0, 'front'] }], [p + .16, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.7, .1, 'open', 0, 'front'] }], [p + .7, 'down']] }); k.sfx('balloon', p, .8); k.sfx('squeak', p + .05, .6);
  });
  // 8 Du drehst dich um
  S(5, 'markt_b', { blur: 5 }, k => {
    k.freeze(true); const d = k.w('drehst') + .15; k.cam([[0, 960, 540, 1.1], [k.d, 950, 520, 1.2]]); laster(k, [330, 1180, 470]);
    const o = { at: [1060, 1370, 620], arms: 'down' }; if (k.t < d + .2) du(k, { ...o, yaw: [[0, 0], [d - .1, -.1], [d + .2, 1, 'in']], look: [[0, 0, 0], [d - .1, .8, 0]], emo: [[0, 'deadpan'], [d - .15, 'curious']] }); else du(k, { ...o, back: true, yaw: [[d + .2, .5], [d + .55, 0, 'out']], tilt: [[d + .2, 6], [d + .6, 0]] }); k.sfx('swish', d, .5);
  });
  // 9 Oben am Brunnen: ein leerer Rollstuhl
  const OX = 948, OY = 507, OP = 60; // Opas Platz oben an der Strasse
  S(6, 'markt_b', k => {
    k.freeze(true); const r = k.w('leerer') - .1; k.cam([[0, 960, 560, 1.0], [k.w('steht'), 940, 520, 1.25], [r + .7, 868, 476, 3.0], [k.d, 864, 476, 3.5]]);
    k.prop('wheelchair', { at: 'rollstuhl', dx: -8, s: 1.1, yaw: .6, shadow: 150 }); fx(k, 'glow', { x: OX + 6, y: OY - 70, r: 66, rgb: '255,214,130', a: .8 }); fx(k, 'glow', { x: OX + 6, y: OY - 70, r: 190, rgb: '255,176,80', a: .38 });
    const g = k.kf([[0, 0], [k.w('steht'), 60], [r + .5, 900, 'in']]); laster(k, [440 - g * .7, 1080 + g * .4, 235]); du(k, { at: [1330, 1420, 600], dx: g, dy: g * .5, back: true, arms: 'down', tilt: [[0, 0], [.8, -4]] }); k.sfx('wind', .2, .35); k.sfx('creak', r + .5, .3);
  });
  // 10 Und daneben steht Opa: klein, im Licht
  const opaKlein = (k, o = {}) => M.opa(k, { at: [OX, OY, OP], shadow: false, emo: 'neutral', look: [0, .4], ...o });
  S(7, 'markt_b', { blur: 1 }, k => {
    k.freeze(true); k.mood('gross'); const s = k.w('steht') - .1, o = k.w('Opa'); k.cam([[0, 864, 476, 3.5], [s, 868, 474, 3.45], [o, 922, 464, 3.4, 'io'], [k.d, 932, 461, 3.8]]);
    k.prop('wheelchair', { at: 'rollstuhl', dx: -8, s: 1.1, yaw: .6, shadow: 150 }); strahlen(k, OX, OY - 64, 330, k.kf([[0, .1], [o, .26]])); fx(k, 'glow', { x: OX, y: OY - 62, r: 170, rgb: '255,176,80', a: .5 });
    saum(k, () => opaKlein(k), '255,232,176', 34, 1, k.kf([[0, 0], [s + .05, 0], [o + .1, 1, 'io']])); const h = k.kf([[0, 1], [s, 1], [o + .15, .0, 'io']]); if (h > .01) { fx(k, 'glow', { x: OX + 2, y: OY - 62, r: 74, rgb: '255,226,160', a: h }); fx(k, 'glow', { x: OX + 2, y: OY - 62, r: 54, rgb: '255,240,200', a: h }); } k.sfx('magic', s, .35);
  });
  // 11 Er steht: Held von unten
  const HELD = [935, 612, 212];
  S(8, 'markt_b', { blur: 5 }, k => {
    k.freeze(true); k.cam([[0, 930, 585, 2.8], [.75, 922, 452, 2.32, 'out'], [k.d, 922, 450, 2.36]]); k.prop('wheelchair', { at: [722, 604, 200], s: 1.1, yaw: .6, shadow: 170 }); strahlen(k, 935, 400, 640, .24); fx(k, 'glow', { x: 935, y: 400, r: 300, rgb: '255,176,80', a: .55 });
    schatten(k, HELD[0], HELD[1] + 2, 78); saum(k, () => M.opa(k, { at: HELD, shadow: false, emo: 'neutral', look: [0, .5], yaw: .08, pitch: .15 })); k.sfx('wind', 0, .3);
  });
  // 12 Ein Bein, zwei Kruecken: Boden nah, dann hoch
  S([8, 'Auf'], 'markt_c', { blur: 6 }, k => {
    k.freeze(true); const kr = k.w('Krücken'), t = k.w('Krücken', 1) + .45; k.cam([[0, 950, 890, 1.75], [kr - .1, 950, 880, 1.9], [t + .45, 960, 330, 1.32], [k.d, 960, 326, 1.36]]); fx(k, 'glow', { x: 960, y: 380, r: 720, rgb: '255,176,80', a: .4 });
    const g = k.w('einen'); schatten(k, 960, 1012, 230); saum(k, () => M.opa(k, { at: [960, 1010, 620], shadow: false, emo: 'neutral', yaw: 0, pitch: .3, look: [0, .7], crouch: [[g, 0], [g + .12, .09, 'out'], [g + .3, 0]], tilt: 0, hold: { L: { p: 'crutch', under: true, len: 212, worn: 1, rot: k.kf([[kr - .05, 5], [kr + .06, 9, 'out'], [kr + .2, 5]]), y: 0 }, R: { p: 'crutch', under: true, len: 212, worn: 1, rot: k.kf([[kr + .1, -5], [kr + .22, -9, 'out'], [kr + .36, -5]]), y: 0 } } })); k.sfx('knock', kr + .02, .35); k.sfx('knock', kr + .2, .35);
  });
  // 13 Gegenschuss: Opa von hinten, unten klein DU vor dem Laster
  S([8, 'als'], 'markt_c', k => {
    k.freeze(true); k.cam([[0, 960, 560, 1.0], [k.d, 950, 550, 1.12]]); k.prop('opasteht_heck', { at: [800, 560, 80], s: TS, shadow: 300 }); du(k, { at: [965, 575, 100], back: false, emo: 'shocked', arms: 'down', look: [.2, -1], pitch: -.5 });
    k.prop('wheelchair', { at: 'rechts', dx: 40, dy: 60, s: 1.15, yaw: -.6, shadow: 170 }); fx(k, 'glow', { x: 1340, y: 560, r: 560, rgb: '255,176,80', a: .4 }); schatten(k, 1340, 1082, 180); saum(k, () => M.opa(k, { at: [1340, 1080, 480], shadow: false, back: true, yaw: -.1, crouch: [[0, 0], [.9, 0], [1.05, .12, 'out'], [1.25, 0]], lean: [[0, 0], [.95, 0], [1.3, -4], [2, 0]], tilt: [[0, 0], [1, -5]] }), '255,214,140', 30); k.sfx('wind', .1, .25);
  });
  // 14 Setz dich hin, Kind.
  const NAH = [920, 860, 440], opaNah = (k, o = {}) => { strahlen(k, 926, 350, 900, .2); fx(k, 'glow', { x: 926, y: 360, r: 440, rgb: '255,176,80', a: .5 }); return saum(k, () => M.opa(k, { at: NAH, shadow: false, ...o }), '255,214,140', 30); };
  S(9, 'markt_b', { blur: 8 }, k => {
    k.freeze(true); k.cam([[0, 930, 330, 1.75], [k.d, 928, 322, 1.95]]); opaNah(k, { emo: [[0, 'neutral'], [k.w('Kind') - .05, 'smile']], yaw: [[0, .12], [k.w('hin'), .02]], look: [[0, .1, .7]], pitch: [[0, .25], [k.w('hin'), .4], [k.w('hin') + .35, .25]], tilt: [[0, -2], [k.w('Kind'), -2], [k.w('Kind') + .5, 4]] });
  });
  // 15 DU schaut hoch
  S(10, 'markt_c', { blur: 9, off: -.92 }, k => {
    k.freeze(true); k.cam([[0, 1010, 430, 2.6], [k.d, 1010, 424, 2.78]]); fx(k, 'glow', { x: 1010, y: 240, r: 400, rgb: '255,176,80', a: .32 }); du(k, { at: [1010, 756, 258], emo: [[0, 'surprised'], [.3, 'touched']], look: [0, -.9], pitch: -.7, tilt: [[0, 0], [.6, -4]], arms: 'down' });
  });
  // 16 Ich halt das so lange.
  S(10, 'markt_b', { blur: 8 }, k => {
    k.freeze(true); const e = k.we('lange'); k.cam([[0, 928, 322, 1.95], [k.d, 926, 312, 2.4, 'lin']]); opaNah(k, { emo: [[0, 'neutral'], [e + .12, 'smile']], yaw: .02, look: [.05, .65], pitch: .25, tilt: [[0, 4], [e, 0], [e + .6, 3]], crouch: [[k.w('halt'), 0], [k.w('halt') + .14, .05], [k.w('halt') + .4, 0]] });
  });
};
