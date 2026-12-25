// Folge 8, Kapitel 19 "einstieg": Leere Haende halten genau zwei Minuten. Leise, Gesichter gross.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 19), { Z, A, RE, LI, bild, finger, halt, gang, sitz, PL } = H, R = require('./_rueck_c')(H), C = require('./_teil_c')(H, T), K22 = require('./_22h')(H, T);
  const RUHT = [.18, .93, 'relax'], mx = Math.max;
  // Edda steht auf dem Tritt, sonst laege das Rohr genau vor ihrem Mund
  const eg = (k, o = {}) => { C.tritt(k); const f = sitzLos(k, 'eddaf', { welt: [-2.25, 2.95, C.TRITT], blick: -80 }, { arms: H.HOEHE('edda', .8), ...o }); rohrgriff(k, f); return f; };
  // Finger vorn ueber dem gelben Rohr (wie in Kapitel 15): die Rig-Haende liegen dahinter
  function rohrgriff(k, f) { const a = k.p3(-3, 2.6, 1.02), b = k.p3(-1.5, 2.6, 1.02), m = (a.ppm + b.ppm) / 800; for (const s of [-1, 1]) { const x = f.head[0] + s * 68 * m, u = (x - a.x) / (b.x - a.x), y = a.y + (b.y - a.y) * u; k.draw(c => { c.save(); c.translate(x, y); c.rotate(Math.atan2(b.y - a.y, b.x - a.x)); c.scale(m, m); T.shape(c, T.rr(-42, -36, 84, 30, 14), '#7a4a2e', { lw: 4.5, shW: 4 }); for (let i = 0; i < 4; i++) T.shape(c, T.rr(-40 + i * 20, -27, 21, 42 - Math.abs(i - 1.5) * 4, 10), '#7a4a2e', { lw: 4, shW: 3 }); c.restore(); }); } }
  function sitzLos(k, n, p, o) { const { blick = p.blick, ...q } = o; return A(k, n, p.welt, blick, q); }
  const wehen = k => 3 * Math.sin(k.t * 2.6) + 1.5 * Math.sin(k.t * 5.3);
  const ko = (k, o = {}) => A(k, 'koschel', [2.7, 3.2, 0], -110, { emo: 'happy', talk: false, ...o });
  // die letzten Leute, weit weg von Koschel; Edda und Koschel haben hier noch ihr eigenes Talent
  const REST = [['m6', [5.6, 1.2], 60], ['m11', [-6.6, .8], 200], ['m17', [-7.5, .6], 200]];
  const rest = (k, L = REST) => L.forEach(([n, p, b], i) => A(k, n, [[0, ...p, 0], [9, p[0] + Math.cos(b * Math.PI / 180) * 5, p[1] + Math.sin(b * Math.PI / 180) * 5, 0, 'lin']], b, { talk: false, legs: 'walk', arms: 'walk', phase: i * .4 }));
  const leereGondel = k => H.gondel(k, [-1.35, 5.0, .3], [], { lampe: 'gruen', buegel: .2, schwing: 1 });

  // 1 Fast leer
  Z(1, 'RU.t_tot', k => { C.sonne(k); rest(k); leereGondel(k); eg(k); ko(k); k.sfx('wind', .1, .3); }, { mood: 'neugierig' });
  Z([1, 'letzter'], 'RU.t_platz', k => { leereGondel(k); rest(k, [['m9', [3.6, -1.2], -20], ['m14', [-6.4, -1.2], 200], ['m20', [-7.5, -.9], 200]]); eg(k); ko(k); k.sfx('door', .55, .2); });
  Z([1, 'An'], 'RU.t_kasse', k => { k.cam([[0, 960, 540, 1.04], [k.d, 960, 520, 1.12, 'lin']]); });
  Z([1, 'Da'], 'RU.t_tot', k => { C.sonne(k); leereGondel(k); eg(k); ko(k); k.cam([[0, 860, 600, 1.12], [k.d, 830, 610, 1.18, 'lin']]); });
  // 2 Edda allein
  Z(2, 'RU.t_einst', k => { leereGondel(k); ko(k); eg(k, { emo: 'worried', look: [.5, -.5], tilt: wehen(k) * .3 }); k.sfx('wind', .2, .2); }, { mood: 'ruhig' });
  bild([2, 'Zehn'], k => { finger(k, { kante: 'rummel', n: 10, zaehler: true, licht: 'tag' }); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.05, 'lin']]); k.sfx('creak', .1, .3); });
  // 3 DU stellt sich daneben
  Z(3, 'RU.t_gel', k => { const a = mx(.7, k.w('daneben') + .1); eg(k, { emo: [[0, 'worried'], [a, 'neutral']], look: [k.kf([[0, -.3], [a, -.3], [a + .3, .7]]), 0] });
    A(k, 'du14', [[0, .35, 3.15, 0], [a, -1.2, 2.95, 0, 'out']], [[0, 180], [a - .1, 180], [a + .55, 280]], { legs: [[0, 'walk'], [a, 'stand']], arms: [[0, 'walk'], [a, 'down']], emo: 'neutral', look: [-.4, 0] }); }, { cam: [960, 520, 1.03] });
  const leer = { L: [.3, .34, 'palm', 0, 'front', undefined, .8], R: [.3, .34, 'palm', 0, 'front', undefined, .8] };
  Z([3, 'zeigst'], 'RU.t_gel', k => { eg(k, { emo: 'neutral', look: [.7, .4], blick: -62 }); A(k, 'du14', PL.RU.DU.welt, -112, { arms: [[0, 'down'], [.12, leer]], emo: 'neutral', look: [-.6, .1], tilt: k.kf([[.3, 0], [.9, 5]]) }); }, { cam: [[0, 940, 475, 1.13], [1.6, 985, 465, 1.2, 'lin']], weg: [.3, .6, 'lin'] });
  Z(4, 'RU.t_gel', k => { eg(k, { emo: 'neutral', look: [.7, .1], blick: -62 }); A(k, 'du14', PL.RU.DU.welt, -112, { arms: leer, emo: [[0, 'neutral'], [k.w('nichts'), 'awkward']], look: [-.6, 0], tilt: 4 }); }, { cam: [1060, 465, 1.2], weg: [.55, .75, 'lin'] });
  Z(5, 'RU.t_geln', k => { eg(k, { emo: [[0, 'neutral'], [k.w('Gut') + .05, 'smug']], look: [.7, 0], blick: -66, noblink: true }); }, { weg: .5, cam: [960, 470, 1.12] });
  bild(6, k => { finger(k, { kante: 'rummel', licht: 'tag', n: [[0, 10], [k.w('Acht'), 8], [k.w('Fünf'), 5], [k.w('Zwei'), 2]], zaehler: true }); });
  // 7 Einsteigen
  Z(7, 'RU.t_einst', k => { const a = k.w('ein') + .1, b = mx(a + .5, k.w('setzt') + .1), x = -1.3 + .1 * k.t; ko(k);
    H.gondel(k, [[0, -1.3, 5, .3], [6, -.7, 5, .3, 'lin']], [{ n: 'eddaf', x: -.48, talk: false, emo: 'neutral', look: [.6, .2] },
      { n: 'du14', x: k.kf([[0, .34], [a, .34], [b, .48]]), blick: -80, legs: [[0, 'stand'], [b, 'sit']], arms: [[0, 'down'], [b, H.SCHOSS]], emo: 'neutral', look: [-.5, .2] }], { lampe: 'gruen', buegel: 0 }); k.sfx('creak', .2, .25); }, { cam: [760, 560, 1.18], weg: [0, .2, 'lin'] });
  Z([7, 'Das'], 'RU.t_platz', k => { H.gondel(k, [[0, -1.3, 5, .3], [4, -.7, 5, .3, 'lin']], [{ n: 'eddaf', x: -.48, talk: false }, { n: 'du14', x: .48, emo: 'neutral', look: [.5, 0] }], { lampe: 'gruen', buegel: 0 });
    A(k, 'koschel', [[0, 2.5, 3.7, 0], [2.6, .7, 3.95, 0, 'lin']], 178, { legs: 'walk', arms: 'walk', emo: 'happy', talk: false }); k.sfx('engine', .1, .12); }, { cam: [860, 610, 1.2], weg: [.3, .8, 'lin'] });
  Z([7, 'Herr'], 'RU.t_neben', k => { const v = .42, x = -1.05; H.gondel(k, [[0, x, 5, .3], [6, x + 6 * v, 5, .3, 'lin']], [{ n: 'eddaf', x: -.48, talk: false, look: [.6, 0] }, { n: 'du14', x: .48, blick: -62, emo: 'neutral', look: [.7, .1] }], { lampe: 'gruen', buegel: 0 });
    A(k, 'koschel', [[0, x + 1.35, 3.95, 0], [6, x + 1.35 + 6 * v, 3.95, 0, 'lin']], 8, { legs: 'walk', arms: 'walk', kopf: k.kf([[.3, 0], [.8, -70]]), emo: 'happy', look: [-.3, 0], talk: false, dick: .9 }); }, { weg: [0, .8, 'lin'] });
  Z([7, 'hält'], 'RU.t_hand', k => { R.hand(k, { phase: 'hin', nah: 1, hin: .2 }); }, { weg: [.05, .75, 'lin'] });
  // 8 Hoch
  // Lampenschein liegt hinter den Figuren (sonst werden die Haare gruen), nur die Lampe selbst darueber
  const bank = (k, e, d, nur) => { H.lampe(k, 'gruen', { staerke: .4 }); const r = [nur === 'd' ? null : sitz(k, 'eddaf', { ...PL.GO.EDDA, welt: [-.55, .74, 0] }, { emo: 'neutral', dick: 1, sp: K22.sitz('eddaf'), ...e }), nur === 'e' ? null : sitz(k, 'du14', PL.GO.DU, { emo: 'neutral', dick: 1, sp: K22.sitz('du14'), ...d })]; H.lampe(k, 'gruen', { nurLampe: 1 }); return r; };
  Z(8, 'GO.u_bank', k => { bank(k, { look: [.6, .1] }, { look: [0, -1], pitch: k.kf([[0, 0], [.5, -.5]]), emo: 'curious' }); }, { mood: 'pause' });
  Z([8, 'Zweiundvierzig'], 'RU.t_rad', k => { k.cam([[0, 960, 580, 1.06], [k.d, 960, 500, 1.12, 'lin']]); k.sfx('wind', .1, .35); });
  const zeig = { [RE]: [.42, -.12, 'pointup', 0, 'front', undefined, .5], [LI]: H.SCHOSS[LI] };
  Z(9, 'GO.u_bank', k => { bank(k, { emo: 'worried', look: [.9, .2], blick: -62, arms: [[0, H.SCHOSS], [.12, zeig]] }, { look: [.8, .1], blick: -50, talk: false }); }, { cam: [840, 560, 1.15] });
  Z(10, 'RU.t_hand', k => { R.hand(k, { phase: 'zu', nah: 1, zu: Math.max(.05, k.w('nimmst') - .1) }); }, { weg: [.45, .9, 'lin'], cam: [960, 560, 1.12] });
  Z(11, 'GO.u_be', k => { const e = k.we('Hand'); bank(k, { emo: [[0, 'worried'], [e, 'shocked']], look: [.9, .3], blick: -62, arms: zeig, noblink: true }, {}, 'e'); k.cam([[0, 960, 540, 1.02], [k.d, 960, 530, 1.1, 'lin']]); }, { weg: .5 });
  bild(12, k => H.druck(k, { links: 'koschel', rechts: 'du', geber: 'links', talent: 'koschel', t: .06, los: .8, grund: 'nachmittag' }), { off: -.4, mood: 'froehlich' });
  Z([12, 'Sofort'], 'RU.t_einst', k => { R.hand(k); }, { off: .1, weg: R.WEG, cam: [980, 590, 1.2] });
  // 13 Auf der Bank, DUs Rechte ist pink
  const HOCH = { [RE]: [.36, .06, 'open', 0, 'front', undefined, .62], [LI]: H.SCHOSS[LI] };
  const du = o => ({ leucht: 'koschel', ...o });
  Z(13, 'GO.u_bank', k => { bank(k, { emo: 'calm', look: [.7, 0] }, du({ arms: [[0, H.SCHOSS], [.1, HOCH]], emo: [[0, 'happy'], [k.w('auch'), 'proud']], look: [-.3, 0], blick: -100 })); }, { cam: [1000, 540, 1.1] });
  Z(14, 'GO.u_be', k => { bank(k, { emo: 'deadpan', look: [k.kf([[0, .1], [.5, .1], [.75, .75]]), 0], blick: -70 }, du({ dx: 460, emo: 'proud', talk: false, look: [-.6, 0], blick: -108 })); });
  // DUs Grinsen faellt in sich zusammen
  Z([14, 'selber'], 'GO.u_bd', k => { const e = Math.min(k.we('gesagt') + .02, k.d - .45); bank(k, { dx: -460, emo: 'deadpan', talk: false, look: [.7, 0], blick: -68 }, du({ emo: [[0, 'happy'], [e * .55, 'smile'], [e, 'awkward']], talk: false, look: [k.kf([[0, -.7], [e, -.7], [e + .2, 0]]), 0], blick: -106, tilt: k.kf([[e, 0], [e + .3, 5]]), noblink: true })); }, { weg: .5 });
  Z(15, 'GO.u_bd', k => { bank(k, { dx: -460, emo: 'deadpan', talk: false, look: [.7, 0], blick: -68 }, du({ emo: 'smile', look: [-.75, 0], blick: -112, tilt: 5 })); }, { cam: [960, 520, 1.12], weg: [.2, .8, 'lin'] });
  Z(16, 'GO.u_bank', k => { const e = k.we('Fall') + .12; bank(k, { ...H.ZUHOER(k, { aus: e, ton: 0, danach: 'deadpan' }), blick: -80, talk: k.t > .2 && k.t < k.we('Fall') ? .12 + .12 * Math.sin(k.t * 19) : false }, du({ emo: 'neutral', talk: false, look: [-.7, 0], blick: -110 })); k.sfx('click', e, .2); }, { cam: [860, 540, 1.1], weg: .5 });
  // 17 Speisekarte
  const G2 = [['m3', [4.2, 3.05], 200]], gaeste = (k, o = {}) => H.ruhe(k, G2.map(([n, w, b], i) => ({ n, welt: w, blick: b, saat: 3 + i * 7, ...(i ? {} : o) })), [2.7, 3.2]);
  Z(17, 'RU.t_hebel', k => { const b = .55; gaeste(k); A(k, k.wt < b ? 'koschel' : 'koschelb', [2.95, 3.15, 0], [[0, -130], [b + .2, -130], [b + .7, 196]].map(q => [q[0], q[1] === 196 ? -160 : q[1]]), { grau: 1, talk: false, emo: 'curious', look: [-.4, .6], arms: [[0, { [RE]: [-.3, -.1, 'grip', 0, 'front', undefined, .55], [LI]: RUHT }], [b + .25, { [RE]: [-.1, .3, 'point', 0, 'front', undefined, .85], [LI]: RUHT }]] }); });
  Z([17, 'wie'], 'RU.t_pult', k => { const d = k.d; k.cam([960, 586, 1.09]); C.hebelhand(k, [[0, 'gelb'], [d * .28, 'weiss'], [d * .62, 'blau']]); k.sfx('tick', d * .28 + .3, .15); k.sfx('tick', d * .62 + .3, .15); });
  Z(18, 'RU.t_hebel', k => { gaeste(k, { emo: [[0, 'doest'], [.25, 'gaehnt']], arms: [[0, 'down'], [.2, { L: [.62, -.62, 'fist', 0, 'back'], R: [.62, -.62, 'fist', 0, 'back'] }]], pitch: k.kf([[.2, 0], [.7, -.45]]), noblink: true, hold: undefined }); A(k, 'koschelb', [2.95, 3.15, 0], -48, { grau: 1, emo: 'curious', look: [.6, .1], arms: { [RE]: [.3, .42, 'palm', 0, 'front', undefined, .6], [LI]: RUHT } }); }, { cam: [1060, 520, 1.1], weg: [.3, .6, 'lin'] });
  // 19 Es geht hoch
  Z(19, 'GO.u_paar', k => { bank(k, { emo: 'deadpan', look: [.3, -.1], blick: -80 }, du({ emo: 'calm', look: [-.6, 0], talk: false })); k.cam([[0, 960, 560, 1.1], [k.d, 960, 520, 1.12, 'lin']]); }, { mood: 'schleich' });
  Z(20, 'GO.u_bank', k => { bank(k, { emo: 'calm', talk: false, look: [.1, 0] }, du({ emo: 'curious', look: [-.8, .1], blick: -116, tilt: -5 })); }, { cam: [[0, 1080, 540, 1.13], [1.5, 1110, 535, 1.2, 'lin']] });
  Z(21, 'GO.u_bank', k => { bank(k, { emo: 'deadpan', look: [.2, 0], blick: -84, noblink: true, pitch: k.kf([[.1, 0], [.3, .75], [.6, 0]]) }, du({ emo: 'neutral', talk: false, look: [-.8, 0], blick: -112, noblink: true })); }, { cam: [[0, 820, 540, 1.15], [1.3, 795, 530, 1.2, 'lin']] });
  // 22 Meter und Finger
  const meter = (k, m, n) => { finger(k, { kante: 'gondel', licht: 'tag', nah: [[0, m], [k.d, m + .35, 'lin']], n, offen: 1, zaehler: true, zugleich: 1, ton: 0 }); H.einblend(k, m + ' m', { klein: 1, t0: .05, dauer: 1.4 }); k.sfx('tock', .02, .35); };
  bild(22, k => meter(k, 1, 0), { mood: 'spannung' });
  bild([22, 'Zwei'], k => meter(k, 2, 0));
  bild(23, k => { const z = k.w('Zehn') - .05; meter(k, 3, [[0, 0], [z, 10]]); k.sfx('knock', z + .08, .5); k.shake(z + .08, .25, 9); });
  // 24 Schwenk zu DUs zehn (die Rechte ist weiter pink), dann beide starr, hoeher als vorher
  bild(24, k => { const u = k.kf([[0, 0], [.08, 0], [.38, 1, 'io']]), W = 1900, alt = k.draw, x = q => (q - u) * W;
    for (const [i, wer] of ['edda', 'du'].entries()) { k.draw = function (f, ...r) { return alt.call(k, (c, t) => { c.save(); c.beginPath(); c.rect(x(i), -200, W + 2, 1500); c.clip(); c.translate(x(i), 0); f(c, t); c.restore(); }, ...r); }; finger(k, { wer, kante: 'gondel', licht: 'tag', nah: 3.3, n: 10, ton: 0, zaehler: true, zaehlerWer: wer }); }
    k.draw = alt; k.draw((c, t) => { const h = 1 + .06 * Math.sin(t * 5); H.schein(c, x(1) + 395, 460, 420 * h, H.FARBE.koschel, .6); H.schein(c, x(1) + 395, 560, 260 * h, H.FARBE.koschel, .5); }); });
  Z([24, 'auch'], 'GO.w_bank', k => { const zu = q => ({ L: [-.2, q, 'grip', 0, 'front', undefined, 1], R: [-.2, q + .34, 'grip', 0, 'front', undefined, 1] }), f = { emo: 'shocked', look: [0, 0], noblink: true, talk: false }, z = Math.sin(k.t * 40) * 1.2;
    const [e, d] = bank(k, { ...f, arms: zu(.12), blick: -52, dx: 44 + z }, du({ ...f, arms: zu(.29), blick: -128, dx: -44 - z }));
    C.umStange(k, e, d);
    k.cam([[0, 960, 540, 1.12], [k.d, 960, 535, 1.16, 'lin']]); }, { off: .42, weg: .5 });
};
