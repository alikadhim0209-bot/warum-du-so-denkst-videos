// Kapitel 24 epilog: Papa sucht seinen Laster, Kies, wieder im Kreisverkehr, vertauschte Ballfrage, Cornflakes, letzter Satz.
module.exports = (S, T) => {
  const { P, shape, line, ell, rr } = T, H = require('./_h')(S, T), { Z } = H;
  // dreh gilt nur, wenn keine Blickrichtung in der Welt steht
  const A = (k, n, ort, blick, o = {}) => H.A(k, n, ort, o.dreh === undefined ? blick : undefined, o);
  // Papas feste Schuhe (seine Hausschuhe hat er an): viertes Paar im Flur
P.reg('e6d_papaschuhe', c => { for (const x of [-39, 39]) { shape(c, q => { q.moveTo(x - 28, -4); q.quadraticCurveTo(x - 34, -40, x - 22, -62); q.lineTo(x + 22, -62); q.quadraticCurveTo(x + 34, -40, x + 28, -4); q.closePath(); }, '#6a4426', { lw: 8, shW: 12 }); shape(c, ell(x, -60, 21, 8), '#2f1f14', { lw: 6, sh: false }); shape(c, rr(x - 34, -12, 68, 13, 6), '#3a2a20', { lw: 6, sh: false }); line(c, [[x - 10, -40], [x + 10, -40]], 6, '#e0b98a'); line(c, [[x - 10, -28], [x + 10, -28]], 6, '#e0b98a'); } });

  // ---------- Kreisverkehr: Autos auf den Bahnen, von links nach rechts ----------
  const auto = (k, i, x0, x1, t0, t1, y = -6.5, o = {}) => { if (k.t < t0 || k.t > t1) return; return k.prop('e6_auto', { welt: [[t0, [x0, y]], [t1, [x1, y], 'lin']], v: (x1 - x0) / (t1 - t0), f: H.AUTOF[i % H.AUTOF.length], fahrer: 'fahrer' + (i % 6 + 1), ...o }); };
  const ROT = '#e2453a';
  const hell = (c, x, d) => { const g = c.createLinearGradient(x, -40, x + 150 * d, -300); g.addColorStop(0, 'rgba(255,240,170,.8)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, -50); c.lineTo(x + 70 * d, -430); c.lineTo(x + 250 * d, -300); c.closePath(); c.fill(); };
  P.reg('e6d_strahler', (c, o) => { for (const d of [-1, 1]) { hell(c, d * 210, -d); shape(c, rr(d * 210 - 34, -14, 68, 14, 5), '#33344e', { lw: 7, sh: false }); c.save(); c.translate(d * 210, -44); c.rotate(-d * .5); shape(c, rr(-36, -28, 72, 46, 9), '#5a6488', { lw: 8, sh: false }); shape(c, ell(0, -28, 30, 10), '#fff3b0', { lw: 6, sh: false }); c.restore(); } });
  const tonne = k => { k.prop('e6_muelltonne', { welt: 'muell', kunst: 1 }); k.prop('e6d_strahler', { welt: [-2.3, -1.0], schatten: 0 }); };
  const schuhe = k => [['e6_schuhe_mama', .4], ['e6d_papaschuhe', .13], ['e6_turnschuhe', -.13], ['e6_stiefel', -.38]].forEach(([n, x]) => k.prop(n, { welt: [x, .5, .31], s: .82, vorn: 1 }));
  const sitz = (k, n, x, blick, o) => H.sitzt(k, n, [x, -1.12], o.dreh === undefined ? blick : undefined, { z: .3, boden: 0, ...o }), SCH = { p: 'e6_schale', under: false, y: 20, x: 0 };

  // ================= Lindenstrasse, Sonntag =================
  const becker = (k, o = {}) => A(k, 'becker', [1.15, -2.7], 0, { dreh: -48, kopf: -6, look: [-.5, .9], emo: 'smile', ...o });
  Z(1, 'linde_m_tot', k => {
    becker(k);
    A(k, 'papa', [[0, [-3.6, -4.3]], [2.8, [-1.0, -4.3], 'lin']], 0, { legs: 'walk', arms: 'salute', dreh: 60, kopf: [[0, 20], [.9, 20], [1.3, -70], [2.0, -70], [2.4, 10]], emo: 'neutral' });
    k.sfx('chirp', .3, .4); k.sfx('chirp', 1.6, .3);
  }, { mood: 'froehlich' });
  Z([1, 'Papa'], 'linde_m_halb', k => {
    becker(k, { pitch: [[0, .15], [.35, .15], [.6, .55], [.85, .15]], noblink: true });
    A(k, 'papa', [4.75, -2.85], 0, { dreh: -55, kopf: 0, lean: [[0, 0], [.4, -14]], pitch: .45, look: [-.4, 1], arms: 'behind', noblink: true });
  }, { weg: .5, cam: [[0, 960, 540, 1], [1.5, 1010, 560, 1.06, 'lin']] });
  Z(2, 'linde_m_tuern', k => {
    A(k, 'mama', [-.12, .7, .3], -60, { s: .94, dreh: 24, arms: H.HALTEN('R'), hold: { R: { p: 'e6_kaffee' } }, emo: 'deadpan', noblink: true }); k.sfx('sip', .1, .3);
  });
  // ================= Montag, Schule und Kies =================
  // Wanduhr der Klasse steht in der Kulisse auf zehn nach zehn
  P.reg('e6d_wanduhr', c => { shape(c, ell(0, 0, 97), '#e8553c', { lw: 6, shW: 10 }); shape(c, ell(0, 0, 80), '#fff8e6', { lw: 4, sh: false }); for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(Math.sin(i * .5236) * 66, -Math.cos(i * .5236) * 66, 5, 0, 7); c.fillStyle = '#2b2f55'; c.fill(); } line(c, [[0, 0], [0, -56]], 7); line(c, [[0, 0], [-33, 19]], 9); });
  Z(3, 'klasse_n1', k => {
    k.prop('e6d_wanduhr', { welt: [2.62, 3.41, 2.72], schatten: 0, unten: .5 });
    const p = H.vor(k, 2.15, .12, .3);
    A(k, 'du13', [p[0], p[1], -.22], 0, { dreh: 158, kopf: [[0, 0], [1.6, 0], [2.0, -14]], schatten: 0, noblink: true });
    k.text('8:00', { at: [330, 830], size: 170, t0: .15, t1: 1.65, color: '#ffe28a', style: 'pop' }); H.km(k, 0, .75, { x: 1480, d: 1.6 }); k.sfx('tick', .1, .4);
  }, { mood: 'gemuetlich', weg: [0, .5, 'lin'] });
  Z(4, 'klasse_e2t2', k => {
    const z = Math.sin(k.t * 46) * .012 + Math.sin(k.t * 71) * .006;
    A(k, 'stoll', [.5, 2.7], 0, { dreh: 22, kopf: -12, emo: 'deadpan', noblink: true, look: [[0, 0, .1], [1.2, 0, .1], [1.4, .1, .7]], arms: { L: [0, .55, 'grip', 0, 'front', undefined, .6], R: [-.02 + z, .4 + z, 'grip', 0, 'front', undefined, .7] }, hold: { L: { p: 'e6_klemmbrett', hinten: 1, y: 0 }, R: { p: 'e6_kuli', rot: -20 } } }); k.sfx('click', .1, .5);
  });
  Z(5, 'linde_m_halb', k => {
    const fahrt = (t0, t1) => { if (k.t >= t0 && k.t < t1) k.prop('e6_kieslaster', { welt: [[t0, [t0 ? 6.5 : .6, -5.2]], [t1, [-9, -5.2], 'lin']], flip: true, fahrer: 'papaf', fpose: { emo: 'deadpan', noblink: true }, v: 6.5 }); };
    becker(k, { kopf: 20, look: [0, 0], emo: 'neutral' }); fahrt(0, 1.35); fahrt(1.95, 4.3); k.sfx('engine', .1, .4); k.sfx('engine', 1.95, .4);
  }, { weg: .5, cam: [[0, 960, 540, 1], [3.7, 990, 550, 1.06, 'lin']] });
  Z([5, 'Matti'], 'zimmer_ma_bett', k => {
    const m = H.schlaeft(k, 'mattiz', { emo: 'strain', mund: 0 }); H.denk(k, 'bett', m, { t0: .3, zitter: 1, dx: .62, dy: .43, s: .6 });
  });
  Z([5, 'Meistens'], 'zimmer_ma_karte', k => { k.prop('e6_karte', { welt: 'karte', laster: 0 }); }, { cam: [[0, 960, 540, 1], [1.1, 970, 520, 1.08, 'lin']] });
  // ================= der naechste Sonntag, Kreisverkehr =================
  Z(6, 'kreisel_t_tot', k => {
    tonne(k); auto(k, 1, -9, 9, -1.35, .55); auto(k, 3, -9, 9, .35, 2.75); k.sfx('bigthud', 0, .5); k.sfx('engine', .5, .3);
  }, { mood: 'froehlich' });
  Z([6, 'Matti'], 'kreisel_t_mfen', k => {
    const z = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] }, zeig = { L: [1.2, -.3, 'point', 0, 'front'], R: [.18, .93, 'relax'] };
    A(k, 'mattiz', [2.88, .6, 3.3], -105, { schatten: 0, arms: [[0, z], [.35, zeig]], dreh: -8, kopf: [[0, 0], [.3, -30], [1.2, -30], [1.6, 8]], look: [[0, 0, .5], [.3, -.7, 0], [1.2, -.7, 0], [1.6, 0, .9]], pitch: [[0, .2], [.3, 0], [1.2, 0], [1.6, .35]] });
  });
  Z(7, 'kreisel_t_halb', k => { tonne(k); A(k, 'mama', 'kueche', -100, { arms: 'down', look: [-.5, 0] }); auto(k, 0, -10, 5, -.15, 1.55, -5.4, { f: ROT, fahrer: 'schirip' }); k.sfx('engine', .1, .5); }, { weg: .5 });
  P.reg('e6d_autoschatten', c => { c.save(); c.filter = 'none'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(0, 6, 860 - i * 34, 74 - i * 11, 0, 0, 7); c.fillStyle = 'rgba(26,20,60,.13)'; c.fill(); } for (const [x, y, w, h, d] of [[0, -14, 660, 40, .5], [-520, -2, 150, 17, .75], [520, -2, 150, 17, .75]]) { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fillStyle = `rgba(20,14,48,${d})`; c.fill(); } c.restore(); }); // zuletzt: Kontakt unter den Raedern
  Z(8, 'kreisel_t_quer', k => {
    k.prop('e6d_autoschatten', { welt: [[0, -2.7, -9.5], [k.d + .1, -.2, -9.5, 'lin']], schatten: 0, weit: 2.6, unten: .7, tiefe: .06 });
    tonne(k); A(k, 'mama', 'kueche', -90, { look: [-.3, .2] }); auto(k, 0, -2.7, -.2, 0, k.d + .1, -9.5, { schlag: 0, f: ROT, fahrer: 'schirip', offen: 1, fw: 45, fpose: { emo: 'deadpan', talk: H.stimme(k, 'SCHIRI') } });
  }, { weg: 0, cam: [[0, 960, 540, 1], [2.6, 975, 545, 1.05, 'lin']] });
  const BALL = { arms: { R: [.18, .93, 'relax'], L: [.34, .42, 'palm', 0, 'front', undefined, .45] }, hold: { L: { p: 'e6_ball', nudel: 1, y: -40, x: 0, under: false } } };
  const mamaBall = (k, o = {}) => A(k, 'mama', 'kueche', -100, { ...BALL, emo: 'deadpan', noblink: true, ...o });
  Z(9, 'kreisel_t_kfen', k => { mamaBall(k, { dreh: -12, kopf: [[0, -48], [1.0, 20]], look: [[0, -.5, .1], [1.0, .4, .1]] }); }, { weg: [0, .3, 'lin'] });
  Z(10, 'kreisel_t_kfen', k => { mamaBall(k, { dreh: 25, kopf: 12, look: [.35, .1] }); }, { weg: .8, cam: [1010, 560, 1.17] });
  const PT = [.42, -.5, .3], AM = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };
  Z(11, 'kreisel_t_tuer', k => { schuhe(k); A(k, 'papap', [[0, [.1, .5, .3]], [1.0, PT, 'lin']], -90, { emo: 'tired', legs: [[0, 'walk'], [1.0, 'stand']], dreh: [[0, 10], [1.0, 10], [1.6, -25]], kopf: [[0, 0], [1.8, 0], [2.4, 40]], arms: [[0, AM], [1.7, { L: [.18, .93, 'relax'], R: [-.2, .5, 'relax', .05, 'front', undefined, .5] }], [2.9, AM]] }); k.sfx('door', .1, .4); }, { weg: [0, .55, 'lin'] });
  Z([11, 'Hausschuhen'], 'kreisel_t_raus', k => {
    k.prop('e6_laster', { welt: [[0, [-1.2, -8.6]], [1, [3.4, -8.6], 'lin']], fahrer: 'laster1', v: 4.6, hup: [.3], schlag: .2 });
    A(k, 'papap', H.vor(k, 2.15, -.62), 0, { dreh: 165, kopf: 0, arms: { L: [.18, .93, 'relax'], R: [.55, -.72, 'open', .12] }, noblink: true }); k.sfx('horn', .3, .4);
  });
  Z([11, 'Er'], 'kreisel_t_tuer', k => { schuhe(k); A(k, 'papap', PT, -100, { dreh: -8, kopf: 0, arms: [[0, AM], [.3, { L: [.18, .93, 'relax'], R: [.1, -.12, 'open', 0, 'front', undefined, .7] }], [1.5, AM]], emo: [[0, 'tired'], [.3, 'sleep'], [1.65, 'tired']], pitch: [[0, 0], [.5, -.35], [1.3, -.35], [1.7, 0]], noblink: true, talk: [[0, 0], [.35, 0], [.75, 1], [1.35, 1], [1.65, 0]] }); }, { weg: [.35, .75, 'lin'] });
  Z(12, 'kreisel_t_tuer', k => { schuhe(k); A(k, 'papap', PT, -110, { emo: 'tired', dreh: -30, kopf: 12, noblink: true }); }, { weg: .5, cam: [900, 500, 1.15] });
  Z(13, 'kreisel_t_tuer', k => {
    const h = 1.55, w = 2.15, M = [[0, [-2.6, -1.0, 0]], [.75, [-1.5, -.95, 0], 'lin'], [1.15, [-1.0, -.95, .15], 'lin']];
    if (k.t > w) k.prop('e6_cornflakes', { welt: [-.42, -.55, .3], s: .85 });
    sitz(k, 'du13', 1.3, -110, { arms: H.BEIDE(.45, .7), hold: { L: SCH }, look: [[0, 0, .7], [1.0, -.8, .2]], dreh: -10, kopf: [[0, 0], [1.0, -25]] });
    const p = sitz(k, 'papap', .1, -100, { emo: 'tired', arms: [[0, 'lap'], [h - .45, H.BEIDE(.45, .7)]], dreh: -20, kopf: [[0, 0], [.8, -25]], look: [[0, 0, 0], [.8, -.4, .4]], ...(k.t > h + .28 ? { hold: { L: SCH } } : {}) });
    A(k, 'mattiz', M, 0, { dreh: 38, kopf: 8, legs: [[0, 'walk'], [1.15, 'stand']], look: [.4, 0], noblink: true, arms: [[0, { L: [.5, .25, 'grip', 0, 'front', undefined, .5], R: [.5, .25, 'grip', 0, 'front', undefined, .5] }], [w + .1, AM]], hold: { ...(k.t <= h ? { L: SCH } : {}), ...(k.t <= w ? { R: { p: 'e6_cornflakes', s: .85, y: 60, under: true } } : {}) } });
    if (k.t > h && k.t <= h + .28) k.prop('e6_schale', { welt: [[h, [-1.2, -1.3]], [h + .28, [-.25, -1.4]]], s: .83, hoch: [[h, .6], [h + .14, .6], [h + .28, .55]], schatten: 0 });
    k.sfx('munch', 2.6, .3);
  }, { weg: [.1, .8, 'lin'] });
  const drei = (k, o = {}) => { k.prop('e6_cornflakes', { welt: [-.42, -.55, .3], s: .85 });
    sitz(k, 'du13', 1.3, -110, { arms: H.BEIDE(.45, .7), hold: { L: SCH }, dreh: -10, noblink: true, ...o.du });
    sitz(k, 'papap', .1, -100, { arms: H.BEIDE(.45, .7), hold: { L: SCH }, emo: 'deadpan', dreh: 0, noblink: true, ...o.papa });
    sitz(k, 'mattiz', -.85, -60, { dreh: 40, noblink: true, ...o.matti }); };
  Z(14, 'kreisel_t_tuer', k => {
    const b = k.w('geschlafen') + .25, d = b + .5; // Papas Blick zu DU, DUs Blick in die Schuessel
    drei(k, { matti: { kopf: 18, look: [.6, -.7], pitch: -.2 }, papa: { kopf: [[0, -28], [b, -28], [b + .35, 38]], look: [[0, -.5, .5], [b, -.5, .5], [b + .2, .8, .1]] }, du: { kopf: [[0, -25], [d, -25], [d + .35, 0]], look: [[0, -.7, 0], [d, -.7, 0], [d + .2, 0, 1]], pitch: [[0, 0], [d, 0], [d + .35, .75]] } });
  }, { weg: .5, cam: [1080, 620, 1.2], mood: 'ende' });
  Z([14, 'geschlafen'], 'kreisel_t_tot', k => {
    tonne(k); A(k, 'mama', 'kueche', -90, { arms: H.HALTEN('R'), hold: { R: { p: 'e6_mamatasse' } } });
    drei(k, { matti: { look: [0, .3] }, du: { look: [0, 1], pitch: .4 } });
    auto(k, 2, -9, 9, -1.35, .55); auto(k, 4, -7.4, -4.2, .3, 1.7); k.sfx('engine', .1, .3);
  }, { off: 1.55 });
};
