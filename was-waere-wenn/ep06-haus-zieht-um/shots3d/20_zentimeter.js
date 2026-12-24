// Folge 6, Kapitel 20 zentimeter: Freitag 21:58. Matti ist weg, mit Karte und Weckern, zu Papa. DU steht in Socken auf der Schwelle. Klack.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, gang } = H, { P, shape, line, rr, ell, poly, col, INK } = T, { BUILDS } = require('../../engine/rig');
  // Wo die Karte hing: dieselbe Tapete, nur heller, weiche Kante, vier Nadeln, an einer haengt ein Zipfel
  P.reg('e6c_fleck', c => { c.fillStyle = 'rgba(255,255,236,.055)'; for (let i = 0; i < 9; i++) { c.beginPath(); rr(-262 + i * 2.5, -182 + i * 2.5, 524 - i * 5, 364 - i * 5, 8)(c); c.fill(); }
    shape(c, poly([[-262, 128], [-236, 136], [-228, 152], [-206, 160], [-212, 178], [-262, 180]]), '#8fd0ee', { lw: 5, shW: 6 });
    for (const [x, y, f] of [[-244, -164, '#e2453a'], [244, -164, '#ffd23e'], [-244, 160, '#4db4ff'], [244, 164, '#5cc08a']]) { line(c, [[x, y], [x + 7, y + 9]], 5, '#8a93a8'); shape(c, ell(x, y, 10), f, { lw: 5, sh: false }); } });
  const U = [.18, .93, 'relax'];
  const du = (k, welt, blick, o = {}) => A(k, 'du13o', welt, blick, { noblink: true, ...o });
  const schein = (k, x, y = -3.2) => { const p = k.p3(x, y, .2); k.fx('glow', { x: p.x, y: p.y, r: 2.6 * p.ppm, rgb: '255,214,130', a: .28 }); };
  const matti = (k, blick, o = {}) => { schein(k, 29.6); return A(k, 'mattir', [29.6, -3.2, .14], blick, { noblink: true, ...o }); };
  const TUER = [-.12, -.5, .3];
  const paare = k => { k.prop('e6_schuhe_mama', { welt: 'paar4' }); k.prop('e6_turnschuhe', { welt: 'paar3' }); };

  // 1 Bett leer, Karte weg, Tuer offen
  Z(1, 'zimmer_ma_bett', k => { H.uhr(k, '21:58', .25); }, { mood: 'spannung' });
  Z([1, 'Die'], 'zimmer_ma_karte', k => { k.prop('e6c_fleck', { welt: 'karte', schatten: 0, tiefe: -.5 }); }, { cam: [[0, 960, 540, 1], [2.4, 930, 540, 1.07, 'lin']] });
  Z([1, 'und'], 'flur_o_tuer', k => { k.sfx('creak', .1, .5); }, { weg: 0, cam: [[0, 960, 540, 1], [1.5, 900, 540, 1.06, 'lin']] });
  // 2 Die Strasse
  Z(2, 'linde_n_weit', k => { schein(k, 31.5, -3.4); A(k, 'mattir', [[0, [31, -3.4, .14]], [3, [32.6, -3.4, .14], 'lin']], 0, { legs: 'walk', arms: 'walk' }); }, { cam: [[0, 960, 540, 1], [2.4, 900, 500, 1.1]] });
  Z([2, 'läuft'], 'linde_n_fern', k => { const x = k.kf([[0, 27.4], [2.3, 29.6, 'lin']]); schein(k, x, -3.25); A(k, 'mattir', [[0, [27.4, -3.3, .14]], [2.3, [29.6, -3.2, .14], 'lin']], 8, { legs: 'walk', arms: 'run', dy: 0 }); k.sfx('hop', .3, .3); k.sfx('hop', 1.2, .25); }, { cam: [[0, 960, 540, 1], [2.3, 910, 560, 1.12, 'lin']] });
  // 3 DU ruft
  Z(3, 'linde_n_tuer', k => { du(k, TUER, -42, { lean: [[0, 0], [.3, 7]], arms: { L: [.3, .75, 'relax', 0, 'front', undefined, .3], R: [.5, .5, 'open', 0, 'front', undefined, .5] }, look: [.6, 0] }); }, { weg: 0, cam: [[0, 960, 540, 1], [1, 965, 530, 1.05, 'lin']] });
  Z([3, 'Das'], 'linde_n_fern', k => { matti(k, [[0, 0], [.35, 0], [1.2, 188]], { legs: [[0, 'walk'], [.3, 'stand']], freq: 1.8 }); }, { cam: [[0, 910, 560, 1.14], [2.3, 890, 565, 1.2, 'lin']] });
  // 4 Karte und Finger
  // Er haelt die Karte vor Brust und Bauch, eine Hand an jedem Rand; dann rutscht sie an die Seite und die andere Hand misst
  const NEU = { fahrt: 'e6c_linde_n_fernnah' }, GR = [.78, .42, 'grip', 0, 'front', undefined, .1];
  const blatt = (dx = 0, dy = 0, rot = 0) => (c, i) => { c.save(); c.translate(i.hip[0] + dx, i.hip[1] - i.B.th * .36 + dy); c.rotate(rot * Math.PI / 180); c.scale(.6, .6); P.draw(c, 'e6_karte', { nadeln: 0 }, 0); c.restore(); };
  const haelt = (k, b, o = {}) => matti(k, b, { nah: blatt(), arms: { L: GR, R: GR }, ...o });
  Z(4, 'linde_n_fern', k => { const u = T.EASE.io(T.clamp((k.t - .05) / .65)); matti(k, 181, { arms: { L: [.78 - .2 * (1 - u), .42 + .75 * (1 - u), 'grip', 0, 'front', undefined, .1], R: [.78 - .2 * (1 - u), .42 + .75 * (1 - u), 'grip', 0, 'front', undefined, .1] }, nah: blatt(0, 95 * (1 - u)) }); k.sfx('paper', .1, .4); }, { cam: [[0, 890, 565, 1.2], [1.5, 885, 570, 1.24, 'lin']] });
  const misst = (k, o = {}) => matti(k, 176, { noblink: true, nah: blatt(92, 16, 5), arms: { L: [1.0, -.42, 'fist', 0, 'front', undefined, 0], R: [.95, -.02, 'grip', 0, 'front', undefined, .1] }, hold: H.KNAPP.hold, ...o });
  Z([4, 'Und'], 'linde_n_fern', k => { misst(k); }, { ...NEU, weg: 0, cam: [[0, 960, 540, 1], [1.7, 940, 545, 1.06, 'lin']] });
  Z(5, 'linde_n_fern', k => { misst(k); }, { ...NEU, weg: 1, cam: [[0, 960, 515, 1.12], [3, 940, 505, 1.2, 'lin']] });
  // 6 Einundzwanzig neunundfuenfzig
  Z(6, 'linde_n_tuer', k => { H.uhr(k, '21:59', .1, 'rechts'); k.sfx('tick', 1.1, .7); du(k, TUER, -46, { look: [.6, 0] }); }, { weg: 1, cam: [[0, 960, 540, 1], [2.4, 970, 520, 1.08, 'lin']] });
  Z([6, 'Bis'], 'linde_n_weit', k => { schein(k, 32.6, -3.4); A(k, 'mattir', [32.6, -3.4, .14], 180, { nah: blatt(), arms: { L: GR, R: GR } }); for (const t of [.2, 1.2]) k.sfx('tick', t, .5); }, { cam: [[0, 960, 540, 1.08], [2.1, 940, 520, 1.16, 'lin']] });
  Z([6, 'Und'], 'flur_a_schloss', k => { H.klack(k, 99, { zittert: 1, ton: 0, wackel: 0 }); k.sfx('tick', .3, .7); k.sfx('tick', 1.1, .7); });
  // 7 Schwelle, Mama
  Z(7, 'linde_n_tuer', k => { du(k, [-.18, -.64, .3], -60, { schlag: 0 }); }, { fahrt: 'e6c_linde_n_fuss', weg: .5, cam: [[0, 960, 560, 1.02], [2.2, 960, 580, 1.09, 'lin']] });
  const MB = Object.assign({}, BUILDS[H.C.mama.build || 'teen'], H.C.mama.dims || {});
  const mama = (k, u = 0, o = {}) => { paare(k); return A(k, 'mama', 'stufe1', 205, { noblink: true, look: [-.3, 0], sp: { dims: { ...(H.C.mama.dims || {}), th: MB.th * (1 + .085 * u), tw: MB.tw * (1 + .03 * u) } }, dy: 16, arms: { L: [.18 + .05 * u, .93 - .05 * u, 'relax'], R: [.42, .4, 'relax', 0, 'front', undefined, .3] }, ...o }); };
  Z([7, '=Auf'], 'flur_a_treppe', k => { mama(k, k.kf([[0, 0], [.7, 0], [1.35, 1], [1.75, 1], [2.3, .25]]), { pitch: [[0, .1], [.7, .1], [1.35, -.12], [2.2, .05]] }); }, { cam: [[0, 960, 508, .97], [2.3, 955, 508, .985, 'lin']] });
  Z([7, 'Seit'], 'linde_n_tuer', k => { du(k, TUER, [[0, -50], [.1, -50], [.8, -138], [1.3, -138], [2.05, -46]], { kopf: [[0, 0], [.1, 0], [.65, -62], [1.25, -62], [1.85, 12]], look: [[0, .4, 0], [.1, .4, 0], [.4, -.7, 0], [1.25, -.7, 0], [1.5, .6, 0]] }); }, { weg: 0, cam: [[0, 975, 505, 1.12], [2.4, 965, 500, 1.18, 'lin']] });
  Z([7, 'rechtzeitig'], 'flur_a_treppe', k => { mama(k, 0, { pitch: [[0, 0], [.55, 0], [.85, .3], [1.2, 0]] }); }, { mood: 'gross', weg: .9, cam: [1000, 446, 1.09] });
  // 8 Ein Schritt
  Z(8, 'linde_n_tuer', k => { gang(k, 'du13o', [-.12, -.5, .3], [.05, -.98, .15], .1, .7, { blick: -72, noblink: true, look: [.5, 0] }); }, { weg: 0, cam: [[0, 960, 540, 1], [1.6, 975, 545, 1.05, 'lin']] });
  // 9 Klack
  Z(9, 'flur_a_schloss', k => { H.uhr(k, '22:00', .1, 'rechts'); H.klack(k, k.w('Klack')); }, { off: -.3 });
  // 10 Luecke
  const platt = k => k.draw(c => { const q = [[-.3, 2.7], [.5, 2.55], [1.5, 2.75], [1.6, 3.7], [.6, 3.85], [-.35, 3.6]].map(([x, y]) => k.p3(x, y, .01)); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fillStyle = '#6f6492'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(42,20,104,.7)'; c.stroke(); }); // Frau Beckers Decke, plattgedrueckt
  Z(10, 'linde_l_tot', k => { platt(k); du(k, [-.75, -1.35, 0], [[0, -40], [.35, -40], [1.0, 60]]); k.sfx('wind', 0, .3); }, { mood: 'keine' });
  Z([10, 'Fußmatte'], 'linde_l_matte', k => { du(k, [.05, -1.3, 0], -90, { schlag: .2, arms: { L: [.15, .5, 'relax'], R: [.15, .5, 'relax'] } }); }, { fahrt: 'e6c_linde_l_fersennah', weg: .5, cam: [[0, 960, 540, 1.01], [1.6, 960, 545, 1.05, 'lin']] });
};
