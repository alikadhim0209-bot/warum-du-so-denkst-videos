// Kapitel 10, Folge 8: Wut mit Reichweite. Drei Schritte vor, drei zurueck.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 10), R = require('./_rueck_b')(H), B = require('./_teil_b')(H, T), { Z, A, RE, LI, halt } = H, { rnd, clamp } = T, RUHT = [.18, .93, 'relax'], FAUST = { L: [.3, .82, 'fist', 0, 'front'], R: [.3, .82, 'fist', 0, 'front'] };
  const SCHREIBT = { [LI]: [-.02, .24, 'grip', 0, 'front', undefined, .62], [RE]: [-.16, .2, 'grip', 2, 'front', undefined, .7] };
  const tw = (k, { blick = -100, ...o } = {}) => A(k, 'torwart', [-.4, 0], blick, { emo: 'calm', look: [.4, 0], lean: 3, grau: 1, talk: false, arms: { [RE]: RUHT, [LI]: RUHT }, ...o });
  const edda = (k, o = {}) => A(k, 'edda', [1.35, 1.78, .4], -100, { emo: 'neutral', look: [-.2, .6], pitch: .3, arms: SCHREIBT, hold: { [LI]: halt('edda', 'e8_heftzu') }, talk: false, ...o });

  Z(1, 'ST.tot', k => { H.einblend(k, 'SAMSTAG', { at: [500, 210] }); H.tafel(k, '0:9'); k.sfx('whistle', k.w('Stadion'), .2);
    tw(k); A(k, 'brandt', [.6, .3], -120, { emo: 'calm', talk: false }); edda(k); B.mitspieler(k); }, { mood: 'gross' });
  Z([1, 'Abpfiff'], 'ST.pfosten', k => { k.sfx('applause', .1, .2); edda(k); tw(k, { blick: -120, look: [-.6, -.1], arms: { [LI]: RUHT, [RE]: [.6, -.5, 'open', 12, 'front', undefined, .1] } });
    A(k, 'brandt', [.6, .3], -120, { emo: 'calm', talk: false, look: [[0, -.4, 0], [.5, .1, 0]], arms: { L: RUHT, R: RUHT } }); });
  const KL = [.3, .72, 1.14]; // drei Klopfer
  const X = [.6, 1.6, 2.6, 3.6];
  Z(2, 'ST.weg', k => { const a = [k.w('Ein') + .1, k.w('Zwei'), k.w('Drei')], w = [[0, X[0], .3]]; a.forEach((t, i) => { k.sfx('tick', t + .06, .3); w.push([t - .12, X[i], .3], [t + .26, X[i + 1], .3, 'io']); });
    edda(k); tw(k); const u = clamp((k.wt - a[1]) / (a[2] + .4 - a[1]));
    A(k, 'brandt', w, [[0, -120], [k.w('weg') + .3, -40], [k.d, -40]], { talk: false, emo: [[0, 'calm'], [a[1], 'annoyed'], [a[2] + .05, 'angry']], legs: [[0, 'stand'], ...a.flatMap(t => [[t - .13, 'walk'], [t + .24, 'stand']])], arms: [[0, { L: RUHT, R: RUHT }], [a[1], { L: [.24, .86, 'relax', 0, 'front'], R: [.24, .86, 'relax', 0, 'front'] }], [a[2], FAUST]], sp: { skin: B.rot('brandt', u) } }); }, { weg: [0, .8, 'lin'] });
  Z(3, 'ST.weg', k => { k.sfx('whistle', .05, .35); k.shake(.15, .4, 7); edda(k, { look: [.8, .2] }); tw(k, { look: [.7, 0] });
    const r = A(k, 'brandt', [3.6, .3], -105, { emo: 'furious', sp: { skin: B.rot('brandt', 1), hat: undefined }, squash: .02 * Math.sin(k.wt * 30), arms: { L: [.6, .22, 'fist', 5, 'front', undefined, .3], R: [.6, .22, 'fist', 5, 'front', undefined, .3] } }); B.kappe(k, r, .05); }, { cam: [1180, 500, 1.2], weg: .8, mood: 'pause' });
  Z(4, 'ST.weg', k => { k.sfx('drum', .1, .3); k.sfx('drum', k.w('Drei'), .2); const a = [k.w('Drei'), k.w('Zwei')]; edda(k, { look: [.5, .5] }); tw(k);
    A(k, 'brandt', [[0, 3.6, .3], [.45, 3.6, .3], [a[0] - .05, 2.75, .3, 'lin'], [a[0] + .4, 2.2, .3, 'lin'], [a[1] + .4, 1.6, .3, 'lin'], [k.d, 1.3, .3, 'aus']], [[0, 255], [.4, 182]], { talk: false, emo: [[0, 'furious'], [a[1], 'annoyed'], [a[1] + .3, 'confused']], legs: [[0, 'stand'], [.42, 'walk']], squash: k.wt < .4 ? .03 * Math.sin(k.wt * 30) : 0, arms: [[0, { L: [.35, .5, 'fist', 0, 'front', undefined, .4], R: [.35, .5, 'fist', 0, 'front', undefined, .4] }], [a[1] - .1, { L: RUHT, R: RUHT }]], sp: { skin: B.rot('brandt', 1 - clamp((k.wt - a[0]) / (k.d - a[0]))) } }); }, { weg: [.8, .3, 'lin'] });
  Z([4, 'Eins'], 'ST.pfosten', k => { R.pfosten(k, { ab: .3 }); }, { weg: R.WEG.pfosten });
  Z(5, 'ST.brandt', k => { edda(k, { look: [-.5, .1] }); tw(k, { look: [.7, .1], emo: 'smile', arms: { L: RUHT, R: RUHT } });
    for (const t of KL) k.sfx('thud', t, .14); const pat = KL.reduce((m, t) => Math.max(m, Math.exp(-(((k.wt - t) / .07) ** 2))), 0); A(k, 'brandt', [.6, .3], 200, { emo: 'smile', noblink: true, look: [.4, 0], arms: { [RE]: [.02, -.1 + .2 * pat, 'relax', 0, 'front', undefined, .78 + .17 * pat], [LI]: RUHT } }); }, { weg: .4 });
  Z(6, 'ST.weg', k => { const n = 4, v = u => { const w = clamp(u) * n, i = Math.floor(w), f = w - i; return [f < .5 ? f * 2 : 2 - f * 2, f < .5]; }; const [x, hin] = v(k.wt / k.d); for (let i = 0; i < n; i++) k.sfx('boing', k.d * (i + .5) / n, .16);
    edda(k); tw(k); A(k, 'brandt', [.6 + 3 * x, .3], hin ? -8 : 188, { talk: false, legs: 'run', freq: 5, arms: 'run', emo: x > .72 ? 'furious' : 'calm', sp: { skin: B.rot('brandt', clamp((x - .5) * 2)) }, noblink: true }); }, { weg: .5, mood: 'neugierig' });
  Z([6, 'Edda'], 'ST.bande', k => { k.sfx('zip', .3, .15); const r = edda(k, { dy: 60, hold: {}, emo: [[0, 'deadpan'], [.8, 'neutral']], look: [[0, -.7, -.05], [.7, -.7, 0], [1.0, -.1, .7]], pitch: .15 }); H.an(k, r, [(r.handL[0] + r.handR[0]) / 2, (r.handL[1] + r.handR[1]) / 2 + .03 * r.ppm], 'e8b_heftauf', { s: 1.05 }); H.massband(k, [1.95, 1.22, .93], [2.6, 1.22, .93]); });
  H.bild([6, 'Bälle'], k => { for (const i of [.3, .8, 1.3]) k.sfx('tick', i, .15); H.voll(k, 'e8_heft', { seite: 'baelle', u: [[0, .05], [k.d * .92, .8, 'lin']], s: [[0, 1], [k.d, 1.06, 'lin']] }); }, { grund: 'creme' });
  H.bild([6, 'vorbeigeflogen'], k => { H.voll(k, 'e8_heft', { seite: 'kreis', u: [[0, .62], [k.d * .28, 1, 'lin']], daumen: 1, s: [[0, 1.12], [k.d, 1.2, 'lin']] }); }, { grund: 'creme' });
  Z([6, 'Zur'], 'ST.tor', k => { const v = (a, y) => [[0, a, y - 1.6], [k.d + 2, a - 1.35 * (k.d + 2), y - 1.6 - .5 * (k.d + 2), 'lin']]; for (let i = 0; i < 4; i++) k.sfx('hop', .3 + i * .6, .12);
    A(k, 'mit5s', v(-2.8, .5), 200, { legs: 'walk', arms: 'walk', talk: false }); A(k, 'mit3s', v(-1.6, .4), 200, { legs: 'walk', arms: 'walk', talk: false }); A(k, 'torwart', v(.4, .1), 200, { legs: 'walk', arms: 'walk', emo: 'calm', grau: 1, talk: false });
    const e = A(k, 'edda', v(2.0, .2), 200, { legs: 'walk', emo: 'determined', look: [-.6, 0], talk: false, arms: { L: [.0, .4, 'grip', 0, 'front', undefined, .85], R: [.0, .4, 'grip', 0, 'front', undefined, .85] }}); B.karton(k, e); }, { cam: [1130, 610, 1.2] });
};
