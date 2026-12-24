// Kapitel 6 - Beim Zahnarzt: Lampe, Bohrer, drei Fragen.
module.exports = (S, L) => {
  const O = require('./_ob')(L), { P, shape, line, rr, ell, shade } = L, vor = O.vor, K = 'arzt_a';
  P.reg('zahnarzt_spiegel', c => { line(c, [[0, 40], [0, -40]], 13); line(c, [[0, 40], [0, -40]], 6, '#c3c9da'); shape(c, ell(0, -54, 17), '#dff3ff', { lw: 6, sh: false }); });
  P.reg('zahnarzt_latz', c => { line(c, [[-50, -16], [-34, 6]], 5, '#8b93ad'); line(c, [[50, -16], [34, 6]], 5, '#8b93ad'); shape(c, rr(-62, 0, 124, 116, 14), '#cdeefa', { lw: 7, shW: 12 }); });
  const STUHL = [0, .93, 0], DUP = [1.02, .85], ZP = [-.66, .3];
  const pat = (k, o = {}) => k.actor('patient', { welt: STUHL, ruhig: true, legs: 'sit', seat: 200, schatten: .3, dick: .3, tiefe: -.25, emo: 'neutral', arms: { L: [.34, .62, 'grip', 0, 'front', undefined, .3], R: [.34, .62, 'grip', 0, 'front', undefined, .3] }, front: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 34); P.draw(c, 'zahnarzt_latz', {}, k.t); c.restore(); }, ...o });
  // Lampe hoch in der Hand; Bohrer aufrecht neben dem Kopf (surrt leicht)
  const LAMPE = { hold: { R: { p: 'ob_lampe', y: -70, s: 1.1 } }, arms: { L: [.1, .9, 'relax'], R: [.42, -.55, 'grip', 0, 'front', undefined, .3] } };
  const bohrer = (k, an) => ({ hold: { R: { p: 'ob_bohrer', y: -34, s: .9 } }, arms: { L: [.1, .9, 'relax'], R: [.4 + (an ? Math.sin(k.t * 70) * .006 : 0), -.05, 'grip', 0, 'front', undefined, .5] } });

  S(1, K, { fahrt: 'arzt_n1' }, k => { k.trans('fade', .25); k.mood('neugierig'); k.weg([0, .5, 'lin']); pat(k, { dreh: 6, emo: 'neutral' }); O.fig(k, 'zahnarzt', { welt: ZP, zu: STUHL, hold: { R: { p: 'zahnarzt_spiegel', y: -30 } }, arms: { L: [.55, .15, 'open', 0, 'front', undefined, .5], R: [.5, .05, 'grip', 0, 'front', undefined, .5] }, lean: 6, look: [.5, .4] }); O.fig(k, 'du14', { welt: DUP, dreh: 0, emo: 'deadpan', arms: 'down' }); });
  S([1, 'Beim'], K, { fahrt: 'arzt_n1' }, k => { k.weg([.5, .8, 'lin']); k.schaerfe(3, 4); const q = k.w('Lampe'); O.du(k, { welt: vor(k, 2.25, .15, .6), dreh: -18, emo: 'neutral', noblink: true, look: [[q, -.3, 0], [q + .4, .5, -.8]], ...LAMPE, arms: [[0, 'down'], [q - .3, LAMPE.arms]], hold: k.t > q - .1 ? LAMPE.hold : undefined }); k.sfx('click', q, .5); });
  S([1, 'Dann'], K, { fahrt: 'arzt_n1' }, k => { const q = k.w('telefonieren'); k.weg([.3, .7, 'lin']); pat(k, { dreh: -6, look: [[q, 0, -.3], [q + .4, -.9, 0]], talk: 0, emo: [[0, 'neutral'], [q + .5, 'confused']] }); O.du(k, { welt: DUP, zu: ZP, emo: 'neutral', ...LAMPE, arms: { L: [.1, .9, 'relax'], R: [.95, -.12, 'grip', 0, 'front', undefined, .3] } }); O.fig(k, 'zahnarzt', { welt: [[0, ...ZP], [.8, ...ZP], [k.d + .3, -2.3, .3, 'in']], blick: [[0, 20], [.6, 20], [1.1, 180]], legs: [[0, 'stand'], [.9, 'walk']], hold: { L: { p: 'ob_telefon', y: -10 } }, arms: 'phoneL', emo: 'smile' }); k.sfx('ding', .15, .5); });
  // 2 Jetzt haeltst du den Bohrer
  S(2, K, { fahrt: 'arzt_n2' }, k => { k.weg(.5); k.schaerfe(2.6, 5); O.du(k, { welt: vor(k, 2.1, 0), dreh: 6, emo: 'deadpan', noblink: true, ...bohrer(k, 1), look: [[0, .4, -.1], [.7, .4, -.1], [.9, 0, 0]] }); k.sfx('streng', .1, .2); k.sfx('metal', .75, .35); });
  // 3-8 Frage und Antwort
  const p1 = (k, d, o) => { k.weg(.7); k.schaerfe(2.6, 5); pat(k, { welt: STUHL, dreh: d, ...o }); };
  S(3, K, { fahrt: 'arzt_n1' }, k => { k.weg([.6, .9, 'lin']); pat(k, { dreh: 10, look: [.7, -.2], emo: 'neutral' }); O.du(k, { welt: DUP, zu: STUHL, emo: 'deadpan', ...bohrer(k) }); });
  S(4, K, { fahrt: 'arzt_n2' }, k => { k.weg(.5); k.schaerfe(2.6, 5); O.du(k, { welt: vor(k, 2.1, 0), dreh: -24, emo: 'deadpan', noblink: true, ...bohrer(k) }); });
  S(5, K, { fahrt: 'arzt_n2' }, k => { k.weg(1); k.cam([[0, 880, 440, 1.16], [k.d, 880, 430, 1.2, 'lin']]); pat(k, { dreh: 22, look: [.6, -.2], emo: [[0, 'neutral'], [1, 'curious']], noblink: true }); });
  S(6, K, { fahrt: 'arzt_n2' }, k => { k.weg(.5); k.schaerfe(2.6, 5); O.du(k, { welt: vor(k, 2.05, 0), dreh: -24, emo: 'deadpan', noblink: true, look: [[0, 0, 0], [.45, 0, 0], [.6, .7, 0]], ...bohrer(k) }); });
  S(7, K, { fahrt: 'arzt_n2' }, k => { k.weg(1); k.cam([[0, 880, 430, 1.2]]); pat(k, { dreh: 14, look: [.6, -.2], emo: 'worried', noblink: true }); });
  S(8, K, { fahrt: 'arzt_n2' }, k => { k.weg(.5); k.schaerfe(2.6, 5); O.du(k, { welt: vor(k, 1.93, 0), dreh: -20, emo: 'deadpan', noblink: true, ...bohrer(k) }); });
  // 9 Eine von drei stimmt
  S(9, K, { fahrt: 'arzt_n1' }, k => { k.weg([.3, .5, 'lin']); const e = k.w('stimmt') + .2; pat(k, { dreh: 0, emo: [[0, 'neutral'], [.7, 'think'], [e, 'worried']], look: [[0, 0, 0], [.7, -.3, -.7], [e, .8, 0]], noblink: true }); O.du(k, { welt: DUP, dreh: -8, emo: 'deadpan', noblink: true, ...bohrer(k, k.t > e) }); k.sfx('metal', e, .3); });
};
