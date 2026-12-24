// Kapitel 21 dreirad: Freitag, 22:05 bis nachts. Ole nimmt euch mit. Im Laderaum erfaehrst du, was an dem Morgen vor elf Tagen passiert ist.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { P, shape, line, rr, poly, smooth, col, INK, clamp } = T;
  const mix = (a, b, u) => a + (b - a) * u, R_ = [.18, .93, 'relax'];

  // ---------- Lindenstrasse: DU und Matti am Tor vor der Luecke, Ole kommt vom Gehweg ----------
  const PD = [-2.65, -4.2, .14], PM = [-1.95, -4.35, .14], PO = [-1.2, -5.5];
  const KA = { L: [.5, .3, 'grip', 0, 'front', undefined, .5], R: [.66, .3, 'grip', 0, 'front', undefined, .5] }, MAPPE = { p: 'e6_karte', s: .74, x: -118, y: 42, nadeln: 0, under: true };
  const decke = k => k.prop('e6_decke', { welt: [.6, 3.2], art: 'platt', schatten: 0 });
  const rad = (k, o = {}) => k.prop('e6_dreirad', { welt: [2.2, -5.75], steht: 1, lampen: 1, flip: 1, ...o });
  const ole = (k, o = {}) => A(k, 'ole3', [-.15, -3.55, .14], 90, { ...H.PIZZA, noblink: undefined, ...o });

  Z(1, 'linde_l_weit', k => { // kleines wackelndes Licht biegt weit hinten ein
    const o = k.kf([[0, 0], [k.d, 1, 'lin']]);
    k.prop('e6_dreiradfront', { welt: [[0, 31, -12.5], [.9, 27, -9, 'lin'], [k.d, 13, -6.75, 'lin']], fahrer: 'ole3', lampen: 1 });
    H.uhr(k, '22:05', .12); k.sfx('engine', .2, .4);
  }, { mood: 'schleich' });
  Z([1, 'Ole'], 'linde_l_ole', k => {
    rad(k); ole(k, { noblink: true, look: [[0, .1, .1], [.55, -.45, .15]], kopf: [[0, 0], [.5, 0], [.9, -14]] });
    k.sfx('squeak', .05, .4);
  });
  Z([1, 'Dann'], 'linde_l_halb', k => {
    decke(k); A(k, 'mattir', PM, -62, { look: [.45, -.45], emo: 'deadpan' }); A(k, 'du13o', PD, -52, { look: [.5, 0], emo: 'deadpan', noblink: true });
    A(k, 'ole3', PO, 138, { ...H.PIZZA, arms: H.PIZZA.arms, look: [-.4, .3] });
  }, { cam: [[0, 960, 600, 1.06], [1.3, 960, 604, 1.12, 'lin']], weg: .5 });
  Z(2, 'linde_l_ole', k => { // freut sich ehrlich
    rad(k); ole(k, { noblink: true, emo: [[0, 'neutral'], [.35, 'smile']], look: [-.3, .15], kopf: -10 });
  }, { cam: [960, 492, 1.1] });
  Z(3, 'linde_l_halb', k => {
    decke(k); A(k, 'du13o', PD, -52, { look: [.4, .4], emo: 'neutral', noblink: true });
    A(k, 'ole3', PO, 138, { ...H.PIZZA, arms: H.PIZZA.arms, look: [-.4, .7], lean: [[0, 0], [.5, 0], [1.1, -9]] });
    A(k, 'mattir', PM, -72, { look: [.35, -.3], emo: 'deadpan', noblink: true, arms: KA, hold: { R: MAPPE } });
    k.sfx('paper', .1, .3);
  }, { cam: [[0, 960, 630, 1.12], [1.8, 960, 640, 1.2, 'lin']], weg: .5 });
  Z([3, 'neun'], 'linde_l_halb', k => { // die Karte gross: Daumen auf zu Hause, Zeigefinger auf der Tasse
    const auf = k.kf([[0, .35], [.12, .35], [.6, 1, 'io']]), z = k.kf([[0, 1], [1.4, 1.05, 'lin']]);
    H.gross(k, 'e6_karte', { nadeln: 0, orte: 3, s: 3.75 * z, x: 960, y: 640, grund: '#2a2f55' });
    H.gross(k, 'e6d_spanne', { auf, s: z, x: 960, y: 640 + 15 * z, pop: 0 });
  }, { weg: .5 });
  Z(4, 'linde_l_ole', k => { // rechnet mit geschlossenen Augen, die Finger zaehlen in der Luft
    rad(k); const e = k.w('fünf');
    ole(k, { emo: [[0, 'think'], [e, 'calm'], [k.le(4) - k.l(4), 'neutral']], look: [0, -.2], kopf: -6, arms: { ...H.PIZZA.arms, R: [[.02, .02, 'point', .06, 'front', undefined, .55]][0] } });
  }, { cam: [960, 492, 1.1] });
  Z(5, 'linde_l_halb', k => {
    decke(k); A(k, 'du13o', PD, -52, { look: [.3, .4], emo: 'neutral', noblink: true }); A(k, 'ole3', PO, 138, { ...H.PIZZA, arms: H.PIZZA.arms, look: [-.4, .5] });
    A(k, 'mattir', PM, -62, { look: [.5, -.55], emo: 'deadpan', arms: 'down', noblink: true });
  }, { cam: [[0, 960, 630, 1.13], [1.9, 960, 636, 1.2, 'lin']], weg: .5 });
  Z(6, 'linde_l_ole', k => { rad(k); ole(k, { emo: 'deadpan', look: [-.25, .2], kopf: -10, noblink: true }); k.sfx('tick', k.w('Neunund'), .3); }, { cam: [[0, 960, 492, 1.08], [1.7, 960, 480, 1.14, 'lin']], weg: .5 });

  // ---------- Landstrasse ----------
  const fahrt = (k, x0, x1, o = {}) => k.prop('e6_dreirad', { welt: [[0, x0, 1.9], [k.d, x1, 1.9, 'lin']], fahrer: 'ole3', lampen: 1, v: Math.abs(x1 - x0) / k.d, ...o });
  Z(7, 'land_n_tot', k => { fahrt(k, -9.5, 8.5); H.regen(k, 190); k.sfx('engine', 0, .4); k.sfx('drip', .3, .4); }, { mood: 'ruhig' });

  // ---------- Laderaum ----------
  const LICHT = ['#ff9a5a', .5], MA = [-.36, .44], DA = [.4, .52];
  const wackel = k => ({ dy: Math.sin(k.T * 9) * 2.2 });
  const M = (k, o = {}) => H.sitzt(k, 'mattiz', MA, -62, { z: .28, ...wackel(k), ...o });
  const D = (k, o = {}) => H.sitzt(k, 'du13o', DA, -112, { z: .28, s: .95, ...wackel(k), ...o });
  const lampe = k => { k.draw(c => { const a = k.p3(0, .1, 1.555), b = k.p3(-.1, 1, 1.655); line(c, [[a.x, a.y], [b.x, b.y]], 5); }); H.lampe(k, [-.1, 1.0, 1.66], { art: 'laderaum', schwung: 9, l: 40 }); };
  const tisch = k => k.prop('e6_waermetasche', { welt: [0, -.12], s: .8, schatten: .4 });
  // Matti sitzt vor DU; die Warmhaltetasche als Tisch und sein Rucksack stehen davor (in der Nahen unter dem Bildrand)
  const NAH = k => ({ s: .86, dy: wackel(k).dy + 45 }); // DU in der Nahen etwas tiefer, sonst sind die Haare ganz weg
  const gepaeck = k => { k.prop('e6_rucksack', { welt: [-.42, -.2], s: .72 }); tisch(k); };
  const zwei = (k, fm = {}, fd = {}) => { if (!fd.s) lampe(k); const d = D(k, fd), m = M(k, fm); gepaeck(k); return { m, d }; };

  Z([7, 'Ihr'], 'dreirad_n_zwei', k => { zwei(k, { look: [.1, .1] }, { look: [-.2, .1] }); });
  Z(8, 'dreirad_n_nah', k => { zwei(k, { look: [.05, .1], emo: 'neutral' }, { ...NAH(k), look: [-.45, .25], kopf: -24 }); });
  Z(9, 'dreirad_n_nah', k => { zwei(k, { look: [.05, .05], emo: 'deadpan', noblink: true }, { ...NAH(k), look: [[0, -.4, .2], [k.le(9) - k.l(9) + .4, 0, .5]], noblink: true }); }, { mood: 'traurig', cam: [[0, 860, 510, 1.06], [3.5, 780, 500, 1.15, 'lin']], weg: .5 });

  // ---------- Rueckblick, Einstellungen aus Kapitel 3 ----------
  const TM = [.46, 2.62];
  Z(10, 'zimmer_m5_tuer', k => { // 5:30, DU in der Tuer
    H.schlaeft(k, 'matti'); A(k, 'du13p', TM, -118, { emo: [[0, 'neutral'], [1.4, 'smile']], look: [-.4, .35], talk: false, arms: { L: R_, R: [.86, .3, 'grip', 0, 'front', undefined, .2] } });
    H.uhr(k, '5:30', k.w('halb'));
  }, { trans: ['fade', .3], weg: [1, .3, 'lin'] });
  const blatt = (k, w) => k.draw(c => { // Tuerblatt um die rechte Angel, w = Winkel in Grad (0 = zu)
    const a = w * Math.PI / 180, A0 = [.915, 2.37], p = (u, z, n = 0) => { const q = k.p3(A0[0] - Math.cos(a) * u + Math.sin(a) * n, A0[1] - Math.sin(a) * u - Math.cos(a) * n, z); return [q.x, q.y]; }, f = (u0, u1, z0, z1) => poly([p(u0, z0), p(u1, z0), p(u1, z1), p(u0, z1)]), lw = 5;
    shape(c, f(0, .91, .01, 2.07), mixc('#f3bd6e', '#565a80', 1 - w / 74), { lw, sh: false }); for (const [z, h] of [[.18, .72], [1.05, .82]]) shape(c, f(.14, .77, z, z + h), mixc('#e3a656', '#4a4e74', 1 - w / 74), { lw: 3, sh: false });
    const g = p(.83, 1.0, .06), r = k.p3(A0[0], 2, 1).ppm * .036; shape(c, q => { q.arc(g[0], g[1], r, 0, 7); }, '#d9a13c', { lw: 4, sh: false });
  });
  const mixc = (a, b, u) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A1 = h(a), B1 = h(b); return '#' + A1.map((v, i) => Math.round(mix(v, B1[i], clamp(u))).toString(16).padStart(2, '0')).join(''); };
  S([10, 'und'], 'e6d_zimmer_m5', { fahrt: 'e6d_zimmer_m5_tuer' }, k => { // Lichtspalt wird schmal, die Kamera bleibt im dunklen Zimmer
    k.weg(.3); const w = k.kf([[0, 74], [.25, 74], [k.d - .7, 7, 'io']]), zu = clamp((74 - w) / 67);
    H.schlaeft(k, 'matti', { weit: 2.4, breit: .5, dick: .3, schatten: 0 });
    A(k, 'du13p', [[0, .46, 2.62], [.3, .46, 2.62], [1.4, .5, 3.0, 'lin']], -118, { emo: 'smile', look: [-.4, .35], talk: false, legs: 'stand', arms: { L: R_, R: [.86, .3, 'grip', 0, 'front', undefined, .2] } });
    blatt(k, w);
    k.screen(c => { const q = (x, z) => { const r = k.p3(x, 2.37, z); return [r.x, r.y]; }; c.globalCompositeOperation = 'multiply'; c.globalAlpha = zu * .8; c.fillStyle = '#5f6ca8'; c.beginPath(); c.rect(0, 0, 1920, 1080); const s = [q(0, 0), q(.915, 0), q(.915, 2.07), q(0, 2.07)]; c.moveTo(...s[0]); for (const v of [s[3], s[2], s[1]]) c.lineTo(...v); c.closePath(); c.fill('evenodd'); });
    k.sfx('creak', .3, .3);
  });
  Z(11, 'zimmer_m6_fen', k => { A(k, 'matti', [1.1, 1.95], 84, { tiefe: -.6, talk: false, dy: -14, look: [0, .3] }); H.uhr(k, '6:00', k.w('sechs') - .1); }, { cam: [[0, 960, 540, 1], [1.9, 985, 548, 1.06, 'lin']] });
  Z([11, 'Eine'], 'zimmer_m6_fen', k => { k.draw(c => { c.beginPath(); c.fillStyle = 'rgba(214,220,232,.6)'; poly([[1040, 638], [1194, 634], [1206, 688], [1032, 692]])(c); c.fill(); }); /* trockene Stelle, wo der Laster stand; das gebaute Rechteck liegt unter der Fensterbank */ A(k, 'matti', [1.1, 1.95], 84, { tiefe: -.6, talk: false, dy: -14, look: [0, .3] }); }, { cam: [[0, 1050, 556, 1.12], [2.2, 1085, 562, 1.2, 'lin']] });

  Z(12, 'dreirad_n_zwei', k => {
    zwei(k, { look: [.05, .1], emo: 'neutral' }, { look: [0, .3] });
    for (const [s, x, t0] of [['5:30', 330, .1], ['6:00', 1590, k.w('halbe') - .1]]) { k.text(s, { at: [x, 210], size: 190, t0, t1: k.d, color: '#ffe28a', style: 'pop' }); k.sfx('tick', t0, .4); }
  }, { trans: ['fade', .25], cam: [[0, 960, 540, 1], [2.1, 960, 520, 1.05, 'lin']], weg: .5 });
  Z([12, 'fehlt'], 'dreirad_n_nah', k => { zwei(k, { look: [.05, .1], emo: 'neutral', noblink: true }, { ...NAH(k), look: [[0, 0, .5], [.9, .1, .05]], emo: [[0, 'neutral'], [.9, 'sad']], noblink: true }); }, { cam: [[0, 1000, 510, 1.05], [2.5, 1060, 485, 1.13, 'lin']], weg: .5 });
  Z(13, 'dreirad_n_nah', k => { zwei(k, { look: [[0, .05, .1], [.9, .5, -.25]], kopf: [[0, 0], [.8, 0], [1.2, 26]] }, { ...NAH(k), look: [-.45, .3], emo: 'neutral', noblink: true }); }, { mood: 'gross' });

  // ---------- Drei Wecker auf der Warmhaltetasche ----------
  const TZ = .375, WK = [-.17, .02, .21];
  const wecker = (k, i, o = {}) => k.prop('e6_wecker', { welt: [WK[i], -.14], hoch: TZ, f: i, s: .8, schatten: 0, ...o });
  const ZEIG = v => ({ L: R_, R: [v, .5, 'point', 0, 'front', undefined, .85] });
  Z(14, 'dreirad_n_zwei', k => { // drei kommen aus dem Rucksack, zwei stellt er ab: klick, klick
    const a = k.w('zwei') - .1, b = k.w('ab') + .05, tipp = (t, d) => k.kf([[0, 0], [t, 0], [t + .08, d], [t + .3, 0]]);
    zwei(k, { look: [.25, .8], arms: [[0, H.BEIDE(.6, .6)], [a - .45, ZEIG(-.02)], [b - .2, ZEIG(-.25)]] }, { look: [-.4, .6], noblink: true });
    [0, 1, 2].forEach(i => { const t0 = .15 + i * .32, u = clamp((k.t - t0) / .3), q = 1 - (1 - u) * (1 - u); if (u > 0) wecker(k, i, { welt: [mix(-.42, WK[i], q), mix(-.2, -.14, q)], hoch: mix(.3, TZ, q) + Math.sin(u * Math.PI) * .12, rot: (i === 0 ? tipp(a, -9) : i === 1 ? tipp(b, 9) : 0) }); });
    k.sfx('click', a, .5); k.sfx('click', b, .5);
  }, { cam: [960, 570, 1.2], weg: .5 });
  const HW = m => ({ arms: { L: [.09, .66, 'grip', 0, 'front', undefined, .6], R: [.09, .66, 'grip', 0, 'front', undefined, .6] }, hold: { L: { p: 'e6_wecker', f: 2, s: 1, y: 4, x: 44, under: true, m } } });
  Z([14, 'Den'], 'dreirad_n_nah', k => { const a = k.w('fünf'); zwei(k, { look: [.1, .8], emo: 'neutral', ...HW(k.kf([[0, 30], [a, 30], [a + .8, 35, 'lin']])) }, { ...NAH(k), look: [-.4, .6] }); k.sfx('tick', a, .4); }, { weg: .3 });
  Z(15, 'dreirad_n_nah', k => { zwei(k, { look: [.4, -.15], emo: 'deadpan', noblink: true, ...HW(35) }, { ...NAH(k), look: [-.4, .4] }); }, { cam: [[0, 880, 510, 1.04], [1.4, 850, 515, 1.09, 'lin']], weg: .5 });
  const kdecke = (k, o = {}) => k.prop('e6_kartedecke', { welt: [-.12, .12], hoch: .12, s: .74, h: 250, schatten: 0, ...o });
  const NACH = { mood: 'ruhig', weg: [.2, .7, 'lin'] };
  Z(16, 'dreirad_n_zwei', k => { lampe(k); D(k, { look: [-.35, .4] }); M(k, { look: [.4, -.3], arms: 'lap', noblink: true }); kdecke(k, { hoch: k.kf([[0, .3], [.5, .1, 'out']]) }); gepaeck(k); k.sfx('paper', .1, .3); }, { cam: [960, 540, 1.2], weg: .5 });
  Z(17, 'dreirad_n_nah', k => { // vier Finger, dann die Tasse auf der Karte
    const v = k.w('Alle') - .1, t = k.w('Bei');
    M(k, { look: [[0, .4, -.2], [v, .4, .1], [t, .2, .7]], arms: 'lap', kopf: 8 }); kdecke(k);
    D(k, { ...NAH(k), tiefe: -.5, look: [[0, -.4, .1], [t, -.35, .7]], arms: [[0, 'lap'], [v - .3, { R: R_, L: [.3, -.1, 'fist', 0, 'front', undefined, .6] }], [t - .1, { R: R_, L: [.64, .62, 'point', 0, 'front', undefined, .6] }]], hold: [[0, {}], [v - .1, { L: { p: 'e6d_vier', under: false } }], [t, {}]] });
  }, NACH);
  Z(18, 'land_n_tot', k => { fahrt(k, -7.5, 3.5, { rot: k.kf([[0, 0], [.7, 3], [k.d, 3.5]]) }); H.regen(k, 190); k.sfx('engine', 0, .3); k.sfx('drip', .3, .3); }, { weg: .9, cam: [900, 520, 1.2] });
  const SCHL = { ...H.SCHLAEFT, tilt: 15 }, RUH = { L: [.05, .7, 'relax', 0, 'front', undefined, .4], R: [.05, .7, 'relax', 0, 'front', undefined, .4] };
  Z([18, 'auf'], 'dreirad_n_nah', k => { D(k, { ...NAH(k), look: [-.45, .7], arms: RUH }); M(k, SCHL); kdecke(k); }, { cam: [[0, 800, 520, 1.03], [1.2, 780, 520, 1.09, 'lin']], weg: .5 });
  Z([18, 'Den'], 'dreirad_n_zwei', k => { // die Nase juckt, er laesst es
    const a = .75, h = [.12, -.12, 'relax', 0, 'front', undefined, .65]; // die Hand kommt nur bis unters Kinn
    lampe(k); D(k, { look: [[0, -.3, .5], [a - .2, -.05, .75], [1.7, -.45, .6]], arms: [[0, RUH], [a, { ...RUH, R: h }], [1.75, RUH]], noblink: true }); M(k, SCHL); kdecke(k); gepaeck(k); k.sfx('drip', .5, .3);
  }, { cam: [[0, 960, 510, 1.12], [3.3, 960, 490, 1.2, 'lin']], weg: .5 });

  P.reg('e6d_spanne', (c, o) => { // Mattis Hand gross auf der Karte; Ursprung = Daumenspitze, auf: 0..1 = Zeigefinger bis zur Tasse
    const h = H.C.matti.skin, u = o.auf === undefined ? 1 : o.auf, zx = 84 * u, zy = -172 * u, W = [-285, 45], f = (p, w) => { line(c, p, w + 16); line(c, p, w, h); };
    line(c, [[-330, 150], [-620, 640]], 190); line(c, [[-330, 150], [-620, 640]], 172, '#5fc46a'); line(c, [[-250, 20], [-320, 130]], 150); line(c, [[-250, 20], [-320, 130]], 134, h);
    f([[-215, -95], [mix(-90, -40, u), mix(-150, -235, u)], [zx, zy]], 62); shape(c, smooth([[-320, -90], [-215, -150], [-130, -85], [-125, 20], [-190, 95], [-300, 70]]), h, { lw: 8, shW: 22 });
    f([[-190, 40], [-95, 45], [0, 0]], 66); for (const [x, y] of [[-262, -78], [-268, -28], [-262, 20]]) f([[x, y], [x + 78, y + 4]], 40);
  });
  P.reg('e6d_vier', c => { // vier kleine Finger, Daumen im Handteller
    const h = H.C.du13.skin; for (const [x, y] of [[-24, -58], [-8, -68], [9, -66], [25, -54]]) { line(c, [[x * .8, -6], [x, y]], 22); } for (const [x, y] of [[-24, -58], [-8, -68], [9, -66], [25, -54]]) line(c, [[x * .8, -6], [x, y]], 12, h);
    shape(c, rr(-31, -22, 62, 52, 18), h, { lw: 6, shW: 8 }); line(c, [[-26, 8], [4, 2]], 20); line(c, [[-26, 8], [4, 2]], 10, h);
  });
};
