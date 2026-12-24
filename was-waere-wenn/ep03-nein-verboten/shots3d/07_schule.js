// Kapitel 7 - Schule: das Krokodil ist angemeldet, die Klasse steht auf Seite neun.
module.exports = (S, L) => {
  const O = require('./_ob')(L), { P, shape, line, rr, ell, shade, col, INK, rnd } = L, vor = O.vor;
  P.reg('schule_buch', (c, o) => { for (const d of [-1, 1]) { shape(c, rr(d < 0 ? -430 : 0, -290, 430, 560, 14), '#e8553c', { lw: 10, sh: false }); shape(c, rr(d < 0 ? -408 : 6, -272, 402, 522, 10), '#fff6e0', { lw: 8, shW: 20 }); for (let i = 0; i < 6; i++) line(c, [[d * 210 - 150, -90 + i * 46], [d * 210 + (i % 3 === 2 ? 30 : 150), -90 + i * 46]], 9, '#c9bfae'); c.save(); c.fillStyle = col('#4a3f6b'); c.font = '70px Lilita'; c.textAlign = 'center'; c.fillText(d < 0 ? 'SEITE 8' : 'SEITE 9', d * 208, -168); c.restore(); }
    line(c, [[0, -286], [0, 262]], 9); const R = 170; for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i / 4 * Math.PI / 2; line(c, [[424, -284], [424 + Math.cos(a) * R, -284 + Math.sin(a) * R]], 5, '#b9b2a6'); } for (const r of [60, 105, 148]) line(c, Array.from({ length: 9 }, (_, i) => { const a = Math.PI / 2 + i / 8 * Math.PI / 2, q = r * (i % 2 ? .9 : 1); return [424 + Math.cos(a) * q, -284 + Math.sin(a) * q]; }), 5, '#b9b2a6');
    c.save(); c.translate(352, -178 + Math.sin((o.u || 0) * 2) * 14); line(c, [[0, -60], [0, 0]], 4, '#8a8278'); shape(c, ell(0, 10, 18), '#4a3f6b', { lw: 5, sh: false }); for (const d of [-1, 1]) for (const y of [2, 12, 22]) line(c, [[d * 14, y], [d * 32, y - 8], [d * 38, y + 8]], 5); c.restore(); });
  P.reg('schule_schild', c => { shape(c, rr(-62, -24, 124, 48, 10), '#ffffff', { lw: 6, sh: false }); c.fillStyle = col('#3f7f3a'); c.font = '34px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KROKO', 0, 2); });
  const DUS = [-.42, .66], KS = [.42, .62, .45];
  const du = (k, o = {}) => O.du(k, { welt: DUS, legs: 'sit', seat: 150, schatten: .3, dreh: 0, emo: 'deadpan', arms: 'lap', tiefe: .02, ...o });
  const kroko = (k, o = {}) => { k.prop('ob_krokositz', { welt: KS, s: 1.02, schatten: 0, lid: .5, weit: 1.2, ...o }); k.prop('schule_schild', { welt: [KS[0] + .02, KS[1] - .06, KS[2]], hoch: .33, s: .8, schatten: 0 }); };
  const kinder = (k, o = {}) => { [['kind1', -1.72, 2.02], ['freund1', -1.3, 1.98], ['freund2', 1.3, 2.0], ['kind3', 1.75, 2.02]].forEach(([n, x, y], i) => k.actor(n, { welt: [x, y], ruhig: true, legs: 'sit', seat: 140, arms: 'lap', emo: 'neutral', dreh: x * -8, schatten: .3, phase: i * .4, ...o })); };
  const JA = [[0, 0], [.12, .9], [.4, .9], [.55, 0]];

  S(1, 'klasse_b', { fahrt: 'klasse_n2' }, k => { k.trans('fade', .25); k.mood('gemuetlich'); k.weg([0, .4, 'lin']); kinder(k); du(k); kroko(k); });
  S([1, 'Das'], 'klasse_b', { fahrt: 'klasse_n3' }, k => { k.weg([0, .6, 'lin']); kinder(k); const q = k.w('neben'); du(k, { dreh: 24, look: [[q, 0, 0], [q + .3, .9, 0], [q + 1.0, .9, 0], [q + 1.2, 0, 0]], noblink: true }); kroko(k); });
  S([1, 'Es'], 'klasse_b', { fahrt: 'klasse_n2' }, k => { k.weg(1); const q = k.w('angemeldet'); k.cam([[0, 1180, 520, 1.2]]); kinder(k); du(k, { noblink: true }); kroko(k, { lid: [[0, .5], [q, .5], [q + .2, .3]], blick: [[q, 0], [q + .3, .6]] }); k.sfx('thud', q, .4); });
  const lehr = (k, u, d, o) => O.fig(k, 'lehrerin', { welt: vor(k, d, -.1, u), ...o });
  S(2, 'klasse_a', { fahrt: 'klasse_n1' }, k => { k.weg([0, .6, 'lin']); k.schaerfe(3.2, 4); lehr(k, .3, 2.75, { dreh: 14, emo: 'neutral', hold: { R: { p: 'bookopen', s: .8, y: -10 } }, arms: { L: [.62, .12, 'palm', 0, 'front', undefined, .3], R: [.05, .35, 'grip', 0, 'front', undefined, .6] } }); });
  S(3, 'klasse_b', { fahrt: 'klasse_n2' }, k => { k.weg(.5); kinder(k, { talk: JA }); du(k, { talk: JA, noblink: true }); kroko(k, { maul: [[0, 0], [.12, .7], [.4, .7], [.55, 0]] }); });
  S(4, 'klasse_a', { fahrt: 'klasse_n1' }, k => { k.weg(.7); k.schaerfe(2.6, 5); lehr(k, .7, 2.15, { dreh: 10, emo: 'tired', noblink: true, arms: 'down' }); });
  S(5, 'klasse_b', { fahrt: 'klasse_n3' }, k => { k.weg(.6); kinder(k, { talk: JA }); du(k, { talk: JA, dreh: 14, noblink: true }); kroko(k, { maul: [[0, 0], [.12, .7], [.4, .7], [.55, 0]] }); });
  S(6, 'klasse_b', { fahrt: 'klasse_n2' }, k => { k.weg(.9); k.schaerfe(1, 9); const q = k.w('Seite'); k.screen(c => { c.fillStyle = 'rgba(52,34,70,.28)'; c.fillRect(0, 0, 1920, 1080); c.translate(960, 570); const s = L.kf([[0, 1.32], [q, 1.42, 'lin'], [q + .35, 1.62, 'out'], [k.d, 1.66, 'lin']], k.t); c.translate(-L.kf([[q, 0], [q + .35, 230, 'out']], k.t), 0); c.scale(s, s); c.rotate(-.03); P.draw(c, 'schule_buch', { u: k.t }, k.t); }); k.sfx('paper', .05, .5); k.sfx('wind', .4, .2); });
};
