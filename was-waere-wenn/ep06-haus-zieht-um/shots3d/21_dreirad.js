// Kapitel 21 dreirad: Freitag, 22:05 bis nachts. Ole nimmt euch mit. Im Laderaum erfaehrst du, was an dem Morgen vor elf Tagen passiert ist.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { P, shape, line, rr, poly, col, INK, clamp } = T;
  const mix = (a, b, u) => a + (b - a) * u, R_ = [.18, .93, 'relax'];

  // ---------- Lindenstrasse: DU und Matti am Tor vor der Luecke, Ole kommt vom Gehweg ----------
  const PD = [-2.65, -4.2, .14], PM = [-1.95, -4.35, .14], PO = [-1.2, -5.5];
  const KA = { L: [.5, .3, 'grip', 0, 'front', undefined, .5], R: [.66, .3, 'grip', 0, 'front', undefined, .5] }, MAPPE = { p: 'e6_karte', s: .74, x: -118, y: 42, nadeln: 0, under: true };
  const decke = k => k.prop('e6_decke', { welt: [.6, 3.2], art: 'platt', schatten: 0 });
  const rad = (k, o = {}) => k.prop('e6_dreirad', { welt: [2.2, -5.75], steht: 1, lampen: 1, flip: 1, ...o });
  const ole = (k, o = {}) => A(k, 'ole3', [-.15, -3.55, .14], 90, { ...H.PIZZA, noblink: undefined, ...o });

  Z(1, 'linde_l_weit', k => { // kleines wackelndes Licht biegt weit hinten ein
    const o = k.kf([[0, 0], [k.d, 1, 'lin']]);
    k.prop('e6_dreiradfront', { welt: [[0, 31, -10.5], [1, 27, -7, 'lin'], [k.d, 13, -6.7, 'lin']], fahrer: 'ole3', lampen: 1 });
    H.uhr(k, '22:05', .12); k.sfx('engine', .2, .4);
  }, { mood: 'schleich' });
  Z([1, 'Ole'], 'linde_l_ole', k => {
    rad(k); ole(k, { look: [[0, .1, .1], [.55, -.45, .15]], kopf: [[0, 0], [.5, 0], [.9, -14]] });
    k.sfx('squeak', .05, .4);
  });
  Z([1, 'Dann'], 'linde_l_halb', k => {
    decke(k); A(k, 'mattir', PM, -62, { look: [.45, -.45], emo: 'deadpan' }); A(k, 'du13o', PD, -52, { look: [.5, 0], emo: 'deadpan', noblink: true });
    A(k, 'ole3', PO, 138, { ...H.PIZZA, arms: H.PIZZA.arms, look: [-.4, .3] });
  }, { cam: [960, 600, 1.1], weg: .5 });
  Z(2, 'linde_l_ole', k => { // freut sich ehrlich
    rad(k); ole(k, { emo: [[0, 'neutral'], [.35, 'smile']], look: [-.3, .15], kopf: -10 });
  }, { cam: [960, 492, 1.1] });
  Z(3, 'linde_l_halb', k => {
    decke(k); const a = k.w('neun');
    A(k, 'du13o', PD, -52, { look: [.4, .4], emo: 'neutral' });
    A(k, 'ole3', PO, 138, { ...H.PIZZA, arms: H.PIZZA.arms, look: [-.4, .7], lean: [[0, 0], [a - .3, 0], [a + .3, -9]] });
    A(k, 'mattir', PM, -72, { look: [.35, -.3], emo: 'deadpan', noblink: true, arms: [[0, KA], [a - .35, KA], [a, { ...KA, L: [.2, .5, 'fist', 0, 'front', undefined, .75] }]], hold: [[0, { R: MAPPE }], [a - .1, { R: MAPPE, L: { p: 'e6_fingerspalt', under: false, s: 1.35 } }]] });
    k.sfx('paper', .1, .3);
  }, { cam: [960, 630, 1.2], weg: .5 });
  Z(4, 'linde_l_ole', k => { // rechnet mit geschlossenen Augen, die Finger zaehlen in der Luft
    rad(k); const e = k.w('fünf');
    ole(k, { emo: [[0, 'think'], [e, 'calm'], [k.le(4) - k.l(4), 'neutral']], look: [0, -.2], kopf: -6, arms: { ...H.PIZZA.arms, R: [[.02, .02, 'point', .06, 'front', undefined, .55]][0] } });
  }, { cam: [960, 492, 1.1] });
  Z(5, 'linde_l_halb', k => {
    decke(k); A(k, 'du13o', PD, -52, { look: [.3, .4], emo: 'neutral' }); A(k, 'ole3', PO, 138, { ...H.PIZZA, arms: H.PIZZA.arms, look: [-.4, .5] });
    A(k, 'mattir', PM, -62, { look: [.5, -.55], emo: 'deadpan', arms: 'down', noblink: true });
  }, { cam: [960, 630, 1.2], weg: .5 });
  Z(6, 'linde_l_ole', k => { rad(k); ole(k, { emo: 'deadpan', look: [-.25, .2], kopf: -10, noblink: true }); k.sfx('tick', k.w('Neunund'), .3); }, { cam: [960, 484, 1.12], weg: .5 });

  // ---------- Landstrasse ----------
  const fahrt = (k, x0, x1, o = {}) => k.prop('e6_dreirad', { welt: [[0, x0, 1.9], [k.d, x1, 1.9, 'lin']], fahrer: 'ole3', lampen: 1, v: Math.abs(x1 - x0) / k.d, ...o });
  Z(7, 'land_n_tot', k => { fahrt(k, -9.5, 8.5); H.regen(k, 190); k.sfx('engine', 0, .4); k.sfx('drip', .3, .4); }, { mood: 'ruhig' });

  // ---------- Laderaum ----------
  const LICHT = ['#ff9a5a', .5], MA = [-.36, .44], DA = [.4, .52];
  const wackel = k => ({ dy: Math.sin(k.T * 9) * 2.2 });
  const M = (k, o = {}) => H.sitzt(k, 'mattiz', MA, -62, { z: .28, ...wackel(k), ...o });
  const D = (k, o = {}) => H.sitzt(k, 'du13o', DA, -112, { z: .28, s: .95, ...wackel(k), ...o });
  const lampe = k => H.lampe(k, [-.1, 1.0, 1.66], { art: 'laderaum', schwung: 9, l: 40 });
  const tisch = k => k.prop('e6_waermetasche', { welt: [0, -.12], s: .8, schatten: .4 });
  // Matti sitzt vor DU; die Warmhaltetasche als Tisch und sein Rucksack stehen davor (in der Nahen unter dem Bildrand)
  const gepaeck = k => { k.prop('e6_rucksack', { welt: [-.42, -.2], s: .72 }); tisch(k); };
  const zwei = (k, fm = {}, fd = {}) => { lampe(k); const d = D(k, fd), m = M(k, fm); gepaeck(k); return { m, d }; };

  Z([7, 'Ihr'], 'dreirad_n_zwei', k => { zwei(k, { look: [.1, .1] }, { look: [-.2, .1] }); });
  Z(8, 'dreirad_n_nah', k => { zwei(k, { look: [.05, .1], emo: 'neutral' }, { look: [-.45, .25], kopf: -24 }); });
  Z(9, 'dreirad_n_nah', k => { zwei(k, { look: [.05, .05], emo: 'deadpan', noblink: true }, { look: [[0, -.4, .2], [k.le(9) - k.l(9) + .4, 0, .5]], noblink: true }); }, { mood: 'traurig', cam: [760, 500, 1.15], weg: .5 });

  // ---------- Rueckblick, Einstellungen aus Kapitel 3 ----------
  const TM = [.46, 2.62];
  Z(10, 'zimmer_m5_tuer', k => { // 5:30, DU in der Tuer
    H.schlaeft(k, 'matti'); A(k, 'du13p', TM, -118, { emo: [[0, 'neutral'], [1.4, 'smile']], look: [-.4, .35], talk: false, arms: { L: R_, R: [.86, .3, 'grip', 0, 'front', undefined, .2] } });
    H.uhr(k, '5:30', k.w('halb'));
  }, { trans: ['fade', .3] });
  const blatt = (k, w) => k.draw(c => { // Tuerblatt um die rechte Angel, w = Winkel in Grad (0 = zu)
    const a = w * Math.PI / 180, A0 = [.915, 2.37], p = (u, z, n = 0) => { const q = k.p3(A0[0] - Math.cos(a) * u + Math.sin(a) * n, A0[1] - Math.sin(a) * u - Math.cos(a) * n, z); return [q.x, q.y]; }, f = (u0, u1, z0, z1) => poly([p(u0, z0), p(u1, z0), p(u1, z1), p(u0, z1)]), lw = 5;
    shape(c, f(0, .91, .01, 2.07), mixc('#e6cf98', '#8f93a6', 1 - w / 74), { lw, sh: false }); for (const [z, h] of [[.18, .72], [1.05, .82]]) shape(c, f(.14, .77, z, z + h), mixc('#d2ba85', '#7f8398', 1 - w / 74), { lw: 3, sh: false });
    const g = p(.83, 1.0, .06), r = k.p3(A0[0], 2, 1).ppm * .036; shape(c, q => { q.arc(g[0], g[1], r, 0, 7); }, '#d9a13c', { lw: 4, sh: false });
  });
  const mixc = (a, b, u) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A1 = h(a), B1 = h(b); return '#' + A1.map((v, i) => Math.round(mix(v, B1[i], clamp(u))).toString(16).padStart(2, '0')).join(''); };
  S([10, 'und'], 'e6d_zimmer_m5', { fahrt: 'e6d_zimmer_m5_tuer' }, k => { // Lichtspalt wird schmal, die Kamera bleibt im dunklen Zimmer
    k.weg(.3); const w = k.kf([[0, 74], [.25, 74], [k.d - .7, 7, 'io']]), zu = clamp((74 - w) / 67);
    H.schlaeft(k, 'matti', { weit: 2.4, breit: .5, dick: .3, schatten: 0 });
    A(k, 'du13p', [[0, .46, 2.62], [.3, .46, 2.62], [1.4, .5, 3.0, 'lin']], -118, { emo: 'smile', look: [-.4, .35], talk: false, legs: 'stand', arms: { L: R_, R: [.86, .3, 'grip', 0, 'front', undefined, .2] } });
    blatt(k, w);
    k.screen(c => { const q = (x, z) => { const r = k.p3(x, 2.37, z); return [r.x, r.y]; }, x1 = .915 - Math.cos(w * Math.PI / 180) * .91; c.globalCompositeOperation = 'multiply'; c.globalAlpha = zu * .8; c.fillStyle = '#5f6ca8'; c.beginPath(); c.rect(0, 0, 1920, 1080); const s = [q(0, 0), q(Math.max(.02, x1), 0), q(Math.max(.02, x1), 2.07), q(0, 2.07)]; c.moveTo(...s[0]); for (const v of [s[3], s[2], s[1]]) c.lineTo(...v); c.closePath(); c.fill('evenodd'); });
    k.sfx('creak', .3, .3);
  });
  Z(11, 'zimmer_m6_fen', k => { A(k, 'matti', [1.1, 1.95], 84, { tiefe: -.6, talk: false, dy: -14, look: [0, .3] }); H.uhr(k, '6:00', k.w('sechs') - .1); });
  Z([11, 'Eine'], 'zimmer_m6_fen', k => { k.draw(c => { c.beginPath(); c.fillStyle = 'rgba(214,220,232,.6)'; poly([[1040, 638], [1194, 634], [1206, 688], [1032, 692]])(c); c.fill(); }); /* trockene Stelle, wo der Laster stand; das gebaute Rechteck liegt unter der Fensterbank */ A(k, 'matti', [1.1, 1.95], 84, { tiefe: -.6, talk: false, dy: -14, look: [0, .3] }); }, { cam: [1080, 560, 1.2] });

  Z(12, 'dreirad_n_zwei', k => {
    zwei(k, { look: [.05, .1], emo: 'neutral' }, { look: [0, .3] });
    for (const [s, x, t0] of [['5:30', 330, .1], ['6:00', 1590, k.w('halbe') - .1]]) { k.text(s, { at: [x, 210], size: 190, t0, t1: k.d, color: '#ffe28a', style: 'pop' }); k.sfx('tick', t0, .4); }
  }, { trans: ['fade', .25], weg: .5 });
  Z([12, 'fehlt'], 'dreirad_n_nah', k => { zwei(k, { look: [.05, .1], emo: 'neutral', noblink: true }, { look: [[0, 0, .5], [.9, .1, .05]], emo: [[0, 'neutral'], [.9, 'sad']], noblink: true }); }, { cam: [1040, 485, 1.1], weg: .5 });
  Z(13, 'dreirad_n_nah', k => { zwei(k, { look: [[0, .05, .1], [.9, .5, -.25]], kopf: [[0, 0], [.8, 0], [1.2, 26]] }, { look: [-.45, .3], emo: 'neutral', noblink: true }); }, { mood: 'gross' });

  // ---------- Drei Wecker auf der Warmhaltetasche ----------
  const TZ = .375, WK = [-.17, .02, .21];
  const wecker = (k, i, o = {}) => k.prop('e6_wecker', { welt: [WK[i], -.14], hoch: TZ, f: i, s: .8, schatten: 0, ...o });
  const ZEIG = v => ({ L: R_, R: [v, .5, 'point', 0, 'front', undefined, .85] });
  Z(14, 'dreirad_n_zwei', k => { // drei kommen aus dem Rucksack, zwei stellt er ab: klick, klick
    const a = k.w('zwei') - .1, b = k.w('ab') + .05, tipp = (t, d) => k.kf([[0, 0], [t, 0], [t + .08, d], [t + .3, 0]]);
    zwei(k, { look: [.25, .8], arms: [[0, H.BEIDE(.6, .6)], [a - .45, ZEIG(-.02)], [b - .2, ZEIG(-.25)]] }, { look: [-.4, .6] });
    [0, 1, 2].forEach(i => { const t0 = .15 + i * .32, u = clamp((k.t - t0) / .3), q = 1 - (1 - u) * (1 - u); if (u > 0) wecker(k, i, { welt: [mix(-.42, WK[i], q), mix(-.2, -.14, q)], hoch: mix(.3, TZ, q) + Math.sin(u * Math.PI) * .12, rot: (i === 0 ? tipp(a, -9) : i === 1 ? tipp(b, 9) : 0) }); });
    k.sfx('click', a, .5); k.sfx('click', b, .5);
  }, { cam: [960, 570, 1.2], weg: .5 });
  const HW = m => ({ arms: { L: [-.02, .66, 'grip', 0, 'front', undefined, .6], R: [-.02, .66, 'grip', 0, 'front', undefined, .6] }, hold: { L: { p: 'e6_wecker', f: 2, s: 1.15, y: 6, x: 34, under: true, m } } });
  Z([14, 'Den'], 'dreirad_n_nah', k => { const a = k.w('fünf'); zwei(k, { look: [.1, .8], emo: 'neutral', ...HW(k.kf([[0, 30], [a, 30], [a + .8, 35, 'lin']])) }, { look: [-.4, .6] }); k.sfx('tick', a, .4); }, { weg: .3 });
  Z(15, 'dreirad_n_nah', k => { zwei(k, { look: [.4, -.15], emo: 'deadpan', noblink: true, ...HW(35) }, { look: [-.4, .4] }); }, { cam: [860, 510, 1.06], weg: .5 });
  const kdecke = (k, o = {}) => k.prop('e6_kartedecke', { welt: [-.12, .12], hoch: .12, s: .74, h: 250, schatten: 0, ...o });
  const NACH = { mood: 'ruhig', weg: .5 };
  Z(16, 'dreirad_n_zwei', k => { lampe(k); D(k, { look: [-.35, .4] }); M(k, { look: [.4, -.3], arms: 'lap' }); kdecke(k, { hoch: k.kf([[0, .3], [.5, .1, 'out']]) }); gepaeck(k); k.sfx('paper', .1, .3); }, { cam: [960, 540, 1.2], weg: .5 });
  Z(17, 'dreirad_n_nah', k => { // vier Finger, dann die Tasse auf der Karte
    const v = k.w('Alle') - .1, t = k.w('Bei');
    lampe(k); M(k, { look: [[0, .4, -.2], [v, .4, .1], [t, .2, .7]], arms: 'lap', kopf: 8 }); kdecke(k);
    D(k, { tiefe: -.5, look: [[0, -.4, .1], [t, -.35, .7]], arms: [[0, 'lap'], [v - .3, { R: R_, L: [.3, -.1, 'fist', 0, 'front', undefined, .6] }], [t - .1, { R: R_, L: [.64, .62, 'point', 0, 'front', undefined, .6] }]], hold: [[0, {}], [v - .1, { L: { p: 'e6d_vier', under: false } }], [t, {}]] });
  }, NACH);
  Z(18, 'land_n_tot', k => { fahrt(k, -7.5, 3.5, { rot: k.kf([[0, 0], [.7, 3], [k.d, 3.5]]) }); H.regen(k, 190); k.sfx('engine', 0, .3); k.sfx('drip', .3, .3); }, { weg: .9, cam: [900, 520, 1.2] });
  const SCHL = { ...H.SCHLAEFT, tilt: 15 }, RUH = { L: [.05, .7, 'relax', 0, 'front', undefined, .4], R: [.05, .7, 'relax', 0, 'front', undefined, .4] };
  Z([18, 'auf'], 'dreirad_n_nah', k => { lampe(k); D(k, { look: [-.45, .7], arms: RUH }); M(k, SCHL); kdecke(k); }, { weg: .5 });
  Z([18, 'Den'], 'dreirad_n_zwei', k => { // die Nase juckt, er laesst es
    const a = .7, h = [.0, -.56, 'point', 0, 'front', undefined, .6];
    lampe(k); D(k, { look: [[0, -.3, .5], [a, 0, .3], [2.1, -.3, .5]], arms: [[0, RUH], [a, { ...RUH, R: h }], [1.9, RUH]], noblink: true }); M(k, SCHL); kdecke(k); gepaeck(k); k.sfx('drip', .5, .3);
  }, { cam: [960, 500, 1.2], weg: .5 });

  P.reg('e6d_vier', c => { // vier kleine Finger, Daumen im Handteller
    const h = H.C.du13.skin; for (const [x, y] of [[-24, -58], [-8, -68], [9, -66], [25, -54]]) { line(c, [[x * .8, -6], [x, y]], 22); } for (const [x, y] of [[-24, -58], [-8, -68], [9, -66], [25, -54]]) line(c, [[x * .8, -6], [x, y]], 12, h);
    shape(c, rr(-31, -22, 62, 52, 18), h, { lw: 6, shW: 8 }); line(c, [[-26, 8], [4, 2]], 20); line(c, [[-26, 8], [4, 2]], 10, h);
  });
};
