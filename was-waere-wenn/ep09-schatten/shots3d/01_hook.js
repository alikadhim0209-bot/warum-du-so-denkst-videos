// Kapitel 01 hook: Der Schatten rennt mit einer Ente los, eine Stunde spaeter tut DU es auch. Pock.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 1), { Z, F, PL } = H, TA = require('./_teil_a')(H, T), HD = TA.HOF.DU;
  const RUHE = [.18, .93, 'relax'], ZEIGT = (s, a = .55, u = 0, v = .75) => ({ [s === 'R' ? 'L' : 'R']: RUHE, [s]: F(a, u, v, 'point') });
  const duHof = (k, o = {}) => H.du(k, HD, -48, { look: [.55, .6], pitch: .2, ...o });
  const BROT = () => ({ hold: { L: H.halt('du', 'e9_brot', { y: -34, x: 16, s: 1.7, biss: 1, rot: -14, under: true }) }, arms: H.HALTEN('L', .3, .7) });
  const LIEST = { ...H.POSE.liest, kraft: .8, weit: 7 }; // ruhiger Schatten: um 10:12 liest DU im Stehen
  const DRUECKT = v => ({ L: F(.05, -.35, v, 'open'), R: F(.05, -.35, v, 'open') });
  const frueh = k => H.zeiger(k, 'uhr', 8, 12, .42), hofuhr = k => H.zeiger(k, 'uhr', 9, 12, .42);
  // Mitschueler an den Nebentischen, immer dieselben Plaetze
  const klasse = (k, o = {}) => [['mit1', -2.3, 1.5], ['mit3', 1.95, 2.37], ['mit6', -.2, 2.6]].forEach(([n, x, y], i) => H.sitz(k, n, { welt: [x, y], blick: -90, seat: 150 }, { pitch: .2, look: [0, .4], phase: i * .4, ...o }));
  const duSitzt = (k, o = {}) => H.sitz(k, 'du', PL.KS.DU, { arms: { L: F(.02, .5, .8, 'open'), R: F(.02, .5, .8, 'open') }, ...o });
  const jule = (k, o = {}) => H.sitz(k, 'jule', PL.KS.JULE, { arms: { L: F(-.05, .5, .72, 'relax'), R: [F(0, .5, .8)][0] }, stift: 1, pitch: .3, look: [-.1, .5], ...o });
  const ENTE = [-1.2, 1.1], RL = { legs: 'run', emo: 'worried', look: [.2, .1], pitch: 0 };

  // ---------- Z1 bis 4: der Schatten ----------
  Z(1, 'HO.f_aboden', k => { const du = duHof(k, BROT()); TA.hof(k, du, { ...TA.POSE.hampel(k.d), uhr: '9:12' }); }, { mood: 'neugierig', weg: [0, .5, 'lin'], cam: [880, 620, 1.15] });
  Z([1, 'Stunde'], 'HO.f_atot', k => { frueh(k); const du = duHof(k, BROT()); TA.hof(k, du, TA.POSE.hampel(k.d, { ts: 0, t0: .05 })); }, { weg: [0, .3, 'lin'], cam: [900, 640, 1.2] });
  Z(2, 'HO.f_aboden', k => { const t = .3, du = duHof(k, { emo: 'curious', ...BROT() }), q = TA.POSE.rennt(); TA.hof(k, du, { ...q, lean: [[0, 0], [t - .15, -8], [t + .15, 12]], legs: [[0, 'stand'], [t, 'run']], arms: [[0, 'down'], [t, 'run']] }); k.sfx('swish', t, .3); }, { weg: [.2, .5, 'lin'] });
  Z([2, 'Mit'], 'HO.f_aboden', k => { const du = duHof(k, { emo: 'curious', ...BROT() }), a = k.w('Ente'); TA.hof(k, du, TA.POSE.rennEnte({ schnabel: Math.max(0, Math.sin((k.t - a) * 9)) * (k.t > a ? 1 : 0) })); k.sfx('quack', a, .2); }, { weg: [.5, .85, 'lin'], cam: [900, 640, 1.32] });
  Z(3, 'HO.f_atot', k => { frueh(k); const du = duHof(k, { emo: 'neutral', hold: BROT().hold, arms: [[0, BROT().arms], [.3, H.HALTEN('L', -.12, .6)]], noblink: true }); TA.hof(k, du, TA.POSE.rennEnte()); }, { weg: .5, cam: [900, 620, 1.2] });
  Z(4, 'HO.f_aboden', k => { const du = duHof(k, { emo: 'neutral', ...BROT() }); TA.hof(k, du, { ...TA.POSE.rennEnte(), an: H.wackelkontakt(k, Math.min(.45, k.d * .3)) }); }, { weg: .7 });
  Z([4, 'Fünf'], 'HO.f_atot', k => { frueh(k); H.du(k, HD, -112, { ...BROT(), emo: 'curious', legs: [[0, 'stand'], [.2, 'high']], look: [.1, 1], pitch: .4 }); }, { weg: [.4, .6, 'lin'], cam: [880, 660, 1.2] });
  Z([4, 'Wackelkontakt'], 'HO.f_aboden', k => { const du = duHof(k, { emo: 'deadpan', ...BROT() }); k.sfx('spark', .2, .1); TA.hof(k, du, { ...TA.POSE.rennEnte(), an: H.wackel(.2, { an: 1 }) }); }, { weg: [.6, .8, 'lin'] });

  // ---------- Z5 bis 9: Mathe ----------
  Z(5, 'KS.beide', k => { H.zeiger(k, 'uhr2', 9, 10, .25); klasse(k); jule(k); duSitzt(k); k.sfx('tick', .4, .12); k.sfx('tick', .9, .12); }, { weg: [0, .55, 'lin'] });
  Z([5, 'Ente'], 'KS.du', k => { H.zeiger(k, 'uhr2', 9, 10, .25); klasse(k); duSitzt(k, { emo: [[0, 'worried'], [k.d * .68, 'smile']], kopf: [[0, 0], [.35, -38], [k.d * .36, -38], [k.d * .36 + .3, 38], [k.d * .7, 38], [k.d * .7 + .22, 0]], look: [[0, 0, .5]], look: [0, .6], pitch: .3, noblink: true }); }, { weg: .5 });
  Z([5, 'Noch'], 'KS.fenster', k => { H.zeiger(k, 'uhr', 9, k.t < .35 ? 10 : 11, .25); klasse(k); duSitzt(k, { emo: 'worried', kopf: -30 }); k.sfx('tock', .35, .3); }, { weg: [0, .3, 'lin'] });
  Z(6, 'KS.fenster', k => { H.zeiger(k, 'uhr', 9, 11, .25); klasse(k); const a = Math.min(.6, k.d * .55); H.du(k, [[0, -2.35, .1], [a, -2.85, .32, 'out']], 165, { legs: [[0, 'walk'], [a, 'stand']], arms: [[0, 'walk'], [a, DRUECKT(.55)]], emo: 'determined', look: [0, 0], pitch: 0 }); }, { weg: [.2, .6, 'lin'], cam: [960, 540, 1.15] });
  Z([6, 'Fenster'], 'KS.fensterzu', k => { H.zeiger(k, 'uhr', 9, 11, .25); klasse(k); const z = k.w('=zu'); H.du(k, [[0, -2.85, .32], [.14, -2.93, .36, 'out'], [z + .1, -2.93, .36], [z + .4, -2.9, .35]], [[0, 165], [z + .1, 165], [z + .65, -40]], { lean: [[0, 4], [.14, 13, 'out'], [z - .05, 13], [z + .2, 0]], emo: [[0, 'determined'], [z + .3, 'smug']], arms: [[0, DRUECKT(.9)], [z + .12, { L: F(-.08, .34, .7, 'open'), R: F(-.08, .24, .7, 'open') }], [z + .52, { L: F(-.08, .22, .7, 'open'), R: F(-.08, .36, .7, 'open') }]], look: [0, 0], pitch: 0 }); k.shake(.1, .15, 5); k.sfx('thud', .1, .2); k.sfx('click', z, .35); }, { weg: [.6, .95, 'lin'], cam: [960, 540, 1.15] });
  Z(7, 'KS.beide', k => { H.zeiger(k, 'uhr2', 9, 11, .25); klasse(k); H.ente(k, ENTE, -90, { mode: 'sitzt' }); jule(k); duSitzt(k, { emo: 'smug', look: [.1, .3], noblink: true }); k.sfx('quack', .25, .15); }, { weg: .15, cam: [860, 620, 1.12] });
  Z(8, 'KS.tafel', k => { H.zeiger(k, 'uhr', 9, 11, .25); H.A(k, 'brandt', [-.5, 2.5], -80, { emo: 'determined', arms: [[0, 'down'], [.15, ZEIGT('L', .5, .1, .75)]], look: [-.3, .5] }); }, { weg: [0, .5, 'lin'] });
  Z(9, 'KS.beide', k => { H.zeiger(k, 'uhr2', 9, 11, .25); klasse(k); const m = k.d * .66; H.A(k, 'brandt', [1.5, .5], -112, { arms: { L: RUHE, R: [.98, .02, 'point', 0, 'front'] }, emo: 'determined' }); jule(k, { look: [.3, .1] }); H.ente(k, ENTE, [[0, -90], [.1, -90], [.3, -20], [m, -20], [m + .25, -120]], { mode: 'sitzt' }); duSitzt(k, { emo: 'awkward', kopf: [[0, 0], [.05, 0], [.35, -78], [m, -78], [m + .3, 10]], look: [[0, 0]], look: [-.5, .7], pitch: .35, noblink: true }); k.sfx('whistle', .12, .2); }, { weg: 0 });

  // ---------- Z10 bis 14: 9:12 Uhr ----------
  Z(10, 'HO.t_atot', k => { hofuhr(k); const du = H.du(k, [[0, 4.2, 1.2], [k.d, -1.9, -2.1, 'lin']], 208, { ...RL, ...TA.arm(-1) }); H.schatten(k, du, LIEST); k.sfx('flap', .2, .25); }, { mood: 'froehlich', weg: [0, .3, 'lin'] });
  Z([10, 'Mit'], 'HO.t_seite', k => { hofuhr(k); const du = H.du(k, [[0, -2.4, 6.6], [k.d, -6.7, 6.3, 'lin']], 185, { ...RL, ...TA.arm(-1) }); H.einrasten(k, du, k.w('Ente')); k.sfx('hop', .2, .2); k.sfx('hop', .6, .2); }, { weg: [0, .8, 'lin'] });
  Z([10, 'mitten'], 'HO.t_tot', k => { hofuhr(k); H.wiebke(k, PL.HO.WIEBKE, 0, { arms: H.TASCHEN, emo: 'deadpan' }); }, { weg: [.3, .6, 'lin'], cam: [1000, 620, 1.2] });
  Z([10, 'deine'], 'HO.t_ruecken', k => { const du = H.du(k, [[0, 6.2, .0], [.65, 3.5, -.35, 'out']], 190, { ...RL, ...TA.arm(1), legs: [[0, 'run'], [.6, 'stand']], emo: 'scared' }); H.schatten(k, du, LIEST); H.wiebke(k, [-.75, -.05], 14, { arms: H.TASCHEN, emo: 'deadpan' }); k.sfx('skid', .25, .15); }, { weg: [0, .5, 'lin'] });
  const W0 = [-.15, .5];
  const paar = (k, du = {}, w = {}) => { hofuhr(k); H.wiebke(k, W0, 0, { arms: H.TASCHEN, emo: 'deadpan', look: [.2, 0], ...w }); return H.du(k, PL.HO.DU, 180, { ente: 1, imschatten: .7, emo: 'deadpan', look: [.1, .75], ...du }); };
  Z([10, 'genau'], 'HO.t_bank', k => { paar(k); }, { weg: [0, .4, 'lin'] });
  Z(11, 'HO.t_bank', k => { paar(k, { emo: 'angry', lean: [[0, 0], [.2, 7]], ente: { zucken: 1 } }); }, { mood: 'keine', weg: [.4, .7, 'lin'], cam: [960, 540, 1.12] });
  Z(12, 'HO.t_banknah', k => { const p = k.w('Pock'), s = [[0, -.15, .5], [p, -.15, .5], [p + .06, -.08, .5, 'out'], [p + .32, -.15, .5]]; hofuhr(k); if (k.t < p) H.ball(k, [-1.5, .3, 1.35], [-.5, .5, 1.22], p - .26, p, { bogen: .03, vorher: 1 }); else H.ball(k, [-.5, .5, 1.22], [-1.25, .3, .75], p, p + 1.05, { bogen: .28 }); H.wiebke(k, s, 0, { arms: H.TASCHEN, emo: 'deadpan', noblink: true }); H.du(k, PL.HO.DU, 180, { ente: 1, imschatten: .7, emo: 'deadpan', look: [.1, .75], noblink: true }); H.pock(k, p); }, { weg: .5, off: -.16 });
  Z(13, 'HO.t_banknah', k => { paar(k, { noblink: true }, { noblink: true, emo: 'deadpan', look: [.3, -.05] }); }, { weg: .5 });
  Z(14, 'HO.t_bank', k => { hofuhr(k); const a = Math.min(.75, k.d * .45); H.wiebke(k, [[0, -.15, .5], [a, -.15, .5], [k.d + .3, -2.6, .5, 'lin']], [[0, 0], [.1, 0], [a, 180]], { legs: [[0, 'stand'], [a, 'walk']], arms: H.TASCHEN, emo: 'deadpan', flecken: 1, nass: 1 }); H.du(k, PL.HO.DU, 180, { ente: 1, imschatten: [[0, .7], [a + .15, .7], [a + .3, 0]], emo: [[0, 'deadpan'], [a + .3, 'awkward']], look: [.1, .4], ...(k.t > a + .25 ? { licht: [-.016, -.016, '#fff3c0', .75] } : {}) }); H.schatten(k, PL.HO.DU, { an: [[0, 0], [a + .2, 0], [a + .3, 1, 'lin']], ...LIEST }); }, { weg: [.2, .6, 'lin'] });
  Z([14, 'Auf'], 'HO.t_ruecken', k => { H.wiebke(k, [-.55, .1], 8, { arms: H.TASCHEN, emo: 'deadpan', flecken: 1, nass: 1 }); }, { weg: [0, .4, 'lin'] });
  Z([14, 'Mit'], 'HO.t_ruecken', k => { H.wiebke(k, [-.65, .02], 8, { arms: H.TASCHEN, emo: 'deadpan', flecken: 1, nass: 1 }); k.draw(c => { const u = Math.min(1, Math.max(0, (k.t - .35) / .7)); if (u <= 0) return; const q = k.p3(-.67, -.02, .97 - .2 * u * u), z = q.ppm / 400; c.save(); c.translate(q.x, q.y); c.scale(z, z); T.shape(c, T.smooth([[0, -20], [9, 0], [0, 11], [-9, 0]]), '#cdf1ff', { lw: 5, sh: false }); c.restore(); }); k.sfx('drip', .95, .3); }, { weg: [.4, .7, 'lin'], cam: [960, 640, 1.2] });
};
