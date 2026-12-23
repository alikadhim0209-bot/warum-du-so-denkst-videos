// Kapitel 4 – Stopptanz im Kindergarten. DU steht vorn in der Mitte; Erzieherin rechts am Regal; Wanduhr haengt im Regenbogen.
module.exports = (S, { P, EASE, rnd, kf, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand }) => {
  const HAUT = '#e9b48a', OR = '#ff7a3d', HOSE = '#3b3f63';
  // ---------- Requisiten ----------
  P.reg('stopp_rekorder', (c, o, t) => { // Kassettenrekorder, Ursprung = Mitte; o.stop / o.play = Taste gedrueckt 0..1, o.an = Spulen drehen
    line(c, [[-96, -58], [-96, -112], [96, -112], [96, -58]], 25); line(c, [[-96, -58], [-96, -112], [96, -112], [96, -58]], 11, '#ffe08a');
    const sp = o.stop || 0, pl = o.play || 0; shape(c, rr(-64, -86 + pl * 16, 56, 36, 9), '#5fd07a', { lw: 8, shW: 10 }); shape(c, rr(10, -86 + sp * 16, 56, 36, 9), '#ff4b5c', { lw: 8, shW: 10 });
    shape(c, rr(-134, -64, 268, 132, 26), '#ff9a3d', { shW: 30 }); c.save(); c.translate(-36, -44 + 0); c.fillStyle = col('#ffffff'); c.beginPath(); poly([[-9, -10], [11, 0], [-9, 10]])(c); c.fill(); c.restore(); c.fillStyle = col('#ffffff'); c.fillRect(29, -53, 18, 18);
    for (const d of [-1, 1]) { shape(c, ell(d * 92, 12, 34), '#3b3f55', { lw: 8, shW: 12 }); for (const q of [10, 20]) { c.beginPath(); c.arc(d * 92, 12, q, 0, 7); c.strokeStyle = col('#8a90a8'); c.lineWidth = 4; c.stroke(); } }
    shape(c, rr(-50, -22, 100, 66, 10), '#fff3d6', { lw: 8, shW: 12 }); for (const d of [-1, 1]) { shape(c, ell(d * 23, 11, 15), '#ffffff', { lw: 6, sh: false }); const a = (o.an ? t * 5 : .4); for (let i = 0; i < 3; i++) line(c, [[d * 23, 11], [d * 23 + Math.cos(a + i * 2.09) * 11, 11 + Math.sin(a + i * 2.09) * 11]], 5); } });
  P.reg('stopp_birne', (c, o) => { shape(c, ell(0, -34, 46, 48), o.an ? '#ffe45a' : '#e8eef6', { shW: 22 }); shape(c, rr(-22, 6, 44, 34, 8), '#aeb6c8', { lw: 8, shW: 10 }); line(c, [[-20, 22], [20, 22]], 5); line(c, [[-14, -24], [0, -44], [14, -24]], 6); if (o.an) for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6, x = Math.cos(a), y = Math.sin(a); for (const [w, q] of [[22, INK], [10, '#ffe45a']]) line(c, [[x * 74, -34 + y * 74], [x * 100, -34 + y * 100]], w, q); } });
  P.reg('stopp_uhr', (c, o) => { // Stoppuhr, Ursprung = Mitte, o.sek; o.rest 0..1 = Restkuchen statt Zahlen
    shape(c, rr(-20, -196, 40, 50, 8), '#c9d0de', { lw: 9, shW: 12 }); shape(c, rr(-38, -222, 76, 36, 14), '#ff4b5c', { lw: 9, shW: 12 }); c.save(); c.rotate(.7); shape(c, rr(-15, -184, 30, 36, 8), '#c9d0de', { lw: 8, sh: false }); c.restore();
    shape(c, ell(0, 0, 156), '#ffd23e', { shW: 40 }); shape(c, ell(0, 0, 122), '#ffffff', { lw: 9, shW: 22 });
    for (let i = 0; i < 60; i += 5) { const a = i / 60 * 6.283; line(c, [[Math.sin(a) * 100, -Math.cos(a) * 100], [Math.sin(a) * 110, -Math.cos(a) * 110]], 7); }
    if (o.rest !== undefined) { if (o.rest > .005) shape(c, q => { q.moveTo(0, 0); q.arc(0, 0, 92, -Math.PI / 2, -Math.PI / 2 + 6.283 * o.rest); q.closePath(); }, o.rest > .4 ? '#5fd07a' : o.rest > .2 ? '#ffb31a' : '#ff4b5c', { lw: 7, shW: 14 }); shape(c, ell(0, 0, 12), INK, { lw: 0, sh: false }); return; }
    const a = (o.sek || 0) / 10 * 6.283; line(c, [[-Math.sin(a) * 22, Math.cos(a) * 22], [Math.sin(a) * 86, -Math.cos(a) * 86]], 13, '#ff4b5c'); shape(c, ell(0, 0, 14), INK, { lw: 0, sh: false });
    shape(c, rr(-74, 24, 148, 62, 14), '#2a1468', { lw: 6, sh: false }); c.font = '54px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col('#7ef0a0'); c.fillText((o.sek || 0).toFixed(1).replace('.', ','), 0, 57); });
  // Beine gross von vorn: Ursprung = Boden Mitte. lift = [im Bild links, rechts] in Einheiten
  const beine = (c, lift, o = {}) => { for (const i of [0, 1]) { const d = i ? 1 : -1, h = lift[i], u = Math.min(1, h / 200), fx = d * (118 + 26 * u) + (o.dx ? o.dx[i] : 0), fy = -h, a = d * -.05 + u * d * .22;
    tube(c, [d * 96, -760], [d * (108 + 120 * u), -430 - h * .3], [fx - d * 4, fy - 196], 150, HOSE, { lw: 12 }); c.save(); c.translate(fx, fy); c.rotate(a);
    shape(c, rr(-86, -218, 172, 50, 18), shade(HOSE, -.12), { lw: 10, shW: 14 }); if (h > 6) shape(c, smooth([[-100, -8], [-88, 26 + 20 * u], [0, 36 + 26 * u], [88, 26 + 20 * u], [100, -8]]), '#d8dcea', { lw: 10, shW: 14 });
    shape(c, smooth([[-108, -8], [-112, -76], [-86, -146], [-58, -186], [58, -186], [86, -146], [112, -76], [108, -8], [0, 6]]), OR, { lw: 11, shW: 34 }); shape(c, smooth([[-104, -14], [-90, -76], [0, -104], [90, -76], [104, -14], [0, 4]]), '#ffffff', { lw: 9, shW: 22 }); shape(c, rr(-120, -26, 240, 42, 20), '#ffffff', { lw: 10, shW: 14 });
    for (let j = 0; j < 2; j++) line(c, [[-46, -124 - j * 28], [0, -134 - j * 28], [46, -124 - j * 28]], 13, '#ffffff'); c.restore(); } };
  // Bildschirm-Zeichen: ok | nein | pause | play
  const zeichen = (k, art, t0, o = {}) => { if (k.t < t0 || k.t > (o.t1 || 99)) return; k.screen(c => { const u = Math.min(1, (k.t - t0) / .22), s = EASE.back(u) * (o.s || 1); c.translate(o.x || 1610, o.y || 260); c.rotate((o.rot || 0) * Math.PI / 180); c.scale(s, s);
    shape(c, ell(0, 0, 128), { ok: '#4fcf6e', nein: '#ff4b5c', pause: '#5aa9ff', play: '#ffb31a' }[art], { lw: 14, shW: 34 });
    const L = p => { line(c, p, 58); line(c, p, 32, '#ffffff'); };
    if (art === 'ok') { line(c, [[-52, 6], [-14, 46]], 58); line(c, [[-14, 46], [56, -40]], 58); line(c, [[-52, 6], [-14, 46]], 32, '#ffffff'); line(c, [[-14, 46], [56, -40]], 32, '#ffffff'); }
    if (art === 'nein') { line(c, [[-42, -42], [42, 42]], 58); line(c, [[42, -42], [-42, 42]], 58); line(c, [[-42, -42], [42, 42]], 32, '#ffffff'); line(c, [[42, -42], [-42, 42]], 32, '#ffffff'); }
    if (art === 'pause') { L([[-28, -44], [-28, 44]]); L([[28, -44], [28, 44]]); } if (art === 'play') shape(c, poly([[-36, -58], [64, 0], [-36, 58]]), '#ffffff', { lw: 13, sh: false }); }); };
  // ---------- Kinder: m = 0 Stopp-Pose ... 1 Tanz ----------
  const ORT = { kiga1: [470, 905, 325], kiga2: [1330, 925, 325], kiga3: [700, 850, 275], kiga4: [1130, 845, 275] };
  const mix = (a, b, m) => a + (b - a) * m;
  const kind = (k, n, m = 0, o = {}) => {
    const T = k.wt * 7.2 + { kiga1: 0, kiga2: 1.6, kiga3: 3.1, kiga4: 4.4 }[n], s = Math.sin(T), c2 = Math.cos(T), w = m < .5 && !k.frozen ? Math.sin(k.wt * 11) * 1.6 : 0;
    const p = { // [dy, lean, tilt, L-Arm, R-Arm]
      kiga1: [0, -13, -8, [.05, .72, 'fist'], [.62, -.82, 'point']], kiga2: [-150, 7, 8, [.6, -.8, 'open'], [.75, -.62, 'open']],
      kiga3: [0, 0, 14, [.98, -.35, 'peace'], [.98, -.35, 'peace']], kiga4: [0, 12, 10, [.95, .2, 'palm'], [.5, -.85, 'palm']] }[n];
    const t = [-Math.abs(s) * 74, c2 * 13, -c2 * 9, [.72, -.42 + .5 * s, p[3][2]], [.72, -.42 - .5 * s, p[4][2]]];
    return k.actor(n, { at: ORT[n], dy: mix(p[0], t[0], m), lean: mix(p[1], t[1], m) + w, tilt: mix(p[2], t[2], m), arms: { L: [mix(p[3][0], t[3][0], m), mix(p[3][1], t[3][1], m), p[3][2]], R: [mix(p[4][0], t[4][0], m), mix(p[4][1], t[4][1], m), p[4][2]] },
      legs: n === 'kiga2' ? 'jump' : m > .5 ? 'stand' : n === 'kiga3' ? 'wide' : n === 'kiga1' ? 'lunge' : 'stand', emo: m > .5 ? (n === 'kiga3' ? 'laugh' : 'joy') : { kiga1: 'happy', kiga2: 'laugh', kiga3: 'surprised', kiga4: 'strain' }[n], ...o }); };
  const uhr = (k, o = {}) => k.prop('clock', { at: [972, 470, 330], h: 10, m: 10, s: 1.05, ...o });
  const erz = (k, o = {}) => { const r = o.r || {}; return k.actor('erzieherin', { at: [1590, 850, 262], yaw: -.35, emo: 'smile', arms: { L: [.02, .5, 'grip', 0, 'front'], R: [.02, .5, 'grip', 0, 'front'] }, mid: (c, i) => { c.save(); c.translate(i.hip[0] - 6, i.hip[1] - 92); c.scale(.72, .72); P.draw(c, 'stopp_rekorder', r, k.wt); c.restore(); }, ...o }); };
  const raus = (k, o = {}) => k.actor('kiga4', { at: [215, 1000, 360], legs: 'sitfloor', emo: 'annoyed', yaw: .4, arms: { L: [.24, .95, 'relax'], R: [-.5, -.2, 'point', 0, 'front'] }, ...o }); // ausgeschieden, bohrt in der Nase
  const alle = (k, m = 0) => { uhr(k); erz(k, { r: { an: m > .5, stop: m > .5 ? 0 : 1, play: m > .5 ? 1 : 0 } }); kind(k, 'kiga3', m); kind(k, 'kiga1', m); kind(k, 'kiga2', m); raus(k); };
  const HUEFT = { L: [.5, .6, 'fist'], R: [.5, .6, 'fist'] }, JUBEL = { L: [.9, -.55, 'fist'], R: [.9, -.55, 'fist'] }; // Kleinkind-Arme sind kurz
  const DUX = 960, DUY = 1000, DUM = 385;
  const duTanz = k => { const s = Math.sin(k.t * 7.2 + 2.2), c2 = Math.cos(k.t * 7.2 + 2.2); return { dy: -Math.abs(s) * 60, lean: c2 * 12, tilt: -c2 * 10, arms: { L: [.8, -.4 + .5 * s, 'open'], R: [.8, -.4 - .5 * s, 'open'] } }; };

  // 1 Alle tanzen
  S(1, 'kindergarten_a', k => {
    k.mood('froehlich'); if (k.t < .5) k.screen(c => { const q = EASE.out(k.t / .5) * 1130 + 1; c.beginPath(); c.rect(0, 0, 1920, 1080); c.moveTo(960 + q, 540); c.arc(960, 540, q, 0, Math.PI * 2, true); c.closePath(); c.fillStyle = '#1d1050'; c.fill('evenodd'); }); // eigene Iris: k.trans('iris') zeichnet einen Keil
    k.cam([[0, 960, 600, 1.05], [k.d, 960, 620, 1.2]]); k.hopSfx(.2, k.d, 2.29, .35); k.sfx('applause', .1, .2);
    uhr(k); erz(k, { r: { an: true, play: 1 }, emo: 'joy', tilt: Math.sin(k.t * 7) * 6, lean: Math.sin(k.t * 7) * 3 }); kind(k, 'kiga4', 1); kind(k, 'kiga3', 1); kind(k, 'kiga1', 1); kind(k, 'kiga2', 1);
    k.actor('du5', { at: [DUX - 40, DUY, DUM], ...duTanz(k), emo: 'joy' }); k.fx('notes', { x: 1600, y: 560, n: 5 }); k.fx('notes', { x: 420, y: 480, n: 4, color: '#7ee08a' });
    k.text('5 JAHRE ALT', { at: [960, 140], size: 120, t0: .35, t1: 1.9, color: '#ffd23e', rot: -3 }); k.sfx('pop', .35);
  });
  // 2 Stopptaste
  S([1, 'Die'], 'kindergarten_b', { blur: 5 }, k => {
    const a = k.w('aus') + .06; k.cam([[0, 960, 540, 1.02], [a, 960, 545, 1.08], [a + .1, 960, 548, 1.15], [k.d, 960, 548, 1.17]]); k.sfx('click', a, 1); k.sfx('fail', a + .02, .25); k.shake(a, .15, 8);
    const an = k.t < a, d = k.kf([[0, 0], [a - .14, 0], [a, 1, 'in'], [k.d, .8]]);
    k.actor('erzieherin', { at: [960, 1290, 640], emo: [[0, 'joy'], [a - .25, 'smug']], look: [[0, 0, 0], [a - .3, 0, 1], [a + .15, 0, 1], [a + .3, 0, 0]], tilt: an ? Math.sin(k.t * 8) * 5 : 3, arms: { L: [.02, .52, 'grip', 0, 'front'], R: [.19, .08 + .13 * d, 'point', 0, 'front'] },
      mid: (c, i) => { c.save(); c.translate(i.hip[0] + 6, i.hip[1] - 24); c.scale(1.02, 1.02); P.draw(c, 'stopp_rekorder', { an, stop: d, play: an ? 1 : 0 }, Math.min(k.t, a)); c.restore(); } });
    if (an) { k.fx('notes', { x: 560, y: 760, n: 5 }); k.fx('notes', { x: 1380, y: 760, n: 5, color: '#7ee08a' }); };
  });
  // 3 Wer sich bewegt, fliegt raus: woertlich
  S([1, 'und'], 'kindergarten_a', k => {
    const b = k.w('bewegt') - .1, f = k.w('fliegt') + .02; k.cam([[0, 1130, 640, 1.42], [f, 1110, 640, 1.46], [f + .3, 1060, 600, 1.24], [k.d, 1060, 600, 1.22]]); k.sfx('squeak', b, .6); k.sfx('squeak', b + .22, .6); k.sfx('whistle', f - .2, .5); k.sfx('boing', f, 1); k.sfx('whoosh', f + .1, .9); k.sfx('crash', f + .85, .7); k.shake(f + .85, .3, 12);
    uhr(k); kind(k, 'kiga3'); kind(k, 'kiga1');
    erz(k, { at: [1560, 850, 262], r: { stop: 1 }, emo: [[0, 'smile'], [b + .1, 'deadpan']], arms: [[0, { L: [.02, .5, 'grip', 0, 'front'], R: [.02, .5, 'grip', 0, 'front'] }], [f - .16, { L: [.95, -.35, 'point', 0, 'front'], R: [.02, .5, 'grip', 0, 'front'] }]], look: [-1, .3] });
    const wk = k.on(b, f) ? Math.sin((k.t - b) * 30) * 13 : 0, u = Math.max(0, (k.t - f) / .8);
    k.actor('du5', { at: [900, 1000, 372], legs: 'stand', arms: { L: [.8, -.5, 'open'], R: [.5, .6, 'fist'] }, lean: -6, emo: [[0, 'smile'], [b + .1, 'surprised'], [f + .1, 'shocked']], look: k.t < f ? [1, 0] : [Math.max(-1, 1 - u * 2.2), -.6], yaw: [[0, .3], [f + .1, .3], [f + .5, -.4]] });
    if (u < 1.05) k.actor('kiga4', { at: [1190, 985, 372], dx: -640 * u * u * (1.6 - .6 * u), dy: -(1900 * u - 300 * u * u), rot: 760 * u, lean: wk || 12, tilt: wk ? -wk : 8, emo: [[0, 'strain'], [b, 'scared'], [f, 'shocked']], arms: [[0, { L: [.95, .2, 'palm'], R: [.5, -.85, 'palm'] }], [b, 'balance'], [f, 'up']], legs: [[0, 'oneleg'], [b, 'stand'], [f, 'jump']], s: 1 - u * .25, noblink: true });
    if (k.t > f) k.fx('dust', { x: 1190, y: 985, t0: f, s: 1.5 });
  });
  // 4 DU auf einem Bein
  S(2, 'kindergarten_a', { blur: 2 }, k => {
    const b = k.w('einem') - .08, h = k.w('Bein') + .28; k.freeze([[h, 99]], { from: [DUX - 10, DUY] }); k.cam([[0, 960, 690, 1.5], [h, 960, 720, 1.72], [k.d, 960, 700, 1.6]]); k.sfx('click', b - .1, .7); k.sfx('slide_up', b, .5);
    const m = k.wkf([[0, 1], [b - .1, 1], [b + .15, 0, 'out']]), q = duTanz(k);
    uhr(k); erz(k, { r: { an: m > .5, stop: m > .5 ? 0 : 1, play: m > .5 ? 1 : 0 } }); kind(k, 'kiga3', m); kind(k, 'kiga1', m); // kiga2 springt genau in die Pause hinein
    kind(k, 'kiga2', m, k.wt < h - .32 ? { dy: -Math.abs(Math.sin(k.wt * 7.2 + 1.6)) * 74 * m, legs: 'stand' } : { dy: k.wkf([[h - .32, 0], [h, -150, 'out']]) }); raus(k);
    k.actor('du5', { at: [DUX, DUY, DUM], ...(k.t < b ? q : { arms: 'balance', dy: 0, lean: 0 }), legs: [[0, 'stand'], [b, 'high']], emo: [[0, 'joy'], [b, 'determined']], tilt: 0 });
  });
  // 5 Alle eingefroren, DU staunt
  S(3, 'kindergarten_a', k => {
    k.freeze(true); k.cam([[0, 960, 600, 1.06], [k.d, 960, 610, 1.16]]); alle(k); k.sfx('tick', .5, .3);
    k.actor('du5', { at: [DUX, DUY, DUM], legs: 'high', arms: 'balance', yaw: [[0, 0], [.35, -.55], [.95, -.55], [1.15, .6]], look: [[0, 0, 0], [.3, -1, -.1], [.95, -1, -.1], [1.1, 1, -.5]], emo: [[0, 'determined'], [.4, 'curious'], [1.2, 'surprised']] });
  });
  // 6 Der Springer: Luft unter den Fuessen
  S([3, 'Richtig'], 'kindergarten_b', { blur: 4 }, k => {
    k.freeze(true); k.cam([[0, 900, 560, 1.03], [k.d, 880, 580, 1.14]]); k.sfx('swish', .55, .4); k.sfx('ding', 1.0, .4);
    kind(k, 'kiga2', 0, { at: [590, 1010, 560], dy: -290, shadowA: 1.6 });
    k.actor('du5', { at: [1330, 1050, 620], legs: 'high', yaw: -.65, look: [[0, -1, -.7], [.45, -1, -.7], [.65, -1, 1]], lean: [[0, 0], [.5, 0], [.75, -14]], tilt: [[.5, 0], [.75, -10]], emo: [[0, 'surprised'], [.95, 'star']], arms: [[0, 'balance'], [.5, { L: [.9, .45, 'point'], R: [.9, -.1, 'open'] }]] });
    if (k.t > .65) k.draw(c => { const u = EASE.out(Math.min(1, (k.t - .65) / .25)); for (const [w, q] of [[20, INK], [9, '#ffd23e']]) { line(c, [[800, 990], [800, 990 - 230 * u]], w, q); line(c, [[770, 990], [830, 990]], w, q); line(c, [[770, 990 - 230 * u], [830, 990 - 230 * u]], w, q); } }, true);
  });
  // 7 Keiner wackelt: Winken und Antippen
  S([3, 'Keiner'], 'kindergarten_b', { blur: 5 }, k => {
    k.freeze(true); const p = k.w('wackelt') + .05; k.cam([[0, 960, 560, 1.02], [k.d, 930, 540, 1.12]]); k.sfx('swish', .05, .4); k.sfx('swish', .22, .4); k.sfx('boing', p, .5); k.sfx('boing', p + .4, .5);
    kind(k, 'kiga1', 0, { at: [620, 1290, 860] });
    const st = k.kf([[0, 0], [p - .12, 0], [p, 1, 'in'], [p + .15, .5], [p + .28, .5], [p + .4, 1, 'in'], [p + .55, .6]]);
    k.actor('du5', { at: [1370, 1350, 880], legs: 'oneleg', yaw: -.6, look: [-1, 0], lean: -4 - 5 * st, tilt: -4, emo: [[0, 'curious'], [p, 'determined'], [p + .45, 'surprised']], arms: k.t < p - .14 ? { L: [1.04, -.3 + .22 * Math.sin(k.t * 24), 'open', 0, 'front'], R: [.9, .1, 'open'] } : { L: [.75 + .55 * st, -.42 - .06 * st, 'point', 0, 'front'], R: [.9, .1, 'open'] } });
  });
  // 8 Keiner blinzelt: Starrduell
  S([3, 'Keiner', 2], 'kindergarten_b', { blur: 9 }, k => {
    k.freeze(true); const z = k.w('blinzelt') + .25; k.cam([[0, 960, 540, 1.0], [k.d, 960, 540, 1.09]]); k.sfx('tick', .1, .5); k.sfx('squeak', z, .5);
    kind(k, 'kiga1', 0, { at: [430, 1640, 1400], yaw: .8, look: [1, 0], lean: 0, tilt: 4, emo: 'happy', arms: 'down' });
    k.actor('du5', { at: [1510, 1760, 1400], yaw: -.8, look: [-1, 0], legs: 'oneleg', noblink: true, emo: [[0, 'shocked'], [z - .35, 'scared'], [z, 'sleep'], [z + .14, 'annoyed']], lean: [[0, 0], [.3, -4]], tilt: -5, arms: 'down' });
  });
  // 9 Vierzig Minuten in vier Schnitten
  S(4, 'kindergarten_a', { blur: 2 }, k => {
    k.freeze(true); const c0 = [0, .42, .84, 1.24], i = k.t < c0[1] ? 0 : k.t < c0[2] ? 1 : k.t < c0[3] ? 2 : 3; for (const t of c0) { k.sfx('tick', t + .02, .9); k.flash(t, .1, '#dff4ff', .5); } k.sfx('bell', c0[3] + .05, .3);
    k.cam([[0, 960, 690, 1.5], [c0[1] - .01, 960, 690, 1.52], [c0[1], 960, 680, 1.62], [c0[2] - .01, 960, 680, 1.64], [c0[2], 960, 670, 1.75], [c0[3] - .01, 960, 670, 1.77], [c0[3], 960, 680, 1.95], [k.d, 960, 680, 2.0]]); alle(k);
    const wk = Math.sin(k.t * 15) * 2, q = [{ emo: 'sleep', arms: { L: [.85, -.6, 'fist'], R: [.85, -.6, 'fist'] }, tilt: 10, talk: .95 }, { emo: 'think', arms: { L: [.24, .95, 'relax'], R: [.34, -.95 + wk * .05, 'fist', 0, 'front'] }, tilt: -9, look: [1, -1] }, { emo: 'confused', arms: { L: [-.25, .28, 'peace', 0, 'front'], R: [-.55, .2, 'point', 0, 'front'] }, look: [0, 1], pitch: .2 }, { emo: 'tired', arms: { L: [.2, .98, 'relax'], R: [.2, .98, 'relax'] }, tilt: 16, lean: 9 }][i];
    k.actor('du5', { at: [DUX, DUY, DUM], legs: 'oneleg', lean: wk, noblink: true, ...q }); k.text(['10 MIN', '20 MIN', '30 MIN', '40 MINUTEN'][i], { at: i === 3 ? [440, 170] : [400, 170], size: 130, t0: c0[i], color: i === 3 ? '#ffd23e' : '#ffffff', rot: i % 2 ? 3 : -3 });
  });
  // 10 Blick zur Uhr: die steht
  S([4, 'dass'], 'kindergarten_a', { blur: 3 }, k => {
    k.freeze(true); const a = .45, b = k.w('dauert') + .05; k.cam([[0, 1060, 520, 1.22], [a, 1050, 510, 1.32], [b, 1060, 510, 1.35], [b + .3, 1130, 520, 1.5], [k.d, 1130, 520, 1.54]]); k.sfx('swish', a - .1, .4); k.sfx('tick', a + .4, .25);
    uhr(k, { at: [800, 400, 620] }); kind(k, 'kiga3', 0, { at: [560, 1000, 330] });
    k.actor('du5', { at: [1330, 1190, 760], legs: 'oneleg', yaw: [[0, 0], [a, -.7], [b, -.7], [b + .2, 0]], look: [[0, 0, 0], [a, -1, -.7], [b, -1, -.7], [b + .2, 0, 0]], emo: [[0, 'tired'], [a + .1, 'confused'], [b + .15, 'deadpan']], tilt: [[0, 8], [a, -8], [b, -8], [b + .2, 0]], arms: [[0, 'down'], [a, 'think'], [b, 'down']] });
    k.fx('mark', { at: [560, 440], ch: '?', t0: a + .35, dur: b - a - .3, size: 130, free: true });
  });
  // 11 Fuss ab: alle landen
  S(5, 'kindergarten_a', k => {
    const r = k.w('ab') + .06; k.freeze([[-9, r]]); k.cam([[0, 970, 925, 3.0], [r, 970, 930, 3.2], [r + .22, 990, 640, 1.22], [k.d, 1000, 640, 1.2]]); k.sfx('thud', r, .8); k.sfx('thud', r + .3, .7); k.sfx('squeak', r + .5, .4);
    uhr(k); erz(k, { r: { stop: 1 } }); kind(k, 'kiga3'); kind(k, 'kiga1'); kind(k, 'kiga2', 0, { dy: [[0, -150], [.08, -150], [.28, 0, 'in']], legs: [[0, 'jump'], [.2, 'stand']], emo: [[0, 'laugh'], [.3, 'dizzy']] }); raus(k);
    k.fx('dust', { x: 1330, y: 925, t0: r + .28, s: 1.2 });
    k.actor('du5', { at: [DUX, DUY, DUM], legs: [[0, 'high'], [r - .17, 'stand']], arms: [[0, 'balance'], [r, HUEFT]], emo: [[0, 'tired'], [r, 'neutral'], [r + .25, 'curious']], yaw: [[r, 0], [r + .3, .4]], look: [[r, 0, 0], [r + .3, 1, 0]] });
    k.fx('dust', { x: DUX + 26, y: DUY, t0: r, s: .8 });
  });
  // 12 Play
  S([5, 'Die'], 'kindergarten_b', { blur: 8 }, k => {
    const a = k.w('an') + .04; k.cam([[0, 960, 540, 1.03], [a, 960, 560, 1.12], [a + .12, 960, 540, 1.2], [k.d, 960, 540, 1.24]]); k.sfx('click', a, 1); k.sfx('tada', a + .05, .35);
    const d = k.kf([[0, 0], [a - .16, 0], [a, 1, 'in'], [k.d, .85]]), an = k.t > a, B = an ? Math.abs(Math.sin((k.t - a) * 14)) * .03 : 0;
    k.draw(c => { c.translate(960, 770); c.scale(3.2 + B * 3, 3.2 - B * 4); P.draw(c, 'stopp_rekorder', { an, stop: 1 - d, play: d }, k.t); });
    k.draw(c => { const y = 20 + 150 * d; tube(c, [1340, -160], [1100, 20 + y * .4], [880, 172 + y], 130, '#5cc08a', { lw: 12 }); c.save(); c.translate(880, 172 + y); c.rotate(2.5); shape(c, rr(-14, -76, 36, 152, 14), '#4aa874', { shW: 14 }); c.restore(); hand(c, 'point', 848, 200 + y, 1.72, 1, 2.3, '#8a5636'); });
    if (an) { k.fx('notes', { x: 420, y: 560, n: 6 }); k.fx('notes', { x: 1500, y: 560, n: 6, color: '#7ee08a' }); k.fx('burst', { x: 960, y: 400, t0: a, n: 24, v: 900 }); }
  });
  // 13 "Du bist raus, Schatz."
  S(6, 'kindergarten_a', { blur: 4 }, k => {
    k.cam([[0, 1000, 560, 1.1], [k.d, 1020, 550, 1.2]]); const r = k.w('raus'); k.sfx('fail', r + .25, .5);
    kind(k, 'kiga1', 1, { at: [300, 960, 380] }); kind(k, 'kiga3', 1, { at: [690, 880, 300] });
    k.actor('erzieherin', { at: [1450, 1260, 560], yaw: -.6, lean: [[0, -4], [.4, -12]], tilt: [[0, 0], [.4, -8]], look: [-1, .8], emo: 'smile', arms: [[0, { L: [.5, .5, 'open'], R: [-.02, .74, 'fist', 0, 'mid', 1] }], [r - .1, { L: [.75, .32, 'open', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] }]] });
    k.actor('du5', { at: [760, 1210, 640], yaw: .55, look: [1, -.8], emo: [[0, 'joy'], [.35, 'happy'], [r + .15, 'shocked']], ...(k.t < .35 ? duTanz(k) : { arms: k.t < r + .1 ? { L: [.8, -.3, 'open'], R: [.8, -.3, 'open'] } : { L: [.24, .95, 'relax'], R: [-.25, .3, 'point', 0, 'front'] } }) });
  });
  // 14 "Du hast gewackelt."
  S([6, 'Du', 2], 'kindergarten_a', { blur: 8 }, k => {
    const g = k.w('gewackelt'); k.cam([[0, 960, 540, 1.02], [k.d, 960, 500, 1.12]]); k.sfx('squeak', g + .75, .3);
    const pat = Math.max(0, Math.sin(k.t * 9)) * (k.t < 1.1 ? 1 : 0), z = k.t > g + .75 && k.t < g + 1.15 ? Math.sin(k.t * 60) * .5 + .5 : 0;
    k.actor('du5', { at: [960, 1440, 1100], emo: [[0, 'shocked'], [.35, 'deadpan']], squash: pat * .05, tilt: z * 2, look: [[0, 0, -.6], [.35, 0, -.4], [g + .2, 0, 0]], arms: 'down',
      overHead: c => { if (z) { line(c, [[31, 34], [54, 40 + z * 5], [78, 34]], 7); } } });
    k.draw(c => { const y = 150 + pat * 46 - (k.t > 1.1 ? (k.t - 1.1) * 1500 : 0); tube(c, [1500, -330 + y], [1330, -60 + y], [1110, -16 + y], 120, '#5cc08a', { lw: 12 }); hand(c, 'relax', 1070, 0 + y, 2.75, -1, 2.4, '#8a5636'); });
  });
  // 15 Bank der Ausgeschiedenen: Licht geht auf
  S(7, 'kindergarten_b', { blur: 5 }, k => {
    const e = k.w('es') + .02; k.cam([[0, 930, 640, 1.2], [e, 930, 640, 1.26], [e + .15, 930, 540, 1.03], [k.d, 930, 540, 1.06]]); k.sfx('ding', e, .9);
    raus(k, { at: [560, 1060, 640], yaw: .1, look: [[0, 0, 0], [e + .1, 1, -.6]], arms: { L: [.24, .95, 'relax'], R: [-.5, -.2 + .02 * Math.sin(k.t * 9), 'point', 0, 'front'] } });
    const a = k.actor('du5', { at: [1180, 1060, 680], legs: 'sitfloor', yaw: [[0, -.1], [e, 0]], emo: [[0, 'think'], [e, 'star']], look: [[0, .5, .8], [e - .1, .5, .8], [e, 0, 0]], arms: [[0, 'think'], [e, { L: [.24, .95, 'relax'], R: [.95, -.5, 'pointup'] }]], dy: [[e, 0], [e + .1, -40, 'out'], [e + .25, 0, 'in']] });
    if (k.t > e) { k.fx('glow', { x: a.head[0] + 0, y: a.head[1] - 390, r: 320, a: .55 }); k.prop('stopp_birne', { at: [a.head[0], a.head[1] - 400, 560], an: 1, s: k.kf([[e, 0], [e + .2, 1, 'back']]) }); }
  });
  // 16 Bein hoch: Pause
  S([7, 'Bein'], 'kindergarten_a', k => {
    const h = k.w('hoch') + .22; k.freeze([[h, 99]], { from: [DUX, DUY] }); k.cam([[0, 960, 660, 1.3], [h, 960, 670, 1.36], [k.d, 960, 650, 1.22]]); k.sfx('slide_up', h - .3, .7); k.hopSfx(.1, h, 2.29, .35); k.sfx('pop', k.w('Pause'), .7);
    alle(k, 1); k.actor('du5', { at: [DUX, DUY, DUM], legs: [[0, 'stand'], [h - .2, 'high']], arms: [[0, HUEFT], [h - .22, 'balance'], [h + 1.2, HUEFT]], emo: [[0, 'smug'], [h, 'star'], [h + 1.2, 'smug']], look: [[0, 0, 0], [h + .2, -1, 0], [h + .7, 1, 0], [h + 1.2, 0, 0]] }); zeichen(k, 'pause', k.w('Pause'), { x: 1290, y: 175, s: .95 });
  });
  // 17 Bein runter: weiter
  S([7, 'Bein', 2], 'kindergarten_a', k => {
    const r = k.w('runter') + .2, q = k.w('weiter') - .02; k.freeze([[-9, r]]); k.cam([[0, 970, 925, 3.0], [r, 970, 930, 3.2], [r + .22, 960, 640, 1.22], [k.d, 960, 640, 1.3]]); k.sfx('slide_down', r - .25, .7); k.sfx('thud', r, .7); k.hopSfx(r + .1, k.d, 2.29, .4); k.sfx('pop', q, .7);
    alle(k, 1); k.actor('du5', { at: [DUX, DUY, DUM], legs: [[0, 'high'], [r - .18, 'stand']], arms: [[0, 'balance'], [r, JUBEL]], emo: [[0, 'smug'], [r, 'joy']], dy: [[r + .15, 0], [r + .3, -50, 'out'], [r + .45, 0, 'in'], [r + .6, -50, 'out'], [r + .75, 0, 'in'], [r + .9, -50, 'out'], [r + 1.05, 0, 'in']] });
    k.fx('dust', { x: DUX + 26, y: DUY, t0: r, s: .8 }); zeichen(k, 'play', q, { x: 1290, y: 175, s: .95 }); if (k.t > r) k.fx('notes', { x: 1590, y: 560, n: 5 });
  });
  // 18 Genau ein Fuss am Boden
  S(8, 'kindergarten_a', { blur: 6 }, k => {
    k.freeze(true); const e = k.w('ein') - .02, o = k.w('sein'); k.cam([[0, 960, 560, 1.03], [k.d, 960, 580, 1.12]]); k.sfx('pop', e, .8); k.sfx('swish', .1, .3); k.sfx('ding', o, .7);
    kind(k, 'kiga1', 1, { at: [170, 1020, 620] }); kind(k, 'kiga3', 1, { at: [1760, 1010, 600] });
    k.draw(c => { const u = Math.min(1, Math.max(0, (k.t - e) / .25)); if (u > 0) { c.save(); c.translate(810, 935); c.scale(1, .26); c.beginPath(); c.arc(0, 0, 250 * EASE.back(u) + 8 * Math.sin(k.t * 8), 0, 7); c.restore(); c.lineWidth = 34; c.strokeStyle = INK; c.stroke(); c.lineWidth = 18; c.strokeStyle = '#ffd23e'; c.stroke(); }
      c.save(); c.translate(960, 935); c.scale(1.12, 1.12); beine(c, [0, 235 + 18 * Math.sin(k.t * 5)], { dx: [0, 20 * Math.sin(k.t * 3.1)] }); c.restore(); }, true);
    k.text('1', { at: [520, 640], size: 330, t0: e, color: '#ffd23e', rot: -8 }); zeichen(k, 'ok', o, { x: 1560, y: 330, s: 1.1 });
  });
  // 19 Huepfen geht
  S([8, 'Hüpfen'], 'kindergarten_a', k => {
    k.freeze(true); k.cam([[0, 760, 660, 1.3], [k.d, 1120, 660, 1.32]]); k.hopSfx(0, k.d, 2.6, .9); k.sfx('ding', k.w('geht') + .05, .6); alle(k, 1);
    k.actor('du5', { at: [[0, [470, 1040, 400], 'lin'], [k.d, [1330, 1040, 400], 'lin']], legs: 'hop', freq: 2.6, yaw: .7, arms: 'balance', emo: 'joy' }); zeichen(k, 'ok', k.w('geht') + .05, { x: 1290, y: 175, s: .95 });
  });
  // 20 Hinsetzen nicht
  S([8, 'Hinsetzen'], 'kindergarten_a', k => {
    const z = k.w('nicht') - .04; k.freeze([[-9, z]]); k.cam([[0, 960, 680, 1.36], [z, 960, 700, 1.46], [k.d, 960, 690, 1.42]]); k.sfx('slide_down', z - .3, .6); k.sfx('thud', z, 1); k.sfx('fail', z + .1, .7); k.shake(z, .25, 12); alle(k, 1);
    k.actor('du5', { at: [DUX, 1010, 400], legs: [[0, 'oneleg'], [z - .18, 'sitfloor']], arms: [[0, 'balance'], [z, 'lap']], emo: [[0, 'smile'], [z - .15, 'smile'], [z + .02, 'shocked'], [z + .5, 'annoyed']], look: [[z, 0, 0], [z + .2, -1, 0], [z + .55, 0, 0]] }); k.fx('dust', { x: DUX, y: 1010, t0: z, s: 1.3 }); zeichen(k, 'nein', z + .06, { x: 1290, y: 175, s: .95 });
  });
  // 21 Normales Gehen zaehlt nicht
  S([8, 'Normales'], 'kindergarten_a', k => {
    const z = k.w('nicht') - .05; k.cam([[0, 800, 660, 1.3], [k.d, 1060, 660, 1.3]]); k.hopSfx(0, k.d, 3.4, .3); k.sfx('fail', z, .6); alle(k, 1);
    k.actor('du5', { at: [[0, [540, 1040, 400], 'lin'], [k.d, [1190, 1040, 400], 'lin']], legs: 'walk', freq: 3.4, yaw: .7, dy: -Math.abs(Math.sin(k.t * 3.4 * Math.PI)) * 16, lean: 3 * Math.sin(k.t * 3.4 * Math.PI), arms: { L: [.5, .62 + .22 * Math.sin(k.t * 3.4 * Math.PI), 'fist'], R: [.5, .62 - .22 * Math.sin(k.t * 3.4 * Math.PI), 'fist'] }, emo: [[0, 'determined'], [z, 'confused']], look: [[0, 0, .3], [z, 0, .3], [z + .15, -1, 0]] }); zeichen(k, 'nein', z, { x: 1290, y: 175, s: .95 });
  });
  // 22 Der andere Fuss ist schon unterwegs
  S([8, 'da'], 'kindergarten_a', { blur: 6 }, k => {
    k.cam([[0, 900, 560, 1.05], [k.d, 1020, 570, 1.12]]); const f = 1.15; for (let i = 0; i < 6; i++) k.sfx('thud', i / (2 * f) * 1 + .02, .4);
    kind(k, 'kiga1', 1, { at: [230, 1020, 620] }); kind(k, 'kiga2', 1, { at: [1720, 1030, 600] });
    const ph = k.t * f * 2 % 2, hl = ph < 1 ? 0 : Math.sin((ph - 1) * Math.PI) * 170, hr = ph < 1 ? Math.sin(ph * Math.PI) * 170 : 0, li = ph >= 1;
    k.draw(c => { c.translate(960, 940); c.scale(1.12, 1.12); beine(c, [hl, hr]);
      const x = li ? -330 : 330, y = -120 - (li ? hl : hr); const a = li ? 1 : -1; for (const [w, q] of [[36, INK], [18, '#ff4b5c']]) { line(c, [[x, y + 110], [x, y - 40]], w, q); line(c, [[x - 36, y], [x, y - 44]], w, q); line(c, [[x + 36, y], [x, y - 44]], w, q); } void a; });
  });
  // 23 Tauschen? Das Standbein kann nicht mehr
  S([8, 'Und'], 'kindergarten_b', { blur: 6 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.02], [k.d, 960, 540, 1.1]]); const z = Math.sin(k.t * 46) * 5; k.sfx('creak', .1, .5); k.sfx('shiver', .3, .5); kind(k, 'kiga3', 1, { at: [330, 1090, 560] }); kind(k, 'kiga1', 1, { at: [1640, 1090, 560] });
    const a = k.actor('du5', { at: [960, 1230, 860], dx: z, legs: 'oneleg', emo: [[0, 'strain'], [.7, 'think']], look: [[0, 0, 0], [.6, 0, 0], [.75, .5, 1]], lean: z * .5, tilt: [[.6, 0], [.8, 8]], arms: 'balance' }); k.fx('sweatfly', { x: a.head[0], y: a.head[1], r: 260, free: true });
  });
  // 24 Der andere Fuss beruehrt den Boden
  S([8, 'Sobald'], 'kindergarten_a', { blur: 6 }, k => {
    const b = k.w('berührt') + .06; k.freeze([[-9, b]], {}); k.cam([[0, 960, 560, 1.05], [b - .1, 960, 640, 1.3], [b + .06, 960, 600, 1.12], [k.d, 960, 600, 1.12]]); k.shake(b, .3, 26); k.sfx('suspense_hit', .05, .5); k.sfx('shiver', .5, .5); k.sfx('thud', b, 1);
    const u = k.t < b ? k.kf([[0, 235], [.45, 190], [.9, 90], [b - .25, 34], [b, 0, 'in']]) : 0, r = k.t < b ? k.kf([[0, 0], [b - .02, 0]]) : 0, z = k.t < b ? Math.sin(k.t * 44) * 5 : 0;
    kind(k, 'kiga1', 1, { at: [170, 1020, 620] }); kind(k, 'kiga3', 1, { at: [1760, 1010, 600] });
    k.draw(c => { c.translate(960, 935); c.scale(1.12, 1.12); beine(c, [r, u], { dx: [z, z * 1.6] }); }, true); if (k.t >= b) k.fx('impact', { x: 1105, y: 940, t0: b, s: 1.6, dur: .3 }); k.fx('dust', { x: 1105, y: 940, t0: b, s: 1.8 });
  });
  // 25 Alles laeuft los
  S([8, 'läuft'], 'kindergarten_a', k => {
    const t1 = .42; k.cam([[0, 960, 640, 1.2], [t1, 960, 660, 1.34], [k.d, 960, 640, 1.26]]); k.shake(t1, .4, 24); k.sfx('gasp', 0, .5); k.sfx('boing', t1, .9); k.sfx('thud', t1, 1); k.sfx('thud', t1 + .46, .8); uhr(k); erz(k, { r: { an: true, play: 1 }, emo: 'joy', tilt: Math.sin(k.t * 7) * 6 }); raus(k, { emo: 'laugh', arms: JUBEL });
    const u = Math.max(0, k.t - t1), F = .46, q = Math.min(1, u / F), a = k.actor('du5', { at: [DUX, 1040, DUM], dy: -1760 * q * (1 - q), rot: q * 360, legs: u >= F ? 'sitfloor' : u ? 'jump' : 'stand', emo: [[0, 'shocked'], [t1, 'ko'], [t1 + F, 'dizzy']], arms: u >= F ? 'down' : JUBEL, yaw: 0 });
    const o = (d) => ({ legs: k.t < t1 ? 'run' : 'stand', freq: 3, yaw: d * .7, emo: k.t < t1 ? 'laugh' : 'joy' }); const X = (a, b) => [[0, a, 'lin'], [t1, b, 'lin'], [t1 + .3, [b[0] + (a[0] - b[0]) * .22, b[1], b[2]], 'out']];
    kind(k, 'kiga3', 1, { at: X([300, 990, 380], [760, 960, 370]), ...o(1) }); kind(k, 'kiga1', 1, { at: X([120, 1060, 400], [640, 1040, 395]), ...o(1) }); kind(k, 'kiga2', 1, { at: X([1700, 1010, 385], [1220, 1000, 385]), ...o(-1) }); k.fx('impact', { x: 960, y: 830, t0: t1, s: 1.9, dur: .24 }); if (u > F) k.fx('stars', { x: a.head[0], y: a.top + 40, r: 120 });
  });
  // 26 So viel Zeit, wie du auf einem Bein stehen kannst
  S(9, 'kindergarten_b', { blur: 4 }, k => {
    const e = k.w('kannst') + .12, s0 = .35; k.freeze([[s0, e]], { from: [960, 1010] }); k.cam([[0, 960, 560, 1.02], [e, 960, 560, 1.1], [k.d, 960, 560, 1.06]]); k.sfx('slide_up', s0 - .2, .6); for (let i = 0; i < 7; i++) k.sfx('tick', s0 + .3 + i * .42, .35 + i * .08); k.sfx('fail', e, .5); k.sfx('thud', e, .8);
    kind(k, 'kiga1', 1, { at: [330, 1020, 520] }); kind(k, 'kiga2', 1, { at: [1630, 1030, 520] });
    const u = Math.max(0, Math.min(1, (k.t - s0) / (e - s0))), z = Math.sin(k.t * 42) * 9 * u * u * (k.t < e ? 1 : 0);
    const a = k.actor('du5', { at: [900, 1010, 590], dx: z, lean: z * .9, legs: [[0, 'stand'], [s0 - .18, 'high'], [e - .15, 'stand']], arms: [[0, 'down'], [s0 - .18, 'balance'], [e, 'down']], emo: [[0, 'smile'], [s0, 'smug'], [s0 + 1.2, 'worried'], [s0 + 2.1, 'strain'], [e, 'dizzy']], look: [[0, 0, 0], [s0 + .8, .9, -.6], [e, 0, 0]] }); if (u > .55 && u < 1) k.fx('sweatfly', { x: a.head[0], y: a.head[1], r: 190, free: true });
    k.prop('stopp_uhr', { at: [1350, 360, 400], rest: 1 - u, s: k.kf([[0, 0], [.25, 1, 'back']]) * (1 + (u > .7 && u < 1 ? Math.abs(Math.sin(k.t * 12)) * .08 : 0)), rot: u > .7 && u < 1 ? Math.sin(k.t * 40) * 4 : 0, free: true });
  });
  // 27 Wie lange schaffst DU das?
  S(10, 'kindergarten_b', { blur: 8 }, k => {
    const d = k.w('du'), p = k.kf([[0, 0], [d - .2, 0], [d, 1, 'back']]); k.mood('neugierig'); k.cam([[0, 960, 540, 1.0], [d - .1, 960, 530, 1.05], [d + .1, 960, 500, 1.13], [k.d, 960, 492, 1.16]]); k.sfx('pop', d - .1, .8); k.sfx('swish', 0, .4);
    k.actor('du5', { at: [850, 1420, 1080], yaw: 0, emo: [[0, 'curious'], [d, 'smug']], tilt: [[0, 0], [.5, 7], [d, -5]], look: [0, 0], arms: { L: [.24, .95, 'relax'], R: [.6, .95, 'relax'] } });
    if (p > 0) k.draw(c => { c.translate(1420, 800 + 420 * (1 - p)); c.rotate(-.12); c.scale(1.5 * p, 1.5 * p); tube(c, [90, 420], [60, 250], [30, 120], 150, '#1f9d8f', { lw: 12 }); shape(c, rr(-70, 60, 180, 60, 20), '#1b8a7e', { shW: 16 }); shape(c, smooth([[-96, 20], [-104, -56], [-40, -100], [60, -96], [112, -40], [100, 40], [20, 80], [-60, 70]]), HAUT, { shW: 34 }); for (const [x, y] of [[64, -34], [70, 10], [44, 44]]) line(c, [[x - 34, y], [x + 22, y + 4]], 9); shape(c, smooth([[-104, 30], [-60, 4], [0, 22], [-4, 58], [-60, 74]]), HAUT, { lw: 9, shW: 14 }); shape(c, ell(-22, -44, 58, 60), HAUT, { shW: 24 }); c.beginPath(); c.arc(-26, -48, 26, .4, 4.6); c.strokeStyle = 'rgba(120,60,60,.35)'; c.lineWidth = 7; c.stroke(); });
  });
  // 28 Los, steh auf
  S([10, 'Los'], 'kindergarten_b', { blur: 6 }, k => {
    const l = .06, a = k.w('auf'); k.cam([[0, 960, 540, 1.05], [a, 960, 540, 1.05], [a + .2, 960, 500, 1.0], [k.d, 960, 500, 1.02]]); k.sfx('applause', l, .25); k.sfx('swish', a - .1, .8); k.sfx('boing', a, .5);
    const u = k.kf([[0, .5], [a - .3, .5], [a - .08, 1, 'io'], [a + .12, -.45, 'out'], [a + .5, -.35]]), cl = k.t < a - .35 ? Math.abs(Math.sin(k.t * 14)) * .22 : 0;
    k.actor('du5', { at: [960, 1190, 780], emo: [[0, 'happy'], [a, 'joy'], [a + .55, 'happy']], crouch: k.kf([[a - .3, 0], [a - .05, .9], [a + .1, 0, 'out']]), dy: [[a - .02, 0], [a + .18, -110, 'out'], [a + .4, 0, 'in']], arms: k.t < a - .35 ? { L: [-.18 - .1 + cl, .3, 'open', 0, 'front'], R: [-.18 - .1 + cl, .3, 'open', 0, 'front'] } : { L: [.72, u, 'palm', 0, 'front'], R: [.72, u, 'palm', 0, 'front'] } });
    if (k.t > a) for (const x of [420, 1500]) k.draw(c => { const v = Math.min(1, (k.t - a) / .3), y = 860 - 330 * EASE.out(v); for (const [w, q] of [[56, INK], [30, '#ffd23e']]) { line(c, [[x, 860], [x, y]], w, q); line(c, [[x - 70, y + 74], [x, y]], w, q); line(c, [[x + 70, y + 74], [x, y]], w, q); } });
  });
  // 29 Ich warte. Stoppuhr laeuft
  S([10, 'Ich'], 'kindergarten_b', { blur: 5 }, k => {
    const h = .5, st = k.le(10); k.freeze([[h, 99]], { from: [640, 1010] }); k.cam([[0, 960, 540, 1.02], [k.d, 960, 540, 1.09]]); k.sfx('slide_up', h - .2, .6); k.sfx('click', st, 1); for (let i = 1; i < 6; i++) k.sfx(i % 2 ? 'tick' : 'tock', st + i * .5, .6);
    kind(k, 'kiga3', 1, { at: [1770, 960, 430] }); kind(k, 'kiga1', 1, { at: [150, 960, 430] });
    k.actor('du5', { at: [600, 1040, 680], legs: [[0, 'stand'], [h - .18, 'high']], arms: [[0, HUEFT], [h - .1, 'balance'], [st - .1, HUEFT], [st + .4, { L: [.5, .6, 'fist'], R: [.95, -.15, 'point'] }], [st + 1.2, HUEFT]], emo: [[0, 'happy'], [k.w('warte'), 'smug'], [st + 1.3, 'curious'], [st + 1.9, 'deadpan']], yaw: [[st + .3, 0], [st + .5, .5], [st + 1.0, .5], [st + 1.25, 0]], look: [[0, 0, 0], [st + .3, 0, 0], [st + .5, 1, -.2], [st + 1.0, 1, -.2], [st + 1.25, 0, 0]], tilt: [[st + 1.2, 0], [st + 1.4, 8], [st + 1.9, 8], [st + 2.05, 0]] });
    k.prop('stopp_uhr', { at: [1290, 580, 860], sek: Math.max(0, k.t - st), s: k.kf([[.1, 0], [.4, 1, 'back']]), rot: k.t > st && k.t < st + .2 ? Math.sin(k.t * 60) * 3 : 0, free: true });
  });
  // 30 Schreib deine Sekunden in die Kommentare
  S(11, 'kindergarten_b', { blur: 6 }, k => {
    const s = k.w('Sekunden'), m = k.w('Kommentare') + .25; k.mood('froehlich'); k.cam([[0, 960, 540, 1.0], [k.d, 960, 540, 1.06]]); k.sfx('pop', .12, .8); for (let i = 0; i < 6; i++) k.sfx('click', s + i * .09, .5); k.sfx('swish', m, .6); k.sfx('ding', m + .15, .6);
    k.actor('du5', { at: [450, 1190, 760], yaw: .35, emo: [[0, 'happy'], [m, 'joy']], look: [[0, 0, 0], [.4, 1, -.1], [m, 0, 0]], arms: [[0, 'wave'], [.35, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [1, -.3, 'point'] }], [m + .1, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.75, .5, 'point', 0, 'front'] }]] });
    const n = Math.max(0, Math.min(11, Math.floor((k.t - s + .1) / .085)));
    k.bubble('', { at: [1290, 430], to: [800, 730], w: 900, h: 400, t0: .1, draw: (c, w, h) => {
      shape(c, ell(-w / 2 + 120, -h / 2 + 118, 62), '#5aa9ff', { lw: 9, shW: 18 }); shape(c, ell(-w / 2 + 120, -h / 2 + 100, 23), '#ffffff', { lw: 0, sh: false }); c.save(); c.beginPath(); c.arc(-w / 2 + 120, -h / 2 + 118, 56, 0, 7); c.clip(); shape(c, ell(-w / 2 + 120, -h / 2 + 172, 46, 42), '#ffffff', { lw: 0, sh: false }); c.restore();
      c.font = '56px Lilita'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#8a86b8'; c.fillText('DU', -w / 2 + 210, -h / 2 + 88); c.fillStyle = INK; c.font = '104px Lilita'; const tx = '37 Sekunden'.slice(0, n); c.fillText(tx, -w / 2 + 210, 4); if (k.t * 3 % 1 < .6 && k.t < m) { const x = -w / 2 + 218 + c.measureText(tx).width; c.fillRect(x, -44, 9, 92); }
      c.save(); c.translate(w / 2 - 150, h / 2 - 66); const q = k.t > m ? 1 + .25 * Math.max(0, 1 - (k.t - m) * 4) : 1; c.scale(q, q); shape(c, rr(-104, -38, 208, 76, 38), k.t > m ? '#4fcf6e' : '#ff4b5c', { lw: 9, shW: 14 }); c.fillStyle = '#ffffff'; if (k.t > m) { line(c, [[-22, 2], [-4, 18]], 14, '#ffffff'); line(c, [[-4, 18], [28, -18]], 14, '#ffffff'); } else { c.beginPath(); poly([[-24, -22], [30, 0], [-24, 22], [-14, 0]])(c); c.fill(); } c.restore();
      c.save(); c.translate(-w / 2 + 236, h / 2 - 66); const g = k.t > m + .15 ? EASE.back(Math.min(1, (k.t - m - .15) / .2)) : 0; c.scale(g, g); P.draw(c, 'heart', {}, 0); c.restore(); } });
  });
  // 31 Wer umfaellt, schreibt auch
  S([11, 'Wer'], 'kindergarten_a', { blur: 3 }, k => {
    const f = k.w('umfällt') + .42, g = k.w('auch') - .02, x0 = 1180, y0 = 985, m = 330; k.cam([[0, 960, 590, 1.12], [f, 930, 620, 1.16], [k.d, 900, 620, 1.22]]); k.sfx('squeak', .05, .5); k.sfx('slide_down', f - .3, .5); k.sfx('bigthud', f, 1); k.sfx('pop', g, .8); k.shake(f, .4, 26);
    uhr(k); raus(k, { at: [330, 960, 340], emo: [[0, 'curious'], [f + .1, 'laugh']], arms: [[0, 'down'], [f + .1, JUBEL]], look: [1, 0] });
    const th = k.t < f - .38 ? Math.sin(k.t * 22) * 7 : k.kf([[f - .38, 6], [f, -88, 'in'], [f + .08, -82, 'out'], [f + .17, -88, 'in']]), H = 1.78 * m * 214 / (214 + 206 + 144 * 1.86), r = th * Math.PI / 180;
    const e = k.actor('erzieherin', { at: [x0, y0, m], rot: th, dx: Math.sin(r) * H, dy: H * (1 - Math.cos(r)) - Math.abs(Math.sin(r)) * .13 * m, legs: [[0, 'high'], [f, 'stand']], emo: [[0, 'scared'], [f, 'ko'], [g, 'awkward']], arms: [[0, 'balance'], [f + .1, 'down']], yaw: -.2 }); k.fx('dust', { x: x0 - 330, y: y0 + 8, t0: f, s: 2, n: 11, dur: .8 }); void e;
    k.actor('du5', { at: [1510, 1010, 390], yaw: [[0, -.5], [f + .5, 0]], look: [[0, -1, 0], [f, -1, .6], [f + .45, 0, 0]], emo: [[0, 'curious'], [f - .1, 'surprised'], [f + .4, 'deadpan']], arms: [[0, 'down'], [f + .35, 'shrug']], dy: [[f, 0], [f + .1, -40, 'out'], [f + .22, 0, 'in']] });
    k.bubble('2 Sekunden.', { at: [600, 560], to: [720, 850], size: 84, t0: g });
  });
};
