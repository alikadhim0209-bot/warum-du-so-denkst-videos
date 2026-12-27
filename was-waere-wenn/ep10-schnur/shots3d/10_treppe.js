// Kapitel 10 - Treppe. Mama sagt den Satz fast, die Haustuer geht seit Februar nicht zu, und Frau Becker braucht eine Leine. Teil B.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 10), { Z, A } = H, B = require('./_teil_b')(T, H), { P, shape, line, rr, ell, smooth, hand, col } = T, lerp = B.lerp;
  const DU = H.PL.TH.DU.welt, MA = H.PL.TH.MAMA.welt, RO = H.PL.TH.ROHRBACH.welt;
  const RUHE = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };
  const JL = [-.12, .02, 'fist', 0, 'front', undefined, .7], JARM = { L: JL, R: [.18, .93, 'relax'] };
  const mama = (k, o = {}) => H.mama(k, MA, 180, o);
  // Rohrbach kniet mit dem Ruecken zur Tuer und fasst den Boden an; u = Strich der Hand
  const rohr = (k, o = {}) => A(k, 'rohrbach', RO, -35, { legs: 'kneel', lean: 40, pitch: .3, look: [.2, .9], emo: 'calm', arms: { L: [.1, .99, 'open', 0, 'front', undefined, .3], R: [.1, .8, 'relax', 0, 'front', undefined, .3] }, ...o });

  // Orange Schnuere: oben kommen sie hinter DU hervor und laufen die Treppe hinunter; unten liegen sie am Boden bis zur Haustuer hinaus. Vor den Figuren aufrufen
  const OHNE = { schnuere: { ohne: ['runden', 'pferd'] } }, orange = (k, P0, o = {}) => { for (const i of [0, 1]) { const v = i * .06, Q = P0(v); H.schnur(k, Q[0], Q[Q.length - 1], { farbe: 'orange', dick: 1, enden: ['leer', 'leer'], ueber: Q.slice(1, -1), ...o }); } };
  const oben = k => orange(k, v => [[2.72, .78, 2.42 - v], [2.1, .42 + v, 2.3 - v], [-.7, .3 + v, .6 - v * .5], [-3.72, -.34, .8 - v], [-4.02, -.2, .8 - v], [-4.6, -.1, .8 - v]], { zug: .75, hang: .35 });
  const unten = k => orange(k, v => [[.6, .5 + v, .5], [-.7, .5 + v, .02], [-1.75, .5 + v, .02], [-3.3, .5 + v, .02], [-3.85, .1 + v, .02], [-4.05, -.12 + v, .02], [-4.5, -.1 + v, .02]], { zug: 0, hang: 0 });

  Z('1', 'TH.t_tot', k => { k.sfx('chirp', .3, .2); mama(k, { emo: 'smile' }); H.du(k, DU, 0, { emo: 'neutral' }); }, { mood: 'ruhig' });
  Z('1.Mama', 'TH.t_ober', k => { oben(k); const m = mama(k, { emo: 'smile', pitch: [[0, 0], [.15, 0], [.75, -.8]], extra: { knopf: 'offen' }, arms: RUHE }), d = H.du(k, DU, -32, { emo: 'neutral', look: [0, -.4], arms: [[0, 'down'], ['1.Kinn', H.KNOPF]], ...OHNE }); H.faden(k, d, m); });
  H.bild('1.Du', k => { k.sfx('plopp', k.at('1.zu'), .3); H.knopf(k, { wer: 'mama', finger: 'du', loch2: 0, zu: [[0, 0], ['1.obersten', .1], ['1.zu', 1]] }); });
  Z('1.näht', 'TH.t_ober', k => { oben(k); const m = mama(k, { emo: 'smug', blick: 200, extra: { jacken: 'L' }, arms: JARM }), d = H.du(k, DU, -36, { emo: 'curious', look: [.4, .3], ...OHNE }); H.faden(k, d, m); }, { weg: .8, cam: [1040, 540, 1.12] });
  Z('1.aber', 'TH.t_knopf', k => { mama(k, { blick: 215, noblink: true, emo: [[0, 'smile'], [.5, 'awkward']], look: [[0, -.3, 0], [.5, .7, -.4]], arms: JARM, extra: { jacken: 'L' } }); }, { weg: .5 });

  // "Das brauchst du ni..." : Finger vor den Mund, gleicher Ausschnitt wie in 22
  Z('2', 'TH.t_knopf', k => { const n = k.at('2.ni'); mama(k, { blick: 210, emo: [[0, 'smile'], [n + .08, 'shocked'], [n + .5, 'awkward']], look: [[0, -.5, .1], [n + .1, -.5, .1], [n + .3, .5, -.3]], noblink: true, extra: { jacken: 'L' }, arms: [[0, JARM], [n + .04, { L: JL, R: H.MUND.R }]] }); }, { weg: .5, cam: [1000, 500, 1.15] });
  Z('3', 'TH.t_oberr', k => { H.du(k, [2.5, .5, 1.8], -125, { emo: 'curious', kopf: 45, tilt: [[0, 0], [.15, 0], [.5, 7]] }); }, { weg: .5 });
  Z('4+.13', 'TH.t_knopf', k => { const m = mama(k, { blick: 205, emo: [[0, 'awkward'], ['4.Danke', 'smile']], look: [-.4, .1], extra: { jacken: 'L' }, arms: [[0, { L: JL, R: [-.1, .5, 'relax', 0, 'front', undefined, .6] }], ['4.Danke', { L: JL, R: [-.3, .28, 'point', 0, 'front', undefined, .8] }]] }); const d = H.du(k, [2.3, .75, 1.8], 0, { emo: 'neutral' }); H.faden(k, d, m); }, { weg: .5 });

  // Haustuer: handbreit offen -> zu -> wieder handbreit offen (harte Wechsel)
  Z('5', 'TH.t_haus', k => { k.sfx('creak', .1, .3); unten(k); rohr(k); }, { mood: 'gemuetlich', weg: [.1, .22, 'lin'] });
  Z('5.Haustür', 'TH.t_hauszu', k => { k.sfx('knock', 0, .35); k.shake(0, .2, 5); unten(k); rohr(k); }, { weg: [.22, .32, 'lin'] });
  Z('5.zu', 'TH.t_haus', k => { k.sfx('creak', 0, .3); unten(k); rohr(k); }, { weg: .4, cam: [[0, 640, 500, 1.5], [2, 630, 505, 1.6, 'lin']] });
  Z('5.Davor', 'TH.t_haus', k => { unten(k); rohr(k); }, { weg: [.4, .7, 'lin'], cam: [1020, 610, 1.45] });
  const strich = (k, von, nach, t0, t1) => { const u = k.kf([[t0, 0], [t1, 1]]), x = lerp(von[0], nach[0], u), y = lerp(von[1], nach[1], u), p = k.p3(x, y, .02), s = p.ppm / 400; k.draw(c => { c.save(); c.translate(p.x, p.y); c.globalAlpha *= .28; B.fl(c, ell(20 * s, 22 * s, 190 * s, 52 * s), '#3a2a60'); c.restore(); c.save(); const e = [p.x - 620 * s, p.y - 470 * s], h = [p.x - 66 * s, p.y - 34 * s], HA = '#d99e76'; line(c, [e, h], 128 * s); line(c, [e, h], 112 * s, '#efe4cc'); line(c, [[e[0] + 14 * s, e[1] - 30 * s], [h[0] - 40 * s, h[1] - 62 * s]], 14 * s, 'rgba(255,255,255,.5)');
    c.translate(...h); c.scale(s, s); c.transform(1, 0, .3, .8, 0, 0); c.rotate(.22); // Handruecken von schraeg oben: vier gespreizte Finger, Daumen abgesetzt
    const FI = [[-.52, 118, 34], [-.17, 136, 36], [.16, 130, 35], [.5, 104, 31]].map(([a, l, w], i) => { const y = -51 + i * 34, x = 74; return [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l], w]; }), DA = [[12, -58], [62, -132], 38];
    for (const [a, b, w] of [...FI, DA]) line(c, [a, b], w + 14); shape(c, T.smooth([[-40, -52], [20, -74], [82, -68], [100, -10], [92, 56], [30, 70], [-40, 50]]), HA, { lw: 8, shW: 14 }); for (const [a, b, w] of [...FI, DA]) { line(c, [a, b], w, HA); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = b[0] - (b[0] - a[0]) / l * 2, y = b[1] - (b[1] - a[1]) / l * 2; c.save(); c.translate(x, y); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); shape(c, rr(-9, -8, 20, 16, 7), '#f3cdb0', { lw: 3.5, sh: false }); c.restore(); }
    for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(78, -51 + q * 34, 7, -1.2, 1.2); c.lineWidth = 4; c.strokeStyle = 'rgba(110,60,30,.55)'; c.stroke(); } shape(c, rr(-74, -78, 50, 156, 18), '#c9672f', { lw: 9, shW: 12 }); c.restore(); }); };
  Z('5.streichelt', 'TH.t_boden', k => { k.sfx('squeak', .3, .15); unten(k); strich(k, [-2.9, .15], [-2.35, -.05], .1, 1.5); }, { weg: .5 });
  Z('6', 'TH.t_haus', k => { unten(k); rohr(k, { emo: 'neutral', look: [.4, .5], pitch: 0, arms: [[0, { L: [.1, .9, 'open', 0, 'front', undefined, .55], R: [.1, .8, 'relax', 0, 'front', undefined, .3] }], [.15, { L: [.9, -.12, 'point', 0, 'mid', undefined, 0], R: [.1, .8, 'relax', 0, 'front', undefined, .3] }]] }); }, { weg: .8, cam: [900, 560, 1.15] });
  Z('6.Aber', 'TH.t_boden', k => { unten(k); strich(k, [-2.3, -.1], [-2.75, .25], .15, 1.6); }, { weg: .5, cam: [[0, 960, 540, 1.02], [2, 985, 560, 1.14, 'lin']] });
  Z('6.Schöne', 'TH.t_haus', k => { const r = rohr(k, { emo: [[0, 'calm'], ['6.Fliesen#2', 'sleep']], pitch: .3, look: [0, .6] }); void r; const a = k.at('6.Fliesen#2') + .12, b = Math.max(a + .6, k.d - .4), u = B.gl((k.t - a) / (b - a)), v = (p, q) => p.map((w, n) => lerp(w, q[n], u));
    // ganz VOR ihm vorbei, hoch ueber ihn weg; die Schnuere liegen hinter ihm und fuehren voraus zur Haustuer
    H.du(k, [[0, -.95, -.02], [a, -1.45, -.2, 'lin'], [b, -3.45, -.22, 'lin']], 180, { legs: [[0, 'walk'], [a, 'high'], [b, 'stand']], arms: 'walk', emo: 'neutral', dy: [[0, 0], [a, 0], [(a + b) / 2, -215, 'steig'], [b, 0, 'fall']], schnuere: { alle: { nach: [-4.35, -.1, .02], ueber: [v([-1.75, .5, .02], [-3.72, .12, .02]), v([-3.3, .5, .02], [-3.85, .05, .02]), [-4.05, -.12, .02]] } } }); }, { weg: .5 });

  // Waescheplatz
  const LEINE = ['#f4ecd8', '#b3a68c'], rest = k => { H.schnur(k, [15.42, 1.52, 1.9], [15.95, 1.3, .02], { farbe: LEINE, dick: 1, zug: .5, enden: ['band', 'leer'], ueber: [[15.44, 1.5, .5]], boden: 0 }); H.liegend(k, [[16.5, .75], [17.0, .5], [17.6, .8], [18.1, .55]], { farbe: LEINE, dick: 1 }); };
  const ARMV = { L: [-.18, .34, 'fist', 0, 'front', undefined, .7], R: [-.18, .34, 'fist', 0, 'front', undefined, .7] };
  const becker = (k, o = {}) => { const { voll = 4, ...q } = o, r = A(k, 'becker', [17.1, 1.2], 180, { emo: 'neutral', arms: ARMV, ...q }); for (let i = 0; i < voll; i++) H.an(k, r, 'L', 'e10_hemdchen', { nass: 1, f: ['#cfe0f5', '#ffd9c9', '#fff1b8', '#ffffff'][i], dx: [-78, 84, 40, -34][i], dy: [-44, -36, -14, -4][i], rot: [-6, 5, 9, -9][i], gross: .9 }); return r; };
  Z('7', 'SR.t_hof', k => { k.sfx('drip', .3, .3); k.sfx('drip', 1.0, .25); becker(k, { blick: 215 }); rest(k); });
  Z('7.Ihre', 'SR.t_hof', k => { rest(k); }, { weg: .9, cam: [[0, 820, 760, 1.75], [2, 805, 775, 1.88, 'lin']] });
  H.bild('7.Da', k => { k.sfx('crash', .1, .2); H.voll(k, 'e10_foto', { was: 'leine', s: [[0, 1], [3, 1.07, 'lin']], kipp: .1 }); }, { grund: 'warm' });
  Z('8', 'SR.t_hofn', k => { becker(k, { look: [-.4, 0] }); H.du(k, [15.85, 1.05], -48, { emo: [[0, 'determined'], ['8.neue', 'happy']], arms: [[0, { L: [.42, .5, 'open', 0, 'front', undefined, .5], R: [.18, .93, 'relax'] }], ['8.eine', { L: [.5, .3, 'open', 0, 'front', undefined, .6], R: [.18, .93, 'relax'] }]] }); }, { weg: .5 });
  H.bild('8.Versprochen+.25', k => { H.zupp(k, '8$', { wort: 0 }); H.handgelenk(k, { seite: 'links', ort: '#cfe4f2' }); });
  Z('9', 'SR.t_hofn', k => { const b = becker(k, { emo: 'smile', noblink: true }); H.du(k, [15.85, 1.05], -48, { emo: 'happy', schnuere: { leine: { nach: [b, 'rechts'] } } }); }, { weg: .5, cam: [1080, 500, 1.18] });
  // Schlusspointe: sie legt das nasse Hemd quer ueber die Schulter, wie ueber eine Leine
  const hemdQuer = (k, b, d, t0, t1) => { const u = B.gl((k.t - t0) / (t1 - t0)), m = d.ppm / 400; H.schicht(k, [{ x: d.neck[0], y: d.neck[1] + 60 * m, r: 420 * m, z: Math.min(d.z, b.z) - .3 }], c => { const S0 = [d.neck[0] - 58 * m, d.neck[1] - 8 * m], V = [b.handR[0], b.handR[1]], x = lerp(V[0], S0[0], u), y = lerp(V[1], S0[1], u) - Math.sin(u * Math.PI) * 90 * m; c.translate(x, y); c.scale(m, m); c.rotate(-.1 + .62 * u); P.draw(c, 'e10_hemdchen', { nass: 1, f: '#ffffff', gross: 1.35 }, k.wt); }); };
  Z('9.ja', 'SR.t_hof', k => { k.sfx('drip', .75, .3); k.sfx('drip', 1.2, .25); const b = becker(k, { voll: 3, emo: 'smile', noblink: true, arms: [[0, ARMV], [.22, { R: [-.05, -.02, 'grip', 0, 'front', undefined, 1], L: ARMV.L }], [.64, ARMV]] }), d = H.du(k, [15.95, 1.05], -48, { emo: [[0, 'happy'], [.62, 'deadpan']], noblink: true, schnuere: { leine: { nach: [b, 'rechts'], ueber: undefined }, runden: { nach: [12.2, .35, .02], ueber: [[16.1, .75, .02], [15.2, .55, .02]] }, pferd: { nach: [12.2, .15, .02], ueber: [[16.12, .65, .02], [15.2, .4, .02]] } } }); hemdQuer(k, b, d, .2, .62); }, { weg: .5, cam: [830, 590, 1.5] });
};
