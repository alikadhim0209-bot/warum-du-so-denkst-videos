// Kapitel 16, Version 2 – Zu zweit: DU traegt, Opa haelt die Pause. Die Welt steht im ganzen Kapitel (k.freeze(true) ueberall).
// Echte Kamera: sets/fahrten/markt_zuzweit.py (bz*). Bildrichtungen: a rechts = +x, c rechts = -x, d rechts = +y, e rechts = -y.
const M = require('../shots/_markt'), Z = require('../shots/_zuzweit');
module.exports = (S, { P, EASE, rnd, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand }) => {
  M.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
  // ---------- Requisiten (Bremse, Tropfen unveraendert aus shots/16_zuzweit.js) ----------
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
  P.reg('zuzweit_tropfen', c => { c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(24, 6, 18, 28, 0, 28); c.bezierCurveTo(-18, 28, -24, 6, 0, -26); c.fillStyle = col('#8fd8ff'); c.fill(); c.strokeStyle = col(INK); c.lineWidth = 7; c.stroke(); });
  P.reg('zuzweit_senkel', c => { for (const d of [-1, 1]) { for (const q of [-1, 1]) { shape(c, smooth([[d * 44, -44], [d * 44 + q * 16, -62], [d * 44 + q * 36, -58], [d * 44 + q * 34, -42], [d * 44 + q * 18, -36]]), '#ff3b4e', { lw: 5, sh: false }); line(c, [[d * 44, -42], [d * 44 + q * 16, -20], [d * 44 + q * 44, -4]], 11); line(c, [[d * 44, -42], [d * 44 + q * 16, -20], [d * 44 + q * 44, -4]], 6, '#ff3b4e'); } shape(c, ell(d * 44, -43, 8, 8), '#ff3b4e', { lw: 4, sh: false }); } });
  P.reg('zuzweit_stuhlvorn', (c, o) => P.stuhl(c, o.dreh || 0, 0, {}, 'vorn'));
  P.reg('zuzweit_stuhlhinten', (c, o) => P.stuhl(c, o.dreh || 0, 0, {}, 'hinten'));

  // ---------- Bausteine ----------
  const H = y => { const f = t => .7 * Math.log1p(Math.exp(t / .7)); return .27 * (f(y - 12) - f(y - 34)); };
  const du = (k, o) => k.actor('du14', { ruhig: true, emo: 'neutral', ...o });
  const opa = (k, o = {}) => { const z = (o.zitter === undefined ? .25 : o.zitter) * 5, q = i => Math.sin(k.t * 41 + i) * z; return k.actor('opasteht', { legs: 'amputee', free: true, ruhig: true, emo: 'neutral', arms: { L: [.34, .66, 'fist', 0, 'front'], R: [.34, .66, 'fist', 0, 'front'] }, hold: { L: { p: 'crutch', under: true, len: 212, worn: 1, rot: 5 + q(0), y: 0 }, R: { p: 'crutch', under: true, len: 212, worn: 1, rot: -5 + q(2), y: 0 } }, tilt: q(1) * .3, ...o }); };
  const WATTE = { emo: 'laugh', arms: { L: [.24, .95, 'relax'], R: [.5, .1, 'grip', 0, 'front'] }, hold: { R: { p: 'markt_zuckerwatte', y: -24, s: 1.1 } } };
  const AKK = { emo: 'laugh', front: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 110); P.draw(c, 'markt_akkordeon', {}, .4); c.restore(); }, arms: { L: [.2, .62, 'grip', 0, 'front'], R: [.2, .62, 'grip', 0, 'front'] } };
  const klappern = (k, t0, t1, v = .35, f = 7) => { for (let i = 0; t0 + i / f < t1; i++) k.sfx(i % 2 ? 'tick' : 'tock', t0 + i / f, v * (.7 + .3 * rnd(i))); };
  // Steife Person im Arm von DU: u 0 = steht noch daneben (sx), 1 = liegt quer. d = Bildrichtung, kopf -1 = Kopf nach hinten
  const steif = (k, c, who, X, Y, rot, w = {}) => {
    const R = k.R, sp = k.E.cast[who], Bw = R.BUILDS[sp.build || 'teen'], Bd = R.BUILDS.teen, rel = ((sp.h || Bw.h) / R.unitsTall(Bw)) / (k.E.cast.du14.h / R.unitsTall(Bd));
    const st = { v2: true, ruhig: true, dreh: 0, kopf: 0, emo: 'joy', arms: 'down', legs: 'stand', look: [0, 0], lean: 0, tilt: 0, pitch: 0, noidle: true, noblink: true, freezeFace: true, ...w, rot };
    if (st.hold) { st.held = {}; for (const q of ['L', 'R']) if (st.hold[q]) st.held[q] = { under: true, draw: x => { const n = st.hold[q]; x.save(); x.translate(n.x || 0, n.y || 0); x.scale(n.s || 1, n.s || 1); P.draw(x, n.p, n, 0); x.restore(); } }; }
    const kp = R.Look.freeze; R.Look.freeze = 1; c.save(); c.translate(X, Y); c.scale(rel, rel); R.drawChar(c, sp, st, 0); c.restore(); R.Look.freeze = kp; return rel;
  };
  const trag = (k, who, o = {}) => {
    const R = k.R, sp = k.E.cast[who], Bw = R.BUILDS[sp.build || 'teen'], rel = ((sp.h || Bw.h) / R.unitsTall(Bw)) / (k.E.cast.du14.h / R.unitsTall(R.BUILDS.teen)), d = o.d || 1, u = o.u === undefined ? 1 : o.u, hoch = o.ty === undefined ? -232 : o.ty;
    const X = (o.sx || 170) * d * (1 - u) + (o.x || 0) * d * u, Y = (hoch + Bw.leg * rel) * u;
    return du(k, { arms: { L: [.05, .5, 'open', 0, 'front', undefined, .55], R: [.05, .5, 'open', 0, 'front', undefined, .55] }, ...(o.st || {}), nah: c => steif(k, c, who, X, Y, (o.rot === undefined ? 88 : o.rot) * d * u * (o.kopf || 1), o.who) });
  };
  // Die Zwoelf, wie sie auf dem Platz stehen; weg = Namen, die fehlen
  const BU = (dx, dy = -.7) => [-7 + dx * .9135 - dy * .4067, 4.4 + dx * .4067 + dy * .9135, .75];
  const kapelle = (k, weg = []) => {
    if (!weg.includes('trommel')) { k.actor('trommel', { welt: BU(-.95), blick: -66, ruhig: true, emo: 'joy', arms: { L: [.25, .4, 'grip', 0, 'front'], R: [.25, .25, 'grip', 0, 'front'] }, front: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 190); c.scale(.85, .85); P.draw(c, 'markt_trommel', {}, 0); c.restore(); } }); }
    if (!weg.includes('akkordeon')) k.actor('akkordeon', { welt: BU(.2), blick: -66, ruhig: true, tilt: -6, ...AKK });
    if (!weg.includes('tuba')) k.actor('tuba', { welt: BU(1.35), blick: -66, ruhig: true, emo: 'happy', arms: { L: [-.35, .35, 'grip', 0, 'front'], R: [-.1, .5, 'grip', 0, 'front'] }, front: (c, i) => { c.save(); c.translate(i.neck[0] + 74, i.neck[1] + 92); c.rotate(.18); P.draw(c, 'markt_tuba', {}, 0); c.restore(); } });
  };
  const LEUTE = [['m22', -1.3, 1.6, 'joy', 'wave', -70], ['m24', .5, 2.7, 'curious', 'eat', -60], ['karussell', 3.75, -.7, 'joy', 'wave', -120], ['zwilling1', .95, -1.0, 'laugh', 'cheer', -100], ['zwilling2', 1.6, -1.2, 'laugh', 'cheer', -80], ['brandt', -1.2, -1.0, 'annoyed', 'crossed', -60], ['m23', 2.7, 1.7, 'star', 'up', -110]];
  const platz = (k, weg = [], bandWeg = []) => { if (!weg.includes('kapelle')) kapelle(k, bandWeg); for (const [n, x, y, emo, arms, blick] of LEUTE.slice().sort((a, b) => b[2] - a[2])) if (!weg.includes(n)) k.actor(n, { welt: [x, y], blick, ruhig: true, emo, arms }); if (!weg.includes('jule14')) k.actor('jule14', { welt: [-4.6, -2.2], blick: -50, ruhig: true, ...WATTE }); };
  const platzC = (k) => { for (const [n, x, y, emo, arms, blick] of LEUTE.slice().sort((a, b) => a[2] - b[2])) k.actor(n, { welt: [x, y], blick, ruhig: true, emo, arms }); }; // Blick von Norden: hinten = kleines y
  // Zwei Reihen vor der Hecke, Blick nach -x
  const reihen = k => { const r = {}, st = (n, x, y, i, hin) => { const p = Z.pose[n] || ['joy', 'down']; r[n] = k.actor(n, { welt: [x, y], blick: 180 + ((i * 3) % 5 - 2) * 7, ruhig: true, emo: p[0], arms: hin ? 'down' : p[1] }); }; Z.H.forEach((n, i) => st(n, 11.2, 3.45 - i * .8, i, true)); Z.V.forEach((n, i) => st(n, 10.2, 3.75 - i * .8, i, false)); return r; };
  const BEET = [10.55, -5.95, .13], juleBeet = k => k.actor('jule14', { welt: BEET, blick: 200, ruhig: true, ...WATTE });
  const GRIFF = { L: [.12, .5, 'fist', 0, 'front', undefined, .75], R: [.12, .5, 'fist', 0, 'front', undefined, .75] }; // Haende am Rollstuhl
  const HO = [8.7, -.3], HS = [8.6, .6], HD = [8.55, 1.5]; // Hecke: Opa, Stuhl, DU
  const stuhl = (k, w, o = {}) => k.prop('wheelchair', { welt: w, blick: -90, free: true, breit: .42, ...o });

  // 1 Du wischst dir uebers Gesicht
  S(1, 'markt_b', { fahrt: 'markt_bz1' }, k => {
    k.mood('ruhig'); k.freeze(true); k.weg(0.15); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.05]]); k.schaerfe(3.5, 5); k.sfx('swish', .3, .5); k.sfx('swish', k.w('Gesicht') - .1, .5);
    const u = { L: [-.15, .72, 'relax', 0, 'front'] };
    du(k, { welt: [3.05, 10.2, 0], blick: -112, legs: 'sit', seat: 74, noblink: true, emo: [[0, 'sad'], [1.35, 'neutral']], pitch: [[0, .5], [1.4, 0]], look: [[0, 0, .6], [1.5, 0, .6], [1.6, -.4, 0]], arms: [[0, { ...u, R: [-.55, -.36, 'fist', 0, 'front', undefined, .3] }], [.6, { ...u, R: [-.12, -.36, 'fist', 0, 'front', undefined, .3] }], [1.2, 'lap']] });
  });
  // 2 Aufstehen: aus Gewohnheit auf einem Bein
  S([1, 'Dann'], 'markt_b', { fahrt: 'markt_bz1' }, k => {
    k.freeze(true); k.weg(0.78); k.schaerfe(4, 4); k.sfx('streng', .15, .4);
    opa(k, { welt: [1.75, 9.75], zu: [3.0, 9.9], kopf: [[0, 0], [1.05, 0], [1.35, 8]], look: [[0, .3, -.1], [1.05, .3, -.1], [1.15, .2, .8]], emo: 'neutral' });
    du(k, { welt: [3.05, 10.0, 0], blick: [[0, -112], [.9, -140]], legs: [[0, 'sit'], [.2, 'crouch'], [.62, 'oneleg']], seat: 74, arms: [[0, 'lap'], [.3, 'balance']], lean: [[0, 8], [.5, 10], [.95, 0]], look: [[0, 0, 0], [1.2, 0, 0], [1.3, 0, 1]], pitch: [[0, 0], [1.15, 0], [1.45, .7]], noblink: true });
  });
  // 3 Beide Fuesse
  S([1, 'Auf', 2], 'markt_b', { fahrt: 'markt_bz3' }, k => {
    k.freeze(true); const b = k.w('beiden') + .08; k.weg(.5); k.sfx('thud', b, .9); k.shake(b, .2, 7);
    du(k, { welt: [2.88, 9.9], blick: -100, legs: [[0, 'oneleg'], [b - .26, 'stand']], arms: { L: [.7, .3, 'open'], R: [.7, .3, 'open'] }, noidle: true });
    const q = k.p3(2.98, 9.8, 0); k.fx('dust', { x: q.x + 50, y: q.y, t0: b, s: 1.4, free: true });
  });
  // 4 Zwoelf Leute
  S(2, 'markt_c', { fahrt: 'markt_bz2' }, k => {
    k.freeze(true); k.weg(0.4); platzC(k); k.actor('jule14', { welt: [-4.6, -2.2], blick: 60, ruhig: true, ...WATTE });
    opa(k, { welt: [3.0, 7.2], blick: -112, kopf: [[0, 0], [.7, 0], [1.1, 26]], weich: 1.5 }); du(k, { welt: [.95, 7.1], blick: -108, arms: [[0, 'down'], [.7, 'hips']], weich: 1.5 }); Z.noch(k, 12); k.sfx('ding', 0, .4);
  });
  // 5 Du traegst, Opa haelt
  S([2, 'Du'], 'markt_a', { fahrt: 'markt_bz4' }, k => {
    k.freeze(true); const h = k.w('hält'); k.weg(.29); k.schaerfe(4, 4); platz(k, ['m22', 'zwilling1', 'zwilling2']);
    k.sfx('streng', .1, .6); k.sfx('knock', h, .8); k.shake(h, .16, 5);
    trag(k, 'm22', { u: EASE.io(Math.min(1, k.t / .4)), who: { arms: 'wave' }, st: { welt: [-1.0, -3.35], dreh: 28, look: [.4, 0], lean: -4 } });
    opa(k, { welt: [.88, -3.3], dreh: [[0, -12], [h, 6]], dy: [[0, -22], [h - .08, -28], [h, 0, 'in']], crouch: [[h, 0], [h + .09, .4], [h + .32, 0]], emo: [[0, 'neutral'], [h, 'deadpan']], zitter: k.t > h ? .12 : 0, noblink: true });
  });
  // 6 Doppelt so schnell: hin, her, hin. Opas Kopf kommt mit
  S(3, 'markt_a', { fahrt: 'markt_bz4' }, k => {
    k.freeze(true); k.weg([.0, .57, 'lin']); const a = .92, b = 1.02, c = 1.62, d = 1.7; platz(k, k.t < 1.5 ? ['m22', 'zwilling1', 'zwilling2', 'brandt'] : ['m22', 'm24', 'zwilling1', 'zwilling2', 'brandt']);
    [0, b, d].forEach(q => k.sfx('whoosh2', q + .1, .7)); for (let i = 0; i < 14; i++) k.sfx('thud', i * .175, .16); k.sfx('plopp', a, .5); k.sfx('plopp', 2.4, .5);
    opa(k, { welt: [.1, -.9], blick: -90, kopf: [[0, -50], [a, 50, 'lin'], [b, 50], [c, -50, 'lin'], [d, -50], [k.d, 40, 'lin']], emo: 'deadpan', noblink: true });
    const w = [k.kf([[0, -2.9], [a, 3.4, 'lin'], [b, 3.4], [c, -3.3, 'lin'], [d, -3.3], [k.d, 3.2, 'lin']]), -2.9];
    if (k.t < a) trag(k, 'm22', { who: { arms: 'wave' }, st: { welt: w, dreh: 72, legs: 'run', freq: 4.2, lean: 8 } }); else if (k.t > b && k.t < c) du(k, { welt: w, dreh: -80, legs: 'run', freq: 4.4, arms: 'run', lean: -8 }); else if (k.t >= d) trag(k, 'm24', { who: { arms: 'eat', emo: 'curious' }, st: { welt: w, dreh: 72, legs: 'run', freq: 4.2, lean: 8 } });
    Z.noch(k, 12, 11, a);
  });
  // 7 Der Karussellmann
  S([3, 'Der'], 'markt_a', { fahrt: 'markt_bz6' }, k => {
    k.freeze(true); k.weg(0.35); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.05]]); k.schaerfe(5, 4); const h = .5, u = EASE.io(Math.min(1, Math.max(0, (k.t - h) / .4))); k.sfx('streng', h, .6);
    const w = k.t < h ? [k.kf([[0, 2.2], [.3, 2.95, 'lin']]), k.kf([[0, -1.6], [.3, -1.75, 'lin']])] : [k.kf([[.95, 2.95], [1.7, 4.1, 'in']]), -1.75];
    if (k.t < h) { k.actor('karussell', { welt: [3.9, -1.75], dreh: 0, ruhig: true, emo: 'joy', arms: 'wave' }); du(k, { welt: w, dreh: 60, legs: [[0, 'walk'], [.3, 'stand']], freq: 3, arms: [[0, 'walk'], [.25, { L: [.1, .4, 'open', 0, 'front', undefined, .9], R: [.1, .4, 'open', 0, 'front', undefined, .9] }]] }); }
    else trag(k, 'karussell', { u, sx: 285, who: { arms: 'wave' }, st: { welt: w, dreh: [[.5, 60], [.9, 60], [1.2, 78]], legs: k.t > .95 ? 'walk' : 'stand', freq: 2.8 } }); Z.noch(k, 10, 9, h + .2);
  });
  // 8 Die Zwillinge: unter jedem Arm einer
  S([3, 'Die', 1], 'markt_a', { fahrt: 'markt_bz8' }, k => {
    k.freeze(true); k.weg(.5); platz(k, ['m22', 'm24', 'karussell', 'zwilling1', 'zwilling2']); k.sfx('squeak', .1, .4);
    du(k, { welt: [.35, k.kf([[0, -.4], [k.d, -2.9, 'lin']])], dreh: 0, legs: 'walk', freq: 2.4, emo: 'deadpan', noblink: true, look: [[0, 0, 0], [.8, 0, 0], [.9, -.6, .2]], arms: { L: [.2, .5, 'fist', 0, 'front'], R: [.2, .5, 'fist', 0, 'front'] }, mid: c => { for (const [n, d] of [['zwilling1', -1], ['zwilling2', 1]]) steif(k, c, n, d * 78, -100, d * 88, { emo: 'laugh', arms: 'cheer' }); } }); Z.noch(k, 9, 7, .35);
  });
  // 9 Herr Brandt
  S([3, 'Herr'], 'markt_d', { fahrt: 'markt_bz9' }, k => {
    k.freeze(true); k.weg(.1); k.schaerfe(4.5, 4); kapelle(k); k.actor('brandt', { welt: [-1.2, -1.15], blick: -62, ruhig: true, emo: 'annoyed', arms: 'crossed' });
    du(k, { welt: [-1.55, -2.1], zu: [-1.2, -1.15], look: [[0, .2, -.3], [.4, .2, -.3], [.5, .2, 1]], pitch: [[0, -.1], [.4, -.1], [.7, .6]], arms: 'hips', noblink: true });
  });
  // 10 ... die Schnuersenkel. Die Finger zucken. Nein.
  S([3, 'Schnürsenkel'], 'markt_d', { fahrt: 'markt_bz10' }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(3.4, 4); const l = k.w('lässt') + .1; k.sfx('squeak', .3, .2); k.sfx('swish', l, .4);
    k.actor('brandt', { welt: [-1.68, -.92], dreh: 6, ruhig: true, emo: 'annoyed', arms: 'crossed' }); k.prop('zuzweit_senkel', { welt: [-1.66, -.98], free: true, s: 1.25, schatten: 0 });
    du(k, { welt: [-2.54, -1.35], dreh: [[0, 52], [l + .2, 52], [l + .75, 8]], legs: 'crouch', crouch: .5, look: [[0, .5, .8], [l + .1, .5, .8], [l + .2, 0, 0]], pitch: [[0, .5], [l + .1, .5], [l + .5, 0]], emo: 'neutral', noblink: true, arms: [[0, { L: [.2, .5, 'open', 0, 'front', undefined, .9], R: [.2, .85, 'relax'] }], [l, { L: [-.1, .45, 'fist', 0, 'front'], R: [-.1, .5, 'fist', 0, 'front'] }]] });
  });
  // 11 Akkordeon: Opas Vorschlag
  S(4, 'markt_d', { fahrt: 'markt_bz11' }, k => {
    k.freeze(true); const n = k.w('kannst'); k.weg(0.4); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.05]]); k.schaerfe(4.5, 4); k.sfx('streng', .15, .5); klappern(k, .4, k.d, .1, 5); kapelle(k, ['akkordeon']);
    k.actor('akkordeon', { welt: [-4.35, -.95], dreh: 8, ruhig: true, tilt: -6, ...AKK });
    du(k, { welt: [-4.98, -1.35], dreh: 58, legs: [[0, 'lunge'], [n, 'stand']], lean: [[0, 8], [.5, 13], [.9, 7], [n, 0]], arms: [[0, { L: [.1, .3, 'open', 0, 'front', undefined, .95], R: [.1, .3, 'open', 0, 'front', undefined, .95] }], [n + .1, 'down']], look: [[0, .2, .2], [n - .1, .2, .2], [n, .5, 0]], emo: [[0, 'strain'], [n - .05, 'neutral']] });
    opa(k, { welt: [-3.55, -.75], dreh: -42, emo: 'deadpan', look: [-.4, .1], noblink: true }); Z.noch(k, 3);
  });
  S(5, 'markt_d', { fahrt: 'markt_bz11' }, k => { k.freeze(true); k.weg(.9); k.schaerfe(2.4, 6);
    k.actor('akkordeon', { welt: [-3.6, -.6], dreh: -10, ruhig: true, tilt: -6, ...AKK }); du(k, { welt: [-4.05, -1.75], dreh: 42, look: [.5, 0], emo: 'annoyed', noblink: true, arms: 'hips' }); });
  S(6, 'markt_d', { fahrt: 'markt_bz11' }, k => { k.freeze(true); k.weg(.12); k.schaerfe(2.4, 6); const e = k.le(6); k.sfx('tick', e + .1, .3);
    opa(k, { welt: [-3.5, -2.02], dreh: -38, kopf: [[0, 0], [e, 0], [e + .4, 40]], look: [[0, -.5, 0], [e - .05, -.5, 0], [e + .08, .7, -.4]], emo: 'deadpan', noblink: true }); });
  // 14 Beim vorletzten: die Kruecken zittern
  const TU = { emo: 'happy' };
  S(7, 'markt_a', { fahrt: 'markt_bz4' }, k => {
    k.freeze(true); const s = .8; k.weg(0.8); klappern(k, .5, k.d, .2); k.actor('jule14', { welt: [-4.6, -2.2], blick: -50, ruhig: true, ...WATTE });
    opa(k, { welt: [1.95, -2.7], dreh: -28, zitter: 1.1, emo: 'neutral', look: [-.4, .3] });
    trag(k, 'tuba', { kopf: -1, who: TU, st: { welt: [k.kf([[0, -1.6], [s, .55, 'out']]), -2.9], dreh: 55, legs: k.t < s ? 'walk' : 'stand', freq: 2.2, look: [[0, .2, 0], [s, .4, 0], [s + .1, .4, .9]] } }); Z.noch(k, 2);
  });
  S([7, 'seine'], 'markt_a', { fahrt: 'markt_bz15' }, k => { k.freeze(true); k.weg(.5); klappern(k, 0, k.d, .6, 9); k.sfx('creak', .2, .5);
    const j = Math.sin(k.t * 40) * 3; opa(k, { welt: [2.4, -2.3], dreh: -8, zitter: 1.6 }); for (const d of [-1, 1]) { const q = k.p3(2.4 + d * .42, -2.3, .06); k.draw(c => { for (let i = 0; i < 3; i++) line(c, [[q.x + d * (i * 18 + j), q.y - 14 - i * 24], [q.x + d * (24 + i * 18 + j), q.y - i * 24]], 7, '#ffffff'); }, true); } });
  S(8, 'markt_d', { fahrt: 'markt_bz9' }, k => { k.freeze(true); k.weg(1); k.schaerfe(2.6, 6); kapelle(k, ['akkordeon', 'tuba', 'trommel']);
    trag(k, 'tuba', { kopf: -1, x: -10, who: TU, st: { welt: [-.95, -2.5], dreh: 46, look: [.5, .1], emo: 'worried', noblink: true } }); });
  S(9, 'markt_a', { fahrt: 'markt_bz6' }, k => { k.freeze(true); k.weg(.0); k.schaerfe(2.6, 6); klappern(k, 0, k.d, .3, 8);
    opa(k, { welt: [2.02, -3.2], dreh: -40, look: [-.5, 0], zitter: .9, emo: [[0, 'strain'], [.35, 'deadpan']], noblink: true }); });
  S(10, 'markt_d', { fahrt: 'markt_bz9' }, k => { k.freeze(true); k.weg(0.4); klappern(k, 0, k.d, .22); const s = k.w('Stunde');
    trag(k, 'tuba', { kopf: -1, who: TU, st: { welt: [-1.35, -2.3], dreh: 34, look: [.5, 0], emo: 'annoyed', noblink: true } });
    opa(k, { welt: [.47, -2.2], dreh: -140, kopf: [[0, 0], [s, 0], [s + .4, 50]], look: [[0, 0, 0], [s, .6, -.3]], zitter: 1, weich: 2.5 }); });
  S(11, 'markt_a', { fahrt: 'markt_bz6' }, k => { k.freeze(true); k.weg(0.75); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.05]]); k.schaerfe(2.6, 6); const e = k.le(11); klappern(k, 0, k.d, .22, 8); k.sfx('drip', e + .15, .5);
    const o = opa(k, { welt: [2.52, -3.35], dreh: -30, look: [[0, -.4, 0], [e, -.4, 0], [e + .1, .5, .1]], zitter: .8, emo: 'deadpan', noblink: true });
    k.prop('zuzweit_tropfen', { at: [o.head[0] + .62 * o.r, o.head[1] - .4 * o.r, 420], dy: [[e, 0], [e + .5, 120, 'in']], free: true, alpha: [[e - .3, 0], [e - .2, 1], [e + .4, 1], [e + .5, 0]] }); });
  // 20 Jule, ganz allein auf dem leeren Platz
  S(12, 'markt_d', { fahrt: 'markt_bz20' }, k => {
    k.freeze(true); const g = k.w('Letzte') - .1; k.weg(0.35); k.sfx('heart', .4, .35);
    if (k.t < g) { k.actor('jule14', { welt: [-4.35, -2.35], dreh: -10, ruhig: true, ...WATTE }); du(k, { welt: [[0, -6.3, -3.9], [g - .15, -5.0, -2.75, 'lin']], dreh: 66, legs: [[0, 'walk'], [g - .15, 'stand']], freq: 1.7, look: [.3, 0], arms: [[0, 'walk'], [g - .3, { L: [.2, .5, 'open', 0, 'front', undefined, .8], R: [.2, .5, 'open', 0, 'front', undefined, .8] }]] }); }
    else trag(k, 'jule14', { u: EASE.io(Math.min(1, (k.t - g) / .7)), rot: 74, sx: 190, who: { ...WATTE, dreh: -10 }, st: { welt: [-5.0, -2.75], dreh: 60, look: [.3, .5] } }); Z.noch(k, 1);
  });
  // 21 Sie lacht noch
  S([12, 'Sie'], 'markt_d', { fahrt: 'markt_bz20' }, k => { k.freeze(true); k.weg(1); k.schaerfe(2.6, 6);
    trag(k, 'jule14', { rot: 66, x: 10, ty: -225, who: WATTE, st: { welt: [[0, -3.85, -3.95], [k.d, -3.35, -3.65, 'lin']], dreh: 48, legs: 'walk', freq: 1.4, look: [.4, .7], pitch: .25, lean: -3 } }); });
  // 22 Ganz vorsichtig ins Blumenbeet
  S([12, 'Du', 2], 'markt_e', { fahrt: 'markt_bz22' }, k => {
    k.freeze(true); k.weg(.5); k.cam([[0, 940, 545, 1.02], [k.d, 1000, 545, 1.09]]); const s = k.w('vorsichtig'), z = k.w('Blumenbeet') + .1, D0 = [8.82, -5.98], q = EASE.io(Math.min(1, Math.max(0, (k.t - s) / (z - s)))); k.sfx('ding', z, .4);
    if (k.t < s) trag(k, 'jule14', { rot: 74, who: WATTE, st: { welt: D0, dreh: 55, look: [.3, .4] } });
    else { const w = [D0[0] + .22 + (BEET[0] - D0[0] - .22) * q, D0[1] - .22 + (BEET[1] - D0[1] + .22) * q, .13], p = k.p3(...w); k.actor('jule14', { welt: w, dreh: -8, ruhig: true, ...WATTE, rot: 74 * (1 - EASE.io(Math.min(1, q * 1.5))), dy: -p.ppm * .3 * Math.sin(Math.PI * Math.min(1, .3 + q * .7)), schatten: q });
      du(k, { welt: D0, dreh: 55, look: [.4, .2], lean: [[s, 0], [s + .4, 9], [z + .1, 9], [z + .5, 0]], arms: [[0, { L: [.1, .35, 'open', 0, 'front', undefined, .95], R: [.1, .35, 'open', 0, 'front', undefined, .95] }], [z + .1, 'down']] }); }
  });
  // 23 Durchzaehlen
  S([12, 'zählst'], 'markt_e', { fahrt: 'markt_bz23', off: -.15 }, k => {
    k.freeze(true); const z = k.w('Dreiundvierzig'); k.weg([[0, .02], [.35, .06, 'lin'], [z - .1, 1, 'io']]); const r = reihen(k);
    ['zwilling1', 'zwilling2', 'brandt'].forEach((n, i) => { const t = .62 + i * .2; k.fx('mark', { at: [r[n].head[0], r[n].top - 26], ch: String(40 + i), t0: t, dur: .45, size: 84, rot: 3, free: true }); k.sfx('tick', t, .6); });
    const j = juleBeet(k); du(k, { welt: [9.35, -4.55], dreh: [[0, -60], [z - .1, 40]], look: [.4, 0], arms: 'point', emo: 'neutral' });
    k.fx('mark', { at: [j.head[0], j.top - 40], ch: '43', t0: z, size: 120, rot: 3, free: true }); k.sfx('ding', z, .7);
  });
  // 24 Die Bergstrasse hoch
  S(13, 'markt_b', { fahrt: 'markt_bz24' }, k => {
    k.freeze(true); k.weg(.5); k.sfx('whoosh2', 0, .6); for (let i = 0; i < 9; i++) k.sfx('thud', i * .15, .22); const y = k.kf([[0, 8.4], [k.d, 20, 'lin']]);
    du(k, { welt: [k.kf([[0, 1.9], [k.d, 1.6, 'lin']]), y, H(y)], blick: 90, legs: 'run', freq: 4.2, arms: 'run', lean: 3 });
  });
  // 25 Rollstuhl holen
  S([13, 'und'], 'markt_c', { fahrt: 'markt_bz25' }, k => {
    k.freeze(true); k.weg(.5); const g = .7, w = 1.0; for (let i = 0; i < 5; i++) k.sfx('thud', i * .15, .25); k.sfx('metal', g, .5); k.sfx('whoosh2', w, .7);
    const y = k.kf([[w, 34.2], [k.d, 28.5, 'in']]), yd = k.t < w ? k.kf([[0, 30], [.55, 34.9, 'lin']]) : y + .72, xd = k.kf([[0, .9], [.45, .75, 'lin'], [w - .1, .1]]);
    if (k.t < .45) du(k, { welt: [xd, yd, H(yd)], blick: 88, legs: 'run', freq: 4.2, arms: 'run' });
    k.prop('wheelchair', { welt: [.1, y, H(y)], blick: -90, breit: .42, free: k.t >= g });
    if (k.t >= .45) du(k, { welt: [xd, yd, H(yd)], blick: k.kf([[.45, 90], [.8, 270, 'io']]), legs: k.t < w ? 'stand' : 'run', freq: 4.2, arms: k.t < g ? 'run' : GRIFF, lean: 0 });
  });
  // 26 Opa wartet an der Hecke
  S([13, 'Opa'], 'markt_e', { fahrt: 'markt_bz26' }, k => {
    k.freeze(true); k.weg(0.45); reihen(k); klappern(k, 0, k.d, .22, 7);
    opa(k, { welt: HO, dreh: 8, kopf: [[0, 0], [.7, 0], [1.2, -58], [2.0, -58], [2.4, 0]], look: [[0, 0, 0], [.8, -.6, 0], [2.0, -.6, 0], [2.2, 0, .3]], zitter: .7 });
  });
  // 27 Sein Bein zittert, die Kruecken klappern; Kamera steigt zum Gesicht
  S([13, 'Sein'], 'markt_e', { fahrt: 'markt_bz27' }, k => {
    k.freeze(true); const h = k.w('Krücken') + .35; k.weg([[0, 0], [h - .2, .06, 'lin'], [h + .7, 1, 'io']]); k.schaerfe(2.4, 5); klappern(k, 0, k.d, .6, 10); k.sfx('creak', .4, .5); k.sfx('heart', h + .5, .5); reihen(k);
    const j = Math.sin(k.t * 47) * 4; opa(k, { welt: HO, dreh: 6, zitter: 1.6, dx: j, crouch: .1 + .06 * Math.sin(k.t * 31), emo: [[0, 'strain'], [h + .55, 'neutral']], look: [0, .1] });
  });
  // 28 Der Stuhl kommt
  S([13, 'Du', 2], 'markt_e', { fahrt: 'markt_bz26' }, k => {
    k.freeze(true); const a = .9, y = k.kf([[0, 4.2], [a, HS[1], 'out']]); k.weg(0.55); k.schaerfe(4, 3); k.sfx('whoosh', 0, .6); k.sfx('skid', .45, .5); klappern(k, 0, k.d, .35, 8); reihen(k);
    du(k, { welt: [HD[0], y + .9], blick: -90, legs: [[0, 'run'], [a - .1, 'stand']], freq: 3.6, lean: [[0, 10], [a, -8], [a + .35, 0]], arms: GRIFF, look: [.2, .1] }); stuhl(k, [HS[0], y], { wheel: -y * 3 });
    opa(k, { welt: HO, dreh: 10, kopf: [[0, 0], [.6, 0], [1.1, -62]], look: [[0, 0, .2], [.6, -.5, 0]], zitter: 1.1, noblink: true });
  });
  // 29 Die Bremse. Zweimal.
  S([13, 'Du', 3], 'markt_e', { fahrt: 'markt_bz26' }, k => {
    k.freeze(true); k.weg(1); k.schaerfe(.5, 14); const a = k.w('an') + .02, b = k.w('Zweimal') + .22, u = k.kf([[0, 0], [a - .14, 0], [a, 1, 'in'], [b - .3, 1], [b - .16, .72], [b, 1.12, 'in'], [b + .1, 1]]); k.sfx('click', a, 1); k.sfx('metal', a, .3); k.sfx('click', b, 1); k.sfx('metal', b, .4); k.shake(a, .14, 5); k.shake(b, .16, 7);
    k.draw(c => { c.fillStyle = 'rgba(28,60,110,.28)'; c.fillRect(-100, -100, 2200, 1300); }, true); k.prop('zuzweit_bremse', { at: [900, 760, 400], k: u, free: true });
    k.draw(c => { const an = -.62 + 1.12 * u, off = k.kf([[0, -300], [.35, 0, 'out'], [9, 0]]), hx = 900 + 300 + Math.sin(an) * 330 + off, hy = 760 - 240 - Math.cos(an) * 330 + off * .3; tube(c, [-120, -40], [420, -60 + hy * .3], [hx - 96, hy - 26], 150, '#1f9d8f'); c.save(); c.translate(hx, hy); c.scale(2.7, 2.7); hand(c, 'grip', 0, 0, .25, -1, 1.15, '#e9b48a'); c.restore(); }, true);
  });
  // 30 Setz dich hin, Opa.
  const drei = (k, o = {}, d = {}) => { du(k, { welt: HD, blick: -90, arms: GRIFF, look: [.2, 0], noblink: true, ...d }); stuhl(k, HS); return opa(k, { welt: HO, dreh: 12, kopf: -60, look: [-.4, 0], zitter: .9, noblink: true, ...o }); };
  S(14, 'markt_e', { fahrt: 'markt_bz26' }, k => { k.mood('gross'); k.freeze(true); k.weg(0.88); reihen(k); klappern(k, 0, k.d, .12, 6); drei(k); });
  S(14, 'markt_e', { fahrt: 'markt_bz27', off: 1.5 }, k => { k.freeze(true); k.weg(1); k.schaerfe(2.4, 5); reihen(k); k.sfx('heart', .15, .4); opa(k, { welt: HO, dreh: -14, kopf: -28, look: [-.5, 0], zitter: .7, noblink: true }); });
  S(15, 'markt_e', { fahrt: 'markt_bz32' }, k => { k.freeze(true); k.weg(.5); k.schaerfe(2.2, 5); reihen(k); du(k, { welt: [8.95, 1.72], dreh: 42, look: [.4, 0], arms: GRIFF, noblink: true, emo: [[0, 'neutral'], [k.w('gemütlicher') + .1, 'smile']] }); });
  S(15, 'markt_e', { fahrt: 'markt_bz27', off: 1.25 }, k => { k.freeze(true); k.weg(1); k.schaerfe(2.4, 5); k.cam([960, 520, 1.12]); reihen(k); k.sfx('heart', .1, .4); opa(k, { welt: HO, dreh: -14, kopf: -28, look: [[0, -.5, 0], [.4, -.5, 0], [.5, -.2, .5]], zitter: .4, emo: [[0, 'neutral'], [.3, 'smile']] }); });
  // 34 Noch einmal ueber den stillen Platz
  S(16, 'markt_d', { fahrt: 'markt_bz34' }, k => {
    k.freeze(true); k.weg(0.5); k.sfx('wind', 0, .35); k.prop('pigeon', { welt: [1.6, 3.6], hoch: 3.0, fly: 1, s: 1.3, schatten: 0 }); k.prop('pigeon', { welt: [2.4, 1.2], hoch: 2.5, fly: 1, s: 1.2, seed: 2, schatten: 0 });
    k.prop('balloon', { welt: [.5, 2.0], hoch: 2.4, color: '#ff5d73', schatten: 0 }); k.prop('balloon', { welt: [-1.5, 4.4], hoch: 3.4, color: '#ffd23e', seed: 2, schatten: 0 });
    opa(k, { welt: [5.5, -1.25], dreh: 172, kopf: [[0, -28], [1.9, 24, 'io']], zitter: .4 });
  });
  // 35 Zwei Zentimeter
  S([16, 'Dann'], 'markt_e', { fahrt: 'markt_bz27' }, k => {
    k.freeze(true); k.weg(.77); k.schaerfe(2.4, 5); reihen(k); const h = k.w('hebt') + .1, z = k.w('Zwei'), lift = k.kf([[h, 0], [h + .7, .2, 'io']]), auf = k.t > h - .12; k.sfx('tick', z, .7); klappern(k, 0, h, .15, 6);
    opa(k, { welt: HO, dreh: 4, zitter: .1, look: [[0, 0, 0], [h, -.3, .7]], pitch: [[h, 0], [h + .4, .3]], noblink: true, arms: { L: [.36 + lift * .3, .64 - lift, auf ? 'palm' : 'fist', 0, 'front'], R: [.34, .66, 'fist', 0, 'front'] }, hold: { R: { p: 'crutch', under: true, len: 212, worn: 1, rot: -5 } }, mid: c => { c.save(); c.translate(-144, -192); c.rotate(.09); P.draw(c, 'crutch', { len: 212, worn: 1 }); c.restore(); } });
    k.text('2 cm', { at: [400, 760], size: 110, t0: z, t1: z + 1.6, color: '#ffd23e', rot: -4 });
  });
  // 36 Und setzt sich
  S(17, 'markt_e', { fahrt: 'markt_bz26' }, k => {
    k.freeze(true); k.weg(0.78); reihen(k); k.sfx('creak', .9, .35); const s = 1.25;
    du(k, { welt: HD, blick: -90, arms: GRIFF, look: [.2, .3], noblink: true }); k.prop('zuzweit_stuhlhinten', { welt: HS, blick: -90, free: true, breit: .42 });
    opa(k, { welt: [k.kf([[.2, 8.62], [s, 8.58, 'io']]), k.kf([[.2, .02], [s, HS[1] - .06, 'io']])], dreh: [[0, 50], [.6, 78]], legs: [[0, 'amputee'], [s - .2, 'amputeesit']], seat: 168, crouch: [[.3, 0], [s - .1, .5]], lean: [[0, 0], [.7, 12, 'io'], [s + .2, 2, 'io']], zitter: k.t < 1 ? .6 : .1, emo: [[0, 'neutral'], [s + .3, 'calm']], schatten: .4 });
    k.prop('zuzweit_stuhlvorn', { welt: HS, blick: -90, free: true, schatten: 0 });
  });
};
