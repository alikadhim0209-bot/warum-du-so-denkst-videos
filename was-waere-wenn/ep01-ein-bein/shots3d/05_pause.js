// Kapitel 5, Version 2 – Die Pause kommt manchmal von allein: Keks, Auto, Topf. Und Opa schnauft.
// Echte Kamera: sets/fahrten/strasse.py, kueche.py, kinderzimmer.py, flur.py (pau*). Das Auto ist ein 3D-Auto in der Kulisse;
// nur wo es faehrt (Einstellung 6, 17), wird sein Bild (build/fahrten/strasse_pau11/auto.png) verschoben.
// Strasse: DU steht bei D, Kuehler bei x = 0 (genau ein Meter), Opas Fenster oben rechts: von dort kommt der blaue Kreis.
const { spawnSync } = require('child_process'), path = require('path'), { createCanvas, ImageData } = require('@napi-rs/canvas');
module.exports = (S, { P, shape, line, rr, ell, poly, smooth, col, INK, Look, rnd }) => {
  // ---------- Requisiten ----------
  const nudelform = (w, h) => [[-w, h * .5], [-w * .35, -h], [w * .3, h], [w, -h * .4]];
  P.reg('pau_nudel', (c, o) => { const q = nudelform(o.w || 46, o.h || 24), f = z => { z.moveTo(...q[0]); z.bezierCurveTo(...q[1], ...q[2], ...q[3]); }; c.lineCap = 'round'; c.beginPath(); f(c); c.strokeStyle = col(INK); c.lineWidth = 13 + 13 * Look.strich; c.stroke(); c.beginPath(); f(c); c.strokeStyle = col('#ffe08a'); c.lineWidth = 14; c.stroke(); });
  P.reg('pau_tropfen', (c, o) => shape(c, ell(0, 0, 11, 13), '#bfe9ff', { lw: 5, sh: false }));
  P.reg('pau_topf', (c, o, t) => { P.draw(c, 'pot', {}, t); shape(c, ell(0, -96, 78, 17), '#8f2f28', { lw: 8, sh: false }); for (let i = 0; i < 4; i++) { const x = -46 + i * 30; line(c, [[x, -94], [x - 8, -118 - (i % 2) * 12], [x + 12, -104]], 19); line(c, [[x, -94], [x - 8, -118 - (i % 2) * 12], [x + 12, -104]], 9, '#ffe08a'); } });
  P.reg('pau_teller', (c, o) => { shape(c, ell(0, 0, 60, 14), '#ffffff', { lw: 7, shW: 8 }); if (o.leer) return; shape(c, smooth([[-40, -3], [-31, -26], [0, -36], [31, -26], [40, -3], [0, 5]]), '#ffe08a', { lw: 7, shW: 10 }); for (const x of [-20, -3, 14]) line(c, [[x - 9, -8], [x, -21], [x + 12, -9]], 4, '#d99a2e'); shape(c, ell(3, -33, 14, 10), '#e8453c', { lw: 5, sh: false }); });
  P.reg('pau_kelle', c => { line(c, [[0, 46], [0, -96]], 9 + 10 * Look.strich); line(c, [[0, 46], [0, -96]], 9, '#b98046'); shape(c, ell(0, -112, 21, 27), '#b98046', { lw: 7, shW: 9 }); });
  // Kinderzeichnung: zwei Balken. u = 0..1 wird gemalt
  P.reg('pau_blatt', (c, o) => { shape(c, rr(-62, -78, 124, 156, 6), '#fffdf2', { lw: 6, shW: 8 }); const u = o.u === undefined ? 1 : o.u; for (const [d, a] of [[-1, 0], [1, .5]]) { const h = 92 * Math.max(0, Math.min(1, (u - a) * 2)); if (h > 2) shape(c, rr(d * 23 - 13, -48, 26, h, 6), '#3f9be8', { lw: 5, sh: false }); } if (o.pin) shape(c, ell(0, -66, 9, 9), '#e8453c', { lw: 5, sh: false }); });
  const pausezeichen = (c, h) => { for (const d of [-1, 1]) shape(c, rr(d * h * .27 - h * .14, -h / 2, h * .28, h, h * .06), '#ffffff', { lw: h * .06 + 3, shW: h * .06 }); };

  // ---------- Auto ----------
  const AX = -2.04, AY = -.85, D = [1.0, -.85], B = [2.0, .25], BIRD = [-.25, .6, 0], bilder = {};
  const autobild = f => bilder[f] || (bilder[f] = (() => { // PNG einmal lesen (gleichzeitig), dazu die Pause-Fassung wie in core.variant
    const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(__dirname, '../../build/fahrten', f, 'auto.png'), '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 2 ** 28 }), q = new Uint8ClampedArray(r.stdout.buffer, r.stdout.byteOffset, 1920 * 1080 * 4), a = createCanvas(1920, 1080), b = createCanvas(1920, 1080);
    a.getContext('2d').putImageData(new ImageData(q, 1920, 1080), 0, 0); const p = new Uint8ClampedArray(q);
    for (let i = 0; i < p.length; i += 4) { const R = p[i], G = p[i + 1], C = p[i + 2], l = .3 * R + .55 * G + .15 * C; p[i] = (l * .66 + 22) * .86 + R * .14; p[i + 1] = (l * .82 + 38) * .86 + G * .14; p[i + 2] = (l * .92 + 66) * .86 + C * .14; }
    b.getContext('2d').putImageData(new ImageData(p, 1920, 1080), 0, 0); return [a, b]; })());
  const fahrer = (k, o = {}) => k.actor('autofahrer', { welt: [AX - .34 + (o.x || 0), AY + .36, .5], s: .56, free: false, blick: 0, look: [0, .1], emo: 'shocked', arms: { L: [.05, .42, 'fist', 0, 'front', undefined, .8], R: [.05, .42, 'fist', 0, 'front', undefined, .8] }, legs: 'sit', noblink: true, ruhig: true, schatten: 0, ...o });
  // Auto in einer stehenden Kamera, um x Meter verschoben; zug = Meter je Bild (verwischt)
  const auto = (k, f, x = 0, zug = 0) => {
    const c = k.ctx, a = k.p3([AX, AY, 0]); if (k.rec) return; const im = autobild(f)[k.frozen ? 1 : 0], n = Math.abs(zug) > .02 ? 7 : 1;
    if (Math.abs(x) < 6) fahrer(k, { x });
    for (let i = 0; i < n; i++) { const b = k.p3([AX + x - zug * .6 * i / n, AY, 0]), s = b.ppm / a.ppm; c.save(); c.globalAlpha = 1 / (i + 1); c.translate(b.x, b.y); c.scale(s, s); c.translate(-a.x, -a.y); c.drawImage(im, 0, 0); c.restore(); }
  };
  const vogel = k => k.prop('pigeon', { welt: BIRD, hoch: 2.38, fly: 1, seed: 1, rot: -8, s: 1.15, schatten: 0 });
  const opaFenster = k => k.actor('opasteht', { welt: [3.95, 7.95, 2.75], free: false, schatten: 0, blick: -100, ruhig: true, noblink: true, look: [-.2, .6], emo: 'neutral', legs: 'amputee', arms: { L: [.5, -.12, 'open', 0, 'front'], R: [.3, .9, 'relax'] } });
  const ball = (k, o = {}) => k.prop('ball', { welt: B, hoch: .12, s: 1.05, rot: 40, breit: .14, ...o });
  const LOCKER = { L: [.34, .7, 'relax'], R: [.34, .7, 'relax'] }; // die kurzen Beine: haengende Haende verdecken sonst die Schuhe
  const du = (k, o) => k.actor('du6', { ruhig: true, emo: 'neutral', arms: LOCKER, ...o });
  const UNTERM = { p: 'ball', s: 1.05, x: -8, y: 2, under: true }, TRAEGT = { L: [.12, .5, 'open', 0, 'front', undefined, .35], R: [.25, .9, 'relax'] };

  // ================= Kueche: Keks =================
  // 1 DU wirft einen Keks hoch, und er bleibt oben
  S(1, 'kueche_a', { fahrt: 'kueche_pau1' }, k => {
    const f = k.w('bleibt') + .06; k.trans('dissolve', .35); k.mood('neugierig'); k.freeze([[f, 99]], { from: [1700, 420] }); k.weg([.0, .18, 'lin']); k.schaerfe(3.4, 5);
    const h = k.wkf([[0, .82], [.12, .82], [.42, 1.3, 'out'], [.74, .82, 'in'], [1.02, .82], [f, 1.42, 'out']]);
    du(k, { welt: [-.12, .72], blick: -28, look: [[0, .35, -.1], [.3, .4, -.75], [.7, .35, 0], [1.05, .35, 0], [1.4, .4, -.9]], pitch: [[0, 0], [1.05, 0], [1.45, -.3]], emo: 'smile', noblink: true, arms: { L: [.2, .9, 'relax'], R: [.42, .4, 'palm', 0, 'front', undefined, .7] } });
    k.prop('cookie', { welt: [.5, .4], hoch: h, s: 1.25, rot: k.wkf([[0, 0], [1.02, 0], [f, 200, 'lin']]), dick: .03 });
    k.sfx('swish', .12, .3); k.sfx('plopp', .74, .3); k.sfx('swish', 1.04, .3);
  });
  // 2 Kamera zieht um den haengenden Keks; DU bedient sich
  S([1, 'auch'], 'kueche_a', { fahrt: 'kueche_pau1', off: -.05 }, k => {
    const g = k.w('stehen') - .1; k.freeze(true); k.weg([.18, 1, 'lin']); k.schaerfe(3.4, 5);
    du(k, { welt: [-.12, .72], blick: -28, look: [[0, .4, -.9], [g, .4, -.9], [g + .35, 0, 0]], pitch: [[0, -.3], [g, -.3], [g + .4, 0]], emo: [[0, 'neutral'], [g + .3, 'smug']], noblink: true, arms: [[0, { L: [.2, .9, 'relax'], R: [.42, .4, 'palm', 0, 'front', undefined, .7] }], [g - .32, { L: [.2, .9, 'relax'], R: [.95, -.62, 'grip', 0, 'front', undefined, .3] }], [g + .06, 'eat']], hold: k.t > g + .3 ? { R: { p: 'cookie', s: 1.25, y: -20, under: false } } : null });
    if (k.t < g + .3) k.prop('cookie', { welt: [[0, .5, .4], [g, .5, .4], [g + .3, .16, .4, 'io']], hoch: k.kf([[0, 1.42], [g, 1.42], [g + .3, .74, 'io']]), s: 1.25, rot: 200, dick: .03, free: k.t > g, schatten: k.t > g ? 0 : undefined });
    k.sfx('pop', g, .5); k.sfx('munch', g + .38, .6);
  });

  // ================= Strasse =================
  // 3 Lange Fahrt am Blumenkuebel vorbei: DU ist sechs
  S(2, 'strasse_a', { fahrt: 'strasse_pau1' }, k => {
    const y = Math.abs(Math.sin((k.t + .12) * 4.6)); k.mood('froehlich'); k.weg([.0, .92, 'lin']); k.schaerfe(4.2, 4);
    du(k, { welt: [.1, -2.95, .14], blick: -112, look: [.3, .5], pitch: .2, emo: 'smile', noblink: true, arms: { L: [.3, .7, 'relax'], R: [.3, .42 + (1 - y) * .3, 'palm', 0, 'front', undefined, .9] } });
    k.prop('ball', { welt: [.06, -3.42, .14], hoch: .12 + y * .46, s: 1.05, rot: k.t * 160, breit: .14 });
    k.text('6 JAHRE', { at: [230, 110], size: 74, t0: k.w('sechs') - .1, color: '#ffffff', rot: 0 }); for (const t of [.56, 1.24]) k.sfx('boing', t, .35);
  });
  // 4 Tief hinter DU: der Ball rollt weg
  S([2, 'Dein'], 'strasse_a', { fahrt: 'strasse_pau2' }, k => {
    const b = k.w('Ball') - .1; k.weg(.5); k.schaerfe(6, 3);
    const u = k.kf([[0, 0], [b, 0], [b + 1.9, 1, 'out']]), X = .42 + (B[0] - .42) * u, Y = -2.95 + (B[1] + 2.95) * u, auf = Y < -2.13;
    k.prop('ball', { welt: [X, Y, auf ? .14 : 0], hoch: .12 + k.kf([[0, .3], [b, 0, 'in'], [b + .2, .2, 'out'], [b + .4, 0, 'in'], [b + .52, .06, 'out'], [b + .64, 0, 'in']]), s: 1.05, rot: u * 1000, breit: .14 });
    du(k, { welt: [-.62, -2.95, .14], blick: [[0, 20], [b + .1, 20], [b + .7, 48, 'io']], look: [.4, .4], emo: 'neutral', arms: [[0, { L: [.2, .85, 'relax'], R: [.3, .5, 'palm', 0, 'front', undefined, .8] }], [b + .5, LOCKER]] });
    k.sfx('punch', b, .4); k.sfx('boing', b + .4, .4); k.sfx('boing', b + .64, .2);
  });
  // 5 Totale von oben, Kamera steht: DU rennt hinterher
  S([2, 'du', 2], 'strasse_a', { fahrt: 'strasse_pau3', off: -.05 }, k => {
    k.weg(.5); ball(k); const e = 1.35;
    du(k, { welt: [[0, -.2, -3.2, .14], [.42, .22, -2.3, .14, 'lin'], [.5, .27, -2.1, 0, 'lin'], [e, D[0], D[1], 0, 'lin']], blick: 60, legs: [[0, 'run'], [e, 'stand']], arms: [[0, 'run'], [e, LOCKER]], lean: [[0, 9], [e - .1, 9], [e + .15, 0]] });
    for (let i = 0; i < 7; i++) k.sfx('hop', .06 + i * .19, .3);
  });
  // 6 Von links: Blick des Autos, es rast auf DU zu
  S([2, 'Von'], 'strasse_a', { fahrt: 'strasse_pau4' }, k => {
    const l = k.w('links'); k.mood('spannung'); k.weg([.0, .84, 'lin']); k.schaerfe(9, 3); ball(k);
    du(k, { welt: D, blick: [[0, 40], [l, 40], [l + .42, 178, 'io']], legs: 'stand', look: [[0, .4, .5], [l, .4, .5], [l + .15, 0, 0]], emo: [[0, 'neutral'], [l + .4, 'surprised']], noblink: k.t > l, arms: LOCKER });
    k.sfx('engine', 0, .8); k.sfx('horn', l + .3, .8);
  });
  // 7 Seite, Kamera steht: Auto kommt ... und steht. Kreis aus Opas Fenster
  S([2, 'ein'], 'strasse_a', { fahrt: 'strasse_pau11', off: .02 }, k => {
    const F = k.w('bleibt') + .04, w = k.p3([3.95, 7.6, 4.2]); k.freeze([[F, 99]], { from: [w.x, w.y] }); k.weg(.5); k.schaerfe(9, 2);
    const X = t => t >= F ? 0 : t > F - .42 ? -1.5 * Math.pow((F - t) / .42, 1.7) : -1.5 - (F - .42 - t) * 9.5, x = X(k.wt), z = X(k.wt) - X(k.wt - .034);
    opaFenster(k); vogel(k); ball(k); auto(k, 'strasse_pau11', x, k.wt >= F - .01 ? 0 : z);
    if (k.wt > F - .4) for (const d of [-1.1, 1.1]) { const q = k.p3([AX + x + d, AY - .7, .05]); k.fx('dust', { free: false, x: q.x - 30, y: q.y, t0: F - .3, s: .8 }); }
    du(k, { welt: D, blick: [[0, 178], [F + .9, 178]], legs: 'stand', lean: [[0, 0], [F - .45, 0], [F - .2, -12, 'out'], [F + .75, -12], [F + 1.15, 0]], emo: [[0, 'surprised'], [F - .3, 'strain'], [F + .75, 'neutral']], noblink: true, arms: [[0, LOCKER], [F - .5, { L: [.35, -.05, 'open', 0, 'front', undefined, .9], R: [.35, -.05, 'open', 0, 'front', undefined, .9] }], [F + .85, LOCKER]] });
    k.sfx('skid', F - .45, .8); k.shake(F - .02, .25, 8);
  });
  const welt = (k, o = {}) => { k.freeze(true); if (o.opa !== 0) opaFenster(k); if (o.vogel !== 0) vogel(k); if (o.ball !== 0) ball(k); fahrer(k); };
  // 8 Lange Fahrt am stehenden Auto entlang bis zur Luecke: ein Meter
  S([3, 'Einen'], 'strasse_a', { fahrt: 'strasse_pau5' }, k => {
    const m = k.w('dir') - .2; welt(k, { opa: 0, vogel: 0 }); k.weg([.2, .97, 'lin']); k.schaerfe(9, 2);
    du(k, { welt: D, blick: 180, look: [[0, 0, .5], [m, 0, .5], [m + .1, 0, .1]], lean: [[0, 0], [m - .1, 0], [m + .35, 8, 'io']], emo: 'neutral', noblink: true, arms: [[0, LOCKER], [m, { L: [.2, .9, 'relax'], R: [.1, .3, 'point', 0, 'front', undefined, 1.2] }]] });
  });
  // 9 Einfach so: klopf, klopf. Hinter der Scheibe der Zeuge
  S([3, 'Einfach'], 'strasse_a', { fahrt: 'strasse_pau6' }, k => {
    const a = k.w('so') - .02, q = k.t > a - .05 && k.t < a + .55 ? Math.max(0, Math.sin((k.t - a + .05) * 11.4)) : 0; welt(k, { vogel: 0, opa: 0 }); k.weg([.0, 1, 'lin']); k.schaerfe(5, 3);
    du(k, { welt: [.46, -.86], blick: 176, look: [[0, 0, .3], [a + .6, 0, .3], [a + .7, 0, -.35]], emo: 'neutral', noblink: true, lean: -4, arms: { L: [.2, .9, 'relax'], R: [.1, .02 + q * .16, 'fist', 0, 'front', undefined, 1.05] } });
    for (const t of [a + .06, a + .6]) k.sfx('metal', t, .45);
  });
  // 10 Schwenk hoch: der Vogel auch. Dahinter Opas Fenster
  S([3, 'Der'], 'strasse_a', { fahrt: 'strasse_pau7' }, k => {
    const v = k.w('Vogel') - .25; welt(k); k.weg([[0, .1], [v, .14, 'lin'], [v + .7, 1, 'io']]); k.schaerfe(12, 2);
    du(k, { welt: D, blick: [[0, 178], [v, 178], [v + .5, 168]], look: [[0, 0, 0], [v, 0, 0], [v + .15, .1, -1]], pitch: [[0, 0], [v, 0], [v + .35, -.9, 'io']], tilt: [[0, 0], [v, 0], [v + .4, 13, 'io']], emo: 'neutral', noblink: true });
  });
  // 11 ... und wieder herunter, mit dem Blick
  S(4, 'strasse_a', { fahrt: 'strasse_pau7' }, k => {
    const r = k.w('runter') - .15; welt(k); k.weg([[0, 1], [r - .1, .96, 'lin'], [r + .5, 0, 'io']]); k.schaerfe(12, 2);
    du(k, { welt: D, blick: [[0, 168], [r - .1, 168], [r + .5, 228, 'io']], look: [[0, .1, -1], [r, .1, -1], [r + .2, 0, 1]], pitch: [[0, -.9], [r - .1, -.9], [r + .4, 1.1, 'io']], tilt: [[0, 13], [r - .1, 13], [r + .3, 0, 'io']], emo: 'neutral', noblink: true });
  });
  // 12 Zwei Fuesse. Beide unten
  S([4, 'Zwei'], 'strasse_a', { fahrt: 'strasse_pau8' }, k => {
    const e = k.w('Boden'); welt(k, { opa: 0, vogel: 0, ball: 0 }); k.weg(.5); k.schaerfe(3, 5);
    du(k, { welt: [.78, -.85], blick: -80, arms: { L: [.62, .34, 'open'], R: [.62, .34, 'open'] }, squash: [[0, 0], [e, 0], [e + .08, .035], [e + .3, 0]], pitch: 1, look: [0, 1], noblink: true }); k.sfx('thud', e, .35);
  });
  // 13 Totale: Du warst das nicht
  S([4, 'Du', 2], 'strasse_a', { fahrt: 'strasse_pau3', off: -.04 }, k => {
    const n = k.w('nicht') - .05; k.freeze(true); k.weg(.5); opaFenster(k); vogel(k); ball(k); auto(k, 'strasse_pau3');
    du(k, { welt: D, blick: -60, arms: [[0, LOCKER], [n - .15, 'shrug']], emo: 'neutral', noblink: true });
  });
  // 14 Ball holen
  S(5, 'strasse_a', { fahrt: 'strasse_pau4', off: -.02 }, k => {
    const g = k.w('Ball') - .02; k.freeze(true); k.weg([.62, .92, 'lin']); k.schaerfe(7, 3); vogel(k);
    if (k.t < g) ball(k, { free: true });
    du(k, { welt: [[0, 1.4, -.75], [g - .3, B[0], B[1] - .42, 'lin']], blick: [[0, 62], [g + .12, 78], [g + .5, 245, 'io']], legs: [[0, 'walk'], [g - .3, 'crouch'], [g + .15, 'stand']], look: [.2, .7], lean: [[0, 0], [g - .3, 0], [g - .02, 14], [g + .3, 0]], arms: [[0, 'walk'], [g - .3, { L: [.1, .8, 'open', 0, 'front', undefined, .8], R: [.1, .8, 'open', 0, 'front', undefined, .8] }], [g + .12, { R: TRAEGT.L, L: TRAEGT.R }]], hold: k.t > g ? { R: UNTERM } : null });
    k.sfx('pop', g, .4);
  });
  // 15 Zurueck auf den Gehweg, am Kuehler vorbei
  S([5, 'gehst'], 'strasse_a', { fahrt: 'strasse_pau5' }, k => {
    welt(k, { ball: 0 }); k.weg([.42, .74, 'lin']); k.schaerfe(9, 2); const e = k.d + .1;
    du(k, { welt: [[0, 1.02, -.7], [e * .84, .82, -2.02, 'lin'], [e * .92, .8, -2.2, .14, 'lin'], [e, .78, -2.35, .14, 'lin']], blick: -98, legs: 'walk', arms: TRAEGT, hold: { L: UNTERM }, look: [-.3, 0], emo: 'neutral' });
    for (let i = 0; i < 4; i++) k.sfx('hop', .1 + i * .34, .22);
  });
  const winkt = (k, t, a = 1) => ({ R: [.9 + Math.sin(t * 9) * .16 * a, -.95, 'open'], L: TRAEGT.L });
  // 16 Ueber DUs Schulter: DU winkt dem Fahrer
  S([5, 'winkst'], 'strasse_a', { fahrt: 'strasse_pau10', off: -.05 }, k => {
    welt(k, { opa: 0, vogel: 0, ball: 0 }); k.weg([.0, 1, 'lin']); k.schaerfe(6, 3);
    du(k, { welt: [.28, -2.95, .14], blick: 142, emo: 'smile', noblink: true, arms: [[0, TRAEGT], [.12, winkt(k, k.t)]], hold: { L: UNTERM } }); k.sfx('swish', .3, .3); k.sfx('swish', .75, .25);
  });
  // 17 Durchs Auto zurueck: der Fahrer winkt nicht. DU laesst die Hand sinken
  S(6, 'strasse_a', { fahrt: 'strasse_pau9' }, k => {
    const n = k.w('nicht'), z = k.w('zurück') + .1; welt(k, { opa: 0, vogel: 0, ball: 0 }); k.weg(.5); k.schaerfe(5, 2);
    du(k, { welt: [-2.62, -4.1, .14], blick: 76, emo: [[0, 'smile'], [n, 'neutral']], noblink: true, tilt: [[0, 0], [z, 0], [z + .4, 7]], arms: [[0, winkt(k, k.t, 1)], [z, TRAEGT]], hold: { L: UNTERM } });
    const q = k.p3(AX - .3, AY + .36, 1.0), m = q.ppm; k.draw(c => { c.fillStyle = '#283957'; c.beginPath(); c.ellipse(q.x - m * .02, q.y + m * .03, m * .3, m * .075, -.03, 0, 7); c.fill(); }); // Schoss im Schatten
  });
  // 18 "Unhoeflich." Und hinter DU geht es weiter
  S([6, 'Unhöflich'], 'strasse_a', { fahrt: 'strasse_pau11' }, k => {
    const u = k.we('Unhöflich') + .06; k.freeze([[-9, u]]); k.weg(.5); k.schaerfe(3, 5); const X = t => 40 * Math.pow(Math.max(0, t), 1.7), x = X(k.t - u);
    if (k.t < u) opaFenster(k); if (x < 14) auto(k, 'strasse_pau11', x, x - X(k.t - u - .034));
    du(k, { welt: [.4, -4.1, .14], blick: -76, emo: 'deadpan', noblink: true, look: [0, 0], arms: TRAEGT, hold: { L: UNTERM } });
    k.sfx('engine', u, .8); k.sfx('whoosh', u + .16, .7);
  });

  // ================= Kueche: Topf =================
  const PLATTE = [-1.78, 2.06, .925], MA = [-.62, 1.46];
  const KELLE = { p: 'pau_kelle', s: .8, rot: 150, y: 14 };
  // 19 Lange Fahrt am Esstisch vorbei: Mama dreht sich um, der Topf kippt
  S(7, 'kueche_a', { fahrt: 'kueche_pau2', off: .14 }, k => {
    const a = k.w('kippt') - .06; k.mood('gemuetlich'); k.weg([.0, .95, 'lin']); k.schaerfe(4.6, 3);
    k.prop('pot', { welt: [[0, ...PLATTE], [a, ...PLATTE], [a + .5, -1.72, 1.98, .925], [a + .9, -1.7, 1.84, .93]], rot: k.kf([[0, 0], [a, 0], [a + .16, -9, 'out'], [a + .4, -3], [a + .9, -26, 'in']]), noodles: 1, dick: .05 });
    k.actor('mama', { welt: MA, ruhig: true, blick: [[0, 158], [a - .75, 158], [a - .15, 20, 'io'], [a + .3, 20], [a + .75, 150, 'io']], emo: [[0, 'neutral'], [a + .5, 'surprised']], noblink: k.t > a - .2, arms: [[0, { L: [.2, .9, 'relax'], R: [.1, .3 + Math.sin(k.t * 7) * .04, 'grip', 0, 'front', undefined, 1.15] }], [a - .5, { L: [.75, .25, 'open'], R: [.3, .6, 'grip', 0, 'front', undefined, .5] }], [a + .55, { L: [.1, .2, 'open', 0, 'front', undefined, 1.1], R: [.1, .3, 'grip', 0, 'front', undefined, .9] }]], hold: { R: KELLE } });
    k.sfx('bubbles', 0, .5); k.sfx('metal', a, .7); k.sfx('creak', a + .45, .5);
  });
  // Topf faellt vom Herd, u = 0..1; jede Nudel haengt an ihrem eigenen Ort im Raum
  const sturz = (k, u) => {
    const T = [-1.66 - .02 * u, 1.8 - .5 * u, .95 - .42 * u * u]; k.freezeU = u;
    k.actor('mama', { welt: [-.78, 1.42], ruhig: true, free: false, blick: 172, emo: 'surprised', noblink: true, lean: 6 + u * 8, look: [0, .4], arms: { L: [.1, .15, 'open', 0, 'front', undefined, 1.2], R: [.15, .3, 'open', 0, 'front', undefined, 1.1] } });
    k.prop('pau_topf', { welt: T, rot: -26 - 88 * u, s: 1, dick: .05, breit: .2 });
    const L = []; for (let i = 0; i < 17; i++) { const a = 2.6 + rnd(i) * 2.7, r = (.16 + rnd(i + 40) * .62) * u, z0 = 1.08 + rnd(i + 20) * .42 * u - .24 * u * u - (rnd(i + 60) * .3) * u; L.push([i, T[0] + Math.cos(a) * r * 1.15, T[1] - .12 * u + Math.sin(a) * r, z0]); }
    for (const [x, y, z] of [[-1.95, .95, 1.16], [-1.62, .86, 1.08], [-2.3, 1.2, .98], [-1.75, 1.1, .86]]) L.push([L.length * 4 + 1, T[0] + (x - T[0]) * u * 1.25, T[1] + (y - T[1]) * u * 1.25, 1.02 + (z - 1.02) * u * 1.25]);
    for (const [i, x, y, z] of L) k.prop(i % 4 === 3 ? 'pau_tropfen' : 'pau_nudel', { welt: [x, y, 0], hoch: z, rot: rnd(i + 80) * 300 + (1 - u) * 120, w: 34 + rnd(i + 8) * 22, h: 16 + rnd(i + 9) * 14, s: .82, dick: .02, breit: .07, schlag: .3 });
  };
  // 20 mit den Nudeln vom Herd
  S([7, 'mit'], 'kueche_a', { fahrt: 'kueche_pau3' }, k => { k.weg([.0, .3, 'lin']); k.schaerfe(4, 3); sturz(k, k.kf([[0, .08], [k.d, .74, 'lin']])); k.sfx('whoosh2', .15, .5); k.sfx('bubbles', .4, .6); });
  // 21 DU hoert sie Luft holen
  S([7, 'Du'], 'kinderzimmer_a', { fahrt: 'kinderzimmer_pau1' }, k => {
    const L = k.w('Luft') - .05, F = k.w('holen') + .22, w = k.p3([.46, 2.2, .9]); k.freeze([[F, 99]], { from: [w.x, w.y] }); k.weg([.0, 1, 'lin']); k.schaerfe(4.2, 3);
    du(k, { welt: [-.12, .1], legs: 'sitfloor', blick: -40, kopf: [[0, -8], [L + .02, -8], [L + .4, -58, 'io']], look: [[0, 0, .8], [L - .05, 0, .8], [L + .06, -.85, -.1]], pitch: [[0, .4], [L, .4], [L + .35, -.1]], emo: 'neutral', noblink: k.t > L - .1, arms: [[0, { L: [.05, .55, 'open', 0, 'front', undefined, .7], R: [.05, .55, 'open', 0, 'front', undefined, .7] }]], hold: { R: { p: 'ball', s: .95, x: -26, y: -8, under: true } } });
    k.sfx('gasp', L, 1);
  });
  // 22 Dann nichts: mitten durch die stehenden Nudeln
  S([7, 'Dann'], 'kueche_a', { fahrt: 'kueche_pau3', off: -.42 }, k => { k.freeze(true); k.mood('pause'); k.weg([.3, 1, 'lin']); k.schaerfe(4, 3); sturz(k, .8); });
  // 23 DU laeuft durch den stehenden Flur
  S(8, 'flur_a', { fahrt: 'flur_pau1' }, k => {
    k.freeze(true); k.weg([.0, 1, 'lin']); const e = k.d + .1;
    du(k, { welt: [[0, -1.75, .2], [e, 1.75, .25, 'lin']], blick: -32, legs: 'run', arms: 'run', lean: 9, emo: 'neutral', look: [.4, 0] }); for (let i = 0; i < 6; i++) k.sfx('hop', .06 + i * .19, .3);
  });
  const topfZu = (k, o = {}) => { const a = k.p3(...PLATTE), b = k.p3(PLATTE[0], PLATTE[1] - .1, PLATTE[2]), m = a.ppm; k.draw(c => { c.globalAlpha = .42; c.fillStyle = 'rgb(48,16,34)'; c.beginPath(); c.ellipse(a.x + m * .03, a.y - m * .005, m * .25, Math.max(m * .05, Math.abs(b.y - a.y) * .9), 0, 0, 7); c.fill(); }); k.prop('pot', { welt: PLATTE, lid: 1, dick: .05, ...o }); };
  // 24 Es geht schon weiter: Mama greift ins Leere
  S([8, 'geht'], 'kueche_a', { fahrt: 'kueche_pau4' }, k => {
    const u = k.w('schon') - .02; k.freeze([[-9, u]]); k.weg([.0, 1, 'lin']); k.schaerfe(5, 2);
    du(k, { welt: [[0, 1.55, 1.75], [.45, 1.0, 1.05, 'out']], blick: [[0, 222], [.4, 222], [.75, 172]], legs: [[0, 'run'], [.4, 'stand']], arms: [[0, 'run'], [.4, LOCKER]], look: [0, 0], emo: 'neutral', noblink: true });
    topfZu(k);
    k.actor('mama', { welt: [-.78, 1.42], ruhig: true, free: false, blick: 176, noblink: true, emo: [[0, 'surprised'], [.6, 'neutral']], lean: [[0, 14], [.12, 14], [.5, 0]], look: [0, .4], arms: [[0, { L: [.1, .15, 'open', 0, 'front', undefined, 1.2], R: [.15, .3, 'open', 0, 'front', undefined, 1.1] }], [.1, { L: [0, .4, 'fist', 0, 'front', undefined, .8], R: [0, .5, 'fist', 0, 'front', undefined, .8] }]] });
    k.sfx('swish', u + .1, .5);
  });
  // 25 Der Topf steht wieder oben
  S([8, 'und'], 'kueche_a', { fahrt: 'kueche_pau6' }, k => {
    k.weg(.5); k.schaerfe(2.4, 4); topfZu(k, { lid: 1 }); k.prop('steam', { welt: [PLATTE[0], PLATTE[1], PLATTE[2]], hoch: .42, s: .8, schatten: 0 });
    du(k, { welt: [[0, -.7, 1.5], [.5, -.86, 1.56, 'out']], blick: 178, look: [[0, 0, 0], [k.d - .7, 0, 0], [k.d - .6, 0, .3]], emo: 'neutral', noblink: true }); k.sfx('bubbles', .2, .3);
  });
  // 26 Deckel drauf. Vom Fenster aus: zwei Profile, ein Topf. "Hab ich den nicht eben ..."
  S([8, 'Deckel'], 'kueche_a', { fahrt: 'kueche_pau7' }, k => {
    const n = k.w('nicht'), e = k.w('eben'); k.mood('neugierig'); k.weg(.5); k.schaerfe(3.4, 5);
    du(k, { welt: [-1.35, 1.25], blick: 112, look: [[0, 0, .2], [n, 0, .2], [n + .1, .6, -.6]], emo: 'neutral', noblink: true });
    k.actor('mama', { welt: [-.62, 1.12], ruhig: true, noblink: k.t > e, blick: 130, look: [[0, 0, .6], [e + .3, 0, .6], [e + .4, 0, 0]], emo: 'neutral', tilt: [[0, 0], [n, 0], [n + .3, 6]], arms: 'down' });
    topfZu(k, { hoch: -.05 }); k.sfx('ding', .05, .4);
  });
  // 27 Du nennst das die Pause: zwei blaue Balken am Kuehlschrank
  S(10, 'kueche_a', { fahrt: 'kueche_pau8' }, k => {
    const p = k.w('Pause'); k.weg(.5); k.schaerfe(3, 3); const BL = [-3.26, 1.66, 1.02];
    k.prop('pau_blatt', { welt: [BL[0], BL[1], BL[2] - .2], hoch: .2, u: k.kf([[0, 0], [.15, 0], [p + .1, 1, 'lin']]), pin: 1, s: 1.05, rot: -3, dick: .02, schatten: 0, wand: [.02, .012, .3] });
    du(k, { welt: [-2.4, 1.36], blick: [[0, 150], [p + .2, 150], [p + .7, -52, 'io']], look: [[0, 0, 0], [p + .3, 0, 0]], emo: [[0, 'neutral'], [p + .4, 'smug']], noblink: k.t > p, arms: [[0, { L: [.2, .9, 'relax'], R: [.95, -.5 + Math.sin(k.t * 9) * .12, 'grip', 0, 'front', undefined, .6] }], [p + .15, LOCKER]] });
    k.sfx('paper', .15, .3); k.sfx('swish', p - .35, .3); k.sfx('swish', p, .3);
  });
  // 28 Du denkst, das hat jeder: Fahrt an den Nachbarn entlang, jeder mit eigenem Zeichen
  S([10, 'Du', 2], 'strasse_a', { fahrt: 'strasse_pau1' }, k => {
    k.weg([.42, 1, 'lin']); k.schaerfe(5, 3);
    [['m4', 2.7, -2.7], ['becker', 1.95, -2.75], ['papa', 1.15, -2.8], ['du6', .45, -2.95], ['kiga1', -.25, -2.95]].forEach(([n, x, y], i) => {
      const r = k.actor(n, { welt: [x, y, .14], blick: -108, ruhig: true, emo: n === 'du6' ? 'smug' : 'neutral', arms: n === 'becker' ? 'front' : 'down', noblink: true }), t0 = .1 + (4 - i) * .13, s = Math.min(1, Math.max(0, (k.t - t0) / .16)) * r.ppm / 420; if (s <= 0) return;
      k.draw(c => { c.translate(r.head[0], r.top - 62 * r.ppm / 420); c.scale(s, s); shape(c, ell(0, 0, 46), '#4db4ff', { lw: 8, shW: 12 }); pausezeichen(c, 44); }); k.sfx('pop', t0, .35); });
  });

  // ================= Abendessen =================
  const OT = [2.86, .55], nudel = (c, i) => { c.save(); c.translate(i.neck[0] + 62, i.neck[1] + 26); c.rotate(.5); P.draw(c, 'pau_nudel', { w: 40, h: 20 }); c.restore(); };
  const tisch = (k, m = {}) => {
    const pu = Math.sin(k.t * 6.2);
    du(k, { welt: [1.86, 1.42], blick: -90, legs: 'sit', seat: 96, emo: 'neutral', look: [[0, .3, .4], [.8, .3, .4], [.95, .8, 0]], arms: { L: [.1, .5, 'relax', 0, 'front', undefined, .5], R: [.1, .4, 'grip', 0, 'front', undefined, .6] }, hold: { R: { p: 'fork', food: false, y: -16, s: .9 } }, ...m.du });
    k.actor('opa', { welt: OT, ruhig: true, blick: 178, emo: 'tired', sp: { skin: '#f0a68c', noseC: '#e2705c', blush: 1 }, talk: .3 + .3 * pu, squash: pu * .018, lean: pu * 1.5, look: [0, .3], arms: 'armrest', ...m.opa });
    for (const [x, y] of [[1.62, .5], [1.86, .98], [2.32, .52]]) k.prop('pau_teller', { welt: [x, y, .748], s: .8, dick: .04, breit: .12, schlag: 0 });
  };
  // 29 Beim Essen schnauft Opa
  S(11, 'kueche_a', { fahrt: 'kueche_pau5' }, k => {
    k.mood('gemuetlich'); k.weg([.0, .5, 'lin']); k.schaerfe(5, 2);
    k.actor('mama', { welt: [1.02, .62], ruhig: true, blick: 0, legs: 'sit', emo: 'neutral', look: [0, .4], arms: { L: [.1, .5, 'relax', 0, 'front', undefined, .5], R: [.1, .35, 'grip', 0, 'front', undefined, .7] }, hold: { R: { p: 'fork', food: false, y: -16, s: .9 } } });
    tisch(k); for (let i = 0; i < 3; i++) k.sfx('snore', .2 + i * .8, .16);
  });
  // 30 ... als haette er selbst gekocht: auf seiner Schulter haengt eine Nudel
  S([11, 'als'], 'kueche_a', { fahrt: 'kueche_pau5' }, k => { k.weg([.8, 1, 'lin']); k.schaerfe(3, 5); tisch(k, { opa: { blick: 190, front: nudel }, du: { look: [.8, .1] } }); k.sfx('snore', .3, .2); k.sfx('snore', 1.1, .2); });
  // 31 "Das ist das Alter." Opa nimmt die Nudel und isst sie
  S(12, 'kueche_a', { fahrt: 'kueche_pau5' }, k => {
    const a = k.w('Alter'); k.weg(.7); k.schaerfe(4, 4);
    k.actor('mama', { welt: [2.34, 1.5], ruhig: true, blick: -60, emo: 'neutral', look: [.3, .2], arms: { L: [.3, .4, 'open', 0, 'front', undefined, .7], R: [.2, .9, 'relax'] } });
    tisch(k, { opa: { front: nudel, talk: 0, emo: [[0, 'tired'], [a + .2, 'deadpan']], look: [[0, 0, .1], [a, 0, .1], [a + .15, .8, .2], [a + .75, 0, 0]], noblink: true } });
  });
};
