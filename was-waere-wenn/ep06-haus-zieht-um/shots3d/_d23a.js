// Kapitel 23 lage, erste Haelfte: Zeile 1 bis 16. Hupen, Rums, Mama und Papa, Hausschuhe, Oles Pizza.
// Welt h: Podest y -.78 bis 0 (z .3), davor eine Stufe bis y -1.08. Fuesse auf Asphalt bei y <= -1.35.
module.exports = (S, T) => {
  const { P, shape, line, rr, ell, poly, smooth, clamp, rnd, INK, col, EASE } = T;
  const H = require('./_h')(S, T), { Z, A, gang } = H, RUHE = [.18, .93, 'relax'];
  const HUEFTE = 'hips';
  // Zwei Finger von rechts oben: rueckt den Hausschuh (Ursprung = Fingerspitzen)
  P.reg('e6d_zweifinger', (c, o) => { const h = '#f0c3a0', m = '#d9a066';
    shape(c, poly([[118, -96], [196, -168], [960, -960], [840, -1040], [84, -178]]), m, { lw: 9, shW: 30 }); shape(c, poly([[78, -150], [150, -78], [176, -104], [104, -178]]), '#e8bd8c', { lw: 8, shW: 8 });
    line(c, [[96, -112], [10, -8]], 40); line(c, [[96, -112], [10, -8]], 25, h); line(c, [[112, -86], [46, 0]], 40); line(c, [[112, -86], [46, 0]], 25, h);
    shape(c, smooth([[60, -132], [116, -152], [142, -104], [112, -62], [68, -72]]), h, { lw: 8, shW: 14 }); line(c, [[80, -92], [104, -72]], 6, '#c98f6a'); });
  // Mamas Hand von oben; Ursprung = Griffpunkt, zu: 0 offen .. 1 geschlossen
  P.reg('e6d_griff', (c, o) => { const h = '#f0c3a0', z = o.zu || 0; shape(c, poly([[-46, -92], [46, -92], [74, -720], [-74, -720]]), '#d9a066', { lw: 9, shW: 26 }); shape(c, rr(-54, -128, 108, 44, 10), '#e8bd8c', { lw: 8, shW: 8 });
    shape(c, smooth([[-44, -96], [44, -96], [54, -44], [30, -14], [-30, -14], [-54, -44]]), h, { lw: 8, shW: 14 }); for (let i = 0; i < 4; i++) { const x = -36 + i * 24, e = [x * (1.25 - .3 * z), 34 - 12 * z]; line(c, [[x, -30], e], 34); } for (let i = 0; i < 4; i++) { const x = -36 + i * 24, e = [x * (1.25 - .3 * z), 34 - 12 * z]; line(c, [[x, -30], e], 21, h); } });
  const dampf = (k, p, n = 5, r = 1) => k.draw((c, t) => { for (let i = 0; i < n; i++) { const u = (t * .55 + i / n) % 1, x = p.x + Math.sin(t * 1.6 + i * 2.1) * 14 * r + u * 22 * r, y = p.y - u * 190 * r; c.globalAlpha = .55 * Math.sin(u * Math.PI); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, (14 + u * 34) * r, 0, 7); c.fill(); } c.globalAlpha = 1; });

  const zeiger = (k, m, h = 5) => k.prop('e6_uhrzeiger', { welt: 'uhr', h, m });
  const auf = k => k.prop('e6_schranke', { welt: 'schranke', auf: 1 });

  // ---------- 1: die ganze Schlange hupt ----------
  Z(1, 'rast_d_weit', k => { k.sfx('horn', .25, .7); k.sfx('horn', 1.15, .5); auf(k); zeiger(k, 46);
    [[-12.3, 2.1], [-6, 8.6], [-21, 2.1], [-13, 14], [-3, 20], [-20, 20], [-29, 9]].forEach(([x, y], i) => { const t0 = .2 + (i * .47) % 1.6; for (const a of [t0, t0 + 1.1]) if (k.t >= a && k.t < a + .5) { const q = k.p3(x, y, 3.3); k.prop('e6_hup', { at: [q.x, q.y, 95] }); } }); }, { mood: 'froehlich' });
  const D = { papa: [-1.55, -1.0], matti: [-.45, -1.35], du: [.6, -1.15] };
  Z([1, 'Matti'], 'rast_d_bord', k => { k.sfx('horn', .1, .4); auf(k); zeiger(k, 50);
    A(k, 'du13o', [1.45, -.9], -165, { emo: 'smile' });
    A(k, 'mattir', [.05, -1.0], -165, { emo: 'deadpan', arms: H.SCHNUR(.35, 'R') }); });
  // ---------- 2: einundfuenfzig ----------
  Z(2, 'rast_d_profil', k => { H.zaehler(k, 51, .1); auf(k); const w = Math.sin(k.t * 21) * clamp((k.t - .35) / .2) * clamp((1.25 - k.t) / .3);
    A(k, 'mattir', [.15, -.7], -138, { emo: 'tired', noblink: true, arms: { L: RUHE, R: [.42 + w * .16, .74 + w * .1, 'relax'] }, lean: -2 }); }, { weg: .5 });
  // ---------- 3: Papa zaehlt ----------
  Z(3, 'rast_d_papa', k => { auf(k); zeiger(k, 58);
    A(k, 'du13o', D.du, -140); A(k, 'mattir', D.matti, -130, { look: [-.5, -.5] });
    A(k, 'papas', D.papa, -50, { emo: 'neutral', noblink: true, kopf: [[0, 5], [.45, 5], [.75, -62]], look: [[0, .5, .4], [.35, .9, .1], [.5, .9, .1], [.7, -.5, 0]], arms: [[0, 'down'], [.1, { L: RUHE, R: [.42, .02, 'point', 0, 'front', undefined, .4] }]] }); }, { weg: .5 });
  Z(4, 'rast_d_uhr', k => { zeiger(k, 59); H.uhr(k, '5:59', .5); k.sfx('tick', 1.4, .6); k.sfx('tick', 2.4, .6); }, { cam: [[0, 960, 540, 1], [3, 960, 520, 1.12, 'lin']] });
  // ---------- 5: zwei Schritte zurueck ----------
  Z(5, 'rast_d_papa', k => { k.sfx('tick', .1, .5); auf(k); zeiger(k, 59); const u = [[0, 0], [.15, 0], [.95, 1, 'lin']], y = k.kf(u) * .55, geht = [[0, 'stand'], [.15, 'walk'], [.95, 'stand']];
    A(k, 'du13o', [.75, -1.05 - y], -140, { noblink: true, legs: geht, freq: 1.6 });
    A(k, 'papas', [-1.35, -.95 - y], -60, { noblink: true, legs: geht, freq: 1.6, look: [.4, .6], arms: { L: RUHE, R: [.42, .7, 'relax', 0, 'front'] } });
    A(k, 'mattir', [-.55, -.97 - y], -110, { noblink: true, legs: geht, freq: 2, arms: { R: RUHE, L: [.55, -.1, 'fist', 0, 'front'] } }); }, { weg: .5 });
  // ---------- 6: Rums ----------
  const VOR = { papa: [-1.9, -2.6], matti: [-1.15, -2.75], du: [-.45, -2.6] };
  Z(6, 'rast_h_tot', k => { H.rums(k, 0, { aussen: 1 }); k.prop('e6_schranke', { welt: 'schranke', auf: 0 }); zeiger(k, 0, 6);
    A(k, 'papas', VOR.papa, 100); A(k, 'mattir', VOR.matti, 95); A(k, 'du13o', VOR.du, 95); });
  Z(7, 'rast_h_halb', k => { k.prop('e6_schranke', { welt: 'schranke', auf: 0 });
    A(k, 'du13o', [-.2, -3.5], 120, { kopf: [[0, 0], [1.6, 0], [2.3, -40]] }); A(k, 'mattir', [-.95, -2.95], 110, { kopf: [[0, 30], [1, 30], [1.6, -10]] }); A(k, 'papas', [-1.7, -2.2], 110, { kopf: [[0, 45], [1.2, 45], [2.4, -45]] }); });
  Z(8, 'rast_h_stoss', k => { A(k, 'mattir', [-4.5, -1.0], -70, { ...H.KNAPP }); }, { weg: .5 });
  Z(9, 'rast_h_stoss', k => { A(k, 'papas', [-4.35, -.95], -50, { arms: HUEFTE, emo: 'deadpan', noblink: true, look: [.5, -.9], pitch: -.6 }); }, { weg: [.2, .9, 'lin'] });
  // ---------- 10: Mama ----------
  Z(10, 'rast_h_tuernz', k => {}, { weg: .5, cam: [[0, 960, 540, 1.05], [1.4, 960, 540, 1, 'lin']] });
  Z([10, 'auf'], 'rast_h_tuern', k => { k.shake(0, .18, 8); k.sfx('door', 0, .8);
    A(k, 'mamam', [[0, -.06, 1.3, .3], [.45, -.12, .75, .3, 'out']], -80, { tiefe: -.6, emo: [[0, 'worried'], [1.2, 'tired']], legs: [[0, 'walk'], [.45, 'stand']], noblink: true, look: [[0, 0, 0], [.7, 0, 0], [.9, -.5, .3]] }); }, { weg: .5 });
  Z([10, 'Seit'], 'rast_h_tuer', k => { A(k, 'mamam', 'tuer', -75, { emo: 'touched', noblink: true, look: [-.3, .5] }); }, { weg: .5, cam: [[0, 960, 540, 1], [1.4, 900, 520, 1.05, 'lin']] });
  Z([10, 'Sie'], 'rast_h_tuer', k => { const a = k.w('dich') - .25, b = k.w('Matti') - .2; // DU rechts hinter Mamas Arm, Matti links davor
    A(k, 'du13o', [[0, 1.55, -1.35], [a, 1.55, -1.35], [a + .4, 1.0, -1.35, 'out']], -170, { emo: [[0, 'neutral'], [a + .5, 'calm']], noblink: true, tilt: [[0, 0], [a + .2, 0], [a + .6, -8]] });
    A(k, 'mamam', [.12, -1.4], -112, { emo: 'touched', noblink: true, kopf: [[0, 25], [b, 25], [b + .5, -12]], arms: [[0, 'down'], [Math.max(.05, a - .1), { L: RUHE, R: [.72, .34, 'open', 0, 'front', undefined, .3] }], [Math.max(.5, b - .05), { L: [.62, .52, 'open', 0, 'front', undefined, .3], R: [.72, .34, 'open', 0, 'front', undefined, .3] }]] });
    A(k, 'mattir', [[0, -1.1, -1.55], [b, -1.1, -1.55], [b + .4, -.6, -1.55, 'out']], -65, { emo: [[0, 'neutral'], [b + .5, 'calm']], noblink: true, tilt: [[0, 0], [b + .2, 0], [b + .6, 7]] }); }, { mood: 'gross', weg: .3 });
  Z([10, 'und'], 'rast_h_tuer', k => { A(k, 'papas', [1.05, -1.35], -170, { emo: 'neutral', noblink: true, look: [-.4, 0] });
    A(k, 'mamam', H.vor(k, 1.75, -1.02, 0), 30, { weich: 3.5, noblink: true }); }, { weg: 0 });
  Z(11, 'rast_h_tuer', k => { A(k, 'mamam', [[0, .15, -.6, .3], [1.0, .3, .9, .3, 'lin']], 85, { legs: [[0, 'walk'], [1.0, 'stand']], arms: [[0, 'walk'], [1.0, 'down']] });
    A(k, 'papas', [1.05, -1.4], 165, { emo: 'neutral', noblink: true, kopf: -20, arms: { L: [.42, .55, 'open', 0, 'front', undefined, .45], R: [.42, .55, 'open', 0, 'front', undefined, .45] } }); }, { weg: [.2, .55, 'lin'] });
  // ---------- 12: die Hausschuhe ----------
  Z(12, 'flur_a_schuhe', k => { k.prop('e6_turnschuhe', { welt: 'paar4' }); const h = k.kf([[0, 0], [.62, 0], [1.35, 1.1, 'in']]), ab = k.kf([[0, 1], [.42, 0, 'out']]), q = k.prop('e6_hausschuhe', { welt: 'hausschuhe', hoch: h });
    k.prop('e6d_griff', { at: [q.x - 18, q.y - 52 - ab * 700, 560], schatten: 0, zu: clamp((k.t - .42) / .15) }); });
  Z([12, 'stellt'], 'rast_h_tuer', k => { const t = .75; k.sfx('tock', t, .4);
    A(k, 'papas', [1.75, -1.25], -175, { emo: 'neutral', noblink: true, look: [-.4, .7], pitch: .3 });
    A(k, 'mamam', [.45, -1.3], -40, { emo: 'neutral', noblink: true, legs: 'crouch', crouch: [[0, .3], [t, .8, 'io']], look: [.4, .8], pitch: .3, arms: { L: [.12, .85, 'grip', 0, 'front', undefined, .6], R: [.2, .85, 'grip', 0, 'front', undefined, .6] } });
    k.prop('e6_hausschuhe', { welt: [1.16, -1.22], hoch: [[0, .4], [t, 0, 'in']] }); }, { weg: 0 });
  Z([12, 'rückt'], 'rast_h_boden', k => { const u = k.kf([[0, 0], [.25, 0], [.7, 1, 'io']]), w = k.kf([[0, 0], [.95, 0], [1.35, 1, 'in']]);
    A(k, 'papas', [.24, -1.3], -40, { noblink: true });
    k.prop('e6_hausschuhe', { welt: [.16, -1.66], einzeln: 1, schlag: 0, breit: .2, dy: 34 }); const q = k.prop('e6_hausschuhe', { welt: [.18 + .12 * (1 - u), -1.84], einzeln: 1, schlag: 0, breit: .2, dy: 34, rot: 9 * (1 - u) });
    k.prop('e6d_zweifinger', { at: [q.x + 92 + w * 1100, q.y - 40 - w * 900, 620], schatten: 0 }); });
  // ---------- 13 bis 16: Einmal Margherita ----------
  Z(13, 'rast_h_tuer', k => { const t = k.w('klingelt'); k.sfx('ding', t, .7);
    A(k, 'ole3', [-.22, -.5, .3], -62, { ...H.PIZZA, kopf: [[0, 0], [t + .7, 0], [t + 1.1, -35]], arms: [[0, H.PIZZA.arms], [Math.max(.05, t - .4), { ...H.PIZZA.arms, R: [.68, .12, 'point', 0, 'front', undefined, .35] }], [t + .55, H.PIZZA.arms]] }); }, { mood: 'froehlich', weg: [0, .5, 'lin'] });
  Z(14, 'rast_h_tuer', k => { A(k, 'ole3', [-.1, -1.45], -85, { ...H.PIZZA, noblink: true, arms: { ...H.PIZZA.arms, L: [.46, .42, 'palm', 0, 'front', undefined, .5] } }); }, { weg: .8 });
  Z(15, 'rast_h_tuer', k => { A(k, 'mamam', [-.45, -1.4], -45, { emo: 'deadpan', noblink: true, look: [.4, .5], arms: { L: RUHE, R: [.5, -.24, 'open', 0, 'front', undefined, .6] } });
    A(k, 'ole3', [.85, -1.4], 175, { emo: 'deadpan', arms: { L: RUHE, R: [.05, .3, 'palm', 0, 'front', undefined, .85] }, hold: { R: { p: 'e6_pizza', y: -14, under: false } } }); }, { weg: .3 });
  Z(16, 'rast_h_halb', k => { k.sfx('hiss', .1, .3); const d = k.prop('e6_dreirad', { welt: H.vor(k, 4.6, .9), steht: 1 });
    dampf(k, { x: d.x + 75 / 400 * (d.ppm || 200), y: d.y - .8 * (d.ppm || 200) }, 5, .9);
    A(k, 'ole3', H.vor(k, 2.9, -.75), -95, { ...H.PIZZA, noblink: true, arms: { ...H.PIZZA.arms, R: [.62, .1, 'thumb', 0, 'front', undefined, .1] } }); }, { weg: .5 });
};
