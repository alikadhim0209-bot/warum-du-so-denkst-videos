// Kapitel 9 – Still. Die ganze Welt steht, aber im warmen Abendlicht: KEIN freeze(); alles ausser DU wird von Hand stillgehalten.
const { createCanvas } = require('@napi-rs/canvas');
module.exports = (S, { P, EASE, rnd, clamp, kf, shape, line, rr, ell, poly, smooth, tube, col, shade, INK }) => {
  const T0 = 1.3; // eingefrorener Augenblick
  const AMB = [1, .915, .82], D = { amb: AMB };
  P.reg('still_blase', (c, o) => { const r = o.r || 40; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = 'rgba(255,236,190,.20)'; c.fill(); c.strokeStyle = 'rgba(255,246,220,.85)'; c.lineWidth = 5; c.stroke(); c.beginPath(); c.arc(0, 0, r * .74, 3.5, 4.6); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.arc(0, 0, r * .74, .5, 1.2); c.strokeStyle = 'rgba(255,150,190,.7)'; c.lineWidth = 6; c.stroke(); });
  P.reg('still_ring', c => { line(c, [[0, 40], [0, -34]], 17); line(c, [[0, 40], [0, -34]], 7, '#ff5d73'); c.beginPath(); c.arc(0, -62, 27, 0, 7); c.strokeStyle = INK; c.lineWidth = 17; c.stroke(); c.strokeStyle = col('#ff5d73'); c.lineWidth = 7; c.stroke(); });
  P.reg('still_blatt', c => { shape(c, k => { k.moveTo(-26, 0); k.quadraticCurveTo(0, -20, 28, 0); k.quadraticCurveTo(0, 20, -26, 0); }, '#e8a23a', { lw: 6, shW: 7 }); line(c, [[-34, 2], [14, 0]], 4); });
  // ---------- Hilfen ----------
  const lang = (k, x, y, ppm, a = .34) => k.draw(c => { c.save(); c.translate(x, y); c.transform(1, 0, -.12, 1, 0, 0); const h = ppm * 1.1, w = ppm * .3, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(70,20,90,${a})`); g.addColorStop(1, 'rgba(70,20,90,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-w * .7, 0); c.lineTo(w * .7, 0); c.quadraticCurveTo(w * 1.5, h * .7, w * .9, h); c.lineTo(-w * .9, h); c.quadraticCurveTo(-w * 1.5, h * .7, -w * .7, 0); c.fill(); c.restore(); });
  const steht = (k, name, o) => { const p = Array.isArray(o.at) ? { x: o.at[0], y: o.at[1], ppm: o.at[2] } : k.a(o.at); if (o.lang !== false) lang(k, p.x + (o.dx || 0), p.y + (o.dy || 0), p.ppm); return k.actor(name, { noidle: true, noblink: true, talk: 0, free: false, phase: T0 - k.t, ...o }); };
  const ding = (k, name, x, y, ppm, o = {}) => k.draw(c => { c.translate(x, y); c.rotate((o.rot || 0) * Math.PI / 180); const s = ppm / 400; c.scale(s * (o.flip ? -1 : 1), s); P.draw(c, name, o, T0); });
  const licht = (k, n = 26, sonne) => { if (sonne) k.fx('glow', { x: sonne[0], y: sonne[1], r: sonne[2] || 620, rgb: '255,196,110', a: .34 }); k.draw(c => { c.globalCompositeOperation = 'lighter'; const t = k.t + k.shot.t0; for (let i = 0; i < n; i++) { const x = rnd(i + 3) * 1920 + Math.sin(t * .25 + i * 1.7) * 46, y = (rnd(i + 61) * 1080 - t * (5 + rnd(i) * 9) + 9000) % 1080, r = 4 + rnd(i + 9) * 9, a = .22 + .3 * (.5 + .5 * Math.sin(t * .9 + i * 2.1)); const g = c.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, `rgba(255,232,170,${a})`); g.addColorStop(.35, `rgba(255,214,130,${a * .7})`); g.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.4, 0, 7); c.fill(); } }); };
  const blasen = (k, l, ppm) => l.forEach(([x, y, r]) => ding(k, 'still_blase', x, y, ppm, { r }));
  const KRUECKEN = (o = {}) => ({ L: { p: 'crutch', worn: 1, len: 156, rot: 6, ...o.L }, R: { p: 'crutch', worn: 1, len: 156, rot: -6, ...o.R } });
  const EINE = { R: { p: 'crutch', worn: 1, len: 156, rot: -6 } }; // andere Kruecke lehnt unter dem Arm
  const gang = (k, o) => { // Kruecken vor, Koerper schwingt durch
    const st = 1 / (o.f || 1.35), d = o.dir || 1, A = o.A || 18, q = clamp((k.t + (o.vor || 0)) / st, 0, (o.n || 99) - 1e-4), i = Math.floor(q), u = q - i, run = q < (o.n || 99) - .01;
    const a = EASE.io(clamp(u / .55)), b = EASE.io(clamp((u - .5) / .5)), g = o.ppm * .00253, W = 2 * 170 * Math.sin(A * Math.PI / 180) * g, r = run ? -d * (A - 2 * A * a + 2 * A * b) : 0, len = 156 / Math.cos(r * Math.PI / 180) - (run ? Math.sin(b * Math.PI) * 10 : 0);
    return { u: i + a, W, at: [o.x + d * W * (i + a), o.y, o.ppm], dy: run ? -Math.sin(a * Math.PI) * 20 * g : 0, lean: run ? d * (3 + 6 * Math.sin(b * Math.PI)) : 0, legs: 'cast', arms: 'crutch', yaw: d * .6, hold: KRUECKEN({ L: { len, rot: r + (run ? 0 : 6) }, R: { len, rot: r - (run ? 0 : 6) } }) };
  };
  const tapp = (k, f = 1.35, t0 = 0, t1 = 1e9) => { for (let t = t0 + .5 / f; t < Math.min(t1, k.d - .1); t += 1 / f) k.sfx('hop', t, .22); };
  const du = (k, o) => { const p = k.a(o.at); lang(k, p.x + (typeof o.dx === 'number' ? o.dx : 0), p.y, p.ppm, .4); return k.actor('du13', { legs: 'cast', arms: 'crutch', hold: KRUECKEN(), ...o }); };
  const rede = t => Math.max(0, .12 + .42 * Math.abs(Math.sin(t * 9.1)) * (.55 + .45 * Math.sin(t * 2.3 + 1)));
  const geist = (k, a, fn) => { if (a <= 0) return; if (a >= 1) return fn(); const c = k.ctx, t = createCanvas(1920, 1080), x = t.getContext('2d'); x.setTransform(c.getTransform()); k.ctx = x; fn(); k.ctx = c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(t, 0, 0); c.restore(); };

  const JC = [556, 1229, 565], DC = [1403, 1309, 630], BC = [[985, 560, 60], [930, 380, 38], [1050, 250, 46], [860, 200, 30], [1010, 760, 34], [250, 330, 44]]; // see_c: Halbnah, Fuesse unter dem Bild
  // ---------- die vier auf dem Steg: IMMER exakt dieselbe Pose ----------
  const JULE = { legs: 'sitfloor', yaw: .2, pitch: -.45, tilt: -11, lean: -5, emo: 'laugh', look: [0, 0], arms: { L: [.62, .72, 'open'], R: [-.34, .5, 'open', 0, 'front'] } };
  const jule = (k, at, o = {}) => steht(k, 'jule14', { at, ...JULE, ...o });
  const F1 = { legs: 'sitfloor', yaw: -.2, emo: 'joy', tilt: 6, arms: { L: [-.2, .8, 'relax', 0, 'front'], R: [.7, .2, 'palm'] } };
  const F2 = { legs: 'sitfloor', yaw: .2, emo: 'happy', look: [.5, -.6], tilt: -4, arms: { R: [.5, -.5, 'grip', 0, 'front'], L: [-.2, .8, 'relax', 0, 'front'] }, hold: { R: { p: 'still_ring', y: -30, rot: 14 } } };
  const F3 = { legs: 'sitfloor', yaw: .2, emo: 'laugh', tilt: 9, arms: { L: [.55, .75, 'open'], R: [.55, .75, 'open'] } };

  const HINTERKOPF = c => { // Wuschelkopf von hinten (Rig zeichnet nur eine Kugel)
    c.beginPath(); c.arc(0, 0, 150, 0, 7); c.fillStyle = '#dfa67c'; c.fill(); // Nacken, kurze Seiten, wuscheliger Schopf
    for (const d of [-1, 1]) shape(c, ell(d * 158, 14, 27, 40, d * .16), '#e9b48a', { shW: 12 });
    shape(c, ell(0, 0, 150), '#e3ab80', { shW: 40 });
    shape(c, k => { k.moveTo(-150, -20); k.quadraticCurveTo(-140, 62, -96, 76); k.quadraticCurveTo(-48, 98, 0, 88); k.quadraticCurveTo(48, 98, 96, 76); k.quadraticCurveTo(140, 62, 150, -20); k.quadraticCurveTo(0, -120, -150, -20); }, '#562a14', { shW: 20 });
    shape(c, k => { k.moveTo(-140, -10); k.bezierCurveTo(-184, -50, -178, -110, -146, -118); k.bezierCurveTo(-150, -178, -104, -194, -78, -180); k.bezierCurveTo(-60, -230, 0, -232, 16, -204); k.bezierCurveTo(48, -238, 104, -220, 108, -182); k.bezierCurveTo(152, -184, 172, -136, 154, -108); k.bezierCurveTo(184, -78, 172, -26, 140, -8); k.bezierCurveTo(134, 30, 104, 40, 84, 18); k.bezierCurveTo(70, 56, 30, 60, 12, 30); k.bezierCurveTo(-6, 62, -48, 58, -58, 22); k.bezierCurveTo(-84, 46, -128, 34, -140, -10); }, '#7a3b1e', { shW: 30 });
    for (const q of [[[-108, -150], [-128, -90], [-104, -40]], [[-50, -186], [-74, -110], [-48, -40]], [[20, -190], [-2, -120], [16, -34]], [[78, -176], [92, -104], [70, -36]], [[130, -120], [136, -74], [118, -36]]]) line(c, q, 7, '#4a2412'); };
  // 1 durch die goldene Stadt
  S(1, 'stadtabend_a', D, k => {
    k.trans('dissolve', .8); k.mood('ruhig'); k.cam([[0, 800, 580, 1.22], [k.d, 1010, 590, 1.3, 'lin']]); tapp(k);
    licht(k, 10, [780, 380, 700]);
    steht(k, 'm14', { at: 'hinten', dx: -110, yaw: .4, emo: 'joy', arms: { L: [.3, .9, 'relax'], R: [.8, -.2, 'open'] } }); steht(k, 'm11', { at: 'hinten', dx: 40, yaw: -.4, emo: 'laugh', arms: { L: [.8, -.2, 'open'], R: [.3, .9, 'relax'] } });
    steht(k, 'm20', { at: 'links', dx: -190, dy: -30, yaw: .4, legs: 'walk', emo: 'smile', arms: 'carry' });
    const K = steht(k, 'kiga2', { at: 'rechts', dx: -40, dy: -10, yaw: -.35, legs: 'run', emo: 'joy', arms: { L: [.92, -.5, 'fist', 0, 'front'], R: [.6, .4, 'open'] } }); ding(k, 'balloon', K.handL[0], K.handL[1] + 4, 330, { color: '#ff5d73' });
    steht(k, 'm18', { at: 'rechts', dx: 210, dy: 10, yaw: -.4, legs: 'walk', emo: 'happy' });
    for (const [x, y, f, s] of [[640, 300, 0, 0], [1180, 250, 1, 1.2], [1290, 330, 1, 2.1]]) ding(k, 'pigeon', x, y, 210, { fly: 1, flip: f, seed: s });
    for (const [x, y, r] of [[520, 560, 20], [860, 480, -30], [1120, 640, 50], [1420, 520, 10]]) ding(k, 'still_blatt', x, y, 300, { rot: r });
    const G = gang(k, { x: 560, y: 1000, ppm: 330, f: 1.35 }); du(k, { ...G, emo: [[0, 'curious'], [1.6, 'smile']], look: [[0, .8, 0], [1.4, .8, 0], [1.8, .4, -.9], [3, -.2, -.6]] }); licht(k, 24);
  });
  // 2 Die Sonne geht nicht unter
  S([1, 'Die', 2], 'stadtabend_b', { ...D, off: -.15 }, k => {
    k.trans('dissolve', .7); const n = k.w('kann'); k.cam([[0, 980, 560, 1.1], [k.d, 950, 540, 1.24, 'lin']]); licht(k, 8, [840, 346, 760]);
    for (const [x, y, f, s] of [[1180, 210, 1, 0], [1260, 260, 1, 1]]) ding(k, 'pigeon', x, y, 170, { fly: 1, flip: f, seed: s });
    for (const [x, y, r] of [[330, 520, 20], [470, 610, -30], [620, 470, 40], [1400, 560, 12]]) ding(k, 'still_blatt', x, y, 280, { rot: r });
    du(k, { at: [1130, 985, 330], back: [[0, true], [n - .1, false]], yaw: [[0, -.2], [n - .1, -.2], [n + .3, .05]], overHead: c => { if (k.t < n - .1) HINTERKOPF(c); }, tilt: [[0, 0], [1, -5], [n, 0]], emo: 'smile', look: [[0, 0, 0], [n + .4, 0, 0]], dy: [[n - .15, 0], [n - .05, -12, 'out'], [n + .08, 0, 'in']] }); licht(k, 26);
  });
  // 3 Der Steg
  const gruppe = (k, s = 1, o = {}) => { const l = { s, lang: false }; steht(k, 'freund1', { at: 'links', dx: -70, dy: -14, ...F1, ...l }); steht(k, 'freund3', { at: 'sitz1', dx: -30, ...F3, ...l }); steht(k, 'freund2', { at: 'sitz2', dx: -22, dy: 4, ...F2, ...l }); return jule(k, 'sitz3', { dx: -22, dy: 8, ...l, ...o }); };
  const BL = [[890, 560, 24], [930, 500, 32], [1010, 520, 20], [985, 440, 36], [900, 410, 24], [1060, 400, 26], [980, 340, 20]];
  S(2, 'see_a', D, k => {
    k.trans('dissolve', .8); const f = 1.35; k.cam([[0, 960, 620, 1.12], [k.d, 950, 620, 1.34, 'lin']]); tapp(k, f); licht(k, 8, [720, 330, 700]);
    for (const [x, y, fl, s] of [[1250, 260, 1, 0], [1330, 300, 1, 1], [1180, 320, 1, 2]]) ding(k, 'pigeon', x, y, 140, { fly: 1, flip: fl, seed: s, color: '#7a6a90' });
    gruppe(k); blasen(k, BL, 260);
    const G = gang(k, { x: 0, y: 0, ppm: 300, f }), p = clamp(G.u / 3.4), q = EASE.io(clamp((p - .5) / .5)), y = 1000 - 150 * Math.min(1, p / .6) - 50 * q, m = 200 + (y - 800) * .56, x = 1112 - 12 * p - 16 * q, rh = Math.sin((k.t * f % 1) * Math.PI * 2) * .07; k.fg();
    du(k, { at: [x, y, m], dy: G.dy, back: true, overHead: HINTERKOPF, lean: Math.sin(k.t * f * Math.PI) * 2, arms: { L: [.44, .74 - rh, 'fist', 0, 'front'], R: [.44, .74 - rh, 'fist', 0, 'front'] } }); licht(k, 26);
  });
  // 4 Sie lacht gerade
  S([2, 'Sie'], 'see_c', { ...D, blur: 3, off: -.1 }, k => {
    k.trans('dissolve', .5); k.cam([[0, 640, 660, 1.22], [k.d, 620, 670, 1.34, 'lin']]); licht(k, 8, [900, 250, 700]); jule(k, JC, { lang: false }); blasen(k, BC, 420); licht(k, 24);
  });
  // 5 nicht dazusetzen
  const paar = (k) => { steht(k, 'freund2', { at: 'links', dx: -50, ...F2, lang: false }); const j = jule(k, 'jule', { lang: false }); blasen(k, [[560, 470, 30], [650, 400, 44], [905, 470, 40], [780, 330, 30], [980, 370, 26], [880, 250, 36], [1040, 240, 24]], 340); return j; };
  S([2, 'Du'], 'see_b', { ...D, off: -.1 }, k => {
    k.trans('dissolve', .5); const n = k.w('nicht'); k.cam([[0, 960, 600, 1.1], [k.d, 960, 600, 1.2, 'lin']]); licht(k, 8, [960, 250, 700]); paar(k);
    du(k, { at: 'du', yaw: -.4, crouch: [[0, 0], [.25, 0], [n - .05, 1], [n + .3, .95], [k.d, .15]], lean: [[.25, 0], [n - .05, -9], [n + .5, -7], [k.d, -1]], emo: [[0, 'smile'], [n, 'worried']], look: [[0, -.9, .5], [n, -.7, .9], [k.d, -.9, .3]], arms: { L: [.5, .66, 'fist', 0, 'front'], R: [.5, .66, 'fist', 0, 'front'] }, hold: KRUECKEN({ L: { len: 140, rot: 10 }, R: { len: 140, rot: -10 } }) }); licht(k, 24);
  });
  S([2, 'Wenn'], 'see_c', { ...D, blur: 4, off: -.1 }, k => { // bleibt stehen, streckt den Finger nach der Seifenblase
    k.trans('dissolve', .5); const v = k.w('vorbei'); k.cam([[0, 1010, 560, 1.02], [k.d, 1040, 540, 1.1, 'lin']]); licht(k, 8, [900, 250, 700]); jule(k, JC, { lang: false });
    const a = du(k, { at: DC, free: true, yaw: -.35, emo: [[0, 'worried'], [.9, 'touched'], [v, 'smile']], look: [[0, -1, .4], [.8, -.9, .1]], arms: [[0, 'crutch'], [.45, { L: [.86, .02, 'point', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }]], hold: [[0, KRUECKEN()], [.45, EINE]] });
    blasen(k, [[a.handL[0] - 62, a.handL[1] - 12, 56], [930, 330, 40], [1050, 210, 30], [250, 330, 44]], 420); licht(k, 22);
  });
  // 6 erzaehlt ihr alles
  S(3, 'see_b', D, k => {
    k.trans('dissolve', .5); const e = k.w('erzählst'), a = k.w('alles'); k.cam([[0, 960, 590, 1.12], [k.d, 960, 580, 1.28, 'lin']]); licht(k, 8, [960, 250, 700]); paar(k);
    du(k, { at: 'du', yaw: -.4, emo: [[0, 'calm'], [.6, 'smile'], [e, 'happy'], [a, 'joy']], look: [-.8, .3], talk: k.t > e ? rede(k.t) : 0, tilt: [[0, 0], [e, 5], [a, -4], [k.d, 4]], arms: [[0, 'crutch'], [e, { L: [.72, .12, 'palm', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }], [a, { L: [.95, -.35, 'open', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }]], hold: [[0, KRUECKEN()], [e, EINE]] }); licht(k, 24);
  });
  const blase = (k, x, y, to, draw, s = 1) => k.bubble('', { at: [x, y], to, w: 250 * s, h: 214 * s, t0: .12, fill: '#fff8e6', draw });
  // 7 Bein, 8 Milch, 9 Guenther
  S([3, 'Das'], 'see_c', { ...D, blur: 4, off: -.12 }, k => {
    k.trans('dissolve', .4); k.cam([[0, 980, 545, 1.01], [k.d, 1000, 545, 1.06, 'lin']]); licht(k, 8, [900, 250, 700]); jule(k, JC, { lang: false });
    const a = du(k, { at: DC, free: true, yaw: -.3, emo: 'happy', look: [[0, -.8, .2], [.5, -.5, .9], [1.1, -.8, .1]], talk: rede(k.t), arms: { L: [-.1, .72 + .03 * Math.sin(k.t * 8), 'point', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }, hold: EINE, tilt: [[0, 3], [k.d, -4]] });
    blase(k, 830, 215, [a.head[0] - 260, a.head[1] - 30], c => { const w = Math.sin(k.t * 5) * 5; c.translate(0, 124); c.scale(1.2, 1.2); tube(c, [-20, -170], [-20, -90], [-20, -26], 34, '#3b3f63'); shape(c, k2 => { k2.moveTo(-44, -26); k2.lineTo(2, -26); k2.quadraticCurveTo(44, -20, 42, 2); k2.lineTo(-44, 2); k2.closePath(); }, '#ff7a3d', { lw: 7, shW: 9 }); tube(c, [26, -170], [72, -128 + w], [40, -84 + w], 34, '#3b3f63'); shape(c, ell(48, -68 + w, 32, 16, .3), '#ff7a3d', { lw: 7, shW: 8 }); }, 1.3); k.sfx('pop', .12, .35); licht(k, 22);
  });
  S([3, 'Das', 2], 'see_b', { ...D, off: -.12 }, k => {
    k.trans('dissolve', .4); k.cam([[0, 970, 560, 1.14], [k.d, 970, 550, 1.22, 'lin']]); licht(k, 8, [960, 250, 700]); paar(k); const s = clamp((k.t - .5) / .7);
    const a = du(k, { at: 'du', yaw: -.35, emo: [[0, 'joy'], [.8, 'surprised'], [1.15, 'laugh']], look: [-.7, .2], talk: rede(k.t + .4), arms: { L: [.72, -.35 + .5 * s, 'open', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }, hold: EINE, lean: [[0, 2], [k.d, -4]] });
    blase(k, 900, 262, [a.head[0] - 135, a.head[1] - 10], c => { c.save(); c.translate(38, -18); c.rotate(-.2 - 1.2 * s); c.scale(1.05, 1.05); P.draw(c, 'jug', {}, T0); c.restore(); if (s > .5) { c.save(); c.translate(-34, 2); c.scale(.62, .62); P.draw(c, 'milk', { k: (s - .5) * 2, len: 130, dir: -1 }, T0); c.restore(); } }, 1.1); k.sfx('pop', .12, .35); licht(k, 24);
  });
  S([3, 'Das', 3], 'see_c', { ...D, blur: 4, off: -.12 }, k => { // DU spielt Guenther
    k.trans('dissolve', .25); k.cam([[0, 990, 545, 1.02], [k.d, 1010, 545, 1.06, 'lin']]); licht(k, 8, [900, 250, 700]); jule(k, JC, { lang: false }); const n = k.w('Günther') + .1;
    const a = du(k, { at: DC, free: true, yaw: -.15, emo: [[0, 'smile'], [n - .1, 'deadpan']], look: [[0, -.6, 0], [n, -.9, .1]], talk: k.t < n ? rede(k.t) : 0, arms: { L: [.62, -.42, 'fist', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }, hold: EINE });
    blase(k, 850, 200, [a.head[0] - 260, a.head[1] - 30], c => { c.translate(-6, 122); c.scale(.6, .6); P.draw(c, 'flamingo', { old: 1, leg: EASE.io(clamp((k.t - .35) / .6)), still: 1 }, T0); }, 1.3); k.sfx('pop', .12, .35); licht(k, 22);
  });
  // 10 ueber eine Stunde: DU wechselt die Haltung, sonst bewegt sich nichts
  S(4, 'see_b', { ...D, off: -.1 }, k => {
    k.trans('dissolve', .5); k.cam([[0, 960, 580, 1.02], [k.d, 960, 575, 1.1, 'lin']]); licht(k, 8, [960, 250, 700]); const A = { free: true };
    const Q = [{ dx: 0, yaw: -.4, emo: 'joy', arms: { L: [.95, -.5, 'open', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }, hold: EINE }, { dx: 190, yaw: .5, emo: 'think', look: [.5, -.7], arms: { L: [.42, .74, 'fist', 0, 'front'], R: [-.5, -.02, 'fist', 0, 'front'] }, hold: { L: { p: 'crutch', worn: 1, len: 156, rot: 6 } } }, { dx: 60, yaw: -.5, lean: -12, emo: 'surprised', arms: { L: [.98, .1, 'palm', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }, hold: EINE }, { dx: 130, yaw: -.2, emo: 'laugh', tilt: 10, arms: { L: [-.35, .4, 'open', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }, hold: EINE }, { dx: -10, yaw: -.4, emo: 'touched', look: [-.8, .3], arms: 'crutch', hold: KRUECKEN() }];
    paar(k); const st = (k.d - .1) / Q.length, i = Math.min(Q.length - 1, Math.floor(k.t / st)), u = k.t - i * st, b = i ? clamp(u / .22) : 1;
    if (b < 1) geist(k, 1 - b, () => du(k, { at: 'du', ...Q[i - 1] })); geist(k, b, () => du(k, { at: 'du', talk: i === 4 ? 0 : rede(k.t), ...Q[i] })); for (let j = 1; j < 5; j++) k.sfx('tick', j * st, .3); licht(k, 24);
  });
  // 11 Jule lacht – und DU lacht mit
  S([4, 'Jule'], 'see_b', { ...D, off: -.1 }, k => {
    k.trans('dissolve', .45); k.cam([[0, 930, 600, 1.34], [k.d, 930, 595, 1.42, 'lin']]); licht(k, 8, [960, 250, 700]); paar(k); const h = Math.abs(Math.sin(k.t * 7)) * Math.max(0, 1 - k.t / 1.4);
    du(k, { at: 'du', dx: -60, yaw: -.3, emo: [[0, 'joy'], [.15, 'laugh'], [1.15, 'joy']], dy: -h * 9, tilt: [[0, 0], [.4, 9], [.9, 5], [k.d, 7]], look: [-.8, .3], arms: { L: [-.35, .42, 'open', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] }, hold: EINE }); licht(k, 24);
  });
  // 12 Jule, unveraendert
  S(5, 'see_c', { ...D, blur: 5 }, k => {
    k.trans('dissolve', .4); k.mood('pause'); k.cam([[0, 590, 700, 1.6], [k.d, 585, 700, 1.76, 'lin']]); licht(k, 6, [900, 250, 600]); jule(k, JC, { lang: false }); blasen(k, BC, 420); licht(k, 20);
  });
  // 13 DU begreift
  S([5, 'vorher'], 'see_c', { ...D, blur: 6, off: -.02 }, k => {
    k.trans('dissolve', .35); k.cam([[0, 1330, 510, 1.2], [k.d, 1340, 500, 1.42, 'lin']]); licht(k, 6, [900, 250, 600]);
    du(k, { at: DC, free: true, yaw: [[0, -.3], [1.5, -.12]], emo: [[0, 'joy'], [.45, 'smile'], [.95, 'worried'], [1.5, 'sad']], look: [[0, -.9, .3], [.9, -.9, .3], [1.6, -.3, .9]], tilt: [[0, 6], [.5, 4], [1.4, -2]], pitch: [[.9, 0], [1.8, .35]] }); licht(k, 18);
  });
  // 14 allein
  S(6, 'see_a', { ...D, vig: .34, off: -.15 }, k => {
    k.trans('dissolve', 1); const n = k.w('keiner'); k.cam([[0, 960, 600, 1.34], [k.d, 960, 540, .93, 'io']]); licht(k, 10, [720, 330, 800]);
    for (const [x, y, f, s] of [[1250, 260, 1, 0], [1330, 300, 1, 1], [1180, 320, 1, 2]]) ding(k, 'pigeon', x, y, 130, { fly: 1, flip: f, seed: s, color: '#7a6a90' });
    gruppe(k, .84); blasen(k, BL.map(([x, y, r]) => [x, y + 40, r * .8]), 230);
    k.fg(); du(k, { at: [1066, 788, 172], yaw: [[0, -.35], [n, -.35], [n + .8, 0]], emo: [[0, 'sad'], [n, 'sad']], look: [[0, -.8, .4], [n + .6, 0, .6]], pitch: [[0, 0], [n, 0], [n + 1, .5]] }); licht(k, 30);
  });
};
