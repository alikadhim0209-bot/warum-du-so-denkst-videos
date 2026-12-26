// Bewegungsprobe: Flug von oben, Mitfahren, Kreisen, Reissschwenk, dicht heran. Nichts steht still.
module.exports = (S, T) => {
  const { P, shape, line, ell, poly, rr, smooth, rnd, clamp, INK } = T, D = Math.PI / 180, mix = (a, b, u) => a + (b - a) * u, gl = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const A = (k, n, welt, o) => k.actor(n, { welt, ruhig: true, ...o });

  // ---------- Requisiten, die sich immer bewegen ----------
  P.reg('probe_eis', (c, o, t) => { const w = Math.sin(t * 9) * .02; c.save(); c.rotate(w); shape(c, poly([[-24, 0], [24, 0], [0, 86]]), '#e2a556', { lw: 7, shW: 14 }); line(c, [[-14, 14], [6, 52]], 4, '#b97d34'); line(c, [[14, 14], [-6, 52]], 4, '#b97d34'); shape(c, ell(0, -14, 33, 30), o.f || '#ff9ec2', { lw: 8, shW: 14 }); if (o.oben !== false) shape(c, ell(-2, -54, 29, 27), o.f2 || '#fff3d0', { lw: 8, shW: 12 }); c.restore(); });
  P.reg('probe_kugel', (c, o) => { const q = o.platt || 0; if (q < .2) return shape(c, ell(0, 0, 29, 27), '#fff3d0', { lw: 3.4, shW: 10 });
    const b = 40 * (1 + q * .45), h = 30 * (1.25 - q * .7), l = o.lauf || 0; shape(c, smooth([[-b, 4], [-b * .62, -h], [0, -h * 1.35], [b * .62, -h], [b, 4], [b * .9, 20 + 16 * l], [b * .66, 12], [b * .34, 16 + 30 * l], [b * .1, 12], [-b * .3, 14 + 12 * l], [-b * .5, 11], [-b * .82, 18 + 24 * l]]), '#fff3d0', { lw: 3.4, shW: 12 }); });
  P.reg('probe_laterne', (c, o, t) => { line(c, [[0, 0], [0, -1180]], 44); line(c, [[0, -6], [0, -1180]], 28, '#3d5a58'); shape(c, rr(-46, -70, 92, 74, 14), '#3d5a58', { lw: 9, shW: 14 }); shape(c, poly([[-66, -1330], [66, -1330], [44, -1180], [-44, -1180]]), '#ffe39a', { lw: 10, shW: 16 }); shape(c, poly([[-84, -1330], [84, -1330], [0, -1410]]), '#3d5a58', { lw: 10, shW: 14 });
    const w = Math.sin(t * 1.9 + (o.seed || 0)) * .07; c.save(); c.translate(0, -880); c.rotate(w); line(c, [[0, 0], [-90, 26]], 8); shape(c, smooth([[-160, 20], [-24, 20], [-44, 92], [-140, 92]]), '#9a5a34', { lw: 9, shW: 14 }); for (let i = 0; i < 9; i++) { const a = Math.sin(t * 2.3 + i) * 4; shape(c, ell(-160 + i * 17 + a, 6 + (i % 3) * 13, 22, 20), i % 2 ? '#ff6f91' : '#5aa05a', { lw: 7, shW: 8 }); } c.restore(); });
  // Wimpelkette zwischen zwei Weltpunkten, weht
  const wimpel = (k, a, b, n, seed) => { const t = k.wt, F = ['#ff6f61', '#ffd23e', '#4db4ff', '#7ee08a', '#ffffff']; const p = u => { const h = 4 * u * (1 - u); return k.p3(mix(a[0], b[0], u), mix(a[1], b[1], u) + Math.sin(t * 1.4 + seed) * .06 * h, mix(a[2], b[2], u) - .42 * h + Math.sin(t * 1.9 + u * 6 + seed) * .025); };
    k.draw(c => { let q = []; for (let i = 0; i <= 24; i++) { const z = p(i / 24); q.push([z.x, z.y]); } line(c, q, 5); for (let i = 0; i < n; i++) { const u = (i + .5) / n, z = p(u), s = z.ppm * .001; const w = Math.sin(t * 3.4 + i * .9 + seed) * .34 + .16; c.save(); c.translate(z.x, z.y); c.transform(1, 0, w, 1, 0, 0); shape(c, poly([[-105 * s, 0], [105 * s, 0], [0, 250 * s]]), F[(i + seed) % 5], { lw: Math.max(2.5, 26 * s), shW: 24 * s }); c.restore(); } }); };
  // Bluetenstaub im Licht: schwebt in der Welt, zieht deshalb bei jeder Fahrt richtig mit
  const staub = (k, x0, x1, y0, y1, n = 44) => { const t = k.wt; k.draw(c => { for (let i = 0; i < n; i++) { const p = k.p3(mix(x0, x1, rnd(i)) + Math.sin(t * .5 + i) * .16 + t * .1, mix(y0, y1, rnd(i + 60)), .3 + rnd(i + 120) * 2 + Math.sin(t * .8 + i * 2) * .12); if (p.z < .5) continue; const r = Math.min(9, p.ppm * (.006 + rnd(i + 7) * .007)); c.globalAlpha = (.25 + .45 * Math.abs(Math.sin(t * .9 + i))) * clamp((p.z - .5) * 2); c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fillStyle = '#fff4c8'; c.fill(); } }); };
  const taube = (k, i, a, b, t0, d) => { const u = (k.t - t0) / d; if (u < 0 || u > 1) return; const e = u * u * .5 + u * .5; k.prop('pigeon', { welt: [mix(a[0], b[0], e), mix(a[1], b[1], e), mix(a[2], b[2], e)], fly: 1, seed: i * 2, s: .75, schatten: 0, flip: b[0] < a[0], rot: -14 + Math.sin(k.t * 5 + i) * 5 }); };
  // Leute, die immer unterwegs sind
  const leute = k => { const t = k.shot.t0 + k.t; const g = (n, x, y, v, o) => { const w = [[-1, x - v, y], [8, x + 8 * v, y]]; A(k, n, w.map(q => [...q, 'lin']), { blick: v > 0 ? 0 : 180, legs: 'walk', arms: 'walk', talk: false, ...o }); }; return g; };

  // 1  Flug von oben in die Strasse hinein
  S(1, 'e10_strasse_a', { fahrt: 'e10_strasse_p_flug' }, k => {
    k.weg([0, 1, 'flug']); k.hand(3, 1); k.mood('froehlich'); k.sfx('wind', 0, .5); k.sfx('whoosh2', .25, .55); k.sfx('flap', .75, .7); k.sfx('chirp', 1.7, .4);
    const g = leute(k);
    g('becker', -5.2, 2.0, -.8, { emo: 'happy', kopf: 22 }); g('rohrbach', -18.4, 2.1, .95, { emo: 'neutral' }); g('brandt', -2.6, 2.4, -1.0, { emo: 'smile' });
    A(k, 'jule12', [[0, -13.35, 1.75, 'lin'], [3.4, -9.4, 1.75, 'lin']], { blick: 0, legs: 'walk', arms: { L: [.34, .3, 'fist', 0, 'front'], R: [.6, .16, 'fist', 0, 'front'] }, hold: { L: { p: 'probe_eis', s: 1 }, R: { p: 'probe_eis', s: 1, f: '#8fd6b4' } }, emo: 'smile', kopf: -24 });
    A(k, 'du12', [[0, -14.55, 1.35, 'lin'], [3.4, -10.6, 1.35, 'lin']], { blick: 0, legs: 'walk', arms: 'walk', emo: [[0, 'happy'], [2.2, 'joy']], kopf: [[0, -10], [1.6, -10], [2.2, -42]] });
    wimpel(k, [-20.5, 2.9, 3.35], [-15.6, -.4, 3.5], 11, 0); wimpel(k, [-15.6, -.4, 3.5], [-9.6, 2.9, 3.35], 11, 2); k.prop('probe_laterne', { welt: [-15.6, -.4, 0], seed: 1 });
    staub(k, -18, -6, -5, 2.4, 60);
    for (let i = 0; i < 7; i++) taube(k, i, [-15.8 + rnd(i) * 3, -.9 - rnd(i + 5) * 2, .1], [-19 - rnd(i + 3) * 4, -8.2 - rnd(i + 8) * 2.4, 5.2 + rnd(i + 2) * 2.6], .55 + i * .07, 1.7);
  });

  // 2  Mitfahren: vorn ziehen Laternen vorbei, hinten die Laeden
  S(1, 'e10_strasse_a', { fahrt: 'e10_strasse_t_lang', lead: .22 }, k => {
    const v = 1.22, u = x => (x + 24 - 1.32) / 22, x0 = -19.6; k.weg([[0, u(x0 - .25), 'lin'], [k.d, u(x0 + v * k.d + .12), 'lin']]); k.schaerfe(6.4, 5); k.cam([[0, 960, 560, 1.16], [k.d, 975, 566, 1.24]]); k.hand(5, 1.15);
    k.sfx('swish', .5, .35); k.sfx('swish', 2.2, .35); const g = leute(k); g('becker', -13.4, 2.35, -.75, { emo: 'happy', kopf: 25 });
    A(k, 'jule12', [[0, x0 + 1.05, 1.72, 'lin'], [6, x0 + 1.05 + v * 6, 1.72, 'lin']], { blick: 0, legs: 'walk', arms: { L: [.34, .3, 'fist', 0, 'front'], R: [.6, .16, 'fist', 0, 'front'] }, hold: { L: { p: 'probe_eis', s: 1 }, R: { p: 'probe_eis', s: 1, f: '#8fd6b4' } }, emo: [[0, 'smile'], [k.w('Händen') + .1, 'think'], [k.w('was') + .1, 'smug']], kopf: [[0, -40], [k.w('leeren'), -40], [k.w('leeren') + .4, -100]] });
    A(k, 'du12', [[0, x0 - .28, 1.0, 'lin'], [6, x0 - .28 + v * 6, 1.0, 'lin']], { blick: 0, legs: 'walk', arms: [[0, 'walk'], [k.w('nicht') - .1, 'shrug'], [k.w('Ich', 2) - .05, 'walk'], [k.w('leih'), { L: [.12, .9, 'relax'], R: [.62, -.42, 'point'] }], [k.w('was') + .35, 'walk']], emo: [[0, 'happy'], [k.w('nicht') - .05, 'surprised'], [k.w('Ich', 2), 'smug'], [k.w('vorher') + .1, 'joy']], kopf: [[0, -52], [k.w('leeren'), -52], [k.w('leeren') + .35, -30], [k.w('leih'), -30], [k.w('leih') + .35, -62]] });
    k.prop('probe_laterne', { welt: [-17.9, -1.75, 0], seed: 2, weich: 9 }); k.prop('probe_laterne', { welt: [-15.2, -1.75, 0], seed: 4, weich: 9 }); staub(k, -21, -12, -2.6, 2.2, 50);
  });

  // 3  Kreisen um die beiden: DU nimmt Jule ein Eis ab
  S([2], 'e10_strasse_a', { fahrt: 'e10_strasse_p_kreis', lead: .3 }, k => {
    const n = k.w('nehm') - .05; k.weg([0, 1, 'sanft']); k.schaerfe(3.0, 4.5); k.hand(5, 1.2); k.sfx('pop', n + .34, .7);
    const eisL = { p: 'probe_eis', s: 1 }, eisR = { p: 'probe_eis', s: 1, f: '#8fd6b4' }, g = leute(k); g('rohrbach', -11.6, 2.25, .62, {}); 
    const jule = () => A(k, 'jule12', [-7.36, 1.3], { zu: [-8.64, 1.3], arms: [[0, { L: [.3, .34, 'fist', 0, 'front'], R: [.3, .3, 'fist', 0, 'front'] }], [n + .36, { L: [.3, .34, 'fist', 0, 'front'], R: [.34, .16, 'open', 0, 'front'] }], [n + .95, 'hipL']], hold: [[0, { L: eisL, R: eisR }], [n + .34, { L: eisL }]], emo: [[0, 'curious'], [k.w('Hände') + .1, 'deadpan'], [n + .36, 'shocked'], [n + .9, 'annoyed']], look: [.1, .1], tilt: [[0, 3], [n, 3], [n + .5, -6]], lean: [[n, 0], [n + .4, -5], [n + .9, 0]] });
    const du = () => A(k, 'du12', [[n - .12, -8.64, 1.3], [n + .26, -8.52, 1.3], [n + .5, -8.52, 1.3], [n + .9, -8.8, 1.3]], { zu: [-7.36, 1.3], arms: [[0, 'down'], [.24, { L: [.5, .42, 'palm', 0, 'front'], R: [.5, .42, 'palm', 0, 'front'] }], [k.w('Hände') + .5, 'shrug'], [n - .12, { R: [.86, .3, 'open', 0, 'front'], L: [.16, .9, 'relax'] }], [n + .42, { R: [.06, .1, 'fist', 0, 'front'], L: [.3, .75, 'fist'] }]], hold: [[0, null], [n + .34, { R: eisR }]], emo: [[0, 'awkward'], [k.w('Hände') + .1, 'sad'], [n - .02, 'smug'], [n + .42, 'joy']], tilt: [[0, 0], [.5, 6], [n - .1, 6], [n + .2, -3]], lean: [[n - .2, 0], [n + .2, 9], [n + .75, -3], [n + 1.1, 0]], look: [0, .1] });
    const z = k.p3(-7.36, 1.3, 1).z > k.p3(-8.64, 1.3, 1).z; if (z) { jule(); du(); } else { du(); jule(); } staub(k, -10.5, -5.5, -1, 2.4, 46);
  });

  // 4  Reissschwenk, dann langsam dicht heran. Die obere Kugel geht hoch hinaus
  S([3], 'e10_strasse_a', { fahrt: 'e10_strasse_p_nah', lead: .34 }, k => {
    const h = k.w('hoch') + .02, X = -5.6, Y = 1.5; k.trans('reiss', .36); k.sfx('whoosh', 0, 1); k.weg([0, .74, 'sanft']); k.schaerfe(2.3, 6); k.hand(5, 1.25);
    const lande = h + 1.05; k.sfx('slide_up', h + .05, .55); k.sfx('splat', lande, .9); k.shake(lande, .35, 13); k.sfx('ding', lande + .62, .35);
    const g = leute(k); g('becker', -9.7, 2.3, .55, { emo: 'happy' });
    const kopf = 1.5; // Meter: Scheitel
    const f = A(k, 'du12', [X, Y], { blick: -92, arms: [[0, { L: [.5, .2, 'palm'], R: [.42, .05, 'fist', 0, 'front'] }], [k.w('meine') - .1, { L: [.95, -.12, 'palm'], R: [.4, -.1, 'fist', 0, 'front'] }], [h - .3, { L: [.4, .5, 'fist'], R: [.36, .36, 'fist', 0, 'front'] }], [h, { L: [.7, -.3, 'open'], R: [.46, -.72, 'fist', 0, 'front'] }], [lande + .02, { L: [.6, .5, 'open'], R: [.4, .2, 'fist', 0, 'front'] }]], hold: [[0, { R: { p: 'probe_eis', s: 1, f: '#8fd6b4' } }], [h + .08, { R: { p: 'probe_eis', s: 1, f: '#8fd6b4', oben: false } }]],
      emo: [[0, 'joy'], [k.w('meine') - .1, 'proud'], [k.w('Es') - .05, 'determined'], [h, 'laugh'], [h + .5, 'surprised'], [lande, 'dizzy'], [lande + .4, 'deadpan']], look: [[0, 0, 0], [h + .1, 0, 0], [h + .4, 0, -1], [lande - .05, 0, -.8], [lande + .4, 0, 0]], pitch: [[h + .1, 0], [h + .45, -.7], [lande - .04, -.6], [lande + .08, .5], [lande + .5, 0]], tilt: [[0, -5], [k.w('Damen'), 6], [h - .2, -3], [h + .2, 4], [lande, 0], [lande + .5, 5]], lean: [[0, -3], [h - .3, 0], [h - .05, 6], [h + .25, -5], [lande, 0]], squash: [[lande - .02, 0], [lande + .07, .13], [lande + .22, -.05], [lande + .38, .02], [lande + .55, 0]], crouch: [[lande, 0], [lande + .1, .16], [lande + .45, 0]] });
    const s = f.ppm / 400; if (k.t >= h + .08 && k.t < lande) { const u = (k.t - h - .08) / (lande - h - .08), a = [f.handR.x || f.handR[0], (f.handR.y || f.handR[1]) - 74 * s], b = [f.head.x || f.head[0], f.scheitel - 112 * s], x = mix(a[0], b[0], gl(u)), y = mix(a[1], b[1], u) - 1500 * s * u * (1 - u); k.draw(c => { c.translate(x, y); c.rotate(u * 9); c.scale(s, s); P.draw(c, 'probe_kugel', {}, k.t); }); }
    if (k.t >= lande) { const u = k.t - lande, q = .75 + .35 * Math.exp(-6 * u) * Math.cos(22 * u), hd = f.head, x = hd.x || hd[0]; k.draw(c => { c.translate(x, f.scheitel - 100 * s); c.rotate(Math.sin(u * 7) * .06 * Math.exp(-1.2 * u) + .05); c.scale(s * 1.25, s * 1.25); P.draw(c, 'probe_kugel', { platt: q, lauf: 1 - Math.exp(-1.6 * u) }, k.t); }); for (let i = 0; i < 8; i++) { const w = -Math.PI * (i + .5) / 8, r = (62 + 330 * u) * s, a = 1 - u * 2.2; if (a > 0) k.draw(c => { c.globalAlpha = a; shape(c, ell(x + Math.cos(w) * r * 1.4, f.scheitel - 100 * s + Math.sin(w) * r + 900 * s * u * u, 11 * s, 11 * s), '#fff3d0', { lw: 3 * s, sh: false }); }); } }
    staub(k, -7.6, -3.6, -.6, 2.4, 40);
  });
};
