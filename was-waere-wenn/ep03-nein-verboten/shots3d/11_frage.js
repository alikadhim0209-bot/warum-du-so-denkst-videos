// Kapitel 11 - Hinter dem Tor: Lottes Frage. Wenige Einstellungen, lange Stille.
module.exports = (S, L) => {
  const O = require('./_ob')(L), { P, line, ell, shape, col } = L, K = 'sportplatz_a', F = n => ({ fahrt: 'sportplatz_' + n }), vor = O.vor, cl = O.cl;
  const ROT = '#d8372f', GRUEN = '#2e9e57';
  const trikot = (c, i) => { const W = i.B.tw / 2, h = i.B.th, d = (i.dreh || 0) * Math.PI / 180, s = Math.sin(d), z = Math.cos(d), r = z < 0 ? -1 : 1, x = r * s * W * .9; c.save(); c.translate(i.hip[0], i.hip[1]); const b = W * (1.0 - .22 * s * s); c.beginPath(); c.moveTo(-b * .4, -h - 2); c.quadraticCurveTo(-b, -h + 2, -b, -h * .74); c.lineTo(-b * .92, 6); c.quadraticCurveTo(0, 18, b * .92, 6); c.lineTo(b, -h * .74); c.quadraticCurveTo(b, -h + 2, b * .4, -h - 2); c.closePath(); c.clip(); c.fillStyle = col(GRUEN); if (r > 0) c.fillRect(x, -h * 1.1, W * 3, h * 1.4); else c.fillRect(-W * 3, -h * 1.1, W * 3 - x, h * 1.4); if (Math.abs(x) < W * .8) { c.fillStyle = col('#fffaf0'); c.fillRect(x - 5, -h * 1.1, 10, h * 1.4); } c.restore(); };
  const du = (k, o) => O.du(k, { ...o, sp: { outfit: 'tshirt', top: ROT, top2: ROT, pattern: undefined, sleeve: '#fff2dc', pants: '#fffaf0', shoes: '#ffa02e' }, mid: trikot });
  // Halme an den Haenden
  const halme = (n = 4) => (c, i) => { for (const [a, m] of [[i.aL, 1], [i.aR, -1]]) for (let j = 0; j < n; j++) line(c, [[a.h[0] - 14 + j * 9, a.h[1] + 6 - j * 7], [a.h[0] - 24 + j * 14 + m * 8, a.h[1] - 14 - j * 9]], 7, j % 2 ? '#4f9e35' : '#7cc244'); };
  const HAND = { L: [.5, .12, 'palm', 0, 'front', undefined, .5], R: [.5, .12, 'palm', 0, 'front', undefined, .5] };
  const paar = k => [vor(k, 3.0, -.62, .5), vor(k, 2.75, .5, .5)];   // DU links, Lotte rechts

  S(1, K, F('n3'), k => { k.trans('fade', .3); k.mood('ruhig'); k.weg([0, .8, 'lin']); k.schaerfe(3, 5); O.lotte(k, { welt: vor(k, 2.15, 0, .4), dreh: -8, emo: 'neutral', arms: [[0, 'down'], [.45, HAND]], front: halme(), look: [[.4, 0, 0], [.8, 0, .7], [1.9, -.2, -.4]], pitch: [[.4, 0], [.8, .45], [1.7, .45], [2.1, 0]] }); });
  S(2, K, F('n3'), k => { const [d, l] = paar(k); k.weg(.5); du(k, { welt: d, zu: l, emo: 'smile', look: [.2, .6], pitch: .35, arms: 'down' }); O.lotte(k, { welt: l, zu: d, dreh: undefined, kopf: 18, pitch: -.3, look: [-.3, -.6], emo: 'neutral', arms: 'behind' }); });
  S(3, K, F('n4'), k => { k.weg([0, .4, 'lin']); k.schaerfe(3, 5); du(k, { welt: vor(k, 2.7, .1, .2), dreh: 22, emo: 'happy', look: [.2, .5], pitch: .25, arms: { L: [.5, -.05, 'thumb', 0, 'front', undefined, .4], R: [.1, .9, 'relax'] } }); });
  S(4, K, F('n3'), k => { k.weg(.5); k.schaerfe(3, 5); O.lotte(k, { welt: vor(k, 1.95, .05, .5), dreh: -22, emo: 'neutral', noblink: true, pitch: -.2, look: [-.2, -.5], arms: 'down' }); });
  S([4, 'gemacht'], K, { ...F('n4'), off: .45 }, k => { k.weg(.4); k.schaerfe(3, 5); du(k, { welt: vor(k, 2.7, .1, .2), dreh: 22, emo: [[0, 'smile'], [.35, 'neutral']], look: [[0, .2, .5], [.55, -.4, .8]], pitch: [[0, .25], [.7, .5]], noblink: true, arms: [[0, { L: [.5, -.05, 'thumb', 0, 'front', undefined, .4], R: [.1, .9, 'relax'] }], [.45, 'down']] }); });
  // 5 Drueben singen sie
  S(5, K, F('n6'), k => { k.weg([0, .5, 'lin']); k.schaerfe(6, 4); O.leute(k, 11, [-9, 2, 9.5, 14], i => ({ blick: 90 + (i % 5 - 2) * 40, arms: i % 2 ? 'up' : 'cheer', emo: 'joy' }), 5); k.fx('notes', { x: 760, y: 330 }); k.sfx('applause', .1, .25); });
  // 6-7
  S(6, K, F('n3'), k => { k.weg([.2, .8, 'lin']); const [d, l] = paar(k); du(k, { welt: d, zu: l, emo: 'neutral', look: [.2, .6], pitch: .35, noblink: true }); O.lotte(k, { welt: l, zu: d, kopf: 25, emo: 'neutral', look: [-.2, -.4], pitch: -.15, arms: 'down' }); });
  S(7, K, F('n3'), k => { const z = k.w('zupft'), h = k.w('Halm'); k.weg(.5); k.schaerfe(3, 5); const u = cl((k.t - h) / 1.1); O.lotte(k, { welt: vor(k, 2.05, .05, .5), dreh: -10, emo: 'sad', pitch: .45, look: [0, .8], arms: [[0, { L: [.12, .3, 'palm', 0, 'front', undefined, .55], R: [.1, .9, 'relax'] }], [z, { L: [.12, .3, 'palm', 0, 'front', undefined, .55], R: [.02, .24, 'grip', 0, 'front', undefined, .62] }], [h, { L: [.12, .3, 'palm', 0, 'front', undefined, .55], R: [.5, .3, 'open', 0, 'front', undefined, .5] }]], front: (c, i) => { if (u <= 0) line(c, [[i.aL.h[0] + 18, i.aL.h[1] - 4], [i.aL.h[0] + 34, i.aL.h[1] - 30]], 7, '#7cc244'); else { c.translate(i.aR.h[0] + 10 + Math.sin(u * 7) * 26, i.aR.h[1] + u * 230); c.rotate(Math.sin(u * 7) * .8); line(c, [[0, -16], [6, 16]], 7, '#7cc244'); } } }); });
  // 8 Die Frage: ganz nah, steht
  S(8, K, F('n3'), k => { k.mood('traurig'); k.weg(.7); k.schaerfe(2.6, 6); O.lotte(k, { welt: vor(k, 1.7, .02, .7), dreh: -18, emo: 'neutral', look: [[0, 0, .5], [.35, -.2, -.5]], pitch: [[0, .3], [.4, -.2]], noblink: true }); });
  // 9 DU, von unten: Lottes Blick
  S(9, K, F('n4'), k => { k.weg([.2, .8, 'lin']); k.schaerfe(2.8, 6); du(k, { welt: vor(k, 2.45, .08, .5), dreh: 20, emo: [[0, 'neutral'], [3, 'worried']], look: [[0, 0, .7], [3.0, .5, .1], [4.2, 0, .7]], pitch: .3, noblink: true }); });
  S(10, 'obernicken_a', { fahrt: 'obernicken_a_hoch' }, k => { k.weg([0, .7, 'lin']); O.glocke(k, { a: 0 }); k.sfx('wind', .1, .4); });
  S(11, K, F('n4'), k => { k.weg(.8); k.schaerfe(2.8, 6); du(k, { welt: vor(k, 2.45, .08, .5), dreh: 20, emo: 'sad', look: [[0, 0, .7], [.9, -.4, .9]], pitch: [[0, .3], [1, .55]], noblink: true }); });
  // 12 Muetze
  S(12, K, F('n3'), k => { const n = k.w('nickt'), z = k.w('zieht'), e = k.w('Nase') + .75; k.weg([.7, 1, 'lin']); k.schaerfe(2.6, 6); O.lotte(k, { welt: vor(k, 1.85, .02, .8), dreh: -12, emo: 'sad', noblink: true, look: [0, .2], pitch: [[n - .1, 0], [n + .25, .5], [n + .55, 0]], runter: [[z, 0], [e, 1, 'io']], arms: [[0, 'down'], [z - .45, O.ZIEH]] }); k.sfx('creak', z + .1, .15); });
  // 13 Diesmal sieht DU es
  S(13, K, F('n3'), k => { const [d, l] = paar(k); k.weg([1, .6, 'lin']); du(k, { welt: d, zu: l, emo: 'sad', look: [.2, .6], pitch: .4, noblink: true }); O.lotte(k, { welt: l, zu: d, kopf: 30, runter: 1, noblink: true, arms: 'down' }); });
  // 14 Kommst du mal kurz? 15 Und DU geht mit
  S(14, K, F('n4'), k => { k.weg(.8); k.schaerfe(3.4, 5); O.fig(k, 'trainer', { welt: vor(k, 4.4, 1.0, .8), dreh: -30, emo: 'smile', arms: { L: [.7, -.45, 'open', .06, 'front'], R: [.1, .9, 'relax'] } }); du(k, { welt: vor(k, 2.4, -.35, .8), dreh: [[.5, 20], [1.4, 60]], emo: 'sad', look: [[0, 0, .7], [.7, .7, 0]], noblink: true }); });
  S(15, K, F('n3'), k => { const g = k.w('gehst') - .3, [d, l] = paar(k), a = [d[0] - 1.0, d[1] + 5.4]; k.weg(.6); O.fig(k, 'trainer', { welt: [[g, a[0] - .3, a[1] - 2.2], [g + 2.6, a[0] - .6, a[1] + 1, 'lin']], blick: 95, legs: 'walk', arms: 'walk' }); du(k, { welt: [[g, ...d], [g + 2.6, ...a, 'lin']], blick: [[0, -20], [g + .1, 100]], legs: [[0, 'stand'], [g, 'walk']], arms: [[0, 'down'], [g, 'walk']], emo: 'sad' }); O.lotte(k, { welt: l, dreh: -14, runter: 1, noblink: true, arms: 'down' }); });
};
